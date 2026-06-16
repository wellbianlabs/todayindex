# 03. 백엔드 — Supabase (스키마·RLS·Auth)

## 현재 프로젝트
- 조직: "aroundz-io's Org" (`bleakkjhxthaqpdiflxd`)
- 프로젝트: `todayindex` (ref **`xadjohurjuabubgfmshb`**), 리전 `ap-northeast-2`(서울), 무료 티어
- API URL: `https://xadjohurjuabubgfmshb.supabase.co`
- anon(publishable) key: [05-ENV-SECRETS.md](05-ENV-SECRETS.md) 참조 (공개 가능 — 권한은 RLS가 통제)
- 클라이언트: `lib/supabase/client.ts`(브라우저) · `lib/supabase/server.ts`(서버 + `requireAdmin()`)

> 새 계정으로 이전 시: 기존 프로젝트에 멤버 초대(조직 Members) **또는** 새 Supabase 프로젝트 생성 후 아래 SQL 재실행.
> 절차는 [06-TRANSFER.md](06-TRANSFER.md).

## 테이블
- `profiles` — `id`(=auth.users.id), `email`, `role`('user'|'admin'), `created_at`
- `campaigns` — `id`, `owner`(→profiles), `name`, `index_id`, `threshold`(0~100), `region_scope`('all'|'sido'|'dong'), `region_codes`(text[]), `action`, `landing_url`, `status`('draft'|'active'|'paused'), `created_at`, `updated_at`
- `trigger_logs` — `id`, `campaign_id`(→campaigns), `region_code`, `region_name`, `index_id`, `score`, `fired_at` (append-only)

## 인증·권한 정책
- 이메일 회원가입/로그인(Supabase Auth). 가입 시 트리거가 `profiles` 자동 생성.
- **부트스트랩: 관리자가 0명이면 첫 가입자가 자동 admin.** 이후 가입자는 'user'.
- 추가 관리자 지정: SQL에서 `update public.profiles set role='admin' where email='...';`
- RLS: 캠페인은 admin만 CRUD, 활성(active) 캠페인만 공개 읽기(광고 매칭용). 트리거 로그는 admin만.

## 새 프로젝트에 재생성하는 전체 SQL
Supabase Dashboard → SQL Editor 에 그대로 실행 (또는 `supabase` CLI 마이그레이션).

```sql
-- 1) 테이블
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  role text not null default 'user' check (role in ('user','admin')),
  created_at timestamptz not null default now()
);
create table public.campaigns (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  index_id text not null,
  threshold int not null default 80 check (threshold between 0 and 100),
  region_scope text not null default 'all' check (region_scope in ('all','sido','dong')),
  region_codes text[] not null default '{}',
  action text not null default '',
  landing_url text,
  status text not null default 'draft' check (status in ('draft','active','paused')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.trigger_logs (
  id bigint generated always as identity primary key,
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  region_code text not null,
  region_name text not null,
  index_id text not null,
  score int not null,
  fired_at timestamptz not null default now()
);

-- 2) 신규 가입 → 프로필 생성 (+ 첫 가입자 자동 admin)
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare has_admin boolean;
begin
  select exists (select 1 from public.profiles where role='admin') into has_admin;
  insert into public.profiles (id, email, role)
  values (new.id, new.email, case when has_admin then 'user' else 'admin' end);
  return new;
end; $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- 3) 관리자 판별 (RLS 재귀 방지 security definer)
create or replace function public.is_admin()
returns boolean language sql security definer set search_path = public stable as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role='admin');
$$;

-- 4) updated_at 자동 갱신
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;
create trigger campaigns_touch before update on public.campaigns
  for each row execute function public.touch_updated_at();

-- 5) RLS
alter table public.profiles enable row level security;
alter table public.campaigns enable row level security;
alter table public.trigger_logs enable row level security;

create policy "own profile read"   on public.profiles  for select using (auth.uid() = id);
create policy "admin profiles read" on public.profiles  for select using (public.is_admin());
create policy "admin campaigns all" on public.campaigns for all
  using (public.is_admin()) with check (public.is_admin());
create policy "public active campaigns read" on public.campaigns for select using (status='active');
create policy "admin trigger_logs read"   on public.trigger_logs for select using (public.is_admin());
create policy "admin trigger_logs insert" on public.trigger_logs for insert with check (public.is_admin());
```

적용된 마이그레이션: `20260612062951_init_profiles_campaigns_triggers`, `20260612063612_first_user_becomes_admin`.

## 운영 팁
- 테스트 편의를 위해 가입 확인 메일을 끄려면: Dashboard → Authentication → Providers → Email → "Confirm email" 해제.
- 관리자 콘솔은 `requireAdmin()`(서버) + `is_admin()`(RLS) 이중 가드. anon 키가 노출돼도 admin 데이터는 안전.
