'use client';
// 분석 페이지 본체 — 데이터 리포트 구성:
// 핵심 스탯 밴드 / 오늘의 지역 라이브 분석 / 수요 이동(역상관 페어) / 근거 차트 4종 /
// 산정 방법론(3단계·검증 등급·변수 사전) / 유형 분류.
// 모든 외부 수치는 보도 기반 초기 가설로 표기 — "실데이터 기반" 표현 금지 (CLAUDE.md §3).
import { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, LineChart, Line, CartesianGrid } from 'recharts';
import { ArrowDownRight, ArrowUpRight, Flower2, Sun, Leaf, Snowflake, type LucideIcon } from 'lucide-react';
import { TOKENS } from '@/config/tokens';
import { useWeather } from '@/lib/weather/client';
import { computeIndices, type IndexScore, type WeatherInput as WInput } from '@/lib/indices/formulas';
import { grade, VERIFY } from '@/lib/indices/grade';
import { CATS, CAT_TINT, INDEX_ICONS } from '@/lib/indices/catalog';
import { COLD_UPLIFT, TRUST_RANK, PAIRS, EVOLUTION, TYPE_GROUPS, SEASONS, CASE_STUDY } from '@/lib/indices/evidence';
import { FIELD_SOURCE, FIELD_LABELS } from '@/lib/weather/fieldSource';
import type { WeatherInput } from '@/lib/indices/formulas';
import Eyebrow from '@/components/Eyebrow';
import RainUpliftChart from '@/components/charts/RainUpliftChart';
import HeatCurveChart from '@/components/charts/HeatCurveChart';

const GRADE_ORDER = ['폭발', '좋음', '보통', '아쉬움', '포기'] as const;

const SEASON_ICON: Record<string, LucideIcon> = { spring: Flower2, summer: Sun, autumn: Leaf, winter: Snowflake };

// B사 사례 시뮬레이션 베이스 — 기온 28°C 고정 여름 조건 (지역과 무관, 결정적)
const CASE_BASE: WInput = {
  rainProb: 0, rainTmrw: 0, rainMm: 0, temp: 28, humid: 65, pm: 20,
  wind: 2.5, cloud: 40, uv: 7, tempDiff: 7, nightTemp: 23, pollen: 10, snow: 0,
};

/** 강수확률 0→100% 변화에 따른 아이스크림지수 — 실제 산식(formulas.ts) 그대로 계산 */
function icecreamRainCurve(): { rainProb: number; score: number }[] {
  return Array.from({ length: 11 }, (_, i) => {
    const rp = i * 10;
    const w: WInput = { ...CASE_BASE, rainProb: rp, rainMm: rp >= 70 ? 8 : rp >= 40 ? 2 : 0, cloud: 40 + rp * 0.5 };
    const score = computeIndices(w).find((x) => x.id === 'icecream')!.score;
    return { rainProb: rp, score };
  });
}

function Section({ eyebrow, title, desc, children, className = '' }: {
  eyebrow: string; title: string; desc?: string; children: React.ReactNode; className?: string;
}) {
  return (
    <section className={`rounded-[28px] bg-surface shadow-card p-5 sm:p-7 ${className}`}>
      <Eyebrow>{eyebrow}</Eyebrow>
      <h3 className="text-lg font-extrabold tracking-tight mb-1">{title}</h3>
      {desc && <p className="text-sm font-medium mb-4 text-slate">{desc}</p>}
      {children}
    </section>
  );
}

