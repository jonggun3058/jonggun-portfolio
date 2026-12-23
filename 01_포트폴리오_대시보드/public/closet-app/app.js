// My Wardrobe — 화면 흐름
// Closet(3D 레일) / Outfit(준비 중)  +  Add: Type → Camera → Cut-out → Details → Save
import { createCloset } from './closet3d.js';
import { cutout, cropCover, fitCanvas } from './cutout.js';

const $ = id => document.getElementById(id);
const API = window.CLOSET_API;
const GUIDES = window.GUIDES;
const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'FREE'];
const TABS = ['All', 'Tops', 'Bottoms', 'Outerwear'];
const label = cat => GUIDES[cat]?.label || cat;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
// 이름이 없으면 "Stussy Outerwear"처럼 자동으로
const displayName = it => it.name || [it.brand, label(it.category)].filter(Boolean).join(' ');

// 옷장이 비었을 때 보여줄 샘플
const SAMPLES = [
  { category: '긴팔', name: 'Sample sweater', color: '#ece4d6', sample: true },
  { category: '반팔', name: 'Sample tee', color: '#f4f4f2', sample: true },
  { category: '아우터', name: 'Sample jacket', color: '#9fb3c8', sample: true },
  { category: '긴바지', name: 'Sample pants', color: '#6b7280', sample: true },
  { category: '반바지', name: 'Sample shorts', color: '#c9d6c0', sample: true },
];

const state = { all: [], view: [], tab: 'All', query: '', type: '', size: '', stream: null, cutout: '', current: null };

// ---------- 화면 전환 ----------
const STEPS = { stepHome: 'My Wardrobe', stepOutfit: 'Outfit', stepType: 'Add item', stepCamera: 'Photo', stepResult: 'Cut-out', stepInfo: 'Details' };
function show(step) {
  Object.keys(STEPS).forEach(s => $(s).classList.toggle('hidden', s !== step));
  const main = step === 'stepHome' || step === 'stepOutfit';
  $('title').textContent = STEPS[step];
  $('btnBack').classList.toggle('hidden', main);
  $('btnAdd').classList.toggle('hidden', !main);
  $('btnSearch').style.visibility = step === 'stepHome' ? 'visible' : 'hidden';
  $('tabs').classList.toggle('hidden', step !== 'stepHome');
  $('btnAddWide').classList.toggle('hidden', !main);
  $('bottomNav').classList.toggle('hidden', !main);
  document.querySelectorAll('#bottomNav button').forEach(b => b.classList.toggle('on', b.dataset.tab === step));
  if (step !== 'stepCamera') stopCamera();
  window.scrollTo(0, 0);
}
document.querySelectorAll('#bottomNav button').forEach(b => b.onclick = () => show(b.dataset.tab));
$('btnBack').onclick = () => show('stepHome');
$('btnAdd').onclick = $('btnAddWide').onclick = () => show('stepType');

// ---------- Closet ----------
const closet = createCloset($('stage3d'), { onSelect: openSheet, onChange: updateCaption });

function updateCaption(i, item) {
  const n = state.view.length;
  $('itemName').textContent = item ? displayName(item) : '\u00a0';
  $('itemCount').textContent = item && !item.sample ? `${pad(i + 1)} / ${pad(n)}` : item ? 'Sample' : '\u00a0';
  $('btnPrev').disabled = i <= 0;
  $('btnNext').disabled = i >= closet.count - 1;
}

// 곡선 슬라이더: 손잡이를 곡선 위(2차 베지어)에 놓는다
const P0 = [14, 10], P1 = [150, 52], P2 = [286, 10];
const bez = (t, k) => (1 - t) ** 2 * P0[k] + 2 * (1 - t) * t * P1[k] + t ** 2 * P2[k];
(function syncHandle() {
  const t = closet.progress;
  const x = bez(t, 0), y = bez(t, 1);
  const dx = 2 * (1 - t) * (P1[0] - P0[0]) + 2 * t * (P2[0] - P1[0]);
  const dy = 2 * (1 - t) * (P1[1] - P0[1]) + 2 * t * (P2[1] - P1[1]);
  $('handle').setAttribute('transform', `translate(${x} ${y}) rotate(${Math.atan2(dy, dx) * 180 / Math.PI})`);
  requestAnimationFrame(syncHandle);
})();
function arcPointer(e) {
  const r = $('arc').getBoundingClientRect();
  const x = ((e.clientX - r.left) / r.width) * 300;
  closet.setProgress(Math.max(0, Math.min(1, (x - P0[0]) / (P2[0] - P0[0]))));
}
$('arc').addEventListener('pointerdown', e => { $('arc').setPointerCapture(e.pointerId); arcPointer(e); });
$('arc').addEventListener('pointermove', e => { if (e.buttons) arcPointer(e); });
$('btnPrev').onclick = () => closet.prev();
$('btnNext').onclick = () => closet.next();

