// 날씨 데이터 계약 — 서버 라우트(app/api/weather)와 클라이언트가 공유한다.
import type { WeatherInput } from '@/lib/indices/formulas';

/** 외부 데이터 공급자. mock = 키 미설정/폴백 시 목업. */
export type Provider = 'kweather' | 'kma' | 'mock';

/**
 * 데이터 출처 요약.
 * - official: 공식 실시간 지표 출처 — 기상청(KMA) 실시간 기준 (사용자 지정)
 * - forecast: 예보 지표 출처 — 케이웨더(KWeather) 기준 (사용자 지정)
 */
export interface WeatherSource {
  official: Provider;
  forecast: Provider;
}

/** 클라이언트로 내려가는 날씨 번들. */
export interface WeatherBundle {
  /** 동 코드 (lib/regions/dong.ts) */
  regionCode: string;
  regionName: string;
  input: WeatherInput;
  /** 기상청 공식 체감온도 (산식: lib/weather/feelsLike.ts) */
  feelsLike: number;
  source: WeatherSource;
  /** 기상청 실시간 관측 시각 (ISO). 목업이면 null. */
  observedAt: string | null;
  /** 케이웨더 예보 기준 시각 (ISO). 목업이면 null. */
  forecastBaseAt: string | null;
  /** 폴백 사유 등 운영 메모 (사용자 화면 비노출, 디버그·배지용) */
  notes: string[];
}
