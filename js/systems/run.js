// ===================================================================
// 한 판(런)의 모든 진행 상태. 씬과 분리된 순수 데이터 + 간단한 규칙.
// ===================================================================
G.RunState = class {
  constructor(charId) {
    this.char = G.Data.characters[charId];
    this.level = 1; this.xp = 0; this.xpNext = G.xpForLevel(1);
    this.levels = {};                              // 무기/스킬 레벨
    this.levels[this.char.weapon.id] = 1;
    for (const s of this.char.skills) this.levels[s.id] = 0;
    this.discs = [null, null, null, null, null, null];
    this.buffs = [];                               // 가챠 A 버프
    this.cinema = 0;                               // 영화 단계 0~6
    this.wengine = null;                           // { id, refine }
    this.wStacks = 0; this.wStackTimer = 0;        // W엔진 전하 스택
    this.timed = [];                               // { id, stats, t }
    this.films = 0; this.filmsEarned = 0;
    this.pity = { char: 0, weng: 0 };
    this.pulls = { char: 0, weng: 0 };
    this.sCount = 0;
    this.kills = 0; this.perfects = 0;
    this.time = 0;
    this.stats = G.Stats.compute(this);
    this.hp = this.stats.maxHp; this.lastMaxHp = this.stats.maxHp;
  }
  get allAbilities() { return [this.char.weapon, ...this.char.skills]; }
  addXp(v) {
    this.xp += v; let n = 0;
    while (this.xp >= this.xpNext) { this.xp -= this.xpNext; this.level++; this.xpNext = G.xpForLevel(this.level); n++; }
    return n;
  }
  addFilms(v) { this.films += v; this.filmsEarned += v; }
  addTimed(id, stats, t) {
    const ex = this.timed.find(x => x.id === id);
    if (ex) { ex.stats = stats; ex.t = Math.max(ex.t, t); } else this.timed.push({ id, stats, t });
  }
  tick(dt) {
    for (const t of this.timed) t.t -= dt;
    this.timed = this.timed.filter(t => t.t > 0);
    if (this.wStacks > 0) { this.wStackTimer -= dt; if (this.wStackTimer <= 0) this.wStacks = 0; }
  }
  onKill() {
    this.kills++;
    if (this.wengine) {
      const w = G.Data.wengines[this.wengine.id];
      const p = w.refine[this.wengine.refine - 1];
      this.wStacks = Math.min(p.maxStacks, this.wStacks + 1);
      this.wStackTimer = w.stackDuration;
    }
  }
  refreshStats() {
    this.stats = G.Stats.compute(this);
    const mh = this.stats.maxHp;
    if (mh !== this.lastMaxHp) { if (mh > this.lastMaxHp) this.hp += mh - this.lastMaxHp; this.lastMaxHp = mh; }
    this.hp = Math.min(this.hp, mh);
    return this.stats;
  }
};
