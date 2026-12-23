// 1스테이지 꽃집 온실: 유리벽 안의 화분, 분수, 작업대
// 좌표: x 0~159, z 0~149. 안쪽은 x 4~155, z 4~145
import { Grid } from './voxel.js';
import { F, R, make, goods, carton, sack, stool, crate, shelf, DARK, INK, IRON, CREAM } from './props.js';

const NX = 160, NY = 72, NZ = 150, WALL = 60;
export default { id: 'green', name: '꽃집 온실', level: '조금 쉬움', nx: NX, nz: NZ, start: [-38, 1.0], bg: '#27443b',
  light: { sky: '#f6fff2', ground: '#7f8c74', amount: 2.2, sun: '#fff0c8', power: 2.3 }, build };

const LEAF = ['#4d8a45', '#5fa04f', '#3f7440'], PETAL = ['#e2567a', '#f2b33d', '#f4f0e6', '#9a6bd0', '#ee7f4a', '#f29ab8'], WHITE = '#e9ede6', SLAT = ['#b98a58', '#a5784a'];
const POT = ['#c4683f', '#b5583a', '#d8cbb3', '#5f8b96', '#d99a5b'];
const pot = (g, x, z, s, h, c = R.pick(POT)) => g.cyl(x, 0, z, s, h, (i, j) => j >= h - 2 ? '#e0a27a' : c).cyl(x + 1, h - 1, z + 1, s - 2, 1, '#5d4330');

export const plants = {
  tulip: () => { const c = R.pick(PETAL); return make(8, 17, 8, g => { pot(g, 0, 0, 8, 6); for (const [x, z] of [[1, 1], [5, 2], [2, 5], [5, 5]]) { const h = R.int(4, 7); g.box(x, 6, z, 1, h, 1, LEAF[0]).box(x, 6, z + 1, 1, 3, 1, LEAF[1]).box(x - (x > 1 ? 1 : 0), 6 + h, z, 2, 3, 2, c); } }); },
  bush: () => { const c = R.pick(PETAL); return make(12, 17, 12, g => { pot(g, 2, 2, 8, 6); g.ball(0, 6, 0, 12, (i, j, k) => (i * 7 + j * 5 + k * 3) % 9 < 2 ? c : LEAF[(i + k) % 2], 11); }); },
  cactus: () => make(12, 19, 8, g => { pot(g, 2, 0, 8, 6); g.box(4, 6, 2, 4, 12, 4, (i, j, k) => (i + k) % 3 ? '#4f8f5a' : '#6fae6c').box(1, 10, 3, 3, 2, 2, '#4f8f5a').box(1, 12, 3, 2, 4, 2, '#4f8f5a').box(8, 8, 3, 3, 2, 2, '#4f8f5a').box(9, 10, 3, 2, 4, 2, '#4f8f5a').box(5, 18, 3, 2, 1, 2, '#ee6f9a'); }),
  fern: () => make(16, 15, 16, g => { pot(g, 4, 4, 8, 6); for (let a = 0; a < 14; a++) { const t = a / 14 * Math.PI * 2, r = R.int(5, 7), p = R.int(5, 8); for (let s = 0; s <= r; s++) g.box(Math.round(7.5 + s * Math.cos(t)), 6 + Math.round(p * Math.sin(s / r * 2.6)), Math.round(7.5 + s * Math.sin(t)), 1, 1, 2, LEAF[a % 3]); } }),
  lavender: () => make(8, 17, 8, g => { pot(g, 0, 0, 8, 6, '#d8cbb3'); for (let x = 1; x < 7; x += 2) for (let z = 1; z < 7; z += 2) { const h = R.int(3, 5); g.box(x, 6, z, 1, h, 1, '#6f9a5c').box(x, 6 + h, z, 1, 5, 1, (i, j) => j % 2 ? '#8a68c8' : '#a689dc'); } }),
  sunflower: () => make(11, 30, 9, g => { pot(g, 2, 1, 8, 7); g.box(5, 7, 4, 1, 14, 1, LEAF[0]).box(3, 11, 4, 2, 1, 2, LEAF[1]).box(6, 14, 4, 3, 1, 2, LEAF[1]); g.box(0, 19, 5, 11, 11, 2, (i, j, k) => { const r = Math.hypot(i - 5, j - 5); return r < 2.6 ? '#6b4327' : r < 5.4 && k === 0 ? '#f3bd2e' : undefined; }); }),
  leafy: () => make(16, 24, 16, g => { pot(g, 4, 4, 8, 7, '#d8cbb3'); g.box(7, 7, 7, 2, 8, 2, '#6f8f4a'); for (const [x, y, z] of [[0, 11, 3], [9, 13, 1], [2, 16, 9], [9, 17, 8], [5, 20, 4], [10, 10, 10]]) g.box(x, y, z, 6, 2, 5, (i, j, k) => (i === 0 || i === 5) && (k === 0 || k === 4) ? undefined : k === 2 ? '#7fbf62' : LEAF[1]); }),
};
const SMALL = ['tulip', 'lavender', 'tulip', 'cactus', 'bush'];

