// POST /api/upload          — receives the finished photo (JPEG) and returns { id } for the QR code.
// POST /api/upload?id=<id>  — attaches the frame video (MP4/WebM) to that photo.
// Only active when running on Node (dev / dev:https / start). The ".server.js" extension keeps it
// out of the static IIS build (see pageExtensions in next.config.mjs).
import { MAX_BYTES, MAX_VIDEO_BYTES, isId, isJpeg, saveVideo, savePhoto, videoKind } from '@/lib/photoStore';

export async function POST(request) {
  const id = new URL(request.url).searchParams.get('id');
  const max = id ? MAX_VIDEO_BYTES : MAX_BYTES;
  const len = Number(request.headers.get('content-length') || 0);
  if (len > max) return Response.json({ error: 'file too large' }, { status: 413 });

  const buf = Buffer.from(await request.arrayBuffer());
  if (buf.length === 0 || buf.length > max) return Response.json({ error: 'file too large or empty' }, { status: 413 });

  if (id) {
    if (!isId(id)) return Response.json({ error: 'bad id' }, { status: 400 });
    const ext = videoKind(buf);
    if (!ext) return Response.json({ error: 'MP4/WebM only' }, { status: 415 });
    const err = await saveVideo(id, buf, ext);
    if (err) return Response.json({ error: err }, { status: err === 'video already uploaded' ? 409 : 404 });
    return Response.json({ id, video: ext });
  }

  if (!isJpeg(buf)) return Response.json({ error: 'JPEG only' }, { status: 415 });
  return Response.json({ id: await savePhoto(buf) });
}
