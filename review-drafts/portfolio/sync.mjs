// Local-only. Only include explicitly selected screenshots from each portfolio.json.
import { readFile, writeFile, mkdir, realpath } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createHash } from 'node:crypto';
import sharp from 'sharp';
const root = fileURLToPath(new URL('.', import.meta.url));
const paths = JSON.parse(await readFile(path.join(root, 'capture-paths.json'), 'utf8'));
const target = path.join(root, 'images');
await mkdir(target, { recursive:true });
const captures = {};
const files = [];
for (const [key, dir] of Object.entries(paths)) {
  if (!/^[a-z0-9-]+$/.test(key)) throw Error('Invalid project name');
  const base = await realpath(dir);
  const { photos } = JSON.parse(await readFile(path.join(base,'portfolio.json'),'utf8'));
  if (!photos?.length) throw Error('Empty list for '+key);
  captures[key] = [];
  for (const [file,caption] of photos) {
    const source = await realpath(path.resolve(base,file));
    const rel = path.relative(base,source);
    if (rel.startsWith('..') || path.isAbsolute(rel) || !caption.trim()) throw Error('Invalid selection: '+file);
    const data = await readFile(source);
    const ext = path.extname(source).toLowerCase();
    if (!(ext==='.png' && data.subarray(0,8).toString('hex')==='89504e470d0a1a0a') &&
        !(ext==='.jpg' && data.subarray(0,3).toString('hex')==='ffd8ff')) throw Error('Expected PNG or JPG: '+file);
    const hash = createHash('sha256').update(data).digest('hex').slice(0,16);
    const name = key+'-'+hash+ext;
    files.push([name,data]);
    captures[key].push([name,caption]);
  }
}
for (const [name,data] of files) {
  try { await writeFile(path.join(target,name),data,{flag:'wx'}); }
  catch(e) { if(e.code !== 'EEXIST' || !(await readFile(path.join(target,name))).equals(data)) throw e; }
  const preview = path.join(target, name + '.webp');
  if (!await realpath(preview).catch(()=>null)) {
    await sharp(data).rotate().resize({width:1120,height:960,fit:'inside',withoutEnlargement:true})
      .webp({quality:92}).toFile(preview);
  }
}
const output = 'export default '+JSON.stringify(captures,null,2)+';\n';
const file = path.join(root,'captures.mjs');
if (await readFile(file,'utf8').catch(()=>null) !== output) await writeFile(file,output);
console.log('Selected '+files.length+' screenshots across '+Object.keys(captures).length+' projects.');
