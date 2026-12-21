/* Hoook · yarışla kazanılan ödüllerin çizimleri (Görev 45, v0.99.118). Tarayıcıda window.KuyuOdulCiz.
   karakter.js'in kalıbı: ölçüler r cinsinden, kontur r × 0,11 (en çok 4 px), d ayrıntı kademesi (0 oyun içi, 1 kart, 2 önizleme), ışık sol üstten.
   Yalnız ?yaris=2 açıkken karakter.js'e kaydolur (KuyuKarakter.ekle); kapalıyken hiçbir şey çizmez. */
(function (root) {
  'use strict';
  var KK = root.KuyuKarakter, KONTUR = '#1a0f2e', KOYU = 'rgba(26,15,46,.30)', ISIK = 'rgba(255,255,255,.42)', T = 6.2832;
  function kalin(r) { return Math.min(4, Math.max(1, r * 0.11)); }
  function cizgi(c, r, k) { c.lineWidth = kalin(r) * (k || 1); c.strokeStyle = KONTUR; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); }
  function icine(c, yol, boya) { c.save(); yol(); c.clip(); boya(); c.restore(); }
  function yildiz(c, x, y, r) { c.beginPath(); for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); }
  function elmas(c, x, y, g, h) { c.beginPath(); c.moveTo(x, y - h); c.lineTo(x + g, y); c.lineTo(x, y + h); c.lineTo(x - g, y); c.closePath(); }

  // ---------- sezon kostümü: Kış Işığı pelerini (Aralık 2026) ----------
  // Aynı pelerin: kumaş, kürk yaka, göğüste ışık tokası. Basamakla bir ayrıntı eklenir.
  //   0 Bronze·Silver sade · 1 Gold altın kenar · 2 Platinum buz deseni · 3 Diamond kuzey ışığı etek · 4 Master omuz buzları · 5 Challenger gece kumaşı, yıldızlar, altın yaka
  var KIS = [
    { kenar: '#dfeaf6', toka: '#ffd98a' }, { kenar: '#ffcf4a', toka: '#ffe58a' }, { kenar: '#c9fbf4', toka: '#eafffb', desen: 1 },
    { kenar: '#cfe0ff', toka: '#e6efff', desen: 1, isik: 1 }, { kenar: '#ecdcff', toka: '#f6ecff', desen: 1, isik: 1, buz: 1 }, { kenar: '#ffcf4a', toka: '#fff3c0', desen: 2, isik: 1, buz: 1, yaka: 1 }];
  function kuzey(c, x0, x1) { var g = c.createLinearGradient(x0, 0, x1, 0); ['#5fffb0', '#4fd8e0', '#8f9dff', '#d68aff'].forEach(function (k, i) { g.addColorStop(i / 3, k); }); return g; }
  function kisArka(b) {
    var B = KIS[b];
    return function (c, x, y, r, t, renk, d) {
      var s = Math.sin(t * 2.6) * r * 0.07;
      if (B.buz) [-1, 1].forEach(function (q) { // omuz buzları: ikişer kristal
        [[0.72, 0.02, 0.5], [0.98, 0.2, 0.36]].forEach(function (k) {
          c.save(); c.translate(x + q * k[0] * r, y + k[1] * r); c.rotate(q * 0.62);
          c.beginPath(); c.moveTo(-0.12 * r, 0.12 * r); c.lineTo(-0.1 * r, -k[2] * 0.6 * r); c.lineTo(0, -k[2] * r); c.lineTo(0.1 * r, -k[2] * 0.6 * r); c.lineTo(0.12 * r, 0.12 * r); c.closePath();
          c.fillStyle = '#d6f1ff'; c.fill(); if (d) { c.save(); c.clip(); c.fillStyle = 'rgba(90,150,220,.4)'; c.fillRect(0, -r, r, 2 * r); c.restore(); } cizgi(c, r, 0.8); c.restore();
        });
      });
      var yol = function () {
        c.beginPath(); c.moveTo(x - 0.62 * r, y - 0.02 * r); c.lineTo(x + 0.62 * r, y - 0.02 * r);
        c.quadraticCurveTo(x + 0.98 * r, y + 0.55 * r, x + 1.12 * r + s, y + 1.24 * r);
        c.quadraticCurveTo(x + 0.75 * r + s, y + 1.4 * r, x + 0.4 * r + s * 0.6, y + 1.3 * r); c.quadraticCurveTo(x + s * 0.4, y + 1.5 * r, x - 0.4 * r + s * 0.6, y + 1.3 * r);
        c.quadraticCurveTo(x - 0.75 * r + s, y + 1.4 * r, x - 1.12 * r + s, y + 1.24 * r); c.quadraticCurveTo(x - 0.98 * r, y + 0.55 * r, x - 0.62 * r, y - 0.02 * r); c.closePath();
      };
      var etek = function (yk) { c.beginPath(); c.moveTo(x - 1.2 * r + s, y + (1.2 - yk) * r); c.quadraticCurveTo(x - 0.75 * r + s, y + (1.36 - yk) * r, x - 0.4 * r + s * 0.6, y + (1.26 - yk) * r); c.quadraticCurveTo(x + s * 0.4, y + (1.46 - yk) * r, x + 0.4 * r + s * 0.6, y + (1.26 - yk) * r); c.quadraticCurveTo(x + 0.75 * r + s, y + (1.36 - yk) * r, x + 1.2 * r + s, y + (1.2 - yk) * r); };
      yol(); c.fillStyle = renk; c.fill();
      icine(c, yol, function () {
        if (d) { c.fillStyle = KOYU; c.beginPath(); c.moveTo(x + 0.3 * r, y - 0.1 * r); c.quadraticCurveTo(x + 0.62 * r, y + 0.7 * r, x + 0.55 * r + s, y + 1.6 * r); c.lineTo(x + 1.6 * r, y + 1.6 * r); c.lineTo(x + 1.6 * r, y - 0.1 * r); c.closePath(); c.fill(); }
        c.lineCap = 'butt';
        if (B.isik) { c.strokeStyle = kuzey(c, x - r, x + r); c.lineWidth = r * 0.17; c.globalAlpha = 0.9; etek(0.3); c.stroke(); c.globalAlpha = 1; }
        c.strokeStyle = B.kenar; c.lineWidth = r * 0.2; etek(0.03); c.stroke();
        if (d && B.desen) { // eteğin üstünde küçük işaretler: kar tanesi, son basamakta yıldız
          [[-0.72, 0.72], [-0.36, 0.92], [0.4, 0.9], [0.76, 0.68]].forEach(function (q, i) {
            var px = x + q[0] * r + s * 0.7, py = y + q[1] * r - (B.isik ? 0.12 * r : 0), g = r * (i % 2 ? 0.07 : 0.09);
            if (B.desen === 2) { yildiz(c, px, py, g * 1.1); c.fillStyle = '#ffe9a0'; c.fill(); return; }
            c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = Math.max(0.8, r * 0.03); c.beginPath();
            for (var j = 0; j < 3; j++) { var a = j * Math.PI / 3; c.moveTo(px - Math.cos(a) * g, py - Math.sin(a) * g); c.lineTo(px + Math.cos(a) * g, py + Math.sin(a) * g); } c.stroke();
          });
        }
        if (d) { c.strokeStyle = ISIK; c.lineWidth = r * 0.05; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 0.74 * r, y + 0.3 * r); c.quadraticCurveTo(x - 0.9 * r, y + 0.7 * r, x - 0.98 * r + s, y + 1.02 * r); c.stroke(); }
      });
      yol(); cizgi(c, r);
    };
  }
  // Önde: iki yana açılan pelerin kanadı, bulut gibi yumuşak kürk yaka, ortada ışık tokası. yy: atkının yüksekliği (karaktere göre)
  function kisOn(b) {
    var B = KIS[b];
    return function (c, x, y, r, t, d, yy, renk) {
      var ky = y + yy * r + 0.12 * r, s = Math.sin(t * 2.6) * r * 0.07, alt = y + 1.16 * r;
      [-1, 1].forEach(function (q) {
        var kanat = function () {
          c.beginPath(); c.moveTo(x + q * 0.12 * r, ky + 0.2 * r); c.lineTo(x + q * 0.88 * r, ky - 0.02 * r); c.quadraticCurveTo(x + q * 1.1 * r, y + 0.7 * r, x + q * 1.12 * r + s, alt);
          c.quadraticCurveTo(x + q * 0.86 * r + s, alt + 0.14 * r, x + q * 0.58 * r + s * 0.7, alt + 0.04 * r); c.quadraticCurveTo(x + q * 0.42 * r, y + 0.86 * r, x + q * 0.12 * r, ky + 0.2 * r); c.closePath();
        };
        var bant = function (yk, w, boya) { c.beginPath(); c.moveTo(x + q * 0.3 * r + s * 0.6, alt - (yk + 0.1) * r); c.quadraticCurveTo(x + q * 0.8 * r + s, alt + (0.12 - yk) * r, x + q * 1.3 * r + s, alt - yk * r); c.strokeStyle = boya; c.lineWidth = w * r; c.lineCap = 'butt'; c.stroke(); };
        kanat(); c.fillStyle = renk; c.fill();
        icine(c, kanat, function () {
          if (d && q > 0) { c.fillStyle = 'rgba(26,15,46,.24)'; c.fillRect(x + 0.62 * r, y - r, r, 3 * r); }
          if (B.isik) bant(0.3, 0.16, kuzey(c, x - r, x + r));
          bant(0.04, 0.2, B.kenar);
          if (d && B.desen) { // küçük işaret: kar tanesi, son basamakta yıldız
            var px = x + q * 0.74 * r + s * 0.5, py = y + 0.62 * r, g = r * 0.1;
            if (B.desen === 2) { yildiz(c, px, py, g); c.fillStyle = '#ffe9a0'; c.fill(); yildiz(c, px - q * 0.24 * r, py - 0.2 * r, g * 0.6); c.fill(); }
            else { c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = Math.max(0.8, r * 0.035); c.lineCap = 'round'; c.beginPath(); for (var j = 0; j < 3; j++) { var a = j * Math.PI / 3 + 0.5; c.moveTo(px - Math.cos(a) * g, py - Math.sin(a) * g); c.lineTo(px + Math.cos(a) * g, py + Math.sin(a) * g); } c.stroke(); }
          }
          if (d && q < 0) { c.strokeStyle = ISIK; c.lineWidth = r * 0.05; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 0.9 * r, ky + 0.3 * r); c.quadraticCurveTo(x - r, y + 0.7 * r, x - 1.02 * r + s, alt - 0.24 * r); c.stroke(); }
        });
        kanat(); cizgi(c, r, 0.85);
      });
      // yaka: üst üste binen yumuşak toplar (önce kontur, sonra kürk)
      var N = 7, P = []; for (var i = 0; i < N; i++) { var u = i / (N - 1) * 2 - 1; P.push([x + u * 0.8 * r, ky + (1 - u * u) * 0.24 * r, (0.19 + 0.03 * (i % 2)) * r]); }
      var kn = kalin(r) * 0.9;
      c.fillStyle = KONTUR; P.forEach(function (k) { c.beginPath(); c.arc(k[0], k[1], k[2] + kn, 0, T); c.fill(); });
      c.fillStyle = '#f3f7fc'; P.forEach(function (k) { c.beginPath(); c.arc(k[0], k[1], k[2], 0, T); c.fill(); });
      if (d) { c.fillStyle = 'rgba(70,100,150,.2)'; P.forEach(function (k) { c.save(); c.beginPath(); c.arc(k[0], k[1], k[2], 0, T); c.clip(); c.beginPath(); c.arc(k[0] + 0.04 * r, k[1] + 0.2 * r, k[2], 0, T); c.fill(); c.restore(); }); }
      if (B.yaka) { c.beginPath(); c.moveTo(x - 0.74 * r, ky + 0.02 * r); c.quadraticCurveTo(x, ky + 0.46 * r, x + 0.74 * r, ky + 0.02 * r); c.lineCap = 'round'; c.strokeStyle = KONTUR; c.lineWidth = r * 0.09 + kn; c.stroke(); c.strokeStyle = '#ffcf4a'; c.lineWidth = r * 0.08; c.stroke(); }
      var tr = 0.17 * r, ty = ky + 0.36 * r; // ışık tokası
      if (d) { var g2 = c.createRadialGradient(x, ty, 0, x, ty, r * 0.46); g2.addColorStop(0, 'rgba(255,226,150,.55)'); g2.addColorStop(1, 'rgba(255,226,150,0)'); c.fillStyle = g2; c.fillRect(x - r * 0.5, ty - r * 0.5, r, r); }
      if (b >= 2) elmas(c, x, ty, tr, tr * 1.25); else { c.beginPath(); c.arc(x, ty, tr, 0, T); }
      c.fillStyle = B.toka; c.fill(); cizgi(c, r, 0.8);
      if (d) { c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.arc(x - tr * 0.3, ty - tr * 0.35, tr * 0.26, 0, T); c.fill(); }
    };
  }

  // ---------- sezon kostümü: Buz Camı pelerini (Ocak 2027, Buz Feneri teması) ----------
  // Kurşun çizgili buz camı panolar, sarkıt etek, metal fener yakası, mavi alevli fener toka. Basamaklar birikerek büyür:
  //   0 Bronze·Silver sade cam · 1 Gold altın kurşun · 2 Platinum kırık cam yüzleri · 3 Diamond etekte mavi alev ışığı · 4 Master omuz fenerleri · 5 Challenger gece camı, altın kurşun, buz tacı yaka
  var METAL = '#4a5680', ALEV = '#5cc8ff';
  var BUZ = [
    { kursun: '#e9f7ff', uc: '#e4f6ff' }, { kursun: '#ffcf4a', uc: '#e4f6ff' }, { kursun: '#e6fffb', uc: '#d8fffa', yuz: 1 },
    { kursun: '#e2e9ff', uc: '#dfe9ff', yuz: 1, isik: 1 }, { kursun: '#f1e6ff', uc: '#eee4ff', yuz: 1, isik: 1, fener: 1 }, { kursun: '#ffcf4a', uc: '#bfe8ff', yuz: 1, isik: 1, fener: 1, tac: 1 }];
  function sarkitli(c, x0, x1, yk, boy) { // x0'dan x1'e sarkıtlı etek: vadiler yk'de, uçlar aşağıda
    var n = boy.length, g = (x1 - x0) / n; for (var i = 0; i < n; i++) { c.lineTo(x0 + g * (i + 0.5), yk + boy[i]); c.lineTo(x0 + g * (i + 1), yk); }
  }
  function camBoya(c, x, y0, y1, r, renk, B, d) { // cam: üstte açık, altta renk; Diamond ve üstünde etekten yukarı mavi alev ışığı
    c.fillStyle = renk; c.fillRect(x - 2 * r, y0 - r, 4 * r, y1 - y0 + 3 * r);
    var g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(255,255,255,' + (B.tac ? 0.12 : 0.34) + ')'); g.addColorStop(0.55, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x - 2 * r, y0, 4 * r, y1 - y0);
    if (B.isik) { g = c.createLinearGradient(0, y1 + 0.2 * r, 0, y1 - (B.tac ? 0.42 : 0.75) * r); g.addColorStop(0, d ? 'rgba(130,232,255,.95)' : 'rgba(130,232,255,.8)'); g.addColorStop(1, 'rgba(92,200,255,0)'); c.fillStyle = g; c.fillRect(x - 2 * r, y1 - r, 4 * r, 2 * r); }
  }
  function fenercik(c, x, y, r, t, d) { // küçük fener: metal başlık, buz cam, mavi alev
    if (d) { var h = c.createRadialGradient(x, y, 0, x, y, r * 2); h.addColorStop(0, 'rgba(120,220,255,.5)'); h.addColorStop(1, 'rgba(120,220,255,0)'); c.fillStyle = h; c.fillRect(x - 2 * r, y - 2 * r, 4 * r, 4 * r); }
    c.beginPath(); c.moveTo(x - 0.62 * r, y - 0.55 * r); c.lineTo(x + 0.62 * r, y - 0.55 * r); c.lineTo(x + 0.78 * r, y + 0.6 * r); c.lineTo(x - 0.78 * r, y + 0.6 * r); c.closePath(); c.fillStyle = '#e6f8ff'; c.fill(); c.lineWidth = Math.max(0.9, r * 0.24); c.strokeStyle = KONTUR; c.lineJoin = 'round'; c.stroke();
    var f = r * (0.86 + 0.08 * Math.sin(t * 7)); c.beginPath(); c.moveTo(x - 0.34 * r, y + 0.42 * r); c.quadraticCurveTo(x - 0.34 * r, y, x, y + 0.42 * r - f); c.quadraticCurveTo(x + 0.34 * r, y, x + 0.34 * r, y + 0.42 * r); c.closePath(); c.fillStyle = '#2f9df0'; c.fill();
    c.beginPath(); c.moveTo(x - 0.8 * r, y - 0.5 * r); c.lineTo(x, y - 1.15 * r); c.lineTo(x + 0.8 * r, y - 0.5 * r); c.closePath(); c.fillStyle = METAL; c.fill(); c.stroke();
  }
  function buzArka(b) {
    var B = BUZ[b];
    return function (c, x, y, r, t, renk, d) {
      var s = Math.sin(t * 2.2) * r * 0.05, alt = y + 1.1 * r;
      if (B.tac) [[-1.12, 0.6], [-0.88, 0.95], [0.88, 0.95], [1.12, 0.6]].forEach(function (k) { // buz tacı yaka: yukarı bakan kristaller
        c.save(); c.translate(x + k[0] * r, y + 0.12 * r); c.rotate(k[0] * 0.55); c.beginPath(); c.moveTo(-0.14 * r, 0.1 * r); c.lineTo(-0.12 * r, -k[1] * 0.62 * r); c.lineTo(0, -k[1] * r); c.lineTo(0.12 * r, -k[1] * 0.62 * r); c.lineTo(0.14 * r, 0.1 * r); c.closePath();
        c.fillStyle = '#d9f4ff'; c.fill(); if (d) { c.save(); c.clip(); c.fillStyle = 'rgba(80,170,240,.55)'; c.fillRect(0, -r, r, 2 * r); c.restore(); } cizgi(c, r, 0.8); c.restore();
      });
      var yol = function () {
        c.beginPath(); c.moveTo(x - 0.6 * r, y - 0.02 * r); c.lineTo(x + 0.6 * r, y - 0.02 * r); c.lineTo(x + 0.98 * r, y + 0.5 * r); c.lineTo(x + 1.14 * r + s, alt);
        sarkitli(c, x + 1.14 * r + s, x - 1.14 * r + s, alt, [0.34 * r, 0.2 * r, 0.44 * r, 0.26 * r, 0.44 * r, 0.2 * r, 0.34 * r]); c.lineTo(x - 0.98 * r, y + 0.5 * r); c.closePath();
      };
      yol(); c.fillStyle = renk; c.fill();
      icine(c, yol, function () {
        camBoya(c, x, y, alt, r, renk, B, d);
        if (d) { c.fillStyle = KOYU; c.fillRect(x + 0.5 * r, y - r, 2 * r, 4 * r); }
        c.strokeStyle = B.kursun; c.lineWidth = Math.max(0.9, r * 0.07); c.lineCap = 'butt'; c.beginPath(); // kurşun çizgiler
        [-0.62, 0, 0.62].forEach(function (k) { c.moveTo(x + k * 0.7 * r, y); c.lineTo(x + k * 1.12 * r + s, alt + 0.5 * r); }); c.moveTo(x - 1.3 * r + s, alt - 0.02 * r); c.lineTo(x + 1.3 * r + s, alt - 0.02 * r); c.stroke();
      });
      yol(); cizgi(c, r);
    };
  }
  // Önde: iki yana açılan cam kanat (sarkıt uçlu), ortası açık; metal yaka ve fener toka
  function buzOn(b) {
    var B = BUZ[b];
    return function (c, x, y, r, t, d, yy, renk) {
      var ky = y + yy * r + 0.12 * r, s = Math.sin(t * 2.2) * r * 0.05, alt = y + 1.02 * r;
      [-1, 1].forEach(function (q) {
        var X = function (k) { return x + q * k * r; };
        var kanat = function () {
          c.beginPath(); c.moveTo(X(0.14), ky + 0.16 * r); c.lineTo(X(0.86), ky - 0.04 * r); c.lineTo(X(1.08), y + 0.62 * r); c.lineTo(X(1.16) + s, alt);
          sarkitli(c, X(1.16) + s, X(0.56) + s * 0.7, alt, [0.36 * r, 0.2 * r, 0.4 * r]); c.lineTo(X(0.42), y + 0.7 * r); c.closePath();
        };
        kanat(); c.fillStyle = renk; c.fill();
        icine(c, kanat, function () {
          camBoya(c, x, ky, alt, r, renk, B, d);
          if (d && B.yuz) { // kırık cam yüzleri
            c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.moveTo(X(0.86), ky); c.lineTo(X(1.2), y + 0.66 * r); c.lineTo(X(0.76), y + 0.5 * r); c.closePath(); c.fill();
            c.fillStyle = 'rgba(20,40,110,.2)'; c.beginPath(); c.moveTo(X(0.76), y + 0.5 * r); c.lineTo(X(1.2), y + 0.66 * r); c.lineTo(X(0.9) + s, alt + 0.1 * r); c.closePath(); c.fill();
          }
          if (d && q > 0) { c.fillStyle = 'rgba(26,15,46,.2)'; c.fillRect(x + 0.9 * r, y - r, r, 4 * r); }
          c.strokeStyle = B.kursun; c.lineWidth = Math.max(0.9, r * 0.075); c.lineCap = 'butt'; c.beginPath(); // kurşun çizgiler: boyuna bir, enine bir, etek üstü
          c.moveTo(X(0.5), ky); c.lineTo(X(0.76), y + 0.5 * r); c.lineTo(X(0.86) + s, alt + 0.02 * r); c.moveTo(X(0.36), y + 0.58 * r); c.lineTo(X(0.76), y + 0.5 * r); c.lineTo(X(1.2), y + 0.66 * r); c.moveTo(X(0.4) + s, alt); c.lineTo(X(1.3) + s, alt); c.stroke();
          c.fillStyle = B.uc; if (d) c.globalAlpha = 0.85; c.beginPath(); [[1.06, 0.36], [0.86, 0.2], [0.66, 0.4]].forEach(function (k) { c.moveTo(X(k[0] - 0.07) + s, alt + 0.06 * r); c.lineTo(X(k[0]) + s, alt + k[1] * r); c.lineTo(X(k[0] + 0.07) + s, alt + 0.06 * r); }); c.fill(); c.globalAlpha = 1; // sarkıt uçları
          if (b === 5 && d) { c.fillStyle = '#ffe9a0'; yildiz(c, X(0.62), y + 0.36 * r, 0.08 * r); c.fill(); yildiz(c, X(0.98), y + 0.82 * r, 0.09 * r); c.fill(); }
        });
        kanat(); cizgi(c, r, 0.85);
        if (B.fener) fenercik(c, X(1.02), ky + 0.16 * r, 0.24 * r, t + q, d);
      });
      // metal fener yakası: köşeli bant, altın ya da buz perçinler
      var yaka = function () { c.beginPath(); c.moveTo(x - 0.92 * r, ky - 0.16 * r); c.lineTo(x - 0.44 * r, ky + 0.1 * r); c.lineTo(x + 0.44 * r, ky + 0.1 * r); c.lineTo(x + 0.92 * r, ky - 0.16 * r); c.lineTo(x + 0.92 * r, ky + 0.1 * r); c.lineTo(x + 0.48 * r, ky + 0.36 * r); c.lineTo(x - 0.48 * r, ky + 0.36 * r); c.lineTo(x - 0.92 * r, ky + 0.1 * r); c.closePath(); };
      yaka(); c.fillStyle = METAL; c.fill();
      if (d) icine(c, yaka, function () { c.strokeStyle = 'rgba(190,215,255,.55)'; c.lineWidth = r * 0.08; c.beginPath(); c.moveTo(x - 0.92 * r, ky - 0.13 * r); c.lineTo(x - 0.44 * r, ky + 0.13 * r); c.lineTo(x + 0.44 * r, ky + 0.13 * r); c.lineTo(x + 0.92 * r, ky - 0.13 * r); c.stroke(); });
      yaka(); cizgi(c, r, 0.85);
      if (d) { c.fillStyle = B.kursun; [-0.68, 0.68].forEach(function (k) { c.beginPath(); c.arc(x + k * r, ky + 0.1 * r, 0.065 * r, 0, T); c.fill(); }); }
      fenercik(c, x, ky + 0.38 * r, 0.27 * r, t, d);
    };
  }

  // ---------- başarım: Tırmanıcı ipi (hiç düşmeden) ----------
  function kangalArka(c, x, y, r, t, renk, d) { // kayışın arkadan görünen ucu
    c.beginPath(); c.moveTo(x - 0.7 * r, y + 0.1 * r); c.lineTo(x - 0.98 * r, y - 0.06 * r); c.lineCap = 'round'; c.strokeStyle = KONTUR; c.lineWidth = r * 0.2 + kalin(r) * 1.5; c.stroke(); c.strokeStyle = '#b8324a'; c.lineWidth = r * 0.2; c.stroke();
  }
  function kangalOn(c, x, y, r, t, d, yy, renk) { // göğüste çapraz kayış, yanda asılı ip kangalı
    var ky = y + yy * r + 0.1 * r, cz = function (w, boya) { c.beginPath(); c.moveTo(x - 0.86 * r, ky - 0.08 * r); c.quadraticCurveTo(x - 0.1 * r, ky + 0.42 * r, x + 0.74 * r, ky + 0.34 * r); c.strokeStyle = boya; c.lineWidth = w; c.lineCap = 'round'; c.stroke(); };
    cz(r * 0.2 + kalin(r) * 1.5, KONTUR); cz(r * 0.2, '#e2445c');
    if (d) { c.save(); c.setLineDash([r * 0.07, r * 0.07]); cz(r * 0.03, 'rgba(255,255,255,.55)'); c.restore(); }
    c.save(); c.translate(x + 0.8 * r, ky + 0.34 * r); c.rotate(-0.12 + Math.sin(t * 2.4) * 0.05);
    var ip = r * 0.13, K2 = kalin(r) * 1.4; // üç tur ip, üstte sarılmış boğum, altta sarkan uç
    c.lineCap = 'round'; c.beginPath(); c.moveTo(0.1 * r, 0.86 * r); c.quadraticCurveTo(0.3 * r, 1.02 * r, 0.2 * r, 1.22 * r); c.strokeStyle = KONTUR; c.lineWidth = ip + K2; c.stroke(); c.strokeStyle = '#c99556'; c.lineWidth = ip; c.stroke();
    [[-0.12, '#b98246'], [0.12, '#c99556'], [0, renk]].forEach(function (q) {
      c.beginPath(); c.ellipse(q[0] * r, 0.5 * r, 0.25 * r, 0.42 * r, 0, 0, T); c.strokeStyle = KONTUR; c.lineWidth = ip + K2; c.stroke(); c.strokeStyle = q[1]; c.lineWidth = ip; c.stroke();
      if (d) { c.strokeStyle = 'rgba(26,15,46,.32)'; c.lineWidth = Math.max(0.7, r * 0.025); c.beginPath(); for (var k = 0; k < 16; k++) { var a = k / 16 * T; c.moveTo((q[0] + Math.cos(a) * 0.2) * r, (0.5 + Math.sin(a) * 0.37) * r); c.lineTo((q[0] + Math.cos(a + 0.22) * 0.3) * r, (0.5 + Math.sin(a + 0.22) * 0.47) * r); } c.stroke(); }
    });
    c.beginPath(); c.roundRect ? c.roundRect(-0.24 * r, 0.02 * r, 0.48 * r, 0.24 * r, 0.09 * r) : c.rect(-0.24 * r, 0.02 * r, 0.48 * r, 0.24 * r); c.fillStyle = renk; c.fill(); cizgi(c, r, 0.8);
    if (d) { c.strokeStyle = 'rgba(26,15,46,.4)'; c.lineWidth = Math.max(0.7, r * 0.03); c.beginPath(); c.moveTo(-0.1 * r, 0.05 * r); c.lineTo(-0.1 * r, 0.23 * r); c.moveTo(0.05 * r, 0.05 * r); c.lineTo(0.05 * r, 0.23 * r); c.stroke(); }
    c.restore();
  }

  // ---------- başarım başlıkları ve gözlük ----------
  var BAS = {
    // Zafer bandı: alında kırmızı kuşak, yanda düğüm ve iki uç, ortada altın halka
    zafer: function (c, x, y, r, t, d) {
      var s = Math.sin(t * 3) * 0.05 * r, uc = function (dx, dy) { c.beginPath(); c.moveTo(x + 0.62 * r, y + 0.16 * r); c.quadraticCurveTo(x + 0.95 * r, y + dy * 0.4 * r, x + dx * r, y + dy * r + s); c.lineTo(x + (dx - 0.16) * r, y + (dy + 0.2) * r + s); c.quadraticCurveTo(x + 0.85 * r, y + (dy * 0.4 + 0.18) * r, x + 0.6 * r, y + 0.32 * r); c.closePath(); c.fillStyle = '#c42c3c'; c.fill(); cizgi(c, r, 0.85); };
      uc(1.3, -0.12); uc(1.2, 0.36);
      var b = function () { c.beginPath(); c.moveTo(x - 0.72 * r, y + 0.12 * r); c.quadraticCurveTo(x, y - 0.22 * r, x + 0.72 * r, y + 0.12 * r); c.lineTo(x + 0.78 * r, y + 0.4 * r); c.quadraticCurveTo(x, y + 0.06 * r, x - 0.78 * r, y + 0.4 * r); c.closePath(); };
      b(); c.fillStyle = '#e8404e'; c.fill();
      if (d) icine(c, b, function () { c.fillStyle = KOYU; c.fillRect(x + 0.3 * r, y - r, r, 2 * r); c.strokeStyle = ISIK; c.lineWidth = r * 0.05; c.beginPath(); c.moveTo(x - 0.62 * r, y + 0.17 * r); c.quadraticCurveTo(x - 0.35 * r, y + 0.02 * r, x - 0.05 * r, y - 0.01 * r); c.stroke(); });
      b(); cizgi(c, r, 0.95);
      c.beginPath(); c.arc(x + 0.66 * r, y + 0.24 * r, 0.12 * r, 0, T); c.fillStyle = '#e8404e'; c.fill(); cizgi(c, r, 0.8);
      c.beginPath(); c.arc(x - 0.02 * r, y + 0.08 * r, 0.13 * r, 0, T); c.strokeStyle = KONTUR; c.lineWidth = r * 0.09 + kalin(r) * 1.2; c.stroke(); c.strokeStyle = '#ffcf4a'; c.lineWidth = r * 0.09; c.stroke();
    },
    // Rüzgâr miğferi: yuvarlak hafif miğfer, iki yanda küçük kanat, ortada mavi çizgi
    ruzgar: function (c, x, y, r, t, d) {
      var ac = Math.sin(t * 5) * 0.07;
      [-1, 1].forEach(function (s) {
        c.save(); c.translate(x + s * 0.6 * r, y - 0.02 * r); c.rotate(s * (0.1 + ac)); c.scale(s, 1);
        var k = function () { c.beginPath(); c.moveTo(-0.08 * r, 0.14 * r); c.quadraticCurveTo(0.06 * r, -0.34 * r, 0.66 * r, -0.62 * r); c.quadraticCurveTo(0.6 * r, -0.38 * r, 0.46 * r, -0.26 * r); c.quadraticCurveTo(0.56 * r, -0.24 * r, 0.6 * r, -0.26 * r); c.quadraticCurveTo(0.5 * r, -0.04 * r, 0.32 * r, 0.02 * r); c.quadraticCurveTo(0.4 * r, 0.06 * r, 0.46 * r, 0.05 * r); c.quadraticCurveTo(0.3 * r, 0.26 * r, -0.08 * r, 0.22 * r); c.closePath(); };
        k(); c.fillStyle = '#f4f8ff'; c.fill(); if (d) icine(c, k, function () { c.fillStyle = 'rgba(80,120,190,.28)'; c.beginPath(); c.ellipse(0.4 * r, 0.2 * r, 0.5 * r, 0.24 * r, -0.5, 0, T); c.fill(); }); k(); cizgi(c, r, 0.85); c.restore();
      });
      var m = function () { c.beginPath(); c.moveTo(x - 0.72 * r, y + 0.26 * r); c.bezierCurveTo(x - 0.78 * r, y - 0.42 * r, x - 0.4 * r, y - 0.66 * r, x, y - 0.66 * r); c.bezierCurveTo(x + 0.4 * r, y - 0.66 * r, x + 0.78 * r, y - 0.42 * r, x + 0.72 * r, y + 0.26 * r); c.quadraticCurveTo(x, y + 0.02 * r, x - 0.72 * r, y + 0.26 * r); c.closePath(); };
      m(); c.fillStyle = '#ffc93f'; c.fill();
      icine(c, m, function () {
        if (d) { c.fillStyle = KOYU; c.beginPath(); c.ellipse(x + 0.7 * r, y - 0.1 * r, 0.42 * r, 0.9 * r, 0, 0, T); c.fill(); }
        c.fillStyle = '#4c9fff'; c.fillRect(x - 0.12 * r, y - r, 0.24 * r, 2 * r);
        if (d) { c.strokeStyle = ISIK; c.lineWidth = r * 0.07; c.lineCap = 'round'; c.beginPath(); c.arc(x - 0.08 * r, y - 0.02 * r, 0.5 * r, 3.5, 4.3); c.stroke(); }
      });
      m(); cizgi(c, r);
    }
  };
  var YUZ = {
    // Üç TAM gözlüğü: gözün çevresinde nişan halkası, üstünde üç nokta (üç TAM), yanda kayış
    vizor: function (c, x, y, r, t, d) {
      c.beginPath(); c.moveTo(x - 0.98 * r, y - 0.06 * r); c.lineTo(x - 0.48 * r, y); c.moveTo(x + 0.98 * r, y - 0.06 * r); c.lineTo(x + 0.48 * r, y); c.lineCap = 'round'; c.strokeStyle = KONTUR; c.lineWidth = r * 0.15 + kalin(r); c.stroke(); c.strokeStyle = '#35507a'; c.lineWidth = r * 0.13; c.stroke();
      c.beginPath(); c.arc(x, y, 0.5 * r, 0, T); c.strokeStyle = KONTUR; c.lineWidth = r * 0.16 + kalin(r) * 1.3; c.stroke(); c.strokeStyle = '#5cc8ff'; c.lineWidth = r * 0.16; c.stroke();
      if (d) { c.strokeStyle = ISIK; c.lineWidth = r * 0.05; c.beginPath(); c.arc(x, y, 0.52 * r, 3.4, 4.5); c.stroke(); c.fillStyle = 'rgba(92,200,255,.16)'; c.beginPath(); c.arc(x, y, 0.42 * r, 0, T); c.fill(); }
      c.strokeStyle = KONTUR; c.lineWidth = Math.max(1, r * 0.05); c.beginPath(); [0, 1, 2, 3].forEach(function (k) { var a = k * Math.PI / 2; c.moveTo(x + Math.cos(a) * 0.43 * r, y + Math.sin(a) * 0.43 * r); c.lineTo(x + Math.cos(a) * 0.57 * r, y + Math.sin(a) * 0.57 * r); }); c.stroke();
      [-1, 0, 1].forEach(function (k) { var a = -Math.PI / 2 + k * 0.42; c.beginPath(); c.arc(x + Math.cos(a) * 0.68 * r, y + Math.sin(a) * 0.68 * r, 0.09 * r, 0, T); c.fillStyle = '#ffe08a'; c.fill(); cizgi(c, r, 0.6); });
    }
  };

  // ---------- rank çerçevesi (7 kademe) ----------
  // İnce tek çizgi; her kademede bir ayrıntı eklenir: 0 sade · 1 iç ışık · 2 köşe perçinleri · 3 üstte yıldız · 4 üstte mücevher · 5 yanlarda defne · 6 taç
  var RZ = [['#c8743a', '#efa772'], ['#9fb3c8', '#e2ebf4'], ['#f2b928', '#ffe58a'], ['#35c2b3', '#a8f2e8'], ['#4c86ff', '#b3d0ff'], ['#9558ee', '#d6bcff'], ['#e0473c', '#ffb3a8']];
  function kare(c, x, y, s, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + s, y, x + s, y + s, r); c.arcTo(x + s, y + s, x, y + s, r); c.arcTo(x, y + s, x, y, r); c.arcTo(x, y, x + s, y, r); c.closePath(); }
  function rankCerceve(k) {
    return function (c, x, y, s) {
      var R = s * 0.22, L = Math.max(2, s * 0.085), A = RZ[k][0], B = RZ[k][1], ince = Math.max(1, s * 0.028), kon = function () { c.lineWidth = ince; c.strokeStyle = KONTUR; c.lineJoin = 'round'; c.stroke(); };
      if (k >= 5) [-1, 1].forEach(function (q) { // defne: iki yanda üçer yaprak
        for (var i = 0; i < 3; i++) { c.save(); c.translate(x + s / 2 + q * (s * 0.53 - i * s * 0.035), y + s * (0.68 + i * 0.13)); c.rotate(q * (0.55 + i * 0.35)); c.beginPath(); c.ellipse(0, 0, s * 0.045, s * 0.095, 0, 0, T); c.fillStyle = k === 6 ? '#ffcf4a' : B; c.fill(); kon(); c.restore(); }
      });
      c.lineJoin = 'round'; c.lineWidth = L; c.strokeStyle = KONTUR; kare(c, x, y, s, R); c.stroke();
      c.lineWidth = L * 0.5; c.strokeStyle = A; kare(c, x, y, s, R); c.stroke();
      if (k >= 1) { c.save(); c.lineWidth = L * 0.2; c.strokeStyle = B; c.beginPath(); c.moveTo(x, y + s * 0.62); c.lineTo(x, y + R); c.arcTo(x, y, x + R, y, R); c.lineTo(x + s * 0.62, y); c.stroke(); c.restore(); }
      if (k >= 2) [[0.06, 0.06], [0.94, 0.06], [0.06, 0.94], [0.94, 0.94]].forEach(function (q) { c.beginPath(); c.arc(x + s * q[0], y + s * q[1], s * 0.045, 0, T); c.fillStyle = B; c.fill(); kon(); });
      var mx = x + s / 2, my = y - s * 0.005;
      if (k === 3) { yildiz(c, mx, my, s * 0.11); c.fillStyle = '#fff'; c.fill(); kon(); }
      if (k === 4 || k === 5) { elmas(c, mx, my, s * 0.085, s * 0.11); c.fillStyle = '#f2f8ff'; c.fill(); c.save(); c.clip(); c.fillStyle = B; c.fillRect(mx, my - s, s, 2 * s); c.restore(); elmas(c, mx, my, s * 0.085, s * 0.11); kon(); }
      if (k === 6) { c.beginPath(); c.moveTo(mx - s * 0.14, my + s * 0.05); c.lineTo(mx - s * 0.17, my - s * 0.1); c.lineTo(mx - s * 0.07, my - s * 0.035); c.lineTo(mx, my - s * 0.135); c.lineTo(mx + s * 0.07, my - s * 0.035); c.lineTo(mx + s * 0.17, my - s * 0.1); c.lineTo(mx + s * 0.14, my + s * 0.05); c.closePath(); c.fillStyle = '#ffcf4a'; c.fill(); kon(); }
    };
  }

  // ---------- kombo izleri ----------
  // (x, y) Çıra, (ux, uy) gidiş yönü (birim), q: 1 → 0 kalan ömür (oyunda 0,4 sn), R: gövde yarıçapı. İnce ve kısa: en çok ~4 R uzar.
  var KOMBO = {
    // varsayılan: hız 2'nin bugünkü beş ışık çizgisi (game.js → drawHizIz ile aynı biçim; oyunda oradaki çizim kullanılır)
    isik: function (c, x, y, ux, uy, q, R) {
      c.strokeStyle = 'rgba(255,211,106,' + (0.7 * Math.min(1, q * 1.33)).toFixed(3) + ')';
      for (var i = 0; i < 5; i++) { var o = (i - 2) * R * 0.64, L = (2 + ((i * 13) % 17) / 11) * R; c.lineWidth = (2.2 - Math.abs(i - 2) * 0.4) * R / 11; c.beginPath(); c.moveTo(x - uy * o - ux * R * 1.36, y + ux * o - uy * R * 1.36); c.lineTo(x - uy * o - ux * (R * 1.36 + L), y + ux * o - uy * (R * 1.36 + L)); c.stroke(); }
    },
    // Kuzey şeridi: iki ince dalgalı ışık şeridi (uca doğru incelir ve söner)
    serit: function (c, x, y, ux, uy, q, R) {
      [['95,255,176', -1], ['143,157,255', 1]].forEach(function (k) {
        var A = [], Z = [], N = 14, i, u, o, L, w, px, py, bx = x - ux * R * 1.2, by = y - uy * R * 1.2;
        for (i = 0; i <= N; i++) { u = i / N; L = R * (1.2 + u * 3.1); o = k[1] * R * 0.46 + Math.sin(u * 4.6 + (1 - q) * 5 + k[1]) * R * 0.3 * u; w = R * 0.15 * (1 - u * 0.8); px = x - uy * o - ux * L; py = y + ux * o - uy * L; A.push([px - uy * w, py + ux * w]); Z.push([px + uy * w, py - ux * w]); }
        var g = c.createLinearGradient(bx, by, bx - ux * R * 3.1, by - uy * R * 3.1); g.addColorStop(0, 'rgba(' + k[0] + ',' + (0.75 * Math.min(1, q * 1.5)).toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + k[0] + ',0)');
        c.fillStyle = g; c.beginPath(); A.concat(Z.reverse()).forEach(function (m, n) { if (n) c.lineTo(m[0], m[1]); else c.moveTo(m[0], m[1]); }); c.closePath(); c.fill();
      });
    },
    // Köz tozu: geride kalıp sönen on küçük köz [yan, uzaklık, boy]
    koz: function (c, x, y, ux, uy, q, R) {
      var g = 1 - q;
      [[-0.55, 0.1, 0.17], [0.5, 0.0, 0.15], [0.05, 0.35, 0.19], [-0.3, 0.75, 0.13], [0.62, 0.7, 0.12], [0.2, 1.05, 0.15], [-0.6, 1.25, 0.1], [0.38, 1.55, 0.11], [-0.12, 1.75, 0.12], [0.1, 2.2, 0.09]].forEach(function (k, i) {
        var o = k[0] * R * (1 + g * 0.8), L = R * (1.35 + k[1] + g * (0.8 + k[1] * 0.5)), a = Math.min(1, q * 1.7) * (0.95 - k[1] * 0.25);
        c.fillStyle = 'rgba(' + (i % 3 ? '255,165,74' : '255,232,160') + ',' + a.toFixed(3) + ')'; c.beginPath(); c.arc(x - uy * o - ux * L, y + ux * o - uy * L, R * k[2] * (0.6 + 0.4 * q), 0, T); c.fill();
      });
    }
  };
  function kombo(c, ad, x, y, ux, uy, q, R) { var f = KOMBO[ad] || KOMBO.isik; if (q <= 0) return; c.save(); c.lineCap = 'round'; f(c, x, y, ux, uy, Math.min(1, q), R); c.restore(); }

  var SIRT = { kangal: { arka: kangalArka, on: kangalOn } }, CERCEVE = {};
  KIS.forEach(function (B, b) { SIRT['kis' + b] = { arka: kisArka(b), on: kisOn(b) }; });
  BUZ.forEach(function (B, b) { SIRT['buzcam' + b] = { arka: buzArka(b), on: buzOn(b) }; });
  RZ.forEach(function (R, k) { CERCEVE['rank-' + k] = rankCerceve(k); });
  if (KK && root.KuyuOdul && root.KuyuOdul.ACIK) KK.ekle({ bas: BAS, yuz: YUZ, sirt: SIRT, cerceve: CERCEVE });

  // Rank rozeti: ikon.js'in kalkanı resim olarak (Koleksiyon kartı, profil süsü); hazir(): çizilmeye hazır <img> ya da null
  var RS = {};
  function rozetSrc(k) { return 'data:image/svg+xml,' + encodeURIComponent(root.KuyuIkon.rozet(k).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="123" ')); }
  function rozetCiz(c, k, x, y, r) { var im = RS[k]; if (!im) { im = RS[k] = new Image(); im.src = rozetSrc(k); } if (im.complete && im.naturalWidth) c.drawImage(im, x - r * 0.92, y - r * 1.18, r * 1.84, r * 2.36); }
  root.KuyuOdulCiz = { kombo: kombo, rozetSrc: rozetSrc, rozetCiz: rozetCiz, KOMBOLAR: Object.keys(KOMBO) };
})(window);
