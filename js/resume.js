// Résumé modal
(function () {
  const EMAIL = 'meezan.codes@gmail.com';
  const toast = document.getElementById('toast');
  let tt;
  const say = (m) => {
    toast.textContent = m;
    toast.classList.add('show');
    clearTimeout(tt);
    tt = setTimeout(() => toast.classList.remove('show'), 2600);
  };
  const copy = () => {
    try {
      navigator.clipboard.writeText(EMAIL).then(
        () => say('Copied ' + EMAIL),
        () => say('Email: ' + EMAIL),
      );
    } catch (e) {
      say('Email: ' + EMAIL);
    }
  };
  document.querySelectorAll('[data-email]').forEach((b) => b.addEventListener('click', copy));
  const m = document.getElementById('rmodal');
  let lastFocus = null;
  const open = () => {
    lastFocus = document.activeElement;
    m.hidden = false;
    window.__lenis && window.__lenis.stop();
    document.documentElement.style.overflow = 'hidden';
    m.querySelector('.rm-act a').focus();
  };
  const close = () => {
    m.hidden = true;
    window.__lenis && window.__lenis.start();
    document.documentElement.style.overflow = '';
    lastFocus && lastFocus.focus && lastFocus.focus();
  };
  document.querySelectorAll('[data-resume]').forEach((b) =>
    b.addEventListener('click', (e) => {
      e.preventDefault();
      if (b.hasAttribute('data-closemenu')) document.getElementById('closeMenu').click();
      open();
    }),
  );
  m.querySelectorAll('[data-rclose]').forEach((b) => b.addEventListener('click', close));
  addEventListener('keydown', (e) => {
    if (m.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') {
      const f = [...m.querySelectorAll('a,button')];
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
})();
