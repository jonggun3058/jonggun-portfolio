// 여러 방이 함께 쓰는 물건과 가구 (앞면은 +z)
import { Grid, makeRandom } from './voxel.js';

export const F = 2;                                              // 바닥 윗면 높이
export const R = makeRandom(1218);
export const make = (w, h, d, draw) => { const g = new Grid(w, h, d); draw(g); return g; };

export const WOOD = ['#8a5a38', '#7a4e30', '#956543'], DARK = '#54362a', CREAM = '#efe2c4', INK = '#33302f', IRON = '#5a5e63';
export const BRIGHT = ['#c9503a', '#dd9a3a', '#4f8a7c', '#3f6c94', '#7d9a52', '#b56a7c', '#e3c15a', '#76568a', '#d97b4f'];
export const plank = (a = WOOD[0], b = WOOD[1], n = 5) => (i, j, k) => (i + k) % n === 0 ? b : a;

/* ---------- 진열품 (앞면은 +z) ---------- */
export const goods = {
  can: () => { const c = R.pick(BRIGHT); return make(5, 7, 5, g => g.cyl(0, 0, 0, 5, 7, (i, j) => j === 0 || j === 6 ? '#b9bcbd' : j === 3 ? CREAM : c)); },
  bottle: () => { const c = R.pick(['#3f7a5a', '#8a4b2a', '#4a7f9c', '#a8b86a', '#7c3440']); return make(4, 12, 4, g => g.box(0, 0, 0, 4, 8, 4, (i, j) => j > 2 && j < 6 ? CREAM : c).box(1, 8, 1, 2, 3, 2, c).box(1, 11, 1, 2, 1, 2, '#d3b04c')); },
  jar: () => { const c = R.pick(['#d9853b', '#b8433a', '#8aa04c', '#e0b84a', '#9a5a7a']); return make(6, 8, 6, g => g.cyl(0, 0, 0, 6, 6, (i, j) => j === 5 ? '#c9dcd9' : c).cyl(0, 6, 0, 6, 2, R.pick(['#c9503a', '#d8d2c0', '#5a7f8c']))); },
  carton: () => { const c = R.pick(BRIGHT), l = R.pick([CREAM, '#f2c84b', '#ffffff']), w = R.int(5, 8), h = R.int(7, 12); return make(w, h, 5, g => g.box(0, 0, 0, w, h, 5, (i, j, k) => k === 4 && i > 0 && i < w - 1 && j > 2 && j < h - 3 ? l : c)); },
  bowls: () => { const n = R.int(2, 4); return make(8, n * 2 + 1, 8, g => { for (let i = 0; i < n; i++) g.cyl(1, i * 2, 1, 6, 1, '#b7c4c6').cyl(0, i * 2 + 1, 0, 8, 1, i % 2 ? '#5b7fa3' : '#e8e4d8'); }); },
  books: () => { const n = R.int(3, 6), hs = Array.from({ length: n }, () => [R.int(8, 12), R.pick(BRIGHT)]); return make(n * 2, 12, 7, g => hs.forEach(([h, c], i) => g.box(i * 2, 0, 0, 2, h, 7, (a, j) => j === h - 3 ? CREAM : c))); },
  teapot: () => { const c = R.pick(['#4f8a7c', '#b8433a', '#5b6f8f', '#d6b25a']); return make(12, 9, 8, g => g.ball(2, 0, 0, 8, c, 7).box(5, 7, 3, 2, 1, 2, INK).box(10, 3, 3, 1, 2, 2, c).box(11, 5, 3, 1, 1, 2, c).box(0, 2, 3, 1, 4, 2, c).box(1, 5, 3, 2, 1, 2, c).box(1, 2, 3, 2, 1, 2, c)); },
  cloth: () => { const n = R.int(3, 4); return make(10, n * 2, 8, g => { for (let i = 0; i < n; i++) { const c = R.pick(BRIGHT); g.box(0, i * 2, 0, 10, 2, 8, (a, j) => a % 4 === 1 ? CREAM : c); } }); },
  radio: () => { const c = R.pick(['#a5633a', '#4f7a78', '#b34c3c']); return make(14, 10, 6, g => g.box(0, 0, 0, 14, 9, 6, (i, j, k) => k === 5 && j > 1 && j < 7 && i > 0 && i < 7 ? (i + j) % 2 ? '#d9c79c' : '#8d7a55' : c).box(8, 5, 5, 5, 2, 1, '#e9d9a0').box(9, 2, 5, 2, 2, 1, INK).box(12, 2, 5, 1, 2, 1, INK).box(12, 9, 1, 1, 1, 1, IRON)); },
  clock: () => make(9, 11, 5, g => g.box(0, 0, 0, 9, 11, 4, (i, j) => (i === 0 || i === 8) && j > 8 ? undefined : '#8a5a38').box(2, 3, 4, 5, 5, 1, CREAM).box(4, 5, 4, 1, 3, 1, INK).box(4, 5, 4, 2, 1, 1, INK)),
  robot: () => { const c = R.pick(['#8b9aa3', '#c9503a', '#4f7a94']); return make(9, 13, 5, g => g.box(2, 0, 1, 2, 3, 3, INK).box(5, 0, 1, 2, 3, 3, INK).box(1, 3, 0, 7, 5, 5, c).box(0, 4, 1, 1, 4, 3, IRON).box(8, 4, 1, 1, 4, 3, IRON).box(2, 8, 0, 5, 4, 5, '#c3cacc').set(3, 10, 4, '#f2c84b').set(5, 10, 4, '#f2c84b').set(4, 12, 2, '#c9503a')); },
  toyball: () => { const c = R.pick(BRIGHT); return make(8, 8, 8, g => g.ball(0, 0, 0, 8, (i, j) => j === 3 || j === 4 ? CREAM : c)); },
  vase: () => { const c = R.pick(['#5b7fa3', '#c98a5a', '#8c5a72', '#6f9a86']); return make(6, 11, 6, g => g.cyl(1, 0, 1, 4, 1, c).cyl(0, 1, 0, 6, 6, (i, j) => j === 3 ? CREAM : c).cyl(1, 7, 1, 4, 1, c).cyl(2, 8, 2, 2, 1, c).cyl(1, 9, 1, 4, 1, c)); },
  mugs: () => { const c = R.pick(['#c9503a', '#4f8a7c', '#dd9a3a', '#6a5a4c']); return make(7, 6, 5, g => g.cyl(0, 0, 0, 5, 6, c).box(5, 1, 2, 2, 1, 1, c).box(6, 2, 2, 1, 2, 1, c).box(5, 4, 2, 2, 1, 1, c)); },
  candle: () => make(4, 10, 4, g => g.box(0, 0, 0, 4, 1, 4, '#b98f3e').box(1, 1, 1, 2, 7, 2, '#efe5d0').box(1, 8, 1, 1, 2, 1, '#f09a3a')),
  basket: () => { const c = R.pick(BRIGHT); return make(12, 8, 9, g => g.box(0, 0, 0, 12, 6, 9, (i, j, k) => (i + j + k) % 2 ? '#b98a4e' : '#9a6e3a').box(1, 5, 1, 10, 1, 7, null).box(1, 5, 1, 10, 2, 7, (i, j, k) => R.next() < .7 ? c : null)); },
  globe: () => make(10, 14, 10, g => g.cyl(2, 0, 2, 6, 1, DARK).box(4, 1, 4, 2, 2, 2, DARK).ball(0, 3, 0, 10, (i, j, k) => Math.sin(i * 1.1 + j) + Math.cos(k * .9 + j * .7) > .5 ? '#6f9a52' : '#4a86a8')),
};
export const KITCHEN = ['bowls', 'teapot', 'mugs', 'jar', 'vase'], FOOD = ['can', 'bottle', 'jar', 'carton', 'carton', 'can'],
  TOYS = ['robot', 'toyball', 'books', 'carton', 'globe'], HOME = ['cloth', 'radio', 'clock', 'vase', 'candle', 'basket', 'books'];

