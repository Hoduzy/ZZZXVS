// ===================================================================
// 게임 플레이 씬: 플레이어 이동/회피, 적, 투사체, 픽업, 이펙트
// 레벨업/가챠는 이 씬을 pause 하고 오버레이 씬을 띄웁니다.
// ===================================================================
class GameScene extends Phaser.Scene {
  constructor() { super('Game'); }

  init(data) { this.charId = (data && data.charId) || 'noa'; }

  create() {
    const C = G.CONFIG;
    this.run = G.run = new G.RunState(this.charId);
    if (G.DEBUG.films) this.run.addFilms(G.DEBUG.films);
    if (G.DEBUG.startTime) this.run.time = G.DEBUG.startTime;
    this.stats = this.run.stats;

    this.clock = 0;          // 실제 경과 시간
    this.slowT = 0;          // 극한 회피 슬로우 남은 시간
    this.enemies = []; this.bullets = []; this.ebullets = []; this.pickups = [];
    this.attacks = []; this.bolts = []; this.rings = []; this.explQueue = [];
    this.dmgTexts = 0;
    this.grid = new G.SpatialGrid(96);
    this.skillState = {};
    this.pendingLevelUps = 0;
    this.overlayOpen = false;
    this.ended = false;
    this.boss = null;
    this.dodgeQueued = false;
    this.auraFx = null; this.dashFxAt = null;

    const w = this.scale.width, h = this.scale.height;
    this.bg = this.add.tileSprite(0, 0, w, h, 'bg_tile').setOrigin(0).setScrollFactor(0).setDepth(-100);
    this.world = new G.WorldDeco(this);
    G.FX.init(this);
    this.fxLow = this.add.graphics().setDepth(1);
    this.playerShadow = this.add.image(0, 0, 'shadow').setDepth(2);
    // 플레이어 도트: 발밑 기준(origin), 영화 단계별 장식 텍스처(skin)
    this.playerSkin = G.PixelArt.skinKey(this.run.char.sprite, this.run.cinema);
    this.playerImg = this.add.sprite(0, 0, this.playerSkin).setOrigin(0.5, 46 / 48).setDepth(10).setScale(G.PLAYER_SCALE);
    this.playerImg.play(this.playerSkin + '_idle');
    this.fxHigh = this.add.graphics().setDepth(30).setBlendMode(Phaser.BlendModes.ADD);
    this.uiG = this.add.graphics().setDepth(40);
    this.p = { x: 0, y: 0, r: C.PLAYER_RADIUS, face: 1, aimX: 1, aimY: 0, dashT: 0, dx: 0, dy: 0,
               invuln: 0, hurtT: 0, dodgeCd: 0, dodgeAt: -99, perfectUsed: true };
    this.spawner = new G.Spawner(this);

    this.cameras.main.startFollow(this.playerImg, true, 0.2, 0.2);
    this.slowOverlay = this.add.rectangle(-w, -h, w * 3, h * 3, 0x00a0c0, 0).setOrigin(0).setScrollFactor(0).setDepth(90);

    // 키보드
    this.keys = this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT');
    const dodge = () => { this.dodgeQueued = true; };
    this.input.keyboard.on('keydown-SPACE', dodge);
    this.input.keyboard.on('keydown-SHIFT', dodge);
    this.input.keyboard.on('keydown-K', dodge);
    this.input.keyboard.on('keydown-G', () => this.openGacha());

    this.events.off('resume');
    this.events.on('resume', () => {
      this.input.keyboard.resetKeys(); G.Input.reset(); this.dodgeQueued = false;
      this.overlayOpen = false; G.uiBlocked = false; this.reopenLock = this.clock + 0.25;
    });
    this.scale.on('resize', this.onResize, this);
    this.events.once('shutdown', () => { this.scale.off('resize', this.onResize, this); });

    G.uiBlocked = false;
    G.Input.reset();
    this.scene.launch('HUD');
    this.time.delayedCall(200, () => this.hud().announce('15분간 생존하라!', '#00e5ff', 34));
  }

  hud() { return this.scene.get('HUD'); }

  onResize(size) {
    this.bg.setSize(size.width, size.height);
    this.slowOverlay.setPosition(-size.width, -size.height).setSize(size.width * 3, size.height * 3);
  }

