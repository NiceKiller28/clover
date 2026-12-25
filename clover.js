'use strict';
document.documentElement.classList.add('js');
const one = (q,root=document) => root.querySelector(q);
const all = (q,root=document) => [...root.querySelectorAll(q)];
const icon = name => '<svg aria-hidden="true" class="i"><use href="#i-'+name+'"/></svg>';

// The same 1536 × 340 strips and local time boundaries as the Windows app.
(() => {
  const W=1536, H=340, top=100, height=500, rows={day:0,night:341,sunset:684};
  const land=one('#land'), life=one('#life');
  const ctx=land.getContext('2d',{alpha:false}), fx=life.getContext('2d');
  if (!ctx || !fx) {
    one('.scene-panel').hidden=true;
    one('.panorama').style.background='url(media210/summer.webp) right 50%/auto 301% no-repeat';
    return;
  }
  const frozen=document.createElement('canvas');
  frozen.width=W; frozen.height=height;
  const still=frozen.getContext('2d',{alpha:false});
  // Keep the original landscape at 1:1 in a taller frame. Both layers share
  // the same origin, including during fades and on high-DPI screens.
  fx.translate(0,top);
  const plate=document.createElement('canvas');
  plate.width=W; plate.height=height;
  const paint=plate.getContext('2d',{alpha:false});
  function compose(img,{time,season}) {
    const row=rows[time];
    paint.drawImage(img,0,row,W,H,0,top,W,H);
    // Continue the sky colours beyond the top of the strip, keeping the
    // flag, moon, trees and towers entirely within the original artwork.
    const night=time==='night', dusk=time==='sunset';
    const band=document.createElement('canvas');
    band.width=W;band.height=28;
    const edge=band.getContext('2d');
    const seam=time==='day'?0:3;
    edge.drawImage(img,0,row+seam,W,28,0,0,W,28);
    // Exclude the pole, flag and moon from the strip used for the high sky.
    edge.drawImage(img,1190,row+seam,76,18,1266,0,76,28);
    if(night)edge.drawImage(img,1036,row+seam,90,24,928,0,90,28);
    const winter=season==='winter';
    const sky=paint.createLinearGradient(0,0,0,top);
    sky.addColorStop(0,night?'#080e30':dusk?'#5c2746':winter?'#1b4377':'#163f59');
    sky.addColorStop(1,night?'#102368':dusk?(winter?'#a74453':'#b73436'):winter?'#3e79c2':'#367d82');
    paint.fillStyle=sky;paint.fillRect(0,0,W,top+seam);
    paint.imageSmoothingEnabled=false;
    const depth=dusk?40:night?22:32;
    for(let i=0;i<depth;i++){
      const drift=round(i*(dusk?2.8:night?.22:1.95)+.7*sin(i*.7));
      const source=floor(i*(dusk?.68:.24));
      paint.globalAlpha=.5+.5*Math.cos(Math.PI*i/depth);
      paint.drawImage(band,0,source,W-drift,1,drift,top+seam-1-i,W-drift,1);
    }
    if(winter||night){
      paint.fillStyle='#f5faff';
      for(let i=0;i<(winter?49:26);i++){
        const size=i%3?1:2;
        paint.globalAlpha=.24+.6*(i*19%31)/31;
        paint.fillRect(550+i*239%980,2+i*37%96,size,size);
      }
    }
    paint.globalAlpha=1;
    paint.fillStyle='#0e1418';
    paint.fillRect(0,top+H,W,height-top-H);
    const foot=paint.createLinearGradient(0,top+H-62,0,top+H);
    foot.addColorStop(0,'#0e141800');
    foot.addColorStop(.6,'#0e14186e');
    foot.addColorStop(1,'#0e1418');
    paint.fillStyle=foot;paint.fillRect(0,top+H-62,W,62);
  }
  const images=new Map();
  function atlas(name) {
    if (!images.has(name)) {
      const img=new Image();
      img.decoding='async';
      const loaded=new Promise((resolve,reject)=>{
        img.onload=()=>resolve(img);
        img.onerror=()=>{images.delete(name);reject(new Error('Atlas unavailable'))};
      });
      images.set(name,loaded);
      img.src='media210/'+name+'.webp';
    }
    return images.get(name);
  }
  const motion=one('#motion'), select=one('#season'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const titles={spring:'Весна',summer:'Лето',autumn:'Осень',winter:'Зима',day:'День',sunset:'Закат',night:'Ночь'};
  let mode='auto', paused=reduced.matches, visible=true;
  let active=null, requestKey='', revision=0, transition=null, frame=0, last=0, lastFX=0, seconds=0;
  let pendingTimer=0;
  const spring=['#fff5ea','#ffd8e1','#ffc4d6'], autumn=['#eeae4c','#d98045','#fad284'];
  function current() {
    const now=new Date(), hour=now.getHours(), month=now.getMonth();
    const time=mode!=='auto'?mode:hour>=7&&hour<18?'day':hour>=18&&hour<22?'sunset':'night';
    const season=select.value!=='auto'?select.value:['winter','spring','summer','autumn'][Math.floor(((month+1)%12)/3)];
    return {time,season,key:time+'-'+season};
  }
  function anchor({season,time}) {
    const w=season==='winter', a=season==='autumn';
    return time==='sunset'?[w||a?1282:1283,w?16:17,213,w?0:4]:
      time==='night'?[1279,a?12:13,207,w?-1:0]:[w?1279:1278,w?12:11,205,w?-1:0];
  }
  const sin=Math.sin, floor=Math.floor, round=Math.round;
  const clamp=x=>Math.max(0,Math.min(1,x));
  function flag(x,y,t,night) {
    const offset=i=>round((sin(i*.185-t*3.3)+.46*sin(i*.31-t*2.55))*i*.045);
    const colors=night?['#103032','#17533e','#236b4f','#398059']:['#173e31','#2b5c36','#387447','#558c46'];
    for (let i=0;i<51;i++) {
      const wave=offset(i), top=round(y+wave+2*sin(i*.07)*i/51);
      const extra=Math.max(0,i-42);
      fx.fillStyle=colors[0];
      fx.fillRect(x+i,top,1,24-extra*2);
      fx.fillRect(x+i,top+extra*2,1,24-extra*2);
      fx.fillStyle=colors[2+round(sin(i*.25-t*3.3)*.78)];
      fx.fillRect(x+i,top+2,1,20-extra*2);
      fx.fillRect(x+i,top+2+extra*2,1,20-extra*2);
    }
    fx.fillStyle=night?'#d1e799':'#f5e18b';
    const leaf=['0000110000','0001111000','0001111000','0110110110','1111001111','0110110110','0001111000','0001111100','0000110010','0000000001'];
    for(let i=0;i<10;i++) for(let j=0;j<10;j++) if(leaf[j][i]==='1'){
      fx.fillRect(x+10+floor(i*1.5), y+5+offset(10+i)+floor(j*1.5),1+i%2,1+j%2);
    }
  }
  function weather(scene,t,amount) {
    if(!amount)return;
    const {season,time}=scene, winter=season==='winter', summer=season==='summer';
    const count=winter?106:summer?28:48;
    const colors=winter?['#fff','#d9eeff','#fff8e8']:summer?['#fff0be','#ffe6a9','#fff9d6']:season==='spring'?spring:autumn;
    for(let i=0;i<count;i++){
      const depth=.45+.55*(i*13%23)/23;
      const x=floor((i*617.93+t*(summer?2:7)*depth+sin(t*.65+i)*11)%W);
      const y=floor((i*71.3+depth*t*(winter?21:13)+sin(t+i*171)*6)%(365+top))-14-top;
      const z=depth>.8?2:1;
      const pulse=summer?.48+.44*sin(i+t*1.3):.88;
      fx.globalAlpha=amount*depth*pulse*clamp((y+top)/28)*clamp((335-y)/34);
      fx.fillStyle=colors[i%3];
      fx.fillRect(x,y,z,z);
      if(!winter&&!summer) fx.fillRect(x+z,y+round(sin(t*1.4+i)),z,1);
    }
    if(time==='night') {
      for(let i=0;i<85;i++){
        const x=460+i*311%1000,y=i*217%(85+top)-top;
        fx.fillStyle='#fffbee';
        fx.globalAlpha=amount*(.3+.29*sin(t*1.68+i*13));
        fx.fillRect(x,y,1,1);
        if(i%6===0){fx.fillRect(x-1,y,3,1);fx.fillRect(x,y-1,1,3)}
      }
    }
    fx.globalAlpha=1;
  }
  function animateScene(progress) {
    fx.clearRect(0,-top,W,height);
    const a=anchor(active);
    const mix=transition?transition.from.map((n,i)=>round(n+(a[i]-n)*progress)):a;
    const [x,y,lip,waterOffset]=mix;
    flag(x,y,seconds,active.time==='night');
    for(let i=0;i<44;i++){
      const run=(i*23+seconds*(36+i%7*6))%95;
      const pos=round(1320+waterOffset+(i*17%59)-run*.086);
      fx.fillStyle=active.time==='sunset'?'#ffe1bd':'#e4f6ff';
      fx.globalAlpha=(.12+.21*(i%3)/3)*sin(run*Math.PI/95);
      fx.fillRect(pos,floor(lip+run),1+i%2,i%7+2);
    }
    fx.globalAlpha=1;
    if(transition)weather(transition.old,seconds,1-progress);
    weather(active,seconds,progress);
  }
  function draw(now) {
    if(!active)return;
    let progress=1;
    if (transition) {
      const p=paused?1:clamp((now-transition.start)/transition.duration);
      progress=p*p*(3-2*p);
      ctx.globalAlpha=1;
      ctx.drawImage(frozen,0,0);
      ctx.globalAlpha=progress;
      ctx.drawImage(plate,0,0);
      ctx.globalAlpha=1;
      if(p>=1)transition=null;
    } else ctx.drawImage(plate,0,0);
    animateScene(progress);
    if(!transition) land.dataset.ready=active.key;
  }
  function schedule() {
    if(!paused && visible && !document.hidden && active && !frame)frame=requestAnimationFrame(tick);
  }
  function tick(now) {
    frame=0;
    if(paused || !visible || document.hidden || !active)return;
    if(last) seconds+=Math.max(0, Math.min(65,now-last))/1000;
    last=now;
    if(transition) {
      if(transition.duration<2000||now-lastFX>32){draw(now);lastFX=now}
    } else if(now-lastFX>32){animateScene(1);lastFX=now}
    schedule();
  }
  function motionToggle(next) {
    paused=next;
    const title=paused?'Включить анимацию':'Приостановить анимацию';
    motion.title=title;
    motion.setAttribute('aria-label',title);
    motion.innerHTML=icon(paused?'play':'pause');
    if(paused) { cancelAnimationFrame(frame); frame=0; last=0; draw(performance.now()) }
    else schedule();
  }
  function refresh(automatic=false) {
    const scene=current(), key=scene.key;
    one('#season-label').textContent=titles[scene.season];
    select.title=select.value==='auto'?'По календарю · '+titles[scene.season]:titles[scene.season];
    for(const btn of all('[data-time]'))btn.setAttribute('aria-pressed',String(btn.dataset.time===mode));
    if(key===requestKey)return;
    requestKey=key;
    const id=++revision;
    clearTimeout(pendingTimer);
    pendingTimer=setTimeout(()=>{if(id===revision)one('#scene-status').textContent='Загружаем пейзаж…'},450);
    atlas(scene.season).then(img=>{
      if(id!==revision)return;
      clearTimeout(pendingTimer);
      const now=performance.now();
      if(active&&!paused) {
        // A new selection starts from the actual last displayed frame.
        const interrupted=!!transition;
        still.drawImage(land,0,0);
        transition={old:active,from:anchor(active),start:now,duration:automatic?60000:interrupted?520:active.season===scene.season?680:800};
      } else transition=null;
      compose(img,scene);
      active=scene;
      land.dataset.ready='';
      draw(now);schedule();
      one('#scene-status').textContent=titles[scene.time]+', '+titles[scene.season].toLowerCase();
    }).catch(()=>{
      if(id!==revision)return;
      clearTimeout(pendingTimer);
      requestKey='';
      one('#scene-status').textContent='Не удалось загрузить пейзаж.';
      if (!active) one('.panorama').style.background='#1c3345';
    });
  }
  for(const btn of all('[data-time]'))btn.onclick=()=>{mode=btn.dataset.time; refresh()};
  select.onchange=()=>refresh();
  motion.onclick=()=>motionToggle(!paused);
  if(reduced.addEventListener)reduced.addEventListener('change',e=>motionToggle(e.matches));
  if(window.IntersectionObserver) new IntersectionObserver(entries=>{
    visible=entries[0].isIntersecting;
    if(visible){last=0;refresh(true);schedule()}
  }).observe(land);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){last=0;refresh(true);schedule()}});
  setInterval(()=>{if(!document.hidden&&(mode==='auto'||select.value==='auto'))refresh(true)},2000);
  motionToggle(paused);refresh();
})();

