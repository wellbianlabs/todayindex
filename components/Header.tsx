'use client';
// 헤더 — 화이트 블러, 그라데이션 로고 마크 + 워드마크, 데스크톱 내비 + 지역 셀렉터 필.
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown } from 'lucide-react';
import { BRAND } from '@/config/brand';
import { TOKENS } from '@/config/tokens';
import { useWeather } from '@/lib/weather/client';
import { TABS } from './nav';

export default function Header() {
  const { regionCode, dongs, setRegion } = useWeather();
  const pathname = usePathname();
  const sidos = Array.from(new Set(dongs.map((d) => d.sido)));

  return (
    <header
      className="sticky top-0 z-20"
      style={{ background: 'rgba(255,255,255,0.9)', backdropFilter: 'blur(12px)', borderBottom: `1px solid ${TOKENS.hairline}` }}
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center gap-3">
        <Link href="/" className="flex items-center gap-2.5 min-w-0">
          {/* 로고 마크 — 인디고 그라데이션 웨이브 */}
          <span
            aria-hidden
            className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
            style={{ background: 'linear-gradient(135deg, #6D67F0 0%, #4F46E5 55%, #3B82F6 100%)' }}
          >
            <svg viewBox="0 0 20 20" className="w-4.5 h-4.5" width="18" height="18">
              <path d="M2 12 Q 6 7, 10 11 T 18 10" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
            </svg>
          </span>
          <span className="text-xl font-black tracking-tight whitespace-nowrap">{BRAND.name}</span>
        </Link>

        {/* 데스크톱 내비 — 중앙 */}
        <nav className="hidden sm:flex gap-1 mx-auto">
          {TABS.map(({ href, label }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className="text-sm font-bold px-4 py-2 rounded-full transition-colors duration-200"
                style={{
                  color: active ? TOKENS.primary : TOKENS.slate,
                  background: active ? 'rgba(79,70,229,0.08)' : 'transparent',
                }}
              >
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto sm:ml-0 relative">
          <select
            value={regionCode}
            onChange={(e) => setRegion(e.target.value)}
            aria-label="지역 선택 (동 단위)"
            className="appearance-none text-sm font-bold pl-3.5 pr-8 py-2 rounded-full bg-white border border-hairline shadow-card max-w-[180px] sm:max-w-[230px] truncate"
          >
            {sidos.map((sido) => (
              <optgroup key={sido} label={sido}>
                {dongs
                  .filter((d) => d.sido === sido)
                  .map((d) => (
                    <option key={d.code} value={d.code}>
                      {d.name.replace(`${sido} `, '')}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
          <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate" />
        </div>
      </div>
    </header>
  );
}
