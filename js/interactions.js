// Scroll reveals, card spotlight, tap ripples, active nav link
(function () {
  const R = matchMedia('(prefers-reduced-motion: reduce)').matches,
    fine = matchMedia('(pointer:fine)').matches;
  if (!R) document.documentElement.classList.add('ix');
  // 1. scroll progress hairline
  const prog = document.createElement('div');
  prog.className = 'ix-prog';
  document.body.appendChild(prog);
  let pq = false;
  const setP = () => {
    pq = false;
    const m = document.documentElement.scrollHeight - innerHeight;
    prog.style.transform = `scaleX(${m > 0 ? Math.min(1, scrollY / m) : 0})`;
  };
  addEventListener(
    'scroll',
    () => {
      if (!pq) {
        pq = true;
        requestAnimationFrame(setP);
      }
    },
    { passive: true },
  );
  setP();
  // 2. headings rise word by word
  const words = (h) => {
    let w = 0;
    const wrap = (node) => {
      const sp = document.createElement('span');
      sp.className = 'rw';
      const inn = document.createElement('span');
      inn.className = 'rwi';
      inn.style.setProperty('--w', w++);
      node.parentNode.insertBefore(sp, node);
      inn.appendChild(node);
      sp.appendChild(inn);
    };
    [...h.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const parts = n.textContent.split(/(\s+)/).filter(Boolean);
        const nodes = parts.map((t) => document.createTextNode(t));
        const par = n.parentNode;
        nodes.forEach((k) => par.insertBefore(k, n));
        n.remove();
        nodes.forEach((k) => {
          if (k.textContent.trim()) wrap(k);
        });
      } else if (n.nodeType === 1 && n.tagName !== 'BR') wrap(n);
    });
    h.classList.add('rv-h');
  };
  document.querySelectorAll('.head h2').forEach(words);
  // 3. eyebrow scramble when a section arrives
  const glyphs = '01<>/{}#*+=ABCDEFGHJKMNPRSTUVWXYZ';
  const scramble = (el) => {
    if (R || !el || el.dataset.sc) return;
    el.dataset.sc = 1;
    const fin = el.textContent;
    let f = 0;
    const N = fin.length,
      T = 26;
    const step = () => {
      f++;
      let out = '';
      for (let i = 0; i < N; i++) {
        const c = fin[i];
        out += c === ' ' || i < (f / T) * N ? c : glyphs[(Math.random() * glyphs.length) | 0];
      }
      el.textContent = out;
      if (f < T) requestAnimationFrame(step);
      else el.textContent = fin;
    };
    step();
  };
  // 4. staggered reveals
  ['.o-card', '.cap', '.tele > div', '.jr', '.creds > div', '.c-col'].forEach((sel) => {
    document.querySelectorAll(sel).forEach((e, i) => {
      e.setAttribute('data-rv', '');
      e.style.setProperty('--d', i % 4);
    });
  });
  const io = new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        if (!e.isIntersecting) return;
        const t = e.target;
        t.classList.add('in');
        if (t.matches('.head h2')) scramble(t.parentNode.querySelector(':scope > .mono'));
        io.unobserve(t);
      }),
    { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
  );
  document.querySelectorAll('[data-rv],.rv-h').forEach((e) => io.observe(e));
  // 5. spotlight + 3D tilt (mouse), spotlight + press (touch)
  document.querySelectorAll('.o-card,.c-links a').forEach((c) => {
    c.classList.add('spot');
    let raf = 0,
      ev = null;
    const paint = () => {
      raf = 0;
      if (!ev) return;
      const b = c.getBoundingClientRect(),
        x = ev.clientX - b.left,
        y = ev.clientY - b.top;
      c.style.setProperty('--mx', x + 'px');
      c.style.setProperty('--my', y + 'px');
      if (fine && !R && !c.matches('.c-links a')) {
        const rx = (y / b.height - 0.5) * -6,
          ry = (x / b.width - 0.5) * 8;
        c.classList.add('tilt');
        c.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
      }
    };
    c.addEventListener(
      'pointermove',
      (e) => {
        ev = e;
        c.classList.add('lit');
        if (!raf) raf = requestAnimationFrame(paint);
      },
      { passive: true },
    );
    c.addEventListener('pointerleave', () => {
      c.classList.remove('lit', 'press');
      c.style.transform = '';
    });
    c.addEventListener('pointerdown', (e) => {
      ev = e;
      paint();
      c.classList.add('lit');
      if (e.pointerType !== 'mouse') c.classList.add('press');
    });
    ['pointerup', 'pointercancel'].forEach((t) =>
      c.addEventListener(t, () => {
        c.classList.remove('press');
        if (!fine) setTimeout(() => c.classList.remove('lit'), 600);
      }),
    );
  });
  // 6. journey rows + stats light up
  document.querySelectorAll('.jr,.tele > div').forEach((r) => {
    r.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') r.classList.add('lit');
    });
    r.addEventListener('pointerleave', () => r.classList.remove('lit'));
    r.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse') {
        r.classList.add('lit');
        setTimeout(() => r.classList.remove('lit'), 900);
      }
    });
  });
  // 7. ripple + light haptic on every tap / click
  const layer = document.createElement('div');
  layer.className = 'ix-rips';
  document.body.appendChild(layer);
  addEventListener(
    'pointerdown',
    (e) => {
      if (R) return;
      const t = e.target.closest('a,button,.cap h3,.o-card,.jr,.tele > div');
      if (!t) return;
      const d = document.createElement('span');
      d.className = 'ix-rip';
      d.style.left = e.clientX + 'px';
      d.style.top = e.clientY + 'px';
      layer.appendChild(d);
      setTimeout(() => d.remove(), 800);
      if (e.pointerType === 'touch' && t.matches('a,button') && navigator.vibrate)
        try {
          navigator.vibrate(8);
        } catch (_) {}
    },
    { passive: true },
  );
  // 8. soft magnetic pull on every button (mouse)
  if (fine && !R)
    document.querySelectorAll('.f-btn:not(.magnetic),.pill:not(.magnetic)').forEach((m) => {
      m.addEventListener(
        'pointermove',
        (e) => {
          const b = m.getBoundingClientRect();
          m.style.transition = 'transform .25s cubic-bezier(.2,.8,.2,1)';
          m.style.transform = `translate(${(e.clientX - b.left - b.width / 2) * 0.18}px,${(e.clientY - b.top - b.height / 2) * 0.25}px)`;
        },
        { passive: true },
      );
      m.addEventListener('pointerleave', () => {
        m.style.transition = 'transform .7s cubic-bezier(.2,.8,.2,1)';
        m.style.transform = '';
      });
    });
  // 9. nav underlines the section you are in
  const navLinks = [...document.querySelectorAll('.nav-mid a[href^="#"]')];
  const so = new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        if (e.isIntersecting) {
          const id = '#' + e.target.id;
          navLinks.forEach((a) => a.classList.toggle('cur-sec', a.getAttribute('href') === id));
        }
      }),
    { rootMargin: '-45% 0px -50% 0px' },
  );
  navLinks.forEach((a) => {
    const s = document.querySelector(a.getAttribute('href'));
    s && so.observe(s);
  });
})();
