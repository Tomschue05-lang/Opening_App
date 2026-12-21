"""Anmelden mit E-Mail und Passwort (M2): ``/api/auth/*``.

Endpunkte (alle ohne Sitzung erreichbar, siehe ``api.PUBLIC_API_PREFIXES``; schreibende nur mit passendem
``Origin`` bzw. ``Sec-Fetch-Site: same-origin``, geprüft in ``security.py``):

- ``GET /api/auth/me``: lokal immer ``{"mode": "local", "user": …}``; im Server-Modus der angemeldete Nutzer oder
  401 mit ``mode`` und ``registration``, damit die Oberfläche zur Anmeldung leitet.
- ``POST /api/auth/login``: E-Mail und Passwort; neue Sitzung (die alte im Cookie wird beendet), Cookie setzen.
  Falsche E-Mail und falsches Passwort antworten gleich (401, gleiche Meldung, gleiche Rechenzeit über einen
  Platzhalter-Hash). Nach zu vielen Fehlversuchen 429 mit ``Retry-After`` (``ratelimit``).
- ``POST /api/auth/register``: nur im Server-Modus mit ``OPENING_TRAINER_REGISTRATION=open`` (sonst 403); legt
  Nutzer und Passwort an und meldet direkt an. Bis M5 (E-Mail-Bestätigung) ist die Registrierung standardmäßig zu.
- ``POST /api/auth/logout``: beendet die Sitzung im Cookie und löscht das Cookie.
- ``POST /api/auth/logout-all``: beendet alle Sitzungen des angemeldeten Nutzers („Überall abmelden“).

Im lokalen Modus gibt es kein Login: Anmelden, Registrieren und Abmelden antworten 409 mit klarer Meldung.

**Cookie** ``__Host-session``: ``HttpOnly`` (kein Zugriff aus JavaScript, kein Token im localStorage), ``Secure``,
``SameSite=Lax``, ``Path=/``, ohne ``Domain``. ``Secure`` ist immer gesetzt: Das Präfix ``__Host-`` verlangt es, und
Cookies gibt es nur im Server-Modus, der ohnehin nur mit einer https-URL startet (``config.check``). Browser nehmen
``Secure``-Cookies auch von ``http://localhost`` an (sicherer Kontext), das reicht für Tests auf dem eigenen Rechner.
"""

from __future__ import annotations

import ipaddress
import re
import uuid
from datetime import UTC, datetime

from fastapi import APIRouter, HTTPException, Request, Response
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError

from . import config, db, models, passwords, ratelimit, sessions

router = APIRouter(prefix="/api/auth")

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
MAX_EMAIL = 320
WRONG = "E-Mail oder Passwort stimmt nicht."
LOCAL_ONLY = "Lokaler Modus: Die App läuft ohne Anmeldung."
NO_STORE = {"Cache-Control": "no-store"}


class InvalidEmail(ValueError):
    pass


class EmailTaken(ValueError):
    pass


class LoginBody(BaseModel):
    email: str = Field(max_length=MAX_EMAIL)
    password: str = Field(max_length=1024)
    remember: bool = True


class RegisterBody(LoginBody):
    name: str = Field(default="", max_length=80)


def normalize_email(email: str) -> str:
    return email.strip().lower()


def check_email(email: str) -> str:
    e = normalize_email(email)
    if len(e) > MAX_EMAIL or not EMAIL_RE.match(e):
        raise InvalidEmail("Bitte eine gültige E-Mail angeben.")
    return e


def create_user(email: str, password: str, display_name: str = "", url: str | None = None) -> uuid.UUID:
    """Nutzer mit Passwort anlegen (Registrieren und ``trainer accounts create-user``).

    Wirft ``InvalidEmail``, ``passwords.PasswordRejected`` oder ``EmailTaken``."""
    e = check_email(email)
    passwords.check_rules(password, e)
    digest = passwords.hash_password(password)
    uid = uuid.uuid4()
    name = display_name.strip()[:80] or e.split("@", 1)[0][:80]
    try:
        with db.session(url) as s:
            if s.scalar(select(models.User.id).where(models.User.email == e)) is not None:
                raise EmailTaken(e)
            s.add(models.User(id=uid, email=e, display_name=name, time_zone="UTC"))
            s.flush()
            s.add(models.Credential(user_id=uid, kind="password", secret_hash=digest))
    except IntegrityError as exc:  # gleichzeitige Registrierung derselben Adresse
        raise EmailTaken(e) from exc
    return uid


def _ip(value: str) -> ipaddress.IPv4Address | ipaddress.IPv6Address | None:
    try:
        return ipaddress.ip_address(value.strip().strip("[]"))
    except ValueError:
        return None


def client_ip(request: Request) -> str:
    """IP des Clients für die Ratenbegrenzung. ``X-Forwarded-For`` zählt nur, wenn die direkte Gegenstelle ein
    vertrauenswürdiger Proxy ist (``OPENING_TRAINER_TRUSTED_PROXIES``); dann von rechts: die erste Adresse, die
    nicht selbst ein vertrauenswürdiger Proxy ist. Ungültige Einträge: Rückfall auf die Gegenstelle."""
    peer = request.client.host if request.client else "unknown"
    nets = config.trusted_proxies()
    peer_ip = _ip(peer)
    if not nets or peer_ip is None or not any(peer_ip in n for n in nets):
        return peer
    hops = [h for v in request.headers.getlist("x-forwarded-for") for h in v.split(",")]
    for hop in reversed(hops):
        ip = _ip(hop)
        if ip is None:
            return peer
        if not any(ip in n for n in nets):
            return str(ip)
    return peer


