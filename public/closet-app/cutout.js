// 누끼(배경 제거) — RMBG-1.4 (BRIA) + 다듬기
// compare.html 비교 결과: @imgly보다 저대비 사진(회색 옷/회색 바닥)에서 정확하고, 캐시 후 약 3초.
export const OUT_W = 600, OUT_H = 800; // 저장 이미지 (3:4, 모든 옷이 같은 틀)

const TF_URL = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3';
const RMBG_ID = 'briaai/RMBG-1.4';
let rmbg = null;

// 화면에 보이는 3:4 영역(object-fit: cover)을 그대로 잘라 600x800 캔버스로
export function cropCover(source, sw, sh) {
  const c = document.createElement('canvas');
  c.width = OUT_W; c.height = OUT_H;
  const t = OUT_W / OUT_H;
  let cw = sw, ch = sh;
  if (sw / sh > t) cw = sh * t; else ch = sw / t;
  c.getContext('2d').drawImage(source, (sw - cw) / 2, (sh - ch) / 2, cw, ch, 0, 0, OUT_W, OUT_H);
  return c;
}

// 긴 변을 max로 줄인 캔버스 (사진첩 사진용: 자르지 않음)
export function fitCanvas(img, max = 1200) {
  const r = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement('canvas');
  c.width = Math.round(img.naturalWidth * r); c.height = Math.round(img.naturalHeight * r);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return c;
}

async function loadModel(onProgress) {
  if (rmbg) return rmbg;
  const tf = await import(TF_URL);
  const progress_callback = p => { if (p.status === 'progress' && p.progress != null) onProgress?.(p.progress); };
  const model = await tf.AutoModel.from_pretrained(RMBG_ID, {
    config: { model_type: 'custom' }, dtype: 'fp32',
    device: navigator.gpu ? 'webgpu' : 'wasm', progress_callback
  });
  const processor = await tf.AutoProcessor.from_pretrained(RMBG_ID, {
    config: {
      do_normalize: true, do_pad: false, do_rescale: true, do_resize: true,
      image_mean: [0.5, 0.5, 0.5], image_std: [1, 1, 1], resample: 2,
      rescale_factor: 0.00392156862745098, feature_extractor_type: 'ImageFeatureExtractor',
      size: { width: 1024, height: 1024 }
    }
  });
  return (rmbg = { tf, model, processor });
}

// 모델 실행 → 원본 사진에 모델 마스크를 알파로 붙인 캔버스
async function runModel(canvas, onProgress) {
  const { tf, model, processor } = await loadModel(onProgress);
  const image = await tf.RawImage.fromCanvas(canvas);
  const { pixel_values } = await processor(image);
  const { output } = await model({ input: pixel_values });
  const mask = await tf.RawImage.fromTensor(output[0].mul(255).to('uint8')).resize(canvas.width, canvas.height);
  return mask.data; // 0~255, 한 픽셀당 1칸
}

// 배경 제거 + 다듬기 → 투명 WebP(또는 PNG) data URL
// 1) AI가 반쯤 지운 부분(배경과 옷 색이 비슷할 때)을 확실하게 채우고
// 2) 옷 안쪽 구멍(바깥 배경과 이어지지 않은 투명 영역)을 메우고
//    (소매와 몸통 사이처럼 닫힌 틈의 배경도 채워질 수 있음 → 이후 톡 찍어 고치기로 보정 예정)
// 3) trim=true면 옷 크기에 맞춰 600x800 틀에 넣는다 (사진첩 사진), false면 틀 그대로 (카메라)
export async function cutout(canvas, { trim = false, onProgress, onStage } = {}) {
  onStage?.('model');
  const mask = await runModel(canvas, onProgress);
  onStage?.('refine');
  const w = canvas.width, h = canvas.height, n = w * h;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(canvas, 0, 0);
  const img = g.getImageData(0, 0, w, h);
  const px = img.data;

  const A = new Uint8ClampedArray(n);
  for (let i = 0; i < n; i++) {
    const a = mask[i];
    A[i] = a < 25 ? 0 : a > 90 ? 255 : Math.round(((a - 25) / 65) * 255);
  }
  const out = new Uint8Array(n), stack = [];
  const push = i => { if (!out[i] && A[i] < 128) { out[i] = 1; stack.push(i); } };
  for (let x = 0; x < w; x++) { push(x); push((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
  while (stack.length) {
    const i = stack.pop(), x = i % w;
    if (x > 0) push(i - 1);
    if (x < w - 1) push(i + 1);
    if (i >= w) push(i - w);
    if (i < n - w) push(i + w);
  }
  let minX = w, minY = h, maxX = -1, maxY = -1;
  for (let i = 0; i < n; i++) {
    const a = out[i] ? A[i] : 255;
    px[i * 4 + 3] = a;
    if (a > 128) {
      const x = i % w, y = (i / w) | 0;
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
    }
  }
  g.putImageData(img, 0, 0);

  const o = document.createElement('canvas'); o.width = OUT_W; o.height = OUT_H;
  const og = o.getContext('2d');
  if (trim && maxX > minX && maxY > minY) {
    const bw = maxX - minX + 1, bh = maxY - minY + 1;
    const s = Math.min((OUT_W * 0.9) / bw, (OUT_H * 0.84) / bh);
    const dw = bw * s, dh = bh * s;
    og.drawImage(c, minX, minY, bw, bh, (OUT_W - dw) / 2, OUT_H * 0.1, dw, dh); // 위(어깨선) 맞춤, 가로 가운데
  } else {
    og.drawImage(c, 0, 0, OUT_W, OUT_H);
  }
  const webp = o.toDataURL('image/webp', 0.85);
  return webp.startsWith('data:image/webp') ? webp : o.toDataURL('image/png');
}
