// يستقبل التنبيه ثم يجلب العنوان والنص من الخادم
const APIS = new URL(location).searchParams.getAll('api');
self.addEventListener('push', e => e.waitUntil((async () => {
  let items = [];
  try {
    const sub = await self.registration.pushManager.getSubscription();
    const get = async api => { try { return (await (await fetch(api, {method: 'POST', body: JSON.stringify({action: 'pushFetch', endpoint: sub.endpoint})})).json()).items || []; } catch (err) { return []; } };
    items = (await Promise.all(APIS.map(get))).flat();
  } catch (err) {}
  // لا بد من إظهار تنبيه دائماً (شرط آبل)
  if (!items.length) items = [{title: 'لديكِ إشعار جديد', body: 'افتحي الموقع لعرض التفاصيل.'}];
  await Promise.all(items.map(i => self.registration.showNotification(i.title, {body: i.body, icon: 'icon-192.png', dir: 'rtl', lang: 'ar'})));
})()));
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil((async () => {
    const open = await clients.matchAll({type: 'window', includeUncontrolled: true});
    const mine = open.find(c => c.url.startsWith(self.registration.scope));
    return mine ? mine.focus() : clients.openWindow(self.registration.scope);
  })());
});

// الصور والخطوط ومكتبة PDF تُحمّل من الجهاز فوراً وتُحدَّث في الخلفية
const CACHE = 'plan-static-3';
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  const own = u.origin === location.origin && /(\/|\.(html|css|js|webmanifest))$/.test(u.pathname);
  const keep = r.method === 'GET' && (own || /\.(png|jpg)$/.test(u.pathname) || /^(fonts\.(googleapis|gstatic)\.com|cdnjs\.cloudflare\.com)$/.test(u.hostname));
  if (!keep) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(r);
    const net = (own ? fetch(r.url, {cache: 'no-cache'}) : fetch(r)).then(res => { if (res.ok || res.type === 'opaque') c.put(r, res.clone()); return res; });
    if (!hit) return net;
    // ملفات الموقع: الأحدث أولاً، والمحفوظة فقط إذا انقطع الاتصال أو تأخر أكثر من ٢٫٥ ثانية
    // الملفات المرقّمة (?v=) تُفتح من الجهاز فوراً
    if (own && u.search.startsWith('?v=')) { e.waitUntil(net.catch(() => {})); return hit; }
    if (own) { e.waitUntil(net.catch(() => {})); return Promise.race([net.then(res => res.ok ? res : hit).catch(() => hit), new Promise(done => setTimeout(done, 2500, hit))]); }
    e.waitUntil(net.catch(() => {}));
    return hit;
  }));
});

// النسخة الجديدة تعمل مباشرة
self.addEventListener('install', () => self.skipWaiting());
// تُحذف النسخ القديمة المحفوظة
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('plan-static-') && k !== CACHE).map(k => caches.delete(k)))).then(() => clients.claim())));
