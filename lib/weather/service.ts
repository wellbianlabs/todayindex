import 'server-only';
// 날씨 오케스트레이션 (서버 전용) — 동 단위.
//
// 데이터 전략 (사용자 지정):
//   - 공식 지표(기온·습도·풍속·강수량) → 기상청 초단기실황 (격자 nx/ny)
//   - 예보 지표 → 케이웨더 (위경도)
// 목업 베이스 위에 실데이터를 병합하고, 키 미설정/실패 시 해당 부류만 목업 폴백.
// 체감온도는 병합 결과로 기상청 공식 산식 재계산.
// 캐시: 동일 동 10분 (PRD §5).
import type { WeatherBundle } from './types';
import { mockBundle } from './mockBundle';
import { feelsLike } from './feelsLike';
import { findDong, DEFAULT_DONG_CODE } from '@/lib/regions/dong';
import { toGrid } from '@/lib/regions/grid';
import { fetchKmaObservation } from '@/lib/adapters/kma';
import { fetchKWeatherForecast } from '@/lib/adapters/kweather';

const CACHE_TTL_MS = 10 * 60 * 1000;
const cache = new Map<string, { at: number; bundle: WeatherBundle }>();

export async function getWeatherBundle(regionCode: string): Promise<WeatherBundle> {
  const dong = findDong(regionCode) ?? findDong(DEFAULT_DONG_CODE)!;
  const now = Date.now();
  const hit = cache.get(dong.code);
  if (hit && now - hit.at < CACHE_TTL_MS) return hit.bundle;

  const base = mockBundle(dong.code);
  const bundle: WeatherBundle = { ...base, input: { ...base.input }, notes: [] };

  // 시나리오 동은 데모 프로필 고정 (실데이터로 덮지 않음)
  if (!dong.scenario) {
    // 공식 지표 — 기상청 실시간
    try {
      const { nx, ny } = toGrid(dong.lat, dong.lon);
      const kma = await fetchKmaObservation(nx, ny);
      Object.assign(bundle.input, kma.fields);
      // 강수형태가 눈(3,6,7)이면 강설 국면 신호
      if (kma.pty === 3 || kma.pty === 6 || kma.pty === 7) bundle.input.snow = Math.max(bundle.input.snow, 1);
      bundle.source.official = 'kma';
      bundle.observedAt = kma.observedAt;
    } catch (e) {
      bundle.source.official = 'mock';
      bundle.notes.push(`공식(기상청) 폴백: ${errMsg(e)}`);
    }

    // 예보 지표 — 케이웨더
    try {
      const kw = await fetchKWeatherForecast(dong.lat, dong.lon);
      Object.assign(bundle.input, kw.fields);
      bundle.source.forecast = 'kweather';
      bundle.forecastBaseAt = kw.baseAt;
    } catch (e) {
      bundle.source.forecast = 'mock';
      bundle.notes.push(`예보(케이웨더) 폴백: ${errMsg(e)}`);
    }
  } else {
    bundle.notes.push('데모 시나리오 — 고정 프로필');
  }

  // 체감온도 — 병합된 최종 관측값으로 기상청 공식 산식 적용
  bundle.feelsLike = feelsLike(bundle.input.temp, bundle.input.humid, bundle.input.wind);

  cache.set(dong.code, { at: now, bundle });
  return bundle;
}

function errMsg(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}
