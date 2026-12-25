/* Hoook · mağaza paketinde Google ve Apple girişi (Görev 90; docs/magaza/giris-paket.md). Yalnız kimlik belgesini alır; bağlama, çakışma ve silme js/hesap.js'te.
   Yalnız pakette ve @capgo/capacitor-social-login eklentisi varken kurulur (window.KuyuGirisKopru); web'de hiçbir şey yapmaz, web girişi sayfa yönlendirmesiyle sürer.
   Eklentiye ilk çağrı oyuncu düğmeye basınca gider. Apple yalnız iPhone'da; Android'de yok.
   Belge kabul edilmeden önce: bu cihazın ürettiği tek kullanımlık değer (nonce) ve alıcı denetlenir. Eklenti belgeyi (e-posta içerebilir) cihazda sakladığı için giriş biter bitmez çıkış yaptırılır. */
(function (root) {
  'use strict';
  var PAKET = 'com.fundaymorninggames.hoook'; // iPhone'da Apple belgesinin alıcısı (Bundle ID)
  function Hata(tur) { var e = new Error(tur); e.tur = tur; return e; }
  function icerik(t) { try { var s = atob(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return JSON.parse(new TextDecoder().decode(u)); } catch (e) { return null; } }
  function ozet(s) { return crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)).then(function (h) { return Array.prototype.map.call(new Uint8Array(h), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }); }
  // e: Capacitor.Plugins.SocialLogin · platform: 'android' | 'ios' · ayar(): { google (web istemcisi), googleIos } herkese açık istemci kimlikleri
  function olustur(e, platform, ayar) {
    var ios = platform === 'ios', hazir = null;
    function google() { var a = ayar(); return !!a.google && (!ios || !!a.googleIos); }
    function kur() {
      var a = ayar(), s = {};
      if (google()) s.google = { webClientId: a.google, mode: 'online', skipAuthOnlyAuthorizationAfterSignIn: true }; // yalnız kimlik belgesi: ek izin penceresi yok
      if (ios) { if (s.google) { s.google.iOSClientId = a.googleIos; s.google.iOSServerClientId = a.google; } s.apple = { clientId: PAKET, useProperTokenExchange: true }; } // Apple'ın yetki kodu ayrı alanda gelsin
      return hazir || (hazir = Promise.resolve().then(function () { return e.initialize(s); }).catch(function (h) { hazir = null; throw h; }));
    }
    function cikis(s) { return Promise.resolve().then(function () { return e.logout({ provider: s, clearCachedUserInfo: true }); }).catch(function () { /* oturum yoksa ret döner */ }); }
    return {
      google: google, apple: function () { return ios; },
      // tek: hesap.js'in ürettiği rastgele değer. Döner: { belge, tek (Apple: Firebase'e ham değer gider), kod (Apple: tek kullanımlık) }; ret: 'vazgecti' | 'google' | 'kapali'
      giris: function (s, tek) {
        var ap = s === 'apple'; if (ap ? !ios : s !== 'google' || !google()) return Promise.reject(Hata('kapali'));
        return Promise.all([ap ? ozet(tek) : tek, kur()]).then(function (y) {
          var soru = y[0], o = ap ? { nonce: soru, scopes: [] } : ios ? { nonce: soru, scopes: ['openid'] } : { nonce: soru, style: 'standard' }; // Android'de kapsam verilemez (eklenti etkinlik değişikliği ister)
          return e.login({ provider: s, options: o }).then(function (r) { return cikis(s).then(function () { return [soru, r]; }); });
        }).then(function (y) {
          var r = (y[1] && y[1].result) || {}, i = r.idToken ? icerik(r.idToken) : null, a = ayar();
          if (!i || i.nonce !== y[0] || (ap ? [PAKET] : ios ? [a.google, a.googleIos] : [a.google]).indexOf(i.aud) < 0) throw Hata('google');
          return { belge: r.idToken, tek: ap ? tek : null, kod: (ap && r.authorizationCode) || null };
        }).catch(function (h) { throw h && h.tur ? h : Hata(h && h.code === 'USER_CANCELLED' ? 'vazgecti' : 'google'); });
      }
    };
  }
  var api = { olustur: olustur, PAKET: PAKET };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  var P = root.KuyuPaket, cap = root.Capacitor, e = P && P.yerel && cap && cap.Plugins && cap.Plugins.SocialLogin;
  if (e && root.KuyuOnline && root.KuyuOnline.ayar && (P.platform === 'android' || P.platform === 'ios')) root.KuyuGirisKopru = olustur(e, P.platform, root.KuyuOnline.ayar);
})(typeof window !== 'undefined' ? window : this);
