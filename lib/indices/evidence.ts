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

/** A5. 한파 급등 품목 (%) — 이마트24 주간 보도(2025.10). 겨울 대칭 지수 설계 근거. */
export const COLD_UPLIFT: { name: string; v: number }[] = [
  { name: '핫팩', v: 600 },
  { name: '패션잡화(스타킹·머플러)', v: 77 },
  { name: '즉석커피(HOT)', v: 34 },
];

/** A6. 검증 강도 순위 — 근거가 강한 지수 순. 런칭 마케팅·첫 B2B 영업 전개 순서. */
export const TRUST_RANK: { rank: number; name: string; range: string; basis: string }[] = [
  { rank: 1, name: '파전지수', range: '+339~452%', basis: '배달 부침재료 — GS25 발표 보도' },
  { rank: 2, name: '우산지수', range: '+161~309%', basis: '편의점 매장·배달 — 보도 수치' },
  { rank: 3, name: '제습지수', range: '+238~550%', basis: '가전 유통 — 전자랜드·홈플러스 보도' },
  { rank: 4, name: '막걸리 페어', range: '공식 운영', basis: 'CU 장마 프로모션 정규 품목 — BGF 발표' },
];

/** 역상관 페어 3쌍 — "수요는 사라지지 않고 이동한다" 핵심 서사. [야외측, 실내측] */
export const PAIRS: { outdoor: string; indoor: string; story: string }[] = [
  { outdoor: 'golf', indoor: 'screengolf', story: '비가 오면 필드 수요가 스크린으로 이동합니다' },
  { outdoor: 'market', indoor: 'mall', story: '악천후에 노출 상권 유동이 실내 몰로 이동합니다' },
  { outdoor: 'cvs', indoor: 'delivery', story: '내점이 줄면 그만큼 배달 주문이 늘어납니다' },
];

/** 산정 방법론 3단계 진화 구조 (00-CONCEPT §3) */
export const EVOLUTION: { step: string; title: string; body: string; state: '현재' | '예정' }[] = [
  { step: 'STEP 1', title: '기상 변수 합성 모델', body: '기온·습도·강수·풍속 등 13개 변수를 업종별 가중 합성해 0~100점을 산출합니다.', state: '현재' },
  { step: 'STEP 2', title: '실소비 데이터 보정', body: '카드 매출·배달 주문 데이터와의 상관을 회귀 분석해 가중치를 재추정합니다.', state: '예정' },
  { step: 'STEP 3', title: '체크인 피드백 학습', body: '사용자 원탭 피드백("오늘 했어요")으로 지수를 지속 보정합니다.', state: '예정' },
];

/** 계절별 분석 보고서 — 시즌별 핵심 동인·대표 지수·근거 (보도·통설 성격 명시) */
export const SEASONS: {
  key: string;
  name: string;
  period: string;
  driver: string;
  indices: string[];
  evidence: string;
  source: string;
  color: string;
  bg: string;
}[] = [
  {
    key: 'spring', name: '봄', period: '3 – 5월',
    driver: '꽃가루 · 일교차 확대 · 자외선 상승',
    indices: ['꽃가루주의', '세차', '한강피크닉', '자전거', '일교차주의'],
    evidence: '세차·피크닉 수요는 미세먼지·꽃가루 농도와 역상관으로 움직입니다.',
    source: '업계 통설 — 검증 예정',
    color: '#D6336C', bg: '#FFF0F6',
  },
  {
    key: 'summer', name: '여름', period: '6 – 8월',
    driver: '장마 · 폭염 임계(31°C) · 열대야',
    indices: ['파전', '제습', '빙수', '물놀이', '열대야불면'],
    evidence: '장마철 배달 식용유 +452%, 제습기 최대 +550% — 예보만으로 선매수가 발생합니다.',
    source: '유통사 발표·보도 (2023–2024)',
    color: '#F76707', bg: '#FFF1E6',
  },
  {
    key: 'autumn', name: '가을', period: '9 – 11월',
    driver: '쾌적 기온 · 건조 시작 · 일교차 최대',
    indices: ['캠핑', '등산', '이불빨래', '피부보습', '패딩(시그널)'],
    evidence: '행락 수요가 야외 지수를 동반 상승시키고, 첫 한파 전 패딩 선매수 시그널이 시작됩니다.',
    source: '업계 통설 — 검증 예정',
    color: '#C2540A', bg: '#FFF4E6',
  },
  {
    key: 'winter', name: '겨울', period: '12 – 2월',
    driver: '한파 · 적설 · 체감추위',
    indices: ['국밥', '붕어빵', '패딩', '스키', '뜨아'],
    evidence: '기온 급락 주간 핫팩 +600%, 즉석커피(HOT) +34%, 패션잡화 +77% 급등.',
    source: '편의점 주간 보도 (2025.10)',
    color: '#1C7ED6', bg: '#E7F5FF',
  },
];

/** 사례 연구 — 아이스크림 프랜차이즈 B사 (회사명 비공개 원칙) */
export const CASE_STUDY = {
  eyebrow: 'CASE STUDY · ANONYMIZED',
  title: '사례 연구 — 아이스크림 프랜차이즈 B사',
  intro:
    '"비가 오면 아이스크림 매출이 떨어진다." 업계에서 가장 널리 회자되는 날씨×매출 상관 사례입니다. ' +
    '아이스크림 프랜차이즈 B사는 강수 예보를 발주·재고 운영에 반영하는 날씨 경영 사례로 알려져 있습니다. (회사명 비공개)',
  bullets: [
    { k: '강수 감점', v: '여름 강수일 아이스크림 판매 부진 — 한강공원 인근 편의점 르포: 아이스크림 신장률 2.5%에 그침(전체 음료 +10.1% 대비)', src: '언론 르포 (2025.6)' },
    { k: '역U자 구조', v: '기온이 오르면 매출이 늘지만, 폭염 임계(31°C)를 넘으면 외출 억제로 수혜 품목도 하락', src: '소상공인 브리프·르포 (2025)' },
    { k: '모델 반영', v: '아이스크림지수 = 기온 가중 − 강수확률 감점 − 폭염 페널티 — 아래 곡선은 본 산식의 실제 반응', src: '오늘지수 산정 모델' },
  ],
  caption: '모델 반응 시뮬레이션 — 기온 28°C 고정, 강수확률 0→100% 변화 시 아이스크림지수 (실제 서비스 산식 그대로 계산)',
} as const;

/** 지수 유형 분류 — 분석 탭 "유형 분류 57종" 섹션 */
export const TYPE_GROUPS: { title: string; token: 'rain' | 'green' | 'heat' | 'slate'; items: string }[] = [
  { title: '실황형 · 당일 발동', token: 'rain', items: '우산 · 배달 · 파전 · 치맥 · 야구관람 · 택시대란' },
  { title: '예보형 · 선매수', token: 'green', items: '제습 · 세차 · 이불빨래 · 캠핑 · 레인부츠 · 패딩 · 대형마트' },
  { title: '역방향 · 대체수요', token: 'heat', items: '낚시 · 서핑 · 스크린골프 · 영화관 · 홈술 · 쇼핑몰혼잡' },
  { title: '주의 · 시그널형', token: 'slate', items: '출근대란 · 일교차 · 관절 · 꽃가루 · 열대야 — 의학적 판단 아님 명시' },
];
