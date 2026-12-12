(() => {
  const $ = sel => document.querySelector(sel);
  const all = sel => [...document.querySelectorAll(sel)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover:hover) and (pointer:fine)');
  const still = () => reduced.matches || document.documentElement.dataset.manualPause === 'true';
  const header = $('header'), menu = $('.menu-toggle'), nav = $('#main-nav');
  menu.hidden = false;
  function toggle(open) {
    menu.setAttribute('aria-expanded', String(open));
    header.classList.toggle('expanded', open);
  }
  menu.onclick = () => toggle(!header.classList.contains('expanded'));
  document.addEventListener('click', e => {
    if (!header.contains(e.target) || e.target.closest('a')) toggle(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && header.classList.contains('expanded')) {
      toggle(false); menu.focus();
    }
  });
  header.addEventListener('focusout', e => {
    if (e.relatedTarget && !header.contains(e.relatedTarget)) toggle(false);
  });
  let last = scrollY;
  function scrollHeader() {
    const y = scrollY;
    if (Math.abs(y-last)<7 && y>85) return;
    header.classList.toggle('away', y>85 && y>last);
    last = y;
  }
  addEventListener('scroll',scrollHeader,{passive:true});
  // Follow the active item without changing layout or keyboard focus.
  function marker(host, attr) {
    const dot = document.createElement('span');
    dot.className='selection'; dot.setAttribute('aria-hidden','true');
    host.append(dot);
    function move() {
      const current = host.querySelector('['+attr+'="true"],['+attr+'="location"]');
      if(!current || !host.offsetWidth)return;
      dot.style.width=current.offsetWidth+'px';
      dot.style.height=current.offsetHeight+'px';
      dot.style.transform='translate('+current.offsetLeft+'px,'+current.offsetTop+'px)';
    }
    new MutationObserver(move).observe(host,{attributes:true,subtree:true,attributeFilter:[attr,'hidden']});
    const sizes=new ResizeObserver(move);
    sizes.observe(host);
    host.querySelectorAll('button,a').forEach(item=>sizes.observe(item));
    document.fonts.ready.then(move);
    move();
  }
  marker($('.filters'),'aria-pressed');
  marker($('.chapter-nav'),'aria-current');
  const links=[...nav.querySelectorAll('a')];
  function current() {
    const active=links.filter(a=>$(a.hash).getBoundingClientRect().top<=innerHeight*.32).pop();
    links.forEach(a=>a.classList.toggle('here',a===active));
  }
  addEventListener('scroll',current,{passive:true});current();

  const hero=$('.hero'), gate=$('#portal'), stage=$('.portal-stage'), plane=$('.portal-plane');
  function track(el) {
    el.addEventListener('pointermove',e=>{
      if(still()||!fine.matches||e.pointerType!=='mouse')return;
      const r=el.getBoundingClientRect();
      el.style.setProperty('--dx',(e.clientX-r.left)/r.width-.5);
      el.style.setProperty('--dy',(e.clientY-r.top)/r.height-.5);
    });
    el.addEventListener('pointerleave',()=>{
      el.style.removeProperty('--dx');el.style.removeProperty('--dy');
    });
  }
  [hero,$('.world'),$('.orbit-stage'),...all('.orbit-shot,.visit-address')].forEach(track);
  // Paint only a few thin trails in the visible region of the gate.
  const canvas=document.createElement('canvas');
  canvas.className='infall'; canvas.setAttribute('aria-hidden','true');
  stage.prepend(canvas);
  const ctx=canvas.getContext('2d');
  const art=$('.portal-art');
  const stars=Array.from({length:420},(_,i)=>[(i*.754877666)%1,(i*.569840296)%1,.65+(i%5)*.24]);
  const seeds=Array.from({length:72},(_,i)=>[i*2.39996,(i*.618034)%1,1+(i%4)*.26]);
  let raf, visible=false, time=0, prev=0, previousY=scrollY, spin=0;
  function draw(now){
    raf=0;
    if(!visible || still() || document.hidden || !ctx)return;
    const w=stage.clientWidth,h=stage.clientHeight;
    if(canvas.width!==w || canvas.height!==h){canvas.width=w;canvas.height=h;}
    const dt=Math.min(48,now-prev);prev=now;
    const delta=scrollY-previousY;previousY=scrollY;
    time+=dt*.00012;
    spin+=delta*.09;
    const t=Number(stage.style.getPropertyValue('--travel'));
    if(delta)plane.style.setProperty('--spin',spin+'deg');
    ctx.clearRect(0,0,w,h);
    // The lens follows the rendered rim including scroll easing and parallax.
    const box=art.getBoundingClientRect();
    const cx=box.left+box.width/2,cy=box.top+box.height/2-stage.getBoundingClientRect().top;
    const rim=art.offsetWidth*(parseFloat(plane.style.getPropertyValue('--lens'))||1)*.31;
    ctx.save();ctx.translate(cx,cy);
    const strength=Math.max(0,1-t*1.35);
    // Inverse radial displacement and angular shear of a stationary star field.
    if(strength>0){
      const warp=(x,y)=>{
        const d=Math.hypot(x,y);
        const q=(d-rim)/Math.max(20,rim*.68);
        const falloff=Math.exp(-q*q);
        const a=Math.atan2(y,x)+falloff*(.48+.11*Math.sin(time*8));
        const radius=d+falloff*rim*.22;
        return [Math.cos(a)*radius,Math.sin(a)*radius];
      };
      ctx.strokeStyle='#a5efff';
      for(const [u,v,size] of stars){
        const x=u*w-cx,y=v*h-cy;
        const d=Math.hypot(x,y);
        if(d<rim*.85)continue;
        const arc=Math.exp(-Math.pow((d-rim*1.32)/Math.max(rim*.55,12),2));
        const start=warp(x,y),end=warp(x*(1+arc*.12),y*(1+arc*.12));
        ctx.globalAlpha=strength*(.22+arc*.62);
        ctx.lineWidth=size;ctx.lineCap='round';
        ctx.beginPath();ctx.moveTo(...start);ctx.lineTo(end[0]+.35,end[1]+.35);ctx.stroke();
      }
    }
    for(const [angle,phase,speed] of seeds) {
      const p=1-(phase+time*speed)%1;
      const r=Math.min(w,h)*.07+Math.hypot(w,h)*.56*p*p;
      // Bend the star field near the moving edge of the portal.
      const bend=Math.exp(-Math.abs(r-rim)/Math.max(14,rim*.23));
      const a=angle+time*.55+(1-p)*.9+spin*.003+bend*.28;
      const length=1+Math.min(16,Math.abs(delta)*.24)*p;
      ctx.globalAlpha=Math.sin(p*Math.PI)*.74*Math.max(0,1-t*1.6);
      ctx.strokeStyle=speed>1.5?'#b7ef72':'#89eaff';
      ctx.lineWidth=speed*.85;
      ctx.beginPath();ctx.moveTo(Math.cos(a)*r,Math.sin(a)*r);
      const tail=a-.004-bend*.045;
      ctx.lineTo(Math.cos(tail)*(r+length),Math.sin(tail)*(r+length));ctx.stroke();
    }
    ctx.restore();
    raf=requestAnimationFrame(draw);
  }
  function sync(){
    if(raf)cancelAnimationFrame(raf);
    previousY=scrollY;
    if(visible && !still() && !document.hidden)raf=requestAnimationFrame(draw);
    else ctx?.clearRect(0,0,canvas.width,canvas.height);
  }
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(gate);
  reduced.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);

  const frame=$('.compare-frame'),range=$('.compare-range');
  let demo;
  function endDemo(){frame.dataset.touched='true';demo?.cancel();}
  ['pointerdown','input','focusin'].forEach(event=>frame.addEventListener(event,endDemo));
  all('[data-pair-step],.pair-zoom').forEach(el=>el.addEventListener('click',endDemo));
  const observer=new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting)return;
    observer.disconnect();
    if(still() || frame.dataset.touched || !CSS.registerProperty)return;
    CSS.registerProperty({name:'--split',syntax:'<percentage>',inherits:true,initialValue:'50%'});
    demo=frame.animate([50,34,64,Number(range.value)].map(n=>({'--split':n+'%'})),{duration:1250,easing:'ease-in-out'});
  },{threshold:.45});
  observer.observe(frame);
  const strip=$('.album .film'), counter=document.createElement('output');
  counter.className='film-count';counter.setAttribute('aria-label','Перейти к фотографии');
  const scrub=document.createElement('input');
  scrub.type='range';scrub.min=1;scrub.max=strip.children.length;scrub.value=1;
  scrub.setAttribute('aria-label','Номер фотографии');
  $('.album-head').after(counter,scrub);
  const step=()=>strip.children[1].offsetLeft-strip.children[0].offsetLeft;
  function count(){
    const n=Math.max(1,Math.min(strip.children.length,Math.round(strip.scrollLeft/step())+1));
    counter.textContent=n+' / '+strip.children.length;scrub.value=n;
  }
  scrub.addEventListener('input',()=>strip.scrollTo({left:(scrub.value-1)*step(),behavior:'instant'}));
  strip.addEventListener('scroll',count,{passive:true});count();
  all('.gallerygrid img,.film img').forEach(img=>{
    if(img.complete)return;
    img.addEventListener('load',()=>{if(!still())img.animate([{opacity:0},{opacity:1}],{duration:350})},{once:true});
  });

  // Use one overlay per visible surface. Native dialogs sit above the page.
  const orbit=document.createElement('span');
  orbit.className='pointer-orbit';orbit.setAttribute('aria-hidden','true');
  const effects=new Set();
  function flash(el,frames,duration,delay=0){
    const anim=el.animate(frames,{duration,delay,fill:'both'});
    effects.add(anim);
    anim.oncancel=anim.onfinish=()=>{effects.delete(anim);el.remove()};
  }
  function hidePointer(){
    orbit.remove();
    effects.forEach(a=>a.cancel());
  }
  let lastTrail=0;
  document.addEventListener('pointermove',e=>{
    if(still() || !fine.matches || e.pointerType!=='mouse')return;
    const host=e.target.closest('dialog[open]')||document.body;
    if(orbit.parentElement!==host)host.append(orbit);
    orbit.style.translate=e.clientX+'px '+e.clientY+'px';
    if(e.timeStamp-lastTrail<38 || effects.size>=22)return;
    lastTrail=e.timeStamp;
    const spark=document.createElement('i');
    spark.className='stardust'; spark.style.left=e.clientX+'px';spark.style.top=e.clientY+'px';
    spark.setAttribute('aria-hidden','true');
    host.append(spark);
    flash(spark,[{opacity:.9},{opacity:0,translate:'0 10px',scale:.2}],410);
  },{passive:true});
  document.documentElement.addEventListener('pointerleave',hidePointer);
  window.addEventListener('blur',hidePointer);
  reduced.addEventListener('change',hidePointer);
  document.addEventListener('keydown',e=>{if(e.key==='Tab')orbit.remove()});
  all('dialog').forEach(d=>d.addEventListener('close',()=>{if(d.contains(orbit))orbit.remove()}));

  // Keep the link's hit area stable while its photograph follows the pointer.
  all('.orbit-shot,.film a,.gallerygrid a,.arrival-photo a').forEach(link=>{
    const photo=link.querySelector('.orbit-print')||link.querySelector('img');
    if(!photo)return;
    photo.classList.add('magnetic');
    link.addEventListener('pointermove',e=>{
      if(still()||!fine.matches||e.pointerType!=='mouse')return;
      const r=link.getBoundingClientRect();
      const x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5;
      photo.style.translate=x*Math.min(18,r.width*.08)+'px '+y*Math.min(16,r.height*.08)+'px';
    });
    const reset=()=>photo.style.removeProperty('translate');
    link.addEventListener('pointerleave',reset);
    reduced.addEventListener('change',reset);
  });

  // Reveal content once, without transforming sticky parents or hiding anchors.
  const reveal=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting)continue;
      const el=entry.target;
      reveal.unobserve(el);
      if(still() || el.matches(':focus-within'))continue;
      const offset=el.querySelector('button,a,input,summary')?'0 0':'0 24px';
      const animation=el.animate([{opacity:.18,translate:offset},{opacity:1,translate:'0 0'}],
        {duration:540,easing:'cubic-bezier(.18,.78,.28,1)'});
      const cancel=()=>animation.cancel();
      el.addEventListener('focusin',cancel);
      reduced.addEventListener('change',cancel);
      animation.onfinish=animation.oncancel=()=>{
        el.removeEventListener('focusin',cancel);
        reduced.removeEventListener('change',cancel);
      };
    }
  },{rootMargin:'0px 0px -5% 0px'});
  all('.training-index,#services>h2,.filters,.gallery-heading,.groom-case,.album,.gallerygrid,#contacts>h2,.contact,.last-call').forEach(el=>reveal.observe(el));

  const pawIcon=document.createElement('span');
  pawIcon.className='paw';pawIcon.setAttribute('aria-hidden','true');
  pawIcon.innerHTML='<svg viewBox="0 0 32 32" fill="currentColor"><ellipse cx="6" cy="13" rx="3" ry="4"/><ellipse cx="12" cy="7" rx="3" ry="4"/><ellipse cx="20" cy="7" rx="3" ry="4"/><ellipse cx="26" cy="13" rx="3" ry="4"/><path d="M7 23Q16 6 25 23Q28 31 16 27Q4 31 7 23"/></svg>';
  function print(host,x,y,angle,delay,large=false){
    const paw=pawIcon.cloneNode(true);
    paw.style.cssText='left:'+x+'px;top:'+y+'px;rotate:'+angle+'deg;width:'+(large?33:18)+'px';
    host.append(paw);
    flash(paw,[{opacity:0,scale:.55},{opacity:1,scale:1,offset:.21},{opacity:0,scale:.95}],large?1250:690,delay);
  }
  let hits=0,timeout;
  $('.brand').addEventListener('click',()=>{
    if(still())return;
    clearTimeout(timeout);
    timeout=setTimeout(()=>{hits=0},1700);
    if(++hits!==3)return;
    hits=0;
    for(let i=0;i<8;i++){
      print(document.body,innerWidth*(.1+.112*i),innerHeight*(.68-.05*i+(i%2?.04:0)),55,i*125,true);
    }
    chime('secret');
  });
  document.addEventListener('click',e=>{
    if(still() || !e.target.closest('.hero-actions .primary,.filters button,.training-cta,.rate-book,.realm-token,.last-call a,.orbit-open'))return;
    const rect=e.target.closest('a,button').getBoundingClientRect();
    const x=rect.left+rect.width/2,y=rect.top;
    const dir=x>innerWidth-80?-1:1;
    for(let i=0;i<3;i++)print(document.body,x+dir*(i*16+6),y+(y<88?1:-1)*(i*14+16),dir*(y<88?135:42),i*85);
  });

  const symbols=[
    'M5 8a3 3 0 1 0 0-6 3 3 0 1 0 0 6Zm0 14a3 3 0 1 0 0-6 3 3 0 1 0 0 6ZM7 7l14 13M7 17 21 4',
    'M3 19h18M5 19V9h14v10M5 13h14M4 5h2m12 0h2',
    'M3 7q9 5 18 0v7q-9 5-18 0ZM12 10v7m-3 0a3 3 0 1 0 6 0'
  ];
  all('.filters button').forEach((btn,i)=>{
    btn.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="'+symbols[i]+'"/></svg>');
  });


  // Telegram opens a draft. The visitor chooses whether to send it.
  all('.panel .row').forEach(row=>{
    const name=row.querySelector('.rate-name').textContent.trim();
    const book=document.createElement('a');
    book.className='rate-book';
    book.href=$('.book').href+'?text='+encodeURIComponent('Здравствуйте! Интересует «'+name+'». Подскажите, пожалуйста, подробности.');
    book.setAttribute('aria-label','Уточнить в Telegram — '+name);
    book.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M3 11 21 4l-4 16-6-5-3 3v-5l8-6-10 5Z"/></svg>';
    row.append(book);
  });
  // Short, opt-in feedback. Never start an audio context on page load.
  const sound=$('.sound');
  let audio;
  sound.hidden=!window.AudioContext;
  sound.onclick=()=>{
    if(!audio)audio=new AudioContext();
    audio.resume();
    const on=sound.getAttribute('aria-pressed')!=='true';
    sound.setAttribute('aria-pressed',String(on));
    sound.textContent=on?'Звук включён':'Звук выключен';
  };
  let lastSound=-Infinity;
  function chime(kind){
    if(!audio || sound.getAttribute('aria-pressed')!=='true')return;
    const now=audio.currentTime;
    if(kind!=='secret' && now-lastSound<.07)return;
    lastSound=now;
    const notes=kind==='secret'?[392,494,587,784]:kind==='gear'?[155]:kind==='photo'?[540]:[360];
    notes.forEach((hz,i)=>{
      const start=now+i*.105, tone=audio.createOscillator(), gain=audio.createGain();
      tone.frequency.setValueAtTime(hz,start);
      tone.frequency.exponentialRampToValueAtTime(kind==='gear'?76:kind==='secret'?hz:kind==='photo'?410:720,start+.13);
      gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(.025,start+.015);
      gain.gain.exponentialRampToValueAtTime(.0001,start+.18);
      tone.connect(gain).connect(audio.destination);tone.start(start);tone.stop(start+.19);
    });
  }
  document.addEventListener('gear-impact',()=>chime('gear'));
  document.addEventListener('click',e=>{
    if(e.target.closest('.film a,.gallerygrid a,.orbit-shot,.viewer-nav,.pair-zoom'))chime('photo');
    else if(e.target.closest('.portal-action'))chime('button');
  });
})();
