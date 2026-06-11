// 지수 카드 — 파스텔 틴트 아이콘 칩 + 이름/검증뱃지/근거 + 볼드 점수/등급 + 하단 TickScale.
// v3 프렌들리 프리미엄: rounded-2xl, 소프트 섀도, 호버 리프트.
import { grade } from '@/lib/indices/grade';
import { INDEX_ICONS, CAT_TINT, needsMedicalDisclaimer } from '@/lib/indices/catalog';
import type { IndexScore } from '@/lib/indices/formulas';
import TickScale from './TickScale';
import VerifyBadge from './VerifyBadge';

export default function IndexCard({ ix, delay = 0 }: { ix: IndexScore; delay?: number }) {
  const g = grade(ix.score);
  const Icon = INDEX_ICONS[ix.id];
  const tint = CAT_TINT[ix.cat] ?? { bg: '#F1F3F5', fg: '#495057' };
  const medical = needsMedicalDisclaimer(ix.id);

  return (
    <div
      className="rounded-2xl p-4 bg-surface border border-hairline card-enter transition-[box-shadow,transform,border-color] duration-200 hover:shadow-lift hover:-translate-y-0.5"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-center gap-3.5">
        {/* 카테고리 틴트 아이콘 서클 — 프렌들리 그래픽 시그니처 */}
        <div
          className="w-11 h-11 rounded-full flex items-center justify-center shrink-0"
          style={{ background: tint.bg, color: tint.fg }}
        >
          {Icon ? <Icon size={20} color="currentColor" strokeWidth={1.9} /> : null}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="text-base font-extrabold truncate tracking-tight">{ix.name}</span>
            <VerifyBadge verify={ix.verify} />
          </div>
          <div className="text-[13px] font-medium truncate text-slate mt-0.5">{ix.basis}</div>
        </div>
        <div className="text-right shrink-0">
          <span
            className="font-black text-3xl leading-none tracking-tight"
            style={{ color: g.color, fontVariantNumeric: 'tabular-nums' }}
          >
            {ix.score}
          </span>
          <div className="text-xs font-extrabold mt-1" style={{ color: g.color }}>
            {g.label}
          </div>
        </div>
      </div>
      <div className="mt-3">
        <TickScale score={ix.score} color={g.color} />
      </div>
      {/* 건강 시그널 지수 면책 — 절대 규칙(CLAUDE.md §4-b): 제거 금지 */}
      {medical && <div className="mt-2 text-[11px] font-medium text-slate">※ 의학적 판단이 아닙니다</div>}
    </div>
  );
}
