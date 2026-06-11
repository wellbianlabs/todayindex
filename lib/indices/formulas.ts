// ─────────────────────────────────────────────────────────────
// 지수 산식의 단일 진실원 (CLAUDE.md §2).
// 원본: reference/prototype-v0.5.jsx 의 computeIndices().
// 이 파일은 순수 함수만 포함한다 — React/아이콘 의존 없음(서버·클라 공용).
// 아이콘·확장 메타데이터는 lib/indices/catalog.ts 에서 id 로 결합한다.
//
// 주의: 모든 산식은 데모용 합성 모델(0~100 clamp)이며,
// 실데이터 검증 후 가중치가 교체된다. UI 어디에도 "실데이터 기반"으로 표현 금지(CLAUDE.md §3).
// ─────────────────────────────────────────────────────────────

/** 지수 입력 기상 변수. 각 필드의 출처(KWeather 예보 / 기상청 실시간)는 lib/weather/fieldSource.ts 참조. */
export interface WeatherInput {
  rainProb: number; // 강수확률 (%)
  rainTmrw: number; // 내일 강수확률 (%)
  rainMm: number; // 강수량 (mm)
  temp: number; // 기온 (°C)
  humid: number; // 습도 (%)
  pm: number; // 미세먼지 PM2.5
  wind: number; // 풍속 (㎧)
  cloud: number; // 운량 (%)
  uv: number; // 자외선 지수
  tempDiff: number; // 일교차 (°C)
  nightTemp: number; // 야간 최저기온 (°C)
  pollen: number; // 꽃가루 농도
  snow: number; // 적설 (㎝)
}

export type VerifyGrade = 'partial' | 'model';

/** 산식이 산출하는 순수 지수 결과 (아이콘 제외). */
export interface IndexScore {
  id: string;
  cat: string;
  name: string;
  verify: VerifyGrade;
  score: number;
  basis: string;
}

/** 점수를 2~98 범위로 clamp (게이지 양끝 여백 확보) */
export function clamp(v: number): number {
  return Math.max(2, Math.min(98, Math.round(v)));
}

/** 쾌적 기온 종형 함수: opt 에서 100, width 만큼 멀어질 때마다 선형 감소 */
export function comfort(t: number, opt: number, width: number): number {
  return Math.max(0, 100 - Math.abs(t - opt) * (100 / width));
}

/**
 * 57종 지수 산출. 입력 기상 변수로부터 각 지수의 0~100 점수를 계산한다.
 * 공통 보정항: heatPen(폭염 31°C 초과 역U자), coldPen(한파 0°C 미만), heavyRain(폭우 30mm 초과).
 */
