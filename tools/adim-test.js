// v0.99.207 (Görev 105): sıradaki bölüme geçerken bölüm ağacındaki adım okunacak kadar görünür. js/screens.js'in kendi satırları sahte saatte koşar.
// Kullanım: node tools/adim-test.js [başka bir kopyanın kökü]
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), KOK = process.argv[2] || path.join(__dirname, '..');
const J = fs.readFileSync(path.join(KOK, 'js/screens.js'), 'utf8').replace(/\r\n/g, '\n');
let bad = 0, say = 0; const ok = (c, m) => { say++; if (!c) { bad++; console.log('HATA: ' + m); } };
const i = J.indexOf('  var ileriB = 0'), j = J.indexOf('  // bölüm sayfası', i), kod = J.slice(i, j); if (i < 0 || j < 0) throw new Error('kod bulunamadı');
const IP = +J.match(/IP = o\.ip \|\| (\d+)/)[1], UC = +J.match(/UC = o\.uc \|\| (\d+)/)[1];
function kur(az, a, b, dokun, donuk) {
  let an = 0, no = 0, is = [], bas = null, din = null, atla = 0;
  const kos = son => { for (;;) { is.sort((x, y) => x.t - y.t || x.id - y.id); if (!is.length || is[0].t > son) break; const k = is.shift(); an = k.t; k.f(); } an = son; };
  const D = { setTimeout: (f, ms) => { is.push({ id: ++no, t: an + (ms || 0), f }); return no; }, clearTimeout: id => { is = is.filter(k => k.id !== id); }, performance: { now: () => an }, reduceMotion: az, current: 'ekHarita', hrYol: '', hrSavrulT: 0,
    $: () => ({ addEventListener: (t, f) => { din = f; }, removeEventListener: () => { din = null; }, classList: { add() {}, remove() {} } }), show() {}, hrCiz() {}, hrHata() {}, hrKaydir() {}, hrDongu() {}, hrTutus() {}, save: () => ({ a: 1 }), hrSira: () => 1, hrSonAnahtar: () => 'a',
    G: { startLevel: n => { bas = { n, t: an }; }, persist() {}, yolOf: () => 'kuyu' }, hrAtla: (x, y, bitti, o) => { atla++; o = o || {}; if (donuk) return; if (az) return bitti(); D.setTimeout(bitti, (o.ip || IP) + (o.uc || UC)); } };
  vm.createContext(D); vm.runInContext(kod, D); D.ileri(a, b); if (dokun) { kos(dokun); if (din) din({ preventDefault() {}, stopPropagation() {} }); } kos(9000); return { bas, atla };
}
let r = kur(false, 20, 21); ok(r.bas && r.bas.n === 21 && r.atla === 1 && r.bas.t >= 1300 && r.bas.t <= 1700, 'adım 1,3–1,7 sn görünür: ' + (r.bas && r.bas.t));
r = kur(false, 20, 21, 120); ok(r.bas.t === 120, 'dokununca hemen başlar: ' + r.bas.t);
r = kur(false, 20, 21, 1200); ok(r.bas.t === 1200, 'vardıktan sonra dokununca da: ' + r.bas.t);
r = kur(true, 20, 21); ok(r.bas.n === 21 && r.bas.t <= 600, 'hareket azaltmada bekletmez: ' + r.bas.t);
r = kur(false, 20, 21, 0, true); ok(r.bas && r.bas.t === 2200, 'kareler durursa yedek başlatır: ' + (r.bas && r.bas.t));
if (bad) { console.log(bad + ' hata / ' + say + ' denetim'); process.exit(1); }
console.log('Tamam: bölüm ağacındaki adım, ' + say + ' denetim');
