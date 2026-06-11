// 시그니처 컴포넌트 — 히어로 원형 다이얼: 40눈금 링 + 등급색 아크 + 중앙 모노 점수.
// "INDEX / 100" 캡션 유지 (03-DESIGN-SYSTEM.md §시그니처-2). 단순 도넛으로 교체 금지.
import { TOKENS } from '@/config/tokens';

export default function Dial({ score, color }: { score: number; color: string }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 130 130" className="w-32 h-32 sm:w-36 sm:h-36 shrink-0" role="img" aria-label={`지수 ${score}점`}>
      {Array.from({ length: 40 }, (_, i) => {
        const a = (i / 40) * Math.PI * 2 - Math.PI / 2;
        const x1 = 65 + Math.cos(a) * 62;
        const y1 = 65 + Math.sin(a) * 62;
        const x2 = 65 + Math.cos(a) * (i % 10 === 0 ? 57 : 59.5);
        const y2 = 65 + Math.sin(a) * (i % 10 === 0 ? 57 : 59.5);
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={TOKENS.slate} strokeWidth="0.8" opacity="0.4" />;
      })}
      <circle cx="65" cy="65" r={r} fill="none" stroke={TOKENS.hairline} strokeWidth="7" />
      <circle
        cx="65"
        cy="65"
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="7"
        strokeDasharray={`${(c * score) / 100} ${c}`}
        strokeLinecap="round"
        transform="rotate(-90 65 65)"
      />
      <text x="65" y="63" textAnchor="middle" fill={TOKENS.ink} style={{ fontFamily: 'var(--font-mono)', fontSize: 31, fontWeight: 700 }}>
        {score}
      </text>
      <text x="65" y="83" textAnchor="middle" fill={TOKENS.slate} style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: 1 }}>
        INDEX / 100
      </text>
    </svg>
  );
}
