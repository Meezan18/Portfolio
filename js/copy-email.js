// Copy email button
(function () {
  const out = document.getElementById('copied'),
    mail = document.getElementById('mail');
  {
    const cl = document.getElementById('cClock'),
      ap = document.getElementById('cAmpm'),
      st = document.getElementById('cState');
    const tick = () => {
      const d = new Date();
      const f = new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      }).formatToParts(d);
      const g = (k) => (f.find((p) => p.type === k) || {}).value || '';
      cl.textContent = g('hour') + ':' + g('minute');
      ap.textContent = g('dayPeriod').toUpperCase();
      const h = +new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        hour12: false,
      }).format(d);
      st.textContent =
        h >= 9 && h < 19 ? 'At work' : h >= 7 && h < 23 ? 'Building' : 'Probably asleep';
    };
    if (cl) {
      tick();
      setInterval(tick, 20000);
    }
  }
  document.getElementById('copy').addEventListener('click', () => {
    const fb = () => {
      const r = document.createRange();
      r.selectNodeContents(mail);
      const s = getSelection();
      s.removeAllRanges();
      s.addRange(r);
      out.textContent = 'Selected. Press Ctrl+C to copy';
    };
    try {
      navigator.clipboard.writeText(mail.textContent).then(() => {
        out.textContent = 'Copied to clipboard';
        setTimeout(() => (out.textContent = ''), 2200);
      }, fb);
    } catch (e) {
      fb();
    }
  });
})();
