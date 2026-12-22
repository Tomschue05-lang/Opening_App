"""Fehlertexte für Clients (S15): feste, verständliche Meldungen, Details nur ins Log.

Ausnahme-Texte (Dateipfade, Treiber- und Netzwerkmeldungen) gehen nie in eine Antwort. Jede Funktion hier
schreibt die Ausnahme samt Stacktrace mit der ``request_id`` ins Log (der Client sieht die ID im Header
``X-Request-ID``) und liefert eine feste Meldung. Fachliche Meldungen, die der Nutzer braucht (ungültiger Name,
illegaler Zug, PGN-Fehler) und die festen Texte von chess.com/Lichess (``platform_client``) bleiben an ihrer
Stelle und laufen nicht hierüber.
"""

from __future__ import annotations

import logging

from fastapi import HTTPException

from .logging_setup import error_log

WAREHOUSE_LOCKED = (
    "Die Auswertungsdaten sind von einem anderen Prozess geöffnet, z. B. vom laufenden `trainer`. "
    "Server beenden oder den Import über „Meine Partien“ (Laden) anstoßen."
)
WAREHOUSE_DOWN = "Die Auswertungsdaten sind gerade nicht verfügbar."
ENGINE_DOWN = "Stockfish ist nicht verfügbar. Bitte Installation prüfen."
MAIA_DOWN = "Maia konnte nicht geladen werden. Bitte später erneut versuchen."
INVALID_FEN = "Ungültige FEN"
SYNC_FAILED = "Abruf fehlgeschlagen"


def log_detail(what: str, exc: BaseException, level: int = logging.WARNING) -> None:
    """Die Ausnahme mit Stacktrace ins Log; ``request_id`` hängt der Formatter an."""
    error_log.log(level, "%s: %s", what, exc, exc_info=exc)


def warehouse_text(exc: BaseException) -> str:
    """Feste Meldung zu einem Warehouse-Fehler (der Text enthält sonst Dateipfade und Treibermeldungen)."""
    from .warehouse.db import WarehouseLocked

    log_detail("Warehouse", exc)
    return WAREHOUSE_LOCKED if isinstance(exc, WarehouseLocked) else WAREHOUSE_DOWN


def warehouse_fail(exc: BaseException) -> HTTPException:
    return HTTPException(503, warehouse_text(exc))


def engine_fail(exc: BaseException) -> HTTPException:
    log_detail("Engine", exc)
    return HTTPException(503, ENGINE_DOWN)