// 분류 탭 + 검색
$('tabs').innerHTML = TABS.map(t => `<button data-tab="${t}" class="${t === 'All' ? 'on' : ''}">${t}</button>`).join('');
$('tabs').querySelectorAll('button').forEach(b => b.onclick = () => {
  state.tab = b.dataset.tab;
  $('tabs').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
  applyView();
});
$('btnSearch').onclick = () => {
  const hidden = $('searchBar').classList.toggle('hidden');
  if (!hidden) $('searchInput').focus();
  else { $('searchInput').value = ''; state.query = ''; applyView(); }
};
$('searchInput').oninput = () => { state.query = $('searchInput').value.trim().toLowerCase(); applyView(); };

function applyView(keepIndex = false) {
  const base = state.all.length ? state.all : SAMPLES;
  state.view = base.filter(it =>
    (state.tab === 'All' || GUIDES[it.category]?.group === state.tab) &&
    (!state.query || [it.name, it.brand, label(it.category), it.size].join(' ').toLowerCase().includes(state.query)));
  closet.setItems(state.view, keepIndex);
  $('empty').classList.toggle('hidden', state.view.length > 0);
  $('empty').textContent = state.query ? 'No matches.' : `No ${state.tab.toLowerCase()} yet.`;
  if (!state.view.length) updateCaption(-1, null);
}

async function loadCloset(keepIndex = false) {
  try {
    const out = await (await fetch(API)).json();
    if (!out.ok) throw new Error(out.error);
    state.all = out.items.slice().reverse(); // 최근에 넣은 옷이 앞쪽
  } catch (err) {
    console.error(err);
    state.all = [];
    $('itemCount').textContent = "Couldn't load your closet";
  }
  applyView(keepIndex);
}

// ---------- 상세 시트 ----------
function openSheet(item) {
  state.current = item;
  $('sheetBody').innerHTML = `
    <h3>${esc(displayName(item))}</h3>
    <dl>
      <dt>Type</dt><dd>${esc(label(item.category))}</dd>
      ${item.size ? `<dt>Size</dt><dd>${esc(item.size)}</dd>` : ''}
      ${item.brand ? `<dt>Brand</dt><dd>${esc(item.brand)}</dd>` : ''}
      ${item.createdAt ? `<dt>Added</dt><dd>${esc(new Date(item.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }))}</dd>` : ''}
    </dl>`;
  const del = $('sheetDelete');
  del.classList.toggle('hidden', !!item.sample);
  del.disabled = false; del.dataset.armed = ''; del.textContent = 'Delete';
  $('sheet').classList.remove('hidden');
}
$('sheetClose').onclick = () => $('sheet').classList.add('hidden');
$('sheet').onclick = e => { if (e.target === $('sheet')) $('sheet').classList.add('hidden'); };
$('sheetDelete').onclick = async () => {
  const del = $('sheetDelete');
  if (del.dataset.armed !== '1') { del.dataset.armed = '1'; del.textContent = 'Tap again to delete'; return; }
  del.disabled = true; del.textContent = 'Deleting…';
  try {
    const out = await (await fetch(API, {
      method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'delete', id: state.current.id })
    })).json();
    if (!out.ok) throw new Error(out.error);
    $('sheet').classList.add('hidden');
    loadCloset(true);
  } catch (err) { del.disabled = false; del.textContent = 'Failed — try again'; }
};

// ---------- Add: 종류 ----------
const guideSvg = type => GUIDES[type].paths.map(d => `<path d="${d}"/>`).join('');
$('types').innerHTML = Object.keys(GUIDES).map(t => `
  <button data-type="${t}">
    <svg viewBox="0 0 300 400"><g fill="none" stroke="#1c1c1e" stroke-width="9" stroke-linejoin="round">${guideSvg(t)}</g></svg>${label(t)}
  </button>`).join('');
$('types').querySelectorAll('button').forEach(b => b.onclick = () => startCamera(b.dataset.type));

