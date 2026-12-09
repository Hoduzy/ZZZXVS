// ===================================================================
// 스킬 동작 타입. 캐릭터 데이터는 type 과 레벨별 수치만 정의하고,
// 실제 동작은 여기의 G.SkillTypes[type].update 가 처리합니다.
// sc = GameScene (dealDamage, queryEnemies, nearestEnemies, spawnBullet, addBolt, novaBlast 제공)
// ===================================================================
G.Skills = {
  // 레벨 수치 + 영화 단계 수정치 합성
  params(run, def) {
    const lv = run.levels[def.id];
    if (!lv) return null;
    const P = Object.assign({}, def.levels[Math.min(lv, def.levels.length) - 1]);
    for (let i = 0; i < run.cinema; i++) {
      const c = run.char.cinema[i];
      if (c.target !== def.id) continue;
      if (c.add) for (const k in c.add) P[k] = (P[k] || 0) + c.add[k];
      if (c.mul) for (const k in c.mul) P[k] = (P[k] || 0) * c.mul[k];
      if (c.set) Object.assign(P, c.set);
    }
    return P;
  },
  cinemaFlags(run) {
    const f = {};
    for (let i = 0; i < run.cinema; i++) if (run.char.cinema[i].flags) Object.assign(f, run.char.cinema[i].flags);
    return f;
  },
};

G.SkillTypes = {
  // 가장 가까운 적에게 탄환 발사
  bolt: {
    update(sc, st, P, def, dt) {
      st.cd = (st.cd || 0) - dt * sc.stats.atkSpeed;
      if (st.cd > 0) return;
      const targets = sc.nearestEnemies(sc.p.x, sc.p.y, P.count, 560);
      if (!targets.length) { st.cd = 0.05; return; }
      st.cd = P.cd;
      for (let i = 0; i < P.count; i++) {
        const t = targets[i % targets.length];
        let a = Math.atan2(t.y - sc.p.y, t.x - sc.p.x);
        if (i >= targets.length) a += (i - targets.length + 1) * 0.18 * (i % 2 ? 1 : -1);
        sc.spawnBullet(sc.p.x, sc.p.y, a, P.speed, P.dmg, P.pierce, 'proj_bolt', def.id);
      }
    },
  },

  // 연쇄 번개
  chain: {
    update(sc, st, P, def, dt) {
      st.cd = (st.cd || 0) - dt * sc.stats.atkSpeed;
      if (st.cd > 0) return;
      const first = sc.nearestEnemies(sc.p.x, sc.p.y, 1, P.range)[0];
      if (!first) { st.cd = 0.1; return; }
      st.cd = P.cd;
      const hit = new Set();
      let cur = first, px = sc.p.x, py = sc.p.y - 10;
      for (let i = 0; i <= P.chains && cur; i++) {
        hit.add(cur);
        sc.addBolt(px, py, cur.x, cur.y, def.color, i === 0 ? 3 : 2);
        const mult = P.noFalloff ? P.dmg : P.dmg * Math.pow(0.85, i);
        px = cur.x; py = cur.y;
        const target = cur;
        cur = null;
        // 다음 대상
        let best = null, bd = P.jump * P.jump;
        for (const e of sc.queryEnemies(px, py, P.jump)) {
          if (hit.has(e) || !e.alive) continue;
          const d = (e.x - px) ** 2 + (e.y - py) ** 2;
          if (d < bd) { bd = d; best = e; }
        }
        sc.dealDamage(target, mult);
        cur = best;
      }
    },
  },

  // 회전 구체
  orbit: {
    update(sc, st, P, def, dt) {
      st.angle = (st.angle || 0) + P.rotSpeed * dt;
      st.orbs = st.orbs || [];
      while (st.orbs.length < P.count) st.orbs.push(sc.add.image(0, 0, 'orb').setDepth(12).setBlendMode(Phaser.BlendModes.ADD));
      const now = sc.clock;
      for (let i = 0; i < st.orbs.length; i++) {
        const a = st.angle + (Math.PI * 2 * i) / P.count;
        const ox = sc.p.x + Math.cos(a) * P.radius, oy = sc.p.y + Math.sin(a) * P.radius;
        const img = st.orbs[i];
        img.setPosition(ox, oy).setScale(1 + Math.sin(now * 12 + i) * 0.1);
        for (const e of sc.queryEnemies(ox, oy, 14)) {
          if (!e.alive) continue;
          if ((e.x - ox) ** 2 + (e.y - oy) ** 2 > (e.r + 12) ** 2) continue;
          const last = e.hitT.orbit || -9;
          if (now - last < P.hitCd) continue;
          e.hitT.orbit = now;
          sc.dealDamage(e, P.dmg, { kb: 90 });
        }
      }
    },
  },

  // 주변 파동
  nova: {
    update(sc, st, P, def, dt) {
      st.cd = (st.cd === undefined ? 1.5 : st.cd) - dt * sc.stats.atkSpeed;
      if (st.cd > 0) return;
      if (!sc.nearestEnemies(sc.p.x, sc.p.y, 1, P.radius * 1.1).length) { st.cd = 0.15; return; }
      st.cd = P.cd;
      sc.novaBlast(sc.p.x, sc.p.y, P.radius, P.dmg, def.color, P.kb);
      if (P.echo) sc.time.delayedCall(250, () => sc.novaBlast(sc.p.x, sc.p.y, P.radius * 1.15, P.dmg * P.echo, 0xffffff, P.kb * 0.5));
    },
  },
};
