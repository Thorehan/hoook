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
  window.KuyuGorunum = { eski: eski, afis: afis, oyunEski: oyunEski };
})();
