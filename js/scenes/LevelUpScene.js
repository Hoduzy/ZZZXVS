// ===================================================================
// 레벨업 카드 선택 (스킬 강화 / 드라이브 디스크)
// 디스크는 선택 시 등급 판정 → B→A→S 연속 상승 연출
// 카드: 기울어진 모양, 테두리 색으로 종류 구분 (스킬=청록, 디스크=분홍, 보급=노랑)
// ===================================================================
class LevelUpScene extends Phaser.Scene {
  constructor() { super('LevelUp'); }

  init() { this.closing = false; }

  create() {
    const run = G.run, w = this.scale.width, h = this.scale.height, P = G.PAL;
    this.locked = false;
    this.add.rectangle(-60, -60, w + 120, h + 120, 0x05050a, 0.82).setOrigin(0).setInteractive();
    G.Art.dotTile(this, 0, 0, w, h, P.yellow, 0.05, 14, 2);

    // 레벨업 순간: 화면 전체 노랑 하프톤 번쩍 (0.3초)
    const flash = this.add.tileSprite(0, 0, w, h, 'halftone').setOrigin(0).setTint(P.yellow).setDepth(50).setAlpha(0.85);
    this.tweens.add({ targets: flash, alpha: 0, duration: 300, ease: 'Quad.easeIn', onComplete: () => flash.destroy() });

    // 제목 배너
    const tb = this.add.graphics();
    tb.fillStyle(P.ink, 1).fillPoints(G.Art.para(w / 2 - 190, 14, 380, 56, 24), true);
    tb.fillStyle(P.yellow, 1).fillPoints(G.Art.para(w / 2 - 184, 18, 368, 48, 20), true);
    G.Art.dotTile(this, w / 2 - 160, 18, 320, 48, 0xffffff, 0.35, 6, 1.4);
    this.title = G.UI.text(this, w / 2, 42, `LEVEL UP!  LV ${run.level}`, 38, '#05050a', { stroke: '#ffffff', strokeThickness: 5 }).setOrigin(0.5);
    this.titleBanner = tb;
    this.sub = G.UI.text(this, w / 2, 86, '카드 1장을 선택하세요  (키보드 1 · 2 · 3)', 15, P.css.dim).setOrigin(0.5);

    this.cards = G.LevelUp.generate(run);
    this.cardObjs = [];
    const horiz = w >= 760;
    const cw = horiz ? 240 : Math.min(420, w - 48);
    const ch = horiz ? Math.min(330, h - 170) : Math.min(170, (h - 140) / 3 - 14);
    this.cards.forEach((card, i) => {
      const x = horiz ? w / 2 + (i - 1) * (cw + 34) : w / 2;
      const y = horiz ? 124 + ch / 2 : 116 + ch / 2 + i * (ch + 14);
      const obj = this.makeCard(card, x, y, cw, ch, i, horiz);
      this.cardObjs.push(obj);
      obj.setAlpha(0).setScale(0.85);
      obj.y0 = y;
      this.tweens.add({ targets: obj, alpha: 1, scale: 1, delay: 120 + i * 70, duration: 220, ease: 'Back.easeOut' });
    });
    this.input.keyboard.on('keydown-ONE', () => this.pick(0));
    this.input.keyboard.on('keydown-TWO', () => this.pick(1));
    this.input.keyboard.on('keydown-THREE', () => this.pick(2));
  }

