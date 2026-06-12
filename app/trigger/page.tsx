// 트리거 보드는 관리자 콘솔(/biz/triggers)로 이동했다 (CLAUDE.md §5 — B2B 콘텐츠 분리).
import { redirect } from 'next/navigation';

export default function TriggerRedirect() {
  redirect('/biz/triggers');
}