  // ------------------------------------------------------------------ 메인 루프
  update(time, delta) {
    if (this.ended) { this.world.update(Math.min(delta, 50) / 1000); this.drawFx(Math.min(delta, 50) / 1000); return; }
    const rdt = Math.min(delta, 50) / 1000;
    const C = G.CONFIG;
    this.clock += rdt;
    if (this.slowT > 0) this.slowT -= rdt;
    const wdt = rdt * (this.slowT > 0 ? C.DODGE.slowScale : 1);

    const run = this.run;
    run.time += wdt;
    run.tick(rdt);
    this.stats = run.refreshStats();

    this.updatePlayer(rdt);
    this.spawner.update(wdt);
    this.updateEnemies(wdt);
    this.rebuildGrid();
    this.updateSkills(rdt);
    this.updateBullets(rdt);
    this.updateEnemyBullets(wdt);
    this.updateAttacks(wdt);
    this.processExplosions();
    this.updatePickups(rdt);
    this.world.update(rdt);
    this.drawFx(rdt);

    // 슬로우 연출
    const target = this.slowT > 0 ? 0.16 : 0;
    this.slowOverlay.fillAlpha += (target - this.slowOverlay.fillAlpha) * Math.min(1, rdt * 12);
    this.slowOverlay.setVisible(this.slowOverlay.fillAlpha > 0.005);
    const cam = this.cameras.main;
    cam.setZoom(cam.zoom + ((this.slowT > 0 ? 1.06 : 1) - cam.zoom) * Math.min(1, rdt * 8));
    this.bg.tilePositionX = cam.scrollX; this.bg.tilePositionY = cam.scrollY;

    if (run.hp <= 0) { this.endRun(false); return; }
    if (this.pendingLevelUps > 0 && !this.overlayOpen) this.openLevelUp();
  }

  // ------------------------------------------------------------------ 플레이어
  updatePlayer(dt) {
    const p = this.p, s = this.stats, k = this.keys, C = G.CONFIG;
    let mx = 0, my = 0;
    if (k.A.isDown || k.LEFT.isDown) mx -= 1;
    if (k.D.isDown || k.RIGHT.isDown) mx += 1;
    if (k.W.isDown || k.UP.isDown) my -= 1;
    if (k.S.isDown || k.DOWN.isDown) my += 1;
    mx += G.Input.jx; my += G.Input.jy;
    const len = Math.hypot(mx, my);
    if (len > 1) { mx /= len; my /= len; }
    if (len > 0.1) { p.aimX = mx / Math.max(len, 1e-3); p.aimY = my / Math.max(len, 1e-3); if (Math.abs(mx) > 0.1) p.face = mx > 0 ? 1 : -1; }

    p.dodgeCd -= dt; p.invuln -= dt; p.hurtT -= dt;
    if (G.Input.dodgeQueued) { G.Input.dodgeQueued = false; this.dodgeQueued = true; }
    if (this.dodgeQueued) { this.dodgeQueued = false; this.tryDodge(mx, my); }

    if (p.dashT > 0) {
      p.dashT -= dt;
      p.x += p.dx * C.DODGE.dashSpeed * dt; p.y += p.dy * C.DODGE.dashSpeed * dt;
      // 회피 잔상: 대시 한 번에 청록 잔상 3개
      if (this.dashFxAt !== p.dodgeAt) { this.dashFxAt = p.dodgeAt; this.dashFxN = 0; }
      const prog = 1 - p.dashT / C.DODGE.dashTime;
      if (this.dashFxN < 3 && prog >= this.dashFxN / 3) { this.dashFxN++; this.afterImage(); }
    } else {
      p.x += mx * s.moveSpeed * dt; p.y += my * s.moveSpeed * dt;
    }

    // 강철 심장 4세트: 체력 50% 이하 재생
    if (s.flags.iron4 && this.run.hp < s.maxHp * 0.5) this.run.hp = Math.min(s.maxHp, this.run.hp + s.maxHp * 0.01 * dt);

    this.drawPlayer(p, len);
  }

  // 플레이어 그래픽: 위치 · 방향 · 애니메이션(회피 > 피격 > 걷기 > 대기) · 영화 단계 장식
  drawPlayer(p, len) {
    const img = this.playerImg;
    img.setPosition(p.x, p.y + 20).setFlipX(p.face < 0);
    img.setAlpha(p.hurtT > 0 && p.hurtT < 0.3 ? (Math.floor(this.clock * 20) % 2 ? 0.5 : 1) : 1);
    const skin = G.PixelArt.skinKey(this.run.char.sprite, this.run.cinema);
    this.playerSkin = skin;
    const state = p.dashT > 0 ? 'dodge' : p.hurtT > 0.2 ? 'hurt' : len > 0.1 ? 'walk' : 'idle';
    const anim = `${skin}_${state}`;
    if (img.anims.getName() !== anim && this.anims.exists(anim)) img.play(anim);
    this.playerShadow.setPosition(p.x, p.y + 19);
    // 영화 6단계: 몸 주변에 청록 입자가 떠다님
    if (this.run.cinema >= 6 && !this.auraFx) {
      this.auraFx = this.add.particles(0, 0, 'particle', {
        x: { min: -26, max: 26 }, y: { min: -50, max: 10 }, lifespan: { min: 700, max: 1200 },
        speedY: { min: -40, max: -15 }, speedX: { min: -8, max: 8 }, scale: { start: 1.3, end: 0 },
        alpha: { start: 0.9, end: 0 }, tint: G.PAL.cyan, blendMode: 'ADD', frequency: 70, quantity: 1,
      }).setDepth(11);
      this.auraFx.startFollow(img);
    }
  }

