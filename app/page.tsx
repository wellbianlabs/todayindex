'use client';
// 오늘의 지수 (홈) — 날씨 국면 애니메이션 히어로 + 관측 칩 + 카테고리 필터 + 지수 그리드.
import { useMemo, useState } from 'react';
import { useWeather } from '@/lib/weather/client';
import { computeIndices } from '@/lib/indices/formulas';
import { grade } from '@/lib/indices/grade';
import { INDEX_ICONS } from '@/lib/indices/catalog';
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
  const TopIcon = INDEX_ICONS[top.id];

  return (
    <>
      {/* 히어로 — 실제 날씨 국면을 반영하는 장면 위에 계기 다이얼 */}
      <section className="relative rounded-xl mb-4 border border-hairline overflow-hidden bg-surface">
        <WeatherScene info={condition} wind={bundle.input.wind} />
        <div className="absolute top-3 right-3 z-10">
          <ConditionBadge info={condition} />
        </div>
        <div className="relative z-10 p-4 sm:p-6">
          <div className="flex items-center gap-4 sm:gap-6">
            <Dial score={top.score} color={tg.color} />
            <div className="min-w-0">
              <Eyebrow>{regionName} · 오늘의 최고 지수</Eyebrow>
              <div className="flex items-center gap-2 flex-wrap">
                {TopIcon ? (
                  <span
                    className="w-9 h-9 rounded-lg hidden sm:flex items-center justify-center bg-white/85 border border-hairline backdrop-blur-sm"
                    style={{ color: tg.color }}
                  >
                    <TopIcon size={19} color="currentColor" strokeWidth={1.75} />
                  </span>
                ) : null}
                <span className="text-2xl sm:text-3xl font-extrabold tracking-tight">{top.name}</span>
                <span
                  className="text-[11px] font-bold px-2 py-0.5 rounded-full font-mono bg-white/80"
                  style={{ color: tg.color, border: `1px solid ${tg.color}` }}
                >
                  {tg.label}
                </span>
              </div>
              <p className="text-xs sm:text-sm mt-1.5 leading-relaxed text-slate">{top.basis}</p>
            </div>
          </div>
          <ObservationChips input={bundle.input} />
        </div>
      </section>

      <CategoryChips value={cat} onChange={setCat} />

      {/* 지수 그리드 — 모바일 1열 / sm 2열 / lg 3열. 지역·카테고리 변경 시 스태거 재진입 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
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
