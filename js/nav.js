// Solid nav after scrolling
(function () {
  const nav = document.querySelector('.nav');
  const upd = () => nav.classList.toggle('solid', scrollY > 40);
  upd();
  addEventListener('scroll', upd, { passive: true });
  try {
    const l = document.createElement('link');
    l.rel = 'icon';
    l.type = 'image/svg+xml';
    l.href = 'favicon.svg';
    document.head.appendChild(l);
  } catch (e) {}
})();
