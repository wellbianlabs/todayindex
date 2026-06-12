'use client';
// /biz — 캠페인 대시보드: 날씨 매칭 광고 캠페인 생성·목록·상태 관리.
// 지역 범위: 전체 / 시도 묶음 / 동 단위 다중 선택.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { TOKENS } from '@/config/tokens';
import { supabaseBrowser } from '@/lib/supabase/client';
import { INDEX_LIST, indexName } from '@/lib/indices/list';
import { DONGS, SIDOS } from '@/lib/regions/dong';
import type { Campaign, CampaignStatus, RegionScope } from '@/lib/biz/types';

const STATUS_META: Record<CampaignStatus, { label: string; bg: string; fg: string }> = {
  active: { label: '활성', bg: 'rgba(22,179,100,0.18)', fg: '#3DDC97' },
  draft: { label: '초안', bg: 'rgba(255,255,255,0.1)', fg: '#9BA0BC' },
  paused: { label: '일시중지', bg: 'rgba(240,140,0,0.18)', fg: '#FFB75D' },
};

const SCOPE_LABEL: Record<RegionScope, string> = { all: '전체 지역', sido: '시도 묶음', dong: '동 단위' };

const inputCls =
  'w-full text-sm font-medium px-3.5 py-2.5 rounded-xl text-white placeholder:text-white/35 border border-white/15 focus:outline-none focus:border-white/50';
const inputStyle = { background: 'rgba(255,255,255,0.07)' } as const;