// ---------- Add: 카메라 ----------
async function startCamera(type) {
  state.type = type;
  $('guide').innerHTML = guideSvg(type);
  $('hint').textContent = GUIDES[type].hint;
  show('stepCamera');
  $('title').textContent = label(type);
  try {
    state.stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1440 } }, audio: false
    });
    $('video').srcObject = state.stream;
    $('btnShoot').disabled = false;
  } catch (err) {
    $('btnShoot').disabled = true;
    $('hint').textContent = `Camera unavailable (${err.name}). Allow camera access or choose from your library.`;
  }
}
function stopCamera() {
  state.stream?.getTracks().forEach(t => t.stop());
  state.stream = null;
}
$('btnShoot').onclick = () => {
  const v = $('video');
  if (!v.videoWidth) return;
  const c = cropCover(v, v.videoWidth, v.videoHeight);
  stopCamera();
  processImage(c, false);
};
$('file').onchange = e => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  const img = new Image();
  img.onload = () => { stopCamera(); processImage(fitCanvas(img), true); };
  img.src = URL.createObjectURL(f);
};

// ---------- Add: 배경 제거 ----------
async function processImage(canvas, trim) {
  show('stepResult');
  state.cutout = '';
  $('btnUse').disabled = true;
  $('resultImg').src = canvas.toDataURL('image/jpeg', 0.8);
  $('bar').style.width = '0';
  $('status').textContent = 'Preparing… (first time downloads the model)';
  try {
    state.cutout = await cutout(canvas, {
      trim,
      onProgress: pct => { $('bar').style.width = Math.round(pct) + '%'; $('status').textContent = `Downloading model… ${Math.round(pct)}%`; },
      onStage: s => { $('status').textContent = s === 'model' ? 'Removing background…' : 'Cleaning up edges…'; }
    });
    $('resultImg').src = state.cutout;
    $('bar').style.width = '100%';
    $('status').textContent = 'Check the cut-out looks right.';
    $('btnUse').disabled = false;
  } catch (err) {
    console.error(err);
    $('status').textContent = "Couldn't remove the background: " + (err?.message || String(err));
  }
}
$('btnRetake').onclick = () => startCamera(state.type || '반팔');
$('btnUse').onclick = openInfo;

// ---------- Add: 정보 + 저장 ----------
function chips(el, items, selected, onPick, text = v => v) {
  el.innerHTML = items.map(v => `<button type="button" data-v="${v}" class="${v === selected ? 'on' : ''}">${text(v)}</button>`).join('');
  el.querySelectorAll('button').forEach(b => b.onclick = () => {
    onPick(b.dataset.v);
    el.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
  });
}
function openInfo() {
  state.size = '';
  if (!state.type) state.type = '반팔';
  ['name', 'sizeEtc', 'brand'].forEach(id => $(id).value = '');
  $('msg').textContent = '';
  $('infoThumb').src = state.cutout;
  chips($('infoType'), Object.keys(GUIDES), state.type, v => state.type = v, label);
  chips($('sizes'), SIZES, '', v => { state.size = v; $('sizeEtc').value = ''; });
  show('stepInfo');
}
$('sizeEtc').oninput = () => {
  state.size = $('sizeEtc').value.trim();
  $('sizes').querySelectorAll('button').forEach(b => b.classList.remove('on'));
};
$('btnSave').onclick = async () => {
  if (!state.size) { $('msg').textContent = 'Pick a size.'; return; }
  $('btnSave').disabled = true;
  $('msg').textContent = 'Saving…';
  try {
    const out = await (await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' }, // CORS 사전 확인 없이 보내기
      body: JSON.stringify({
        name: $('name').value.trim(), category: state.type, size: state.size,
        brand: $('brand').value.trim(), image: state.cutout
      })
    })).json();
    if (!out.ok) throw new Error(out.error);
    $('msg').textContent = 'Saved!';
    state.tab = 'All'; state.query = '';
    $('tabs').querySelectorAll('button').forEach(x => x.classList.toggle('on', x.dataset.tab === 'All'));
    setTimeout(() => { show('stepHome'); loadCloset(); }, 500);
  } catch (err) {
    $('msg').textContent = "Couldn't save: " + err.message;
  } finally {
    $('btnSave').disabled = false;
  }
};

// ---------- 시작 ----------
show('stepHome');
loadCloset();
