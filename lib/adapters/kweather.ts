import 'server-only';
// 케이웨더(KWeather) 예보 어댑터 — 예보 지표(forecast)의 공급자.
//
// ⚠️ 실제 엔드포인트·응답 스키마는 케이웨더 API 문서 확인 후 mapResponse()에만 반영한다
//    (스키마 가정을 어댑터 밖에 하드코딩 금지 — 04-ARCHITECTURE §Phase2-5).
// 환경변수: KWEATHER_API_KEY(필수), KWEATHER_API_BASE(엔드포인트 베이스 URL).
import type { WeatherInput } from '@/lib/indices/formulas';
import { AdapterNotConfiguredError } from './kma';

export type ForecastFields = Partial<
  Pick<WeatherInput, 'rainProb' | 'rainTmrw' | 'nightTemp' | 'tempDiff' | 'uv' | 'pollen' | 'pm' | 'cloud' | 'snow'>
>;

export interface KWeatherResult {
  fields: ForecastFields;
  /** 예보 기준 시각 (ISO) */
  baseAt: string;
}

/**
 * 케이웨더 응답 → ForecastFields 매핑. 문서 확보 후 이 함수만 구현하면 된다.
 * @param raw API 원본 응답
 */
function mapResponse(raw: unknown): KWeatherResult {
  void raw;
  // TODO(케이웨더 문서 수령 후): 필드 매핑 작성
  throw new AdapterNotConfiguredError('케이웨더(스키마 매핑 대기)');
}

/** 위경도로 케이웨더 예보를 조회한다. 키/베이스 URL 미설정 시 AdapterNotConfiguredError. */
export async function fetchKWeatherForecast(lat: number, lon: number): Promise<KWeatherResult> {
  const apiKey = process.env.KWEATHER_API_KEY;
  const base = process.env.KWEATHER_API_BASE;
  if (!apiKey || !base) throw new AdapterNotConfiguredError('케이웨더');

  const res = await fetch(`${base}?lat=${lat}&lon=${lon}`, {
    headers: { Authorization: `Bearer ${apiKey}` },
    next: { revalidate: 0 },
  });
  if (!res.ok) throw new Error(`케이웨더 HTTP ${res.status}`);
  return mapResponse(await res.json());
}

export { AdapterNotConfiguredError };
