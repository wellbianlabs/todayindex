'use client';
// 헤더 — sticky 화이트 블러, 볼드 워드마크(오렌지 도트) + 지역 셀렉터 + 데스크톱 필 탭.
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown } from 'lucide-react';
import { BRAND } from '@/config/brand';
import { TOKENS } from '@/config/tokens';
import { useWeather } from '@/lib/weather/client';
import { TABS } from './nav';

export default function Header() {
  const { regionName, regions, setRegion } = useWeather();
  const pathname = usePathname();

  return (
    <header
      className="sticky top-0 z-20"
      style={{ background: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(10px)', borderBottom: `1px solid ${TOKENS.hairline}` }}
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center gap-3">
        <Link href="/" className="flex items-center gap-2 min-w-0">
          <span className="text-[21px] font-extrabold tracking-tight">
            {BRAND.name}
            <span aria-hidden style={{ color: TOKENS.heat }}>
              .
            </span>
          </span>
          <span className="hidden sm:inline text-[9px] font-mono text-slate" style={{ letterSpacing: 1.6 }}>
            {BRAND.wordmarkCaption}
          </span>
        </Link>

        <div className="ml-auto relative">
          <select
            value={regionName}
            onChange={(e) => setRegion(e.target.value)}
            aria-label="지역 선택"
            className="appearance-none text-[13px] font-semibold pl-3.5 pr-8 py-2 rounded-full bg-paper border border-hairline"
          >
            {regions.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
          <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate" />
        </div>

        <nav className="hidden sm:flex gap-1 ml-1">
          {TABS.map(({ href, label }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className="text-[13px] font-semibold px-3.5 py-2 rounded-full transition-colors duration-200"
                style={{ background: active ? TOKENS.ink : 'transparent', color: active ? '#fff' : TOKENS.slate }}
              >
                {label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
