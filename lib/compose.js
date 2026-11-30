import { bakeFilter } from './filters';

/* All frames are drawn procedurally in code — no third-party artwork.
 *
 * Frame fields:
 *   bg           gradient colour stops (1 colour = solid)
 *   pattern      background decoration (see drawBackground)
 *   patternColor colour used by the pattern
 *   mat          border colour around each photo (null = none)
 *   radius       photo corner radius
 *   textColor    caption colour
 *   accent       date colour
 *   textFx       caption effect: 'glow' | 'outline' | 'block' | 'glitch' | undefined
 *   fxColor      colour used by textFx
 *   group        'classic' | 'genz'
 */

export const FRAMES = [
  // ---------- Ghost Masquerade Carnival ----------
  ...ghostFrames(),

  // ---------- classic ----------
  { id: 'classic', group: 'classic', name: 'คลาสสิก', bg: ['#ffffff'], pattern: 'none', patternColor: '', mat: null, radius: 6, textColor: '#222222', accent: '#ff4d6d' },
  { id: 'candy', group: 'classic', name: 'แคนดี้', bg: ['#ffd6e8', '#cde8ff'], pattern: 'hearts', patternColor: 'rgba(255,255,255,0.8)', mat: '#ffffff', radius: 14, textColor: '#d6336c', accent: '#7048e8' },
  { id: 'night', group: 'classic', name: 'ราตรี', bg: ['#141a3c', '#3b2a6e'], pattern: 'stars', patternColor: 'rgba(255,255,255,0.85)', mat: '#f8f0ff', radius: 10, textColor: '#ffffff', accent: '#ffd43b' },
  { id: 'film', group: 'classic', name: 'ฟิล์ม', bg: ['#151515'], pattern: 'film', patternColor: '#f2f2f2', mat: null, radius: 3, textColor: '#f2f2f2', accent: '#ff922b' },
  { id: 'lemon', group: 'classic', name: 'เลมอน', bg: ['#ffe066'], pattern: 'dots', patternColor: 'rgba(255,255,255,0.7)', mat: '#ffffff', radius: 12, textColor: '#7a4b00', accent: '#e8590c' },
  { id: 'mint', group: 'classic', name: 'มินต์', bg: ['#b2f2e5'], pattern: 'stripes', patternColor: 'rgba(255,255,255,0.55)', mat: '#ffffff', radius: 12, textColor: '#087f5b', accent: '#e64980' },
  { id: 'sunset', group: 'classic', name: 'ซันเซ็ต', bg: ['#ffb36b', '#ff6b9a', '#845ef7'], pattern: 'none', patternColor: '', mat: 'rgba(255,255,255,0.92)', radius: 16, textColor: '#ffffff', accent: '#fff3bf', textFx: 'glow', fxColor: 'rgba(0,0,0,0.35)' },
  { id: 'party', group: 'classic', name: 'ปาร์ตี้', bg: ['#ffffff'], pattern: 'confetti', patternColor: '', mat: '#222222', radius: 8, textColor: '#222222', accent: '#7048e8' },
  { id: 'checker', group: 'classic', name: 'หมากรุก', bg: ['#fdf6ec'], pattern: 'checker', patternColor: 'rgba(255,120,80,0.18)', mat: '#ffffff', radius: 8, textColor: '#c2410c', accent: '#1c7ed6' },

  // ---------- Gen Z ----------
  { id: 'holo', group: 'genz', name: 'โฮโลแกรม', bg: ['#c3f0ff', '#f9c6ff', '#fff3b0', '#b8ffd9'], pattern: 'sparkles', patternColor: 'rgba(255,255,255,0.95)', mat: '#ffffff', radius: 18, textColor: '#ffffff', accent: '#9b5de5', textFx: 'outline', fxColor: '#9b5de5' },
  { id: 'vapor', group: 'genz', name: 'เวเปอร์เวฟ', bg: ['#1a0533', '#5b1a8a', '#d53a9d'], pattern: 'grid', patternColor: 'rgba(0,240,255,0.55)', mat: '#00f0ff', radius: 4, textColor: '#ffffff', accent: '#ff71ce', textFx: 'glow', fxColor: '#ff71ce' },
  { id: 'smiley', group: 'genz', name: 'สไมล์ลี่', bg: ['#c6ff00'], pattern: 'smileys', patternColor: '#ffe600', mat: '#111111', radius: 20, textColor: '#111111', accent: '#ff3ea5', textFx: 'block', fxColor: '#ff3ea5' },
  { id: 'butterfly', group: 'genz', name: 'ผีเสื้อ Y2K', bg: ['#ffc8f0', '#d6c8ff', '#c8f0ff'], pattern: 'butterflies', patternColor: 'rgba(255,255,255,0.85)', mat: '#ffffff', radius: 22, textColor: '#ff3ea5', accent: '#7b5cff', textFx: 'outline', fxColor: '#ffffff' },
  { id: 'pastelcheck', group: 'genz', name: 'เช็คพาสเทล', bg: ['#e7f7d4'], pattern: 'checkerBig', patternColor: '#d9c8ff', mat: '#ffffff', radius: 16, textColor: '#5b3fd1', accent: '#ff5fa2', textFx: 'block', fxColor: '#ffffff' },
  { id: 'glitch', group: 'genz', name: 'กลิตช์', bg: ['#0a0a0a'], pattern: 'glitch', patternColor: '', mat: '#f2f2f2', radius: 0, textColor: '#ffffff', accent: '#00e5ff', textFx: 'glitch' },
  { id: 'daisy', group: 'genz', name: 'เดซี่เรโทร', bg: ['#ff9f1c', '#ff6f3c'], pattern: 'daisies', patternColor: '#fff7e6', mat: '#fff7e6', radius: 26, textColor: '#ffffff', accent: '#5c1f00', textFx: 'block', fxColor: '#7a2e00' },
  { id: 'neon', group: 'genz', name: 'นีออน', bg: ['#0d0221', '#1b0a3c'], pattern: 'neon', patternColor: '', mat: '#ff2a6d', radius: 12, textColor: '#ffffff', accent: '#05d9e8', textFx: 'glow', fxColor: '#ff2a6d' },
  { id: 'beige', group: 'genz', name: 'มินิมอลเบจ', bg: ['#efe6dd', '#e4d5c7'], pattern: 'grain', patternColor: '', mat: '#fffaf4', radius: 2, textColor: '#8a6f5c', accent: '#6f5442' },
  { id: 'chrome', group: 'genz', name: 'โครมหัวใจ', bg: ['#f5f5f5', '#cfcfcf', '#ffffff', '#b0b0b0'], pattern: 'chromehearts', patternColor: '', mat: '#111111', radius: 14, textColor: '#111111', accent: '#555555', textFx: 'outline', fxColor: '#ffffff' },

  // ---------- Company (Seagate-style corporate) ----------
  // The green below is an approximation — replace with the official hex from your brand guidelines.
  // `logo: true` draws /public/brand/logo.png next to the caption when that file exists.
  ...corporateFrames('#6EBE49'),
];

