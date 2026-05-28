from __future__ import annotations

import datetime as dt
import hashlib
import os
import re
import secrets
import sqlite3
import smtplib
from email.message import EmailMessage
from typing import Any

from config import AppError, log_olay, utcnow
from models.result_model import create_feedback as insert_feedback
from models.user_model import (
    create_session,
    delete_session,
    find_user_by_email,
    hash_password,
    public_user,
    verify_password,
)


def handle_get(handler: Any, conn: sqlite3.Connection, parts: list[str]) -> bool:
    """Kimlik doğrulama ile ilgili GET rotalarını işler."""

    if parts == ["api", "auth", "me"]:
        user = handler.require_user(conn)
        handler.send_json(200, {"user": public_user(user)})
        return True
    return False


def handle_post(
    handler: Any,
    conn: sqlite3.Connection,
    parts: list[str],
    payload: dict[str, Any],
) -> bool:
    """Kimlik doğrulama ve geri bildirim POST rotalarını işler."""

    if parts == ["api", "auth", "register"]:
        register(handler, conn, payload)
        return True
    if parts == ["api", "auth", "send-verification-code"]:
        send_verification_code(handler, conn, payload)
        return True
    if parts == ["api", "auth", "login"]:
        login(handler, conn, payload)
        return True
    if parts == ["api", "auth", "logout"]:
        logout(handler, conn)
        return True
    if parts == ["api", "feedback"]:
        create_feedback(handler, conn, payload)
        return True
    return False


def handle_put(
    handler: Any,
    conn: sqlite3.Connection,
    parts: list[str],
    payload: dict[str, Any],
) -> bool:
    """Profil guncelleme PUT rotalarini isler."""

    if parts == ["api", "auth", "me"]:
        update_profile(handler, conn, payload)
        return True
    return False


def register(handler: Any, conn: sqlite3.Connection, payload: dict[str, Any]) -> None:
    name = handler.text_field(payload, "name", max_len=120)
    email = handler.text_field(payload, "email", max_len=180).lower()
    password = str(payload.get("password", ""))
    role = handler.text_field(payload, "role", default="user", max_len=30) or "user"
    if role == "teacher":
        role = "researcher"
    verification_code = handler.text_field(payload, "verification_code", max_len=12)

    if not name:
        raise AppError(400, "name alanı zorunludur")
    if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email):
        raise AppError(400, "Geçerli bir email gereklidir")
    if len(password) < 6:
        raise AppError(400, "password en az 6 karakter olmalıdır")
    if role not in {"user", "researcher", "admin"}:
        raise AppError(400, "role user, researcher veya admin olmalıdır")
    if find_user_by_email(conn, email) is not None:
        raise AppError(409, "Bu email zaten kayıtlı")
    consume_verification_code(conn, email, verification_code)

    try:
        cursor = conn.execute(
            """
            INSERT INTO users (name, email, password_hash, role, created_at)
            VALUES (?, ?, ?, ?, ?)
            """,
            (name, email, hash_password(password), role, utcnow()),
        )
    except sqlite3.IntegrityError as exc:
        raise AppError(409, "Bu email zaten kayıtlı") from exc

    user = conn.execute("SELECT * FROM users WHERE id = ?", (cursor.lastrowid,)).fetchone()
    token = create_session(conn, user["id"])
    log_olay(f"Kullanici kaydi olustu: user_id={user['id']}, email={email}")
    handler.send_json(201, {"user": public_user(user), "token": token})


def send_verification_code(handler: Any, conn: sqlite3.Connection, payload: dict[str, Any]) -> None:
    email = handler.text_field(payload, "email", max_len=180).lower()
    if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email):
        raise AppError(400, "Geçerli bir email gereklidir")
    if find_user_by_email(conn, email) is not None:
        raise AppError(409, "Bu email zaten kayıtlı")

    code = f"{secrets.randbelow(1_000_000):06d}"
    now = dt.datetime.now(dt.timezone.utc).replace(microsecond=0)
    expires_at = now + dt.timedelta(minutes=10)
    conn.execute(
        """
        INSERT INTO email_verifications (email, code_hash, created_at, expires_at)
        VALUES (?, ?, ?, ?)
        """,
        (email, hash_verification_code(email, code), now.isoformat(), expires_at.isoformat()),
    )
    mail_sent = send_email(
        email,
        "SimuCPU doğrulama kodu",
        (
            "SimuCPU kaydınızı tamamlamak için doğrulama kodunuz:\n\n"
            f"{code}\n\n"
            "Bu kod 10 dakika boyunca geçerlidir."
        ),
    )
    if not mail_sent:
        log_olay(f"SMTP ayari yok. Gelistirme dogrulama kodu: email={email}, code={code}")
        handler.send_json(
            200,
            {
                "ok": True,
                "message": "SMTP ayarlari olmadigi icin gelistirme dogrulama kodu olusturuldu",
                "development_code": code,
            },
        )
        return

    log_olay(f"Dogrulama kodu gonderildi: email={email}")
    handler.send_json(200, {"ok": True, "message": "Doğrulama kodu email adresine gönderildi"})


def hash_verification_code(email: str, code: str) -> str:
    return hashlib.sha256(f"{email.lower()}:{code}".encode("utf-8")).hexdigest()


