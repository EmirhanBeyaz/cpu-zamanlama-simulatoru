from __future__ import annotations

import datetime as dt
import os
from pathlib import Path
from typing import Any


BASE_DIR = Path(__file__).resolve().parent
APP_NAME = "CPU Zamanlama Simülatörü API"
DATABASE_DIR = BASE_DIR / "database"
DEFAULT_DB_PATH = DATABASE_DIR / "cpu_scheduler.db"
SESSION_DAYS = 7
PASSWORD_ITERATIONS = 260_000


PLACEHOLDER_ENV_VALUES = {
    "smtp.example.com",
    "simucpu@example.com",
    "uygulama-sifresi",
}


def load_env_file(path: Path, *, skip_placeholders: bool = False) -> None:
    """Basit .env okuyucu. Ortamda tanimli degerlerin ustune yazmaz."""

    if not path.exists():
        return
    for raw_line in path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        key = key.strip()
        value = value.strip().strip('"').strip("'")
        if skip_placeholders and value in PLACEHOLDER_ENV_VALUES:
            continue
        if key and key not in os.environ:
            os.environ[key] = value


load_env_file(BASE_DIR / ".env")
if not (BASE_DIR / ".env").exists():
    load_env_file(BASE_DIR / ".env.example", skip_placeholders=True)


class AppError(Exception):
    """API içinde istemciye döndürülecek kontrollü hata."""

    def __init__(self, status: int, message: str, details: Any | None = None) -> None:
        super().__init__(message)
        self.status = status
        self.message = message
        self.details = details


def utcnow() -> str:
    return dt.datetime.now(dt.timezone.utc).replace(microsecond=0).isoformat()


def log_olay(mesaj: str) -> None:
    """Terminalde görünen kısa ve okunabilir uygulama logu yazar."""

    zaman = dt.datetime.now().strftime("%H:%M:%S")
    print(f"[{zaman}] {mesaj}", flush=True)