function ghostFrames() {
  const GOLD = '#e8b84a';
  const base = { group: 'ghost', suggestCaption: 'GHOST CARNIVAL', overlay: 'ghosts' };
  return [
    { ...base, id: 'gh-lights', name: 'ไฟงานรื่นเริง', bg: ['#1c0b33', '#3b1259', '#5a1a5e'], pattern: 'stringlights', patternColor: '#ffcf6b', mat: GOLD, radius: 10, textColor: '#fff3d1', accent: GOLD, textFx: 'glow', fxColor: '#ffb340' },
    { ...base, id: 'gh-circus', name: 'กระโจมละครสัตว์', bg: ['#3a0f4f'], pattern: 'circus', patternColors: ['#5b1a7a', '#8b1e3f'], patternColor: GOLD, mat: GOLD, radius: 8, textColor: '#ffe29a', accent: '#ffffff', textFx: 'block', fxColor: '#5b0f2e' },
    { ...base, id: 'gh-moon', name: 'คืนผีพระจันทร์', bg: ['#120826', '#2d1452', '#4b1d6b'], pattern: 'moonghosts', patternColor: 'rgba(255,255,255,0.9)', mat: '#efe4ff', radius: 16, textColor: '#ffffff', accent: '#ffd36e', textFx: 'glow', fxColor: '#b98cff' },
    { ...base, id: 'gh-masq', name: 'หน้ากากราตรี', bg: ['#2a0a2e'], pattern: 'harlequin', patternColors: ['#4a1460', '#6b1238'], patternColor: 'rgba(232,184,74,0.55)', mat: GOLD, radius: 4, textColor: GOLD, accent: '#f3d9ff', textFx: 'outline', fxColor: '#2a0a2e' },
    { ...base, id: 'gh-music', name: 'ปาร์ตี้ดนตรี', bg: ['#2b0f45', '#6a1f6e', '#a8326b'], pattern: 'musicnotes', patternColor: '#ffd36e', mat: '#fff3d1', radius: 18, textColor: '#ffffff', accent: '#ffe29a', textFx: 'glow', fxColor: '#ff6fb1' },
  ];
}

function corporateFrames(G) {
  // no suggested caption: the fixed TAGLINE already says SEAGATE RISE TOGETHER
  const base = { group: 'company', logo: true };
  return [
    { ...base, id: 'sg-green', name: 'Seagate Green', bg: ['#ffffff'], pattern: 'corpbars', patternColor: G, mat: null, radius: 8, textColor: '#1b1f23', accent: G },
    { ...base, id: 'sg-data', name: 'ดาต้าสตรีม', bg: ['#0f1412', '#1b2420'], pattern: 'binary', patternColor: 'rgba(110,190,73,0.5)', mat: G, radius: 6, textColor: '#ffffff', accent: G, textFx: 'glow', fxColor: G },
    { ...base, id: 'sg-circuit', name: 'แผงวงจร', bg: ['#0b2b1a', '#124d2c'], pattern: 'circuit', patternColor: 'rgba(150,225,110,0.6)', mat: '#ffffff', radius: 4, textColor: '#ffffff', accent: '#a8e08a' },
    { ...base, id: 'sg-platter', name: 'จานดิสก์', bg: ['#d9dde1', '#f4f6f8', '#aab2ba'], pattern: 'platter', patternColor: '', mat: '#1b1f23', radius: 10, textColor: '#1b1f23', accent: '#3d8b2a', textFx: 'outline', fxColor: '#ffffff' },
    { ...base, id: 'sg-hex', name: 'เฮกซะเทค', bg: ['#1b1f23', '#2a3036'], pattern: 'hex', patternColor: G, mat: '#ffffff', radius: 8, textColor: '#ffffff', accent: G },
    { ...base, id: 'sg-team', name: 'ฉลองทีม', bg: ['#f3faef'], pattern: 'confetti', patternColors: [G, '#3d8b2a', '#a8e08a', '#1b1f23', '#9aa5ad'], patternColor: '', mat: '#ffffff', radius: 14, textColor: '#2f6f1e', accent: '#1b1f23', textFx: 'block', fxColor: '#cdeebd' },
  ];
}

