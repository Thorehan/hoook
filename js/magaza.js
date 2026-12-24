/* Hoook · sezon kartı hakkını sunucuya sorar (Görev 78; İstişare 13, docs/istisare-13-pass-satin-alma.md §4, §15). Yalnız ?abone=1:
   anahtar kapalıyken js/pass.js → hakHal().sor hep false, o yüzden burası istek atmaz ve hiçbir şey yazmaz.
   - Açılışta ve en sık 30 dakikada bir öne dönünce GET /abone/durum. Oturum yoksa sorulmaz: hak sormak için hesap açılmaz.
   - 404 (eski Worker), 503 (göç yok, mağaza yanıtsız), 429 ve ağ hatası sessiz geçilir; cihazdaki son hak durur.
   - Hesap değişince ve silinince js/hesap.js sayfayı yeniler; hakKim açılışta başka oyuncunun hakkını siler.
   Satın alma ve geri yükleme (POST /abone/dogrula) mağaza hesapları açılınca buraya yazılacak. */
(function (root) {
  'use strict';
  var ARA = 30 * 60e3;
  // o: { P (KuyuPass), O (KuyuOnline), yaz (yanıt, uid) → hak kayda işlendi mi, saat () }
  function olustur(o) {
    var P = o.P, O = o.O, saat = o.saat || Date.now, son = 0, suren = null;
    function kim() { var x = O.ic.oturumOku(); return x && x.uid && !x.bitti ? x.uid : null; }
    function iste(yeniden) {
      return O.oturum().then(function (x) {
        return O.ic.getir(O.ic.adres('/abone/durum'), { method: 'GET', headers: { Authorization: 'Bearer ' + x.belge } }).then(function (y) {
          if (y.kod === 401 && !yeniden) { var s = O.ic.oturumOku(); if (s) { s.bitis = 0; O.ic.oturumYaz(s); } return iste(true); } // belge reddedildi: bir kez yenilenir
          return y.kod === 200 && kim() === x.uid ? !!o.yaz(y.veri, x.uid) : false; // yanıt beklenirken hesap değiştiyse yazılmaz
        });
      });
    }
    // Döner: söz → hak yazıldı mı
    function sor() {
      if (!P.hakHal().sor) return Promise.resolve(false);
      if (suren) return suren;
      if (!O.acik() || !kim() || (son && saat() - son < ARA)) return Promise.resolve(false);
      son = saat();
      return (suren = iste(false).catch(function () { return false; }).then(function (r) { suren = null; return r; }));
    }
    return { sor: sor, basla: function () { P.hakKim(kim()); return sor(); } };
  }
  var api = { olustur: olustur, ARA: ARA };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  if (!root.document || !root.KuyuPass || !root.KuyuOnline) return;
  var M = root.KuyuMagaza = olustur({ P: root.KuyuPass, O: root.KuyuOnline, yaz: function (y, uid) {
    if (!root.KuyuGame || !root.KuyuGame.passHak(y, uid)) return false;
    if (root.KuyuScreens && root.KuyuScreens.passTaze) root.KuyuScreens.passTaze();
    return true;
  } });
  root.addEventListener('load', function () { M.basla(); });
  root.document.addEventListener('visibilitychange', function () { if (!root.document.hidden) M.sor(); });
})(typeof window !== 'undefined' ? window : this);
