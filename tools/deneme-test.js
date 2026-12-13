// Kapalı deneme testi (v0.99.86, Fable Görev 24; docs/kapali-deneme.md): cihazdaki deneme durumu (oturum, 2. gün dönüşü, bölüm
// hunisi, ilk geçişe kadar deneme, üç sorunun sırası ve bir kez sorulması, bildirim) ve `olcum-rapor --grup` çıktısı sahte veriyle.
// Sunucuya ve ağa hiçbir istek atılmaz (online kapalı ayar; rapor --dosya ile).
//   node tools/deneme-test.js          (rapor çıktısını da yazar: GOSTER=1)
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('HATA:', m); } };
const kasa = {};
global.localStorage = { getItem: k => (k in kasa ? kasa[k] : null), setItem: (k, v) => { kasa[k] = String(v); }, removeItem: k => { delete kasa[k]; } };
const O = require('../js/online.js');
O.AYAR.url = ''; O.AYAR.firebase = ''; // ağ yok
// ölçüm açık olsun diye yalnız yerel ayar (istek atılmaz: olayGonder çağrılmıyor, zamanlayıcı unref)
localStorage.setItem('kuyu.online', JSON.stringify({ url: 'http://localhost:1', firebase: 'yok', olcum: true }));
const kuyruk = () => JSON.parse(localStorage.getItem('kuyu.olay.d') || '{}');
const say = (t, b) => (kuyruk()[t + ':' + (b || 0)] || [0])[0];
const durum = () => JSON.parse(localStorage.getItem('kuyu.deneme'));

// ---- etiketsiz: hiçbir şey ----
ok(O.denemeOturum() === null && O.denemeSoru(30) === null && !O.denemeBildirim(), 'etiketsiz cihazda oturum, soru, bildirim yok');
O.denemeBolum(1); O.denemeGecti(1); O.denemeYanit('anla', 'evet', 5);
ok(!localStorage.getItem('kuyu.olay.d') && !localStorage.getItem('kuyu.olay') && !localStorage.getItem('kuyu.deneme'), 'etiketsiz cihazda deneme çağrıları hiçbir şey yazmaz');

// ---- etiket ve bildirim ----
O.denemeKur('?deneme=d1');
ok(O.denemeBildirim(), 'ilk açılışta bildirim gösterilir');
O.denemeBildirimKapat(); ok(!O.denemeBildirim(), 'Tamam\'dan sonra bildirim yok');

// ---- oturum ve dönüş (yerel gün sayacı; tarih gönderilmez) ----
const gercek = Date.now, GUN = 864e5; let ek = 0; Date.now = () => gercek() + ek;
const gunSur = n => { ek += n * GUN; };
O.denemeOturum(); O.denemeOturum();
ok(say('d_oturum', 1) === 1 && say('d_oturum', 2) === 1 && !Object.keys(kuyruk()).some(k => k.startsWith('d_donus')), 'aynı gün iki oturum, dönüş yok');
// ilk gün durumu bugünden; Date.now kayınca yerelGun de kayar (online.js Date.now'u kullanır)
gunSur(1); O.denemeOturum(); O.denemeOturum();
ok(say('d_donus', 1) === 1 && say('d_oturum', 3) === 1 && say('d_oturum', 4) === 1, 'ertesi gün: bir kez 2. gün dönüşü (bolum 1)');
gunSur(2); O.denemeOturum();
ok(say('d_donus', 3) === 1 && say('d_donus', 1) === 1, 'üç gün sonra: bolum 3, bir kez');
ok(durum().n === 5 && durum().ilk && !('uid' in durum()), 'cihazdaki durum: oturum sayısı, ilk gün; kimlik yok');
Date.now = gercek;

// ---- bölüm hunisi: d_basla her denemede, d_ilk bir kez, d_ilkgec sure = ilk geçişe kadar deneme ----
O.denemeBolum(3); O.denemeBolum(3); O.denemeBolum(3); O.denemeGecti(3); O.denemeBolum(3); O.denemeGecti(3);
ok(say('d_basla', 3) === 4 && say('d_ilk', 3) === 1 && say('d_ilkgec', 3) === 2 && kuyruk()['d_ilkgec:3'][1] === 3 + 1, 'deneme 4, ilk başlayış 1, ilk geçiş 3 denemede (sonraki geçiş deneme sayısı 1)');
// ilk geçişten sonra tekrar oynanan bölüm sayılmaz: 3 deneme + (geçmiş bölüm, dn yok → 1)
O.denemeBolum(4); O.denemeGecti(4);
ok(kuyruk()['d_ilkgec:4'][1] === 1, 'ilk denemede geçilen bölüm: 1');

