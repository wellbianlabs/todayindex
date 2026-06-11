'use client';
// "지수 트렌드" — 상위 5개 지수 탭 + 7일 추이 라인 차트.
// Phase 1은 실시계열이 없어 시드 기반 데모 추이를 표시한다(캡션에 명시). Phase 2에서 실데이터 교체.
import { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { TOKENS } from '@/config/tokens';
import { grade } from '@/lib/indices/grade';
import type { IndexScore } from '@/lib/indices/formulas';

/** Sparkline 과 동일 계열의 시드 의사 추이 — 7일 */
function seededSeries(id: string, score: number): { day: string; v: number }[] {
  let h = 1779033703;
  for (let i = 0; i < id.length; i++) {
    h = Math.imul(h ^ id.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  const out: { day: string; v: number }[] = [];
  for (let i = 0; i < 7; i++) {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    const r = ((h ^ (h >>> 16)) >>> 0) / 4294967295;
    const target = score - (6 - i) * 1.5;
    const v = i === 6 ? score : Math.round(Math.max(4, Math.min(96, target + (r - 0.5) * 26)));
    out.push({ day: `D-${6 - i}`, v });
  }
  return out;
}

export default function TrendSection({ indices }: { indices: IndexScore[] }) {
  const top5 = indices.slice(0, 5);
  const [sel, setSel] = useState(0);
  const cur = top5[sel];
  if (!cur) return null;
  const g = grade(cur.score);
  const data = seededSeries(cur.id, cur.score);

  return (
    <section className="rounded-[28px] bg-surface shadow-card p-5 sm:p-8 h-full">
      <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight mb-4">지수 트렌드</h2>
      <div className="flex gap-1.5 mb-4 overflow-x-auto scrollbar-hide border-b border-hairline pb-0">
        {top5.map((ix, i) => {
          const active = i === sel;
          return (
            <button
              key={ix.id}
              type="button"
              onClick={() => setSel(i)}
              className="shrink-0 text-sm font-bold px-3 pb-2.5 transition-colors duration-150"
              style={{
                color: active ? TOKENS.primary : TOKENS.slate,
                borderBottom: `2.5px solid ${active ? TOKENS.primary : 'transparent'}`,
                marginBottom: '-1px',
              }}
            >
              {ix.name.replace('지수', '')}
            </button>
          );
        })}
      </div>
      <ResponsiveContainer width="100%" height={210}>
        <LineChart data={data} margin={{ top: 14, right: 14, left: -16 }}>
          <CartesianGrid stroke={TOKENS.hairline} strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="day" tick={{ fontSize: 11, fontWeight: 600, fill: TOKENS.slate }} stroke="transparent" />
          <YAxis domain={[0, 100]} tick={{ fontSize: 11, fontWeight: 600, fill: TOKENS.slate }} stroke="transparent" />
          <Tooltip formatter={(v: number) => [v, cur.name]} />
          <Line type="monotone" dataKey="v" stroke={g.color} strokeWidth={2.5} dot={{ r: 3, fill: g.color, strokeWidth: 0 }} activeDot={{ r: 4.5 }} />
        </LineChart>
      </ResponsiveContainer>
      <p className="text-[11px] font-medium text-slate mt-2">데모 추이 — 실데이터 시계열은 Phase 2에서 연동됩니다.</p>
    </section>
  );
}
