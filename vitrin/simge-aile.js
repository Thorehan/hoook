// Görev 71 (24/12/2026): simge ailesi vitrini için üç çizim dili. Yalnız vitrin; oyun bu dosyayı yüklemez.
// A · İnce çizgi: alt paneldeki dil (24'lük ızgara, 2,1 çizgi) her yere. B · Çizgi film: Çıra gibi kalın konturlu, dolu, tombul (48'lik ızgara).
// C · Kuyudan: halka, kanca, ip, düğüm ve tahta (48'lik ızgara). Her simge tek renk + en çok bir vurgu; .ay sınıfı 20 px ve altında gizlenen ayrıntıdır.
(function () {
  var K = '#160c18', KREM = '#f8ead0', KEMIK = '#d2c3aa', KOR = '#ff7f33', AMBER = '#ffb648', BAKIR = '#d9924b', ATES = '#e8f27c', ALTIN = '#f5b93f', BUZ = '#a9e2f5', YESIL = '#a6d96c';
  function n(x) { return +x.toFixed(2); }
  function disli(cx, cy, r1, r2, dis, pay) { // dişli çevresi: dış yarıçap r1, diş dibi r2
    var d = '', i, a, s = Math.PI / dis;
    for (i = 0; i < dis; i++) { a = i * 2 * s - Math.PI / 2; [[r2, -s * (1 - pay)], [r1, -s * pay], [r1, s * pay], [r2, s * (1 - pay)]].forEach(function (p, j) { d += (i || j ? 'L' : 'M') + n(cx + p[0] * Math.cos(a + p[1])) + ' ' + n(cy + p[0] * Math.sin(a + p[1])); }); }
    return d + 'Z';
  }
  function yildiz(cx, cy, r, ic) { var d = '', i, a, q; for (i = 0; i < 10; i++) { a = -Math.PI / 2 + i * Math.PI / 5; q = i % 2 ? r * ic : r; d += (i ? 'L' : 'M') + n(cx + q * Math.cos(a)) + ' ' + n(cy + q * Math.sin(a)); } return d + 'Z'; }
  function isin(cx, cy, r1, r2, k, bas) { var d = '', i, a; for (i = 0; i < k; i++) { a = i * 2 * Math.PI / k + (bas || 0); d += 'M' + n(cx + r1 * Math.cos(a)) + ' ' + n(cy + r1 * Math.sin(a)) + 'L' + n(cx + r2 * Math.cos(a)) + ' ' + n(cy + r2 * Math.sin(a)); } return d; }
  function kar(cx, cy, r, dal) { // altı kol, uçlarda küçük çatal
    var d = '', i, a, x, y; for (i = 0; i < 6; i++) { a = i * Math.PI / 3 - Math.PI / 2; x = cx + r * dal * Math.cos(a); y = cy + r * dal * Math.sin(a); d += 'M' + cx + ' ' + cy + 'L' + n(cx + r * Math.cos(a)) + ' ' + n(cy + r * Math.sin(a)); [-1, 1].forEach(function (s) { var b = a + s * 0.86, u = r * 0.34; d += 'M' + n(x) + ' ' + n(y) + 'L' + n(x + u * Math.cos(b)) + ' ' + n(y + u * Math.sin(b)); }); } return d;
  }
  function daire(cx, cy, r) { return 'M' + (cx - r) + ' ' + cy + 'a' + r + ' ' + r + ' 0 1 0 ' + 2 * r + ' 0a' + r + ' ' + r + ' 0 1 0 ' + -2 * r + ' 0z'; }

  // ---------- A · ince çizgi ----------
  function l(d) { return '<path d="' + d + '"/>'; }
  function v(d, r) { return '<path d="' + d + '" fill="' + (r || AMBER) + '" stroke="none"/>'; }
  function lv(d, r) { return '<path d="' + d + '" stroke="' + (r || AMBER) + '"/>'; }
  var A = {
    ates: l('M9.8 9.6C7.4 5.6 2.9 5.9 3.2 8.6s3.900 3.400 6.600 2.100M14.200 9.600c2.400-4 6.900-3.700 6.600-1s-3.900 3.400-6.600 2.100') + l('M9.800 12.600V7.400a2.200 2.200 0 0 1 4.400 0v5.200') + v('M8.300 14.400h7.400c.5 3.700-1.400 6.300-3.700 6.300s-4.200-2.600-3.700-6.300z', ATES),
    altin: lv(daire(12, 12, 8.4), ALTIN) + v('M9.200 9.200h5.600v5.600H9.200z', ALTIN),
    yildiz: '<path d="' + yildiz(12, 12.6, 9, .47) + '" fill="' + AMBER + '" stroke="' + AMBER + '" stroke-width="1.8"/>',
    kilit: l('M6.400 10.800h11.200a1.600 1.600 0 0 1 1.600 1.600v6a1.600 1.600 0 0 1-1.600 1.600H6.400a1.600 1.600 0 0 1-1.600-1.600v-6a1.600 1.600 0 0 1 1.600-1.600zM8 10.800V8a4 4 0 0 1 8 0v2.800') + v(daire(12, 15.4, 1.9)),
    saat: l('M6.600 3.800h10.800M6.600 20.200h10.800M8.200 3.800v2c0 3.200 3.800 3.600 3.800 6.200s-3.800 3-3.800 6.200v2M15.800 3.800v2c0 3.200-3.800 3.600-3.800 6.200s3.800 3 3.800 6.200v2') + v('M9.700 19.200c.2-2 1.200-3 2.300-3s2.100 1 2.300 3z'),
    kutu: l('M4 11.200V9.400a4.400 4.400 0 0 1 4.400-4.400h7.200A4.400 4.400 0 0 1 20 9.400v1.800M10 11.200H4v6.600a1.600 1.600 0 0 0 1.600 1.600h12.800a1.600 1.600 0 0 0 1.600-1.600v-6.600h-6') + v('M10.200 9.200h3.600v4.400a1.800 1.800 0 0 1-3.600 0z'),
    fener: l('M9.200 5.800a2.800 2.800 0 0 1 5.600 0M6.800 7.600h10.400M8 7.600v10.600h8V7.600M6.800 20.200h10.400') + v('M12 9.400c1.900 2.100 2.600 3.400 2.600 4.700a2.600 2.600 0 0 1-5.200 0c0-1.300.7-2.600 2.600-4.700z', KOR),
    kupa: l('M7.400 4h9.200v5.200a4.600 4.600 0 0 1-9.200 0zM7.400 5.600H4.200c0 3 1.300 4.600 3.600 4.900M16.600 5.600h3.200c0 3-1.300 4.600-3.600 4.900M12 13.800v3') + v('M7.800 20.600c.2-2.500 1.700-3.800 4.200-3.800s4 1.300 4.200 3.800z'),
    gunes: l(isin(12, 12, 7.6, 9.6, 8)) + v(daire(12, 12, 4.7)),
    ayar: '<path d="' + disli(12, 12, 9.4, 7, 8, .5) + '" stroke-width="1.900"/>' + v(daire(12, 12, 2.7)),
    video: l('M5 5.600h14a2 2 0 0 1 2 2v8.800a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7.600a2 2 0 0 1 2-2z') + v('M9.800 8.700v6.600c0 .7.6 1 1.200.7l5-3.300c.5-.3.5-1 0-1.400l-5-3.300c-.6-.4-1.200 0-1.200.7z', KOR),
    kar: '<path d="' + kar(12, 12, 9, .6) + '" stroke="' + BUZ + '" stroke-width="1.800"/>',
    kanca: lv(daire(14.6, 5, 2.3)) + l('M14.600 7.800v7.600a4.600 4.600 0 1 1-9.200 0l2.600-2.600'),
    akis: lv(daire(8.8, 12, 5.4)) + lv(daire(15.2, 12, 5.4), KOR),
    tik: '<path d="M4.800 12.800l4.700 4.700L19.400 7" stroke="' + YESIL + '" stroke-width="2.900"/>',
    oyna: '<path d="M8 5.200v13.600L19 12z" fill="currentColor"/>',
    market: l('M5 9.600h14l-1.200 9.600a1.500 1.500 0 0 1-1.500 1.300H7.700a1.500 1.500 0 0 1-1.500-1.300zM8.600 9.600V8a3.400 3.400 0 0 1 6.800 0v1.600'),
    dolap: l('M8.600 4.200L3.600 6.800l1.900 4.100 2-.8v9.400h9v-9.400l2 .8 1.900-4.100-5-2.600a3.500 3.500 0 0 1-6.800 0z'),
    profil: l(daire(12, 8.2, 3.9)) + l('M4.600 20c.6-4 3.400-6.100 7.400-6.100s6.800 2.100 7.400 6.100'),
    ay: l('M19.600 14.400A8 8 0 0 1 9.600 4.400a8 8 0 1 0 10 10z') + v(daire(17.4, 6.4, 1.700)),
    takvim: l('M6.800 5.400h10.400A1.900 1.900 0 0 1 19.100 7.300v10.800a1.900 1.900 0 0 1-1.900 1.900H6.800a1.900 1.900 0 0 1-1.900-1.900V7.300a1.900 1.900 0 0 1 1.900-1.900zM9 3.400v3.400M15 3.400v3.400') + lv('M8.600 13.200l2.500 2.400 4.400-4.800'),
    hiz: l('M5.500 12.500L12 6l6.500 6.500') + lv('M5.500 19L12 12.500l6.500 6.500'),
    tam: l(daire(12, 12, 8.2)) + v(daire(12, 12, 3.4))
  };

  // ---------- B · çizgi film ----------
  function b(d, r, ek) { return '<path d="' + d + '" fill="' + r + '" stroke="' + K + '" stroke-width="4" stroke-linejoin="round"' + (ek || '') + '/>'; }
  function tombul(d, r, w) { return '<g stroke-linejoin="round" stroke-linecap="round"><path d="' + d + '" fill="' + K + '" stroke="' + K + '" stroke-width="' + (w + 7.4) + '"/><path d="' + d + '" fill="' + r + '" stroke="' + r + '" stroke-width="' + w + '"/></g>'; }
  function boru(d, r, w) { return '<g fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="' + d + '" stroke="' + K + '" stroke-width="' + (w + 7.4) + '"/><path d="' + d + '" stroke="' + r + '" stroke-width="' + w + '"/></g>'; }
  function parlak(d, w) { return '<path class="ay" d="' + d + '" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="' + (w || 2.6) + '" stroke-linecap="round"/>'; }
  function golge(d) { return '<path class="ay" d="' + d + '" fill="#5a1d10" fill-opacity=".24"/>'; }
  function delik(d) { return '<path d="' + d + '" fill="' + K + '"/>'; }
  var B = {
    ates: b('M21.500 17C15 6 2.500 7 4 14.500s12 8.500 18 5zM26.500 17C33 6 45.500 7 44 14.500s-12 8.500-18 5z', '#dff0ff') + b('M24 7a6.500 6.500 0 0 1 6.500 6.500V23h-13v-9.500A6.500 6.500 0 0 1 24 7z', '#5a49a8') + b('M13.500 23h21c3 9.500-2.500 20-10.500 20S10.500 32.500 13.500 23z', ATES) + parlak('M17.500 28.500q-.5 4 1.700 7'),
    altin: b(daire(24, 24, 19), ALTIN) + golge('M41 24a17 17 0 0 1-32 8c9 6 22 3 27-15a17 17 0 0 1 5 7z') + '<path d="M18 18h12v12H18z" fill="' + K + '" stroke="' + K + '" stroke-width="2" stroke-linejoin="round"/>' + parlak('M11.500 21a13 13 0 0 1 8-9.500', 3),
    yildiz: tombul(yildiz(24, 25.5, 15.5, .56), '#ffcf3f', 5) + parlak('M15.500 21.500l4-1', 3),
    kilit: boru('M15.500 23v-6.500a8.500 8.500 0 0 1 17 0V23', KEMIK, 4) + b('M11 21h26q4 0 4 4v14q0 5-5 5H12q-5 0-5-5V25q0-4 4-4z', '#ffc34d') + delik('M24 27.500a3.800 3.800 0 0 1 2 7V39h-4v-4.500a3.800 3.800 0 0 1 2-7z') + parlak('M12 27v7'),
    saat: b('M13 9h22q1 10-7.500 15 8.500 5 7.500 15H13q-1-10 7.500-15Q12 19 13 9z', KREM) + '<path d="M16.500 37q.5-8 7.500-9 7 1 7.500 9zM19 15h10q-1.500 4.500-5 6.500-3.500-2-5-6.500z" fill="' + KOR + '"/>' + b('M12 3.500h24q3 0 3 4t-3 4H12q-3 0-3-4t3-4zM12 36.500h24q3 0 3 4t-3 4H12q-3 0-3-4t3-4z', BAKIR),
    kutu: b('M5 22q0-13 12-13h14q12 0 12 13z', '#e29a50') + b('M5 22h38v16q0 5-5 5H10q-5 0-5-5z', '#c27637') + b('M19 18h10v9q0 4-5 4t-5-4z', '#ffd873') + parlak('M11.500 17q1.500-3.500 5-4'),
    fener: boru('M17 11a7 7 0 0 1 14 0', KEMIK, 2.6) + b('M13 16h22v22H13z', '#fff2cc') + '<path d="M24 19c5 5.500 6.500 8.500 6.500 11.500a6.500 6.500 0 0 1-13 0c0-3 1.500-6 6.500-11.500z" fill="' + KOR + '"/>' + b('M13 9.500h22l4 8.500H9zM10 35.500h28V44H10z', '#d08a45'),
    kupa: boru('M13 11H6q0 11 9 13M35 11h7q0 11-9 13', AMBER, 3) + b('M11 5h26v13q0 12-13 13-13-1-13-13z', AMBER) + b('M20 30h8v6q7 1 7 8H13q0-7 7-8z', AMBER) + parlak('M17 11v7q0 3 2 5', 3),
    gunes: tombul(isin(24, 24, 15.5, 18.5, 8), AMBER, 5) + b(daire(24, 24, 11), '#ffd25a') + parlak('M17.500 22a7 7 0 0 1 4-4.500'),
    ayar: tombul(disli(24, 24, 18, 13.5, 8, .5), KREM, 2.5) + b(daire(24, 24, 6), KOR, ' stroke-width="4"') + parlak('M12.500 21a12 12 0 0 1 6-7.500'),
    video: b('M9 9h30q5 0 5 5v20q0 5-5 5H9q-5 0-5-5V14q0-5 5-5z', KREM) + tombul('M20.500 18.500v11l9-5.500z', KOR, 3) + parlak('M9.500 21v-5q0-2 2-2'),
    kar: '<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="' + kar(24, 24, 18, .6) + '" stroke="' + K + '" stroke-width="10"/><path d="' + kar(24, 24, 18, .6) + '" stroke="' + BUZ + '" stroke-width="4"/></g>',
    kanca: boru('M29 15v15.500a9.500 9.500 0 1 1-19 0l5-5.500', KREM, 5) + '<circle cx="29" cy="9.500" r="4.600" fill="none" stroke="' + K + '" stroke-width="9"/><circle cx="29" cy="9.500" r="4.600" fill="none" stroke="' + BAKIR + '" stroke-width="3.400"/>',
    akis: boru(daire(16.5, 24, 10), AMBER, 4.4) + boru(daire(31.5, 24, 10), KOR, 4.4) + '<path d="M22.800 16.200a10 10 0 0 1 2.800 11.900" fill="none" stroke="' + AMBER + '" stroke-width="4.400"/>',
    tik: boru('M9.500 25.500l9.500 9.500L38.500 14', YESIL, 6.6),
    oyna: tombul('M16 12v24l20-12z', KOR, 7) + parlak('M16.500 16v8', 3),
    market: boru('M15.500 20v-4a8.500 8.500 0 0 1 17 0v4', BAKIR, 3.4) + b('M8 18h32l-3 22q-.500 4-4.500 4h-17q-4 0-4.500-4z', KREM) + '<path d="M9.600 26h28.800l-.8 6H10.400z" fill="' + KOR + '"/>' + b('M8 18h32l-3 22q-.500 4-4.500 4h-17q-4 0-4.500-4z', 'none'),
    dolap: b('M16.500 6L4 13l5 10.500 5-2V42h20V21.500l5 2L44 13 31.500 6q-1.500 6-7.500 6t-7.500-6z', KREM) + '<path d="M16 28h16v6H16z" fill="' + KOR + '"/>',
    profil: b('M25 2.500c2 5.500 8 7.500 8.500 13.500h-19C14 9.500 21 8.500 25 2.500z', AMBER) + b(daire(24, 29, 15.5), KOR) + '<circle cx="24" cy="28" r="8" fill="#fff" stroke="' + K + '" stroke-width="2.600"/>' + delik(daire(26, 27.500, 3.800)),
    ay: b('M31 6.500A18.500 18.500 0 1 0 42 31 15 15 0 0 1 31 6.500z', KREM) + b(daire(36.5, 13, 4.4), AMBER) + parlak('M12.500 25q0-5 3.500-8.500'),
    takvim: b('M10 9h28q4.500 0 4.500 4.500v25Q42.500 43 38 43H10q-4.500 0-4.500-4.500v-25Q5.500 9 10 9z', KREM) + '<path d="M7.500 11h33v7h-33z" fill="' + KOR + '"/>' + boru('M16 5.500v6M32 5.500v6', KEMIK, 2.4) + '<path d="M15.500 29l6 6 11.500-12" fill="none" stroke="' + K + '" stroke-width="4.600" stroke-linecap="round" stroke-linejoin="round"/>',
    hiz: boru('M10 25L24 11l14 14', KREM, 5.4) + boru('M10 39L24 25l14 14', KOR, 5.4),
    tam: b(daire(24, 24, 18.5), KREM) + b(daire(24, 24, 10.5), KOR) + '<circle cx="24" cy="24" r="3.600" fill="' + KREM + '"/>'
  };

  // ---------- C · kuyudan ----------
  function hat(d, r, w, dis) { return '<g fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="' + d + '" stroke="' + K + '" stroke-width="' + (w + (dis || 5)) + '"/><path d="' + d + '" stroke="' + r + '" stroke-width="' + w + '"/></g>'; }
  function burgu(d, w) { return '<path class="ay" d="' + d + '" fill="none" stroke="#8d7753" stroke-width="' + (w || 1.6) + '" stroke-linecap="round"/>'; }
  function tahta(d, r) { return '<path d="' + d + '" fill="' + (r || BAKIR) + '" stroke="' + K + '" stroke-width="3" stroke-linejoin="round"/>'; }
  function oyuk(d, w) { return '<path d="' + d + '" fill="none" stroke="#6b3416" stroke-width="' + (w || 3) + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function hlk(cx, cy, r, w, renk) { return hat(daire(cx, cy, r), renk || BAKIR, w || 4); }
  var C = {
    ates: hat('M22 17C17 5 4 5 5 12.500S16.500 22 22 17M26 17C31 5 44 5 43 12.500S31.500 22 26 17', KREM, 4) + tahta('M17.500 14h13v10h-13z', BAKIR) + '<path d="M16 24h16c3.500 9-1 19-8 19s-11.500-10-8-19z" fill="' + ATES + '" stroke="' + K + '" stroke-width="3"/>' + burgu('M11 8.500l2.500 3.500M37 8.500L34.500 12'),
    altin: hlk(24, 24, 15.5, 6.6, ALTIN) + '<path d="M18.500 18.500h11v11h-11z" fill="' + ALTIN + '" stroke="' + K + '" stroke-width="3" stroke-linejoin="round"/>',
    yildiz: '<path d="' + yildiz(24, 25.5, 20.5, .46) + '" fill="' + AMBER + '" stroke="' + K + '" stroke-width="3" stroke-linejoin="round"/>' + '<path class="ay" d="' + isin(24, 25.5, 3, 13, 5, -Math.PI / 2) + '" stroke="#a8601c" stroke-width="2.600" stroke-linecap="round"/>',
    kilit: hlk(24, 15, 9, 4) + tahta('M8 21h32v19q0 4-4 4H12q-4 0-4-4z', KREM) + delik('M24 26.500a3.800 3.800 0 0 1 2 7V39h-4v-5.500a3.800 3.800 0 0 1 2-7z'),
    saat: hat('M14 9l20 30M34 9L14 39', KREM, 4) + '<path d="M17.500 37.500h13L24 28z" fill="' + KOR + '" stroke="' + K + '" stroke-width="2"/>' + tahta('M7 4h34v6.500H7zM7 37.500h34V44H7z') + burgu('M19 14.500l-2.600 1.800M29 14.500l2.600 1.800'),
    kutu: tahta('M6 14h36v29H6z') + '<path class="ay" d="M8 23.500h32M8 33.500h32" stroke="#6b3416" stroke-width="2"/>' + hat('M24 15v27', KREM, 4.4) + hat('M24 13C20 3.500 11 4 12.500 9S20 14 24 13C28 3.500 37 4 35.500 9S28 14 24 13z', KREM, 3.4),
    fener: hat('M24 12V7.500M24 4.200a3.200 3.200 0 0 0 0 0', KREM, 3.6) + hlk(24, 8, 4, 2.8, KREM) + tahta('M11 15h26l2 5H9z') + tahta('M13 20h22v18H13z', '#ffe9b4') + '<path d="M24 22c4.200 4.600 5.600 7 5.600 9.600a5.600 5.600 0 0 1-11.200 0c0-2.600 1.400-5 5.600-9.600z" fill="' + KOR + '"/>' + tahta('M10 38h28v6H10z'),
    kupa: hat('M13 9.500H8.500a4.500 4.500 0 0 0-4 5.500c1 5 4.500 8 10.500 8.500M35 9.500h4.500a4.500 4.500 0 0 1 4 5.500c-1 5-4.500 8-10.500 8.500', KREM, 3.6) + tahta('M11 5h26v13q0 12-13 13-13-1-13-13z') + hlk(24, 34, 3.6, 3, KREM) + tahta('M13 38.500h22V44H13z') + '<path class="ay" d="M17 10v8q0 5 4 7.500" fill="none" stroke="#6b3416" stroke-width="2.200" stroke-linecap="round"/>',
    gunes: hlk(24, 24, 9.5, 5, AMBER) + '<path d="' + isin(24, 24, 18.5, 20.5, 8) + '" stroke="' + K + '" stroke-width="8.500" stroke-linecap="round"/><path d="' + isin(24, 24, 18.5, 20.5, 8) + '" stroke="' + KREM + '" stroke-width="4" stroke-linecap="round"/>',
    ayar: '<path d="' + isin(24, 24, 14, 19.5, 6, Math.PI / 6) + '" stroke="' + K + '" stroke-width="12" stroke-linecap="round"/>' + '<path d="' + isin(24, 24, 14, 19.5, 6, Math.PI / 6) + '" stroke="' + KREM + '" stroke-width="6.600" stroke-linecap="round"/>' + hlk(24, 24, 11, 6, KREM) + '<circle cx="24" cy="24" r="4.200" fill="' + BAKIR + '" stroke="' + K + '" stroke-width="2.600"/>',
    video: hat('M11 17L24 5.500 37 17', KREM, 3.4) + tahta('M4 16h40v27.500H4z') + '<path d="M19 22.500v15l13-7.500z" fill="' + KREM + '" stroke="#6b3416" stroke-width="3" stroke-linejoin="round"/>',
    kar: hat(kar(24, 24, 18.5, .6), KREM, 3.6) + '<circle cx="24" cy="24" r="5.400" fill="' + BUZ + '" stroke="' + K + '" stroke-width="2.600"/>',
    kanca: hat('M28 16v15a9.500 9.500 0 1 1-19 0l-1-5 5.500 3.500', KREM, 4.600) + hlk(28, 9.5, 5, 3.4),
    akis: hat(daire(16, 24, 10.5), BAKIR, 4.600) + hat(daire(32, 24, 10.5), KREM, 4.600) + '<path d="M20.500 14.500a10.500 10.500 0 0 1 5.900 8" fill="none" stroke="' + K + '" stroke-width="9.600"/><path d="M18.500 13.800a10.500 10.500 0 0 1 8 11" fill="none" stroke="' + BAKIR + '" stroke-width="4.600"/>',
    tik: hat('M10 26l9 9L38 14', YESIL, 5.8) + '<circle cx="10" cy="26" r="4.200" fill="' + KREM + '" stroke="' + K + '" stroke-width="2.600"/>',
    oyna: tahta('M11 7.500q0-3.500 3-1.800l26 15.700q3 2.100 0 4.200L14 41.500q-3 1.700-3-1.800z', KOR) + '<path class="ay" d="M16.500 14v14" stroke="#fff" stroke-opacity=".55" stroke-width="2.600" stroke-linecap="round"/>',
    market: hat('M10 20C10 1 38 1 38 20', KREM, 3.6) + tahta('M7 18h34l-4 24q-.4 2.500-3 2.500H14q-2.600 0-3-2.500z') + '<path d="M9 28.500h30" stroke="' + K + '" stroke-width="3"/><path class="ay" d="M18.500 21l1 5M29.500 21l-1 5M19 32l1 9M29 32l-1 9" stroke="#6b3416" stroke-width="2"/>',
    dolap: hat('M24 20v-5c0-2 5-2.800 5-6.500a5 5 0 0 0-10-.5', BAKIR, 3.4) + hat('M24 20L43 34q1.500 5-3 5H8q-4.500 0-3-5z', KREM, 4) ,
    profil: hat('M24 3v8', KREM, 3.4) + '<path d="M24 9c3.500 6.500 13.500 9 13.500 21a13.500 13.500 0 0 1-27 0C10.500 18 20.500 15.500 24 9z" fill="' + KOR + '" stroke="' + K + '" stroke-width="3"/><circle cx="24" cy="29" r="7.500" fill="' + KREM + '" stroke="' + K + '" stroke-width="2.600"/>' + delik(daire(25.5, 28.500, 3.400)),
    ay: '<path d="M31 6.500A18.500 18.500 0 1 0 42 31 15 15 0 0 1 31 6.500z" fill="' + KREM + '" stroke="' + K + '" stroke-width="3" stroke-linejoin="round"/>' + hlk(36, 12.5, 4, 3),
    takvim: hat('M14 13V5.500M34 13V5.500', KREM, 3.4) + tahta('M5 11h38v32H5z', KREM) + '<path d="M14 27.500l7.500 7L35 19.500" fill="none" stroke="#a4551f" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>',
    hiz: hat('M24 40V11', KREM, 4.6) + hat('M10.500 24.500L24 9l13.500 15.500', BAKIR, 5),
    tam: hlk(24, 24, 15.5, 5.4) + '<circle cx="24" cy="24" r="6.500" fill="' + KREM + '" stroke="' + K + '" stroke-width="2.600"/>'
  };
  var AILE = { a: A, b: B, c: C };
  function ciz(aile, ad, boy, ek) {
    var s = AILE[aile] && AILE[aile][ad]; if (!s) return '';
    var a = aile === 'a', kucuk = boy && boy <= 20;
    return '<svg xmlns="http://www.w3.org/2000/svg" class="sa sa-' + aile + (kucuk ? ' sa-kucuk' : '') + (ek ? ' ' + ek : '') + '" viewBox="' + (a ? '0 0 24 24' : '0 0 48 48') + '" aria-hidden="true"' + (boy ? ' width="' + boy + '" height="' + boy + '"' : '') + (a ? ' style="fill:none;stroke:currentColor;stroke-width:' + (kucuk ? 2.4 : 2.1) + ';stroke-linecap:round;stroke-linejoin:round"' : '') + '>' + (kucuk ? s.replace(/<path class="ay"[^>]*\/>/g, '') : s) + '</svg>';
  }
  window.SimgeAile = { ciz: ciz, ADLAR: Object.keys(A), AILE: AILE };
})();
