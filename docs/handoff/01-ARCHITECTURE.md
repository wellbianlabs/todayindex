# 01. 아키텍처 & 파일 지도

## 스택
Next.js 14.2.35 (App Router) · React 18 · TypeScript strict · Tailwind CSS 3 · recharts 2 · lucide-react ·
@supabase/ssr + supabase-js · Vercel 배포 · Supabase(PostgreSQL+Auth) · Node 24 / npm 11 (Windows·PowerShell 개발환경)

## 데이터 흐름

```
[사용자 화면]  RegionProvider(동 선택) ──fetch──▶ GET /api/weather?region=<동코드>
   app/page.tsx, app/analysis/page.tsx                    │ (서버, 키 사용처)
   컨텍스트: lib/weather/client.tsx                        ▼
                                          lib/weather/service.ts (동별 10분 캐시)
                                            ├─ 공식: lib/adapters/kma.ts     (기상청 초단기실황, 격자 nx/ny)
                                            ├─ 예보: lib/adapters/kweather.ts (케이웨더 Air365, 위경도→hcode)
                                            ├─ 폴백: lib/weather/mockBundle.ts (동 코드 시드 변주)
                                            └─ 체감: lib/weather/feelsLike.ts (기상청 공식 산식)
                                                       ▼  WeatherBundle{input, feelsLike, source, ...}
                                          computeIndices(input)  ← lib/indices/formulas.ts (산식 단일 진실원)

[관리자 콘솔 /biz]  app/biz/* ──▶ Supabase(브라우저, RLS) : campaigns CRUD / auth
   트리거 평가:  POST /api/biz/evaluate ──▶ lib/biz/evaluate.ts ──▶ getWeatherBundle×대상동 ──▶ trigger_logs insert
   공개 광고:    GET  /api/ads/match?region=<동코드> ──▶ 활성 campaigns 평가 → 매칭 반환
```

## 절대 규칙 (저장소 `CLAUDE.md` — 모든 작업에서 준수)
1. API 키는 `.env.local`/Vercel env 에만. 코드·문서·커밋 금지. 외부 호출은 `app/api/*` 서버 라우트 경유.
2. 지수 산식은 `lib/indices/formulas.ts` **한 곳**. UI·다른 파일에 복제 금지.
3. 검증 등급 뱃지(부분 검증/모델 추정)는 모든 카드에 노출 유지.
4. 고지 문구 2종(확률 신호·의학적 판단 아님) 제거 금지. 건강 지수는 카드 내 면책 표기.
5. 헤징·보험·금융·B2B 트리거 콘텐츠는 `/biz`(관리자) 영역에만. 일반 화면 노출 금지.
6. 브랜드명은 `config/brand.ts` 단일 참조. 디자인 토큰은 `config/tokens.ts` + `tailwind.config.ts` 동기화.

## 파일 지도 (핵심)

### 설정·토큰
- `config/brand.ts` — 브랜드 문자열 단일 참조
- `config/tokens.ts` — 디자인 토큰(라벤더 인디고 v4). `tailwind.config.ts`와 값 동기화 필수

### 지수 엔진
- `lib/indices/formulas.ts` — **산식 단일 진실원**. `WeatherInput`/`IndexScore`, `computeIndices()`, `comfort/clamp`
- `lib/indices/grade.ts` — 등급(폭발/좋음/보통/아쉬움/포기)·검증뱃지·트리거 임계
- `lib/indices/catalog.ts` — 아이콘·카테고리 틴트·트리거 액션·건강 면책 id
- `lib/indices/evidence.ts` — 분석 페이지 근거 데이터(강수/한파 상승품목·역U자·계절·B사 사례·역상관 페어)
- `lib/indices/list.ts` — 캠페인 폼용 지수 메타 목록(산식에서 파생)

### 날씨 데이터 계층
- `lib/weather/types.ts` — `WeatherBundle`/`WeatherSource` 계약
- `lib/weather/fieldSource.ts` — **필드별 출처 분류 단일 진실원**(official=기상청 / forecast=케이웨더) + 라벨
- `lib/weather/condition.ts` — 국면 판정(강설>강수>폭염>흐림>맑음) — 히어로 영상·배지
- `lib/weather/feelsLike.ts` — 기상청 공식 체감온도
- `lib/weather/mockBundle.ts` — 목업(클라/서버 공용 순수)
- `lib/weather/service.ts` — 서버 오케스트레이션(어댑터 병합·폴백·캐시)
- `lib/weather/client.tsx` — RegionProvider 컨텍스트(동 선택·번들 fetch)
- `lib/adapters/kma.ts` · `lib/adapters/kweather.ts` — 외부 API 어댑터(server-only)
- `lib/regions/dong.ts` — 동 단위 지역 테이블 · `lib/regions/grid.ts` — 기상청 격자 변환
- `lib/mock/regions.ts` — 프로토타입 시나리오 프로필(폭염/한파)

### 관리자(/biz)
- `lib/supabase/client.ts`(브라우저) · `lib/supabase/server.ts`(서버 + `requireAdmin()`)
- `lib/biz/types.ts` · `lib/biz/evaluate.ts`(트리거 평가 엔진)
- `app/biz/layout.tsx`(인증 가드·다크 크롬) · `app/biz/login` · `app/biz/page.tsx`(캠페인) · `app/biz/triggers`

### 라우트
- 페이지: `app/page.tsx`, `app/analysis/page.tsx`, `app/trigger/page.tsx`(리다이렉트), `app/biz/*`
- API: `app/api/weather`, `app/api/biz/evaluate`, `app/api/ads/match`

### 공용 컴포넌트
- 시그니처: `Dial`(다이얼) · `TickScale`(눈금 게이지) · `VerifyBadge` — 교체 금지
- 섹션: `HeroSection` `TopIndexSection` `CategorySection` `TrendSection` `RecommendCard` `SiteFooter`
- 분석: `components/analysis/AnalysisContent.tsx` + `charts/*`

## 명령
```powershell
npm run dev          # 개발 서버 (3000)
npx tsc --noEmit     # 타입체크
npm run build        # 프로덕션 빌드 (배포 전 필수 통과)
```
