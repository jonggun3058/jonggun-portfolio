// 3D Wardrobe — 밝은 쇼룸 스타일
// 은색 금속 봉(완만한 포물선, 양옆 화면 밖까지)에 흰 옷걸이로 옷이 걸려 있고,
// 드래그·화살표·슬라이더로 넘기면 가장 가까운 옷이 정면(크게, 앞으로)에 멈춘다.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// 봉은 위에서 보면 포물선 z = -K·x² (가운데가 가장 앞, 양옆으로 갈수록 뒤로 휘며 화면 밖까지 이어짐)
const K_BASE = 0.05;                             // 휘는 정도
const SPACING = 1.22;                        // 옷 사이 간격 (옷 폭 1.5보다 좁아 살짝 겹침)
const MAX_X = 11, FADE_X = 8.5;              // 이 거리 밖은 숨김 / 여기부터 서서히 흐려짐
let K = K_BASE;                              // 화면이 넓을수록 덜 휘게 (resize에서 조절)
const railZ = x => -K * x * x;
const CLOTH_W = 1.5, CLOTH_H = 2.0;          // 3:4
const RAIL_Y = 1.02;
const FRONT_SCALE = 0.3, FRONT_PUSH = 0.45;
const VIEW_W = 3.7;                          // 화면 가로에 최소 이만큼 보이게 (폰)
const VIEW_H = 3.4;                          // 화면 세로에 최소 이만큼 보이게 (넓은 화면)

