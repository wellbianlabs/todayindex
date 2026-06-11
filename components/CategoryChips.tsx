'use client';
// 카테고리 필터 칩 — 가로 스크롤, pill. 선택 시 ink 배경.
import { TOKENS } from '@/config/tokens';
import { CATS } from '@/lib/indices/catalog';

export default function CategoryChips({ value, onChange }: { value: string; onChange: (cat: string) => void }) {
  return (
    <div className="flex gap-1.5 mb-3 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-hide" role="tablist" aria-label="카테고리">
      {CATS.map((c) => {
        const active = value === c;
        return (
          <button
            key={c}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(c)}
            className="shrink-0 text-[11px] px-3 py-1.5 rounded-full font-mono transition-colors duration-200"
            style={{
              background: active ? TOKENS.ink : TOKENS.surface,
              color: active ? '#fff' : TOKENS.slate,
              border: `1px solid ${active ? TOKENS.ink : TOKENS.hairline}`,
            }}
          >
            {c}
          </button>
        );
      })}
    </div>
  );
}