// 화분 받침대. 다리 사이가 비어 있다
const bench = (w, d, h, low = true) => make(w, h, d, g => {
  g.box(0, h - 2, 0, w, 2, d, (i, j, k) => k % 4 === 3 ? undefined : i % 13 === 0 ? SLAT[1] : SLAT[0]).box(0, h - 3, 0, w, 1, d, (i, j, k) => k === 0 || k === d - 1 || i === 0 || i === w - 1 ? SLAT[1] : undefined);
  for (const x of [0, w - 2, ...(w > 50 ? [w >> 1] : [])]) for (const z of [0, d - 2]) g.box(x, 0, z, 2, h - 2, 2, SLAT[1]);
  if (low) g.box(0, 4, 0, w, 1, d, SLAT[1]);
});
function row(g, kinds, x, y, z, len, along = 'x', gap = 1) {              // 화분을 한 줄로
  for (let p = 0; p < len;) {
    const one = plants[R.pick(kinds)](), n = along === 'x' ? one.nx : one.nz;
    if (p + n > len) break;
    along === 'x' ? g.stamp(one, x + p, y, z) : g.stamp(one, x, y, z + p);
    p += n + gap;
  }
}
export const tree = (h, s) => make(s, h, s, g => {
  const m = s >> 1;
  pot(g, m - 8, m - 8, 16, 11, '#d8cbb3'); g.box(m - 1, 10, m - 1, 3, h - 22, 3, '#7a5638');
  for (let n = 0; n < 11; n++) { const q = R.int(9, 13); g.ball(R.int(0, s - q), R.int(h - 30, h - q), R.int(0, s - q), q, (i, j, k) => (i * 3 + j * 7 + k * 5) % 23 === 0 ? '#f2b33d' : LEAF[(n + (i + j) % 2) % 3]); }
});