  makeCard(card, x, y, cw, ch, i, horiz) {
    const run = G.run, P = G.PAL, c = this.add.container(x, y);
    let border = P.cyan, kind = '', name = '', lvl = '', desc = '', color = '#ffffff';
    if (card.kind === 'skill') {
      const d = card.def;
      kind = d.id === run.char.weapon.id ? 'WEAPON UP · 무기 강화' : (card.from === 0 ? 'NEW SKILL · 새 스킬' : 'SKILL UP · 스킬 강화');
      name = d.name; border = P.cyan; color = P.css.cyan;
      lvl = card.from === 0 ? 'NEW!' : `LV ${card.from} → ${card.to}`;
      desc = (card.from === 0 ? d.desc + '\n' : '') + d.levels[card.to - 1].text;
    } else if (card.kind === 'disc') {
      const set = G.Data.discSets[card.set], slot = G.Data.discSlots[card.slot];
      const counts = G.Discs.setCounts(run), cur = run.discs[card.slot - 1];
      const have = (counts[card.set] || 0) + (cur && cur.set === card.set ? 0 : 1);
      kind = 'DRIVE DISC · 드라이브 디스크'; name = `${set.name} [${card.slot}번]`; border = P.pink; color = G.Art.setStyle(card.set).css;
      lvl = '등급 ? (획득 시 결정)';
      const v = (r) => G.Discs.statText(card.slot, r).split('+')[1];
      desc = horiz
        ? `주 스탯: ${slot.label}\nB ${v('B')} / A ${v('A')} / S ${v('S')}\n` +
          `세트 ${Math.min(4, have)}/4 — 2: ${set.two.text}\n4: ${set.four.text}\n현재 장착: ${G.Discs.label(cur)}`
        : `${slot.label} B ${v('B')}/A ${v('A')}/S ${v('S')} · 세트 ${Math.min(4, have)}/4\n` +
          `2세트: ${set.two.text} / 4세트: ${set.four.text}\n현재: ${G.Discs.label(cur)}`;
    } else if (card.kind === 'heal') {
      kind = 'SUPPLY · 보급'; name = '응급 배터리'; border = P.yellow; color = P.css.yellow; desc = '체력 35% 회복';
    } else {
      kind = 'SUPPLY · 보급'; name = '필름 꾸러미'; border = P.yellow; color = P.css.yellow; desc = '필름 +30';
    }

    const skew = horiz ? 22 : 14;
    const pts = G.Art.para(-cw / 2 - skew / 2, -ch / 2, cw, ch, skew);
    const g = this.add.graphics();
    const draw = (hot) => {
      g.clear();
      if (hot) { // 발광
        g.fillStyle(border, 0.18).fillPoints(G.Art.para(-cw / 2 - skew / 2 - 10, -ch / 2 - 10, cw + 20, ch + 20, skew), true);
      }
      g.fillStyle(P.ink, 1).fillPoints(pts.map(p => ({ x: p.x + 7, y: p.y + 7 })), true);
      g.fillStyle(P.ink, 1).fillPoints(G.Art.para(-cw / 2 - skew / 2 - 4, -ch / 2 - 4, cw + 8, ch + 8, skew), true);
      g.fillStyle(hot ? 0x1c2138 : P.bg1, 1).fillPoints(pts, true);
      // 상단 띠
      g.fillStyle(border, 1).fillPoints(G.Art.para(-cw / 2 - skew / 2 + skew * (1 - 26 / ch), -ch / 2, cw, 26, skew * 26 / ch), true);
      g.lineStyle(hot ? 5 : 4, border, 1).strokePoints(pts, true, true);
      if (hot) g.lineStyle(2, 0xffffff, 0.8).strokePoints(G.Art.para(-cw / 2 - skew / 2 + 6, -ch / 2 + 6, cw - 12, ch - 12, skew), true, true);
    };
    draw(false);
    const top = -ch / 2, left = -cw / 2 + 12;
    const tKind = G.UI.text(this, left + skew * 0.6, top + 13, `${i + 1}  ${kind}`, 14, '#05050a', { strokeThickness: 0 }).setOrigin(0, 0.5);
    const tName = G.UI.text(this, left + skew * 0.4, top + 36, name, horiz ? 24 : 21, color);
    const tLvl = G.UI.text(this, left + skew * 0.3, top + (horiz ? 68 : 62), lvl, 17, '#ffffff');
    const tDesc = G.UI.text(this, left + skew * 0.2, top + (horiz ? 98 : 84), desc, horiz ? 14 : 11, '#d8dcf5',
      { fontFamily: G.CONFIG.FONT_KR, strokeThickness: 3, wordWrap: { width: cw - 34, useAdvancedWrap: true }, lineSpacing: horiz ? 3 : 1 });
    const ht = G.Art.dotTile(this, -cw / 2 + skew / 2 + 4, ch / 2 - 46, cw - skew - 8, 40, border, 0.22, 8, 1.8);
    c.add([g, ht, tKind, tName, tLvl, tDesc]);
    if (card.kind === 'disc') {
      // 세트 아이콘 + 등급 배지
      const ig = this.add.graphics();
      const ix = cw / 2 - 30, iy = top + 58;
      G.Art.disc(ig, ix, iy, 22, card.set, null);
      G.Art.badge(ig, ix + 18, iy + 20, 20, null);
      const q = G.UI.text(this, ix + 20, iy + 20, '?', 18, '#ffffff').setOrigin(0.5);
      c.add([ig, q]);
    } else if (card.kind === 'skill') {
      const ig = this.add.graphics();
      const ix = cw / 2 - 30, iy = top + 58;
      ig.fillStyle(P.ink, 1).fillCircle(ix, iy, 22);
      ig.fillStyle(0x10303a, 1).fillCircle(ix, iy, 19);
      ig.lineStyle(3, P.cyan, 1).strokeCircle(ix, iy, 17);
      const pts2 = [[3, -12], [-6, 2], [0, 2], [-3, 12], [7, -3], [1, -3], [4, -12]].map(([a, b]) => ({ x: ix + a, y: iy + b }));
      ig.fillStyle(P.yellow, 1).fillPoints(pts2, true);
      c.add(ig);
    }

    // 마우스 오버 / 터치: 떠오르며 커지고 빛남
    g.setInteractive(new Phaser.Geom.Polygon(pts), Phaser.Geom.Polygon.Contains);
    g.input.cursor = 'pointer';
    const lift = (on) => {
      if (this.locked) return;
      draw(on);
      this.tweens.killTweensOf(c);
      this.tweens.add({ targets: c, scale: on ? 1.06 : 1, y: c.y0 - (on ? 10 : 0), duration: 140, ease: 'Back.easeOut' });
    };
    g.on('pointerover', () => lift(true));
    g.on('pointerout', () => lift(false));
    g.on('pointerdown', () => lift(true));
    g.on('pointerup', () => this.pick(i));
    return c;
  }

