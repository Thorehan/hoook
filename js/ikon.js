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
    if (cVar(ad, o.aile, o.tur)) return cSvg(o.tur === 'd' && ad === 'yildiz' ? 'yildizBos' : CAD[ad], boy, 'ik ik-' + (o.tur === 'd' ? 'd' : 'e') + ' ik-' + ad + (o.cls ? ' ' + o.cls : ''));
    var d = o.tur === 'd' && D[ad];
    if (!d && !E[ad]) return '';
    var vb = !d && kad(boy) === 24 && VB24[ad] ? VB24[ad] : '0 0 48 48';
    return '<svg xmlns="http://www.w3.org/2000/svg" class="ik ik-' + (d ? 'd' : 'e') + ' ik-' + ad + (o.cls ? ' ' + o.cls : '') + '" viewBox="' + vb + '" aria-hidden="true" focusable="false"><g class="ic">' + (d ? dCiz(ad, boy) : E[ad](boy)) + '</g></svg>';
  }
  // ---------- v0.99.168 (Görev 73): eskiden öteki dosyalarda satır içinde duran çizimler; burada toplandı, çizimleri değişmedi ----------
  // h-/e-: index.html · s-/b-/hr-/y-/sr-: js/screens.js · m-: js/game.js · a-/p-: js/takim.js (24/12/2026'ya kadarki ayarlar ve panel simgeleri)
  var O = {
    'kar': '<svg class="ps-kar" viewBox="0 0 24 24" aria-hidden="true"><g stroke="#15112a" stroke-width="2.4" stroke-linecap="round"><path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/></g><g stroke="#bfeaff" stroke-width="1.2" stroke-linecap="round"><path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/></g></svg>',
    // sezonların küçük işareti (js/pass.js → simge; v0.99.173): kar Ocak, ors Şubat, cicek Mart, calarsaat Nisan, petek Mayıs (v0.99.191), sezon içeriği yazılmamış ay
    'ors': '<svg class="ps-kar" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 9.500h5V8h14.500q-.500 4.500-5.500 5.500v2l3 2.500V21H6v-3l3-2.500v-2Q3.500 13 2 9.500z" fill="#a3a2ba" stroke="#15112a" stroke-width="1.600" stroke-linejoin="round"/><path d="M13 1.500l1 2.300 2.300 1-2.300 1-1 2.200-1-2.200-2.300-1 2.300-1z" fill="#ff9a3c"/></svg>',
    'cicek': '<svg class="ps-kar" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 11L15.6 6.3L12 1.6L8.4 6.3zM12.9 11.5L18.8 12.3L21 6.8L15.2 6zM12.9 12.5L15.2 18L21 17.2L18.8 11.7zM12 13L8.4 17.7L12 22.4L15.6 17.7zM11.1 12.5L5.2 11.7L3 17.2L8.8 18zM11.1 11.5L8.8 6L3 6.8L5.2 12.3z" fill="#c9b3ff" stroke="#15112a" stroke-width="1.300" stroke-linejoin="round"/><circle cx="12" cy="12" r="2.600" fill="#ffb648" stroke="#15112a" stroke-width="1"/></svg>',
    'calarsaat': '<svg class="ps-kar" viewBox="0 0 24 24" aria-hidden="true"><g stroke="#15112a" stroke-width="1.600" stroke-linejoin="round" stroke-linecap="round"><path d="M7.200 18.800L4.800 22.200M16.800 18.800l2.400 3.400" fill="none" stroke-width="2.400"/><path d="M4.200 8.800a4 4 0 0 1 5.800-5zM19.800 8.800a4 4 0 0 0-5.800-5z" fill="#5cc4ad"/><circle cx="12" cy="13.500" r="8" fill="#e3b04b"/></g><circle cx="12" cy="13.500" r="5" fill="#f8ead0"/><path d="M12 10.300v3.200l2.300 1.800" fill="none" stroke="#15112a" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'petek': '<svg class="ps-kar" viewBox="0 0 24 24" aria-hidden="true"><g stroke="#15112a" stroke-width="1.600" stroke-linejoin="round"><path d="M7.4 1.9L12.2 4.7L12.2 10.1L7.4 12.9L2.6 10.2L2.6 4.7z" fill="#ffc233"/><path d="M16.9 1.9L21.7 4.7L21.7 10.1L16.9 12.9L12.1 10.2L12.1 4.7z" fill="#f8ead0"/><path d="M12.2 10.2L16.9 12.9L16.9 18.4L12.2 21.2L7.4 18.5L7.4 12.9z" fill="#d98a1c"/></g></svg>',
    'sezon': '<svg class="ps-kar" viewBox="0 0 24 24" aria-hidden="true"><path d="M8.500 6a3.500 3.500 0 0 1 7 0" fill="none" stroke="#f8ead0" stroke-width="1.600"/><path d="M6.500 9h11v9h-11z" fill="#ffd98c" stroke="#15112a" stroke-width="1.400"/><path d="M12 10.500q2.600 2.600 2.600 4.300a2.600 2.600 0 0 1-5.200 0q0-1.700 2.600-4.300z" fill="#ff7f33"/><path d="M7.500 5.500h9L19 9H5zM5 18h14v3.500H5z" fill="#d9924b" stroke="#15112a" stroke-width="1.400" stroke-linejoin="round"/></svg>',
    'sesKapali': '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 8h3l4-3v10l-4-3H4z" fill="currentColor"/><path d="M14 8l4 4M18 8l-4 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    'sesAcik': '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 8h3l4-3v10l-4-3H4z" fill="currentColor"/><path d="M14 7.5c1.2 1.3 1.2 3.7 0 5M16.3 5.5c2.3 2.5 2.3 6.5 0 9" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>',
    'm-tam': '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 1l1.2 3.8L11 6 7.2 7.2 6 11 4.8 7.2 1 6l3.8-1.2z" fill="currentColor"/></svg>',
    'm-atis': '<svg viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="4.4" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="6" cy="6" r="1.6" fill="currentColor"/></svg>',
    'm-akis': '<svg viewBox="0 0 16 12" aria-hidden="true"><path d="M1 6.5C2.8 2.5 4.8 2.5 6 6.5S9.2 10.5 10.5 6.5 13.7 2.5 15 6.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    'm-hiz': '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 6.5L6 3l3.5 3.5M2.5 10L6 6.5 9.5 10" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'm-metre': '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 1.5v9M3 4.5L6 1.5l3 3" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'ok': '<svg class="kp-ok" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 8h10M8.5 3.5L13 8l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'kopuk': '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M2 6.5a9 9 0 0 1 12 0M4.3 9a5.6 5.6 0 0 1 7.4 0M6.6 11.4a2.2 2.2 0 0 1 2.8 0" fill="none" stroke="#dff3f6" stroke-width="1.6" stroke-linecap="round"/><path d="M2.5 2.5l11 11" stroke="#ff6b5e" stroke-width="1.8" stroke-linecap="round"/></svg>',
    'm-sure': '<svg viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6.5" r="4.3" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M6 4.3v2.4l1.6 1M4.6 1.4h2.8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
    'm-gorev': '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'm-basarim': '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="6" r="4.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M5.6 9.4L4.5 15 8 13.2 11.5 15l-1.1-5.6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    's-su': '<svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8C9 7.4 6.2 10.6 6.2 14.4a5.8 5.8 0 0 0 11.6 0C17.8 10.6 15 7.4 12 2.8z" fill="#6fe3d3" stroke="#15112a" stroke-width="2.3" stroke-linejoin="round"/><path d="M9.4 14.6a2.7 2.7 0 0 0 2.4 2.8" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></svg>',
    's-kuyu': '<svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9h14v11.5H5z" fill="#b98a5a" stroke="#15112a" stroke-width="2.3" stroke-linejoin="round"/><path d="M5 13.2h14M9.6 9v4.2M14.4 13.2v4.6M9.6 17.8v2.7" stroke="#15112a" stroke-width="1.8"/><path d="M3.5 9h17M12 3.4v5.6" stroke="#15112a" stroke-width="2.3" stroke-linecap="round"/></svg>',
    's-degis': '<svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8.5h12.5M14 5l3.5 3.5L14 12M19 15.5H6.5M10 12l-3.5 3.5L10 19" fill="none" stroke="#15112a" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 8.5h12.5M14 5l3.5 3.5L14 12M19 15.5H6.5M10 12l-3.5 3.5L10 19" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'sr-kanca': '<svg viewBox="0 0 40 64" aria-hidden="true"><path d="M20 2v30a10 10 0 1 1-10 10" fill="none" stroke="#15112a" stroke-width="9" stroke-linecap="round"/><path d="M20 2v30a10 10 0 1 1-10 10" fill="none" stroke="#d9dde0" stroke-width="4.5" stroke-linecap="round"/><path d="M10 42l-4-5" stroke="#15112a" stroke-width="9" stroke-linecap="round"/><path d="M10 42l-4-5" stroke="#d9dde0" stroke-width="4.5" stroke-linecap="round"/></svg>',
    'sr-gun': '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3"/><path class="cizgi" d="M3 10h18M8 3v4M16 3v4"/></svg>',
    'sr-lig': '<svg viewBox="0 0 24 24"><path d="M12 2.5l8 3v6.2c0 4.6-3.3 8.3-8 9.8-4.7-1.5-8-5.2-8-9.8V5.5z"/><path class="yildiz" d="M12 7l1.5 3.1 3.4.4-2.5 2.3.7 3.4L12 14.5l-3.1 1.7.7-3.4-2.5-2.3 3.4-.4z"/></svg>',
    'b-rozet': '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="9" r="6.2" fill="currentColor" opacity=".22"/><circle cx="12" cy="9" r="6.2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8.6 14l-1.6 7.5L12 19l5 2.5-1.6-7.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    'hr-fener': '<svg class="hr-bfener" viewBox="0 0 20 26" aria-hidden="true"><path d="M7 3h6M10 1v2" stroke="#15112a" stroke-width="2.2" stroke-linecap="round"/><path d="M5 6h10l-1 14H6z" fill="#ffd25a" stroke="#15112a" stroke-width="2.2" stroke-linejoin="round"/><path d="M4 22h12" stroke="#15112a" stroke-width="2.6" stroke-linecap="round"/><circle cx="10" cy="13" r="2.4" fill="#fff6d6"/></svg>',
    'hr-tac': '<svg class="hr-isaret tac" viewBox="0 0 26 26" aria-hidden="true"><path d="M4 19l-1-10 6 5 4-8 4 8 6-5-1 10z" fill="#fff4dc" stroke="#15112a" stroke-width="2.4" stroke-linejoin="round"/></svg>',
    'hr-tacDolu': '<svg class="hr-isaret tac" viewBox="0 0 26 26" aria-hidden="true"><path d="M4 19l-1-10 6 5 4-8 4 8 6-5-1 10z" fill="#d7b8ff" stroke="#15112a" stroke-width="2.4" stroke-linejoin="round"/><circle cx="13" cy="15" r="1.8" fill="#fff"/></svg>',
    'hr-gunes': '<svg class="hr-isaret" viewBox="0 0 26 26" aria-hidden="true"><g stroke-linecap="round"><path d="M13 2v3M13 21v3M2 13h3M21 13h3M5.2 5.2l2.1 2.1M18.7 18.7l2.1 2.1M5.2 20.8l2.1-2.1M18.7 7.3l2.1-2.1" stroke="#15112a" stroke-width="5"/><path d="M13 2v3M13 21v3M2 13h3M21 13h3M5.2 5.2l2.1 2.1M18.7 18.7l2.1 2.1M5.2 20.8l2.1-2.1M18.7 7.3l2.1-2.1" stroke="#ffe066" stroke-width="2.2"/></g><circle cx="13" cy="13" r="5.6" fill="#ffe066" stroke="#15112a" stroke-width="2.4"/></svg>',
    'hr-kagit': '<svg class="hr-isaret" viewBox="0 0 26 26" aria-hidden="true"><path d="M5 4h12l4 4v14H5z" fill="#fff4dc" stroke="#15112a" stroke-width="2.4" stroke-linejoin="round"/><path d="M9 11h8M9 15h8M9 19h5" stroke="#15112a" stroke-width="2" stroke-linecap="round"/></svg>',
    'y-yildiz': '<svg class="ik yk-y" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.6l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z" fill="#ffe066" stroke="#15112a" stroke-width="2.4" stroke-linejoin="round"/></svg>',
    'oda-tac': '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M3 14l1.5-8 4 4L10 4l1.5 6 4-4L17 14z" fill="#ffd24a" stroke="#15112a" stroke-width="1.8" stroke-linejoin="round"/><rect x="3" y="14.5" width="14" height="3" rx="1" fill="#ffd24a" stroke="#15112a" stroke-width="1.6"/></svg>',
    'bilgi': '<svg class="tk-i" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8.200" fill="none" stroke="currentColor" stroke-width="2"/><path d="M10 9.200v5" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"/><circle cx="10" cy="5.900" r="1.400" fill="currentColor"/></svg>',
    'ileri': '<svg class="tk-ok" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'carpi': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.500 6.500l11 11M17.500 6.500l-11 11" fill="none" stroke="currentColor" stroke-width="4.200" stroke-linecap="round"/></svg>',
    'geri-t': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.500 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="4.200" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'yenile-t': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12.500a7 7 0 1 1-2.200-5.600" fill="none" stroke="currentColor" stroke-width="3.600" stroke-linecap="round"/><path d="M19.500 2.500v6h-6" fill="none" stroke="currentColor" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'h-yenile': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12a7 7 0 1 1-2.1-5" fill="none" stroke="#15112a" stroke-width="3" stroke-linecap="round"/><path d="M19.5 3.5v5h-5" fill="none" stroke="#15112a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'h-yukari': '<svg viewBox="0 0 24 24"><path d="M6 14.5L12 8.5l6 6" fill="none" stroke="#15112a" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'h-yildiz': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z"/></svg>',
    'h-geri': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="#15112a" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'h-kalem': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-5L16 4l4 4L9 19z" fill="#ffe066" stroke="#15112a" stroke-width="2.2" stroke-linejoin="round"/><path d="M13.5 6.5l4 4" stroke="#15112a" stroke-width="2.2"/></svg>',
    'h-arkadas': '<svg class="ka-ik" viewBox="0 0 40 28" aria-hidden="true"><circle cx="13" cy="9" r="6" fill="#ff7a2f" stroke="#15112a" stroke-width="2.4"/><path d="M3 26c0-6 4.5-9.5 10-9.5s10 3.5 10 9.5z" fill="#ff7a2f" stroke="#15112a" stroke-width="2.4" stroke-linejoin="round"/><circle cx="27" cy="9" r="6" fill="#5ec8ff" stroke="#15112a" stroke-width="2.4"/><path d="M17 26c0-6 4.5-9.5 10-9.5s10 3.5 10 9.5z" fill="#5ec8ff" stroke="#15112a" stroke-width="2.4" stroke-linejoin="round"/></svg>',
    'h-market': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11h16v9.2a.8.8 0 0 1-.8.8H4.8a.8.8 0 0 1-.8-.8z" fill="#fff4dc" stroke="#1a0f2e" stroke-width="2" stroke-linejoin="round"/><rect x="9.6" y="14.4" width="4.8" height="6.6" rx=".8" fill="#ff6fa8" stroke="#1a0f2e" stroke-width="1.8"/><path d="M2.6 9.6L4.6 3.6h14.8l2 6c0 1.5-1.2 2.6-2.6 2.6s-2.5-1.1-2.5-2.4c0 1.3-1.1 2.4-2.6 2.4s-2.5-1.1-2.6-2.4c0 1.3-1.1 2.4-2.5 2.4S8 11.1 8 9.8c0 1.3-1.2 2.4-2.7 2.4-1.5 0-2.7-1.1-2.7-2.6z" fill="#ff7a2f" stroke="#1a0f2e" stroke-width="2" stroke-linejoin="round"/><path d="M9.6 3.8L8.7 9.6M14.4 3.8l.9 5.8" stroke="#fff" stroke-width="1.6"/></svg>',
    'h-dolap': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.2 3.6L3 6.6l2.3 4.4 2.3-1.1v10.6h8.8V9.9l2.3 1.1L21 6.6l-5.2-3c-.6 1.6-2.1 2.6-3.8 2.6s-3.2-1-3.8-2.6z" fill="#5ec8ff" stroke="#1a0f2e" stroke-width="2" stroke-linejoin="round"/><path d="M12 10.6l1.1 2.2 2.4.3-1.8 1.7.5 2.4-2.2-1.2-2.2 1.2.5-2.4-1.8-1.7 2.4-.3z" fill="#ffe066" stroke="#1a0f2e" stroke-width="1.3" stroke-linejoin="round"/></svg>',
    'h-oyna': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.2 4.6v14.8c0 .9 1 1.4 1.7.9l10.3-7.4c.6-.4.6-1.4 0-1.8L9.9 3.7c-.7-.5-1.7 0-1.7.9z" fill="#fff" stroke="#1a0f2e" stroke-width="2.2" stroke-linejoin="round"/></svg>',
    'h-kupa': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5.4H4.3a3.1 3.1 0 0 0 3.4 4.8M17 5.4h2.7a3.1 3.1 0 0 1-3.4 4.8" fill="none" stroke="#1a0f2e" stroke-width="2"/><path d="M7 3.4h10v5.2a5 5 0 0 1-10 0z" fill="#ffd23f" stroke="#1a0f2e" stroke-width="2" stroke-linejoin="round"/><path d="M10.6 13.4h2.8v3h-2.8z" fill="#ffd23f" stroke="#1a0f2e" stroke-width="1.8"/><rect x="7" y="16.4" width="10" height="4.4" rx="1.2" fill="#a2693a" stroke="#1a0f2e" stroke-width="2"/><path d="M9.4 5.4v2.8" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></svg>',
    'h-profil': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.8 21c.6-4.7 3.9-7.4 8.2-7.4s7.6 2.7 8.2 7.4z" fill="#5fd38d" stroke="#1a0f2e" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="8.4" r="4.5" fill="#fff4dc" stroke="#1a0f2e" stroke-width="2"/><circle cx="10.4" cy="8.3" r=".9" fill="#1a0f2e"/><circle cx="13.6" cy="8.3" r=".9" fill="#1a0f2e"/></svg>',
    'e-altin': '<svg class="ik ik-sikke" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12.6" r="8.6" fill="#15112a"/><circle cx="12" cy="11.6" r="8.2" fill="#e8961c" stroke="#15112a" stroke-width="2.2"/><circle cx="12" cy="11.6" r="5.2" fill="#ffd24a"/><path d="M10.4 8.6v6M13.6 8.6v6" stroke="#e8961c" stroke-width="1.6" stroke-linecap="round"/><rect x="8.2" y="7.4" width="2" height="2" fill="#fff6c8"/></svg>',
    'e-ayarlar': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.38 10.19L22.46 10.31L22.46 13.69L19.38 13.81A7.6 7.6 0 0 1 18.50 15.94L20.59 18.21L18.21 20.59L15.94 18.50A7.6 7.6 0 0 1 13.81 19.38L13.69 22.46L10.31 22.46L10.19 19.38A7.6 7.6 0 0 1 8.06 18.50L5.79 20.59L3.41 18.21L5.50 15.94A7.6 7.6 0 0 1 4.62 13.81L1.54 13.69L1.54 10.31L4.62 10.19A7.6 7.6 0 0 1 5.50 8.06L3.41 5.79L5.79 3.41L8.06 5.50A7.6 7.6 0 0 1 10.19 4.62L10.31 1.54L13.69 1.54L13.81 4.62A7.6 7.6 0 0 1 15.94 5.50L18.21 3.41L20.59 5.79L18.50 8.06A7.6 7.6 0 0 1 19.38 10.19Z" fill="#fff4dc" stroke="#1a0f2e" stroke-width="1.8" stroke-linejoin="round"/><circle cx="12" cy="12" r="3.4" fill="#9b6bff" stroke="#1a0f2e" stroke-width="1.8"/></svg>',
    'e-gunluk': '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3" fill="#fff" stroke="#1a0f2e" stroke-width="2"/><path d="M3 10h18" stroke="#1a0f2e" stroke-width="2"/><path d="M8 3v4M16 3v4" stroke="#1a0f2e" stroke-width="2.5" stroke-linecap="round"/><path d="M8.5 15.5l2.2 2 4.8-4.6" fill="none" stroke="#1a93b8" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'e-gorev': '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="3.5" width="14" height="17" rx="2.4" fill="#fff" stroke="#1a0f2e" stroke-width="2"/><path d="M8.5 9l1.6 1.6 3-3M8.5 15.5h7" fill="none" stroke="#2a9a43" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'e-haftalik': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v4a5 5 0 0 1-10 0z" fill="#ffd23f" stroke="#1a0f2e" stroke-width="2"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4" fill="none" stroke="#1a0f2e" stroke-width="2"/><path d="M10 13h4v4h-4zM8 20h8" stroke="#1a0f2e" stroke-width="2" fill="#ffd23f"/></svg>'
  };
  (function () { // ayarlar satırları (js/takim.js, v0.99.149–167)
    var K = '#0e0914';
    var KR = '#f6ead2', KM = '#cfc3ae', KOR = '#ff7a2f', AM = '#ffb03f', TU = '#6fcabd';
    function d(p, r, k) { return '<path d="' + p + '" fill="' + r + '" stroke="' + K + '" stroke-width="' + (k || 3.2) + '" stroke-linejoin="round" stroke-linecap="round"/>'; }
    function l(p, r, k) { k = k || 3.4; return '<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="' + p + '" stroke="' + K + '" stroke-width="' + (k + 3) + '"/><path d="' + p + '" stroke="' + r + '" stroke-width="' + k + '"/></g>'; }
    function c(x, y, r) { return 'M' + (x - r) + ' ' + y + 'a' + r + ' ' + r + ' 0 1 0 ' + 2 * r + ' 0a' + r + ' ' + r + ' 0 1 0 ' + -2 * r + ' 0z'; }
    function i(p) { return '<path d="' + p + '" fill="none" stroke="' + K + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'; }
    var A = {
      ses: d('M7 18.500h8L26 9v30l-11-9.500H7z', KR) + l('M32 18q4 6 0 12', AM) + l('M38 12.500q8 11.500 0 23', AM), sesK: d('M4.500 15h12L33 4v40L16.500 33h-12z', KR) + l('M40 17q4 7 0 14', AM),
      muzik: l('M18 34V13l20-4v21', KR, 4.4) + d(c(13.5, 35, 6), AM) + d(c(33.5, 31, 6), AM),
      titresim: d('M18.500 7h11q3.500 0 3.500 3.500v27q0 3.500-3.500 3.500h-11q-3.500 0-3.500-3.500v-27q0-3.500 3.500-3.500z', KR) + i('M21.500 35h5') + l('M8.500 17q-4 7 0 14', AM) + l('M39.500 17q4 7 0 14', AM),
      ad: d('M10 13h28q4 0 4 4v17q0 4-4 4H10q-4 0-4-4V17q0-4 4-4z', KR) + d(c(24, 12.5, 4), KM, 2.8) + i('M14 24.500h20M14 31h12'),
      hesap: d('M24 3.500c4 6 10 8.500 9 16H15c-1-7.500 5-10 9-16z', AM) + d(c(24, 30, 13.5), KOR) + '<circle cx="24" cy="29.500" r="7" fill="#fff" stroke="' + K + '" stroke-width="2.400"/><circle cx="25.800" cy="28.500" r="3.400" fill="' + K + '"/>',
      dil: d('M10 8.500h28q4 0 4 4v16q0 4-4 4H25l-9.500 8.500v-8.500H10q-4 0-4-4v-16q0-4 4-4z', KR) + i('M18.500 27L24 14l5.500 13M20.600 22.800h6.800'),
      nisan: '<path d="M16 32l3-3.400M22 25.200l3-3.400" stroke="' + KR + '" stroke-width="4" stroke-linecap="round"/><g fill="none"><circle cx="32.500" cy="14.500" r="8.500" stroke="' + K + '" stroke-width="9.500"/><circle cx="32.500" cy="14.500" r="8.500" stroke="' + TU + '" stroke-width="4.800"/></g>' + d(c(11.5, 36.5, 7), KOR),
      hayalet: d('M9 41V22a15 15 0 0 1 30 0v19l-5-4.500-5 4.500-5-4.500-5 4.500-5-4.500z', '#dfe6ea') + '<g fill="' + K + '"><circle cx="19" cy="22" r="3"/><circle cx="29" cy="22" r="3"/></g>',
      yazi: d('M5 39L15.500 10h5L31 39h-7l-2-6h-8l-2 6z', KR) + i('M15.500 27h5L18 19z') + d('M28 39l6-17h4l6 17h-5l-1-3h-4l-1 3z', AM, 2.8),
      ekran: l('M8 17V8h9M31 8h9v9M40 31v9h-9M17 40H8v-9', KR, 4.4) + d('M17 17h14v14H17z', TU),
      nasil: d('M24 14Q17 8 6 9v27q11-1 18 5z', KR) + d('M24 14q7-6 18-5v27q-11-1-18 5z', KM) + i('M11.500 17q4 0 7 2M11.500 24.500q4 0 7 2M36.500 17q-4 0-7 2M36.500 24.500q-4 0-7 2'),
      tanitim: d('M24 6a18 18 0 1 0 0 36a18 18 0 0 0 0-36z', KR) + d('M20 16.500v15L32.500 24z', KOR),
      ipucu: d('M13 7h22q3 0 3 3v28q0 3-3 3H13q-3 0-3-3V10q0-3 3-3z', KR) + d(c(24, 19, 6), AM, 2.8) + i('M17 32h14'),
      istat: d('M7 27h9v14H7z', KR) + d('M19.500 17h9v24h-9z', TU) + d('M32 7.500h9V41h-9z', AM),
      yedek: d('M7 27h9q1 5 8 5t8-5h9v9q0 5-5 5H12q-5 0-5-5z', KR) + l('M24 7v15M17 16l7 7 7-7', AM, 4),
      anonim: d('M8 10h32q3 0 3 3v22q0 3-3 3H8q-3 0-3-3V13q0-3 3-3z', KR) + l('M11.500 29l7-7 6 5 11-11', TU, 3.6),
      gizli: d('M24 6l16 5-1 14c-1 8-6 13-15 17-9-4-14-9-15-17L8 11z', TU) + '<circle cx="24" cy="21" r="4" fill="' + K + '"/>' + i('M24 23v7'),
      kosul: d('M12 5h17l8 8v27q0 3-3 3H12q-3 0-3-3V8q0-3 3-3z', KR) + i('M16 19h15M16 26h15M16 33h9') };
    Object.keys(A).forEach(function (a) { O['a-' + a] = '<svg class="tk-ik" viewBox="3 2.500 42 43" aria-hidden="true">' + A[a] + '</svg>'; });
  })();
  (function () { // alt panel ve yan halkalar (js/takim.js, v0.99.161–167): 24 birim, tek kalınlıkta çizgi
    var A = {
      market: '<path d="M5 9.5h14l-1.2 9.6a1.4 1.4 0 0 1-1.4 1.2H7.6a1.4 1.4 0 0 1-1.4-1.2z"/><path d="M8.6 9.5V8a3.4 3.4 0 0 1 6.8 0v1.5"/>',
      dolap: '<path d="M8.6 4.2L3.6 6.8l1.9 4.1 2-.8v9.4h9v-9.4l2 .8 1.9-4.1-5-2.6a3.5 3.5 0 0 1-6.8 0z"/>',
      oyna: '<path d="M8.4 5.2v13.6L19 12z" fill="currentColor"/>',
      kupa: '<path d="M7.6 4.2h8.8v5a4.4 4.4 0 0 1-8.8 0z"/><path d="M7.6 5.8H4.4c0 2.8 1.3 4.4 3.6 4.6M16.4 5.8h3.2c0 2.8-1.3 4.4-3.6 4.6M12 13.6v3.2M8.4 19.8c.3-2 1.6-3 3.6-3s3.3 1 3.6 3z"/>',
      profil: '<circle cx="12" cy="8.2" r="3.9"/><path d="M4.6 20c.6-4 3.4-6.1 7.4-6.1s6.8 2.1 7.4 6.1"/>',
      gunes: '<circle cx="12" cy="12" r="4"/><path d="M12 3.200v2M12 18.800v2M3.200 12h2M18.800 12h2M5.800 5.800l1.400 1.400M16.800 16.800l1.400 1.400M18.200 5.800l-1.400 1.400M7.200 16.800l-1.400 1.400"/>',
      ay: '<path d="M19.600 14.400A8 8 0 0 1 9.600 4.400a8 8 0 1 0 10 10z"/>',
      takvim: '<rect x="5" y="5.200" width="14" height="14.600" rx="2.400"/><path d="M9 3.400v3.400M15 3.400v3.400M8.800 13.200l2.300 2.200 4.200-4.400"/>'
    };
    Object.keys(A).forEach(function (a) { O['p-' + a] = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">' + A[a] + '</svg>'; });
  })();
  // eşya türleri (js/screens.js): kategori şeridi (D edilgen, E seçili) ve Market'in eski küçük simgeleri
  var TK = 'stroke="#1a0f2e" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';
  var TUR_E = {
    karakter: '<path d="M9.4 8.4c.3-2.4 1.4-3.8 2.6-5.4 1.2 1.6 2.3 3 2.6 5.4" fill="#ffb03f" ' + TK + '/><circle cx="12" cy="14.4" r="7" fill="#f26a3a" ' + TK + '/><circle cx="12" cy="13.6" r="3.1" fill="#fff" ' + TK + '/><circle cx="12.7" cy="12.8" r="1.4" fill="#1a1210"/>',
    govde: '<path d="M12 3c3.2 4.4 6 7.4 6 10.8a6 6 0 0 1-12 0C6 10.4 8.8 7.4 12 3z" fill="#5ec8ff" ' + TK + '/><path d="M9.2 14.2a3 3 0 0 0 2.4 2.8" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>',
    bas: '<path d="M5 15.6c0-5 3.2-8.4 7-8.4s7 3.4 7 8.4z" fill="#ff3b4e" ' + TK + '/><rect x="4" y="14.6" width="16" height="4.2" rx="2" fill="#fff" ' + TK + '/><circle cx="12" cy="5.8" r="2.1" fill="#fff" ' + TK + '/>',
    yuz: '<path d="M6.4 11.2L2.6 10M17.6 11.2l3.8-1.2" fill="none" ' + TK + '/><rect x="6.2" y="7.4" width="11.6" height="10" rx="4.4" fill="#2a2140" ' + TK + '/><path d="M8.6 9.4l2.2 0-2 5" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.6" stroke-linecap="round"/>',
    atki: '<path d="M14 12.4l1.2 7.8 3.4-.8-1.6-7.6z" fill="#e2445c" ' + TK + '/><path d="M3.6 8.4c5.4 2.4 11.4 2.4 16.8 0v4.6c-5.4 2.4-11.4 2.4-16.8 0z" fill="#e2445c" ' + TK + '/>',
    kanca: '<path d="M12 3.4v9.8a4.4 4.4 0 1 1-4.4-4.4" fill="none" stroke="#1a0f2e" stroke-width="5" stroke-linecap="round"/><path d="M12 3.4v9.8a4.4 4.4 0 1 1-4.4-4.4" fill="none" stroke="#f6ead2" stroke-width="2.2" stroke-linecap="round"/>',
    ip: '<path d="M3.6 7.4c4.2 0 4.2 4 8.4 4s4.2-4 8.4-4M3.6 14.2c4.2 0 4.2 4 8.4 4s4.2-4 8.4-4" fill="none" stroke="#1a0f2e" stroke-width="4.6" stroke-linecap="round"/><path d="M3.6 7.4c4.2 0 4.2 4 8.4 4s4.2-4 8.4-4M3.6 14.2c4.2 0 4.2 4 8.4 4s4.2-4 8.4-4" fill="none" stroke="#e9dcc0" stroke-width="2.2" stroke-linecap="round"/>',
    iz: '<path d="M3.4 20.4l5-5M6.8 21.6l3-3" stroke="#1a0f2e" stroke-width="4.2" stroke-linecap="round"/><path d="M3.4 20.4l5-5M6.8 21.6l3-3" stroke="#ffe066" stroke-width="2" stroke-linecap="round"/><path d="M14.6 3L16.15 7.47 20.88 7.56 17.11 10.42 18.48 14.94 14.6 12.24 10.72 14.94 12.09 10.42 8.32 7.56 13.05 7.47z" fill="#ffe066" ' + TK + '/>',
    alev: '<path d="M12 2.8c2.8 3.6 5.6 6 5.6 9.8A5.6 5.6 0 0 1 6.4 12.6c0-2.6 1.8-4.4 2.8-5.8.3 2 1.1 3 2.2 3.6C11.6 7.8 11.3 5.2 12 2.8z" fill="#ff7a2f" ' + TK + '/><path d="M12 13c1.2 1.3 2 2.3 2 3.5a2 2 0 0 1-4 0c0-1.2.8-2.2 2-3.5z" fill="#ffe066"/>',
    cerceve: '<rect x="3.6" y="3.6" width="16.8" height="16.8" rx="5" fill="#8fd6ff" ' + TK + '/><rect x="7.4" y="7.4" width="9.2" height="9.2" rx="3" fill="#241d3a" stroke="#1a0f2e" stroke-width="1.6"/>',
    rozet: '<path d="M8.4 15.6l-1.6 6 3-1.4 2.2 2 .4-6.4M15.6 15.6l1.6 6-3-1.4" fill="#3b4fc4" ' + TK + '/><path d="M12 2.6l7 4v8l-7 4-7-4v-8z" fill="#ffcf3f" ' + TK + '/>'
  };
  var TUR_D = {
    karakter: '<circle cx="12" cy="14" r="7"/><circle cx="12" cy="13.4" r="2.6"/><path d="M10 7.6c.4-1.8 1-3 2-4.4 1 1.4 1.6 2.6 2 4.4"/>',
    govde: '<path d="M12 3c3.2 4.4 6 7.4 6 10.8a6 6 0 0 1-12 0C6 10.4 8.8 7.4 12 3z"/>', bas: '<path d="M5 15.6c0-5 3.2-8.4 7-8.4s7 3.4 7 8.4M4.4 15.6h15.2v3H4.4z"/>',
    yuz: '<rect x="6.2" y="7.4" width="11.6" height="10" rx="4.4"/><path d="M6.2 11L2.6 10M17.8 11l3.6-1"/>', atki: '<path d="M3.6 8.4c5.4 2.4 11.4 2.4 16.8 0v4.6c-5.4 2.4-11.4 2.4-16.8 0zM14.4 13.6l1 6.4 2.8-.6-1.2-6.4"/>',
    kanca: '<path d="M12 3.4v9.8a4.4 4.4 0 1 1-4.4-4.4"/>', ip: '<path d="M3.6 7.4c4.2 0 4.2 4 8.4 4s4.2-4 8.4-4M3.6 14.2c4.2 0 4.2 4 8.4 4s4.2-4 8.4-4"/>',
    iz: '<path d="M3.4 20.4l5-5M6.8 21.6l3-3M14.6 3L16.15 7.47 20.88 7.56 17.11 10.42 18.48 14.94 14.6 12.24 10.72 14.94 12.09 10.42 8.32 7.56 13.05 7.47z"/>',
    alev: '<path d="M12 2.8c2.8 3.6 5.6 6 5.6 9.8A5.6 5.6 0 0 1 6.4 12.6c0-2.6 1.8-4.4 2.8-5.8.3 2 1.1 3 2.2 3.6C11.6 7.8 11.3 5.2 12 2.8z"/>',
    cerceve: '<rect x="3.6" y="3.6" width="16.8" height="16.8" rx="5"/><rect x="7.6" y="7.6" width="8.8" height="8.8" rx="2.6"/>', rozet: '<path d="M12 2.6l7 4v8l-7 4-7-4v-8z"/>'
  };
  var TUR_IK = {
    karakter: '<circle cx="12" cy="13" r="8" fill="#ff7a2f"/><circle cx="12" cy="12" r="3.2" fill="#fff"/><circle cx="12.6" cy="12.4" r="1.5" fill="#15112a"/>',
    govde: '<path d="M12 3c3 4.5 6 7.6 6 11a6 6 0 0 1-12 0c0-3.4 3-6.5 6-11z" fill="#5ec8ff"/><path d="M9 14a3 3 0 0 0 3 3" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
    bas: '<path d="M4 16c0-5 3.6-9 8-9s8 4 8 9z" fill="#9b6bff"/><rect x="2.5" y="15" width="19" height="3.4" rx="1.6" fill="#9b6bff"/>',
    yuz: '<circle cx="8" cy="12" r="3.6" fill="none" stroke="#fff4dc" stroke-width="2.2"/><circle cx="16" cy="12" r="3.6" fill="none" stroke="#fff4dc" stroke-width="2.2"/><path d="M11.6 12h.8" stroke="#fff4dc" stroke-width="2.2"/>',
    atki: '<path d="M5 5c4 2 10 2 14 0v4c-4 2-10 2-14 0z" fill="#ff6fa8"/><path d="M13 9l2 10h-4l1-10z" fill="#ff6fa8"/>',
    kanca: '<path d="M12 3v10a4 4 0 1 1-4-4" fill="none" stroke="#fff4dc" stroke-width="2.4" stroke-linecap="round"/>',
    ip: '<path d="M5 6c4 0 4 4 7 4s3-4 7-4M5 12c4 0 4 4 7 4s3-4 7-4" fill="none" stroke="#efe2c4" stroke-width="2.4" stroke-linecap="round"/>',
    iz: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" fill="#ffe066"/><circle cx="18" cy="18" r="1.6" fill="#ffe066"/>',
    alev: '<path d="M12 3c2.5 3.5 5 5.8 5 9.5A5 5 0 0 1 7 12.5C7 10 8.6 8.4 9.6 7c.3 1.8 1 2.8 2 3.3C11.6 7.6 11.4 5.4 12 3z" fill="#ff7a2f"/>'
  };
  // Kombo izi: fırlayan nokta ve üç kısa iz
  TUR_D.kombo = '<circle cx="15.6" cy="8" r="4"/><path d="M10 11.4L4.6 16.8M12.6 14L8 19.4M8.6 8.6L5 11.8"/>'; TUR_E.kombo = '<circle cx="15.6" cy="8" r="4.6" fill="#ffb03f" ' + TK + '/><path d="M10 11.4L4.6 16.8M12.6 14L8 19.4M8.6 8.6L5 11.8" fill="none" stroke="#ffe08a" stroke-width="2.4" stroke-linecap="round"/>';
  var YILDIZ_YOL = 'M12 2.6l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z';
  // Aile seçimi: tek yer. Aynı ad iki aileden birini döndürür; 'eski' çizimler anahtarsız oyunun görünüşüdür, silinmez.
  var AILE = typeof window !== 'undefined' && window.KuyuGorunum && window.KuyuGorunum.takim ? 'c' : 'eski';
  // v0.99.195 (Görev 96): Fener'de para, sekme ve kısayol simgeleri de bu aileden; çengele asılı eski çizimleri kalktı (?cila=0'da ve koşu içinde durur)
  var FEN = AILE !== 'c' && typeof window !== 'undefined' && !!(window.KuyuGorunum && window.KuyuGorunum.cila);
  // ---------- v0.99.168 (Görev 73, Törehan 24/12/2026: "C · Kuyudan") · Askıda takımının simge ailesi ----------
  // Her simge oyunun parçalarından kurulur: halka, kanca, ip, düğüm, tahta. 48'lik ızgara, tek renk + en çok bir vurgu, koyu kontur.
  // Yalnız ?takim=1. Aile tek yerde seçilir (AILE); aynı ad iki ailede de vardır. CK: 20 px ve altı için sadeleştirilmiş ikinci çizim;
  // CK'de olmayan simgenin küçüğü, .ay sınıflı ayrıntıları atılmış hâlidir.
  // Çizimler sayfada bir kez durur (sembol), her simge onu <use> ile gösterir: eski görünüşlerin ".x svg path" renk kuralları içine işlemez.
  var DOLGU = FEN && !/[?&]dolgu=0(&|$)/.test(location.search); // v0.99.197: ana ekran kısayolları ve alt sekme dolgulu renkli; ?dolgu=0 eski çizgi hâli (karşılaştırma)
  var CT = { k: '#160c18', krem: '#f8ead0', kemik: '#cdbda2', bakir: '#d9924b', oyuk: '#6b3416', kor: '#ff7f33', amber: '#ffb648', ates: '#e8f27c', altin: '#f5b93f', buz: '#a9e2f5', lila: '#c9b3ff', yesil: '#a6d96c', su: '#6fd3d0' };
  var CC = AILE !== 'c' && !FEN ? null : (function () {
    var KR = CT.krem, BK = CT.bakir, KO = CT.kor, AM = CT.amber, k = CT.k, KAD = 'var(--ik-kademe, ' + CT.bakir + ')', LV = 'var(--ik-levha, ' + CT.bakir + ')', BOS = '#c2a482'; // üç renk yerinden gelir (css/takim.css): başarımın kademesi, Oyna'nın ve video levhasının zemini
    function n(x) { return +x.toFixed(2); }
    function hat(d, r, w, dis) { return '<g fill="none"><path d="' + d + '" stroke="' + k + '" stroke-width="' + (w + (dis || 5)) + '"/><path d="' + d + '" stroke="' + r + '" stroke-width="' + w + '"/></g>'; } // ip, halka, kanca
    function dolu(d, r, w) { return '<path d="' + d + '" fill="' + r + '" stroke="' + k + '" stroke-width="' + (w || 3) + '"/>'; } // tahta, kumaş
    function leke(d, r) { return '<path d="' + d + '" fill="' + (r || k) + '"/>'; }
    function iz(d, r, w) { return '<path d="' + d + '" fill="none" stroke="' + (r || CT.oyuk) + '" stroke-width="' + (w || 3) + '"/>'; }
    function ay(s) { return s.replace(/<(path|g)/, '<$1 class="ay"'); } // küçük boyda çizilmeyen ayrıntı
    function yuv(x, y, r) { return daire(x, y, r); }
    function hlk(x, y, r, w, renk) { return hat(yuv(x, y, r), renk || BK, w || 4); }
    function isin(x, y, a, b, s, bas) { var d = '', i, t; for (i = 0; i < s; i++) { t = i * 2 * Math.PI / s + (bas || 0); d += 'M' + n(x + a * Math.cos(t)) + ' ' + n(y + a * Math.sin(t)) + 'L' + n(x + b * Math.cos(t)) + ' ' + n(y + b * Math.sin(t)); } return d; }
    function yildiz(x, y, r, ic, u) { var d = '', i, t, q; u = u || 5; for (i = 0; i < 2 * u; i++) { t = -Math.PI / 2 + i * Math.PI / u; q = i % 2 ? r * ic : r; d += (i ? 'L' : 'M') + n(x + q * Math.cos(t)) + ' ' + n(y + q * Math.sin(t)); } return d + 'Z'; }
    function disli(x, y, a, b, s) { var d = '', i, t, h = Math.PI / s; for (i = 0; i < s; i++) { t = i * 2 * h - Math.PI / 2; [[b, -h * 0.62], [a, -h * 0.4], [a, h * 0.4], [b, h * 0.62]].forEach(function (p) { d += (d ? 'L' : 'M') + n(x + p[0] * Math.cos(t + p[1])) + ' ' + n(y + p[0] * Math.sin(t + p[1])); }); } return d + 'Z'; }
    function kar(x, y, r, dal, s) { var d = '', i; for (i = 0; i < 6; i++) { var a = i * Math.PI / 3 - Math.PI / 2, u = r * 0.34; d += 'M' + x + ' ' + y + 'L' + n(x + r * Math.cos(a)) + ' ' + n(y + r * Math.sin(a)); if (s) [-1, 1].forEach(function (q) { var p = x + r * dal * Math.cos(a), v = y + r * dal * Math.sin(a), b = a + q * 0.86; d += 'M' + n(p) + ' ' + n(v) + 'L' + n(p + u * Math.cos(b)) + ' ' + n(v + u * Math.sin(b)); }); } return d; }
    var CIRA = 'M25 3c2 5.500 12.500 10.500 12.500 24.500a13.500 13.500 0 0 1-27 0C10.500 17 21 13.500 25 3z', DAMLA = 'M24 4c6.500 8.500 13.500 15 13.500 24.500a13.500 13.500 0 0 1-27 0C10.500 19 17.500 12.500 24 4z', KANCA = 'M28 16v15a9.500 9.500 0 1 1-19 0l5-5';
    var KALKAN = 'M24 4.500l16.500 5.500-1 14.500c-1 9-6.500 14.500-15.500 19-9-4.500-14.500-10-15.500-19L7.500 10z', KULP = 'M13 10H6.500q0 10.500 9.500 12.500M35 10h6.500q0 10.500-9.500 12.500', OYNA = 'M12.500 8.500q0-3.700 3.200-1.900l24 14.700q3 2 0 4l-24 15.200q-3.200 1.800-3.200-1.900z';
    var C = {
      // para, yıldız, kilit
      ates: hat('M21.500 17C16 5 4 5 5 12s11 9 16.500 5M26.500 17C32 5 44 5 43 12s-11 9-16.500 5', KR, 4) + dolu('M18 12q0-5 6-5t6 5v11H18z', BK) + dolu('M14.500 22.500h19c3.500 9.500-.500 21-9.500 21s-13-11.500-9.500-21z', CT.ates),
      altin: dolu(yuv(24, 24, 20), CT.altin) + ay(iz(yuv(24, 24, 14.5), '#a8661e', 2.4)) + '<path d="M17.500 17.500h13v13h-13z" fill="' + k + '" stroke="' + k + '" stroke-width="2"/>',
      yildiz: dolu(yildiz(24, 25.5, 20, 0.5), AM, 3.4) + ay(iz(isin(24, 25.5, 5, 11, 5, -Math.PI / 2), '#d98a2c', 2)),
      yildizBos: '<path d="' + yildiz(24, 25.5, 18.5, 0.5) + '" stroke="' + BOS + '" stroke-width="3.400"/>', // kazanılmamış: içi boş, yalnız kenar (v0.99.169)
      kilit: hat('M14.500 23v-6.500a9.500 9.500 0 0 1 19 0V23', KR, 4.4) + dolu('M9.500 21h29q2.500 0 2.500 2.500v17q0 3.500-3.500 3.500h-27Q7 44 7 40.500v-17Q7 21 9.500 21z', BK) + leke('M24 26.500a4 4 0 0 1 2.200 7.300V39h-4.400v-5.200a4 4 0 0 1 2.200-7.300z'),
      // zaman, ödül, sezon
      saat: dolu('M12 8h24q1 10.500-8.500 16 9.500 5.500 8.500 16H12q-1-10.500 8.500-16Q11 18.500 12 8z', KR) + leke('M15.500 38.500q.5-8.500 8.500-9.500 8 1 8.500 9.500zM18 15h12q-1.500 4.500-6 6.800-4.500-2.300-6-6.800z', KO) + dolu('M8 4h32v6.500H8zM8 37.500h32V44H8z', BK),
      kutu: dolu('M5 23v-3Q5 7 18 7h12q13 0 13 13v3z', BK) + dolu('M5 22h38v17.500q0 3.500-3.500 3.500h-31Q5 43 5 39.500z', BK) + ay(iz('M12.500 11.500V22M35.500 11.500V22M12.500 24.500V41M35.500 24.500V41', CT.oyuk, 2.4)) + dolu('M18.500 17.500h11v10.500q0 4-5.500 4t-5.500-4z', KR) + ay(leke(yuv(24, 24.5, 2.2))),
      fener: hat('M16.500 12a7.500 7.500 0 0 1 15 0', KR, 3) + dolu('M12.500 18h23v19h-23z', '#ffeabb') + leke('M24 19.500c4.500 5 6 7.500 6 10.500a6 6 0 0 1-12 0c0-3 1.500-5.500 6-10.500z', KO) + dolu('M14 11.500h20l5 7.500H9zM9.500 36.500h29V44h-29z', BK),
      kar: hat(kar(24, 24, 18.5, 0.58, true), CT.buz, 3.4),
      ors: dolu('M4 19h10v-3h29q-1 9-11 11v4l6 5v7H12v-7l6-5v-4Q7 26 4 19z', KR) + dolu(yildiz(26, 7.5, 6.5, 0.42, 4), KO, 2.4),
      cicek: dolu('M24 21.9L31.2 12.7L24 3.5L16.8 12.7zM25.8 23L37.4 24.6L41.8 13.8L30.2 12.1zM25.8 25L30.2 35.9L41.8 34.2L37.4 23.4zM24 26.1L16.8 35.3L24 44.5L31.2 35.3zM22.2 25L10.6 23.4L6.2 34.3L17.8 35.9zM22.2 23L17.8 12.1L6.2 13.7L10.6 24.6z', CT.lila, 2.8) + dolu(yuv(24, 24, 5.2), AM, 2.4),
      calarsaat: dolu('M8.500 17.500A8 8 0 0 1 20 7.500zM39.500 17.500A8 8 0 0 0 28 7.500z', '#5cc4ad') + hat('M14 38l-4.500 6.500M34 38l4.500 6.500', '#e3b04b', 4) + dolu(yuv(24, 27, 16), '#e3b04b') + leke(yuv(24, 27, 10.5), KR) + iz('M24 20v7l5 4', k, 3.4),
      petek: dolu('M15.0 3.8L24.5 9.3L24.5 20.3L15.0 25.8L5.5 20.3L5.5 9.3z', '#ffc233') + dolu('M33.6 3.8L43.1 9.3L43.1 20.3L33.6 25.8L24.1 20.3L24.1 9.3z', KR) + dolu('M24.3 20.2L33.8 25.7L33.8 36.7L24.3 42.2L14.8 36.7L14.8 25.7z', '#d98a1c'),
      video: hat('M11 17L24 5.500 37 17', KR, 3.4) + dolu('M4 16h40v27.500H4z', LV) + dolu('M19 22v16l14-8z', KR, 2.6),
      // alt panel ve yan halkalar
      oyna: dolu(OYNA, 'var(--ik-oyna, ' + KO + ')') + ay(iz('M17.500 14.500v13', '#ffd9b8', 2.6)),
      market: dolu('M8.500 15.500h31l3.500 25q.500 3.500-3 3.500H8q-3.500 0-3-3.500z', KR) + hat('M16.500 24v-9.500a7.500 7.500 0 0 1 15 0V24', BK, 3.4, 4.6),
      dolap: hat('M24 14v-3.500a3.600 3.600 0 1 0-3.600-3.600', BK, 3) + dolu('M16.500 12L4 19l5.500 10 4.500-2v17h20V27l4.500 2L44 19l-12.500-7q-1.500 5.500-7.500 5.500T16.500 12z', KR) + ay(leke('M15.500 32.500h17v5h-17z', BK)),
      kupa: hat(KULP, KR, 3.4) + dolu('M11 5h26v13q0 13-13 13T11 18z', BK) + dolu('M20.500 30h7v7q7.500.500 7.500 7H13q0-6.500 7.500-7z', BK) + ay(iz('M17.500 10v8q0 4.500 3 7', '#ffd9a6', 2.6)),
      profil: dolu('M5.500 44q0-16 18.500-16t18.500 16z', BK) + dolu(yuv(24, 15.5, 10.8), KR),
      gunes: '<path d="' + isin(24, 24, 18, 20.4, 8) + '" stroke="' + k + '" stroke-width="8.600"/><path d="' + isin(24, 24, 18, 20.4, 8) + '" stroke="' + KR + '" stroke-width="4.200"/>' + dolu(yuv(24, 24, 11), AM),
      ay: dolu('M29.500 5A20 20 0 1 0 43 31.500 16.500 16.500 0 0 1 29.500 5z', KR) + dolu(yildiz(37.5, 13, 7.6, 0.42, 4), AM, 2.4),
      takvim: dolu('M9.500 9h29q3.500 0 3.500 3.500v27q0 3.500-3.500 3.500h-29Q6 43 6 39.500v-27Q6 9 9.500 9z', KR) + hat('M15.500 13V5.500M32.500 13V5.500', BK, 3.6) + iz('M14.500 28l7 6.500 12.500-14', '#b4581c', 5.4),
      // madalya, sonuç kartı
      kanca: hat(KANCA, KR, 4.8) + hlk(28, 9.5, 5, 3.6),
      akis: hlk(16, 24, 10.5, 4.8) + hlk(32, 24, 10.5, 4.8, KR) + '<path d="M21 14.800a10.500 10.500 0 0 1 5.400 8.200" fill="none" stroke="' + k + '" stroke-width="9.600"/><path d="M19 14a10.500 10.500 0 0 1 7.400 11.500" fill="none" stroke="' + BK + '" stroke-width="4.800"/>',
      tik: hat('M9 25.500l10 10L39.500 13', CT.yesil, 6.4),
      hiz: hat('M9 25L24 10l15 15', KR, 5.6) + hat('M9 40L24 25l15 15', BK, 5.6),
      metre: hat('M10 7h28', BK, 5) + hat('M24 43V20M13 29l11-11 11 11', KR, 5),
      tam: hlk(24, 24, 16, 5.6) + dolu(yuv(24, 24, 6.8), KR, 2.6),
      basarim: dolu('M15 26L9.500 44.500l8.500-2.500 6 4 6-4 8.500 2.500L33 26z', KR) + dolu(yuv(24, 18, 14.5), KAD) + leke(yildiz(24, 18.5, 8.6, 0.48), '#ffe3b8'),
      // düğme simgeleri
      ayar: '<path d="' + disli(24, 24, 20.5, 14.5, 8) + 'M31.500 24a7.500 7.500 0 1 0-15 0a7.500 7.500 0 1 0 15 0z" fill="' + KR + '" fill-rule="evenodd" stroke="' + k + '" stroke-width="3"/>',
      geri: hat('M30 9L15 24l15 15', KR, 5.6),
      bastan: hat('M37.500 26A13.500 13.500 0 1 1 32 13.500', KR, 5) + dolu('M27.500 17.500L40 19V6z', BK),
      ev: dolu('M10 21h28v22.500H10z', KR) + leke('M19.500 43.500V32q0-4 4.500-4t4.500 4v11.500z') + hat('M6 24L24 8l18 16', BK, 5),
      kalem: dolu('M5.500 42.500l3-12L31 8q2-2 4 0l5 5q2 2 0 4L17.500 39.500z', BK) + dolu('M5.500 42.500l3-12 9 9z', KR) + ay(iz('M27.500 13.500l7 7', CT.oyuk, 2.6)),
      yukari: hat('M10 31l14-14 14 14', KR, 5.6),
      yeni: dolu('M24 3.500q2.500 18 20.500 20.500-18 2.500-20.500 20.500Q21.500 26.500 3.500 24 21.500 21.500 24 3.500z', KR),
      degis: hat('M8 16.500h29M29 8l8.500 8.500L29 25', KR, 4.2) + hat('M40 33.500H11M19 25l-8.500 8.500L19 42', BK, 4.2),
      arkadas: dolu('M23 42q0-12.500 11-12.500T45 42z', BK) + dolu(yuv(34, 20, 7.5), BK) + dolu('M3 43q0-15 14.500-15T32 43z', KR) + dolu(yuv(17.5, 15.5, 9), KR),
      // harita
      tac: dolu('M8 37L4.500 13l10.500 9L24 8l9 14 10.500-9L40 37z', AM) + dolu('M7.500 35.500h33V42h-33z', KR) + ay(leke(yuv(24, 28, 3), CT.oyuk)),
      tacBos: '<path d="M8 40L4.500 13l10.500 9L24 8l9 14 10.500-9L40 40z" stroke="' + BOS + '" stroke-width="3.400"/>', // kazanılmamış: boş yıldız gibi yalnız kenar (v0.99.170)
      kagit: dolu('M10 8q0-4 4-4h24q-3 1-3 5v30q0 5-4.500 5H8.500q3.500-1 3.500-5z', KR) + iz('M18 15.500h11M18 23.500h11M18 31.500h7', '#b4581c', 3.4),
      su: dolu(DAMLA, CT.su) + ay(iz('M17 29q.5 6 6 7.500', '#e7fbf8', 3)),
      kuyu: hat('M12 26V13M36 26V13', KR, 3.4) + dolu('M5 15.500L24 4l19 11.500z', BK) + dolu('M7 26h34v17.500H7z', KR) + ay(iz('M7.500 34.500h33M18 26.500v8M30 26.500v8M24 34.500v8.500', '#8d7753', 2.4)),
      // eşya türleri
      karakter: dolu(CIRA, KO) + dolu(yuv(24, 28, 7.6), KR, 2.6) + leke(yuv(25.5, 27.5, 3.6)),
      renk: dolu('M24 6C12 6 4 14 4 24.500S12.500 42 22 42c4 0 5-2.500 3.500-5.500-1.500-3.500 1-6.500 5-6.500H37c5 0 7-3 7-7C44 13 35.500 6 24 6z', KR) + leke(yuv(13.5, 24, 3.4) + yuv(20, 15, 3.4) + yuv(30.5, 14.500, 3.4)) + leke(yuv(37, 21, 3.6), KO) + ay(leke(yuv(15.5, 32.5, 2.8))),
      bas: dolu('M11 33V24Q11 9 24 9t13 15v9z', KR) + leke('M12.500 25.500h23V32h-23z', BK) + dolu('M4 32h40q0 8-7 8H11q-7 0-7-8z', KR),
      yuz: hat('M6 17L3.500 12.500M42 17l2.500-4.500', BK, 3.4) + dolu('M5.500 16h37q2.500 0 2 3.500-1.500 14.500-11 14.500-6.500 0-9.500-8.500-3 8.500-9.500 8.500-9.500 0-11-14.500-.5-3.500 2-3.500z', KR) + leke('M9.500 20h9.500q.5 9.500-4.500 9.500-4 0-5-9.500zM29 20h9.500q-1 9.500-5 9.500-5 0-4.500-9.500z'),
      atki: dolu('M27 20l11 20-9 4-9-21z', KR) + leke('M33 36.500l3-1.500 2.500 5-5 2.200z', BK) + dolu('M5 9q19 8 38 0v11.500q-19 8-38 0z', KR) + leke('M12 12.500l4.500 1.200v9L12 21.500zM31.500 13.700l4.500-1.200v9l-4.500 1.200z', BK),
      ip: hat('M5 15c9.500 0 9.500 9 19 9s9.500-9 19-9', KR, 5) + hat('M5 31c9.500 0 9.500 9 19 9s9.500-9 19-9', BK, 5),
      iz: hat('M6 42l12-12M6 27l6-6M21 42l6-6', KR, 3.6) + dolu(yildiz(30, 18, 14.5, 0.48), AM),
      kombo: hat('M5.500 42.500l12-12M5.500 28l6.500-6.500M20 42.500l6.500-6.500', KR, 3.6) + hlk(31, 17, 8.8, 5),
      alev: dolu('M25 3.500c2 7.500 13 12 13 24.500a14 14 0 0 1-28 0c0-6.500 3.500-10 6-13 .800 4 2.500 6.500 5 7.500 0-8 .500-13.500 4-19z', KO) + leke('M24.500 25c3.500 4 5.500 6 5.500 9a5.700 5.700 0 0 1-11.400 0c0-3 2.400-5 5.900-9z', '#ffd98c'),
      cerceve: '<path d="M10 5h28q5 0 5 5v28q0 5-5 5H10q-5 0-5-5V10q0-5 5-5zM15 15v18h18V15z" fill="' + BK + '" fill-rule="evenodd" stroke="' + k + '" stroke-width="3"/>' + ay(iz('M9 9l4 4M39 9l-4 4M9 39l4-4M39 39l-4-4', CT.oyuk, 2.4)),
      rozet: dolu('M24 4l17.500 10v20L24 44 6.500 34V14z', BK) + dolu('M24 13.500l9 5.200v10.600l-9 5.200-9-5.200V18.700z', KR, 2.6),
      // ayarlar
      ses: dolu('M5 18.500h8.500L25 8v32l-11.500-10.500H5z', KR) + hat('M31.500 18q4 6 0 12M37.500 12q8 12 0 24', BK, 3.6),
      sesK: dolu('M5 18.500h8.500L25 8v32l-11.500-10.500H5z', KR) + hat('M32 18.500l10.500 11M42.500 18.500L32 29.500', BK, 3.6),
      muzik: hat('M18 34V13l20-4v21', KR, 4.4) + dolu(yuv(13.5, 35, 6.2), BK) + dolu(yuv(33.5, 31, 6.2), BK),
      titresim: dolu('M18.500 5h11q3.500 0 3.500 3.500v31q0 3.500-3.500 3.500h-11q-3.500 0-3.500-3.500v-31Q15 5 18.500 5z', KR) + iz('M21.500 37h5', k, 3) + hat('M8 16.500q-4 7.500 0 15M40 16.500q4 7.500 0 15', BK, 3.6),
      ad: hat('M16 15l8-9 8 9', KR, 3) + dolu('M9 14h30q4 0 4 4v18q0 4-4 4H9q-4 0-4-4V18q0-4 4-4z', BK) + iz('M13 24h22M13 32h13', KR, 3.4),
      dil: dolu('M10 6h28q4 0 4 4v19q0 4-4 4H25.500L15 43V33h-5q-4 0-4-4V10q0-4 4-4z', KR) + iz('M17.500 27L24 12.500 30.500 27M20 22.500h8', '#b4581c', 3.6),
      nisan: '<path d="M16 32.500l3.500-4M23 24.500l3.500-4" stroke="' + KR + '" stroke-width="4.200"/>' + hlk(33, 14, 8.5, 5) + dolu(yuv(11, 37.5, 6.6), KR),
      hayalet: dolu('M8.500 42V22a15.500 15.500 0 0 1 31 0v20l-5.200-4.500-5.200 4.500-5.100-4.500-5.100 4.500-5.200-4.500z', KR) + leke(yuv(18.5, 22, 3.2) + yuv(29.5, 22, 3.2)),
      yazi: dolu('M4 39L14.500 9h6L31 39h-7l-2-6h-9l-2 6zM15 27.500h5L17.500 19z', KR) + dolu('M28.500 40l5.500-17h4.500L44 40h-5l-1-3.500h-3.500l-1 3.500z', BK),
      ekran: hat('M7 17V7h10M31 7h10v10M41 31v10H31M17 41H7V31', KR, 4.6) + dolu('M17.500 17.500h13v13h-13z', BK),
      nasil: dolu('M24 14Q17 7.500 5 8.500V37q12-1 19 5.500Q31 36 43 37V8.500Q31 7.500 24 14z', KR) + iz('M24 15v26', k, 3) + ay(iz('M11 17.500q4.500 0 7.500 2M11 26q4.500 0 7.500 2M37 17.500q-4.500 0-7.500 2M37 26q-4.500 0-7.500 2', '#b4581c', 3)),
      tanitim: hlk(24, 24, 17, 4.6) + dolu('M19 14.500v19L34 24z', KR, 2.6),
      ipucu: dolu('M24 4a14.500 14.500 0 0 1 8 26.600V35H16v-4.400A14.500 14.500 0 0 1 24 4z', AM) + ay(iz('M20 21l4 4 4-4M24 25v8', '#8a4a12', 2.4)) + dolu('M16.500 34h15v5.500q0 4.500-7.500 4.500t-7.500-4.500z', KR),
      istat: dolu('M5.500 28h10v15h-10z', KR) + dolu('M19 17h10v26H19z', KR) + dolu('M32.500 5.500h10V43h-10z', BK),
      yedek: dolu('M5 27h10q1 6 9 6t9-6h10v12q0 4-4 4H9q-4 0-4-4z', BK) + hat('M24 6v16M16 15.500l8 8 8-8', KR, 4.4),
      anonim: dolu('M9 8h30q4 0 4 4v24q0 4-4 4H9q-4 0-4-4V12q0-4 4-4z', KR) + iz('M12 30l7.500-8 6 5.500L36 16.500', '#b4581c', 4.4),
      gizli: dolu(KALKAN, BK) + leke('M24 15a5 5 0 0 1 2.500 9.300V32h-5v-7.700A5 5 0 0 1 24 15z')
    };
    // Görev 97: hız göstergesi (en yüksek hız) ve rüzgâr (rüzgâr şeridi)
    C.olcer = dolu('M4 35a20 20 0 1 1 40 0q0 4.500-4.500 4.500h-31Q4 39.500 4 35z', KR) + iz('M10.500 32a13.500 13.500 0 0 1 21.500-10.500', BK, 5) + iz('M24 34L34.500 21', k, 6.400) + iz('M24 34L34.500 21', KO, 3) + leke(yuv(24, 34, 4.400));
    C.ruzgar = hat('M5 18h22a6 6 0 1 0-5.500-8.500', KR, 4.4) + hat('M5 27h32.500a5.500 5.500 0 1 0-5-7.800', BK, 4.4) + hat('M10 36h17.500a4.600 4.600 0 1 1-4.300 6.200', KR, 4.4);
    C.hesap = C.karakter;
    // 20 px ve altı: daha az parça, daha kalın çizgi
    var CK = {
      yildizBos: '<path d="' + yildiz(24, 25.5, 18, 0.52) + '" stroke="' + BOS + '" stroke-width="5.200"/>',
      tacBos: '<path d="M9 39L6 14.500l9.500 8L24 10l8.500 12.500 9.500-8L39 39z" stroke="' + BOS + '" stroke-width="5.200"/>',
      karakter: dolu(CIRA, KO, 3.6) + leke(yuv(24, 28, 9.4), KR) + leke(yuv(25.5, 28, 4.8)),
      ates: hat('M20.500 16C15 5 4 6 5 12.500s10 8 15.500 3.500M27.500 16C33 5 44 6 43 12.500s-10 8-15.500 3.500', KR, 4.600) + dolu('M14 19.500h20c3.500 10-.500 24-10 24s-13.500-14-10-24z', CT.ates, 3.6),
      altin: dolu(yuv(24, 24, 19.5), CT.altin, 4) + '<path d="M17 17h14v14H17z" fill="' + k + '"/>',
      yildiz: dolu(yildiz(24, 25.5, 20.5, 0.54), AM, 3.6),
      kilit: hat('M15 23v-6.500a9 9 0 0 1 18 0V23', KR, 5) + dolu('M9 21h30q2.500 0 2.500 2.500V40q0 4-4 4h-27q-4 0-4-4V23.500Q6.500 21 9 21z', BK, 3.6) + leke('M21 27h6v12h-6z'),
      saat: dolu('M12 8h24q1 10.500-7.500 16 8.500 5.500 7.500 16H12q-1-10.500 7.500-16Q11 18.500 12 8z', KR, 3.6) + leke('M15.500 38.500Q17 30 24 28.500q7 1.500 8.500 10z', KO) + dolu('M7 3.500h34v7H7zM7 37.500h34v7H7z', BK, 3.6),
      kutu: dolu('M4 22Q4 6 19 6h10q15 0 15 16z', BK, 3.6) + dolu('M4 22h40v17.500q0 4-4 4H8q-4 0-4-4z', BK, 3.6) + dolu('M17.500 17h13v13.500h-13z', KR, 3.6),
      fener: hat('M15.500 11a8.500 7 0 0 1 17 0', KR, 3.6) + dolu('M11.500 17h25v21h-25z', KO, 3.6) + leke('M24 20.500q5 5.500 5 9a5 5 0 0 1-10 0q0-3.500 5-9z', '#ffeabb') + dolu('M10 10.500h28v7.500H10zM8 37h32v7H8z', BK, 3.6),
      kar: hat(kar(24, 24, 18, 0.62, true), CT.buz, 4.4, 4.6),
      ors: dolu('M3 18h11v-4h31q-1 11-12 13v3l6 5v9H10v-9l6-5v-3Q6 27 3 18z', KR, 3.6) + leke(yuv(27, 6, 4.4), KO),
      cicek: dolu('M24 21.8L32.6 11.9L24 2L15.4 11.9zM25.9 22.9L38.8 25.4L43.1 13L30.2 10.5zM25.9 25.1L30.2 37.5L43.1 35L38.8 22.6zM24 26.2L15.4 36.1L24 46L32.6 36.1zM22.1 25.1L9.2 22.6L4.9 35L17.8 37.5zM22.1 22.9L17.8 10.5L4.9 13L9.2 25.4z', CT.lila, 3.4) + leke(yuv(24, 24, 5.6), AM),
      calarsaat: dolu('M6.500 18A9 9 0 0 1 20 5.500zM41.500 18A9 9 0 0 0 28 5.500z', '#5cc4ad', 3.6) + hat('M13.500 38.500l-4 5.500M34.500 38.500l4 5.500', '#e3b04b', 4.6) + dolu(yuv(24, 26.5, 17), '#e3b04b', 3.6) + leke(yuv(24, 26.5, 11.5), KR) + iz('M24 18.500v8h6', k, 4.8),
      petek: dolu('M14.4 2.4L24.6 8.3L24.6 20.1L14.4 26.0L4.2 20.1L4.2 8.3z', '#ffc233', 3.8) + dolu('M34.0 2.4L44.2 8.3L44.2 20.1L34.0 26.0L23.8 20.1L23.8 8.3z', KR, 3.8) + dolu('M24.2 20.2L34.4 26.1L34.4 37.9L24.2 43.8L14.0 37.9L14.0 26.1z', '#d98a1c', 3.8),
      market: dolu('M8 16h32l3.500 24q.5 4-3.500 4H8q-4 0-3.500-4z', KR, 3.6) + hat('M16 25V14.500a8 8 0 0 1 16 0V25', BK, 4.2),
      dolap: dolu('M16 6L3 14l6 11.500 4.500-2V43h21V23.500l4.500 2L45 14 32 6q-1.500 6.500-8 6.500T16 6z', KR, 3.6) + leke('M15.500 30h17v6.500h-17z', BK),
      hiz: hat('M9 24.500L24 9.500l15 15', KR, 7) + hat('M9 41L24 26l15 15', BK, 7),
      basarim: dolu('M14 26L10 45l14-6.500L38 45l-4-19z', KR, 3.6) + dolu(yuv(24, 18, 14.5), KAD, 3.6) + leke(yuv(24, 18, 5.5), '#ffe3b8'),
      video: dolu('M4 9h40v30H4z', LV, 3.6) + leke('M18 15v18l16-9z', KR),
      takvim: dolu('M9 8h30q4 0 4 4v27q0 4-4 4H9q-4 0-4-4V12q0-4 4-4z', KR, 3.6) + leke('M7 10h34v7.500H7z', BK) + iz('M14 29l7 6.500L34 23', '#b4581c', 5.6),
      ayar: '<path d="' + disli(24, 24, 21, 14.5, 6) + 'M31 24a7 7 0 1 0-14 0a7 7 0 1 0 14 0z" fill="' + KR + '" fill-rule="evenodd" stroke="' + k + '" stroke-width="3.400"/>',
      gunes: '<path d="' + isin(24, 24, 18.5, 20.5, 8) + '" stroke="' + k + '" stroke-width="8"/><path d="' + isin(24, 24, 18.5, 20.5, 8) + '" stroke="' + KR + '" stroke-width="4.800"/>' + dolu(yuv(24, 24, 10.5), AM, 3.4),
      kagit: dolu('M9 5h22l8 8v31H9z', KR, 3.6) + iz('M16 18h15M16 26.500h15M16 35h9', '#b4581c', 4),
      metre: hat('M9 7h30', BK, 5.6) + hat('M24 44V20M12.500 31L24 19.500 35.500 31', KR, 5.8),
      tam: hlk(24, 24, 16.5, 6.4) + leke(yuv(24, 24, 7.4), KR)
    };
    CK.hesap = CK.karakter;
    if (DOLGU) { // v0.99.197 (Görev 97 eki B, Törehan "Dolgulu"): sıcak sarı, turuncu, koyu mor; yalnız kısayollar ve alt sekme (renkli())
      var SR = '#ffc94f', TR = '#ff8534', MR = '#6d4bb0', AC = '#ffe9b8', DG = {
        gunes: '<path d="' + isin(24, 24, 17.5, 20.4, 8) + '" stroke="' + k + '" stroke-width="10"/><path d="' + isin(24, 24, 17.5, 20.4, 8) + '" stroke="' + TR + '" stroke-width="5.600"/>' + dolu(yuv(24, 24, 11.5), SR) + ay(iz('M17.500 22a7 7 0 0 1 5-5', AC, 2.8)),
        ay: dolu('M29.500 4.500A20 20 0 1 0 43.500 31.500 16.500 16.500 0 0 1 29.500 4.500z', SR) + ay(leke(yuv(15.5, 24, 3) + yuv(22, 34.5, 2.4), TR)) + dolu(yildiz(37, 13.5, 8.4, 0.46, 4), '#b99bff', 2.6),
        takvim: dolu('M9.500 8h29q3.500 0 3.500 3.500v28.500q0 3.500-3.500 3.500h-29Q6 43.500 6 40V11.500Q6 8 9.500 8z', AC) + leke('M7.500 11.500q0-2 2-2h29q2 0 2 2v7.500h-33z', TR) + hat('M15.500 12V5M32.500 12V5', SR, 3.6) + iz('M15 30l6.500 6 11.500-12.500', MR, 5.4),
        dolap: hat('M24 14v-3.500a3.600 3.600 0 1 0-3.600-3.600', SR, 3) + dolu('M16.500 12L4 19l5.500 10 4.500-2v17h20V27l4.500 2L44 19l-12.500-7q-1.500 5.500-7.500 5.500T16.500 12z', TR) + leke('M15.500 29.500h17v6h-17z', SR) + ay(leke('M15.500 38h17v3h-17z', MR)),
        market: dolu('M8.500 15.500h31l3.500 25q.500 3.500-3 3.500H8q-3.500 0-3-3.500z', TR) + leke('M9.500 17h29l.800 6h-30.600z', SR) + hat('M16.500 25v-10.500a7.500 7.500 0 0 1 15 0V25', AC, 3.4, 4.6),
        kupa: hat(KULP, TR, 3.8) + dolu('M11 5h26v13q0 13-13 13T11 18z', SR) + dolu('M20.500 30h7v7q7.500.500 7.500 7H13q0-6.500 7.500-7z', MR) + ay(iz('M17.500 10v8q0 4.500 3 7', AC, 2.8)),
        profil: dolu('M5.500 44q0-16 18.500-16t18.500 16z', MR) + dolu(yuv(24, 15.5, 10.8), TR) + leke(yuv(24, 15.5, 5), AC) + leke(yuv(25, 15.5, 2.4)),
        oyna: dolu(OYNA, TR) + ay(iz('M17.500 14.500v13', AC, 2.8))
      };
      Object.keys(DG).forEach(function (a) { C['r_' + a] = DG[a]; });
    }
    C._k = CK; return C;
  })();
  // Ad → C ailesindeki kavram. Burada olmayan ad iki ailede de aynı çizimdir: kapatma, bilgi, ileri ok, yenile; oyun nesneleri (n_*, og-*); koşu içi düğme.
  var CAD = { atesbocegi: 'ates', sikke: 'altin', hediye: 'kutu', disli: 'ayar', ayarlar: 'ayar', oynat: 'oyna', koleksiyon: 'dolap', yarisma: 'kupa', gunluk: 'gunes', haftalik: 'ay', gorev: 'takvim', pass: 'fener', sure: 'saat', nisan: 'tam',
    ates: 'ates', altin: 'altin', yildiz: 'yildiz', kilit: 'kilit', saat: 'saat', video: 'video', kanca: 'kanca', akis: 'akis', tik: 'tik', oyna: 'oyna', market: 'market', profil: 'profil', metre: 'metre', hiz: 'hiz', geri: 'geri', bastan: 'bastan', ev: 'ev', yeni: 'yeni' };
  var CO = { kar: 'kar', ors: 'ors', cicek: 'cicek', calarsaat: 'calarsaat', petek: 'petek', sezon: 'fener', 'm-tam': 'tam', 'm-akis': 'akis', 'm-hiz': 'hiz', 'm-metre': 'metre', 'm-sure': 'saat', 'm-gorev': 'tik', 'm-basarim': 'basarim', 'b-rozet': 'basarim', 's-su': 'su', 's-kuyu': 'kuyu', 's-degis': 'degis', 'y-yildiz': 'yildiz', 'oda-tac': 'tac', 'geri-t': 'geri',
    'hr-fener': 'fener', 'hr-tac': 'tacBos', 'hr-tacDolu': 'tac', 'hr-gunes': 'gunes', 'hr-kagit': 'kagit', 'h-yukari': 'yukari', 'h-yildiz': 'yildiz', 'h-geri': 'geri', 'h-kalem': 'kalem', 'h-arkadas': 'arkadas', 'h-market': 'market', 'h-dolap': 'dolap', 'h-oyna': 'oyna', 'h-kupa': 'kupa', 'h-profil': 'profil' };
  Object.keys(O).forEach(function (a) { var m = /^[ap]-(.+)$/.exec(a); if (m) CO[a] = m[1]; }); CO['a-kosul'] = 'kagit';
  var CTUR = { karakter: 'karakter', govde: 'renk', bas: 'bas', yuz: 'yuz', atki: 'atki', kanca: 'kanca', ip: 'ip', iz: 'iz', alev: 'alev', cerceve: 'cerceve', rozet: 'rozet', kombo: 'kombo' };
  var FAD = { ates: 1, atesbocegi: 1, altin: 1, sikke: 1, gunluk: 1, haftalik: 1, gorev: 1, koleksiyon: 1, market: 1, yarisma: 1, profil: 1, ayarlar: 1, disli: 1, pass: 1, oyna: 1, oynat: 1 };
  function cVar(ad, aile, tur) { return aile !== 'eski' && CAD[ad] && (AILE === 'c' || FEN && FAD[ad] && tur !== 'd'); }
  function renkli(ad, boy, cls) { return DOLGU && CC['r_' + CAD[ad]] ? cSvg('r_' + CAD[ad], 0, 'ik' + (cls ? ' ' + cls : '')) : e(ad, boy, cls ? { cls: cls } : undefined); }
  // sekmenin iki hâli: edilgen ince çizgi, seçili dolu; Fener dışında eski iki aile
  function sekme(ad) {
    var p = { market: 'market', koleksiyon: 'dolap', oyna: 'oyna', yarisma: 'kupa', profil: 'profil' }[ad];
    if (DOLGU) return renkli(ad, 28, 'am-d') + renkli(ad, 28, 'am-e');
    return (FEN && p ? O['p-' + p].replace('<svg ', '<svg class="ik ik-d am-d" ') : e(ad, 24, { tur: 'd', cls: 'am-d' })) + e(ad, 28, { cls: 'am-e' });
  }
  function kucukMu(boy) { return !!boy && boy <= 20; }
  function cIc(ad, kucuk) { // sembolün içi; dışarıdan gelen fill/stroke mirası burada kesilir
    var s = CC[ad]; if (kucuk) s = CC._k[ad] || s.replace(/<(path|g) class="ay"[^>]*?(?:\/>|>.*?<\/g>)/g, '');
    return '<g fill="none" stroke="none" stroke-width="0" stroke-linecap="round" stroke-linejoin="round">' + s + '</g>';
  }
  // Sembol ilk istendiğinde sayfaya bir kez eklenir (açılışta bütün aileyi koymak 4x yavaş işlemcide ölçülür gecikmeydi)
  var KAP = null, KONDU = {};
  function sembol(ad, kucuk) {
    var id = 'ikc-' + ad + (kucuk ? '-k' : ''); if (KONDU[id] || typeof document === 'undefined') return id; KONDU[id] = 1;
    if (!KAP) { var d = document.createElement('div'); d.setAttribute('aria-hidden', 'true'); d.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden'; d.innerHTML = '<svg width="0" height="0"></svg>'; KAP = d.firstChild || d; document.body.insertBefore(d, document.body.firstChild); }
    KAP.insertAdjacentHTML('beforeend', '<symbol id="' + id + '" viewBox="0 0 48 48">' + cIc(ad, kucuk) + '</symbol>'); return id;
  }
  function kucult(el) { var u = el.querySelector('use'), m = u && /^#ikc-(\w+)$/.exec(u.getAttribute('href')); if (m) u.setAttribute('href', '#' + sembol(m[1], true)); } // çizilmiş simgeyi küçük boya geçirir
  // attr: kök öğenin ek öznitelikleri (style, width …); sınıflar eski çizimdekiyle aynı kalır ki boy kuralları tutsun
  function cSvg(ad, boy, cls, attr) { return '<svg class="' + (cls ? cls + ' ' : '') + 'ik-c" viewBox="0 0 48 48" aria-hidden="true" focusable="false"' + (attr || '') + '><use href="#' + sembol(ad, kucukMu(boy)) + '"/></svg>'; }
  // Bir çizim adı (O): anahtarsız hâlde eski metnin kendisi, C ailesinde kavramın sembolü. o: { boy: px }
  // v0.99.193 (Görev 94): yeni kuralların kartı (screens.js → haberAc): basılan yarım, halka, ip; tek çizim, iki görünüşte de aynı
  var KURAL = ['<path d="M24 3h17a4 4 0 0 1 4 4v34a4 4 0 0 1-4 4H24z" fill="#ffd36a" opacity=".16"/><path d="M22 34L35 15" stroke="#eadfc4" stroke-width="2.6" stroke-linecap="round"/><circle cx="36" cy="12" r="5.500" fill="none" stroke="#d08a45" stroke-width="3.400"/><circle cx="20" cy="37" r="5" fill="#f26a3a"/>',
    '<path d="M24 3H7a4 4 0 0 0-4 4v34a4 4 0 0 0 4 4h17z" fill="#ffd36a" opacity=".16"/><path d="M25 33L17 22" stroke="#eadfc4" stroke-width="2.600" stroke-linecap="round" stroke-dasharray="1 5"/><path d="M9 11l7 7M16 11l-7 7" stroke="#cfc8be" stroke-width="2.800" stroke-linecap="round"/><circle cx="37" cy="12" r="5.500" fill="none" stroke="#d08a45" stroke-width="3.400"/><circle cx="28" cy="37" r="5" fill="#f26a3a"/>',
    '<path d="M24 28V8M17 14l7-7 7 7" fill="none" stroke="#ffd36a" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round"/><g fill="none" stroke="#ffd36a" stroke-width="3"><circle cx="9" cy="38" r="4.500"/><circle cx="24" cy="38" r="4.500"/><circle cx="39" cy="38" r="4.500"/></g>'];
  function kural(i) { return '<svg viewBox="0 0 48 48" width="48" height="48" aria-hidden="true">' + KURAL[i] + '</svg>'; }
  function al(ad, o) {
    var t = O[ad]; if (!t) return ''; o = o || {};
    if (AILE === 'c' && CO[ad]) { var bas = t.slice(4, t.indexOf('>')), c = /class="([^"]*)"/.exec(bas), w = (bas.match(/ (?:width|height)="\d+"/g) || []).join(''); return cSvg(CO[ad], o.boy, c ? c[1] : '', w); }
    return t;
  }
  // Sonuç kartı, harita ve listedeki üç yıldızdan biri
  function kartYildiz(dolu, i, boy) {
    if (AILE === 'c') return cSvg(dolu ? 'yildiz' : 'yildizBos', boy || 18, dolu ? 'dolu' : '', ' style="--i:' + i + '"');
    return '<svg viewBox="0 0 24 24" class="' + (dolu ? 'dolu' : '') + '" style="--i:' + i + '" aria-hidden="true"><path d="' + YILDIZ_YOL + '"/></svg>';
  }
  function tur(t) { // kategori şeridi
    if (AILE === 'c') return CTUR[t] ? cSvg(CTUR[t], 22, 'ik') : '';
    return '<svg class="ik tik-d" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' + (TUR_D[t] || '') + '</g></svg>' +
      '<svg class="ik tik-e" viewBox="0 0 24 24" aria-hidden="true">' + (TUR_E[t] || '') + '</svg>';
  }
  function turKucuk(t) { if (AILE === 'c') return CTUR[t] ? cSvg(CTUR[t], 16, 'm-tur') : ''; var p = TUR_IK[t]; return p ? '<svg class="m-tur" viewBox="0 0 24 24" aria-hidden="true">' + p + '</svg>' : ''; }
  var ESKI = !!(typeof window !== 'undefined' && window.KuyuGorunum && window.KuyuGorunum.eski);
  // Eski ad → E ailesi (Aşama 1'de değişenler). yildiz, tik, oynat, geri, duraklat, ev, bastan ve oyun içi rozetler Aşama 4'te.
  var ESLE = { atesbocegi: 'ates', sikke: 'altin', kilit: 'kilit', video: 'video', saat: 'saat', hediye: 'hediye', disli: 'ayarlar' };
  // boy: ikonun gösterildiği yaklaşık piksel boyu (E ailesinin kademesini seçer; verilmezse 24)
  function svg(ad, cls, boy, aile) { // aile 'eski': koşu içi sayaçlar
    if (cVar(ad, aile)) return cSvg(ad === 'yildiz' && cls === 'bos' ? 'yildizBos' : CAD[ad], boy, 'ik ik-' + ad + (cls ? ' ' + cls : ''));
    if (!ESKI && ESLE[ad]) return e(ESLE[ad], boy || 24, { cls: 'ik-' + ad + (cls ? ' ' + cls : ''), aile: aile });
    return '<svg class="ik ik-' + ad + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (P[ad] || '') + '</svg>';
  }
  function yildizlar(n, cls) {
    var h = '';
    for (var i = 0; i < 3; i++) h += svg('yildiz', i < n ? 'dolu' : 'bos', 12);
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
  window.KuyuIkon = { kural: kural, svg: svg, yildizlar: yildizlar, rozet: rozet, e: e, cc: CC ? function (ad, boy, cls) { return cSvg(ad, boy, 'ik' + (cls ? ' ' + cls : '')); } : null, al: al, tur: tur, turKucuk: turKucuk, kartYildiz: kartYildiz, sekme: sekme, ADLAR: Object.keys(E), eski: ESKI, aile: AILE,
    kucult: kucult, renkli: renkli, c: AILE !== 'c' ? null : { ciz: cIc, ADLAR: Object.keys(CC).filter(function (a) { return a !== '_k'; }), KUCUK: Object.keys(CC._k), CAD: CAD, CO: CO, CTUR: CTUR, O: O, VAR: function (a) { return !!(P[a] || E[a] || D[a]); }, TUR: [TUR_D, TUR_E, TUR_IK] } }; // c: tools/takim-test.js ve vitrin/simgeler.html
  // v0.99.82 (Aşama 4): oyun ekranındaki data-ik düğmeleri (duraklat, Devam et, Baştan başla, Ana menü, Geri) D çizgisiyle, ?eski=oyun eskisi
  var OYUN4 = !(typeof window !== 'undefined' && window.KuyuGorunum && window.KuyuGorunum.oyunEski);
  var OYUN_D = { duraklat: 'duraklat', oynat: 'oyna', bastan: 'bastan', ev: 'ev', geri: 'geri' };
  function dataIk(el) {
    var ad = el.getAttribute('data-ik');
    if (OYUN4 && el.closest && el.closest('#oyunEkrani')) {
      if (OYUN_D[ad]) return e(OYUN_D[ad], AILE === 'c' ? 20 : 24, { tur: 'd' });
      if (ad === 'disli') return e('ayarlar', 32);
    }
    return svg(ad, '', ad === 'yildiz' ? 18 : ad === 'tik' ? 38 : 24);
  }
  if (typeof document !== 'undefined') {
    // Sayfadaki data-ik="ad" öğelerine ikon başa eklenir (düğme yazısı korunur)
    document.querySelectorAll('[data-ik]').forEach(function (el) { el.insertAdjacentHTML('afterbegin', dataIk(el)); });
    // index.html'deki <i data-iks="ad"> yerini çizime bırakır (v0.99.168'e kadar çizim orada satır içindeydi). e-*: v0.99.73'ten beri E ailesi, ?eski=1'de eskisi; data-boy kademeyi seçer.
    document.querySelectorAll('i[data-iks]').forEach(function (el) {
      var ad = el.getAttribute('data-iks'), boy = +el.getAttribute('data-boy') || 24, m = /^e-(.+)/.exec(ad);
      el.outerHTML = m && !ESKI ? e(m[1], boy, { cls: m[1] === 'altin' ? 'ik-sikke' : '' }) : al(ad, { boy: boy });
    });
    if (!ESKI) {
      // Para birimi ateşböceği tek ikon (dokum.md sorun 1–2): CSS'teki .ikon-ates noktası (ekranlar.css) bu ikonu arka plan
      // olarak çizer; böylece JS ile üretilen bütün .ikon-ates öğeleri de aynı çizimi alır (arayuz.css → --ik-ates).
      document.documentElement.style.setProperty('--ik-ates', 'url("data:image/svg+xml,' + encodeURIComponent(CC ? '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><style>.k{display:none}@media(max-width:20px){.b{display:none}.k{display:inline}}</style><g class="b">' + cIc('ates') + '</g><g class="k">' + cIc('ates', true) + '</g></svg>' : e('ates', 24)) + '")');
    }
  }
})();
