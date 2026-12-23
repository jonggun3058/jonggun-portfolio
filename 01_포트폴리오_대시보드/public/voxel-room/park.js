// 5스테이지 놀이공원: 가장 넓은 야외. 대부분은 닮은 사물 사이에 섞고, 네 개는 구석에 숨긴다
// 좌표: x 0~419(왼→오), z 0~379(뒤→앞). 땅 윗면은 y 10. 첫 화면을 가리지 않게 높은 기구는 뒤쪽에 둔다
import { Grid } from './voxel.js';
import { R, make, carton, crate, barrel, sack, DARK, INK, IRON, CREAM } from './props.js';
import { plants, tree } from './greenhouse.js';
import { seat, lampPost, shrub, rock, parasol } from './harbor.js';

const NX = 420, NY = 132, NZ = 380, L = 10;
export default { id: 'park', name: '놀이공원', level: '아주 넓고 어려움', nx: NX, nz: NZ, start: [-38, 1.0], bg: '#7fb8c9',
  light: { sky: '#ffffff', ground: '#93a07f', amount: 2.0, sun: '#fff0cf', power: 2.3 }, build };

const WHITE = '#f2efe6', RED = '#d5453f', GOLD = '#e0b03a', BLUE = '#3f7fae', TEAL = '#4f9a8c', PINK = '#ee8fb0', YELLOW = '#f2c84b', ORANGE = '#e8902e', PURPLE = '#8a68b8', GREEN = '#5f9f50';
const PLANK = ['#a87a50', '#966a44', '#b5875b'], LEAF = ['#4d8a45', '#5fa04f', '#3f7440'], PARTY = [RED, YELLOW, BLUE, TEAL, PINK, ORANGE, PURPLE];
const wedge = (n, a, b) => (i, k, s) => Math.floor((Math.atan2(k + .5 - s / 2, i + .5 - s / 2) / Math.PI + 1) * n / 2 + 1e-6) % 2 ? a : b;   // 부채꼴 줄무늬

/* ---------- 찾을 물건과 바탕이 같은 모양 (items.js도 쓴다) ---------- */
export const horse = (c, mane, saddle, horn) => make(7, 20, 18, g => {
  g.box(1, 6, 3, 5, 5, 10, c).box(2, 9, 11, 3, 6, 3, c).box(2, 13, 12, 3, 3, 5, c).box(2, 13, 17, 3, 2, 1, c).box(2, 16, 12, 1, 1, 1, c).box(4, 16, 12, 1, 1, 1, c);
  for (const [x, z] of [[1, 3], [4, 3], [1, 11], [4, 11]]) g.box(x, 0, z, 2, 6, 2, (i, j) => j < 2 ? INK : c);
  g.box(3, 10, 10, 1, 7, 1, mane).box(3, 16, 11, 1, 1, 2, mane).box(3, 4, 1, 1, 6, 2, mane).box(0, 8, 6, 7, 4, 4, (i, j) => i > 0 && i < 6 && j < 3 ? undefined : saddle).set(2, 14, 15, INK).set(4, 14, 15, INK);
  if (horn) g.box(3, 16, 14, 1, 4, 1, horn);
});
export const bear = (a, b, ear = a) => make(8, 11, 7, g => {
  g.box(1, 0, 1, 6, 6, 5, (i, j, k) => k === 4 && i > 0 && i < 5 && j > 0 && j < 5 ? b : a).box(1, 5, 1, 6, 5, 5, a).box(0, 9, 2, 2, 2, 2, ear).box(6, 9, 2, 2, 2, 2, ear);
  g.box(3, 6, 6, 2, 2, 1, b).set(3, 7, 6, INK).set(2, 8, 5, INK).set(5, 8, 5, INK).box(0, 3, 2, 1, 3, 2, ear).box(7, 3, 2, 1, 3, 2, ear).box(1, 0, 5, 2, 2, 2, ear).box(5, 0, 5, 2, 2, 2, ear);
});
export const ring = (s, h, c) => make(s, h, s, g => g.box(0, 0, 0, s, h, s, (i, j, k) => { const r = Math.hypot(i + .5 - s / 2, k + .5 - s / 2), e = j === 0 || j === h - 1 ? .7 : 0; return r <= s / 2 - e + .05 && r >= s * .2 + e ? c(i, j, k) : undefined; }));

