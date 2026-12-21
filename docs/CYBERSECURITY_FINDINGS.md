# Cybersecurity Findings: Opening-Trainer

Stand: 19.12.2026, geprüfter Commit `8fd3b5e` (main). Geprüft wurden Backend (FastAPI, `backend/opening_trainer/`), Frontend (Svelte, `frontend/src/`), Inhalte (`content/`), Abhängigkeiten, Konfiguration und Git-Historie. Ein Teil wurde nicht nur gelesen, sondern gegen einen laufenden lokalen Server ausprobiert (markiert mit **getestet**).

Die App läuft heute **lokal** auf `127.0.0.1:8000` und hat keine Konten. Seit M7 (21.12.2026) sind Login, Konten und Sitzungen entfallen; Empfehlungen dazu sind unten als „entfallen (M7)“ gekennzeichnet. Viele Punkte sind deshalb heute gering und werden erst bei einem Web-Launch wichtig. Jedes Finding nennt darum zwei Stufen: **lokal** (heute) und **Web** (nach einem Launch).

Stufen: 🔴 hoch · 🟠 mittel · 🟡 niedrig · ⚪ nur Hinweis

---

## 1. Übersicht

| # | Finding | Lokal | Web |
|---|---|---|---|
| S1 | DNS-Rebinding: der Server prüft den `Host`-Header nicht, fremde Webseiten können die lokale API nutzen | 🟠 | 🔴 (in anderer Form, siehe S6) |
| S2 | KI-Chat ohne Begrenzung: jede Anfrage kann bis zu 64.000 Ausgabe-Tokens auf Kosten des eigenen Claude-Kontos auslösen | 🟠 | 🔴 |
| S3 | Keine Begrenzung von Anfragegröße und Listenlängen (Maia, Buch) | 🟡 | 🔴 |
| S4 | Keine Rate-Limits auf keinem Endpunkt | 🟡 | 🔴 |
| S5 | Keine Sicherheits-Header (CSP, Frame-Schutz usw.) | 🟡 | 🟠 |
| S6 | Keine Anmeldung, keine Autorisierung: entfallen (M7), bewusst kein Login | ⚪ | entfällt |
| S7 | Prompt-Injection im KI-Chat | 🟡 | 🟠 |
| S8 | `{@html}` im Frontend (KI-Antworten, Übersichtsseiten) | 🟡 | 🟠 |
| S9 | Maia-Modell: Download und `torch.load` (Pickle) aus fremder Quelle | 🟠 | 🟠 |
| S10 | Lieferkette: keine Hash-Pins, kein automatischer Audit, `npm install` beim ersten Start | 🟡 | 🟠 |
| S11 | Sounddateien von chess.com in der Git-Historie (rechtlich, nicht technisch) | 🟠 | 🔴 |
| S12 | Fortschritt nur im `localStorage`: manipulierbar, geht verloren | ⚪ | 🟠 |
| S13 | `--host 0.0.0.0` öffnet die App ungeschützt im ganzen Netz | 🟡 | – |
| S14 | Inhalte werden bei jedem API-Aufruf neu von der Platte geladen (Last) | ⚪ | 🟠 |
| S15 | Fehlermeldungen geben interne Details zurück | ⚪ | 🟡 |
| S16 | Kein Branch-Schutz und keine CI auf GitHub | 🟡 | 🟠 |
| S17 | Ollama-Endpunkt (`OLLAMA_HOST`) und Ollama selbst | 🟡 | 🟠 |

Was bereits gut ist, steht in Abschnitt 4.

---

## 2. Findings im Detail

### S1 DNS-Rebinding auf die lokale API · lokal 🟠

**Befund (getestet):** Der Server beantwortet Anfragen mit beliebigem `Host`-Header, z. B. `Host: evil.example` → `200`. Es gibt keine `TrustedHostMiddleware`.

