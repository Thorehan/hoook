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
  function Yazici(kat) { this.y = ''; this.n = 0; this.son = 0; this.git = 0; this.kat = kat || 4; }
  Yazici.prototype.ekle = function (tur) { var d = this.n - this.son; this.son = this.n; this.yaz(d * this.kat + tur); };
  Yazici.prototype.yaz = function (v) {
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
  function oku(m, i, kat) {
    kat = kat || 4;
    var v = 0, k = 1;
    for (var j = 0; j < 5; j++) {
      var c = TERS[m[i + j]]; if (c === undefined) return null;
      v += (c & 31) * k; k *= 32;
      if (c < 32) return { d: Math.floor(v / kat), tur: v % kat, i: i + j + 1 };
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

  // ---------- sıralama koşusu (Görev 106-B: Günlük, Haftalık) ----------
  // Aynı metin, olay = adım farkı × 8 + tür; ek tür 4 ve 5: fareyle basış (sağ, sol yarı; HASSAS), ardından dokunulan yerin Çıra'ya göre x ve y'si
  // (çeyrek birim). /skor iletisinde k: [biçim, motor, kural, adım, metin]. kural: 1 Kanca 2, 2 Hız 2 açık. Konum, saat, kimlik yok.
  // KOSU_MOTOR: motor ve kuyu dosyalarının kısa özeti (tools/kontrol.js denetler, "node tools/kontrol.js --motor" yazar). İstemcininki
  // sunucununkinden farklıysa (sayfa önbellekte eski, ya da Worker henüz dağıtılmadı) koşu oynatılmaz, "motor-farkli" sayılır.
  var KOSU_BICIM = 1, KOSU_MOTOR = 'ca69cf38', KOSU_UST = 12000, KOSU_ADIM_UST = 120 * 1800, HASSAS = 4, YER = 1024;
  function KosuYazici(kural) { this.Z = new Yazici(8); this.kural = kural | 0; }
  KosuYazici.prototype.adim = function () { this.Z.n++; };
  KosuYazici.prototype.dokun = function (f) { this.Z.dokun(f); };
  KosuYazici.prototype.karar = function () { this.Z.ekle(KARAR); };
  KosuYazici.prototype.birak = function () { this.Z.ekle(BIRAK); };
  // Dokunulan yeri yazıldığı inceliğe yuvarlar ve döndürür: oyun da nişanı bu yerden alır (iki taraf aynı sayıyı görsün)
  KosuYazici.prototype.hassas = function (p, x, y, f) {
    var a = yerle(x - p.x), b = yerle(y - p.y); this.Z.ekle(HASSAS + (f < 0.5 ? 1 : 0)); this.Z.yaz(a); this.Z.yaz(b);
    return { x: p.x + a / 4 - YER, y: p.y + b / 4 - YER };
  };
  function yerle(v) { return Math.max(0, Math.min(8 * YER, Math.round((v + YER) * 4))); }
  KosuYazici.prototype.paket = function () { return this.Z.y.length <= KOSU_UST ? [KOSU_BICIM, KOSU_MOTOR, this.kural, this.Z.n, this.Z.y] : [KOSU_BICIM, KOSU_MOTOR, this.kural, this.Z.n]; };
  // paketi denetler: { neden } ya da { kural, adim, metin }
  function kosuBak(k) {
    if (k == null) return { neden: 'eski' };
    if (!Array.isArray(k) || k[0] !== KOSU_BICIM || typeof k[1] !== 'string') return { neden: 'bozuk' };
    if (k.length === 4) return { neden: 'uzun' };
    if (!Number.isInteger(k[2]) || k[2] < 0 || k[2] > 3 || !Number.isInteger(k[3]) || k[3] < 1 || k[3] > KOSU_ADIM_UST || !gecerli(k[4]) || k[4].length > KOSU_UST) return { neden: 'bozuk' };
    if (k[1] !== KOSU_MOTOR) return { neden: 'motor' };
    return { kural: k[2], adim: k[3], metin: k[4] };
  }
  // def: GEN.tahtaKuyu(...) (Günlük'te bitisM ile). git(butce): en çok butce adım; bitince true. Bozuk metinde hata atar.
  function KosuOynatici(E, def, k) {
    def.kanca2 = !!(k.kural & 1); def.hiz2 = !!(k.kural & 2);
    this.E = E; this.s = E.createSim(def); this.k = k; this.n = 0; this.i = 0; this.sira = 0; this.bek = null;
  }
  KosuOynatici.prototype.olay = function (o) {
    var E = this.E, s = this.s, a;
    if (o.tur === BIRAK) { E.release(s); return; }
    if (s.status !== 'play') return;
    if (o.tur === KARAR) { if (!this.bek) return; a = this.bek.a.k2 ? E.k2Bekle(s, this.bek.a) : E.aim(s, this.bek.f); this.bek = null; if (!a) return; }
    else if (o.tur <= HASSAS + 1) {
      var f = o.tur === SOL || o.tur === HASSAS + 1 ? 0.25 : 0.75;
      a = o.tur >= HASSAS ? E.aim(s, f, s.p.x + o.x, s.p.y + o.y) : E.aim(s, f);
      if (a.bekle) { this.bek = { f: f, a: a.k2 ? a : {} }; return; }
      this.bek = null;
    } else throw new Error('bozuk kayıt');
    E.press(s, a.x, a.y, { rescue: !!a.rescue, keep: !!a.miss, f: a.f });
  };
  KosuOynatici.prototype.git = function (butce) {
    var m = this.k.metin, s = this.s, t = 0;
    for (;;) {
      while (this.i < m.length) {
        var o = oku(m, this.i, 8); if (!o) throw new Error('bozuk kayıt');
        if (this.sira + o.d > this.n) break;
        if (o.tur >= HASSAS) { var a = oku(m, o.i, 1), b = a && oku(m, a.i, 1); if (!b) throw new Error('bozuk kayıt'); o.x = a.d / 4 - YER; o.y = b.d / 4 - YER; o.i = b.i; }
        this.olay(o); this.sira += o.d; this.i = o.i;
      }
      if (this.n >= this.k.adim || s.status !== 'play') return true;
      if (t >= butce) return false;
      if (this.n % PENCERE_ADIM === 0) s.events = [];
      this.E.step(s); this.n++; t++;
    }
  };
  // Oynatılan koşunun tabloya yazılacak puanı ve metresi (js/game.js showEndlessResult ile aynı hesap). EKO: js/ekonomi.js
  KosuOynatici.prototype.sonuc = function (EKO) {
    var E = this.E, s = this.s, m = E.meters(s), B = s.def.bitisM || 0;
    return { bitti: s.status !== 'play', adim: this.n, metre: m, puan: B ? (s.status === 'won' ? EKO.gunBitisPuan(s.bitisT) : Math.min(m, B - 1)) : E.finalScore(s) };
  };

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

  var api = { KOSU_BICIM: KOSU_BICIM, KOSU_MOTOR: KOSU_MOTOR, KOSU_UST: KOSU_UST, KosuYazici: KosuYazici, KosuOynatici: KosuOynatici, kosuBak: kosuBak, SAG: SAG, SOL: SOL, KARAR: KARAR, BIRAK: BIRAK, PARCA_UST: PARCA_UST, IMZA_ADIM: IMZA_ADIM, Yazici: Yazici, oku: oku, gecerli: gecerli, kuyu: kuyu, Oynatici: Oynatici, ImzaIsi: ImzaIsi, imza: imza };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KuyuKayit = api;
})(typeof window !== 'undefined' ? window : this);
