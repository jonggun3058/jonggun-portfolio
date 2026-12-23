// 찾을 물건: 모양 + 스테이지마다 숨긴 자리
// at: 가게 안 위치(칸), rot: 보는 방향, view: 힌트가 돌려줄 각도(좌우°, 위아래 라디안)
import { Grid } from './voxel.js';
import { horse, bear, ring } from './park.js';

const make = (w, h, d, draw) => { const g = new Grid(w, h, d); draw(g); return g; };

const camera = make(11, 8, 6, g => {
  g.box(0, 0, 0, 11, 7, 4, (i, j) => j === 5 || j === 6 ? '#b9bcc0' : '#2b2b30');
  g.box(4, 7, 1, 3, 1, 2, '#8b8f95').set(1, 7, 2, '#d8482f');
  g.box(3, 1, 4, 5, 4, 1, '#8b8f95').box(4, 1, 5, 3, 4, 1, '#17171b').set(5, 3, 5, '#7fc4dd');
});
const hanger = make(15, 9, 2, g => g.art(0, 0, 0, [
  '......mmm......', '........m......', '.......mm......', '.......w.......', '.....wwwww.....',
  '...www...www...', '.www.......www.', 'wwwwwwwwwwwwwww', '.wwwwwwwwwwwww.'], { m: '#c9ced4', w: '#d99a5b' }, 2));
const star = make(9, 9, 3, g => g.art(0, 0, 0, [
  '....y....', '....y....', '...yyy...', 'yyyyyyyyy', '.yyyyyyy.', '..yyyyy..', '..yyyyy..', '.yyy.yyy.', '.y.....y.'],
  { y: '#f6c53d' }, 3));
const telescope = make(5, 19, 5, g => {
  g.cyl(1, 0, 1, 3, 7, '#c99a3c').cyl(0, 6, 0, 5, 1, '#e8c66a').cyl(0, 7, 0, 5, 9, '#7b3f2a');
  g.cyl(0, 16, 0, 5, 2, '#e8c66a').cyl(1, 18, 1, 3, 1, '#9fd6e6');
});
const cat = make(9, 12, 10, g => {
  const a = '#4b4a55', b = '#393843', w = '#e9e2d6';
  g.box(1, 0, 0, 7, 7, 7, (i, j, k) => k === 6 && i > 1 && i < 5 ? w : j % 3 === 1 ? b : a);
  g.box(1, 5, 3, 7, 6, 6, (i, j, k) => k === 5 && j < 2 && i > 1 && i < 5 ? w : a);
  g.box(1, 11, 5, 2, 1, 2, b).box(6, 11, 5, 2, 1, 2, b);
  g.set(2, 8, 9, null); g.set(2, 8, 8, '#e9d25a'); g.set(6, 8, 8, '#e9d25a'); g.set(4, 7, 8, '#d98080');
  g.box(1, 0, 7, 2, 1, 2, w).box(6, 0, 7, 2, 1, 2, w).box(8, 0, 1, 1, 2, 7, b);
});
const key = make(5, 11, 2, g => g.art(0, 0, 0, [
  '.kkk.', 'kk.kk', 'k...k', 'kk.kk', '.kkk.', '..k..', '..k..', '..k..', '..kkk', '..k..', '..kkk'], { k: '#dcae3f' }, 2));
const duck = make(7, 8, 9, g => {
  const y = '#f7cf3e';
  g.ball(0, 0, 0, 7, y, 5).box(1, 3, 0, 5, 1, 2, y).box(1, 4, 3, 5, 4, 4, y);
  g.box(2, 5, 7, 3, 1, 2, '#e8762c').set(1, 6, 6, '#2a221c').set(5, 6, 6, '#2a221c');
});
const teacup = make(10, 6, 8, g => {
  const w = '#f3efe4', b = '#3f6fae';
  g.cyl(0, 0, 0, 8, 1, w).cyl(1, 1, 1, 6, 5, (i, j) => j === 3 ? b : w).cyl(2, 5, 2, 4, 1, '#8a4f2a');
  g.box(7, 2, 3, 2, 1, 2, w).box(8, 3, 3, 1, 1, 2, w).box(7, 4, 3, 2, 1, 2, w);
});
const boat = make(13, 8, 5, g => g.art(0, 0, 1, [
  '......p......', '.....ppp.....', '....ppqpp....', 'p..pppqppp..p', 'pppppppppppppp'.slice(0, 13), '.qqqqqqqqqqq.', '..ppppppppp..', '...ppppppp...'],
  { p: '#f2f4f5', q: '#b9cbd8' }, 3));
const die = make(6, 6, 6, g => {
  const w = '#f4f0e6', r = '#c8372d', k = '#26262b';
  g.box(0, 0, 0, 6, 6, 6, w).box(2, 5, 2, 2, 1, 2, r);
  for (const z of [0, 5]) for (const [x, y] of [[1, 1], [4, 4], [1, 4], [4, 1]]) g.set(x, y, z, k);
  for (const x of [0, 5]) for (const [y, z] of [[1, 1], [4, 4]]) g.set(x, y, z, k);
});
const mushroom = make(9, 9, 9, g => {
  g.cyl(3, 0, 3, 3, 5, '#f1e3c8');
  g.box(0, 4, 0, 9, 5, 9, (i, j, k) => Math.hypot(i - 4, (j) * 1.05, k - 4) <= 4.6 ? ((i * 3 + k * 5 + j * 7) % 11 < 2 ? '#fbf3e6' : '#cf3b2e') : undefined);
});
const snail = make(11, 8, 4, g => {
  g.art(0, 0, 0, ['...sss.....', '..sdddss...', '.sdsssds.b.', '.sdsdsds.b.', '.sdsddds.bb', '..sssss.bbb', 'bbbbbbbbbbb', '.bbbbbbbbb.'],
    { s: '#b5683a', d: '#7d4224', b: '#d9c08c' }, 4);
});

