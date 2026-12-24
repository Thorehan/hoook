/* Mağaza simgesinin üç taslağı (Görev 83). Seçilen: b (Törehan, 25/12/2026). Oyun bu dosyayı yüklemez; tools/simge.py web, mağaza ve Android simgelerini T.b'den üretir.
   Izgara: mağaza karesi 0..1024. Zemin -256..1280 arasını doldurur: Android'in uyarlanır simgesi 108 birimin ortadaki 72'sini gösterir, 1024 = 72 birim.
   Güvenli alan 66 birim: ortada yarıçapı 469 olan daire; şekil bunun içinde durur, dışına yalnız ip taşar.
   Her taslak iki katman: zemin (dolu) ve şekil (saydam). Renkler js/ikon.js → CT, Çıra'nınkiler js/karakter.js. */
(function (root) {
  'use strict';
  var K = '#160c18', KREM = '#f8ead0', KEMIK = '#cdb48f', BAKIR = '#d9924b', BKOYU = '#8f4d20', BACIK = '#ffd199', KOR = '#f26a3a', KORK = '#b8401b', ATKI = '#2fb3a6', ATKIK = '#1b7f78', D = 26;
  function daire(x, y, r) { return 'M' + (x - r) + ' ' + y + 'a' + r + ' ' + r + ' 0 1 0 ' + 2 * r + ' 0a' + r + ' ' + r + ' 0 1 0 ' + -2 * r + ' 0z'; }
  function hat(d, renk, w, ek) { return '<path d="' + d + '" fill="none" stroke="' + renk + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round" ' + (ek || '') + '/>'; }
  function dolu(d, renk, ek) { return '<path d="' + d + '" fill="' + renk + '" ' + (ek || '') + '/>'; }
  function kont(d, w) { return hat(d, K, w || D * 2); } // kontur hep dışa: önce çizilir, dolgu üstüne gelir

  // Kalın halka: kontur, koyu alt, bakır, üstte ışık yayı
  function halka(x, y, r, w) {
    var a = r + w * 0.12, q = Math.PI / 180, yay = function (R, b, s) { return 'M' + (x + R * Math.cos(b * q)).toFixed(1) + ' ' + (y + R * Math.sin(b * q)).toFixed(1) + 'A' + R + ' ' + R + ' 0 0 1 ' + (x + R * Math.cos(s * q)).toFixed(1) + ' ' + (y + R * Math.sin(s * q)).toFixed(1); };
    return kont(daire(x, y, r), w + D * 2) + hat(daire(x, y, r), BKOYU, w) + hat(daire(x, y - w * 0.09, r), BAKIR, w * 0.8) + hat(yay(a, 205, 285), BACIK, w * 0.17);
  }
  // İp: iki ton, seyrek örgü çizgisi
  function ip(x, y1, y2, w) {
    var s = '', y, d = 'M' + x + ' ' + y1 + 'V' + y2;
    for (y = y1 + 20; y < y2 - 10; y += w * 1.25) s += 'M' + (x - w * 0.42) + ' ' + (y + w * 0.36) + 'L' + (x + w * 0.42) + ' ' + (y - w * 0.36);
    return hat(d, K, w + D * 2, 'style="stroke-linecap:butt"') + hat(d, KREM, w, 'style="stroke-linecap:butt"') + hat(s, KEMIK, w * 0.2);
  }
  // Çıra: gövde, alt gölge, sol üst ışık, atkı (uç sağda), tek göz. b: bakış yönü
  function cira(id, x, y, r, o) {
    var bx = o.bak[0], by = o.bak[1], gx = x + r * 0.04, gy = y - r * 0.2, e = r * 0.43, f = function (n) { return (n * r).toFixed(1); };
    var P = function (dx, dy) { return (x + dx * r).toFixed(1) + ' ' + (y + dy * r).toFixed(1) + ' '; };
    var alev = 'M' + P(-0.62, -0.62) + 'C' + P(-0.66, -1.12) + P(-0.2, -1.2) + P(0.06, -1.72) + 'C' + P(0.2, -1.36) + P(0.68, -1.2) + P(0.62, -0.62) + 'z';
    var bant = 'M' + P(-0.99, 0.2) + 'Q' + P(0, 0.52) + P(0.99, 0.2) + 'L' + P(0.9, 0.56) + 'Q' + P(0, 0.92) + P(-0.9, 0.56) + 'z';
    var uc = 'M' + P(0.62, 0.3) + 'C' + P(0.98, 0.44) + P(1.16, 0.3) + P(1.5, 0.42) + 'L' + P(1.38, 0.62) + 'L' + P(1.52, 0.86) + 'C' + P(1.16, 0.86) + P(0.98, 0.9) + P(0.6, 0.7) + 'z';
    return '<defs><clipPath id="' + id + 'g"><path d="' + daire(x, y, r) + '"/></clipPath></defs>' +
      (o.alev ? kont(alev) + dolu(alev, '#ffb03f') + dolu('M' + P(-0.28, -0.8) + 'C' + P(-0.3, -1.08) + P(-0.04, -1.12) + P(0.06, -1.38) + 'C' + P(0.14, -1.14) + P(0.34, -1.06) + P(0.3, -0.8) + 'z', '#fff0b0') : '') +
      (o.atkiUc === false ? '' : kont(uc) + dolu(uc, ATKIK)) + kont(daire(x, y, r)) +
      '<g clip-path="url(#' + id + 'g)">' + dolu(daire(x, y, r), KORK) + dolu(daire(x - r * 0.07, y - r * 0.11, r), KOR) + '</g>' +
      hat('M' + P(-0.74, -0.2) + 'A' + f(0.77) + ' ' + f(0.77) + ' 0 0 1 ' + P(-0.34, -0.69), '#ffb98a', r * 0.1) +
      '<g clip-path="url(#' + id + 'g)">' + hat(bant, K, D * 1.5) + dolu(bant, ATKI) + hat('M' + P(-0.86, 0.47) + 'Q' + P(0, 0.82) + P(0.86, 0.47), ATKIK, r * 0.13) + '</g>' + hat(daire(x, y, r + D * 0.3), K, D * 0.6) +
      dolu(daire(gx, gy, e), '#fff', 'stroke="' + K + '" stroke-width="' + D + '"') + dolu(daire(gx + bx * e * 0.42, gy + by * e * 0.42, e * 0.5), '#1a1210') + dolu(daire(gx + bx * e * 0.42 - e * 0.17, gy + by * e * 0.42 - e * 0.18, e * 0.14), '#fff');
  }
  function zemin(id, orta, kenar, cx, cy, r) {
    return '<defs><radialGradient id="' + id + 'z" gradientUnits="userSpaceOnUse" cx="' + cx + '" cy="' + cy + '" r="' + r + '"><stop offset="0" stop-color="' + orta[0] + '"/><stop offset=".5" stop-color="' + orta[1] + '"/><stop offset="1" stop-color="' + kenar + '"/></radialGradient></defs><path d="M-256-256h1536v1536h-1536z" fill="url(#' + id + 'z)"/>';
  }
  // Seyrek taş izi: kuyu duvarı, küçük boyda kaybolur
  function tas(renk) { return hat('M-256 170H250M774 170H1280M-256 512H120M904 512H1280M-256 854H230M794 854H1280M60-256V170M964-256V170M-60 170V512M1084 170V512M60 512V854M964 512V854', renk, 14); }

  var KANCA = 'M734 352V566a236 236 0 0 1-472 0', UC = 'M218 570C214 500 216 440 236 372 300 420 352 480 384 556L306 572z';
  var T = {
    a: { ad: 'Asılı Çıra', alt: 'Önceki simgenin yeni aileyle çizilmiş hâli',
      zemin: function (id) { return zemin(id, ['#a55a2c', '#5b2c25'], '#24121f', 512, 150, 1000) + tas('rgba(22,12,24,.28)'); },
      sekil: function (id) { return ip(560, -270, 130, 46) + '<g transform="rotate(13 560 214)">' + ip(560, 296, 500, 46) + cira(id, 560, 668, 226, { bak: [-0.05, -1] }) + '</g>' + halka(560, 214, 104, 64); } },
    b: { ad: 'Kuyunun ağzı', alt: 'Çıra halkanın içinden sana doğru çıkıyor',
      zemin: function (id) { return zemin(id, ['#a55a2c', '#5b2c25'], '#24121f', 512, 150, 1000) + tas('rgba(22,12,24,.28)'); },
      sekil: function (id) { return ip(512, -270, 150, 54) + dolu(daire(512, 530, 350), '#1b0e1a') + dolu(daire(512, 590, 270), '#5b2620') + halka(512, 530, 346, 104) + cira(id, 512, 586, 214, { bak: [0.25, -0.9], alev: true, atkiUc: false }); },
      // Tek renk (Android'in temalı simgesi): aynı çizgiler, kontur yerine boşluk
      tek: function (id) {
        var x = 512, y = 586, r = 214, P = function (dx, dy) { return (x + dx * r).toFixed(1) + ' ' + (y + dy * r).toFixed(1) + ' '; }, gx = x + r * 0.04, gy = y - r * 0.2, e = r * 0.43;
        var alev = 'M' + P(-0.62, -0.62) + 'C' + P(-0.66, -1.12) + P(-0.2, -1.2) + P(0.06, -1.72) + 'C' + P(0.2, -1.36) + P(0.68, -1.2) + P(0.62, -0.62) + 'z';
        return '<mask id="' + id + 't" maskUnits="userSpaceOnUse" x="-256" y="-256" width="1536" height="1536">' + hat('M512-270V150', '#fff', 54) + hat(daire(512, 530, 346), '#000', 104 + D * 2) + hat(daire(512, 530, 346), '#fff', 104) +
          hat(alev, '#000', D * 2) + hat(daire(x, y, r), '#000', D * 2) + dolu(alev, '#fff') + dolu(daire(x, y, r), '#fff') + hat('M' + P(-1.1, 0.4) + 'Q' + P(0, 0.86) + P(1.1, 0.4), '#000', D * 1.2) +
          dolu(daire(gx, gy, e), '#000') + dolu(daire(gx + 0.25 * e * 0.42, gy - 0.9 * e * 0.42, e * 0.5), '#fff') + '</mask><path d="M-256-256h1536v1536h-1536z" fill="#fff" mask="url(#' + id + 't)"/>'; } },
    c: { ad: 'Kancadaki kor', alt: 'Kanca Çıra’yı kucaklıyor',
      zemin: function (id) { return zemin(id, ['#a55a2c', '#5b2c25'], '#24121f', 490, 540, 900) + tas('rgba(22,12,24,.28)'); },
      sekil: function (id) {
        return '<g transform="translate(-10 20)">' + ip(734, -290, 170, 46) + kont(UC) + hat(KANCA, K, 88 + D * 2) + hat(KANCA, KEMIK, 88, 'style="stroke-linecap:butt"') + dolu(UC, KEMIK) + dolu('M241 576C238 512 242 462 254 420 300 452 340 500 362 548L306 576z', KREM) + hat('M724 320V566a226 226 0 0 1-452 0', KREM, 62, 'style="stroke-linecap:butt"') + halka(734, 240, 84, 56) + cira(id, 498, 548, 178, { bak: [0.7, -0.75], atkiUc: false }) + '</g>'; } }
  };
  var say = 0;
  // kat: 'zemin' | 'sekil' | 'tek' (yalnız b) | yok (zemin ve şekil). uyar: Android'in 108 birimlik tam tuvali
  function svg(t, o) {
    o = o || {}; var id = 'ms' + (++say), v = o.uyar ? '-256 -256 1536 1536' : '0 0 1024 1024', b = o.boy ? ' width="' + o.boy + '" height="' + o.boy + '"' : '';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + v + '"' + b + ' role="img" aria-label="' + T[t].ad + '">' + (o.kat === 'tek' ? T[t].tek(id) : (o.kat === 'sekil' ? '' : T[t].zemin(id)) + (o.kat === 'zemin' ? '' : T[t].sekil(id))) + '</svg>';
  }
  var api = { T: T, svg: svg };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.MagazaSimge = api;
})(typeof window !== 'undefined' ? window : this);
