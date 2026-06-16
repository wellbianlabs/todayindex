# 오늘지수 — 핸드오프북 (이어받기 패키지)

이 폴더는 **다른 세션·다른 계정이 오늘지수 작업을 그대로 이어받기** 위한 인수인계 문서다.
2026-06-12 기준 (커밋 `1f94095`). 제품 기획 문서는 상위 [`docs/`](../)의 `00-CONCEPT`~`05-EVIDENCE` 참조.

## 한눈에 — 지금 어디까지 왔나

- **라이브:** https://todayindex.vercel.app (정상)
- **저장소:** github.com/aroundz-io/todayindex (Private)
- **상태:** Phase 1(쇼케이스 UI) ✅ · Phase 2(동 단위·실데이터 어댑터) ✅ 코드 완료 · Phase 3(관리자·캠페인·트리거 DB) ✅ 기본 구현
- **남은 1순위:** 운영 Vercel에 환경변수(Supabase/KMA/KWeather 키) 주입 → 실데이터·관리자 기능 활성화. 자세히는 [05-ENV-SECRETS.md](05-ENV-SECRETS.md).

## 문서 구성 (읽는 순서)

| 파일 | 내용 |
|---|---|
| [00-STATUS.md](00-STATUS.md) | 현재 상태·완료/미완·커밋 이력·다음 작업 |
| [01-ARCHITECTURE.md](01-ARCHITECTURE.md) | 스택·파일 지도·데이터 흐름·핵심 모듈 |
| [02-DATA-SOURCES.md](02-DATA-SOURCES.md) | 케이웨더/기상청 어댑터·동 단위·체감온도·지수 산식 |
| [03-BACKEND-SUPABASE.md](03-BACKEND-SUPABASE.md) | DB 스키마·RLS·Auth (새 프로젝트 재생성 SQL 포함) |
| [04-ADMIN-BIZ.md](04-ADMIN-BIZ.md) | 관리자 콘솔(/biz)·캠페인·트리거·광고 매칭 |
| [05-ENV-SECRETS.md](05-ENV-SECRETS.md) | 환경변수 전체·발급처·보안 원칙 |
| [06-TRANSFER.md](06-TRANSFER.md) | **다른 계정으로 이전** — GitHub·Vercel·Supabase 소유권 이전 절차 |

## 새 세션(Claude Code)에서 시작하는 법

이어받는 세션의 첫 프롬프트로 아래를 그대로 전달하면 된다:

> "저장소 루트의 `CLAUDE.md`와 `docs/handoff/`의 00~06 문서를 모두 읽고 현재 상태를 파악해줘.
> 절대 규칙 6개(CLAUDE.md)를 준수하고, 산식은 `lib/indices/formulas.ts` 단일 진실원만 사용해.
> 다음 작업은 `docs/handoff/00-STATUS.md`의 '다음 작업' 절을 기준으로 진행해줘."

## 로컬에서 바로 띄우기

```powershell
git clone https://github.com/aroundz-io/todayindex.git   # 또는 본인 포크
cd todayindex
npm install
copy .env.local.example .env.local    # 05-ENV-SECRETS.md 보고 값 채우기 (없으면 목업으로 동작)
npm run dev                            # http://localhost:3000
```

키가 하나도 없어도 **목업 데이터로 전 화면이 동작**한다(출처가 `mock`으로 표기). 키를 넣는 만큼 실데이터로 전환된다.
