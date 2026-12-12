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
  if (!reduced.matches && document.documentElement.dataset.manualPause !== 'true' && panels[next].animate) panels[next].animate(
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

/* Keep the four natural source photos and their order independent of the current
 * thumbnail arrangement. The three thumbnail slots stay operable with a keyboard. */
const portrait=document.querySelector('.portrait-book');
const major=portrait.querySelector('.training-main-photo');
const smaller=[...portrait.querySelectorAll('.training-thumb')];
function photoFrom(link){
  const picture=link.querySelector('img');
  return {href:link.href,src:picture.getAttribute('src'),alt:picture.alt,
    width:picture.getAttribute('width'),height:picture.getAttribute('height'),
    title:link.dataset.photoTitle||'',order:Number(link.dataset.photoOrder)||0};
}
const trainingPhotos=[major,...smaller].map(photoFrom).sort((a,b)=>a.order-b.order);
let featured=0;
function paintShot(link,rec,isMain){
  const img=link.querySelector('img');
  link.href=rec.src;
  link.dataset.photoOrder=String(rec.order);
  link.dataset.photoTitle=rec.title;
  link.setAttribute('aria-label',(isMain?'Увеличить':'Показать')+' кадр '+rec.order+' из '+trainingPhotos.length+': '+rec.title);
  img.setAttribute('width',rec.width);img.setAttribute('height',rec.height);
  img.alt=rec.alt;img.src=rec.src;
  if(!isMain)link.querySelector('span').textContent=rec.title;
}
function primaryClick(event){
  return !event.defaultPrevented && event.button===0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey;
}
smaller.forEach(link=>{
  link.setAttribute('role','button');
  link.addEventListener('keydown',event=>{if(event.key===' '){event.preventDefault();link.click();}});
  link.addEventListener('click',event=>{
    if(!primaryClick(event))return;
    event.preventDefault();
    const previous=featured;
    featured=Number(link.dataset.photoOrder)-1;
    paintShot(major,trainingPhotos[featured],true);
    paintShot(link,trainingPhotos[previous],false);
    portrait.querySelector('.shot-status span').textContent='Кадр '+(featured+1)+' из '+trainingPhotos.length;
    portrait.querySelector('.shot-status strong').textContent=trainingPhotos[featured].title;
  });
});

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
  major.addEventListener('click',event=>{
    if(!primaryClick(event))return;
    event.preventDefault();openView(major,trainingPhotos,featured,'blue');
  });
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
