// v0.99.81: dokunmatik ekranda :hover yapışmasın. iOS Safari dokunuştan sonra :hover'ı açık bırakıyordu;
// genel "button:hover" kuralı Koleksiyon'daki saydam Çıra düğmesini gri-yeşil daireye çeviriyordu.
// Kural: her :hover kuralı @media (hover: hover) içinde; genel button kuralı :where ile (sınıflı arka planı ezmez).
// İstisna: :hover'ı nötrleyen ve :active ile ortak satır (ekranlar.css .dokun-alan).
// Çalıştır: node tools/hover-test.js
'use strict';
var fs = require('fs'), path = require('path');
var kok = path.join(__dirname, '..'), hata = 0, sayi = 0;
['css/kuyu.css', 'css/ekranlar.css', 'css/arayuz.css', 'css/cila.css', 'css/takim.css'].forEach(function (f) {
  fs.readFileSync(path.join(kok, f), 'utf8').split('\n').forEach(function (l, i) {
    if (l.indexOf(':hover') < 0 || /^\s*\/\*/.test(l)) return;
    sayi++;
    if (l.indexOf(':active') >= 0 && /background:\s*none/.test(l)) return;
    if (!/^\s*@media \(hover: hover\) \{/.test(l)) { hata++; console.log('HATA ' + f + ':' + (i + 1) + ' :hover @media (hover: hover) dışında: ' + l.trim().slice(0, 90)); }
  });
});
var kuyu = fs.readFileSync(path.join(kok, 'css/kuyu.css'), 'utf8');
if (/(^|[\s}])button:hover\s*\{/.test(kuyu) || kuyu.indexOf('button:where(:hover)') < 0) { hata++; console.log('HATA css/kuyu.css: genel kural button:where(:hover) olmalı'); }
console.log('hover-test: ' + sayi + ' :hover satırı, ' + hata + ' hata');
process.exit(hata ? 1 : 0);
