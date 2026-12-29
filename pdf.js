// ملف PDF على كليشة المكتب: تُرسم الصفحة على canvas (حتى تظهر العربية سليمة) ثم تُحفظ
const loadImg = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('تعذر تحميل صورة الكليشة أو التوقيع')); i.src = src; });

async function buildPdf() {
  const W = 1654, H = 2339, L = 90, R = W - 90, TOP = 390, BOTTOM = 2140;
  const boss = !UNITS.includes(unit);
  const src = document.createElement('div');
  const pick = $('pdfu').hidden ? '' : $('pdfu').value;
  const rowsOf = u => (u === unit ? collect() : all.filter(r => r[0] === u)).sort((a, b) => isoOf(a).localeCompare(isoOf(b)));
  const list = pick === '*' ? UNITS.filter(u => rowsOf(u).length) : pick ? [pick] : null;
  if (list && !list.length) throw new Error('لا توجد خطط للتحميل');
  src.innerHTML = list ? list.map(u => table(u, rowsOf(u))).join('') : boss ? $('print').innerHTML : table(unit, collect());
  await document.fonts.load('700 30px Tajawal', 'أ'); await document.fonts.load('400 24px Tajawal', 'أ');
  const head = await loadImg('letterhead.jpg'), pages = [];
  let g, y, name = pick && pick !== '*' ? pick : boss || pick ? 'خطط جميع الوحدات' : unit;
  const font = (size, bold) => g.font = `${bold ? 700 : 400} ${size}px Tajawal, sans-serif`;
  const text = (t, x, ty, color = '#5c1620', align = 'center') => { g.fillStyle = color; g.textAlign = align; g.fillText(t, x, ty); };
  function page() {
    const c = document.createElement('canvas'); c.width = W; c.height = H; pages.push(c);
    g = c.getContext('2d'); g.direction = 'rtl'; g.textBaseline = 'middle'; g.drawImage(head, 0, 0, W, H);
    font(44, true); text(name, 285, 158, '#fff');   // اسم الوحدة في الشريط الأيسر
    y = TOP;
  }
  const room = h => { if (y + h <= BOTTOM) return false; page(); return true; };
  function wrap(t, w) {
    const out = []; let line = '';
    for (let word of String(t).split(/[^\S\n]+|(\n)/).filter(Boolean)) {
      if (word === '\n') { out.push(line); line = ''; continue; }
      if (g.measureText(line ? line + ' ' + word : word).width <= w) { line = line ? line + ' ' + word : word; continue; }
      if (line) out.push(line);
      line = '';
      for (const ch of word) { if (g.measureText(line + ch).width > w) { out.push(line); line = ''; } line += ch; }
    }
    return out.concat(line);
  }
  function table_(el) {
    const heads = [...el.rows[0].cells].map(c => c.textContent), who = heads.indexOf('المكلف بالمهمة');
    // المدة تُكتب على ثلاثة أسطر: من، «إلى»، النهاية
    const rows = [...el.rows].map((r, n) => [...r.cells].map((c, i) => n && /الميلادي|الهجري/.test(heads[i]) ? c.textContent.replace(' إلى ', '\nإلى\n') : c.textContent));
    const widths = rows[0].map(h => ({'المهمة': 2.05, 'الوحدة': 1.5, 'اليوم': 1.05, 'الميلادي': 1.6, 'الهجري': 1.75, 'المكلف بالمهمة': 2.2, 'مكان الإقامة': 1.6, 'عدد الساعات': 1.12, 'المستهدف': 1.5})[h] || 1);
    const total = widths.reduce((a, b) => a + b);
    const row = (cells, isHead) => {
      font(26, isHead);
      // كل اسم في سطر مستقل كاملاً، ويُصغَّر خطه إن ضاق العمود
      const lines = cells.map((t, i) => !isHead && i === who ? String(t).split('\n').map(s => s.trim()).filter(Boolean) : wrap(t, (R - L) * widths[i] / total - 10));
      lines.forEach(l => { if (!l.length) l.push(''); });
      const h = Math.max(...lines.map(l => l.length)) * 38 + 22;
      if (!isHead && room(h)) { row(rows[0], true); font(26); }
      let x = R;
      lines.forEach((l, i) => {
        const w = (R - L) * widths[i] / total; x -= w;
        g.fillStyle = isHead ? '#9e1b3f' : 'rgba(255,255,255,.85)'; g.fillRect(x, y, w, h);
        g.strokeStyle = '#d9c5c9'; g.lineWidth = 2; g.strokeRect(x, y, w, h);
        l.forEach((t, n) => {
          let size = 26; font(size, isHead);
          while (g.measureText(t).width > w - 10 && size > 16) font(--size, isHead);
          text(t, x + w / 2, y + h / 2 + (n - (l.length - 1) / 2) * 38, isHead ? '#fff' : '#3d2228');
        });
        font(26, isHead);
      });
      y += h;
    };
    room(160); row(rows[0], true); rows.slice(1).forEach(r => row(r, false)); y += 40;
  }
  async function signs_(el) {
    const all = [...el.querySelectorAll('.sig')], w = 460;
    // اسمان في كل صف: الأول في أقصى اليمين والثاني في أقصى اليسار
    for (let i = 0; i < all.length; i += 2) {
      const pair = await Promise.all(all.slice(i, i + 2).map(async s => {
        const img = s.querySelector('img'), pic = await loadImg(img.src);
        const k = Math.min((parseInt(img.style.height) || 110) * 1.6 / pic.height, (w - 30) / pic.width);
        return {s, pic, k, ph: pic.height * k};
      }));
      const tallest = Math.max(...pair.map(p => p.ph)) + 150;
      const lastRow = i + 2 >= all.length;
      room(tallest + (lastRow ? 50 : 0));   // التاريخ لا ينفصل عن التواقيع في صفحة جديدة
      pair.forEach(({s, pic, k, ph}, n) => {
        const mid = n ? L + w / 2 : R - w / 2, after = [...s.childNodes];
        font(32, true); text(s.querySelector('b').textContent, mid, y + 25);
        font(28); text(after[2] ? after[2].textContent : '', mid, y + 65);
        g.drawImage(pic, mid - pic.width * k / 2, y + 90, pic.width * k, ph);
      });
      y += tallest + 20;
    }
    // التاريخ مرة واحدة أسفل اليسار
    font(28); text(el.querySelector('.sigdate').textContent, L + w / 2, y - 30);
    y += 30;
  }
  let first = true;
  for (const el of src.querySelectorAll('h2,h3,p,table,.sigs')) {
    if (el.closest('table,.sigs') && !el.matches('table,.sigs')) continue;
    if (el.matches('h2,h3')) {
      let t = el.textContent.trim();
      if (UNITS.includes(t)) name = t;
      if (first || UNITS.includes(t)) page(); else room(250);
      if (UNITS.includes(t)) {
        // العنوان: خطة الوحدة من أول تاريخ إلى آخر تاريخ
        const tb = el.nextElementSibling && el.nextElementSibling.querySelector('table');
        const ds = tb ? [...tb.rows].slice(1).flatMap(r => [...r.cells].flatMap(c => (c.dataset.iso || '').split(' ').filter(Boolean))).sort() : [];
        t = `خطة ${t}` + (ds.length ? ` من ${dates(ds[0])[2]} إلى ${dates(ds[ds.length - 1])[2]}` : '');
      }
      let size = 36; font(size, true);
      while (g.measureText(t).width > R - L && size > 22) font(--size, true);
      text(t, W / 2, y); y += 55;
    } else {
      if (first) page();
      if (el.matches('table')) table_(el);
      else if (el.matches('.sigs')) await signs_(el);
      else if (el.matches('.pend')) { for (const s of el.children) { room(50); font(28); text(s.textContent, W / 2, y + 15); y += 50; } }
      else { room(60); font(28); text(el.textContent, W / 2, y + 20); y += 60; }
    }
    first = false;
  }
  if (first) page();
  const doc = new jspdf.jsPDF({unit: 'mm', format: 'a4', compress: true});
  pages.forEach((c, i) => { if (i) doc.addPage(); doc.addImage(c.toDataURL('image/jpeg', .9), 'JPEG', 0, 0, 210, 297); });
  return {doc, file: `خطة - ${pick === '*' || (!pick && boss) ? 'جميع الوحدات' : pick || unit}.pdf`};
}

async function doPdf() {
  if (!window.jspdf) return say('تعذر تجهيز PDF، تأكدي من الإنترنت ثم حدّثي الصفحة');
  $('pdf').disabled = true; say('جارٍ تجهيز الملف…');
  try {
    const {doc, file} = await buildPdf();
    const f = new File([doc.output('blob')], file, {type: 'application/pdf'});
    // في الجوال: نافذة المشاركة/الحفظ، وفي الكمبيوتر: تنزيل مباشر
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({files: [f]})) {
      try { await navigator.share({files: [f]}); } catch (e) { if (e.name !== 'AbortError') doc.save(file); }
    } else doc.save(file);
  } catch (e) { fail(e); }
  $('pdf').disabled = false;
}
