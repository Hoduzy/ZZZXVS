// ===================================================================
// 적 AI. 모든 공격은 "예고(windup) → 발동" 구조라서 극한 회피 판정이 가능합니다.
// sc = GameScene, e = 적 객체, dt = 월드 시간(슬로우 반영)
// ===================================================================
G.EnemyAI = {
  moveToward(e, tx, ty, speed, dt) {
    const dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy) || 1;
    e.x += (dx / d) * speed * dt; e.y += (dy / d) * speed * dt;
    if (Math.abs(dx) > 2) e.face = dx > 0 ? 1 : -1;
  },

  melee(sc, e, dt, dist) {
    const p = sc.p, d = e.def;
    if (e.state === 'windup') {
      e.t -= dt;
      this.moveToward(e, p.x, p.y, e.speed * 0.15, dt);
      if (e.t <= 0) {
        e.state = 'chase'; e.cd = d.cd;
        sc.strikeFx(e);
        if (dist <= d.reach + p.r + 8) sc.damagePlayer(e.dmg, e);
      }
    } else {
      this.moveToward(e, p.x, p.y, e.speed, dt);
      if (e.cd <= 0 && dist <= d.reach + p.r) { e.state = 'windup'; e.t = d.windup; }
    }
  },

  ranged(sc, e, dt, dist) {
    const p = sc.p, d = e.def;
    if (e.state === 'windup') {
      e.t -= dt;
      if (e.t <= 0) {
        e.state = 'chase'; e.cd = d.cd;
        const a = Math.atan2(p.y - e.y, p.x - e.x);
        sc.spawnEnemyBullet(e.x, e.y, a, d.bulletSpeed, e.dmg);
      }
      return;
    }
    if (dist > d.range * 0.75) this.moveToward(e, p.x, p.y, e.speed, dt);
    else if (dist < d.range * 0.45) this.moveToward(e, p.x, p.y, -e.speed * 0.6, dt);
    if (e.cd <= 0 && dist < d.range) { e.state = 'windup'; e.t = d.windup; }
  },

  charger(sc, e, dt, dist) {
    const p = sc.p, d = e.def;
    if (e.dash) { this.dashStep(sc, e, dt); if (!e.dash) e.cd = d.cd; return; }
    if (e.state === 'windup') {
      e.t -= dt;
      if (e.t > 0.25) { const a = Math.atan2(p.y - e.y, p.x - e.x); e.dirX = Math.cos(a); e.dirY = Math.sin(a); }
      if (e.t <= 0) { e.state = 'chase'; e.dash = { dx: e.dirX, dy: e.dirY, t: d.dashTime, speed: d.dashSpeed, hit: false }; }
      return;
    }
    this.moveToward(e, p.x, p.y, e.speed, dt);
    if (e.cd <= 0 && dist < d.trigger) {
      e.state = 'windup'; e.t = d.windup;
      const a = Math.atan2(p.y - e.y, p.x - e.x); e.dirX = Math.cos(a); e.dirY = Math.sin(a);
    }
  },

  dashStep(sc, e, dt) {
    const p = sc.p, D = e.dash;
    e.x += D.dx * D.speed * dt; e.y += D.dy * D.speed * dt;
    D.t -= dt;
    if (!D.hit && Math.hypot(p.x - e.x, p.y - e.y) < e.r + p.r) { D.hit = true; sc.damagePlayer(e.dmg, e); }
    if (D.t <= 0) e.dash = null;
  },

  // 엘리트/보스: 패턴 순환
  pattern(sc, e, dt, dist) {
    const p = sc.p, d = e.def;
    if (e.dash) { this.dashStep(sc, e, dt); return; }
    if (e.busy > 0) { e.busy -= dt; return; }
    this.moveToward(e, p.x, p.y, e.speed, dt);
    e.atkTimer -= dt;
    if (e.atkTimer <= 0 && dist < 700) {
      const enraged = e.boss && e.hp < e.maxHp * 0.5;
      e.atkTimer = d.interval * (enraged ? 0.75 : 1);
      const pat = d.patterns[e.patIdx++ % d.patterns.length];
      this.patterns[pat](sc, e, enraged);
    }
  },

  patterns: {
    slam(sc, e, enraged) {
      const p = sc.p, r = e.boss ? 150 : e.def.r + 80;
      sc.addAttack({ shape: 'circle', x: p.x, y: p.y, r, t: 1.0, owner: e, dmg: e.dmg,
        fire: (a) => { sc.ringFx(a.x, a.y, a.r, 0xff5050); sc.cameras.main.shake(120, 0.006); if (sc.attackCovers(a, sc.p.x, sc.p.y, 0)) sc.damagePlayer(a.dmg, e); } });
      if (enraged) {
        const ang = Math.random() * Math.PI * 2;
        sc.addAttack({ shape: 'circle', x: p.x + Math.cos(ang) * 180, y: p.y + Math.sin(ang) * 180, r: r * 0.8, t: 1.3, owner: e, dmg: e.dmg,
          fire: (a) => { sc.ringFx(a.x, a.y, a.r, 0xff5050); if (sc.attackCovers(a, sc.p.x, sc.p.y, 0)) sc.damagePlayer(a.dmg, e); } });
      }
      e.busy = 0.6;
    },
    charge(sc, e) {
      const p = sc.p, a = Math.atan2(p.y - e.y, p.x - e.x), len = 460;
      const dx = Math.cos(a), dy = Math.sin(a);
      sc.addAttack({ shape: 'line', x: e.x, y: e.y, x2: e.x + dx * len, y2: e.y + dy * len, w: e.r * 2 + 10, t: 0.85, owner: e, dmg: e.dmg * 1.2,
        fire: () => { e.dash = { dx, dy, t: 0.45, speed: len / 0.45, hit: false }; } });
      e.busy = 0.85;
    },
    radial(sc, e, enraged) {
      const n = e.boss ? 20 : 14;
      sc.addAttack({ shape: 'ring', x: e.x, y: e.y, r: e.r + 40, t: 0.75, owner: e, dmg: e.dmg, follow: true,
        fire: () => {
          const off = Math.random() * Math.PI;
          for (let i = 0; i < n; i++) sc.spawnEnemyBullet(e.x, e.y, off + (Math.PI * 2 * i) / n, 210, e.dmg * 0.7);
          if (enraged) sc.time.delayedCall(350, () => { if (e.alive) for (let i = 0; i < n; i++) sc.spawnEnemyBullet(e.x, e.y, off + (Math.PI * (2 * i + 1)) / n, 180, e.dmg * 0.7); });
        } });
      e.busy = 0.75;
    },
    spread(sc, e) {
      sc.addAttack({ shape: 'ring', x: e.x, y: e.y, r: e.r + 25, t: 0.55, owner: e, dmg: e.dmg, follow: true,
        fire: () => {
          const a = Math.atan2(sc.p.y - e.y, sc.p.x - e.x);
          for (let i = -3; i <= 3; i++) sc.spawnEnemyBullet(e.x, e.y, a + i * 0.16, 300, e.dmg * 0.6);
        } });
      e.busy = 0.55;
    },
    summon(sc, e) {
      const n = e.boss ? 10 : 6;
      for (let i = 0; i < n; i++) {
        const a = (Math.PI * 2 * i) / n;
        sc.spawnEnemy(e.boss ? 'grunt' : 'drone', e.x + Math.cos(a) * (e.r + 40), e.y + Math.sin(a) * (e.r + 40));
      }
      sc.ringFx(e.x, e.y, e.r + 60, 0xc27cff);
      e.busy = 0.3;
    },
  },
};
