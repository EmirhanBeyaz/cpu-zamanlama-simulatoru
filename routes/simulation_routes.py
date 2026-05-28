from __future__ import annotations

import sqlite3
from typing import Any

from algorithms import compare_schedulers, normalize_priority_order, run_scheduler
from config import log_olay
from models.result_model import store_result
from models.scenario_model import fetch_processes, fetch_scenario


def handle_post(
    handler: Any,
    conn: sqlite3.Connection,
    parts: list[str],
    payload: dict[str, Any],
) -> bool:
    """Simülasyon ve karşılaştırma POST rotalarını işler."""

    if parts == ["api", "simulate"]:
        result = run_scheduler(
            payload.get("algorithm"),
            payload.get("processes"),
            quantum=payload.get("quantum"),
            priority_order=payload.get("priority_order"),
        )
        log_olay(
            "Simulasyon calisti: "
            f"algoritma={result['algorithm']}, "
            f"surec_sayisi={len(result['processes'])}, "
            f"toplam_sure={result['metrics']['total_time']}"
        )
        handler.send_json(200, {"result": result})
        return True

    if parts == ["api", "compare"]:
        comparison = compare_schedulers(
            payload.get("processes"),
            algorithms=payload.get("algorithms"),
            quantum=payload.get("quantum"),
            priority_order=payload.get("priority_order"),
        )
        algoritmalar = ", ".join(item["algorithm"] for item in comparison["summary"])
        log_olay(f"Karsilastirma calisti: algoritmalar={algoritmalar}")
        handler.send_json(200, {"comparison": comparison})
        return True

    if len(parts) == 4 and parts[:2] == ["api", "scenarios"] and parts[3] == "run":
        run_saved_scenario(handler, conn, handler.parse_id(parts[2], "scenario_id"), payload)
        return True

    if len(parts) == 4 and parts[:2] == ["api", "scenarios"] and parts[3] == "compare":
        compare_saved_scenario(handler, conn, handler.parse_id(parts[2], "scenario_id"), payload)
        return True

    return False


def run_saved_scenario(
    handler: Any,
    conn: sqlite3.Connection,
    scenario_id: int,
    payload: dict[str, Any],
) -> None:
    """Veritabanındaki kayıtlı senaryoyu seçilen algoritmayla çalıştırır."""

    user = handler.require_user(conn)
    scenario = fetch_scenario(conn, scenario_id, user["id"])
    processes = fetch_processes(conn, scenario_id)
    result = run_scheduler(
        payload.get("algorithm", scenario["algorithm"]),
        processes,
        quantum=payload.get("quantum", scenario["quantum"]),
        priority_order=payload.get("priority_order", scenario["priority_order"]),
    )
    log_olay(
        "Kayitli senaryo calisti: "
        f"senaryo_id={scenario_id}, algoritma={result['algorithm']}, "
        f"surec_sayisi={len(result['processes'])}"
    )
    store_result(
        conn,
        scenario_id,
        result,
        algorithm=result["algorithm"],
        quantum=result["quantum"],
        priority_order=result["priority_order"],
    )
    handler.send_json(200, {"result": result})


def compare_saved_scenario(
    handler: Any,
    conn: sqlite3.Connection,
    scenario_id: int,
    payload: dict[str, Any],
) -> None:
    """Kayıtlı senaryo üzerinde birden fazla algoritmayı karşılaştırır."""

    user = handler.require_user(conn)
    scenario = fetch_scenario(conn, scenario_id, user["id"])
    processes = fetch_processes(conn, scenario_id)
    priority_order = normalize_priority_order(payload.get("priority_order", scenario["priority_order"]))
    quantum = payload.get("quantum", scenario["quantum"])
    comparison = compare_schedulers(
        processes,
        algorithms=payload.get("algorithms"),
        quantum=quantum,
        priority_order=priority_order,
    )
    algoritmalar = ", ".join(item["algorithm"] for item in comparison["summary"])
    log_olay(f"Kayitli senaryo karsilastirildi: senaryo_id={scenario_id}, algoritmalar={algoritmalar}")
    store_result(
        conn,
        scenario_id,
        comparison,
        algorithm="compare",
        quantum=quantum,
        priority_order=priority_order,
    )
    handler.send_json(200, {"comparison": comparison})
