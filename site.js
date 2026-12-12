const buttons = [...document.querySelectorAll('[data-index]')];
const panels = [...document.querySelectorAll('.panel')];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let selected = 0;
function select(index, direction) {
  const next = (index + panels.length) % panels.length;
  if (next === selected) return;
  panels[selected].hidden = true;
  panels[next].hidden = false;
  buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === next)));
  if (direction && !reduced.matches && document.documentElement.dataset.manualPause !== 'true' && panels[next].animate) panels[next].animate(
    [{transform: 'translateX(' + (-direction * 100) + '%)'}, {transform: 'translateX(0)'}],
    {duration: 420, easing: 'cubic-bezier(.2,.7,.25,1)'}
  );
  selected = next;
}
buttons.forEach((button, i) => button.onclick = () => select(i, Math.sign(i - selected)));
document.querySelector('.prev').onclick = () => select(selected - 1, -1);
document.querySelector('.next').onclick = () => select(selected + 1, 1);
const slider = document.querySelector('.viewport');
let origin;
slider.addEventListener('touchstart', e => { origin = e.changedTouches[0]; }, {passive:true});
slider.addEventListener('touchend', e => {
  if (!origin) return;
  const dx = e.changedTouches[0].clientX - origin.clientX;
  const dy = e.changedTouches[0].clientY - origin.clientY;
  if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)*1.5) select(selected - Math.sign(dx), -Math.sign(dx));
  origin = null;
}, {passive:true});
const more = document.querySelector('#more');
const extras = document.querySelectorAll('.more');
function expand(show) {
  extras.forEach(photo => photo.hidden = !show);
  more.setAttribute('aria-expanded', String(show));
  more.textContent = show ? 'Свернуть галерею' : 'Все фотографии (10)';
}
expand(false);
more.onclick = () => expand(more.getAttribute('aria-expanded') !== 'true');
document.querySelectorAll('.album').forEach(album => {
  const strip = album.querySelector('.film');
  album.querySelectorAll('button').forEach((button, i) => button.onclick = () => {
    strip.scrollBy({left: (i ? 1 : -1) * (strip.firstElementChild.offsetWidth + 18), behavior: reduced.matches || document.documentElement.dataset.manualPause === 'true' ? 'instant' : 'smooth'});
  });
});

/* Real chapter links: prepare hidden price panels before native fragment navigation.
   The same URLs work on reload, copy/open-in-new-tab and browser back/forward. */
const ribbon = document.querySelector('.ribbon');
const ribbonTrack = ribbon.querySelector('.ribbon-track');
const ribbonSet = ribbonTrack.firstElementChild;
const panelForRoute = hash => panels.findIndex(panel => '#' + panel.id === hash);
function revealRoute(hash) {
  const idx = panelForRoute(hash);
  if (idx === -1) return false;
  const wasHidden = panels[idx].hidden;
  select(idx, 0);
  return wasHidden;
}
ribbon.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (link && !event.defaultPrevented && event.button === 0 && !event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey)
    revealRoute(link.hash);
});
function restoreRoute() {
  const hash = location.hash;
  if (revealRoute(hash)) requestAnimationFrame(() => {
    if (location.hash === hash) document.getElementById(hash.slice(1))?.scrollIntoView({block:'start', behavior:'instant'});
  });
}
addEventListener('hashchange',restoreRoute);
addEventListener('pageshow',restoreRoute);
restoreRoute();

/* The source set stays in the normal tab order. Only decorative copies repeat;
   each visible word is still a native link, including touch and context menus. */
ribbon.dataset.flow = '';
function fitRibbon() {
  const w = ribbonSet.getBoundingClientRect().width;
  if (!w) return;
  ribbon.style.setProperty('--ribbon-travel', -w+'px');
  const copies = Math.max(2, Math.ceil(ribbon.clientWidth/w)+2);
  while (ribbonTrack.children.length < copies) {
    const copy = ribbonSet.cloneNode(true);
    copy.setAttribute('aria-hidden','true');
    copy.querySelectorAll('a').forEach(a => a.tabIndex = -1);
    ribbonTrack.append(copy);
  }
  while (ribbonTrack.children.length > copies) ribbonTrack.lastElementChild.remove();
}
fitRibbon();
if ('ResizeObserver' in window) {
  const ro = new ResizeObserver(fitRibbon); ro.observe(ribbon); ro.observe(ribbonSet);
} else { addEventListener('resize',fitRibbon); }
if (document.fonts) document.fonts.ready.then(fitRibbon);

