// ===================================================================
// 레벨업 카드 선택 (스킬 강화 / 드라이브 디스크)
// 디스크는 선택 시 등급 판정 → B→A→S 연속 상승 연출
// ===================================================================
class LevelUpScene extends Phaser.Scene {
  constructor() { super('LevelUp'); }

  init() { this.closing = false; }

  create() {
    const run = G.run, w = this.scale.width, h = this.scale.height;
    this.locked = false;
    this.add.rectangle(-60, -60, w + 120, h + 120, 0x03040a, 0.8).setOrigin(0).setInteractive();
    this.title = G.UI.text(this, w / 2, 40, `레벨 업!  Lv ${run.level}`, 34, '#9ff3ff').setOrigin(0.5);
    this.sub = G.UI.text(this, w / 2, 78, '카드 1장을 선택하세요  (키보드 1 · 2 · 3)', 15, '#aab3d6').setOrigin(0.5);

    this.cards = G.LevelUp.generate(run);
    this.cardObjs = [];
    const horiz = w >= 760;
    const cw = horiz ? 240 : Math.min(440, w - 32);
    const ch = horiz ? Math.min(340, h - 160) : Math.min(170, (h - 130) / 3 - 12);
    this.cards.forEach((card, i) => {
      const x = horiz ? w / 2 + (i - 1) * (cw + 24) : w / 2;
      const y = horiz ? 110 + ch / 2 : 110 + ch / 2 + i * (ch + 12);
      const obj = this.makeCard(card, x, y, cw, ch, i, horiz);
      this.cardObjs.push(obj);
      obj.setAlpha(0).setScale(0.85);
      this.tweens.add({ targets: obj, alpha: 1, scale: 1, delay: i * 70, duration: 220, ease: 'Back.easeOut' });
    });
    this.input.keyboard.on('keydown-ONE', () => this.pick(0));
    this.input.keyboard.on('keydown-TWO', () => this.pick(1));
    this.input.keyboard.on('keydown-THREE', () => this.pick(2));
  }

  makeCard(card, x, y, cw, ch, i, horiz) {
    const run = G.run, c = this.add.container(x, y);
    let border = 0x39d0ff, kind = '', name = '', lvl = '', desc = '', color = '#ffffff';
    if (card.kind === 'skill') {
      const d = card.def;
      kind = d.id === run.char.weapon.id ? '무기 강화' : (card.from === 0 ? '새 스킬' : '스킬 강화');
      name = d.name; border = d.color || 0x39d0ff; color = '#9ff3ff';
      lvl = card.from === 0 ? 'NEW!' : `Lv ${card.from} → ${card.to}`;
      desc = (card.from === 0 ? d.desc + '\n' : '') + d.levels[card.to - 1].text;
    } else if (card.kind === 'disc') {
      const set = G.Data.discSets[card.set], slot = G.Data.discSlots[card.slot];
      const counts = G.Discs.setCounts(run), cur = run.discs[card.slot - 1];
      const have = (counts[card.set] || 0) + (cur && cur.set === card.set ? 0 : 1);
      kind = '드라이브 디스크'; name = `${set.name} [${card.slot}번]`; border = set.color; color = set.css;
      lvl = '등급: ? (획득 시 결정)';
      const v = (r) => G.Discs.statText(card.slot, r).split('+')[1];
      desc = horiz
        ? `주 스탯: ${slot.label}\nB ${v('B')} / A ${v('A')} / S ${v('S')}\n` +
          `세트 ${Math.min(4, have)}/4 — 2: ${set.two.text}\n4: ${set.four.text}\n현재 장착: ${G.Discs.label(cur)}`
        : `${slot.label} B ${v('B')}/A ${v('A')}/S ${v('S')} · 세트 ${Math.min(4, have)}/4\n` +
          `2세트: ${set.two.text} / 4세트: ${set.four.text}\n현재: ${G.Discs.label(cur)}`;
    } else if (card.kind === 'heal') {
      kind = '보급'; name = '응급 배터리'; border = 0x5cff8a; color = '#5cff8a'; desc = '체력 35% 회복';
    } else {
      kind = '보급'; name = '필름 꾸러미'; border = 0xffa020; color = '#ffc040'; desc = '필름 +30';
    }
    const bg = this.add.rectangle(0, 0, cw, ch, 0x10142a, 0.97).setStrokeStyle(3, border);
    const top = -ch / 2 + 12, left = -cw / 2 + 14;
    const tKind = G.UI.text(this, left, top, `${i + 1}. ${kind}`, 13, '#aab3d6');
    const tName = G.UI.text(this, left, top + 20, name, horiz ? 22 : 19, color);
    const tLvl = G.UI.text(this, left, top + (horiz ? 50 : 46), lvl, 15, '#ffffff');
    const tDesc = G.UI.text(this, left, top + (horiz ? 80 : 68), desc, horiz ? 14 : 12, '#cfd6ff',
      { wordWrap: { width: cw - 28, useAdvancedWrap: true }, lineSpacing: 3 });
    c.add([bg, tKind, tName, tLvl, tDesc]);
    if (card.kind === 'disc') {
      const g = this.add.graphics();
      G.UI.drawDisc(g, cw / 2 - 34, top + 26, 20, G.Data.discSets[card.set].color, 0x555a70);
      const q = G.UI.text(this, cw / 2 - 34, top + 26, '?', 16, '#ffffff').setOrigin(0.5);
      c.add([g, q]);
    }
    bg.setInteractive({ useHandCursor: true });
    bg.on('pointerover', () => bg.setFillStyle(0x1a2246, 1));
    bg.on('pointerout', () => bg.setFillStyle(0x10142a, 0.97));
    bg.on('pointerup', () => this.pick(i));
    return c;
  }

