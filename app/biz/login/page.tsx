'use client';
// /biz/login — 이메일 회원가입·로그인 (Supabase Auth).
// 첫 가입자는 자동으로 관리자(admin)가 된다 (부트스트랩 정책).
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { TOKENS } from '@/config/tokens';
import { supabaseBrowser } from '@/lib/supabase/client';

export default function BizLoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg('');
    try {
      const supabase = supabaseBrowser();
      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        if (!data.session) {
          setMsg('가입 확인 메일을 발송했습니다. 메일의 링크를 누른 뒤 로그인하세요.');
          setMode('login');
          return;
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
      router.replace('/biz');
      router.refresh();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : '요청에 실패했습니다');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-sm mx-auto pt-10">
      <h1 className="text-2xl font-black tracking-tight text-white text-center">
        {mode === 'login' ? '관리자 로그인' : '관리자 회원가입'}
      </h1>
      <p className="text-[13px] font-medium text-white/50 text-center mt-2 leading-relaxed">
        날씨 매칭 광고 트리거를 운영하는 사업자 콘솔입니다.
        {mode === 'signup' && (
          <>
            <br />첫 가입 계정은 자동으로 관리자 권한을 받습니다.
          </>
        )}
      </p>

      <form onSubmit={submit} className="mt-7 space-y-3">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="이메일"
          aria-label="이메일"
          className="w-full text-sm font-medium px-4 py-3 rounded-xl bg-white/8 text-white placeholder:text-white/35 border border-white/15 focus:outline-none focus:border-white/50"
          style={{ background: 'rgba(255,255,255,0.08)' }}
        />
        <input
          type="password"
          required
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="비밀번호 (6자 이상)"
          aria-label="비밀번호"
          className="w-full text-sm font-medium px-4 py-3 rounded-xl text-white placeholder:text-white/35 border border-white/15 focus:outline-none focus:border-white/50"
          style={{ background: 'rgba(255,255,255,0.08)' }}
        />
        <button
          type="submit"
          disabled={busy}
          className="w-full text-[15px] font-bold text-white px-4 py-3 rounded-xl transition-transform active:scale-[0.98] disabled:opacity-50"
          style={{ background: TOKENS.primary }}
        >
          {busy ? '처리 중…' : mode === 'login' ? '로그인' : '회원가입'}
        </button>
      </form>

      {msg && <p className="text-[13px] font-semibold text-amber-300/90 mt-3 text-center leading-relaxed" style={{ color: '#FFD43B' }}>{msg}</p>}

      <button
        type="button"
        onClick={() => {
          setMode(mode === 'login' ? 'signup' : 'login');
          setMsg('');
        }}
        className="block mx-auto mt-5 text-[13px] font-bold text-white/55 hover:text-white transition-colors"
      >
        {mode === 'login' ? '계정이 없나요? 회원가입 →' : '이미 계정이 있나요? 로그인 →'}
      </button>
    </div>
  );
}