/* Choosing the training programme reveals its existing price panel before the anchor scroll. */
document.querySelectorAll('[data-open-category]').forEach(link => {
  link.addEventListener('click', event => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button > 0) return;
    const index = Number(link.dataset.openCategory);
    if (Number.isInteger(index) && panels[index]) {
      select(index, Math.sign(index - selected));
      buttons[index].focus({preventScroll:true});
    }
  });
});

/* The gate, realm and navigation share one passive scroll listener. Nothing captures
 * the wheel or changes the page position. Only a visible, unpaused world animates. */
const gate = document.querySelector('#portal');
const stage = gate.querySelector('.portal-stage');
const plane = gate.querySelector('.portal-art');
const realm = document.querySelector('.after');
const motions = [...document.querySelectorAll('.motion-control')];
const html = document.documentElement;
const mobile = matchMedia('(max-width:750px)');
const chapters = document.querySelector('.chapter-nav');
const quickBook = document.querySelector('.quick-book');
const chapterLinks = [...chapters.querySelectorAll('a')];
const sections = chapterLinks.map(a => document.querySelector(a.getAttribute('href')));
const contacts = document.querySelector('#contacts');
let gateVisible=true,realmVisible=false,pending=false,paused=false;
motions.forEach(button => button.hidden=false);
function updateWorld() {
  pending=false;
  const canMove=!reduced.matches && !paused && !document.hidden;
  gate.classList.toggle('is-running',gateVisible && canMove);
  realm.classList.toggle('is-awake',realmVisible && canMove);
  if(gateVisible){
    const progress=reduced.matches || paused?0:Math.min(1,Math.max(0,
      -gate.getBoundingClientRect().top/Math.max(1,gate.offsetHeight-stage.offsetHeight)));
    const cover=Math.max(stage.clientWidth,stage.clientHeight)/Math.max(1,plane.offsetWidth)*2.65;
    stage.style.setProperty('--gate-scale',String(1+Math.max(0,cover-1)*progress*progress));
    const dissolve=Math.min(1,Math.max(0,(progress-.49)/.5));
    stage.style.setProperty('--gate-wash',String(dissolve*dissolve*(3-2*dissolve)));
  }
  const pos=sections.map(el=>el.getBoundingClientRect());
  const contactsTop=contacts.getBoundingClientRect().top;
  const line=Math.min(innerHeight*.32,180);
  chapters.hidden=pos[0].top>line || contactsTop<line;
  let active=pos[2].top<=line?2:pos[1].top<=line?1:0;
  chapterLinks.forEach((a,i)=>{if(i===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});
  chapters.dataset.world=active===2?'green':'blue';
  quickBook.hidden=!mobile.matches || pos[0].bottom>0 || contactsTop<=innerHeight;
}
function schedule(){if(!pending){pending=true;requestAnimationFrame(updateWorld);}}
if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){if(entry.target===gate)gateVisible=entry.isIntersecting;else if(entry.target===realm)realmVisible=entry.isIntersecting;}
    schedule();
  });
  observer.observe(gate);observer.observe(realm);
}else{realmVisible=true;}
motions.forEach(button=>button.addEventListener('click',()=>{
  paused=!paused;html.dataset.manualPause=String(paused);
  motions.forEach(b=>{b.setAttribute('aria-pressed',String(paused));b.textContent=paused?'Продолжить анимацию':'Пауза анимации';});
  updateWorld();
}));
addEventListener('scroll',schedule,{passive:true});
addEventListener('resize',schedule,{passive:true});
addEventListener('load',schedule);
reduced.addEventListener('change',schedule);mobile.addEventListener('change',schedule);
document.addEventListener('visibilitychange',schedule);
updateWorld();

