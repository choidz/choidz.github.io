import { existsSync } from "node:fs";
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

const portfolioDraft = {
  name: "local-portfolio",
  hooks: {
    "astro:config:setup"({ command, injectRoute, updateConfig }) {
      const entrypoint = "./review-drafts/portfolio/site/pages/index.astro";
      if (command !== "dev" || !existsSync(new URL(entrypoint, import.meta.url))) return;
      injectRoute({ pattern: "/portfolio", entrypoint });
      const detail = "./review-drafts/portfolio/site/pages/[project].astro";
      if (existsSync(new URL(detail, import.meta.url))) {
        injectRoute({ pattern: "/portfolio/[project]", entrypoint: detail });
      }
      updateConfig({ vite: { define: { "import.meta.env.LOCAL_PORTFOLIO": "true" } } });
    },
  },
};

export default defineConfig({
  site: "https://choidz.github.io",
  integrations: [sitemap(), portfolioDraft],
  trailingSlash: "ignore",
});