export function computeIndices(w: WeatherInput): IndexScore[] {
  const heatPen = w.temp > 31 ? (w.temp - 31) * 6 : 0;
  const coldPen = w.temp < 0 ? Math.abs(w.temp) * 4 : 0;
  const heavyRain = w.rainMm > 30 ? 25 : 0;

  return [
    // ── 먹거리 ──
    { id: 'pajeon', cat: '먹거리', name: '파전지수', verify: 'partial',
      score: clamp(w.rainProb * 0.9 + w.rainMm * 2 - heavyRain), basis: '강수확률·강수량' },
    { id: 'chimaek', cat: '먹거리', name: '치맥지수', verify: 'model',
      score: clamp(comfort(w.temp, 24, 40) - w.rainProb * 0.45 - (w.pm > 35 ? 15 : 0) - w.wind), basis: '기온 24°C 최적·강수·미세먼지' },
    { id: 'icecream', cat: '먹거리', name: '아이스크림지수', verify: 'model',
      score: clamp((w.temp - 12) * 4.5 - w.rainProb * 0.5 - heatPen * 0.8), basis: '기온·강수 — 폭염 임계 보정' },
    { id: 'bingsu', cat: '먹거리', name: '빙수지수', verify: 'model',
      score: clamp((w.temp - 16) * 4.8 + w.humid * 0.2 - heatPen * 0.5), basis: '기온·습도 — 실내 완화' },
    { id: 'iceam', cat: '먹거리', name: '아아지수', verify: 'model',
      score: clamp((w.temp - 8) * 4.2 - heatPen * 0.3), basis: '기온 교차점' },
    { id: 'hotam', cat: '먹거리', name: '뜨아지수', verify: 'model',
      score: clamp((26 - w.temp) * 4.2 + w.rainProb * 0.25 + w.cloud * 0.1), basis: '기온·강수·운량' },
    { id: 'naengmyeon', cat: '먹거리', name: '냉면지수', verify: 'model',
      score: clamp((w.temp - 14) * 4.0 + w.humid * 0.15 - w.rainProb * 0.2), basis: '기온·습도' },
    { id: 'gukbap', cat: '먹거리', name: '국밥지수', verify: 'model',
      score: clamp((22 - w.temp) * 3.5 + w.rainProb * 0.2 + w.wind * 2 + w.snow * 3), basis: '기온·체감추위·적설' },
    { id: 'bungeo', cat: '먹거리', name: '붕어빵지수', verify: 'model',
      score: clamp((12 - w.temp) * 4.5 + w.snow * 4 + w.cloud * 0.1), basis: '기온·적설 — 계절 한정' },
    { id: 'ramen', cat: '먹거리', name: '라면지수', verify: 'model',
      score: clamp(45 + w.rainProb * 0.3 + (18 - w.temp) * 1.5 + w.cloud * 0.15), basis: '강수·저온·운량' },
    { id: 'homesul', cat: '먹거리', name: '홈술지수', verify: 'model',
      score: clamp(40 + w.rainProb * 0.45 + w.cloud * 0.2 + heatPen * 0.5 + coldPen * 0.5), basis: '외출 억제 역산' },
    { id: 'boyang', cat: '먹거리', name: '보양식지수', verify: 'model',
      score: clamp((w.temp - 18) * 4 - heatPen * 2.2), basis: '기온 — 폭염 임계 강감점' },

    // ── 레저·스포츠 ──
    { id: 'baseball', cat: '레저·스포츠', name: '야구관람지수', verify: 'model',
      score: clamp(comfort(w.temp, 23, 44) - w.rainProb * 1.1 - (w.pm > 35 ? 12 : 0) - heatPen), basis: '우천취소 리스크 최대 가중' },
    { id: 'golf', cat: '레저·스포츠', name: '골프지수', verify: 'model',
      score: clamp(comfort(w.temp, 21, 40) - w.rainProb * 0.9 - w.wind * 5 - heatPen - coldPen), basis: '강수·풍속·기온' },
    { id: 'screengolf', cat: '레저·스포츠', name: '스크린골프지수', verify: 'model',
      score: clamp(35 + w.rainProb * 0.5 + heatPen * 1.5 + coldPen * 1.5 + w.wind * 2), basis: '악천후 가산 — 골프의 역방향' },
    { id: 'fishing', cat: '레저·스포츠', name: '낚시지수', verify: 'model',
      score: clamp(60 + w.cloud * 0.25 - w.wind * 6 - heavyRain - Math.abs(w.temp - 19) * 1.5), basis: '풍속 안전·흐림 가산' },
    { id: 'hiking', cat: '레저·스포츠', name: '등산지수', verify: 'model',
      score: clamp(comfort(w.temp, 16, 36) - w.rainProb * 1.0 - (w.pm > 35 ? 15 : 0) - (w.uv > 7 ? 10 : 0) - w.snow * 5), basis: '기온·강수·빙판·자외선' },
    { id: 'camping', cat: '레저·스포츠', name: '캠핑지수', verify: 'model',
      score: clamp(comfort(w.temp, 20, 40) - w.rainProb * 1.0 - w.wind * 4 - heavyRain - coldPen), basis: '강수·풍속 — 예보형' },
    { id: 'running', cat: '레저·스포츠', name: '러닝지수', verify: 'model',
      score: clamp(comfort(w.temp, 14, 36) - w.rainProb * 0.6 - (w.pm > 25 ? 20 : 0) - heatPen * 1.2), basis: '저온 최적·미세먼지 가중' },
    { id: 'cycling', cat: '레저·스포츠', name: '자전거지수', verify: 'model',
      score: clamp(comfort(w.temp, 19, 40) - w.rainProb * 0.9 - w.wind * 4 - (w.pm > 30 ? 15 : 0) - w.snow * 8), basis: '풍속·강수·적설' },
    { id: 'picnic', cat: '레저·스포츠', name: '한강피크닉지수', verify: 'model',
      score: clamp(comfort(w.temp, 22, 40) - w.rainProb * 0.8 - (w.pm > 35 ? 20 : 0) - w.wind * 2), basis: '기온·강수·미세먼지' },
    { id: 'stargaze', cat: '레저·스포츠', name: '별보기지수', verify: 'model',
      score: clamp(95 - w.cloud * 0.7 - (w.pm > 20 ? 15 : 0) - w.humid * 0.2), basis: '운량 최대 가중·시정' },
    { id: 'surf', cat: '레저·스포츠', name: '서핑지수', verify: 'model',
      score: clamp(20 + w.wind * 8 + (w.temp - 15) * 1.5 - (w.wind > 9 ? 30 : 0) - heavyRain), basis: '바람이 자원 — 폭풍 임계' },
    { id: 'ski', cat: '레저·스포츠', name: '스키지수', verify: 'model',
      score: clamp(w.snow * 9 + (5 - w.temp) * 2.5 - w.wind * 2), basis: '적설·기온 — 계절 한정' },
    { id: 'waterplay', cat: '레저·스포츠', name: '물놀이지수', verify: 'model',
      score: clamp((w.temp - 22) * 5.5 - w.rainProb * 0.7 + w.uv * 1.5), basis: '폭염일수록 가산' },

    // ── 생활·가사 ──
    { id: 'umbrella', cat: '생활·가사', name: '우산지수', verify: 'partial',
      score: clamp(w.rainProb * 1.05), basis: '강수확률' },
    { id: 'delivery', cat: '생활·가사', name: '배달지수', verify: 'partial',
      score: clamp(w.rainProb * 0.7 + heatPen * 1.2 + coldPen * 1.2 + (w.pm > 35 ? 12 : 0) + w.snow * 4 + 15), basis: '외출 억제 역산' },
    { id: 'dehumid', cat: '생활·가사', name: '제습지수', verify: 'partial',
      score: clamp((w.humid - 50) * 1.8 + w.rainProb * 0.3), basis: '습도·강수 — 선매수형' },
    { id: 'laundry', cat: '생활·가사', name: '빨래지수', verify: 'model',
      score: clamp(100 - w.humid * 0.6 - w.rainProb * 0.4 - w.cloud * 0.2), basis: '습도·강수·건조 속도' },
    { id: 'bedding', cat: '생활·가사', name: '이불빨래지수', verify: 'model',
      score: clamp(100 - w.humid * 0.5 - w.rainProb * 0.5 - w.rainTmrw * 0.4 - w.cloud * 0.25), basis: '오늘+내일 강수 — 이틀 조건' },
    { id: 'carwash', cat: '생활·가사', name: '세차지수', verify: 'model',
      score: clamp(95 - w.rainProb * 0.5 - w.rainTmrw * 0.7 - (w.pm > 35 ? 20 : 0) - w.snow * 6), basis: '내일 강수 최대 가중 — 예보형' },
    { id: 'vent', cat: '생활·가사', name: '환기지수', verify: 'model',
      score: clamp(100 - w.pm * 1.8 - w.rainProb * 0.2 - (w.pollen > 50 ? 15 : 0)), basis: '미세먼지·꽃가루' },
    { id: 'hair', cat: '생활·가사', name: '곱슬지수', verify: 'model',
      score: clamp((w.humid - 40) * 1.6 + w.rainProb * 0.3), basis: '습도·강수' },

    // ── 건강·뷰티 ──
    { id: 'skin', cat: '건강·뷰티', name: '피부보습지수', verify: 'model',
      score: clamp((55 - w.humid) * 2.2 + w.wind * 3 + coldPen), basis: '건조·풍속·한파' },
    { id: 'uvcare', cat: '건강·뷰티', name: '자외선차단지수', verify: 'model',
      score: clamp(w.uv * 10.5 - w.cloud * 0.15), basis: '자외선·운량' },
    { id: 'pollen', cat: '건강·뷰티', name: '꽃가루주의지수', verify: 'model',
      score: clamp(w.pollen * 1.2 + w.wind * 3 - w.rainProb * 0.4), basis: '농도·확산·강수 세정' },
    { id: 'coldcare', cat: '건강·뷰티', name: '일교차주의지수', verify: 'model',
      score: clamp(w.tempDiff * 6 + (w.humid < 45 ? 12 : 0)), basis: '일교차·건조 — 의학적 판단 아님' },
    { id: 'sleep', cat: '건강·뷰티', name: '열대야불면지수', verify: 'model',
      score: clamp((w.nightTemp - 21) * 9 + w.humid * 0.15), basis: '야간 최저기온·습도' },
    { id: 'joint', cat: '건강·뷰티', name: '관절시그널지수', verify: 'model',
      score: clamp(w.humid * 0.5 + w.rainProb * 0.45 + coldPen), basis: '통설 기반 — 의학적 판단 아님' },

    // ── 패션 ──
    { id: 'padding', cat: '패션', name: '패딩지수', verify: 'model',
      score: clamp((8 - w.temp) * 4.5 + w.wind * 3 + w.snow * 3), basis: '기온·체감추위 — 첫 한파 선매수' },
    { id: 'sandal', cat: '패션', name: '샌들지수', verify: 'model',
      score: clamp((w.temp - 18) * 5 - w.rainProb * 0.5), basis: '기온·강수' },
    { id: 'rainboots', cat: '패션', name: '레인부츠지수', verify: 'partial',
      score: clamp(w.rainProb * 0.6 + w.rainTmrw * 0.5 + w.rainMm * 1.5), basis: '오늘+내일 강수 — 선매수형' },
    { id: 'sunglass', cat: '패션', name: '선글라스지수', verify: 'model',
      score: clamp(w.uv * 9 - w.cloud * 0.4), basis: '자외선·운량' },

    // ── 교통·외출 ──
    { id: 'commute', cat: '교통·외출', name: '출근대란지수', verify: 'model',
      score: clamp(w.rainProb * 0.5 + w.rainMm * 1.5 + w.snow * 9 + w.wind * 2), basis: '높을수록 험난 — 주의형' },
    { id: 'kickboard', cat: '교통·외출', name: '킥보드지수', verify: 'model',
      score: clamp(comfort(w.temp, 20, 40) - w.rainProb * 1.1 - w.wind * 4 - w.snow * 10), basis: '노면·풍속·기온' },
    { id: 'taxi', cat: '교통·외출', name: '택시대란지수', verify: 'model',
      score: clamp(w.rainProb * 0.75 + w.snow * 8 + coldPen + heatPen * 0.5), basis: '높을수록 잡기 어려움' },

    // ── 문화·데이트 ──
    { id: 'nightview', cat: '문화·데이트', name: '야경데이트지수', verify: 'model',
      score: clamp(85 - w.cloud * 0.45 - (w.pm > 25 ? 18 : 0) - Math.abs(w.nightTemp - 20) * 2.5 - w.rainProb * 0.3), basis: '운량·시정·야간기온' },
    { id: 'cinema', cat: '문화·데이트', name: '영화관지수', verify: 'model',
      score: clamp(38 + w.rainProb * 0.45 + heatPen * 1.4 + coldPen * 1.4 + w.snow * 3), basis: '악천후 가산 — 실내 역방향' },
    { id: 'themepark', cat: '문화·데이트', name: '놀이공원지수', verify: 'model',
      score: clamp(comfort(w.temp, 21, 42) - w.rainProb * 1.0 - heatPen * 1.3 - (w.uv > 8 ? 10 : 0)), basis: '강수·폭염 양쪽 취약' },

    // ── 반려동물 ──
    { id: 'dogwalk', cat: '반려동물', name: '멍멍산책지수', verify: 'model',
      score: clamp(comfort(w.temp, 17, 36) - w.rainProb * 0.8 - heatPen * 2.5 - (w.pm > 30 ? 15 : 0) - w.snow * 4), basis: '지열 화상 — 폭염 최대 감점' },

    // ── 상권·혼잡 ──
    { id: 'market', cat: '상권·혼잡', name: '전통시장혼잡지수', verify: 'partial',
      score: clamp(comfort(w.temp, 20, 44) * 0.9 - w.rainProb * 0.9 - heatPen * 2.0 - coldPen * 1.5 - w.snow * 5 + 20), basis: '노출형 — 악천후 최대 감점' },
    { id: 'mall', cat: '상권·혼잡', name: '쇼핑몰혼잡지수', verify: 'partial',
      score: clamp(45 + w.rainProb * 0.35 + heatPen * 1.6 + coldPen * 1.6 + w.snow * 2 + (w.pm > 35 ? 10 : 0)), basis: '실내 역방향 — 몰캉스' },
    { id: 'dept', cat: '상권·혼잡', name: '백화점혼잡지수', verify: 'model',
      score: clamp(48 + w.rainProb * 0.25 + heatPen * 1.3 + coldPen * 1.3 + (w.pm > 35 ? 8 : 0)), basis: '실내 — 보정계수 완화' },
    { id: 'mart', cat: '상권·혼잡', name: '대형마트지수', verify: 'model',
      score: clamp(55 + w.rainTmrw * 0.25 + (w.rainMm > 30 ? 15 : 0) + coldPen * 0.5 + w.snow * 3), basis: '악천후 예보 선수요 — 예보형' },
    { id: 'outlet', cat: '상권·혼잡', name: '야외아울렛지수', verify: 'model',
      score: clamp(comfort(w.temp, 20, 42) - w.rainProb * 0.7 - heatPen * 1.2 - coldPen * 1.0 - w.wind * 2), basis: '노출형 — 차량 방문 완화' },
    { id: 'street', cat: '상권·혼잡', name: '번화가유동지수', verify: 'model',
      score: clamp(comfort(w.temp, 21, 42) - w.rainProb * 0.85 - heatPen * 1.7 - coldPen * 1.4 - (w.pm > 35 ? 15 : 0) - w.snow * 4 + 10), basis: '보행 쾌적도 — OOH 단가 연동' },
    { id: 'cvs', cat: '상권·혼잡', name: '편의점내점지수', verify: 'partial',
      score: clamp(60 + (w.temp - 15) * 1.2 - w.rainProb * 0.5 - heatPen * 0.5), basis: '여름 성수·우천 내점 감소' },
  ];
}
