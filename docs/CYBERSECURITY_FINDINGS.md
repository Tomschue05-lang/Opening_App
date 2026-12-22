# Cybersecurity Findings: Opening-Trainer

Stand: 22.12.2026. Die Ursprungsprüfung vom 19.12.2026 (Commit `8fd3b5e`) umfasste Backend (FastAPI, `backend/opening_trainer/`), Frontend (Svelte, `frontend/src/`), Inhalte (`content/`), Abhängigkeiten, Konfiguration und Git-Historie; Befunde mit **getestet** wurden damals gegen einen laufenden lokalen Server ausprobiert. Am 22.12.2026 (K7b) wurde jedes Finding gegen den Code von `main` (`49d1aa5`) abgeglichen: gelesen, nicht erneut angegriffen.

Die App läuft **nur lokal** auf `127.0.0.1:8000`, ohne Anmeldung. Login, Konten, Sitzungen, Server-Modus und Session-Secret sind seit M7 (21.12.2026, ANFORDERUNGEN 9.7) gestrichen. Im Code gibt es dafür nichts mehr: `OPENING_TRAINER_MODE`, `OPENING_TRAINER_SECRET` und `OPENING_TRAINER_PUBLIC_BASE_URL` kommen nicht mehr vor, `accounts/` enthält nur noch den automatischen lokalen Nutzer (`local.py`) und `accounts.sqlite`. Der Start auf einer anderen Adresse als Loopback wird abgelehnt (`accounts/config.py`, `check_bind`), außer mit `OPENING_TRAINER_ALLOW_REMOTE=1` (setzt das Docker-Image, dessen Port auf dem Rechner an `127.0.0.1` hängt, siehe [betrieb/k7-deploy-vorlage.md](betrieb/k7-deploy-vorlage.md)). Wer die App trotzdem ins Netz stellt, sichert sie selbst ab (Proxy mit `basic_auth`, HTTPS, `TRAINER_ALLOWED_HOSTS` ohne `*`).

Jedes Finding nennt **lokal** (heute, der vorgesehene Betrieb) und **Web** (nur falls jemand die App selbst ins Netz stellt; ein Web-Launch ist nicht geplant). Findings, die nur mit Login, Konten oder einem öffentlichen Server zu tun hatten, sind als „entfällt (M7)“ markiert und nicht gelöscht.

Stufen: **lokal** (heute) und **Web** (nach einem Launch).

Stufen: 🔴 hoch · 🟠 mittel · 🟡 niedrig · ⚪ nur Hinweis

---

## 1. Übersicht

| # | Finding | Lokal | Web | Status 22.12.2026 |
|---|---|---|---|---|
| S1 | DNS-Rebinding: der Server prüfte den `Host`-Header nicht | 🟠 | 🔴 | ✅ behoben (G5): Host- und Origin-Prüfung |
| S2 | KI-Chat ohne Begrenzung: bis zu 64.000 Ausgabe-Tokens je Anfrage auf Kosten des eigenen Claude-Kontos | 🟠 | 🔴 | 🟡 teilweise: `max_tokens` 2000, sonst offen |
| S3 | Keine Begrenzung von Anfragegröße und Listenlängen (Maia, Buch) | 🟡 | 🔴 | ✅ behoben (G5, O3) |
| S4 | Keine Rate-Limits auf den Endpunkten | 🟡 | 🔴 | ⬜ offen (nur ausgehende Limits für chess.com/Lichess) |
| S5 | Keine Sicherheits-Header (CSP, Frame-Schutz usw.) | 🟡 | 🟠 | ✅ behoben (P1), HSTS nur mit HTTPS im Proxy |
| S6 | Keine Anmeldung, keine Autorisierung | ⚪ | – | entfällt (M7, kein Login, nur lokal) |
| S7 | Prompt-Injection im KI-Chat | 🟡 | 🟠 | ⬜ offen |
| S8 | `{@html}` im Frontend (KI-Antworten, Übersichtsseiten) | 🟡 | 🟠 | ✅ behoben (G5): `esc` escaped auch `"` und `'` |
| S9 | Maia-Modell: Download und `torch.load` (Pickle) aus fremder Quelle | 🟠 | 🟠 | ⬜ offen |
| S10 | Lieferkette: keine Hash-Pins, Audit, `npm install` beim ersten Start | 🟡 | 🟠 | 🟡 teilweise: CI-Audits und Dependabot da, `npm install` im Start bleibt |
| S11 | Sounddateien von chess.com in der Git-Historie (rechtlich, nicht technisch) | 🟠 | 🔴 | ⬜ offen, bewusst (Dateien bleiben, solange das Repo privat ist) |
| S12 | Fortschritt nur im `localStorage`: manipulierbar, geht verloren | ⚪ | – | lokal unverändert; Web-Teil entfällt (M7, keine Konten, keine Rangliste) |
| S13 | Öffnen ins Netz mit `--host 0.0.0.0` | 🟡 | – | ✅ behoben: Start nur auf Loopback, Ausnahme per `OPENING_TRAINER_ALLOW_REMOTE=1` |
| S14 | Inhalte werden bei jedem API-Aufruf neu von der Platte geladen (Last) | ⚪ | 🟠 | ✅ behoben: Cache mit Signatur der Dateien (`cache.py`) |
| S15 | Fehlermeldungen geben interne Details zurück | ⚪ | 🟡 | 🟡 teilweise: `/docs` aus, 500 mit Fehler-ID; `str(e)` in 400ern bleibt |
| S16 | Kein Branch-Schutz und keine CI auf GitHub | 🟡 | 🟠 | ✅ behoben (K0–K6): CI, gitleaks, CodeQL, Branch-Schutz |
| S17 | Ollama-Endpunkt (`OLLAMA_HOST`) und Ollama selbst | 🟡 | 🟠 | unverändert, siehe S17 |

