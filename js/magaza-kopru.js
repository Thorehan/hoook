/* Hoook · mağaza paketinde satın alma köprüsü (Görev 89; docs/magaza/satin-alma-eklentisi.md). js/magaza.js → kopruKur sözleşmesinin Capacitor tarafı.
   Yalnız pakette, @capgo/native-purchases eklentisi varken ve sezon kartı anahtarı açıkken kurulur; web'de hiçbir şey yapmaz.
   Belge: Android'de purchaseToken, iPhone'da StoreKit 2'nin imzalı metni (jwsRepresentation). Sunucu ikisini de mağazaya sorar.
   Eklenti alımı kendisi BİTİRMEZ (capacitor.config.json → autoFinishTransactions: false): önce sunucu doğrular, sonra bitir() çağrılır. */
(function (root) {
  'use strict';
  var URUN = { google: 'season_pass', apple: 'hoook_season_pass_monthly' }, PLAN = 'monthly'; // sunucu/src/abone.js → AYAR.urun ile aynı
  // e: eklenti (Capacitor.Plugins.NativePurchases) · magaza: 'google' | 'apple' · haber(): mağazadan kendiliğinden bir işlem geldi
  function olustur(e, magaza, haber) {
    var urun = URUN[magaza], sira = Promise.resolve();
    // Android'de her sorgu mağaza bağlantısını açıp kapatır: sorgular birbirini kesmesin diye sırayla gider. Satın alma penceresi sıraya girmez.
    function sor(ad, o) { var s = sira.then(function () { return e[ad](o); }); sira = s.then(function () {}, function () {}); return s; }
    function cevir(x) { var b = x && x.productIdentifier === urun ? (magaza === 'google' ? x.purchaseToken : x.jwsRepresentation) : null; return b && x.transactionId ? { belge: b, islem: x.transactionId } : null; }
    function liste(L) { return (Array.isArray(L) ? L : []).map(cevir).filter(Boolean); }
    function etkin() { return sor('getPurchases', { productType: 'subs', onlyCurrentEntitlements: true }).then(function (y) { return liste(y && y.purchases); }); }
    // Android hata kodu verir; iPhone'da kod yok, eklentinin sabit İngilizce iletisine bakılır (sürüm 9.0.1 kaynağından)
    function neden(h) {
      var k = String((h && h.code) || ''), m = String((h && h.message) || h || '');
      return k === 'USER_CANCELED' || m === 'User cancelled' ? 'vazgecti' : k === 'PURCHASE_PENDING' || m === 'Transaction pending' ? 'bekliyor' : k === 'ITEM_ALREADY_OWNED' ? 'zaten' : null;
    }
    if (haber && e.addListener) try { var d = e.addListener('transactionUpdated', function () { haber(); }); if (d && d.catch) d.catch(function () {}); } catch (x) { /* dinlenemezse açılışta bekleyen() yakalar */ }
    return {
      magaza: magaza,
      fiyat: function () { return sor('getProduct', { productIdentifier: urun, productType: 'subs' }).then(function (y) { return y && y.product && y.product.priceString; }); },
      al: function () {
        return Promise.resolve().then(function () { return e.purchaseProduct({ productIdentifier: urun, planIdentifier: PLAN, productType: 'subs', quantity: 1, autoAcknowledgePurchases: false }); }).then(function (y) {
          var x = cevir(y); if (!x) throw new Error('mağaza belgesi eksik'); return { tur: 'tamam', belge: x.belge, islem: x.islem };
        }, function (h) { var n = neden(h); if (!n) throw h; return { tur: n }; });
      },
      // Önce telefondaki etkin abonelikler; yoksa mağazayla eşitlenir (iPhone parola sorabilir, onun için yalnız gerekince)
      geriYukle: function () { return etkin().then(function (L) { return L.length ? L : sor('restorePurchases').then(etkin); }); },
      bekleyen: function () { return sor('getUnfinishedTransactions', {}).then(function (y) { return liste(y && y.transactions); }); },
      bitir: function (islem) { return sor('finishTransaction', { transactionId: String(islem) }); }
    };
  }
  var api = { olustur: olustur, URUN: URUN, PLAN: PLAN };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  var P = root.KuyuPaket, M = root.KuyuMagaza, cap = root.Capacitor, e = P && P.yerel && cap && cap.Plugins && cap.Plugins.NativePurchases, ad = P && { android: 'google', ios: 'apple' }[P.platform];
  if (!e || !M || !M.ACIK || !ad) return;
  M.kopruKur(olustur(e, ad, function () { M.on(); }));
})(typeof window !== 'undefined' ? window : this);