(() => {
  const menu=one('#menu-btn'), nav=one('#nav');
  function setMenu(open) {
    nav.classList.toggle('open',open);
    menu.setAttribute('aria-expanded',String(open));
    menu.innerHTML=icon(open?'close':'menu');
  }
  menu.onclick=()=>setMenu(!nav.classList.contains('open'));
  document.addEventListener('click',e=>{if(nav.classList.contains('open')&&!e.composedPath().includes(menu))setMenu(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){setMenu(false);menu.focus()}});

  const captions={
    lobby:['Лобби','Лобби Clover с друзьями и чатом на сервере «Долина ветров»'],
    voice:['Голосовой канал','Четверо участников в общем голосовом канале и кнопки микрофона и звука'],
    server:['Сервер','Сервер «Зимний замок» с голосовыми каналами и списком участников'],
    downloads:['Загрузки','Очередь загруженных файлов, график скорости и панель выбранной раздачи']
  };
  const frame=one('#enlarge'), screen=one('#screen'), viewer=one('#viewer'), film=one('#film'), video=one('video',film);
  let seq=0;
  function tab(button) {
    const shot=button.dataset.shot, url='media210/'+shot+'.png?v=21026';
    for (const other of all('[data-shot]')){
      other.setAttribute('aria-pressed',String(button===other));
      other.parentElement.classList.toggle('current',button===other);
    }
    const request=++seq, img=new Image();
    img.onload=()=>{
      if(seq!==request)return;
      frame.href=url; frame.dataset.view=shot;
      screen.src=url;
      screen.alt=captions[shot][1];
      one('#caption').textContent=captions[shot][0];
      if(screen.animate && !matchMedia('(prefers-reduced-motion:reduce)').matches)
        screen.animate([{opacity:.48},{opacity:1}],{duration:220});
    };
    img.onerror=()=>{if(seq===request)one('#caption').textContent='Не удалось открыть снимок'};
    img.src=url;
  }
  for (const button of all('[data-shot]'))button.addEventListener('click',()=>tab(button));
  function followHash() {
    const target=document.getElementById(location.hash.slice(1));
    if(!target)return;
    for(let el=target;el;el=el.parentElement)if(el.tagName==='DETAILS')el.open=true;
    if(target.id==='servers')tab(one('[data-shot=server]'));
    if(['android','iphone','mobile','servers'].includes(target.id))target.scrollIntoView({block:'nearest'});
  }
  window.addEventListener('hashchange',followHash);
  followHash();
  if(typeof viewer.showModal==='function') {
    frame.onclick=e=>{
      e.preventDefault();
      const img=one('img',viewer);
      img.src=frame.href; img.alt=screen.alt;
      viewer.showModal();
    };
    one('#watch').onclick=e=>{
      e.preventDefault();
      film.showModal();
      video.play().catch(()=>{});
    };
    film.addEventListener('close',()=>{video.pause();video.currentTime=0});
    for(const modal of [film,viewer])modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
  }
})();

