import { useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, CartesianGrid, ReferenceLine, Cell,
} from "recharts";
import {
  CloudRain, Beer, IceCream, Snowflake, CupSoda, Coffee, Utensils, Soup, Cookie,
  UtensilsCrossed, Wine, ChefHat, Trophy, Flag, Monitor, Fish, Mountain, Tent,
  Footprints, Bike, Trees, Star, Waves, MountainSnow, Droplets, Umbrella, Package,
  Droplet, Shirt, Home, SprayCan, Wind, Scissors, Sparkles, Sun, Flower2,
  Thermometer, Moon, Activity, Layers, SunMedium, CloudDrizzle, Glasses,
  TrainFront, Gauge, Car, Building2, Clapperboard, Ticket, Dog, Store,
  ShoppingBag, Gem, ShoppingCart, Tag, MapPin, Box,
  LayoutGrid, BarChart3, Bell, ChevronDown,
} from "lucide-react";

// ─────────────────────────────────────────────
// 오늘지수 — 정식 서비스 디자인 v0.5 "관측 일지(Field Log)"
// 디자인 토큰: 한랭 기상지 페이퍼 / 잉크 네이비 / 계기 모노 숫자
// 시그니처: 전 지수 카드의 5단 눈금 게이지(관측 기기 눈금 언어)
// 모바일 우선 반응형 — 하단 탭 내비(모바일) / 상단 탭(데스크톱)
// ─────────────────────────────────────────────

const T = {
  paper: "#F4F7F9", surface: "#FFFFFF", ink: "#0F1B2D", slate: "#5B6B7F",
  hairline: "#E3E9EF", rain: "#1D5BD6", heat: "#D6452B", green: "#15705B", amber: "#B26A00",
  mono: "'IBM Plex Mono','SFMono-Regular',ui-monospace,Consolas,monospace",
  sans: "'Pretendard','Apple SD Gothic Neo','Noto Sans KR',system-ui,sans-serif",
};

const REGIONS = {
  "서울 역삼동":        { rainProb: 85, rainTmrw: 60, rainMm: 12, temp: 22, humid: 88, pm: 18, wind: 3.2, cloud: 90, uv: 3, tempDiff: 6,  nightTemp: 19, pollen: 35, snow: 0 },
  "서울 성수동":        { rainProb: 70, rainTmrw: 30, rainMm: 6,  temp: 23, humid: 80, pm: 22, wind: 2.8, cloud: 75, uv: 4, tempDiff: 7,  nightTemp: 19, pollen: 40, snow: 0 },
  "부산 해운대":        { rainProb: 20, rainTmrw: 10, rainMm: 0,  temp: 27, humid: 65, pm: 30, wind: 6.5, cloud: 35, uv: 8, tempDiff: 5,  nightTemp: 23, pollen: 25, snow: 0 },
  "대구 동성로(폭염)":  { rainProb: 5,  rainTmrw: 5,  rainMm: 0,  temp: 33, humid: 45, pm: 38, wind: 1.9, cloud: 10, uv: 9, tempDiff: 12, nightTemp: 27, pollen: 20, snow: 0 },
  "강원 평창":          { rainProb: 30, rainTmrw: 20, rainMm: 1,  temp: 18, humid: 60, pm: 8,  wind: 4.0, cloud: 40, uv: 6, tempDiff: 14, nightTemp: 11, pollen: 60, snow: 0 },
  "(시나리오) 한파·강설": { rainProb: 60, rainTmrw: 40, rainMm: 0, temp: -3, humid: 55, pm: 45, wind: 5.2, cloud: 85, uv: 1, tempDiff: 6,  nightTemp: -9, pollen: 0, snow: 7 },
};

const GRADE = (s) =>
  s >= 85 ? { label: "폭발", color: T.heat } :
  s >= 70 ? { label: "좋음", color: T.green } :
  s >= 50 ? { label: "보통", color: T.slate } :
  s >= 30 ? { label: "아쉬움", color: T.slate } :
            { label: "포기", color: T.rain };

const VERIFY = {
  partial: { label: "부분 검증", bg: "#FFF4E2", fg: T.amber },
  model:   { label: "모델 추정", bg: "#EDF1F5", fg: T.slate },
};

const CATS = ["전체", "먹거리", "레저·스포츠", "생활·가사", "건강·뷰티", "패션", "교통·외출", "문화·데이트", "반려동물", "상권·혼잡"];

function clamp(v) { return Math.max(2, Math.min(98, Math.round(v))); }
const comfort = (t, opt, width) => Math.max(0, 100 - Math.abs(t - opt) * (100 / width));

