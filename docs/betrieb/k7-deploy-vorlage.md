# K7: Deploy-Ziel, Staging und CD (Entscheidungsvorlage)

Stand 21.12.2026. Nur eine Vorlage zum Entscheiden, es wird nichts deployt. **Seit M7 (21.12.2026) gibt es keinen Login, keine Konten und keinen Server-Modus:** Die App ist für den eigenen Rechner gedacht; wer sie ins Netz stellt, sichert sie selbst ab (siehe unten). **Preise sind Größenordnungen aus dem Gedächtnis, nicht aktuell geprüft** (Stand Recherche: keine), vor der Entscheidung auf den Anbieterseiten nachsehen.

## Randbedingungen (aus dem Code und den Spikes)
- **Ein Container, ein Volume `/data`:** DuckDB erlaubt nur einen schreibenden Prozess. Also nicht skalieren, nicht zwei Instanzen auf dasselbe Volume. Ausfall beim Update (wenige Sekunden) ist okay.
- **Konten:** Login und Konten entfallen (M7, 21.12.2026), ebenso Postgres. Es bleibt die lokale Datenbank `accounts.sqlite` (lokaler Nutzer, chess.com-Name, Analyse-Umfang); ihr Ort lässt sich weiter mit `OPENING_TRAINER_DB_URL` setzen. Gesichert wird `/data` (Warehouse, Fortschritt).
- **Absicherung im Netz (Server-Modus, `OPENING_TRAINER_MODE`, `OPENING_TRAINER_SECRET`, `OPENING_TRAINER_PUBLIC_BASE_URL`, Login/Secure-Cookie: entfallen, M7):** Docker nur für den eigenen Rechner, Port an `127.0.0.1` binden (`127.0.0.1:8000:8000`). Wer die App ins Netz stellt, muss selbst absichern, z. B. `basic_auth` im Proxy (Caddy) plus HTTPS. Weiter gelten `TRAINER_ALLOWED_HOSTS` (Domain, ohne `*`) und `OPENING_TRAINER_ALLOW_REMOTE`. Nützlich im Betrieb: `OPENING_TRAINER_LOG_FORMAT=json`, `OPENING_TRAINER_BROWSER_CONTRIB`.
- **Rechenbedarf (P12):** Analyse läuft über Prozesse, Kerne − 2, je ca. 400 MB. 921 Partien ≈ 37 min auf 8 Prozessen, 500 Partien ≈ 23 min; auf 1–2 Kernen ein Vielfaches (nativ 1 Prozess: Durchgang 1 für 921 Partien ≈ 11 min, Durchgang 2 mehrere Stunden). Das Image enthält noch kein natives Stockfish (offen in L4/P3). Ohne Analyse läuft die App auf einem kleinen Server.
- **DSGVO:** Standort in der EU, Verarbeitungsvertrag (AV-Vertrag) mit dem Anbieter, Löschen/Export (M6, P10) vor dem öffentlichen Start (M6 mit dem Login entfallen; ohne Konten gibt es keine Nutzerdaten auf dem Server).
- **Backups:** `trainer backup create` braucht für DuckDB den gestoppten Server oder einen Lauf im Serverprozess (siehe `backup.md`); Archive außerhalb des Servers ablegen.

## Optionen

| | A: Hetzner Cloud VPS + Compose + Caddy | B: Fly.io | C: Render / Railway | D: eigener Rechner + Cloudflare Tunnel |
|---|---|---|---|---|
| Kosten/Monat (grob) | ca. 4–8 € (2–4 vCPU) bzw. 15–20 € mit 8 vCPU | ca. 10–30 € (Maschine + Volume) | ca. 10–35 € (Dienst + Disk) | 0–5 € (Strom, Domain) |
| Aufwand | mittel: einmal Server einrichten (SSH, Docker, Firewall), danach Skript | mittel: `fly.toml`, CLI, Volume | niedrig: Web-Oberfläche, Image-URL eintragen | mittel: Rechner läuft dauerhaft, Tunnel einrichten |
| CPU für Analyse | günstig, dedizierte Kerne wählbar | teuer bei vielen Kernen | teuer bei vielen Kernen | stark (z. B. 10 Kerne), aber nur wenn der Rechner an ist |
| EU-Standort | ja (Falkenstein, Nürnberg, Helsinki) | ja (z. B. Frankfurt, Paris) | ja, je nach Region wählbar | Rechner zu Hause; Cloudflare als US-Firma im Weg |
| Backups | Provider-Snapshots (+ ca. 20 % Preis) und Archiv per Skript auf Storage Box | Volume-Snapshots, begrenzt | Disk-Snapshots, je nach Tarif | selbst (z. B. externe Platte) |
| Risiko | Wartung (Updates) liegt bei uns | Volume ist an eine Maschine gebunden | Disk-Dienste teils eingeschränkt | Ausfall bei Strom/Internet, DSGVO und Router-Sicherheit |

## Empfehlung
**Option A: Hetzner Cloud (EU) mit Docker Compose und Caddy.** Ein Server mit 4 vCPU reicht für Training und gelegentliche Analyse; Caddy holt das HTTPS-Zertifikat von allein, das Image kommt fertig von ghcr. Es ist die billigste Option mit festen Kernen für Stockfish, EU-Standort inklusive, und alles ist in zwei kleinen Dateien beschrieben (`deploy/compose.example.yml`, `deploy/Caddyfile.example`). Plattform-Dienste (B, C) sind bequemer, aber bei CPU-Bedarf teurer; D ist nur für private Tests sinnvoll.

## Staging und CD
- **Staging:** zweite Compose-Instanz auf demselben Server (eigene Subdomain `staging.…`, eigenes Volume, `TRAINER_ALLOWED_HOSTS` dort anders), Image-Tag `latest` von `main`. Zugriff nur mit Passwort im Caddy (Basic Auth).
- **Produktion:** nur getaggte Stände. Ablauf: `git tag v0.1.0` → Workflow baut und pusht `ghcr.io/…:v0.1.0` (heute pusht `docker.yml` nur `latest` und `<sha>` von `main`; der Tag-Trigger kommt in der Umsetzung dazu) → Deploy-Job per SSH: **Backup**, `docker compose pull`, `up -d`, Healthcheck `/readyz`. Migrationen (Alembic) laufen beim Start; das Backup davor ist die Absicherung.
- **Rollback:** in `compose.yml` den vorherigen Image-Tag eintragen, `up -d`; war die Migration nicht rückwärtskompatibel, zusätzlich das Backup einspielen (`backup restore`).
- Geheimnisse (SSH-Schlüssel, API-Keys) nur in GitHub Environments bzw. in einer `.env` auf dem Server, nie im Repo.

## Was Tom entscheiden muss
1. **Anbieter** (Empfehlung Hetzner) und **Budget** pro Monat (ca. 5–20 €).
2. **Domain** (z. B. ca. 10–15 €/Jahr) und welche Subdomains (App, Staging).
3. **Analyse auf dem Server?** Ja bedeutet mehr Kerne (und natives Stockfish im Image, L4/P3); nein bedeutet kleinster Server.
4. **Öffentlich oder nur für Freunde?** Ohne Login nur mit Schutz im Proxy (`basic_auth`); Registrierung, Mailversand (M5) und Löschen/Export (M6) entfallen (M7).
5. **Wer betreibt:** Tom allein (Updates, Backups prüfen) oder gemeinsam.
