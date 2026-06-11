# CLAUDE.md — 오늘지수(가칭) 프로젝트 지침

이 문서는 Claude Code가 본 프로젝트에서 작업할 때 항상 따라야 하는 지침이다.

## 프로젝트 개요

날씨 데이터를 생활·소비 언어로 번역한 **57종 생활지수**를 동 단위로 제공하는 웹 서비스.
B2C는 무료 쇼케이스(인용 표준화·체크인 데이터 수집), 수익은 B2B(지수 API·광고 트리거·판정 데이터)에서 발생한다.
서비스명은 가칭 "오늘지수"이며 상표 검토 후 확정 예정 — 코드 내 브랜드 문자열은 반드시 `config/brand.ts` 한 곳에서만 참조할 것 (네이밍 교체 대비).

## 기술 스택 (확정)

- Next.js 14+ (App Router) + TypeScript strict
- Tailwind CSS (커스텀 토큰은 03-DESIGN-SYSTEM.md 기준)
- 차트: recharts / 아이콘: lucide-react
- 배포: Vercel / 저장소: GitHub `wellbianlabs` org
- DB(2단계): PostgreSQL on Railway (체크인·트리거 로그)
- 개발 환경: Windows/PowerShell — 셸 명령 예시는 PowerShell 호환으로 작성할 것

## 절대 규칙 (위반 금지)

1. **API 키를 코드·문서·커밋에 절대 포함하지 않는다.** KWeather API 키는 `.env.local`의 `KWEATHER_API_KEY`로만 주입하고, `.env.local`은 `.gitignore`에 반드시 포함. 클라이언트 번들에 키가 노출되지 않도록 모든 외부 API 호출은 서버 라우트(`app/api/*`)를 경유한다.
2. **지수 산식의 단일 진실원은 `lib/indices/formulas.ts`** (초기 이전 원본: `reference/prototype-v0.5.jsx`의 `computeIndices()`). 산식을 UI 컴포넌트 안에 복제하지 말 것.
3. **검증 등급 정책**: 모든 지수에 `verify: 'partial' | 'model'` 등급을 유지하고 UI에 노출한다. 실데이터 검증 전 지수를 "실데이터 기반"으로 표현하는 문구를 어디에도 쓰지 않는다.
4. **고지 문구 필수**: (a) 전역 푸터 — "모든 지수는 확률 신호이며 보장이 아닙니다", (b) 건강 카테고리(일교차·관절·열대야 등) — "의학적 판단이 아닙니다" 카드 내 표기. 이 문구를 제거하는 리팩토링 금지.
5. **헤징·보험·금융상품 안내를 일반 사용자 화면에 노출하지 않는다.** 관련 기능은 추후 별도 B2B 라우트(`/biz`)로만 구현한다.
6. 미확정 수치(관측 지점 수, 예보 해상도 등 KWeather 사양)는 하드코딩하지 말고 `[확인 필요]` placeholder 상수로 분리한다.

## 데이터 소스

- 1차: KWeather Premium API (서버 라우트 경유, 키는 env)
- 폴백/검증: 기상청 공공데이터 API (`KMA_API_KEY` env)
- 이중 소스 원칙: 두 소스 괴리가 임계 초과 시 트리거 자동 발동을 보류하는 로직을 2단계에서 구현
- 1단계(MVP)는 목업 데이터(`lib/mock/regions.ts`)로 시작 — prototype-v0.5.jsx의 REGIONS를 이전

## 디렉토리 구조 (권장)

```
app/
  page.tsx              # 오늘의 지수 (홈)
  analysis/page.tsx     # 상관 분석
  trigger/page.tsx      # 트리거 보드 (추후 /biz로 이동 검토)
  api/weather/route.ts  # 서버 프록시 (키 보호)
components/
  IndexCard.tsx  TickScale.tsx  Dial.tsx  CategoryChips.tsx  BottomNav.tsx
lib/
  indices/formulas.ts   # 산식 단일 진실원
  indices/catalog.ts    # 메타데이터 (02-INDEX-CATALOG.md 기준)
  mock/regions.ts
config/
  brand.ts  tokens.ts   # 03-DESIGN-SYSTEM.md 토큰
```

## 작업 순서 (로드맵 — 04-ARCHITECTURE.md 상세)

Phase 1: 프로토타입 이전(목업 데이터, 3개 화면, 모바일 반응형 완성) → Vercel 배포
Phase 2: KWeather API 실연동(서버 라우트) + 기상청 폴백 + 지역 검색(동 단위)
Phase 3: 체크인(피드백 수집) + 트리거 로그 DB + B2B 대시보드 분리

## 커밋·품질 규칙

- 커밋 메시지: `feat:` `fix:` `design:` `docs:` 프리픽스, 한국어 본문 허용
- `npm run build` 통과 없이 커밋 금지, TypeScript `any` 사용 금지
- 모바일(380px)·태블릿·데스크톱 3개 폭에서 시각 확인 후 PR
