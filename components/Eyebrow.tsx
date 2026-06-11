// 아이브로우(눈썹 라벨) — 오렌지 도트 + 세미볼드 산세리프. 섹션 컨텍스트 라벨.
import { TOKENS } from '@/config/tokens';

export default function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-1.5 text-[12px] font-semibold mb-1 text-slate">
      <span aria-hidden className="inline-block w-1.5 h-1.5 rounded-full" style={{ background: TOKENS.heat }} />
      {children}
    </div>
  );
}
