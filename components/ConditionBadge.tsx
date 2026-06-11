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
      className="inline-flex items-center gap-1.5 text-[10px] px-2.5 py-1.5 rounded-md font-mono bg-white/85 border border-hairline backdrop-blur-sm"
      style={{ color }}
    >
      <Icon size={13} strokeWidth={2} />
      <span className="font-bold tracking-wide">{info.labelEn}</span>
      {/* 모바일은 아이콘+영문만 — 히어로 아이브로우와의 겹침 방지 */}
      <span className="hidden sm:inline text-slate">{info.label} 국면</span>
    </div>
  );
}
