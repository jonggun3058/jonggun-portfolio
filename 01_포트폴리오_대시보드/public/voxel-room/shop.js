// 2스테이지 골목 잡화점: 가게 안(가구·진열품)과 바깥 골목을 칸으로 채운다
// 좌표: x 0~189(왼→오), y 위로, z 0~177(뒤→앞). 가게 안은 x 4~185, z 4~131, 골목은 z 136~177
import { Grid } from './voxel.js';
import { F, R, make, goods, shelf, crate, carton, barrel, sack, plant, stool, lamp, plank,
  KITCHEN, FOOD, TOYS, HOME, WOOD, DARK, CREAM, INK, IRON, BRIGHT } from './props.js';

const NX = 190, NY = 72, NZ = 178, WALL = 58;

export default { id: 'shop', name: '골목 잡화점', level: '보통', nx: NX, nz: NZ, start: [-38, 1.0], bg: '#22363d',
  light: { sky: '#fff4e2', ground: '#7d6f6a', amount: 2.1, sun: '#ffe0ae', power: 2.3 }, build };

/* ---------- 가게 전체 ---------- */
function build() {
  R.reseed(1218);
  const g = new Grid(NX, NY, NZ);
  const put = (p, x, y, z, rot = 0) => g.stamp(p, x, y, z, rot);

  // 바닥: 안쪽은 나무, 골목은 돌
  g.box(0, 0, 0, NX, 2, 136, (i, j, k) => (k % 8 === 0 || (i + (k >> 3) * 23) % 46 === 0) ? '#8a5f3f' : ['#a87850', '#b08158', '#a07049'][(k >> 3) * 7 % 3]);
  g.box(0, 0, 136, NX, 2, 42, (i, j, k) => k > 37 ? '#8b8f8d' : (i % 14 === 0 || (k + (Math.floor(i / 14) % 2) * 7) % 14 === 0) ? '#6f7574' : '#9a9f9a');
  g.box(92, 1, 66, 34, 1, 40, (i, j, k) => i < 2 || k < 2 || i > 31 || k > 37 ? '#e2c98c' : (i + k) % 10 < 2 || Math.abs(i - k + 60) % 10 < 2 ? '#c98a4c' : '#94433c');   // 러그
  g.box(106, 1, 118, 28, 1, 13, (i, j, k) => i % 3 ? '#6b5a48' : '#594a3b');                       // 현관 매트

  /* 뒤쪽 벽: 높은 선반 */
  put(shelf(50, 52, 14, 4, FOOD, { back: false, top: ['basket', 'carton', 'radio'] }), 6, F, 5);
  put(shelf(48, 46, 13, 3, [...HOME, ...KITCHEN], { color: ['#5f7f78', '#48645f', '#557069'] }), 58, F, 10);
  put(carton(18, 13, 9), 74, F + 46, 14); put(carton(13, 10, 9, '#cba272'), 93, F + 46, 13);
  put(goods.globe(), 61, F + 46, 12);
  put(shelf(36, 52, 14, 4, [...FOOD, ...KITCHEN], { back: false, top: ['jar', 'vase', 'basket'] }), 108, F, 5);
  // 냉장고
  put(make(28, 50, 18, q => {
    q.box(0, 0, 0, 28, 50, 18, (i, j, k) => k === 17 && i > 2 && i < 25 && j > 5 && j < 42 ? null : j > 42 ? '#c9503a' : '#dfe3df').box(1, 1, 1, 26, 41, 1, '#b8cdd2');
    for (let l = 0; l < 4; l++) { q.box(1, 5 + l * 10, 1, 26, 1, 16, '#aebbbd'); for (let x = 3; x < 23; x += 5) q.stamp(l % 2 ? goods.bottle() : goods.can(), x, 6 + l * 10, 10); }
  }), 146, F, 5);
  put(carton(20, 14, 16), 150, F + 50, 6);

  /* 오른쪽 벽 */
  put(shelf(40, 50, 14, 4, [...TOYS, ...HOME], { color: ['#94583f', '#6f3f2d', '#83503a'], top: ['books', 'globe', 'carton'] }), 171, F, 26, 3);
  put(shelf(32, 38, 14, 3, HOME, { back: false, top: ['robot', 'vase', 'radio'] }), 171, F, 98, 3);
  put(carton(15, 12, 14), 170, F, 70); put(carton(12, 9, 11, '#cba272'), 172, F + 12, 71);

  /* 왼쪽 벽: 낮은 가구 */
  put(shelf(42, 24, 13, 2, [...KITCHEN, ...FOOD], { top: ['bowls', 'jar', 'basket', 'mugs'] }), 5, F, 22, 1);
  [['#d9a33a', 0], ['#c4463a', 1], ['#7d9a45', 2]].forEach(([c, i]) => {
    g.box(5, F, 68 + i * 13, 16, 8, 12, plank());
    put(crate(16, 8, 12, c), 5, F + 8, 68 + i * 13);
  });
  put(shelf(22, 28, 14, 2, TOYS, { color: ['#c08a45', '#96652d', '#b07d3d'], top: ['books', 'toyball', 'candle'] }), 5, F, 108, 1);

  /* 가운데: 양면 진열대 */
  put(shelf(56, 32, 11, 3, FOOD, { color: ['#6f7f8c', '#515f6b', '#637380'], top: ['can', 'carton', 'jar'] }), 40, F, 53, 0);
  put(shelf(56, 32, 11, 3, [...TOYS, ...KITCHEN], { color: ['#6f7f8c', '#515f6b', '#637380'] }), 40, F, 42, 2);
  g.box(39, F, 41, 1, 32, 24, '#515f6b').box(96, F, 41, 1, 32, 24, '#515f6b');

  /* 천 덮은 탁자 (아래가 비어 있다. 왼쪽과 앞쪽은 천이 바닥까지) */
  for (const x of [38, 85]) for (const z of [84, 107]) g.box(x, F, z, 3, 20, 3, DARK);
  g.box(36, F + 20, 82, 54, 2, 30, (i, j, k) => (i >> 2) + (k >> 2) & 1 ? '#c9503a' : '#f0e4cc');
  g.box(36, F + 2, 111, 54, 18, 1, (i, j) => (i >> 2) + (j >> 2) & 1 ? '#c9503a' : '#f0e4cc');
  g.box(36, F + 2, 82, 1, 18, 30, (i, j, k) => (k >> 2) + (j >> 2) & 1 ? '#c9503a' : '#f0e4cc');
  g.box(37, F + 13, 82, 53, 7, 1, (i, j) => (i >> 2) + (j >> 2) & 1 ? '#c9503a' : '#f0e4cc');
  g.box(89, F + 13, 82, 1, 7, 30, (i, j, k) => (k >> 2) + (j >> 2) & 1 ? '#c9503a' : '#f0e4cc');
  put(carton(14, 11, 12), 42, F, 94); put(crate(16, 9, 12), 58, F, 96);
  [['radio', 40, 87], ['teapot', 58, 86], ['bowls', 74, 85], ['robot', 41, 100], ['clock', 54, 101], ['basket', 66, 99], ['toyball', 80, 101], ['mugs', 82, 88], ['candle', 51, 92], ['candle', 76, 96]]
    .forEach(([k, x, z]) => put(goods[k](), x, F + 22, z));

  /* 계산대 (손님은 -x 쪽, 뒤쪽 +x는 뚫린 선반) */
  g.box(128, F, 62, 2, 26, 46, (i, j, k) => k % 9 === 0 || j < 3 ? DARK : '#9c6640');
  g.box(130, F, 62, 14, 26, 2, '#8a5a38').box(130, F, 106, 14, 26, 2, '#8a5a38').box(130, F, 78, 14, 26, 1, '#7a4e30');
  g.box(130, F, 62, 14, 1, 46, DARK).box(130, F + 13, 64, 14, 1, 42, WOOD[1]);
  g.box(126, F + 26, 60, 20, 2, 50, (i, j, k) => k % 11 === 0 ? '#6b4128' : '#7d4d30');
  put(goods.books(), 132, F + 1, 66, 1); put(carton(10, 9, 9), 132, F + 1, 96); put(goods.jar(), 134, F + 14, 68); put(goods.cloth(), 133, F + 14, 82, 1); put(goods.bowls(), 134, F + 14, 96);
  put(make(16, 16, 14, q => {                                                                      // 금전등록기
    q.box(0, 0, 0, 16, 5, 14, '#7c4a3a').box(1, 5, 0, 14, 5, 10, '#a35c44').box(2, 10, 0, 12, 6, 4, '#7c4a3a').box(3, 12, 4, 10, 3, 1, '#d9e6c8');
    for (let x = 2; x < 14; x += 3) for (let z = 5; z < 9; z += 2) q.box(x, 10, z, 2, 1, 1, CREAM);
    q.box(4, 2, 14 - 1, 8, 1, 1, '#d3b04c');
  }), 129, F + 28, 80, 1);
  put(goods.jar(), 130, F + 28, 60); put(goods.jar(), 138, F + 28, 66); put(goods.candle(), 131, F + 28, 101); put(goods.basket(), 128, F + 28, 67, 3);
  put(stool('#4f8a7c'), 152, F, 82);

  /* 곳곳의 물건 */
  put(barrel(), 104, F, 22 + 2); put(sack('#d8b04c'), 120, F, 24); put(sack('#a5472f'), 134, F, 27); put(barrel(), 150, F, 36);
  put(crate(18, 13, 16, '#e6c23c'), 102, F, 40); put(crate(18, 9, 14, '#c4463a'), 122, F, 42);     // 레몬·사과 상자
  put(plant(20, 36), 116, F, 108);
  put(plant(16, 26, '#4f7a94'), 24, F, 6 + 16);
  put(stool('#c9503a'), 96, F, 112); put(stool('#dd9a3a'), 24, F, 52);
  // 우산꽂이
  put(make(14, 34, 14, q => {
    q.cyl(0, 0, 0, 14, 15, (i, j) => j % 5 === 0 ? '#3f5f66' : '#567f86').cyl(1, 2, 1, 12, 13, null);
    q.cyl(1, 2, 1, 12, 4, '#4a6f76');
    [[8, 1, '#3f6c94'], [9, 8, '#e3c15a'], [4, 1, '#7d9a52']].forEach(([x, z, c]) => q.box(x, 2, z, 3, 20, 3, c).box(x + 1, 22, z + 1, 1, 6, 1, IRON).box(x + 1, 28, z + 1, 1, 2, 3, DARK));
  }), 148, F, 115);
  // 창가 낮은 진열대
  g.box(28, F, 119, 60, 12, 11, plank('#a87245', '#80512f', 10));
  ['robot', 'teapot', 'globe', 'toyball', 'vase', 'clock'].forEach((k, i) => put(goods[k](), 30 + i * 10, F + 12, 120));
  // 사다리와 빗자루
  for (const x of [97, 105]) g.box(x, F, 6, 2, 50, 2, '#c39a5e'); for (let y = 8; y < 50; y += 8) g.box(99, F + y, 6, 6, 2, 2, '#a87f48');
  g.box(178, F + 8, 90, 2, 34, 2, '#c39a5e').box(175, F, 88, 8, 8, 6, (i) => i % 2 ? '#d6b25a' : '#b8923e');

  /* 천장 들보와 매달린 것들 */
  for (const z of [36, 96]) g.box(4, 64, z, 182, 3, 3, plank(DARK, '#432a20', 13));
  [[28, 36, '#c9503a'], [84, 36, '#4f8a7c'], [140, 36, '#dd9a3a'], [56, 96, '#dd9a3a'], [112, 96, '#c9503a'], [160, 96, '#4f8a7c']].forEach(([x, z, c]) => put(lamp(c), x - 6, 47, z - 6));
  for (const x of [14, 28, 42, 76, 90, 130, 144, 178]) g.box(x, 57, 97, 1, 7, 1, INK).ball(x - 2, 51, 95, 6, R.pick(['#e88f4a', '#e3c15a', '#c9503a']));

  /* 바깥 골목 */
  // 화분대
  g.box(8, F, 138, 44, 8, 12, plank('#93633f', '#6d4529', 11)).box(9, F + 6, 139, 42, 2, 10, '#5a3f2c');
  for (let x = 9; x < 50; x += 5) for (let z = 139; z < 148; z += 4) {
    const c = R.pick(['#cf3b2e', '#e8b33d', '#e07f9a', '#f0ead9', '#cf3b2e']), h = R.int(5, 10);
    g.box(x + 1, F + 8, z + 1, 1, h, 1, '#4d7f45').box(x, F + 9, z, 4, 2, 4, (i, j, k) => (i + j + k) % 3 ? '#5f9350' : undefined).box(x, F + 8 + h, z, 3, 2, 3, c).set(x + 1, F + 10 + h, z + 1, '#f2d35a');
  }
  // 긴 의자
  for (const x of [62, 98]) g.box(x, F, 141, 3, 11, 10, IRON);
  for (let k = 0; k < 3; k++) g.box(59, F + 11, 141 + k * 4, 46, 2, 3, '#a8703f');
  g.box(59, F + 16, 139, 46, 3, 2, '#a8703f').box(59, F + 21, 139, 46, 3, 2, '#a8703f').box(62, F + 11, 139, 3, 12, 2, IRON).box(98, F + 11, 139, 3, 12, 2, IRON);
  put(goods.cloth(), 64, F + 13, 143); put(goods.basket(), 86, F + 13, 142);
  // 자판기
  put(make(26, 50, 17, q => {
    q.box(0, 0, 0, 26, 50, 16, (i, j) => j < 3 ? INK : '#b8392f').box(2, 24, 15, 17, 22, 1, '#dfeaea').box(21, 26, 16, 3, 8, 1, INK).box(3, 6, 16, 15, 6, 1, INK).box(21, 18, 16, 3, 2, 1, '#d3b04c');
    for (let l = 0; l < 3; l++) for (let x = 3; x < 18; x += 3) q.box(x, 26 + l * 7, 16, 2, 5, 1, R.pick(BRIGHT));
  }), 134, F, 139);
  // 양동이와 상자들 (자판기 오른쪽)
  g.cyl(162, F, 138, 17, 13, (i, j) => j === 11 ? '#6f7d84' : '#93a3a9').cyl(163, F + 1, 139, 15, 12, null).cyl(163, F + 1, 139, 15, 7, '#4b8fb0');
  put(crate(20, 12, 13, '#7d9a45'), 157, F, 156); put(carton(18, 13, 11), 158, F + 13, 157); put(carton(15, 14, 12), 138, F, 160);
  // 우체통
  put(make(14, 34, 12, q => q.box(5, 0, 4, 4, 12, 4, INK).box(0, 12, 0, 14, 18, 12, (i, j, k) => k === 11 && j === 12 && i > 2 && i < 11 ? INK : '#bf3a30').box(1, 30, 1, 12, 2, 10, '#a22f27')), 112, F, 156);
  // 자전거
  const wheel = x => { for (let a = 0; a < 90; a++) { const t = a / 90 * Math.PI * 2; g.box(x + Math.round(8.5 * Math.cos(t)), F + 9 + Math.round(8.5 * Math.sin(t)), 160, 1, 1, 2, INK); } for (let r = -7; r < 8; r++) { g.set(x + r, F + 9, 160, '#a9b0b3'); g.set(x, F + 9 + r, 160, '#a9b0b3'); } };
  const bar = (x1, y1, x2, y2, c) => { for (let t = 0; t <= 30; t++) g.box(Math.round(x1 + (x2 - x1) * t / 30), F + Math.round(y1 + (y2 - y1) * t / 30), 160, 2, 2, 2, c); };
  wheel(24); wheel(56);
  bar(24, 9, 34, 22, '#4f8a7c'); bar(24, 9, 40, 9, '#4f8a7c'); bar(40, 9, 33, 24, '#4f8a7c'); bar(40, 9, 51, 22, '#4f8a7c'); bar(34, 21, 51, 22, '#4f8a7c'); bar(56, 9, 50, 27, '#4f8a7c');
  g.box(30, F + 25, 158, 8, 2, 6, INK).box(49, F + 27, 154, 2, 2, 14, IRON); put(goods.basket(), 53, F + 19, 157);
  // 가로등
  g.box(180, F, 168, 6, 3, 6, INK).box(182, F, 170, 2, 58, 2, INK).box(168, F + 56, 170, 16, 2, 2, INK).box(164, F + 53, 168, 8, 3, 6, INK).box(165, F + 52, 169, 6, 1, 4, '#fff2b8');

  // 숨길 자리 비우기 (찻잔, 별)
  g.box(7, F + 13, 24, 10, 9, 13, null);
  g.box(177, F + 14, 109, 7, 10, 11, null);

  return { main: g, walls: buildWalls() };
}

