/* A restrained, optional layer of motion; all information works without it. */
document.documentElement.classList.add("js");
const $=s=>document.querySelector(s);
const menu=$("#menu-switch"),nav=$("#site-nav"),motion=matchMedia("(prefers-reduced-motion: reduce)");
function closeMenu(){
 nav?.classList.remove("is-open");
 menu?.setAttribute("aria-expanded","false");
 if(menu) menu.textContent="Menu";
}
menu?.addEventListener("click",()=>{
 const open=menu.getAttribute("aria-expanded")!=="true";
 menu.setAttribute("aria-expanded",String(open));
 nav.classList.toggle("is-open",open);
 menu.textContent=open?"Close":"Menu";
});
nav?.addEventListener("click",closeMenu);
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&menu?.getAttribute("aria-expanded")==="true"){closeMenu();menu.focus();}});
if("IntersectionObserver" in window&&!motion.matches){
 const reveal=new IntersectionObserver(entries=>entries.forEach(entry=>{
   if(entry.isIntersecting){entry.target.classList.add("entered");reveal.unobserve(entry.target)}
 }),{threshold:0.09});
 document.querySelectorAll(".section-head,.kyc-feature,.work-achievement,.case-tile,.build-feature,.builds-group,.note-row,.podcast,.story-copy").forEach(el=>{el.classList.add("reveal");reveal.observe(el)});
 const active=new Set(),depth=[...document.querySelectorAll("[data-depth]")];
 let scheduled=false;
 const update=()=>{scheduled=false;if(motion.matches){depth.forEach(el=>el.style.removeProperty("--drift"));return}active.forEach(el=>{
   const r=el.getBoundingClientRect(),y=Math.max(-6,Math.min(6,(innerHeight*.5-r.top-r.height*.5)*.016));
   el.style.setProperty("--drift",y.toFixed(1)+"px");
 })};
 const observer=new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?active.add(e.target):active.delete(e.target));update()});
 depth.forEach(el=>observer.observe(el));
 window.addEventListener("scroll",()=>{if(!scheduled&&!motion.matches&&active.size){scheduled=true;requestAnimationFrame(update)}},{passive:true});
 motion.addEventListener("change",update);
 if(matchMedia("(hover: hover) and (pointer: fine)").matches){
   depth.forEach(el=>{
     el.addEventListener("pointermove",e=>{if(motion.matches)return;const r=el.getBoundingClientRect(); if(!r.width||!r.height)return;el.style.setProperty("--tilt-x",((.5-(e.clientY-r.top)/r.height)*3).toFixed(2)+"deg");el.style.setProperty("--tilt-y",(((e.clientX-r.left)/r.width-.5)*4).toFixed(2)+"deg")})
     el.addEventListener("pointerleave",()=>{el.style.removeProperty("--tilt-x");el.style.removeProperty("--tilt-y")})
   })
 }
}
