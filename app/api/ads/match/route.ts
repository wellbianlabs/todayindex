// GET /api/ads/match?region=<동 코드> — 공개: 해당 동에서 지금 발동 중인 광고 캠페인 매칭.
// 활성 캠페인은 RLS 공개 정책으로 읽기 가능. B2B 위젯/제휴 노출용 데모 API.
import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabase/server';
import { evaluateCampaigns, resolveTargets } from '@/lib/biz/evaluate';
import { findDong, DEFAULT_DONG_CODE } from '@/lib/regions/dong';
import type { Campaign } from '@/lib/biz/types';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const region = searchParams.get('region') ?? DEFAULT_DONG_CODE;
  const dong = findDong(region);
  if (!dong) return NextResponse.json({ error: '알 수 없는 지역 코드' }, { status: 400 });

  try {
    const supabase = supabaseServer();
    const { data, error } = await supabase.from('campaigns').select('*').eq('status', 'active');
    if (error) throw new Error(error.message);

    // 이 동을 대상으로 하는 캠페인만 평가
    const candidates = ((data ?? []) as Campaign[]).filter((c) =>
      resolveTargets(c).some((d) => d.code === dong.code),
    );
    const fired = await evaluateCampaigns(candidates);
    const matched = fired.filter((f) => f.regionCode === dong.code);
    return NextResponse.json({ region: dong.code, regionName: dong.name, matched });
  } catch (e) {
    const message = e instanceof Error ? e.message : 'unknown';
    return NextResponse.json({ error: '매칭 실패', detail: message }, { status: 502 });
  }
}
