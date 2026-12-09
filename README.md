# PULSE DISTRICT — 15분 생존 프로토콜

2D 탑뷰 서바이버 액션 로그라이크 (Phaser 3, 빌드 과정 없음).
자동 공격 + 이동, 극한 회피, 드라이브 디스크, W엔진, 영화 단계, 런 안 가챠.

## 실행
- 로컬: 폴더에서 `python3 -m http.server` 후 `http://localhost:8000`
- GitHub Pages: 저장소 Settings → Pages → 브랜치 루트(`/`) 지정. 그대로 동작합니다.

## 조작
| | PC | 모바일 |
|---|---|---|
| 이동 | WASD / 방향키 | 왼쪽 화면 드래그(가상 조이스틱) |
| 회피 | Space / Shift / K | 오른쪽 아래 회피 버튼 |
| 가챠 | G 또는 버튼 | 오른쪽 위 가챠 버튼 |
| 레벨업 카드 | 1 / 2 / 3 또는 클릭 | 탭 |

적이 공격 직전 **노랗게 번쩍일 때**(또는 빨간 예고 범위 테두리가 노랗게 변할 때) 회피하면 극한 회피.

## 파일 구조
```
index.html              스크립트 로드 순서 정의 (모듈/빌드 없음, 전역 G 네임스페이스)
css/style.css
assets/                 나중에 도트 스프라이트를 넣을 곳
js/
  config.js             밸런스 상수(회피, 가챠 확률·천장, 디스크 등급 확률), 공용 유틸, 디버그 파라미터
  assets.js             실제 이미지 목록 (등록하면 같은 키의 도형 그래픽을 대체)
  data/                 ── 순수 데이터 (캐릭터 추가는 여기서)
    characters.js       캐릭터: 기본 스탯, 무기, 스킬 3개(레벨별 수치), 영화 1~6단계
    wengines.js         전용 W엔진: 기본 스탯, 승급 1~5단계 수치, 패시브 설명
    discsets.js         디스크 세트 3종(2/4세트) + 슬롯별 주 스탯
    buffs.js            가챠 A등급 버프 목록
    enemies.js          일반 적 / 엘리트 / 보스 정의
  render/sprites.js     임시 도형 텍스처 생성기 (텍스처 키 기반)
  systems/              ── 씬과 분리된 게임 규칙
    run.js              한 판의 상태(RunState): 레벨, 스킬, 디스크, 필름, 천장, 영화/승급
    stats.js            최종 스탯 합산 (기본+디스크+세트+버프+W엔진+시간제 버프)
    discs.js            디스크 등급 판정(연속 상승), 장착, 세트 집계
    levelup.js          레벨업 카드 생성/적용
    gacha.js            배너·확률·소프트/하드 천장·결과 적용
    skills.js           스킬 동작 타입(bolt/chain/orbit/nova) + 영화 단계 수정치 합성
    enemyai.js          적 AI(근접/원거리/돌진/패턴) + 엘리트·보스 패턴
    spawner.js          시간별 적 생성, 포위 웨이브, 5분 엘리트, 15분 보스
    grid.js             충돌용 공간 해시
  ui/ui.js              버튼/텍스트/디스크 아이콘 헬퍼
  scenes/
    BootScene.js        에셋 로드 → 도형 텍스처 생성
    TitleScene.js       시작 화면
    GameScene.js        플레이(이동, 회피·극한 회피, 전투, 픽업, 이펙트)
    HUDScene.js         상단 HP/경험치/시간/필름, 가챠 버튼, 디스크 슬롯, 조이스틱, 회피 버튼
    LevelUpScene.js     카드 3장 선택 + 디스크 등급 상승 연출 (게임 일시정지)
    GachaScene.js       가챠 화면 + 카드 뒤집기 연출 (게임 일시정지 = 시간 정지)
    ResultScene.js      결과 화면
  main.js               Phaser 설정
```

## 시스템 요약
- **극한 회피**: 회피 시 0.3초 무적 대시. 누른 순간 0.2초 안에 맞을 공격이 있거나, 누른 뒤 0.2초 안에 공격이 닿으면 성공 → 1초간 시간 0.2배속 + 반격(카운터 스파크).
- **드라이브 디스크**: 슬롯 1~6(슬롯마다 주 스탯 고정), 세트 3종(천둥 서곡/강철 심장/질풍 레코드). 등급은 획득 순간 B70/A25/S5%로 정해지고, 15% 확률로 한 단계, 이어서 35% 확률로 한 단계 더 상승하는 연출.
- **가챠**: 1회 10필름. S5/A25/B70%, 21번째 뽑기부터 S 확률 +6%씩, 30번째 확정. 배너별 천장.
- **캐릭터 노아(NOA)**: 펄스 슈터(무기) / 아크 체인 / 볼트 오빗 / 오버로드 노바, 영화 6단계, 전용 W엔진 「스태틱 하트비트」(승급 5단계).

## 캐릭터 추가 방법
1. `js/data/characters.js` 형식대로 새 캐릭터 객체 추가 (스킬 `type`은 기존 4종 재사용 가능, 새 동작은 `systems/skills.js`의 `G.SkillTypes`에 추가)
2. `js/data/wengines.js`에 전용 W엔진 추가 후 캐릭터의 `wengine`에 id 지정
3. `render/sprites.js`에 도형 추가 또는 `assets.js`에 이미지 등록
4. 타이틀에서 캐릭터 선택 UI를 붙이면 `scene.start('Game', { charId })`로 시작

## 도트 스프라이트로 교체
`js/assets.js`에 `{ key: 'char_noa', url: 'assets/char_noa.png' }`처럼 **같은 키**로 등록하면 끝.
사용 키: `char_noa, enemy_drone, enemy_grunt, enemy_spitter, enemy_charger, elite_brute, elite_warden, boss_colossus, proj_bolt, proj_enemy, orb, gem_xp, gem_xp_big, gem_xp_huge, pickup_film, pickup_heal, pickup_magnet, spark, particle, bg_tile`

## 디버그 URL 파라미터
`?start=290` 시작 시간(초) · `?films=500` 시작 필름 · `?xp=10` 경험치 배율 · `?god` 무적

### 플레이어 캐릭터 도트 (노아)
- `js/render/noa.js` — **팔레트(12색)**, 48x48 스프라이트 파츠 배열, 프레임 표, 애니메이션(대기 4 · 걷기 6 · 회피 3 · 피격 2 · 사망 4)
- `js/render/noa_illust.js` — HUD 초상화 64x64(무표정 / 피격 / 레벨업 미소), 가챠 일러스트 128x128
- `js/render/pixelart.js` — 배열 → 텍스처 엔진 (자동 외곽선, 기울이기/회전, 영화 단계 장식 변형)
- 색 변경: `js/render/noa.js` 의 `palette` 만 고치면 스프라이트 · 초상화 · 일러스트에 모두 반영됩니다.
- 영화 단계 장식: 1단계 비니 핀 · 3단계 헤드폰 빛나는 선 · 6단계 백팩 금색 눈 + 청록 입자
