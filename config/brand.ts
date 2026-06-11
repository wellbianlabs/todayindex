// 브랜드 문자열 단일 진실원.
// 서비스명 "오늘지수"는 가칭이며 상표 검토 후 확정 예정 —
// 코드 내 모든 브랜드 문자열은 반드시 이 파일을 통해서만 참조한다 (CLAUDE.md §개요).
// 네이밍 교체 시 이 파일 한 곳만 수정하면 된다.

export const BRAND = {
  name: '오늘지수',
  nameEn: 'Today Index',
  /** 헤더 워드마크 옆 모노 캡션 */
  wordmarkCaption: 'FIELD LOG · 57 INDICES',
  org: 'Wellbian Labs',
  /** 데이터 파트너 (예보) */
  forecastPartner: 'KWeather',
  /** 공식 실시간 지표 출처 */
  officialSource: '기상청',
  tagline: '날씨를 생활 언어로 — 동 단위 생활지수 57종',
} as const;

export type Brand = typeof BRAND;
