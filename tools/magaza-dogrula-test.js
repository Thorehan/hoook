// Gerçek mağaza doğrulayıcıları (Görev 88): Google Play ve App Store yanıt örnekleri, imza zinciri, bildirimler. Gerçek Worker kodu + bellekte SQLite; fetch yerel taklit, ağa çıkılmaz.
// Örnekler resmî belgelerdeki alan adlarıyla (docs/istisare-13-pass-satin-alma.md §16). Anahtarlar burada üretilir, dosyaya yazılmaz.   node tools/magaza-dogrula-test.js
'use strict';
const crypto = require('crypto'), { kur } = require('./sahte-sunucu.js'), A = require('../sunucu/src/abone.js'), W = require('../sunucu/src/index.js'), I = require('../sunucu/src/imza.js');
const { appleMagaza } = require('../sunucu/src/magaza-apple.js'), P = require('../js/pass.js'), C = require('./ornek/apple-sertifika.json');
let n = 0, hata = 0; const ok = (c, m) => { n++; if (!c) { hata++; console.log('  HATA ' + m); } };
const GUN = 864e5, AY = 30 * GUN, T0 = Date.UTC(2027, 0, 10, 9), PAKET = 'com.fundaymorninggames.hoook', ZIL = 'yalniz-test-icin-gizli-yol'; let T = T0;
const iso = t => new Date(t).toISOString(), b64u = x => Buffer.from(typeof x === 'string' || Buffer.isBuffer(x) ? x : JSON.stringify(x)).toString('base64url');

// ---------- örnek sertifikalar (App Store zinciriyle aynı uzantılar) ----------
const d = (tur, ...ic) => { const g = Buffer.concat(ic.map(x => Buffer.from(x))), b = g.length < 128 ? [g.length] : g.length < 256 ? [129, g.length] : [130, g.length >> 8, g.length & 255]; return Buffer.concat([Buffer.from([tur, ...b]), g]); };
const oid = h => d(6, Buffer.from(h, 'hex')), SHA384 = () => d(0x30, oid('2a8648ce3d040303')), ad = s => d(0x30, d(0x31, d(0x30, oid('550403'), d(12, s)))), utc = t => d(0x17, iso(t).replace(/[-:T]/g, '').slice(2, 14) + 'Z');
const ARA = '2a864886f76364060201', YAPRAK = '2a864886f76364060b01', ek = (o, ic) => d(0x30, oid(o), d(4, ic)), CA = d(0x30, oid('551d13'), d(1, [255]), d(4, d(0x30, d(1, [255]))));
function sertifika(o) { // { ad, veren, anahtar, imzala, ekler, bas, son }
  const tbs = d(0x30, d(0xa0, d(2, [2])), d(2, [o.no || 1]), SHA384(), ad(o.veren), d(0x30, utc(o.bas || T0 - 100 * GUN), utc(o.son || T0 + 100 * GUN)), ad(o.ad), o.anahtar.publicKey.export({ type: 'spki', format: 'der' }), d(0xa3, d(0x30, ...o.ekler)));
  return d(0x30, tbs, SHA384(), d(3, [0], crypto.sign('sha384', tbs, o.imzala.privateKey))).toString('base64');
}
const ec = e => crypto.generateKeyPairSync('ec', { namedCurve: e }), kKok = ec('secp384r1'), kAra = ec('secp384r1'), kYap = ec('prime256v1');
const KOK = sertifika({ ad: 'Kok', veren: 'Kok', anahtar: kKok, imzala: kKok, ekler: [CA] });
const ara = o => sertifika(Object.assign({ ad: 'Ara', veren: 'Kok', anahtar: kAra, imzala: kKok, ekler: [CA, ek(ARA, [5, 0])] }, o)), yaprak = o => sertifika(Object.assign({ ad: 'Yaprak', veren: 'Ara', anahtar: kYap, imzala: kAra, ekler: [ek(YAPRAK, [5, 0])] }, o));
const X5C = [yaprak(), ara(), KOK];
function jws(govde, o) { o = o || {}; const x = b64u({ alg: o.alg || 'ES256', x5c: o.x5c || X5C }) + '.' + b64u(Object.assign({ signedDate: T }, govde)); return x + '.' + crypto.sign('sha256', Buffer.from(x), { key: (o.anahtar || kYap).privateKey, dsaEncoding: 'ieee-p1363' }).toString('base64url'); }

