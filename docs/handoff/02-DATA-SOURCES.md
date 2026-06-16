# 02. 데이터 소스 — 케이웨더 · 기상청 · 체감온도 · 산식

## 데이터 전략 (사용자 지정 — 변경 금지 원칙)
- **예보 지표 = 케이웨더(KWeather)** : 강수확률·내일강수·야간기온·일교차·UV·PM·운량·적설
- **공식 실시간 지표 = 기상청(KMA)** : 기온·습도·풍속·강수량
- **체감온도 = 기상청 공식 산식** (케이웨더의 `senseTemp`를 쓰지 않고 자체 계산)
- 필드별 분류의 단일 진실원: `lib/weather/fieldSource.ts` (`FIELD_SOURCE`).

## 기상청 (lib/adapters/kma.ts) — 실구현 완료
- 공공데이터포털 **단기예보 조회서비스 / 초단기실황(getUltraSrtNcst)**
- 입력: 위경도 → `lib/regions/grid.ts`의 LCC 변환으로 격자 `nx/ny`
- 추출: `T1H`(기온)·`REH`(습도)·`WSD`(풍속)·`RN1`(1시간강수)·`PTY`(강수형태→눈 감지)
- base_time: 매시 정시, 정시+40분 이전이면 직전 정시 사용
- 활성 조건: 환경변수 `KMA_API_KEY`. 없으면 `AdapterNotConfiguredError` → 목업 폴백.
- 발급: data.go.kr → "기상청_단기예보 ((구)_동네예보) 조회서비스" 활용신청 → 서비스키.

## 케이웨더 (lib/adapters/kweather.ts) — 실구현 완료
- **Air365 OpenAPI** (문서: `I:\### Project ###\개발 소스\KW_기상API_OpenAPI_20250929_전체.pdf`, HWP변환이라 한글 깨짐·JSON 예시는 ASCII로 판독)
- 베이스(기본값 내장): `https://gateway.kweather.co.kr:8443` — `KWEATHER_API_BASE`로 재정의 가능
- 인증: 쿼리 `?api_key=`
- 호출 흐름:
  1. `GET /weather/map/v1/l015?lat=&lon=` → `data[0].hcode` (행정동코드, 좌표당 불변 → 영구 캐시)
  2. `GET /weather/w3/v2/kw-sensors/kw-3d24h1/{hcode}` 일별예보 →
     `rainP[0]`=강수확률, `rainP[1]`=내일, `minTemp[0]`=야간기온, `maxTemp[0]-minTemp[0]`=일교차,
     `snowF[0]`=적설, `wIcon[0]`=하늘아이콘→운량 근사(`wIconToCloud`)
  3. `GET .../kw-dust-r1/{hcode}` → `pm25` (best-effort)
  4. `GET .../kw-fct-idx-uv1/{hcode}` → `uv` 시간배열의 당일 최대(음수=결측 제외) (best-effort)
- 공통 응답 봉투: `{ error:"0", message, data:{ "<hcode>": { service:{timestamp}, data:{...} } } }`
  - `error:"0"`=성공. **응답 행정동 키가 요청 hcode와 다를 수 있어 `Object.values(data)[0]` 사용**.
- 활성 조건: `KWEATHER_API_KEY`. PM·UV 실패는 무시(핵심 일별예보만 성공하면 forecast=kweather).
- **운량 주의:** 실제 운량 수치 필드 대신 `wIcon`(1맑음~7눈)을 %로 근사. 실응답 보고 `wIconToCloud` 조정 가능.
- **꽃가루(pollen):** 현재 미매핑(목업). 케이웨더 생활지수 `kw-idx-f*`에 있을 수 있음 — 필요 시 추가.

### 다른 케이웨더 엔드포인트 (참고 — 확장 시)
`kw-3d1h*`(1시간) `kw-3d3h*`(3시간) `kw-3d12h*`(12시간 오전/오후) `kw-7d*`(7일) `kw-30d24h`(30일) ·
`kw-shko*`/`kw-vsrt*`(관측) · `kw-airkorea*`(에어코리아 PM) · `kw-warning*`/`kw-alarm-*`(특보) · `/weather/map/v1`(GIS).
접미사 1/2/3 = 행정동/시군구/시도 단위.

## 동 단위 지역 (lib/regions/dong.ts)
- 전국 주요 60+개 동(서울 25개 구 + 광역시·경기·강원~제주), 각 `{code, name, sido, lat, lon}`
- `code`는 슬러그(예: `seoul-gangnam-yeoksam`). **실 행정동코드(hcode)는 케이웨더 GIS로 런타임 해석**(영구 캐시).
- 시나리오 항목(`scenario`)은 데모용 — 폭염/한파 목업 프로필 강제
- 확장: 배열에 항목 추가. 정식 행정동 코드 테이블로 교체 시 hcode 직접 보유하면 GIS 호출 1회 절약 가능.

## 지수 산식 (lib/indices/formulas.ts) — 단일 진실원
- `computeIndices(w: WeatherInput): IndexScore[]` 57종. 0~100 clamp(2~98), 5등급.
- 공통 보정: `heatPen`(폭염 31°C 역U자)·`coldPen`(한파)·`heavyRain`(폭우 30mm)·`comfort(t,opt,width)`.
- **데모용 합성 모델** — "실데이터 기반"으로 외부 표현 금지. 실데이터 검증 후 가중치 교체 예정(검증 등급 체계).
- UI·캠페인·트리거 평가 전부 이 함수만 호출(복제 금지).
