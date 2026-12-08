/* Hoook görsel dil 2. tur: üç ikon ailesi (D, E, F). Hepsi 48 birimlik ızgarada çizildi; 24 px için ayrı kalınlık
   ve gerekirse sadeleşmiş yol (p24) var. Taslak: oyun koduna bağlı değil. window.Ikon2.svg(yon, ad, boy, durum) */
(function (root) {
  'use strict';
  var ADLAR = ['oyna', 'market', 'koleksiyon', 'yarisma', 'profil', 'ayarlar', 'ates', 'altin', 'gunluk', 'haftalik', 'gorev', 'pass'];
  var ETIKET = {
    tr: { oyna: 'Oyna', market: 'Market', koleksiyon: 'Koleksiyon', yarisma: 'Yarışma', profil: 'Profil', ayarlar: 'Ayarlar', ates: 'Ateşböceği', altin: 'Altın', gunluk: 'Günlük', haftalik: 'Haftalık', gorev: 'Görev', pass: 'Ödül / Pass' },
    en: { oyna: 'Play', market: 'Market', koleksiyon: 'Collection', yarisma: 'Compete', profil: 'Profile', ayarlar: 'Settings', ates: 'Firefly', altin: 'Gold', gunluk: 'Daily', haftalik: 'Weekly', gorev: 'Tasks', pass: 'Rewards / Pass' }
  };
  var METAFOR = { oyna: 'kanca ucu kıvrılan üçgen', market: 'kova', koleksiyon: 'askı / atkı', yarisma: 'iki kanca, iki yükseklik', profil: 'Çıra (damla + göz)', ayarlar: 'makara', ates: 'ateşböceği', altin: 'delikli sikke', gunluk: 'kuyu ağzından doğan güneş', haftalik: 'hilal', gorev: 'ip ilmeği (düğüm)', pass: 'fener' };

  // ---------------- D · tek ip çizgisi ----------------
  // Kural: her ikon tek kesintisiz ip çizgisidir; bir ucu kanca kıvrımıyla biter; dolgu yok; en çok bir dolu nokta (ışık ya da göz).
  // 48 ızgara; çizgi 24 px'te 1,75 px (3,5 birim), 48 px'te 2,75 px; uçlar yuvarlak; köşeler yuvarlak birleşim.
  var D = {
    oyna: { p: 'M13 17.5a4.5 4.5 0 0 1 4.5-4.5L36 24 17.5 35V21' },
    market: { p: 'M28 7.5a4 4 0 1 0-4 4V13c-9 0-12 3.5-12 8l3.5 18h17L36 21c0-4.5-3-8-12-8' },
    koleksiyon: { p: 'M20 12a4 4 0 1 1 4 4v4L41 33H7l17-13' },
    yarisma: { p: 'M12 27a4 4 0 0 0 8 0V10h11v25a4 4 0 0 1-8 0' },
    profil: { p: 'M24 7c3 6 12 9.5 12 21a12 12 0 0 1-24 0c0-11.5 9-15 12-21', nokta: [24, 28, 3.6, 'ink'] },
    ayarlar: { p: 'M15 41V21a9 9 0 1 0 18 0 9 9 0 1 0-18 0 9 9 0 0 1 18 0v14a3.5 3.5 0 0 1-7 0', nokta: [24, 21, 2.4, 'ink'] },
    ates: { p: 'M20 21.5c-4-7-11.5-5.5-10.5-1S17 25 20 23.5V25c0 3.5 1.8 6 4 6s4-2.5 4-6v-1.5c3 1.5 9.5 1 10.5-3.5s-6.5-6-10.5 1c0-4-1.8-6.5-4-6.5s-4 2.5-4 7', nokta: [24, 38, 3.6, 'isik'] },
    altin: { p: 'M38 24a14 14 0 1 0-28 0 14 14 0 1 0 28 0h-9v-5H19v10h10v-5', p24: 'M38 24a14 14 0 1 0-28 0 14 14 0 1 0 28 0h-8.5v-4.5h-11v9h11V24' },
    gunluk: { p: 'M7 33h8a9 9 0 0 1 18 0h8', nokta: [24, 14, 3, 'isik'] },
    haftalik: { p: 'M29 8.5A15.5 15.5 0 1 0 39.5 31 12 12 0 1 1 29 8.5z', nokta: [35.5, 15.5, 2.2, 'isik'] },
    gorev: { p: 'M6 37c10-2 20-6 22-12a6 6 0 1 0-8 0c2 6 12 10 22 12' },
    pass: { p: 'M21 9.5a3 3 0 0 1 6 0V12h5l-2 4v17l2 4H16l2-4V16l-2-4h8', nokta: [24, 25.5, 3.4, 'isik'] }
  };
  function dSvg(ad, boy, o) {
    var t = D[ad], k = boy <= 28 ? 3.5 : 2.75, p = boy <= 28 && t.p24 ? t.p24 : t.p;
    var h = '<path d="' + p + '" fill="none" stroke="currentColor" stroke-width="' + k + '" stroke-linecap="round" stroke-linejoin="round"/>';
    if (t.nokta) { var n = t.nokta, r = boy <= 28 ? n[2] * 1.15 : n[2]; h += '<circle cx="' + n[0] + '" cy="' + n[1] + '" r="' + r + '" fill="' + (n[3] === 'isik' ? 'var(--d-isik, #D64A12)' : 'currentColor') + '"/>'; }
    return h;
  }

  // ---------------- E · halkadan asılı nesne ----------------
  // Kural: her ikonun tepesinde oyundaki halka var; nesne o halkaya asılıdır ya da tutunur; dolu silüet, tek koyu kontur
  // (#1a0f2e, 48'de 2,5 birim, 24'te 3,5), ışık sol üstten (her dolgunun sol üstünde tek parlama), gölge yok.
  var K = '#1a0f2e', KREM = '#f6ead2', KEMIK = '#cfc3ae', KOR = '#ff7a2f', KOR2 = '#c4501a';
  function halka(boy) { var r = boy <= 28 ? 4.4 : 3.8, w = boy <= 28 ? 3.6 : 2.5; return '<circle cx="24" cy="7.5" r="' + r + '" fill="none" stroke="' + K + '" stroke-width="' + (w + 2.2) + '"/><circle cx="24" cy="7.5" r="' + r + '" fill="none" stroke="' + KEMIK + '" stroke-width="' + (w - 0.6) + '"/>'; }
  function ip(d, boy) { var w = boy <= 28 ? 3.4 : 2.4; return '<path d="' + d + '" fill="none" stroke="' + K + '" stroke-width="' + (w + 2.6) + '" stroke-linecap="round" stroke-linejoin="round"/><path d="' + d + '" fill="none" stroke="' + KREM + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function dolu(d, renk, boy, ek) { return '<path d="' + d + '" fill="' + renk + '" stroke="' + K + '" stroke-width="' + (boy <= 28 ? 3.4 : 2.5) + '" stroke-linejoin="round" stroke-linecap="round"' + (ek || '') + '/>'; }
  function parla(d, boy) { return boy <= 28 ? '' : '<path d="' + d + '" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2" stroke-linecap="round"/>'; }
  var E = {
    oyna: function (b) { return ip('M24 11v6', b) + dolu('M17 16.5q0-3 2.6-1.5l17 10.5q2.4 1.5 0 3L19.6 39q-2.6 1.5-2.6-1.5z', KOR, b) + parla('M20.5 20v6', b); },
    market: function (b) { return ip('M13 24Q15 11 24 11t11 13', b) + dolu('M11 22h26l-3 19.5q-.3 2-2.3 2H16.3q-2 0-2.3-2z', KREM, b) + (b <= 28 ? '' : '<path d="M12.6 30.5h22.8" stroke="' + K + '" stroke-width="2.2"/>') + parla('M15 26.5l.8 6', b); },
    koleksiyon: function (b) { return dolu('M22.5 10.5C15 12 13 19 14 41l7.5.8.8-27z', KREM, b) + dolu('M25.5 10.5c7 2 8.8 9 7.5 26l-7 .8-.5-23z', KREM, b) + (b <= 28 ? '' : '<path d="M14.4 35.5l7.3.6M26 32.5l6.7-.4" stroke="' + KOR + '" stroke-width="3"/>') + halka(b) + parla('M17 16q-1 4-.8 9', b); },
    yarisma: function (b) {
      var w = b <= 28 ? 4 : 3.2, c = function (d) { return '<path d="' + d + '" fill="none" stroke="' + K + '" stroke-width="' + (w + 3) + '" stroke-linecap="round"/><path d="' + d + '" fill="none" stroke="' + KEMIK + '" stroke-width="' + w + '" stroke-linecap="round"/>'; };
      return c('M24 11L15 34a5.5 5.5 0 0 0 10 3.5') + c('M24 11l9 23a5.5 5.5 0 0 1-10 3.5') + halka(b);
    },
    profil: function (b) { return ip('M24 11v6', b) + dolu('M24 15.5c2.6 4.5 7 6.5 6.4 11H17.6c-.6-4.5 3.8-6.5 6.4-11z', '#ffb03f', b) + dolu('M24 21a11 11 0 1 1 0 22 11 11 0 0 1 0-22z', KOR, b) + '<circle cx="24" cy="31" r="5" fill="#fff" stroke="' + K + '" stroke-width="' + (b <= 28 ? 2.4 : 1.8) + '"/><circle cx="25.2" cy="30" r="2.4" fill="' + K + '"/>' + parla('M16.5 28q.5-3.5 3-5', b); },
    ayarlar: function (b) { return ip('M24 11v5', b) + dolu('M17 22V16h14v6', 'none', b) + ip('M12 29v13M36 29v9', b) + dolu('M24 16.5a12.5 12.5 0 1 1 0 25 12.5 12.5 0 0 1 0-25z', KEMIK, b) + (b <= 28 ? '' : '<circle cx="24" cy="29" r="8" fill="none" stroke="' + K + '" stroke-width="2"/>') + '<circle cx="24" cy="29" r="' + (b <= 28 ? 3.6 : 3) + '" fill="' + K + '"/>' + parla('M15.5 25q1.5-4 5-5.5', b); },
    ates: function (b) {
      return '<circle cx="24" cy="35.5" r="' + (b <= 28 ? 8 : 9) + '" fill="#f2ff9e" opacity=".35"/>' + ip('M24 11v5', b) +
        dolu('M23 22c-6-6-14-4-12 1.5s8 4 12 .5z', 'rgba(220,240,255,.9)', b) + dolu('M25 22c6-6 14-4 12 1.5s-8 4-12 .5z', 'rgba(220,240,255,.9)', b) +
        dolu('M24 16.5a4.5 4.5 0 0 1 4.5 4.5v5h-9v-5a4.5 4.5 0 0 1 4.5-4.5z', '#3a2f78', b) + dolu('M19.5 26h9v4a4.5 6 0 0 1-9 0z', '#e8f27c', b);
    },
    altin: function (b) { return ip('M24 11v5', b) + dolu('M24 15.5a13.5 13.5 0 1 1 0 27 13.5 13.5 0 0 1 0-27z', '#f2b33d', b) + (b <= 28 ? '' : '<circle cx="24" cy="29" r="9.5" fill="none" stroke="#b86a0c" stroke-width="2"/>') + dolu('M20.5 25.5h7v7h-7z', '#ffe08a', b) + parla('M14.8 26q1-4.5 4.5-6.5', b); },
    gunluk: function (b) {
      var s = ''; for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4, x = 24 + Math.cos(a) * 13.5, y = 29.5 + Math.sin(a) * 13.5; s += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (b <= 28 ? 3 : 2.4) + '" fill="' + KREM + '" stroke="' + K + '" stroke-width="' + (b <= 28 ? 2.6 : 2) + '"/>'; }
      return ip('M24 11v5', b) + s + dolu('M24 20a9.5 9.5 0 1 1 0 19 9.5 9.5 0 0 1 0-19z', KREM, b) + parla('M17.8 27q1-3.5 4-4.6', b);
    },
    haftalik: function (b) { return ip('M24 11l1 4', b) + dolu('M26 14.5A14 14 0 1 0 39 32.5 11 11 0 1 1 26 14.5z', KEMIK, b) + parla('M15 25q2-5 6.5-7', b); },
    gorev: function (b) { return ip('M24 11v33', b) + dolu('M24 21.5c4.5 0 7.5 3 7.5 6.5s-3 6.5-7.5 6.5-7.5-3-7.5-6.5 3-6.5 7.5-6.5z', KREM, b) + (b <= 28 ? '' : '<path d="M19 25.5q5 2.5 10 5M19 30.5q5-2.5 10-5" stroke="' + K + '" stroke-width="2" fill="none" stroke-linecap="round"/>') + halka(b); },
    pass: function (b) { return ip('M24 11v4', b) + dolu('M18 15h12l2.5 4h-17z', KEMIK, b) + dolu('M17 19h14v18H17z', KREM, b) + dolu('M24 23.5c2.5 3 3.5 5 3.5 7a3.5 3.5 0 0 1-7 0c0-2 1-4 3.5-7z', KOR, b) + dolu('M15.5 37h17l-1.5 4.5H17z', KEMIK, b) + parla('M19.5 22v6', b); }
  };
  // E'de halka çoğu ikonda ipin ucunda: önce nesne, sonra halka (halka hep üstte görünür)
  function eSvg(ad, boy) { var g = E[ad](boy); if (ad !== 'koleksiyon' && ad !== 'yarisma' && ad !== 'gorev') g = halka(boy) + g; return g; }

  // ---------------- F · alev damlası, içine oyulmuş nesne ----------------
  // Kural: her ikonun dış silüeti Çıra'nın alev damlasıdır (yuvarlak gövde + yukarı sivri uç); nesne damlanın içine boşluk
  // olarak oyulur; ışık damlanın içinden gelir (etkin: sıcak ışık, edilgen: soğuk sis); kenar 1 birim ince ışık.
  var DAMLA = 'M24 3.5c3.4 7.6 15 12.4 15 25.5a15 15 0 0 1-30 0C9 15.9 20.6 11.1 24 3.5z';
  var F = {
    oyna: { g: '<path d="M20.5 22.5l10 6.5-10 6.5z" fill="#000" stroke="#000" stroke-width="1.6" stroke-linejoin="round"/>' },
    market: { g: '<path d="M18 25h12l-1.6 10.5h-8.8z" fill="#000" stroke="#000" stroke-width="1.4" stroke-linejoin="round"/><path d="M19 25q5-8 10 0" fill="none" stroke="#000" stroke-width="2.4" stroke-linecap="round"/>' },
    koleksiyon: { g: '<path d="M22 23.5a2 2 0 1 1 2 2v2l8 6.5H16l8-6.5" fill="none" stroke="#000" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' },
    yarisma: { g: '<path d="M17.5 28a2.6 2.6 0 0 1 5.2 0V37M25.3 23.5a2.6 2.6 0 0 1 5.2 0V37" fill="none" stroke="#000" stroke-width="2.6" stroke-linecap="round"/>' },
    profil: { g: '<circle cx="24" cy="29.5" r="5.6" fill="none" stroke="#000" stroke-width="2.6"/><circle cx="25" cy="28.8" r="2.3" fill="#000"/>' },
    ayarlar: { g: '<path d="M24 22.3V19" stroke="#000" stroke-width="2.6" stroke-linecap="round"/><circle cx="24" cy="27.5" r="5.2" fill="none" stroke="#000" stroke-width="2.6"/><circle cx="24" cy="27.5" r="1.5" fill="#000"/><path d="M18.8 27.5V37M29.2 27.5V34" fill="none" stroke="#000" stroke-width="2.6" stroke-linecap="round"/>' },
    ates: { g: '<ellipse cx="19.3" cy="26.5" rx="4.2" ry="2.3" transform="rotate(-18 19.3 26.5)" fill="#000"/><ellipse cx="28.7" cy="26.5" rx="4.2" ry="2.3" transform="rotate(18 28.7 26.5)" fill="#000"/><ellipse cx="24" cy="29.5" rx="2.2" ry="3.8" fill="#000"/><circle cx="24" cy="36" r="2" fill="#000"/>' },
    altin: { g: '<circle cx="24" cy="29.5" r="6.6" fill="none" stroke="#000" stroke-width="2.6"/><rect x="22" y="27.5" width="4" height="4" fill="#000"/>' },
    gunluk: { g: '<path d="M16.5 33.5h15M18.8 33.5a5.2 5.2 0 0 1 10.4 0" fill="none" stroke="#000" stroke-width="2.6" stroke-linecap="round"/><circle cx="24" cy="23.5" r="1.8" fill="#000"/>' },
    haftalik: { g: '<path d="M26 21.5a8 8 0 1 0 6 10.5 6.5 6.5 0 1 1-6-10.5z" fill="#000"/>' },
    gorev: { g: '<path d="M17 37l9-10.5a4 4 0 1 0-4 0L31 37" fill="none" stroke="#000" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>' },
    pass: { g: '<path d="M20.5 24.5h7v10h-7z" fill="none" stroke="#000" stroke-width="2.4" stroke-linejoin="round"/><path d="M19.5 24.5h9M24 24.5v-3" stroke="#000" stroke-width="2.4" stroke-linecap="round"/><circle cx="24" cy="30" r="1.9" fill="#000"/>' }
  };
  var fSay = 0;
  function fSvg(ad, boy, durum) {
    var t = F[ad], id = 'fm' + (++fSay), g = boy <= 28 && t.g24 ? t.g24 : t.g;
    if (boy <= 28) g = g.replace(/stroke-width="([\d.]+)"/g, function (m, w) { return 'stroke-width="' + Math.max(3, +w + 0.6).toFixed(1) + '"'; });
    var etkin = durum !== 'edilgen';
    var dolgu = etkin ? 'url(#' + id + 'g)' : 'rgba(170,190,215,.42)';
    return '<defs><linearGradient id="' + id + 'g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1cf"/><stop offset=".55" stop-color="#ffc46b"/><stop offset="1" stop-color="#f08a2a"/></linearGradient>' +
      '<mask id="' + id + '" maskUnits="userSpaceOnUse" x="0" y="0" width="48" height="48"><path d="' + DAMLA + '" fill="#fff"/>' + g + '</mask></defs>' +
      '<path d="' + DAMLA + '" fill="' + dolgu + '" mask="url(#' + id + ')"/>' +
      '<path d="' + DAMLA + '" fill="none" stroke="' + (etkin ? 'rgba(255,241,207,.9)' : 'rgba(220,230,245,.55)') + '" stroke-width="' + (boy <= 28 ? 1.6 : 1) + '"/>';
  }

  function svg(yon, ad, boy, durum, cls) {
    boy = boy || 24;
    var ic = yon === 'd' ? dSvg(ad, boy) : yon === 'e' ? eSvg(ad, boy) : fSvg(ad, boy, durum);
    return '<svg class="ik ik-' + yon + (cls ? ' ' + cls : '') + (durum ? ' ' + durum : '') + '" viewBox="0 0 48 48" width="' + boy + '" height="' + boy + '" aria-hidden="true" focusable="false">' + ic + '</svg>';
  }
  root.Ikon2 = { ADLAR: ADLAR, ETIKET: ETIKET, METAFOR: METAFOR, svg: svg, DAMLA: DAMLA };
})(window);
