import {cpSync,existsSync,mkdirSync,readdirSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';

const root=fileURLToPath(new URL('../',import.meta.url));
const sub=join(root,'portfolio98');
const output=join(root,'dist');
const legacy=join(root,'legacy-dist');

/* Only this reviewed static portfolio and its explicitly listed media are emitted. */
rmSync(join(sub,'dist'),{recursive:true,force:true});
execFileSync(process.execPath,[join(sub,'build.mjs')],{cwd:sub,stdio:'inherit'});
rmSync(output,{recursive:true,force:true});mkdirSync(output,{recursive:true});
cpSync(join(sub,'dist'),output,{recursive:true});

/* Keep existing public companion routes and their runtime assets; no previous
   portfolio HTML or old blog body is copied into the output. */
if(!process.argv.includes('--portfolio-only')){
 execFileSync(process.execPath,[join(root,'node_modules/vite/bin/vite.js'),'build','--config',join(root,'vite.legacy.config.mjs')],{cwd:root,stdio:'inherit'});
 for(const asset of ['game.html','prep.html','assets'])cpSync(join(legacy,asset),join(output,asset),{recursive:true});
 for(const asset of ['favicon.svg','favicon-light.svg','favicon.ico','favicon-16x16.png','favicon-32x32.png','apple-touch-icon.png','android-chrome-192x192.png','android-chrome-512x512.png','manifest.json','game-og-image.png','game-og-image.svg','liquide_interview.csv']){
  const src=join(root,'public',asset);if(existsSync(src))cpSync(src,join(output,asset));
 }
}

/* Public indexing reflects the new website; an old unpublished-blog path is
   intentionally absent and redirected by Netlify. */
const routes=['','blog.html','playground.html',...readdirSync(join(output,'projects')).filter(p=>p.endsWith('.html')).map(p=>'projects/'+p)];
for(const path of routes){
 const file=join(output,path||'index.html'),html=readFileSync(file,'utf8');
 writeFileSync(file,html.replace('</head>','<link rel="canonical" href="https://www.ashar.site/'+path+'"><link rel="alternate" type="application/rss+xml" title="Ashar Rai Mujeeb · Blog" href="/feed.xml"></head>'));
}
writeFileSync(join(output,'robots.txt'),'User-agent: *\nAllow: /\nSitemap: https://www.ashar.site/sitemap.xml\n');
writeFileSync(join(output,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+routes.map(p=>'<url><loc>https://www.ashar.site/'+p+'</loc></url>').join('')+'</urlset>\n');
console.log('Built approved Windows 98 portfolio at dist/');