  pick(i) {
    if (this.locked || !this.cards[i]) return;
    this.locked = true;
    const card = this.cards[i];
    const res = G.LevelUp.apply(G.run, card);
    G.run.refreshStats();
    this.cardObjs.forEach((o, j) => this.tweens.add({ targets: o, alpha: 0, scale: j === i ? 1.08 : 0.9, duration: 200 }));
    if (card.kind === 'disc') this.time.delayedCall(220, () => this.discReveal(card, res));
    else this.time.delayedCall(220, () => this.close());
  }

  // 디스크 등급 공개: steps = ['B'] / ['B','A'] / ['A','S'] / ['B','A','S'] ...
  discReveal(card, res) {
    const w = this.scale.width, h = this.scale.height, cx = w / 2, cy = h * 0.42;
    const set = G.Data.discSets[card.set];
    this.title.setText('드라이브 디스크 획득');
    this.sub.setVisible(false);
    const glow = this.add.circle(cx, cy, 90, 0xffffff, 0).setBlendMode(Phaser.BlendModes.ADD).setDepth(1);
    const g = this.add.graphics().setDepth(2);
    const letter = G.UI.text(this, cx, cy, '', 54, '#ffffff').setOrigin(0.5).setDepth(3);
    const info = G.UI.text(this, cx, cy + 110, '', 20, set.css, { align: 'center' }).setOrigin(0.5, 0);
    const upTxt = G.UI.text(this, cx, cy - 120, '', 28, '#ffffff').setOrigin(0.5);
    const draw = (rank) => {
      g.clear(); G.UI.drawDisc(g, cx, cy, 70, set.color, G.CONFIG.RANK[rank].color);
      letter.setText(rank).setColor(G.CONFIG.RANK[rank].css);
      glow.setFillStyle(G.CONFIG.RANK[rank].color, 0.25);
    };
    const steps = res.steps;
    draw(steps[0]);
    g.setScale(1); letter.setScale(1);
    let delay = 500;
    for (let s = 1; s < steps.length; s++) {
      const rank = steps[s];
      this.time.delayedCall(delay, () => {
        this.cameras.main.flash(200, 255, 255, 255);
        this.cameras.main.shake(rank === 'S' ? 350 : 200, rank === 'S' ? 0.02 : 0.01);
        draw(rank);
        upTxt.setText(rank === 'S' ? '등급 상승!! S' : '등급 상승! ' + rank).setColor(G.CONFIG.RANK[rank].css).setScale(0.5).setAlpha(1);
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
      const btn = G.UI.button(this, cx, Math.min(h - 40, info.y + info.height + 40), 180, 48, '확인', () => this.close());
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
