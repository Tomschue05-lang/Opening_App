# syntax=docker/dockerfile:1
# Opening-Trainer als Image (K5). Mehrstufig: Frontend bauen, dann schlankes Python-Laufzeit-Image.
# Basis-Images per Digest gepinnt (Tags nur zur Lesbarkeit); Updates über Dependabot/Renovate oder von Hand.

# ---- Stufe 1: Frontend bauen (inkl. Stockfish-WASM per prebuild) ----
FROM node:22-slim@sha256:c88745c2d38bc82ba20d2bdfdb18423b1d2b8968dbcfc6dbae140044ed14b31e AS frontend
WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# ---- Stufe 2: Laufzeit ----
FROM python:3.12-slim@sha256:d348349087e79cfc52b4a3eda389c62ff9cee8f71f01cafb9e0f4e3e7eb70c14 AS runtime
# Commit des ausgelieferten Stands (für die Lizenzseite, P7); nach FROM, damit die Stufe ihn kennt
ARG OPENING_TRAINER_COMMIT=
# uv 0.14.0
COPY --from=ghcr.io/astral-sh/uv@sha256:63f073253f2826c7776cfd6072c08003422c4ada0ed87c7edc734ad2358f2c7f /uv /usr/local/bin/uv

ENV UV_LINK_MODE=copy \
    UV_COMPILE_BYTECODE=1 \
    UV_PYTHON_DOWNLOADS=never \
    UV_PROJECT_ENVIRONMENT=/opt/venv \
    PATH="/opt/venv/bin:$PATH" \
    PYTHONUNBUFFERED=1 \
    OPENING_TRAINER_DATA=/data \
    OPENING_TRAINER_ALLOW_REMOTE=1 \
    OPENING_TRAINER_COMMIT=${OPENING_TRAINER_COMMIT}

WORKDIR /app

# Abhängigkeiten zuerst (Cache-Schicht); ohne dev-Gruppe und ohne Extra „maia“ (PyTorch)
COPY pyproject.toml uv.lock ./
RUN uv sync --locked --no-dev --no-install-project

# Projekt: nur, was zur Laufzeit gebraucht wird (README verlangt hatchling über pyproject)
COPY README.md ./
COPY backend ./backend
COPY content ./content
COPY data/openings ./data/openings
COPY --from=frontend /app/frontend/dist ./frontend/dist
RUN uv sync --locked --no-dev

# Nutzer ohne root; /data ist das Volume für Fortschritt und eigene Linien
RUN useradd --system --uid 10001 --home-dir /app --shell /usr/sbin/nologin trainer \
    && mkdir /data && chown trainer /data
USER trainer
VOLUME /data
EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
    CMD ["python", "-c", "import urllib.request,sys; sys.exit(0 if urllib.request.urlopen('http://127.0.0.1:8000/', timeout=4).status == 200 else 1)"]

CMD ["trainer", "--host", "0.0.0.0", "--port", "8000", "--no-browser"]