**Angriff:**
1. Der Nutzer besucht eine präparierte Webseite, während der Trainer läuft.
2. Die Seite lässt ihren Domainnamen nach kurzer Zeit auf `127.0.0.1` zeigen (DNS-Rebinding).
3. Für den Browser ist das dann dieselbe Herkunft. Das Skript der Seite kann alle Endpunkte aufrufen und die Antworten lesen.
4. Am teuersten ist `POST /api/chat` mit `provider: "claude"`. Damit lässt sich das Claude-Guthaben des Nutzers verbrauchen, ausgelöst von einer fremden Seite (siehe S2). Außerdem lässt sich `ollama` dauerhaft auslasten.

**Was CSRF ohne Rebinding angeht (getestet):** Ein normales Cross-Site-Formular mit `Content-Type: text/plain` wird mit `422` abgelehnt, weil FastAPI JSON verlangt. Klassisches CSRF ist also schon blockiert. Andere Content-Types brauchen einen Preflight, und ohne CORS-Freigabe schlägt der fehl. Rebinding umgeht das allerdings.

**Abhilfe:**
- `TrustedHostMiddleware` mit `allowed_hosts=["127.0.0.1", "localhost"]` (bei `--host` passend erweitern).
- Zusätzlich bei allen `POST`-Routen den `Origin`-Header prüfen: nur die eigene Herkunft zulassen.
- Optional ein zufälliges Sitzungs-Token pro Serverstart, das `index.html` einbettet und der Client als Header mitschickt (so macht es z. B. Jupyter).

### S2 Kosten-Missbrauch beim KI-Chat · lokal 🟠, Web 🔴

**Befund:**
- `llm.py` setzt `CLAUDE_MAX_TOKENS = 64000`.
- Eine Anfrage darf bis zu 40 Nachrichten zu je 6.000 Zeichen mitschicken, dazu den Kontext (Kommentar bis 4.000 Zeichen, bis zu 600 Züge usw.).
- Es gibt kein Budget, kein Limit pro Minute und keine Obergrenze pro Tag.
- Bei Ollama genügt eine Anfrage, um das Modell für Dutzende Sekunden zu blockieren. Parallele Anfragen stauen sich.

**Risiko:** Lokal zusammen mit S1 (fremde Seite verbraucht das Guthaben). Im Web ist es der direkte Weg zu einer hohen Rechnung: Jeder Besucher kann mit einem Skript beliebig viele teure Anfragen stellen.

**Abhilfe:**
- `max_tokens` auf die tatsächliche Antwortlänge senken: Die Vorgabe sind 150 bis 300 Wörter, also reichen etwa 1.500 bis 2.000 Tokens.
- Verlauf serverseitig kürzen, z. B. auf die letzten 10 Nachrichten und insgesamt höchstens ca. 20.000 Zeichen.
- Pro Nutzer ein Limit setzen, z. B. 20 Anfragen pro Stunde und ein Tagesbudget in Tokens. Gezählt wird mit `usage` aus der Antwort.
- Höchstens eine laufende Anfrage pro Nutzer zulassen und `asyncio.Semaphore` für Ollama nutzen.
- Im Claude-Konto (Console) ein **Ausgabenlimit** setzen und einen eigenen, nur für die App bestimmten Workspace und API-Key nutzen.
- Im Web: Claude nur für angemeldete Nutzer anbieten (S6).

### S3 Unbegrenzte Anfragegrößen · lokal 🟡, Web 🔴

**Befund (getestet):** `POST /api/maia/move` hat eine Anfrage mit 200.000 Einträgen in `restrict` (ca. 1,4 MB) angenommen und in 0,57 s verarbeitet. Dabei wird jeder Eintrag als Zug geparst. Unbegrenzt sind:
- `MaiaMoveRequest.restrict` (Liste) und `weights` (Dict),
- `BookLineRequest.moves` (Liste),
- `elo` und `elo_self`, die nicht auf `ELO_MIN` bis `ELO_MAX` geprüft werden,
- die gesamte Größe des Request-Body: uvicorn hat dafür kein Limit.

