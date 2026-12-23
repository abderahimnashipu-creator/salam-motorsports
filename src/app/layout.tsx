import type { Metadata } from 'next';
import { Cormorant_Garamond, Inter } from 'next/font/google';
import './globals.css';

const serif = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-serif',
});

const sans = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
});

export const metadata: Metadata = {
  title: 'SALAM MOTORSPORTS | Where Mechanical Mastery Meets Digital Precision',
  description: 'Interactive 3D vehicle diagnostics, laser-scanned PPF aero protection, and bespoke powertrain calibration.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body className="bg-[#090B0E] text-white font-sans antialiased">{children}</body>
    </html>
  );
}
