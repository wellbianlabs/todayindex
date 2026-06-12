// 관측값 칩 — 히어로 하단 가로 스크롤. 친근한 라운드 필.
// 공식 지표(기상청 실시간)와 예보 지표(케이웨더)를 작은 점으로 구분 표기한다.
// 체감온도는 기상청 공식 산식 적용값 — 첫 칩으로 강조.
import { TOKENS } from '@/config/tokens';
import type { WeatherInput } from '@/lib/indices/formulas';
import { FIELD_SOURCE } from '@/lib/weather/fieldSource';

type ChipKey = keyof WeatherInput;
const CHIPS: { key: ChipKey; label: string; fmt: (w: WeatherInput) => string }[] = [
  { key: 'rainProb', label: '강수', fmt: (w) => `${w.rainProb}%` },
  { key: 'rainTmrw', label: '내일', fmt: (w) => `${w.rainTmrw}%` },
  { key: 'temp', label: '기온', fmt: (w) => `${w.temp}°` },
  { key: 'nightTemp', label: '야간', fmt: (w) => `${w.nightTemp}°` },
  { key: 'humid', label: '습도', fmt: (w) => `${w.humid}%` },
  { key: 'wind', label: '풍속', fmt: (w) => `${w.wind}㎧` },
  { key: 'cloud', label: '운량', fmt: (w) => `${w.cloud}%` },
  { key: 'pm', label: 'PM2.5', fmt: (w) => `${w.pm}` },
  { key: 'uv', label: 'UV', fmt: (w) => `${w.uv}` },
  { key: 'tempDiff', label: '일교차', fmt: (w) => `${w.tempDiff}°` },
  { key: 'snow', label: '적설', fmt: (w) => `${w.snow}㎝` },
];

export default function ObservationChips({ input, feels }: { input: WeatherInput; feels?: number }) {
  return (
    <div className="flex gap-1.5 mt-5 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-hide">
      {feels !== undefined && (
        <div className="shrink-0 text-[13px] px-3.5 py-2 rounded-full backdrop-blur-sm shadow-card flex items-center gap-1.5" style={{ background: TOKENS.ink }}>
          <span className="font-medium text-white/75">체감</span>
          <span className="font-extrabold text-white" style={{ fontVariantNumeric: 'tabular-nums' }}>
            {feels}°
          </span>
        </div>
      )}
      {CHIPS.map(({ key, label, fmt }) => {
        // 공식(기상청) = ink 점 / 예보(케이웨더) = rain 점
        const official = FIELD_SOURCE[key] === 'official';
        return (
          <div
            key={key}
            className="shrink-0 text-[13px] px-3.5 py-2 rounded-full bg-white/95 backdrop-blur-sm shadow-card flex items-center gap-1.5"
          >
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{ background: official ? TOKENS.ink : TOKENS.rain }}
              title={official ? '기상청 실시간(공식)' : '케이웨더 예보'}
            />
            <span className="font-medium text-slate">{label}</span>
            <span className="font-extrabold" style={{ fontVariantNumeric: 'tabular-nums' }}>
              {fmt(input)}
            </span>
          </div>
        );
      })}
    </div>
  );
}
