import type { Metadata, Viewport } from 'next';
import { Cairo } from 'next/font/google';
import './globals.css';

// خط Cairo العربي
const cairo = Cairo({
  subsets: ['arabic', 'latin'],
  variable: '--font-cairo',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'كورة لايف | النتائج المباشرة',
  description:
    'تطبيق رياضي متكامل لعرض نتائج المباريات الحية، جداول الترتيب، الإحصائيات والتشكيلات لحظة بلحظة.',
  keywords: ['نتائج مباشرة', 'كرة القدم', 'مباريات اليوم', 'live scores'],
};

export const viewport: Viewport = {
  themeColor: '#0f172a',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl" className={cairo.variable}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
