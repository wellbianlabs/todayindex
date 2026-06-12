// 지수 메타 목록 — 관리자 캠페인 폼 등 "지수 선택" UI 용 (산식 호출로 파생, 단일 진실원 유지).
import { computeIndices } from './formulas';
import { REGIONS } from '@/lib/mock/regions';

export interface IndexMeta {
  id: string;
  name: string;
  cat: string;
}

/** 57종 지수 id/이름/카테고리 — 입력값과 무관한 정적 메타 */
export const INDEX_LIST: IndexMeta[] = computeIndices(REGIONS['서울 역삼동']).map(({ id, name, cat }) => ({ id, name, cat }));

const byId = new Map(INDEX_LIST.map((m) => [m.id, m]));
export function indexName(id: string): string {
  return byId.get(id)?.name ?? id;
}
