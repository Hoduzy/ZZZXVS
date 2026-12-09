// ===================================================================
// 맵 장식: 화면 주변 512px 청크 단위로 도로 차선, 맨홀, 금 간 자국, 네온 간판을
// 좌표 기반 시드로 생성/제거 (같은 곳은 항상 같은 모습). 게임 로직과 무관.
// ===================================================================
G.WorldDeco = class {
  constructor(scene) {
    this.sc = scene; this.size = 512; this.chunks = new Map(); this.signs = [];
  }
  key(cx, cy) { return cx + ',' + cy; }

  update(dt) {
    const v = this.sc.cameras.main.worldView, S = this.size;
    const x0 = Math.floor(v.x / S) - 1, x1 = Math.floor((v.x + v.width) / S) + 1;
    const y0 = Math.floor(v.y / S) - 1, y1 = Math.floor((v.y + v.height) / S) + 1;
    for (let cx = x0; cx <= x1; cx++) for (let cy = y0; cy <= y1; cy++) {
      const k = this.key(cx, cy);
      if (!this.chunks.has(k)) this.chunks.set(k, this.build(cx, cy));
    }
    for (const [k, c] of this.chunks) {
      if (c.cx < x0 - 1 || c.cx > x1 + 1 || c.cy < y0 - 1 || c.cy > y1 + 1) {
        c.objs.forEach(o => o.destroy());
        this.signs = this.signs.filter(s => !c.signs.includes(s));
        this.chunks.delete(k);
      }
    }
    // 네온 간판 은은한 깜빡임
    const t = this.sc.clock;
    for (const s of this.signs) {
      s.flickT -= dt;
      if (s.flickT <= 0) { s.flickT = 2 + Math.random() * 6; s.flickN = Math.random() < 0.6 ? 3 + Math.floor(Math.random() * 4) : 0; s.flickStep = 0; }
      let a = s.base + Math.sin(t * s.speed + s.phase) * 0.06;
      if (s.flickN > 0) { s.flickStep += dt; if (s.flickStep > 0.06) { s.flickStep = 0; s.flickN--; } if (s.flickN % 2) a *= 0.25; }
      s.img.setAlpha(a); s.glow.setAlpha(a * 0.35);
    }
  }

  build(cx, cy) {
    const sc = this.sc, S = this.size, X = cx * S, Y = cy * S;
    const R = G.Art.rand((cx * 73856093) ^ (cy * 19349663) ^ 0x5bd1e995);
    const c = { cx, cy, objs: [], signs: [] };
    const g = sc.add.graphics().setDepth(-60);
    c.objs.push(g);

    // 도로: 가로(3칸마다) / 세로(4칸마다)
    const roadH = ((cy % 3) + 3) % 3 === 0, roadV = ((cx % 4) + 4) % 4 === 0;
    const RW = 200;
    if (roadH) this.road(g, X, Y + S / 2 - RW / 2, S, RW, true, roadV);
    if (roadV) this.road(g, X + S / 2 - RW / 2, Y, RW, S, false, roadH);
    if (roadH && roadV) { // 교차로: 횡단보도
      const ix = X + S / 2 - RW / 2, iy = Y + S / 2 - RW / 2;
      g.fillStyle(0x0f111b, 1).fillRect(ix, iy, RW, RW);
      g.fillStyle(0xd8dbe8, 0.22);
      for (let i = 0; i < 8; i++) {
        g.fillRect(ix + 12 + i * 23, iy - 34, 12, 28); g.fillRect(ix + 12 + i * 23, iy + RW + 6, 12, 28);
        g.fillRect(ix - 34, iy + 12 + i * 23, 28, 12); g.fillRect(ix + RW + 6, iy + 12 + i * 23, 28, 12);
      }
    }

    // 금 간 자국
    const nCrack = 2 + Math.floor(R() * 3);
    for (let i = 0; i < nCrack; i++) {
      let x = X + R() * S, y = Y + R() * S, a = R() * Math.PI * 2;
      const pts = [{ x, y }];
      for (let j = 0; j < 5 + R() * 5; j++) {
        a += (R() - 0.5) * 1.2; const l = 8 + R() * 16; x += Math.cos(a) * l; y += Math.sin(a) * l; pts.push({ x, y });
        if (R() < 0.3) { const b = a + (R() < 0.5 ? 1 : -1) * (0.6 + R()); g.lineStyle(1, 0x05050a, 0.7).lineBetween(x, y, x + Math.cos(b) * 12, y + Math.sin(b) * 12); }
      }
      g.lineStyle(3, 0x05050a, 0.55).strokePoints(pts);
      g.lineStyle(1, 0x262a40, 0.6).strokePoints(pts.map(p => ({ x: p.x + 1, y: p.y + 1 })));
    }
    // 웅덩이 (네온 반사)
    if (R() < 0.35) {
      const px = X + R() * S, py = Y + R() * S, col = [G.PAL.cyan, G.PAL.pink, G.PAL.yellow][Math.floor(R() * 3)];
      g.fillStyle(0x090a12, 0.8).fillEllipse(px, py, 70 + R() * 50, 26 + R() * 14);
      g.fillStyle(col, 0.07).fillEllipse(px - 6, py - 2, 40, 10);
    }
    // 맨홀
    if (R() < 0.55) {
      const m = sc.add.image(X + 40 + R() * (S - 80), Y + 40 + R() * (S - 80), 'manhole').setDepth(-59).setRotation(R() * 6);
      c.objs.push(m);
    }
    // 네온 간판 조각
    if (R() < 0.45) {
      const sx = X + 60 + R() * (S - 120), sy = Y + 60 + R() * (S - 120);
      const key = 'neon_' + Math.floor(R() * G.NEON_COUNT);
      const rot = (R() - 0.5) * 0.5;
      const glow = sc.add.image(sx, sy, key).setDepth(-51).setScale(1.25).setRotation(rot).setBlendMode(Phaser.BlendModes.ADD);
      const img = sc.add.image(sx, sy, key).setDepth(-50).setRotation(rot);
      const s = { img, glow, base: 0.55 + R() * 0.25, phase: R() * 6, speed: 1 + R() * 2, flickT: R() * 5, flickN: 0, flickStep: 0 };
      c.objs.push(img, glow); c.signs.push(s); this.signs.push(s);
    }
    return c;
  }

  road(g, x, y, w, h, horiz, crossing) {
    g.fillStyle(0x0f111b, 1).fillRect(x, y, w, h);
    g.fillStyle(0x05050a, 0.8);
    if (horiz) { g.fillRect(x, y - 4, w, 4); g.fillRect(x, y + h, w, 4); } else { g.fillRect(x - 4, y, 4, h); g.fillRect(x + w, y, 4, h); }
    // 가장자리 흰 선
    g.fillStyle(0xd8dbe8, 0.25);
    if (horiz) { g.fillRect(x, y + 8, w, 3); g.fillRect(x, y + h - 11, w, 3); } else { g.fillRect(x + 8, y, 3, h); g.fillRect(x + w - 11, y, 3, h); }
    // 중앙 노란 점선
    g.fillStyle(G.PAL.yellow, 0.35);
    const len = horiz ? w : h;
    for (let i = 8; i < len; i += 64) {
      if (crossing && i > len / 2 - 140 && i < len / 2 + 140) continue;
      if (horiz) g.fillRect(x + i, y + h / 2 - 2, 34, 4); else g.fillRect(x + w / 2 - 2, y + i, 4, 34);
    }
  }
};