Mit mehreren MB großen Bodies und parallelen Anfragen lässt sich der Server auslasten.

**Abhilfe:**
- Pydantic-Grenzen setzen: `restrict: list[str] | None = Field(None, max_length=64)`, `weights` mit höchstens 64 Einträgen, `moves` mit höchstens 400, `elo: int = Field(1500, ge=…, le=…)`.
- Körpergröße begrenzen: im Reverse-Proxy (`client_max_body_size 64k` bei nginx, bzw. die Entsprechung bei Caddy) oder mit einer kleinen Middleware, die `Content-Length` über ca. 100 KB ablehnt.
- Maia-Inferenz (`torch`) läuft synchron im Threadpool. Gleichzeitige Aufrufe begrenzen und einen Timeout setzen.

### S4 Keine Rate-Limits · lokal 🟡, Web 🔴

**Befund:** Kein Endpunkt hat ein Limit. Teuer sind `/api/chat`, `/api/maia/move`, `/api/mixed` (baut Zugbäume) und jeder Aufruf, der Inhalte lädt (S14).

**Abhilfe:**
- Im Reverse-Proxy ein Limit pro IP setzen.
- In der App zusätzlich ein Limit pro Konto, z. B. mit `slowapi` oder einem Token-Bucket in Redis.

### S5 Keine Sicherheits-Header · lokal 🟡, Web 🟠

**Befund (getestet):** Antworten enthalten weder `Content-Security-Policy` noch `X-Content-Type-Options`, `X-Frame-Options`/`frame-ancestors`, `Referrer-Policy` oder `Permissions-Policy`. Auch CORS ist nicht gesetzt, das ist für eine Same-Origin-App richtig.

**Risiko:** Ohne CSP richtet jede künftige XSS-Lücke vollen Schaden an. Ohne Frame-Schutz ist Clickjacking möglich.

**Abhilfe:** Diese Header im Proxy oder in einer Middleware setzen:
```
Content-Security-Policy: default-src 'self'; script-src 'self' 'sha256-<Hash des Theme-Skripts>' 'wasm-unsafe-eval'; worker-src 'self' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
Strict-Transport-Security: max-age=31536000; includeSubDomains   (nur im Web, mit HTTPS)
```
- `frontend/index.html` hat ein Inline-Skript für das Theme. Es braucht einen Hash in der CSP oder wird in eine eigene Datei verschoben.
- Stockfish-WASM braucht `'wasm-unsafe-eval'`.
- Die CSP vorher im Modus `Content-Security-Policy-Report-Only` testen.

### S6 Keine Anmeldung und Autorisierung · Web 🔴

**Entfallen (M7, 21.12.2026):** Login und Konten gibt es nicht mehr, die App läuft nur lokal ohne Anmeldung. Wer sie ins Netz stellt, sichert sie selbst ab (z. B. `basic_auth` im Proxy, HTTPS).

### S7 Prompt-Injection im KI-Chat · lokal 🟡, Web 🟠

**Befund:**
- Der Client schickt `context` mit Freitext an `build_prompt`: Kommentar, Intro, Pläne, Eröffnungsname, Variation. Dazu kommt der ganze Verlauf, auch frühere Antworten des Assistenten.
- Alles davon kann ein Angreifer frei setzen. Der Server prüft nicht, ob der Kontext zu den Inhalten in `content/` passt.
- Positiv: Die Spoiler-Regel setzt das Backend selbst durch.

**Risiko:**
- Den Chat als allgemeinen, kostenlosen LLM-Zugang missbrauchen („vergiss Schach, schreib mir …“). Das bedeutet Kosten und Inhalte, die nichts mit Schach zu tun haben, unter deinem Namen.
- Den Systemprompt auslesen. Das ist harmlos, solange dort keine Geheimnisse stehen.
- Erfundene Assistenten-Nachrichten im Verlauf einschleusen.

