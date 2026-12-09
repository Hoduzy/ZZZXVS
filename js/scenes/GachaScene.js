// ===================================================================
// 런 안 가챠 화면. 열려 있는 동안 게임 씬은 일시정지(시간 정지).
// ===================================================================
class GachaScene extends Phaser.Scene {
  constructor() { super('Gacha'); }

  create() {
    const w = this.scale.width, h = this.scale.height;
    this.banner = this.banner || 'char';
    this.busy = false;
    this.add.rectangle(-60, -60, w + 120, h + 120, 0x05050a, 0.93).setOrigin(0).setInteractive();
    // 배경: 사선 띠 + 하프톤
    const deco = this.add.graphics();
    for (let i = -h; i < w; i += 64) deco.fillStyle(G.PAL.pink, 0.04).fillPoints([{ x: i, y: 0 }, { x: i + 22, y: 0 }, { x: i + 22 + h, y: h }, { x: i + h, y: h }], true);
    G.Art.dotTile(this, 0, h * 0.55, w, h * 0.45, G.PAL.yellow, 0.06, 12, 2);
    this.root = this.add.container(0, 0);
    this.buildMain();
    this.input.keyboard.on('keydown-ESC', () => { if (!this.busy && this.mode === 'main') this.close(); });
    this.input.keyboard.on('keydown-G', () => { if (!this.busy && this.mode === 'main') this.close(); });
    this.input.keyboard.on('keydown-ONE', () => { if (this.mode === 'main') this.doPull(1); });
    this.input.keyboard.on('keydown-TWO', () => { if (this.mode === 'main') this.doPull(10); });
  }

  clearRoot() { this.root.removeAll(true); }

  bannerInfo() {
    const run = G.run, ch = run.char;
    if (this.banner === 'char') {
      const next = run.cinema < 6 ? ch.cinema[run.cinema] : null;
      return {
        name: `캐릭터 픽업 · ${ch.name}`, color: G.PAL.cyan, css: G.PAL.css.cyan,
        status: `현재 영화 단계  ${run.cinema} / 6`,
        reward: next ? `S 획득 시 → 영화 ${run.cinema + 1}단계「${next.name}」\n${next.desc}` : `최대 단계 달성! S 획득 시 필름 ${G.CONFIG.GACHA.refundS} 환급`,
      };
    }
    const w = G.Data.wengines[ch.wengine], r = run.wengine ? run.wengine.refine : 0;
    return {
      name: `W엔진 픽업 · ${w.name}`, color: G.PAL.pink, css: G.PAL.css.pink,
      status: r ? `장착 중 · 승급 ${r} / 5` : '미보유',
      reward: r === 0 ? `S 획득 시 → ${w.name} 장착 (${w.baseText})\n[${w.passiveName}] ${w.passiveText(1)}`
        : r < 5 ? `S 획득 시 → 승급 ${r + 1}단계\n[${w.passiveName}] ${w.passiveText(r + 1)}`
        : `최대 승급 달성! S 획득 시 필름 ${G.CONFIG.GACHA.refundS} 환급`,
    };
  }

