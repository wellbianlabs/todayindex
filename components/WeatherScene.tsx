'use client';
// 히어로 날씨 장면 — 실제 기상 상태(국면·강도·풍속)를 반영하는 배경 애니메이션.
// 강수/강설: 캔버스 입자(풍속이 빗줄기 기울기·눈 표류에 반영), 폭염/맑음: 태양 맥동, 흐림: 구름 드리프트.
// prefers-reduced-motion 시 입자 애니메이션을 생략하고 정적 그라데이션만 남긴다(접근성 바닥선).
import { useEffect, useRef } from 'react';
import { TOKENS } from '@/config/tokens';
import type { ConditionInfo, WeatherCondition } from '@/lib/weather/condition';

// 하늘 그라데이션 — 한랭 기상지 페이퍼 톤을 벗어나지 않는 옅은 워시
const SKY: Record<WeatherCondition, string> = {
  rain: 'linear-gradient(168deg, #E3ECF7 0%, #EDF2F8 55%, #F4F7F9 100%)',
  snow: 'linear-gradient(168deg, #EAF0F7 0%, #F1F5FA 55%, #F8FAFC 100%)',
  heat: 'linear-gradient(168deg, #FAEEE8 0%, #F8F1EC 50%, #F4F7F9 100%)',
  cloudy: 'linear-gradient(168deg, #E9EEF3 0%, #EFF3F6 55%, #F4F7F9 100%)',
  clear: 'linear-gradient(168deg, #E7F1FA 0%, #EFF5F9 55%, #F4F7F9 100%)',
};

interface Particle {
  x: number; // 0~1 정규화 좌표
  y: number;
  s: number; // 입자 크기·속도 계수
  p: number; // 위상(눈 흔들림용)
}

export default function WeatherScene({ info, wind }: { info: ConditionInfo; wind: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const precip = info.condition === 'rain' || info.condition === 'snow';

  useEffect(() => {
    if (!precip) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let W = 0;
    let H = 0;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      W = r.width;
      H = r.height;
      canvas.width = Math.max(1, Math.round(W * dpr));
      canvas.height = Math.max(1, Math.round(H * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const isSnow = info.condition === 'snow';
    // 강도·풍속이 입자 수와 운동을 결정 — "실제 날씨"를 계기처럼 번역
    const count = Math.round((isSnow ? 46 : 64) * (0.45 + info.intensity * 0.75));
    const drift = Math.min(3, wind * 0.32);
    const particles: Particle[] = Array.from({ length: count }, () => ({
      x: Math.random() * 1.2 - 0.1,
      y: Math.random(),
      s: 0.4 + Math.random() * 0.9,
      p: Math.random() * Math.PI * 2,
    }));

    let raf = 0;
    const step = () => {
      ctx.clearRect(0, 0, W, H);
      for (const pt of particles) {
        if (isSnow) {
          pt.y += 0.0016 + pt.s * 0.0018;
          pt.x += Math.sin(pt.y * 7 + pt.p) * 0.0007 + drift * 0.0005;
        } else {
          pt.y += 0.011 + pt.s * 0.015 * (0.7 + info.intensity * 0.6);
          pt.x += drift * 0.0021;
        }
        if (pt.y > 1.06) {
          pt.y = -0.06;
          pt.x = Math.random() * 1.2 - 0.1;
        }
        if (pt.x > 1.12) pt.x -= 1.24;
        const x = pt.x * W;
        const y = pt.y * H;
        if (isSnow) {
          ctx.fillStyle = `rgba(146, 168, 194, ${0.3 + pt.s * 0.32})`;
          ctx.beginPath();
          ctx.arc(x, y, 0.9 + pt.s * 1.7, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.strokeStyle = `rgba(29, 91, 214, ${0.14 + pt.s * 0.2})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x - drift * 4.5, y - (6.5 + pt.s * 8.5));
          ctx.stroke();
        }
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [precip, info.condition, info.intensity, wind]);

  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden pointer-events-none" style={{ background: SKY[info.condition] }}>
      {/* 태양 — 맑음(앰버)·폭염(경보 적) 맥동 */}
      {(info.condition === 'clear' || info.condition === 'heat') && (
        <div
          className="absolute -top-10 -right-10 w-40 h-40 rounded-full anim-sun"
          style={{
            background:
              info.condition === 'heat'
                ? `radial-gradient(circle, ${TOKENS.heat}2E 0%, ${TOKENS.heat}14 45%, transparent 70%)`
                : `radial-gradient(circle, ${TOKENS.amber}26 0%, ${TOKENS.amber}0F 45%, transparent 70%)`,
          }}
        />
      )}
      {/* 폭염 — 지면 열기 워시 */}
      {info.condition === 'heat' && (
        <div
          className="absolute bottom-0 left-0 right-0 h-16 anim-heat"
          style={{ background: `linear-gradient(0deg, ${TOKENS.heat}12 0%, transparent 100%)` }}
        />
      )}
      {/* 구름 — 흐림·강수·강설 시 드리프트 */}
      {(info.condition === 'cloudy' || precip) && (
        <>
          <div className="absolute top-4 w-36 h-10 rounded-full bg-white/80 blur-md anim-cloud" style={{ animationDuration: '46s' }} />
          <div className="absolute top-12 w-48 h-12 rounded-full bg-white/60 blur-lg anim-cloud" style={{ animationDuration: '64s', animationDelay: '-22s' }} />
          <div className="absolute top-1 w-28 h-8 rounded-full bg-white/70 blur-md anim-cloud" style={{ animationDuration: '38s', animationDelay: '-9s' }} />
        </>
      )}
      {precip && <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />}
    </div>
  );
}