/** Printed on every frame under the caption. Change it here if the slogan changes. */
export const TAGLINE = 'SEAGATE RISE TOGETHER';

export const PHOTO_W = 960;
export const PHOTO_H = 720; // every shot is captured at 4:3

export function getLayout(id) {
  if (id === 'grid') {
    const W = 1200, pad = 40, gap = 16, pw = 552, ph = 414;
    const rects = [0, 1, 2, 3].map((i) => ({ x: pad + (i % 2) * (pw + gap), y: pad + Math.floor(i / 2) * (ph + gap), w: pw, h: ph }));
    const bottom = pad + 2 * ph + gap;
    return { W, H: bottom + 150, pad, rects, captionTop: bottom };
  }
  const W = 600, pad = 36, gap = 18, pw = 528, ph = 396;
  const rects = [0, 1, 2, 3].map((i) => ({ x: pad, y: pad + i * (ph + gap), w: pw, h: ph }));
  const bottom = pad + 4 * ph + 3 * gap;
  return { W, H: bottom + 170, pad, rects, captionTop: bottom };
}

/* deterministic random so patterns don't jump on every redraw */
function rng(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------- shape helpers (drawn around 0,0) ---------- */
function heartPath(ctx, s) {
  ctx.moveTo(0, s * 0.9);
  ctx.bezierCurveTo(-s * 1.2, 0, -s * 0.6, -s * 0.9, 0, -s * 0.35);
  ctx.bezierCurveTo(s * 0.6, -s * 0.9, s * 1.2, 0, 0, s * 0.9);
}

function starPath(ctx, outer, inner, points = 5) {
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 ? inner : outer;
    const a = (i * Math.PI) / points - Math.PI / 2;
    if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
}

function sparklePath(ctx, s) {
  ctx.moveTo(0, -s);
  ctx.quadraticCurveTo(0, 0, s, 0);
  ctx.quadraticCurveTo(0, 0, 0, s);
  ctx.quadraticCurveTo(0, 0, -s, 0);
  ctx.quadraticCurveTo(0, 0, 0, -s);
  ctx.closePath();
}

/** little ghost silhouette: round head + wavy hem */
function ghostPath(ctx, s) {
  ctx.moveTo(-s * 0.7, s * 0.7);
  ctx.lineTo(-s * 0.7, -s * 0.1);
  ctx.arc(0, -s * 0.1, s * 0.7, Math.PI, 0);
  ctx.lineTo(s * 0.7, s * 0.7);
  const w = (s * 1.4) / 4;
  for (let i = 0; i < 4; i++) {
    const x1 = s * 0.7 - w * (i + 1);
    ctx.quadraticCurveTo(x1 + w / 2, s * (i % 2 ? 0.95 : 0.45), x1, s * 0.7);
  }
  ctx.closePath();
}

/** eighth note */
function noteGlyph(ctx, s) {
  ctx.beginPath();
  ctx.ellipse(0, 0, s * 0.55, s * 0.4, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = s * 0.16;
  ctx.beginPath();
  ctx.moveTo(s * 0.48, -s * 0.1);
  ctx.lineTo(s * 0.48, -s * 1.6);
  ctx.quadraticCurveTo(s * 1.1, -s * 1.2, s * 1.0, -s * 0.6);
  ctx.stroke();
}

/** scatter small dots (or sparkles) */
function sprinkle(ctx, rand, W, H, color, count, sparkles = false) {
  ctx.save();
  ctx.fillStyle = color;
  for (let i = 0; i < count; i++) {
    ctx.save();
    ctx.translate(rand() * W, rand() * H);
    ctx.globalAlpha = 0.4 + rand() * 0.6;
    ctx.beginPath();
    if (sparkles || rand() < 0.15) sparklePath(ctx, 3 + rand() * 6);
    else ctx.arc(0, 0, 0.8 + rand() * 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawSmiley(ctx, r) {
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = r * 0.12;
  ctx.strokeStyle = '#111';
  ctx.stroke();
  ctx.fillStyle = '#111';
  ctx.beginPath();
  ctx.ellipse(-r * 0.35, -r * 0.25, r * 0.11, r * 0.2, 0, 0, Math.PI * 2);
  ctx.ellipse(r * 0.35, -r * 0.25, r * 0.11, r * 0.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, r * 0.05, r * 0.55, Math.PI * 0.15, Math.PI * 0.85);
  ctx.lineWidth = r * 0.12;
  ctx.lineCap = 'round';
  ctx.stroke();
}

function drawButterfly(ctx, s) {
  ctx.beginPath();
  ctx.ellipse(-s * 0.5, -s * 0.32, s * 0.55, s * 0.4, -0.5, 0, Math.PI * 2);
  ctx.ellipse(s * 0.5, -s * 0.32, s * 0.55, s * 0.4, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-s * 0.38, s * 0.35, s * 0.36, s * 0.28, 0.5, 0, Math.PI * 2);
  ctx.ellipse(s * 0.38, s * 0.35, s * 0.36, s * 0.28, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(-s * 0.07, -s * 0.6, s * 0.14, s * 1.2, s * 0.07);
  ctx.fill();
}

function drawDaisy(ctx, s, petal) {
  ctx.fillStyle = petal;
  for (let i = 0; i < 8; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 4);
    ctx.beginPath();
    ctx.ellipse(0, -s * 0.55, s * 0.22, s * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#ffd23f';
  ctx.beginPath();
  ctx.arc(0, 0, s * 0.3, 0, Math.PI * 2);
  ctx.fill();
}

function drawBackground(ctx, W, H, f) {
  if (f.bg.length === 1) {
    ctx.fillStyle = f.bg[0];
  } else {
    const g = ctx.createLinearGradient(0, 0, W, H);
    f.bg.forEach((c, i) => g.addColorStop(i / (f.bg.length - 1), c));
    ctx.fillStyle = g;
  }
  ctx.fillRect(0, 0, W, H);

  const rand = rng(W * 7 + H);
  ctx.save();
  ctx.fillStyle = f.patternColor;
  ctx.strokeStyle = f.patternColor;

  switch (f.pattern) {
    case 'dots': {
      const sp = 40;
      for (let y = 0, row = 0; y < H + sp; y += sp, row++) {
        for (let x = row % 2 ? sp / 2 : 0; x < W + sp; x += sp) {
          ctx.beginPath();
          ctx.arc(x, y, 7, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    }
    case 'stripes': {
      ctx.lineWidth = 16;
      for (let k = -H; k < W + H; k += 44) {
        ctx.beginPath();
        ctx.moveTo(k, 0);
        ctx.lineTo(k + H, H);
        ctx.stroke();
      }
      break;
    }
    case 'hearts': {
      const sp = 64;
      for (let y = 20, row = 0; y < H + sp; y += sp, row++) {
        for (let x = row % 2 ? sp / 2 : 0; x < W + sp; x += sp) {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate((rand() - 0.5) * 0.8);
          ctx.beginPath();
          heartPath(ctx, 12 + rand() * 6);
          ctx.fill();
          ctx.restore();
        }
      }
      break;
    }
    case 'stars': {
      const count = Math.round((W * H) / 2600);
      for (let i = 0; i < count; i++) {
        ctx.save();
        ctx.translate(rand() * W, rand() * H);
        ctx.globalAlpha = 0.35 + rand() * 0.65;
        ctx.beginPath();
        if (rand() < 0.25) starPath(ctx, 9, 4);
        else ctx.arc(0, 0, 1 + rand() * 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      break;
    }
    case 'checker':
    case 'checkerBig': {
      const sz = f.pattern === 'checker' ? 30 : 60;
      for (let y = 0; y < H; y += sz) {
        for (let x = 0; x < W; x += sz) {
          if (((x + y) / sz) % 2 === 0) ctx.fillRect(x, y, sz, sz);
        }
      }
      break;
    }
    case 'film': {
      const hw = 14, hh = 20, sp = 34;
      for (let y = 12; y < H - hh; y += sp) {
        for (const x of [11, W - 11 - hw]) {
          ctx.beginPath();
          ctx.roundRect(x, y, hw, hh, 3);
          ctx.fill();
        }
      }
      break;
    }
    case 'confetti': {
      const colors = f.patternColors || ['#ff6b6b', '#ffd43b', '#51cf66', '#339af0', '#cc5de8', '#ff922b'];
      const count = Math.round((W * H) / 1800);
      for (let i = 0; i < count; i++) {
        ctx.save();
        ctx.translate(rand() * W, rand() * H);
        ctx.rotate(rand() * Math.PI);
        ctx.fillStyle = colors[Math.floor(rand() * colors.length)];
        if (rand() < 0.5) ctx.fillRect(-7, -3, 14, 6);
        else {
          ctx.beginPath();
          ctx.arc(0, 0, 4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      break;
    }

    /* ---------- Gen Z patterns ---------- */
    case 'sparkles': {
      const count = Math.round((W * H) / 7000);
      for (let i = 0; i < count; i++) {
        ctx.save();
        ctx.translate(rand() * W, rand() * H);
        ctx.globalAlpha = 0.6 + rand() * 0.4;
        ctx.beginPath();
        if (rand() < 0.6) sparklePath(ctx, 6 + rand() * 14);
        else ctx.arc(0, 0, 1.5 + rand() * 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      break;
    }
    case 'grid': {
      ctx.lineWidth = 2;
      ctx.shadowColor = f.patternColor;
      ctx.shadowBlur = 8;
      const sp = 40;
      ctx.beginPath();
      for (let x = 0; x <= W; x += sp) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
      }
      for (let y = 0; y <= H; y += sp) {
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
      }
      ctx.stroke();
      break;
    }
    case 'smileys': {
      const sp = 92;
      for (let y = 30, row = 0; y < H + sp; y += sp, row++) {
        for (let x = row % 2 ? sp / 2 : 10; x < W + sp; x += sp) {
          ctx.save();
          ctx.translate(x + (rand() - 0.5) * 20, y + (rand() - 0.5) * 20);
          ctx.rotate((rand() - 0.5) * 1.2);
          ctx.fillStyle = f.patternColor;
          drawSmiley(ctx, 20 + rand() * 8);
          ctx.restore();
        }
      }
      break;
    }
    case 'butterflies': {
      const sp = 84;
      for (let y = 30, row = 0; y < H + sp; y += sp, row++) {
        for (let x = row % 2 ? sp / 2 : 10; x < W + sp; x += sp) {
          ctx.save();
          ctx.translate(x + (rand() - 0.5) * 24, y + (rand() - 0.5) * 24);
          ctx.rotate((rand() - 0.5) * 1.4);
          ctx.globalAlpha = 0.65 + rand() * 0.35;
          drawButterfly(ctx, 14 + rand() * 12);
          ctx.restore();
        }
      }
      break;
    }
    case 'glitch': {
      ctx.fillStyle = 'rgba(255,255,255,0.05)';
      for (let y = 0; y < H; y += 4) ctx.fillRect(0, y, W, 1);
      const colors = ['#ff004c', '#00e5ff', '#ffffff', '#7cff00'];
      const count = Math.round(H / 18);
      for (let i = 0; i < count; i++) {
        ctx.globalAlpha = 0.45 + rand() * 0.45;
        ctx.fillStyle = colors[Math.floor(rand() * colors.length)];
        const w = 20 + rand() * W * 0.5;
        ctx.fillRect(rand() * (W - w * 0.5), rand() * H, w, 2 + rand() * 9);
      }
      break;
    }
    case 'daisies': {
      const sp = 86;
      for (let y = 30, row = 0; y < H + sp; y += sp, row++) {
        for (let x = row % 2 ? sp / 2 : 10; x < W + sp; x += sp) {
          ctx.save();
          ctx.translate(x + (rand() - 0.5) * 26, y + (rand() - 0.5) * 26);
          ctx.rotate(rand() * Math.PI);
          drawDaisy(ctx, 18 + rand() * 14, f.patternColor);
          ctx.restore();
        }
      }
      break;
    }
    case 'neon': {
      const colors = ['#ff2a6d', '#05d9e8', '#f9f871', '#b967ff'];
      const count = Math.round((W * H) / 12000);
      ctx.lineWidth = 3;
      ctx.lineJoin = 'round';
      for (let i = 0; i < count; i++) {
        const c = colors[Math.floor(rand() * colors.length)];
        ctx.save();
        ctx.translate(rand() * W, rand() * H);
        ctx.rotate((rand() - 0.5) * 1.2);
        ctx.strokeStyle = c;
        ctx.shadowColor = c;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        const k = rand();
        const s = 12 + rand() * 12;
        if (k < 0.4) heartPath(ctx, s);
        else if (k < 0.75) starPath(ctx, s, s * 0.45);
        else ctx.arc(0, 0, s * 0.7, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      break;
    }
    case 'grain': {
      const count = Math.round((W * H) / 30);
      for (let i = 0; i < count; i++) {
        ctx.fillStyle = `rgba(90,65,45,${0.04 + rand() * 0.1})`;
        ctx.fillRect(rand() * W, rand() * H, 1.4, 1.4);
      }
      break;
    }
    case 'chromehearts': {
      const sp = 96;
      for (let y = 30, row = 0; y < H + sp; y += sp, row++) {
        for (let x = row % 2 ? sp / 2 : 10; x < W + sp; x += sp) {
          const s = 18 + rand() * 10;
          ctx.save();
          ctx.translate(x + (rand() - 0.5) * 20, y + (rand() - 0.5) * 20);
          ctx.rotate((rand() - 0.5) * 0.9);
          const g = ctx.createLinearGradient(-s, -s, s, s);
          g.addColorStop(0, '#ffffff');
          g.addColorStop(0.35, '#8f8f8f');
          g.addColorStop(0.6, '#f2f2f2');
          g.addColorStop(1, '#5e5e5e');
          ctx.fillStyle = g;
          ctx.strokeStyle = '#4a4a4a';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          heartPath(ctx, s);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,0.85)';
          ctx.beginPath();
          ctx.ellipse(-s * 0.35, -s * 0.25, s * 0.18, s * 0.09, -0.6, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
      break;
    }

    /* ---------- Ghost carnival patterns ---------- */
    case 'stringlights': {
      sprinkle(ctx, rand, W, H, 'rgba(255,220,150,0.5)', (W * H) / 6000);
      const rows = Math.max(3, Math.round(H / 260));
      for (let r = 0; r < rows; r++) {
        const y0 = 8 + (r * (H - 16)) / (rows - 1);
        const sag = 34 + rand() * 20;
        ctx.strokeStyle = 'rgba(40,20,10,0.8)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-10, y0);
        ctx.quadraticCurveTo(W / 2, y0 + sag * 2, W + 10, y0);
        ctx.stroke();
        const n = Math.round(W / 34);
        for (let i = 0; i <= n; i++) {
          const t = i / n;
          const x = (1 - t) * (1 - t) * -10 + 2 * (1 - t) * t * (W / 2) + t * t * (W + 10);
          const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + sag * 2) + t * t * y0;
          ctx.save();
          ctx.shadowColor = f.patternColor;
          ctx.shadowBlur = 16;
          ctx.fillStyle = i % 5 === 2 ? '#ff8fd0' : f.patternColor;
          ctx.beginPath();
          ctx.ellipse(x, y + 6, 4.5, 6, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
      break;
    }
    case 'circus': {
      const sw = 36;
      f.patternColors.forEach((c, k) => {
        ctx.fillStyle = c;
        for (let x = k * sw; x < W; x += sw * 2) ctx.fillRect(x, 0, sw, H);
      });
      // gold scallop bunting along the top and bottom edge
      ctx.fillStyle = f.patternColor;
      for (let x = 0; x < W + 30; x += 30) {
        ctx.beginPath();
        ctx.arc(x + 15, 0, 15, 0, Math.PI);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x + 15, H, 15, Math.PI, Math.PI * 2);
        ctx.fill();
      }
      sprinkle(ctx, rand, W, H, 'rgba(255,226,154,0.75)', (W * H) / 9000, true);
      break;
    }
    case 'moonghosts': {
      sprinkle(ctx, rand, W, H, 'rgba(255,255,255,0.8)', (W * H) / 2600);
      const count = Math.round((W * H) / 30000);
      for (let i = 0; i < count; i++) {
        ctx.save();
        ctx.translate(rand() * W, rand() * H);
        ctx.rotate((rand() - 0.5) * 0.6);
        const s = 12 + rand() * 12;
        if (i % 3 === 0) {
          // crescent moon
          ctx.beginPath();
          ctx.arc(0, 0, s, 0, Math.PI * 2);
          ctx.clip();
          ctx.fillStyle = '#ffd36e';
          ctx.beginPath();
          ctx.arc(0, 0, s, 0, Math.PI * 2);
          ctx.moveTo(s * 0.45 + s * 0.85, -s * 0.25);
          ctx.arc(s * 0.45, -s * 0.25, s * 0.85, 0, Math.PI * 2);
          ctx.fill('evenodd');
        } else {
          ctx.globalAlpha = 0.55 + rand() * 0.35;
          ctx.fillStyle = f.patternColor;
          ctx.beginPath();
          ghostPath(ctx, s);
          ctx.fill();
          ctx.fillStyle = '#2a1238';
          ctx.beginPath();
          ctx.ellipse(-s * 0.28, -s * 0.15, s * 0.1, s * 0.15, 0, 0, Math.PI * 2);
          ctx.ellipse(s * 0.28, -s * 0.15, s * 0.1, s * 0.15, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      break;
    }
    case 'harlequin': {
      const dw = 44, dh = 64;
      for (let row = 0, y = 0; y < H + dh; row++, y += dh / 2) {
        for (let x = row % 2 ? dw / 2 : 0; x < W + dw; x += dw) {
          ctx.fillStyle = f.patternColors[(row + Math.round(x / dw)) % 2];
          ctx.beginPath();
          ctx.moveTo(x, y - dh / 2);
          ctx.lineTo(x + dw / 2, y);
          ctx.lineTo(x, y + dh / 2);
          ctx.lineTo(x - dw / 2, y);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = f.patternColor;
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
      }
      sprinkle(ctx, rand, W, H, 'rgba(255,226,154,0.9)', (W * H) / 12000, true);
      break;
    }
    case 'musicnotes': {
      const colors = ['#ffd36e', '#ffffff', '#ff9fd2', '#c9a7ff'];
      const count = Math.round((W * H) / 9000);
      for (let i = 0; i < count; i++) {
        ctx.save();
        ctx.translate(rand() * W, rand() * H);
        ctx.rotate((rand() - 0.5) * 0.8);
        const c = colors[Math.floor(rand() * colors.length)];
        ctx.fillStyle = c;
        ctx.strokeStyle = c;
        ctx.globalAlpha = 0.5 + rand() * 0.5;
        const s = 8 + rand() * 8;
        if (rand() < 0.6) noteGlyph(ctx, s);
        else {
          ctx.beginPath();
          sparklePath(ctx, s * 0.8);
          ctx.fill();
        }
        ctx.restore();
      }
      break;
    }

    /* ---------- Company / tech patterns ---------- */
    case 'corpbars': {
      // faint dot grid + brand-colour accent bars
      ctx.fillStyle = 'rgba(27,31,35,0.07)';
      for (let y = 12; y < H; y += 24) for (let x = 12; x < W; x += 24) ctx.fillRect(x, y, 2, 2);
      ctx.fillStyle = f.patternColor;
      ctx.fillRect(0, 0, W, 10);
      ctx.fillRect(0, H - 10, W, 10);
      ctx.globalAlpha = 0.18;
      ctx.beginPath();
      ctx.moveTo(W, 10);
      ctx.lineTo(W, 10 + W * 0.35);
      ctx.lineTo(W - W * 0.35, 10);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'binary': {
      const sz = 16;
      ctx.font = `600 ${sz}px Consolas, 'Courier New', monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let x = sz / 2; x < W; x += sz + 2) {
        for (let y = sz / 2; y < H; y += sz + 2) {
          const a = rand();
          if (a < 0.35) continue;
          ctx.globalAlpha = 0.25 + a * 0.75;
          ctx.fillText(rand() < 0.5 ? '0' : '1', x, y);
        }
      }
      break;
    }
    case 'circuit': {
      const gs = 24;
      const count = Math.round((W * H) / 8000);
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let i = 0; i < count; i++) {
        let x = Math.round((rand() * W) / gs) * gs;
        let y = Math.round((rand() * H) / gs) * gs;
        ctx.beginPath();
        ctx.arc(x, y, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(x, y);
        const steps = 2 + Math.floor(rand() * 4);
        for (let s = 0; s < steps; s++) {
          const len = gs * (1 + Math.floor(rand() * 3));
          const dir = Math.floor(rand() * 6); // H, V or 45° moves
          if (dir < 2) x += dir ? len : -len;
          else if (dir < 4) y += dir === 2 ? len : -len;
          else { x += len * (dir === 4 ? 1 : -1); y += len; }
          ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, Math.PI * 2);
        ctx.stroke();
      }
      break;
    }
    case 'platter': {
      // concentric rings like a brushed disk platter
      const cx = W / 2, cy = H / 2;
      const maxR = Math.hypot(W, H) / 2;
      ctx.lineWidth = 1.5;
      for (let r = 6; r < maxR; r += 3) {
        ctx.strokeStyle = rand() < 0.5 ? `rgba(255,255,255,${0.15 + rand() * 0.35})` : `rgba(80,90,100,${0.04 + rand() * 0.12})`;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (typeof ctx.createConicGradient === 'function') {
        const g = ctx.createConicGradient(0, cx, cy);
        g.addColorStop(0, 'rgba(255,255,255,0.35)');
        g.addColorStop(0.12, 'rgba(255,255,255,0)');
        g.addColorStop(0.5, 'rgba(255,255,255,0.3)');
        g.addColorStop(0.62, 'rgba(255,255,255,0)');
        g.addColorStop(1, 'rgba(255,255,255,0.35)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
      }
      break;
    }
    case 'hex': {
      const r = 26;
      const hw = Math.sqrt(3) * r;
      ctx.lineWidth = 1.5;
      for (let row = 0, y = 0; y < H + r * 2; row++, y += r * 1.5) {
        for (let x = row % 2 ? hw / 2 : 0; x < W + hw; x += hw) {
          ctx.beginPath();
          for (let k = 0; k < 6; k++) {
            const a = (Math.PI / 3) * k + Math.PI / 6;
            const px = x + r * Math.cos(a), py = y + r * Math.sin(a);
            if (k === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          const v = rand();
          if (v < 0.12) {
            ctx.globalAlpha = 0.35 + rand() * 0.4;
            ctx.fill();
          }
          ctx.globalAlpha = 0.22;
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }
      break;
    }
  }
  ctx.restore();
}

/** One cute ghost (white body, eyes, blush, smile) centred at 0,0. */
function drawCuteGhost(ctx, s, hat = false) {
  ctx.save();
  ctx.shadowColor = 'rgba(200,160,255,0.8)';
  ctx.shadowBlur = s * 0.5;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ghostPath(ctx, s);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#2a1238';
  ctx.beginPath();
  ctx.ellipse(-s * 0.25, -s * 0.12, s * 0.08, s * 0.12, 0, 0, Math.PI * 2);
  ctx.ellipse(s * 0.25, -s * 0.12, s * 0.08, s * 0.12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,150,190,0.75)';
  ctx.beginPath();
  ctx.ellipse(-s * 0.42, s * 0.08, s * 0.1, s * 0.06, 0, 0, Math.PI * 2);
  ctx.ellipse(s * 0.42, s * 0.08, s * 0.1, s * 0.06, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a2b52';
  ctx.beginPath();
  ctx.moveTo(-s * 0.13, s * 0.08);
  ctx.quadraticCurveTo(0, s * 0.32, s * 0.13, s * 0.08);
  ctx.closePath();
  ctx.fill();
  if (hat) {
    ctx.fillStyle = '#2a1238';
    ctx.fillRect(-s * 0.32, -s * 1.28, s * 0.64, s * 0.5);
    ctx.fillStyle = '#8b1e3f';
    ctx.fillRect(-s * 0.32, -s * 0.92, s * 0.64, s * 0.1);
    ctx.fillStyle = '#2a1238';
    ctx.beginPath();
    ctx.ellipse(0, -s * 0.78, s * 0.52, s * 0.1, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Decorations drawn on top of the photos for the ghost-carnival frames. */
function drawGhostOverlay(ctx, L) {
  const { W, H, captionTop } = L;
  // garland of lights hanging over the top edge
  const y0 = 6, sag = 26;
  ctx.save();
  ctx.strokeStyle = 'rgba(30,12,8,0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, y0);
  ctx.quadraticCurveTo(W / 2, y0 + sag * 2, W, y0);
  ctx.stroke();
  const n = Math.round(W / 40);
  for (let i = 1; i < n; i++) {
    const t = i / n;
    const x = 2 * (1 - t) * t * (W / 2) + t * t * W;
    const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + sag * 2) + t * t * y0;
    const c = i % 4 === 2 ? '#ff9ad5' : '#ffcf6b';
    ctx.shadowColor = c;
    ctx.shadowBlur = 14;
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.ellipse(x, y + 7, 5, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  // two little ghosts beside the caption
  const area = H - captionTop;
  const s = Math.min(46, area * 0.32);
  ctx.save();
  ctx.translate(L.pad + s * 0.9, captionTop + area * 0.55);
  ctx.rotate(-0.15);
  drawCuteGhost(ctx, s, true);
  ctx.restore();
  ctx.save();
  ctx.translate(W - L.pad - s * 0.9, captionTop + area * 0.5);
  ctx.rotate(0.15);
  drawCuteGhost(ctx, s * 0.9);
  ctx.restore();
}

/** Caption text with the frame's effect. */
function drawFancyText(ctx, text, x, y, size, f) {
  ctx.save();
  switch (f.textFx) {
    case 'glow':
      ctx.shadowColor = f.fxColor;
      ctx.shadowBlur = size * 0.4;
      ctx.fillStyle = f.textColor;
      ctx.fillText(text, x, y);
      ctx.fillText(text, x, y);
      break;
    case 'outline':
      ctx.lineJoin = 'round';
      ctx.lineWidth = size * 0.18;
      ctx.strokeStyle = f.fxColor;
      ctx.strokeText(text, x, y);
      ctx.fillStyle = f.textColor;
      ctx.fillText(text, x, y);
      break;
    case 'block': {
      const d = Math.max(3, size * 0.07);
      ctx.fillStyle = f.fxColor;
      ctx.fillText(text, x + d, y + d);
      ctx.fillStyle = f.textColor;
      ctx.fillText(text, x, y);
      break;
    }
    case 'glitch': {
      const d = Math.max(2, size * 0.06);
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = '#ff004c';
      ctx.fillText(text, x - d, y);
      ctx.fillStyle = '#00e5ff';
      ctx.fillText(text, x + d, y);
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = f.textColor;
      ctx.fillText(text, x, y);
      break;
    }
    default:
      ctx.fillStyle = f.textColor;
      ctx.fillText(text, x, y);
  }
  ctx.restore();
}

/**
 * Draws the full strip into `canvas`.
 * o = { shots: HTMLCanvasElement[], frame, filter: css string, layout: 'strip'|'grid', caption, date, fontFamily,
 *       logo?: HTMLImageElement, holes?: boolean (true = leave photo areas transparent, for the live preview) }
 */
export function composeStrip(canvas, o) {
  const L = getLayout(o.layout);
  canvas.width = L.W;
  canvas.height = L.H;
  const ctx = canvas.getContext('2d');
  drawBackground(ctx, L.W, L.H, o.frame);

  L.rects.forEach((r, i) => {
    const shot = o.shots[i];
    if (o.frame.mat) {
      ctx.fillStyle = o.frame.mat;
      ctx.beginPath();
      ctx.roundRect(r.x - 6, r.y - 6, r.w + 12, r.h + 12, o.frame.radius + 6);
      ctx.fill();
    }
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, o.frame.radius);
    ctx.clip();
    if (o.holes) {
      // frame-only render for the live preview: leave the photo areas transparent
      ctx.clearRect(r.x, r.y, r.w, r.h);
    } else if (shot) {
      ctx.drawImage(bakeFilter(shot, o.filter), r.x, r.y, r.w, r.h);
    } else {
      ctx.fillStyle = 'rgba(120,120,140,0.35)';
      ctx.fillRect(r.x, r.y, r.w, r.h);
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.font = `700 ${Math.round(r.h * 0.3)}px ${o.fontFamily}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(i + 1), r.x + r.w / 2, r.y + r.h / 2);
    }
    ctx.restore();
  });

  if (o.frame.overlay === 'ghosts') drawGhostOverlay(ctx, L);

  // caption + date
  const area = L.H - L.captionTop;
  const maxW = L.W - L.pad * 2 - 20 - (o.frame.overlay === 'ghosts' ? 130 : 0);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const hasDate = !!o.date;
  const hasText = !!o.caption.trim();

  // optional logo (e.g. /public/brand/logo.png) shown left of the caption
  const logo = o.frame.logo && o.logo && o.logo.naturalWidth ? o.logo : null;

  // rows in the caption area: [caption/logo] · TAGLINE (always) · [date]
  const rows = (hasText || logo ? 1 : 0) + 1 + (hasDate ? 1 : 0);
  const pos = { 1: [0.5], 2: [0.38, 0.74], 3: [0.3, 0.62, 0.85] }[rows];
  const ys = pos.map((p) => L.captionTop + area * p);
  let row = 0;
  const lineY = hasText || logo ? ys[row++] : 0;
  const taglineY = ys[row++];
  const dateY = hasDate ? ys[row] : 0;
  const compact = rows === 3;

  let lw = 0, lh = 0;
  const gap = hasText ? 16 : 0;
  if (logo) {
    lh = o.layout === 'grid' ? (compact ? 50 : 64) : compact ? 46 : 56;
    lw = (lh * logo.naturalWidth) / logo.naturalHeight;
    const cap = hasText ? maxW * 0.45 : maxW;
    if (lw > cap) { lh *= cap / lw; lw = cap; }
  }

  let size = o.layout === 'grid' ? (compact ? 50 : 60) : compact ? 46 : 54;
  let tw = 0;
  if (hasText) {
    const avail = maxW - lw - gap;
    ctx.font = `700 ${size}px ${o.fontFamily}`;
    while (ctx.measureText(o.caption).width > avail && size > 18) {
      size -= 2;
      ctx.font = `700 ${size}px ${o.fontFamily}`;
    }
    tw = ctx.measureText(o.caption).width;
  }
  const startX = L.W / 2 - (lw + gap + tw) / 2;
  if (logo) ctx.drawImage(logo, startX, lineY - lh / 2, lw, lh);
  if (hasText) drawFancyText(ctx, o.caption, startX + lw + gap + tw / 2, lineY, size, o.frame);

  // fixed company tagline — on every frame, not editable by guests
  let ts = o.layout === 'grid' ? 26 : 24;
  ctx.font = `700 ${ts}px ${o.fontFamily}`;
  if ('letterSpacing' in ctx) ctx.letterSpacing = '3px';
  while (ctx.measureText(TAGLINE).width > maxW && ts > 12) {
    ts -= 1;
    ctx.font = `700 ${ts}px ${o.fontFamily}`;
  }
  // thin outline in the frame's base colour keeps it readable over busy patterns
  ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(3, ts * 0.22);
  ctx.strokeStyle = o.frame.bg[0];
  ctx.strokeText(TAGLINE, L.W / 2, taglineY);
  ctx.fillStyle = o.frame.accent;
  ctx.fillText(TAGLINE, L.W / 2, taglineY);
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';

  if (hasDate) {
    ctx.font = `400 ${compact ? 20 : 24}px ${o.fontFamily}`;
    ctx.fillStyle = o.frame.textColor;
    ctx.globalAlpha = 0.8;
    ctx.fillText(o.date, L.W / 2, dateY);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}
