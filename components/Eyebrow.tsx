// 아이브로우(눈썹 라벨) — mono 10px, letter-spacing 0.6, slate. 섹션 컨텍스트 라벨.
export default function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <div className="text-[10px] mb-1 font-mono text-slate" style={{ letterSpacing: 0.6 }}>
      {children}
    </div>
  );
}
