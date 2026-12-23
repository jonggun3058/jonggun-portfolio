// 3스테이지 별 관측 다락방: 밤, 박공지붕 아래 침대와 망원경, 장난감과 책. 숨은 물건은 닮은 소품 사이에 섞여 있다
// 좌표: x 0~179, z 0~149. 안쪽은 x 4~175, z 4~145. 지붕은 가운데(z 74)가 높다
import { Grid } from './voxel.js';
import { F, R, make, goods, shelf, carton, stool, DARK, INK, IRON, CREAM, BRIGHT } from './props.js';

const NX = 180, NY = 80, NZ = 150, LOW = 38;
const roof = z => LOW + 34 * (1 - Math.abs(z - 74.5) / 74.5);
export default { id: 'attic', name: '별 관측 다락방', level: '보통', nx: NX, nz: NZ, start: [-38, 1.0], bg: '#1b1e33',
  light: { sky: '#dfe2ff', ground: '#6a5a66', amount: 2.0, sun: '#ffd9a0', power: 2.2 }, build };

const NAVY = '#34406f', WOOD = ['#7d5238', '#6a432d', '#8a5d40'], BLUE = ['#4f5f8a', '#3c4a70', '#465580'], GOLD = '#e9c25a', WHITE = '#f4f1ea';
const trunk = (w, h, d, c) => make(w, h, d, g => g.box(0, 0, 0, w, h, d, (i, j, k) => i % (w - 1 >> 1) < 2 || j === (h * .6 | 0) ? '#c79a4a' : c).box((w >> 1) - 1, (h * .6 | 0) - 2, d - 1, 3, 3, 1, GOLD));
const pile = n => make(12, n * 2, 10, g => { for (let i = 0; i < n; i++) { const c = R.pick(BRIGHT), a = R.int(0, 2), b = R.int(0, 2); g.box(a, i * 2, b, 10, 2, 8, (x, j, z) => j === 0 && z === 7 ? CREAM : c); } });
const cushion = c => make(14, 5, 14, g => g.box(0, 0, 0, 14, 5, 14, (i, j, k) => (j === 0 || j === 4) && (i === 0 || i === 13 || k === 0 || k === 13) ? undefined : (i + k) % 7 === 0 ? CREAM : c));

