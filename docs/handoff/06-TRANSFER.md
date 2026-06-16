# 06. 다른 계정으로 이전 (GitHub · Vercel · Supabase)

현재 소유 계정:
- GitHub: **aroundz-io** / 저장소 `todayindex` (Private)
- Vercel: 팀 **aroundz** (`team_buUnOjsye3uBD82rrY9hyJXz`) / 프로젝트 `todayindex` / https://todayindex.vercel.app
- Supabase: 조직 "aroundz-io's Org" (`bleakkjhxthaqpdiflxd`) / 프로젝트 ref `xadjohurjuabubgfmshb`

이전 방식은 두 갈래. **A) 새 계정으로 처음부터 재구성**(권장 — 가장 깔끔, 데이터는 비어서 시작) /
**B) 기존 자산 소유권/멤버 이전**(데이터·배포 유지).

---

## A. 새 계정으로 처음부터 (권장)

새 담당자가 자기 계정으로 독립 운영. 코드는 동일, 인프라만 본인 것으로.

1. **코드 확보**
   - 저장소 접근권이 있으면 clone, 없으면 현 소유자가 ZIP 공유 또는 협업자 초대.
   - 새 GitHub 계정에 빈 저장소 생성 후:
     ```powershell
     git clone https://github.com/aroundz-io/todayindex.git
     cd todayindex
     git remote set-url origin https://github.com/<새계정>/todayindex.git
     git push -u origin main
     ```
2. **Supabase 새 프로젝트**
   - supabase.com → New project(리전 ap-northeast-2 권장) → SQL Editor에서 [03-BACKEND-SUPABASE.md](03-BACKEND-SUPABASE.md)의 전체 SQL 실행.
   - Project Settings → API에서 `URL`과 `anon` 키 확보.
3. **Vercel 새 프로젝트**
   - vercel.com → Add New → Project → 본인 GitHub의 `todayindex` Import (프레임워크 Next.js 자동 인식).
   - Environment Variables에 [05-ENV-SECRETS.md](05-ENV-SECRETS.md)의 변수 입력(새 Supabase URL/anon + 보유 시 KMA/KWeather 키) → Deploy.
4. **첫 관리자 만들기**: 배포 후 `/biz/login`에서 회원가입 → 첫 가입자가 자동 admin.

> 결과: 새 계정이 코드·DB·배포를 100% 독립 소유. 기존 인프라와 무관.

---

## B. 기존 자산을 이전/공유 (데이터·URL 유지)

### GitHub 저장소
- **소유권 이전:** Repo → Settings → General → Danger Zone → "Transfer ownership" → 새 계정/조직 입력.
- **공유만:** Settings → Collaborators → 새 계정 초대(Write/Admin).

### Vercel 프로젝트
- **팀 이전:** 새 담당자를 현재 팀(aroundz)에 멤버 초대(Settings → Members) — 가장 간단.
- **다른 계정 소유로:** 새 계정이 본인 Vercel에서 GitHub 저장소를 새로 Import(위 A-3) 후, 기존 프로젝트는 도메인만 이전하거나 보관. (Vercel은 프로젝트 단건 계정 간 이전 UI가 제한적이라 재Import가 현실적.)
- env 변수는 프로젝트 간 자동 이전 안 됨 → [05-ENV-SECRETS.md] 보고 새로 입력.

### Supabase 프로젝트
- **조직 멤버 초대:** Dashboard → Organization → Members → Invite (새 계정에 권한 부여) — 데이터·키 그대로 유지.
- **조직 간 이전:** Project Settings → General → "Transfer project" (대상 조직 필요, 결제 상태에 따라 제약 가능).
- 데이터까지 새 프로젝트로 복제하려면: `pg_dump`/Supabase CLI로 덤프 → 새 프로젝트에 restore. (현재 운영 데이터가 비어 있으면 A 방식이 더 빠름.)

---

## 이전 후 체크리스트
- [ ] `npm install && npm run build` 통과
- [ ] `.env.local`(로컬)·Vercel env(운영)에 Supabase URL/anon 입력 → `/biz/login` 회원가입 동작
- [ ] 첫 가입 계정이 admin인지 확인(`/biz`에서 캠페인 생성 가능)
- [ ] (키 있으면) `/api/weather` `source`가 kma/kweather로 전환되는지
- [ ] 커스텀 도메인 쓰면 Vercel Domains 재설정
- [ ] 새 세션 Claude에게: 루트 `CLAUDE.md` + `docs/handoff/` 읽히고 [00-STATUS.md]의 '다음 작업'부터 진행

## 참고 — 자산 식별자
| 자산 | 식별자 |
|---|---|
| GitHub | aroundz-io/todayindex |
| Vercel team | aroundz (`team_buUnOjsye3uBD82rrY9hyJXz`) |
| Vercel project | todayindex (`prj_KWdc6vE3v7QLxGlvovBiMcitBTvc`) |
| Supabase org | bleakkjhxthaqpdiflxd |
| Supabase project | xadjohurjuabubgfmshb (ap-northeast-2) |
| 케이웨더 문서 | `I:\### Project ###\개발 소스\KW_기상API_OpenAPI_20250929_전체.pdf` |
