from __future__ import annotations

import re
from dataclasses import dataclass
from typing import Any

from config import AppError


@dataclass(frozen=True)
class ProcessSpec:
    """Zamanlama algoritmalarının kullandığı normalize edilmiş süreç bilgisi."""

    pid: str
    arrival_time: int
    burst_time: int
    priority: int
    index: int


def average(values: list[int]) -> float:
    """Boş liste güvenli ortalama hesaplar."""

    return round(sum(values) / len(values), 4) if values else 0.0


def read_int(
    item: dict[str, Any],
    field_names: tuple[str, ...],
    *,
    default: int | None = None,
    required: bool = True,
    min_value: int | None = None,
    positive: bool = False,
) -> int:
    """JSON içinden gelen sayısal alanları ortak kurallarla doğrular."""

    value = None
    used_name = field_names[0]
    for name in field_names:
        if name in item:
            value = item[name]
            used_name = name
            break

    if value is None:
        if required and default is None:
            raise AppError(400, f"Zorunlu alan eksik: {field_names[0]}")
        value = default

    if isinstance(value, bool):
        raise AppError(400, f"{used_name} tam sayı olmalıdır")
    if isinstance(value, int):
        parsed = value
    elif isinstance(value, float) and value.is_integer():
        parsed = int(value)
    elif isinstance(value, str) and re.fullmatch(r"-?\d+", value.strip()):
        parsed = int(value.strip())
    else:
        raise AppError(400, f"{used_name} tam sayı olmalıdır")

    if positive and parsed <= 0:
        raise AppError(400, f"{used_name} sıfırdan büyük olmalıdır")
    if min_value is not None and parsed < min_value:
        raise AppError(400, f"{used_name} en az {min_value} olmalıdır")
    return parsed


def normalize_priority_order(value: Any) -> str:
    """Öncelik sıralama yönünü standart 'asc' veya 'desc' değerine çevirir."""

    if value is None:
        return "asc"
    raw = str(value).strip().lower().replace("-", "_").replace(" ", "_")
    if raw in {"asc", "low", "lower", "lower_first", "low_number_first"}:
        return "asc"
    if raw in {"desc", "high", "higher", "higher_first", "high_number_first"}:
        return "desc"
    raise AppError(400, "priority_order 'asc' veya 'desc' olmalıdır")


def read_quantum(value: Any, *, default: int = 2) -> int:
    """Round Robin quantum değerini doğrular."""

    return read_int({"quantum": value}, ("quantum",), default=default, required=False, positive=True)


def validate_processes(raw_processes: Any, *, require_non_empty: bool = True) -> list[ProcessSpec]:
    """İstemciden gelen süreç listesini algoritmalar için güvenli hale getirir."""

    if isinstance(raw_processes, list) and raw_processes and isinstance(raw_processes[0], ProcessSpec):
        return raw_processes

    if raw_processes is None:
        raw_processes = []
    if not isinstance(raw_processes, list):
        raise AppError(400, "processes bir liste olmalıdır")
    if require_non_empty and not raw_processes:
        raise AppError(400, "En az bir süreç gereklidir")

    surecler: list[ProcessSpec] = []
    gorulen_pidler: set[str] = set()
    for sira, ham_surec in enumerate(raw_processes):
        if not isinstance(ham_surec, dict):
            raise AppError(400, f"processes[{sira}] bir nesne olmalıdır")

        pid = ham_surec.get("pid") or ham_surec.get("name") or ham_surec.get("process_name") or f"P{sira + 1}"
        pid = str(pid).strip()
        if not pid:
            raise AppError(400, f"processes[{sira}].pid boş olamaz")
        if pid.upper() == "IDLE":
            raise AppError(400, "Süreç pid değeri olarak 'IDLE' kullanılamaz")
        if len(pid) > 40:
            raise AppError(400, f"processes[{sira}].pid çok uzun")
        if pid in gorulen_pidler:
            raise AppError(400, f"Tekrarlanan süreç pid değeri: {pid}")
        gorulen_pidler.add(pid)

        surecler.append(
            ProcessSpec(
                pid=pid,
                arrival_time=read_int(ham_surec, ("arrival_time", "arrival", "arrivalTime"), min_value=0),
                burst_time=read_int(ham_surec, ("burst_time", "burst", "burstTime"), positive=True),
                priority=read_int(ham_surec, ("priority",), default=0, required=False, min_value=0),
                index=sira,
            )
        )
    return surecler


def add_segment(timeline: list[dict[str, Any]], pid: str, start: int, end: int) -> None:
    """Gantt çizelgesi için ardışık zaman aralıklarını ekler veya birleştirir."""

    if end <= start:
        return
    if timeline and timeline[-1]["pid"] == pid and timeline[-1]["end"] == start:
        timeline[-1]["end"] = end
        timeline[-1]["duration"] = end - timeline[-1]["start"]
        return
    timeline.append(
        {
            "pid": pid,
            "start": start,
            "end": end,
            "duration": end - start,
            "is_idle": pid == "IDLE",
        }
    )


def build_result(
    algorithm: str,
    processes: list[ProcessSpec],
    timeline: list[dict[str, Any]],
    completion: dict[str, int],
    first_start: dict[str, int],
    *,
    quantum: int | None = None,
    priority_order: str = "asc",
) -> dict[str, Any]:
    """Algoritma çalıştıktan sonra tablo, Gantt ve metrik çıktısını üretir."""

    tablo_satirlari: list[dict[str, Any]] = []
    bekleme_degerleri: list[int] = []
    donus_degerleri: list[int] = []
    yanit_degerleri: list[int] = []

    for surec in sorted(processes, key=lambda item: item.index):
        completion_time = completion[surec.pid]
        turnaround_time = completion_time - surec.arrival_time
        waiting_time = turnaround_time - surec.burst_time
        response_time = first_start[surec.pid] - surec.arrival_time

        bekleme_degerleri.append(waiting_time)
        donus_degerleri.append(turnaround_time)
        yanit_degerleri.append(response_time)
        tablo_satirlari.append(
            {
                "pid": surec.pid,
                "arrival_time": surec.arrival_time,
                "burst_time": surec.burst_time,
                "priority": surec.priority,
                "completion_time": completion_time,
                "turnaround_time": turnaround_time,
                "waiting_time": waiting_time,
                "response_time": response_time,
            }
        )

    toplam_sure = timeline[-1]["end"] if timeline else 0
    calisma_suresi = sum(surec.burst_time for surec in processes)
    bosta_kalma_suresi = max(toplam_sure - calisma_suresi, 0)

    return {
        "algorithm": algorithm,
        "display_name": {
            "fcfs": "FCFS",
            "sjf": "SJF",
            "priority": "Öncelikli Zamanlama",
            "round_robin": "Round Robin",
        }[algorithm],
        "quantum": quantum if algorithm == "round_robin" else None,
        "priority_order": priority_order if algorithm == "priority" else None,
        "processes": tablo_satirlari,
        "timeline": timeline,
        "metrics": {
            "average_waiting_time": average(bekleme_degerleri),
            "average_turnaround_time": average(donus_degerleri),
            "average_response_time": average(yanit_degerleri),
            "total_time": toplam_sure,
            "busy_time": calisma_suresi,
            "idle_time": bosta_kalma_suresi,
            "throughput": round(len(processes) / toplam_sure, 4) if toplam_sure else 0.0,
            "cpu_utilization": round((calisma_suresi / toplam_sure) * 100, 4) if toplam_sure else 0.0,
        },
    }