/* ---------- 섞일 상대 ---------- */
const cup = (a, b) => make(22, 11, 20, g => { g.cyl(0, 0, 0, 20, 1, WHITE).cyl(2, 1, 2, 16, 10, (i, j, k) => j === 9 ? GOLD : j === 5 || (i + k) % 6 === 0 && j === 3 ? b : a).cyl(4, 3, 4, 12, 8, null).cyl(4, 2, 4, 12, 1, PLANK[0]).cyl(8, 3, 8, 4, 5, GOLD).cyl(6, 8, 6, 8, 1, WHITE).box(18, 3, 8, 3, 1, 3, a).box(20, 4, 8, 1, 3, 3, a).box(18, 7, 8, 3, 1, 3, a); });
const car = (c, n = 0) => make(16, 11, 10, g => g.box(1, 1, 1, 14, 6, 8, (i, j, k) => j > 1 && i > 1 && i < 12 && k > 0 && k < 7 ? undefined : j === 3 ? YELLOW : c).box(3, 3, 2, 2, 7, 6, INK).box(9, 3, 2, 2, 7, 6, INK).box(15, 2, 3, 1, 3, 4, n ? YELLOW : IRON).box(2, 0, 0, 3, 3, 10, INK).box(11, 0, 0, 3, 3, 10, INK));
const log = (n, c = '#6f7348') => make(n, 6, 6, g => g.box(0, 0, 0, n, 6, 6, (i, j, k) => Math.hypot(j - 2.5, k - 2.5) > 3 ? undefined : i === 0 || i === n - 1 ? '#c9b07a' : (i * 3 + j * 5 + k * 7) % 9 < 2 ? '#59603a' : c));
const bottle = c => make(5, 12, 5, g => g.cyl(0, 0, 0, 5, 7, (i, j) => j === 3 ? c : WHITE).cyl(1, 7, 1, 3, 4, WHITE).cyl(1, 11, 1, 3, 1, c));
const pumpkin = (s = 11) => make(s, s, s, g => g.ball(0, 0, 0, s, (i, j, k) => (i * 2 + k) % 5 === 0 ? '#c9681c' : ORANGE, s - 2).box((s >> 1) - 1, s - 3, s >> 1, 2, 3, 2, '#5c7a3a'));
const balloon = (c, n = 14) => make(9, 10 + n, 9, g => g.ball(0, n, 0, 9, (i, j, k) => i === 2 && j > 4 && k > 5 ? WHITE : c, 10).box(4, 0, 4, 1, n, 1, '#e8e4d8'));
const flower = (c, h) => make(9, h + 5, 3, g => g.box(4, 0, 1, 1, h, 1, LEAF[0]).box(2, 4, 1, 2, 1, 1, LEAF[1]).box(5, 6, 1, 2, 1, 1, LEAF[1]).art(0, h - 4, 1, ['..cc.cc..', '.cccccc..', '.ccyyccc.', '..cyyycc.', '.cccyycc.', '.cccccc..', '..cc.cc..'], { c, y: YELLOW }, 2));
const orb = (h, s, c = LEAF) => make(s, h, s, g => g.box((s >> 1) - 1, 0, (s >> 1) - 1, 3, h - s + 2, 3, '#8a6238').ball(0, h - s, 0, s, (i, j, k) => (i * 3 + j * 5 + k * 2) % 6 === 0 ? c[2] : c[(i + k) % 2], s));
const post = () => make(3, 15, 3, g => g.box(0, 0, 0, 3, 13, 3, (i, j) => j === 10 || j === 11 ? RED : j < 2 ? INK : '#f0bd35').box(0, 13, 0, 3, 2, 3, '#e8a9b8'));
const bumper = c => make(15, 20, 15, g => g.cyl(0, 0, 0, 15, 3, (i, j, k) => j === 1 && (i * 7 + k * 5) % 6 === 0 ? YELLOW : '#8d979f').cyl(1, 3, 1, 13, 4, (i, j, k) => k > 9 && j === 2 && (i === 3 || i === 9) ? WHITE : c).cyl(3, 4, 3, 9, 3, null).box(4, 3, 3, 7, 6, 2, INK).box(7, 4, 9, 1, 4, 1, IRON).box(7, 7, 1, 1, 13, 1, IRON));
const bun = () => make(10, 9, 10, g => { for (const [x, z] of [[2, 2], [7, 2], [2, 7], [7, 7]]) g.box(x, 0, z, 1, 5, 1, DARK); g.cyl(0, 5, 0, 10, 1, '#8a5a38').cyl(0, 6, 0, 10, 1, GREEN).cyl(0, 7, 0, 10, 2, (i, j, k) => j === 1 && Math.hypot(i - 4.5, k - 4.5) > 4 ? undefined : '#d99a4e'); });
const hedgeC = (i, j, k) => (i * 3 + j * 5 + k * 7) % 11 === 0 ? '#6fae54' : (i + j + k) % 2 ? '#4a8843' : '#437c3d';
const topiary = kind => make(17, 24, 11, g => {
  g.box(3, 0, 1, 11, 5, 9, (i, j) => j > 3 ? '#e0a27a' : '#b5683f');
  if (kind === 'cone') for (let j = 0; j < 17; j++) { const s = 11 - Math.round(j * .55); g.cyl(8 - (s >> 1), 5 + j, 5 - (s >> 1), s, 1, (i, _, k) => hedgeC(i, j, k)); }
  if (kind === 'balls') g.ball(3, 5, 0, 11, hedgeC, 9).ball(4, 13, 1, 8, hedgeC, 7).ball(6, 19, 3, 5, hedgeC, 5);
  if (kind === 'swan') g.box(2, 5, 2, 12, 5, 7, hedgeC).box(1, 9, 3, 4, 3, 5, hedgeC).box(12, 9, 4, 3, 9, 3, hedgeC).box(12, 17, 4, 5, 3, 3, hedgeC);
  if (kind === 'rabbit') g.box(4, 5, 1, 9, 8, 9, hedgeC).box(5, 12, 2, 7, 6, 7, hedgeC).box(5, 18, 4, 2, 6, 2, hedgeC).box(10, 18, 4, 2, 6, 2, hedgeC);
});

