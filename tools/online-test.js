// Online testi: meydan okuma bağlantısı, skor tablosu istemcisi ve skor sunucusu (gerçek Worker kodu, SQLite, sahte Firebase).
//   node tools/online-test.js
const { kur } = require('./sahte-sunucu.js');
const fs = require('fs'), os = require('os'), path = require('path'), { pathToFileURL } = require('url'), { execFileSync } = require('child_process');
const W = require('../sunucu/src/index.js');
let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('HATA:', m); } };
// tarayıcı deposunun yerine geçen küçük nesne (online.js localStorage'dan ayar ve oturum okur)
const kasa = {};
global.localStorage = { getItem: k => (k in kasa ? kasa[k] : null), setItem: (k, v) => { kasa[k] = String(v); }, removeItem: k => { delete kasa[k]; } };
const O = require('../js/online.js');
ok(/^https:\/\/.+\.workers\.dev$/.test(O.AYAR.url) && O.AYAR.firebase.length > 20, 'canlı ayar dolu (Worker adresi ve Firebase anahtarı)');
O.AYAR.url = ''; O.AYAR.firebase = ''; // testler canlı sunucuya gitmez: kapalı ayardan başlar

// ---- meydan okuma: kodla / çöz ----
const m = { tur: 's', seed: 3999999999, puan: 2450, ad: 'Çıra & <Kor>' };
const kod = O.meydanKodla(m), geri = O.meydanCoz(kod);
ok(geri && geri.seed === m.seed && geri.puan === 2450 && geri.tur === 's', 'kodla → çöz aynı tohum ve puan');
ok(geri.ad === 'Çıra Kor', 'ad temizlenir (işaretler atılır)');
ok(O.meydanCoz('h-' + (12345).toString(36) + '-900-Ali').tur === 'h', 'haftalık türü');
ok(O.meydanCoz('x-1-2-3') === null && O.meydanCoz('s-zzzzzzzz-1-a') === null && O.meydanCoz('') === null && O.meydanCoz('s-1--a') === null, 'bozuk bağlantı reddedilir');
ok(O.meydanCoz('s-1-5-%E0%A4%A') === null, 'bozuk ad kodlaması reddedilir');
ok(O.meydanBaglanti('https://ornek.test/kuyu/', m).indexOf('?meydan=s-') > 0, 'bağlantı biçimi');

// ---- sunucu: ad süzgeci, açık tahtalar ----
ok(W.temizAd('Sik kafa') === 'Tırmanıcı' && W.temizAd('AMK') === 'Tırmanıcı' && W.temizAd('or0spu') === 'Tırmanıcı' && W.temizAd('f u c k') === 'Tırmanıcı', 'kaba ad süzülür');
ok(W.temizAd('Işık') === 'Işık' && W.temizAd('Kamil') === 'Kamil' && W.temizAd('Sıkı Kor') === 'Sıkı Kor' && W.temizAd('  Ali   Can ') === 'Ali Can', 'olağan ad bozulmaz');
const PZT = Date.UTC(2026, 10, 22, 21, 10); // 23/11/2026 pazartesi 00:10 (Türkiye)
ok(W.acikTahtalar(PZT).has('h-2026-11-16') && W.acikTahtalar(PZT).has('g-2026-11-22') && W.acikTahtalar(PZT).has('h-2026-11-23'), 'gece yarısından sonra 30 dk eski tahtaya yazılır');
ok(!W.acikTahtalar(PZT + 3600e3).has('h-2026-11-16') && !W.acikTahtalar(PZT + 3600e3).has('g-2026-11-22'), '30 dk sonra eski tahta kapanır');

// ---- sunucu: Firebase belgesi (RS256) ----
async function belgeTesti() {
  const s = crypto.subtle, enc = o => Buffer.from(JSON.stringify(o)).toString('base64url');
  const cift = await s.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
  const jwk = Object.assign(await s.exportKey('jwk', cift.publicKey), { kid: 'a1' });
  const sn = 1800000000, simdi = sn * 1000;
  const imzala = async (ic, kid) => {
    const g = enc({ alg: 'RS256', kid: kid || 'a1', typ: 'JWT' }) + '.' + enc(ic);
    return g + '.' + Buffer.from(await s.sign('RSASSA-PKCS1-v1_5', cift.privateKey, new TextEncoder().encode(g))).toString('base64url');
  };
  const ic = { aud: 'kuyu-p', iss: 'https://securetoken.google.com/kuyu-p', sub: 'uid123', iat: sn - 10, auth_time: sn - 10, exp: sn + 3000 };
  ok(await W.belgeDogrula(await imzala(ic), 'kuyu-p', [jwk], simdi) === 'uid123', 'geçerli belge kabul edilir');
  ok(await W.belgeDogrula(await imzala(Object.assign({}, ic, { aud: 'baska' })), 'kuyu-p', [jwk], simdi) === null, 'başka proje reddedilir');
  ok(await W.belgeDogrula(await imzala(Object.assign({}, ic, { exp: sn - 1 })), 'kuyu-p', [jwk], simdi) === null, 'süresi geçmiş belge reddedilir');
  ok(await W.belgeDogrula(await imzala(ic, 'yok'), 'kuyu-p', [jwk], simdi) === null, 'bilinmeyen anahtar reddedilir');
  const b = await imzala(ic), p = b.split('.');
  ok(await W.belgeDogrula(p[0] + '.' + enc(Object.assign({}, ic, { sub: 'baskasi' })) + '.' + p[2], 'kuyu-p', [jwk], simdi) === null, 'değiştirilmiş belge reddedilir');
  ok(await W.belgeDogrula('bozuk', 'kuyu-p', [jwk], simdi) === null && await W.belgeDogrula(b, '', [jwk], simdi) === null, 'bozuk belge ve boş proje reddedilir');
}

