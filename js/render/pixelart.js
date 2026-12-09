// ===================================================================
// 플레이어 도트 스프라이트 (32x32, 코드 안 픽셀 배열)
// 각 문자 = 팔레트 색 1픽셀, '.' = 투명. 상반신 24줄 + 다리 8줄을 조합해 프레임을 만듭니다.
// 오른쪽을 바라보는 그림이며, 왼쪽은 flipX 로 반전합니다.
// ===================================================================
G.PLAYER_SCALE = 2;   // 32px 도트를 화면에서 키우는 배율

G.PixelArt = {
  characters: {
    char_lyra: {
      palette: {
        K: '#07070d', // 외곽선
        H: '#2f3470', h: '#4a55a8', // 후드
        G: '#5a6088', g: '#8a90b8', // 헤드폰
        C: '#00e5ff', P: '#ff2e88', // 헤드폰 불빛
        S: '#f7d2b2', s: '#d49a78', // 피부
        E: '#0d0f1a', W: '#ffffff', // 눈
        J: '#24264d', j: '#383b78', // 재킷
        Y: '#f5e400',               // 형광 노랑 포인트
        L: '#2e3354', l: '#1d2138', // 바지
        B: '#16161f', b: '#0c0c13', // 신발
      },
      upper: [
        '................................', // 0
        '................................', // 1
        '............KKKKKKK.............', // 2
        '..........KKhhhhhhhKK...........', // 3
        '.........KhhHHHHHHHhhK..........', // 4
        '........KhHHHHHHHHHHHhK.........', // 5
        '.......KgKKHHHHHHHHHHHK.........', // 6
        '......KGgGGKHHHKKKKKKHHK........', // 7
        '......KGCCGKHHKSSSSSSKHK........', // 8
        '......KGCCGKHKSSSSSSSSKK........', // 9
        '......KGGGGKHKSSSSSWESSK........', // 10
        '.......KKKKHHKsSSSSWESSK........', // 11
        '........KHHHHKsSSSSSSSK.........', // 12
        '........KHHHHHKssSSSSK..........', // 13
        '.........KHHHHHKKKKKK...........', // 14
        '........KKJJJJJJJJYJK...........', // 15
        '.......KJJjJJYJJJJYJJK..........', // 16
        '......KJJjJJJYJJJJJJJJK.........', // 17
        '......KJJjJJJYJJJJKKJJK.........', // 18
        '......KJJjJJJYJJJKSSKJK.........', // 19
        '......KYYKJJJYJJJKSSKK..........', // 20
        '.......KKKJJJYJJJJKK............', // 21
        '........KYYYYYYYYYYK............', // 22
        '........KLLLLLLLLLLK............', // 23
      ],
      legs: {
        idle: [
          '........KLLLLKKLLLLK............',
          '........KLLLLK.KLLLK............',
          '........KLLLK..KLLLK............',
          '........KLLLK..KLLLK............',
          '........KBBBK..KBBBK............',
          '.......KBBBYK.KBBBBYK...........',
          '.......KKKKKK.KKKKKKK...........',
          '................................',
        ],
        strideA: [
          '........KlllLLLLLLLK............',
          '.......KlllK.KLLLLK.............',
          '......KlllK...KLLLLK............',
          '.....KlllK.....KLLLK............',
          '.....KbbbK......KBBBK...........',
          '....KbbbbK......KBBBBYK.........',
          '....KKKKKK......KKKKKKK.........',
          '................................',
        ],
        passA: [
          '........KLLLLLLLLLK.............',
          '.........KLLLKlllK..............',
          '.........KLLLKlllK..............',
          '.........KLLLKlllK..............',
          '.........KBBBKbbbK..............',
          '........KBBBBYbbbK..............',
          '........KKKKKKKKKK..............',
          '................................',
        ],
        strideB: [
          '........KLLLlllllllK............',
          '.......KLLLK.KllllK.............',
          '......KLLLK...KllllK............',
          '.....KLLLK.....KlllK............',
          '.....KBBBK......KbbbK...........',
          '....KBBBBYK.....KbbbbYK.........',
          '....KKKKKKK.....KKKKKKK.........',
          '................................',
        ],
        passB: [
          '........KLLLLLLLLLK.............',
          '.........KlllKLLLK..............',
          '.........KlllKLLLK..............',
          '.........KlllKLLLK..............',
          '.........KbbbKBBBK..............',
          '........KbbbbKBBBYK.............',
          '........KKKKKKKKKKK.............',
          '................................',
        ],
      },
      // [다리, 상반신 y 오프셋, 팔레트 교체]
      frames: [
        ['idle', 0, null],            // 0 대기
        ['idle', 1, { C: '#ff2e88' }], // 1 대기(숨쉬기 + 헤드폰 불빛 깜빡)
        ['strideA', 0, null],         // 2~5 걷기
        ['passA', 1, null],
        ['strideB', 0, null],
        ['passB', 1, null],
      ],
      anims: { idle: { frames: [0, 1], rate: 2.5 }, walk: { frames: [2, 3, 4, 5], rate: 10 } },
    },
  },

  // 픽셀 배열 → 캔버스 텍스처 + 프레임 + 애니메이션
  build(scene, key) {
    const def = this.characters[key];
    if (!def) return;
    if (!scene.textures.exists(key)) {
      const N = def.frames.length, S = 32;
      const tex = scene.textures.createCanvas(key, S * N, S);
      const ctx = tex.context;
      def.frames.forEach(([legKey, dy, swap], i) => {
        const pal = Object.assign({}, def.palette, swap || {});
        const put = (rows, y0) => rows.forEach((row, ry) => {
          for (let x = 0; x < S; x++) {
            const ch = row[x];
            if (!ch || ch === '.') continue;
            ctx.fillStyle = pal[ch] || '#ff00ff';
            ctx.fillRect(i * S + x, y0 + ry, 1, 1);
          }
        });
        put(def.upper, dy);
        put(def.legs[legKey], 24);
        tex.add(i, 0, i * S, 0, S, S);
      });
      tex.refresh();
      tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
    }
    for (const name in def.anims) {
      const ak = `${key}_${name}`;
      if (scene.anims.exists(ak)) continue;
      const a = def.anims[name];
      scene.anims.create({ key: ak, frames: a.frames.map(f => ({ key, frame: f })), frameRate: a.rate, repeat: -1 });
    }
  },
};
