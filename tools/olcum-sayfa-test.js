// Görev 102 (D): ölçüm sayfasının hesapları elle sayılmış örnekle; sayfada kimlik, betik ve dış kaynak yok. Kullanım: node tools/olcum-sayfa-test.js
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process'), P = require('./olcum-sayfa.js');
let bad = 0, n = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('HATA: ' + m); } };
const S = (gun, tur, bolum, k) => ({ gun, tur, bolum, n: k });
// 1 Ocak: 3. bölümde 10 kişi kaldı (12 girdi, 2 çıktı); 4'ü ertesi gün, 1'i 3 gün sonra döndü. 9 Ocak: 5 kişi, 2'si ertesi gün döndü. 10 Ocak: 4 kişi, süresi dolmadı.
const huni = [S('2027-01-01', 's_gir', 3, 12), S('2027-01-01', 's_cik', 3, 2), S('2027-01-02', 's_d1', 3, 4), S('2027-01-04', 's_d3', 3, 1), S('2027-01-09', 's_gir', 3, 5), S('2027-01-10', 's_d1', 3, 2), S('2027-01-10', 's_gir', 3, 4), S('2027-01-10', 's_gir', 7, 4), S('2027-01-01', 's_gir', 8, 2), S('2027-01-01', 's_cik', 8, 2)];
const H = P.huniHesap(huni, '2027-01-11', '2026-12-28');
ok(JSON.stringify(H) === JSON.stringify([{ bolum: 3, kalan1: 15, gitti1: 9, kalan7: 10, gitti7: 5 }]), 'huni: ' + JSON.stringify(H));
ok(!P.huniHesap(huni, '2027-01-11', '2027-01-10').length, 'pencereden eski ve dolmamış gün sayılmaz');
const O = [['01', 'GIZLI_a'], ['01', 'GIZLI_b'], ['02', 'GIZLI_a'], ['08', 'GIZLI_b'], ['10', 'GIZLI_a'], ['11', 'GIZLI_a']].map(x => ({ gun: '2027-01-' + x[0], uid: x[1] }));
ok(JSON.stringify([P.donus(O, 1, '2027-01-11'), P.donus(O, 7, '2027-01-11')]) === '[{"n":1,"t":4},{"n":1,"t":3}]', 'dönüş: ' + JSON.stringify([P.donus(O, 1, '2027-01-11'), P.donus(O, 7, '2027-01-11')]));
const T = (tur, bolum, k, s) => ({ tur, bolum, n: k, s: s || 0, il: 0 }), sayac = [T('yeni', 0, 20), T('acilis', 0, 55), T('i_kosu', 0, 15), T('b_ilk', 1, 10, 300), T('b_gecis', 3, 6, 120), T('b_olum', 3, 3), T('b_terk', 3, 3)];
ok(JSON.stringify(P.bolumler(sayac)) === '[{"bolum":3,"gecis":6,"olum":3,"terk":3,"sure":120}]', 'bölümler');
for (const v of [{ sayac, oyuncu: O, huni }, { sayac: [], oyuncu: [], huni: [] }]) {
  const h = P.sayfa(Object.assign({ gunSayi: 7, bugun: '2027-01-11' }, v));
  ok(!/<script|https?:|\burl\(|@import|GIZLI|NaN|undefined|Infinity/.test(h), 'sayfa temiz');
  if (v.huni.length) ok(/9 \/ 15/.test(h) && /5 \/ 10/.test(h) && /%50/.test(h) && /%75/.test(h), 'sayılar sayfada');
}
// uçtan uca: dosyadan okuyup yazar
const d = fs.mkdtempSync(path.join(os.tmpdir(), 'hoook-olcum-')), g = path.join(d, 'veri.json'), c = path.join(d, 'olcum-rapor.html');
try { fs.writeFileSync(g, JSON.stringify([{ results: sayac }, { results: O }, { results: huni }])); execFileSync(process.execPath, [path.join(__dirname, 'olcum-rapor.js'), '7', '--sayfa', c, '--dosya', g], { stdio: 'ignore' }); ok(/<h2>Bölümler<\/h2>/.test(fs.readFileSync(c, 'utf8')), 'araç sayfayı yazar'); } finally { fs.rmSync(d, { recursive: true, force: true }); }
if (bad) { console.log(bad + ' hata / ' + n + ' denetim'); process.exit(1); }
console.log('Tamam: ölçüm sayfası, ' + n + ' denetim');
