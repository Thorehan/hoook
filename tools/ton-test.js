// v0.99.206 (Görev 101-H): kartların üç basamak tonu. Değerler css'ten okunur, karşıtlık hesapla denetlenir.
// Kullanım: node tools/ton-test.js [başka bir kopyanın kökü]
'use strict';
const fs = require('fs'), path = require('path'), KOK = process.argv[2] || path.join(__dirname, '..');
const oku = p => fs.readFileSync(path.join(KOK, p), 'utf8').replace(/\r\n/g, '\n');
let bad = 0, say = 0; const ok = (c, m) => { say++; if (!c) { bad++; console.log('HATA: ' + m); } };
const G = oku('js/gorunum.js'), blok = p => { const c = oku(p), i = c.indexOf('Görev 101-H · üç basamak'); if (i < 0) throw new Error('kural yok: ' + p); return c.slice(c.indexOf('*/', i) + 2); };
const C = blok('css/cila.css').split('/* ---------- Görev 101-I')[0], T = blok('css/takim.css');
const isik = h => { const v = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(x => x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4)); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
const kars = (a, b) => { const x = isik(a), y = isik(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const deg = (c, ad) => { const m = c.match(new RegExp(ad + ':\\s*([^;]+);')); if (!m) throw new Error('değer yok: ' + ad); return m[1]; };
const renk = s => s.match(/#[0-9a-f]{6}/g);
ok(/if \(!\/\[\?&\]ton=0\(&\|\$\)\/\.test\(location\.search\)\) document\.documentElement\.classList\.add\('ton'\)/.test(G), '?ton=0 kapatır');
const cukur = renk(deg(C, '--c-cukur'))[0], kart = renk(deg(C, '--c-kart')), ust = renk(deg(C, '--c-kart-2'))[0];
ok(isik(cukur) < Math.min(...kart.map(isik)) && isik(ust) > Math.max(...kart.map(isik)), 'Fener: çukur < kart < yükseltilmiş kart');
const ah = renk(deg(T, '--tk-ahsap')), iki = renk(deg(T, '--tk-iki'));
ok(Math.min(...iki.map(isik)) > Math.max(...ah.map(isik)), 'Askıda: kart < yükseltilmiş kart');
for (const [ad, z] of [['Fener', [cukur, ust].concat(kart)], ['Askıda', ah.concat(iki)]]) for (const r of z) { ok(kars('#ffffff', r) >= 12, ad + ' ' + r + ' koyu kalır'); ok(Math.max(...[1, 3, 5].map(i => parseInt(r.slice(i, i + 2), 16))) - Math.min(...[1, 3, 5].map(i => parseInt(r.slice(i, i + 2), 16))) <= 14, ad + ' ' + r + ' sakin (doygun değil)'); }
for (const [ad, b] of [['Fener', C], ['Askıda', T]]) { const m = b.match(/inset 0 1px 0 rgba\(255, 255, 255, (\.\d+)\)/); ok(m && +m[1] >= 0.1 && +m[1] <= 0.12, ad + ': üst iç kenarda %10–12 beyaz 1 px'); }
ok(kars(C.match(/#dokunBolge \{ color: (#[0-9a-f]{6})/)[1], ust) >= 9, 'bölge satırı açık renk');
const sec = (C + T).replace(/\/\*[\s\S]*?\*\//g, '').split('}').map(s => s.split('{')[0].trim()).filter(s => s.startsWith('html'));
ok(sec.length >= 7 && sec.every(s => /^html\.(cila|takim)\.ton /.test(s)), 'her kural html.ton ister');
ok(!/transform|scale|animation|font|padding|margin|width|height/.test((C + T).replace(/\/\*[\s\S]*?\*\//g, '')), 'yalnız renk ve gölge değişir');
if (bad) { console.log(bad + ' hata / ' + say + ' denetim'); process.exit(1); }
console.log('Tamam: kart tonları, ' + say + ' denetim');