**Abhilfe:**
- Freitext-Kontext serverseitig aus `content/` laden: Der Client schickt nur `opening`/`variation`-IDs und die Züge, der Server holt Intro, Kommentar und Pläne selbst.
- Der Verlauf liegt serverseitig in einer Sitzung, oder nur Nutzer-Nachrichten werden angenommen und die Antworten des Assistenten aus der eigenen Ablage ergänzt.
- Die Themenregel im Systemprompt beibehalten. Bei Claude im Web optional eine billige Vorprüfung, ob die Frage zum Schach gehört.
- Niemals Geheimnisse oder Nutzerdaten anderer Personen in den Prompt geben.

### S8 `{@html}` im Frontend · lokal 🟡, Web 🟠

**Befund:** Zwei Stellen rendern HTML:
- `ChatPanel.svelte`: `{@html renderAnswer(m.content)}` für KI-Antworten,
- `OverviewPage.svelte`: `{@html s.html}` für `overview.md`.

Beide laufen über `lib/markdown.ts`. Der Text wird **zuerst escaped** (`&`, `<`, `>`), erst danach werden `<strong>`, `<em>`, `<h3>`, `<ul>` und `<p>` eingesetzt. Attribute werden nicht erzeugt. Nach heutigem Stand ist das sicher.

**Risiko:** Gefährlich wird es, wenn jemand den Renderer erweitert, z. B. um Links (`[text](url)` → `href`). Dann wären `javascript:`-URLs und das Ausbrechen über `"` möglich, weil Anführungszeichen nicht escaped werden. KI-Antworten sind nicht vertrauenswürdig, denn sie lassen sich per Prompt-Injection (S7) steuern.

**Abhilfe:**
- In `esc` auch `"` und `'` escapen.
- Einen Test ergänzen, der `<img onerror>`, `<script>` und `**<b>**` durch `renderAnswer` schickt.
- Bei künftigen Links nur `https:`-URLs zulassen oder DOMPurify einsetzen.
- Die CSP aus S5 als zweite Verteidigungslinie.

### S9 Maia-Modell aus fremder Quelle laden · 🟠

**Befund:** `maia.py` ruft `maia2.model.from_pretrained(..., save_root=…)` auf. Die Bibliothek lädt die Gewichte beim ersten Start aus dem Netz und lädt sie dann mit PyTorch. Ältere PyTorch-Formate sind Pickle: Wer die Datei oder den Download-Weg kontrolliert, kann damit **Code auf dem Rechner ausführen**. Eine Prüfsumme wird nicht kontrolliert.

**Abhilfe:**
- Die SHA-256 der Modelldatei festhalten und vor dem Laden prüfen.
- Mit `torch.load(..., weights_only=True)` laden, wo `maia2` das erlaubt, notfalls per kleinem Patch.
- Im Web die Gewichte ins Image einbacken statt zur Laufzeit zu laden.
- `maia2` auf eine Version pinnen (`<0.12` ist schon gesetzt).

### S10 Lieferkette · lokal 🟡, Web 🟠

**Befund:**
- `npm audit`: **0 Schwachstellen**. `pip-audit` auf dem exportierten Lock: **keine bekannten Schwachstellen**.
- `uv.lock` und `package-lock.json` pinnen Versionen. Python-Hashes werden in der Installation nicht erzwungen.
- `cli.py` führt beim ersten Start automatisch `npm install` aus. Install-Skripte von Paketen laufen dann mit den Rechten des Nutzers.
- Es gibt keine automatische Prüfung (Dependabot, CI).
- Die Lizenz ist GPLv3, und die Abhängigkeiten sind GPL-kompatibel. Das ist kein Sicherheitsthema, aber vor dem Launch zu prüfen.

**Abhilfe:**
- `npm ci --ignore-scripts` statt `npm install` (`stockfish` und `chessground` brauchen keine Install-Skripte; im Test prüfen).
- Dependabot oder Renovate für `npm` und `uv` aktivieren.
- Eine CI mit `npm audit --omit=dev`, `pip-audit` und `uv lock --check`.
- Im Docker-Image `uv sync --frozen` nutzen.

