(() => {
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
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
const comparison = document.querySelector('.groom-case');
const quickBook = document.querySelector('.quick-book');
const chapterLinks = [...chapters.querySelectorAll('a')];
const sections = chapterLinks.map(a => document.querySelector(a.getAttribute('href')));
const contacts = document.querySelector('#contacts');
let gateVisible=true,realmVisible=false,pending=false;
const progress = document.querySelector(".scroll-progress");
function updateWorld() {
  if(progress)progress.style.transform = "scaleX(" + Math.max(0, Math.min(1, scrollY / Math.max(1, html.scrollHeight - innerHeight))) + ")";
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
  const t=reduced.matches?1:Math.min(1,Math.max(0,fraction/.85));
  stage.style.setProperty('--travel',t);
  const dolly=t*t*(3-2*t);
  // Size the visible silhouette to the free blue area above the caption.
  // Bake the full-cover width into the element only once per viewport size:
  // all travel is a transform and the very same image stays behind the footer.
  const w=sky.clientWidth,h=sky.clientHeight,cover=Math.ceil(1.84*Math.hypot(w,h));
  const upper=Math.min(h * .16, 84),lower=gateGuide.offsetTop;
  const far=Math.max(64,Math.min(w*.35,h*.23,(lower-upper)*.59));
  const lift=Math.max(h*.05,Math.min(h*.26,(h-lower-upper)/2));
  const size=Math.pow(far/cover,Math.pow(1-dolly,1.35));
  const atmosphere=Math.min(1,Math.max(0,(1-dolly)*11));
  sky.classList.toggle('is-travelling',canMove&&fraction>0&&fraction<.99);
  if(lens.style.width!==cover+'px')lens.style.width=cover+'px';
  sky.style.setProperty('--lens',size.toFixed(6));
  sky.style.setProperty('--lift',(lift*(1-dolly)).toFixed(2)+'px');
  sky.style.setProperty('--turn',(-40*(1-dolly)).toFixed(2)+'deg');
  sky.style.setProperty('--sky',atmosphere.toFixed(3));
  sky.style.setProperty('--stars',(1+1.6*dolly).toFixed(4));
  const wash=Math.min(1,Math.max(0,(fraction-.44)/.33));
  stage.style.setProperty('--gate-wash',String(wash*wash*(3-2*wash)));
  const pos=sections.map(el=>el.getBoundingClientRect());
  const contactsTop=contacts.getBoundingClientRect().top;
  const line=Math.min(innerHeight*.32,180);
  chapters.hidden=pos[0].top>line || contactsTop<line;
  let active=pos[2].top<=line?2:pos[1].top<=line?1:0;
  chapterLinks.forEach((a,i)=>{if(i===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});
  chapters.dataset.world=active===2?'green':'blue';
  const compareBox=comparison?.getBoundingClientRect();
  const overControls=compareBox && compareBox.top<innerHeight && compareBox.bottom>innerHeight-100;
  quickBook.hidden=!mobile.matches || pos[0].bottom>0 || contactsTop<=innerHeight || overControls;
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
document.fonts?.ready.then(schedule);
updateWorld();
})();
