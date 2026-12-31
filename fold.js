// طيّ أيقونات كل مكتب: تنفتح وتنقفل بالضغط على اسمه
(function () {
  const style = document.createElement('style');
  style.textContent = '.folded{display:none!important}.fold{cursor:pointer;user-select:none}.fold::after{content:" ▾"}.fold[aria-expanded="false"]::after{content:" ◂"}.hsd small.fold{font-size:15px;padding-block:12px}.wrap>.grp-t.fold{background:#fff;border:1px solid #e6dcd6;border-radius:12px;padding:16px;font-size:18px;color:#6b1b2b}';
  document.head.append(style);
  function fold(head, items) {
    const set = open => { head.setAttribute('aria-expanded', open); items.forEach(e => e.classList.toggle('folded', !open)); };
    head.classList.add('fold'); head.tabIndex = 0; head.setAttribute('role', 'button');
    head.onclick = () => set(head.getAttribute('aria-expanded') !== 'true');
    head.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); head.onclick(); } };
    set(false);
  }
  // القائمة الجانبية
  document.querySelectorAll('.hsd nav small').forEach(head => {
    const items = [];
    for (let e = head.nextElementSibling; e && e.tagName === 'A' && e.dataset.u !== 'مديرة شؤون المكاتب'; e = e.nextElementSibling) items.push(e);
    fold(head, items);
  });
  // الصفحة الرئيسية
  ['units', 'units-h'].forEach(id => { const grid = document.getElementById(id); fold(grid.previousElementSibling, [grid]); });
})();

// زر القائمة في الجوال
(function () {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'menu-btn'; b.textContent = '☰';
  b.setAttribute('aria-label', 'القائمة'); b.setAttribute('aria-expanded', 'false');
  document.body.append(b);
  const set = open => { document.body.classList.toggle('menu-open', open); b.setAttribute('aria-expanded', open); };
  // مرحلة الالتقاط: حتى تنقفل القائمة ولو أوقف عنصرٌ آخر انتشار الضغطة
  document.addEventListener('click', e => {
    if (e.target === b) return set(!document.body.classList.contains('menu-open'));
    if (!e.target.closest('.hsd') || e.target.closest('a,button')) set(false);
  }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
})();

// رموز مرسومة لأزرار الموقع
(function () {
  const ICON = {
    'خروج': 'M10 4H5v16h5M9 12h11M16 8l4 4-4 4',
    'تغيير كلمة المرور': 'M6 11h12v9H6zM8 11V8a4 4 0 018 0v3',
    'إرسال ملاحظات': 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3',
    'إرسال': 'M21 3L10 14M21 3l-7 18-4-7-7-4z',
    'متابعة الملاحظات المرسلة': 'M2 12c5-9 15-9 20 0-5 9-15 9-20 0zM12 9a3 3 0 100 6 3 3 0 000-6z',
    'إضافة': 'M12 5v14M5 12h14',
    'تحميل PDF': 'M12 4v11M7 11l5 5 5-5M5 20h14',
    'اعتماد': 'M5 13l5 5L19 7',
    'تم الاطلاع': 'M5 13l5 5L19 7',
    'حفظ': 'M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6',
    'إغلاق': 'M6 6l12 12M18 6L6 18',
    'إلغاء': 'M6 6l12 12M18 6L6 18',
    'حذف': 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',
    'مسح': 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',
    'بطاقات': 'M4 4h16v7H4zM4 13h16v7H4z',
    'جدول': 'M4 5h16v14H4zM4 10h16M10 5v14'
  };
  const style = document.createElement('style');
  style.textContent = '.ic{width:18px;height:18px;flex:none;display:inline-block;vertical-align:-4px;margin-inline-end:6px}.hsd .acts .btn,.hsd .acts #ap{display:flex;align-items:center}.hsd .acts .ic{width:21px;height:21px;margin:0}';
  document.head.append(style);
  // الأطول أولاً حتى لا تأخذ «إرسال ملاحظات» رمز «إرسال»
  const names = Object.keys(ICON).sort((a, b) => b.length - a.length);
  function paint() {
    document.querySelectorAll('button:not(.tile):not(.menu-btn):not([data-s]):not([data-c])').forEach(b => {
      if (b.querySelector('svg')) return;
      const text = b.textContent.replace(/^[\s✔✓✍▤▦+]+/, '');
      const name = names.find(n => text.startsWith(n));
      if (!name) return;
      b.textContent = text;
      b.insertAdjacentHTML('afterbegin', '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + ICON[name] + '"/></svg>');
    });
  }
  paint();
  let due = 0;
  new MutationObserver(() => { due = due || requestAnimationFrame(() => { due = 0; paint(); }); }).observe(document.body, {childList: true, subtree: true});
})();

// اللابتوب: «إخفاء القائمة» أسفلها، وزر ☰ يرجّعها
(function () {
  const side = document.querySelector('.hsd'), show = document.querySelector('.menu-btn');
  const hide = document.createElement('button');
  hide.type = 'button'; hide.className = 'hide-btn'; hide.textContent = 'إخفاء القائمة';
  side.append(hide);
  const set = off => { document.body.classList.toggle('side-off', off); try { localStorage.setItem('side', off ? 'off' : ''); } catch (e) {} };
  hide.onclick = () => set(true);
  show.addEventListener('click', () => set(false));
  document.addEventListener('click', e => { if (e.target === show) set(false); }, true);
  try { set(localStorage.getItem('side') === 'off'); } catch (e) {}
})();
