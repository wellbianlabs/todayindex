// 미니 스파크라인 — 주요 지수 카드 하단 추이 그래프 (장식용).
// 실데이터 시계열이 없는 Phase 1에서는 id 시드 기반 의사 추이를 그린다(결정적 — SSR 안전).
// 마지막 점은 현재 점수로 수렴한다. 실시계열은 Phase 2에서 교체.

/** 문자열 시드 → 0~1 의사난수 시퀀스 (mulberry32 축약) */
function seeded(seed: string, n: number): number[] {
  let h = 1779033703;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    out.push(((h ^ (h >>> 16)) >>> 0) / 4294967295);
  }
  return out;
}

export default function Sparkline({ id, score, color }: { id: string; score: number; color: string }) {
  const noise = seeded(id, 7);
  // 점수 주변에서 ±14 범위로 출렁이다 현재 점수로 수렴
  const pts = noise.map((r, i) => {
    const target = score - (6 - i) * 1.2;
    return Math.max(4, Math.min(96, target + (r - 0.5) * 28));
  });
  pts.push(score);

  const W = 100;
  const H = 26;
  const step = W / (pts.length - 1);
  // 상하 5px 헤드룸 — 고점(98)에서도 곡선·점이 잘리지 않게
  const y = (v: number) => H - 5 - ((v - 0) / 100) * (H - 10);
  const d = pts.map((v, i) => `${i === 0 ? 'M' : 'L'} ${(i * step).toFixed(1)} ${y(v).toFixed(1)}`).join(' ');

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-7" preserveAspectRatio="none" aria-hidden="true">
      <path d={`${d} L ${W} ${H} L 0 ${H} Z`} fill={color} opacity="0.09" />
      <path d={d} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={W} cy={y(score)} r="2.6" fill={color} />
    </svg>
  );
}
