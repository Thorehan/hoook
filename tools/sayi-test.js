// v0.99.141: ondalık, süre ve binlik tek yardımcıdan (js/dil.js): Türkçede virgül, öbür dillerde nokta. node tools/sayi-test.js
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), oku = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
let n = 0, hata = 0; const ok = (c, m) => { n++; if (!c) { hata++; console.log('  HATA ' + m); } };
const kur = d => { const w = { localStorage: { getItem: () => d, setItem() {} } }; w.window = w; vm.runInNewContext(oku('js/dil.js'), w); return w.KuyuDil; }, tr = kur('tr'), en = kur('en');
for (const [sn, a] of [[0, '0:00,0'], [41.3, '0:41,3'], [59.96, '1:00,0'], [9.04, '0:09,0'], [605.25, '10:05,3'], [-3, '0:00,0']]) { ok(tr.sure(sn) === a, 'TR ' + sn + ' → ' + tr.sure(sn)); ok(en.sure(sn) === a.replace(',', '.'), 'EN ' + sn + ' → ' + en.sure(sn)); ok(tr.sure(sn, true) === a.slice(0, -2) && en.sure(sn, true) === a.slice(0, -2), 'yalnız saniye ' + sn); }
ok(tr.ondalik(1.25, 2) === '1,25' && en.ondalik(1.25, 2) === '1.25' && en.ondalik(null, 1) === '0.0', 'ondalık'); ok(tr.sayi(12345) === '12.345' && en.sayi(12345) === '12,345' && en.sayi(undefined) === '0', 'binlik');
for (const f of fs.readdirSync(path.join(__dirname, '../js')).filter(f => f.endsWith('.js') && f !== 'dil.js')) { const s = oku('js/' + f); ok(!/replace\((['"])\.\1, ?(['"]),\2\)|toLocaleString\(|\+ ',' \+ \(k % 10\)/.test(s), 'ayrı ondalık yazımı yok: ' + f); }
for (const f of ['js/game.js', 'js/screens.js']) { const s = oku(f); ok(/function sureYazi\(sn\) \{ return window\.KuyuDil\.sure\(sn\); \}/.test(s) && /function fmt\(n, d\) \{ return window\.KuyuDil\.ondalik\(n, d\); \}/.test(s), f + ' ortak yardımcıyı kullanır'); }
console.log(hata ? hata + ' HATA / ' + n : 'Tamam: sayı ve süre yazımı, ' + n + ' denetim'); process.exit(hata ? 1 : 0);