function computeIndices(w) {
  const heatPen = w.temp > 31 ? (w.temp - 31) * 6 : 0;
  const coldPen = w.temp < 0 ? Math.abs(w.temp) * 4 : 0;
  const heavyRain = w.rainMm > 30 ? 25 : 0;
  return [
    { id: "pajeon", cat: "먹거리", name: "파전지수", Icon: CloudRain, verify: "partial",
      score: clamp(w.rainProb * 0.9 + w.rainMm * 2 - heavyRain), basis: "강수확률·강수량" },
    { id: "chimaek", cat: "먹거리", name: "치맥지수", Icon: Beer, verify: "model",
      score: clamp(comfort(w.temp, 24, 40) - w.rainProb * 0.45 - (w.pm > 35 ? 15 : 0) - w.wind), basis: "기온 24°C 최적·강수·미세먼지" },
    { id: "icecream", cat: "먹거리", name: "아이스크림지수", Icon: IceCream, verify: "model",
      score: clamp((w.temp - 12) * 4.5 - w.rainProb * 0.5 - heatPen * 0.8), basis: "기온·강수 — 폭염 임계 보정" },
    { id: "bingsu", cat: "먹거리", name: "빙수지수", Icon: Snowflake, verify: "model",
      score: clamp((w.temp - 16) * 4.8 + w.humid * 0.2 - heatPen * 0.5), basis: "기온·습도 — 실내 완화" },
    { id: "iceam", cat: "먹거리", name: "아아지수", Icon: CupSoda, verify: "model",
      score: clamp((w.temp - 8) * 4.2 - heatPen * 0.3), basis: "기온 교차점" },
    { id: "hotam", cat: "먹거리", name: "뜨아지수", Icon: Coffee, verify: "model",
      score: clamp((26 - w.temp) * 4.2 + w.rainProb * 0.25 + w.cloud * 0.1), basis: "기온·강수·운량" },
    { id: "naengmyeon", cat: "먹거리", name: "냉면지수", Icon: Utensils, verify: "model",
      score: clamp((w.temp - 14) * 4.0 + w.humid * 0.15 - w.rainProb * 0.2), basis: "기온·습도" },
    { id: "gukbap", cat: "먹거리", name: "국밥지수", Icon: Soup, verify: "model",
      score: clamp((22 - w.temp) * 3.5 + w.rainProb * 0.2 + w.wind * 2 + w.snow * 3), basis: "기온·체감추위·적설" },
    { id: "bungeo", cat: "먹거리", name: "붕어빵지수", Icon: Cookie, verify: "model",
      score: clamp((12 - w.temp) * 4.5 + w.snow * 4 + w.cloud * 0.1), basis: "기온·적설 — 계절 한정" },
    { id: "ramen", cat: "먹거리", name: "라면지수", Icon: UtensilsCrossed, verify: "model",
      score: clamp(45 + w.rainProb * 0.3 + (18 - w.temp) * 1.5 + w.cloud * 0.15), basis: "강수·저온·운량" },
    { id: "homesul", cat: "먹거리", name: "홈술지수", Icon: Wine, verify: "model",
      score: clamp(40 + w.rainProb * 0.45 + w.cloud * 0.2 + heatPen * 0.5 + coldPen * 0.5), basis: "외출 억제 역산" },
    { id: "boyang", cat: "먹거리", name: "보양식지수", Icon: ChefHat, verify: "model",
      score: clamp((w.temp - 18) * 4 - heatPen * 2.2), basis: "기온 — 폭염 임계 강감점" },

    { id: "baseball", cat: "레저·스포츠", name: "야구관람지수", Icon: Trophy, verify: "model",
      score: clamp(comfort(w.temp, 23, 44) - w.rainProb * 1.1 - (w.pm > 35 ? 12 : 0) - heatPen), basis: "우천취소 리스크 최대 가중" },
    { id: "golf", cat: "레저·스포츠", name: "골프지수", Icon: Flag, verify: "model",
      score: clamp(comfort(w.temp, 21, 40) - w.rainProb * 0.9 - w.wind * 5 - heatPen - coldPen), basis: "강수·풍속·기온" },
    { id: "screengolf", cat: "레저·스포츠", name: "스크린골프지수", Icon: Monitor, verify: "model",
      score: clamp(35 + w.rainProb * 0.5 + heatPen * 1.5 + coldPen * 1.5 + w.wind * 2), basis: "악천후 가산 — 골프의 역방향" },
    { id: "fishing", cat: "레저·스포츠", name: "낚시지수", Icon: Fish, verify: "model",
      score: clamp(60 + w.cloud * 0.25 - w.wind * 6 - heavyRain - Math.abs(w.temp - 19) * 1.5), basis: "풍속 안전·흐림 가산" },
    { id: "hiking", cat: "레저·스포츠", name: "등산지수", Icon: Mountain, verify: "model",
      score: clamp(comfort(w.temp, 16, 36) - w.rainProb * 1.0 - (w.pm > 35 ? 15 : 0) - (w.uv > 7 ? 10 : 0) - w.snow * 5), basis: "기온·강수·빙판·자외선" },
    { id: "camping", cat: "레저·스포츠", name: "캠핑지수", Icon: Tent, verify: "model",
      score: clamp(comfort(w.temp, 20, 40) - w.rainProb * 1.0 - w.wind * 4 - heavyRain - coldPen), basis: "강수·풍속 — 예보형" },
    { id: "running", cat: "레저·스포츠", name: "러닝지수", Icon: Footprints, verify: "model",
      score: clamp(comfort(w.temp, 14, 36) - w.rainProb * 0.6 - (w.pm > 25 ? 20 : 0) - heatPen * 1.2), basis: "저온 최적·미세먼지 가중" },
    { id: "cycling", cat: "레저·스포츠", name: "자전거지수", Icon: Bike, verify: "model",
      score: clamp(comfort(w.temp, 19, 40) - w.rainProb * 0.9 - w.wind * 4 - (w.pm > 30 ? 15 : 0) - w.snow * 8), basis: "풍속·강수·적설" },
    { id: "picnic", cat: "레저·스포츠", name: "한강피크닉지수", Icon: Trees, verify: "model",
      score: clamp(comfort(w.temp, 22, 40) - w.rainProb * 0.8 - (w.pm > 35 ? 20 : 0) - w.wind * 2), basis: "기온·강수·미세먼지" },
    { id: "stargaze", cat: "레저·스포츠", name: "별보기지수", Icon: Star, verify: "model",
      score: clamp(95 - w.cloud * 0.7 - (w.pm > 20 ? 15 : 0) - w.humid * 0.2), basis: "운량 최대 가중·시정" },
    { id: "surf", cat: "레저·스포츠", name: "서핑지수", Icon: Waves, verify: "model",
      score: clamp(20 + w.wind * 8 + (w.temp - 15) * 1.5 - (w.wind > 9 ? 30 : 0) - heavyRain), basis: "바람이 자원 — 폭풍 임계" },
    { id: "ski", cat: "레저·스포츠", name: "스키지수", Icon: MountainSnow, verify: "model",
      score: clamp(w.snow * 9 + (5 - w.temp) * 2.5 - w.wind * 2), basis: "적설·기온 — 계절 한정" },
    { id: "waterplay", cat: "레저·스포츠", name: "물놀이지수", Icon: Droplets, verify: "model",
      score: clamp((w.temp - 22) * 5.5 - w.rainProb * 0.7 + w.uv * 1.5), basis: "폭염일수록 가산" },

    { id: "umbrella", cat: "생활·가사", name: "우산지수", Icon: Umbrella, verify: "partial",
      score: clamp(w.rainProb * 1.05), basis: "강수확률" },
    { id: "delivery", cat: "생활·가사", name: "배달지수", Icon: Package, verify: "partial",
      score: clamp(w.rainProb * 0.7 + heatPen * 1.2 + coldPen * 1.2 + (w.pm > 35 ? 12 : 0) + w.snow * 4 + 15), basis: "외출 억제 역산" },
    { id: "dehumid", cat: "생활·가사", name: "제습지수", Icon: Droplet, verify: "partial",
      score: clamp((w.humid - 50) * 1.8 + w.rainProb * 0.3), basis: "습도·강수 — 선매수형" },
    { id: "laundry", cat: "생활·가사", name: "빨래지수", Icon: Shirt, verify: "model",
      score: clamp(100 - w.humid * 0.6 - w.rainProb * 0.4 - w.cloud * 0.2), basis: "습도·강수·건조 속도" },
    { id: "bedding", cat: "생활·가사", name: "이불빨래지수", Icon: Home, verify: "model",
      score: clamp(100 - w.humid * 0.5 - w.rainProb * 0.5 - w.rainTmrw * 0.4 - w.cloud * 0.25), basis: "오늘+내일 강수 — 이틀 조건" },
    { id: "carwash", cat: "생활·가사", name: "세차지수", Icon: SprayCan, verify: "model",
      score: clamp(95 - w.rainProb * 0.5 - w.rainTmrw * 0.7 - (w.pm > 35 ? 20 : 0) - w.snow * 6), basis: "내일 강수 최대 가중 — 예보형" },
    { id: "vent", cat: "생활·가사", name: "환기지수", Icon: Wind, verify: "model",
      score: clamp(100 - w.pm * 1.8 - w.rainProb * 0.2 - (w.pollen > 50 ? 15 : 0)), basis: "미세먼지·꽃가루" },
    { id: "hair", cat: "생활·가사", name: "곱슬지수", Icon: Scissors, verify: "model",
      score: clamp((w.humid - 40) * 1.6 + w.rainProb * 0.3), basis: "습도·강수" },

    { id: "skin", cat: "건강·뷰티", name: "피부보습지수", Icon: Sparkles, verify: "model",
      score: clamp((55 - w.humid) * 2.2 + w.wind * 3 + coldPen), basis: "건조·풍속·한파" },
    { id: "uvcare", cat: "건강·뷰티", name: "자외선차단지수", Icon: Sun, verify: "model",
      score: clamp(w.uv * 10.5 - w.cloud * 0.15), basis: "자외선·운량" },
    { id: "pollen", cat: "건강·뷰티", name: "꽃가루주의지수", Icon: Flower2, verify: "model",
      score: clamp(w.pollen * 1.2 + w.wind * 3 - w.rainProb * 0.4), basis: "농도·확산·강수 세정" },
    { id: "coldcare", cat: "건강·뷰티", name: "일교차주의지수", Icon: Thermometer, verify: "model",
      score: clamp(w.tempDiff * 6 + (w.humid < 45 ? 12 : 0)), basis: "일교차·건조 — 의학적 판단 아님" },
    { id: "sleep", cat: "건강·뷰티", name: "열대야불면지수", Icon: Moon, verify: "model",
      score: clamp((w.nightTemp - 21) * 9 + w.humid * 0.15), basis: "야간 최저기온·습도" },
    { id: "joint", cat: "건강·뷰티", name: "관절시그널지수", Icon: Activity, verify: "model",
      score: clamp(w.humid * 0.5 + w.rainProb * 0.45 + coldPen), basis: "통설 기반 — 의학적 판단 아님" },

    { id: "padding", cat: "패션", name: "패딩지수", Icon: Layers, verify: "model",
      score: clamp((8 - w.temp) * 4.5 + w.wind * 3 + w.snow * 3), basis: "기온·체감추위 — 첫 한파 선매수" },
    { id: "sandal", cat: "패션", name: "샌들지수", Icon: SunMedium, verify: "model",
      score: clamp((w.temp - 18) * 5 - w.rainProb * 0.5), basis: "기온·강수" },
    { id: "rainboots", cat: "패션", name: "레인부츠지수", Icon: CloudDrizzle, verify: "partial",
      score: clamp(w.rainProb * 0.6 + w.rainTmrw * 0.5 + w.rainMm * 1.5), basis: "오늘+내일 강수 — 선매수형" },
    { id: "sunglass", cat: "패션", name: "선글라스지수", Icon: Glasses, verify: "model",
      score: clamp(w.uv * 9 - w.cloud * 0.4), basis: "자외선·운량" },

    { id: "commute", cat: "교통·외출", name: "출근대란지수", Icon: TrainFront, verify: "model",
      score: clamp(w.rainProb * 0.5 + w.rainMm * 1.5 + w.snow * 9 + w.wind * 2), basis: "높을수록 험난 — 주의형" },
    { id: "kickboard", cat: "교통·외출", name: "킥보드지수", Icon: Gauge, verify: "model",
      score: clamp(comfort(w.temp, 20, 40) - w.rainProb * 1.1 - w.wind * 4 - w.snow * 10), basis: "노면·풍속·기온" },
    { id: "taxi", cat: "교통·외출", name: "택시대란지수", Icon: Car, verify: "model",
      score: clamp(w.rainProb * 0.75 + w.snow * 8 + coldPen + heatPen * 0.5), basis: "높을수록 잡기 어려움" },

    { id: "nightview", cat: "문화·데이트", name: "야경데이트지수", Icon: Building2, verify: "model",
      score: clamp(85 - w.cloud * 0.45 - (w.pm > 25 ? 18 : 0) - Math.abs(w.nightTemp - 20) * 2.5 - w.rainProb * 0.3), basis: "운량·시정·야간기온" },
    { id: "cinema", cat: "문화·데이트", name: "영화관지수", Icon: Clapperboard, verify: "model",
      score: clamp(38 + w.rainProb * 0.45 + heatPen * 1.4 + coldPen * 1.4 + w.snow * 3), basis: "악천후 가산 — 실내 역방향" },
    { id: "themepark", cat: "문화·데이트", name: "놀이공원지수", Icon: Ticket, verify: "model",
      score: clamp(comfort(w.temp, 21, 42) - w.rainProb * 1.0 - heatPen * 1.3 - (w.uv > 8 ? 10 : 0)), basis: "강수·폭염 양쪽 취약" },

    { id: "dogwalk", cat: "반려동물", name: "멍멍산책지수", Icon: Dog, verify: "model",
      score: clamp(comfort(w.temp, 17, 36) - w.rainProb * 0.8 - heatPen * 2.5 - (w.pm > 30 ? 15 : 0) - w.snow * 4), basis: "지열 화상 — 폭염 최대 감점" },

    { id: "market", cat: "상권·혼잡", name: "전통시장혼잡지수", Icon: Store, verify: "partial",
      score: clamp(comfort(w.temp, 20, 44) * 0.9 - w.rainProb * 0.9 - heatPen * 2.0 - coldPen * 1.5 - w.snow * 5 + 20), basis: "노출형 — 악천후 최대 감점" },
    { id: "mall", cat: "상권·혼잡", name: "쇼핑몰혼잡지수", Icon: ShoppingBag, verify: "partial",
      score: clamp(45 + w.rainProb * 0.35 + heatPen * 1.6 + coldPen * 1.6 + w.snow * 2 + (w.pm > 35 ? 10 : 0)), basis: "실내 역방향 — 몰캉스" },
    { id: "dept", cat: "상권·혼잡", name: "백화점혼잡지수", Icon: Gem, verify: "model",
      score: clamp(48 + w.rainProb * 0.25 + heatPen * 1.3 + coldPen * 1.3 + (w.pm > 35 ? 8 : 0)), basis: "실내 — 보정계수 완화" },
    { id: "mart", cat: "상권·혼잡", name: "대형마트지수", Icon: ShoppingCart, verify: "model",
      score: clamp(55 + w.rainTmrw * 0.25 + (w.rainMm > 30 ? 15 : 0) + coldPen * 0.5 + w.snow * 3), basis: "악천후 예보 선수요 — 예보형" },
    { id: "outlet", cat: "상권·혼잡", name: "야외아울렛지수", Icon: Tag, verify: "model",
      score: clamp(comfort(w.temp, 20, 42) - w.rainProb * 0.7 - heatPen * 1.2 - coldPen * 1.0 - w.wind * 2), basis: "노출형 — 차량 방문 완화" },
    { id: "street", cat: "상권·혼잡", name: "번화가유동지수", Icon: MapPin, verify: "model",
      score: clamp(comfort(w.temp, 21, 42) - w.rainProb * 0.85 - heatPen * 1.7 - coldPen * 1.4 - (w.pm > 35 ? 15 : 0) - w.snow * 4 + 10), basis: "보행 쾌적도 — OOH 단가 연동" },
    { id: "cvs", cat: "상권·혼잡", name: "편의점내점지수", Icon: Box, verify: "partial",
      score: clamp(60 + (w.temp - 15) * 1.2 - w.rainProb * 0.5 - heatPen * 0.5), basis: "여름 성수·우천 내점 감소" },
  ];
}

