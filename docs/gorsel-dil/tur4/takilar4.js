/* Hoook · Görev 19 B taslağı: takıların yeniden çizimi (atkı, madenci kaskı, silindir, taç, güneş gözlüğü).
   js/karakter.js'e dokunmaz; onun dışa açık ciz() işlevini katman katman çağırır, yeni takıları araya çizer.
   Ayrıntı düzeyi boya göre (sistem.md §11): r < 16 oyun (bugünkü çizim aynen), 16–50 ana ekran (iki ton, tek parlama),
   > 50 önizleme (ince iç çizgi, örgü, saçak, ikinci parlama yok). Kontur r * 0,11 ama en çok 4 px.
   Taşıma yolu: tur4/rapor.md §6 (BAS_CIZ ve YUZ_CIZ girdileri bu işlevlerle değişir, düz atkı ciz() içinde atki() olur).
   Tarayıcıda window.Takilar4. */
(function (root) {
  'use strict';
  var KONTUR = '#1a0f2e';
  // karakter.js v0.99.75 tablolarının kopyası (taşınınca karakter.js'in kendi tabloları kullanılır)
  var GOZ = { cira: -0.18, kibrit: -0.3, mum: -0.05, komur: -0.1, bocek: -0.3, ruh: -0.2, volkan: 0.05, yildiz: -0.02, anka: -0.25, buz: -0.22 };
  var BAS = { cira: -0.82, kibrit: -0.98, mum: -0.62, komur: -0.9, bocek: -0.88, ruh: -0.98, volkan: -0.72, yildiz: -0.95, anka: -0.82, buz: -1.12 };
  var ATKI = { cira: 0.18, kibrit: 0.5, mum: 0.42, komur: 0.3, bocek: 0.2, ruh: 0.3, volkan: 0.35, yildiz: 0.3, anka: 0.35, buz: 0.62 };
  var KOYU = 'rgba(26,15,46,.30)', ISIK = 'rgba(255,255,255,.42)';

  function bob(kim, t, r) { return kim === 'ruh' ? Math.sin(t * 3) * r * 0.08 : 0; }
  function kalinlik(r) { return Math.min(4, Math.max(1, r * 0.11)); }
  function ayrinti(r) { return r > 50 ? 2 : r >= 16 ? 1 : 0; }
  function cizgi(c, r, k) { c.lineWidth = kalinlik(r) * (k || 1); c.strokeStyle = KONTUR; c.lineJoin = 'round'; c.lineCap = 'round'; }
  function renkCoz(v, t) {
    if (v === 'gokkusagi') return 'hsl(' + Math.round((t * 1000) / 12 % 360) + ',85%,62%)';
    if (v === 'kuzey') { var K = [[95, 255, 176], [47, 211, 192], [143, 125, 255], [255, 122, 217]], f = (t * 1000 / 900 % 4 + 4) % 4, i = Math.floor(f), a = K[i], b = K[(i + 1) % 4], q = f - i; return 'rgb(' + [0, 1, 2].map(function (j) { return Math.round(a[j] + (b[j] - a[j]) * q); }).join(',') + ')'; }
    return v || '#2fb3a6';
  }
  function yuvarlakDortgen(c, x, y, w, h, rr) { c.beginPath(); c.moveTo(x + rr, y); c.arcTo(x + w, y, x + w, y + h, rr); c.arcTo(x + w, y + h, x, y + h, rr); c.arcTo(x, y + h, x, y, rr); c.arcTo(x, y, x + w, y, rr); c.closePath(); }
  // yolun içini kırparak gölge ya da ışık boyar (renk ne olursa olsun çalışır: gökkuşağı dahil)
  function icineBoya(c, yol, boya) { c.save(); yol(); c.clip(); boya(); c.restore(); }

  // ---------- atkı: gövdeye sarılan kıvrımlı bant, sağda düğüm, iki sarkan uç ----------
  function atki(c, x, y, r, t, renk, kim, d) {
    var a = y + (ATKI[kim] != null ? ATKI[kim] : 0.18) * r, w = 0.9 * r;
    if (d === 0) { c.fillStyle = renk; c.fillRect(x - r * 0.73, a, r * 1.45, r * 0.36); return; }
    function bant() { c.beginPath(); c.moveTo(x - w, a - 0.02 * r); c.quadraticCurveTo(x, a + 0.17 * r, x + w, a - 0.02 * r); c.lineTo(x + w * 0.96, a + 0.3 * r); c.quadraticCurveTo(x, a + 0.53 * r, x - w * 0.96, a + 0.3 * r); c.closePath(); }
    var kx = x + 0.48 * r, ky = a + 0.27 * r;
    function uc(ox, boy, gen, faz) {
      var sw = Math.sin(t * 2.3 + faz) * 0.07 * r, x0 = kx + ox * r, y0 = ky, x1 = x0 + 0.06 * r + sw, y1 = y0 + boy * r, g = gen * r;
      var yol = function () { c.beginPath(); c.moveTo(x0 - g * 0.5, y0); c.quadraticCurveTo(x0 - g * 0.45 + sw * 0.4, (y0 + y1) / 2, x1 - g * 0.5, y1); c.lineTo(x1 + g * 0.5, y1 + 0.04 * r); c.quadraticCurveTo(x0 + g * 0.6 + sw * 0.4, (y0 + y1) / 2, x0 + g * 0.5, y0); c.closePath(); };
      yol(); c.fillStyle = renk; c.fill();
      icineBoya(c, yol, function () { c.fillStyle = KOYU; c.fillRect(x0 + g * 0.08 + sw * 0.4, y0, g, (y1 - y0) + r * 0.1); });
      yol(); cizgi(c, r, 0.85); c.stroke();
      if (d === 2) { c.strokeStyle = KONTUR; c.lineWidth = kalinlik(r) * 0.45; c.beginPath(); for (var i = -1; i <= 1; i++) { c.moveTo(x1 + i * g * 0.3, y1 + 0.02 * r); c.lineTo(x1 + i * g * 0.32 + sw * 0.2, y1 + 0.13 * r); } c.stroke(); }
    }
    uc(-0.1, 0.5, 0.2, 1.3);
    bant(); c.fillStyle = renk; c.fill();
    // ikinci ton: alt kıvrım; ışık: üst kenarda ince çizgi
    icineBoya(c, bant, function () { c.fillStyle = KOYU; c.beginPath(); c.moveTo(x - w, a + 0.2 * r); c.quadraticCurveTo(x, a + 0.42 * r, x + w, a + 0.2 * r); c.lineTo(x + w, a + 0.6 * r); c.lineTo(x - w, a + 0.6 * r); c.closePath(); c.fill();
      if (d === 2) { c.strokeStyle = 'rgba(26,15,46,.16)'; c.lineWidth = r * 0.025; c.beginPath(); for (var i = -5; i <= 5; i++) { var px = x + i * r * 0.16; c.moveTo(px, a); c.lineTo(px + r * 0.02, a + 0.5 * r); } c.stroke(); } });
    c.strokeStyle = ISIK; c.lineWidth = r * 0.05; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - w * 0.72, a + 0.06 * r); c.quadraticCurveTo(x - w * 0.2, a + 0.17 * r, x + w * 0.1, a + 0.15 * r); c.stroke();
    bant(); cizgi(c, r); c.stroke();
    uc(0.12, 0.62, 0.22, 0);
    // düğüm
    c.fillStyle = renk; c.beginPath(); c.ellipse(kx, ky, 0.17 * r, 0.13 * r, -0.3, 0, 6.29); c.fill();
    c.fillStyle = KOYU; c.beginPath(); c.ellipse(kx + 0.04 * r, ky + 0.04 * r, 0.12 * r, 0.08 * r, -0.3, 0, 6.29); c.fill();
    c.beginPath(); c.ellipse(kx, ky, 0.17 * r, 0.13 * r, -0.3, 0, 6.29); cizgi(c, r, 0.85); c.stroke();
  }

  // ---------- madenci kaskı: iki tonlu kubbe, ortada sırt, kenar siperi, fener yuvası, tek parlama ----------
  function kask(c, x, y, r, t, d) {
    var lx = x, ly = y - 0.4 * r, nab = 0.9 + 0.1 * Math.sin(t * 2.2);
    var g = c.createRadialGradient(lx, ly, r * 0.05, lx, ly, r * 1.05 * nab); g.addColorStop(0, 'rgba(255,246,190,.55)'); g.addColorStop(1, 'rgba(255,246,190,0)');
    c.fillStyle = g; c.fillRect(lx - r * 1.1, ly - r * 1.1, r * 2.2, r * 2.2);
    function kubbe() { c.beginPath(); c.moveTo(x - 0.7 * r, y + 0.02 * r); c.bezierCurveTo(x - 0.72 * r, y - 0.5 * r, x - 0.4 * r, y - 0.74 * r, x, y - 0.74 * r); c.bezierCurveTo(x + 0.4 * r, y - 0.74 * r, x + 0.72 * r, y - 0.5 * r, x + 0.7 * r, y + 0.02 * r); c.closePath(); }
    kubbe(); c.fillStyle = '#ffc233'; c.fill();
    icineBoya(c, kubbe, function () { c.fillStyle = '#e8941d'; c.beginPath(); c.ellipse(x + 0.62 * r, y - 0.05 * r, 0.4 * r, 0.9 * r, 0, 0, 6.29); c.fill();
      if (d === 2) { c.fillStyle = '#ffd766'; c.fillRect(x - 0.06 * r, y - 0.8 * r, 0.12 * r, 0.3 * r); c.strokeStyle = 'rgba(26,15,46,.35)'; c.lineWidth = r * 0.02; c.strokeRect(x - 0.06 * r, y - 0.8 * r, 0.12 * r, 0.3 * r); } });
    kubbe(); cizgi(c, r); c.stroke();
    // siper
    yuvarlakDortgen(c, x - 0.86 * r, y - 0.06 * r, 1.72 * r, 0.19 * r, 0.095 * r); c.fillStyle = '#f0a826'; c.fill();
    icineBoya(c, function () { yuvarlakDortgen(c, x - 0.86 * r, y - 0.06 * r, 1.72 * r, 0.19 * r, 0.095 * r); }, function () { c.fillStyle = KOYU; c.fillRect(x - r, y + 0.04 * r, 2 * r, 0.2 * r); });
    yuvarlakDortgen(c, x - 0.86 * r, y - 0.06 * r, 1.72 * r, 0.19 * r, 0.095 * r); cizgi(c, r, 0.9); c.stroke();
    // fener yuvası ve camı
    yuvarlakDortgen(c, x - 0.21 * r, y - 0.55 * r, 0.42 * r, 0.32 * r, 0.09 * r); c.fillStyle = '#4a4160'; c.fill(); cizgi(c, r, 0.8); c.stroke();
    c.fillStyle = '#fffbe0'; c.beginPath(); c.arc(lx, ly, 0.13 * r, 0, 6.29); c.fill(); cizgi(c, r, 0.6); c.stroke();
    if (d === 2) { c.strokeStyle = '#ffd766'; c.lineWidth = r * 0.03; c.beginPath(); c.arc(lx, ly, 0.08 * r, 0, 6.29); c.stroke(); }
    // tek parlama (ışık sol üstten)
    c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(x - 0.38 * r, y - 0.5 * r, 0.15 * r, 0.07 * r, -0.75, 0, 6.29); c.fill();
  }

  // ---------- silindir: hafif yatık, iki tonlu tepe, kapak elipsi, kırmızı bant ve toka, siperin ön dudağı ----------
  function silindir(c, x, y, r, t, d) {
    c.save(); c.translate(x, y); c.rotate(-0.07 + Math.sin(t * 1.4) * 0.015);
    // siper (önce bütünü; tepe arka yarısını örter)
    c.beginPath(); c.ellipse(0, 0, 0.8 * r, 0.17 * r, 0, 0, 6.29); c.fillStyle = '#211b33'; c.fill(); cizgi(c, r, 0.9); c.stroke();
    if (d >= 1) { c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = r * 0.035; c.beginPath(); c.ellipse(0, 0, 0.72 * r, 0.12 * r, 0, Math.PI * 0.95, Math.PI * 1.45); c.stroke(); }
    function tepe() { c.beginPath(); c.moveTo(-0.42 * r, -0.03 * r); c.lineTo(-0.47 * r, -0.98 * r); c.quadraticCurveTo(0, -1.05 * r, 0.47 * r, -0.98 * r); c.lineTo(0.42 * r, -0.03 * r); c.quadraticCurveTo(0, 0.05 * r, -0.42 * r, -0.03 * r); c.closePath(); }
    tepe(); c.fillStyle = '#2d2643'; c.fill();
    icineBoya(c, tepe, function () {
      c.fillStyle = '#1b1629'; c.fillRect(0.16 * r, -1.1 * r, 0.4 * r, 1.2 * r);
      if (d >= 1) { c.fillStyle = 'rgba(255,255,255,.13)'; c.fillRect(-0.36 * r, -0.92 * r, 0.1 * r, 0.56 * r); }
      // bant
      c.fillStyle = '#e2392f'; c.fillRect(-0.6 * r, -0.36 * r, 1.2 * r, 0.22 * r);
      c.fillStyle = '#a8231c'; c.fillRect(-0.6 * r, -0.19 * r, 1.2 * r, 0.05 * r);
      c.strokeStyle = KONTUR; c.lineWidth = kalinlik(r) * 0.6; c.beginPath(); c.moveTo(-0.6 * r, -0.36 * r); c.lineTo(0.6 * r, -0.36 * r); c.moveTo(-0.6 * r, -0.14 * r); c.lineTo(0.6 * r, -0.14 * r); c.stroke();
      if (d === 2) { c.strokeStyle = '#ffd23f'; c.lineWidth = r * 0.045; c.strokeRect(-0.24 * r, -0.33 * r, 0.16 * r, 0.16 * r); }
    });
    tepe(); cizgi(c, r); c.stroke();
    c.beginPath(); c.ellipse(0, -0.985 * r, 0.47 * r, 0.085 * r, 0, 0, 6.29); c.fillStyle = '#3d3460'; c.fill(); cizgi(c, r, 0.8); c.stroke();
    c.restore();
  }

  // ---------- taç: halkanın iç yüzü arkada görünür, üç sivri uçta top, ortada yakut, yanlarda turkuaz, tek parlama ----------
  function tac(c, x, y, r, t, d) {
    c.save(); c.translate(x, y); c.rotate(Math.sin(t * 1.3) * 0.03);
    c.fillStyle = '#b67b1b'; c.beginPath(); c.ellipse(0, -0.2 * r, 0.56 * r, 0.12 * r, 0, Math.PI, 0); c.fill();
    function on() { c.beginPath(); c.moveTo(-0.62 * r, 0.04 * r); c.lineTo(-0.68 * r, -0.5 * r); c.lineTo(-0.33 * r, -0.25 * r); c.lineTo(0, -0.68 * r); c.lineTo(0.33 * r, -0.25 * r); c.lineTo(0.68 * r, -0.5 * r); c.lineTo(0.62 * r, 0.04 * r); c.quadraticCurveTo(0, 0.15 * r, -0.62 * r, 0.04 * r); c.closePath(); }
    on(); c.fillStyle = '#ffd23f'; c.fill();
    icineBoya(c, on, function () {
      c.fillStyle = '#e3a425'; c.fillRect(0.22 * r, -0.8 * r, 0.6 * r, 1 * r);
      c.fillStyle = '#f2b92b'; c.beginPath(); c.moveTo(-0.7 * r, -0.14 * r); c.quadraticCurveTo(0, -0.04 * r, 0.7 * r, -0.14 * r); c.lineTo(0.7 * r, 0.2 * r); c.lineTo(-0.7 * r, 0.2 * r); c.closePath(); c.fill();
      c.strokeStyle = KONTUR; c.lineWidth = kalinlik(r) * 0.55; c.beginPath(); c.moveTo(-0.7 * r, -0.14 * r); c.quadraticCurveTo(0, -0.04 * r, 0.7 * r, -0.14 * r); c.stroke();
    });
    on(); cizgi(c, r); c.stroke();
    // uçlardaki toplar
    [[-0.68, -0.5], [0, -0.68], [0.68, -0.5]].forEach(function (p) { c.fillStyle = '#fff0b0'; c.beginPath(); c.arc(p[0] * r, p[1] * r, 0.075 * r, 0, 6.29); c.fill(); cizgi(c, r, 0.6); c.stroke(); });
    // taşlar
    c.fillStyle = '#e2392f'; c.beginPath(); c.moveTo(0, -0.17 * r); c.lineTo(0.1 * r, -0.04 * r); c.lineTo(0, 0.08 * r); c.lineTo(-0.1 * r, -0.04 * r); c.closePath(); c.fill(); cizgi(c, r, 0.55); c.stroke();
    if (d >= 1) { [-0.38, 0.38].forEach(function (k) { c.fillStyle = '#35d0e8'; c.beginPath(); c.arc(k * r, -0.03 * r, 0.065 * r, 0, 6.29); c.fill(); cizgi(c, r, 0.5); c.stroke(); }); }
    if (d === 2) { c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(-0.03 * r, -0.08 * r, 0.025 * r, 0, 6.29); c.fill(); }
    // tek parlama: sol uçta ışık çizgisi
    c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = r * 0.05; c.lineCap = 'round'; c.beginPath(); c.moveTo(-0.55 * r, -0.36 * r); c.lineTo(-0.52 * r, -0.12 * r); c.stroke();
    c.restore();
  }

  // ---------- güneş gözlüğü: tek büyük göze göre yuvarlatılmış kare cam, iki tonlu çerçeve, eğik parlama ----------
  function gozluk(c, x, y, r, t, d) {
    var w = 0.53 * r, h = 0.47 * r;
    cizgi(c, r, 1.05); c.beginPath(); c.moveTo(x - w, y - 0.06 * r); c.lineTo(x - 0.97 * r, y - 0.16 * r); c.moveTo(x + w, y - 0.06 * r); c.lineTo(x + 0.97 * r, y - 0.16 * r); c.stroke();
    if (d >= 1) { c.strokeStyle = '#5a4d80'; c.lineWidth = kalinlik(r) * 0.4; c.stroke(); }
    yuvarlakDortgen(c, x - w, y - h, 2 * w, 2 * h, 0.36 * r); c.fillStyle = '#2a2140'; c.fill(); cizgi(c, r); c.stroke();
    var iw = w - 0.075 * r, ih = h - 0.075 * r, cam = function () { yuvarlakDortgen(c, x - iw, y - ih, 2 * iw, 2 * ih, 0.3 * r); };
    var g = c.createLinearGradient(x, y - ih, x, y + ih); g.addColorStop(0, '#54458a'); g.addColorStop(0.55, '#231a3e'); g.addColorStop(1, '#0e0a1b');
    cam(); c.fillStyle = g; c.fill();
    icineBoya(c, cam, function () {
      c.fillStyle = 'rgba(255,255,255,.30)'; c.beginPath(); c.moveTo(x - 0.42 * r, y - ih); c.lineTo(x - 0.16 * r, y - ih); c.lineTo(x - 0.5 * r, y + 0.2 * r); c.lineTo(x - 0.62 * r, y + 0.02 * r); c.closePath(); c.fill();
      if (d === 2) { c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.moveTo(x - 0.08 * r, y - ih); c.lineTo(x + 0.02 * r, y - ih); c.lineTo(x - 0.3 * r, y + 0.4 * r); c.lineTo(x - 0.4 * r, y + 0.4 * r); c.closePath(); c.fill(); }
    });
    if (d === 2) { cam(); c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = r * 0.018; c.stroke(); }
    if (d >= 1) { c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = r * 0.03; c.beginPath(); c.moveTo(x - w * 0.5, y - h + 0.03 * r); c.lineTo(x + w * 0.45, y - h + 0.03 * r); c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,.65)'; c.beginPath(); c.arc(x + 0.26 * r, y - 0.22 * r, 0.045 * r, 0, 6.29); c.fill();
  }

  var YENI_BAS = { kask: kask, silindir: silindir, tac: tac }, YENI_YUZ = { gozluk: gozluk };

  // ---------- birleşik çizim: KuyuKarakter.ciz ile aynı imza (katman yok) ----------
  // Sıra karakter.js ile aynı: arka (pelerin, kanat) → gövde → atkı → göz → yüz → baş.
  function ciz(c, x, y, r, t, L, bak, s) {
    var KK = root.KuyuKarakter; L = L || {}; s = s || {};
    if (!KK) return;
    var d = ayrinti(r);
    if (d === 0) { KK.ciz(c, x, y, r, t, L, bak, null, s); return; }
    var kim = KK.KARAKTERLER.indexOf(L.karakter) >= 0 ? L.karakter : 'cira';
    KK.ciz(c, x, y, r, t, L, bak, 'arka', s);
    KK.ciz(c, x, y, r, t, L, bak, 'govde', s);
    var yy = y + bob(kim, t, r);
    if (!L.atkiSekil || L.atkiSekil === 'atki') atki(c, x, yy, r, t, renkCoz(L.atki, t), kim, d);
    var nb = YENI_BAS[L.bas], ny = YENI_YUZ[L.yuz], eskiVar = (L.bas && !nb) || (L.yuz && !ny);
    var bx = bak ? bak.x : 0, byk = bak ? bak.y : -1, gy = yy + GOZ[kim] * r;
    if (eskiVar) {
      // yeniden çizilmeyen takı (bere, bıyık, monokl, maske, kulaklık, kayak gözlüğü): karakter.js çizer (gözle birlikte)
      KK.ciz(c, x, y, r, t, { karakter: L.karakter, govde: L.govde, govde2: L.govde2, ozgun: L.ozgun, atkiSekil: 'yok', bas: nb ? null : L.bas, yuz: ny ? null : L.yuz }, bak, 'ust', s);
    } else {
      c.fillStyle = '#fff'; c.beginPath(); c.arc(x + bx * r * 0.27, gy + byk * r * 0.18, r * 0.4, 0, 6.29); c.fill();
      c.lineWidth = Math.min(3, r * 0.06); c.strokeStyle = KONTUR; c.stroke();
      var px = x + bx * r * 0.45, py = gy + byk * r * 0.31;
      c.fillStyle = '#1a1210'; c.beginPath(); c.arc(px, py, r * 0.18, 0, 6.29); c.fill();
      if (d === 2) { c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(px - r * 0.06, py - r * 0.06, r * 0.045, 0, 6.29); c.fill(); }
      if (s.kirp) { var O = KK.OZGUN[kim] || KK.OZGUN.cira; c.fillStyle = (L.ozgun || !L.govde) ? O[1] : (L.govde2 || O[1]); c.fillRect(x + bx * r * 0.27 - r * 0.45, gy - r * 0.46 + byk * r * 0.18, r * 0.9, r * 0.45); }
    }
    if (ny) ny(c, x + bx * r * 0.2, gy + byk * r * 0.12, r, t, d);
    if (nb) nb(c, x, yy + BAS[kim] * r, r, t, d);
  }

  root.Takilar4 = { ciz: ciz, atki: atki, BAS: YENI_BAS, YUZ: YENI_YUZ, ayrinti: ayrinti, kalinlik: kalinlik, renkCoz: renkCoz, YENI: ['atki', 'kask', 'silindir', 'tac', 'gozluk'] };
})(window);
