import { defineConfig } from "astro/config";
import { unified } from "@astrojs/markdown-remark";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  site: "https://choidz.github.io",
  integrations: [sitemap()],
  trailingSlash: "ignore",
  // 합친 글의 옛 주소를 남은 글로 넘깁니다.
  redirects: {
    "/blog/git-병합-충돌-해결하기-증상부터-재발-방지까지": "/blog/git-merge-conflict-해결-방법-충돌의-원인과-단계별-해결-절차/",
    "/blog/git-머지-충돌-해결하는-방법과-절차": "/blog/git-merge-conflict-해결-방법-충돌의-원인과-단계별-해결-절차/",
    "/blog/crontab이-실행되지-않는-문제와-해결-방법": "/blog/crontab-실행-안됨-원인과-해결-방법/",
    "/blog/postgresql-데드락-오류-해결-방법": "/blog/postgresql에서-발생하는-데드락-문제-해결-방법/",
    "/blog/웹-접근성-기본-점검-누구나-쉽게-접근할-수-있는-웹사이트-만들기": "/blog/웹-접근성-기본-점검-모든-사용자를-위한-웹사이트-만들기/",
    "/blog/운영-지표-시각화-기준-grafana를-활용한-효과적인-대시보드-설계": "/blog/grafana-대시보드-설계-실무에서의-효과적인-모니터링-전략/",
  },
  // Astro 7 기본값('jsx')은 요소 사이 공백을 없애므로 기존 동작을 유지합니다.
  compressHTML: true,
  // Astro 7 기본 처리기는 한글 뒤의 여는 따옴표를 닫는 따옴표로 바꿉니다.
  markdown: { processor: unified() },
});
