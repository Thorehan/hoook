// Hoook · arayüz ikonları (v0.90, İstişare 5 Aşama 3; v0.99.73 görsel dil Aşama 1: E ailesi, aşağıda). Yazı simgelerinin (★ ☆ ✓ ▶ ⏱ 🔒) yerine çıkartma dilinde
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
  // ---------- v0.99.73 · görsel dil Aşama 1: E ailesi (docs/gorsel-dil/sistem.md §7) ----------
  // Kural: her ikon bir halkaya asılı, koyu konturlu (#1a0f2e), dolu bir nesne; ışık sol üstten (tek parlama), gölge yok.
  // Metaforlar kuyu dünyasından. Çizim 48'lik ızgarada; üç boy kademesi:
  //   48: tam (asma halkası, kısa ip, iç ayrıntı, parlama) · 32: halka küçülür, ayrıntı kalır ·
  //   24: asma halkası ve ipi kalkar, nesne kutuyu doldurur (VB24: sınır kutusu + 2,6 birim pay), ayrıntı ve parlama yok, kontur kalınlaşır.
  //   Halka nesnenin parçasıysa (koleksiyon, yarışma, görev) her boyda kalır. 24'e özel yol: koleksiyon, görev, pass.
  // İkincil D çizgisi (tek kalınlıkta ip, dolgu yok): yalnız edilgen sekme ve HUD için (Aşama 2 ve 4); { tur: 'd' }.
  //   KuyuIkon.e('ates', 24)            → <svg class="ik ik-e ik-ates" …>
  //   KuyuIkon.e('gorev', 48, { cls: 'x' }) · KuyuIkon.e('oyna', 24, { tur: 'd' })
  // ?eski=1 (js/gorunum.js) eski ikonları gösterir; ESLE'deki eski adlar o zaman eski çizimle çıkar.
  var K = '#1a0f2e', KREM = '#f6ead2', KEMIK = '#cfc3ae', KOR = '#ff7a2f';
  function kad(b) { return b <= 28 ? 24 : b < 40 ? 32 : 48; }
  function halka(b, parca) {
    var k = kad(b);
    if (k === 24 && !parca) return '';
    var r = k === 24 ? 5 : k === 32 ? 4.2 : 3.8, w = k === 24 ? 3.8 : k === 32 ? 3 : 2.5;
    return '<circle cx="24" cy="7.5" r="' + r + '" fill="none" stroke="' + K + '" stroke-width="' + (w + 2.2) + '"/><circle cx="24" cy="7.5" r="' + r + '" fill="none" stroke="' + KEMIK + '" stroke-width="' + (w - 0.6) + '"/>';
  }
  function cizgi(d, b) { var k = kad(b), w = k === 24 ? 3.6 : k === 32 ? 3 : 2.4; return '<path d="' + d + '" fill="none" stroke="' + K + '" stroke-width="' + (w + 2.6) + '" stroke-linecap="round" stroke-linejoin="round"/><path d="' + d + '" fill="none" stroke="' + KREM + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function asma(d, b) { return kad(b) === 24 ? '' : cizgi(d, b); }
  function dolu(d, renk, b, ek) { var k = kad(b); return '<path d="' + d + '" fill="' + renk + '" stroke="' + K + '" stroke-width="' + (k === 24 ? 3.6 : k === 32 ? 2.9 : 2.5) + '" stroke-linejoin="round" stroke-linecap="round"' + (ek || '') + '/>'; }
  function parla(d, b) { return kad(b) === 24 ? '' : '<path d="' + d + '" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2" stroke-linecap="round"/>'; }
  function ayrinti(s, b) { return kad(b) === 24 ? '' : s; }
  function ciftCizgi(d, b, renk) { var k = kad(b), w = k === 24 ? 4.4 : k === 32 ? 3.6 : 3.2; return '<path d="' + d + '" fill="none" stroke="' + K + '" stroke-width="' + (w + 3) + '" stroke-linecap="round"/><path d="' + d + '" fill="none" stroke="' + (renk || KEMIK) + '" stroke-width="' + w + '" stroke-linecap="round"/>'; }
  var E = {
    // 12 çekirdek (Görev 16, tur3/ikon3.js'ten)
    oyna: function (b) { return halka(b) + asma('M24 11v6', b) + dolu('M17 16.5q0-3 2.6-1.5l17 10.5q2.4 1.5 0 3L19.6 39q-2.6 1.5-2.6-1.5z', KOR, b) + parla('M20.5 20v6', b); },
    market: function (b) { return halka(b) + asma('M24 11v2', b) + cizgi('M13 24Q15 11 24 11t11 13', b) + dolu('M11 22h26l-3 19.5q-.3 2-2.3 2H16.3q-2 0-2.3-2z', KREM, b) + ayrinti('<path d="M12.6 30.5h22.8" stroke="' + K + '" stroke-width="2.2"/>', b) + parla('M15 26.5l.8 6', b); },
    koleksiyon: function (b) {
      if (kad(b) === 24) return dolu('M22 11C13 13 11 21 11.5 40h9.5l1.5-26z', KREM, b) + dolu('M26 11c8 2 10.5 9 10 25h-9l-1-22z', KREM, b) + '<path d="M12 33.5h9.2M27.2 30h9" stroke="' + KOR + '" stroke-width="4"/>' + halka(b, true);
      return dolu('M22.5 10.5C15 12 13 19 14 41l7.5.8.8-27z', KREM, b) + dolu('M25.5 10.5c7 2 8.8 9 7.5 26l-7 .8-.5-23z', KREM, b) + ayrinti('<path d="M14.4 35.5l7.3.6M26 32.5l6.7-.4" stroke="' + KOR + '" stroke-width="3"/>', b) + halka(b, true) + parla('M17 16q-1 4-.8 9', b);
    },
    yarisma: function (b) { return ciftCizgi('M24 11L15 34a5.5 5.5 0 0 0 10 3.5', b) + ciftCizgi('M24 11l9 23a5.5 5.5 0 0 1-10 3.5', b) + halka(b, true); },
    profil: function (b) { var k = kad(b); return halka(b) + asma('M24 11v6', b) + dolu('M24 15.5c2.6 4.5 7 6.5 6.4 11H17.6c-.6-4.5 3.8-6.5 6.4-11z', '#ffb03f', b) + dolu('M24 21a11 11 0 1 1 0 22 11 11 0 0 1 0-22z', KOR, b) + '<circle cx="24" cy="31" r="' + (k === 24 ? 5.6 : 5) + '" fill="#fff" stroke="' + K + '" stroke-width="' + (k === 24 ? 2.6 : 1.8) + '"/><circle cx="25.2" cy="30" r="' + (k === 24 ? 2.8 : 2.4) + '" fill="' + K + '"/>' + parla('M16.5 28q.5-3.5 3-5', b); },
    ayarlar: function (b) { var k = kad(b); return halka(b) + asma('M24 11v5', b) + cizgi('M12 29v13M36 29v9', b) + dolu('M24 16.5a12.5 12.5 0 1 1 0 25 12.5 12.5 0 0 1 0-25z', KEMIK, b) + ayrinti('<circle cx="24" cy="29" r="8" fill="none" stroke="' + K + '" stroke-width="2"/>', b) + '<circle cx="24" cy="29" r="' + (k === 24 ? 4.2 : 3) + '" fill="' + K + '"/>' + parla('M15.5 25q1.5-4 5-5.5', b); },
    ates: function (b) {
      var k = kad(b);
      return (k === 24 ? '<circle cx="24" cy="30" r="11" fill="#e8f27c" opacity=".9"/>' : '<circle cx="24" cy="35.5" r="9.5" fill="#e8f27c" opacity=".75"/>') + halka(b) + asma('M24 11v5', b) +
        dolu('M23 22c-6-6-14-4-12 1.5s8 4 12 .5z', 'rgba(220,240,255,.95)', b) + dolu('M25 22c6-6 14-4 12 1.5s-8 4-12 .5z', 'rgba(220,240,255,.95)', b) +
        dolu('M24 16.5a4.5 4.5 0 0 1 4.5 4.5v5h-9v-5a4.5 4.5 0 0 1 4.5-4.5z', '#3a2f78', b) + dolu('M19.5 26h9v4a4.5 6 0 0 1-9 0z', '#fffbe0', b);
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
    },
    // Aşama 1 ek: kilit (halkaya asılı asma kilit), video (iki iple asılı ekran), saat (ipte kum saati), hediye (sandık)
    kilit: function (b) { var k = kad(b); return halka(b) + asma('M24 11v2.5', b) + ciftCizgi('M16.5 25v-4.5a7.5 7.5 0 0 1 15 0V25', b) + dolu('M12 23.5h24q2.5 0 2.5 2.5v12.5q0 2.5-2.5 2.5H12q-2.5 0-2.5-2.5V26q0-2.5 2.5-2.5z', '#f2c14e', b) + '<circle cx="24" cy="30.5" r="' + (k === 24 ? 3.6 : 2.8) + '" fill="' + K + '"/><path d="M24 31v' + (k === 24 ? 5.5 : 5) + '" stroke="' + K + '" stroke-width="' + (k === 24 ? 3.6 : 3) + '" stroke-linecap="round"/>' + parla('M13.5 27.5v8', b); },
    video: function (b) { return halka(b) + asma('M24 11L13 18M24 11l11 7', b) + dolu('M9 18h30q3 0 3 3v15q0 3-3 3H9q-3 0-3-3V21q0-3 3-3z', '#5ec8ff', b) + dolu('M20 22.5v12q0 1.6 1.4.8l9.6-6q1.3-.8 0-1.6l-9.6-6q-1.4-.8-1.4.8z', KREM, b) + parla('M10 22.5v6', b); },
    saat: function (b) { return halka(b) + asma('M24 11v3', b) + dolu('M13 14h22v4.5H13z', '#a2693a', b) + dolu('M15.5 18.5h17q0 7.5-6 10.5 6 3 6 10.5h-17q0-7.5 6-10.5-6-3-6-10.5z', KREM, b) + ayrinti('<path d="M19.5 22h9q-1.5 3-4.5 4.5-3-1.5-4.5-4.5z" fill="#ffb03f"/>', b) + dolu('M19 39q1-4.5 5-6 4 1.5 5 6z', '#ffb03f', b) + dolu('M13 39h22v4.5H13z', '#a2693a', b); },
    // v0.99.82 (Aşama 4, oyun içi): madalyalar ve yıldız. Kanca = Kusursuz, iki halka = Akış (HUD'da kazanılınca, sonuç kartında)
    kanca: function (b) { return halka(b, true) + ciftCizgi('M24 11v20a7.5 7.5 0 1 1-15 0l4-4.5', b) + parla('M26.5 15v11', b); },
    akis: function (b) { return halka(b) + asma('M24 11v6', b) + ciftCizgi('M27 30a8.5 8.5 0 1 1-17 0 8.5 8.5 0 1 1 17 0', b, '#ffb03f') + ciftCizgi('M38 30a8.5 8.5 0 1 1-17 0 8.5 8.5 0 1 1 17 0', b, KOR) + parla('M13.5 26.5q1.8-3 5-3.4', b); },
    yildiz: function (b) {
      var d = '', i, a, rr;
      for (i = 0; i < 10; i++) { a = -Math.PI / 2 + i * Math.PI / 5; rr = i % 2 ? 7.4 : 16; d += (i ? 'L' : 'M') + (24 + rr * Math.cos(a)).toFixed(1) + ' ' + (27 + rr * Math.sin(a)).toFixed(1); }
      return dolu(d + 'Z', '#ffd23f', b) + parla('M17.5 23.5l3.5-1', b);
    },
    hediye: function (b) { return halka(b) + asma('M24 11v4.5', b) + dolu('M10 24.5q0-9 14-9t14 9z', '#c98a4b', b) + dolu('M10 24.5h28v14q0 2.5-2.5 2.5h-23Q10 41 10 38.5z', '#a2693a', b) + ayrinti('<path d="M10.5 31h27" stroke="' + K + '" stroke-width="2"/>', b) + dolu('M20.5 22.5h7v8h-7z', '#f2b33d', b) + parla('M13.5 21.5q2.5-3 6.5-4', b); }
  };
  // v0.99.85 (görsel dil, Aşama 4 sonrası): oyun nesneleri (tanıtım kartı, asılı etiket). E dili (koyu kontur, düz dolgu, üst parlama),
  // halka biçimli nesneler halkanın kendisi, ötekiler halkaya asılı. Anlam eski INTRO çizimleriyle aynı (game.js → INTRO).
  //   KuyuIkon.e('n_hiz', 48) · adlar INTRO anahtarlarıyla aynı, önünde n_
  function yuz(cx, cy, r, renk, b) { var k = kad(b), w = k === 24 ? 5.4 : k === 32 ? 4.6 : 4.2, d = 'M' + (cx - r) + ' ' + cy + 'a' + r + ' ' + r + ' 0 1 0 ' + 2 * r + ' 0a' + r + ' ' + r + ' 0 1 0 ' + -2 * r + ' 0'; return '<path d="' + d + '" fill="none" stroke="' + K + '" stroke-width="' + (w + 3.2) + '"/><path d="' + d + '" fill="none" stroke="' + renk + '" stroke-width="' + w + '"/>'; }
  function daire(cx, cy, r) { return 'M' + (cx - r) + ' ' + cy + 'a' + r + ' ' + r + ' 0 1 0 ' + 2 * r + ' 0a' + r + ' ' + r + ' 0 1 0 ' + -2 * r + ' 0z'; }
  function ciraK(cx, cy, r, b) { return dolu(daire(cx, cy, r), KOR, b) + (kad(b) === 24 ? '' : '<circle cx="' + (cx + r * 0.15) + '" cy="' + (cy - r * 0.2) + '" r="' + (r * 0.42) + '" fill="#fff" stroke="' + K + '" stroke-width="1.4"/><circle cx="' + (cx + r * 0.28) + '" cy="' + (cy - r * 0.2) + '" r="' + (r * 0.2) + '" fill="' + K + '"/>'); }
  var N = {
    ff: function (b) { return yuz(24, 26, 13, '#e8f27c', b) + dolu(daire(24, 26, 5.5), '#fbffd8', b) + parla('M14.5 21q2-4.5 6-6', b); },
    hiz: function (b) { return ciftCizgi('M16 13l8-7.5 8 7.5', b, '#6fd3ff') + ciftCizgi('M16 21l8-7.5 8 7.5', b, '#6fd3ff') + yuz(24, 34, 9.5, '#6fd3ff', b); },
    ahsap: function (b) { return halka(b) + asma('M24 11v3', b) + dolu('M14 14h20v29H14z', '#a2693a', b) + ayrinti('<path d="M14.5 23.5h19M14.5 33h19" stroke="' + K + '" stroke-width="2"/>', b) + ciftCizgi('M43 41L30 30', b) + parla('M17.5 17v8', b); },
    kutu: function (b) { return halka(b) + asma('M24 11v4', b) + dolu('M13 15h22v20H13z', '#a2693a', b) + ayrinti('<path d="M14 16l20 18M34 16L14 34" stroke="' + K + '" stroke-width="2"/>', b) + dolu('M9 39.5h30v5H9z', KOR, b); },
    su: function (b) { return halka(b) + asma('M24 11v3', b) + dolu('M24 14c6 8.5 10 14 10 19a10 10 0 0 1-20 0c0-5 4-10.5 10-19z', '#5fc3c9', b) + parla('M18.5 32q0-4 2.5-7.5', b); },
    bolgeSu: function (b) { var k = kad(b); return halka(b) + asma('M24 11v3', b) + dolu('M24 14c6 8.5 10 14 10 19a10 10 0 0 1-20 0c0-5 4-10.5 10-19z', '#5fc3c9', b) + '<circle cx="24" cy="33" r="' + (k === 24 ? 5.2 : 4.6) + '" fill="#fff" stroke="' + K + '" stroke-width="' + (k === 24 ? 2.6 : 1.8) + '"/><circle cx="24" cy="31" r="' + (k === 24 ? 2.6 : 2.2) + '" fill="' + K + '"/>'; },
    akis: function (b) { return E.akis(b); },
    guc_kalkan: function (b) { return halka(b) + asma('M24 11v3', b) + dolu('M24 14l12 4-1 12c-1.5 7-5.5 11-11 13.5C18.5 41 14.5 37 13 30l-1-12z', '#7fd6ff', b) + ayrinti('<path d="M24 19v19" stroke="' + K + '" stroke-width="2" stroke-opacity=".35"/>', b) + parla('M16.5 21l.5 7', b); },
    guc_fener: function (b) { return halka(b) + asma('M24 11v3', b) + dolu('M16 14h16v4H16z', '#3a2f78', b) + dolu('M17.5 18h13v18h-13z', '#ffd36a', b) + ayrinti('<path d="M24 18v18" stroke="' + K + '" stroke-width="2"/>', b) + dolu('M15 36h18v5H15z', '#3a2f78', b) + parla('M20 21v8', b); },
    guc_kanat: function (b) { return halka(b) + asma('M24 11v8', b) + dolu('M19 30c-9 1-14-5-15-13 5 4 10 5 15 5z', '#dcf5ff', b) + dolu('M29 30c9 1 14-5 15-13-5 4-10 5-15 5z', '#dcf5ff', b) + ciraK(24, 30, 7.5, b); },
    zincir: function (b) { return ayrinti('<path d="M12 38L36 12" stroke="#ffd36a" stroke-width="2" stroke-dasharray="2 4"/>', b) + yuz(11, 38, 5.5, '#ffd36a', b) + yuz(24, 25, 5.5, '#ffd36a', b) + yuz(37, 12, 5.5, '#ffd36a', b); },
    firlat: function (b) { return yuz(15, 35, 8.5, '#ff9a3c', b) + ciftCizgi('M22 27L37 12', b, '#ffaa50') + ciftCizgi('M29 11h8.5v8.5', b, '#ffaa50'); },
    sarkac: function (b) { return halka(b, true) + cizgi('M24 11l9 17', b) + yuz(34.5, 34, 7.5, '#d08a45', b) + ayrinti('<path d="M10 36q3 5 9 6.5" fill="none" stroke="' + KREM + '" stroke-width="2" stroke-linecap="round" stroke-opacity=".5"/>', b); },
    gecit: function (b) { return yuz(14, 35, 8, '#c38bff', b) + yuz(34, 14, 8, '#c38bff', b) + ayrinti('<path d="M20.5 29.5Q24 22 28 20" fill="none" stroke="#c38bff" stroke-width="2.4" stroke-dasharray="2.5 3.5" stroke-linecap="round"/>', b); },
    yay: function (b) { return ciftCizgi('M17.5 11l6.5-6.5 6.5 6.5', b, '#9be37a') + yuz(24, 23, 8.5, '#9be37a', b) + ciftCizgi('M24 32.5l6 2-12 2.5 12 2.5-12 2.5 6 2', b, '#9be37a'); },
    kapi: function (b) { return ciftCizgi('M17 23v-8M24 21v-12M31 23v-8', b, '#e8f27c') + ciftCizgi('M9 31h30', b, '#e8f27c') + dolu(daire(8, 31, 4), '#e8f27c', b) + dolu(daire(40, 31, 4), '#e8f27c', b) + ciraK(24, 41, 5, b); },
    bosBirak: function (b) { return yuz(13, 11, 6, '#d08a45', b) + ayrinti('<path d="M16 17l5 9" stroke="' + KREM + '" stroke-width="2.4" stroke-dasharray="2.5 3.5" stroke-linecap="round"/>', b) + ciraK(24, 32, 7.5, b) + ciftCizgi('M33 9l9 9M42 9l-9 9', b, '#f2b23a'); },
    kurtarma: function (b) { return yuz(36, 12, 7, '#d08a45', b) + cizgi('M17 35L31.5 17.5', b) + ciraK(14, 38, 7, b); },
    akinti: function (b) { return dolu('M15 9q0-3 3-3h12q3 0 3 3v31q0 3-3 3H18q-3 0-3-3z', '#96d2ff', b) + ciftCizgi('M19 17l5-5 5 5', b, '#fff') + ciraK(24, 30, 6.5, b); },
    cark: function (b) { return cizgi('M24 27V12M24 27l12.5 7.5M24 27l-12.5 7.5', b) + dolu(daire(24, 27, 4.5), '#8fd3c7', b) + yuz(24, 10, 5.5, '#d08a45', b) + yuz(37.5, 35, 5.5, '#d08a45', b) + yuz(10.5, 35, 5.5, '#d08a45', b); },
    kor: function (b) { return yuz(24, 20, 10.5, '#ff6a3a', b) + dolu('M24 31c3 4 6 6 6 9.5a6 6 0 0 1-12 0c0-3.5 3-5.5 6-9.5z', '#ffb347', b); },
    sarkit: function (b) { return dolu('M8 6h32v5H8z', '#7a8290', b) + dolu('M17 11h14l-5.5 17h-3z', '#c3cad3', b) + yuz(24, 38, 6.5, '#ff6a3c', b); },
    yuzen: function (b) { return yuz(24, 12, 6.5, '#5fd0b4', b) + cizgi('M24 19v6', b) + dolu('M12 30q0-5 12-5t12 5-12 5-12-5z', '#e9e2cf', b) + ayrinti('<path d="M21 25.5v9M27 25.5v9" stroke="#ff6a3c" stroke-width="2.6"/>', b) + ciftCizgi('M6 41q4.5-4 9 0t9 0 9 0 9 0', b, '#5fc3c9'); },
    makara: function (b) { return dolu('M9 6h30v5H9z', '#a2693a', b) + cizgi('M24 19v14', b) + dolu(daire(24, 15, 5.5), KEMIK, b) + '<circle cx="24" cy="15" r="1.8" fill="' + K + '"/>' + dolu('M20 23h8v8h-8z', '#ffd36a', b) + yuz(24, 38.5, 5.5, '#d08a45', b); },
    kayma: function (b) { return '<path d="' + daire(24, 26, 15) + '" fill="none" stroke="' + K + '" stroke-opacity=".35" stroke-width="5"/>' + ciftCizgi('M24 11a15 15 0 0 1 14.3 10.5', b, KOR) + ciraK(24, 26, 9, b); }
  };
  Object.keys(N).forEach(function (k) { E['n_' + k] = N[k]; });
  // 24 kademesinde sığdırılmış viewBox (asma halkası kalkınca nesne kutuyu doldursun): tarayıcıda getBBox ile ölçüldü, sabit
  var VB24 = {
    oyna: '12.3 11.9 30.2 30.2',
    market: '5.15 8.4 37.7 37.7',
    koleksiyon: '2.46 -0.1 42.7 42.7',
    yarisma: '2.72 -0.1 42.55 42.55',
    profil: '7.65 12.9 32.7 32.7',
    ayarlar: '8.65 13.9 30.7 30.7',
    ates: '8.09 12.84 31.83 31.83',
    altin: '7.9 12.9 32.2 32.2',
    gunluk: '4.5 10 39 39',
    haftalik: '8.69 11.89 33.2 33.2',
    gorev: '2.15 -0.1 43.7 43.7',
    pass: '6.65 9.4 34.7 34.7',
    kilit: '6.9 9.9 34.2 34.2',
    video: '3.4 7.9 41.2 41.2',
    saat: '6.65 11.4 34.7 34.7',
    hediye: '7.4 11.65 33.2 33.2',
    kanca: '3.5 0 41 41',
    akis: '4.5 9 39 39',
    yildiz: '5.5 8.5 37 37',
    // v0.99.85 oyun nesneleri (n_*), aynı yolla ölçüldü
    n_ff: '8.4 10.4 31.2 31.2',
    n_hiz: '2.4 2.9 43.2 43.2',
    n_ahsap: '11.4 11.4 34.2 34.2',
    n_kutu: '6.4 12.15 35.2 35.2',
    n_su: '6.9 11.4 34.2 34.2',
    n_bolgeSu: '6.9 11.4 34.2 34.2',
    n_akis: '7.4 13.4 33.2 33.2',
    n_guc_kalkan: '6.65 11.4 34.7 34.7',
    n_guc_fener: '7.9 11.4 32.2 32.2',
    n_guc_kanat: '1.4 4.65 45.2 45.2',
    n_zincir: '2.9 3.9 42.2 42.2',
    n_firlat: '3.15 8.4 37.7 37.7',
    n_sarkac: '8.4 -0.1 44.2 44.2',
    n_gecit: '2.9 3.4 42.2 42.2',
    n_yay: '1.65 1.9 44.7 44.7',
    n_kapi: '1.4 4.9 45.2 45.2',
    n_bosBirak: '4.4 2.15 40.2 40.2',
    n_kurtarma: '2.4 2.4 45.2 45.2',
    n_akinti: '2.9 3.4 42.2 42.2',
    n_cark: '2.4 0.9 43.2 43.2',
    n_kor: '2.9 6.9 42.2 42.2',
    n_sarkit: '2.15 3.4 43.7 43.7',
    n_yuzen: '2.65 2.9 42.7 42.7',
    n_makara: '2.4 3.4 43.2 43.2',
    n_kayma: '6.4 8.4 35.2 35.2'
  };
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
    pass: { p: 'M21 9.5a3 3 0 0 1 6 0V12h5l-2 4v17l2 4H16l2-4V16l-2-4h8', nokta: [24, 25.5, 3.4] },
    // v0.99.82 (Aşama 4): oyun içi HUD ve duraklatma glifleri (16–24 px, tek kalınlık)
    kanca: { p: 'M28 12v17a10 10 0 1 1-20 0l5-5', nokta: [28, 7.5, 3.6] },
    akis: { p: 'M27 28a9 9 0 1 1-18 0 9 9 0 1 1 18 0M39 22a9 9 0 1 1-18 0 9 9 0 1 1 18 0' },
    metre: { p: 'M24 42V9M13 20l11-11 11 11' },
    hiz: { p: 'M12 25l12-12 12 12M12 38l12-12 12 12' },
    sure: { p: 'M14 6h20M14 42h20M16.5 6c0 10 15 12 15 18s-15 8-15 18M31.5 6c0 10-15 12-15 18s15 8 15 18' },
    su: { p: 'M6 19q4.5-4.5 9 0t9 0 9 0 9 0M6 32q4.5-4.5 9 0t9 0 9 0 9 0' },
    alev: { p: 'M24 6c4 8 13 12 13 23a13 13 0 0 1-26 0c0-6 3-10 6-13 1 4 3 7 6 7-2-6-1-12 1-17' },
    duraklat: { p: 'M17 10v28M31 10v28' },
    bastan: { p: 'M37 26a13 13 0 1 1-4.5-10.5M35 7v9h-9' },
    ev: { p: 'M7 23L24 9l17 14M12 19v20h24V19' },
    geri: { p: 'M30 9L15 24l15 15' },
    yildiz: { p: 'M24 7l5 11 12 1.4-9 8.2 2.6 11.9L24 33.4 13.4 39.5 16 27.6l-9-8.2L19 18z' }
  };
  function dCiz(ad, boy) {
    var t = D[ad], k = boy <= 18 ? 4.6 : boy <= 28 ? 3.4 : 2.75; // v0.99.82: 16 px HUD glifinde ~1,5 px çizgi
    var h = '<path d="' + t.p + '" fill="none" stroke="currentColor" stroke-width="' + k + '" stroke-linecap="round" stroke-linejoin="round"/>';
    if (t.nokta) h += '<circle cx="' + t.nokta[0] + '" cy="' + t.nokta[1] + '" r="' + (boy <= 28 ? t.nokta[2] * 1.15 : t.nokta[2]) + '" fill="currentColor"/>';
    return h;
  }
  function e(ad, boy, o) {
    o = o || {}; boy = boy || 24;
    var d = o.tur === 'd' && D[ad];
    if (!d && !E[ad]) return '';
    var vb = !d && kad(boy) === 24 && VB24[ad] ? VB24[ad] : '0 0 48 48';
    return '<svg xmlns="http://www.w3.org/2000/svg" class="ik ik-' + (d ? 'd' : 'e') + ' ik-' + ad + (o.cls ? ' ' + o.cls : '') + '" viewBox="' + vb + '" aria-hidden="true" focusable="false"><g class="ic">' + (d ? dCiz(ad, boy) : E[ad](boy)) + '</g></svg>';
  }
  var ESKI = !!(typeof window !== 'undefined' && window.KuyuGorunum && window.KuyuGorunum.eski);
  // Eski ad → E ailesi (Aşama 1'de değişenler). yildiz, tik, oynat, geri, duraklat, ev, bastan ve oyun içi rozetler Aşama 4'te.
  var ESLE = { atesbocegi: 'ates', sikke: 'altin', kilit: 'kilit', video: 'video', saat: 'saat', hediye: 'hediye', disli: 'ayarlar' };
  // boy: ikonun gösterildiği yaklaşık piksel boyu (E ailesinin kademesini seçer; verilmezse 24)
  function svg(ad, cls, boy) {
    if (!ESKI && ESLE[ad]) return e(ESLE[ad], boy || 24, { cls: 'ik-' + ad + (cls ? ' ' + cls : '') });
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
  window.KuyuIkon = { svg: svg, yildizlar: yildizlar, rozet: rozet, e: e, ADLAR: Object.keys(E), eski: ESKI };
  // v0.99.82 (Aşama 4): oyun ekranındaki data-ik düğmeleri (duraklat, Devam et, Baştan başla, Ana menü, Geri) D çizgisiyle, ?eski=oyun eskisi
  var OYUN4 = !(typeof window !== 'undefined' && window.KuyuGorunum && window.KuyuGorunum.oyunEski);
  var OYUN_D = { duraklat: 'duraklat', oynat: 'oyna', bastan: 'bastan', ev: 'ev', geri: 'geri' };
  function dataIk(el) {
    var ad = el.getAttribute('data-ik');
    if (OYUN4 && el.closest && el.closest('#oyunEkrani')) {
      if (OYUN_D[ad]) return e(OYUN_D[ad], 24, { tur: 'd' });
      if (ad === 'disli') return e('ayarlar', 32);
    }
    return svg(ad);
  }
  if (typeof document !== 'undefined') {
    // Sayfadaki data-ik="ad" öğelerine ikon başa eklenir (düğme yazısı korunur)
    document.querySelectorAll('[data-ik]').forEach(function (el) { el.insertAdjacentHTML('afterbegin', dataIk(el)); });
    if (!ESKI) {
      // v0.99.73: index.html'deki satır içi eski SVG'ler (data-ike="ad") E ailesiyle değişir; ?eski=1'de eskisi kalır.
      // data-ike-boy kademeyi seçer (verilmezse 24). Sınıflar korunur (CSS boyutları aynı).
      document.querySelectorAll('svg[data-ike]').forEach(function (el) {
        var cls = (el.getAttribute('class') || '').split(/\s+/).filter(function (c) { return c && c !== 'ik'; }).join(' ');
        el.outerHTML = e(el.getAttribute('data-ike'), +el.getAttribute('data-ike-boy') || 24, { cls: cls });
      });
      // Para birimi ateşböceği tek ikon (dokum.md sorun 1–2): CSS'teki .ikon-ates noktası (ekranlar.css) bu ikonu arka plan
      // olarak çizer; böylece JS ile üretilen bütün .ikon-ates öğeleri de aynı çizimi alır (arayuz.css → --ik-ates).
      document.documentElement.style.setProperty('--ik-ates', 'url("data:image/svg+xml,' + encodeURIComponent(e('ates', 24)) + '")');
    }
  }
})();
