from __future__ import annotations

import sqlite3
from typing import Any

from algorithms import ProcessSpec
from config import AppError


def scenario_to_dict(row: sqlite3.Row, processes: list[dict[str, Any]] | None = None) -> dict[str, Any]:
    """Senaryo satırını API cevabına uygun sözlüğe dönüştürür."""

    data = {
        "id": row["id"],
        "user_id": row["user_id"],
        "name": row["name"],
        "description": row["description"],
        "algorithm": row["algorithm"],
        "quantum": row["quantum"],
        "priority_order": row["priority_order"],
        "created_at": row["created_at"],
        "updated_at": row["updated_at"],
    }
    if "process_count" in row.keys():
        data["process_count"] = row["process_count"]
    if processes is not None:
        data["processes"] = processes
    return data


def process_to_dict(row: sqlite3.Row) -> dict[str, Any]:
    """Süreç satırını API cevabına uygun sözlüğe dönüştürür."""

    return {
        "id": row["id"],
        "scenario_id": row["scenario_id"],
        "pid": row["pid"],
        "arrival_time": row["arrival_time"],
        "burst_time": row["burst_time"],
        "priority": row["priority"],
        "sort_order": row["sort_order"],
    }


def fetch_scenario(conn: sqlite3.Connection, scenario_id: int, user_id: int) -> sqlite3.Row:
    row = conn.execute(
        "SELECT * FROM scenarios WHERE id = ? AND user_id = ?",
        (scenario_id, user_id),
    ).fetchone()
    if row is None:
        raise AppError(404, "Senaryo bulunamadı")
    return row


def fetch_processes(conn: sqlite3.Connection, scenario_id: int) -> list[dict[str, Any]]:
    rows = conn.execute(
        """
        SELECT * FROM processes
        WHERE scenario_id = ?
        ORDER BY sort_order, id
        """,
        (scenario_id,),
    ).fetchall()
    return [process_to_dict(row) for row in rows]


def ensure_unique_process_pid(
    conn: sqlite3.Connection,
    scenario_id: int,
    pid: str,
    *,
    exclude_process_id: int | None = None,
) -> None:
    if exclude_process_id is None:
        row = conn.execute(
            "SELECT id FROM processes WHERE scenario_id = ? AND pid = ?",
            (scenario_id, pid),
        ).fetchone()
    else:
        row = conn.execute(
            """
            SELECT id FROM processes
            WHERE scenario_id = ? AND pid = ? AND id != ?
            """,
            (scenario_id, pid, exclude_process_id),
        ).fetchone()
    if row is not None:
        raise AppError(409, f"Bu senaryoda aynı pid zaten var: {pid}")


def replace_processes(
    conn: sqlite3.Connection,
    scenario_id: int,
    processes: list[ProcessSpec],
) -> None:
    conn.execute("DELETE FROM processes WHERE scenario_id = ?", (scenario_id,))
    conn.executemany(
        """
        INSERT INTO processes (scenario_id, pid, arrival_time, burst_time, priority, sort_order)
        VALUES (?, ?, ?, ?, ?, ?)
        """,
        [
            (
                scenario_id,
                process.pid,
                process.arrival_time,
                process.burst_time,
                process.priority,
                process.index,
            )
            for process in processes
        ],
    )


def list_scenarios_for_user(conn: sqlite3.Connection, user_id: int) -> list[dict[str, Any]]:
    rows = conn.execute(
        """
        SELECT scenarios.*, COUNT(processes.id) AS process_count
        FROM scenarios
        LEFT JOIN processes ON processes.scenario_id = scenarios.id
        WHERE scenarios.user_id = ?
        GROUP BY scenarios.id
        ORDER BY scenarios.updated_at DESC, scenarios.id DESC
        """,
        (user_id,),
    ).fetchall()
    return [scenario_to_dict(row) for row in rows]
