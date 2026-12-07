// Makara Günlük Kuyu açılış testi (v0.99.59): MAKARA_GUNLUK'ten önceki günlerin parkuru makara açıkken de birebir aynı mı,
// o günden sonra makara geliyor mu. Tohum, gün kuralı ve ayar game.js'teki gibi (sabitler game.js'ten okunur).
//   node tools/makara-gunluk-test.js
const fs = require('fs'), path = require('path');
const G = require('../js/gen.js');
const src = fs.readFileSync(path.join(__dirname, '../js/game.js'), 'utf8');
const sabit = ad => { const m = src.match(new RegExp('\\b' + ad + " = '([0-9-]+)'")); if (!m) throw new Error(ad + ' bulunamadı'); return m[1]; };
const KOR = sabit('KOR_GUNLUK'), ZINCIR = sabit('ZINCIR_GUNLUK'), MAKARA = sabit('MAKARA_GUNLUK');
const ARA = +src.match(/MAKARA_ARA_GUNLUK = (\d+)/)[1];
function tohum(str) { let h = 2166136261 >>> 0; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h; }
function ayar(k, makaraAcik) { const y = k >= KOR; return { kor: y, cark: y, akinti: y, zincirHalka: k >= ZINCIR, makara: makaraAcik && k >= MAKARA, makaraAra: ARA }; }
const E = require('../js/engine.js');
// parkur 600 m'ye kadar üretilir (Günlük parkuru tırmandıkça def.extend ile büyür); halka, ateşböceği ve dikdörtgenlerin yeri ve türü
function gun(k, makaraAcik) {
  const d = G.createEndless(tohum('kuyu-gunluk-' + k), G.gunKurali(k), ayar(k, makaraAcik)), s = E.createSim(d), y0 = s.p.y;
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