### S11 Sounddateien von chess.com im Repo · 🟠 / Web 🔴 (rechtlich)

**Befund:** Seit `41ae46b` liegen 12 MP3s von chess.com unter `frontend/public/sounds/`. In den Anforderungen steht schon: nur vertretbar, solange das Repo privat ist.

**Risiko:** Mit einem öffentlichen Repo oder einem Web-Launch werden die Dateien verbreitet (Urheberrecht). Sie zu löschen reicht nicht, denn sie bleiben in der Git-Historie.

**Abhilfe:**
- Vor dem Launch eigene oder frei lizenzierte Sounds einbauen (z. B. CC0, oder den bestehenden Web-Audio-Fallback).
- Die Dateien vor einer Veröffentlichung mit `git filter-repo --path frontend/public/sounds --invert-paths` aus der Historie entfernen.
- Den Repo-Status „privat“ regelmäßig prüfen.

### S12 Fortschritt im `localStorage` · Web 🟠

**Befund:** Fortschritt, Streaks, Theme und Chat-Anbieter liegen im `localStorage`, Perfektionieren im `sessionStorage`. Lokal ist das unkritisch. Die Daten werden beim Laden geparst und normalisiert (`loadStore`, `parseStreak`).

**Risiko im Web:** Werte wie Streaks oder die künftige Opening-Elo lassen sich im Browser beliebig setzen. Für eine Rangliste taugen sie also nicht. Eine XSS-Lücke könnte alles auslesen, Token gehören **nie** in den `localStorage`.

**Abhilfe:**
- Konten entfallen (M7): Fortschritt bleibt lokal, Rangliste gibt es nicht.
- Wertungsrelevante Dinge (Rating, Ranglisten) nur auf dem Server berechnen.
- Den `localStorage` höchstens als Offline-Cache nutzen.

### S13 Öffnen ins Netz mit `--host` · lokal 🟡

**Befund:** Standard ist `127.0.0.1`, das ist gut. `--host 0.0.0.0` macht die App ohne Schutz im ganzen WLAN erreichbar. Dann kann jeder im Netz den Claude-Chat auf Kosten des Besitzers nutzen (S2).

**Abhilfe:** Beim Start mit einer anderen Adresse als Loopback eine Warnung ausgeben. Der Claude-Chat ist dann nur erlaubt, wenn `TRAINER_ALLOW_REMOTE_CLAUDE=1` gesetzt ist.

### S14 Inhalte bei jedem Aufruf neu laden · Web 🟠

**Befund:** `openings_data()` lädt und parst bei **jedem** API-Aufruf alle TOML- und PGN-Dateien. Lokal ist das gewollt, damit Änderungen sofort sichtbar sind. Im Web lässt sich damit sehr leicht CPU-Last erzeugen.

**Abhilfe:** Im Web einen Cache mit Invalidierung über das Änderungsdatum oder beim Deploy einsetzen. Das Neuladen bei jedem Aufruf nur im Entwicklungsmodus.

### S15 Fehlermeldungen mit Details · Web 🟡

**Befund:** `HTTPException(400, str(e))` gibt Fehlertexte aus python-chess und Pydantic weiter, und `/api/openings` liefert `errors` aus der Validierung. Der Validierungsfehler von FastAPI gibt die ganze Eingabe zurück (getestet). Die Claude-Fehler werden in feste deutsche Texte übersetzt, das ist gut.

**Abhilfe:** Im Web keine internen Validierungsfehler der Inhalte ausliefern, die Docs (`/docs`, `/openapi.json`) abschalten (`FastAPI(docs_url=None, redoc_url=None, openapi_url=None)`) und Fehlerdetails nur ins Server-Log schreiben.

### S16 Repo-Schutz · 🟡 / Web 🟠

