// 시작 화면
class TitleScene extends Phaser.Scene {
  constructor() { super('Title'); }
  create() {
    this.build();
    this.scale.on('resize', this.rebuild, this);
    this.events.once('shutdown', () => this.scale.off('resize', this.rebuild, this));
    this.input.keyboard.once('keydown-ENTER', () => this.start());
    this.input.keyboard.once('keydown-SPACE', () => this.start());
  }
  rebuild() { this.children.removeAll(true); this.build(); }
  build() {
    const w = this.scale.width, h = this.scale.height, cx = w / 2;
    const ch = G.Data.characters.lyra;
    this.add.tileSprite(0, 0, w, h, 'bg_tile').setOrigin(0).setAlpha(0.7);
    const g = this.add.graphics();
    g.fillStyle(0x39d0ff, 0.06).fillCircle(cx, h * 0.45, Math.min(w, h) * 0.45);
    const s = Math.min(1, w / 760, h / 640);

    G.UI.text(this, cx, h * 0.12, 'PULSE DISTRICT', 64 * s, '#39d0ff').setOrigin(0.5);
    G.UI.text(this, cx, h * 0.12 + 50 * s, '15분 생존 프로토콜', Math.max(16, 24 * s), '#ffffff').setOrigin(0.5);

    // 캐릭터 카드
    const py = h * 0.42;
    const img = this.add.image(cx, py - 40 * s, ch.sprite).setScale(2.6 * s);
    this.tweens.add({ targets: img, y: img.y - 8, yoyo: true, repeat: -1, duration: 900, ease: 'Sine.easeInOut' });
    G.UI.text(this, cx, py + 30 * s, ch.name, Math.max(18, 26 * s), ch.css).setOrigin(0.5);
    G.UI.text(this, cx, py + 60 * s, ch.title, Math.max(12, 15 * s), '#aab3d6').setOrigin(0.5);
    const kit = `무기: ${ch.weapon.name}   스킬: ${ch.skills.map(x => x.name).join(' · ')}`;
    G.UI.text(this, cx, py + 86 * s, kit, Math.max(12, 14 * s), '#cfd6ff', { align: 'center', wordWrap: { width: w - 30 } }).setOrigin(0.5, 0);

    G.UI.button(this, cx, h * 0.72, 240, 60, '게임 시작', () => this.start(), { size: 24, color: 0x14324a, border: 0x39d0ff });

    const touch = this.sys.game.device.input.touch;
    const help = touch
      ? '왼쪽 화면 드래그: 이동  ·  회피 버튼: 대시\n적이 노랗게 번쩍일 때 회피 → 극한 회피!  ·  필름을 모아 가챠'
      : 'WASD / 방향키: 이동  ·  Space / Shift: 회피  ·  G: 가챠\n적이 노랗게 번쩍일 때 회피 → 극한 회피!  ·  필름을 모아 가챠';
    G.UI.text(this, cx, h * 0.84, help, Math.max(12, 14 * s), '#8a93b6', { align: 'center', wordWrap: { width: w - 20 } }).setOrigin(0.5, 0);
  }
  start() {
    if (this.starting) return;
    this.starting = true;
    this.cameras.main.fadeOut(250, 0, 0, 0);
    this.time.delayedCall(260, () => this.scene.start('Game', { charId: 'lyra' }));
  }
  init() { this.starting = false; }
}
