// 적 충돌 검사용 공간 해시
G.SpatialGrid = class {
  constructor(size) { this.size = size; this.cells = new Map(); }
  clear() { this.cells.clear(); }
  key(cx, cy) { return (cx + 32768) * 65536 + (cy + 32768); }
  insert(e) {
    const k = this.key(Math.floor(e.x / this.size), Math.floor(e.y / this.size));
    let c = this.cells.get(k);
    if (!c) { c = []; this.cells.set(k, c); }
    c.push(e);
  }
  // (x,y) 반경 r 안에 "걸칠 수 있는" 적 후보
  query(x, y, r, out = []) {
    const s = this.size;
    const x0 = Math.floor((x - r) / s), x1 = Math.floor((x + r) / s);
    const y0 = Math.floor((y - r) / s), y1 = Math.floor((y + r) / s);
    for (let cx = x0; cx <= x1; cx++) for (let cy = y0; cy <= y1; cy++) {
      const c = this.cells.get(this.key(cx, cy));
      if (c) for (let i = 0; i < c.length; i++) out.push(c[i]);
    }
    return out;
  }
};
