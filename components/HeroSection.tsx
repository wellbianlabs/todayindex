'use client';
// 히어로 — 풀블리드 실사 날씨 영상 배너. 영상이 배너 전체를 채우고,
// 좌측 헤드라인·CTA는 옅은 화이트 베일 위에, 우측은 글래스 정보 카드(다이얼+최고 지수).
import { BRAND } from '@/config/brand';
import { TOKENS } from '@/config/tokens';
import type { ConditionInfo } from '@/lib/weather/condition';
import type { IndexScore } from '@/lib/indices/formulas';
import { grade } from '@/lib/indices/grade';
import Dial from './Dial';
import WeatherScene from './WeatherScene';
import ConditionBadge from './ConditionBadge';

export default function HeroSection({
  regionName,
  top,
  condition,
  onSeeAll,
}: {
  regionName: string;
  top: IndexScore;
  condition: ConditionInfo;
  onSeeAll: () => void;
}) {
  const tg = grade(top.score);

  return (
    <section
      className="relative rounded-[32px] overflow-hidden mb-6"
      style={{ boxShadow: '0 20px 50px rgba(45,44,90,0.12)' }}
    >
      {/* 배너 전체를 채우는 날씨 영상 */}
      <WeatherScene info={condition} />

      <div className="absolute top-4 right-4 sm:top-5 sm:right-5 z-10">
        <ConditionBadge info={condition} />
      </div>

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center px-6 py-10 sm:px-12 sm:py-14">
        {/* 좌측 — 헤드라인 */}
        <div className="text-center lg:text-left">
          <h1 className="font-black tracking-tight text-[38px] leading-[1.12] sm:text-[52px]">{BRAND.name}</h1>
          <p className="font-black tracking-tight text-[23px] sm:text-[32px] mt-1" style={{ color: TOKENS.primary }}>
            더 나은 하루를 계획하세요
          </p>
          <p className="text-[15px] sm:text-base font-semibold leading-relaxed text-slate mt-4 max-w-md mx-auto lg:mx-0">
            먹거리, 레저, 생활, 건강까지 — 동 단위 날씨로 매일 업데이트되는 57가지 생활 지수를 확인하세요.
          </p>
          <div className="flex items-center justify-center lg:justify-start gap-4 mt-7">
            <button
              type="button"
              onClick={onSeeAll}
              className="inline-flex items-center gap-2 text-[15px] font-bold text-white px-6 py-3.5 rounded-2xl transition-transform duration-150 hover:-translate-y-0.5 active:scale-95"
              style={{ background: TOKENS.primary, boxShadow: '0 10px 24px rgba(79,70,229,0.32)' }}
            >
              전체 지수 보기 <span aria-hidden>→</span>
            </button>
            <div className="text-[13px] font-bold text-slate text-left">
              57종 지수 · 동 단위
              <br />
              매일 업데이트
            </div>
          </div>
        </div>

        {/* 우측 — 글래스 정보 카드 */}
        <div
          className="mx-auto lg:ml-auto w-full max-w-[420px] rounded-3xl px-6 py-6 sm:px-7 sm:py-7 flex items-center gap-5"
          style={{
            background: 'rgba(255,255,255,0.72)',
            border: '1px solid rgba(255,255,255,0.85)',
            boxShadow: '0 16px 40px rgba(45,44,90,0.14)',
            backdropFilter: 'blur(10px)',
          }}
        >
          <Dial score={top.score} color={tg.color} />
          <div className="min-w-0">
            <div className="text-[13px] font-bold text-slate">{regionName} · 오늘의 최고 지수</div>
            <div className="text-2xl sm:text-[28px] font-black tracking-tight leading-tight mt-0.5 truncate">{top.name}</div>
            <span className="inline-block text-xs font-extrabold px-3 py-1 rounded-full text-white mt-2" style={{ background: tg.color }}>
              {tg.label}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
