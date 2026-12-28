// v0.99.203 (Görev 100-D ve 101-G): hız görünümü ve tutunma. js/game.js'in kendi satırları sahte tuvalde koşar.
// Kullanım: node tools/his-test.js [başka bir kopyanın kökü]
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), KOK = process.argv[2] || path.join(__dirname, '..');
const J = fs.readFileSync(path.join(KOK, 'js/game.js'), 'utf8').replace(/\r\n/g, '\n');
let bad = 0, say = 0; const ok = (c, m) => { say++; if (!c) { bad++; console.log('HATA: ' + m); } };
const kes = (a, b) => { const i = J.indexOf(a), j = J.indexOf(b, i); if (i < 0 || j < 0) throw new Error('kod bulunamadı: ' + a); return J.slice(i, j); };
const kod = kes('  function drawTutun(t) {', '  // TAM bölgesi (v0.67)');
function kur(arama, az) {
  const yay = [], cizgi = [], ctx = new Proxy({ globalAlpha: 1, lineWidth: 1 }, { get: (o, k) => k in o ? o[k] : (...a) => { if (k === 'arc') yay.push({ r: a[2], a: o.globalAlpha, w: o.lineWidth }); if (k === 'lineTo') cizgi.push({ a: o.globalAlpha, w: o.lineWidth }); }, set: (o, k, v) => { o[k] = v; return true; } });
  const D = { location: { search: arama }, ctx, CFG: { RING_R: 9, R: 14, DT: 1 / 120 }, reduceMotion: az, trail: [], vurgu: null, hizIz: 0, komboKal: 0, sim: { status: 'play', combo: 0, p: { x: 0, y: 0, px: 0, py: 0 } }, look: () => ({}), scarfCol: () => '#fff', Math };
  vm.createContext(D); vm.runInContext(kod, D); return { D, yay, cizgi };
}
const hizli = (D, v) => { D.sim.p.py = v * D.CFG.DT; };
{ const { D, yay } = kur('', false);
  D.vurgu = { t0: 0, x: 0, y: 0 }; D.drawTutun(30); ok(yay.length === 2 && yay[1].w <= 1.5 && yay[1].a <= 0.4, 'tutunma: bir parlama, bir ince çember'); const r1 = yay[0].r; yay.length = 0;
  D.vurgu = { t0: 0, x: 0, y: 0 }; D.drawTutun(100); ok(yay[0].r === r1 && yay[0].a < 0.8, 'halka titremez, parlama 70 ms sonra söner'); yay.length = 0; D.drawTutun(121); ok(!yay.length && D.vurgu === null, '120 ms sonra bitti'); }
{ const { D, yay } = kur('', true); D.vurgu = { t0: 0, x: 0, y: 0 }; D.drawTutun(30); ok(yay.length === 1, 'hareket azaltma: çember yok'); hizli(D, 1100); D.sim.combo = 5; for (let i = 0; i < 60; i++) D.hizGuncelle(1 / 60); ok(D.hk === 0 && D.cizgiA === 0, 'hareket azaltma: iz uzamaz, çizgi yok'); }
{ const { D, cizgi } = kur('', false); hizli(D, 1100); D.sim.combo = 2; for (let i = 0; i < 60; i++) D.hizGuncelle(1 / 60); D.drawHizCizgi(); ok(!cizgi.length && D.hk > 0.9, 'akış 3 olmadan çizgi yok, iz hızla uzar');
  D.sim.combo = 3; for (let i = 0; i < 60; i++) D.hizGuncelle(1 / 60); D.drawHizCizgi(); ok(cizgi.length === 4 && cizgi.every(c => c.w >= 1 && c.w <= 2 && c.a <= 0.3), 'akış 3: dört ince çizgi, en çok %30');
  D.sim.combo = 0; for (let i = 0; i < 24; i++) D.hizGuncelle(1 / 60); cizgi.length = 0; D.drawHizCizgi(); ok(!cizgi.length, 'akış bozulunca 0,4 sn içinde söner');
  D.sim.p.py = 0; for (let i = 0; i < 60; i++) D.hizGuncelle(1 / 60); ok(D.hk < 0.01, 'yavaşlayınca toplanır'); }
{ const boy = hz => { const { D } = kur('', false); for (let i = 0; i <= hz; i++) { const t = i * 1000 / hz; D.trail.unshift({ x: 0, y: -t, t }); } hizli(D, 1100); for (let i = 0; i < 90; i++) D.hizGuncelle(1 / 60); const L = D.izNoktalari(1000, 7); return [L.length, Math.round(L[0].y - L[L.length - 1].y)]; };
  const a = boy(60), b = boy(120); ok(a[0] === 11 && b[0] === 11 && Math.abs(a[1] - b[1]) <= 2, '60 ve 120 Hz ekranda iz aynı boyda: ' + a + ' / ' + b); }
ok(kur('?his=0', false).D.HIS === false && kur('', false).D.HIS === true, '?his=0 kapatır');
ok(/SFX\.attach\(\); if \(!HIS\) shake = /.test(J), 'tutununca ekran titremez (?his=0 ile geri gelir)');
ok(!/ctx\.scale|cam\s*[+-]?=|shake/.test(kod), 'ölçek, kamera ve titreme yok');
if (bad) { console.log(bad + ' hata / ' + say + ' denetim'); process.exit(1); }
console.log('Tamam: hız görünümü ve tutunma, ' + say + ' denetim');