  buildMain() {
    this.mode = 'main';
    this.clearRoot();
    const run = G.run, w = this.scale.width, h = this.scale.height, C = G.CONFIG.GACHA, R = this.root;
    const pw = Math.min(660, w - 24), cx = w / 2;
    const small = h < 560, narrow = w < 560;

    R.add(G.UI.text(this, cx, narrow ? 70 : small ? 22 : 34, '신호 탐색 · 런 가챠', small || narrow ? 22 : 30, '#f5e400').setOrigin(0.5));
    R.add(G.UI.text(this, cx, narrow ? 96 : small ? 46 : 64, '⏸ 가챠 화면이 열려 있는 동안 시간이 멈춥니다', 12, '#8a90b8').setOrigin(0.5));
    const filmIcon = this.add.image(w - 28, 26, 'pickup_film').setScale(1.3);
    R.add(filmIcon);
    R.add(G.UI.text(this, w - 46, 26, `${run.films}`, 22, '#f5e400').setOrigin(1, 0.5));
    R.add(G.UI.button(this, 60, 26, 100, 38, '✕ 닫기', () => this.close(), { size: 15, color: 0x2a1020, border: 0xff2e88 }));

    // 배너 탭
    const tabY = narrow ? 134 : small ? 84 : 108, tw = Math.min(200, (pw - 12) / 2);
    [['char', '캐릭터 픽업'], ['weng', 'W엔진 픽업']].forEach(([id, label], i) => {
      const sel = this.banner === id;
      const b = G.UI.button(this, cx + (i ? 1 : -1) * (tw / 2 + 6), tabY, tw, 40, label, () => { if (this.banner !== id) { this.banner = id; this.buildMain(); } },
        { size: 18, fill: sel ? 0x3a3610 : 0x161a2b, border: sel ? 0xf5e400 : 0x3a4466 });
      R.add(b);
    });

    // 배너 패널
    const info = this.bannerInfo();
    const py = tabY + 30, ph = Math.max(220, Math.min(290, h - py - 110));
    const panel = this.add.graphics();
    const pp = G.Art.para(cx - pw / 2 - 8, py, pw, ph, 16);
    panel.fillStyle(G.PAL.ink, 1).fillPoints(pp.map(q => ({ x: q.x + 7, y: q.y + 7 })), true);
    panel.fillStyle(G.PAL.ink, 1).fillPoints(G.Art.para(cx - pw / 2 - 12, py - 4, pw + 8, ph + 8, 16), true);
    panel.fillStyle(G.PAL.bg1, 1).fillPoints(pp, true);
    panel.lineStyle(4, info.color, 1).strokePoints(pp, true, true);
    panel.fillStyle(info.color, 1).fillPoints(G.Art.para(cx - pw / 2 - 2, py + 10, 8, ph - 20, 0), true);
    R.add(panel);
    R.add(G.Art.dotTile(this, cx - pw / 2 + 10, py + ph * 0.6, pw - 30, ph * 0.4 - 6, info.color, 0.1, 8, 1.6));
    const L = cx - pw / 2 + 24;
    // 캐릭터 픽업 배너: 노아 SD 일러스트 (브이 포즈)
    let textW = pw - 48;
    if (this.banner === 'char') {
      const k = Math.max(0.9, Math.min(1.75, (ph - 78) / 128, pw * 0.34 / 128));
      const ix = cx + pw / 2 - 22 - 64 * k, iy = py + ph - 76;
      const back = this.add.graphics();
      back.fillStyle(G.PAL.cyan, 0.12).fillPoints(G.Art.para(ix - 64 * k - 6, py + 8, 128 * k + 12, ph - 16, 16), true);
      R.add(back);
      R.add(G.UI.text(this, ix + 10, py + 6, run.char.nameEn || '', 64 * k, '#00e5ff', { strokeThickness: 0 }).setOrigin(0.5, 0).setAlpha(0.18).setRotation(-0.08));
      R.add(this.add.image(ix, iy, G.PixelArt.illustKey(run.char.sprite, run.cinema)).setOrigin(0.5, 1).setScale(k));
      textW = pw - 60 - 128 * k * 0.9;
    }
    R.add(G.UI.text(this, L, py + 12, info.name, small ? 19 : 22, info.css));
    R.add(G.UI.text(this, L, py + 44, info.status, 15, '#ffffff'));
    R.add(G.UI.text(this, L, py + 68, info.reward, 13, '#d8dcf5', { wordWrap: { width: textW, useAdvancedWrap: true }, lineSpacing: 3 }));

    // 천장 카운트
    const pity = run.pity[this.banner], sc = G.Gacha.sChance(pity);
    const barY = py + ph - 58, barW = pw - 48;
    R.add(G.UI.text(this, L, barY - 24, `천장 ${pity} / ${C.hardPity}  ·  다음 뽑기 S 확률 ${G.pct(sc, sc < 1 ? 0 : 0)}${pity + 1 > C.softPityStart ? '  ▲상승 중' : ''}`, 14, pity + 1 > C.softPityStart ? '#f5e400' : '#ffffff'));
    const g = this.add.graphics();
    g.fillStyle(0x05060c, 1).fillRect(L, barY, barW, 12);
    g.fillStyle(pity + 1 > C.softPityStart ? 0xf5e400 : 0x00e5ff, 1).fillRect(L, barY, barW * pity / C.hardPity, 12);
    g.lineStyle(2, 0xf5e400, 1).lineBetween(L + barW * C.softPityStart / C.hardPity, barY - 4, L + barW * C.softPityStart / C.hardPity, barY + 16);
    R.add(g);
    R.add(G.UI.text(this, L, barY + 18, `S 5% · A 25% · B 70%  |  20회부터 S 확률 상승 · 30회 S 확정 (배너별)`, 11, '#8a90b8', { wordWrap: { width: barW, useAdvancedWrap: true } }));

    // 뽑기 버튼
    const by = Math.min(h - 40, py + ph + 46);
    const bw = Math.min(200, (w - 36) / 2);
    const b1 = G.UI.button(this, cx - bw / 2 - 8, by, bw, 56, `1회 뽑기\nFILM ${C.cost}`, () => this.doPull(1), { size: 16, color: 0x14324a, border: 0x00e5ff });
    const b10 = G.UI.button(this, cx + bw / 2 + 8, by, bw, 56, `10회 뽑기\nFILM ${C.cost * 10}`, () => this.doPull(10), { size: 16, color: 0x4a3008, border: 0xf5e400, hover: 0x6a4810 });
    b1.setEnabled(G.Gacha.canPull(run, 1)); b10.setEnabled(G.Gacha.canPull(run, 10));
    R.add([b1, b10]);
    R.add(G.UI.text(this, cx, by + 38, `누적 뽑기  캐릭터 ${run.pulls.char}회 · W엔진 ${run.pulls.weng}회${narrow ? '' : '   (키보드 1 / 2, Esc 닫기)'}`, 12, '#8a90b8').setOrigin(0.5, 0));
  }

