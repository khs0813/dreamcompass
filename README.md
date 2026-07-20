# 꿈결사전 (dream-compass)

DB와 서버 없이 동작하는 모바일 우선 꿈해몽 검색 사전입니다. Astro가 72개 꿈 상징 페이지와 8개 카테고리 페이지를 정적 HTML로 생성합니다.

## 주요 기능

- 72개 핵심 꿈 상징과 8개 주제별 랜딩 페이지
- 이름·별칭을 포함하는 클라이언트 검색
- 상황별 해석, 밝게 볼 흐름, 주의해서 볼 흐름, 자기성찰 질문
- 꿈해몽 저장과 최근 본 페이지
- localStorage 기반으로 서버 전송 없음
- PWA 설치와 오프라인 재접속
- canonical, Open Graph, sitemap, robots.txt, JSON-LD
- iPhone safe-area, 16px 폼 글꼴, 모바일 하단 빠른 메뉴

## 실행

```bash
npm ci
npm run dev
```

프로덕션 빌드:

```bash
npm run build
```

## Render

프로젝트를 독립 저장소 루트에 올리고 `render.yaml`을 Blueprint로 적용하거나 Static Site를 직접 만듭니다.

```text
Build Command: npm ci && npm run build
Publish Directory: ./dist
```

커스텀 도메인을 연결한 뒤 환경변수를 설정하고 재배포합니다.

```env
SITE_URL=https://dreamsignal.co.kr
PUBLIC_GOOGLE_SITE_VERIFICATION=google-search-console-token
PUBLIC_NAVER_SITE_VERIFICATION=naver-search-advisor-token
PUBLIC_GA_ID=G-XXXXXXXXXX
```

선택 환경변수는 `.env.example`을 참고하십시오.

Kakao AdFit 광고는 기본 비활성 상태입니다. 광고단위 ID는 소스에 커밋하지 말고 Render 환경변수에 `PUBLIC_ADFIT_*` 값으로 입력한 뒤 재빌드해야 합니다. 배치와 운영 기준은 `docs/adfit-monetization.md`를 참고하십시오.

## 콘텐츠 수정

- 꿈 데이터: `src/data/dreams.json`
- 카테고리: `src/data/categories.json`
- 검색 인덱스는 빌드 전에 `scripts/prepare-data.mjs`가 생성합니다.
- `npm run validate`로 중복 slug, 누락 필드, 관련 링크를 검사합니다.

## 저장 제한

저장 목록과 최근 본 꿈은 현재 브라우저의 localStorage에만 남습니다. 계정, 기기 간 동기화, 서버 백업은 제공하지 않습니다.
