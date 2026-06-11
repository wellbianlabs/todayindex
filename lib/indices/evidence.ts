// 분석 탭 근거 데이터 — 05-EVIDENCE-DATA.md / prototype-v0.5.jsx.
// 수치는 유통사·언론 보도 기반의 "초기 가설"이며 카드 데이터 검증 전 단계다.

/** A2. 장마·강수 시 매출 상승 품목 (%) */
export const RAIN_UPLIFT: { name: string; v: number }[] = [
  { name: '식용유(배달)', v: 452 },
  { name: '채소(배달)', v: 347 },
  { name: '부침가루(배달)', v: 339 },
  { name: '우산(배달)', v: 309 },
  { name: '제습기', v: 238 },
  { name: '우산(매장)', v: 161 },
];

/** 기온 × 수요 — 역U자 구조 (폭염 임계 31°C 초과 시 외출 억제로 하락) */
export const HEAT_CURVE: { temp: number; demand: number }[] = Array.from({ length: 13 }, (_, i) => {
  const t = 14 + i * 2;
  const p = t > 31 ? (t - 31) * 14 : 0;
  return { temp: t, demand: Math.max(5, Math.min(100, (t - 10) * 6 - p)) };
});

/** 지수 유형 분류 — 분석 탭 "유형 분류 57종" 섹션 */
export const TYPE_GROUPS: { title: string; token: 'rain' | 'green' | 'heat' | 'slate'; items: string }[] = [
  { title: '실황형 · 당일 발동', token: 'rain', items: '우산 · 배달 · 파전 · 치맥 · 야구관람 · 택시대란' },
  { title: '예보형 · 선매수', token: 'green', items: '제습 · 세차 · 이불빨래 · 캠핑 · 레인부츠 · 패딩 · 대형마트' },
  { title: '역방향 · 대체수요', token: 'heat', items: '낚시 · 서핑 · 스크린골프 · 영화관 · 홈술 · 쇼핑몰혼잡' },
  { title: '주의 · 시그널형', token: 'slate', items: '출근대란 · 일교차 · 관절 · 꽃가루 · 열대야 — 의학적 판단 아님 명시' },
];
