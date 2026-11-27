// Origin: age as release versions, uptime, base converter
(function () {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const BORN = new Date('2005-02-18T00:00:00+05:30');
  const $ = (id) => document.getElementById(id);
  const now = () => new Date();
  function ageAt(d) {
    let a = d.getFullYear() - 2005;
    if (d < new Date(d.getFullYear(), 1, 18)) a--;
    return a;
  }
  const curAge = Math.max(0, ageAt(now()));
  const nextBD = (() => {
    const d = now();
    let b = new Date(`${d.getFullYear()}-02-18T00:00:00+05:30`);
    if (b <= d) b = new Date(`${d.getFullYear() + 1}-02-18T00:00:00+05:30`);
    return b;
  })();
  const isToday = () => {
    const d = now();
    return d.getMonth() === 1 && d.getDate() === 18;
  };
  $('curVer').textContent = `v${curAge}.0`;
  $('nextSub').textContent = `v${curAge + 1}.0 ships 18 Feb ${nextBD.getFullYear()}`;
  if (isToday()) {
    $('nextRel').textContent = 'Today';
    $('nextSub').textContent = `v${curAge}.0 released today. Happy release day.`;
  }
  const pad = (n) => String(n).padStart(2, '0');
  const fmt = (ms) => {
    const d = Math.floor(ms / 864e5),
      r = ms % 864e5;
    return `${d.toLocaleString('en-IN')}d ${pad(Math.floor(r / 36e5))}:${pad(Math.floor((r % 36e5) / 6e4))}:${pad(Math.floor((r % 6e4) / 1e3))}`;
  };
  function tick() {
    const n = now();
    $('uptime').textContent = fmt(n - BORN);
    if (!isToday()) $('nextRel').textContent = fmt(nextBD - n);
  }
  tick();
  setInterval(tick, 1000);

  /* the number 18, in every base */
  const bases = [
    ['18', 'Decimal'],
    ['0x12', 'Hexadecimal'],
    ['10010', 'Binary'],
    ['0o22', 'Octal'],
    ['XVIII', 'Roman'],
    ['18.02', 'Birthday'],
  ];
  let bi = 0;
  const ev = $('eVal'),
    eb = $('eBase');
  function scrambleTo(txt) {
    if (reduce) {
      ev.textContent = txt;
      return;
    }
    const chars = '0123456789ABCDEFX',
      len = Math.max(txt.length, ev.textContent.length);
    let f = 0;
    (function step() {
      f++;
      const k = f / 14;
      ev.textContent = Array.from({ length: len }, (_, i) =>
        i < Math.floor(k * len) ? txt[i] || '' : chars[Math.floor(Math.random() * chars.length)],
      ).join('');
      if (f < 14) requestAnimationFrame(step);
      else ev.textContent = txt;
    })();
  }
  $('eighteen').addEventListener('click', () => {
    bi = (bi + 1) % bases.length;
    scrambleTo(bases[bi][0]);
    eb.textContent = bases[bi][1];
  });

  /* version scrubber */
  const notes = (v) => {
    if (v === 0)
      return [
        'Initial release',
        'Shipped Friday, 18 February 2005. YouTube had been founded four days earlier. Good week for the internet.',
      ];
    if (v === curAge)
      return [
        'Current stable',
        'Shipping client websites at Global Tech Professionals. Presented MissionGuard at IEEE CEEE 2026 and built Parallax, an AI pit wall for F1.',
      ];
    if (v <= 2)
      return [
        'Early access',
        'Core runtime online: walking, talking, and asking "why" on an infinite loop.',
      ];
    if (v <= 5)
      return ['Alpha', 'Curiosity dependency installed. Takes things apart to see how they work.'];
    if (v <= 9)
      return [
        'Beta',
        'School module loaded. Discovered that drawing and puzzles are the same thing.',
      ];
    if (v <= 12)
      return [
        'Feature update',
        'First real computer time. Learned that every screen was designed by someone.',
      ];
    if (v <= 14)
      return ['Feature update', 'Started changing how things look, then wondering how they work.'];
    if (v <= 16)
      return [
        'Release candidate',
        'Wrote the first lines of HTML and CSS. Opened Figma and never closed it again.',
      ];
    if (v === 17)
      return [
        'Major update',
        'Enrolled in a five-year integrated M.Tech in Computer Science at Erode Sengunthar Engineering College.',
      ];
    if (v === 18) return ['Major release', 'Full permissions granted. Started shipping for real.'];
    if (v === 19)
      return [
        'First internship',
        'Web developer intern at SplendensLab: rebuilt the landing pages of well-known sites to learn how they work.',
      ];
    return [
      'Performance update',
      'Deeper into Python, data and full-stack builds. Shipping got faster.',
    ];
  };
  const range = $('vRange'),
    ticks = $('vTicks');
  range.max = curAge;
  range.value = curAge;
  for (let v = 0; v <= curAge; v++) {
    const pct = (v / curAge) * 100,
      key = v % 5 === 0 || v === 18 || v === curAge;
    const i = document.createElement('i');
    i.style.left = pct + '%';
    i.dataset.v = v;
    if (key) i.className = 'big';
    ticks.appendChild(i);
    if (key && !(v === 20 && curAge === 21)) {
      const sp = document.createElement('span');
      sp.style.left = pct + '%';
      sp.textContent =
        v === 0 ? '2005' : v === 18 ? 'v18' : v === curAge ? 'Now' : String(2005 + v);
      if (v === 18 || v === 0 || v === curAge) sp.className = 'key';
      ticks.appendChild(sp);
    }
  }
  function show(v) {
    v = +v;
    const [tag, txt] = notes(v);
    $('vNum').textContent = `v${v}.0`;
    $('vYear').textContent =
      v === 0 ? '18 Feb 2005' : `Feb ${2005 + v}${v === curAge ? ' · current' : ''}`;
    $('vTag').textContent = tag;
    $('vNotes').textContent = txt;
    range.style.setProperty('--p', (v / curAge) * 100 + '%');
    ticks.querySelectorAll('i').forEach((t) => t.classList.toggle('on', +t.dataset.v <= v));
  }
  range.addEventListener('input', () => show(range.value));
  show(curAge);
  // play through every version once when the scrubber comes into view
  if (!reduce && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (es) => {
        if (!es[0].isIntersecting) return;
        io.disconnect();
        let v = 0;
        range.value = 0;
        show(0);
        const id = setInterval(() => {
          v++;
          range.value = v;
          show(v);
          if (v >= curAge) clearInterval(id);
        }, 110);
      },
      { threshold: 0.45 },
    );
    io.observe(document.querySelector('.scrub'));
  }
})();
