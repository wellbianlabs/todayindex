import 'server-only';
// 기상청(KMA) 실시간 관측 어댑터 — 공식 지표(official)의 공급자. [실구현]
//
// 사용자 지정: "공식 지표는 기상청 실시간 데이터를 기준으로 한다."
// 공공데이터포털 기상청 단기예보 조회서비스의 초단기실황(getUltraSrtNcst)을 사용한다.
//   - 매시 정시 관측, API 제공은 정시+10분 이후 → 40분 전 기준으로 직전 정시를 사용
//   - category: T1H(기온°C) RN1(1시간 강수량mm) REH(습도%) WSD(풍속m/s) PTY(강수형태)
// API 키는 .env.local / Vercel 의 KMA_API_KEY 로만 주입한다 (커밋 금지).
import type { WeatherInput } from '@/lib/indices/formulas';

export type OfficialFields = Partial<Pick<WeatherInput, 'temp' | 'humid' | 'wind' | 'rainMm'>>;

export interface KmaResult {
  fields: OfficialFields;
  /** 강수형태 코드 (0없음 1비 2비/눈 3눈 5빗방울 6빗방울눈날림 7눈날림) */
  pty: number;
  /** 관측 시각 (ISO) */
  observedAt: string;
}

export class AdapterNotConfiguredError extends Error {
  constructor(adapter: string) {
    super(`${adapter} 미설정: 환경변수 키가 없습니다`);
    this.name = 'AdapterNotConfiguredError';
  }
}

const ENDPOINT = 'https://apis.data.go.kr/1360000/VilageFcstInfoService_2.0/getUltraSrtNcst';

/** KST 기준 직전 발표 정시(base_date/base_time) 계산 — 정시+40분 이전이면 한 시간 전 사용 */
function baseDateTime(): { baseDate: string; baseTime: string; iso: string } {
  const kst = new Date(Date.now() + 9 * 60 * 60 * 1000); // UTC→KST
  if (kst.getUTCMinutes() < 40) kst.setUTCHours(kst.getUTCHours() - 1);
  const y = kst.getUTCFullYear();
  const mo = String(kst.getUTCMonth() + 1).padStart(2, '0');
  const d = String(kst.getUTCDate()).padStart(2, '0');
  const h = String(kst.getUTCHours()).padStart(2, '0');
  return {
    baseDate: `${y}${mo}${d}`,
    baseTime: `${h}00`,
    iso: `${y}-${mo}-${d}T${h}:00:00+09:00`,
  };
}

interface KmaItem {
  category: string;
  obsrValue: string;
}

/** 격자(nx/ny)로 기상청 초단기실황을 조회한다. 키가 없으면 AdapterNotConfiguredError. */
export async function fetchKmaObservation(nx: number, ny: number): Promise<KmaResult> {
  const apiKey = process.env.KMA_API_KEY;
  if (!apiKey) throw new AdapterNotConfiguredError('기상청');

  const { baseDate, baseTime, iso } = baseDateTime();
  const params = new URLSearchParams({
    serviceKey: apiKey,
    numOfRows: '10',
    pageNo: '1',
    dataType: 'JSON',
    base_date: baseDate,
    base_time: baseTime,
    nx: String(nx),
    ny: String(ny),
  });

  const res = await fetch(`${ENDPOINT}?${params.toString()}`, { next: { revalidate: 0 } });
  if (!res.ok) throw new Error(`기상청 HTTP ${res.status}`);
  const json = (await res.json()) as {
    response?: { header?: { resultCode?: string; resultMsg?: string }; body?: { items?: { item?: KmaItem[] } } };
  };
  const header = json.response?.header;
  if (header?.resultCode !== '00') throw new Error(`기상청 응답 오류: ${header?.resultMsg ?? 'unknown'}`);

  const items = json.response?.body?.items?.item ?? [];
  const get = (cat: string) => {
    const v = items.find((i) => i.category === cat)?.obsrValue;
    const n = v === undefined ? NaN : Number(v);
    return Number.isFinite(n) ? n : undefined;
  };

  const fields: OfficialFields = {};
  const t = get('T1H');
  const rh = get('REH');
  const ws = get('WSD');
  const rn = get('RN1');
  if (t !== undefined) fields.temp = t;
  if (rh !== undefined) fields.humid = rh;
  if (ws !== undefined) fields.wind = ws;
  if (rn !== undefined) fields.rainMm = rn;

  return { fields, pty: get('PTY') ?? 0, observedAt: iso };
}
