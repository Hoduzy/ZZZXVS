// 에셋 로드 → 없으면 도형 텍스처 생성 → 타이틀
class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }
  preload() {
    for (const a of G.ASSETS.images) {
      if (a.frame) this.load.spritesheet(a.key, a.url, a.frame);
      else this.load.image(a.key, a.url);
    }
  }
  create() {
    G.Sprites.generateAll(this);
    this.scene.start('Title');
  }
}
