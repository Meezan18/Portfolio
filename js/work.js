// Work: screenshot tabs, live widgets
(function () {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const files = [...document.querySelectorAll('.file')];
  const visible = new Set();

  /* screenshot switchers */
  files.forEach((f) => {
    const imgs = [...f.querySelectorAll('.screens img')],
      th = [...f.querySelectorAll('.thumbs button')],
      url = f.querySelector('.url');
    let k = 0,
      holdUntil = 0;
    const set = (i) => {
      k = i;
      imgs.forEach((im, j) => im.classList.toggle('on', j === i));
      th.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
      if (url && th[i]) url.textContent = th[i].dataset.url;
    };
    th.forEach((b, j) =>
      b.addEventListener('click', () => {
        holdUntil = performance.now() + 15000;
        set(j);
      }),
    );
    set(0);
    f._next = () => {
      if (reduce || performance.now() < holdUntil) return;
      set((k + 1) % imgs.length);
    };
  });
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target))),
      { threshold: 0.35 },
    );
    files.forEach((f) => io.observe(f));
  } else files.forEach((f) => visible.add(f));
  setInterval(() => visible.forEach((f) => f._next && f._next()), 4200);

  /* live widgets */
  const $ = (id) => document.getElementById(id);
  const canv = [...document.querySelectorAll('canvas[data-viz]')].map((c) => ({
    c,
    x: c.getContext('2d'),
    kind: c.dataset.viz,
    file: c.closest('.file'),
    w: 0,
    h: 0,
  }));
  function size() {
    const dpr = Math.min(devicePixelRatio || 1, matchMedia('(pointer:coarse)').matches ? 1.5 : 2);
    canv.forEach((o) => {
      const b = o.c.getBoundingClientRect();
      o.w = b.width;
      o.h = b.height;
      o.c.width = Math.max(1, Math.round(b.width * dpr));
      o.c.height = Math.max(1, Math.round(b.height * dpr));
      o.x.setTransform(dpr, 0, 0, dpr, 0, 0);
    });
  }
  size();
  addEventListener('resize', size);
  const sm = (a, b, v) => {
    const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  const lerp = (a, b, t) => a + (b - a) * t;

  /* Parallax: real car vs AI shadow car */
  const trail = [];
  function drawParallax(o, t) {
    const { x, w, h } = o;
    x.clearRect(0, 0, w, h);
    const cx = w / 2,
      cy = h / 2 + 4,
      rx = w * 0.38,
      ry = h * 0.3;
    const pt = (s) => {
      const a = s * Math.PI * 2;
      const c = Math.cos(a),
        si = Math.sin(a);
      return [
        cx + rx * Math.sign(c) * Math.pow(Math.abs(c), 0.55),
        cy + ry * Math.sign(si) * Math.pow(Math.abs(si), 0.8),
      ];
    };
    x.lineWidth = 12;
    x.strokeStyle = 'rgba(255,255,255,.07)';
    x.beginPath();
    for (let i = 0; i <= 120; i++) {
      const [px, py] = pt(i / 120);
      i ? x.lineTo(px, py) : x.moveTo(px, py);
    }
    x.closePath();
    x.stroke();
    x.lineWidth = 1;
    x.strokeStyle = 'rgba(255,255,255,.16)';
    x.stroke();
    const [sx, sy] = pt(0.75);
    x.strokeStyle = '#f4e7d7';
    x.lineWidth = 2;
    x.beginPath();
    x.moveTo(sx, sy - 8);
    x.lineTo(sx, sy + 8);
    x.stroke();
    const speed = 0.11,
      sr = (t * speed) % 1,
      gain = 0.025 * Math.sin(t * 0.35) + 0.012,
      sa = (sr + gain + 1) % 1;
    trail.push(pt(sa));
    if (trail.length > 26) trail.shift();
    trail.forEach((p, i) => {
      x.fillStyle = `rgba(161,132,255,${(i / trail.length) * 0.45})`;
      x.beginPath();
      x.arc(p[0], p[1], (2.4 * i) / trail.length + 0.6, 0, 7);
      x.fill();
    });
    const car = (p, col, lbl) => {
      x.fillStyle = col;
      x.shadowColor = col;
      x.shadowBlur = 12;
      x.beginPath();
      x.arc(p[0], p[1], 4.5, 0, 7);
      x.fill();
      x.shadowBlur = 0;
      x.font = '600 9px "JetBrains Mono",monospace';
      x.fillStyle = '#0d0806';
      const tw = x.measureText(lbl).width + 8;
      const oy = lbl === 'AI' ? 20 : 0;
      x.fillStyle = col;
      x.fillRect(p[0] + 7, p[1] - 15 + oy, tw, 12);
      x.fillStyle = '#0d0806';
      x.fillText(lbl, p[0] + 11, p[1] - 6 + oy);
    };
    car(pt(sr), '#ff5466', 'REAL');
    car(pt(sa), '#a184ff', 'AI');
    const cyc = t % 11;
    if (cyc > 8.6 && cyc < 10) {
      const k = sm(8.6, 8.9, cyc) * (1 - sm(9.7, 10, cyc));
      x.save();
      x.globalAlpha = k;
      x.translate(w / 2, h / 2);
      x.rotate(-0.12);
      x.fillStyle = 'rgba(129,95,255,.92)';
      x.fillRect(-w, -16, w * 2, 32);
      x.font = 'italic 900 22px "Bebas Neue","Anton",sans-serif';
      x.fillStyle = '#fff';
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.fillText('BOX  BOX', 0, 1);
      x.restore();
    }
    const lap = (Math.floor(t * speed) % 56) + 1,
      delta = gain * 92;
    $('pLap').textContent = `Lap ${String(lap).padStart(2, '0')}/56`;
    $('pDelta').textContent = `Δ ${delta >= 0 ? '+' : '−'}${Math.abs(delta).toFixed(1)} s`;
  }

  /* MissionGuard: conjunction, burn, safe pass */
  function drawMission(o, t) {
    const { x, w, h } = o;
    x.clearRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) {
      const sx = (i * 73.13) % w,
        sy = (i * 41.7) % (h * 0.75);
      x.fillStyle = `rgba(244,231,215,${0.15 + (i % 3) * 0.12})`;
      x.fillRect(sx, sy, 1, 1);
    }
    const R = w * 0.95,
      Cx = w / 2,
      Cy = h * 0.9 + R,
      Ro = R + h * 0.5;
    const g = x.createRadialGradient(Cx, Cy - R, R * 0.02, Cx, Cy, R);
    g.addColorStop(0, '#1d3a63');
    g.addColorStop(1, '#08121f');
    x.fillStyle = g;
    x.beginPath();
    x.arc(Cx, Cy, R, 0, 7);
    x.fill();
    x.strokeStyle = 'rgba(106,168,255,.7)';
    x.lineWidth = 1.5;
    x.beginPath();
    x.arc(Cx, Cy, R, Math.PI * 1.2, Math.PI * 1.8);
    x.stroke();
    x.strokeStyle = 'rgba(106,168,255,.18)';
    x.lineWidth = 6;
    x.beginPath();
    x.arc(Cx, Cy, R + 3, Math.PI * 1.2, Math.PI * 1.8);
    x.stroke();
    const T = 9,
      p = (t % T) / T,
      lift = sm(0.34, 0.5, p) * h * 0.14;
    x.setLineDash([3, 4]);
    x.strokeStyle = 'rgba(244,231,215,.25)';
    x.lineWidth = 1;
    x.beginPath();
    x.arc(Cx, Cy, Ro, Math.PI * 1.33, Math.PI * 1.67);
    x.stroke();
    x.setLineDash([]);
    const th = lerp(-0.42, 0.42, p),
      r = Ro + lift,
      sat = [Cx + r * Math.sin(th), Cy - r * Math.cos(th)];
    const X0 = [Cx, Cy - Ro],
      deb = [X0[0] + (0.5 - p) * w * 0.95, X0[1] - (0.5 - p) * h * 0.95];
    const danger = p < 0.36;
    if (p < 0.55) {
      const pulse = (t * 2) % 1;
      x.strokeStyle = danger
        ? `rgba(255,84,102,${1 - pulse})`
        : `rgba(106,168,255,${(1 - pulse) * 0.6})`;
      x.lineWidth = 1.2;
      x.beginPath();
      x.arc(X0[0], X0[1], 6 + pulse * 16, 0, 7);
      x.stroke();
    }
    x.strokeStyle = 'rgba(255,138,90,.55)';
    x.setLineDash([2, 3]);
    x.beginPath();
    x.moveTo(X0[0] + 0.5 * w * 0.95, X0[1] - 0.5 * h * 0.95);
    x.lineTo(X0[0] - 0.5 * w * 0.95, X0[1] + 0.5 * h * 0.95);
    x.stroke();
    x.setLineDash([]);
    x.fillStyle = '#ff8a5a';
    x.beginPath();
    x.moveTo(deb[0], deb[1] - 4);
    x.lineTo(deb[0] + 4, deb[1] + 3);
    x.lineTo(deb[0] - 3, deb[1] + 3);
    x.closePath();
    x.fill();
    if (p > 0.33 && p < 0.42) {
      x.fillStyle = 'rgba(255,178,122,.9)';
      x.beginPath();
      x.moveTo(sat[0] - 4, sat[1] + 3);
      x.lineTo(sat[0] - 16 - Math.random() * 6, sat[1] + 9);
      x.lineTo(sat[0] - 4, sat[1] + 8);
      x.fill();
    }
    x.save();
    x.translate(sat[0], sat[1]);
    x.rotate(th);
    x.fillStyle = '#6aa8ff';
    x.fillRect(-12, -2, 8, 4);
    x.fillRect(4, -2, 8, 4);
    x.fillStyle = '#f4e7d7';
    x.fillRect(-3, -3, 6, 6);
    x.restore();
    x.font = '9px "JetBrains Mono",monospace';
    x.fillStyle = 'rgba(244,231,215,.7)';
    x.fillText('ESEC-EO2', Math.min(sat[0] + 10, w - 56), sat[1] - 8);
    x.fillStyle = 'rgba(255,138,90,.85)';
    x.fillText(
      'DEB-41520',
      Math.max(4, Math.min(deb[0] + 8, w - 62)),
      Math.min(deb[1] + 12, h - 6),
    );
    let st, pc, dv;
    if (p < 0.33) {
      st = 'Alert';
      pc = 'Pc 6.1e-3';
      dv = 'Δv 0.00 m/s';
    } else if (p < 0.42) {
      st = 'Burn';
      pc = 'Pc 6.1e-3';
      dv = 'Δv 0.05 m/s';
    } else {
      st = p < 0.62 ? 'Clearing' : 'Safe pass';
      pc = 'Pc < 1e-12';
      dv = 'Δv 0.05 m/s';
    }
    $('mState').textContent = st;
    $('mPc').textContent = pc;
    $('mDv').textContent = dv;
  }

  /* Delivah: rider on route */
  const route = [
    [0.1, 0.78],
    [0.1, 0.42],
    [0.42, 0.42],
    [0.42, 0.18],
    [0.72, 0.18],
    [0.72, 0.6],
    [0.9, 0.6],
  ];
  function drawDelivah(o, t) {
    const { x, w, h } = o;
    x.clearRect(0, 0, w, h);
    x.strokeStyle = 'rgba(244,231,215,.06)';
    x.lineWidth = 7;
    [0.18, 0.42, 0.6, 0.78].forEach((y) => {
      x.beginPath();
      x.moveTo(0, y * h);
      x.lineTo(w, y * h);
      x.stroke();
    });
    [0.1, 0.26, 0.42, 0.58, 0.72, 0.9].forEach((v) => {
      x.beginPath();
      x.moveTo(v * w, 0);
      x.lineTo(v * w, h);
      x.stroke();
    });
    const P = route.map(([a, b]) => [a * w, b * h]);
    const seg = [];
    let tot = 0;
    for (let i = 1; i < P.length; i++) {
      const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
      seg.push(d);
      tot += d;
    }
    const at = (f) => {
      let d = f * tot;
      for (let i = 0; i < seg.length; i++) {
        if (d <= seg[i]) {
          const k = d / seg[i];
          return [lerp(P[i][0], P[i + 1][0], k), lerp(P[i][1], P[i + 1][1], k), i];
        }
        d -= seg[i];
      }
      return [...P[P.length - 1], seg.length - 1];
    };
    const T = 12,
      p = (t % T) / T,
      prog = sm(0.22, 0.88, p);
    x.setLineDash([4, 4]);
    x.strokeStyle = 'rgba(255,107,139,.45)';
    x.lineWidth = 2;
    x.beginPath();
    P.forEach((q, i) => (i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])));
    x.stroke();
    x.setLineDash([]);
    const cur = at(prog);
    x.strokeStyle = '#ff6b8b';
    x.lineWidth = 3;
    x.beginPath();
    x.moveTo(P[0][0], P[0][1]);
    for (let i = 1; i <= cur[2]; i++) x.lineTo(P[i][0], P[i][1]);
    x.lineTo(cur[0], cur[1]);
    x.stroke();
    x.fillStyle = '#2d6a4f';
    x.fillRect(P[0][0] - 7, P[0][1] - 7, 14, 14);
    x.fillStyle = '#f4e7d7';
    x.font = '8px "JetBrains Mono",monospace';
    x.fillText('STORE', P[0][0] + 10, P[0][1] + 3);
    const E = P[P.length - 1];
    x.fillStyle = '#ff6b8b';
    x.beginPath();
    x.arc(E[0], E[1] - 6, 6, Math.PI, 0);
    x.lineTo(E[0], E[1] + 4);
    x.closePath();
    x.fill();
    x.fillStyle = '#0d0806';
    x.beginPath();
    x.arc(E[0], E[1] - 6, 2.2, 0, 7);
    x.fill();
    x.fillStyle = '#f4e7d7';
    x.shadowColor = '#ff6b8b';
    x.shadowBlur = 14;
    x.beginPath();
    x.arc(cur[0], cur[1], 5, 0, 7);
    x.fill();
    x.shadowBlur = 0;
    const st =
      p < 0.12 ? 'Confirmed' : p < 0.22 ? 'Picked up' : p < 0.88 ? 'In transit' : 'Delivered';
    $('dState').textContent = st;
    $('dEta').textContent =
      p < 0.88 ? `ETA ${Math.max(1, Math.ceil(12 * (1 - prog)))} min` : 'Arrived';
  }

  const draw = { parallax: drawParallax, mission: drawMission, delivah: drawDelivah };
  let t0 = performance.now();
  function frame(n) {
    const t = reduce ? 3.2 : (n - t0) / 1000;
    canv.forEach((o) => {
      if (reduce || visible.has(o.file)) draw[o.kind](o, t);
    });
    if (!reduce) requestAnimationFrame(frame);
  }
  if (document.fonts)
    document.fonts.ready.then(() => {
      size();
      requestAnimationFrame(frame);
    });
  else requestAnimationFrame(frame);
  if (reduce) {
    files.forEach((f) => visible.add(f));
  }

  /* card stack: earlier files sink as the next one slides over */
  if (window.gsap && window.ScrollTrigger && !reduce) {
    const mm = gsap.matchMedia();
    mm.add('(min-width: 901px) and (max-width: 1023px)', () => {
      files.forEach((f, i) => {
        if (i === files.length - 1) return;
        gsap.to(f, {
          scale: 0.92,
          filter: 'brightness(.5)',
          ease: 'none',
          scrollTrigger: {
            trigger: files[i + 1],
            start: 'top bottom',
            end: 'top 25%',
            scrub: true,
          },
        });
      });
      gsap.fromTo(
        '.p-float',
        { yPercent: 30 },
        {
          yPercent: -40,
          ease: 'none',
          scrollTrigger: {
            trigger: '#f-parallax',
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        },
      );
      gsap.utils
        .toArray('.file .f-title')
        .forEach((el) =>
          gsap.from(el, {
            yPercent: 40,
            opacity: 0,
            duration: 1,
            ease: 'expo.out',
            scrollTrigger: { trigger: el, start: 'top 85%' },
          }),
        );
    });
  }
})();
