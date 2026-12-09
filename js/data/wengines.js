// ===================================================================
// W엔진 데이터 (캐릭터 전용 무기). refine[0..4] = 승급 1~5단계 수치
// passiveStats(run, r): 상시 스탯 / 시스템 훅은 GameScene 에서 id 기반이 아닌 필드 기반으로 사용
// ===================================================================
G.Data.wengines = G.Data.wengines || {};

G.Data.wengines.static_heartbeat = {
  id: 'static_heartbeat',
  name: '스태틱 하트비트',
  owner: 'lyra',
  color: 0xff4fa8,
  desc: '심장 박동처럼 맥동하는 전류 증폭기. 리라 전용 W엔진.',
  base: { atkPct: 0.12, critRate: 0.05 },
  baseText: '공격력 +12%, 치명타 확률 +5%',
  passiveName: '고동 증폭',
  // 적 처치 → 전하 스택. 스택당 피해 증가. 극한 회피 → 스택 최대 + 공속 버프
  refine: [
    { stackDmg: 0.008, maxStacks: 20, haste: 0.15, counterMul: 1.0 },
    { stackDmg: 0.010, maxStacks: 22, haste: 0.18, counterMul: 1.0 },
    { stackDmg: 0.012, maxStacks: 25, haste: 0.21, counterMul: 1.15 },
    { stackDmg: 0.014, maxStacks: 28, haste: 0.24, counterMul: 1.3 },
    { stackDmg: 0.016, maxStacks: 30, haste: 0.30, counterMul: 1.5 },
  ],
  stackDuration: 8,
  passiveText(r) {
    const p = this.refine[r - 1];
    let t = `처치 시 전하 1스택(최대 ${p.maxStacks}, 8초). 스택당 피해 +${(p.stackDmg * 100).toFixed(1)}%. ` +
            `극한 회피 성공 시 전하 최대치, 5초간 공격 속도 +${Math.round(p.haste * 100)}%.`;
    if (p.counterMul > 1) t += ` 반격 피해 +${Math.round((p.counterMul - 1) * 100)}%.`;
    return t;
  },
};