(() => {
  const symbols = [
    '<path d="M12 12C2 13-1 5 4 5C4 0 13 2 12 12Zm0 0C11 2 19 0 20 5C25 5 22 13 12 12Zm0 0C22 11 24 19 19 19C19 24 11 22 12 12Zm0 0C13 22 5 24 5 19C0 19 2 11 12 12Z"/>',
    '<path d="M7 13C10 6 16 2 22 2Q22 11 11 17ZM10 9 5 8 2 12 7 13m8 1 1 5-4 3-1-5M7 17q-3 0-4 4 4-1 4-4"/><circle cx="16" cy="8" r="2"/>',
    '<path d="M2 12l3-1 3-5h8l3 5 3 1v5h-2m-4 0H8m-4 0H2v-5m3-1h14M12 6v5"/><circle cx="6" cy="17" r="2"/><circle cx="18" cy="17" r="2"/>',
    '<path d="M7 16a6 6 0 0 1-4-6 9 8 0 0 1 18 0 6 6 0 0 1-4 6v5H7Zm3 2v3m4-3v3"/><circle cx="8.5" cy="10" r="2"/><circle cx="15.5" cy="10" r="2"/>',
    '<path d="M13 16C4 16 5 10 8 7q0 3 2 3 3-3 1-9 6 4 5 10 2-1 2-4 4 8-5 9Zm-9 1 16 5M4 22l16-5"/>',
    '<path d="m4 10-1-7 6 3q3-1 6 0l6-3-1 7c6 15-22 15-16 0ZM8 11v2m8-2v2m-5 1 1 1 1-1M5 15H1m4 2-3 1m17-3h4m-4 2 3 1"/>',
    '<path d="M4 21V10a8 8 0 0 1 16 0v11l-4-3-4 3-4-3-4 3ZM9 9v2m6-2v2"/>',
    '<circle cx="12" cy="12" r="8"/><path d="M20 8c6 0 1 4-6 7S-4 20 4 13M4 4h3M5.5 2.5v3M19 20h3m-1.5-1.5v3"/>'
  ]
  const palettes=[['Clover','Клевер','#cbe5bf'],['Rocket','Ракета','#f1c9a4'],['Car','Машина','#edac9f'],
    ['Skull','Череп','#cdb9e5'],['Campfire','Костёр','#efd09c'],['Cat','Кот','#edbdcd'],
    ['Ghost','Призрак','#b3d9cd'],['Planet','Планета','#b9ceea']];
  const root=document.documentElement, list=one('#mascot-list');
  function choose(index,remember) {
    const [id,label,tone]=palettes[index];
    root.style.setProperty('--accent',tone);
    root.style.setProperty('--accent-hi','color-mix(in srgb,'+tone+' 78%,white)');
    root.style.setProperty('--accent-lo','color-mix(in srgb,'+tone+' 75%,#2c3e37)');
    root.style.setProperty('--accent-stem',tone);
    for(const b of list.children)b.setAttribute('aria-pressed',String(b.dataset.id===id));
    one('#avatar').innerHTML=list.children[index].innerHTML;
    one('#mascot-name').textContent=label;
    if(remember)try{localStorage.setItem('clover-site-mascot',id)}catch{}
  }
  palettes.forEach(([id,label,tone],i)=>{
    const b=document.createElement('button');
    b.type='button';b.dataset.id=id;b.style.setProperty('--tone',tone);
    b.title=label;b.setAttribute('aria-label',label);
    b.innerHTML='<svg aria-hidden="true" class="i" viewBox="0 0 24 24">'+symbols[i]+'</svg>';
    b.onclick=()=>choose(i,true);
    list.append(b);
  });
  let saved;
  try {saved=localStorage.getItem('clover-site-mascot')}catch{}
  choose(Math.max(0,palettes.findIndex(item=>item[0]===saved)),false);
})();

