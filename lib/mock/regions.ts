// 목업 지역 데이터 — prototype-v0.5.jsx 의 REGIONS 이전 (Phase 1).
// Phase 2 에서 동 단위 행정동 코드 매핑 + 실데이터(KWeather/기상청)로 교체된다.
import type { WeatherInput } from '@/lib/indices/formulas';

export const REGIONS: Record<string, WeatherInput> = {
  '서울 역삼동': { rainProb: 85, rainTmrw: 60, rainMm: 12, temp: 22, humid: 88, pm: 18, wind: 3.2, cloud: 90, uv: 3, tempDiff: 6, nightTemp: 19, pollen: 35, snow: 0 },
  '서울 성수동': { rainProb: 70, rainTmrw: 30, rainMm: 6, temp: 23, humid: 80, pm: 22, wind: 2.8, cloud: 75, uv: 4, tempDiff: 7, nightTemp: 19, pollen: 40, snow: 0 },
  '부산 해운대': { rainProb: 20, rainTmrw: 10, rainMm: 0, temp: 27, humid: 65, pm: 30, wind: 6.5, cloud: 35, uv: 8, tempDiff: 5, nightTemp: 23, pollen: 25, snow: 0 },
  '대구 동성로(폭염)': { rainProb: 5, rainTmrw: 5, rainMm: 0, temp: 33, humid: 45, pm: 38, wind: 1.9, cloud: 10, uv: 9, tempDiff: 12, nightTemp: 27, pollen: 20, snow: 0 },
  '강원 평창': { rainProb: 30, rainTmrw: 20, rainMm: 1, temp: 18, humid: 60, pm: 8, wind: 4.0, cloud: 40, uv: 6, tempDiff: 14, nightTemp: 11, pollen: 60, snow: 0 },
  '(시나리오) 한파·강설': { rainProb: 60, rainTmrw: 40, rainMm: 0, temp: -3, humid: 55, pm: 45, wind: 5.2, cloud: 85, uv: 1, tempDiff: 6, nightTemp: -9, pollen: 0, snow: 7 },
};

/** 지역 선택 드롭다운 목록 (Phase 1) */
export const REGION_NAMES = Object.keys(REGIONS);

export const DEFAULT_REGION = REGION_NAMES[0];

export function isKnownRegion(name: string): boolean {
  return Object.prototype.hasOwnProperty.call(REGIONS, name);
}
