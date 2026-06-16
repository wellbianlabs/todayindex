import 'server-only';
// 케이웨더(KWeather) Air365 OpenAPI 예보 어댑터 — 예보 지표(forecast)의 공급자.
// 문서: KW_기상API_OpenAPI_20250929 (Air365 플랫폼 Open API).
//
// 호출 흐름 (위경도 입력):
//   1) GIS  /weather/map/v1/l015?lat=&lon=        → 행정동 코드(hcode) 해석 (영구 캐시)
//   2) 예보 /weather/w3/v2/kw-sensors/kw-3d24h1/{hcode}  → 3일 일별예보(강수확률·최저/최고기온·적설·하늘)
//   3) 미세 /weather/w3/v2/kw-sensors/kw-dust-r1/{hcode} → 미세먼지 실황(pm25) [best-effort]
//   4) 자외 /weather/w3/v2/kw-sensors/kw-fct-idx-uv1/{hcode} → 자외선 시간별 → 당일 최대 [best-effort]
//
// 공통 응답 봉투: { error:"0", message, data: { "<hcode>": { service:{timestamp}, data:{...} } } }
//   - error "0" = 성공. data 의 키(예보 제공 행정동)는 요청 hcode 와 다를 수 있어 첫 값을 사용한다.
// 인증: 쿼리 ?api_key= . 환경변수 KWEATHER_API_KEY(필수), KWEATHER_API_BASE(선택, 기본 게이트웨이).
import type { WeatherInput } from '@/lib/indices/formulas';
import { AdapterNotConfiguredError } from './kma';

export type ForecastFields = Partial<
  Pick<WeatherInput, 'rainProb' | 'rainTmrw' | 'nightTemp' | 'tempDiff' | 'uv' | 'pm' | 'cloud' | 'snow'>
>;

export interface KWeatherResult {
  fields: ForecastFields;
  baseAt: string;
}

const DEFAULT_BASE = 'https://gateway.kweather.co.kr:8443';

// 위치(소수 3자리)→hcode 영구 캐시 — 행정동 코드는 좌표에 대해 불변
const hcodeCache = new Map<string, string>();

/** 케이웨더 공통 응답 봉투에서 첫 행정동의 data 블록을 꺼낸다. */
function firstData<T = Record<string, unknown>>(json: unknown): { data: T; timestamp?: string } | null {
  const root = json as { error?: string; data?: Record<string, { service?: { timestamp?: string }; data?: T }> };
  if (root?.error !== '0' || !root.data) return null;
  const first = Object.values(root.data)[0];
  if (!first?.data) return null;
  return { data: first.data, timestamp: first.service?.timestamp };
}

async function getJson(url: string): Promise<unknown> {
  const res = await fetch(url, { next: { revalidate: 0 } });
  if (!res.ok) throw new Error(`케이웨더 HTTP ${res.status}`);
  return res.json();
}

/** 하늘 아이콘(wIcon) → 운량(%) 근사. 1맑음 2구름조금 3구름많음 4흐림 5비 6눈/비 7눈 */
function wIconToCloud(icon: number | undefined): number | undefined {
  if (icon === undefined) return undefined;
  const map: Record<number, number> = { 1: 10, 2: 35, 3: 65, 4: 90, 5: 95, 6: 95, 7: 95 };
  return map[icon];
}

function num(v: unknown): number | undefined {
  const n = typeof v === 'number' ? v : Number(v);
  return Number.isFinite(n) ? n : undefined;
}

/** ISO 변환: "YYYYMMDDHHmm" → ISO(KST) */
function tsToIso(ts?: string): string {
  if (!ts || ts.length < 12) return new Date(Date.now() + 9 * 3600_000).toISOString();
  return `${ts.slice(0, 4)}-${ts.slice(4, 6)}-${ts.slice(6, 8)}T${ts.slice(8, 10)}:${ts.slice(10, 12)}:00+09:00`;
}

async function resolveHcode(base: string, apiKey: string, lat: number, lon: number): Promise<string> {
  const key = `${lat.toFixed(3)},${lon.toFixed(3)}`;
  const cached = hcodeCache.get(key);
  if (cached) return cached;
  const url = `${base}/weather/map/v1/l015?lat=${lat}&lon=${lon}&api_key=${encodeURIComponent(apiKey)}`;
  const json = (await getJson(url)) as { error?: string; data?: { hcode?: number | string }[] };
  const hcode = json?.data?.[0]?.hcode;
  if (json?.error !== '0' || hcode === undefined) throw new Error('케이웨더 GIS 행정동 해석 실패');
  const code = String(hcode);
  hcodeCache.set(key, code);
  return code;
}

/** 위경도로 케이웨더 예보를 조회한다. 키 미설정 시 AdapterNotConfiguredError. */
export async function fetchKWeatherForecast(lat: number, lon: number): Promise<KWeatherResult> {
  const apiKey = process.env.KWEATHER_API_KEY;
  if (!apiKey) throw new AdapterNotConfiguredError('케이웨더');
  const base = process.env.KWEATHER_API_BASE || DEFAULT_BASE;
  const sensors = `${base}/weather/w3/v2/kw-sensors`;
  const auth = `api_key=${encodeURIComponent(apiKey)}`;

  const hcode = await resolveHcode(base, apiKey, lat, lon);

  // 1) 핵심: 3일 일별예보 (실패 시 전체 실패 → service 가 목업 폴백)
  const fcst = firstData<{
    tmEf?: string[];
    maxTemp?: number[];
    minTemp?: number[];
    rainP?: number[];
    snowF?: number[];
    wIcon?: number[];
  }>(await getJson(`${sensors}/kw-3d24h1/${hcode}?${auth}`));
  if (!fcst) throw new Error('케이웨더 예보 응답 형식 오류');

  const d = fcst.data;
  const fields: ForecastFields = {};
  const rainP = d.rainP ?? [];
  if (num(rainP[0]) !== undefined) fields.rainProb = num(rainP[0]);
  if (num(rainP[1]) !== undefined) fields.rainTmrw = num(rainP[1]);
  const tmax = num(d.maxTemp?.[0]);
  const tmin = num(d.minTemp?.[0]);
  if (tmin !== undefined) fields.nightTemp = tmin;
  if (tmax !== undefined && tmin !== undefined) fields.tempDiff = Math.round((tmax - tmin) * 10) / 10;
  const snow = num(d.snowF?.[0]);
  if (snow !== undefined) fields.snow = snow;
  const cloud = wIconToCloud(num(d.wIcon?.[0]));
  if (cloud !== undefined) fields.cloud = cloud;

  // 2) 미세먼지 (best-effort)
  try {
    const dust = firstData<{ pm25?: number }>(await getJson(`${sensors}/kw-dust-r1/${hcode}?${auth}`));
    const pm = num(dust?.data.pm25);
    if (pm !== undefined) fields.pm = pm;
  } catch {
    /* PM 실패는 무시 — 핵심 예보는 이미 확보 */
  }

  // 3) 자외선 (best-effort) — 시간별 배열에서 당일 최대(음수=야간/결측 제외)
  try {
    const uvRes = firstData<{ uv?: number[] }>(await getJson(`${sensors}/kw-fct-idx-uv1/${hcode}?${auth}`));
    const arr = (uvRes?.data.uv ?? []).map((v) => num(v) ?? -1).filter((v) => v >= 0);
    if (arr.length) fields.uv = Math.max(...arr);
  } catch {
    /* UV 실패는 무시 */
  }

  return { fields, baseAt: tsToIso(fcst.timestamp) };
}

export { AdapterNotConfiguredError };
