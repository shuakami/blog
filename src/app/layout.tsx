import './style/global.css';
import './style/song.css';
import './style/notebook.css';
import './style/collection.css';
import './style/artwork.css';
import './style/motion.css';
import './style/album.css';
import './style/summer.css';
import './style/studio.css';
import './style/glass.css';
import './style/pages.css';
import './style/folio.css';
import './style/leaves.css';
import './style/orbit.css';
import '@/components/seasons/seasons.css';
import type { Metadata } from 'next';
import { Inter, Geist_Mono, Noto_Sans_SC } from 'next/font/google';
import { ThemeProvider } from 'next-themes';
import { Suspense } from 'react';
import { LoadingStage, WakeUp } from '@/components/pocket/Cat';
import Footer from '@/components/Footer';
import { LayoutClient } from '@/components/LayoutClient';
import { MusicPlayerProvider } from '@/hooks/use-music-player';
import { GlobalMusicPlayer } from '@/components/music/global-music-player';

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  style: ['normal', 'italic'],
  axes: ['opsz'],
  display: 'swap',
  preload: true,
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
  display: 'swap',
  preload: false,
});

const notoSansSC = Noto_Sans_SC({
  variable: '--font-noto-sans-sc',
  subsets: ['latin'],
  display: 'swap',
  preload: false,
});

// Site-wide deployment setting. Set SITE_SEASON=off to disable the seasonal layer.
const SITE_SEASON = process.env.SITE_SEASON ?? 'winter';

const SITE_DESCRIPTION = 'Notes on code, craft, and the small hours. Written by Shuakami.';

const SOCIAL_IMAGE = {
  url: 'https://sdjz.wiki/shuakami-social.jpg',
  width: 1200,
  height: 630,
  alt: 'Shuakami — a pixel cat riding a paper plane above the clouds',
};

export const metadata: Metadata = {
  title: {
    default: 'Shuakami',
    template: '%s, Shuakami',
  },
  description: SITE_DESCRIPTION,
  keywords: ['Shuakami', 'blog', 'engineering', 'open source', 'Next.js', 'design'],
  authors: [{ name: 'Shuakami', url: 'https://sdjz.wiki' }],
  creator: 'Shuakami',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://sdjz.wiki',
    title: 'Shuakami',
    description: SITE_DESCRIPTION,
    siteName: 'Shuakami',
    images: [SOCIAL_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Shuakami',
    description: SITE_DESCRIPTION,
    creator: '@luoxiaohei_',
    images: [SOCIAL_IMAGE],
  },
  icons: {
    icon: { url: '/shuakami-icon.png', sizes: '192x192', type: 'image/png' },
    apple: { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script src="https://stats.axtn.net/api/script.js" data-site-id="2dd9cfab9c53" defer />
      </head>
      <body data-season={SITE_SEASON} className={`${inter.variable} ${geistMono.variable} ${notoSansSC.variable} font-sans antialiased`}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <MusicPlayerProvider>
            <LoadingStage />
            <Suspense fallback={<WakeUp />}>
              <LayoutClient season={SITE_SEASON} footerContent={<Footer />}>{children}</LayoutClient>
            </Suspense>
            <GlobalMusicPlayer />
          </MusicPlayerProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
