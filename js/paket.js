/* Hoook · mağaza paketi köprüsü (Görev 6a, v0.99.64; docs/magaza/paket.md). Tarayıcıda window.KuyuPaket.
   Web'de (GitHub Pages, yerel sunucu) HİÇBİR ŞEY yapmaz: yerel false, kok() bugünkü adresi verir.
   Yalnız Capacitor paketinde (window.Capacitor.isNativePlatform()):
   - paylaşılan bağlantılar (oda daveti, meydan okuma) herkese açık adrese gider (paket içi adres https://localhost olurdu),
   - Android geri tuşu web'deki geri sırasını izler; OYNA'da ikinci geri uygulamayı kapatır,
   - dış bağlantılar (gizlilik politikası) sistem tarayıcısında açılır,
   - navigator.share / titreşim / pano yoksa Capacitor eklentileriyle tamamlanır,
   - uygulama bağlantısıyla (?oda=, ?meydan=) açılınca oyun o sorguyla yeniden yüklenir,
   - reklam katmanı başlatılır (rıza + ilk reklamın yüklenmesi, js/reklam.js).
   Servis çalışanı pakette kaydedilmez (screens.js): dosyalar zaten paketin içinde. */
(function (W) {
  'use strict';
  var KOK = 'https://thorehan.github.io/hoook/'; // herkese açık adres (paylaşım ve dış bağlantılar)
  var cap = W.Capacitor, yerel = !!(cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform());
  var P = (yerel && cap.Plugins) || {};

  function kok() { return yerel ? KOK : location.origin + location.pathname; }
  var api = { yerel: yerel, platform: yerel && cap.getPlatform ? cap.getPlatform() : 'web', KOK: KOK, kok: kok };
  W.KuyuPaket = api;
  if (!yerel) return;

  function dinle(eklenti, ad, fn) { try { var r = eklenti && eklenti.addListener && eklenti.addListener(ad, fn); if (r && r.catch) r.catch(function () {}); } catch (e) {} }

  // ---------- paylaşma, titreşim, pano ----------
  if (!navigator.share && P.Share) navigator.share = function (d) { return Promise.resolve(P.Share.share({ title: d.title, text: d.text, url: d.url, dialogTitle: d.title })); };
  if (!navigator.vibrate && P.Haptics) navigator.vibrate = function (m) { // iOS WKWebView'de titreşim yok: kısa dokunuş hissi
    try { var uzun = Array.isArray(m) ? m.reduce(function (a, b) { return a + b; }, 0) : +m || 0; P.Haptics.impact({ style: uzun > 40 ? 'MEDIUM' : 'LIGHT' }); } catch (e) {}
    return true;
  };
  if (P.Clipboard) { // pakette pano hep eklentiden: WebView'in kendi panosu okumaya izin vermez (yedek kodu "Yapıştır")
    try { Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
      writeText: function (t) { return Promise.resolve(P.Clipboard.write({ string: String(t) })); },
      readText: function () { return Promise.resolve(P.Clipboard.read()).then(function (r) { return String((r && r.value) || ''); }); }
    } }); } catch (e) {}
  }

  // ---------- dış bağlantılar: sistem tarayıcısı ----------
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[href]');
    if (!a || (a.target !== '_blank' && !/^https?:/i.test(a.getAttribute('href')))) return;
    var url = new URL(a.getAttribute('href'), KOK).href; // privacy.html → herkese açık gizlilik sayfası
    e.preventDefault();
    if (P.Browser && P.Browser.open) P.Browser.open({ url: url }); else W.open(url, '_system');
  }, true);

  // ---------- Android geri tuşu ----------
  // Dinleyici kaydedilince WebView'in kendi geri davranışı kapanır; sıra screens.js → geriTusu ile web'dekiyle aynı.
  dinle(P.App, 'backButton', function () {
    var S = W.KuyuScreens;
    if (S && S.geriTusu) S.geriTusu(function () { if (P.App.exitApp) P.App.exitApp(); });
  });

  // ---------- uygulama bağlantıları (?oda=KOD, ?meydan=...) ----------
  // Herkese açık adres (https://thorehan.github.io/hoook/?oda=...) ya da yedek şema (hoook://?oda=...) gelirse sorgu alınır,
  // oyun o sorguyla yeniden yüklenir (açılış akışı web'dekiyle aynı: screens.js sorguyu okur, sonra adresi temizler).
  function baglantiAc(adres) {
    if (!adres) return;
    var u; try { u = new URL(adres); } catch (e) { return; }
    var q = u.searchParams, yeni = new URLSearchParams();
    ['oda', 'meydan'].forEach(function (k) { if (q.get(k)) yeni.set(k, q.get(k)); });
    var s = yeni.toString(); if (!s) return;
    try { if (sessionStorage.getItem('hoook.paket.baglanti') === adres) return; sessionStorage.setItem('hoook.paket.baglanti', adres); } catch (e) {}
    location.replace(location.pathname + '?' + s);
  }
  dinle(P.App, 'appUrlOpen', function (d) { baglantiAc(d && d.url); });
  if (P.App && P.App.getLaunchUrl) Promise.resolve(P.App.getLaunchUrl()).then(function (d) { baglantiAc(d && d.url); }, function () {});

  // ---------- reklam: rıza ve ilk yükleme (açılıştan kısa süre sonra; oyunun ilk karesini bekletmez) ----------
  W.addEventListener('load', function () { setTimeout(function () { if (W.KuyuReklam) W.KuyuReklam.baslat(); }, 1500); });
})(window);
