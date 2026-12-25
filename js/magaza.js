/* Hoook · sezon kartı: hak sorma ve satın alma (Görev 78, 84; İstişare 13, docs/istisare-13-pass-satin-alma.md §4, §15). DOM yok; ekranlar js/magaza-ekran.js.
   Yalnız ?abone=1: anahtar kapalıyken istek atılmaz, hiçbir şey yazılmaz, köprü kurulmaz.
   HAK · açılışta ve en sık 30 dakikada bir öne dönünce GET /abone/durum. Oturum yoksa sorulmaz: hak sormak için hesap açılmaz.
     404 (eski Worker), 503 (göç yok, mağaza yanıtsız), 429 ve ağ hatası sessiz geçilir; cihazdaki son hak durur.
     Hesap değişince ve silinince js/hesap.js sayfayı yeniler; hakKim açılışta başka oyuncunun hakkını siler.
   SATIN ALMA · mağazaya giden her çağrı tek köprüden geçer (kopruKur). Yerelde sahte mağaza (tools/sahte-magaza.js),
     mağaza paketinde js/magaza-kopru.js kurar; burası ve ekranlar hangisi olduğunu bilmez. Köprü:
       { magaza: 'google' | 'apple',
         fiyat()      → söz: mağazanın verdiği yerel fiyat yazısı ("₺…"); burada fiyat uydurulmaz, hesaplanmaz
         al()         → söz: { tur: 'tamam', belge, islem } | { tur: 'vazgecti' } | { tur: 'bekliyor' } | { tur: 'zaten' }; ret: mağaza hatası
         geriYukle()  → söz: [{ belge, islem }] (etkin abonelikler)
         bekleyen()   → söz: [{ belge, islem }] (mağazada bitirilmemiş alımlar; uygulama kapanmış ya da onay sonradan gelmiş olabilir)
         bitir(islem) → söz: işlem mağazada kapanır }
     Sıra: mağaza onayı → belge kuyruğa ('hoook.magazaBekle') → POST /abone/dogrula → hak yazılır → bitir → kuyruktan çıkar.
     Sunucuya ulaşılamazsa belge kuyrukta kalır, açılışta ve öne dönünce yeniden denenir. */
