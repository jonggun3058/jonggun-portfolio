// 골목 잡화점 숨은그림 찾기 — 화면, 조작, 놀이 규칙
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { toMesh, voxelMaterial } from './voxel.js';
import green from './greenhouse.js';
import shop from './shop.js';
import attic from './attic.js';
import harbor from './harbor.js';
import park from './park.js';
import { itemsOf } from './items.js';

const STAGES = [green, shop, attic, harbor, park];
const FAR = 600, CENTER = new THREE.Vector3(0, 29, 0);
const rad = THREE.MathUtils.degToRad;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- 화면 준비 ---------- */
const stage = document.getElementById('stage');
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;                          // 가게는 안 움직이므로 그림자는 필요할 때만 다시 계산
stage.append(renderer.domElement);
const el = renderer.domElement;

const scene = new THREE.Scene();
// 직교 카메라: 멀고 가까움에 따라 크기가 변하지 않는 미니어처 느낌. 확대해도 가구 속으로 파고들지 않는다
const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, FAR * 2);
const hemi = new THREE.HemisphereLight('#fff4e2', '#7d6f6a', 2.1);
const sun = new THREE.DirectionalLight('#ffe0ae', 2.3);
sun.castShadow = true;
sun.shadow.mapSize.setScalar(Math.min(4096, renderer.capabilities.maxTextureSize));
sun.shadow.normalBias = 0.5;
scene.add(hemi, sun);

/* ---------- 스테이지: 방 하나와 숨긴 물건들. 한 번 만든 방은 다시 쓴다 ---------- */
const mat = voxelMaterial();
const loaded = new Map();
let stageNow, room, walls = [], items = [];
function loadStage(def) {
  if (!loaded.has(def)) {
    const group = new THREE.Group(), built = def.build();
    group.position.set(-def.nx / 2, 0, -def.nz / 2);
    group.add(toMesh(built.main, mat));
    const ws = built.walls.map(({ grid, n }) => {
      const mesh = toMesh(grid, mat);
      mesh.castShadow = false;
      group.add(mesh);
      return { mesh, n, open: 1 };
    });
    const its = itemsOf(def.id).map(it => {
      const { nx, ny, nz } = it.grid, turned = it.rot % 2;
      const mesh = toMesh(it.grid, mat), pivot = new THREE.Group();
      mesh.position.set(-nx / 2, -ny / 2, -nz / 2);
      pivot.add(mesh);
      const home = new THREE.Vector3(it.at[0] + (turned ? nz : nx) / 2, it.at[1] + ny / 2, it.at[2] + (turned ? nx : nz) / 2);
      group.add(pivot);
      return { ...it, mesh, pivot, home, foundAt: 0 };
    });
    makeIcons(its);
    loaded.set(def, { group, walls: ws, items: its });
  }
  if (room) scene.remove(room);
  stageNow = def;
  ({ group: room, walls, items } = loaded.get(def));
  scene.add(room);
  scene.background = new THREE.Color(def.bg);
  hemi.color.set(def.light.sky); hemi.groundColor.set(def.light.ground);
  sun.color.set(def.light.sun); sun.intensity = def.light.power;
  const reach = Math.max(1, (def.nx + def.nz) / 368), r = 150 * reach;                 // 방이 넓을수록 그림자 범위도 넓게
  sun.position.set(-70, 190, 80).multiplyScalar(reach);
  Object.assign(sun.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 1, far: 420 * reach });
  sun.shadow.camera.updateProjectionMatrix();
  controls.maxZoom = 8 * reach;
  $('list').classList.toggle('many', items.length > 12);
  $('tray').classList.toggle('many', items.length > 12);
  $('list').classList.toggle('lots', items.length > 16);                               // 아주 많으면 목록을 두 줄로
  $('list').replaceChildren(...items.map(i => i.li));
  $('list').style.setProperty('--n', items.length);
  restart();
  resize();                                                     // 목록 글자가 채워진 뒤에 재야 높이가 맞는다
  updateWalls(1);
}
const $ = id => document.getElementById(id);