const RAIN_UPLIFT = [
  { name: "식용유(배달)", v: 452 }, { name: "채소(배달)", v: 347 }, { name: "부침가루(배달)", v: 339 },
  { name: "우산(배달)", v: 309 }, { name: "제습기", v: 238 }, { name: "우산(매장)", v: 161 },
];
const HEAT_CURVE = Array.from({ length: 13 }, (_, i) => {
  const t = 14 + i * 2;
  const p = t > 31 ? (t - 31) * 14 : 0;
  return { temp: t, demand: Math.max(5, Math.min(100, (t - 10) * 6 - p)) };
});

// ── 시그니처: 5단 눈금 게이지 ──
function TickScale({ score, color }) {
  const ticks = [0, 25, 50, 75, 100];
  return (
    <svg viewBox="0 0 100 10" className="w-full h-2.5" preserveAspectRatio="none">
      <line x1="0" y1="7" x2="100" y2="7" stroke={T.hairline} strokeWidth="2.4" />
      <line x1="0" y1="7" x2={score} y2="7" stroke={color} strokeWidth="2.4" />
      {ticks.map((t) => (
        <line key={t} x1={t === 0 ? 0.6 : t === 100 ? 99.4 : t} y1="3.2" x2={t === 0 ? 0.6 : t === 100 ? 99.4 : t} y2="10"
          stroke={T.slate} strokeWidth="0.7" opacity="0.55" />
      ))}
      <path d={`M ${Math.max(1.5, Math.min(98.5, score))} 0 l 2.1 3.4 h -4.2 z`} fill={color} />
    </svg>
  );
}