(function (root) {
  'use strict';
  var ARA = 30 * 60e3, KUYRUK = 'hoook.magazaBekle', TEKRAR = 60e3, FIYAT_SURE = 12e3;
  var YONET = { google: 'https://play.google.com/store/account/subscriptions?sku=season_pass&package=com.fundaymorninggames.hoook', apple: 'https://apps.apple.com/account/subscriptions/' };
  var SIRA = ['acik', 'bekliyor', 'sonra', 'cokCihaz', 'red', 'kapali']; // birden çok belge: en önemli sonuç gösterilir
  // o: { P (KuyuPass), O (KuyuOnline), yaz (yanıt, uid) → hak kayda işlendi mi, saat (), acik (anahtar), depo (localStorage), degisti (olay) }
  function olustur(o) {
    var P = o.P, O = o.O, saat = o.saat || Date.now, son = 0, suren = null;
    var K = null, fiyat = { hal: 'yok', yazi: null }, is = null, ileti = null, isleyen = null, deneme = 0, bellek = [];
    function haber(olay) { if (o.degisti) o.degisti(olay || null); }
    function kim() { var x = O.ic.oturumOku(); return x && x.uid && !x.bitti ? x.uid : null; }
    function gonder(yol, secenek, yeniden) { // Döner: { kod, veri, uid }; belge reddedilirse bir kez yenilenir
      return O.oturum().then(function (x) {
        var s = Object.assign({}, secenek, { headers: Object.assign({ Authorization: 'Bearer ' + x.belge }, secenek.headers) });
        return O.ic.getir(O.ic.adres(yol), s).then(function (y) {
          if (y.kod === 401 && !yeniden) { var e = O.ic.oturumOku(); if (e) { e.bitis = 0; O.ic.oturumYaz(e); } return gonder(yol, secenek, true); }
          return { kod: y.kod, veri: y.veri, uid: x.uid };
        });
      });
    }
    function hakYaz(y) { return y.kod === 200 && kim() === y.uid ? !!o.yaz(y.veri, y.uid) : false; } // yanıt beklenirken hesap değiştiyse yazılmaz
    // Döner: söz → hak yazıldı mı. zorla: oyuncu "Yeniden dene"ye bastı
    function sor(zorla) {
      if (!P.hakHal().sor && !(zorla === true && o.acik)) return Promise.resolve(false);
      if (suren) return suren;
      if (!O.acik() || !kim() || (zorla !== true && son && saat() - son < ARA)) return Promise.resolve(false);
      son = saat();
      return (suren = gonder('/abone/durum', { method: 'GET' }).then(hakYaz).catch(function () { return false; }).then(function (r) { suren = null; return r; }));
    }

    // ---------- kuyruk ----------
    function gecerli(x) { return !!x && typeof x === 'object' && typeof x.belge === 'string' && !!x.belge && (x.magaza === 'google' || x.magaza === 'apple'); }
    function kuyruk() { try { var a = JSON.parse(o.depo.getItem(KUYRUK) || '[]'); return Array.isArray(a) ? a.filter(gecerli) : []; } catch (e) { return bellek; } }
    function kuyrukYaz(a) { bellek = a; try { if (a.length) o.depo.setItem(KUYRUK, JSON.stringify(a)); else o.depo.removeItem(KUYRUK); } catch (e) { /* depo dolu: bu oturumda bellekte */ } }
    function kuyruga(L) { var a = kuyruk(); L.forEach(function (x) { if (gecerli(x) && !a.some(function (y) { return y.belge === x.belge || (x.islem != null && y.magaza === x.magaza && y.islem === x.islem); })) a.push({ magaza: x.magaza, belge: x.belge, islem: x.islem == null ? null : x.islem, hal: 'sonra' }); }); kuyrukYaz(a); }
    function dogrula(k) { // Döner: SIRA'dan biri
      return gonder('/abone/dogrula', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ magaza: k.magaza, belge: k.belge }) }).then(function (y) {
        if (y.kod === 200) return hakYaz(y) ? (P.hakHal().acik ? 'acik' : 'kapali') : 'sonra';
        return y.kod === 202 ? 'bekliyor' : y.kod === 409 ? 'cokCihaz' : y.kod === 400 || y.kod === 413 || y.kod === 422 ? 'red' : 'sonra';
      }, function () { return 'sonra'; });
    }
    // Kuyruktaki belgeleri sırayla doğrular. Döner: söz → en önemli sonuç ya da null
    function isle(zorla) {
      if (isleyen) return zorla ? isleyen.then(function () { return isle(true); }) : isleyen;
      var L = kuyruk(); if (!o.acik || !L.length || (!zorla && Math.abs(saat() - deneme) < TEKRAR)) return Promise.resolve(null);
      deneme = saat(); var S = [];
      return (isleyen = L.reduce(function (s, k) {
        return s.then(function () { return dogrula(k); }).then(function (r) {
          S.push(r); var kalir = r === 'sonra' || r === 'bekliyor';
          kuyrukYaz(kalir ? kuyruk().map(function (x) { return x.belge === k.belge ? Object.assign({}, x, { hal: r }) : x; }) : kuyruk().filter(function (x) { return x.belge !== k.belge; }));
          // reddedilen belge mağazada bitirilmez; 409'da ödenmiş alımı sunucu onaylamıştır
          if (!kalir && r !== 'red' && K && K.magaza === k.magaza) return Promise.resolve().then(function () { return K.bitir(k.islem); }).catch(function () { /* sonraki açılışta bekleyen() yeniden verir */ });
        });
      }, Promise.resolve()).then(function () {
        isleyen = null; var r = SIRA.filter(function (x) { return S.indexOf(x) >= 0; })[0] || null;
        ileti = r === 'red' || r === 'cokCihaz' ? r : null; return r;
      }));
    }

    // ---------- mağaza ----------
    function sureli(soz) { return new Promise(function (tamam, ret) { var t = setTimeout(function () { ret(new Error('süre')); }, o.fiyatSure || FIYAT_SURE); soz.then(function (v) { clearTimeout(t); tamam(v); }, function (e) { clearTimeout(t); ret(e); }); }); }
    function fiyatAl() {
      if (!K || fiyat.hal === 'aliniyor' || fiyat.hal === 'var') return Promise.resolve(fiyat.yazi);
      fiyat = { hal: 'aliniyor', yazi: null }; haber();
      return sureli(Promise.resolve().then(K.fiyat)).then(function (y) { y = typeof y === 'string' ? y.trim() : ''; fiyat = y ? { hal: 'var', yazi: y } : { hal: 'hata', yazi: null }; }, function () { fiyat = { hal: 'hata', yazi: null }; }).then(function () { haber(); return fiyat.yazi; });
    }
    function basla2(ad) { is = ad; ileti = null; haber(); }
    function bitti(r) { is = null; haber(r === 'acik' ? 'acik' : null); return r; }
    function etiketle(L) { return (Array.isArray(L) ? L : []).map(function (x) { return x && { magaza: K.magaza, belge: x.belge, islem: x.islem }; }); }
    function ara() { // mağazadaki etkin abonelikleri doğrulat
      return Promise.resolve().then(K.geriYukle).then(function (L) {
        L = etiketle(L).filter(gecerli); if (!L.length) { ileti = 'geriYok'; return null; }
        kuyruga(L); return isle(true).then(function (r) { if (r === 'kapali' && P.hakHal().durum !== 'iade' && P.hakHal().durum !== 'askida') ileti = 'geriYok'; return r; });
      }, function () { ileti = 'magaza'; return null; });
    }
    // Döner: söz → 'acik' | 'bekliyor' | 'sonra' | 'red' | 'cokCihaz' | 'kapali' | null (vazgeçti, mağaza hatası ya da başlamadı)
    function al() {
      var h = P.hakHal(); if (!o.acik || !K || is || fiyat.hal !== 'var' || h.acik || h.durum === 'askida' || kuyruk().length) return Promise.resolve(null); // açık, askıda ya da doğrulanmamış alım varken ikinci kez para alınmaz
      basla2('magaza');
      return Promise.resolve().then(K.al).then(function (y) {
        var t = y && y.tur;
        if (t === 'bekliyor') { ileti = 'bekliyor'; return 'bekliyor'; }
        if (t === 'zaten') { is = 'geri'; haber(); return ara(); }
        if (t !== 'tamam') { if (t !== 'vazgecti') ileti = 'magaza'; return null; }
        kuyruga(etiketle([y])); is = 'dogrula'; haber(); return isle(true);
      }, function () { ileti = 'magaza'; return null; }).then(bitti);
    }
    function geriYukle() { if (!o.acik || !K || is) return Promise.resolve(null); basla2('geri'); return ara().then(bitti); }
    function yeniden() { if (is) return Promise.resolve(null); basla2('dogrula'); return (kuyruk().length ? isle(true) : sor(true).then(function (v) { return v && P.hakHal().acik ? 'acik' : null; })).then(bitti); }
    // Açılışta ve öne dönünce: mağazada açık kalan alımlar kuyruğa, kuyruk sunucuya; sonra hak sorulur
    function denetle(acilis) {
      if (!o.acik || is) return sor();
      var b = K && K.bekleyen ? Promise.resolve().then(K.bekleyen).then(function (L) { kuyruga(etiketle(L)); }, function () { /* mağaza yanıtsız: sonra */ }) : null;
      if (!b && !kuyruk().length) return sor();
      return Promise.resolve(b).then(function () { return is ? null : isle(acilis); }).then(function (r) { if (r) haber(r === 'acik' ? 'acik' : null); return r === 'acik' ? true : sor(); });
    }
    function hal() {
      var L = kuyruk(), b = L.some(function (x) { return x.hal === 'bekliyor'; });
      return { magaza: K ? K.magaza : null, fiyat: fiyat.hal, fiyatYazi: fiyat.yazi, is: is, ileti: L.length ? (b ? 'bekliyor' : 'sonra') : ileti };
    }
    function kendi() { return !!K && P.hakHal().magaza === K.magaza; }
    return { sor: sor, basla: function () { P.hakKim(kim()); return denetle(true); }, on: function () { return denetle(false); },
      kopruKur: function (k) { if (o.acik && k && YONET[k.magaza]) K = k; return !!K; }, hal: hal, fiyatAl: fiyatAl, al: al, geriYukle: geriYukle, yeniden: yeniden, kendi: kendi,
      iletiSil: function () { if (!is) ileti = null; }, // pencere yeniden açılınca eski uyarı kalmasın
      yonet: function () { return kendi() ? YONET[K.magaza] : null; }, // abonelik bu cihazın mağazasındaysa yönetim adresi
      // Hesap silinince mağazadaki ücret sürer. Döner: null ya da { kendi }
      silUyari: function () { var h = P.hakHal(); return o.acik && h.yenilenir && (h.durum === 'aktif' || h.durum === 'ek' || h.durum === 'askida') ? { kendi: kendi() } : null; } };
  }
  var api = { olustur: olustur, ARA: ARA, TEKRAR: TEKRAR, KUYRUK: KUYRUK, YONET: YONET };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  if (!root.document || !root.KuyuPass || !root.KuyuOnline) return;
  var yer = root.location, ACIK = /[?&]abone=1(&|$)/.test(yer.search), depo = null; try { depo = root.localStorage; } catch (e) { /* gizli pencere */ }
  var M = root.KuyuMagaza = olustur({ P: root.KuyuPass, O: root.KuyuOnline, acik: ACIK, depo: depo, degisti: function (olay) { if (M.dinle) M.dinle(olay); }, yaz: function (y, uid) {
    if (!root.KuyuGame || !root.KuyuGame.passHak(y, uid)) return false;
    if (root.KuyuScreens && root.KuyuScreens.passTaze) root.KuyuScreens.passTaze();
    return true;
  } });
  M.ACIK = ACIK;
  // Sahte mağaza: yalnız bilgisayardaki yerel sayfada, ?abone=1&magaza=google|apple ile. Mağaza paketi de localhost'tan açılır, orada kurulmaz.
  var sahte = /[?&]magaza=(google|apple)(&|$)/.exec(yer.search);
  if (ACIK && sahte && /^(localhost|127\.0\.0\.1)$/.test(yer.hostname) && !(root.KuyuPaket && root.KuyuPaket.yerel)) { var s = root.document.createElement('script'); s.async = false; s.src = 'tools/sahte-magaza.js'; root.document.head.appendChild(s); }
  root.addEventListener('load', function () { M.basla(); });
  root.document.addEventListener('visibilitychange', function () { if (!root.document.hidden) M.on(); });
})(typeof window !== 'undefined' ? window : this);
