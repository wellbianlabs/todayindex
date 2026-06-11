// 검증 등급 뱃지 — 절대 규칙(CLAUDE.md §3): 모든 카드 우상단에 노출 유지. 제거 금지.
import { VERIFY } from '@/lib/indices/grade';
import type { VerifyGrade } from '@/lib/indices/formulas';

export default function VerifyBadge({ verify }: { verify: VerifyGrade }) {
  const v = VERIFY[verify];
  return (
    <span
      className="text-[9px] px-1.5 py-px rounded-sm shrink-0 font-mono"
      style={{ background: v.bg, color: v.fg }}
    >
      {v.label}
    </span>
  );
}
