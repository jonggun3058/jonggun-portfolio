// 복셀 도구: 칸 채우기(Grid) + 보이는 면만 합쳐서 그리기(toMesh)
import * as THREE from 'three';

const palette = [null], lookup = new Map();
function colorId(c) {
  if (!c) return 0;
  if (!lookup.has(c)) { lookup.set(c, palette.length); palette.push(new THREE.Color(c)); }
  return lookup.get(c);
}

// 항상 같은 결과가 나오는 난수 (새로고침해도 가게 모습이 그대로)
export function makeRandom(seed) {
  const next = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return { next, reseed: n => { seed = n; }, int: (a, b) => a + Math.floor(next() * (b - a + 1)), pick: a => a[Math.floor(next() * a.length)] };
}

export class Grid {
  // nx·ny·nz 칸. ox·oy·oz는 이 덩어리가 놓이는 시작 위치
  constructor(nx, ny, nz, ox = 0, oy = 0, oz = 0) {
    Object.assign(this, { nx, ny, nz, ox, oy, oz });
    this.sy = nx + 2; this.sz = (nx + 2) * (ny + 2);          // 가장자리에 빈칸을 한 겹 둬서 계산을 단순하게
    this.data = new Uint16Array(this.sz * (nz + 2));
  }
  at(x, y, z) { return (x + 1) + (y + 1) * this.sy + (z + 1) * this.sz; }
  setId(x, y, z, id) {
    x -= this.ox; y -= this.oy; z -= this.oz;
    if (x < 0 || y < 0 || z < 0 || x >= this.nx || y >= this.ny || z >= this.nz) return;
    this.data[this.at(x, y, z)] = id;
  }
  set(x, y, z, c) { this.setId(Math.round(x), Math.round(y), Math.round(z), colorId(c)); return this; }
  // 색 자리에 함수를 주면 칸마다 색을 정한다 (null이면 빈칸, undefined면 건드리지 않음)
  box(x, y, z, w, h, d, c) {
    for (let k = 0; k < d; k++) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const v = typeof c === 'function' ? c(i, j, k) : c;
      if (v !== undefined) this.set(x + i, y + j, z + k, v);
    }
    return this;
  }
  // 세로 원기둥. s는 지름(칸 수)
  cyl(x, y, z, s, h, c) {
    const r = s / 2;
    return this.box(x, y, z, s, h, s, (i, j, k) =>
      Math.hypot(i + .5 - r, k + .5 - r) <= r + .05 ? (typeof c === 'function' ? c(i, j, k) : c) : undefined);
  }
  ball(x, y, z, s, c, sy = s) {
    const r = s / 2, ry = sy / 2;
    return this.box(x, y, z, s, sy, s, (i, j, k) =>
      Math.hypot((i + .5 - r) / r, (j + .5 - ry) / ry, (k + .5 - r) / r) <= 1.03 ? (typeof c === 'function' ? c(i, j, k) : c) : undefined);
  }
  // 글자 그림. 맨 윗줄이 위쪽. key는 글자 → 색
  art(x, y, z, rows, key, depth = 1) {
    rows.forEach((row, j) => [...row].forEach((ch, i) => {
      if (key[ch]) this.box(x + i, y + rows.length - 1 - j, z, 1, 1, depth, key[ch]);
    }));
    return this;
  }
  // 다른 덩어리를 찍어 넣는다. rot: 앞면이 0=+z, 1=+x, 2=-z, 3=-x 를 본다
  stamp(g, x, y, z, rot = 0) {
    const { nx: w, ny: h, nz: d } = g;
    for (let k = 0; k < d; k++) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const id = g.data[g.at(i, j, k)];
      if (!id) continue;
      const a = rot === 0 ? i : rot === 1 ? k : rot === 2 ? w - 1 - i : d - 1 - k;
      const b = rot === 0 ? k : rot === 1 ? w - 1 - i : rot === 2 ? d - 1 - k : i;
      this.setId(x + a, y + j, z + b, id);
    }
    return this;
  }
}

