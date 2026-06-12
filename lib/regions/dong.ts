// 동 단위 지역 테이블 — Phase 2 초기 세트 (주요 도시 60여 개 동, 04-ARCHITECTURE §Phase2-3).
// code: 슬러그(추후 행정동 코드로 교체 가능), lat/lon: 대표 좌표, 기상청 격자(nx/ny)는 grid.ts 변환으로 산출.
// 시나리오 항목은 데모용 — 실데이터 미연동 시 목업 프로필을 강제한다.

export interface Dong {
  code: string;
  /** 표시명: "서울 강남구 역삼동" */
  name: string;
  sido: string;
  lat: number;
  lon: number;
  /** 데모 시나리오 강제 목업 키 (mock/regions.ts) */
  scenario?: string;
}

export const DONGS: Dong[] = [
  // ── 서울 (25개 구 대표 동) ──
  { code: 'seoul-gangnam-yeoksam', name: '서울 강남구 역삼동', sido: '서울', lat: 37.5006, lon: 127.0364 },
  { code: 'seoul-seocho-seocho', name: '서울 서초구 서초동', sido: '서울', lat: 37.4837, lon: 127.0324 },
  { code: 'seoul-songpa-jamsil', name: '서울 송파구 잠실동', sido: '서울', lat: 37.5133, lon: 127.1001 },
  { code: 'seoul-gangdong-cheonho', name: '서울 강동구 천호동', sido: '서울', lat: 37.5384, lon: 127.1238 },
  { code: 'seoul-seongdong-seongsu', name: '서울 성동구 성수동', sido: '서울', lat: 37.5445, lon: 127.0561 },
  { code: 'seoul-gwangjin-jayang', name: '서울 광진구 자양동', sido: '서울', lat: 37.534, lon: 127.0823 },
  { code: 'seoul-jung-myeong', name: '서울 중구 명동', sido: '서울', lat: 37.5636, lon: 126.985 },
  { code: 'seoul-jongno-gwanghwamun', name: '서울 종로구 사직동(광화문)', sido: '서울', lat: 37.5759, lon: 126.9723 },
  { code: 'seoul-yongsan-itaewon', name: '서울 용산구 이태원동', sido: '서울', lat: 37.5345, lon: 126.9947 },
  { code: 'seoul-mapo-hongdae', name: '서울 마포구 서교동(홍대)', sido: '서울', lat: 37.5526, lon: 126.9215 },
  { code: 'seoul-seodaemun-sinchon', name: '서울 서대문구 신촌동', sido: '서울', lat: 37.5598, lon: 126.9423 },
  { code: 'seoul-eunpyeong-yeonsinnae', name: '서울 은평구 갈현동(연신내)', sido: '서울', lat: 37.6191, lon: 126.9213 },
  { code: 'seoul-nowon-sanggye', name: '서울 노원구 상계동', sido: '서울', lat: 37.6604, lon: 127.0731 },
  { code: 'seoul-dobong-chang', name: '서울 도봉구 창동', sido: '서울', lat: 37.6534, lon: 127.0477 },
  { code: 'seoul-gangbuk-suyu', name: '서울 강북구 수유동', sido: '서울', lat: 37.6377, lon: 127.0256 },
  { code: 'seoul-seongbuk-anam', name: '서울 성북구 안암동', sido: '서울', lat: 37.5862, lon: 127.0292 },
  { code: 'seoul-dongdaemun-hoegi', name: '서울 동대문구 회기동', sido: '서울', lat: 37.5897, lon: 127.0573 },
  { code: 'seoul-jungnang-mangu', name: '서울 중랑구 망우동', sido: '서울', lat: 37.5993, lon: 127.0921 },
  { code: 'seoul-yangcheon-mok', name: '서울 양천구 목동', sido: '서울', lat: 37.5266, lon: 126.8644 },
  { code: 'seoul-gangseo-magok', name: '서울 강서구 마곡동', sido: '서울', lat: 37.5602, lon: 126.8253 },
  { code: 'seoul-guro-guro', name: '서울 구로구 구로동', sido: '서울', lat: 37.4954, lon: 126.8874 },
  { code: 'seoul-geumcheon-gasan', name: '서울 금천구 가산동', sido: '서울', lat: 37.4817, lon: 126.8825 },
  { code: 'seoul-yeongdeungpo-yeouido', name: '서울 영등포구 여의도동', sido: '서울', lat: 37.5219, lon: 126.9245 },
  { code: 'seoul-dongjak-noryangjin', name: '서울 동작구 노량진동', sido: '서울', lat: 37.5131, lon: 126.9425 },
  { code: 'seoul-gwanak-sillim', name: '서울 관악구 신림동', sido: '서울', lat: 37.4842, lon: 126.9296 },

  // ── 부산 ──
  { code: 'busan-haeundae-u', name: '부산 해운대구 우동(해운대)', sido: '부산', lat: 35.163, lon: 129.1635 },
  { code: 'busan-suyeong-gwangan', name: '부산 수영구 광안동', sido: '부산', lat: 35.1553, lon: 129.1126 },
  { code: 'busan-busanjin-seomyeon', name: '부산 부산진구 부전동(서면)', sido: '부산', lat: 35.1577, lon: 129.0594 },
  { code: 'busan-jung-nampo', name: '부산 중구 남포동', sido: '부산', lat: 35.0988, lon: 129.0306 },
  { code: 'busan-gijang-ilgwang', name: '부산 기장군 일광읍', sido: '부산', lat: 35.2604, lon: 129.2337 },

  // ── 대구 ──
  { code: 'daegu-jung-dongseongno', name: '대구 중구 동성로(성내동)', sido: '대구', lat: 35.8714, lon: 128.5962 },
  { code: 'daegu-suseong-beomeo', name: '대구 수성구 범어동', sido: '대구', lat: 35.8581, lon: 128.6311 },
  { code: 'daegu-dalseo-duryu', name: '대구 달서구 두류동', sido: '대구', lat: 35.8569, lon: 128.5614 },

  // ── 인천 ──
  { code: 'incheon-yeonsu-songdo', name: '인천 연수구 송도동', sido: '인천', lat: 37.3825, lon: 126.6566 },
  { code: 'incheon-jung-wolmi', name: '인천 중구 북성동(월미도)', sido: '인천', lat: 37.4754, lon: 126.5973 },
  { code: 'incheon-bupyeong-bupyeong', name: '인천 부평구 부평동', sido: '인천', lat: 37.4939, lon: 126.7237 },

  // ── 광주 ──
  { code: 'gwangju-dong-chungjang', name: '광주 동구 충장동', sido: '광주', lat: 35.1481, lon: 126.918 },
  { code: 'gwangju-seo-sangmu', name: '광주 서구 치평동(상무지구)', sido: '광주', lat: 35.1525, lon: 126.8513 },

  // ── 대전 ──
  { code: 'daejeon-seo-dunsan', name: '대전 서구 둔산동', sido: '대전', lat: 36.3504, lon: 127.3845 },
  { code: 'daejeon-yuseong-bongmyeong', name: '대전 유성구 봉명동', sido: '대전', lat: 36.3553, lon: 127.3338 },

  // ── 울산 ──
  { code: 'ulsan-nam-samsan', name: '울산 남구 삼산동', sido: '울산', lat: 35.5384, lon: 129.3114 },

  // ── 경기 ──
  { code: 'gyeonggi-suwon-ingye', name: '경기 수원시 인계동', sido: '경기', lat: 37.2636, lon: 127.0286 },
  { code: 'gyeonggi-seongnam-pangyo', name: '경기 성남시 백현동(판교)', sido: '경기', lat: 37.3925, lon: 127.1107 },
  { code: 'gyeonggi-seongnam-jeongja', name: '경기 성남시 정자동', sido: '경기', lat: 37.3666, lon: 127.1084 },
  { code: 'gyeonggi-goyang-ilsan', name: '경기 고양시 장항동(일산)', sido: '경기', lat: 37.6584, lon: 126.7706 },
  { code: 'gyeonggi-yongin-dongbaek', name: '경기 용인시 동백동', sido: '경기', lat: 37.2699, lon: 127.1529 },
  { code: 'gyeonggi-bucheon-jung', name: '경기 부천시 중동', sido: '경기', lat: 37.5036, lon: 126.7629 },
  { code: 'gyeonggi-anyang-pyeongchon', name: '경기 안양시 평촌동', sido: '경기', lat: 37.3897, lon: 126.9505 },
  { code: 'gyeonggi-hwaseong-dongtan', name: '경기 화성시 동탄동(반송동)', sido: '경기', lat: 37.2061, lon: 127.0759 },
  { code: 'gyeonggi-paju-unjeong', name: '경기 파주시 운정동(목동동)', sido: '경기', lat: 37.7261, lon: 126.7546 },

  // ── 강원·충청·전라·경상·제주 주요 ──
  { code: 'gangwon-chuncheon-myeongdong', name: '강원 춘천시 조양동(명동)', sido: '강원', lat: 37.8794, lon: 127.7308 },
  { code: 'gangwon-gangneung-gyo', name: '강원 강릉시 교동', sido: '강원', lat: 37.7642, lon: 128.8963 },
  { code: 'gangwon-pyeongchang-daegwallyeong', name: '강원 평창군 대관령면', sido: '강원', lat: 37.6772, lon: 128.7183 },
  { code: 'chungbuk-cheongju-seongan', name: '충북 청주시 성안동', sido: '충북', lat: 36.6353, lon: 127.4897 },
  { code: 'chungnam-cheonan-buldang', name: '충남 천안시 불당동', sido: '충남', lat: 36.8196, lon: 127.1085 },
  { code: 'jeonbuk-jeonju-hanok', name: '전북 전주시 풍남동(한옥마을)', sido: '전북', lat: 35.8156, lon: 127.1531 },
  { code: 'jeonnam-yeosu-jungang', name: '전남 여수시 중앙동', sido: '전남', lat: 34.7378, lon: 127.7458 },
  { code: 'gyeongbuk-pohang-yeongildae', name: '경북 포항시 두호동(영일대)', sido: '경북', lat: 36.0594, lon: 129.3786 },
  { code: 'gyeongnam-changwon-sangnam', name: '경남 창원시 상남동', sido: '경남', lat: 35.2225, lon: 128.6811 },
  { code: 'jeju-jeju-yeon', name: '제주 제주시 연동', sido: '제주', lat: 33.4889, lon: 126.4914 },
  { code: 'jeju-seogwipo-jungmun', name: '제주 서귀포시 중문동', sido: '제주', lat: 33.2448, lon: 126.412 },

  // ── 데모 시나리오 (목업 강제) ──
  { code: 'scenario-heatwave', name: '(시나리오) 폭염', sido: '시나리오', lat: 35.8714, lon: 128.5962, scenario: '대구 동성로(폭염)' },
  { code: 'scenario-coldwave', name: '(시나리오) 한파·강설', sido: '시나리오', lat: 37.6772, lon: 128.7183, scenario: '(시나리오) 한파·강설' },
];

export const DEFAULT_DONG_CODE = 'seoul-gangnam-yeoksam';

const byCode = new Map(DONGS.map((d) => [d.code, d]));

export function findDong(code: string): Dong | undefined {
  return byCode.get(code);
}

/** 시도 목록 (셀렉터 그룹·관리자 지역 범위 선택용) */
export const SIDOS = Array.from(new Set(DONGS.map((d) => d.sido)));
