// 분석 — 데이터 리포트 (라이브 지역 분석·수요 이동·근거·방법론·유형 분류).
// 본체는 지역 컨텍스트를 쓰는 클라이언트 컴포넌트(AnalysisContent)로 분리.
import AnalysisContent from '@/components/analysis/AnalysisContent';

export const metadata = { title: '분석 — 오늘지수' };

export default function AnalysisPage() {
  return <AnalysisContent />;
}