  tryDodge(mx, my) {
    const p = this.p, C = G.CONFIG;
    if (p.dodgeCd > 0 || this.ended) return;
    let dx = mx, dy = my, l = Math.hypot(dx, dy);
    if (l < 0.1) { dx = p.aimX; dy = p.aimY; l = 1; }
    p.dx = dx / l; p.dy = dy / l;
    p.dashT = C.DODGE.dashTime;
    p.invuln = C.DODGE.iframes;
    p.dodgeCd = this.stats.dodgeCd;
    p.dodgeAt = this.clock;
    p.perfectUsed = false;
    if (this.threatImminent()) this.perfectDodge();
  }

  // 지금부터 0.2초 안에 플레이어를 맞출 공격이 있는가?
  threatImminent() {
    const p = this.p, W = G.CONFIG.DODGE.perfectWindow + 0.03;
    for (const e of this.enemies) {
      if (!e.alive) continue;
      const d = Math.hypot(e.x - p.x, e.y - p.y);
      if (e.state === 'windup' && e.def.ai === 'melee' && e.t <= W && d <= e.def.reach + p.r + 14) return true;
      if (e.dash && d <= e.r + p.r + e.dash.speed * W) return true;
    }
    for (const a of this.attacks) if (a.t <= W && a.shape !== 'ring' && this.attackCovers(a, p.x, p.y, 14)) return true;
    for (const b of this.ebullets) {
      const rx = p.x - b.x, ry = p.y - b.y, v2 = b.vx * b.vx + b.vy * b.vy;
      const t = Math.max(0, Math.min(W, (rx * b.vx + ry * b.vy) / v2));
      const cx = b.x + b.vx * t - p.x, cy = b.y + b.vy * t - p.y;
      if (cx * cx + cy * cy <= (b.r + p.r + 8) ** 2) return true;
    }
    return false;
  }

  perfectDodge() {
    const p = this.p, C = G.CONFIG, run = this.run, f = this.stats.flags;
    if (p.perfectUsed) return;
    p.perfectUsed = true;
    run.perfects++;
    this.slowT = C.DODGE.slowDuration;
    p.invuln = Math.max(p.invuln, 0.45);

    // 반격
    let counterMul = 1;
    if (run.wengine) {
      const w = G.Data.wengines[run.wengine.id], rp = w.refine[run.wengine.refine - 1];
      counterMul = rp.counterMul;
      run.wStacks = rp.maxStacks; run.wStackTimer = w.stackDuration;
      run.addTimed('weng_haste', { atkSpeedPct: rp.haste }, 5);
    }
    if (f.thunder4) run.addTimed('thunder4', { dmgBonus: 0.25 }, 6);
    if (f.counterHaste) run.addTimed('cinema4', { atkSpeedPct: f.counterHaste }, 3);
    const R = C.DODGE.counterRadius * (f.counterRadiusMul || 1);
    this.time.delayedCall(60, () => {
      this.novaBlast(p.x, p.y, R, C.DODGE.counterDmg * counterMul, G.PAL.yellow, 380);
      const targets = this.nearestEnemies(p.x, p.y, 6, R * 1.5);
      for (const t of targets) { this.addBolt(p.x, p.y, t.x, t.y, G.PAL.yellow, 3); this.dealDamage(t, 1.5 * counterMul); }
    });

    this.cameras.main.flash(160, 120, 240, 255);
    this.cameras.main.shake(180, 0.008);
    G.FX.afterimages(this, this.playerImg, p.dx, p.dy);
    G.FX.popText(this, p.x, p.y - 52, '극한 회피!', 28, '#00e5ff');
    const sp = this.add.image(p.x, p.y, 'spark').setDepth(55).setScale(0.5).setBlendMode(Phaser.BlendModes.ADD);
    this.tweens.add({ targets: sp, scale: 4, alpha: 0, angle: 90, duration: 400, onComplete: () => sp.destroy() });
  }

