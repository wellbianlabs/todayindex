// "오늘의 추천" — 다크 카드: 국면 기반 한 줄 제안 + 최고 지수.
// 일반 사용자용 행동 제안만 노출 (B2B·헤징 문구 금지 — CLAUDE.md §5).
import { TOKENS } from '@/config/tokens';
import { grade } from '@/lib/indices/grade';
import type { IndexScore } from '@/lib/indices/formulas';
import type { ConditionInfo } from '@/lib/weather/condition';
import { INDEX_ICONS } from '@/lib/indices/catalog';

const TIP: Record<ConditionInfo['condition'], { headline: string; sub: string; body: string }> = {
  rain: { headline: '비 소식이 있어요', sub: '외출 시 우산을 꼭 챙기세요!', body: '따끈한 파전과 함께 보내기 좋은 날이에요.' },
  snow: { headline: '눈이 내려요', sub: '미끄럼에 주의하세요!', body: '따뜻하게 입고, 포근한 실내 메뉴가 어울리는 날이에요.' },
  heat: { headline: '한낮 더위가 강해요', sub: '야외 활동은 짧게, 수분 보충 필수!', body: '시원한 메뉴와 실내 활동이 잘 어울리는 날이에요.' },
  cloudy: { headline: '구름이 많아요', sub: '겉옷 하나 챙기면 든든해요!', body: '큰 일교차에 대비하고, 실내 활동도 좋은 선택이에요.' },
  clear: { headline: '하늘이 맑아요', sub: '야외 활동을 즐기기 좋은 날!', body: '자외선 차단만 챙기면 완벽한 하루가 될 거예요.' },
};

export default function RecommendCard({ top, condition }: { top: IndexScore; condition: ConditionInfo }) {
  const g = grade(top.score);
  const tip = TIP[condition.condition];
  const Icon = INDEX_ICONS[top.id];
  return (
    <section
      className="relative rounded-[28px] overflow-hidden p-6 sm:p-8 h-full flex flex-col"
      style={{ background: `linear-gradient(150deg, #23244380 0%, ${TOKENS.navy} 60%), linear-gradient(150deg, ${g.color} 0%, ${TOKENS.navy} 90%)` }}
    >
      {Icon ? (
        <Icon aria-hidden size={150} color="#FFFFFF" strokeWidth={1.1} className="absolute -right-6 -bottom-8 opacity-10" />
      ) : null}
      <h2 className="text-white/70 text-sm font-bold mb-3">오늘의 추천</h2>
      <p className="text-white text-2xl sm:text-[28px] font-extrabold leading-snug tracking-tight">
        {tip.headline}
        <br />
        {tip.sub}
      </p>
      <p className="text-white/70 text-sm font-medium leading-relaxed mt-3">{tip.body}</p>
      <div className="mt-auto pt-6 flex items-center gap-2.5">
        <span className="text-xs font-extrabold px-3 py-1.5 rounded-full text-white" style={{ background: g.color }}>
          {top.name} {top.score} · {g.label}
        </span>
      </div>
    </section>
  );
}
