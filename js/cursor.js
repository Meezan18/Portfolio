// Custom cursor: copper blob, plus race / satellite / pen modes per section
(function () {
  if (!matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  const R = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cur = document.querySelector('.cur'),
    nib = cur.querySelector('.nib'),
    nsvg = nib.querySelector('svg'),
    lbl = cur.querySelector('.nib-lbl');
  const blob = cur.querySelector('.cu-blob'),
    car = cur.querySelector('.cu-car'),
    csvg = car.querySelector('svg'),
    spd = document.getElementById('cuSpd');
  const sat = cur.querySelector('.cu-sat'),
    satL = document.getElementById('cuSat');
  const cv = document.querySelector('.ink-trail'),
    x = cv.getContext('2d');
  document.documentElement.classList.add('pen');
  let W, H, dpr;
  const size = () => {
    dpr = Math.min(1.5, devicePixelRatio || 1);
    W = innerWidth;
    H = innerHeight;
    cv.width = W * dpr;
    cv.height = H * dpr;
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  size();
  addEventListener('resize', size);
  let mx = -200,
    my = -200,
    bx = -200,
    by = -200,
    vx = 0,
    vy = 0,
    mode = 'gold',
    hug = null,
    trail = [],
    best = 8,
    sp = 0,
    ang = 0,
    blots = [],
    running = false,
    lastT = 0;
  const setMode = (m) => {
    if (m === mode) return;
    mode = m;
    cur.classList.remove('m-gold', 'm-race', 'm-sat', 'm-pen');
    cur.classList.add('m-' + m);
    trail = [];
  };
  cur.classList.add('m-gold');
  const hugTarget = (el) => {
    const t = el && el.closest('a,button,[role="button"],.cap h3');
    if (!t) return null;
    const b = t.getBoundingClientRect();
    if (b.width > 440 || b.height > 130) return null;
    return { b, r: parseFloat(getComputedStyle(t).borderRadius) || 0 };
  };
  addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') return;
      mx = e.clientX;
      my = e.clientY;
      const el = document.elementFromPoint(mx, my);
      if (el && el.closest('#csPad')) setMode('pen');
      else if (el && el.closest('#f-parallax .f-media')) setMode('race');
      else if (el && el.closest('#f-mission .f-media')) setMode('sat');
      else setMode('gold');
      cur.classList.toggle('on-paper', !!(el && el.closest('.paper')));
      hug = mode === 'gold' ? hugTarget(el) : null;
      cur.classList.toggle('hugging', !!hug);
      lbl.textContent = mode === 'pen' ? 'sign' : '';
      cur.classList.toggle('lbl', mode === 'pen');
      if (!running) {
        running = true;
        requestAnimationFrame(loop);
      }
    },
    { passive: true },
  );
  addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || R || mode !== 'gold') return;
    blots.push({ x: e.clientX, y: e.clientY, t: performance.now() });
    if (!running) {
      running = true;
      requestAnimationFrame(loop);
    }
  });
  document.addEventListener('pointerleave', () => {
    cur.style.opacity = 0;
  });
  document.addEventListener('pointerenter', () => {
    cur.style.opacity = '';
  });
  function loop() {
    const t = performance.now();
    vx = mx - bx;
    vy = my - by;
    bx += vx * 0.24;
    by += vy * 0.24;
    const d = Math.hypot(mx - (loop.px || mx), my - (loop.py || my));
    loop.px = mx;
    loop.py = my;
    sp += (d - sp) * 0.15;
    x.clearRect(0, 0, W, H);
    if (mode === 'gold') {
      if (hug) {
        const b = hug.b,
          p = 8;
        blob.style.width = b.width + p * 2 + 'px';
        blob.style.height = b.height + p * 2 + 'px';
        blob.style.borderRadius = (hug.r >= b.height / 2 ? 999 : hug.r + 6) + 'px';
        blob.style.transform = `translate(${b.left - p + (mx - b.left - b.width / 2) * 0.08}px,${b.top - p + (my - b.top - b.height / 2) * 0.08}px)`;
      } else {
        const s = R ? 0 : Math.min(1, Math.hypot(vx, vy) / 60),
          a = Math.atan2(vy, vx);
        blob.style.width = blob.style.height = '20px';
        blob.style.borderRadius = '999px';
        blob.style.transform = `translate(${bx - 10}px,${by - 10}px) rotate(${a}rad) scale(${1 + s * 0.9},${1 - s * 0.45})`;
      }
      blots = blots.filter((b) => t - b.t < 700);
      blots.forEach((b) => {
        const k = (t - b.t) / 700;
        x.strokeStyle = `rgba(227,149,90,${(1 - k) * 0.8})`;
        x.lineWidth = 1.5;
        x.beginPath();
        x.arc(b.x, b.y, 10 + k * 38, 0, 6.29);
        x.stroke();
      });
    }
    if (mode === 'race') {
      if (d > 0.5) {
        ang =
          Math.atan2(
            my - (trail.length ? trail[trail.length - 1].y : my),
            mx - (trail.length ? trail[trail.length - 1].x : mx),
          ) || ang;
        if (!R) trail.push({ x: mx, y: my, t, v: d });
      }
      best = Math.max(best * 0.996, d, 8);
      trail = trail.filter((p) => t - p.t < 1500);
      x.lineCap = 'round';
      x.lineWidth = 3;
      for (let i = 1; i < trail.length; i++) {
        const a = trail[i - 1],
          b = trail[i],
          g = (t - b.t) / 1500,
          q = b.v / best;
        x.strokeStyle =
          (q > 0.85 ? 'rgba(161,132,255,' : q > 0.45 ? 'rgba(60,210,120,' : 'rgba(255,210,60,') +
          (1 - g) +
          ')';
        x.beginPath();
        x.moveTo(a.x, a.y);
        x.lineTo(b.x, b.y);
        x.stroke();
      }
      car.style.transform = `translate(${mx}px,${my}px)`;
      csvg.style.setProperty('--a', ang + 'rad');
      spd.textContent = Math.round(sp * 9) + ' km/h';
    }
    if (mode === 'sat') {
      sat.style.transform = `translate(${mx}px,${my}px)`;
      const o = t * 0.003;
      x.strokeStyle = 'rgba(140,196,255,.4)';
      x.setLineDash([2, 4]);
      x.beginPath();
      x.ellipse(mx, my, 38, 14, -0.3, 0, 6.3);
      x.stroke();
      x.setLineDash([]);
      x.fillStyle = '#8cc4ff';
      x.beginPath();
      x.arc(
        mx + Math.cos(o) * 38 * Math.cos(-0.3) - Math.sin(o) * 14 * Math.sin(-0.3),
        my + Math.cos(o) * 38 * Math.sin(-0.3) + Math.sin(o) * 14 * Math.cos(-0.3),
        2.2,
        0,
        6.3,
      );
      x.fill();
      let near = null,
        nd = 1e9;
      document
        .querySelectorAll(
          '#f-mission .f-media button,#f-mission .f-media .shot,#f-mission .f-media canvas',
        )
        .forEach((el) => {
          const b = el.getBoundingClientRect();
          if (!b.width) return;
          const cx = Math.max(b.left, Math.min(mx, b.right)),
            cy = Math.max(b.top, Math.min(my, b.bottom)),
            dd = Math.hypot(cx - mx, cy - my);
          if (dd > 8 && dd < nd) {
            nd = dd;
            near = [cx, cy];
          }
        });
      if (near && nd < 140) {
        x.strokeStyle = '#ff6b6b';
        x.setLineDash([5, 4]);
        x.beginPath();
        x.moveTo(mx, my);
        x.lineTo(near[0], near[1]);
        x.stroke();
        x.setLineDash([]);
        x.strokeStyle = 'rgba(255,107,107,.8)';
        x.beginPath();
        x.arc(near[0], near[1], 9 + Math.sin(t * 0.008) * 3, 0, 6.3);
        x.stroke();
        satL.textContent = `Pc ${(1e-3 * Math.max(0.05, 1 - nd / 140)).toExponential(1)} · burn Δv 0.05`;
      } else satL.textContent = '';
    }
    if (mode === 'pen') {
      nib.style.transform = `translate(${mx}px,${my}px)`;
      nsvg.style.setProperty('--rot', '24deg');
      lbl.style.transform = `translate(${mx + 18}px,${my + 10}px)`;
    }
    const idle =
      Math.abs(mx - bx) < 0.3 &&
      Math.abs(my - by) < 0.3 &&
      !trail.length &&
      !blots.length &&
      mode !== 'sat';
    if (idle && !hug) {
      running = false;
      return;
    }
    requestAnimationFrame(loop);
  }
})();