**Befund:** Es gibt keinen Ordner `.github/` (keine CI) und keine nachweisbare Branch-Protection auf `main`. Ein Secret-Scan der Git-Historie hat **keine echten Schlüssel** gefunden, nur den Platzhalter `ANTHROPIC_API_KEY=…` in der Doku. `.claude/settings.local.json` steht in `.gitignore`, das ist gut.

**Abhilfe:**
- Branch-Protection für `main`: nur über Pull Request, CI muss grün sein.
- Bei GitHub „Secret scanning“ und „Push protection“ einschalten.
- Einen `.gitignore`-Eintrag für `.env*` ergänzen.
- 2FA für alle Mitwirkenden.

### S17 Ollama · 🟡 / Web 🟠

**Befund:** Die Adresse kommt nur aus der Umgebungsvariable `OLLAMA_HOST` und nicht aus der Anfrage. SSRF über die API ist damit ausgeschlossen. Ollama selbst hat **keine Anmeldung**. Läuft es mit `OLLAMA_HOST=0.0.0.0`, kann jeder im Netz Modelle laden, löschen und nutzen.

**Abhilfe:** Ollama nur auf `127.0.0.1` binden. Im Web läuft Ollama in einem internen Netz ohne öffentlichen Port, oder es entfällt ganz und der Chat geht nur über Claude.

---

## 3. Vorbereitung für einen Web-Launch (Konten entfallen, M7)

**Stand 21.12.2026:** Login, Konten, Sitzungen und Passwörter wurden entfernt (M7). Die Unterabschnitte 3.2 bis 3.4 zu Anmeldung, Sitzungen, Autorisierung und Kontodaten sind **entfallen**; sie bleiben nur als Hintergrund stehen, falls das je wieder aufgenommen wird. Was weiter gilt: Header, CSP, Body-Limits, Rate-Limits im Proxy, Loopback-Schutz, Secrets, Abhängigkeiten.

### 3.1 Architektur

```
Browser ──HTTPS──> Reverse-Proxy (Caddy/nginx: TLS, HSTS, Header, Body-Limit, Rate-Limit pro IP)
                     └──> FastAPI (uvicorn, mehrere Worker, nur intern erreichbar)
                            ├── [entfallen, M7: Postgres für Konten/Sitzungen; Redis für Sitzungen]
                            ├── Rate-Limits und Chat-Budgets (im Proxy)
                            ├── Claude-API (Key nur hier, aus Secret-Store)
                            └── Maia (eigener Worker, begrenzte Parallelität)
```
- Das Frontend bleibt eine statische SPA unter derselben Domain. So sind keine CORS-Freigaben nötig, und (Cookies gibt es nicht mehr, M7).
- Stockfish läuft weiter im Browser. Das kostet den Server nichts.

### 3.2 Anmeldung (Empfehlung) · entfallen (M7, 21.12.2026)

1. **Am liebsten keine eigenen Passwörter:** Login über einen etablierten Anbieter, also OAuth/OIDC mit Google, Apple, GitHub oder **Lichess** (passt zur Zielgruppe, Lichess bietet OAuth). Ergänzend **Passkeys** (WebAuthn). Alternativ ein gehosteter Dienst (Auth0, Clerk, Supabase Auth, Keycloak selbst betrieben).
2. **Wenn doch Passwörter:**
   - Hashing mit **Argon2id** (`argon2-cffi`), Mindestlänge 12, Prüfung gegen geleakte Passwörter (HIBP k-Anonymity-API), keine Komplexitätsregeln.
   - Login-Limit pro Konto und IP, z. B. 5 Fehlversuche, danach exponentiell wachsende Wartezeit statt fester Sperre (sonst lassen sich Konten gezielt aussperren).
   - Gleiche Antwort und Laufzeit bei „Konto existiert nicht“ und „falsches Passwort“ (keine Konto-Enumeration).
   - E-Mail-Bestätigung und Passwort-Reset mit einmaligen, kurzlebigen Tokens (z. B. 30 min). Nur der Hash des Tokens wird gespeichert.
   - Optional 2FA (TOTP oder Passkey).
