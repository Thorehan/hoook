// Makara Günlük Kuyu açılış testi (v0.99.59): MAKARA_GUNLUK'ten önceki günlerin parkuru makara açıkken de birebir aynı mı,
// o günden sonra makara geliyor mu. Tohum, gün kuralı ve ayar game.js'teki gibi (js/gen.js → tahtaKuyu).
//   node tools/makara-gunluk-test.js
const G = require('../js/gen.js');
const MAKARA = G.TAHTA_GUN.g.makara, ARA = G.MAKARA_ARA_GUNLUK;
const E = require('../js/engine.js');
// parkur 600 m'ye kadar üretilir (Günlük parkuru tırmandıkça def.extend ile büyür); halka, ateşböceği ve dikdörtgenlerin yeri ve türü
function gun(k, makaraAcik) {
  const d = G.tahtaKuyu('g', k, { makara: makaraAcik }), s = E.createSim(d), y0 = s.p.y;
  for (let m = 50; m <= 600; m += 50) { s.p.y = y0 - m * 20; d.extend(s); }
  return s;
}
// sim hiç adım atmadan karşılaştırılır: halka, ateşböceği ve dikdörtgenlerin bütün alanları (döngüsel bağlar bir kez)
function ozet(s) { const gor = new WeakSet(); return JSON.stringify({ r: s.rings, f: s.fireflies, q: s.rects }, (k, v) => { if (v && typeof v === 'object') { if (gor.has(v)) return '↺'; gor.add(v); } return v; }); }
const mkSay = s => s.rings.filter(r => r.makara).length;
function gunEkle(k, n) { const d = new Date(k + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }

let hata = 0; const once = [], sonra = [];
for (let n = -20; n <= 0; n++) { // açılıştan önceki 21 gün (son gün = MAKARA_GUNLUK'ten bir önceki, yani açılış günü)
  const k = gunEkle(MAKARA, n - 1), a = ozet(gun(k, false)), b = ozet(gun(k, true));
  if (a !== b) { hata++; console.log('FARKLI (olmamalı): ' + k); } else once.push(k);
}
for (let n = 0; n < 7; n++) {
  const k = gunEkle(MAKARA, n), mk = mkSay(gun(k, true));
  if (!mk) { hata++; console.log('makara yok (olmalı): ' + k); }
  sonra.push(k + ' ' + mk);
}
console.log('MAKARA_GUNLUK ' + MAKARA + ', aralık ' + ARA);
console.log('Makara açık/kapalı birebir aynı: ' + once.length + ' gün (' + once[0] + ' … ' + once[once.length - 1] + ')');
console.log('Makaralı günler (makara sayısı): ' + sonra.join(' · '));
console.log(hata ? hata + ' HATA' : 'Tamam');
process.exitCode = hata ? 1 : 0;
