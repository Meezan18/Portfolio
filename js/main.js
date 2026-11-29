(function () {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const hasG = !!window.gsap && !!window.ScrollTrigger;
  if (reduce || !hasG) root.classList.add('reduced');
  if (hasG) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.set('#portrait', { xPercent: -50, x: 0 });
  }
  const raf = (cb) =>
    hasG
      ? gsap.ticker.add(cb)
      : (function l() {
          cb();
          requestAnimationFrame(l);
        })();

  /* ---------- smooth scroll ---------- */
  let lenis = null;
  if (!reduce && window.Lenis && hasG) {
    try {
      lenis = new Lenis({ duration: 1.15, smoothWheel: true });
      window.__lenis = lenis;
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } catch (e) {
      lenis = null;
    }
  }
  const go = (h) => {
    const el = document.querySelector(h);
    if (!el) return;
    lenis ? lenis.scrollTo(el) : el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  };
  document.querySelectorAll('[data-link]').forEach((a) =>
    a.addEventListener('click', (e) => {
      e.preventDefault();
      if (a.hasAttribute('data-close')) toggleMenu(false);
      go(a.getAttribute('href'));
    }),
  );

  /* ---------- menu ---------- */
  const ov = document.getElementById('overlay'),
    ob = document.getElementById('openMenu');
  function toggleMenu(open) {
    ov.classList.toggle('open', open);
    ov.setAttribute('aria-hidden', !open);
    ob.setAttribute('aria-expanded', open);
    if (lenis) {
      open ? lenis.stop() : lenis.start();
    }
  }
  ob.addEventListener('click', () => toggleMenu(true));
  document.getElementById('closeMenu').addEventListener('click', () => toggleMenu(false));
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') toggleMenu(false);
  });

  document.querySelectorAll('[data-split]').forEach((el) => {
    el.innerHTML = el.textContent
      .split('')
      .map((c) => `<span class="ch">${c}</span>`)
      .join('');
  });

  /* =========================================================
     LENS FEED + X-RAY on the portrait
     ========================================================= */
  const P = document.getElementById('portrait'),
    img = document.getElementById('faceImg');
  const lc = document.getElementById('lens'),
    lx = lc.getContext('2d');
  const xc = document.getElementById('xray'),
    xx = xc.getContext('2d');
  const readout = document.getElementById('lensReadout') || { set textContent(v) {} };
  const mask = new Image();
  let W = 0,
    H = 0,
    dpr = 1,
    ascii = null;
  // lens box in image fractions (from mask bounds)
  const LB = { x: 0.402, y: 0.332, w: 0.237, h: 0.086 };
  const code = [
    ['const', 'me', ' = ', 'new', 'Developer', '({'],
    ['  name:', '"Meezan"', ','],
    ['  stack:', '["Python","TS","React"]', ','],
    ['  design:', '"Figma"', ','],
    ['});', ''],
    ['me', '.ship', '(', '"v2.6"', ');'],
    ['await', 'render', '(<', 'Portfolio', '/>);'],
    ['// see interfaces first', ''],
    ['export default', 'me', ';'],
  ];
  const projects = [
    ['PARALLAX', '#a184ff'],
    ['MISSIONGUARD', '#6aa8ff'],
    ['DELIVAH', '#ff6b8b'],
  ];
  const modes = ['code', 'hello', 'frames'];
  const modeNames = {
    code: 'Cast in code',
    hello: 'Cast in code',
    frames: 'Cast in design',
    projects: 'Cast in work',
  };
  let mode = 0,
    modeT = 0,
    t = 0,
    projI = 0;

  function sizeCanvases() {
    const b = P.getBoundingClientRect();
    dpr = Math.min(devicePixelRatio || 1, matchMedia('(pointer:coarse)').matches ? 1.5 : 2);
    W = b.width;
    H = b.height;
    [lc, xc].forEach((c) => {
      c.width = Math.round(W * dpr);
      c.height = Math.round(H * dpr);
    });
    lx.setTransform(dpr, 0, 0, dpr, 0, 0);
    xx.setTransform(dpr, 0, 0, dpr, 0, 0);
    SW = 0;
    buildAscii();
  }
  function buildAscii() {
    if (!img.complete || !img.naturalWidth || !W) return;
    const cell = Math.max(6, Math.round(W / 110)),
      cols = Math.ceil(W / cell),
      rows = Math.ceil(H / cell);
    const s = document.createElement('canvas');
    s.width = cols;
    s.height = rows;
    const sx = s.getContext('2d');
    sx.drawImage(img, 0, 0, cols, rows);
    let d;
    try {
      d = sx.getImageData(0, 0, cols, rows).data;
    } catch (e) {
      return;
    }
    const a = document.createElement('canvas');
    a.width = Math.round(W * dpr);
    a.height = Math.round(H * dpr);
    const ax = a.getContext('2d');
    ax.setTransform(dpr, 0, 0, dpr, 0, 0);
    ax.fillStyle = '#130b07';
    ax.globalAlpha = 0.85;
    ax.fillRect(0, 0, W, H);
    ax.globalAlpha = 1;
    ax.font = `500 ${cell * 1.05}px "JetBrains Mono",monospace`;
    ax.textBaseline = 'top';
    const ramp = ' .:-=+*{}<>/#%01@';
    for (let y = 0; y < rows; y++)
      for (let x = 0; x < cols; x++) {
        const i = (y * cols + x) * 4,
          al = d[i + 3];
        if (al < 60) continue;
        const lum = (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) / 255;
        const ch = ramp[Math.min(ramp.length - 1, Math.floor(lum * ramp.length))];
        const k = 0.6 + lum * 0.8;
        ax.fillStyle = `rgb(${Math.min(255, 227 * k + 30)},${Math.min(255, 149 * k + 20)},${Math.min(255, 90 * k + 10)})`;
        ax.fillText(ch, x * cell, y * cell);
      }
    // wireframe grid over the ascii
    ax.strokeStyle = 'rgba(227,149,90,.12)';
    ax.lineWidth = 1;
    for (let x = 0; x < W; x += cell * 6) {
      ax.beginPath();
      ax.moveTo(x, 0);
      ax.lineTo(x, H);
      ax.stroke();
    }
    for (let y = 0; y < H; y += cell * 6) {
      ax.beginPath();
      ax.moveTo(0, y);
      ax.lineTo(W, y);
      ax.stroke();
    }
    ascii = a;
  }

  const LENS_ON = false;
  function drawLens() {
    if (!W) return;
    if (!LENS_ON) {
      lx.clearRect(0, 0, W, H);
      return;
    }
    const bx = LB.x * W,
      by = LB.y * H,
      bw = LB.w * W,
      bh = LB.h * H;
    lx.clearRect(0, 0, W, H);
    lx.save();
    lx.beginPath();
    lx.rect(bx - 4, by - 4, bw + 8, bh + 8);
    lx.clip();
    // tint
    const g = lx.createLinearGradient(bx, by, bx, by + bh);
    g.addColorStop(0, 'rgba(40,20,10,.86)');
    g.addColorStop(0.55, 'rgba(19,11,7,.9)');
    g.addColorStop(1, 'rgba(120,58,25,.82)');
    lx.fillStyle = g;
    lx.fillRect(bx, by, bw, bh);
    const m = modes[mode],
      fs = bh / 8;
    if (m === 'code') {
      lx.font = `500 ${fs}px "JetBrains Mono",monospace`;
      lx.textBaseline = 'top';
      const lineH = fs * 1.25,
        off = (t * 22) % (code.length * lineH);
      for (let r = -1; r < code.length * 2; r++) {
        const row = code[((r % code.length) + code.length) % code.length],
          y = by + r * lineH - off + fs * 0.4;
        if (y < by - lineH || y > by + bh) continue;
        let x = bx + bw * 0.06;
        row.forEach((tok, i) => {
          lx.fillStyle =
            i === 0
              ? '#ffb27a'
              : tok.startsWith('"') || tok.startsWith('[')
                ? '#f4e7d7'
                : /^\d/.test(tok)
                  ? '#ffd9b8'
                  : '#e3955a';
          lx.fillText(tok, x, y);
          x += lx.measureText(tok + ' ').width;
        });
      }
    } else if (m === 'hello') {
      const big = bh * 0.5;
      lx.font = `${big}px Anton, Impact, sans-serif`;
      lx.textBaseline = 'middle';
      const txt = 'HELLO, WORLD — ';
      const tw = lx.measureText(txt).width,
        off = (t * bw * 0.35) % tw;
      lx.fillStyle = '#ffb27a';
      for (let k = -1; k < 4; k++) lx.fillText(txt, bx - off + k * tw, by + bh * 0.5);
      lx.font = `500 ${fs * 0.8}px "JetBrains Mono",monospace`;
      lx.fillStyle = '#f4e7d7';
      lx.fillText('DEV + DESIGN', bx + bw * 0.08, by + bh * 0.86);
    } else if (m === 'frames') {
      // figma-ish artboards
      const p = (t * 0.25) % 1;
      lx.strokeStyle = '#e3955a';
      lx.lineWidth = 1.2;
      lx.fillStyle = 'rgba(244,231,215,.14)';
      const fr = [
        [0.08, 0.18, 0.3, 0.62],
        [0.42, 0.12, 0.22, 0.44],
        [0.68, 0.22, 0.26, 0.56],
        [0.42, 0.62, 0.22, 0.26],
      ];
      fr.forEach((f, i) => {
        const x = bx + f[0] * bw,
          y = by + f[1] * bh,
          w = f[2] * bw,
          h = f[3] * bh;
        lx.fillRect(x, y, w, h);
        lx.fillStyle = 'rgba(244,231,215,.35)';
        lx.fillRect(x + w * 0.12, y + h * 0.15, w * 0.6, h * 0.08);
        lx.fillRect(x + w * 0.12, y + h * 0.3, w * 0.4, h * 0.06);
        lx.fillStyle = 'rgba(244,231,215,.14)';
      });
      const sel = fr[Math.floor(t * 0.8) % fr.length],
        sx = bx + sel[0] * bw,
        sy = by + sel[1] * bh,
        sw = sel[2] * bw,
        sh = sel[3] * bh;
      lx.strokeRect(sx, sy, sw, sh);
      lx.fillStyle = '#f4e7d7';
      [
        [sx, sy],
        [sx + sw, sy],
        [sx, sy + sh],
        [sx + sw, sy + sh],
      ].forEach(([x, y]) => lx.fillRect(x - 2, y - 2, 4, 4));
      // cursor
      const cx = sx + sw * 0.8,
        cy = sy + sh * 0.75;
      lx.fillStyle = '#ffb27a';
      lx.beginPath();
      lx.moveTo(cx, cy);
      lx.lineTo(cx, cy + fs * 1.3);
      lx.lineTo(cx + fs * 0.4, cy + fs);
      lx.lineTo(cx + fs * 0.9, cy + fs * 0.9);
      lx.closePath();
      lx.fill();
      lx.font = `500 ${fs * 0.7}px "JetBrains Mono",monospace`;
      lx.fillText('Meezan', cx + fs, cy + fs * 1.1);
    } else {
      const pr = projects[projI % projects.length],
        big = Math.min(bh * 0.42, (bw * 0.86) / (pr[0].length * 0.48));
      lx.fillStyle = pr[1];
      lx.globalAlpha = 0.35;
      lx.fillRect(bx, by, bw, bh);
      lx.globalAlpha = 1;
      lx.font = `${big}px Anton, Impact, sans-serif`;
      lx.textBaseline = 'middle';
      lx.fillStyle = '#f4e7d7';
      const k = (modeT % 1.6) / 1.6,
        slide = (1 - Math.min(1, k * 4)) * bw * 0.3;
      lx.fillText(pr[0], bx + bw * 0.07 + slide, by + bh * 0.48);
      lx.font = `500 ${fs * 0.75}px "JetBrains Mono",monospace`;
      lx.fillStyle = '#ffb27a';
      lx.fillText('FILE 0' + ((projI % projects.length) + 1), bx + bw * 0.07, by + bh * 0.18);
    }
    // scanlines
    lx.fillStyle = 'rgba(19,11,7,.18)';
    for (let y = by; y < by + bh; y += 3) lx.fillRect(bx, y, bw, 1);
    // glare sweep
    const gx = bx + (((t * 0.35) % 1.6) - 0.3) * bw;
    const gg = lx.createLinearGradient(gx - bw * 0.15, by, gx + bw * 0.15, by + bh);
    gg.addColorStop(0, 'rgba(255,240,225,0)');
    gg.addColorStop(0.5, 'rgba(255,240,225,.35)');
    gg.addColorStop(1, 'rgba(255,240,225,0)');
    lx.fillStyle = gg;
    lx.fillRect(bx, by, bw, bh);
    lx.restore();
    // keep only the real lens shapes
    if (mask.complete && mask.naturalWidth) {
      lx.globalCompositeOperation = 'destination-in';
      lx.drawImage(mask, 0, 0, W, H);
      lx.globalCompositeOperation = 'source-over';
    }
  }

  /* ---------- hero shadow: project screens inside the silhouette ---------- */
  const orbC = document.getElementById('orbitBack'),
    obx = orbC.getContext('2d');
  const softC = document.getElementById('orbitSoft'),
    sfx = softC.getContext('2d');
  const SX = 0.32,
    SY = 0.06,
    COARSE = matchMedia('(pointer:coarse)').matches;
  let SW = 0,
    SH = 0,
    Q = 1,
    silC = null,
    scanC = null,
    tmpC = null,
    tmpX = null;
  const reelSrc = ['p-dash', 'mg-top', 'dv-customer'];
  const reel = reelSrc.map((n) => {
    const o = { img: new Image(), baked: null };
    o.img.decoding = 'async';
    o.img.src = 'assets/images/' + n + '.webp';
    return o;
  });
  const cl2 = (v) => Math.max(0, Math.min(1, v)),
    ease = (q) => 1 - Math.pow(1 - q, 3);
  const STORY = [
    { v: 'sun', t: 'Born in India, 2005' },
    { v: 'code', t: 'First lines of code' },
    { v: 'grid', t: 'Fell for design' },
    { o: reel[0], t: 'Built Parallax' },
    { o: reel[1], t: 'Built MissionGuard' },
    { o: reel[2], t: 'Built Delivah' },
    { v: 'next', t: 'Next: building with you' },
  ];
  window.__storyTitles = STORY.map((c) => c.t);
  const CODE = [
    'const me = { born: "18.02.2005", from: "India" };',
    'function build(idea) {',
    '  const ui = sketch(idea);',
    '  return ship(polish(ui));',
    '}',
    'for (const day of life) {',
    '  learn(); design(); code();',
    '}',
    'import { curiosity } from "./me";',
    'while (true) make(better);',
  ];
  function bake(o) {
    const im = o.img;
    if (!im.complete || !im.naturalWidth) return null;
    const w = 640,
      h = Math.round((w * im.naturalHeight) / im.naturalWidth);
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const x = c.getContext('2d');
    x.drawImage(im, 0, 0, w, h);
    x.globalCompositeOperation = 'difference';
    x.fillStyle = '#fff';
    x.fillRect(0, 0, w, h);
    x.globalCompositeOperation = 'color';
    x.fillStyle = '#e3955a';
    x.fillRect(0, 0, w, h);
    x.globalCompositeOperation = 'multiply';
    x.fillStyle = '#e8b088';
    x.fillRect(0, 0, w, h);
    return (o.baked = c);
  }
  function buildShadow() {
    if (!W || !img.naturalWidth) return;
    SW = W * (1 + SX * 2);
    SH = H * (1 + SY);
    Q = Math.min(1, (COARSE ? 440 : 760) / SW); // soft shadow: render small, let CSS scale it
    const cw = Math.round(SW * Q),
      ch = Math.round(SH * Q);
    orbC.width = cw;
    orbC.height = ch;
    obx.setTransform(Q, 0, 0, Q, 0, 0);
    // silhouette alpha, cached at portrait size
    silC = document.createElement('canvas');
    silC.width = Math.round(W * Q);
    silC.height = Math.round(H * Q);
    silC.getContext('2d').drawImage(img, 0, 0, silC.width, silC.height);
    // scanlines
    scanC = document.createElement('canvas');
    scanC.width = cw;
    scanC.height = ch;
    const sx = scanC.getContext('2d');
    sx.fillStyle = 'rgba(19,11,7,.22)';
    for (let y = 0; y < ch; y += 2) sx.fillRect(0, y, cw, 1);
    // floor fade
    const fx = sx;
    tmpC = document.createElement('canvas');
    tmpC.width = cw;
    tmpC.height = ch;
    tmpX = tmpC.getContext('2d');
    tmpX.setTransform(Q, 0, 0, Q, 0, 0);
  }
  let lx0 = 0.85,
    ly0 = 0.15,
    hpx = null,
    hpy = null;
  const heroEl = document.getElementById('hero');
  heroEl.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType === 'mouse') {
        const b = heroEl.getBoundingClientRect();
        hpx = (e.clientX - b.left) / b.width;
        hpy = (e.clientY - b.top) / b.height;
      }
    },
    { passive: true },
  );
  heroEl.addEventListener('pointerleave', () => {
    hpx = null;
  });
  function drawOrbit() {
    if (!W || !img.naturalWidth) return;
    if (!SW) buildShadow();
    if (!silC) return;
    const tx = hpx != null ? hpx : 0.5 + Math.sin(t * 0.35) * 0.42,
      ty = hpx != null ? hpy : 0.18 + Math.cos(t * 0.5) * 0.06;
    lx0 += (tx - lx0) * 0.06;
    ly0 += (ty - ly0) * 0.06;
    const dx = -(lx0 - 0.5) * W * 0.46,
      dy = Math.max(0, 0.55 - ly0) * H * 0.05,
      ox = SX * W,
      oy = SY * H;
    const x = tmpX;
    x.globalCompositeOperation = 'source-over';
    x.clearRect(0, 0, SW, SH);
    // 1) silhouette
    const sc = 1.05 + Math.abs(lx0 - 0.5) * 0.14,
      sk = -(lx0 - 0.5) * 0.26;
    x.save();
    x.translate(ox + W / 2 + dx, oy + H + dy);
    x.transform(1, 0, sk, 1, 0, 0);
    x.scale(sc, sc);
    x.drawImage(silC, -W / 2, -H, W, H);
    x.restore();
    // 2) film inside it
    x.globalCompositeOperation = 'source-in';
    x.fillStyle = '#2a170c';
    x.fillRect(0, 0, SW, SH);
    // the shadow tells his story, chapter by chapter
    const DUR = 4.6,
      k = t / DUR,
      ci = Math.floor(k) % STORY.length,
      p = k - Math.floor(k);
    window.__story = { i: ci, p, n: STORY.length };
    const hx = ox + W / 2 + dx * 1.05;
    const scene = (c, pp, al) => {
      if (al <= 0) return;
      x.save();
      x.globalAlpha = al;
      const top = oy + H * 0.02;
      if (c.o) {
        const b = c.o.baked || bake(c.o);
        if (b) {
          const iw = W * (0.92 + pp * 0.06),
            ih = (iw * b.height) / b.width;
          x.drawImage(b, hx - iw / 2 + (0.5 - pp) * W * 0.16, top, iw, ih);
        }
      } else if (c.v === 'sun') {
        const sy = oy + H * (0.62 - 0.3 * ease(pp)),
          g = x.createRadialGradient(hx, sy, 0, hx, sy, W * 0.34);
        g.addColorStop(0, '#fff0d6');
        g.addColorStop(0.18, '#ffc78f');
        g.addColorStop(0.5, 'rgba(227,149,90,.55)');
        g.addColorStop(1, 'rgba(227,149,90,0)');
        x.fillStyle = g;
        x.fillRect(0, 0, SW, SH);
        x.fillStyle = 'rgba(42,23,12,.55)';
        for (let yy = sy + W * 0.02; yy < oy + H; yy += W * 0.022)
          x.fillRect(0, yy, SW, W * 0.006 + (yy - sy) * 0.012);
      } else if (c.v === 'code') {
        x.font = `500 ${Math.round(W * 0.022)}px "JetBrains Mono",monospace`;
        const lh = W * 0.032,
          off = (pp * lh * 8) % lh;
        for (let r = 0; r < 44; r++) {
          const yy = top + r * lh - off - pp * lh * 8 + lh * 8;
          const ln = CODE[(r + Math.floor(pp * 8)) % CODE.length];
          x.fillStyle = `rgba(255,${170 + ((r * 37) % 60)},120,${0.35 + ((r * 13) % 10) / 22})`;
          x.fillText(ln, hx - W * 0.34, yy);
        }
      } else if (c.v === 'grid') {
        const gs = W * 0.06,
          dp = ease(cl2(pp / 0.7));
        x.strokeStyle = 'rgba(255,190,140,.45)';
        x.lineWidth = 1.2;
        for (let gx = hx - W * 0.5; gx < hx + W * 0.5; gx += gs) {
          x.beginPath();
          x.moveTo(gx, top);
          x.lineTo(gx, top + H * dp);
          x.stroke();
        }
        for (let gy = top; gy < oy + H; gy += gs) {
          x.beginPath();
          x.moveTo(hx - W * 0.5, gy);
          x.lineTo(hx - W * 0.5 + W * dp, gy);
          x.stroke();
        }
        x.strokeStyle = 'rgba(255,220,180,.85)';
        x.lineWidth = 2.2;
        let a0 = W * 0.3,
          cx_ = hx - W * 0.13,
          cy_ = top + H * 0.12;
        x.beginPath();
        for (let q = 0; q < 5 * dp; q++) {
          x.rect(cx_, cy_, a0, a0);
          const r = a0 * 0.618;
          cx_ += q % 4 === 0 ? a0 - r + 0 : 0;
          a0 = r;
        }
        x.stroke();
        x.beginPath();
        x.arc(hx, top + H * 0.3, W * 0.12 * dp, 0, Math.PI * 2);
        x.stroke();
      } else if (c.v === 'next') {
        const g = x.createRadialGradient(hx, top + H * 0.3, 0, hx, top + H * 0.3, W * 0.4);
        const pu = 0.75 + 0.25 * Math.sin(t * 2.2);
        g.addColorStop(0, `rgba(255,214,168,${0.85 * pu})`);
        g.addColorStop(0.45, 'rgba(227,149,90,.35)');
        g.addColorStop(1, 'rgba(227,149,90,0)');
        x.fillStyle = g;
        x.fillRect(0, 0, SW, SH);
        if (Math.floor(t * 1.8) % 2 === 0) {
          x.fillStyle = '#fff3e0';
          x.fillRect(hx - W * 0.012, top + H * 0.24, W * 0.024, W * 0.05);
        }
      }
      x.restore();
    };
    x.globalCompositeOperation = 'source-atop';
    const fin = cl2(p / 0.14),
      fout = cl2((1 - p) / 0.14);
    scene(STORY[ci], p, Math.min(fin, 1) * Math.min(fout, 1) * 0.98 + 0.02);
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.drawImage(scanC, 0, 0);
    // 3) fade toward the floor
    x.globalCompositeOperation = 'destination-out';
    const g = x.createLinearGradient(0, (oy + H * 0.42) * Q, 0, (oy + H * 0.86) * Q);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(0,0,0,1)');
    x.fillStyle = g;
    x.fillRect(0, 0, tmpC.width, tmpC.height);
    x.setTransform(Q, 0, 0, Q, 0, 0);
    x.globalCompositeOperation = 'source-over';
    obx.setTransform(1, 0, 0, 1, 0, 0);
    obx.clearRect(0, 0, orbC.width, orbC.height);
    obx.globalAlpha = 0.9;
    obx.drawImage(tmpC, 0, 0);
    obx.globalAlpha = 1;
    // penumbra: a softer, wider copy pushed further from the light (blurred by CSS)
    if (COARSE) return;
    if (softC.width !== orbC.width) {
      softC.width = orbC.width;
      softC.height = orbC.height;
    }
    sfx.setTransform(1, 0, 0, 1, 0, 0);
    sfx.clearRect(0, 0, softC.width, softC.height);
    sfx.drawImage(tmpC, dx * Q * 0.35, 0, softC.width * 1.04, softC.height * 1.02);
  }
  // heart for the x-ray lens: translucent scan look, drawn in a 100x120 box
  const XR_BODY = new Path2D(
    'M31 50 C19 50 13 62 16 75 C19 88 32 98 47 106 C57 111 66 116 73 114 C79 111 85 99 88 85 C91 70 90 57 84 51 C80 47 74 47 70 49 C64 46 54 46 47 49 C42 47 36 48 31 50 Z',
  );
  const XR_LV = new Path2D(
    'M58 62 C70 60 80 66 81 80 C82 92 76 104 70 108 C64 104 58 92 56 80 C55 72 55 65 58 62 Z',
  );
  const XR_RV = new Path2D(
    'M30 62 C40 58 52 62 54 74 C56 86 52 96 46 100 C36 94 26 86 24 76 C23 68 25 64 30 62 Z',
  );
  const XR_VES = [
    ['M47 52 L47 30 C47 15 71 12 73 26 L73 40', 10, 5.5],
    ['M34 52 L33 14', 8, 6],
    ['M60 52 C62 40 72 34 86 34 L95 31', 8, 4],
    ['M86 34 L93 41', 4, 2.5],
    ['M53 20 L51 5', 3.6, 2],
    ['M60 17 L60 3', 3.8, 2],
    ['M67 18 L70 5', 3.6, 2],
  ];
  const XR_VEINS = [
    ['M50 52 C52 64 56 78 62 92 C66 100 69 106 71 111', 2.2],
    ['M38 52 C30 58 24 66 22 76 C21 84 26 92 32 98', 1.9],
    ['M64 52 C72 52 80 56 86 62', 1.7],
    ['M53 64 C58 66 64 68 72 66 C76 65 79 63 82 64', 1.1],
    ['M56 76 C62 80 70 80 80 76', 1.1],
    ['M59 86 C64 92 70 94 78 92', 1],
    ['M52 68 C46 74 42 80 40 88 C39 92 40 96 41 99', 1],
    ['M57 82 C52 88 48 94 46 100', 0.9],
    ['M24 70 C30 74 34 80 36 88', 0.9],
    ['M27 90 C34 92 40 96 44 102', 0.8],
    ['M76 55 C77 62 80 68 84 72', 0.8],
    ['M66 70 C69 74 70 78 69 83', 0.6],
    ['M45 80 C42 84 36 86 31 85', 0.6],
  ];
  const xrPath = (d) => {
    if (!xrPath.c[d]) {
      const p = new Path2D(d);
      const s = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      s.setAttribute('d', d);
      xrPath.c[d] = { p, s, L: s.getTotalLength() };
    }
    return xrPath.c[d];
  };
  xrPath.c = {};
  function taper(x, d, w0, w1, col, glow) {
    const o = xrPath(d);
    if (!o.pts) {
      const n = Math.max(8, (o.L / 1.6) | 0);
      o.pts = [];
      for (let i = 0; i <= n; i++) {
        const q = o.s.getPointAtLength((o.L * i) / n);
        o.pts.push([q.x, q.y]);
      }
    }
    const P = o.pts,
      n = P.length - 1;
    x.strokeStyle = col;
    for (let i = 1; i <= n; i++) {
      const k = i / n;
      x.lineWidth = w0 + (w1 - w0) * k;
      x.beginPath();
      x.moveTo(P[i - 1][0], P[i - 1][1]);
      x.lineTo(P[i][0], P[i][1]);
      x.stroke();
    }
  }
  function drawXrHeart(x, cx, cy, S, beat, alpha) {
    x.save();
    x.globalAlpha = alpha;
    x.translate(cx, cy);
    x.scale(S / 100, S / 100);
    x.translate(-50, -60);
    x.lineCap = 'round';
    x.lineJoin = 'round';
    const glow = 0.75 + beat * 0.4;
    // soft mass
    x.save();
    x.shadowColor = `rgba(255,170,110,${0.55 * glow})`;
    x.shadowBlur = S * 0.18;
    const g = x.createRadialGradient(46, 70, 2, 52, 80, 48);
    g.addColorStop(0, `rgba(255,226,196,${0.34 * glow})`);
    g.addColorStop(0.55, `rgba(240,160,105,${0.24 * glow})`);
    g.addColorStop(1, 'rgba(200,110,60,.06)');
    x.fillStyle = g;
    x.fill(XR_BODY);
    x.restore();
    // chambers (darker cavities)
    x.save();
    x.clip(XR_BODY);
    x.fillStyle = 'rgba(10,4,2,.28)';
    x.fill(XR_LV);
    x.fill(XR_RV);
    // rim light (bone/tissue edge density)
    x.globalCompositeOperation = 'lighter';
    x.strokeStyle = `rgba(255,200,150,${0.22 * glow})`;
    x.lineWidth = 5;
    x.stroke(XR_BODY);
    x.lineWidth = 1.6;
    x.strokeStyle = `rgba(255,226,200,${0.35 * glow})`;
    x.stroke(XR_BODY);
    x.restore();
    // vessels: translucent tubes with brighter cores (whole-path strokes, no overlap build-up)
    x.save();
    x.globalCompositeOperation = 'lighter';
    XR_VES.forEach(([d, w0, w1]) => {
      const { p } = xrPath(d);
      x.lineWidth = (w0 + w1) / 2;
      x.strokeStyle = `rgba(240,150,95,${0.2 * glow})`;
      x.stroke(p);
      x.lineWidth = (w0 + w1) / 5;
      x.strokeStyle = `rgba(255,220,190,${0.28 * glow})`;
      x.stroke(p);
    });
    // coronary veins: one soft glow pass, then a crisp tapering core drawn opaque
    XR_VEINS.forEach(([d, w]) => {
      const { p } = xrPath(d);
      x.shadowColor = `rgba(255,160,100,${0.8 * glow})`;
      x.shadowBlur = 5;
      x.lineWidth = w * 1.6;
      x.strokeStyle = `rgba(255,170,110,${0.18 * glow})`;
      x.stroke(p);
    });
    x.shadowBlur = 0;
    x.globalCompositeOperation = 'source-over';
    x.globalAlpha = alpha * (0.7 + 0.3 * glow);
    XR_VEINS.forEach(([d, w]) => taper(x, d, w * 0.8, w * 0.18, '#ffd8b8'));
    x.restore();
    x.restore();
  }
  // x-ray state
  let px = null,
    py = null,
    idle = true,
    xr = 0,
    xrT = 0,
    xpx = 0,
    xpy = 0;
  let heartV = 0;
  P.addEventListener('pointermove', (e) => {
    const b = P.getBoundingClientRect();
    px = e.clientX - b.left;
    py = e.clientY - b.top;
    idle = false;
    document.querySelector('.cur').classList.add('xr');
  });
  P.addEventListener('pointerleave', (e) => {
    if (e.pointerType !== 'mouse') return;
    idle = true;
    document.querySelector('.cur').classList.remove('xr');
  });
  let touchT = 0;
  P.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') return;
    const b = P.getBoundingClientRect();
    px = e.clientX - b.left;
    py = e.clientY - b.top;
    idle = false;
    touchT = performance.now();
  });
  const touchEnd = (e) => {
    if (e.pointerType === 'mouse') return;
    setTimeout(() => {
      if (performance.now() - touchT > 1500) idle = true;
    }, 1600);
  };
  P.addEventListener('pointerup', touchEnd);
  P.addEventListener('pointercancel', touchEnd);
  let xrBlank = false;
  function drawXray(dt) {
    if (!ascii) return;
    let tx, ty;
    if (idle && !fine) {
      // phones: every 9s the lens drifts down onto the chest and shows the heartbeat, then lets go
      const c = t % 9,
        on = c > 1.2 && c < 5.2,
        k = Math.min(1, Math.max(0, (c - 1.2) / 2.4)),
        e = 1 - Math.pow(1 - k, 3);
      tx = W * (0.62 + (0.765 - 0.62) * e);
      ty = H * (0.6 + (0.885 - 0.6) * e);
      xrT = on ? Math.min(W, H) * 0.105 : 0;
    } else if (idle) {
      tx = W * (0.52 + Math.cos(t * 0.5) * 0.18);
      ty = H * (0.42 + Math.sin(t * 0.8) * 0.18);
      xrT = 0;
    } else {
      tx = px;
      ty = py;
      xrT = Math.min(W, H) * (fine ? 0.15 : 0.13);
    }
    if (idle && fine) {
      xrT = Math.min(W, H) * 0.09;
    }
    xr += (xrT - xr) * 0.12;
    xpx += (tx - xpx) * 0.18;
    xpy += (ty - xpy) * 0.18;
    if (xr < 2) {
      if (!xrBlank) {
        xx.clearRect(0, 0, W, H);
        xrBlank = true;
      }
      return;
    } // hidden lens: leave the layer alone
    xrBlank = false;
    xx.clearRect(0, 0, W, H);
    xx.save();
    xx.beginPath();
    xx.arc(xpx, xpy, xr, 0, Math.PI * 2);
    xx.clip();
    xx.drawImage(ascii, 0, 0, W, H);
    // heartbeat: a scan of his heart on the left chest, only visible through the lens
    const HX = W * 0.765,
      HY = H * 0.885,
      HS = W * 0.12,
      near = Math.hypot(xpx - HX, xpy - HY) < xr + HS * 0.4;
    heartV += ((near ? 1 : 0) - heartV) * 0.12;
    if (heartV > 0.02) {
      const T = 60 / 72,
        ph = (t % T) / T,
        beat =
          Math.exp(-(((ph - 0.03) / 0.045) ** 2)) + 0.6 * Math.exp(-(((ph - 0.2) / 0.05) ** 2));
      const sq = 1 - Math.min(1, beat) * 0.06;
      const vg = xx.createRadialGradient(
        HX,
        HY - HS * 0.05,
        HS * 0.15,
        HX,
        HY - HS * 0.05,
        HS * 1.05,
      );
      vg.addColorStop(0, `rgba(8,4,2,${0.92 * heartV})`);
      vg.addColorStop(0.7, `rgba(8,4,2,${0.7 * heartV})`);
      vg.addColorStop(1, 'rgba(8,4,2,0)');
      xx.fillStyle = vg;
      xx.fillRect(HX - HS * 1.2, HY - HS * 1.25, HS * 2.4, HS * 2.4);
      drawXrHeart(xx, HX, HY, HS * sq, Math.min(1, beat), heartV);
      // ECG trace across the lens, in time with the beat
      xx.globalAlpha = heartV;
      xx.strokeStyle = '#ffb27a';
      xx.lineWidth = 1.3;
      xx.beginPath();
      const ey = xpy - xr * 0.55,
        x0 = xpx - xr,
        span = xr * 2;
      for (let i = 0; i <= 90; i++) {
        const u = i / 90,
          q = (((u * 1.4 - ph) % 1) + 1) % 1;
        const yv =
          (Math.exp(-(((q - 0.06) / 0.012) ** 2)) * -1 +
            Math.exp(-(((q - 0.08) / 0.012) ** 2)) * 0.35 +
            Math.exp(-(((q - 0.28) / 0.04) ** 2)) * -0.18) *
          xr *
          0.3;
        i ? xx.lineTo(x0 + u * span, ey + yv) : xx.moveTo(x0 + u * span, ey + yv);
      }
      xx.stroke();
      xx.globalAlpha = 1;
      xx.textAlign = 'left';
      xx.textBaseline = 'alphabetic';
    }
    xx.restore();
    xx.strokeStyle = '#e3955a';
    xx.lineWidth = 1.2;
    xx.beginPath();
    xx.arc(xpx, xpy, xr, 0, Math.PI * 2);
    xx.stroke();
    // crosshair ticks
    xx.beginPath();
    [
      [0, -1],
      [0, 1],
      [-1, 0],
      [1, 0],
    ].forEach(([a, b]) => {
      xx.moveTo(xpx + a * (xr - 8), xpy + b * (xr - 8));
      xx.lineTo(xpx + a * (xr + 10), xpy + b * (xr + 10));
    });
    xx.stroke();
    if (xr > 40) {
      xx.font = '500 11px "JetBrains Mono",monospace';
      xx.fillStyle = '#e3955a';
      const lbl =
          heartV > 0.5
            ? 'HEARTBEAT.JS · 72 BPM'
            : 'VIEW SOURCE · x' + Math.round(xpx) + ' y' + Math.round(xpy),
        lw = xx.measureText(lbl).width;
      const pb = P.getBoundingClientRect(),
        vL = Math.max(0, -pb.left) + 10,
        vR = Math.min(W, innerWidth - pb.left) - 10,
        right = xpx + xr + 16 + lw < vR,
        lx = Math.max(vL, Math.min(vR - lw, right ? xpx + xr + 16 : xpx - xr - 24 - lw)),
        ly = Math.max(18, xpy - xr * 0.6 - 10);
      xx.fillStyle = 'rgba(19,11,7,.82)';
      xx.beginPath();
      xx.roundRect(lx - 8, ly - 13, lw + 16, 20, 10);
      xx.fill();
      xx.fillStyle = '#ffb27a';
      xx.fillText(lbl, lx, ly + 1);
    }
  }

  let last = performance.now();
  let heroOn = true;
  if ('IntersectionObserver' in window)
    new IntersectionObserver(
      (es) => {
        heroOn = es[0].isIntersecting;
      },
      { threshold: 0 },
    ).observe(document.getElementById('hero'));
  function frame() {
    const now = performance.now(),
      dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!heroOn) return;
    if (!reduce) {
      t += dt;
      modeT += dt;
    }
    if (modeT > 4.2) {
      modeT = 0;
      mode = (mode + 1) % modes.length;
      if (modes[mode] === 'projects') projI++;
      readout.textContent = modeNames[modes[mode]];
    }
    if (
      modes[mode] === 'projects' &&
      modeT > 0 &&
      Math.floor(modeT / 1.6) !== Math.floor((modeT - dt) / 1.6)
    )
      projI++;
    if (COARSE) {
      odd = !odd;
      if (odd) return;
    } // phones: portrait layers at 30fps, half the work
    drawOrbit();
    drawXray(dt);
  }
  let odd = false;
  function startPortrait() {
    sizeCanvases();
    if (reduce) {
      drawOrbit();
    } else raf(frame);
  }
  if (img.complete) startPortrait();
  else img.addEventListener('load', startPortrait);
  addEventListener('resize', () => {
    sizeCanvases();
    if (reduce) drawOrbit();
  });
  document.fonts &&
    document.fonts.ready.then(() => {
      buildAscii();
    });

  /* ---------- intro ---------- */
  const loader = document.getElementById('loader');
  if (hasG && !reduce) root.classList.add('js-sign');
  if (reduce || !hasG) {
    loader && loader.remove();
  } else {
    const c = { v: 0 },
      out = document.getElementById('count');
    gsap
      .timeline()
      .to(c, {
        v: 18,
        duration: 1.3,
        ease: 'power2.inOut',
        onUpdate: () => (out.textContent = String(Math.round(c.v)).padStart(2, '0')),
      })
      .to(loader, { yPercent: -100, duration: 0.9, ease: 'expo.inOut' }, '+=.2')
      .from('#bp', { opacity: 0, duration: 1.2, ease: 'power2.out' }, '-=.45')
      .from('#portrait', { yPercent: 28, opacity: 0, duration: 1.3, ease: 'expo.out' }, '<.08')
      .from(
        '.hname .l1 .ch',
        { yPercent: 110, duration: 1, ease: 'expo.out', stagger: 0.035 },
        '<.15',
      )
      .from(
        '.hname .l2 .ch',
        { yPercent: 110, duration: 1, ease: 'expo.out', stagger: 0.035 },
        '<.12',
      )
      .from('.hname .pre,.hname .meta', { opacity: 0, y: 12, duration: 0.7, stagger: 0.1 }, '-=.7')
      .from('.hud,.hint', { opacity: 0, y: 10, duration: 0.6, stagger: 0.1 }, '-=.6')
      .from('.hero-row > *', { opacity: 0, y: 20, duration: 0.8, stagger: 0.1 }, '-=.6')
      .add(() => loader.remove());
  }
  if (!hasG) return;

  /* ---------- hero: pin, then write the signature ---------- */
  if (!reduce) {
    const paths = gsap.utils.toArray('#sign path');
    const sigTl = gsap.timeline({
      scrollTrigger: { trigger: '#hero', start: 'top top', end: '+=1300', pin: true, scrub: 0.6 },
    });
    sigTl
      .to('.signcue', { opacity: 0, duration: 0.3 }, 0)
      .to('#bp', { opacity: 0.45, duration: 3, ease: 'none' }, 0)
      .to('#portrait', { scale: 0.94, transformOrigin: '50% 100%', duration: 3, ease: 'none' }, 0)
      .to('.hname', { y: -30, opacity: 0.55, duration: 3, ease: 'none' }, 0)
      .to('.hud-body,.hint', { opacity: 0, duration: 0.4 }, 0);
    paths.forEach((pth, i) =>
      sigTl.to(pth, { strokeDashoffset: 0, duration: 0.55, ease: 'none' }, 0.15 + i * 0.17),
    );
    const end = 0.15 + paths.length * 0.17;
    sigTl
      .to(paths, { fillOpacity: 1, duration: 0.6, ease: 'power1.in' }, end - 0.1)
      .to('#sign .stamp', { opacity: 1, duration: 0.4 }, end + 0.2)
      .to({}, { duration: 0.6 });
    if (fine) {
      addEventListener(
        'pointermove',
        (e) => {
          const mx = e.clientX / innerWidth - 0.5,
            my = e.clientY / innerHeight - 0.5;

          gsap.to('#portrait', { x: mx * 18, duration: 1.2, ease: 'power3.out' });
        },
        { passive: true },
      );
    }
  }

  /* ---------- manifesto ---------- */
  const man = document.getElementById('manifesto');
  (function split(node) {
    [...node.childNodes].forEach((ch) => {
      if (ch.nodeType === 3) {
        const frag = document.createDocumentFragment();
        ch.textContent.split(/(\s+)/).forEach((w) => {
          if (!w) return;
          if (/^\s+$/.test(w)) {
            frag.appendChild(document.createTextNode(w));
            return;
          }
          const s = document.createElement('span');
          s.className = 'w' + (node.classList && node.classList.contains('hl-group') ? ' hl' : '');
          s.textContent = w;
          frag.appendChild(s);
        });
        ch.replaceWith(frag);
      } else if (ch.nodeType === 1) {
        if (ch.tagName === 'EM') ch.classList.add('w');
        else split(ch);
      }
    });
  })(man);
  const words = [...man.querySelectorAll('.w')];
  if (reduce) words.forEach((w) => w.classList.add('on'));
  else
    ScrollTrigger.create({
      trigger: man,
      start: 'top 80%',
      end: 'bottom 45%',
      scrub: true,
      onUpdate: (s) => {
        const k = Math.floor(s.progress * words.length * 1.02);
        words.forEach((w, i) => w.classList.toggle('on', i < k));
      },
    });

  /* ---------- counters ---------- */
  if (!reduce)
    document.querySelectorAll('[data-count]').forEach((el) => {
      const end = +el.dataset.count,
        sm = el.querySelector('small'),
        sh = sm ? sm.outerHTML : '';
      const o = { v: 0 };
      gsap.to(o, {
        v: end,
        duration: 1.6,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 85%' },
        onUpdate: () => (el.innerHTML = Math.round(o.v) + sh),
      });
    });

  /* ---------- marquees ---------- */
  if (!reduce) {
    const m1 = document.getElementById('mq1'),
      m2 = document.getElementById('mq2');
    let x1 = 0,
      x2 = -(m2.scrollWidth / 2),
      vel = 0;
    let skOn = false;
    new IntersectionObserver((es) => {
      skOn = es[0].isIntersecting;
    }).observe(document.getElementById('skills'));
    let lastY = scrollY;
    addEventListener(
      'scroll',
      () => {
        vel = (scrollY - lastY) / 6;
        lastY = scrollY;
      },
      { passive: true },
    );
    gsap.ticker.add(() => {
      if (!skOn) return;
      const sp = 1 + Math.min(Math.abs(vel), 12);
      vel *= 0.92;
      const w1 = m1.scrollWidth / 2,
        w2 = m2.scrollWidth / 2;
      x1 -= sp * 0.6;
      x2 += sp * 0.6;
      if (x1 <= -w1) x1 += w1;
      if (x2 >= 0) x2 -= w2;
      const sk = Math.max(-8, Math.min(8, vel));
      m1.style.transform = `translateX(${x1}px) skewX(${-sk}deg)`;
      m2.style.transform = `translateX(${x2}px) skewX(${sk}deg)`;
    });
  }

  /* ---------- reveals ---------- */
  if (!reduce) {
    gsap.utils
      .toArray('.glance')
      .forEach((el) =>
        gsap.from(el, {
          y: 50,
          duration: 1,
          ease: 'expo.out',
          scrollTrigger: { trigger: el, start: 'top 92%' },
        }),
      );
    gsap.from('.contact h2', {
      yPercent: 30,
      ease: 'none',
      scrollTrigger: { trigger: '.contact', start: 'top bottom', end: 'top 30%', scrub: true },
    });
    {
      const host = document.getElementById('cSign'),
        src = document.querySelector('#sign svg');
      if (host && src) {
        host.appendChild(src.cloneNode(true));
        const cp = host.querySelectorAll('path'),
          tl = gsap.timeline({ paused: true });
        cp.forEach((pth, i) =>
          tl.to(pth, { strokeDashoffset: 0, duration: 0.32, ease: 'power1.inOut' }, i * 0.12),
        );
        tl.to(cp, { fillOpacity: 1, duration: 0.6, ease: 'power1.in' }, cp.length * 0.12 - 0.05);
        ScrollTrigger.create({
          trigger: host,
          start: 'top 95%',
          onEnter: () => tl.play(),
          onLeaveBack: () => tl.reverse(),
        });
      }
    }
  }

  /* ---------- cursor, peek, magnetic ---------- */
  if (fine && !reduce) {
    const cur = document.querySelector('.cur'),
      ring = cur.querySelector('.ring'),
      dot = cur.querySelector('.dot');
    const peek = document.querySelector('.peek'),
      pi = peek.firstElementChild;
    let x = innerWidth / 2,
      y = innerHeight / 2,
      rx = x,
      ry = y,
      qx = x,
      qy = y;
    addEventListener(
      'pointermove',
      (e) => {
        x = e.clientX;
        y = e.clientY;
      },
      { passive: true },
    );
    gsap.ticker.add(() => {
      rx += (x - rx) * 0.18;
      ry += (y - ry) * 0.18;
      qx += (x - qx) * 0.1;
      qy += (y - qy) * 0.1;
      dot.style.transform = `translate(${x}px,${y}px)`;
      ring.style.transform = `translate(${rx}px,${ry}px)`;
      peek.style.left = qx + 'px';
      peek.style.top = qy + 'px';
    });
    document.querySelectorAll('[data-view]').forEach((el) => {
      el.addEventListener('pointerenter', () => cur.classList.add('view'));
      el.addEventListener('pointerleave', () => cur.classList.remove('view'));
    });
    document.querySelectorAll('a,button').forEach((el) => {
      el.addEventListener('pointerenter', () => cur.classList.add('hov'));
      el.addEventListener('pointerleave', () => cur.classList.remove('hov'));
    });
    document.querySelectorAll('[data-peek]').forEach((r) => {
      r.addEventListener('pointerenter', () => {
        const c = r.dataset.peek;
        pi.style.background = r.dataset.img
          ? `center top/cover no-repeat url(${r.dataset.img})`
          : `radial-gradient(90% 120% at 80% 120%,${c},transparent 60%),radial-gradient(60% 80% at 10% -10%,${c}66,transparent 70%),linear-gradient(160deg,#2a1a11,#0d0705)`;
        peek.classList.add('show');
        peek.style.transform = 'translate(-50%,-50%) scale(1) rotate(-4deg)';
      });
      r.addEventListener('pointerleave', () => {
        peek.classList.remove('show');
        peek.style.transform = 'translate(-50%,-50%) scale(.6)';
      });
    });
    document.querySelectorAll('.magnetic').forEach((m) => {
      m.addEventListener('pointermove', (e) => {
        const b = m.getBoundingClientRect();
        gsap.to(m, {
          x: (e.clientX - b.left - b.width / 2) * 0.35,
          y: (e.clientY - b.top - b.height / 2) * 0.35,
          duration: 0.4,
          ease: 'power3.out',
        });
      });
      m.addEventListener('pointerleave', () =>
        gsap.to(m, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1,.4)' }),
      );
    });
  }

  addEventListener('load', () => ScrollTrigger.refresh());
  document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