/* ---------- 벽 4면 (카메라 쪽 벽은 접힌다) ---------- */
function paper(s, y) { return y < 14 ? s % 8 === 0 ? '#54705f' : '#66836f' : y < 16 ? '#3f5548' : (s % 12 === 5 && y % 12 === 5) || (s % 12 === 11 && y % 12 === 11) ? '#cf9f68' : '#e6d3a6'; }
function buildWalls() {
  const brick = (s, y) => y % 6 === 0 || (s + (Math.floor(y / 6) % 2) * 6) % 12 === 0 ? '#8b5a49' : '#a96a54';
  const back = new Grid(NX, WALL, 4, 0, F, 0).box(0, F, 0, NX, WALL, 4, (i, j, k) => k === 3 ? paper(i, j) : brick(i, j));
  const side = (x, inner) => new Grid(6, WALL, 136, inner ? x : x - 2, F, 0).box(x, F, 0, 4, WALL, 136, (i, j, k) => i === (inner ? 3 : 0) ? paper(k, j) : brick(k, j));
  const left = side(0, true), right = side(186, false);
  // 왼쪽 벽: 창문과 액자
  const windowAt = (g, x, z) => g.box(x, F + 28, z, 4, 24, 34, (i, j, k) => j < 2 || j > 21 || k < 2 || k > 31 || k === 16 || k === 17 || j === 12 ? DARK : '#a9d3d8');
  windowAt(left, 0, 28); windowAt(right, 186, 68);
  const frame = (g, x, y, z, w, h, c) => g.box(x, y, z, 1, h, w, (i, j, k) => j === 0 || k === 0 || j === h - 1 || k === w - 1 ? DARK : (j * 2 + k) % 9 < 3 ? c : CREAM);
  frame(left, 4, F + 34, 76, 16, 14, '#4f8a7c'); frame(left, 4, F + 30, 98, 12, 18, '#c9503a'); frame(left, 4, F + 38, 114, 14, 10, '#dd9a3a');
  // 앞벽: 진열창, 문, 간판, 차양
  const front = new Grid(NX, WALL + 8, 18, 0, F, 130);
  front.box(0, F, 132, NX, WALL, 4, (i, j, k) => k === 0 ? paper(i, j) : j < 14 ? '#3f6358' : brick(i, j));
  const glass = (x, w) => front.box(x, F + 14, 132, w, 28, 4, (i, j) => i < 2 || i > w - 3 || j < 2 || j > 25 || i % 20 === 0 ? '#2f4b43' : null);
  glass(12, 84); glass(138, 42);
  front.box(106, F, 132, 26, 44, 4, (i, j) => i < 2 || i > 23 || j > 41 ? '#2f4b43' : i > 5 && i < 20 && j > 14 && j < 38 ? null : '#b3743f');
  front.box(126, F + 20, 131, 2, 3, 6, '#d3b04c');
  front.box(6, F + 43, 136, 178, 3, 10, i => (i >> 3) & 1 ? '#f0e4cc' : '#c9503a').box(6, F + 40, 145, 178, 4, 1, i => (i >> 3) & 1 ? '#f0e4cc' : '#c9503a');
  front.box(40, F + 47, 136, 110, 17, 3, (i, j) => i < 2 || i > 107 || j < 2 || j > 14 ? '#d3b04c' : '#2f4b43');
  sign(front, '골목잡화점', 52, F + 49, 139);
  return [{ grid: back, n: [0, -1] }, { grid: left, n: [-1, 0] }, { grid: right, n: [1, 0] }, { grid: front, n: [0, 1] }];
}
// 글자를 작은 그림판에 쓴 뒤, 칠해진 점마다 블록을 놓는다
function sign(g, text, x, y, z) {
  const c = document.createElement('canvas'); c.width = 90; c.height = 14;
  const p = c.getContext('2d', { willReadFrequently: true });
  p.font = '13px "Apple SD Gothic Neo","Noto Sans KR",sans-serif'; p.textBaseline = 'middle';
  [...text].forEach((ch, i) => p.fillText(ch, 1 + i * 18, 7));
  const d = p.getImageData(0, 0, 90, 14).data;
  for (let j = 0; j < 14; j++) for (let i = 0; i < 90; i++) if (d[(j * 90 + i) * 4 + 3] > 110) g.set(x + i, y + 12 - j, z, '#fbeec8');
}
