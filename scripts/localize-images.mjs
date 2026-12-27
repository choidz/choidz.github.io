// 글에 직접 링크된 네이버 이미지를 public/images/posts로 내려받고 링크를 바꿉니다.
// 다른 사람의 블로그 이미지일 수 있는 velog 등은 건드리지 않고 목록만 보여줍니다.
import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";

const dryRun = process.argv.includes("--dry-run");
const postsDir = path.join(process.cwd(), "public", "posts");
const imagesDir = path.join(process.cwd(), "public", "images", "posts");
const EXTENSIONS = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "image/gif": "gif" };
const IMAGE_PATTERN = /!\[[^\]]*\]\((https?:\/\/[^)\s]+)\)/g;

function downloadUrl(link) {
  const url = new URL(link);
  // dthumb 주소는 원본 이미지 주소를 src 파라미터로 감싸고 있습니다.
  if (url.hostname === "dthumb-phinf.pstatic.net") {
    const source = url.searchParams.get("src")?.replace(/^"|"$/g, "");
    if (source) return source;
  }
  return link;
}

async function download(link) {
  const response = await fetch(downloadUrl(link), { signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const type = (response.headers.get("content-type") || "").split(";")[0].trim();
  const extension = EXTENSIONS[type];
  if (!extension) throw new Error(`지원하지 않는 형식: ${type || "없음"}`);
  const data = Buffer.from(await response.arrayBuffer());
  if (!data.length) throw new Error("빈 파일");
  return { data, extension };
}

let replaced = 0;
let failed = 0;
const skipped = [];

for (const file of (await readdir(postsDir)).filter((name) => name.endsWith(".md")).sort()) {
  const filePath = path.join(postsDir, file);
  const original = await readFile(filePath, "utf8");
  const links = [...new Set([...original.matchAll(IMAGE_PATTERN)].map((match) => match[1]))];
  let markdown = original;

  for (const link of links) {
    if (!new URL(link).hostname.endsWith(".pstatic.net")) {
      skipped.push(`${file}: ${link}`);
      continue;
    }
    if (dryRun) {
      console.log(`[dry-run] ${file}: ${downloadUrl(link)}`);
      replaced += 1;
      continue;
    }
    try {
      const { data, extension } = await download(link);
      const hash = createHash("sha256").update(link).digest("hex").slice(0, 8);
      const name = `${file.slice(0, -3)}-naver-${hash}.${extension}`;
      await mkdir(imagesDir, { recursive: true });
      await writeFile(path.join(imagesDir, name), data);
      markdown = markdown.replaceAll(`](${link})`, `](/images/posts/${name})`);
      replaced += 1;
    } catch (error) {
      failed += 1;
      console.error(`[실패] ${file}: ${link} (${error.message})`);
    }
  }

  if (markdown !== original) await writeFile(filePath, markdown, "utf8");
}

console.log(`${dryRun ? "대상" : "교체"} ${replaced}개, 실패 ${failed}개, 건너뜀 ${skipped.length}개`);
for (const item of skipped) console.log(`[건너뜀] ${item}`);
if (failed) process.exitCode = 1;
