# Kakao AdFit Monetization

## 원칙

- 꿈 검색, 저장, 공유, 관련 꿈 탐색을 방해하지 않는다.
- AdFit 광고는 한 페이지에 4개 이상 렌더링하지 않는다.
- 광고단위 ID는 소스에 하드코딩하지 않고 `PUBLIC_ADFIT_*` 환경변수로만 주입한다.
- localhost, `127.0.0.1`, Render 임시 도메인, preview 호스트, 허용 호스트 외 도메인에서는 AdFit SDK를 로드하지 않는다.
- 모바일/데스크톱 광고 `ins.kakao_ad_area`는 클라이언트에서 breakpoint를 한 번 판정한 뒤 하나만 만든다.
- 검색어 입력, 검색 결과 변경, 저장, 공유, 관련 꿈 클릭으로 광고를 다시 요청하지 않는다.
- 자동 광고 새로고침은 코드로 구현하지 않는다. 향후 검토가 필요하면 AdFit 관리 화면에서 120초 이상부터 비교한다.
- 실제 광고를 직접 클릭해서 테스트하지 않는다. DOM, Network, iframe 생성 여부와 AdFit 콘솔 미리보기로만 확인한다.

## 페이지별 광고 개수

| 페이지 | 최대 개수 | 적용 |
| --- | ---: | --- |
| `/` | 2 | `home.afterSearch`, `home.betweenSections` |
| `/dream/` | 3 | `directory.afterSearch`, `directory.mid`, `directory.lower` |
| `/category/[slug]/` | 1 | `category.mid` |
| `/dream/[slug]/` standard | 2 | `detail.afterSummary`, `detail.afterScenarios` |
| `/dream/[slug]/` long | 3 | standard 2개 + `detail.afterFaq` |
| `/bookmarks/` | 0 | 저장 목록과 버튼 주변 광고 금지 |
| `/about/`, `/privacy/`, 404 | 0 | 안내/오류 페이지 광고 금지 |

## Placement 위치와 규격

| Placement | 위치 | Mobile | Desktop |
| --- | --- | --- | --- |
| `home.afterSearch` | 홈 검색 컴포넌트 전체 이후, 주제별 탐색 전 | 320x100 | 728x90 |
| `home.betweenSections` | 8개 카테고리 카드 grid 이후, 대표 꿈 섹션 전 | 300x250 | 728x90 |
| `directory.afterSearch` | `/dream/` 검색 컴포넌트 이후, 첫 카테고리 전 | 320x100 | 728x90 |
| `directory.mid` | 세 번째 카테고리 섹션 종료 후 | 300x250 | 300x250 |
| `directory.lower` | 여섯 번째 카테고리 섹션 종료 후 | 320x100 | 728x90 |
| `category.mid` | 첫 4개 꿈 카드 grid와 나머지 5개 grid 사이 | 300x250 | 728x90 |
| `detail.afterSummary` | 핵심 관점, 밝게 볼 흐름, 돌아볼 긴장 이후 | 320x100 | 728x90 |
| `detail.afterScenarios` | 네 가지 상황별 의미 전체 이후 | 300x250 | 300x250 |
| `detail.afterFaq` | long 상세에서 FAQ 이후, 관련 꿈 섹션 전 | 320x100 | 728x90 |
| `detail.side` | 1280px 이상 상세 aside 열, 기본 비활성 | 없음 | 160x600 |

## 환경변수

Astro 정적 빌드이므로 환경변수 변경 뒤에는 반드시 재빌드와 재배포가 필요하다.

