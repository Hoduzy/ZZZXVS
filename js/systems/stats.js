// ===================================================================
// 스탯 합산: 캐릭터 기본 + 디스크 주 스탯 + 세트 효과 + 가챠 버프 + W엔진 + 시간제 버프
// ===================================================================
G.Stats = {
  compute(run) {
    const b = run.char.base;
    const m = { hp: 0, atk: 0, maxHpPct: 0, atkPct: 0, def: 0, critRate: 0, critDmg: 0, dmgBonus: 0,
                atkSpeedPct: 0, moveSpeedPct: 0, pickupRangePct: 0, dodgeCdPct: 0 };
    const add = (k, v) => { m[k] = (m[k] || 0) + v; };
    const addAll = (obj) => { if (obj) for (const k in obj) add(k, obj[k]); };
    const flags = {};

    // 디스크 주 스탯
    for (const d of run.discs) if (d) { const sl = G.Data.discSlots[d.slot]; add(sl.stat, sl.values[d.rank]); }
    // 세트 효과
    const counts = G.Discs.setCounts(run);
    for (const id in counts) {
      const set = G.Data.discSets[id];
      if (counts[id] >= 2) { addAll(set.two.stats); Object.assign(flags, set.two.flags); }
      if (counts[id] >= 4) { addAll(set.four.stats); Object.assign(flags, set.four.flags); }
    }
    // 가챠 A 버프
    for (const bf of run.buffs) add(bf.stat, bf.value);
    // W엔진
    if (run.wengine) {
      const w = G.Data.wengines[run.wengine.id];
      addAll(w.base);
      const p = w.refine[run.wengine.refine - 1];
      add('dmgBonus', run.wStacks * p.stackDmg);
    }
    // 시간제 버프
    for (const t of run.timed) addAll(t.stats);
    // 영화 플래그
    Object.assign(flags, G.Skills.cinemaFlags(run));

    return {
      maxHp: Math.round((b.maxHp + m.hp) * (1 + m.maxHpPct)),
      atk: (b.atk + m.atk) * (1 + m.atkPct),
      def: Math.min(0.7, b.def + m.def),
      critRate: Math.min(1, b.critRate + m.critRate),
      critDmg: b.critDmg + m.critDmg,
      dmgBonus: m.dmgBonus,
      atkSpeed: 1 + m.atkSpeedPct,
      moveSpeed: b.moveSpeed * (1 + m.moveSpeedPct),
      pickupRange: b.pickupRange * (1 + m.pickupRangePct),
      dodgeCd: G.CONFIG.DODGE.cooldown * Math.max(0.3, 1 + m.dodgeCdPct),
      flags,
    };
  },
};
