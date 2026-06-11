// 시그니처 컴포넌트 — 5단 눈금 게이지(0·25·50·75·100 + 삼각 바늘 마커).
// 모든 지수 카드 하단에 사용. 단순 프로그레스바로 교체 금지 (03-DESIGN-SYSTEM.md §시그니처-1).
// 마운트 시 값 라인이 좌→우로 스윕(.tick-fill), 마커는 지연 페이드 — 계기 영점→측정 무드.
import { TOKENS } from '@/config/tokens';

export default function TickScale({ score, color }: { score: number; color: string }) {
  const ticks = [0, 25, 50, 75, 100];
  const marker = Math.max(1.5, Math.min(98.5, score));
  return (
    <svg viewBox="0 0 100 10" className="w-full h-2.5" preserveAspectRatio="none" aria-hidden="true">
      <line x1="0" y1="7" x2="100" y2="7" stroke={TOKENS.hairline} strokeWidth="2.4" />
      <line className="tick-fill" x1="0" y1="7" x2={score} y2="7" stroke={color} strokeWidth="2.4" />
      {ticks.map((t) => {
        const x = t === 0 ? 0.6 : t === 100 ? 99.4 : t;
        return <line key={t} x1={x} y1="3.2" x2={x} y2="10" stroke={TOKENS.slate} strokeWidth="0.7" opacity="0.55" />;
      })}
      <path className="tick-marker" d={`M ${marker} 0 l 2.1 3.4 h -4.2 z`} fill={color} />
    </svg>
  );
}
