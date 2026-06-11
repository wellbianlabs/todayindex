// 전역 고지 푸터 — 절대 규칙(CLAUDE.md §4): 이 문구는 어떤 리팩토링에서도 제거 금지.
import { BRAND } from '@/config/brand';

export default function Disclaimer() {
  return (
    <footer className="mt-10 pt-5 px-1 border-t border-hairline">
      <div className="font-display font-bold text-sm tracking-tight mb-1.5">{BRAND.name}</div>
      <p className="text-[10px] leading-relaxed font-mono text-slate">
        모든 지수는 확률 신호이며 보장이 아닙니다. 건강 지수는 의학적 판단이 아닙니다.
        모든 지수는 모델 추정(데모 산식)이며 검증 등급은 실데이터 결합 후 갱신됩니다.
        <br className="hidden sm:block" />
        예보는 {BRAND.forecastPartner} 기준, 공식 지표는 {BRAND.officialSource} 실시간 기준. © {BRAND.org} / {BRAND.forecastPartner} (안)
      </p>
    </footer>
  );
}
