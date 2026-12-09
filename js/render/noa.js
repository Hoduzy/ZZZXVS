// ===================================================================
// 노아(NOA) 도트 정의
//  - 게임 스프라이트: 48x48, 파츠 배열을 조합해 프레임을 만듭니다(엔진: pixelart.js).
//  - 오른쪽을 바라보는 그림. 왼쪽 이동 시 flipX 로 반전합니다.
//  - 초상화(64x64) · 가챠 일러스트(128x128)는 noa_illust.js 에 있습니다.
//
//  ★ 색을 바꾸려면 아래 palette 만 고치면 됩니다 (스프라이트 · 초상화 · 일러스트 공통, 12색).
// ===================================================================
G.PixelArt.characters.char_noa = {
  size: 48,

  palette: {
    K: '#0a0a12', // 외곽선 · 가장 진한 검정
    B: '#23232f', // 검은 옷 (비니 · 스커트 · 부츠 · 백팩 · 줄무늬 검정)
    b: '#4a4f68', // 검은 옷 하이라이트
    N: '#1f2a5c', // 머리카락 (짙은 남색)
    n: '#3c4f9e', // 머리카락 하이라이트
    C: '#00e5ff', // 네온 청록 (브릿지 · 타이츠 마름모 · 백팩 눈)
    S: '#ffdcc8', // 피부
    s: '#f29b9b', // 피부 그늘 · 볼터치 · 입
    Y: '#f5e400', // 형광 노랑 (눈동자 · 니트 줄무늬 · 번개 마크)
    W: '#ffffff', // 흰색 (하이라이트 · 피격 번쩍임)
    G: '#b9c1d9', // 은색 (벨트 구멍 · 군번줄)
    O: '#ffb81c', // 금색 (영화 6단계 백팩 눈)
  },

  // 파츠 기준 위치 (48x48 안 좌표)
  layout: {
    ground: 46, pivot: [23, 46], hip: 36,
    head: [10, 1], body: [14, 21], skirt: [13, 32], pack: [5, 20],
    arm0: [11, 25], arm1: [30, 25],
    leg0: 17, leg1: 26, boot: [0, 41], boot0: [15, 41], boot1: [24, 41],
    eye0: [7, 12], eye1: [13, 12], mouth: [12, 16], pin: [15, 0], phone: [-1, 7],
  },

  parts: {
    // 비니 + 헤드폰(양쪽 번개 마크) + 남색 보브컷 + 청록 브릿지
    head: [
      '..........BBBBBB..........',
      '.......BBBBBBBBBBBB.......',
      '.....BBBBBBBBBBBBbBBB.....',
      '....BBBBBBBBBBBBBBbBBB....',
      '....BBBBBBBBBBBBBBBbBB....',
      '...bbbbbbbbbbbbbbbbbbbb...',
      '....bBbBbBbBbBbBbBbBbB....',
      'YBBKNNNNNNNNNNNNNNNNNNKBBY',
      'BYBKNNNNnnNNNNNNCNNNNNKBYB',
      'YYYKNNNnNNNNNNNNCNNNNNKYYY',
      'BYBKNNNNSNNSSNNSCSNNNNKBYB',
      'BBYKNNNSSSSSSSSSCSSNNNKYBB',
      '....NNNSSSSSSSSSSSSNNN....',
      '....NNNSSSSSSSSSSSSNNN....',
      '....NNNSSSSSSSSSSSSNNN....',
      '....NNNssSSSSSSssSSNNN....',
      '....NNNSSSSSSSSSSSSNNN....',
      '....NNNNSSSSSSSSSSNNNN....',
      '....NNNNnSSSSSSSSnNNNN....',
      '....NNNN..SSSSSS..NNNN....',
      '....NNN............NNN....',
    ],
    // 목 · 초커 · 드러난 어깨 · 경고 테이프 니트 · X자 벨트
    body: [
      '.......SSSS.......',
      '.......KKKK.......',
      '....SSSSSGSSSS....',
      '..SSSSSSSGSSSSSS..',
      '.BBBBBBBGGBBBBBBB.',
      'ZZZZZZZZGGZZZZZZZZ',
      'ZZZZZZZZZZZZZZZZZZ',
      'ZZZZZZZZZZZZZZZZZZ',
      'KGKKZZZZZZZZZZKKGK',
      'ZZZZKGKGKKGKGKZZZZ',
      'ZZZZKGKGKKGKGKZZZZ',
      'KGKKZZZZZZZZZZKKGK',
    ],
    // 긴 소매 (손끝만 살짝)
    arm: [
      '.ZZZ.',
      'ZZZZ.',
      'ZZZZZ',
      'ZZZZZ',
      'ZZZZZ',
      '.ZZZZ',
      '.BBBB',
      '..SS.',
    ],
    // 검은 프릴 미니스커트
    skirt: [
      '.BBBBBBBBBBBBBBBBBB.',
      'BBBBBBBBBBBBBBBBBBBB',
      'BbBBBbBBBbBBBbBBBbBB',
      'bBbBbBbBbBbBbBbBbBbB',
      'bb.bb.bb.bb.bb.bb.bb',
    ],
    // 두꺼운 통굽 부츠
    boot: [
      '.BBBB...',
      '.BbBB...',
      '.BbBBBB.',
      'BBBBBBBB',
      'bbbbbbbb',
      'BBBBBBBB',
    ],
    // 고양이 얼굴 백팩 (청록 눈)
    pack: [
      '.b....b....',
      '.BB..BB....',
      '.BBBBBBBB..',
      'BBBBBBBBBB.',
      'BCCBBCCBBBB',
      'BCCBBCCBBBB',
      'BBBbBbBBBBB',
      'BBBBbBBBBBB',
      '.BBBBBBBBBB',
      '..BBBBBBBB.',
    ],
  },

  // 눈 [왼눈, 오른눈] (4x3)
  eyes: {
    open:  [['KKKK', 'YYKY', 'SYYS'], ['KKKK', 'YYKY', 'SYYS']],   // 반쯤 감긴 졸린 눈
    blink: [['SSSS', 'KKKK', 'SSSS'], ['SSSS', 'KKKK', 'SSSS']],
    hurt:  [['KKSS', 'SSKK', 'KKSS'], ['SSKK', 'KKSS', 'SSKK']],   // > <
    dead:  [['SKKS', 'KSKK', 'SKKS'], ['SKKS', 'KSKK', 'SKKS']],   // @ @
  },
  mouths: { flat: ['ss'], open: ['KK', 'KK'], dead: ['KK'] },

  // 영화 단계 장식
  deco: {
    pin: ['.Y.', 'YWY', '.Y.'],                                    // 1단계: 비니 핀
    phoneLine: ['C..........................C', 'C..........................C', 'C..........................C', 'C..........................C', 'C..........................C'], // 3단계: 헤드폰 빛나는 선
    packGold: ['', '', '', '', '.OO..OO', '.OO..OO'],              // 6단계: 백팩 고양이 눈 금색
  },

  // 프레임 표 (파츠 오프셋)
  frames: {
    i0: {},
    i1: { body: [0, 1], head: [0, 1] },
    i2: { body: [0, 1], head: [0, 2], pack: [0, 0] },
    i3: { body: [0, 0], head: [0, 1], pack: [0, 0] },
    blink: { eyes: 'blink' },
    w0: { feet: [[-2, 0], [2, 0]], body: [0, 1], head: [0, 1], arms: [[1, 0], [-1, 0]], pack: [0, 0] },
    w1: { feet: [[-1, -1], [1, 0]], arms: [[0, 0], [0, 0]], pack: [-1, 0] },
    w2: { feet: [[1, -2], [-1, 0]], head: [0, 1], arms: [[-1, 0], [1, 0]], pack: [-1, -1] },
    w3: { feet: [[2, 0], [-2, 0]], body: [0, 1], head: [0, 1], arms: [[-1, 0], [1, 0]], pack: [0, 0] },
    w4: { feet: [[1, 0], [-1, -1]], pack: [1, 0] },
    w5: { feet: [[-1, 0], [1, -2]], head: [0, 1], arms: [[1, 0], [-1, 0]], pack: [1, -1] },
    d0: { body: [1, 3], head: [2, 4], arms: [[-2, 1], [-2, 1]], feet: [[-2, 0], [2, 0]], pack: [-1, 0], shear: 0.12 },
    d1: { body: [1, 4], head: [3, 5], arms: [[-3, 1], [-3, 0]], feet: [[-3, 0], [3, -1]], pack: [-2, 0], shear: 0.22, eyes: 'blink' },
    d2: { body: [0, 2], head: [1, 3], arms: [[-1, 1], [-1, 1]], feet: [[-1, 0], [1, 0]], pack: [-1, 0], shear: 0.08 },
    h0: { head: [-1, 0], body: [-1, 0], eyes: 'hurt', mouth: 'open', white: true },
    h1: { head: [-1, 1], eyes: 'hurt', mouth: 'open' },
    x0: { head: [-1, 0], arms: [[0, -2], [0, -2]], eyes: 'dead', mouth: 'open', shear: -0.12 },
    x1: { eyes: 'dead', mouth: 'open', arms: [[0, -2], [0, -2]], rot: -25 },
    x2: { eyes: 'dead', mouth: 'open', arms: [[0, -1], [0, -1]], rot: -60 },
    x3: { eyes: 'dead', mouth: 'dead', rot: -90 },
  },

  anims: {
    // 대기 4프레임 반복, 3초마다 한 번 깜빡임 (16칸 × 187.5ms = 3초)
    idle: { rate: 16 / 3, frames: ['i0', 'i1', 'i2', 'i3', 'i0', 'i1', 'i2', 'i3', 'i0', 'i1', 'i2', 'i3', 'blink', 'i1', 'i2', 'i3'] },
    walk: { rate: 12, frames: ['w0', 'w1', 'w2', 'w3', 'w4', 'w5'] },
    dodge: { rate: 19, frames: ['d0', 'd1', 'd2'], repeat: 0 },
    hurt: { rate: 10, frames: ['h0', 'h1'], repeat: 0 },
    death: { rate: 6, frames: ['x0', 'x1', 'x2', 'x3'], repeat: 0 },
  },
};