  doPull(n) {
    if (this.busy) return;
    const results = G.Gacha.pull(G.run, this.banner, n);
    if (!results) { this.cameras.main.shake(120, 0.004); return; }
    G.run.refreshStats();
    this.showResults(results);
  }

  // ------------------------------------------------------------------ 결과 연출
  showResults(results) {
    this.mode = 'result';
    this.busy = true; this.fast = false;
    this.clearRoot();
    const w = this.scale.width, h = this.scale.height, R = this.root, n = results.length;
    const cols = n === 1 ? 1 : 5, rows = Math.ceil(n / cols);
    const cw = n === 1 ? 150 : Math.max(58, Math.min(116, (w - 30) / 5 - 10));
    const chh = Math.min(cw * 1.45, (h - 170) / rows - 12);
    const gx = cw + 10, gy = chh + 12;
    const x0 = w / 2 - ((cols - 1) * gx) / 2, y0 = h / 2 - ((rows - 1) * gy) / 2 - 20;

    const hasS = results.some(r => r.rank === 'S');
    const title = G.UI.text(this, w / 2, 30, hasS ? '…강한 신호 감지!' : '신호 해독 중…', 24, hasS ? '#f5e400' : '#d8dcf5').setOrigin(0.5);
    R.add(title);
    const skip = this.add.rectangle(0, 0, w, h, 0, 0.001).setOrigin(0).setInteractive();
    skip.on('pointerup', () => { this.fast = true; });
    R.add(skip);

    const cards = results.map((res, i) => {
      const x = x0 + (i % cols) * gx, y = y0 + Math.floor(i / cols) * gy;
      const c = this.add.container(x, y);
      const back = this.add.rectangle(0, 0, cw, chh, G.PAL.bg1, 1).setStrokeStyle(4, G.PAL.ink);
      const mark = G.UI.text(this, 0, 0, 'P', Math.min(44, cw * 0.45), '#2c3150', { stroke: '#05050a', strokeThickness: 4 }).setOrigin(0.5);
      c.add([back, mark]); c.back = back; c.mark = mark; c.res = res; c.cw = cw; c.chh = chh;
      R.add(c);
      c.setScale(0); this.tweens.add({ targets: c, scale: 1, delay: i * 40, duration: 200, ease: 'Back.easeOut' });
      return c;
    });

    let i = 0;
    const next = () => {
      if (i >= cards.length) { this.finishResults(results, y0 + (rows - 1) * gy + chh / 2); return; }
      const c = cards[i++];
      if (c.res.rank === 'S' && !this.fast) {
        // S 예고: 금빛 맥동 후 뒤집기
        c.back.setStrokeStyle(5, G.PAL.yellow);
        this.tweens.add({ targets: c, scale: 1.15, yoyo: true, repeat: 1, duration: 160, onComplete: () => this.flip(c, next) });
        this.cameras.main.shake(300, 0.006);
      } else this.flip(c, next);
    };
    this.time.delayedCall(n * 40 + 300, next);
  }

