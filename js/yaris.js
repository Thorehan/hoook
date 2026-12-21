// Hoook · tırmanma yarışı kuyusu (Görev 38, v0.99.110; docs/yaris.md). ?yaris=2 (Node'da YARIS=2) ile, Kanca 2 ve hız 2 birlikte.
// Kuyu js/yaris-parca.js'teki elle yazılmış parçalardan tohumla dizilir: aynı tohum = aynı kuyu (iki oyuncuya aynı).
// Kurallar (dizilim): aynı parça art arda gelmez; iki çatal arasında en az 2, iki hız parçası arasında en az 3 parça; bir parça en çok 4 kez; zorluk baştan sona hafif artar (sıradaki
// parçanın zoru hedef zordan en çok 1 uzak); kuyu HEDEF_BOY'a varınca biter. Rastgele sayılar yalnız bu dosyanın kendi üretecinden.
// Düşüş: def.dusus kadar düşen oyuncu ~1 sn sonra son tutunduğu halkaya döner (js/kapisma.js → Taraf.adim, Kapışma Yarış'ınki).
(function (root) {
  'use strict';
  var P = (root && root.KuyuYarisParca) || (typeof require === 'function' ? require('./yaris-parca.js') : null);
  var AYAR = {
    hedefBoy: 32500,  // kuyunun parça toplamı en az bu kadar (birim; ≈1620 m; ölçümle: tools/yaris-olcum.js, akis botu ≈50 sn; Fable 21/12 A)
    ilkU: 160,        // Çıra'nın başladığı yerden ilk halkaya (birim)
    catalAra: 2,      // iki çatal arasında en az bu kadar başka parça
    hizAra: 3,        // iki hız halkalı parça arasında en az bu kadar başka parça (hız halkası az)
    enCokAyni: 4,     // bir parça bir kuyuda en çok bu kadar
    bitisPay: 40,     // bitiş çizgisi son halkanın bu kadar altında: son halkaya tutunup ipi saran bitirir
    dusus: 520, donus: 1.0, enCok: 300 // Kapışma Yarış'la aynı: 26 m düşen 1 sn sonra son halkaya döner; tek başına koşuda tavan 300 sn
  };
  // ?boy=N (metre, 100–3000): telefonda kısa/uzun karşılaştırma; sekme boyunca kalır (sessionStorage 'hoook.yarisBoy'), ?boy=0 kaldırır
  AYAR.ozelBoy = null;
  if (typeof location !== 'undefined' && typeof sessionStorage !== 'undefined') try {
    var mb = /[?&]boy=(\d{1,4})(&|$)/.exec(location.search);
    if (mb) { if (+mb[1] === 0) sessionStorage.removeItem('hoook.yarisBoy'); else sessionStorage.setItem('hoook.yarisBoy', String(Math.max(100, Math.min(3000, +mb[1])))); }
    var ob = +sessionStorage.getItem('hoook.yarisBoy');
    if (ob) { AYAR.ozelBoy = ob; AYAR.hedefBoy = ob * 20; }
  } catch (e) {}
  // v0.99.111 (Görev 39): canlı maçın süre tavanı (sn; dolunca yüksekte olan kazanır). ?tavan=N (30–300) sekme boyunca, ?tavan=0 siler.
  // Yalnız tavanı ve uzunluğu aynı olan iki oyuncu eşleşir (sunucu kuyruk anahtarı). Tek başına koşuda tavan enCok (300 sn).
  AYAR.canliTavan = 90;
  if (typeof location !== 'undefined' && typeof sessionStorage !== 'undefined') try {
    var mt = /[?&]tavan=(\d{1,3})(&|$)/.exec(location.search);
    if (mt) { if (+mt[1] === 0) sessionStorage.removeItem('hoook.yarisTavan'); else sessionStorage.setItem('hoook.yarisTavan', String(Math.max(30, Math.min(300, +mt[1])))); }
    var ot = +sessionStorage.getItem('hoook.yarisTavan'); if (ot) AYAR.canliTavan = ot;
  } catch (e) {}
  // v0.99.113 (Görev 41): canlı maç ödülü, ateşböceği; yalnız deneme kaydına (save.yaris.odul), gerçek cüzdana yazılmaz. Ölçek bugünkü Kapışma'nın
  // maç ödülü (pass puanı 12/8/6, çıkan 0); Ranked 1,5 katı. Günlük sınır da oradaki kural: günün 1–5. maçı tam, 6–10. yarım, sonrası
  // beşte bir (kat: js/pass.js kapismaKat). Sıradan ve Ranked aynı günlük sayacı paylaşır.
  AYAR.odul = { siradan: { galip: 12, berabere: 8, yenik: 6, terk: 0 }, ranked: { galip: 18, berabere: 12, yenik: 9, terk: 0 } };
  // kayit: save.yaris; gun: 'YYYY-MM-DD'; sonuc: galip|berabere|yenik|terk; kat: n → çarpan. Dönüş: verilen ateşböceği
  function odulVer(kayit, gun, sonuc, ranked, kat) {
    var o = kayit.odul && kayit.odul.gun === gun ? kayit.odul : { gun: gun, mac: 0, bugun: 0, toplam: (kayit.odul && kayit.odul.toplam) | 0 };
    var t = AYAR.odul[ranked ? 'ranked' : 'siradan'][sonuc] || 0, n = 0;
    if (t > 0) { o.mac++; n = Math.round(t * kat(o.mac)); o.bugun += n; o.toplam += n; }
    kayit.odul = o; return n;
  }
  function rng(seed) { var x = (seed >>> 0) || 1; return function () { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; }; }
  function bul(ad) { for (var i = 0; i < P.PARCALAR.length; i++) if (P.PARCALAR[i].ad === ad) return P.PARCALAR[i]; return null; }
  // Bağlantı kuralı: hata metinleri (boşsa uyar)
  function baglantiHata(p) {
    var h = [], hl = p.halka || [], alt = null, ust = null;
    hl.forEach(function (r) { if (!alt || r[1] < alt[1]) alt = r; if (!ust || r[1] > ust[1]) ust = r; });
    if (!alt || alt[1] !== 0 || alt[0] < 110 || alt[0] > 250) h.push('giriş halkası u=0, x 110–250 olmalı');
    if (!ust || ust[1] < p.h - 220 || ust[1] > p.h - 160 || ust[0] < 110 || ust[0] > 250) h.push('çıkış halkası u ' + (p.h - 220) + '–' + (p.h - 160) + ', x 110–250 olmalı');
    hl.forEach(function (r) { if (r[0] < 40 || r[0] > 320 || r[1] < 0 || r[1] >= p.h) h.push('halka sınırda değil: ' + r.join(',')); });
    (p.ahsap || []).forEach(function (a) { if (a[0] < 16 || a[0] + a[2] > 344 || a[1] < 0 || a[1] + a[3] > p.h) h.push('panel parçanın dışında: ' + a.join(',')); });
    if (p.tur === 'catal' && !(p.catal && (p.catal.kolay === 'sol' || p.catal.kolay === 'sag'))) h.push('çatalın kolay yanı yok');
    return h;
  }
  // Dizilim: parça adları (tohumdan). o.hedefBoy ölçüm için değiştirilebilir.
  function dizilim(tohum, o) {
    o = o || {};
    var r = rng(((tohum >>> 0) ^ 0x5a17) >>> 0), L = P.PARCALAR, hedef = o.hedefBoy || AYAR.hedefBoy, out = [], boy = 0, sonCatal = -99, sonHiz = -99, kul = {};
    var zMin = 1, zMax = 3, tahmin = Math.round(hedef / 960); // zorluk eğrisi yaklaşık parça sayısına göre
    while (boy < hedef) {
      var i = out.length, z = zMin + (zMax - zMin) * Math.min(1, i / Math.max(1, tahmin - 1)), onceki = out.length ? out[out.length - 1] : null;
      var serbest = function (p) { return p.ad !== onceki && (kul[p.ad] || 0) < AYAR.enCokAyni && (p.tur !== 'catal' || i - sonCatal > AYAR.catalAra) && (p.tur !== 'hiz' || i - sonHiz > AYAR.hizAra); };
      var aday = L.filter(function (p) { return serbest(p) && Math.abs(p.zor - z) <= 1; });
      if (!aday.length) aday = L.filter(serbest);
      if (!aday.length) aday = L.filter(function (p) { return p.ad !== onceki && p.tur === 'akis'; });
      var p = aday[Math.floor(r() * aday.length) % aday.length];
      if (p.tur === 'catal') sonCatal = i; if (p.tur === 'hiz') sonHiz = i; kul[p.ad] = (kul[p.ad] || 0) + 1;
      out.push(p.ad); boy += p.h;
    }
    return out;
  }
  // Kuyu tanımı (motorun def biçimi; Kapışma parkuru gibi sonsuz kuyu: zeminden başlar, su yok, bitiş çizgisi bitisM)
  function kuyu(tohum, o) {
    o = o || {};
    var adlar = o.parcalar || dizilim(tohum, o), startY = 0, taban = startY - 20 - AYAR.ilkU;
    var def = { id: 'tirman', name: 'Tırmanma yarışı', endless: true, seed: tohum >>> 0, yaris: true,
      start: [180, startY - 20], rects: [[16, startY, 328, 60, 's']], rings: [], fireflies: [], gucler: null,
      grip: Infinity, kurtarmaYok: true, bosBirak: true, bosKilit: 0.4, water: 0, suTakip: null, waterSpeed: null,
      dusus: AYAR.dusus, parcalar: [] };
    var sonY = null;
    adlar.forEach(function (ad, k) {
      var p = bul(ad); if (!p) throw new Error('yarış parçası yok: ' + ad);
      var bant = { ad: ad, tur: p.tur, alt: taban, ust: taban - p.h, sira: k };
      if (p.catal) bant.catal = { kolay: p.catal.kolay, alt: taban - p.catal.alt, ust: taban - p.catal.ust };
      def.parcalar.push(bant);
      p.halka.forEach(function (h) {
        var g = [h[0], taban - h[1]]; if (h[2]) g.push(h[2]); if (h[3] != null) g.push(h[3]);
        def.rings.push(g); if (sonY == null || g[1] < sonY) sonY = g[1];
      });
      (p.ahsap || []).forEach(function (a) { def.rects.push([a[0], taban - a[1] - a[3], a[2], a[3], 'w']); });
      taban -= p.h;
    });
    if (sonY == null) return def; // parçasız kuyu: halkaları ve bitişi çağıran koyar (js/ogretim.js)
    def.bitisY = sonY + AYAR.bitisPay;
    def.bitisM = (def.start[1] - def.bitisY) / 20;
    def.H = def.start[1] - taban;
    return def;
  }
  // Bitiş çizgisinin yüksekliği (m), kuyu kurulmadan: yalnız dizilim ve son parçanın en üst halkası (kuyu().bitisM ile aynı; tools/tirman-ranked-test.js
  // 3000 tohumda karşılaştırır). Oda sunucusu (sunucu/src/oda-cekirdek.js) bitişi maçın tohumundan bununla denetler (v0.99.127, Görev 50).
  function cizgi(tohum, boy) {
    var L = dizilim(tohum >>> 0, boy ? { hedefBoy: boy * 20 } : null), son = bul(L[L.length - 1]), u = AYAR.ilkU - AYAR.bitisPay, ust = 0;
    for (var i = 0; i < L.length - 1; i++) u += bul(L[i]).h;
    son.halka.forEach(function (h) { if (h[1] > ust) ust = h[1]; });
    return (u + ust) / 20;
  }
  // Canlı maçta kuyunun tohumu odanın "basla" tohumundan bir kez üretilir (oyunda js/game.js kapKur → kapisma.js havuzTohum; aynı sayı, testte karşılaştırılır).
  function odaCizgi(odaTohum, boy) { return cizgi(Math.floor(rng(odaTohum)() * 4294967296), boy); }
  // Kuyu imzası: parçalar, dizilim kuralı ve üç tohumun dizilimi. İstemci ile sunucununki farklıysa (biri eski sürümde) canlı tırmanma kapalı görünür
  // (js/canli.js); yoksa sunucu dürüst oyuncunun bitişini reddederdi. ?boy= ve ?tavan= etkilemez.
  var IMZA = null;
  function imza() {
    if (IMZA) return IMZA;
    var h = 2166136261, y = JSON.stringify([P.PARCALAR, AYAR.ilkU, AYAR.bitisPay].concat([1, 20261221, 4000000007].map(function (t) { return dizilim(t, { hedefBoy: 32500 }); })));
    for (var i = 0; i < y.length; i++) { h ^= y.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return (IMZA = h.toString(16));
  }
  var api = { cizgi: cizgi, odaCizgi: odaCizgi, imza: imza, AYAR: AYAR, PARCALAR: P.PARCALAR, bul: bul, baglantiHata: baglantiHata, dizilim: dizilim, kuyu: kuyu, odulVer: odulVer, rng: rng };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KuyuYaris = api;
})(typeof window !== 'undefined' ? window : this);