const dirXZ = () => { const o = camera.position.clone().sub(controls.target), l = Math.hypot(o.x, o.z) || 1; return [o.x / l, o.z / l]; };
function updateWalls(speed) {
  const [x, z] = dirXZ();
  for (const w of walls) {
    w.open += ((x * w.n[0] + z * w.n[1] < 0.1 ? 1 : 0) - w.open) * speed;
    w.mesh.scale.y = Math.max(w.open, 0.001);
    w.mesh.visible = w.open > 0.02;
  }
}

/* ---------- 조작 ---------- */
const controls = new OrbitControls(camera, el);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.zoomToCursor = true;                                   // 마우스가 가리키는 곳으로 확대
controls.minPolarAngle = 0.75;
controls.maxPolarAngle = 1.4;
controls.minZoom = 0.9;
controls.maxZoom = 8;

function look(azDeg, polar, target = CENTER) {
  controls.target.copy(target);
  camera.position.setFromSphericalCoords(FAR, polar, rad(azDeg)).add(target);
  camera.lookAt(target);
  camera.updateMatrixWorld();
}
let vw = 1, vh = 1;
function resize() {
  vw = stage.clientWidth; vh = stage.clientHeight;
  renderer.setSize(vw, vh);
  const size = stageNow ? stageNow.nx + stageNow.nz : 368, h = Math.max(size * 0.39 + 74, size * 0.74 * vh / vw);
  Object.assign(camera, { top: h / 2, bottom: -h / 2, left: -h / 2 * vw / vh, right: h / 2 * vw / vh });
  camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(stage);

const lim = new THREE.Vector3(), shift = new THREE.Vector3();
function keepInside() {
  const t = controls.target;
  lim.set(THREE.MathUtils.clamp(t.x, -stageNow.nx / 2, stageNow.nx / 2), THREE.MathUtils.clamp(t.y, 0, 60), THREE.MathUtils.clamp(t.z, -stageNow.nz / 2, stageNow.nz / 2));
  if (camera.zoom < 1.1) lim.lerp(CENTER, 0.12);                // 다 축소하면 가게가 다시 가운데로
  shift.subVectors(lim, t);
  t.add(shift); camera.position.add(shift);
}

/* ---------- 누르기 판정 ---------- */
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
function firstHit(x, y) {                                       // 선을 쏴서 가장 먼저 닿은 것
  ray.setFromCamera(ndc.set(x / vw * 2 - 1, 1 - y / vh * 2), camera);
  const list = [];
  room.traverseVisible(o => { if (o.isMesh) list.push(o); });
  return ray.intersectObjects(list, false)[0];
}
function itemAt(x, y, slack) {                                  // 작은 물건이라 살짝 빗나가도 인정
  for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const px = x + dx * slack, py = y + dy * slack;
    ray.setFromCamera(ndc.set(px / vw * 2 - 1, 1 - py / vh * 2), camera);
    if (!ray.intersectObjects(items.filter(i => !i.foundAt).map(i => i.mesh), false).length) continue;   // 넓은 방 전체는 물건에 닿았을 때만 검사한다 (빨라짐)
    const hit = firstHit(px, py), it = hit && items.find(i => i.mesh === hit.object && !i.foundAt);
    if (it) return it;
  }
}

/* ---------- 놀이 ---------- */
let startedAt = 0, hints = 0, tour = null, endedAt = 0;
const left = () => items.filter(i => !i.foundAt).length;
const say = t => { $('msg').textContent = t; };