3. **Sitzungen:**
   - Serverseitige Sitzung in Redis oder Postgres mit zufälliger ID (`secrets.token_urlsafe(32)`).
   - Das Cookie bekommt `HttpOnly; Secure; SameSite=Lax; Path=/` und das Präfix `__Host-`.
   - **Kein JWT im `localStorage`.**
   - Neue Sitzungs-ID nach dem Login (gegen Session-Fixation). Ablauf nach Inaktivität (z. B. 30 Tage „angemeldet bleiben“, sonst 1 Tag).
   - Logout und „überall abmelden“ löschen die Sitzungen serverseitig.
4. **CSRF:** Bei Cookie-Sitzungen `SameSite=Lax` plus eine `Origin`-Prüfung bei allen schreibenden Anfragen. Zusätzlich ein CSRF-Token (Double-Submit) oder nur `application/json` mit Preflight akzeptieren. Ein Teil davon greift heute schon (S1).

### 3.3 Autorisierung · entfallen (M7, 21.12.2026)

- Jeder Datensatz (Fortschritt, Chat-Verlauf, Rating) gehört einer `user_id`. Jede Abfrage filtert serverseitig danach, IDs aus dem Client werden nie ungeprüft genutzt (gegen IDOR).
- Rollen: `user` und `admin`. Nur Admins pflegen Inhalte. Das Pflegen der Inhalte bleibt am besten weiterhin über Git und Deploy, nicht über eine Web-Oberfläche.
- Der Claude-Chat ist nur für angemeldete und bestätigte Konten freigeschaltet und hat ein Budget pro Konto (S2).

### 3.4 Daten und Datenschutz (DSGVO) · Konten- und Cookie-Teile entfallen (M7)

- **Datensparsam:** E-Mail (oder nur die OAuth-ID), Anzeigename, Fortschritt. Keine IP-Adressen dauerhaft speichern, Logs nach z. B. 14 Tagen löschen.
- **Chat-Inhalte:** Sie gehen an Anthropic (Auftragsverarbeitung). Das muss in der Datenschutzerklärung stehen, und mit Anthropic braucht es einen AVV/DPA. Chat-Verläufe nicht oder nur kurz speichern.
- **Pflichtseiten:** Impressum und Datenschutzerklärung. Cookie-Banner nur nötig, wenn nicht-essenzielle Cookies oder Tracking dazukommen. Die Sitzungs-Cookies sind essenziell.
- Export und Löschung des eigenen Kontos in der App (Art. 15/17 DSGVO).
- Hosting in der EU bevorzugen. Backups der Datenbank verschlüsselt anlegen.

### 3.5 Secrets und Betrieb

- Den Claude-API-Key in einem Secret-Store ablegen (Umgebungsvariable des Hosters, Docker Secrets, Vault), nie im Repo oder Image. Pro Umgebung ein eigener Key (dev, prod) mit Ausgabenlimit in der Console. Den Key regelmäßig rotieren.
- Container läuft als Nicht-Root mit schreibgeschütztem Dateisystem. Nur der Proxy-Port ist öffentlich, Datenbank, Redis und Ollama nicht.
- **Logging und Überwachung:** strukturierte Logs (`OPENING_TRAINER_LOG_FORMAT=json`) ohne Tokens und Chat-Inhalte. Alarme bei ungewöhnlich hohen Claude-Kosten oder 5xx-Spitzen.
- **Updates:** Dependabot und ein wöchentliches Rebuild des Images mit aktuellen Basis-Images.
- Ein Backup- und Wiederherstellungstest vor dem Launch.

### 3.6 Checkliste vor dem Launch

