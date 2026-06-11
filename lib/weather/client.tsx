'use client';
// 지역 선택 + 날씨 번들 컨텍스트 (클라이언트).
// 초기값은 목업으로 즉시 렌더하고, /api/weather 응답으로 출처(source)를 갱신한다.
// 루트 레이아웃에 마운트되므로 라우트 전환(/, /analysis, /trigger) 사이에 지역 상태가 유지된다.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { mockBundle } from './mockBundle';
import { DEFAULT_REGION, REGION_NAMES } from '@/lib/mock/regions';
import type { WeatherBundle } from './types';

interface WeatherContextValue {
  regionName: string;
  regions: string[];
  bundle: WeatherBundle;
  loading: boolean;
  setRegion: (name: string) => void;
}

const WeatherContext = createContext<WeatherContextValue | null>(null);

export function RegionProvider({ children }: { children: React.ReactNode }) {
  const [regionName, setRegionName] = useState(DEFAULT_REGION);
  const [bundle, setBundle] = useState<WeatherBundle>(() => mockBundle(DEFAULT_REGION));
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    // 즉시 목업으로 갱신(빈 화면 방지) 후 서버 응답으로 출처 확정
    setBundle(mockBundle(regionName));
    fetch(`/api/weather?region=${encodeURIComponent(regionName)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data: WeatherBundle) => {
        if (!cancelled) setBundle(data);
      })
      .catch(() => {
        // 네트워크 실패 시 목업 유지
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [regionName]);

  const setRegion = useCallback((name: string) => setRegionName(name), []);

  const value = useMemo<WeatherContextValue>(
    () => ({ regionName, regions: REGION_NAMES, bundle, loading, setRegion }),
    [regionName, bundle, loading, setRegion],
  );

  return <WeatherContext.Provider value={value}>{children}</WeatherContext.Provider>;
}

export function useWeather(): WeatherContextValue {
  const ctx = useContext(WeatherContext);
  if (!ctx) throw new Error('useWeather 는 RegionProvider 안에서만 사용할 수 있습니다');
  return ctx;
}
