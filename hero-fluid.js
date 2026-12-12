/* One locally stored, muted flow field. Only a visible, unpaused cover plays.
   An actual native video texture avoids animated full-resolution SVG filters
   and expensive per-frame script on phones. No remote asset or autoplay audio. */
(() => {
  const box=document.querySelector('.hero-fluid-art'),poster=box?.querySelector('.fluid-poster'),
    video=box?.querySelector('video'),hero=box?.closest('.hero');
  if(!hero||!video||!poster)return;
  const root=document.documentElement;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let visible=hero.getBoundingClientRect().bottom>0&&hero.getBoundingClientRect().top<innerHeight;
  let unsupported=false,pending=false;
  // Same xMidYMid slice geometry on engines without CSS container units.
  if(!CSS.supports('width','1cqw')){
    const frame=box.querySelector('.hero-fluid-frame');
    const size=()=>{const r=box.getBoundingClientRect(),width=Math.max(r.width,r.height*1.5);frame.style.width=width+'px';frame.style.height=width*2/3+'px';};
    if('ResizeObserver' in window)new ResizeObserver(size).observe(box);else addEventListener('resize',size,{passive:true});size();
  }
  const wanted=()=>visible&&!reduce.matches&&!document.hidden&&root.dataset.manualPause!=='true';
  const fallback=()=>{unsupported=true;box.classList.remove('has-film');box.classList.add('simple-flow');};
  function sync(){
    if(!wanted()){if(!video.paused)video.pause();return;}
    if(unsupported||pending||!video.paused)return;
    if(!video.hasAttribute('src')){
      if(!video.canPlayType('video/mp4')){fallback();return;}
      const small=innerWidth<=650||navigator.connection?.saveData;
      video.muted=true;video.defaultMuted=true;video.playsInline=true;
      video.src=small?'assets/hero-fluid-small.mp4':'assets/hero-fluid-loop.mp4';
    }
    pending=true;
    const play=video.play();
    if(play&&typeof play.then==='function')play.then(()=>{
      pending=false;if(!wanted())video.pause();
    }).catch(err=>{
      pending=false;
      // Changing visibility while play() resolves is normal, not a bad file.
      if(err?.name==='AbortError'){if(wanted())requestAnimationFrame(sync);}else if(wanted())fallback();
    });else pending=false;
  }
  video.addEventListener('playing',()=>{if(wanted())box.classList.add('has-film');else video.pause();});
  video.addEventListener('error',fallback);
  if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync();}).observe(hero);
  else addEventListener('scroll',()=>{const r=hero.getBoundingClientRect();visible=r.bottom>0&&r.top<innerHeight;sync();},{passive:true});
  new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['data-manual-pause']});
  reduce.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);
  sync();
})();