def consume_verification_code(conn: sqlite3.Connection, email: str, code: str) -> None:
    if not code:
        raise AppError(400, "Email doğrulama kodu gereklidir")
    row = conn.execute(
        """
        SELECT *
        FROM email_verifications
        WHERE email = ? AND consumed_at IS NULL AND expires_at > ?
        ORDER BY id DESC
        LIMIT 1
        """,
        (email, utcnow()),
    ).fetchone()
    if row is None or row["code_hash"] != hash_verification_code(email, code):
        raise AppError(400, "Email doğrulama kodu geçersiz veya süresi dolmuş")
    conn.execute("UPDATE email_verifications SET consumed_at = ? WHERE id = ?", (utcnow(), row["id"]))


def send_email(to_email: str, subject: str, body: str) -> bool:
    host = os.environ.get("SMTP_HOST", "").strip()
    from_email = os.environ.get("SMTP_FROM", "").strip()
    if not host or not from_email:
        dev_fallback = os.environ.get("SMTP_DEV_FALLBACK", "0").lower() not in {"0", "false", "no"}
        if dev_fallback:
            return False
        raise AppError(
            503,
            "SMTP ayarları eksik olduğu için doğrulama maili gönderilemedi",
            "SMTP_HOST ve SMTP_FROM ortam değişkenleri gereklidir",
        )

    port = int(os.environ.get("SMTP_PORT", "587"))
    username = os.environ.get("SMTP_USER", "").strip()
    password = os.environ.get("SMTP_PASSWORD", "")
    use_tls = os.environ.get("SMTP_USE_TLS", "1").lower() not in {"0", "false", "no"}
    if username and (not password or password in {"uygulama-sifresi", "GMAIL_UYGULAMA_SIFRESINI_BURAYA_YAZ"}):
        raise AppError(
            503,
            "SMTP_PASSWORD eksik olduÄŸu iÃ§in doÄŸrulama maili gÃ¶nderilemedi",
            "Gmail iÃ§in normal hesap ÅŸifresi deÄŸil, 2 adÄ±mlÄ± doÄŸrulama sonrasÄ± oluÅŸturulan uygulama ÅŸifresi kullanÄ±lmalÄ±dÄ±r",
        )

    message = EmailMessage()
    message["From"] = from_email
    message["To"] = to_email
    message["Subject"] = subject
    message.set_content(body)

    try:
        with smtplib.SMTP(host, port, timeout=15) as smtp:
            if use_tls:
                smtp.starttls()
            if username:
                smtp.login(username, password)
            smtp.send_message(message)
    except OSError as exc:
        raise AppError(502, "Doğrulama maili gönderilemedi", str(exc)) from exc
    except smtplib.SMTPException as exc:
        raise AppError(502, "Doğrulama maili gönderilemedi", str(exc)) from exc


    return True


def login(handler: Any, conn: sqlite3.Connection, payload: dict[str, Any]) -> None:
    email = handler.text_field(payload, "email", max_len=180).lower()
    password = str(payload.get("password", ""))
    row = find_user_by_email(conn, email)
    if row is None or not verify_password(password, row["password_hash"]):
        raise AppError(401, "Email veya şifre hatalı")
    token = create_session(conn, row["id"])
    log_olay(f"Kullanici giris yapti: user_id={row['id']}, email={email}")
    handler.send_json(200, {"user": public_user(row), "token": token})


def update_profile(handler: Any, conn: sqlite3.Connection, payload: dict[str, Any]) -> None:
    user = handler.require_user(conn)
    avatar_data = payload.get("avatar_data")
    name = payload.get("name")

    updates: list[str] = []
    values: list[Any] = []
    if name is not None:
        parsed_name = str(name).strip()
        if not parsed_name:
            raise AppError(400, "name boş olamaz")
        if len(parsed_name) > 120:
            raise AppError(400, "name çok uzun")
        updates.append("name = ?")
        values.append(parsed_name)

    if avatar_data is not None:
        avatar_text = str(avatar_data)
        if avatar_text and not avatar_text.startswith("data:image/"):
            raise AppError(400, "avatar_data data:image formatında olmalıdır")
        if len(avatar_text) > 1_200_000:
            raise AppError(413, "Profil resmi çok büyük")
        updates.append("avatar_data = ?")
        values.append(avatar_text)

    if not updates:
        raise AppError(400, "Güncellenecek profil alanı yok")

    values.append(user["id"])
    conn.execute(f"UPDATE users SET {', '.join(updates)} WHERE id = ?", values)
    updated = conn.execute("SELECT * FROM users WHERE id = ?", (user["id"],)).fetchone()
    log_olay(f"Profil guncellendi: user_id={user['id']}")
    handler.send_json(200, {"user": public_user(updated)})


def logout(handler: Any, conn: sqlite3.Connection) -> None:
    token = handler.bearer_token()
    if token is None:
        raise AppError(401, "Oturum açmak gerekiyor")
    delete_session(conn, token)
    log_olay("Kullanici cikis yapti")
    handler.send_json(200, {"ok": True})


def create_feedback(handler: Any, conn: sqlite3.Connection, payload: dict[str, Any]) -> None:
    user = handler.current_user(conn)
    name = handler.text_field(payload, "name", default=user["name"] if user else "", max_len=120)
    email = handler.text_field(payload, "email", default=user["email"] if user else "", max_len=180)
    message = handler.text_field(payload, "message", max_len=2000)
    if not message:
        raise AppError(400, "message alanı zorunludur")
    feedback_id = insert_feedback(
        conn,
        user_id=user["id"] if user else None,
        name=name,
        email=email,
        message=message,
    )
    log_olay(f"Geri bildirim kaydedildi: feedback_id={feedback_id}")
    handler.send_json(201, {"id": feedback_id, "ok": True})
