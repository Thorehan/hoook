/* Hoook görsel dil 3. tur (Görev 16): Çıra'nın gerçek çizimi ve canlı sahne döngüsü.
   Çıra = js/karakter.js (window.KuyuKarakter) + gövdesi için oyunun kendi korCiz işlevi. korCiz game.js'in içinde ve dışa
   açık değil; burada game.js metni okunur, hexRgb…korCiz bölümü ayrılıp çalıştırılır (oyun koduna dokunulmaz).
   Okunamazsa (ör. dosyadan açıldıysa) aynı işlevin v0.99.72 kopyası kullanılır. */
(function (root) {
  'use strict';
  var KK = null, kaynak = 'yok';

  // --- yedek: game.js v0.99.72 korCiz kopyası (yalnız game.js okunamazsa) ---
  function yedekKor() {
    function hexRgb(h) { if (!h || h[0] !== '#') return null; var n = parseInt(h.length === 4 ? h[1] + h[1] + h[2] + h[2] + h[3] + h[3] : h.slice(1, 7), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
    function karis(a, b, k) { return [Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), Math.round(a[2] + (b[2] - a[2]) * k)]; }
    function rgbS(a, al) { return 'rgba(' + a[0] + ',' + a[1] + ',' + a[2] + ',' + (al == null ? 1 : al) + ')'; }
    return function korCiz(c, x, y, r, t, renk1, renk2, sade) {
      var a1 = hexRgb(renk1) || [242, 106, 58], a2 = hexRgb(renk2) || [184, 64, 27];
      var ic = karis(a1, [255, 236, 170], 0.62), sicak = karis(a1, [255, 210, 120], 0.35);
      var fl = 0.85 + 0.1 * Math.sin(t * 9.1) + 0.05 * Math.sin(t * 23.7);
      if (!sade) { var hg = c.createRadialGradient(x, y, r * 0.6, x, y, r * 2.3 * fl); hg.addColorStop(0, rgbS(sicak, 0.32)); hg.addColorStop(1, rgbS(sicak, 0)); c.fillStyle = hg; c.fillRect(x - r * 2.4, y - r * 2.4, r * 4.8, r * 4.8); }
      var fh = r * (1.05 + 0.22 * Math.sin(t * 7.3)), fw = r * 0.55, sw = Math.sin(t * 5.1) * r * 0.16;
      c.fillStyle = rgbS(karis(a1, [255, 190, 90], 0.5), 0.9);
      c.beginPath(); c.moveTo(x - fw, y - r * 0.55); c.quadraticCurveTo(x - fw * 0.6 + sw, y - r * 0.55 - fh * 0.7, x + sw * 1.6, y - r * 0.55 - fh); c.quadraticCurveTo(x + fw * 0.6 + sw, y - r * 0.55 - fh * 0.6, x + fw, y - r * 0.55); c.closePath(); c.fill();
      c.fillStyle = rgbS([255, 236, 170], 0.85);
      c.beginPath(); c.moveTo(x - fw * 0.45, y - r * 0.6); c.quadraticCurveTo(x + sw, y - r * 0.55 - fh * 0.55, x + sw * 1.3, y - r * 0.6 - fh * 0.62); c.quadraticCurveTo(x + fw * 0.3 + sw, y - r * 0.6 - fh * 0.3, x + fw * 0.45, y - r * 0.6); c.closePath(); c.fill();
      var kabuk = karis(a2, [28, 14, 10], 0.45);
      var g = c.createRadialGradient(x - r * 0.12, y - r * 0.15, r * 0.08, x, y, r * 1.02);
      g.addColorStop(0, rgbS(ic)); g.addColorStop(0.45, rgbS(a1)); g.addColorStop(0.85, rgbS(a2)); g.addColorStop(1, rgbS(kabuk));
      c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
      c.save(); if (!sade) { c.shadowColor = rgbS([255, 200, 110], 0.9); c.shadowBlur = r * 0.5; }
      c.strokeStyle = rgbS(karis(ic, [255, 250, 220], 0.4), 0.55 + 0.25 * fl); c.lineWidth = Math.max(0.9, r * 0.085); c.lineCap = 'round'; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(x - r * 0.78, y + r * 0.1); c.lineTo(x - r * 0.45, y + r * 0.28); c.lineTo(x - r * 0.52, y + r * 0.6);
      c.moveTo(x + r * 0.82, y - r * 0.05); c.lineTo(x + r * 0.5, y + r * 0.12); c.lineTo(x + r * 0.58, y + r * 0.42); c.moveTo(x - r * 0.1, y + r * 0.92); c.lineTo(x + r * 0.08, y + r * 0.66); c.stroke(); c.restore();
      if (!sade) { var nk = [[-0.5, 0.42, 0], [0.55, 0.3, 2.1], [0.05, 0.78, 4.2]]; for (var i = 0; i < nk.length; i++) { var q = nk[i], pa = 0.35 + 0.35 * Math.sin(t * 3.2 + q[2]); c.fillStyle = 'rgba(255,230,150,' + pa.toFixed(2) + ')'; c.beginPath(); c.arc(x + q[0] * r, y + q[1] * r, r * 0.11, 0, Math.PI * 2); c.fill(); } }
      c.fillStyle = 'rgba(255,255,255,0.12)'; c.beginPath(); c.arc(x - r * 0.34, y - r * 0.4, r * 0.2, 0, Math.PI * 2); c.fill();
    };
  }

  function korBul(metin) {
    var a = metin.indexOf('function hexRgb(h)'), b = metin.indexOf('function korCiz(');
    if (a < 0 || b < 0) return null;
    var m = /\r?\n  \}\r?\n/.exec(metin.slice(b)); if (!m) return null;
    try { return new Function(metin.slice(a, b + m.index + m[0].length) + '\nreturn korCiz;')(); } catch (e) { return null; }
  }
  var hazirP = null;
  function hazir() {
    if (hazirP) return hazirP;
    hazirP = new Promise(function (coz) {
      KK = root.KuyuKarakter || null;
      var bitir = function (kor, k) { kaynak = k; if (KK) KK.kur({ korCiz: function (c, x, y, r, t, r1, r2) { kor(c, x, y, r, t, r1, r2); } }); coz(kaynak); };
      if (!KK) { kaynak = 'karakter.js yüklenemedi'; coz(kaynak); return; }
      fetch('../../../js/game.js', { cache: 'no-store' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (m) {
        var k = korBul(m || ''); if (k) bitir(k, 'game.js korCiz (canlı okundu)'); else bitir(yedekKor(), 'korCiz kopyası (game.js okunamadı)');
      }).catch(function () { bitir(yedekKor(), 'korCiz kopyası (game.js okunamadı)'); });
    });
    return hazirP;
  }

  // Çıra'yı iple çiz. o: { ax, ay (ipin bağlandığı nokta), x, y (gövde merkezi), r, t, L (görünüm), bak, kirp, ip (renk), ipK (kalınlık) }
  var VARSAYILAN = { karakter: 'cira', atki: '#2fb3a6', atkiSekil: 'atki' };
  function cira(c, o) {
    if (o.ip !== false && o.ax != null) {
      c.save(); c.strokeStyle = o.ip || '#e9dcc0'; c.lineWidth = o.ipK || Math.max(1.5, o.r * 0.07); c.lineCap = 'round';
      c.beginPath(); c.moveTo(o.ax, o.ay); c.lineTo(o.x, o.y - o.r * 0.2); c.stroke(); c.restore();
    }
    if (KK) KK.ciz(c, o.x, o.y, o.r, o.t, o.L || VARSAYILAN, o.bak || null, null, { kirp: !!o.kirp });
    else { c.fillStyle = '#f26a3a'; c.beginPath(); c.arc(o.x, o.y, o.r, 0, 7); c.fill(); }
  }
  // göz kırpma: her ~3,4 sn'de 130 ms (faz kayık)
  function kirpar(t, faz) { var p = (t + (faz || 0)) % 3.4; return p > 3.27; }

  // --- canlı döngü: kayıtlı sahneler, görünür olanlar çizilir ---
  var SAHNELER = [];
  var dpr = Math.min(2, root.devicePixelRatio || 1);
  function ekle(s) {
    s.gorunur = true;
    if ('IntersectionObserver' in root && s.el) { new IntersectionObserver(function (en) { s.gorunur = en[0].isIntersecting; }, { rootMargin: '120px' }).observe(s.el); }
    SAHNELER.push(s); return s;
  }
  function boyutla(cv, w, h) {
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.width = w + 'px'; cv.style.height = h + 'px'; }
    var c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h); return c;
  }
  var calis = false;
  function dongu(now) {
    var t = now / 1000;
    for (var i = 0; i < SAHNELER.length; i++) { var s = SAHNELER[i]; if (s.gorunur || !s.ilkCizildi) { try { s.ciz(t); } catch (e) { console.error(e); } s.ilkCizildi = true; } }
    requestAnimationFrame(dongu);
  }
  function baslat() { if (!calis) { calis = true; requestAnimationFrame(dongu); } }

  // yumuşatma
  function sinir(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function kolay(x) { x = sinir(x); return 1 - Math.pow(1 - x, 3); }
  function yay(x) { x = sinir(x); return 1 - Math.exp(-6 * x) * Math.cos(x * 9); } // sönümlü salınımla yerine oturma (ölçek değil, yalnız konum)

  root.Sahne3 = { hazir: hazir, kaynak: function () { return kaynak; }, cira: cira, kirpar: kirpar, ekle: ekle, boyutla: boyutla, baslat: baslat, sinir: sinir, kolay: kolay, yay: yay, dpr: function () { return dpr; } };
})(window);
