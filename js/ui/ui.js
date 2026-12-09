// 공용 UI 헬퍼
G.UI = {
  text(scene, x, y, str, size = 18, color = '#ffffff', opts = {}) {
    return scene.add.text(x, y, str, Object.assign({
      fontFamily: G.CONFIG.FONT, fontSize: size + 'px', color, stroke: '#05060c', strokeThickness: Math.max(2, size / 6),
    }, opts));
  },
  // 사각 버튼 (Container 반환). btn.setEnabled(bool), btn.label
  button(scene, x, y, w, h, label, onClick, o = {}) {
    const color = o.color ?? 0x1d2a4a, border = o.border ?? 0x39d0ff;
    const c = scene.add.container(x, y);
    const bg = scene.add.rectangle(0, 0, w, h, color, 0.95).setStrokeStyle(2, border);
    const t = G.UI.text(scene, 0, 0, label, o.size || 18, o.textColor || '#ffffff', { align: 'center' }).setOrigin(0.5);
    c.add([bg, t]); c.bg = bg; c.label = t; c.enabled = true;
    bg.setInteractive({ useHandCursor: true });
    bg.on('pointerover', () => { if (c.enabled) bg.setFillStyle(o.hover ?? 0x2b3f6e, 1); });
    bg.on('pointerout', () => bg.setFillStyle(c.enabled ? color : 0x222630, 0.95));
    bg.on('pointerdown', (p, lx, ly, ev) => { ev && ev.stopPropagation && ev.stopPropagation(); if (c.enabled) { c.setScale(0.96); } });
    bg.on('pointerup', (p, lx, ly, ev) => { c.setScale(1); if (c.enabled) onClick && onClick(); });
    c.setEnabled = (v) => { c.enabled = v; bg.setFillStyle(v ? color : 0x222630, 0.95); bg.setStrokeStyle(2, v ? border : 0x444a58); t.setAlpha(v ? 1 : 0.5); return c; };
    return c;
  },
  // 드라이브 디스크 아이콘 (Graphics 에 그림)
  drawDisc(g, x, y, r, setColor, rankColor) {
    g.fillStyle(0x05060c, 1).fillCircle(x, y, r + 3);
    g.fillStyle(rankColor, 1).fillCircle(x, y, r);
    g.fillStyle(0x10131f, 1).fillCircle(x, y, r * 0.82);
    g.lineStyle(Math.max(2, r * 0.12), setColor, 1).strokeCircle(x, y, r * 0.6);
    g.lineStyle(1, setColor, 0.6).strokeCircle(x, y, r * 0.42);
    g.fillStyle(setColor, 1).fillCircle(x, y, r * 0.16);
  },
};
