// POST /api/biz/evaluate — 관리자 전용: 활성 캠페인 전체를 평가하고 발동 이력을 기록한다.
import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/supabase/server';
import { evaluateCampaigns } from '@/lib/biz/evaluate';
import type { Campaign } from '@/lib/biz/types';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function POST() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: '관리자 권한이 필요합니다' }, { status: 401 });
  const { supabase } = admin;

  const { data: campaigns, error } = await supabase.from('campaigns').select('*').eq('status', 'active');
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const fired = await evaluateCampaigns((campaigns ?? []) as Campaign[]);

  if (fired.length > 0) {
    const rows = fired.map((f) => ({
      campaign_id: f.campaignId,
      region_code: f.regionCode,
      region_name: f.regionName,
      index_id: f.indexId,
      score: f.score,
    }));
    const { error: logErr } = await supabase.from('trigger_logs').insert(rows);
    if (logErr) return NextResponse.json({ error: `로그 기록 실패: ${logErr.message}`, fired }, { status: 500 });
  }

  return NextResponse.json({ evaluated: campaigns?.length ?? 0, fired });
}
