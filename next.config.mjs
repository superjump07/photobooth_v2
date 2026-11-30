import os from 'node:os';

// Allow opening the dev server from other devices on the LAN (phone / tablet / another PC)
// via this machine's own IP addresses, e.g. https://10.x.x.x:3000
const lanIPs = Object.values(os.networkInterfaces())
  .flat()
  .filter((n) => n && n.family === 'IPv4' && !n.internal)
  .map((n) => n.address);

// Two ways to run the photobooth:
//  - Node (npm run dev / dev:https / build:node + start): the QR upload is handled by
//    app/api/upload/route.server.js and photos are served by app/photos/[file]/route.server.js.
//  - IIS static files (npm run build / build:iis, STATIC_EXPORT=1): plain files in ./out, and the
//    QR upload is handled by public/upload.ashx (ASP.NET). Route handlers can't exist in a static
//    export, so the ".server.js" files are only treated as routes in Node mode.
const STATIC_EXPORT = process.env.STATIC_EXPORT === '1';

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: STATIC_EXPORT ? 'export' : undefined,
  pageExtensions: STATIC_EXPORT ? ['jsx', 'js'] : ['server.js', 'jsx', 'js'],
  // Hosting in a subfolder (e.g. https://server/PHOTOBOOTH/)? `npm run build:iis` sets BASE_PATH=/PHOTOBOOTH
  basePath: process.env.BASE_PATH || '',
  allowedDevOrigins: lanIPs,
};

export default nextConfig;