/* Fourteen examples, always the two exposures from the same existing album plate.
 * The input is a native horizontal range: mouse, touch and keyboard use the same value.
 * The enlarged view moves the same control and keeps its position; no competing state. */
const range=document.querySelector('#pair-range');
const frame=document.querySelector('#compare-frame');
const beforeImage=document.querySelector('#pair-before'),afterImage=document.querySelector('#pair-after');
const count=document.querySelector('.case-count'),holder=document.querySelector('#pair-holder');
const zoom=document.querySelector('.pair-zoom'),big=document.querySelector('#pair-viewer');
// Lead with the pair photographed from the closest angles, so both faces remain visible at 50%.
const pairAssets=[12,1,2,3,4,5,6,7,8,9,10,11,13,14];
let pair=1;
function split(){
 const n=Number(range.value);
 frame.style.setProperty('--split',n+'%');
 range.setAttribute('aria-valuetext','До '+n+'%, после '+(100-n)+'%');
}
function newPair(delta){
 pair=(pair-1+delta+14)%14+1;
 beforeImage.src='photos/forest/work'+pairAssets[pair-1]+'-before.webp';
 afterImage.src='photos/forest/work'+pairAssets[pair-1]+'-after.webp';
 beforeImage.alt='До груминга, работа '+pair;
 afterImage.alt='После груминга, работа '+pair;
 count.textContent='Работа '+pair+' из 14';
 range.value='50';split();
}
document.querySelectorAll('[data-pair-step]').forEach(button=>button.addEventListener('click',()=>newPair(Number(button.dataset.pairStep))));
range.addEventListener('input',split);
split();
if(big&&typeof big.showModal==='function'){
 zoom.hidden=false;
 const enlarged=big.querySelector('.pair-enlarged');
 zoom.addEventListener('click',()=>{
  enlarged.append(frame);
  big.showModal();document.body.classList.add('viewer-open');
 });
 big.querySelector('button').addEventListener('click',()=>big.close());
 big.addEventListener('click',event=>{
  if(event.target!==big)return;
  const b=big.getBoundingClientRect();
  if(event.clientX<b.left||event.clientX>b.right||event.clientY<b.top||event.clientY>b.bottom)big.close();
 });
 big.addEventListener('close',()=>{
  holder.append(frame);
  document.body.classList.remove('viewer-open');
  zoom.focus({preventScroll:true});
 });
}

/* Original files, in a stable reading order, whether or not motion is running. */
const orbit=document.querySelector('.orbit-stage');
const orbitCards=[...orbit.querySelectorAll('.orbit-shot')];
function photoFrom(link){
  const picture=link.querySelector('img');
  return {href:link.href,alt:picture.alt,title:link.dataset.photoTitle||''};
}
const trainingPhotos=orbitCards.map(photoFrom);
function primaryClick(event){
  return !event.defaultPrevented && event.button===0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey;
}
/* The tracks stay upright around a protected central typesetting area. Larger at the
   top/bottom, compact along the sides; only seven composited transforms change per frame.
   The same stage remains fully clickable in no-script and reduced-motion layouts. */
