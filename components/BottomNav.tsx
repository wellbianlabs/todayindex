'use client';
// 모바일(<640px) 하단 고정 탭 내비 3개 — 화이트 블러, 친근한 볼드 라벨.
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { TOKENS } from '@/config/tokens';
import { TABS } from './nav';

export default function BottomNav() {
  const pathname = usePathname();
  return (
    <nav
      className="sm:hidden fixed bottom-0 left-0 right-0 z-20"
      style={{ background: 'rgba(255,255,255,0.96)', backdropFilter: 'blur(10px)', borderTop: `1px solid ${TOKENS.hairline}` }}
    >
      <div className="grid grid-cols-3 h-[64px] pb-1">
        {TABS.map(({ href, label, Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className="relative flex flex-col items-center justify-center gap-1 transition-transform duration-150 active:scale-95"
              aria-current={active ? 'page' : undefined}
            >
              <Icon size={21} color={active ? TOKENS.ink : TOKENS.slate} strokeWidth={active ? 2.3 : 1.8} />
              <span className="text-[11px] font-semibold" style={{ color: active ? TOKENS.ink : TOKENS.slate }}>
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
