"""Gemeinsame Test-Einstellungen: lokale Daten (Fortschritt, eigene Linien) nie im echten data/-Ordner."""

import pickle
import sys

import pytest

_OPENING_CACHE: dict[tuple, bytes] = {}  # je Worker; gepickelt, damit jeder Test eigene Kopien bekommt


@pytest.fixture(scope="session", autouse=True)
def _opening_load_cache():
    """K9: ``content.load_opening`` parst Inhalte (PGN, TOML) je Aufruf neu und kostete den Großteil der Testzeit.

    Je Worker einmal laden, danach pro Aufruf eine frische Kopie (pickle); der Schlüssel enthält Pfad sowie
    Größe und Änderungszeit aller Dateien im Ordner, geänderte Inhalte werden also neu geladen. Die App selbst
    hat dafür ``content._load_cached`` (nur in Tests ersetzt).
    """
    from opening_trainer import content

    original = content.load_opening

    def cached(folder, issues=None):
        sig = tuple((str(f), f.stat().st_mtime_ns, f.stat().st_size) for f in sorted(folder.rglob("*")) if f.is_file())
        key = (str(folder), sig)
        if key not in _OPENING_CACHE:
            own: list = []
            opening = original(folder, own)
            _OPENING_CACHE[key] = pickle.dumps((opening, own))
        opening, own = pickle.loads(_OPENING_CACHE[key])  # noqa: S301
        if issues is not None:
            issues.extend(own)
        return opening

    from opening_trainer import book, chesscom

    def tree_sig(*dirs):
        """Pfad, Größe und Änderungszeit aller Dateien unter den Ordnern (None und fehlende Ordner zählen nicht)."""
        return tuple(
            (str(f), f.stat().st_mtime_ns, f.stat().st_size)
            for d in dirs
            if d is not None and d.exists()
            for f in sorted(d.rglob("*"))
            if f.is_file()
        )

    def memo(key, build):
        if key not in _OPENING_CACHE:
            _OPENING_CACHE[key] = pickle.dumps(build())
        return pickle.loads(_OPENING_CACHE[key])  # noqa: S301

    original_rep = chesscom.load_repertoire
    original_load = book.Book._load

    def cached_rep(content_dir, custom_dir=None):
        return memo(("rep", tree_sig(content_dir, custom_dir)), lambda: original_rep(content_dir, custom_dir))

    def cached_book_load(self):
        key = ("book", tree_sig(self.data_dir, self.content_dir, self.custom_dir))
        if key not in _OPENING_CACHE:
            original_load(self)
            _OPENING_CACHE[key] = pickle.dumps((self._names, self._rep, self._extra))
        else:
            self._names, self._rep, self._extra = pickle.loads(_OPENING_CACHE[key])  # noqa: S301

    mp = pytest.MonkeyPatch()
    mp.setattr(content, "load_opening", cached)
    # Der Cache der App hielte jede Testkopie von content/ im Speicher; test_cache.py prüft ihn über ``app_cache``.
    cached.app_cache = content._load_cached
    mp.setattr(content, "_load_cached", cached)
    mp.setattr(chesscom, "load_repertoire", cached_rep)
    mp.setattr(book.Book, "_load", cached_book_load)
    yield
    mp.undo()


@pytest.fixture(autouse=True)
def _isolated_data(tmp_path, monkeypatch):
    monkeypatch.setenv("OPENING_TRAINER_DATA", str(tmp_path / "daten"))
    monkeypatch.setenv("OPENING_TRAINER_OFFLINE", "1")  # kein Netz in Tests
    yield
    aapi = sys.modules.get("opening_trainer.warehouse.analysis_api")
    if aapi is not None:
        aapi.runner.shutdown()  # Analyse-Worker (L4) zuerst stoppen, sonst hält er die DuckDB-Verbindung
    db = sys.modules.get("opening_trainer.warehouse.db")
    if db is not None:
        db.close_all()  # DuckDB-Dateien der Tests schließen (Warehouse, L1)
    jobs = sys.modules.get("opening_trainer.jobs")
    if jobs is not None:
        jobs.close_all()  # Warteschlangen der Tests schließen (P3)


@pytest.fixture(autouse=True)
def _platform_client_clean():
    """Plattform-Client (P9): frischer Zustand je Test, ohne Token-Bucket (sonst warten Tests auf die Rate)."""
    from opening_trainer import platform_client

    platform_client.reset(throttle=False)
    yield
    platform_client.reset()
