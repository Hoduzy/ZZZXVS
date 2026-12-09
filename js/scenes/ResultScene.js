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
    const d = this.data_, w = this.scale.width, h = this.scale.height, cx = w / 2, P = G.PAL;
    const ch = G.Data.characters[d.charId], weng = G.Data.wengines[ch.wengine];
    this.add.tileSprite(0, 0, w, h, 'bg_tile').setOrigin(0);
    this.add.image(0, 0, 'vignette').setOrigin(0).setDisplaySize(w, h);
    const s = Math.min(1, w / 700, h / 640);
    const g = this.add.graphics();
    g.fillStyle(P.ink, 0.6).fillRect(0, 0, w, h);
    const accent = d.victory ? P.yellow : P.pink;
    G.Art.dotTile(this, 0, 0, w, h * 0.3, accent, 0.08, 12, 2.4);

    // 제목 띠
    const tw = Math.min(520, w - 30), ty = h * 0.1;
    g.fillStyle(P.ink, 1).fillPoints(G.Art.para(cx - tw / 2 + 6, ty - 36 + 6, tw, 72, 26), true);
    g.fillStyle(accent, 1).fillPoints(G.Art.para(cx - tw / 2, ty - 36, tw, 72, 26), true);
    G.Art.dotTile(this, cx - tw / 2 + 26, ty - 36, tw - 26, 72, 0xffffff, 0.3, 7, 1.6);
    G.UI.text(this, cx, ty, d.victory ? 'MISSION CLEAR · 작전 성공' : 'MISSION FAILED · 작전 실패', 40 * s, '#05050a', { stroke: '#ffffff', strokeThickness: 5 }).setOrigin(0.5).setRotation(-0.03);
    G.UI.text(this, cx, ty + 52, d.victory ? '블랙아웃 콜로서스를 처치했습니다' : '신호가 끊겼습니다…', Math.max(14, 18 * s), '#d8dcf5').setOrigin(0.5);

    const rows = [
      ['생존 시간', G.fmtTime(d.time)],
      ['처치 수', `${d.kills}`],
      ['도달 레벨', `LV ${d.level}`],
      ['극한 회피', `${d.perfects}회`],
      ['뽑기 횟수', `${d.pulls}회 (캐릭터 ${d.pullsChar} · W엔진 ${d.pullsWeng})`],
      ['획득 필름', `${d.films}`],
      ['최종 영화 단계', `${d.cinema} / 6`],
      ['최종 W엔진', d.refine ? `${weng.name} 승급 ${d.refine} / 5` : '미획득'],
    ];
    const pw = Math.min(540, w - 40), top = h * 0.24, rh = Math.min(40, (h * 0.52) / rows.length), ph = rows.length * rh + 20;
    const pp = G.Art.para(cx - pw / 2 - 8, top - 10, pw, ph, 16);
    g.fillStyle(P.ink, 1).fillPoints(pp.map(q => ({ x: q.x + 7, y: q.y + 7 })), true);
    g.fillStyle(P.bg1, 1).fillPoints(pp, true);
    g.lineStyle(4, P.cyan, 1).strokePoints(pp, true, true);
    rows.forEach(([k, v], i) => {
      const y = top + i * rh + rh / 2;
      if (i % 2) g.fillStyle(0xffffff, 0.03).fillRect(cx - pw / 2 + 6, y - rh / 2, pw - 20, rh);
      G.UI.text(this, cx - pw / 2 + 22, y, k, 17 * Math.max(0.85, s), P.css.dim).setOrigin(0, 0.5);
      G.UI.text(this, cx + pw / 2 - 26, y, v, 19 * Math.max(0.85, s), i === 0 ? P.css.yellow : '#ffffff').setOrigin(1, 0.5);
    });
    const by = Math.min(h - 40, top + ph + 44);
    const bw = Math.min(200, (w - 40) / 2);
    G.UI.button(this, cx - bw / 2 - 10, by, bw, 54, 'RETRY · 다시', () => this.go('Game'), { size: 20, border: P.yellow });
    G.UI.button(this, cx + bw / 2 + 10, by, bw, 54, 'TITLE · 타이틀', () => this.go('Title'), { size: 20, border: P.cyan });
    this.input.keyboard.once('keydown-ENTER', () => this.go('Game'));
  }
  go(key) {
    if (this.going) return;
    this.going = true;
    this.scene.start(key, { charId: this.data_.charId });
  }
}
