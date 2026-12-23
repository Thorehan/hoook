// v0.99.136 (Fable Görev 59, Törehan B'yi seçti): sonuç kartı B yalnız ?cila=1'de. Kart kodu js/game.js'ten olduğu gibi alınır.
// Bütün bitiş türlerinde taşma, satır ve düğme ölçümü tarayıcıda yapıldı (docs/gelistirme-sureci.md). node tools/sonuc-karti-test.js
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const oku = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8').replace(/\r\n/g, '\n');
let n = 0, hata = 0; const ok = (c, m) => { n++; if (!c) { hata++; console.log('  HATA ' + m); } };
const kod = oku('js/game.js'), css = oku('css/cila.css'), en = oku('js/dil/en.js');
const kes = (bas, son) => { const i = kod.indexOf(bas), j = kod.indexOf(son, i); if (i < 0 || j < 0) throw new Error('kod bulunamadı: ' + bas); return kod.slice(i, j); };
const EN = { 'ilk geçiş': 'first clear', '2. yolculuk': '2nd journey', '2. yolculuk · yeni': '2nd journey · new', '{n}. deneme': 'try {n}' };
const kur = (cila, dil) => vm.runInNewContext('(function (window, O4, dlYer, dl) {' + kes('  function sonucSinif()', '  // Kart açıkken Çıra halkada') + ' return { SK, sonucSinif, sonucPanel, sonucIzgara, sonucSoz, sonucUzun }; })')(
  { KuyuGorunum: { cila } }, true, () => dil === 'en' ? 'en-US' : 'tr-TR', (t, o) => (dil === 'en' ? EN[t] || '??' + t : t).replace('{n}', o && o.n));
const K = kur(false), C = kur(true), I = kur(true, 'en');
ok(K.sonucSinif() === ' o4s' && C.sonucSinif() === ' o4s sk', 'sk sınıfı yalnız ?cila=1');
ok(K.sonucIzgara('M', 'A', 'S') === 'MAS', 'kapalı: madalya, ipucu, sayılar bugünkü sırada, ek kutu yok'); ok(K.sonucUzun('x'.repeat(60)) === '', 'kapalı: ek sınıf yok');
const cip = k => '<div class="istatistik">' + '<span class="cip buyuk-cip"></span>'.repeat(k) + '</div>';
ok(C.sonucIzgara('M', 'A', cip(3)) === '<div class="sonuc-izgara">M' + cip(3) + '</div>A', 'açık: tek ızgara, ipucu altında'); ok([2, 4].every(k => / cift"/.test(C.sonucIzgara('', '', cip(k)))) && [1, 3, 5, 7].every(k => !/ cift"/.test(C.sonucIzgara('', '', cip(k)))), '2 ve 4 sayı ikişer dizilir');
ok(C.sonucPanel('', '') === '' && !/si-yildiz/.test(C.sonucPanel('', 'x')) && /si-yildiz">Y<\/div>O/.test(C.sonucPanel('Y', 'O')), 'panel: yıldızsız kartta yalnız puan, pilotta yalnız yıldız');
ok(C.sonucSoz(true, 1) === 'ilk kez geçildi' && C.sonucSoz(false, 3) === '3. deneme' && C.sonucSoz(false, 1) === '' && C.sonucSoz(true, 1, true) === 'ilk kez geçildi', 'başlığın yanındaki söz (TR)');
ok(I.sonucSoz(true, 1) === 'first clear' && I.sonucSoz(false, 12, true) === '2nd journey · try 12' && I.sonucSoz(true, 1, true) === '2nd journey · new' && I.sonucSoz(false, 1, true) === '2nd journey' && I.sonucSoz(false, 1) === '', 'başlığın yanındaki söz (EN)');
for (const k of ['ilk geçiş', '2. yolculuk', '2. yolculuk · yeni']) ok(en.includes("'" + k + "': '" + EN[k] + "'"), 'sözlükte: ' + k);
ok(/class="uzun"/.test(C.sonucUzun('149. Yaylar ve Geçitler · ikinci yolculuk')) && !C.sonucUzun('14. Uzun Akış') && C.sonucUzun('Bugünün ilk puanı', 14) && !C.sonucUzun('Gün ışığı!', 14), 'uzun etiket ve başlık küçük boyda');
// stil: hepsi ?cila=1 altında; yazılar merdivende; büyüme hareketi yok
const L = css.split('\n').filter(l => l.includes('#kart.sk') && !l.startsWith('/*')); ok(L.length > 30, 'stil satırları (' + L.length + ')'); ok(L.every(l => l.trim().split('{')[0].split(',').every(q => /^\s*html\.cila\.oyun4/.test(q))), 'her kural html.cila altında');
const B = []; L.forEach(l => { for (const m of l.matchAll(/font(?:-size)?:[^;]*?(\d+)px/g)) B.push(+m[1]); }); ok(B.length > 10 && B.every(b => [12, 13, 15, 17, 20, 24, 28, 32].includes(b)), 'yazı boyları merdivende: ' + [...new Set(B)].join()); ok(!L.some(l => /scale\(|zoom/.test(l)), 'büyüme yok');
ok(!/kart\.sk/.test(oku('css/arayuz.css') + oku('css/ekranlar.css') + oku('css/kuyu.css')), 'kapalı oyunun stil dosyalarında iz yok');
// Kapışma, yarış ve öğretim kartları v0.99.139'den beri aynı kalıpta, ayrı sınıfla (kap-b): tools/kapisma-karti-test.js
ok(!/className = 'kart sonuc kap-sonuc/.test(kod) && !/kap-b/.test(kes('  function sonucSinif()', '  // Kart açıkken Çıra halkada')), 'kap-sonuc kartları kendi sınıfında (kapSinif)');
console.log(hata ? hata + ' HATA / ' + n : 'Tamam: sonuç kartı B, ' + n + ' denetim'); process.exit(hata ? 1 : 0);