// ---------- taklit mağazalar ----------
const rsa = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 }), pkcs = k => k.privateKey.export({ type: 'pkcs8', format: 'pem' }), kApple = ec('prime256v1');
const SIR = { PLAY_HESAP: JSON.stringify({ client_email: 'ornek-hizmet-hesabi', private_key_id: 'k1', private_key: pkcs(rsa) }), APPLE_ANAHTAR: pkcs(kApple), APPLE_ANAHTAR_NO: 'ORNEKNO', APPLE_YAYINCI: 'ornek-yayinci', ZIL_YOL: ZIL };
let istek, G, Ap; const sifir = () => { istek = []; G = { belge: 0, onay: 0, satin: {}, siparis: {}, kod: 0, ret: 0 }; Ap = { uretim: {}, deneme: {}, kod: 0 }; };
const y = (v, k) => new Response(v === undefined ? '' : JSON.stringify(v), { status: k || 200 });
const coz = t => { const p = t.split('.'); return { b: JSON.parse(Buffer.from(p[0], 'base64url')), g: JSON.parse(Buffer.from(p[1], 'base64url')), x: Buffer.from(p[0] + '.' + p[1]), i: Buffer.from(p[2], 'base64url') }; };
globalThis.fetch = async (u, o) => {
  u = new URL(u); o = o || {}; const yet = (o.headers.Authorization || '').slice(7); istek.push((o.method || 'GET') + ' ' + u.host + u.pathname.replace(/tokens\/[^/:]+/, 'tokens/…'));
  if (u.href === 'https://oauth2.googleapis.com/token') {
    const b = new URLSearchParams(o.body), j = coz(b.get('assertion')), an = Date.now() / 1000;
    if (b.get('grant_type') !== 'urn:ietf:params:oauth:grant-type:jwt-bearer' || j.b.alg !== 'RS256' || j.b.kid !== 'k1' || !crypto.verify('sha256', j.x, rsa.publicKey, j.i) || j.g.aud !== u.href || j.g.iss !== 'ornek-hizmet-hesabi' || j.g.scope !== 'https://www.googleapis.com/auth/androidpublisher' || j.g.exp - j.g.iat > 3600 || Math.abs(j.g.iat - an) > 60) return y({ error: 'invalid_grant' }, 400);
    return y({ access_token: 'erisim-' + (++G.belge), expires_in: 3600, token_type: 'Bearer' });
  }
  if (u.host === 'androidpublisher.googleapis.com') {
    if (G.ret > 0) { G.ret--; return y({ error: { code: 401 } }, 401); } if (yet !== 'erisim-' + G.belge) return y({}, 401); if (G.kod) return y({ error: { code: G.kod } }, G.kod);
    const on = '/androidpublisher/v3/applications/' + PAKET; let m;
    if ((m = new RegExp('^' + on + '/purchases/subscriptionsv2/tokens/([^/:]+)$').exec(u.pathname))) { const s = G.satin[decodeURIComponent(m[1])]; return s ? y(typeof s === 'function' ? s() : s) : y({ error: { code: 404 } }, 404); }
    if ((m = new RegExp('^' + on + '/purchases/subscriptions/season_pass/tokens/([^/:]+):acknowledge$').exec(u.pathname)) && o.method === 'POST') { G.onay++; return y({}); }
    if ((m = new RegExp('^' + on + '/orders/([^/]+)$').exec(u.pathname))) { const s = G.siparis[decodeURIComponent(m[1])]; return s ? y({ orderId: m[1], state: s }) : y({}, 403); }
  }
  if (/^api\.storekit(-sandbox)?\.apple\.com$/.test(u.host)) {
    const j = coz(yet), den = u.host.includes('sandbox'); if (j.b.alg !== 'ES256' || j.b.kid !== 'ORNEKNO' || !crypto.verify('sha256', j.x, { key: kApple.publicKey, dsaEncoding: 'ieee-p1363' }, j.i) || j.g.iss !== 'ornek-yayinci' || j.g.aud !== 'appstoreconnect-v1' || j.g.bid !== PAKET || j.g.exp - j.g.iat > 3600) return y(undefined, 401);
    if (Ap.kod && !den) return y(Ap.govde, Ap.kod); const s = Ap[den ? 'deneme' : 'uretim'][u.pathname.replace('/inApps/v1/subscriptions/', '')]; return s ? y(s()) : y({ errorCode: 4040010, errorMessage: 'Transaction id not found.' }, 404);
  }
  throw new Error('beklenmeyen adres: ' + u.href);
};
A.GERCEK.apple = appleMagaza(A.AYAR, KOK); // örnek kök; gerçek kök aşağıda ayrıca denenir

