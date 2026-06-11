'use client';
// 히어로 날씨 장면 — 실제 기상 국면을 반영하는 실사 영상 배경.
// 국면(강수/강설/폭염/흐림/맑음)별 루프 영상 + 페이퍼 워시 오버레이로 가독성·톤을 유지한다.
// 영상 출처: Mixkit (무료 상업 라이선스, 자가 호스팅 /public/videos).
// prefers-reduced-motion 시 영상을 재생하지 않고 정적 그라데이션만 남긴다.
import { useEffect, useState } from 'react';
import type { ConditionInfo, WeatherCondition } from '@/lib/weather/condition';

const VIDEO: Record<WeatherCondition, string> = {
  rain: '/videos/rain.mp4',
  snow: '/videos/snow.mp4',
  heat: '/videos/heat.mp4',
  cloudy: '/videos/cloudy.mp4',
  clear: '/videos/clear.mp4',
};

// 영상 로딩 전·모션 감소 환경의 정적 폴백 (한랭 기상지 톤)
const FALLBACK: Record<WeatherCondition, string> = {
  rain: 'linear-gradient(168deg, #DEE8F4 0%, #EDF2F8 55%, #F4F7F9 100%)',
  snow: 'linear-gradient(168deg, #E8EEF6 0%, #F1F5FA 55%, #F8FAFC 100%)',
  heat: 'linear-gradient(168deg, #F6EAE2 0%, #F6F0EA 50%, #F4F7F9 100%)',
  cloudy: 'linear-gradient(168deg, #E5EBF1 0%, #EFF3F6 55%, #F4F7F9 100%)',
  clear: 'linear-gradient(168deg, #E2EFF9 0%, #EFF5F9 55%, #F4F7F9 100%)',
};

export default function WeatherScene({ info }: { info: ConditionInfo }) {
  const [ready, setReady] = useState(false);
  const [motionOk, setMotionOk] = useState(false);

  useEffect(() => {
    setMotionOk(!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  // 국면 전환 시 새 영상이 준비될 때까지 폴백 그라데이션으로 크로스페이드
  useEffect(() => {
    setReady(false);
  }, [info.condition]);

  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden" style={{ background: FALLBACK[info.condition] }}>
      {motionOk && (
        <video
          key={info.condition}
          className="absolute inset-0 w-full h-full object-cover transition-opacity duration-[1200ms] ease-out"
          style={{ opacity: ready ? 1 : 0 }}
          src={VIDEO[info.condition]}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          onCanPlay={() => setReady(true)}
        />
      )}
      {/* 가독성 오버레이 — 좌측 페이퍼 워시 → 우측으로 영상이 드러나는 에디토리얼 그라데이션 */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(255,255,255,0.96) 0%, rgba(255,255,255,0.86) 34%, rgba(255,255,255,0.5) 66%, rgba(255,255,255,0.12) 100%)',
        }}
      />
      <div
        className="absolute inset-0"
        style={{ background: 'linear-gradient(0deg, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.35) 30%, transparent 55%)' }}
      />
      {/* 모바일 전용 화이트 베일 — 좁은 화면에서 텍스트가 영상 위에 직접 놓이므로 가독성 보강 */}
      <div className="absolute inset-0 sm:hidden" style={{ background: 'rgba(255,255,255,0.5)' }} />
    </div>
  );
}
