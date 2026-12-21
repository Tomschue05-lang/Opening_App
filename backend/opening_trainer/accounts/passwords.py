"""Passwörter (M2): Regeln, Hash mit argon2id, Prüfung in gleicher Laufzeit.

- **Regeln:** mindestens ``MIN_LENGTH`` Zeichen (Architektur-Review: 12, ohne Komplexitätsregeln), höchstens
  ``MAX_LENGTH`` (schützt den Hash vor sehr langen Eingaben), nicht auf der kleinen Liste häufiger Passwörter und nicht
  gleich der E-Mail oder ihrem Namensteil.
- **Hash:** ``argon2-cffi`` mit seinen Standardwerten (argon2id, RFC 9106 „low memory“: t=3, m=64 MiB, p=4). Ändern
  sich die Werte, wird der Hash bei der nächsten Anmeldung erneuert (``needs_rehash``).
- **Gleiche Laufzeit:** Für unbekannte E-Mails prüft ``verify(None, …)`` gegen einen festen Platzhalter-Hash, damit
  die Antwort nicht verrät, ob es das Konto gibt.
"""

from __future__ import annotations

import functools
import unicodedata

from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerificationError, VerifyMismatchError

MIN_LENGTH = 12
MAX_LENGTH = 256

# Kleine Liste häufiger Passwörter ab 12 Zeichen (kürzere fallen ohnehin an der Länge); klein geschrieben verglichen.
COMMON = frozenset({
    "123456789012", "1234567890123", "12345678901234", "123456789abc", "1q2w3e4r5t6y", "1qaz2wsx3edc",
    "qwertyuiop12", "qwertyuiopasdf", "qwertzuiop12", "asdfghjkl123", "aaaaaaaaaaaa", "000000000000",
    "111111111111", "password1234", "password12345", "passwort1234", "passwort12345", "iloveyou1234",
    "letmein12345", "welcome12345", "willkommen12", "willkommen123", "hallo1234567", "sommer202020",
    "schach123456", "chess1234567", "chesscom1234", "openingtrainer", "opening-trainer", "trustno1trustno1",
    "administrator", "adminadmin12", "changeme1234", "superman1234", "football1234", "baseball1234",
})


class PasswordRejected(ValueError):
    """Passwort erfüllt die Regeln nicht; die Meldung ist für die Oberfläche gedacht."""


@functools.cache
def _hasher() -> PasswordHasher:
    return PasswordHasher()


@functools.cache
def _dummy_hash() -> str:
    return _hasher().hash("platzhalter-für-unbekannte-konten")


def normalize(password: str) -> str:
    """Unicode-NFC, damit dasselbe Passwort auf verschiedenen Geräten denselben Hash ergibt."""
    return unicodedata.normalize("NFC", password)


def check_rules(password: str, email: str | None = None) -> None:
    pw = normalize(password)
    if len(pw) < MIN_LENGTH:
        raise PasswordRejected(f"Das Passwort braucht mindestens {MIN_LENGTH} Zeichen.")
    if len(pw) > MAX_LENGTH:
        raise PasswordRejected(f"Das Passwort darf höchstens {MAX_LENGTH} Zeichen haben.")
    low = pw.lower()
    if low in COMMON or len(set(low)) <= 2:
        raise PasswordRejected("Dieses Passwort ist zu leicht zu erraten.")
    if email:
        e = email.lower()
        if low in (e, e.split("@", 1)[0]):
            raise PasswordRejected("Das Passwort darf nicht die E-Mail sein.")


def hash_password(password: str) -> str:
    return _hasher().hash(normalize(password))


def verify(stored: str | None, password: str) -> bool:
    """``True``, wenn ``password`` zum Hash passt. Ohne Hash (unbekanntes Konto) wird trotzdem gerechnet."""
    pw = normalize(password)[: MAX_LENGTH + 1]
    try:
        ok = _hasher().verify(stored or _dummy_hash(), pw)
    except (VerifyMismatchError, VerificationError, InvalidHashError):
        return False
    return ok and stored is not None


def needs_rehash(stored: str) -> bool:
    try:
        return _hasher().check_needs_rehash(stored)
    except InvalidHashError:
        return True