/* ---------- 섞어 놓을 소품: 숨은 물건과 색이나 모양이 닮은 것들 ---------- */
const deco = {
  castle: () => make(16, 20, 8, g => {                                                   // 로켓 옆: 빨강·하양 블록 성
    for (const x of [0, 10]) { g.cyl(x, 0, 1, 6, 12, (i, j) => j % 6 === 5 ? '#c9ced4' : '#eef0f2'); for (let t = 0; t < 3; t++) g.cyl(x + t, 12 + t * 2, 1 + t, 6 - t * 2, 2, '#d23c34'); }
    g.box(6, 0, 2, 4, 8, 4, '#eef0f2').box(7, 0, 5, 2, 4, 1, '#4fb3e0').box(2, 7, 6, 2, 3, 1, '#4fb3e0').box(12, 7, 6, 2, 3, 1, '#4fb3e0');
  }),
  tower: () => make(8, 20, 8, g => { g.cyl(0, 0, 0, 8, 2, '#c9ced4').cyl(1, 2, 1, 6, 11, (i, j) => j % 6 === 5 ? '#c9ced4' : '#eef0f2').box(3, 7, 6, 2, 3, 1, '#4fb3e0'); for (let t = 0; t < 3; t++) g.cyl(1 + t, 13 + t * 2, 1 + t, 6 - t * 2, 2, '#d23c34'); }),
  bear: () => make(9, 12, 8, g => {                                                      // 부엉이 옆: 갈색 곰 인형
    const a = '#8a5e3c', b = '#c9a877';
    g.box(1, 0, 1, 7, 6, 5, (i, j, k) => k === 4 && i > 1 && i < 5 ? b : a).box(1, 0, 6, 2, 2, 2, a).box(6, 0, 6, 2, 2, 2, a).box(1, 6, 1, 7, 5, 5, a).box(0, 10, 2, 3, 2, 2, a).box(6, 10, 2, 3, 2, 2, a).box(3, 6, 6, 3, 2, 1, b).set(3, 9, 5, INK).set(5, 9, 5, INK);
  }),
  vase: () => make(6, 11, 6, g => g.cyl(1, 0, 1, 4, 1, '#6a452b').cyl(0, 1, 0, 6, 6, (i, j) => j === 3 ? '#c9a877' : '#8a5e3c').cyl(1, 7, 1, 4, 1, '#8a5e3c').cyl(2, 8, 2, 2, 1, '#6a452b').cyl(1, 9, 1, 4, 1, '#8a5e3c')),
  snowglobe: () => make(8, 11, 8, g => g.cyl(0, 0, 0, 8, 2, '#9a5f35').ball(0, 2, 0, 8, (i, j) => j < 2 ? '#f4f6fa' : '#cfe6ea').box(3, 4, 7, 2, 3, 1, '#5f9350')),   // 모래시계 옆
  lantern: () => make(8, 14, 8, g => { const w = '#9a5f35'; g.box(0, 0, 0, 8, 2, 8, w).box(0, 10, 0, 8, 1, 8, w).box(2, 11, 2, 4, 1, 4, w).box(3, 12, 3, 2, 2, 2, IRON).box(1, 2, 1, 6, 8, 6, '#f0c96a'); for (const x of [0, 7]) for (const z of [0, 7]) g.box(x, 2, z, 1, 8, 1, w); }),
  rings: () => make(9, 11, 9, g => { ['#c9704a', '#efe2c4', '#d9925a', '#efe2c4'].forEach((c, i) => g.cyl(i >> 1, i * 2, i >> 1, 9 - (i >> 1) * 2, 2, c)); g.cyl(3, 8, 3, 3, 3, '#d9304a'); }),   // 왕관 옆: 고리 쌓기
  duckblock: c => make(5, 5, 5, g => g.box(0, 0, 0, 5, 5, 5, (i, j, k) => (i === 0 || i === 4) + (j === 0 || j === 4) + (k === 0 || k === 4) > 1 ? CREAM : c)),
  yarn: c => make(7, 7, 7, g => g.ball(0, 0, 0, 7, (i, j, k) => (i + j * 2 + k) % 4 === 0 ? CREAM : c)),            // 생쥐 옆: 회색·분홍 털실
  goldclock: () => make(11, 13, 4, g => g.box(0, 2, 0, 11, 11, 3, (i, j) => Math.hypot(i - 5, j - 5) <= 5.4 ? '#c9973a' : undefined).box(0, 2, 3, 11, 11, 1, (i, j) => { const r = Math.hypot(i - 5, j - 5); return r <= 3.9 ? '#fff7e0' : r <= 5.4 ? '#c9973a' : undefined; }).box(5, 7, 3, 1, 3, 1, INK).box(3, 7, 3, 2, 1, 1, INK).box(1, 0, 0, 2, 3, 4, '#a5792a').box(8, 0, 0, 2, 3, 4, '#a5792a')),   // 회중시계 옆: 탁상시계
  pillow: (c = WHITE) => make(5, 12, 12, g => g.box(0, 0, 0, 5, 12, 12, (i, j, k) => (j === 0 || j === 11) && (k === 0 || k === 11) || (i === 0 || i === 4) && (j === 0 || j === 11 || k === 0 || k === 11) ? undefined : c)),
};
// 순서를 정해 채우는 선반. rows는 아래 단부터, 숫자는 빈칸(숨은 물건 자리)
function display(w, h, d, levels, rows, opt) {
  const g = shelf(w, h, d, levels, [], opt), step = (h - 2) / levels;
  rows.forEach((row, l) => {
    let x = 3;
    for (const e of row) {
      if (typeof e === 'number') { x += e; continue; }
      const one = typeof e === 'string' ? goods[e]() : e;
      if (x + one.nx > w - 2) break;
      g.stamp(one, x, Math.round(l * step) + 2, Math.max(1, d - 2 - one.nz)); x += one.nx + 1;
    }
  });
  return g;
}

