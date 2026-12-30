// Görev 102: bırakma hunisi ve ilk oturum sayaçları (js/online.js). Uydurma oyuncular 12 gün oynar; sunucudaki toplamlardan çıkan huni gerçekle aynı olmalı.
// Kullanım: node tools/huni-test.js [başka bir kopyanın kökü]
'use strict';
const fs = require('fs'), path = require('path'), KOK = process.argv[2] || path.join(__dirname, '..');
let kasa = {}, an = Date.UTC(2027, 0, 4, 9); const gercek = Date.now; Date.now = () => an;
globalThis.localStorage = { getItem: k => (k in kasa ? kasa[k] : null), setItem: (k, v) => { kasa[k] = String(v); }, removeItem: k => { delete kasa[k]; } };
const O = require(path.join(KOK, 'js/online.js')), AYAR = JSON.stringify({ url: 'http://127.0.0.1:9', firebase: 'deneme', kimlikUrl: 'http://127.0.0.1:9', yenileUrl: 'http://127.0.0.1:9', olcum: true });
const TUR = new RegExp(fs.readFileSync(path.join(KOK, 'sunucu/src/index.js'), 'utf8').match(/OLAY_TUR = \/(.+?)\$\/,/)[1] + '$');
let bad = 0, say = 0; const ok = (c, m) => { say++; if (!c) { bad++; console.log('HATA: ' + m); } };
const gun = () => new Date(an + 108e5).toISOString().slice(0, 10), ek = (g, n) => new Date(Date.parse(g) + n * 864e5).toISOString().slice(0, 10);
const kuyruk = () => JSON.parse(kasa['kuyu.olay'] || '{}');
let r = 7; const R = () => ((r = (r * 1664525 + 1013904223) >>> 0) / 4294967296);
function dunya(kayip) { // kayip: uygulama kapanırken gönderilememe olasılığı
  const sunucu = {}, kal = {}, don = {}, art = (o, k) => { o[k] = (o[k] || 0) + 1; };
  const yolla = () => { const q = kuyruk(); for (const k in q) { ok(TUR.test(k.split(':')[0]), 'sunucu türü tanır: ' + k); const a = gun() + '|' + k; sunucu[a] = (sunucu[a] || 0) + q[k][0]; } delete kasa['kuyu.olay']; };
  for (let p = 0; p < 150; p++) {
    kasa = { 'kuyu.online': AYAR }; let biliyor = null, b = 1 + Math.floor(R() * 20); // biliyor: sunucunun bildiği { g, b }
    for (let d = 0; d < 12; d++) {
      if (d && R() < 0.45) continue;
      an = Date.UTC(2027, 0, 4 + d, 6) + Math.floor(R() * 6 * 36e5);
      if (!d) O.ilkKur(); O.huniGun();
      if (biliyor && biliyor.g !== gun()) { const f = (Date.parse(gun()) - Date.parse(biliyor.g)) / 864e5; if (f <= 7) art(don, biliyor.g + '|' + biliyor.b + '|' + f); biliyor = null; }
      yolla();
      const tur = Math.floor(R() * 5);
      for (let i = 0; i < tur; i++) { if (R() < 0.5) b++; else if (R() < 0.3) b = Math.max(1, b - 2); an += 6e4; O.huniBolum(b); if (R() >= kayip) { yolla(); biliyor = { g: gun(), b }; } }
      if (biliyor) art(kal, biliyor.g + '|' + biliyor.b);
    }
  }
  const net = {}, dn = {};
  for (const k in sunucu) { const [g, t] = k.split('|'), [tur, bl] = t.split(':'); if (tur === 's_gir' || tur === 's_cik') net[g + '|' + bl] = (net[g + '|' + bl] || 0) + (tur === 's_gir' ? 1 : -1) * sunucu[k]; const m = /^s_d(\d)$/.exec(tur); if (m) { const a = ek(g, -m[1]) + '|' + bl + '|' + m[1]; dn[a] = (dn[a] || 0) + sunucu[k]; } }
  for (const k in net) if (!net[k]) delete net[k];
  const ayni = (a, b) => JSON.stringify(Object.entries(a).sort()) === JSON.stringify(Object.entries(b).sort());
  ok(ayni(net, kal), 'gün × bölüm kalanlar gerçekle aynı (kayıp ' + kayip + ')'); ok(ayni(dn, don), 'dönenler gerçekle aynı (kayıp ' + kayip + ')');
  ok(Object.keys(kal).length > 50 && Object.keys(don).length > 50, 'deneme boş değil');
}
dunya(0); dunya(0.4); dunya(0.9);
// ilk oturum: yalnız yeni oyuncuda, birer kez
kasa = { 'kuyu.online': AYAR }; an = Date.UTC(2027, 0, 4, 9); O.ilkAdim('kosu'); ok(!Object.keys(kuyruk()).length, 'eski oyuncuda ilk adım sayılmaz');
O.ilkKur(); O.ilkAdim('kosu'); O.ilkAdim('kosu'); O.ilkAdim('gunluk'); O.huniGun(); ok(kuyruk()['i_kosu:0'][0] === 1 && kuyruk()['i_gunluk:0'][0] === 1 && !Object.keys(kuyruk()).some(k => /^i_don/.test(k)), 'adımlar bir kez, aynı gün dönüş yok');
an += 3 * 864e5; O.huniGun(); O.huniGun(); an += 864e5; O.huniGun(); ok(kuyruk()['i_don:3'][0] === 1 && Object.keys(kuyruk()).filter(k => /^i_don/.test(k)).length === 1, 'ilk dönüş bir kez, kaç gün sonra olduğuyla');
// saat geri alınırsa ve 7 günden sonra dönülürse "döndü" yok
kasa = { 'kuyu.online': AYAR }; O.huniBolum(9); delete kasa['kuyu.olay']; an -= 2 * 864e5; O.huniGun(); ok(!Object.keys(kuyruk()).length, 'saat geri alınınca sayılmaz');
O.huniBolum(9); delete kasa['kuyu.olay']; an += 8 * 864e5; O.huniGun(); ok(!Object.keys(kuyruk()).length, '7 günden sonra sayılmaz');
// istatistik kapalıyken hiçbir şey yazılmaz, biriken silinir; deneme grubu huniye girmez
O.huniBolum(9); O.ilkKur(); O.olcumIzin(false); ok(!kasa['kuyu.olay'] && !kasa['kuyu.olcum.son'] && !kasa['kuyu.olcum.ilk'], 'kapatınca biriken silinir');
O.huniBolum(10); O.ilkKur(); O.ilkAdim('kosu'); O.huniGun(); ok(!kasa['kuyu.olay'] && !kasa['kuyu.olcum.son'] && !kasa['kuyu.olcum.ilk'], 'kapalıyken yazılmaz');
kasa = { 'kuyu.online': AYAR }; O.denemeKur('?deneme=d1'); O.huniBolum(3); ok(!kasa['kuyu.olcum.son'] && !kasa['kuyu.olay'], 'deneme grubu huniye girmez');
Date.now = gercek;
if (bad) { console.log(bad + ' hata / ' + say + ' denetim'); process.exit(1); }
console.log('Tamam: bırakma hunisi ve ilk oturum sayaçları, ' + say + ' denetim'); process.exit(0);
