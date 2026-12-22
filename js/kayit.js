/* Hoook · yarış koşusunun dokunuş kaydı ve yeniden oynatılması (v0.99.134, Görev 53; docs/yaris.md → Sunucuda oynatma).
   İstemci (window.KuyuKayit: js/kapisma.js Mac, js/game.js), oda sunucusu (sunucu/src/golge.js) ve testler AYNI dosyayı kullanır.
   Kayıt: canlı tırmanma maçında oyuncunun her girdisi kaçıncı motor adımında geldi (Taraf.adim çağrısı sayısı) ve hangisi:
     0 sağ basış · 1 sol basış · 2 bekleyen basışın kararı (Kanca 2) · 3 bırakış. Konum, saat ya da kimlik yazılmaz.
   Metin: her olay (adım farkı × 4 + tür), 5 bitlik parçalarla 1–4 harf (ALF). Bir koşu ≈ 250–500 harf; k iletisinde g: [baş, metin, adım, imza?].
   Aynı kuyuda aynı girdilerle motor birebir aynı koşuyu verir (sabit adım, rastgele sayı yok, yarış kuyusunda kendi sin/cos'u).
   Motoru kendisi yüklemez: Oynatici ve ImzaIsi'ne E (engine.js), K (kapisma.js), Y (yaris.js) dışarıdan verilir. DOM bilmez. */