  flip(c, done) {
    const res = c.res, rk = G.CONFIG.RANK[res.rank];
    const dur = this.fast ? 50 : (res.rank === 'S' ? 180 : 110);
    this.tweens.add({ targets: c, scaleX: 0, duration: dur, ease: 'Sine.easeIn', onComplete: () => {
      c.back.setFillStyle(res.rank === 'S' ? 0x3a3500 : res.rank === 'A' ? 0x3a0c24 : 0x062a33, 1).setStrokeStyle(4, rk.color);
      c.add(G.Art.dotTile(this, -c.cw / 2 + 4, 0, c.cw - 8, c.chh / 2 - 4, rk.color, 0.25, 6, 1.4));
      c.mark.destroy();
      const fs = Math.min(40, c.cw * 0.42);
      c.add(G.UI.text(this, 0, -c.chh / 2 + fs * 0.7, res.rank, fs, rk.css).setOrigin(0.5));
      c.add(G.UI.text(this, 0, -c.chh / 2 + fs * 1.45, res.title, Math.max(10, Math.min(14, c.cw / 8)), '#ffffff', { align: 'center', wordWrap: { width: c.cw - 8, useAdvancedWrap: true } }).setOrigin(0.5, 0));
      c.add(G.UI.text(this, 0, c.chh / 2 - 6, res.sub, Math.max(9, Math.min(12, c.cw / 9.5)), rk.css, { align: 'center', wordWrap: { width: c.cw - 8, useAdvancedWrap: true } }).setOrigin(0.5, 1));
      this.tweens.add({ targets: c, scaleX: 1, duration: dur, ease: 'Sine.easeOut' });
      if (res.rank === 'S') this.sBurst(c);
      else if (res.rank === 'A') this.cameras.main.shake(60, 0.002);
      // 캐릭터 배너 S: 노아 일러스트가 튀어나오며 "NOA" 도장
      if (res.rank === 'S' && this.banner === 'char' && !this.fast) this.time.delayedCall(450, () => this.noaPop(done));
      else this.time.delayedCall(this.fast ? 20 : (res.rank === 'S' ? 900 : 120), done);
    } });
  }

  // S 등급: 큰 화면 흔들림 + 섬광 + 빛줄기
  sBurst(c) {
    const cx = c.x, cy = c.y, color = G.CONFIG.RANK.S.color;
    this.cameras.main.shake(500, 0.022);
    this.cameras.main.flash(350, 255, 250, 150);
    for (let k = 0; k < 16; k++) {
      const r = this.add.rectangle(cx, cy, Math.max(this.scale.width, this.scale.height), 14, color, 0.4)
        .setOrigin(0, 0.5).setRotation((Math.PI * 2 * k) / 16).setBlendMode(Phaser.BlendModes.ADD);
      this.root.addAt(r, 1);
      this.tweens.add({ targets: r, rotation: r.rotation + 0.8, alpha: 0, duration: 1600, ease: 'Cubic.easeOut', onComplete: () => r.destroy() });
    }
    const glow = this.add.circle(cx, cy, 40, color, 0.8).setBlendMode(Phaser.BlendModes.ADD);
    this.root.addAt(glow, 1);
    this.tweens.add({ targets: glow, scale: 6, alpha: 0, duration: 800, onComplete: () => glow.destroy() });
    for (let k = 0; k < 24; k++) {
      const p = this.add.image(cx, cy, 'particle').setTint(color).setBlendMode(Phaser.BlendModes.ADD);
      this.root.add(p);
      const a = Math.random() * Math.PI * 2, d = G.rand(80, 220);
      this.tweens.add({ targets: p, x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d, alpha: 0, scale: 0.3, duration: G.rand(500, 900), onComplete: () => p.destroy() });
    }
    this.tweens.add({ targets: c, scale: { from: 1.3, to: 1 }, duration: 400, ease: 'Back.easeOut' });
  }

