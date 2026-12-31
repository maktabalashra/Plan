// ===== الحصاد الأسبوعي: سجل مستقل لكل موظفة داخل وحدتها =====
(function () {
  const DAYS = ['الأحد','الإثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
  const ICON = svg('M4 5h16v16H4zM4 10h16M8 3v4M16 3v4M8 15l3 3 5-5', 'class="bi"');
  const style = document.createElement('style');
  style.textContent = '#harvestp form{max-width:420px}.hcard summary{list-style:none}#harvestp h2,#harvestp h3{color:var(--primary);margin:10px 0 6px}.htabs{display:flex;border-bottom:2px solid var(--line);margin-bottom:12px}#harvestp .htabs button{flex:1;margin:0 0 -2px;padding:12px 6px;background:none;border:0;border-bottom:3px solid transparent;border-radius:0;color:#555;font:inherit;font-weight:700;cursor:pointer}#harvestp .htabs button[aria-pressed=true]{color:var(--primary);border-bottom-color:var(--primary)}.hwk{text-align:center;font-weight:700}.hfil{display:flex;flex-wrap:wrap;gap:10px;align-items:end;margin:8px 0 14px}.hfil label{margin:0;flex:1 1 170px}#harvestp .harc h3{margin:16px 0 8px}#harvestp .harc td{padding:8px;vertical-align:middle}#harvestp .harc td.nw{white-space:nowrap}#harvestp .del{padding:8px 12px}.htbl{overflow-x:auto;margin-top:10px}.hgrid,.hrow{display:grid;grid-template-columns:80px 135px 145px minmax(200px,2.4fr) 100px 110px 44px;min-width:830px;text-align:center;border-inline-start:1px solid var(--line)}.hgrid{background:var(--primary);color:#fff;font-weight:700;font-size:14px}.hgrid span,.hrow>*{border-inline-end:1px solid var(--line);border-bottom:1px solid var(--line)}.hgrid span{padding:9px 4px}.hrow>*{display:flex;align-items:center;justify-content:center;min-width:0;min-height:56px;background:#fff;font-size:14px}#harvestp .hrow select,#harvestp .hrow textarea{width:100%;margin:0;padding:4px;border:1px solid transparent;border-radius:4px;background:transparent;font-size:14px;text-align:center;text-align-last:center}#harvestp .hrow select{appearance:none;-webkit-appearance:none;cursor:pointer;height:40px}#harvestp .hrow textarea{resize:none;overflow:hidden;min-height:34px;line-height:1.7}#harvestp .hrow select:focus,#harvestp .hrow textarea:focus{border-color:var(--primary);background:#fff}#harvestp .hrow .del{border-width:0;border-inline-end-width:1px;border-bottom-width:1px;border-radius:0;background:#fff;color:var(--primary);padding:0;cursor:pointer}.hrow .del svg{width:20px;height:20px;margin:0}#hadd{margin-top:8px}#harvestp .hnum input{width:52px;margin:0;padding:4px;border:1px solid var(--line);border-radius:4px;text-align:center;font-size:15px}.hnum span{display:flex;flex-direction:column;margin-inline-start:4px}.hnum button{width:30px;height:26px;padding:0;border:1px solid var(--line);background:#fff;color:var(--primary);cursor:pointer;font-size:11px;touch-action:manipulation}.hpick{display:flex;gap:10px;flex-wrap:wrap}.hpick label{flex:1;min-width:180px}#harvestp .hg{position:relative;cursor:pointer}#harvestp .hg input{position:absolute;inset:0;width:100%;height:100%;margin:0;padding:0;opacity:0;cursor:pointer}.hg:focus-within{outline:2px solid var(--primary);outline-offset:-2px}.hcard,.hnone{background:#fff;border:1px solid var(--line);border-radius:12px;padding:12px 14px;margin-top:12px}#harvestp .hcard h3{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:0 0 4px}.hcard h3 small{font-size:14px}.hcard details{border-top:1px solid var(--line)}#harvestp .hcard table{width:100%;min-width:0;table-layout:auto}#harvestp .hcard th,#harvestp .hcard td{min-width:0;padding:6px 4px;font-size:13px;overflow-wrap:anywhere}#harvestp .hcard td:first-child,#harvestp .hcard td:nth-child(3){white-space:nowrap}.hcard summary{display:flex;align-items:center;gap:8px;padding:12px 0;cursor:pointer}.hcard summary b{flex:1}.hcard summary::before{content:"◂";color:var(--primary)}.hcard details[open] summary::before{content:"▾"}.hcard summary::-webkit-details-marker{display:none}.hnone b{font-size:18px;color:#1f1f1f}.hnone p{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px;margin:16px 0 0}.hnone span{display:flex;align-items:center;justify-content:center;text-align:center;background:#f6f3f1;color:#1f1f1f;border-radius:10px;padding:20px 12px;font-size:17px;font-weight:600}#harvestp .hcard h3 small{font-size:18px;font-weight:700}#harvestp .hcard th{font-size:17px}#harvestp .hcard td{font-size:17px;font-weight:600;color:#000}@media(max-width:600px){#harvestp .hcard th,#harvestp .hcard td{font-size:15px}}#harvestp .hcard th,#harvestp .hcard td{padding:10px 8px;line-height:1.8}#harvestp .hcard th{background:#f5e9eb;color:#7a1f2b;font-size:15px;font-weight:700}#harvestp .hcard td{font-size:16px;font-weight:400;color:#1e1a1b}#harvestp .hcard th:nth-child(2),#harvestp .hcard th:nth-child(4),#harvestp .hcard td:nth-child(2),#harvestp .hcard td:nth-child(4){text-align:right}@media(max-width:600px){#harvestp .hcard th{font-size:14px}#harvestp .hcard td{font-size:15px}#harvestp .hcard th,#harvestp .hcard td{padding:8px 4px}}@media print{#harvestp,#hbtn{display:none!important}}';
  document.head.append(style);

  const btn = document.createElement('a');
  btn.href = '#'; btn.id = 'hbtn'; btn.hidden = true;
  btn.innerHTML = ICON + 'الحصاد';
  document.querySelector('.hsd [data-plan]').after(btn);

  const dlg = $('harvestp'); // صفحة الحصاد

  let week, data, old = false, seq = 0, inside = false, who = '', pin = '', pickU = '', pickN = '';
  // الدخول المحفوظة في هذا الجهاز (لكل وحدة) حتى «خروج»
  const saved = () => { try { return JSON.parse(localStorage.getItem('hv:' + unit)) || {}; } catch (e) { return {}; } };
  const keepLogin = v => { try { v ? localStorage.setItem('hv:' + unit, JSON.stringify(v)) : localStorage.removeItem('hv:' + unit); } catch (e) {} };
  const recall = () => { const s = saved(); who = s.who || ''; pin = s.key || ''; };

  // المسودة: كل تعديل يُكتب في الجهاز أولاً، ويبقى حتى يستلمه الخادم
  const queue = new Map();
  try { Object.entries(JSON.parse(localStorage.getItem('hq')) || {}).forEach(([k, v]) => queue.set(k, v)); } catch (e) {}
  const store = () => { try { localStorage.setItem('hq', JSON.stringify(Object.fromEntries(queue))); } catch (e) {} };
  const keys = new Map(); // رقم أو مفتاح من دخلت فعلاً
  const next = () => [...queue].find(([, p]) => p.unit === unit && keys.has(unit + p.name));
  let timer, run = null, poll;
  const note = t => { const m = dlg.querySelector('#hmsg'); if (m) m.textContent = t; };
  const later = ms => { clearTimeout(timer); timer = setTimeout(send, ms); };
  function send() {
    clearTimeout(timer);
    if (run) return run;
    if (!token || !next()) return Promise.resolve();
    return run = (async () => {
      let item;
      while (token && (item = next())) {
        const [k, p] = item;
        try {
          const r = await api({action: 'harvestSave', token, week: p.week, name: p.name, pin: keys.get(unit + p.name), rows: p.rows});
          if (!r.rows) throw new Error('لم يتم الحفظ، تأكدي من تحديث الخادم');
          if (queue.get(k) === p) { queue.delete(k); store(); }
        } catch (e) {
          if (/الرقم السري|رقمك السري|محاولات/.test(e.message)) keys.delete(unit + p.name);
          note('محفوظ كمسودة في الجهاز'); later(8000); return;
        }
      }
      note('تم الحفظ ✓');
    })().finally(() => run = null);
  }
  addEventListener('online', send);

  const digits = v => v.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).trim();
  const iso = d => d.toISOString().slice(0, 10);
  const shift = (day, n) => { const d = new Date(day + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return iso(d); };
  const thisWeek = () => { const today = iso(new Date(Date.now() + 3 * 36e5)); return shift(today, -new Date(today + 'T12:00:00Z').getUTCDay()); };
  const editor = () => UNITS.includes(unit);
  // صف الخادم: الوحدة، الأسبوع، الموظفة، اليوم، العمل، الساعات
  const sum = rows => rows.reduce((t, r) => t + (Number(r[5]) || 0), 0);
  const num = v => Number(digits(String(v)).replace(/[٫,]/g, '.')) || 0;
  const show_ = v => v ? arNum(v).replace('.', '٫') : arNum(0);

  // w: تاريخ أحد الأسبوع الحالي، أو 'old' للأرشيف
  async function open(w) {
    old = w === 'old'; week = old ? thisWeek() : w; data = null;
    window.harvestWeek = w;
    const my = ++seq;
    draw();
    try {
      await send();
      if (my !== seq) return;
      const r = await api({action: 'harvest', week, name: who, pin, archive: old ? '1' : ''});
      if (my !== seq) return;
      if (r.setPin) return newPin();
      if (!r.rows) throw new Error('لم يظهر الحصاد، تأكدي من تحديث الخادم');
      if (old && !r.archive) throw new Error('الأرشيف يحتاج تحديث Code.gs في الخادم');
      if (r.key) keepLogin({who, key: r.key});
      if (who) keys.set(unit + who, r.key || pin);
      // تعديل لم يصل للخادم بعد: يبقى ظاهراً
      const waiting = !old && queue.get(unit + '|' + week + '|' + who);
      if (waiting) r.rows = waiting.rows.map(x => [unit, week, who, ...x]);
      data = r; inside = !!who; draw();
      if (waiting) { note('استرجعنا المسودة، جارٍ حفظها…'); send(); }
    } catch (e) {
      if (!token) return;
      if (my !== seq) return;
      // النت مقطوع ومعها مسودة: تظهر لها وتكمل عليها
      const draft = !old && who && saved().who === who && queue.get(unit + '|' + week + '|' + who);
      if (draft && e instanceof TypeError) {
        keys.set(unit + who, pin); inside = true;
        data = {rows: draft.rows.map(x => [unit, week, who, ...x]), all: null}; draw();
        note('لا يوجد اتصال، هذه المسودة المحفوظة'); later(8000); return;
      }
      if (!who) return void (dlg.querySelector('#hbody').textContent = e.message);
      // داخلة من قبل وتعذر التحميل: تبقى داخلة
      if (inside && !/الرقم السري|رقمك السري|محاولات/.test(e.message)) return void (dlg.querySelector('#hbody').textContent = e.message);
      inside = false;
      // رقم خاطئ: ترجع لشاشة الدخول مع سبب الرفض
      if (/الرقم السري غير صحيح/.test(e.message)) keepLogin(null);
      pin = ''; const wrong = who; who = '';
      await open(w); who = wrong;
      const sel = dlg.querySelector('#hwho'), msg = dlg.querySelector('#hmsg0');
      if (sel) { sel.value = wrong; msg.textContent = e.message; who = ''; } else dlg.querySelector('#hbody').textContent = e.message;
    }
  }

  function draw() {
    const locked = editor() && !inside; // قبل الدخول: شاشة الدخول فقط
    dlg.innerHTML = `<h2>الحصاد — ${esc(editor() ? unit : OFFICES[office])}</h2>
      ${locked ? '' : `<div class="htabs"><button type="button" data-t="now" aria-pressed="${!old}">الحصاد الأسبوعي</button><button type="button" data-t="old" aria-pressed="${old}">أرشيف الحصاد</button></div>
      ${old ? '' : `<div class="hwk">${esc(dates(week)[2])} إلى ${esc(dates(shift(week, 6))[2])}<br><small>${esc(dates(week)[1])} – ${esc(dates(shift(week, 6))[1])}</small></div>`}`}
      <div id="hbody">جارٍ التحميل…</div>`;
    if (!locked) {
      dlg.querySelector('[data-t=now]').onclick = () => open(thisWeek());
      dlg.querySelector('[data-t=old]').onclick = () => open('old');
    }
    if (!data) return;
    const body = dlg.querySelector('#hbody');
    body.innerHTML = '';
    if (editor()) mine(body);
    const view_ = data.all && (!locked || !members.length);
    if (old) { if (!locked || view_) archive(body, view_); }
    else if (view_) others(body);
  }

  // إدخال الموظفة: اسمها ثم رقمها السري
  function mine(body) {
    const names = members.map(m => m[1]);
    const box = document.createElement('div');
    body.append(box);
    if (!names.length) { box.innerHTML = '<p>أضيفي أسماء الموظفات من «أعضاء الوحدة» أولاً، ثم افتحي الحصاد.</p>'; return; }
    if (!who || !pin) {
      box.innerHTML = `<form><label>اسم الموظفة<select id="hwho" required><option value="">اختاري اسمك</option>${names.map(n => `<option>${esc(n)}</option>`).join('')}</select></label>
        <label>الرقم السري<input id="hpin" type="password" inputmode="numeric" autocomplete="off" required placeholder="أول مرة: الرمز المؤقت"></label>
        <p id="hmsg0" role="alert"></p><button class="btn">دخول</button></form>`;
      box.firstElementChild.onsubmit = e => {
        e.preventDefault();
        who = box.querySelector('#hwho').value; pin = digits(box.querySelector('#hpin').value);
        open(thisWeek());
      };
      return;
    }
    if (old) {
      box.innerHTML = `<h3>${esc(who)}</h3><button type="button" class="del" id="hout">خروج من حصادي</button>`;
      box.querySelector('#hout').onclick = logoutMine;
      return;
    }
    box.innerHTML = `<h3>${esc(who)}</h3><button type="button" class="del" id="hout">خروج من حصادي</button><div class="htbl"><div class="hgrid" aria-hidden="true"><span>اليوم</span><span>الميلادي</span><span>الهجري</span><span>العمل المنجز</span><span>عدد الساعات</span><span>ملاحظات</span><span></span></div><div id="hrows"></div></div>
      <button type="button" class="btn light" id="hadd">+ إضافة عمل</button>
      <p><b id="htotal"></b></p><span id="hmsg" role="status"></span>`;
    const q = s => box.querySelector(s), list = q('#hrows');
    const total = () => q('#htotal').textContent = 'مجموع الساعات: ' + show_([...list.querySelectorAll('.hsel')].reduce((t, i) => t + num(i.value), 0));
    const touch = () => {
      const rows = [...list.children].map(d => [d.querySelector('.hday').value, d.querySelector('textarea').value.trim(), String(num(d.querySelector('.hsel').value)), d.querySelector('.hnote').value.trim()])
        .filter(r => r[1] || r[2] !== '0' || r[3]);
      rows.sort((a, b) => DAYS.indexOf(a[0]) - DAYS.indexOf(b[0]));
      queue.set(unit + '|' + week + '|' + who, {unit, week, name: who, rows}); store();
      note('جارٍ الحفظ…'); later(1200); total();
    };
    const add = r => {
      const row = document.createElement('div');
      row.className = 'hrow';
      const h = num(r && r[5]);
      row.innerHTML = `<div><select class="hday" aria-label="اليوم">${DAYS.map(d => `<option${r && r[3] === d ? ' selected' : ''}>${d}</option>`).join('')}</select></div>
        <div class="hg"><span></span><input type="date" class="hdate" aria-label="التاريخ الميلادي" min="${week}" max="${shift(week, 6)}"></div><div class="hj"></div>
        <div><textarea aria-label="العمل المنجز" placeholder="العمل المنجز" rows="1" maxlength="1000">${esc(r && r[4])}</textarea></div>
        <div class="hnum"><input class="hsel" inputmode="decimal" aria-label="عدد الساعات" value="${show_(h)}"><span><button type="button" data-s="0.5" aria-label="زيادة الساعات">▲</button><button type="button" data-s="-0.5" aria-label="إنقاص الساعات">▼</button></span></div>
        <div><textarea class="hnote" aria-label="ملاحظات" rows="1" maxlength="300">${esc(r && r[6])}</textarea></div>
        <button type="button" class="del" aria-label="حذف السطر">${svg('M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13', '')}</button>`;
      // التاريخان يُحسبان من اليوم المختار في هذا الأسبوع
      const day = row.querySelector('.hday');
      const date = row.querySelector('.hdate');
      const stamp = () => {
        const iso_ = shift(week, DAYS.indexOf(day.value)), d = dates(iso_);
        date.value = iso_;
        row.querySelector('.hg span').textContent = d[1].replace(/\s*م$/, ''); row.querySelector('.hj').textContent = d[2];
      };
      date.onclick = () => { try { date.showPicker(); } catch (e) {} };
      date.oninput = () => { if (date.value >= week && date.value <= shift(week, 6)) day.value = DAYS[new Date(date.value + 'T12:00:00Z').getUTCDay()]; };
      stamp();
      const hrs = row.querySelector('.hsel');
      const limit = v => Math.min(24, Math.max(0, v));
      row.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { hrs.value = show_(limit(num(hrs.value) + Number(b.dataset.s))); touch(); });
      hrs.onfocus = () => hrs.select();
      hrs.onchange = () => { hrs.value = show_(limit(num(hrs.value))); touch(); };
      row.querySelector('.del').onclick = () => {
        const filled = [...row.querySelectorAll('textarea')].some(t => t.value.trim()) || num(row.querySelector('.hsel').value);
        if (filled && !confirm('متأكدة من حذف هذا العمل من الحصاد؟')) return;
        row.remove(); touch();
      };
      const areas = [...row.querySelectorAll('textarea')];
      const fit = () => areas.forEach(t => { t.style.height = ''; t.style.height = t.scrollHeight + 'px'; });
      areas.forEach(t => t.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); q('#hadd').click(); } });
      row.oninput = () => { stamp(); fit(); touch(); };
      list.append(row);
      fit();
    };
    q('#hout').onclick = logoutMine;
    q('#hadd').onclick = () => {
      const last = list.lastElementChild;
      add(last && ['', '', '', last.querySelector('.hday').value]);
      list.lastElementChild.querySelector('textarea').focus(); touch();
    };
    if (data.rows.length) data.rows.forEach(add); else add();
    total();
  }

  async function logoutMine() { await send(); keys.delete(unit + who); keepLogin(null); who = pin = ''; inside = false; open(thisWeek()); }

  // الأرشيف: كل الأسابيع المنتهية في جدول واحد مع فرز بالتاريخ، مثل الخطة التشغيلية
  function archive(body, viewer) {
    const box = document.createElement('div');
    box.className = 'harc';
    const list = UNITS.filter(u => u !== unit);
    const opts = a => a.map(x => `<option>${esc(x)}</option>`).join('');
    box.innerHTML = `<div class="hfil"><label>الترتيب<select class="hsort"><option value="new">الأحدث أولاً</option><option value="old">الأقدم أولاً</option></select></label>
      <label>من تاريخ<input type="date" class="hfrom"></label><label>إلى تاريخ<input type="date" class="hto"></label>
      ${viewer ? `<label>الوحدة<select class="hu"><option value="">كل الوحدات</option>${opts(list)}</select></label><label>اسم الموظفة<select class="hn"><option value="">كل الموظفات</option>${opts([...new Set(data.all.map(r => r[2]))])}</select></label>` : ''}
      <button type="button" class="btn light">مسح الفرز</button></div><div></div>`;
    body.append(box);
    const q = s => box.querySelector(s), out = box.lastElementChild;
    const dayOf = r => shift(r[1], Math.max(0, DAYS.indexOf(r[3])));
    const paint = () => {
      const from = q('.hfrom').value, to = q('.hto').value, dir = q('.hsort').value === 'new' ? -1 : 1;
      const pick = rows => rows.filter(r => (!from || dayOf(r) >= from) && (!to || dayOf(r) <= to)).sort((a, b) => dir * dayOf(a).localeCompare(dayOf(b)));
      const table = (rows, names) => `<div class="scroll"><table><tr>${[...(names ? ['الموظفة'] : []), 'اليوم', 'الميلادي', 'الهجري', 'العمل المنجز', 'عدد الساعات', 'ملاحظات'].map(h => `<th>${h}</th>`).join('')}</tr>${rows.map(r => { const d = dates(dayOf(r)); return `<tr>${names ? `<td>${esc(r[2])}</td>` : ''}<td>${esc(r[3])}</td><td class="nw">${esc(d[1].replace(/\s*م$/, ''))}</td><td class="nw">${esc(d[2])}</td><td>${esc(r[4])}</td><td>${show_(Number(r[5]))}</td><td>${esc(r[6])}</td></tr>`; }).join('')}</table></div><p><b>مجموع الساعات: ${show_(sum(rows))}</b></p>`;
      const u = viewer ? q('.hu').value : '', n = viewer ? q('.hn').value : '';
      let html = '';
      if (who) { const own = pick(data.rows); html = own.length ? table(own) : '<p>لا يوجد حصاد مسجل لكِ في الأرشيف.</p>'; }
      if (viewer) {
        const all = pick(data.all).filter(r => (!u || r[0] === u) && (!n || r[2] === n));
        html += (who ? '<h3>حصاد الوحدات</h3>' : '') + (list.filter(x => all.some(r => r[0] === x)).map(x => `<h3>${esc(x)}</h3>${table(all.filter(r => r[0] === x), true)}`).join('') || '<p>لا يوجد حصاد مسجل.</p>');
      }
      out.innerHTML = html;
    };
    box.querySelector('.hfil').onchange = paint;
    q('.hfil button').onclick = () => { box.querySelectorAll('.hfil input').forEach(i => i.value = ''); box.querySelectorAll('.hfil select').forEach(i => i.selectedIndex = 0); paint(); };
    paint();
  }

  // أول دخول بالرمز المؤقت: تختار رقمها الخاص
  function newPin() {
    const body = dlg.querySelector('#hbody');
    body.innerHTML = `<form><h3>اختاري رقمك السري</h3><label>الرقم الجديد (٤ إلى ٦ أرقام)<input type="password" inputmode="numeric" autocomplete="off" required></label>
      <label>تأكيد الرقم<input type="password" inputmode="numeric" autocomplete="off" required></label><p role="alert"></p><button class="btn">حفظ الرقم</button></form>`;
    const form = body.firstElementChild, msg = form.querySelector('p');
    form.onsubmit = async e => {
      e.preventDefault();
      const [a, b] = [...form.querySelectorAll('input')].map(i => digits(i.value));
      if (!/^\d{4,6}$/.test(a) || a !== b) return msg.textContent = 'اكتبي ٤ إلى ٦ أرقام، متطابقة في الخانتين';
      form.querySelector('button').disabled = true; msg.textContent = 'جارٍ الحفظ…';
      try {
        const r = await api({action: 'harvestPin', name: who, pin, newPin: a});
        if (!r.done) throw new Error('لم يُحفظ الرقم، تأكدي من تحديث الخادم');
        pin = a; open(week);
      } catch (x) {
        if (!token) return;
        msg.textContent = x.message; form.querySelector('button').disabled = false;
      }
    };
  }

  // الاطلاع (للقراءة فقط) لمن لديها صلاحية الاطلاع على الخطط
  function others(body) {
    const box = document.createElement('div');
    const list = UNITS.filter(u => u !== unit);
    box.innerHTML = `<h3>حصاد الوحدات</h3><div class="hpick"><label>الوحدة<select id="hunit"><option value="">كل الوحدات</option>${list.map(u => `<option>${u}</option>`).join('')}</select></label>
      <label>اسم الموظفة<select id="hname"></select></label></div><div></div>`;
    body.append(box);
    const pickUnit = box.querySelector('#hunit'), pickName = box.querySelector('#hname'), out = box.lastElementChild;
    // أعضاء الوحدة المسجلات، ومن لها حصاد هذا الأسبوع
    const people = u => [...new Set((data.staff || []).filter(m => m[0] === u).map(m => m[1]).concat(data.all.filter(r => r[0] === u).map(r => r[2])))].filter(Boolean);
    const fill = () => {
      const shown = list.filter(u => !pickU || u === pickU);
      const all = [...new Set(shown.flatMap(people))];
      if (!all.includes(pickN)) pickN = '';
      pickName.innerHTML = '<option value="">كل الموظفات</option>' + all.map(n => `<option${n === pickN ? ' selected' : ''}>${esc(n)}</option>`).join('');
    };
    // الوحدات التي سجلت تظهر بطاقات، والباقي يُجمع في صندوق واحد
    const paint = () => {
      const shown = list.filter(u => (!pickU || u === pickU) && (!pickN || people(u).includes(pickN)));
      const mineRows = u => data.all.filter(r => r[0] === u && (!pickN || r[2] === pickN));
      const empty = shown.filter(u => !mineRows(u).length);
      out.innerHTML = shown.filter(u => !empty.includes(u)).map(u => {
        const rows = mineRows(u);
        return `<div class="hcard"><h3>${u}<small>${show_(sum(rows))} ساعة</small></h3>` + [...new Set(rows.map(r => r[2]))].map(n => {
          const own = rows.filter(r => r[2] === n);
          return `<details data-k="${esc(u + '|' + n)}"${pickN ? ' open' : ''}><summary><b>${esc(n)}</b><span>${show_(sum(own))} ساعة</span></summary><div class="scroll"><table><tr><th>اليوم</th><th>العمل المنجز</th><th>الساعات</th><th>ملاحظات</th></tr>${own.map(r => `<tr><td>${esc(r[3])}</td><td>${esc(r[4])}</td><td>${show_(Number(r[5]))}</td><td>${esc(r[6])}</td></tr>`).join('')}</table></div></details>`;
        }).join('') + '</div>';
      }).join('') + (empty.length ? `<div class="hnone"><b>لم يُسجَّل حصاد هذا الأسبوع</b><p>${empty.map(u => `<span>${u}</span>`).join('')}</p></div>` : '');
    };
    pickUnit.value = pickU;
    pickUnit.onchange = () => { pickU = pickUnit.value; fill(); paint(); };
    pickName.onchange = () => { pickN = pickName.value; paint(); };
    fill(); paint();

    // تحديث تلقائي: ما يُسجَّل يظهر دون تحديث الصفحة
    const shownWeek = week;
    let asking = false;
    const refresh = async () => {
      if (!box.isConnected) return clearInterval(poll);
      if (asking || document.hidden || !token) return;
      asking = true;
      try {
        const r = await api({action: 'harvest', week: shownWeek, name: '', pin: ''});
        if (box.isConnected && r.all && JSON.stringify([r.all, r.staff]) !== JSON.stringify([data.all, data.staff])) {
          const opened = [...out.querySelectorAll('details[open]')].map(d => d.dataset.k);
          data.all = r.all; data.staff = r.staff; fill(); paint();
          out.querySelectorAll('details').forEach(d => { if (opened.includes(d.dataset.k)) d.open = true; });
        }
      } catch (e) {}
      asking = false;
    };
    clearInterval(poll);
    poll = setInterval(refresh, 15000);
  }

  btn.onclick = e => {
    e.preventDefault();
    recall(); pickU = pickN = ''; inside = false;
    view('harvestp'); scrollTo(0, 0); open(window.resumeWeek === 'old' ? 'old' : thisWeek()); window.resumeWeek = '';
  };
  // عند مغادرة الصفحة لا يبقى الرقم السري ولا البيانات
  new MutationObserver(() => {
    btn.toggleAttribute('aria-current', !dlg.hidden);
    // تحديث الخطة في الخلفية يخفي الصفحة للحظة ثم يعيدها: لا نمسح إلا إذا بقيت مخفية
    if (dlg.hidden) setTimeout(() => { if (dlg.hidden) { send(); who = pin = ''; inside = false; data = null; dlg.innerHTML = ''; } });
  }).observe(dlg, {attributes: true, attributeFilter: ['hidden']});
  document.addEventListener('visibilitychange', () => { if (document.hidden) send(); });
  // «خروج» من الموقع يحاول الحفظ وينسى الدخول، والمسودة تبقى إن تعذر
  const out_ = window.logout;
  window.logout = async function () {
    await send(); keys.clear(); keepLogin(null); return out_.apply(this, arguments);
  };
})();

// الأيقونة تظهر بعد الدخول، ولمكتب إشراف الداخل فقط
(function () {
  const plan = document.querySelector('.hsd [data-plan]');
  const show = () => $('hbtn').hidden = !token || office !== 'd';
  new MutationObserver(show).observe($('pt'), {childList: true});
  new MutationObserver(show).observe(plan, {attributes: true, attributeFilter: ['hidden']});
  show();
})();