  afterImage() {
    const p = this.p;
    const pi = this.playerImg;
    const ai = this.add.image(pi.x, pi.y, pi.texture.key, pi.frame.name).setOrigin(pi.originX, pi.originY).setDepth(9).setAlpha(0.55)
      .setTintFill(G.PAL.cyan).setFlipX(pi.flipX).setScale(pi.scaleX).setBlendMode(Phaser.BlendModes.ADD);
    this.tweens.add({ targets: ai, alpha: 0, duration: 300, onComplete: () => ai.destroy() });
  }

  damagePlayer(dmg, src) {
    const p = this.p, s = this.stats, run = this.run, C = G.CONFIG;
    if (this.ended) return;
    if (p.invuln > 0) {
      // 회피 입력 후 0.2초 안에 공격이 닿았다 = 맞기 직전에 회피한 것
      if (!p.perfectUsed && this.clock - p.dodgeAt <= C.DODGE.perfectWindow + 0.05) this.perfectDodge();
      return;
    }
    if (p.hurtT > 0 || G.DEBUG.god) return;
    let d = dmg * (1 - s.def);
    if (s.flags.iron4 && run.hp < s.maxHp * 0.5) d *= 0.7;
    run.hp -= d;
    p.hurtT = 0.45;
    this.cameras.main.shake(90, 0.005);
    this.dmgNumber(p.x, p.y - 30, d, false, '#ff2e88');
  }

  // ------------------------------------------------------------------ 적
  spawnEnemy(type, x, y) {
    const def = G.Data.enemies[type], t = this.run.time;
    const hpMul = def.fixedHp ? 1 : this.spawner.hpMul(t);
    const e = {
      def, type, x, y, r: def.r, alive: true,
      hp: def.hp * hpMul, maxHp: def.hp * hpMul,
      speed: def.speed * G.rand(0.9, 1.1), dmg: def.dmg * (def.fixedHp ? 1 : this.spawner.dmgMul(t)),
      state: 'chase', t: 0, cd: G.rand(0, 0.5), face: 1, flash: 0, kbx: 0, kby: 0, hitT: {},
      elite: !!def.elite, boss: !!def.boss, busy: 0, atkTimer: 1.5, patIdx: 0, dash: null, overloaded: false,
    };
    e.img = this.add.image(x, y, def.sprite).setDepth(e.boss ? 8 : e.elite ? 7 : 6);
    this.enemies.push(e);
    if (e.elite || e.boss) {
      e.img.setScale(0.2);
      this.tweens.add({ targets: e.img, scale: 1, duration: 500, ease: 'Back.easeOut' });
    }
    return e;
  }

  updateEnemies(dt) {
    const p = this.p, AI = G.EnemyAI;
    const vr = this.spawner.viewRadius();
    const W = G.CONFIG.DODGE.perfectWindow;
    for (const e of this.enemies) {
      if (!e.alive) continue;
      e.cd -= dt; e.flash -= dt;
      // 넉백
      if (e.kbx || e.kby) {
        e.x += e.kbx * dt; e.y += e.kby * dt;
        const damp = Math.max(0, 1 - dt * 9); e.kbx *= damp; e.kby *= damp;
        if (Math.abs(e.kbx) + Math.abs(e.kby) < 5) e.kbx = e.kby = 0;
      }
      const dist = Math.hypot(p.x - e.x, p.y - e.y);
      AI[e.def.ai](this, e, dt, dist);

      // 서로 겹치지 않게 밀어내기
      if (!e.dash) {
        const near = this.grid.query(e.x, e.y, e.r);
        for (let i = 0; i < near.length && i < 8; i++) {
          const o = near[i]; if (o === e || !o.alive) continue;
          const dx = e.x - o.x, dy = e.y - o.y, rr = e.r + o.r, d2 = dx * dx + dy * dy;
          if (d2 > 0.01 && d2 < rr * rr) {
            const d = Math.sqrt(d2), push = (rr - d) * 0.5;
            const wE = o.boss || o.elite ? 1 : (e.boss || e.elite ? 0 : 0.5);
            e.x += (dx / d) * push * wE * 2; e.y += (dy / d) * push * wE * 2;
          }
        }
      }
      // 너무 멀어진 일반 적은 반대편으로 재배치
      if (!e.elite && !e.boss && dist > vr * 1.7) {
        const a = Math.atan2(p.y - e.y, p.x - e.x) + G.rand(-0.6, 0.6);
        e.x = p.x + Math.cos(a) * (vr + 40); e.y = p.y + Math.sin(a) * (vr + 40);
      }

      const img = e.img;
      img.setPosition(e.x, e.y).setFlipX(e.face < 0);
      if (e.flash > 0) img.setTintFill(0xffffff);
      else if (e.state === 'windup') {
        // 공격 예고: 주황 점멸 → 맞기 직전(0.2초) 노란 섬광 = 극한 회피 타이밍
        if (e.t <= W) img.setTintFill(G.PAL.yellow);
        else img.setTint(Math.floor(this.clock * 14) % 2 ? 0xff9a40 : 0xffffff);
      } else if (e.overloaded) img.setTint(0xa0c8ff);
      else img.clearTint();
    }
    if (this.enemies.some(e => !e.alive)) this.enemies = this.enemies.filter(e => e.alive);
  }

