// ===================================================================
// 아트 공용 헬퍼
//  - Canvas 2D 헬퍼: 텍스처 생성용 (두꺼운 검은 외곽선, 하프톤, 발광 핵)
//  - Phaser Graphics 헬퍼: UI용 (기울어진 평행사변형 바/카드, 세트 아이콘, 디스크, 배지)
// ===================================================================
G.Art = {
  INK: '#05050a',

  // ---------------------------------------------------------- Canvas 2D
  // path(ctx) 로 만든 도형을 검은 외곽선 + 채우기로 그림
  inked(ctx, path, fill, outline = 3) {
    ctx.save();
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.beginPath(); path(ctx);
    ctx.lineWidth = outline * 2; ctx.strokeStyle = G.Art.INK; ctx.stroke();
    ctx.fillStyle = fill; ctx.fill();
    ctx.restore();
  },
  // 도형 내부에 하프톤 점 (아래로 갈수록 커짐 = 만화 그림자)
  halftone(ctx, path, color, x0, y0, w, h, spacing = 4, maxR = 1.6, fromTop = 0.35) {
    ctx.save();
    ctx.beginPath(); path(ctx); ctx.clip();
    ctx.fillStyle = color;
    for (let y = y0; y < y0 + h; y += spacing) {
      const k = (y - y0) / h;
      if (k < fromTop) continue;
      const r = maxR * ((k - fromTop) / (1 - fromTop));
      for (let x = x0 + ((Math.round((y - y0) / spacing) % 2) * spacing) / 2; x < x0 + w; x += spacing) {
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  },
  // 빛나는 핵
  core(ctx, x, y, r, color) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * 2.4);
    g.addColorStop(0, color); g.addColorStop(0.35, color + 'aa'); g.addColorStop(1, color + '00');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 2.4, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = G.Art.INK;
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x - r * 0.25, y - r * 0.25, r * 0.42, 0, Math.PI * 2); ctx.fill();
  },
  glowText(ctx, text, x, y, size, color, font) {
    ctx.save();
    ctx.font = `${size}px ${font || G.CONFIG.FONT}`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.shadowColor = color; ctx.shadowBlur = size * 0.6;
    ctx.lineWidth = Math.max(2, size * 0.09); ctx.strokeStyle = color; ctx.strokeText(text, x, y);
    ctx.shadowBlur = size * 0.25; ctx.fillStyle = '#ffffff'; ctx.fillText(text, x, y);
    ctx.restore();
  },
  rand: (seed) => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; },

  // ---------------------------------------------------------- Phaser Graphics (UI)
  // 기울어진 평행사변형 꼭짓점 (skew: 윗변이 오른쪽으로 밀린 정도)
  para(x, y, w, h, skew) {
    return [{ x: x + skew, y }, { x: x + w + skew, y }, { x: x + w, y: y + h }, { x, y: y + h }];
  },
  // 평행사변형 게이지 바: 검은 외곽선 + 어두운 바탕 + 채우기
  bar(g, x, y, w, h, ratio, fill = G.PAL.yellow, opts = {}) {
    const skew = opts.skew ?? h * 0.6, o = opts.outline ?? 3;
    ratio = Math.max(0, Math.min(1, ratio));
    g.fillStyle(G.PAL.ink, 1).fillPoints(G.Art.para(x - o - skew * 0.15, y - o, w + o * 2 + skew * 0.3, h + o * 2, skew), true);
    g.fillStyle(opts.back ?? 0x232842, 1).fillPoints(G.Art.para(x, y, w, h, skew), true);
    if (ratio > 0) {
      const fw = w * ratio;
      g.fillStyle(fill, 1).fillPoints(G.Art.para(x, y, fw, h, skew * Math.min(1, fw / Math.max(1, skew))), true);
      // 윗부분 하이라이트
      g.fillStyle(0xffffff, 0.35).fillPoints(G.Art.para(x + skew * 0.5, y, Math.max(0, fw - skew * 0.4), Math.max(1, h * 0.28), skew * 0.25), true);
    }
    if (opts.ticks) {
      g.lineStyle(1, G.PAL.ink, 0.6);
      for (let i = 1; i < opts.ticks; i++) { const tx = x + (w * i) / opts.ticks; g.lineBetween(tx + skew, y, tx, y + h); }
    }
  },
  // 하프톤 점 영역 (캐시된 타일 텍스처 → TileSprite). 넓은 영역은 반드시 이것을 사용 (Graphics 점은 매 프레임 비쌈)
  dotTile(scene, x, y, w, h, color, alpha = 0.18, spacing = 8, r = 1.6) {
    const key = `ht_${spacing}_${r}`;
    if (!scene.textures.exists(key)) {
      const S = spacing * 2, t = scene.textures.createCanvas(key, S, S), c = t.context;
      c.fillStyle = '#ffffff';
      for (const [px, py] of [[spacing / 2, spacing / 2], [spacing * 1.5, spacing * 1.5]]) { c.beginPath(); c.arc(px, py, r, 0, Math.PI * 2); c.fill(); }
      t.refresh();
    }
    return scene.add.tileSprite(x, y, Math.max(1, w), Math.max(1, h), key).setOrigin(0).setTint(color).setAlpha(alpha);
  },
  // 하프톤 점 패턴 (Graphics, 작은 영역 전용)
  dots(g, x, y, w, h, color, alpha = 0.18, spacing = 8, r = 1.6) {
    g.fillStyle(color, alpha);
    for (let yy = y; yy < y + h; yy += spacing) for (let xx = x + ((yy / spacing) % 2) * spacing / 2; xx < x + w; xx += spacing) g.fillCircle(xx, yy, r);
  },
  // 세트 아이콘
  SET_STYLE: {
    thunder: { color: 0xf5e400, css: '#f5e400' },
    iron:    { color: 0xff2e88, css: '#ff2e88' },
    gale:    { color: 0x00e5ff, css: '#00e5ff' },
  },
  setStyle(id) { return G.Art.SET_STYLE[id] || { color: 0xffffff, css: '#ffffff' }; },
  setIcon(g, id, x, y, s) {
    const c = G.Art.setStyle(id).color, k = s / 20;
    const P = (pts) => pts.map(([px, py]) => ({ x: x + px * k, y: y + py * k }));
    const ink = (pts) => { g.lineStyle(3 * k + 1, G.PAL.ink, 1).strokePoints(pts, true, true); };
    if (id === 'thunder') {
      const pts = P([[3, -18], [-10, 3], [-1, 3], [-4, 18], [10, -4], [1, -4], [5, -18]]);
      ink(pts); g.fillStyle(c, 1).fillPoints(pts, true);
    } else if (id === 'iron') {
      const pts = P([[0, -17], [14, -11], [12, 5], [0, 17], [-12, 5], [-14, -11]]);
      ink(pts); g.fillStyle(c, 1).fillPoints(pts, true);
      g.fillStyle(G.PAL.ink, 1).fillPoints(P([[0, -9], [7, -5], [6, 3], [0, 9], [-6, 3], [-7, -5]]), true);
      g.fillStyle(0xffffff, 1).fillCircle(x, y, 2.5 * k);
    } else {
      // 질풍: 겹친 화살촉 + 속도선
      const ch1 = P([[-4, -13], [8, 0], [-4, 13], [-9, 13], [3, 0], [-9, -13]]);
      const ch2 = P([[6, -13], [18, 0], [6, 13], [1, 13], [13, 0], [1, -13]]);
      ink(ch1); ink(ch2);
      g.fillStyle(c, 1).fillPoints(ch1, true).fillPoints(ch2, true);
      for (const [yy, len] of [[-7, 10], [0, 14], [7, 10]]) {
        g.lineStyle(6 * k, G.PAL.ink, 1).lineBetween(x - (6 + len) * k, y + yy * k, x - 8 * k, y + yy * k);
        g.lineStyle(3 * k, c, 1).lineBetween(x - (6 + len) * k, y + yy * k, x - 8 * k, y + yy * k);
      }
    }
  },
  // 드라이브 디스크 아이콘: 바깥 링=등급 색, 안쪽=세트 아이콘
  disc(g, x, y, r, setId, rank) {
    const rc = rank ? G.CONFIG.RANK[rank].color : 0x50557a, sc = G.Art.setStyle(setId).color;
    g.fillStyle(G.PAL.ink, 1).fillCircle(x, y, r + 3);
    g.fillStyle(rc, 1).fillCircle(x, y, r);
    g.fillStyle(G.PAL.bg1, 1).fillCircle(x, y, r * 0.8);
    g.lineStyle(Math.max(1, r * 0.08), sc, 0.5).strokeCircle(x, y, r * 0.66);
    if (setId) G.Art.setIcon(g, setId, x, y, r * 0.9);
  },
  // 등급 배지 (기울어진 사각형)
  badge(g, x, y, s, rank) {
    const col = rank ? G.CONFIG.RANK[rank].color : 0x2a2f4a;
    g.fillStyle(G.PAL.ink, 1).fillPoints(G.Art.para(x - s / 2 - 3, y - s / 2 - 3, s + 6, s + 6, s * 0.25), true);
    g.fillStyle(col, 1).fillPoints(G.Art.para(x - s / 2, y - s / 2, s, s, s * 0.25), true);
  },
};