function found(it) {
  it.foundAt = performance.now();
  it.li.classList.add('done');
  it.li.lastChild.textContent = '찾음';
  if (left()) return say(`${it.name} 찾았다! ${left()}개 남았어요`);
  endedAt = performance.now();
  const s = Math.round((endedAt - startedAt) / 1000);
  say(`${items.length}개를 모두 찾았어요! ${s >= 60 ? Math.floor(s / 60) + '분 ' : ''}${s % 60}초${hints ? `, 힌트 ${hints}번` : ''}`);
  cleared.add(stageNow);
  drawTabs();
  if (STAGES.indexOf(stageNow) < STAGES.length - 1) $('hint').textContent = '다음 스테이지';
  else $('hint').disabled = true;
}
function restart() {
  for (const it of items) {
    it.foundAt = 0;
    it.pivot.visible = true;
    it.pivot.scale.setScalar(1);
    it.pivot.position.copy(it.home);
    it.pivot.rotation.y = it.rot * Math.PI / 2;
    it.li.classList.remove('done');
    it.li.lastChild.textContent = it.name;
  }
  startedAt = performance.now(); endedAt = 0; hints = 0; tour = null;
  $('hint').disabled = false; $('hint').textContent = '힌트';
  controls.enableDamping = false; controls.update(); controls.enableDamping = true;
  camera.zoom = 1; camera.updateProjectionMatrix();
  look(...stageNow.start);
  renderer.shadowMap.needsUpdate = true;
  const hard = items.filter(i => i.hard).length;
  say(hard ? `물건 ${items.length}개를 찾아보세요. 점선 ${hard}개는 꼭꼭 숨었어요` : `방을 돌려보며 숨은 물건 ${items.length}개를 찾아보세요`);
}
// 힌트: 그 물건이 가장 잘 보이는 각도로 돌리고, 그 자리로 다가간다
const HINT_ZOOM = 3;
function hint() {
  const it = items.find(i => !i.foundAt);
  if (!it || tour) return;
  hints++;
  const o = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
  const from = THREE.MathUtils.radToDeg(o.theta), turn = ((it.view[0] - from) % 360 + 540) % 360 - 180;
  tour = { t0: performance.now(), from, turn, p0: o.phi, p1: it.view[1], z0: camera.zoom, z1: HINT_ZOOM * Math.max(1, (stageNow.nx + stageNow.nz) / 368), target: controls.target.clone(), to: it.home.clone().add(room.position) };
  say(`이 화면 안에 ${it.name}${josa(it.name)} 있어요`);
}
const josa = w => (w.charCodeAt(w.length - 1) - 0xac00) % 28 ? '이' : '가';
$('hint').addEventListener('click', () => endedAt ? openStage(STAGES[STAGES.indexOf(stageNow) + 1]) : hint());
$('again').addEventListener('click', restart);

const cleared = new Set();
function drawTabs() {
  $('stages').replaceChildren(...STAGES.map((def, i) => {
    const b = document.createElement('button'), sub = document.createElement('small');
    b.type = 'button';
    sub.textContent = cleared.has(def) ? '완료' : def.level;
    b.append(`${i + 1} ${def.name}`, sub);
    if (def === stageNow) b.setAttribute('aria-current', 'true');
    b.addEventListener('click', () => { if (def !== stageNow) openStage(def); });
    return b;
  }));
}
function openStage(def) {
  say('문을 여는 중');
  const go = () => { loadStage(def); drawTabs(); };
  loaded.has(def) ? go() : setTimeout(go, 60);                  // 안내 글자가 먼저 보이도록 잠깐 뒤에 만든다
}

