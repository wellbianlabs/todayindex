'use client';
// 분석 — 기온 × 수요 역U자 구조 (임계 31°C 참조선). recharts 는 클라이언트 전용.
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine } from 'recharts';
import { TOKENS } from '@/config/tokens';
import { HEAT_CURVE } from '@/lib/indices/evidence';

export default function HeatCurveChart() {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={HEAT_CURVE} margin={{ top: 6, right: 12 }}>
        <CartesianGrid stroke={TOKENS.hairline} strokeDasharray="3 3" />
        <XAxis dataKey="temp" unit="°" tick={{ fontSize: 11, fontWeight: 600, fontFamily: 'var(--font-sans)', fill: TOKENS.slate }} stroke={TOKENS.slate} />
        {/* 상단 헤드룸(110) — 100 고원 구간이 차트 상단에 잘려 보이는 문제 방지 */}
        <YAxis
          domain={[0, 110]}
          ticks={[0, 25, 50, 75, 100]}
          tick={{ fontSize: 11, fontWeight: 600, fontFamily: 'var(--font-sans)', fill: TOKENS.slate }}
          stroke={TOKENS.slate}
          width={30}
        />
        <Tooltip formatter={(v: number) => [v, '수요 지수']} labelFormatter={(l) => `${l}°C`} />
        <ReferenceLine x={31} stroke={TOKENS.heat} strokeDasharray="4 4" label={{ value: '임계', fontSize: 11, fontWeight: 700, fill: TOKENS.heat }} />
        <Line type="monotone" dataKey="demand" stroke={TOKENS.heat} strokeWidth={2.5} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}
