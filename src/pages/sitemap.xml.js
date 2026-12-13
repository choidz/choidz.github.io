import { getPostUrl } from "../lib/posts.js";

const articles = import.meta.glob("../content/blog/*.md", { eager: true });
const appPages = import.meta.glob("./apps/**/*.astro");

export function GET({ site }) {
  const paths = [
    "/", "/blog/",
    ...Object.keys(appPages).map(file => file.slice(1).replace(/(?:\/index)?\.astro$/, "/")),
    ...Object.values(articles).filter(p => !p.frontmatter.draft).map(p => getPostUrl(p.frontmatter.slug))
  ];
  const entries = paths.map(path => {
    const url = new URL(path, site).href.replaceAll("&", "&amp;");
    return "<url><loc>" + url + "</loc></url>";
  });
  return new Response([
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries, "</urlset>"
  ].join("\n"), {
    headers: { "Content-Type": "application/xml; charset=utf-8" }
  });
}
