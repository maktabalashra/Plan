// تنبيهات الجوال (Web Push) بنفس طريقة نظام المقاصف: من Apps Script مباشرة بدون خدمة خارجية
const B0 = BigInt(0), B1 = BigInt(1), B2 = BigInt(2), B3 = BigInt(3);   // بلا حروف BigInt الحرفية (0n) لأن محرر Apps Script لا يدعمها
const P256 = {
  p: BigInt('0xffffffff00000001000000000000000000000000ffffffffffffffffffffffff'),
  n: BigInt('0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551'),
  g: [BigInt('0x6b17d1f2e12c4247f8bce6e563a440f277037d812deb33a0f4a13945d898c296'), BigInt('0x4fe342e2fe1a7f9b8ee7eb4a7c0f9e162bce33576b315ececbb6406837bf51f5')]
};
function pmod_(a, m) { const r = a % m; return r >= B0 ? r : r + m; }
function pinv_(a, m) {
  let r0 = pmod_(a, m), r1 = m, s0 = B1, s1 = B0;
  while (r1) { const q = r0 / r1; [r0, r1] = [r1, r0 - q * r1]; [s0, s1] = [s1, s0 - q * s1]; }
  return pmod_(s0, m);
}
function padd_(A, B) {
  if (!A) return B; if (!B) return A;
  const p = P256.p; let l;
  if (A[0] === B[0]) { if (pmod_(A[1] + B[1], p) === B0) return null; l = pmod_((B3 * A[0] * A[0] - B3) * pinv_(B2 * A[1], p), p); }
  else l = pmod_((B[1] - A[1]) * pinv_(B[0] - A[0], p), p);
  const x = pmod_(l * l - A[0] - B[0], p);
  return [x, pmod_(l * (A[0] - x) - A[1], p)];
}
function pmul_(k, A) { let R = null; while (k > B0) { if (k & B1) R = padd_(R, A); A = padd_(A, A); k >>= B1; } return R; }
function big_(bytes) { let h = '0x'; bytes.forEach(b => { h += ('0' + (b & 255).toString(16)).slice(-2); }); return BigInt(h); }
function bytes_(x, len) { let h = x.toString(16); while (h.length < len * 2) h = '0' + h; return h.match(/../g).map(s => parseInt(s, 16)); }
function sgn_(a) { return a.map(v => v > 127 ? v - 256 : v); }
function b64u_(bytes) { return Utilities.base64EncodeWebSafe(sgn_(bytes)).replace(/=+$/, ''); }
function b64us_(str) { return b64u_(Utilities.newBlob(str).getBytes()); }
function vapid_() {   // المفتاح يُولَّد مرة واحدة داخل الخادم ويبقى في خصائص السكربت (لا يظهر في الموقع)
  const P = PropertiesService.getScriptProperties();
  let hex = P.getProperty('VAPID_D');
  if (!hex) {
    const seed = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid() + Utilities.getUuid() + Date.now());
    hex = bytes_(pmod_(big_(seed), P256.n - B1) + B1, 32).map(b => ('0' + b.toString(16)).slice(-2)).join('');
    P.setProperty('VAPID_D', hex);
  }
  if (VAPID_MEMO_ && VAPID_MEMO_.hex === hex) return VAPID_MEMO_.v;
  const d = BigInt('0x' + hex);
  // المفتاح العام ثابت لهذا المفتاح الخاص: نحسبه مرة واحدة ونحفظه، لأن حسابه (ضرب نقطي على المنحنى) بطيء جدًا في Apps Script
  let pub = P.getProperty('VAPID_PUB');
  if (!pub || P.getProperty('VAPID_PUB_FOR') !== hex) {
    const Q = pmul_(d, P256.g);
    pub = b64u_([4].concat(bytes_(Q[0], 32), bytes_(Q[1], 32)));
    P.setProperty('VAPID_PUB', pub); P.setProperty('VAPID_PUB_FOR', hex);
  }
  VAPID_MEMO_ = { hex: hex, v: { d: d, pub: pub } };
  return VAPID_MEMO_.v;
}
let VAPID_MEMO_ = null;
function es256_(d, msg) {
  const z = big_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, msg)), zb = bytes_(z, 32), db = sgn_(bytes_(d, 32));
  for (let c = 0; c < 20; c++) {   // k حتمي (RFC 6979 مبسّط)
    const k = pmod_(big_(Utilities.computeHmacSha256Signature(sgn_(zb.concat([c])), db)), P256.n);
    if (k === B0) continue;
    const r = pmod_(pmul_(k, P256.g)[0], P256.n); if (r === B0) continue;
    const s = pmod_(pinv_(k, P256.n) * (z + r * d), P256.n); if (s === B0) continue;
    return bytes_(r, 32).concat(bytes_(s, 32));
  }
  throw new Error('sign');
}
function vapidSub_() {   // «sub» في التوقيع: بريد حقيقي صالح (بعض خدمات الإشعارات ترفض بريدًا وهميًا مثل example.com)
  const ok = function (m) { m = String(m || '').trim(); return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m) && m.indexOf('@example.') < 0 ? m : ''; };
  let m = '';
  if (!m) { try { m = ok(Session.getEffectiveUser().getEmail()); } catch (e) {} }
  if (!m) { try { m = ok(Session.getActiveUser().getEmail()); } catch (e) {} }
  return m ? 'mailto:' + m : 'mailto:admin@example.com';
}
function vapidAuth_(endpoint, cache) {
  const aud = (/^(https:\/\/[^\/]+)/.exec(endpoint) || [])[1]; if (!aud) return null;
  const v = vapid_();
  if (!cache[aud]) {
    // التوقيع (ES256 بـ BigInt) يستغرق وقتًا طويلًا، فنحفظ الرمز لكل جهة ونعيد استخدامه ما دامت صلاحيته تزيد على 3 ساعات
    const P = PropertiesService.getScriptProperties(), pk = 'VK_' + pushH_(aud), nowS = Math.floor(Date.now() / 1000), sub = vapidSub_();
    try {
      const sv = JSON.parse(P.getProperty(pk) || 'null');
      if (sv && sv.pub === v.pub && sv.sub === sub && sv.exp - nowS > 3 * 3600 && sv.t) cache[aud] = sv.t;
    } catch (e) {}
    if (!cache[aud]) {
      const exp = nowS + 12 * 3600;
      const input = b64us_(JSON.stringify({ typ: 'JWT', alg: 'ES256' })) + '.' + b64us_(JSON.stringify({ aud: aud, exp: exp, sub: sub }));
      cache[aud] = input + '.' + b64u_(es256_(v.d, input));
      try { P.setProperty(pk, JSON.stringify({ t: cache[aud], exp: exp, pub: v.pub, sub: sub })); } catch (e) {}
    }
  }
  return 'vapid t=' + cache[aud] + ', k=' + v.pub;
}
function sendPush_(endpoint, cache) {   // إشعار بلا حمولة: الـ Service Worker يجلب التفاصيل من الخادم
  const auth = vapidAuth_(endpoint, cache); if (!auth) return 0;
  try { return UrlFetchApp.fetch(endpoint, { method: 'post', headers: { Authorization: auth, TTL: '86400', Urgency: 'high' }, muteHttpExceptions: true }).getResponseCode(); }
  catch (e) { return 0; }
}

