// ===================================================================
// 드라이브 디스크 세트 (2세트 / 4세트)
// stats: 상시 스탯 보너스,  flags: 시스템 훅(GameScene 에서 처리)
// ===================================================================
G.Data.discSets = {
  thunder: {
    id: 'thunder', name: '천둥 서곡', color: 0xffe14a, css: '#ffe14a', short: '천둥',
    two:  { text: '공격력 +10%', stats: { atkPct: 0.10 } },
    four: { text: '극한 회피 성공 시 6초간 피해 +25%', flags: { thunder4: true } },
  },
  iron: {
    id: 'iron', name: '강철 심장', color: 0x5cff8a, css: '#5cff8a', short: '강철',
    two:  { text: '최대 HP +20%', stats: { maxHpPct: 0.20 } },
    four: { text: 'HP 50% 이하일 때 받는 피해 -30%, 초당 HP 1% 회복', flags: { iron4: true } },
  },
  gale: {
    id: 'gale', name: '질풍 레코드', color: 0x7ab8ff, css: '#7ab8ff', short: '질풍',
    two:  { text: '이동 속도 +12%', stats: { moveSpeedPct: 0.12 } },
    four: { text: '회피 쿨타임 -35%, 공격 속도 +15%', stats: { dodgeCdPct: -0.35, atkSpeedPct: 0.15 } },
  },
};

// 슬롯별 주 스탯 (등급별 수치)
G.Data.discSlots = {
  1: { stat: 'hp',          label: '최대 HP',     values: { B: 30,   A: 50,   S: 80 },   flat: true },
  2: { stat: 'atk',         label: '공격력',      values: { B: 4,    A: 7,    S: 11 },   flat: true },
  3: { stat: 'def',         label: '피해 감소',   values: { B: 0.04, A: 0.07, S: 0.10 } },
  4: { stat: 'critRate',    label: '치명타 확률', values: { B: 0.05, A: 0.08, S: 0.12 } },
  5: { stat: 'dmgBonus',    label: '피해 보너스', values: { B: 0.08, A: 0.13, S: 0.20 } },
  6: { stat: 'atkSpeedPct', label: '공격 속도',   values: { B: 0.06, A: 0.10, S: 0.15 } },
};
