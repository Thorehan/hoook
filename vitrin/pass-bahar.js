/* Hoook · aylık pass, Nisan ve Mayıs 2027 sezon önerileri: çizimler (İstişare 13; docs/istisare-13-pass-sezonlar.md, "Nisan ve Mayıs").
   YALNIZ VİTRİN: oyunun sayfası bu dosyayı yüklemez. vitrin/pass-sezonlar.js'ten sonra yüklenir, sezonları onun listesine ekler.
   Seçilen iki sezon (Saat Kulesi, Bal Kovanı) oyuna taşındı (v0.99.191): çizimleri js/karakter.js'ten gelir. Öteki dört tema eskiz, yedekte.
   Sezon simgesi 48'lik ızgarada parçalar olarak durur: hem küçük SVG simge hem rozetin amblemi aynı parçalardan çizilir. */
(function (root) {
  'use strict';
  var P = root.PassSezon, K = '#1a0f2e', TAU = Math.PI * 2;
  var PIRINC = '#e3b04b', BAL = '#ffc233', BAL_K = '#d98a1c', KREM = '#f8ead0', BAKIR = '#d9924b';
  var ISIK = 'rgba(255,255,255,.42)';
  function kal(r) { return Math.min(4, Math.max(1, r * 0.11)); }
  function cizgi(c, r, k) { c.lineWidth = kal(r) * (k || 1); c.strokeStyle = K; c.lineJoin = 'round'; c.lineCap = 'round'; }
  function yol(c, x, y, r, L) {
    c.beginPath();
    L.forEach(function (p) {
      var q = p.slice(1).map(function (v, i) { return (i % 2 ? y : x) + v * r; });
      if (p[0] === 'M') c.moveTo(q[0], q[1]); else if (p[0] === 'L') c.lineTo(q[0], q[1]); else if (p[0] === 'Q') c.quadraticCurveTo(q[0], q[1], q[2], q[3]); else c.bezierCurveTo(q[0], q[1], q[2], q[3], q[4], q[5]);
    });
    c.closePath();
  }
  function dolu(c, x, y, r, L, renk, k) { yol(c, x, y, r, L); c.fillStyle = renk; c.fill(); if (k !== 0) { cizgi(c, r, k); c.stroke(); } }
  function daire(c, x, y, a, renk, r, k) { c.beginPath(); c.arc(x, y, a, 0, TAU); c.fillStyle = renk; c.fill(); if (r) { cizgi(c, r, k); c.stroke(); } }
  function elips(c, x, y, a, b, aci, renk, r, k) { c.beginPath(); c.ellipse(x, y, a, b, aci, 0, TAU); c.fillStyle = renk; c.fill(); if (r) { cizgi(c, r, k); c.stroke(); } }
  function hat(c, r, w, renk, f) { c.lineCap = c.lineJoin = 'round'; c.beginPath(); f(); c.strokeStyle = K; c.lineWidth = w + kal(r) * 1.7; c.stroke(); c.strokeStyle = renk; c.lineWidth = w; c.stroke(); }
  function icine(c, ciz, boya) { c.save(); ciz(); c.clip(); boya(); c.restore(); }
  function hale(c, x, y, r, renk, al) { var g = c.createRadialGradient(x, y, r * 0.5, x, y, r * 2.2); g.addColorStop(0, renk + al + ')'); g.addColorStop(1, renk + '0)'); c.fillStyle = g; c.fillRect(x - r * 2.3, y - r * 2.3, r * 4.6, r * 4.6); }
  // ================= ESKİZ GÖVDELER =================
  var ESK = {
    // Bahar Yağmuru: salyangoz (kabuk gövde, önde yumuşak ayak)
    salyangoz: function (c, x, y, r) {
      hale(c, x, y, r, 'rgba(255,150,170,', 0.22);
      dolu(c, x, y, r, [['M', -0.95, 1.08], ['C', -1.1, 0.7, -0.5, 0.62, 0, 0.7], ['C', 0.7, 0.75, 0.95, 0.4, 1.05, -0.05], ['C', 1.2, -0.3, 1.62, -0.2, 1.5, 0.2], ['C', 1.4, 0.7, 1.2, 1.08, 0.7, 1.08]], '#ffd9b0');
      [[1.2, -0.2, 1.12, -0.62], [1.42, -0.12, 1.56, -0.52]].forEach(function (q) { hat(c, r, r * 0.08, '#ffd9b0', function () { c.moveTo(x + q[0] * r, y + q[1] * r); c.lineTo(x + q[2] * r, y + q[3] * r); }); daire(c, x + q[2] * r, y + q[3] * r, r * 0.09, '#ffd9b0', r, 0.7); });
      daire(c, x, y, r * 0.96, '#ff8f9c', r);
      c.strokeStyle = '#d95f78'; c.lineWidth = r * 0.14; c.lineCap = 'round'; c.beginPath(); for (var i = 0; i <= 40; i++) { var a = 0.6 + i / 40 * 7.6, u = r * (0.2 + i / 40 * 0.56); c.lineTo(x + Math.cos(a) * u, y + Math.sin(a) * u); } c.stroke();
      c.strokeStyle = ISIK; c.lineWidth = r * 0.09; c.beginPath(); c.arc(x, y, r * 0.8, 3.5, 4.3); c.stroke();
    },
    // Kâğıt Atölyesi: katlanmış kâğıt kuş
    kagitkus: function (c, x, y, r) {
      hale(c, x, y, r, 'rgba(255,220,190,', 0.2);
      dolu(c, x, y, r, [['M', -0.6, 0.3], ['L', -1.65, -0.35], ['L', -0.9, 0.75]], '#8ecfd0'); dolu(c, x, y, r, [['M', 0.6, 0.3], ['L', 1.65, -0.35], ['L', 0.9, 0.75]], '#6bb3b8');
      dolu(c, x, y, r, [['M', 0, -1.12], ['L', 0.98, -0.2], ['L', 0.55, 0.98], ['L', -0.55, 0.98], ['L', -0.98, -0.2]], '#fff3e0');
      dolu(c, x, y, r, [['M', 0, -1.12], ['L', 0.98, -0.2], ['L', 0.55, 0.98], ['L', 0.3, -0.1]], '#f3d9c0', 0); dolu(c, x, y, r, [['M', -0.55, 0.98], ['L', 0.55, 0.98], ['L', 0, 0.42]], '#ff8a80', 0.7); dolu(c, x, y, r, [['M', -0.2, 0.3], ['L', 0.2, 0.3], ['L', 0, 0.62]], '#ffc65c', 0.8);
      dolu(c, x, y, r, [['M', 0, -1.12], ['L', 0.98, -0.2], ['L', 0.55, 0.98], ['L', -0.55, 0.98], ['L', -0.98, -0.2]], 'rgba(0,0,0,0)');
    },
    // Mantar Oyuğu: benekli mantar
    mantar: function (c, x, y, r) {
      hale(c, x, y - r * 0.2, r, 'rgba(255,150,110,', 0.24);
      dolu(c, x, y, r, [['M', -0.7, -0.4], ['C', -0.72, 0.2, -0.95, 0.7, -0.7, 0.98], ['Q', 0, 1.2, 0.7, 0.98], ['C', 0.95, 0.7, 0.72, 0.2, 0.7, -0.4]], '#f3dcc0');
      dolu(c, x, y, r, [['M', -1.28, -0.38], ['C', -1.3, -1.5, 1.3, -1.5, 1.28, -0.38], ['Q', 0.7, -0.62, 0, -0.62], ['Q', -0.7, -0.62, -1.28, -0.38]], '#ee7557');
      [[-0.72, -0.76, 0.17], [-0.12, -1.02, 0.15], [0.56, -0.84, 0.2], [1.0, -0.56, 0.1]].forEach(function (q) { elips(c, x + q[0] * r, y + q[1] * r, q[2] * r, q[2] * r * 0.8, 0, '#fff0dc'); });
    },
    // Rasathane: halkalı gezegen (halka önden geçer, gözün altında)
    gezegen: function (c, x, y, r) {
      hale(c, x, y, r, 'rgba(130,150,255,', 0.3);
      var hk = function (a, b) { hat(c, r, r * 0.15, '#ffe39a', function () { c.ellipse(x, y + r * 0.34, r * 1.6, r * 0.36, -0.2, a, b); }); };
      hk(Math.PI, TAU); daire(c, x, y, r * 0.96, '#7488e8', r);
      icine(c, function () { c.beginPath(); c.arc(x, y, r * 0.9, 0, TAU); }, function () { c.fillStyle = '#9db0ff'; c.fillRect(x - r, y - r * 0.82, r * 2, r * 0.26); c.fillStyle = '#5b6cc9'; c.fillRect(x - r, y + r * 0.62, r * 2, r * 0.4); });
      hk(0, Math.PI);
    }
  };

  // ================= SEZON SİMGELERİ (48'lik ızgara) =================
  // parça: [yol, renk, tür]; tür 'oy': koyu oyuk çizgi (sade rozette zemin rengi), 'cz': kontursuz dolgu, yoksa konturlu dolgu
  function yuv(x, y, r) { return 'M' + (x - r) + ' ' + y + 'a' + r + ' ' + r + ' 0 1 0 ' + 2 * r + ' 0a' + r + ' ' + r + ' 0 1 0 ' + -2 * r + ' 0z'; }
  function alti(x, y, a) { var d = ''; for (var i = 0; i < 6; i++) { var q = i / 6 * TAU - Math.PI / 2; d += (i ? 'L' : 'M') + (x + Math.cos(q) * a).toFixed(1) + ' ' + (y + Math.sin(q) * a).toFixed(1); } return d + 'z'; }
  var SIMGE = {
    saat: [['M8.500 17.500A8 8 0 0 1 20 7.500zM39.500 17.500A8 8 0 0 0 28 7.500z', '#5cc4ad'], ['M14 38l-4.500 6.500M34 38l4.500 6.500', PIRINC, 'ip'], [yuv(24, 27, 16), PIRINC], [yuv(24, 27, 10.5), KREM, 'cz'], ['M24 20v7l5 4', K, 'oy']],
    petek: [[alti(15, 14.8, 11), BAL], [alti(33.6, 14.8, 11), KREM], [alti(24.3, 31.2, 11), BAL_K]],
    semsiye: [['M24 20v18a5 5 0 0 0 10 0', BAKIR, 'ip'], ['M4 25C5 11 14 5 24 5s19 6 20 20q-5-4-10 0-5-4-10 0-5-4-10 0-5-4-10 0z', '#ff8f9c'], ['M17 25q3-13 7-19 4 6 7 19-3.500-3-7 0-3.500-3-7 0z', '#ffd95c', 'cz']],
    ucak: [['M4 23L44 6 33 41 21.500 30z', '#fff3e0'], ['M44 6L21.500 30l-1 12 6.500-7z', '#ff8a80']],
    mantar: [['M17 24h14c0 8 3 12 2 17q-9 4-18 0c-1-5 2-9 2-17z', '#f3dcc0'], ['M4 27C4 0 44 0 44 27q-10-4-20-4T4 27z', '#ee7557'], [yuv(15, 17, 3.4) + yuv(27, 12, 3) + yuv(35, 19, 3.2), '#fff0dc', 'cz']],
    gezegen: [[yuv(24, 24, 14), '#7488e8'], ['M10.500 27.500C1 33 1.500 38 10 37 22 35.500 38 27 43 18c3-6-3-7.500-9.500-5', '#ffe39a', 'ip']]
  };
  function simge(ad, b) {
    return '<svg width="' + b + '" height="' + b + '" viewBox="0 0 48 48" role="img" aria-label="' + ad + '" stroke-linejoin="round" stroke-linecap="round">' + SIMGE[ad].map(function (p) {
      if (p[2] === 'ip') return '<g fill="none"><path d="' + p[0] + '" stroke="#15112a" stroke-width="9"/><path d="' + p[0] + '" stroke="' + p[1] + '" stroke-width="4.200"/></g>';
      if (p[2] === 'oy') return '<path d="' + p[0] + '" fill="none" stroke="#15112a" stroke-width="3.600"/>';
      return '<path d="' + p[0] + '" fill="' + p[1] + '"' + (p[2] ? '' : ' stroke="#15112a" stroke-width="3.200"') + '/>';
    }).join('') + '</svg>';
  }
  // rozetin amblemi: simgenin parçaları, a yarıçaplı alana sığar
  function amblem(ad, sadeZemin) {
    return function (c, x, y, a, sade) {
      c.save(); c.translate(x - a * 0.95, y - a * 0.95); c.scale(a * 1.9 / 48, a * 1.9 / 48); c.lineJoin = c.lineCap = 'round';
      SIMGE[ad].forEach(function (p, i) {
        var y2 = new Path2D(p[0]);
        if (p[2] === 'oy') { c.strokeStyle = sade ? sadeZemin : K; c.lineWidth = 4; c.stroke(y2); return; }
        if (p[2] === 'ip') { c.strokeStyle = sade ? K : p[1]; c.lineWidth = 5; c.stroke(y2); return; }
        if (sade && p[2] === 'cz') { if (ad !== 'saat') { c.fillStyle = sadeZemin; c.fill(y2); } return; }
        if (sade && i) { c.strokeStyle = sadeZemin; c.lineWidth = 3.4; c.stroke(y2); }
        c.fillStyle = sade ? K : p[1]; c.fill(y2);
      });
      c.restore();
    };
  }

  // ================= SEZON VERİSİ =================
  var YENI = [
    { id: 'saat', ay: 'Nisan', ad: 'Saat Kulesi', en: 'The Clock Tower', dunya: true, oneri: true, simge: 'saat', pp: 145, his: 'Eski Kule\'nin saati durmuş. Bekçi onu her akşam biraz kuruyor; kule yavaş yavaş tıklamaya başlıyor.', karakter: 'calarsaat', rz: ['calarsaat', 'calarsaat-sade'],
      palet: ['#3fa893', '#1f6b66', '#e3b04b', '#f8ead0', '#16302f'], ipSekil: 'saatzincir',
      g: [['İp', 'Saat zinciri', 'Watch chain'], ['Baş', 'Kurma anahtarı', 'Wind-up key'], ['Çerçeve', 'Kadran', 'Clock face'], ['Sırt', 'Saat çarkları', 'Clockwork gears'], ['Rozet', 'Masa saati', 'Clock'], ['Karakter', 'Çalar saat', 'Alarm clock']], sadeMetin: 'Soluk yeşil altıgen, koyu saat.' },
    { id: 'yagmur', ay: 'Nisan', ad: 'Bahar Yağmuru', en: 'Spring Rain', simge: 'semsiye', pp: 145, his: 'Yukarıda ılık bir yağmur. Kuyunun ağzında renkli şemsiyeler açılıyor.', govde: ESK.salyangoz,
      palet: ['#ff8f9c', '#ffd95c', '#9fd4f5', '#5f7fb8', '#243352'], ip: [[159, 212, 245], [255, 255, 255], [255, 170, 182], [255, 217, 92]], rozet: { dis: '#9fd4f5', ic: '#243352', k1: '#ff8f9c', k2: '#ffd95c', sade: '#a9bccb', amblem: amblem('semsiye', '#a9bccb') },
      g: [['İp', 'Boncuk damla', 'Beaded rain'], ['Baş', 'Şemsiye şapka', 'Umbrella hat'], ['Çerçeve', 'Nilüfer', 'Water lily'], ['Sırt', 'Yağmurluk', 'Raincoat'], ['Rozet', 'Şemsiye', 'Umbrella'], ['Karakter', 'Salyangoz', 'Snail']], sadeMetin: 'Mavi gri altıgen, koyu şemsiye.' },
    { id: 'kagit', ay: 'Nisan', ad: 'Kâğıt Atölyesi', en: 'Paper Workshop', dunya: true, simge: 'ucak', pp: 145, his: 'Bekçi eski notlarını katlıyor: her kâğıttan bir kuş, bir uçak, bir fener çıkıyor.', govde: ESK.kagitkus,
      palet: ['#fff3e0', '#ff8a80', '#8ecfd0', '#ffc65c', '#3a2a44'], ip: [[255, 243, 224], [255, 138, 128], [255, 243, 224], [142, 207, 208]], rozet: { dis: '#ff8a80', ic: '#3a2a44', k1: '#8ecfd0', k2: '#ffc65c', sade: '#c4b3ab', amblem: amblem('ucak', '#c4b3ab') },
      g: [['İp', 'Kâğıt zincir', 'Paper chain'], ['Baş', 'Kâğıt şapka', 'Paper hat'], ['Çerçeve', 'Kıvrık kenar', 'Folded edge'], ['Sırt', 'Kâğıt yelpaze', 'Paper fan'], ['Rozet', 'Kâğıt uçak', 'Paper plane'], ['Karakter', 'Kâğıt kuş', 'Paper bird']], sadeMetin: 'Kum rengi altıgen, koyu uçak.' },
    { id: 'bal', ay: 'Mayıs', ad: 'Bal Kovanı', en: 'The Beehive', oneri: true, simge: 'petek', pp: 150, his: 'Kuyunun duvarındaki kovukta arılar yuva yapmış. Taşların arasından bal kokusu geliyor.', karakter: 'ari', rz: ['petek', 'petek-sade'],
      palet: ['#ffc233', '#ffe48a', '#fff4d6', '#d98a1c', '#5a3420'], ipSekil: 'bal',
      g: [['İp', 'Bal ipi', 'Honey thread'], ['Baş', 'Hasır kovan', 'Straw hive'], ['Çerçeve', 'Kovan çıtası', 'Hive frame'], ['Yüz', 'Papatya', 'Daisy'], ['Rozet', 'Petek', 'Honeycomb'], ['Karakter', 'Arı', 'Bee']], sadeMetin: 'Kum rengi altıgen, koyu petek.' },
    { id: 'mantar', ay: 'Mayıs', ad: 'Mantar Oyuğu', en: 'Mushroom Hollow', dunya: true, simge: 'mantar', pp: 150, his: 'Taş Kuyu\'nun nemli köşesinde minik bir orman: mantar, kök, yosun.', govde: ESK.mantar,
      palet: ['#ee7557', '#fff0dc', '#8a5a3c', '#8fb35f', '#2b1c20'], ip: [[138, 90, 60], [176, 122, 80], [143, 179, 95], [138, 90, 60]], rozet: { dis: '#8fb35f', ic: '#2b1c20', k1: '#ee7557', k2: '#8a5a3c', sade: '#b0a58c', amblem: amblem('mantar', '#b0a58c') },
      g: [['İp', 'Kök ip', 'Root rope'], ['Baş', 'Uğur böceği', 'Ladybug'], ['Çerçeve', 'Ağaç kabuğu', 'Tree bark'], ['Yüz', 'Yosun sakal', 'Moss beard'], ['Rozet', 'Benekli mantar', 'Toadstool'], ['Karakter', 'Mantar', 'Mushroom']], sadeMetin: 'Toprak rengi altıgen, koyu mantar.' },
    { id: 'gezegen', ay: 'Mayıs', ad: 'Rasathane', en: 'The Observatory', dunya: true, simge: 'gezegen', pp: 150, his: 'Bekçinin çatıdaki teleskobu. Bulutsuz bahar gecesinde gezegenler halkalarıyla görünüyor.', govde: ESK.gezegen,
      palet: ['#7488e8', '#ffe39a', '#9db0ff', '#d9924b', '#141a3a'], ip: [[116, 136, 232], [157, 176, 255], [255, 227, 154], [91, 108, 201]], rozet: { dis: '#7488e8', ic: '#141a3a', k1: '#ffe39a', k2: '#5b6cc9', sade: '#9ba3c0', amblem: amblem('gezegen', '#9ba3c0') },
      g: [['İp', 'Yörünge ipi', 'Orbit line'], ['Baş', 'Gökbilimci külahı', 'Stargazer hat'], ['Çerçeve', 'Pirinç yörünge', 'Brass orbit'], ['Yüz', 'Büyüteç', 'Magnifier'], ['Rozet', 'Halkalı gezegen', 'Ringed planet'], ['Karakter', 'Gezegen', 'Planet']], sadeMetin: 'Mor gri altıgen, koyu gezegen.' }
  ];
  Array.prototype.unshift.apply(P.SEZON, YENI);
  P.simge = simge; P.SIMGE = SIMGE;
})(window);
