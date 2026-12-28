// الخطط التشغيلية للوحدات — ملف الخادم (Google Apps Script)
var UNITS = ['وحدة المقاصف','وحدة شؤون الدارسات','وحدة الإشراف التربوي','وحدة الإشراف الإداري','وحدة تحفيظ الصغار','وحدة الاختبارات'];
var BOSS = 'مديرة مكتب إشراف الداخل';
var HEAD = ['الوحدة','المهمة','اليوم','التاريخ الميلادي','التاريخ الهجري','المكلف بالمهمة','مكان الإقامة','عدد الساعات','المستهدف'];

// شغّلي هذه الدالة مرة واحدة من داخل المحرر
function setup() {
  sheet('القوائم'); sheet('المسودات');
  var ss = SpreadsheetApp.getActive();
  if (!ss.getSheetByName('المستخدمين')) {
    var u = ss.insertSheet('المستخدمين');
    var rows = [['الوحدة','الإيميل','كلمة المرور']].concat(UNITS.concat(BOSS).map(function (n) { return [n,'','']; }));
    u.getRange('A:C').setNumberFormat('@');
    u.getRange(1,1,rows.length,3).setValues(rows);
    u.setRightToLeft(true).setFrozenRows(1); u.setColumnWidths(1,3,220);
  }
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
    var unit = cache.get('t_' + q.token);
    if (!unit) return out({ error: 'انتهت الجلسة، سجلي الدخول من جديد', expired: true });
    if (q.action === 'load') {
      var draft = unit === BOSS ? [] : read(sheet('المسودات')).filter(function (r) { return r[0] === unit; });
      var rows = draft.length ? draft : read(sheet('الخطط')).filter(function (r) { return unit === BOSS || r[0] === unit; });
      return out({ rows: rows, draft: draft.length > 0, lists: lists() });
    }
    if (q.action === 'save' || q.action === 'draft') {
      if (unit === BOSS) return out({ error: 'حساب المديرة للاطلاع فقط' });
      var lock = LockService.getScriptLock(); lock.waitLock(20000);
      try {
        var mine = q.rows.map(function (r) {
          return [unit].concat(r.slice(1, HEAD.length).map(function (v) { v = String(v || ''); return /^[=+\-@]/.test(v) ? "'" + v : v; }));
        });
        if (q.action === 'draft') write(sheet('المسودات'), unit, mine);
        else { write(sheet('الخطط'), unit, mine); write(sheet('المسودات'), unit, []); }
      } finally { lock.releaseLock(); }
      return out({ ok: true });
    }
    return out({ error: 'طلب غير معروف' });
  } catch (err) { return out({ error: 'تعذر تنفيذ الطلب: ' + err.message }); }
}

function login(q, cache) {
  var email = String(q.email || '').trim().toLowerCase(), key = 'f_' + q.unit + email;
  var fails = Number(cache.get(key) || 0);
  if (fails >= 5) return { error: 'محاولات كثيرة، انتظري ١٠ دقائق' };
  var ok = SpreadsheetApp.getActive().getSheetByName('المستخدمين').getDataRange().getDisplayValues().slice(1).some(function (r) {
    return r[0].trim() === q.unit && email && r[1].trim().toLowerCase() === email && r[2] && r[2] === String(q.password);
  });
  if (!ok) { cache.put(key, String(fails + 1), 600); return { error: 'الإيميل أو كلمة المرور غير صحيحة' }; }
  var token = Utilities.getUuid(); cache.put('t_' + token, q.unit, 21600);
  return { token: token };
}
function read(s) { return s.getDataRange().getDisplayValues().slice(1).filter(function (r) { return r[0]; }); }
function write(s, unit, mine) {
  var all = read(s).filter(function (r) { return r[0] !== unit; }).concat(mine);
  if (all.length) s.getRange(2,1,all.length,HEAD.length).setNumberFormat('@').setValues(all);
  var extra = s.getLastRow() - 1 - all.length;
  if (extra > 0) s.getRange(all.length + 2, 1, extra, HEAD.length).clearContent();
}
// تُنشئ الورقة تلقائياً إن لم تكن موجودة
function sheet(name) {
  var ss = SpreadsheetApp.getActive(), s = ss.getSheetByName(name);
  if (s) return s;
  s = ss.insertSheet(name);
  var rows = [HEAD];
  if (name === 'القوائم') {
    var places = ['المكتب','مكتب إشراف الداخل','عن بعد','زيارة ميدانية في المراكز','مقر مؤسسة الإخلاص'];
    var hours = ['ربع ساعة','نصف ساعة','ساعة','ساعتان','٣ ساعات','٤ ساعات','٥ ساعات','مرن حسب الحاجة','—'];
    rows = [['مكان الإقامة','عدد الساعات']].concat(hours.map(function (h, i) { return [places[i] || '', h]; }));
  }
  s.getRange(1,1,s.getMaxRows(),rows[0].length).setNumberFormat('@');
  s.getRange(1,1,rows.length,rows[0].length).setValues(rows);
  s.setRightToLeft(true).setFrozenRows(1);
  return s;
}
function lists() {
  var v = sheet('القوائم').getDataRange().getDisplayValues().slice(1);
  function col(i) { return v.map(function (r) { return String(r[i] || '').trim(); }).filter(String); }
  return { places: col(0), hours: col(1) };
}
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
