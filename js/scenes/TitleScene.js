// 시작 화면: 천천히 흘러가는 밤거리 위에 로고 + 캐릭터
class TitleScene extends Phaser.Scene {
  constructor() { super('Title'); }
  init() { this.starting = false; }
  create() {
    this.clock = 0;
    this.build();
    this.scale.on('resize', this.rebuild, this);
    this.events.once('shutdown', () => this.scale.off('resize', this.rebuild, this));
    this.input.keyboard.once('keydown-ENTER', () => this.start());
    this.input.keyboard.once('keydown-SPACE', () => this.start());
  }
  rebuild() { this.children.removeAll(true); this.build(); }
  update(t, d) {
    const dt = Math.min(d, 50) / 1000;
    this.clock += dt;
    const cam = this.cameras.main;
    cam.scrollX += 22 * dt; cam.scrollY += 8 * dt;
    this.bg.tilePositionX = cam.scrollX; this.bg.tilePositionY = cam.scrollY;
    this.world.update(dt);
  }
  build() {
    const w = this.scale.width, h = this.scale.height, cx = w / 2, P = G.PAL;
    const ch = G.Data.characters.lyra;
    this.bg = this.add.tileSprite(0, 0, w, h, 'bg_tile').setOrigin(0).setScrollFactor(0).setDepth(-100);
    this.world = new G.WorldDeco(this);
    this.world.update(0);
    const first = this.children.list.length;

    const s = Math.min(1, w / 760, h / 640);
    this.add.image(0, 0, 'vignette').setOrigin(0).setDisplaySize(w, h);
    const g = this.add.graphics();
    g.fillStyle(P.ink, 0.55).fillRect(0, 0, w, h);
    G.Art.dotTile(this, 0, h * 0.62, w, h * 0.38, P.pink, 0.07, 12, 2.2);

    // 로고 (오리지널): 기울어진 검은 리본 + 노랑 PULSE + 청록 DISTRICT + 번개 사선
    const ly = h * 0.16, lw = Math.min(620, w - 30), lh = 120 * s;
    g.fillStyle(P.ink, 1).fillPoints(G.Art.para(cx - lw / 2 + 8, ly - lh / 2 + 8, lw, lh, 40 * s), true);
    g.fillStyle(P.bg1, 1).fillPoints(G.Art.para(cx - lw / 2, ly - lh / 2, lw, lh, 40 * s), true);
    G.Art.dotTile(this, cx - lw / 2 + 40 * s, ly - lh / 2, lw - 40 * s, lh, P.cyan, 0.08, 9, 1.8);
    const g2 = this.add.graphics();
    g2.lineStyle(4, P.pink, 1).strokePoints(G.Art.para(cx - lw / 2, ly - lh / 2, lw, lh, 40 * s), true, true);
    g2.fillStyle(P.yellow, 1).fillPoints([{ x: cx + lw * 0.28, y: ly - lh * 0.62 }, { x: cx + lw * 0.2, y: ly + 2 }, { x: cx + lw * 0.26, y: ly + 2 }, { x: cx + lw * 0.18, y: ly + lh * 0.62 }, { x: cx + lw * 0.34, y: ly - 6 }, { x: cx + lw * 0.28, y: ly - 6 }, { x: cx + lw * 0.36, y: ly - lh * 0.62 }], true);
    G.UI.text(this, cx + 4, ly - 14 * s + 4, 'PULSE', 92 * s, P.css.pink, { strokeThickness: 0 }).setOrigin(0.5).setRotation(-0.05);
    G.UI.text(this, cx, ly - 14 * s, 'PULSE', 92 * s, P.css.yellow, { strokeThickness: Math.max(5, 9 * s) }).setOrigin(0.5).setRotation(-0.05);
    G.UI.text(this, cx + 20 * s, ly + 38 * s, 'DISTRICT', 42 * s, P.css.cyan, { strokeThickness: Math.max(4, 6 * s) }).setOrigin(0.5).setRotation(-0.05);
    G.UI.text(this, cx, ly + lh / 2 + 24, '15분 생존 프로토콜', Math.max(16, 22 * s), '#ffffff').setOrigin(0.5);

    // 캐릭터
    const py = h * 0.47;
    this.add.image(cx, py + 46 * s, 'shadow').setScale(3 * s);
    const spr = this.add.sprite(cx, py, ch.sprite, 0).setScale(4.2 * s).play(ch.sprite + '_walk');
    this.tweens.add({ targets: spr, y: py - 4, yoyo: true, repeat: -1, duration: 700, ease: 'Sine.easeInOut' });
    G.UI.text(this, cx, py + 84 * s, ch.name, Math.max(20, 30 * s), P.css.yellow).setOrigin(0.5);
    G.UI.text(this, cx, py + 84 * s + 30, ch.title, Math.max(12, 15 * s), P.css.dim).setOrigin(0.5);
    const kit = `무기: ${ch.weapon.name}   스킬: ${ch.skills.map(x => x.name).join(' · ')}`;
    G.UI.text(this, cx, py + 84 * s + 52, kit, Math.max(12, 14 * s), '#d8dcf5', { align: 'center', wordWrap: { width: w - 30 } }).setOrigin(0.5, 0);

    const btn = G.UI.button(this, cx, h * 0.78, 260, 62, 'START  ·  게임 시작', () => this.start(), { size: 24, border: P.yellow });
    this.tweens.add({ targets: btn, scale: 1.04, yoyo: true, repeat: -1, duration: 700, ease: 'Sine.easeInOut' });

    const touch = this.sys.game.device.input.touch;
    const help = touch
      ? '왼쪽 화면 드래그: 이동  ·  회피 버튼: 대시\n적이 노랗게 번쩍일 때 회피 → 극한 회피!  ·  필름을 모아 가챠'
      : 'WASD / 방향키: 이동  ·  SPACE / SHIFT: 회피  ·  G: 가챠\n적이 노랗게 번쩍일 때 회피 → 극한 회피!  ·  필름을 모아 가챠';
    G.UI.text(this, cx, h * 0.87, help, Math.max(12, 14 * s), P.css.dim, { align: 'center', wordWrap: { width: w - 20 } }).setOrigin(0.5, 0);

    this.children.list.slice(first).forEach(o => o.setScrollFactor && o.setScrollFactor(0, 0, true));
  }
  start() {
    if (this.starting) return;
    this.starting = true;
    this.cameras.main.fadeOut(250, 0, 0, 0);
    this.time.delayedCall(260, () => this.scene.start('Game', { charId: 'lyra' }));
  }
}
