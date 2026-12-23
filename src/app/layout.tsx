import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'SALAM MOTORSPORTS | Precision Automotive Engineering & Diagnostics',
  description: 'Interactive 3D telemetry, ECU calibration, PPF protection, and instant service bay reservations.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-[#090B0E] text-white antialiased">{children}</body>
    </html>
  );
}
