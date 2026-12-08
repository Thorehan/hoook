// Koşu başı tanıtım taraması testi (v0.99.67, Görev 9; js/tanitim.js, docs/ogretim-yaklasim.md §2).
// 1) Gölge üretim gerçek koşunun kuyusunu değiştirmez: önce kurulan def, gölge kurulup 300 m üretildikten SONRA üretildiğinde de
//    hiç gölgesi olmayan bir def'le birebir aynı kuyuyu verir (Günlük ve Haftalık tohumları aynı kalır).
// 2) Gölgenin bulduğu türler gerçek koşunun ilk 300 m'sinde bulunanlarla aynıdır.
// 3) Hikâye taraması rastgele sayı çekmez: tarama öncesi ve sonrası sim aynı.
// Kullanım: node tools/tanitim-test.js
const E = require('../js/engine.js');
const G = require('../js/gen.js');
const T = require('../js/tanitim.js');
let hata = 0;
function fail(m) { console.log('HATA: ' + m); hata++; }
function kuyu(s) { return JSON.stringify({ r: s.rings.map(r => [r.x, r.y, !!r.ff, !!r.hiz, r.yay, !!r.kor, !!r.makara, !!r.carkKur]), w: s.rects.map(r => [r.x, r.y, r.w, r.h, r.type]), f: s.fireflies.map(f => [f.x, f.y, f.zincir]), g: (s.gucler || []).map(g => [g.tur, g.x, g.y]), a: (s.akintilar || []).map(a => [a.x, a.y, a.h]) }); }
function uzat(d, metre) { const s = E.createSim(d), py = s.p.y; s.p.y = py - metre * 20 + 1400; d.extend(s); s.p.y = py; return s; }
const AYAR = { kor: true, cark: true, akinti: true, zincirHalka: true, makara: true, makaraAra: 10 };
const GUNLER = ['2026-11-20', '2026-12-01', '2026-12-08', '2026-12-09', '2027-01-15'];
let n = 0;
GUNLER.forEach(function (gun, i) {
  const seed = (0x9e3779b1 * (i + 7)) >>> 0;
  const turler = [
    ['Günlük ' + gun, () => G.createEndless(seed, G.gunKurali(gun), AYAR)],
    ['Haftalık ' + gun, () => G.createHaftalik(seed, { kor: true, cark: true, akinti: true, zincirHalka: true })]
  ];
  turler.forEach(function ([ad, uret]) {
    // gerçek koşu: def önce kurulur (oyunda reset() böyle), sonra gölge taranır, sonra gerçek koşu tırmanır
    const gercek = uret(), simG = E.createSim(gercek);
    const g = T.golge(uret, E, 300);
    const py = simG.p.y; simG.p.y = py - 300 * 20 + 1400; gercek.extend(simG); simG.p.y = py;
    const temiz = uzat(uret(), 300);
    if (kuyu(simG) !== kuyu(temiz)) fail(ad + ': gölge sonrası kuyu farklı');
    const hedef = temiz.p.y - 300 * 20;
    const ger = T.tara(temiz).filter(e => e.y >= hedef).map(e => e.k).sort().join(',');
    const gol = g.map(e => e.k).sort().join(',');
    if (ger !== gol) fail(ad + ': türler farklı (gerçek ' + ger + ' / gölge ' + gol + ')');
    n++;
  });
});
// Hikâye: tarama sim'e dokunmaz
for (const no of [1, 7, 10, 22, 34, 45, 49, 53, 69]) {
  const s = E.createSim(G.createKisa(no)), once = kuyu(s), l = T.tara(s);
  if (kuyu(s) !== once) fail('Hikâye ' + no + ': tarama sim\'i değiştirdi');
  if (!l.length && no > 1) fail('Hikâye ' + no + ': hiç tür bulunmadı');
}
// beklenen ilk görünüşler (createKisa): 7 ahşap, 10 hız, 22 yay, 49 zincir, 69 akıntı
[[7, 'ahsap'], [10, 'hiz'], [22, 'yay'], [49, 'zincir'], [69, 'akinti']].forEach(function ([no, k]) {
  if (!T.tara(E.createSim(G.createKisa(no))).some(e => e.k === k)) fail('Hikâye ' + no + ': ' + k + ' bulunmadı');
});
console.log(hata ? hata + ' hata' : 'Tamam: ' + n + ' sonsuz kuyu (gölge 300 m) gerçek koşuyu değiştirmedi, türler aynı; Hikâye taraması salt okunur');
process.exit(hata ? 1 : 0);
