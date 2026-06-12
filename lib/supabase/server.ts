import 'server-only';
// Supabase 서버 클라이언트 — 라우트 핸들러에서 쿠키 세션을 읽어 사용자/권한을 판별한다.
import { cookies } from 'next/headers';
import { createServerClient } from '@supabase/ssr';

export function supabaseServer() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error('Supabase 환경변수(NEXT_PUBLIC_SUPABASE_URL/ANON_KEY)가 설정되지 않았습니다');
  }
  const store = cookies();
  return createServerClient(url, key, {
    cookies: {
      get: (name: string) => store.get(name)?.value,
      // 라우트 핸들러에서는 세션 읽기만 수행 (갱신은 클라이언트가 담당)
      set: () => {},
      remove: () => {},
    },
  });
}

/** 현재 요청 사용자가 admin 인지 확인. 아니면 null 반환. */
export async function requireAdmin() {
  const supabase = supabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
  if (profile?.role !== 'admin') return null;
  return { supabase, user };
}
