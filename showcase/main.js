(() => {
  const SCREENS = window.SCREENS, FLOWS = window.FLOWS;
  const frame = document.getElementById('app');
  const rail = document.getElementById('rail');
  const notes = document.getElementById('notes');
  const toast = document.getElementById('toast');
  const wrap = document.getElementById('phoneWrap');
  let currentKey = null, ready = false, pending = null;

  /* ---- fit the phone to the viewport height ---- */
  function fit() {
    const W = window.innerWidth, narrow = W <= 980;
    const availH = window.innerHeight - 56 - (narrow ? 70 : 110);
    // width left for the phone: whole viewport on narrow, else minus rail + notes + gaps
    const availW = narrow ? W - 32 : (W <= 1180 ? W - 56 - 40 - 300 : W - 56 - 80 - 300 - 340);
    const s = Math.max(0.45, Math.min(1, availH / 886, availW / 432));
    wrap.style.setProperty('--s', s);
    wrap.style.setProperty('--pw', '432px');
    wrap.style.setProperty('--ph', '886px');
  }
  window.addEventListener('resize', fit); fit();

  /* ---- left rail ---- */
  rail.innerHTML = FLOWS.map(f => `
    <div class="flow">
      <h3>${f.label}</h3><p>${f.blurb}</p>
      ${SCREENS.filter(s => s.flow === f.id).map(s =>
        `<button class="item" data-i="${SCREENS.indexOf(s)}"><span class="n">${s.n}</span>${s.title}</button>`).join('')}
    </div>`).join('');
  rail.addEventListener('click', e => {
    const b = e.target.closest('.item'); if (!b) return;
    go(SCREENS[+b.dataset.i]);
  });

  /* ---- right panel ---- */
  const byKey = k => SCREENS.find(s => s.key === k || s.key === k.replace(/\/index$/, ''));
  function render(s) {
    if (!s) {
      notes.innerHTML = `<div class="card empty"><div class="kicker"><span class="pill">Live</span></div>
        <h1>Use the app, we'll explain it.</h1>
        <p class="what">Tap around inside the phone. Each screen you reach is explained here. Or pick any screen from the list to jump straight to it.</p></div>`;
      return;
    }
    const i = SCREENS.indexOf(s);
    const flow = FLOWS.find(f => f.id === s.flow);
    notes.innerHTML = `<div class="card">
      <div class="kicker"><span class="pill">${flow.label}</span><span>Screen ${s.n} of ${SCREENS.length}</span></div>
      <h1>${s.title}</h1>
      <p class="what">${s.what}</p>
      <h4>How it works</h4><ul>${s.points.map(p => `<li>${p}</li>`).join('')}</ul>
      ${s.tryIt ? `<div class="try"><b>Try it:</b> ${s.tryIt}</div>` : ''}
      <div class="file">${s.file}</div>
      <div class="nav">
        <button id="prev" ${i === 0 ? 'disabled' : ''}>← Previous</button>
        <button id="next" ${i === SCREENS.length - 1 ? 'disabled' : ''}>Next screen →</button>
      </div></div>`;
    document.getElementById('prev')?.addEventListener('click', () => go(SCREENS[i - 1]));
    document.getElementById('next')?.addEventListener('click', () => go(SCREENS[i + 1]));
    rail.querySelectorAll('.item').forEach(el => el.classList.toggle('active', +el.dataset.i === i));
    rail.querySelector('.item.active')?.scrollIntoView({ block: 'nearest' });
  }

  /* ---- talk to the app ---- */
  const send = m => frame.contentWindow.postMessage({ source: 'flowwise-shell', ...m }, '*');
  function go(s) {
    render(s); currentKey = s.key;
    const msg = { type: 'goto', href: s.href };
    ready ? send(msg) : (pending = msg);
  }
  document.getElementById('restart').addEventListener('click', () => {
    ready ? send({ type: 'reset' }) : frame.contentWindow.location.reload();
  });

  let toastT;
  window.addEventListener('message', e => {
    const m = e.data;
    if (!m || m.source !== 'flowwise-app') return;
    if (m.type === 'ready') {
      ready = true;
      if (pending) { send(pending); pending = null; }
    }
    if (m.type === 'route') {
      if (m.key === currentKey) return;
      currentKey = m.key;
      render(byKey(m.key));
    }
    if (m.type === 'notification') {
      toast.innerHTML = `<b>🔔 ${m.title}</b>${m.body || ''}`;
      toast.classList.add('show');
      clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove('show'), 4000);
    }
  });
  const clock = () => { const d = new Date(); document.getElementById('clock').textContent = ((d.getHours() % 12) || 12) + ':' + String(d.getMinutes()).padStart(2, '0'); };
  clock(); setInterval(clock, 30000);
  render(null);
})();
