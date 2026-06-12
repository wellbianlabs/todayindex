'use client';
// 앱 크롬 — 일반 사용자 화면과 /biz 관리자 콘솔을 분리한다.
// /biz 는 자체 레이아웃(app/biz/layout.tsx)이 크롬을 제공하므로 공용 크롬을 씌우지 않는다.
import { usePathname } from 'next/navigation';
import { RegionProvider } from '@/lib/weather/client';
import Header from './Header';
import BottomNav from './BottomNav';
import SiteFooter from './SiteFooter';

export default function Providers({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isBiz = pathname?.startsWith('/biz');

  if (isBiz) {
    return <RegionProvider>{children}</RegionProvider>;
  }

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
