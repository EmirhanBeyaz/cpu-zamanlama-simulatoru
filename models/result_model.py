from __future__ import annotations

import json
import sqlite3
from typing import Any

from config import utcnow


def store_result(
    conn: sqlite3.Connection,
    scenario_id: int,
    result: dict[str, Any],
    *,
    algorithm: str,
    quantum: int | None,
    priority_order: str | None,
) -> None:
    """Simülasyon veya karşılaştırma sonucunu veritabanına kaydeder."""

    conn.execute(
        """
        INSERT INTO simulation_results
            (scenario_id, algorithm, quantum, priority_order, result_json, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
        """,
        (
            scenario_id,
            algorithm,
            quantum,
            priority_order,
            json.dumps(result, ensure_ascii=False),
            utcnow(),
        ),
    )


def fetch_results(conn: sqlite3.Connection, scenario_id: int) -> list[dict[str, Any]]:
    """Bir senaryoya ait kayıtlı simülasyon sonuçlarını listeler."""

    rows = conn.execute(
        """
        SELECT * FROM simulation_results
        WHERE scenario_id = ?
        ORDER BY created_at DESC, id DESC
        """,
        (scenario_id,),
    ).fetchall()
    return [
        {
            "id": row["id"],
            "scenario_id": row["scenario_id"],
            "algorithm": row["algorithm"],
            "quantum": row["quantum"],
            "priority_order": row["priority_order"],
            "created_at": row["created_at"],
            "result": json.loads(row["result_json"]),
        }
        for row in rows
    ]


def create_feedback(
    conn: sqlite3.Connection,
    *,
    user_id: int | None,
    name: str,
    email: str,
    message: str,
) -> int:
    cursor = conn.execute(
        """
        INSERT INTO feedback (user_id, name, email, message, created_at)
        VALUES (?, ?, ?, ?, ?)
        """,
        (user_id, name, email, message, utcnow()),
    )
    return int(cursor.lastrowid)
