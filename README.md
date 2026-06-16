# 오늘지수 (Today Index)

날씨를 생활·소비 언어로 번역한 **동 단위 생활지수 57종** 웹 서비스. (서비스명은 가칭)

> **이어받기:** 다른 세션·계정이 작업을 이어받는다면 [`docs/handoff/`](docs/handoff/README.md)부터 읽으세요 — 현재 상태·아키텍처·백엔드 스키마·환경변수·계정 이전 절차 전부 정리돼 있습니다.

> 모든 지수는 확률 신호이며 보장이 아닙니다. 건강 지수는 의학적 판단이 아닙니다.
> 현재 모든 지수는 모델 추정(데모 산식)이며, 검증 등급은 실데이터 결합 후 갱신됩니다.

## 스택

Next.js 14 (App Router) · TypeScript strict · Tailwind CSS · recharts · lucide-react · Vercel

## 데이터 전략

| 부류 | 출처 | 비고 |
|---|---|---|
| **예보 지표** (강수확률·내일강수·야간기온·일교차·UV·PM·운량·적설) | **케이웨더(KWeather) Air365 OpenAPI** | `lib/adapters/kweather.ts` |
| **공식 실시간 지표** (기온·습도·풍속·강수량) | **기상청(KMA) 초단기실황** | `lib/adapters/kma.ts` |
| **체감온도** | 기상청 공식 산식(여름 습구·겨울 풍속냉각) | `lib/weather/feelsLike.ts` |

필드별 출처 분류의 단일 진실원은 [`lib/weather/fieldSource.ts`](lib/weather/fieldSource.ts).
모든 외부 API 호출은 서버 라우트 [`app/api/weather/route.ts`](app/api/weather/route.ts)를 경유하며,
키는 `.env.local`/Vercel 환경변수에만 둔다(클라이언트 번들 노출 금지). 키가 없으면 부류별로 목업 폴백한다.

**케이웨더 연동:** GIS `l015`(위경도→행정동코드) → `kw-3d24h1`(일별예보) + `kw-dust-r1`(미세먼지) + `kw-fct-idx-uv1`(자외선).
`KWEATHER_API_KEY`만 설정하면 활성화(베이스 URL 기본값 내장). **기상청 연동:** `KMA_API_KEY`(공공데이터포털) 설정 시 초단기실황 자동 호출.

## 실행

```powershell
npm install
copy .env.local.example .env.local   # 키 보유 시 KWEATHER_API_KEY / KMA_API_KEY 입력 (없으면 목업)
npm run dev                          # http://localhost:3000
```

- 빌드: `npm run build`  ·  타입체크: `npx tsc --noEmit`

## 구조

```
app/
  page.tsx              오늘의 지수 (홈) — 히어로 다이얼 + 카테고리 필터 + 지수 그리드
  analysis/page.tsx     상관 분석 — 근거 차트 2종 + 유형 분류
  trigger/page.tsx      트리거 보드 (B2B 데모, 추후 /biz 이동 검토)
  api/weather/route.ts  서버 프록시 (키 보호 · KWeather/기상청 · 10분 캐시)
components/             Dial · TickScale · IndexCard · CategoryChips · ObservationChips · Header · BottomNav …
lib/
  indices/formulas.ts   지수 산식 단일 진실원 (UI 복제 금지)
  indices/catalog.ts    메타데이터(아이콘·유형·B2B·트리거 액션)
  weather/*             데이터 계약 · 어댑터 오케스트레이션 · 클라이언트 컨텍스트
  mock/regions.ts       Phase 1 목업 지역
config/brand.ts         브랜드 문자열 단일 진실원 (상표 확정 시 1곳만 수정)
config/tokens.ts        디자인 토큰
docs/                   핸드오프 문서(00~05) + reference/prototype-v0.5.jsx
```

## 에셋

- 히어로 날씨 영상(`public/videos/*.mp4`): [Mixkit](https://mixkit.co/license/#videoFree) 무료 라이선스(상업 사용 가능, 저작자 표기 불요) — 국면별(rain/snow/heat/cloudy/clear) 360p 루프, 자가 호스팅.
- 서체: Pretendard(OFL) · IBM Plex Mono(OFL) · Noto Serif KR(OFL) — CDN 로드.

## 절대 규칙 (CLAUDE.md)

1. API 키는 `.env.local` 에만 — 코드·문서·커밋 금지, 서버 라우트 경유.
2. 지수 산식은 `lib/indices/formulas.ts` 한 곳 — UI 에 복제 금지.
3. 모든 지수에 검증 등급(부분 검증/모델 추정) 뱃지 노출 유지.
4. 고지 문구 2종(전역 푸터 확률 신호 · 건강 카드 의학적 판단 아님) 제거 금지.
5. 헤징·보험·금융상품 안내는 일반 화면 비노출 (추후 `/biz` 전용).

## 로드맵

- **Phase 1 (현재)**: 프로토타입 이전 — 목업 데이터, 3개 화면, 모바일 반응형. + 데이터 계층 골격.
- **Phase 2**: KWeather 예보 + 기상청 실시간 실연동(어댑터 구현) · 동 단위 검색 · OG 공유 카드.
- **Phase 3**: 체크인 피드백 · 트리거 로그 DB · B2B(`/biz`) 분리.