function Dial({ score, color }) {
  const r = 52, c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 130 130" className="w-32 h-32 sm:w-36 sm:h-36 shrink-0">
      {Array.from({ length: 40 }, (_, i) => {
        const a = (i / 40) * Math.PI * 2 - Math.PI / 2;
        const x1 = 65 + Math.cos(a) * 62, y1 = 65 + Math.sin(a) * 62;
        const x2 = 65 + Math.cos(a) * (i % 10 === 0 ? 57 : 59.5), y2 = 65 + Math.sin(a) * (i % 10 === 0 ? 57 : 59.5);
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={T.slate} strokeWidth="0.8" opacity="0.4" />;
      })}
      <circle cx="65" cy="65" r={r} fill="none" stroke={T.hairline} strokeWidth="7" />
      <circle cx="65" cy="65" r={r} fill="none" stroke={color} strokeWidth="7"
        strokeDasharray={`${c * score / 100} ${c}`} strokeLinecap="round" transform="rotate(-90 65 65)" />
      <text x="65" y="63" textAnchor="middle" fill={T.ink} style={{ fontFamily: T.mono, fontSize: 31, fontWeight: 700 }}>{score}</text>
      <text x="65" y="83" textAnchor="middle" fill={T.slate} style={{ fontFamily: T.mono, fontSize: 9, letterSpacing: 1 }}>INDEX / 100</text>
    </svg>
  );
}

