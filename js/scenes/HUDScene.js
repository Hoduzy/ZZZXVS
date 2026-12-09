// ===================================================================
// HUD: 체력/경험치/시간/필름, 가챠 버튼, 디스크 슬롯, 가상 조이스틱 + 회피 버튼
// 게임 씬과 병렬로 실행(게임이 멈춰도 HUD는 계속 그려짐)
// ===================================================================
class HUDScene extends Phaser.Scene {
  constructor() { super('HUD'); }

  create() {
    this.gs = this.scene.get('Game');
    this.isTouch = this.sys.game.device.input.touch;
    this.g = this.add.graphics();
    const T = (s, c, o) => G.UI.text(this, 0, 0, '', s, c, o);

    this.tLevel = T(16, '#9ff3ff');
    this.tHp = T(14, '#ffffff').setOrigin(0.5);
    this.tTime = T(30, '#ffffff').setOrigin(0.5, 0);
    this.tNext = T(13, '#aab3d6').setOrigin(0.5, 0);
    this.tFilm = T(20, '#ffc040').setOrigin(1, 0.5);
    this.filmIcon = this.add.image(0, 0, 'pickup_film').setScale(1.2);
    this.tKills = T(14, '#ffb0b0').setOrigin(1, 0);
    this.tInfo = T(13, '#cfd6ff').setOrigin(0, 1);
    this.tSets = T(12, '#cfd6ff');
    this.tBoss = T(16, '#ff8080').setOrigin(0.5);

    // 가챠 버튼
    this.gachaBtn = G.UI.button(this, 0, 0, 132, 46, '🎞 가챠 [G]', () => this.gs.openGacha(), { color: 0x3a2200, border: 0xffa020, hover: 0x5a3a08, size: 17 });
    this.tPity = T(12, '#ffd890').setOrigin(0.5, 0);

    // 회피 버튼
    this.dodgeR = 46;
    this.dodgeBtn = this.add.circle(0, 0, this.dodgeR, 0x14324a, 0.75).setStrokeStyle(3, 0x39d0ff);
    this.dodgeBtn.setInteractive();
    this.dodgeBtn.on('pointerdown', () => { if (!G.uiBlocked) { G.Input.dodgeQueued = true; this.dodgeBtn.setScale(0.9); } });
    this.dodgeBtn.on('pointerup', () => this.dodgeBtn.setScale(1));
    this.dodgeBtn.on('pointerout', () => this.dodgeBtn.setScale(1));
    this.tDodge = T(16, '#ffffff', { align: 'center' }).setOrigin(0.5).setText(this.isTouch ? '회피' : '회피\n[Space]');

    // 조이스틱
    this.joy = { id: -1, bx: 0, by: 0, kx: 0, ky: 0, R: 60 };
    this.input.on('pointerdown', (ptr, over) => {
      if (G.uiBlocked || over.length || this.joy.id !== -1) return;
      if (ptr.x > this.scale.width * 0.65 && this.isTouch) return; // 오른쪽은 버튼 영역
      this.joy.id = ptr.id; this.joy.bx = ptr.x; this.joy.by = ptr.y; this.joy.kx = ptr.x; this.joy.ky = ptr.y;
    });
    this.input.on('pointermove', (ptr) => {
      const j = this.joy; if (ptr.id !== j.id) return;
      let dx = ptr.x - j.bx, dy = ptr.y - j.by; const d = Math.hypot(dx, dy);
      if (d > j.R) { dx = dx / d * j.R; dy = dy / d * j.R; }
      j.kx = j.bx + dx; j.ky = j.by + dy;
      G.Input.jx = dx / j.R; G.Input.jy = dy / j.R;
      if (Math.hypot(G.Input.jx, G.Input.jy) < 0.15) G.Input.jx = G.Input.jy = 0;
    });
    const end = (ptr) => { if (ptr.id === this.joy.id) { this.joy.id = -1; G.Input.jx = G.Input.jy = 0; } };
    this.input.on('pointerup', end);
    this.input.on('pointerupoutside', end);

    this.annTexts = [];
    this.layout();
    this.scale.on('resize', this.layout, this);
    this.events.once('shutdown', () => this.scale.off('resize', this.layout, this));
  }

  layout() {
    const w = this.scale.width, h = this.scale.height;
    this.tLevel.setPosition(12, 14);
    this.tTime.setPosition(w / 2, 12);
    this.tNext.setPosition(w / 2, 46);
    this.filmIcon.setPosition(w - 24, 26);
    this.tFilm.setPosition(w - 40, 26);
    this.tKills.setPosition(w - 12, 42);
    this.gachaBtn.setPosition(w - 78, 92);
    this.tPity.setPosition(w - 78, 118);
    this.dodgeBtn.setPosition(w - 70, h - 80);
    this.tDodge.setPosition(w - 70, h - 80);
    this.dodgeBtn.setVisible(true);
    this.tBoss.setPosition(w / 2, 82);
    this.discX = 12; this.discY = h - 66;
    this.tInfo.setWordWrapWidth(Math.max(160, w - 170), true);
  }

  announce(text, color = '#ffffff', size = 30) {
    const w = this.scale.width, h = this.scale.height;
    const t = G.UI.text(this, w / 2, h * 0.3, text, size, color, { align: 'center' }).setOrigin(0.5).setAlpha(0).setScale(0.7);
    this.tweens.add({ targets: t, alpha: 1, scale: 1, duration: 220, ease: 'Back.easeOut' });
    this.tweens.add({ targets: t, alpha: 0, y: t.y - 30, delay: 1600, duration: 500, onComplete: () => t.destroy() });
  }

