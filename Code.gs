// الخطط التشغيلية للوحدات — ملف الخادم (Google Apps Script)
var UNITS = ['وحدة المقاصف','وحدة شؤون الدارسات','وحدة الإشراف التربوي','وحدة الإشراف الإداري','وحدة تحفيظ الصغار','وحدة الاختبارات','وحدة شؤون الموظفات'];
var BOSS = 'مديرة مكتب إشراف الداخل';
var SEC = 'السكرتاريا';
var MGR = 'مديرة شؤون المكاتب';
var OFFICE = 'مكتب إشراف الداخل';
var HEAD = ['الوحدة','المهمة','اليوم','التاريخ الميلادي','التاريخ الهجري','المكلف بالمهمة','مكان الإقامة','عدد الساعات','المستهدف'];

// شغّلي هذه الدالة مرة واحدة من داخل المحرر
function setup() {
  sheet('القوائم'); sheet('المسودات'); sheet('الاعتمادات'); sheet('الملاحظات');
  var ss = SpreadsheetApp.getActive();
  if (!ss.getSheetByName('المستخدمين')) {
    var u = ss.insertSheet('المستخدمين');
    var rows = [['الوحدة','الإيميل','كلمة المرور']].concat(UNITS.concat(BOSS, MGR).map(function (n) { return [n,'','']; }));
    u.getRange('A:C').setNumberFormat('@');
    u.getRange(1,1,rows.length,3).setValues(rows);
    u.setRightToLeft(true).setFrozenRows(1); u.setColumnWidths(1,3,220);
  }
  users(); listsSheet_(); heldSheet_();
  if (!ss.getSheetByName('الخطط')) {
    var p = ss.insertSheet('الخطط');
    p.getRange('A:I').setNumberFormat('@');
    p.getRange(1,1,1,HEAD.length).setValues([HEAD]);
    p.setRightToLeft(true).setFrozenRows(1);
    // مهام وحدة المقاصف من النموذج المرفق (التواريخ تُعبأ من الموقع)
    var F='أ. فاطمة الكثيري', R='أ. رحمة خوتاني', H='أ. هناء الحمياني', O='المكتب', I='مكتب إشراف الداخل', M='مسؤولات المقاصف', W='وحدة المقاصف', X='مرن حسب الحاجة', T='٣ ساعات', N='نصف ساعة', A=F+'، '+R, ALL=A+'، '+H;
    var t = [
      ['اجتماع وحدة المقاصف',F,O,N,'أعضاء الوحدة'],
      ['تجهيز الملفات ورفعها على موقع المديرة',R,I,T,M],
      ['تسليم التقرير الختامي للدورة الصيفية',A,I,T,I],
      ['ترشيح مسؤولات المقاصف',F,O,T,I],
      ['حصر أعداد المراكز',F,O,T,I],
      ['الاجتماع الأول لمسؤولات المقاصف',F,'عن بعد',N,M],
      ['توثيق محاضر الاجتماعات',R,I,T,M],
      ['استقبال طلبات المقاصف للمراكز',F,O,X,'المقاصف'],
      ['استلام التعهد والمهام لمسؤولات المقاصف',R+'، '+H,O,T,W],
      ['إنشاء جدول الزيارات الميدانية الخاص برئيسة الوحدة',R+'، '+F,O,T,'رئيسة وحدة المقاصف'],
      ['الإشراف على المراكز',F+'، '+H,'زيارة ميدانية في المراكز',X,'جميع المقاصف'],
      ['توثيق تقارير الزيارة',H+'، '+R,I,X,W],
      ['جدول بتواريخ الزيارات الميدانية',H+'، '+R,I,X,W],
      ['جرد الفواتير وإبلاغ المديرات بالمستحق كامل',F,O,T,W],
      ['الاجتماع الثاني لمسؤولات المقاصف',A,'عن بعد',N,M],
      ['استلام مبالغ مبيعات المقاصف',F,I,X,W],
      ['استلام سجل البيع اليومي واستلام بيان الفواتير',ALL,O,T,W],
      ['تسليم المكافآت ورسوم حفل تحفيظ الصغار',F,O,T,M],
      ['التسديد للمؤسسة',F,'مقر مؤسسة الإخلاص','—','مؤسسة الإخلاص'],
      ['مراجعة رفع الأعمال الختامية إلكترونياً',ALL,O,T,W],
      ['تسليم الأرباح',F,I,'—','مديرة مكتب إشراف الداخل']];
    p.getRange(2,1,t.length,HEAD.length).setValues(t.map(function (r) { return [W,r[0],'','','',r[1],r[2],r[3],r[4]]; }));
  }
}

