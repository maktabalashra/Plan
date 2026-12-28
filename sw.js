// يستقبل التنبيه ثم يجلب العنوان والنص من الخادم
const API = new URL(location).searchParams.get('api');
self.addEventListener('push', e => e.waitUntil((async () => {
  let items = [];
  try {
    const sub = await self.registration.pushManager.getSubscription();
    items = (await (await fetch(API, {method: 'POST', body: JSON.stringify({action: 'pushFetch', endpoint: sub.endpoint})})).json()).items || [];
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
