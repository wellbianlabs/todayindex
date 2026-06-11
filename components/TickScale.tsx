// 시그니처 컴포넌트 — 5단 눈금 게이지(0·25·50·75·100 + 삼각 바늘 마커).
// 모든 지수 카드 하단에 사용. 단순 프로그레스바로 교체 금지 (03-DESIGN-SYSTEM.md §시그니처-1).
// v3.1: 두껍고 선명한 라인(각진 캡), 진한 눈금 — 약한 인상 방지.
import { TOKENS } from '@/config/tokens';

export default function TickScale({ score, color }: { score: number; color: string }) {
  const ticks = [0, 25, 50, 75, 100];
  const marker = Math.max(2, Math.min(98, score));
  return (
    <svg viewBox="0 0 100 12" className="w-full h-3" preserveAspectRatio="none" aria-hidden="true">
      {/* 트랙 + 값 라인 — 굵고 각진 캡(샤프) */}
      <line x1="0" y1="8.5" x2="100" y2="8.5" stroke={TOKENS.hairline} strokeWidth="3.4" />
      <line className="tick-fill" x1="0" y1="8.5" x2={score} y2="8.5" stroke={color} strokeWidth="3.4" />
      {ticks.map((t) => {
        const x = t === 0 ? 0.8 : t === 100 ? 99.2 : t;
        return <line key={t} x1={x} y1="3.6" x2={x} y2="12" stroke={TOKENS.slate} strokeWidth="1.1" opacity="0.8" />;
      })}
      {/* 바늘 마커 — 크고 또렷한 삼각 */}
      <path className="tick-marker" d={`M ${marker} 0 l 2.8 4.4 h -5.6 z`} fill={color} />
    </svg>
  );
}
