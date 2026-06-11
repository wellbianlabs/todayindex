// 검증 등급 뱃지 — 절대 규칙(CLAUDE.md §3): 모든 카드 우상단에 노출 유지. 제거 금지.
// v3: 라운드 필 + 틴트 배경 (프렌들리 톤).
import { VERIFY } from '@/lib/indices/grade';
import type { VerifyGrade } from '@/lib/indices/formulas';

export default function VerifyBadge({ verify }: { verify: VerifyGrade }) {
  const v = VERIFY[verify];
  return (
    <span
      className="text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0"
      style={{ background: v.bg, color: v.fg }}
    >
      {v.label}
    </span>
  );
}
