import 'server-only';
// 기상청(KMA) 실시간 관측 어댑터 — 공식 지표(official)의 공급자.
//
// 사용자 지정: "공식 지표는 기상청 실시간 데이터를 기준으로 한다."
// 따라서 현재 실측되는 공식 지표(기온·습도·풍속·강수량·운량·적설)는 이 어댑터에서 가져온다.
//
// ⚠️ 공공데이터포털 응답 스키마(예: 초단기실황 getUltraSrtNcst 의 category 코드 T1H/REH/WSD/RN1 등)는
//    연동 시점에 확인하고 이 파일 안에서만 WeatherInput 의 공식 필드로 변환한다.
// API 키는 .env.local 의 KMA_API_KEY 로만 주입한다.
import type { WeatherInput } from '@/lib/indices/formulas';
import { OFFICIAL_FIELDS } from '@/lib/weather/fieldSource';
import { AdapterNotConfiguredError } from './kweather';

/** 어댑터가 채우는 공식 필드의 부분 집합 */
export type OfficialFields = Partial<Pick<WeatherInput, (typeof OFFICIAL_FIELDS)[number]>>;

export interface KmaResult {
  fields: OfficialFields;
  /** 관측 시각 (ISO) */
  observedAt: string;
}

/**
 * 행정동 코드(또는 격자 nx/ny)로 기상청 실시간 관측을 조회한다.
 * Phase 1: 키가 없거나 미구현이면 AdapterNotConfiguredError 를 던져 service 가 목업으로 폴백한다.
 */
export async function fetchKmaObservation(regionRef: string): Promise<KmaResult> {
  const apiKey = process.env.KMA_API_KEY;
  if (!apiKey) throw new AdapterNotConfiguredError('기상청');

  // TODO(Phase 2): 기상청 초단기실황/생활기상지수 API 호출 + category 코드 → OfficialFields 매핑.
  void regionRef;
  throw new AdapterNotConfiguredError('기상청(미구현)');
}

export { AdapterNotConfiguredError };
