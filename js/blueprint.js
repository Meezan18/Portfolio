// Hero backdrop: the hero measured live, one element at a time
(function () {
  const cv = document.getElementById('bp');
  if (!cv) return;
  const x = cv.getContext('2d'),
    hero = document.getElementById('hero');
  const R = matchMedia('(prefers-reduced-motion: reduce)').matches,
    fine = matchMedia('(pointer:fine)').matches;
  const A = '227,149,90',
    HOT = '255,178,122',
    BG = '#130b07',
    MONO = '"JetBrains Mono",monospace';
  const cl = (v) => Math.max(0, Math.min(1, v)),
    ease = (p) => 1 - Math.pow(1 - p, 3),
    px = (v) => Math.round(parseFloat(v));
  let W = 0,
    H = 0,
    dpr = 1,
    on = true,
    T0 = null,
    born = performance.now(),
    ptr = null,
    ptrA = 0,
    tapT = null,
    tapUntil = 0;
  const size = () => {
    const b = hero.getBoundingClientRect();
    W = b.width;
    H = b.height;
    dpr = Math.min(fine ? 2 : 1.5, devicePixelRatio || 1);
    cv.width = W * dpr;
    cv.height = H * dpr;
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    measure();
  };
  const Q = (s) => hero.querySelector(s),
    fam = (el) => getComputedStyle(el).fontFamily.split(',')[0].replace(/["']/g, '').trim();
  const rng = document.createRange();
  function box(el, text) {
    const hb = hero.getBoundingClientRect();
    let b;
    if (text) {
      rng.selectNodeContents(el);
      b = rng.getBoundingClientRect();
    } else b = el.getBoundingClientRect();
    const i = text ? 4 : 0;
    return {
      x: b.left - hb.left - i,
      y: b.top - hb.top - i,
      w: b.width + 2 * i,
      h: b.height + 2 * i,
    };
  }
  const h1 = Q('.hname h1'),
    l1 = Q('.hname .l1'),
    l2 = Q('.hname .l2'),
    pre = Q('.hname .pre'),
    meta = Q('.hname .meta'),
    body = Q('.hero-ui p'),
    cta = Q('.hero-ui .avail'),
    img = document.getElementById('faceImg');
  // what each part of the hero is, in plain words, with its real computed values
  const T = [
    {
      id: 'pre',
      el: pre,
      txt: 1,
      at: 0.45,
      tag: () => 'Eyebrow · ' + fam(pre) + ' · ' + px(getComputedStyle(pre).fontSize) + 'px',
      side: 'r',
      wide: 1,
    },
    {
      id: 'name',
      el: h1,
      txt: 1,
      at: 0.7,
      tag: () => 'Headline · ' + px(getComputedStyle(h1).fontSize) + 'px',
      side: 'l2',
    },
    {
      id: 'meta',
      el: meta,
      txt: 1,
      at: 1.0,
      tag: () => 'Detail · ' + px(getComputedStyle(meta).fontSize) + 'px · tracked',
      side: 'r',
    },
    {
      id: 'photo',
      el: img,
      txt: 0,
      at: 1.2,
      tag: () => 'Portrait · ' + Math.round(G.photo.w) + ' × ' + Math.round(G.photo.h),
      side: 'tr',
      noHover: 1,
    },
    {
      id: 'body',
      el: body,
      txt: 1,
      at: 1.5,
      deskOnly: 1,
      tag: () => {
        const c = getComputedStyle(body);
        return 'Body · ' + fam(body) + ' · ' + px(c.fontSize) + '/' + px(c.lineHeight);
      },
      side: 't',
    },
    {
      id: 'cta',
      el: cta,
      txt: 0,
      at: 1.75,
      tag: () => 'Action · ' + Math.round(G.cta.w) + ' × ' + Math.round(G.cta.h),
      side: 'r',
    },
  ];
  const G = {};
  let tags = {};
  function measure() {
    if (!h1) return;
    T.forEach((t) => {
      if (t.el) G[t.id] = box(t.el, t.txt);
    });
    if (l1 && l2) {
      const a = box(l1, 1),
        b = box(l2, 1);
      G.l1 = a;
      G.l2 = b;
      const hb = box(h1, 0);
      G.name = {
        x: Math.min(a.x, b.x),
        y: hb.y,
        w: Math.max(a.x + a.w, b.x + b.w) - Math.min(a.x, b.x),
        h: hb.h,
      };
    }
    tags = {};
    T.forEach((t) => {
      if (G[t.id]) tags[t.id] = t.tag();
    });
  }
  size();
  addEventListener('resize', size);
  document.fonts && document.fonts.ready.then(measure);
  setInterval(
    () => {
      if (on && !quiet) measure();
    },
    fine ? 400 : 1000,
  );
  new IntersectionObserver((es) => {
    on = es[0].isIntersecting;
    if (on) requestAnimationFrame(loop);
  }).observe(hero);
  const hov = {};
  T.forEach((t) => (hov[t.id] = 0));
  hero.addEventListener(
    'pointermove',
    (e) => {
      const b = hero.getBoundingClientRect();
      ptr = [e.clientX - b.left, e.clientY - b.top];
    },
    { passive: true },
  );
  hero.addEventListener('pointerleave', () => {
    ptr = null;
  });
  hero.addEventListener(
    'pointerdown',
    (e) => {
      if (e.pointerType === 'mouse') return;
      const b = hero.getBoundingClientRect();
      tapT = hit(e.clientX - b.left, e.clientY - b.top);
      tapUntil = performance.now() + 2600;
    },
    { passive: true },
  );
  function hit(px_, py_) {
    for (const t of T) {
      if (t.noHover) continue;
      const g = t.id === 'name' ? G.name : G[t.id];
      if (g && px_ > g.x - 10 && px_ < g.x + g.w + 10 && py_ > g.y - 8 && py_ < g.y + g.h + 8)
        return t.id;
    }
    return null;
  }

  function trace(X, Y, w, h, p) {
    const L = 2 * (w + h);
    let d = L * p;
    x.beginPath();
    x.moveTo(X, Y);
    let cx = X,
      cy = Y;
    for (const [sx, sy] of [
      [w, 0],
      [0, h],
      [-w, 0],
      [0, -h],
    ]) {
      const len = Math.abs(sx || sy) || 1,
        k = Math.min(1, d / len);
      cx += sx * k;
      cy += sy * k;
      x.lineTo(cx, cy);
      d -= len;
      if (d <= 0) break;
    }
    x.stroke();
  }
  function pill(txt, X, Y, a, strong, font) {
    x.font = font || '500 10px ' + MONO;
    const tw = x.measureText(txt).width,
      w = tw + 12,
      h = 17;
    X = Math.max(4, Math.min(W - w - 4, X));
    Y = Math.max(4, Math.min(H - h - 4, Y));
    x.globalAlpha = a;
    x.fillStyle = strong ? `rgb(${HOT})` : BG;
    x.beginPath();
    x.roundRect ? x.roundRect(X, Y, w, h, 3) : x.rect(X, Y, w, h);
    x.fill();
    if (!strong) {
      x.strokeStyle = `rgba(${HOT},.6)`;
      x.stroke();
    }
    x.fillStyle = strong ? BG : `rgb(${HOT})`;
    x.fillText(txt, X + 6, Y + 12);
    x.globalAlpha = 1;
    return [X, Y, w, h];
  }
  function handles(g, a) {
    x.globalAlpha = a;
    x.fillStyle = BG;
    x.strokeStyle = `rgb(${HOT})`;
    x.lineWidth = 1;
    [
      [g.x, g.y],
      [g.x + g.w, g.y],
      [g.x, g.y + g.h],
      [g.x + g.w, g.y + g.h],
    ].forEach(([cx, cy]) => {
      x.fillRect(cx - 3, cy - 3, 6, 6);
      x.strokeRect(cx - 3, cy - 3, 6, 6);
    });
    x.globalAlpha = 1;
  }
  function measureLine(X1, Y1, X2, Y2, p, a) {
    if (p <= 0 || a <= 0) return;
    const v = X1 === X2,
      ex = X1 + (X2 - X1) * p,
      ey = Y1 + (Y2 - Y1) * p;
    x.globalAlpha = a;
    x.strokeStyle = `rgb(${HOT})`;
    x.lineWidth = 1;
    x.beginPath();
    x.moveTo(X1, Y1);
    x.lineTo(ex, ey);
    if (v) {
      x.moveTo(X1 - 4, Y1);
      x.lineTo(X1 + 4, Y1);
      if (p >= 1) {
        x.moveTo(X2 - 4, Y2);
        x.lineTo(X2 + 4, Y2);
      }
    } else {
      x.moveTo(X1, Y1 - 4);
      x.lineTo(X1, Y1 + 4);
      if (p >= 1) {
        x.moveTo(X2, Y2 - 4);
        x.lineTo(X2, Y2 + 4);
      }
    }
    x.stroke();
    x.globalAlpha = 1;
    if (p > 0.75) {
      const n = String(Math.round(v ? Math.abs(Y2 - Y1) : Math.abs(X2 - X1)));
      x.font = '600 10px ' + MONO;
      const tw = x.measureText(n).width + 10;
      pill(
        n,
        (X1 + X2) / 2 - tw / 2,
        (Y1 + Y2) / 2 - 8,
        a * cl((p - 0.75) / 0.25),
        true,
        '600 10px ' + MONO,
      );
    }
  }

  function guides(tt, k) {
    if (!G.name || !G.photo) return;
    const g = G.name,
      ph = G.photo,
      ax = ph.x + ph.w / 2;
    x.save();
    x.setLineDash([3, 6]);
    x.lineWidth = 1;
    const V = [
        [g.x, 0],
        [ax, 0.15],
        [W - g.x, 0.3],
      ],
      Hh = [
        [g.y, 0.2],
        [G.l2.y + G.l2.h, 0.35],
        [G.body ? G.body.y : H * 0.85, 0.5],
      ];
    V.forEach(([gx, d]) => {
      const p = ease(cl((tt - d) / 1.3));
      if (p <= 0) return;
      x.strokeStyle = `rgba(${A},${0.22 * k})`;
      x.beginPath();
      x.moveTo(gx, H * 0.5 - H * 0.5 * p);
      x.lineTo(gx, H * 0.5 + H * 0.5 * p);
      x.stroke();
    });
    Hh.forEach(([gy, d]) => {
      const p = ease(cl((tt - d) / 1.3));
      if (p <= 0) return;
      x.strokeStyle = `rgba(${A},${0.16 * k})`;
      x.beginPath();
      x.moveTo(g.x - g.x * p, gy);
      x.lineTo(g.x + (W - g.x) * p, gy);
      x.stroke();
    });
    x.restore();
    if (tt > 1.2 && W >= 760) {
      x.font = '500 9px ' + MONO;
      x.fillStyle = `rgba(${A},${0.55 * k * cl((tt - 1.2) / 0.6)})`;
      x.save();
      x.translate(ax + 5, H - 14);
      x.rotate(-Math.PI / 2);
      x.fillText('CENTRE AXIS', 0, 0);
      x.restore();
    }
  }

  const G_ = (id) => (id === 'name' ? G.name : G[id]),
    lerp = (a, b, m) => a + (b - a) * m;
  function frame(g, a, tr) {
    x.strokeStyle = `rgba(${HOT},${0.85 * a})`;
    x.lineWidth = 1;
    x.fillStyle = `rgba(${HOT},${0.04 * a})`;
    x.fillRect(g.x, g.y, g.w, g.h);
    trace(g.x, g.y, g.w, g.h, tr);
    if (tr > 0.95) handles(g, a);
  }
  function tagOf(t, g, ta) {
    if (ta <= 0 || (t.wide && W < 760)) return;
    const tg = tags[t.id] || '';
    if (t.side === 'r') pill(tg, g.x + g.w + 12, g.y + g.h / 2 - 8, ta);
    else if (t.side === 'l2') pill(tg, G.l2.x + G.l2.w + 14, G.l2.y + G.l2.h / 2 - 8, ta, true);
    else if (t.side === 'tr' && W >= 760) {
      x.font = '500 10px ' + MONO;
      pill(tg, g.x + g.w - x.measureText(tg).width - 12, g.y - 24, ta);
    } else pill(tg, g.x, g.y - 24, ta);
  }
  function dimsOf(t, g, p, a) {
    if (t.id === 'name' && W >= 760) {
      const py = (G.meta ? G.meta.y + G.meta.h : g.y + g.h) + 48;
      measureLine(0, py, g.x, py, p, a);
    }
    if (t.id === 'meta' && G.body && W >= 760)
      measureLine(g.x + 60, g.y + g.h + 10, g.x + 60, G.body.y - 30, p, a);
    if (t.id === 'photo' && W >= 760) {
      const bot = Math.min(g.y + g.h, H - 6);
      measureLine(g.x + g.w + 16, g.y, g.x + g.w + 16, bot, p, a);
    }
  }
  const ok = (t) => {
    const g = G_(t.id);
    return g && g.w >= 2 && g.h >= 2 && !(t.deskOnly && W < 760);
  };
  const STEP = 1.05,
    W0 = 0.7;
  // one selection walks the hero, element by element, then lets go
  function walk(tt) {
    const list = T.filter(ok);
    const n = list.length,
      sp = (tt - W0) / STEP;
    if (sp < 0 || !n) return;
    const out = 1 - ease(cl((sp - n - 0.35) / 0.6));
    if (out <= 0) return;
    const i = Math.min(n - 1, Math.floor(sp)),
      f = Math.min(1, sp - i),
      m = ease(cl(f / 0.38)),
      t = list[i],
      g = G_(t.id);
    let r = g,
      tr = 1;
    if (i === 0) tr = m;
    else {
      const q = G_(list[i - 1].id);
      r = {
        x: lerp(q.x, g.x, m),
        y: lerp(q.y, g.y, m),
        w: lerp(q.w, g.w, m),
        h: lerp(q.h, g.h, m),
      };
    }
    frame(r, out, tr);
    const ta = out * cl((f - 0.32) / 0.18) * (i === n - 1 ? 1 : cl((1 - f) / 0.12));
    tagOf(t, g, ta);
    dimsOf(t, g, ease(cl((f - 0.35) / 0.4)), ta);
  }
  function hovers() {
    T.forEach((t) => {
      const a = hov[t.id];
      if (a <= 0.01 || !ok(t)) return;
      const g = G_(t.id);
      frame(g, a, 1);
      tagOf(t, g, a);
      dimsOf(t, g, 1, a);
    });
  }

  function rulers() {
    if (!fine) return;
    ptrA += ((ptr ? 1 : 0) - ptrA) * 0.15;
    if (ptrA < 0.02) return;
    const p = ptr || [0, 0];
    x.lineWidth = 1;
    for (let i = 0; i < W; i += 10) {
      const L = i % 100 === 0 ? 8 : i % 50 === 0 ? 5 : 3;
      x.strokeStyle = `rgba(${A},${(i % 100 === 0 ? 0.45 : 0.22) * ptrA})`;
      x.beginPath();
      x.moveTo(i + 0.5, 0);
      x.lineTo(i + 0.5, L);
      x.stroke();
    }
    for (let i = 0; i < H; i += 10) {
      const L = i % 100 === 0 ? 8 : i % 50 === 0 ? 5 : 3;
      x.strokeStyle = `rgba(${A},${(i % 100 === 0 ? 0.45 : 0.22) * ptrA})`;
      x.beginPath();
      x.moveTo(0, i + 0.5);
      x.lineTo(L, i + 0.5);
      x.stroke();
    }
    x.strokeStyle = `rgba(${HOT},${ptrA})`;
    x.beginPath();
    x.moveTo(p[0], 0);
    x.lineTo(p[0], 12);
    x.moveTo(0, p[1]);
    x.lineTo(12, p[1]);
    x.stroke();
    x.font = '500 9px ' + MONO;
    x.fillStyle = `rgba(${HOT},${0.8 * ptrA})`;
    x.fillText('x ' + Math.round(p[0]) + '  y ' + Math.round(p[1]), Math.min(W - 90, p[0] + 6), 20);
  }

  function draw(tt) {
    x.clearRect(0, 0, W, H);
    if (!G.name) return;
    const list = T.filter(ok),
      endT = W0 + (list.length + 0.95) * STEP,
      k = 1 - ease(cl((tt - endT + 0.6) / 1.2));
    const settled = tt > endT,
      now = performance.now();
    const over = settled ? (ptr ? hit(ptr[0], ptr[1]) : now < tapUntil ? tapT : null) : null;
    T.forEach((t) => {
      hov[t.id] += ((over === t.id ? 1 : 0) - hov[t.id]) * (R ? 1 : 0.16);
    });
    guides(tt, 0.4 + 0.35 * k);
    if (!R) walk(tt);
    hovers();
    rulers();
    chapter(tt);
  }
  // chapter card: what the shadow is showing right now
  const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
  function chapter(tt) {
    const S = window.__story,
      TT = window.__storyTitles;
    if (!S || !TT || W < 1000) return;
    const a0 = cl((tt - 2.2) / 1);
    if (a0 <= 0) return;
    const RX = W - 30,
      BY = H - 128,
      fa = Math.min(cl(S.p / 0.12), cl((1 - S.p) / 0.12));
    x.textAlign = 'right';
    x.font = '500 10px ' + MONO;
    x.fillStyle = `rgba(${A},${0.8 * a0})`;
    x.fillText('THE STORY IN MY SHADOW  ·  ' + ROMAN[S.i] + ' / ' + ROMAN[S.n - 1], RX, BY - 44);
    x.font = 'italic 400 30px "Instrument Serif",serif';
    x.fillStyle = `rgba(244,231,215,${0.95 * a0 * fa})`;
    x.save();
    x.translate(0, (1 - fa) * 8);
    x.fillText(TT[S.i], RX, BY - 12);
    x.restore();
    const sw = 22,
      gp = 5,
      tot = S.n * sw + (S.n - 1) * gp;
    let sx = RX - tot;
    for (let i = 0; i < S.n; i++) {
      x.fillStyle = `rgba(${A},${0.22 * a0})`;
      x.fillRect(sx, BY + 2, sw, 2);
      const f = i < S.i ? 1 : i === S.i ? S.p : 0;
      if (f > 0) {
        x.fillStyle = `rgba(${HOT},${a0})`;
        x.fillRect(sx, BY + 2, sw * f, 2);
      }
      sx += sw + gp;
    }
    x.textAlign = 'left';
  }
  function loop() {
    if (!on) return;
    if (T0 === null) {
      const op = parseFloat(getComputedStyle(cv).opacity);
      if (op > 0.2 || performance.now() - born > 6000) T0 = performance.now();
    }
    const tt = R ? 20 : T0 === null ? 0 : (performance.now() - T0) / 1000;
    // phones: once the walkthrough has settled, the guides are still, so paint once and rest until a tap
    if (!fine && tt > 12 && performance.now() > tapUntil + 700) {
      if (!quiet) {
        draw(tt);
        quiet = true;
      }
    } else {
      quiet = false;
      draw(tt);
    }
    requestAnimationFrame(loop);
  }
  let quiet = false;
  requestAnimationFrame(loop);
})();
