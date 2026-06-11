'use client';
// 카테고리 필터 칩 — 가로 스크롤, 친근한 세미볼드 필. 선택 시 잉크 배경.
import { TOKENS } from '@/config/tokens';
import { CATS } from '@/lib/indices/catalog';

export default function CategoryChips({ value, onChange }: { value: string; onChange: (cat: string) => void }) {
  return (
    <div className="flex gap-2 mb-4 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-hide" role="tablist" aria-label="카테고리">
      {CATS.map((c) => {
        const active = value === c;
        return (
          <button
            key={c}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(c)}
            className="shrink-0 text-sm font-bold px-4 py-2 rounded-full transition-colors duration-200"
            style={{
              background: active ? TOKENS.primary : TOKENS.paper,
              color: active ? '#fff' : TOKENS.slate,
              border: `1px solid ${active ? TOKENS.primary : TOKENS.hairline}`,
            }}
          >
            {c}
          </button>
        );
      })}
    </div>
  );
}
