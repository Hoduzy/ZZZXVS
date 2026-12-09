// ===================================================================
// 캐릭터 데이터
// 새 캐릭터 추가: 아래 형식으로 G.Data.characters.<id> 를 정의하고
// 전용 W엔진을 wengines.js에 추가한 뒤, 스프라이트 키를 sprites.js(또는 assets.js)에 등록.
//
// skill.type 은 systems/skills.js 의 G.SkillTypes 중 하나:
//   bolt(자동 탄환), chain(연쇄 번개), orbit(회전 구체), nova(주변 폭발)
// cinema[i] 는 영화 i+1 단계 효과:
//   target: 수정할 스킬 id,  add: 수치 더하기, mul: 수치 곱하기, set: 값 지정
//   flags: 시스템 플래그 (counterRadiusMul, counterHaste, overload ...)
// ===================================================================
G.Data.characters = G.Data.characters || {};

G.Data.characters.noa = {
  id: 'noa',
  name: '노아',
  nameEn: 'NOA',
  title: '정전 구역 펑크 · 전기 속성 강습 요원',
  bio: '무표정하고 시큰둥하지만 은근히 귀여운 펑크 소녀. 헤드폰 속 전류로 밤거리를 달린다.',
  color: 0x00e5ff,
  css: '#00e5ff',
  sprite: 'char_noa',   // 도트: js/render/noa.js · 초상화/일러스트: js/render/noa_illust.js
  wengine: 'static_heartbeat',

  base: { maxHp: 120, atk: 20, def: 0, critRate: 0.05, critDmg: 0.5, moveSpeed: 200, pickupRange: 90 },

  // 기본 무기 (Lv1 보유)
  weapon: {
    id: 'pulse', name: '펄스 슈터', type: 'bolt', color: 0x39d0ff,
    desc: '가장 가까운 적에게 전기 탄환을 자동 발사한다.',
    levels: [
      { dmg: 1.0,  count: 1, cd: 0.60, pierce: 0, speed: 620, text: '전기 탄환 1발 발사' },
      { dmg: 1.25, count: 1, cd: 0.55, pierce: 0, speed: 640, text: '피해 +25%, 발사 간격 감소' },
      { dmg: 1.25, count: 2, cd: 0.55, pierce: 0, speed: 660, text: '탄환 +1' },
      { dmg: 1.45, count: 2, cd: 0.50, pierce: 1, speed: 680, text: '피해 증가, 관통 +1' },
      { dmg: 1.7,  count: 3, cd: 0.45, pierce: 1, speed: 720, text: '탄환 +1, 피해 대폭 증가' },
    ],
  },

  skills: [
    {
      id: 'arc', name: '아크 체인', type: 'chain', color: 0x9ff3ff,
      desc: '번개가 적을 때리고 주변 적에게 연쇄된다.',
      levels: [
        { dmg: 1.6, chains: 2, cd: 2.4, range: 300, jump: 170, text: '2회 연쇄' },
        { dmg: 1.9, chains: 3, cd: 2.2, range: 300, jump: 175, text: '피해 증가, 연쇄 +1' },
        { dmg: 2.1, chains: 4, cd: 2.0, range: 320, jump: 180, text: '연쇄 +1, 쿨타임 감소' },
        { dmg: 2.4, chains: 5, cd: 1.7, range: 330, jump: 190, text: '피해 증가, 연쇄 +1' },
        { dmg: 2.8, chains: 7, cd: 1.4, range: 350, jump: 200, text: '연쇄 +2, 쿨타임 대폭 감소' },
      ],
    },
    {
      id: 'orbit', name: '볼트 오빗', type: 'orbit', color: 0x6af0ff,
      desc: '전기 구체가 주위를 돌며 닿는 적에게 피해를 준다.',
      levels: [
        { dmg: 0.7,  count: 2, radius: 80,  rotSpeed: 3.0, hitCd: 0.5, text: '구체 2개' },
        { dmg: 0.8,  count: 3, radius: 85,  rotSpeed: 3.0, hitCd: 0.5, text: '구체 +1' },
        { dmg: 0.95, count: 3, radius: 95,  rotSpeed: 3.4, hitCd: 0.45, text: '피해·범위·속도 증가' },
        { dmg: 1.05, count: 4, radius: 100, rotSpeed: 3.4, hitCd: 0.45, text: '구체 +1' },
        { dmg: 1.25, count: 5, radius: 110, rotSpeed: 4.0, hitCd: 0.4, text: '구체 +1, 전체 강화' },
      ],
    },
    {
      id: 'nova', name: '오버로드 노바', type: 'nova', color: 0xb8f7ff,
      desc: '주기적으로 과부하 파동을 터뜨려 주변 적을 밀쳐낸다.',
      levels: [
        { dmg: 2.0, radius: 140, cd: 4.5, kb: 260, echo: 0, text: '반경 140 파동' },
        { dmg: 2.4, radius: 155, cd: 4.1, kb: 270, echo: 0, text: '피해·범위 증가' },
        { dmg: 2.8, radius: 175, cd: 3.7, kb: 280, echo: 0, text: '쿨타임 감소' },
        { dmg: 3.2, radius: 195, cd: 3.3, kb: 300, echo: 0, text: '피해·범위 증가' },
        { dmg: 3.8, radius: 225, cd: 2.8, kb: 340, echo: 0, text: '대폭 강화' },
      ],
    },
  ],

  counter: { name: '카운터 스파크', desc: '극한 회피 성공 시 주변에 강력한 방전을 일으킨다.' },

  // 영화 1~6단계
  cinema: [
    { name: '과충전 탄창', desc: '펄스 슈터 관통 +1, 탄속 +20%.', target: 'pulse', add: { pierce: 1 }, mul: { speed: 1.2 } },
    { name: '끊기지 않는 선', desc: '아크 체인 연쇄 +2, 연쇄할수록 약해지지 않는다.', target: 'arc', add: { chains: 2 }, set: { noFalloff: true } },
    { name: '위성 궤도', desc: '볼트 오빗 구체 +1, 회전 속도 +30%.', target: 'orbit', add: { count: 1 }, mul: { rotSpeed: 1.3 } },
    { name: '역류 신호', desc: '극한 회피 반격 범위 +50%. 반격 후 3초간 공격 속도 +30%.', flags: { counterRadiusMul: 1.5, counterHaste: 0.3 } },
    { name: '잔향', desc: '오버로드 노바가 0.25초 뒤 한 번 더 터진다(피해 60%).', target: 'nova', set: { echo: 0.6 } },
    { name: '블랙아웃', desc: '모든 공격이 과부하 표식을 남긴다. 표식이 붙은 적은 처치 시 연쇄 방전(공격력 80%).', flags: { overload: true } },
  ],
};
