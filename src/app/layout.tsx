import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'ikho — Portail Radio Web & Gestionnaire de Flux',
  description:
    'Portail haute fidélité pour écouter vos radios en ligne préférées, gérer vos flux personnalisés (MP3, AAC, HLS .m3u8) et exporter vos playlists M3U8 & PDF.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className="dark">
      <body className="min-h-screen bg-slate-950 text-slate-100 antialiased selection:bg-indigo-500 selection:text-white">
        {children}
      </body>
    </html>
  );
}
