/* Hoook · pencere ve bildirim sırası (v0.99.153, Görev 67). Tarayıcıda window.KuyuSira, testte module.exports.
   Aynı anda tek ödül penceresi: ötekiler sırada bekler, açık pencere kapanınca biri açılır. Bildirim yazısı pencere açıkken bekler,
   süresi pencereler bitince başlar. Yalnız GÖSTERME sırası: ödül vermez, kayda dokunmaz (bekleyen iş kaybolursa ödül hesapta durur).
   o: { acik() pencere var mı, menude() koşu dışında mı, dolu() koşuda ekranda etiket var mı (isteğe bağlı), goster(yazı, ms), gizle(), simdi(), bekle(f, ms), birak(t) } */
(function (kok) {
  'use strict';
  var GORULDU = 0.4; // süresinin bu kadarı görünen bildirim okunmuş sayılır; daha kısa kesilen baştan gösterilir
  function kur(o) {
    var P = [], B = [], son = null, yolda = 0, zam = null, otoAcan = false;
    // son: ekrandaki bildirim { m, ms, t, cevap }
    function gorunen() { return son && o.simdi() - son.t < son.ms ? son : null; }
    function yaz(m, ms, cevap, odul, duyuru) { son = { m: m, ms: ms, t: o.simdi(), cevap: cevap, odul: odul, duyuru: !!duyuru }; o.goster(m, ms); }
    function kesildi(g) { return o.simdi() - g.t < g.ms * GORULDU; }
    function kurZam(ms) { if (zam) o.birak(zam); zam = o.bekle(function () { zam = null; bak(); }, Math.max(0, ms)); }
    // bir sonraki işi yap: önce pencereler, hepsi bitince bildirimler
    function bak() {
      if (!o.menude()) return; // koşu sürerken bekler; menüye dönünce ekran değişimi yeniden baktırır
      for (var i = 0; i < P.length && !o.acik();) {
        if (!P[i].uygun()) { i++; continue; }
        var x = P.splice(i, 1)[0]; otoAcan = true; try { x.ac(); } finally { o.bekle(function () { otoAcan = false; }, 0); }
      }
      if (!B.length || o.acik()) return;
      var t = o.simdi(), g = gorunen();
      if (t < yolda) { kurZam(yolda - t); return; }
      if (g) { kurZam(g.t + g.ms + 260 - t); return; }
      var b = B.shift(); yaz(b.m, b.ms, false, b.odul); if (B.length) kurZam(b.ms + 260);
    }
    return {
      // ad: aynı pencere sıraya bir kez girer. uygun(): bu ekranda açılabilir mi (değilse sırada kalır)
      pencere: function (ad, ac, uygun) {
        for (var i = 0; i < P.length; i++) if (P[i].ad === ad) { P[i].ac = ac; return; }
        P.push({ ad: ad, ac: ac, uygun: uygun || function () { return true; } }); bak();
      },
      // cevap: oyuncunun az önceki dokunuşuna karşılık; hemen gösterilir. Ötekiler sırasını bekler; ödül yazısı (odul) duyurunun önünde
      bildirim: function (m, ms, cevap, odul) {
        var g = gorunen();
        // v0.99.196: koşuda üst üste gelen duyurudan kesileni kaybolmaz, menüye dönünce gösterilir; asılı etiket varken yeni duyuru da menüyü bekler
        if (cevap || !o.menude() && !(o.dolu && o.dolu())) { if (g && g.m !== m && (!g.cevap || g.duyuru) && kesildi(g)) B.unshift({ m: g.m, ms: g.ms, odul: g.odul }); yaz(m, ms, true, odul, !cevap); if (B.length) kurZam(ms + 260); return; }
        if (g && g.m === m || B.some(function (b) { return b.m === m; })) return;
        var i = B.length; if (odul) for (i = 0; i < B.length && B[i].odul;) i++;
        B.splice(i, 0, { m: m, ms: ms, odul: !!odul }); bak();
      },
      // birazdan bir pencere açılabilir: duyurular o kadar bekler (gösterilip hemen kesilmesin)
      yolda: function (ms) { yolda = Math.max(yolda, o.simdi() + ms + 120); },
      // pencere açıldı: ekrandaki duyuru çekilir, okunmadıysa sıranın başına döner. Dokunuşun cevabı aynı anda açılan pencerede kalır
      acildi: function () {
        var g = gorunen(); if (!g || !o.menude()) return;
        if (g.cevap && !otoAcan && o.simdi() - g.t < 300) return;
        if (kesildi(g) && (!g.cevap || otoAcan)) B.unshift({ m: g.m, ms: g.ms, odul: g.odul });
        son = null; o.gizle();
      },
      // ekranın o yerine başka bir şey gelecek (koşu başı, asılı etiket): duyuru çekilir, okunmadıysa sıraya döner; dokunuşun cevabı kalır
      cek: function () { var g = gorunen(); if (!g || g.cevap && !g.duyuru) return; if (kesildi(g)) B.unshift({ m: g.m, ms: g.ms, odul: g.odul }); son = null; o.gizle(); },
      degisti: function () { kurZam(0); }, // pencere kapandı ya da ekran değişti
      durum: function () { return { pencere: P.map(function (p) { return p.ad; }), bildirim: B.map(function (b) { return b.m; }) }; }
    };
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = { kur: kur }; else kok.KuyuSira = { kur: kur };
})(typeof window !== 'undefined' ? window : this);
