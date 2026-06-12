'use client';
// 다크 푸터 밴드 — 뉴스레터 구독(준비 중) + 특징 3종 + 브랜드/링크/고지.
// 전역 고지 문구는 절대 규칙(CLAUDE.md §4-a) — 어떤 리팩토링에서도 제거 금지.
import { useState } from 'react';
import Link from 'next/link';
import { Database, RefreshCw, BellRing } from 'lucide-react';
import { BRAND } from '@/config/brand';
import { TOKENS } from '@/config/tokens';
import { TABS } from './nav';

const FEATURES = [
  { Icon: Database, title: '이중 데이터 소스', body: `예보는 ${BRAND.forecastPartner}, 공식 지표는 ${BRAND.officialSource} 실시간 기준으로 제공합니다.` },
  { Icon: RefreshCw, title: '매일 업데이트', body: '동 단위 기상 데이터로 57종 지수를 매일 새로 계산합니다.' },
  { Icon: BellRing, title: '맞춤형 알림', body: '관심 지수만 골라 받는 알림 기능을 준비하고 있어요.' },
];

export default function SiteFooter() {
  const [msg, setMsg] = useState('');

  return (
    <footer className="mt-14" style={{ background: TOKENS.navy }}>
      {/* 뉴스레터 밴드 */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-10 pb-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <h2 className="text-white text-xl sm:text-2xl font-extrabold tracking-tight leading-snug">
            매일 아침, {BRAND.name}를
            <br />
            이메일로 받아보세요
          </h2>
          <form
            className="mt-5 flex gap-2 max-w-md"
            onSubmit={(e) => {
              e.preventDefault();
              setMsg('구독 기능을 준비 중이에요. 조금만 기다려주세요!');
            }}
          >
            <input
              type="email"
              required
              placeholder="이메일 주소 입력"
              aria-label="이메일 주소"
              className="flex-1 min-w-0 text-sm font-medium px-4 py-3 rounded-xl bg-white/10 text-white placeholder:text-white/40 border border-white/15 focus:outline-none focus:border-white/40"
            />
            <button
              type="submit"
              className="shrink-0 text-sm font-bold text-white px-5 py-3 rounded-xl transition-transform duration-150 active:scale-95"
              style={{ background: TOKENS.primary }}
            >
              구독하기
            </button>
          </form>
          {msg && <p className="text-white/70 text-[13px] font-medium mt-2.5">{msg}</p>}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 content-center">
          {FEATURES.map(({ Icon, title, body }) => (
            <div key={title}>
              <span className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center mb-2.5">
                <Icon size={17} color="#fff" strokeWidth={1.9} />
              </span>
              <div className="text-white text-sm font-bold">{title}</div>
              <p className="text-white/60 text-xs font-medium leading-relaxed mt-1">{body}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 하단 — 브랜드/링크/고지 */}
      <div className="border-t border-white/10">
        {/* 모바일 하단 내비 가림 방지 패딩 */}
        <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-7 pb-24 sm:pb-7">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <span className="text-white text-base font-extrabold tracking-tight">
              {BRAND.name}
              <span aria-hidden style={{ color: TOKENS.primary }}>
                .
              </span>
            </span>
            <nav className="flex gap-5">
              {TABS.map(({ href, label }) => (
                <Link key={href} href={href} className="text-white/60 hover:text-white text-[13px] font-semibold transition-colors">
                  {label}
                </Link>
              ))}
              <Link href="/biz" className="text-white/60 hover:text-white text-[13px] font-semibold transition-colors">
                비즈니스(관리자)
              </Link>
            </nav>
            <span className="ml-auto text-white/40 text-xs font-medium">
              © 2026 {BRAND.org} / {BRAND.forecastPartner} (안)
            </span>
          </div>
          {/* 전역 고지 — 제거 금지 */}
          <p className="text-white/45 text-[11px] font-medium leading-relaxed mt-4 max-w-3xl">
            모든 지수는 확률 신호이며 보장이 아닙니다. 건강 지수는 의학적 판단이 아닙니다. 모든 지수는 모델
            추정(데모 산식)이며 검증 등급은 실데이터 결합 후 갱신됩니다. 예보는 {BRAND.forecastPartner} 기준, 공식
            지표는 {BRAND.officialSource} 실시간 기준.
          </p>
        </div>
      </div>
    </footer>
  );
}
