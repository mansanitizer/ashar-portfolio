(() => {
  const home=document.body.dataset.home==="true", panes=[...document.querySelectorAll('[data-pane]')],labels={about:"About me",work:"My work",lab:"The lab",blog:"Blog",contact:"Contact",game:"Minesweeper",settings:"Control Panel"};
  const names={about:"Welcome to Ashar’s desktop",work:"My work · Fabits",lab:"The lab · Projects",blog:"Blog",contact:"Contact",game:"Minesweeper",settings:"Control Panel"};
  const main=document.getElementById('main-window'),body=document.getElementById('document-body'),empty=document.getElementById('desktop-empty'),task=document.getElementById('active-task');
  let current='about',last='about';
  const start=document.getElementById('start'),menu=document.getElementById('start-menu');
  function startState(open,focus=false){if(!start||!menu)return;menu.hidden=!open;start.setAttribute('aria-expanded',String(open));if(focus){if(open)menu.querySelector('a')?.focus();else start.focus()}}
  start?.addEventListener('click',()=>startState(menu.hidden,menu.hidden));
  document.addEventListener('click',e=>{if(menu&&!menu.hidden&&!menu.contains(e.target)&&!start.contains(e.target))startState(false)});
  function select(id,{focus=false,write=false}={}){
    if(!home)return;
    if(!labels[id]&&id!=='desktop')id='about';
    current=id;document.body.dataset.activeApp=id;if(id!=='desktop')last=id;
    if(write&&location.hash!=='#'+id)history.pushState(null,'','#'+id);
    panes.forEach(p=>{p.hidden=p.dataset.pane!==id;});
    main.hidden=id==='desktop';empty.hidden=id!=='desktop';
    if(id==='desktop')document.body.classList.remove('maximized');
    for(const link of document.querySelectorAll('[data-app]')){
      if(link.dataset.app===id)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');
    }
    if(id!=='desktop'){
      main.querySelector('.window-title').textContent=names[id];
      const ico=document.querySelector('.shortcuts [data-app='+id+'] .pixel')?.cloneNode(true);
      if(ico)main.querySelector('.titlebar .pixel').replaceWith(ico);
      if(ico){task.querySelector('.pixel').replaceWith(ico.cloneNode(true))}
      task.querySelector('span').textContent=id==='about'?'Ashar Rai Mujeeb':labels[id];
      task.dataset.app=id;task.href='/#'+id;
      document.querySelector('#window-status span').textContent=id==='about'?'About Ashar':labels[id];
    }else{
      task.querySelector('span').textContent='Open '+labels[last];task.dataset.app=last;task.href='/#'+last;
    }
    startState(false);
    body.scrollTop=0;
    if(window.matchMedia('(max-width:767px)').matches)window.scrollTo({top:0,behavior:'instant'});
    if(focus)(id==='desktop'?empty.querySelector('a'):body).focus({preventScroll:true});
  }
  function fromUrl(){return location.hash.slice(1)||document.body.dataset.default||'about'}
  if(home){
    select(fromUrl());
    window.addEventListener('popstate',()=>select(fromUrl()));
    window.addEventListener('hashchange',()=>select(fromUrl()));
    document.addEventListener('click',e=>{
      const link=e.target.closest('a[data-app]');if(!link||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      e.preventDefault();select(link.dataset.app,{write:true,focus:true});
    });
    document.querySelectorAll('[data-window]').forEach(b=>b.addEventListener('click',()=>{
      if(b.dataset.window==='max'){const mx=document.body.classList.toggle('maximized');b.setAttribute('aria-label',mx?'Restore window':'Maximize window');b.setAttribute('aria-pressed',String(mx));}
      else select('desktop',{write:true,focus:true});
    }));
    if(window.matchMedia('(max-width:767px)').matches)document.body.classList.remove('maximized')
  }else if(task) {task.querySelector('span').textContent=document.body.dataset.detail==='work'?'My work':'The lab';task.href='/#'+(document.body.dataset.detail||'about');}
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&menu&&!menu.hidden){e.preventDefault();startState(false,true);}
    if(!menu||menu.hidden||!menu.contains(document.activeElement))return;
    const items=[...menu.querySelectorAll('a')];const index=items.indexOf(document.activeElement);
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();items[(index+(e.key==='ArrowDown'?1:items.length-1))%items.length]?.focus();}
    if(e.key==='Home'||e.key==='End'){e.preventDefault();items[e.key==='Home'?0:items.length-1]?.focus();}
  });
  const clock=document.getElementById('clock');
  function time(){if(clock)clock.textContent=new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',hour12:true}).format(new Date()).replace(' am',' AM').replace(' pm',' PM')}
  time();if(clock)setInterval(time,30000);
})();
