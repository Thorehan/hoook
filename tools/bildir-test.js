// Sıralamadaki adı bildirme ve gizleme (Görev 81, göç 009). Gerçek Worker kodu + bellekte SQLite; istemcinin gizli listesi (js/bildir.js). Ağ yok. node tools/bildir-test.js
'use strict';
const fs = require('fs'), path = require('path');
const { kur } = require('./sahte-sunucu.js'), W = require('../sunucu/src/index.js'), B = require('../sunucu/src/bildir.js'), H = require('../sunucu/src/hesap.js'), I = require('../js/bildir.js');
const oku = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8').replace(/\r\n/g, '\n');
let n = 0, hata = 0; const ok = (c, m) => { n++; if (!c) { hata++; console.log('  HATA ' + m); } };
const DK = 60e3, GUN = 864e5, T0 = Date.UTC(2027, 0, 13, 9), TAHTA = 'h-2027-01-11'; let T = T0;
const belgeOku = b => { const m = /^(sahte|bagli)\.([\w-]{1,64})$/.exec(b); return m ? { uid: m[2], bagli: m[1] === 'bagli', giris: Math.floor(T / 1000) - 5 } : null; };
function yer() {
  const k = kur({ saat: () => T }), db = k.db, env = k.env;
  const cagir = async (yontem, yol, kim, govde) => {
    const r = await W.isle(new Request('http://localhost' + yol, { method: yontem, headers: Object.assign({ Origin: 'http://localhost:8766' }, kim ? { Authorization: 'Bearer ' + (/\./.test(kim) ? kim : 'sahte.' + kim) } : {}), body: govde == null ? undefined : typeof govde === 'string' ? govde : JSON.stringify(govde) }), env, { belgeOku, dogrula: async b => (belgeOku(b) || {}).uid || null, simdi: T });
    const metin = await r.text(); return Object.assign(JSON.parse(metin), { kod: r.status, metin });
  };
  const skor = (uid, ad, puan) => db.prepare('INSERT INTO skorlar (tahta, uid, ad, puan, metre, zaman) VALUES (?, ?, ?, ?, ?, ?)').run(TAHTA, uid, ad, puan, 100, T);
  return { db, env, cagir, skor, bildir: async (kim, hedef, tahta) => cagir('POST', '/ad/bildir', kim, { tahta: tahta || TAHTA, kim: await B.kimOzet(hedef, tahta || TAHTA) }), tablo: ek => cagir('GET', '/tablo?tahta=' + TAHTA + (ek || '')),
    say: (t, q) => db.prepare('SELECT COUNT(*) AS n FROM ' + t + (q ? ' WHERE ' + q : '')).get().n, gunluk: async () => { let b; await W.default.scheduled({ scheduledTime: T }, env, { waitUntil: p => { b = p; } }); return b; } };
}
(async () => {
  const bol = async (ad, f) => { T = T0; try { await f(); } catch (e) { ok(false, ad + ': ' + (e.stack || e)); } };
  await bol('göç yok', async () => { // ilk sırada: tablo varlığı bir kez öğrenilir
    const y = yer(); y.db.exec('DROP TABLE ad_bildirim; DROP TABLE ad_gizli'); y.skor('a', 'Ada', 900);
    const t = await y.tablo('&kim=1'); ok(t.kod === 200 && t.satirlar.length === 1 && t.satirlar[0].ad === 'Ada' && !('kim' in t.satirlar[0]), 'göç yokken sıralama aynı, kim yok');
    ok((await y.bildir('b', 'a')).kod === 503 && (await y.cagir('POST', '/hesap/sil', 'a', { onay: true })).kod === 200 && await y.gunluk() === 0, 'göç yokken bildirme 503; silme ve temizlik çalışır');
  });
  await bol('sıralama', async () => {
    const y = yer(); y.skor('ada-uid', 'Ada', 900); y.skor('can-uid', 'Can', 800);
    const d = await y.tablo(), k = await y.tablo('&kim=1');
    ok(JSON.stringify(d.satirlar) === '[{"ad":"Ada","puan":900,"metre":100},{"ad":"Can","puan":800,"metre":100}]', 'kim istenmezse yanıt eskisiyle birebir');
    ok(k.satirlar.every(s => /^[0-9a-f]{16}$/.test(s.kim)) && k.satirlar[0].kim !== k.satirlar[1].kim && k.satirlar[0].kim === await B.kimOzet('ada-uid', TAHTA) && k.satirlar[0].kim !== await B.kimOzet('ada-uid', 'h-2027-01-18') && k.satirlar[0].kim !== await B.kimOzet('ada-uid', 'g-2027-01-11') && !/-uid/.test(k.metin), 'kim: kısa özet, kimlik dönmez; her tabloda başka');
  });
  await bol('bildirme', async () => {
    const y = yer(); y.skor('a', 'Kötü Ad', 900); y.skor('b', 'Can', 800);
    ok((await y.bildir(null, 'a')).kod === 401 && (await y.cagir('POST', '/ad/bildir', 'b', '{')).kod === 400 && (await y.cagir('POST', '/ad/bildir', 'b', { tahta: TAHTA, kim: 'a' })).kod === 400 && (await y.bildir('b', 'a', "h-2027-01-11' OR 1")).kod === 400 && (await y.cagir('POST', '/ad/bildir', 'b', 'x'.repeat(600))).kod === 413, 'belgesiz ve bozuk istek reddedilir');
    ok((await y.bildir('a', 'a')).hata === 'kendin' && (await y.bildir('b', 'olmayan')).kod === 404 && y.say('ad_bildirim') === 0, 'kendini ve olmayanı bildirme yazılmaz');
    ok((await y.bildir('b', 'a')).kod === 200 && (await y.bildir('b', 'a')).kod === 200 && (await y.bildir('puansiz', 'a')).kod === 200 && y.say('ad_bildirim') === 2, 'aynı kişi bir kez sayar; puanı olmayan misafir de bildirir');
    ok(y.db.prepare("SELECT ad FROM ad_bildirim WHERE bildiren = 'b'").get().ad === 'Kötü Ad' && (await y.tablo()).satirlar[0].ad === 'Kötü Ad', 'ad sunucunun tablosundan; kendiliğinden gizleme yok');
    y.db.exec("UPDATE skorlar SET ad = 'Yeni Ad' WHERE uid = 'a'"); await y.bildir('b', 'a'); ok(y.db.prepare("SELECT ad FROM ad_bildirim WHERE bildiren = 'b'").get().ad === 'Yeni Ad' && y.say('ad_bildirim') === 2, 'değişen ad güncellenir');
  });
  await bol('sınırlar', async () => {
    const y = yer(); for (let i = 0; i < 30; i++) y.skor('u' + i, 'Oyuncu ' + i, 900 - i);
    let r = []; for (let i = 0; i < 12; i++) { r.push((await y.bildir('z', 'u' + i)).kod); T += 11 * DK; }
    ok(r.slice(0, 10).every(k => k === 200) && r[10] === 429 && r[11] === 429 && y.say('ad_bildirim') === 10, 'kişi başına 24 saatte 10: ' + r); T += GUN; ok((await y.bildir('z', 'u11')).kod === 200, 'ertesi gün açılır');
    T = Math.ceil(T / (10 * DK)) * 10 * DK; r = []; for (let i = 0; i < 16; i++) r.push((await y.bildir('q', 'u0')).kod); ok(r.slice(0, 15).every(k => k === 200) && r[15] === 429, '10 dakikada 15 deneme: ' + r);
    for (let i = 0; i < 60; i++) await y.bildir('kalabalik' + i, 'u5'); ok(y.say('ad_bildirim', "hedef = 'u5'") === B.AYAR.hedefUst && (await y.tablo()).satirlar[5].ad === 'Oyuncu 5', 'toplu bildirim: hedef başına 50 satır, ad görünmeye devam eder');
  });
  await bol('yönetici gizlemesi ve temizlik', async () => {
    const y = yer(); y.skor('a', 'Kötü Ad', 900); y.skor('b', 'Can', 800); await y.bildir('b', 'a'); y.db.prepare('INSERT INTO ad_gizli VALUES (?, ?)').run('a', T); y.db.prepare('INSERT INTO ad_gizli VALUES (?, ?)').run('gitmis', T);
    ok((await y.tablo()).satirlar.map(s => s.ad).join() === 'Tırmanıcı,Can', 'gizlenen ad herkese Tırmanıcı');
    T += 59 * GUN; ok(await y.gunluk() === 0 && y.say('ad_bildirim') === 1, '59 gün: durur'); y.db.prepare("INSERT INTO skorlar (tahta, uid, ad, puan, metre, zaman) VALUES ('h-2027-03-15', 'a', 'Kötü Ad', 5, 5, ?)").run(T); T += 2 * GUN; await y.gunluk();
    ok(y.say('ad_bildirim') === 0 && y.say('ad_gizli', "uid = 'a'") === 1 && y.say('ad_gizli', "uid = 'gitmis'") === 0, '61 gün: bildirim silinir; oynayan oyuncunun gizlemesi durur');
  });
  await bol('hesap', async () => {
    const y = yer(); y.skor('a', 'Ada', 900); y.skor('b', 'Can', 800); await y.bildir('b', 'a'); await y.bildir('a', 'b'); y.db.prepare('INSERT INTO ad_gizli VALUES (?, ?)').run('a', T);
    ok((await y.cagir('POST', '/hesap/tasi', 'bagli.c', { eski: 'sahte.a' })).kod === 200 && y.say('ad_gizli', "uid = 'c'") === 1 && y.say('ad_gizli') === 1 && y.say('ad_bildirim') === 0, 'hesaba bağlanmak gizlemeyi kaldırmaz; misafirin satırları silinir');
    ok(['ad_bildirim', 'ad_gizli'].every(t => H.UID_TABLO.some(x => x[0] === t)), 'hesap silme listesinde');
  });
  await bol('göç dosyası', async () => {
    const y = yer(), sq = oku('sunucu/goc/009-ad-bildirim.sql'), g = f => f.slice(f.indexOf('CREATE TABLE IF NOT EXISTS ad_bildirim (')).trim(); ok(g(oku('sunucu/schema.sql')) === g(sq) && g(sq).length > 300, 'schema.sql ile göç 009 aynı');
    y.db.prepare('INSERT INTO ad_gizli VALUES (?, ?)').run('a', T); y.db.exec(sq); y.db.exec(sq); ok(y.say('ad_gizli') === 1 && !/\b(DROP|DELETE|ALTER)\b/.test(sq.replace(/--.*$/gm, '')), 'ikinci kez çalışırsa veri kalır, yalnız ekler');
  });
  await bol('istemci', async () => {
    const d = {}, depo = { getItem: k => (k in d ? d[k] : null), setItem: (k, v) => { d[k] = v; }, removeItem: k => { delete d[k]; } }, x = i => i.toString(16).padStart(16, '0'); let kod = [], oturum = { uid: 'u', belge: 'b', bitis: 9 }, giden = [];
    const O = { oturum: () => Promise.resolve(oturum), ic: { adres: y => y, oturumOku: () => oturum, oturumYaz: s => { oturum = s; }, getir: (u, s) => { giden.push([u, s]); const k = kod.shift(); return k === 'ag' ? Promise.reject(new Error('ağ')) : Promise.resolve({ kod: k }); } } }, B2 = I.olustur({ depo, O });
    ok(!B2.gizli(x(1), 'Ad') && !Object.keys(d).length, 'boşta depoya yazmaz'); B2.gizle(x(1), 'Bir'); B2.gizle(x(2), 'İki'); B2.gizle(x(1), 'Bir'); ok(B2.liste().length === 2 && B2.gizli(x(1), 'Bir'), 'gizle: tekrar etmez');
    ok(B2.gizli(x(9), 'Bir') && B2.gizli(x(1), 'Yeni Ad') && !B2.gizli(x(9), 'Üç'), 'sonraki tabloda adla, aynı tabloda ad değişse de özetle gizli'); B2.gizle(x(9), 'Bir', false); B2.gizle(x(2), 'İki', false); ok(!(I.DEPO in d), 'göster: başka tablodan da açılır, liste boşalınca anahtar gider');
    B2.gizle(x(3), 'Tırmanıcı'); ok(B2.gizli(x(3), 'Tırmanıcı') && !B2.gizli(x(4), 'Tırmanıcı'), 'ortak ad yalnız özetle gizlenir'); B2.gizle(x(3), 'Tırmanıcı', false);
    for (let i = 0; i < 230; i++) B2.gizle(x(i), 'Ad ' + i); ok(B2.liste().length === I.UST && B2.gizli(x(229), 'q') && !B2.gizli(x(0), 'Ad 0'), 'en yeni 200'); d[I.DEPO] = '{bozuk'; ok(!B2.liste().length, 'bozuk depo boş sayılır'); d[I.DEPO] = '["<b>",5,{"k":"z","a":"b"}]'; ok(!B2.liste().length, 'yabancı değer atılır');
    kod = [200]; ok(await B2.bildir('h-1', x(1)) === 'tamam' && JSON.stringify(JSON.parse(giden[0][1].body)) === JSON.stringify({ tahta: 'h-1', kim: x(1) }), 'bildir: yalnız tahta ve kim gider'); kod = [429]; ok(await B2.bildir('h-1', x(1)) === 'cok', '429');
    giden = []; kod = [401, 200]; ok(await B2.bildir('h-1', x(1)) === 'tamam' && giden.length === 2 && oturum.bitis === 0, '401: belge bir kez yenilenir'); giden = []; kod = [401, 401, 200]; ok(await B2.bildir('h-1', x(1)) === 'olmadi' && giden.length === 2, 'iki 401: vazgeçer');
    for (const k of [404, 503, 'ag']) { kod = [k]; ok(await B2.bildir('h-1', x(1)) === 'olmadi', 'hata sessiz: ' + k); }
  });
  console.log(hata ? hata + ' HATA / ' + n : 'Tamam: ' + n + ' adı bildirme denetimi (sunucu, sınırlar, gizleme, göç, istemci)'); process.exit(hata ? 1 : 0);
})();
