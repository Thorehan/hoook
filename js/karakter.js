/* Hoook — karakter ve takı çizimi (İstişare 4 Aşama 2, v0.76; takılar yeniden çizildi v0.99.79). Tarayıcıda window.KuyuKarakter.
   Bütün karakterler aynı boyutta ve aynı fizikle oynar; yalnız görünüş. Tek büyük göz Çıra'nın imzası, hepsinde ortak.
   Katmanlar: 'arka' (pelerin, kanat) → 'govde' (oyunda esneme dönüşüyle çizilir) → 'ust' (atkı, göz, yüz takısı, baş takısı).
   Ölçüler r (gövde yarıçapı) cinsinden; oyunda r = CFG.R (11), menüde daha büyük.
   L: ekonomi.gorunum() çıktısı { karakter, govde, govde2, ozgun, atki, atkiSekil, bas, yuz, ... }.
   Çıra'nın gövdesi oyundaki korCiz ile çizilir (kur({ korCiz, renk }) ile verilir). */
(function (root) {
  'use strict';
  var KONTUR = '#1a0f2e';
  var dis = { korCiz: null, renk: function (c) { return c; } };
  var ESKI = false; // ?eski=1: eski çizim (ayrıntı kademesi ve kontur sınırı yok)
  function kur(o) { if (o.korCiz) dis.korCiz = o.korCiz; if (o.renk) dis.renk = o.renk; if (o.eski != null) ESKI = !!o.eski; }

  // "Özgün" renk (Renk yuvasında Turuncu/Özgün seçiliyken) her karakterin kendi rengi: [ana, koyu]
  var OZGUN = {
    cira: ['#f26a3a', '#b8401b'], kibrit: ['#e2392f', '#8f1d2a'], mum: ['#f6efe2', '#d9c7a6'], komur: ['#ff6a2a', '#b8401b'],
    bocek: ['#fff36a', '#e0a800'], ruh: ['#8fe3ff', '#3a9fd0'], volkan: ['#ff5a2a', '#a8300f'], yildiz: ['#ffd23f', '#e09a00'], anka: ['#ffb03f', '#ff5a2a'],
    buz: ['#d8f3ff', '#5cc8ff'] // v0.99.60 aylık pass (Ocak 2027): buz feneri; ana cam, koyu alev
  };
  // gözün yeri (r cinsinden, gövde merkezine göre), baş takısının oturduğu yükseklik, atkının yüksekliği
  var GOZ = { cira: -0.18, kibrit: -0.3, mum: -0.05, komur: -0.1, bocek: -0.3, ruh: -0.2, volkan: 0.05, yildiz: -0.02, anka: -0.25, buz: -0.22 };
  var BAS = { cira: -0.82, kibrit: -0.98, mum: -0.62, komur: -0.9, bocek: -0.88, ruh: -0.98, volkan: -0.72, yildiz: -0.95, anka: -0.82, buz: -1.12 };
  var ATKI = { cira: 0.18, kibrit: 0.5, mum: 0.42, komur: 0.3, bocek: 0.2, ruh: 0.3, volkan: 0.35, yildiz: 0.3, anka: 0.35, buz: 0.62 };

  function hex(h) { var m = /^#?([0-9a-f]{6})$/i.exec(h || ''); if (!m) return [242, 106, 58]; var n = parseInt(m[1], 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function karis(a, b, k) { return [0, 1, 2].map(function (i) { return Math.round(a[i] + (b[i] - a[i]) * k); }); }
  function rgb(a, al) { return al == null ? 'rgb(' + a.join(',') + ')' : 'rgba(' + a.join(',') + ',' + al + ')'; }
  function renkler(L, kim) {
    var o = OZGUN[kim] || OZGUN.cira;
    if (L.ozgun || !L.govde || L.govde === 'gokkusagi') return { ana: o[0], koyu: o[1] };
    return { ana: L.govde, koyu: L.govde2 || rgb(karis(hex(L.govde), [20, 10, 30], 0.4)) };
  }
  // v0.99.79 (görsel dil Aşama 3): kontur r × 0,11 ama en çok 4 px. Ayrıntı kademesi d: r < 16 oyun içi (0, eski çizim aynen),
  // 16–50 ana ekran ve kartlar (1: iki ton, tek parlama), r > 50 önizleme (2: ince iç çizgi ve doku). docs/gorsel-dil/tur4/rapor.md §4
  function kalinlik(r) { var k = Math.max(1, r * 0.11); return ESKI ? k : Math.min(4, k); }
  function ayrinti(r) { return ESKI ? 0 : r > 50 ? 2 : r >= 16 ? 1 : 0; }
  function cizgi(c, r, k) { c.lineWidth = kalinlik(r) * (k || 1); c.strokeStyle = KONTUR; c.lineJoin = 'round'; c.lineCap = 'round'; }
  var KOYU = 'rgba(26,15,46,.30)', ISIK = 'rgba(255,255,255,.42)';
  function yuvarlakDortgen(c, x, y, w, h, rr) { c.beginPath(); c.moveTo(x + rr, y); c.arcTo(x + w, y, x + w, y + h, rr); c.arcTo(x + w, y + h, x, y + h, rr); c.arcTo(x, y + h, x, y, rr); c.arcTo(x, y, x + w, y, rr); c.closePath(); }
  // yolun içini kırparak gölge ya da ışık boyar (renk ne olursa olsun çalışır, gökkuşağı dahil)
  function icineBoya(c, yol, boya) { c.save(); yol(); c.clip(); boya(); c.restore(); }
  // v0.99.118 (Görev 45): yarışla kazanılan ödüllerin çizimleri js/odul-ciz.js'ten eklenir (yalnız ?yaris=2). EK_SIRT: { arka(c,x,y,r,t,renk,d), on(c,x,y,r,t,d,atkı yüksekliği,renk) }
  var EK_SIRT = {};
  function ekle(o) { var a; for (a in o.bas) BAS_CIZ[a] = o.bas[a]; for (a in o.yuz) YUZ_CIZ[a] = o.yuz[a]; for (a in o.cerceve) CERCEVE[a] = o.cerceve[a]; for (a in o.sirt) EK_SIRT[a] = o.sirt[a]; }
  function bob(kim, t, r) { return kim === 'ruh' ? Math.sin(t * 3) * r * 0.08 : 0; }
  function alevUcu(c, x, y, r, t, olcek) {
    var h = r * olcek * (1 + 0.15 * Math.sin(t * 8)), w = r * olcek * 0.42, sw = Math.sin(t * 5.3) * r * 0.08;
    c.fillStyle = '#ffb03f'; c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x - w * 0.5 + sw, y - h * 0.7, x + sw * 1.5, y - h); c.quadraticCurveTo(x + w * 0.5 + sw, y - h * 0.6, x + w, y); c.closePath(); c.fill();
    c.fillStyle = '#fff0b0'; c.beginPath(); c.moveTo(x - w * 0.45, y); c.quadraticCurveTo(x + sw, y - h * 0.5, x + sw, y - h * 0.62); c.quadraticCurveTo(x + w * 0.3, y - h * 0.3, x + w * 0.45, y); c.closePath(); c.fill();
  }
  function hale(c, x, y, r, renk, al) {
    var g = c.createRadialGradient(x, y, r * 0.5, x, y, r * 2.2);
    g.addColorStop(0, rgb(hex(renk), al)); g.addColorStop(1, rgb(hex(renk), 0));
    c.fillStyle = g; c.fillRect(x - r * 2.3, y - r * 2.3, r * 4.6, r * 4.6);
  }

  // ---------- gövdeler ----------
  var KOMUR_N = [0.95, 1.0, 0.88, 1.02, 0.92, 0.98, 0.86, 1.0];
  var GOVDE = {
    cira: function (c, x, y, r, t, R) { if (dis.korCiz) dis.korCiz(c, x, y, r, t, R.ana, R.koyu); else { c.fillStyle = R.ana; c.beginPath(); c.arc(x, y, r, 0, 6.29); c.fill(); } },
    kibrit: function (c, x, y, r, t, R) {
      hale(c, x, y - r * 0.4, r * 0.8, '#ffb03f', 0.22);
      alevUcu(c, x, y - r * 0.92, r, t, 0.8);
      cizgi(c, r); c.fillStyle = '#e8c48a';
      c.beginPath(); c.rect(x - r * 0.22, y + r * 0.25, r * 0.44, r * 1.1); c.fill(); c.stroke();
      c.fillStyle = R.ana; c.beginPath(); c.arc(x, y - r * 0.25, r * 0.78, 0, 6.29); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.28)'; c.beginPath(); c.arc(x - r * 0.25, y - r * 0.5, r * 0.22, 0, 6.29); c.fill();
    },
    mum: function (c, x, y, r, t, R) {
      hale(c, x, y - r * 1.1, r * 0.7, '#ffb03f', 0.25);
      cizgi(c, r); c.strokeStyle = KONTUR; c.beginPath(); c.moveTo(x, y - r * 0.62); c.lineTo(x, y - r * 0.85); c.stroke();
      alevUcu(c, x, y - r * 0.82, r, t, 0.9);
      var w = r * 0.72, ust = y - r * 0.62, alt = y + r * 0.98;
      cizgi(c, r); c.fillStyle = R.ana;
      c.beginPath(); c.moveTo(x - w, ust + r * 0.1); c.lineTo(x - w, alt - r * 0.15); c.quadraticCurveTo(x - w, alt, x - w + r * 0.15, alt); c.lineTo(x + w - r * 0.15, alt); c.quadraticCurveTo(x + w, alt, x + w, alt - r * 0.15); c.lineTo(x + w, ust + r * 0.1);
      c.quadraticCurveTo(x, ust - r * 0.12, x - w, ust + r * 0.1); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = R.koyu; // akan mum damlaları
      [[-0.45, 0.45], [0.1, 0.3], [0.48, 0.55]].forEach(function (d) { c.beginPath(); c.ellipse(x + d[0] * r, ust + d[1] * r, r * 0.12, r * 0.22, 0, 0, 6.29); c.fill(); });
    },
    komur: function (c, x, y, r, t, R) {
      var nb = 0.7 + 0.3 * Math.sin(t * 2.5);
      hale(c, x, y, r, R.ana, 0.18 * nb);
      cizgi(c, r); c.fillStyle = '#2e2624';
      c.beginPath(); KOMUR_N.forEach(function (k, i) { var a = i / 8 * 6.283 + 0.2, px = x + Math.cos(a) * r * k, py = y + Math.sin(a) * r * k; if (i) c.lineTo(px, py); else c.moveTo(px, py); }); c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = rgb(hex(R.ana), 0.6 + 0.4 * nb); c.lineWidth = r * 0.12;
      [[[-0.6, 0.2], [-0.25, 0.45], [0.05, 0.3]], [[0.3, 0.6], [0.5, 0.3], [0.75, 0.25]], [[-0.4, -0.6], [-0.15, -0.45]]].forEach(function (l) { c.beginPath(); l.forEach(function (q, i) { if (i) c.lineTo(x + q[0] * r, y + q[1] * r); else c.moveTo(x + q[0] * r, y + q[1] * r); }); c.stroke(); });
    },
    bocek: function (c, x, y, r, t, R) {
      var cirp = 0.55 + 0.45 * Math.abs(Math.sin(t * 16));
      cizgi(c, r); c.fillStyle = 'rgba(210,240,255,.75)';
      [-1, 1].forEach(function (s) { c.save(); c.translate(x + s * r * 0.55, y - r * 0.55); c.rotate(s * 0.55); c.scale(1, cirp); c.beginPath(); c.ellipse(0, 0, r * 0.62, r * 0.36, 0, 0, 6.29); c.fill(); c.stroke(); c.restore(); });
      hale(c, x, y + r * 0.55, r * 0.7, R.ana, 0.35);
      cizgi(c, r); var g = c.createRadialGradient(x, y + r * 0.5, r * 0.1, x, y + r * 0.55, r * 0.7);
      g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, R.ana); g.addColorStop(1, R.koyu);
      c.fillStyle = g; c.beginPath(); c.ellipse(x, y + r * 0.55, r * 0.62, r * 0.55, 0, 0, 6.29); c.fill(); c.stroke();
      c.fillStyle = '#3a2f78'; c.beginPath(); c.arc(x, y - r * 0.25, r * 0.7, 0, 6.29); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(x - r * 0.3, y - r * 0.85); c.lineTo(x - r * 0.5, y - r * 1.25); c.moveTo(x + r * 0.3, y - r * 0.85); c.lineTo(x + r * 0.5, y - r * 1.25); c.stroke();
      c.fillStyle = R.ana; [-0.5, 0.5].forEach(function (s) { c.beginPath(); c.arc(x + s * r, y - r * 1.27, r * 0.14, 0, 6.29); c.fill(); });
    },
    ruh: function (c, x, y, r, t, R) {
      y += bob('ruh', t, r);
      hale(c, x, y, r, R.ana, 0.3);
      cizgi(c, r); var g = c.createRadialGradient(x, y - r * 0.25, r * 0.1, x, y, r * 1.1);
      g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, R.ana); g.addColorStop(1, R.koyu);
      c.fillStyle = g; c.globalAlpha *= 0.92;
      c.beginPath(); c.arc(x, y - r * 0.15, r * 0.85, Math.PI, 0);
      var alt = y + r * 0.85, n = 3;
      c.lineTo(x + r * 0.85, alt);
      for (var i = n; i > 0; i--) { var x1 = x + r * 0.85 - (n - i + 0.5) * (1.7 * r / n), x2 = x + r * 0.85 - (n - i + 1) * (1.7 * r / n); c.quadraticCurveTo(x1, alt - r * (0.35 + 0.1 * Math.sin(t * 4 + i)), x2, alt); }
      c.closePath(); c.fill(); c.globalAlpha /= 0.92; c.stroke();
    },
    volkan: function (c, x, y, r, t, R) {
      hale(c, x, y - r * 0.6, r * 0.8, R.ana, 0.3);
      cizgi(c, r); c.fillStyle = '#4a3a33';
      c.beginPath(); c.moveTo(x - r * 1.0, y + r * 0.85); c.quadraticCurveTo(x - r * 0.95, y - r * 0.3, x - r * 0.45, y - r * 0.62); c.lineTo(x + r * 0.45, y - r * 0.62); c.quadraticCurveTo(x + r * 0.95, y - r * 0.3, x + r * 1.0, y + r * 0.85); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = R.ana; // lav taç ve akıntılar
      c.beginPath(); c.moveTo(x - r * 0.5, y - r * 0.58); c.quadraticCurveTo(x - r * 0.25, y - r * 0.95 - 0.06 * r * Math.sin(t * 5), x, y - r * 0.7); c.quadraticCurveTo(x + r * 0.25, y - r * 0.98, x + r * 0.5, y - r * 0.58); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(x - r * 0.35, y - r * 0.6); c.quadraticCurveTo(x - r * 0.42, y - r * 0.1, x - r * 0.28, y + r * 0.05); c.quadraticCurveTo(x - r * 0.18, y - r * 0.2, x - r * 0.1, y - r * 0.6); c.fill();
      for (var k = 0; k < 2; k++) { var ph = (t * 0.9 + k * 0.5) % 1; c.fillStyle = rgb(hex(R.ana), 1 - ph); c.beginPath(); c.arc(x + (k ? 0.2 : -0.15) * r, y - r * (0.9 + ph * 0.6), r * 0.09 * (1 - ph * 0.5), 0, 6.29); c.fill(); }
    },
    yildiz: function (c, x, y, r, t, R) {
      hale(c, x, y, r, R.ana, 0.32);
      cizgi(c, r); c.fillStyle = R.ana;
      c.beginPath(); for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.52 : r * 1.12; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.98); } c.closePath(); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.arc(x - r * 0.25, y - r * 0.3, r * 0.18, 0, 6.29); c.fill();
      var p = (t * 1.3) % 1; c.fillStyle = 'rgba(255,255,255,' + (1 - p) + ')'; c.beginPath(); c.arc(x + r * (0.9 + p * 0.4), y - r * (0.9 + p * 0.3), r * 0.1, 0, 6.29); c.fill();
    },
    anka: function (c, x, y, r, t, R) {
      hale(c, x, y, r, R.koyu, 0.25);
      var cirp = Math.sin(t * 9) * 0.25;
      cizgi(c, r); c.fillStyle = R.koyu;
      [-1, 1].forEach(function (s) { c.save(); c.translate(x + s * r * 0.8, y + r * 0.05); c.rotate(s * (0.3 + cirp)); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(s * r * 0.75, -r * 0.55, s * r * 0.55, r * 0.35); c.closePath(); c.fill(); c.stroke(); c.restore(); });
      [-0.3, 0, 0.3].forEach(function (d, i) { c.beginPath(); c.moveTo(x + d * r - r * 0.12, y - r * 0.8); c.quadraticCurveTo(x + d * r * 1.6, y - r * (1.35 + (i === 1 ? 0.2 : 0)), x + d * r + r * 0.12, y - r * 0.82); c.closePath(); c.fill(); c.stroke(); });
      c.fillStyle = R.ana; c.beginPath(); c.arc(x, y, r * 0.9, 0, 6.29); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,240,200,.6)'; c.beginPath(); c.ellipse(x, y + r * 0.4, r * 0.5, r * 0.35, 0, 0, 6.29); c.fill();
      cizgi(c, r); c.fillStyle = '#ffd23f'; c.beginPath(); c.moveTo(x - r * 0.16, y + r * 0.12); c.lineTo(x + r * 0.16, y + r * 0.12); c.lineTo(x, y + r * 0.36); c.closePath(); c.fill(); c.stroke();
    },
    // v0.99.60 aylık pass, Ocak 2027 "Buz Feneri" (docs/istisare-12-pass.md (c)): buzdan fener gövde, içinde mavi alev, altında sarkıtlar
    buz: function (c, x, y, r, t, R) {
      hale(c, x, y, r * 0.95, '#8fd6ff', 0.4);
      cizgi(c, r); c.fillStyle = '#4a5680';
      c.beginPath(); c.arc(x, y - r * 1.12, r * 0.28, Math.PI, 0); c.stroke();
      c.beginPath(); c.rect(x - r * 0.55, y - r * 1.02, r * 1.1, r * 0.26); c.fill(); c.stroke();
      c.fillStyle = R.ana; c.beginPath(); c.moveTo(x - r * 0.78, y - r * 0.76); c.lineTo(x + r * 0.78, y - r * 0.76); c.quadraticCurveTo(x + r * 1.05, y + r * 0.2, x + r * 0.7, y + r * 0.92); c.lineTo(x - r * 0.7, y + r * 0.92); c.quadraticCurveTo(x - r * 1.05, y + r * 0.2, x - r * 0.78, y - r * 0.76); c.closePath(); c.fill(); c.stroke();
      var h = r * (0.62 + 0.06 * Math.sin(t * 7)); c.fillStyle = R.koyu; c.beginPath(); c.moveTo(x - r * 0.32, y + r * 0.62); c.quadraticCurveTo(x - r * 0.3, y + r * 0.1, x, y + r * 0.62 - h); c.quadraticCurveTo(x + r * 0.3, y + r * 0.1, x + r * 0.32, y + r * 0.62); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.moveTo(x - r * 0.58, y - r * 0.6); c.lineTo(x - r * 0.38, y - r * 0.6); c.lineTo(x - r * 0.5, y + r * 0.35); c.lineTo(x - r * 0.66, y + r * 0.2); c.closePath(); c.fill();
      c.fillStyle = '#4a5680'; c.beginPath(); c.rect(x - r * 0.75, y + r * 0.86, r * 1.5, r * 0.24); c.fill(); cizgi(c, r); c.stroke();
      c.fillStyle = '#eefaff'; [-0.6, -0.2, 0.25, 0.6].forEach(function (k, i) { c.beginPath(); c.moveTo(x + k * r - r * 0.08, y + r * 1.1); c.lineTo(x + k * r, y + r * (1.32 + (i % 2) * 0.12)); c.lineTo(x + k * r + r * 0.08, y + r * 1.1); c.fill(); });
    }
  };

  // ---------- takılar ----------
  var BAS_CIZ = {
    bere: function (c, x, y, r) { cizgi(c, r); c.fillStyle = '#ff3b4e'; c.beginPath(); c.moveTo(x - r * 0.62, y); c.quadraticCurveTo(x - r * 0.6, y - r * 0.75, x, y - r * 0.78); c.quadraticCurveTo(x + r * 0.6, y - r * 0.75, x + r * 0.62, y); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#fff'; c.beginPath(); c.rect(x - r * 0.68, y - r * 0.12, r * 1.36, r * 0.24); c.fill(); c.stroke(); c.beginPath(); c.arc(x, y - r * 0.82, r * 0.17, 0, 6.29); c.fill(); c.stroke(); },
    kask: function (c, x, y, r, t) { cizgi(c, r); c.fillStyle = '#ffc233'; c.beginPath(); c.arc(x, y, r * 0.66, Math.PI, 0); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.rect(x - r * 0.8, y - r * 0.06, r * 1.6, r * 0.16); c.fill(); c.stroke();
      var g = c.createRadialGradient(x, y - r * 0.38, 1, x, y - r * 0.38, r * 0.8); g.addColorStop(0, 'rgba(255,250,200,.55)'); g.addColorStop(1, 'rgba(255,250,200,0)'); c.fillStyle = g; c.fillRect(x - r, y - r * 1.2, r * 2, r * 1.6);
      c.fillStyle = '#fffbe0'; c.beginPath(); c.arc(x, y - r * 0.38, r * 0.18, 0, 6.29); c.fill(); c.stroke(); },
    silindir: function (c, x, y, r) { cizgi(c, r); c.fillStyle = '#26203a'; c.beginPath(); c.ellipse(x, y, r * 0.78, r * 0.16, 0, 0, 6.29); c.fill(); c.stroke();
      c.beginPath(); c.rect(x - r * 0.45, y - r * 0.95, r * 0.9, r * 0.92); c.fill(); c.stroke(); c.fillStyle = '#e2392f'; c.fillRect(x - r * 0.45, y - r * 0.32, r * 0.9, r * 0.18); },
    // v0.99.60 (Ocak 2027 sezonu): kış kulaklığı; kemer başın üstünden, tüylü kulaklar iki yanda
    kulaklik: function (c, x, y, r) {
      c.lineCap = 'round'; c.lineWidth = r * 0.2; c.strokeStyle = KONTUR; c.beginPath(); c.arc(x, y + r * 0.62, r * 0.92, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
      c.lineWidth = r * 0.1; c.strokeStyle = '#5cc8ff'; c.beginPath(); c.arc(x, y + r * 0.62, r * 0.92, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
      [-1, 1].forEach(function (s) { var mx = x + s * r * 0.9, my = y + r * 0.72;
        c.fillStyle = '#f4f8ff'; c.beginPath(); for (var i = 0; i < 8; i++) { var a = i / 8 * 6.283, rr = r * (0.36 + (i % 2) * 0.05); c.lineTo(mx + Math.cos(a) * rr, my + Math.sin(a) * rr); } c.closePath(); c.fill(); cizgi(c, r); c.stroke();
        c.fillStyle = '#5cc8ff'; c.beginPath(); c.arc(mx, my, r * 0.17, 0, 6.29); c.fill(); });
    },
    tac: function (c, x, y, r) { cizgi(c, r); c.fillStyle = '#ffd23f'; c.beginPath(); c.moveTo(x - r * 0.6, y + r * 0.05); c.lineTo(x - r * 0.65, y - r * 0.55); c.lineTo(x - r * 0.3, y - r * 0.25); c.lineTo(x, y - r * 0.7); c.lineTo(x + r * 0.3, y - r * 0.25); c.lineTo(x + r * 0.65, y - r * 0.55); c.lineTo(x + r * 0.6, y + r * 0.05); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#35d0e8'; c.beginPath(); c.arc(x, y - r * 0.18, r * 0.12, 0, 6.29); c.fill(); }
  };
  var YUZ_CIZ = {
    gozluk: function (c, x, y, r) { cizgi(c, r); c.beginPath(); c.moveTo(x - r * 0.95, y - r * 0.1); c.lineTo(x - r * 0.45, y); c.moveTo(x + r * 0.95, y - r * 0.1); c.lineTo(x + r * 0.45, y); c.stroke();
      c.fillStyle = '#1a0f2e'; c.beginPath(); c.arc(x, y, r * 0.5, 0, 6.29); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(x - r * 0.18, y - r * 0.18, r * 0.14, r * 0.08, -0.6, 0, 6.29); c.fill(); },
    biyik: function (c, x, y, r) { cizgi(c, r); c.fillStyle = '#5a3a24'; var yy = y + r * 0.5;
      [-1, 1].forEach(function (s) { c.beginPath(); c.moveTo(x, yy); c.quadraticCurveTo(x + s * r * 0.35, yy - r * 0.2, x + s * r * 0.62, yy - r * 0.05); c.quadraticCurveTo(x + s * r * 0.4, yy + r * 0.16, x, yy + r * 0.08); c.closePath(); c.fill(); c.stroke(); }); },
    maske: function (c, x, y, r) { cizgi(c, r); c.fillStyle = '#e2392f'; c.beginPath(); c.rect(x - r * 0.95, y - r * 0.24, r * 1.9, r * 0.48); c.arc(x, y, r * 0.44, 0, 6.29, true); c.fill('evenodd'); c.beginPath(); c.rect(x - r * 0.95, y - r * 0.24, r * 1.9, r * 0.48); c.stroke(); },
    // v0.99.60 (Ocak 2027 sezonu): kayak gözlüğü; turuncudan mora geçen cam, göz camın arkasında okunur
    kayak: function (c, x, y, r) {
      cizgi(c, r); c.fillStyle = '#3b4fc4'; c.fillRect(x - r * 1.0, y - r * 0.12, r * 2.0, r * 0.24); c.strokeRect(x - r * 1.0, y - r * 0.12, r * 2.0, r * 0.24);
      var g = c.createLinearGradient(x - r * 0.6, y - r * 0.35, x + r * 0.6, y + r * 0.35); g.addColorStop(0, 'rgba(255,207,63,.82)'); g.addColorStop(0.55, 'rgba(255,122,58,.82)'); g.addColorStop(1, 'rgba(160,92,255,.82)');
      c.fillStyle = g; c.beginPath(); c.moveTo(x - r * 0.7, y - r * 0.32); c.quadraticCurveTo(x, y - r * 0.48, x + r * 0.7, y - r * 0.32); c.quadraticCurveTo(x + r * 0.82, y + r * 0.1, x + r * 0.55, y + r * 0.34); c.quadraticCurveTo(x, y + r * 0.18, x - r * 0.55, y + r * 0.34); c.quadraticCurveTo(x - r * 0.82, y + r * 0.1, x - r * 0.7, y - r * 0.32); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.65)'; c.beginPath(); c.ellipse(x - r * 0.32, y - r * 0.12, r * 0.18, r * 0.07, -0.3, 0, 6.29); c.fill();
    },
    monokl: function (c, x, y, r) { c.lineWidth = Math.max(1, r * 0.1); c.strokeStyle = '#ffc233'; c.beginPath(); c.arc(x, y, r * 0.47, 0, 6.29); c.stroke();
      c.lineWidth = Math.max(1, r * 0.05); c.beginPath(); c.moveTo(x + r * 0.45, y + r * 0.15); c.quadraticCurveTo(x + r * 0.7, y + r * 0.6, x + r * 0.5, y + r * 0.95); c.stroke(); }
  };
  // ---------- takılar, yeni çizim (v0.99.79, görsel dil Aşama 3) ----------
  // Yalnız d ≥ 1'de (r ≥ 16) çizilir, oyun içinde (r < 16) yukarıdaki eski çizim aynen kalır.
  // Kural: kontur en çok 4 px, iki ton (gölge sağ altta), tek parlama (ışık sol üstten), d = 2'de ince iç çizgi ve doku.
  // atkı: gövdeye sarılan kıvrımlı bant, sağda düğüm, iki sarkan uç (d = 2'de örgü ve saçak)
  function atki(c, x, y, r, t, renk, kim, d) {
    var a = y + (ATKI[kim] != null ? ATKI[kim] : 0.18) * r, w = 0.9 * r;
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
    icineBoya(c, bant, function () {
      c.fillStyle = KOYU; c.beginPath(); c.moveTo(x - w, a + 0.2 * r); c.quadraticCurveTo(x, a + 0.42 * r, x + w, a + 0.2 * r); c.lineTo(x + w, a + 0.6 * r); c.lineTo(x - w, a + 0.6 * r); c.closePath(); c.fill();
      if (d === 2) { c.strokeStyle = 'rgba(26,15,46,.16)'; c.lineWidth = r * 0.025; c.beginPath(); for (var i = -5; i <= 5; i++) { var px = x + i * r * 0.16; c.moveTo(px, a); c.lineTo(px + r * 0.02, a + 0.5 * r); } c.stroke(); }
    });
    c.strokeStyle = ISIK; c.lineWidth = r * 0.05; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - w * 0.72, a + 0.06 * r); c.quadraticCurveTo(x - w * 0.2, a + 0.17 * r, x + w * 0.1, a + 0.15 * r); c.stroke();
    bant(); cizgi(c, r); c.stroke();
    uc(0.12, 0.62, 0.22, 0);
    c.fillStyle = renk; c.beginPath(); c.ellipse(kx, ky, 0.17 * r, 0.13 * r, -0.3, 0, 6.29); c.fill();
    c.fillStyle = KOYU; c.beginPath(); c.ellipse(kx + 0.04 * r, ky + 0.04 * r, 0.12 * r, 0.08 * r, -0.3, 0, 6.29); c.fill();
    c.beginPath(); c.ellipse(kx, ky, 0.17 * r, 0.13 * r, -0.3, 0, 6.29); cizgi(c, r, 0.85); c.stroke();
  }
  var BAS_YENI = {
    // bere: örme kubbe, kıvrık kenar, tüylü ponpon
    bere: function (c, x, y, r, t, d) {
      var kubbe = function () { c.beginPath(); c.moveTo(x - 0.62 * r, y); c.bezierCurveTo(x - 0.64 * r, y - 0.52 * r, x - 0.36 * r, y - 0.8 * r, x, y - 0.8 * r); c.bezierCurveTo(x + 0.36 * r, y - 0.8 * r, x + 0.64 * r, y - 0.52 * r, x + 0.62 * r, y); c.closePath(); };
      kubbe(); c.fillStyle = '#ff3b4e'; c.fill();
      icineBoya(c, kubbe, function () {
        c.fillStyle = KOYU; c.beginPath(); c.ellipse(x + 0.62 * r, y - 0.1 * r, 0.38 * r, 0.9 * r, 0, 0, 6.29); c.fill();
        if (d === 2) { c.strokeStyle = 'rgba(26,15,46,.2)'; c.lineWidth = r * 0.025; c.beginPath(); for (var i = -3; i <= 3; i++) { c.moveTo(x + i * 0.17 * r, y); c.quadraticCurveTo(x + i * 0.12 * r, y - 0.5 * r, x + i * 0.04 * r, y - 0.8 * r); } c.stroke(); }
      });
      kubbe(); cizgi(c, r); c.stroke();
      var kv = function () { yuvarlakDortgen(c, x - 0.7 * r, y - 0.14 * r, 1.4 * r, 0.28 * r, 0.12 * r); };
      kv(); c.fillStyle = '#f6f0e6'; c.fill();
      icineBoya(c, kv, function () {
        c.fillStyle = 'rgba(26,15,46,.16)'; c.fillRect(x - r, y + 0.03 * r, 2 * r, 0.2 * r);
        if (d === 2) { c.strokeStyle = 'rgba(26,15,46,.2)'; c.lineWidth = r * 0.025; c.beginPath(); for (var i = -5; i <= 5; i++) { c.moveTo(x + i * 0.13 * r, y - 0.14 * r); c.lineTo(x + i * 0.13 * r, y + 0.14 * r); } c.stroke(); }
      });
      kv(); cizgi(c, r, 0.9); c.stroke();
      var px = x + Math.sin(t * 2) * 0.03 * r, py = y - 0.84 * r, pr = 0.19 * r;
      var pon = function () { c.beginPath(); for (var i = 0; i < 12; i++) { var a = i / 12 * 6.283, rr = pr * (i % 2 ? 0.86 : 1.06); c.lineTo(px + Math.cos(a) * rr, py + Math.sin(a) * rr); } c.closePath(); };
      pon(); c.fillStyle = '#fbf6ee'; c.fill();
      icineBoya(c, pon, function () { c.fillStyle = 'rgba(26,15,46,.18)'; c.beginPath(); c.arc(px + pr * 0.55, py + pr * 0.55, pr, 0, 6.29); c.fill(); });
      pon(); cizgi(c, r, 0.8); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(x - 0.34 * r, y - 0.5 * r, 0.14 * r, 0.06 * r, -0.8, 0, 6.29); c.fill();
    },
    // madenci kaskı: iki tonlu kubbe, kenar siperi, fener yuvası, tek parlama
    kask: function (c, x, y, r, t, d) {
      var lx = x, ly = y - 0.4 * r, nab = 0.9 + 0.1 * Math.sin(t * 2.2);
      var g = c.createRadialGradient(lx, ly, r * 0.05, lx, ly, r * 1.05 * nab); g.addColorStop(0, 'rgba(255,246,190,.55)'); g.addColorStop(1, 'rgba(255,246,190,0)');
      c.fillStyle = g; c.fillRect(lx - r * 1.1, ly - r * 1.1, r * 2.2, r * 2.2);
      var kubbe = function () { c.beginPath(); c.moveTo(x - 0.7 * r, y + 0.02 * r); c.bezierCurveTo(x - 0.72 * r, y - 0.5 * r, x - 0.4 * r, y - 0.74 * r, x, y - 0.74 * r); c.bezierCurveTo(x + 0.4 * r, y - 0.74 * r, x + 0.72 * r, y - 0.5 * r, x + 0.7 * r, y + 0.02 * r); c.closePath(); };
      kubbe(); c.fillStyle = '#ffc233'; c.fill();
      icineBoya(c, kubbe, function () {
        c.fillStyle = '#e8941d'; c.beginPath(); c.ellipse(x + 0.62 * r, y - 0.05 * r, 0.4 * r, 0.9 * r, 0, 0, 6.29); c.fill();
        if (d === 2) { c.fillStyle = '#ffd766'; c.fillRect(x - 0.06 * r, y - 0.8 * r, 0.12 * r, 0.3 * r); c.strokeStyle = 'rgba(26,15,46,.35)'; c.lineWidth = r * 0.02; c.strokeRect(x - 0.06 * r, y - 0.8 * r, 0.12 * r, 0.3 * r); }
      });
      kubbe(); cizgi(c, r); c.stroke();
      var siper = function () { yuvarlakDortgen(c, x - 0.86 * r, y - 0.06 * r, 1.72 * r, 0.19 * r, 0.095 * r); };
      siper(); c.fillStyle = '#f0a826'; c.fill();
      icineBoya(c, siper, function () { c.fillStyle = KOYU; c.fillRect(x - r, y + 0.04 * r, 2 * r, 0.2 * r); });
      siper(); cizgi(c, r, 0.9); c.stroke();
      yuvarlakDortgen(c, x - 0.21 * r, y - 0.55 * r, 0.42 * r, 0.32 * r, 0.09 * r); c.fillStyle = '#4a4160'; c.fill(); cizgi(c, r, 0.8); c.stroke();
      c.fillStyle = '#fffbe0'; c.beginPath(); c.arc(lx, ly, 0.13 * r, 0, 6.29); c.fill(); cizgi(c, r, 0.6); c.stroke();
      if (d === 2) { c.strokeStyle = '#ffd766'; c.lineWidth = r * 0.03; c.beginPath(); c.arc(lx, ly, 0.08 * r, 0, 6.29); c.stroke(); }
      c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(x - 0.38 * r, y - 0.5 * r, 0.15 * r, 0.07 * r, -0.75, 0, 6.29); c.fill();
    },
    // silindir: hafif yatık, iki tonlu tepe, kapak elipsi, kırmızı bant (d = 2'de toka)
    silindir: function (c, x, y, r, t, d) {
      c.save(); c.translate(x, y); c.rotate(-0.07 + Math.sin(t * 1.4) * 0.015);
      c.beginPath(); c.ellipse(0, 0, 0.8 * r, 0.17 * r, 0, 0, 6.29); c.fillStyle = '#211b33'; c.fill(); cizgi(c, r, 0.9); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = r * 0.035; c.beginPath(); c.ellipse(0, 0, 0.72 * r, 0.12 * r, 0, Math.PI * 0.95, Math.PI * 1.45); c.stroke();
      var tepe = function () { c.beginPath(); c.moveTo(-0.42 * r, -0.03 * r); c.lineTo(-0.47 * r, -0.98 * r); c.quadraticCurveTo(0, -1.05 * r, 0.47 * r, -0.98 * r); c.lineTo(0.42 * r, -0.03 * r); c.quadraticCurveTo(0, 0.05 * r, -0.42 * r, -0.03 * r); c.closePath(); };
      tepe(); c.fillStyle = '#2d2643'; c.fill();
      icineBoya(c, tepe, function () {
        c.fillStyle = '#1b1629'; c.fillRect(0.16 * r, -1.1 * r, 0.4 * r, 1.2 * r);
        c.fillStyle = 'rgba(255,255,255,.13)'; c.fillRect(-0.36 * r, -0.92 * r, 0.1 * r, 0.56 * r);
        c.fillStyle = '#e2392f'; c.fillRect(-0.6 * r, -0.36 * r, 1.2 * r, 0.22 * r);
        c.fillStyle = '#a8231c'; c.fillRect(-0.6 * r, -0.19 * r, 1.2 * r, 0.05 * r);
        c.strokeStyle = KONTUR; c.lineWidth = kalinlik(r) * 0.6; c.beginPath(); c.moveTo(-0.6 * r, -0.36 * r); c.lineTo(0.6 * r, -0.36 * r); c.moveTo(-0.6 * r, -0.14 * r); c.lineTo(0.6 * r, -0.14 * r); c.stroke();
        if (d === 2) { c.strokeStyle = '#ffd23f'; c.lineWidth = r * 0.045; c.strokeRect(-0.24 * r, -0.33 * r, 0.16 * r, 0.16 * r); }
      });
      tepe(); cizgi(c, r); c.stroke();
      c.beginPath(); c.ellipse(0, -0.985 * r, 0.47 * r, 0.085 * r, 0, 0, 6.29); c.fillStyle = '#3d3460'; c.fill(); cizgi(c, r, 0.8); c.stroke();
      c.restore();
    },
    // kulaklık: iki tonlu kemer, tüylü kulaklar (d = 2'de tüy çizgileri), tek parlama
    kulaklik: function (c, x, y, r, t, d) {
      var bx = x, by = y + 0.62 * r, br = 0.92 * r, a0 = Math.PI * 1.08, a1 = Math.PI * 1.92;
      c.lineCap = 'round'; c.strokeStyle = KONTUR; c.lineWidth = 0.13 * r + kalinlik(r) * 2; c.beginPath(); c.arc(bx, by, br, a0, a1); c.stroke();
      c.strokeStyle = '#5cc8ff'; c.lineWidth = 0.13 * r; c.stroke();
      c.strokeStyle = '#2f8fc4'; c.lineWidth = 0.045 * r; c.beginPath(); c.arc(bx, by, br - 0.04 * r, a0 + 0.02, a1 - 0.02); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 0.035 * r; c.beginPath(); c.arc(bx, by, br + 0.03 * r, Math.PI * 1.16, Math.PI * 1.36); c.stroke();
      [-1, 1].forEach(function (s) {
        var mx = x + s * 0.9 * r, my = y + 0.72 * r, mr = 0.4 * r;
        var tuy = function () { c.beginPath(); for (var i = 0; i < 14; i++) { var a = i / 14 * 6.283, rr = mr * (i % 2 ? 0.88 : 1.02); c.lineTo(mx + Math.cos(a) * rr, my + Math.sin(a) * rr); } c.closePath(); };
        tuy(); c.fillStyle = '#f4f8ff'; c.fill();
        icineBoya(c, tuy, function () { c.fillStyle = 'rgba(26,15,46,.2)'; c.beginPath(); c.arc(mx + mr * 0.45, my + mr * 0.45, mr * 0.95, 0, 6.29); c.fill(); });
        tuy(); cizgi(c, r, 0.85); c.stroke();
        if (d === 2) { c.strokeStyle = 'rgba(26,15,46,.18)'; c.lineWidth = r * 0.02; c.beginPath(); for (var j = 0; j < 7; j++) { var b = j / 7 * 6.283 + 0.3; c.moveTo(mx + Math.cos(b) * mr * 0.5, my + Math.sin(b) * mr * 0.5); c.lineTo(mx + Math.cos(b) * mr * 0.8, my + Math.sin(b) * mr * 0.8); } c.stroke(); }
        c.fillStyle = '#5cc8ff'; c.beginPath(); c.arc(mx, my, 0.17 * r, 0, 6.29); c.fill(); cizgi(c, r, 0.55); c.stroke();
      });
    },
    // taç: arkada halkanın iç yüzü, üç sivri uçta top, ortada yakut, yanlarda turkuaz, tek parlama
    tac: function (c, x, y, r, t, d) {
      c.save(); c.translate(x, y); c.rotate(Math.sin(t * 1.3) * 0.03);
      c.fillStyle = '#b67b1b'; c.beginPath(); c.ellipse(0, -0.2 * r, 0.56 * r, 0.12 * r, 0, Math.PI, 0); c.fill();
      var on = function () { c.beginPath(); c.moveTo(-0.62 * r, 0.04 * r); c.lineTo(-0.68 * r, -0.5 * r); c.lineTo(-0.33 * r, -0.25 * r); c.lineTo(0, -0.68 * r); c.lineTo(0.33 * r, -0.25 * r); c.lineTo(0.68 * r, -0.5 * r); c.lineTo(0.62 * r, 0.04 * r); c.quadraticCurveTo(0, 0.15 * r, -0.62 * r, 0.04 * r); c.closePath(); };
      on(); c.fillStyle = '#ffd23f'; c.fill();
      icineBoya(c, on, function () {
        c.fillStyle = '#e3a425'; c.fillRect(0.22 * r, -0.8 * r, 0.6 * r, 1 * r);
        c.fillStyle = '#f2b92b'; c.beginPath(); c.moveTo(-0.7 * r, -0.14 * r); c.quadraticCurveTo(0, -0.04 * r, 0.7 * r, -0.14 * r); c.lineTo(0.7 * r, 0.2 * r); c.lineTo(-0.7 * r, 0.2 * r); c.closePath(); c.fill();
        c.strokeStyle = KONTUR; c.lineWidth = kalinlik(r) * 0.55; c.beginPath(); c.moveTo(-0.7 * r, -0.14 * r); c.quadraticCurveTo(0, -0.04 * r, 0.7 * r, -0.14 * r); c.stroke();
      });
      on(); cizgi(c, r); c.stroke();
      [[-0.68, -0.5], [0, -0.68], [0.68, -0.5]].forEach(function (p) { c.fillStyle = '#fff0b0'; c.beginPath(); c.arc(p[0] * r, p[1] * r, 0.075 * r, 0, 6.29); c.fill(); cizgi(c, r, 0.6); c.stroke(); });
      c.fillStyle = '#e2392f'; c.beginPath(); c.moveTo(0, -0.17 * r); c.lineTo(0.1 * r, -0.04 * r); c.lineTo(0, 0.08 * r); c.lineTo(-0.1 * r, -0.04 * r); c.closePath(); c.fill(); cizgi(c, r, 0.55); c.stroke();
      [-0.38, 0.38].forEach(function (k) { c.fillStyle = '#35d0e8'; c.beginPath(); c.arc(k * r, -0.03 * r, 0.065 * r, 0, 6.29); c.fill(); cizgi(c, r, 0.5); c.stroke(); });
      if (d === 2) { c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(-0.03 * r, -0.08 * r, 0.025 * r, 0, 6.29); c.fill(); }
      c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = r * 0.05; c.lineCap = 'round'; c.beginPath(); c.moveTo(-0.55 * r, -0.36 * r); c.lineTo(-0.52 * r, -0.12 * r); c.stroke();
      c.restore();
    }
  };
  // kayak gözlüğü camının yolu (k: büyütme, çerçeve için)
  function kayakCam(c, x, y, r, k) {
    var q = function (a, b) { return [x + a * r * k, y + b * r * k]; }, p;
    c.beginPath(); p = q(-0.7, -0.32); c.moveTo(p[0], p[1]);
    [[0, -0.48, 0.7, -0.32], [0.82, 0.1, 0.55, 0.34], [0, 0.18, -0.55, 0.34], [-0.82, 0.1, -0.7, -0.32]].forEach(function (s) { var a = q(s[0], s[1]), b = q(s[2], s[3]); c.quadraticCurveTo(a[0], a[1], b[0], b[1]); });
    c.closePath();
  }
  var YUZ_YENI = {
    // güneş gözlüğü: tek büyük göze göre yuvarlatılmış kare cam, iki tonlu çerçeve, eğik parlama
    gozluk: function (c, x, y, r, t, d) {
      var w = 0.53 * r, h = 0.47 * r;
      cizgi(c, r, 1.05); c.beginPath(); c.moveTo(x - w, y - 0.06 * r); c.lineTo(x - 0.97 * r, y - 0.16 * r); c.moveTo(x + w, y - 0.06 * r); c.lineTo(x + 0.97 * r, y - 0.16 * r); c.stroke();
      c.strokeStyle = '#5a4d80'; c.lineWidth = kalinlik(r) * 0.4; c.stroke();
      yuvarlakDortgen(c, x - w, y - h, 2 * w, 2 * h, 0.36 * r); c.fillStyle = '#2a2140'; c.fill(); cizgi(c, r); c.stroke();
      var iw = w - 0.075 * r, ih = h - 0.075 * r, cam = function () { yuvarlakDortgen(c, x - iw, y - ih, 2 * iw, 2 * ih, 0.3 * r); };
      var g = c.createLinearGradient(x, y - ih, x, y + ih); g.addColorStop(0, '#54458a'); g.addColorStop(0.55, '#231a3e'); g.addColorStop(1, '#0e0a1b');
      cam(); c.fillStyle = g; c.fill();
      icineBoya(c, cam, function () {
        c.fillStyle = 'rgba(255,255,255,.30)'; c.beginPath(); c.moveTo(x - 0.42 * r, y - ih); c.lineTo(x - 0.16 * r, y - ih); c.lineTo(x - 0.5 * r, y + 0.2 * r); c.lineTo(x - 0.62 * r, y + 0.02 * r); c.closePath(); c.fill();
        if (d === 2) { c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.moveTo(x - 0.08 * r, y - ih); c.lineTo(x + 0.02 * r, y - ih); c.lineTo(x - 0.3 * r, y + 0.4 * r); c.lineTo(x - 0.4 * r, y + 0.4 * r); c.closePath(); c.fill(); }
      });
      if (d === 2) { cam(); c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = r * 0.018; c.stroke(); }
      c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = r * 0.03; c.beginPath(); c.moveTo(x - w * 0.5, y - h + 0.03 * r); c.lineTo(x + w * 0.45, y - h + 0.03 * r); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.65)'; c.beginPath(); c.arc(x + 0.26 * r, y - 0.22 * r, 0.045 * r, 0, 6.29); c.fill();
    },
    // bıyık: iki kıvrık uç, alt yarı gölgede (d = 2'de kıl çizgileri), tek parlama
    biyik: function (c, x, y, r, t, d) {
      var yy = y + 0.5 * r;
      [-1, 1].forEach(function (s) {
        var yol = function () { c.beginPath(); c.moveTo(x, yy - 0.04 * r); c.bezierCurveTo(x + s * 0.2 * r, yy - 0.2 * r, x + s * 0.45 * r, yy - 0.12 * r, x + s * 0.6 * r, yy - 0.16 * r); c.quadraticCurveTo(x + s * 0.74 * r, yy - 0.2 * r, x + s * 0.7 * r, yy - 0.3 * r); c.quadraticCurveTo(x + s * 0.82 * r, yy - 0.12 * r, x + s * 0.6 * r, yy + 0.02 * r); c.bezierCurveTo(x + s * 0.42 * r, yy + 0.14 * r, x + s * 0.16 * r, yy + 0.14 * r, x, yy + 0.08 * r); c.closePath(); };
        yol(); c.fillStyle = '#6b4429'; c.fill();
        icineBoya(c, yol, function () {
          c.fillStyle = KOYU; c.fillRect(x - r, yy + 0.02 * r, 2 * r, 0.3 * r);
          if (d === 2) { c.strokeStyle = 'rgba(26,15,46,.3)'; c.lineWidth = r * 0.02; c.beginPath(); for (var i = 1; i <= 3; i++) { c.moveTo(x + s * 0.08 * r, yy - 0.04 * r + i * 0.03 * r); c.quadraticCurveTo(x + s * 0.3 * r, yy - 0.12 * r + i * 0.04 * r, x + s * 0.54 * r, yy - 0.1 * r + i * 0.03 * r); } c.stroke(); }
        });
        yol(); cizgi(c, r, 0.9); c.stroke();
      });
      c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = r * 0.04; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 0.14 * r, yy - 0.08 * r); c.quadraticCurveTo(x - 0.3 * r, yy - 0.15 * r, x - 0.44 * r, yy - 0.11 * r); c.stroke();
    },
    // monokl: iki tonlu altın halka, hafif cam, zincir (d = 2'de halkalı)
    monokl: function (c, x, y, r, t, d) {
      var zincir = function () { c.beginPath(); c.moveTo(x + r * 0.45, y + r * 0.15); c.quadraticCurveTo(x + r * 0.7, y + r * 0.6, x + r * 0.5, y + r * 0.95); };
      c.lineCap = 'round'; zincir(); c.strokeStyle = KONTUR; c.lineWidth = r * 0.04 + kalinlik(r) * 0.9; c.stroke();
      zincir(); c.strokeStyle = '#ffc233'; c.lineWidth = r * 0.04; if (d === 2) c.setLineDash([r * 0.06, r * 0.04]); c.stroke(); c.setLineDash([]);
      c.fillStyle = 'rgba(200,235,255,.16)'; c.beginPath(); c.arc(x, y, r * 0.47, 0, 6.29); c.fill();
      c.beginPath(); c.arc(x, y, r * 0.47, 0, 6.29); c.strokeStyle = KONTUR; c.lineWidth = r * 0.1 + kalinlik(r) * 1.4; c.stroke();
      c.strokeStyle = '#ffc233'; c.lineWidth = r * 0.1; c.stroke();
      c.strokeStyle = '#c98a12'; c.lineWidth = r * 0.045; c.beginPath(); c.arc(x, y, r * 0.49, Math.PI * 0.1, Math.PI * 0.9); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = r * 0.035; c.beginPath(); c.arc(x, y, r * 0.36, Math.PI * 1.15, Math.PI * 1.42); c.stroke();
    },
    // kahraman maskesi: iki kanatlı bant, göz deliği, alt yarı gölgede, tek parlama
    maske: function (c, x, y, r, t, d) {
      var kenar = function () { c.beginPath(); c.moveTo(x - 1.0 * r, y - 0.14 * r); c.quadraticCurveTo(x - 0.6 * r, y - 0.38 * r, x, y - 0.3 * r); c.quadraticCurveTo(x + 0.6 * r, y - 0.38 * r, x + 1.0 * r, y - 0.14 * r); c.quadraticCurveTo(x + 0.84 * r, y + 0.28 * r, x + 0.42 * r, y + 0.28 * r); c.quadraticCurveTo(x, y + 0.34 * r, x - 0.42 * r, y + 0.28 * r); c.quadraticCurveTo(x - 0.84 * r, y + 0.28 * r, x - 1.0 * r, y - 0.14 * r); c.closePath(); };
      var delik = function () { c.moveTo(x + r * 0.44, y); c.arc(x, y, r * 0.44, 0, 6.29); };
      var yol = function () { kenar(); delik(); };
      c.save(); yol(); c.clip('evenodd');
      c.fillStyle = '#e2392f'; c.fillRect(x - 1.1 * r, y - 0.5 * r, 2.2 * r, r);
      c.fillStyle = KOYU; c.fillRect(x - 1.1 * r, y + 0.06 * r, 2.2 * r, 0.4 * r);
      if (d === 2) { c.strokeStyle = 'rgba(26,15,46,.22)'; c.lineWidth = r * 0.02; c.setLineDash([r * 0.05, r * 0.04]); c.beginPath(); c.moveTo(x - 0.92 * r, y - 0.1 * r); c.quadraticCurveTo(x - 0.6 * r, y - 0.3 * r, x - 0.4 * r, y - 0.28 * r); c.moveTo(x + 0.92 * r, y - 0.1 * r); c.quadraticCurveTo(x + 0.6 * r, y - 0.3 * r, x + 0.4 * r, y - 0.28 * r); c.stroke(); c.setLineDash([]); }
      c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.ellipse(x - 0.72 * r, y - 0.14 * r, 0.14 * r, 0.05 * r, -0.35, 0, 6.29); c.fill();
      c.beginPath(); kenar(); delik(); c.strokeStyle = KONTUR; c.lineJoin = 'round'; c.lineWidth = kalinlik(r) * 2; c.stroke();
      c.restore();
    },
    // kayak gözlüğü: iki tonlu kayış, açık çerçeve, turuncudan mora geçen cam (göz arkada okunur), tek parlama
    kayak: function (c, x, y, r, t, d) {
      var kayis = function () { c.beginPath(); c.rect(x - 1.02 * r, y - 0.13 * r, 2.04 * r, 0.26 * r); };
      kayis(); c.fillStyle = '#3b4fc4'; c.fill();
      icineBoya(c, kayis, function () {
        c.fillStyle = KOYU; c.fillRect(x - 1.1 * r, y + 0.03 * r, 2.2 * r, 0.12 * r);
        if (d === 2) { c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = r * 0.02; c.setLineDash([r * 0.05, r * 0.04]); c.beginPath(); c.moveTo(x - r, y - 0.07 * r); c.lineTo(x + r, y - 0.07 * r); c.stroke(); c.setLineDash([]); }
      });
      kayis(); cizgi(c, r, 0.85); c.stroke();
      var cerceve = function () { kayakCam(c, x, y, r, 1.16); kayakCam(c, x, y, r, 1); };
      c.save(); cerceve(); c.clip('evenodd');
      c.fillStyle = '#eef2fb'; c.fillRect(x - 1.1 * r, y - 0.7 * r, 2.2 * r, 1.4 * r);
      c.fillStyle = 'rgba(26,15,46,.22)'; c.fillRect(x - 1.1 * r, y + 0.12 * r, 2.2 * r, 0.6 * r);
      c.restore();
      kayakCam(c, x, y, r, 1.16); cizgi(c, r); c.stroke();
      var g = c.createLinearGradient(x - r * 0.6, y - r * 0.35, x + r * 0.6, y + r * 0.35); g.addColorStop(0, 'rgba(255,207,63,.82)'); g.addColorStop(0.55, 'rgba(255,122,58,.82)'); g.addColorStop(1, 'rgba(160,92,255,.82)');
      kayakCam(c, x, y, r, 1); c.fillStyle = g; c.fill(); cizgi(c, r, 0.6); c.stroke();
      icineBoya(c, function () { kayakCam(c, x, y, r, 1); }, function () {
        c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.moveTo(x - 0.5 * r, y - 0.5 * r); c.lineTo(x - 0.3 * r, y - 0.5 * r); c.lineTo(x - 0.62 * r, y + 0.3 * r); c.lineTo(x - 0.82 * r, y + 0.3 * r); c.closePath(); c.fill();
      });
      if (d === 2) { c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = r * 0.02; kayakCam(c, x, y, r, 0.9); c.stroke(); }
    }
  };
  // pelerin ve kanat, yeni çizim (gövdenin arkasında)
  function sirtYeni(c, sekil, x, y, r, t, renk, d) {
    if (sekil === 'pelerin') {
      var sal = Math.sin(t * 3) * r * 0.08;
      var yol = function () { c.beginPath(); c.moveTo(x - 0.55 * r, y + 0.05 * r); c.lineTo(x + 0.55 * r, y + 0.05 * r); c.quadraticCurveTo(x + 0.85 * r, y + 0.6 * r, x + 1.0 * r + sal, y + 1.25 * r); c.quadraticCurveTo(x + 0.5 * r + sal * 0.5, y + 1.08 * r, x + sal * 0.3, y + 1.32 * r); c.quadraticCurveTo(x - 0.5 * r + sal * 0.5, y + 1.08 * r, x - 1.0 * r + sal, y + 1.25 * r); c.quadraticCurveTo(x - 0.85 * r, y + 0.6 * r, x - 0.55 * r, y + 0.05 * r); c.closePath(); };
      yol(); c.fillStyle = renk; c.fill();
      icineBoya(c, yol, function () {
        c.fillStyle = KOYU; c.beginPath(); c.moveTo(x + 0.25 * r, y); c.quadraticCurveTo(x + 0.5 * r + sal * 0.4, y + 0.7 * r, x + 0.45 * r + sal * 0.5, y + 1.4 * r); c.lineTo(x + 1.4 * r, y + 1.4 * r); c.lineTo(x + 1.4 * r, y); c.closePath(); c.fill();
        c.strokeStyle = 'rgba(26,15,46,.28)'; c.lineWidth = r * 0.05; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 0.35 * r, y + 0.5 * r); c.quadraticCurveTo(x - 0.45 * r, y + 0.85 * r, x - 0.5 * r + sal * 0.5, y + 1.15 * r); c.moveTo(x + 0.02 * r, y + 0.6 * r); c.quadraticCurveTo(x + 0.02 * r, y + 0.95 * r, x + sal * 0.3, y + 1.28 * r); c.stroke();
        if (d === 2) { c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = r * 0.03; c.setLineDash([r * 0.06, r * 0.05]); c.beginPath(); c.moveTo(x - 0.92 * r + sal, y + 1.14 * r); c.quadraticCurveTo(x - 0.5 * r + sal * 0.5, y + 0.98 * r, x + sal * 0.3, y + 1.21 * r); c.quadraticCurveTo(x + 0.5 * r + sal * 0.5, y + 0.98 * r, x + 0.92 * r + sal, y + 1.14 * r); c.stroke(); c.setLineDash([]); }
      });
      yol(); cizgi(c, r); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = r * 0.05; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 0.66 * r, y + 0.3 * r); c.quadraticCurveTo(x - 0.82 * r, y + 0.7 * r, x - 0.9 * r + sal, y + 1.05 * r); c.stroke();
    } else if (sekil === 'kanat') {
      var cp = Math.sin(t * 6) * 0.18;
      [-1, 1].forEach(function (s) {
        c.save(); c.translate(x + s * r * 0.5, y - r * 0.1); c.rotate(s * (-0.35 + cp));
        var kanat = function () { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(s * r * 0.6, -r * 1.0, s * r * 1.35, -r * 0.7); c.quadraticCurveTo(s * r * 1.05, -r * 0.35, s * r * 1.25, -r * 0.15); c.quadraticCurveTo(s * r * 0.9, r * 0.05, s * r * 1.05, r * 0.3); c.quadraticCurveTo(s * r * 0.5, r * 0.35, 0, r * 0.2); c.closePath(); };
        kanat(); c.fillStyle = renk; c.fill();
        icineBoya(c, kanat, function () {
          c.fillStyle = KOYU; c.beginPath(); c.moveTo(0, r * 0.05); c.quadraticCurveTo(s * r * 0.7, -r * 0.05, s * r * 1.4, -r * 0.1); c.lineTo(s * r * 1.4, r * 0.5); c.lineTo(0, r * 0.5); c.closePath(); c.fill();
          c.strokeStyle = 'rgba(26,15,46,.35)'; c.lineWidth = kalinlik(r) * 0.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(s * r * 0.2, -r * 0.12); c.quadraticCurveTo(s * r * 0.7, -r * 0.3, s * r * 1.25, -r * 0.15); c.moveTo(s * r * 0.2, r * 0.1); c.quadraticCurveTo(s * r * 0.6, r * 0.12, s * r * 1.05, r * 0.3); c.stroke();
          if (d === 2) { c.strokeStyle = 'rgba(26,15,46,.18)'; c.lineWidth = r * 0.02; c.beginPath(); for (var i = 1; i <= 4; i++) { var u = i / 5; c.moveTo(s * r * (0.3 + u * 0.9), -r * (0.55 - u * 0.15)); c.lineTo(s * r * (0.4 + u * 0.85), -r * (0.3 - u * 0.1)); } c.stroke(); }
        });
        kanat(); cizgi(c, r); c.stroke();
        c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = r * 0.045; c.lineCap = 'round'; c.beginPath(); c.moveTo(s * r * 0.18, -r * 0.3); c.quadraticCurveTo(s * r * 0.6, -r * 0.82, s * r * 1.1, -r * 0.7); c.stroke();
        c.restore();
      });
    }
  }
  function sirtArka(c, sekil, x, y, r, t, renk, d) {
    if (d) { sirtYeni(c, sekil, x, y, r, t, renk, d); return; }
    if (sekil === 'pelerin') {
      var sal = Math.sin(t * 3) * r * 0.08;
      cizgi(c, r); c.fillStyle = renk;
      c.beginPath(); c.moveTo(x - r * 0.55, y + r * 0.05); c.lineTo(x + r * 0.55, y + r * 0.05); c.lineTo(x + r * 1.0 + sal, y + r * 1.25);
      c.quadraticCurveTo(x + r * 0.5, y + r * 1.05, x, y + r * 1.3); c.quadraticCurveTo(x - r * 0.5, y + r * 1.05, x - r * 1.0 + sal, y + r * 1.25); c.closePath(); c.fill(); c.stroke();
    } else if (sekil === 'kanat') {
      var cp = Math.sin(t * 6) * 0.18;
      cizgi(c, r); c.fillStyle = renk;
      [-1, 1].forEach(function (s) { c.save(); c.translate(x + s * r * 0.5, y - r * 0.1); c.rotate(s * (-0.35 + cp));
        c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(s * r * 0.6, -r * 1.0, s * r * 1.35, -r * 0.7); c.quadraticCurveTo(s * r * 1.05, -r * 0.35, s * r * 1.25, -r * 0.15);
        c.quadraticCurveTo(s * r * 0.9, r * 0.05, s * r * 1.05, r * 0.3); c.quadraticCurveTo(s * r * 0.5, r * 0.35, 0, r * 0.2); c.closePath(); c.fill(); c.stroke(); c.restore(); });
    }
  }

  // ---------- birleşik çizim ----------
  // bak: { x, y } (gözün baktığı yön, -1..1); s: { kirp: göz kırpma }
  function ciz(c, x, y, r, t, L, bak, katman, s) {
    L = L || {}; s = s || {};
    var kim = GOVDE[L.karakter] ? L.karakter : 'cira', R = renkler(L, kim), hepsi = !katman;
    var by = bob(kim, t, r), d = ayrinti(r);
    if (hepsi || katman === 'arka') if (L.atkiSekil === 'pelerin' || L.atkiSekil === 'kanat') sirtArka(c, L.atkiSekil, x, y + by, r, t, dis.renk(L.atki, t * 1000), d); else if (EK_SIRT[L.atkiSekil]) EK_SIRT[L.atkiSekil].arka(c, x, y + by, r, t, dis.renk(L.atki, t * 1000), d);
    if (hepsi || katman === 'govde') GOVDE[kim](c, x, y, r, t, R);
    if (!(hepsi || katman === 'ust')) return;
    y += by;
    if (!L.atkiSekil || L.atkiSekil === 'atki') { if (d) atki(c, x, y, r, t, dis.renk(L.atki, t * 1000) || '#2fb3a6', kim, d); else { c.fillStyle = dis.renk(L.atki, t * 1000) || '#2fb3a6'; c.fillRect(x - r * 0.73, y + ATKI[kim] * r, r * 1.45, r * 0.36); } }
    else if (EK_SIRT[L.atkiSekil]) EK_SIRT[L.atkiSekil].on(c, x, y, r, t, d, ATKI[kim], dis.renk(L.atki, t * 1000));
    var bx = bak ? bak.x : 0, byk = bak ? bak.y : -1, gy = y + GOZ[kim] * r;
    c.fillStyle = '#fff'; c.beginPath(); c.arc(x + bx * r * 0.27, gy + byk * r * 0.18, r * 0.4, 0, 6.29); c.fill();
    if (r > 14) { c.lineWidth = ESKI ? r * 0.06 : Math.min(3, r * 0.06); c.strokeStyle = KONTUR; c.stroke(); }
    c.fillStyle = '#1a1210'; c.beginPath(); c.arc(x + bx * r * 0.45, gy + byk * r * 0.31, r * 0.18, 0, 6.29); c.fill();
    if (d === 2) { c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(x + bx * r * 0.45 - r * 0.06, gy + byk * r * 0.31 - r * 0.06, r * 0.045, 0, 6.29); c.fill(); }
    if (s.kirp) { c.fillStyle = R.koyu; c.fillRect(x + bx * r * 0.27 - r * 0.45, gy - r * 0.46 + byk * r * 0.18, r * 0.9, r * 0.45); }
    if (L.yuz && YUZ_CIZ[L.yuz]) ((d && YUZ_YENI[L.yuz]) || YUZ_CIZ[L.yuz])(c, x + bx * r * 0.2, gy + byk * r * 0.12, r, t, d);
    if (L.bas && BAS_CIZ[L.bas]) ((d && BAS_YENI[L.bas]) || BAS_CIZ[L.bas])(c, x, y + BAS[kim] * r, r, t, d);
  }

  // ---------- profil çerçevesi ve rozet (v0.99.60, aylık pass) ----------
  // Yalnız arayüzde (ana ekrandaki profil düğmesi, Profil, Kapışma VS kartı); oyunun içinde çizilmez.
  function kar(c, x, y, r, t, renk) {
    c.save(); c.translate(x, y); c.rotate((t || 0) * 0.4); c.lineCap = 'round';
    for (var k = 0; k < 2; k++) { c.strokeStyle = k ? (renk || '#bfeaff') : KONTUR; c.lineWidth = k ? r * 0.18 : r * 0.36;
      for (var i = 0; i < 3; i++) { c.rotate(Math.PI / 3); c.beginPath(); c.moveTo(-r, 0); c.lineTo(r, 0); c.moveTo(r * 0.55, 0); c.lineTo(r * 0.8, -r * 0.25); c.moveTo(r * 0.55, 0); c.lineTo(r * 0.8, r * 0.25); c.moveTo(-r * 0.55, 0); c.lineTo(-r * 0.8, -r * 0.25); c.moveTo(-r * 0.55, 0); c.lineTo(-r * 0.8, r * 0.25); c.stroke(); } }
    c.restore();
  }
  function yuvarlakKare(c, x, y, s, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + s, y, x + s, y + s, r); c.arcTo(x + s, y + s, x, y + s, r); c.arcTo(x, y + s, x, y, r); c.arcTo(x, y, x + s, y, r); c.closePath(); }
  // Çerçeve: (x, y) sol üst, s kenar. Yalnız çerçeve (içi boş); içerik çağıranın işi.
  var CERCEVE = {
    buz: function (c, x, y, s, t) {
      var r = s * 0.22, L = Math.max(2, s * 0.1);
      c.lineJoin = 'round'; c.lineWidth = L; c.strokeStyle = KONTUR; yuvarlakKare(c, x, y, s, r); c.stroke();
      var g = c.createLinearGradient(x, y, x + s, y + s); g.addColorStop(0, '#eefaff'); g.addColorStop(0.5, '#8fd6ff'); g.addColorStop(1, '#d8f3ff');
      c.lineWidth = L * 0.52; c.strokeStyle = g; yuvarlakKare(c, x, y, s, r); c.stroke();
      c.fillStyle = '#eefaff'; c.strokeStyle = KONTUR; c.lineWidth = Math.max(1, s * 0.035);
      [0.24, 0.4, 0.56, 0.72].forEach(function (k, i) { var px = x + s * k, U = s * (0.1 + (i % 2) * 0.07); c.beginPath(); c.moveTo(px - s * 0.045, y + s); c.lineTo(px, y + s + U); c.lineTo(px + s * 0.045, y + s); c.closePath(); c.fill(); c.stroke(); });
      kar(c, x + s * 0.04, y + s * 0.04, s * 0.14, t); kar(c, x + s * 0.96, y + s * 0.04, s * 0.14, t);
    }
  };
  function cerceve(c, renk, x, y, s, t) { if (CERCEVE[renk]) CERCEVE[renk](c, x, y, s, t || 0); }
  // Rozet: (x, y) merkez, r yarıçap. 'kar' süslü (altın altıgen, kurdele; ücretli şerit), 'kar-sade' sade (mavi altıgen; ücretsiz şerit)
  var ROZET = {
    kar: function (c, x, y, r, t) {
      c.lineJoin = 'round'; c.strokeStyle = KONTUR; c.lineWidth = Math.max(1.5, r * 0.11);
      [[-1, '#3b4fc4'], [1, '#5cc8ff']].forEach(function (q) { var s = q[0]; c.fillStyle = q[1]; c.beginPath(); c.moveTo(x + s * r * 0.65, y + r * 0.5); c.lineTo(x + s * r * 0.85, y + r * 1.65); c.lineTo(x + s * r * 0.45, y + r * 1.4); c.lineTo(x + s * r * 0.15, y + r * 1.7); c.lineTo(x + s * r * 0.05, y + r * 0.6); c.closePath(); c.fill(); c.stroke(); });
      c.fillStyle = '#ffcf3f'; c.beginPath(); for (var i = 0; i < 6; i++) { var a = i / 6 * 6.283 - Math.PI / 2; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); c.fill(); c.lineWidth = Math.max(1.5, r * 0.13); c.stroke();
      c.fillStyle = '#2a4fa8'; c.beginPath(); for (var j = 0; j < 6; j++) { var b = j / 6 * 6.283 - Math.PI / 2; c.lineTo(x + Math.cos(b) * r * 0.74, y + Math.sin(b) * r * 0.74); } c.closePath(); c.fill(); c.lineWidth = Math.max(1, r * 0.07); c.stroke();
      kar(c, x, y, r * 0.48, (t || 0) * 0.3);
    },
    'kar-sade': function (c, x, y, r, t) {
      c.lineJoin = 'round'; c.strokeStyle = KONTUR; c.lineWidth = Math.max(1.5, r * 0.13);
      c.fillStyle = '#8fd6ff'; c.beginPath(); for (var i = 0; i < 6; i++) { var a = i / 6 * 6.283 - Math.PI / 2; c.lineTo(x + Math.cos(a) * r * 0.92, y + Math.sin(a) * r * 0.92); } c.closePath(); c.fill(); c.stroke();
      kar(c, x, y, r * 0.5, 0, '#ffffff');
    }
  };
  function rozet(c, renk, x, y, r, t) { if (ROZET[renk]) ROZET[renk](c, x, y, r, t || 0); }

  // ---------- sezon çizimlerinin ortak yardımcıları ----------
  // yol: [['M',x,y],['L',x,y],['Q',a,b,x,y],['C',…]], r cinsinden, (x, y) merkezli
  function yol(c, x, y, r, L) {
    c.beginPath();
    L.forEach(function (p) {
      var q = p.slice(1).map(function (v, i) { return (i % 2 ? y : x) + v * r; });
      if (p[0] === 'M') c.moveTo(q[0], q[1]); else if (p[0] === 'L') c.lineTo(q[0], q[1]); else if (p[0] === 'Q') c.quadraticCurveTo(q[0], q[1], q[2], q[3]); else c.bezierCurveTo(q[0], q[1], q[2], q[3], q[4], q[5]);
    });
    c.closePath();
  }
  function dolu(c, x, y, r, L, renk, k) { yol(c, x, y, r, L); c.fillStyle = renk; c.fill(); if (k !== 0) { cizgi(c, r, k); c.stroke(); } }
  function daire(c, x, y, a, renk) { c.fillStyle = renk; c.beginPath(); c.arc(x, y, a, 0, 6.29); c.fill(); }
  function halka(c, x, y, a, w, renk, r) { c.beginPath(); c.arc(x, y, a, 0, 6.29); c.strokeStyle = KONTUR; c.lineWidth = w + kalinlik(r) * 1.7; c.stroke(); c.strokeStyle = renk; c.lineWidth = w; c.stroke(); }
  function altigen(c, x, y, a) { c.beginPath(); for (var i = 0; i < 6; i++) { var q = i / 6 * 6.283 - Math.PI / 2; c.lineTo(x + Math.cos(q) * a, y + Math.sin(q) * a); } c.closePath(); }
  // Sezon rozeti kalıbı (Ocak'ınki gibi): altıgen, amblem(c, x, y, a, sade mi); süslüde iki kurdele
  function rozetKalip(dis, ic, k1, k2, sadeRenk, amblem) {
    return {
      suslu: function (c, x, y, r, t) {
        c.lineJoin = 'round'; c.strokeStyle = KONTUR; c.lineWidth = Math.max(1.5, r * 0.11);
        [[-1, k1], [1, k2]].forEach(function (q) { var s = q[0]; yol(c, x, y, r, [['M', s * 0.65, 0.5], ['L', s * 0.85, 1.65], ['L', s * 0.45, 1.4], ['L', s * 0.15, 1.7], ['L', s * 0.05, 0.6]]); c.fillStyle = q[1]; c.fill(); c.stroke(); });
        altigen(c, x, y, r); c.fillStyle = dis; c.fill(); c.lineWidth = Math.max(1.5, r * 0.13); c.stroke();
        altigen(c, x, y, r * 0.74); c.fillStyle = ic; c.fill(); c.lineWidth = Math.max(1, r * 0.07); c.stroke();
        amblem(c, x, y, r * 0.62, false);
      },
      sade: function (c, x, y, r) {
        c.lineJoin = 'round'; c.strokeStyle = KONTUR; altigen(c, x, y, r * 0.92); c.fillStyle = sadeRenk; c.fill(); c.lineWidth = Math.max(1.5, r * 0.13); c.stroke();
        amblem(c, x, y, r * 0.72, true);
      }
    };
  }
  // Sezon ipleri (katalogda sekil): boya(c, x0, y0, x1, y1, t ms) ipin rengi; yaprak(c, x, y, aci, i, w) ip boyunca i. süs (w ip kalınlığı)
  var IP = {};
  // Düz ipin süsü: halkadan (x0, y0) başlayarak eşit aralıkla; ip kısalınca süs kaymaz, uçtakiler kaybolur
  function ipSus(c, sekil, x0, y0, x1, y1, w) {
    var I = IP[sekil]; if (!I || !I.yaprak || !((w = +w) > 0)) return; // w 0 ise aralık da 0 olur, döngü bitmez
    var u = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0), ara = w * 7;
    for (var i = 0, d = ara; d < u - w * 6; i++, d += ara) I.yaprak(c, x0 + Math.cos(a) * d, y0 + Math.sin(a) * d, a, i, w);
  }

  // ---------- aylık pass, Şubat 2027 "Demirhane" (İstişare 13, Törehan 24/12; docs/istisare-13-pass-sezonlar.md) ----------
  // Ayın bütün çizimleri tek blokta. Pota Çıra'yla karışmasın diye gövde kara demir, maden kehribar; siper ve çekiçler de gri demir.
  (function () {
    var BAKIR = '#d9924b', KREM = '#f8ead0', KOR = '#ff7f33', AMBER = '#ffb648', OYUK = '#6b3416', GOLGE = KOYU;
    OZGUN.pota = ['#ffb036', '#e8552a']; GOZ.pota = -0.18; BAS.pota = -0.82; ATKI.pota = 0.18;
    // Karakter "Pota": ağzı erimiş maden dolu döküm kabı; kulakları iki bakır halka
    GOVDE.pota = function (c, x, y, r, t, R) {
      hale(c, x, y - r * 0.3, r, '#ff963c', 0.34);
      [-0.52, 0.52].forEach(function (k) { dolu(c, x + k * r, y, r, [['M', -0.13, 0.78], ['L', 0.13, 0.78], ['L', 0.09, 1.14], ['L', -0.09, 1.14]], '#2c2a38'); });
      [-1, 1].forEach(function (s) { halka(c, x + s * r * 0.99, y - r * 0.2, r * 0.19, r * 0.11, BAKIR, r); });
      var g = [['M', -0.84, -0.62], ['C', -1.0, -0.2, -1.04, 0.45, -0.62, 0.86], ['Q', 0, 1.12, 0.62, 0.86], ['C', 1.04, 0.45, 1.0, -0.2, 0.84, -0.62]];
      yol(c, x, y, r, g); c.fillStyle = '#4b4a5e'; c.fill();
      icineBoya(c, function () { yol(c, x, y, r, g); }, function () {
        c.fillStyle = 'rgba(20,14,34,.42)'; c.beginPath(); c.ellipse(x + r * 0.78, y + r * 0.1, r * 0.55, r * 1.2, 0, 0, 6.29); c.fill();
        var s = c.createLinearGradient(x, y + r * 0.35, x, y + r * 1.02); s.addColorStop(0, 'rgba(255,110,40,0)'); s.addColorStop(1, 'rgba(255,120,45,.75)'); c.fillStyle = s; c.fillRect(x - r * 1.1, y + r * 0.3, r * 2.2, r); // altı ocaktan kızarmış
        c.strokeStyle = ISIK; c.lineWidth = r * 0.07; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - r * 0.78, y - r * 0.28); c.quadraticCurveTo(x - r * 0.86, y + r * 0.1, x - r * 0.76, y + r * 0.42); c.stroke();
      });
      yol(c, x, y, r, g); cizgi(c, r); c.stroke();
      // ağız: demir dudak, içinde erimiş maden
      c.fillStyle = '#6d6c84'; c.beginPath(); c.ellipse(x, y - r * 0.68, r * 0.94, r * 0.25, 0, 0, 6.29); c.fill(); cizgi(c, r); c.stroke();
      var m = c.createLinearGradient(x, y - r * 0.86, x, y - r * 0.52); m.addColorStop(0, R.koyu); m.addColorStop(0.5, R.ana); m.addColorStop(1, '#fff0b0');
      c.fillStyle = m; c.beginPath(); c.ellipse(x, y - r * 0.69, r * 0.76, r * 0.155, 0, 0, 6.29); c.fill(); cizgi(c, r, 0.6); c.stroke();
      // dudaktan sızan tek damla
      var sz = 0.03 * Math.sin(t * 1.8);
      dolu(c, x, y, r, [['M', 0.56, -0.58], ['L', 0.82, -0.64], ['L', 0.82, -0.2 + sz], ['Q', 0.8, -0.04 + sz, 0.7, -0.04 + sz], ['Q', 0.59, -0.06 + sz, 0.59, -0.2 + sz]], R.ana, 0.75);
      c.strokeStyle = '#fff0b0'; c.lineWidth = r * 0.06; c.beginPath(); c.moveTo(x + r * 0.67, y - r * 0.5); c.lineTo(x + r * 0.67, y - r * 0.2); c.stroke();
      // ağır kabarcık ve iki kıvılcım
      var p = (t * 0.55) % 1; daire(c, x - r * 0.3, y - r * (0.74 + 0.07 * p), r * 0.07, 'rgba(255,240,176,' + (1 - p * 0.7) + ')');
      [[-0.35, 0], [0.2, 0.5]].forEach(function (k) { var q = (t * 0.5 + k[1]) % 1; daire(c, x + r * (k[0] + 0.1 * Math.sin(q * 6)), y - r * (0.95 + q * 0.62), r * 0.04, 'rgba(255,190,90,' + (1 - q) + ')'); });
    };
    // Baş "Kaynak siperi": alna kaldırılmış siper, bakır menteşeler, camında ocağın ışığı
    BAS_CIZ.siper = function (c, x, y, r, t, d) {
      dolu(c, x, y, r, [['M', -0.74, -0.06], ['Q', 0, 0.12, 0.74, -0.06], ['L', 0.7, 0.16], ['Q', 0, 0.34, -0.7, 0.16]], '#8a5530');
      var p = [['M', -0.64, 0.02], ['L', -0.56, -0.68], ['Q', 0, -0.98, 0.56, -0.68], ['L', 0.64, 0.02], ['Q', 0, 0.18, -0.64, 0.02]];
      yol(c, x, y, r, p); c.fillStyle = '#6d6c84'; c.fill();
      icineBoya(c, function () { yol(c, x, y, r, p); }, function () { c.fillStyle = GOLGE; c.fillRect(x + r * 0.26, y - r, r * 0.6, r * 1.4); c.strokeStyle = ISIK; c.lineWidth = r * 0.06; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - r * 0.48, y - r * 0.58); c.lineTo(x - r * 0.53, y - r * 0.12); c.stroke(); });
      yol(c, x, y, r, p); cizgi(c, r); c.stroke();
      var cam = [['M', -0.38, -0.6], ['L', 0.38, -0.6], ['L', 0.42, -0.26], ['L', -0.42, -0.26]];
      var g = c.createLinearGradient(x - r * 0.4, y, x + r * 0.4, y); g.addColorStop(0, '#2a1430'); g.addColorStop(0.55, '#a83a22'); g.addColorStop(1, AMBER);
      dolu(c, x, y, r, cam, g, 0.8);
      icineBoya(c, function () { yol(c, x, y, r, cam); }, function () { c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.moveTo(x - r * 0.26, y - r * 0.62); c.lineTo(x - r * 0.12, y - r * 0.62); c.lineTo(x - r * 0.24, y - r * 0.24); c.lineTo(x - r * 0.38, y - r * 0.24); c.fill(); });
      [-1, 1].forEach(function (s) { daire(c, x + s * r * 0.68, y + r * 0.04, r * 0.13, BAKIR); c.beginPath(); c.arc(x + s * r * 0.68, y + r * 0.04, r * 0.13, 0, 6.29); cizgi(c, r, 0.8); c.stroke(); if (d === 2) daire(c, x + s * r * 0.68, y + r * 0.04, r * 0.04, OYUK); });
    };
    // Sırt "Çapraz çekiçler": arkada iki çekiç (birinin yüzü hâlâ kor), önde bakır tokalı deri kayış
    EK_SIRT.cekic = {
      arka: function (c, x, y, r) {
        [-1, 1].forEach(function (s) {
          c.save(); c.translate(x, y + r * 0.22); c.rotate(s * 0.86);
          dolu(c, 0, 0, r, [['M', -0.1, -1.35], ['L', 0.1, -1.35], ['L', 0.12, 1.2], ['L', -0.12, 1.2]], '#a8683a');
          c.fillStyle = GOLGE; c.fillRect(r * 0.01, -r * 1.3, r * 0.08, r * 2.45);
          dolu(c, 0, 0, r, [['M', -0.42, -1.72], ['L', 0.42, -1.72], ['L', 0.42, -1.28], ['L', -0.42, -1.28]], '#7f7e97');
          c.fillStyle = GOLGE; c.fillRect(-r * 0.38, -r * 1.46, r * 0.76, r * 0.14);
          if (s > 0) { var g = c.createLinearGradient(0, 0, r * 0.42, 0); g.addColorStop(0, 'rgba(255,127,51,0)'); g.addColorStop(1, KOR); c.fillStyle = g; c.fillRect(0, -r * 1.68, r * 0.38, r * 0.36); }
          c.strokeStyle = ISIK; c.lineWidth = r * 0.05; c.lineCap = 'round'; c.beginPath(); c.moveTo(-r * 0.3, -r * 1.62); c.lineTo(r * 0.02, -r * 1.62); c.stroke();
          dolu(c, 0, 0, r, [['M', -0.13, 1.02], ['L', 0.13, 1.02], ['L', 0.13, 1.24], ['L', -0.13, 1.24]], BAKIR, 0.8);
          c.restore();
        });
      },
      on: function (c, x, y, r) {
        var k = [['M', -0.94, 0.1], ['Q', -0.25, 0.42, 0.62, 0.62], ['L', 0.46, 0.88], ['Q', -0.4, 0.7, -0.93, 0.38]];
        dolu(c, x, y, r, k, '#8a5530'); c.strokeStyle = ISIK; c.lineWidth = r * 0.04; c.beginPath(); c.moveTo(x - r * 0.84, y + r * 0.2); c.quadraticCurveTo(x - r * 0.3, y + r * 0.44, x + r * 0.05, y + r * 0.54); c.stroke();
        halka(c, x + r * 0.02, y + r * 0.63, r * 0.16, r * 0.09, BAKIR, r);
      }
    };
    // İp "Kızgın tel": sıcak uçtan soğuyan uca ağır akan kor; yanıp sönmez. t: ms. 
    var KIZGIN = [[255, 226, 150], [255, 166, 60], [240, 92, 44], [170, 62, 48]];
    function akan(P, t, k) { var n = P.length, f = ((t / 1400 + k * 1.6) % n + n) % n, i = Math.floor(f), a = P[i], b = P[(i + 1) % n], q = f - i; return 'rgb(' + [0, 1, 2].map(function (j) { return Math.round(a[j] + (b[j] - a[j]) * q); }).join(',') + ')'; }
    IP.kizgin = { boya: function (c, x0, y0, x1, y1, t) { var g = c.createLinearGradient(x0, y0, x1, y1); for (var k = 0; k <= 4; k++) g.addColorStop(k / 4, akan(KIZGIN, t || 0, k / 4)); return g; } };
    // Çerçeve "Dövme demir": demir kare, içte kor çizgi, köşelerde perçin, üstte iki askı halkası, altta üç kor damlası
    CERCEVE.demir = function (c, x, y, s) {
      var q = s * 0.22, L = Math.max(2, s * 0.125), e = Math.max(1, s * 0.035);
      c.lineJoin = 'round'; c.lineWidth = L; c.strokeStyle = KONTUR; yuvarlakKare(c, x, y, s, q); c.stroke();
      var g = c.createLinearGradient(x, y, x + s, y + s); g.addColorStop(0, '#b3b2c6'); g.addColorStop(0.45, '#6d6c84'); g.addColorStop(1, '#4b4a5e');
      c.lineWidth = L * 0.6; c.strokeStyle = g; c.stroke();
      c.lineWidth = Math.max(1, s * 0.028); c.strokeStyle = KOR; yuvarlakKare(c, x + L * 0.42, y + L * 0.42, s - L * 0.84, q * 0.8); c.stroke();
      [0.3, 0.5, 0.7].forEach(function (k, i) { var px = x + s * k, u = s * (i === 1 ? 0.155 : 0.1); c.beginPath(); c.moveTo(px - s * 0.055, y + s + L * 0.1); c.lineTo(px + s * 0.055, y + s + L * 0.1); c.lineTo(px + s * 0.045, y + s + u); c.arc(px, y + s + u, s * 0.045, 0, Math.PI); c.closePath(); c.fillStyle = i === 1 ? AMBER : KOR; c.fill(); c.strokeStyle = KONTUR; c.lineWidth = e; c.stroke(); });
      [[0, 1], [1, 1]].forEach(function (p) { var px = x + s * (p[0] ? 0.93 : 0.07), py = y + s * 0.93; daire(c, px, py, s * 0.055, BAKIR); c.beginPath(); c.arc(px, py, s * 0.055, 0, 6.29); c.lineWidth = e; c.strokeStyle = KONTUR; c.stroke(); });
      [0.1, 0.9].forEach(function (k) { var px = x + s * k, py = y + s * 0.02; c.beginPath(); c.arc(px, py, s * 0.1, 0, 6.29); c.strokeStyle = KONTUR; c.lineWidth = s * 0.055 + e * 1.8; c.stroke(); c.strokeStyle = BAKIR; c.lineWidth = s * 0.055; c.stroke(); });
    };
    // Rozet "Örs": Ocak'ın kalıbı (altıgen, amblem, süslüde kurdele). 'ors' ücretli şerit, 'ors-sade' ücretsiz şerit
    var ORS = [['M', -0.74, -0.26], ['Q', -0.42, -0.2, -0.28, 0.02], ['L', -0.1, 0.1], ['L', -0.16, 0.3], ['L', -0.38, 0.48], ['L', 0.4, 0.48], ['L', 0.2, 0.3], ['L', 0.14, 0.1], ['L', 0.46, 0.02], ['L', 0.54, -0.36], ['L', -0.3, -0.36], ['L', -0.32, -0.26]];
    function yildiz(c, x, y, a, u, ic) { c.beginPath(); for (var i = 0; i < u * 2; i++) { var q = -Math.PI / 2 + i * Math.PI / u, b = i % 2 ? a * ic : a; c.lineTo(x + Math.cos(q) * b, y + Math.sin(q) * b); } c.closePath(); }
    function amblemOrs(c, x, y, a, sade) {
      yol(c, x, y + a * 0.12, a * 1.12, ORS); c.fillStyle = sade ? KONTUR : KREM; c.fill();
      if (!sade) { yildiz(c, x + a * 0.02, y - a * 0.5, a * 0.36, 4, 0.36); c.fillStyle = AMBER; c.fill(); }
    }
    var orsR = rozetKalip(BAKIR, '#3a2434', '#6d6c84', KOR, '#9b9ab0', amblemOrs); ROZET.ors = orsR.suslu; ROZET['ors-sade'] = orsR.sade;
  })();

  // ---------- aylık pass, Mart 2027 "Kristal Bahçe" (İstişare 13, Törehan 24/12) ----------
  // Dolaptaki kristal ip, kristal kanat ve monokldan yeşil filizle ayrılır: her parçada yaprak var, mor yalnız taşta ve çiçekte.
  (function () {
    var YESIL = '#6cc777', ACIK = '#a9e88f', KOYU_Y = '#3b8a52', MOR = '#b99bff', LILA = '#e9dcff', AMBER = '#ffb648', GOLGE = KOYU;
    OZGUN.tomurcuk = ['#b99bff', '#7d5bd0']; GOZ.tomurcuk = -0.14; BAS.tomurcuk = -0.76; ATKI.tomurcuk = 0.16;
    // yaprak: (x, y) sapından aci yönüne, b boy; k kontur kalınlığı (0: yok)
    function yaprak(c, x, y, b, aci, renk, k, koyu) {
      c.save(); c.translate(x, y); c.rotate(aci);
      var y1 = function () { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(b * 0.34, -b * 0.52, b, 0); c.quadraticCurveTo(b * 0.34, b * 0.52, 0, 0); c.closePath(); };
      y1(); c.fillStyle = renk; c.fill();
      if (koyu) { c.fillStyle = koyu; c.beginPath(); c.moveTo(0, 0); c.lineTo(b, 0); c.quadraticCurveTo(b * 0.34, b * 0.52, 0, 0); c.fill(); }
      if (k) { y1(); c.strokeStyle = KONTUR; c.lineWidth = k; c.lineJoin = 'round'; c.stroke(); }
      c.restore();
    }
    // altı taç yapraklı kristal çiçek; k kontur (0: yok); tek: tek renk (sade rozet)
    function cicek(c, x, y, a, k, tek) {
      var i, tac = function () { yol(c, 0, 0, a, [['M', 0, -1], ['L', 0.33, -0.52], ['L', 0, -0.08], ['L', -0.33, -0.52]]); };
      for (var kat = k ? 0 : 1; kat < 2; kat++) for (i = 0; i < 6; i++) {
        c.save(); c.translate(x, y); c.rotate(i * Math.PI / 3); tac();
        if (!kat) { c.strokeStyle = KONTUR; c.lineWidth = k * 2; c.lineJoin = 'round'; c.stroke(); } else { c.fillStyle = tek || (i % 2 ? LILA : MOR); c.fill(); }
        c.restore();
      }
      if (!tek) daire(c, x, y, a * 0.27, AMBER);
    }
    // kristal kıymık: tabanı (x, y), aci yönüne, b boy
    function kiymik(c, x, y, b, aci, k) {
      c.save(); c.translate(x, y); c.rotate(aci);
      yol(c, 0, 0, b, [['M', 0, -0.22], ['L', 0.68, -0.22], ['L', 1, 0], ['L', 0.68, 0.22], ['L', 0, 0.22]]); c.fillStyle = MOR; c.fill();
      yol(c, 0, 0, b, [['M', 0, -0.22], ['L', 0.68, -0.22], ['L', 1, 0], ['L', 0, 0]]); c.fillStyle = LILA; c.fill();
      yol(c, 0, 0, b, [['M', 0, -0.22], ['L', 0.68, -0.22], ['L', 1, 0], ['L', 0.68, 0.22], ['L', 0, 0.22]]); c.strokeStyle = KONTUR; c.lineWidth = k; c.lineJoin = 'round'; c.stroke();
      c.restore();
    }
    // Karakter "Kristal tomurcuk": yeşil çanak yaprakların tuttuğu kesme taş; tepede iki yapraklı filiz
    GOVDE.tomurcuk = function (c, x, y, r, t, R) {
      var k = kalinlik(r), sal = 0.05 * Math.sin(t * 1.1), d = ayrinti(r);
      hale(c, x, y, r, '#a98cff', 0.3);
      [-1, 1].forEach(function (s) { yaprak(c, x + s * 0.3 * r, y + 0.9 * r, r * 1.22, -Math.PI / 2 + s * 1.02, s < 0 ? YESIL : KOYU_Y, k, GOLGE); });
      c.strokeStyle = KONTUR; c.lineCap = 'round'; c.lineWidth = r * 0.12 + k * 1.6; c.beginPath(); c.moveTo(x, y - r); c.lineTo(x, y - r * 1.3); c.stroke();
      c.strokeStyle = YESIL; c.lineWidth = r * 0.12; c.stroke();
      yaprak(c, x, y - r * 1.26, r * 0.56, -Math.PI + 0.5 + sal, ACIK, k * 0.9, d ? 'rgba(59,138,82,.45)' : null); yaprak(c, x, y - r * 1.26, r * 0.62, -0.62 + sal, YESIL, k * 0.9, d ? 'rgba(26,15,46,.25)' : null);
      var g = [['M', 0, -1.1], ['L', 0.68, -0.56], ['L', 0.88, 0.28], ['L', 0.46, 0.96], ['L', -0.46, 0.96], ['L', -0.88, 0.28], ['L', -0.68, -0.56]];
      yol(c, x, y, r, g); c.fillStyle = R.ana; c.fill();
      icineBoya(c, function () { yol(c, x, y, r, g); }, function () {
        dolu(c, x, y, r, [['M', 0.68, -0.56], ['L', 0.88, 0.28], ['L', 0.46, 0.96], ['L', 0.3, 0.3], ['L', 0.38, -0.44]], R.koyu, 0);
        dolu(c, x, y, r, [['M', -0.46, 0.96], ['L', 0.46, 0.96], ['L', 0.3, 0.3], ['L', -0.4, 0.34]], 'rgba(26,15,46,.22)', 0);
        dolu(c, x, y, r, [['M', 0, -1.1], ['L', -0.68, -0.56], ['L', -0.38, -0.46], ['L', 0.38, -0.44]], 'rgba(255,255,255,.5)', 0);
        dolu(c, x, y, r, [['M', -0.68, -0.56], ['L', -0.38, -0.46], ['L', -0.4, 0.34], ['L', -0.88, 0.28]], 'rgba(255,255,255,.26)', 0);
      });
      yol(c, x, y, r, g); cizgi(c, r); c.stroke();
      // önde çanak: üç sivri yaprak
      dolu(c, x, y, r, [['M', -0.56, 1.02], ['Q', -0.82, 0.8, -0.78, 0.52], ['Q', -0.42, 0.62, -0.28, 0.84], ['Q', -0.18, 0.66, 0, 0.54], ['Q', 0.18, 0.66, 0.28, 0.84], ['Q', 0.42, 0.62, 0.78, 0.52], ['Q', 0.82, 0.8, 0.56, 1.02], ['Q', 0, 1.2, -0.56, 1.02]], YESIL);
      if (d) { c.strokeStyle = ISIK; c.lineWidth = r * 0.05; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 0.67 * r, y + 0.66 * r); c.quadraticCurveTo(x - 0.65 * r, y + 0.82 * r, x - 0.5 * r, y + 0.94 * r); c.stroke(); }
    };
    // Baş "Çiçek tacı": sarmaşık bant, yapraklar, üç kristal çiçek
    BAS_CIZ.cicektac = function (c, x, y, r) {
      var k = kalinlik(r) * 0.9, bant = function () { c.beginPath(); c.moveTo(x - 0.76 * r, y - 0.04 * r); c.quadraticCurveTo(x, y + 0.3 * r, x + 0.76 * r, y - 0.04 * r); };
      [[-0.74, -2.5], [-0.24, -2.1], [0.24, -1.04], [0.74, -0.64]].forEach(function (q, i) { yaprak(c, x + q[0] * r, y + 0.04 * r, r * 0.46, q[1], i % 2 ? ACIK : YESIL, k); });
      c.lineCap = 'round'; bant(); c.strokeStyle = KONTUR; c.lineWidth = r * 0.17 + k * 1.8; c.stroke(); bant(); c.strokeStyle = KOYU_Y; c.lineWidth = r * 0.17; c.stroke();
      cicek(c, x - 0.5 * r, y, r * 0.27, k); cicek(c, x + 0.5 * r, y, r * 0.27, k); cicek(c, x, y - 0.04 * r, r * 0.42, k);
    };
    // Yüz "Yaprak monokl": yaprak biçimli cam, zincir yerine kıvrık sap (altın halkalı monokldan biçimiyle de ayrılır)
    YUZ_CIZ.yaprakmonokl = function (c, x, y, r) {
      var k = kalinlik(r), cam = function () { yol(c, x, y, r, [['M', -0.52, 0.46], ['C', -0.7, -0.2, -0.2, -0.66, 0.64, -0.56], ['C', 0.66, 0.24, 0.2, 0.66, -0.52, 0.46]]); };
      var sap = function () { c.beginPath(); c.moveTo(x - 0.54 * r, y + 0.48 * r); c.quadraticCurveTo(x - 0.92 * r, y + 0.62 * r, x - 0.8 * r, y + 1.02 * r); };
      c.lineCap = 'round'; sap(); c.strokeStyle = KONTUR; c.lineWidth = r * 0.09 + k * 1.5; c.stroke(); sap(); c.strokeStyle = YESIL; c.lineWidth = r * 0.09; c.stroke();
      yaprak(c, x - 0.8 * r, y + 0.98 * r, r * 0.36, 0.9, ACIK, k * 0.8);
      cam(); c.fillStyle = 'rgba(169,232,143,.24)'; c.fill();
      cam(); c.lineJoin = 'round'; c.strokeStyle = KONTUR; c.lineWidth = r * 0.13 + k * 1.6; c.stroke(); cam(); c.strokeStyle = YESIL; c.lineWidth = r * 0.13; c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = r * 0.06; c.beginPath(); c.moveTo(x - 0.38 * r, y - 0.18 * r); c.quadraticCurveTo(x - 0.18 * r, y - 0.44 * r, x + 0.14 * r, y - 0.5 * r); c.stroke();
    };
    // İp "Sarmaşık": durgun yeşil sap, eşit aralıklı yapraklar; hiçbir şey kıpırdamaz (göz yormama)
    IP.sarmasik = {
      boya: function (c, x0, y0, x1, y1) { var g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, '#5f9a3f'); g.addColorStop(1, '#8cc255'); return g; },
      yaprak: function (c, x, y, aci, i, w) { var s = i % 2 ? 1 : -1; yaprak(c, x, y, w * 3.6, aci + s * 0.95, i % 2 ? '#b6ec7f' : '#86cf5e', w > 4 ? 1.4 : 0); }
    };
    // Çerçeve "Kristal dal": yeşil dal kare, iki köşede kristal öbeği, kenarlarda yaprak
    CERCEVE.kristaldal = function (c, x, y, s) {
      var q = s * 0.22, L = Math.max(2, s * 0.115), e = Math.max(1, s * 0.032);
      [[0, 0.62, 2.6], [0, 0.36, 3.7], [1, 0.4, 0.55], [1, 0.66, -0.55], [0.34, 0, -2.1], [0.6, 0, -1.0], [0.38, 1, 2.2], [0.64, 1, 0.95]].forEach(function (p, i) { yaprak(c, x + s * p[0], y + s * p[1], s * 0.19, p[2], i % 2 ? ACIK : YESIL, e); });
      c.lineJoin = 'round'; c.lineWidth = L; c.strokeStyle = KONTUR; yuvarlakKare(c, x, y, s, q); c.stroke();
      var g = c.createLinearGradient(x, y, x + s, y + s); g.addColorStop(0, '#8fdc8a'); g.addColorStop(0.5, '#4f9f5c'); g.addColorStop(1, '#37794a'); c.lineWidth = L * 0.56; c.strokeStyle = g; c.stroke();
      [[0.06, 0.06, -2.36], [0.94, 0.94, 0.78]].forEach(function (p) { [-0.95, 0.95, 0].forEach(function (a, i) { kiymik(c, x + s * p[0] - Math.cos(p[2]) * s * 0.05, y + s * p[1] - Math.sin(p[2]) * s * 0.05, s * (i === 2 ? 0.3 : 0.23), p[2] + a, e); }); });
      cicek(c, x + s * 0.93, y + s * 0.07, s * 0.13, e); cicek(c, x + s * 0.07, y + s * 0.93, s * 0.11, e);
    };
    var cr = rozetKalip('#5fbf7a', '#2c1f4a', MOR, YESIL, '#a99fc4', function (c, x, y, a, sade) { cicek(c, x, y, a, 0, sade ? KONTUR : null); });
    ROZET.kristalcicek = cr.suslu; ROZET['kristalcicek-sade'] = cr.sade;
  })();

  // ---------- aylık pass, Nisan ve Mayıs 2027 (İstişare 13, 25/12; docs/istisare-13-pass-sezonlar.md): ortak yardımcılar ----------
  function nokta(c, x, y, a, renk, r, k) { c.beginPath(); c.arc(x, y, a, 0, 6.283); c.fillStyle = renk; c.fill(); if (r) { cizgi(c, r, k); c.stroke(); } }
  function elips(c, x, y, a, b, aci, renk, r, k) { c.beginPath(); c.ellipse(x, y, a, b, aci, 0, 6.283); c.fillStyle = renk; c.fill(); if (r) { cizgi(c, r, k); c.stroke(); } }
  function telHat(c, r, w, renk, f) { c.lineCap = c.lineJoin = 'round'; c.beginPath(); f(); c.strokeStyle = KONTUR; c.lineWidth = w + kalinlik(r) * 1.7; c.stroke(); c.strokeStyle = renk; c.lineWidth = w; c.stroke(); }
  // dişli: a dış yarıçap, n diş, aci dönüş; k kontur
  function disli(c, x, y, a, n, aci, renk, k) {
    var h = Math.PI / n, i; c.beginPath();
    for (i = 0; i < n; i++) [[0.78, -0.62], [1, -0.4], [1, 0.4], [0.78, 0.62]].forEach(function (p) { var q = aci + i * 2 * h + p[1] * h; c.lineTo(x + Math.cos(q) * a * p[0], y + Math.sin(q) * a * p[0]); });
    c.closePath(); c.fillStyle = renk; c.fill(); c.strokeStyle = KONTUR; c.lineWidth = k; c.lineJoin = 'round'; c.stroke();
    c.beginPath(); c.arc(x, y, a * 0.3, 0, 6.283); c.fillStyle = KONTUR; c.fill();
  }


  // ---------- Nisan 2027 "Saat Kulesi": yeşermiş bakır önde, pirinç arkada (Demirhane'nin kızıl bakırından ayrılsın) ----------
  (function () {
    var PIRINC = '#e3b04b', PIRINC_K = '#a8742a', PATINA = '#3fa893', PATINA_K = '#1f6b66', KREM = '#f8ead0', GOLGE = KOYU;
    OZGUN.calarsaat = ['#e3b04b', '#1f6b66']; GOZ.calarsaat = -0.18; BAS.calarsaat = -0.82; ATKI.calarsaat = 0.18;
    // Karakter "Çalar saat": iki çan, pirinç kasa, yeşermiş bakır kadran. Göz kadranın ortasında; ibre yok (gözle karışırdı)
    GOVDE.calarsaat = function (c, x, y, r, t, R) {
      hale(c, x, y, r, '#78dcc8', 0.24);
      [-1, 1].forEach(function (s) { telHat(c, r, r * 0.17, PIRINC_K, function () { c.moveTo(x + s * r * 0.5, y + r * 0.8); c.lineTo(x + s * r * 0.74, y + r * 1.16); }); });
      [-1, 1].forEach(function (s) {
        c.save(); c.translate(x + s * r * 0.74, y - r * 0.82); c.rotate(s * 0.72);
        telHat(c, r, r * 0.09, PIRINC, function () { c.moveTo(0, r * 0.2); c.lineTo(0, 0); });
        dolu(c, 0, 0, r, [['M', -0.46, 0.04], ['C', -0.46, -0.52, 0.46, -0.52, 0.46, 0.04]], s < 0 ? '#6fd0b8' : PATINA); nokta(c, 0, -r * 0.44, r * 0.09, PIRINC, r, 0.7);
        c.restore();
      });
      nokta(c, x, y, r, R.ana, r);
      icineBoya(c, function () { c.beginPath(); c.arc(x, y, r * 0.95, 0, 6.283); }, function () { c.fillStyle = GOLGE; c.beginPath(); c.ellipse(x + r * 0.92, y + r * 0.3, r * 0.5, r * 1.2, 0.3, 0, 6.283); c.fill(); });
      nokta(c, x, y, r * 0.76, R.koyu, r, 0.8);
      c.lineCap = 'round'; for (var i = 0; i < 12; i++) { var a = i / 12 * 6.283, u = i % 3 ? 0.62 : 0.54; c.strokeStyle = KREM; c.lineWidth = r * (i % 3 ? 0.05 : 0.09); c.beginPath(); c.moveTo(x + Math.cos(a) * r * u, y + Math.sin(a) * r * u); c.lineTo(x + Math.cos(a) * r * 0.67, y + Math.sin(a) * r * 0.67); c.stroke(); }
      c.strokeStyle = ISIK; c.lineWidth = r * 0.08; c.beginPath(); c.arc(x, y, r * 0.88, 3.5, 4.4); c.stroke();
    };
    // Baş "Kurma anahtarı": tepede duran pirinç kelebek anahtar
    BAS_CIZ.anahtar = function (c, x, y, r) {
      dolu(c, x, y, r, [['M', -0.34, 0.12], ['L', -0.24, -0.12], ['L', 0.24, -0.12], ['L', 0.34, 0.12], ['Q', 0, 0.22, -0.34, 0.12]], PATINA);
      telHat(c, r, r * 0.17, PIRINC, function () { c.moveTo(x, y - r * 0.14); c.lineTo(x, y - r * 0.5); });
      [-1, 1].forEach(function (s) { telHat(c, r, r * 0.17, PIRINC, function () { c.ellipse(x + s * r * 0.36, y - r * 0.76, r * 0.3, r * 0.23, s * 0.25, 0, 6.283); }); });
      nokta(c, x, y - r * 0.68, r * 0.15, PIRINC, r, 0.8);
      c.strokeStyle = ISIK; c.lineWidth = r * 0.06; c.beginPath(); c.arc(x - r * 0.38, y - r * 0.76, r * 0.27, 3.5, 4.6); c.stroke();
    };
    // Sırt "Saat çarkları": omuz arkasında iki dişli, dakikada bir turdan yavaş döner
    EK_SIRT.carklar = {
      arka: function (c, x, y, r, t) { var k = kalinlik(r), a = (t || 0) * 0.08; disli(c, x + r * 1.02, y + r * 0.42, r * 0.62, 8, -a * 1.25 + 0.2, PATINA, k); disli(c, x - r * 0.92, y - r * 0.36, r * 0.82, 10, a, PIRINC, k); },
      on: function (c, x, y, r) {
        var kk = [['M', -0.94, 0.1], ['Q', -0.25, 0.42, 0.62, 0.62], ['L', 0.46, 0.88], ['Q', -0.4, 0.7, -0.93, 0.38]];
        dolu(c, x, y, r, kk, '#8a5530'); nokta(c, x + r * 0.02, y + r * 0.62, r * 0.21, PIRINC, r, 0.8); nokta(c, x + r * 0.02, y + r * 0.62, r * 0.1, KREM);
      }
    };
    // Çerçeve "Kadran": pirinç kare, dakika çizgileri, iki köşede dişli
    CERCEVE.kadran = function (c, x, y, s, t) {
      var q = s * 0.22, L = Math.max(2, s * 0.135), e = Math.max(1, s * 0.032), i, k;
      c.lineJoin = 'round'; c.lineWidth = L; c.strokeStyle = KONTUR; yuvarlakKare(c, x, y, s, q); c.stroke();
      var g = c.createLinearGradient(x, y, x + s, y + s); g.addColorStop(0, '#f5d079'); g.addColorStop(0.5, PIRINC); g.addColorStop(1, PIRINC_K); c.lineWidth = L * 0.62; c.strokeStyle = g; c.stroke();
      c.strokeStyle = PATINA_K; c.lineWidth = Math.max(1, s * 0.03); c.lineCap = 'butt';
      for (i = 0; i < 5; i++) { k = 0.26 + i * 0.12; [[k, 0, 0, 1], [k, 1, 0, 1], [0, k, 1, 0], [1, k, 1, 0]].forEach(function (p) { var px = x + s * p[0], py = y + s * p[1], u = L * 0.28; c.beginPath(); c.moveTo(px - p[2] * u, py - p[3] * u); c.lineTo(px + p[2] * u, py + p[3] * u); c.stroke(); }); }
      var a = (t || 0) * 0.08;
      disli(c, x + s * 0.94, y + s * 0.92, s * 0.19, 8, a, PATINA, e); disli(c, x + s * 0.05, y + s * 0.06, s * 0.15, 8, -a, PATINA, e);
    };
    // İp "Saat zinciri": pirinç tel üstünde eşit aralıklı halkalar; kıpırdamaz
    IP.saatzincir = {
      boya: function (c, x0, y0, x1, y1) { var g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, '#c08a35'); g.addColorStop(1, '#f0c664'); return g; },
      yaprak: function (c, x, y, aci, i, w) { c.save(); c.translate(x, y); c.rotate(aci); c.beginPath(); c.ellipse(0, 0, w * 1.75, w * 1.15, 0, 0, 6.283); if (w > 4) { c.lineWidth = w * 0.7 + 2.4; c.strokeStyle = KONTUR; c.stroke(); } c.lineWidth = Math.max(1, w * 0.7); c.strokeStyle = i % 2 ? '#62c9b2' : '#f0c664'; c.stroke(); c.restore(); }
    };
    // Rozet "Masa saati": 48 birimlik karede iki çan, kasa, kadran, iki ibre
    function amblemSaat(c, x, y, a, sade) {
      c.save(); c.translate(x - a * 0.95, y - a * 0.95); c.scale(a * 1.9 / 48, a * 1.9 / 48); c.lineJoin = c.lineCap = 'round';
      [[14.25, 2.426], [33.75, 3.857]].forEach(function (q) { c.beginPath(); c.arc(q[0], 12.5, 7.6, q[1], q[1] + Math.PI); c.closePath(); c.fillStyle = sade ? KONTUR : '#5cc4ad'; c.fill(); });
      c.strokeStyle = sade ? KONTUR : PIRINC; c.lineWidth = 5; c.beginPath(); c.moveTo(14, 38); c.lineTo(9.5, 44.5); c.moveTo(34, 38); c.lineTo(38.5, 44.5); c.stroke();
      c.beginPath(); c.arc(24, 27, 16, 0, 6.283); if (sade) { c.strokeStyle = SADE; c.lineWidth = 3.4; c.stroke(); } c.fillStyle = sade ? KONTUR : PIRINC; c.fill();
      if (!sade) { c.beginPath(); c.arc(24, 27, 10.5, 0, 6.283); c.fillStyle = KREM; c.fill(); }
      c.strokeStyle = sade ? SADE : KONTUR; c.lineWidth = 4; c.beginPath(); c.moveTo(24, 20); c.lineTo(24, 27); c.lineTo(29, 31); c.stroke(); c.restore();
    }
    var SADE = '#9db8ae', sr = rozetKalip(PIRINC, '#1d4a48', PATINA, PATINA_K, SADE, amblemSaat); ROZET.calarsaat = sr.suslu; ROZET['calarsaat-sade'] = sr.sade;
  })();

  // ---------- Mayıs 2027 "Bal Kovanı": bal sarısı, krem, kahve ----------
  // Dolaptaki Ateş böceği'nden ayrım: gövde tek parça ve şeritli (onun başı mor, kuyruğu ışıklı), kanat krem ve durgun, duyarga ucu koyu.
  (function () {
    var KREM = '#f8ead0', BAL = '#ffc233', BAL_K = '#d98a1c', BAL_A = '#ffe48a', KOVAN = '#5a3420', HASIR = '#e0b25a', SADE = '#c2ab86';
    OZGUN.ari = ['#ffc233', '#d98a1c']; GOZ.ari = -0.18; BAS.ari = -0.82; ATKI.ari = 0.18;
    function altiPetek(c, x, y, a, renk, k) { altigen(c, x, y, a); c.fillStyle = renk; c.fill(); if (k) { c.strokeStyle = KONTUR; c.lineWidth = k; c.lineJoin = 'round'; c.stroke(); } }
    // Karakter "Arı": yuvarlak bal gövde, iki kahve şerit, omuzda küçük kanat, iki duyarga
    GOVDE.ari = function (c, x, y, r, t, R) {
      var sal = 0.05 * Math.sin(t * 1.3);
      hale(c, x, y, r, '#ffcd5a', 0.28);
      [-1, 1].forEach(function (s) {
        elips(c, x + s * r * 1.12, y - r * 0.42, r * 0.58, r * 0.34, s * (-0.55 + sal), '#fff4d6', r); elips(c, x + s * r * 1.02, y + r * 0.1, r * 0.38, r * 0.23, s * (0.25 + sal), '#ffe7b0', r, 0.9);
        telHat(c, r, r * 0.06, KOVAN, function () { c.moveTo(x + s * r * 0.34, y - r * 0.86); c.quadraticCurveTo(x + s * r * 0.44, y - r * 1.24, x + s * r * 0.78, y - r * 1.3); }); nokta(c, x + s * r * 0.8, y - r * 1.3, r * 0.12, KOVAN, r, 0.7);
      });
      dolu(c, x, y, r, [['M', -0.16, 0.9], ['L', 0.16, 0.9], ['L', 0, 1.26]], KOVAN, 0.8);
      var g = function () { c.beginPath(); c.arc(x, y, r, 0, 6.283); };
      g(); c.fillStyle = R.ana; c.fill();
      icineBoya(c, g, function () {
        c.fillStyle = KOVAN; c.beginPath(); c.moveTo(x - r * 1.1, y + r * 0.36); c.quadraticCurveTo(x, y + r * 0.56, x + r * 1.1, y + r * 0.36); c.lineTo(x + r * 1.1, y + r * 0.6); c.quadraticCurveTo(x, y + r * 0.8, x - r * 1.1, y + r * 0.6); c.fill();
        c.beginPath(); c.moveTo(x - r, y + r * 0.8); c.quadraticCurveTo(x, y + r * 1.0, x + r, y + r * 0.8); c.lineTo(x + r, y + r * 1.2); c.lineTo(x - r, y + r * 1.2); c.fill();
        c.fillStyle = 'rgba(200,110,10,.32)'; c.beginPath(); c.ellipse(x + r * 0.9, y + r * 0.1, r * 0.48, r * 1.2, 0.2, 0, 6.283); c.fill();
        c.strokeStyle = 'rgba(255,255,255,.62)'; c.lineWidth = r * 0.1; c.lineCap = 'round'; c.beginPath(); c.arc(x, y, r * 0.78, 3.4, 4.2); c.stroke();
      });
      g(); cizgi(c, r); c.stroke();
    };
    // Baş "Hasır kovan": üç kat hasır, küçük kapı
    BAS_CIZ.hasirkovan = function (c, x, y, r, t, d) {
      [[0.12, 0.72, 0.21, HASIR], [-0.2, 0.6, 0.21, '#f0c878'], [-0.52, 0.42, 0.2, HASIR]].forEach(function (k) { yuvarlakDortgen(c, x - k[1] * r, y + (k[0] - k[2]) * r, k[1] * 2 * r, k[2] * 2 * r, k[2] * r); c.fillStyle = k[3]; c.fill(); cizgi(c, r); c.stroke(); });
      telHat(c, r, r * 0.09, '#f0c878', function () { c.arc(x, y - r * 0.8, r * 0.12, Math.PI, 6.283); });
      dolu(c, x, y, r, [['M', -0.17, 0.3], ['L', -0.17, 0.06], ['C', -0.17, -0.2, 0.17, -0.2, 0.17, 0.06], ['L', 0.17, 0.3]], KOVAN, 0.7);
      if (d) { c.strokeStyle = 'rgba(120,70,20,.5)'; c.lineWidth = r * 0.045; [[-0.5, 0.16], [-0.34, 0.16], [0.34, 0.16], [0.5, 0.16], [-0.38, -0.2], [0.38, -0.2], [-0.2, -0.52], [0, -0.52], [0.2, -0.52]].forEach(function (p) { c.beginPath(); c.moveTo(x + (p[0] - 0.04) * r, y + (p[1] + 0.09) * r); c.lineTo(x + (p[0] + 0.04) * r, y + (p[1] - 0.09) * r); c.stroke(); }); }
    };
    // Yüz "Papatya": gözün çevresinde dokuz taç yaprak; göz çiçeğin ortası olur
    YUZ_CIZ.papatya = function (c, x, y, r) {
      var i, kat; for (kat = 0; kat < 2; kat++) for (i = 0; i < 9; i++) { var a = i / 9 * 6.283 - Math.PI / 2; c.beginPath(); c.ellipse(x + Math.cos(a) * r * 0.69, y + Math.sin(a) * r * 0.69, r * 0.22, r * 0.18, a, 0, 6.283); if (!kat) { cizgi(c, r, 1.8); c.stroke(); } else { c.fillStyle = i % 2 ? '#fff' : '#fff3dc'; c.fill(); } }
      c.beginPath(); c.arc(x, y, r * 0.44, 0, 6.283); c.strokeStyle = KONTUR; c.lineWidth = r * 0.13 + kalinlik(r); c.stroke(); c.strokeStyle = '#ffb02e'; c.lineWidth = r * 0.13; c.stroke();
    };
    // Çerçeve "Kovan çıtası": ahşap çıta, üstten sızan bal, iki köşede petek
    CERCEVE.cita = function (c, x, y, s) {
      var q = s * 0.16, L = Math.max(2, s * 0.135), e = Math.max(1, s * 0.032);
      c.lineJoin = 'round'; c.lineWidth = L; c.strokeStyle = KONTUR; yuvarlakKare(c, x, y, s, q); c.stroke();
      var g = c.createLinearGradient(x, y, x, y + s); g.addColorStop(0, '#c98a4c'); g.addColorStop(1, '#8a5530'); c.lineWidth = L * 0.62; c.strokeStyle = g; c.stroke();
      // bal: üst kenarı kaplar, üç yerde sarkar
      c.beginPath(); c.moveTo(x + s * 0.16, y - L * 0.42); c.lineTo(x + s * 0.8, y - L * 0.42); c.quadraticCurveTo(x + s * 0.88, y + s * 0.02, x + s * 0.8, y + s * 0.05);
      [[0.72, 0.2], [0.52, 0.12], [0.3, 0.27]].forEach(function (p) { var u = s * 0.05; c.lineTo(x + s * p[0] + u, y + s * 0.05); c.lineTo(x + s * p[0] + u, y + s * p[1]); c.arc(x + s * p[0], y + s * p[1], u, 0, Math.PI); c.lineTo(x + s * p[0] - u, y + s * 0.05); });
      c.lineTo(x + s * 0.16, y + s * 0.05); c.quadraticCurveTo(x + s * 0.08, y + s * 0.02, x + s * 0.16, y - L * 0.42); c.closePath(); c.fillStyle = BAL; c.fill(); c.strokeStyle = KONTUR; c.lineWidth = e; c.stroke();
      c.strokeStyle = '#fff2bf'; c.lineWidth = Math.max(1, s * 0.025); c.lineCap = 'round'; c.beginPath(); c.moveTo(x + s * 0.2, y - L * 0.16); c.lineTo(x + s * 0.42, y - L * 0.16); c.stroke();
      [[0.97, 0.78, BAL_K], [0.86, 0.97, BAL], [1.06, 0.97, BAL_A], [0.02, 0.98, BAL]].forEach(function (p) { altiPetek(c, x + s * p[0], y + s * p[1], s * 0.115, p[2], e); });
    };
    // İp "Bal ipi": bal rengi tel, eşit aralıklı durgun damlalar
    IP.bal = {
      boya: function (c, x0, y0, x1, y1) { var g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, '#e09a1e'); g.addColorStop(1, '#ffcf4a'); return g; },
      yaprak: function (c, x, y, aci, i, w) { var a = w * (i % 3 === 1 ? 1.45 : 0.95); c.save(); c.translate(x, y); c.rotate(aci); c.beginPath(); c.ellipse(0, 0, a * 1.35, a, 0, 0, 6.283); c.fillStyle = '#ffd75e'; c.fill(); if (w > 4) { c.strokeStyle = KONTUR; c.lineWidth = 1.4; c.stroke(); c.fillStyle = '#fff5cf'; c.beginPath(); c.ellipse(-a * 0.3, -a * 0.35, a * 0.4, a * 0.2, 0, 0, 6.283); c.fill(); } c.restore(); }
    };
    // Rozet "Petek": üç göz petek
    function amblemPetek(c, x, y, a, sade) { [[-0.356, -0.364, BAL], [0.38, -0.364, KREM], [0.012, 0.285, BAL_K]].forEach(function (p) { altigen(c, x + a * p[0], y + a * p[1], a * 0.435); if (sade) { c.strokeStyle = SADE; c.lineWidth = a * 0.13; c.stroke(); } c.fillStyle = sade ? KONTUR : p[2]; c.fill(); }); }
    var pr = rozetKalip(BAL, '#4a2a1a', KREM, BAL_K, SADE, amblemPetek); ROZET.petek = pr.suslu; ROZET['petek-sade'] = pr.sade;
  })();

  var api = { IP: IP, ipSus: ipSus, telBoya: IP.kizgin.boya, kur: kur, ekle: ekle, ciz: ciz, ayrinti: ayrinti, cerceve: cerceve, rozet: rozet, kar: kar, OZGUN: OZGUN, KARAKTERLER: Object.keys(GOVDE), BASLAR: Object.keys(BAS_CIZ), YUZLER: Object.keys(YUZ_CIZ) };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.KuyuKarakter = api;
})(typeof window !== 'undefined' ? window : this);