function doPost(e) {
  try {
    var q = JSON.parse(e.postData.contents), cache = CacheService.getScriptCache();
    if (q.action === 'login') return out(login(q, cache));
    if (q.action === 'pushFetch') return out(pushFetch_(q.endpoint));
    var props = PropertiesService.getScriptProperties();
    if (q.action === 'logout') { props.deleteProperty('t_' + q.token); cache.remove('t_' + q.token); return out({ ok: true }); }
    // الجلسة محفوظة دائماً حتى تضغط المستخدمة «خروج»
    var stored = props.getProperty('t_' + q.token), unit = stored || cache.get('t_' + q.token);
    if (!unit) return out({ error: 'انتهت الجلسة، سجلي الدخول من جديد', expired: true });
    // تُكتب فقط للجلسات القديمة المحفوظة في الكاش: الكتابة في كل طلب تبطئ الخادم
    if (!stored) props.setProperty('t_' + q.token, unit);
    if (q.action === 'changePw') return out(changePw_(q, unit, cache));
    if (q.action === 'pushKey') return out({ pub: vapid_().pub });
    if (q.action === 'pushSub') return out(pushSub_(q.endpoint, unit));
    if (q.action === 'load') return out(load_(unit));
    if (q.action === 'harvest') return out(harvest_(unit, q));
    if (q.action === 'harvestPin') return out(harvestPin_(unit, q));
    if (q.action === 'harvestSave') return out(harvestSave_(unit, q));
    if (q.action === 'members') {
      if (UNITS.indexOf(unit) < 0) return out({ error: 'هذا الحساب للاطلاع فقط' });
      var ml = LockService.getScriptLock(); ml.waitLock(20000);
      try {
        var old = membersOf_(unit);
        var list = (q.members || []).map(function (m) {
          var name = safe(String(m.name || '').trim()), title = safe(String(m.title || '').trim());
          var was = old.filter(function (o) { return o[1] === name; })[0] || [];
          return [unit, name, title, was[3] || '', was[4] || '', was[5] || ''];
        }).filter(function (m) { return m[1]; });
        write(membersSheet_(), unit, list, 6);
      } finally { ml.releaseLock(); }
      return out({ members: membersOf_(unit) });
    }
    if (q.action === 'note') {
      var to = String(q.to || ''), text = String(q.text || '').trim().slice(0, 2000);
      if (!seeAll(unit)) return out({ error: 'ليست لديك صلاحية إرسال الملاحظات' });
      if (UNITS.indexOf(to) < 0 || to === unit || !text) return out({ error: 'اختاري الوحدة واكتبي الملاحظة' });
      var lk = LockService.getScriptLock(); lk.waitLock(20000);
      try { sheet('الملاحظات').appendRow([to, Utilities.formatDate(new Date(), 'Asia/Riyadh', 'yyyy-MM-dd'), unit, safe(text), 'لا']); SpreadsheetApp.flush(); bump_('الملاحظات'); }
      finally { lk.releaseLock(); }
      try { notify([to], 'ملاحظة واردة', 'وصلتكم ملاحظة من ' + (unit === MGR ? MGR : OFFICE)); } catch (err) { console.error(err); }
      return out({ ok: true });
    }
    if (q.action === 'notes' || q.action === 'sent') CACHE_ = true;
    if (q.action === 'notes') return out({ notes: notes_().filter(function (n) { return n.to === unit; }).reverse() });
    if (q.action === 'sent') {
      if (!seeAll(unit)) return out({ error: 'ليست لديك صلاحية الاطلاع' });
      return out({ notes: notes_().reverse() });
    }
    if (q.action === 'ack') {
      var lk2 = LockService.getScriptLock(); lk2.waitLock(20000);
      try {
        var n = notes_().filter(function (x) { return x.id === Number(q.id) && x.to === unit; })[0];
        if (!n) return out({ error: 'الملاحظة غير موجودة' });
        var day = Utilities.formatDate(new Date(), 'Asia/Riyadh', 'yyyy-MM-dd'), ns = sheet('الملاحظات');
        ns.getRange(1, 6).setValue('تاريخ الاطلاع');
        ns.getRange(n.id, 5).setValue('نعم');
        ns.getRange(n.id, 6).setNumberFormat('@').setValue(day);
        SpreadsheetApp.flush(); bump_('الملاحظات');
      } finally { lk2.releaseLock(); }
      return out({ seen: day });
    }
    if (q.action === 'save' || q.action === 'draft' || q.action === 'approve') {
      if (UNITS.indexOf(unit) < 0) return out({ error: 'هذا الحساب للاطلاع فقط' });
      if (!(q.rows instanceof Array) || q.rows.length > 1000) return out({ error: 'بيانات غير صالحة' });
      var rev;
      var lock = LockService.getScriptLock(); lock.waitLock(20000);
      try {
        var mine = q.rows.map(function (r) { return [unit].concat(r.slice(1, 11).map(safe)); });
        if (q.rev && q.rev !== rev_(unit) && plain11_(current_(unit)) !== plain11_(mine)) {
          CACHED_.forEach(bump_);
          return out({ error: 'عُدّلت الخطة من جهاز آخر', conflict: true });
        }
        var approved = false, pending = false, first = false;
        var was = read(sheet('الاعتمادات')).some(function (r) { return r[0] === unit; });
        if (q.action === 'draft') write(sheet('المسودات'), unit, mine, 11);
        else {
          var plain = function (rows) { return JSON.stringify(rows.map(function (r) { return r.slice(0, HEAD.length).map(function (v) { return String(v).replace(/^'/, ''); }); })); };
          var changed = plain(read(sheet('الخطط')).filter(function (r) { return r[0] === unit; })) !== plain(mine);
          var signs = [];
          if (q.action === 'approve') {
            var day = Utilities.formatDate(new Date(), 'Asia/Riyadh', 'yyyy-MM-dd');
            signs = (q.signs || []).map(function (x) {
              var name = String(x.name || '').trim(), title = String(x.title || '').trim(), img = String(x.img || '');
              if (!name || !title || img.length > 49000 || !/^data:image\/(png|jpeg);base64,[A-Za-z0-9+\/=]+$/.test(img)) throw new Error('بيانات التوقيع غير مكتملة');
              return [unit, safe(name), safe(title), img, day, String(Math.min(220, Math.max(60, Number(x.size) || 110)))];
            });
            if (!mine.length || !signs.length) throw new Error('لا يمكن اعتماد خطة بدون مهام أو توقيع');
          }
          // لا يُعتمد مكان محجوز لوحدة أخرى في نفس التاريخ (الفحص داخل القفل فلا تسبق إحداهما الأخرى)
          if (q.action === 'approve') {
            var bad = clash_(mine, busy_(unit));
            if (bad) throw new Error(bad);
          }
          // تعديل خطة معتمدة يبقى مسودة، وتظل النسخة المعتمدة ظاهرة حتى يُعاد الاعتماد
          pending = was && changed && q.action === 'save';
          first = !was && signs.length > 0;
          if (pending) write(sheet('المسودات'), unit, mine, 11);
          else {
          var a = sheet('الاعتمادات');
          // تُحدَّث الحجوزات قبل إلغاء الاعتماد وقبل الكتابة فوق الخطة القديمة
          if (changed || signs.length) hold_(unit, mine, signs.length > 0);
          if (!a.getRange(1,6).getValue()) a.getRange(1,6).setValue('حجم التوقيع');
          // تُحفظ التواقيع قبل إلغاء الاعتماد حتى لا تُطلب من جديد
          if (changed || signs.length) {
            remember_(unit, signs.length ? signs : read(a).filter(function (r) { return r[0] === unit; }));
            write(a, unit, [], 6);
          }
          sheet('الخطط').getRange(1,10,1,2).setValues([['الإنجاز','سبب عدم التنفيذ']]);
          write(sheet('الخطط'), unit, mine, 11); write(sheet('المسودات'), unit, [], 11);
          if (signs.length) write(a, unit, signs, 6);
          approved = read(a).some(function (r) { return r[0] === unit; });
          }
          if (pending) approved = true;
        }
        SpreadsheetApp.flush(); rev = rev_(unit);
      } finally { lock.releaseLock(); }
      if (first) try { notifyApproval(unit); } catch (err) { console.error(err); }
      return out({ ok: true, rev: rev, approved: approved, pending: pending, busy: busy_(unit), members: q.action === 'approve' ? membersOf_(unit) : undefined });
    }
    return out({ error: 'طلب غير معروف' });
  } catch (err) { return out({ error: 'تعذر تنفيذ الطلب: ' + err.message }); }
}

// ===== الحصاد الأسبوعي =====
// ورقة «الحصاد»: الوحدة، الأسبوع (تاريخ الأحد)، الموظفة، اليوم، العمل المنجز، عدد الساعات، ملاحظات
function harvestSheet_() {
  var ss = SpreadsheetApp.getActive(), s = ss.getSheetByName('الحصاد');
  if (s) {
    // ورقة قديمة: يضاف لها عمود الملاحظات مرة واحدة
    if (!s.getRange(1,7).getValue()) s.getRange(1,7).setValue('ملاحظات');
    return s;
  }
  s = ss.insertSheet('الحصاد');
  s.getRange(1,1,s.getMaxRows(),7).setNumberFormat('@');
  s.getRange(1,1,1,7).setValues([['الوحدة','الأسبوع','الموظفة','اليوم','العمل المنجز','عدد الساعات','ملاحظات']]);
  s.setRightToLeft(true).setFrozenRows(1); s.setColumnWidth(5,350);
  return s;
}
// ===== الأرقام السرية للحصاد =====
// ورقة «أرقام الحصاد»: الوحدة، الموظفة، الرمز المؤقت، الرمز السري (مشفّر)
// نسيت رقمها؟ احذفي صفها، فيُنشأ لها رمز مؤقت جديد
function pinSheet_() {
  var ss = SpreadsheetApp.getActive(), s = ss.getSheetByName('أرقام الحصاد');
  if (s) return s;
  s = ss.insertSheet('أرقام الحصاد');
  s.getRange(1,1,s.getMaxRows(),4).setNumberFormat('@');
  s.getRange(1,1,1,4).setValues([['الوحدة','الموظفة','الرمز المؤقت','الرمز السري (مشفّر)']]);
  s.setRightToLeft(true).setFrozenRows(1); s.setColumnWidths(1,4,200);
  return s;
}
function plainName_(v) { return String(v || '').replace(/^'/, '').trim(); }
function ensurePins_(unit) {
  // القفل يُؤخذ فقط إذا وُجدت موظفة بلا رمز
  var known = read(pinSheet_()).filter(function (r) { return r[0] === unit; }).map(function (r) { return plainName_(r[1]); });
  if (!membersOf_(unit).some(function (m) { var x = plainName_(m[1]); return x && known.indexOf(x) < 0; })) return;
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var s = pinSheet_(), have = read(s).filter(function (r) { return r[0] === unit; }).map(function (r) { return plainName_(r[1]); });
    membersOf_(unit).forEach(function (m) {
      var name = plainName_(m[1]);
      if (name && have.indexOf(name) < 0) { s.appendRow([unit, safe(name), String(Math.floor(100000 + Math.random() * 900000)), '']); have.push(name); }
    });
    SpreadsheetApp.flush();
  } finally { lock.releaseLock(); }
}
function hashPin_(unit, name, pin) {
  var p = PropertiesService.getScriptProperties(), salt = p.getProperty('hsalt');
  if (!salt) { salt = Utilities.getUuid(); p.setProperty('hsalt', salt); }
  return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, salt + '|' + unit + '|' + name + '|' + pin, Utilities.Charset.UTF_8));
}
// يرجع {setPin} لمن تدخل بالرمز المؤقت، و {ok} لمن رقمها صحيح
function checkPin_(unit, name, pin) {
  var cache = CacheService.getScriptCache(), key = 'hp_' + unit + name, fails = Number(cache.get(key) || 0);
  if (fails >= 5) return { error: 'محاولات كثيرة، انتظري ١٠ دقائق' };
  var rows = read(pinSheet_()), i = 0;
  for (; i < rows.length; i++) if (rows[i][0] === unit && plainName_(rows[i][1]) === name) break;
  var r = rows[i];
  if (r && pin) {
    // مفتاح الجهاز: يغني عن كتابة الرقم في نفس الجهاز، ويبطل إذا تغيّر الرقم
    var device = r[3] ? hashPin_(unit, name, 'device|' + r[3]) : '';
    if (r[3] ? (pin === device || r[3] === hashPin_(unit, name, pin)) : r[2] === pin) { cache.remove(key); return r[3] ? { ok: true, key: device } : { setPin: true, row: i + 2 }; }
  }
  cache.put(key, String(fails + 1), 600);
  return { error: 'الرقم السري غير صحيح' };
}
function harvestPin_(unit, q) {
  var name = plainName_(q.name), pin = String(q.newPin || '');
  if (!/^\d{4,6}$/.test(pin)) return { error: 'الرقم السري من ٤ إلى ٦ أرقام' };
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var c = checkPin_(unit, name, String(q.pin || ''));
    if (!c.setPin) return c.error ? c : { error: 'الرقم مفعّل من قبل' };
    pinSheet_().getRange(c.row, 3, 1, 2).setNumberFormat('@').setValues([['', hashPin_(unit, name, pin)]]);
    SpreadsheetApp.flush();
  } finally { lock.releaseLock(); }
  return { done: true };
}
// الوحدة لا ترى من حصادها إلا ما يخص صاحبة الرقم الصحيح
function harvest_(unit, q) {
  var week = String(q.week || ''), name = plainName_(q.name), editor = UNITS.indexOf(unit) > -1, open = false, key;
  if (editor) {
    ensurePins_(unit);
    if (name) {
      var c = checkPin_(unit, name, String(q.pin || ''));
      if (c.error) return c;
      if (c.setPin) return { setPin: true };
      open = true; key = c.key;
    }
  }
  // الأرشيف: كل الأسابيع السابقة للأسبوع المرسل
  CACHE_ = true;
  var archive = !!q.archive, rows = read(harvestSheet_()).filter(function (r) { return archive ? r[1] < week : r[1] === week; });
  var viewer = seeAll(unit);
  return { week: week, key: key, archive: archive,
    // أسماء موظفات الوحدات لقائمة البحث
    staff: viewer ? read(membersSheet_()).filter(function (r) { return !editor || r[0] !== unit; }).map(function (r) { return [r[0], plainName_(r[1])]; }) : null,
    rows: open ? rows.filter(function (r) { return r[0] === unit && plainName_(r[2]) === name; }) : [],
    all: viewer ? rows.filter(function (r) { return !editor || r[0] !== unit; }) : null };
}
// يستبدل حصاد موظفة واحدة في أسبوع واحد فقط، ولا يمس غيره
function harvestSave_(unit, q) {
  if (UNITS.indexOf(unit) < 0) return { error: 'هذا الحساب للاطلاع فقط' };
  var week = String(q.week || ''), name = plainName_(q.name);
  if (!/^\d{4}-\d\d-\d\d$/.test(week) || !name) return { error: 'اختاري اسم الموظفة' };
  var mine = (q.rows || []).slice(0, 100).map(function (r) {
    return [unit, week, safe(name), safe(r[0]), safe(String(r[1] || '').slice(0, 1000)), String(Math.min(24, Math.max(0, Number(r[2]) || 0))), safe(String(r[3] || '').slice(0, 300))];
  });
  var c = checkPin_(unit, name, String(q.pin || ''));
  if (!c.ok) return c.error ? c : { error: 'فعّلي رقمك السري أولاً' };
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var s = harvestSheet_();
    // تُعدَّل صفوف هذه الموظفة وحدها بدل إعادة كتابة الورقة كلها
    var last = s.getLastRow(), idx = [];
    if (last > 1) s.getRange(2,1,last - 1,3).getDisplayValues().forEach(function (r, i) { if (r[0] === unit && r[1] === week && r[2] === name) idx.push(i + 2); });
    bump_('الحصاد');
    var reuse = Math.min(idx.length, mine.length);
    for (var i = 0; i < reuse; i++) s.getRange(idx[i],1,1,7).setNumberFormat('@').setValues([mine[i]]);
    var rest = mine.slice(reuse);
    if (rest.length) {
      var at = s.getLastRow() + 1;
      if (at + rest.length - 1 > s.getMaxRows()) s.insertRowsAfter(s.getMaxRows(), rest.length);
      s.getRange(at,1,rest.length,7).setNumberFormat('@').setValues(rest);
    }
    for (var j = idx.length - 1; j >= reuse; j--) { if (s.getMaxRows() > 2) s.deleteRow(idx[j]); else s.getRange(idx[j],1,1,7).clearContent(); }
    SpreadsheetApp.flush(); bump_('الحصاد');
  } finally { lock.releaseLock(); }
  return { week: week, rows: mine };
}

// كل بيانات الصفحة في رد واحد
function load_(unit) {
  // كل ورقة تُقرأ مرة واحدة فقط أثناء التحميل
  MEMO_ = {}; CACHE_ = true;
  try { return build_(unit); } finally { MEMO_ = null; CACHE_ = false; }
}
function build_(unit) {
  var editor = UNITS.indexOf(unit) > -1;
  var draft = !editor ? [] : read(sheet('المسودات')).filter(function (r) { return r[0] === unit; });
  var saved = read(sheet('الخطط'));
  var rows = draft.length ? draft : saved.filter(function (r) { return r[0] === unit; });
  var appr = read(sheet('الاعتمادات')), all = seeAll(unit) ? saved : null;
  // المديرة والسكرتاريا لا تصلهم إلا الخطط المعتمدة
  if (!editor) {
    var ok = appr.map(function (r) { return r[0]; });
    if (all) all = all.filter(function (r) { return ok.indexOf(r[0]) > -1; });
  }
  if (!all) appr = appr.filter(function (r) { return r[0] === unit; });
  return { rev: editor ? rev_(unit) : undefined, busy: editor ? busy_(unit) : [], members: editor ? membersOf_(unit) : [], rows: rows, draft: draft.length > 0, lists: lists(), all: all, appr: appr,
    viewer: seeAll(unit), unread: editor ? notes_().filter(function (n) { return n.to === unit && !n.seen; }).length : 0 };
}

function login(q, cache) {
  var email = String(q.email || '').trim().toLowerCase(), key = 'f_' + q.unit + email;
  var fails = Number(cache.get(key) || 0);
  if (fails >= 5) return { error: 'محاولات كثيرة، انتظري ١٠ دقائق' };
  var ok = userRows_().slice(1).some(function (r) {
    return r[0].trim() === q.unit && email && r[1].trim().toLowerCase() === email && r[2] && r[2] === String(q.password);
  });
  if (!ok) { cache.put(key, String(fails + 1), 600); return { error: 'الإيميل أو كلمة المرور غير صحيحة' }; }
  var token = Utilities.getUuid(); PropertiesService.getScriptProperties().setProperty('t_' + token, q.unit);
  // تُرسل بيانات الصفحة مع الدخول فلا تحتاج طلباً ثانياً
  return { token: token, data: load_(q.unit) };
}
// تغيير كلمة المرور: تُكتب في ورقة المستخدمين وتُنهى جلسات القسم في الأجهزة الأخرى
function changePw_(q, unit, cache) {
  var email = String(q.email || '').trim().toLowerCase(), pw = String(q.password || ''), key = 'f_' + unit + email;
  var fails = Number(cache.get(key) || 0);
  if (fails >= 5) return { error: 'محاولات كثيرة، انتظري ١٠ دقائق' };
  if (pw.length < 4 || pw.charAt(0) === '=') return { error: 'كلمة المرور ٤ خانات على الأقل، ولا تبدأ بعلامة =' };
  var s = users(), rows = s.getDataRange().getDisplayValues(), found = false;
  for (var i = 1; i < rows.length; i++) {
    var r = rows[i];
    if (r[0].trim() === unit && email && r[1].trim().toLowerCase() === email && r[2] && r[2] === String(q.old)) {
      s.getRange(i + 1, 3).setNumberFormat('@').setValue(pw); found = true;
    }
  }
  if (!found) { cache.put(key, String(fails + 1), 600); return { error: 'الإيميل أو كلمة المرور الحالية غير صحيحة' }; }
  var props = PropertiesService.getScriptProperties(), all = props.getProperties();
  Object.keys(all).forEach(function (k) { if (k.indexOf('t_') === 0 && k !== 't_' + q.token && all[k] === unit) props.deleteProperty(k); });
  return { changed: true };
}
function membersSheet_() {
  var ss = SpreadsheetApp.getActive(), s = ss.getSheetByName('الأعضاء');
  if (s) return s;
  s = ss.insertSheet('الأعضاء');
  s.getRange(1,1,1,6).setValues([['الوحدة','الاسم','المسمى الوظيفي','التوقيع','حجم التوقيع','آخر من اعتمد']]);
  s.setRightToLeft(true).setFrozenRows(1);
  return s;
}
function membersOf_(unit) { return read(membersSheet_()).filter(function (r) { return r[0] === unit; }); }
// signs: الوحدة، الاسم، المسمى، التوقيع، التاريخ، الحجم
function remember_(unit, signs) {
  if (!signs.length) return;
  var list = membersOf_(unit);
  list.forEach(function (m) { m[5] = ''; });
  signs.forEach(function (x) {
    var m = list.filter(function (o) { return o[1] === String(x[1]).replace(/^'/, ''); })[0];
    if (!m) list.push(m = [unit, x[1]]);
    m[2] = x[2]; m[3] = x[3]; m[4] = x[5]; m[5] = 'نعم';
  });
  write(membersSheet_(), unit, list, 6);
}
// ورقة المستخدمين: تضيف عمود الصلاحية وصف السكرتاريا مرة واحدة
function users() {
  var s = SpreadsheetApp.getActive().getSheetByName('المستخدمين');
  if (s.getRange(1,4).getValue()) return addMgr_(s);
  var names = s.getDataRange().getDisplayValues().map(function (r) { return r[0].trim(); });
  if (names.indexOf(SEC) < 0) { s.appendRow([SEC,'','']); names.push(SEC); }
  s.getRange(1,4).setValue('الاطلاع على كل الخطط');
  s.getRange(2,4,s.getMaxRows() - 1,1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['نعم','لا'], true).build());
  names.forEach(function (n, i) { if (n === BOSS || n === SEC) s.getRange(i + 1,4).setValue('نعم'); });
  s.setColumnWidth(4,180);
  return addMgr_(s);
}
// تضيف صف مديرة شؤون المكاتب مرة واحدة، بنفس صلاحية الاطلاع
function addMgr_(s) {
  // صف وحدة شؤون الموظفات يُضاف مرة واحدة للورقة الموجودة
  var has = s.getDataRange().getDisplayValues().some(function (r) { return r[0].trim() === 'وحدة شؤون الموظفات'; });
  if (!has) s.appendRow(['وحدة شؤون الموظفات','','']);
  var found = s.getDataRange().getDisplayValues().some(function (r) { return r[0].trim() === MGR; });
  if (!found) { s.appendRow([MGR,'','']); s.getRange(s.getLastRow(),4).setValue('نعم'); }
  return s;
}
// ورقة المستخدمين تُقرأ مرة واحدة في الطلب
var USERS_ = null;
function userRows_() {
  if (USERS_) return USERS_;
  var v = SpreadsheetApp.getActive().getSheetByName('المستخدمين').getDataRange().getDisplayValues();
  // التهيئة (عمود الصلاحية وصف المديرة) تعمل فقط إذا كانت ناقصة
  var ready = v[0][3] && v.some(function (r) { return r[0].trim() === MGR; }) && v.some(function (r) { return r[0].trim() === 'وحدة شؤون الموظفات'; });
  return USERS_ = ready ? v : users().getDataRange().getDisplayValues();
}
function seeAll(unit) {
  return userRows_().slice(1).some(function (r) { return r[0].trim() === unit && String(r[3]).trim() === 'نعم'; });
}
// ===== التخزين المؤقت: للقراءة فقط، أما الكتابة فتقرأ من الورقة دائماً =====
var CACHE_ = false, CACHED_ = ['الخطط','المسودات','الاعتمادات','الأعضاء','القوائم','الحصاد','الملاحظات','الحجوزات'];
function ver_(n) { var c = CacheService.getScriptCache(), v = c.get('v_' + n); if (!v) { v = Utilities.getUuid(); c.put('v_' + n, v, 1800); } return v; }
function bump_(n) { CacheService.getScriptCache().put('v_' + n, Utilities.getUuid(), 1800); }
function disp_(s) {
  var name = s.getName();
  if (!CACHE_ || CACHED_.indexOf(name) < 0) return s.getDataRange().getDisplayValues();
  var c = CacheService.getScriptCache(), k = 'd_' + ver_(name), n = Number(c.get(k) || 0);
  if (n) {
    var keys = []; for (var i = 0; i < n; i++) keys.push(k + '_' + i);
    var got = c.getAll(keys);
    if (keys.every(function (x) { return got[x]; })) return JSON.parse(keys.map(function (x) { return got[x]; }).join(''));
  }
  var v = s.getDataRange().getDisplayValues(), parts = {}, m = 0;
  var text = JSON.stringify(v).replace(/[\ud800-\udfff]/g, function (ch) { return '\\u' + ch.charCodeAt(0).toString(16); });
  for (var p = 0; p < text.length; p += 30000) parts[k + '_' + m++] = text.slice(p, p + 30000);
  if (m <= 40) try { c.putAll(parts, 1800); c.put(k, String(m), 1800); } catch (e) {}
  return v;
}
// تعديل يدوي في الشيت يُبطل النسخة المؤقتة
function onEdit(e) { if (e && e.range) bump_(e.range.getSheet().getName()); }
// أضيفي لها مشغّلاً يدوياً: Triggers ← From spreadsheet ← On change (لحذف الصفوف)
function onSheetChange() { CACHED_.forEach(bump_); }
// ===== منع تعارض التعديلات بين الأجهزة =====
function plain11_(rows) { return JSON.stringify(rows.map(function (r) { var a = []; for (var i = 0; i < 11; i++) a.push(String(r[i] || '').replace(/^'/, '')); return a; })); }
function current_(unit) {
  var own = function (r) { return r[0] === unit; }, d = read(sheet('المسودات')).filter(own);
  return d.length ? d : read(sheet('الخطط')).filter(own);
}
function rev_(unit) { return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, plain11_(current_(unit)), Utilities.Charset.UTF_8)); }
var MEMO_ = null;
function read(s) {
  var k = MEMO_ && s.getName();
  if (MEMO_ && MEMO_[k]) return MEMO_[k];
  var rows = disp_(s).slice(1).filter(function (r) { return r[0]; });
  if (MEMO_) MEMO_[k] = rows;
  return rows;
}
// إشعار من لديهن صلاحية الاطلاع. المفاتيح في: Project Settings ← Script Properties
function notes_() {
  return disp_(sheet('الملاحظات'))
    .map(function (r, i) { return { id: i + 1, to: r[0], date: r[1], from: r[2], text: r[3], seen: r[5] || '' }; })
    .slice(1).filter(function (n) { return n.to; });
}
function notifyApproval(unit) {
  var to = users().getDataRange().getDisplayValues().slice(1)
    .filter(function (r) { return String(r[3]).trim() === 'نعم' && r[0].trim() !== unit; })
    .map(function (r) { return r[0].trim(); });
  notify(to, 'خطة معتمدة', 'أرسلت ' + unit + ' (' + OFFICE + ') خطتها بعد اعتمادها');
}
function safe(v) { v = String(v || ''); return /^[=+\-@]/.test(v) ? "'" + v : v; }
function write(s, unit, mine, n) {
  n = n || HEAD.length;
  // safe على كل الخلايا: صفوف الوحدات الأخرى لا تتحول إلى معادلات عند إعادة كتابتها
  var pad = function (r) { var row = r.slice(0, n); while (row.length < n) row.push(''); return row.map(safe); };
  var old = s.getDataRange().getDisplayValues().slice(1), rows = old.filter(function (r) { return r[0]; });
  var key = function (list) { return JSON.stringify(list.map(pad)); };
  if (key(rows.filter(function (r) { return r[0] === unit; })) === key(mine)) return;
  var all = rows.filter(function (r) { return r[0] !== unit; }).concat(mine).map(pad), i = 0;
  // يُكتب من أول صف تغيّر فقط
  while (i < all.length && i < old.length && JSON.stringify(all[i]) === JSON.stringify(pad(old[i]))) i++;
  var name = s.getName(); bump_(name);
  if (i < all.length) s.getRange(i + 2, 1, all.length - i, n).setNumberFormat('@').setValues(all.slice(i));
  var extra = s.getLastRow() - 1 - all.length;
  if (extra > 0) s.getRange(all.length + 2, 1, extra, n).clearContent();
  SpreadsheetApp.flush(); bump_(name);
  if (MEMO_) delete MEMO_[name];
}
// تُنشئ الورقة تلقائياً إن لم تكن موجودة
function sheet(name) {
  var ss = SpreadsheetApp.getActive(), s = ss.getSheetByName(name);
  if (s) return s;
  s = ss.insertSheet(name);
  var rows = [name === 'الملاحظات' ? ['الوحدة','التاريخ','من','الملاحظة','مقروءة'] : name === 'الاعتمادات' ? ['الوحدة','الاسم','المسمى الوظيفي','التوقيع','تاريخ الاعتماد','حجم التوقيع'] : HEAD];
  if (name === 'القوائم') {
    var places = ['المكتب','مكتب إشراف الداخل','عن بعد','زيارة ميدانية في المراكز','مقر مؤسسة الإخلاص'];
    rows = [['مكان الإقامة']].concat(places.map(function (p) { return [p]; }));
  }
  s.getRange(1,1,s.getMaxRows(),rows[0].length).setNumberFormat('@');
  s.getRange(1,1,rows.length,rows[0].length).setValues(rows);
  s.setRightToLeft(true).setFrozenRows(1);
  return s;
}
var EXCL = 'لا يتكرر بنفس التاريخ';
// ورقة «القوائم»: تضيف عمود (نعم/لا) بجانب الأماكن مرة واحدة
function listsSheet_() {
  var s = sheet('القوائم'), last = Math.max(1, s.getLastColumn());
  if (s.getRange(1,1,1,last).getDisplayValues()[0].indexOf(EXCL) > -1) return s;
  var col = last + 1;
  s.getRange(1, col).setValue(EXCL);
  s.getRange(2, col, s.getMaxRows() - 1, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['نعم','لا'], true).build());
  s.setColumnWidth(col, 190);
  return s;
}
// القوائم تُقرأ مرة واحدة في الطلب
var LISTS_ = null;
function lists() {
  if (LISTS_) return LISTS_;
  var v = disp_(sheet('القوائم'));
  if (v[0].indexOf(EXCL) < 0) v = listsSheet_().getDataRange().getDisplayValues();
  var col = v[0].indexOf(EXCL);
  var rows = v.slice(1).filter(function (r) { return String(r[0]).trim(); });
  var name = function (r) { return String(r[0]).trim(); };
  return LISTS_ = { places: rows.map(name), exclusive: rows.filter(function (r) { return String(r[col]).trim() === 'نعم'; }).map(name) };
}
// ===== حجز الأماكن =====
// توحيد الكتابة: «قاعة التدريب» و«قاعه التدريب» مكان واحد
function norm_(v) {
  return String(v || '').replace(/^'/, '').replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/\s+/g, ' ').trim();
}
function span_(v) { var d = String(v).match(/\d{4}-\d\d-\d\d/g); return d ? [d[0], d[d.length - 1]] : null; }
// ورقة «الحجوزات»: تحفظ حجز الوحدة إذا عدّلت خطتها المعتمدة ولم تغيّر المكان أو التاريخ
function heldSheet_() {
  var ss = SpreadsheetApp.getActive(), s = ss.getSheetByName('الحجوزات');
  if (s) return s;
  s = ss.insertSheet('الحجوزات');
  s.getRange(1,1,1,3).setValues([['الوحدة','التاريخ','المكان']]);
  s.setRightToLeft(true).setFrozenRows(1);
  return s;
}
// mine صفوف الخطة الجديدة: الوحدة، المهمة، اليوم، التاريخ، الهجري، المكلف، المكان...
function hold_(unit, mine, approving) {
  var own = function (r) { return r[0] === unit; };
  var key = function (date, place) { return String(date).replace(/^'/, '') + '|' + norm_(place); };
  var keep = [];
  // عند الاعتماد تكفي الخطة المعتمدة نفسها
  if (!approving) {
    var prev = read(sheet('الاعتمادات')).some(own)
      ? read(sheet('الخطط')).filter(own).map(function (r) { return [unit, r[3], r[6]]; })
      : read(heldSheet_()).filter(own);
    var now = mine.map(function (r) { return key(r[3], r[6]); });
    keep = prev.filter(function (r) { return span_(r[1]) && norm_(r[2]) && now.indexOf(key(r[1], r[2])) > -1; });
  }
  write(heldSheet_(), unit, keep, 3);
}
// ما حجزته الوحدات الأخرى من الأماكن المحددة: خططها المعتمدة + الحجوزات المحفوظة
function busy_(unit) {
  var excl = lists().exclusive.map(norm_);
  if (!excl.length) return [];
  var ok = read(sheet('الاعتمادات')).map(function (r) { return r[0]; });
  var booked = read(sheet('الخطط')).filter(function (r) { return ok.indexOf(r[0]) > -1; })
    .map(function (r) { return [r[0], r[3], r[6]]; }).concat(read(heldSheet_()));
  return booked.filter(function (r) { return r[0] !== unit && span_(r[1]) && excl.indexOf(norm_(r[2])) > -1; })
    .map(function (r) { var d = span_(r[1]); return { unit: r[0], from: d[0], to: d[1], place: r[2] }; });
}
function clash_(mine, busy) {
  for (var i = 0; i < mine.length; i++) {
    var d = span_(mine[i][3]), place = norm_(mine[i][6]);
    if (!d) continue;
    var b = busy.filter(function (x) { return norm_(x.place) === place && x.from <= d[1] && d[0] <= x.to; })[0];
    if (b) return 'المكان «' + b.place + '» غير متاح بتاريخ ' + (b.from > d[0] ? b.from : d[0]) + '، حجزته ' + b.unit;
  }
  return '';
}
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