  pick(i) {
    if (this.locked || !this.cards[i]) return;
    this.locked = true;
    const card = this.cards[i];
    const res = G.LevelUp.apply(G.run, card);
    G.run.refreshStats();
    this.cardObjs.forEach((o, j) => { this.tweens.killTweensOf(o); this.tweens.add({ targets: o, alpha: 0, scale: j === i ? 1.12 : 0.9, duration: 200 }); });
    if (card.kind === 'disc') this.time.delayedCall(220, () => this.discReveal(card, res));
    else this.time.delayedCall(220, () => this.close());
  }

  // 디스크 등급 공개: steps = ['B'] / ['B','A'] / ['A','S'] / ['B','A','S'] ...
  discReveal(card, res) {
    const w = this.scale.width, h = this.scale.height, cx = w / 2, cy = h * 0.42, P = G.PAL;
    const set = G.Data.discSets[card.set], st = G.Art.setStyle(card.set);
    this.title.setText('DRIVE DISC GET!');
    this.sub.setVisible(false);
    const glow = this.add.circle(cx, cy, 90, 0xffffff, 0).setBlendMode(Phaser.BlendModes.ADD).setDepth(1);
    const g = this.add.graphics().setDepth(2);
    const badgeG = this.add.graphics().setDepth(3);
    const letter = G.UI.text(this, cx + 62, cy + 58, '', 44, '#05050a', { strokeThickness: 0 }).setOrigin(0.5).setDepth(4);
    const info = G.UI.text(this, cx, cy + 112, '', 20, st.css, { align: 'center' }).setOrigin(0.5, 0);
    const upTxt = G.UI.text(this, cx, cy - 122, '', 34, '#ffffff', { strokeThickness: 7 }).setOrigin(0.5).setDepth(4);
    const draw = (rank) => {
      g.clear(); G.Art.disc(g, cx, cy, 74, card.set, rank);
      badgeG.clear(); G.Art.badge(badgeG, cx + 62, cy + 58, 52, rank);
      letter.setText(rank);
      glow.setFillStyle(G.CONFIG.RANK[rank].color, 0.25);
    };
    const steps = res.steps;
    draw(steps[0]);
    let delay = 500;
    for (let s = 1; s < steps.length; s++) {
      const rank = steps[s];
      this.time.delayedCall(delay, () => {
        this.cameras.main.flash(200, 255, 255, 255);
        this.cameras.main.shake(rank === 'S' ? 350 : 200, rank === 'S' ? 0.02 : 0.01);
        draw(rank);
        upTxt.setText(rank === 'S' ? 'RANK UP!! S' : 'RANK UP! ' + rank).setColor(G.CONFIG.RANK[rank].css).setScale(0.5).setAlpha(1).setRotation(-0.06);
        this.tweens.add({ targets: upTxt, scale: 1.1, duration: 300, ease: 'Back.easeOut' });
        this.tweens.add({ targets: [letter], scale: { from: 1.8, to: 1 }, duration: 300, ease: 'Back.easeOut' });
        this.tweens.add({ targets: glow, scale: { from: 0.8, to: 2.2 }, alpha: { from: 1, to: 0.3 }, duration: 500 });
        if (rank === 'S') this.rays(cx, cy, G.CONFIG.RANK.S.color);
      });
      delay += 750;
    }
    this.time.delayedCall(delay, () => {
      const lines = [`${set.name} · ${card.slot}번 슬롯  [${res.rank}]`, G.Discs.statText(card.slot, res.rank)];
      if (res.kept) lines.push('(기존 디스크가 더 높아 등급 유지)');
      for (const a of res.activated) lines.push('✦ ' + a);
      info.setText(lines.join('\n'));
      G.UI.button(this, cx, Math.min(h - 40, info.y + info.height + 40), 180, 48, 'OK · 확인', () => this.close(), { border: P.pink });
      this.input.keyboard.once('keydown-SPACE', () => this.close());
      this.input.keyboard.once('keydown-ENTER', () => this.close());
    });
  }

  rays(cx, cy, color) {
    for (let i = 0; i < 12; i++) {
      const r = this.add.rectangle(cx, cy, 600, 10, color, 0.35).setOrigin(0, 0.5).setRotation((Math.PI * 2 * i) / 12).setBlendMode(Phaser.BlendModes.ADD);
      r.setDepth(1);
      this.tweens.add({ targets: r, rotation: r.rotation + 0.6, alpha: 0, duration: 1400, onComplete: () => r.destroy() });
    }
  }

  close() {
    if (this.closing) return;
    this.closing = true;
    this.scene.stop();
    this.scene.resume('Game');
  }
}
