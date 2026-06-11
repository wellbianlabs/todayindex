// 디자인 토큰 단일 진실원 — v3 "프렌들리 프리미엄" (당근·토스 계열 한국 테크 프로덕트 무드).
// Tailwind 테마(tailwind.config.ts)와 값이 동기화되어 있어야 한다.
// SVG stroke 등 인라인 색이 필요한 계기 컴포넌트(Dial/TickScale)는 이 상수를 직접 참조한다.

export const TOKENS = {
  paper: '#F8F9FA', // 페이지 배경 — 뉴트럴 소프트 그레이
  surface: '#FFFFFF', // 카드
  ink: '#1A1C20', // 본문·강조 텍스트 (니어블랙 — 고대비)
  slate: '#4E5968', // 보조 텍스트 (흐림 방지 — 진한 그레이)
  hairline: '#E9ECEF', // 보더·구분선
  rain: '#3182F6', // 강수·저점 등급·차트 청 (친근한 블루)
  heat: '#FF6F0F', // 폭발 등급·경보·액센트 (프렌들리 오렌지)
  green: '#12B886', // 좋음 등급 (민트 그린)
  amber: '#F76707', // 부분 검증 뱃지·승인 대기·키라인
} as const;

// 검증 뱃지 배경 톤
export const VERIFY_TONE = {
  partialBg: '#FFF4E6',
  modelBg: '#F1F3F5',
} as const;

export type Token = keyof typeof TOKENS;
