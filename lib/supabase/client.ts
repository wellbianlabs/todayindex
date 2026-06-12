// Supabase 브라우저 클라이언트 — /biz 인증·캠페인 CRUD 용.
// anon(publishable) 키만 사용 — 권한은 전적으로 RLS 가 통제한다.
import { createBrowserClient } from '@supabase/ssr';

export function supabaseBrowser() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error('Supabase 환경변수(NEXT_PUBLIC_SUPABASE_URL/ANON_KEY)가 설정되지 않았습니다');
  }
  return createBrowserClient(url, key);
}
