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
  if (!reduced.matches) panels[next].animate(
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
    strip.scrollBy({left: (i ? 1 : -1) * (strip.firstElementChild.offsetWidth + 18), behavior: reduced.matches ? 'instant' : 'smooth'});
  });
});
const gate = document.querySelector('#portal');
const backdrop = document.querySelector('.backdrop');
const guide = document.querySelector('.portal-guide');
let pending = false;
function updatePortal() {
  pending = false;
  const stage = backdrop.clientHeight;
  const progress = reduced.matches ? 0 : Math.max(0, Math.min(1, -gate.getBoundingClientRect().top / Math.max(1,gate.offsetHeight-stage)));
  const diameter = backdrop.firstElementChild.offsetHeight || stage;
  const cover = Math.max(innerWidth,stage) / diameter * 2.45;
  backdrop.style.setProperty('--zoom', 1+(cover-1)*progress*progress);
  guide.style.opacity = String(Math.max(0,1-progress*3));
  guide.inert = progress > .33;
}
function schedule(){if (!pending){pending=true;requestAnimationFrame(updatePortal)}}
addEventListener('scroll',schedule,{passive:true});
addEventListener('resize',schedule);
reduced.addEventListener('change',schedule);
updatePortal();