export default function AnalysisContent() {
  const { bundle, regionName } = useWeather();
  const all = useMemo(() => computeIndices(bundle.input).sort((a, b) => b.score - a.score), [bundle.input]);

  // ── 라이브 집계 ──
  const gradeCounts = useMemo(() => {
    const m = new Map<string, { n: number; color: string }>();
    for (const g of GRADE_ORDER) m.set(g, { n: 0, color: grade(g === '폭발' ? 90 : g === '좋음' ? 75 : g === '보통' ? 55 : g === '아쉬움' ? 35 : 10).color });
    for (const ix of all) {
      const g = grade(ix.score);
      m.get(g.label)!.n += 1;
    }
    return GRADE_ORDER.map((label) => ({ label, ...m.get(label)! }));
  }, [all]);

  const catAvg = useMemo(
    () =>
      CATS.filter((c) => c !== '전체')
        .map((c) => {
          const list = all.filter((ix) => ix.cat === c);
          const avg = Math.round(list.reduce((s, ix) => s + ix.score, 0) / Math.max(1, list.length));
          return { cat: c.replace('·', '·'), avg };
        })
        .sort((a, b) => b.avg - a.avg),
    [all],
  );

  const verifyCounts = useMemo(() => {
    const partial = all.filter((ix) => ix.verify === 'partial').length;
    return { partial, model: all.length - partial };
  }, [all]);

  const byId = useMemo(() => new Map(all.map((ix) => [ix.id, ix])), [all]);

  return (
    <div className="space-y-4">
      {/* 페이지 헤더 + 핵심 스탯 밴드 */}
      <div className="px-1 pt-2">
        <h2 className="text-2xl sm:text-3xl font-black tracking-tight">데이터 분석</h2>
        <p className="text-sm sm:text-[15px] font-medium text-slate mt-1.5">
          날씨가 소비를 어떻게 움직이는지 — 근거 데이터와 산정 방법론을 투명하게 공개합니다.
        </p>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { v: '57종', k: '생활지수', sub: '9개 카테고리' },
          { v: '13개', k: '기상 변수', sub: '기상청 실시간 + 케이웨더 예보' },
          { v: `${verifyCounts.partial}종`, k: '부분 검증', sub: `모델 추정 ${verifyCounts.model}종` },
          { v: '3쌍', k: '역상관 페어', sub: '수요 이동 관측' },
        ].map((s, i) => (
          <div key={s.k} className="rounded-2xl bg-surface shadow-card p-4 sm:p-5 card-enter" style={{ animationDelay: `${i * 50}ms` }}>
            <div className="text-[26px] sm:text-3xl font-black tracking-tight" style={{ color: TOKENS.primary }}>{s.v}</div>
            <div className="text-sm font-bold mt-0.5">{s.k}</div>
            <div className="text-xs font-medium text-slate mt-0.5">{s.sub}</div>
          </div>
        ))}
      </div>

      {/* 오늘의 지역 라이브 분석 */}
      <Section
        eyebrow={`LIVE · ${regionName}`}
        title="오늘의 지수 분포"
        desc="현재 선택한 지역의 기상 조건으로 57종 지수를 산출한 실시간 분포입니다."
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 등급 분포 — 스택 바 + 칩 */}
          <div>
            <div className="flex h-4 rounded-full overflow-hidden mb-4">
              {gradeCounts.map((g) =>
                g.n > 0 ? (
                  <div key={g.label} style={{ width: `${(g.n / all.length) * 100}%`, background: g.color }} title={`${g.label} ${g.n}종`} />
                ) : null,
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {gradeCounts.map((g) => (
                <div key={g.label} className="flex items-center gap-2 rounded-xl border border-hairline px-3 py-2.5">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: g.color }} />
                  <span className="text-[13px] font-bold">{g.label}</span>
                  <span className="ml-auto text-base font-black" style={{ color: g.color, fontVariantNumeric: 'tabular-nums' }}>{g.n}</span>
                </div>
              ))}
              <div className="flex items-center gap-2 rounded-xl bg-paper px-3 py-2.5">
                <span className="text-[13px] font-bold text-slate">합계</span>
                <span className="ml-auto text-base font-black text-slate" style={{ fontVariantNumeric: 'tabular-nums' }}>{all.length}</span>
              </div>
            </div>
          </div>
          {/* 카테고리 평균 점수 */}
          <div>
            <ResponsiveContainer width="100%" height={236}>
              <BarChart data={catAvg} layout="vertical" margin={{ left: 30, right: 34 }}>
                <XAxis type="number" domain={[0, 100]} hide />
                <YAxis type="category" dataKey="cat" width={74} tick={{ fontSize: 12, fontWeight: 700, fill: TOKENS.ink }} stroke="transparent" />
                <Tooltip formatter={(v: number) => [`${v}점`, '카테고리 평균']} />
                <Bar dataKey="avg" radius={[0, 6, 6, 0]} barSize={14} label={{ position: 'right', fontSize: 11, fontWeight: 700, fill: TOKENS.slate }}>
                  {catAvg.map((d) => (
                    <Cell key={d.cat} fill={grade(d.avg).color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <p className="text-[11px] font-medium text-slate mt-1">카테고리 평균 점수 — 막대 색은 등급색</p>
          </div>
        </div>
      </Section>

      {/* 수요 이동 — 역상관 페어 */}
      <Section
        eyebrow="CORRELATION · PAIRS"
        title="수요는 사라지지 않고 이동합니다"
        desc="악천후는 수요를 없애는 게 아니라 옮깁니다 — 같은 날씨에서 반대로 움직이는 지수 3쌍의 실시간 대비."
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {PAIRS.map(({ outdoor, indoor, story }) => {
            const o = byId.get(outdoor) as IndexScore;
            const ind = byId.get(indoor) as IndexScore;
            if (!o || !ind) return null;
            const winner = ind.score >= o.score ? 'indoor' : 'outdoor';
            const rows: { ix: IndexScore; up: boolean }[] = [
              { ix: o, up: winner === 'outdoor' },
              { ix: ind, up: winner === 'indoor' },
            ];
            return (
              <div key={outdoor} className="rounded-2xl border border-hairline p-4">
                {rows.map(({ ix, up }) => {
                  const g = grade(ix.score);
                  const Icon = INDEX_ICONS[ix.id];
                  const tint = CAT_TINT[ix.cat] ?? { bg: '#EEF0F7', fg: '#5D6379' };
                  return (
                    <div key={ix.id} className="flex items-center gap-2.5 py-1.5">
                      <span className="w-8 h-8 rounded-full flex items-center justify-center shrink-0" style={{ background: tint.bg, color: tint.fg }}>
                        {Icon ? <Icon size={15} color="currentColor" strokeWidth={2} /> : null}
                      </span>
                      <span className="text-[13px] font-bold truncate flex-1">{ix.name}</span>
                      {up ? (
                        <ArrowUpRight size={15} color={TOKENS.green} strokeWidth={2.6} />
                      ) : (
                        <ArrowDownRight size={15} color={TOKENS.bad} strokeWidth={2.6} />
                      )}
                      <span className="text-lg font-black w-8 text-right" style={{ color: g.color, fontVariantNumeric: 'tabular-nums' }}>
                        {ix.score}
                      </span>
                    </div>
                  );
                })}
                <p className="text-xs font-medium text-slate leading-relaxed mt-2 pt-2 border-t border-hairline">{story}</p>
              </div>
            );
          })}
        </div>
      </Section>

      {/* 사례 연구 — B사 (익명) */}
      <Section eyebrow={CASE_STUDY.eyebrow} title={CASE_STUDY.title} desc={CASE_STUDY.intro}>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          <div className="space-y-2.5">
            {CASE_STUDY.bullets.map((b) => (
              <div key={b.k} className="rounded-xl border border-hairline px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-extrabold px-2 py-0.5 rounded-full shrink-0" style={{ background: '#EEF0FB', color: TOKENS.primary }}>
                    {b.k}
                  </span>
                  <span className="text-[11px] font-semibold text-slate ml-auto shrink-0">{b.src}</span>
                </div>
                <p className="text-[13px] font-medium leading-relaxed mt-1.5">{b.v}</p>
              </div>
            ))}
          </div>
          <div>
            <ResponsiveContainer width="100%" height={228}>
              <LineChart data={icecreamRainCurve()} margin={{ top: 8, right: 14, left: -12 }}>
                <CartesianGrid stroke={TOKENS.hairline} strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="rainProb" unit="%" tick={{ fontSize: 11, fontWeight: 600, fill: TOKENS.slate }} stroke="transparent" />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fontWeight: 600, fill: TOKENS.slate }} stroke="transparent" />
                <Tooltip formatter={(v: number) => [`${v}점`, '아이스크림지수']} labelFormatter={(l) => `강수확률 ${l}%`} />
                <Line type="monotone" dataKey="score" stroke={TOKENS.rain} strokeWidth={2.5} dot={{ r: 3, fill: TOKENS.rain, strokeWidth: 0 }} activeDot={{ r: 4.5 }} />
              </LineChart>
            </ResponsiveContainer>
            <p className="text-[11px] font-medium text-slate mt-1.5">{CASE_STUDY.caption}</p>
          </div>
        </div>
      </Section>

      {/* 근거 데이터 차트 2×2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Section eyebrow="EVIDENCE · A2" title="장마·강수 시 매출 상승 품목" desc="유통사 발표·보도 수치(%) — 카드 데이터 검증 전 초기 가설.">
          <RainUpliftChart />
        </Section>
        <Section eyebrow="EVIDENCE · A5" title="한파 급등 품목 — 겨울 대칭" desc="기온 급락 주간 편의점 보도 수치(%) — 겨울 지수 라인업의 근거.">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={COLD_UPLIFT} layout="vertical" margin={{ left: 18, right: 40 }}>
              <XAxis type="number" tick={{ fontSize: 11, fontWeight: 600, fill: TOKENS.slate }} stroke={TOKENS.slate} />
              <YAxis type="category" dataKey="name" width={150} tick={{ fontSize: 12, fontWeight: 600, fill: TOKENS.ink }} stroke={TOKENS.slate} />
              <Tooltip formatter={(v: number) => [`+${v}%`, '증가율']} />
              <Bar dataKey="v" radius={[0, 6, 6, 0]} barSize={22} label={{ position: 'right', fontSize: 11, fontWeight: 700, fill: TOKENS.slate, formatter: (v: number) => `+${v}%` }}>
                {COLD_UPLIFT.map((_, i) => (
                  <Cell key={i} fill="#6366F1" />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Section>
        <Section eyebrow="MODEL · NONLINEAR" title="기온 × 수요 — 역U자 구조" desc="폭염 임계(31°C) 초과 시 외출 억제로 수혜 품목도 하락.">
          <HeatCurveChart />
        </Section>
        <Section eyebrow="EVIDENCE · A6" title="검증 강도 순위" desc="현재 근거가 가장 강한 지수 순 — 보도·유통사 발표 기준 초기 가설.">
          <div className="space-y-2.5">
            {TRUST_RANK.map((t) => (
              <div key={t.rank} className="flex items-center gap-3 rounded-xl border border-hairline px-3.5 py-3">
                <span
                  className="w-7 h-7 rounded-full flex items-center justify-center text-[13px] font-black text-white shrink-0"
                  style={{ background: t.rank === 1 ? TOKENS.primary : '#9AA1C9' }}
                >
                  {t.rank}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-[14px] font-extrabold truncate">{t.name}</div>
                  <div className="text-xs font-medium text-slate truncate">{t.basis}</div>
                </div>
                <span className="text-xs font-extrabold px-2.5 py-1 rounded-full shrink-0" style={{ background: '#EEF0FB', color: TOKENS.primary }}>
                  {t.range}
                </span>
              </div>
            ))}
          </div>
        </Section>
      </div>

      {/* 계절별 분석 보고서 */}
      <Section
        eyebrow="SEASONAL REPORT"
        title="계절별 분석 보고서"
        desc="계절마다 수요를 움직이는 기상 동인이 다릅니다 — 시즌별 핵심 동인과 대표 지수, 근거 요약."
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {SEASONS.map((s) => {
            const Icon = SEASON_ICON[s.key];
            return (
              <div key={s.key} className="rounded-2xl border border-hairline p-4 flex flex-col">
                <div className="flex items-center gap-2.5 mb-2.5">
                  <span className="w-9 h-9 rounded-full flex items-center justify-center shrink-0" style={{ background: s.bg, color: s.color }}>
                    {Icon ? <Icon size={17} strokeWidth={2} /> : null}
                  </span>
                  <div>
                    <div className="text-[15px] font-extrabold tracking-tight leading-none">{s.name}</div>
                    <div className="text-[11px] font-bold text-slate mt-1">{s.period}</div>
                  </div>
                </div>
                <div className="text-xs font-bold mb-2" style={{ color: s.color }}>{s.driver}</div>
                <div className="flex flex-wrap gap-1 mb-3">
                  {s.indices.map((name) => (
                    <span key={name} className="text-[11px] font-semibold px-2 py-0.5 rounded-full" style={{ background: s.bg, color: s.color }}>
                      {name}
                    </span>
                  ))}
                </div>
                <p className="text-xs font-medium leading-relaxed text-slate mt-auto pt-2 border-t border-hairline">
                  {s.evidence}
                  <span className="block text-[10px] font-semibold mt-1 opacity-80">{s.source}</span>
                </p>
              </div>
            );
          })}
        </div>
      </Section>

      {/* 산정 방법론 */}
      <Section
        eyebrow="METHODOLOGY"
        title="산정 방법론 — 3단계 진화 구조"
        desc="검증 등급 체계 자체가 신뢰 자산입니다. 실데이터 검증 전 지수는 반드시 '모델 추정'으로 표기합니다."
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
          {EVOLUTION.map((e) => (
            <div key={e.step} className="rounded-2xl border border-hairline p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-black tracking-wider" style={{ color: TOKENS.primary }}>{e.step}</span>
                <span
                  className="text-[11px] font-bold px-2 py-0.5 rounded-full"
                  style={e.state === '현재' ? { background: '#EEF0FB', color: TOKENS.primary } : { background: '#F1F3F7', color: TOKENS.slate }}
                >
                  {e.state}
                </span>
              </div>
              <div className="text-[15px] font-extrabold tracking-tight">{e.title}</div>
              <p className="text-[13px] font-medium text-slate leading-relaxed mt-1.5">{e.body}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 검증 등급 분포 */}
          <div>
            <div className="text-sm font-bold mb-2.5">검증 등급 분포</div>
            <div className="flex h-4 rounded-full overflow-hidden mb-3">
              <div style={{ width: `${(verifyCounts.partial / all.length) * 100}%`, background: TOKENS.amber }} />
              <div style={{ width: `${(verifyCounts.model / all.length) * 100}%`, background: '#C9CEE2' }} />
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="text-xs font-bold px-3 py-1.5 rounded-full" style={{ background: '#FFF4E6', color: TOKENS.amber }}>
                {VERIFY.partial.label} {verifyCounts.partial}종 — 보도·발표 수치로 부분 확인
              </span>
              <span className="text-xs font-bold px-3 py-1.5 rounded-full" style={{ background: '#EEF0F7', color: TOKENS.slate }}>
                {VERIFY.model.label} {verifyCounts.model}종 — 합성 모델 (검증 전)
              </span>
            </div>
          </div>
          {/* 입력 변수 사전 */}
          <div>
            <div className="text-sm font-bold mb-2.5">입력 변수 13종</div>
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(FIELD_SOURCE) as (keyof WeatherInput)[]).map((k) => {
                const official = FIELD_SOURCE[k] === 'official';
                return (
                  <span key={k} className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-full border border-hairline">
                    <span className="w-1.5 h-1.5 rounded-full" style={{ background: official ? TOKENS.ink : TOKENS.rain }} />
                    {FIELD_LABELS[k]}
                  </span>
                );
              })}
            </div>
            <p className="text-[11px] font-medium text-slate mt-2.5">
              <span className="inline-block w-1.5 h-1.5 rounded-full align-middle mr-1" style={{ background: TOKENS.ink }} />
              기상청 실시간(공식) ·
              <span className="inline-block w-1.5 h-1.5 rounded-full align-middle mx-1" style={{ background: TOKENS.rain }} />
              케이웨더 예보
            </p>
          </div>
        </div>
      </Section>

      {/* 유형 분류 */}
      <Section eyebrow="ARCHITECTURE" title="지수 유형 분류 — 57종" desc="트리거 타이밍 설계의 골격 — 같은 날씨라도 수요가 발생하는 '시점'이 다릅니다.">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-sm leading-relaxed">
          {TYPE_GROUPS.map((g) => (
            <div key={g.title} className="pl-3" style={{ borderLeft: `3px solid ${TOKENS[g.token]}` }}>
              <div className="font-bold mb-0.5" style={{ color: TOKENS[g.token] }}>
                {g.title}
              </div>
              {g.items}
            </div>
          ))}
        </div>
        <p className="text-[11px] font-medium text-slate mt-4">
          본 페이지의 외부 수치는 언론 보도·유통사 발표 기반의 초기 가설이며, 통제된 분석값이 아닙니다. 정식 가중치는 실소비 데이터 검증 후 확정됩니다.
        </p>
      </Section>
    </div>
  );
}