(function (root) {
  'use strict';
  var ALF = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', TERS = {};
  for (var i0 = 0; i0 < 64; i0++) TERS[ALF[i0]] = i0;
  var SAG = 0, SOL = 1, KARAR = 2, BIRAK = 3;
  var PARCA_UST = 2400; // bir iletide en çok harf (oda iletisi 4096 baytı geçmesin); uzunu gönderilmez, maç kayıtsız sürer
  var PENCERE = 1500, PENCERE_ADIM = 30; // oynatırken halka ve paneller Çıra'nın ±PENCERE birim yakınına indirilir (menzil 300; hız için)

  // ---------- yazma (istemci) ----------
  function Yazici() { this.y = ''; this.n = 0; this.son = 0; this.git = 0; }
  Yazici.prototype.ekle = function (tur) {
    var v = (this.n - this.son) * 4 + tur; this.son = this.n;
    while (v >= 32) { this.y += ALF[32 + (v & 31)]; v = Math.floor(v / 32); }
    this.y += ALF[v];
  };
  Yazici.prototype.dokun = function (f) { this.ekle(f < 0.5 ? SOL : SAG); };
  // Sıradaki ileti alanı: gönderilmemiş parça (hepsi: baştan sona). Baştan gidende motor imzası da var. Gidince gitti() çağrılır.
  Yazici.prototype.paket = function (hepsi, imza) {
    var b = hepsi && this.y.length <= PARCA_UST ? 0 : this.git, m = this.y.slice(b);
    if (m.length > PARCA_UST) return undefined;
    return b === 0 ? [0, m, this.n, imza || ''] : [b, m, this.n];
  };
  Yazici.prototype.gitti = function () { this.git = this.y.length; };
  Yazici.prototype.bastan = function () { this.git = 0; }; // bağlantı koptu: yoldaki ileti kaybolmuş olabilir, sıradaki paket baştan

  // ---------- okuma ----------
  // metin[i]'den bir olay: { d: adım farkı, tur, i: sonraki yer } ya da null (yarım ya da bozuk)
  function oku(m, i) {
    var v = 0, k = 1;
    for (var j = 0; j < 5; j++) {
      var c = TERS[m[i + j]]; if (c === undefined) return null;
      v += (c & 31) * k; k *= 32;
      if (c < 32) return { d: Math.floor(v / 4), tur: v % 4, i: i + j + 1 };
    }
    return null;
  }
  function gecerli(m) { return typeof m === 'string' && /^[A-Za-z0-9_-]*$/.test(m); }

  // ---------- oynatma ----------
  // kuyu tanımı: oyundaki gibi (Kapisma.parkur), yarış denemesinin iki kuralı açıkça (sunucuda adres anahtarı yok)
  function kuyu(K, tohum, boy) { var d = K.parkur('tirman', tohum, null, null, null, boy); d.kanca2 = true; d.hiz2 = true; return d; }
  function Oynatici(E, K, def) {
    this.E = E; this.T = new K.Taraf('tirman', def); this.n = 0; this.bek = null; this.i = 0; this.sira = 0; // sira: son okunan olayın adımı
    this.H = this.T.s.rings; this.D = this.T.s.rects;
  }
  Oynatici.prototype.olay = function (tur) {
    var E = this.E, s = this.T.s, a;
    if (tur === BIRAK) { E.release(s); return; }
    if (s.status !== 'play') return;
    if (tur === KARAR) { if (!this.bek) return; a = E.k2Bekle(s, this.bek); this.bek = null; if (!a) return; }
    else { a = E.aim(s, tur === SOL ? 0.25 : 0.75); if (a.bekle) { this.bek = a; return; } this.bek = null; }
    E.press(s, a.x, a.y, { rescue: !!a.rescue, keep: !!a.miss, f: a.f });
  };
  Oynatici.prototype.pencere = function () {
    var s = this.T.s, y = s.p.y, P = PENCERE;
    s.rings = this.H.filter(function (r) { return Math.abs(r.y - y) < P; });
    s.rects = this.D.filter(function (r) { return r.y < y + P && r.y + r.h > y - P; });
    this.T.evi = 0; s.events = [];
  };
  // metnin ilk uc harfindeki olaylarla hedef adıma dek, en çok butce adım. Dönüş: atılan adım. Bozuk metinde hata atar.
  Oynatici.prototype.git = function (metin, uc, hedef, butce) {
    var k = 0;
    for (;;) {
      while (this.i < uc) {
        var o = oku(metin, this.i); if (!o || o.i > uc) throw new Error('bozuk kayıt');
        if (this.sira + o.d < this.n) throw new Error('geri kayıt');
        if (this.sira + o.d > this.n) break;
        this.olay(o.tur); this.sira += o.d; this.i = o.i;
      }
      if (this.n >= hedef || k >= butce) return k;
      if (this.n % PENCERE_ADIM === 0) this.pencere();
      this.T.adim(); this.n++; k++;
    }
  };
  // istemcinin özetiyle (Mac.ozet) aynı alanlar
  Oynatici.prototype.ozet = function (AG) { var T = this.T, d = AG.ozet(T.durum()); d.ds = T.donus | 0; d.sr = (T.s.h2Say && T.s.h2Say.seri) | 0; return d; };

  // ---------- motor imzası ----------
  // Motorun davranışının kısa özeti: sayıları (CFG, hız 2 ve süzülme değerleri) ve bütün halka türlerinden geçen sabit bir koşunun her
  // adımdaki konumu. İki tarafın imzası aynıysa aynı motor aynı sayılarla koşuyor demektir; farklıysa (eski sürüm, ?h2= ya da ?suzul=
  // denemesi, yuvarlaması farklı tarayıcı) sunucu oynatmayı atlar. İş dilimlenebilir: git(n) n adım koşar, bitince deger dolu.
  var IMZA_ADIM = 600, buf = new Float64Array(1), u32 = new Uint32Array(buf.buffer);
  function karSayi(h, v) { buf[0] = v == null ? -1e300 : +v; h = Math.imul(h ^ u32[0], 16777619) >>> 0; return Math.imul(h ^ u32[1], 16777619) >>> 0; }
  function karMetin(h, m) { for (var i = 0; i < m.length; i++) h = Math.imul(h ^ m.charCodeAt(i), 16777619) >>> 0; return h; }
  var IMZA_PARCA = ['sarkac', 'kor', 'yay', 'hiz', 'ahsap']; // her türden en kısa parça (ahsap: panelli)
  function ImzaIsi(E, K, Y) {
    var L = IMZA_PARCA.map(function (tur) {
      var A = Y.PARCALAR.filter(function (p) { return tur === 'ahsap' ? p.ahsap : p.halka.some(function (h) { return h[2] === tur; }); });
      return A.length ? A.reduce(function (a, b) { return b.h < a.h ? b : a; }).ad : null;
    }).filter(Boolean);
    var d = Y.kuyu(1, { parcalar: L }); d.kapisma = 'tirman'; d.kanca2 = true; d.hiz2 = true;
    this.P = new Oynatici(E, K, d); this.deger = null; this.basT = 0;
    var s = this.P.T.s; this.h = karMetin(2166136261, JSON.stringify([E.CFG, s.h2, s.suzulV, IMZA_ADIM]));
  }
  ImzaIsi.prototype.git = function (butce) {
    var P = this.P, s = P.T.s, E = P.E;
    for (var k = 0; k < butce && this.deger == null; k++) {
      if (s.status === 'play') { // sabit düzenle oynayan basit oyuncu: yukarıdaki hedefe basar, 16–46 adım tutup bırakır
        if (this.basT) { if (P.n >= this.basT) { P.olay(BIRAK); this.basT = 0; } }
        else if (P.bek) { if (E.k2Bekle(s, P.bek)) { P.olay(KARAR); this.basT = P.n + 24; } }
        else if (P.n % 8 === 0) {
          var a = E.aim(s, 0.25), b = E.aim(s, 0.75), ya = a.miss && !a.bekle ? Infinity : (a.bekle || a).y, yb = b.miss && !b.bekle ? Infinity : (b.bekle || b).y;
          P.olay(ya <= yb ? SOL : SAG); if (!P.bek) this.basT = P.n + 16 + (P.n * 7) % 31;
        }
      } else { this.basT = 0; P.bek = null; }
      if (P.n % PENCERE_ADIM === 0) P.pencere();
      P.T.adim(); P.n++;
      this.h = karSayi(karSayi(karSayi(this.h, s.p.x), s.p.y), s.rope ? s.rope.len : null);
      if (P.n >= IMZA_ADIM) { this.h = karSayi(karSayi(this.h, s.topY), P.T.donus); this.deger = this.h.toString(16); this.P = null; return true; }
    }
    return this.deger != null;
  };
  var IMZA = null, IS = null;
  // imza: bir kez hesaplanır. butce verilirse o kadar adım ilerler ve bitmediyse null döner (sunucu 3-2-1 sayımında dilim dilim)
  function imza(E, K, Y, butce) {
    if (IMZA != null) return IMZA;
    if (!IS) IS = new ImzaIsi(E, K, Y);
    if (IS.git(butce == null ? Infinity : butce)) { IMZA = IS.deger; IS = null; }
    return IMZA;
  }

  var api = { SAG: SAG, SOL: SOL, KARAR: KARAR, BIRAK: BIRAK, PARCA_UST: PARCA_UST, IMZA_ADIM: IMZA_ADIM, Yazici: Yazici, oku: oku, gecerli: gecerli, kuyu: kuyu, Oynatici: Oynatici, ImzaIsi: ImzaIsi, imza: imza };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KuyuKayit = api;
})(typeof window !== 'undefined' ? window : this);