// 찾을 목록의 그림: 물건을 따로 한 번씩 그려서 만든다
function makeIcons(list) {
  const s = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 200), size = 128;
  s.add(new THREE.HemisphereLight('#ffffff', '#9a8f88', 2.4));
  const l = new THREE.DirectionalLight('#ffffff', 2); l.position.set(-1, 2, 2); s.add(l);
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  r.setSize(size, size);
  const m = voxelMaterial();
  for (const it of list) {
    const { nx, ny, nz } = it.grid, copy = new THREE.Mesh(it.mesh.geometry, m), h = Math.max(nx, ny, nz) * 0.68;
    copy.position.set(-nx / 2, -ny / 2, -nz / 2);
    s.add(copy);
    Object.assign(cam, { left: -h, right: h, top: h, bottom: -h }); cam.updateProjectionMatrix();
    cam.position.set(28, 26, 60); cam.lookAt(0, 0, 0);
    r.render(s, cam);
    s.remove(copy);
    const img = new Image(); img.src = r.domElement.toDataURL(); img.alt = '';
    it.li = document.createElement('li');
    if (it.hard) { it.li.className = 'hard'; it.li.title = '꼭꼭 숨은 물건'; }
    it.li.append(img, document.createElement('span'));
  }
  m.dispose(); r.dispose(); r.forceContextLoss();
}

