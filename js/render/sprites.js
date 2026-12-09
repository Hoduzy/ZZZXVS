// ===================================================================
// 임시 도형 그래픽.
// 모든 게임 오브젝트는 "텍스처 키"로만 그래픽을 참조합니다.
// 나중에 도트 스프라이트로 바꿀 때는 js/assets.js 에 같은 키로 이미지를 등록하면
// 이 파일의 도형 텍스처 대신 그 이미지가 쓰입니다.
// ===================================================================
G.SpriteDefs = {
  char_lyra: { w: 44, h: 44, draw(g) {
    g.fillStyle(0x000000, 0.35).fillEllipse(22, 39, 30, 8);
    g.fillStyle(0x0b2b3a).fillCircle(22, 22, 17);
    g.fillStyle(0x39d0ff).fillCircle(22, 22, 14);
    g.fillStyle(0x1a6f8f).fillTriangle(10, 12, 18, 4, 20, 14);   // 머리 장식
    g.fillStyle(0xfff36b).fillTriangle(27, 4, 33, 14, 25, 13);   // 번개 안테나
    g.fillStyle(0xffffff).fillRoundedRect(22, 16, 13, 7, 3);     // 바이저(오른쪽 바라봄)
    g.fillStyle(0x0b2b3a).fillRect(31, 18, 3, 3);
    g.lineStyle(2, 0xe6fbff).strokeCircle(22, 22, 14);
  }},
  enemy_drone: { w: 28, h: 28, draw(g) {
    g.fillStyle(0x3a0b2c).fillPoints([{x:14,y:1},{x:27,y:14},{x:14,y:27},{x:1,y:14}], true);
    g.fillStyle(0xff4fa8).fillPoints([{x:14,y:4},{x:24,y:14},{x:14,y:24},{x:4,y:14}], true);
    g.fillStyle(0xffffff).fillCircle(14, 14, 4);
    g.fillStyle(0x3a0b2c).fillCircle(15, 14, 2);
  }},
  enemy_grunt: { w: 36, h: 36, draw(g) {
    g.fillStyle(0x3a120c).fillRoundedRect(1, 1, 34, 34, 8);
    g.fillStyle(0xd9502b).fillRoundedRect(4, 4, 28, 28, 6);
    g.fillStyle(0xffd2a0).fillRect(9, 13, 7, 4).fillRect(20, 13, 7, 4);
    g.fillStyle(0x3a120c).fillRect(10, 24, 16, 3);
  }},
  enemy_spitter: { w: 32, h: 32, draw(g) {
    g.fillStyle(0x0d3315).fillTriangle(16, 1, 31, 30, 1, 30);
    g.fillStyle(0x58e06a).fillTriangle(16, 6, 27, 27, 5, 27);
    g.fillStyle(0xeaffd0).fillCircle(16, 19, 4);
  }},
  enemy_charger: { w: 40, h: 40, draw(g) {
    g.fillStyle(0x3d2200).fillPoints([{x:2,y:6},{x:30,y:6},{x:39,y:20},{x:30,y:34},{x:2,y:34},{x:10,y:20}], true);
    g.fillStyle(0xff9a2a).fillPoints([{x:6,y:9},{x:28,y:9},{x:35,y:20},{x:28,y:31},{x:6,y:31},{x:13,y:20}], true);
    g.fillStyle(0xfff0c0).fillRect(24, 16, 5, 8);
  }},
  elite_brute: { w: 84, h: 84, draw(g) {
    const hex = (r, cx, cy) => { const p = []; for (let i = 0; i < 6; i++) { const a = Math.PI / 3 * i + Math.PI / 6; p.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r }); } return p; };
    g.fillStyle(0xffc040).fillPoints(hex(41, 42, 42), true);
    g.fillStyle(0x2a0f3d).fillPoints(hex(37, 42, 42), true);
    g.fillStyle(0x8a3dd6).fillPoints(hex(30, 42, 42), true);
    g.fillStyle(0xffe08a).fillRect(26, 34, 12, 6).fillRect(46, 34, 12, 6);
    g.fillStyle(0x2a0f3d).fillRect(28, 52, 28, 5);
  }},
  elite_warden: { w: 92, h: 92, draw(g) {
    const oct = (r) => { const p = []; for (let i = 0; i < 8; i++) { const a = Math.PI / 4 * i + Math.PI / 8; p.push({ x: 46 + Math.cos(a) * r, y: 46 + Math.sin(a) * r }); } return p; };
    g.fillStyle(0xffc040).fillPoints(oct(45), true);
    g.fillStyle(0x062a2e).fillPoints(oct(41), true);
    g.fillStyle(0x1fd1c4).fillPoints(oct(33), true);
    g.fillStyle(0xffffff).fillTriangle(46, 26, 60, 50, 32, 50);
    g.fillStyle(0x062a2e).fillCircle(46, 43, 5);
  }},
  boss_colossus: { w: 160, h: 160, draw(g) {
    g.fillStyle(0xff3b3b).fillCircle(80, 80, 79);
    g.fillStyle(0x16060a).fillCircle(80, 80, 73);
    g.fillStyle(0x5a0f1a).fillCircle(80, 80, 62);
    for (let i = 0; i < 8; i++) { const a = Math.PI / 4 * i; g.fillStyle(0xff3b3b).fillCircle(80 + Math.cos(a) * 66, 80 + Math.sin(a) * 66, 6); }
    g.fillStyle(0x16060a).fillCircle(80, 80, 32);
    g.fillStyle(0xff6060).fillCircle(80, 80, 22);
    g.fillStyle(0xffffff).fillCircle(86, 76, 8);
  }},
  proj_bolt: { w: 22, h: 10, draw(g) {
    g.fillStyle(0x39d0ff, 0.5).fillEllipse(11, 5, 22, 10);
    g.fillStyle(0xe6fbff).fillEllipse(13, 5, 14, 5);
  }},
  proj_enemy: { w: 16, h: 16, draw(g) {
    g.fillStyle(0xff2d6f, 0.45).fillCircle(8, 8, 8);
    g.fillStyle(0xffb0c8).fillCircle(8, 8, 4.5);
  }},
  orb: { w: 26, h: 26, draw(g) {
    g.fillStyle(0x39d0ff, 0.35).fillCircle(13, 13, 13);
    g.fillStyle(0x9ff3ff).fillCircle(13, 13, 8);
    g.fillStyle(0xffffff).fillCircle(11, 11, 3);
  }},
  gem_xp: { w: 12, h: 14, draw(g) {
    g.fillStyle(0x0a2a55).fillPoints([{x:6,y:0},{x:12,y:7},{x:6,y:14},{x:0,y:7}], true);
    g.fillStyle(0x4aa3ff).fillPoints([{x:6,y:2},{x:10,y:7},{x:6,y:12},{x:2,y:7}], true);
  }},
  gem_xp_big: { w: 16, h: 18, draw(g) {
    g.fillStyle(0x0a3a1a).fillPoints([{x:8,y:0},{x:16,y:9},{x:8,y:18},{x:0,y:9}], true);
    g.fillStyle(0x5cff8a).fillPoints([{x:8,y:3},{x:13,y:9},{x:8,y:15},{x:3,y:9}], true);
  }},
  gem_xp_huge: { w: 22, h: 24, draw(g) {
    g.fillStyle(0x2a0a3d).fillPoints([{x:11,y:0},{x:22,y:12},{x:11,y:24},{x:0,y:12}], true);
    g.fillStyle(0xc27cff).fillPoints([{x:11,y:3},{x:18,y:12},{x:11,y:21},{x:4,y:12}], true);
    g.fillStyle(0xffffff).fillCircle(9, 10, 2);
  }},
  pickup_film: { w: 20, h: 16, draw(g) {
    g.fillStyle(0x3a2200).fillRoundedRect(0, 0, 20, 16, 3);
    g.fillStyle(0xffa020).fillRoundedRect(1.5, 1.5, 17, 13, 2);
    g.fillStyle(0x3a2200);
    for (let i = 0; i < 4; i++) { g.fillRect(3 + i * 4, 2.5, 2, 2); g.fillRect(3 + i * 4, 11.5, 2, 2); }
    g.fillStyle(0xfff2c0).fillRect(4, 6, 12, 4);
  }},
  pickup_heal: { w: 18, h: 18, draw(g) {
    g.fillStyle(0x0b3317).fillCircle(9, 9, 9);
    g.fillStyle(0x5cff8a).fillRect(7, 3, 4, 12).fillRect(3, 7, 12, 4);
  }},
  pickup_magnet: { w: 20, h: 20, draw(g) {
    g.fillStyle(0x330b0b).fillCircle(10, 10, 10);
    g.lineStyle(4, 0xff4a4a).beginPath().arc(10, 9, 5, Math.PI, 0, true).strokePath();
    g.fillStyle(0xff4a4a).fillRect(3, 9, 4, 5).fillRect(13, 9, 4, 5);
    g.fillStyle(0xffffff).fillRect(3, 13, 4, 2).fillRect(13, 13, 4, 2);
  }},
  spark: { w: 26, h: 26, draw(g) {
    g.fillStyle(0xffffff).fillPoints([{x:13,y:0},{x:16,y:10},{x:26,y:13},{x:16,y:16},{x:13,y:26},{x:10,y:16},{x:0,y:13},{x:10,y:10}], true);
    g.fillStyle(0xfff36b).fillCircle(13, 13, 3);
  }},
  particle: { w: 6, h: 6, draw(g) { g.fillStyle(0xffffff).fillRect(0, 0, 6, 6); } },
  bg_tile: { w: 128, h: 128, draw(g) {
    g.fillStyle(0x0c0f1c).fillRect(0, 0, 128, 128);
    g.fillStyle(0x10142a).fillRect(0, 0, 64, 64).fillRect(64, 64, 64, 64);
    g.lineStyle(1, 0x1c2347).strokeRect(0, 0, 128, 128);
    g.lineStyle(1, 0x161b36).lineBetween(64, 0, 64, 128).lineBetween(0, 64, 128, 64);
    g.fillStyle(0x2a3366).fillRect(62, 62, 4, 4);
  }},
};

G.Sprites = {
  // 이미 로드된(실제 이미지) 키는 건너뛰고, 나머지만 도형으로 생성
  generateAll(scene) {
    for (const key in G.SpriteDefs) {
      if (scene.textures.exists(key)) continue;
      const def = G.SpriteDefs[key];
      const g = scene.make.graphics({ x: 0, y: 0, add: false });
      def.draw(g);
      g.generateTexture(key, def.w, def.h);
      g.destroy();
    }
  },
};
