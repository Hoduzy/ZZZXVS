// 공용 UI 헬퍼 (만화 + 네온 스타일)
G.UI = {
  // 텍스트: 굵은 검은 외곽선
  text(scene, x, y, str, size = 18, color = '#ffffff', opts = {}) {
    return scene.add.text(x, y, str, Object.assign({
      fontFamily: G.CONFIG.FONT, fontSize: Math.round(size) + 'px', color,
      stroke: '#05050a', strokeThickness: Math.max(3, Math.round(size / 4.5)),
    }, opts));
  },

  // 기울어진 평행사변형 버튼 (Container). opts.border = 강조색
  // btn.setEnabled(bool), btn.setHighlight(bool), btn.label
  button(scene, x, y, w, h, label, onClick, o = {}) {
    const accent = o.border ?? G.PAL.yellow, fill = o.fill ?? G.PAL.bg1;
    const skew = o.skew ?? Math.min(14, h * 0.3);
    const c = scene.add.container(x, y);
    const g = scene.add.graphics();
    const t = G.UI.text(scene, 0, 0, label, o.size || 18, '#ffffff', { align: 'center' }).setOrigin(0.5);
    const dots = G.Art.dotTile(scene, -w / 2 + skew / 2, -h / 2 + 3, w - skew, h - 6, accent, 0.16, 7, 1.3);
    c.add([g, dots, t]); c.label = t; c.enabled = true; c.hover = false; c.hl = false;
    const pts = G.Art.para(-w / 2 - skew / 2, -h / 2, w, h, skew);
    c.draw = () => {
      g.clear();
      const on = c.enabled, hot = on && (c.hover || c.hl);
      g.fillStyle(G.PAL.ink, 1).fillPoints(pts.map(p => ({ x: p.x + 4, y: p.y + 4 })), true);       // 그림자
      g.fillStyle(G.PAL.ink, 1).fillPoints(G.Art.para(-w / 2 - skew / 2 - 3, -h / 2 - 3, w + 6, h + 6, skew), true);
      g.fillStyle(!on ? 0x1d2033 : c.hover ? accent : fill, 1).fillPoints(pts, true);
      g.lineStyle(3, on ? accent : 0x3a3e58, 1).strokePoints(pts, true, true);
      if (hot && !c.hover) g.lineStyle(2, 0xffffff, 0.6).strokePoints(G.Art.para(-w / 2 - skew / 2 + 4, -h / 2 + 4, w - 8, h - 8, skew), true, true);
      dots.setVisible(on && !c.hover);
      t.setColor(!on ? '#5a5f7a' : c.hover ? '#05050a' : (o.textColor || '#ffffff'));
      t.setStroke(c.hover ? '#ffffff' : '#05050a', c.hover ? 0 : Math.max(3, Math.round((o.size || 18) / 4.5)));
    };
    c.draw();
    g.setInteractive(new Phaser.Geom.Polygon(pts), Phaser.Geom.Polygon.Contains);
    g.input.cursor = 'pointer';
    g.on('pointerover', () => { c.hover = true; c.draw(); });
    g.on('pointerout', () => { c.hover = false; c.setScale(1); c.draw(); });
    g.on('pointerdown', () => { if (c.enabled) c.setScale(0.95); });
    g.on('pointerup', () => { c.setScale(1); if (c.enabled) onClick && onClick(); });
    c.setEnabled = (v) => { c.enabled = v; c.draw(); return c; };
    c.setHighlight = (v) => { if (c.hl !== v) { c.hl = v; c.draw(); } return c; };
    return c;
  },

  // 기존 호출 호환: 드라이브 디스크 아이콘
  drawDisc(g, x, y, r, setColorOrId, rankColor, setId, rank) {
    G.Art.disc(g, x, y, r, setId, rank);
  },
};
