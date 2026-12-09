// ===================================================================
// 시각 효과 전용 (게임 규칙에 영향 없음)
//  - 만화 효과음 글자 (0.3초에 1번)
//  - 사망 시 하프톤 점 흩어짐
//  - 극한 회피 청록 잔상 3개
//  - 엘리트 브레이크 게이지 (표시용 누적치, 전투 수치에는 영향 없음)
// ===================================================================
G.FX = {
  WORDS: ['BAM!', 'ZAP!', 'POW!', 'ZZT!', 'KRAK!'],
  CORE: { enemy_drone: 0xff2e4d, enemy_grunt: 0xb04dff, enemy_spitter: 0xff8a1f, enemy_charger: 0xff2e4d,
          elite_brute: 0xb04dff, elite_warden: 0xff8a1f, boss_colossus: 0xff2e4d },

  init(scene) {
    scene.fxState = { lastComic: -9, emitters: {} };
  },
  emitter(scene, color, big) {
    const k = color + (big ? 'b' : 's');
    const st = scene.fxState;
    if (!st.emitters[k]) {
      st.emitters[k] = scene.add.particles(0, 0, 'dot', {
        speed: big ? { min: 80, max: 260 } : { min: 40, max: 160 },
        scale: big ? { start: 1.1, end: 0 } : { start: 0.55, end: 0 },
        lifespan: big ? { min: 350, max: 600 } : { min: 250, max: 450 },
        tint: color, emitting: false,
      }).setDepth(14);
    }
    return st.emitters[k];
  },

  // 적이 맞았을 때: 만화 효과음 + 브레이크 게이지
  hit(scene, e, dmg, crit) {
    if (e.elite || e.boss) {
      e.daze = Math.min(1, (e.daze || 0) + dmg / (e.maxHp * 0.12));
      e.dazeHitT = scene.clock;
      if (e.daze >= 1 && !(e.breakT > 0)) {
        e.breakT = 1.2;
        G.FX.popText(scene, e.x, e.y - e.r - 34, 'BREAK!', 34, '#ff2e88');
      }
    }
    const st = scene.fxState;
    if (scene.clock - st.lastComic < 0.3) return;
    st.lastComic = scene.clock;
    const word = crit ? 'POW!' : G.pick(G.FX.WORDS);
    const x = e.x + G.rand(-14, 14), y = e.y - e.r - 8;
    const burst = scene.add.image(x, y, 'burst').setDepth(52).setScale(0).setRotation(G.rand(-0.4, 0.4)).setAlpha(0.95);
    const t = G.UI.text(scene, x, y, word, crit ? 26 : 20, '#f5e400', { strokeThickness: 6 }).setOrigin(0.5).setDepth(53)
      .setRotation(G.rand(-0.25, 0.25)).setScale(0);
    const s = crit ? 0.75 : 0.55;
    scene.tweens.add({ targets: burst, scale: s, duration: 90, ease: 'Back.easeOut' });
    scene.tweens.add({ targets: t, scale: 1, duration: 90, ease: 'Back.easeOut' });
    scene.tweens.add({ targets: [t, burst], alpha: 0, y: y - 14, delay: 220, duration: 160, onComplete: () => { t.destroy(); burst.destroy(); } });
  },

  popText(scene, x, y, text, size, color) {
    const t = G.UI.text(scene, x, y, text, size, color, { strokeThickness: 7 }).setOrigin(0.5).setDepth(60).setScale(0.3).setRotation(-0.08);
    scene.tweens.add({ targets: t, scale: 1, duration: 160, ease: 'Back.easeOut' });
    scene.tweens.add({ targets: t, alpha: 0, y: y - 24, delay: 600, duration: 300, onComplete: () => t.destroy() });
  },

  // 사망: 하프톤 점으로 흩어짐 (핵 색 + 검은 점)
  death(scene, e) {
    const col = G.FX.CORE[e.def.sprite] ?? 0xffffff;
    const n = e.boss ? 70 : e.elite ? 36 : 9;
    G.FX.emitter(scene, col, true).explode(Math.ceil(n * 0.4), e.x, e.y);
    G.FX.emitter(scene, col, false).explode(n, e.x, e.y);
    G.FX.emitter(scene, 0x05050a, true).explode(Math.ceil(n * 0.6), e.x, e.y);
    if (e.elite || e.boss) G.FX.emitter(scene, 0xf5e400, true).explode(n, e.x, e.y);
  },

  // 극한 회피: 진행 방향 뒤로 청록 잔상 3개
  afterimages(scene, sprite, dx, dy) {
    for (let i = 1; i <= 3; i++) {
      const a = scene.add.sprite(sprite.x - dx * 16 * i, sprite.y - dy * 16 * i, sprite.texture.key, sprite.frame.name)
        .setScale(sprite.scaleX, sprite.scaleY).setOrigin(sprite.originX, sprite.originY).setFlipX(sprite.flipX).setDepth(9).setTintFill(G.PAL.cyan).setAlpha(0.75 - i * 0.18)
        .setBlendMode(Phaser.BlendModes.ADD);
      scene.tweens.add({ targets: a, alpha: 0, duration: 450 + i * 120, delay: 80, onComplete: () => a.destroy() });
    }
  },

  // 엘리트 머리 위 게이지 (Graphics 에 매 프레임 그림)
  drawEliteBars(scene, g, dt) {
    for (const e of scene.enemies) {
      if (!e.alive || !e.elite) continue;
      if (e.breakT > 0) { e.breakT -= dt; if (e.breakT <= 0) e.daze = 0; }
      else if (e.daze > 0 && scene.clock - (e.dazeHitT || 0) > 2) e.daze = Math.max(0, e.daze - dt * 0.15);
      const w = e.r * 2.4, x = e.x - w / 2, y = e.y - e.r - 26;
      G.Art.bar(g, x, y, w, 5, e.hp / e.maxHp, G.PAL.pink, { skew: 4, outline: 2 });
      const broken = e.breakT > 0;
      G.Art.bar(g, x, y + 9, w, 7, broken ? 1 : e.daze || 0, broken ? (Math.floor(scene.clock * 12) % 2 ? G.PAL.white : G.PAL.pink) : G.PAL.yellow, { skew: 5, outline: 2 });
    }
  },
};
