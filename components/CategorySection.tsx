'use client';
// "카테고리별 지수" — 다크 그라데이션 타일 (카테고리명 + N개 지수 + 화살표).
// 타일 클릭 시 전체 지수 그리드로 스크롤 + 해당 카테고리 필터 적용.
import {
  ArrowRight, UtensilsCrossed, Trophy, Home, HeartPulse, Shirt, Car, Clapperboard, Dog, Store,
  type LucideIcon,
} from 'lucide-react';
import { CATS, CAT_TINT } from '@/lib/indices/catalog';
import type { IndexScore } from '@/lib/indices/formulas';

// 카테고리 대표 아이콘 — 의미 기반 명시 매핑
const CAT_ICON: Record<string, LucideIcon> = {
  '먹거리': UtensilsCrossed,
  '레저·스포츠': Trophy,
  '생활·가사': Home,
  '건강·뷰티': HeartPulse,
  '패션': Shirt,
  '교통·외출': Car,
  '문화·데이트': Clapperboard,
  '반려동물': Dog,
  '상권·혼잡': Store,
};

// 타일 다크 그라데이션 — 카테고리 틴트 전경색을 딥톤으로 깔아준다
function tileBg(fg: string): string {
  return `linear-gradient(150deg, ${fg}E6 0%, #1B1D33 95%)`;
}

export default function CategorySection({
  indices,
  onSelect,
}: {
  indices: IndexScore[];
  onSelect: (cat: string) => void;
}) {
  const cats = CATS.filter((c) => c !== '전체');
  return (
    <section className="mb-8">
      <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight mb-4 px-1">카테고리별 지수</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {cats.map((cat, i) => {
          const count = indices.filter((ix) => ix.cat === cat).length;
          const tint = CAT_TINT[cat] ?? { bg: '#EEF0F7', fg: '#5D6379' };
          const Icon = CAT_ICON[cat];
          return (
            <button
              key={cat}
              type="button"
              onClick={() => onSelect(cat)}
              className="relative text-left rounded-2xl p-4 h-[120px] overflow-hidden card-enter transition-transform duration-200 hover:-translate-y-1 active:scale-[0.98]"
              style={{ background: tileBg(tint.fg), animationDelay: `${i * 40}ms` }}
            >
              {Icon ? (
                <Icon aria-hidden size={54} color="#FFFFFF" strokeWidth={1.4} className="absolute right-2 bottom-7 opacity-25" />
              ) : null}
              <div className="text-white text-base font-extrabold tracking-tight">{cat}</div>
              <div className="text-white/80 text-xs font-semibold mt-1">{count}개 지수</div>
              <span className="absolute left-4 bottom-3.5 w-7 h-7 rounded-full bg-white/20 flex items-center justify-center">
                <ArrowRight size={14} color="#fff" strokeWidth={2.2} />
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