// 돌리기와 누르기 구분: 거의 안 움직이고 짧게, 손가락 하나일 때만 "누르기"
const fingers = new Set();
let press = null;
const spot = e => { const b = el.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
el.addEventListener('pointerdown', e => {
  fingers.add(e.pointerId);
  tour = null;
  press = fingers.size === 1 && e.button === 0 ? { x: e.clientX, y: e.clientY, t: performance.now() } : null;
  // 확대해서 보던 물건을 중심으로 돌도록, 회전 중심을 화면 가운데에 보이는 것으로 옮긴다
  if (fingers.size === 1 && room && camera.zoom > 1.3) {
    const hit = firstHit(vw / 2, vh / 2);
    if (hit) { shift.subVectors(hit.point, controls.target); controls.target.add(shift); camera.position.add(shift); }
  }
}, true);
el.addEventListener('pointermove', e => { if (press && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 8) press = null; });
el.addEventListener('pointercancel', e => { fingers.delete(e.pointerId); press = null; });
el.addEventListener('wheel', () => { tour = null; }, { passive: true, capture: true });
el.addEventListener('pointerup', e => {
  fingers.delete(e.pointerId);
  const p = press; press = null;
  if (!p || !room || endedAt || performance.now() - p.t > 500) return;
  const it = itemAt(...spot(e), e.pointerType === 'touch' ? 9 : 4);
  if (it) return found(it);
  const ring = document.createElement('i');
  ring.className = 'miss';
  ring.style.left = e.clientX + 'px'; ring.style.top = e.clientY + 'px';
  ring.addEventListener('animationend', () => ring.remove());
  document.body.append(ring);
});

/* ---------- 매 화면 ---------- */
function frame(now) {
  if (!room) return;
  if (tour) {
    const t = calm ? 1 : Math.min((now - tour.t0) / 1100, 1), e = t * t * (3 - 2 * t);
    camera.zoom = tour.z0 + (tour.z1 - tour.z0) * e; camera.updateProjectionMatrix();
    look(tour.from + tour.turn * e, tour.p0 + (tour.p1 - tour.p0) * e, lim.copy(tour.target).lerp(tour.to, e).clone());
    if (t >= 1) tour = null;
  } else keepInside();
  controls.update();
  updateWalls(calm ? 1 : 0.18);
  for (const it of items) if (it.foundAt && it.pivot.visible) { // 찾으면 톡 튀어 올라 돌다가 사라진다
    const t = Math.min((now - it.foundAt) / 1200, 1);
    it.pivot.position.y = it.home.y + (calm ? 0 : 16 * Math.sin(Math.min(t * 1.3, 1) * Math.PI / 2));
    it.pivot.rotation.y = it.rot * Math.PI / 2 + (calm ? 0 : t * Math.PI * 3);
    it.pivot.scale.setScalar(1 + 0.6 * Math.min(t * 3, 1) - 1.6 * Math.max(0, (t - .75) * 4));
    if (t >= 1) { it.pivot.visible = false; renderer.shadowMap.needsUpdate = true; }
  }
  hemi.intensity = stageNow.light.amount + (endedAt ? Math.min((now - endedAt) / 900, 1) * 0.7 : 0);
  renderer.render(scene, camera);
}
renderer.setAnimationLoop(frame);
resize();
openStage(STAGES[Math.min(Math.max(parseInt(location.hash.slice(1)) || 1, 1), STAGES.length) - 1]);   // 주소 끝 #2 처럼 바로 열 수도 있다

/* ---------- 점검용 (주소 끝에 ?test) ---------- */
if (new URLSearchParams(location.search).has('test')) {
  const W = 1360, H = 1020;                                     // 1칸이 5점으로 보이는 크기
  // 각도마다 물건이 "가리는 것 없을 때의 몇 %"로 보이는지 잰다
  function survey(azs, polars) {
    const rt = new THREE.WebGLRenderTarget(W, H), buf = new Uint8Array(W * H * 4), bg = scene.background;
    const cam = [camera.position.clone(), controls.target.clone(), camera.zoom, camera.left, camera.right, camera.top, camera.bottom], opens = walls.map(w => w.open);
    Object.assign(camera, { left: -136, right: 136, top: 102, bottom: -102, zoom: 1 }); camera.updateProjectionMatrix();
    const black = new THREE.MeshBasicMaterial({ color: 0 }), all = [];
    room.traverse(o => { if (o.isMesh) { all.push(o); o.material = black; } });
    items.forEach((it, i) => { it.mesh.material = new THREE.MeshBasicMaterial(); it.mesh.material.color.setRGB((i + 1) / 20, 0, 0, THREE.LinearSRGBColorSpace); });
    scene.background = new THREE.Color(0);
    const count = () => {
      renderer.setRenderTarget(rt); renderer.render(scene, camera); renderer.readRenderTargetPixels(rt, 0, 0, W, H, buf); renderer.setRenderTarget(null);
      const n = items.map(() => 0);
      for (let i = 0; i < buf.length; i += 4) if (buf[i]) n[Math.round(buf[i] / 255 * 20) - 1]++;
      return n;
    };
    const out = [];
    for (const p of polars) for (const a of azs) {
      look(a, p); updateWalls(1);
      const seen = count(), vis = all.map(o => o.visible);
      all.forEach(o => { o.visible = items.some(i => i.mesh === o); });
      const full = items.map((it, i) => { items.forEach((x, j) => { x.mesh.visible = i === j; }); return i; }).map(i => { items.forEach((x, j) => { x.mesh.visible = i === j; }); return count()[i]; });
      all.forEach((o, i) => { o.visible = vis[i]; });
      out.push({ a, p, pct: seen.map((s, i) => Math.round(s / full[i] * 100)), px: seen });
    }
    all.forEach(o => { o.material = mat; });
    scene.background = bg;
    walls.forEach((w, i) => { w.open = opens[i]; });
    [camera.zoom, camera.left, camera.right, camera.top, camera.bottom] = cam.slice(2);
    camera.position.copy(cam[0]); controls.target.copy(cam[1]); camera.lookAt(cam[1]); camera.updateProjectionMatrix();
    rt.dispose();
    return out;
  }
  window.T = { survey, look, get items() { return items; }, openStage: i => openStage(STAGES[i - 1]), camera, controls, renderer, itemAt,
    report(step = 15, polars = [0.8, 1.0, 1.2, 1.38]) {
      const azs = []; for (let a = -180; a < 180; a += step) azs.push(a);
      const r = survey(azs, polars), s = survey([stageNow.start[0]], [stageNow.start[1]])[0];
      return items.map((it, i) => {
        const good = r.filter(v => v.pct[i] >= 30), best = r.reduce((x, v) => v.pct[i] > x.pct[i] ? v : x);
        return `${it.name}: 첫화면 ${s.pct[i]}% | 보이는 각도 ${Math.round(good.length / r.length * 100)}% | 최고 ${best.pct[i]}% @${best.a},${best.p} | ${[...new Set(good.map(v => v.a))].join(' ')}`;
      }).join('\n');
    } };
}
