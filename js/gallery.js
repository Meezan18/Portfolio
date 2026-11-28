// Craft index accordion + horizontal works gallery
(function () {
  const R = matchMedia('(prefers-reduced-motion: reduce)').matches,
    fine = matchMedia('(pointer:fine)').matches;
  // craft index: wrap details, open on hover (mouse) or tap (touch)
  const caps = [...document.querySelectorAll('.cap')];
  caps.forEach((c, i) => {
    const det = [...c.children].filter((el) => !el.matches('.ix,h3,.lede'));
    const wrap = document.createElement('div');
    wrap.className = 'cap-d';
    const inn = document.createElement('div');
    wrap.appendChild(inn);
    det.forEach((d) => inn.appendChild(d));
    c.appendChild(wrap);
    c.setAttribute('tabindex', '0');
    c.setAttribute('aria-expanded', 'false');
    const set = (o) => {
      caps.forEach((x) => {
        const on = x === c && o;
        x.classList.toggle('open', on);
        x.setAttribute('aria-expanded', on);
      });
    };
    if (fine) c.addEventListener('pointerenter', () => set(true));
    c.addEventListener('click', (e) => {
      if (e.target.closest('a')) return;
      set(!c.classList.contains('open'));
    });
    c.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        set(!c.classList.contains('open'));
      }
    });
  });
  if (caps[0]) (caps[0].classList.add('open'), caps[0].setAttribute('aria-expanded', 'true'));
  // works: horizontal gallery on desktop
  if (!window.gsap || !window.ScrollTrigger || R) return;
  const work = document.getElementById('work'),
    track = work.querySelector('.files'),
    head = work.querySelector('.head'),
    chap = work.querySelector('.chap');
  const bar = document.getElementById('galBar'),
    no = document.getElementById('galNo');
  const mm = gsap.matchMedia();
  mm.add('(min-width:1024px)', () => {
    work.classList.add('gal');
    const t = document.createElement('div');
    t.className = 'gal-title';
    t.appendChild(chap);
    t.appendChild(head);
    track.prepend(t);
    const more = work.querySelector('.more'),
      moreHome = more && more.parentNode,
      moreNext = more && more.nextSibling;
    const e = document.createElement('div');
    e.className = 'gal-end';
    if (more) e.appendChild(more);
    track.appendChild(e);
    const files = [...track.querySelectorAll('.file')];
    const dist = () => Math.max(0, track.scrollWidth - innerWidth);
    const tw = gsap.to(track, {
      x: () => -dist(),
      ease: 'none',
      scrollTrigger: {
        trigger: work,
        start: 'top top',
        end: () => '+=' + dist(),
        pin: true,
        scrub: 0.8,
        invalidateOnRefresh: true,
        onUpdate: (st) => {
          bar.style.transform = `scaleX(${st.progress})`;
          const k = Math.min(
            files.length,
            Math.max(1, Math.round(st.progress * (files.length - 1)) + 1),
          );
          no.textContent = '0' + k;
        },
      },
    });
    // each plate drifts its media slightly for depth
    const fit = () =>
      files.forEach((f) => {
        f.classList.remove('tight', 'tighter');
        const over = () =>
          f.scrollHeight > f.clientHeight + 1 ||
          [...f.querySelectorAll('.f-links')].some(
            (l) => l.getBoundingClientRect().bottom > f.getBoundingClientRect().bottom - 8,
          );
        if (over()) f.classList.add('tight');
        if (over()) f.classList.add('tighter');
      });
    fit();
    addEventListener('resize', fit);
    requestAnimationFrame(() => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    });
    files.forEach((f) => {
      const m = f.querySelector('.f-media');
      if (m)
        gsap.fromTo(
          m,
          { xPercent: 4 },
          {
            xPercent: -4,
            ease: 'none',
            scrollTrigger: {
              trigger: f,
              containerAnimation: tw,
              start: 'left right',
              end: 'right left',
              scrub: true,
            },
          },
        );
    });
    return () => {
      files.forEach((f) => f.classList.remove('tight', 'tighter'));
      work.classList.remove('gal');
      const inner = work.querySelector('.inner');
      inner.prepend(head);
      inner.prepend(chap);
      if (more) moreHome.insertBefore(more, moreNext);
      e.remove();
      t.remove();
      gsap.set(track, { clearProps: 'transform' });
    };
  });
  ScrollTrigger.sort();
  ScrollTrigger.refresh();
  addEventListener('load', () => ScrollTrigger.refresh());
  if (document.fonts && document.fonts.ready)
    document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
