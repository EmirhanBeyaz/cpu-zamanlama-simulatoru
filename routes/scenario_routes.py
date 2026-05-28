from __future__ import annotations

import sqlite3
from typing import Any

from algorithms import normalize_algorithm, normalize_priority_order, read_quantum, validate_processes
from config import AppError, log_olay, utcnow
from models.result_model import fetch_results
from models.scenario_model import (
    ensure_unique_process_pid,
    fetch_processes,
    fetch_scenario,
    list_scenarios_for_user,
    process_to_dict,
    replace_processes,
    scenario_to_dict,
)


def handle_get(handler: Any, conn: sqlite3.Connection, parts: list[str]) -> bool:
    """Senaryo listeleme, detay, süreç ve sonuç GET rotalarını işler."""

    if parts == ["api", "scenarios"]:
        user = handler.require_user(conn)
        scenarios = list_scenarios_for_user(conn, user["id"])
        log_olay(f"Senaryolar listelendi: user_id={user['id']}, adet={len(scenarios)}")
        handler.send_json(200, {"scenarios": scenarios})
        return True

    if len(parts) == 3 and parts[:2] == ["api", "scenarios"]:
        user = handler.require_user(conn)
        scenario_id = handler.parse_id(parts[2], "scenario_id")
        row = fetch_scenario(conn, scenario_id, user["id"])
        handler.send_json(200, {"scenario": scenario_to_dict(row, fetch_processes(conn, scenario_id))})
        return True

    if len(parts) == 4 and parts[:2] == ["api", "scenarios"] and parts[3] == "processes":
        user = handler.require_user(conn)
        scenario_id = handler.parse_id(parts[2], "scenario_id")
        fetch_scenario(conn, scenario_id, user["id"])
        handler.send_json(200, {"processes": fetch_processes(conn, scenario_id)})
        return True

    if len(parts) == 4 and parts[:2] == ["api", "scenarios"] and parts[3] == "results":
        user = handler.require_user(conn)
        scenario_id = handler.parse_id(parts[2], "scenario_id")
        fetch_scenario(conn, scenario_id, user["id"])
        handler.send_json(200, {"results": fetch_results(conn, scenario_id)})
        return True

    return False


def handle_post(
    handler: Any,
    conn: sqlite3.Connection,
    parts: list[str],
    payload: dict[str, Any],
) -> bool:
    """Senaryo ve süreç oluşturma POST rotalarını işler."""

    if parts == ["api", "scenarios"]:
        create_scenario(handler, conn, payload)
        return True

    if len(parts) == 4 and parts[:2] == ["api", "scenarios"] and parts[3] == "processes":
        create_process(handler, conn, handler.parse_id(parts[2], "scenario_id"), payload)
        return True

    return False


def handle_put(
    handler: Any,
    conn: sqlite3.Connection,
    parts: list[str],
    payload: dict[str, Any],
) -> bool:
    """Senaryo ve süreç güncelleme PUT rotalarını işler."""

    if len(parts) == 3 and parts[:2] == ["api", "scenarios"]:
        update_scenario(handler, conn, handler.parse_id(parts[2], "scenario_id"), payload)
        return True

    if len(parts) == 5 and parts[:2] == ["api", "scenarios"] and parts[3] == "processes":
        update_process(
            handler,
            conn,
            handler.parse_id(parts[2], "scenario_id"),
            handler.parse_id(parts[4], "process_id"),
            payload,
        )
        return True

    return False


def handle_delete(handler: Any, conn: sqlite3.Connection, parts: list[str]) -> bool:
    """Senaryo ve süreç silme DELETE rotalarını işler."""

    if len(parts) == 3 and parts[:2] == ["api", "scenarios"]:
        delete_scenario(handler, conn, handler.parse_id(parts[2], "scenario_id"))
        return True

    if len(parts) == 5 and parts[:2] == ["api", "scenarios"] and parts[3] == "processes":
        delete_process(
            handler,
            conn,
            handler.parse_id(parts[2], "scenario_id"),
            handler.parse_id(parts[4], "process_id"),
        )
        return True

    return False


