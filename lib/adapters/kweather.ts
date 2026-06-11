import 'server-only';
// 케이웨더(KWeather) 예보 어댑터 — 예보 지표(forecast)의 공급자.
//
// ⚠️ KWeather Premium API 의 실제 응답 스키마는 [확인 필요](04-ARCHITECTURE.md §Phase2-5).
//    연동 시점에 응답 필드를 확인하고, 이 파일 안에서만 WeatherInput 의 예보 필드로
//    변환한다. 스키마 가정을 다른 곳에 하드코딩하지 말 것.
//
// API 키는 .env.local 의 KWEATHER_API_KEY 로만 주입한다 (클라이언트 번들 노출 금지).
import type { WeatherInput } from '@/lib/indices/formulas';
import { FORECAST_FIELDS } from '@/lib/weather/fieldSource';

/** 어댑터가 채우는 예보 필드의 부분 집합 */
export type ForecastFields = Partial<Pick<WeatherInput, (typeof FORECAST_FIELDS)[number]>>;

export interface KWeatherResult {
  fields: ForecastFields;
  /** 예보 기준 시각 (ISO) */
  baseAt: string;
}

export class AdapterNotConfiguredError extends Error {
  constructor(adapter: string) {
    super(`${adapter} 미설정: 환경변수 키가 없습니다`);
    this.name = 'AdapterNotConfiguredError';
  }
}

/**
 * 행정동 코드(또는 좌표)로 케이웨더 예보를 조회한다.
 * Phase 1: 키가 없거나 미구현이면 AdapterNotConfiguredError 를 던져 service 가 목업으로 폴백한다.
 */
export async function fetchKWeatherForecast(regionRef: string): Promise<KWeatherResult> {
  const apiKey = process.env.KWEATHER_API_KEY;
  if (!apiKey) throw new AdapterNotConfiguredError('KWeather');

  // TODO(Phase 2): 실제 KWeather Premium API 호출 + 응답 스키마 → ForecastFields 매핑.
  //   const res = await fetch(`https://.../forecast?region=${regionRef}`, { headers: { ... } });
  //   const raw = await res.json();
  //   return { fields: mapKWeatherToForecastFields(raw), baseAt: raw.baseTime };
  void regionRef;
  throw new AdapterNotConfiguredError('KWeather(미구현)');
}
