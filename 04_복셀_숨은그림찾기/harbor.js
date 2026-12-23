// 4스테이지 바닷가 항구 마을: 넓은 야외. 대부분은 닮은 사물 사이에 섞고, 네 개는 구석에 숨긴다
// 좌표: x 0~299(왼→오), z 0~259(뒤→앞). 땅 윗면은 y 10, 바다 윗면은 y 4
import { Grid } from './voxel.js';
import { R, make, goods, carton, crate, barrel, sack, DARK, INK, IRON, CREAM, BRIGHT } from './props.js';
import { plants, tree } from './greenhouse.js';

const NX = 300, NY = 100, NZ = 260, L = 10, SEA = 4;
export default { id: 'harbor', name: '바닷가 항구 마을', level: '넓고 어려움', nx: NX, nz: NZ, start: [-38, 1.0], bg: '#5f9fb5',
  light: { sky: '#ffffff', ground: '#94927f', amount: 2.0, sun: '#fff0cf', power: 2.3 }, build };

const STONE = ['#c9bfa8', '#bdb39c', '#d3c9b3'], PLANK = ['#a87a50', '#966a44', '#b5875b'], LEAF = ['#4d8a45', '#5fa04f', '#3f7440'], SAND = '#ead9a8', WHITE = '#f2efe6';
const rockC = (i, j, k) => (i * 3 + j * 5 + k * 7) % 11 < 3 ? '#8d918e' : '#a3a7a2';

/* ---------- 집 ---------- */
function house(w, h, d, wall, roof, { door = 1, shutter = '#4f7f8c', dark = '#7a3f30' } = {}) {
  const top = Math.ceil(d / 2) + 2;
  return make(w + 6, h + top + 8, d + 8, g => {
    const cols = Math.floor((w - 4) / 14), off = (w - cols * 14 + 4) >> 1, colsD = Math.floor((d - 4) / 14), offD = (d - colsD * 14 + 4) >> 1;
    const face = (s, j, n, o) => {                                                       // 창문과 덧창
      const c = Math.floor((s - o + 2) / 14), a = s - o - c * 14, b = (j - 11) % 18;
      if (c < 0 || c >= n || j < 11 || j > h - 5 || (j - 11 - b) + 21 > h - 1 || b > 10) return null;
      if (a >= 0 && a < 8) return a === 0 || a === 7 || b === 0 || b === 10 || b === 5 || a === 4 ? WHITE : '#7fb4c6';
      return a === -2 || a === -1 || a === 8 || a === 9 ? shutter : null;
    };
    g.box(3, 0, 4, w, h, d, (i, j, k) => {
      const zf = k === 0 || k === d - 1, xf = i === 0 || i === w - 1;
      if (j < 5) return (i + k + (j > 2 ? 4 : 0)) % 8 === 0 || j === 2 ? '#8b8a82' : '#a5a49a';
      if (zf && xf) return WHITE;
      return (zf && face(i, j, cols, off)) || (xf && face(k, j, colsD, offD)) || (j === h - 1 ? WHITE : wall);
    });
    const dx = 3 + off + door * 14 - 1;                                                  // 문
    g.box(dx, 0, 4 + d - 1, 10, 24, 1, (i, j) => i === 0 || i === 9 || j === 23 ? WHITE : i === 7 && j === 10 ? '#d3b04c' : j > 15 && j < 21 && i > 2 && i < 7 ? '#7fb4c6' : dark).box(dx - 1, 0, 4 + d, 12, 2, 3, '#a5a49a');
    for (let c = 0; c < cols; c++) for (let y = 11; y + 21 <= h; y += 18) if (c !== door || y > 12) {   // 창가 꽃
      const x = 3 + off + c * 14; g.box(x, y - 3, 4 + d, 8, 2, 2, PLANK[1]).box(x, y - 1, 4 + d, 8, 2, 2, (i, j, k) => (i + j + k) % 2 ? LEAF[1] : ['#d5453f', '#f29ab8', '#f2c84b'][(c + y) % 3]);
    }
    for (let j = 0; j < top; j++) {                                                      // 지붕
      const len = d + 4 - 2 * j; if (len < 1) break;
      g.box(1, h + j, 2 + j, w + 4, 1, len, (i, _, k) => { const skin = k < 2 || k > len - 3; return i < 2 || i > w + 1 ? (skin ? dark : undefined) : skin ? ((i + (j % 2) * 2) % 4 === 0 ? dark : roof) : wall; });
    }
    g.box(w - 8, h + 4, 8, 6, top, 6, (i, j) => j > top - 3 ? '#6f6d68' : (i + j) % 4 === 0 ? '#8f5b48' : '#a96a54');
  });
}
/* ---------- 시장 좌판 (앞면 +z). 물건은 앞쪽 반에 놓는다 ---------- */
const stall = (color, list) => make(34, 36, 24, g => {
  g.box(1, 0, 7, 32, 12, 16, (i, j, k) => j === 11 ? PLANK[2] : i % 6 === 0 ? PLANK[1] : PLANK[0]);
  for (const x of [1, 31]) for (const z of [1, 11]) g.box(x, z > 5 ? 12 : 0, z, 2, z > 5 ? 17 : 31, 2, WHITE);
  for (let k = 0; k < 14; k++) g.box(0, 32 - (k >> 2), k, 34, 1, 1, i => (i >> 2) & 1 ? WHITE : color);
  g.box(0, 27, 13, 34, 2, 1, i => (i >> 2) & 1 ? WHITE : color);
  for (const [p, x, z] of list) g.stamp(p, x, 12, z);
});
const heap = (w, d, c, leaf) => make(w, 7, d, g => { for (let x = 0; x + 4 <= w; x += 4) for (let z = 0; z + 4 <= d; z += 4) { g.ball(x, 0, z, 4, c); if (x + 8 <= w && z + 8 <= d) g.ball(x + 2, 3, z + 2, 4, c); if (leaf) g.set(x + 1, 4, z + 1, leaf); } });
const lantern = () => make(8, 12, 8, g => { g.cyl(1, 0, 1, 6, 1, '#a5792a').cyl(1, 1, 1, 6, 7, (i, j) => i % 5 === 0 ? '#a5792a' : '#f2cf6a').cyl(0, 8, 0, 8, 1, '#c9973a').cyl(1, 9, 1, 6, 1, '#c9973a').box(3, 10, 3, 2, 2, 2, '#a5792a'); });
const flask = c => make(5, 14, 5, g => g.cyl(0, 0, 0, 5, 9, (i, j) => j > 2 && j < 6 ? CREAM : c).cyl(1, 9, 1, 3, 4, c).box(2, 13, 2, 1, 1, 1, '#b98a5a'));

