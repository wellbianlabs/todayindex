// 날씨 국면 판정 — 히어로 애니메이션·국면 배지의 단일 기준.
// WeatherInput(실측+예보 병합값)에서 현재 국면과 강도(0~1)를 도출한다. 순수 함수.
import type { WeatherInput } from '@/lib/indices/formulas';

export type WeatherCondition = 'snow' | 'rain' | 'heat' | 'cloudy' | 'clear';

export interface ConditionInfo {
  condition: WeatherCondition;
  /** 한국어 국면명 */
  label: string;
  /** 모노 아이브로우용 영문 */
  labelEn: string;
  /** 애니메이션 강도 0~1 (입자 수·속도에 반영) */
  intensity: number;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/** 판정 우선순위: 강설 > 강수 > 폭염 > 흐림 > 맑음 */
export function deriveCondition(w: WeatherInput): ConditionInfo {
  if (w.snow > 0) {
    return { condition: 'snow', label: '강설', labelEn: 'SNOW', intensity: clamp01(w.snow / 10) };
  }
  if (w.rainMm > 0 || w.rainProb >= 60) {
    return {
      condition: 'rain',
      label: '강수',
      labelEn: 'RAIN',
      intensity: clamp01(Math.max(w.rainProb / 100, w.rainMm / 30)),
    };
  }
  if (w.temp > 31) {
    return { condition: 'heat', label: '폭염', labelEn: 'HEAT', intensity: clamp01((w.temp - 31) / 6) };
  }
  if (w.cloud >= 60) {
    return { condition: 'cloudy', label: '흐림', labelEn: 'CLOUDY', intensity: clamp01(w.cloud / 100) };
  }
  return { condition: 'clear', label: '맑음', labelEn: 'CLEAR', intensity: clamp01(w.uv / 10) };
}
