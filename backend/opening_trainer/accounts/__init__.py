"""Konten, Anmeldearten und Sitzungen (Task M1, Grundlage für M2–M6).

Datenbank: SQLAlchemy 2 mit Alembic-Migrationen, Standard SQLite in ``<data>/accounts.sqlite``, Postgres über
``OPENING_TRAINER_DB_URL`` ohne Code-Änderung. Die ``user_id`` ist dieselbe wie im Warehouse (L1); Master ist diese
Datenbank, ``dim_user`` im Warehouse nur ein Spiegel.

Betriebsart ``OPENING_TRAINER_MODE`` (``config``):

- ``local`` (Standard): ohne Login; der automatische Nutzer mit der ``user_id`` aus ``<data>/local-user.json``
  (``local.ensure_local_user``). Start nur auf Loopback.
- ``server``: Jede Anfrage unter ``/api`` außer ``/api/auth/*`` braucht eine gültige Sitzung (Cookie
  ``__Host-session``), sonst 401. Die Prüfung sitzt an einer Stelle: ``app.create_app`` hängt
  ``warehouse.users.require_session`` als globale Abhängigkeit an die App; Endpunkte holen den Nutzer mit
  ``Depends(users.current_user)``.

Module: ``config`` (Einstellungen, Startprüfung), ``models`` (Tabellen), ``db`` (Engine, Migrationen), ``sessions``
(Token, Hash, Prüfung, gleitender Ablauf), ``local`` (lokaler Nutzer), ``api`` (``/healthz``, öffentliche Pfade,
Vorbereitung), ``auth`` (``/api/auth/*``: Anmelden, Registrieren, Abmelden, M2), ``passwords`` (argon2id, Regeln),
``ratelimit`` (Fehlversuche in der Tabelle ``login_attempts``).

**Daten je Nutzer (Plan für M2/M3, noch nicht umgesetzt):** Die bestehenden Ablagen sind global und gehören im
lokalen Modus dem lokalen Nutzer; im Server-Modus erreicht sie nur ein angemeldeter Nutzer, getrennt werden sie in M3:

- ``progress_store`` (``<data>/progress.json``): wird ``<data>/users/<user_id>/progress.json`` (oder eine Tabelle
  ``progress`` mit Revision/ETag, Review M3); die Endpunkte erhalten ``user: User = Depends(current_user)`` und lesen
  den Pfad aus ``user.user_id``. Die bisherige Datei geht an den lokalen Nutzer.
- ``custom_lines`` (``<data>/eigene-linien/``): Ordner je ``user_id``; ``Book``/``ContentCache`` bekommen die
  eigenen Linien je Nutzer statt global (Cache-Schlüssel um ``user_id`` erweitern).
- chess.com-Cache (``OPENING_TRAINER_CACHE``): Die Rohdaten je Monat bleiben geteilt (öffentliche Partien), die
  Zuordnung zu einem Nutzer läuft über ``linked_accounts`` (gleiche ``account_id`` wie ``dim_account``); Endpunkte
  mit ``{user}`` im Pfad prüfen dann, dass das Konto dem Nutzer gehört (kein IDOR). ``analysis.json`` je Nutzer.
- Warehouse: schon heute je ``user_id``; ``current_user`` liefert im Server-Modus den angemeldeten Nutzer.
"""