def _user_json(user_id: uuid.UUID, email: str | None, display_name: str) -> dict:
    return {"id": str(user_id), "email": email, "display_name": display_name}


def _require_server() -> None:
    if not config.load().is_server:
        raise HTTPException(409, LOCAL_ONLY)


def _set_cookie(response: Response, token: str, remember: bool) -> None:
    response.set_cookie(
        sessions.COOKIE_NAME, token,
        max_age=sessions.MAX_DAYS * 86400 if remember else None,  # ohne „Angemeldet bleiben“: Sitzungs-Cookie
        path="/", secure=True, httponly=True, samesite="lax",
    )


def _clear_cookie(response: Response) -> None:
    response.delete_cookie(sessions.COOKIE_NAME, path="/", secure=True, httponly=True, samesite="lax")


def _start_session(request: Request, response: Response, user_id: uuid.UUID, remember: bool) -> None:
    """Neue Sitzungs-ID nach jeder Anmeldung; eine vorhandene Sitzung im Cookie wird beendet (Session-Fixation)."""
    old = request.cookies.get(sessions.COOKIE_NAME)
    if old:
        sessions.revoke(old)
    days = sessions.DEFAULT_DAYS if remember else sessions.SHORT_DAYS
    token = sessions.create_session(user_id, days=days, user_agent=request.headers.get("user-agent"))
    _set_cookie(response, token, remember)
    response.headers.update(NO_STORE)


def _too_many(wait: int) -> HTTPException:
    minutes = max(1, (wait + 59) // 60)
    return HTTPException(429, f"Zu viele Versuche. Bitte in {minutes} Minuten erneut versuchen.",
                         headers={"Retry-After": str(wait), **NO_STORE})


@router.get("/me")
def me(request: Request):
    settings = config.load()
    if not settings.is_server:
        from ..warehouse import users as wh_users  # spät: warehouse.users importiert dieses Paket

        u = wh_users.local_user()
        return {"mode": "local", "registration": False, "user": _user_json(u.user_id, None, u.display_name)}
    registration = config.registration_open()
    found = sessions.lookup(request.cookies.get(sessions.COOKIE_NAME))
    if found is None:
        return JSONResponse({"detail": "Anmeldung erforderlich", "mode": "server", "registration": registration},
                            status_code=401, headers=NO_STORE)
    return JSONResponse({"mode": "server", "registration": registration,
                         "user": _user_json(found.user_id, found.email, found.display_name)}, headers=NO_STORE)


@router.post("/login")
def login(body: LoginBody, request: Request, response: Response):
    _require_server()
    sessions.cleanup_if_due()
    email = normalize_email(body.email)
    limits = ratelimit.login_limits(email, client_ip(request))
    wait = ratelimit.retry_after(limits)
    if wait:
        raise _too_many(wait)
    with db.session() as s:
        row = s.execute(
            select(models.User, models.Credential)
            .join(models.Credential, models.Credential.user_id == models.User.id)
            .where(models.User.email == email, models.User.deleted_at.is_(None), models.Credential.kind == "password")
        ).first()
        stored = row[1].secret_hash if row else None
        ok = passwords.verify(stored, body.password)  # auch ohne Konto gerechnet: gleiche Laufzeit
        if ok and row is not None:
            user, cred = row
            cred.last_used_at = datetime.now(UTC)
            if passwords.needs_rehash(cred.secret_hash):
                cred.secret_hash = passwords.hash_password(body.password)
    if not ok or row is None:
        ratelimit.record(limits)
        raise HTTPException(401, WRONG, headers=NO_STORE)
    ratelimit.clear("login_email", email)
    _start_session(request, response, user.id, body.remember)
    return {"mode": "server", "user": _user_json(user.id, user.email, user.display_name)}


@router.post("/register", status_code=201)
def register(body: RegisterBody, request: Request, response: Response):
    _require_server()
    if not config.registration_open():
        raise HTTPException(403, "Die Registrierung ist geschlossen. Ein Konto legt der Betreiber an.")
    limits = ratelimit.register_limits(client_ip(request))
    wait = ratelimit.retry_after(limits)
    if wait:
        raise _too_many(wait)
    ratelimit.record(limits)
    try:
        uid = create_user(body.email, body.password, body.name)
    except (InvalidEmail, passwords.PasswordRejected) as e:
        raise HTTPException(422, str(e)) from e
    except EmailTaken as e:
        # Verrät, dass es die Adresse gibt; deshalb ist die Registrierung bis M5 (Bestätigung per Mail) zu und je IP
        # begrenzt. Mit M5 wird daraus „Wir haben dir eine E-Mail geschickt“ für jede Adresse.
        raise HTTPException(409, "Mit dieser E-Mail geht das nicht. Schon ein Konto? Dann anmelden.") from e
    email = normalize_email(body.email)
    _start_session(request, response, uid, body.remember)
    with db.session() as s:
        name = s.get(models.User, uid).display_name
    return {"mode": "server", "user": _user_json(uid, email, name)}


@router.post("/logout")
def logout(request: Request, response: Response):
    _require_server()
    token = request.cookies.get(sessions.COOKIE_NAME)
    if token:
        sessions.revoke(token)
    _clear_cookie(response)
    response.headers.update(NO_STORE)
    return {"ok": True}


@router.post("/logout-all")
def logout_all(request: Request, response: Response):
    _require_server()
    found = sessions.lookup(request.cookies.get(sessions.COOKIE_NAME))
    if found is None:
        raise HTTPException(401, "Anmeldung erforderlich")
    n = sessions.revoke_all(found.user_id)
    _clear_cookie(response)
    response.headers.update(NO_STORE)
    return {"ok": True, "sessions": n}