function Eyebrow({ children }) {
  return <div style={{ fontFamily: T.mono, color: T.slate, letterSpacing: 0.6 }} className="text-[10px] mb-1">{children}</div>;
}

const TRIGGER_ACTIONS = {
  delivery: "배달 카테고리 광고 슬롯 발동 대기", pajeon: "막걸리·부침 식재 프로모션 추천",
  umbrella: "편의점 우산·퀵커머스 노출 추천", dehumid: "제습 가전 선매수 캠페인",
  golf: "골프장 잔여 타임·골프웨어 매칭", screengolf: "스크린골프 대체수요 캠페인",
  baseball: "구장 인근 상권 프로모션 매칭", fishing: "낚시용품·선상 예약 매칭",
  hiking: "아웃도어 의류 캠페인", carwash: "세차 예약 캠페인", cinema: "실내 콘텐츠 악천후 캠페인",
  padding: "겨울 의류 첫 한파 선매수", ski: "스키장 시즌권·장비 캠페인", sleep: "냉방·수면용품 열대야 캠페인",
  skin: "보습 스킨케어 건조 캠페인", taxi: "모빌리티 수요예측 알림", rainboots: "레인부츠 선매수 캠페인",
  homesul: "홈술·안주 커머스 캠페인", waterplay: "워터파크·물놀이용품 캠페인",
  mall: "쇼핑몰 팝업·실내 광고 단가 상향 알림", market: "시장 인력·재고 축소 권고",
  mart: "발주·물류 선제 증량 알림", street: "OOH·DOOH 광고 단가 시그널", cvs: "발주 보정 + 배달 전환 페어",
};

