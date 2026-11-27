// Chapter dividers drawn on scroll
(function () {
  const chaps = [...document.querySelectorAll('.chap')];
  if (!chaps.length) return;
  const R = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (R || !window.gsap || !window.ScrollTrigger) return;
  const seg = (p, a, b) => Math.min(1, Math.max(0, (p - a) / (b - a)));
  chaps.forEach((c) => {
    const set = (p) => {
      c.style.setProperty('--pa', seg(p, 0, 0.2));
      c.style.setProperty('--pl', 1 - seg(p, 0.15, 0.55));
      c.style.setProperty('--pt', seg(p, 0.45, 0.7));
      c.style.setProperty('--pb', seg(p, 0.55, 1));
    };
    set(0);
    ScrollTrigger.create({
      trigger: c,
      start: 'top 92%',
      end: 'top 45%',
      scrub: 0.6,
      onUpdate: (st) => set(st.progress),
      onRefresh: (st) => set(st.progress),
    });
  });
})();