Was bereits gut ist, steht in Abschnitt 4.

---

## 2. Findings im Detail

### S1 DNS-Rebinding auf die lokale API · lokal 🟠

**Stand 22.12.2026: behoben (G5).** `security.py` setzt `TrustedHostMiddleware` (erlaubt: `127.0.0.1`, `localhost`, plus `TRAINER_ALLOWED_HOSTS`) und prüft bei `POST`/`PUT`/`DELETE`/`PATCH` den `Origin`: fremder Origin → 403, fehlender erlaubt (curl, Tests). Offen bleibt nur das optionale Sitzungs-Token pro Serverstart (nicht nötig, solange Host und Origin geprüft werden). Der Befund unten ist der Zustand vom 19.12.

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

**Stand 22.12.2026: teilweise.** Umgesetzt: `CLAUDE_MAX_TOKENS = 2000` (`llm.py`). Offen: Verlauf wird nicht serverseitig gekürzt (weiter bis zu 40 Nachrichten zu 6.000 Zeichen, `app.py`/`llm.py`), kein Limit pro Zeit, kein Tagesbudget, keine Begrenzung gleichzeitiger Anfragen für Ollama. „Pro Nutzer“ und „angemeldete Nutzer“ in der Abhilfe entfallen (M7): lokal gibt es einen Nutzer, das Limit gälte pro App. Das Ausgabenlimit in der Claude-Console bleibt die wichtigste Bremse. Der Befund unten ist der Zustand vom 19.12.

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

**Stand 22.12.2026: behoben (G5, O3).** `restrict` und `weights` höchstens 100 Einträge, `elo`/`elo_self` 0 bis 4000, `moves` höchstens 600 (`app.py`, `llm.py`). Zusätzlich `BodyLimitMiddleware`: 1 MB allgemein, 6 MB für `/api/progress`, 21 MB für den PGN-Upload (Upload selbst: 20 MB, 10.000 Partien, `pgn_upload.py`). Maia-Inferenz läuft unter einem Lock (`_infer_lock`); ein Timeout ist nicht nachgewiesen. Der Befund unten ist der Zustand vom 19.12.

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

**Stand 22.12.2026: offen.** Eingehende Anfragen haben kein Limit. Die Limits in `platform_client.py` (Token-Bucket, Circuit-Breaker) gelten nur für ausgehende Abrufe bei chess.com und Lichess. Lokal gering; hinter einem Proxy dort setzen. „Pro Konto“ in der Abhilfe entfällt (M7).

**Befund:** Kein Endpunkt hat ein Limit. Teuer sind `/api/chat`, `/api/maia/move`, `/api/mixed` (baut Zugbäume) und jeder Aufruf, der Inhalte lädt (S14).