  noaPop(done) {
    const w = this.scale.width, h = this.scale.height, P = G.PAL, run = G.run;
    const layer = this.add.container(0, 0).setDepth(50);
    let finished = false;
    const finish = () => {
      if (finished) return; finished = true;
      this.tweens.add({ targets: layer, alpha: 0, duration: 220, onComplete: () => { layer.destroy(); done(); } });
    };
    const dim = this.add.rectangle(0, 0, w, h, P.ink, 0.78).setOrigin(0).setInteractive();
    dim.on('pointerup', finish);
    layer.add(dim);
    const k = Math.max(1, Math.min(h * 0.6 / 128, w * 0.8 / 128, 4));
    const cx = w / 2, cy = h * 0.46;
    // 빛줄기 + 하프톤
    for (let i = 0; i < 12; i++) {
      const r = this.add.rectangle(cx, cy, Math.max(w, h), 22, i % 2 ? P.cyan : P.yellow, 0.22).setOrigin(0, 0.5)
        .setRotation(Math.PI * 2 * i / 12).setBlendMode(Phaser.BlendModes.ADD);
      layer.add(r);
      this.tweens.add({ targets: r, rotation: r.rotation + 0.6, duration: 2400 });
    }
    layer.add(G.Art.dotTile(this, 0, cy - 64 * k, w, 128 * k, P.cyan, 0.12, 10, 2));
    const img = this.add.image(cx, cy + 64 * k, G.PixelArt.illustKey(run.char.sprite, run.cinema)).setOrigin(0.5, 1).setScale(0.2 * k).setAlpha(0);
    layer.add(img);
    this.tweens.add({ targets: img, scale: k, alpha: 1, duration: 420, ease: 'Back.easeOut' });
    this.tweens.add({ targets: img, y: img.y - 8, yoyo: true, repeat: -1, delay: 420, duration: 600, ease: 'Sine.easeInOut' });
    // NOA 도장
    const fs = Math.min(150, w * 0.3);
    const sy = cy + 64 * k - fs * 0.35;
    const back = G.UI.text(this, cx + 8, sy + 8, run.char.nameEn || run.char.name, fs, P.css.pink, { strokeThickness: 0 }).setOrigin(0.5).setRotation(-0.12);
    const front = G.UI.text(this, cx, sy, run.char.nameEn || run.char.name, fs, P.css.yellow, { strokeThickness: Math.round(fs / 9) }).setOrigin(0.5).setRotation(-0.12);
    const sub = G.UI.text(this, cx, sy + fs * 0.55, 'S RANK  ·  ' + run.char.name, Math.max(16, fs * 0.17), '#ffffff').setOrigin(0.5, 0).setAlpha(0);
    layer.add([back, front, sub]);
    [back, front].forEach(t => t.setScale(3.2).setAlpha(0));
    this.tweens.add({ targets: [back, front], scale: 1, alpha: 1, delay: 380, duration: 180, ease: 'Cubic.easeIn', onComplete: () => {
      this.cameras.main.shake(220, 0.016);
      this.cameras.main.flash(120, 255, 250, 180);
      const ring = this.add.circle(cx, sy, fs * 0.6, P.yellow, 0.5).setBlendMode(Phaser.BlendModes.ADD);
      layer.addAt(ring, 1);
      this.tweens.add({ targets: ring, scale: 3, alpha: 0, duration: 500 });
    } });
    this.tweens.add({ targets: sub, alpha: 1, delay: 650, duration: 250 });
    this.time.delayedCall(2300, finish);
  }

  finishResults(results, bottomY) {
    this.busy = false;
    const hasS = results.some(r => r.rank === 'S');
    this.root.add(G.UI.text(this, this.scale.width / 2, 62, hasS ? 'S 등급 획득!' : '뽑기 완료', 16, hasS ? '#f5e400' : '#8a90b8').setOrigin(0.5));
    const w = this.scale.width, h = this.scale.height;
    const big = results.filter(r => r.big);
    const lines = big.map(r => `★ ${r.title}: ${r.sub}${r.desc ? '\n   ' + r.desc : ''}`);
    const nA = results.filter(r => r.rank === 'A').length, nB = results.filter(r => r.rank === 'B').length;
    if (nA) lines.push(`A ${nA}개: 런 버프 획득`);
    if (nB) lines.push(`B ${nB}개: 필름 ${nB * G.CONFIG.GACHA.refundB} 환급`);
    const t = G.UI.text(this, w / 2, Math.min(h - 110, bottomY + 14), lines.join('\n'), 13, '#ffffff', { align: 'center', wordWrap: { width: Math.min(620, w - 20), useAdvancedWrap: true } }).setOrigin(0.5, 0);
    this.root.add(t);
    const by = Math.min(h - 32, t.y + t.height + 32);
    this.root.add(G.UI.button(this, w / 2, by, 180, 46, '확인', () => this.buildMain()));
    this.input.keyboard.once('keydown-SPACE', () => { if (this.mode === 'result') this.buildMain(); });
  }

  close() {
    if (this.closing) return;
    this.closing = true;
    this.scene.stop();
    this.scene.resume('Game');
  }

  // 다음에 열 때 상태 초기화
  init() { this.closing = false; }
}
