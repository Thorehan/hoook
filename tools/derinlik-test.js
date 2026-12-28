// v0.99.204 (Görev 100-E): duvardaki sönük oyuklar. js/game.js'in kendi satırları sahte tuvalde koşar.
// Kullanım: node tools/derinlik-test.js [başka bir kopyanın kökü]
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), KOK = process.argv[2] || path.join(__dirname, '..');
const J = fs.readFileSync(path.join(KOK, 'js/game.js'), 'utf8').replace(/\r\n/g, '\n');
let bad = 0, say = 0; const ok = (c, m) => { say++; if (!c) { bad++; console.log('HATA: ' + m); } };
const kes = (a, b) => { const i = J.indexOf(a), j = J.indexOf(b, i); if (i < 0 || j < 0) throw new Error('kod bulunamadı: ' + a); return J.slice(i, j); };
const kod = kes('  var DERIN = ', '  function drawBackground(t) {');
function kur(arama, az, id, yazilar) {
  const is = [], ctx = new Proxy({ globalAlpha: 1 }, { get: (o, k) => k in o ? o[k] : (...a) => { is.push({ k, a, f: o.fillStyle, s: o.globalAlpha }); return k === 'createLinearGradient' ? { addColorStop() {} } : undefined; }, set: (o, k, v) => { o[k] = v; return true; } });
  const D = { location: { search: arama }, ctx, CFG: { W: 360 }, reduceMotion: az, PARALAKS: 0.88, K: 1, viewH: 780, brick: {}, bricks: [], BOLGELER: [{ id, kenar: '#456' }], sim: { def: { yazilar } }, Math };
  vm.createContext(D); vm.runInContext(kod, D); return { D, is };
}
ok(kur('?derinlik=0').D.DERIN === false && kur('').D.DERIN === true, '?derinlik=0 kapatır');
ok(/if \(DERIN\) for \(var y3 = /.test(J), 'kapalıyken hiç çizilmez');
let ust = null, sol = 0, sag = 0;
for (let ti = -200; ti <= 200; ti++) {
  const { D, is } = kur('', false, 'tas'); D.drawOyuk(0, ti, 0, 0);
  if (ti % 2) { ok(!is.length, 'oyuk iki döşemede bir: ' + ti); continue; }
  const k = is.find(i => i.k === 'fillRect'); if (k.a[0] < 180) sol++; else sag++;
  ok(k.a[0] >= 60 && k.a[0] + k.a[2] <= 300 && k.a[2] <= 80 && k.a[3] <= 130, 'oyuk duvarın içinde ve küçük: ' + ti);
  ok(is.findIndex(i => i.k === 'drawImage') < is.indexOf(k) && k.f === 'rgba(4,7,8,0.5)', 'içi duvardan koyu: ' + ti);
  ok(is.filter(i => i.k === 'save').length === is.filter(i => i.k === 'restore').length, 'tuval durumu geri verilir: ' + ti);
  if (ti === 0) ust = k.a;
}
ok(sol > 80 && sag > 80, 'oyuklar iki yanda dönüşümlü');
for (const id of ['kule', 'sarnic']) { const { D, is } = kur('', false, id); D.drawOyuk(0, 0, 0, 0); ok(!is.length, id + ': kendi derinliği var, oyuk yok'); }
for (const az of [false, true]) { const { D, is } = kur('', az, 'tas', [{ y: ust[1] + 20 }]); D.drawOyuk(0, 0, 0, 0); ok(!is.length, 'duvar yazısının üstüne oyuk gelmez, hareket azaltma ' + az); }
ok(kur('').D.DERIN_KAT < 0.88 && /cam \* \(reduceMotion \? 1 : DERIN_KAT\)/.test(J), 'derin duvar yavaş kayar, hareket azaltmada kaymaz');
ok(!/ctx\.scale|cam\s*[+-]?=|Math\.random/.test(kod), 'ölçek, kamera ve rastgele yok');
if (bad) { console.log(bad + ' hata / ' + say + ' denetim'); process.exit(1); }
console.log('Tamam: duvar derinliği, ' + say + ' denetim');
