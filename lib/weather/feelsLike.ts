// 체감온도 — 기상청 공식 산식 (순수 함수).
// 여름철(5~9월): 습구온도(Stull, 2011) 기반 기상청 여름 체감온도식
// 겨울철(10~4월, 기온 10°C 이하·풍속 1.3m/s 이상): 풍속 냉각 지수(JAG/TI)
// 그 외 구간은 기온 그대로 사용.

/** Stull(2011) 습구온도 근사식 — T(°C), RH(%) */
function wetBulb(t: number, rh: number): number {
  return (
    t * Math.atan(0.151977 * Math.sqrt(rh + 8.313659)) +
    Math.atan(t + rh) -
    Math.atan(rh - 1.676331) +
    0.00391838 * Math.pow(rh, 1.5) * Math.atan(0.023101 * rh) -
    4.686035
  );
}

/**
 * 기상청 체감온도.
 * @param t 기온(°C) @param rh 습도(%) @param windMs 풍속(m/s) @param month 1~12 (기본: 현재 월)
 */
export function feelsLike(t: number, rh: number, windMs: number, month?: number): number {
  const m = month ?? new Date().getMonth() + 1;
  const summer = m >= 5 && m <= 9;

  if (summer) {
    const tw = wetBulb(t, rh);
    const ft = -0.2442 + 0.55399 * tw + 0.45535 * t - 0.0022 * tw * tw + 0.00278 * tw * t + 3.0;
    return Math.round(ft * 10) / 10;
  }

  // 겨울식 적용 조건: 기온 10°C 이하, 풍속 1.3m/s 이상
  const vKmh = windMs * 3.6;
  if (t <= 10 && vKmh >= 4.8) {
    const v16 = Math.pow(vKmh, 0.16);
    const ft = 13.12 + 0.6215 * t - 11.37 * v16 + 0.3965 * t * v16;
    return Math.round(ft * 10) / 10;
  }
  return Math.round(t * 10) / 10;
}
