// ===================================================================
// 도트 캐릭터 엔진 (코드 안 픽셀 배열 → 캔버스 텍스처)
//
//  - 캐릭터 정의(팔레트, 파츠 배열, 프레임 표)는 js/render/noa.js 에 있습니다.
//  - 문자 1개 = 1픽셀. '.' = 투명. 팔레트에 없는 특수 문자:
//      Z = 경고 테이프 줄무늬 (팔레트 Y / B 를 3픽셀씩 사선으로 번갈아 칠함)
//      T = 마름모 무늬 타이츠 (팔레트 B 바탕에 C 마름모)
//  - 파츠마다 바깥쪽에 검정 1픽셀 외곽선(K)을 자동으로 그립니다.
//  - 프레임은 파츠를 오프셋만큼 옮겨 겹친 뒤, 필요하면 기울이기(shear) / 회전(rot)을 적용합니다.
//  - 영화(cinema) 단계별 장식은 단계(tier)마다 변형 텍스처를 따로 만들어 둡니다.
// ===================================================================
G.PLAYER_SCALE = 1.5;   // 48px 도트를 게임 화면에서 키우는 배율

G.PixelArt = {
  characters: {},   // noa.js 에서 등록

  // ---------------------------------------------------------------- 격자 유틸
  grid(w, h) { return { w, h, px: new Array(w * h).fill(null) }; },
  get(g, x, y) { return x < 0 || y < 0 || x >= g.w || y >= g.h ? null : g.px[y * g.w + x]; },
  set(g, x, y, c) { if (x >= 0 && y >= 0 && x < g.w && y < g.h) g.px[y * g.w + x] = c; },
  solid(ch) { return ch && ch !== '.' && ch !== ' '; },

  // 특수 무늬 문자 → 실제 팔레트 문자
  pattern(ch, x, y) {
    if (ch === 'Z') return (x + y) % 6 < 3 ? 'Y' : 'B';                    // 경고 테이프
    if (ch === 'T') return ((x + y) & 3) === 0 && ((x - y + 400) & 3) === 0 ? 'C' : 'B'; // 마름모
    return ch;
  },

  // 파츠(문자열 배열)를 격자에 찍기. outline=true 면 바깥쪽 1px 검정 테두리
  stamp(g, rows, ox, oy, outline = true) {
    if (!rows) return;
    const at = (x, y) => y >= 0 && y < rows.length && x >= 0 && x < rows[y].length && this.solid(rows[y][x]);
    if (outline) {
      for (let y = 0; y < rows.length; y++) for (let x = 0; x < rows[y].length; x++) {
        if (!at(x, y)) continue;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!at(x + dx, y + dy)) this.set(g, ox + x + dx, oy + y + dy, 'K');
      }
    }
    for (let y = 0; y < rows.length; y++) for (let x = 0; x < rows[y].length; x++) {
      if (at(x, y)) this.set(g, ox + x, oy + y, this.pattern(rows[y][x], x, y));
    }
  },

  // 일부 영역 덮어쓰기(눈 · 입 · 장식). '.' 은 건너뜀
  patch(g, rows, ox, oy) {
    if (!rows) return;
    for (let y = 0; y < rows.length; y++) for (let x = 0; x < rows[y].length; x++) {
      if (this.solid(rows[y][x])) this.set(g, ox + x, oy + y, rows[y][x]);
    }
  },

  // 실루엣 바깥에 외곽선 보강 (기울이기 · 회전 후 끊긴 선 메우기)
  reoutline(g) {
    const add = [];
    for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
      if (this.get(g, x, y)) continue;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const c = this.get(g, x + dx, y + dy);
        if (c && c !== 'K') { add.push([x, y]); break; }
      }
    }
    for (const [x, y] of add) this.set(g, x, y, 'K');
    return g;
  },

  // 가로 기울이기: 바닥(by) 기준 위로 갈수록 k 만큼 밀림 (+ = 앞으로 숙임)
  shear(g, k, by) {
    const o = this.grid(g.w, g.h);
    for (let y = 0; y < g.h; y++) {
      const s = Math.round((by - y) * k);
      for (let x = 0; x < g.w; x++) this.set(o, x + s, y, this.get(g, x, y));
    }
    return o;
  },

  // 회전 (최근접 샘플링). 회전 후 바닥(by)에 닿고 가로 가운데 오도록 다시 맞춤
  rotate(g, deg, px, py, by) {
    const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
    const pad = g.w, tmp = this.grid(g.w + pad * 2, g.h + pad * 2);
    for (let y = 0; y < tmp.h; y++) for (let x = 0; x < tmp.w; x++) {
      const dx = x - pad - px, dy = y - pad - py;
      const v = this.get(g, Math.round(c * dx + s * dy + px), Math.round(-s * dx + c * dy + py));
      if (v) this.set(tmp, x, y, v);
    }
    let x0 = 1e9, x1 = -1, y1 = -1;
    for (let y = 0; y < tmp.h; y++) for (let x = 0; x < tmp.w; x++) if (this.get(tmp, x, y)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    const o = this.grid(g.w, g.h), sx = Math.round(g.w / 2 - (x0 + x1) / 2), sy = by - y1;
    for (let y = 0; y < tmp.h; y++) for (let x = 0; x < tmp.w; x++) { const v = this.get(tmp, x, y); if (v) this.set(o, x + sx, y + sy, v); }
    return o;
  },

  // ---------------------------------------------------------------- 프레임 조립
  // spec: { head:[dx,dy], body:[dx,dy], arms:[[dx,dy],[dx,dy]], feet:[[dx,dy],[dx,dy]], pack:[dx,dy],
  //         eyes:'open', mouth:'flat', shear:0, rot:0, white:false }
  compose(key, spec, tier) {
    const P = this.characters[key], L = P.layout, parts = P.parts;
    const g = this.grid(P.size, P.size);
    const o = (v) => v || [0, 0];
    const b = o(spec.body), h = o(spec.head), pk = o(spec.pack);
    const ft = spec.feet || [], ar = spec.arms || [];
    const f0 = o(ft[0]), f1 = o(ft[1]), a0 = o(ar[0]), a1 = o(ar[1]);

    // 뒤 → 앞 순서
    const px = L.pack[0] + pk[0] + b[0], py = L.pack[1] + pk[1] + b[1];
    this.stamp(g, parts.pack, px, py);
    if (tier >= 6) this.patch(g, P.deco.packGold, px, py);
    this.stamp(g, parts.arm, L.arm0[0] + a0[0] + b[0], L.arm0[1] + a0[1] + b[1]);            // 뒤쪽 팔
    [[L.leg0, f0], [L.leg1, f1]].forEach(([lx, f]) => {                                   // 다리(타이츠)
      const top = L.hip + b[1], rows = [];
      for (let y = top; y < L.boot[1] + f[1] + 1; y++) rows.push('TTT');
      this.stamp(g, rows, lx + f[0], top);
    });
    this.stamp(g, parts.boot, L.boot0[0] + f0[0], L.boot[1] + f0[1]);
    this.stamp(g, parts.boot, L.boot1[0] + f1[0], L.boot[1] + f1[1]);
    this.stamp(g, parts.skirt, L.skirt[0] + b[0], L.skirt[1] + b[1]);
    this.stamp(g, parts.body, L.body[0] + b[0], L.body[1] + b[1]);
    this.stamp(g, parts.arm, L.arm1[0] + a1[0] + b[0], L.arm1[1] + a1[1] + b[1]);            // 앞쪽 팔
    const hx = L.head[0] + h[0], hy = L.head[1] + h[1];
    this.stamp(g, parts.head, hx, hy);
    const E = P.eyes[spec.eyes || 'open'];
    this.patch(g, E[0], hx + L.eye0[0], hy + L.eye0[1]);
    this.patch(g, E[1], hx + L.eye1[0], hy + L.eye1[1]);
    this.patch(g, P.mouths[spec.mouth || 'flat'], hx + L.mouth[0], hy + L.mouth[1]);
    if (tier >= 1) this.patch(g, P.deco.pin, hx + L.pin[0], hy + L.pin[1]);
    if (tier >= 3) this.patch(g, P.deco.phoneLine, hx + L.phone[0], hy + L.phone[1]);

    let out = g;
    if (spec.shear) out = this.reoutline(this.shear(out, spec.shear, L.ground));
    if (spec.rot) out = this.reoutline(this.rotate(out, spec.rot, L.pivot[0], L.pivot[1], L.ground));
    if (spec.white) out.px = out.px.map(c => (c && c !== 'K' ? 'W' : c));
    return out;
  },

  // 문자열 배열 그림(초상화 · 일러스트) → 격자 (+ 영화 단계 장식)
  fromRows(rows, deco, tier) {
    const g = this.grid(rows[0].length, rows.length);
    rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (this.solid(r[x])) this.set(g, x, y, this.pattern(r[x], x, y)); });
    for (const d of deco || []) {
      if (tier < d.tier) continue;
      if (d.swap) for (let y = d.swap.y0; y <= d.swap.y1; y++) for (let x = d.swap.x0; x <= d.swap.x1; x++) {
        const c = this.get(g, x, y); if (d.swap.map[c]) this.set(g, x, y, d.swap.map[c]);
      }
      if (d.rows) this.patch(g, d.rows, d.x, d.y);
    }
    return g;
  },

  // 격자 → 캔버스 (scale 배)
  paint(ctx, g, pal, x0, y0, scale = 1) {
    for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
      const c = g.px[y * g.w + x];
      if (!c) continue;
      ctx.fillStyle = pal[c] || '#ff00ff';
      ctx.fillRect(x0 + x * scale, y0 + y * scale, scale, scale);
    }
  },

  // ---------------------------------------------------------------- 텍스처 키
  TIERS: [0, 1, 3, 6],   // 장식이 바뀌는 영화 단계
  tierOf(cinema) { return cinema >= 6 ? 6 : cinema >= 3 ? 3 : cinema >= 1 ? 1 : 0; },
  skinKey(base, cinema) { const t = this.tierOf(cinema || 0); return t ? `${base}_c${t}` : base; },
  faceKey(base, expr, cinema) { return `${base}_face_${expr}_${this.tierOf(cinema || 0)}`; },
  illustKey(base, cinema) { return `${base}_illust_${this.tierOf(cinema || 0)}`; },

  // ---------------------------------------------------------------- Phaser 텍스처 + 애니메이션 생성
  build(scene, key) {
    const P = this.characters[key];
    if (!P) return;
    const S = P.size, names = Object.keys(P.frames), pal = P.palette;
    for (const tier of this.TIERS) {
      const tk = tier ? `${key}_c${tier}` : key;
      if (!scene.textures.exists(tk)) {
        const tex = scene.textures.createCanvas(tk, S * names.length, S);
        names.forEach((n, i) => {
          this.paint(tex.context, this.compose(key, P.frames[n], tier), pal, i * S, 0);
          tex.add(n, 0, i * S, 0, S, S);
        });
        tex.refresh();
        tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
      }
      for (const an in P.anims) {
        const ak = `${tk}_${an}`;
        if (scene.anims.exists(ak)) continue;
        const a = P.anims[an];
        scene.anims.create({
          key: ak, repeat: a.repeat === undefined ? -1 : a.repeat, frameRate: a.rate,
          frames: a.frames.map(f => (Array.isArray(f) ? { key: tk, frame: f[0], duration: f[1] } : { key: tk, frame: f })),
        });
      }
      if (P.portrait) for (const expr in P.portrait.faces) this.bake(scene, this.faceKey(key, expr, tier), P.portrait.faces[expr], P.portrait.deco, tier, pal);
      if (P.illust) this.bake(scene, this.illustKey(key, tier), P.illust.rows, P.illust.deco, tier, pal);
    }
  },

  bake(scene, tk, rows, deco, tier, pal) {
    if (scene.textures.exists(tk)) return;
    const g = this.fromRows(rows, deco, tier);
    const tex = scene.textures.createCanvas(tk, g.w, g.h);
    this.paint(tex.context, g, pal, 0, 0, 1);
    tex.refresh();
    tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
  },
};
