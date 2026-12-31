// ===== الحصاد الأسبوعي: سجل مستقل لكل موظفة داخل وحدتها =====
(function () {
  const DAYS = ['الأحد','الإثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
  const ICON = svg('M4 5h16v16H4zM4 10h16M8 3v4M16 3v4M8 15l3 3 5-5', 'class="bi"');
  const style = document.createElement('style');
  style.textContent = '#harvestp form{max-width:420px}#harvestp h2,#harvestp h3{color:var(--primary);margin:10px 0 6px}.hwk{display:flex;gap:8px;align-items:center;justify-content:space-between;text-align:center;font-weight:700}.hwk button,#harvestp .del{padding:8px 12px}.htbl{overflow-x:auto;margin-top:10px}.hgrid,.hrow{display:grid;grid-template-columns:90px 150px 160px minmax(220px,2.4fr) 90px 44px;min-width:760px;text-align:center;border-inline-start:1px solid var(--line)}.hgrid{background:var(--primary);color:#fff;font-weight:700;font-size:14px}.hgrid span,.hrow>*{border-inline-end:1px solid var(--line);border-bottom:1px solid var(--line)}.hgrid span{padding:9px 4px}.hrow>*{display:flex;align-items:center;justify-content:center;min-width:0;min-height:56px;background:#fff;font-size:14px}#harvestp .hrow select,#harvestp .hrow textarea{width:100%;margin:0;padding:4px;border:1px solid transparent;border-radius:4px;background:transparent;font-size:14px;text-align:center;text-align-last:center}#harvestp .hrow select{appearance:none;-webkit-appearance:none;cursor:pointer;height:40px}#harvestp .hrow textarea{resize:none;overflow:hidden;min-height:34px;line-height:1.7}#harvestp .hrow select:focus,#harvestp .hrow textarea:focus{border-color:var(--primary);background:#fff}#harvestp .hrow .del{border-width:0;border-inline-end-width:1px;border-bottom-width:1px;border-radius:0;background:#fff;color:var(--primary);padding:0;cursor:pointer}.hrow .del svg{width:20px;height:20px;margin:0}#hadd{margin-top:8px}#harvestp .hg{position:relative;cursor:pointer}#harvestp .hg input{position:absolute;inset:0;width:100%;height:100%;margin:0;padding:0;opacity:0;cursor:pointer}.hg:focus-within{outline:2px solid var(--primary);outline-offset:-2px}@media print{#harvestp,#hbtn{display:none!important}}';
  document.head.append(style);

  const btn = document.createElement('a');
  btn.href = '#'; btn.id = 'hbtn'; btn.hidden = true;
  btn.innerHTML = ICON + 'الحصاد الأسبوعي';
  document.querySelector('.hsd [data-plan]').after(btn);

  const dlg = $('harvestp'); // صفحة الحصاد

  let week, data, who = '', pin = '', dirtyH = false;
  const digits = v => v.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).trim();
  const iso = d => d.toISOString().slice(0, 10);
  const shift = (day, n) => { const d = new Date(day + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return iso(d); };
  const thisWeek = () => { const today = iso(new Date(Date.now() + 3 * 36e5)); return shift(today, -new Date(today + 'T12:00:00Z').getUTCDay()); };
  const editor = () => UNITS.includes(unit);
  // صف الخادم: الوحدة، الأسبوع، الموظفة، اليوم، العمل، الساعات
  const sum = rows => rows.reduce((t, r) => t + (Number(r[5]) || 0), 0);
  const leave = () => !dirtyH || confirm('عندك تعديلات لم تُحفظ، هل تريدين تركها؟');

  async function open(w) {
    week = w; data = null; dirtyH = false;
    draw();
    try {
      const r = await api({action: 'harvest', week, name: who, pin});
      if (w !== week) return;
      if (r.setPin) return newPin();
      if (!r.rows) throw new Error('لم يظهر الحصاد، تأكدي من تحديث الخادم');
      data = r; draw();
    } catch (e) {
      if (!token) return;
      if (w !== week) return;
      // رقم خاطئ: ترجع لشاشة الدخول مع سبب الرفض
      pin = ''; const wrong = who; who = '';
      await open(w); who = wrong;
      const sel = dlg.querySelector('#hwho'), msg = dlg.querySelector('#hmsg0');
      if (sel) { sel.value = wrong; msg.textContent = e.message; who = ''; } else dlg.querySelector('#hbody').textContent = e.message;
    }
  }

  function draw() {
    dlg.innerHTML = `<h2>الحصاد الأسبوعي — ${esc(editor() ? unit : OFFICES[office])}</h2>
      <div class="hwk"><button type="button" class="del" data-w="-7">السابق</button>
      <span>${esc(dates(week)[2])} إلى ${esc(dates(shift(week, 6))[2])}<br><small>${esc(dates(week)[1])} – ${esc(dates(shift(week, 6))[1])}</small></span>
      <button type="button" class="del" data-w="7">التالي</button></div>
      <div id="hbody">جارٍ التحميل…</div>`;
    dlg.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { if (leave()) open(shift(week, Number(b.dataset.w))); });
        if (!data) return;
    const body = dlg.querySelector('#hbody');
    body.innerHTML = '';
    if (editor()) mine(body);
    if (data.all) others(body);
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
        open(week);
      };
      return;
    }
    box.innerHTML = `<h3>${esc(who)}</h3><button type="button" class="del" id="hout">خروج من حصادي</button><div class="htbl"><div class="hgrid" aria-hidden="true"><span>اليوم</span><span>الميلادي</span><span>الهجري</span><span>العمل المنجز</span><span>عدد الساعات</span><span></span></div><div id="hrows"></div></div>
      <button type="button" class="btn light" id="hadd">+ إضافة عمل</button>
      <p><b id="htotal"></b></p><button type="button" class="btn" id="hsave">حفظ الحصاد</button> <span id="hmsg" role="status"></span>`;
    const q = s => box.querySelector(s), list = q('#hrows');
    const total = () => q('#htotal').textContent = 'مجموع الساعات: ' + arNum([...list.querySelectorAll('.hsel')].reduce((t, i) => t + (Number(i.value) || 0), 0));
    const touch = () => { dirtyH = true; q('#hmsg').textContent = ''; total(); };
    const add = r => {
      const row = document.createElement('div');
      row.className = 'hrow';
      const num_ = v => arNum(v).replace('.', '٫');
      const hours = Array.from({length: 24}, (_, i) => String((i + 1) / 2));
      const h = String((r && r[5]) || '');
      if (h && !hours.includes(h)) hours.push(h);
      row.innerHTML = `<div><select class="hday" aria-label="اليوم">${DAYS.map(d => `<option${r && r[3] === d ? ' selected' : ''}>${d}</option>`).join('')}</select></div>
        <div class="hg"><span></span><input type="date" class="hdate" aria-label="التاريخ الميلادي" min="${week}" max="${shift(week, 6)}"></div><div class="hj"></div>
        <div><textarea aria-label="العمل المنجز" placeholder="العمل المنجز" rows="1" maxlength="1000">${esc(r && r[4])}</textarea></div>
        <div><select class="hsel" aria-label="عدد الساعات"><option value="">اختاري</option>${hours.map(v => `<option value="${esc(v)}"${v === h ? ' selected' : ''}>${esc(num_(v))}</option>`).join('')}</select></div>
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
      row.querySelector('.del').onclick = () => { row.remove(); touch(); };
      const work = row.querySelector('textarea');
      const fit = () => { work.style.height = ''; work.style.height = work.scrollHeight + 'px'; };
      work.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); q('#hadd').click(); } };
      row.oninput = () => { stamp(); fit(); touch(); };
      list.append(row);
      fit();
    };
    q('#hout').onclick = () => { if (!leave()) return; who = pin = ''; dirtyH = false; draw(); };
    q('#hadd').onclick = () => {
      const last = list.lastElementChild;
      add(last && ['', '', '', last.querySelector('select').value]);
      list.lastElementChild.querySelector('textarea').focus(); touch();
    };
    q('#hsave').onclick = async () => {
      const rows = [...list.children].map(d => [d.querySelector('select').value, d.querySelector('textarea').value.trim(), d.querySelector('.hsel').value])
        .filter(r => r[1] || r[2]);
      if (rows.some(r => !r[1] || !(Number(r[2]) > 0 && Number(r[2]) <= 24))) return q('#hmsg').textContent = 'أكملي العمل المنجز وعدد الساعات في كل سطر';
      rows.sort((a, b) => DAYS.indexOf(a[0]) - DAYS.indexOf(b[0]));
      q('#hsave').disabled = true; q('#hmsg').textContent = 'جارٍ الحفظ…';
      try {
        const r = await api({action: 'harvestSave', week, name: who, pin, rows});
        if (!r.rows) throw new Error('لم يتم الحفظ، تأكدي من تحديث الخادم');
        if (r.week !== week) return;
        data = r; dirtyH = false; draw(); dlg.querySelector('#hmsg').textContent = 'تم حفظ الحصاد ✓';
      } catch (e) {
        if (!token) return;
        q('#hmsg').textContent = e.message; q('#hsave').disabled = false;
      }
    };
    if (data.rows.length) data.rows.forEach(add); else add();
    total();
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
    box.innerHTML = `<h3>حصاد الوحدات</h3><select aria-label="الوحدة"><option value="">كل الوحدات</option>${list.map(u => `<option>${u}</option>`).join('')}</select><div></div>`;
    body.append(box);
    const pick = box.querySelector('select'), out = box.lastElementChild;
    const paint = () => out.innerHTML = list.filter(u => !pick.value || u === pick.value).map(u => {
      const rows = data.all.filter(r => r[0] === u);
      return `<h3>${u}</h3>` + ([...new Set(rows.map(r => r[2]))].map(n => {
        const own = rows.filter(r => r[2] === n);
        return `<p><b>${esc(n)}</b> — ${arNum(sum(own))} ساعة</p><div class="scroll"><table><tr><th>اليوم</th><th>العمل المنجز</th><th>الساعات</th></tr>${own.map(r => `<tr><td>${esc(r[3])}</td><td>${esc(r[4])}</td><td>${esc(arNum(r[5]))}</td></tr>`).join('')}</table></div>`;
      }).join('') || '<p>لا يوجد حصاد لهذا الأسبوع.</p>');
    }).join('');
    pick.onchange = paint;
    paint();
  }

  btn.onclick = e => {
    e.preventDefault();
    if (!leave()) return;
    dirtyH = false; who = pin = '';
    view('harvestp'); scrollTo(0, 0); open(thisWeek());
  };
  // الانتقال لصفحة أخرى مع تعديلات غير محفوظة يطلب التأكيد
  document.addEventListener('click', e => {
    if (dlg.hidden || !dirtyH || !e.target.closest('[data-home],[data-plan],[data-u]:not(small),.hsd .acts .btn')) return;
    if (leave()) dirtyH = false; else { e.preventDefault(); e.stopPropagation(); }
  }, true);
  // عند مغادرة الصفحة لا يبقى الرقم السري ولا البيانات
  new MutationObserver(() => {
    btn.toggleAttribute('aria-current', !dlg.hidden);
    if (dlg.hidden) { who = pin = ''; data = null; dirtyH = false; dlg.innerHTML = ''; }
  }).observe(dlg, {attributes: true, attributeFilter: ['hidden']});
  addEventListener('beforeunload', e => { if (dirtyH) e.preventDefault(); });
})();

// الأيقونة تظهر بعد الدخول، ولمكتب إشراف الداخل فقط
(function () {
  const plan = document.querySelector('.hsd [data-plan]');
  const show = () => $('hbtn').hidden = !token || office !== 'd';
  new MutationObserver(show).observe($('pt'), {childList: true});
  new MutationObserver(show).observe(plan, {attributes: true, attributeFilter: ['hidden']});
  show();
})();