```env
PUBLIC_ADFIT_ENABLED=false
PUBLIC_ADFIT_ALLOWED_HOSTS=dreamsignal.co.kr,www.dreamsignal.co.kr
PUBLIC_ADFIT_DETAIL_THIRD_ENABLED=false
PUBLIC_ADFIT_DESKTOP_SIDE_RAIL_ENABLED=false

PUBLIC_ADFIT_HOME_AFTER_SEARCH_M_320X100=DAN-REPLACE-ME
PUBLIC_ADFIT_HOME_AFTER_SEARCH_D_728X90=DAN-REPLACE-ME
PUBLIC_ADFIT_HOME_BETWEEN_SECTIONS_M_300X250=DAN-REPLACE-ME
PUBLIC_ADFIT_HOME_BETWEEN_SECTIONS_D_728X90=DAN-REPLACE-ME

PUBLIC_ADFIT_DIRECTORY_AFTER_SEARCH_M_320X100=DAN-REPLACE-ME
PUBLIC_ADFIT_DIRECTORY_AFTER_SEARCH_D_728X90=DAN-REPLACE-ME
PUBLIC_ADFIT_DIRECTORY_MID_M_300X250=DAN-REPLACE-ME
PUBLIC_ADFIT_DIRECTORY_MID_D_300X250=DAN-REPLACE-ME
PUBLIC_ADFIT_DIRECTORY_LOWER_M_320X100=DAN-REPLACE-ME
PUBLIC_ADFIT_DIRECTORY_LOWER_D_728X90=DAN-REPLACE-ME

PUBLIC_ADFIT_CATEGORY_MID_M_300X250=DAN-REPLACE-ME
PUBLIC_ADFIT_CATEGORY_MID_D_728X90=DAN-REPLACE-ME

PUBLIC_ADFIT_DETAIL_AFTER_SUMMARY_M_320X100=DAN-REPLACE-ME
PUBLIC_ADFIT_DETAIL_AFTER_SUMMARY_D_728X90=DAN-REPLACE-ME
PUBLIC_ADFIT_DETAIL_AFTER_SCENARIOS_M_300X250=DAN-REPLACE-ME
PUBLIC_ADFIT_DETAIL_AFTER_SCENARIOS_D_300X250=DAN-REPLACE-ME
PUBLIC_ADFIT_DETAIL_AFTER_FAQ_M_320X100=DAN-REPLACE-ME
PUBLIC_ADFIT_DETAIL_AFTER_FAQ_D_728X90=DAN-REPLACE-ME

PUBLIC_ADFIT_DETAIL_SIDE_D_160X600=DAN-REPLACE-ME
```

Render에서는 서비스의 Environment 탭에 위 값을 입력한다. Blueprint의 `render.yaml`은 기본적으로 `PUBLIC_ADFIT_ENABLED=false`만 둔다. 실제 광고단위 ID를 입력하고 `PUBLIC_ADFIT_ENABLED=true`로 바꾼 뒤 재배포한다.

## AdFit 콘솔 광고단위 권장 이름

- `dreamsignal_home_after_search_m_320x100`
- `dreamsignal_home_after_search_d_728x90`
- `dreamsignal_home_between_sections_m_300x250`
- `dreamsignal_home_between_sections_d_728x90`
- `dreamsignal_directory_after_search_m_320x100`
- `dreamsignal_directory_after_search_d_728x90`
- `dreamsignal_directory_mid_m_300x250`
- `dreamsignal_directory_mid_d_300x250`
- `dreamsignal_directory_lower_m_320x100`
- `dreamsignal_directory_lower_d_728x90`
- `dreamsignal_category_mid_m_300x250`
- `dreamsignal_category_mid_d_728x90`
- `dreamsignal_detail_after_summary_m_320x100`
- `dreamsignal_detail_after_summary_d_728x90`
- `dreamsignal_detail_after_scenarios_m_300x250`
- `dreamsignal_detail_after_scenarios_d_300x250`
- `dreamsignal_detail_after_faq_m_320x100`
- `dreamsignal_detail_after_faq_d_728x90`
- `dreamsignal_detail_side_d_160x600`

## Standard와 Long

현재 72개 꿈 상세 페이지는 모두 `standard`로 본다. `long`은 꿈 데이터에 `adLayout: "long"`이 있고, 공통 문구가 아닌 고유 FAQ 3개 이상과 충분한 고유 본문이 있을 때만 쓴다. 광고 때문에 키워드 치환 문장이나 얇은 페이지를 대량 생성하지 않는다.

## 대체 광고와 보고서

대체 광고는 코드가 아니라 AdFit 광고단위 설정에서 지정한다. 대체 소재는 해당 광고단위와 같은 크기로 등록한다.

배포 후 14일과 28일 단위로 다음을 비교한다.

- AdFit 광고단위별 요청 수, 노출 수, 예상 적립금
- 홈, 목록, 카테고리, 상세 페이지별 GA4 세션과 주요 클릭
- 상세 페이지의 관련 꿈 클릭률
- 광고가 없는 `/bookmarks/`, `/privacy/`의 이탈 변화
- 모바일/데스크톱별 CLS와 가로 스크롤 여부

수익 증가율은 실제 트래픽과 AdFit 보고서가 쌓인 뒤 판단한다.

## 참고

- https://adfit.github.io/wiki/web-guide/
- https://github.com/adfit/adfit-web-sdk
- https://adfit.kakao.com/web/html/use_kakao.html
- https://adfit.kakao.com/web/html/stipulation_kakao.html
- https://kakaobusiness.gitbook.io/main/partner/adfit/start/ad-manage
- https://kakaobusiness.gitbook.io/main/partner/adfit/start/report
