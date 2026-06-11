# 03. 디자인 시스템 — "관측 일지 (Field Log)"

디자인 원본: `reference/prototype-v0.5.jsx`. 본 문서의 토큰을 `config/tokens.ts` + Tailwind 테마로 이전한다.

## 컨셉

흔한 날씨 앱의 일러스트 톤을 배제하고, **기상 관측 기관의 계기·기록 언어**를 차용한다.
숫자는 계기판처럼(모노스페이스·tabular), 게이지는 눈금자처럼, 색은 기상 차트의 청(강수)·적(경보) 마커처럼.

## 컬러 토큰

| 토큰 | 값 | 용도 |
|---|---|---|
| paper | #F4F7F9 | 페이지 배경 (한랭 기상지 — 웜 크림 금지) |
| surface | #FFFFFF | 카드 |
| ink | #0F1B2D | 본문·강조 텍스트 |
| slate | #5B6B7F | 보조 텍스트·눈금 |
| hairline | #E3E9EF | 보더·구분선 |
| rain | #1D5BD6 | 강수·저점 등급·차트 청 |
| heat | #D6452B | 폭발 등급·경보·차트 적 |
| green | #15705B | 좋음 등급 |
| amber | #B26A00 | 부분 검증 뱃지·승인 대기 |

등급 색 매핑: 폭발=heat, 좋음=green, 보통/아쉬움=slate, 포기=rain.

## 타이포그래피

- 본문/디스플레이: **Pretendard** (실배포 시 웹폰트 명시 로드 — `next/font/local` 또는 CDN), 폴백 Apple SD Gothic Neo → Noto Sans KR → system-ui
- 데이터/유틸리티: **IBM Plex Mono** — 모든 점수·관측값·뱃지·아이브로우 라벨에 사용, `font-variant-numeric: tabular-nums` 필수
- 스케일: 히어로 지수명 24~30px extrabold tracking-tight / 카드명 13px bold / 보조 11px / 아이브로우·뱃지 9~10px mono
- 아이브로우(눈썹 라벨) 패턴: mono 10px, letter-spacing 0.6, slate — 섹션마다 컨텍스트 라벨로 사용 (예: "EVIDENCE · A2")

## 시그니처 컴포넌트 (반드시 유지)

1. **TickScale** — 모든 지수 카드 하단의 5단 눈금 게이지(0·25·50·75·100 눈금 + 삼각 바늘 마커). 단순 프로그레스바로 교체 금지 — 이 서비스의 시각 식별 요소다.
2. **Dial** — 히어로의 원형 다이얼: 40눈금 링 + 등급색 아크 + 중앙 모노 점수. "INDEX / 100" 캡션 유지.
3. **검증 뱃지** — partial(amber 톤)/model(slate 톤), 모든 카드 우상단.

## 아이콘

lucide-react, size 17~19, strokeWidth 1.75, 연한 사각 칩(paper 배경 + hairline 보더, rounded-lg) 안에 배치.
이모지 사용 금지. 지수별 아이콘 매핑은 prototype-v0.5.jsx의 import 및 배열 정의를 따른다.

## 레이아웃·반응형 규칙

- 컨테이너: max-w-5xl, 모바일 px-4 / 데스크톱 px-6
- 내비게이션: **모바일(<640px) = 하단 고정 탭 3개**(지수/분석/트리거, 블러 배경) / **데스크톱 = 헤더 우측 탭**. 본문 하단 패딩 pb-24(모바일)로 하단 내비 가림 방지
- 헤더: sticky + backdrop-blur, 56px, 브랜드 워드마크 + 지역 셀렉터
- 카테고리 칩·관측값 칩: 가로 스크롤(overflow-x-auto, scrollbar 숨김), pill 형태
- 지수 그리드: 모바일 1열(리스트형 행) / sm 2열 / lg 3열
- 카드: rounded-xl, 보더 hairline, 그림자 사용 금지(플랫 계기 무드)

## 카피·보이스

- 등급명은 브랜드 보이스: 폭발 / 좋음 / 보통 / 아쉬움 / 포기
- 능동태·구체적 동사, 시스템 용어 노출 금지 ("웹훅 전달" 같은 표현은 B2B 화면에서만)
- 빈 상태는 행동 안내로: "발동 조건을 충족한 지수가 없습니다. 지역을 변경해 확인해 보세요."
- 고지 문구(확률 신호·의학적 판단 아님)는 디자인 리뉴얼 시에도 절대 삭제 금지

## 접근성·품질 바닥선

키보드 포커스 가시화, 셀렉트에 aria-label, 색만으로 등급을 구분하지 않기(텍스트 라벨 병기 — 현재 충족), prefers-reduced-motion 존중(향후 모션 추가 시).
