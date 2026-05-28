from __future__ import annotations

from typing import Any

from .common import ProcessSpec, add_segment, build_result


def schedule_sjf(processes: list[ProcessSpec]) -> dict[str, Any]:
    """Hazır kuyruğundaki en kısa işi seçen SJF algoritmasını uygular."""

    bekleyenler = sorted(processes, key=lambda item: (item.arrival_time, item.index))
    hazir_kuyruk: list[ProcessSpec] = []
    zaman_cizelgesi: list[dict[str, Any]] = []
    tamamlanma: dict[str, int] = {}
    ilk_baslangic: dict[str, int] = {}
    mevcut_zaman = 0
    imlec = 0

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

        surec = min(hazir_kuyruk, key=lambda item: (item.burst_time, item.arrival_time, item.index))
        hazir_kuyruk.remove(surec)
        baslangic = mevcut_zaman
        ilk_baslangic[surec.pid] = baslangic
        mevcut_zaman += surec.burst_time
        tamamlanma[surec.pid] = mevcut_zaman
        add_segment(zaman_cizelgesi, surec.pid, baslangic, mevcut_zaman)

    return build_result("sjf", processes, zaman_cizelgesi, tamamlanma, ilk_baslangic)
