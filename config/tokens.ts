// 디자인 토큰 단일 진실원 — 03-DESIGN-SYSTEM.md "관측 일지(Field Log)".
// Tailwind 테마(tailwind.config.ts)와 값이 동기화되어 있어야 한다.
// SVG stroke 등 인라인 색이 필요한 계기 컴포넌트(Dial/TickScale)는 이 상수를 직접 참조한다.

export const TOKENS = {
  paper: '#F4F7F9', // 페이지 배경 (한랭 기상지 — 웜 크림 금지)
  surface: '#FFFFFF', // 카드
  ink: '#0F1B2D', // 본문·강조 텍스트
  slate: '#5B6B7F', // 보조 텍스트·눈금
  hairline: '#E3E9EF', // 보더·구분선
  rain: '#1D5BD6', // 강수·저점 등급·차트 청
  heat: '#D6452B', // 폭발 등급·경보·차트 적
  green: '#15705B', // 좋음 등급
  amber: '#B26A00', // 부분 검증 뱃지·승인 대기
} as const;

// 검증 뱃지 배경 톤 (Tailwind 임의값 대신 상수로 고정)
export const VERIFY_TONE = {
  partialBg: '#FFF4E2',
  modelBg: '#EDF1F5',
} as const;

export type Token = keyof typeof TOKENS;