(() => {
  orbit.dataset.enhanced='true';
  const centre=orbit.querySelector('.poster-copy');
  let phase=0,raf=0,previous=0,onscreen=false,over=null,pressed=false,focused=false;
  let W=0,H=0,copyW=0,copyH=0,maxW=0,maxH=0;
  const smooth=t=>(t=Math.min(1,Math.max(0,t)),t*t*(3-2*t));
  const held=()=>!!over||pressed||focused||document.querySelector('#photo-viewer').open;
  let track=[],length=0;
  // Build once per resize. Even spacing in travelled pixels, rather than equal
  // angles around a tall rectangle, stops seven prints bunching at its corners.
  function buildTrack(){
    track=[];length=0;
    const margin=Math.max(5,Math.min(11,W*.016)),aspect=maxH/maxW,steps=400;
    for(let i=0;i<=steps;i++){
      const theta=(-.75+2*i/steps)*Math.PI,c=Math.cos(theta),s=Math.sin(theta);
      const norm=Math.pow(Math.pow(Math.abs(c),8)+Math.pow(Math.abs(s),8),1/8);
      const x=c/norm,y=s/norm,ax=Math.abs(x),ay=Math.abs(y);
      const small=Math.max(44,W*.15),desired=small+(maxW-small)*smooth((ay-.38)/.55);
      const fitX=(ax*(W/2-margin)-copyW/2-3)/(ax*.5+.618);
      const fitY=(ay*(H/2-margin)-copyH/2-4)/((ay*.5+.62)*aspect);
      const w=Math.max(44,Math.min(desired,Math.max(fitX,fitY))),h=w*aspect;
      const X=W/2+x*(W/2-w/2-margin),Y=H/2+y*(H/2-h/2-margin);
      if(track.length){const prev=track[track.length-1];length+=Math.hypot(X-prev.x,Y-prev.y);}
      track.push({x:X,y:Y,w,d:length});
    }
  }
  function at(fraction){
    const target=((fraction%1)+1)%1*length;
    let lo=0,hi=track.length-1;
    while(hi-lo>1){const mid=(lo+hi)>>1;if(track[mid].d>target)hi=mid;else lo=mid;}
    const A=track[lo],B=track[hi],t=(target-A.d)/Math.max(.00001,B.d-A.d);
    return {x:A.x+(B.x-A.x)*t,y:A.y+(B.y-A.y)*t,w:A.w+(B.w-A.w)*t,fit:1};
  }
  function paint(){
    if(!W||!H||!length)return;
    const aspect=maxH/maxW,poses=orbitCards.map((_,j)=>at(phase+j/orbitCards.length));
    // Reserve room for the enlarged hover as well. Text stays untouched and all
    // seven subjects remain simultaneously addressable, even at 320px.
    for(let i=0;i<poses.length;i++)for(let j=i+1;j<poses.length;j++){
      const a=poses[i],b=poses[j],sum=a.w+b.w;
      const fit=Math.max((Math.abs(a.x-b.x)-4)/(.621*sum),(Math.abs(a.y-b.y)-4)/(.621*sum*aspect));
      a.fit=Math.min(a.fit,fit);b.fit=Math.min(b.fit,fit);
    }
    poses.forEach(({x,y,w,fit},i)=>{
      const width=Math.max(44,w*Math.min(1,fit));
      orbitCards[i].style.transform='translate3d('+(x-maxW/2).toFixed(2)+'px,'+(y-maxH/2).toFixed(2)+'px,0) scale('+(width/maxW).toFixed(6)+')';
    });
  }
  function size(){
    W=orbit.clientWidth;H=orbit.clientHeight;copyW=centre.offsetWidth;copyH=centre.offsetHeight;
    maxW=W*.362;maxH=maxW*1.16;buildTrack();
    orbitCards.forEach(a=>{a.style.left='0';a.style.top='0';a.style.setProperty('--cw',maxW+'px');a.style.setProperty('--ch',maxH+'px');});
    paint();
  }
  function tick(now){
    if(previous)phase=(phase+Math.min(90,Math.max(0,now-previous))/52000)%1;
    previous=now;paint();raf=requestAnimationFrame(tick);
  }
  function sync(){
    const moving=onscreen&&!held()&&!reduced.matches&&!paused&&!document.hidden;
    orbit.dataset.moving=String(moving);
    if(moving&&!raf){previous=0;raf=requestAnimationFrame(tick);}
    if(!moving&&raf){cancelAnimationFrame(raf);raf=0;previous=0;}
  }
  orbitCards.forEach(a=>{
    a.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'||(e.pointerType==='pen'&&!e.buttons)){over=a;sync();}});
    a.addEventListener('pointerleave',()=>{if(over===a)over=null;sync();});
    a.addEventListener('pointerdown',()=>{pressed=true;sync();});
    a.addEventListener('focus',()=>{focused=a.matches(':focus-visible');sync();});
    a.addEventListener('blur',()=>{focused=false;sync();});
    a.addEventListener('keydown',e=>{focused=true;sync();if(e.key===' '){e.preventDefault();a.click();}});
  });
  const release=()=>{pressed=false;sync();};
  addEventListener('pointerup',release,{passive:true});addEventListener('pointercancel',release,{passive:true});
  if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{onscreen=entry.isIntersecting;sync();}).observe(orbit);
  else onscreen=true;
  if('ResizeObserver' in window){const ro=new ResizeObserver(size);ro.observe(orbit);ro.observe(centre);}
  addEventListener('resize',size,{passive:true});
  document.fonts?.ready.then(size);
  const galleryDialog=document.querySelector('#photo-viewer');
  galleryDialog.addEventListener('close',()=>requestAnimationFrame(sync));
  if('MutationObserver' in window)new MutationObserver(sync).observe(galleryDialog,{attributes:true,attributeFilter:['open']});
  reduced.addEventListener('change',sync);document.addEventListener('visibilitychange',()=>{html.dataset.pageHidden=String(document.hidden);sync();});
  motions.forEach(button=>button.addEventListener('click',sync));size();sync();
})();
/* The enlarged photo keeps the original album order; a contact thumbnail also
 * enlarges without opening the map or any external service. No-JS links stay real. */
