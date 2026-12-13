import { existsSync } from 'node:fs';
import { build } from 'astro';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const folder = fileURLToPath(new URL('.', import.meta.url));
const outDir = path.join(folder, 'output');
// A fresh checkout uses the committed screenshots without access to local app folders.
if (existsSync(path.join(folder, 'capture-paths.json'))) await import('./sync.mjs');
await build({
  configFile: false,
  srcDir: path.join(folder, 'site'),
  publicDir: path.join(folder, 'empty'),
  outDir,
  build: { inlineStylesheets: 'always' },
  vite: { build: { assetsInlineLimit: 0 } }
});
const source = await readFile(path.join(outDir,'index.html'), 'utf8');
const asURI = async (file,mime) => 'data:' + mime + ';base64,' + (await readFile(file)).toString('base64');
const font = await asURI('node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2','font/woff2');
let result = source.replace(/@font-face\s*\{[^}]*\}/g, '').replace('</head>', '<style>@font-face{font-family:"Pretendard Variable";font-style:normal;font-weight:45 920;src:url('+font+') format("woff2")}</style></head>');
// Keep each gallery image in the portable file once, even when used by multiple covers.
const assets = {};
for (const [,url] of source.matchAll(/src="(images\/[^"]+)"/g)) {
  const mime = {'.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp'}[path.extname(url)];
  assets[url] ??= await asURI(path.join(folder,url),mime);
}
result = result.replace(/ src="(images\/[^"]+)"/g,' data-file="$1"')
  .replace('</body>', () => `<script>
    const assets = ${JSON.stringify(assets)};
    for (const el of document.querySelectorAll("img[data-file]")) el.src = assets[el.dataset.file];
    for (const el of document.querySelectorAll("[data-gallery] [data-src]")) el.dataset.src = assets[el.dataset.src];
  </script></body>`);
result = result.replaceAll('src="projects.svg"', 'src="'+await asURI('src/drafts/projects.svg','image/svg+xml')+'"');
result = result.replace('aria-current="page"', '').replaceAll('href="/"','href="https://choidz.github.io/"').replaceAll('href="/favicon.ico"','href="data:,"');
const localPreview = path.resolve('../CHOI.DEV-미리보기');
const output = path.join(existsSync(localPreview) ? localPreview : outDir, 'portfolio.html');
await writeFile(output,result);
console.log('Offline preview ready', output);