/* ---------- 놀이 부스 (앞면 +z). 뒤로 갈수록 높은 계단에 경품을 둔다 ---------- */
export const STEP = [8, 14, 20];                                   // 앞·가운데·뒤 계단 윗면 높이
const booth = (color, list) => make(44, 46, 30, g => {
  g.box(1, 0, 27, 42, 9, 3, (i, j) => j === 8 ? PLANK[2] : (i >> 2) & 1 ? WHITE : color).box(1, 0, 0, 42, 38, 1, (i, j) => j < 2 || j > 35 || i < 2 || i > 39 ? WHITE : Math.abs((i % 14) - 6.5) + Math.abs((j % 12) - 6) < 4 ? YELLOW : ((i / 14 | 0) + (j / 12 | 0)) % 2 ? color : '#f3dcc0');
  STEP.forEach((h, n) => g.box(2, 0, 17 - n * 8, 40, h, 8, (i, j) => j === h - 1 ? PLANK[2] : (i + j) % 9 === 0 ? PLANK[1] : PLANK[0]));
  for (const x of [1, 41]) g.box(x, 0, 27, 2, 38, 2, WHITE).box(x, 0, 1, 2, 38, 2, WHITE);
  for (let k = 0; k < 12; k++) g.box(0, 44 - (k >> 1), k, 44, 1, 1, i => (i >> 2) & 1 ? WHITE : color);
  g.box(0, 34, 27, 44, 4, 2, (i, j) => (i >> 2) & 1 ? j === 0 ? undefined : WHITE : color);
  for (const [p, x, n] of list) g.stamp(p, x, STEP[n], 17 - n * 8);
});
const truck = (c, d, sign) => make(46, 48, 24, g => {
  g.box(2, 4, 2, 32, 22, 18, (i, j, k) => j === 21 || j === 0 ? WHITE : j === 7 ? d : c).box(34, 4, 3, 9, 14, 16, (i, j, k) => j > 7 && j < 12 && (k > 1 && k < 14 && i > 6 || i > 1 && i < 7 && (k === 0 || k === 15)) ? '#9fd0dc' : c).box(43, 4, 4, 1, 4, 14, IRON);
  g.box(6, 13, 17, 22, 9, 3, (i, j, k) => k < 2 ? '#4a3c36' : i === 0 || i === 21 || j === 0 || j === 8 ? WHITE : null).box(5, 12, 20, 24, 1, 4, PLANK[2]);
  for (let k = 0; k < 4; k++) g.box(5, 24 - (k >> 1), 20 + k, 24, 1, 1, i => (i >> 1) & 1 ? WHITE : d);
  for (const x of [7, 33]) for (const z of [1, 17]) g.box(x, 0, z, 8, 8, 4, (i, j) => Math.hypot(i - 3.5, j - 3.5) <= 4 ? Math.hypot(i - 3.5, j - 3.5) < 1.6 ? '#c9ced4' : INK : undefined);
  if (sign === 'corn') { for (let j = 0; j < 11; j++) { const s = 9 + (j >> 2); g.box(18 - (s >> 1), 26 + j, 11 - (s >> 1), s, 1, s, i => (i >> 1) & 1 ? WHITE : RED); } g.ball(12, 34, 5, 7, '#fff0b8').ball(17, 35, 7, 8, '#ffe9a0').ball(13, 35, 9, 7, '#fff6d8'); }
  if (sign === 'cream') { for (let j = 0; j < 11; j++) { const s = 2 + (j * .8 | 0); g.cyl(18 - (s >> 1), 26 + j, 11 - (s >> 1), s, 1, (i, _, k) => (i + j + k) % 3 ? '#dfa45c' : '#b9783a'); } g.ball(12, 35, 5, 12, '#fdf6e6', 10).ball(14, 41, 7, 7, PINK, 7); }
  if (sign === 'dog') g.box(8, 26, 7, 22, 6, 9, (i, j, k) => Math.abs(k - 4) > 4 - (j === 5 ? 1 : 0) ? undefined : '#dba25a').box(6, 30, 9, 26, 4, 5, '#b5482e').box(8, 34, 11, 22, 1, 1, i => i % 4 < 2 ? YELLOW : undefined);
});
const tower = c => make(20, 66, 20, g => { g.box(3, 0, 3, 14, 42, 14, (i, j, k) => j > 38 ? c : (i === 0 || i === 13) && (k === 0 || k === 13) ? GOLD : j % 14 === 13 ? c : (k === 13 || k === 0) && Math.hypot(i - 6.5, (j % 14) - 6) < 3 ? '#7fb4c6' : WHITE); for (let j = 0; j < 20; j++) { const s = 20 - j; g.cyl(10 - (s >> 1), 42 + j, 10 - (s >> 1), s, 1, (i, _, k) => wedge(10, c, WHITE)(i, k, s)); } g.box(9, 61, 9, 1, 5, 1, IRON).box(10, 63, 9, 4, 3, 1, YELLOW); });
const swan = () => make(22, 21, 14, g => g.box(0, 0, 0, 22, 8, 14, (i, j, k) => { const w = 7 - Math.abs(i - 10) * .33 - (j < 2 ? 1 : 0); return Math.abs(k - 6.5) > w ? undefined : j > 3 && Math.abs(k - 6.5) < w - 2 && i > 4 && i < 15 ? undefined : WHITE; }).box(17, 6, 5, 3, 11, 4, WHITE).box(17, 15, 5, 5, 4, 4, WHITE).box(21, 15, 6, 1, 2, 2, ORANGE).set(20, 17, 4, INK).set(20, 17, 9, INK).box(7, 4, 3, 2, 6, 8, BLUE).box(0, 7, 5, 3, 4, 4, WHITE));