/* ---------- 온실 ---------- */
const rabbit = make(8, 15, 9, g => {
  const w = '#f6f1ea', p = '#eaa6a6';
  g.ball(0, 0, 0, 8, w, 8).box(1, 6, 2, 6, 5, 6, w).box(1, 11, 3, 2, 4, 2, w).box(5, 11, 3, 2, 4, 2, w).box(1, 11, 4, 1, 3, 1, p).box(6, 11, 4, 1, 3, 1, p);
  g.set(2, 9, 7, '#2a221c').set(5, 9, 7, '#2a221c').box(3, 7, 8, 2, 1, 1, p).box(1, 0, 7, 2, 1, 2, w).box(5, 0, 7, 2, 1, 2, w);
});
const frog = make(10, 8, 9, g => {
  const a = '#5fae3f', b = '#3f8230';
  g.box(1, 0, 0, 8, 5, 7, (i, j, k) => k === 6 && j < 3 ? '#d9e8a0' : (i * 3 + k * 5) % 7 === 0 ? b : a).box(0, 0, 1, 1, 3, 4, b).box(9, 0, 1, 1, 3, 4, b);
  g.box(1, 5, 4, 3, 3, 3, a).box(6, 5, 4, 3, 3, 3, a).box(2, 6, 6, 1, 1, 1, '#1d1d1d').box(7, 6, 6, 1, 1, 1, '#1d1d1d').box(1, 0, 7, 2, 1, 2, b).box(7, 0, 7, 2, 1, 2, b).box(3, 3, 6, 4, 1, 1, '#2f5f26');
});
const bird = make(6, 8, 11, g => {
  const a = '#3d8fd1', b = '#2a69a3';
  g.box(0, 1, 2, 6, 4, 6, (i, j, k) => k > 4 && i > 0 && i < 5 && j < 3 ? '#f0e6d2' : i === 0 || i === 5 ? b : a).box(1, 4, 5, 4, 4, 4, a).box(2, 5, 9, 2, 1, 2, '#ee9a2e');
  g.set(1, 6, 7, '#1d1d1d').set(4, 6, 7, '#1d1d1d').box(1, 3, 0, 4, 1, 2, b).box(1, 0, 4, 1, 1, 2, '#ee9a2e').box(4, 0, 4, 1, 1, 2, '#ee9a2e');
});
const butterfly = make(15, 11, 2, g => g.art(0, 0, 0, ['..k.........k..'.slice(0, 15), '.vvv..k.k..vvv.', 'vvvvv..k..vvvvv', 'vwwvvv.k.vvvwwv', 'vwwvvvvkvvvvwwv', '.vvvvvvkvvvvvv.', '..vvvvvkvvvvv..', '..vovvvkvvvov..', '..vvvv.k.vvvv..', '...vv..k..vv...', '.......k.......'],
  { v: '#8a5bd0', w: '#f3d9ff', o: '#f2a93b', k: '#2c2433' }, 2));
const ladybug = make(9, 6, 11, g => {
  g.box(0, 0, 0, 9, 6, 9, (i, j, k) => Math.hypot(i - 4, j * .85, k - 4) <= 4.6 ? i === 4 || (i % 4 === 2 && k % 3 === 1) ? '#231f20' : '#d5322b' : undefined);
  g.box(2, 0, 8, 5, 4, 3, '#231f20').set(3, 2, 10, '#ffffff').set(5, 2, 10, '#ffffff');
});
const carrot = make(7, 16, 5, g => g.art(0, 0, 0, ['.g.g.g.', '.g.g.g.', '.ggggg.', '..ggg..', '.ooooo.', 'ooooooo', 'ooodooo', 'odooooo', '.ooooo.', '.ooodo.', '.ooooo.', '..odo..', '..ooo..', '..ooo..', '...o...', '...o...'],
  { g: '#4f9a3c', o: '#ee7b22', d: '#c95c12' }, 4));
const hedgehog = make(9, 7, 12, g => {
  g.box(0, 0, 0, 9, 7, 9, (i, j, k) => Math.hypot(i - 4, j * .72, k - 4) <= 4.7 ? (i + j + k) % 2 ? '#6b4a34' : '#8f6a4b' : undefined);
  g.box(2, 0, 8, 5, 4, 3, '#e4c8a0').box(4, 1, 11, 1, 1, 1, '#241c18').set(2, 2, 10, '#241c18').set(6, 2, 10, '#241c18');
});
const strawhat = make(15, 6, 15, g => g.cyl(0, 0, 0, 15, 1, (i, j, k) => (i + k) % 3 ? '#ecd389' : '#d2b562').cyl(3, 1, 3, 9, 2, '#cf3f3a').cyl(3, 3, 3, 9, 2, '#ecd389').cyl(4, 5, 4, 7, 1, '#e0c474'));
const acorn = make(9, 11, 9, g => g.cyl(3, 0, 3, 3, 1, '#c98a45').cyl(1, 1, 1, 7, 5, '#c98a45').cyl(0, 6, 0, 9, 3, (i, j, k) => (i + j + k) % 2 ? '#6f4a2c' : '#855c38').cyl(2, 9, 2, 5, 1, '#6f4a2c').box(4, 10, 4, 1, 1, 1, '#4f331f'));
const honey = make(9, 11, 9, g => g.cyl(1, 0, 1, 7, 1, '#e0a32e').cyl(0, 1, 0, 9, 7, (i, j, k) => k > 6 && j > 1 && j < 5 && i > 2 && i < 6 ? '#fff3cf' : j === 6 || (j === 5 && i % 3 === 0) ? '#a8620f' : '#f0b83a').cyl(1, 8, 1, 7, 1, '#a8620f').cyl(0, 9, 0, 9, 1, '#f7e2b0').cyl(3, 10, 3, 3, 1, '#c98a45'));

