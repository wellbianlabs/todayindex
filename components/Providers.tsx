'use client';
// 앱 크롬 — 모든 라우트 공통 셸. 루트 레이아웃에 마운트되어 라우트 전환 시 유지된다.
import { RegionProvider } from '@/lib/weather/client';
import Header from './Header';
import BottomNav from './BottomNav';
import SiteFooter from './SiteFooter';

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <RegionProvider>
      <div className="min-h-screen bg-paper text-ink font-sans flex flex-col">
        <Header />
        <main className="w-full max-w-5xl mx-auto px-4 sm:px-6 pt-4 sm:pt-6 flex-1">{children}</main>
        <SiteFooter />
        <BottomNav />
      </div>
    </RegionProvider>
  );
}
