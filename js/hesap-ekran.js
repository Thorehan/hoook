/* Hoook · kalıcı hesabın ekranları (Fable Görev 62 · 2c, v0.99.141; docs/kalici-giris.md §12). Mantık js/hesap.js'te.
   Yalnız ?giris=1 açıkken: pencere (#hesapKatman), Ayarlar'daki düğme ve giriş ekranındaki Google düğmesi burada kurulur; kapalıyken sayfaya hiçbir şey eklenmez.
   Eşitleme anları: açılış, sonuç kartı, menüde dakikada bir, arka plana geçerken, öne dönünce. Koşu sürerken pencere açılmaz, kayıt değişmez.
   Hesaptan kayıt inince ('indi') oyunun belleği eskir ve kayıt kilitlenir: sayfa her yolda yenileBak ile yenilenir. */
(function () {
  'use strict';
  var H = window.KuyuHesap, S = window.KuyuScreens, P = S && S.pencere; if (!H || !(H.ACIK || H.VERI) || !P) return;
  var $ = function (id) { return document.getElementById(id); }, D = window.KuyuDil;
  function tx(s, v) { return D ? D.T(s, v) : s; }
  function kacis(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var MESAJ = 'hoook.hesapMesaj', HATIR = 'hoook.hesapHatir', HATIR_BOLUM = 20;
  var hal = null, karar = null, sonra = false, mesgul = false, gizliT = 0, secili = null, telefonSil = false, geriF = null;
  var LOGO = '<svg class="hs-g" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';

  // Apple düğmesi yalnız iPhone paketinde çıkar (Görev 90). Pakette iki düğme de .hs-marka: beyaz, siyah yazı, aynı boy (Apple'ın ve Google'ın düğme kuralları; docs/magaza/ana-kol-istekleri.md §10). Pencerede tek 'ana' kalsın diye Apple 'ana' değil; takım onu üste koyar, tek başınaysa birincil sayar
  var ELMA = '<svg class="hs-g hs-elma" viewBox="0 0 24 24" aria-hidden="true"><path fill="#000" d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"/></svg>';
  // Google adı geçen metinlerin Apple hesabındaki karşılığı; gx metni bağlı (ya da o an denenen) hesaba göre seçer
  var APPLE = {
    'Google girişi tamamlanamadı. Yeniden dene.': 'Apple girişi tamamlanamadı. Yeniden dene.',
    'Hesap sunucusu Google bağlantını tanımadı. İlerlemen telefonda duruyor.': 'Hesap sunucusu Apple bağlantını tanımadı. İlerlemen telefonda duruyor.',
    'Google ile giriş henüz açık değil.': 'Apple ile giriş henüz açık değil.',
    'Oturumun kapandı. Google ile yeniden giriş yap.': 'Oturumun kapandı. Apple ile yeniden giriş yap.',
    'Başka bir Google hesabı seçtin. Hiçbir şey silinmedi.': 'Başka bir Apple hesabı seçtin. Hiçbir şey silinmedi.',
    'Google doğrulamasının süresi doldu. Silmek için yeniden doğrula.': 'Apple doğrulamasının süresi doldu. Silmek için yeniden doğrula.',
    'Google ile doğrula': 'Apple ile doğrula',
    'Google ile doğrula ve sil': 'Apple ile doğrula ve sil',
    'Google ile giriş yap': 'Apple ile giriş yap',
    'Google\'a bağlandı. İlerlemen hesabında saklanıyor.': 'Apple\'a bağlandı. İlerlemen hesabında saklanıyor.',
    'Google\'a bağlandı. Adını yaz ve başla.': 'Apple\'a bağlandı. Adını yaz ve başla.',
    'Oyun verilerin silindi, hesabın kapanmadı. Bitirmek için Google ile bir kez daha doğrula.': 'Oyun verilerin silindi, hesabın kapanmadı. Bitirmek için Apple ile bir kez daha doğrula.',
    'Google\'a bağlı · son kayıt {t}': 'Apple\'a bağlı · son kayıt {t}',
    'Google\'a bağlı': 'Apple\'a bağlı'
  };
  var denenen = null;
  function sag() { return denenen || H.hal().saglayici || 'google'; }
  function gs(s) { return (sag() === 'apple' && APPLE[s]) || s; }
  function gx(s, v) { return tx(gs(s), v); }

  // ---------- pencere ----------
  document.body.insertAdjacentHTML('beforeend', '<div class="katman-ust pano" id="hesapKatman" hidden role="dialog" aria-modal="true" aria-labelledby="hesapBaslik" aria-describedby="hesapMetin"><div class="kart"><h2 class="pano-tabela" id="hesapBaslik"></h2><p class="pano-bilgi" id="hesapMetin"></p><div class="hs-ic" id="hesapIc"></div></div></div>');
  // d: { bas, metin, ic (html), dugme: [{ ad, sinif, logo, is }], geri (geri tuşu ve Escape; null: kapanmaz) }
  function goster(ad, d) {
    hal = ad; geriF = d.geri === undefined ? kapat : d.geri;
    $('hesapBaslik').textContent = tx(d.bas); $('hesapMetin').textContent = (d.metin || '').replace(/(e-)(posta)/gi, '$1\u2060$2'); // "E-postanı" satır sonunda bölünmesin
    $('hesapMetin').hidden = !d.metin;
    $('hesapIc').innerHTML = (d.ic || '') + (d.dugme || []).map(function (b, i) { return (b.not ? '<p class="hs-not" id="hsNot' + i + '">' + kacis(tx(b.not)) + '</p>' : '') + '<button type="button" class="' + (b.sinif || 'genis pano-dugme krem') + '" data-i="' + i + '"' + (b.not ? ' aria-describedby="hsNot' + i + '"' : '') + '>' + (b.logo ? (b.logo === 'apple' ? ELMA : LOGO) : '') + kacis(tx(b.ad)) + '</button>'; }).join('');
    $('hesapIc').querySelectorAll('[data-i]').forEach(function (b) { b.addEventListener('click', function () { d.dugme[+b.dataset.i].is(); }); });
    P.ac('hesapKatman'); var ilk = $('hesapIc').querySelector('button'); if (ilk && ilk.matches('.hs-tehlike')) ilk = $('hesapIc').querySelector('.hs-tehlike ~ button') || ilk; /* son soruda odak "Vazgeç"te: Enter silmesin */ if (ilk) ilk.focus({ preventScroll: true });
  }
  function kapat() { hal = null; denenen = null; P.kapat('hesapKatman'); if (!yenileBak()) satir(); }
  function bekle(m) { goster('bekle', { bas: 'Bir saniye', metin: tx(m), ic: '<i class="hs-don" aria-hidden="true"></i>', geri: null }); }
  $('hesapKatman').addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (geriF) geriF(); } });
  var KAPAT = { ad: 'Kapat', sinif: 'metin-btn hs-kapat', is: function () { geriF && geriF(); } };

  // sayfa yenilenince gösterilecek kısa bildirim
  function yenile(m) { try { sessionStorage.setItem(MESAJ, m); } catch (e) {} location.reload(); }
  // Gelen kayıt yazıldı: hemen, arka plandaysa öne dönünce, hesap penceresi açıksa kapanınca, koşu sürüyorsa bitince yenilenir. bitti: koşu bitti, sonuç kartı ekranda
  var indiBekler = false;
  function indi() { indiBekler = true; yenileBak(); }
  function yenileBak(bitti) {
    if (!indiBekler || document.hidden || hal || (S.simdiki() === 'oyun' && !bitti)) return false;
    indiBekler = false; yenile('İlerlemen hesabından geldi.'); return true;
  }
  function mesajBak() { var m = null; try { m = sessionStorage.getItem(MESAJ); sessionStorage.removeItem(MESAJ); } catch (e) {} if (m) setTimeout(function () { S.toast(tx(m), 3600); }, 500); }
  function zaman(t) {
    var d = new Date(t), b = new Date(), yer = D && D.aktif() !== 'tr' ? 'en-US' : 'tr-TR';
    return d.toDateString() === b.toDateString() ? tx('bugün {s}', { s: d.toLocaleTimeString(yer, { hour: '2-digit', minute: '2-digit' }) }) : d.toLocaleDateString(yer, { day: 'numeric', month: 'long' });
  }
  function kayitYazi(o) { return tx('{b} bölüm · {y} yıldız', { b: o.bolum, y: o.yildiz }); }

  // ---------- işler ----------
  var HATALAR = { ag: 'Bağlantı kurulamadı. İnternetini denetleyip yeniden dene.', sunucu: 'Hesap sunucusu şu an yanıt vermiyor. Biraz sonra yeniden dene.', google: 'Google girişi tamamlanamadı. Yeniden dene.', kimlik: 'Hesap sunucusu Google bağlantını tanımadı. İlerlemen telefonda duruyor.', kapali: 'Google ile giriş henüz açık değil.', oturum: 'Oturumun kapandı. Google ile yeniden giriş yap.',
    depo: 'Telefonda yer kalmadı. Biraz yer açıp yeniden dene.', bozuk: 'Hesaptaki kayıt okunamadı. Telefondaki ilerlemen yerinde duruyor.', 'eski-tarayici': 'Bu tarayıcı hesaptaki kaydı açamıyor. Tarayıcıyı güncelle.', baska: 'Başka bir Google hesabı seçtin. Hiçbir şey silinmedi.', buyuk: 'Kayıt gönderilemedi. İlerlemen telefonda duruyor.', 'misafir-bitti': 'Misafir oturumun bitmiş. Eski çevrimiçi verilerin süresi dolunca kendiliğinden silinir.', sik: 'Çok sık denendi. Biraz sonra yeniden dene.', 'yedek-yok': 'Önceki kaydın süresi dolmuş.',
    yedek: 'Bu telefondaki kayıt yedeklenemedi, bu yüzden değiştirilmedi. Yeniden dene.', 'yedek-bozuk': 'Yedekteki kayıt bu telefonda açılamadı. Şimdiki kaydın değişmedi.', 'yedek-degisti': 'Yedek bu arada değişti. Şimdiki kaydın yerinde; Hesap penceresinden yeniden bak.' };
  function hata(e, tekrar) {
    if (e && e.tur === 'vazgecti') { kapat(); return; }
    var t = e && e.tur, yeniGiris = t === 'oturum' || t === 'google' || t === 'kimlik' || t === 'baska';
    if (t === 'eski-giris') return goster('eskiGiris', { bas: 'Olmadı', metin: gx('Google doğrulamasının süresi doldu. Silmek için yeniden doğrula.'), dugme: [{ ad: gs('Google ile doğrula'), sinif: 'ana buyuk genis', is: function () { googleAc('sil', { telefon: telefonSil }); } }, { ad: 'Vazgeç', sinif: 'metin-btn', is: silVazgec }], geri: silVazgec });
    var kod = e && /^[A-Z_]{4,60}$/.test(e.m || '') ? ' (' + e.m + ')' : ''; // Firebase'in kısa hata adı: gerçek denemede nedeni ekran görüntüsünden okunsun
    goster('hata', { bas: 'Olmadı', metin: gx(HATALAR[t] || HATALAR.ag) + kod, dugme: [tekrar && !yeniGiris && ['bozuk', 'kapali', 'yedek-yok', 'yedek-bozuk', 'yedek-degisti', 'misafir-bitti'].indexOf(t) < 0 ? { ad: 'Yeniden dene', sinif: 'ana buyuk genis', is: tekrar } : null, KAPAT].filter(Boolean), geri: function () { H.vazgec(); kapat(); } });
  }
  function calistir(m, f, tamam) { bekle(m); var is = function () { bekle(m); f().then(tamam || sonuc, function (e) { hata(e, is); }); }; is(); }
  function sonuc(r) {
    var t = r && r.tur; denenen = null;
    if (t === 'cakisma') { karar = r; kararSor(); return; }
    if (t === 'indi') { hal = null; return indi(); }
    if (t === 'silOnay') return silOnaySor(r);
    if (t === 'misafirYarim') return goster('misafirYarim', { bas: 'Silme yarım kaldı', metin: tx('Çevrimiçi verilerin silindi, misafir kimliğin henüz kapanmadı.'), dugme: [{ ad: 'Yeniden dene', sinif: 'ana buyuk genis', is: function () { calistir('Siliniyor…', H.misafirSil); } }, KAPAT] });
    if (t === 'cikti') return yenile(r.kaldi ? 'Çıkış yapıldı. İlerlemen bu telefonda.' : 'Çıkış yapıldı. İlerlemen hesabında duruyor.');
    if (t === 'silindi' && r.appleKaldi) return goster('silindi', { bas: 'Verilerin silindi', metin: tx('Apple hesabındaki Hoook bağlantısı kendiliğinden kaldırılamadı. iPhone\'da Ayarlar → adın → Apple ile Giriş Yap bölümünden kaldırabilirsin.'), dugme: [{ ad: 'Tamam', sinif: 'ana buyuk genis', is: bitir }], geri: bitir });
    if (t === 'silindi') return yenile(r.kimlik === false ? 'Verilerin silindi. Boş misafir kimliğin Google\'ın giriş hizmetinde kaldı.' : 'Verilerin silindi.');
    if (t === 'eski-surum' && H.hal().yerel) return goster('surum', { bas: 'Oyunu güncelle', metin: tx('Hesabındaki kayıt oyunun daha yeni sürümünden. Oyunu mağazadan güncelleyince açılır.'), dugme: [KAPAT] });
    if (t === 'eski-surum') return goster('surum', { bas: 'Oyunu yenile', metin: tx('Hesabındaki kayıt oyunun daha yeni sürümünden. Sayfayı yenileyince açılır.'), dugme: [{ ad: 'Yenile', sinif: 'ana buyuk genis', is: function () { location.reload(); } }, KAPAT] });
    if (t === 'silYarim') return yonet();
    if (t === 'bitti') return yonet();
    if (t === 'veri-yok') { kapat(); S.toast(tx('Sunucuda silinecek verin yok.')); return; }
    karar = null;
    if (t === 'bagli') { if (r.yenile) return yenile(gs('Google\'a bağlandı. İlerlemen hesabında saklanıyor.')); kapat(); S.toast(gx(window.KuyuGame.save().profile ? 'Google\'a bağlandı. İlerlemen hesabında saklanıyor.' : 'Google\'a bağlandı. Adını yaz ve başla.'), 3600); return; }
    kapat();
  }
  function bitir() { yenile('Verilerin silindi.'); }
  // Web'de sayfa Google'a gider; pakette telefonun giriş penceresi açılır, sonuç buraya döner (Görev 90)
  function googleAc(amac, ek, s) {
    denenen = s || sag(); if (H.hal().yerel) { var kim = denenen; return calistir(amac === 'sil' ? 'Hesabına bakılıyor…' : 'Hesabın açılıyor…', function () { return H.yerelGit(kim, amac, ek); }); }
    try { H.googleGit(amac, ek); } catch (e) { hata(e); }
  }

  // ---------- çakışma: iki kart ----------
  function kararSor() {
    var r = karar, L = [{ k: 'hesap', ad: 'Hesabındaki', o: r.hesap }, { k: 'telefon', ad: 'Bu telefondaki', o: r.telefon }]; if (r.telefon.bolum > r.hesap.bolum) L.reverse(); secili = L[0].k;
    goster('karar', { bas: 'Hangi oyunla devam?', metin: tx('İki farklı kayıt var. Seçmediğin 30 gün tek yedeğin olur; Ayarlar\'dan dönebilirsin.'),
      ic: '<div class="hs-kartlar" role="radiogroup" aria-labelledby="hesapBaslik">' + L.map(function (x) { return '<button type="button" class="hs-kart" role="radio" aria-checked="' + (x.k === secili) + '" data-k="' + x.k + '"><small>' + kacis(tx(x.ad)) + '</small><b>' + kacis(kayitYazi(x.o)) + '</b><span>' + kacis(tx('Son oyun: {t}', { t: zaman(x.o.oyun) })) + '</span></button>'; }).join('') + '</div>',
      dugme: [{ ad: 'Bununla devam et', sinif: 'ana buyuk genis', is: function () { var k = secili; calistir('Kayıt hazırlanıyor…', function () { return H.sec(k); }); } }, { ad: 'Şimdi değil', sinif: 'metin-btn', is: kararSonra }], geri: kararSonra });
    $('hesapIc').querySelectorAll('.hs-kart').forEach(function (b) { b.addEventListener('click', function () { secili = b.dataset.k; $('hesapIc').querySelectorAll('.hs-kart').forEach(function (x) { x.setAttribute('aria-checked', x === b ? 'true' : 'false'); }); }); });
  }
  function kararSonra() { H.vazgec(); sonra = H.hal().hal === 'bagli'; karar = null; kapat(); if (sonra) S.toast(tx('Sen seçene kadar yeni bölümlerin yalnız bu telefonda durur.'), 3600); }

  // ---------- hesap penceresi ----------
  function yonet() {
    var d = H.hal();
    if (d.hal === 'misafir' && !d.google && !d.apple) return kapat(); // bağlanamıyorsa "İlerlemeni sakla" sözü verilmez (v0.99.145)
    if (d.hal === 'misafir') return goster('misafir', { bas: 'İlerlemeni sakla', metin: tx(d.yerel ? 'Hesabına bağla: telefon değiştirsen de oyunu silsen de kaldığın yerden sürer. Adını ve e-postanı oyunda göstermeyiz, reklam için kullanmayız.' : 'Google hesabına bağla: telefon değiştirsen de oyunu silsen de kaldığın yerden sürer. E-postanı ve adını istemeyiz.'),
      dugme: [d.apple ? { ad: 'Apple ile devam et', sinif: 'buyuk genis hs-google hs-marka', logo: 'apple', is: function () { googleAc('bagla', null, 'apple'); } } : null, d.google ? { ad: d.yerel ? 'Google ile devam et' : 'Google ile bağla', sinif: 'ana buyuk genis hs-google' + (d.yerel ? ' hs-marka' : ''), logo: true, is: function () { googleAc('bagla', null, 'google'); } } : null, { ad: 'Sonra', sinif: 'metin-btn', is: kapat }].filter(Boolean) });
    if (d.hal === 'silYarim') return goster('silYarim', { bas: 'Silme yarım kaldı', metin: gx('Oyun verilerin silindi, hesabın kapanmadı. Bitirmek için Google ile bir kez daha doğrula.'), dugme: [{ ad: 'Silmeyi bitir', sinif: 'ana buyuk genis', is: function () { googleAc('sil', { telefon: d.silTelefon }); } }, KAPAT] });
    if (d.hal === 'bitti') return goster('bitti', { bas: 'Oturumun kapandı', metin: tx('İlerlemen bu telefonda duruyor. Hesabında saklanması için yeniden giriş yap.'),
      dugme: [{ ad: gs('Google ile giriş yap'), sinif: 'ana buyuk genis hs-google' + (d.yerel ? ' hs-marka' : ''), logo: sag(), is: function () { googleAc('bagla'); } }, { ad: 'Misafir olarak sürdür', is: function () { calistir('Çıkış yapılıyor…', H.cik); } }, KAPAT] });
    var y = d.yedek;
    goster('bagli', { bas: 'Hesabın', metin: (d.son ? gx('Google\'a bağlı · son kayıt {t}', { t: zaman(d.son) }) : gx('Google\'a bağlı')) + (d.bekliyor ? '. ' + tx('Yeni ilerlemen birazdan kaydedilecek.') : ''),
      dugme: [sonra ? { ad: 'Kayıtları karşılaştır', sinif: 'ana buyuk genis', is: function () { sonra = false; calistir('Kayıtlar karşılaştırılıyor…', function () { return H.esitle('donus'); }); } } : null,
        y ? { ad: 'Önceki kayda dön', is: geriSor } : null,
        { ad: 'Çıkış yap', not: 'Çıkınca bu telefon sıfırdan başlayan misafir olur. İlerlemen hesabında durur.', is: function () { calistir('Son ilerlemen kaydediliyor…', H.cik); } },
        { ad: 'Hesabı sil', sinif: 'metin-btn hs-sil', is: silSor }, KAPAT].filter(Boolean) });
  }
  function geriSor() {
    var y = H.hal().yedek; if (!y) return yonet();
    goster('geri', { bas: 'Önceki kayda dön', metin: tx('Yedekteki: {k}, {t}. Şimdiki kaydın onun yerine yedeğe geçer.', { k: kayitYazi(y.ozet), t: zaman(y.zaman) }), dugme: [{ ad: 'Geri dön', sinif: 'ana buyuk genis', is: function () { calistir('Kayıt hazırlanıyor…', H.geri); } }, { ad: 'Vazgeç', sinif: 'metin-btn', is: yonet }], geri: yonet });
  }
  // Abonelik sürerken hesap silinirse mağaza ücret almaya devam eder: önce bu söylenir (v0.99.183, yalnız ?abone=1; İstişare 13 E6)
  function aboneSor(sil, geri) {
    var M = window.KuyuMagaza, u = M && M.ACIK ? M.silUyari() : null; if (!u) return false;
    goster('silAbone', { bas: 'Aboneliğin sürüyor', metin: tx('Hesabını silmek aboneliğini iptal etmez. Ücret alınmaya devam eder; önce mağazadan iptal et.') + (u.kendi ? '' : ' ' + tx('Aboneliğini, satın aldığın cihazdan iptal edebilirsin.')),
      dugme: [u.kendi ? { ad: 'Aboneliği yönet', sinif: 'ana buyuk genis', is: function () { window.KuyuMagazaEkran.yonet(); } } : null, { ad: 'Yine de sil', sinif: 'genis pano-dugme krem hs-tehlike', is: function () { sil(true); } }, { ad: 'Vazgeç', sinif: u.kendi ? 'metin-btn' : 'ana buyuk genis', is: geri }].filter(Boolean), geri: geri });
    return true;
  }
  function silSor(bildi) {
    if (bildi !== true && aboneSor(silSor, yonet)) return;
    telefonSil = false;
    goster('sil', { bas: 'Hesabı sil', metin: tx('Hesabındaki oyun kaydı, sıralama puanların, rank\'in ve yarış ödüllerin kalıcı olarak silinir. Geri alınamaz.'),
      ic: '<div class="hs-satir"><span id="hsTel">' + kacis(tx('Bu telefondaki ilerlemeyi de sil')) + '</span><button type="button" class="anahtar" id="hsTelefon" role="switch" aria-checked="false" aria-labelledby="hsTel"><i></i></button></div>',
      dugme: [{ ad: gs('Google ile doğrula ve sil'), sinif: 'genis pano-dugme krem hs-tehlike', is: function () { googleAc('sil', { telefon: telefonSil }); } }, { ad: 'Vazgeç', sinif: 'ana buyuk genis', is: yonet }], geri: yonet });
    $('hsTelefon').addEventListener('click', function () { telefonSil = !telefonSil; $('hsTelefon').setAttribute('aria-checked', telefonSil ? 'true' : 'false'); });
  }
  function silOnaySor(r) { // Google'dan dönüldü: bu düğmeye basılana kadar hiçbir şey silinmez
    telefonSil = r.telefon; var son = tx(telefonSil ? 'Bu telefondaki ilerlemen de silinecek.' : 'Bu telefondaki ilerlemen kalacak.');
    goster('silOnay', { bas: 'Son onay', metin: (r.ozet ? tx('Hesabındaki kayıt ({k}), sıralama puanların, rank\'in ve yarış ödüllerin kalıcı olarak silinecek. Geri alınamaz.', { k: kayitYazi(r.ozet) }) : tx('Hesabındaki oyun kaydı, sıralama puanların, rank\'in ve yarış ödüllerin kalıcı olarak silinir. Geri alınamaz.')) + ' ' + son,
      dugme: [{ ad: 'Kalıcı olarak sil', sinif: 'genis pano-dugme krem hs-tehlike', is: function () { calistir('Siliniyor…', H.silOnay); } }, { ad: 'Vazgeç', sinif: 'ana buyuk genis', is: silVazgec }], geri: silVazgec });
  }
  function silVazgec() { H.vazgec(); kapat(); }
  function misafirSil(bildi) {
    if (bildi !== true && aboneSor(misafirSil, kapat)) return;
    goster('misafirSil', { bas: 'Çevrimiçi verilerimi sil', metin: tx('Sıralama puanların, rank\'in ve yarış ödüllerin sunucudan silinir. Geri alınamaz. Bu telefondaki ilerlemen kalır; çevrimiçi oynarsan yeni veri oluşur.'),
      dugme: [{ ad: 'Sil', sinif: 'genis pano-dugme krem hs-tehlike', is: function () { calistir('Siliniyor…', H.misafirSil); } }, { ad: 'Vazgeç', sinif: 'ana buyuk genis', is: kapat }] });
  }

  // ---------- Ayarlar, Profil, giriş ekranı ----------
  if (H.ACIK) { var aySatir = $('hesapYazi').closest('.ayar-satir'); aySatir.insertAdjacentHTML('beforeend', '<button type="button" class="dil-btn" id="hesapBtn"></button>'); $('hesapBtn').addEventListener('click', yonet); }
  $('gizlilikBtn').insertAdjacentHTML('afterend', '<button type="button" class="ay-git" id="hesapVeriBtn" hidden></button>'); $('hesapVeriBtn').addEventListener('click', misafirSil); // misafirin verisini silme bağlama penceresinden ayrı, Ayarlar'ın sonunda (v0.99.145)
  if (H.ACIK) document.querySelectorAll('[data-saglayici]').forEach(function (b) { b.innerHTML = (b.dataset.saglayici === 'Google' ? LOGO : ELMA) + '<span>' + b.innerHTML + '</span>'; }); // hangisinin görüneceği satir()'da; Apple yalnız iPhone paketinde
  function satir() {
    if (!H.ACIK) { var v = H.hal(); $('hesapVeriBtn').textContent = tx('Çevrimiçi verilerimi sil'); $('hesapVeriBtn').hidden = v.hal !== 'misafir' || !v.oturum; return; } // mağaza paketi, giriş kapalı
    var d = H.hal(), m = d.hal === 'bitti' ? tx('Oturumun kapandı') : d.hal === 'silYarim' ? tx('Silme yarım kaldı') : sonra ? tx('İki farklı kayıt var, seçim bekliyor') : d.hal === 'bagli' ? (d.son ? gx('Google\'a bağlı · son kayıt {t}', { t: zaman(d.son) }) : gx('Google\'a bağlı')) : tx('Misafir · ilerleme bu cihazda');
    $('hesapYazi').textContent = m; $('hesapBtn').textContent = tx(d.hal === 'misafir' ? 'Bağla' : 'Yönet'); $('hesapBtn').hidden = d.hal === 'misafir' && !d.google && !d.apple;
    $('hesapVeriBtn').textContent = tx('Çevrimiçi verilerimi sil'); $('hesapVeriBtn').hidden = d.hal !== 'misafir' || !d.oturum;
    $('pHesap').textContent = d.hal === 'bagli' ? gx('Google\'a bağlı') : m; $('girisSosyal').hidden = !d.google && !d.apple;
    document.querySelectorAll('[data-saglayici]').forEach(function (b) { b.hidden = !(b.dataset.saglayici === 'Google' ? d.google : d.apple); b.classList.toggle('hs-marka', d.yerel); });
  }

  if (!H.ACIK) { // mağaza paketi, giriş kapalı (v0.99.177): yalnız silme penceresi, geri tuşu ve silme sonrası bildirim
    window.KuyuHesapEkran = { geri: function () { if (!hal || !P.acik('hesapKatman')) return false; if (geriF) geriF(); return true; }, google: function () { return false; }, satir: satir, ac: function () {},
      ekran: function (id) { if (id === 'ekAna') mesajBak(); }, an: function () {} };
    satir(); return;
  }

  // ---------- eşitleme anları ----------
  function menude() { return S.simdiki() !== 'oyun' && !document.hidden; }
  function esitle(sebep) {
    if (mesgul || hal || sonra) return; var d = H.hal(); if (d.hal !== 'bagli') return; mesgul = true;
    H.esitle(sebep).then(function (r) { mesgul = false; if (r.tur === 'indi') return indi(); if (r.tur === 'cakisma') karar = r; if (hal) return;
      if (r.tur === 'cakisma') bosBak(); else if (r.tur === 'eski-surum' && menude()) sonuc(r); else satir();
    }, function () { mesgul = false; satir(); }); // sessiz: kayıt cihazda bekler, Ayarlar'da son kayıt zamanı görünür
  }
  function baskaPencere() { return [].some.call(document.querySelectorAll('.katman-ust'), function (k) { return !k.hidden && k.id !== 'hesapKatman'; }); }
  var bosT = 0;
  function bosBak() { // sorular yalnız ana ekranda ve başka pencere yokken
    clearTimeout(bosT); if (S.simdiki() !== 'ekAna' || hal) return; if (baskaPencere()) { bosT = setTimeout(bosBak, 1200); return; }
    if (karar) return kararSor();
    var d = H.hal(), eski = null; try { eski = localStorage.getItem(HATIR); } catch (e) { return; }
    if (!eski && d.hal === 'misafir' && (d.google || d.apple) && window.KuyuGame.enYuksek() >= HATIR_BOLUM) { try { localStorage.setItem(HATIR, '1'); } catch (e) { return; } yonet(); } // bir kez
  }
  window.KuyuHesapEkran = {
    geri: function () { if (!hal || !P.acik('hesapKatman')) return false; if (geriF) geriF(); return true; },
    google: function (s) { if (s !== 'Google' && !(s === 'Apple' && H.hal().apple)) return false; googleAc('bagla', null, s.toLowerCase()); return true; },
    satir: satir, ac: yonet,
    ekran: function (id) { if (id !== 'oyun' && yenileBak()) return; if (id === 'ekAna') { mesajBak(); clearTimeout(bosT); bosT = setTimeout(bosBak, 900); } else if (id === 'ekGiris') mesajBak(); },
    an: function () { if (yenileBak(!$('katman').hidden)) return; H.oynandi(); esitle('dakika'); } // sonuç kartı
  };
  setInterval(function () { if (menude()) { H.oynandi(); esitle('dakika'); } }, 60000);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { gizliT = Date.now(); if (H.hal().hal === 'bagli' && !sonra && !karar && !hal) { H.oynandi(); H.esitle('arka').then(function (r) { if (r.tur === 'indi') indi(); else if (r.tur === 'cakisma') karar = r; }, function () {}); } return; }
    if (yenileBak()) return; if (karar) bosBak();
    if (gizliT && Date.now() - gizliT > 120000 && S.simdiki() !== 'oyun') esitle('donus');
  });
  window.addEventListener('online', function () { if (S.simdiki() !== 'oyun') esitle('donus'); });
  H.oynandi(); satir();
  if (H.hal().geldi) calistir(H.hal().amac === 'sil' ? 'Hesabına bakılıyor…' : 'Hesabın açılıyor…', H.donus); else esitle('acilis');
})();