/* ---------- 거리와 바다의 소품 ---------- */
const bollard = () => make(7, 11, 7, g => g.cyl(1, 0, 1, 5, 9, (i, j) => j > 3 && j < 7 ? WHITE : '#2f3036').cyl(0, 9, 0, 7, 2, '#2f3036'));
const buoy = (c, s = 9) => make(s, s + 3, s, g => g.ball(0, 0, 0, s, (i, j) => j === (s >> 1) ? WHITE : c).box((s >> 1) - 1, s - 1, (s >> 1) - 1, 2, 3, 2, INK));
const topiary = c => make(11, 18, 11, g => g.cyl(3, 0, 3, 5, 3, '#b5683f').cyl(2, 3, 2, 7, 4, (i, j, k) => (i + j) % 3 ? '#c98350' : '#b5683f').ball(0, 6, 0, 11, (i, j, k) => (i * 5 + j * 3 + k * 7) % 7 === 0 ? '#5f9350' : c));
export const shrub = s => make(s, s, s, g => g.ball(0, -1, 0, s, (i, j, k) => (i * 3 + j * 5 + k * 2) % 6 === 0 ? '#7fae56' : LEAF[(i + k) % 2], s));
export const rock = (s, h) => make(s, h, s, g => g.ball(0, -(h >> 1), 0, s, rockC, h + (h >> 1)));
const oar = (h, c = PLANK[1]) => make(6, h, 2, g => g.box(2, 0, 0, 2, h, 2, c).box(0, 0, 0, 6, 11, 2, (i, j) => (i === 0 || i === 5) && (j === 0 || j === 10) ? undefined : c).box(1, h - 2, 0, 4, 2, 2, c));
export const lampPost = () => make(9, 46, 9, g => g.cyl(2, 0, 2, 5, 3, INK).box(4, 3, 4, 1, 34, 1, INK).cyl(1, 37, 1, 7, 6, (i, j) => j === 0 || j === 5 ? INK : '#fff0b0').cyl(2, 43, 2, 5, 2, INK));
export const seat = () => make(30, 16, 9, g => { for (const x of [2, 26]) g.box(x, 0, 1, 2, 7, 7, IRON); g.box(0, 7, 1, 30, 2, 8, (i, j, k) => k % 3 === 2 ? undefined : PLANK[0]).box(0, 11, 0, 30, 4, 1, PLANK[0]).box(3, 7, 0, 1, 7, 1, IRON).box(26, 7, 0, 1, 7, 1, IRON); });
function boat(len, wid, h, c, extra) {
  return make(len, h + 40, wid, g => {
    const m = (len - 1) / 2, half = (i, j) => (wid / 2) * Math.pow(1 - Math.pow(Math.abs(i - m) / (m + 1), 3), .8) * (.72 + .28 * j / h), cz = (wid - 1) / 2;
    g.box(0, 0, 0, len, h, wid, (i, j, k) => { const r = half(i, j) - Math.abs(k - cz); return r < 0 ? undefined : r < 1.6 || j < 2 ? (j === h - 1 ? WHITE : j === h - 3 ? WHITE : c) : j < h - 3 ? PLANK[(i >> 2) % 2] : undefined; });
    extra?.(g, h);
  });
}
export const parasol = c => make(23, 30, 23, g => { g.box(11, 0, 11, 1, 28, 1, WHITE); for (let j = 0; j < 5; j++) g.cyl(j * 2, 20 + j, j * 2, 23 - j * 4, 1, (i, _, k) => { const n = 23 - j * 4, a = Math.atan2(k - (n - 1) / 2, i - (n - 1) / 2); return Math.floor((a + Math.PI) / Math.PI * 4) % 2 ? WHITE : c; }); });

