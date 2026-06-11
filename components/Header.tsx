'use client';
// 헤더 — sticky + backdrop-blur, 56px. 브랜드 워드마크 + 지역 셀렉터 + 데스크톱 탭.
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
      style={{ background: 'rgba(244,247,249,0.92)', backdropFilter: 'blur(8px)', borderBottom: `1px solid ${TOKENS.hairline}` }}
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center gap-3">
        <Link href="/" className="flex items-baseline gap-2.5 min-w-0">
          {/* 워드마크 — 세리프 디스플레이 */}
          <span className="font-display text-xl font-black tracking-tight">{BRAND.name}</span>
          <span className="hidden sm:inline text-[9px] font-mono text-slate" style={{ letterSpacing: 2 }}>
            {BRAND.wordmarkCaption}
          </span>
        </Link>

        <div className="ml-auto relative">
          <select
            value={regionName}
            onChange={(e) => setRegion(e.target.value)}
            aria-label="지역 선택"
            className="appearance-none text-xs pl-3 pr-7 py-2 rounded-md font-mono bg-surface border border-hairline"
          >
            {regions.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
          <ChevronDown size={13} className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-slate" />
        </div>

        <nav className="hidden sm:flex gap-1 ml-2">
          {TABS.map(({ href, label }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className="text-xs px-3 py-2 rounded-md font-mono transition-colors duration-200"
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
