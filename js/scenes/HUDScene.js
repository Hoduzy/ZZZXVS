// ===================================================================
// HUD: 체력/경험치/시간/필름, 가챠 버튼, 디스크 슬롯, 가상 조이스틱 + 회피 버튼
// 게임 씬과 병렬로 실행(게임이 멈춰도 HUD는 계속 그려짐)
// ===================================================================
class HUDScene extends Phaser.Scene {
  constructor() { super('HUD'); }

  create() {
    this.gs = this.scene.get('Game');
    this.isTouch = this.sys.game.device.input.touch;
    this.vignette = this.add.image(0, 0, 'vignette').setOrigin(0).setDepth(-10);
    this.g = this.add.graphics();
    // 체력바 왼쪽 SD 초상화 (무표정 / 피격 >< / 레벨업 미소)
    this.face = this.add.image(0, 0, G.PixelArt.faceKey(G.run.char.sprite, 'normal', G.run.cinema)).setOrigin(0.5, 1);
    this.faceState = ''; this.happyT = 0; this.lastLevel = G.run.level;
    const T = (s, c, o) => G.UI.text(this, 0, 0, '', s, c, o);

    this.tLevel = T(20, '#05050a', { stroke: '#05050a', strokeThickness: 0 }).setOrigin(0.5);
    this.tHp = T(16, '#ffffff').setOrigin(1, 0.5);
    this.tTime = T(44, '#ffffff', { strokeThickness: 7 }).setOrigin(0.5, 0);
    this.tNext = T(14, G.PAL.css.dim).setOrigin(0.5, 0);
    this.tFilm = T(28, G.PAL.css.yellow).setOrigin(1, 0.5);
    this.filmIcon = this.add.image(0, 0, 'pickup_film').setScale(1.4);
    this.tKills = T(16, G.PAL.css.pink).setOrigin(1, 0);
    this.tInfo = T(14, '#d8dcf5').setOrigin(0, 1);
    this.tSets = T(14, G.PAL.css.cyan);
    this.tBoss = T(22, '#ffffff').setOrigin(0, 1);
    this.tBossTag = T(16, '#05050a', { strokeThickness: 0 }).setOrigin(0.5).setText('BOSS');

    // 가챠 버튼
    this.gachaBtn = G.UI.button(this, 0, 0, 136, 44, '가챠  [G]', () => this.gs.openGacha(), { border: G.PAL.yellow, size: 20 });
    this.tPity = T(13, '#ffe98a').setOrigin(0.5, 0);

    // 회피 버튼
    this.dodgeR = 46;
    this.dodgeBtn = this.add.circle(0, 0, this.dodgeR, 0x000000, 0.001);
    this.dodgeBtn.setInteractive();
    this.dodgeBtn.on('pointerdown', () => { if (!G.uiBlocked) { G.Input.dodgeQueued = true; this.dodgePress = 0.12; } });
    this.tDodge = T(this.isTouch ? 18 : 15, '#ffffff', { align: 'center' }).setOrigin(0.5).setText(this.isTouch ? '회피' : '회피\nSPACE');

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

    this.dodgePress = 0;
    this.bossIntroDone = false;
    this.layout();
    this.scale.on('resize', this.layout, this);
    this.events.once('shutdown', () => this.scale.off('resize', this.layout, this));
  }

  layout() {
    const w = this.scale.width, h = this.scale.height;
    this.vignette.setDisplaySize(w, h);
    this.hpW = Math.min(260, w * 0.38);
    // 좁은 화면: 시간은 체력바 아래 줄로
    const narrow = w < 640;
    this.hpW = narrow ? Math.max(110, w - 290) : this.hpW;
    this.tTime.setPosition(narrow ? 150 : w / 2, narrow ? 58 : 18).setFontSize(narrow ? 34 : 44);
    this.tNext.setPosition(narrow ? 150 : w / 2, narrow ? 94 : 64);
    this.filmIcon.setPosition(w - 26, 38);
    this.tFilm.setPosition(w - 46, 38);
    this.tKills.setPosition(w - 16, 56);
    this.gachaBtn.setPosition(w - 88, 104);
    this.tPity.setPosition(w - 88, 130);
    this.dodgeBtn.setPosition(w - 74, h - 84);
    this.tDodge.setPosition(w - 74, h - 84);
    this.discX = 14; this.discY = h - 66;
    this.tInfo.setWordWrapWidth(Math.max(160, w - 180), true);
  }