def create_scenario(handler: Any, conn: sqlite3.Connection, payload: dict[str, Any]) -> None:
    user = handler.require_user(conn)
    name = handler.text_field(payload, "name", default="Adsız senaryo", max_len=120)
    description = handler.text_field(payload, "description", max_len=1000)
    algorithm = normalize_algorithm(payload.get("algorithm"))
    priority_order = normalize_priority_order(payload.get("priority_order"))
    quantum = read_quantum(payload.get("quantum"), default=2) if algorithm == "round_robin" else None
    processes = validate_processes(payload.get("processes", []), require_non_empty=False)
    now = utcnow()

    cursor = conn.execute(
        """
        INSERT INTO scenarios
            (user_id, name, description, algorithm, quantum, priority_order, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (user["id"], name, description, algorithm, quantum, priority_order, now, now),
    )
    scenario_id = cursor.lastrowid
    replace_processes(conn, scenario_id, processes)
    row = fetch_scenario(conn, scenario_id, user["id"])
    log_olay(f"Senaryo olusturuldu: scenario_id={scenario_id}, surec_sayisi={len(processes)}")
    handler.send_json(201, {"scenario": scenario_to_dict(row, fetch_processes(conn, scenario_id))})


def update_scenario(
    handler: Any,
    conn: sqlite3.Connection,
    scenario_id: int,
    payload: dict[str, Any],
) -> None:
    user = handler.require_user(conn)
    row = fetch_scenario(conn, scenario_id, user["id"])

    name = handler.text_field(payload, "name", default=row["name"], max_len=120)
    description = handler.text_field(payload, "description", default=row["description"], max_len=1000)
    algorithm = normalize_algorithm(payload.get("algorithm", row["algorithm"]))
    priority_order = normalize_priority_order(payload.get("priority_order", row["priority_order"]))
    quantum = (
        read_quantum(payload.get("quantum", row["quantum"]), default=2)
        if algorithm == "round_robin"
        else None
    )

    conn.execute(
        """
        UPDATE scenarios
        SET name = ?, description = ?, algorithm = ?, quantum = ?,
            priority_order = ?, updated_at = ?
        WHERE id = ? AND user_id = ?
        """,
        (name, description, algorithm, quantum, priority_order, utcnow(), scenario_id, user["id"]),
    )
    if "processes" in payload:
        processes = validate_processes(payload.get("processes", []), require_non_empty=False)
        replace_processes(conn, scenario_id, processes)

    updated = fetch_scenario(conn, scenario_id, user["id"])
    log_olay(f"Senaryo guncellendi: scenario_id={scenario_id}")
    handler.send_json(200, {"scenario": scenario_to_dict(updated, fetch_processes(conn, scenario_id))})


def delete_scenario(handler: Any, conn: sqlite3.Connection, scenario_id: int) -> None:
    user = handler.require_user(conn)
    fetch_scenario(conn, scenario_id, user["id"])
    conn.execute("DELETE FROM scenarios WHERE id = ? AND user_id = ?", (scenario_id, user["id"]))
    log_olay(f"Senaryo silindi: scenario_id={scenario_id}")
    handler.send_json(200, {"ok": True})


def create_process(
    handler: Any,
    conn: sqlite3.Connection,
    scenario_id: int,
    payload: dict[str, Any],
) -> None:
    user = handler.require_user(conn)
    fetch_scenario(conn, scenario_id, user["id"])
    process = validate_processes([payload])[0]
    ensure_unique_process_pid(conn, scenario_id, process.pid)
    max_order = conn.execute(
        "SELECT COALESCE(MAX(sort_order), -1) AS max_order FROM processes WHERE scenario_id = ?",
        (scenario_id,),
    ).fetchone()["max_order"]
    cursor = conn.execute(
        """
        INSERT INTO processes (scenario_id, pid, arrival_time, burst_time, priority, sort_order)
        VALUES (?, ?, ?, ?, ?, ?)
        """,
        (
            scenario_id,
            process.pid,
            process.arrival_time,
            process.burst_time,
            process.priority,
            max_order + 1,
        ),
    )
    conn.execute("UPDATE scenarios SET updated_at = ? WHERE id = ?", (utcnow(), scenario_id))
    row = conn.execute("SELECT * FROM processes WHERE id = ?", (cursor.lastrowid,)).fetchone()
    log_olay(f"Surec eklendi: scenario_id={scenario_id}, process_id={cursor.lastrowid}, pid={process.pid}")
    handler.send_json(201, {"process": process_to_dict(row)})


def update_process(
    handler: Any,
    conn: sqlite3.Connection,
    scenario_id: int,
    process_id: int,
    payload: dict[str, Any],
) -> None:
    user = handler.require_user(conn)
    fetch_scenario(conn, scenario_id, user["id"])
    existing = conn.execute(
        "SELECT * FROM processes WHERE id = ? AND scenario_id = ?",
        (process_id, scenario_id),
    ).fetchone()
    if existing is None:
        raise AppError(404, "Süreç bulunamadı")

    merged = process_to_dict(existing)
    merged.update(payload)
    process = validate_processes([merged])[0]
    ensure_unique_process_pid(conn, scenario_id, process.pid, exclude_process_id=process_id)
    conn.execute(
        """
        UPDATE processes
        SET pid = ?, arrival_time = ?, burst_time = ?, priority = ?
        WHERE id = ? AND scenario_id = ?
        """,
        (
            process.pid,
            process.arrival_time,
            process.burst_time,
            process.priority,
            process_id,
            scenario_id,
        ),
    )
    conn.execute("UPDATE scenarios SET updated_at = ? WHERE id = ?", (utcnow(), scenario_id))
    row = conn.execute("SELECT * FROM processes WHERE id = ?", (process_id,)).fetchone()
    log_olay(f"Surec guncellendi: scenario_id={scenario_id}, process_id={process_id}")
    handler.send_json(200, {"process": process_to_dict(row)})


def delete_process(handler: Any, conn: sqlite3.Connection, scenario_id: int, process_id: int) -> None:
    user = handler.require_user(conn)
    fetch_scenario(conn, scenario_id, user["id"])
    cursor = conn.execute(
        "DELETE FROM processes WHERE id = ? AND scenario_id = ?",
        (process_id, scenario_id),
    )
    if cursor.rowcount == 0:
        raise AppError(404, "Süreç bulunamadı")
    conn.execute("UPDATE scenarios SET updated_at = ? WHERE id = ?", (utcnow(), scenario_id))
    log_olay(f"Surec silindi: scenario_id={scenario_id}, process_id={process_id}")
    handler.send_json(200, {"ok": True})
