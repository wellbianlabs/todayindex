// 목업 번들 셰이핑 — 순수 함수(클라이언트·서버 공용).
// 동 코드 기반: 시나리오 동은 지정 프로필을, 일반 동은 코드 시드로 기본 프로필을 약간 변주해
// 지역마다 다른(그러나 결정적인) 목업을 보여준다. 실데이터 연동 시 어댑터 값이 덮어쓴다.
import { REGIONS } from '@/lib/mock/regions';
import { findDong, DEFAULT_DONG_CODE, type Dong } from '@/lib/regions/dong';
import { feelsLike } from './feelsLike';
import type { WeatherInput } from '@/lib/indices/formulas';
import type { WeatherBundle } from './types';

const BASE_PROFILE = REGIONS['서울 역삼동'];

/** 문자열 시드 → -1~1 결정적 변주값 */
function jitter(seed: string, salt: number): number {
  let h = 2166136261 ^ salt;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 2000) / 1000 - 1;
}

function mockInputFor(dong: Dong): WeatherInput {
  if (dong.scenario && REGIONS[dong.scenario]) return { ...REGIONS[dong.scenario] };
  const b = BASE_PROFILE;
  const j = (salt: number, scale: number) => jitter(dong.code, salt) * scale;
  const clampN = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, Math.round(v * 10) / 10));
  return {
    rainProb: clampN(b.rainProb + j(1, 30), 0, 100),
    rainTmrw: clampN(b.rainTmrw + j(2, 30), 0, 100),
    rainMm: clampN(b.rainMm + j(3, 8), 0, 60),
    temp: clampN(b.temp + j(4, 5), -15, 38),
    humid: clampN(b.humid + j(5, 15), 20, 100),
    pm: clampN(b.pm + j(6, 15), 2, 120),
    wind: clampN(b.wind + j(7, 2.5), 0, 14),
    cloud: clampN(b.cloud + j(8, 30), 0, 100),
    uv: clampN(b.uv + j(9, 3), 0, 11),
    tempDiff: clampN(b.tempDiff + j(10, 4), 1, 18),
    nightTemp: clampN(b.nightTemp + j(11, 4), -20, 30),
    pollen: clampN(b.pollen + j(12, 25), 0, 100),
    snow: 0,
  };
}

export function mockBundle(regionCode: string): WeatherBundle {
  const dong = findDong(regionCode) ?? findDong(DEFAULT_DONG_CODE)!;
  const input = mockInputFor(dong);
  return {
    regionCode: dong.code,
    regionName: dong.name,
    input,
    feelsLike: feelsLike(input.temp, input.humid, input.wind),
    source: { official: 'mock', forecast: 'mock' },
    observedAt: null,
    forecastBaseAt: null,
    notes: ['목업 데이터 — 실데이터(케이웨더·기상청) 미연동'],
  };
}
