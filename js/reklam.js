/* Hoook · ödüllü reklam katmanı (Görev 6a, v0.99.64; docs/magaza/reklam.md). Tarayıcıda window.KuyuReklam, Node'da require.
   Tek arayüz:
     hazirMi()            → bir reklam hemen gösterilebilir mi (taklit hep hazır)
     goster(bitti)        → bitti('odul' | 'vazgecti' | 'yuklenemedi') TAM BİR KEZ çağrılır
     saglayici()          → 'taklit' | 'admob'
     dinle(fn)            → fn('bekle' | 'basla' | 'bitti'): 'bekle' dokunuldu ama reklam henüz yüklenmedi (en çok 8 sn; ekran docs/magaza/ana-kol-istekleri.md §1)
     vazgec()             → 'bekle' sürerken isteği bırakır: 'vazgecti' döner, sonradan yüklenen reklam kendiliğinden açılmaz (true: bırakıldı)
   Sağlayıcılar:
     taklit · web ve AdMob'suz paket: bugünkü 5 sn'lik yer tutucu video (screens.js kaydeder; davranış v0.97'deki gibi).
     admob  · yerel paket (Capacitor + @capacitor-community/admob 9; window.Capacitor.Plugins.AdMob varsa).
   Ödül YALNIZ sağlayıcı 'odul' derse verilir (AdMob'da yalnız Rewarded olayı; tıklama, kapatma, gösterim ödül değildir).
   Günlük sınırlar, onay ("1/3 izlendi") ve videoların tek tek oynaması çağıran tarafta (ekonomi.js, screens.js); burada değişmez.
   Kimlikler: YALNIZ Google'ın yayımlanmış TEST kimlikleri. Gerçek kimlikler AdMob hesabı açılınca yalnız aşağıdaki KIMLIK'te
   değişir (tools/paket-hazirla.js uygulama kimliğini Android ve iOS dosyalarına buradan yazar). */
