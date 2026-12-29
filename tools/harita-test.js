// Hikâye haritası testi (v0.99.115, Görev 42): sayfanın gerçek betikleri küçük bir sahte sayfada (DOM yok, ağ yok) sırayla yüklenir.
// v0.99.112–114'te harita çizimi hataya düşüyor, anahtarı kapalı oyuncuda boş kalıyordu; Node testleri menüyü hiç açmadığı için görmemişti.
//   node tools/harita-test.js
// Denetlenen: her bağlantıda (?…) ve ilerlemede haritada 166 halka, sayaç dolu, "Yeni" işareti; "Sıradaki bölüm" gerçekten bölümü başlatır;
// öğretimde her dersten sonra sıradaki ders, 7'den sonra Yarışma; ders yarıda bırakılınca ana menü ve harita sağlam.
const path = require('path'), sayfa = require('./sahte-sayfa.js')(process.env.KOK || path.join(__dirname, '..'));
let bad = 0, say = 0; const ok = (c, m) => { say++; if (!c) { bad++; if (bad <= 25) console.log('HATA:', m); } };
const ilerle = (s, p) => { s.best = {}; for (let i = 1; i <= p; i++) s.best[i] = { done: true, ff: i % 3, time: 20, perfect: i % 2 === 0, flow: i % 3 === 0 }; };
const halka = P => (P.bul('hrDuvar').innerHTML.match(/class="hr-halka/g) || []).length;
function harita(P, ad) {
  const s = P.G.save(), d = P.bul('hrDuvar'), t = P.bul('hrToplamSayi');
  ok(halka(P) === P.G.bolumSayi && P.G.bolumSayi >= 166, ad + ': haritada ' + P.G.bolumSayi + ' halka olmalı (' + halka(P) + ')');
  ok(/^\d+\/[1-9]\d*$/.test(t.textContent), ad + ': yıldız sayacı dolu (' + t.textContent + ')');
  ok(!P.hatalar.some(h => h.includes('haritası çizilemedi')), ad + ': çizim hatası yok (' + P.hatalar[0] + ')');
  return { s, d };
}
// 1. harita ve sıradaki bölüm: bütün bağlantılar × ilerleme. Eski kayıt: önce ?hiz=2 ile oynanmış, sonra ?yaris=2
const YOL = ['', '?kanca=2', '?hiz=2', '?yaris=2', '?yaris=2&ogretim=0', '?yaris=2&ogretim=1', '?yaris=2&ranked=1', '?cila=0'], P0 = [0, 1, 4, 9, 18, 35, 82, 83, 120, 165];
for (const yol of YOL) {
  const P = sayfa(yol, {}), s = P.G.save(); let isaret = 0; P.kos(200);
  for (const kademe of ['yeni', 'hepsi']) for (const p of P0) { const ad = (yol || 'anahtarsız') + ' · ' + kademe + ' · ' + p + ' bölüm geçilmiş';
    s.kademe = kademe; ilerle(s, p); P.bul('hrDuvar').innerHTML = ''; P.bul('hrToplamSayi').textContent = '0/0';
    try { P.S.levels(); } catch (e) { ok(false, ad + ': harita açılırken hata: ' + e.message); }
    harita(P, ad); if (/class="ogr-isaret/.test(P.bul('hrDuvar').innerHTML)) isaret++; ok(P.gorunen().join() === 'ekHarita', ad + ': açık ekran harita (' + P.gorunen() + ')');
  }
  // 69'dan sonra öğretici bölüm yok: P0'ın ilk altısı × iki kademe
  ok(isaret === 12, (yol || 'anahtarsız') + ': öğretici bölümü kalan her ilerlemede "Yeni" işareti var (' + isaret + ')');
  for (const p of [1, 4, 18, 83, 120]) { const ad = (yol || 'anahtarsız') + ' · sıradaki bölüm ' + (p + 1); ilerle(s, p); P.bul('hrDuvar').innerHTML = ''; P.bul('hrToplamSayi').textContent = '0/0';
    try { P.S.ileri(p, p + 1); harita(P, ad); P.kos(2600); } catch (e) { ok(false, ad + ': hata: ' + e.message); }
    ok(!P.bul('oyunEkrani').hidden && P.bul('baslik').textContent.startsWith((p + 1) + '.'), ad + ' kendiliğinden başlar ("' + P.bul('baslik').textContent + '")'); }
}
{ const depo = {}, a = sayfa('?hiz=2', depo); ilerle(a.G.save(), 30); a.G.persist(); const b = sayfa('?yaris=2', depo); ok(Object.keys(b.G.save().best).length === 30, 'hız 2 kaydı ?yaris=2\'de sürer'); b.S.levels(); harita(b, '?hiz=2 kaydı → ?yaris=2');
  const c = sayfa('', depo); c.S.levels(); harita(c, 'anahtar cihazda kalmışken sorgusuz açılış'); const d = sayfa('?yaris=0&hiz=0&kanca=0', depo); ok(!d.W.KuyuGorunum.kanca, 'anahtarlar kapanır'); d.S.levels(); harita(d, 'anahtarlar kapatıldıktan sonra'); }
// 2. öğretim: her dersten sonraki ekran
{ const P = sayfa('?yaris=2&ogretim=1', {}), K = P.W.KuyuKapisma, OG = P.W.KuyuOgretim, s = P.G.save(); let mac = null; const asil = K.Mac.prototype.adim; K.Mac.prototype.adim = function () { mac = this; return asil.apply(this, arguments); };
  P.kos(200); P.G.yarisDers();
  for (let n = 1; n <= OG.SAYI; n++) { const ad = n + '. ders'; mac = null; P.bul('kart').innerHTML = ''; P.kos(5000); ok(mac && mac.oy.s.def.ogretim === n, ad + ' açık (' + (mac && mac.oy.s.def.ogretim) + ')'); if (!mac) break;
    ok(!P.bul('oyunEkrani').hidden, ad + ': oyun ekranında');
    const q = mac.oy.s, d = q.def; q.rope = null; q.p.y = q.p.py = d.bitisY - 60; P.kos(4000);
    ok(/id="sonrakiBtn"/.test(P.bul('kart').innerHTML) && (s.yaris.ders | 0) === n, ad + ': bitti, ilerleme yazıldı (' + (s.yaris && s.yaris.ders) + ')'); if (!P.bul('sonrakiBtn')) break;
    if (n === 3) { P.bul('menuDonBtn').click(); P.kos(300); ok(P.gorunen().join() === 'ekAna', 'ders sonrası Ana menü (' + P.gorunen() + ')'); P.S.levels(); harita(P, 'öğretim yarıdayken harita'); P.G.yarisDers(); }
    else P.bul('sonrakiBtn').click(); }
  P.kos(300); ok(P.gorunen().join() === 'ekYarisma', '7. dersten sonra Yarışma sekmesi (' + P.gorunen() + ')'); P.S.levels(); harita(P, 'öğretim bittikten sonra harita'); }
// 3. yedek: harita bir gün yine çizilemezse boş duvar kalmaz
{ const P = sayfa('', {}), s = P.G.save(), asil = P.G.yildizHtml; P.kos(200); ilerle(s, 4); P.G.yildizHtml = () => { throw new Error('deneme'); };
  P.S.ileri(4, 5); P.kos(100); ok(!P.bul('oyunEkrani').hidden && P.bul('baslik').textContent.startsWith('5.'), 'çizim hatasında sıradaki bölüm yine başlar'); P.G.yildizHtml = asil; }
// 4. koşular arası (v0.99.200, Görev 100-A; v0.99.207, Görev 105): "Bölüm N ›" ağacı ~1,5 sn gösterip başlatır, dokununca hemen; düşüş ve bitiş anı dokununca kısalır, dokunulmazsa eskisi gibi
{ const P = sayfa('', {}), s = P.G.save(), D = P.W.KuyuDebug, dok = id => (P.bul(id)._d.pointerdown || []).forEach(f => f.call(P.bul(id), { pointerId: 1, pointerType: 'touch', clientX: 100, clientY: 300, preventDefault() {}, stopPropagation() {} }));
  P.kos(200); ilerle(s, 60); s.seen = new Proxy({}, { get: () => true }); s.finaller = s.seen; s.bolgeler = s.seen; s.notlar = s.notlar || {};
  { const d = P.W.document, asil = d.querySelector; d.querySelector = x => x === '#oyunEkrani .serit' ? { getBoundingClientRect: () => ({ top: 0, bottom: 80 }) } : asil.call(d, x); } // sahte sayfada üst panel yok
  P.S.ileri(20, 21); P.kos(600); ok(P.gorunen().join() === 'ekHarita', 'sıradaki bölüm: 0,6 sn\'de ağaç hâlâ ekranda (' + P.gorunen() + ')');
  P.kos(1200); ok(!P.bul('oyunEkrani').hidden && P.bul('baslik').textContent.startsWith('21.'), 'sıradaki bölüm 1,8 sn içinde açık');
  P.S.ileri(21, 22); P.kos(200); dok('ekHarita'); P.kos(60); ok(!P.bul('oyunEkrani').hidden && P.bul('baslik').textContent.startsWith('22.'), 'sıradaki bölüm: ağaca dokununca hemen açık');
  const bitir = (gir, hal) => { gir(); P.kos(400); const q = D.state().sim; q.status = hal; q.rope = q.hook = null; q.events.push(hal === 'won' ? { type: 'won', bitis: !q.goal } : { type: 'dead', why: 'düşüş' }); return q; };
  const bolum = () => P.G.startLevel(20), gunluk = () => { delete s.hak; P.G.startDaily(); }, kart = () => !P.bul('katman').hidden;
  let q = bitir(bolum, 'dead'); P.kos(200); dok('oyun'); P.kos(60); ok(D.state().sim === q, 'düşüş: ilk 0,25 sn dokunuş sayılmaz'); P.kos(80); dok('oyun'); P.kos(60); ok(D.state().sim !== q && D.state().sim.status === 'play', 'düşüş: dokununca hemen yeni deneme');
  q = bitir(bolum, 'dead'); P.kos(650); ok(D.state().sim === q, 'düşüş: dokunulmazsa 0,65 sn\'de henüz aynı koşu'); P.kos(200); ok(D.state().sim !== q, 'düşüş: dokunulmazsa 0,75 sn\'de yeni deneme');
  const y0 = JSON.stringify(s.best[20]); q = bitir(bolum, 'won'); P.kos(300); dok('oyun'); P.kos(60); ok(!kart(), 'bitiş: ilk 0,45 sn dokunuş sayılmaz'); P.kos(150); dok('oyun'); P.kos(60); ok(kart() && !!P.bul('sonrakiBtn'), 'bitiş: dokununca kart hemen'); ok(!!s.best[20].done && y0 !== undefined, 'bitiş: kayıt yazıldı');
  q = bitir(bolum, 'won'); P.kos(1000); ok(!kart(), 'bitiş: dokunulmazsa 1 sn\'de kart yok'); P.kos(250); ok(kart(), 'bitiş: dokunulmazsa 1,1 sn\'de kart');
  q = bitir(gunluk, 'dead'); P.kos(320); dok('oyun'); P.kos(60); ok(kart() && !!P.bul('yenidenBtn'), 'Günlük: dokununca kart hemen');
  for (const [ara, tez] of [[true, false], [false, true]]) { const ad = tez ? 'rövanş' : 'ilk maç'; P.G.startKapisma('otuz', null, null, { ara: ara }); D.kapFaz('kart'); P.kos(100); const f = () => D.kapisma().faz; dok('kapPerde'); ok(f() === 'kart', ad + ': çift dokunuş korumalı'); P.kos(250); dok('kapPerde'); ok(f() === (tez ? 'mac' : 'kart'), ad + ': kartta dokunuş ' + (tez ? 'başlatır' : 'sayılmaz') + ' (' + f() + ')'); } }
console.log(bad ? bad + ' hata / ' + say : 'Tamam: Hikâye haritası, ' + say + ' denetim'); process.exit(bad ? 1 : 0);
