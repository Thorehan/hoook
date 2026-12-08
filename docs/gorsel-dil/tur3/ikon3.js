/* Hoook görsel dil 3. tur (Görev 16): seçilen ikon ailesi.
   Birincil kural (E): her ikon bir halkaya asılı, koyu konturlu, dolu bir nesnedir.
   Üç boy kademesi: 48 (tam), 32 (halka küçülür, iç ayrıntı kalır), 24 (asma halkası ve asma ipi kalkar,
   nesne kutuyu doldurur, iç ayrıntı ve parlama yok, kontur kalınlaşır).
   İkincil kural (D çizgisi): yalnız edilgen sekme ve HUD gibi ince yerlerde, tek kalınlıkta ip çizgisi.
   Taslak: oyun koduna bağlı değil. window.Ikon3.svg(ad, boy, { tur: 'e' | 'd' }) */
(function (root) {
  'use strict';
  var ADLAR = ['oyna', 'market', 'koleksiyon', 'yarisma', 'profil', 'ayarlar', 'ates', 'altin', 'gunluk', 'haftalik', 'gorev', 'pass'];
  var ETIKET = {
    tr: { oyna: 'Oyna', market: 'Market', koleksiyon: 'Koleksiyon', yarisma: 'Yarışma', profil: 'Profil', ayarlar: 'Ayarlar', ates: 'Ateşböceği', altin: 'Altın', gunluk: 'Günlük', haftalik: 'Haftalık', gorev: 'Görev', pass: 'Ödül / Pass' },
    en: { oyna: 'Play', market: 'Market', koleksiyon: 'Collection', yarisma: 'Compete', profil: 'Profile', ayarlar: 'Settings', ates: 'Fireflies', altin: 'Gold', gunluk: 'Daily', haftalik: 'Weekly', gorev: 'Missions', pass: 'Rewards / Pass' }
  };
  var METAFOR = { oyna: 'kor üçgen', market: 'kova', koleksiyon: 'halkaya atılmış atkı', yarisma: 'tek halkadan iki kanca', profil: 'Çıra (alev + göz)', ayarlar: 'makara', ates: 'ateşböceği', altin: 'kare delikli sikke', gunluk: 'güneş madalyonu', haftalik: 'hilal', gorev: 'düğümlü ip', pass: 'fener' };

  var K = '#1a0f2e', KREM = '#f6ead2', KEMIK = '#cfc3ae', KOR = '#ff7a2f';
  function kad(b) { return b <= 28 ? 24 : b < 40 ? 32 : 48; }

  // --- E parçaları ---
  // asma halkası: 48'de tam, 32'de küçük, 24'te yok (nesnenin parçası olan halka 'parca' ile her boyda kalır)
  function halka(b, parca) {
    var k = kad(b);
    if (k === 24 && !parca) return '';
    var r = k === 24 ? 5 : k === 32 ? 4.2 : 3.8, w = k === 24 ? 3.8 : k === 32 ? 3 : 2.5;
    return '<circle cx="24" cy="7.5" r="' + r + '" fill="none" stroke="' + K + '" stroke-width="' + (w + 2.2) + '"/><circle cx="24" cy="7.5" r="' + r + '" fill="none" stroke="' + KEMIK + '" stroke-width="' + (w - 0.6) + '"/>';
  }
  function cizgi(d, b) { var k = kad(b), w = k === 24 ? 3.6 : k === 32 ? 3 : 2.4; return '<path d="' + d + '" fill="none" stroke="' + K + '" stroke-width="' + (w + 2.6) + '" stroke-linecap="round" stroke-linejoin="round"/><path d="' + d + '" fill="none" stroke="' + KREM + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function asma(d, b) { return kad(b) === 24 ? '' : cizgi(d, b); } // asma ipi: 24'te kalkar
  function dolu(d, renk, b, ek) { var k = kad(b); return '<path d="' + d + '" fill="' + renk + '" stroke="' + K + '" stroke-width="' + (k === 24 ? 3.6 : k === 32 ? 2.9 : 2.5) + '" stroke-linejoin="round" stroke-linecap="round"' + (ek || '') + '/>'; }
  function parla(d, b) { return kad(b) === 24 ? '' : '<path d="' + d + '" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2" stroke-linecap="round"/>'; }
  function ayrinti(s, b) { return kad(b) === 24 ? '' : s; }

  var E = {
    oyna: function (b) { return halka(b) + asma('M24 11v6', b) + dolu('M17 16.5q0-3 2.6-1.5l17 10.5q2.4 1.5 0 3L19.6 39q-2.6 1.5-2.6-1.5z', KOR, b) + parla('M20.5 20v6', b); },
    market: function (b) { return halka(b) + asma('M24 11v2', b) + cizgi('M13 24Q15 11 24 11t11 13', b) + dolu('M11 22h26l-3 19.5q-.3 2-2.3 2H16.3q-2 0-2.3-2z', KREM, b) + ayrinti('<path d="M12.6 30.5h22.8" stroke="' + K + '" stroke-width="2.2"/>', b) + parla('M15 26.5l.8 6', b); },
    koleksiyon: function (b) {
      if (kad(b) === 24) return dolu('M22 11C13 13 11 21 11.5 40h9.5l1.5-26z', KREM, b) + dolu('M26 11c8 2 10.5 9 10 25h-9l-1-22z', KREM, b) + '<path d="M12 33.5h9.2M27.2 30h9" stroke="' + KOR + '" stroke-width="4"/>' + halka(b, true);
      return dolu('M22.5 10.5C15 12 13 19 14 41l7.5.8.8-27z', KREM, b) + dolu('M25.5 10.5c7 2 8.8 9 7.5 26l-7 .8-.5-23z', KREM, b) + ayrinti('<path d="M14.4 35.5l7.3.6M26 32.5l6.7-.4" stroke="' + KOR + '" stroke-width="3"/>', b) + halka(b, true) + parla('M17 16q-1 4-.8 9', b);
    },
    yarisma: function (b) {
      var k = kad(b), w = k === 24 ? 4.4 : k === 32 ? 3.6 : 3.2, c = function (d) { return '<path d="' + d + '" fill="none" stroke="' + K + '" stroke-width="' + (w + 3) + '" stroke-linecap="round"/><path d="' + d + '" fill="none" stroke="' + KEMIK + '" stroke-width="' + w + '" stroke-linecap="round"/>'; };
      return c('M24 11L15 34a5.5 5.5 0 0 0 10 3.5') + c('M24 11l9 23a5.5 5.5 0 0 1-10 3.5') + halka(b, true);
    },
    profil: function (b) { var k = kad(b); return halka(b) + asma('M24 11v6', b) + dolu('M24 15.5c2.6 4.5 7 6.5 6.4 11H17.6c-.6-4.5 3.8-6.5 6.4-11z', '#ffb03f', b) + dolu('M24 21a11 11 0 1 1 0 22 11 11 0 0 1 0-22z', KOR, b) + '<circle cx="24" cy="31" r="' + (k === 24 ? 5.6 : 5) + '" fill="#fff" stroke="' + K + '" stroke-width="' + (k === 24 ? 2.6 : 1.8) + '"/><circle cx="25.2" cy="30" r="' + (k === 24 ? 2.8 : 2.4) + '" fill="' + K + '"/>' + parla('M16.5 28q.5-3.5 3-5', b); },
    ayarlar: function (b) { var k = kad(b); return halka(b) + asma('M24 11v5', b) + cizgi('M12 29v13M36 29v9', b) + dolu('M24 16.5a12.5 12.5 0 1 1 0 25 12.5 12.5 0 0 1 0-25z', KEMIK, b) + ayrinti('<circle cx="24" cy="29" r="8" fill="none" stroke="' + K + '" stroke-width="2"/>', b) + '<circle cx="24" cy="29" r="' + (k === 24 ? 4.2 : 3) + '" fill="' + K + '"/>' + parla('M15.5 25q1.5-4 5-5.5', b); },
    ates: function (b) {
      var k = kad(b);
      return '<circle cx="24" cy="35.5" r="' + (k === 24 ? 8.5 : 9) + '" fill="#f2ff9e" opacity=".35"/>' + halka(b) + asma('M24 11v5', b) +
        dolu('M23 22c-6-6-14-4-12 1.5s8 4 12 .5z', 'rgba(220,240,255,.95)', b) + dolu('M25 22c6-6 14-4 12 1.5s-8 4-12 .5z', 'rgba(220,240,255,.95)', b) +
        dolu('M24 16.5a4.5 4.5 0 0 1 4.5 4.5v5h-9v-5a4.5 4.5 0 0 1 4.5-4.5z', '#3a2f78', b) + dolu('M19.5 26h9v4a4.5 6 0 0 1-9 0z', '#e8f27c', b);
    },
    altin: function (b) { return halka(b) + asma('M24 11v5', b) + dolu('M24 15.5a13.5 13.5 0 1 1 0 27 13.5 13.5 0 0 1 0-27z', '#f2b33d', b) + ayrinti('<circle cx="24" cy="29" r="9.5" fill="none" stroke="#b86a0c" stroke-width="2"/>', b) + dolu('M20.5 25.5h7v7h-7z', '#ffe08a', b) + parla('M14.8 26q1-4.5 4.5-6.5', b); },
    gunluk: function (b) {
      var k = kad(b), s = '', n = k === 24 ? 6 : 8;
      for (var i = 0; i < n; i++) { var a = i * 2 * Math.PI / n - Math.PI / 2, x = 24 + Math.cos(a) * 13.5, y = 29.5 + Math.sin(a) * 13.5; s += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (k === 24 ? 3.4 : 2.4) + '" fill="' + KREM + '" stroke="' + K + '" stroke-width="' + (k === 24 ? 2.8 : 2) + '"/>'; }
      return halka(b) + asma('M24 11v5', b) + s + dolu('M24 20a9.5 9.5 0 1 1 0 19 9.5 9.5 0 0 1 0-19z', KREM, b) + parla('M17.8 27q1-3.5 4-4.6', b);
    },
    haftalik: function (b) { return halka(b) + asma('M24 11l1 4', b) + dolu('M26 14.5A14 14 0 1 0 39 32.5 11 11 0 1 1 26 14.5z', KEMIK, b) + parla('M15 25q2-5 6.5-7', b); },
    gorev: function (b) {
      if (kad(b) === 24) return cizgi('M24 11v30', b) + dolu('M24 19c7 0 11 4 11 9s-4 9-11 9-11-4-11-9 4-9 11-9z', KREM, b) + '<path d="M17.5 24.5q6.5 3.5 13 7M17.5 31.5q6.5-3.5 13-7" stroke="' + K + '" stroke-width="3" fill="none" stroke-linecap="round"/>' + halka(b, true);
      return cizgi('M24 11v33', b) + dolu('M24 21.5c4.5 0 7.5 3 7.5 6.5s-3 6.5-7.5 6.5-7.5-3-7.5-6.5 3-6.5 7.5-6.5z', KREM, b) + ayrinti('<path d="M19 25.5q5 2.5 10 5M19 30.5q5-2.5 10-5" stroke="' + K + '" stroke-width="2" fill="none" stroke-linecap="round"/>', b) + halka(b, true);
    },
    pass: function (b) {
      if (kad(b) === 24) return dolu('M16 12h16l3 5H13z', KEMIK, b) + dolu('M14 17h20v19H14z', KREM, b) + dolu('M24 20.5c3.4 4 4.8 6.6 4.8 9.2a4.8 4.8 0 0 1-9.6 0c0-2.6 1.4-5.2 4.8-9.2z', KOR, b) + dolu('M12.5 36h23l-2 5.5h-19z', KEMIK, b);
      return halka(b) + asma('M24 11v4', b) + dolu('M18 15h12l2.5 4h-17z', KEMIK, b) + dolu('M17 19h14v18H17z', KREM, b) + dolu('M24 23.5c2.5 3 3.5 5 3.5 7a3.5 3.5 0 0 1-7 0c0-2 1-4 3.5-7z', KOR, b) + dolu('M15.5 37h17l-1.5 4.5H17z', KEMIK, b) + parla('M19.5 22v6', b);
    }
  };

  // --- D: tek ip çizgisi (ikincil: edilgen sekme, HUD) ---
  var D = {
    oyna: { p: 'M13 17.5a4.5 4.5 0 0 1 4.5-4.5L36 24 17.5 35V21' },
    market: { p: 'M28 7.5a4 4 0 1 0-4 4V13c-9 0-12 3.5-12 8l3.5 18h17L36 21c0-4.5-3-8-12-8' },
    koleksiyon: { p: 'M20 12a4 4 0 1 1 4 4v4L41 33H7l17-13' },
    yarisma: { p: 'M12 27a4 4 0 0 0 8 0V10h11v25a4 4 0 0 1-8 0' },
    profil: { p: 'M24 7c3 6 12 9.5 12 21a12 12 0 0 1-24 0c0-11.5 9-15 12-21', nokta: [24, 28, 3.6] },
    ayarlar: { p: 'M15 41V21a9 9 0 1 0 18 0 9 9 0 1 0-18 0 9 9 0 0 1 18 0v14a3.5 3.5 0 0 1-7 0', nokta: [24, 21, 2.4] },
    ates: { p: 'M20 21.5c-4-7-11.5-5.5-10.5-1S17 25 20 23.5V25c0 3.5 1.8 6 4 6s4-2.5 4-6v-1.5c3 1.5 9.5 1 10.5-3.5s-6.5-6-10.5 1c0-4-1.8-6.5-4-6.5s-4 2.5-4 7', nokta: [24, 38, 3.6] },
    altin: { p: 'M38 24a14 14 0 1 0-28 0 14 14 0 1 0 28 0h-8.5v-4.5h-11v9h11V24' },
    gunluk: { p: 'M7 33h8a9 9 0 0 1 18 0h8', nokta: [24, 14, 3] },
    haftalik: { p: 'M29 8.5A15.5 15.5 0 1 0 39.5 31 12 12 0 1 1 29 8.5z', nokta: [35.5, 15.5, 2.2] },
    gorev: { p: 'M6 37c10-2 20-6 22-12a6 6 0 1 0-8 0c2 6 12 10 22 12' },
    pass: { p: 'M21 9.5a3 3 0 0 1 6 0V12h5l-2 4v17l2 4H16l2-4V16l-2-4h8', nokta: [24, 25.5, 3.4] }
  };
  function dSvg(ad, boy) {
    var t = D[ad], k = boy <= 28 ? 3.4 : 2.75;
    var h = '<path d="' + t.p + '" fill="none" stroke="currentColor" stroke-width="' + k + '" stroke-linecap="round" stroke-linejoin="round"/>';
    if (t.nokta) h += '<circle cx="' + t.nokta[0] + '" cy="' + t.nokta[1] + '" r="' + (boy <= 28 ? t.nokta[2] * 1.15 : t.nokta[2]) + '" fill="currentColor"/>';
    return h;
  }

  function svg(ad, boy, o) {
    o = o || {}; boy = boy || 24;
    var d = o.tur === 'd', sig = !d && kad(boy) === 24;
    var ic = d ? dSvg(ad, boy) : E[ad](boy);
    return '<svg class="ik ik-' + (d ? 'd' : 'e') + (sig ? ' sig' : '') + (o.cls ? ' ' + o.cls : '') + '" viewBox="0 0 48 48" width="' + boy + '" height="' + boy + '" aria-hidden="true" focusable="false"><g class="ic">' + ic + '</g></svg>';
  }
  // 24 px: asma halkası kalkınca nesne kutuyu doldursun (sınır kutusu + kontur payı, kare, ortalanmış)
  function sigdir(kok) {
    (kok || document).querySelectorAll('svg.sig:not([data-sig])').forEach(function (s) {
      var g = s.querySelector('g.ic'); if (!g || !s.isConnected) return;
      var bb; try { bb = g.getBBox(); } catch (e) { return; }
      if (!bb.width) return;
      var pad = 2.6, kenar = Math.max(bb.width, bb.height) + pad * 2, cx = bb.x + bb.width / 2, cy = bb.y + bb.height / 2;
      s.setAttribute('viewBox', (cx - kenar / 2).toFixed(2) + ' ' + (cy - kenar / 2).toFixed(2) + ' ' + kenar.toFixed(2) + ' ' + kenar.toFixed(2));
      s.setAttribute('data-sig', '1');
    });
  }
  root.Ikon3 = { ADLAR: ADLAR, ETIKET: ETIKET, METAFOR: METAFOR, svg: svg, sigdir: sigdir };
})(window);
