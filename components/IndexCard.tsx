// 지수 카드 — 아이콘 칩 + 이름/검증뱃지/근거 + 모노 점수/등급 + 하단 TickScale.
// rounded-xl, hairline 보더, 그림자 금지(플랫 계기 무드).
// 마이크로 인터랙션: 호버 시 보더·아이콘이 등급색으로 전이 + 1px 부상, 진입 시 스태거 페이드업.
import { grade } from '@/lib/indices/grade';
import { INDEX_ICONS, needsMedicalDisclaimer } from '@/lib/indices/catalog';
import type { IndexScore } from '@/lib/indices/formulas';
import TickScale from './TickScale';
import VerifyBadge from './VerifyBadge';

export default function IndexCard({ ix, delay = 0 }: { ix: IndexScore; delay?: number }) {
  const g = grade(ix.score);
  const Icon = INDEX_ICONS[ix.id];
  const medical = needsMedicalDisclaimer(ix.id);

  return (
    <div
      className="group rounded-xl p-3.5 bg-surface border border-hairline card-enter transition-[border-color,transform] duration-200 hover:border-[var(--g)] hover:-translate-y-px"
      style={{ '--g': g.color, animationDelay: `${delay}ms` } as React.CSSProperties}
    >
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 bg-paper border border-hairline text-ink group-hover:text-[var(--g)] transition-colors duration-200">
          {Icon ? <Icon size={17} color="currentColor" strokeWidth={1.75} /> : null}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="text-[13px] font-bold truncate">{ix.name}</span>
            <VerifyBadge verify={ix.verify} />
          </div>
          <div className="text-[11px] truncate text-slate">{ix.basis}</div>
        </div>
        <div className="text-right shrink-0">
          <span className="text-2xl font-bold leading-none font-mono" style={{ color: g.color }}>
            {ix.score}
          </span>
          <div className="text-[10px] font-bold font-mono" style={{ color: g.color }}>
            {g.label}
          </div>
        </div>
      </div>
      <div className="mt-2.5">
        <TickScale score={ix.score} color={g.color} />
      </div>
      {/* 건강 시그널 지수 면책 — 절대 규칙(CLAUDE.md §4-b): 제거 금지 */}
      {medical && <div className="mt-1.5 text-[9px] font-mono text-slate">※ 의학적 판단이 아닙니다</div>}
    </div>
  );
}
