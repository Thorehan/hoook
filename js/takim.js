/* Hoook · Askıda takımı (Fable Görev 66, Törehan 23/12: "bakınca bu oyunla ilgili olduğu anlaşılmalı"; vitrin/pencere-takimi.html, yön B).
   Yalnız ?takim=1 açıkken (js/gorunum.js, bu cihazda kalır; ?takim=0 kapatır); kapalıyken burada hiçbir şey çalışmaz, css/takim.css yüklenmez.
   Dilim 6 (v0.99.159): Yarışma, Kapışma, arkadaş odası, maç öncesi perde, maçtan çık, yarış ödülleri ve Kapışma sonuç kartları. Yalnız görünüş: eşleşme, oda, altın ve rank hesabı yerinde.
   Dilim 5 (v0.99.157): ürün sayfası (urunKatman) ve bölüm sayfası (hrKatman, yıldız kapısı ve kilitli bölüm dahil).
   Dilim 3 (v0.99.152): ödül pencereleri (günlük giriş, kutu, altın hediyesi, sezon sonu) ve sezon basamağı etiketi. Ödülün ne zaman, ne kadar verildiği screens.js'te; burada yalnız görünüş.
   Dilim 2 (v0.99.151): deneme hakkı ve video pencereleri, ayar açıklamalarının bilgi penceresi, ilk giriş (dil ve ad).
   Dilim 1: ortak takım (pencere kabuğu, başlık levhası, kapatma halkası, düğme türleri, anahtar, satır levhası) + Ayarlar + Ayarlar'dan açılan pencereler.
   Halka, kanca ve ip koşudaki ölçü ve renklerle çizilir (game.js drawRing, kancaCiz, drawTamBolge). Mantık yerinde durur: var olan düğmeler yeni
   levhaya TAŞINIR (kimlikleri ve dinleyicileri aynı), hesap akışına dokunulmaz (js/hesap-ekran.js). */
