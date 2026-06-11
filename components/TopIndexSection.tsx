// "오늘의 주요 지수" — 상위 5개 지수 카드 (아이콘 서클 + 등급 라벨 + 빅 숫자 + 스파크라인).
import { INDEX_ICONS, CAT_TINT } from '@/lib/indices/catalog';
import { grade } from '@/lib/indices/grade';
import type { IndexScore } from '@/lib/indices/formulas';
import Sparkline from './Sparkline';
import VerifyBadge from './VerifyBadge';

export default function TopIndexSection({ indices, asOf }: { indices: IndexScore[]; asOf: string }) {
  const top5 = indices.slice(0, 5);
  return (
    <section className="rounded-[28px] bg-surface shadow-card p-5 sm:p-8 mb-8">
      <div className="flex items-baseline gap-3 mb-5">
        <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">오늘의 주요 지수</h2>
        <span className="text-[13px] font-semibold text-slate">{asOf} 기준</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {top5.map((ix, i) => {
          const g = grade(ix.score);
          const Icon = INDEX_ICONS[ix.id];
          const tint = CAT_TINT[ix.cat] ?? { bg: '#EEF0F7', fg: '#5D6379' };
          return (
            <div
              key={ix.id}
              className="rounded-2xl border border-hairline p-4 card-enter transition-[box-shadow,transform] duration-200 hover:shadow-lift hover:-translate-y-0.5"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0" style={{ background: tint.bg, color: tint.fg }}>
                  {Icon ? <Icon size={19} color="currentColor" strokeWidth={1.9} /> : null}
                </div>
                <div className="min-w-0">
                  <div className="text-[14px] font-extrabold truncate tracking-tight">{ix.name}</div>
                  <div className="text-xs font-bold" style={{ color: g.color }}>
                    {g.label}
                  </div>
                </div>
              </div>
              <div className="mt-3 text-[32px] font-black leading-none tracking-tight" style={{ fontVariantNumeric: 'tabular-nums' }}>
                {ix.score}
              </div>
              <div className="mt-1.5 text-xs font-medium text-slate truncate">{ix.basis}</div>
              <div className="mt-2">
                <Sparkline id={ix.id} score={ix.score} color={g.color} />
              </div>
              <div className="mt-2">
                <VerifyBadge verify={ix.verify} />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
