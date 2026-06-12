'use client';
// 오늘의 지수 (홈) — 섹션형 랜딩: 히어로 / 주요 지수 / 카테고리 / 트렌드·추천 / 전체 지수 그리드.
import { useEffect, useMemo, useRef, useState } from 'react';
import { useWeather } from '@/lib/weather/client';
import { computeIndices } from '@/lib/indices/formulas';
import { deriveCondition } from '@/lib/weather/condition';
import HeroSection from '@/components/HeroSection';
import TopIndexSection from '@/components/TopIndexSection';
import CategorySection from '@/components/CategorySection';
import TrendSection from '@/components/TrendSection';
import RecommendCard from '@/components/RecommendCard';
import ObservationChips from '@/components/ObservationChips';
import CategoryChips from '@/components/CategoryChips';
import IndexCard from '@/components/IndexCard';

export default function HomePage() {
  const { bundle, regionName } = useWeather();
  const [cat, setCat] = useState('전체');
  const allRef = useRef<HTMLDivElement>(null);

  const all = useMemo(() => computeIndices(bundle.input).sort((a, b) => b.score - a.score), [bundle.input]);
  const indices = cat === '전체' ? all : all.filter((i) => i.cat === cat);
  const top = all[0];
  const condition = useMemo(() => deriveCondition(bundle.input), [bundle.input]);

  // 기준 시각 — 클라이언트 마운트 후 계산 (SSR 불일치 방지)
  const [asOf, setAsOf] = useState('오늘');
  useEffect(() => {
    const d = new Date();
    const day = ['일', '월', '화', '수', '목', '금', '토'][d.getDay()];
    const pad = (n: number) => String(n).padStart(2, '0');
    setAsOf(`${pad(d.getMonth() + 1)}.${pad(d.getDate())} (${day}) ${pad(d.getHours())}:00`);
  }, []);

  const scrollToAll = () => allRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const selectCat = (c: string) => {
    setCat(c);
    scrollToAll();
  };

  return (
    <>
      <HeroSection regionName={regionName} top={top} condition={condition} onSeeAll={scrollToAll} />

      {/* 관측값 스트립 — 체감온도(기상청 공식 산식) 포함 */}
      <div className="mb-8 -mt-2">
        <ObservationChips input={bundle.input} feels={bundle.feelsLike} />
      </div>

      <TopIndexSection indices={all} asOf={asOf} />

      <CategorySection indices={all} onSelect={selectCat} />

      {/* 트렌드 + 오늘의 추천 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-8 items-stretch">
        <TrendSection indices={all} />
        <RecommendCard top={top} condition={condition} />
      </div>

      {/* 전체 지수 그리드 */}
      <section ref={allRef} className="rounded-[28px] bg-surface shadow-card p-5 sm:p-8 scroll-mt-20">
        <div className="flex items-baseline gap-3 mb-4">
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">전체 지수</h2>
          <span className="text-[13px] font-semibold text-slate">{regionName} · 57종</span>
        </div>
        <CategoryChips value={cat} onChange={setCat} />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {indices.map((ix, i) => (
            <IndexCard key={`${regionName}-${cat}-${ix.id}`} ix={ix} delay={Math.min(i, 17) * 28} />
          ))}
        </div>
        {indices.length === 0 && (
          <div className="text-sm py-12 text-center text-slate">해당 카테고리의 지수가 없습니다.</div>
        )}
      </section>
    </>
  );
}
