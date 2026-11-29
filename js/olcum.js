// Hoook · performans ölçüm göstergesi (v0.99.2, İstişare 8 P0·3)
// Telefonda gerçek kare hızını görmek için: adrese ?olcum=1 ekle (bir kez yeter, açık kalır); kapatmak için ?olcum=0.
// Sol üstte küçük bir şerit: son 2 saniyenin kare hızı, en uzun kare ve takılma sayısı (50 ms'den uzun kare), hangi ekranda olduğun.
// Şeride dokununca ekran ekran özet (ortalama fps, en kötü %1, takılma) panoya kopyalanır; Törehan'a gönderilir.
// Kapalıyken hiçbir şey çalışmaz (tek bir localStorage okuması).
(function () {
  var ANAHTAR = 'kuyu.olcum', acik = false;
  try {
    var q = (location.search.match(/[?&]olcum=([01])/) || [])[1];
    if (q === '1') localStorage.setItem(ANAHTAR, '1');
    if (q === '0') localStorage.removeItem(ANAHTAR);
    acik = localStorage.getItem(ANAHTAR) === '1';
  } catch (e) { acik = /[?&]olcum=1/.test(location.search); }
  if (!acik) return;

  var serit = document.createElement('button');
  serit.type = 'button';
  serit.setAttribute('aria-label', 'Performans ölçümü: dokununca özet kopyalanır');
  serit.style.cssText = 'position:fixed;z-index:99999;left:6px;top:calc(6px + env(safe-area-inset-top,0px));min-height:0;padding:4px 8px;border-radius:8px;' +
    'background:rgba(10,8,20,.82);color:#fff;border:1px solid rgba(255,255,255,.25);font:600 11px/1.3 ui-monospace,Menlo,Consolas,monospace;' +
    'text-align:left;white-space:pre;pointer-events:auto;box-shadow:none;letter-spacing:0;text-shadow:none';
  function ekle() { if (document.body && !serit.parentNode) document.body.appendChild(serit); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ekle); else ekle();

  function ekranAdi() {
    var o = document.getElementById('oyunEkrani');
    if (o && !o.hidden) return 'oyun';
    var e = document.querySelector('.ekran:not([hidden])');
    return e ? e.id.replace(/^ek/, '') : '?';
  }
  var pencere = [], son = 0, ozet = {}, sonYaz = 0;
  function kare(now) {
    requestAnimationFrame(kare);
    if (document.hidden) { son = 0; return; }
    if (son) {
      var d = now - son, ad = ekranAdi();
      pencere.push([now, d]);
      var o = ozet[ad] || (ozet[ad] = { kare: 0, sure: 0, takilma: 0, uzun: [] });
      o.kare++; o.sure += d; if (d > 50) o.takilma++;
      o.uzun.push(d); if (o.uzun.length > 3000) o.uzun.splice(0, 1000);
    }
    son = now;
    while (pencere.length && now - pencere[0][0] > 2000) pencere.shift();
    if (now - sonYaz > 250 && pencere.length > 5) {
      sonYaz = now;
      var top = 0, enU = 0, tk = 0;
      pencere.forEach(function (p) { top += p[1]; if (p[1] > enU) enU = p[1]; if (p[1] > 50) tk++; });
      var fps = 1000 / (top / pencere.length);
      serit.textContent = ekranAdi() + '  ' + fps.toFixed(0) + ' fps\nen uzun ' + enU.toFixed(0) + ' ms · takılma ' + tk;
      serit.style.color = fps >= 50 ? '#8ef0a8' : fps >= 35 ? '#ffe066' : '#ff8a7a';
    }
  }
  requestAnimationFrame(kare);

  function rapor() {
    var satir = ['Hoook ölçüm · ' + (document.querySelector('.ek-surum') || {}).textContent,
      navigator.userAgent, 'ekran ' + screen.width + 'x' + screen.height + ' · pencere ' + innerWidth + 'x' + innerHeight + ' · dpr ' + (window.devicePixelRatio || 1)];
    Object.keys(ozet).forEach(function (ad) {
      var o = ozet[ad]; if (o.kare < 30) return;
      var s = o.uzun.slice().sort(function (a, b) { return b - a; }), y1 = s[Math.floor(s.length * 0.01)] || 0;
      satir.push(ad + ': ort ' + (1000 / (o.sure / o.kare)).toFixed(0) + ' fps · en kötü %1 ' + (1000 / y1).toFixed(0) + ' fps (' + y1.toFixed(0) + ' ms) · takılma ' + o.takilma + ' / ' + o.kare + ' kare');
    });
    return satir.join('\n');
  }
  serit.addEventListener('click', function (e) {
    e.stopPropagation();
    var r = rapor();
    function bildir(m) { var t = serit.textContent; serit.textContent = m; setTimeout(function () { serit.textContent = t; }, 1200); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(r).then(function () { bildir('özet kopyalandı'); }, function () { window.prompt('Özet', r); });
    else window.prompt('Özet', r);
  });
  window.KuyuOlcum = { rapor: rapor, ozet: ozet };
})();