(function () {
  'use strict';
  var TK = window.KuyuTakim = { ACIK: !!(window.KuyuGorunum && window.KuyuGorunum.takim), donat: function () {}, ayar: function () {}, sayfa: function () {}, kapandi: function () {}, adAc: function () { return false; }, geri: function () { return false; } };
  // Düğme düzeni (tools/takim-test.js de bunu sınar): birincil sağda, alt alta ise en altta; ikincil solda; tehlikeli eylem hiçbir zaman birincil değil.
  // B: [{ sinif, boy, gizli, not, simge, kapat }]; boy: seçili dildeki yazının uzunluğu, kapat: yalnız pencereyi kapatan düğme (kimliğinden ya da sınıfından), onay: geri alınamaz son soru (birincil "Vazgeç" olur).
  TK.duzen = function (B, onay) {
    var var_ = function (b, c) { return (' ' + b.sinif + ' ').indexOf(' ' + c + ' ') >= 0; };
    var vaz = B.map(function (b) { return !b.not && var_(b, 'metin-btn') && !var_(b, 'hs-sil'); });
    var rol = B.map(function (b, n) { return b.not ? 'not' : var_(b, 'hs-tehlike') || var_(b, 'hs-sil') || (onay && var_(b, 'ana')) ? 'tehlike' : var_(b, 'ana') || (onay && vaz[n]) ? 'birincil' : 'ikincil'; });
    // köşedeki halka "Kapat"ın yerini tutar; "Vazgeç / Sonra" yalnız tek düğmenin yanında durur
    var gor = B.map(function (b, n) { return n; }).filter(function (n) { return !B[n].not && !B[n].gizli; }), asil = gor.filter(function (n) { return !vaz[n]; });
    if (asil.length === 1 && rol[asil[0]] === 'ikincil') rol[asil[0]] = 'birincil'; // görünen tek eylem birincildir (deneme bitti, video kalmadı: "Hikâye")
    var fazla = B.map(function (b, n) { return vaz[n] && rol[n] !== 'birincil' && asil.length > 0 && (asil.length > 1 || !!b.kapat); });
    var G = gor.filter(function (n) { return !fazla[n]; }), sira = B.map(function (b, n) { return n; });
    if (G.length <= 2 && !B.some(function (b) { return b.not; })) sira = sira.filter(function (n) { return rol[n] !== 'birincil'; }).concat(sira.filter(function (n) { return rol[n] === 'birincil'; }));
    sira = sira.filter(function (n) { return !fazla[n]; }).concat(sira.filter(function (n) { return fazla[n]; })); // görünmeyen düğme sonda: ilk düğmeye verilen odak boşa düşmesin
    return { rol: rol, fazla: fazla, sira: sira, say: G.length, cift: G.length === 2 && G.reduce(function (t, n) { return t + B[n].boy + (B[n].simge ? 8 : 0); }, 0) <= 24 }; // sığmıyorsa alt alta
  };
  // Halka ölçüleri (28 birimlik kare; tools/takim-test.js de okur). kosu: yalnız asar, oranı oyundaki halka. genis: içinde işaret taşır; kenar ince, iç boşluk %41 yerine %64. tus: üç büyük tuş; iç boşluk %56, kenar koşudaki kalınlığa yakın.
  TK.HALKA = { kosu: { r: 9, k: 6.4, a: 4, u: 2.8 }, genis: { r: 11, k: 4.2, a: 2.7, u: 1.8 }, tus: { r: 10.65, k: 5.49, a: 3.5, u: 2.4 } }; // yarıçap, dış çizgi, alt ve üst çizgi
  TK.bosluk = function (tur, px) { var h = TK.HALKA[tur]; return (2 * h.r - h.k) * px / 28; };
  var S = window.KuyuScreens, P = S && S.pencere; if (!TK.ACIK || !P) return;
  var $ = function (id) { return document.getElementById(id); }, D = window.KuyuDil, H = document.documentElement;
  function tx(s, v) { return D ? D.T(s, v) : s; }

  // ---------- oyunun nesneleri ----------
  // Halka: yarıçap 9, koyu alt çizgi 4, üst çizgi 2,8, parıltı yayı; üstünde demir kelepçe. Arayüzde büyütülür, dışına kontur eklenir.
  var K = '#0e0914';
  function uri(vb, ic) { return 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb + '">' + ic + '</svg>') + '")'; }
  function genis(ust, alt, tur) {
    var h = TK.HALKA[tur || 'genis'];
    return uri('-14 -14 28 28', '<rect x="-4" y="-13.700" width="8" height="5" rx="1" fill="#1b1310" stroke="#4a372a" stroke-width=".8"/><g fill="none"><circle cy=".5" r="' + h.r + '" stroke="' + K + '" stroke-width="' + h.k + '"/><circle cy=".9" r="' + h.r + '" stroke="' + alt + '" stroke-width="' + h.a + '"/><circle cy=".2" r="' + h.r + '" stroke="' + ust + '" stroke-width="' + h.u + '"/><path d="M-8.100-7.240A10.900 10.900 0 0 1 4-10.050" stroke="#ffe6be" stroke-opacity=".75" stroke-width=".8" stroke-linecap="round"/></g>');
  }
  function halka(ust, alt) {
    return uri('-14 -14 28 28', '<rect x="-4.600" y="-13.600" width="9.200" height="7" rx="1" fill="#1b1310" stroke="#4a372a"/><g fill="none"><circle cy=".5" r="9" stroke="' + K + '" stroke-width="6.400"/><circle cy="1" r="9" stroke="' + alt + '" stroke-width="4"/><circle r="9" stroke="' + ust + '" stroke-width="2.800"/><path d="M-6.640-6.080A9 9 0 0 1 3.260-8.390" stroke="#ffe6be" stroke-opacity=".75" stroke-width="1.100" stroke-linecap="round"/></g>');
  }
  var ok1 = 'M-7 0H4M0-5L4 0L0 5', NESNE = { '--tk-halka': halka('#d08a45', '#7a4b22'), '--tk-halka-tam': halka('#ffd36a', '#a8661e'), '--tk-halka-kul': halka('#6e6862', '#3a3532'), '--tk-halka-gumus': halka('#d7e0e3', '#7c8a90'),
    '--tk-genis': genis('#d08a45', '#7a4b22'), '--tk-genis-tam': genis('#ffd36a', '#a8661e'), '--tk-genis-kul': genis('#7d766f', '#3a3532'), '--tk-tus': genis('#d08a45', '#7a4b22', 'tus'), '--tk-tus-kul': genis('#7d766f', '#3a3532', 'tus'),
    '--tk-kanca': uri('-9.800 -8.300 16.600 16.600', '<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="' + ok1 + '" stroke="' + K + '" stroke-width="5.400"/><path d="' + ok1 + '" stroke="#e4eae7" stroke-width="3"/></g>'), // kutu kancanın kendisi kadar: ölçü doğrudan okunur
    '--tk-ip': uri('0 0 8 12', '<path fill="' + K + '" d="M0 0h8v12H0z"/><path fill="#eadfc4" d="M1.600 0h4.800v12H1.600z"/><path d="M1.600 8L6.400 4M1.600 14L6.400 10M1.600 2L6.400-2" stroke="#b9a882"/>') };
  Object.keys(NESNE).forEach(function (k) { H.style.setProperty(k, NESNE[k]); });

  // ---------- satır simgeleri: oyunun kalın çizgili dili (48'lik ızgara, koyu kontur, dolu nesne) ----------
  var KR = '#f6ead2', KM = '#cfc3ae', KOR = '#ff7a2f', AM = '#ffb03f', TU = '#6fcabd';
  function d(p, r, k) { return '<path d="' + p + '" fill="' + r + '" stroke="' + K + '" stroke-width="' + (k || 3.2) + '" stroke-linejoin="round" stroke-linecap="round"/>'; }
  function l(p, r, k) { k = k || 3.4; return '<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="' + p + '" stroke="' + K + '" stroke-width="' + (k + 3) + '"/><path d="' + p + '" stroke="' + r + '" stroke-width="' + k + '"/></g>'; }
  function c(x, y, r) { return 'M' + (x - r) + ' ' + y + 'a' + r + ' ' + r + ' 0 1 0 ' + 2 * r + ' 0a' + r + ' ' + r + ' 0 1 0 ' + -2 * r + ' 0z'; }
  function i(p) { return '<path d="' + p + '" fill="none" stroke="' + K + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'; }
  var IK = {
    ses: d('M7 18.500h8L26 9v30l-11-9.500H7z', KR) + l('M32 18q4 6 0 12', AM) + l('M38 12.500q8 11.500 0 23', AM), sesK: d('M4.500 15h12L33 4v40L16.500 33h-12z', KR) + l('M40 17q4 7 0 14', AM),
    muzik: l('M18 34V13l20-4v21', KR, 4.4) + d(c(13.5, 35, 6), AM) + d(c(33.5, 31, 6), AM),
    titresim: d('M18.500 7h11q3.500 0 3.500 3.500v27q0 3.500-3.500 3.500h-11q-3.500 0-3.500-3.500v-27q0-3.500 3.500-3.500z', KR) + i('M21.500 35h5') + l('M8.500 17q-4 7 0 14', AM) + l('M39.500 17q4 7 0 14', AM),
    ad: d('M10 13h28q4 0 4 4v17q0 4-4 4H10q-4 0-4-4V17q0-4 4-4z', KR) + d(c(24, 12.5, 4), KM, 2.8) + i('M14 24.500h20M14 31h12'),
    hesap: d('M24 3.500c4 6 10 8.500 9 16H15c-1-7.500 5-10 9-16z', AM) + d(c(24, 30, 13.5), KOR) + '<circle cx="24" cy="29.500" r="7" fill="#fff" stroke="' + K + '" stroke-width="2.400"/><circle cx="25.800" cy="28.500" r="3.400" fill="' + K + '"/>',
    dil: d('M10 8.500h28q4 0 4 4v16q0 4-4 4H25l-9.500 8.500v-8.500H10q-4 0-4-4v-16q0-4 4-4z', KR) + i('M18.500 27L24 14l5.500 13M20.600 22.800h6.800'),
    nisan: '<path d="M16 32l3-3.400M22 25.200l3-3.400" stroke="' + KR + '" stroke-width="4" stroke-linecap="round"/><g fill="none"><circle cx="32.500" cy="14.500" r="8.500" stroke="' + K + '" stroke-width="9.500"/><circle cx="32.500" cy="14.500" r="8.500" stroke="' + TU + '" stroke-width="4.800"/></g>' + d(c(11.5, 36.5, 7), KOR),
    hayalet: d('M9 41V22a15 15 0 0 1 30 0v19l-5-4.500-5 4.500-5-4.500-5 4.500-5-4.500z', '#dfe6ea') + '<g fill="' + K + '"><circle cx="19" cy="22" r="3"/><circle cx="29" cy="22" r="3"/></g>',
    yazi: d('M5 39L15.500 10h5L31 39h-7l-2-6h-8l-2 6z', KR) + i('M15.500 27h5L18 19z') + d('M28 39l6-17h4l6 17h-5l-1-3h-4l-1 3z', AM, 2.8),
    ekran: l('M8 17V8h9M31 8h9v9M40 31v9h-9M17 40H8v-9', KR, 4.4) + d('M17 17h14v14H17z', TU),
    nasil: d('M24 14Q17 8 6 9v27q11-1 18 5z', KR) + d('M24 14q7-6 18-5v27q-11-1-18 5z', KM) + i('M11.500 17q4 0 7 2M11.500 24.500q4 0 7 2M36.500 17q-4 0-7 2M36.500 24.500q-4 0-7 2'),
    tanitim: d('M24 6a18 18 0 1 0 0 36a18 18 0 0 0 0-36z', KR) + d('M20 16.500v15L32.500 24z', KOR),
    ipucu: d('M13 7h22q3 0 3 3v28q0 3-3 3H13q-3 0-3-3V10q0-3 3-3z', KR) + d(c(24, 19, 6), AM, 2.8) + i('M17 32h14'),
    istat: d('M7 27h9v14H7z', KR) + d('M19.500 17h9v24h-9z', TU) + d('M32 7.500h9V41h-9z', AM),
    yedek: d('M7 27h9q1 5 8 5t8-5h9v9q0 5-5 5H12q-5 0-5-5z', KR) + l('M24 7v15M17 16l7 7 7-7', AM, 4),
    anonim: d('M8 10h32q3 0 3 3v22q0 3-3 3H8q-3 0-3-3V13q0-3 3-3z', KR) + l('M11.500 29l7-7 6 5 11-11', TU, 3.6),
    gizli: d('M24 6l16 5-1 14c-1 8-6 13-15 17-9-4-14-9-15-17L8 11z', TU) + '<circle cx="24" cy="21" r="4" fill="' + K + '"/>' + i('M24 23v7') };
  var BIL = '<svg class="tk-i" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8.200" fill="none" stroke="currentColor" stroke-width="2"/><path d="M10 9.200v5" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"/><circle cx="10" cy="5.900" r="1.400" fill="currentColor"/></svg>';
  function ik(ad) { return '<svg class="tk-ik" viewBox="3 2.500 42 43" aria-hidden="true">' + IK[ad] + '</svg>'; }
  var OK = '<svg class="tk-ok" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var CARPI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.500 6.500l11 11M17.500 6.500l-11 11" fill="none" stroke="currentColor" stroke-width="4.200" stroke-linecap="round"/></svg>';

  // ---------- pencere kabuğu ----------
  // Dilim 1'in pencereleri. kapat: köşedeki halka (ve karartma) hangi yolu izler; karartma: false ise dışarı dokunmak kapatmaz.
  var PEN = {
    hakKatman: { esc: true, kapat: function () { $('hakKapat').click(); } },
    videoKatman: { esc: true, kapat: function () { $($('videoVazgec').hidden ? 'videoTamam' : 'videoVazgec').click(); }, karartma: function () { return $('videoVazgec').hidden; } }, // süren video yanlış dokunuşla yanmasın; onay ve "reklam yok" kapanır
    // ödül: karartma hiçbirinde kapatmaz (yanlış dokunuşla ödül kaçmış gibi olmasın); halka, geri tuşuyla aynı yolu izler
    girisKatman: { esc: true, kapat: function () { $('girisKapat').click(); }, karartma: false, odak: 'birincil', kur: girisKur },
    kutuKatman: { esc: true, kapat: function () { $($('kutuSahne').classList.contains('acik') ? 'kutuTamam' : 'kutuSahne').click(); }, karartma: false, kur: kutuKur }, // kapalı kutuda önce açar: içindeki görülsün
    altinKatman: { esc: true, kapat: function () { $('altinTamam').click(); }, karartma: false, kur: function (k) { odulHalka(k.querySelector('.altin-buyuk'), 'altin'); } },
    sezonKatman: { esc: true, kapat: function () { $('sezonKapat').click(); }, karartma: false }, // ödül kapatınca da verilir (sezonAl)
    secimKatman: { esc: true, kapat: function () { $('secimKapat').click(); }, karartma: false }, // harcama: yanlış dokunuş kapatmasın
    passKatman: { esc: true, kapat: function () { $('passKilitTamam').click(); }, karartma: false, kur: function () { $('passKilitTamam').className = 'ana'; } }, // bilgi penceresi: karartmayı screens.js dinler; satın alma yok
    yedekKatman: { kapat: function () { $('yedekKapat').click(); }, karartma: function () { return !$('yedekKod').value; } },
    // Dilim 5: ikisinin de karartması ve ürün sayfasının Escape'i screens.js'te; harcama varken karartma kapatmaz (aşağıda)
    urunKatman: { kapat: function () { $('urunKapat').click(); }, karartma: false },
    hrKatman: { esc: true, kapat: function () { $('hrVazgec').click(); }, karartma: false },
    hesapKatman: { kapat: function () { if (window.KuyuHesapEkran) window.KuyuHesapEkran.geri(); }, karartma: function (k) { return !k.querySelector('.tk-tehlike, .hs-kart, .hs-don'); } } };
  // ---------- ödül: ipten sarkan geniş halka, içinde ödülün simgesi; miktar pencerenin en büyük yazısı ----------
  function sim(ad) { return window.KuyuIkon.e(ad, 24); } // 24'lük çizim: kendi küçük halkası olmayan kırpım
  function odulHalka(e, ad) { var v = e && e.querySelector(':scope > svg'); if (!v) return; e.classList.add('tk-odul'); v.outerHTML = '<span class="tk-oh" aria-hidden="true">' + sim(ad) + '</span>'; }
  function girisKur(k) {
    var g = window.KuyuGame.giris(), kutu = g.gun === g.takvim.length - 1, o = $('tkGiris'), T = $('girisTakvim');
    if (!o) { o = document.createElement('div'); o.id = 'tkGiris'; o.className = 'tk-odul yan'; T.parentNode.insertBefore(o, $('girisAlt')); T.parentNode.insertBefore(T, $('girisAlt')); }
    o.innerHTML = '<span class="tk-oh" aria-hidden="true">' + sim(kutu ? 'hediye' : 'ates') + '</span><span class="tk-om"><small>' + tx(g.hazir ? 'Bugünün ödülü' : 'Yarının ödülü') + '</small><b>' + (kutu ? tx('Kutu') : '+' + g.takvim[g.gun]) + '</b></span>';
    var m = T.querySelector('.kutu-cizim'); if (m) m.innerHTML = sim('hediye');
  }
  function kutuKur(k) {
    var C = $('kutuCikan'); if (C.querySelector(':scope > .ik')) odulHalka(C, 'ates'); else if (!C.querySelector('.tk-oh')) C.classList.remove('tk-odul');
    if (k._izci) return;
    k._izci = new MutationObserver(function () { if (!$('kutuTamam').hidden && !k.hidden && !k.classList.contains('kapaniyor')) TK.donat(k); }); k._izci.observe($('kutuTamam'), { attributes: true, attributeFilter: ['hidden'] }); // kutu açılınca düğmeler yerini alır
  }
  // satın alma açıkken yanlış dokunuş kapatmasın; açık pencerenin içeriği değişince (alındı, başka bölüme geçildi) aynı yerdeki yeni düğmeye çift dokunuş gitmesin
  var degisti = 0;
  document.addEventListener('click', function (e) { var u = $('urunKatman'); if ((e.target === u && u.dataset.harca) || (Date.now() - degisti < 450 && (u.contains(e.target) || $('hrKatman').contains(e.target)))) { e.stopPropagation(); e.preventDefault(); } }, true);
  document.addEventListener('click', function (e) { if (e.target === $('altinKatman') && e.target.dataset.hediye === '1') e.stopPropagation(); }, true); // hediye kartını karartma kapatmaz (altın bilgisi kapanır)
  // ---------- odak ve arka plan ----------
  // Açık pencere odağı içinde tutar, arkasındaki her şey etkisizdir (inert); kapanınca odak, pencereyi açan öğeye döner. İç içe pencerede yalnız en üstteki etkindir.
  var YIGIN = [], SONRA = Promise.resolve();
  function gorunur(e) { return !!e && e.isConnected && !e.disabled && e.offsetWidth > 0; }
  function arka() {
    var ust = YIGIN[YIGIN.length - 1];
    [].forEach.call(document.querySelectorAll('.app, .ekran, .alt-menu, .katman-ust'), function (e) { var v = !!ust && e !== ust && !e.contains(ust) && !ust.contains(e); if (!!e.inert !== v) e.inert = v; });
  }
  function acildi(k) { YIGIN = YIGIN.filter(function (e) { return e === k || !e.hidden; }); if (YIGIN.indexOf(k) >= 0) return; k._don = document.activeElement; k._yer = k._don && k._don.parentNode && k._don.parentNode.closest ? k._don.parentNode.closest('[id]') : null; YIGIN.push(k); arka(); if (TK.his) TK.his.pencere(k, true); }
  function odakla(k) { // açan kod odak vermediyse, ya da odak görünmeyen bir öğeye düştüyse
    if (YIGIN[YIGIN.length - 1] !== k || k.hidden) return; var a = document.activeElement; if (a !== k && k.contains(a) && gorunur(a)) return;
    var x = k.querySelector('.tk-kapat'), b = [].filter.call(k.querySelectorAll('.tk-birincil'), gorunur)[0], e = PEN[k.id].odak === 'birincil' && b ? b : gorunur(x) ? x : b || k; e.focus({ preventScroll: true });
  }
  TK.kapandi = function (k) { // screens.js pencereKapat
    var n = YIGIN.indexOf(k), a = document.activeElement, e = k._don, w, i; if (n < 0) return; YIGIN.splice(n, 1); arka(); if (TK.his) TK.his.pencere(k, false);
    if (a && a !== document.body && !k.contains(a)) return; // odak çoktan başka yerde (üstte yeni pencere açıldı)
    for (i = 0; i < 6 && e && e.closest && (w = e.closest('.katman-ust')) && YIGIN.indexOf(w) < 0 && w._don !== undefined; i++) e = w._don; // açan pencere de kapandıysa onu açan
    if (e && e !== document.body && gorunur(e)) e.focus({ preventScroll: true });
    if (e && e !== document.body) SONRA.then(function () { // kapanışın ardından liste yeniden çizildiyse açan düğme gitmiş olur: aynı kimlikli yenisi, yoksa aynı kutudaki ilk düğme
      var o = document.activeElement, y = k._yer; if (YIGIN.length || (o && o !== document.body && o.isConnected && !k.contains(o)) || gorunur(e)) return;
      var u = e.dataset && e.dataset.urun, h = e.id ? $(e.id) : u && y && y.isConnected ? y.querySelector('[data-urun="' + u + '"]') : null; if (!gorunur(h)) h = y && y.isConnected ? [].filter.call(y.querySelectorAll('button'), gorunur)[0] : null; if (h) h.focus({ preventScroll: true });
    });
  };
  // Yalnız pencereyi kapatan düğme: köşe halkası aynı işi yapar, düğme çizilmez (Fable 24/12: yıkıcı ya da harcama olmayan pencerede tek birincil kalır)
  function kapatMi(k, b) { return b.id === 'hakKapat' || b.id === 'girisKapat' || b.id === 'hrVazgec' || (b.id === 'urunKapat' && !k.dataset.harca) || b.id === 'sezonKapat' || (b.id === 'yedekKapat' && k.dataset.hal === 'al') || b.matches('.hs-kapat'); }
  function serit(yer, B, k) { // düğme şeridi: B yer'in düğmeleri; roller sınıftan (TK.duzen)
    var p = PEN[k.id] || {}, serit = yer.querySelector('.tk-serit'), odakta = B.indexOf(document.activeElement) >= 0 ? document.activeElement : null;
    if (!serit) { serit = document.createElement('div'); serit.className = 'tk-serit'; }
    if (serit.parentNode !== yer || serit !== yer.lastElementChild) yer.appendChild(serit);
    var L = TK.duzen(B.map(function (b) { return { sinif: b.className, boy: tx(b.textContent.trim()).length, gizli: b.hidden, not: b.matches('.hs-not'), simge: !!b.querySelector('svg'), kapat: kapatMi(k, b) }; }), p.onay || (k.id === 'yedekKatman' && k.dataset.hal === 'onay'));
    L.sira.forEach(function (n) {
      var b = B[n], rol = L.rol[n]; serit.appendChild(b); if (rol === 'not') return;
      ['birincil', 'ikincil', 'tehlike'].forEach(function (r) { b.classList.toggle('tk-' + r, r === rol); }); b.classList.toggle('tk-fazla', L.fazla[n]);
    });
    serit.classList.toggle('cift', L.cift);
    if (odakta && document.activeElement !== odakta) odakta.focus({ preventScroll: true }); // düğme yer değiştirince odak kaybolmasın
  }
  // Pencere her açılışta (ve hâli her değiştiğinde) aynı anatomiye girer: başlık levhası · sağ üstte kapatma halkası · içerik · altta düğme şeridi.
  TK.donat = function (k) {
    var p = PEN[k.id], kart = k.querySelector('.kart'); acildi(k); if (!p || !kart) return;
    k.classList.add('tk-pen');
    var x = kart.querySelector('.tk-kapat');
    if (!x) {
      kart.querySelector('.pano-tabela').insertAdjacentHTML('afterend', '<button type="button" class="tk-kapat" aria-label="Kapat">' + CARPI + '</button>'); x = kart.querySelector('.tk-kapat');
      x.addEventListener('click', p.kapat);
    }
    if (!k._tk) { // dinleyiciler katmanda bir kez
      k._tk = true; k.tabIndex = -1; // boş yere dokununca da odak pencerede kalır
      k.addEventListener('click', function (e) { if (e.target !== k) return; if (typeof p.karartma === 'function' ? p.karartma(k) : p.karartma !== false) p.kapat(); });
      if (p.esc) k.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); p.kapat(); } }); // ötekilerin kendi Escape'i var
    }
    if (p.kur) p.kur(k);
    x.hidden = p.halka === false || !!kart.querySelector('.hs-don'); // iş sürerken kapanmaz; duraklatmada yerinde ayar halkası var
    if (p.serit !== false) { var yer = kart.querySelector('.tk-form, .hs-ic') || kart; serit(yer, [].filter.call(yer.querySelectorAll('button, .hs-not'), function (b) { return !b.matches('.anahtar, .hs-kart, .tk-kapat, .dil-sec, .pk-gor, .pk-magaza, .pk-bolum, .tk-disi'); }), k); }
    SONRA.then(function () { odakla(k); }); // pencereyi açan kod bitince
  };

  // ---------- Dilim 1'in yeni pencereleri (Ayarlar satırlarından) ----------
  function kur(id, bas, ic) {
    document.body.insertAdjacentHTML('beforeend', '<div class="katman-ust pano" id="' + id + '" hidden role="dialog" aria-modal="true" aria-labelledby="' + id + 'B"><div class="kart"><h2 class="pano-tabela" id="' + id + 'B">' + bas + '</h2>' + ic + '</div></div>');
    PEN[id] = { kapat: function () { kapat(id); } };
    $(id).addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); kapat(id); } });
  }
  function ac(id, b, odak) { P.ac(id); $(id)._don = b; (odak || $(id).querySelector('.tk-kapat')).focus({ preventScroll: true }); }
  function kapat(id) { P.kapat(id); TK.ayar(); }
  TK.geri = function () { return ['tkBilgi', 'tkSor', 'tkAd', 'tkDil', 'tkYedek', 'tkNasil'].some(function (id) { if (!P.acik(id)) return false; kapat(id); return true; }); };

  kur('tkAd', 'Oyuncu adı', '');
  (function () { // var olan form taşınır (gönderme mantığı screens.js'te); ad değiştiyse ya da ücret penceresi açıldıysa bu pencere kapanır
    var f = $('adForm'), g = $('adDegis'), h = $('adHak'), y = f.querySelector('button'); f.className = 'tk-form'; f.innerHTML = '';
    g.setAttribute('aria-label', 'Oyuncu adı'); y.className = 'ana'; h.className = 'pano-bilgi';
    f.appendChild(g); f.appendChild(h); f.insertAdjacentHTML('beforeend', '<button type="button" class="metin-btn hs-kapat">Vazgeç</button>'); f.lastChild.addEventListener('click', function () { kapat('tkAd'); }); f.appendChild(y);
    $('tkAd').querySelector('.kart').appendChild(f);
    f.addEventListener('submit', function () { var s = window.KuyuGame.save(); if (P.acik('secimKatman')) P.kapat('tkAd'); else if (g.value.trim() && s.profile && s.profile.name !== TK._ad) kapat('tkAd'); });
  })();
  kur('tkDil', 'Dil', '<div class="tk-diller" role="radiogroup" aria-labelledby="tkDilB" data-dil-yok></div>');
  $('tkDil').querySelector('.tk-diller').addEventListener('click', function (e) { // screens.js dilSor'un Ayarlar yolu: dil değişince sayfa yenilenir
    var b = e.target.closest('[data-dil]'); if (!b) return; if (b.dataset.dil === D.aktif()) { kapat('tkDil'); return; }
    D.sec(b.dataset.dil); location.reload();
  });
  $('tkDil').addEventListener('keydown', function (e) { // ok tuşu gezer, seçmez: seçim sayfayı yeniler
    var y = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key], L = [].slice.call(this.querySelectorAll('.dil-sec')), n = L.indexOf(document.activeElement); if (!y || n < 0) return; e.preventDefault();
    var b = L[(n + y + L.length) % L.length]; L.forEach(function (x) { x.tabIndex = x === b ? 0 : -1; }); b.focus();
  });
  kur('tkYedek', 'Yedek', '<p class="pano-bilgi">İlerleme bu cihazda durur. Kodu sakla; telefon değiştirince ya da tarayıcı verisi silinince geri yükle.</p>');
  $('yedekYukleBtn').className = 'pano-dugme'; $('yedekAlBtn').className = 'ana';
  ['yedekYukleBtn', 'yedekAlBtn'].forEach(function (id) { $('tkYedek').querySelector('.kart').appendChild($(id)); $(id).addEventListener('click', function () { P.kapat('tkYedek'); }); });
  kur('tkNasil', 'Nasıl oynanır', '<div class="tk-kay" tabindex="0" role="region" aria-labelledby="tkNasilB"></div>');
  $('tkNasil').querySelector('.tk-kay').appendChild(document.querySelector('#ekAyarlar .nasil'));

  // İstatistik sıfırlama: satır içi "tekrar dokun" yerine takımın son sorusu (birincil "Vazgeç"); silme screens.js'te
  kur('tkSor', 'Emin misin?', '<p class="pano-bilgi">Oynanış sayıların sıfırlanır. İlerlemen, rekorların ve ödüllerin kalır.</p><button type="button" class="metin-btn">Vazgeç</button><button type="button" class="ana">Sıfırla</button>');
  PEN.tkSor.onay = true;
  (function () {
    var B = $('istatSifirla'), gec = false, k = $('tkSor'), v = k.querySelector('.metin-btn'), s = k.querySelector('.ana');
    document.addEventListener('click', function (e) { if (gec || e.target !== B) return; e.stopPropagation(); ac('tkSor', B, v); }, true);
    v.addEventListener('click', function () { kapat('tkSor'); });
    s.addEventListener('click', function () { gec = true; B.click(); B.click(); gec = false; kapat('tkSor'); });
  })();

  // Ayar açıklamaları: metin index.html'deki uzun açıklamanın kendisidir (kısaltılmaz), satırın adına dokununca açılır
  kur('tkBilgi', 'Bilgi', '<p class="pano-bilgi" id="tkBilgiM"></p><button type="button" class="ana">Tamam</button>');
  $('tkBilgi').querySelector('.ana').addEventListener('click', function () { kapat('tkBilgi'); });
  var ACIKLAMA = {}; ['nisanAnahtar', 'hayaletAnahtar', 'yaziAnahtar', 'istatGonderAnahtar', 'tamEkranBtn'].forEach(function (id) { ACIKLAMA[id] = $(id).parentNode.querySelector('div > span'); });

  // ---------- Ayarlar: üstte üç halka, altında iki ipe asılı tek levha ----------
  var EK = $('ekAyarlar'), IC = EK.querySelector('.sayfa-ic'), eski = document.createElement('div'); eski.className = 'tk-eski'; eski.hidden = true;
  function tus(id, ad, ikon) { return '<div class="tk-tus" data-yer="' + id + '"><b aria-hidden="true">' + ad + '</b></div>'; }
  function an(id, ad, ikon, alt) { return '<div class="tk-satir tk-an" data-yer="' + id + '">' + bil(id, ad, ikon, alt) + '</div>'; }
  function bil(id, ad, ikon, alt) { return '<button type="button" class="tk-bil" data-bil="' + id + '" aria-haspopup="dialog">' + ik(ikon) + '<b><span>' + ad + '</span>' + (alt ? '<small>' + alt + '</small>' : '') + '</b>' + BIL + '</button>'; }
  function git(is, ad, ikon) { return '<button type="button" class="tk-satir" data-tk="' + is + '">' + ik(ikon) + '<b>' + ad + '</b><span class="tk-dgr" data-dgr="' + is + '" data-dil-yok></span>' + OK + '</button>'; }
  var yeni = document.createElement('div'); yeni.className = 'tk-ayar';
  yeni.innerHTML = '<div class="tk-tuslar">' + tus('sesAnahtar', 'Ses') + tus('muzikAnahtar', 'Müzik') + tus('titresimAnahtar', 'Titreşim') + '</div><div class="tk-tahta">' +
    '<div class="tk-obek">' + git('ad', 'Oyuncu adı', 'ad') + '<div class="tk-satir" data-yer="hesap">' + ik('hesap') + '<b>Hesap</b></div>' + git('dil', 'Dil', 'dil') + '</div>' +
    '<div class="tk-obek">' + an('nisanAnahtar', 'Nişan çizgisi', 'nisan', 'Kancanın hedefi') + an('hayaletAnahtar', 'Hayalet ve rekor', 'hayalet') + an('yaziAnahtar', 'Büyük yazı', 'yazi') + '<div class="tk-satir" id="tkEkran">' + bil('tamEkranBtn', 'Tam ekran', 'ekran') + '</div></div>' +
    '<div class="tk-obek">' + git('nasil', 'Nasıl oynanır', 'nasil') + git('tanitim', 'Tanıtımı yeniden izle', 'tanitim') + git('ipucu', 'İpuçlarını yeniden göster', 'ipucu') + git('istat', 'İstatistikler', 'istat') + '</div>' +
    '<div class="tk-obek">' + git('yedek', 'Yedek', 'yedek') + an('istatGonderAnahtar', 'Anonim istatistik', 'anonim', 'Kişisel veri gönderilmez') + '</div></div>';
  while (IC.firstChild) eski.appendChild(IC.firstChild);
  IC.appendChild(yeni); IC.appendChild(eski);
  yeni.querySelectorAll('.tk-tus, .tk-an').forEach(function (y) { var a = $(y.dataset.yer); if (y.matches('.tk-tus')) { a.insertAdjacentHTML('beforeend', (a.id === 'sesAnahtar' ? ik('sesK') : '') + ik({ sesAnahtar: 'ses', muzikAnahtar: 'muzik', titresimAnahtar: 'titresim' }[a.id])); y.insertBefore(a, y.firstChild); } else y.appendChild(a);
    y.addEventListener('click', function (e) { if (!e.target.closest('button')) a.click(); }); }); // anahtarın çevresi de çevirir; ad açıklamayı açar
  var hs = yeni.querySelector('[data-yer="hesap"]'), hy = $('hesapYazi'), hb = $('hesapBtn'); hs.querySelector('b').appendChild(hy); if (hb) { hb.className = 'tk-kucuk'; hs.appendChild(hb); }
  $('tamEkranBtn').className = 'tk-kucuk'; $('tkEkran').appendChild($('tamEkranBtn'));
  var gz = $('gizlilikBtn'), vb = $('hesapVeriBtn'); gz.className = 'tk-satir'; gz.innerHTML = ik('gizli') + '<b>Gizlilik politikası</b>' + OK; yeni.querySelector('.tk-obek:last-child').appendChild(gz);
  if (vb) { vb.className = 'tk-veri'; yeni.appendChild(vb); }
  yeni.appendChild(eski.querySelector('.surum'));
  var IS = {
    ad: function (b) { TK._ad = (window.KuyuGame.save().profile || {}).name || ''; $('adDegis').value = TK._ad; ac('tkAd', b, $('adDegis')); },
    dil: function (b) { var k = D.aktif(); $('tkDil').querySelector('.tk-diller').innerHTML = D.DILLER.map(function (x) { return '<button type="button" class="dil-sec" role="radio" tabindex="' + (x.kod === k ? 0 : -1) + '" aria-checked="' + (x.kod === k) + '" data-dil="' + x.kod + '"><i></i><b>' + x.ad + '</b></button>'; }).join(''); ac('tkDil', b, $('tkDil').querySelector('[aria-checked="true"]')); },
    yedek: function (b) { ac('tkYedek', b); }, nasil: function (b) { $('tkNasil').querySelector('.tk-kay').scrollTop = 0; ac('tkNasil', b); },
    tanitim: function () { $('tanitimBtn').click(); }, ipucu: function () { $('ipucuSifirBtn').click(); }, istat: function () { $('istatBtn').click(); } };
  yeni.addEventListener('click', function (e) {
    var b = e.target.closest('[data-tk]'), g = e.target.closest('[data-bil]'); if (b) IS[b.dataset.tk](b); if (!g) return;
    $('tkBilgiB').textContent = g.querySelector('span').textContent; $('tkBilgiM').textContent = ACIKLAMA[g.dataset.bil].textContent.trim().replace(/([^.!?])$/, '$1.'); ac('tkBilgi', g, $('tkBilgi').querySelector('.ana'));
  });
  TK.adAc = function (b) { IS.ad(b); return true; }; // Profil'deki "Adını değiştir"
  function yaz(ad, m) { yeni.querySelector('[data-dgr="' + ad + '"]').textContent = m; }
  TK.ayar = function () { // Ayarlar açılınca, ad değişince ve pencere kapanınca (screens.js openSettings, adUygula)
    yaz('ad', (window.KuyuGame.save().profile || {}).name || ''); if (D) yaz('dil', (D.DILLER.filter(function (x) { return x.kod === D.aktif(); })[0] || {}).ad || '');
    $('tkEkran').hidden = $('tamEkranSatir').hidden; // tarayıcı tam ekranı desteklemese de satır durur: ⓘ nasıl kurulacağını anlatır
  };
  // ---------- ilk giriş: dil ve ad aynı askıda; kapatma halkası yok (bu adım geçilmez) ----------
  $('ekDil').classList.add('tk-ilk'); $('ekGiris').classList.add('tk-ilk');
  (function () { // düğmeler levhanın alt şeridine: Google (açıksa) üstte, tek birincil "Misafir olarak oyna" en altta
    var f = $('girisForm'), sos = $('girisSosyal'), s = document.createElement('div'); s.className = 'tk-serit'; var b = f.querySelector('button[type="submit"]');
    sos.appendChild(sos.querySelector('.veya')); s.appendChild(sos); s.appendChild(b); f.appendChild(s);
  })();
  // ---------- Dilim 4: Profil, Bugün, sezon şeridi, İstatistikler. Var olan öğeler tek levhanın öbeklerine taşınır (kimlikler ve mantık screens.js'te kalır) ----------
  function obek(L, sinif) { var o = document.createElement('div'); o.className = 'tk-obek' + (sinif ? ' ' + sinif : ''); L.forEach(function (e) { if (e) o.appendChild(e); }); return o; }
  function levha(ek, kur) { var s = $(ek), ic = s.querySelector('.sayfa-ic'), e = document.createElement('div'), t = document.createElement('div'); e.className = 'tk-eski'; e.hidden = true; t.className = 'tk-tahta'; while (ic.firstChild) e.appendChild(ic.firstChild); ic.appendChild(t); ic.appendChild(e);
    kur(function (q) { return e.querySelector(q); }, function (L, sinif) { t.appendChild(obek(L, sinif)); }); s.classList.add('tk-sayfa'); } // taşınmayan (artık başlıkta yazan) öğeler eski'de gizli durur
  function baslik(ad, sag, not) { // not varsa başlık dokununca açıklamayı pencerede gösterir: uzun yazı sayfada durmaz
    var b = document.createElement(not ? 'button' : 'div'); b.className = 'tk-bas'; b.innerHTML = '<b>' + ad + '</b>' + (not ? BIL : ''); if (sag) b.appendChild(sag); if (!not) return b; not.hidden = true;
    b.type = 'button'; b.setAttribute('aria-haspopup', 'dialog'); b.addEventListener('click', function () { $('tkBilgiB').textContent = b.firstChild.textContent; $('tkBilgiM').textContent = not.textContent.trim(); ac('tkBilgi', b, $('tkBilgi').querySelector('.ana')); }); return b;
  }
  levha('ekProfil', function (q, koy) {
    var iz = $('ekProfil').querySelectorAll('.pr-izgara'), nt = $('ekProfil').querySelectorAll('.pr-defter');
    koy([q('.pr-pano'), q('.pr-uclu')], 'sahne');
    koy([baslik('Kuyunun ışığı', $('isikSeviye'), q('.isik-not')), q('.isik-kart')]);
    koy([$('kapProfil')]);
    koy([baslik('Rekorlar', null, $('pHizNot')), q('.pr-hiz'), iz[0]]);
    koy([baslik('Günlük Kuyu'), iz[1]]);
    var gun = [].filter.call($('ekProfil').querySelectorAll('.m-bas small'), Boolean)[0]; koy([baslik('Rekor duvarı', gun, q('.not')), q('.pr-duvar-kart')]);
    koy([nt[0], nt[1]]);
  });
  levha('ekGorevler', function (q, koy) {
    koy([$('passSatir')]); koy([$('girisSatir'), $('bugunListe')]);
    koy([baslik('Bugünün görevleri', $('gorevSure'), q('.not')), $('gorevListe')]); koy([baslik('Başarımlar', $('basarimSay')), $('basarimListe')]);
  });
  levha('ekIstat', function (q, koy) {
    var h = $('ekIstat').querySelectorAll('h3'), n = $('ekIstat').querySelectorAll('.not');
    koy([n[0], $('istatGenel')]); koy([h[0], $('istatZor')]); koy([h[1], $('istatKosu')]); koy([h[2], $('istatHalka')]); koy([$('istatKopyala'), n[1], $('istatSifirla')], 'tk-serit');
  });
  $('ekPass').classList.add('tk-sayfa');
  // halka: altın = alınabilir, bakır + tik = alındı, kül = kilitli ya da sürüyor (günlük girişteki dil)
  function hlk(sinif, ic) { return '<span class="tk-h' + (sinif ? ' ' + sinif : '') + '" aria-hidden="true">' + ic + '</span>'; }
  var TIK = window.KuyuIkon.svg('tik'), KALIP = {};
  function hlkE(sinif, ad) { var a = sinif + '|' + ad, k = KALIP[a]; if (!k) { k = document.createElement('div'); k.innerHTML = hlk(sinif, ad === 'tik' ? TIK : ad === '?' ? '<b>?</b>' : sim(ad)); k = KALIP[a] = k.firstChild; } return k.cloneNode(true); } // şeritte 60 halka var: çizim bir kez ayrıştırılır, sonra kopyalanır
  function oduller(o) { // şeritteki bir ödül düğmesi
    var al = o.classList.contains('al'), v = o.classList.contains('alindi'), s = al ? 'altin' : v ? 'bakir' : 'kul';
    if (o.classList.contains('bos')) { o.insertBefore(hlkE('kul', 'kilit'), o.firstChild); return; }
    [].forEach.call(o.querySelectorAll('.ps-o'), function (p) {
      var g = p.querySelector('img'), c = p.querySelector('.ikon-ates, svg, .ps-soru'), k = document.createElement('span');
      if (g && !v) { k.className = 'tk-plaka'; k.appendChild(g); p.insertBefore(k, p.firstChild); return; }
      c = g || c; if (!c) return;
      p.replaceChild(hlkE(s, v ? 'tik' : c.matches('.ps-soru') ? '?' : c.matches('.ikon-ates') ? 'ates' : c.matches('.ik-sikke') ? 'altin' : 'hediye'), c);
    });
  }
  var SAYFA = {
    pass: function () { var h = $('passIc').querySelector('.ps-halka'); h.className = 'ps-halka tk-h ' + ($('passIc').querySelector('.ps-od.al') ? 'altin' : 'bakir'); [].forEach.call($('passIc').querySelectorAll('.ps-od'), oduller); },
    satir: function () { var e = $('passSatir'), h = e.querySelector('.ps-halka'); if (!h) return; if (e.classList.contains('kilitli')) h.innerHTML = sim('kilit'); h.className = 'ps-halka tk-h' + (e.classList.contains('kilitli') ? ' kul' : e.classList.contains('hazir') ? ' altin' : ' bakir'); },
    bugun: function () { [].forEach.call($('bugunListe').querySelectorAll('.bugun-satir'), function (b) { var t = b.classList.contains('tamam'), k = b.classList.contains('kilitli'); b.querySelector('.bg-ik').innerHTML = hlk(t ? 'bakir' : k ? 'kul' : 'bos', t ? TIK : k ? sim('kilit') : ''); }); },
    giris: function () { var g = $('girisSatir'), i = g.querySelector('.ikon-ates'), v = g.querySelector('.g-alindi'); if (i) i.outerHTML = hlk(v ? 'bakir' : 'altin', v ? TIK : sim('ates')); },
    gorev: function (O) { var L = window.KuyuGame.gorevler(); [].forEach.call($('gorevListe').children, function (g, n) { var m = L[n], v = m.claimed; g.insertAdjacentHTML('afterbegin', '<span class="tk-odl">' + hlk(v ? 'bakir' : m.done ? 'altin' : 'kul', v ? TIK : sim('ates')) + '<b>' + O[m.tier] + '</b></span>'); if (v) g.setAttribute('aria-label', tx('alındı')); }); }
  };
  // ---------- Dilim 5: ürün sayfası ve bölüm sayfası. Alttan gelen sayfa yerine askıdaki pencere; mantık ve metinler screens.js'te ----------
  // Fiyat ve bakiye: tek bileşen (.tk-para). ek: 'yetmez' (sönük), 'eski' (üstü çizili)
  function para(n, ek) { return '<span class="tk-para' + (ek ? ' ' + ek : '') + '">' + sim('ates') + '<b>' + n + '</b></span>'; }
  function durum(halka, ad, alt, cubuk) { return '<div class="tk-satir">' + halka + '<b>' + ad + (alt ? '<small>' + alt + '</small>' : '') + '</b></div>' + (cubuk == null ? '' : '<span class="tk-cubuk" aria-hidden="true"><i style="width:' + cubuk + '%"></i></span>'); }
  (function () { // iskelet bir kez: ad levhada, altında çizim, sonra tür, durum
    var k = $('urunKatman'), s = $('urunSayfa'), h = $('urunAd'); k.classList.remove('alt-sayfa', 'e3'); k.classList.add('pano'); s.className = 'kart tk-urun'; h.className = 'pano-tabela'; s.insertBefore(h, s.firstChild);
    $('urunNadir').insertAdjacentHTML('afterend', '<div class="tk-obek" id="tkUrun"></div>'); $('urunNot').className = 'pano-bilgi'; $('urunBasari').className = 'tk-obek';
    k = $('hrKatman'); k.classList.remove('alt-sayfa'); k.classList.add('pano'); $('hrSayfa').className = 'kart tk-bolum';
  })();
  SAYFA.urun = function (x) {
    var it = x.it, EK = window.KuyuEkonomi, G = window.KuyuGame, ates = G.cuzdan().ates, D5 = $('tkUrun'), kp = $('urunKapat'), al = $('urunAl'), n = $('urunNot'), dur = x.on || x.has || x.basari, sat = !dur && x.d.fiyat != null;
    if (x.basari) degisti = Date.now(); // çift dokunuş "Tamam"a gitmesin
    if (YIGIN.indexOf($('urunKatman')) < 0 && (document.activeElement === document.body || !gorunur(document.activeElement))) { var krt = [].filter.call(document.querySelectorAll('.ekran [data-urun="' + it.id + '"]'), gorunur)[0]; if (krt) krt.focus({ preventScroll: true }); } // "yeni" rozeti silinirken Market yeniden çizildi: kapanınca odak yeni karta dönsün
    delete $('urunKatman').dataset.harca; D5.hidden = !!x.basari; al.setAttribute('aria-label', ''); al.removeAttribute('aria-label');
    if (x.basari) $('urunBasari').innerHTML = durum(hlk('altin', sim('kanca')), tx('Alındı ve kuşanıldı'));
    else if (dur) { // sende: bakır halka ve tik; kuşanıldı: kanca altın halkada
      D5.innerHTML = durum(x.on ? hlk('altin', sim('kanca')) : hlk('bakir', TIK), tx(x.on ? 'Kuşanıldı' : 'Sende'), x.on ? '' : tx(it.tur === 'karakter' ? 'Aynı boyut ve hız, yalnız görünüş.' : it.tur === 'cerceve' || it.tur === 'rozet' ? 'Profilinde ve Kapışma kartında görünür.' : 'Kuşanınca oyunda da görünür.')); n.textContent = '';
    } else if (sat) {
      var f = x.d.fiyat, yet = ates >= f;
      D5.innerHTML = '<div class="tk-hesap"><span><small>' + tx('Fiyat') + '</small>' + para(f) + (f < it.fiyat ? '<s aria-label="' + tx('Eski fiyat {n}', { n: it.fiyat }) + '">' + it.fiyat + '</s>' : '') + '</span><span><small>' + tx('Bakiyen') + '</small>' + para(ates, yet ? '' : 'yetmez') + (yet ? '<small>' + tx('Alınca {n} kalır', { n: ates - f }) + '</small>' : '') + '</span></div>';
      if (yet) { al.textContent = tx('SATIN AL'); al.setAttribute('aria-label', tx('Al, {n} ateşböceği', { n: f })); $('urunKatman').dataset.harca = '1'; }
    } else { // kilitli: neden ve varsa ilerleme
      var ad = n.textContent, alt = '', c = null;
      if (it.isik) { var hedef = EK.ISIK[it.isik] || 1, top = Math.min(hedef, (G.save().cuzdan || {}).kazanilan || 0); ad = tx('Işık {n}. seviyede açılır', { n: it.isik }); alt = tx('{a} / {b} ateşböceği toplandı', { a: top, b: hedef }); c = Math.floor(top / hedef * 100); }
      if (it.sezon) ad = tx(it.pass === 'u' ? '{e} · ücretsiz şerit, {n}. basamak. Market\'te satılmaz.' : '{e} · sezon kartı, {n}. basamak. Market\'te satılmaz.', { e: tx(it.etkinlik), n: it.basamak });
      D5.innerHTML = durum(hlk('kul', sim('kilit')), ad, alt, c); n.textContent = '';
    }
    $('urunBakiye').hidden = true; al.hidden = !!(x.basari || x.on || (!dur && !sat)); // yapılacak bir şey yoksa sönük düğme yerine tek "Tamam"
    kp.className = al.hidden ? 'ana' : 'metin-btn'; kp.textContent = tx(al.hidden ? 'Tamam' : 'Vazgeç');
    TK.donat($('urunKatman'));
  };
  SAYFA.bolum = function (x) { // screens.js sayfayı her açılışta yeniden yazar: burada parçalar takımın satırına ve halkalarına geçer
    var s = $('hrSayfa'), h = $('hrAd'), ust = s.querySelector('.hr-s-ust'), bolge = s.querySelector('.hr-s-ad small').textContent, y = s.querySelector('.hr-s-yildiz'), kapi = s.querySelector('.pilot-kapi'), H5 = x.hal, o = document.createElement('div');
    if (!$('hrKatman').hidden) degisti = Date.now(); // açık sayfada başka bölüme geçildi
    h.className = 'pano-tabela'; s.insertBefore(h, s.firstChild); o.className = 'tk-obek';
    var kapali = H5 === 'kapi' || H5 === 'kilitli', e = { gecildi: 'Geçildi', siradaki: 'Sıradaki' }[H5];
    o.innerHTML = H5 === 'kapi' ? durum(hlk('kul', sim('kilit')), tx('{n} yıldız daha', { n: x.eksik }), tx('Bölüm {n}', { n: x.n }) + ' · ' + bolge, Math.floor(x.yildiz / x.gerek * 100)) :
      H5 === 'kilitli' ? durum(hlk('kul', sim('kilit')), tx('Sıradaki bölümün {n}', { n: x.sira }), tx('Bu bölüm {n} geçilince açılır', { n: x.n - 1 })) :
      durum(hlk(H5 === 'gecildi' ? 'bakir' : H5 === 'siradaki' ? 'altin' : 'bos', '<b>' + x.n + '</b>'), tx('Bölüm {n}', { n: x.n }), bolge);
    if (H5 === 'siradaki') s.querySelector('.hr-s-bilgi').remove(); // "Sıradaki" rozette yazıyor
    if (e) o.firstChild.insertAdjacentHTML('beforeend', '<span class="tk-rozet' + (H5 === 'siradaki' ? ' altin' : '') + '">' + (H5 === 'gecildi' ? TIK : '') + tx(e) + '</span>');
    s.insertBefore(o, ust); if (y && !kapali) s.insertBefore(y, ust); ust.remove();
    if (kapi) { kapi.querySelector('.pk-bas').remove(); kapi.className = 'pilot-kapi'; s.querySelector('#hrVazgec').className = 'ana'; s.querySelector('#hrVazgec').textContent = tx('Tamam'); }
    [].forEach.call(s.querySelectorAll('.hr-madalya'), function (m) { var i = m.querySelector('svg'), v = m.classList.contains('var'); m.removeAttribute('style'); if (!i) return; var k = document.createElement('span'); k.innerHTML = hlk(v ? 'bakir' : 'kul', v ? TIK : ''); k = k.firstChild; if (!v) { i.setAttribute('class', 'ik'); k.appendChild(i); } else i.remove(); m.insertBefore(k, m.firstChild); });
  };
  // ---------- Dilim 6: Yarışma, Kapışma, arkadaş odası, maçtan çık, yarış ödülleri. Mantık screens.js, game.js ve arkadas.js'te; sonuç kartı ve maç öncesi perde yalnız css ----------
  var GERIOK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.500 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="4.200" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function halkaDugme(yer, kapat) { yer.insertAdjacentHTML('afterbegin', '<button type="button" class="tk-kapat" aria-label="Kapat">' + CARPI + '</button>'); yer.firstChild.addEventListener('click', kapat); }
  function satirDugme(b, ikon, ad, alt) { b.className = 'tk-satir'; b.innerHTML = hlk('bos', sim(ikon)) + '<b>' + ad + '</b>' + OK; if (alt) b.querySelector('b').appendChild(alt); }
  // iki satırlı levha düğme: solda halka, ortada ad ve açıklama
  function levhaDugme(b, sinif, halka, L) { var y = document.createElement('span'); y.className = 'tk-2y'; L.forEach(function (e) { y.appendChild(e); }); while (b.firstChild) b.removeChild(b.firstChild); b.className = sinif; b.classList.add('tk-2'); b.appendChild(halka); b.appendChild(y); }
  (function () { // Kapışma: beş görünüm, tek askı. Köşe halkası kapatır, soldaki halka bir önceki görünüme döner
    var k = $('kapKatman'), s = $('kapSayfa'), B; k.classList.remove('alt-sayfa'); k.classList.add('pano'); s.className = 'kart tk-kap';
    halkaDugme(s, function () { PEN.kapKatman.kapat(); });
    ['kapSec', 'kapMod', 'kapArk', 'kapKod', 'kapEksikG'].forEach(function (id) { var g = $(id), h = g.querySelector('h2'), p = g.querySelector(':scope > p'); h.className = 'pano-tabela'; g.insertBefore(h, g.firstChild); if (p && !p.id) p.className = 'pano-bilgi'; });
    $('kapSec').querySelector('.kap-vs').remove(); $('kapKod').querySelector('.oda-kod-aski').remove(); $('kapKapat').hidden = $('kapEksikKapat').hidden = true;
    ['kapGeri', 'kapArkGeri', 'kapKodGeri'].forEach(function (id) { var b = $(id); b.className = 'tk-kapat tk-geri'; b.innerHTML = GERIOK; b.setAttribute('aria-label', 'Geri'); });
    B = $('kapSiradanBtn'); levhaDugme(B, 'ana', hlkE('bakir', 'oyna'), [$('kapSiradanAd'), B.querySelector('small')]);
    B = $('kapRankedBtn'); var r = $('kapRankRozet'), ad = document.createElement('b'), kl = hlkE('kul', 'kilit'); ad.textContent = 'Ranked'; r.className = 'tk-2r'; kl.classList.add('tk-2k');
    levhaDugme(B, 'pano-dugme', r, [ad, $('kapRankBilgi'), $('kapRankedAlt'), $('kapRankedIlerle')]); B.insertBefore(kl, r); $('kapRankBilgi').className = $('kapRankedIlerle').className = 'tk-2i';
    B = $('kapArkadasBtn'); var iki = B.querySelector('.ka-ik'), ay = B.querySelector('.ka-yazi'), ah = hlkE('bos', 'profil'); ah.textContent = ''; ah.appendChild(iki); levhaDugme(B, 'pano-dugme', ah, [ay.querySelector('b'), ay.querySelector('small')]); $('kapArkAski').className = 'tk-2a'; $('kapArkAski').textContent = ''; $('kapArkAski').appendChild(B);
    var sr = document.createElement('div'); sr.className = 'tk-serit'; [$('kapRankedBtn'), $('kapArkAski'), $('kapSiradanBtn')].forEach(function (e) { sr.appendChild(e); }); $('kapSec').querySelector('.kap-iki').remove(); $('kapSec').appendChild(sr);
    $('kapSiradanBtn').classList.add('tk-birincil'); $('kapRankedBtn').classList.add('tk-ikincil'); $('kapArkadasBtn').classList.add('tk-ikincil');
    $('kapModlar').className = 'tk-obek';
    var D6 = [$('odaKurBtn'), $('odaKatilBtn')]; $('odaKurBtn').className = $('odaKatilGit').className = 'ana'; $('odaKatilBtn').className = 'pano-dugme'; $('kapArk').querySelector('.oda-sec').remove();
    serit($('kapArk'), D6, k); serit($('kapKod'), [$('odaKatilGit')], k);
    var y = $('kapEksikG').querySelector('.kap-yonler'), al = [$('kapYonGunlukAlt'), $('kapYonHikayeAlt'), $('kapYonSiradan').querySelector('small')]; y.className = 'tk-obek';
    satirDugme($('kapYonGunluk'), 'gunluk', 'Günlük Kuyu', al[0]); satirDugme($('kapYonHikaye'), 'oyna', 'Hikâye', al[1]); satirDugme($('kapYonSiradan'), 'kanca', 'Sıradan kapışma', al[2]);
    $('kapEksikMetin').className = 'pano-bilgi'; $('kapEksikMetin').insertAdjacentHTML('beforebegin', '<div class="tk-obek" id="tkEksik"></div>');
  })();
  PEN.kapKatman = { esc: true, serit: false, kapat: function () { $('kapKapat').click(); }, karartma: false }; // karartmayı screens.js dinler
  var ONCE = 0; // Kapışma'da görünüm değişince aynı yere gelen ikinci dokunuş yeni görünümün düğmesine ya da karartmaya gitmesin
  document.addEventListener('click', function (e) { if (e.isTrusted && Date.now() - ONCE < 350 && $('kapKatman').contains(e.target) && !e.target.closest('.tk-kapat')) { e.stopPropagation(); e.preventDefault(); } }, true);
  SAYFA.kap = function (x) { var k = $('kapKatman'), h = $(x.g).querySelector('.pano-tabela'); if (!h.id) h.id = x.g + 'B'; k.setAttribute('aria-labelledby', h.id); if (!k.hidden && k._g && k._g !== x.g) { ONCE = Date.now(); k.scrollTop = 0; } k._g = x.g; };
  SAYFA.modlar = function () { // screens.js her açılışta yeniden yazar
    var L = [].map.call($('kapModlar').querySelectorAll('[data-mod]'), function (b) { var ik = { yaris: 'n_hiz', otuz: 'saat', su: 'n_su' }[b.dataset.mod], son = b.querySelector('.km-son'), y = b.querySelector('.km-yazi'), n = document.createElement('button');
      n.type = 'button'; n.className = 'tk-satir'; n.dataset.mod = b.dataset.mod; n.innerHTML = hlk('bos', sim(ik)) + '<b>' + y.querySelector('b').innerHTML + (son ? ' <span class="tk-rozet">' + son.innerHTML + '</span>' : '') + '<small>' + y.querySelector('small').innerHTML + '</small></b>' + OK; return n; });
    $('kapModlar').textContent = ''; L.forEach(function (n) { $('kapModlar').appendChild(n); });
  };
  SAYFA.eksik = function (x) { var A = x.A, g = A.bakiye + A.eksik; $('tkEksik').innerHTML = durum(hlk('kul', sim('altin')), tx('{a} / {b} altın', { a: A.bakiye, b: g }), $('kapEksikMetin').textContent, Math.floor(A.bakiye / g * 100)); $('kapEksikMetin').hidden = true; };

  // Sıralama: tek levha; yenileme halkası sağ üstte, kendi satırın altta tutunur
  levha('ekYarisma', function (q, koy) {
    var kr = $('kapSeritRanked'); $('kapSerit').querySelector('.kap-vs').remove(); $('kapSerit').insertBefore(kr, $('kapSeritSiradan')); // birincil sağda
    if (!$('yarisSerit').hidden) koy([$('yarisSerit')], 'yaris'); else $('ekYarisma').querySelector('.tk-eski').appendChild($('yarisSerit'));
    koy([$('kapSeritKap')], 'kap'); var sk = q('.sr-sekmeler'), not = q('.not'); sk.className = 'tk-sekmeler';
    koy([sk, $('tabloBilgi'), $('srKart')], 'lig'); koy([$('srDurum'), $('srPodyum'), $('tabloListe')], 'tablo'); koy([baslik('Sıralama nasıl işler', null, not)], 'nasil');
  });
  (function () { var e = $('ekYarisma'), ic = e.querySelector('.sayfa-ic'), y = $('tabloYenile'); ic.insertBefore($('srBen'), ic.querySelector('.tk-eski')); y.className = 'ps-geri tk-yenile'; y.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12.500a7 7 0 1 1-2.200-5.600" fill="none" stroke="currentColor" stroke-width="3.600" stroke-linecap="round"/><path d="M19.500 2.500v6h-6" fill="none" stroke="currentColor" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round"/></svg>'; })();
  var LIG_RENK = ['#e59a5c', '#d7e0e3', '#ffc43d', '#7fdcff', '#ffe066'];
  function kalkan(n) { return '<svg class="ik" viewBox="2 1.500 20 21" aria-hidden="true"><path d="M12 2.500l8 3v6.200c0 4.600-3.300 8.300-8 9.800-4.700-1.500-8-5.200-8-9.800V5.500z" fill="' + (LIG_RENK[n] || '#8b7a6c') + '" stroke="' + K + '" stroke-width="2"/><path d="M12 7l1.500 3.100 3.400.4-2.500 2.300.7 3.400L12 14.500l-3.100 1.700.7-3.400-2.500-2.300 3.400-.4z" fill="' + K + '"/></svg>'; }
  function deger(ust, ic, alt) { return '<span class="tk-dgr"><small>' + ust + '</small>' + ic + '<small>' + alt + '</small></span>'; }
  SAYFA.lig = function (x) { // üst kart: Haftalık'ta lig, Günlük'te bugünkü en iyi
    var k = $('srKart'), h = x.hf, d = x.di, sy = D ? D.sayi : String; k.className = 'tk-lig';
    if (h) k.innerHTML = '<div class="tk-satir">' + hlk('bos', kalkan(h.lig)) + '<b>' + tx(h.ligAd || 'Lig yok') + '<small>' + tx('Bu haftaki ligin') + '</small></b>' + deger(tx('Lig ödülü'), para(h.odul || 0), tx('pazartesi')) + '</div><span class="tk-cubuk" aria-hidden="true"><i style="width:' + Math.round(x.oran * 100) + '%"></i></span><p>' + (h.sonraki ? tx('{lig} ligine {p} puan', { lig: tx(h.sonraki.ad), p: sy(h.sonraki.puan - h.best) }) : tx('En üst lig')) + (h.best ? ' · ' + tx('en iyin {p}', { p: sy(h.best) }) : '') + '</p>';
    else k.innerHTML = '<div class="tk-satir">' + hlk(d.best ? 'bakir' : 'bos', sim('gunluk')) + '<b>' + x.en + '<small>' + tx('Bugünkü en iyin') + '</small></b>' + deger(tx('Deneme'), '<b>' + d.hak.kalan + '/' + d.hak.toplam + '</b>', tx('bugün')) + '</div><span class="tk-yz" role="img" aria-label="' + tx('{n} yıldız', { n: d.yildiz }) + '">' + [0, 1, 2].map(function (i) { return i < d.yildiz ? window.KuyuIkon.e('yildiz', 24) : window.KuyuIkon.e('yildiz', 24, { tur: 'd' }); }).join('') + '</span><p>' + tx(d.kural.ad) + ' · ' + tx(d.hedef.yazi) + (d.streak ? ' · ' + tx('{n} gün seri', { n: d.streak }) : '') + '</p>';
  };
  // Boş, yükleniyor, hata, kapalı ve çevrimdışı: ortak durumlar. Çevrimdışıyken bağlantı gelince kendiliğinden yeniden denenir
  var CEVRIM = null;
  TK.durumHtml = function (tur, metin) { return (tur === 'yukleniyor' ? '<span class="tk-bekle" aria-hidden="true"></span>' : hlk('kul', sim({ bos: 'yarisma', kapali: 'kilit' }[tur] || 'kanca'))) + '<p>' + metin + '</p>'; };
  SAYFA.tablo = function (x) {
    var d = $('srDurum'), t = x.tur, m = x.metin; CEVRIM = null; d.hidden = !t; d.textContent = ''; if (!t) return;
    if (t === 'hata' && window.navigator.onLine === false) { t = 'cevrimdisi'; m = tx('İnternet yok. Puanların bu cihazda durur; bağlantı gelince sıralama açılır.'); CEVRIM = x.dugme && x.dugme.fn; }
    d.className = (t === 'hata' || t === 'cevrimdisi' ? 'tk-hata' : 'tk-bos') + ' ' + t; d.setAttribute('role', 'status'); d.innerHTML = TK.durumHtml(t, tx(m));
    if (x.dugme) { var b = document.createElement('button'); b.type = 'button'; b.textContent = x.dugme.ad; b.addEventListener('click', x.dugme.fn); d.appendChild(b); }
  };
  window.addEventListener('online', function () { var f = CEVRIM; CEVRIM = null; if (f && !$('ekYarisma').hidden) f(); });

  // Yarış ödülleri (yalnız ?yaris=2): screens.js odulKur ve odulCiz'den sonra
  PEN.odulKatman = { esc: true, serit: false, kapat: function () { $('odulKapat').click(); }, karartma: false };
  SAYFA.oduller = function () {
    var k = $('odulKatman'), ic = $('odulIc'), s = k.querySelector('.kart');
    if (!k.classList.contains('pano')) { k.classList.remove('alt-sayfa'); k.classList.add('pano'); s.className = 'kart tk-odulk'; halkaDugme(s, function () { PEN.odulKatman.kapat(); }); $('odulBaslik').className = 'pano-tabela'; s.insertBefore($('odulBaslik'), s.firstChild); $('odulKapat').hidden = true; }
    var v = ic.querySelector('.yo-vitrin'), L = [].map.call(ic.querySelectorAll('.bugun-satir'), function (b) {
      var p = document.createElement('span'), y = b.querySelector('.bg-yazi'), t = b.classList.contains('tamam'); p.className = 'tk-plaka'; p.appendChild(b.querySelector('.yo-res'));
      var ad = y.querySelector('b'); ad.appendChild(y.querySelector('small')); y.remove(); var son = b.querySelector('.yo-say'); b.className = 'tk-satir'; b.textContent = ''; b.appendChild(p); b.appendChild(ad);
      if (t) b.insertAdjacentHTML('beforeend', '<span class="tk-sagh" role="img" aria-label="' + tx('kazanıldı') + '">' + hlk('bakir', TIK) + '</span>'); else if (son && son.textContent) { son.className = 'tk-rozet'; b.appendChild(son); } return b; });
    var n = ic.querySelector(':scope > .yo-not'), o = []; ic.textContent = ''; if (v) o.push(obek([v], 'vitrin')); o.push(obek(L)); o.forEach(function (e) { ic.appendChild(e); }); if (n) { n.className = 'pano-bilgi'; ic.appendChild(n); }
  };

  // Arkadaş odası: yükleniyor, durum kartları, bekleme odası. arkadas.js her değişiklikte #odaIc'i yeniden yazar, sonra burası askıya dizer
  $('odaPerde').classList.add('pano', 'tk-pen', 'tk-perde'); $('odaIc').className = 'kart tk-oda';
  var ODA_HAL = '', ODA_IK = { 'Oda bulunamadı': '?', 'Oda dolu': 'profil', 'Oda kapandı': 'saat', 'Biraz bekle': 'saat', 'Sürüm farkı': '!' };
  function odaKapat() { var A = window.KuyuArkadas; if (ODA_HAL === 'durum') A.vazgec(); else A.geri(); }
  PEN.odaPerde = { esc: true, odak: 'birincil', karartma: false, kapat: odaKapat };
  SAYFA.oda = function (x) {
    var p = $('odaPerde'), o = $('odaIc'), h = $('odaBaslik'), g = p.scrollTop, t; ODA_HAL = x.hal; h.className = 'pano-tabela'; o.insertBefore(h, o.firstChild);
    if (x.hal === 'durum') { t = o.querySelector('.oda-durum'); var ik = ODA_IK[x.bas] || 'kopuk', m = t.querySelector('p'), d = document.createElement('div'); d.className = 'tk-hata ' + (ik === 'kopuk' ? 'kopuk' : ''); d.innerHTML = ik === 'kopuk' ? '<span class="tk-kopuk" aria-hidden="true"></span>' : hlk('kul', ik.length > 1 ? sim(ik) : '<b>' + ik + '</b>'); if (m) d.appendChild(m); o.insertBefore(d, h.nextSibling); t.parentNode.remove(); }
    else if (x.hal === 'yukleniyor') { o.insertBefore($('odaCira'), h.nextSibling); o.querySelector('.kp-aski').remove(); $('odaVazgec').className = 'metin-btn'; }
    else {
      t = $('odaKodTab'); t.className = 'oda-kod tk-disi'; o.insertBefore(t, h.nextSibling); t.insertAdjacentHTML('beforebegin', '<small class="tk-kb">' + tx('Oda kodu') + '</small>'); o.querySelector('.kp-aski').remove();
      o.querySelector('.oda-modlar').classList.add('tk-sekmeler'); [].forEach.call(o.querySelectorAll('.oda-mod'), function (b) { b.classList.add('tk-disi'); }); [].forEach.call(o.querySelectorAll('.kp-civi'), function (e) { e.remove(); });
      var c = $('odaCik'), q = o.querySelector('.oda-sor'); if (c) c.hidden = true; // köşe halkası aynı işi yapar (arkadaş varken önce sorar)
      if (q) { [].forEach.call(o.querySelectorAll('.oda-dugmeler button'), function (b) { b.hidden = true; }); $('odaCikEvet').className = 'hs-tehlike'; $('odaCikHayir').className = 'ana'; q.className = 'oda-sor'; q.setAttribute('role', 'alertdialog'); }
      var su = $('odaSure'); if (su) o.insertBefore(su, q || o.querySelector('.oda-dugmeler'));
    }
    TK.donat(p); x = o.querySelector('.tk-kapat'); if (ODA_HAL === 'oda') x.setAttribute('aria-label', tx('Odadan çık')); x.hidden = ODA_HAL === 'yukleniyor' || !!o.querySelector('.oda-sor'); p.scrollTop = g;
  };
  var eskiGeri = TK.geri; TK.geri = function () { if (eskiGeri()) return true; if ($('odaPerde').hidden || ODA_HAL !== 'durum') return false; odaKapat(); return true; };

  // Maçtan çık?: maç durmaz, birincil "Maça dön". Oyun ekranının dışına alınır (Fener'in oyun içi kuralları değmesin); açıp kapatan game.js, izleyen burası
  (function () {
    var k = $('kapCik'), kart = k.querySelector('.kart'); document.body.appendChild(k); k.className = 'pano tk-pen tk-perde kap-cik'; $('kapDonBtn').className = 'ana'; $('kapCikBtn').className = 'hs-tehlike'; $('kapSiraBtn').className = 'pano-dugme';
    PEN.kapCik = { odak: 'birincil', karartma: false, kapat: function () { $('kapDonBtn').click(); } }; serit(kart, [$('kapDonBtn'), $('kapCikBtn'), $('kapSiraBtn')], k);
    new MutationObserver(function () { if (k.hidden) TK.kapandi(k); else TK.donat(k); }).observe(k, { attributes: true, attributeFilter: ['hidden'] });
  })();
  // Duraklatma (v0.99.164): aynı kabuk, düğmelerin sırası index.html'deki gibi. Kapanış hareketi sürerken koşu başladığı için arka plan hemen açılır
  (function () {
    var k = $('duraklat'), ana = $('durAna'), ayar = $('durAyar'), T = [['dMuzikBtn', 'Müzik', 'muzik'], ['dSesBtn', 'Ses', 'ses'], ['dTitresimBtn', 'Titreşim', 'titresim']], t = document.createElement('div');
    document.body.appendChild(k); k.className = 'pano tk-pen tk-perde duraklat';
    function dizi(yer, L) { var s = document.createElement('div'); s.className = 'tk-serit'; L.forEach(function (id, n) { var b = $(id); b.classList.add(yer === ana && !n ? 'tk-birincil' : 'tk-ikincil'); s.appendChild(b); }); yer.appendChild(s); }
    t.className = 'tk-tuslar'; T.forEach(function (x) { var b = $(x[0]), y = document.createElement('div'); y.className = 'tk-tus'; y.appendChild(b); y.insertAdjacentHTML('beforeend', '<b aria-hidden="true">' + tx(x[1]) + '</b>'); b.insertAdjacentHTML('beforeend', (x[2] === 'ses' ? ik('sesK') : '') + ik(x[2])); t.appendChild(y); });
    [].forEach.call(ayar.querySelectorAll('.ayar-satir'), function (e) { e.remove(); }); ayar.insertBefore(t, ayar.firstChild);
    dizi(ana, ['devamBtn', 'bastanBtn', 'anaMenuBtn']); dizi(ayar, ['dAyarGeri']);
    PEN.duraklat = { odak: 'birincil', karartma: false, serit: false, halka: false, kapat: function () { $('devamBtn').click(); } };
    new MutationObserver(function () {
      if (!k.hidden && !k.classList.contains('kapaniyor')) { if (YIGIN.indexOf(k) < 0) TK.donat(k); return; } if (YIGIN.indexOf(k) < 0) return; // donat sınıfı yeniden yazar: açık pencerede bir daha çağrılmaz
      TK.kapandi(k); if (!$('oyunEkrani').hidden && !YIGIN.length && $('katman').hidden) $('oyun').focus({ preventScroll: true }); // js/game.js tuvale odaklanmıştı ama o an etkisizdi
    }).observe(k, { attributes: true, attributeFilter: ['hidden', 'class'] });
    ['yeniTamam', 'skTamam'].forEach(function (id) { var b = $(id), s = document.createElement('div'); s.className = 'tk-kik'; b.parentNode.appendChild(s); s.appendChild(b); });
  })();
  TK.sayfa = function (ad, x) { SAYFA[ad](x); if (TK.his) TK.his.sayfa(ad); };
  EK.classList.add('tk-sayfa'); TK.ayar();
  // bölüm listesi (v0.99.163): başlık levhası ve ip çubuk ortak sınıflardan, süzgeç .tk-sekmeler; satırları js/screens.js yazar, biçimi css'te
  $('ekBolumler').classList.add('tk-sayfa'); $('ekBolumler').querySelector('.filtre').classList.add('tk-sekmeler');
  // ---------- alt panel (v0.99.161, Görev 70; Törehan 24/12: "3 · Halkalar, Oyna büyük"): beş ayrı halka, yazı yok; ad ekran okuyucuya aria-label ile ----------
  var ALT = { // 24 birim, tek kalınlıkta çizgi
    ekDolap: ['Market', '<path d="M5 9.5h14l-1.2 9.6a1.4 1.4 0 0 1-1.4 1.2H7.6a1.4 1.4 0 0 1-1.4-1.2z"/><path d="M8.6 9.5V8a3.4 3.4 0 0 1 6.8 0v1.5"/>'],
    ekKoleksiyon: ['Koleksiyon', '<path d="M8.6 4.2L3.6 6.8l1.9 4.1 2-.8v9.4h9v-9.4l2 .8 1.9-4.1-5-2.6a3.5 3.5 0 0 1-6.8 0z"/>'],
    ekAna: ['Oyna', '<path d="M8.4 5.2v13.6L19 12z" fill="currentColor"/>'],
    ekYarisma: ['Yarışma', '<path d="M7.6 4.2h8.8v5a4.4 4.4 0 0 1-8.8 0z"/><path d="M7.6 5.8H4.4c0 2.8 1.3 4.4 3.6 4.6M16.4 5.8h3.2c0 2.8-1.3 4.4-3.6 4.6M12 13.6v3.2M8.4 19.8c.3-2 1.6-3 3.6-3s3.3 1 3.6 3z"/>'],
    ekProfil: ['Profil', '<circle cx="12" cy="8.2" r="3.9"/><path d="M4.6 20c.6-4 3.4-6.1 7.4-6.1s6.8 2.1 7.4 6.1"/>'] };
  function cizgi(y) { return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">' + y + '</svg>'; }
  [].forEach.call(document.querySelectorAll('#altMenu [data-sekme]'), function (b) {
    var t = ALT[b.dataset.sekme], y = b.querySelector('span:not(.am-ik):not(.oz-kilit-ik)'); if (!t) return;
    b.setAttribute('aria-label', t[0]); if (y) y.hidden = true; // js/dil.js aria-label'i çevirir
    b.querySelector('.am-ik').innerHTML = cizgi(t[1]);
  });
  $('altMenu').classList.add('tk-alt');
  // ana ekranın yan halkaları (v0.99.162): aynı çizgi ailesi; Dolap, alt paneldeki Koleksiyon'la aynı simge
  var YAN = { yanGunluk: '<circle cx="12" cy="12" r="4"/><path d="M12 3.200v2M12 18.800v2M3.200 12h2M18.800 12h2M5.800 5.800l1.400 1.400M16.800 16.800l1.400 1.400M18.200 5.800l-1.400 1.400M7.200 16.800l-1.400 1.400"/>',
    yanHaftalik: '<path d="M19.600 14.400A8 8 0 0 1 9.600 4.400a8 8 0 1 0 10 10z"/>', eDolap: ALT.ekKoleksiyon[1],
    anaGorevBtn: '<rect x="5" y="5.200" width="14" height="14.600" rx="2.400"/><path d="M9 3.400v3.400M15 3.400v3.400M8.800 13.200l2.300 2.200 4.200-4.400"/>' };
  Object.keys(YAN).forEach(function (id) { var e = document.querySelector('#' + id + ' .e-daire'); if (e) e.innerHTML = cizgi(YAN[id]); });
  document.querySelectorAll('.katman-ust:not([hidden])').forEach(TK.donat); // açılışta (Google'dan dönüş) bu dosyadan önce açılmış pencere
})();
