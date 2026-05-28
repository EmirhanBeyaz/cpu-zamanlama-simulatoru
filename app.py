from __future__ import annotations

import argparse
import json
import mimetypes
import os
import re
import urllib.parse
from contextlib import AbstractContextManager
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any

from config import APP_NAME, BASE_DIR, DEFAULT_DB_PATH, AppError, log_olay, utcnow
from models.user_model import db_session, find_user_by_token, init_db
from routes import auth_routes, scenario_routes, simulation_routes


class ApiHandler(BaseHTTPRequestHandler):
    """Standart kütüphane ile yazılmış JSON API yönlendiricisi."""

    server_version = "CpuSchedulerAPI/1.0"
    db_path = DEFAULT_DB_PATH
    html_routes = {
        "/": "login.html",
        "/home": "index.html",
        "/about": "about.html",
        "/login": "login.html",
        "/register": "register.html",
        "/simulation": "simulation.html",
        "/sample-simulation": "results.html",
        "/results": "results.html",
        "/comparison": "comparison.html",
        "/scenarios": "scenarios.html",
        "/scenario-detail": "scenario_detail.html",
        "/user-panel": "user_panel.html",
        "/contact": "contact.html",
    }
    hydrated_templates = {
        "comparison.html",
        "scenarios.html",
        "scenario_detail.html",
        "simulation.html",
        "results.html",
        "user_panel.html",
    }

    def log_message(self, fmt: str, *args: Any) -> None:
        return

    def do_OPTIONS(self) -> None:
        self.send_response(204)
        self.add_common_headers()
        self.end_headers()

    def do_GET(self) -> None:
        self.dispatch("GET")

    def do_POST(self) -> None:
        self.dispatch("POST")

    def do_PUT(self) -> None:
        self.dispatch("PUT")

    def do_DELETE(self) -> None:
        self.dispatch("DELETE")

    def add_common_headers(self) -> None:
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization")
        self.send_header("Access-Control-Max-Age", "86400")

    def send_json(self, status: int, payload: Any) -> None:
        body = json.dumps(payload, ensure_ascii=False, indent=2).encode("utf-8")
        self.send_response(status)
        self.add_common_headers()
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)
        log_olay(f"Cevap gonderildi: {status} {self.command} {self.path}")

    def send_file(self, status: int, file_path: Path) -> None:
        if not file_path.exists() or not file_path.is_file():
            self.send_error_json(404, "Dosya bulunamadi")
            return

        content_type = mimetypes.guess_type(file_path.name)[0] or "application/octet-stream"
        if file_path.suffix == ".html":
            content_type = "text/html; charset=utf-8"
        elif file_path.suffix in {".css", ".js"}:
            content_type = f"{content_type}; charset=utf-8"

        if file_path.suffix == ".html":
            text = file_path.read_text(encoding="utf-8")
            if file_path.name in self.hydrated_templates and "backend-loading-style" not in text:
                preload = """
<script id="backend-loading-script">
document.documentElement.classList.add("backend-loading");
window.setTimeout(function () {
  document.documentElement.classList.remove("backend-loading");
}, 5000);
</script>
<style id="backend-loading-style">
html.backend-loading body {
  opacity: 0;
}
</style>"""
                text = text.replace("</head>", f"{preload}\n</head>")
            bridge = '<script src="/static/js/stitch_backend.js?v=20"></script>'
            if bridge not in text:
                text = re.sub(r'<script src="/static/js/stitch_backend\.js(?:\?v=\d+)?"></script>\s*', "", text)
                text = text.replace("</body>", f"{bridge}\n</body>")
            body = text.encode("utf-8")
        else:
            body = file_path.read_bytes()
        self.send_response(status)
        self.add_common_headers()
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)
        log_olay(f"Sayfa/dosya gonderildi: {status} {self.path}")

    def send_error_json(self, status: int, message: str, details: Any | None = None) -> None:
        log_olay(f"Hata olustu: {status} - {message}")
        payload: dict[str, Any] = {"error": {"message": message}}
        if details is not None:
            payload["error"]["details"] = details
        self.send_json(status, payload)

    def read_json(self) -> dict[str, Any]:
        """HTTP isteğinin JSON gövdesini okur ve temel doğrulama yapar."""

        length = int(self.headers.get("Content-Length", "0") or 0)
        if length == 0:
            return {}
        if length > 2_000_000:
            raise AppError(413, "İstek gövdesi çok büyük")
        raw = self.rfile.read(length)
        try:
            data = json.loads(raw.decode("utf-8"))
        except json.JSONDecodeError as exc:
            raise AppError(400, "Geçersiz JSON gövdesi", str(exc)) from exc
        if not isinstance(data, dict):
            raise AppError(400, "JSON gövdesi bir nesne olmalıdır")
        return data

    def dispatch(self, method: str) -> None:
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path.rstrip("/") or "/"
        parts = [part for part in path.split("/") if part]
        log_olay(f"Istek alindi: {method} {path}")

        try:
            if method == "GET":
                self.route_get(path, parts)
            elif method == "POST":
                self.route_post(parts)
            elif method == "PUT":
                self.route_put(parts)
            elif method == "DELETE":
                self.route_delete(parts)
            else:
                self.send_error_json(405, "HTTP metodu desteklenmiyor")
        except AppError as exc:
            self.send_error_json(exc.status, exc.message, exc.details)
        except Exception as exc:
            self.send_error_json(500, "Internal server error", str(exc))

    def db(self) -> AbstractContextManager:
        return db_session(self.db_path)

    def bearer_token(self) -> str | None:
        auth_header = self.headers.get("Authorization", "")
        if not auth_header.lower().startswith("bearer "):
            return None
        token = auth_header.split(" ", 1)[1].strip()
        return token or None

    def current_user(self, conn: Any) -> Any | None:
        token = self.bearer_token()
        return find_user_by_token(conn, token) if token else None

    def require_user(self, conn: Any) -> Any:
        user = self.current_user(conn)
        if user is None:
            raise AppError(401, "Oturum açmak gerekiyor")
        return user

    @staticmethod
    def parse_id(value: str, field_name: str) -> int:
        if not re.fullmatch(r"\d+", value):
            raise AppError(400, f"{field_name} pozitif tam sayı olmalıdır")
        return int(value)

    @staticmethod
    def text_field(
        payload: dict[str, Any],
        name: str,
        *,
        default: str = "",
        max_len: int = 255,
    ) -> str:
        value = payload.get(name, default)
        if value is None:
            value = default
        value = str(value).strip()
        if len(value) > max_len:
            raise AppError(400, f"{name} çok uzun")
        return value

    def route_get(self, path: str, parts: list[str]) -> None:
        if path.startswith("/static/"):
            self.serve_static(path)
            return
        if path in self.html_routes:
            self.send_file(200, BASE_DIR / "templates" / self.html_routes[path])
            return
        if path == "/api":
            self.send_json(200, api_index())
            return
        if path == "/api/health":
            self.send_json(200, {"status": "ok", "app": APP_NAME, "time": utcnow()})
            return

        with self.db() as conn:
            if auth_routes.handle_get(self, conn, parts):
                return
            if scenario_routes.handle_get(self, conn, parts):
                return

        self.send_error_json(404, "Rota bulunamadı")

    def serve_static(self, path: str) -> None:
        relative = urllib.parse.unquote(path.removeprefix("/static/"))
        if not relative or ".." in Path(relative).parts:
            self.send_error_json(400, "Gecersiz statik dosya yolu")
            return

        static_root = (BASE_DIR / "static").resolve()
        file_path = (static_root / relative).resolve()
        if static_root not in file_path.parents:
            self.send_error_json(400, "Gecersiz statik dosya yolu")
            return
        self.send_file(200, file_path)

    def route_post(self, parts: list[str]) -> None:
        payload = self.read_json()
        with self.db() as conn:
            if simulation_routes.handle_post(self, conn, parts, payload):
                return
            if auth_routes.handle_post(self, conn, parts, payload):
                return
            if scenario_routes.handle_post(self, conn, parts, payload):
                return

        self.send_error_json(404, "Rota bulunamadı")

    def route_put(self, parts: list[str]) -> None:
        payload = self.read_json()
        with self.db() as conn:
            if auth_routes.handle_put(self, conn, parts, payload):
                return
            if scenario_routes.handle_put(self, conn, parts, payload):
                return

        self.send_error_json(404, "Rota bulunamadı")

    def route_delete(self, parts: list[str]) -> None:
        with self.db() as conn:
            if scenario_routes.handle_delete(self, conn, parts):
                return

        self.send_error_json(404, "Rota bulunamadı")


