'use client';
// /biz 관리자 콘솔 레이아웃 — 일반 사용자 화면과 완전 분리된 크롬 + 인증 가드.
// 헤징·B2B 액션 등 사업자 콘텐츠는 이 영역에만 존재한다 (CLAUDE.md §5).
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { BRAND } from '@/config/brand';
import { TOKENS } from '@/config/tokens';
import { supabaseBrowser } from '@/lib/supabase/client';

type Gate = 'loading' | 'ok' | 'guest' | 'not-admin' | 'no-env';

const NAV = [
  { href: '/biz', label: '캠페인' },
  { href: '/biz/triggers', label: '트리거 콘솔' },
];

export default function BizLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isLogin = pathname === '/biz/login';
  const [gate, setGate] = useState<Gate>('loading');
  const [email, setEmail] = useState('');

  useEffect(() => {
    if (isLogin) {
      setGate('ok');
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const supabase = supabaseBrowser();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (cancelled) return;
        if (!user) {
          setGate('guest');
          router.replace('/biz/login');
          return;
        }
        setEmail(user.email ?? '');
        const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
        if (cancelled) return;
        setGate(profile?.role === 'admin' ? 'ok' : 'not-admin');
      } catch {
        if (!cancelled) setGate('no-env');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isLogin, pathname, router]);

  const signOut = async () => {
    await supabaseBrowser().auth.signOut();
    router.replace('/biz/login');
  };

  return (
    <div className="min-h-screen font-sans" style={{ background: '#101120', color: '#E8EAF3' }}>
      {/* 콘솔 헤더 */}
      <header className="sticky top-0 z-20" style={{ background: 'rgba(16,17,32,0.92)', backdropFilter: 'blur(10px)', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center gap-4">
          <Link href="/biz" className="flex items-center gap-2 min-w-0">
            <span className="text-[17px] font-black tracking-tight text-white">{BRAND.name}</span>
            <span className="text-[10px] font-black px-1.5 py-0.5 rounded" style={{ background: TOKENS.primary, color: '#fff', letterSpacing: 1 }}>
              BIZ
            </span>
          </Link>
          {!isLogin && (
            <nav className="flex gap-1">
              {NAV.map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  className="text-[13px] font-bold px-3 py-1.5 rounded-full transition-colors"
                  style={{ color: pathname === href ? '#fff' : '#8B90AD', background: pathname === href ? 'rgba(79,70,229,0.35)' : 'transparent' }}
                >
                  {label}
                </Link>
              ))}
            </nav>
          )}
          <div className="ml-auto flex items-center gap-3">
            {email && <span className="hidden sm:inline text-xs font-semibold text-white/50">{email}</span>}
            {!isLogin && gate === 'ok' && (
              <button type="button" onClick={signOut} className="text-xs font-bold px-3 py-1.5 rounded-full border border-white/15 text-white/70 hover:text-white transition-colors">
                로그아웃
              </button>
            )}
            <Link href="/" className="text-xs font-bold text-white/40 hover:text-white/80 transition-colors">
              사용자 화면 →
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        {gate === 'loading' && <div className="text-sm font-semibold text-white/50 py-20 text-center">권한 확인 중…</div>}
        {gate === 'not-admin' && (
          <div className="text-sm font-semibold text-white/70 py-20 text-center leading-relaxed">
            관리자 권한이 없는 계정입니다.
            <br />
            운영자에게 권한 부여를 요청하세요. (profiles.role = &apos;admin&apos;)
          </div>
        )}
        {gate === 'no-env' && (
          <div className="text-sm font-semibold text-white/70 py-20 text-center">Supabase 환경변수가 설정되지 않았습니다.</div>
        )}
        {(gate === 'ok' || isLogin) && gate !== 'not-admin' && children}
      </main>
    </div>
  );
}