  rebuildGrid() {
    this.grid.clear();
    for (const e of this.enemies) if (e.alive) this.grid.insert(e);
  }

  queryEnemies(x, y, r) {
    const out = [];
    for (const e of this.grid.query(x, y, r + 80)) {
      if (!e.alive) continue;
      const rr = r + e.r;
      if ((e.x - x) ** 2 + (e.y - y) ** 2 <= rr * rr) out.push(e);
    }
    return out;
  }

  nearestEnemies(x, y, n, maxR) {
    const m2 = maxR * maxR, list = [];
    for (const e of this.enemies) {
      if (!e.alive) continue;
      const d = (e.x - x) ** 2 + (e.y - y) ** 2;
      if (d <= m2) list.push([d, e]);
    }
    list.sort((a, b) => a[0] - b[0]);
    return list.slice(0, n).map(v => v[1]);
  }

  dealDamage(e, mult, opts = {}) {
    if (!e.alive) return;
    const s = this.stats;
    let dmg = s.atk * mult * (1 + s.dmgBonus);
    const crit = Math.random() < s.critRate;
    if (crit) dmg *= 1 + s.critDmg;
    dmg *= G.rand(0.95, 1.05);
    e.hp -= dmg; e.flash = 0.05;
    if (s.flags.overload) e.overloaded = true;
    if (opts.kb) {
      const res = e.boss ? 0.05 : e.elite ? 0.2 : 1;
      const dx = e.x - this.p.x, dy = e.y - this.p.y, d = Math.hypot(dx, dy) || 1;
      e.kbx += (dx / d) * opts.kb * res; e.kby += (dy / d) * opts.kb * res;
    }
    this.dmgNumber(e.x, e.y - e.r, dmg, crit);
    G.FX.hit(this, e, dmg, crit);
    if (e.hp <= 0) this.killEnemy(e);
  }

  killEnemy(e) {
    if (!e.alive) return;
    e.alive = false;
    this.run.onKill();
    const def = e.def;
    // 사망 연출: 하프톤 점으로 흩어짐
    e.img.destroy();
    G.FX.death(this, e);

    // 드롭
    const tm = 1 + (this.run.time / 60) * 0.08;
    if (e.boss || e.elite) {
      for (let i = 0; i < 10; i++) this.dropPickup('film', e.x + G.rand(-50, 50), e.y + G.rand(-50, 50), def.filmDrop / 10);
      if (def.xp) this.dropPickup('xp', e.x, e.y, def.xp);
      this.dropPickup('heal', e.x + 30, e.y, 0);
      this.dropPickup('magnet', e.x - 30, e.y, 0);
      this.cameras.main.shake(300, 0.012);
      this.ringFx(e.x, e.y, 200, G.PAL.yellow);
      if (e.boss) { this.boss = null; this.time.delayedCall(1500, () => this.endRun(true)); this.hud().announce('보스 격파!', '#f5e400', 48); }
      else this.hud().announce('엘리트 처치! 필름 대량 획득', '#f5e400', 26);
    } else {
      this.dropPickup('xp', e.x, e.y, Math.max(1, Math.round(def.xp * tm)));
      if (Math.random() < def.film) this.dropPickup('film', e.x + G.rand(-8, 8), e.y + G.rand(-8, 8), 1);
      if (Math.random() < 0.006) this.dropPickup('heal', e.x, e.y, 0);
      if (Math.random() < 0.002) this.dropPickup('magnet', e.x, e.y, 0);
    }
    if (e.overloaded && this.stats.flags.overload) this.explQueue.push({ x: e.x, y: e.y });
  }

  // 영화 6단계: 과부하 연쇄 방전 (한 프레임 처리량 제한)
  processExplosions() {
    let n = 0;
    while (this.explQueue.length && n < 6) {
      const ex = this.explQueue.shift(); n++;
      this.ringFx(ex.x, ex.y, 70, G.PAL.cyan);
      for (const e of this.queryEnemies(ex.x, ex.y, 70)) this.dealDamage(e, 0.8);
    }
    if (this.explQueue.length > 40) this.explQueue.length = 40;
  }

