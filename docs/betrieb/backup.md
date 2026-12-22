# Backups und Wiederherstellung (P5)

Gesichert wird alles Top-Level in `data/` (oder `OPENING_TRAINER_DATA`): alle `*.sqlite`/`*.db` (Warteschlange …; Konten entfallen seit M7),
das DuckDB-Warehouse `*.duckdb` und `progress.json`. Neue SQLite-Dateien sind automatisch dabei.

```
uv run trainer backup create [--out DIR] [--keep N]   # Standard: data/backups, --keep löscht die ältesten
uv run trainer backup list [--out DIR]
uv run trainer backup verify ARCHIV
uv run trainer backup restore ARCHIV --yes
```

- **SQLite** wird über die Online-Backup-API kopiert (konsistent, auch bei laufendem Server).
- **DuckDB** erlaubt nur einen Prozess an der Datei. `backup create` öffnet sie selbst (CHECKPOINT, dann Kopie) und
  meldet „von einem anderen Prozess geöffnet“, solange der Server läuft: Server kurz beenden oder das Backup im
  Serverprozess auslösen (`create_backup(warehouse=…)`).
- Das Archiv (`tar.gz`) enthält `manifest.json` mit Dateien, SHA-256, Schema-Versionen, Zeilen je Tabelle, App-Version
  und Zeitpunkt. `verify` prüft Hashes, öffnet jede Datenbank und vergleicht die Zeilenzahlen.
- `restore` verweigert bei laufendem Server (Sperre), prüft das Archiv zuerst, legt ein Sicherheits-Backup
  (`opening-trainer-vor-restore-…`) des alten Stands an und tauscht jede Datei atomar aus.

## Wiederherstellung üben (vierteljährlich, nach größeren Änderungen)

1. `uv run trainer backup create --out /tmp/uebung` und `uv run trainer backup verify <Archiv>`.
2. Mit leerem Ordner üben, nicht mit den Echtdaten: `OPENING_TRAINER_DATA=/tmp/leer uv run trainer backup restore <Archiv> --yes`.
3. `OPENING_TRAINER_DATA=/tmp/leer uv run trainer warehouse stats`: Zeilenzahlen mit der Ausgabe von `verify` vergleichen.
4. Echtfall: Server beenden, `restore --yes`, Server starten, `/readyz` und „Meine Partien“ prüfen. Das Sicherheits-Backup
   bleibt in `data/backups/`, bis man es löscht.
