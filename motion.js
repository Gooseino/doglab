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
    const lift=parseFloat(plane.style.getPropertyValue('--lift'))||0;
    ctx.clearRect(0,0,w,h);
    ctx.save();ctx.translate(w/2,h/2-lift);
    for(const [angle,phase,speed] of seeds) {
      const p=1-(phase+time*speed)%1;
      const r=Math.min(w,h)*.07+Math.hypot(w,h)*.56*p*p;
      // Bend the star field near the moving edge of the portal.
      const rim=Math.min(w*.35,h*.23)*.31*Math.exp(t*t*4);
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

  // The hero has a small orbit around the native pointer. Keep touch and text selection clear.
  const orbit=document.createElement('span');
  orbit.className='pointer-orbit';orbit.setAttribute('aria-hidden','true');
  hero.append(orbit);
  let lastTrail=0;
  hero.addEventListener('pointermove',e=>{
    if(still() || !fine.matches || e.pointerType!=='mouse')return;
    const r=hero.getBoundingClientRect();
    const x=e.clientX-r.left,y=e.clientY-r.top;
    orbit.style.translate=x+'px '+y+'px';
    if(e.timeStamp-lastTrail<55 || e.target.closest('a,button'))return;
    lastTrail=e.timeStamp;
    const spark=document.createElement('i');
    spark.className='stardust'; spark.style.left=x+'px';spark.style.top=y+'px';
    hero.append(spark);
    const fade=spark.animate([{opacity:.8},{opacity:0,translate:'0 12px',scale:.2}],{duration:380});
    fade.onfinish=()=>spark.remove();
  });
  const brand=$('.brand');
  let hits=0,timeout;
  brand.addEventListener('click',()=>{
    if(still())return;
    clearTimeout(timeout);
    timeout=setTimeout(()=>{hits=0},1700);
    if(++hits!==3)return;
    hits=0;
    for(let i=0;i<6;i++){
      const paw=document.createElement('span');
      paw.className='paw';paw.setAttribute('aria-hidden','true');
      paw.style.left=10+i*13+'%';paw.style.top=(i%2?70:60)+'%';
      paw.innerHTML='<svg viewBox="0 0 32 32" fill="currentColor"><ellipse cx="6" cy="13" rx="3" ry="4"/><ellipse cx="12" cy="7" rx="3" ry="4"/><ellipse cx="20" cy="7" rx="3" ry="4"/><ellipse cx="26" cy="13" rx="3" ry="4"/><path d="M7 23Q16 6 25 23Q28 31 16 27Q4 31 7 23"/></svg>';
      hero.append(paw);
      paw.animate([{opacity:0},{opacity:1,offset:.26},{opacity:0}],{duration:920,delay:i*120,fill:'both'}).onfinish=()=>paw.remove();
    }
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
  document.addEventListener('click',e=>{
    if(!audio || sound.getAttribute('aria-pressed')!=='true' || !e.target.closest('.portal-action'))return;
    const tone=audio.createOscillator(), gain=audio.createGain(), now=audio.currentTime;
    tone.frequency.setValueAtTime(360,now);tone.frequency.exponentialRampToValueAtTime(740,now+.14);
    gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(.027,now+.018);
    gain.gain.exponentialRampToValueAtTime(.0001,now+.18);
    tone.connect(gain).connect(audio.destination);tone.start();tone.stop(now+.19);
  });
})();
