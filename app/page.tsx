'use client';
// 오늘의 지수 (홈) — 실사 날씨 영상 히어로 + 관측 칩 + 카테고리 필터 + 지수 그리드.
import { useMemo, useState } from 'react';
import { useWeather } from '@/lib/weather/client';
import { computeIndices } from '@/lib/indices/formulas';
import { grade } from '@/lib/indices/grade';
import { deriveCondition } from '@/lib/weather/condition';
import Dial from '@/components/Dial';
import Eyebrow from '@/components/Eyebrow';
import WeatherScene from '@/components/WeatherScene';
import ConditionBadge from '@/components/ConditionBadge';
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
  const condition = useMemo(() => deriveCondition(bundle.input), [bundle.input]);

  return (
    <>
      {/* 히어로 — 실사 날씨 영상 위 에디토리얼 타이포그래피 */}
      <section className="relative rounded-2xl mb-6 border border-hairline overflow-hidden bg-surface">
        <WeatherScene info={condition} />
        <div className="absolute top-4 right-4 z-10">
          <ConditionBadge info={condition} />
        </div>
        <div className="relative z-10 px-5 py-7 sm:px-10 sm:py-12">
          <div className="flex items-center gap-5 sm:gap-10">
            <Dial score={top.score} color={tg.color} />
            <div className="min-w-0">
              <Eyebrow>{regionName} · 오늘의 최고 지수</Eyebrow>
              <div className="flex items-baseline gap-3 flex-wrap mt-1">
                <h1 className="font-display font-black text-[28px] leading-tight sm:text-5xl tracking-tight">
                  {top.name}
                </h1>
                <span
                  className="text-[11px] font-bold px-2.5 py-0.5 rounded-full font-mono bg-white/80 backdrop-blur-sm"
                  style={{ color: tg.color, border: `1px solid ${tg.color}` }}
                >
                  {tg.label}
                </span>
              </div>
              <p className="text-xs sm:text-sm mt-2 sm:mt-3 leading-relaxed text-slate max-w-md">{top.basis}</p>
            </div>
          </div>
          <ObservationChips input={bundle.input} />
        </div>
      </section>

      <CategoryChips value={cat} onChange={setCat} />

      {/* 지수 그리드 — 모바일 1열 / sm 2열 / lg 3열. 지역·카테고리 변경 시 스태거 재진입 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {indices.map((ix, i) => (
          <IndexCard key={`${regionName}-${cat}-${ix.id}`} ix={ix} delay={Math.min(i, 17) * 28} />
        ))}
      </div>

      {indices.length === 0 && (
        <div className="text-xs py-10 text-center font-mono text-slate">해당 카테고리의 지수가 없습니다.</div>
      )}
    </>
  );
}