/* ---------- 다락방 ---------- */
const rocket = make(11, 19, 11, g => {
  g.cyl(4, 0, 4, 3, 1, '#f08a2c').cyl(3, 1, 3, 5, 1, '#5b6068').cyl(2, 2, 2, 7, 10, (i, j, k) => j === 0 ? '#d23c34' : '#eef0f2').cyl(3, 12, 3, 5, 3, '#d23c34').cyl(4, 15, 4, 3, 3, '#d23c34').box(5, 18, 5, 1, 1, 1, '#d23c34');
  g.box(4, 7, 8, 3, 3, 1, '#4fb3e0').box(4, 7, 2, 3, 3, 1, '#4fb3e0');
  for (const [x, z] of [[0, 5], [9, 5], [5, 0], [5, 9]]) g.box(x, 0, z, x === 5 ? 1 : 2, 5, z === 5 ? 1 : 2, '#d23c34');
});
const ufo = make(15, 9, 15, g => g.cyl(5, 0, 5, 5, 1, '#6e7884').cyl(2, 1, 2, 11, 1, '#98a3ae').cyl(0, 2, 0, 15, 2, (i, j, k) => (i * 7 + k * 5) % 6 === 0 && Math.hypot(i - 7, k - 7) > 6 ? '#ffd23f' : '#c2ccd4').cyl(2, 4, 2, 11, 1, '#98a3ae').ball(4, 2, 4, 7, (i, j) => j < 3 ? undefined : '#6fe0b0', 7));
const owl = make(9, 12, 7, g => {
  const a = '#8a5e3c', b = '#6a452b';
  g.box(0, 0, 0, 9, 10, 6, (i, j, k) => k === 5 && j < 5 && i > 1 && i < 7 ? (i + j) % 2 ? '#e2c79a' : '#c9a877' : i === 0 || i === 8 ? b : a).box(0, 10, 2, 2, 2, 2, b).box(7, 10, 2, 2, 2, 2, b);
  g.box(1, 6, 5, 3, 3, 1, '#f7d24a').box(5, 6, 5, 3, 3, 1, '#f7d24a').set(2, 7, 5, '#1d1a18').set(6, 7, 5, '#1d1a18').box(4, 5, 6, 1, 2, 1, '#ee9a2e').box(2, 0, 6, 1, 1, 1, '#ee9a2e').box(6, 0, 6, 1, 1, 1, '#ee9a2e');
});
const ghost = make(9, 12, 7, g => {
  const w = '#f3f5fb';
  g.box(0, 0, 0, 9, 9, 7, (i, j) => j < 2 && i % 4 === 3 ? undefined : w).box(1, 9, 0, 7, 2, 7, w).box(2, 11, 1, 5, 1, 5, w);
  g.box(2, 6, 6, 1, 3, 1, '#26262e').box(6, 6, 6, 1, 3, 1, '#26262e').box(4, 4, 6, 1, 2, 1, '#26262e').set(1, 5, 6, '#f2a3b3').set(7, 5, 6, '#f2a3b3');
});
const crown = make(11, 8, 11, g => g.box(0, 0, 0, 11, 8, 11, (i, j, k) => {
  const r = Math.hypot(i - 5, k - 5); if (r > 5.5 || r < 4) return undefined;
  const a = Math.round((Math.atan2(k - 5, i - 5) / Math.PI + 1) * 8) % 4;
  return j < 4 ? j === 2 && a === 0 ? '#d9304a' : '#f0bd35' : j < (a === 0 ? 8 : a === 2 ? 4 : 6) ? '#ffd65a' : undefined;
}));
const saturn = make(13, 7, 13, g => g.cyl(0, 3, 0, 13, 1, (i, j, k) => { const r = Math.hypot(i - 6, k - 6); return r < 4.4 ? undefined : r > 5.5 ? '#b98ad0' : '#e6c8f0'; }).box(2, 3, 6, 9, 1, 1, '#e6c8f0').box(6, 3, 2, 1, 1, 9, '#e6c8f0').ball(3, 0, 3, 7, (i, j) => j % 3 === 1 ? '#e08a4a' : '#f2b566'));
const moon = make(9, 13, 3, g => g.art(0, 0, 0, ['...yyyy..', '..yyyy...', '.yyyy....', 'yyyy.....', 'yyyy.....', 'yydy.....', 'yyyy.....', 'yyyy.....', 'yyyyy...y', '.yyyyy.yy', '.yydyyyy.', '..yyyyy..', '...yyy...'], { y: '#ffe07a', d: '#e2b94a' }, 3));
const hourglass = make(8, 13, 8, g => {
  const w = '#9a5f35';
  g.box(0, 0, 0, 8, 1, 8, w).box(0, 12, 0, 8, 1, 8, w); for (const x of [0, 7]) for (const z of [0, 7]) g.box(x, 1, z, 1, 11, 1, w);
  g.cyl(1, 1, 1, 6, 3, '#f0b84a').cyl(1, 4, 1, 6, 1, '#cfe6ea').cyl(2, 5, 2, 4, 1, '#cfe6ea').cyl(3, 6, 3, 2, 1, '#f0b84a').cyl(2, 7, 2, 4, 1, '#f0b84a').cyl(1, 8, 1, 6, 4, j => '#cfe6ea');
});
const mouse = make(7, 8, 13, g => {
  const a = '#a7a9b4', p = '#f0a5b0';
  g.box(1, 0, 3, 5, 5, 7, a).box(1, 1, 9, 5, 4, 2, a).box(2, 1, 11, 3, 2, 1, a).box(3, 2, 12, 1, 1, 1, p).box(0, 4, 8, 3, 4, 1, a).box(4, 4, 8, 3, 4, 1, a).box(1, 5, 9, 1, 2, 1, p).box(5, 5, 9, 1, 2, 1, p);
  g.set(2, 3, 10, '#1f1f26').set(4, 3, 10, '#1f1f26').box(3, 0, 0, 1, 1, 3, p);
});
const sock = make(10, 13, 4, g => g.art(0, 0, 0, ['wwwwww....', 'wwwwww....', '.rrrrr....', '.wwwww....', '.rrrrr....', '.wwwww....', '.rrrrr....', '.wwwwww...', '.rrrrrrrr.', '.gwwwwwwgg', '.ggrrrrggg', '..gwwwwggg', '...rrrrgg.'], { w: '#f5efe6', r: '#cf3b3b', g: '#3f8a5b' }, 4));
const gameboy = make(9, 14, 3, g => g.box(0, 0, 0, 9, 14, 2, '#d8d6cc').box(1, 7, 2, 7, 6, 1, '#5b5f70').box(2, 8, 2, 5, 4, 1, '#a5c23c').box(1, 4, 2, 3, 1, 1, '#2b2b33').box(2, 3, 2, 1, 3, 1, '#2b2b33').box(7, 5, 2, 1, 1, 1, '#c22f5a').box(5, 3, 2, 1, 1, 1, '#c22f5a').box(3, 1, 2, 3, 1, 1, '#8d8b84'));
const watch = make(11, 15, 3, g => {
  g.box(0, 0, 0, 11, 11, 2, (i, j) => Math.hypot(i - 5, j - 5) <= 5.4 ? '#d9a62e' : undefined).box(0, 0, 2, 11, 11, 1, (i, j) => { const r = Math.hypot(i - 5, j - 5); return r <= 4.2 ? '#fff7e0' : r <= 5.4 ? '#d9a62e' : undefined; });
  g.box(5, 5, 2, 1, 4, 1, '#26262e').box(5, 5, 2, 3, 1, 1, '#26262e').box(4, 11, 0, 3, 1, 2, '#d9a62e').art(3, 12, 0, ['.ddd.', '.d.d.', '.ddd.'], { d: '#b5861f' }, 2);
});