  update() {
    const gs = this.gs, run = G.run;
    if (!run || !gs.p) return;
    const w = this.scale.width, h = this.scale.height, g = this.g, s = run.stats;
    g.clear();

    // 경험치 바 (맨 위)
    g.fillStyle(0x0a0c18, 0.9).fillRect(0, 0, w, 8);
    g.fillStyle(0x4aa3ff, 1).fillRect(0, 0, w * Math.min(1, run.xp / run.xpNext), 8);
    this.tLevel.setText(`Lv ${run.level}`);

    // 체력 바
    const bw = Math.min(240, w * 0.36), bx = 12, by = 38;
    g.fillStyle(0x05060c, 0.9).fillRoundedRect(bx - 2, by - 2, bw + 4, 20, 5);
    g.fillStyle(0x3a0c14, 1).fillRoundedRect(bx, by, bw, 16, 4);
    const hpr = Math.max(0, run.hp / s.maxHp);
    g.fillStyle(hpr > 0.5 ? 0x5cff8a : hpr > 0.25 ? 0xffc040 : 0xff4a4a, 1).fillRoundedRect(bx, by, Math.max(4, bw * hpr), 16, 4);
    this.tHp.setPosition(bx + bw / 2, by + 8).setText(`${Math.ceil(Math.max(0, run.hp))} / ${s.maxHp}`);

    // 시간
    const C = G.CONFIG;
    this.tTime.setText(G.fmtTime(run.time)).setColor(run.time >= C.BOSS_TIME ? '#ff6060' : '#ffffff');
    const nextE = C.ELITE_TIMES.find(t => t > run.time);
    this.tNext.setText(nextE ? `엘리트까지 ${G.fmtTime(nextE - run.time)}` : run.time < C.BOSS_TIME ? `보스까지 ${G.fmtTime(C.BOSS_TIME - run.time)}` : '보스를 처치하라!');

    // 필름 / 처치
    this.tFilm.setText(`${run.films}`);
    this.tKills.setText(`처치 ${run.kills}`);
    this.tPity.setText(`천장  캐릭 ${run.pity.char}/30 · W ${run.pity.weng}/30`);
    const canPull = run.films >= C.GACHA.cost;
    this.gachaBtn.bg.setStrokeStyle(2, canPull ? (Math.floor(gs.clock * 3) % 2 ? 0xffe080 : 0xffa020) : 0x6a4a10);

    // 정보: 영화/승급/스킬
    const lv = run.allAbilities.map(a => `${a.name} ${run.levels[a.id] ? 'Lv' + run.levels[a.id] : '—'}`).join('  ');
    const weng = run.wengine ? `W엔진 R${run.wengine.refine}${run.wStacks ? ` (전하 ${run.wStacks})` : ''}` : 'W엔진 없음';
    this.tInfo.setText(`영화 ${run.cinema}/6 · ${weng}\n${lv}`).setPosition(12, this.discY - 4);

    // 디스크 슬롯 6개
    const counts = G.Discs.setCounts(run);
    for (let i = 0; i < 6; i++) {
      const d = run.discs[i], x = this.discX + 14 + i * 32, y = this.discY + 14;
      if (d) G.UI.drawDisc(g, x, y, 12, G.Data.discSets[d.set].color, C.RANK[d.rank].color);
      else { g.lineStyle(2, 0x3a4060, 1).strokeCircle(x, y, 12); }
    }
    const setTxt = Object.keys(counts).filter(k => counts[k] >= 2).map(k => `${G.Data.discSets[k].short} ${counts[k] >= 4 ? 4 : 2}세트`).join(' · ');
    this.tSets.setText(setTxt || '디스크 세트 효과 없음').setPosition(this.discX, this.discY + 32);

    // 시간제 버프 표시
    if (gs.slowT > 0) { g.lineStyle(4, 0xfff36b, 0.6).strokeRect(2, 2, w - 4, h - 4); }

    // 보스 체력
    const boss = gs.boss;
    if (boss && boss.alive) {
      const bbw = Math.min(520, w * 0.7), bbx = (w - bbw) / 2, bby = 96;
      g.fillStyle(0x05060c, 0.9).fillRect(bbx - 2, bby - 2, bbw + 4, 16);
      g.fillStyle(0xff3b3b, 1).fillRect(bbx, bby, bbw * Math.max(0, boss.hp / boss.maxHp), 12);
      this.tBoss.setVisible(true).setText(boss.def.name).setPosition(w / 2, bby - 12);
    } else this.tBoss.setVisible(false);

    // 회피 버튼 쿨타임
    const p = gs.p, dx = this.dodgeBtn.x, dy = this.dodgeBtn.y;
    if (p.dodgeCd > 0) {
      g.fillStyle(0x000000, 0.45).slice(dx, dy, this.dodgeR, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (p.dodgeCd / s.dodgeCd), false).fillPath();
    }

    // 조이스틱
    const j = this.joy;
    if (j.id !== -1) {
      g.fillStyle(0xffffff, 0.08).fillCircle(j.bx, j.by, j.R);
      g.lineStyle(2, 0x39d0ff, 0.5).strokeCircle(j.bx, j.by, j.R);
      g.fillStyle(0x39d0ff, 0.6).fillCircle(j.kx, j.ky, 24);
    }
  }
}
