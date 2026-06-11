// 날씨 국면 배지 — 히어로 우상단. 모노 영문 + 한국어 국면명 + lucide 아이콘 (이모지 금지).
import { CloudRain, Snowflake, Sun, Cloud, ThermometerSun, type LucideIcon } from 'lucide-react';
import { TOKENS } from '@/config/tokens';
import type { ConditionInfo, WeatherCondition } from '@/lib/weather/condition';

const META: Record<WeatherCondition, { Icon: LucideIcon; color: string }> = {
  rain: { Icon: CloudRain, color: TOKENS.rain },
  snow: { Icon: Snowflake, color: TOKENS.slate },
  heat: { Icon: ThermometerSun, color: TOKENS.heat },
  cloudy: { Icon: Cloud, color: TOKENS.slate },
  clear: { Icon: Sun, color: TOKENS.amber },
};

export default function ConditionBadge({ info }: { info: ConditionInfo }) {
  const { Icon, color } = META[info.condition];
  return (
    <div
      className="inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1.5 rounded-full bg-white/90 shadow-card backdrop-blur-sm"
      style={{ color }}
    >
      <Icon size={14} strokeWidth={2.2} />
      {/* 모바일은 아이콘+국면명만 컴팩트하게 */}
      <span>{info.label}</span>
      <span className="hidden sm:inline font-mono text-[9px] text-slate" style={{ letterSpacing: 1.2 }}>
        {info.labelEn}
      </span>
    </div>
  );
}