/* ---------- 항구 ---------- */
const penguin = make(8, 12, 8, g => {
  const k = '#2f3036', w = '#f2efe6', o = '#ee9a2e';
  g.box(1, 1, 1, 6, 7, 5, (i, j, z) => z === 4 && i > 0 && i < 5 ? w : k).box(0, 3, 2, 1, 4, 3, k).box(7, 3, 2, 1, 4, 3, k).box(1, 8, 1, 6, 4, 5, (i, j, z) => z === 4 && j < 3 && i !== 2 && i !== 3 ? w : k).box(3, 8, 6, 2, 1, 2, o).box(1, 0, 3, 2, 1, 4, o).box(5, 0, 3, 2, 1, 4, o).set(2, 9, 5, '#17171b').set(5, 9, 5, '#17171b');
});
const octopus = make(13, 11, 13, g => {
  const r = '#d8432f', p = '#f0a08a';
  g.ball(2, 2, 2, 9, r, 9); for (const [x, z, w, d] of [[0, 5, 3, 2], [10, 5, 3, 2], [3, 0, 2, 3], [8, 0, 2, 3], [2, 10, 2, 3], [9, 10, 2, 3], [0, 9, 3, 2], [10, 9, 3, 2], [5, 10, 3, 2]]) g.box(x, 0, z, w, 2, d, (i, j) => j ? r : p);
  g.cyl(3, 1, 3, 7, 2, r).box(3, 5, 10, 3, 3, 1, '#ffffff').box(7, 5, 10, 3, 3, 1, '#ffffff').box(4, 5, 11, 1, 2, 1, '#1d1d22').box(8, 5, 11, 1, 2, 1, '#1d1d22');
});
const crab = make(13, 8, 8, g => {
  const r = '#d23b2a', d = '#a82a1e';
  g.box(2, 1, 1, 9, 4, 6, (i, j, k) => (i === 0 || i === 8) && (j === 3 || k === 0 || k === 5) ? undefined : (i * 3 + k) % 7 === 0 ? d : r); for (const x of [1, 11]) for (const z of [1, 3, 5]) g.box(x, 0, z, 1, 2, 1, d);
  g.box(0, 3, 5, 3, 4, 3, (i, j) => i === 1 && j === 3 ? undefined : r).box(10, 3, 5, 3, 4, 3, (i, j) => i === 1 && j === 3 ? undefined : r).box(4, 5, 5, 1, 2, 1, r).box(8, 5, 5, 1, 2, 1, r).set(4, 7, 5, '#17171b').set(8, 7, 5, '#17171b');
});
const carp = make(9, 15, 3, g => g.art(0, 0, 0, ['...ooo...', '..ooooo..', '.owwoooo.', '.owkoooo.', '.ooooooo.', 'dooooooo.', 'ddwwwwwwd', '.wwwwwwwd', '.ooooooo.', '..ooooo..', '..wwwww..', '...ooo...', '...ooo...', '..ooooo..', '.oo...oo.'], { o: '#ee7b22', w: '#fff3e0', k: '#17171b', d: '#c95c12' }, 3));
const submarine = make(17, 12, 9, g => {
  const y = '#f0c22e', d = '#c99a1c';
  g.box(1, 0, 0, 15, 8, 9, (i, j, k) => Math.hypot((i - 7) / 7.4, (j - 3.5) / 4.2, (k - 4) / 4.6) <= 1.02 ? j === 0 ? d : y : undefined).box(6, 7, 3, 5, 3, 3, y).box(8, 10, 4, 1, 2, 1, '#8b8f95').box(9, 11, 4, 2, 1, 1, '#8b8f95').box(0, 1, 3, 1, 5, 3, '#8b8f95');
  for (const x of [4, 8, 12]) for (const z of [0, 8]) g.box(x - 1, 3, z, 2, 2, 1, '#7fc4dd');
});
const turtle = make(11, 7, 14, g => {
  const s = '#4f7f3a', l = '#86b35a', b = '#a9c46c';
  g.box(1, 1, 2, 9, 6, 9, (i, j, k) => Math.hypot(i - 4, j * .9, k - 4) <= 4.8 ? (i % 3 === 1 && k % 3 === 1) ? l : s : undefined).box(4, 1, 11, 3, 3, 3, b).set(4, 3, 13, '#17171b').set(6, 3, 13, '#17171b');
  for (const [x, z] of [[0, 2], [9, 2], [0, 8], [9, 8]]) g.box(x, 0, z, 2, 2, 3, b); g.box(5, 1, 0, 1, 1, 2, b);
});
const icecream = make(11, 18, 11, g => {
  for (let j = 0; j < 9; j++) { const s = 3 + (j >> 1); g.cyl(5 - (s >> 1), j, 5 - (s >> 1), s, 1, (i, _, k) => (i + j) % 3 === 0 || (k + j) % 3 === 0 ? '#b9783a' : '#dfa45c'); }
  g.ball(1, 7, 1, 9, (i, j, k) => (i * 5 + j * 3 + k * 7) % 13 === 0 ? '#fff3cf' : '#f5a9bd', 8).cyl(2, 8, 2, 7, 1, '#f5a9bd').box(5, 15, 5, 2, 2, 2, '#d5303f').box(6, 17, 5, 1, 1, 1, '#4d8a45');
});
const parrot = make(7, 13, 9, g => {
  const r = '#d5453f', n = '#4d9a45';
  g.box(1, 2, 2, 5, 6, 4, (i, j, k) => k === 3 && j < 4 ? '#f2c84b' : r).box(0, 2, 2, 1, 5, 4, n).box(6, 2, 2, 1, 5, 4, n).box(1, 8, 2, 5, 4, 5, r).box(2, 12, 3, 3, 1, 2, r).box(3, 8, 7, 1, 3, 2, '#33302f').box(1, 9, 6, 1, 2, 1, '#ffffff').box(5, 9, 6, 1, 2, 1, '#ffffff').set(1, 10, 7, '#17171b').set(5, 10, 7, '#17171b').box(2, 0, 0, 3, 3, 2, '#3f6c94').box(2, 0, 3, 1, 2, 2, '#8b8f95').box(4, 0, 3, 1, 2, 2, '#8b8f95');
});
const letter = make(6, 15, 6, g => g.cyl(0, 0, 0, 6, 10, (i, j, k) => j > 1 && j < 8 && i > 1 && i < 4 ? '#f6e7bf' : j === 0 ? '#5fa88a' : '#86cfae').cyl(1, 10, 1, 4, 3, '#86cfae').box(2, 13, 2, 2, 2, 2, '#b98a5a').box(2, 4, 5, 2, 2, 1, '#d5303f'));
const bell = make(10, 11, 10, g => g.cyl(0, 1, 0, 10, 1, '#e8bf4a').cyl(1, 2, 1, 8, 2, '#d9a62e').cyl(2, 4, 2, 6, 4, '#d9a62e').cyl(3, 8, 3, 4, 1, '#e8bf4a').box(4, 9, 4, 2, 2, 2, '#8a5a38').cyl(3, 0, 3, 4, 1, '#8a5a38'));
const conch = make(12, 9, 7, g => {
  const a = '#e9c3a5', b = '#d39a7c', p = '#f0a5a0';
  g.box(3, 0, 0, 9, 9, 7, (i, j, k) => Math.hypot((i - 3) / 1.15, j - 3.6, (k - 3) * 1.2) <= 4.4 ? (i + j) % 3 === 0 ? b : a : undefined).box(1, 1, 2, 3, 4, 3, b).box(0, 2, 3, 1, 2, 1, a).box(7, 1, 5, 4, 5, 2, p).box(10, 4, 2, 2, 2, 2, b);
});
const guitar = make(11, 29, 4, g => {
  const c = '#c98a4a', d = '#7a4526';
  g.box(0, 0, 0, 11, 8, 3, (i, j) => Math.hypot((i - 5) / 5.4, (j - 4) / 4.6) <= 1.02 ? c : undefined).box(1, 7, 0, 9, 7, 3, (i, j) => Math.hypot((i - 4) / 4.2, (j - 2.6) / 4.2) <= 1.02 ? c : undefined).box(4, 6, 3, 3, 3, 1, '#33241a').box(3, 2, 3, 5, 1, 1, d).box(4, 13, 1, 3, 12, 2, d).box(3, 25, 1, 5, 4, 2, '#33241a').box(2, 26, 1, 7, 1, 1, '#c9ced4');
});
const gem = make(9, 8, 9, g => { [[3, 1], [5, 1], [7, 2], [9, 2], [7, 1], [5, 1]].reduce((y, [s, h], n) => { g.cyl((9 - s) >> 1, y, (9 - s) >> 1, s, h, (i, j, k) => (i + k + n) % 3 === 0 ? '#c8f4ff' : (i + k) % 2 ? '#4fc6ec' : '#2f9fd6'); return y + h; }, 0); });
const squirrel = make(8, 13, 11, g => {
  const a = '#b5622c', w = '#f0dcc0';
  g.box(1, 0, 4, 6, 6, 5, (i, j, k) => k === 4 && i > 0 && i < 5 ? w : a).box(1, 5, 4, 6, 5, 6, (i, j, k) => k === 5 && j < 2 ? w : a).box(1, 10, 6, 2, 2, 2, a).box(5, 10, 6, 2, 2, 2, a).set(1, 8, 10, '#17171b').set(6, 8, 10, '#17171b').set(3, 7, 10, '#17171b').set(4, 7, 10, '#17171b').box(3, 2, 9, 2, 2, 2, '#7a4526');
  g.box(2, 0, 1, 4, 11, 3, (i, j) => j > 8 ? '#d98a4a' : a).box(2, 9, 0, 4, 4, 3, '#d98a4a');
});
const chest = make(13, 10, 9, g => g.box(0, 0, 0, 13, 9, 9, (i, j, k) => j === 8 && (k === 0 || k === 8) ? undefined : i === 0 || i === 12 || i === 3 || i === 9 || j === 5 ? '#e0b03a' : j < 5 ? '#8a4f2c' : '#a5623a').box(5, 3, 8, 3, 4, 1, '#ffd65a').set(6, 4, 8, '#33241a'));
const helmet = make(11, 12, 11, g => {
  const c = '#c98a3a', d = '#9a6526';
  g.cyl(0, 0, 0, 11, 2, d).ball(1, 1, 1, 9, c, 10).box(4, 11, 4, 3, 1, 3, d); for (const [x, z, w, dd] of [[3, 9, 5, 2], [0, 3, 2, 5], [9, 3, 2, 5]]) g.box(x, 4, z, w, 5, dd, (i, j, k) => { const s = w === 5 ? i : k; return s === 0 || s === 4 || j === 0 || j === 4 ? d : '#7fd0e6'; });
});

