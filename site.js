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

/* The illustration moves in three independent layers; it sleeps when the section is off-screen. */
const gate = document.querySelector('#portal');
const stage = gate.querySelector('.portal-stage');
const plane = gate.querySelector('.portal-art');
const motion = gate.querySelector('.motion-control');
const html = document.documentElement;
let gateVisible = true, pending = false, paused = false;
motion.hidden = false;
function updatePortal() {
  pending = false;
  const animate = gateVisible && !document.hidden && !paused && !reduced.matches;
  gate.classList.toggle('is-running', animate);
  if (!gateVisible) return;
  const progress = reduced.matches || paused ? 0 : Math.min(1, Math.max(0,
    -gate.getBoundingClientRect().top / Math.max(1, gate.offsetHeight - stage.offsetHeight)));
  const cover = Math.max(stage.clientWidth,stage.clientHeight) / Math.max(1,plane.offsetWidth) * 2.7;
  stage.style.setProperty('--gate-scale', String(1 + Math.max(0, cover - 1) * progress * progress));
  const dissolve = Math.min(1, Math.max(0,(progress - .55) / .42));
  stage.style.setProperty('--gate-wash', String(dissolve*dissolve*(3 - 2*dissolve)));
}
function schedule(){ if (!pending) {pending = true; requestAnimationFrame(updatePortal);} }
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {gateVisible = entry.isIntersecting; schedule();}).observe(gate);
}
motion.addEventListener('click', () => {
  paused = !paused;
  html.dataset.manualPause = String(paused);
  motion.setAttribute('aria-pressed',String(paused));
  schedule();
});
addEventListener('scroll',() => {if (gateVisible) schedule();},{passive:true});
addEventListener('resize',schedule,{passive:true});
reduced.addEventListener('change',schedule);
document.addEventListener('visibilitychange',schedule);
updatePortal();

/* Each album keeps its own sequence; ordinary links still work without dialog support. */
const viewer = document.querySelector('#photo-viewer');
if (viewer && typeof viewer.showModal === 'function') {
  const full = viewer.querySelector('.viewer-image');
  const caption = viewer.querySelector('.viewer-caption');
  const close = viewer.querySelector('.viewer-close');
  const [back,forward] = viewer.querySelectorAll('.viewer-nav button');
  let group = [], frame = 0, trigger = null;
  function show(next) {
    frame = (next + group.length) % group.length;
    const link = group[frame], thumb = link.querySelector('img');
    full.src = link.href;
    full.alt = thumb ? thumb.alt : '';
    caption.textContent = (frame+1) + ' / ' + group.length + (full.alt ? ' · ' + full.alt : '');
    back.disabled = forward.disabled = group.length < 2;
  }
  document.querySelectorAll('.film, .gallerygrid').forEach(album => {
    album.addEventListener('click', event => {
      const link = event.target.closest('a[href]');
      if (!link || !album.contains(link) || !link.querySelector('img') || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      group = [...album.querySelectorAll('a[href]')].filter(a => !a.closest('[hidden]'));
      const i = group.indexOf(link);
      if (i < 0) return;
      trigger = link;
      show(i);
      viewer.showModal();
      document.body.classList.add('viewer-open');
    });
  });
  close.addEventListener('click', () => viewer.close());
  back.addEventListener('click', () => show(frame - 1));
  forward.addEventListener('click', () => show(frame + 1));
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault(); show(frame + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  viewer.addEventListener('click', event => {
    if (event.target !== viewer) return;
    const r = viewer.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) viewer.close();
  });
  viewer.addEventListener('close', () => {
    document.body.classList.remove('viewer-open');
    full.removeAttribute('src'); full.alt = '';
    if (trigger && trigger.isConnected) trigger.focus({preventScroll:true});
  });
}

const hero = document.querySelector('.hero');
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => hero.classList.toggle('is-onscreen', entry.isIntersecting)).observe(hero);
}
