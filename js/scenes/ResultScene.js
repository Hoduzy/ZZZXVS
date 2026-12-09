// 결과 화면
class ResultScene extends Phaser.Scene {
  constructor() { super('Result'); }
  init(data) { this.data_ = data; this.going = false; }
  create() {
    this.build();
    this.scale.on('resize', this.rebuild, this);
    this.events.once('shutdown', () => this.scale.off('resize', this.rebuild, this));
  }
  rebuild() { this.children.removeAll(true); this.build(); }
  build() {
    const d = this.data_, w = this.scale.width, h = this.scale.height, cx = w / 2;
    const ch = G.Data.characters[d.charId], weng = G.Data.wengines[ch.wengine];
    this.add.tileSprite(0, 0, w, h, 'bg_tile').setOrigin(0).setAlpha(0.5);
    const s = Math.min(1, w / 700, h / 640);
    G.UI.text(this, cx, h * 0.1, d.victory ? '작전 성공' : '작전 실패', 52 * s, d.victory ? '#ffc040' : '#ff6060').setOrigin(0.5);
    G.UI.text(this, cx, h * 0.1 + 44 * s, d.victory ? '블랙아웃 콜로서스를 처치했습니다' : '신호가 끊겼습니다…', 18 * s, '#cfd6ff').setOrigin(0.5);

    const rows = [
      ['생존 시간', G.fmtTime(d.time)],
      ['처치 수', `${d.kills}`],
      ['도달 레벨', `Lv ${d.level}`],
      ['극한 회피', `${d.perfects}회`],
      ['뽑기 횟수', `${d.pulls}회 (캐릭터 ${d.pullsChar} · W엔진 ${d.pullsWeng})`],
      ['획득 필름', `${d.films}`],
      ['최종 영화 단계', `${d.cinema} / 6`],
      ['최종 W엔진', d.refine ? `${weng.name} 승급 ${d.refine} / 5` : '미획득'],
    ];
    const pw = Math.min(520, w - 30), top = h * 0.24, rh = Math.min(40, (h * 0.52) / rows.length);
    this.add.rectangle(cx, top + (rows.length * rh) / 2, pw, rows.length * rh + 20, 0x0e1222, 0.95).setStrokeStyle(2, ch.color);
    rows.forEach(([k, v], i) => {
      const y = top + i * rh + rh / 2;
      G.UI.text(this, cx - pw / 2 + 20, y, k, 17 * Math.max(0.8, s), '#aab3d6').setOrigin(0, 0.5);
      G.UI.text(this, cx + pw / 2 - 20, y, v, 17 * Math.max(0.8, s), '#ffffff').setOrigin(1, 0.5);
    });
    const by = Math.min(h - 40, top + rows.length * rh + 60);
    G.UI.button(this, cx - 110, by, 190, 54, '다시 하기', () => this.go('Game'), { size: 20 });
    G.UI.button(this, cx + 110, by, 190, 54, '타이틀로', () => this.go('Title'), { size: 20, color: 0x22263a, border: 0x8a93b6 });
    this.input.keyboard.once('keydown-ENTER', () => this.go('Game'));
  }
  go(key) {
    if (this.going) return;
    this.going = true;
    this.scene.start(key, { charId: this.data_.charId });
  }
}
