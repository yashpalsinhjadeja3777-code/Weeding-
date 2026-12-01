/* Private guest page: personal links + personalised kankotri PDF (no external libraries) */
{
  const $ = (s) => document.querySelector(s);

  /* ---- PDF settings: 5 premium pages drawn by js/premium-card.js ---- */
  const CARD = { pageWidthPt: 360, jpegQuality: 0.86 };
  const SHARE_LINES = (name, link) =>
    '॥ મંગલ પરિણય ॥\n' +
    `શ્રીમાન ${name},\n` +
    'ચિ. યશપાલસિંહ સંગ ચિ. હિરલબા\n' +
    'બુધવાર, તા. ૧૦-૨-૨૦૨૭\n' +
    'તો આ શુભ પ્રસંગે આપ સૌ સહકુટુંબ સહિત પધારી અમારી શોભામાં અભિવૃધ્ધિ કરશોજી.\n\n' +
    `આમંત્રણ જુઓ 👉 ${link}`;

  const base = (() => { try { return new URL('./', location.href).href; } catch (e) { return ''; } })();
  const linkFor = (name) => base + '?to=' + encodeURIComponent(name);
  const waFor = (name) => 'https://wa.me/?text=' + encodeURIComponent(SHARE_LINES(name, linkFor(name)));

  const toast = (msg) => { const t = $('#toast'); t.textContent = msg; clearTimeout(toast.t); toast.t = setTimeout(() => (t.textContent = ''), 3500); };
  const copy = async (text, okMsg) => {
    try { await navigator.clipboard.writeText(text); toast(okMsg); }
    catch (e) { toast('કોપી ન થયું – લિંક નીચે છે'); }
  };

  /* ---------------- premium pages (art + fonts) ---------------- */
  const ready = window.PremiumCard ? window.PremiumCard.loadAssets('') : Promise.reject(new Error('renderer missing'));
  const opts = (name, line2) => ({ guest: name, line2, url: base || location.href });

  /* ---------------- live preview of the cover ---------------- */
  const pv = $('#preview');
  let pvTimer;
  const drawPreview = () => {
    clearTimeout(pvTimer);
    pvTimer = setTimeout(() => {
      ready.then(() => window.PremiumCard.renderCover(pv, opts($('#gName').value.trim(), $('#gLine2').value.trim()))).catch(() => {});
    }, 120);
  };

  /* ---------------- tiny PDF writer: one full-page JPEG per page ---------------- */
  const jpegInfo = (b) => {
    let i = 2;
    while (i < b.length) {
      if (b[i] !== 0xFF) { i++; continue; }
      const m = b[i + 1], len = (b[i + 2] << 8) | b[i + 3];
      if (m >= 0xC0 && m <= 0xCF && m !== 0xC4 && m !== 0xC8 && m !== 0xCC) {
        return { h: (b[i + 5] << 8) | b[i + 6], w: (b[i + 7] << 8) | b[i + 8], comps: b[i + 9] };
      }
      i += 2 + len;
    }
    throw new Error('bad jpeg');
  };
  const buildPDF = (jpegs) => {
    const enc = new TextEncoder(), parts = [], offs = [];
    let pos = 0;
    const put = (x) => { const u = typeof x === 'string' ? enc.encode(x) : x; parts.push(u); pos += u.length; };
    const obj = (n, body) => { offs[n] = pos; put(`${n} 0 obj\n`); body(); put('\nendobj\n'); };
    put('%PDF-1.4\n'); put(new Uint8Array([0x25, 0xE2, 0xE3, 0xCF, 0xD3, 0x0A]));
    const W = CARD.pageWidthPt, kids = jpegs.map((_, i) => `${3 + i * 3} 0 R`).join(' ');
    obj(1, () => put('<< /Type /Catalog /Pages 2 0 R >>'));
    obj(2, () => put(`<< /Type /Pages /Kids [${kids}] /Count ${jpegs.length} >>`));
    jpegs.forEach((b, i) => {
      const { w, h, comps } = jpegInfo(b), H = +(W * h / w).toFixed(3), p = 3 + i * 3;
      const cs = comps === 1 ? '/DeviceGray' : comps === 4 ? '/DeviceCMYK' : '/DeviceRGB';
      const content = `q ${W} 0 0 ${H} 0 0 cm /Im0 Do Q`;
      obj(p, () => put(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Im0 ${p + 2} 0 R >> >> /Contents ${p + 1} 0 R >>`));
      obj(p + 1, () => { put(`<< /Length ${content.length} >>\nstream\n`); put(content); put('\nendstream'); });
      obj(p + 2, () => {
        put(`<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace ${cs} /BitsPerComponent 8 /Filter /DCTDecode /Length ${b.length} >>\nstream\n`);
        put(b); put('\nendstream');
      });
    });
    const n = 3 + jpegs.length * 3, xref = pos;
    let x = `xref\n0 ${n}\n0000000000 65535 f \n`;
    for (let k = 1; k < n; k++) x += String(offs[k]).padStart(10, '0') + ' 00000 n \n';
    put(x); put(`trailer\n<< /Size ${n} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
    return new Blob(parts, { type: 'application/pdf' });
  };
  const toJpeg = (cv) => new Promise((res) => cv.toBlob(res, 'image/jpeg', CARD.jpegQuality))
    .then((bl) => bl.arrayBuffer()).then((ab) => new Uint8Array(ab));
  const makePDF = async (name, line2) => {
    await ready;
    const pages = window.PremiumCard.renderAll(opts(name, line2));
    const jpegs = [];
    for (const cv of pages) jpegs.push(await toJpeg(cv));
    return buildPDF(jpegs);
  };
  window.makeKankotriPDF = makePDF;   // used by tests

  const sharePDF = async (name, line2, btn) => {
    btn.setAttribute('aria-busy', 'true');
    const label = btn.innerHTML; btn.textContent = 'PDF બને છે…';
    try {
      const pdf = await makePDF(name, line2);
      const fname = `Kankotri - ${name.replace(/[\\/:*?"<>|]+/g, ' ').trim()}.pdf`;
      const file = new File([pdf], fname, { type: 'application/pdf' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try { await navigator.share({ files: [file], title: 'મંગલ પરિણય', text: SHARE_LINES(name, linkFor(name)) }); toast('મોકલ્યું ✓'); }
        catch (e) { if (e && e.name !== 'AbortError') throw e; }
      } else {
        const url = URL.createObjectURL(pdf), a = document.createElement('a');
        a.href = url; a.download = fname; document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 60000);
        toast('PDF ડાઉનલોડ થઈ. હવે WhatsApp માં ફાઇલ તરીકે મોકલો.');
      }
    } catch (e) {
      toast('PDF ન બની શકી. ફરી પ્રયત્ન કરો.');
    } finally { btn.innerHTML = label; btn.removeAttribute('aria-busy'); }
  };

  /* ---------------- one guest ---------------- */
  const nameEl = $('#gName'), line2El = $('#gLine2'), err = $('#gErr');
  const need = () => {
    const v = nameEl.value.trim();
    if (!v) { err.textContent = 'પહેલા મહેમાનનું નામ લખો'; nameEl.focus(); return null; }
    err.textContent = ''; return v;
  };
  const refreshOne = () => {
    const v = nameEl.value.trim();
    if (v) err.textContent = '';
    $('#linkOne').textContent = v ? base + '?to=' + v : '';
    $('#waOne').href = v ? waFor(v) : '#';
    $('#viewOne').href = v ? linkFor(v) : 'index.html';
    drawPreview();
  };
  nameEl.addEventListener('input', refreshOne);
  line2El.addEventListener('input', drawPreview);
  $('#waOne').addEventListener('click', (e) => { if (!need()) e.preventDefault(); });
  $('#viewOne').addEventListener('click', (e) => { if (!nameEl.value.trim()) return; });
  $('#copyOne').addEventListener('click', () => { const v = need(); if (v) copy(linkFor(v), 'લિંક કોપી થઈ ✓'); });
  $('#pdfOne').addEventListener('click', (e) => { const v = need(); if (v) sharePDF(v, line2El.value.trim(), e.currentTarget); });
  refreshOne();

  /* ---------------- many guests ---------------- */
  const list = $('#glist');
  let names = [];
  $('#makeList').addEventListener('click', () => {
    names = [...new Set($('#bulk').value.split(/\r?\n/).map((s) => s.trim()).filter(Boolean))].slice(0, 300);
    if (!names.length) { $('#bErr').textContent = 'ઓછામાં ઓછું એક નામ લખો'; return; }
    $('#bErr').textContent = '';
    list.textContent = '';
    names.forEach((n) => {
      const li = document.createElement('li');
      const nm = document.createElement('div'); nm.className = 'gname'; nm.textContent = n;
      const row = document.createElement('div'); row.className = 'row';
      const pdf = document.createElement('button'); pdf.className = 'btn solid'; pdf.type = 'button'; pdf.textContent = 'PDF મોકલો';
      pdf.addEventListener('click', () => sharePDF(n, '', pdf));
      const wa = document.createElement('a'); wa.className = 'btn wa-btn'; wa.href = waFor(n); wa.target = '_blank'; wa.rel = 'noopener'; wa.textContent = 'WhatsApp';
      const cp = document.createElement('button'); cp.className = 'btn'; cp.type = 'button'; cp.textContent = 'લિંક કોપી';
      cp.addEventListener('click', () => copy(linkFor(n), `${n} – લિંક કોપી થઈ ✓`));
      row.append(pdf, wa, cp); li.append(nm, row); list.appendChild(li);
    });
    $('#copyAll').hidden = false;
  });
  $('#bulk').addEventListener('input', () => { $('#bErr').textContent = ''; });
  $('#copyAll').addEventListener('click', () => copy(names.map((n) => `${n}: ${linkFor(n)}`).join('\n'), `${names.length} લિંક કોપી થઈ ✓`));
}
