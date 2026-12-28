# CHOIOKI.DEV

Astro 기반 GitHub Pages 기술 블로그입니다.

## Local Commands

Node.js 22.23.4 이상이 필요하며, 배포 환경과 같은 24를 권장합니다.

```bash
npm ci
npm start
npm run build
```

`npm run build` 전에 `public/posts/index.json`과 `public/posts/*.md`를 `src/content/blog`로 동기화합니다.

## Publishing

### Naver Blog Sync

`.github/workflows/auto-post.yml`은 예약 실행 없이 수동으로만 실행됩니다. 수동 실행 시 네이버 블로그 글을 동기화하고 배포합니다.

필요한 Secrets:

- `NAVER_RSS_URL`
- `GIT_USER_NAME`
- `GIT_USER_EMAIL`

### Daily Agent Post

`.github/workflows/daily-agent-post.yml`이 매일 08:00와 18:00 KST에 카테고리를 순환하며 주제를 고르고, OpenAI 웹 검색으로 분야별 공식 문서를 확인한 뒤 글을 생성합니다. 예약 실행은 회차당 1개를 생성하고, 수동 실행은 최대 2개까지 요청할 수 있습니다. 한 글당 웹 검색은 최대 3회이며, 최대 3개 주제를 시도하며 출처·본문 구조 품질 조건을 통과하지 못하면 게시하지 않습니다.

생성 및 검증에 성공하면 워크플로가 `public/posts`와 `public/posts/index.json`을 `master`에 커밋하고, 같은 실행에서 GitHub Pages에 배포합니다. 생성된 글이 없거나 검증·빌드가 실패하면 게시하지 않습니다. 결과와 사용량은 Actions 실행 기록에서 확인할 수 있습니다.

다른 블로그의 이미지는 내려받지 않고, 주제와 카테고리로 만든 자체 SVG 기술 이미지만 사용합니다. 모든 후보가 실패한 회차는 초안을 만들지 않고 GitHub Actions에 기록을 남깁니다.

자동 생성 주제는 DevOps, Linux, Database, Programming, Frontend, AI, Mobile, Error, ElasticSearch, Grafana, Zabbix 분류의 오류 해결 글과 `#Claude활용`, `#GPT활용`, `#Orca활용`, `#AI에이전트`의 활용법 글입니다. 활용법 글은 사이드바에서 `AI활용`으로 묶입니다. 사이트 사이드바도 같은 분류 체계로 기존 글을 묶어 표시합니다.

필요한 Secrets:

- `OPENAI_API_KEY`
- `OPENAI_MODEL` 선택 사항, 기본값은 `gpt-6-luna`

수동 실행할 때는 GitHub Actions의 **Daily Agent Blog Draft** 워크플로에서 category/topic/post_count를 직접 넣을 수 있습니다. `master`에서 실행해야 게시됩니다.

로컬 dry-run:

```bash
npm run agent:post -- --dry-run
```

## Naver Images

네이버 블로그에 올린 이미지를 직접 링크한 글은 다음 명령으로 이미지를 저장소에 내려받고 링크를 바꿉니다.

```bash
npm run images:localize -- --dry-run
npm run images:localize
```

## Legal Pages

앱 개인정보 처리방침·이용약관은 [choidz/privacy-policy](https://github.com/choidz/privacy-policy) 저장소에서 관리합니다. 주소는 `https://choidz.github.io/privacy-policy/` 그대로이며, 이 저장소에 `privacy-policy` 폴더를 다시 만들지 않습니다.
