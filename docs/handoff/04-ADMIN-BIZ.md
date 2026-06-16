# 04. 관리자 콘솔 (/biz) — 캠페인 · 트리거 · 광고 매칭

일반 사용자 화면과 **완전 분리**된 사업자 영역. 헤징·B2B 콘텐츠는 여기에만 존재(절대 규칙 §5).
다크 테마 전용 크롬, 공용 헤더/하단탭 미적용(`components/Providers.tsx`가 `/biz` 경로면 크롬 생략).

## 화면
- `/biz/login` — 이메일 회원가입/로그인(Supabase Auth). 첫 가입자 자동 admin.
- `/biz` (`app/biz/page.tsx`) — **캠페인 대시보드**
  - 생성 폼: 캠페인명 · 지수 선택(57종) · 발동 임계 슬라이더(50~98) · 지역 범위 · 액션 문구 · 랜딩 URL
  - 지역 범위 3종: `all`(전체) / `sido`(시도 칩 다중) / `dong`(동 다중 선택)
  - 목록: 상태(활성/초안/일시중지) 토글·삭제
- `/biz/triggers` (`app/biz/triggers/page.tsx`) — **트리거 콘솔**
  - "지금 평가 실행" → 활성 캠페인 전체를 대상 동별로 평가, 임계 돌파 발동 + `trigger_logs` 기록
  - 이번 평가 발동 목록 + 최근 발동 이력 30건 테이블
- `app/biz/layout.tsx` — 인증 가드: 미인증→로그인, admin 아님→안내, env 없음→안내

## API
- `POST /api/biz/evaluate` (관리자 전용, `requireAdmin()`) — 활성 캠페인 평가 → 발동 목록 + 로그 insert
- `GET /api/ads/match?region=<동코드>` (공개) — 그 동에서 지금 발동 중인 활성 캠페인 매칭 반환
  - B2B 위젯/제휴 노출용 데모. 활성 캠페인만 RLS 공개 정책으로 읽힘.

## 트리거 평가 엔진 (lib/biz/evaluate.ts)
- `resolveTargets(campaign)` — region_scope→대상 동 목록(시나리오 동 제외)
- `evaluateCampaigns(campaigns)` — 대상 동 합집합 날씨 1회씩 조회(service 캐시 공유) → `computeIndices` →
  `score >= threshold`인 (캠페인×동) 발동 목록 반환(점수 내림차순)
- 날씨·산식은 사용자 화면과 **동일 소스**(service + formulas) — 화면 점수와 트리거 점수가 항상 일치

## "동단위 배포 + 묶어서 매칭" 흐름 (사용자 요구사항 충족 방식)
1. 관리자가 캠페인 생성 시 지역 범위를 **전체 / 시도 묶음 / 동 다중**으로 지정 → 같은 캠페인을 여러 동에 배포
2. 트리거 콘솔에서 평가 → 각 (캠페인×동)별로 임계 돌파 시 발동·기록 (동 단위 발동)
3. 외부(제휴/위젯)는 `/api/ads/match?region=동코드`로 그 동의 발동 광고를 조회 → 날씨 매칭 광고 노출

## 확장 아이디어 (미구현)
- 트리거 발동 시 웹훅/알림 전송(현재는 로그 기록까지)
- 캠페인 성과(노출·클릭) 집계 테이블
- 자동 주기 평가(Vercel Cron → /api/biz/evaluate)
- 캠페인 단위 광고 소재(이미지/카피) 첨부