function build() {
  R.reseed(77);
  const g = new Grid(NX, NY, NZ), put = (p, x, y, z, rot = 0) => g.stamp(p, x, y, z, rot);
  // 바닥: 돌 타일과 이끼
  g.box(0, 0, 0, NX, 2, NZ, (i, j, k) => i % 12 === 0 || k % 12 === 0 ? '#7f9466' : ['#cdbfa2', '#c2b396', '#d6c9ae'][((i / 12 | 0) * 5 + (k / 12 | 0) * 3) % 3]);

  /* 가운데 분수 */
  g.cyl(58, F, 54, 44, 8, (i, j) => j === 7 ? '#d5d3c8' : '#b3b3aa').cyl(61, F + 1, 57, 38, 7, null).cyl(61, F, 57, 38, 5, (i, j, k) => (i * 3 + k * 7) % 17 === 0 ? '#9fdbe6' : '#5fb3cb');
  g.cyl(76, F + 4, 72, 8, 14, '#c4c3b8').cyl(70, F + 17, 66, 20, 3, (i, j) => j === 2 ? '#d5d3c8' : '#b3b3aa').cyl(72, F + 18, 68, 16, 2, '#7cc7da').cyl(77, F + 19, 73, 6, 6, '#c4c3b8').cyl(76, F + 25, 72, 8, 2, '#8fd3e2');
  for (const [x, z] of [[66, 62], [88, 66], [84, 86], [68, 84]]) g.cyl(x, F + 5, z, 6, 1, '#4f9a55').box(x + 2, F + 6, z + 2, 2, 1, 2, '#f29ab8');

  /* 왼쪽 벽: 긴 화분 받침대 */
  put(bench(96, 18, 17), 6, F, 27, 1);
  row(g, SMALL, 14, F + 17, 28, 94, 'z'); row(g, ['tulip', 'lavender'], 6, F + 17, 29, 92, 'z', 3);
  put(carton(11, 9, 12, '#b98a5a'), 9, F + 5, 32); put(carton(12, 9, 12), 8, F + 5, 58); put(goods.basket(), 9, F + 5, 88, 1);

  /* 뒤쪽 벽: 큰 화분과 받침대 */
  put(tree(56, 32), 5, F, 1 + 4 - 4);
  put(bench(62, 16, 20), 40, F, 6);
  row(g, ['cactus', 'tulip', 'cactus', 'lavender'], 41, F + 20, 12, 60); row(g, ['tulip', 'lavender'], 42, F + 20, 6 - 1, 0);
  put(carton(12, 8, 11, '#b98a5a'), 46, F + 5, 8); put(crate(15, 8, 12, '#c98a45'), 78, F + 5, 8);
  put(plants.leafy(), 104, F, 8); put(tree(58, 34), 121, F, 4);

  /* 오른쪽 벽: 뒤가 뚫린 선반과 작업대 */
  put(shelf(40, 44, 14, 3, ['jar', 'vase', 'basket', 'bowls'], { back: false, color: SLAT.concat('#c79a68'), top: ['vase', 'basket'] }), 141, F, 44, 3);
  put(make(46, 24, 18, q => {                                                          // 포장 작업대
    q.box(0, 22, 0, 46, 2, 18, (i) => i % 9 ? '#c79a68' : '#a5784a').box(0, 0, 16, 46, 22, 2, (i) => i % 6 ? '#7fa08a' : '#67887a').box(0, 0, 0, 2, 22, 18, '#67887a').box(44, 0, 0, 2, 22, 18, '#67887a').box(2, 9, 0, 42, 1, 16, '#a5784a');
  }), 112, F, 88, 3);
  ['#e2567a', '#f2b33d', '#8fb8d8'].forEach((c, i) => g.cyl(114, F + 24, 90 + i * 6, 5, 12, (a, j) => j % 11 === 0 ? CREAM : c));  // 포장지 두루마리
  put(goods.vase(), 121, F + 24, 112); put(plants.tulip(), 114, F + 24, 122 - 8); put(goods.basket(), 119, F + 24, 98, 3);
  put(goods.cloth(), 114, F + 10, 92, 1); put(goods.jar(), 116, F + 1, 120);
  put(stool('#e2a04a'), 130, F, 104);
  put(sack('#6d4c30'), 142, F, 92, 3); put(sack('#8a6238'), 142, F, 107, 3); put(carton(13, 12, 13), 142, F, 124);

  /* 앞쪽: 계단식 꽃 진열대 (앞면은 +z) */
  for (let l = 0; l < 3; l++) g.box(36, F, 128 - l * 11, 52, 6 + l * 7, 11, (i, j, k) => j === 5 + l * 7 ? SLAT[0] : i % 8 === 0 ? '#5f7f6a' : '#7fa08a');
  for (let l = 0; l < 3; l++) row(g, l === 2 ? ['bush', 'tulip'] : ['tulip', 'lavender'], 37, F + 6 + l * 7, 129 - l * 11, 50);
  // 티 테이블과 의자
  g.cyl(91, F + 16, 125, 20, 2, WHITE).box(100, F + 1, 134, 2, 15, 2, WHITE).cyl(96, F, 130, 10, 1, WHITE);
  put(goods.teapot(), 95, F + 18, 128); put(goods.mugs(), 98, F + 18, 137); put(stool('#e9ede6'), 114, F, 135);
  // 손수레
  put(make(28, 18, 14, q => {
    q.box(6, 6, 0, 18, 8, 14, (i, j, k) => i === 0 || i === 17 || k === 0 || k === 13 || j === 0 ? '#4f8f7a' : j < 6 ? '#5d4330' : undefined).box(22, 9, 1, 6, 1, 1, SLAT[1]).box(22, 9, 12, 6, 1, 1, SLAT[1]).box(20, 0, 2, 2, 6, 1, IRON).box(20, 0, 11, 2, 6, 1, IRON);
    q.box(1, 0, 5, 8, 8, 3, (i, j) => Math.hypot(i - 3.5, j - 3.5) < 4.2 ? Math.hypot(i - 3.5, j - 3.5) < 2 ? '#c9ced4' : INK : undefined);
  }), 28, F, 88 + 2, 0);
  for (const [x, z] of [[36, 93], [43, 95], [38, 98]]) g.box(x, F + 12, z, 1, 5, 1, LEAF[0]).box(x - 1, F + 17, z - 1, 3, 2, 3, R.pick(PETAL));
  // 물뿌리개
  const can = c => make(17, 14, 8, q => q.cyl(4, 0, 0, 8, 9, (i, j) => j === 7 ? CREAM : c).box(12, 3, 3, 1, 2, 2, c).box(13, 4, 3, 1, 3, 2, c).box(14, 6, 3, 1, 3, 2, c).box(15, 8, 2, 2, 2, 4, c).box(0, 2, 3, 1, 7, 2, c).box(1, 1, 3, 3, 1, 2, c).box(1, 9, 3, 6, 1, 2, c));
  put(can('#5f8fb5'), 92, F, 116); put(can('#e2a04a'), 30, F, 66, 0);
  // 바닥의 화분들
  [['sunflower', 28, 32], ['sunflower', 31, 45], ['leafy', 104, 36], ['fern', 40, 30], ['sunflower', 88, 34], ['fern', 92, 96 + 3], ['cactus', 62, 34], ['bush', 34, 110 - 34], ['leafy', 12, 126], ['tulip', 50, 44], ['tulip', 128, 44], ['bush', 124, 50 + 4], ['lavender', 133, 72], ['sunflower', 120, 70]]
    .forEach(([k, x, z]) => put(plants[k](), x, F, z));
  // 빈 화분 탑
  for (const [x, z, n] of [[26, 108, 4], [106, 60, 3]]) for (let i = 0; i < n; i++) g.cyl(x, F + i * 4, z, 8, 3, '#c4683f').cyl(x - 1, F + i * 4 + 3, z - 1, 10, 1, '#d98a60');

  /* 천장 틀과 매단 화분 */
  for (const z of [40, 110]) g.box(4, 64, z, 152, 2, 2, WHITE);
  for (const [x, z] of [[30, 40], [80, 40], [126, 40], [54, 110], [104, 110], [142, 110]]) {
    g.box(x, 52, z, 1, 12, 1, '#b8bdb5').cyl(x - 5, 46, z - 5, 11, 5, '#a5784a').ball(x - 6, 47, z - 6, 13, (i, j, k) => (i * 5 + j * 3 + k * 7) % 8 === 0 ? PETAL[(x / 8 | 0) % 6] : LEAF[(i + k) % 3], 9);
    for (const [a, b] of [[-5, 0], [4, 2], [0, 5]]) g.box(x + a, 46 - R.int(5, 10), z + b, 1, 11, 1, LEAF[1]);
  }
  return { main: g, walls: walls() };
}
function walls() {
  // 아래는 벽돌, 위는 유리와 흰 창틀
  const face = (s, y) => y < 10 ? (y % 5 === 0 || (s + (y / 5 | 0) * 6) % 12 === 0 ? '#a97b62' : '#c08c70') : y < 12 || y > WALL - 3 || s % 19 < 2 || y % 24 === 11 ? WHITE : (s + y) % 19 === 7 || (s + y) % 19 === 8 ? '#cdeae4' : '#a9d6cf';
  const back = new Grid(NX, WALL, 4, 0, F, 0).box(0, F, 0, NX, WALL, 4, (i, j) => face(i, j));
  const front = new Grid(NX, WALL, 4, 0, F, NZ - 4).box(0, F, NZ - 4, NX, WALL, 4, (i, j) => i > 64 && i < 94 && j < 44 ? i < 67 || i > 91 || j > 41 || Math.abs(i - 79) < 2 || j < 10 ? '#5f7f6a' : '#a9d6cf' : face(i, j));
  const left = new Grid(4, WALL, NZ, 0, F, 0).box(0, F, 0, 4, WALL, NZ, (i, j, k) => face(k, j));
  const right = new Grid(4, WALL, NZ, NX - 4, F, 0).box(NX - 4, F, 0, 4, WALL, NZ, (i, j, k) => face(k, j));
  return [{ grid: back, n: [0, -1] }, { grid: left, n: [-1, 0] }, { grid: right, n: [1, 0] }, { grid: front, n: [0, 1] }];
}