  // ------------------------------------------------------------------ 스킬 & 투사체
  updateSkills(dt) {
    for (const def of this.run.allAbilities) {
      const P = G.Skills.params(this.run, def);
      if (!P) continue;
      const st = this.skillState[def.id] || (this.skillState[def.id] = {});
      G.SkillTypes[def.type].update(this, st, P, def, dt);
    }
  }

  spawnBullet(x, y, angle, speed, mult, pierce, sprite, src) {
    const img = this.add.image(x, y, sprite).setDepth(11).setRotation(angle).setBlendMode(Phaser.BlendModes.ADD);
    this.bullets.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, mult, pierce, r: 7, life: 1.1, img, hit: new Set(), src });
  }

  updateBullets(dt) {
    for (const b of this.bullets) {
      b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
      b.img.setPosition(b.x, b.y);
      if (b.life <= 0) continue;
      for (const e of this.queryEnemies(b.x, b.y, b.r)) {
        if (b.hit.has(e)) continue;
        b.hit.add(e);
        this.dealDamage(e, b.mult, { kb: 40 });
        if (b.pierce-- <= 0) { b.life = 0; break; }
      }
    }
    if (this.bullets.some(b => b.life <= 0)) {
      this.bullets = this.bullets.filter(b => { if (b.life <= 0) { b.img.destroy(); return false; } return true; });
    }
  }

  spawnEnemyBullet(x, y, angle, speed, dmg) {
    const img = this.add.image(x, y, 'proj_enemy').setDepth(13);
    this.ebullets.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, dmg, r: 7, life: 5, img });
  }

  updateEnemyBullets(dt) {
    const p = this.p;
    for (const b of this.ebullets) {
      b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
      b.img.setPosition(b.x, b.y);
      if ((b.x - p.x) ** 2 + (b.y - p.y) ** 2 < (b.r + p.r) ** 2) {
        this.damagePlayer(b.dmg, null);
        if (p.invuln <= 0 || p.hurtT > 0) b.life = 0;  // 회피 중이면 통과
      }
    }
    if (this.ebullets.some(b => b.life <= 0)) {
      this.ebullets = this.ebullets.filter(b => { if (b.life <= 0) { b.img.destroy(); return false; } return true; });
    }
  }

  // 예고형 공격 (엘리트/보스)
  addAttack(a) { a.total = a.t; this.attacks.push(a); }

  attackCovers(a, x, y, margin) {
    const pr = this.p.r + margin;
    if (a.shape === 'circle') return (x - a.x) ** 2 + (y - a.y) ** 2 <= (a.r + pr) ** 2;
    if (a.shape === 'line') {
      const vx = a.x2 - a.x, vy = a.y2 - a.y, l2 = vx * vx + vy * vy;
      const t = Math.max(0, Math.min(1, ((x - a.x) * vx + (y - a.y) * vy) / l2));
      const cx = a.x + vx * t - x, cy = a.y + vy * t - y;
      return cx * cx + cy * cy <= (a.w / 2 + pr) ** 2;
    }
    return false;
  }

  updateAttacks(dt) {
    for (const a of this.attacks) {
      if (!a.owner.alive) { a.done = true; continue; }
      if (a.follow) { a.x = a.owner.x; a.y = a.owner.y; }
      a.t -= dt;
      if (a.t <= 0) { a.done = true; a.fire(a); }
    }
    this.attacks = this.attacks.filter(a => !a.done);
  }

  novaBlast(x, y, r, mult, color, kb) {
    this.ringFx(x, y, r, color);
    for (const e of this.queryEnemies(x, y, r)) this.dealDamage(e, mult, { kb });
  }

  // ------------------------------------------------------------------ 픽업
  dropPickup(type, x, y, value) {
    if (type === 'xp' && this.pickups.length > 450) {
      // 너무 많으면 기존 경험치 구슬에 합치기
      const g = this.pickups.find(p => p.type === 'xp');
      if (g) { g.value += value; this.updateGemSprite(g); return; }
    }
    const key = { xp: 'gem_xp', film: 'pickup_film', heal: 'pickup_heal', magnet: 'pickup_magnet' }[type];
    const pk = { type, x, y, value, magnet: false, sp: 0, img: this.add.image(x, y, key).setDepth(4) };
    if (type === 'xp') this.updateGemSprite(pk);
    this.pickups.push(pk);
  }

  updateGemSprite(g) { g.img.setTexture(g.value >= 25 ? 'gem_xp_huge' : g.value >= 5 ? 'gem_xp_big' : 'gem_xp'); }

  updatePickups(dt) {
    const p = this.p, s = this.stats, run = this.run;
    const range2 = s.pickupRange * s.pickupRange;
    for (const k of this.pickups) {
      const dx = p.x - k.x, dy = p.y - k.y, d2 = dx * dx + dy * dy;
      if (!k.magnet && d2 < range2) k.magnet = true;
      if (k.magnet) {
        k.sp = Math.min(1100, k.sp + 1600 * dt);
        const d = Math.sqrt(d2) || 1;
        k.x += (dx / d) * k.sp * dt; k.y += (dy / d) * k.sp * dt;
        k.img.setPosition(k.x, k.y);
      }
      if (d2 < (p.r + 12) ** 2) {
        k.dead = true; k.img.destroy();
        if (k.type === 'xp') this.pendingLevelUps += run.addXp(k.value * G.DEBUG.xp);
        else if (k.type === 'film') run.addFilms(k.value);
        else if (k.type === 'heal') { run.hp = Math.min(s.maxHp, run.hp + s.maxHp * 0.3); this.dmgNumber(p.x, p.y - 30, s.maxHp * 0.3, false, '#5cff8a', '+'); }
        else if (k.type === 'magnet') { for (const o of this.pickups) if (o.type === 'xp' || o.type === 'film') o.magnet = true; }
      }
    }
    if (this.pickups.some(k => k.dead)) this.pickups = this.pickups.filter(k => !k.dead);
  }

  // ------------------------------------------------------------------ 이펙트
  addBolt(x1, y1, x2, y2, color, width = 2) {
    const pts = [{ x: x1, y: y1 }];
    const n = 6, dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
    for (let i = 1; i < n; i++) { const o = G.rand(-1, 1) * Math.min(18, len * 0.12); pts.push({ x: x1 + dx * i / n + nx * o, y: y1 + dy * i / n + ny * o }); }
    pts.push({ x: x2, y: y2 });
    this.bolts.push({ pts, color, width, life: 0.18, max: 0.18 });
  }

  ringFx(x, y, r, color) { this.rings.push({ x, y, r, color, life: 0.35, max: 0.35 }); }

  strikeFx(e) {
    const p = this.p, a = Math.atan2(p.y - e.y, p.x - e.x);
    this.rings.push({ x: e.x + Math.cos(a) * e.r, y: e.y + Math.sin(a) * e.r, r: e.def.reach * 0.7, color: 0xff6040, life: 0.15, max: 0.15 });
  }

  dmgNumber(x, y, v, crit, color, prefix = '') {
    if (this.dmgTexts > 40 && !crit) return;
    this.dmgTexts++;
    // 일반 = 흰색, 치명타 = 노랑 + 크게
    const t = G.UI.text(this, x + G.rand(-8, 8), y, prefix + Math.round(v), crit ? 28 : 17, color || (crit ? '#f5e400' : '#ffffff'),
      { strokeThickness: crit ? 6 : 4 }).setOrigin(0.5).setDepth(50).setScale(crit ? 1.6 : 1);
    if (crit) this.tweens.add({ targets: t, scale: 1, duration: 120, ease: 'Back.easeOut' });
    this.tweens.add({ targets: t, y: y - (crit ? 36 : 26), alpha: 0, delay: crit ? 250 : 120, duration: crit ? 500 : 380, ease: 'Cubic.easeOut',
      onComplete: () => { t.destroy(); this.dmgTexts--; } });
  }

  drawFx(dt) {
    const lo = this.fxLow, hi = this.fxHigh;
    lo.clear(); hi.clear();
    // 예고 범위
    for (const a of this.attacks) {
      const k = 1 - Math.max(0, a.t) / a.total;
      if (a.shape === 'circle') {
        const warn = a.t <= G.CONFIG.DODGE.perfectWindow;
        lo.fillStyle(G.PAL.pink, 0.1).fillCircle(a.x, a.y, a.r);
        lo.fillStyle(G.PAL.pink, 0.28).fillCircle(a.x, a.y, a.r * k);
        lo.lineStyle(6, G.PAL.ink, 0.9).strokeCircle(a.x, a.y, a.r);
        lo.lineStyle(3, warn ? G.PAL.yellow : G.PAL.pink, 1).strokeCircle(a.x, a.y, a.r);
      } else if (a.shape === 'line') {
        const ang = Math.atan2(a.y2 - a.y, a.x2 - a.x), nx = -Math.sin(ang) * a.w / 2, ny = Math.cos(ang) * a.w / 2;
        const ex = a.x + (a.x2 - a.x) * k, ey = a.y + (a.y2 - a.y) * k;
        lo.fillStyle(G.PAL.pink, 0.12).fillPoints([{ x: a.x + nx, y: a.y + ny }, { x: a.x2 + nx, y: a.y2 + ny }, { x: a.x2 - nx, y: a.y2 - ny }, { x: a.x - nx, y: a.y - ny }], true);
        lo.fillStyle(G.PAL.pink, 0.3).fillPoints([{ x: a.x + nx, y: a.y + ny }, { x: ex + nx, y: ey + ny }, { x: ex - nx, y: ey - ny }, { x: a.x - nx, y: a.y - ny }], true);
      } else if (a.shape === 'ring') {
        lo.lineStyle(4, G.PAL.pink, 0.4 + k * 0.5).strokeCircle(a.x, a.y, a.r * (1.4 - k * 0.4));
      }
    }
    // 돌진형 적 예고선
    for (const e of this.enemies) {
      if (e.def.ai === 'charger' && e.state === 'windup') {
        const L = e.def.dashSpeed * e.def.dashTime;
        lo.lineStyle(e.r * 1.6, G.PAL.pink, 0.16).lineBetween(e.x, e.y, e.x + e.dirX * L, e.y + e.dirY * L);
      }
    }
    // 번개
    this.bolts = this.bolts.filter(b => (b.life -= dt) > 0);
    for (const b of this.bolts) {
      const a = b.life / b.max;
      hi.lineStyle(b.width + 8, b.color, 0.18 * a).strokePoints(b.pts);
      hi.lineStyle(b.width + 3, b.color, 0.6 * a).strokePoints(b.pts);
      hi.lineStyle(b.width, 0xffffff, a).strokePoints(b.pts);
    }
    // 링
    this.rings = this.rings.filter(r => (r.life -= dt) > 0);
    for (const r of this.rings) {
      const k = 1 - r.life / r.max;
      const rr = r.r * (0.3 + 0.7 * Math.sqrt(k));
      lo.lineStyle(10 * (1 - k) + 3, G.PAL.ink, 0.5 * (1 - k)).strokeCircle(r.x, r.y, rr);
      hi.lineStyle(6 * (1 - k) + 1, r.color, 1 - k).strokeCircle(r.x, r.y, rr);
      hi.lineStyle(2, 0xffffff, 0.8 * (1 - k)).strokeCircle(r.x, r.y, rr * 0.96);
      hi.fillStyle(r.color, 0.12 * (1 - k)).fillCircle(r.x, r.y, r.r * (0.3 + 0.7 * Math.sqrt(k)));
    }
    // 엘리트 HP · 브레이크 게이지
    this.uiG.clear();
    G.FX.drawEliteBars(this, this.uiG, dt);
    // 회피 쿨타임 링(플레이어 발밑)
    const p = this.p;
    if (p.dodgeCd > 0 && !this.ended) {
      lo.lineStyle(3, G.PAL.cyan, 0.6).beginPath().arc(p.x, p.y + 16, 22, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - p.dodgeCd / this.stats.dodgeCd)).strokePath();
    }
  }

  // ------------------------------------------------------------------ 오버레이 / 종료

  openLevelUp() {
    this.pendingLevelUps--;
    this.overlayOpen = true; G.uiBlocked = true;
    this.scene.pause();
    this.scene.launch('LevelUp');
  }

  openGacha() {
    if (this.overlayOpen || this.ended || !this.scene.isActive() || this.clock < (this.reopenLock || 0)) return;
    this.overlayOpen = true; G.uiBlocked = true;
    this.scene.pause();
    this.scene.launch('Gacha');
  }

  endRun(victory) {
    if (this.ended) return;
    this.ended = true;
    const run = this.run;
    if (!victory) {
      // 사망: 뒤로 넘어지며 눈이 @@ (4프레임)
      const img = this.playerImg;
      if (this.anims.exists(this.playerSkin + '_death')) img.play(this.playerSkin + '_death');
      img.setAlpha(1);
      if (this.auraFx) this.auraFx.stop();
      this.tweens.add({ targets: img, alpha: 0.35, delay: 900, duration: 400 });
      this.hud().announce('신호 두절…', '#ff5050', 44);
    }
    this.time.delayedCall(victory ? 600 : 1400, () => {
      this.scene.stop('HUD');
      this.scene.start('Result', {
        victory, time: run.time, kills: run.kills, level: run.level,
        pulls: run.pulls.char + run.pulls.weng, pullsChar: run.pulls.char, pullsWeng: run.pulls.weng,
        cinema: run.cinema, refine: run.wengine ? run.wengine.refine : 0, perfects: run.perfects,
        charId: run.char.id, films: run.filmsEarned,
      });
    });
  }
}
