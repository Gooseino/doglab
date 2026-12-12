(() => {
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
})();
