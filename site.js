const buttons = [...document.querySelectorAll('[data-index]')];
const panels = [...document.querySelectorAll('.panel')];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let selected = 0;
function select(index, direction) {
  const next = (index + panels.length) % panels.length;
  if (next === selected) return;
  const before = slider.offsetHeight;
  panels[selected].hidden = true;
  panels[next].hidden = false;
  buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === next)));
  slider.getAnimations?.().forEach(a => a.cancel());
  if (direction && !reduced.matches && document.documentElement.dataset.manualPause !== 'true' && slider.animate) {
    slider.animate([{height:before+'px'},{height:slider.offsetHeight+'px'}],
      {duration:340,easing:'cubic-bezier(.2,.7,.25,1)'});
    panels[next].querySelectorAll('.row').forEach((row,i) => {
      row.getAnimations().forEach(a => a.cancel());
      row.animate([{opacity:0,translate:'0 8px'},{opacity:1,translate:'0 0'}],
        {duration:240,delay:Math.min(i,8)*28,fill:'backwards'});
    });
  }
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
const world=gate.closest('.world');
const sky=world.querySelector('.portal-plane');
const lens=sky.querySelector('.portal-art');
const gateGuide=gate.querySelector('.portal-guide');
const realm = document.querySelector('.after');
const html = document.documentElement;
const mobile = matchMedia('(max-width:750px)');
const chapters = document.querySelector('.chapter-nav');
const quickBook = document.querySelector('.quick-book');
const chapterLinks = [...chapters.querySelectorAll('a')];
const sections = chapterLinks.map(a => document.querySelector(a.getAttribute('href')));
const contacts = document.querySelector('#contacts');
let gateVisible=true,realmVisible=false,pending=false;
const progress = document.querySelector(".scroll-progress");
function updateWorld() {
  progress.style.transform = "scaleX(" + Math.max(0, Math.min(1, scrollY / Math.max(1, html.scrollHeight - innerHeight))) + ")";
  pending=false;
  const canMove=!reduced.matches && !document.hidden;
  gate.classList.toggle('is-running',gateVisible && canMove);
  realm.classList.toggle('is-awake',realmVisible && canMove);
  world.classList.toggle('is-flowing',canMove&&(gateVisible||realmVisible));
  // Use the physical distance from #portal, not time since first paint. Both
  // a direct link and a chapter link land on the distant view. No scroll trap.
  const gateTop=gate.getBoundingClientRect().top;
  const travel=Math.max(1,gate.offsetHeight-stage.offsetHeight);
  const fraction=Math.min(1,Math.max(0,-gateTop/travel));
  const t=reduced.matches?1:Math.min(1,Math.max(0,(fraction-.05)/.84));
  stage.style.setProperty('--travel',t);
  const dolly=t*t*(3-2*t);
  // Size the visible silhouette to the free blue area above the caption.
  // Bake the full-cover width into the element only once per viewport size:
  // all travel is a transform and the very same image stays behind the footer.
  const w=sky.clientWidth,h=sky.clientHeight,cover=Math.ceil(1.76*Math.hypot(w,h));
  const upper=Math.min(h * .16, 84),lower=gateGuide.offsetTop;
  const far=Math.max(64,Math.min(w*.35,h*.23,(lower-upper)*.59));
  const lift=Math.max(h*.05,Math.min(h*.26,(h-lower-upper)/2));
  const size=Math.pow(far/cover,1-dolly);
  const atmosphere=Math.min(1,Math.max(0,(1-dolly)*11));
  sky.classList.toggle('is-travelling',canMove&&fraction>0&&fraction<.99);
  if(lens.style.width!==cover+'px')lens.style.width=cover+'px';
  sky.style.setProperty('--lens',size.toFixed(6));
  sky.style.setProperty('--lift',(lift*(1-dolly)).toFixed(2)+'px');
  sky.style.setProperty('--turn',(-40*(1-dolly)).toFixed(2)+'deg');
  sky.style.setProperty('--sky',atmosphere.toFixed(3));
  sky.style.setProperty('--stars',(1+1.6*dolly).toFixed(4));
  const wash=Math.min(1,Math.max(0,(fraction-.53)/.30));
  stage.style.setProperty('--gate-wash',String(wash*wash*(3-2*wash)));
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
addEventListener('scroll',schedule,{passive:true});
addEventListener('resize',schedule,{passive:true});
addEventListener('load',schedule);addEventListener('pageshow',schedule);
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
// Crop in the original plate's pixels: [left, top, width, optional pan]. Height follows
// the same 4:5 window in the page and the dialog. For different poses, pan each
// portrait within its half instead of stitching unrelated faces down the middle.
const pairs=[
 [12, [43,177,182],    [428,180,198]],
 [ 1, [50,156,217,.40],[429,146,207,.91]],
 [ 2, [76,367,190,.96],[428,196,233,.34]],
 [ 3, [51,154,179],    [410,157,172]],
 [ 4, [75,151,192,.76],[432,187,236,.45]],
 [ 5, [49,154,220,.31],[430,144,220,.52]],
 [ 6, [52,151,229],    [385,158,180]],
 [ 7, [52,174,217,.6], [390,128,201,.49]],
 [ 8, [47,232,220,.99],[466,233,204,.04]],
 [ 9, [205,232,125,1], [508,194,168,.02]],
 [10, [60,152,214,.34],[430,189,224,.36]],
 [11, [217,196,126],   [406,165,146]],
 [13, [121,200,170],   [534,272,87]],
 [14, [118,211,169],   [515,147,145]]
];
let pair=0;
function split(){
 const n=Number(range.value);
 frame.style.setProperty('--split',n+'%');
 frame.querySelector('.tag-before').hidden=n<25;
 frame.querySelector('.tag-after').hidden=n>65;
 range.setAttribute('aria-valuetext','До '+n+'%, после '+(100-n)+'%');
}
function crop(image,src,[x,y,width,pan=0]){
 image.style.setProperty('--crop-x',x);
 image.style.setProperty('--crop-y',y);
 image.style.setProperty('--crop-w',width);
 image.style.setProperty('--pan',pan);
 image.src=src;
}
function newPair(delta){
 pair=(pair+delta+pairs.length)%pairs.length;
 const [asset,before,after]=pairs[pair];
 const src='photos/work'+asset+'.webp';
 crop(beforeImage,src,before);
 crop(afterImage,src,after);
 beforeImage.alt='До груминга, работа '+(pair+1);
 afterImage.alt='После груминга, работа '+(pair+1);
 count.textContent='Работа '+(pair+1)+' из '+pairs.length;
 range.value='50';split();
 if(!reduced.matches) frame.animate?.([{opacity:.4},{opacity:1}],{duration:280});
}
document.querySelectorAll('[data-pair-step]').forEach(button=>button.addEventListener('click',()=>newPair(Number(button.dataset.pairStep))));
range.addEventListener('input',split);
split();
if(big&&typeof big.showModal==='function'){
 zoom.hidden=false;
 const enlarged=big.querySelector('.pair-enlarged');
 const original=big.querySelector('.pair-original'),plate=big.querySelector('.pair-plate');
 function showOriginal(visible){
  frame.hidden=visible;
  plate.hidden=!visible;
  original.textContent=visible?'К сравнению':'Оригинал';
 }
 original.addEventListener('click',()=>showOriginal(plate.hidden));
 zoom.addEventListener('click',()=>{
  plate.src=beforeImage.src;
  plate.alt='До и после груминга, работа '+(pair+1)+' целиком';
  enlarged.append(frame);
  big.showModal();document.body.classList.add('viewer-open');
 });
 big.querySelector('.pair-close').addEventListener('click',()=>big.close());
 big.addEventListener('click',event=>{
  if(event.target!==big)return;
  const b=big.getBoundingClientRect();
  if(event.clientX<b.left||event.clientX>b.right||event.clientY<b.top||event.clientY>b.bottom)big.close();
 });
 big.addEventListener('close',()=>{
  showOriginal(false);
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
  return {href:link.href,alt:picture.alt,title:link.dataset.photoTitle||'',width:Number(link.dataset.nativeWidth)||0,
    height:Number(link.dataset.nativeHeight)||0,variant:link.dataset.photoVariant||'',session:link.dataset.sessionSrc||'',
    sessionW:Number(link.dataset.sessionWidth)||0,sessionH:Number(link.dataset.sessionHeight)||0};
}
const trainingPhotos=orbitCards.map(photoFrom);
function primaryClick(event){
  return !event.defaultPrevented && event.button===0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey;
}
/* Upright prints orbit a fixed central inscription at equal angular distances.
   The stable album button is available alongside direct touch and keyboard targets. */
(() => {
  orbit.dataset.enhanced='true';
  const centre=orbit.querySelector('.poster-copy');
  let phase=0,raf=0,previous=0,onscreen=false,over=null,pressed=false,focused=false;
  // Do not hide anything unless the observer and motion are both available.
  // The text stays at its natural size throughout, including while its mask opens.
  let entrance=null,launch=0,escapeTimer=0,depth=null;
  // A small number of lights at different distances give the camera a
  // foreground to pass. They exist only for the first approach, never at rest.
  function addDepth(){
    depth=document.createElement('div');
    depth.className='orbit-depth';
    for(let i=0;i<48;i++){
      const light=document.createElement('i');
      const distance=7+((i*73)%41);
      light.style.setProperty('--angle',(i*137.51).toFixed(2)+'deg');
      light.style.setProperty('--far',-distance+'cqi');
      light.style.setProperty('--near',-(distance*3+30+i%7*9)+'cqi');
      depth.append(light);
    }
    orbit.querySelector('.orbit-window').prepend(depth);
  }
  function settle(){
    if(!entrance)return;
    entrance.disconnect();entrance=null;
    clearTimeout(escapeTimer);launch=0;
    depth?.remove();depth=null;
    delete orbit.dataset.entrance;
    paint();sync();
  }
  function reveal(){
    if(!entrance||launch)return;
    entrance.disconnect();
    launch=performance.now();
    orbit.dataset.entrance='opening';
    escapeTimer=setTimeout(settle,3260);
    paint();sync();
  }
  // Every photograph centre follows exactly the same Euclidean circle. No stretched
  // ellipse, corner interpolation, size-based displacement or rotating typography.
  let W=0,H=0,cardW=0,cardH=0,radius=0;
  const held=()=>!!over||pressed||focused||document.querySelector('#photo-viewer').open;
  function paint(now=performance.now()){
    if(!W||!H)return;
    for(let i=0;i<orbitCards.length;i++){
      let a=((phase+i/orbitCards.length)*2-.72)*Math.PI,r=radius,flight='';
      if(launch){
        // A short corkscrew from the same point. Ease out to the exact R10 rail;
        // the seven prints land upright without stretching or changing their size.
        // Once the green ink fills the disc, then the album comes forward.
        const t=Math.max(0,Math.min(1,(now-launch-1750-i*30)/685));
        const u=(1-t)*(1-t)*(1+1.52*t);
        a-=1.17*u;r*=1-u;
        flight=' rotate('+(-30*u).toFixed(2)+'deg) scale('+(1-u).toFixed(4)+')';
      }
      const x=W/2+r*Math.cos(a)-cardW/2,y=H/2+r*Math.sin(a)-cardH/2;
      orbitCards[i].style.transform='translate3d('+x.toFixed(2)+'px,'+y.toFixed(2)+'px,0)'+flight;
    }
  }
  function size(){
    W=orbit.clientWidth;H=orbit.clientHeight;const d=Math.min(W,H);
    if(!d)return;
    // Reserve room for the enlarged visible border, not the transparent corners.
    // Measurements happen on resize/font changes only; animation still updates
    // seven transforms, and all centres travel on exactly the same circle.
    const wide=Math.min(1,Math.max(0,(d-380)/210)),target=Math.max(50,d*(.196+.019*wide));
    const bounds=orbit.getBoundingClientRect(),middle=bounds.left+W/2,cy=bounds.top+H/2;
    const edge=Math.min(middle,document.documentElement.clientWidth-middle),cardStyle=getComputedStyle(orbitCards[0]);
    const lift=parseFloat(cardStyle.getPropertyValue('--lift'))||1.08;
    const corner=(parseFloat(cardStyle.getPropertyValue('--print-round'))||12)/100;
    const rail=w=>Math.min(d*.423,edge-w*.55-3);
    const lines=[],nodes=document.createTreeWalker(centre,NodeFilter.SHOW_TEXT);
    while(nodes.nextNode()){
      if(!nodes.currentNode.textContent.trim())continue;
      const line=document.createRange();line.selectNodeContents(nodes.currentNode);
      for(const rect of line.getClientRects())if(rect.width)lines.push([
        Math.max(Math.abs(rect.left-middle),Math.abs(rect.right-middle)),
        Math.max(Math.abs(rect.top-cy),Math.abs(rect.bottom-cy))]);
    }
    function clears(w){
      const ww=w*lift,hh=ww*1.04,rx=ww*corner,ry=hh*corner,r=rail(w);
      // A rounded print is its smaller core rectangle plus a corner ellipse.
      // Conservatively bound that ellipse by its larger radius for all 360°.
      return lines.every(([x,y])=>Math.hypot(x+ww*.5-rx,y+hh*.5-ry)+Math.max(rx,ry)+3.0<=r);
    }
    cardW=target;
    if(!clears(target)){
      let lo=44,hi=target;
      for(let j=0;j<9;j++){const mid=(lo+hi)/2;if(clears(mid))lo=mid;else hi=mid;}
      cardW=lo;
    }
    cardH=cardW*1.04;radius=rail(cardW);
    orbit.style.setProperty('--circle-rail',(radius/d*1000).toFixed(2)+'px');
    orbitCards.forEach(a=>{a.style.left='0';a.style.top='0';a.style.setProperty('--cw',cardW.toFixed(2)+'px');a.style.setProperty('--ch',cardH.toFixed(2)+'px');});
    paint();
  }
  function tick(now){
    if(launch&&now-launch>=2660)settle();
    if(previous&&!entrance)phase=(phase+Math.min(90,Math.max(0,now-previous))/52000)%1;
    previous=now;paint(now);raf=requestAnimationFrame(tick);
  }
  function sync(){
    if(entrance&&(reduced.matches||held()||(launch&&(!onscreen||document.hidden))))return settle();
    const moving=onscreen&&!held()&&!reduced.matches&&!document.hidden;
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
  if('IntersectionObserver' in window){
    new IntersectionObserver(([entry])=>{onscreen=entry.isIntersecting;sync();}).observe(orbit);
    if(!reduced.matches){
      // The centre reaching the viewport (not the first pixel of the section)
      // starts a single reveal. The native links also work before it or without JS.
      entrance=new IntersectionObserver(([entry])=>{
        // Wait until the vanishing point is in view, even on a slow scroll.
        // On very short screens advance sooner so the copy cannot stay hidden.
        const targetHeight=entry.boundingClientRect.height;
        const short=(entry.rootBounds?.height||innerHeight)<targetHeight*.8;
        if(entry.isIntersecting&&(entry.intersectionRatio>=.8||short)){
          onscreen=true;reveal();
        }
      },{threshold:[0,.8]});
      entrance.observe(centre);
      orbit.dataset.entrance='seed';addDepth();
      orbit.closest('.orbit-book').addEventListener('focusin',settle,{once:true});
    }
  }else onscreen=true;
  if('ResizeObserver' in window){const ro=new ResizeObserver(size);ro.observe(orbit);ro.observe(centre);}
  addEventListener('resize',size,{passive:true});
  document.fonts?.ready.then(size);
  const galleryDialog=document.querySelector('#photo-viewer');
  galleryDialog.addEventListener('close',()=>requestAnimationFrame(sync));
  if('MutationObserver' in window)new MutationObserver(sync).observe(galleryDialog,{attributes:true,attributeFilter:['open']});
  reduced.addEventListener('change',sync);document.addEventListener('visibilitychange',()=>{html.dataset.pageHidden=String(document.hidden);sync();});
  size();sync();
})();
/* The enlarged photo keeps the original album order; a contact thumbnail also
 * enlarges without opening the map or any external service. No-JS links stay real. */
const viewer=document.querySelector('#photo-viewer');
if(viewer && typeof viewer.showModal==='function'){
  const full=viewer.querySelector('.viewer-image'),caption=viewer.querySelector('.viewer-caption'),
    close=viewer.querySelector('.viewer-close'),[back,forward]=viewer.querySelectorAll('.viewer-nav button');
  const source=viewer.querySelector('.viewer-source'),detail=source.querySelector('.viewer-detail'),variantButton=source.querySelector('.viewer-variant');
  let group=[],index=0,trigger=null,sessionOpen=false;
  let flight;
  function fly(reverse) {
    if (reduced.matches || !full.animate || !trigger) return;
    const thumb = trigger.querySelector('img') || trigger;
    const a=thumb.getBoundingClientRect(), b=full.getBoundingClientRect();
    if (!a.width || !b.width || !b.height) return;
    const dx=a.left+a.width/2-b.left-b.width/2, dy=a.top+a.height/2-b.top-b.height/2;
    const start={transform:'translate('+dx+'px,'+dy+'px) scale('+Math.min(a.width/b.width,a.height/b.height)+')',opacity:.25};
    const end={transform:'none',opacity:1};
    return full.animate(reverse?[end,start]:[start,end],{duration:reverse?220:380,easing:'cubic-bezier(.22,.75,.22,1)'});
  }
  function dismiss(){
    flight?.cancel();
    flight=fly(true);
    if(flight) flight.onfinish=()=>viewer.close();
    else viewer.close();
  }
  function show(next,session=false){
    flight?.cancel();
    const direction=Math.sign(next-index);
    if(viewer.open && !reduced.matches) flight=full.animate?.(
      [{opacity:.3,translate:(direction*36)+'px 0'},{opacity:1,translate:'0 0'}],{duration:240});
    index=(next+group.length)%group.length;
    const picture=group[index],training=!!picture.width;
    sessionOpen=!!(session&&picture.session);
    const width=sessionOpen?picture.sessionW:picture.width,height=sessionOpen?picture.sessionH:picture.height;
    const sourceURL=sessionOpen?picture.session:picture.href,albumNumber='Кадр '+(index+1)+' из '+group.length;
    viewer.dataset.training=String(training);
    full.src=sourceURL;full.alt=sessionOpen?'Кинолог в камуфляже наклонился к коричневой собаке в зале':picture.alt;
    if(training){full.width=width;full.height=height;full.style.setProperty('--photo-ratio',width+'/'+height);}
    else{full.removeAttribute('width');full.removeAttribute('height');full.style.removeProperty('--photo-ratio');}
    source.hidden=!training;
    if(training){
      detail.textContent=(picture.variant==='approved'&&!sessionOpen?'Кадр из коллажа':'Исходное фото')+' · '+width+' × '+height;
      variantButton.hidden=!picture.session;
      if(picture.session)variantButton.textContent=sessionOpen?'Вернуться к кадру из коллажа':'Фото этого занятия в другом ракурсе';
    }
    caption.textContent=albumNumber+(sessionOpen?' · Другой ракурс занятия':(training?' · '+picture.title:full.alt?' · '+full.alt:''));
    back.disabled=forward.disabled=group.length<2;
  }
  function openView(link,photos,initial,world){
    group=photos;trigger=link;viewer.dataset.world=world;show(initial);
    viewer.showModal();document.body.classList.add('viewer-open');
    flight=fly(false);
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
  variantButton.addEventListener('click',()=>show(index,!sessionOpen));
  close.addEventListener('click',dismiss);
  viewer.addEventListener('cancel',e=>{e.preventDefault();dismiss();});
  const film=viewer.querySelector('.viewer-film');
  let touch;
  film.addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null;},{passive:true});
  film.addEventListener('touchend',e=>{
    if(!touch || e.touches.length || window.visualViewport?.scale>1)return;
    const dx=e.changedTouches[0].clientX-touch.clientX, dy=e.changedTouches[0].clientY-touch.clientY;
    touch=null;
    if(dy>80 && dy>Math.abs(dx)*1.3)dismiss();
    else if(Math.abs(dx)>50 && Math.abs(dx)>Math.abs(dy)*1.3 && group.length>1)show(index-Math.sign(dx));
  },{passive:true});
  back.addEventListener('click',()=>show(index-1));forward.addEventListener('click',()=>show(index+1));
  viewer.addEventListener('keydown',event=>{
    if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
      event.preventDefault();show(index+(event.key==='ArrowLeft'?-1:1));
    }
  });
  viewer.addEventListener('click',event=>{
    if(event.target!==viewer)return;
    const r=viewer.getBoundingClientRect();
    if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dismiss();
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