function pushH_(s) { return Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(s))).slice(0, 14).replace(/=/g, ''); }

function props_() { return PropertiesService.getScriptProperties(); }
function locked_(fn) { var l = LockService.getScriptLock(); l.waitLock(20000); try { return fn(); } finally { l.releaseLock(); } }
function pushSub_(endpoint, unit) {
  endpoint = String(endpoint || '');
  // خدمات الإشعارات المعروفة فقط، حتى لا يُرسل الخادم طلبات إلى أي عنوان
  if (!/^https:\/\/([a-z0-9-]+\.)*(googleapis\.com|google\.com|push\.apple\.com|push\.services\.mozilla\.com|notify\.windows\.com)\//i.test(endpoint) || endpoint.length > 1000) return { error: 'اشتراك غير صالح' };
  locked_(function () {
    var k = 'SUB_' + pushH_(endpoint), old = JSON.parse(props_().getProperty(k) || 'null');
    props_().setProperty(k, JSON.stringify({ e: endpoint, u: unit, q: old && old.u === unit ? old.q : [] }));
  });
  return { ok: true };
}
// يستدعيها الجوال عند وصول التنبيه ليأخذ العنوان والنص
function pushFetch_(endpoint) {
  if (!props_().getProperty('SUB_' + pushH_(String(endpoint)))) return { items: [] };
  return locked_(function () {
    var k = 'SUB_' + pushH_(String(endpoint)), s = JSON.parse(props_().getProperty(k) || 'null');
    if (!s || s.e !== endpoint) return { items: [] };
    var items = s.q; s.q = []; props_().setProperty(k, JSON.stringify(s));
    return { items: items };
  });
}
function notify(to, title, text) {
  var targets = locked_(function () {
    var all = props_().getProperties();
    return Object.keys(all).filter(function (k) { return k.indexOf('SUB_') === 0; }).map(function (k) {
      var s = JSON.parse(all[k]);
      if (to.indexOf(s.u) < 0) return null;
      s.q = s.q.concat({ title: title, body: text }).slice(-5);
      props_().setProperty(k, JSON.stringify(s));
      return { k: k, e: s.e };
    }).filter(Boolean);
  });
  var cache = {};
  targets.forEach(function (t) {
    var code = sendPush_(t.e, cache);
    console.log(code);
    if (code === 404 || code === 410) props_().deleteProperty(t.k);
  });
}
// شغّليها مرة من المحرر لمنح صلاحية الإرسال
function testNotify() { UrlFetchApp.fetch('https://www.google.com'); vapid_(); notify([BOSS], 'تجربة', 'تنبيه تجريبي'); }
