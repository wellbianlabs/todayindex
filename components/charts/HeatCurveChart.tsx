'use client';
// 분석 — 기온 × 수요 역U자 구조 (임계 31°C 참조선). recharts 는 클라이언트 전용.
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine } from 'recharts';
import { TOKENS } from '@/config/tokens';
import { HEAT_CURVE } from '@/lib/indices/evidence';

export default function HeatCurveChart() {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={HEAT_CURVE} margin={{ right: 8 }}>
        <CartesianGrid stroke={TOKENS.hairline} strokeDasharray="3 3" />
        <XAxis dataKey="temp" unit="°" tick={{ fontSize: 11, fontWeight: 600, fontFamily: 'var(--font-sans)', fill: TOKENS.slate }} stroke={TOKENS.slate} />
        <YAxis tick={{ fontSize: 11, fontWeight: 600, fontFamily: 'var(--font-sans)', fill: TOKENS.slate }} stroke={TOKENS.slate} width={30} />
        <Tooltip formatter={(v: number) => [v, '수요 지수']} labelFormatter={(l) => `${l}°C`} />
        <ReferenceLine x={31} stroke={TOKENS.heat} strokeDasharray="4 4" label={{ value: '임계', fontSize: 11, fontWeight: 700, fill: TOKENS.heat }} />
        <Line type="monotone" dataKey="demand" stroke={TOKENS.heat} strokeWidth={2.5} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}
