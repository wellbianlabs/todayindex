import type { Metadata, Viewport } from 'next';
import './globals.css';
import { BRAND } from '@/config/brand';
import Providers from '@/components/Providers';

// 타이포그래피 — Wanted Sans Variable(본문·헤드라인, 친근·세련 한국 테크 프로덕트 무드)
// + Pretendard(폴백) + IBM Plex Mono(계기 캡션 소량).
// next/font/local 자가호스팅은 Phase 2 폰트 동봉 시 검토.
const WANTED_SANS_CSS =
  'https://cdn.jsdelivr.net/gh/wanteddev/wanted-sans@v1.0.3/packages/wanted-sans/fonts/webfonts/variable/complete/WantedSansVariable.min.css';
const PRETENDARD_CSS = 'https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css';
const PLEX_MONO_CSS = 'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600;700&display=swap';

const DESCRIPTION = '날씨를 생활·소비 언어로 번역한 동 단위 생활지수 57종. 예보는 케이웨더, 공식 지표는 기상청 실시간 기준.';

export const metadata: Metadata = {
  title: `${BRAND.name} — ${BRAND.tagline}`,
  description: DESCRIPTION,
  openGraph: {
    title: `${BRAND.name} — ${BRAND.tagline}`,
    description: DESCRIPTION,
    siteName: BRAND.name,
    locale: 'ko_KR',
    type: 'website',
  },
  twitter: {
    card: 'summary',
    title: `${BRAND.name} — ${BRAND.tagline}`,
    description: DESCRIPTION,
  },
};

export const viewport: Viewport = {
  themeColor: '#F8F9FA',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <head>
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href={WANTED_SANS_CSS} />
        <link rel="stylesheet" href={PRETENDARD_CSS} />
        <link rel="stylesheet" href={PLEX_MONO_CSS} />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
