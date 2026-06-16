# 05. 환경변수 & 시크릿

키가 **하나도 없어도** 목업으로 전 화면이 동작한다. 키를 넣는 만큼 그 부류만 실데이터로 전환된다.
로컬은 `.env.local`(gitignore됨), 운영은 **Vercel → Settings → Environment Variables** + Redeploy.

## 변수 목록

| 변수 | 필수 | 클라이언트 노출 | 용도·발급처 |
|---|:--:|:--:|---|
| `NEXT_PUBLIC_SUPABASE_URL` | 운영 필수 | O (publishable) | Supabase API URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | 운영 필수 | O (publishable) | Supabase anon 키 — 권한은 RLS가 통제 |
| `KMA_API_KEY` | 선택 | **X (서버만)** | 기상청 공식 실시간. 미설정 시 official=mock |
| `KWEATHER_API_KEY` | 선택 | **X (서버만)** | 케이웨더 예보. 미설정 시 forecast=mock |
| `KWEATHER_API_BASE` | 선택 | **X (서버만)** | 케이웨더 베이스 URL. 생략 시 `https://gateway.kweather.co.kr:8443` |

> `NEXT_PUBLIC_*`는 브라우저로 나가는 공개값(Supabase anon 키는 publishable이라 정상). `KMA/KWEATHER` 키는 서버 라우트에서만 읽히며 절대 `NEXT_PUBLIC_` 접두사 금지.

## 현재 Supabase 값 (공개 가능 — 그대로 사용 가능)
```
NEXT_PUBLIC_SUPABASE_URL=https://xadjohurjuabubgfmshb.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhhZGpvaHVyanVhYnViZ2Ztc2hiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODEyMzIzOTksImV4cCI6MjA5NjgwODM5OX0.EWp8OwLUBf3nLDtfl3nvfJfNTjBYIpFKxU8nV9HqTgc
```
(새 Supabase 프로젝트로 이전하면 그 프로젝트의 URL/anon 키로 교체 — Dashboard → Project Settings → API)

## 키 발급처
- **기상청 `KMA_API_KEY`**: data.go.kr(공공데이터포털) → "기상청_단기예보 조회서비스" 활용신청 → 일반 인증키(Encoding). 무료.
- **케이웨더 `KWEATHER_API_KEY`**: 케이웨더 Air365 계약 키(사용자 보유). 문서 PDF의 테스트키(`kweather-test`)는 예시용.

## 적용 확인
키 주입·Redeploy 후:
```
GET https://todayindex.vercel.app/api/weather?region=seoul-gangnam-yeoksam
→ "source":{"official":"kma","forecast":"kweather"}   # 둘 다 실데이터면 성공
```
`mock`으로 남아있으면 해당 부류 키 미설정 또는 호출 실패(응답 `notes`에 사유).

## 보안 원칙 (절대 규칙 §1)
- 키를 코드·문서·커밋·채팅에 붙이지 않는다. Vercel env / `.env.local`에만.
- `.env.local`은 `.gitignore`에 포함됨(`git check-ignore .env.local`로 확인).
- 의심 시 키 재발급(rotate). Supabase anon 키 유출은 무해하나, service_role 키는 절대 클라이언트/커밋 금지(이 프로젝트는 service_role 미사용).