/* ---------- 가구 ---------- */
// 선반장: levels 단. back=false면 뒤가 뚫려 있다. kinds에서 상품을 골라 채운다
export function shelf(w, h, d, levels, kinds, { back = true, color = WOOD, top = [] } = {}) {
  const topRoom = 16;
  return make(w, h + topRoom, d, g => {
    const step = (h - 2) / levels, body = plank(color[0], color[1], 7);
    g.box(0, 0, 0, 2, h, d, body).box(w - 2, 0, 0, 2, h, d, body);
    if (back) g.box(0, 0, 0, w, h, 1, (i, j) => i % 8 === 0 ? color[1] : color[2] || color[0]);
    for (let l = 0; l <= levels; l++) {
      const y = Math.round(l * step);
      g.box(0, y, 0, w, 2, d, (i, j, k) => k === d - 1 ? color[1] : color[0]);
      const room = l === levels ? topRoom : Math.round(step) - 2;
      const list = l === levels ? top : kinds;
      if (!list.length) continue;
      if (l < levels) for (let x = 6; x < w - 8; x += R.int(12, 18)) g.box(x, y, d - 1, 4, 2, 1, '#f1e2a8');   // 가격표
      for (let x = 3; x < w - 6;) {
        const kind = R.pick(list), run = ['can', 'bottle', 'jar', 'mugs', 'candle'].includes(kind) ? R.int(2, 5) : ['carton'].includes(kind) ? R.int(1, 3) : 1;
        const one = goods[kind]();
        if (one.ny > room || one.nz > d) { x += 1; continue; }
        for (let n = 0; n < run && x + one.nx <= w - 2; n++) {
          g.stamp(one, x, y + 2, d - 1 - one.nz - R.int(0, 1));
          if (one.nz * 2 + 1 < d - 1) g.stamp(one, x, y + 2, 1);
          x += one.nx + (kind === 'books' ? 0 : 1);
        }
        x += R.int(0, 3);
      }
    }
  });
}
export const crate = (w, h, d, fill) => make(w, h + 4, d, g => {
  g.box(0, 0, 0, w, h, d, (i, j, k) => {
    const wall = i === 0 || i === w - 1 || k === 0 || k === d - 1;
    if (!wall) return j === 0 ? WOOD[1] : undefined;
    return (i === 0 || i === w - 1) && (k === 0 || k === d - 1) ? WOOD[1] : j % 4 === 3 ? DARK : '#b3834f';
  });
  if (fill) for (let x = 1; x + 3 < w; x += 4) for (let z = 1; z + 3 < d; z += 4) { g.box(x, 1, z, 4, h - 4, 4, fill); g.ball(x, h - 4 + R.int(0, 1), z, 4, fill); }
});
export const carton = (w, h, d, c = '#bf935f') => make(w, h, d, g => g.box(0, 0, 0, w, h, d, (i, j, k) => {
  const e = (i === 0 || i === w - 1) + (j === 0 || j === h - 1) + (k === 0 || k === d - 1);
  return e > 1 ? '#9c7343' : Math.abs(i - w / 2) < 1.5 && (j === h - 1 || j > h - 5) ? '#e2cfa2' : j === 3 && i > 2 && i < 7 ? '#8a6238' : c;
}));
export const barrel = () => make(14, 18, 14, g => g.cyl(1, 0, 1, 12, 18, (i, j) => j === 3 || j === 14 ? IRON : i % 3 ? '#8d5f3a' : '#7a5030').cyl(0, 5, 0, 14, 8, (i, j) => i % 3 ? '#8d5f3a' : '#7a5030').cyl(2, 17, 2, 10, 1, '#6d482c'));
export const sack = c => make(13, 14, 11, g => g.ball(0, -2, 0, 11, '#cbb185', 14).box(1, 0, 1, 11, 9, 9, (i, j) => j === 4 && i > 2 && i < 8 ? '#8f7448' : '#cbb185').box(2, 9, 2, 9, 2, 7, '#b99d6e').box(3, 10, 3, 7, 2, 5, c));
export const plant = (s, h, pot = '#b9603f') => make(s, h, s, g => {
  const p = Math.round(s * .5), o = (s - p) >> 1;
  g.cyl(o, 0, o, p, 8, (i, j) => j > 5 ? '#d07b55' : pot).box(s >> 1, 8, s >> 1, 2, h - 16, 2, '#6d4c30');
  for (let n = 0; n < 9; n++) { const q = R.int(6, 9), c = R.pick(['#4d7f45', '#5f9350', '#3f6e42']); g.ball(R.int(0, s - q), R.int(12, h - q), R.int(0, s - q), q, c); }
});
export const stool = c => make(12, 15, 12, g => { for (const x of [1, 9]) for (const z of [1, 9]) g.box(x, 0, z, 2, 12, 2, DARK); g.box(2, 5, 2, 8, 1, 8, (i, j, k) => i === 0 || k === 0 || i === 7 || k === 7 ? DARK : undefined).cyl(0, 12, 0, 12, 3, c); });
export const lamp = c => make(16, 18, 16, g => g.box(7, 9, 7, 1, 9, 1, INK).cyl(5, 8, 5, 6, 2, c).cyl(3, 6, 3, 10, 2, c).cyl(0, 3, 0, 16, 3, c).cyl(5, 1, 5, 6, 3, '#fff2b8'));

