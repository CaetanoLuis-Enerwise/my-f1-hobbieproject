import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'F1 — The Greatest Project Ever | Interactive Engineering & Telemetry Platform',
  description: 'A premium digital Formula 1 engineering, history, driver, circuit, and race strategy telemetry platform.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-[#070709] text-zinc-100 min-h-screen selection:bg-red-600 selection:text-white`}
      >
        {children}
      </body>
    </html>
  );
}