const viewer=document.querySelector('#photo-viewer');
if(viewer && typeof viewer.showModal==='function'){
  const full=viewer.querySelector('.viewer-image'),caption=viewer.querySelector('.viewer-caption'),
    close=viewer.querySelector('.viewer-close'),[back,forward]=viewer.querySelectorAll('.viewer-nav button');
  let group=[],index=0,trigger=null;
  function show(next){
    index=(next+group.length)%group.length;
    const picture=group[index];full.src=picture.href;full.alt=picture.alt;
    caption.textContent='Кадр '+(index+1)+' из '+group.length+(full.alt?' · '+full.alt:'');
    back.disabled=forward.disabled=group.length<2;
  }
  function openView(link,photos,initial,world){
    group=photos;trigger=link;viewer.dataset.world=world;show(initial);
    viewer.showModal();document.body.classList.add('viewer-open');
  }
  const allTraining=document.querySelector('.orbit-open');
  allTraining.hidden=false;
  allTraining.addEventListener('click',()=>openView(allTraining,trainingPhotos,0,'blue'));
  orbitCards.forEach((link,i)=>link.addEventListener('click',event=>{
    if(!primaryClick(event))return;
    event.preventDefault();openView(link,trainingPhotos,i,'blue');
  }));
  document.querySelectorAll('.film,.gallerygrid,.arrival-photo').forEach(album=>{
    album.addEventListener('click',event=>{
      const link=event.target.closest('a[href]');
      if(!link||!album.contains(link)||!link.querySelector('img')||!primaryClick(event))return;
      const links=[...album.querySelectorAll('a[href]')].filter(a=>!a.closest('[hidden]'));
      const i=links.indexOf(link);if(i<0)return;
      event.preventDefault();openView(link,links.map(photoFrom),i,'green');
    });
  });
  close.addEventListener('click',()=>viewer.close());
  back.addEventListener('click',()=>show(index-1));forward.addEventListener('click',()=>show(index+1));
  viewer.addEventListener('keydown',event=>{
    if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
      event.preventDefault();show(index+(event.key==='ArrowLeft'?-1:1));
    }
  });
  viewer.addEventListener('click',event=>{
    if(event.target!==viewer)return;
    const r=viewer.getBoundingClientRect();
    if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)viewer.close();
  });
  viewer.addEventListener('close',()=>{
    document.body.classList.remove('viewer-open');full.removeAttribute('src');full.alt='';
    if(trigger&&trigger.isConnected)trigger.focus({preventScroll:true});
  });
}

const hero = document.querySelector('.hero');
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => hero.classList.toggle('is-onscreen', entry.isIntersecting)).observe(hero);
}
