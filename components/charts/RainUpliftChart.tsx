'use client';
// 분석 — 장마·강수 시 매출 상승 품목 (수평 막대). recharts 는 클라이언트 전용.
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { TOKENS } from '@/config/tokens';
import { RAIN_UPLIFT } from '@/lib/indices/evidence';

export default function RainUpliftChart() {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={RAIN_UPLIFT} layout="vertical" margin={{ left: 18, right: 8 }}>
        <XAxis type="number" tick={{ fontSize: 11, fontWeight: 600, fontFamily: 'var(--font-sans)', fill: TOKENS.slate }} stroke={TOKENS.slate} />
        <YAxis type="category" dataKey="name" width={96} tick={{ fontSize: 12, fontWeight: 600, fill: TOKENS.ink }} stroke={TOKENS.slate} />
        <Tooltip formatter={(v: number) => [`+${v}%`, '증가율']} />
        <Bar dataKey="v" radius={[0, 3, 3, 0]}>
          {RAIN_UPLIFT.map((_, i) => (
            <Cell key={i} fill={TOKENS.rain} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