/* ---------- 재질: 칸마다 밝기를 살짝 다르게 하고 칸 경계를 옅게 그린다 ---------- */
export function voxelMaterial() {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true });
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vCell; varying vec3 vFace;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvCell = position; vFace = normal;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vCell; varying vec3 vFace;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 cell = floor(vCell - vFace * 0.5);
        float n = fract(sin(dot(mod(cell, 61.0), vec3(12.9898, 78.233, 37.719))) * 43758.5453);
        vec3 toEdge = min(fract(vCell), 1.0 - fract(vCell)) + abs(vFace);
        float px = max(max(fwidth(vCell.x), fwidth(vCell.y)), fwidth(vCell.z));
        float edge = 1.0 - smoothstep(0.0, 0.05 + px, min(toEdge.x, min(toEdge.y, toEdge.z)));
        diffuseColor.rgb *= (0.93 + 0.13 * n) * (1.0 - 0.16 * edge * smoothstep(0.3, 0.1, px));`);
  };
  return m;
}

/* ---------- 보이는 면만 골라, 같은 색끼리 큰 네모로 합친다 ---------- */
const AO = [0.42, 0.62, 0.81, 1];                               // 구석일수록 어둡게
export function toMesh(g, material) {
  const n = [g.nx, g.ny, g.nz], st = [1, g.sy, g.sz], o = [g.ox, g.oy, g.oz], D = g.data;
  const pos = [], nor = [], col = [], idx = [];
  const occ = (a, b, c) => a && b ? 0 : 3 - (a + b + c);
  for (let d = 0; d < 3; d++) {
    const u = (d + 1) % 3, v = (d + 2) % 3, nu = n[u], nv = n[v], su = st[u], sv = st[v];
    const mask = new Int32Array(nu * nv);
    for (const dir of [1, -1]) for (let s = 0; s < n[d]; s++) {
      let any = false;
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
        const p = (s + 1) * st[d] + (i + 1) * su + (j + 1) * sv, id = D[p], q = p + dir * st[d];
        if (!id || D[q]) { mask[i + j * nu] = 0; continue; }
        const f = k => D[q + k] ? 1 : 0;
        const l = f(-su), r = f(su), b = f(-sv), t = f(sv);
        mask[i + j * nu] = id * 256 + (occ(l, b, f(-su - sv)) | occ(r, b, f(su - sv)) << 2 | occ(r, t, f(su + sv)) << 4 | occ(l, t, f(-su + sv)) << 6);
        any = true;
      }
      if (!any) continue;
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu;) {
        const key = mask[i + j * nu];
        if (!key) { i++; continue; }
        const a = [key & 3, key >> 2 & 3, key >> 4 & 3, key >> 6 & 3];
        let w = 1, h = 1;
        if (a[0] === a[1] && a[3] === a[2]) while (i + w < nu && mask[i + w + j * nu] === key) w++;
        if (a[0] === a[3] && a[1] === a[2])
          grow: while (j + h < nv) {
            for (let k = 0; k < w; k++) if (mask[i + k + (j + h) * nu] !== key) break grow;
            h++;
          }
        const c = palette[key >> 8], base = pos.length / 3;
        [[0, 0], [w, 0], [w, h], [0, h]].forEach(([x, y], k) => {
          const P = [0, 0, 0], N = [0, 0, 0];
          P[d] = s + (dir > 0 ? 1 : 0) + o[d]; P[u] = i + x + o[u]; P[v] = j + y + o[v]; N[d] = dir;
          pos.push(...P); nor.push(...N); col.push(c.r * AO[a[k]], c.g * AO[a[k]], c.b * AO[a[k]]);
        });
        const tri = a[0] + a[2] >= a[1] + a[3] ? [0, 1, 2, 0, 2, 3] : [1, 2, 3, 1, 3, 0];
        if (dir < 0) tri.reverse();
        for (const k of tri) idx.push(base + k);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) mask[i + x + (j + y) * nu] = 0;
        i += w;
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.setIndex(idx);
  const m = new THREE.Mesh(geo, material);
  m.castShadow = m.receiveShadow = true;
  return m;
}
