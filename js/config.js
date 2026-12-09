// 전역 네임스페이스와 게임 밸런스 상수
window.G = window.G || {};
G.Data = G.Data || {};

G.CONFIG = {
  // 영문·숫자는 Bebas Neue, 한글은 Black Han Sans 로 자동 대체
  FONT: "'Bebas Neue','Black Han Sans','Apple SD Gothic Neo','Malgun Gothic',sans-serif",
  FONT_KR: "'Black Han Sans','Apple SD Gothic Neo','Malgun Gothic',sans-serif",

  RUN_DURATION: 900,          // 15분
  ELITE_TIMES: [300, 600],    // 5분, 10분
  BOSS_TIME: 900,             // 15분
  PLAYER_RADIUS: 14,
  MAX_ENEMIES: 320,

  DODGE: {
    dashSpeed: 780, dashTime: 0.16, iframes: 0.3, cooldown: 1.1,
    perfectWindow: 0.2,       // 피격 직전 0.2초
    slowDuration: 1.0, slowScale: 0.2,
    counterRadius: 170, counterDmg: 4.0,
  },

  GACHA: {
    cost: 10,                 // 1회 뽑기 필름
    rateS: 0.05, rateA: 0.25, // B = 나머지 70%
    hardPity: 30, softPityStart: 20, softPityStep: 0.06,
    refundB: 3, refundS: 200,
  },

  DISC_ROLL: { B: 0.70, A: 0.25, S: 0.05, up1: 0.15, up2: 0.35 },

  RANK: {
    B: { color: 0x00e5ff, css: '#00e5ff' },
    A: { color: 0xff2e88, css: '#ff2e88' },
    S: { color: 0xf5e400, css: '#f5e400' },
  },
};

G.RANK_ORDER = ['B', 'A', 'S'];

// 아트 팔레트 (그래픽 전용)
G.PAL = {
  bg0: 0x0d0f1a, bg1: 0x161a2b, ink: 0x05050a,
  yellow: 0xf5e400, cyan: 0x00e5ff, pink: 0xff2e88, white: 0xffffff,
  css: { bg0: '#0d0f1a', bg1: '#161a2b', ink: '#05050a', yellow: '#f5e400', cyan: '#00e5ff', pink: '#ff2e88', white: '#ffffff', dim: '#8a90b8' },
};
G.xpForLevel = (l) => Math.floor(5 + (l - 1) * 4 + Math.pow(l - 1, 1.6));
G.fmtTime = (s) => {
  s = Math.max(0, Math.floor(s));
  return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
};
G.pct = (v, d = 0) => (v * 100).toFixed(d) + '%';
G.rand = (a, b) => a + Math.random() * (b - a);
G.pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
G.shuffle = (arr) => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };

// 공용 입력 상태 (가상 조이스틱/회피 버튼 → 게임 씬)
G.Input = { jx: 0, jy: 0, dodgeQueued: false, reset() { this.jx = 0; this.jy = 0; this.dodgeQueued = false; } };

// 디버그: ?debug&start=290&films=500&god
(function () {
  const q = new URLSearchParams(location.search);
  G.DEBUG = {
    startTime: Number(q.get('start')) || 0,
    films: Number(q.get('films')) || 0,
    god: q.has('god'),
    xp: Number(q.get('xp')) || 1,
  };
})();
