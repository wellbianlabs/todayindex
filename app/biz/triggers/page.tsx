'use client';
// /biz/triggers — 트리거 콘솔: 활성 캠페인 전체 평가(발동 탐지 + 이력 기록) + 최근 발동 이력.
import { useCallback, useEffect, useState } from 'react';
import { TOKENS } from '@/config/tokens';
import { supabaseBrowser } from '@/lib/supabase/client';
import { indexName } from '@/lib/indices/list';
import type { FiredTrigger } from '@/lib/biz/types';

interface LogRow {
  id: number;
  campaign_id: string;
  region_name: string;
  index_id: string;
  score: number;
  fired_at: string;
}

export default function BizTriggersPage() {
  const [fired, setFired] = useState<FiredTrigger[] | null>(null);
  const [logs, setLogs] = useState<LogRow[]>([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  const loadLogs = useCallback(async () => {
    try {
      const supabase = supabaseBrowser();
      const { data, error } = await supabase
        .from('trigger_logs')
        .select('id, campaign_id, region_name, index_id, score, fired_at')
        .order('fired_at', { ascending: false })
        .limit(30);
      if (error) throw error;
      setLogs((data ?? []) as LogRow[]);
    } catch (e) {
      setMsg(e instanceof Error ? e.message : '이력 로드 실패');
    }
  }, []);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  const evaluate = async () => {
    setBusy(true);
    setMsg('');
    try {
      const res = await fetch('/api/biz/evaluate', { method: 'POST' });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? `HTTP ${res.status}`);
      setFired(json.fired as FiredTrigger[]);
      setMsg(`캠페인 ${json.evaluated}개 평가 — ${json.fired.length}건 발동, 이력 기록 완료`);
      await loadLogs();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : '평가 실패');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center gap-4">
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-black tracking-tight text-white">트리거 콘솔</h1>
          <p className="text-[13px] font-medium text-white/50 mt-1">
            활성 캠페인의 대상 지역(동 단위) 지수를 평가해 임계 돌파 발동을 찾고 이력에 기록합니다.
          </p>
        </div>
        <button
          type="button"
          onClick={evaluate}
          disabled={busy}
          className="text-sm font-bold text-white px-5 py-3 rounded-xl transition-transform active:scale-[0.98] disabled:opacity-50"
          style={{ background: TOKENS.primary }}
        >
          {busy ? '평가 중…' : '지금 평가 실행'}
        </button>
      </div>

      {msg && <p className="text-[13px] font-semibold" style={{ color: '#FFD43B' }}>{msg}</p>}

      {/* 이번 평가 발동 결과 */}
      {fired !== null && (
        <div>
          <h2 className="text-sm font-extrabold text-white/80 mb-2">이번 평가 발동 ({fired.length}건)</h2>
          {fired.length === 0 ? (
            <p className="text-sm font-semibold text-white/40 py-6 text-center rounded-2xl" style={{ background: 'rgba(255,255,255,0.04)' }}>
              발동 조건을 충족한 (캠페인 × 지역)이 없습니다.
            </p>
          ) : (
            <div className="space-y-1.5">
              {fired.map((f, i) => (
                <div key={`${f.campaignId}-${f.regionCode}-${i}`} className="rounded-xl px-4 py-3 flex items-center gap-3" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                  <span className="text-lg font-black w-9 shrink-0 text-right" style={{ color: '#FFB75D', fontVariantNumeric: 'tabular-nums' }}>
                    {f.score}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-[14px] font-extrabold text-white truncate">
                      {f.campaignName}
                      <span className="font-semibold text-white/45 text-xs ml-2">{f.indexName} ≥ {f.threshold}</span>
                    </div>
                    <div className="text-xs font-semibold text-white/50 truncate">
                      {f.regionName} · {f.action}
                    </div>
                  </div>
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-full shrink-0" style={{ background: 'rgba(240,140,0,0.18)', color: '#FFB75D' }}>
                    발동
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 최근 발동 이력 */}
      <div>
        <h2 className="text-sm font-extrabold text-white/80 mb-2">최근 발동 이력 (30건)</h2>
        {logs.length === 0 ? (
          <p className="text-sm font-semibold text-white/40 py-6 text-center rounded-2xl" style={{ background: 'rgba(255,255,255,0.04)' }}>
            아직 발동 이력이 없습니다. 위에서 평가를 실행해 보세요.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-2xl" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <table className="w-full text-left">
              <thead>
                <tr className="text-[11px] font-bold text-white/40">
                  <th className="px-4 py-2.5">시각</th>
                  <th className="px-4 py-2.5">지역</th>
                  <th className="px-4 py-2.5">지수</th>
                  <th className="px-4 py-2.5 text-right">점수</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((l) => (
                  <tr key={l.id} className="text-[13px] font-semibold text-white/75 border-t border-white/5">
                    <td className="px-4 py-2.5 whitespace-nowrap" style={{ fontVariantNumeric: 'tabular-nums' }}>
                      {new Date(l.fired_at).toLocaleString('ko-KR', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="px-4 py-2.5">{l.region_name}</td>
                    <td className="px-4 py-2.5">{indexName(l.index_id)}</td>
                    <td className="px-4 py-2.5 text-right font-black" style={{ color: '#FFB75D', fontVariantNumeric: 'tabular-nums' }}>
                      {l.score}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
