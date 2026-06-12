// 기상 변수별 출처 분류 — 사용자 지정 데이터 전략의 단일 진실원.
//
//   "예보 데이터는 케이웨더(KWeather)를 기준으로 하되,
//    공식 지표는 기상청(KMA) 실시간 데이터를 기준으로 한다."
//
// 따라서 WeatherInput 의 각 필드는 두 부류로 나뉜다:
//   - official : 현재 실측되는 공식 지표 → 기상청 실시간 관측에서 가져온다.
//   - forecast : 예보·전망 성격의 지표   → 케이웨더 예보에서 가져온다.
//
// 이 매핑은 lib/weather/service.ts 의 병합 로직과 UI 출처 표기의 기준이 된다.
// (실제 API 응답 필드 → 이 분류로의 변환은 어댑터에서 격리한다 — 스키마 가정 하드코딩 금지)
import type { WeatherInput } from '@/lib/indices/formulas';

export type FieldKind = 'official' | 'forecast';

export const FIELD_SOURCE: Record<keyof WeatherInput, FieldKind> = {
  // 기상청 초단기실황 관측 (공식 지표) — T1H/REH/WSD/RN1
  temp: 'official',
  humid: 'official',
  wind: 'official',
  rainMm: 'official',
  // 케이웨더 예보 (전망 지표) — 실황 API 에 없는 운량·적설 포함
  cloud: 'forecast',
  snow: 'forecast',
  rainProb: 'forecast',
  rainTmrw: 'forecast',
  nightTemp: 'forecast',
  tempDiff: 'forecast',
  uv: 'forecast',
  pollen: 'forecast',
  pm: 'forecast',
};

/** 입력 변수 한국어 라벨 — 분석 페이지 변수 사전 등 UI 표기용 */
export const FIELD_LABELS: Record<keyof WeatherInput, string> = {
  rainProb: '강수확률',
  rainTmrw: '내일 강수확률',
  rainMm: '강수량',
  temp: '기온',
  humid: '습도',
  pm: '미세먼지(PM2.5)',
  wind: '풍속',
  cloud: '운량',
  uv: '자외선',
  tempDiff: '일교차',
  nightTemp: '야간 최저기온',
  pollen: '꽃가루',
  snow: '적설',
};

export const OFFICIAL_FIELDS = (Object.keys(FIELD_SOURCE) as (keyof WeatherInput)[]).filter(
  (k) => FIELD_SOURCE[k] === 'official',
);
export const FORECAST_FIELDS = (Object.keys(FIELD_SOURCE) as (keyof WeatherInput)[]).filter(
  (k) => FIELD_SOURCE[k] === 'forecast',
);
