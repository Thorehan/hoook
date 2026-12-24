/* Hoook · aylık pass, Şubat ve Mart 2027 sezon önerileri: çizimler (İstişare 13; docs/istisare-13-pass-sezonlar.md).
   YALNIZ VİTRİN: oyunun sayfası bu dosyayı yüklemez. Ölçüler js/karakter.js ile aynı: r (gövde yarıçapı) cinsinden, ışık sol üstten,
   kontur r × 0,11 (en çok 4 px), iki ton + tek parlama. Renkler js/ikon.js "C · Kuyudan" ailesinden (krem, bakır, kor, koyu kontur).
   Seçilen iki sezon (Demirhane, Kristal Bahçe) oyuna taşındı: çizimleri js/karakter.js'ten gelir, burada yalnız öteki dört eskiz durur. */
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

  // İp "Kızgın tel": sıcak uçtan soğuyan uca ağır akan kor (parlama ve yanıp sönme yok)
  var KIZGIN = [[255, 226, 150], [255, 166, 60], [240, 92, 44], [170, 62, 48]];
  function akan(P, t, k) { var n = P.length, f = ((t / 1.4 + k * 1.6) % n + n) % n, i = Math.floor(f), a = P[i], b = P[(i + 1) % n], q = f - i; return 'rgb(' + [0, 1, 2].map(function (j) { return Math.round(a[j] + (b[j] - a[j]) * q); }).join(',') + ')'; }
  function ipBoya(c, P, x0, y0, x1, y1, t) { var g = c.createLinearGradient(x0, y0, x1, y1); for (var k = 0; k <= 4; k++) g.addColorStop(k / 4, akan(P, t, k / 4)); return g; }
  function altigen(c, x, y, a) { c.beginPath(); for (var i = 0; i < 6; i++) { var q = i / 6 * 6.283 - Math.PI / 2; c.lineTo(x + Math.cos(q) * a, y + Math.sin(q) * a); } c.closePath(); }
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
  // ================= ESKİZLER (öteki beş tema): gövde, amblem, renk =================
  var ESK = {
    bulut: function (c, x, y, r, t) { hale(c, x, y, r, 'rgba(120,150,230,', 0.28); dolu(c, x, y, r, [['M', -0.7, 0.75], ['C', -1.3, 0.7, -1.25, -0.1, -0.78, -0.12], ['C', -0.8, -0.85, 0.1, -1.1, 0.36, -0.56], ['C', 0.95, -0.7, 1.2, 0.0, 0.92, 0.2], ['C', 1.25, 0.6, 0.9, 0.8, 0.6, 0.75]], '#8d9cc9'); dolu(c, x, y, r, [['M', 0.1, 0.72], ['L', -0.2, 1.15], ['L', 0.02, 1.15], ['L', -0.12, 1.5], ['L', 0.35, 1.0], ['L', 0.12, 1.0], ['L', 0.3, 0.72]], '#ffe06a', 0.8); },
    kupa: function (c, x, y, r, t) { hale(c, x, y - r * 0.4, r, 'rgba(255,200,150,', 0.22); halka(c, x + r * 0.95, y + r * 0.12, r * 0.3, r * 0.15, '#f3dcc0', r); dolu(c, x, y, r, [['M', -0.82, -0.62], ['L', 0.82, -0.62], ['L', 0.72, 0.8], ['Q', 0.7, 0.98, 0.5, 0.98], ['L', -0.5, 0.98], ['Q', -0.7, 0.98, -0.72, 0.8]], '#f3dcc0'); c.fillStyle = '#6b3a24'; c.beginPath(); c.ellipse(x, y - r * 0.62, r * 0.82, r * 0.2, 0, 0, 6.29); c.fill(); cizgi(c, r); c.stroke(); dolu(c, x, y, r, [['M', -0.45, -0.72], ['L', -0.1, -0.82], ['L', 0.02, -0.6], ['L', -0.33, -0.52]], '#fff6ea', 0.7); },
    ucurtma: function (c, x, y, r, t) { c.strokeStyle = K; c.lineWidth = r * 0.12; c.beginPath(); c.moveTo(x, y + r); c.quadraticCurveTo(x + r * 0.5, y + r * 1.3, x + r * 0.1, y + r * 1.7); c.stroke(); dolu(c, x + r * 0.28, y + r * 1.38, r, [['M', -0.22, -0.14], ['L', 0.22, 0.14], ['L', 0.22, -0.14], ['L', -0.22, 0.14]], '#5cc8ff', 0.7); dolu(c, x, y, r, [['M', 0, -1.25], ['L', 1.0, -0.15], ['L', 0, 1.1], ['L', -1.0, -0.15]], '#ff6f5c'); dolu(c, x, y, r, [['M', 0, -1.25], ['L', 1.0, -0.15], ['L', 0, -0.15]], '#ffd05a', 0.6); dolu(c, x, y, r, [['M', 0, 1.1], ['L', -1.0, -0.15], ['L', 0, -0.15]], '#4fb8a8', 0.6); },
    damla: function (c, x, y, r, t) { hale(c, x, y, r, 'rgba(111,211,208,', 0.3); dolu(c, x, y, r, [['M', 0, -1.35], ['C', 0.35, -0.75, 0.95, -0.35, 0.95, 0.2], ['C', 0.95, 0.75, 0.5, 1.02, 0, 1.02], ['C', -0.5, 1.02, -0.95, 0.75, -0.95, 0.2], ['C', -0.95, -0.35, -0.35, -0.75, 0, -1.35]], '#6fd3d0'); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = r * 0.1; c.lineCap = 'round'; c.beginPath(); c.arc(x, y + r * 0.2, r * 0.7, 2.2, 3.3); c.stroke(); }
  };
  function amb(L) { return function (c, x, y, a, sade) { L.forEach(function (p, i) { yol(c, x, y, a, p[0]); c.fillStyle = sade ? K : p[1]; c.fill(); }); }; }
  var AMB = {
    simsek: amb([[[['M', 0.18, -0.95], ['L', -0.5, 0.12], ['L', -0.06, 0.12], ['L', -0.2, 0.95], ['L', 0.5, -0.2], ['L', 0.08, -0.2]], '#ffe06a']]),
    kupa: amb([[[['M', -0.6, -0.35], ['L', 0.42, -0.35], ['L', 0.34, 0.6], ['L', -0.52, 0.6]], KREM], [[['M', 0.42, -0.2], ['L', 0.8, -0.2], ['L', 0.8, 0.3], ['L', 0.38, 0.3], ['L', 0.39, 0.12], ['L', 0.62, 0.12], ['L', 0.62, -0.02], ['L', 0.41, -0.02]], KREM], [[['M', -0.35, -0.5], ['L', -0.2, -0.85], ['L', -0.08, -0.5]], AMBER], [[['M', 0.05, -0.5], ['L', 0.2, -0.85], ['L', 0.32, -0.5]], AMBER]]),
    gul: function (c, x, y, a, sade) { for (var i = 0; i < 4; i++) { c.save(); c.translate(x, y); c.rotate(i * Math.PI / 2); yol(c, 0, 0, a, [['M', 0, 0], ['L', 0, -0.92], ['L', 0.62, -0.5]]); c.fillStyle = sade ? K : ['#ff6f5c', '#ffd05a', '#4fb8a8', KREM][i]; c.fill(); c.restore(); } daire(c, x, y, a * 0.13, sade ? '#8f8aa3' : K); },
    damla: amb([[[['M', 0, -0.95], ['C', 0.25, -0.5, 0.62, -0.2, 0.62, 0.22], ['C', 0.62, 0.95, -0.62, 0.95, -0.62, 0.22], ['C', -0.62, -0.2, -0.25, -0.5, 0, -0.95]], '#a8f2ee']])
  };

  // ================= SEZON VERİSİ =================
  // g: 6 görünüm [tür, ad TR, ad EN], şerit sırasıyla (1, 6, 12, 18, 24, 30)
  var SEZON = [
    { id: 'demirhane', ay: 'Şubat', ad: 'Demirhane', en: 'The Forge', dunya: true, oneri: true, his: 'Kancalar ve halkalar burada dövülüyor: Ocak\'ın soğuğundan sonra ocak başı sıcağı.', karakter: 'pota', rz: ['ors', 'ors-sade'],
      palet: ['#ffb036', '#ff7f33', '#d9924b', '#6d6c84', '#2c2a38'], ip: KIZGIN,
      g: [['İp', 'Kızgın tel', 'Red-hot wire'], ['Baş', 'Kaynak siperi', 'Welding visor'], ['Çerçeve', 'Dövme demir', 'Wrought iron'], ['Sırt', 'Çapraz çekiçler', 'Crossed hammers'], ['Rozet', 'Örs', 'Anvil'], ['Karakter', 'Pota', 'Crucible']], sadeMetin: 'Gri demir altıgen, koyu örs; kurdele ve kıvılcım yok.' },
    { id: 'firtina', ay: 'Şubat', ad: 'Fırtına Nöbeti', en: 'Storm Watch', dunya: true, his: 'Eski Kule\'nin tepesinde rüzgâr uğulduyor, içerisi güvenli.', govde: ESK.bulut,
      palet: ['#ffe06a', '#8d9cc9', '#4a5680', '#d9924b', '#1f2440'], ip: [[141, 156, 201], [200, 212, 245], [255, 224, 106], [92, 104, 158]], rozet: { dis: '#8d9cc9', ic: '#262b4a', k1: '#4a5680', k2: '#ffe06a', sade: '#9b9ab0', amblem: AMB.simsek },
      g: [['İp', 'Şimşek teli', 'Lightning wire'], ['Baş', 'Yağmur başlığı', 'Rain hat'], ['Çerçeve', 'Gemici düğümü', 'Sailor\'s knot'], ['Sırt', 'Kapalı şemsiye', 'Folded umbrella'], ['Rozet', 'Şimşek', 'Lightning'], ['Karakter', 'Bulut', 'Cloud']], sadeMetin: 'Gri altıgen, koyu şimşek.' },
    { id: 'kakao', ay: 'Şubat', ad: 'Kakao Molası', en: 'Cocoa Break', his: 'Kışın son haftaları: battaniye, buhar, yavaş akşam.', govde: ESK.kupa,
      palet: ['#f3dcc0', '#6b3a24', '#e2584c', '#d9924b', '#2e1a18'], ip: [[243, 220, 192], [226, 88, 76], [243, 220, 192], [180, 110, 80]], rozet: { dis: '#e2584c', ic: '#4a2a20', k1: '#f3dcc0', k2: '#6b3a24', sade: '#b89a80', amblem: AMB.kupa },
      g: [['İp', 'Örgü ip', 'Knitted rope'], ['Baş', 'Kulaklı bere', 'Ear-flap hat'], ['Çerçeve', 'Yün örgü', 'Wool knit'], ['Sırt', 'Battaniye', 'Blanket'], ['Rozet', 'Sıcak fincan', 'Hot cup'], ['Karakter', 'Kakao kupası', 'Cocoa mug']], sadeMetin: 'Kahverengi altıgen, koyu fincan.' },
    { id: 'kristal', ay: 'Mart', ad: 'Kristal Bahçe', en: 'Crystal Garden', dunya: true, oneri: true, his: 'Kristal Mağara\'ya bahar geliyor: taşın içinden filiz çıkıyor.', karakter: 'tomurcuk', rz: ['kristalcicek', 'kristalcicek-sade'],
      palet: ['#b99bff', '#e6d8ff', '#5fbf7a', '#ffb648', '#2c1f4a'], ip: [[95, 154, 63], [121, 176, 76], [140, 194, 85], [121, 176, 76]],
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
    var asil = M.ciz;
    M.ciz = function (c, x, y, r, t, L, bak, katman, s) {
      var S = L && SEZON.filter(function (z) { return (z.karakter || z.id) === L.karakter; })[0];
      if (!S || !S.govde) return asil(c, x, y, r, t, L, bak, katman, s);
      var L2 = Object.assign({}, L, { karakter: 'cira' });
      if (!katman || katman === 'arka') asil(c, x, y, r, t, L2, bak, 'arka', s);
      if (!katman || katman === 'govde') S.govde(c, x, y, r, t, L.ozgun === false && L.govde ? { ana: L.govde, koyu: L.govde2 || L.govde } : null);
      if (!katman || katman === 'ust') asil(c, x, y, r, t, L2, bak, 'ust', s);
    };
  }
  if (KK) tak(KK);
  root.PassSezon = { SEZON: SEZON, bul: bul, tak: tak, rozet: rozetKalip, ipBoya: ipBoya, KIZGIN: KIZGIN, halka: halka };
})(window);