const belgeOku = b => { const m = /^sahte\.([\w-]{1,64})$/.exec(b); return m ? { uid: m[1], bagli: false, giris: Math.floor(T / 1000) } : null; };
function yer(sir) {
  const k = kur({ saat: () => T }), env = Object.assign(k.env, SIR, sir);
  const cagir = async (yon, yol, kim, govde) => { const r = await W.isle(new Request('https://hoook-skor.ornek.workers.dev' + yol, { method: yon, headers: Object.assign(yol.includes('/zil/') ? {} : { Origin: 'http://localhost:8766' }, kim ? { Authorization: 'Bearer sahte.' + kim } : {}), body: govde === undefined ? undefined : typeof govde === 'string' ? govde : JSON.stringify(govde) }), env, { belgeOku, dogrula: async b => (belgeOku(b) || {}).uid || null, simdi: T }); return Object.assign(await r.json(), { kod: r.status }); };
  return { env, db: k.db, cagir, saglik: () => cagir('GET', '/abone/saglik'), durum: kim => cagir('GET', '/abone/durum', kim), dogrula: (kim, magaza, belge) => cagir('POST', '/abone/dogrula', kim, { magaza, belge }), satir: () => k.db.prepare('SELECT * FROM abone').get(), say: () => k.db.prepare('SELECT COUNT(*) n FROM abone').get().n };
}
const TOK = 'ornek-satin-alma-belgesi.AO-J1Oz_ornek';
const alim = (hal, bitis, ek) => Object.assign({ kind: 'androidpublisher#subscriptionPurchaseV2', regionCode: 'TR', startTime: iso(T0), subscriptionState: 'SUBSCRIPTION_STATE_' + hal, acknowledgementState: 'ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED', etag: 'e',
  lineItems: [{ productId: 'season_pass', expiryTime: iso(bitis), autoRenewingPlan: ['CANCELED', 'EXPIRED'].includes(hal) ? {} : { autoRenewEnabled: true }, offerDetails: { basePlanId: 'monthly' }, latestSuccessfulOrderId: 'GPA.1111-2222-3333-44444' }] }, ek);
const zilG = (o, pk) => ({ message: { attributes: { is_test_purchase: 'false' }, messageId: '1', data: Buffer.from(JSON.stringify(Object.assign({ version: '1.0', packageName: pk || PAKET, eventTimeMillis: String(T) }, o))).toString('base64') }, subscription: 'projects/ornek/subscriptions/ornek' });
const NO = '2000000123456789', islem = o => Object.assign({ transactionId: '2000000999999999', originalTransactionId: NO, bundleId: PAKET, productId: 'hoook_season_pass_monthly', purchaseDate: T0, expiresDate: T0 + AY, type: 'Auto-Renewable Subscription', inAppOwnershipType: 'PURCHASED', environment: 'Production' }, o);
const durumA = (status, t, r, ust) => () => Object.assign({ environment: 'Production', bundleId: PAKET, appAppleId: 1, data: [{ subscriptionGroupIdentifier: '20000001', lastTransactions: [{ originalTransactionId: NO, status, signedTransactionInfo: jws(islem(t)), signedRenewalInfo: jws(Object.assign({ originalTransactionId: NO, productId: 'hoook_season_pass_monthly', autoRenewProductId: 'hoook_season_pass_monthly', autoRenewStatus: 1 }, r)) }] }] }, ust);
const zilA = (tur, t, ust) => ({ signedPayload: jws(Object.assign({ notificationType: tur, notificationUUID: 'u', version: '2.0', data: { bundleId: PAKET, appAppleId: 1, environment: 'Production', signedTransactionInfo: jws(islem(t)) } }, ust)) });
// Sunucunun yanıtı olduğu gibi istemciye: ekranların okuduğu hal (js/pass.js → hakHal)
const ekran = v => { const m = new Map(); P.hakKur({ acik: true, saat: () => T, depo: { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, x) => m.set(k, x), removeItem: k => m.delete(k) } }); P.hakYaz(v, 'u'); const h = P.hakHal(); return h.durum + (h.acik ? '+' : '-') + (h.yenilenir ? 'y' : ''); };

