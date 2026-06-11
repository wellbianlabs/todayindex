'use client';
// 시그니처 컴포넌트 — 히어로 원형 다이얼: 40눈금 링 + 등급색 아크 + 중앙 점수.
// "INDEX / 100" 캡션 유지 (03-DESIGN-SYSTEM.md §시그니처-2). 단순 도넛으로 교체 금지.
// v3.1: 링·눈금을 굵고 진하게, 점수 900 웨이트 — 선명한 계기 인상.
// 점수 변경 시 카운트업·아크 스윕 (prefers-reduced-motion 시 즉시 표시).
import { useEffect, useRef, useState } from 'react';
import { TOKENS } from '@/config/tokens';

export default function Dial({ score, color }: { score: number; color: string }) {
  const r = 51;
  const c = 2 * Math.PI * r;
  const [disp, setDisp] = useState(0);
  const prev = useRef(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      prev.current = score;
      setDisp(score);
      return;
    }
    const from = prev.current;
    prev.current = score;
    const t0 = performance.now();
    const dur = 900;
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / dur);
      const e = 1 - Math.pow(1 - k, 3); // easeOutCubic — 계기 바늘 감속
      setDisp(Math.round(from + (score - from) * e));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [score]);

  return (
    <svg viewBox="0 0 130 130" className="w-32 h-32 sm:w-44 sm:h-44 shrink-0" role="img" aria-label={`지수 ${score}점`}>
      {Array.from({ length: 40 }, (_, i) => {
        const a = (i / 40) * Math.PI * 2 - Math.PI / 2;
        const major = i % 10 === 0;
        const x1 = 65 + Math.cos(a) * 63;
        const y1 = 65 + Math.sin(a) * 63;
        const x2 = 65 + Math.cos(a) * (major ? 56.5 : 59.5);
        const y2 = 65 + Math.sin(a) * (major ? 56.5 : 59.5);
        return (
          <line
            key={i}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={TOKENS.slate}
            strokeWidth={major ? 1.6 : 1.1}
            opacity={major ? 0.9 : 0.6}
          />
        );
      })}
      <circle cx="65" cy="65" r={r} fill="none" stroke={TOKENS.hairline} strokeWidth="9" />
      <circle
        cx="65"
        cy="65"
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="9"
        strokeDasharray={`${(c * disp) / 100} ${c}`}
        strokeLinecap="round"
        transform="rotate(-90 65 65)"
        style={{ transition: 'stroke 0.4s ease' }}
      />
      {/* 점수 숫자 — 900 웨이트 고대비 */}
      <text
        x="65"
        y="66"
        textAnchor="middle"
        fill={TOKENS.ink}
        style={{ fontFamily: 'var(--font-sans)', fontSize: 37, fontWeight: 900, letterSpacing: '-0.02em', fontVariantNumeric: 'tabular-nums' }}
      >
        {disp}
      </text>
      <text x="65" y="86" textAnchor="middle" fill={TOKENS.slate} style={{ fontFamily: 'var(--font-mono)', fontSize: 9, fontWeight: 600, letterSpacing: 1.6 }}>
        INDEX / 100
      </text>
    </svg>
  );
}