/* ---------- 놀이공원 ---------- */
const unicorn = horse('#fbf7f2', '#b58ae0', '#ee8fb0', '#f6c53d');
const panda = bear('#f4f1ea', '#ffffff', '#2f3036'); for (const x of [2, 5]) panda.box(x, 7, 5, 1, 2, 1, '#2f3036'); panda.box(3, 7, 6, 2, 1, 1, '#2f3036');
const teapot = make(18, 14, 12, g => {
  const c = '#e58aa5', w = '#fff3e6';
  g.ball(3, 0, 0, 12, (i, j, k) => (i * 3 + k * 5 + j * 7) % 17 === 0 ? w : c, 10).cyl(5, 9, 2, 8, 1, w).cyl(6, 10, 3, 6, 1, c).box(8, 11, 5, 2, 2, 2, '#e0b03a');
  g.box(14, 3, 5, 2, 2, 2, c).box(15, 4, 5, 2, 3, 2, c).box(16, 7, 5, 2, 3, 2, c).box(1, 7, 5, 3, 1, 2, c).box(0, 3, 5, 1, 5, 2, c).box(1, 2, 5, 3, 1, 2, c);
});
const caterpillar = make(24, 13, 9, g => {
  [0, 5, 10].forEach((x, n) => g.ball(x, 1, 1, 7, n % 2 ? '#3f8a7c' : '#5cb0a0').box(x + 2, 0, 1, 1, 1, 7, '#2b2b30').box(x + 4, 0, 1, 1, 1, 7, '#2b2b30'));
  g.ball(15, 1, 0, 9, '#5cb0a0').box(18, 9, 2, 1, 3, 1, '#2b2b30').box(18, 9, 6, 1, 3, 1, '#2b2b30').set(18, 12, 2, '#f2c84b').set(18, 12, 6, '#f2c84b').box(23, 5, 2, 1, 2, 2, '#ffffff').box(23, 5, 5, 1, 2, 2, '#ffffff').set(23, 5, 3, '#17171b').set(23, 5, 5, '#17171b').box(23, 3, 3, 1, 1, 3, '#d5453f');
});
const donut = ring(13, 4, (i, j, k) => j === 0 ? '#dba25a' : j === 1 ? '#e2b070' : (i * 7 + k * 5 + j) % 11 === 0 ? ['#ffffff', '#f2c84b', '#4fb3e0'][(i + k) % 3] : '#ef7fa6');
const crocodile = make(27, 8, 8, g => {
  const a = '#66703f', b = '#515a33';
  g.box(6, 0, 1, 12, 5, 6, (i, j, k) => j === 4 && (k === 0 || k === 5) ? undefined : (i * 3 + j * 5 + k * 7) % 9 < 2 ? b : a).box(0, 1, 3, 6, 2, 2, a).box(3, 0, 2, 3, 4, 4, a).box(18, 0, 1, 9, 3, 6, a).box(18, 3, 2, 3, 2, 4, a).box(18, 5, 2, 2, 2, 1, '#f2efe6').box(18, 5, 5, 2, 2, 1, '#f2efe6').set(19, 6, 2, '#17171b').set(19, 6, 5, '#17171b').set(26, 3, 2, b).set(26, 3, 5, b);
  for (let x = 6; x < 18; x += 3) g.box(x, 5, 3, 1, 1, 2, b); for (let x = 20; x < 26; x += 2) g.set(x, 1, 0, '#ffffff').set(x, 1, 7, '#ffffff');
});
const dino = make(17, 22, 9, g => {
  const c = (i, j, k) => (i * 3 + j * 5 + k * 7) % 11 === 0 ? '#6fae54' : (i + j + k) % 2 ? '#4a8843' : '#437c3d';
  g.box(4, 5, 1, 9, 6, 7, c).box(1, 5, 3, 3, 3, 3, c).box(0, 4, 3, 2, 2, 3, c).box(11, 10, 3, 3, 8, 3, c).box(11, 17, 2, 6, 4, 5, c).set(14, 19, 1, '#ffffff').set(14, 19, 7, '#ffffff').box(15, 19, 1, 1, 1, 1, '#17171b').box(15, 19, 7, 1, 1, 1, '#17171b');
  for (const x of [4, 10]) for (const z of [1, 5]) g.box(x, 0, z, 3, 5, 3, c); for (const [x, y] of [[4, 11], [7, 11], [10, 13]]) g.box(x, y, 4, 2, 2, 1, '#8cc46a');
});
const pin = make(5, 15, 5, g => g.cyl(0, 0, 0, 5, 7, '#f7f4ec').cyl(1, 7, 1, 3, 3, (i, j) => j === 1 ? '#f7f4ec' : '#d5303f').cyl(0, 10, 0, 5, 4, (i, j, k) => (j === 0 || j === 3) && Math.hypot(i - 2, k - 2) > 1.5 ? undefined : '#f7f4ec').cyl(1, 14, 1, 3, 1, '#f7f4ec'));
const pinwheel = make(11, 19, 4, g => g.box(5, 0, 0, 1, 14, 1, '#f2efe6').art(0, 8, 1, ['rrr...yyyy.', 'rrrr..yyy..', '.rrrr.yy...', '..rrrryy...', '....rkkkbbb', '...gkkkbbbb', 'gggggkb....', '...ppggb...', '...pp.gggg.', '..ppp..gggg', '.pppp...ggg'], { r: '#d5453f', y: '#f2c84b', b: '#3f7fae', g: '#4f9a8c', p: '#ee8fb0', k: '#ffffff' }, 2).box(5, 13, 3, 1, 1, 1, '#33302f'));
const basketball = make(11, 11, 11, g => g.ball(0, 0, 0, 11, (i, j, k) => i === 5 || j === 5 || Math.abs(Math.hypot(i - 5, (j - 5) * .6) - 4) < .45 && k !== 5 ? '#33241a' : '#e07a2a'));
const jellyfish = make(9, 17, 9, g => {
  g.ball(0, 8, 0, 9, (i, j, k) => j < 3 ? undefined : (i * 3 + k * 5 + j) % 9 === 0 ? '#ffd9ec' : '#f08ac0', 9).cyl(0, 10, 0, 9, 1, '#d9669f').box(2, 13, 8, 1, 2, 1, '#17171b').box(6, 13, 8, 1, 2, 1, '#17171b');
  for (const [x, z, n] of [[1, 3, 8], [3, 1, 5], [5, 7, 7], [7, 4, 9], [3, 6, 10], [4, 4, 6]]) for (let j = 0; j < n; j++) g.set(x + (j >> 1) % 2, 9 - j, z, j % 3 ? '#f7b3d6' : '#d9669f');
});
const broccoli = make(14, 16, 14, g => {
  g.cyl(5, 0, 5, 5, 8, '#b4d483').box(3, 5, 6, 3, 3, 3, '#b4d483').box(9, 5, 5, 3, 3, 3, '#b4d483');
  for (const [x, y, z, s] of [[0, 6, 3, 7], [7, 6, 2, 7], [3, 6, 7, 7], [4, 7, 0, 6], [3, 9, 3, 7], [6, 8, 6, 6]]) g.ball(x, y, z, s, (i, j, k) => (i * 5 + j * 3 + k * 7) % 4 === 0 ? '#5fa04f' : '#38733a');
});
const elephant = make(12, 13, 17, g => {
  const a = (i, j, k) => (i * 3 + j * 5 + k * 7) % 11 < 3 ? '#8d918e' : '#a3a7a2', d = '#8d918e';
  g.box(2, 3, 1, 8, 8, 9, a); for (const [x, z] of [[2, 1], [7, 1], [2, 7], [7, 7]]) g.box(x, 0, z, 3, 3, 3, d);
  g.box(3, 5, 10, 6, 7, 4, a).box(0, 5, 10, 3, 7, 2, (i, j) => i === 0 && (j === 0 || j === 6) ? undefined : '#b9aeb0').box(9, 5, 10, 3, 7, 2, (i, j) => i === 2 && (j === 0 || j === 6) ? undefined : '#b9aeb0').box(5, 1, 14, 2, 7, 2, a).box(5, 1, 16, 2, 2, 1, a).box(4, 4, 14, 1, 2, 2, '#fffaf0').box(7, 4, 14, 1, 2, 2, '#fffaf0').set(3, 9, 13, '#17171b').set(8, 9, 13, '#17171b').box(5, 5, 0, 1, 4, 1, d);
});
const pencil = make(3, 18, 3, g => g.box(0, 0, 0, 3, 2, 3, '#e8879c').box(0, 2, 0, 3, 1, 3, '#b9bcc0').box(0, 3, 0, 3, 11, 3, (i, j, k) => i === 1 && k === 1 ? undefined : (i + k) % 2 ? '#e0a52a' : '#f6c53d').box(0, 14, 0, 3, 2, 3, '#e8c99a').box(1, 16, 1, 1, 2, 1, '#2b2b30'));
const burger = make(10, 10, 10, g => g.cyl(0, 0, 0, 10, 2, '#d99a4e').cyl(0, 2, 0, 10, 2, '#6b3f28').box(0, 4, 0, 10, 1, 10, (i, j, k) => (i === 0 || i === 9) && (k === 0 || k === 9) ? undefined : '#f6c53d').cyl(0, 5, 0, 10, 1, (i, j, k) => (i + k) % 3 ? '#6fb04f' : '#d5453f').ball(0, 3, 0, 10, (i, j, k) => j < 3 ? undefined : j > 4 && (i * 5 + k * 3) % 7 === 0 ? '#fff0cf' : '#d99a4e', 7));
const trophy = make(11, 14, 7, g => {
  const c = '#f0bd35', d = '#d29a22';
  g.box(2, 0, 0, 7, 3, 7, '#5a3a26').box(4, 1, 6, 3, 1, 1, c).cyl(4, 3, 2, 3, 3, d).cyl(2, 6, 0, 7, 7, (i, j, k) => j < 2 && Math.hypot(i - 3, k - 3) > 2.3 ? undefined : (i + j) % 5 === 0 ? '#ffe08a' : c).cyl(3, 12, 1, 5, 1, d).box(0, 8, 3, 1, 4, 1, c).box(10, 8, 3, 1, 4, 1, c).box(1, 7, 3, 1, 1, 1, c).box(9, 7, 3, 1, 1, 1, c).box(1, 12, 3, 1, 1, 1, c).box(9, 12, 3, 1, 1, 1, c);
});
const magichat = make(12, 14, 12, g => g.cyl(0, 0, 0, 12, 1, '#2f2d38').cyl(2, 1, 2, 8, 7, (i, j) => j < 2 ? '#d5303f' : '#2f2d38').cyl(3, 7, 3, 6, 1, '#17161c').ball(3, 6, 3, 6, '#f6f1ea', 5).box(4, 10, 5, 1, 4, 2, '#f6f1ea').box(7, 10, 5, 1, 4, 2, '#f6f1ea').set(4, 9, 8, '#17171b').set(7, 9, 8, '#17171b'));
const raccoon = make(10, 12, 11, g => {
  const a = '#8b8f95', d = '#3a3b42', w = '#ece8df';
  g.box(2, 0, 4, 6, 6, 4, (i, j, k) => k === 3 && i > 0 && i < 5 ? w : a).box(1, 5, 4, 8, 5, 5, (i, j, k) => k === 4 ? (j === 2 || j === 3) && i !== 3 && i !== 4 ? d : j > 3 ? a : w : a).box(1, 10, 5, 2, 2, 2, d).box(7, 10, 5, 2, 2, 2, d).set(3, 7, 8, w).set(6, 7, 8, w).box(4, 5, 9, 2, 2, 1, w).set(4, 7, 9, d).set(5, 7, 9, d).box(2, 0, 7, 2, 1, 3, d).box(6, 0, 7, 2, 1, 3, d);
  g.box(3, 1, 0, 4, 9, 4, (i, j) => (j >> 1) % 2 ? d : a);
});

