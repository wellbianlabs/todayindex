// /biz 도메인 타입 — campaigns 테이블 미러.
export type RegionScope = 'all' | 'sido' | 'dong';
export type CampaignStatus = 'draft' | 'active' | 'paused';

export interface Campaign {
  id: string;
  owner: string;
  name: string;
  index_id: string;
  threshold: number;
  region_scope: RegionScope;
  region_codes: string[];
  action: string;
  landing_url: string | null;
  status: CampaignStatus;
  created_at: string;
  updated_at: string;
}

export interface FiredTrigger {
  campaignId: string;
  campaignName: string;
  indexId: string;
  indexName: string;
  regionCode: string;
  regionName: string;
  score: number;
  threshold: number;
  action: string;
}
