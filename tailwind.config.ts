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
        paper: '#F4F7F9',
        surface: '#FFFFFF',
        ink: '#0F1B2D',
        slate: '#5B6B7F',
        hairline: '#E3E9EF',
        rain: '#1D5BD6',
        heat: '#D6452B',
        green: '#15705B',
        amber: '#B26A00',
      },
      fontFamily: {
        // Pretendard / IBM Plex Mono / Noto Serif KR — app/layout.tsx 에서 CDN 로드, CSS 변수로 주입
        sans: ['var(--font-sans)', 'Apple SD Gothic Neo', 'Noto Sans KR', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'SFMono-Regular', 'ui-monospace', 'Consolas', 'monospace'],
        display: ['var(--font-display)', 'Noto Serif KR', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
};
export default config;
