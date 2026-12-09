// Phaser 게임 생성. 씬 순서 = 그리기 순서(뒤가 위)
// 웹폰트(Black Han Sans / Bebas Neue)가 로드된 뒤 시작 (최대 5초 대기, 실패 시 기본 폰트)
window.addEventListener('load', () => {
  // Google Fonts 의 한글 폰트는 글자 범위별로 쪼개져 있으므로,
  // 게임 스크립트에 쓰인 한글 글자를 모아 해당 조각을 모두 미리 받아 둔다.
  const fontsReady = (async () => {
    if (!document.fonts || !document.fonts.load) return;
    const urls = [...document.querySelectorAll('script[src^="js/"]')].map(s => s.src);
    const texts = await Promise.all(urls.map(u => fetch(u).then(r => r.text()).catch(() => '')));
    const hangul = [...new Set(texts.join('').match(/[\uAC00-\uD7A3\u3131-\u318E]/g) || [])].join('');
    await Promise.all([
      document.fonts.load("32px 'Black Han Sans'", hangul || '가'),
      document.fonts.load("32px 'Bebas Neue'", 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!?'),
    ]);
  })().catch(() => {});
  const timeout = new Promise(r => setTimeout(r, 5000));
  Promise.race([fontsReady, timeout]).then(() => {
    G.game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: 'game',
      backgroundColor: '#0d0f1a',
      scale: { mode: Phaser.Scale.RESIZE, width: '100%', height: '100%' },
      input: { activePointers: 3 },
      render: { antialias: true, roundPixels: false },
      scene: [BootScene, TitleScene, GameScene, HUDScene, LevelUpScene, GachaScene, ResultScene],
    });
  });
});