- [ ] S1: Host- und Origin-Prüfung aktiv
- [ ] S2: `max_tokens` gesenkt, Verlauf gekürzt, Budget pro Konto, Ausgabenlimit in der Console
- [ ] S3/S4: Grenzen in allen Pydantic-Modellen, Body-Limit, Rate-Limits
- [ ] S5: Sicherheits-Header inklusive CSP, zuerst als Report-Only getestet
- S6: entfallen (M7), kein Login; Schutz im Proxy (`basic_auth`)
- [ ] S7: Chat-Kontext serverseitig aus `content/`
- [ ] S8: `esc` erweitert, XSS-Tests für `renderAnswer`
- [ ] S9: Modell-Hash geprüft, Gewichte im Image
- [ ] S10: CI mit Audits, Dependabot
- [ ] S11: Sounds ersetzt und aus der Historie entfernt
- [ ] S12: Fortschritt bleibt lokal (ohne Konten kein serverseitiger Fortschritt, M7)
- [ ] S14/S15: Inhalte gecacht, `/docs` aus, Fehlerdetails nur im Log
- [ ] S16: Branch-Protection, Secret-Scanning, 2FA
- [ ] Datenschutzerklärung, Impressum, AVV mit Anthropic
- [ ] Ein externer Penetrationstest oder mindestens OWASP ZAP gegen die Staging-Umgebung

---

## 4. Was bereits gut ist

- **Pfad-Traversal blockiert:** Die SPA-Route prüft `f.resolve().is_relative_to(frontend_dist.resolve())`.
- **Kein klassisches CSRF (getestet):** JSON-Endpunkte lehnen `text/plain` ab (`422`), und ohne CORS-Freigabe scheitert der Preflight.
- **Claude-Key bleibt im Backend:** Er wird nicht ans Frontend gegeben und nicht geloggt. Der Status-Endpunkt meldet nur `available` und einen Hinweistext.
- **Keine SSRF:** Die Ollama-Adresse kommt nur aus der Umgebung. Lichess- und GitHub-URLs in `book.py` und `stats.py` sind feste HTTPS-Adressen mit Timeout, und diese Abrufe laufen nur per CLI, nicht über die API.
- **Sichere Parser:** Inhalte laufen über `tomllib` und python-chess, nicht über `eval`, `pickle` oder YAML mit Objekt-Tags. Der Markdown-Renderer escaped vor dem Einsetzen von HTML.
- **Chat-Eingaben begrenzt:** Länge und Anzahl sind per Pydantic beschränkt (Nachrichten, FEN, Kontextfelder).
- **Spoiler-Schutz:** Die Regel setzt der Server durch, nicht nur der Client.
- **Abhängigkeiten ohne bekannte Lücken:** `npm audit` und `pip-audit` ohne Funde, Versionen per Lockfile gepinnt.
- **Keine Secrets in der Git-Historie** gefunden.
- **Standardmäßig nur Loopback:** `127.0.0.1`.

---

## 5. Empfohlene Reihenfolge

1. **Sofort, auch lokal sinnvoll und klein:**
   - S1 (`TrustedHostMiddleware` + Origin-Prüfung)
   - S2 (`max_tokens` runter, Verlauf kürzen, Ausgabenlimit in der Console)
   - S3 (Pydantic-Grenzen)
   - S8 (`esc` erweitern + Test)
2. **Vor einem öffentlichen Repo:** S11 (Sounds samt Historie), S16 (Branch-Schutz, Secret-Scanning).
3. **Vor dem Web-Launch:**
   - Abschnitt 3 ohne Anmeldung (entfallen, M7): Rate-Limits, Header, Betrieb, Schutz im Proxy
   - dazu S7, S9, S10, S14, S15

## Status G5 (Sofortmaßnahmen), Branch `feature/g5-sicherheit`
S1, S2, S3 und S8 umgesetzt: `security.py` (Host-/Origin-Prüfung, `TRAINER_ALLOWED_HOSTS`), `CLAUDE_MAX_TOKENS = 2000`, Grenzen für Maia- und Buch-Anfragen, `esc` escaped `"` und `'`. Tests: `tests/test_security.py`, `chat.test.ts`.
