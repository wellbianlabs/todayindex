// 목업 번들 셰이핑 — 순수 함수(클라이언트·서버 공용).
// 서버 service.ts 의 폴백과 클라이언트 초기 렌더가 동일한 형태를 공유하도록 분리한다.
import { REGIONS, DEFAULT_REGION, isKnownRegion } from '@/lib/mock/regions';
import type { WeatherBundle } from './types';

export function mockBundle(regionName: string): WeatherBundle {
  const name = isKnownRegion(regionName) ? regionName : DEFAULT_REGION;
  return {
    regionName: name,
    input: REGIONS[name],
    source: { official: 'mock', forecast: 'mock' },
    observedAt: null,
    forecastBaseAt: null,
    notes: ['목업 데이터 — 실데이터(케이웨더·기상청) 미연동 (Phase 1)'],
  };
}
