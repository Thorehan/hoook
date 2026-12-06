// Hoook · arayüz ikonları (v0.90, İstişare 5 Aşama 3). Yazı simgelerinin (★ ☆ ✓ ▶ ⏱ 🔒) yerine çıkartma dilinde
// küçük SVG'ler: düz renk dolgu, koyu (#15112a) kalın çizgi. Dışarıdan görsel yok; hepsi burada elle çizildi.
//   KuyuIkon.svg('yildiz')            → <svg class="ik ik-yildiz">…</svg>
//   KuyuIkon.svg('yildiz', 'bos')     → ek sınıf (CSS renk değiştirir)
//   KuyuIkon.yildizlar(2, 'sinif')    → üç yıldız, ilk ikisi dolu
(function () {
  var C = '#15112a';
  var P = {
    yildiz: '<path class="d" d="M12 2.8l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.6l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z" fill="#ffe066" stroke="' + C + '" stroke-width="2.4" stroke-linejoin="round"/>',
    tik: '<path d="M5 12.5l4.4 4.3L19 7.2" fill="none" stroke="' + C + '" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path class="d" d="M5 12.5l4.4 4.3L19 7.2" fill="none" stroke="#5fd38d" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
    oynat: '<path class="d" d="M8 4.8v14.4c0 .9 1 1.4 1.7.9l10-7.2c.6-.4.6-1.4 0-1.8l-10-7.2C9 3.4 8 3.9 8 4.8z" fill="#fff" stroke="' + C + '" stroke-width="2.4" stroke-linejoin="round"/>',
    video: '<rect class="d" x="2.6" y="5" width="18.8" height="14" rx="3.4" fill="#5ec8ff" stroke="' + C + '" stroke-width="2.4"/><path d="M10 9.2v5.6l4.8-2.8z" fill="#fff" stroke="' + C + '" stroke-width="1.8" stroke-linejoin="round"/>',
    saat: '<circle class="d" cx="12" cy="13" r="8.2" fill="#fff4dc" stroke="' + C + '" stroke-width="2.4"/><path d="M12 8.6V13l3 2" fill="none" stroke="' + C + '" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M9.5 2.6h5" stroke="' + C + '" stroke-width="2.6" stroke-linecap="round"/>',
    kilit: '<path d="M7.6 10.5V8a4.4 4.4 0 0 1 8.8 0v2.5" fill="none" stroke="' + C + '" stroke-width="2.6"/><rect class="d" x="4.6" y="10.2" width="14.8" height="10.6" rx="2.6" fill="#ffd23f" stroke="' + C + '" stroke-width="2.4"/><circle cx="12" cy="15.4" r="1.7" fill="' + C + '"/>',
    disli: '<path class="d" d="M19.38 10.19L22.46 10.31L22.46 13.69L19.38 13.81A7.6 7.6 0 0 1 18.50 15.94L20.59 18.21L18.21 20.59L15.94 18.50A7.6 7.6 0 0 1 13.81 19.38L13.69 22.46L10.31 22.46L10.19 19.38A7.6 7.6 0 0 1 8.06 18.50L5.79 20.59L3.41 18.21L5.50 15.94A7.6 7.6 0 0 1 4.62 13.81L1.54 13.69L1.54 10.31L4.62 10.19A7.6 7.6 0 0 1 5.50 8.06L3.41 5.79L5.79 3.41L8.06 5.50A7.6 7.6 0 0 1 10.19 4.62L10.31 1.54L13.69 1.54L13.81 4.62A7.6 7.6 0 0 1 15.94 5.50L18.21 3.41L20.59 5.79L18.50 8.06A7.6 7.6 0 0 1 19.38 10.19Z" fill="#fff4dc" stroke="' + C + '" stroke-width="2.2" stroke-linejoin="round"/><circle cx="12" cy="12" r="3" fill="#9b6bff" stroke="' + C + '" stroke-width="2"/>',
    geri: '<path d="M14.5 5.5L8 12l6.5 6.5" fill="none" stroke="' + C + '" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>',
    duraklat: '<rect class="d" x="5.5" y="4.5" width="4.6" height="15" rx="1.6" fill="#fff" stroke="' + C + '" stroke-width="2.2"/><rect class="d" x="13.9" y="4.5" width="4.6" height="15" rx="1.6" fill="#fff" stroke="' + C + '" stroke-width="2.2"/>',
    ev: '<path class="d" d="M3.5 11.2L12 4l8.5 7.2V20a1 1 0 0 1-1 1h-4.6v-5.6H9.1V21H4.5a1 1 0 0 1-1-1z" fill="#fff4dc" stroke="' + C + '" stroke-width="2.3" stroke-linejoin="round"/>',
    bastan: '<path d="M18.5 12a6.5 6.5 0 1 1-2-4.7" fill="none" stroke="' + C + '" stroke-width="3" stroke-linecap="round"/><path d="M19.2 3.6v4.8h-4.8" fill="none" stroke="' + C + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
    atla: '<path class="d" d="M5 5.5v13l8.5-6.5z" fill="#fff" stroke="' + C + '" stroke-width="2.2" stroke-linejoin="round"/><path d="M17.5 5.5v13" stroke="' + C + '" stroke-width="3" stroke-linecap="round"/>',
    hediye: '<rect class="d" x="3.5" y="9" width="17" height="11.5" rx="2" fill="#ff7a2f" stroke="' + C + '" stroke-width="2.3"/><rect x="2.6" y="6.4" width="18.8" height="4.4" rx="1.6" fill="#ffe066" stroke="' + C + '" stroke-width="2.3"/><path d="M12 6.6v13.8" stroke="' + C + '" stroke-width="2.3"/><path d="M12 6.4c-1.6-3.6-5.6-3.4-5 0M12 6.4c1.6-3.6 5.6-3.4 5 0" fill="none" stroke="' + C + '" stroke-width="2.1" stroke-linecap="round"/>'
  };
  // v0.94 (İstişare 7 Faz 1): üç madalyanın kendine özgü ikonları; üst panelde, sonuç kartında ve bölüm sayfasında aynı
  // ateşböceği: kanatlı küçük böcek, kuyruğu yanar · atış (Kusursuz): kanca · akış: art arda tutulan iki halka ve hız çizgileri
  P.atesbocegi = '<circle cx="14.6" cy="14.6" r="7.4" fill="#ffe066" opacity=".3"/><path d="M5.6 6.2L3.4 3.6M7.6 5L6.8 1.9" stroke="' + C + '" stroke-width="1.6" stroke-linecap="round"/>' +
    '<ellipse cx="5.8" cy="11.6" rx="4" ry="2.3" transform="rotate(-25 5.8 11.6)" fill="#d9f0ff" stroke="' + C + '" stroke-width="1.6"/><ellipse cx="11.6" cy="5.8" rx="2.3" ry="4" transform="rotate(-65 11.6 5.8)" fill="#d9f0ff" stroke="' + C + '" stroke-width="1.6"/>' +
    '<ellipse cx="9.2" cy="9.2" rx="3" ry="4.4" transform="rotate(-45 9.2 9.2)" fill="#4b3f6e" stroke="' + C + '" stroke-width="1.8"/><circle class="d" cx="14.4" cy="14.4" r="4.2" fill="#ffe066" stroke="' + C + '" stroke-width="2"/>';
  P.kanca = '<circle cx="15.5" cy="3.6" r="2.2" fill="none" stroke="' + C + '" stroke-width="2"/><path d="M15.5 5.8v8.7a5 5 0 1 1-10 0l-1.6 2.4" fill="none" stroke="' + C + '" stroke-width="5.4" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path class="d" d="M15.5 5.8v8.7a5 5 0 1 1-10 0l-1.6 2.4" fill="none" stroke="#e4e9ec" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>';
  P.akis = '<path d="M1.6 7.2h4M1 11h3M1.6 14.8h2.4" stroke="#ff7a2f" stroke-width="2" stroke-linecap="round"/><circle cx="10.4" cy="13" r="5.2" fill="none" stroke="' + C + '" stroke-width="4.8"/><circle cx="16.6" cy="9.4" r="5.2" fill="none" stroke="' + C + '" stroke-width="4.8"/>' +
    '<circle class="d" cx="10.4" cy="13" r="5.2" fill="none" stroke="#ff7a2f" stroke-width="2.4"/><circle class="d" cx="16.6" cy="9.4" r="5.2" fill="none" stroke="#ffa24f" stroke-width="2.4"/>';
  // Günlük ve Haftalık rozetleri: yükseklik (ok ve çentikler), çarpan (çift ok)
  P.metre = '<path d="M12 21V4M6.5 9.5L12 4l5.5 5.5" fill="none" stroke="' + C + '" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path class="d" d="M12 21V4M6.5 9.5L12 4l5.5 5.5" fill="none" stroke="#7fe58e" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>';
  P.hiz = '<path d="M5 12.5L12 6l7 6.5M5 19l7-6.5 7 6.5" fill="none" stroke="' + C + '" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path class="d" d="M5 12.5L12 6l7 6.5M5 19l7-6.5 7 6.5" fill="none" stroke="#5ec8ff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>';
  // v0.97: yeni ürün rozetinin içindeki kıvılcım (dört köşeli parıltı)
  P.yeni = '<path d="M12 2.5c.7 4.6 2.6 6.6 7.4 7.4-4.8.8-6.7 2.8-7.4 7.4-.7-4.6-2.6-6.6-7.4-7.4 4.8-.8 6.7-2.8 7.4-7.4z" fill="#fff" stroke="' + C + '" stroke-width="1.6" stroke-linejoin="round"/><circle cx="18.6" cy="18.4" r="2.2" fill="#fff" stroke="' + C + '" stroke-width="1.4"/>';
  // v0.99.35 (İstişare 11): altın sikkesi; Kapışma rozetleri: su (Sudan Kaç'ta suya mesafe), alev (rakip yanıyor / söndü)
  P.sikke = '<circle cx="12" cy="12.6" r="8.6" fill="' + C + '"/><circle class="d" cx="12" cy="11.6" r="8.2" fill="#e8961c" stroke="' + C + '" stroke-width="2.2"/><circle cx="12" cy="11.6" r="5.2" fill="#ffd24a"/><path d="M10.4 8.6v6M13.6 8.6v6" stroke="#e8961c" stroke-width="1.6" stroke-linecap="round"/><rect x="8.2" y="7.4" width="2" height="2" fill="#fff6c8"/>';
  P.su = '<path d="M12 3.5v8M8.5 8.5L12 12l3.5-3.5" fill="none" stroke="' + C + '" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/><path class="d" d="M12 3.5v8M8.5 8.5L12 12l3.5-3.5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="M2.5 17c2.4-2.2 4.4-2.2 6.3 0s4.4 2.2 6.3 0 4.4-2.2 6.4 0V21.5h-19z" fill="#5fc3c9" stroke="' + C + '" stroke-width="2.2" stroke-linejoin="round"/>';
  P.nisan = '<circle class="d" cx="12" cy="12" r="8" fill="#fff4dc" stroke="' + C + '" stroke-width="2.4"/><circle cx="12" cy="12" r="3.4" fill="#ff7a2f" stroke="' + C + '" stroke-width="2"/><path d="M12 1.8v4.4M12 17.8v4.4M1.8 12h4.4M17.8 12h4.4" stroke="' + C + '" stroke-width="2.4" stroke-linecap="round"/>'; // v0.99.37: "hiç boş atma" görevi
  P.alev = '<path class="d" d="M12 2.8c1 3.4 5.6 5.6 5.6 10.6a5.6 5.6 0 0 1-11.2 0c0-2.6 1.4-4 2.4-5.2.3 1.6 1 2.6 2 3 0-3.2.2-5.6 1.2-8.4z" fill="#ff7a2f" stroke="' + C + '" stroke-width="2.2" stroke-linejoin="round"/><path d="M12 13.6c1 .9 2.2 1.8 2.2 3.4a2.2 2.2 0 0 1-4.4 0c0-1.4 1.2-2.4 2.2-3.4z" fill="#ffe066"/>';
  // v0.99.44 (İstişare 11, Törehan 06/12): öğretici bölüm işaretinin simgeleri (haritada sıradaki öğretici halkanın yanında).
  // Her biri bölümün öğrettiği yeni şeyi gösterir; halka renkleri oyundakiyle aynı. Bölüm eşlemesi screens.js → OGR.
  function hlk(x, y, r, renk) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="none" stroke="' + C + '" stroke-width="4.8"/><circle class="d" cx="' + x + '" cy="' + y + '" r="' + r + '" fill="none" stroke="' + renk + '" stroke-width="2.4"/>'; }
  function cz(d, renk, k) { k = k || 2.4; return '<path d="' + d + '" fill="none" stroke="' + C + '" stroke-width="' + (k + 2.4) + '" stroke-linecap="round" stroke-linejoin="round"/><path d="' + d + '" fill="none" stroke="' + renk + '" stroke-width="' + k + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  var DALGA = '<path d="M2.5 16.5c2.4-2.2 4.4-2.2 6.3 0s4.4 2.2 6.3 0 4.4-2.2 6.4 0V21.5h-19z" fill="#5fc3c9" stroke="' + C + '" stroke-width="2.2" stroke-linejoin="round"/>';
  var CIVI = '<circle cx="12" cy="2.6" r="1.7" fill="' + C + '"/>';
  P['og-halka'] = CIVI + '<path d="M12 3v4.6" stroke="' + C + '" stroke-width="2.2" stroke-linecap="round"/>' + hlk(12, 14, 6.4, '#fff4dc');
  P['og-savrul'] = CIVI + hlk(12, 7.4, 3.6, '#fff4dc') + '<path d="M10.2 10.6L6.6 16" stroke="' + C + '" stroke-width="2" stroke-linecap="round"/><circle cx="5.8" cy="17.6" r="2.8" fill="#ffb347" stroke="' + C + '" stroke-width="2"/>' +
    cz('M10.6 21.2c3.4.4 6.4-1.2 8.4-4.6M19 16.6l.2 3.2M19 16.6l-3 1', '#ff7a2f', 2);
  P['og-panel'] = '<rect x="2.6" y="4.6" width="11" height="15" rx="1.6" fill="#c98a4b" stroke="' + C + '" stroke-width="2.2"/><path d="M5.4 8.6h5.4M5.4 12.2h3.6M5.4 15.8h5" stroke="#8a5a2b" stroke-width="1.5" stroke-linecap="round"/>' +
    '<rect x="12.4" y="9" width="9" height="12.2" rx="1.4" fill="#a7adb6" stroke="' + C + '" stroke-width="2.2"/><path d="M15 12.2l2.2 1.8-1.2 2.6" fill="none" stroke="#5d6470" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>';
  P['og-hiz'] = hlk(12, 12, 8, '#6fd3ff') + '<path d="M8.5 12.5L12 9l3.5 3.5M8.5 16L12 12.5l3.5 3.5" fill="none" stroke="' + C + '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>';
  P['og-tam'] = hlk(9.6, 14.4, 5.8, '#fff4dc') + '<path d="M15.8 9.4l1.4-1.4M17.4 13.4h2M15 18.4l1.3 1.3" stroke="' + C + '" stroke-width="2" stroke-linecap="round"/>' +
    '<path d="M18 1.8c.4 2.6 1.4 3.6 4 4-2.6.4-3.6 1.4-4 4-.4-2.6-1.4-3.6-4-4 2.6-.4 3.6-1.4 4-4z" fill="#ffe066" stroke="' + C + '" stroke-width="1.6" stroke-linejoin="round"/>';
  P['og-kutu'] = '<rect x="4" y="11" width="16" height="10" rx="1.6" fill="#c98a4b" stroke="' + C + '" stroke-width="2.2"/><path d="M12 11v10" stroke="#8a5a2b" stroke-width="1.8"/>' +
    '<rect x="3" y="5.4" width="17" height="4.2" rx="1.4" transform="rotate(-14 11.5 7.5)" fill="#e0a868" stroke="' + C + '" stroke-width="2.2"/><circle cx="17.6" cy="3" r="1.6" fill="#ffe066" stroke="' + C + '" stroke-width="1.2"/>';
  P['og-su'] = cz('M12 12.2V3.6M8.6 7L12 3.6 15.4 7', '#fff', 2.2) + DALGA;
  P['og-kor'] = '<circle cx="12" cy="12" r="10.4" fill="#ff7a2f" opacity=".22"/>' + hlk(12, 12, 7.2, '#ff7a2f') +
    '<circle cx="18.6" cy="4.4" r="1.4" fill="#ffd36a" stroke="' + C + '" stroke-width="1.1"/><circle cx="4.6" cy="5.6" r="1.1" fill="#ffd36a" stroke="' + C + '" stroke-width="1"/><circle cx="12" cy="12" r="2" fill="#ffd36a"/>';
  P['og-yay'] = cz('M8 18l8-2.4-8-2.4 8-2.4-8-2.4 8-2.4', '#7fe58e', 2) + cz('M6.6 4.8h10.8', '#7fe58e', 2.6) + cz('M6 20.6h12', '#a7adb6', 2.6);
  P['og-ruzgar'] = cz('M7 12V6M12 11V3.6M17 12V6M10 5.6L12 3.6l2 2', '#bfe6ee', 2) + '<rect x="2.5" y="14.6" width="19" height="5" rx="2.5" fill="#e8f27c" stroke="' + C + '" stroke-width="2.2"/>';
  P['og-sarkac'] = '<path d="M8 2.6L14.6 14" stroke="' + C + '" stroke-width="2.4" stroke-linecap="round"/><circle cx="8" cy="2.8" r="1.8" fill="' + C + '"/>' + hlk(16, 16.8, 4.6, '#ff7a2f') +
    '<path d="M3.6 13.4c.6 2.6 2 4.4 4.2 5.6" fill="none" stroke="' + C + '" stroke-width="1.6" stroke-linecap="round" stroke-dasharray="1.6 2.4"/>';
  P['og-alev'] = P.alev;
  P['og-gecit'] = hlk(8, 15, 5.2, '#9b6bff') + hlk(16, 8, 5.2, '#9b6bff');
  P['og-firlat'] = hlk(7.4, 16.4, 4.8, '#ffbe5a') + cz('M9.6 10.6C11.4 6.4 14.8 4 19.6 3.8M16.4 1.8l3.2 2-2.4 3', '#fff4dc', 2.2) + '<path d="M3 9.6l2.4-1M5.2 5.8l1.4 1.6" stroke="' + C + '" stroke-width="1.8" stroke-linecap="round"/>';
  P['og-izleyen'] = '<path d="M2.6 8.6C5.2 4.6 8.4 3 12 3s6.8 1.6 9.4 5.6C18.8 12.6 15.6 14.2 12 14.2S5.2 12.6 2.6 8.6z" fill="#fff" stroke="' + C + '" stroke-width="2.2" stroke-linejoin="round"/>' +
    '<circle cx="12" cy="8.6" r="3" fill="' + C + '"/><circle cx="13" cy="7.6" r="1" fill="#fff"/>' + DALGA;
  P['og-zincir'] = cz('M4.8 17.4L12 11.8 19.2 6.2', '#ffd36a', 1.6) + ['4.8,17.4', '12,11.8', '19.2,6.2'].map(function (p) { p = p.split(','); return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3.2" fill="#ffd36a" stroke="' + C + '" stroke-width="2"/>'; }).join('');
  P['og-cark'] = '<circle cx="12" cy="12" r="8.4" fill="#8fd3c7" fill-opacity=".3"/>' + hlk(12, 12, 8.4, '#8fd3c7') + '<path d="M12 4.6v14.8M4.6 12h14.8M6.8 6.8l10.4 10.4M17.2 6.8L6.8 17.2" stroke="' + C + '" stroke-width="1.7"/>' +
    '<circle cx="12" cy="12" r="2.6" fill="#8fd3c7" stroke="' + C + '" stroke-width="1.8"/>';
  P['og-kalkan'] = '<path class="d" d="M12 2.6l7.6 2.8-.6 7.4c-.6 4.2-3.2 6.6-7 8.6-3.8-2-6.4-4.4-7-8.6l-.6-7.4z" fill="#7fd6ff" stroke="' + C + '" stroke-width="2.2" stroke-linejoin="round"/>' +
    '<path d="M8.2 7.4l3.8-1.4" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".85"/>';
  P['og-fener'] = '<circle cx="12" cy="12.6" r="10.4" fill="#ffd36a" opacity=".3"/><path d="M9.4 5.2a2.6 2.6 0 0 1 5.2 0" fill="none" stroke="' + C + '" stroke-width="1.8"/>' +
    '<rect x="7.4" y="7" width="9.2" height="11" rx="2" fill="#ffd36a" stroke="' + C + '" stroke-width="2.2"/><rect x="6" y="5" width="12" height="3" rx="1.2" fill="#4b3f6e" stroke="' + C + '" stroke-width="1.8"/><rect x="6" y="17.4" width="12" height="3" rx="1.2" fill="#4b3f6e" stroke="' + C + '" stroke-width="1.8"/>';
  P['og-kanat'] = '<path d="M11 16C6 16.2 2.6 13.4 2.4 7c2.6 2.2 5.2 3 8.6 3z" fill="#e6f7ff" stroke="' + C + '" stroke-width="2" stroke-linejoin="round"/><path d="M13 16c5 .2 8.4-2.6 8.6-9-2.6 2.2-5.2 3-8.6 3z" fill="#e6f7ff" stroke="' + C + '" stroke-width="2" stroke-linejoin="round"/>' +
    '<path d="M4.6 10.4c1.6 1.4 3.6 2.2 6 2.4M19.4 10.4c-1.6 1.4-3.6 2.2-6 2.4" fill="none" stroke="#8fb8c8" stroke-width="1.4" stroke-linecap="round"/><circle cx="12" cy="14.6" r="2.4" fill="#ffb347" stroke="' + C + '" stroke-width="1.8"/>';
  P['og-akinti'] = '<rect x="6" y="2.6" width="12" height="18.8" rx="3" fill="#96d2ff" fill-opacity=".6" stroke="' + C + '" stroke-width="2.2"/>' + cz('M9 10.6L12 7.6l3 3M9 16.6L12 13.6l3 3', '#fff', 2);
  function svg(ad, cls) {
    return '<svg class="ik ik-' + ad + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (P[ad] || '') + '</svg>';
  }
  function yildizlar(n, cls) {
    var h = '';
    for (var i = 0; i < 3; i++) h += svg('yildiz', i < n ? 'dolu' : 'bos');
    return '<span class="ik-yildizlar' + (cls ? ' ' + cls : '') + '" aria-hidden="true">' + h + '</span>';
  }
  // Rank rozeti (v0.99.37, İstişare 11 Görev 3 §4.1): asılı köşeli kalkan, kademeye göre renk ve amblem; altın paradan
  // (yuvarlak sikke) şekliyle ayrılır. k: 0 Bronze … 6 Challenger. Tek şablon: gölge, kalkan, üst parlaklık, amblem.
  var RZ = [
    { id: 'bronze', a: '#c8743a', b: '#efa772' }, { id: 'silver', a: '#9fb3c8', b: '#e2ebf4' }, { id: 'gold', a: '#f2b928', b: '#ffe58a' },
    { id: 'platinum', a: '#35c2b3', b: '#a8f2e8' }, { id: 'diamond', a: '#4c86ff', b: '#b3d0ff' }, { id: 'master', a: '#9558ee', b: '#d6bcff' },
    { id: 'challenger', a: '#e0473c', b: '#ffb3a8' }];
  var KALKAN = 'M4 6L16 2.6L28 6V17.5C28 25.5 22.4 31.4 16 34.4C9.6 31.4 4 25.5 4 17.5Z';
  function serit(y) { return '<path d="M10 ' + y + 'l6 4.2 6-4.2" fill="none" stroke="' + C + '" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 ' + y + 'l6 4.2 6-4.2" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function yildizY(cx, cy, r, renk) {
    var d = '';
    for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; d += (i ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(2) + ' ' + (cy + rr * Math.sin(a)).toFixed(2); }
    return '<path d="' + d + 'Z" fill="' + renk + '" stroke="' + C + '" stroke-width="1.8" stroke-linejoin="round"/>';
  }
  var MUCEVHER = '<path d="M16 10.4l6 6.2-6 9-6-9z" fill="#fff" stroke="' + C + '" stroke-width="1.9" stroke-linejoin="round"/><path d="M10 16.6h12M16 10.4l-2.4 6.2L16 25.6l2.4-9z" fill="none" stroke="' + C + '" stroke-width="1.1" stroke-linejoin="round" opacity=".55"/>';
  var DEFNE = '<path d="M8.6 14.5c-1.6 3.4-.6 7.4 3 9.6M23.4 14.5c1.6 3.4.6 7.4-3 9.6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M8.2 18.2l-1.8-.8M8.9 21.4l-1.6.4M23.8 18.2l1.8-.8M23.1 21.4l1.6.4" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>';
  var TAC = '<path d="M9.4 3.4L8.4-3.2l4.2 3 3.4-4.6 3.4 4.6 4.2-3-1 6.6z" fill="#ffd24a" stroke="' + C + '" stroke-width="1.9" stroke-linejoin="round"/>';
  function rozet(k, cls) {
    var z = RZ[Math.max(0, Math.min(RZ.length - 1, k | 0))], amb;
    if (k <= 0) amb = serit(15.5);
    else if (k === 1) amb = serit(12.6) + serit(18.6);
    else if (k === 2) amb = serit(10.4) + serit(15.6) + serit(20.8);
    else if (k === 3) amb = yildizY(16, 18, 6.6, '#fff');
    else if (k === 4) amb = MUCEVHER;
    else if (k === 5) amb = DEFNE + MUCEVHER;
    else amb = yildizY(16, 18, 6.6, '#ffd24a');
    return '<svg class="rk-rozet rz-' + z.id + (cls ? ' ' + cls : '') + '" viewBox="0 -5 32 41" aria-hidden="true">' +
      '<path d="' + KALKAN + '" transform="translate(0 2.2)" fill="' + C + '"/>' +
      (k >= 6 ? TAC : '') +
      '<path d="' + KALKAN + '" fill="' + z.a + '" stroke="' + C + '" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="M7 7.6L16 5.1l9 2.5V12H7z" fill="' + z.b + '" opacity=".6"/>' + amb + '</svg>';
  }
  window.KuyuIkon = { svg: svg, yildizlar: yildizlar, rozet: rozet };
  // Sayfadaki data-ik="ad" öğelerine ikon başa eklenir (düğme yazısı korunur)
  if (typeof document !== 'undefined') document.querySelectorAll('[data-ik]').forEach(function (el) { el.insertAdjacentHTML('afterbegin', svg(el.getAttribute('data-ik'))); });
})();
