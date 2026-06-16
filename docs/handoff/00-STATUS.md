# 00. 현재 상태 (2026-06-12, 커밋 1f94095)

## 페이즈별 진행

### Phase 1 — 쇼케이스 UI ✅ 완료
- 프로토타입(`docs/reference/prototype-v0.5.jsx`)을 Next.js 14 App Router로 이전
- 57종 지수 산식 → `lib/indices/formulas.ts` (단일 진실원, 순수 함수)
- 화면: `/`(지수), `/analysis`(데이터 분석 리포트). `/trigger`는 `/biz/triggers`로 리다이렉트
- 디자인: "라벤더 인디고" 섹션형 랜딩 (Wanted Sans Variable 폰트, 당근/토스 계열 무드)
  - 히어로: 국면별 실사 날씨 영상 풀블리드 배너(`public/videos/*.mp4`, Mixkit 무료 라이선스) + 다이얼
  - 분석: 라이브 지수 분포·수요 이동(역상관 페어)·근거 차트 4종·계절 보고서·B사(익명) 사례·방법론
- 검증 등급 뱃지·고지 문구·건강 면책 — 절대 규칙대로 전부 노출 유지

### Phase 2 — 동 단위 + 실데이터 어댑터 ✅ 코드 완료 (키 주입 시 활성)
- 동 단위 지역 60+개 (`lib/regions/dong.ts`) + 기상청 LCC 격자 변환(`grid.ts`) + 시도 그룹 셀렉터
- **기상청 초단기실황 어댑터** 실구현(`lib/adapters/kma.ts`) — `KMA_API_KEY` 주입 시 활성
- **케이웨더 Air365 OpenAPI 어댑터** 실구현(`lib/adapters/kweather.ts`) — `KWEATHER_API_KEY` 주입 시 활성
- **기상청 공식 체감온도** 산식(`lib/weather/feelsLike.ts`) — 여름 습구온도식/겨울 풍속냉각식
- 키 없으면 부류별로 목업 폴백, 응답 `source`에 `kma|kweather|mock` 정직 표기

### Phase 3 — 관리자·데이터 수집 ✅ 기본 구현
- Supabase(서울 리전) Auth + PostgreSQL: `profiles`/`campaigns`/`trigger_logs` + RLS
- 관리자 콘솔 `/biz`: 회원가입·로그인, 캠페인 CRUD, 트리거 평가·이력
- 공개 광고 매칭 API `/api/ads/match`
- **첫 가입자 자동 admin** 부트스트랩

## 미완 / 다음 작업 (이어받을 때 1순위 순)

1. **운영 환경변수 주입** — Vercel에 Supabase URL/anon key 필수, KMA/KWeather 키 선택. → [05-ENV-SECRETS.md](05-ENV-SECRETS.md). 이게 없으면 운영의 `/biz` 로그인·광고 매칭 API가 502.
2. **실데이터 검수** — 키 주입 후 `/api/weather?region=seoul-gangnam-yeoksam`의 `source`가 `{official:"kma",forecast:"kweather"}`인지, 값이 합리적인지 확인. 케이웨더 운량은 `wIcon`→% 근사이므로 실제 응답 보고 `wIconToCloud` 미세조정 여지.
3. **회원가입 이메일 확인** — Supabase 기본값상 확인 메일 발송. 운영 정책 결정(확인 메일 유지 vs Dashboard에서 Confirm email 해제).
4. **OG 공유 카드** (`app/og/[indexId]/route.tsx`, next/og) — PRD F7, 인용 표준화 핵심. 미구현.
5. **체크인 피드백** (PRD F10) — `checkins` 테이블·원탭 UI. 미구현.
6. **트리거 자동 평가 스케줄** — 현재는 관리자가 콘솔에서 수동 "평가 실행". 크론(Vercel Cron 등)으로 주기 평가 검토.
7. **꽃가루(pollen)** — 케이웨더 생활지수(`kw-idx-f*`)에 있을 수 있으나 현재 미매핑(목업). 필요 시 추가.

## 커밋 이력 (최신순)

```
1f94095 feat(kweather): Air365 OpenAPI 예보 어댑터 실구현 (문서 기준 매핑)
792dd75 feat: Phase 2+3 — 동 단위 실연동·체감온도·관리자(/biz) 콘솔·날씨 매칭 광고
5fe2022 feat(analysis): 계절별 분석 보고서 + B사 사례 연구(익명) 추가
86b00a8 feat(analysis): 데이터 리포트 전면 확장
d431e5b fix(analysis): 역U자 차트 상단 잘림
414859c design: 마감 폴리시 — 풀블리드 영상 배너
c23a622 design: 섹션형 랜딩 리디자인 — 라벤더 인디고
65d7cb8 design: 가독성·선명도 강화
034ae85 design: 프렌들리 프리미엄 리디자인
d892647 design: 럭셔리 에디토리얼 리디자인
5b8c17b design: 상용화 수준 디자인
8ce107c feat: 오늘지수 Phase 1
```

## 검증 상태
- `npx tsc --noEmit` 통과 (strict, no any) · `npm run build` 통과 (12 라우트)
- 관리자 로그인→캠페인 생성→트리거 평가(발동·이력 기록)→공개 매칭 API 전 과정 실동작 확인 완료