(function (root) {
  'use strict';

  // ---------- kimlikler (tek yer) ----------
  // test: true iken AdMob test modunda başlatılır ve test reklam birimleri kullanılır. Gerçek kimliğe geçerken test false yapılır;
  // tools/reklam-test.js test true iken bütün kimliklerin Google test yayıncısına (3940256099942544) ait olduğunu denetler.
  var KIMLIK = {
    test: true,
    android: { uygulama: 'ca-app-pub-3940256099942544~3347511713', odullu: 'ca-app-pub-3940256099942544/5224354917' },
    ios: { uygulama: 'ca-app-pub-3940256099942544~1458002511', odullu: 'ca-app-pub-3940256099942544/1712485313' },
  };
  // 13+ hedef (Törehan 01/12): çocuklara yönelik değil, AB rıza yaşı altı işareti yok; içerik tavanı PG (karar: docs/magaza/reklam.md §5)
  // kisisel (Törehan 24/12/2026): ilk sürümde herkese kişiselleştirilmemiş reklam. false iken her istek npa taşır ve iOS'ta izleme izni (ATT)
  // sorulmaz: kullanmadığımız izni istemeyiz. Rıza formu (UMP) yine gösterilir. true yapılırsa ikisi birlikte eski hâline döner.
  var AYAR = { yukleMs: 8000, icerik: 'ParentalGuidance', cocuk: false, rizaYasiAlti: false, kisisel: false };
  var OLAY = { // @capacitor-community/admob RewardAdPluginEvents
    yuklendi: 'onRewardedVideoAdLoaded', yuklenemedi: 'onRewardedVideoAdFailedToLoad', gosterildi: 'onRewardedVideoAdShowed',
    gosterilemedi: 'onRewardedVideoAdFailedToShow', kapandi: 'onRewardedVideoAdDismissed', odul: 'onRewardedVideoAdReward',
  };

  function birKez(fn) { var cagrildi = false; return function (s) { if (cagrildi) return; cagrildi = true; try { if (fn) fn(s); } catch (e) { if (root.console) root.console.error(e); } }; }
  function sozVer(x) { return x && typeof x.then === 'function' ? x : Promise.resolve(x); }

  // ---------- AdMob sağlayıcısı ----------
  // o: { AM (eklenti), platform 'android'|'ios', cevrimici() → bool, zaman (setTimeout), iptalZaman (clearTimeout), haber(tur) }
  function admobSaglayici(o) {
    var AM = o.AM, plat = o.platform === 'ios' ? 'ios' : 'android';
    var durum = 'bos'; // bos | yukleniyor | hazir | gosteriliyor
    var yuklemeSozu = null, baslatSozu = null, aktif = null, istek = null; // aktif: gösterilen reklamın { bitti }; istek: dokunuldu, reklam bekleniyor
    function birim() { return KIMLIK[plat].odullu; }

    function dinle(ad, fn) { try { var r = AM.addListener(ad, fn); if (r && r.catch) r.catch(function () {}); } catch (e) {} }
    dinle(OLAY.odul, function () { if (aktif) aktif.bitti('odul'); });
    dinle(OLAY.kapandi, function () { var a = aktif; reklamBitti(); if (a) a.bitti('vazgecti'); }); // ödülden sonra gelirse birKez yutar
    dinle(OLAY.gosterilemedi, function () { var a = aktif; reklamBitti(); if (a) a.bitti('yuklenemedi'); });

    function reklamBitti() { if (durum === 'gosteriliyor') { durum = 'bos'; aktif = null; o.haber('bitti'); yukle(); } }

    // Sıra: rıza (UMP) → iOS izleme izni (yalnız AYAR.kisisel) → SDK başlatma → ilk yükleme. Rıza durumu öğrenilemezse (ör. ilk açılış çevrimdışı) ya da
    // canRequestAds false ise SDK başlatılmaz, reklam istenmez; sonraki baslat() ya da goster() yeniden sorar. Dönüş: reklam istenebilir mi.
    function baslat() {
      if (baslatSozu) return baslatSozu;
      baslatSozu = riza(AM, plat).then(function (izinli) {
        if (!izinli) { baslatSozu = null; return false; }
        return Promise.resolve().then(function () {
          return AM.initialize({ initializeForTesting: KIMLIK.test, tagForChildDirectedTreatment: AYAR.cocuk, tagForUnderAgeOfConsent: AYAR.rizaYasiAlti, maxAdContentRating: AYAR.icerik });
        }).then(function () { yukle(); return true; }, function () { baslatSozu = null; return false; }); // içerik tavanı ayarlanamadıysa reklam istenmez
      });
      return baslatSozu;
    }
    // Arkada bir sonraki reklamı hazırlar. Çevrimdışıysa denemez (gösterirken yeniden dener).
    function yukle() {
      if (durum !== 'bos' || !o.cevrimici()) return yuklemeSozu;
      durum = 'yukleniyor';
      yuklemeSozu = sozVer(AM.prepareRewardVideoAd({ adId: birim(), isTesting: KIMLIK.test, npa: !AYAR.kisisel })).then(
        function () { if (durum === 'yukleniyor') durum = 'hazir'; return true; },
        function () { if (durum === 'yukleniyor') durum = 'bos'; return false; });
      return yuklemeSozu;
    }
    // Yükleme en çok AYAR.yukleMs bekler; süre dolarsa false (yükleme arkada sürer, bir sonraki dokunuşta hazır olabilir).
    function hazirBekle() {
      if (durum === 'hazir') return Promise.resolve(true);
      var s = yukle(); if (!s) return Promise.resolve(false);
      return new Promise(function (coz) {
        var t = o.zaman(function () { coz(false); }, AYAR.yukleMs);
        s.then(function (ok) { o.iptalZaman(t); coz(!!ok && durum === 'hazir'); });
      });
    }
    function goster(bitti) {
      bitti = birKez(bitti);
      if (durum === 'gosteriliyor' || istek) return bitti('yuklenemedi'); // aynı anda ikinci reklam yok
      if (!o.cevrimici()) return bitti('yuklenemedi');
      var b = istek = { bitti: bitti }; if (durum !== 'hazir') o.haber('bekle');
      baslat().then(function (izinli) { return izinli ? hazirBekle() : false; }).then(function (ok) {
        if (istek !== b) return; istek = null; // oyuncu beklerken vazgeçti
        if (!ok || durum !== 'hazir') return bitti('yuklenemedi');
        durum = 'gosteriliyor'; aktif = { bitti: bitti }; o.haber('basla');
        sozVer(AM.showRewardVideoAd()).then(function (oge) {
          // eklenti ödül kazanılınca çözülür; olay gelmeden çözülürse de ödül sayılır (ikisi birden birKez'e takılır)
          if (aktif && oge && (oge.amount != null || oge.type != null)) aktif.bitti('odul');
        }, function () { var a = aktif; reklamBitti(); if (a) a.bitti('yuklenemedi'); });
      });
    }
    function vazgec() { var b = istek; if (!b) return false; istek = null; b.bitti('vazgecti'); return true; }
    return { ad: 'admob', vazgec: vazgec, hazirMi: function () { return durum === 'hazir'; }, goster: goster, baslat: baslat, durum: function () { return durum; } };
  }

  // ---------- rıza (UMP) ve iOS izleme izni (ATT) ----------
  // Sıra: önce UMP (form hangi bölgede gösterilecek AdMob panelinde seçilir, karar: her yerde; kodda bölge ayrımı yok), sonra yalnız
  // AYAR.kisisel açıksa iOS'ta ATT sorusu (henüz sorulmadıysa).
  // Dönüş: true yalnız UMP "reklam istenebilir" (canRequestAds) derse. UMP yanıt vermez ya da form gösterilemezse false: o oturumda reklam
  // istenmez, bir sonraki denemede yeniden sorulur. ATT yalnız reklam istenebiliyorsa sorulur; reddedilse de reklam gelir.
  function riza(AM, plat) {
    if (!AM.requestConsentInfo) return Promise.resolve(false);
    return Promise.resolve().then(function () { return AM.requestConsentInfo({ tagForUnderAgeOfConsent: AYAR.rizaYasiAlti }); }).then(function (b) {
      if (b && b.status === 'REQUIRED' && b.isConsentFormAvailable && AM.showConsentForm) return AM.showConsentForm();
      return b;
    }).then(function (b) {
      if (!b || b.canRequestAds !== true) return false;
      if (!AYAR.kisisel || plat !== 'ios' || !AM.trackingAuthorizationStatus) return true;
      return sozVer(AM.trackingAuthorizationStatus()).then(function (t) {
        if (t && t.status === 'notDetermined' && AM.requestTrackingAuthorization) return AM.requestTrackingAuthorization();
      }).then(function () { return true; }, function () { return true; });
    }).catch(function () { return false; });
  }
  // Ayarlar'daki "Gizlilik seçenekleri" için (UMP ister; düğme yaklaşımı onay bekliyor, docs/magaza/reklam.md §4)
  function gizlilikSecenekleriGerekli(AM) {
    if (!AM || !AM.requestConsentInfo) return Promise.resolve(false);
    return sozVer(AM.requestConsentInfo({})).then(function (b) { return !!b && b.privacyOptionsRequirementStatus === 'REQUIRED'; }, function () { return false; });
  }

  // ---------- katman ----------
  // ortam: { Capacitor, navigator, setTimeout, clearTimeout } (testlerde sahte; tarayıcıda window)
  function olustur(ortam) {
    ortam = ortam || {};
    var cap = ortam.Capacitor, nav = ortam.navigator || {};
    var yerel = !!(cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform());
    var AM = yerel && cap.Plugins && cap.Plugins.AdMob ? cap.Plugins.AdMob : null;
    var dinleyiciler = [], taklit = null, admob = null;
    function haber(tur) { dinleyiciler.forEach(function (f) { try { f(tur); } catch (e) {} }); }
    if (AM) admob = admobSaglayici({
      AM: AM, platform: cap.getPlatform ? cap.getPlatform() : 'android', haber: haber,
      cevrimici: function () { return nav.onLine !== false; },
      zaman: ortam.setTimeout || setTimeout, iptalZaman: ortam.clearTimeout || clearTimeout,
    });
    function etkin() { return admob || taklit; }
    return {
      KIMLIK: KIMLIK, AYAR: AYAR, OLAY: OLAY,
      yerel: yerel,
      saglayici: function () { var s = etkin(); return s ? s.ad : null; },
      kaydet: function (s) { taklit = s; }, // screens.js: { ad: 'taklit', hazirMi, goster(bitti) }
      hazirMi: function () { var s = etkin(); return !!s && !!s.hazirMi(); },
      goster: function (bitti) {
        bitti = birKez(bitti);
        var s = etkin(); if (!s) return bitti('yuklenemedi');
        try { s.goster(bitti); } catch (e) { bitti('yuklenemedi'); }
      },
      vazgec: function () { return !!admob && admob.vazgec(); },
      baslat: function () { return admob ? admob.baslat() : Promise.resolve(false); }, // paket açılışında (js/paket.js): rıza + ilk yükleme
      dinle: function (fn) { dinleyiciler.push(fn); }, // 'bekle' | 'basla' | 'bitti': reklam ekrandayken oyun sesi susar (game.js)
      gizlilikSecenekleriGerekli: function () { return gizlilikSecenekleriGerekli(AM); },
      gizlilikSecenekleri: function () { return AM && AM.showPrivacyOptionsForm ? sozVer(AM.showPrivacyOptionsForm()) : Promise.resolve(); },
      _admob: admob,
    };
  }

  var api = { olustur: olustur, KIMLIK: KIMLIK, AYAR: AYAR, OLAY: OLAY };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root && root.document) root.KuyuReklam = olustur({ Capacitor: root.Capacitor, navigator: root.navigator, setTimeout: root.setTimeout.bind(root), clearTimeout: root.clearTimeout.bind(root) });
})(typeof window !== 'undefined' ? window : this);
