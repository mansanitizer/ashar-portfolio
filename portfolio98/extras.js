import {MineGame,LEVELS} from './mine-engine.mjs';
const $=id=>document.getElementById(id);
const storage={get(key,fallback){try{const v=localStorage.getItem(key);return v===null?fallback:JSON.parse(v)??fallback}catch{return fallback}},set(key,value){try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}}};
const prefsKey='ashar98-display-v2', defaults={wallpaper:'teal',crt:false,large:false,saver:'logo',idle:0,sound:false},colors={teal:'#008080',blue:'#244a7c',slate:'#58626b',plum:'#64465c',green:'#315e45'};
const raw=storage.get(prefsKey,{}),settings={...defaults,...(raw&&typeof raw==='object'?raw:{})};
settings.wallpaper=Object.hasOwn(colors,settings.wallpaper)?settings.wallpaper:'teal';settings.saver=['logo','stars','pipes'].includes(settings.saver)?settings.saver:'logo';settings.idle=[0,1,3,5,10].includes(Number(settings.idle))?Number(settings.idle):0;for(const key of ['crt','large','sound'])settings[key]=settings[key]===true;
let soundContext;
function beep(hz=440){if(!settings.sound)return;try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;soundContext ||= new AC();const ctx=soundContext;if(ctx.state==='suspended')ctx.resume().catch(()=>{});const osc=ctx.createOscillator(),gain=ctx.createGain();osc.type='triangle';osc.frequency.value=hz;gain.gain.setValueAtTime(.0001,ctx.currentTime);gain.gain.exponentialRampToValueAtTime(.025,ctx.currentTime+.008);gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+.055);osc.connect(gain).connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+.06)}catch{}}
function applyPrefs(){
 document.documentElement.style.setProperty('--teal',colors[settings.wallpaper]);document.documentElement.style.setProperty('--desk-shadow',colors[settings.wallpaper]==='#008080'?'#005b5b':'#0005');document.body.classList.toggle('crt-on',settings.crt);document.body.classList.toggle('large-type',settings.large);document.querySelector('meta[name="theme-color"]')?.setAttribute('content',colors[settings.wallpaper]);
 for(const [id,key] of [['wallpaper','wallpaper'],['saver-type','saver'],['saver-idle','idle'],['crt-setting','crt'],['font-setting','large'],['sound-setting','sound']]){const el=$(id);if(el){if(el.type==='checkbox')el.checked=settings[key];else el.value=String(settings[key])}}
}
applyPrefs();
let lastInput=Date.now(),animation=0,previousFocus=null;
const dialog=$('screensaver'),canvas=$('saver-canvas'),ctx=canvas?.getContext('2d'),motion=window.matchMedia('(prefers-reduced-motion: reduce)');
function changed(){
 applyPrefs();const persisted=storage.set(prefsKey,settings);if($('settings-status'))$('settings-status').textContent=persisted?'Settings saved on this device.':'Settings applied for this visit.';lastInput=Date.now();beep(520)
}
for(const [id,key] of [['wallpaper','wallpaper'],['saver-type','saver'],['saver-idle','idle'],['crt-setting','crt'],['font-setting','large'],['sound-setting','sound']])$(id)?.addEventListener('change',e=>{settings[key]=e.target.type==='checkbox'?e.target.checked:key==='idle'?Number(e.target.value):e.target.value;changed()});
$('reset-settings')?.addEventListener('click',()=>{Object.assign(settings,defaults);changed()});
let saverFrame,previousTick=0,saverW=0,saverH=0;
function initCanvas(){if(!canvas||!ctx)return;const r=canvas.getBoundingClientRect();saverW=Math.max(1,r.width);saverH=Math.max(1,r.height);const dpr=Math.min(2,window.devicePixelRatio||1);canvas.width=Math.round(saverW*dpr);canvas.height=Math.round(saverH*dpr);ctx.setTransform(dpr,0,0,dpr,0,0)}
const palette=['#00d3bf','#516fff','#f7c737','#f36d49','#9fe371','#b779f2'];
function makeScene(mode){
 initCanvas();previousTick=0;
 const W=saverW,H=saverH;
 if(mode==='logo'){let x=Math.max(0,W*.2),y=H*.27,vx=95,vy=72,scale=Math.min(1.35,Math.max(.65,W/440)),w=178*scale,h=84*scale;
 return (t,dt)=>{x+=vx*dt;y+=vy*dt;if(x<=0||x>=W-w){x=Math.max(0,Math.min(W-w,x));vx*=-1}if(y<=0||y>=H-h){y=Math.max(0,Math.min(H-h,y));vy*=-1}ctx.fillStyle='#050817';ctx.fillRect(0,0,W,H);ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(scale,scale);ctx.fillStyle='#081c30';ctx.fillRect(3,3,172,80);ctx.lineWidth=2;ctx.strokeStyle='#88f3e3';ctx.strokeRect(1,1,173,80);ctx.fillStyle='#16385e';ctx.fillRect(5,5,165,72);ctx.fillStyle='#fff';ctx.font='bold 50px monospace';ctx.fillText('ARM',17,55);for(let i=0;i<3;i++){ctx.fillStyle=palette[i];ctx.fillRect(140,14+i*17,20,12)}ctx.fillStyle='#8de7d2';ctx.font='bold 12px monospace';ctx.fillText('ASHAR / 98',20,72);ctx.restore()}}
 if(mode==='stars'){const stars=Array.from({length:140},()=>({x:(Math.random()-.5)*2,y:(Math.random()-.5)*2,z:.1+Math.random()*.9,sz:.4+Math.random()*1.3}));
 return (t,dt)=>{ctx.fillStyle='#000014';ctx.fillRect(0,0,W,H);const k=.57*Math.min(W,H);for(const st of stars){st.z-=dt*.25;if(st.z<.04){st.z=1;st.x=(Math.random()-.5)*2;st.y=(Math.random()-.5)*2}const x=W/2+st.x*k/st.z,y=H/2+st.y*k/st.z,r=Math.min(3,st.sz/st.z);if(x<0||x>W||y<0||y>H){st.z=1;continue}ctx.fillStyle=st.z>.6?'#809ad3':'#e4f1ff';ctx.fillRect(x,y,r,r)}}}
 const step=Math.max(22,Math.min(W,H)/18),paths=[];let x=Math.floor(W/step/2)*step,y=Math.floor(H/step/2)*step,prev=-1,age=0,acc=0;
 const add=()=>{const candidates=[[step,0],[-step,0],[0,step],[0,-step]].map(([dx,dy],i)=>({x:x+dx,y:y+dy,i})).filter(p=>p.x>step/2&&p.x<W-step/2&&p.y>step/2&&p.y<H-step/2&&p.i!==(prev^1));if(!candidates.length||age>90){x=Math.floor((W*.2+Math.random()*W*.6)/step)*step;y=Math.floor((H*.2+Math.random()*H*.6)/step)*step;age=0;prev=-1;return}const next=candidates[Math.floor(Math.random()*candidates.length)];paths.push({x,y,xx:next.x,yy:next.y,col:palette[Math.floor(age/12)%palette.length]});if(paths.length>190)paths.shift();x=next.x;y=next.y;prev=next.i;age++};
 for(let i=0;i<65;i++)add();
 return (t,dt)=>{acc+=dt;if(acc>.18){add();acc=0}ctx.fillStyle='#000917';ctx.fillRect(0,0,W,H);ctx.lineCap='round';for(const p of paths){for(const [width,color] of [[step*.46,p.col],[step*.21,'#ffffff33']]){ctx.lineWidth=width;ctx.strokeStyle=color;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.xx,p.yy);ctx.stroke()}}}
}
function animate(t=0){if(!dialog?.open||!ctx||document.visibilityState==='hidden')return;const dt=previousTick?Math.max(0,Math.min(.06,(t-previousTick)/1000)):0;previousTick=t;saverFrame?.(t,motion.matches?0:dt);if(!motion.matches)animation=requestAnimationFrame(animate)}
function openSaver(){if(!dialog||dialog.open||!ctx||document.visibilityState==='hidden')return;previousFocus=document.activeElement;document.documentElement.classList.add('saver-active');dialog.showModal();saverFrame=makeScene(settings.saver);animate();$('saver-exit')?.focus({preventScroll:true})}
function closeSaver(){if(!dialog?.open)return;cancelAnimationFrame(animation);dialog.close();document.documentElement.classList.remove('saver-active');lastInput=Date.now();if(previousFocus?.isConnected)previousFocus.focus({preventScroll:true})}
$('saver-preview')?.addEventListener('click',openSaver);
dialog?.addEventListener('click',closeSaver);
dialog?.addEventListener('cancel',e=>{e.preventDefault();closeSaver()});
dialog?.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();closeSaver()}});
window.addEventListener('resize',()=>{if(dialog?.open){cancelAnimationFrame(animation);saverFrame=makeScene(settings.saver);animate()}});
motion.addEventListener?.('change',()=>{if(dialog?.open){cancelAnimationFrame(animation);saverFrame=makeScene(settings.saver);animate()}});
for(const ev of ['pointerdown','pointermove','keydown','touchstart','wheel','scroll','focusin'])document.addEventListener(ev,()=>{lastInput=Date.now()},{passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)closeSaver();lastInput=Date.now()});
setInterval(()=>{if(settings.idle>0&&!document.hidden&&!dialog?.open&&Date.now()-lastInput>=settings.idle*60000)openSaver()},1000);
const board=$('mine-board');if(board){
 const bestKey='ashar98-mine-best-v1',stored=storage.get(bestKey,{}),best=stored&&typeof stored==='object'?stored:{},game=new MineGame();let focusIndex=0,mode='reveal';
 const fmt=n=>String(Math.max(0,Math.min(999,n))).padStart(3,'0');
 function score(){const b=best[game.level];$('mine-best').textContent=Number.isFinite(b)&&b>0?b+' s':'—'}
 function status(message){$('mine-status').textContent=message}
 function render(){board.style.setProperty('--board-size',game.size);board.dataset.state=game.state;board.dataset.level=game.level;
  [...board.children].forEach((b,i)=>{const c=game.cells[i];const revealMine=game.state==='lost'&&c.mine,wrong=game.state==='lost'&&c.flag&&!c.mine;b.className='mine-cell'+(c.open||revealMine||wrong?' opened':'')+(c.open&&c.mine?' exploded':'')+(wrong?' wrong':'');b.dataset.number=c.open&&!c.mine?c.count:'';b.textContent=c.open&&!c.mine&&c.count?String(c.count):'';if(revealMine)b.innerHTML='<span class="mini-mine" aria-hidden="true"></span>';else if(c.flag)b.innerHTML='<span class="flag-symbol" aria-hidden="true"></span>';b.setAttribute('aria-label',game.label(i));b.tabIndex=i===focusIndex?0:-1});
  $('mine-count').textContent=fmt(game.mines-game.flags);$('mine-time').textContent=fmt(game.elapsed());$('face-mouth').setAttribute('d',game.state==='lost'?'M6 18h2v-2h8v2h2v-4H6z':game.state==='won'?'M5 14h2v3h10v-3h2v5H5z':'M6 14h2v2h8v-2h2v4H6z');
 }
 function build(){board.textContent='';game.cells.forEach((c,i)=>{const b=document.createElement('button');b.type='button';b.dataset.index=i;board.appendChild(b)});render();score()}
 function setMode(m){mode=m;document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));status(mode==='flag'?'Flag mode: mark or unmark a square.':'Reveal mode: choose a safe square.')}
 function reset(){game.reset($('mine-level').value);focusIndex=0;setMode('reveal');build();status('Your first reveal is safe.')}
 function act(i,flag=mode==='flag'){focusIndex=i;const prev=game.state;const c=game.cells[i];if(!c)return;
  if(flag){if(game.flag(i)){beep(570);status(c.flag?'Square flagged.':'Flag removed.')}else if(game.state==='ready'||game.state==='playing')status(c.open?'This square is already revealed.':'No flags remaining.')}
  else if(game.reveal(i)){beep(game.state==='lost'?170:game.state==='won'?740:400);if(game.state==='lost')status('Boom! That was a mine. Start a new game to try again.');else if(game.state==='won'){const t=Math.max(1,game.elapsed());if(!Number.isFinite(best[game.level])||t<best[game.level]){best[game.level]=t;storage.set(bestKey,best);status('You cleared the board! New best: '+t+' seconds.')}else status('You cleared the board! '+t+' seconds.');score()}else status('Safe squares revealed.')}
  else if(c.flag&&(game.state==='ready'||game.state==='playing'))status('Remove the flag first.');
  render()
 }
 board.addEventListener('click',e=>{const b=e.target.closest('[data-index]');if(b)act(Number(b.dataset.index))});
 board.addEventListener('contextmenu',e=>{const b=e.target.closest('[data-index]');if(b){e.preventDefault();act(Number(b.dataset.index),true)}});
 board.addEventListener('keydown',e=>{const b=e.target.closest('[data-index]');if(!b)return;let i=Number(b.dataset.index),next=i;
  if(e.key==='ArrowRight')next=i%game.size===game.size-1?i:i+1;else if(e.key==='ArrowLeft')next=i%game.size===0?i:i-1;else if(e.key==='ArrowDown')next=Math.min(game.cells.length-1,i+game.size);else if(e.key==='ArrowUp')next=Math.max(0,i-game.size);else if(e.key==='Home')next=Math.floor(i/game.size)*game.size;else if(e.key==='End')next=Math.floor(i/game.size)*game.size+game.size-1;else if(e.key.toLowerCase()==='f'){e.preventDefault();act(i,true);return}else return;
  e.preventDefault();focusIndex=next;render();board.children[next].focus()
 });
 $('mine-level').addEventListener('change',reset);$('mine-reset').addEventListener('click',reset);$('mine-face').addEventListener('click',reset);document.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>setMode(b.dataset.mode)));build();setInterval(()=>{if(game.state==='playing')$('mine-time').textContent=fmt(game.elapsed())},500)
}
