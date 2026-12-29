// Hoook · görünüm sürümü (v0.99.73, görsel dil Aşama 1; docs/gorsel-dil/plan.md, sistem.md).
// Yeni görünüş öntanımlı: yazı tipleri pakette (fonts/), başlıklar Baloo 2, ikonlar E ailesi (js/ikon.js), belirteçler (css/arayuz.css).
// ?eski=1 eski görünüşü (Lilita One başlıklar + eski ikonlar) karşılaştırma için açar; sekme boyunca kalır
// (sessionStorage, ?su= ve ?firlat= gibi); ?eski=0 kapatır. Yalnız karşılaştırma içindir: eski modda Lilita One
// yalnız bu modda Google Fonts'tan yüklenir (yeni görünüşte Google'a hiçbir istek gitmez).
// <head> içinde, CSS'ten sonra yüklenir: <html> sınıfı ilk boyamadan önce konur.
(function () {
  var eski = false;
  try {
    var m = /[?&]eski=(1|0)(&|$)/.exec(location.search);
    if (m) { if (m[1] === '0') sessionStorage.removeItem('hoook.eski'); else sessionStorage.setItem('hoook.eski', '1'); }
    eski = sessionStorage.getItem('hoook.eski') === '1';
  } catch (e) { eski = false; }
  // Başlık (afiş) yazısı: yeni görünüşte Baloo 2 800; eskide Lilita One (tek ağırlık 400). Canvas yazıları da bunu kullanır.
  var AFIS = eski ? '"Lilita One", "Baloo 2", system-ui, sans-serif' : '"Baloo 2", system-ui, sans-serif';
  function afis(px) { return (eski ? '400 ' : '800 ') + px + 'px ' + AFIS; }
  if (eski) {
    document.documentElement.classList.add('eski');
    var l = document.createElement('link');
    l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Lilita+One&display=swap';
    document.head.appendChild(l);
  }
  // v0.99.82 (Aşama 4, oyun içi): ?eski=oyun yalnız oyun içini (HUD, duraklatma, kartlar) eski gösterir, ?eski=1 hepsini.
  // Yeni oyun içi görünüş <html class="oyun4"> altında (css/arayuz.css sonu), game.js ve ikon.js oyunEski'ye bakar.
  var oyunEski = eski || /[?&]eski=oyun(&|$)/.test(location.search);
  if (!oyunEski) document.documentElement.classList.add('oyun4');
  // v0.99.100 (Görev 33, Fener ışığı C), v0.99.137 (Görev 61, Törehan 23/12): Fener ışığı herkesin görünüşü. ?cila=0 bir önceki görünüşü
  // açar ve bu cihazda kalır (localStorage 'hoook.cila' = '0'; kayıttan ayrı, yedek kodu yalnız kuyu.v2'yi taşır), ?cila=1 Fener'e döner.
  // Fener'de <html class="cila"> ve css/cila.css yüklenir (kuralların hepsi html.cila altında); eskisinde dosya hiç yüklenmez.
  // ?eski=1 ile birlikte açılmaz. v0.99.137'den önce ?cila=0 iz bırakmazdı (kayıt silinirdi): o cihazlar da Fener görür.
  var cila = !eski, mc = /[?&]cila=(1|0)(&|$)/.exec(location.search);
  if (mc && mc[1] === '0') cila = false;
  try {
    if (mc) localStorage.setItem('hoook.cila', mc[1]);
    if (localStorage.getItem('hoook.cila') === '0') cila = false;
  } catch (e) { /* depo kapalı: adres geçerli, yoksa Fener */ }
  if (cila) {
    document.documentElement.classList.add('cila');
    if (!/[?&]ton=0(&|$)/.test(location.search)) document.documentElement.classList.add('ton'); // Görev 101-H: üç basamak kart tonu; ?ton=0 önceki tonlar
    // ayrıştırıcıya yazılır: arayuz.css'ten sonra gelir ve ilk boyamayı bekletir (sonradan eklenen bağlantıda bir kare eski görünüş kalabilirdi).
    // Dosya alınamazsa (kopan ağ, önbellekte yok) oyun bu açılışta bir önceki görünüşle çalışır; yarım Fener görünmez.
    var sv = /[?&]v=([\d.]+)/.exec((document.currentScript && document.currentScript.src) || '');
    document.write('<link rel="stylesheet" href="css/cila.css' + (sv ? '?v=' + sv[1] : '') + '" onerror="KuyuGorunum.cila=false;document.documentElement.classList.remove(\'cila\')">');
  }
  // v0.99.105 (Görev 34, docs/kanca2.md): ?kanca=2 yeni kanca kuralı denemesi (bu cihazda kalır, localStorage
  // 'hoook.kanca'), ?kanca=0 kapatır. ?suzul=N yumuşak düşüş sınırı (öntanımlı yok; sekme boyunca, sessionStorage). Okuyanlar: engine, game, online, oda, canli.
  // v0.99.108 (Görev 36, docs/hiz2.md): ?hiz=2 hız ve kombo denemesi (localStorage 'hoook.hiz'); kanca 2'yi de açar. ?hiz=0 (ya da
  // ?kanca=0) kapatır. ?h2=ad:deger,ad:deger değerleri dener (sekme boyunca, sessionStorage). Çevrimiçi kilidi ve ayrı kayıt kanca 2'nin.
  var kanca = false, suzul = null, hiz = false, h2 = null, yaris = false;
  try {
    var mk = /[?&]kanca=(2|0)(&|$)/.exec(location.search), ms = /[?&]suzul=(\d{1,4})(&|$)/.exec(location.search);
    if (mk) { if (mk[1] === '0') localStorage.removeItem('hoook.kanca'); else localStorage.setItem('hoook.kanca', '2'); }
    kanca = localStorage.getItem('hoook.kanca') === '2';
    if (ms) sessionStorage.setItem('hoook.suzul', ms[1]);
    suzul = sessionStorage.getItem('hoook.suzul');
    var mh = /[?&]hiz=(2|0)(&|$)/.exec(location.search), m2 = /[?&]h2=([a-zA-Z0-9:.,%]{0,300})(&|$)/.exec(location.search);
    if (mh && mh[1] === '2') localStorage.setItem('hoook.hiz', '2'); else if (mh || (mk && mk[1] === '0')) localStorage.removeItem('hoook.hiz');
    hiz = localStorage.getItem('hoook.hiz') === '2';
    if (m2) sessionStorage.setItem('hoook.h2', decodeURIComponent(m2[1]));
    h2 = sessionStorage.getItem('hoook.h2');
    if (hiz) kanca = true;
    // v0.99.110 (Görev 38, docs/yaris.md): ?yaris=2 tırmanma yarışı denemesi (localStorage 'hoook.yaris'); hız 2 ve kanca 2'yi de açar
    // (çevrimiçi kilidi ve ayrı kayıt onlarınki). ?yaris=0 kapatır. Giriş Yarışma sekmesinde.
    var my = /[?&]yaris=(2|0)(&|$)/.exec(location.search);
    if (my) { if (my[1] === '0') localStorage.removeItem('hoook.yaris'); else localStorage.setItem('hoook.yaris', '2'); }
    yaris = localStorage.getItem('hoook.yaris') === '2';
    if (yaris) { hiz = true; kanca = true; }
  } catch (e) {}
  // v0.99.199 (Görev 99, Törehan 27/12; önce v0.99.192 denemesi, docs/kural-acma.md): kanca 2'de halka işaretleri, boş yandaki × ve sıradaki halka
  // önizlemesi her yerde; nişan çizgisi yine yalnız Hikâye 1–6'da ve derslerde. Karşılaştırma: ?isaret=0 işaretleri de 1–6 ile derslerde bırakır (bu
  // cihazda kalır, localStorage 'hoook.isaret' = '0'), ?isaret=1 geri açar. Kanca 2 kapalıyken etkisi yok.
  var isaret = kanca;
  try {
    var mi = /[?&]isaret=(1|0)(&|$)/.exec(location.search);
    if (mi) { if (mi[1] === '1') localStorage.removeItem('hoook.isaret'); else localStorage.setItem('hoook.isaret', '0'); }
    isaret = kanca && localStorage.getItem('hoook.isaret') !== '0';
  } catch (e) {}
  // v0.99.141 (Görev 62 · 2c, docs/kalici-giris.md): ?giris=1 kalıcı girişi (Google'a bağlama, kaydın hesapta durması) bu cihazda açar
  // (localStorage 'hoook.giris'), ?giris=0 kapatır. Kapalıyken hiçbir ekranı görünmez, hesap uçlarına istek gitmez. Okuyan: js/hesap.js.
  var giris = false;
  try {
    var mg = /[?&]giris=(1|0)(&|$)/.exec(location.search);
    if (mg) { if (mg[1] === '0') localStorage.removeItem('hoook.giris'); else localStorage.setItem('hoook.giris', '1'); }
    giris = localStorage.getItem('hoook.giris') === '1';
  } catch (e) {}
  // v0.99.148 (Görev 66): ?takim=1 Askıda takımını (halka, kanca, ip; css/takim.css, js/takim.js) bu cihazda açar (localStorage 'hoook.takim'), ?takim=0 kapatır.
  // Fener'in üstünde çalışır (?cila=0'da açılmaz). Dosya alınamazsa bu açılışta Fener kalır; yarım takım görünmez.
  var takim = false;
  try {
    var mt = /[?&]takim=(1|0)(&|$)/.exec(location.search);
    if (mt) { if (mt[1] === '0') localStorage.removeItem('hoook.takim'); else localStorage.setItem('hoook.takim', '1'); }
    takim = cila && localStorage.getItem('hoook.takim') === '1';
  } catch (e) {}
  if (takim) {
    document.documentElement.classList.add('takim');
    document.write('<link rel="stylesheet" href="css/takim.css' + (sv ? '?v=' + sv[1] : '') + '" onerror="KuyuGorunum.takim=false;document.documentElement.classList.remove(\'takim\')">');
  }
  // v0.99.193 (Görev 94): kuralDeneme: ayrı kayıt, "deneme" etiketi, çevrimiçi kilidi ve deneme ödülü buna bakar (game, online, canli, hesap); bugün kanca 2'nin
  // kendisi, yeni kurallar herkese açılınca yalnız ?yaris=2. haber: kurallar asıl oyunda geçerliyken eski oyuncuya bir kez çıkan kart (screens.js → haberBak).
  var kuralDeneme = kanca, haber = hiz && !kuralDeneme;
  window.KuyuGorunum = { takim: takim, eski: eski, afis: afis, oyunEski: oyunEski, cila: cila, kanca: kanca, suzul: suzul, hiz: hiz, h2: h2, yaris: yaris, kuralDeneme: kuralDeneme, haber: haber, isaret: isaret, giris: giris };
})();