// Keep the direct, reviewed release links if offline or if the latest JSON is incomplete.
(async () => {
  if(location.hostname!=='nicekiller28.github.io')return;
  try{
    const r=await fetch('https://api.github.com/repos/NiceKiller28/clover/releases/latest',{credentials:'omit',referrerPolicy:'no-referrer'});
    if(!r.ok)return;
    const data=await r.json(), v=String(data.tag_name||'').replace(/^v/,'');
    if(data.draft||data.prerelease||!/^(\d+)\.(\d+)\.(\d+)(-beta)?$/.test(v))return;
    if(v.split('-')[0].localeCompare('2.10.2','en',{numeric:true})<0)return;
    const base='https://github.com/NiceKiller28/clover/releases/download/'+data.tag_name+'/';
    const asset=name=>data.assets.find(a=>a.name===name && a.browser_download_url===base+name && a.size>0);
    const links={setup:asset('CloverSetup.exe'),portable:asset('Clover-'+v+'-portable.zip'),sums:asset('SHA256SUMS.txt')};
    if(Object.values(links).some(a=>!a))return;
    for(const [kind,item] of Object.entries(links)) for(const a of all('[data-dl="'+kind+'"]'))a.href=item.browser_download_url;
    for(const el of all('[data-ver]'))el.textContent=v.replace('-',' ');
    for(const el of all('[data-size]'))el.textContent=Math.round(links.setup.size/1048576)+' МБ';
  }catch{}
})();

/* Visits: only numbers go to a public counter (views per day, and each browser once a day); stats.html shows them.
   "Не считать мои заходы" on that page switches this browser off. */
(function () {
  // Only the real site counts (not a copy opened from disk or a preview).
  if (!window.fetch || location.hostname !== 'nicekiller28.github.io') return;
  var seen = null;
  try { if (localStorage.getItem('clover-site-nocount') === '1') return; seen = localStorage.getItem('clover-site-seen'); } catch (e) { }
  var day = new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10); // Moscow date
  var keys = ['views', 'v-' + day];
  if (seen !== day) {
    keys.push('u-' + day);
    if (!seen) keys.push('visitors');
    try { localStorage.setItem('clover-site-seen', day); } catch (e) { }
  }
  keys.forEach(function (key) {
    fetch('https://abacus.jasoncameron.dev/hit/nicekiller28-clover/' + key, { cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' }).catch(function () { });
  });
})();
