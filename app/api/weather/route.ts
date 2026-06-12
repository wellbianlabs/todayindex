// 날씨 서버 프록시 — API 키는 이 경로(서버)에서만 사용된다 (CLAUDE.md §1).
// GET /api/weather?region=<동 코드> → WeatherBundle(JSON)
import { NextResponse } from 'next/server';
import { getWeatherBundle } from '@/lib/weather/service';
import { DEFAULT_DONG_CODE } from '@/lib/regions/dong';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const region = searchParams.get('region') ?? DEFAULT_DONG_CODE;

  try {
    const bundle = await getWeatherBundle(region);
    return NextResponse.json(bundle, {
      headers: { 'Cache-Control': 's-maxage=600, stale-while-revalidate=300' },
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : 'unknown error';
    return NextResponse.json({ error: '날씨 데이터를 불러오지 못했습니다', detail: message }, { status: 502 });
  }
}
