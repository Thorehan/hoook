// Sezon kartı aboneliği (İstişare 13, göç 008). Gerçek Worker kodu + bellekte SQLite + sahte mağaza; istemcinin hak kuralları (js/pass.js). Ağ yok. node tools/abone-test.js
'use strict';
const fs = require('fs'), path = require('path');
const { kur } = require('./sahte-sunucu.js'), A = require('../sunucu/src/abone.js'), W = require('../sunucu/src/index.js'), H = require('../sunucu/src/hesap.js');
const P = require('../js/pass.js'), E = require('../js/ekonomi.js'), HI = require('../js/hesap.js');
const oku = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8').replace(/\r\n/g, '\n');
let n = 0, hata = 0; const ok = (c, m) => { n++; if (!c) { hata++; console.log('  HATA ' + m); } };
const DK = 60e3, SAAT = 3600e3, GUN = 864e5, AY = 30 * GUN, SIR = 'yalniz-test-icin-anahtar', ZIL = 'yalniz-test-icin-gizli-yol';
const T0 = Date.UTC(2027, 0, 10, 9); let T = T0;
const belgeOku = b => { const m = /^(sahte|bagli)\.([\w-]{1,64})$/.exec(b); return m ? { uid: m[2], bagli: m[1] === 'bagli', giris: Math.floor(T / 1000) - 5 } : null; };
function yer(ek) {
  const k = kur({ saat: () => T }), env = Object.assign(k.env, { ABONE_SAHTE: SIR, ZIL_YOL: ZIL }, ek), db = k.db;
  const cagir = async (yontem, yol, kim, govde, o) => {
    o = o || {}; const r = await W.isle(new Request((o.adres || 'http://localhost') + yol, { method: yontem, headers: Object.assign({ Origin: 'http://localhost:8766' }, kim ? { Authorization: 'Bearer ' + (/\./.test(kim) ? kim : 'sahte.' + kim) } : {}), body: govde === undefined ? undefined : typeof govde === 'string' ? govde : JSON.stringify(govde) }), env, { belgeOku, dogrula: async b => (belgeOku(b) || {}).uid || null, simdi: T });
    return Object.assign(await r.json(), { kod: r.status });
  };
  return { env, db, cagir, durum: kim => cagir('GET', '/abone/durum', kim), dogrula: (kim, belge, magaza, o) => cagir('POST', '/abone/dogrula', kim, { magaza: magaza || 'google', belge }, o),
    say: (t, q) => db.prepare('SELECT COUNT(*) AS n FROM ' + t + (q ? ' WHERE ' + q : '')).get().n, satir: () => db.prepare('SELECT * FROM abone').get(),
    gunluk: async () => { let b; await W.default.scheduled({ scheduledTime: T }, env, { waitUntil: p => { b = p; } }); return b; } };
}
const belge = s => A.sahteBelge(SIR, Object.assign({ no: 'G1', bas: T0, donem: AY, kac: 1 }, s));
const zilG = tok => ({ message: { data: Buffer.from(JSON.stringify({ packageName: 'com.fundaymorninggames.hoook', subscriptionNotification: { purchaseToken: tok, notificationType: 2 } })).toString('base64') } });
const jws = o => 'x.' + Buffer.from(JSON.stringify(o)).toString('base64url') + '.y';
(async () => {
  const bol = async (ad, f) => { T = T0; try { await f(); } catch (e) { ok(false, ad + ': ' + (e.stack || e)); } };

  await bol('göç yok', async () => {
    const y = yer(); y.db.exec('DROP TABLE abone; DROP TABLE abone_uid; DROP TABLE abone_sinir');
    const s = await y.cagir('GET', '/abone/saglik'); ok(s.kod === 200 && s.tablo === false && s.surum === 1 && !s.google && !s.apple, 'göç yokken sağlık: tablo false');
    ok((await y.durum('a')).kod === 503 && (await y.dogrula('a', await belge())).kod === 503, 'göç yokken abone uçları 503');
    ok((await y.cagir('POST', '/hesap/sil', 'a', { onay: true })).kod === 200 && (await y.cagir('POST', '/hesap/tasi', 'bagli.b', { eski: 'sahte.a' })).kod === 200 && await y.gunluk() === 0, 'göç yokken hesap silme, taşıma ve günlük iş aynı');
  });
  await bol('kapı', async () => {
    const y = yer(), s = await y.cagir('GET', '/abone/saglik'); ok(s.tablo && s.sahte && !JSON.stringify(s).includes(SIR), 'sağlık: tablolar var, gizli değer dönmez');
    ok((await y.durum(null)).kod === 401 && (await y.dogrula(null, await belge())).kod === 401 && (await y.durum('.sacma')).kod === 401, 'belgesiz 401');
    ok((await y.cagir('GET', '/abone/olmayan', 'a')).kod === 404 && (await y.cagir('GET', '/abone/dogrula', 'a')).kod === 404, 'bilinmeyen yol 404');
    const d = await y.durum('a'); ok(d.kod === 200 && d.durum === 'yok' && !d.aktif && d.simdi === T, 'abonelik yok');
    ok((await y.cagir('POST', '/abone/dogrula', 'a', '{')).kod === 400 && (await y.cagir('POST', '/abone/dogrula', 'a', { magaza: 'steam', belge: 'x' })).kod === 400 && (await y.dogrula('b', 'x'.repeat(20001))).kod === 413, 'bozuk gövde, bilinmeyen mağaza, çok uzun belge');
  });
  await bol('süre, yenileme, iptal', async () => {
    const y = yer(); let d = await y.dogrula('a', await belge({ kac: 2, iptal: 0 }));
    ok(d.kod === 200 && d.aktif && d.durum === 'aktif' && d.bitis === T0 + AY && d.yenilenir && d.magaza === 'google' && !('belge' in d) && !('uid' in d), 'satın alma: hak açık, belge ve kimlik dönmez ' + JSON.stringify(d)); ok(y.satir().onayli === 1 && y.satir().deneme === 1, 'Google alımı onaylandı, deneme işaretli');
    T = T0 + AY + DK; d = await y.durum('a'); ok(d.aktif && d.bitis === T0 + 2 * AY, 'dönem bitince mağazaya sorulur: yenilenmiş'); T = T0 + 2 * AY + DK; d = await y.durum('a'); ok(d.kod === 200 && !d.aktif && d.durum === 'bitti', 'yenilenmedi: bitti');
    const z = yer(); T = T0; const b = await belge({ kac: 6, iptal: T0 + 5 * GUN }); await z.dogrula('a', b); T = T0 + 7 * GUN; d = await z.durum('a'); ok(d.aktif && d.durum === 'iptal' && !d.yenilenir && d.bitis === T0 + AY, 'iptal: dönem sonuna kadar açık'); T = T0 + AY; ok(!(await z.durum('a')).aktif, 'iptal edilen dönem sonunda kapanır');
  });
  await bol('ek süre, askı, dönüş', async () => {
    const y = yer(), b = await belge({ ek: 3 * GUN, aski: 20 * GUN }); await y.dogrula('a', b); T = T0 + AY + GUN; let d = await y.durum('a'); ok(d.aktif && d.durum === 'ek' && d.bitis === T0 + AY + 3 * GUN, 'ek sürede hak sürer');
    T = T0 + AY + 4 * GUN; d = await y.durum('a'); ok(!d.aktif && d.durum === 'askida', 'askıda hak yok'); T += 2 * SAAT; d = await y.dogrula('a', await belge({ kac: 3 })); ok(d.aktif && d.durum === 'aktif' && y.say('abone') === 1, 'ödeme düzelince aynı satır açılır');
  });
  await bol('iade ve zil', async () => {
    const y = yer(), b = await belge({ kac: 12, iade: T0 + 3 * GUN }); await y.dogrula('a', b); T = T0 + 3 * GUN + DK; ok((await y.durum('a')).aktif === false, 'iade: gün aşımında kendiliğinden sorulur');
    const z = yer(); T = T0; await z.dogrula('a', b); T = T0 + 2 * GUN; await z.durum('a'); T = T0 + 3 * GUN + DK; ok((await z.cagir('POST', '/abone/zil/google/yanlis-gizli-yol-parcasi', null, zilG(b))).kod === 404 && z.satir().durum === 'aktif', 'gizli yolu bilmeyen bildirim 404');
    ok((await z.cagir('POST', '/abone/zil/google/' + ZIL, null, zilG(b))).kod === 200 && z.satir().durum === 'iade' && !(await z.durum('a')).aktif, 'bildirim: mağazaya sorulur, iade işlenir');
    ok((await z.cagir('POST', '/abone/zil/google/' + ZIL, null, zilG(await belge({ no: 'baska' })))).kod === 200 && (await z.cagir('POST', '/abone/zil/google/' + ZIL, null, 'bozuk')).kod === 200 && z.say('abone') === 1, 'bilinmeyen ve bozuk bildirim satır açmaz');
    const s = yer(); T = T0; const saglam = await belge({ no: 'S', kac: 3 }); await s.dogrula('a', saglam); T += SAAT; await s.cagir('POST', '/abone/zil/google/' + ZIL, null, zilG(saglam)); ok(s.satir().durum === 'aktif', 'sahte "iptal" zili hakkı kapatamaz: yalnız mağazanın yanıtı sayılır');
    ok((await s.cagir('POST', '/abone/zil/google/' + ZIL, null, zilG(saglam))).kod === 503, '10 sn içinde ikinci bildirim: yanıt 503, mağaza yeniden yollar');
    const e = yer({ ZIL_YOL: 'kisa' }); ok((await e.cagir('POST', '/abone/zil/google/kisa', null, zilG(b))).kod === 404 && (await yer({ ZIL_YOL: undefined }).cagir('POST', '/abone/zil/google/undefined', null, {})).kod === 404, 'gizli yol yoksa ya da kısaysa kapalı');
    const p = yer(); await p.dogrula('a', saglam, 'apple'); T += SAAT; const g = { signedPayload: jws({ data: { bundleId: 'com.fundaymorninggames.hoook', signedTransactionInfo: jws({ originalTransactionId: saglam }) } }) }, once = p.satir().denetim; ok((await p.cagir('POST', '/abone/zil/apple/' + ZIL, null, g)).kod === 200 && p.satir().denetim > once, 'Apple bildirimi satırı bulur');
  });
  await bol('yeniden oynatılan ve bozuk belge', async () => {
    const y = yer(), b = await belge({ kac: 1 }); await y.dogrula('a', b); T += SAAT; await y.dogrula('a', b); ok(y.say('abone') === 1 && y.say('abone_uid') === 1, 'aynı belge iki kez: tek satır, tek bağ');
    T = T0 + AY + DK; let d = await y.dogrula('b', b); ok(d.kod === 200 && !d.aktif && d.durum === 'bitti' && y.say('abone_uid', "uid='b'") === 0, 'süresi dolmuş belge başkasında: hak yok, bağ yok');
    const z = yer(); d = await z.dogrula('c', b); ok(!d.aktif && d.durum === 'bitti' && z.say('abone') === 0, 'bitmiş alım için satır açılmaz'); T = T0;
    const p = b.split('.'), oyna = 'sahte.' + Buffer.from(JSON.stringify({ no: 'G1', bas: T0, donem: 99 * AY })).toString('base64url') + '.' + p[2]; ok((await z.dogrula('d', oyna)).kod === 422 && (await z.dogrula('d', 'sacma')).kod === 422, 'değiştirilmiş ve uydurma belge 422');
    ok((await z.dogrula('d', await belge({ paket: 'com.baska.oyun' }))).kod === 422 && (await z.dogrula('d', await belge({ urun: 'altin_paketi' }))).kod === 422 && z.say('abone') === 0, 'başka uygulamanın ya da ürünün alımı 422');
    d = await z.dogrula('d', await belge({ no: 'B', bekle: T0 + DK })); ok(d.kod === 202 && d.hata === 'bekliyor' && z.say('abone') === 0, 'bekleyen ödeme hak vermez'); T += 2 * DK; ok((await z.dogrula('d', await belge({ no: 'B', bekle: T0 + DK }))).aktif, 'ödeme onaylanınca açılır');
    // yerine geçen alım
    const q = yer(), e1 = await belge({ no: 'E1', kac: 12 }), e2 = await belge({ no: 'E2', kac: 12, onceki: 'E1' }); await q.dogrula('a', e1); await q.dogrula('b', e1); d = await q.dogrula('a', e2); ok(d.aktif && q.say('abone_uid', "anahtar = (SELECT anahtar FROM abone WHERE yerine IS NULL)") === 2 && q.say('abone_uid') === 2, 'yerine geçen alım: kimlikler taşındı');
    d = await q.dogrula('x', e1); ok(!d.aktif && q.say('abone_uid', "uid='x'") === 0, 'eski belge yeniden oynatılırsa hak vermez'); ok((await q.dogrula('a', e1)).aktif, 'sahibinin elindeki eski belge açık kartını kapatmaz');
  });
  await bol('iki cihaz ve sınırlar', async () => {
    const y = yer(), b = await belge({ kac: 12 }); await y.dogrula('tel1', b); T += DK; ok((await y.dogrula('tel2', b)).aktif && (await y.durum('tel1')).aktif, 'iki cihaz birlikte açık');
    for (const u of ['c3', 'c4', 'c5']) { T += DK; await y.dogrula(u, b); } T += DK; await y.dogrula('tel1', b); T += DK; await y.dogrula('c6', b); ok(y.say('abone_uid') === 5 && !(await y.durum('tel2')).aktif && (await y.durum('tel1')).aktif, 'altıncı kimlik: en uzun süredir doğrulanmayan düşer');
    let kod = []; for (let i = 0; i < 6; i++) { T += DK; kod.push((await y.dogrula('yeni' + i, b)).kod); } ok(kod.join() === '200,200,200,200,409,409', 'elden ele dolaşan belge: 30 günde 10 yeni kimlik (' + kod + ')'); ok((await y.dogrula('yeni3', b)).aktif, 'bağlı kimlik sınırdan etkilenmez');
    T += 31 * GUN; ok((await y.dogrula('sonra', b)).aktif, 'pencere geçince yeniden bağlanır');
    const z = yer(); kod = []; for (let i = 0; i < 11; i++) kod.push((await z.dogrula('a', b)).kod); ok(kod.filter(x => x === 200).length === 10 && kod[10] === 429, '10 dakikada 10 doğrulama'); ok(!z.db.prepare('SELECT anahtar FROM abone_sinir').get().anahtar.includes('a:'), 'sayaçta kimlik yok'); T += 10 * DK; ok((await z.dogrula('a', b)).kod === 200, 'pencere değişince açılır');
    const S = await Promise.all([1, 2, 3, 4].map(i => yer().dogrula('p' + i, b))); ok(S.every(r => r.aktif), 'ayrı sunucular');
    const e = yer(); await Promise.all([1, 2, 3, 4, 5, 6, 7].map(i => e.dogrula('es' + i, b))); ok(e.say('abone') === 1 && e.say('abone_uid') === 5, 'aynı anda gelenler: tek satır, en çok 5 kimlik');
    const iki = yer(); T = T0; await iki.dogrula('a', await belge({ no: 'g', kac: 1 })); await iki.dogrula('a', await belge({ no: 'p', kac: 3 }), 'apple'); T = T0 + AY + DK; const d = await iki.durum('a'); ok(d.aktif && d.magaza === 'apple', 'iki mağazada abonelik: açık olan döner');
  });
  await bol('mağaza yanıt vermiyor', async () => {
    const y = yer(), b = await belge({ kac: 12, bozuk: [T0 + AY - GUN, T0 + AY + 2 * GUN], onayBozuk: T0 + GUN }); let d = await y.dogrula('a', b); ok(d.aktif && y.satir().onayli === 0, 'Google onayı olmadı: hak var, onay bekler'); T = T0 + 2 * GUN; ok(await y.gunluk() === 0 && y.satir().onayli === 0, 'günlük iş sahte mağazaya sormaz (adres yok)'); await A.aboneGunluk(y.env, T, { magazalar: { google: A.sahteMagaza(SIR, 'google') } }); ok(y.satir().onayli === 1, 'günlük iş onayı tamamlar');
    T = T0 + AY - SAAT; d = await y.durum('a'); ok(d.aktif && y.satir().durum === 'aktif', 'mağaza kapalı, süre sürüyor: hak açık, satır bozulmaz'); T = T0 + AY + SAAT; d = await y.durum('a'); ok(d.kod === 503 && d.hata === 'magaza', 'dönem doldu, mağaza yanıtsız: "bitti" denmez, 503'); ok((await y.dogrula('b', b)).kod === 503 && y.say('abone_uid', "uid='b'") === 0, 'yanıtsızken yeni bağ yok');
    T = T0 + AY + 3 * GUN; ok((await y.durum('a')).aktif, 'mağaza dönünce açık');
    // geç dönen eski yanıt
    const m = { hazir: () => true, anahtar: async () => 'g:x', onayla: async () => {}, sor: async () => ({ urun: 'season_pass', durum: 'bitti', bitis: 5, onayli: 1 }) }; y.db.prepare("UPDATE abone SET denetim = ?, bitis = ?, sorgu = 0").run(T + SAAT, T - 1); await A.aboneGunluk(y.env, T, { magazalar: { google: m } }); ok(y.satir().durum === 'aktif', 'geç dönen eski yanıt yenisini ezmez');
    y.db.prepare("UPDATE abone SET denetim = 1, sorgu = 0").run(); m.sor = async () => null; await A.aboneGunluk(y.env, T, { magazalar: { google: m } }); ok(y.satir().durum === 'bitti', 'süresi dolmuş alımı mağaza artık tanımıyorsa biter');
  });
  await bol('hesap', async () => {
    const y = yer(), b = await belge({ kac: 12 }); await y.dogrula('misafir', b); ok((await y.cagir('POST', '/hesap/tasi', 'bagli.ayse', { eski: 'sahte.misafir' })).kod === 200 && (await y.durum('ayse')).aktif && !(await y.durum('misafir')).aktif, 'misafirin kartı bağlı hesaba geçer');
    await y.dogrula('misafir2', b); ok((await y.cagir('POST', '/hesap/tasi', 'bagli.ayse', { eski: 'sahte.misafir2' })).kod === 200 && y.say('abone_uid') === 1, 'hesapta zaten varsa tek bağ kalır');
    ok(!(await y.durum('mehmet')).aktif, 'telefonda başka hesaba geçilince kart gelmez; geri yükleme bağlar'); ok((await y.dogrula('mehmet', b)).aktif && (await y.durum('ayse')).aktif, 'aynı mağaza hesabı ikinci oyun hesabına bağlanır');
    for (const u of ['bagli.ayse', 'sahte.mehmet']) ok((await y.cagir('POST', '/hesap/sil', u, { onay: true })).kod === 200, 'hesap silme'); ok(y.say('abone_uid') === 0 && y.say('abone') === 1, 'bağ silinir'); T += 2 * SAAT; await y.gunluk(); ok(y.say('abone') === 0 && y.say('abone_sinir') === 0, 'sahipsiz abonelik satırı ve sayaçlar günlük işte silinir');
    ok((await y.dogrula('ayse', b)).aktif, 'mağazadaki abonelik sürüyorsa geri yükleme satırı yeniden açar'); T += 13 * AY; await y.durum('ayse'); T += 181 * GUN; await y.gunluk(); ok(y.say('abone') === 0 && y.say('abone_uid') === 0, '180 gündür kapalı abonelik silinir');
  });
  await bol('canlıda sahte mağaza yok', async () => {
    const y = yer(), b = await belge({ kac: 12 }), canli = { adres: 'https://hoook-skor.ornek.workers.dev' }; const s = await y.cagir('GET', '/abone/saglik', null, undefined, canli); ok(!s.sahte && !s.google && !s.apple, 'canlı adreste sahte kapalı, sır girilmemiş mağazalar kapalı');
    let r = await y.dogrula('a', b, 'google', canli); ok(r.kod === 422 && y.say('abone') === 0, 'anahtar canlıya yanlışlıkla girilse de sahte belge reddedilir'); r = await y.dogrula('a', b, 'apple', canli); ok(r.kod === 422, 'Apple için de'); ok((await y.dogrula('a', 'gercek-gibi-duran-bir-belge', 'google', canli)).hata === 'magaza-kapali', 'gerçek mağaza bağlanana dek 503 magaza-kapali');
    for (const a of ['http://localhost.kotu.com', 'http://127.0.0.1.kotu.com', 'https://kotu.com/?localhost']) ok(!A.sahteAcik(y.env, new URL(a)), 'yerel sayılmaz: ' + a); ok(!A.sahteAcik({ ABONE_SAHTE: 'kisa' }, new URL('http://localhost')) && !A.sahteAcik({}, new URL('http://localhost')) && !A.sahteAcik(y.env, null), 'anahtarsız ya da kısa anahtarla yerelde de kapalı');
    ok((await yer({ ABONE_SAHTE: undefined }).dogrula('a', b)).kod === 422, 'yerelde anahtar yoksa sahte belge 422'); const w = oku('sunucu/wrangler.toml'); ok(!/ABONE_SAHTE|PLAY_HESAP|APPLE_|ZIL_YOL/.test(w), 'wrangler.toml içinde anahtar yok');
    ok(Object.values(A.GERCEK).every(g => !g.hazir({}) && !g.hazir(Object.fromEntries(g.sirlar.map(a => [a, 'x'])))), 'sır yoksa ya da anahtar okunamıyorsa mağaza kapalı');
    ok(await A.GERCEK.google.anahtar('a'.repeat(40)) !== null && await A.GERCEK.google.anahtar('kötü belge') === null && await A.GERCEK.apple.anahtar('2000000123456789') === 'a:2000000123456789' && await A.GERCEK.apple.anahtar("1' OR 1") === null, 'gerçek belge biçimleri');
  });
  await bol('göç 008', async () => {
    const y = yer(), sq = oku('sunucu/goc/008-abonelik.sql'), g = f => f.slice(f.indexOf('CREATE TABLE IF NOT EXISTS abone (')).trim(); ok(g(oku('sunucu/schema.sql').split('\n\n-- Göç 009')[0]) === g(sq) && g(sq).length > 400, 'schema.sql ile göç 008 aynı'); await y.dogrula('a', await belge()); y.db.exec(sq); y.db.exec(sq); ok(y.say('abone') === 1, 'ikinci kez çalışırsa veri kalır'); ok(!/\b(DROP|DELETE|ALTER)\b/.test(sq.replace(/--.*$/gm, '')), 'yalnız ekler'); ok(H.UID_TABLO.some(t => t[0] === 'abone_uid'), 'hesap silme listesinde');
  });

  // ---------- istemci: js/pass.js hak kuralları ----------
  const depoYap = () => { const m = new Map(); return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k), m }; };
  const yeni = () => E.ensure({ best: {} }), rnd = () => 0.5, yanit = o => Object.assign({ aktif: true, durum: 'aktif', bitis: T0 + AY, magaza: 'google', yenilenir: true, simdi: T }, o);
  let kayma = 0; const saat = () => T + kayma, ac = d => P.hakKur({ acik: true, depo: d || depoYap(), saat });
  const pp = (s, ay, b) => { P.kayit(s, ay).pp = P.sezon(ay).bedel * b; return s; }, al = (s, ay, no) => P.al(s, ay, ay + '-20', no, 'p', rnd);
  await bol('anahtar kapalı', async () => {
    const d = depoYap(); d.setItem('hoook.hak', JSON.stringify({ durum: 'aktif', bitis: T0 + AY, sunucu: T, son: T, fark: 0, kim: null })); const once = JSON.stringify([...d.m]); P.hakKur({ acik: false, depo: d, saat });
    const s = pp(yeni(), '2027-01', 12); s.pass.aktif = true; s.pass.bitis = null; s.pass.pAcik = 30; const x = P.durum(s, '2027-01'); ok(!x.aktif && x.hazir === 12 && x.adimlar.every(a => !a.pHazir) && al(s, '2027-01', 1).neden === 'kilitli' && !P.hakYaz(yanit()), 'kapalıyken ücretli şerit kilitli; kayıttaki aktif ve pAcik işe yaramaz');
    ok(!('aktif' in s.pass) && !('bitis' in s.pass) && !E.passAktif(s) && JSON.stringify([...d.m]) === once, 'eski alanlar silinir, deneme sınırı sürer, depoya dokunulmaz'); P.kayit(s, '2027-02'); ok(P.bekleyenSon(s).odul.length === 12, 'sezon dönüşünde yalnız ücretsiz ödüller');
  });
  await bol('süre dolar', async () => {
    kayma = 0; const d = depoYap(); ac(d); const s = pp(yeni(), '2027-01', 8); ok(al(s, '2027-01', 1).neden === 'kilitli' && P.hakHal().sor, 'hak bilinmeden kilitli, sunucuya sorulur'); ok(P.hakYaz(yanit({ bitis: T + 5 * GUN, durum: 'iptal', yenilenir: false }), 'u1'), 'yanıt yazıldı');
    let x = P.durum(s, '2027-01'); ok(x.aktif && x.hazir === 16 && x.adimlar[7].pHazir && !x.adimlar[8].pHazir && E.passAktif(s), 'geç alan geçtiği basamakları alır'); ok(al(s, '2027-01', 1).ok && E.sahip(s, 'ip-kuzey'), 'görünüm verildi');
    T += 5 * GUN; s.pass.pp = 150 * 12; x = P.durum(s, '2027-01'); ok(!x.aktif && x.hak.neden === 'bitti' && !E.passAktif(s) && al(s, '2027-01', 8).ok && al(s, '2027-01', 9).neden === 'kilitli', 'süre doldu: açıkken ulaştıkları onun, sonrakiler kilitli'); ok(x.adimlar[1].pHazir && !x.adimlar[0].pHazir, 'pHazir alınanı göstermez');
    P.kayit(s, '2027-02'); const o = P.bekleyenSon(s).odul; ok(o.length === 12 + 6 && !('pAcik' in s.pass), 'KUSUR KAPANDI: süresi dolmuş abonelik sezon sonunda yalnız 8 basamağın ücretlisini alır (' + o.length + ')');
  });
  await bol('sezon dönerken açık, 31 Ocak', async () => {
    T = Date.UTC(2027, 0, 31, 10); ac(); P.hakYaz(yanit({ bitis: T + 28 * GUN })); const s = pp(yeni(), '2027-01', 30); P.durum(s, '2027-01'); T += GUN; P.durum(s, '2027-02'); ok(P.bekleyenSon(s).odul.length === 61, 'ayın son günü alan: bütün ücretli ödüller sezon sonu kartında'); pp(s, '2027-02', 1); ok(al(s, '2027-02', 1).ok && E.sahip(s, 'ip-kizgin'), 'aynı ödeme Şubat şeridini de açar');
    const t = pp(yeni(), '2027-01', 10); ac(); P.kayit(t, '2027-02'); P.hakYaz(yanit({ bitis: T + 28 * GUN })); P.durum(t, '2027-02'); ok(P.bekleyenSon(t).odul.length === 10, 'Şubat\'ta alan kapanmış Ocak\'ın ücretlisini almaz'); const on = pp(yeni(), '2026-12', 15); ok(P.durum(on, '2026-12').hazir === 15, 'ön sezonda ücretli şerit yok');
  });
  await bol('çevrimdışı', async () => {
    const d = depoYap(); ac(d); P.hakYaz(yanit(), 'u1'); T = T0 + AY + 2 * GUN; ac(d); let h = P.hakHal(); ok(h.acik && h.cevrimdisi && h.sor, 'yenileme öğrenilemedi: 3 gün daha açık'); ok(!P.hakYaz({ hata: 'magaza' }) && !P.hakYaz(null) && P.hakHal().acik, 'hata yanıtı hakkı silmez'); T = T0 + AY + 3 * GUN; h = P.hakHal(); ok(!h.acik && h.neden === 'baglan', 'sonra "bağlanınca açılır"'); P.hakYaz(yanit({ bitis: T0 + 2 * AY })); ok(P.hakHal().acik, 'bağlanınca açık');
    for (const [k, y] of [['iptal', false], ['ek', true]]) { T = T0; ac(); P.hakYaz(yanit({ durum: k, yenilenir: y })); T = T0 + AY - 1; const a = P.hakHal().acik; T = T0 + AY; ok(a && !P.hakHal().acik, k + ': 3 günlük pay yok'); } for (const k of ['askida', 'bitti', 'iade']) { T = T0; ac(); P.hakYaz(yanit({ durum: k })); ok(!P.hakHal().acik, k + ': kapalı'); }
    const b = depoYap(); b.getItem = () => { throw new Error('kapalı'); }; b.setItem = b.getItem; ac(b); P.hakYaz(yanit({ simdi: T })); ok(P.hakHal().acik, 'depo çalışmıyorsa oturum boyunca bellekte'); for (const v of ['{', '{"durum":"aktif"}', '5', '{"durum":"toString","bitis":9e15,"sunucu":1,"son":1,"fark":0}']) { const z = depoYap(); z.setItem('hoook.hak', v); ac(z); ok(!P.hakHal().acik, 'bozuk hak kaydı kapalı sayılır: ' + v); }
  });
  await bol('saat oynama', async () => {
    const d = depoYap(); ac(d); P.hakYaz(yanit()); T = T0 + 20 * GUN; P.hakHal(); kayma = -10 * GUN; ac(d); let h = P.hakHal(); ok(!h.acik && h.neden === 'saat' && h.sor, 'saat 10 gün geri: hak sunucu yanıtına dek kapalı'); P.hakYaz(yanit()); ok(P.hakHal().acik, 'sunucu yanıtı saati düzeltir (saat hâlâ geri)'); T = T0 + AY + 4 * GUN; ok(!P.hakHal().acik, 'geri saatle süre uzamaz');
    kayma = 0; T = T0; ac(); P.hakYaz(yanit()); T += 5 * GUN; P.hakHal(); kayma = -12 * SAAT; ok(P.hakHal().acik, 'yarım günlük düzeltme sorun değil'); kayma = 400 * GUN; ok(!P.hakHal().acik, 'saat ileri: yerelde biter'); kayma = 0; ok(P.hakHal().neden === 'saat' && P.hakYaz(yanit()) && P.hakHal().acik, 'düzelince sunucu yeniden açar'); kayma = 0;
  });
  await bol('iade, hesap değişimi, yedek', async () => {
    const d = depoYap(); ac(d); P.hakYaz(yanit(), 'u1'); const s = pp(yeni(), '2027-01', 6); P.durum(s, '2027-01'); al(s, '2027-01', 1); const a0 = s.cuzdan.ates, once = JSON.stringify(s.dolap.sahip); T += DK; P.hakYaz(yanit({ aktif: false, durum: 'iade', yenilenir: false }), 'u1'); const x = P.durum(s, '2027-01'); ok(!x.aktif && x.hazir === 6 && al(s, '2027-01', 3).neden === 'kilitli' && s.cuzdan.ates === a0 && JSON.stringify(s.dolap.sahip) === once, 'iade: alınmamışlar düşer, verilenler kalır');
    ac(d); T += DK; P.hakYaz(yanit(), 'u1'); P.hakKim('u1'); ok(P.hakHal().acik, 'aynı oyuncu'); P.hakKim('u2'); ok(!P.hakHal().acik && !d.m.has('hoook.hak'), 'başka hesaba geçilince cihazdaki hak silinir'); P.hakYaz(yanit(), 'u2'); T += DK; ok(!P.hakYaz(yanit({ durum: 'bitti', simdi: T - 2 * DK }), 'u2') && P.hakHal().acik, 'geç gelen eski yanıt yazılmaz'); ok(P.hakYaz(yanit({ durum: 'yok', bitis: 0 }), 'u2') && P.hakHal().durum === 'yok', '"yok" yanıtı kapatır');
    ac(); const kod = JSON.stringify(Object.assign(yeni(), { pass: { ay: '2027-01', pp: 4500, alinan: { u: [], p: [] }, aktif: true, bitis: T + AY } })), y = JSON.parse(kod); E.ensure(y); const q = P.durum(y, '2027-01'); ok(!q.aktif && q.basamak === 30 && al(y, '2027-01', 1).neden === 'kilitli' && !('aktif' in y.pass), 'eski yedek kodundaki aktif hak vermez, puan durur');
    P.hakYaz(yanit(), 'u1'); P.durum(y, '2027-01'); ok(!/hoook\.hak|magaza|"bitis"/.test(JSON.stringify(y)), 'kayda ve yedek koduna hak yazılmaz'); const i0 = { best: {}, pass: { ay: '2027-01', pp: 5, toplamPP: 5, alinan: { u: [], p: [] }, bekleyen: [], aktif: false, bitis: null } }, i1 = JSON.parse(JSON.stringify(i0)); delete i1.pass.aktif; delete i1.pass.bitis; ok(HI.imza(i0) === HI.imza(i1), 'alanın kalkması hesap eşitlemesinde değişiklik sayılmaz');
  });
  await bol('uçtan uca', async () => { // sunucu yanıtı olduğu gibi istemciye
    kayma = -3 * SAAT; const y = yer(), b = await belge({ kac: 2 }), tel1 = depoYap(), tel2 = depoYap(), s = pp(yeni(), '2027-01', 6); ac(tel1); ok(P.hakYaz(await y.dogrula('u1', b), 'u1') && P.durum(s, '2027-01').hazir === 12, 'telefon 1: satın aldı');
    ac(tel2); ok(P.hakYaz(await y.durum('u1'), 'u1') && P.hakHal().acik, 'telefon 2, aynı hesap: açık'); ac(tel2); P.hakYaz(await y.durum('u9'), 'u9'); ok(!P.hakHal().acik, 'başka hesap: kapalı'); T = T0 + AY + SAAT; ac(tel1); ok(P.hakHal().cevrimdisi && P.hakYaz(await y.durum('u1'), 'u1') && !P.hakHal().cevrimdisi && P.hakHal().bitis === T0 + 2 * AY, 'yenileme sunucudan öğrenilir'); T = T0 + 2 * AY + SAAT; P.hakYaz(await y.durum('u1'), 'u1'); ok(!P.hakHal().acik && P.hakHal().neden === 'bitti', 'bitince kapanır'); kayma = 0;
  });
  P.hakKur({ acik: false });
})().catch(e => { hata++; console.log('  HATA ' + (e.stack || e)); }).then(() => { console.log(hata ? hata + ' HATA / ' + n : 'Tamam: sezon kartı aboneliği, ' + n + ' denetim'); process.exit(hata ? 1 : 0); });
