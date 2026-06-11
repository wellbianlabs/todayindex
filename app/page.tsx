'use client';
// 오늘의 지수 (홈) — 히어로 다이얼(최고 지수) + 관측 칩 + 카테고리 필터 + 지수 그리드.
import { useMemo, useState } from 'react';
import { TOKENS } from '@/config/tokens';
import { useWeather } from '@/lib/weather/client';
import { computeIndices } from '@/lib/indices/formulas';
import { grade } from '@/lib/indices/grade';
import Dial from '@/components/Dial';
import Eyebrow from '@/components/Eyebrow';
import ObservationChips from '@/components/ObservationChips';
import CategoryChips from '@/components/CategoryChips';
import IndexCard from '@/components/IndexCard';

export default function HomePage() {
  const { bundle, regionName } = useWeather();
  const [cat, setCat] = useState('전체');

  const all = useMemo(() => computeIndices(bundle.input).sort((a, b) => b.score - a.score), [bundle.input]);
  const indices = cat === '전체' ? all : all.filter((i) => i.cat === cat);
  const top = all[0];
  const tg = grade(top.score);

  return (
    <>
      {/* 히어로 */}
      <section className="rounded-xl p-4 sm:p-6 mb-4 bg-surface border border-hairline">
        <div className="flex items-center gap-4 sm:gap-6">
          <Dial score={top.score} color={tg.color} />
          <div className="min-w-0">
            <Eyebrow>{regionName} · 오늘의 최고 지수</Eyebrow>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-2xl sm:text-3xl font-extrabold tracking-tight">{top.name}</span>
              <span
                className="text-[11px] font-bold px-2 py-0.5 rounded-full font-mono"
                style={{ color: tg.color, border: `1px solid ${tg.color}` }}
              >
                {tg.label}
              </span>
            </div>
            <p className="text-xs sm:text-sm mt-1.5 leading-relaxed text-slate">{top.basis}</p>
          </div>
        </div>
        <ObservationChips input={bundle.input} />
      </section>

      <CategoryChips value={cat} onChange={setCat} />

      {/* 지수 그리드 — 모바일 1열 / sm 2열 / lg 3열 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {indices.map((ix) => (
          <IndexCard key={ix.id} ix={ix} />
        ))}
      </div>

      {indices.length === 0 && (
        <div className="text-xs py-10 text-center font-mono" style={{ color: TOKENS.slate }}>
          해당 카테고리의 지수가 없습니다.
        </div>
      )}
    </>
  );
}
