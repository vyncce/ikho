import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'ikho — Web Radio Portal & Stream Manager',
  description:
    'High-fidelity web radio portal to listen to online stations, manage custom streams (MP3, AAC, HLS .m3u8), switch profiles, and export M3U8 & PDF playlists.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-slate-950 text-slate-100 antialiased selection:bg-indigo-500 selection:text-white">
        {children}
      </body>
    </html>
  );
}