export default function BizDashboardPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  // 폼 상태
  const [name, setName] = useState('');
  const [indexId, setIndexId] = useState(INDEX_LIST[0]?.id ?? 'pajeon');
  const [threshold, setThreshold] = useState(80);
  const [scope, setScope] = useState<RegionScope>('all');
  const [codes, setCodes] = useState<string[]>([]);
  const [action, setAction] = useState('');
  const [landing, setLanding] = useState('');

  const load = useCallback(async () => {
    try {
      const supabase = supabaseBrowser();
      const { data, error } = await supabase.from('campaigns').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      setCampaigns((data ?? []) as Campaign[]);
    } catch (e) {
      setMsg(e instanceof Error ? e.message : '목록 로드 실패');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const realDongs = useMemo(() => DONGS.filter((d) => !d.scenario), []);

  const toggleCode = (code: string) =>
    setCodes((prev) => (prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]));

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg('');
    try {
      const supabase = supabaseBrowser();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error('로그인이 필요합니다');
      if (scope !== 'all' && codes.length === 0) throw new Error('지역을 1개 이상 선택하세요');
      const { error } = await supabase.from('campaigns').insert({
        owner: user.id,
        name,
        index_id: indexId,
        threshold,
        region_scope: scope,
        region_codes: scope === 'all' ? [] : codes,
        action,
        landing_url: landing || null,
        status: 'active',
      });
      if (error) throw error;
      setName('');
      setAction('');
      setLanding('');
      setCodes([]);
      setMsg('캠페인이 생성되었습니다 (활성 상태)');
      await load();
    } catch (e2) {
      setMsg(e2 instanceof Error ? e2.message : '생성 실패');
    } finally {
      setBusy(false);
    }
  };

  const setStatus = async (id: string, status: CampaignStatus) => {
    const supabase = supabaseBrowser();
    const { error } = await supabase.from('campaigns').update({ status }).eq('id', id);
    if (error) setMsg(error.message);
    await load();
  };

  const remove = async (id: string) => {
    const supabase = supabaseBrowser();
    const { error } = await supabase.from('campaigns').delete().eq('id', id);
    if (error) setMsg(error.message);
    await load();
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-black tracking-tight text-white">캠페인</h1>
        <p className="text-[13px] font-medium text-white/50 mt-1">
          지수 임계 돌파 시 발동하는 날씨 매칭 광고 캠페인을 관리합니다. 발동 평가·이력은 트리거 콘솔에서.
        </p>
      </div>

      {/* 생성 폼 */}
      <form onSubmit={create} className="rounded-2xl p-5 space-y-4" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
        <div className="text-sm font-extrabold text-white">새 캠페인</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="캠페인명 (예: 장마 막걸리 프로모션)" className={inputCls} style={inputStyle} />
          <select value={indexId} onChange={(e) => setIndexId(e.target.value)} aria-label="지수 선택" className={inputCls} style={inputStyle}>
            {INDEX_LIST.map((m) => (
              <option key={m.id} value={m.id} style={{ color: '#111' }}>
                [{m.cat}] {m.name}
              </option>
            ))}
          </select>
          <div className="flex items-center gap-3">
            <label htmlFor="threshold" className="text-[13px] font-bold text-white/60 shrink-0">
              발동 임계
            </label>
            <input
              id="threshold"
              type="range"
              min={50}
              max={98}
              value={threshold}
              onChange={(e) => setThreshold(Number(e.target.value))}
              className="flex-1"
            />
            <span className="text-base font-black text-white w-9 text-right" style={{ fontVariantNumeric: 'tabular-nums' }}>
              {threshold}
            </span>
          </div>
          <select value={scope} onChange={(e) => { setScope(e.target.value as RegionScope); setCodes([]); }} aria-label="지역 범위" className={inputCls} style={inputStyle}>
            {(Object.keys(SCOPE_LABEL) as RegionScope[]).map((s) => (
              <option key={s} value={s} style={{ color: '#111' }}>
                {SCOPE_LABEL[s]}
              </option>
            ))}
          </select>
        </div>

        {/* 지역 선택 — 시도 칩 또는 동 다중 선택 */}
        {scope === 'sido' && (
          <div className="flex flex-wrap gap-1.5">
            {SIDOS.filter((s) => s !== '시나리오').map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => toggleCode(s)}
                className="text-xs font-bold px-3 py-1.5 rounded-full transition-colors"
                style={codes.includes(s) ? { background: TOKENS.primary, color: '#fff' } : { background: 'rgba(255,255,255,0.08)', color: '#9BA0BC' }}
              >
                {s}
              </button>
            ))}
          </div>
        )}
        {scope === 'dong' && (
          <div className="max-h-44 overflow-y-auto rounded-xl p-2 grid grid-cols-2 sm:grid-cols-3 gap-1" style={{ background: 'rgba(0,0,0,0.25)' }}>
            {realDongs.map((d) => (
              <button
                key={d.code}
                type="button"
                onClick={() => toggleCode(d.code)}
                className="text-left text-[11px] font-semibold px-2 py-1.5 rounded-lg truncate transition-colors"
                style={codes.includes(d.code) ? { background: TOKENS.primary, color: '#fff' } : { color: '#9BA0BC' }}
              >
                {d.name}
              </button>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input required value={action} onChange={(e) => setAction(e.target.value)} placeholder="발동 액션 (예: 막걸리·부침 식재 프로모션 노출)" className={inputCls} style={inputStyle} />
          <input value={landing} onChange={(e) => setLanding(e.target.value)} placeholder="랜딩 URL (선택)" type="url" className={inputCls} style={inputStyle} />
        </div>
        <button type="submit" disabled={busy} className="text-sm font-bold text-white px-5 py-2.5 rounded-xl transition-transform active:scale-[0.98] disabled:opacity-50" style={{ background: TOKENS.primary }}>
          {busy ? '생성 중…' : '캠페인 생성'}
        </button>
        {msg && <p className="text-[13px] font-semibold" style={{ color: '#FFD43B' }}>{msg}</p>}
      </form>

      {/* 목록 */}
      <div className="space-y-2">
        {campaigns.length === 0 && <p className="text-sm font-semibold text-white/40 py-8 text-center">아직 캠페인이 없습니다. 위에서 첫 캠페인을 만들어 보세요.</p>}
        {campaigns.map((c) => {
          const st = STATUS_META[c.status];
          return (
            <div key={c.id} className="rounded-2xl p-4 flex flex-wrap items-center gap-3" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[15px] font-extrabold text-white truncate">{c.name}</span>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full" style={{ background: st.bg, color: st.fg }}>
                    {st.label}
                  </span>
                </div>
                <div className="text-xs font-semibold text-white/50 mt-1">
                  {indexName(c.index_id)} ≥ {c.threshold} · {SCOPE_LABEL[c.region_scope]}
                  {c.region_scope !== 'all' && ` (${c.region_codes.length}개)`} · {c.action}
                </div>
              </div>
              <div className="flex gap-1.5 shrink-0">
                {c.status !== 'active' && (
                  <button type="button" onClick={() => setStatus(c.id, 'active')} className="text-xs font-bold px-3 py-1.5 rounded-full" style={{ background: 'rgba(22,179,100,0.2)', color: '#3DDC97' }}>
                    활성화
                  </button>
                )}
                {c.status === 'active' && (
                  <button type="button" onClick={() => setStatus(c.id, 'paused')} className="text-xs font-bold px-3 py-1.5 rounded-full" style={{ background: 'rgba(240,140,0,0.2)', color: '#FFB75D' }}>
                    일시중지
                  </button>
                )}
                <button type="button" onClick={() => remove(c.id)} className="text-xs font-bold px-3 py-1.5 rounded-full" style={{ background: 'rgba(239,68,68,0.18)', color: '#FF8787' }}>
                  삭제
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
