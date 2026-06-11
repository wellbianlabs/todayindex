'use client';
// 히어로 — 라벤더 그라데이션 위 빅 헤드라인 + 인디고 CTA, 우측 글래스 카드 비주얼.
// 우측 메인 글래스 카드에는 실사 날씨 영상 + 다이얼(오늘의 최고 지수)을 담는다.
import { Sun, Umbrella, Beer } from 'lucide-react';
import { BRAND } from '@/config/brand';
import { TOKENS } from '@/config/tokens';
import type { ConditionInfo } from '@/lib/weather/condition';
import type { IndexScore } from '@/lib/indices/formulas';
import { grade } from '@/lib/indices/grade';
import Dial from './Dial';
import WeatherScene from './WeatherScene';
import ConditionBadge from './ConditionBadge';

const FLOATERS = [
  { Icon: Sun, tilt: '-8deg', className: 'hidden lg:flex -left-7 top-6', delay: '0s' },
  { Icon: Umbrella, tilt: '7deg', className: 'hidden lg:flex -right-6 top-14', delay: '-2.2s' },
  { Icon: Beer, tilt: '-5deg', className: 'hidden lg:flex -right-10 bottom-8', delay: '-3.8s' },
];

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
    <section className="relative overflow-visible pt-2 pb-10 sm:pt-8 sm:pb-16">
      {/* 배경 라벤더 글로우 */}
      <div
        aria-hidden
        className="absolute inset-x-0 -top-24 h-[420px] pointer-events-none"
        style={{
          background:
            'radial-gradient(620px 280px at 18% 30%, rgba(99,91,255,0.10), transparent 70%), radial-gradient(520px 260px at 85% 20%, rgba(99,179,255,0.12), transparent 70%)',
        }}
      />
      <div className="relative grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
        {/* 좌측 — 헤드라인 */}
        <div className="text-center lg:text-left">
          <h1 className="font-black tracking-tight text-[40px] leading-[1.12] sm:text-[56px]">{BRAND.name}</h1>
          <p className="font-black tracking-tight text-[24px] sm:text-[34px] mt-1" style={{ color: TOKENS.primary }}>
            더 나은 하루를 계획하세요
          </p>
          <p className="text-[15px] sm:text-base font-medium leading-relaxed text-slate mt-4 max-w-md mx-auto lg:mx-0">
            먹거리, 레저, 생활, 건강까지 — 동 단위 날씨로{' '}
            <br className="hidden sm:block" />
            매일 업데이트되는 57가지 생활 지수를 확인하세요.
          </p>
          <div className="flex items-center justify-center lg:justify-start gap-4 mt-7">
            <button
              type="button"
              onClick={onSeeAll}
              className="inline-flex items-center gap-2 text-[15px] font-bold text-white px-6 py-3.5 rounded-2xl transition-transform duration-150 hover:-translate-y-0.5 active:scale-95"
              style={{ background: TOKENS.primary, boxShadow: '0 10px 24px rgba(79,70,229,0.30)' }}
            >
              전체 지수 보기 <span aria-hidden>→</span>
            </button>
            <div className="text-[13px] font-semibold text-slate">
              57종 지수 · 동 단위
              <br />
              매일 업데이트
            </div>
          </div>
        </div>

        {/* 우측 — 글래스 비주얼: 영상 카드 + 플로팅 아이콘 카드 */}
        <div className="relative mx-auto w-full max-w-[460px]">
          <div
            className="relative rounded-[28px] overflow-hidden"
            style={{ boxShadow: '0 24px 60px rgba(45,44,90,0.18)', border: '1px solid rgba(255,255,255,0.7)' }}
          >
            <div className="relative h-[260px] sm:h-[300px]">
              <WeatherScene info={condition} />
              <div className="absolute top-4 right-4 z-10">
                <ConditionBadge info={condition} />
              </div>
              <div className="relative z-10 h-full flex items-center gap-4 px-6">
                <Dial score={top.score} color={tg.color} />
                <div className="min-w-0">
                  <div className="text-[13px] font-bold text-slate">{regionName} · 오늘의 최고 지수</div>
                  <div className="text-[26px] sm:text-3xl font-black tracking-tight leading-tight mt-0.5">{top.name}</div>
                  <span
                    className="inline-block text-xs font-extrabold px-3 py-1 rounded-full text-white mt-2"
                    style={{ background: tg.color }}
                  >
                    {tg.label}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 플로팅 글래스 아이콘 카드 (장식) */}
          {FLOATERS.map(({ Icon, tilt, className, delay }, i) => (
            <div
              key={i}
              aria-hidden
              className={`glass-float absolute w-16 h-16 rounded-2xl items-center justify-center ${className}`}
              style={
                {
                  '--tilt': tilt,
                  animationDelay: delay,
                  background: 'linear-gradient(145deg, rgba(255,255,255,0.85), rgba(225,228,255,0.55))',
                  border: '1px solid rgba(255,255,255,0.8)',
                  boxShadow: '0 12px 28px rgba(45,44,90,0.14)',
                  backdropFilter: 'blur(6px)',
                } as React.CSSProperties
              }
            >
              <Icon size={26} color={TOKENS.primary} strokeWidth={1.8} />
            </div>
          ))}
          <span aria-hidden className="glass-float absolute -left-3 bottom-4 hidden lg:block w-4 h-4 rounded-full" style={{ background: 'rgba(99,91,255,0.35)', animationDelay: '-1.4s' }} />
        </div>
      </div>
    </section>
  );
}
