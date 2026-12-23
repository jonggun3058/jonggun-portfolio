// 숨길 자리 계산기 (컴퓨터에서만 쓰는 도구, 배포하지 않음)
//   node 자리찾기.mjs 점검 green|shop|attic|harbor|park       지금 자리가 겹치는지, 얼마나 보이는지, 가장 잘 보이는 각도
//   node 자리찾기.mjs 가구 green                     가구끼리 겹친 곳 (방 파일의 줄 번호로 알려 준다)
//   node 자리찾기.mjs 후보 green rabbit 0.2 0.4 토끼.json   물건 하나의 후보 자리 (보이는 각도 비율의 최소·최대)
//   node 자리찾기.mjs 고르기 green *.json                    후보들 중 서로 멀리 떨어진 조합 고르기
//   node 자리찾기.mjs 구석 harbor chest x1,x2,y1,y2,z1,z2     상자 안에서 가장 덜 보이는 자리
//   node 자리찾기.mjs 비키기 harbor 물건,물건… 12     겹치지 않는 가장 가까운 자리 (받침이 있는 물건만)
//   node 자리찾기.mjs 근처 shop 물건,물건…           지금 자리 가까이에서 더 잘 보이는 자리
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const src = path.resolve(import.meta.dirname, '..'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'voxel-'));
fs.mkdirSync(tmp + '/node_modules/three', { recursive: true });
fs.writeFileSync(tmp + '/package.json', '{"type":"module"}');
fs.writeFileSync(tmp + '/node_modules/three/package.json', '{"type":"module","main":"index.js"}');
fs.writeFileSync(tmp + '/node_modules/three/index.js', 'export class Color{}');
for (const f of ['voxel', 'props', 'items', 'greenhouse', 'shop', 'attic', 'harbor', 'park']) fs.copyFileSync(`${src}/${f}.js`, `${tmp}/${f}.js`);
globalThis.document = { createElement: () => ({ getContext: () => ({ fillText() {}, getImageData: () => ({ data: new Uint8Array(90 * 14 * 4) }) }) }) };
const [, , mode, stage, ...rest] = process.argv;
const def = (await import(`${tmp}/${{ green: 'greenhouse', shop: 'shop', attic: 'attic', harbor: 'harbor', park: 'park' }[stage]}.js`)).default;
const { itemsOf, shapeOf } = await import(`${tmp}/items.js`);
const { Grid } = await import(`${tmp}/voxel.js`);
fs.rmSync(tmp, { recursive: true });

