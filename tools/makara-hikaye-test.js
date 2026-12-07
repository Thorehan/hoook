// Makara Hikâye'de (v0.99.57, docs/makara-hikaye.md): bayrak açık ve kapalı kurulan bölümleri karşılaştırır.
//   node tools/makara-hikaye-test.js
// Kurallar:
//   · makarasız bölümler (ilk ve ikinci yolculuk, 166 bölüm) bayrakla birebir aynı
//   · makaralı bölümlerde makara sayısı tarifteki gibi; öbür türlerin sayısı bayraksız sürümle aynı (makara başka türü yerinden etmez)
//     (34 öğretime döndüğü için kendi tarifine bakılır)
//   · makara rayında başka halka yok, rayın tepesinden sıradaki halka menzilde
const path = require('path');
function yukle(acik) {
  process.env.MAKARA = acik ? '1' : '0'; // v0.99.59: varsayılan açık, kapalı hâl MAKARA=0
  for (const k of Object.keys(require.cache)) if (k.includes(path.sep + 'js' + path.sep)) delete require.cache[k];
  const G = require('../js/gen.js'), B = require('../js/bolumler.js');
  return { G, B };
}
const K0 = yukle(false), K1 = yukle(true);
const REACH = 258;
const tur = d => { const o = {}; d.rings.forEach(r => { const t = typeof r[2] === 'string' ? r[2] : 'halka'; o[t] = (o[t] || 0) + 1; }); ['dalSay', 'zincirSay', 'carkSay', 'akintiSay', 'gecitSay', 'kapiSay'].forEach(k => { o[k] = d[k] || 0; }); o.guc = (d.gucler || []).length; o.zincirFF = d.fireflies.length; return o; };
const hata = [];
const liste = K1.B.MAKARA_BOLUM;
let ayni = 0, mkToplam = 0;
for (const ik of [false, true]) {
  for (let no = 1; no <= 83; no++) {
    const a = ik ? K0.G.createKisaIkinci(no) : K0.G.createKisa(no), b = ik ? K1.G.createKisaIkinci(no) : K1.G.createKisa(no), ad = (ik ? no + 83 : no) + '';
    if (!liste.includes(no)) { if (JSON.stringify(a) === JSON.stringify(b)) ayni++; else hata.push(ad + ': makarasız bölüm bayrakla değişti'); continue; }
    const ta = tur(a), tb = tur(b), mk = tb.makara || 0; mkToplam += mk;
    if (!mk) hata.push(ad + ': makara yok');
    if (no !== K1.B.MAKARA_OGRET) for (const k of new Set(Object.keys(ta).concat(Object.keys(tb)))) {
      if (k === 'makara' || k === 'halka') continue;
      if ((ta[k] || 0) !== (tb[k] || 0)) hata.push(`${ad}: ${k} ${ta[k] || 0} → ${tb[k] || 0}`);
    }
    // ray boş ve tepeden ulaşılır
    b.rings.filter(r => r[2] === 'makara').forEach(r => {
      const x = r[0], alt = r[1], ust = r[3];
      const dolu = b.rings.some(o => o !== r && Math.abs(o[0] - x) < 30 && o[1] > ust - 20 && o[1] < alt - 10);
      if (dolu) hata.push(`${ad}: makara rayında halka (x ${x}, ${alt}→${ust})`);
      // sıradaki tutunma: halka, ahşap panel (kanca hedefi duvardan 10 birim içeride, panelin ortası) ya da kova
      const hedef = b.rings.map(o => [o[0], o[1]]).concat(b.rects.filter(o => o[4] === 'w').map(o => [o[0] < 180 ? o[0] + 10 : o[0], o[1] + o[3] / 2]), [b.goal]);
      const sonra = hedef.some(o => o[1] < ust - 40 && Math.hypot(o[0] - x, o[1] - ust) <= REACH);
      if (!sonra) hata.push(`${ad}: makara tepesinden ulaşılan halka yok`);
    });
  }
}
console.log(`makarasız bölüm birebir aynı: ${ayni}/${2 * (83 - liste.length)} · makaralı bölüm ${2 * liste.length} (makara ${mkToplam})`);
console.log(hata.length ? 'SORUN:\n  ' + hata.join('\n  ') : 'Kurallar tamam.');
process.exitCode = hata.length ? 1 : 0;