  // 화면 중앙 알림: 기울어진 검은 띠 + 글자
  announce(text, color = '#ffffff', size = 30) {
    const w = this.scale.width, h = this.scale.height, y = h * 0.3;
    const c = this.add.container(w / 2, y).setDepth(50);
    const t = G.UI.text(this, 0, 0, text, size, color, { align: 'center', strokeThickness: Math.round(size / 4) }).setOrigin(0.5);
    const bw = t.width + 80, bh = t.height + 14;
    const g = this.add.graphics();
    g.fillStyle(G.PAL.ink, 0.85).fillPoints(G.Art.para(-bw / 2, -bh / 2, bw, bh, 18), true);
    g.lineStyle(3, Phaser.Display.Color.HexStringToColor(color).color, 1).lineBetween(-bw / 2 + 18, -bh / 2, bw / 2 + 18, -bh / 2).lineBetween(-bw / 2, bh / 2, bw / 2, bh / 2);
    c.add([g, G.Art.dotTile(this, -bw / 2 + 18, -bh / 2, bw - 18, bh, Phaser.Display.Color.HexStringToColor(color).color, 0.18, 7, 1.4), t]);
    c.setScale(1.6, 0.2).setAlpha(0);
    this.tweens.add({ targets: c, scaleX: 1, scaleY: 1, alpha: 1, duration: 200, ease: 'Back.easeOut' });
    this.tweens.add({ targets: c, alpha: 0, x: w / 2 + 40, delay: 1500, duration: 350, onComplete: () => c.destroy() });
  }

  // 보스 등장: 화면 위아래 검은 띠 연출
  bossIntro(boss) {
    const w = this.scale.width, h = this.scale.height, bh = Math.max(60, h * 0.13);
    const top = this.add.rectangle(0, -bh, w, bh, 0x05050a, 1).setOrigin(0).setDepth(100);
    const bot = this.add.rectangle(0, h, w, bh, 0x05050a, 1).setOrigin(0).setDepth(100);
    const lineT = this.add.rectangle(0, -4, w, 4, G.PAL.pink, 1).setOrigin(0).setDepth(100);
    const lineB = this.add.rectangle(0, h, w, 4, G.PAL.pink, 1).setOrigin(0).setDepth(100);
    const tag = G.UI.text(this, 40, h - bh / 2, 'WARNING · BOSS', Math.min(22, bh * 0.3), G.PAL.css.pink).setOrigin(0, 1).setDepth(101).setAlpha(0);
    const name = G.UI.text(this, 40, h - bh / 2 + 4, boss.def.name.replace('보스: ', ''), Math.min(40, bh * 0.5), '#ffffff', { strokeThickness: 6 }).setOrigin(0, 0).setDepth(101).setAlpha(0);
    const all = [top, bot, lineT, lineB, tag, name];
    this.tweens.add({ targets: top, y: 0, duration: 350, ease: 'Cubic.easeOut' });
    this.tweens.add({ targets: lineT, y: bh, duration: 350, ease: 'Cubic.easeOut' });
    this.tweens.add({ targets: bot, y: h - bh, duration: 350, ease: 'Cubic.easeOut' });
    this.tweens.add({ targets: lineB, y: h - bh - 4, duration: 350, ease: 'Cubic.easeOut' });
    this.tweens.add({ targets: [tag, name], alpha: 1, x: 24, delay: 300, duration: 300 });
    this.time.delayedCall(2600, () => {
      this.tweens.add({ targets: [top, lineT], y: '-=' + (bh + 6), duration: 400, ease: 'Cubic.easeIn' });
      this.tweens.add({ targets: [bot, lineB], y: '+=' + (bh + 6), duration: 400, ease: 'Cubic.easeIn' });
      this.tweens.add({ targets: [tag, name], alpha: 0, duration: 250 });
      this.time.delayedCall(450, () => all.forEach(o => o.destroy()));
    });
  }

