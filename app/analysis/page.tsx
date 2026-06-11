// 분석 — 근거 차트 2종 + 유형 분류 57종.
import { TOKENS } from '@/config/tokens';
import Eyebrow from '@/components/Eyebrow';
import RainUpliftChart from '@/components/charts/RainUpliftChart';
import HeatCurveChart from '@/components/charts/HeatCurveChart';
import { TYPE_GROUPS } from '@/lib/indices/evidence';

export const metadata = { title: '분석 — 오늘지수' };

export default function AnalysisPage() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
      <section className="rounded-xl p-4 sm:p-5 bg-surface border border-hairline card-enter">
        <Eyebrow>EVIDENCE · A2</Eyebrow>
        <h3 className="font-display text-base font-bold tracking-tight mb-1">장마·강수 시 매출 상승 품목</h3>
        <p className="text-[11px] mb-3 text-slate">유통사 발표·보도 수치(%) — 카드 데이터 검증 전 초기 가설.</p>
        <RainUpliftChart />
      </section>

      <section className="rounded-xl p-4 sm:p-5 bg-surface border border-hairline card-enter" style={{ animationDelay: '80ms' }}>
        <Eyebrow>MODEL · NONLINEAR</Eyebrow>
        <h3 className="font-display text-base font-bold tracking-tight mb-1">기온 × 수요 — 역U자 구조</h3>
        <p className="text-[11px] mb-3 text-slate">폭염 임계(31°C) 초과 시 외출 억제로 수혜 품목도 하락.</p>
        <HeatCurveChart />
      </section>

      <section className="rounded-xl p-4 sm:p-5 lg:col-span-2 bg-surface border border-hairline card-enter" style={{ animationDelay: '160ms' }}>
        <Eyebrow>ARCHITECTURE</Eyebrow>
        <h3 className="font-display text-base font-bold tracking-tight mb-3">지수 유형 분류 — 57종</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-[12px] leading-relaxed">
          {TYPE_GROUPS.map((g) => (
            <div key={g.title} className="pl-3" style={{ borderLeft: `2px solid ${TOKENS[g.token]}` }}>
              <div className="font-bold mb-0.5" style={{ color: TOKENS[g.token] }}>
                {g.title}
              </div>
              {g.items}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
