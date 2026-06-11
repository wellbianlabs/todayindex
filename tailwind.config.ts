import type { Config } from 'tailwindcss';

// 컬러·폰트 토큰은 config/tokens.ts 와 값이 일치해야 한다 (03-DESIGN-SYSTEM.md).
const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './config/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        paper: '#F2F3FB',
        surface: '#FFFFFF',
        ink: '#181A2A',
        slate: '#5D6379',
        hairline: '#E8EAF3',
        primary: '#4F46E5',
        rain: '#3B82F6',
        heat: '#F97316',
        green: '#16B364',
        bad: '#EF4444',
        amber: '#F08C00',
        navy: '#16172B',
      },
      fontFamily: {
        // Wanted Sans Variable(본문·디스플레이) / IBM Plex Mono(계기 라벨) — layout.tsx CDN 로드
        sans: ['var(--font-sans)', 'Pretendard', 'Apple SD Gothic Neo', 'Noto Sans KR', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'SFMono-Regular', 'ui-monospace', 'Consolas', 'monospace'],
        display: ['var(--font-sans)', 'Pretendard', 'Apple SD Gothic Neo', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        // 당근풍 소프트 섀도 — 카드 기본/호버
        card: '0 1px 3px rgba(33, 33, 36, 0.04), 0 1px 2px rgba(33, 33, 36, 0.03)',
        lift: '0 6px 16px rgba(33, 33, 36, 0.08), 0 2px 4px rgba(33, 33, 36, 0.04)',
      },
    },
  },
  plugins: [],
};
export default config;