// ---- v0.99.86 (Görev 24) kapalı deneme: etiket, grup alanı, yerelde gönderilmeme, ?olcum_gonder=0, eski Worker uyumu ----
// Eski Worker: şu an dağıtılmış sürümün kaynağı (Görev 24'ten önceki commit), git'ten okunur; içe aktarmalar bugünkü dosyalara bağlanır
// (ad.js, oda.js, kuyruk*.js ve js/kapisma-ag.js Görev 24'te değişmedi). git yoksa bu adım atlanır (uyarıyla).
const ESKI_WORKER = 'bacb024';
async function eskiWorker() {
  let kod; try { kod = execFileSync('git', ['show', ESKI_WORKER + ':sunucu/src/index.js'], { cwd: path.join(__dirname, '..'), encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { return null; }
  const src = path.join(__dirname, '../sunucu/src/'), js = path.join(__dirname, '../js/');
  kod = kod.replace(/from '\.\/([\w-]+\.js)'/g, (m, f) => `from '${pathToFileURL(src + f).href}'`).replace(/from '\.\.\/\.\.\/js\/([\w-]+\.js)'/g, (m, f) => `from '${pathToFileURL(js + f).href}'`);
  const dosya = path.join(os.tmpdir(), 'hoook-eski-worker-' + process.pid + '.mjs');
  fs.writeFileSync(dosya, kod);
  try { return await import(pathToFileURL(dosya).href); } finally { try { fs.unlinkSync(dosya); } catch (e) {} }
}
const gercekSimdi = Date.now; let saatEk = 0; // istemcinin 20 sn gönderim aralığı için saat ileri alınır
const ileri = () => { saatEk += 21000; saat += 21000; Date.now = () => gercekSimdi() + saatEk; }; // sunucunun saati de (20 sn olay aralığı)
const kuyruk = k => JSON.parse(localStorage.getItem(k) || '{}');
async function denemeTesti(url) {
  const oturumOnce = kasa['kuyu.oturum']; // sonraki testler A oyuncusunun oturumunu bekler
  const D = 'kuyu.deneme', OD = 'kuyu.olay.d', yerelAyar = { url, firebase: 'deneme', kimlikUrl: url, yenileUrl: url, olcum: true };
  localStorage.setItem('kuyu.online', JSON.stringify(yerelAyar));
  ok(O.denemeKur('?deneme=') === null && O.denemeKur('?deneme=d1x23456789') === null && O.denemeKur('?deneme=d%C4%B1') === null && O.denemeKur('?deneme=d-1') === null && O.denemeKur('?deneme=sarnic') === null && !localStorage.getItem(D), 'geçersiz etiket yok sayılır (boş, 8+ karakter, Türkçe harf, işaret, geliştirme denemesi)');
  ok(O.denemeGrup() === null, 'etiketsiz cihazda grup yok');
  O.olay('b_gecis', 7, 10, 1); O.denemeOlay('d_basla', 7);
  ok(kuyruk('kuyu.olay')['b_gecis:7'] && !kuyruk('kuyu.olay')['d_basla:7'] && !localStorage.getItem(OD), 'etiketsizde olay eski kuyrukta, deneme olayı hiç yazılmaz');
  ileri(); const g0 = O.olayGonder(); ok(await g0 === true, 'etiketsiz gönderim eskisi gibi');
  const d = O.denemeKur('?x=1&deneme=D1');
  ok(d && d.g === 'd1' && O.denemeGrup() === 'd1' && JSON.parse(localStorage.getItem(D)).ilk === O.yerelGun(), 'etiket küçük harfle kayda yazılır (ilk gün yerel)');
  ok(O.denemeKur('?deneme=d2').g === 'd1' && O.denemeKur('').g === 'd1', 'sonraki açılışlarda parametre gerekmez, başka etiket ilkini değiştirmez');
  O.olay('b_gecis', 3, 20, 1); O.olay('acilis', 0); O.denemeOlay('d_basla', 3); O.denemeOlay('d_basla', 3); O.denemeOlay('ds_bos', 3, 4, 0.5); O.denemeOlay('og_yok', 1);
  ok(!kuyruk('kuyu.olay')['b_gecis:3'] && kuyruk(OD)['b_gecis:3'][0] === 1 && kuyruk(OD)['d_basla:3'][0] === 2, 'etiketli cihazın olayları ayrı kuyrukta');
  // sahte fetch sayacı: gönderilen gövde görülür
  const gf = global.fetch; let son = null; global.fetch = (u, o) => { if (/\/olay$/.test(u)) son = JSON.parse(o.body); return gf(u, o); };
  ileri(); ok(await O.olayGonder() === true && Object.keys(kuyruk(OD)).length === 0, 'grup sayaçları yeni Worker\'a gider, cihazdan düşer');
  ok(son && Array.isArray(son.sayaclar) && son.sayaclar.length === 0 && son.deneme && son.deneme.grup === 'd1' && son.deneme.sayaclar.length === 5, 'grup ayrı alanda: { sayaclar: [], deneme: { grup, sayaclar } }');
  const gs = KURd().prepare("SELECT tur, bolum, sayi, sure, ilerleme FROM olay_grup WHERE grup = 'd1'").all(), gb = t => gs.find(r => r.tur === t) || {};
  ok(gs.length === 4 && gb('d_basla').sayi === 2 && gb('ds_bos').ilerleme === 50 && gb('acilis').sayi === 1 && !gb('og_yok').tur, 'sunucuda grup × olay × bölüm (gün yok); tanımsız tür atlanır');
  ok(!KURd().prepare("SELECT * FROM olay_sayac WHERE tur = 'd_basla' OR (tur = 'b_gecis' AND bolum = 3)").all().length, 'grup olayları genel sayaçlara karışmaz');
  const oyuncuOnce = KURd().prepare('SELECT COUNT(*) AS n FROM olay_oyuncu').get().n;
  ok(oyuncuOnce === 1, 'yalnız grup satırı gelen istek günlük etkin oyuncuya yazılmaz');
  // sunucu: ayrılmış ve bozuk etiket
  ok(W.grupGecerli('d1') && !W.grupGecerli('test') && !W.grupGecerli('test1') && !W.grupGecerli('yerel') && !W.grupGecerli('D1') && !W.grupGecerli('abcdefghi') && !W.grupGecerli('a b') && !W.grupGecerli(5), 'sunucu grubu doğrular: [a-z0-9]{1,8}, test* ve ayrılmışlar red');
  saat += 21000;
  let y = await gf(url + '/olay', { method: 'POST', headers: { Authorization: 'Bearer ' + (await O.oturum()).belge }, body: JSON.stringify({ sayaclar: [], deneme: { grup: 'test1', sayaclar: [['d_basla', 1, 1, 0, 0]] } }) });
  ok(y.status === 400 && !KURd().prepare("SELECT * FROM olay_grup WHERE grup = 'test1'").all().length, '"test" ile başlayan etiket reddedilir (400, yazılmaz)');
  // istemci: 400'de deneme sayaçları düşer (kuyruk büyümez); yerelde (localhost) gerçek sunucuya gitmez
  localStorage.setItem(D, JSON.stringify(Object.assign(JSON.parse(localStorage.getItem(D)), { g: 'test1' })));
  O.denemeOlay('d_basla', 4); ileri(); ok(await O.olayGonder() === false && Object.keys(kuyruk(OD)).length === 0, 'reddedilen grup: istemci deneme sayaçlarını düşer');
  localStorage.setItem(D, JSON.stringify(Object.assign(JSON.parse(localStorage.getItem(D)), { g: 'd1' })));
  globalThis.location = { search: '', hostname: 'localhost' };
  localStorage.setItem('kuyu.online', JSON.stringify(Object.assign({}, yerelAyar, { url: 'https://hoook-ornek.example.workers.dev' })));
  son = null; O.denemeOlay('d_basla', 5); ileri();
  ok(!O.denemeGonderilir() && await O.olayGonder() === false && son === null && !kuyruk(OD)['d_basla:5'], 'localhost sayfasında etiketli olay gerçek sunucuya gitmez (v0.99.93: yerel kilit, toplanmaz da)');
  // v0.99.93: yerel kökende gerçek sunucu varsayılan kapalı (ölçüm, skor, Firebase girişi, oda, eşleşme); ?olcum_gonder=1 sekmeye açar
  const ssDepo = {}; globalThis.sessionStorage = { getItem: k => (k in ssDepo ? ssDepo[k] : null), setItem: (k, v) => { ssDepo[k] = String(v); }, removeItem: k => { delete ssDepo[k]; } };
  ok(O.yerelKilit() && !O.acik() && !O.olcumAcik(), 'localhost + gerçek sunucu: parametresiz açılışta online kapalı');
  son = null; O.olay('acilis', 0); ileri(); ok(await O.olayGonder() === false && son === null, 'localhost parametresiz: açılış sayacı gönderilmez, istek yok');
  globalThis.location = { search: '?olcum_gonder=1', hostname: 'localhost' }; ok(!O.yerelKilit() && O.acik(), '?olcum_gonder=1 yerel sekmede gerçek sunucuyu açar');
  globalThis.location = { search: '', hostname: 'localhost' }; ok(O.acik(), 'açma sekme boyunca kalır (sessionStorage)');
  globalThis.location = { search: '?olcum_gonder=0', hostname: 'localhost' }; ok(O.yerelKilit() && !O.acik(), '?olcum_gonder=0 geri kapatır');
  globalThis.location = { search: '', hostname: '127.0.0.1' }; ok(!O.acik(), '127.0.0.1 de kilitli');
  globalThis.location = { search: '', hostname: 'thorehan.github.io' }; ok(!O.yerelKilit() && O.acik(), 'yayındaki adreste kilit yok');
  globalThis.location = { search: '', hostname: 'localhost' };
  globalThis.location = { search: '', hostname: '127.0.0.1' }; ok(!O.denemeGonderilir(), '127.0.0.1 de yerel');
  globalThis.location = { search: '', hostname: '[::1]' }; ok(!O.denemeGonderilir(), '[::1] de yerel');
  localStorage.setItem('kuyu.online', JSON.stringify(yerelAyar));
  globalThis.location = { search: '', hostname: 'localhost' }; ok(O.denemeGonderilir(), 'yerel sayfa + yerel sahte sunucu (?online=yerel): gönderilir');
  globalThis.location = { search: '?olcum_gonder=0', hostname: 'thorehan.github.io' };
  O.denemeOlay('d_basla', 6); ileri();
  ok(!O.olcumAcik() && !kuyruk(OD)['d_basla:6'] && await O.olayGonder() === false, '?olcum_gonder=0 deneme cihazında da toplamaz ve göndermez');
  globalThis.location = { search: '', hostname: 'thorehan.github.io' }; ok(O.denemeGonderilir(), 'yayındaki adreste gönderilir');
  ileri(); await O.olayGonder(); delete globalThis.location;
  // kuyruk sınırı: en çok 200 satır, satır başına en çok 500
  for (let i = 0; i < 260; i++) O.denemeOlay('d_basla', 1000 + i);
  for (let i = 0; i < 520; i++) O.denemeOlay('d_kisa', 1);
  ok(Object.keys(kuyruk(OD)).length === 200 && !kuyruk(OD)['d_kisa:1'], 'deneme kuyruğu 200 satırda durur');
  localStorage.setItem(OD, '{}'); for (let i = 0; i < 520; i++) O.denemeOlay('d_kisa', 1);
  ok(kuyruk(OD)['d_kisa:1'][0] === 500, 'satır başına en çok 500 (sunucu sınırı)');
  // Ayarlar'dan kapatınca deneme kuyruğu da silinir
  O.olcumIzin(false); ok(!localStorage.getItem(OD) && !O.olcumAcik(), 'Anonim istatistik kapatılınca deneme sayaçları silinir'); O.olcumIzin(true);
  // ---- eski (dağıtılmış) Worker ile ----
  const WE = await eskiWorker();
  if (!WE) { console.log('  uyarı: git yok, eski Worker uyum testi atlandı'); } else {
    const K2 = kur({ worker: WE, saat: () => (saat += 21000) }); await new Promise(r => K2.sunucu.listen(0, r));
    const u2 = 'http://localhost:' + K2.sunucu.address().port;
    localStorage.setItem('kuyu.online', JSON.stringify({ url: u2, firebase: 'deneme', kimlikUrl: u2, yenileUrl: u2, olcum: true })); delete kasa['kuyu.oturum'];
    localStorage.setItem(OD, '{}');
    O.denemeOlay('d_basla', 2); O.olay('b_olum', 2, 5, 0.3); ileri();
    ok(await O.olayGonder() === false && Object.keys(kuyruk(OD)).length === 0, 'eski Worker: yalnız grup satırı → 400, istemci deneme sayaçlarını düşer (kuyruk büyümez)');
    localStorage.setItem(D, JSON.stringify(Object.assign(JSON.parse(localStorage.getItem(D)), { g: null })));
    O.olay('b_gecis', 9, 30, 1); O.olay('acilis', 0); ileri();
    ok(O.denemeGrup() === null && await O.olayGonder() === true && !Object.keys(kuyruk('kuyu.olay')).length, 'eski Worker: etiketsiz sayaçlar eskisi gibi gider');
    localStorage.setItem('kuyu.olay', JSON.stringify({ 'b_terk:9': [1, 4, 20] }));
    localStorage.setItem(D, JSON.stringify(Object.assign(JSON.parse(localStorage.getItem(D)), { g: 'd1' }))); O.denemeOlay('d_cik', 9); ileri();
    ok(await O.olayGonder() === true && !Object.keys(kuyruk('kuyu.olay')).length && !Object.keys(kuyruk(OD)).length, 'eski Worker: karışık istekte etiketsizler yazılır, grup alanı yok sayılır, ikisi de düşer');
    const es = K2.db.prepare('SELECT tur, bolum, sayi FROM olay_sayac').all();
    ok(es.length === 3 && es.some(r => r.tur === 'b_gecis' && r.bolum === 9) && es.some(r => r.tur === 'b_terk') && !es.some(r => r.tur === 'd_cik' || r.tur === 'd_basla' || r.tur === 'b_olum'), 'eski Worker: grup olayları genel sayaçlara karışmaz (kaybolur)');
    K2.sunucu.close();
    localStorage.setItem('kuyu.online', JSON.stringify(yerelAyar)); delete kasa['kuyu.oturum'];
  }
  global.fetch = gf; Date.now = gercekSimdi; saatEk = 0;
  localStorage.removeItem(D); localStorage.removeItem(OD); kasa['kuyu.oturum'] = oturumOnce;
}

// ---- istemci + sunucu uçtan uca ----
let saat = Date.UTC(2026, 10, 25, 9, 0), adim = 6000; // 25/11/2026 çarşamba 12:00 (Türkiye); her istekte saat ilerler
const H = 'h-2026-11-23', G = 'g-2026-11-25';
const KUR = kur({ saat: () => (saat += adim) }), { sunucu } = KUR, KURd = () => KUR.db;
const OTURUM = 'kuyu.oturum';
const oyuncu = o => { if (o) kasa[OTURUM] = o; else delete kasa[OTURUM]; };

ok(!O.acik(), 'ayar boşken online kapalı');
// Görev 106-B: koşu kaydı gövdede k alanıyla gider, kayıtsız gönderimde alan hiç yoktur; iki dilde gizlilik metni bunu söyler
{ const kod = require('fs').readFileSync(require('path').join(__dirname, '../js/online.js'), 'utf8'), gz = require('fs').readFileSync(require('path').join(__dirname, '../privacy.html'), 'utf8');
  ok(/k: kayit \}\)/.test(kod) && !('k' in JSON.parse(JSON.stringify({ k: undefined }))), 'kayıt k alanıyla gider'); ok(/<b>Score check\.<\/b>[^\n]*touch record/.test(gz) && /<b>Puan denetimi\.<\/b>[^\n]*dokunuş kaydını/.test(gz), 'gizlilik metni sıralama kaydını iki dilde anlatır'); }
O.gonder({}, H, 'A', 10, 5).then(() => ok(false, 'kapalıyken gönderilmemeli'), () => {}).then(belgeTesti).then(() => new Promise(r => sunucu.listen(0, r))).then(async () => {
  const port = sunucu.address().port, url = 'http://localhost:' + port;
  localStorage.setItem('kuyu.online', JSON.stringify({ url, firebase: 'deneme', kimlikUrl: url, yenileUrl: url }));
  ok(O.acik(), 'yerel ayarla online açık');
  const a = {}, b = {};
  ok(await O.gonder(a, H, 'Ayşe', 1200, 600) === true, 'ilk skor yazılır (anonim hesap açılır)');
  const oa = kasa[OTURUM], uidA = O.kimlik(a);
  ok(uidA && uidA.startsWith('yerel-') && !a.online, 'kimlik Firebase oturumundan; kayda yazılmaz');
  oyuncu(null);
  ok(await O.gonder(b, H, 'Bora', 3400, 1500) === true, 'ikinci oyuncu');
  const ob = kasa[OTURUM];
  ok(O.kimlik(b) !== uidA, 'iki oyuncu iki kimlik');
  oyuncu(oa);
  await O.gonder(a, H, 'Ayşe', 900, 400);
  let rows = await O.tablo(H, 50);
  ok(rows.length === 2 && rows[0].ad === 'Bora' && rows[1].puan === 1200 && rows.toplam === 2, 'sıralı liste; kötü koşu en iyiyi düşürmez');
  ok(!('uid' in rows[0]) && !('oyuncu' in rows[0]), 'listede oyuncu kimliği dönmez');
  let oz = O.ozet(rows, O.kimlik(a), 5);
  ok(oz.sira === 2 && oz.liste[1].ben && !oz.liste[0].ben, 'kendi sıran sunucudan');
  await O.gonder(a, H, 'Ayşe', 5000, 2000);
  rows = await O.tablo(H, 50);
  oz = O.ozet(rows, O.kimlik(a), 5);
  ok(oz.sira === 1 && oz.toplam === 2 && oz.liste[0].ben && oz.liste[0].puan === 5000, 'daha iyi puan yazılır, sıra 1');
  oyuncu(ob); await O.gonder(b, H, 'Bora', 5000, 100); oyuncu(oa);
  rows = await O.tablo(H, 50);
  ok(rows[0].ad === 'Ayşe' && rows[1].puan === 5000, 'eşit puanda önce yazan üstte');
  // tam tablo (v0.73): senin satırın son gönderimin ad ve puanıyla bulunur (güncel sıra); son gönderim cihazda saklanır
  const tt = await O.tamTablo(H, 200);
  ok(tt.satirlar.length === 2 && tt.toplam === 2 && tt.ben && tt.ben.sira === 2 && !tt.ben.eski && tt.ben.ad === 'Bora', 'tam tablo: senin güncel sıran');
  ok((JSON.parse(localStorage.getItem('kuyu.online.sen') || '{}')[H] || {}).puan === 5000, 'son gönderim cihazda saklanır');
  ok(O.benim('g-1999-01-01') === null && (await O.tamTablo('g-2026-01-05', 50)).ben === null, 'gönderim yoksa senin yerin yok');
  // ilk sıraların dışındaysan kendi satırın eklenir
  const r3 = [{ ad: 'X', puan: 9 }, { ad: 'Y', puan: 8 }, { ad: 'Ben', puan: 1 }]; r3.sen = { sira: 3, toplam: 3, puan: 1, ad: 'Ben' };
  const o2 = O.ozet(r3, 'ben', 2);
  ok(o2.sira === 3 && o2.liste.length === 3 && o2.liste[2].ben && o2.liste[2].sira === 3, 'ilk sıraların dışındaysan kendi satırın eklenir');
  const r4 = [{ ad: 'X', puan: 9 }]; r4.toplam = 140; r4.sen = { sira: 120, toplam: 140, puan: 3, ad: 'Ben' };
  const o4 = O.ozet(r4, 'ben', 5);
  ok(o4.sira === 120 && o4.toplam === 140 && o4.liste[1].sira === 120 && o4.liste[1].ben, 'ilk 100 dışındaki sıra da bilinir');
  ok((await O.tablo(G, 50)).length === 0, 'başka tahta boş');
  ok(await O.gonder(a, 'bozuk', 'Ayşe', 10, 1) === false, 'geçersiz tahta reddedilir');
  ok(await O.gonder(a, 'h-2026-11-09', 'Ayşe', 10, 1) === false, 'eski haftaya yazılamaz');
  ok(await O.gonder(a, H, 'Ayşe', 9e9, 1) === false, 'olanaksız puan reddedilir');
  adim = 1000; await O.gonder(a, G, 'Ayşe', 10, 1);
  ok(await O.gonder(a, G, 'Ayşe', 20, 1) === false, 'çok sık gönderim reddedilir'); adim = 6000;
  ok(await O.gonder(a, G, 'Sik', 30, 1) === true && (await O.tablo(G, 5))[0].ad === 'Tırmanıcı', 'kaba ad sunucuda değiştirilir');
  // kimlik: belgesiz ve sahte belge
  let y = await fetch(url + '/skor', { method: 'POST', body: JSON.stringify({ tahta: H, ad: 'X', puan: 1 }) });
  ok(y.status === 401, 'belgesiz gönderim 401');
  y = await fetch(url + '/skor', { method: 'POST', headers: { Authorization: 'Bearer uydurma' }, body: '{}' });
  ok(y.status === 401, 'geçersiz belge 401');
  // izinli sayfa (CORS)
  y = await fetch(url + '/tablo?tahta=' + H, { headers: { Origin: 'http://localhost:8766' } });
  const y2 = await fetch(url + '/tablo?tahta=' + H, { headers: { Origin: 'https://kotu.example' } });
  ok(y.headers.get('access-control-allow-origin') === 'http://localhost:8766' && !y2.headers.get('access-control-allow-origin'), 'yalnız izinli sayfa okuyabilir');
  // ölçüm (v0.99.10): kapalıyken birikmez; açıkken sayaç olarak toplanır, tek istekte gider, sunucuda gün × olay × bölüm toplanır
  O.olcumIzin(false); O.olay('b_gecis', 5, 30, 1); ok(!localStorage.getItem('kuyu.olay') && !O.olcumAcik(), 'oyuncu Ayarlardan kapatınca birikmez');
  O.olcumIzin(true); ok(O.olcumAcik(), 'yeniden açılır');
  localStorage.setItem('kuyu.online', JSON.stringify({ url, firebase: 'deneme', kimlikUrl: url, yenileUrl: url, olcum: true }));
  globalThis.location = { search: '?olcum_gonder=0' }; ok(!O.olcumAcik(), '?olcum_gonder=0 sunucu ayarı açıkken de kapatır (v0.99.81)'); delete globalThis.location;
  ok(O.olcumAcik(), 'parametre yokken sunucu ayarıyla açık');
  O.olay('b_gecis', 5, 30.4, 1); O.olay('b_olum', 5, 12, 0.5); O.olay('b_olum', 5, 8, 0.25); O.olay('acilis', 0);
  O.olay('yeni', 0); O.olay('b_ilk', 3, 21); O.olay('kc_bitti', 1, 31, 1); O.olay('kx_basla', 0); // v0.99.65: huni ve Kapışma türleri; kx tanımsız, sunucu atar
  O.olay('sk_asagi', 2); O.olay('sk_gecti', 2); O.olay('sk_yok', 2); // v0.99.66: sönme kartı türleri; sk_yok tanımsız, sunucu atar
  O.olay('og_adim', 3); O.olay('og_bitti', 1, 42, 1); O.olay('og_yok', 1); // v0.99.67: öğretim türleri; og_yok tanımsız, sunucu atar
  ok(Object.keys(JSON.parse(localStorage.getItem('kuyu.olay'))).length === 13, 'olaylar cihazda sayaç olarak toplanır');
  ok(await O.olayGonder() === true && Object.keys(JSON.parse(localStorage.getItem('kuyu.olay') || '{}')).length === 0, 'tek istekte gider, cihazdaki sayaç düşer');
  const osat = KUR.db.prepare('SELECT tur, bolum, sayi, sure, ilerleme FROM olay_sayac').all(), bul = t => osat.find(r => r.tur === t) || {};
  ok(osat.length === 10 && bul('og_adim').bolum === 3 && bul('og_bitti').sure === 42 && bul('og_bitti').ilerleme === 100 && !bul('og_yok').tur && bul('sk_asagi').bolum === 2 && bul('sk_gecti').sayi === 1 && !bul('sk_yok').tur && bul('kc_bitti').ilerleme === 100 && bul('kc_bitti').bolum === 1 && bul('kc_bitti').sure === 31 && bul('b_ilk').bolum === 3 && bul('yeni').sayi === 1 && !bul('kx_basla').tur && bul('b_olum').sayi === 2 && bul('b_olum').ilerleme === 75 && bul('b_gecis').sure === 30 && bul('b_gecis').bolum === 5, 'sunucuda gün × olay × bölüm toplamları');
  ok(KUR.db.prepare('SELECT COUNT(*) AS n FROM olay_oyuncu').get().n === 1, 'günlük etkin oyuncu (anonim kimlik)');
  let yo = await fetch(url + '/olay', { method: 'POST', body: JSON.stringify({ sayaclar: [['b_gecis', 1, 1, 0, 0]] }) });
  ok(yo.status === 401, 'kimliksiz ölçüm 401');
  { // v0.99.208 (Görev 102): koşu sürerken gönderilmez, bitince gider; durum okunamazsa eskisi gibi gider
    const gf = global.fetch, bek = ms => new Promise(r => setTimeout(r, ms)); let n = 0, hal = true; global.fetch = (u, o) => { if (/\/olay$/.test(u)) n++; return gf(u, o); };
    ileri(); O.kosuda = () => hal; O.olay('b_gecis', 7, 20, 1); await bek(2600); ok(n === 0 && kuyruk('kuyu.olay')['b_gecis:7'], 'koşu sürerken ölçüm gönderilmez, cihazda bekler: ' + n);
    hal = false; await bek(1200); ok(n === 1 && !kuyruk('kuyu.olay')['b_gecis:7'], 'koşu bitince bir kez gider: ' + n);
    ileri(); hal = true; globalThis.document = { hidden: true }; O.olay('b_gecis', 7, 20, 1); await bek(2200); delete globalThis.document; ok(n === 2, 'sayfa gizliyken beklemez: ' + n);
    ileri(); O.kosuda = () => { throw new Error('x'); }; O.olay('b_gecis', 7, 20, 1); await bek(2200); ok(n === 3, 'durum okunamazsa eskisi gibi gider: ' + n);
    delete O.kosuda; global.fetch = gf; ileri();
    // v0.99.209 (Görev 102): sunucu huni ve ilk oturum sayaçlarını tanır; tanımsız s_d8 atılır
    ['s_gir:7', 's_cik:7', 's_d1:7', 's_d7:7', 's_d8:7', 'i_kosu:0', 'i_gunluk:0', 'i_kapisma:0', 'i_don:3'].forEach(k => O.olay(k.split(':')[0], +k.split(':')[1])); ok(await O.olayGonder() === true, 'yeni sayaçlar gider');
    ok(KUR.db.prepare("SELECT tur FROM olay_sayac WHERE tur GLOB 's_[gcd]*' OR tur GLOB 'i_*' ORDER BY tur").all().map(r => r.tur).join() === 'i_don,i_gunluk,i_kapisma,i_kosu,s_cik,s_d1,s_d7,s_gir', 'sunucu yeni sayaçları yazar, tanımsızı atar'); ileri();
  }
  await denemeTesti(url);
  localStorage.setItem('kuyu.online', JSON.stringify({ url, firebase: 'deneme', kimlikUrl: url, yenileUrl: url }));
  // oturum yenileme
  kasa[OTURUM] = JSON.stringify(Object.assign(JSON.parse(kasa[OTURUM]), { bitis: 0 }));
  await O.oturum();
  ok(O.kimlik(a) === uidA && JSON.parse(kasa[OTURUM]).bitis > Date.now(), 'süresi dolan belge yenilenir, kimlik aynı');
  kasa[OTURUM] = JSON.stringify({ uid: uidA, belge: 'x', yenile: 'gecersiz', bitis: 0 });
  await O.oturum();
  ok(O.kimlik(a) !== uidA, 'geçersiz yenileme belgesinde yeni anonim hesap açılır');
  O.ayarBaglanti('kapat'); ok(!O.acik() && !kasa[OTURUM], '?online=kapat ile kapanır, oturum silinir');
  O.ayarBaglanti('yerel'); ok(O.ayar().url === O.YEREL.url, '?online=yerel ile yerel sunucu');
  // v0.99.154 (Görev 68): yayındaki adreste ?online= yok sayılır; bağlantıya dokunan oyuncu kimliğini kaybetmesin
  const eskiYer = globalThis.location, eskiPen = globalThis.window, kimlik0 = JSON.stringify({ uid: 'uydurma', belge: 'b', yenile: 'y', bitis: 9e15 });
  for (const yer of ['thorehan.github.io', 'ornek.example.com', '192.168.1.20']) { globalThis.location = { search: '', hostname: yer }; kasa['kuyu.online'] = JSON.stringify(O.YEREL); ok(!/localhost/.test(O.ayar().url), yer + ': cihazda kalmış yerel ayar kullanılmaz'); delete kasa['kuyu.online'];
    for (const deger of ['yerel', 'kapat']) { kasa[OTURUM] = kimlik0; O.ayarBaglanti(deger); ok(kasa[OTURUM] === kimlik0 && !kasa['kuyu.online'] && !/localhost/.test(O.ayar().url), yer + ' ?online=' + deger + ': oturum ve uçlar yerinde'); } }
  globalThis.window = { Capacitor: {} }; globalThis.location = { search: '', hostname: 'localhost' }; kasa[OTURUM] = kimlik0; O.ayarBaglanti('kapat'); ok(kasa[OTURUM] === kimlik0, 'mağaza paketi (localhost): yok sayılır'); if (eskiPen) globalThis.window = eskiPen; else delete globalThis.window;
  for (const yer of ['localhost', '127.0.0.1']) { globalThis.location = { search: '', hostname: yer }; kasa[OTURUM] = kimlik0; O.ayarBaglanti('yerel'); ok(!kasa[OTURUM] && O.ayar().url === O.YEREL.url, yer + ': yerel akış sürer'); O.ayarBaglanti('kapat'); ok(!kasa['kuyu.online'], yer + ': kapat sürer'); }
  // mağaza paketi (hoook.localhost): ad, Capacitor köprüsü ve şema birlikte tutarsa uçlar açık; biri eksikse geliştirme sayfası gibi kapalı
  { const pencere = Object.getOwnPropertyDescriptor(globalThis, 'window'), yerel = v => ({ Capacitor: { isNativePlatform: () => v } }), eskiDepo = kasa['kuyu.online']; delete kasa['kuyu.online']; delete sessionStorage['hoook.yerelGercek'];
    const dene = (protocol, hostname, W) => { globalThis.location = { search: '', protocol, hostname }; if (W) globalThis.window = W; else delete globalThis.window; return [O.yerelKilit(), O.denemeGonderilir()].join(); };
    const url0 = O.AYAR.url; O.AYAR.url = 'https://hoook-ornek.example.workers.dev'; try { sessionStorage.removeItem('hoook.yerelGercek'); } catch (e) {}
    ok(dene('https:', 'hoook.localhost', yerel(true)) === 'false,true', 'Android paketi: uçlar açık'); ok(dene('capacitor:', 'hoook.localhost', yerel(true)) === 'false,true', 'iOS paketi: uçlar açık');
    ok(dene('https:', 'hoook.localhost', null) === 'true,false', 'aynı ad, Capacitor yok: kapalı'); ok(dene('https:', 'hoook.localhost', yerel(false)) === 'true,false', 'Capacitor web kipinde: kapalı');
    ok(dene('http:', 'hoook.localhost', yerel(true)) === 'true,false', 'http ile yerel sunucu: kapalı'); ok(dene('https:', 'localhost', yerel(true)) === 'true,false', 'öntanımlı localhost paketi: kapalı (ad ayarı unutulursa fark edilir)');
    ok(dene('https:', 'baska.localhost', yerel(true)) === 'true,false' && dene('https:', 'hoook.localhost.example.com', null) === 'false,true', 'başka .localhost adı yerel; benzer internet adı yayındaki sayfa gibi (sunucu izin vermez)');
    dene('https:', 'hoook.localhost', yerel(true)); kasa['kuyu.online'] = JSON.stringify(O.YEREL); kasa[OTURUM] = kimlik0; O.ayarBaglanti('yerel'); ok(O.ayar() === O.AYAR && kasa[OTURUM] === kimlik0, 'pakette ?online= ve kalmış yerel ayar yok sayılır');
    // v0.99.172 (Görev 76): adres tablosu. Sütunlar: ?online=yerel geçer mi · yerel kilit · etiketli olay gerçek sunucuya gider mi.
    // Web satırları v0.99.171 ile aynı; sayfa window.Capacitor'ı kendisi tanımlasa da web'de hiçbir satır açılmaz (son üç sütun kümesi: Capacitor yok / taklit yerel paket / taklit web)
    const YOK = null, NAT = yerel(true), WEB = yerel(false), TABLO = [
      ['https:', 'thorehan.github.io', '0,0,1', '0,0,1', '0,0,1'], ['http:', 'localhost', '1,1,0', '0,1,0', '0,1,0'], ['http:', '127.0.0.1', '1,1,0', '0,1,0', '0,1,0'], ['http:', '[::1]', '1,1,0', '0,1,0', '0,1,0'],
      ['file:', '', '1,0,1', '0,0,1', '0,0,1'], ['http:', 'hoook.localhost', '1,1,0', '0,1,0', '0,1,0'], ['https:', 'hoook.localhost', '1,1,0', '0,0,1', '0,1,0'], ['http:', 'baska.localhost', '1,1,0', '0,1,0', '0,1,0'], ['https:', 'hoook.localhost.example.com', '0,0,1', '0,0,1', '0,0,1']];
    for (const [p, h, ...bek] of TABLO) [YOK, NAT, WEB].forEach((W, i) => {
      delete kasa['kuyu.online']; const [kilit, gider] = dene(p, h, W).split(','); O.ayarBaglanti('yerel'); const gecti = !!kasa['kuyu.online']; delete kasa['kuyu.online'];
      const n = x => (x === true || x === 'true' ? 1 : 0), g = [n(gecti), n(kilit), n(gider)].join(); ok(g === bek[i], 'adres tablosu: ' + p + '//' + h + ' ' + ['yok', 'yerel', 'web'][i] + ' → ' + g + ', beklenen ' + bek[i]); });
    O.AYAR.url = url0; delete globalThis.window; if (pencere) Object.defineProperty(globalThis, 'window', pencere); if (eskiDepo === undefined) delete kasa['kuyu.online']; else kasa['kuyu.online'] = eskiDepo; }
  if (eskiYer) globalThis.location = eskiYer; else delete globalThis.location;
}).catch(e => { bad++; console.log('HATA:', e.stack || e.message); }).then(() => {
  sunucu.close();
  console.log(bad ? bad + ' hata' : 'Tamam: meydan okuma bağlantısı, skor tablosu istemcisi, skor sunucusu (Worker + D1 kuralları, Firebase belgesi), ölçüm, kapalı deneme (etiket, grup alanı, yerelde gönderilmeme, eski Worker uyumu)');
  process.exit(bad ? 1 : 0);
});
