// Case study panels (#case-parallax, #case-missionguard)
(function () {
  const ids = { parallax: 'cs-parallax', missionguard: 'cs-missionguard' };
  let open = null,
    lastFocus = null;
  function show(key, push) {
    const el = document.getElementById(ids[key]);
    if (!el) return;
    if (open && open !== el) {
      open.hidden = true;
    }
    if (!open) lastFocus = document.activeElement;
    open = el;
    el.hidden = false;
    el.querySelector('.cs-panel').scrollTop = 0;
    window.__lenis && window.__lenis.stop();
    document.documentElement.style.overflow = 'hidden';
    el.querySelector('.cs-bar .f-btn').focus({ preventScroll: true });
    if (push !== false && location.hash !== '#case-' + key) {
      try {
        history.replaceState(null, '', '#case-' + key);
      } catch (e) {}
    }
  }
  function hide() {
    if (!open) return;
    open.hidden = true;
    open = null;
    window.__lenis && window.__lenis.start();
    document.documentElement.style.overflow = '';
    if (/^#case-/.test(location.hash)) {
      try {
        history.replaceState(null, '', location.pathname + location.search);
      } catch (e) {}
    }
    lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true });
  }
  document.querySelectorAll('[data-csopen]').forEach((b) =>
    b.addEventListener('click', (e) => {
      e.preventDefault();
      show(b.dataset.csopen);
    }),
  );
  document.querySelectorAll('[data-csclose]').forEach((b) => b.addEventListener('click', hide));
  addEventListener('keydown', (e) => {
    if (!open) return;
    if (e.key === 'Escape') {
      hide();
      return;
    }
    if (e.key === 'Tab') {
      const f = [...open.querySelectorAll('a,button')];
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) {
        e.preventDefault();
        f[f.length - 1].focus();
      } else if (!e.shiftKey && i === f.length - 1) {
        e.preventDefault();
        f[0].focus();
      }
    }
  });
  const fromHash = () => {
    const m = location.hash.match(/^#case-(parallax|missionguard)$/);
    if (m) show(m[1], false);
    else if (open) hide();
  };
  addEventListener('hashchange', fromHash);
  if (document.readyState === 'complete') setTimeout(fromHash, 400);
  else addEventListener('load', () => setTimeout(fromHash, 400));
})();
