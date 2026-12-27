/* Hoook · mağaza paketi köprüsü (Görev 6a, v0.99.64; docs/magaza/paket.md). Tarayıcıda window.KuyuPaket.
   Web'de (GitHub Pages, yerel sunucu) HİÇBİR ŞEY yapmaz: yerel false, kok() bugünkü adresi verir.
   Yalnız Capacitor paketinde (window.Capacitor.isNativePlatform()):
   - paylaşılan bağlantılar (oda daveti, meydan okuma) herkese açık adrese gider (paket içi adres https://hoook.localhost),
   - Android geri tuşu web'deki geri sırasını izler; OYNA'da ikinci geri uygulamayı kapatır,
   - dış bağlantılar (gizlilik politikası) sistem tarayıcısında açılır,
   - navigator.share / titreşim / pano yoksa Capacitor eklentileriyle tamamlanır,
   - uygulama bağlantısıyla (?oda=, ?meydan=) açılınca oyun o sorguyla yeniden yüklenir,
   - reklam katmanı başlatılır (rıza + ilk reklamın yüklenmesi, js/reklam.js),
   - oyun kaydının ikinci kopyası uygulamanın kendi deposunda tutulur (@capacitor/preferences; localStorage silinirse geri gelir).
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

  // ---------- kaydın ikinci kopyası (docs/magaza/paket.md §5) ----------
  // İşletim sistemi yer azalınca WebView'in localStorage'ını bütünüyle silebilir. Asıl kayıt hep localStorage'dır; kopya yalnız asıl yoksa
  // ya da okunamıyorsa kullanılır. 'hoook.paket.kopya' işareti localStorage'dadır: işaret de yoksa depo silinmiştir (geri getir), işaret
  // durup kayıt yoksa oyuncu çıkış yapmış ya da silmiştir (kopya da silinir, geri gelmez). Oturum ve hesap bilgisi kopyalanmaz.
  (function kopyaKur() {
    var D = P.Preferences, ANA = 'kuyu.v2', AD = 'hoook.kopya', ISARET = 'hoook.paket.kopya', EK = ['kuyu.dil', 'kuyu.olcum.kapali'];
    var UST = 1000000, ARALIK = 20000, BEKLE = 1500; // UST: en büyük kayıt (karakter); BEKLE: açılışta kopya en çok bu kadar beklenir (ms)
    if (!D || !D.get || !D.set || !D.remove) return;
    function al(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
    function koy(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); return al(k) === (v == null ? null : v); } catch (e) { return false; } }
    function ozut(s) { var a = 2166136261, b = 5381; for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i); a = Math.imul(a ^ c, 16777619) >>> 0; b = (Math.imul(b, 33) ^ c) >>> 0; } return a.toString(36) + b.toString(36) + s.length.toString(36); }
    function coz(s) { try { var o = JSON.parse(s); return o && typeof o === 'object' && !Array.isArray(o) && o.best && typeof o.best === 'object' && !Array.isArray(o.best) ? o : null; } catch (e) { return null; } }
    function gecilen(o) { return Object.keys(o.best).filter(function (n) { return o.best[n] && o.best[n].done; }).length; }
    function yeniMi(o) { return gecilen(o) <= 3 && !(o.cuzdan && o.cuzdan.harcanan) && !(o.altin && o.altin.harcanan); } // js/hesap.js bosMu ile aynı ölçü
    function eklenti(ad, a) { return new Promise(function (coz2) { coz2(D[ad](a)); }); }

    var ham = al(ANA), isaret = al(ISARET), bas = Date.now();
    // var: işaretli kayıt · tanimsiz: kayıt var, kopyası hiç doğrulanmadı · yok: ikisi de yok (ilk açılış ya da silinmiş depo) · bozuk · silindi
    var durum = ham ? (coz(ham) ? (isaret ? 'var' : 'tanimsiz') : 'bozuk') : isaret ? 'silindi' : 'yok';
    var acik = durum === 'var', suruyor = false, sonAna = null, sonEk = null; // acik: kopya yazılabilir (iyi bir kopyanın üstüne boş kayıt yazılmasın)
    api.kopya = { durum: durum, geldi: false, yaz: yaz, UST: UST };

    function ekler() { var o = {}; EK.forEach(function (k) { var v = al(k); if (v != null) o[k] = v; }); return o; }
    function yaz() {
      if (!acik || suruyor) return;
      var s = al(ANA), e = JSON.stringify(ekler());
      if (s == null) { if (al(ISARET)) sil(); return; }
      if (s === sonAna && e === sonEk) return;
      var h = ozut(s + e);
      if (h === al(ISARET)) { sonAna = s; sonEk = e; return; }
      if (s.length > UST || !coz(s)) { sonAna = s; sonEk = e; return; } // çok büyük ya da bozuk: son sağlam kopya kalır
      suruyor = true;
      eklenti('set', { key: AD, value: JSON.stringify({ v: 1, h: h, e: e, s: s }) }).then(function () { suruyor = false; sonAna = s; sonEk = e; if (al(ANA) != null) koy(ISARET, h); else sil(); }, function () { suruyor = false; });
    }
    function sil() { // işaret ancak kopya gerçekten silinince kalkar; olmazsa sonraki açılışta yeniden denenir
      suruyor = true;
      eklenti('remove', { key: AD }).then(function () { suruyor = false; sonAna = sonEk = null; koy(ISARET, null); acik = true; }, function () { suruyor = false; });
    }
    function goster() { document.documentElement.style.visibility = ''; }
    function karar(y) {
      var k = null; try { k = y && y.value ? JSON.parse(y.value) : null; } catch (e) {}
      var o = k && k.v === 1 && typeof k.s === 'string' && typeof k.e === 'string' && ozut(k.s + k.e) === k.h ? coz(k.s) : null, simdiki = coz(al(ANA) || '');
      var gerek = !!o && (!simdiki || durum === 'bozuk' || (yeniMi(simdiki) && gecilen(o) > gecilen(simdiki)));
      if (!gerek) { acik = true; goster(); return; }
      if (Date.now() - bas > BEKLE) { goster(); return; } // geç geldi: oyun başladı, sayfa ortada yenilenmez. Kopyaya dokunulmaz, sonraki açılışta gelir
      var G = W.KuyuGame; if (G && G.kayitKilit) G.kayitKilit(true);
      if (!koy(ANA, k.s)) { if (G && G.kayitKilit) G.kayitKilit(false); goster(); return; }
      var ek = {}; try { ek = JSON.parse(k.e) || {}; } catch (e) {}
      EK.forEach(function (a) { if (typeof ek[a] === 'string') koy(a, ek[a]); });
      koy('kuyu.olay', null); // bu yarım açılış "yeni oyuncu" diye sayılmasın
      koy(ISARET, k.h); api.kopya.geldi = true;
      location.reload();
    }
    if (durum === 'silindi') sil();
    else if (durum !== 'var') {
      if (durum !== 'tanimsiz') { document.documentElement.style.visibility = 'hidden'; setTimeout(goster, BEKLE); } // yeni oyuncu ekranı görünüp kaybolmasın
      eklenti('get', { key: AD }).then(karar, goster); // okunamadıysa kopyaya bu oturumda dokunulmaz
    }
    setInterval(yaz, ARALIK);
    dinle(P.App, 'pause', yaz);
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') yaz(); });
  })();

  // ---------- dış bağlantılar: sistem tarayıcısı ----------
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[href]');
    if (!a || (a.target !== '_blank' && !/^https?:/i.test(a.getAttribute('href')))) return;
    var url = new URL(a.getAttribute('href'), KOK).href; // privacy.html, terms.html → herkese açık sayfalar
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