function build() {
  R.reseed(4242);
  const g = new Grid(NX, NY, NZ), put = (p, x, y, z, rot = 0) => g.stamp(p, x, y, z, rot), on = (p, x, z, rot = 0) => put(p, x, L, z, rot);
  const shore = x => 212 + Math.round(3 * Math.sin(x / 9)), sand = z => Math.max(SEA, L - Math.floor((z - 160) / 9));

  /* 땅과 바다 */
  g.box(0, 0, 160, NX, SEA, 100, (i, j, k) => j < 3 ? '#3f8aa5' : (i + ((k / 5 | 0) % 3) * 9) % 27 < 5 && k % 5 === 2 ? '#a5dbe4' : (i * 3 + k * 7) % 31 === 0 ? '#5fb0c6' : '#4a9ab4');
  g.box(0, 0, 0, NX, L, 160, (i, j, k) => {
    if (j < L - 1) return (i % 14 === 0 || k % 14 === 0 || j % 4 === 0) ? '#858478' : '#9c9a8c';
    if (k > 154) return i % 16 === 0 ? '#a29c8b' : '#ddd5c2';                             // 부두 가장자리 돌
    if (i < 52 && k > 56 && k < 102) return (i * 7 + k * 5) % 13 < 3 ? '#8fb865' : '#7da856';   // 잔디 정원
    return i % 10 === 0 && (k / 7 | 0) % 2 || (i + 5) % 10 === 0 && !((k / 7 | 0) % 2) || k % 7 === 0 ? '#a79d87' : STONE[((i / 10 | 0) * 3 + (k / 7 | 0) * 5) % 3];
  });
  for (let x = 206; x < NX; x++) for (let z = 160; z < shore(x); z++) g.box(x, SEA - 1, z, 1, sand(z) - SEA + 1, 1, (x * 7 + z * 11) % 29 === 0 ? '#d9c48c' : z > shore(x) - 4 ? '#d3c08e' : SAND);

  /* 집 */
  on(house(42, 32, 32, '#e8c79a', '#c0593f'), 4, 6);
  on(house(36, 50, 32, '#d98a78', '#7a5a4a', { shutter: '#f2efe6', dark: '#5a4038' }), 62, 6);
  on(house(46, 32, 32, '#f0e6cf', '#4f7f8c', { shutter: '#c0593f', dark: '#36606b' }), 114, 6);
  g.box(133, L + 34, 15, 20, 38, 20, (i, j, k) => { const e = i === 0 || i === 19 || k === 0 || k === 19, r = Math.hypot((k === 0 || k === 19 ? i : k) - 9.5, j - 27); return j > 34 || ((i === 0 || i === 19) && (k === 0 || k === 19)) ? WHITE : e && r < 8 ? r > 6.8 ? '#36606b' : (Math.abs((k === 0 || k === 19 ? i : k) - 9.5) < 1 && j > 26 && j < 33) || (j === 27 && (k === 0 || k === 19 ? i : k) > 9 && (k === 0 || k === 19 ? i : k) < 14) ? INK : WHITE : '#e6d8b8'; });   // 시계탑
  for (let j = 0; j < 12; j++) g.box(132 + j, L + 72 + j, 14 + j, 22 - 2 * j, 1, 22 - 2 * j > 0 ? 22 - 2 * j : 1, j % 3 ? '#4f7f8c' : '#36606b');
  on(house(36, 32, 32, '#a9c4b0', '#b5683f', { shutter: '#5a4038' }), 176, 6);
  on(house(44, 50, 32, '#e6b85f', '#8a4a3a', { shutter: '#3f7440', dark: '#5f3328' }), 226, 6);
  on(house(40, 32, 30, '#b9cbd8', '#c0593f', { shutter: '#f2efe6' }), 254, 60, 3);

  /* 시장: 좌판 여섯 */
  on(stall('#d5453f', [[plants.tulip(), 1, 14], [plants.bush(), 21, 10], [plants.tulip(), 10, 7], [plants.lavender(), 2, 7]]), 66, 62);                       // 꽃 (앵무새)
  on(stall('#3f7f9c', [[flask('#4a8f6a'), 1, 15], [flask('#8a5a3a'), 7, 16], [flask('#4a8f6a'), 20, 15], [flask('#4f86a5'), 26, 16], [flask('#8a5a3a'), 4, 9], [flask('#4a8f6a'), 14, 9], [flask('#4f86a5'), 24, 9]]), 106, 62);   // 음료 (편지 든 병)
  on(stall('#e0a23a', [[lantern(), 1, 14], [lantern(), 20, 15], [lantern(), 6, 7 + 0], [lantern(), 24, 7]]), 196, 62);                                         // 등불 (종)
  on(stall('#5f9350', [[heap(12, 8, '#cf3b2e', '#4d8a45'), 1, 14], [heap(8, 8, '#cf3b2e', '#4d8a45'), 25, 14], [heap(28, 4, '#e8902e'), 2, 8]]), 62, 112, 2);   // 과일 (게)
  on(stall('#b56a7c', [[goods.vase(), 2, 15], [goods.bowls(), 10, 14], [goods.teapot(), 19, 14], [goods.vase(), 5, 8], [goods.vase(), 24, 7]]), 104, 112);      // 그릇
  on(stall('#4f7f8c', [0, 1, 2, 3, 4].map(i => [make(5, 3, 13, q => q.box(1, 0, 0, 3, 2, 10, i % 2 ? '#8fa9b8' : '#a9bcc6').box(0, 0, 10, 5, 2, 3, '#7a93a3').set(2, 1, 1, INK)), 2 + i * 6, 9])), 190, 112, 2);   // 생선

  /* 광장 가운데: 우물과 나무, 가로등 줄 */
  g.cyl(147, L, 82, 20, 10, (i, j, k) => (i + j * 2 + k) % 6 === 0 ? '#8b8a82' : '#a5a49a').cyl(150, L + 1, 85, 14, 9, null).cyl(150, L, 85, 14, 4, '#3f8aa5');
  for (const x of [147, 165]) g.box(x, L + 10, 91, 2, 16, 2, PLANK[1]); for (let j = 0; j < 7; j++) g.box(144, L + 26 + j, 82 + j, 26, 1, 20 - 2 * j, i => i % 5 === 0 ? '#8a4a3a' : '#c0593f'); g.box(156, L + 14, 91, 2, 12, 1, '#d9c99a').cyl(154, L + 9, 89, 6, 5, PLANK[1]);
  on(tree(56, 26), 170, 60); on(tree(48, 22), 231, 62); on(tree(50, 28), 24, 64);
  for (const x of [54, 144, 236]) on(lampPost(), x, 102);
  const flags = ['#ee7b22', WHITE, '#f2b33d', '#ee7b22', WHITE];
  for (const [a, b] of [[59, 147], [149, 239]]) for (let x = a; x <= b; x++) {            // 가로등 사이 깃발 줄 (물고기)
    const t = (x - a) / (b - a), y = L + 40 - Math.round(20 * t * (1 - t)); if (x < a + 3 || x > b - 3) continue; g.set(x, y, 106, INK);
    const n = Math.floor((x - a) / 9), m = (x - a) % 9; if (m === 0 && x + 7 <= b - 3 && !(a === 59 && (n === 3))) for (let j = 0; j < 8; j++) g.box(x + (j >> 1), y - 1 - j, 106, 7 - 2 * (j >> 1), 1, 1, flags[n % 5]);
  }
  on(seat(), 156, 110); on(seat(), 60, 92); on(seat(), 196, 92, 2);

  /* 화분 거리 (아이스크림)와 정원 (거북이) */
  for (const [x, c] of [[104, '#f0a5b8'], [118, '#f0a5b8'], [146, '#f0a5b8'], [160, '#f6d6de']]) on(topiary(c), x, 50 - 2);
  for (const [k, x, z] of [['tulip', 52, 50], ['bush', 178, 50], ['leafy', 206, 48], ['sunflower', 226, 50], ['sunflower', 240, 50], ['fern', 6, 48 - 1]]) on(plants[k](), x, z);
  for (const [s, x, z] of [[12, 4, 66], [10, 6, 84], [11, 30, 92 - 1], [9, 43, 87], [12, 40, 57], [8, 18, 60]]) on(shrub(s), x, z);
  for (let x = 2; x < 52; x += 4) if (x < 22 || x > 32) g.box(x, L, 102, 2, 7, 1, WHITE); g.box(2, L + 4, 102, 21, 1, 1, WHITE).box(34, L + 4, 102, 18, 1, 1, WHITE);
  for (const [x, z] of [[20, 80], [26, 94], [10, 97], [45, 98]]) g.box(x, L, z, 1, 3, 1, LEAF[0]).box(x - 1, L + 3, z - 1, 3, 2, 3, R.pick(['#f2c84b', '#f29ab8', WHITE]));

  /* 부두: 말뚝(펭귄), 부표 더미(문어), 짐, 노(기타) */
  for (let x = 6; x < 200; x += 16) if (!(x > 34 && x < 54) && !(x > 122 && x < 144) && x !== 86) on(bollard(), x, 151);
  for (const [x, z, c, s] of [[4, 110, '#cf3b2e', 10], [16, 108, '#e8902e', 9], [27, 111, '#cf3b2e', 9], [5, 123, '#cf3b2e', 9], [30, 123, '#cf3b2e', 10], [16, 134, '#e8902e', 10], [4, 136, '#cf3b2e', 10], [29, 136, '#cf3b2e', 9]]) on(buoy(c, s), x, z);
  on(crate(18, 12, 14), 46, 128 + 8); on(carton(15, 13, 14), 104, 136); on(barrel(), 122, 136); on(barrel(), 68, 136); on(carton(13, 10, 12, '#cba272'), 86, 136); on(sack('#d8b04c'), 142, 138); on(crate(18, 12, 13, '#e8902e'), 157, 137); put(carton(17, 11, 11), 157, L + 13, 138);
  on(crate(12, 13, 14, '#8fa9b8'), 148, 123); put(crate(11, 10, 12), 148, L + 14, 124); on(barrel(), 175, 127);                    // 짐 더미 (잠수 헬멧)
  put(carton(12, 10, 11, '#cba272'), 106, L + 13, 137);
  g.box(196, L, 149, 46, 2, 2, PLANK[1]).box(196, L + 20, 149, 46, 2, 2, PLANK[1]).box(194, L, 148, 2, 24, 4, PLANK[1]).box(242, L, 148, 2, 24, 4, PLANK[1]);   // 노 걸이
  [[197, 34, PLANK[1]], [203, 38, '#c98a4a'], [222, 36, '#c98a4a'], [229, 33, PLANK[1]], [236, 37, '#b5683f']].forEach(([x, h, c]) => on(oar(h, c), x, 146));
  on(house(34, 22, 26, '#8fb0b5', '#5a6a70', { shutter: WHITE, dark: '#44525a' }), 252, 116, 0);   // 보트 창고
  on(crate(11, 11, 10), 254, 107); put(crate(10, 9, 10, '#8fa9b8'), 254, L + 12, 107); on(carton(11, 10, 12), 284, 106);                       // 창고 뒤 골목 (보물상자)

  /* 나무 부두와 배 */
  const pier = (x, w, z1) => { g.box(x, L - 2, 160, w, 2, z1 - 160, (i, j, k) => k % 4 === 0 ? PLANK[1] : PLANK[(k >> 2) % 2 * 2]); for (let z = 168; z < z1; z += 16) for (const a of [x + 1, x + w - 3]) g.box(a, SEA, z, 2, 4, 2, DARK).box(a, L, z, 2, 5, 2, DARK); };
  pier(36, 18, 240); pier(126, 16, 226);
  const sea = (p, x, z, rot = 0) => put(p, x, SEA, z, rot);
  sea(boat(56, 24, 12, '#c0453a', (q, h) => {
    q.box(30, h - 3, 6, 16, 17, 12, (i, j, k) => j > 6 && j < 13 && (i % 5 > 0) && (k === 0 || k === 11) || j > 6 && j < 13 && k % 4 > 0 && (i === 0 || i === 15) ? '#7fb4c6' : j === 16 ? '#c0453a' : WHITE).box(20, h - 3, 11, 2, 36, 2, PLANK[1]).box(8, h + 20, 11, 14, 1, 1, PLANK[1]);
    q.box(8, h - 3, 7, 8, 5, 10, (i, j, k) => (i + j + k) % 2 ? '#5f8a8c' : '#86adad');
  }), 62, 174);
  sea(boat(44, 18, 9, '#3f6c94', (q, h) => { q.box(21, h - 3, 8, 2, 40, 2, WHITE); for (let j = 0; j < 30; j++) q.box(24, h + 3 + j, 8, Math.max(1, 17 - (j * .55 | 0)), 1, 1, j % 10 < 3 ? '#e8902e' : WHITE); }), 158, 182);
  for (const [x, z, c, r] of [[6, 176, '#e3b23a', 1], [64, 216, '#4f8a7c', 0], [150, 224, '#b5683f', 0], [22, 224, '#c98a5a', 1 - 1 + 1]]) if (x !== 22) sea(boat(26, 12, 7, c, (q, h) => q.box(8, h - 3, 1, 3, 1, 10, PLANK[2]).box(16, h - 3, 1, 3, 1, 10, PLANK[2])), x, z, r);
  for (const [x, z, s] of [[96, 214, 9], [106, 224, 10], [86, 236, 10], [112, 240, 9], [98, 246, 10], [80, 248, 9]]) sea(buoy('#e8b92e', s), x, z);     // 노란 부표 (잠수함)
  on(crate(12, 9, 12, '#8fa9b8'), 39, 218); on(barrel(), 127, 206); on(goods.basket(), 39, 204); for (const [x, z] of [[41, 178], [130, 180]]) g.cyl(x, L, z, 9, 2, '#d9c99a').cyl(x + 2, L, z + 2, 5, 2, null);

  /* 해변 (소라)과 등대 */
  const beach = (p, x, z, rot = 0) => put(p, x, sand(z + 6), z, rot);
  beach(parasol('#d5453f'), 214, 164); beach(parasol('#3f7f9c'), 262, 162);
  for (const [x, z, c] of [[240, 170, '#f2c84b'], [286, 176, '#e07f9a']]) for (let k = 0; k < 24; k++) g.box(x, sand(z + k), z + k, 11, 1, 1, k % 6 < 3 ? c : WHITE);
  for (const [x, z, s, h] of [[212, 194, 11, 8], [226, 190, 9, 6], [208, 206, 12, 8], [236, 200, 11, 8], [247, 196, 9, 6], [220, 204, 7, 5]]) put(rock(s, h), x, sand(z + s - 1), z);
  g.box(258, sand(192), 188 - 0, 12, 5, 8, (i, j) => j === 4 && i % 3 === 1 ? undefined : '#dcc58a').box(260, sand(192) + 5, 190, 4, 5, 4, '#dcc58a').box(262, sand(192) + 10, 192, 1, 4, 1, '#d5453f');   // 모래성
  for (let j = 0; j < 14; j++) { const s = 50 - Math.round(j * 1.5); g.cyl(272 - 8 - (s >> 1), j, 231 - (s >> 1), s, 1, (i, _, k) => rockC(i, j, k)); }
  for (let j = 0; j < 58; j++) { const s = 23 - Math.round(j / 9); g.cyl(264 - (s >> 1), 14 + j, 231 - (s >> 1), s, 1, Math.floor(j / 10) % 2 ? '#cf3f36' : WHITE); }
  g.cyl(251, 72, 218, 27, 2, INK).cyl(257, 74, 224, 15, 10, (i, j) => i % 4 === 0 ? INK : '#ffe9a0'); for (let j = 0; j < 7; j++) g.cyl(255 + j, 84 + j, 222 + j, 19 - 2 * j, 1, '#cf3f36');
  g.box(260, 14, 242, 8, 14, 1, (i, j) => i === 0 || i === 7 || j === 13 ? WHITE : '#5a4038');
  for (const [x, z, s, h] of [[222, 226, 13, 9], [212, 240, 10, 7], [230, 246, 9, 6], [180, 246, 11, 7], [4, 248, 11, 8]]) sea(rock(s, h), x, z);
  return { main: g, walls: [] };
}