def api_index() -> dict[str, Any]:
    return {
        "app": APP_NAME,
        "version": "1.0.0",
        "endpoints": {
            "health": "GET /api/health",
            "register": "POST /api/auth/register",
            "send_verification_code": "POST /api/auth/send-verification-code",
            "login": "POST /api/auth/login",
            "me": "GET /api/auth/me",
            "update_profile": "PUT /api/auth/me",
            "sample_simulation_page": "GET /sample-simulation",
            "simulate": "POST /api/simulate",
            "compare": "POST /api/compare",
            "scenarios": "GET/POST /api/scenarios",
            "scenario_detail": "GET/PUT/DELETE /api/scenarios/{id}",
            "scenario_processes": "GET/POST /api/scenarios/{id}/processes",
            "scenario_process_detail": "PUT/DELETE /api/scenarios/{id}/processes/{process_id}",
            "scenario_run": "POST /api/scenarios/{id}/run",
            "scenario_compare": "POST /api/scenarios/{id}/compare",
            "scenario_results": "GET /api/scenarios/{id}/results",
            "feedback": "POST /api/feedback",
        },
        "example_process": {
            "pid": "P1",
            "arrival_time": 0,
            "burst_time": 5,
            "priority": 2,
        },
    }


def make_handler(db_path: Path) -> type[ApiHandler]:
    class ConfiguredApiHandler(ApiHandler):
        pass

    ConfiguredApiHandler.db_path = db_path
    return ConfiguredApiHandler


def main() -> None:
    parser = argparse.ArgumentParser(description=APP_NAME)
    parser.add_argument("--host", default="127.0.0.1", help="Host to bind")
    parser.add_argument("--port", type=int, default=8000, help="Port to bind")
    parser.add_argument(
        "--db",
        default=os.environ.get("CPU_SCHEDULER_DB", str(DEFAULT_DB_PATH)),
        help="SQLite database path",
    )
    args = parser.parse_args()

    db_path = Path(args.db).resolve()
    db_path.parent.mkdir(parents=True, exist_ok=True)
    init_db(db_path)
    log_olay("Veritabani kontrol edildi ve hazir")

    server = ThreadingHTTPServer((args.host, args.port), make_handler(db_path))
    log_olay(f"{APP_NAME} calisiyor: http://{args.host}:{args.port}")
    log_olay(f"SQLite veritabani: {db_path}")
    log_olay("Sunucu istek bekliyor. Durdurmak icin Ctrl+C kullan.")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        log_olay("Sunucu kapatiliyor")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
