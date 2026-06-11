// 등급·검증 매핑 — 03-DESIGN-SYSTEM.md / prototype-v0.5.jsx 기준.
import { TOKENS, VERIFY_TONE } from '@/config/tokens';
import type { VerifyGrade } from './formulas';

export interface GradeInfo {
  /** 브랜드 보이스 등급명 (색만으로 구분하지 않도록 항상 텍스트 병기) */
  label: '폭발' | '좋음' | '보통' | '아쉬움' | '포기';
  color: string;
}

/** 점수 → 5등급. 등급 색 매핑: 폭발=heat(오렌지), 좋음=green, 보통/아쉬움=slate, 포기=bad(레드). */
export function grade(score: number): GradeInfo {
  if (score >= 85) return { label: '폭발', color: TOKENS.heat };
  if (score >= 70) return { label: '좋음', color: TOKENS.green };
  if (score >= 50) return { label: '보통', color: TOKENS.slate };
  if (score >= 30) return { label: '아쉬움', color: TOKENS.slate };
  return { label: '포기', color: TOKENS.bad };
}

export interface VerifyInfo {
  label: string;
  bg: string;
  fg: string;
}

/** 검증 등급 뱃지 — 절대 규칙(CLAUDE.md §3): 모든 카드 우상단 노출 유지. */
export const VERIFY: Record<VerifyGrade, VerifyInfo> = {
  partial: { label: '부분 검증', bg: VERIFY_TONE.partialBg, fg: TOKENS.amber },
  model: { label: '모델 추정', bg: VERIFY_TONE.modelBg, fg: TOKENS.slate },
};

/** 트리거 발동 임계 점수 (지수 80 이상) */
export const TRIGGER_THRESHOLD = 80;