/* ---------- 구역마다 하나씩, 서로 닿지 않게 놓는다 ---------- */
function build() {
  R.reseed(2024);
  const g = new Grid(NX, NY, NZ), put = (p, x, y, z, rot = 0) => g.stamp(p, x, y, z, rot);
  g.box(0, 0, 0, NX, 2, NZ, (i, j, k) => k % 9 === 0 || (i + (k / 9 | 0) * 31) % 52 === 0 ? '#4f3527' : ['#75503a', '#6b4834', '#7d5740'][(k / 9 | 0) * 5 % 3]);
  g.cyl(60, 1, 54, 58, 1, (i, j, k) => { const r = Math.hypot(i - 28.5, k - 28.5), a = Math.atan2(k - 28.5, i - 28.5); return r > 26.5 ? GOLD : r < 10 + 6 * Math.cos(a * 5) ? '#f0d27a' : (i * 13 + k * 7) % 41 === 0 ? CREAM : NAVY; });   // 별 러그

  // 뒤 왼쪽: 책장. 위에는 시계 모음 (회중시계)
  put(display(48, 30, 13, 2, [['books', 'books', 'radio', 'books'], ['books', 'candle', 'candle', 'books', 'jar', 'books'], [deco.goldclock(), 12, deco.goldclock(), 'candle']], { color: WOOD }), 6, F, 6);
  // 뒤 가운데: 장난감 선반 (로켓)
  put(display(42, 30, 13, 2, [['toyball', 'carton', 'toyball', 'books'], ['robot', 'books', 'toyball', 'candle'], [deco.castle(), 12, deco.tower()]], { color: BLUE }), 56, F, 6);

  // 뒤 오른쪽: 침대. 머리맡에 흰 베개들 (유령)
  put(make(62, 30, 46, q => {
    q.box(58, 0, 0, 4, 30, 46, (i, j, k) => j > 26 || k < 3 || k > 42 ? WOOD[1] : WOOD[0]).box(0, 0, 0, 3, 18, 46, WOOD[1]).box(3, 9, 0, 55, 3, 46, WOOD[0]).box(3, 12, 1, 55, 5, 44, '#efe9dc');
    q.box(3, 12, 0, 32, 7, 46, (i, j, k) => (i * 7 + k * 11) % 53 < 2 ? '#f2d35a' : (i % 14 === 0 || k % 14 === 0) ? '#4a5a94' : NAVY).box(35, 17, 1, 3, 2, 44, '#dfe3f2');
  }), 102, F, 6);
  put(deco.pillow(), 154, F + 17, 8); put(deco.pillow('#e4e8f2'), 154, F + 17, 21); put(deco.pillow(), 154, F + 17, 37); put(deco.pillow('#e9e3f0'), 147, F + 17, 10);
  put(trunk(20, 7, 12, '#8a4a3a'), 112, F, 14); put(carton(14, 7, 12), 138, F, 30);        // 침대 밑
  put(make(10, 20, 14, q => q.box(0, 0, 0, 10, 20, 14, (i, j, k) => k === 13 && j > 1 && j < 18 && i > 0 && i < 9 && j !== 10 ? WOOD[2] : WOOD[1]).box(4, 5, 13, 2, 1, 1, GOLD).box(4, 14, 13, 2, 1, 1, GOLD)), 165, F, 8);
  put(goods.candle(), 168, F + 20, 13);

  // 오른쪽 박공벽: 큰 책장. 갈색 인형과 꽃병 사이 (부엉이)
  put(display(36, 54, 14, 3, [['books', 'carton', 'books', 'books'], [deco.bear(), 11, deco.vase(), 'books'], ['books', 'globe', 'books', 'jar'], ['basket', 'books', 'vase']], { color: WOOD }), 161, F, 58, 3);
  // 그 앞쪽: 유리와 나무 소품 선반 (모래시계)
  put(display(30, 38, 14, 2, [['jar', 'basket', 'jar'], [deco.lantern(), 9, deco.snowglobe()], ['vase', deco.snowglobe(), 'candle']], { back: false, color: BLUE }), 161, F, 96, 3);

  // 책상과 의자
  put(make(44, 24, 20, q => {
    q.box(0, 22, 0, 44, 2, 20, i => i % 11 ? WOOD[2] : WOOD[0]).box(0, 0, 0, 14, 22, 18, (i, j, k) => k === 17 && j % 7 === 6 ? WOOD[1] : WOOD[0]).box(41, 0, 0, 3, 22, 18, WOOD[1]).box(14, 6, 0, 27, 16, 2, WOOD[1]);
    for (let l = 0; l < 3; l++) q.box(6, 3 + l * 7, 18, 3, 1, 1, GOLD);
  }), 124, F, 60, 1);
  put(stool('#c9503a'), 147, F, 72);
  put(make(12, 18, 10, q => q.cyl(2, 0, 1, 8, 1, INK).box(5, 1, 4, 2, 9, 2, GOLD).cyl(1, 10, 0, 10, 3, '#3f8a6a').cyl(2, 13, 1, 8, 3, '#3f8a6a').cyl(3, 9, 2, 6, 1, '#fff2b8')), 127, F + 24, 62);
  put(goods.globe(), 128, F + 24, 91); put(pile(3), 129, F + 24, 77, 1);

  // 왼쪽: 상자, 천막, 장난감 상자 (왕관)
  put(carton(18, 16, 16), 6, F, 24); put(carton(14, 12, 13, '#cba272'), 8, F + 16, 25); put(carton(15, 11, 12), 6, F, 42);
  const T = 36;
  g.box(6, F, 57, T, 38, T, (i, j, k) => {                                               // 원뿔 천막. 입구는 +x 쪽
    const r = Math.hypot(i - T / 2 + .5, k - T / 2 + .5), R0 = 18 * (1 - j / 40);
    if (r > R0 || r < R0 - 1.8) return undefined;
    const a = Math.atan2(k - T / 2 + .5, i - T / 2 + .5);
    if (Math.abs(a) < .62 && j < 24) return undefined;
    return j % 9 === 4 ? '#e2a04a' : Math.floor((a + Math.PI) * 2.55) % 2 ? '#e9e0cf' : '#b8545a';
  });
  g.box(23, F + 38, 74, 1, 8, 1, DARK).box(25, F + 38, 76, 1, 6, 1, DARK).box(21, F + 38, 76, 1, 6, 1, DARK);
  put(cushion('#5a78b0'), 15, F, 68);
  put(make(28, 24, 18, q => {
    q.box(0, 0, 0, 28, 12, 18, (i, j, k) => i === 0 || i === 27 || k === 0 || k === 17 || j === 0 ? (j === 11 || (i % 9 === 4 && k === 17) ? '#c79a4a' : '#4a6a5a') : undefined).box(0, 12, 0, 28, 12, 1, (i, j) => j === 11 || i % 27 === 0 ? '#c79a4a' : '#4a6a5a');
    q.box(1, 1, 1, 26, 7, 16, (i, j, k) => ['#e3c15a', '#d97b4f', '#c9503a', '#e3c15a', '#4f8a7c'][((i / 4 | 0) * 3 + (k / 4 | 0) * 2 + (j / 4 | 0)) % 5]);
    q.stamp(deco.rings(), 17, 8, 4).stamp(deco.duckblock('#e3c15a'), 1, 8, 11).stamp(deco.duckblock('#c9503a'), 1, 8, 2);
  }), 6, F, 97, 1);

  // 앞 왼쪽: 빨래 건조대 (양말)
  for (const z of [104, 114]) g.box(32, F + 30, z, 40, 1, 1, '#c9ced4');
  for (const x of [31, 72]) g.box(x, F, 102, 1, 31, 1, IRON).box(x, F, 116, 1, 31, 1, IRON).box(x, F + 31, 102, 1, 1, 15, IRON);
  const towel = (x, z, w, h, c, s) => g.box(x, F + 30 - h, z, w, h, 1, (i, j) => j % s < 2 ? CREAM : c);
  towel(33, 104, 11, 17, '#3f6c94', 6); towel(59, 104, 12, 20, '#cf5b4b', 5); towel(34, 114, 9, 13, '#cf5b4b', 4); towel(61, 114, 9, 15, '#4f8a7c', 7);
  g.box(49, F + 17, 114, 8, 13, 1, (i, j) => j > 9 && i > 2 && i < 5 ? undefined : (j / 2 | 0) % 2 ? '#f5efe6' : '#cf3b3b');
  put(shelf(26, 18, 12, 1, ['cloth', 'carton'], { color: WOOD, top: ['cloth', 'basket'] }), 26, F, 132, 2); put(pile(5), 8, F, 131);

  // 앞 가운데: 삼각대 망원경과 음반 상자
  const leg = (x, z) => { for (let t = 0; t < 26; t++) g.box(Math.round(x + (94 - x) * t / 26), F + t, Math.round(z + (125 - z) * t / 26), 2, 1, 2, '#9a6a3f'); };
  leg(83, 116); leg(105, 116); leg(94, 139);
  for (let t = 0; t <= 34; t++) { const s = t < 8 ? 6 : t < 24 ? 8 : 10; g.ball(Math.round(75 + t * 1.05), F + 24 + Math.round(t * .5), 126 - (s >> 1), s, t % 24 < 2 ? GOLD : '#3b4a7a'); }
  put(make(17, 14, 12, q => { q.box(0, 0, 0, 17, 9, 12, (i, j, k) => i === 0 || i === 16 || k === 0 || k === 11 || j === 0 ? j % 4 === 3 ? DARK : '#b3834f' : undefined); ['#c9503a', '#3f6c94', '#e3c15a', '#4f8a7c'].forEach((c, i) => q.box(2, 1, 2 + i * 2, 13, 11 + i % 2, 1, c)); }), 62, F, 131);

  // 앞 오른쪽: 안락의자. 앉는 자리에 털실 (생쥐)
  put(make(30, 30, 28, q => {
    const c = (i, j, k) => (i + j) % 9 === 0 ? '#2f6a5c' : '#3a7d6c';
    q.box(2, 3, 2, 26, 8, 24, c).box(2, 11, 2, 26, 18, 6, c).box(0, 3, 4, 5, 15, 23, c).box(25, 3, 4, 5, 15, 23, c).box(6, 11, 8, 18, 3, 17, '#4f9a86');
    for (const x of [2, 25]) for (const z of [3, 23]) q.box(x, 0, z, 3, 3, 3, DARK);
  }), 116, F, 114, 2);
  put(deco.yarn('#a7a9b4'), 131, F + 14, 117); put(deco.yarn('#e39aa8'), 132, F + 14, 125);
  put(deco.yarn('#a7a9b4'), 112, F, 104); put(deco.yarn('#e39aa8'), 122, F, 106); put(deco.yarn('#8f93a6'), 136, F, 106);
  put(make(18, 32, 18, q => {                                                           // 축음기 탁자
    q.box(0, 14, 0, 18, 2, 18, WOOD[1]).box(3, 16, 3, 12, 5, 12, WOOD[2]).cyl(4, 21, 4, 10, 1, INK).ball(5, 22, 4, 9, (i, j, k) => Math.hypot(i - 4, k - 4) < j * .55 ? undefined : '#d9a83f'); for (const x of [0, 16]) for (const z of [0, 16]) q.box(x, 0, z, 2, 14, 2, WOOD[1]);
  }), 155, F, 127);

  // 방 가운데: 낮은 탁자, 방석, 책 더미, 장난감 기차
  g.cyl(78, F + 7, 72, 22, 2, (i, j, k) => (i + k) % 9 ? WOOD[2] : WOOD[0]); for (const [x, z] of [[83, 77], [93, 77], [83, 87], [93, 87]]) g.box(x, F, z, 2, 7, 2, WOOD[1]);
  put(goods.teapot(), 83, F + 9, 75); put(goods.mugs(), 86, F + 9, 86);
  put(cushion('#c9704a'), 84, F, 56); put(cushion('#d9b04a'), 104, F, 78); put(cushion('#5a78b0'), 62, F, 78);
  put(pile(6), 60, F, 22); put(pile(4), 76, F, 24); put(pile(3), 48, F, 88); put(pile(5), 104, F, 56);
  for (let a = 0; a < 90; a++) { const t = a / 90 * Math.PI * 2; g.box(Math.round(42 + 12 * Math.cos(t)), F, Math.round(38 + 12 * Math.sin(t)), 2, 1, 2, a % 3 ? '#8d8f98' : '#6a432d'); }
  put(make(17, 9, 4, q => q.box(0, 0, 0, 7, 5, 4, '#c9503a').box(0, 5, 0, 3, 4, 4, '#2f4b73').box(5, 5, 1, 1, 3, 2, INK).box(9, 0, 0, 7, 4, 4, '#4f8a7c').box(7, 1, 1, 2, 1, 2, INK)), 35, F + 1, 25);
  put(deco.duckblock('#4f8a7c'), 70, F, 44); put(deco.duckblock('#c9503a'), 78, F, 46); put(deco.duckblock('#e3c15a'), 73, F + 5, 44); put(goods.toyball(), 58, F, 42);

  /* 지붕 서까래, 태양계 모빌 (토성), 꼬마전구 */
  for (const x of [52, 122]) for (let z = 6; z < 144; z++) if (z < 73 || z > 75) g.box(x, Math.round(roof(z)) + 1, z, 3, 3, 1, z % 17 ? DARK : '#432a20');
  g.box(4, 74, 73, 172, 3, 3, DARK);
  g.box(88, 59, 74, 1, 15, 1, '#8d8f98').ball(83, 47, 69, 11, '#f4b43c').box(65, 58, 74, 48, 1, 1, '#8d8f98').box(88, 58, 52, 1, 1, 46, '#8d8f98');
  for (const [x, z, s, y, c, ring] of [[112, 74, 7, 46, '#6a9ad0'], [88, 52, 7, 45, '#5f9a86', '#c9d6dc'], [88, 97, 7, 49, '#b57aa8', '#d9c29a']]) {
    const o = s >> 1; g.ball(x - o, y, z - o, s, (i, j) => j % 3 ? c : CREAM).box(x, y + s, z, 1, 58 - y - s, 1, '#8d8f98');
    if (ring) g.cyl(x - o - 2, y + 3, z - o - 2, s + 4, 1, (i, j, k) => Math.hypot(i - 5, k - 5) > 3.9 ? ring : undefined);
  }
  g.box(65, 53, 74, 1, 5, 1, '#8d8f98');                                                // 토성을 매단 줄
  for (let x = 8; x < 174; x += 2) { const y = 36 - Math.round(3 * Math.abs(Math.sin(x / 11))); g.set(x, y, 4, INK).set(x + 1, y, 4, INK); if (x % 10 === 0) g.box(x, y - 2, 4, 2, 2, 1, ['#ffd86a', '#ff9f7a', '#9fd8ff'][x / 10 % 3]); }
  return { main: g, walls: walls() };
}
function walls() {
  const plank = (s, y) => s % 9 === 0 ? '#4a3a4f' : ['#63506a', '#5c4a63', '#6a5671'][(s / 9 | 0) % 3];
  const sky = (a, b) => (a * 17 + b * 29) % 71 === 0 ? '#fff4c2' : (a * 7 + b * 13) % 97 === 0 ? '#9fb4ff' : '#1f2a5c';
  const back = new Grid(NX, 80, 4, 0, F, 0).box(0, F, 0, NX, LOW - 2, 4, (i, j) => plank(i, j));
  // 별자리 지도
  back.box(18, F + 31, 3, 1, 1, 1, GOLD);
  const front = new Grid(NX, 80, 4, 0, F, NZ - 4).box(0, F, NZ - 4, NX, LOW - 2, 4, (i, j) => i > 60 && i < 112 && j > 10 && j < 32 ? i < 63 || i > 109 || j < 13 || j > 29 || Math.abs(i - 86) < 2 ? DARK : sky(i, j) : plank(i, j));
  const gable = (x, inner) => new Grid(4, 80, NZ, x, F, 0).box(x, F, 0, 4, 78, NZ, (i, j, k) => {
    if (j > roof(k) - 2) return undefined;
    const r = Math.hypot(k - 74, j - 40);
    if (inner && r < 19) return r > 16.5 || Math.abs(k - 74) < 1 || Math.abs(j - 40) < 1 ? DARK : sky(k, j);          // 둥근 창
    if (!inner && k > 14 && k < 50 && j > 24 && j < 46) return k < 17 || k > 47 || j < 27 || j > 43 ? DARK : sky(k * 3, j);
    return plank(k, j);
  });
  return [{ grid: back, n: [0, -1] }, { grid: gable(0, true), n: [-1, 0] }, { grid: gable(NX - 4, false), n: [1, 0] }, { grid: front, n: [0, 1] }];
}
