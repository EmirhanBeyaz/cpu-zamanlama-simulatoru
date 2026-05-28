from __future__ import annotations

from collections import deque
from typing import Any

from .common import ProcessSpec, add_segment, build_result


def schedule_round_robin(processes: list[ProcessSpec], quantum: int) -> dict[str, Any]:
    """Her sürece quantum kadar süre veren Round Robin algoritmasını uygular."""

    bekleyenler = sorted(processes, key=lambda item: (item.arrival_time, item.index))
    hazir_kuyruk: deque[ProcessSpec] = deque()
    kalan_sure = {surec.pid: surec.burst_time for surec in processes}
    zaman_cizelgesi: list[dict[str, Any]] = []
    tamamlanma: dict[str, int] = {}
    ilk_baslangic: dict[str, int] = {}
    mevcut_zaman = 0
    imlec = 0

    while imlec < len(bekleyenler) or hazir_kuyruk:
        if not hazir_kuyruk:
            sonraki_gelis = bekleyenler[imlec].arrival_time
            if mevcut_zaman < sonraki_gelis:
                add_segment(zaman_cizelgesi, "IDLE", mevcut_zaman, sonraki_gelis)
            mevcut_zaman = sonraki_gelis
            while imlec < len(bekleyenler) and bekleyenler[imlec].arrival_time <= mevcut_zaman:
                hazir_kuyruk.append(bekleyenler[imlec])
                imlec += 1

        surec = hazir_kuyruk.popleft()
        if surec.pid not in ilk_baslangic:
            ilk_baslangic[surec.pid] = mevcut_zaman

        calisma_suresi = min(quantum, kalan_sure[surec.pid])
        baslangic = mevcut_zaman
        mevcut_zaman += calisma_suresi
        kalan_sure[surec.pid] -= calisma_suresi
        add_segment(zaman_cizelgesi, surec.pid, baslangic, mevcut_zaman)

        while imlec < len(bekleyenler) and bekleyenler[imlec].arrival_time <= mevcut_zaman:
            hazir_kuyruk.append(bekleyenler[imlec])
            imlec += 1

        if kalan_sure[surec.pid] > 0:
            hazir_kuyruk.append(surec)
        else:
            tamamlanma[surec.pid] = mevcut_zaman

    return build_result(
        "round_robin",
        processes,
        zaman_cizelgesi,
        tamamlanma,
        ilk_baslangic,
        quantum=quantum,
    )
