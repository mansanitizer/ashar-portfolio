import assert from 'node:assert/strict';import {readFileSync,existsSync,readdirSync,statSync} from 'node:fs';import {createHash} from 'node:crypto';import {resolve,join} from 'node:path';
const root=resolve('dist'),files=[];
function walk(dir){for(const f of readdirSync(dir)){const p=join(dir,f);if(statSync(p).isDirectory())walk(p);else files.push(p)}}
walk(root);
const main=readFileSync(join(root,'index.html'),'utf8');
assert(main.includes('Minesweeper')&&main.includes('Control Panel')&&main.includes('No published entries yet.'));
assert(!main.includes('noindex,nofollow'));assert(!main.includes('When a playlist model repeats itself'));assert(!main.includes('Eight seconds in, 0.79 seconds out'));
const bad=[];
for(const p of files.filter(f=>f.endsWith('.html'))){
 const s=readFileSync(p,'utf8');
 for(const m of s.matchAll(/(?:href|src|poster)="(\/[^"#?]*)"/g)){if(m[1].startsWith('//'))continue;let dst=join(root,decodeURIComponent(m[1]));if(existsSync(dst)&&statSync(dst).isDirectory())dst=join(dst,'index.html');if(!existsSync(dst))bad.push([p,m[1]])}
 assert(!s.includes('viewport-proof.html')&&!s.includes('screenshot-export.html'));assert(!s.includes('When a playlist model repeats itself'));assert(!s.includes('Eight seconds in, 0.79 seconds out'))
}
assert.deepEqual(bad,[]);assert(!files.some(p=>/\/blog\/2026|mcp_settings|\/chat\.txt|\/\.env|viewport-proof/.test(p)));
assert.equal(createHash('sha256').update(readFileSync(join(root,'cv.pdf'))).digest('hex'),'e6a44d3181fac9bdbe3634b1d73e25808a5000ab9e37645252b4b98c9dca0508');
console.log(files.filter(p=>p.endsWith('.html')).length,'HTML pages: local links, authentic CV and no draft blog content passed');