  drawFace(g, dt) {
    const gs = this.gs, run = G.run, P = G.PAL;
    if (run.level > this.lastLevel) { this.lastLevel = run.level; this.happyT = 1.8; }
    this.happyT = Math.max(0, this.happyT - dt);
    const hurt = gs.p.hurtT > 0 || run.hp <= 0;
    const expr = hurt ? 'hurt' : this.happyT > 0 ? 'happy' : 'normal';
    const key = G.PixelArt.faceKey(run.char.sprite, expr, run.cinema);
    if (key !== this.faceState && this.textures.exists(key)) { this.faceState = key; this.face.setTexture(key); }
    const x = 12, y = 18, s = 68;
    const col = hurt ? P.pink : this.happyT > 0 ? P.yellow : P.cyan;
    g.fillStyle(P.ink, 1).fillPoints(G.Art.para(x + 3, y + 4, s, s, 10), true);
    g.fillStyle(P.ink, 1).fillPoints(G.Art.para(x - 3, y - 3, s + 6, s + 6, 10), true);
    g.fillStyle(hurt ? 0x3a0c24 : P.bg1, 1).fillPoints(G.Art.para(x, y, s, s, 10), true);
    g.fillStyle(col, 0.25).fillPoints(G.Art.para(x, y + s * 0.55, s, s * 0.45, 10 * 0.45), true);
    g.lineStyle(3, col, 1).strokePoints(G.Art.para(x, y, s, s, 10), true, true);
    const shake = hurt && run.hp > 0 ? Math.sin(gs.clock * 60) * 2 : 0;
    this.face.setPosition(x + s / 2 + 3 + shake, y + s - 1);
  }

