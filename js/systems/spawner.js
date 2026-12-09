// ===================================================================
// 시간 흐름에 따른 적 생성 (일반 적 증가, 1분마다 포위 웨이브, 5분 엘리트, 15분 보스)
// ===================================================================
G.Spawner = class {
  constructor(sc) {
    this.sc = sc; this.acc = 0;
    this.nextWave = 60;
    this.eliteDone = new Set();
    this.bossSpawned = false;
    // 시작 시간(디버그)보다 이전 이벤트는 건너뜀
    const t0 = sc.run.time;
    while (this.nextWave <= t0) this.nextWave += 60;
    for (const et of G.CONFIG.ELITE_TIMES) if (et < t0) this.eliteDone.add(et);
  }
  hpMul(t) { const m = t / 60; return 1 + m * 0.22 + m * m * 0.02; }
  dmgMul(t) { return 1 + (t / 60) * 0.08; }
  weights(t) {
    const m = t / 60;
    return [
      ['drone', 10],
      ['grunt', m < 1 ? 0 : Math.min(8, 2 + m)],
      ['spitter', m < 3 ? 0 : Math.min(5, 1 + (m - 3) * 0.6)],
      ['charger', m < 6 ? 0 : Math.min(4, 1 + (m - 6) * 0.5)],
    ];
  }
  pickType(t) {
    const w = this.weights(t); let sum = 0; for (const [, v] of w) sum += v;
    let r = Math.random() * sum;
    for (const [k, v] of w) { r -= v; if (r <= 0) return k; }
    return 'drone';
  }
  update(dt) {
    const sc = this.sc, t = sc.run.time, C = G.CONFIG;
    // 엘리트
    C.ELITE_TIMES.forEach((et, i) => {
      if (t >= et && !this.eliteDone.has(et)) {
        this.eliteDone.add(et);
        const type = i === 0 ? 'brute' : 'warden';
        sc.spawnEnemy(type, ...this.edgePos(80));
        if (i > 0) sc.spawnEnemy('brute', ...this.edgePos(80));
        sc.hud().announce('⚠ 엘리트 출현 ⚠', '#ffc040');
      }
    });
    // 보스
    if (t >= C.BOSS_TIME && !this.bossSpawned) {
      this.bossSpawned = true;
      sc.boss = sc.spawnEnemy('colossus', ...this.edgePos(120));
      sc.hud().announce('☠ 보스: 블랙아웃 콜로서스 ☠', '#ff5050', 44);
      sc.cameras.main.shake(500, 0.01);
    }
    // 일반 적
    const m = t / 60;
    let rate = 1.8 + m * 0.85 + Math.pow(m, 1.6) * 0.12;
    if (this.bossSpawned) rate *= 0.35;
    const cap = Math.min(C.MAX_ENEMIES, 90 + m * 18);
    this.acc += rate * dt;
    while (this.acc >= 1) {
      this.acc -= 1;
      if (sc.enemies.length < cap) sc.spawnEnemy(this.pickType(t), ...this.edgePos(40));
    }
    // 1분마다 포위 웨이브
    if (t >= this.nextWave && !this.bossSpawned) {
      this.nextWave += 60;
      const n = Math.min(60, 18 + Math.floor(m * 3));
      const R = this.viewRadius() + 30;
      const type = m > 7 ? 'grunt' : 'drone';
      for (let i = 0; i < n; i++) {
        const a = (Math.PI * 2 * i) / n;
        sc.spawnEnemy(type, sc.p.x + Math.cos(a) * R, sc.p.y + Math.sin(a) * R);
      }
      sc.hud().announce('포위 웨이브!', '#ff8a8a', 26);
    }
  }
  viewRadius() { const s = this.sc.scale; return Math.hypot(s.width, s.height) / 2; }
  edgePos(extra) {
    const a = Math.random() * Math.PI * 2, R = this.viewRadius() + extra;
    return [this.sc.p.x + Math.cos(a) * R, this.sc.p.y + Math.sin(a) * R];
  }
};
