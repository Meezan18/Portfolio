// Countersign: signature pad and seal
(function () {
  const card = document.getElementById('csCard'),
    c = document.getElementById('csPad');
  if (!card || !c) return;
  const x = c.getContext('2d'),
    seal = document.getElementById('csSeal'),
    clear = document.getElementById('csClear'),
    hello = document.getElementById('csHello');
  document.getElementById('csDate').textContent = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const crest = document.querySelector('.foot-crest svg');
  if (crest) document.getElementById('csSealEl').appendChild(crest.cloneNode(true));
  let W = 0,
    H = 0,
    dpr = 1,
    strokes = [],
    cur = null,
    len = 0;
  function size() {
    const b = c.getBoundingClientRect();
    dpr = Math.min(2, devicePixelRatio || 1);
    W = b.width;
    H = b.height;
    c.width = W * dpr;
    c.height = H * dpr;
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    redraw();
  }
  function seg(p0, p1, p2) {
    // quadratic midpoint smoothing with velocity width
    const m1 = { x: (p0.x + p1.x) / 2, y: (p0.y + p1.y) / 2 },
      m2 = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };
    x.lineWidth = p1.w;
    x.beginPath();
    x.moveTo(m1.x, m1.y);
    x.quadraticCurveTo(p1.x, p1.y, m2.x, m2.y);
    x.stroke();
  }
  function drawStroke(s) {
    if (s.length === 1) {
      x.beginPath();
      x.arc(s[0].x, s[0].y, s[0].w / 2, 0, 7);
      x.fill();
      return;
    }
    for (let i = 0; i < s.length; i++) {
      const a = s[Math.max(0, i - 1)],
        b = s[i],
        d = s[Math.min(s.length - 1, i + 1)];
      seg(a, b, d);
    }
  }
  function redraw() {
    x.clearRect(0, 0, W, H);
    x.strokeStyle = x.fillStyle = '#1d130d';
    x.lineCap = 'round';
    x.lineJoin = 'round';
    strokes.forEach((s) => drawStroke(s.map((p) => ({ x: p.x * W, y: p.y * H, w: p.w }))));
  }
  const pt = (e) => {
    const b = c.getBoundingClientRect();
    return { x: e.clientX - b.left, y: e.clientY - b.top, t: performance.now() };
  };
  c.addEventListener('pointerdown', (e) => {
    if (card.classList.contains('sealed')) return;
    c.setPointerCapture(e.pointerId);
    const p = pt(e);
    p.w = 2.6;
    cur = [p];
    strokes.push(cur.map((q) => ({ x: q.x / W, y: q.y / H, w: q.w })));
    card.classList.add('inked');
  });
  c.addEventListener('pointermove', (e) => {
    if (!cur) return;
    const p = pt(e),
      l = cur[cur.length - 1],
      d = Math.hypot(p.x - l.x, p.y - l.y);
    if (d < 1.2) return;
    const v = d / Math.max(1, p.t - l.t);
    p.w = Math.max(1.1, Math.min(4.2, l.w * 0.6 + (4.4 - v * 1.6) * 0.4));
    len += d;
    cur.push(p);
    strokes[strokes.length - 1] = cur.map((q) => ({ x: q.x / W, y: q.y / H, w: q.w }));
    x.strokeStyle = '#1d130d';
    x.lineCap = 'round';
    const n = cur.length;
    seg(cur[Math.max(0, n - 3)], cur[n - 2], cur[n - 1]);
    seal.disabled = len < 60;
  });
  const end = () => {
    cur = null;
  };
  c.addEventListener('pointerup', end);
  c.addEventListener('pointercancel', end);
  clear.addEventListener('click', () => {
    strokes = [];
    len = 0;
    seal.disabled = true;
    card.classList.remove('inked');
    redraw();
  });
  seal.addEventListener('click', () => {
    if (seal.disabled) return;
    card.classList.add('sealed', 'thud');
    setTimeout(() => card.classList.remove('thud'), 900);
    if (navigator.vibrate)
      try {
        navigator.vibrate([0, 330, 18]);
      } catch (_) {}
    setTimeout(() => {
      hello.hidden = false;
    }, 700);
  });
  const cpy = document.getElementById('csCopy'),
    note = document.getElementById('csNote');
  cpy.addEventListener('click', () => {
    const addr = 'meezan.codes@gmail.com';
    const ok = () => {
      note.textContent = 'Copied. Paste it into your mail app.';
      setTimeout(() => (note.textContent = ''), 3200);
    };
    const fail = () => {
      note.textContent = 'Email: ' + addr;
    };
    try {
      navigator.clipboard.writeText(addr).then(ok, fail);
    } catch (_) {
      fail();
    }
  });
  addEventListener('resize', size);
  size();
})();