// ---- üç soru: sıra, koşul, bir kez ----
const n5 = durum().n; kasa['kuyu.deneme'] = JSON.stringify(Object.assign(durum(), { n: 2 })); // 2. oturum
ok(O.denemeSoru(4) === null && O.denemeSoru(5).k === 'anla', '2. oturumda 5. bölümden önce soru yok, sonra "anlaşıldı mı"');
O.denemeYanit('anla', 'biraz', 5);
ok(say('dq_anla_biraz', 5) === 1 && O.denemeSoru(6) === null, 'anla bir kez; 2. oturumda 20. bölümden önce başka soru yok');
kasa['kuyu.deneme'] = JSON.stringify(Object.assign(durum(), { n: n5 }));
ok(O.denemeSoru(2).k === 'devam', '3. oturumdan sonra (oturum 5) her bölüm sonunda "devam eder misin"');
O.denemeYanit('devam', 'uydurma', 6);
ok(say('dq_devam_atla', 6) === 1, 'tanımsız yanıt atla sayılır');
ok(O.denemeSoru(19) === null && O.denemeSoru(20).k === 'zor', 'zorluk 20. bölümden sonra');
O.denemeYanit('zor', 'tam', 20); ok(O.denemeSoru(40) === null, 'üç soru bitti, bir daha sorulmaz');
// 20. bölüme 1. oturumda gelen yeni cihaz: önce zor, sonra devam
kasa['kuyu.deneme'] = JSON.stringify({ g: 'd1', ilk: O.yerelGun(), son: O.yerelGun(), n: 1, bas: [], dn: {}, s: { anla: 'evet' }, not: 1 });
ok(O.denemeSoru(20).k === 'zor' && (O.denemeYanit('zor', 'zor', 20), O.denemeSoru(20).k === 'devam'), '20. bölümde zorluk ve devam art arda');
ok(!O.denemeSoru(2), '1. oturumda 20. bölümden önce devam sorulmaz');
O.olcumIzin(false); ok(O.denemeSoru(20) === null, 'istatistik kapalıyken soru yok (yanıt gidemez)'); O.olcumIzin(true);
ok(O.SORULAR.every(q => q.c.length === 3), 'her soruda 3 seçenek');

// ---- sözlük: yeni metinler İngilizcede ----
global.window = {}; require('../js/dil/en.js');
const S = window.KuyuDilSozluk.en, metin = ['Bu bir deneme sürümü; anonim oynanış sayıları toplanır', 'Kısa soru', 'Atla', 'Deneme sürümü · yanıtın yalnız toplam sayıya eklenir', 'Tamam'];
O.SORULAR.forEach(q => { metin.push(q.s); q.c.forEach(c => metin.push(c[1])); });
ok(metin.every(m => S[m]), 'yeni Türkçe metinlerin hepsi js/dil/en.js\'te: ' + metin.filter(m => !S[m]).join(', '));

