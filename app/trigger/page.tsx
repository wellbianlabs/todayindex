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
    <section className="rounded-xl p-4 sm:p-5 bg-surface border border-hairline card-enter">
      <Eyebrow>{regionName}</Eyebrow>
      <h3 className="font-display text-base font-bold tracking-tight mb-1">트리거 보드</h3>
      <p className="text-[11px] mb-4 text-slate">지수 {TRIGGER_THRESHOLD} 이상 발동 대기 — 운영자 승인 시 실행됩니다.</p>

      {triggers.length === 0 ? (
        <div className="text-xs py-10 text-center font-mono text-slate">
          발동 조건을 충족한 지수가 없습니다. 지역을 변경해 확인해 보세요.
        </div>
      ) : (
        <div className="space-y-2">
          {triggers.map((t, i) => (
            <div
              key={`${regionName}-${t.id}`}
              className="rounded-lg p-3 flex items-center gap-3 border border-hairline card-enter transition-colors duration-200 hover:border-amber"
              style={{ animationDelay: `${Math.min(i, 12) * 40}ms` }}
            >
              <span className="font-display font-black text-xl w-10 shrink-0" style={{ color: TOKENS.heat, fontVariantNumeric: 'tabular-nums' }}>
                {t.score}
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-[13px] font-bold truncate">
                  {t.name}
                  <span className="font-normal text-[10px] ml-1.5 font-mono text-slate">{t.cat}</span>
                </div>
                <div className="text-[11px] truncate text-slate">{t.action}</div>
              </div>
              <span
                className="text-[10px] px-2 py-1 rounded-md shrink-0 font-mono"
                style={{ background: '#FFF4E2', color: TOKENS.amber }}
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
