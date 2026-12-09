// ===================================================================
// 런 안 가챠. 배너: char(캐릭터 픽업) / weng(W엔진 픽업)
// S 5% · A 25% · B 70%, 20뽑부터 S 확률 상승, 30뽑 천장
// ===================================================================
G.Gacha = {
  banners: ['char', 'weng'],
  sChance(pity) {
    const C = G.CONFIG.GACHA, n = pity + 1;      // 이번이 n번째 뽑기
    if (n >= C.hardPity) return 1;
    if (n > C.softPityStart) return Math.min(1, C.rateS + (n - C.softPityStart) * C.softPityStep);
    return C.rateS;
  },
  canPull(run, count) { return run.films >= G.CONFIG.GACHA.cost * count; },
  pull(run, banner, count) {
    const C = G.CONFIG.GACHA;
    if (!this.canPull(run, count)) return null;
    run.films -= C.cost * count;
    const out = [];
    for (let i = 0; i < count; i++) {
      const pity = run.pity[banner];
      const sc = this.sChance(pity);
      const r = Math.random();
      const rank = r < sc ? 'S' : r < sc + C.rateA ? 'A' : 'B';
      run.pulls[banner]++;
      run.pity[banner] = rank === 'S' ? 0 : pity + 1;
      out.push(Object.assign({ rank, pityAt: pity + 1 }, this.resolve(run, banner, rank)));
    }
    return out;
  },
  resolve(run, banner, rank) {
    const C = G.CONFIG.GACHA;
    if (rank === 'B') { run.addFilms(C.refundB); return { title: '필름 환급', sub: `+${C.refundB} 필름` }; }
    if (rank === 'A') {
      const b = G.pick(G.Data.gachaBuffs);
      run.buffs.push(b);
      return { title: '런 버프', sub: b.label };
    }
    run.sCount++;
    if (banner === 'char') {
      if (run.cinema < 6) {
        run.cinema++;
        const c = run.char.cinema[run.cinema - 1];
        return { title: `영화 ${run.cinema}단계`, sub: c.name, big: true, desc: c.desc };
      }
    } else {
      const wid = run.char.wengine, w = G.Data.wengines[wid];
      if (!run.wengine) { run.wengine = { id: wid, refine: 1 }; return { title: 'W엔진 획득', sub: w.name, big: true, desc: w.passiveText(1) }; }
      if (run.wengine.refine < 5) {
        run.wengine.refine++;
        return { title: `승급 ${run.wengine.refine}단계`, sub: w.name, big: true, desc: w.passiveText(run.wengine.refine) };
      }
    }
    run.addFilms(C.refundS);
    return { title: '최대 단계 달성', sub: `필름 +${C.refundS} 환급`, big: true };
  },
};