**Abhilfe:**
- Im Reverse-Proxy ein Limit pro IP setzen.
- In der App zusätzlich ein Limit pro Konto, z. B. mit `slowapi` oder einem Token-Bucket in Redis.

### S5 Keine Sicherheits-Header · lokal 🟡, Web 🟠

**Stand 22.12.2026: behoben (P1).** `SecurityHeadersMiddleware` setzt auf jede Antwort CSP (`default-src 'none'`, Hash für das Theme-Skript, `wasm-unsafe-eval` für Stockfish, `frame-ancestors 'none'`), `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`. Nicht gesetzt: HSTS (nur mit HTTPS im Proxy sinnvoll). Der Befund und der Vorschlag unten sind der Zustand vom 19.12.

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

### S6 Keine Anmeldung und Autorisierung · entfällt (M7)

**Entfällt (M7, kein Login, nur lokal).** Login, Konten und Sitzungen sind gestrichen (21.12.2026, ANFORDERUNGEN 9.7), die App ist bewusst für den eigenen Rechner gedacht. Das Finding (fehlende Anmeldung und Autorisierung) trifft damit nicht mehr zu. Wer die App ins Netz stellt, sichert sie selbst ab (z. B. `basic_auth` im Proxy, HTTPS).

### S7 Prompt-Injection im KI-Chat · lokal 🟡, Web 🟠

**Stand 22.12.2026: offen.** Der Client schickt weiter Freitext-Kontext (`ChatContext`: Kommentar, Intro, Pläne, Eröffnungsname) und den Verlauf; die Längen sind begrenzt, der Server prüft den Inhalt nicht gegen `content/`. Lokal ist der Nutzer selbst der Absender; relevant wird es durch fremde Seiten (S1, jetzt abgewehrt) oder im Netz.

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

**Stand 22.12.2026: behoben (G5).** `esc` in `lib/markdown.ts` escaped `&`, `<`, `>`, `"` und `'`; Test in `chat.test.ts`. Bei neuen Links im Renderer weiter nur `https:` zulassen.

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

**Stand 22.12.2026: offen.** `maia.py` lädt weiter über `model.from_pretrained(...)` (Zeile 162); keine Prüfsumme, kein `weights_only`. `maia2` ist auf `>=0.11,<0.12` gepinnt. Das Modell ist optional (Extra `maia`) und wird nur für „Gegen Maia“ geladen.

**Befund:** `maia.py` ruft `maia2.model.from_pretrained(..., save_root=…)` auf. Die Bibliothek lädt die Gewichte beim ersten Start aus dem Netz und lädt sie dann mit PyTorch. Ältere PyTorch-Formate sind Pickle: Wer die Datei oder den Download-Weg kontrolliert, kann damit **Code auf dem Rechner ausführen**. Eine Prüfsumme wird nicht kontrolliert.

**Abhilfe:**
- Die SHA-256 der Modelldatei festhalten und vor dem Laden prüfen.
- Mit `torch.load(..., weights_only=True)` laden, wo `maia2` das erlaubt, notfalls per kleinem Patch.
- Im Web die Gewichte ins Image einbacken statt zur Laufzeit zu laden.
- `maia2` auf eine Version pinnen (`<0.12` ist schon gesetzt).

### S10 Lieferkette · lokal 🟡, Web 🟠

**Stand 22.12.2026: teilweise.** Vorhanden: `.github/workflows/security.yml` (pip-audit, `npm audit --audit-level=high`, gitleaks, CodeQL), `.github/dependabot.yml`, CI mit `npm ci --ignore-scripts` für Audit und Engine, Docker-Build mit `npm ci`, Lizenzprüfung (`.github/scripts/check_licenses.py`). Offen: `cli.py` führt beim ersten Start weiter `npm install` aus (mit Install-Skripten), Python-Hashes werden nicht erzwungen.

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

**Stand 22.12.2026: offen, bewusst.** Die Sounds liegen weiter in `frontend/public/sounds/` und bleiben (Entscheidung des Nutzers); das ist nur vertretbar, solange das Repo privat ist. Vor einem öffentlichen Repo entfernen (siehe Abhilfe).

**Befund:** Seit `41ae46b` liegen 12 MP3s von chess.com unter `frontend/public/sounds/`. In den Anforderungen steht schon: nur vertretbar, solange das Repo privat ist.

**Risiko:** Mit einem öffentlichen Repo oder einem Web-Launch werden die Dateien verbreitet (Urheberrecht). Sie zu löschen reicht nicht, denn sie bleiben in der Git-Historie.

