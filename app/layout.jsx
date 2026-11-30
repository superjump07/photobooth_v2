import { kanit } from './fonts';
import './globals.css';

export const metadata = {
  title: 'Ghost Carnival Photobooth — ปาร์ตี้ผีหน้ากาก',
  description: 'ถ่ายรูป 4 ช็อต เลือกกรอบ ฟิลเตอร์ สติกเกอร์ แล้วดาวน์โหลดได้ทันที',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#14081f',
};

export default function RootLayout({ children }) {
  return (
    <html lang="th">
      <body className={kanit.className}>{children}</body>
    </html>
  );
}
