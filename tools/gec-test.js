// v0.99.205: "geç kaldın!" yazısı. js/game.js'in kendi satırları sahte koşuda çalışır.
// Kullanım: node tools/gec-test.js [başka bir kopyanın kökü]
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), KOK = process.argv[2] || path.join(__dirname, '..');
const J = fs.readFileSync(path.join(KOK, 'js/game.js'), 'utf8').replace(/\r\n/g, '\n');
let bad = 0, say = 0; const ok = (c, m) => { say++; if (!c) { bad++; console.log('HATA: ' + m); } };
const kes = (a, b) => { const i = J.indexOf(a), j = J.indexOf(b, i); if (i < 0 || j < 0) throw new Error('kod bulunamadı: ' + a); return J.slice(i, j); };
const kod = kes('  function floatText(', '  // Geç bırakış:') + kes('  var MINI_EN_AZ = ', '\n') + '\n' + kes('  var GEC = ', '  // Öncelik (once)');
const kosul = /else if \((GEC && e\.type === 'release'[^\n]*)\) gecYaz\(\);/.exec(J); ok(!!kosul, 'olay satırı var');
function kur(arama) { const D = { location: { search: arama || '' }, YAZI: false, dl: x => x, floaters: [], parts: 0, sim: { combo: 5, p: { x: 0, y: 0 } }, burst: () => { D.parts++; }, Math }; vm.createContext(D); vm.runInContext(kod, D); return D; }
const olay = (D, e, ev) => { D.e = e; D.ev = ev || [e]; if (vm.runInContext(kosul[1], D)) D.gecYaz(); return D.floaters.filter(f => f.text === 'geç kaldın!').length; };
const gec = { type: 'release', chain: false };
ok(olay(kur(), gec) === 1, 'akış x5 geç bırakışla bozulunca çıkar');
{ const D = kur(); D.sim.combo = 3; ok(olay(D, gec) === 1, 'akış x3: çıkar'); }
{ const D = kur(); D.sim.combo = 2; ok(olay(D, gec) === 0, 'akış x2: çıkmaz'); }
ok(olay(kur(), { type: 'release', chain: true }) === 0, 'zamanında bırakışta çıkmaz');
ok(olay(kur(), { type: 'release', chain: false, box: true }) === 0, 'kutuda çıkmaz');
ok(olay(kur(), gec, [{ type: 'erken' }, gec]) === 0, 'erken bırakışta "erken!" çıkar, bu çıkmaz');
ok(olay(kur('?gec=0'), gec) === 0, '?gec=0 kapatır');
{ const D = kur(); for (let i = 0; i < 5; i++) { D.floaters.length = 0; olay(D, gec); } ok(D.sim.gecSay === 2 && D.parts === 2 && !D.floaters.length, 'koşuda en çok 2 kez'); D.sim = { combo: 5, p: { x: 0, y: 0 } }; ok(olay(D, gec) === 1, 'yeni koşuda yeniden'); }
{ const D = kur(); D.floatText(0, 0, 'AKIŞ x5', '#fff', 15, 'mini', 3); const a = D.floaters[0]; a.cy = 0; a.life = a.max - 0.45; olay(D, gec); ok(D.floaters.length === 1 && D.floaters[0].text === 'geç kaldın!', 'sönen akış yazısı hemen kalkar: aynı anda tek yazı'); }
{ const D = kur(); D.floatText(0, 0, 'AKIŞ x5', '#fff', 15, 'mini', 3); D.floaters[0].cy = 0; olay(D, gec); ok(D.floaters.length === 1 && D.floaters[0].text === 'AKIŞ x5' && !D.sim.gecSay && !D.parts, 'yeni çıkan akış yazısı kesilmez, çıkmayan uyarı sayılmaz'); }
ok(/'geç kaldın!': 'too late!'/.test(fs.readFileSync(path.join(KOK, 'js/dil/en.js'), 'utf8')), 'İngilizcesi var');
ok(!/sim\.(combo|chain|hang)\s*=[^=]|E\./.test(kes('  function gecYaz()', '  // Öncelik')), 'kurala dokunmaz');
if (bad) { console.log(bad + ' hata / ' + say + ' denetim'); process.exit(1); }
console.log('Tamam: geç bırakış yazısı, ' + say + ' denetim');
