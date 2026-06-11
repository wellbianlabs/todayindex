// 디자인 토큰 단일 진실원 — v4 "라벤더 인디고" (레퍼런스 랜딩 스타일).
// Tailwind 테마(tailwind.config.ts)와 값이 동기화되어 있어야 한다.
// SVG stroke 등 인라인 색이 필요한 계기 컴포넌트(Dial/TickScale)는 이 상수를 직접 참조한다.

export const TOKENS = {
  paper: '#F2F3FB', // 페이지 배경 — 라벤더 틴트
  surface: '#FFFFFF', // 카드
  ink: '#181A2A', // 본문·강조 텍스트 (다크 네이비 잉크)
  slate: '#5D6379', // 보조 텍스트 (퍼플 그레이 — 흐림 방지 농도)
  hairline: '#E8EAF3', // 보더·구분선
  primary: '#4F46E5', // 브랜드 인디고 — CTA·링크·액티브
  rain: '#3B82F6', // 강수·차트 청
  heat: '#F97316', // 폭발 등급·경보 (오렌지)
  green: '#16B364', // 좋음 등급
  bad: '#EF4444', // 포기 등급 (레드)
  amber: '#F08C00', // 부분 검증 뱃지·승인 대기
  navy: '#16172B', // 다크 밴드·푸터 배경
} as const;

// 검증 뱃지 배경 톤
export const VERIFY_TONE = {
  partialBg: '#FFF4E6',
  modelBg: '#EEF0F7',
} as const;

export type Token = keyof typeof TOKENS;
