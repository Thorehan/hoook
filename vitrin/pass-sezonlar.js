/* Hoook · aylık pass, Şubat ve Mart 2027 sezon önerileri: çizimler (İstişare 13; docs/istisare-13-pass-sezonlar.md).
   YALNIZ VİTRİN: oyunun sayfası bu dosyayı yüklemez. Ölçüler js/karakter.js ile aynı: r (gövde yarıçapı) cinsinden, ışık sol üstten,
   kontur r × 0,11 (en çok 4 px), iki ton + tek parlama. Renkler js/ikon.js "C · Kuyudan" ailesinden (krem, bakır, kor, koyu kontur).
   Seçilirse js/karakter.js'e taşınacak parçalar: GOVDE.pota, BAS_YENI.siper, sırt "cekic", CERCEVE.demir, ROZET.ors / 'ors-sade', ip "kizgin". */
(function (root) {
  'use strict';
  var KK = root.KuyuKarakter, K = '#1a0f2e';
  var BAKIR = '#d9924b', KREM = '#f8ead0', KOR = '#ff7f33', AMBER = '#ffb648', OYUK = '#6b3416';
  var GOLGE = 'rgba(26,15,46,.30)', ISIK = 'rgba(255,255,255,.42)';
  function kal(r) { return Math.min(4, Math.max(1, r * 0.11)); }
  function cizgi(c, r, k) { c.lineWidth = kal(r) * (k || 1); c.strokeStyle = K; c.lineJoin = 'round'; c.lineCap = 'round'; }
  // yol: [['M',x,y],['L',x,y],['Q',a,b,x,y],['C',…]] r cinsinden, (x, y) merkezli
  function yol(c, x, y, r, L) {
    c.beginPath();
    L.forEach(function (p) {
      var q = p.slice(1).map(function (v, i) { return (i % 2 ? y : x) + v * r; });
      if (p[0] === 'M') c.moveTo(q[0], q[1]); else if (p[0] === 'L') c.lineTo(q[0], q[1]); else if (p[0] === 'Q') c.quadraticCurveTo(q[0], q[1], q[2], q[3]); else c.bezierCurveTo(q[0], q[1], q[2], q[3], q[4], q[5]);
    });
    c.closePath();
  }
  function dolu(c, x, y, r, L, renk, k) { yol(c, x, y, r, L); c.fillStyle = renk; c.fill(); if (k !== 0) { cizgi(c, r, k); c.stroke(); } }
  function icine(c, ciz, boya) { c.save(); ciz(); c.clip(); boya(); c.restore(); }
  function daire(c, x, y, a, renk) { c.fillStyle = renk; c.beginPath(); c.arc(x, y, a, 0, 6.29); c.fill(); }
  function halka(c, x, y, a, w, renk, r) { c.beginPath(); c.arc(x, y, a, 0, 6.29); c.strokeStyle = K; c.lineWidth = w + kal(r) * 1.7; c.stroke(); c.strokeStyle = renk; c.lineWidth = w; c.stroke(); }
  function hale(c, x, y, r, renk, al) {
    var g = c.createRadialGradient(x, y, r * 0.5, x, y, r * 2.2); g.addColorStop(0, renk + al + ')'); g.addColorStop(1, renk + '0)');
    c.fillStyle = g; c.fillRect(x - r * 2.3, y - r * 2.3, r * 4.6, r * 4.6);
  }

  // ================= ŞUBAT ÖNERİSİ: DEMİRHANE =================
  // Karakter "Pota": ağzı erimiş maden dolu döküm kabı; kulakları iki bakır halka
  function pota(c, x, y, r, t, R) {
    R = R || { ana: '#ffb036', koyu: '#e8552a' };
    hale(c, x, y - r * 0.3, r, 'rgba(255,150,60,', 0.34);
    [-0.52, 0.52].forEach(function (k) { dolu(c, x + k * r, y, r, [['M', -0.13, 0.78], ['L', 0.13, 0.78], ['L', 0.09, 1.14], ['L', -0.09, 1.14]], '#2c2a38'); });
    [-1, 1].forEach(function (s) { halka(c, x + s * r * 0.99, y - r * 0.2, r * 0.19, r * 0.11, BAKIR, r); });
    var g = [['M', -0.84, -0.62], ['C', -1.0, -0.2, -1.04, 0.45, -0.62, 0.86], ['Q', 0, 1.12, 0.62, 0.86], ['C', 1.04, 0.45, 1.0, -0.2, 0.84, -0.62]];
    yol(c, x, y, r, g); c.fillStyle = '#4b4a5e'; c.fill();
    icine(c, function () { yol(c, x, y, r, g); }, function () {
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
    var p = (t * 0.55) % 1; daire(c, x - r * 0.3, y - r * (0.76 + 0.05 * p), r * (0.05 + 0.05 * p), 'rgba(255,240,176,' + (1 - p * 0.7) + ')');
    [[-0.35, 0], [0.2, 0.5]].forEach(function (k) { var q = (t * 0.5 + k[1]) % 1; daire(c, x + r * (k[0] + 0.1 * Math.sin(q * 6)), y - r * (0.95 + q * 0.62), r * 0.05 * (1 - q * 0.6), 'rgba(255,190,90,' + (1 - q) + ')'); });
  }
  // Baş "Kaynak siperi": alna kaldırılmış siper, bakır menteşeler, camında ocağın ışığı
  function siper(c, x, y, r, t, d) {
    dolu(c, x, y, r, [['M', -0.74, -0.06], ['Q', 0, 0.12, 0.74, -0.06], ['L', 0.7, 0.16], ['Q', 0, 0.34, -0.7, 0.16]], '#8a5530');
    var p = [['M', -0.64, 0.02], ['L', -0.56, -0.68], ['Q', 0, -0.98, 0.56, -0.68], ['L', 0.64, 0.02], ['Q', 0, 0.18, -0.64, 0.02]];
    yol(c, x, y, r, p); c.fillStyle = '#6d6c84'; c.fill();
    icine(c, function () { yol(c, x, y, r, p); }, function () { c.fillStyle = GOLGE; c.fillRect(x + r * 0.26, y - r, r * 0.6, r * 1.4); c.strokeStyle = ISIK; c.lineWidth = r * 0.06; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - r * 0.48, y - r * 0.58); c.lineTo(x - r * 0.53, y - r * 0.12); c.stroke(); });
    yol(c, x, y, r, p); cizgi(c, r); c.stroke();
    var cam = [['M', -0.38, -0.6], ['L', 0.38, -0.6], ['L', 0.42, -0.26], ['L', -0.42, -0.26]];
    var g = c.createLinearGradient(x - r * 0.4, y, x + r * 0.4, y); g.addColorStop(0, '#2a1430'); g.addColorStop(0.55, '#a83a22'); g.addColorStop(1, AMBER);
    dolu(c, x, y, r, cam, g, 0.8);
    icine(c, function () { yol(c, x, y, r, cam); }, function () { c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.moveTo(x - r * 0.26, y - r * 0.62); c.lineTo(x - r * 0.12, y - r * 0.62); c.lineTo(x - r * 0.24, y - r * 0.24); c.lineTo(x - r * 0.38, y - r * 0.24); c.fill(); });
    [-1, 1].forEach(function (s) { daire(c, x + s * r * 0.68, y + r * 0.04, r * 0.13, BAKIR); c.beginPath(); c.arc(x + s * r * 0.68, y + r * 0.04, r * 0.13, 0, 6.29); cizgi(c, r, 0.8); c.stroke(); if (d === 2) daire(c, x + s * r * 0.68, y + r * 0.04, r * 0.04, OYUK); });
  }
  // Sırt "Çapraz çekiçler": arkada iki çekiç (birinin yüzü hâlâ kor), önde bakır tokalı deri kayış
  var cekic = {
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
  // İp "Kızgın tel": sıcak uçtan soğuyan uca ağır akan kor (parlama ve yanıp sönme yok)
  var KIZGIN = [[255, 226, 150], [255, 166, 60], [240, 92, 44], [170, 62, 48]];
  function akan(P, t, k) { var n = P.length, f = ((t / 1.4 + k * 1.6) % n + n) % n, i = Math.floor(f), a = P[i], b = P[(i + 1) % n], q = f - i; return 'rgb(' + [0, 1, 2].map(function (j) { return Math.round(a[j] + (b[j] - a[j]) * q); }).join(',') + ')'; }
  function ipBoya(c, P, x0, y0, x1, y1, t) { var g = c.createLinearGradient(x0, y0, x1, y1); for (var k = 0; k <= 4; k++) g.addColorStop(k / 4, akan(P, t, k / 4)); return g; }
  // Çerçeve "Dövme demir": demir kare, içte kor çizgi, köşelerde perçin, üstte iki askı halkası, altta üç kor damlası
  function kare(c, x, y, s, q) { c.beginPath(); c.moveTo(x + q, y); c.arcTo(x + s, y, x + s, y + s, q); c.arcTo(x + s, y + s, x, y + s, q); c.arcTo(x, y + s, x, y, q); c.arcTo(x, y, x + s, y, q); c.closePath(); }
  function demir(c, x, y, s) {
    var q = s * 0.22, L = Math.max(2, s * 0.125), e = Math.max(1, s * 0.035);
    c.lineJoin = 'round'; c.lineWidth = L; c.strokeStyle = K; kare(c, x, y, s, q); c.stroke();
    var g = c.createLinearGradient(x, y, x + s, y + s); g.addColorStop(0, '#b3b2c6'); g.addColorStop(0.45, '#6d6c84'); g.addColorStop(1, '#4b4a5e');
    c.lineWidth = L * 0.6; c.strokeStyle = g; c.stroke();
    c.lineWidth = Math.max(1, s * 0.028); c.strokeStyle = KOR; kare(c, x + L * 0.42, y + L * 0.42, s - L * 0.84, q * 0.8); c.stroke();
    [0.3, 0.5, 0.7].forEach(function (k, i) { var px = x + s * k, u = s * (i === 1 ? 0.2 : 0.12); c.beginPath(); c.moveTo(px - s * 0.055, y + s + L * 0.1); c.lineTo(px + s * 0.055, y + s + L * 0.1); c.lineTo(px + s * 0.045, y + s + u); c.arc(px, y + s + u, s * 0.045, 0, Math.PI); c.closePath(); c.fillStyle = i === 1 ? AMBER : KOR; c.fill(); c.strokeStyle = K; c.lineWidth = e; c.stroke(); });
    [[0, 1], [1, 1]].forEach(function (p) { var px = x + s * (p[0] ? 0.93 : 0.07), py = y + s * 0.93; daire(c, px, py, s * 0.055, BAKIR); c.beginPath(); c.arc(px, py, s * 0.055, 0, 6.29); c.lineWidth = e; c.strokeStyle = K; c.stroke(); });
    [0.1, 0.9].forEach(function (k) { var px = x + s * k, py = y + s * 0.02; c.beginPath(); c.arc(px, py, s * 0.1, 0, 6.29); c.strokeStyle = K; c.lineWidth = s * 0.055 + e * 1.8; c.stroke(); c.strokeStyle = BAKIR; c.lineWidth = s * 0.055; c.stroke(); });
  }
  // Rozet "Örs": aile kalıbı (altıgen + amblem + süslüde kurdele)
  var ORS = [['M', -0.74, -0.26], ['Q', -0.42, -0.2, -0.28, 0.02], ['L', -0.1, 0.1], ['L', -0.16, 0.3], ['L', -0.38, 0.48], ['L', 0.4, 0.48], ['L', 0.2, 0.3], ['L', 0.14, 0.1], ['L', 0.46, 0.02], ['L', 0.54, -0.36], ['L', -0.3, -0.36], ['L', -0.32, -0.26]];
  function altigen(c, x, y, a) { c.beginPath(); for (var i = 0; i < 6; i++) { var q = i / 6 * 6.283 - Math.PI / 2; c.lineTo(x + Math.cos(q) * a, y + Math.sin(q) * a); } c.closePath(); }
  function yildiz(c, x, y, a, u, ic) { c.beginPath(); for (var i = 0; i < u * 2; i++) { var q = -Math.PI / 2 + i * Math.PI / u, b = i % 2 ? a * ic : a; c.lineTo(x + Math.cos(q) * b, y + Math.sin(q) * b); } c.closePath(); }
  // S: { dis, ic, k1, k2, amblem(c,x,y,a,sade) }; sade: kurdelesiz, tek ton
  function rozetKalip(c, x, y, r, S, sade) {
    c.lineJoin = 'round'; c.strokeStyle = K;
    if (sade) { altigen(c, x, y, r * 0.92); c.fillStyle = S.sade; c.fill(); c.lineWidth = Math.max(1.5, r * 0.13); c.stroke(); S.amblem(c, x, y, r * 0.72, true); return; }
    c.lineWidth = Math.max(1.5, r * 0.11);
    [[-1, S.k1], [1, S.k2]].forEach(function (q) { var s = q[0]; dolu(c, x, y, r, [['M', s * 0.65, 0.5], ['L', s * 0.85, 1.65], ['L', s * 0.45, 1.4], ['L', s * 0.15, 1.7], ['L', s * 0.05, 0.6]], q[1], 0); c.lineWidth = Math.max(1.5, r * 0.11); c.strokeStyle = K; c.stroke(); });
    altigen(c, x, y, r); c.fillStyle = S.dis; c.fill(); c.lineWidth = Math.max(1.5, r * 0.13); c.strokeStyle = K; c.stroke();
    altigen(c, x, y, r * 0.74); c.fillStyle = S.ic; c.fill(); c.lineWidth = Math.max(1, r * 0.07); c.stroke();
    S.amblem(c, x, y, r * 0.62, false);
  }
  function amblemOrs(c, x, y, a, sade) {
    yol(c, x, y + a * 0.12, a * 1.12, ORS); c.fillStyle = sade ? K : KREM; c.fill();
    if (!sade) { yildiz(c, x + a * 0.02, y - a * 0.5, a * 0.36, 4, 0.36); c.fillStyle = AMBER; c.fill(); }
  }

  // ================= ESKİZLER (öteki beş tema): gövde, amblem, renk =================
  var ESK = {
    bulut: function (c, x, y, r, t) { hale(c, x, y, r, 'rgba(120,150,230,', 0.28); dolu(c, x, y, r, [['M', -0.7, 0.75], ['C', -1.3, 0.7, -1.25, -0.1, -0.78, -0.12], ['C', -0.8, -0.85, 0.1, -1.1, 0.36, -0.56], ['C', 0.95, -0.7, 1.2, 0.0, 0.92, 0.2], ['C', 1.25, 0.6, 0.9, 0.8, 0.6, 0.75]], '#8d9cc9'); dolu(c, x, y, r, [['M', 0.1, 0.72], ['L', -0.2, 1.15], ['L', 0.02, 1.15], ['L', -0.12, 1.5], ['L', 0.35, 1.0], ['L', 0.12, 1.0], ['L', 0.3, 0.72]], '#ffe06a', 0.8); },
    kupa: function (c, x, y, r, t) { hale(c, x, y - r * 0.4, r, 'rgba(255,200,150,', 0.22); halka(c, x + r * 0.95, y + r * 0.12, r * 0.3, r * 0.15, '#f3dcc0', r); dolu(c, x, y, r, [['M', -0.82, -0.62], ['L', 0.82, -0.62], ['L', 0.72, 0.8], ['Q', 0.7, 0.98, 0.5, 0.98], ['L', -0.5, 0.98], ['Q', -0.7, 0.98, -0.72, 0.8]], '#f3dcc0'); c.fillStyle = '#6b3a24'; c.beginPath(); c.ellipse(x, y - r * 0.62, r * 0.82, r * 0.2, 0, 0, 6.29); c.fill(); cizgi(c, r); c.stroke(); dolu(c, x, y, r, [['M', -0.45, -0.72], ['L', -0.1, -0.82], ['L', 0.02, -0.6], ['L', -0.33, -0.52]], '#fff6ea', 0.7); },
    tomurcuk: function (c, x, y, r, t) { hale(c, x, y, r, 'rgba(180,140,255,', 0.32); [-1, 1].forEach(function (s) { dolu(c, x, y, r, [['M', s * 0.2, 0.95], ['Q', s * 1.35, 0.9, s * 1.3, 0.05], ['Q', s * 0.6, 0.15, s * 0.2, 0.95]], '#5fbf7a'); }); dolu(c, x, y, r, [['M', 0, -1.2], ['L', 0.66, -0.55], ['L', 0.86, 0.3], ['L', 0.42, 0.95], ['L', -0.42, 0.95], ['L', -0.86, 0.3], ['L', -0.66, -0.55]], '#b99bff'); dolu(c, x, y, r, [['M', 0, -1.2], ['L', 0.66, -0.55], ['L', 0.2, -0.5]], '#e6d8ff', 0); dolu(c, x, y, r, [['M', 0.86, 0.3], ['L', 0.42, 0.95], ['L', 0.25, 0.4]], '#8b68dd', 0); yol(c, x, y, r, [['M', 0, -1.2], ['L', 0.66, -0.55], ['L', 0.86, 0.3], ['L', 0.42, 0.95], ['L', -0.42, 0.95], ['L', -0.86, 0.3], ['L', -0.66, -0.55]]); cizgi(c, r); c.stroke(); },
    ucurtma: function (c, x, y, r, t) { c.strokeStyle = K; c.lineWidth = r * 0.12; c.beginPath(); c.moveTo(x, y + r); c.quadraticCurveTo(x + r * 0.5, y + r * 1.3, x + r * 0.1, y + r * 1.7); c.stroke(); dolu(c, x + r * 0.28, y + r * 1.38, r, [['M', -0.22, -0.14], ['L', 0.22, 0.14], ['L', 0.22, -0.14], ['L', -0.22, 0.14]], '#5cc8ff', 0.7); dolu(c, x, y, r, [['M', 0, -1.25], ['L', 1.0, -0.15], ['L', 0, 1.1], ['L', -1.0, -0.15]], '#ff6f5c'); dolu(c, x, y, r, [['M', 0, -1.25], ['L', 1.0, -0.15], ['L', 0, -0.15]], '#ffd05a', 0.6); dolu(c, x, y, r, [['M', 0, 1.1], ['L', -1.0, -0.15], ['L', 0, -0.15]], '#4fb8a8', 0.6); },
    damla: function (c, x, y, r, t) { hale(c, x, y, r, 'rgba(111,211,208,', 0.3); dolu(c, x, y, r, [['M', 0, -1.35], ['C', 0.35, -0.75, 0.95, -0.35, 0.95, 0.2], ['C', 0.95, 0.75, 0.5, 1.02, 0, 1.02], ['C', -0.5, 1.02, -0.95, 0.75, -0.95, 0.2], ['C', -0.95, -0.35, -0.35, -0.75, 0, -1.35]], '#6fd3d0'); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = r * 0.1; c.lineCap = 'round'; c.beginPath(); c.arc(x, y + r * 0.2, r * 0.7, 2.2, 3.3); c.stroke(); }
  };
  function amb(L) { return function (c, x, y, a, sade) { L.forEach(function (p, i) { yol(c, x, y, a, p[0]); c.fillStyle = sade ? K : p[1]; c.fill(); }); }; }
  var AMB = {
    simsek: amb([[[['M', 0.18, -0.95], ['L', -0.5, 0.12], ['L', -0.06, 0.12], ['L', -0.2, 0.95], ['L', 0.5, -0.2], ['L', 0.08, -0.2]], '#ffe06a']]),
    kupa: amb([[[['M', -0.6, -0.35], ['L', 0.42, -0.35], ['L', 0.34, 0.6], ['L', -0.52, 0.6]], KREM], [[['M', 0.42, -0.2], ['L', 0.8, -0.2], ['L', 0.8, 0.3], ['L', 0.38, 0.3], ['L', 0.39, 0.12], ['L', 0.62, 0.12], ['L', 0.62, -0.02], ['L', 0.41, -0.02]], KREM], [[['M', -0.35, -0.5], ['L', -0.2, -0.85], ['L', -0.08, -0.5]], AMBER], [[['M', 0.05, -0.5], ['L', 0.2, -0.85], ['L', 0.32, -0.5]], AMBER]]),
    cicek: function (c, x, y, a, sade) { for (var i = 0; i < 6; i++) { c.save(); c.translate(x, y); c.rotate(i * Math.PI / 3); yol(c, 0, 0, a, [['M', 0, -0.95], ['L', 0.27, -0.5], ['L', 0, -0.12], ['L', -0.27, -0.5]]); c.fillStyle = sade ? K : i % 2 ? '#e6d8ff' : '#b99bff'; c.fill(); c.restore(); } daire(c, x, y, a * 0.16, sade ? K : AMBER); },
    gul: function (c, x, y, a, sade) { for (var i = 0; i < 4; i++) { c.save(); c.translate(x, y); c.rotate(i * Math.PI / 2); yol(c, 0, 0, a, [['M', 0, 0], ['L', 0, -0.92], ['L', 0.62, -0.5]]); c.fillStyle = sade ? K : ['#ff6f5c', '#ffd05a', '#4fb8a8', KREM][i]; c.fill(); c.restore(); } daire(c, x, y, a * 0.13, sade ? '#8f8aa3' : K); },
    damla: amb([[[['M', 0, -0.95], ['C', 0.25, -0.5, 0.62, -0.2, 0.62, 0.22], ['C', 0.62, 0.95, -0.62, 0.95, -0.62, 0.22], ['C', -0.62, -0.2, -0.25, -0.5, 0, -0.95]], '#a8f2ee']])
  };

  // ================= SEZON VERİSİ =================
  // g: 6 görünüm [tür, ad TR, ad EN], şerit sırasıyla (1, 6, 12, 18, 24, 30)
  var SEZON = [
    { id: 'demirhane', ay: 'Şubat', ad: 'Demirhane', en: 'The Forge', dunya: true, oneri: true, his: 'Kancalar ve halkalar burada dövülüyor: Ocak\'ın soğuğundan sonra ocak başı sıcağı.', karakter: 'pota', govde: pota,
      palet: ['#ffb036', '#ff7f33', '#d9924b', '#6d6c84', '#2c2a38'], ip: KIZGIN, rozet: { dis: BAKIR, ic: '#3a2434', k1: '#6d6c84', k2: KOR, sade: '#9b9ab0', amblem: amblemOrs },
      g: [['İp', 'Kızgın tel', 'Red-hot wire'], ['Baş', 'Kaynak siperi', 'Welding visor'], ['Çerçeve', 'Dövme demir', 'Wrought iron'], ['Sırt', 'Çapraz çekiçler', 'Crossed hammers'], ['Rozet', 'Örs', 'Anvil'], ['Karakter', 'Pota', 'Crucible']], sadeMetin: 'Gri demir altıgen, koyu örs; kurdele ve kıvılcım yok.' },
    { id: 'firtina', ay: 'Şubat', ad: 'Fırtına Nöbeti', en: 'Storm Watch', dunya: true, his: 'Eski Kule\'nin tepesinde rüzgâr uğulduyor, içerisi güvenli.', govde: ESK.bulut,
      palet: ['#ffe06a', '#8d9cc9', '#4a5680', '#d9924b', '#1f2440'], ip: [[141, 156, 201], [200, 212, 245], [255, 224, 106], [92, 104, 158]], rozet: { dis: '#8d9cc9', ic: '#262b4a', k1: '#4a5680', k2: '#ffe06a', sade: '#9b9ab0', amblem: AMB.simsek },
      g: [['İp', 'Şimşek teli', 'Lightning wire'], ['Baş', 'Yağmur başlığı', 'Rain hat'], ['Çerçeve', 'Gemici düğümü', 'Sailor\'s knot'], ['Sırt', 'Kapalı şemsiye', 'Folded umbrella'], ['Rozet', 'Şimşek', 'Lightning'], ['Karakter', 'Bulut', 'Cloud']], sadeMetin: 'Gri altıgen, koyu şimşek.' },
    { id: 'kakao', ay: 'Şubat', ad: 'Kakao Molası', en: 'Cocoa Break', his: 'Kışın son haftaları: battaniye, buhar, yavaş akşam.', govde: ESK.kupa,
      palet: ['#f3dcc0', '#6b3a24', '#e2584c', '#d9924b', '#2e1a18'], ip: [[243, 220, 192], [226, 88, 76], [243, 220, 192], [180, 110, 80]], rozet: { dis: '#e2584c', ic: '#4a2a20', k1: '#f3dcc0', k2: '#6b3a24', sade: '#b89a80', amblem: AMB.kupa },
      g: [['İp', 'Örgü ip', 'Knitted rope'], ['Baş', 'Kulaklı bere', 'Ear-flap hat'], ['Çerçeve', 'Yün örgü', 'Wool knit'], ['Sırt', 'Battaniye', 'Blanket'], ['Rozet', 'Sıcak fincan', 'Hot cup'], ['Karakter', 'Kakao kupası', 'Cocoa mug']], sadeMetin: 'Kahverengi altıgen, koyu fincan.' },
    { id: 'kristal', ay: 'Mart', ad: 'Kristal Bahçe', en: 'Crystal Garden', dunya: true, oneri: true, his: 'Kristal Mağara\'ya bahar geliyor: taşın içinden filiz çıkıyor.', govde: ESK.tomurcuk,
      palet: ['#b99bff', '#e6d8ff', '#5fbf7a', '#ffb648', '#2c1f4a'], ip: [[95, 191, 122], [185, 230, 150], [185, 155, 255], [111, 160, 140]], rozet: { dis: '#5fbf7a', ic: '#2c1f4a', k1: '#b99bff', k2: '#5fbf7a', sade: '#a99fc4', amblem: AMB.cicek },
      g: [['İp', 'Sarmaşık', 'Ivy'], ['Baş', 'Çiçek tacı', 'Flower crown'], ['Çerçeve', 'Kristal dal', 'Crystal branch'], ['Yüz', 'Yaprak monokl', 'Leaf monocle'], ['Rozet', 'Kristal çiçek', 'Crystal flower'], ['Karakter', 'Kristal tomurcuk', 'Crystal bud']], sadeMetin: 'Soluk mor altıgen, koyu çiçek.' },
    { id: 'ucurtma', ay: 'Mart', ad: 'Uçurtma Rüzgârı', en: 'Kite Wind', his: 'Kuyunun ağzı açık, gökyüzü görünüyor; ip bu kez uçurtmanın.', govde: ESK.ucurtma,
      palet: ['#ff6f5c', '#ffd05a', '#4fb8a8', '#5cc8ff', '#23304a'], ip: [[255, 111, 92], [255, 208, 90], [79, 184, 168], [92, 200, 255]], rozet: { dis: '#5cc8ff', ic: '#23304a', k1: '#ff6f5c', k2: '#ffd05a', sade: '#9fb4c4', amblem: AMB.gul },
      g: [['İp', 'Uçurtma ipi', 'Kite string'], ['Baş', 'Pervaneli şapka', 'Propeller cap'], ['Çerçeve', 'Kurdele', 'Ribbon'], ['Sırt', 'Uçurtma kuyruğu', 'Kite tail'], ['Rozet', 'Rüzgâr gülü', 'Pinwheel'], ['Karakter', 'Uçurtma', 'Kite']], sadeMetin: 'Mavi gri altıgen, koyu rüzgâr gülü.' },
    { id: 'erime', ay: 'Mart', ad: 'Çözülme', en: 'The Thaw', dunya: true, his: 'Buz fenerinin buzu eriyor, Sarnıç doluyor: her yer damla sesi.', govde: ESK.damla,
      palet: ['#6fd3d0', '#a8f2ee', '#2f8f96', '#d9924b', '#123038'], ip: [[111, 211, 208], [216, 255, 248], [47, 143, 150], [168, 242, 238]], rozet: { dis: '#6fd3d0', ic: '#123038', k1: '#2f8f96', k2: '#a8f2ee', sade: '#8fb0b4', amblem: AMB.damla },
      g: [['İp', 'Damlayan ip', 'Dripping rope'], ['Baş', 'Yağmur şapkası', 'Rain cap'], ['Çerçeve', 'Bakır oluk', 'Copper gutter'], ['Yüz', 'Dalgıç gözlüğü', 'Diving goggles'], ['Rozet', 'Damla', 'Drop'], ['Karakter', 'Su damlası', 'Droplet']], sadeMetin: 'Soluk turkuaz altıgen, koyu damla.' }
  ];
  function bul(id) { return SEZON.filter(function (s) { return s.id === id; })[0]; }

  // Karakter çizimine takma: yeni gövde kendi çizimiyle, göz, atkı ve takılar js/karakter.js'in katmanlarıyla (Çıra'nın ölçüleri)
  function tak(M) {
    if (M.__sezon) return; M.__sezon = true;
    var asil = M.ciz; M.ekle({ bas: { siper: siper }, cerceve: { demir: demir }, sirt: { cekic: cekic } });
    M.ciz = function (c, x, y, r, t, L, bak, katman, s) {
      var S = L && SEZON.filter(function (z) { return (z.karakter || z.id) === L.karakter; })[0];
      if (!S) return asil(c, x, y, r, t, L, bak, katman, s);
      var L2 = Object.assign({}, L, { karakter: 'cira' });
      if (!katman || katman === 'arka') asil(c, x, y, r, t, L2, bak, 'arka', s);
      if (!katman || katman === 'govde') S.govde(c, x, y, r, t, L.ozgun === false && L.govde ? { ana: L.govde, koyu: L.govde2 || L.govde } : null);
      if (!katman || katman === 'ust') asil(c, x, y, r, t, L2, bak, 'ust', s);
    };
    var rz = M.rozet; M.rozet = function (c, renk, x, y, r, t) { if (renk === 'ors') rozetKalip(c, x, y, r, bul('demirhane').rozet, false); else if (renk === 'ors-sade') rozetKalip(c, x, y, r, bul('demirhane').rozet, true); else rz(c, renk, x, y, r, t); };
  }
  if (KK) tak(KK);
  root.PassSezon = { SEZON: SEZON, bul: bul, tak: tak, rozet: rozetKalip, ipBoya: ipBoya, KIZGIN: KIZGIN, halka: halka };
})(window);