**Abhilfe:**
- Vor dem Launch eigene oder frei lizenzierte Sounds einbauen (z. B. CC0, oder den bestehenden Web-Audio-Fallback).
- Die Dateien vor einer Veröffentlichung mit `git filter-repo --path frontend/public/sounds --invert-paths` aus der Historie entfernen.
- Den Repo-Status „privat“ regelmäßig prüfen.

### S12 Fortschritt im `localStorage` · Web 🟠

**Stand 22.12.2026:** Lokal unverändert (kein Sicherheitsproblem). Der Web-Teil entfällt (M7): keine Konten, keine Rangliste, kein serverseitiger Fortschritt. Wertungen (Opening-Elo) sind lokale Anzeigen.

**Befund:** Fortschritt, Streaks, Theme und Chat-Anbieter liegen im `localStorage`, Perfektionieren im `sessionStorage`. Lokal ist das unkritisch. Die Daten werden beim Laden geparst und normalisiert (`loadStore`, `parseStreak`).

**Risiko im Web:** Werte wie Streaks oder die künftige Opening-Elo lassen sich im Browser beliebig setzen. Für eine Rangliste taugen sie also nicht. Eine XSS-Lücke könnte alles auslesen, Token gehören **nie** in den `localStorage`.

**Abhilfe:**
- Konten entfallen (M7): Fortschritt bleibt lokal, Rangliste gibt es nicht.
- Wertungsrelevante Dinge (Rating, Ranglisten) nur auf dem Server berechnen.
- Den `localStorage` höchstens als Offline-Cache nutzen.

### S13 Öffnen ins Netz mit `--host` · lokal 🟡

**Stand 22.12.2026: behoben, anders als vorgeschlagen.** `cli.py` ruft `accounts_config.check_bind(host)` auf: ein Start auf einer Nicht-Loopback-Adresse bricht mit Fehlermeldung ab, außer `OPENING_TRAINER_ALLOW_REMOTE=1` ist gesetzt (nur das Docker-Image setzt es, Port an `127.0.0.1`). Die Variable `TRAINER_ALLOW_REMOTE_CLAUDE` aus dem Vorschlag gibt es nicht und sie wird nicht gebraucht.

**Befund:** Standard ist `127.0.0.1`, das ist gut. `--host 0.0.0.0` macht die App ohne Schutz im ganzen WLAN erreichbar. Dann kann jeder im Netz den Claude-Chat auf Kosten des Besitzers nutzen (S2).

**Abhilfe:** Beim Start mit einer anderen Adresse als Loopback eine Warnung ausgeben. Der Claude-Chat ist dann nur erlaubt, wenn `TRAINER_ALLOW_REMOTE_CLAUDE=1` gesetzt ist.

### S14 Inhalte bei jedem Aufruf neu laden · Web 🟠

**Stand 22.12.2026: behoben.** `cache.py` hält die geladenen Inhalte im Speicher; der Schlüssel ist die Signatur (Pfad, Änderungszeit, Größe) aller Dateien in `content/` und den eigenen Linien. Änderungen sind trotzdem sofort sichtbar, ein Neuparsen passiert nur bei geänderten Dateien.

**Befund:** `openings_data()` lädt und parst bei **jedem** API-Aufruf alle TOML- und PGN-Dateien. Lokal ist das gewollt, damit Änderungen sofort sichtbar sind. Im Web lässt sich damit sehr leicht CPU-Last erzeugen.

**Abhilfe:** Im Web einen Cache mit Invalidierung über das Änderungsdatum oder beim Deploy einsetzen. Das Neuladen bei jedem Aufruf nur im Entwicklungsmodus.

### S15 Fehlermeldungen mit Details · Web 🟡

**Stand 22.12.2026: teilweise.** Umgesetzt: `/docs`, `/redoc` und `/openapi.json` sind aus (nur mit `TRAINER_DOCS=1`), unbehandelte Fehler liefern 500 mit Fehler-ID und schreiben Einzelheiten nur ins Log, 422 gibt die Eingabewerte nicht mehr zurück (`security.py`). Offen: mehrere `HTTPException(400, str(e))` in `app.py` und `errors` aus der Validierung in `/api/openings`. Lokal unkritisch.

