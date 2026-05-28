from __future__ import annotations

from typing import Any

from .common import ProcessSpec, add_segment, build_result


def schedule_fcfs(processes: list[ProcessSpec]) -> dict[str, Any]:
    """İlk gelen ilk çalışır (FCFS) algoritmasını uygular."""

    zaman_cizelgesi: list[dict[str, Any]] = []
    tamamlanma: dict[str, int] = {}
    ilk_baslangic: dict[str, int] = {}
    mevcut_zaman = 0

    for surec in sorted(processes, key=lambda item: (item.arrival_time, item.index)):
        if mevcut_zaman < surec.arrival_time:
            add_segment(zaman_cizelgesi, "IDLE", mevcut_zaman, surec.arrival_time)
            mevcut_zaman = surec.arrival_time

        baslangic = mevcut_zaman
        ilk_baslangic[surec.pid] = baslangic
        mevcut_zaman += surec.burst_time
        tamamlanma[surec.pid] = mevcut_zaman
        add_segment(zaman_cizelgesi, surec.pid, baslangic, mevcut_zaman)

    return build_result("fcfs", processes, zaman_cizelgesi, tamamlanma, ilk_baslangic)