const SHAPES = {
  camera: ['카메라', camera], hanger: ['옷걸이', hanger], star: ['별', star], telescope: ['망원경', telescope], cat: ['고양이', cat], key: ['열쇠', key],
  duck: ['오리', duck], teacup: ['찻잔', teacup], boat: ['종이배', boat], die: ['주사위', die], mushroom: ['버섯', mushroom], snail: ['달팽이', snail],
  rabbit: ['토끼', rabbit], frog: ['개구리', frog], bird: ['파랑새', bird], butterfly: ['나비', butterfly], ladybug: ['무당벌레', ladybug], carrot: ['당근', carrot],
  hedgehog: ['고슴도치', hedgehog], strawhat: ['밀짚모자', strawhat], acorn: ['도토리', acorn], honey: ['꿀단지', honey],
  rocket: ['로켓', rocket], ufo: ['비행접시', ufo], owl: ['부엉이', owl], ghost: ['유령', ghost], crown: ['왕관', crown], saturn: ['토성', saturn], moon: ['초승달', moon],
  hourglass: ['모래시계', hourglass], mouse: ['생쥐', mouse], sock: ['양말', sock], gameboy: ['게임기', gameboy], watch: ['회중시계', watch],
  penguin: ['펭귄', penguin], octopus: ['문어', octopus], crab: ['게', crab], carp: ['물고기', carp], submarine: ['잠수함', submarine], turtle: ['거북이', turtle], icecream: ['아이스크림', icecream],
  parrot: ['앵무새', parrot], letter: ['편지 병', letter], bell: ['종', bell], conch: ['소라', conch], guitar: ['기타', guitar], gem: ['보석', gem], squirrel: ['다람쥐', squirrel], chest: ['보물상자', chest], helmet: ['잠수 헬멧', helmet],
  unicorn: ['유니콘', unicorn], teapot: ['찻주전자', teapot], caterpillar: ['애벌레', caterpillar], donut: ['도넛', donut], crocodile: ['악어', crocodile], dino: ['공룡', dino], panda: ['판다', panda], pin: ['볼링핀', pin],
  pinwheel: ['바람개비', pinwheel], basketball: ['농구공', basketball], jellyfish: ['해파리', jellyfish], broccoli: ['브로콜리', broccoli], elephant: ['코끼리', elephant], pencil: ['연필', pencil], burger: ['햄버거', burger],
  trophy: ['트로피', trophy], magichat: ['마술 모자', magichat], raccoon: ['너구리', raccoon],
};

