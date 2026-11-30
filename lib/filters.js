export const FILTERS = [
  { id: 'none', name: 'ปกติ', css: 'none' },
  { id: 'vivid', name: 'สดใส', css: 'saturate(1.5) contrast(1.1)' },
  { id: 'bw', name: 'ขาวดำ', css: 'grayscale(1)' },
  { id: 'noir', name: 'นัวร์', css: 'grayscale(1) contrast(1.5) brightness(0.95)' },
  { id: 'sepia', name: 'ซีเปีย', css: 'sepia(0.85)' },
  { id: 'vintage', name: 'วินเทจ', css: 'sepia(0.45) contrast(1.1) saturate(0.8) brightness(1.05)' },
  { id: 'warm', name: 'อบอุ่น', css: 'sepia(0.25) saturate(1.4) hue-rotate(-10deg) brightness(1.05)' },
  { id: 'cool', name: 'เย็นตา', css: 'contrast(1.05) saturate(0.9) hue-rotate(-12deg) brightness(1.05)' },
  { id: 'fade', name: 'ซีดจาง', css: 'contrast(0.8) brightness(1.15) saturate(0.7)' },
  { id: 'pop', name: 'ป๊อป', css: 'saturate(2) contrast(1.3)' },
  { id: 'dream', name: 'ฝันหวาน', css: 'brightness(1.12) saturate(1.3) contrast(0.9) hue-rotate(-8deg)' },
];

/* ------------------------------------------------------------------
 * Fallback for browsers without CanvasRenderingContext2D.filter (Safari).
 * Every supported CSS filter is an affine colour transform, so the whole
 * chain is folded into one 3x3 matrix + offset and applied per pixel.
 * ------------------------------------------------------------------ */
const identity = () => ({ m: [1, 0, 0, 0, 1, 0, 0, 0, 1], o: [0, 0, 0] });

function opMatrix(name, v) {
  const s = 1 - v;
  switch (name) {
    case 'grayscale':
      return { m: [0.2126 + 0.7874 * s, 0.7152 - 0.7152 * s, 0.0722 - 0.0722 * s, 0.2126 - 0.2126 * s, 0.7152 + 0.2848 * s, 0.0722 - 0.0722 * s, 0.2126 - 0.2126 * s, 0.7152 - 0.7152 * s, 0.0722 + 0.9278 * s], o: [0, 0, 0] };
    case 'sepia':
      return { m: [0.393 + 0.607 * s, 0.769 - 0.769 * s, 0.189 - 0.189 * s, 0.349 - 0.349 * s, 0.686 + 0.314 * s, 0.168 - 0.168 * s, 0.272 - 0.272 * s, 0.534 - 0.534 * s, 0.131 + 0.869 * s], o: [0, 0, 0] };
    case 'saturate':
      return { m: [0.213 + 0.787 * v, 0.715 - 0.715 * v, 0.072 - 0.072 * v, 0.213 - 0.213 * v, 0.715 + 0.285 * v, 0.072 - 0.072 * v, 0.213 - 0.213 * v, 0.715 - 0.715 * v, 0.072 + 0.928 * v], o: [0, 0, 0] };
    case 'hue-rotate': {
      const a = (v * Math.PI) / 180;
      const c = Math.cos(a);
      const n = Math.sin(a);
      return { m: [0.213 + c * 0.787 - n * 0.213, 0.715 - c * 0.715 - n * 0.715, 0.072 - c * 0.072 + n * 0.928, 0.213 - c * 0.213 + n * 0.143, 0.715 + c * 0.285 + n * 0.14, 0.072 - c * 0.072 - n * 0.283, 0.213 - c * 0.213 - n * 0.787, 0.715 - c * 0.715 + n * 0.715, 0.072 + c * 0.928 + n * 0.072], o: [0, 0, 0] };
    }
    case 'brightness':
      return { m: [v, 0, 0, 0, v, 0, 0, 0, v], o: [0, 0, 0] };
    case 'contrast': {
      const off = 0.5 - 0.5 * v;
      return { m: [v, 0, 0, 0, v, 0, 0, 0, v], o: [off, off, off] };
    }
    default:
      return null; // blur etc. are skipped in the fallback
  }
}

/** result = b ∘ a  (apply a first, then b) */
function compose(a, b) {
  const m = new Array(9).fill(0);
  const o = [0, 0, 0];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      m[r * 3 + c] = b.m[r * 3] * a.m[c] + b.m[r * 3 + 1] * a.m[3 + c] + b.m[r * 3 + 2] * a.m[6 + c];
    }
    o[r] = b.m[r * 3] * a.o[0] + b.m[r * 3 + 1] * a.o[1] + b.m[r * 3 + 2] * a.o[2] + b.o[r];
  }
  return { m, o };
}

function parseFilter(css) {
  let acc = identity();
  for (const match of css.matchAll(/([a-z-]+)\(([^)]+)\)/g)) {
    const raw = match[2].trim();
    const v = parseFloat(raw) * (raw.endsWith('%') ? 0.01 : 1);
    const op = opMatrix(match[1], v);
    if (op) acc = compose(acc, op);
  }
  return acc;
}

export function applyFilterPixels(ctx, w, h, css) {
  const { m, o } = parseFilter(css);
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  const o0 = o[0] * 255, o1 = o[1] * 255, o2 = o[2] * 255;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], g = d[i + 1], b = d[i + 2];
    d[i] = m[0] * r + m[1] * g + m[2] * b + o0;
    d[i + 1] = m[3] * r + m[4] * g + m[5] * b + o1;
    d[i + 2] = m[6] * r + m[7] * g + m[8] * b + o2;
  }
  ctx.putImageData(img, 0, 0);
}

let filterSupport = null;
export function canvasSupportsFilter() {
  if (typeof document === 'undefined') return true;
  if (filterSupport === null) {
    const ctx = document.createElement('canvas').getContext('2d');
    filterSupport = !!ctx && typeof ctx.filter === 'string';
  }
  return filterSupport;
}

/** Returns a new canvas containing `src` with the CSS filter baked in. */
export function bakeFilter(src, css) {
  const out = document.createElement('canvas');
  out.width = src.width;
  out.height = src.height;
  const ctx = out.getContext('2d');
  if (css === 'none') {
    ctx.drawImage(src, 0, 0);
  } else if (canvasSupportsFilter()) {
    ctx.filter = css;
    ctx.drawImage(src, 0, 0);
    ctx.filter = 'none';
  } else {
    ctx.drawImage(src, 0, 0);
    applyFilterPixels(ctx, out.width, out.height, css);
  }
  return out;
}
