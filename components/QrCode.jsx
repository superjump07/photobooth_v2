'use client';

import { useMemo } from 'react';
import qrcode from 'qrcode-generator';

/** Renders `text` as a crisp SVG QR code (error correction M, 4-module quiet zone). */
export default function QrCode({ text, size = 240 }) {
  const { dim, path } = useMemo(() => {
    const qr = qrcode(0, 'M');
    qr.addData(text);
    qr.make();
    const n = qr.getModuleCount();
    const m = 4;
    let d = '';
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (qr.isDark(r, c)) d += `M${c + m} ${r + m}h1v1h-1z`;
      }
    }
    return { dim: n + m * 2, path: d };
  }, [text]);

  return (
    <svg
      viewBox={`0 0 ${dim} ${dim}`}
      width={size}
      height={size}
      shapeRendering="crispEdges"
      role="img"
      aria-label="QR code สำหรับดาวน์โหลดรูป"
      style={{ display: 'block', maxWidth: '100%', height: 'auto' }}
    >
      <rect width={dim} height={dim} fill="#ffffff" />
      <path d={path} fill="#14081f" />
    </svg>
  );
}