export function createCloset(container, { onSelect, onChange } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  container.appendChild(renderer.domElement);
  const el = renderer.domElement;
  el.style.touchAction = 'pan-y';

  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  scene.fog = new THREE.Fog(0xf3f3f6, 8, 19);
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);

  // 은색 금속 봉: 포물선을 따라 양옆 멀리까지 (끝은 안개 속으로 사라짐)
  const metal = new THREE.MeshStandardMaterial({ color: 0xd9dbe0, metalness: 1, roughness: 0.22 });
  const rail = new THREE.Mesh(new THREE.BufferGeometry(), metal);
  scene.add(rail);
  function buildRail() {
    const pts = [];
    for (let x = -30; x <= 30; x += 0.5) pts.push(new THREE.Vector3(x, RAIL_Y + 0.12, railZ(x)));
    rail.geometry.dispose();
    rail.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 480, 0.055, 14);
  }
  buildRail();

  // 정면 옷 아래 부드러운 그림자
  const sc = document.createElement('canvas'); sc.width = sc.height = 128;
  const sg = sc.getContext('2d');
  const grad = sg.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, 'rgba(0,0,0,.22)'); grad.addColorStop(1, 'rgba(0,0,0,0)');
  sg.fillStyle = grad; sg.fillRect(0, 0, 128, 128);
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 0.55),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false, toneMapped: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(0, -CLOTH_H / 2 - 0.25, FRONT_PUSH);
  scene.add(shadow);

  const loader = new THREE.TextureLoader();
  loader.setCrossOrigin('anonymous');
  const hangerMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45, metalness: 0 });

  let items = [], nodes = [];
  let pos = 0, target = 0, lastIndex = -1;

  // 흰 플라스틱 옷걸이 + 은색 고리 (옷 뒤에 넣어 목 부분으로만 보이게)
  function makeHanger() {
    const g = new THREE.Group();
    const SH = CLOTH_H / 2 - CLOTH_H * 0.15; // 윤곽선 가이드 기준 어깨선
    const hook = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, SH + 0.2, -0.04),
      new THREE.Vector3(0, RAIL_Y - 0.02, -0.04),
      new THREE.Vector3(0.09, RAIL_Y + 0.1, -0.04),
      new THREE.Vector3(0.0, RAIL_Y + 0.2, -0.04),
      new THREE.Vector3(-0.07, RAIL_Y + 0.12, -0.04),
    ]), 24, 0.018, 8), metal);
    g.add(hook);
    const top = new THREE.Vector3(0, SH + 0.2, -0.05);
    const left = new THREE.Vector3(-CLOTH_W * 0.32, SH - 0.08, -0.05);
    const right = new THREE.Vector3(CLOTH_W * 0.32, SH - 0.08, -0.05);
    [[top, left], [top, right], [left, right]].forEach(([a, b]) => {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, a.distanceTo(b), 10), hangerMat);
      bar.position.copy(a).add(b).multiplyScalar(0.5);
      bar.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
      g.add(bar);
    });
    return g;
  }

  function placeholder(item) {
    const c = document.createElement('canvas'); c.width = 300; c.height = 400;
    const g = c.getContext('2d');
    g.fillStyle = item.color || '#d6d3cd'; g.strokeStyle = 'rgba(0,0,0,.08)'; g.lineWidth = 3;
    (window.GUIDES?.[item.category]?.paths || []).forEach(d => { const p = new Path2D(d); g.fill(p); g.stroke(p); });
    return c;
  }

  function clear() {
    nodes.forEach(n => {
      scene.remove(n.group);
      n.cloth.geometry.dispose(); n.mat.map?.dispose(); n.mat.dispose();
      n.group.children[1].traverse(o => o.geometry?.dispose());
    });
    nodes = [];
  }

  function setItems(list, keepIndex = false) {
    clear();
    items = list;
    items.forEach((item, i) => {
      const group = new THREE.Group();
      const mat = new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.02, toneMapped: false, color: 0xffffff });
      const cloth = new THREE.Mesh(new THREE.PlaneGeometry(CLOTH_W, CLOTH_H), mat);
      cloth.userData.index = i;
      group.add(cloth, makeHanger());
      scene.add(group);
      nodes.push({ group, cloth, mat });
      const setTex = tex => { tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; mat.map = tex; mat.needsUpdate = true; };
      const fallback = () => setTex(new THREE.CanvasTexture(placeholder(item)));
      if (item.imageUrl) loader.load(item.imageUrl, setTex, undefined, fallback); else fallback();
    });
    const start = keepIndex ? clampI(Math.round(target)) : 0;
    pos = target = start;
    lastIndex = -1;
    shadow.visible = items.length > 0;
    resize(true);
  }

  const clampI = i => Math.max(0, Math.min(items.length - 1, i));
  const goTo = i => { if (items.length) target = clampI(i); };

  // ---------- 조작 ----------
  let dragging = false, startX = 0, startPos = 0, lastX = 0, lastT = 0, vel = 0, moved = 0;
  el.addEventListener('pointerdown', e => {
    dragging = true; moved = 0; vel = 0;
    startX = lastX = e.clientX; lastT = performance.now(); startPos = pos;
    el.setPointerCapture(e.pointerId);
  });
  el.addEventListener('pointermove', e => {
    if (!dragging) return;
    const now = performance.now();
    vel = (e.clientX - lastX) / Math.max(1, now - lastT);
    lastX = e.clientX; lastT = now;
    moved = Math.max(moved, Math.abs(e.clientX - startX));
    const perItem = el.clientWidth * 0.22; // 손가락 이만큼 = 옷 한 벌
    let p = startPos - (e.clientX - startX) / perItem;
    const max = items.length - 1; // 끝에서는 고무줄처럼
    if (p < 0) p *= 0.35; else if (p > max) p = max + (p - max) * 0.35;
    pos = target = p;
  });
  const end = e => {
    if (!dragging) return;
    dragging = false;
    if (moved < 6) return tap(e);
    goTo(Math.round(pos - vel * 2.2));
  };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', () => { dragging = false; goTo(Math.round(pos)); });
  el.addEventListener('wheel', e => {
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(d) < 4) return;
    e.preventDefault();
    goTo(Math.round(target) + (d > 0 ? 1 : -1));
  }, { passive: false });
  const onKey = e => {
    if (e.target.closest?.('input')) return;
    if (e.key === 'ArrowLeft') goTo(Math.round(target) - 1);
    if (e.key === 'ArrowRight') goTo(Math.round(target) + 1);
  };
  window.addEventListener('keydown', onKey);

  const raycaster = new THREE.Raycaster();
  function tap(e) {
    const r = el.getBoundingClientRect();
    raycaster.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera);
    const hit = raycaster.intersectObjects(nodes.filter(n => n.group.visible).map(n => n.cloth))
      .find(h => { // 투명한 부분은 통과
        const img = h.object.material.map?.image; if (!img || !h.uv) return true;
        return alphaAt(img, h.uv) > 20;
      });
    if (!hit) return;
    const i = hit.object.userData.index;
    if (i === Math.round(pos)) onSelect?.(items[i], i); else goTo(i);
  }
  const alphaCache = new WeakMap();
  function alphaAt(img, uv) {
    let d = alphaCache.get(img);
    if (!d) {
      const c = document.createElement('canvas'); c.width = 60; c.height = 80;
      const g = c.getContext('2d', { willReadFrequently: true });
      try { g.drawImage(img, 0, 0, 60, 80); d = g.getImageData(0, 0, 60, 80).data; } catch { d = null; }
      alphaCache.set(img, d || 'none');
    }
    if (!d || d === 'none') return 255;
    const x = Math.min(59, Math.floor(uv.x * 60)), y = Math.min(79, Math.floor((1 - uv.y) * 80));
    return d[(y * 60 + x) * 4 + 3];
  }

  // ---------- 그리기 ----------
  let lastW = 0, lastH = 0;
  function resize(force = false) {
    const w = container.clientWidth, h = container.clientHeight;
    if (!w || !h) return;
    if (!force && w === lastW && h === lastH) return; // 크기 그대로면 캔버스를 지우지 않음 (깜빡임 방지)
    lastW = w; lastH = h;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const k = K_BASE * Math.pow(Math.min(1, 1.3 / camera.aspect), 0.2); // 넓을수록 조금 덜 휘되, 가운데 처짐은 남김
    if (Math.abs(k - K) > 1e-4) { K = k; buildRail(); }
    const hfov = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect);
    const vfov = THREE.MathUtils.degToRad(camera.fov);
    // 폰(세로 화면)은 가로 폭 기준, 컴퓨터(가로 화면)는 세로 높이 기준 → 넓은 화면에선 양옆 옷이 더 많이 보임
    const dist = Math.max(4.6, VIEW_W / (2 * Math.tan(hfov / 2)), VIEW_H / (2 * Math.tan(vfov / 2)));
    // 봉보다 위에서 살짝 내려다봐서 봉이 가운데로 처져 보이게
    // 넓은 화면일수록 더 위에서 내려다봐 봉이 가운데로 깊게 처져 보이게
    camera.position.set(0, RAIL_Y + 1.7 + Math.max(0, Math.min(1.4, (camera.aspect - 1) * 0.7)), dist);
    camera.lookAt(0, -0.05, 0);
    camera.updateProjectionMatrix();
    renderer.render(scene, camera); // setSize가 캔버스를 비우므로 바로 다시 그려 빈 프레임이 안 보이게
  }
  const ro = new ResizeObserver(() => resize());
  ro.observe(container);

  let raf = 0;
  (function loop() {
    raf = requestAnimationFrame(loop);
    if (!dragging) pos += (target - pos) * 0.14;
    nodes.forEach((n, i) => {
      const rel = i - pos, x = rel * SPACING;
      const vis = Math.abs(x) < MAX_X;
      n.group.visible = vis;
      if (!vis) return;
      const f = Math.max(0, 1 - Math.abs(rel)); // 정면일수록 1
      const s = 1 + f * FRONT_SCALE;
      n.group.scale.setScalar(s);
      // 커져도 고리는 봉에 붙어 있도록 위치 보정
      n.group.position.set(x, -(RAIL_Y + 0.12) * (s - 1), railZ(x) + f * FRONT_PUSH);
      n.group.rotation.y = Math.atan(2 * K * x) * 0.9; // 봉 방향을 따라 비스듬히
      n.mat.opacity = 1 - Math.max(0, Math.min(1, (Math.abs(x) - FADE_X) / (MAX_X - FADE_X)));
      n.cloth.renderOrder = 1000 - Math.round(Math.abs(rel) * 10);
      const b = 0.86 + f * 0.14;
      n.mat.color.setRGB(b, b, b);
    });
    const idx = items.length ? clampI(Math.round(pos)) : -1;
    if (idx !== lastIndex) { lastIndex = idx; onChange?.(idx, items[idx]); }
    renderer.render(scene, camera);
  })();

  return {
    setItems, goTo,
    next: () => goTo(Math.round(target) + 1),
    prev: () => goTo(Math.round(target) - 1),
    setProgress: t => { if (items.length) goTo(Math.round(t * (items.length - 1))); },
    get progress() { return items.length > 1 ? Math.max(0, Math.min(1, pos / (items.length - 1))) : 0; },
    get count() { return items.length; },
    dispose() { cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener('keydown', onKey); clear(); renderer.dispose(); el.remove(); }
  };
}
