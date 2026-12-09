// ===================================================================
// 레벨업 카드 생성/적용 (스킬 강화 + 드라이브 디스크 획득이 섞여 나옴)
// ===================================================================
G.LevelUp = {
  generate(run) {
    const skillOpts = [];
    for (const sd of run.allAbilities) {
      const lv = run.levels[sd.id];
      if (lv < sd.levels.length) skillOpts.push({ kind: 'skill', def: sd, from: lv, to: lv + 1 });
    }
    G.shuffle(skillOpts);
    const used = new Set();
    const makeDisc = () => {
      for (let i = 0; i < 20; i++) {
        const set = G.pick(Object.keys(G.Data.discSets));
        // 빈 슬롯을 조금 더 자주 제안
        const empty = [1, 2, 3, 4, 5, 6].filter(s => !run.discs[s - 1]);
        const slot = (empty.length && Math.random() < 0.5) ? G.pick(empty) : 1 + Math.floor(Math.random() * 6);
        const k = set + slot;
        if (!used.has(k)) { used.add(k); return { kind: 'disc', set, slot }; }
      }
      return { kind: 'disc', set: 'thunder', slot: 1 };
    };
    const cards = [];
    for (let i = 0; i < 3; i++) {
      if (skillOpts.length && Math.random() >= 0.42) cards.push(skillOpts.pop());
      else if (!skillOpts.length && Math.random() < 0.25) cards.push(Math.random() < 0.5 ? { kind: 'heal' } : { kind: 'film' });
      else cards.push(makeDisc());
    }
    // 두 종류가 섞이도록 보정
    if (cards.every(c => c.kind === 'disc') && skillOpts.length) cards[2] = skillOpts.pop();
    if (cards.every(c => c.kind === 'skill')) cards[2] = makeDisc();
    return cards;
  },
  apply(run, card) {
    if (card.kind === 'skill') { run.levels[card.def.id] = card.to; return {}; }
    if (card.kind === 'heal') { run.hp = Math.min(run.stats.maxHp, run.hp + run.stats.maxHp * 0.35); return {}; }
    if (card.kind === 'film') { run.addFilms(30); return {}; }
    if (card.kind === 'disc') {
      const roll = G.Discs.rollRank();
      const res = G.Discs.equip(run, card.set, card.slot, roll.rank);
      return Object.assign({ steps: roll.steps }, res);
    }
    return {};
  },
};
