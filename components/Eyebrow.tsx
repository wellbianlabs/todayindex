// 아이브로우(눈썹 라벨) — mono, 와이드 트래킹 + 앰버 키라인. 섹션 컨텍스트 라벨.
import { TOKENS } from '@/config/tokens';

export default function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2 text-[10px] mb-1 font-mono text-slate" style={{ letterSpacing: 1.4 }}>
      <span aria-hidden className="inline-block w-4 h-px" style={{ background: TOKENS.amber }} />
      {children}
    </div>
  );
}
