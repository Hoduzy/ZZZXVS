// ===================================================================
// 적 데이터. ai: melee | ranged | charger | pattern(엘리트/보스)
// windup: 공격 예고 시간(이 시간이 끝날 때 맞기 직전 0.2초 안에 회피 → 극한 회피)
// ===================================================================
G.Data.enemies = {
  drone:   { name: '스캐터 드론', sprite: 'enemy_drone', ai: 'melee', hp: 10, speed: 95, dmg: 8, r: 12,
             reach: 30, windup: 0.45, cd: 1.1, xp: 1, film: 0.30 },
  grunt:   { name: '러스트 워커', sprite: 'enemy_grunt', ai: 'melee', hp: 30, speed: 72, dmg: 12, r: 16,
             reach: 36, windup: 0.55, cd: 1.3, xp: 2, film: 0.35 },
  spitter: { name: '노이즈 스피터', sprite: 'enemy_spitter', ai: 'ranged', hp: 22, speed: 62, dmg: 10, r: 14,
             range: 330, windup: 0.6, cd: 2.6, bulletSpeed: 230, xp: 2, film: 0.4 },
  charger: { name: '램 크롤러', sprite: 'enemy_charger', ai: 'charger', hp: 48, speed: 80, dmg: 16, r: 18,
             trigger: 280, windup: 0.75, cd: 3.5, dashSpeed: 620, dashTime: 0.5, xp: 4, film: 0.5 },

  brute:   { name: '엘리트: 해머 브루트', sprite: 'elite_brute', ai: 'pattern', elite: true, hp: 1800, speed: 78, dmg: 24, r: 36,
             fixedHp: true, interval: 2.4, patterns: ['slam', 'charge', 'slam', 'summon'], xp: 60, filmDrop: 50 },
  warden:  { name: '엘리트: 프리즘 워든', sprite: 'elite_warden', ai: 'pattern', elite: true, hp: 6500, speed: 70, dmg: 28, r: 40,
             fixedHp: true, interval: 2.0, patterns: ['radial', 'charge', 'slam', 'spread'], xp: 120, filmDrop: 60 },
  colossus:{ name: '보스: 블랙아웃 콜로서스', sprite: 'boss_colossus', ai: 'pattern', boss: true, hp: 45000, speed: 62, dmg: 34, r: 70,
             fixedHp: true, interval: 1.7, patterns: ['radial', 'slam', 'charge', 'spread', 'summon', 'slam'], xp: 0, filmDrop: 150 },
};
