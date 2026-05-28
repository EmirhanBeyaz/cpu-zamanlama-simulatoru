from __future__ import annotations

from typing import Any

from config import AppError

from .common import ProcessSpec, normalize_priority_order, read_quantum, validate_processes
from .fcfs import schedule_fcfs
from .priority import schedule_priority
from .round_robin import schedule_round_robin
from .sjf import schedule_sjf


def normalize_algorithm(value: Any) -> str:
    """Algoritma adlarını API içinde kullanılan standart değerlere çevirir."""

    if value is None:
        return "fcfs"
    raw = str(value).strip().lower().replace("-", "_").replace(" ", "_")
    aliases = {
        "first_come_first_served": "fcfs",
        "first_come": "fcfs",
        "fcfs": "fcfs",
        "sjf": "sjf",
        "shortest_job_first": "sjf",
        "priority": "priority",
        "priority_scheduling": "priority",
        "round_robin": "round_robin",
        "roundrobin": "round_robin",
        "rr": "round_robin",
    }
    algorithm = aliases.get(raw)
    if algorithm is None:
        allowed = "fcfs, sjf, priority, round_robin"
        raise AppError(400, f"Bilinmeyen algoritma '{value}'. Geçerli değerler: {allowed}")
    return algorithm


def run_scheduler(
    algorithm: Any,
    raw_processes: Any,
    *,
    quantum: Any = None,
    priority_order: Any = None,
) -> dict[str, Any]:
    """Tek bir algoritmayı çalıştırır."""

    algorithm_name = normalize_algorithm(algorithm)
    processes = validate_processes(raw_processes)
    normalized_priority_order = normalize_priority_order(priority_order)

    if algorithm_name == "fcfs":
        return schedule_fcfs(processes)
    if algorithm_name == "sjf":
        return schedule_sjf(processes)
    if algorithm_name == "priority":
        return schedule_priority(processes, normalized_priority_order)
    return schedule_round_robin(processes, read_quantum(quantum, default=2))


def compare_schedulers(
    raw_processes: Any,
    *,
    algorithms: Any = None,
    quantum: Any = None,
    priority_order: Any = None,
) -> dict[str, Any]:
    """Aynı süreç listesi üzerinde birden fazla algoritmayı karşılaştırır."""

    processes = validate_processes(raw_processes)
    selected = algorithms or ["fcfs", "sjf", "priority", "round_robin"]
    if not isinstance(selected, list):
        raise AppError(400, "algorithms bir liste olmalıdır")

    results: dict[str, Any] = {}
    summary: list[dict[str, Any]] = []
    seen: set[str] = set()
    for raw_algorithm in selected:
        algorithm = normalize_algorithm(raw_algorithm)
        if algorithm in seen:
            continue
        seen.add(algorithm)
        result = run_scheduler(
            algorithm,
            processes,
            quantum=quantum,
            priority_order=priority_order,
        )
        results[algorithm] = result
        summary.append(
            {
                "algorithm": algorithm,
                "display_name": result["display_name"],
                "quantum": result["quantum"],
                "average_waiting_time": result["metrics"]["average_waiting_time"],
                "average_turnaround_time": result["metrics"]["average_turnaround_time"],
                "average_response_time": result["metrics"]["average_response_time"],
                "cpu_utilization": result["metrics"]["cpu_utilization"],
                "total_time": result["metrics"]["total_time"],
            }
        )

    if not summary:
        raise AppError(400, "En az bir algoritma gereklidir")

    return {
        "results": results,
        "summary": summary,
        "best": {
            "waiting_time": min(summary, key=lambda item: item["average_waiting_time"]),
            "turnaround_time": min(summary, key=lambda item: item["average_turnaround_time"]),
            "response_time": min(summary, key=lambda item: item["average_response_time"]),
        },
    }


__all__ = [
    "ProcessSpec",
    "compare_schedulers",
    "normalize_algorithm",
    "normalize_priority_order",
    "read_quantum",
    "run_scheduler",
    "validate_processes",
]