// 가구 겹침 검사: 한 번에 놓은 덩어리마다 번호를 매겨, 이미 다른 덩어리가 있는 칸에 또 놓으면 기록한다
const overlaps = new Map();
if (mode === '가구') {
  const owner = new Map(), lines = [], stamps = []; let op = 0, depth = 0;
  const big = g => g.nx === def.nx && g.nz === def.nz && g.ny > 60, file = { green: 'greenhouse', shop: 'shop', attic: 'attic', harbor: 'harbor', park: 'park' }[stage];
  const code = fs.readFileSync(`${src}/${file}.js`, 'utf8').split('\n'), helper = n => /=> (g\.stamp|put)\(p,/.test(code[n - 1]);   // 놓기 도우미가 아니라 실제로 부른 줄
  for (const f of ['stamp', 'box', 'cyl', 'ball', 'set']) { const old = Grid.prototype[f]; Grid.prototype[f] = function (...a) {
    if (!big(this)) return old.apply(this, a);
    if (!depth++) { op++; stamps[op] = f === 'stamp'; const w = [...new Error().stack.matchAll(new RegExp(file + '\\.js:(\\d+):(\\d+)', 'g'))]; lines[op] = (w.find(m => !helper(+m[1])) || w[0])?.slice(1).join(':') || '?'; if (f === 'stamp') lines[op] += `(${a.slice(1, 4)})`; }
    try { return old.apply(this, a); } finally { depth--; } }; }
  const setId = Grid.prototype.setId; Grid.prototype.setId = function (x, y, z, id) {
    if (big(this) && y >= 2) { const k = x + y * 1000 + z * 1e6, was = owner.get(k); if (was && id && was !== op && lines[was].split(':')[0] !== lines[op].split(':')[0] || was && id && was !== op && lines[was] !== lines[op]) { const p = lines[was] + ' ↔ ' + lines[op], o = overlaps.get(p) || { n: 0, at: [x, y, z] }; o.n++; overlaps.set(p, o); } id ? owner.set(k, op) : owner.delete(k); }
    return setId.call(this, x, y, z, id); };
}
const { main, walls } = def.build(), { nx, ny, nz } = main;
const solid = (x, y, z) => x >= 0 && y >= 0 && z >= 0 && x < nx && y < ny && z < nz && main.data[main.at(x, y, z)] > 0;
const wallAt = (w, x, y, z) => { const g = w.grid, a = x - g.ox, b = y - g.oy, c = z - g.oz; return a >= 0 && b >= 0 && c >= 0 && a < g.nx && b < g.ny && c < g.nz && g.data[g.at(a, b, c)] > 0; };

// 각도마다 카메라 쪽으로 나아가는 칸들의 순서를 미리 계산
function view(az, p) {
  const a = az * Math.PI / 180, d = [Math.sin(p) * Math.sin(a), Math.cos(p), Math.sin(p) * Math.cos(a)];
  return { az, p, d, walls: walls.filter(w => Math.sin(a) * w.n[0] + Math.cos(a) * w.n[1] < 0.1) };
}
function blocked(v, x, y, z, own) {                               // (x,y,z) 점에서 카메라까지 막힘 여부
  const d = v.d, c = [Math.floor(x), Math.floor(y), Math.floor(z)], o = [x, y, z], s = d.map(Math.sign), t = d.map((k, i) => k === 0 ? 1e9 : ((k > 0 ? c[i] + 1 : c[i]) - o[i]) / k), dt = d.map(k => k === 0 ? 1e9 : Math.abs(1 / k));
  while (c[1] < ny + 2 && c[0] >= -2 && c[2] >= -2 && c[0] < nx + 2 && c[2] < nz + 2) {
    if (own(c[0], c[1], c[2])) return 1;
    if (solid(c[0], c[1], c[2])) return 2;
    for (const w of v.walls) if (wallAt(w, c[0], c[1], c[2])) return 2;
    const i = t[0] < t[1] ? (t[0] < t[2] ? 0 : 2) : t[1] < t[2] ? 1 : 2;
    c[i] += s[i]; t[i] += dt[i];
  }
  return 0;
}
const turned = new Map();
function shape(id, rot) {                                         // 돌린 모양의 칸과 바깥 면
  const k = id + rot;
  if (!turned.has(k)) {
    const g = shapeOf(id), q = rot % 2 ? new Grid(g.nz, g.ny, g.nx) : new Grid(g.nx, g.ny, g.nz); q.stamp(g, 0, 0, 0, rot);
    const has = (x, y, z) => x >= 0 && y >= 0 && z >= 0 && x < q.nx && y < q.ny && z < q.nz && q.data[q.at(x, y, z)] > 0, cells = [], faces = [];
    for (let z = 0; z < q.nz; z++) for (let y = 0; y < q.ny; y++) for (let x = 0; x < q.nx; x++) if (has(x, y, z)) {
      cells.push([x, y, z]);
      for (const n of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, 0, 1], [0, 0, -1]]) if (!has(x + n[0], y + n[1], z + n[2])) faces.push([x, y, z, n]);
    }
    turned.set(k, { q, has, cells, faces, front: [[0, 1], [1, 0], [0, -1], [-1, 0]][rot] });
  }
  return turned.get(k);
}
function seen(sh, at, v, skip = 1) {                              // [보이는 넓이, 안 가렸을 때 넓이]
  const own = (x, y, z) => sh.has(x - at[0], y - at[1], z - at[2]); let vis = 0, all = 0;
  for (let i = 0; i < sh.faces.length; i += skip) {
    const [x, y, z, n] = sh.faces[i], w = n[0] * v.d[0] + n[1] * v.d[1] + n[2] * v.d[2];
    if (w <= 0.01) continue;
    const b = blocked(v, at[0] + x + .5 + n[0] * .51, at[1] + y + .5 + n[1] * .51, at[2] + z + .5 + n[2] * .51, own);
    if (b !== 1) all += w; if (b === 0) vis += w;
  }
  return [vis * skip, all * skip];
}
const range = (a, b, s) => Array.from({ length: Math.ceil((b - a) / s) }, (_, i) => a + i * s);
const COARSE = [0.8, 1.0, 1.2, 1.38].flatMap(p => range(-180, 180, 15).map(a => view(a, p)));
const FINE = [0.78, 0.88, 0.98, 1.1, 1.22, 1.35].flatMap(p => range(-180, 180, 10).map(a => view(a, p)));
const START = view(...def.start);
const pct = ([a, b]) => b ? a / b : 0;
const FLAT = ['hanger', 'star', 'key', 'butterfly', 'carrot', 'moon', 'sock', 'boat', 'snail', 'carp', 'submarine', 'caterpillar', 'crocodile', 'dino', 'pinwheel'];           // 앞뒤가 같은 납작한 모양
const ROUND = ['die', 'ladybug', 'strawhat', 'acorn', 'ufo', 'saturn', 'mushroom', 'crown', 'hourglass', 'rocket', 'telescope', 'teacup', 'icecream', 'letter', 'bell', 'conch', 'gem', 'turtle', 'teapot', 'donut', 'pin', 'basketball', 'jellyfish', 'broccoli', 'pencil', 'burger', 'trophy', 'magichat'];   // 어디서 봐도 알아보는 모양
const facing = (id, sh, v) => { const h = Math.hypot(v.d[0], v.d[2]), f = (sh.front[0] * v.d[0] + sh.front[1] * v.d[2]) / h; return ROUND.includes(id) ? 1 : FLAT.includes(id) ? Math.abs(f) : f; };
function best(sh, at, id) {                                           // 넓게 보이면서 물건의 앞면이 카메라를 향하는 각도
  let top = null;
  for (const v of FINE) { const f = facing(id, sh, v); if (f < (FLAT.includes(id) ? .75 : .6)) continue; const s = seen(sh, at, v, 2), score = s[0] * pct(s) ** 2 * (1 + f); if (!top || score > top.score) top = { score, az: v.az, p: v.p, pct: pct(s) }; }
  return top;
}
const ratio = (sh, at, skip = 1) => COARSE.filter(v => pct(seen(sh, at, v, skip)) >= .3).length / COARSE.length;
const clash = (sh, at) => sh.cells.filter(([x, y, z]) => solid(at[0] + x, at[1] + y, at[2] + z) || walls.some(w => wallAt(w, at[0] + x, at[1] + y, at[2] + z))).length;
const held = (sh, at) => { const b = sh.cells.filter(c => c[1] === 0); return b.filter(([x, , z]) => solid(at[0] + x, at[1] - 1, at[2] + z)).length / b.length; };
const line = (id, rot, at) => { const sh = shape(id, rot), b = best(sh, at, id); return `    ${(id + ':').padEnd(11)}{ at: [${at}], rot: ${rot}, view: [${b.az}, ${b.p}] },  // 첫화면 ${Math.round(100 * pct(seen(sh, at, START)))}% 각도 ${Math.round(100 * ratio(sh, at))}% 최고 ${Math.round(100 * b.pct)}% 겹침 ${clash(sh, at)} 받침 ${Math.round(100 * held(sh, at))}%`; };

