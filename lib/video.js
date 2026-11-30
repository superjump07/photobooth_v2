import { getLayout } from './compose';
import { applyFilterPixels, canvasSupportsFilter } from './filters';

/* "Live photo" video: a short clip is recorded during each shot's countdown, then the 4 clips
 * play inside the chosen frame (with stickers on top) and the video ends on the finished photo. */

// MP4 first (plays everywhere incl. iPhone), WebM as a fallback for older browsers
const OUTPUT_TYPES = [
  'video/mp4;codecs=avc1.640028',
  'video/mp4;codecs=avc1.4d0028',
  'video/mp4;codecs=avc1.42e028',
  'video/mp4',
  'video/webm;codecs=vp9',
  'video/webm;codecs=vp8',
  'video/webm',
];

export function videoSupported() {
  return (
    typeof window !== 'undefined' &&
    typeof MediaRecorder !== 'undefined' &&
    typeof HTMLCanvasElement !== 'undefined' &&
    'captureStream' in HTMLCanvasElement.prototype
  );
}

export function pickVideoType() {
  return OUTPUT_TYPES.find((t) => MediaRecorder.isTypeSupported(t)) || '';
}

export const videoExt = (mime) => (/mp4/i.test(mime) ? 'mp4' : 'webm');

/** Start recording the camera stream. Returns { stop(): Promise<Blob|null> } or null if not possible. */
export function startClip(stream) {
  if (!stream || !videoSupported()) return null;
  let rec;
  try {
    rec = new MediaRecorder(stream, { videoBitsPerSecond: 5_000_000 });
  } catch {
    return null;
  }
  const chunks = [];
  const done = new Promise((resolve) => {
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    rec.onstop = () => resolve(chunks.length ? new Blob(chunks, { type: rec.mimeType || 'video/webm' }) : null);
    rec.onerror = () => resolve(null);
  });
  try {
    rec.start();
  } catch {
    return null;
  }
  return {
    stop() {
      if (rec.state !== 'inactive') rec.stop();
      return done;
    },
  };
}

/** Centre 4:3 crop of a vw×vh source (same crop as the still photos). */
export function cropToPhoto(vw, vh) {
  let sw = vw;
  let sh = (vw * 3) / 4;
  if (sh > vh) {
    sh = vh;
    sw = (vh * 4) / 3;
  }
  return { sx: (vw - sw) / 2, sy: (vh - sh) / 2, sw, sh };
}

function drawCropped(ctx, v, x, y, w, h, mirror) {
  const { sx, sy, sw, sh } = cropToPhoto(v.videoWidth, v.videoHeight);
  ctx.save();
  if (mirror) {
    ctx.translate(x + w, y);
    ctx.scale(-1, 1);
    ctx.drawImage(v, sx, sy, sw, sh, 0, 0, w, h);
  } else {
    ctx.drawImage(v, sx, sy, sw, sh, x, y, w, h);
  }
  ctx.restore();
}

function loadClip(blob, urls) {
  return new Promise((resolve, reject) => {
    const v = document.createElement('video');
    v.muted = true;
    v.playsInline = true;
    v.preload = 'auto';
    const url = URL.createObjectURL(blob);
    urls.push(url);
    const t = setTimeout(() => reject(new Error('clip load timeout')), 8000);
    v.onloadeddata = () => {
      clearTimeout(t);
      resolve(v);
    };
    v.onerror = () => {
      clearTimeout(t);
      reject(new Error('clip load failed'));
    };
    v.src = url;
  });
}

/**
 * Render the frame video in real time.
 * o = { clips: Blob[], layout, overlay: canvas (frame with transparent holes + stickers),
 *       still: canvas (finished photo), filterCss, mirror, maxClipSec, holdSec, isCancelled }
 * Returns { blob, ext } or null when cancelled.
 */
export async function renderVideo(o) {
  const L = getLayout(o.layout);
  const urls = [];
  const vids = await Promise.all(o.clips.map((b) => loadClip(b, urls)));
  const isCancelled = o.isCancelled || (() => false);
  try {
    const out = document.createElement('canvas');
    out.width = L.W;
    out.height = L.H;
    const ctx = out.getContext('2d');
    const css = o.filterCss || 'none';
    const ctxFilter = css !== 'none' && canvasSupportsFilter();
    const pixelFilter = css !== 'none' && !ctxFilter;
    const tmp = pixelFilter ? document.createElement('canvas') : null;

    const drawClips = () => {
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, L.W, L.H);
      L.rects.forEach((r, i) => {
        const v = vids[i];
        if (!v || v.readyState < 2 || !v.videoWidth) return;
        if (pixelFilter) {
          tmp.width = r.w;
          tmp.height = r.h;
          const t = tmp.getContext('2d', { willReadFrequently: true });
          drawCropped(t, v, 0, 0, r.w, r.h, o.mirror);
          applyFilterPixels(t, r.w, r.h, css);
          ctx.drawImage(tmp, r.x, r.y);
        } else {
          if (ctxFilter) ctx.filter = css;
          drawCropped(ctx, v, r.x, r.y, r.w, r.h, o.mirror);
          ctx.filter = 'none';
        }
      });
      ctx.drawImage(o.overlay, 0, 0, L.W, L.H);
    };

    drawClips();
    const type = pickVideoType();
    const stream = out.captureStream(30);
    const opts = { videoBitsPerSecond: 3_000_000 };
    if (type) opts.mimeType = type;
    const rec = new MediaRecorder(stream, opts);
    const chunks = [];
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    const stopped = new Promise((resolve) => (rec.onstop = resolve));

    await Promise.all(vids.map((v) => v.play().catch(() => {})));
    rec.start(250);
    const t0 = performance.now();
    const maxMs = (o.maxClipSec || 5) * 1000;
    const holdMs = (o.holdSec ?? 2) * 1000;
    let holdAt = 0;
    await new Promise((resolve) => {
      const tick = () => {
        if (isCancelled()) return resolve();
        const now = performance.now();
        if (!holdAt && (vids.every((v) => v.ended) || now - t0 > maxMs)) holdAt = now;
        if (holdAt) {
          // end on the finished photo
          ctx.drawImage(o.still, 0, 0, L.W, L.H);
          if (now - holdAt >= holdMs) return resolve();
        } else {
          drawClips();
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    rec.stop();
    await stopped;
    stream.getTracks().forEach((t) => t.stop());
    if (isCancelled()) return null;
    const mime = (rec.mimeType || type || 'video/webm').split(';')[0];
    return { blob: new Blob(chunks, { type: mime }), ext: videoExt(mime) };
  } finally {
    vids.forEach((v) => v.pause());
    urls.forEach((u) => URL.revokeObjectURL(u));
  }
}