  update(time, delta) {
    const gs = this.gs, run = G.run;
    if (!run || !gs.p) return;
    const w = this.scale.width, h = this.scale.height, g = this.g, s = run.stats, P = G.PAL, C = G.CONFIG;
    g.clear();

    // 경험치 바 (맨 위, 평행사변형)
    G.Art.bar(g, 16, 8, w - 40, 8, run.xp / run.xpNext, P.yellow, { skew: 8, outline: 2, back: 0x1b1f33 });

    // SD 초상화 (기울어진 액자)
    this.drawFace(g, delta / 1000);

    // 레벨 배지 + 체력 바
    const lx = 90, ly = 26;
    g.fillStyle(P.ink, 1).fillPoints(G.Art.para(lx - 3, ly - 3, 62, 34, 10), true);
    g.fillStyle(P.yellow, 1).fillPoints(G.Art.para(lx, ly, 56, 28, 8), true);
    this.tLevel.setPosition(lx + 32, ly + 15).setText(`LV ${run.level}`);
    const hpr = Math.max(0, run.hp / s.maxHp);
    const low = hpr <= 0.3;
    const hpCol = low ? (Math.floor(gs.clock * 6) % 2 ? P.pink : 0xff7ab0) : P.yellow;
    G.Art.bar(g, lx + 78, ly + 4, this.hpW, 20, hpr, hpCol, { skew: 10, outline: 3, ticks: 10 });
    this.tHp.setPosition(lx + 78 + this.hpW - 6, ly + 15).setText(`${Math.ceil(Math.max(0, run.hp))} / ${s.maxHp}`);

    // 시간
    this.tTime.setText(G.fmtTime(run.time)).setColor(run.time >= C.BOSS_TIME ? P.css.pink : '#ffffff');
    const nextE = C.ELITE_TIMES.find(t => t > run.time);
    this.tNext.setText(nextE ? `ELITE  ${G.fmtTime(nextE - run.time)}` : run.time < C.BOSS_TIME ? `BOSS  ${G.fmtTime(C.BOSS_TIME - run.time)}` : '보스를 처치하라!');

    // 필름 / 처치
    this.tFilm.setText(`${run.films}`);
    this.tKills.setText(`KILL ${run.kills}`);
    this.tPity.setText(`천장  캐릭 ${run.pity.char}/30 · W ${run.pity.weng}/30`);
    this.gachaBtn.setHighlight(run.films >= C.GACHA.cost && Math.floor(gs.clock * 2.5) % 2 === 0);

    // 정보: 영화/승급/스킬
    const lv = run.allAbilities.map(a => `${a.name} ${run.levels[a.id] ? 'Lv' + run.levels[a.id] : '-'}`).join('  ');
    const weng = run.wengine ? `W엔진 R${run.wengine.refine}${run.wStacks ? ` · 전하 ${run.wStacks}` : ''}` : 'W엔진 없음';
    this.tInfo.setText(`영화 ${run.cinema}/6 · ${weng}\n${lv}`).setPosition(this.discX, this.discY - 18);

    // 디스크 슬롯 6개
    const counts = G.Discs.setCounts(run);
    for (let i = 0; i < 6; i++) {
      const d = run.discs[i], x = this.discX + 14 + i * 32, y = this.discY;
      if (d) G.Art.disc(g, x, y, 12, d.set, d.rank);
      else { g.fillStyle(P.ink, 0.7).fillCircle(x, y, 13); g.lineStyle(2, 0x3a3e58, 1).strokeCircle(x, y, 11); }
    }
    const setTxt = Object.keys(counts).filter(k => counts[k] >= 2).map(k => `${G.Data.discSets[k].short} ${counts[k] >= 4 ? 4 : 2}세트`).join(' · ');
    this.tSets.setText(setTxt || '세트 효과 없음').setPosition(this.discX, this.discY + 18);

    // 극한 회피 슬로우: 노랑 테두리
    if (gs.slowT > 0) {
      g.lineStyle(10, P.ink, 0.6).strokeRect(0, 0, w, h);
      g.lineStyle(4, P.yellow, 0.8).strokeRect(4, 4, w - 8, h - 8);
    }

    // 보스 체력바 (화면 위쪽, 크게)
    const boss = gs.boss;
    if (boss && boss.alive) {
      if (!this.bossIntroDone) { this.bossIntroDone = true; this.bossIntro(boss); }
      const bbw = Math.min(680, w * 0.82), bbx = (w - bbw) / 2, bby = 112;
      G.Art.bar(g, bbx, bby, bbw, 18, boss.hp / boss.maxHp, P.pink, { skew: 12, outline: 3, ticks: 20 });
      g.fillStyle(P.ink, 1).fillPoints(G.Art.para(bbx - 3, bby - 27, 60, 24, 6), true);
      g.fillStyle(P.pink, 1).fillPoints(G.Art.para(bbx, bby - 25, 54, 20, 5), true);
      this.tBossTag.setVisible(true).setPosition(bbx + 30, bby - 15);
      this.tBoss.setVisible(true).setText(boss.def.name.replace('보스: ', '')).setPosition(bbx + 66, bby - 4);
    } else { this.tBoss.setVisible(false); this.tBossTag.setVisible(false); }

    // 회피 버튼
    const p = gs.p, dx = this.dodgeBtn.x, dy = this.dodgeBtn.y;
    this.dodgePress = Math.max(0, this.dodgePress - delta / 1000);
    const R = this.dodgeR * (this.dodgePress > 0 ? 0.9 : 1), ready = p.dodgeCd <= 0;
    g.fillStyle(P.ink, 0.9).fillCircle(dx + 3, dy + 4, R + 4);
    g.fillStyle(P.ink, 1).fillCircle(dx, dy, R + 4);
    g.fillStyle(ready ? 0x10303a : P.bg1, 0.95).fillCircle(dx, dy, R);
    g.lineStyle(2, P.cyan, ready ? 0.35 : 0.12).strokeCircle(dx, dy, R * 0.55);
    g.lineStyle(4, ready ? P.cyan : 0x3a5560, 1).strokeCircle(dx, dy, R - 2);
    if (!ready) g.fillStyle(P.ink, 0.55).slice(dx, dy, R - 4, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (p.dodgeCd / s.dodgeCd), false).fillPath();
    this.tDodge.setScale(this.dodgePress > 0 ? 0.9 : 1).setAlpha(ready ? 1 : 0.55);

    // 조이스틱
    const j = this.joy;
    if (j.id !== -1) {
      g.fillStyle(P.ink, 0.35).fillCircle(j.bx, j.by, j.R + 4);
      g.lineStyle(5, P.ink, 0.9).strokeCircle(j.bx, j.by, j.R);
      g.lineStyle(2, P.cyan, 0.8).strokeCircle(j.bx, j.by, j.R);
      g.fillStyle(P.ink, 1).fillCircle(j.kx, j.ky, 27);
      g.fillStyle(P.yellow, 1).fillCircle(j.kx, j.ky, 23);
      g.fillStyle(0xffffff, 0.5).fillCircle(j.kx - 7, j.ky - 7, 7);
    }
  }
}
