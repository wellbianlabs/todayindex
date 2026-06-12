// 내비게이션 탭 정의 — 헤더(데스크톱)·하단탭(모바일) 공용 단일 진실원.
// 탭 상태는 useState 가 아니라 Next 라우트로 전환한다 (04-ARCHITECTURE.md §Phase1-3).
import { LayoutGrid, BarChart3, type LucideIcon } from 'lucide-react';

export interface TabDef {
  href: string;
  label: string;
  Icon: LucideIcon;
}

// 트리거 보드는 /biz(관리자 콘솔)로 이동 — 일반 내비에서 제외 (CLAUDE.md §5)
export const TABS: TabDef[] = [
  { href: '/', label: '지수', Icon: LayoutGrid },
  { href: '/analysis', label: '분석', Icon: BarChart3 },
];
