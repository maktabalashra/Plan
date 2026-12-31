// بعد تحديث الصفحة: ترجعين لنفس الصفحة ونفس المكان
(function () {
  let s = null;
  try { s = JSON.parse(sessionStorage.getItem('pg')); } catch (e) {}
  let busy = !!s;
  addEventListener('pagehide', () => {
    if (busy) return; // لم تكتمل الاستعادة بعد، تبقى المحفوظة
    const page = document.body.classList.contains('home') ? 'home' : ['login','plan','statsp','harvestp'].find(i => !$(i).hidden);
    try { sessionStorage.setItem('pg', JSON.stringify({page, unit, office, chosen, y: scrollY, week: window.harvestWeek})); } catch (e) {}
  });
  if (!s) return;
  const done = () => { busy = false; setTimeout(() => scrollTo(0, s.y || 0), 300); };
  if (!token) {
    // صفحة الدخول لوحدة معينة
    if (s.page === 'login') {
      const el = [...document.querySelectorAll('[data-u][data-o]')].find(e => e.dataset.u === s.unit && e.dataset.o === s.office);
      if (el) el.click();
    }
    return done();
  }
  if (s.unit !== unit) return done();
  if (s.page === 'home') home();
  // ننتظر وصول بيانات الخطة
  let tries = 0;
  (function wait() {
    if (!token) return done();
    if (!snap) return ++tries < 150 ? setTimeout(wait, 200) : done();
    if (s.chosen && s.office === office) { chosen = s.chosen; render(); }
    if (s.page === 'statsp') stats();
    if (s.page === 'harvestp' && !$('hbtn').hidden) { window.resumeWeek = s.week; $('hbtn').click(); }
    done();
  })();
})();
