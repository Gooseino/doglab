(() => {
  const quiet = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const paused = () => quiet.matches || document.documentElement.dataset.manualPause === 'true';
  const copy = document.querySelector('.copy-address');
  if (copy && navigator.clipboard?.writeText) {
    copy.hidden = false;
    let reset;
    copy.addEventListener('click', async () => {
      clearTimeout(reset);
      const address = document.querySelector('.visit-address h3');
      try {
        await navigator.clipboard.writeText('Москва, ' + address.textContent.trim());
        copy.textContent = 'Адрес скопирован ✓';
      } catch {
        window.getSelection()?.selectAllChildren(address);
        copy.textContent = 'Скопируйте выделенный адрес';
      }
      reset = setTimeout(() => { copy.textContent = 'Скопировать адрес'; }, 3000);
    });
  }

  const selector = 'button:not(.realm-token), summary, a[href]:not(.skip-main,.orbit-shot,.film a,.gallerygrid a)';
  const running = new Map();

  function pulse(el) {
    if (paused() || !el.animate) return;
    running.get(el)?.();
    const box = el.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const fast = el.matches('.arrow,[data-pair-step],.viewer-nav button,.album-head button');
    const duration = fast ? 240 : el.matches('nav a,summary,[data-index]') ? 410 : 620;
    const size = Math.min(56, Math.max(30, Math.min(box.width, box.height) * 1.15));
    el.classList.add('folding');
    const ink = document.createElement('span');
    ink.className = 'action-vortex';
    ink.setAttribute('aria-hidden', 'true');
    ink.style.width = size + 'px';
    // The click may open or close a native dialog in the same event.
    document.body.append(ink);
    queueMicrotask(() => {
      const dialog = document.querySelector('dialog[open]');
      if (ink.isConnected && dialog) dialog.append(ink);
    });
    let frame;
    function align() {
      if (ink.parentElement?.matches('dialog:not([open])')) document.body.append(ink);
      const rect = el.getBoundingClientRect();
      if (rect.width && rect.height) {
        ink.style.left = rect.left + rect.width / 2 + 'px';
        ink.style.top = rect.top + rect.height / 2 + 'px';
      }
      frame = requestAnimationFrame(align);
    }
    align();
    // Keep layout, accessible name and native link activation intact.
    const options = {duration, easing:'linear'};
    const fold = el.animate([
      {opacity:1, scale:'1'}, {opacity:0, scale:'.32 .72', offset:.23},
      {opacity:0, scale:'.55', offset:.71}, {opacity:1, scale:'1.035', offset:.92},
      {opacity:1, scale:'1'}
    ], options);
    const spin = ink.animate([
      {opacity:0, transform:'scale(.1) rotate(-95deg)'},
      {opacity:1, transform:'scale(1.13) rotate(0deg)', offset:.27},
      {opacity:1, transform:'scale(1) rotate(135deg)', offset:.63},
      {opacity:0, transform:'scale(.06) rotate(265deg)', offset:.89},
      {opacity:0}
    ], options);
    function finish() {
      el.classList.remove('folding');
      cancelAnimationFrame(frame);
      ink.remove();
      running.delete(el);
      fold.cancel();
      spin.cancel();
    }
    running.set(el, finish);
    spin.onfinish = () => { if (running.get(el) === finish) finish(); };
  }

  for (const el of document.querySelectorAll(selector)) {
    el.classList.add('portal-action');
    el.addEventListener('pointermove', e => {
      if (paused() || !fine.matches || e.pointerType !== 'mouse' || running.has(el)) return;
      const r = el.getBoundingClientRect();
      const x = (e.clientX-r.left)/r.width, y = (e.clientY-r.top)/r.height;
      el.style.setProperty('--magnet-x', (x-.5)*8+'px');
      el.style.setProperty('--magnet-y', (y-.5)*5+'px');
      el.style.setProperty('--light-x', x*100+'%');
      el.style.setProperty('--light-y', y*100+'%');
    });
    el.addEventListener('click', e => {
      if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) pulse(el);
    }, true);
  }
  function stop() { running.forEach(finish => finish()); }
  quiet.addEventListener('change', stop);
  window.addEventListener('pagehide', stop);
})();