function candidates(id, box, step, lo, hi, minBest) {
  const out = [];
  for (let rot = 0; rot < 4; rot++) {
    const sh = shape(id, rot), q = sh.q, base = sh.cells.filter(c => c[1] === 0);
    for (let z = box[4]; z <= box[5] - q.nz; z += step) for (let x = box[0]; x <= box[1] - q.nx; x += step) for (let y = box[2]; y <= box[3]; y++) {
      const cx = x + (q.nx >> 1), cz = z + (q.nz >> 1);
      if (solid(cx, y, cz) || !solid(cx, y - 1, cz)) continue;
      const at = [x, y, z];
      if (base.filter(([a, , c]) => solid(x + a, y - 1, z + c)).length < base.length * .8) continue;
      let near = 0;                                               // 옆으로 한 칸까지 비어 있어야 다른 사물과 붙어 보이지 않는다
      for (let c = -1; c <= q.nz && near < 1; c++) for (let b = 0; b < q.ny && near < 1; b++) for (let a = -1; a <= q.nx; a++) if (solid(x + a, y + b, z + c)) { near++; break; }
      if (near || clash(sh, at)) continue;
      if (seen(sh, at, START, 3)[0] > 0 || seen(sh, at, START)[0] > 0) continue;
      const r = ratio(sh, at, 9);
      if (r < lo || r > hi) continue;
      out.push({ id, rot, at, r });
    }
  }
  return out;
}
const names = s => s.split(',');
if (mode === '가구') { for (const [p, o] of [...overlaps].sort((a, b) => b[1].n - a[1].n)) console.log(`${String(o.n).padStart(5)}칸  줄 ${p}  위치 ${o.at}`); console.log('겹친 쌍', overlaps.size); }
if (mode === '점검') for (const it of itemsOf(stage)) console.log(line(it.id, it.rot, it.at));
if (mode === '근처') for (const id of names(rest[0])) {
  const it = itemsOf(stage).find(i => i.id === id), [x, y, z] = it.at, R = +(rest[1] || 9);
  const c = candidates(id, [x - R, x + R + 12, Math.max(2, y - 6), y + 8, z - R, z + R + 12], 1, .06, .22).map(k => ({ ...k, b: best(shape(id, k.rot), k.at, id) })).filter(k => k.b.pct > .8).sort((a, b) => b.b.score - a.b.score);
  console.log(id, c.length); if (c[0]) console.log(line(id, c[0].rot, c[0].at));
}
if (mode === '구석') {                                             // 정해 준 상자 안에서 가장 덜 보이는 자리
  const [id, box, lo = .03, hi = .3, step = 3] = rest, all = candidates(id, names(box).map(Number), +step, +lo, +hi).sort((a, b) => a.r - b.r), good = [];
  for (const k of all.slice(0, 60)) { k.b = best(shape(id, k.rot), k.at, id); if (k.b?.pct >= .8) good.push(k); if (good.length > 2) break; }   // 덜 보이는 순으로 몇 개만 정밀 계산
  console.log(id, box, all.length); for (const k of good) console.log(line(id, k.rot, k.at));
}
if (mode === '비키기') for (const id of names(rest[0])) {             // 겹치지 않는 가장 가까운 자리 (옆으로 한 칸 여유)
  const it = itemsOf(stage).find(i => i.id === id), sh = shape(id, it.rot), R = +(rest[1] || 12), out = [];
  for (let dy = -3; dy <= 3; dy++) for (let dz = -R; dz <= R; dz++) for (let dx = -R; dx <= R; dx++) {
    const at = [it.at[0] + dx, it.at[1] + dy, it.at[2] + dz];
    if (held(sh, at) < .9 || clash(sh, at) || sh.cells.some(([x, y, z]) => y && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, c]) => solid(at[0] + x + a, at[1] + y, at[2] + z + c)))) continue;
    out.push({ at, d: Math.hypot(dx, dy, dz) });
  }
  out.sort((a, b) => a.d - b.d); console.log(id, out.length); for (const o of out.slice(0, 3)) console.log(line(id, it.rot, o.at));
}
if (mode === '후보') {                                             // 물건 하나의 후보 자리를 파일로
  const [id, lo, hi, out, step] = rest; let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const wide = nx > 250, all = candidates(id, [5, nx - 5, wide ? 5 : 2, 42, 5, nz - 5], +step || (wide ? 4 : 2), +lo, +hi), total = all.length, pick = [];
  const zone = {};                                                // 구역(30칸)·높이별로 돌아가며 뽑아 한곳에 쏠리지 않게
  for (const c of all) (zone[[c.at[0] / 30 | 0, c.at[2] / 30 | 0, c.at[1] > 2]] ||= []).push(c);
  const zs = Object.values(zone), order = [];
  while (order.length < 130 && zs.some(z => z.length)) for (const z of zs) if (z.length) order.push(z.splice(Math.floor(rnd() * z.length), 1)[0]);
  for (const c of order) { c.b = best(shape(id, c.rot), c.at, id); if (c.b.pct >= .82) pick.push(c); }
  fs.writeFileSync(out, JSON.stringify(pick)); console.log(id, total, pick.length);
}
if (mode === '고르기') {                                           // 서로 멀리, 방향도 골고루 퍼지게 고른다
  const pool = rest.map(f => JSON.parse(fs.readFileSync(f))), ids = pool.map(p => p[0]?.id);
  const fixed = itemsOf(stage).filter(i => !ids.includes(i.id)).map(i => ({ at: i.at, b: { az: i.view[0] } }));
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const rate = own => {
    const set = [...own, ...fixed], sect = {}; let gap = 1e9, sum = 0;
    for (const a of own) { let m = 1e9; for (const b of set) if (a !== b) m = Math.min(m, Math.hypot(a.at[0] - b.at[0], a.at[2] - b.at[2], (a.at[1] - b.at[1]) * .7)); gap = Math.min(gap, m); sum += Math.min(m, 45); }
    set.forEach(c => { const k = Math.floor((c.b.az + 180) / 60) % 6; sect[k] = (sect[k] || 0) + 1; });
    return { gap, score: gap + 2 * sum / own.length - 5 * Math.max(0, Math.max(...Object.values(sect)) - Math.ceil(set.length / 4)) - 4 * Math.max(0, own.filter(c => c.at[1] === 2).length - own.length * .6) };
  };
  let top = null;
  for (let t = 0; t < 150; t++) {
    let set = pool.map(p => p[Math.floor(rnd() * p.length)]), now = rate(set);
    for (let better = true; better;) { better = false; for (let i = 0; i < pool.length; i++) for (const c of pool[i]) { const next = set.with(i, c), r = rate(next); if (r.score > now.score) { set = next; now = r; better = true; } } }
    if (!top || now.score > top.now.score) top = { now, set };
  }
  console.log('가장 가까운 두 물건 사이', Math.round(top.now.gap)); for (const c of top.set) console.log(line(c.id, c.rot, c.at));
}
