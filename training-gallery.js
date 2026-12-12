(() => {
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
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
    escapeTimer=setTimeout(settle,1650);
    paint();sync();
  }
  // Every photograph centre follows exactly the same Euclidean circle. No stretched
  // ellipse, corner interpolation, size-based displacement or rotating typography.
  let W=0,H=0,cardW=0,cardH=0,radius=0;
  const held=()=>!!over||pressed||focused||document.querySelector('#photo-viewer').open;
  function paint(now=performance.now()){
    if(!W||!H)return;
    for(let i=0;i<orbitCards.length;i++){
      let a=((phase+(i+1)/orbitCards.length)*2-.5)*Math.PI,r=radius,flight='';
      if(launch){
        // A short corkscrew from the same point. Ease out to the exact R10 rail;
        // the seven prints land upright without stretching or changing their size.
        // Once the green ink fills the disc, then the album comes forward.
        const t=Math.max(0,Math.min(1,(now-launch-430-i*47)/650));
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
  let boost=0,lastScroll=scrollY;
  function tick(now){
    if(launch&&now-launch>=1390)settle();
    if(previous&&!entrance){
      const dt=Math.min(75,Math.max(0,now-previous));
      // Accelerate gently as the disc crosses the viewport, then coast.
      const speed=Math.min(1,Math.abs(scrollY-lastScroll)/Math.max(1,dt));
      boost+=(speed-boost)*(1-Math.exp(-dt/(speed>boost?100:520)));
      phase=(phase+dt*(1+boost*2.5)/44000)%1;
    }
    lastScroll=scrollY;
    previous=now;paint(now);raf=requestAnimationFrame(tick);
  }
  function sync(){
    if(entrance&&(reduced.matches||held()||(launch&&(!onscreen||document.hidden))))return settle();
    const moving=onscreen&&!held()&&!reduced.matches&&!document.hidden;
    orbit.dataset.moving=String(moving);
    if(moving&&!raf){previous=0;lastScroll=scrollY;raf=requestAnimationFrame(tick);}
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
  reduced.addEventListener('change',sync);document.addEventListener('visibilitychange',()=>{document.documentElement.dataset.pageHidden=String(document.hidden);sync();});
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
})();