(async () => {
  const bol = async (a, f) => { T = T0; sifir(); try { await f(); } catch (e) { ok(false, a + ': ' + (e.stack || e)); } };

  await bol('sağlık', async () => {
    let s = await yer().saglik(); ok(s.google && s.apple && !s.sahte && !/PRIVATE|ornek/.test(JSON.stringify(s)), 'sırlar girilince iki mağaza açık, değer dönmez');
    const bos = Object.fromEntries(Object.keys(SIR).map(k => [k, undefined])), z = yer(bos); s = await z.saglik(); ok(!s.google && !s.apple, 'sır yokken bugünkü gibi false'); ok((await z.dogrula('a', 'google', TOK)).hata === 'magaza-kapali' && (await z.dogrula('a', 'apple', jws(islem()))).kod === 503 && !istek.length, 'sır yokken mağazaya istek gitmez');
    for (const e of [{ PLAY_HESAP: '{' }, { PLAY_HESAP: '{"client_email":"x"}' }]) ok(!(await yer(e).saglik()).google, 'bozuk servis hesabı: kapalı'); for (const k of ['APPLE_ANAHTAR', 'APPLE_ANAHTAR_NO', 'APPLE_YAYINCI']) ok(!(await yer({ [k]: undefined }).saglik()).apple, k + ' eksik: kapalı');
  });
  await bol('Google halleri', async () => {
    const S = [['ACTIVE', AY, 'aktif+y'], ['IN_GRACE_PERIOD', AY, 'ek+y'], ['ON_HOLD', -GUN, 'askida-y'], ['PAUSED', -GUN, 'askida-y'], ['CANCELED', AY, 'iptal+'], ['CANCELED', -1, 'bitti-'], ['EXPIRED', -GUN, 'bitti-']];
    for (const [hal, sure, bek] of S) { const v = yer(); G.satin[TOK] = alim('ACTIVE', T0 + 1000); await v.dogrula('a', 'google', TOK); T = T0 + 2 * GUN; G.satin[TOK] = alim(hal, T + sure); const r = await v.dogrula('a', 'google', TOK), g = ekran(r); T = T0; ok(r.kod === 200 && g === bek && r.magaza === 'google', 'Google ' + hal + ': ' + g + ', beklenen ' + bek); }
    G.siparis['GPA.1111-2222-3333-44444'] = 'REFUNDED'; const v = yer(); G.satin[TOK] = alim('ACTIVE', T0 + AY); await v.dogrula('a', 'google', TOK); T += GUN; G.satin[TOK] = alim('EXPIRED', T);
    ok((await v.cagir('POST', '/abone/zil/google/' + ZIL, null, zilG({ subscriptionNotification: { version: '1.0', notificationType: 12, purchaseToken: TOK } }))).kod === 200 && ekran(await v.durum('a')) === 'iade-', 'Google iadesi (bildirim 12): sipariş REFUNDED → iade');
    const w = yer(); T = T0; G.satin[TOK] = alim('ACTIVE', T0 + AY); await w.dogrula('a', 'google', TOK); T += GUN; G.satin[TOK] = alim('EXPIRED', T); await w.cagir('POST', '/abone/zil/google/' + ZIL, null, zilG({ voidedPurchaseNotification: { purchaseToken: TOK, orderId: 'GPA.1111-2222-3333-44444', productType: 1, refundType: 1 } })); ok(w.satir().durum === 'iade', 'voided bildirimi de aynı işi görür');
  });
  await bol('Google alımı', async () => {
    const v = yer(); G.satin[TOK] = alim('ACTIVE', T0 + AY, { acknowledgementState: 'ACKNOWLEDGEMENT_STATE_PENDING', testPurchase: {} }); const r = await v.dogrula('a', 'google', TOK), s = v.satir();
    ok(r.aktif && r.bitis === T0 + AY && s.deneme === 1 && s.onayli === 1 && G.onay === 1 && istek.includes('POST androidpublisher.googleapis.com/androidpublisher/v3/applications/' + PAKET + '/purchases/subscriptions/season_pass/tokens/…:acknowledge'), 'onaysız alım onaylandı, deneme alımı işaretli');
    await v.dogrula('a', 'google', TOK); ok(G.onay === 1 && G.belge === 1, 'ikinci soruda yeniden onay yok, erişim belgesi bellekten'); G.ret = 1; ok((await v.dogrula('a', 'google', TOK)).aktif && G.belge === 2, 'erişim belgesi 401 alırsa bir kez yenilenir');
    G.satin.b2 = 0; ok((await v.dogrula('a', 'google', 'taninmayan-belge-0123456789')).kod === 422, 'tanınmayan belge 422'); G.satin[TOK] = alim('PENDING', T0, { lineItems: [{ productId: 'season_pass' }] }); ok((await yer().dogrula('a', 'google', TOK)).kod === 202, 'ödemesi bekleyen alım 202');
    G.satin[TOK] = alim('PENDING_PURCHASE_CANCELED', T0, { lineItems: [{ productId: 'season_pass' }] }); ok((await yer().dogrula('a', 'google', TOK)).kod === 422, 'vazgeçilen bekleyen alım 422'); G.satin[TOK] = alim('ACTIVE', T0 + AY); G.satin[TOK].lineItems[0].productId = 'baska'; ok((await yer().dogrula('a', 'google', TOK)).kod === 422, 'başka ürün 422');
    G.satin[TOK] = alim('YENI_BIR_HAL', T0 + AY); ok((await yer().dogrula('a', 'google', TOK)).kod === 503, 'bilinmeyen hal: hak verilmez, sonra yeniden'); for (const k of [403, 429, 500]) { G.kod = k; ok((await yer().dogrula('a', 'google', TOK)).kod === 503, 'Google ' + k + ': 503, belge kuyrukta kalır'); } G.kod = 0;
    const q = yer(), yeni = 'yeni-satin-alma-belgesi-0123456789'; G.satin[TOK] = alim('ACTIVE', T0 + AY); await q.dogrula('a', 'google', TOK); G.satin[yeni] = alim('ACTIVE', T0 + 2 * AY, { linkedPurchaseToken: TOK }); ok((await q.dogrula('a', 'google', yeni)).bitis === T0 + 2 * AY && !(await q.dogrula('b', 'google', TOK)).aktif, 'linkedPurchaseToken: eski belge hak vermez');
    G.siparis = {}; const z = yer(); G.satin[TOK] = alim('ACTIVE', T0 + GUN); await z.dogrula('a', 'google', TOK); T += 2 * GUN; G.satin[TOK] = alim('EXPIRED', T0 + GUN); ok(ekran(await z.durum('a')) === 'bitti-', 'sipariş okunamıyorsa (yetki yok) "bitti"');
  });
  await bol('Google bildirimi', async () => {
    const v = yer(), z = g => v.cagir('POST', '/abone/zil/google/' + ZIL, null, g); G.satin[TOK] = alim('ACTIVE', T0 + AY); await v.dogrula('a', 'google', TOK); const on = istek.length;
    ok((await z(zilG({ testNotification: { version: '1.0' } }))).kod === 200 && (await z(zilG({ subscriptionNotification: { notificationType: 4, purchaseToken: 'bilinmeyen-belge-0123456789' } }))).kod === 200 && (await z(zilG({ subscriptionNotification: { notificationType: 3, purchaseToken: TOK } }, 'com.baska.oyun'))).kod === 200 && (await z('bozuk')).kod === 200 && istek.length === on && v.say() === 1, 'deneme, bilinmeyen, başka uygulama ve bozuk bildirim: 200, mağazaya istek yok');
    T += GUN; ok((await z(zilG({ subscriptionNotification: { notificationType: 13, purchaseToken: TOK } }))).kod === 200 && v.satir().durum === 'aktif', '"bitti" diyen uydurma bildirim hakkı kapatamaz: Google açık diyor'); T += GUN; G.kod = 500; ok((await z(zilG({ subscriptionNotification: { notificationType: 2, purchaseToken: TOK } }))).kod === 503, 'Google yanıtsız: 503, Pub/Sub yeniden yollar');
  });
  await bol('Apple halleri', async () => {
    const S = [[1, {}, {}, 'aktif+y'], [1, {}, { autoRenewStatus: 0 }, 'iptal+'], [4, { expiresDate: T0 + GUN }, { gracePeriodExpiresDate: T0 + 17 * GUN, isInBillingRetryPeriod: true }, 'ek+y'], [3, { expiresDate: T0 + GUN }, { isInBillingRetryPeriod: true }, 'askida-y'], [2, { expiresDate: T0 + GUN }, { autoRenewStatus: 0, expirationIntent: 1 }, 'bitti-'], [5, { revocationDate: T0 + GUN, revocationReason: 0 }, { autoRenewStatus: 0 }, 'iade-']];
    for (const [st, t, r, bek] of S) { const v = yer(); Ap.uretim[NO] = durumA(1); ok((await v.dogrula('a', 'apple', jws(islem()))).aktif, 'ilk alım'); T = T0 + 2 * GUN; Ap.uretim[NO] = durumA(st, t, r); const y1 = await v.cagir('POST', '/abone/zil/apple/' + ZIL, null, zilA('DID_CHANGE_RENEWAL_STATUS')), g = ekran(await v.durum('a')); if (st === 4) ok(v.satir().bitis === T0 + 17 * GUN, 'ek sürenin sonu gracePeriodExpiresDate'); T = T0; ok(y1.kod === 200 && g === bek, 'Apple ' + st + ': ' + g + ', beklenen ' + bek); }
  });
  await bol('Apple alımı', async () => {
    const v = yer(); Ap.uretim[NO] = durumA(1); const r = await v.dogrula('a', 'apple', jws(islem())), s = v.satir(); ok(r.aktif && r.magaza === 'apple' && s.anahtar === 'a:' + NO && s.belge === NO && s.deneme === 0 && s.onayli === 1, 'imzalı metin: yalnız işlem numarası saklanır');
    ok((await v.dogrula('b', 'apple', NO)).kod === 422 && !(await v.durum('b')).aktif, 'çıplak işlem numarası kabul edilmez (tahmin edilebilir)'); ok((await v.dogrula('b', 'apple', jws(islem({ bundleId: 'com.baska.oyun' })))).kod === 422, 'başka uygulamanın imzalı metni 422');
    const p = jws(islem()).split('.'); ok((await v.dogrula('b', 'apple', p[0] + '.' + b64u(Object.assign(islem(), { originalTransactionId: '2000000123456780', signedDate: T })) + '.' + p[2])).kod === 422, 'içeriği değiştirilmiş metin 422');
    const w = yer(); Ap.uretim = {}; Ap.deneme[NO] = durumA(1, { environment: 'Sandbox' }, {}, { environment: 'Sandbox' }); istek = []; ok((await w.dogrula('a', 'apple', jws(islem({ environment: 'Sandbox' })))).aktif && w.satir().deneme === 1 && istek.join() === 'GET api.storekit.apple.com/inApps/v1/subscriptions/' + NO + ',GET api.storekit-sandbox.apple.com/inApps/v1/subscriptions/' + NO, 'üretimde yoksa deneme ortamı (App Store incelemesi)');
    Ap.kod = 401; ok((await yer().dogrula('a', 'apple', jws(islem()))).aktif, 'üretim 401 verirken deneme alımı'); Ap.deneme = {}; ok((await yer().dogrula('a', 'apple', jws(islem()))).kod === 503, 'üretim 401 ve denemede yok: belirsiz, 503'); for (const [k, g] of [[404, { errorCode: 4040002 }], [429, { errorCode: 4290000 }], [500, { errorCode: 5000001 }], [502, undefined]]) { Ap.kod = k; Ap.govde = g; ok((await yer().dogrula('a', 'apple', jws(islem()))).kod === 503, 'Apple ' + k + ': 503'); }
    Ap.kod = 0; ok((await yer().dogrula('a', 'apple', jws(islem()))).kod === 422, 'iki ortamda da yok: 422'); Ap.uretim[NO] = durumA(1, { productId: 'baska' }); ok((await yer().dogrula('a', 'apple', jws(islem()))).kod === 422, 'başka ürün 422'); Ap.uretim[NO] = durumA(1, {}, {}, { bundleId: 'com.baska.oyun' }); ok((await yer().dogrula('a', 'apple', jws(islem()))).kod === 422, 'başka uygulama 422');
  });
  await bol('Apple bildirimi', async () => {
    const v = yer(), z = g => v.cagir('POST', '/abone/zil/apple/' + ZIL, null, g); Ap.uretim[NO] = durumA(1); await v.dogrula('a', 'apple', jws(islem())); T += GUN; const on = istek.length, baskaK = ec('prime256v1');
    ok((await z({ signedPayload: jws({ notificationType: 'REFUND', data: { bundleId: PAKET, signedTransactionInfo: jws(islem()) } }, { anahtar: baskaK }) })).kod === 403 && istek.length === on, 'imzası yanlış bildirim 403, Apple\'a sorulmaz');
    ok((await z({ signedPayload: jws({ notificationType: 'TEST', data: { bundleId: PAKET, environment: 'Sandbox' } }) })).kod === 200 && (await z({ signedPayload: jws({ notificationType: 'RENEWAL_EXTENSION', summary: { bundleId: PAKET } }) })).kod === 200 && (await z(zilA('REFUND', { originalTransactionId: '2000000000000001' }))).kod === 200 && (await z('bozuk')).kod === 200 && istek.length === on, 'deneme, özet, bilinmeyen alım ve bozuk gövde: 200');
    Ap.uretim[NO] = durumA(5, { revocationDate: T }); ok((await z(zilA('REFUND'))).kod === 200 && ekran(await v.durum('a')) === 'iade-', 'REFUND: iade işlendi');
  });
  await bol('günlük iş', async () => {
    const v = yer(); G.satin[TOK] = alim('ACTIVE', T0 + GUN); await v.dogrula('a', 'google', TOK); T += 2 * GUN; G.satin[TOK] = alim('ACTIVE', T0 + AY); ok(await A.aboneGunluk(v.env, T) === 0 && v.satir().bitis === T0 + AY, 'bildirim hiç gelmese de günlük iş gerçek mağazaya sorar'); ok(A.AYAR.gunlukUst * 2 + 1 <= 50, 'günlük işte dış istek ücretsiz sınırın (50) altında');
  });
  await bol('sertifika zinciri', async () => {
    const Z = (x, an, kok) => I.zincir(x, an, kok).then(s => !!s, () => false), an = Date.UTC(2025, 9, 31), g = C.gercek; ok(I.APPLE_KOK === g.kok, 'gömülü kök, Apple Root CA - G3'); ok(crypto.createHash('sha256').update(Buffer.from(I.APPLE_KOK, 'base64')).digest('hex') === '63343abfb89a6a03ebb57e9b3f5fa7be7c4f5c756f3017b3a8c488c3653e9179', 'kökün parmak izi');
    ok(await Z([g.yaprak, g.ara, g.kok], an) === true, 'Apple\'ın gerçek üretim zinciri geçer'); ok(!await Z([g.yaprak, g.ara, g.kok], Date.UTC(2028, 0, 1)) && !await Z([g.yaprak, g.ara, g.kok], Date.UTC(2024, 0, 1)), 'süresi dolmuş ya da başlamamış imza sertifikası');
    const e = C.deneme, bk = e.kok, t = Date.UTC(2024, 0, 1); ok(await Z([e.yaprak, e.ara, bk], t, bk), 'Apple kitaplığının deneme zinciri'); ok(!await Z([e.yaprak, e.ara, bk], t), 'başka kök reddedilir'); ok(!await Z([C.araUzantisiz.yaprak, C.araUzantisiz.ara, bk], t, bk) && !await Z([C.yaprakUzantisiz.yaprak, C.yaprakUzantisiz.ara, bk], t, bk), 'ara ya da imza sertifikasında Apple uzantısı yok'); ok(!await Z([e.yaprak, e.ara], t, bk) && !await Z([e.yaprak, g.ara, bk], t, bk) && !await Z(null, t, bk) && !await Z(['AAAA', 'AAAA', 'AAAA'], t, bk), 'eksik, karışık ve bozuk zincir');
    ok(await Z(X5C, T0, KOK) && !await Z([yaprak(), ara({ ekler: [ek(ARA, [5, 0])] }), KOK], T0, KOK), 'ara sertifika CA değilse geçmez'); ok(!await Z([yaprak({ imzala: kKok }), ara(), KOK], T0, KOK) && !await Z([yaprak(), ara({ imzala: kAra }), KOK], T0, KOK), 'zincirde yanlış imza');
    ok(await I.appleOku(jws({ a: 1 }), KOK) && !await I.appleOku(jws({ a: 1 }, { alg: 'none' }), KOK) && !await I.appleOku(jws({ a: 1, signedDate: 0 }), KOK) && !await I.appleOku(jws({ a: 1 }), undefined) && !await I.appleOku('a.b', KOK) && !await I.appleOku('', KOK), 'imzalı metin: alg, tarih, kök ve biçim');
  });
  P.hakKur({ acik: false });
})().catch(e => { hata++; console.log('  HATA ' + (e.stack || e)); }).then(() => { console.log(hata ? hata + ' HATA / ' + n : 'Tamam: mağaza doğrulayıcıları, ' + n + ' denetim'); process.exit(hata ? 1 : 0); });