export default function App() {
  const [region, setRegion] = useState("서울 역삼동");
  const [tab, setTab] = useState("today");
  const [cat, setCat] = useState("전체");
  const w = REGIONS[region];
  const all = computeIndices(w).sort((a, b) => b.score - a.score);
  const indices = cat === "전체" ? all : all.filter((i) => i.cat === cat);
  const top = all[0];
  const tg = GRADE(top.score);
  const triggers = all.filter((i) => i.score >= 80).map((i) => ({
    ...i, action: TRIGGER_ACTIONS[i.id] || "관련 제휴 인벤토리 매칭",
  }));
  const TABS = [["today", "지수", LayoutGrid], ["analysis", "분석", BarChart3], ["trigger", "트리거", Bell]];

  const chips = [
    ["강수", `${w.rainProb}%`], ["내일", `${w.rainTmrw}%`], ["기온", `${w.temp}°`], ["야간", `${w.nightTemp}°`],
    ["습도", `${w.humid}%`], ["풍속", `${w.wind}㎧`], ["운량", `${w.cloud}%`], ["PM2.5", w.pm],
    ["UV", w.uv], ["일교차", `${w.tempDiff}°`], ["적설", `${w.snow}㎝`],
  ];

  return (
    <div style={{ background: T.paper, color: T.ink, fontFamily: T.sans }} className="min-h-screen">
      {/* 헤더 */}
      <header className="sticky top-0 z-20" style={{ background: "rgba(244,247,249,0.92)", backdropFilter: "blur(8px)", borderBottom: `1px solid ${T.hairline}` }}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center gap-3">
          <div className="flex items-baseline gap-2 min-w-0">
            <span className="text-lg font-extrabold tracking-tight">오늘지수</span>
            <span style={{ fontFamily: T.mono, color: T.slate }} className="hidden sm:inline text-[10px] tracking-wide">FIELD LOG · 57 INDICES</span>
          </div>
          <div className="ml-auto relative">
            <select value={region} onChange={(e) => setRegion(e.target.value)} aria-label="지역 선택"
              style={{ border: `1px solid ${T.hairline}`, fontFamily: T.mono, background: T.surface }}
              className="appearance-none text-xs pl-3 pr-7 py-2 rounded-md">
              {Object.keys(REGIONS).map((r) => <option key={r}>{r}</option>)}
            </select>
            <ChevronDown size={13} className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" color={T.slate} />
          </div>
          {/* 데스크톱 탭 */}
          <nav className="hidden sm:flex gap-1 ml-2">
            {TABS.map(([k, l]) => (
              <button key={k} onClick={() => setTab(k)}
                style={{
                  fontFamily: T.mono,
                  background: tab === k ? T.ink : "transparent",
                  color: tab === k ? "#fff" : T.slate,
                }}
                className="text-xs px-3 py-2 rounded-md">{l}</button>
            ))}
          </nav>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-4 pb-24 sm:pb-10">
        {tab === "today" && (
          <>
            {/* 히어로 */}
            <section style={{ background: T.surface, border: `1px solid ${T.hairline}` }} className="rounded-xl p-4 sm:p-6 mb-4">
              <div className="flex items-center gap-4 sm:gap-6">
                <Dial score={top.score} color={tg.color} />
                <div className="min-w-0">
                  <Eyebrow>{region} · 오늘의 최고 지수</Eyebrow>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-2xl sm:text-3xl font-extrabold tracking-tight">{top.name}</span>
                    <span style={{ color: tg.color, border: `1px solid ${tg.color}`, fontFamily: T.mono }}
                      className="text-[11px] font-bold px-2 py-0.5 rounded-full">{tg.label}</span>
                  </div>
                  <p style={{ color: T.slate }} className="text-xs sm:text-sm mt-1.5 leading-relaxed">{top.basis}</p>
                </div>
              </div>
              {/* 관측 칩 — 가로 스크롤 */}
              <div className="flex gap-1.5 mt-4 overflow-x-auto pb-1 -mx-1 px-1" style={{ scrollbarWidth: "none" }}>
                {chips.map(([k, v]) => (
                  <div key={k} style={{ border: `1px solid ${T.hairline}`, fontFamily: T.mono }}
                    className="shrink-0 text-[10px] px-2.5 py-1.5 rounded-md bg-white">
                    <span style={{ color: T.slate }}>{k} </span><span className="font-bold">{v}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* 카테고리 칩 — 가로 스크롤 */}
            <div className="flex gap-1.5 mb-3 overflow-x-auto pb-1 -mx-1 px-1" style={{ scrollbarWidth: "none" }}>
              {CATS.map((c) => (
                <button key={c} onClick={() => setCat(c)}
                  style={{
                    fontFamily: T.mono,
                    background: cat === c ? T.ink : T.surface,
                    color: cat === c ? "#fff" : T.slate,
                    border: `1px solid ${cat === c ? T.ink : T.hairline}`,
                  }}
                  className="shrink-0 text-[11px] px-3 py-1.5 rounded-full">{c}</button>
              ))}
            </div>

            {/* 지수 리스트 — 모바일 1열 / 태블릿 2열 / 데스크톱 3열 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {indices.map((ix) => {
                const g = GRADE(ix.score);
                const v = VERIFY[ix.verify];
                return (
                  <div key={ix.id} style={{ background: T.surface, border: `1px solid ${T.hairline}` }}
                    className="rounded-xl p-3.5">
                    <div className="flex items-center gap-3">
                      <div style={{ background: T.paper, border: `1px solid ${T.hairline}` }}
                        className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0">
                        <ix.Icon size={17} color={T.ink} strokeWidth={1.75} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[13px] font-bold truncate">{ix.name}</span>
                          <span style={{ background: v.bg, color: v.fg, fontFamily: T.mono }}
                            className="text-[9px] px-1.5 py-px rounded-sm shrink-0">{v.label}</span>
                        </div>
                        <div style={{ color: T.slate }} className="text-[11px] truncate">{ix.basis}</div>
                      </div>
                      <div className="text-right shrink-0">
                        <span style={{ fontFamily: T.mono, color: g.color, fontVariantNumeric: "tabular-nums" }}
                          className="text-2xl font-bold leading-none">{ix.score}</span>
                        <div style={{ color: g.color, fontFamily: T.mono }} className="text-[10px] font-bold">{g.label}</div>
                      </div>
                    </div>
                    <div className="mt-2.5"><TickScale score={ix.score} color={g.color} /></div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {tab === "analysis" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            <section style={{ background: T.surface, border: `1px solid ${T.hairline}` }} className="rounded-xl p-4 sm:p-5">
              <Eyebrow>EVIDENCE · A2</Eyebrow>
              <h3 className="text-sm font-bold mb-1">장마·강수 시 매출 상승 품목</h3>
              <p style={{ color: T.slate }} className="text-[11px] mb-3">유통사 발표·보도 수치(%) — 카드 데이터 검증 전 초기 가설.</p>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={RAIN_UPLIFT} layout="vertical" margin={{ left: 18, right: 8 }}>
                  <XAxis type="number" tick={{ fontSize: 10, fontFamily: T.mono }} stroke={T.slate} />
                  <YAxis type="category" dataKey="name" width={92} tick={{ fontSize: 10 }} stroke={T.slate} />
                  <Tooltip formatter={(v) => [`+${v}%`, "증가율"]} />
                  <Bar dataKey="v" radius={[0, 3, 3, 0]}>
                    {RAIN_UPLIFT.map((d, i) => <Cell key={i} fill={T.rain} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </section>

            <section style={{ background: T.surface, border: `1px solid ${T.hairline}` }} className="rounded-xl p-4 sm:p-5">
              <Eyebrow>MODEL · NONLINEAR</Eyebrow>
              <h3 className="text-sm font-bold mb-1">기온 × 수요 — 역U자 구조</h3>
              <p style={{ color: T.slate }} className="text-[11px] mb-3">폭염 임계(31°C) 초과 시 외출 억제로 수혜 품목도 하락.</p>
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={HEAT_CURVE} margin={{ right: 8 }}>
                  <CartesianGrid stroke={T.hairline} strokeDasharray="3 3" />
                  <XAxis dataKey="temp" unit="°" tick={{ fontSize: 10, fontFamily: T.mono }} stroke={T.slate} />
                  <YAxis tick={{ fontSize: 10, fontFamily: T.mono }} stroke={T.slate} width={28} />
                  <Tooltip formatter={(v) => [v, "수요 지수"]} labelFormatter={(l) => `${l}°C`} />
                  <ReferenceLine x={31} stroke={T.heat} strokeDasharray="4 4" label={{ value: "임계", fontSize: 10, fill: T.heat }} />
                  <Line type="monotone" dataKey="demand" stroke={T.heat} strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </section>

            <section style={{ background: T.surface, border: `1px solid ${T.hairline}` }} className="rounded-xl p-4 sm:p-5 lg:col-span-2">
              <Eyebrow>ARCHITECTURE</Eyebrow>
              <h3 className="text-sm font-bold mb-3">지수 유형 분류 — 57종</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-[12px] leading-relaxed">
                <div style={{ borderLeft: `2px solid ${T.rain}` }} className="pl-3">
                  <div className="font-bold mb-0.5" style={{ color: T.rain }}>실황형 · 당일 발동</div>
                  우산 · 배달 · 파전 · 치맥 · 야구관람 · 택시대란
                </div>
                <div style={{ borderLeft: `2px solid ${T.green}` }} className="pl-3">
                  <div className="font-bold mb-0.5" style={{ color: T.green }}>예보형 · 선매수</div>
                  제습 · 세차 · 이불빨래 · 캠핑 · 레인부츠 · 패딩 · 대형마트
                </div>
                <div style={{ borderLeft: `2px solid ${T.heat}` }} className="pl-3">
                  <div className="font-bold mb-0.5" style={{ color: T.heat }}>역방향 · 대체수요</div>
                  낚시 · 서핑 · 스크린골프 · 영화관 · 홈술 · 쇼핑몰혼잡
                </div>
                <div style={{ borderLeft: `2px solid ${T.slate}` }} className="pl-3">
                  <div className="font-bold mb-0.5" style={{ color: T.slate }}>주의 · 시그널형</div>
                  출근대란 · 일교차 · 관절 · 꽃가루 · 열대야 — 의학적 판단 아님 명시
                </div>
              </div>
            </section>
          </div>
        )}

        {tab === "trigger" && (
          <section style={{ background: T.surface, border: `1px solid ${T.hairline}` }} className="rounded-xl p-4 sm:p-5">
            <Eyebrow>{region}</Eyebrow>
            <h3 className="text-sm font-bold mb-1">트리거 보드</h3>
            <p style={{ color: T.slate }} className="text-[11px] mb-4">지수 80 이상 발동 대기 — 웹훅 전달 후 운영자 승인 시 실행됩니다.</p>
            {triggers.length === 0 ? (
              <div style={{ color: T.slate, fontFamily: T.mono }} className="text-xs py-10 text-center">
                발동 조건을 충족한 지수가 없습니다. 지역을 변경해 확인해 보세요.
              </div>
            ) : (
              <div className="space-y-2">
                {triggers.map((t) => (
                  <div key={t.id} style={{ border: `1px solid ${T.hairline}` }}
                    className="rounded-lg p-3 flex items-center gap-3">
                    <span style={{ fontFamily: T.mono, color: T.heat, fontVariantNumeric: "tabular-nums" }}
                      className="text-lg font-bold w-9 shrink-0">{t.score}</span>
                    <div className="min-w-0 flex-1">
                      <div className="text-[13px] font-bold truncate">{t.name}
                        <span style={{ fontFamily: T.mono, color: T.slate }} className="font-normal text-[10px] ml-1.5">{t.cat}</span>
                      </div>
                      <div style={{ color: T.slate }} className="text-[11px] truncate">{t.action}</div>
                    </div>
                    <span style={{ background: "#FFF4E2", color: T.amber, fontFamily: T.mono }}
                      className="text-[10px] px-2 py-1 rounded-md shrink-0">승인 대기</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        <footer style={{ color: T.slate, fontFamily: T.mono }} className="text-[10px] leading-relaxed mt-6 px-1">
          v0.5 FIELD LOG — 모든 지수는 모델 추정(데모 산식)이며 확률 신호입니다. 건강 지수는 의학적 판단이 아닙니다.
          검증 등급은 실데이터 결합 후 갱신됩니다. © Wellbian Labs / KWeather (안)
        </footer>
      </main>

      {/* 모바일 하단 탭 내비 */}
      <nav className="sm:hidden fixed bottom-0 left-0 right-0 z-20"
        style={{ background: "rgba(255,255,255,0.96)", backdropFilter: "blur(8px)", borderTop: `1px solid ${T.hairline}` }}>
        <div className="grid grid-cols-3 h-16 pb-1">
          {TABS.map(([k, l, I]) => (
            <button key={k} onClick={() => setTab(k)} className="flex flex-col items-center justify-center gap-1">
              <I size={19} color={tab === k ? T.ink : T.slate} strokeWidth={tab === k ? 2.2 : 1.7} />
              <span style={{ fontFamily: T.mono, color: tab === k ? T.ink : T.slate, fontWeight: tab === k ? 700 : 400 }}
                className="text-[10px]">{l}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
