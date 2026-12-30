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