// ---- rapor: sahte grup verisiyle --grup ----
const R = [];
const ekle = (tur, bolum, n, s, il) => R.push({ tur, bolum, n, s: s || 0, il: il || 0 });
ekle('acilis', 0, 14); ekle('yeni', 0, 6);
[[1, 6], [2, 6], [3, 4], [4, 3], [5, 2], [6, 1]].forEach(([k, n]) => ekle('d_oturum', k, n));
ekle('d_donus', 1, 3); ekle('d_donus', 2, 1);
// bölüm 1–8: başlayan kişi, ilk geçen, deneme, ilk geçişe kadar toplam deneme
[[1, 6, 6, 9, 8], [2, 6, 6, 8, 7], [3, 6, 5, 16, 12], [4, 5, 5, 9, 7], [5, 5, 4, 14, 10], [6, 4, 3, 12, 8], [7, 3, 2, 9, 5], [8, 2, 0, 6, 0]].forEach(([b, bas, gec, den, dk]) => {
  ekle('d_ilk', b, bas); ekle('d_basla', b, den); if (gec) ekle('d_ilkgec', b, gec, dk);
  ekle('b_gecis', b, gec + 1, (gec + 1) * 24, (gec + 1) * 100); ekle('b_olum', b, den - gec - 2, (den - gec - 2) * 11, (den - gec - 2) * 40); ekle('b_terk', b, 1, 6, 20);
  ekle('ds_bos', b, Math.ceil((den - gec) / 3)); ekle('ds_diger', b, Math.floor((den - gec) / 4)); if (b >= 4) ekle('ds_kor', b, 1); if (b >= 6) ekle('ds_su', b, 2); ekle('ds_asagi', b, 1);
  if (b >= 5) ekle('d_cik', b, 1);
});
ekle('og_basla', 1, 6); ekle('og_bitti', 1, 6, 250, 400); [1, 2, 3, 4, 5].forEach(n => ekle('og_adim', n, 7 - n)); ekle('og_kisa', 2, 5); ekle('og_halka', 1, 3); ekle('og_tekrar', 2, 2);
[[1, 14], [2, 6], [3, 5], [4, 2], [5, 1]].forEach(([b, n]) => ekle('d_kisa', b, n));
ekle('d_tanitim', 2, 6, 312); ekle('d_tanitim', 4, 5, 120);
ekle('dm_ates', 2, 4); ekle('dm_kusur', 3, 2); ekle('dm_akis', 5, 1);
ekle('dq_anla_evet', 5, 3); ekle('dq_anla_biraz', 5, 1); ekle('dq_anla_atla', 6, 1);
ekle('dq_zor_tam', 20, 1); ekle('dq_devam_evet', 7, 2); ekle('dq_devam_belki', 6, 1);
[[1, 40, 3, 4], [2, 52, 5, 6], [3, 61, 9, 7], [5, 48, 6, 9]].forEach(([b, a, s, d]) => { ekle('ns_atis', b, a); ekle('ns_asagi', b, s); ekle('ns_degis', b, d); });
ekle('nk_atis', 0, 90); ekle('nk_asagi', 0, 11); ekle('nk_degis', 0, 14);
const dosya = path.join(os.tmpdir(), 'hoook-deneme-rapor-' + process.pid + '.json');
fs.writeFileSync(dosya, JSON.stringify([{ results: R }]));
let cikti = '';
try { cikti = execFileSync(process.execPath, [path.join(__dirname, 'olcum-rapor.js'), '--grup', 'd1', '--dosya', dosya], { encoding: 'utf8' }); } catch (e) { bad++; console.log('HATA: rapor çalışmadı', e.message); }
fs.unlinkSync(dosya);
ok(/grup d1/.test(cikti) && /oturum toplam 22 · kişi başına ortalama 3\.7 · dönüş \(sonraki günlerde açılış\) toplam 4 · 2\. gün dönen var/.test(cikti), 'rapor: oturum ve dönüş yalnız toplu');
ok(!/en az \d oturum|dönüş günleri|\d\. gün \d/.test(cikti), 'rapor: gün gün ya da oturum oturum dağılım yok (v0.99.87)');
ok(/^ {3}3 · {3}6 → {3}5 %83 \(5\/6\)/m.test(cikti), 'rapor: bölüm 3 başlayan → geçen %83 (5/6)');
ok(/En çok bırakılan 5 bölüm.*8 \(2\/2/.test(cikti), 'rapor: en çok bırakılan bölümler');
ok(/Sönme nedeni.*boş yana bastı %\d+ \(\d+\/\d+\)/.test(cikti) && /kor söndü/.test(cikti), 'rapor: sönme nedeni dağılımı');
ok(/Nasıl oynandığı anlaşıldı mı\?.*evet %60 \(3\/5\)/.test(cikti), 'rapor: soru dağılımı ham sayıyla');
ok(/Hikâye 1–20 +atış 201 · aşağı\/geri atış %11 \(23\/201\) · 200 ms içinde hedefi değişmiş %13 \(26\/201\)/.test(cikti) && /Kapışma +atış 90/.test(cikti), 'rapor: iki nişan oranı ham sayıyla (Hikâye 1–20, Kapışma ayrı)');
ok(/Kısa dokunuş.*1: 14 \(1\.6\)/.test(cikti) && /2\. bölüm 5\.2 sn \(6\)/.test(cikti), 'rapor: kısa dokunuş ve tanıtım süresi');
if (process.env.GOSTER) console.log(cikti);
let bos = ''; const d2 = path.join(os.tmpdir(), 'hoook-deneme-bos-' + process.pid + '.json'); fs.writeFileSync(d2, '[{"results":[]}]');
try { bos = execFileSync(process.execPath, [path.join(__dirname, 'olcum-rapor.js'), '--grup', 'd2', '--dosya', d2], { encoding: 'utf8' }); } catch (e) {} fs.unlinkSync(d2);
ok(/kayıt yok/.test(bos), 'boş grup: "kayıt yok"');
let red = 0; try { execFileSync(process.execPath, [path.join(__dirname, 'olcum-rapor.js'), '--grup', "d1' OR 1=1"], { stdio: 'ignore' }); } catch (e) { red = e.status; }
ok(red === 1, 'geçersiz grup etiketi raporda reddedilir (SQL\'e girmez)');

console.log(bad ? bad + ' hata' : 'Tamam: kapalı deneme (etiketsizde etkisiz, oturum, 2. gün, bölüm hunisi, üç soru, bildirim, sözlük, --grup raporu)');
process.exit(bad ? 1 : 0);
