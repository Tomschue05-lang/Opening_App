"""Nutzer und Einstellungen je Nutzer (Task M1).

Datenbank: SQLAlchemy 2 mit Alembic-Migrationen, Standard SQLite in ``<data>/accounts.sqlite``, Postgres über
``OPENING_TRAINER_DB_URL`` ohne Code-Änderung. Die ``user_id`` ist dieselbe wie im Warehouse (L1); Master ist diese
Datenbank, ``dim_user`` im Warehouse nur ein Spiegel.

Die App läuft nur lokal und ohne Login (Login gestrichen, Entscheidung des Nutzers 21.12.2026): Es gibt genau den
automatischen Nutzer mit der ``user_id`` aus ``<data>/local-user.json`` (``local.ensure_local_user``); Endpunkte
holen ihn mit ``Depends(warehouse.users.current_user)``. Start nur auf Loopback (``config.check_bind``).

Module: ``config`` (Einstellungen, Startprüfung), ``models`` (Tabellen ``users``, ``user_settings``,
``linked_accounts``), ``db`` (Engine, Migrationen), ``local`` (lokaler Nutzer), ``api`` (``/healthz``, Vorbereitung).
"""