// 스테이지별로 숨긴 자리
const PLACES = {
  green: {
    rabbit:    { at: [31, 2, 13], rot: 2, view: [-160, 1.22] },
    frog:      { at: [15, 7, 47], rot: 3, view: [-90, 1.35] },
    bird:      { at: [89, 2, 99], rot: 2, view: [-130, 0.78] },
    butterfly: { at: [149, 18, 47], rot: 1, view: [70, 1.35] },
    ladybug:   { at: [47, 2, 63], rot: 2, view: [150, 0.78] },
    carrot:    { at: [25, 2, 85], rot: 0, view: [160, 0.88] },
    hedgehog:  { at: [97, 2, 45], rot: 2, view: [-180, 0.88] },
    strawhat:  { at: [117, 12, 115], rot: 0, view: [80, 0.98] },
    acorn:     { at: [57, 2, 95], rot: 2, view: [100, 0.78] },
    honey:     { at: [131, 2, 81], rot: 1, view: [50, 0.78] },
  },
  shop: {
    camera:    { at: [138, 5, 84], rot: 1, view: [110, 0.78] },
    hanger:    { at: [97, 9, 46], rot: 1, view: [60, 0.78] },
    star:      { at: [180, 16, 110], rot: 1, view: [120, 1.35] },
    telescope: { at: [161, 2, 112], rot: 2, view: [-160, 0.88] },
    cat:       { at: [78, 2, 86], rot: 1, view: [70, 0.98] },
    key:       { at: [135, 7, 60], rot: 2, view: [-140, 0.78] },
    duck:      { at: [11, 4, 111], rot: 1, view: [90, 1.22] },
    teacup:    { at: [8, 15, 25], rot: 1, view: [90, 0.88] },
    boat:      { at: [164, 9, 144], rot: 0, view: [40, 0.78] },
    die:       { at: [160, 2, 66], rot: 0, view: [-130, 0.88] },
    mushroom:  { at: [52, 2, 137], rot: 0, view: [10, 1.22] },
    snail:     { at: [160, 2, 25], rot: 1, view: [-90, 0.88] },
  },
  attic: {
    rocket:    { at: [76, 32, 7], rot: 0, view: [160, 1.22] },
    owl:       { at: [163, 21, 72], rot: 3, view: [-80, 1.1] },
    ghost:     { at: [145, 19, 25], rot: 2, view: [-130, 0.78] },
    crown:     { at: [10, 10, 108], rot: 1, view: [-10, 0.78] },
    saturn:    { at: [59, 46, 68], rot: 0, view: [-170, 0.78] },
    hourglass: { at: [163, 22, 108], rot: 3, view: [80, 1.35] },
    mouse:     { at: [122, 16, 116], rot: 2, view: [-130, 0.78] },
    sock:      { at: [47, 19, 102], rot: 2, view: [150, 1.35] },
    watch:     { at: [21, 32, 13], rot: 0, view: [-10, 1.35] },
  },
  harbor: {                                                    // hard: 섞지 않고 꼭꼭 숨긴 물건
    penguin:   { at: [86, 10, 151], rot: 0, view: [-50, 1.35] },
    octopus:   { at: [15, 10, 120], rot: 0, view: [30, 0.78] },
    crab:      { at: [70, 22, 114], rot: 2, view: [160, 0.88] },
    carp:      { at: [86, 30, 105], rot: 0, view: [160, 1.22] },
    submarine: { at: [89, 4, 226], rot: 0, view: [30, 0.78] },
    turtle:    { at: [17, 10, 82], rot: 0, view: [-180, 0.78] },
    icecream:  { at: [132, 10, 48], rot: 0, view: [40, 0.88] },
    parrot:    { at: [80, 22, 77], rot: 0, view: [20, 0.78] },
    letter:    { at: [119, 22, 77], rot: 0, view: [-20, 0.78] },
    bell:      { at: [205, 22, 76], rot: 0, view: [-30, 1.35] },
    conch:     { at: [225, 5, 208], rot: 0, view: [20, 1.22] },
    guitar:    { at: [210, 10, 145], rot: 0, view: [-20, 1.1] },
    gem:       { at: [216, 10, 32], rot: 0, view: [-180, 1.22], hard: true },
    squirrel:  { at: [78, 10, 60], rot: 1, view: [110, 0.78], hard: true },
    chest:     { at: [266, 10, 105], rot: 1, view: [90, 0.78], hard: true },
    helmet:    { at: [161, 10, 124], rot: 1, view: [120, 0.78], hard: true },
  },
  park: {
    unicorn:    { at: [43, 14, 135], rot: 2, view: [-130, 1.35] },
    teapot:     { at: [132, 13, 138], rot: 0, view: [-70, 1.1] },
    caterpillar: { at: [234, 10, 61], rot: 0, view: [-160, 0.78] },
    donut:      { at: [222, 8, 278], rot: 0, view: [-110, 0.78] },
    crocodile:  { at: [158, 8, 274], rot: 0, view: [170, 0.78] },
    dino:       { at: [125, 10, 226], rot: 0, view: [-30, 0.78] },
    panda:      { at: [85, 24, 309], rot: 0, view: [-40, 1.22] },
    pin:        { at: [37, 24, 309], rot: 0, view: [-60, 0.78] },
    pinwheel:   { at: [76, 10, 354], rot: 0, view: [-10, 0.88] },
    basketball: { at: [380, 10, 358], rot: 0, view: [10, 1.35] },
    jellyfish:  { at: [171, 38, 334], rot: 0, view: [110, 1.35] },
    broccoli:   { at: [380, 10, 314], rot: 0, view: [20, 0.88] },
    elephant:   { at: [164, 10, 220], rot: 0, view: [30, 0.78] },
    pencil:     { at: [244, 10, 175], rot: 0, view: [-140, 0.88] },
    ufo:        { at: [314, 12, 304], rot: 0, view: [-120, 0.78] },
    burger:     { at: [272, 10, 221], rot: 0, view: [-30, 0.98] },
    trophy:     { at: [25, 10, 190], rot: 0, view: [90, 0.88], hard: true },
    magichat:   { at: [388, 10, 189], rot: 1, view: [-130, 0.78], hard: true },
    raccoon:    { at: [255, 10, 134], rot: 2, view: [-160, 0.88], hard: true },
    gameboy:    { at: [84, 10, 286], rot: 1, view: [90, 0.88], hard: true },
  },
};
export const itemsOf = stage => Object.entries(PLACES[stage]).map(([id, p]) => ({ id, name: SHAPES[id][0], grid: SHAPES[id][1], ...p }));
export const shapeOf = id => SHAPES[id][1];
