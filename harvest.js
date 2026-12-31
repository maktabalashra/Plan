// ===== الحصاد الأسبوعي: سجل مستقل لكل موظفة داخل وحدتها =====
(function () {
  const DAYS = ['الأحد','الإثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
  const ICON = svg('M4 5h16v16H4zM4 10h16M8 3v4M16 3v4M8 15l3 3 5-5', 'class="bi"');
  const style = document.createElement('style');
  style.textContent = '#hdlg{width:min(720px,96vw);max-height:92vh;border:0;border-radius:16px;padding:16px;margin:auto}#hdlg h2,#hdlg h3{color:var(--primary);margin:10px 0 6px}.hwk{display:flex;gap:8px;align-items:center;justify-content:space-between;text-align:center;font-weight:700}.hwk button,#hdlg .del{padding:8px 12px}.hrow{display:grid;grid-template-columns:110px 1fr auto auto;gap:8px;align-items:center;margin:8px 0;padding-bottom:8px;border-bottom:1px solid var(--line)}#hdlg .hrow select,#hdlg .hrow textarea,#hdlg .hrow input{margin:0;padding:8px}.hrow textarea{min-height:44px;resize:vertical}.hh{display:flex;gap:4px;align-items:center}#hdlg .hh input{width:64px;text-align:center}.hh button{width:32px;height:38px;border:0;border-radius:8px;background:#f3e9e4;color:var(--primary);cursor:pointer}@media(max-width:600px){.hrow{grid-template-columns:1fr auto}.hrow textarea{grid-column:1/-1;order:-1}.hrow select{grid-column:1/-1;order:-2}}@media print{#hdlg,#hbtn{display:none!important}}';
  document.head.append(style);

  const btn = document.createElement('button');
  btn.type = 'button'; btn.id = 'hbtn'; btn.className = 'btn';
  btn.innerHTML = ICON + 'الحصاد الأسبوعي';
  document.querySelector('#plan .bar').prepend(btn);

  const dlg = document.createElement('dialog');
  dlg.id = 'hdlg';
  document.body.append(dlg);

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
      if (!token) return dlg.close();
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
      <div id="hbody">جارٍ التحميل…</div>
      <button type="button" class="btn light" id="hclose">إغلاق</button>`;
    dlg.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { if (leave()) open(shift(week, Number(b.dataset.w))); });
    dlg.querySelector('#hclose').onclick = () => { if (leave()) { dirtyH = false; dlg.close(); } };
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
    box.innerHTML = `<h3>${esc(who)}</h3><button type="button" class="del" id="hout">خروج من حصادي</button><div id="hrows"></div>
      <button type="button" class="btn light" id="hadd">+ إضافة عمل</button>
      <p><b id="htotal"></b></p><button type="button" class="btn" id="hsave">حفظ الحصاد</button> <span id="hmsg" role="status"></span>`;
    const q = s => box.querySelector(s), list = q('#hrows');
    const total = () => q('#htotal').textContent = 'مجموع الساعات: ' + arNum([...list.querySelectorAll('input')].reduce((t, i) => t + (Number(i.value) || 0), 0));
    const touch = () => { dirtyH = true; q('#hmsg').textContent = ''; total(); };
    const add = r => {
      const row = document.createElement('div');
      row.className = 'hrow';
      row.innerHTML = `<select aria-label="اليوم">${DAYS.map(d => `<option${r && r[3] === d ? ' selected' : ''}>${d}</option>`).join('')}</select>
        <textarea aria-label="العمل المنجز" placeholder="العمل المنجز" rows="1" maxlength="1000">${esc(r && r[4])}</textarea>
        <span class="hh"><button type="button" data-n="0.5" aria-label="زيادة الساعات">▲</button><input type="number" min="0" max="24" step="0.5" inputmode="decimal" aria-label="عدد الساعات" placeholder="ساعات" value="${esc(r && r[5])}"><button type="button" data-n="-0.5" aria-label="إنقاص الساعات">▼</button></span>
        <button type="button" class="del">حذف</button>`;
      const hours = row.querySelector('input');
      row.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { hours.value = Math.min(24, Math.max(0, (Number(hours.value) || 0) + Number(b.dataset.n))); touch(); });
      row.querySelector('.del').onclick = () => { row.remove(); touch(); };
      row.oninput = touch;
      list.append(row);
    };
    q('#hout').onclick = () => { if (!leave()) return; who = pin = ''; dirtyH = false; draw(); };
    q('#hadd').onclick = () => { add(); touch(); };
    q('#hsave').onclick = async () => {
      const rows = [...list.children].map(d => [d.querySelector('select').value, d.querySelector('textarea').value.trim(), d.querySelector('input').value])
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
        if (!token) return dlg.close();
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
        if (!token) return dlg.close();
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

  btn.onclick = () => { who = pin = ''; dlg.showModal(); open(thisWeek()); };
  // الرقم لا يبقى بعد إغلاق الحصاد
  dlg.addEventListener('close', () => { who = pin = ''; data = null; dlg.innerHTML = ''; });
  dlg.addEventListener('cancel', e => { if (!leave()) e.preventDefault(); else dirtyH = false; });
  addEventListener('beforeunload', e => { if (dirtyH) e.preventDefault(); });
})();

// الحصاد لمكتب إشراف الداخل فقط: الزر يختفي في الحوية، حتى عند التبديل بين المكتبين
(function () {
  const show = () => $('hbtn').hidden = office !== 'd';
  new MutationObserver(show).observe($('pt'), {childList: true});
  show();
})();
