import type { Metadata } from 'next';
import { Inter, Cairo } from 'next/font/google';
import './globals.css';
import { DEMO_CONFIG } from '@/config/demo';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const cairo = Cairo({ subsets: ['arabic'], variable: '--font-cairo' });

export const metadata: Metadata = {
  title: `${DEMO_CONFIG.brandName[DEMO_CONFIG.defaultLang]} — Live Preview`,
  description: DEMO_CONFIG.tagline[DEMO_CONFIG.defaultLang],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang={DEMO_CONFIG.defaultLang} className={`${inter.variable} ${cairo.variable}`}>
      <body className="bg-slate-950 text-slate-100 antialiased">
        {children}
      </body>
    </html>
  );
}