**Befund:** `HTTPException(400, str(e))` gibt Fehlertexte aus python-chess und Pydantic weiter, und `/api/openings` liefert `errors` aus der Validierung. Der Validierungsfehler von FastAPI gibt die ganze Eingabe zurück (getestet). Die Claude-Fehler werden in feste deutsche Texte übersetzt, das ist gut.

**Abhilfe:** Im Web keine internen Validierungsfehler der Inhalte ausliefern, die Docs (`/docs`, `/openapi.json`) abschalten (`FastAPI(docs_url=None, redoc_url=None, openapi_url=None)`) und Fehlerdetails nur ins Server-Log schreiben.

### S16 Repo-Schutz · 🟡 / Web 🟠

**Stand 22.12.2026: behoben (K0–K6).** `.github/workflows/` enthält `ci.yml`, `e2e.yml`, `quality.yml`, `security.yml`, `docker.yml` und `dependabot-automerge.yml`; `.gitignore` enthält `.env` und `.env.*`. Den Branch-Schutz auf `main` (Pflichtprüfungen, nur per Pull Request) beschreibt ANFORDERUNGEN 11; er liegt in den GitHub-Einstellungen und ist aus dem Code nicht prüfbar. 2FA für Mitwirkende ebenso nicht.

**Befund:** Es gibt keinen Ordner `.github/` (keine CI) und keine nachweisbare Branch-Protection auf `main`. Ein Secret-Scan der Git-Historie hat **keine echten Schlüssel** gefunden, nur den Platzhalter `ANTHROPIC_API_KEY=…` in der Doku. `.claude/settings.local.json` steht in `.gitignore`, das ist gut.

**Abhilfe:**
- Branch-Protection für `main`: nur über Pull Request, CI muss grün sein.
- Bei GitHub „Secret scanning“ und „Push protection“ einschalten.
- Einen `.gitignore`-Eintrag für `.env*` ergänzen.
- 2FA für alle Mitwirkenden.

### S17 Ollama · 🟡 / Web 🟠

**Stand 22.12.2026: unverändert.** `OLLAMA_HOST` kommt nur aus der Umgebung (`llm.py`), nicht aus der Anfrage. Ollama nur auf `127.0.0.1` betreiben.

**Befund:** Die Adresse kommt nur aus der Umgebungsvariable `OLLAMA_HOST` und nicht aus der Anfrage. SSRF über die API ist damit ausgeschlossen. Ollama selbst hat **keine Anmeldung**. Läuft es mit `OLLAMA_HOST=0.0.0.0`, kann jeder im Netz Modelle laden, löschen und nutzen.

**Abhilfe:** Ollama nur auf `127.0.0.1` binden. Im Web läuft Ollama in einem internen Netz ohne öffentlichen Port, oder es entfällt ganz und der Chat geht nur über Claude.

---

## 3. Falls jemand die App selbst ins Netz stellt (Konten entfallen, M7)

**Stand 22.12.2026:** Ein Web-Launch ist nicht geplant; dieser Abschnitt ist nur Hintergrund. Login, Konten, Sitzungen und Passwörter wurden entfernt (M7), ebenso Server-Modus und Session-Secret. Die Unterabschnitte 3.2 bis 3.4 zu Anmeldung, Sitzungen, Autorisierung und Kontodaten sind **entfallen (M7)**; sie bleiben nur als Hintergrund stehen, falls das je wieder aufgenommen wird. Was weiter gilt: Header (schon in der App, S5), Body-Limits (schon in der App, S3), Rate-Limits im Proxy (S4), Loopback-Schutz, Schlüssel für den KI-Chat, Abhängigkeiten.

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

### 3.5 Schlüssel und Betrieb (gilt weiter, soweit der KI-Chat genutzt wird)

- Den Claude-API-Key in einem Secret-Store ablegen (Umgebungsvariable des Hosters, Docker Secrets, Vault), nie im Repo oder Image. Pro Umgebung ein eigener Key (dev, prod) mit Ausgabenlimit in der Console. Den Key regelmäßig rotieren.
- Container läuft als Nicht-Root mit schreibgeschütztem Dateisystem. Nur der Proxy-Port ist öffentlich, Datenbank, Redis und Ollama nicht.
- **Logging und Überwachung:** strukturierte Logs (`OPENING_TRAINER_LOG_FORMAT=json`) ohne Tokens und Chat-Inhalte. Alarme bei ungewöhnlich hohen Claude-Kosten oder 5xx-Spitzen.
- **Updates:** Dependabot und ein wöchentliches Rebuild des Images mit aktuellen Basis-Images.
- Ein Backup- und Wiederherstellungstest vor dem Launch.

