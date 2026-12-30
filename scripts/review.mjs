// VISUAL_DIR=/tmp/portfolio-review CHROME_PATH=/path/to/chrome node scripts/review.mjs
// Local preview only, no forms or external media requests.
import {chromium} from "@playwright/test";
import {mkdirSync} from "node:fs";
const dir=process.env.VISUAL_DIR||"/tmp/portfolio-review";
const base=process.env.PREVIEW_URL||"http://127.0.0.1:4173";
if(!["127.0.0.1","localhost"].includes(new URL(base).hostname)) throw Error("Review only a local preview");
mkdirSync(dir,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:["--no-sandbox","--disable-dev-shm-usage"]});
try {
 for(const [device,width,height] of [["desktop",1440,1000],["mobile",390,844],["small",320,740]]){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,reducedMotion:"reduce"});
  const errors=[]; page.on("pageerror",e=>errors.push(String(e)));
  await page.route(/https?:\/\/(?!127\.0\.0\.1:|localhost:)/,r=>r.abort());
  for(const [tag,path] of [["home","/"],["case","/projects/work-ux-enhancement.html"],["projects","/playground.html"],["blog","/blog.html"],["article","/blog/2026-12-30-the-console-on-my-desk.html"],["gg","/projects/gg-eink.html"]]){
    await page.goto(base+path);
    await page.evaluate(async()=>{
      await document.fonts.ready;
      const imgs=[...document.images];imgs.forEach(i=>i.loading="eager");
      await Promise.all(imgs.map(i=>i.decode().catch(()=>{})));
    });
    if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)) throw Error("Horizontal overflow "+device+" "+path);
    await page.screenshot({path:dir+"/"+device+"-"+tag+".png"});
    if(tag==="home"){
      await page.screenshot({path:dir+"/"+device+"-full.png",fullPage:true});
      if(device==="desktop"||device==="mobile"){
        for(const [label,selector] of [["work","#work"],["builds","#projects"],["about","#about"],["podcast","#nextleap"],["notes","#notes"]]){
          await page.locator(selector).screenshot({path:dir+"/"+device+"-"+label+".png",style:".mast{position:relative!important}"});
        }
      }
    }
  }
  if(errors.length)throw Error(errors.join("\n"));
  await page.close();
 }
}finally{await browser.close()}
