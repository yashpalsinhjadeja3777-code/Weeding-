/* Wedding invitation · ચિ. યશપાલસિંહ સંગ ચિ. હિરલબા */
{
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Settings (edit here if needed) ---------- */
  const CONFIG = {
    // Countdown target: હસ્ત મેળાપ, બુધવાર તા. ૧૦-૨-૨૦૨૭, રાત્રે ૯:૩૦ (India time)
    countdownTo: '2027-02-10T21:30:00+05:30',
    // Google Maps search for the venue text printed on the card
    mapQuery: 'સમાજ વાડી, કાઠી દેવરીયા, ખંભાલીયા, દેવભૂમિ દ્વારકા, Gujarat',
    // Music: optional opening clip, then the background loop. Replace music.mp3 to change the song.
    music: { open: '', loop: 'assets/music/music.mp3', loopAfter: 0, loopLength: 63.36, volume: 0.7 },
    shareText:
      '॥ મંગલ પરિણય ॥\n' +
      'ચિ. યશપાલસિંહ સંગ ચિ. હિરલબા\n' +
      'બુધવાર, તા. ૧૦-૨-૨૦૨૭\n' +
      'શુભ સ્થળ: સમાજ વાડી, મુ. કાઠી દેવરીયા, તા. ખંભાલીયા, જી. દેવભૂમિ દ્વારકા\n\n' +
      'આમંત્રણ જુઓ 👉 ',
  };

  let params;
  try { params = new URLSearchParams(location.search); } catch (e) { params = new URLSearchParams(''); }

  /* ---------- Personal guest name: index.html?to=Name ---------- */
  const guest = (params.get('to') || '').trim().slice(0, 60);
  if (guest) { $('#guest1').textContent = guest; $('#guest2').textContent = guest; }

  /* ---------- Fit calligraphy names inside their SVG width ---------- */
  const fitAll = () => $$('text.fit').forEach((t) => {
    const max = +t.dataset.max || 40, room = +t.dataset.room || 340;
    t.style.fontSize = max + 'px';
    let len = 0; try { len = t.getComputedTextLength(); } catch (e) {}
    if (len > room) t.style.fontSize = Math.max(14, Math.floor(max * room / len)) + 'px';
  });
  fitAll();
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(fitAll);
  if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('40px Shrikhand'), document.fonts.load('30px "Kumar One"')]).then(fitAll).catch(() => {});

  /* ---------- Links: maps + WhatsApp ---------- */
  const q = encodeURIComponent(CONFIG.mapQuery);
  $('#mapBtn').href = 'https://www.google.com/maps/search/?api=1&query=' + q;
  $('#dirBtn').href = 'https://www.google.com/maps/dir/?api=1&destination=' + q;
  const siteUrl = location.protocol.startsWith('http') ? location.origin + location.pathname.replace(/index\.html$/, '') : '';
  const wa = 'https://wa.me/?text=' + encodeURIComponent(CONFIG.shareText + siteUrl);
  $('#waBtn').href = wa; $('#waFab').href = wa;

  const toast = (msg) => { const t = $('#toast'); t.textContent = msg; clearTimeout(toast.t); toast.t = setTimeout(() => (t.textContent = ''), 2600); };
  $('#copyBtn').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(siteUrl || location.href); toast('લિંક કોપી થઈ ગઈ'); }
    catch (e) { toast(siteUrl || location.href); }
  });

  /* ---------- Music: shehnai + dhol opening, then soft background loop (Web Audio) ---------- */
  const mBtn = $('#musicBtn');
  const M = { ctx: null, gain: null, on: false, ready: false };
  const fetchBuf = (u) => !u ? Promise.resolve(null) : fetch(u).then((r) => (r.ok ? r.arrayBuffer() : null)).catch(() => null);
  const raw = Promise.all([fetchBuf(CONFIG.music.open), fetchBuf(CONFIG.music.loop)]);
  const fade = (to, secs) => {
    if (!M.gain) return;
    const g = M.gain.gain, now = M.ctx.currentTime;
    g.cancelScheduledValues(now); g.setValueAtTime(Math.max(g.value, 0.0001), now);
    g.exponentialRampToValueAtTime(Math.max(to, 0.0001), now + secs);
  };
  const startMusic = () => {                 // must be called inside the tap
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try { M.ctx = new AC(); } catch (e) { return; }
    const ctx = M.ctx;
    if (ctx.resume) ctx.resume().catch(() => {});
    try { const b = ctx.createBuffer(1, 1, 22050), s = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination); s.start(0); } catch (e) {}
    M.gain = ctx.createGain(); M.gain.gain.value = 0.0001; M.gain.connect(ctx.destination);
    const decode = (ab) => (ab ? new Promise((res) => ctx.decodeAudioData(ab.slice(0), res, () => res(null))) : Promise.resolve(null));
    raw.then(([o, l]) => Promise.all([decode(o), decode(l)])).then(([ob, lb]) => {
      if (!ob && !lb) return;
      const t0 = ctx.currentTime + 0.05;
      if (ob) { const so = ctx.createBufferSource(); so.buffer = ob; so.connect(M.gain); so.start(t0); }
      if (lb) {
        const lg = ctx.createGain(); lg.gain.value = 0.8; lg.connect(M.gain);
        const sl = ctx.createBufferSource(); sl.buffer = lb; sl.loop = true;
        sl.loopStart = 0; sl.loopEnd = Math.min(lb.duration, CONFIG.music.loopLength);
        sl.connect(lg); sl.start(ob ? t0 + CONFIG.music.loopAfter : t0);
      }
      M.ready = true; M.on = true; mBtn.hidden = false; mBtn.classList.remove('muted');
      M.gain.gain.setValueAtTime(0.0001, t0); M.gain.gain.exponentialRampToValueAtTime(CONFIG.music.volume, t0 + 0.5);
    });
  };
  mBtn.classList.add('muted');
  mBtn.addEventListener('click', () => {
    if (!M.ready) return;
    if (M.on) { M.on = false; fade(0.0001, 0.6); mBtn.classList.add('muted'); setTimeout(() => !M.on && M.ctx.suspend && M.ctx.suspend(), 700); }
    else { M.on = true; (M.ctx.resume ? M.ctx.resume() : Promise.resolve()).then(() => fade(CONFIG.music.volume, 0.8)); mBtn.classList.remove('muted'); }
  });
  document.addEventListener('visibilitychange', () => {
    if (!M.ctx || !M.ready) return;
    if (document.hidden) M.ctx.suspend && M.ctx.suspend();
    else if (M.on) M.ctx.resume && M.ctx.resume();
  });

  /* ---------- Falling petals (canvas, lightweight) ---------- */
  const cv = $('#petals'), ctx = cv.getContext('2d');
  const COLORS = ['#e8862a', '#f2a93b', '#d9452f', '#b02024', '#f6c453', '#e45b6b', '#c2185b'];
  let W = 0, H = 0, dpr = 1, petals = [], running = false, last = 0;
  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  const mk = (burst) => ({
    x: burst ? W / 2 + (Math.random() - 0.5) * 120 : Math.random() * W,
    y: burst ? H * 0.42 : -20 - Math.random() * H,
    r: 5 + Math.random() * 7,
    vx: burst ? (Math.random() - 0.5) * 7 : (Math.random() - 0.5) * 0.6,
    vy: burst ? -3 - Math.random() * 5 : 0.6 + Math.random() * 1.1,
    a: Math.random() * 6.28, va: (Math.random() - 0.5) * 0.06,
    sw: Math.random() * 6.28, c: COLORS[(Math.random() * COLORS.length) | 0],
    burst,
  });
  const drawPetal = (p) => {
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a);
    ctx.scale(1, 0.55 + 0.45 * Math.abs(Math.sin(p.sw)));
    ctx.fillStyle = p.c; ctx.globalAlpha = 0.85;
    ctx.beginPath(); ctx.moveTo(0, -p.r);
    ctx.bezierCurveTo(p.r, -p.r * 0.6, p.r * 0.8, p.r * 0.7, 0, p.r);
    ctx.bezierCurveTo(-p.r * 0.8, p.r * 0.7, -p.r, -p.r * 0.6, 0, -p.r);
    ctx.fill(); ctx.restore();
  };
  const tick = (t) => {
    if (!running) return;
    const dt = Math.min(2.5, (t - last) / 16.7 || 1); last = t;
    ctx.clearRect(0, 0, W, H);
    for (let i = petals.length - 1; i >= 0; i--) {
      const p = petals[i];
      p.sw += 0.03 * dt; p.a += p.va * dt;
      if (p.burst) { p.vy += 0.12 * dt; p.vx *= 0.985; if (p.vy > 1.6) p.burst = false; }
      p.x += (p.vx + Math.sin(p.sw) * 0.5) * dt; p.y += p.vy * dt;
      if (p.y > H + 20 || p.x < -40 || p.x > W + 40) {
        if (p.once) { petals.splice(i, 1); continue; }
        Object.assign(p, mk(false), { y: -20 });
      }
      drawPetal(p);
    }
    requestAnimationFrame(tick);
  };
  const startPetals = () => {
    if (reduce || running) return;
    resize(); running = true; last = performance.now();
    requestAnimationFrame(tick);
  };
  addEventListener('resize', () => running && resize());
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) running = false; else if (petals.length && !reduce) startPetals();
  });
  resize();
  for (let i = 0; i < (innerWidth < 600 ? 12 : 22); i++) petals.push(mk(false));
  startPetals();

  /* ---------- Envelope opening sequence ---------- */
  const scene = $('#scene');
  let opened = false;
  const open = () => {
    if (opened) return; opened = true;
    startMusic();                                // inside the tap, so phones allow sound
    scene.classList.add('open');
    setTimeout(() => { for (let i = 0; i < (innerWidth < 600 ? 40 : 70); i++) { const p = mk(true); p.once = true; petals.push(p); } }, reduce ? 0 : 750);
    setTimeout(() => {
      scene.classList.add('gone');
      document.body.classList.remove('locked');
      document.body.classList.add('revealed');
      petals.forEach((p, i) => { if (!p.burst && i % 2) p.once = true; });   // thin out ambient petals while reading
      scrollTo(0, 0);
    }, reduce ? 150 : 2000);
    setTimeout(() => scene.remove(), reduce ? 600 : 3100);
  };
  $('#envelope').addEventListener('click', open);
  $('#openBtn').addEventListener('click', open);
  $('#envelope').addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  // write the guest's name on the envelope once fonts are ready
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => setTimeout(() => scene.classList.add('write'), 350));

  /* ---------- Scroll reveal ---------- */
  const io = new IntersectionObserver((ents) => {
    ents.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  $$('.rv').forEach((el) => io.observe(el));

  /* ---------- Cinematic parallax ---------- */
  const layers = $$('[data-depth]');
  if (!reduce && layers.length) {
    let queued = false;
    const apply = () => {
      queued = false;
      const vh = innerHeight;
      for (const el of layers) {
        const host = el.closest('section') || el;
        const r = host.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) continue;
        const off = (r.top + r.height / 2 - vh / 2) * parseFloat(el.dataset.depth);
        el.style.translate = `0 ${off.toFixed(1)}px`;
      }
    };
    const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(apply); } };
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    apply();
  }

  /* ---------- Today's function (live on the wedding days) ---------- */
  const IST = 5.5 * 36e5;
  const nowMs = () => { const t = params.get('now'); const d = t ? Date.parse(t) : NaN; return isNaN(d) ? Date.now() : d; };
  const dayIST = (ms) => Math.floor((ms + IST) / 864e5);
  const evs = $$('.ev[data-start]').map((el) => ({ el, t: Date.parse(el.dataset.start), name: el.dataset.name, when: el.dataset.when }));
  const bar = $('#nowBar');
  const updateNow = () => {
    const n = nowMs();
    evs.forEach((e) => { e.el.classList.remove('is-now', 'is-next'); const b = e.el.querySelector('.ev-badge'); if (b) b.remove(); });
    const lastEnd = (dayIST(evs[evs.length - 1].t) + 1) * 864e5 - IST;     // midnight after the last function
    if (n >= lastEnd) { bar.hidden = true; return; }
    let cur = null, next = null;
    evs.forEach((e, i) => {
      const nx = evs[i + 1];
      if (n >= e.t && (!nx || n < nx.t) && dayIST(n) === dayIST(e.t)) cur = e;
      if (!next && e.t > n) next = e;
    });
    const badge = (e, txt) => { const s = document.createElement('span'); s.className = 'ev-badge'; s.textContent = txt; e.el.querySelector('.ev-body').appendChild(s); };
    let html = '';
    if (cur) { cur.el.classList.add('is-now'); badge(cur, 'હાલ ચાલુ છે'); html += `<span class="live"></span>હાલ ચાલુ છે: <b>${cur.name}</b>`; }
    if (next) { next.el.classList.add('is-next'); badge(next, 'હવે પછી'); html += `${cur ? '<br>' : ''}${cur ? 'હવે પછી' : 'આગામી પ્રસંગ'}: <b>${next.name}</b> · ${next.when}`; }
    bar.innerHTML = html; bar.hidden = !html;
  };
  updateNow(); setInterval(updateNow, 30000);

  /* ---------- Countdown ---------- */
  const target = new Date(CONFIG.countdownTo).getTime();
  const pad = (n) => String(n).padStart(2, '0');
  const cd = $('#cd');
  const tickCd = () => {
    let d = target - nowMs();
    if (d <= 0) { cd.classList.add('done'); cd.textContent = 'બુધવાર, તા. ૧૦-૨-૨૦૨૭'; clearInterval(tickCd.i); return; }
    const days = Math.floor(d / 864e5); d -= days * 864e5;
    const h = Math.floor(d / 36e5); d -= h * 36e5;
    const m = Math.floor(d / 6e4); d -= m * 6e4;
    $('#cdD').textContent = days; $('#cdH').textContent = pad(h);
    $('#cdM').textContent = pad(m); $('#cdS').textContent = pad(Math.floor(d / 1000));
  };
  tickCd(); tickCd.i = setInterval(tickCd, 1000);

  /* ---------- Card gallery (prev / next / arrow keys) ---------- */
  const track = $('#gTrack');
  const step = (dir) => {
    const items = [...track.children];
    const mid = track.scrollLeft + track.clientWidth / 2;
    let idx = items.findIndex((a) => a.offsetLeft + a.offsetWidth / 2 >= mid - 5);
    idx = Math.max(0, Math.min(items.length - 1, idx + dir));
    track.scrollTo({ left: items[idx].offsetLeft - (track.clientWidth - items[idx].offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' });
  };
  $('#gPrev').addEventListener('click', () => step(-1));
  $('#gNext').addEventListener('click', () => step(1));
  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
  });
}