### 3.6 Checkliste vor einem Betrieb im Netz

Nur relevant, wenn jemand die App ins Netz stellt. Status vom 22.12.2026; ✅ ist im Code erledigt, ⬜ offen, „entfällt“ wegen M7.

- ✅ S1: Host- und Origin-Prüfung aktiv (`TRAINER_ALLOWED_HOSTS` auf die eigene Domain setzen, ohne `*`)
- ⬜ S2: Verlauf kürzen, Budget für den Chat; `max_tokens` ist schon 2000; Ausgabenlimit in der Console setzen
- ✅ S3: Grenzen in den Pydantic-Modellen und Body-Limit; ⬜ S4: Rate-Limits im Proxy
- ✅ S5: Sicherheits-Header inklusive CSP; ⬜ HSTS im Proxy (HTTPS)
- S6: entfällt (M7), kein Login; Schutz im Proxy (`basic_auth`)
- ⬜ S7: Chat-Kontext serverseitig aus `content/`
- ✅ S8: `esc` erweitert, Test vorhanden
- ⬜ S9: Modell-Hash geprüft, Gewichte im Image
- 🟡 S10: CI mit Audits und Dependabot da; `npm install` im Start offen
- ⬜ S11: Sounds ersetzt und aus der Historie entfernt (vor einem öffentlichen Repo)
- S12: entfällt für den Web-Teil (M7), Fortschritt bleibt lokal
- ✅ S14: Inhalte gecacht; 🟡 S15: `/docs` aus, Fehlerdetails in 400ern noch offen
- ✅ S16: Branch-Schutz, Secret-Scanning (gitleaks); 2FA nicht prüfbar
- entfällt (M7): Datenschutzerklärung und AVV für Konten; bei Nutzung des Claude-Chats gehen Inhalte an Anthropic
- ⬜ Ein externer Penetrationstest oder mindestens OWASP ZAP gegen eine Staging-Umgebung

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
- **Standardmäßig nur Loopback:** `127.0.0.1`; ein Start auf einer anderen Adresse wird abgelehnt (`check_bind`).
- **Seit dem 19.12. dazugekommen:** Host- und Origin-Prüfung, Security-Header mit CSP, Body-Limits, Fehler-ID statt Interna bei 500, Inhalts-Cache, CI mit Audits, gitleaks und CodeQL, Dependabot.
- **Kein Konten- und Sitzungscode mehr (M7):** Die dazugehörigen Angriffsflächen (Passwörter, Cookies, Sitzungen, IDOR) gibt es nicht.

---

## 5. Empfohlene Reihenfolge (Stand 22.12.2026)

1. **Erledigt (G5, P1, O3, K0–K6):** S1, S3, S5, S8, S13, S14, S16.
2. **Lokal noch sinnvoll und klein:**
   - S2: Verlauf serverseitig kürzen, Ausgabenlimit in der Claude-Console setzen
   - S9: Prüfsumme und `weights_only` für das Maia-Modell
   - S10: `npm install` im Start durch `npm ci --ignore-scripts` ersetzen (im Test prüfen)
   - S15: `str(e)` in den 400ern durch feste Texte ersetzen
3. **Vor einem öffentlichen Repo:** S11 (Sounds samt Historie entfernen).
4. **Nur falls jemand die App ins Netz stellt:** S4 (Rate-Limits im Proxy), HSTS, S7, `basic_auth` und HTTPS im Proxy (siehe [betrieb/k7-deploy-vorlage.md](betrieb/k7-deploy-vorlage.md)).

## Status G5 (Sofortmaßnahmen), Branch `feature/g5-sicherheit`
S1, S2, S3 und S8 wurden umgesetzt: `security.py` (Host-/Origin-Prüfung, `TRAINER_ALLOWED_HOSTS`), `CLAUDE_MAX_TOKENS = 2000`, Grenzen für Maia- und Buch-Anfragen, `esc` escaped `"` und `'`. Tests: `tests/test_security.py`, `chat.test.ts`. Von S2 ist nur die Token-Grenze umgesetzt (siehe oben).
