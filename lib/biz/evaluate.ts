import 'server-only';
// 트리거 평가 엔진 — 캠페인의 대상 지역(동)별 지수를 계산해 임계 이상 발동을 찾는다.
// 날씨는 service 캐시(동별 10분)를 공유하므로 전체 평가도 저비용이다.
import { DONGS, findDong, type Dong } from '@/lib/regions/dong';
import { getWeatherBundle } from '@/lib/weather/service';
import { computeIndices } from '@/lib/indices/formulas';
import { indexName } from '@/lib/indices/list';
import type { Campaign, FiredTrigger } from './types';

/** 캠페인의 지역 범위 → 대상 동 목록 (시나리오 동 제외) */
export function resolveTargets(c: Pick<Campaign, 'region_scope' | 'region_codes'>): Dong[] {
  const real = DONGS.filter((d) => !d.scenario);
  if (c.region_scope === 'all') return real;
  if (c.region_scope === 'sido') return real.filter((d) => c.region_codes.includes(d.sido));
  return c.region_codes.map((code) => findDong(code)).filter((d): d is Dong => !!d && !d.scenario);
}

/** 단일 동의 지수 점수 맵 */
async function scoresFor(dong: Dong): Promise<Map<string, number>> {
  const bundle = await getWeatherBundle(dong.code);
  return new Map(computeIndices(bundle.input).map((ix) => [ix.id, ix.score]));
}

/** 캠페인 목록 전체 평가 → 발동 목록 */
export async function evaluateCampaigns(campaigns: Campaign[]): Promise<FiredTrigger[]> {
  // 대상 동 합집합의 날씨만 1회씩 조회
  const targetMap = new Map<string, Dong>();
  for (const c of campaigns) for (const d of resolveTargets(c)) targetMap.set(d.code, d);

  const scoreCache = new Map<string, Map<string, number>>();
  for (const dong of Array.from(targetMap.values())) {
    scoreCache.set(dong.code, await scoresFor(dong));
  }

  const fired: FiredTrigger[] = [];
  for (const c of campaigns) {
    for (const dong of resolveTargets(c)) {
      const score = scoreCache.get(dong.code)?.get(c.index_id);
      if (score !== undefined && score >= c.threshold) {
        fired.push({
          campaignId: c.id,
          campaignName: c.name,
          indexId: c.index_id,
          indexName: indexName(c.index_id),
          regionCode: dong.code,
          regionName: dong.name,
          score,
          threshold: c.threshold,
          action: c.action,
        });
      }
    }
  }
  return fired.sort((a, b) => b.score - a.score);
}
