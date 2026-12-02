'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { FILTERS, bakeFilter } from '@/lib/filters';
import { FRAMES, PHOTO_H, PHOTO_W, composeStrip, getLayout } from '@/lib/compose';
import { STICKERS, stickerSrc } from '@/lib/stickers';
import QrCode from '@/components/QrCode';
import { renderVideo, startClip, videoSupported } from '@/lib/video';

const TOTAL_SHOTS = 4;
const COUNTDOWN_SEC = 5;
const EDIT_SECONDS = 90; // time allowed for stickers / frame after shooting
// relative paths: resolved against the page URL, so they work at the site root or in a subfolder (e.g. /PHOTOBOOTH/)
const LOGO_SRC = 'brand/logo.png';
const QR_ENABLED = true; // upload the finished photo to the server and show a QR code to download it
// tried in order: Node route (dev / dev:https / start), then the IIS handler (public/upload.ashx)
const UPLOAD_URLS = ['api/upload', 'upload.ashx'];
const PHOTO_PAGE = 'photo.html'; // page the QR code opens on the phone
const VIDEO_ENABLED = true; // record each countdown and make a downloadable "live" frame video
const VIDEO_HOLD_SEC = 2; // the video ends by showing the finished photo for this long


const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function formatDate(d) {
  const p = (n) => String(n).padStart(2, '0');
  return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()}`;
}

function formatClock(sec) {
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
}

function stamp() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}

function saveBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

function saveCanvas(canvas, filename) {
  canvas.toBlob((blob) => blob && saveBlob(blob, filename), 'image/png');
}

/** Crop the live video to 4:3 (centre) and copy it into a canvas. */
function grabFrame(video, mirror) {
  const c = document.createElement('canvas');
  c.width = PHOTO_W;
  c.height = PHOTO_H;
  const ctx = c.getContext('2d');
  const vw = video.videoWidth || PHOTO_W;
  const vh = video.videoHeight || PHOTO_H;
  let sw = vw;
  let sh = (vw * 3) / 4;
  if (sh > vh) {
    sh = vh;
    sw = (vh * 4) / 3;
  }
  const sx = (vw - sw) / 2;
  const sy = (vh - sh) / 2;
  if (mirror) {
    ctx.translate(PHOTO_W, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(video, sx, sy, sw, sh, 0, 0, PHOTO_W, PHOTO_H);
  return c;
}

export default function Photobooth({ fontFamily }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const canvasRef = useRef(null);
  const boardRef = useRef(null);
  const cancelRef = useRef(false);
  const audioRef = useRef(null);
  const stickerImgs = useRef({});
  const dragRef = useRef(null);

  const [camState, setCamState] = useState('loading');
  const [camError, setCamError] = useState('');
  const [phase, setPhase] = useState('setup');
  const [shots, setShots] = useState([]);
  const [thumbsOfShots, setThumbsOfShots] = useState([]);
  const [shotIndex, setShotIndex] = useState(0);
  const [countdown, setCountdown] = useState(0);
  const [flashKey, setFlashKey] = useState(0);

  const [filterId, setFilterId] = useState('none');
  const [frameId, setFrameId] = useState(FRAMES[0].id);
  const [layout, setLayout] = useState('grid');
  const [caption, setCaption] = useState(FRAMES[0].suggestCaption || 'PHOTOBOOTH');
  const [showDate, setShowDate] = useState(true);
  const [mirror, setMirror] = useState(true);
  const [sound, setSound] = useState(true);
  const [tab, setTab] = useState('frame');

  const [placed, setPlaced] = useState([]);
  const [selected, setSelected] = useState(null);
  const [fontsReady, setFontsReady] = useState(false);
  const [logo, setLogo] = useState(null);
  const [timeLeft, setTimeLeft] = useState(EDIT_SECONDS);
  const [finalUrl, setFinalUrl] = useState(null);
  const previewRef = useRef(null);
  const finalCanvasRef = useRef(null);
  const finalizingRef = useRef(false);
  const finalizeRef = useRef(null);
  const [qr, setQr] = useState({ state: 'idle' }); // idle | uploading | ready | error
  const sessionRef = useRef(0); // ignores uploads that finish after "เริ่มใหม่"
  const [frameThumbs, setFrameThumbs] = useState({});
  const [busy, setBusy] = useState(false);
  const clipsRef = useRef(null); // Promise<(Blob|null)[]> — one camera clip per shot
  const clipMirrorRef = useRef(true);
  const videoJobRef = useRef(null); // Promise<{ blob, ext } | null>
  const [video, setVideo] = useState({ state: 'idle' }); // idle | making | ready | error | unsupported
  const [doneView, setDoneView] = useState('photo'); // photo | video

  const filter = FILTERS.find((f) => f.id === filterId) ?? FILTERS[0];
  const frame = FRAMES.find((f) => f.id === frameId) ?? FRAMES[0];
  const dateText = showDate ? formatDate(new Date()) : '';

  /* ---------------- camera ---------------- */
  const startCamera = useCallback(async () => {
    setCamState('loading');
    try {
      if (!window.isSecureContext) throw Object.assign(new Error('insecure'), { name: 'InsecureContext' });
      if (!navigator.mediaDevices?.getUserMedia) throw Object.assign(new Error('unsupported'), { name: 'Unsupported' });
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 960 } },
          audio: false,
        });
      } catch (first) {
        // some webcams / virtual cameras reject the preferred settings — retry with the simplest request
        if (first?.name === 'NotAllowedError' || first?.name === 'SecurityError') throw first;
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      }
      streamRef.current = stream;
      const v = videoRef.current;
      if (v) {
        v.srcObject = stream;
        await v.play().catch(() => { });
      }
      setCamState('ready');
    } catch (e) {
      const name = e?.name || 'Error';
      const messages = {
        InsecureContext: `หน้านี้เปิดผ่าน ${location.origin} ซึ่งไม่ใช่ https — เบราว์เซอร์จึงไม่ยอมเปิดกล้อง ให้เปิดผ่าน http://localhost:3000 บนเครื่องที่รันเซิร์ฟเวอร์ หรือรัน "npm run dev:https" แล้วเปิดลิงก์ https แทน`,
        Unsupported: 'เบราว์เซอร์นี้ไม่รองรับกล้อง — ลองใช้ Chrome, Edge หรือ Safari เวอร์ชันล่าสุด',
        NotAllowedError: 'ไม่ได้รับอนุญาตให้ใช้กล้อง — กดไอคอนกล้อง/แม่กุญแจที่แถบที่อยู่ เลือก "อนุญาต" แล้วกด "ลองอีกครั้ง" (ถ้าเป็นเครื่องบริษัท อาจถูกปิดด้วย policy ของ IT หรือ Windows Settings › Privacy › Camera)',
        SecurityError: 'กล้องถูกปิดด้วยนโยบายความปลอดภัยของเบราว์เซอร์/องค์กร',
        NotFoundError: 'ไม่พบกล้องในอุปกรณ์นี้ — ตรวจว่าเสียบกล้องแล้ว หรือฝาปิดกล้องไม่ได้ปิดอยู่',
        NotReadableError: 'กล้องถูกใช้งานโดยโปรแกรมอื่นอยู่ (เช่น Teams, Zoom, Webex, แอปกล้อง) — ปิดโปรแกรมนั้นก่อน แล้วกด "ลองอีกครั้ง"',
        AbortError: 'กล้องเริ่มทำงานไม่สำเร็จ — ลองถอด/เสียบกล้องใหม่ หรือปิดโปรแกรมอื่นที่ใช้กล้อง',
        OverconstrainedError: 'กล้องไม่รองรับความละเอียดที่ขอ',
      };
      setCamError(`${messages[name] || 'เปิดกล้องไม่ได้'}  [${name}${e?.message ? `: ${e.message}` : ''}]`);
      setCamState('error');
    }
  }, []);

  useEffect(() => {
    startCamera();
    return () => {
      cancelRef.current = true;
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, [startCamera]);

  /* ---------------- assets ---------------- */
  useEffect(() => {
    for (const s of STICKERS) {
      const img = new Image();
      img.src = stickerSrc(s);
      stickerImgs.current[s.id] = img;
    }
    const probe = `700 40px ${fontFamily}`;
    Promise.all([document.fonts.load(probe, 'PHOTOBOOTH กขค'), document.fonts.load(`400 26px ${fontFamily}`, '0123')])
      .catch(() => { })
      .finally(() => setFontsReady(true));
  }, [fontFamily]);

  // optional company logo: put the official file at /public/brand/logo.png
  useEffect(() => {
    const img = new Image();
    img.onload = () => setLogo(img);
    img.onerror = () => setLogo(null);
    img.src = LOGO_SRC;
  }, []);

  // small previews of each frame in the picker
  useEffect(() => {
    if (!fontsReady) return;
    const out = {};
    const scale = layout === 'strip' ? 0.14 : 0.1;
    for (const f of FRAMES) {
      const big = document.createElement('canvas');
      composeStrip(big, { shots: [], frame: f, filter: 'none', layout, caption: f.suggestCaption || 'PHOTOBOOTH', date: '', fontFamily, logo });
      const small = document.createElement('canvas');
      small.width = Math.round(big.width * scale);
      small.height = Math.round(big.height * scale);
      small.getContext('2d').drawImage(big, 0, 0, small.width, small.height);
      out[f.id] = small.toDataURL('image/png');
    }
    setFrameThumbs(out);
  }, [fontsReady, layout, fontFamily, logo]);

  // redraw the final strip whenever an option changes
  useEffect(() => {
    if (phase !== 'review' || !canvasRef.current) return;
    composeStrip(canvasRef.current, { shots, frame, filter: filter.css, layout, caption, date: dateText, fontFamily, logo });
  }, [phase, shots, frame, filter.css, layout, caption, dateText, fontFamily, fontsReady, logo]);

  // live frame preview (setup + shooting): the frame is drawn with transparent photo holes,
  // and live <video> / captured shots sit underneath
  useEffect(() => {
    if ((phase !== 'setup' && phase !== 'shooting') || !previewRef.current) return;
    composeStrip(previewRef.current, { shots: [], frame, filter: 'none', layout, caption, date: dateText, fontFamily, logo, holes: true });
  }, [phase, frame, layout, caption, dateText, fontFamily, fontsReady, logo]);

  // 90-second editing window, then lock the result
  useEffect(() => {
    if (phase !== 'review') return;
    const deadline = Date.now() + EDIT_SECONDS * 1000;
    setTimeLeft(EDIT_SECONDS);
    const id = setInterval(() => {
      const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setTimeLeft(left);
      if (left <= 0) {
        clearInterval(id);
        finalizeRef.current?.();
      }
    }, 250);
    return () => clearInterval(id);
  }, [phase]);

  // picking a company frame swaps in its suggested caption (only if the user hasn't typed their own)
  const pickFrame = (f) => {
    setFrameId(f.id);
    const suggestions = ['PHOTOBOOTH', ...FRAMES.map((x) => x.suggestCaption).filter(Boolean)];
    if (suggestions.includes(caption.trim())) setCaption(f.suggestCaption || 'PHOTOBOOTH');
  };

  /* ---------------- shooting ---------------- */
  const beep = (freq, dur = 0.12) => {
    const ac = audioRef.current;
    if (!ac || !sound) return;
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = 'sine';
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.15, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
    o.connect(g).connect(ac.destination);
    o.start();
    o.stop(ac.currentTime + dur);
  };

  const startSession = async () => {
    const v = videoRef.current;
    if (!v || camState !== 'ready') return;
    if (!audioRef.current && typeof AudioContext !== 'undefined') audioRef.current = new AudioContext();
    audioRef.current?.resume().catch(() => { });

    cancelRef.current = false;
    setPlaced([]);
    setSelected(null);
    setShots([]);
    setThumbsOfShots([]);
    setPhase('shooting');

    const taken = [];
    const thumbs = [];
    const clipJobs = [];
    clipsRef.current = null;
    clipMirrorRef.current = mirror;
    for (let i = 0; i < TOTAL_SHOTS; i++) {
      setShotIndex(i);
      // record the countdown so the video shows each pose "coming alive"
      const clip = VIDEO_ENABLED ? startClip(streamRef.current) : null;
      for (let s = COUNTDOWN_SEC; s > 0; s--) {
        setCountdown(s);
        beep(s === 1 ? 880 : 520);
        await sleep(1000);
        if (cancelRef.current) {
          clip?.stop();
          setCountdown(0);
          setShots([]);
          setThumbsOfShots([]);
          setPhase('setup');
          return;
        }
      }
      setCountdown(0);
      const shot = grabFrame(v, mirror);
      clipJobs.push(clip ? clip.stop() : Promise.resolve(null));
      taken.push(shot);
      thumbs.push(shot.toDataURL('image/jpeg', 0.6));
      setShots([...taken]);
      setThumbsOfShots([...thumbs]);
      setFlashKey((k) => k + 1);
      beep(1400, 0.08);
      await sleep(700);
    }
    clipsRef.current = Promise.all(clipJobs);
    setPhase('review');
    setTab('sticker');
  };

  const cancelSession = () => {
    cancelRef.current = true;
  };

  const retake = () => {
    if (finalUrl) URL.revokeObjectURL(finalUrl);
    setFinalUrl(null);
    if (video.url) URL.revokeObjectURL(video.url);
    setVideo({ state: 'idle' });
    setDoneView('photo');
    videoJobRef.current = null;
    clipsRef.current = null;
    finalCanvasRef.current = null;
    finalizingRef.current = false;
    sessionRef.current += 1;
    setQr({ state: 'idle' });
    setPhase('setup');
    setShots([]);
    setThumbsOfShots([]);
    setPlaced([]);
    setSelected(null);
    setTab('frame');
  };

  /* ---------------- stickers ---------------- */
  const addSticker = (sid) => {
    const uid = Math.random().toString(36).slice(2, 9);
    const base = layout === 'strip' ? 0.3 : 0.14;
    setPlaced((p) => [...p, { uid, sid, x: 0.3 + Math.random() * 0.4, y: 0.25 + Math.random() * 0.5, size: base, rot: Math.round((Math.random() - 0.5) * 30) }]);
    setSelected(uid);
  };

  const updatePlaced = (uid, patch) => setPlaced((list) => list.map((p) => (p.uid === uid ? { ...p, ...patch } : p)));
  const removePlaced = (uid) => {
    setPlaced((list) => list.filter((p) => p.uid !== uid));
    setSelected(null);
  };

  const onStickerDown = (e, p) => {
    e.stopPropagation();
    e.preventDefault();
    setSelected(p.uid);
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { uid: p.uid, mode: 'move', startX: e.clientX, startY: e.clientY, ox: p.x, oy: p.y, size: p.size, rot: p.rot, cx: 0, cy: 0, dist: 1, ang: 0 };
  };

  const onHandleDown = (e, p) => {
    e.stopPropagation();
    e.preventDefault();
    const rect = boardRef.current.getBoundingClientRect();
    const cx = rect.left + p.x * rect.width;
    const cy = rect.top + p.y * rect.height;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      uid: p.uid, mode: 'xform', startX: e.clientX, startY: e.clientY, ox: p.x, oy: p.y, size: p.size, rot: p.rot, cx, cy,
      dist: Math.max(8, Math.hypot(e.clientX - cx, e.clientY - cy)),
      ang: Math.atan2(e.clientY - cy, e.clientX - cx),
    };
  };

  const onBoardMove = (e) => {
    const d = dragRef.current;
    if (!d || !boardRef.current) return;
    const rect = boardRef.current.getBoundingClientRect();
    if (d.mode === 'move') {
      const x = Math.min(1, Math.max(0, d.ox + (e.clientX - d.startX) / rect.width));
      const y = Math.min(1, Math.max(0, d.oy + (e.clientY - d.startY) / rect.height));
      updatePlaced(d.uid, { x, y });
    } else {
      const dist = Math.hypot(e.clientX - d.cx, e.clientY - d.cy);
      const ang = Math.atan2(e.clientY - d.cy, e.clientX - d.cx);
      const size = Math.min(1.2, Math.max(0.04, (d.size * dist) / d.dist));
      updatePlaced(d.uid, { size, rot: d.rot + ((ang - d.ang) * 180) / Math.PI });
    }
  };

  const onBoardUp = () => {
    dragRef.current = null;
  };

  useEffect(() => {
    const onKey = (e) => {
      if (!selected) return;
      const t = e.target;
      if (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA') return;
      if (e.key === 'Delete' || e.key === 'Backspace') {
        setPlaced((list) => list.filter((p) => p.uid !== selected));
        setSelected(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selected]);

  /* ---------------- download ---------------- */
  const renderFinal = async () => {
    const c = document.createElement('canvas');
    composeStrip(c, { shots, frame, filter: filter.css, layout, caption, date: dateText, fontFamily, logo });
    await drawStickers(c);
    return c;
  };

  const drawStickers = async (c) => {
    const ctx = c.getContext('2d');
    for (const p of placed) {
      const defn = STICKERS.find((s) => s.id === p.sid);
      const img = stickerImgs.current[p.sid];
      if (!defn || !img) continue;
      await img.decode().catch(() => { });
      const w = p.size * c.width;
      const h = w / defn.ar;
      ctx.save();
      ctx.translate(p.x * c.width, p.y * c.height);
      ctx.rotate((p.rot * Math.PI) / 180);
      ctx.drawImage(img, -w / 2, -h / 2, w, h);
      ctx.restore();
    }
  };

  // record the frame video: the 4 countdown clips play in their slots, then it ends on the finished photo
  const makeVideo = () => {
    const session = sessionRef.current;
    const job = (async () => {
      if (!VIDEO_ENABLED || !videoSupported() || !clipsRef.current) return null;
      const clips = await clipsRef.current;
      if (clips.some((c) => !c)) return null;
      const overlay = document.createElement('canvas');
      composeStrip(overlay, { shots: [], frame, filter: 'none', layout, caption, date: dateText, fontFamily, logo, holes: true });
      // stickers are for the photo only — the video shows the frame and clips without them
      const still = document.createElement('canvas');
      composeStrip(still, { shots, frame, filter: filter.css, layout, caption, date: dateText, fontFamily, logo });
      return renderVideo({
        clips,
        layout,
        overlay,
        still,
        filterCss: filter.css,
        mirror: clipMirrorRef.current,
        maxClipSec: COUNTDOWN_SEC + 1,
        holdSec: VIDEO_HOLD_SEC,
        isCancelled: () => session !== sessionRef.current,
      });
    })();
    setVideo({ state: 'making' });
    videoJobRef.current = job.catch(() => null);
    job.then(
      (r) => {
        if (session !== sessionRef.current) return;
        setVideo(r ? { state: 'ready', url: URL.createObjectURL(r.blob), blob: r.blob, ext: r.ext } : { state: 'unsupported' });
      },
      (e) => {
        if (session !== sessionRef.current) return;
        setVideo({ state: 'error', error: e?.message || 'unknown' });
      },
    );
  };

  // bake frame + stickers into the final image and switch to the download-only page
  const finalize = async () => {
    if (finalizingRef.current) return;
    finalizingRef.current = true;
    setSelected(null);
    const c = await renderFinal();
    finalCanvasRef.current = c;
    c.toBlob((blob) => {
      if (blob) setFinalUrl(URL.createObjectURL(blob));
      setPhase('done');
      makeVideo();
      if (QR_ENABLED) uploadForQr();
    }, 'image/png');
  };
  finalizeRef.current = finalize;

  const postFile = async (endpoint, blob) => {
    const res = await fetch(new URL(endpoint, location.href), {
      method: 'POST',
      headers: { 'Content-Type': blob.type },
      body: blob,
      credentials: 'same-origin',
    });
    const data = await res.json().catch(() => ({}));
    return { res, data };
  };

  // send the finished photo (JPEG) — and then the video — to the server, then show a QR code linking to photo.html?id=...
  const uploadForQr = async () => {
    const c = finalCanvasRef.current;
    if (!c) return;
    const session = sessionRef.current;
    setQr({ state: 'uploading' });
    try {
      const blob = await new Promise((resolve) => c.toBlob(resolve, 'image/jpeg', 0.92));
      if (!blob) throw new Error('สร้างไฟล์รูปไม่สำเร็จ');
      let res = null;
      let data = {};
      let endpoint = UPLOAD_URLS[0];
      for (const u of UPLOAD_URLS) {
        endpoint = u;
        ({ res, data } = await postFile(u, blob));
        // 404/405 = this server doesn't have that endpoint -> try the next one
        if (res.status !== 404 && res.status !== 405) break;
      }
      if (!res.ok || !/^[a-f0-9]{32}$/.test(data.id || '')) throw new Error(data.error || `HTTP ${res.status}`);
      if (session !== sessionRef.current) return;
      const id = data.id;

      // attach the video to the same id (the QR waits for it so the guest gets both)
      let hasVideo = false;
      if (videoJobRef.current) {
        setQr({ state: 'uploading', step: 'video' });
        const vid = await videoJobRef.current;
        if (session !== sessionRef.current) return;
        if (vid) {
          try {
            const r = await postFile(`${endpoint}?id=${id}`, vid.blob);
            hasVideo = r.res.ok;
          } catch {
            /* photo-only QR is still fine */
          }
        }
      }
      if (session !== sessionRef.current) return;
      setQr({ state: 'ready', hasVideo, url: new URL(`${PHOTO_PAGE}?id=${id}`, location.href).href });
    } catch (e) {
      if (session !== sessionRef.current) return;
      setQr({ state: 'error', error: e?.message || 'unknown' });
    }
  };

  const downloadStrip = async () => {
    setBusy(true);
    try {
      saveCanvas(finalCanvasRef.current || (await renderFinal()), `photobooth-${stamp()}.png`);
    } finally {
      setBusy(false);
    }
  };

  const downloadVideo = () => {
    if (video.state === 'ready') saveBlob(video.blob, `photobooth-${stamp()}.${video.ext}`);
  };

  const downloadSingles = async () => {
    setBusy(true);
    const st = stamp();
    for (let i = 0; i < shots.length; i++) {
      saveCanvas(bakeFilter(shots[i], filter.css), `photobooth-${st}-${i + 1}.png`);
      await sleep(400);
    }
    setBusy(false);
  };

  /* ---------------- UI ---------------- */
  const isShooting = phase === 'setup' || phase === 'shooting';
  const L = getLayout(layout);
  // give every preview <video> the same camera stream (re-checked on each render)
  const attachStream = (el) => {
    const s = streamRef.current;
    if (el && s && el.srcObject !== s) {
      el.srcObject = s;
      el.play().catch(() => { });
    }
  };
  const tabs = [
    { id: 'frame', label: '🖼️ กรอบ' },
    { id: 'filter', label: '🎨 ฟิลเตอร์' },
    { id: 'sticker', label: '⭐ สติกเกอร์' },
    { id: 'text', label: '✏️ ข้อความ' },
  ];
  const selectedSticker = placed.find((p) => p.uid === selected) ?? null;
  const hasVideoFeature = VIDEO_ENABLED && video.state !== 'idle' && video.state !== 'unsupported';

  return (
    <main className="app">
      <div className="lights" aria-hidden="true">
        {Array.from({ length: 28 }, (_, i) => (
          <i key={i} style={{ animationDelay: `${(i % 7) * 0.35}s` }} />
        ))}
      </div>
      <header className="top">
        <img className="float-ghost g1" src={stickerSrc(STICKERS.find((s) => s.id === 'ghost-hat'))} alt="" aria-hidden="true" />
        <img className="float-ghost g2" src={stickerSrc(STICKERS.find((s) => s.id === 'ghost-lady'))} alt="" aria-hidden="true" />
        <img className="float-ghost g3" src={stickerSrc(STICKERS.find((s) => s.id === 'ghost-mask'))} alt="" aria-hidden="true" />
        <p className="eyebrow">SEAGATE RISE TOGETHER 2027</p>
        <h1>
          Ghost <span>Carnival</span> Photobooth
        </h1>
        <p>ถ่าย {TOTAL_SHOTS} รูปต่อเนื่อง รูปละ {COUNTDOWN_SEC} วินาที · แต่งกรอบ ฟิลเตอร์ สติกเกอร์</p>
      </header>

      <div className="layout">
        <section className="stage">
          <div className={`shoot-area ${layout} ${isShooting ? '' : 'hidden'}`}>
            {/* camera: kept mounted (photos are grabbed from this <video>); the live frame preview below
                is the main view, so this box is only visible while the camera is loading or has an error */}
            <div className={`camera ${camState === 'ready' ? 'offscreen' : ''}`}>
              <video
                ref={videoRef}
                playsInline
                muted
                style={{ filter: filter.css, transform: mirror ? 'scaleX(-1)' : 'none' }}
              />
              {camState === 'loading' && <div className="cam-msg">กำลังเปิดกล้อง…</div>}
              {camState === 'error' && (
                <div className="cam-msg error">
                  <p>{camError}</p>
                  <button className="btn" onClick={startCamera}>ลองอีกครั้ง</button>
                </div>
              )}
            </div>

            {/* live preview of the chosen frame: live camera in empty slots, captured shots in filled ones.
                Same width as the edit / finished image. */}
            <div className={`preview-wrap ${layout}`}>
              <p className="preview-label">ตัวอย่างกรอบ · <b>{frame.name}</b></p>
              <div className={`live-preview ${layout}`} style={{ aspectRatio: `${L.W} / ${L.H}` }}>
                {L.rects.map((r, i) => (
                  <div
                    key={i}
                    className={`pv-slot ${phase === 'shooting' && i === shotIndex ? 'active' : ''}`}
                    style={{
                      left: `${(r.x / L.W) * 100}%`,
                      top: `${(r.y / L.H) * 100}%`,
                      width: `${(r.w / L.W) * 100}%`,
                      height: `${(r.h / L.H) * 100}%`,
                      borderRadius: `${(frame.radius / r.w) * 100}% / ${(frame.radius / r.h) * 100}%`,
                    }}
                  >
                    {thumbsOfShots[i] ? (
                      <img src={thumbsOfShots[i]} alt={`รูปที่ ${i + 1}`} style={{ filter: filter.css }} />
                    ) : (
                      <video
                        ref={attachStream}
                        playsInline
                        muted
                        autoPlay
                        style={{ filter: filter.css, transform: mirror ? 'scaleX(-1)' : 'none' }}
                      />
                    )}
                  </div>
                ))}
                <canvas ref={previewRef} className="pv-frame" />
                {phase === 'shooting' && (
                  <>
                    <div className="shot-label">รูปที่ {shotIndex + 1} / {TOTAL_SHOTS}</div>
                    {countdown > 0 && (
                      <div key={`${shotIndex}-${countdown}`} className="countdown">
                        {countdown}
                      </div>
                    )}
                  </>
                )}
                {flashKey > 0 && <div key={flashKey} className="flash" />}
              </div>
            </div>

            <div className="actions">
              {phase === 'setup' ? (
                <button className="btn primary big" onClick={startSession} disabled={camState !== 'ready'}>
                  เริ่มถ่ายรูป
                </button>
              ) : (
                <button className="btn danger" onClick={cancelSession}>ยกเลิก</button>
              )}
            </div>
          </div>

          {phase === 'review' && (
            <>
              <div className={`edit-timer ${timeLeft <= 10 ? 'warn' : ''}`} role="timer" aria-live="polite">
                <span>
                  ⏱ เหลือเวลาแต่งรูป <b>{formatClock(timeLeft)}</b>
                </span>
                <div className="bar">
                  <i style={{ width: `${(timeLeft / EDIT_SECONDS) * 100}%` }} />
                </div>
              </div>
              <div
                ref={boardRef}
                className={`board ${layout}`}
                onPointerMove={onBoardMove}
                onPointerUp={onBoardUp}
                onPointerCancel={onBoardUp}
                onPointerDown={() => setSelected(null)}
              >
                <canvas ref={canvasRef} className="result" />
                {placed.map((p) => {
                  const s = STICKERS.find((x) => x.id === p.sid);
                  const isSel = p.uid === selected;
                  return (
                    <div
                      key={p.uid}
                      className={`placed ${isSel ? 'sel' : ''}`}
                      style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%`, width: `${p.size * 100}%`, transform: `translate(-50%, -50%) rotate(${p.rot}deg)` }}
                      onPointerDown={(e) => onStickerDown(e, p)}
                    >
                      <img src={stickerSrc(s)} alt={s.name} draggable={false} />
                      {isSel && (
                        <>
                          <button
                            className="h del"
                            title="ลบ"
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={() => removePlaced(p.uid)}
                          >
                            ×
                          </button>
                          <span className="h xf" title="ลากเพื่อย่อ/ขยาย/หมุน" onPointerDown={(e) => onHandleDown(e, p)}>
                            ↻
                          </span>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
              <div className="actions">
                <button className="btn primary big" onClick={finalize}>
                  ✓ แต่งเสร็จแล้ว
                </button>
                <button className="btn ghost" onClick={retake}>
                  ถ่ายใหม่
                </button>
              </div>
            </>
          )}

          {phase === 'done' && (
            <div className="final">
              <p className="final-title">🎉 รูปของคุณพร้อมแล้ว!</p>
              {hasVideoFeature && (
                <div className="seg view-toggle">
                  <button className={doneView === 'photo' ? 'on' : ''} onClick={() => setDoneView('photo')}>
                    🖼️ รูป
                  </button>
                  <button className={doneView === 'video' ? 'on' : ''} onClick={() => setDoneView('video')}>
                    🎬 วิดีโอ
                  </button>
                </div>
              )}
              {doneView === 'video' && hasVideoFeature ? (
                video.state === 'ready' ? (
                  <video className={`final-img ${layout}`} src={video.url} autoPlay loop muted playsInline />
                ) : video.state === 'error' ? (
                  <p className="qr-error">สร้างวิดีโอไม่สำเร็จ [{video.error}]</p>
                ) : (
                  <div className="qr-wait">
                    <span className="spinner" aria-hidden="true" />
                    <p>กำลังสร้างวิดีโอ…</p>
                  </div>
                )
              ) : (
                finalUrl && <img className={`final-img ${layout}`} src={finalUrl} alt="รูปที่แต่งเสร็จแล้ว" />
              )}
              <div className="actions">
                <button className="btn primary big" onClick={downloadStrip} disabled={busy}>
                  ⬇ ดาวน์โหลดรูป
                </button>
                {hasVideoFeature && (
                  <button className="btn primary big" onClick={downloadVideo} disabled={video.state !== 'ready'}>
                    {video.state === 'making' ? '⏳ กำลังสร้างวิดีโอ…' : '🎬 ดาวน์โหลดวิดีโอ'}
                  </button>
                )}
                <button className="btn" onClick={downloadSingles} disabled={busy}>
                  ดาวน์โหลดแยก 4 รูป
                </button>
                <button className="btn ghost" onClick={retake}>
                  เริ่มใหม่ (คนถัดไป)
                </button>
              </div>
            </div>
          )}
        </section>

        <aside className={`panel ${phase === 'done' ? 'is-done' : ''}`}>
          {phase === 'done' ? (
            <div className="locked">
              {QR_ENABLED && (
                <div className="qr-card">
                  <h3>📱 สแกนเพื่อโหลด{qr.state === 'ready' && qr.hasVideo ? 'รูป + วิดีโอ' : 'รูป'}</h3>
                  {qr.state === 'uploading' && (
                    <div className="qr-wait">
                      <span className="spinner" aria-hidden="true" />
                      <p>{qr.step === 'video' ? 'กำลังเตรียมวิดีโอ…' : 'กำลังเตรียม QR…'}</p>
                    </div>
                  )}
                  {qr.state === 'ready' && (
                    <>
                      <div className="qr-box">
                        <QrCode text={qr.url} size={240} />
                      </div>
                      <p className="qr-hint">เปิดกล้องมือถือแล้วสแกน · ลิงก์ใช้ได้ 7 วัน</p>
                    </>
                  )}
                  {qr.state === 'error' && (
                    <>
                      <p className="qr-error">สร้าง QR ไม่สำเร็จ — กดดาวน์โหลดจากเครื่องนี้แทนได้</p>
                      <p className="qr-detail">[{qr.error}]</p>
                      <button className="btn sm" onClick={uploadForQr}>ลองอีกครั้ง</button>
                    </>
                  )}
                </div>
              )}
              <p className="locked-note">🔒 หมดเวลาแต่งรูปแล้ว — แก้ไขเพิ่มไม่ได้ กด &quot;เริ่มใหม่&quot; สำหรับคนถัดไป</p>
            </div>
          ) : (
            <>
              <nav className="tabs">
                {tabs.map((t) => (
                  <button key={t.id} className={tab === t.id ? 'on' : ''} onClick={() => setTab(t.id)}>
                    {t.label}
                  </button>
                ))}
              </nav>

              {tab === 'frame' && (
                <div className="tab-body">
                  <h3>รูปแบบ</h3>
                  <div className="seg">
                    <button className={layout === 'grid' ? 'on' : ''} onClick={() => { setLayout('grid'); setPlaced([]); }}>
                      ตาราง 2×2
                    </button>   
                    <button className={layout === 'strip' ? 'on' : ''} onClick={() => { setLayout('strip'); setPlaced([]); }}>
                      แถบยาว 1×4
                    </button>
                  </div>

                  <div style={{height:"50vh", overflow:"scroll"}}>
                    {[
                      { group: 'ghost', title: 'กรอบผี 👻', badge: true },
                      { group: 'company', title: 'กรอบบริษัท (Seagate) 🏢' },
                      { group: 'genz', title: 'กรอบ Gen Z ✨' },
                      { group: 'classic', title: 'กรอบคลาสสิก' },
                    ].map((g) => (
                      <div key={g.group}>
                        <h3>{g.title}</h3>
                        <div className={`frames ${layout}`}>
                          {FRAMES.filter((f) => f.group === g.group).map((f) => (
                            <button key={f.id} className={`frame-opt ${frameId === f.id ? 'on' : ''}`} onClick={() => pickFrame(f)}>
                              {g.badge && <em className="badge">NEW</em>}
                              {frameThumbs[f.id] ? <img src={frameThumbs[f.id]} alt="" /> : <div className="ph" style={{ background: f.bg[0] }} />}
                              <span>{f.name}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>

                </div>
              )}

              {tab === 'filter' && (
                <div className="tab-body">
                  <h3>ฟิลเตอร์</h3>
                  <div className="filters">
                    {FILTERS.map((f) => (
                      <button key={f.id} className={`filter-opt ${filterId === f.id ? 'on' : ''}`} onClick={() => setFilterId(f.id)}>
                        <div className="sw" style={{ filter: f.css, backgroundImage: thumbsOfShots[0] ? `url(${thumbsOfShots[0]})` : undefined }} />
                        <span>{f.name}</span>
                      </button>
                    ))}
                  </div>
                  <p className="hint">ฟิลเตอร์แสดงผลสดบนกล้อง และเปลี่ยนได้แม้ถ่ายเสร็จแล้ว</p>
                </div>
              )}

              {tab === 'sticker' && (
                <div className="tab-body">
                  <h3>สติกเกอร์</h3>
                  {phase !== 'review' ? (
                    <p className="hint">ถ่ายรูปให้ครบ {TOTAL_SHOTS} รูปก่อน แล้วค่อยมาแปะสติกเกอร์บนรูปได้เลย</p>
                  ) : (
                    <>
                      <p className="hint">แตะเพื่อเพิ่ม · ลากเพื่อย้าย · ลากปุ่ม ↻ เพื่อย่อ/ขยาย/หมุน</p>
                      <div className="stickers">
                        {STICKERS.map((s) => (
                          <button key={s.id} className="sticker-opt" title={s.name} onClick={() => addSticker(s.id)}>
                            <img src={stickerSrc(s)} alt={s.name} />
                          </button>
                        ))}
                      </div>
                      {selectedSticker && (
                        <div className="sticker-tools">
                          <button className="btn sm" onClick={() => updatePlaced(selectedSticker.uid, { size: Math.min(1.2, selectedSticker.size * 1.15) })}>ขยาย ＋</button>
                          <button className="btn sm" onClick={() => updatePlaced(selectedSticker.uid, { size: Math.max(0.04, selectedSticker.size / 1.15) })}>ย่อ －</button>
                          <button className="btn sm" onClick={() => updatePlaced(selectedSticker.uid, { rot: selectedSticker.rot - 15 })}>⟲</button>
                          <button className="btn sm" onClick={() => updatePlaced(selectedSticker.uid, { rot: selectedSticker.rot + 15 })}>⟳</button>
                          <button className="btn sm danger" onClick={() => removePlaced(selectedSticker.uid)}>ลบ</button>
                        </div>
                      )}
                      {placed.length > 0 && (
                        <button className="btn sm ghost clear" onClick={() => { setPlaced([]); setSelected(null); }}>
                          ล้างสติกเกอร์ทั้งหมด
                        </button>
                      )}
                    </>
                  )}
                </div>
              )}

              {tab === 'text' && (
                <div className="tab-body">
                  <h3>ข้อความใต้รูป</h3>
                  <input className="input" value={caption} maxLength={28} onChange={(e) => setCaption(e.target.value)} placeholder="พิมพ์ข้อความ…" />
                  <label className="check">
                    <input type="checkbox" checked={showDate} onChange={(e) => setShowDate(e.target.checked)} /> แสดงวันที่
                  </label>
                  <h3>ตั้งค่า</h3>
                  <label className="check">
                    <input type="checkbox" checked={mirror} onChange={(e) => setMirror(e.target.checked)} disabled={phase === 'shooting'} /> กลับด้านภาพ (เหมือนกระจก)
                  </label>
                  <label className="check">
                    <input type="checkbox" checked={sound} onChange={(e) => setSound(e.target.checked)} /> เสียงนับถอยหลัง
                  </label>
                </div>
              )}
            </>
          )}
        </aside>
      </div>

      <footer className="foot">
        
      </footer>
    </main>
  );
}
