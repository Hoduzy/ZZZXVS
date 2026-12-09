// ===================================================================
// 드라이브 디스크: 등급 판정(연속 상승), 장착, 세트 집계
// ===================================================================
G.Discs = {
  // 기본 등급을 뽑고, 낮은 확률로 한 단계씩 연속 상승. steps = 연출용 등급 순서
  rollRank() {
    const R = G.CONFIG.DISC_ROLL;
    const r = Math.random();
    let idx = r < R.S ? 2 : r < R.S + R.A ? 1 : 0;
    const steps = [G.RANK_ORDER[idx]];
    if (idx < 2 && Math.random() < R.up1) {
      idx++; steps.push(G.RANK_ORDER[idx]);
      if (idx < 2 && Math.random() < R.up2) { idx++; steps.push(G.RANK_ORDER[idx]); }
    }
    return { rank: G.RANK_ORDER[idx], steps };
  },
  setCounts(run) {
    const c = {};
    for (const d of run.discs) if (d) c[d.set] = (c[d.set] || 0) + 1;
    return c;
  },
  // 장착. 같은 세트·슬롯에 더 높은 등급이 이미 있으면 등급 유지
  equip(run, setId, slot, rank) {
    const before = G.Discs.setCounts(run);
    const cur = run.discs[slot - 1];
    let kept = false;
    if (cur && cur.set === setId && G.RANK_ORDER.indexOf(cur.rank) > G.RANK_ORDER.indexOf(rank)) { rank = cur.rank; kept = true; }
    run.discs[slot - 1] = { set: setId, slot, rank };
    const after = G.Discs.setCounts(run);
    const activated = [];
    for (const id in after) {
      const s = G.Data.discSets[id];
      if (after[id] >= 2 && (before[id] || 0) < 2) activated.push(`${s.name} 2세트: ${s.two.text}`);
      if (after[id] >= 4 && (before[id] || 0) < 4) activated.push(`${s.name} 4세트: ${s.four.text}`);
    }
    return { rank, kept, activated, replaced: cur };
  },
  statText(slot, rank) {
    const sl = G.Data.discSlots[slot];
    const v = sl.values[rank];
    return `${sl.label} +${sl.flat ? v : G.pct(v)}`;
  },
  label(d) { return d ? `[${d.rank}] ${G.Data.discSets[d.set].short} ${d.slot}번` : '비어 있음'; },
};
