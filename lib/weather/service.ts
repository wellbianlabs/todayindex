import 'server-only';
// 날씨 오케스트레이션 (서버 전용).
//
// 데이터 전략 (사용자 지정):
//   - 예보 지표(forecast) → 케이웨더(KWeather)
//   - 공식 지표(official) → 기상청(KMA) 실시간
// 두 소스를 목업 베이스 위에 병합하고, 키 미설정/실패 시 해당 부류만 목업으로 폴백한다.
// 각 부류의 실제 출처(kweather/kma/mock)를 source 에 명시한다.
//
// 캐시: 동일 지역 10분 (PRD §5). 단순 인메모리 맵 — Phase 2에서 KV/revalidate 로 교체 검토.
import type { WeatherBundle } from './types';
import { mockBundle } from './mockBundle';
import { fetchKWeatherForecast } from '@/lib/adapters/kweather';
import { fetchKmaObservation } from '@/lib/adapters/kma';

const CACHE_TTL_MS = 10 * 60 * 1000;
const cache = new Map<string, { at: number; bundle: WeatherBundle }>();

export async function getWeatherBundle(regionName: string): Promise<WeatherBundle> {
  const now = Date.now();
  const hit = cache.get(regionName);
  if (hit && now - hit.at < CACHE_TTL_MS) return hit.bundle;

  // 목업 베이스에서 출발 — 실데이터로 덮어쓸 수 있는 부분만 덮는다.
  const base = mockBundle(regionName);
  const bundle: WeatherBundle = { ...base, input: { ...base.input }, notes: [] };

  // 공식 지표 — 기상청 실시간
  try {
    const kma = await fetchKmaObservation(regionName);
    Object.assign(bundle.input, kma.fields);
    bundle.source.official = 'kma';
    bundle.observedAt = kma.observedAt;
  } catch (e) {
    bundle.source.official = 'mock';
    bundle.notes.push(`공식(기상청) 폴백: ${errMsg(e)}`);
  }

  // 예보 지표 — 케이웨더
  try {
    const kw = await fetchKWeatherForecast(regionName);
    Object.assign(bundle.input, kw.fields);
    bundle.source.forecast = 'kweather';
    bundle.forecastBaseAt = kw.baseAt;
  } catch (e) {
    bundle.source.forecast = 'mock';
    bundle.notes.push(`예보(케이웨더) 폴백: ${errMsg(e)}`);
  }

  cache.set(regionName, { at: now, bundle });
  return bundle;
}

function errMsg(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}