const topHat = c => make(9, 8, 9, g => g.cyl(0, 0, 0, 9, 1, c).cyl(2, 1, 2, 5, 7, (i, j) => j < 2 ? WHITE : c));

function line(g, a, b, c, s = 1) { const n = Math.ceil(Math.max(...a.map((v, i) => Math.abs(b[i] - v)))) || 1; for (let t = 0; t <= n; t++) g.box(...a.map((v, i) => Math.round(v + (b[i] - v) * t / n)), s, s, s, c); }

function build() {
  R.reseed(5150);
  const g = new Grid(NX, NY, NZ), put = (p, x, y, z, rot = 0) => g.stamp(p, x, y, z, rot), on = (p, x, z, rot = 0) => put(p, x, L, z, rot);
  const empty = (x, y, z) => !g.data[g.at(x, y, z)];

  /* 땅: 돌길과 잔디밭 */
  const LAWN = [[10, 176, 142, 122], [10, 338, 150, 34], [356, 292, 56, 80], [176, 34, 232, 54], [340, 122, 70, 50], [148, 238, 114, 86], [22, 12, 144, 62]];
  g.box(0, 0, 0, NX, L, NZ, (i, j, k) => {
    if (j < L - 1) return j > L - 4 ? '#9a7a55' : (i % 14 === 0 || k % 14 === 0 || j % 4 === 0) ? '#7d6a55' : '#8d7860';
    if (LAWN.some(([x, z, w, d]) => i >= x && i < x + w && k >= z && k < z + d)) return LAWN.some(([x, z, w, d]) => i > x && i < x + w - 1 && k > z && k < z + d - 1) ? (i * 7 + k * 5) % 13 < 3 ? '#8fbf66' : '#7fae57' : '#d8cdb4';
    return i % 12 === 0 || k % 12 === 0 ? '#cdb896' : ['#e6d5b4', '#dfcca8', '#ead9bb'][((i / 12 | 0) * 5 + (k / 12 | 0) * 3) % 3];
  });

  /* 관람차 */
  const FX = 95, FY = 76, FZ = 40;
  for (const z of [34, 46]) for (let a = 0; a < 1600; a++) { const t = a / 1600 * Math.PI * 2; for (const r of [50, 45]) g.set(FX + r * Math.cos(t), FY + r * Math.sin(t), z, r === 50 ? RED : WHITE); if (a % 50 === 0) line(g, [FX + 45 * Math.cos(t), FY + 45 * Math.sin(t), z], [FX + 50 * Math.cos(t), FY + 50 * Math.sin(t), z], WHITE); }
  for (let n = 0; n < 12; n++) { const t = n / 12 * Math.PI * 2; for (const z of [34, 46]) line(g, [FX, FY, z], [FX + 45 * Math.cos(t), FY + 45 * Math.sin(t), z], WHITE); }
  for (const z of [30, 49]) for (const s of [-1, 1]) line(g, [FX, FY, z], [FX + s * 28, L, z], BLUE, 2);
  g.box(FX - 3, FY - 3, 30, 7, 7, 21, (i, j, k) => Math.hypot(i - 3, j - 3) > 3.4 ? undefined : k < 2 || k > 18 ? GOLD : IRON);
  for (let n = 0; n < 12; n++) { const t = (n + .5) / 12 * Math.PI * 2, x = Math.round(FX + 50 * Math.cos(t)), y = Math.round(FY + 50 * Math.sin(t)), c = PARTY[n % 7]; g.box(x, y - 1, 35, 1, 2, 11, IRON).box(x - 5, y - 13, 36, 11, 12, 9, (i, j, k) => j > 8 ? j === 11 && (i < 2 || i > 8) ? undefined : c : j < 5 ? j === 4 ? WHITE : c : (i === 0 || i === 10) && (k === 0 || k === 8) ? WHITE : null); }
  g.box(60, L, 24, 70, 2, 32, (i, j, k) => (i + k) % 8 === 0 ? PLANK[1] : PLANK[0]);

  /* 롤러코스터: 점들을 부드럽게 이은 길을 따라 레일과 기둥을 놓는다 */
  const P = [[232, 21, 104], [262, 21, 104], [296, 21, 104], [338, 27, 122], [382, 44, 150], [401, 72, 104], [394, 100, 46], [352, 56, 20], [312, 26, 24], [272, 70, 20], [232, 34, 24], [194, 66, 30], [184, 42, 66], [198, 23, 98]];
  const cr = (a, b, c, d, t) => a.map((_, i) => .5 * (2 * b[i] + (c[i] - a[i]) * t + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t * t + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * t * t * t));
  const track = []; P.forEach((_, i) => { const q = [-1, 0, 1, 2].map(k => P[(i + k + P.length) % P.length]); for (let t = 0; t < 1; t += .004) track.push(cr(...q, t)); });
  let run = 0, tie = 0, leg = 0;
  track.forEach((p, i) => {
    const q = track[(i + 1) % track.length], dx = q[0] - p[0], dz = q[2] - p[2], l = Math.hypot(dx, dz) || 1, n = [-dz / l, dx / l]; run += Math.hypot(l, q[1] - p[1]);
    for (const s of [-3, 3]) g.set(p[0] + n[0] * s, p[1], p[2] + n[1] * s, '#cf3f36');
    g.box(Math.round(p[0]) - 1, Math.round(p[1]) - 2, Math.round(p[2]) - 1, 2, 2, 2, '#a8322c');
    if (run - tie > 3.4) { tie = run; for (let s = -2; s <= 2; s += .5) g.set(p[0] + n[0] * s, p[1] - .6, p[2] + n[1] * s, WHITE); }
    if (run - leg > 21 && p[1] > 24) { leg = run; const x = Math.round(p[0]) - 1, z = Math.round(p[2]) - 1; for (let y = Math.round(p[1]) - 3; y >= L && empty(x, y, z); y--) g.box(x, y, z, 2, 1, 2, WHITE); }
  });
  [0, 1, 2, 3].forEach(n => put(car(TEAL, n === 3), 236 + n * 17, 22, 99));
  g.box(226, L, 112, 86, 9, 14, (i, j, k) => j === 8 ? PLANK[i % 6 === 0 ? 1 : 0] : i % 10 === 0 ? '#8b8a82' : '#a5a49a');                        // 승강장
  for (const x of [228, 268, 308]) g.box(x, L + 9, 123, 2, 28, 2, WHITE); for (let k = 0; k < 14; k++) g.box(224, L + 36 + (k >> 1), 113 + k, 90, 1, 1, i => (i >> 2) & 1 ? WHITE : TEAL);
  g.box(312, L, 114, 9, 3, 10, '#a5a49a').box(312, L + 3, 114, 6, 3, 10, '#a5a49a').box(312, L + 6, 114, 3, 3, 10, '#a5a49a');

  /* 드롭타워와 정비 마당 (애벌레, 너구리) */
  g.box(326, L, 58, 24, 4, 24, '#b9b3a5').box(333, L + 4, 65, 10, 106, 10, (i, j, k) => (i === 0 || i === 9) && (k === 0 || k === 9) ? BLUE : (j + (i > 0 && i < 9 ? i : k)) % 10 === 0 || (j - (i > 0 && i < 9 ? i : k) + 200) % 10 === 0 ? WHITE : null);
  g.box(328, 82, 60, 20, 9, 20, (i, j, k) => i > 3 && i < 16 && k > 3 && k < 16 ? undefined : j < 2 ? INK : j < 6 ? (i + k) % 5 === 0 ? INK : RED : (i + k) % 5 === 0 ? INK : undefined).box(331, L + 110, 63, 14, 3, 14, RED).box(337, L + 113, 69, 2, 7, 2, IRON);
  for (const [x, z] of [[214, 46], [236, 46], [214, 60], [258, 60]]) on(car(TEAL), x, z);
  on(crate(20, 14, 14, '#8fa9b8'), 286, 46); on(barrel(), 270, 78); on(barrel(), 286, 66); on(crate(14, 12, 12), 300, 78); on(carton(14, 12, 12), 310, 62); put(carton(12, 10, 10), 287, L + 15, 48);

  /* 회전목마 (유니콘) */
  const CX = 64, CZ = 126;
  g.cyl(CX - 34, L, CZ - 34, 68, 4, (i, j, k) => j === 3 ? (i + k) % 9 === 0 ? '#c99a6a' : '#d9b07c' : wedge(24, PINK, WHITE)(i, k, 68)).cyl(CX - 8, L + 4, CZ - 8, 16, 34, (i, j, k) => j % 11 === 10 ? GOLD : wedge(12, '#f3d9c0', PINK)(i, k, 16));
  for (let j = 0; j < 17; j++) { const s = 72 - j * 4; g.cyl(CX - (s >> 1), L + 38 + j, CZ - (s >> 1), s, 1, (i, _, k) => j < 2 && (i + k) % 6 === 0 ? GOLD : wedge(20, '#d9668a', WHITE)(i, k, s)); }
  g.ball(CX - 4, L + 54, CZ - 4, 8, GOLD);
  const mount = [['#c98a5a', INK, BLUE], [WHITE, '#b9a07a', RED], ['#5f5650', '#2f2a28', GOLD], null, [WHITE, '#c9ced4', PURPLE], ['#a5633a', CREAM, RED], [WHITE, '#d9b45a', BLUE], ['#e6cfa8', '#8a5a38', TEAL]];
  mount.forEach((m, n) => {
    const t = n / 8 * Math.PI * 2, c = Math.cos(t), x = Math.round(CX + 25 * c), z = Math.round(CZ + 25 * Math.sin(t)), rot = Math.abs(c) > .3 ? (c > 0 ? 0 : 2) : Math.sin(t) > 0 ? 3 : 1;
    if (m) put(horse(...m), x - [3, 8, 3, 9][rot], L + 4, z - [8, 3, 9, 3][rot], rot);
    g.box(x, L + 16, z, 1, 22, 1, GOLD);
  });

  /* 찻잔 놀이기구 (찻주전자) */
  g.cyl(116, L, 96, 60, 3, (i, j, k) => j === 2 ? wedge(16, '#f3e3c8', '#e9c9a8')(i, k, 60) : TEAL);
  [[RED, WHITE], [BLUE, WHITE], null, [YELLOW, WHITE], [TEAL, WHITE]].forEach((c, n) => { const t = (n / 5 - .1) * Math.PI * 2; if (c) put(cup(...c), Math.round(136 + 19 * Math.cos(t)), L + 3, Math.round(116 + 19 * Math.sin(t))); });

  /* 푸드트럭과 야외 식탁 (햄버거), 노란 말뚝 줄 (연필) */
  on(truck('#e3705a', WHITE, 'corn'), 186, 146); on(truck('#7fc4b8', PINK, 'cream'), 238, 146); on(truck('#f0c65a', RED, 'dog'), 290, 146);
  on(crate(14, 14, 15, '#8fa9b8'), 238, 129); put(carton(13, 12, 12), 238, L + 15, 130); on(crate(14, 13, 15), 266, 129); put(carton(12, 11, 13, '#cba272'), 267, L + 14, 130); on(barrel(), 206, 130); on(sack(GOLD), 222, 131);   // 트럭 뒤 짐 (너구리)
  const table = c => make(23, 30, 23, q => q.cyl(5, 0, 5, 13, 1, IRON).cyl(8, 1, 8, 7, 6, IRON).cyl(4, 7, 4, 15, 2, '#f0e6d2').stamp(parasol(c), 0, 0, 0).cyl(8, 9, 14, 3, 4, RED).box(13, 9, 5, 3, 2, 3, YELLOW));
  for (const [x, z, c] of [[196, 186, RED], [240, 184, BLUE], [282, 186, TEAL], [208, 214, ORANGE], [250, 214, PINK]]) { on(table(c), x, z); for (const [a, b] of [[-9, 7], [22, 7], [7, 22]]) if (!(x === 250 && a === 22)) on(bun(), x + a, z + b); }
  for (let x = 184; x < 298; x += 10) if (x !== 244) on(post(), x, 175);

  /* 서커스 천막 (뒤쪽 짐 더미에 마술 모자) */
  const TX = 350, TZ = 232, stripe = wedge(32, RED, WHITE);
  g.cyl(TX - 48, L, TZ - 48, 96, 24, (i, j, k) => { const r = Math.hypot(i - 47.5, k - 47.5); return r < 45 ? undefined : j > 20 ? GOLD : stripe(i, k, 96); });
  for (let j = 0; j < 46; j++) { const n = Math.round(102 - j * 2.1); if (n > 3) g.cyl(TX - (n >> 1), L + 24 + j, TZ - (n >> 1), n, 1, (i, _, k) => j < 2 ? ((i + k) >> 2) % 2 ? GOLD : RED : stripe(i, k, n)); }
  g.box(TX - 1, L + 68, TZ - 1, 2, 18, 2, IRON).box(TX + 1, L + 78, TZ - 1, 11, 7, 1, (i, j) => Math.abs(j - 3) > 3 - i * .3 ? undefined : YELLOW);
  g.box(TX - 15, L, TZ + 44, 30, 32, 8, (i, j, k) => { const arch = Math.hypot(i - 14.5, Math.max(0, j - 14)) < 11; return arch ? k > 1 ? null : '#3a2430' : j > 28 && Math.abs(i - 14.5) > 32 - j + 10 ? undefined : (i >> 2) & 1 ? GOLD : RED; });
  const podium = (n, c) => make(n, 9, n, q => q.cyl(0, 0, 0, n, 9, (i, j, k) => j === 8 ? WHITE : j === 0 || j === 7 ? GOLD : wedge(16, c, WHITE)(i, k, n)));
  on(podium(16, BLUE), 306, 280); on(podium(12, RED), 324, 286); put(make(8, 8, 8, q => q.ball(0, 0, 0, 8, i => (i >> 1) % 2 ? YELLOW : BLUE)), 310, L + 9, 284);
  on(make(22, 16, 14, q => { q.box(0, 0, 0, 12, 10, 14, (i, j, k) => (k < 2 || k > 11) && Math.hypot(i - 5.5, j - 4.5) < 5.6 ? Math.hypot(i - 5.5, j - 4.5) < 2 ? GOLD : '#7a4526' : undefined); for (let n = 0; n < 20; n++) q.box(1 + n, 3 + (n * .4 | 0), 4, 1, 6, 6, (i, j, k) => (j === 0 || j === 5) && (k === 0 || k === 5) ? undefined : n > 17 ? GOLD : '#3f4048'); }), 372, 282);
  on(crate(16, 14, 14, '#8fa9b8'), 401, 184); on(crate(16, 14, 13), 384, 164); put(carton(14, 11, 11), 385, L + 15, 165); put(carton(14, 11, 12), 402, L + 15, 185); on(barrel(), 360, 170); on(crate(13, 12, 12), 400, 202); put(sack(RED), 400, L + 13, 202); on(carton(13, 12, 10), 399, 218); on(barrel(), 400, 230); on(sack('#d8b04c'), 401, 248); on(crate(12, 10, 12, ORANGE), 402, 264);

  /* 덤불 미로 (트로피)와 모양 나무 (공룡) */
  const M = 6, cell = 11, wall = 5, MX = 16, MZ = 184, open = new Set(), seen = new Set(['0,0']), way = [[0, 0]];
  while (way.length) { const [a, b] = way.at(-1), next = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([p, q]) => [a + p, b + q]).filter(([p, q]) => p >= 0 && q >= 0 && p < M && q < M && !seen.has(p + ',' + q)); if (!next.length) { way.pop(); continue; } const n = R.pick(next); seen.add(n + ''); open.add([a, b, ...n] + '').add([...n, a, b] + ''); way.push(n); }
  g.box(MX, L - 1, MZ, 101, 1, 101, (i, j, k) => (i * 5 + k * 3) % 7 === 0 ? '#d9c79c' : '#e3d3ab');
  const hedge = (x, z, w, d) => g.box(x, L, z, w, 21, d, (i, j, k) => j === 20 && (x + i + z + k) % 5 === 0 ? undefined : (x + i) * 13 % 17 === (z + k) * 7 % 17 && j % 5 === 2 ? '#f29ab8' : hedgeC(x + i, j, z + k)), step = cell + wall;
  for (let a = 0; a <= M; a++) for (let b = 0; b <= M; b++) {
    hedge(MX + a * step, MZ + b * step, wall, wall);
    if (a < M && !(b === 0 && a === 4) && !(b === M && a === 1) && !(b > 0 && b < M && open.has([a, b - 1, a, b] + ''))) hedge(MX + a * step + wall, MZ + b * step, cell, wall);
    if (b < M && !(a > 0 && a < M && open.has([a - 1, b, a, b] + ''))) hedge(MX + a * step, MZ + b * step + wall, wall, cell);
  }
  ['cone', 'swan', null, 'balls', 'rabbit'].forEach((k, n) => k && on(topiary(k), 125, 186 + n * 20));

  /* 연못: 백조 배, 튜브(도넛), 통나무(악어), 바위(코끼리) */
  const wet = (x, z, m = 1) => Math.pow(Math.abs(x - 205) / (52 * m), 3) + Math.pow(Math.abs(z - 283) / (35 * m), 3) < 1;
  for (let x = 146; x < 264; x++) for (let z = 240; z < 326; z++) if (wet(x, z)) g.box(x, 7, z, 1, 3, 1, null).box(x, 7, z, 1, 1, 1, (x + ((z / 5 | 0) % 3) * 9) % 27 < 5 && z % 5 === 2 ? '#a5dbe4' : (x * 3 + z * 7) % 31 === 0 ? '#5fb0c6' : '#4a9ab4'); else if (wet(x, z, 1.05)) g.box(x, L - 1, z, 1, 2, 1, (x * 3 + z) % 7 < 2 ? '#8d918e' : '#b3b0a4');
  const float = (p, x, z, rot = 0) => put(p, x, 8, z, rot);
  float(swan(), 212, 254); float(swan(), 176, 292, 2); float(swan(), 214, 300);
  for (const [x, z, s, c] of [[206, 274, 13, RED], [238, 270, 13, PINK], [204, 290, 12, YELLOW], [240, 284, 12, PINK]]) float(ring(s, 4, (i, j, k) => wedge(8, c, WHITE)(i, k, s)), x, z);
  for (const [n, x, z, r] of [[24, 159, 264, 0], [22, 166, 284, 0], [24, 186, 254, 1], [20, 194, 262, 1]]) float(log(n), x, z, r);
  for (const [x, z, s, h] of [[150, 228, 13, 9], [178, 226, 12, 10], [150, 244, 10, 8], [190, 232, 10, 7], [165, 238, 9, 6]]) on(rock(s, h), x, z);

  /* 놀이 부스 셋: 우유병(볼링핀), 곰 인형(판다), 장난감 */
  const caps = [BLUE, RED, BLUE, YELLOW, RED, BLUE], fur = [['#a5744a', '#e6cfa8'], ['#e6cfa8', '#fff3dc'], ['#7a5236', '#c9a578'], ['#e9a9bd', '#fbe3ea'], ['#c9ced4', '#f2efe6']];
  on(booth(RED, [0, 1, 2].flatMap(n => [0, 1, 2, 3, 4, 5].filter(i => !(n === 1 && i === 3)).map(i => [bottle(caps[(i + n) % 6]), 4 + i * 6 + (i > 2 ? 1 : 0), n]))), 14, 300);
  on(booth(BLUE, [0, 1, 2].flatMap(n => [0, 1, 2, 3].filter(i => !(n === 1 && i === 2)).map(i => [bear(...fur[(i * 2 + n) % 5]), 3 + i * 10, n]))), 62, 300);
  on(booth(PURPLE, [0, 1, 2].flatMap(n => [0, 1, 2, 3].map(i => [(i + n) % 2 ? make(8, 8, 8, q => q.ball(0, 0, 0, 8, (a, j) => j === 3 || j === 4 ? CREAM : PARTY[(i * 2 + n) % 7])) : topHat(PARTY[(i + n * 3) % 7]), 3 + i * 10, n]))), 110, 300);
  on(crate(14, 10, 10), 30, 288); on(crate(13, 14, 11), 70, 287); put(carton(12, 10, 9), 70, L + 15, 288); on(crate(13, 9, 11, '#8fa9b8'), 97, 287); on(barrel(), 128, 286); on(carton(13, 9, 10, '#cba272'), 52, 288);   // 부스 뒤 짐 (게임기)

  /* 범퍼카 (비행접시) */
  g.box(268, L, 300, 84, 2, 56, (i, j, k) => i < 2 || k < 2 || i > 81 || k > 53 ? YELLOW : (i / 6 | 0) + (k / 6 | 0) & 1 ? '#54606e' : '#5f6c7b');
  g.box(268, L + 2, 300, 84, 6, 56, (i, j, k) => (i < 2 || k < 2 || i > 81 || k > 53) && !(k > 53 && i > 34 && i < 50) ? j === 5 ? WHITE : (i + k) % 8 < 4 ? RED : WHITE : undefined);
  for (const [x, z, c] of [[274, 306, RED], [296, 310, TEAL], [332, 304, YELLOW], [276, 330, BLUE], [298, 336, ORANGE], [332, 334, PINK], [314, 322, PURPLE]]) put(bumper(c), x, L + 2, z);

  /* 정문과 풍선 수레 (해파리) */
  on(tower(RED), 176, 350); on(tower(BLUE), 238, 350);
  g.box(196, L + 30, 357, 42, 12, 5, (i, j, k) => j < 2 || j > 9 ? GOLD : (k === 0 || k === 4) && Math.abs((i % 10) - 5) + Math.abs(j - 6) < 4 ? YELLOW : '#c8505a').box(196, L + 42, 358, 42, 3, 3, i => (i >> 1) & 1 ? WHITE : RED);
  on(make(24, 16, 14, q => q.box(1, 5, 1, 20, 8, 12, (i, j) => j === 7 ? WHITE : (i >> 1) & 1 ? PINK : WHITE).box(21, 10, 2, 3, 1, 10, PLANK[1]).box(3, 0, 0, 8, 8, 14, (i, j, k) => (k === 0 || k === 13) && Math.hypot(i - 3.5, j - 3.5) <= 4 ? Math.hypot(i - 3.5, j - 3.5) < 1.5 ? GOLD : INK : undefined).box(18, 0, 6, 2, 5, 2, INK)), 150, 332);
  for (const [x, z, h, c] of [[149, 331, 16, RED], [161, 331, 22, YELLOW], [149, 341, 30, BLUE], [161, 341, 36, PINK], [157, 337, 48, PURPLE], [152, 336, 60, ORANGE]]) put(balloon(c, h), x, L + 13, z);

  /* 꽃밭 (바람개비), 호박밭 (농구공), 둥근 나무 (브로콜리) */
  for (const [z, off, cs] of [[344, 0, [RED, PINK, YELLOW]], [354, 5, [PURPLE, ORANGE, PINK]], [364, 0, [PINK, RED, ORANGE]]]) for (let n = 0; n < 11; n++) if (!(z === 354 && n === 5)) on(flower(cs[n % 3], 10 + (n * 5 + z) % 4), 16 + off + n * 11, z);
  g.box(12, L, 340, 128, 2, 1, WHITE).box(12, L, 370, 128, 2, 1, WHITE);
  for (const [x, z, s] of [[362, 346, 12], [376, 344, 11], [364, 360, 11], [392, 348, 12], [394, 362, 11]]) on(pumpkin(s), x, z);
  for (const [x, z, h, s] of [[360, 296, 17, 14], [380, 294, 19, 15], [398, 298, 16, 13], [362, 318, 19, 15], [398, 318, 18, 14], [366, 334, 15, 12], [394, 334, 16, 13]]) on(orb(h, s), x, z);

  /* 큰 나무, 가로등, 의자, 손님 */
  const big = (h, s) => make(s, h, s, q => { const m = s >> 1; q.box(m - 2, 0, m - 2, 4, h - 16, 4, '#7a5638'); for (let n = 0; n < 10; n++) { const b = R.int(11, 15); q.ball(R.int(0, s - b), R.int(h - 28, h - b), R.int(0, s - b), b, (i, j, k) => LEAF[(n + (i + j + k) % 2) % 3]); } });
  for (const [x, z, h, s] of [[14, 14, 46, 28], [24, 52, 40, 24], [238, 74, 34, 22], [376, 62, 42, 26], [364, 108, 36, 24], [350, 148, 36, 22]]) on(big(h, s), x, z);
  for (const [x, z] of [[108, 164], [160, 164], [180, 206], [272, 238], [163, 352], [256, 330], [184, 130], [6, 164]]) on(lampPost(), x, z);
  on(seat(), 40, 166); on(seat(), 70, 166); on(seat(), 118, 170, 2); on(seat(), 270, 252, 1); on(seat(), 266, 364, 2); on(seat(), 306, 364, 2);
  const guest = (c, h, p) => make(6, 14, 4, q => q.box(1, 0, 1, 2, 5, 2, p).box(3, 0, 1, 2, 5, 2, p).box(1, 5, 0, 4, 5, 4, c).box(0, 5, 1, 1, 4, 2, c).box(5, 5, 1, 1, 4, 2, c).box(1, 10, 0, 4, 4, 4, (i, j, k) => j === 3 || k === 0 ? h : k === 3 && j === 1 && (i === 0 || i === 3) ? INK : '#efc7a0'));
  for (let n = 0, t = 0; n < 34 && t < 900; t++) {
    const x = R.int(8, NX - 14), z = R.int(80, NZ - 12); let ok = true;
    for (let a = -4; a < 10 && ok; a++) for (let c = -4; c < 10 && ok; c++) { if (g.data[g.at(x + a, L - 1, z + c)] === 0) ok = false; for (let b = 0; b < 16; b++) if (!empty(x + a, L + b, z + c)) { ok = false; break; } }
    if (!ok || LAWN.some(([a, b, w, d]) => x > a - 6 && x < a + w && z > b - 6 && z < b + d)) continue;                    // 손님은 돌길에만
    on(guest(R.pick(PARTY), R.pick(['#3a2a22', '#6b4327', '#b98a4a', '#2f2a28']), R.pick(['#3f5570', '#5a5048', '#7a6a58'])), x, z, R.int(0, 3)); n++;
  }
  return { main: g, walls: [] };
}
