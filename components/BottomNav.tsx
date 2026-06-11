'use client';
// 모바일(<640px) 하단 고정 탭 내비 3개 — 블러 배경. 데스크톱에서는 숨김.
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { TOKENS } from '@/config/tokens';
import { TABS } from './nav';

export default function BottomNav() {
  const pathname = usePathname();
  return (
    <nav
      className="sm:hidden fixed bottom-0 left-0 right-0 z-20"
      style={{ background: 'rgba(255,255,255,0.96)', backdropFilter: 'blur(8px)', borderTop: `1px solid ${TOKENS.hairline}` }}
    >
      <div className="grid grid-cols-3 h-16 pb-1">
        {TABS.map(({ href, label, Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className="relative flex flex-col items-center justify-center gap-1 transition-transform duration-150 active:scale-95"
              aria-current={active ? 'page' : undefined}
            >
              {active && <span className="absolute top-0 w-8 h-0.5 rounded-full bg-ink" />}
              <Icon size={19} color={active ? TOKENS.ink : TOKENS.slate} strokeWidth={active ? 2.2 : 1.7} />
              <span className="text-[10px] font-mono" style={{ color: active ? TOKENS.ink : TOKENS.slate, fontWeight: active ? 700 : 400 }}>
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
