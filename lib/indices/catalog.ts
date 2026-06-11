// 지수 메타데이터 — 02-INDEX-CATALOG.md 기준.
// 산식(점수/이름/검증/근거)은 formulas.ts 가 단일 진실원이며,
// 이 파일은 그 위에 결합되는 "메타데이터"(아이콘·유형 분류·B2B 연동·트리거 액션)만 담는다.

import {
  CloudRain, Beer, IceCream, Snowflake, CupSoda, Coffee, Utensils, Soup, Cookie,
  UtensilsCrossed, Wine, ChefHat, Trophy, Flag, Monitor, Fish, Mountain, Tent,
  Footprints, Bike, Trees, Star, Waves, MountainSnow, Droplets, Umbrella, Package,
  Droplet, Shirt, Home, SprayCan, Wind, Scissors, Sparkles, Sun, Flower2,
  Thermometer, Moon, Activity, Layers, SunMedium, CloudDrizzle, Glasses,
  TrainFront, Gauge, Car, Building2, Clapperboard, Ticket, Dog, Store,
  ShoppingBag, Gem, ShoppingCart, Tag, MapPin, Box,
  type LucideIcon,
} from 'lucide-react';

/** 카테고리 칩 순서 (필터) */
export const CATS = [
  '전체', '먹거리', '레저·스포츠', '생활·가사', '건강·뷰티',
  '패션', '교통·외출', '문화·데이트', '반려동물', '상권·혼잡',
] as const;

/** 카테고리별 파스텔 틴트 — 아이콘 칩 배경/전경 (프렌들리 프리미엄 그래픽 언어) */
export const CAT_TINT: Record<string, { bg: string; fg: string }> = {
  '먹거리': { bg: '#FFF1E6', fg: '#F76707' },
  '레저·스포츠': { bg: '#E6FCF5', fg: '#0CA678' },
  '생활·가사': { bg: '#E7F5FF', fg: '#1C7ED6' },
  '건강·뷰티': { bg: '#FFF0F6', fg: '#D6336C' },
  '패션': { bg: '#F3F0FF', fg: '#7048E8' },
  '교통·외출': { bg: '#FFF9DB', fg: '#F08C00' },
  '문화·데이트': { bg: '#EDF2FF', fg: '#4263EB' },
  '반려동물': { bg: '#F4FCE3', fg: '#66A80F' },
  '상권·혼잡': { bg: '#E3FAFC', fg: '#0B7285' },
};

/** 지수 유형 분류 (트리거 타이밍 설계의 골격) */
export type IndexType = 'live' | 'forecast' | 'reverse' | 'signal';

/** id → 지수 아이콘 (prototype-v0.5.jsx import 매핑 준수, 이모지 금지) */
export const INDEX_ICONS: Record<string, LucideIcon> = {
  pajeon: CloudRain, chimaek: Beer, icecream: IceCream, bingsu: Snowflake,
  iceam: CupSoda, hotam: Coffee, naengmyeon: Utensils, gukbap: Soup,
  bungeo: Cookie, ramen: UtensilsCrossed, homesul: Wine, boyang: ChefHat,
  baseball: Trophy, golf: Flag, screengolf: Monitor, fishing: Fish,
  hiking: Mountain, camping: Tent, running: Footprints, cycling: Bike,
  picnic: Trees, stargaze: Star, surf: Waves, ski: MountainSnow, waterplay: Droplets,
  umbrella: Umbrella, delivery: Package, dehumid: Droplet, laundry: Shirt,
  bedding: Home, carwash: SprayCan, vent: Wind, hair: Scissors,
  skin: Sparkles, uvcare: Sun, pollen: Flower2, coldcare: Thermometer,
  sleep: Moon, joint: Activity,
  padding: Layers, sandal: SunMedium, rainboots: CloudDrizzle, sunglass: Glasses,
  commute: TrainFront, kickboard: Gauge, taxi: Car,
  nightview: Building2, cinema: Clapperboard, themepark: Ticket,
  dogwalk: Dog,
  market: Store, mall: ShoppingBag, dept: Gem, mart: ShoppingCart,
  outlet: Tag, street: MapPin, cvs: Box,
};

/**
 * 건강 시그널 지수: "의학적 판단이 아닙니다" 카드 내 표기 필수 (CLAUDE.md §4-b).
 * 규칙이 명시한 일교차·관절·열대야를 포함한다.
 */
export const HEALTH_DISCLAIMER_IDS = new Set(['coldcare', 'joint', 'sleep']);

export function needsMedicalDisclaimer(id: string): boolean {
  return HEALTH_DISCLAIMER_IDS.has(id);
}

/** 트리거 보드 추천 액션 (B2B 데모) */
export const TRIGGER_ACTIONS: Record<string, string> = {
  delivery: '배달 카테고리 광고 슬롯 발동 대기',
  pajeon: '막걸리·부침 식재 프로모션 추천',
  umbrella: '편의점 우산·퀵커머스 노출 추천',
  dehumid: '제습 가전 선매수 캠페인',
  golf: '골프장 잔여 타임·골프웨어 매칭',
  screengolf: '스크린골프 대체수요 캠페인',
  baseball: '구장 인근 상권 프로모션 매칭',
  fishing: '낚시용품·선상 예약 매칭',
  hiking: '아웃도어 의류 캠페인',
  carwash: '세차 예약 캠페인',
  cinema: '실내 콘텐츠 악천후 캠페인',
  padding: '겨울 의류 첫 한파 선매수',
  ski: '스키장 시즌권·장비 캠페인',
  sleep: '냉방·수면용품 열대야 캠페인',
  skin: '보습 스킨케어 건조 캠페인',
  taxi: '모빌리티 수요예측 알림',
  rainboots: '레인부츠 선매수 캠페인',
  homesul: '홈술·안주 커머스 캠페인',
  waterplay: '워터파크·물놀이용품 캠페인',
  mall: '쇼핑몰 팝업·실내 광고 단가 상향 알림',
  market: '시장 인력·재고 축소 권고',
  mart: '발주·물류 선제 증량 알림',
  street: 'OOH·DOOH 광고 단가 시그널',
  cvs: '발주 보정 + 배달 전환 페어',
};

/** id → 트리거 추천 액션 (없으면 기본 문구) */
export function triggerAction(id: string): string {
  return TRIGGER_ACTIONS[id] ?? '관련 제휴 인벤토리 매칭';
}
