'use client';
// 트리거 보드 (B2B 데모) — 지수 80 이상 발동 대기 + 추천 액션.
// 추후 /biz 라우트로 이동 검토 (CLAUDE.md §5: 일반 화면에 헤징·금융 안내 비노출).
import { useMemo } from 'react';
import { TOKENS } from '@/config/tokens';
import { useWeather } from '@/lib/weather/client';
import { computeIndices } from '@/lib/indices/formulas';
import { TRIGGER_THRESHOLD } from '@/lib/indices/grade';
import { triggerAction } from '@/lib/indices/catalog';
import Eyebrow from '@/components/Eyebrow';

export default function TriggerPage() {
  const { bundle, regionName } = useWeather();
  const triggers = useMemo(
    () =>
      computeIndices(bundle.input)
        .filter((i) => i.score >= TRIGGER_THRESHOLD)
        .sort((a, b) => b.score - a.score)
        .map((i) => ({ ...i, action: triggerAction(i.id) })),
    [bundle.input],
  );

  return (
    <section className="rounded-2xl p-5 sm:p-6 bg-surface shadow-card card-enter">
      <Eyebrow>{regionName}</Eyebrow>
      <h3 className="text-lg font-extrabold tracking-tight mb-1">트리거 보드</h3>
      <p className="text-sm font-medium mb-4 text-slate">지수 {TRIGGER_THRESHOLD} 이상 발동 대기 — 운영자 승인 시 실행됩니다.</p>

      {triggers.length === 0 ? (
        <div className="text-[13px] py-12 text-center text-slate">
          발동 조건을 충족한 지수가 없습니다. 지역을 변경해 확인해 보세요.
        </div>
      ) : (
        <div className="space-y-2">
          {triggers.map((t, i) => (
            <div
              key={`${regionName}-${t.id}`}
              className="rounded-xl p-3.5 flex items-center gap-3.5 bg-paper card-enter transition-[box-shadow,transform] duration-200 hover:shadow-card"
              style={{ animationDelay: `${Math.min(i, 12) * 40}ms` }}
            >
              <span
                className="font-extrabold text-xl w-10 shrink-0 tracking-tight"
                style={{ color: TOKENS.heat, fontVariantNumeric: 'tabular-nums' }}
              >
                {t.score}
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-[15px] font-extrabold truncate">
                  {t.name}
                  <span className="font-medium text-[11px] ml-1.5 text-slate">{t.cat}</span>
                </div>
                <div className="text-[13px] font-medium truncate text-slate mt-0.5">{t.action}</div>
              </div>
              <span
                className="text-[11px] font-semibold px-2.5 py-1 rounded-full shrink-0"
                style={{ background: '#FFF4E6', color: TOKENS.amber }}
              >
                승인 대기
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
