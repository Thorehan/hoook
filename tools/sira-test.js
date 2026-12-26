// v0.99.153 (Fable Görev 67): pencere ve bildirim sırası (js/sira.js). Sahte saatle: aynı anda tek ödül penceresi, bildirim pencere
// açıkken bekler, kaybolmaz ve süresi kapanıştan sonra başlar; koşu içinde bugünkü gibi. Gerçek ekranla deneme: docs/gelistirme-sureci.md
// node tools/sira-test.js
'use strict';
const fs = require('fs'), path = require('path'), { kur } = require('../js/sira.js');
let n = 0, bad = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('  HATA ' + m); } };
function dunya() {
  let t = 0, no = 0, Z = []; const D = { pen: null, ekran: 'ana', yazi: null, iz: [], enCok: 0 };
  const bekle = (f, ms) => { Z.push({ no: ++no, an: t + ms, f }); return no; };
  D.S = kur({ acik: () => !!D.pen, menude: () => D.ekran !== 'oyun', simdi: () => t, bekle, birak: k => { Z = Z.filter(z => z.no !== k); },
    goster: (m, ms) => { D.yazi = m; D.iz.push([t, m]); clearTimeout(0); Z = Z.filter(z => !z.yazi); bekle(() => { D.yazi = null; }, ms); Z[Z.length - 1].yazi = 1; },
    gizle: () => { D.yazi = null; Z = Z.filter(z => !z.yazi); } });
  D.ac = ad => { ok(!D.pen, ad + ' açılırken ' + D.pen + ' açıktı'); D.pen = ad; D.iz.push([t, '#' + ad]); D.S.acildi(); };
  D.kapat = () => { D.pen = null; D.S.degisti(); };
  D.git = e => { D.ekran = e; D.S.degisti(); };
  D.ileri = ms => { const son = t + ms; for (;;) { const z = Z.filter(q => q.an <= son).sort((a, b) => a.an - b.an || a.no - b.no)[0]; if (!z) break; Z = Z.filter(q => q !== z); t = Math.max(t, z.an); z.f(); if (D.pen && D.yazi && !D.cevapVar) ok(false, 'pencere açıkken duyuru: ' + D.yazi); } t = son; };
  D.iste = (ad, uy) => D.S.pencere(ad, () => D.ac(ad), uy); D.ana = () => D.ekran === 'ana';
  return D;
}
{ // kutu açıkken hediye ve sezon sırada, sonra birer birer
  const D = dunya(); D.iste('kutu'); ok(D.pen === 'kutu', 'boşken hemen açılır'); D.iste('hediye', D.ana); D.iste('sezon', D.ana); D.iste('hediye', D.ana); D.ileri(500);
  ok(D.pen === 'kutu' && D.S.durum().pencere.join() === 'hediye,sezon', 'ikisi bekler, aynı pencere bir kez'); D.kapat(); D.ileri(10); ok(D.pen === 'hediye', 'önce hediye'); D.kapat(); D.ileri(10); ok(D.pen === 'sezon' && !D.S.durum().pencere.length, 'sonra sezon'); }
{ // yanlış ekranda bekler, dönünce açılır; koşuda hiçbiri açılmaz
  const D = dunya(); D.git('market'); D.iste('hediye', D.ana); D.iste('kutu'); ok(D.pen === 'kutu', 'ekrana bağlı olmayan öne geçer'); D.kapat(); D.ileri(50); ok(!D.pen, 'Market\'te hediye açılmaz'); D.git('oyun'); D.ileri(50); ok(!D.pen, 'koşuda açılmaz'); D.git('ana'); D.ileri(50); ok(D.pen === 'hediye', 'ana ekranda açılır'); }
{ // bildirim: pencere kapanınca, tam süreyle, sırayla; aynı yazı iki kez değil
  const D = dunya(); D.iste('giris'); D.S.bildirim('ışık', 3000); D.S.bildirim('lig', 2000); D.S.bildirim('ışık', 3000); D.ileri(9000); ok(!D.yazi && !D.iz.some(i => i[1] === 'ışık'), 'pencere açıkken görünmez'); D.kapat(); D.ileri(1); ok(D.yazi === 'ışık', 'kapanınca gelir');
  D.ileri(2990); ok(D.yazi === 'ışık', 'süresi kapanıştan sonra başlar'); D.ileri(400); ok(D.yazi === 'lig', 'sıradaki kaybolmaz'); D.ileri(5000); ok(D.iz.filter(i => i[1] === 'ışık').length === 1 && !D.yazi, 'bir kez'); }
{ // pencere bildirimin üstüne açılırsa: okunmadıysa baştan, okunduysa bir daha değil
  const D = dunya(); D.S.bildirim('a', 2000); D.ileri(300); D.iste('kutu'); ok(!D.yazi, 'pencere açılınca çekilir'); D.kapat(); D.ileri(1); ok(D.yazi === 'a', 'yarım kalan baştan'); D.ileri(1000); D.iste('kutu2'); D.kapat(); D.ileri(3000); ok(D.iz.filter(i => i[1] === 'a').length === 2, 'okunan yinelenmez'); }
{ // önce pencereler bitsin: yoldaki pencere duyuruyu bekletir
  const D = dunya(); D.iste('giris'); D.S.bildirim('+15', 2400); D.S.yolda(450); D.kapat(); D.ileri(400); ok(!D.yazi, 'yoldaki pencere beklenir'); D.iste('hediye', D.ana); D.ileri(3000); ok(!D.yazi, 'hediye açıkken yok'); D.kapat(); D.ileri(5); ok(D.yazi === '+15', 'hepsi bitince'); }
{ const D = dunya(); D.iste('giris'); D.S.bildirim('ışık', 3000); D.S.bildirim('+10', 2000, false, true); D.S.bildirim('+5', 2000, false, true); D.kapat(); D.ileri(9000); ok(D.iz.slice(1).map(i => i[1]).join() === '+10,+5,ışık', 'ödül yazısı duyurunun önünde'); }
{ const D = dunya(); D.S.yolda(450); D.S.bildirim('b', 1000); D.ileri(500); ok(!D.yazi, 'beklenen pencere gelmedi'); D.ileri(100); ok(D.yazi === 'b', 'bildirim yine gelir'); }
{ // dokunuşun cevabı: açık sayfada hemen; kestiği duyuru geri gelir; koşuda her yazı bugünkü gibi hemen
  const D = dunya(); D.S.bildirim('duyuru', 2000); D.ileri(200); D.S.bildirim('cevap', 1000, true); ok(D.yazi === 'cevap', 'cevap beklemez'); D.ileri(1300); ok(D.yazi === 'duyuru', 'kesilen duyuru döner');
  const E = dunya(); E.cevapVar = 1; E.iste('sayfa'); E.S.bildirim('yetmiyor', 1000, true); ok(E.yazi === 'yetmiyor', 'açık sayfada cevap hemen'); E.S.bildirim('duyuru', 1000); ok(E.yazi === 'yetmiyor', 'duyuru bekler'); E.git('oyun'); E.pen = null; E.S.bildirim('koşu 1', 900); E.S.bildirim('koşu 2', 900); ok(E.yazi === 'koşu 2', 'koşuda sıra yok'); E.ileri(3000); ok(!E.yazi, 'bekleyen duyuru koşuya karışmaz'); E.git('ana'); E.ileri(5); ok(E.yazi === 'koşu 1', 'koşuda kesilen menüde gelir'); E.ileri(1400); ok(E.yazi === 'duyuru', 'bekleyen de menüde gelir');
  const F = dunya(); F.S.bildirim('menü', 2000); F.ileri(200); F.git('oyun'); F.S.cek(); ok(!F.yazi, 'koşu başında duyuru çekilir'); F.S.bildirim('cevap', 1000, true); F.S.cek(); ok(F.yazi === 'cevap', 'dokunuşun cevabı kalır'); F.git('ana'); F.ileri(1400); ok(F.yazi === 'menü', 'çekilen menüde gelir'); }
{ // ekran bağı: ödül penceresi sıradan geçer; sıra ödül vermez
  const oku = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), e = oku('js/screens.js'), m = oku('js/sira.js');
  for (const ad of ['giris', 'hediye', 'sezon', 'kutu', 'basamak']) ok(e.includes("SIRA.pencere('" + ad + "'"), ad + ' sıradan geçer');
  ok(/G\.altinHediye\(\); kapEtiket\(\);\n {4}SIRA\.yolda\(700\)/.test(e.replace(/\r/g, '')), 'hediye altını kart beklemeden yazılır'); ok(!/altinKartAc\(true\)/.test(e.replace(/SIRA\.pencere\('hediye'[^\n]*/, '')), 'hediye kartının başka yolu yok');
  ok(/PERDE = \['odaPerde', 'kapPerde'\]/.test(e) && /acik: function \(\) \{ return acikPencere\(\) \|\| perdeVar\(\)/.test(e) && /PERDE\.forEach\([^\n]*pencereIzci\.observe/.test(e), 'oda ve maç öncesi perdesi de pencere sayılır, kapanışı izlenir');
  ok(!/KuyuGame|localStorage|persist|save/.test(m.replace(/\/\*[\s\S]*?\*\//g, '')), 'sıra kayda dokunmaz'); }
console.log(bad ? bad + ' hata' : 'Tamam: pencere ve bildirim sırası, ' + n + ' denetim'); process.exit(bad ? 1 : 0);
