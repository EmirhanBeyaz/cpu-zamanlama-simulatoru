from __future__ import annotations

from typing import Any

from .common import ProcessSpec, add_segment, build_result


def schedule_priority(processes: list[ProcessSpec], priority_order: str = "asc") -> dict[str, Any]:
    """Öncelik değerine göre preemptive olmayan zamanlama yapar."""

    bekleyenler = sorted(processes, key=lambda item: (item.arrival_time, item.index))
    hazir_kuyruk: list[ProcessSpec] = []
    zaman_cizelgesi: list[dict[str, Any]] = []
    tamamlanma: dict[str, int] = {}
    ilk_baslangic: dict[str, int] = {}
    mevcut_zaman = 0
    imlec = 0

    def priority_key(item: ProcessSpec) -> tuple[int, int, int]:
        oncelik_degeri = item.priority if priority_order == "asc" else -item.priority
        return (oncelik_degeri, item.arrival_time, item.index)

    while imlec < len(bekleyenler) or hazir_kuyruk:
        while imlec < len(bekleyenler) and bekleyenler[imlec].arrival_time <= mevcut_zaman:
            hazir_kuyruk.append(bekleyenler[imlec])
            imlec += 1

        if not hazir_kuyruk:
            sonraki_gelis = bekleyenler[imlec].arrival_time
            if mevcut_zaman < sonraki_gelis:
                add_segment(zaman_cizelgesi, "IDLE", mevcut_zaman, sonraki_gelis)
            mevcut_zaman = sonraki_gelis
            continue

        surec = min(hazir_kuyruk, key=priority_key)
        hazir_kuyruk.remove(surec)
        baslangic = mevcut_zaman
        ilk_baslangic[surec.pid] = baslangic
        mevcut_zaman += surec.burst_time
        tamamlanma[surec.pid] = mevcut_zaman
        add_segment(zaman_cizelgesi, surec.pid, baslangic, mevcut_zaman)

    return build_result(
        "priority",
        processes,
        zaman_cizelgesi,
        tamamlanma,
        ilk_baslangic,
        priority_order=priority_order,
    )
