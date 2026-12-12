/* A tiny, bounded physics layer. Only the four actual pieces of equipment accept
   pointer input: the viewport, songless vortex and gallery never capture a swipe. */
(() => {
  'use strict';
  const after=document.querySelector('.after'),gate=document.querySelector('#portal'),
    gateStage=gate?.querySelector('.portal-stage'),footer=document.querySelector('footer');
  if(!after||!gateStage||!footer||!window.PointerEvent)return;
  const root=document.documentElement,reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const clamp=(v,lo,hi)=>Math.min(Math.max(v,lo),Math.max(lo,hi));
  const specs=[
    {type:'collar',svg:'dl-collar',w:240,h:175,title:'Ошейник',edge:0,y:.19,lean:-14},
    {type:'lead',svg:'dl-lead',w:150,h:260,title:'Поводок',edge:1,y:.3,lean:14},
    {type:'collar',svg:'dl-collar',w:240,h:175,title:'Ошейник',edge:1,y:.78,lean:14},
    {type:'lead',svg:'dl-lead',w:150,h:260,title:'Поводок',edge:0,y:.82,lean:-17}];
  let groups=[],raf=0,dirty=true,last=0,clock=0,canAnimate=false;
  after.classList.add('play-ready');
  const note=document.createElement('p');note.className='play-note';
  note.innerHTML='<span aria-hidden="true"></span>Амуницию можно перетащить и бросить';
  after.querySelector('.gallery-heading')?.after(note);
  function stage(host,kind){
    const group={host,kind,live:false,items:[],box:null};groups.push(group);
    host.classList.add('realm-play');host.removeAttribute('aria-hidden');
    host.parentElement.removeAttribute('aria-hidden');
    host.querySelectorAll('.realm-gear').forEach(el=>el.remove());
    specs.forEach((s,i)=>{
      const b=document.createElement('button');b.type='button';b.className='realm-token';
      b.dataset.gear=s.type;b.title=s.title+': потяните и бросьте';
      b.setAttribute('aria-label',s.title+'. Перетащить и бросить. С клавиатуры — стрелки или пробел.');
      b.innerHTML='<svg viewBox="0 0 '+s.w+' '+s.h+'" aria-hidden="true" focusable="false"><use href="#'+s.svg+'"/></svg>';
      if(s.type==='lead')b.style.setProperty('--gear-color',i===1?'#e79a57':'#62bbba');
      host.append(b);
      const t={b,s,i,g:group,x:0,y:0,a:s.lean,vx:0,vy:0,va:0,
        hx:0,hy:0,w:1,h:1,mode:'idle',on:true,pid:null,pose:'',ready:false};
      group.items.push(t);
      b.addEventListener('pointerdown',e=>down(t,e));
      b.addEventListener('pointermove',e=>move(t,e));
      b.addEventListener('pointerup',e=>up(t,e,false));
      b.addEventListener('pointercancel',e=>up(t,e,true));
      b.addEventListener('lostpointercapture',e=>{if(t.pid===e.pointerId)up(t,e,true);});
      b.addEventListener('dragstart',e=>e.preventDefault());
      b.addEventListener('click',e=>{e.preventDefault();if(e.detail===0)kick(t,s.edge?-1:1,-.28);});
      b.addEventListener('keydown',e=>{
        const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
        if(dir){e.preventDefault();kick(t,...dir);}
      });
    });
  }
  stage(gateStage.querySelector('.portal-wash .realm-look'),'gate');
  stage(after.querySelector('.realm-field .realm-look'),'field');
  function layout(){
    dirty=false;
    const ar=after.getBoundingClientRect(),gr=gate.getBoundingClientRect(),fr=footer.getBoundingClientRect(),
      view=innerHeight,mobile=innerWidth<=750;
    const tail=Math.ceil(fr.height)+'px';if(root.style.getPropertyValue('--realm-footer-size')!==tail)root.style.setProperty('--realm-footer-size',tail);
    const wasAnimating=canAnimate;
    canAnimate=!reduce.matches&&root.dataset.manualPause!=='true'&&!document.hidden;
    const gateFrac=clamp(-gr.top/Math.max(1,gate.offsetHeight-gateStage.offsetHeight),0,1);
    const pocketBox=sel=>{const el=after.querySelector(sel);return el?.getBoundingClientRect()};
    const pockets=mobile?[pocketBox('.pocket-collar'),pocketBox('.pocket-lead')]:[];
    for(const g of groups){
      const f=g.kind==='field',r=g.host.getBoundingClientRect(),W=r.width,H=r.height;
      g.box=r;
      const live=!document.hidden&&r.bottom>5&&r.top<view-5&&(f?ar.bottom>0&&ar.top<view:
        gr.bottom>0&&gr.top<view&&gateFrac>.66&&!reduce.matches&&root.dataset.manualPause!=='true');
      if(!live&&g.live){for(const t of g.items){if(t.pid!==null)releaseCapture(t);if(t.mode==='held'||t.mode==='fly')t.mode='return';}}
      g.live=live;g.host.inert=!live;
      if(W<1||H<1)continue;
      let gutter=(W-Math.min(1200,W*(mobile?.90:.88)))/2;
      for(const t of g.items){
        const {s,i,b}=t,collar=s.type==='collar',prevW=t.w,prevH=t.h,oldHX=t.hx,oldHY=t.hy;
        t.on=!(mobile&&i>1);b.hidden=!t.on;if(!t.on)continue;
        let width,height;
        if(f){width=mobile?(collar?59:43):clamp(gutter*(collar?.87:.65),collar?54:43,collar?158:103);}
        else {width=mobile?(collar?91:53):clamp(W*(collar?.12:.071),collar?75:52,collar?199:116);}
        height=collar?width*.74:width*1.5;
        if(height>H*.27){width*=H*.27/height;height=H*.27;}
        t.w=width;t.h=height;
        if(width!==prevW||height!==prevH){b.style.setProperty('--gear-width',width+'px');b.style.setProperty('--gear-height',height+'px');}
        const inset=f?(mobile?width*.56:gutter*.51):(mobile?width*.73:W*.071);
        t.hx=s.edge?W-inset:inset;t.hy=H*s.y;
        t.docked=false;
        if(f&&mobile){
          const p=pockets[i],py=p?p.top+p.height/2:null;
          if(p&&p.width>0&&py>Math.max(40,r.top+30)&&py<Math.min(view-45,r.bottom-30)){
            t.hx=p.left+p.width/2-r.left;t.hy=py-r.top;t.docked=true;
          }
        }
        // A paused toy must not be stranded underneath a photograph after scrolling.
        if(!canAnimate && t.pid===null && (wasAnimating||Math.hypot(t.hx-oldHX,t.hy-oldHY)>1))t.mode='idle';
        if(!t.ready||t.mode==='idle'){t.x=t.hx;t.y=t.hy;t.ready=true;}
        bound(t,false);paint(t);
      }
    }
  }
  function bound(t,bounce){
    const r=t.g.box,px=t.w*.5,py=t.h*.5;
    let nx=clamp(t.x,px,r.width-px),ny=clamp(t.y,py,r.height-py);
    if(bounce&&nx!==t.x)t.vx*=-.48;
    if(bounce&&ny!==t.y)t.vy*=-.48;
    t.x=nx;t.y=ny;
  }
  function paint(t){
    const p='translate3d('+t.x.toFixed(2)+'px,'+t.y.toFixed(2)+'px,0) translate(-50%,-50%) rotate('+t.a.toFixed(2)+'deg)';
    if(p!==t.pose){t.pose=p;t.b.style.transform=p;}
  }
  // Approximate each toy by a disc. Held toys stay under the pointer.
  function collide(group){
    const items=group.items;
    for(let i=0;i<items.length;i++)for(let j=i+1;j<items.length;j++){
      const a=items[i],b=items[j];
      if(!a.on||!b.on||!(a.mode==='fly'||b.mode==='fly'))continue;
      const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
      const overlap=(Math.min(a.w,a.h)+Math.min(b.w,b.h))*.46-d;
      if(overlap<=0)continue;
      const nx=d?dx/d:1,ny=d?dy/d:0;
      const ma=a.mode==='held'?0:1/(a.w*a.h),mb=b.mode==='held'?0:1/(b.w*b.h);
      const closing=((ma?a.vx:0)-(mb?b.vx:0))*nx+((ma?a.vy:0)-(mb?b.vy:0))*ny;
      if(closing<=0)continue;
      for(const [t,weight] of [[a,-ma],[b,mb]]){
        if(!weight)continue;
        const ratio=weight/(ma+mb),impulse=1.65*closing*ratio;
        t.x+=overlap*ratio*nx;t.y+=overlap*ratio*ny;
        t.vx+=impulse*nx;t.vy+=impulse*ny;
        t.va=clamp(t.va+impulse*.12,-145,145);
        t.mode='fly';t.age=0;bound(t,true);paint(t);
      }
      if(closing>70)document.dispatchEvent(new Event('gear-impact'));
    }
  }
  function request(){if(!raf)raf=requestAnimationFrame(frame);}
  function refresh(){dirty=true;request();}
  function frame(now){
    raf=0;if(dirty)layout();
    const dt=Math.min(.12,Math.max(0,last?(now-last)/1000:0));last=now;
    let awake=false;
    for(const g of groups){if(!g.live)continue;for(const t of g.items){if(!t.on)continue;
      if(t.mode==='held')continue;
      if(!canAnimate){if(t.mode==='fly'||t.mode==='return')t.mode='rest';continue;}
      awake=true;const wave=clock*.35+t.i*1.79;
      const dx=Math.cos(wave*.81)*(t.docked?2:Math.min(5,t.w*.035)),dy=Math.sin(wave)*(t.docked?2:Math.min(13,g.box.height*.018));
      const hx=t.hx+dx,hy=t.hy+dy,ha=t.s.lean+Math.sin(wave*.77)*4.5;
      if(t.mode==='idle'){t.x=hx;t.y=hy;t.a=ha;}
      else if(t.mode==='fly'){
        t.x+=t.vx*dt;t.y+=t.vy*dt;t.a+=t.va*dt;
        const loss=Math.exp(-2.28*dt);t.vx*=loss;t.vy*=loss;t.va*=Math.exp(-2.9*dt);
        bound(t,true);t.age+=dt;
        if(t.age>1.15 && Math.hypot(t.vx,t.vy)<52){t.mode='return';}
      }else if(t.mode==='return'||t.mode==='rest'){
        const k=1-Math.exp(-1.35*dt);t.x+=(hx-t.x)*k;t.y+=(hy-t.y)*k;
        t.a+=((ha-t.a+540)%360-180)*k;
        if(Math.hypot(hx-t.x,hy-t.y)<1.2)t.mode='idle';
      }
      bound(t,false);paint(t);
    }
    if(canAnimate)collide(g);
    }
    if(awake){clock+=dt;request();}else last=0;
  }
  function local(t,e){const r=t.g.host.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];}
  function down(t,e){
    if(!t.g.live||t.pid!==null||!e.isPrimary||(e.pointerType==='mouse'&&e.button!==0))return;
    if(dirty)layout();
    const [x,y]=local(t,e);t.pid=e.pointerId;t.mode='held';t.b.classList.add('is-held');
    t.offX=t.x-x;t.offY=t.y-y;t.vx=t.vy=t.va=0;t.moved=0;t.sample=[[x,y,performance.now()]];
    try{t.b.setPointerCapture(e.pointerId);}catch{}
    if(e.cancelable)e.preventDefault();
  }
  function move(t,e){
    if(t.pid!==e.pointerId)return;
    const [x,y]=local(t,e),tm=performance.now(),p=t.sample[t.sample.length-1];
    if(Math.hypot(x-p[0],y-p[1])>.2){
      t.moved+=Math.hypot(x-p[0],y-p[1]);t.sample.push([x,y,tm]);
      // Keep the most recent pair even on slower devices, to avoid a dead throw.
      while(t.sample.length>2 && (t.sample[1][2]<tm-115||t.sample.length>16))t.sample.shift();
    }
    t.x=x+t.offX;t.y=y+t.offY;bound(t,false);paint(t);
    if(e.cancelable)e.preventDefault();
  }
  function releaseCapture(t){
    const id=t.pid;t.pid=null;t.b.classList.remove('is-held');
    try{if(id!==null&&t.b.hasPointerCapture(id))t.b.releasePointerCapture(id);}catch{}
  }
  function up(t,e,cancel){
    if(t.pid!==e.pointerId)return;
    if(!cancel)move(t,e);
    let vx=0,vy=0;const now=performance.now(),p=t.sample[t.sample.length-1],
      q=t.sample[0];
    if(!cancel&&canAnimate&&q&&now-p[2]<215&&p!==q){
      const dt=Math.max(.014,(p[2]-q[2])/1000);
      const hold=clamp((215-(now-p[2]))/95,0,1);
      vx=(p[0]-q[0])/dt*hold;vy=(p[1]-q[1])/dt*hold;
      const cap=Math.min(1,1600/Math.max(1,Math.hypot(vx,vy)));vx*=cap;vy*=cap;
    }
    const dragged=t.moved>5;releaseCapture(t);
    if(!cancel&&!dragged){kick(t,t.s.edge?-1:1,-.3);return;}
    t.vx=vx;t.vy=vy;t.va=clamp(vx*.115-vy*.07,-145,145);t.age=0;
    t.mode=canAnimate?(cancel?'return':'fly'):'rest';request();
  }
  function kick(t,dx,dy){
    if(!t.g.live||t.pid!==null)return;
    if(!canAnimate){t.x+=dx*24;t.y+=dy*24;t.mode='rest';bound(t,false);paint(t);return;}
    t.mode='fly';t.age=0;t.vx=dx*365;t.vy=dy*365;t.va=dx*57;request();
  }
  addEventListener('scroll',refresh,{passive:true});addEventListener('resize',refresh,{passive:true});
  if('ResizeObserver'in window){const obs=new ResizeObserver(refresh);obs.observe(footer);obs.observe(after);}
  new MutationObserver(refresh).observe(root,{attributes:true,attributeFilter:['data-manual-pause']});
  reduce.addEventListener('change',refresh);document.addEventListener('visibilitychange',refresh);
  refresh();
})();
