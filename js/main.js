// Phaser 게임 생성. 씬 순서 = 그리기 순서(뒤가 위)
window.addEventListener('load', () => {
  G.game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    backgroundColor: '#07080f',
    scale: { mode: Phaser.Scale.RESIZE, width: '100%', height: '100%' },
    input: { activePointers: 3 },
    render: { antialias: true, roundPixels: false },
    scene: [BootScene, TitleScene, GameScene, HUDScene, LevelUpScene, GachaScene, ResultScene],
  });
});
