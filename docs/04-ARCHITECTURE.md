# 04. 아키텍처 & 이전 절차

## 스택

Next.js 14+ App Router · TypeScript strict · Tailwind · recharts · lucide-react · Vercel 배포 · GitHub `wellbianlabs` org · (Phase 3) Railway PostgreSQL

## 시스템 구조

```
[클라이언트] ─ Next.js 페이지 (지수/분석/트리거)
     │
[서버 라우트] app/api/weather/route.ts   ← API 키는 여기서만 사용
     ├─ 1차: KWeather Premium API  (env: KWEATHER_API_KEY)
     ├─ 폴백: 기상청 공공 API       (env: KMA_API_KEY)
     └─ 캐시: 동일 지역·시간대 10분 (Next revalidate 또는 메모리 캐시)
     │
[지수 엔진] lib/indices/formulas.ts  ← 산식 단일 진실원 (서버·클라 공용 순수 함수)
[카탈로그]  lib/indices/catalog.ts   ← 02-INDEX-CATALOG.md 메타데이터
```

보안 원칙: API 키는 절대 클라이언트 번들에 포함되지 않는다. `NEXT_PUBLIC_` 프리픽스 사용 금지.

## 환경 변수 (.env.local — 커밋 금지)

```
KWEATHER_API_KEY=   # 사용자가 보유한 키를 직접 입력 (문서·코드에 기록 금지)
KMA_API_KEY=        # 공공데이터포털 발급
DATABASE_URL=       # Phase 3, Railway PostgreSQL
```

## Phase 1 — 프로토타입 이전 (목업, 1~2일 분량)

1. `npx create-next-app@latest todayindex --ts --tailwind --app` (PowerShell)
2. `reference/prototype-v0.5.jsx`를 분해 이전:
   - `computeIndices` + 보정 함수(`comfort`, `clamp`, heatPen/coldPen/heavyRain) → `lib/indices/formulas.ts` (타입: `WeatherInput`, `IndexResult`)
   - `REGIONS` → `lib/mock/regions.ts`
   - UI를 `components/`로 분리: IndexCard, TickScale, Dial, CategoryChips, BottomNav, ObservationChips
   - 색·폰트 토큰 → `config/tokens.ts` + `tailwind.config` theme.extend
3. 3개 라우트(`/`, `/analysis`, `/trigger`) 구성, 탭 상태를 라우팅으로 전환 (현재 useState 탭 → Next 라우트)
4. Pretendard 웹폰트 적용 (`next/font`), IBM Plex Mono 동봉
5. 380px/768px/1280px 3개 폭 시각 검수 → Vercel 배포 (todayindex.vercel.app 등)

## Phase 2 — 실데이터 연동

1. `app/api/weather/route.ts`: 지역 파라미터(행정동 코드) → KWeather 호출 → `WeatherInput` 정규화 → 실패 시 기상청 폴백. 응답에 `source: 'kweather' | 'kma'` 명시
2. 이중 소스 괴리 검사(예: 강수확률 차 30%p 초과) 시 트리거 표시를 "보류" 상태로
3. 동 단위 지역 검색: 행정동 코드 테이블(`lib/regions/dong.ts`) — 초기엔 주요 도시 50~100개 동으로 한정
4. OG 공유 카드: `app/og/[indexId]/route.tsx` (next/og, 디자인 시스템 토큰 사용) — 인용 표준화 핵심 기능이므로 Phase 2에 포함
5. KWeather API의 실제 응답 스키마는 [확인 필요] — 연동 시점에 응답 필드를 확인하고 어댑터(`lib/adapters/kweather.ts`)에 격리할 것 (스키마 가정 하드코딩 금지)

## Phase 3 — 데이터 수집·B2B 분리

1. 체크인: 익명 디바이스 키 기반 원탭 피드백, Railway PG `checkins(index_id, region_code, did, value, ts)` — 개인정보 수집 없음 원칙
2. 트리거 로그: 발동 이력 append-only 테이블
3. `/biz` 라우트 분리: 트리거 보드·헤징 안내는 이 영역으로만 이동 (일반 화면 노출 금지 — CLAUDE.md §5)

## 마이그레이션 시 알려진 주의점

- prototype은 단일 파일 React 아티팩트 기준이라 `window`/브라우저 전용 코드는 없음 — App Router 이전 시 차트 컴포넌트(recharts)는 `"use client"` 필요
- Tailwind 임의 값(text-[10px] 등)을 다수 사용 중 — 이전 시 theme 스케일로 정리 권장
- 지수 정렬·필터 로직은 클라이언트 상태로 유지 (서버 컴포넌트화 불필요)
- 브랜드명 "오늘지수"는 가칭 — `config/brand.ts` 단일 참조 (상표 확정 시 1곳만 수정)

## 검증 체크리스트 (배포 전)

- [ ] `.env.local`이 .gitignore에 포함되고 키가 커밋 이력에 없음 (`git log -p | Select-String "API_KEY"` 검사)
- [ ] 클라이언트 번들에 키 미포함 (`npm run build` 후 .next 산출물 grep)
- [ ] 고지 문구 2종 노출 확인
- [ ] 모바일 하단 내비가 콘텐츠를 가리지 않음 (pb-24)
- [ ] 검증 뱃지가 전 카드에 표시됨
- [ ] Lighthouse 모바일 90+ / 콘솔 에러 0
