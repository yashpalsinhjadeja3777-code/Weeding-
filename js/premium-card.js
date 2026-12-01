/* Premium digital kankotri renderer (canvas). Page size 1080 × 1890 (phone format, like 360 × 630 pt). */
(function () {
  const W = 1080, H = 1890;
  const C = {
    maroon: '#4e0b14', maroon2: '#6e1019', kumkum: '#b3141f', red: '#a3171d',
    cream1: '#fffaf0', cream2: '#f7e9cc', ink: '#5a0c12',
    gold1: '#8a5d12', gold2: '#d9a93c', gold3: '#fff0b8',
  };
  const F = {
    cal: 'Shrikhand', guest: '"Kumar One"', disp: '"Baloo Bhai 2"', text: '"Hind Vadodara"', en: '"Great Vibes"',
  };
  const ART = ['title', 'ganesh', 'couple', 'shield', 'namaste', 'border', 'avsaro', 'dancers', 'bhojan', 'lady', 'groom', 'bride', 'krishna'];
  const imgs = {};

  const load = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
  async function loadAssets(base) {
    await Promise.all(ART.map(async (n) => { imgs[n] = await load(`${base}assets/img/${n}.png`); }));
    if (document.fonts && document.fonts.load) {
      await Promise.all([
        `80px ${F.cal}`, `46px ${F.guest}`, `700 30px ${F.disp}`, `800 30px ${F.disp}`, `500 24px ${F.text}`, `600 24px ${F.text}`, 
      ].map((f) => document.fonts.load(f, 'ચિ. યશપાલસિંહ Yashpalsinh').catch(() => {})));
    }
  }

  /* ---------- helpers ---------- */
  const goldGrad = (ctx, x1, y1, x2, y2) => {
    const g = ctx.createLinearGradient(x1, y1, x2, y2);
    g.addColorStop(0, C.gold1); g.addColorStop(0.3, C.gold2); g.addColorStop(0.5, C.gold3);
    g.addColorStop(0.7, C.gold2); g.addColorStop(1, C.gold1);
    return g;
  };
  const redGrad = (ctx, x1, x2) => {
    const g = ctx.createLinearGradient(x1, 0, x2, 0);
    g.addColorStop(0, '#8e1218'); g.addColorStop(0.45, '#c42830'); g.addColorStop(0.55, '#c42830'); g.addColorStop(1, '#8e1218');
    return g;
  };
  // recolour a red line-art PNG with any fill (gold gradient, colour…)
  const tinted = (img, w, h, fillFn) => {
    const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h);
    const x = c.getContext('2d');
    x.drawImage(img, 0, 0, w, h);
    x.globalCompositeOperation = 'source-in';
    x.fillStyle = fillFn(x, w, h); x.fillRect(0, 0, w, h);
    return c;
  };
  const art = (ctx, name, cx, y, w, fill) => {
    const im = imgs[name], h = w * im.naturalHeight / im.naturalWidth;
    const t = tinted(im, w, h, fill || ((x, ww, hh) => goldGrad(x, 0, 0, ww, hh)));
    ctx.drawImage(t, cx - w / 2, y, w, h);
    return h;
  };
  const fitFont = (ctx, text, family, weight, max, room) => {
    let px = max;
    const set = () => { ctx.font = `${weight ? weight + ' ' : ''}${px}px ${family}`; };
    set();
    while (ctx.measureText(text).width > room && px > 14) { px -= 1; set(); }
    return px;
  };
  const text = (ctx, s, x, y, { family = F.text, weight = '', size = 26, fill = C.ink, room = 860, align = 'center', stroke } = {}) => {
    fitFont(ctx, s, family, weight, size, room);
    ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
    const w = ctx.measureText(s).width;
    ctx.fillStyle = typeof fill === 'function' ? fill(x - w / 2, x + w / 2) : fill;
    ctx.fillText(s, x, y);
    if (stroke) { ctx.lineWidth = stroke.w; ctx.strokeStyle = stroke.c; ctx.strokeText(s, x, y); }
    return w;
  };
  const diamondRule = (ctx, cx, y, half) => {
    ctx.save();
    ctx.strokeStyle = goldGrad(ctx, cx - half, 0, cx + half, 0); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx - half, y); ctx.lineTo(cx - 14, y); ctx.moveTo(cx + 14, y); ctx.lineTo(cx + half, y); ctx.stroke();
    ctx.fillStyle = C.gold2; ctx.beginPath(); ctx.moveTo(cx, y - 8); ctx.lineTo(cx + 8, y); ctx.lineTo(cx, y + 8); ctx.lineTo(cx - 8, y); ctx.closePath(); ctx.fill();
    ctx.restore();
  };

  /* ---------- backgrounds ---------- */
  function latticeBg(ctx, base, line) {
    ctx.fillStyle = base; ctx.fillRect(0, 0, W, H);
    const s = 54;
    ctx.save();
    ctx.strokeStyle = line; ctx.lineWidth = 1.4;
    for (let y = -s; y < H + s; y += s) for (let x = -s; x < W + s; x += s) {
      const ox = ((y / s) % 2) * (s / 2);
      // ogee lattice cell
      ctx.beginPath();
      ctx.moveTo(x + ox, y); ctx.quadraticCurveTo(x + ox + s / 2, y + s / 4, x + ox, y + s / 2);
      ctx.quadraticCurveTo(x + ox - s / 2, y + s * 0.75, x + ox, y + s);
      ctx.stroke();
      ctx.fillStyle = line; ctx.beginPath(); ctx.arc(x + ox + s / 4, y + s / 2, 2.2, 0, 7); ctx.fill();
    }
    ctx.restore();
    const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.2, W / 2, H / 2, H * 0.75);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.35)');
    ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  }

  // cusped Rajasthani arch window (jharokha)
  function archPath(ctx, L, R, top, shoulder, bottom) {
    const cx = (L + R) / 2;
    const bez = (p0, p1, p2, p3, t) => {
      const u = 1 - t;
      return [u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
              u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]];
    };
    const left = [[L, shoulder], [L, shoulder - (shoulder - top) * 0.55], [cx - (cx - L) * 0.35, top + 40], [cx, top]];
    const pts = [];
    const N = 7;
    for (let i = 0; i <= N; i++) pts.push(bez(...left, i / N));
    for (let i = N - 1; i >= 0; i--) { const p = bez(...left, i / N); pts.push([2 * cx - p[0], p[1]]); }
    ctx.beginPath();
    ctx.moveTo(L, bottom); ctx.lineTo(L, shoulder);
    for (let i = 0; i < pts.length - 1; i++) {
      const [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      // push control point outward (away from window centre) => lobed / cusped edge
      const dx = mx - cx, dy = my - (shoulder + 80), d = Math.hypot(dx, dy) || 1;
      const seg = Math.hypot(x2 - x1, y2 - y1);
      ctx.quadraticCurveTo(mx + dx / d * seg * 0.42, my + dy / d * seg * 0.42, x2, y2);
    }
    ctx.lineTo(R, bottom); ctx.closePath();
  }
  function archWindow(ctx, { L = 64, R = W - 64, top = 96, shoulder = 360, bottom = H - 64 } = {}) {
    ctx.save();
    archPath(ctx, L, R, top, shoulder, bottom);
    ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 10;
    const g = ctx.createLinearGradient(0, top, 0, bottom);
    g.addColorStop(0, C.cream1); g.addColorStop(0.55, '#fcf2dc'); g.addColorStop(1, C.cream2);
    ctx.fillStyle = g; ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = goldGrad(ctx, L, 0, R, H); ctx.lineWidth = 16; ctx.stroke();
    ctx.strokeStyle = C.maroon; ctx.lineWidth = 6; ctx.stroke();
    ctx.strokeStyle = goldGrad(ctx, L, 0, R, H); ctx.lineWidth = 2.5; ctx.stroke();
    ctx.restore();
    // inner hairline
    ctx.save();
    archPath(ctx, L + 22, R - 22, top + 30, shoulder + 14, bottom - 22);
    ctx.setLineDash([2, 7]); ctx.strokeStyle = 'rgba(176,32,36,.45)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
    // finial on the apex
    const cx = (L + R) / 2;
    ctx.save(); ctx.fillStyle = goldGrad(ctx, cx - 20, top - 70, cx + 20, top);
    ctx.beginPath(); ctx.moveTo(cx, top - 62); ctx.quadraticCurveTo(cx + 15, top - 30, cx + 6, top - 8); ctx.lineTo(cx - 6, top - 8); ctx.quadraticCurveTo(cx - 15, top - 30, cx, top - 62); ctx.fill();
    ctx.beginPath(); ctx.arc(cx, top - 4, 10, 0, 7); ctx.fill();
    ctx.restore();
  }
  function cornerMandalas(ctx) {
    // soft gold rosettes in the maroon margin
    const ros = (x, y, r) => {
      ctx.save(); ctx.translate(x, y); ctx.strokeStyle = 'rgba(240,200,110,.35)'; ctx.lineWidth = 2;
      for (let k = 0; k < 16; k++) { ctx.rotate(Math.PI / 8); ctx.beginPath(); ctx.ellipse(r * 0.55, 0, r * 0.45, r * 0.16, 0, 0, 7); ctx.stroke(); }
      ctx.beginPath(); ctx.arc(0, 0, r * 0.12, 0, 7); ctx.fillStyle = 'rgba(240,200,110,.5)'; ctx.fill();
      ctx.restore();
    };
    ros(0, 0, 150); ros(W, 0, 150); ros(0, H, 120); ros(W, H, 120);
  }
  function bottomBorder(ctx, y, h) {
    const im = imgs.border, w = h * im.naturalWidth / im.naturalHeight;
    const t = tinted(im, w, h, (x, ww, hh) => goldGrad(x, 0, 0, ww, hh));
    for (let x = 64; x < W - 64; x += w) ctx.drawImage(t, 0, 0, Math.min(w, W - 64 - x), h, x, y, Math.min(w, W - 64 - x), h);
  }

  /* ---------- PAGE 1 · cover ---------- */
  function renderCover(canvas, { guest = '', line2 = '' } = {}) {
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');
    latticeBg(ctx, C.maroon, 'rgba(232,186,96,.16)');
    cornerMandalas(ctx);
    archWindow(ctx);
    const cx = W / 2;

    art(ctx, 'ganesh', cx, 150, 92);
    text(ctx, '॥ વક્રતુંડ મહાકાય સુર્યકોટી સમપ્રભઃ', cx, 300, { size: 27, weight: 500, fill: C.ink, room: 640 });
    text(ctx, 'નિર્વિઘ્નંકુરુમે દેવ સર્વ કાર્યેષુ સર્વદા ॥', cx, 340, { size: 27, weight: 500, fill: C.ink, room: 700 });

    art(ctx, 'title', cx, 372, 520, (x, w, h) => redGrad(x, 0, w));

    // date
    diamondRule(ctx, cx, 690, 330);
    text(ctx, 'બુધવાર · 10 ફેબ્રુઆરી 2027', cx, 742, { family: F.disp, weight: 800, size: 42, fill: C.kumkum });
    diamondRule(ctx, cx, 772, 330);

    // couple names
    text(ctx, 'ચિ. યશપાલસિંહ', cx, 900, { family: F.cal, size: 84, room: 800, fill: (a, b) => redGrad(ctx, a, b) });
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, 972, 42, 0, 7); ctx.fillStyle = goldGrad(ctx, cx - 42, 930, cx + 42, 1014); ctx.fill();
    ctx.restore();
    text(ctx, 'સંગ', cx, 985, { family: F.disp, weight: 800, size: 30, fill: C.maroon });
    text(ctx, 'ચિ. હિરલબા', cx, 1110, { family: F.cal, size: 84, room: 800, fill: (a, b) => redGrad(ctx, a, b) });

    // guest lines (શ્રીમાન)
    const gx1 = 260, gx2 = 900;
    ctx.save();
    ctx.strokeStyle = 'rgba(176,32,36,.7)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(gx1, 1238); ctx.lineTo(gx2, 1238); ctx.moveTo(gx1, 1298); ctx.lineTo(gx2, 1298); ctx.stroke();
    ctx.restore();
    text(ctx, 'શ્રીમાન', gx1 - 12, 1232, { family: F.disp, weight: 700, size: 30, fill: C.kumkum, align: 'right' });
    if (guest) text(ctx, guest, (gx1 + gx2) / 2, 1226, { family: F.guest, size: 46, room: gx2 - gx1 - 20, fill: (a, b) => goldGrad(ctx, a, 0, b, 0), stroke: { w: 1, c: 'rgba(92,58,6,.8)' } });
    if (line2) text(ctx, line2, (gx1 + gx2) / 2, 1288, { family: F.guest, size: 34, room: gx2 - gx1 - 20, fill: (a, b) => goldGrad(ctx, a, 0, b, 0), stroke: { w: 0.8, c: 'rgba(92,58,6,.8)' } });

    // nimantrak
    text(ctx, ':: નિમંત્રક ::', cx, 1372, { family: F.disp, weight: 800, size: 34, fill: C.kumkum });
    const nm = ['શ્રી લખમણજી રૂપસંગજી જાડેજા', 'સ્વ. રઘુવીરસિંહ લખમણજી જાડેજા', 'શ્રી વિક્રમસિંહ લખમણજી જાડેજા', 'શ્રી જશુભા લખમણજી જાડેજા'];
    nm.forEach((s, i) => text(ctx, s, cx, 1418 + i * 40, { family: F.disp, weight: 700, size: 30, fill: C.ink, room: 640 }));
    text(ctx, 'મુ. કાઠી દેવરીયા, તા. ખંભાલીયા, જી. દેવભૂમિ દ્વારકા.', cx, 1590, { size: 23, weight: 600, fill: C.red, room: 760 });
    text(ctx, 'મો. ૯૭૨૩૩ ૨૧૧૧૧ / મો. ૯૬૦૧૫ ૩૫૧૧૧', cx, 1624, { size: 23, weight: 600, fill: C.red, room: 760 });

    // bottom: couple + shields + gold border
    art(ctx, 'couple', cx, 1630, 200, (x, w, h) => redGrad(x, 0, w));
    art(ctx, 'shield', 190, 1700, 120, (x, w, h) => redGrad(x, 0, w));
    art(ctx, 'shield', W - 190, 1700, 120, (x, w, h) => redGrad(x, 0, w));
    bottomBorder(ctx, H - 54, 46);
    return canvas;
  }


  /* ---------- shared bits for inner pages ---------- */
  function frame(canvas, base, line) {
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');
    latticeBg(ctx, base, line);
    cornerMandalas(ctx);
    archWindow(ctx);
    bottomBorder(ctx, H - 54, 46);
    return ctx;
  }
  const head = (ctx, s, y, cx = W / 2, size = 34) => {
    const w = text(ctx, s, cx, y, { family: F.disp, weight: 800, size, fill: C.kumkum, room: 700 });
    ctx.save(); ctx.fillStyle = C.gold2;
    [-1, 1].forEach((d) => { const x = cx + d * (w / 2 + 22), yy = y - size * 0.32; ctx.beginPath(); ctx.moveTo(x, yy - 7); ctx.lineTo(x + 7, yy); ctx.lineTo(x, yy + 7); ctx.lineTo(x - 7, yy); ctx.closePath(); ctx.fill(); });
    ctx.restore();
  };
  const line = (ctx, s, y, o = {}) => text(ctx, s, o.cx || W / 2, y, Object.assign({ size: 26, weight: 500, fill: C.ink, room: 820 }, o));
  const bold = (ctx, s, y, o = {}) => text(ctx, s, o.cx || W / 2, y, Object.assign({ family: F.disp, weight: 700, size: 28, fill: C.ink, room: 820 }, o));
  const wrap = (ctx, s, font, maxW) => {
    ctx.font = font; const words = s.split(' '), out = []; let cur = '';
    words.forEach((w) => { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { out.push(cur); cur = w; } else cur = t; });
    if (cur) out.push(cur); return out;
  };
  const rule = (ctx, y) => diamondRule(ctx, W / 2, y, 300);
  const nameRed = (ctx, s, y, size = 76, room = 600) => text(ctx, s, W / 2, y, { family: F.cal, size, room, fill: (a, b) => redGrad(ctx, a, b) });
  const red = (x, w) => redGrad(x, 0, w);
  const gold = (x, w, h) => goldGrad(x, 0, 0, w, h);

  /* ---------- PAGE 2 · માંગલિક અવસરો (deep green) ---------- */
  function renderFunctions(canvas) {
    const ctx = frame(canvas, '#0d3a2b', 'rgba(232,196,110,.17)');
    line(ctx, '॥ શ્રી ગણેશાય નમઃ ॥', 196, { size: 24, fill: C.red, room: 360 });
    art(ctx, 'avsaro', W / 2, 224, 500, red);
    line(ctx, '॥ રિધ્ધિ સિધ્ધિ સહિત પધારજો ગૌરીનંદન ગણેશ,', 404, { size: 25, weight: 600, fill: C.red, room: 780 });
    line(ctx, 'સહકુટુંબ સહિત પધારજો બ્રહ્મા, વિષ્ણુ, મહેશ ॥', 440, { size: 25, weight: 600, fill: C.red, room: 780 });
    rule(ctx, 474);

    head(ctx, 'રાસોત્સવ', 530);
    line(ctx, 'મહા સુદ-૩, મંગળવાર, તા. ૯-૨-૨૦૨૭,', 574);
    line(ctx, 'સાંજે ૭:૩૦ કલાકે', 610);
    bold(ctx, 'સુપ્રસિધ્ધ કલાકાર', 652, { fill: C.kumkum });
    bold(ctx, 'ઉમાબેન ગઢવી, મિનાબા જાડેજા', 694, { size: 32, weight: 800, fill: C.kumkum });
    line(ctx, 'સાથે રાસની રંગત માણશું...', 734);
    rule(ctx, 770);

    const col = (cx, title, lines, y) => { head(ctx, title, y, cx, 32); lines.forEach((s, i) => line(ctx, s, y + 44 + i * 36, { cx, room: 360 })); };
    col(330, 'મંડપ મુહુર્ત', ['મહા સુદ-૪, બુધવાર', 'તા. ૧૦-૨-૨૦૨૭', 'સવારે ૯:૦૦ કલાકે'], 826);
    col(750, 'સામે ચડવાનું', ['મહા સુદ-૪, બુધવાર', 'તા. ૧૦-૨-૨૦૨૭', 'સાંજે ૭:૩૦ કલાકે'], 826);
    col(W / 2, 'હસ્ત મેળાપ', ['મહા સુદ-૪, બુધવાર', 'તા. ૧૦-૨-૨૦૨૭', 'રાત્રે ૯:૩૦ કલાકે'], 1010);
    rule(ctx, 1150);

    head(ctx, ':: ભોજન સમારંભ ::', 1208);
    art(ctx, 'bhojan', 190, 1150, 110, red); art(ctx, 'bhojan', W - 190, 1150, 110, red);
    line(ctx, 'ચિ. યશપાલસિંહ ના શુભ લગ્ન પ્રસંગે યોજેલ ભોજન સમારંભમાં', 1256);
    line(ctx, 'આપશ્રી સહકુટુંબને પધારવા અમારૂ હાર્દિક આમંત્રણ છે.', 1294);
    bold(ctx, 'તારીખઃ ૧૦-૨-૨૦૨૭ ને બુધવાર', 1338);
    bold(ctx, 'સમય : બપોરે ૧૨:૩૦ કલાકે', 1376);
    bold(ctx, 'સ્થળ : સમાજ વાડી, મુ. કાઠી દેવરીયા, જી. દેવભૂમિ દ્વારકા.', 1414, { size: 26, room: 800 });
    art(ctx, 'dancers', W / 2, 1490, 400, red);
    return canvas;
  }

  /* ---------- PAGE 3 · પત્રિકા (gold) ---------- */
  function renderLetter(canvas, { guest = '' } = {}) {
    const ctx = frame(canvas, '#5c3c0b', 'rgba(255,226,150,.2)');
    art(ctx, 'ganesh', W / 2, 140, 70);
    line(ctx, '॥ જય માતાજી ॥   ॥ જય સ્વામિનારાયણ ॥', 262, { size: 23, fill: C.red, room: 560 });
    line(ctx, '॥ જય સુરાપુરા ડાડા ॥   ॥ જય આશાપુરા માતાજી ॥', 298, { size: 23, fill: C.red, room: 620 });

    // સુજ્ઞ મહાશય શ્રી, ........ (guest name on the dotted line)
    text(ctx, 'સુજ્ઞ મહાશય શ્રી,', 140, 372, { family: F.disp, weight: 800, size: 30, fill: C.kumkum, align: 'left', room: 260 });
    ctx.save(); ctx.setLineDash([3, 7]); ctx.strokeStyle = 'rgba(176,32,36,.7)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(400, 378); ctx.lineTo(940, 378); ctx.stroke(); ctx.restore();
    if (guest) text(ctx, guest, 670, 366, { family: F.guest, size: 40, room: 520, fill: (a, b) => goldGrad(ctx, a, 0, b, 0), stroke: { w: 1, c: 'rgba(92,58,6,.8)' } });

    [
      'એતાન શ્રી ગામ કાઠી દેવરીયા થી લી. શ્રી લખમણજી રૂપસંગજી જાડેજા',
      'ના જય માતાજી વાંચશોજી...',
      'સહર્ષ ખુશાલી સાથ જણાવવાનું કે, અમારા કુળદેવી શ્રી મોમાઈ માતાજી',
      'ની કૃપાથી તથા ઈષ્ટદેવી શ્રી આશાપુરા માતાજી તથા કરદેવી',
      'ગાત્રાળ માતાજી ની અસીમ કૃપાથી',
    ].forEach((s, i) => line(ctx, s, 436 + i * 38));
    bold(ctx, 'શ્રી જશુભા લખમણજી જાડેજા ના સુપુત્ર', 652, { fill: C.kumkum });

    art(ctx, 'groom', 178, 660, 104, red);
    art(ctx, 'bride', W - 178, 664, 104, red);
    nameRed(ctx, 'ચિ. યશપાલસિંહ', 752, 74, 600);
    bold(ctx, 'ના શુભ લગ્ન મુળગામઃ ખરકડી, હાલઃ ભાવનગર નિવાસી', 818, { size: 27, room: 620 });
    bold(ctx, 'શ્રી કનકસિંહ બાપુભા ગોહિલ ના સુપુત્રી', 860, { fill: C.kumkum, room: 620 });
    nameRed(ctx, 'ચિ. હિરલબા', 958, 74, 600);

    line(ctx, 'સાથે વિક્રમ સંવત ૨૦૮૩ ને મહા સુદ-૪ ને, બુધવાર', 1036);
    line(ctx, 'તા. ૧૦-૨-૨૦૨૭ ના દિને નિરધારેલ છે.', 1074);
    rule(ctx, 1110);
    bold(ctx, 'તો આ શુભ પ્રસંગે આપ સૌ સહકુટુંબ સહિત પધારી', 1160, { fill: C.kumkum });
    bold(ctx, 'અમારી શોભામાં અભિવૃધ્ધિ કરશોજી.', 1200, { fill: C.kumkum });
    art(ctx, 'krishna', W / 2, 1290, 400, red);
    art(ctx, 'shield', 190, 1560, 120, red); art(ctx, 'shield', W - 190, 1560, 120, red);
    return canvas;
  }

  /* ---------- PAGE 4 · પરિવાર (rani pink) ---------- */
  const SNEHA = [
    'સ્વ. ગગુભા રૂપસંગજી જાડેજા', 'સ્વ. બાલુભા રૂપસંગજી જાડેજા', 'શ્રી મોબતસિંહ રૂપસંગજી જાડેજા', 'સ્વ. હેમુભા રૂપસંગજી જાડેજા',
    'શ્રી લખમણજી રૂપસંગજી જાડેજા', 'સ્વ. ભીખુભા ડાડાભા જાડેજા', 'શ્રી નીકુભા ડાડાભા જાડેજા', 'શ્રી રાજેન્દ્રસિંહ ગગુભા જાડેજા',
    'શ્રી મનહરસિંહ ગગુભા જાડેજા', 'શ્રી વિજયસિંહ ગગુભા જાડેજા', 'શ્રી મહિપતસિંહ ગગુભા જાડેજા', 'શ્રી ગુલાબસિંહ બાલુભા જાડેજા',
    'શ્રી ઘનશ્યામસિંહ બાલુભા જાડેજા', 'સ્વ. નરેન્દ્રસિંહ બાલુભા જાડેજા', 'શ્રી દશરથસિંહ મોબતસિંહ જાડેજા', 'શ્રી ગણપતસિંહ મોબતસિંહ જાડેજા',
    'શ્રી પ્રવિણસિંહ મોબતસિંહ જાડેજા', 'શ્રી ભરતસિંહ હેમુભા જાડેજા', 'શ્રી ભીખુભા હેમુભા જાડેજા', 'સ્વ. જગદિશસિંહ હેમુભા જાડેજા',
    'સ્વ. રઘુવીરસિંહ લખમણજી જાડેજા', 'શ્રી વિક્રમસિંહ લખમણજી જાડેજા', 'શ્રી જશુભા લખમણજી જાડેજા', 'શ્રી હિતેન્દ્રસિંહ ભીખુભા જાડેજા',
    'શ્રી રાજવિરસિંહ રઘુવીરસિંહ જાડેજા', 'શ્રી અજયસિંહ વિક્રમસિંહ જાડેજા', 'શ્રી જયદિપસિંહ વિક્રમસિંહ જાડેજા', 'શ્રી જયપાલસિંહ જશુભા જાડેજા',
  ];
  function renderFamily(canvas) {
    const ctx = frame(canvas, '#7a1042', 'rgba(255,205,150,.18)');
    line(ctx, '॥ શ્રી આશાપુરા માતાજી ॥', 214, { size: 24, fill: C.red, room: 380 });
    line(ctx, '॥ શ્રી મોમાઈ માતાજી ॥', 250, { size: 24, fill: C.red, room: 420 });

    head(ctx, 'આપના આગમનના અભિલાષી', 330);
    ['શ્રી લખમણજી રૂપસંગજી જાડેજા', 'શ્રી વિક્રમસિંહ લખમણજી જાડેજા', 'શ્રી જશુભા લખમણજી જાડેજા']
      .forEach((s, i) => bold(ctx, s, 376 + i * 38, { size: 27 }));

    head(ctx, 'લી. સ્નેહાધીન', 534);
    const half = Math.ceil(SNEHA.length / 2);
    SNEHA.forEach((s, i) => {
      const left = i < half, x = left ? 138 : 556, y = 584 + (left ? i : i - half) * 35;
      ctx.fillStyle = C.gold2; ctx.beginPath(); ctx.moveTo(x, y - 14); ctx.lineTo(x + 6, y - 8); ctx.lineTo(x, y - 2); ctx.lineTo(x - 6, y - 8); ctx.closePath(); ctx.fill();
      text(ctx, s, x + 16, y, { family: F.disp, weight: 600, size: 23, fill: C.ink, align: 'left', room: 380 });
    });

    const block = (cx, title, rows, y) => {
      head(ctx, title, y, cx, 30);
      rows.forEach((r, i) => {
        const small = r.startsWith('~');
        text(ctx, small ? r.slice(1) : r, cx, y + 44 + i * 35, small
          ? { size: 21, weight: 500, fill: C.red, room: 400 }
          : { family: F.disp, weight: 600, size: 24, fill: C.ink, room: 400 });
      });
    };
    block(320, 'મોસાળ પક્ષ', ['શ્રી બાબુભા ઉદેસંગ ગોહિલ', 'શ્રી વિજયસિંહ બાબુભા ગોહિલ', 'શ્રી વિરાજસિંહ વિજયસિંહ ગોહિલ'], 1110);
    block(760, 'ભાણેજ શ્રી', ['ચુડાસમા શૈલેન્દ્રસિંહ ઉદુભા', 'ચૌહાણ રાજદીપસિંહ કનકસિંહ', 'ચુડાસમા દશરથસિંહ ઉદુભા', 'ચૌહાણ પ્રહલાદસિંહ કનકસિંહ', 'રાણા કુલદિપસિંહ સુરૂભા'], 1110);
    block(320, 'જમાઈ પક્ષ', ['શ્રી ઉદુભા સામતજી ચુડાસમા', 'શ્રી કનકસિંહ નાનજી ચૌહાણ', 'શ્રી સુરૂભા કેશરજી રાણા'], 1370);
    block(760, 'આવકારવા આતુર', ['શ્રી ઘનશ્યામસિંહ સુજુભા જાડેજા', '~પૂર્વ. તાલુકા પ્રમુખ જામ–ખંભાલીયા', 'શ્રી હરેન્દ્રસિંહ તખુભા જાડેજા'], 1370);
    art(ctx, 'namaste', W / 2, 1560, 96, red);
    art(ctx, 'lady', 200, 1590, 120, red);
    ctx.save(); ctx.translate(W, 0); ctx.scale(-1, 1); art(ctx, 'lady', 200, 1590, 120, red); ctx.restore();
    return canvas;
  }

  /* ---------- PAGE 5 · ટહુકો, શુભ સ્થળ, QR (kumkum) ---------- */
  function renderClosing(canvas, { url = '' } = {}) {
    const ctx = frame(canvas, '#861118', 'rgba(255,214,140,.17)');
    head(ctx, 'ટહુકો', 230);
    const tahuko = [
      'રજવાડી સાફામાં રાજા મહારાજા છીએ અમે, તલવારથી ખેલતા યોધ્ધા છીએ, રણભુમીના વીર છીએ અમે,',
      'સિંહ ની ત્રાડમાં જેટલુ વજન ના હોય એટલુ વજન અમારા નામમાં છે,',
      "ગર્વથી કહીએ છીએ કે વિશ્વને કે વિશ્વના ધણી ''રાજપુત'' છીએ અમે, હરખથી કહીએ છીએ કે...",
      'અમારા મામા તથા કાકા અને ભાઈ ના લગ્નમાં જરૂર ને જરૂર આવો હો... ને...',
    ];
    let y = 290;
    const f = `500 27px ${F.text}`;
    tahuko.forEach((p) => wrap(ctx, p, f, 800).forEach((l) => { line(ctx, l, y, { size: 27 }); y += 41; }));
    y += 10;
    wrap(ctx, 'સપનાબા, સ્નેહાબા, પ્રિયાન્શીબા, મહેશ્વરીબા, મીરાબા, યશવીબા, હેતાનશીબા, જીયાનશીબા, ઉર્વશીબા,', `700 28px ${F.disp}`, 800)
      .forEach((l) => { bold(ctx, l, y, { size: 28, fill: C.kumkum }); y += 42; });
    rule(ctx, y + 6);

    const vy = y + 74;
    head(ctx, 'શુભ સ્થળ', vy);
    art(ctx, 'lady', 196, vy - 30, 104, red);
    ctx.save(); ctx.translate(W, 0); ctx.scale(-1, 1); art(ctx, 'lady', 196, vy - 30, 104, red); ctx.restore();
    bold(ctx, 'શ્રી જશુભા લખમણજી જાડેજા', vy + 56, { size: 36, weight: 800, fill: C.kumkum, room: 560 });
    bold(ctx, '(સમાજ વાડી)', vy + 98, { size: 28, fill: C.kumkum });
    line(ctx, 'મુ. કાઠી દેવરીયા, તા. ખંભાલીયા, જી. દેવભૂમિ દ્વારકા.', vy + 140, { size: 25, room: 600 });

    // QR to the website
    const qy = vy + 186, qs = 230;
    if (url && window.QRCodeGen) {
      const q = window.QRCodeGen(url), n = q.getModuleCount(), quiet = 3, cell = qs / (n + quiet * 2), qx = W / 2 - qs / 2;
      ctx.fillStyle = '#fff'; ctx.fillRect(qx, qy, qs, qs);
      ctx.fillStyle = C.maroon;
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) ctx.fillRect(qx + (c + quiet) * cell, qy + (r + quiet) * cell, Math.ceil(cell), Math.ceil(cell));
      ctx.strokeStyle = goldGrad(ctx, qx, qy, qx + qs, qy + qs); ctx.lineWidth = 6; ctx.strokeRect(qx - 6, qy - 6, qs + 12, qs + 12);
      line(ctx, 'વેબસાઇટ માટે સ્કેન કરો', qy + qs + 42, { size: 24, weight: 600, fill: C.red });
    }
    const jy = Math.max(qy + qs + 120, 1560);
    text(ctx, '॥ જય માતાજી ॥', W / 2, jy, { family: F.cal, size: 62, room: 600, fill: (a, b) => redGrad(ctx, a, b) });
    text(ctx, 'ચિ. યશપાલસિંહ સંગ ચિ. હિરલબા', W / 2, jy + 70, { family: F.cal, size: 40, room: 720, fill: (a, b) => goldGrad(ctx, a, 0, b, 0), stroke: { w: 0.8, c: 'rgba(92,58,6,.7)' } });
    bold(ctx, 'બુધવાર · 10 ફેબ્રુઆરી 2027', jy + 124, { size: 30, weight: 800, fill: C.kumkum });
    return canvas;
  }

  function renderAll(opts = {}) {
    const mk = () => document.createElement('canvas');
    return [renderCover(mk(), opts), renderFunctions(mk(), opts), renderLetter(mk(), opts), renderFamily(mk(), opts), renderClosing(mk(), opts)];
  }

  window.PremiumCard = { W, H, loadAssets, renderCover, renderFunctions, renderLetter, renderFamily, renderClosing, renderAll };
})();
