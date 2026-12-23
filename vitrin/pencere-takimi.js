/* Hoook! · Görev 65 · Ayarlar, panel ve pencere takımı: üç yön, aynı dört örnek. Oyundan bağımsız; ağ ve kayıt yok. */
(function () {
  'use strict';
  var Q = new URLSearchParams(location.search), H = document.documentElement;
  var hal = { dil: Q.get('dil') === 'en' ? 'en' : 'tr', buyuk: Q.get('yazi') === 'buyuk', az: Q.get('hareket') === 'az', gizle: Q.get('sinama') === '1', kucuk: Q.get('boy') === 'kucuk',
    ses: true, muzik: true, titresim: false, nisan: true, ad: 'Çıracı', tus: Q.get('tus') === 'levha' ? 'levha' : 'genis' }; // tus: Askıda'nın üç büyük tuşu (oyunda geniş halka)

  // ---------- metin ----------
  var M = {
    tr: { ayarlar: 'Ayarlar', kapat: 'Kapat', ses: 'Ses', muzik: 'Müzik', titresim: 'Titreşim', ad: 'Oyuncu adı', hesap: 'Hesap', misafir: 'Misafir', bagla: 'Bağla', nisan: 'Nişan çizgisi', nisanA: 'Kancanın hedefi',
      dil: 'Dil', dilAd: 'Türkçe', yedek: 'Yedek', nasil: 'Nasıl oynanır', istat: 'İstatistikler', gizli: 'Gizlilik', veriSil: 'Çevrimiçi verilerimi sil',
      saklaB: 'İlerlemeni sakla', saklaM: 'Google hesabına bağla: telefon değişse de kaldığın yerden sürersin.', google: 'Google ile bağla', sonra: 'Sonra',
      silB: 'Silinsin mi?', silM: 'Çevrimiçi puanların, rank\'in ve yarış ödüllerin silinir. Geri alınamaz. Bu telefondaki ilerlemen kalır.', sil: 'Sil', vazgec: 'Vazgeç',
      odulB: 'Günlük giriş', odulM: '5. gün. Yarın gel, fenerin biraz daha dolsun.', al: 'Al', gun: '7 günün 5\'i', adB: 'Oyuncu adı', kaydet: 'Kaydet', yeniden: 'Yeniden aç',
      surum: 'Hoook! v0.99 · Funday Morning Games' },
    en: { ayarlar: 'Settings', kapat: 'Close', ses: 'Sound', muzik: 'Music', titresim: 'Vibration', ad: 'Player name', hesap: 'Account', misafir: 'Guest', bagla: 'Link', nisan: 'Aim line', nisanA: 'Shows the target',
      dil: 'Language', dilAd: 'English', yedek: 'Backup', nasil: 'How to play', istat: 'Statistics', gizli: 'Privacy', veriSil: 'Delete my online data',
      saklaB: 'Save your progress', saklaM: 'Link your Google account: change phones and carry on where you left off.', google: 'Link with Google', sonra: 'Later',
      silB: 'Delete it all?', silM: 'Your online scores, rank and race rewards are deleted. This can\'t be undone. Progress on this phone stays.', sil: 'Delete', vazgec: 'Keep it',
      odulB: 'Daily visit', odulM: 'Day 5. Come back tomorrow to fill your lantern a little more.', al: 'Collect', gun: 'Day 5 of 7', adB: 'Player name', kaydet: 'Save', yeniden: 'Open again',
      surum: 'Hoook! v0.99 · Funday Morning Games' } };
  function t(k) { return M[hal.dil][k]; }
  function kacis(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // ---------- çizim: oyunun kalın çizgili ikon dili (48'lik ızgara, koyu kontur, dolu nesne) ----------
  var K = '#1a0f2e', KREM = '#f6ead2', KEMIK = '#cfc3ae', KOR = '#ff7a2f', AMBER = '#ffb03f', TURK = '#6fcabd';
  function d(p, renk, k) { return '<path d="' + p + '" fill="' + renk + '" stroke="' + K + '" stroke-width="' + (k || 3.2) + '" stroke-linejoin="round" stroke-linecap="round"/>'; }
  function l(p, renk, k) { k = k || 3.4; return '<path d="' + p + '" fill="none" stroke="' + K + '" stroke-width="' + (k + 3) + '" stroke-linecap="round" stroke-linejoin="round"/><path d="' + p + '" fill="none" stroke="' + renk + '" stroke-width="' + k + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function yuv(x, y, r) { return 'M' + (x - r) + ' ' + y + 'a' + r + ' ' + r + ' 0 1 0 ' + 2 * r + ' 0a' + r + ' ' + r + ' 0 1 0 ' + -2 * r + ' 0z'; }
  function ic(s) { return '<path d="' + s + '" fill="none" stroke="' + K + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'; }
  var IK = {
    ses: d('M7 18.5h8L26 9v30l-11-9.5H7z', KREM) + l('M32 18q4 6 0 12', AMBER) + l('M38 12.5q8 11.5 0 23', AMBER),
    muzik: l('M18 34V13l20-4v21', KREM, 4.4) + d(yuv(13.5, 35, 6), AMBER) + d(yuv(33.5, 31, 6), AMBER),
    titresim: d('M18.5 7h11q3.5 0 3.5 3.500v27q0 3.5-3.5 3.500h-11q-3.5 0-3.5-3.500v-27q0-3.5 3.5-3.500z', KREM) + ic('M21.5 35h5') + l('M8.5 17q-4 7 0 14', AMBER) + l('M39.5 17q4 7 0 14', AMBER),
    ad: d('M10 13h28q4 0 4 4v17q0 4-4 4H10q-4 0-4-4V17q0-4 4-4z', KREM) + d(yuv(24, 12.5, 4), KEMIK, 2.8) + ic('M14 24.500h20M14 31h12'),
    hesap: d('M24 3.5c4 6 10 8.5 9 16H15c-1-7.5 5-10 9-16z', AMBER) + d(yuv(24, 30, 13.5), KOR) + '<circle cx="24" cy="29.5" r="7" fill="#fff" stroke="' + K + '" stroke-width="2.4"/><circle cx="25.8" cy="28.5" r="3.4" fill="' + K + '"/>',
    ates: '<circle cx="24" cy="33" r="13" fill="#e8f27c" opacity=".45"/>' + d('M22 20C14 9 3 12 6 19s11 5 16 2z', '#dff0ff', 2.8) + d('M26 20c8-11 19-8 16-1s-11 5-16 2z', '#dff0ff', 2.8) + d('M17 22a7 7 0 0 1 14 0v7H17z', '#4b3f96', 2.8) + d('M17 29h14v4a7 8.5 0 0 1-14 0z', '#f4ff9a', 2.8),
    nisan: '<path d="M16 32l3-3.4M22 25.2l3-3.4" stroke="' + KREM + '" stroke-width="4" stroke-linecap="round"/><circle cx="32.5" cy="14.5" r="8.5" fill="none" stroke="' + K + '" stroke-width="9.5"/><circle cx="32.5" cy="14.5" r="8.5" fill="none" stroke="' + TURK + '" stroke-width="4.8"/>' + d(yuv(11.5, 36.5, 7), KOR),
    dil: d('M10 8.500h28q4 0 4 4v16q0 4-4 4H25l-9.5 8.500v-8.500H10q-4 0-4-4v-16q0-4 4-4z', KREM) + ic('M18.5 27L24 14l5.5 13M20.6 22.800h6.8'),
    yedek: d('M7 27h9q1 5 8 5t8-5h9v9q0 5-5 5H12q-5 0-5-5z', KREM) + l('M24 7v15M17 16l7 7 7-7', AMBER, 4),
    nasil: d('M24 14Q17 8 6 9v27q11-1 18 5z', KREM) + d('M24 14q7-6 18-5v27q-11-1-18 5z', KEMIK) + ic('M11.5 17q4 0 7 2M11.5 24.500q4 0 7 2M36.5 17q-4 0-7 2M36.5 24.500q-4 0-7 2'),
    istat: d('M7 27h9v14H7z', KREM) + d('M19.5 17h9v24h-9z', TURK) + d('M32 7.500h9V41h-9z', AMBER),
    gizli: d('M24 6l16 5-1 14c-1 8-6 13-15 17-9-4-14-9-15-17L8 11z', TURK) + '<circle cx="24" cy="21" r="4" fill="' + K + '"/>' + ic('M24 23v7') };
  function ik(ad, cls) {
    return '<svg class="pt-ik ' + (cls || '') + '" viewBox="3 2.5 42 43" aria-hidden="true">' + IK[ad] + '</svg>';
  }
  var OK = '<svg class="ok" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var CARPI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.500l11 11M17.5 6.500l-11 11" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>';
  var GOOGLE = '<i class="gg"><svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg></i>';

  // ---------- oyunun nesneleri: koşudaki ölçü ve renkler (game.js: drawRing, drawMakaraHalka, drawKorHalka, drawTamBolge, kancaCiz, drawFirefly; screens.js: bricks) ----------
  // Halka: yarıçap 9, koyu alt çizgi 4, üst çizgi 2,6, parıltı yayı -2,4…-1,2; üstünde demir kelepçe. Arayüzde yalnız büyütülür ve dışına kontur eklenir.
  var COL = { ip: '#eadfc4', bakir: '#d08a45', bakirKoyu: '#7a4b22', tam: '#ffd36a', kul: '#6e6862', pirinc: '#d9a43a', pirincKoyu: '#5a3a12', celik: '#cfd7d4', atesbocegi: '#e8f27c', demir: '#1b1310', su: '#5fc3c9' };
  function uri(vb, ic) { return 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb + '">' + ic + '</svg>') + '")'; }
  function halka(ust, alt, kelepce) {
    return uri('-14 -14 28 28', (kelepce === false ? '' : '<rect x="-4.6" y="-13.6" width="9.2" height="7" rx="1" fill="' + COL.demir + '" stroke="#4a372a" stroke-width="1"/>') +
      '<g fill="none"><circle cy=".5" r="9" stroke="#0e0914" stroke-width="6.4"/><circle cy="1" r="9" stroke="' + alt + '" stroke-width="4"/><circle r="9" stroke="' + ust + '" stroke-width="2.8"/><path d="M-6.64-6.080A9 9 0 0 1 3.26-8.390" stroke="#ffe6be" stroke-opacity=".75" stroke-width="1.1" stroke-linecap="round"/></g>');
  }
  // İçinde işaret taşıyan halka (js/takim.js ile aynı): kenar ince, iç boşluk çapın %64'ü; tuşta (tus) %56, kenar koşudaki kalınlığa yakın
  function genis(ust, alt, tus) { var r = tus ? 10.65 : 11, k = tus ? [5.49, 3.5, 2.4] : [4.2, 2.7, 1.8]; return uri('-14 -14 28 28', '<rect x="-4" y="-13.7" width="8" height="5" rx="1" fill="' + COL.demir + '" stroke="#4a372a" stroke-width=".8"/><g fill="none"><circle cy=".5" r="' + r + '" stroke="#0e0914" stroke-width="' + k[0] + '"/><circle cy=".9" r="' + r + '" stroke="' + alt + '" stroke-width="' + k[1] + '"/><circle cy=".2" r="' + r + '" stroke="' + ust + '" stroke-width="' + k[2] + '"/><path d="M-8.1-7.24A10.9 10.9 0 0 1 4-10.05" stroke="#ffe6be" stroke-opacity=".75" stroke-width=".8" stroke-linecap="round"/></g>'); }
  var KANCA = '<path d="M-7 0H4M0-5L4 0L0 5" fill="none" stroke="#0e0914" stroke-width="5.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M-7 0H4M0-5L4 0L0 5" fill="none" stroke="#e4eae7" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>';
  function kor(yan) { return uri('-14 -17 28 28', (yan ? '<path d="M0-16c3 4.500 7 6 6 11H-6c-1-5 3-7 6-11z" fill="#ffb03f" stroke="#0e0914" stroke-width="2"/>' : '<path d="M0-8v-4" stroke="#0e0914" stroke-width="3" stroke-linecap="round"/>') + '<circle r="8.600" fill="' + (yan ? '#ff7a2f' : COL.kul) + '" stroke="#0e0914" stroke-width="2.2"/><path d="M-5-3A6 6 0 0 1-1-6" fill="none" stroke="#fff" stroke-opacity="' + (yan ? .8 : .35) + '" stroke-width="1.8" stroke-linecap="round"/>'); }
  function duvar() { // kuyunun duvarı: screens.js → bricks ile aynı örgü, aynı yosun
    var w = 460, h = 900, c = document.createElement('canvas'), x = c.getContext('2d'), s = 11, R = 26; c.width = w; c.height = h;
    function r() { s = (s * 16807) % 2147483647; return s / 2147483647; }
    x.fillStyle = '#101817'; x.fillRect(0, 0, w, h);
    for (var i = 0; i * R < h; i++) for (var a = -(i % 2) * 24; a < w;) { var b = 40 + Math.floor(r() * 26), k = 28 + Math.floor(r() * 14); x.fillStyle = 'rgb(' + (k - 2) + ',' + (k + 8) + ',' + (k + 5) + ')'; x.fillRect(a + 1.5, i * R + 1.5, b - 3, R - 3); if (r() < .16) { x.fillStyle = 'rgba(79,107,68,.35)'; x.beginPath(); x.ellipse(a + b * r(), i * R + R - 3, 7 + r() * 8, 3, 0, 0, 6.29); x.fill(); } a += b; }
    return 'url("' + c.toDataURL() + '")';
  }
  var NESNE = { '--halka': halka(COL.bakir, COL.bakirKoyu), '--halka-tam': halka(COL.tam, '#a8661e'), '--halka-kul': halka(COL.kul, '#3a3532'), '--halka-pirinc': halka(COL.pirinc, COL.pirincKoyu, false), '--halka-altin': halka('#ffe27a', '#a8661e', false),
    '--genis': genis(COL.bakir, COL.bakirKoyu), '--genis-tam': genis(COL.tam, '#a8661e'), '--genis-kul': genis('#7d766f', '#3a3532'), '--tus': genis(COL.bakir, COL.bakirKoyu, true), '--tus-kul': genis('#7d766f', '#3a3532', true), '--kanca': uri('-9.8 -8.3 16.6 16.6', KANCA), '--kor-yan': kor(true), '--kor-kul': kor(false), '--duvar': duvar(),
    '--ates': uri('-10 -10 20 20', '<circle r="9.500" fill="#e8f27c" opacity=".22"/><circle r="6.500" fill="#e8f27c" opacity=".45"/><circle r="3.400" fill="#fbffd8"/>'),
    '--ip': uri('0 0 8 12', '<path fill="#0e0914" d="M0 0h8v12H0z"/><path fill="' + COL.ip + '" d="M1.6 0h4.800v12H1.600z"/><path d="M1.600 8L6.400 4M1.600 14L6.400 10M1.600 2L6.400-2" stroke="#b9a882" stroke-width="1"/>') };
  Object.keys(NESNE).forEach(function (k) { H.style.setProperty(k, NESNE[k]); });
  // Fener kapağı ve tabanı (A): oyundaki fenerin iki koyu çubuğu (drawFener), geniş panele uyarlanmış
  function parca(cls, yol) { return '<svg class="' + cls + '" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="' + yol + '"/></svg>'; }
  var FENER_KABI = '<svg class="kulp" viewBox="-40 -30 80 32"><path d="M-22 2C-22-30 22-30 22 2" class="k1"/><path d="M-22 2C-22-30 22-30 22 2" class="k2"/></svg><i class="cam"></i>' + parca('kapak', 'M9 2H91L99 98H1z') + parca('taban', 'M3 2H97L99.500 98H.5z');

  // Pencere çizimi: tek motif, üç hâl. Fenerin içinde Çıra (sakla) · sönük fener (sil) · ateşböceği dolu fener (ödül)
  function fener(h) {
    var yan = h !== 'sil', cam = yan ? '#5b3a1c' : '#2a2433', metal = yan ? '#8a5a30' : '#5d5550', s = '';
    if (yan) s += '<circle cx="80" cy="74" r="62" fill="url(#ptIsik)"/>';
    s += '<path d="M63 33q0-19 17-19t17 19" fill="none" stroke="' + K + '" stroke-width="8"/><path d="M63 33q0-19 17-19t17 19" fill="none" stroke="' + metal + '" stroke-width="3.6"/>';
    s += d('M54 44h52v60H54z', cam, 4);
    if (h === 'sakla' && hal.gizle) s += '<path d="M56 46h48v56H56z" fill="url(#ptCam)"/>'; else if (h === 'sakla') s += '<path d="M56 46h48v56H56z" fill="url(#ptCam)"/>' + d('M80 52c4 7 11 9 10 17H70c-1-8 6-10 10-17z', AMBER, 3.4) + d(yuv(80, 80, 16), KOR, 3.6) + '<circle cx="80" cy="79" r="7.4" fill="#fff" stroke="' + K + '" stroke-width="2.6"/><circle cx="82" cy="78" r="3.6" fill="' + K + '"/>';
    if (h === 'odul') {
      s += '<path d="M56 46h48v56H56z" fill="url(#ptCam)"/>';
      [[69, 61, 1.15], [90, 73, 1.35], [70, 89, 1.2]].forEach(function (b) {
        s += '<g transform="translate(' + b[0] + ' ' + b[1] + ') scale(' + b[2] + ')"><circle r="10" fill="#e8f27c" opacity=".4"/><ellipse cx="-5" cy="-4" rx="5" ry="3" transform="rotate(28 -5 -4)" fill="#dff0ff" stroke="' + K + '" stroke-width="1.6"/><ellipse cx="5" cy="-4" rx="5" ry="3" transform="rotate(-28 5 -4)" fill="#dff0ff" stroke="' + K + '" stroke-width="1.6"/><path d="M-3.4 0a3.4 3.4 0 0 1 6.8 0v3h-6.800z" fill="#3a2f78" stroke="' + K + '" stroke-width="1.6"/><path d="M-3.4 3h6.800v1.500a3.4 4 0 0 1-6.8 0z" fill="#f4ff9a" stroke="' + K + '" stroke-width="1.6"/></g>';
      });
    }
    if (h === 'sil') s += '<path d="M80 76c-7-6 6-9 0-14s5-7 1-11" fill="none" stroke="#9a90a8" stroke-width="3.6" stroke-linecap="round" opacity=".8"/><path d="M80 90v-8" stroke="#0e0914" stroke-width="6" stroke-linecap="round"/><path d="M80 90v-7" stroke="#b9a882" stroke-width="2.4" stroke-linecap="round"/>' + d('M70 88q10-4 20 0v16H70z', '#d8cbb4', 3);
    s += '<path d="M60 50v26" stroke="#fff" stroke-opacity="' + (yan ? .5 : .22) + '" stroke-width="3.4" stroke-linecap="round"/>';
    return '<svg class="fener" viewBox="26 9 108 110" aria-hidden="true">' + s + d('M48 45l9-13h46l9 13z', metal, 4) + d('M46 103h68l3 13H43z', metal, 4) + '</svg>';
  }

  // ---------- örnekler: üç yönde aynı içerik ve aynı işaretleme; yön yalnız malzeme, yerleşim ve süs ----------
  function kapatD(cls) { return '<button type="button" class="x ' + (cls || '') + '" data-is="kapat" aria-label="' + t('kapat') + '"><span class="yuz">' + CARPI + '</span></button>'; }
  function dg(ad, tur, is, once) { return '<button type="button" class="dg ' + tur + '" data-is="' + is + '"><span class="yuz">' + (once || '') + '<span>' + t(ad) + '</span></span></button>'; }
  function tus(ad) { return '<button type="button" class="tus" role="switch" aria-checked="' + hal[ad] + '" data-an="' + ad + '"><span class="yuz">' + ik(ad) + '</span><b>' + t(ad) + '</b></button>'; }
  function satir(ad, is, deger) { return '<button type="button" class="st" data-is="' + is + '">' + ik(ad === 'gizlilik' ? 'gizli' : ad) + '<b>' + t(ad) + '</b>' + (deger ? '<span class="dgr">' + kacis(deger) + '</span>' : '') + OK + '</button>'; }
  function ayarlar(yon) {
    return '<section class="pn ayar" aria-label="' + t('ayarlar') + '"><div class="deko" aria-hidden="true">' + (yon === 'a' ? FENER_KABI : '') + '</div>' +
      '<header class="lv"><h3>' + t('ayarlar') + '</h3></header>' + kapatD() +
      '<div class="ic"><div class="icerik"><div class="tuslar">' + tus('ses') + tus('muzik') + tus('titresim') + '</div>' +
      '<div class="lst">' + satir('ad', 'ad', hal.ad) +
      '<div class="st">' + ik('hesap') + '<b>' + t('hesap') + '<small>' + t('misafir') + '</small></b>' + dg('bagla', 'ana kucuk', 'sakla') + '</div>' +
      '<div class="st">' + ik('nisan') + '<b>' + t('nisan') + '<small>' + t('nisanA') + '</small></b><button type="button" class="an" role="switch" aria-checked="' + hal.nisan + '" aria-label="' + t('nisan') + '" data-an="nisan"><i></i></button></div>' +
      satir('dil', 'dil', t('dilAd')) + satir('yedek', '') + satir('nasil', '') + satir('istat', '') + satir('gizli', '') + '</div>' +
      '<button type="button" class="metin tehlikeli" data-is="sil">' + t('veriSil') + '</button><p class="surum">' + t('surum') + '</p></div></div></section>';
  }
  function gunler() { var h = ''; for (var i = 1; i <= 7; i++) h += '<i class="' + (i < 5 ? 'dolu' : i === 5 ? 'dolu bugun' : '') + '"></i>'; return '<div class="gunler" role="img" aria-label="' + t('gun') + '">' + h + '</div>'; }
  var PEN = {
    sakla: function () { return { b: 'saklaB', ic: fener('sakla') + '<p>' + t('saklaM') + '</p>', dg: dg('sonra', 'iki', 'kapat') + dg('google', 'ana genis', 'kapat', GOOGLE) }; },
    sil: function () { return { b: 'silB', ic: fener('sil') + '<p>' + t('silM') + '</p>', dg: dg('sil', 'tehlike', 'kapat') + dg('vazgec', 'ana genis', 'kapat') }; },
    odul: function () { return { b: 'odulB', ic: fener('odul') + '<div class="kazanc">' + ik('ates') + '<b>+30</b></div>' + gunler() + '<p>' + t('odulM') + '</p>', dg: dg('al', 'ana genis', 'kapat') }; },
    ad: function () { return { b: 'adB', ic: '<input class="gir" maxlength="16" autocomplete="off" aria-label="' + t('adB') + '" value="' + kacis(hal.ad) + '">', dg: dg('vazgec', 'iki', 'kapat') + dg('kaydet', 'ana genis', 'kaydet') }; } };
  function pencere(ad, yon) {
    var p = PEN[ad]();
    return '<div class="pn pen p-' + ad + '" role="dialog" aria-modal="true" aria-label="' + t(p.b) + '"><div class="deko" aria-hidden="true">' + (yon === 'a' ? FENER_KABI : '') + '</div><header class="lv"><h3>' + t(p.b) + '</h3></header>' + kapatD() + '<div class="govde">' + p.ic + '</div><div class="dgler">' + p.dg + '</div></div>';
  }

  // ---------- taş (C): çerçevenin blokları kodla çizilir; tohum sabit, boyut değişince yeniden ----------
  function tasCiz(kap) {
    var pn = kap.parentElement, w = pn.offsetWidth, h = pn.offsetHeight; if (!w || !h) return;
    var cv = kap.firstChild || kap.appendChild(document.createElement('canvas')), o = Math.min(3, window.devicePixelRatio || 1); if (cv.dataset.b === w + 'x' + h + 'x' + o) return;
    cv.dataset.b = w + 'x' + h + 'x' + o; cv.width = Math.round(w * o); cv.height = Math.round(h * o);
    var c = cv.getContext('2d'), s = 7, B = 17, UST = 58; c.setTransform(o, 0, 0, o, 0, 0);
    function r() { s = (s * 16807) % 2147483647; return s / 2147483647; }
    function kutu(x, y, a, b, q) { c.beginPath(); c.moveTo(x + q[0], y); c.lineTo(x + a - q[1], y); c.quadraticCurveTo(x + a, y, x + a, y + q[1]); c.lineTo(x + a, y + b - q[2]); c.quadraticCurveTo(x + a, y + b, x + a - q[2], y + b); c.lineTo(x + q[3], y + b); c.quadraticCurveTo(x, y + b, x, y + b - q[3]); c.lineTo(x, y + q[0]); c.quadraticCurveTo(x, y, x + q[0], y); c.closePath(); }
    function blok(x, y, a, b) {
      var k = r(), g = c.createLinearGradient(0, y, 0, y + b), ton = [['#62736d', '#44534e'], ['#586963', '#3d4b47'], ['#6b7a72', '#4b5a54']][Math.floor(k * 3)];
      g.addColorStop(0, ton[0]); g.addColorStop(1, ton[1]); kutu(x + 1, y + 1, a - 2, b - 2, [4 + r() * 4, 4 + r() * 4, 3 + r() * 4, 3 + r() * 4]); c.fillStyle = g; c.fill(); c.save(); c.clip();
      if (r() < .4) { c.fillStyle = 'rgba(104,140,82,.62)'; c.beginPath(); c.ellipse(x + a * r(), y + b - 3, 7 + r() * 9, 3.6, 0, 0, 7); c.fill(); } // yosun (bricks)
      c.fillStyle = 'rgba(255,226,190,.24)'; c.fillRect(x, y, a, 3); c.fillStyle = 'rgba(16,10,22,.34)'; c.fillRect(x, y + b - 4.5, a, 4);
      if (r() < .24) { var ust = r() < .5, px = x + a * (.2 + r() * .6), q = 3 + r() * 4; c.fillStyle = 'rgba(20,13,26,.55)'; c.beginPath(); c.moveTo(px - q, ust ? y : y + b); c.lineTo(px - q * .3, ust ? y + q : y + b - q); c.lineTo(px + q * .5, ust ? y + q * .6 : y + b - q * .7); c.lineTo(px + q * 1.2, ust ? y : y + b); c.fill(); } // kenardan kopmuş çentik
      c.restore();
    }
    function percin(x, y) { c.fillStyle = '#150e1b'; c.beginPath(); c.arc(x, y + 1, 6.4, 0, 7); c.fill(); var g = c.createRadialGradient(x - 1.6, y - 2, .5, x, y, 5.4); g.addColorStop(0, '#ffe3a3'); g.addColorStop(.5, '#d79a45'); g.addColorStop(1, '#8a5820'); c.fillStyle = g; c.beginPath(); c.arc(x, y, 4.9, 0, 7); c.fill(); }
    kutu(0, 0, w, h, [15, 15, 15, 15]); c.fillStyle = '#0d1312'; c.fill(); // harç
    var y = UST, x, a; while (y < h - B - 1) { a = Math.min(34 + r() * 30, h - B - y); if (h - B - y - a < 20) a = h - B - y; blok(1, y, B, a); y += a; }
    y = UST; while (y < h - B - 1) { a = Math.min(30 + r() * 34, h - B - y); if (h - B - y - a < 20) a = h - B - y; blok(w - B - 1, y, B, a); y += a; }
    x = 1; while (x < w - 2) { a = Math.min(48 + r() * 44, w - 1 - x); if (w - 1 - x - a < 26) a = w - 1 - x; blok(x, h - B - 2, a, B); x += a; }
    blok(1, 1, 50, UST - 1); blok(w - 51, 1, 50, UST - 1); blok(50, 1, w - 100, UST - 1); // lento: iki yan taş, ortada başlık taşı
    var g = c.createLinearGradient(0, UST, 0, h); g.addColorStop(0, '#222b29'); g.addColorStop(1, '#19211f'); kutu(B + 1, UST, w - 2 * B - 2, h - UST - B - 2, [5, 5, 6, 6]); c.fillStyle = g; c.fill(); c.save(); c.clip(); // oyuk
    g = c.createLinearGradient(0, UST, 0, UST + 13); g.addColorStop(0, 'rgba(8,4,12,.75)'); g.addColorStop(1, 'rgba(8,4,12,0)'); c.fillStyle = g; c.fillRect(0, UST, w, 13);
    if (pn.classList.contains('p-sil')) { // su: oyundaki tek tehlike (drawWater: aynı dalga, aynı renkler), yalnız geri alınamaz onayda
      var wy = h - B - 91, X; c.fillStyle = 'rgba(22,84,92,.6)'; c.beginPath(); c.moveTo(0, h); for (X = 0; X <= w; X += 4) c.lineTo(X, wy - 5 + Math.sin(X / 41 - 2) * 4); c.lineTo(w, h); c.fill();
      g = c.createLinearGradient(0, wy, 0, h); g.addColorStop(0, 'rgba(28,106,114,.92)'); g.addColorStop(1, 'rgba(8,30,34,.97)'); c.fillStyle = g; c.beginPath(); c.moveTo(0, h); for (X = 0; X <= w; X += 4) c.lineTo(X, wy + Math.sin(X / 26) * 3); c.lineTo(w, h); c.fill();
      c.strokeStyle = COL.su; c.lineWidth = 2.5; c.beginPath(); for (X = 0; X <= w; X += 4) c.lineTo(X, wy + Math.sin(X / 26) * 3); c.stroke();
    }
    c.fillStyle = 'rgba(255,214,170,.16)'; c.fillRect(0, h - B - 4, w, 2); c.restore();
    g = c.createRadialGradient(w / 2, -30, 10, w / 2, -30, Math.max(w * .95, 300)); g.addColorStop(0, 'rgba(255,176,92,.42)'); g.addColorStop(1, 'rgba(255,150,70,0)'); c.globalCompositeOperation = 'source-atop'; c.fillStyle = g; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'source-over'; // fener ışığı taşın üstüne düşer
    percin(11, h - 12); percin(w - 11, h - 12);
  }
  var gozcu = 'ResizeObserver' in window ? new ResizeObserver(function (L) { L.forEach(function (e) { var k = e.target.querySelector(':scope > .deko'); if (k) tasCiz(k); }); }) : null;

  // ---------- telefon ----------
  function telefon(yon, ornek, tus) {
    var T = document.createElement('div'); T.className = 'tel yon-' + yon + ' tus-' + (tus || hal.tus); T.dataset.tus = tus || ''; T.dataset.yon = yon; T.dataset.ornek = ornek;
    var acik = null;
    function taslar() { if (yon === 'c') T.querySelectorAll('.pn').forEach(function (p) { tasCiz(p.querySelector('.deko')); if (gozcu) gozcu.observe(p); }); }
    function ciz() {
      var y = T.querySelector('.ic'), ky = y ? y.scrollTop : 0;
      T.innerHTML = '<div class="kuyu" aria-hidden="true"></div><div class="ekr">' + ayarlar(yon) + '</div><button type="button" class="yeniden" data-is="ac" hidden>' + t('yeniden') + '</button><div class="ort" hidden><div class="perde" data-is="perde"></div><div class="yer"></div></div>';
      if (ky) T.querySelector('.ic').scrollTop = ky; if (acik) ac(acik, true); taslar();
    }
    function ac(ad, hemen) {
      acik = ad; var o = T.querySelector('.ort'), kb = T.querySelector('.ekr'); clearTimeout(o.z); T.querySelector('.yer').innerHTML = pencere(ad, yon); o.hidden = false; kb.inert = true; taslar(); T.querySelector('.yeniden').hidden = true;
      if (hemen) { o.classList.add('acik', 'hemen'); return; } o.classList.remove('hemen'); void o.offsetWidth; o.classList.add('acik');
      var x = o.querySelector('.gir') || o.querySelector('.x'); if (x && T.closest('#tam')) x.focus({ preventScroll: true });
    }
    function kapa() { var o = T.querySelector('.ort'), a = acik; acik = null; o.classList.remove('acik', 'hemen'); T.querySelector('.ekr').inert = false; o.z = setTimeout(function () { o.hidden = true; }, 230); if (ornek !== 'ayar' && !T.closest('#tam')) { T.son = a; T.querySelector('.yeniden').hidden = false; } }
    T.ac = ac; T.kapa = kapa; T.ciz = ciz; T.acikMi = function () { return acik; };
    T.addEventListener('click', function (e) {
      var an = e.target.closest('[data-an]'), b = e.target.closest('[data-is]');
      if (an) { var k = an.dataset.an; hal[k] = !hal[k]; document.querySelectorAll('[data-an="' + k + '"]').forEach(function (x) { x.setAttribute('aria-checked', hal[k]); }); return; }
      if (!b) return; var is = b.dataset.is;
      if (is === 'perde') { if (acik && acik !== 'sil') kapa(); } // geri alınamaz onayda karartma kapatmaz
      else if (is === 'kapat') { if (acik) kapa(); else if (T.closest('#tam')) tamKapat(); }
      else if (is === 'kaydet') { hal.ad = T.querySelector('.gir').value.trim() || hal.ad; kapa(); setTimeout(hepsi, 240); }
      else if (is === 'dil') { hal.dil = hal.dil === 'tr' ? 'en' : 'tr'; hepsi(); }
      else if (is === 'ac') ac(T.son || ornek);
      else if (PEN[is]) ac(is);
    });
    if (ornek !== 'ayar') acik = ornek; ciz(); return T;
  }
  // basılı hâl: parmak değer değmez (pointerdown), parmak kayınca kalkar
  document.addEventListener('pointerdown', function (e) { var b = e.target.closest('.dg, .tus, .x, .st[data-is], .an, .v-d'); if (b) { b.classList.add('bas'); var c = function () { b.classList.remove('bas'); ['pointerup', 'pointercancel'].forEach(function (a) { document.removeEventListener(a, c); }); b.removeEventListener('pointerleave', c); }; ['pointerup', 'pointercancel'].forEach(function (a) { document.addEventListener(a, c); }); b.addEventListener('pointerleave', c); } });
  document.addEventListener('keydown', function (e) { if (e.key !== 'Escape') return; var T = document.querySelector('#tam .tel'); if (!T) return; if (T.acikMi()) T.kapa(); else tamKapat(); });

  // ---------- vitrin sayfası ----------
  var YON = {
    a: { ad: 'Fener', ait: 'pencere, bölümlerde yaktığın fenerin kendisi. Fener, kor, ateşböceği.', ozet: 'Kapağı, camı ve tabanı olan bir fener; ışığı içindekine göre yanar ya da söner.',
      m: [['Fener camı', 'yanıyorsa açık ya da basılacak düğme, sönükse kapalı ya da ikincil. Silme penceresinde fenerin tamamı söner.'], ['Kor', 'anahtarın topuzu: açıkken alevli, kapalıyken kül.'], ['Ateşböceği', 'dolan her gün için bir tane.']],
      n: ['İç içe kutular kalkar, tek gövde kalır. Bugünkü Fener ışığının devamı olduğu için oyunun kalanıyla kavga etmez.', 'Koşunun hareketini (kanca, ip) göstermez; oyunun ışığını gösterir, atılışını değil.', 'Yaklaşık 4 dilim: fener gövdesi ve düğmeler · Ayarlar ve pencereler · Profil, Görevler, Market · Yarışma ve sonuç kartı.'] },
    b: { ad: 'Askıda', ait: 'her şey koşudaki halka, kanca ve ipe asılı. Halka, kanca, ip.', ozet: 'Levhalar ipe, düğmeler halkaya bağlı; basınca ip gerilir.',
      m: [['Halka', 'açılıp kapanan her şey. Bağlıysa bakır ve ışıklı, kapalıysa kül rengi; ipi kopar, halka düşer.'], ['Kanca', 'anahtarın topuzu: karşı halkaya geçince TAM altınıyla yanar.'], ['İp', 'basılı hâl (düğme iner, ip uzar) ve ilerleme: günler aynı ipteki halkalar.']],
      n: ['Arayüz oyunun tek hareketini konuşur: tutun ya da bırak. Açık ve kapalı, renge bakmadan da okunur.', 'İpler yanlardan yer kaplar; 360 px ekranda satır daralır. Her ekranda asma noktası düşünmek gerekir.', 'Yaklaşık 5 dilim: halka, kanca, ip takımı · pencereler · Ayarlar ve listeler · Market ve Koleksiyon · Yarışma ve sonuç kartı.'] },
    c: { ad: 'Kuyu duvarı', ait: 'pencere, tırmandığın yosunlu duvarda açılmış bir oyuk. Tuğla, makara, su.', ozet: 'Çerçeve kuyunun tuğlası; içinden fener ışığı vurur.',
      m: [['Tuğla', 'sınır ve ilerleme: çerçeve, satır arası derz, dolan günler için yanan tuğlalar.'], ['Makara halkası', 'anahtar: halka rayda kayar, altın parçada açık.'], ['Su', 'geri dönüş yok: yalnız silme penceresinde yükselir. Oyunda da tek tehlike sudur.']],
      n: ['Kontrollerin maddesi en belirgin yön: taş tuş basılır, açılınca oyuğundan ışık sızar. Tehlike oyunun diliyle anlatılır.', 'En ağır görünen yön; her ekranda olursa göz yorar. Tuğla tuvalle çizildiği için çok kartlı ekranda pahalı.', 'Yaklaşık 6 dilim: duvar çerçevesi · düğmeler · pencereler · Ayarlar · Market ve Koleksiyon · Yarışma ve sonuç kartı.'] } };
  var TUS = [['genis', 'Geniş halka (seçilen, oyunda)', 'Oyundaki hâli (?takim=1). Simge 31 px, halkanın içinde rahat; kenar koşudaki halkanın kalınlığına yakın.'], ['levha', 'Asılı levha (seçilmedi)', 'Karşılaştırma için duruyor. Simge 38 px, levhanın üstünde; halka yalnız asar.']];
  var BOLUM = [['ayar', '1 · Ayarlar', 'Tuşlara, anahtara ve satırlara dokun. "Bağla" ve "Çevrimiçi verilerimi sil" kendi penceresini açar.'], ['sakla', '2 · Onay penceresi', 'Karartmaya ya da köşedeki çarpıya dokununca kapanır.'], ['sil', '3 · Tehlikeli onay', 'Silme sakin yerde ve ayrı renkte. Karartmaya dokunmak kapatmaz.'], ['odul', '4 · Ödül', 'Tek eylem, tek düğme.']];
  function sayfa() {
    var v = document.getElementById('vitrin');
    v.innerHTML = '<header class="v-ust"><h1>Pencere takımı</h1><p>Ayarlar ve pencereler için üç yön. Telefonda yana kaydır; "Tam ekran" ile gerçek boyunda dene.</p><div class="v-secim">' +
      [['dil', 'TR / EN'], ['buyuk', 'Büyük yazı'], ['az', 'Az hareket'], ['kucuk', '360×640'], ['gizle', 'Adı ve Çıra\'yı gizle']].map(function (s) { return '<button type="button" class="v-d" data-v="' + s[0] + '" aria-pressed="false">' + s[1] + '</button>'; }).join('') + '</div></header>' +
      '<section class="v-bolum"><h2>Askıda · Ses, Müzik, Titreşim: iki çözüm</h2><p>Simge halkaya sıkışıyordu. Tuşlara dokun: kapanınca ip kopar, tuş eğilir, simgenin üstü çizilir. 360×640 düğmesi küçük ekranı gösterir.</p><div class="uc" tabindex="0" aria-label="İki tuş çözümü">' + TUS.map(function (u) { return '<figure><figcaption><b>' + u[1] + '</b><button type="button" class="v-d" data-tam="b" data-or="ayar" data-tus="' + u[0] + '">Tam ekran</button></figcaption><p class="v-ait">' + u[2] + '</p><div class="yuva" data-y="b" data-o="ayar" data-t="' + u[0] + '"></div></figure>'; }).join('') + '</div></section>' +
      BOLUM.map(function (b) { return '<section class="v-bolum"><h2>' + b[1] + '</h2><p>' + b[2] + '</p><div class="uc" tabindex="0" aria-label="' + b[1] + ', üç yön">' + Object.keys(YON).map(function (y) { return '<figure><figcaption><b>' + y.toUpperCase() + ' · ' + YON[y].ad + '</b><button type="button" class="v-d" data-tam="' + y + '" data-or="' + b[0] + '">Tam ekran</button></figcaption>' + (b[0] === 'ayar' ? '<p class="v-ait"><b>Hoook\'a neyle ait:</b> ' + YON[y].ait + '</p>' : '') + '<div class="yuva" data-y="' + y + '" data-o="' + b[0] + '"></div></figure>'; }).join('') + '</div></section>'; }).join('') +
      '<section class="v-bolum"><h2>Notlar</h2><div class="v-not">' + Object.keys(YON).map(function (y) { var n = YON[y].n; return '<article><h3>' + y.toUpperCase() + ' · ' + YON[y].ad + '</h3><p>' + YON[y].ozet + '</p><h4>Hangi nesne neyi gösteriyor</h4><ul>' + YON[y].m.map(function (m) { return '<li><b>' + m[0] + ':</b> ' + m[1] + '</li>'; }).join('') + '</ul><h4>Neyi çözüyor</h4><p>' + n[0] + '</p><h4>Zayıf yanı</h4><p>' + n[1] + '</p><h4>Oyuna yayma</h4><p>' + n[2] + '</p></article>'; }).join('') + '</div></section>';
    v.querySelectorAll('.yuva').forEach(function (y) { y.appendChild(telefon(y.dataset.y, y.dataset.o, y.dataset.t)); });
    ayna();
  }
  function hepsi() { document.querySelectorAll('.tel').forEach(function (T) { T.ciz(); }); ayna(); }
  function ayna() {
    H.classList.toggle('buyuk', hal.buyuk); H.classList.toggle('az', hal.az); H.classList.toggle('kucuk', hal.kucuk); H.classList.toggle('gizle', hal.gizle);
    document.querySelectorAll('[data-v]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.v === 'dil' ? hal.dil === 'en' : hal[b.dataset.v]); });
  }
  function tamAc(yon, ornek) {
    var k = document.getElementById('tam'), sade = Q.get('sade') === '1'; k.hidden = false; H.classList.add('tamda');
    k.innerHTML = sade ? '' : '<nav class="v-cubuk"><button type="button" class="v-d" data-don aria-label="Vitrine dön">' + CARPI + '</button>' + ['a', 'b', 'c'].map(function (y) { return '<button type="button" class="v-d" data-gec="' + y + '" aria-pressed="' + (y === yon) + '">' + y.toUpperCase() + '</button>'; }).join('') + '<button type="button" class="v-d" data-odul>Ödül</button>' + (yon === 'b' ? '<button type="button" class="v-d" data-tusgec>' + (hal.tus === 'levha' ? 'Levha' : 'Halka') + '</button>' : '') + '</nav>';
    k.dataset.yon = yon; k.appendChild(telefon(yon, ornek)); document.getElementById('vitrin').inert = true;
  }
  function tamKapat() { var k = document.getElementById('tam'); k.hidden = true; k.innerHTML = ''; H.classList.remove('tamda'); var v = document.getElementById('vitrin'); v.inert = false; if (!v.innerHTML) sayfa(); }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('.v-d'); if (!b) return; var D = b.dataset;
    if (D.v) { if (D.v === 'dil') hal.dil = hal.dil === 'tr' ? 'en' : 'tr'; else hal[D.v] = !hal[D.v]; hepsi(); }
    else if (D.tam) { if (D.tus) hal.tus = D.tus; tamAc(D.tam, D.or); } else if ('tusgec' in D) { hal.tus = hal.tus === 'levha' ? 'genis' : 'levha'; tamAc('b', document.querySelector('#tam .tel').acikMi() || 'ayar'); } else if ('don' in D) tamKapat();
    else if (D.gec) { var a = document.querySelector('#tam .tel').acikMi(); tamAc(D.gec, a || 'ayar'); } else if ('odul' in D) document.querySelector('#tam .tel').ac('odul');
  });
  document.body.insertAdjacentHTML('beforeend', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="ptMetal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8f6034"/><stop offset="1" stop-color="#5b3a20"/></linearGradient><radialGradient id="ptIsik"><stop offset="0" stop-color="#ffb45e" stop-opacity=".62"/><stop offset=".6" stop-color="#ff8f43" stop-opacity=".2"/><stop offset="1" stop-color="#ff8f43" stop-opacity="0"/></radialGradient><radialGradient id="ptCam" cx=".5" cy=".6" r=".7"><stop offset="0" stop-color="#ffd98a"/><stop offset="1" stop-color="#d9782a"/></radialGradient></defs></svg>');
  var y = Q.get('yon'); ayna(); if (YON[y]) tamAc(y, PEN[Q.get('ornek')] ? Q.get('ornek') : 'ayar'); else sayfa();
  window.PencereVitrin = { hal: hal, hepsi: hepsi, tam: tamAc };
})();
