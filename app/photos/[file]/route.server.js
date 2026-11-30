// GET /photos/<id>.jpg|.mp4|.webm — serves an uploaded photo / video (used by public/photo.html, the page the QR opens).
// Only active when running on Node; on IIS the real ./photos folder is served directly.
// Supports Range requests — iPhone Safari won't play a video without them.
import { readPhoto } from '@/lib/photoStore';

const TYPES = { jpg: 'image/jpeg', mp4: 'video/mp4', webm: 'video/webm' };

export async function GET(request, { params }) {
  const { file } = await params;
  const data = await readPhoto(file);
  if (!data) return new Response('Not found', { status: 404 });
  const size = data.length;
  const headers = {
    'Content-Type': TYPES[file.split('.').pop()],
    'Cache-Control': 'private, max-age=86400',
    'X-Content-Type-Options': 'nosniff',
    'Accept-Ranges': 'bytes',
  };

  const m = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('range') || '');
  if (m && (m[1] || m[2])) {
    let start, end;
    if (m[1]) {
      start = Number(m[1]);
      end = m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
    } else {
      start = Math.max(0, size - Number(m[2]));
      end = size - 1;
    }
    if (start >= size || start > end) {
      return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
    }
    return new Response(data.subarray(start, end + 1), {
      status: 206,
      headers: { ...headers, 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': String(end - start + 1) },
    });
  }
  return new Response(data, { headers: { ...headers, 'Content-Length': String(size) } });
}
