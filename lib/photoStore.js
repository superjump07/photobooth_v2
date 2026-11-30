// Server-only photo storage used when the app runs on Node (npm run dev / dev:https / start).
// (On IIS the same job is done by public/upload.ashx.)
import { randomBytes } from 'node:crypto';
import { mkdir, readdir, stat, unlink, writeFile, readFile } from 'node:fs/promises';
import path from 'node:path';

/** Where photos are saved. Override with the PHOTO_DIR environment variable. */
export const PHOTO_DIR = process.env.PHOTO_DIR || path.join(process.cwd(), 'photos');
export const MAX_BYTES = 10 * 1024 * 1024; // 10 MB (photo)
export const MAX_VIDEO_BYTES = 30 * 1024 * 1024; // 30 MB (video)
export const KEEP_DAYS = 7; // older photos are deleted on the next upload
const VIDEO_WINDOW_MIN = 30; // a video can only be attached to a photo uploaded within this many minutes

const FILE_RE = /^[a-f0-9]{32}\.(jpg|mp4|webm)$/;
const ID_RE = /^[a-f0-9]{32}$/;

export const isId = (id) => ID_RE.test(id || '');

export function isJpeg(buf) {
  return buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
}

/** 'mp4' | 'webm' | null, from the file's magic bytes */
export function videoKind(buf) {
  if (buf.length > 12 && buf.toString('latin1', 4, 8) === 'ftyp') return 'mp4';
  if (buf.length > 4 && buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3) return 'webm';
  return null;
}

export async function savePhoto(buf) {
  await mkdir(PHOTO_DIR, { recursive: true });
  const id = randomBytes(16).toString('hex'); // 32 hex chars, not guessable
  await writeFile(path.join(PHOTO_DIR, `${id}.jpg`), buf);
  cleanup().catch(() => {});
  return id;
}

/** Attach a video to a freshly uploaded photo. Returns an error string, or null on success. */
export async function saveVideo(id, buf, ext) {
  if (!isId(id)) return 'bad id';
  try {
    const s = await stat(path.join(PHOTO_DIR, `${id}.jpg`));
    if (s.mtimeMs < Date.now() - VIDEO_WINDOW_MIN * 60 * 1000) return 'photo too old';
  } catch {
    return 'photo not found';
  }
  try {
    await writeFile(path.join(PHOTO_DIR, `${id}.${ext}`), buf, { flag: 'wx' }); // never overwrite
  } catch {
    return 'video already uploaded';
  }
  return null;
}

export async function readPhoto(file) {
  if (!FILE_RE.test(file)) return null;
  try {
    return await readFile(path.join(PHOTO_DIR, file));
  } catch {
    return null;
  }
}

async function cleanup() {
  const limit = Date.now() - KEEP_DAYS * 24 * 60 * 60 * 1000;
  for (const name of await readdir(PHOTO_DIR)) {
    if (!FILE_RE.test(name)) continue;
    const f = path.join(PHOTO_DIR, name);
    try {
      if ((await stat(f)).mtimeMs < limit) await unlink(f);
    } catch {
      /* ignore: try again next time */
    }
  }
}
