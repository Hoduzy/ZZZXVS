// ===================================================================
// 코드로 그리는 텍스처 (Canvas 2D). 외부 이미지 없음.
// 모든 게임 오브젝트는 "텍스처 키"로만 그래픽을 참조합니다.
// js/assets.js 에 같은 키로 이미지를 등록하면 여기 그림 대신 그 이미지가 쓰입니다.
// 플레이어 도트 스프라이트는 render/pixelart.js 에 있습니다.
// ===================================================================
(function () {
  const A = G.Art;

  // 점들을 지나는 부드러운 닫힌 곡선
  const smooth = (pts, s = 1, ox = 0, oy = 0) => (ctx) => {
    const P = pts.map(([x, y]) => [x * s + ox, y * s + oy]);
    const n = P.length, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    let m = mid(P[n - 1], P[0]);
    ctx.moveTo(m[0], m[1]);
    for (let i = 0; i < n; i++) { const p = P[i], q = mid(P[i], P[(i + 1) % n]); ctx.quadraticCurveTo(p[0], p[1], q[0], q[1]); }
    ctx.closePath();
  };
  const poly = (pts, s = 1, ox = 0, oy = 0) => (ctx) => {
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x * s + ox, y * s + oy) : ctx.moveTo(x * s + ox, y * s + oy)));
    ctx.closePath();
  };
  const circle = (x, y, r) => (ctx) => ctx.arc(x, y, r, 0, Math.PI * 2);

  const BODY = '#13141f', DOTS = '#2b2f4d';
  // 에테리얼 몸통: 검은 외곽선 + 검은 몸 + 핵 색 테두리광 + 하프톤 그림자
  function etherBody(ctx, path, rim, box) {
    A.inked(ctx, path, BODY, 3);
    A.halftone(ctx, path, DOTS, box[0], box[1], box[2], box[3], 4, 1.7, 0.3);
    ctx.save(); ctx.beginPath(); path(ctx); ctx.clip();
    ctx.lineWidth = 3; ctx.strokeStyle = rim + '88'; ctx.beginPath(); path(ctx); ctx.stroke();
    ctx.restore();
  }
  function eyes(ctx, pts, color) {
    for (const [x, y, w] of pts) {
      ctx.fillStyle = color; ctx.shadowColor = color; ctx.shadowBlur = 6;
      ctx.beginPath(); ctx.ellipse(x, y, w, w * 0.45, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.shadowBlur = 0;
  }

  // ----- 적 디자인 (s = 배율) -----
  function drawDrone(ctx, s, core) {
    const pts = []; const cx = 18 * s, cy = 18 * s;
    for (let i = 0; i < 14; i++) { const a = (Math.PI * 2 * i) / 14 - Math.PI / 2, r = (i % 2 ? 9 : 14) * s; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    const path = poly(pts);
    etherBody(ctx, path, core, [0, 0, 36 * s, 36 * s]);
    A.core(ctx, cx, cy + 1 * s, 4.5 * s, core);
  }
  function drawGrunt(ctx, s, core, elite) {
    const hornL = poly([[12, 17], [7, 2], [19, 12]], s), hornR = poly([[34, 17], [39, 2], [27, 12]], s);
    A.inked(ctx, hornL, '#1f2133', 2.5); A.inked(ctx, hornR, '#1f2133', 2.5);
    if (elite) { // 엘리트: 왕관 가시 추가
      A.inked(ctx, poly([[19, 11], [23, 0], [27, 11]], s), '#1f2133', 2.5);
    }
    const body = smooth([[7, 43], [3, 28], [9, 15], [23, 9], [37, 15], [43, 28], [39, 43], [23, 45]], s);
    etherBody(ctx, body, core, [0, 0, 46 * s, 46 * s]);
    // 팔(갈고리)
    A.inked(ctx, poly([[5, 32], [0, 42], [9, 38]], s), BODY, 2);
    A.inked(ctx, poly([[41, 32], [46, 42], [37, 38]], s), BODY, 2);
    if (elite) { // 어깨 장갑판
      A.inked(ctx, poly([[6, 20], [16, 14], [17, 22], [8, 27]], s), '#2a2d48', 2);
      A.inked(ctx, poly([[40, 20], [30, 14], [29, 22], [38, 27]], s), '#2a2d48', 2);
    }
    eyes(ctx, [[17 * s, 19 * s, 3 * s], [29 * s, 19 * s, 3 * s]], core);
    A.core(ctx, 23 * s, 30 * s, 6 * s, core);
  }
  function drawSpitter(ctx, s, core, elite) {
    // 촉수 다리
    ctx.lineCap = 'round';
    for (const [x1, x2] of [[13, 6], [20, 20], [27, 34]]) {
      ctx.beginPath(); ctx.moveTo(x1 * s, 28 * s); ctx.quadraticCurveTo(((x1 + x2) / 2 + 4) * s, 37 * s, x2 * s, 44 * s);
      ctx.lineWidth = 6 * s; ctx.strokeStyle = A.INK; ctx.stroke();
      ctx.lineWidth = 3 * s; ctx.strokeStyle = BODY; ctx.stroke();
    }
    const head = smooth([[20, 3], [33, 9], [37, 21], [29, 32], [11, 32], [3, 21], [7, 9]], s);
    etherBody(ctx, head, core, [0, 0, 40 * s, 34 * s]);
    if (elite) {
      for (const [x, y, a] of [[6, 10, -1], [34, 10, 1], [20, 2, 0]]) A.inked(ctx, poly([[x - 3, y + 3], [x + a * 6, y - 9], [x + 3, y + 3]], s), '#1f2133', 2.5);
    }
    // 입 = 핵
    ctx.fillStyle = A.INK; ctx.beginPath(); ctx.arc(20 * s, 19 * s, 8.5 * s, 0, Math.PI * 2); ctx.fill();
    A.core(ctx, 20 * s, 19 * s, 5.5 * s, core);
    for (let i = 0; i < 8; i++) { // 이빨
      const a = (Math.PI * 2 * i) / 8; ctx.fillStyle = '#e8e8f0';
      ctx.beginPath(); ctx.moveTo(20 * s + Math.cos(a) * 8.5 * s, 19 * s + Math.sin(a) * 8.5 * s);
      ctx.lineTo(20 * s + Math.cos(a + 0.2) * 6 * s, 19 * s + Math.sin(a + 0.2) * 6 * s);
      ctx.lineTo(20 * s + Math.cos(a - 0.2) * 6 * s, 19 * s + Math.sin(a - 0.2) * 6 * s); ctx.fill();
    }
  }
  function drawCharger(ctx, s, core) {
    for (const p of [[[16, 9], [20, 0], [26, 8]], [[24, 8], [30, 0], [34, 10]]]) A.inked(ctx, poly(p, s), '#1f2133', 2.5);
    A.inked(ctx, poly([[39, 17], [50, 8], [45, 23]], s), '#e9e6f2', 2.5);
    A.inked(ctx, poly([[39, 29], [50, 38], [45, 23]], s), '#e9e6f2', 2.5);
    const body = smooth([[3, 23], [9, 9], [27, 6], [42, 14], [47, 23], [42, 32], [27, 39], [9, 37]], s);
    etherBody(ctx, body, core, [0, 0, 50 * s, 44 * s]);
    eyes(ctx, [[38 * s, 19 * s, 2.6 * s], [38 * s, 27 * s, 2.6 * s]], '#ffffff');
    A.core(ctx, 22 * s, 23 * s, 6 * s, core);
  }

  G.SpriteDefs = {
    // ---------------- 일반 적: 검은 몸 + 빛나는 핵 (빨강/보라/주황)
    enemy_drone:   { w: 36, h: 36, draw: (c) => drawDrone(c, 1, '#ff2e4d') },
    enemy_grunt:   { w: 46, h: 46, draw: (c) => drawGrunt(c, 1, '#b04dff') },
    enemy_spitter: { w: 40, h: 46, draw: (c) => drawSpitter(c, 1, '#ff8a1f') },
    enemy_charger: { w: 50, h: 44, draw: (c) => drawCharger(c, 1, '#ff2e4d') },
    // ---------------- 엘리트: 일반 적의 2배 크기 + 장식
    elite_brute:   { w: 92, h: 92, draw: (c) => drawGrunt(c, 2, '#b04dff', true) },
    elite_warden:  { w: 80, h: 92, draw: (c) => drawSpitter(c, 2, '#ff8a1f', true) },
    // ---------------- 보스
    boss_colossus: { w: 184, h: 184, draw(ctx) {
      const cx = 92, cy = 96;
      // 등 뒤 가시 왕관
      for (let i = 0; i < 11; i++) {
        const a = -Math.PI + (Math.PI * i) / 10, r1 = 62, r2 = i % 2 ? 84 : 92;
        A.inked(ctx, poly([[cx + Math.cos(a - 0.12) * r1, cy + Math.sin(a - 0.12) * r1], [cx + Math.cos(a) * r2, cy + Math.sin(a) * r2], [cx + Math.cos(a + 0.12) * r1, cy + Math.sin(a + 0.12) * r1]]), '#1f2133', 3);
      }
      const body = smooth([[92, 22], [140, 38], [164, 84], [150, 140], [116, 170], [68, 170], [34, 140], [20, 84], [44, 38]]);
      etherBody(ctx, body, '#ff2e4d', [0, 0, 184, 184]);
      // 갈라진 금 (빛)
      ctx.save(); ctx.beginPath(); body(ctx); ctx.clip();
      ctx.strokeStyle = '#ff2e88'; ctx.lineWidth = 2; ctx.shadowColor = '#ff2e88'; ctx.shadowBlur = 8;
      for (const pl of [[[92, 96], [60, 70], [48, 44]], [[92, 96], [130, 64], [140, 40]], [[92, 96], [70, 140], [60, 168]], [[92, 96], [122, 136], [130, 166]]]) {
        ctx.beginPath(); pl.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
      }
      ctx.restore();
      // 팔
      A.inked(ctx, smooth([[24, 110], [4, 130], [8, 160], [26, 150], [40, 124]]), BODY, 3);
      A.inked(ctx, smooth([[160, 110], [180, 130], [176, 160], [158, 150], [144, 124]]), BODY, 3);
      eyes(ctx, [[70, 62, 7], [114, 62, 7]], '#ff2e88');
      for (const [x, y] of [[52, 112], [132, 112], [92, 150]]) A.core(ctx, x, y, 5, '#ff2e88');
      A.core(ctx, cx, cy, 15, '#ff2e4d');
    }},

    // ---------------- 투사체 / 픽업
    proj_bolt: { w: 30, h: 14, draw(ctx) {
      const g = ctx.createLinearGradient(0, 0, 30, 0);
      g.addColorStop(0, '#00e5ff00'); g.addColorStop(0.5, '#00e5ffaa'); g.addColorStop(1, '#00e5ff');
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(15, 7, 15, 6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(19, 7, 9, 2.6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f5e400'; ctx.beginPath(); ctx.arc(27, 7, 2.6, 0, Math.PI * 2); ctx.fill();
    }},
    proj_enemy: { w: 20, h: 20, draw(ctx) {
      A.core(ctx, 10, 10, 5, '#ff2e88');
      ctx.lineWidth = 2.5; ctx.strokeStyle = A.INK; ctx.beginPath(); ctx.arc(10, 10, 6.5, 0, Math.PI * 2); ctx.stroke();
    }},
    orb: { w: 32, h: 32, draw(ctx) {
      const g = ctx.createRadialGradient(16, 16, 2, 16, 16, 16);
      g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, '#00e5ff'); g.addColorStop(1, '#00e5ff00');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(16, 16, 16, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#f5e400'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(6, 12); ctx.lineTo(11, 15); ctx.lineTo(8, 18); ctx.lineTo(14, 21); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(26, 10); ctx.lineTo(21, 14); ctx.lineTo(25, 16); ctx.lineTo(20, 22); ctx.stroke();
    }},
    gem_xp: { w: 16, h: 18, draw(ctx) {
      A.inked(ctx, poly([[8, 2], [14, 9], [8, 16], [2, 9]]), '#00e5ff', 1.6);
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(8, 4); ctx.lineTo(11, 9); ctx.lineTo(8, 9); ctx.fill();
    }},
    gem_xp_big: { w: 20, h: 22, draw(ctx) {
      A.inked(ctx, poly([[10, 2], [18, 11], [10, 20], [2, 11]]), '#f5e400', 2);
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(10, 5); ctx.lineTo(14, 11); ctx.lineTo(10, 11); ctx.fill();
    }},
    gem_xp_huge: { w: 26, h: 28, draw(ctx) {
      A.inked(ctx, poly([[13, 2], [24, 14], [13, 26], [2, 14]]), '#ff2e88', 2.2);
      A.halftone(ctx, poly([[13, 2], [24, 14], [13, 26], [2, 14]]), '#a0105a', 0, 0, 26, 28, 3, 1.1, 0.4);
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(13, 6); ctx.lineTo(18, 14); ctx.lineTo(13, 14); ctx.fill();
    }},
    pickup_film: { w: 24, h: 20, draw(ctx) {
      A.inked(ctx, (c) => c.rect(3, 3, 18, 14), '#f5e400', 2);
      ctx.fillStyle = A.INK;
      for (let i = 0; i < 4; i++) { ctx.fillRect(5 + i * 4, 4.5, 2, 2); ctx.fillRect(5 + i * 4, 13.5, 2, 2); }
      ctx.fillStyle = '#ff2e88'; ctx.fillRect(6, 8, 12, 4);
    }},
    pickup_heal: { w: 22, h: 22, draw(ctx) {
      const heart = (c) => { c.moveTo(11, 19); c.bezierCurveTo(-2, 10, 4, 1, 11, 7); c.bezierCurveTo(18, 1, 24, 10, 11, 19); c.closePath(); };
      A.inked(ctx, heart, '#ff2e88', 2);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(9.5, 8, 3, 8); ctx.fillRect(7, 10.5, 8, 3);
    }},
    pickup_magnet: { w: 24, h: 24, draw(ctx) {
      ctx.lineCap = 'butt';
      ctx.lineWidth = 9; ctx.strokeStyle = A.INK; ctx.beginPath(); ctx.arc(12, 11, 6, Math.PI, 0); ctx.lineTo(18, 20); ctx.moveTo(6, 11); ctx.lineTo(6, 20); ctx.stroke();
      ctx.lineWidth = 5; ctx.strokeStyle = '#f5e400'; ctx.beginPath(); ctx.arc(12, 11, 6, Math.PI, 0); ctx.lineTo(18, 17); ctx.moveTo(6, 11); ctx.lineTo(6, 17); ctx.stroke();
      ctx.fillStyle = '#00e5ff'; ctx.fillRect(3.5, 17, 5, 3.5); ctx.fillRect(15.5, 17, 5, 3.5);
    }},
    spark: { w: 32, h: 32, draw(ctx) {
      const st = poly([[16, 1], [19, 13], [31, 16], [19, 19], [16, 31], [13, 19], [1, 16], [13, 13]]);
      ctx.shadowColor = '#f5e400'; ctx.shadowBlur = 6;
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); st(ctx); ctx.fill();
      ctx.shadowBlur = 0; ctx.fillStyle = '#f5e400'; ctx.beginPath(); ctx.arc(16, 16, 3, 0, Math.PI * 2); ctx.fill();
    }},
    particle: { w: 6, h: 6, draw(ctx) { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 6, 6); } },
    dot: { w: 12, h: 12, draw(ctx) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(6, 6, 5.5, 0, Math.PI * 2); ctx.fill(); } },
    shadow: { w: 40, h: 14, draw(ctx) {
      const g = ctx.createRadialGradient(20, 7, 1, 20, 7, 20);
      g.addColorStop(0, 'rgba(0,0,0,0.55)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.save(); ctx.scale(1, 0.35); ctx.beginPath(); ctx.arc(20, 20, 20, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }},
    // 만화 효과음 뒤 폭발 별
    burst: { w: 72, h: 72, draw(ctx) {
      const pts = []; const R = A.rand(7);
      for (let i = 0; i < 18; i++) { const a = (Math.PI * 2 * i) / 18, r = i % 2 ? 20 + R() * 4 : 32 + R() * 3; pts.push([36 + Math.cos(a) * r, 36 + Math.sin(a) * r]); }
      A.inked(ctx, poly(pts), '#ffffff', 3);
      A.halftone(ctx, poly(pts), '#f5e400', 0, 0, 72, 72, 4, 1.8, 0);
    }},
    // 하프톤 패턴 타일 (레벨업 플래시 등)
    halftone: { w: 24, h: 24, draw(ctx) {
      ctx.fillStyle = '#ffffff';
      for (const [x, y] of [[6, 6], [18, 18]]) { ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill(); }
    }},
    vignette: { w: 256, h: 256, draw(ctx) {
      const g = ctx.createRadialGradient(128, 128, 70, 128, 128, 182);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.7, 'rgba(0,0,0,0.12)'); g.addColorStop(1, 'rgba(0,0,0,0.42)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256);
    }},
    manhole: { w: 60, h: 60, draw(ctx) {
      A.inked(ctx, circle(30, 30, 25), '#232638', 2);
      ctx.strokeStyle = '#11131e'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(30, 30, 19, 0, Math.PI * 2); ctx.stroke();
      ctx.save(); ctx.beginPath(); ctx.arc(30, 30, 18, 0, Math.PI * 2); ctx.clip();
      for (let i = -40; i < 40; i += 6) { ctx.beginPath(); ctx.moveTo(30 + i, 0); ctx.lineTo(30 + i + 40, 60); ctx.stroke(); ctx.beginPath(); ctx.moveTo(30 + i, 60); ctx.lineTo(30 + i + 40, 0); ctx.stroke(); }
      ctx.restore();
      ctx.fillStyle = '#3a3e58'; ctx.beginPath(); ctx.arc(24, 22, 3, 0, Math.PI * 2); ctx.fill();
    }},
    // 바닥: 어두운 아스팔트 타일
    bg_tile: { w: 256, h: 256, draw(ctx) {
      const R = A.rand(1234);
      ctx.fillStyle = '#12141f'; ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 2600; i++) { // 골재 알갱이
        const x = R() * 256, y = R() * 256, v = R();
        ctx.fillStyle = v < 0.5 ? '#0c0e17' : v < 0.85 ? '#191c2b' : '#23273a';
        const s = v > 0.97 ? 2 : 1; ctx.fillRect(x, y, s, s);
      }
      for (let i = 0; i < 6; i++) { // 얼룩
        const x = R() * 256, y = R() * 256, r = 14 + R() * 30;
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, 'rgba(8,9,15,0.35)'); g.addColorStop(1, 'rgba(8,9,15,0)');
        ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }
      // 타일 이음매
      ctx.fillStyle = '#0a0b12'; ctx.fillRect(0, 0, 256, 2); ctx.fillRect(0, 0, 2, 256); ctx.fillRect(0, 128, 256, 1); ctx.fillRect(128, 0, 1, 256);
      ctx.fillStyle = '#1b1e2e'; ctx.fillRect(0, 2, 256, 1); ctx.fillRect(2, 0, 1, 256);
    }},
  };

  // 네온 간판 조각 (오리지널 문구/기호만)
  const NEON = [
    { text: 'OPEN', color: '#ff2e88', w: 120, h: 56 },
    { text: '24H', color: '#00e5ff', w: 96, h: 56 },
    { text: 'NOODLE', color: '#f5e400', w: 150, h: 56 },
    { text: '야식', color: '#ff2e88', w: 100, h: 60, kr: true },
    { text: 'PULSE', color: '#00e5ff', w: 130, h: 56 },
    { text: '수리', color: '#f5e400', w: 96, h: 60, kr: true },
    { text: '➜', color: '#ff2e88', w: 80, h: 56 },
    { text: 'BAR', color: '#00e5ff', w: 100, h: 56 },
  ];
  NEON.forEach((n, i) => {
    G.SpriteDefs['neon_' + i] = { w: n.w, h: n.h, draw(ctx, w, h) {
      ctx.fillStyle = 'rgba(5,5,10,0.85)'; ctx.strokeStyle = '#05050a'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.rect(6, 6, w - 12, h - 12); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = n.color + '66'; ctx.lineWidth = 1.5; ctx.strokeRect(10, 10, w - 20, h - 20);
      A.glowText(ctx, n.text, w / 2, h / 2 + 2, n.kr ? 28 : 32, n.color, n.kr ? G.CONFIG.FONT_KR : G.CONFIG.FONT);
    }};
  });
  G.NEON_COUNT = NEON.length;

  G.Sprites = {
    // 이미 로드된(실제 이미지) 키는 건너뛰고, 나머지만 코드로 그림
    generateAll(scene) {
      for (const key in G.SpriteDefs) {
        if (scene.textures.exists(key)) continue;
        const def = G.SpriteDefs[key];
        const tex = scene.textures.createCanvas(key, def.w, def.h);
        def.draw(tex.context, def.w, def.h);
        tex.refresh();
      }
      for (const key in G.PixelArt.characters) G.PixelArt.build(scene, key);
    },
  };
})();
