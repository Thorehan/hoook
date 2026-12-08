/* Hoook görsel dil 4. tur (Görev 19 B): Market ve Koleksiyon adayları, durumlar, takılar, Çıra → Koleksiyon geçişi.
   Gerçek katalog: js/ekonomi.js (KATALOG, vitrin, haftanın ürünü, KUTU, VIDEO_ATES, kilit kuralları); gerçek çizim: js/karakter.js
   + game.js'in korCiz ve kancaCiz işlevleri (sayfada okunur, tur3/sahne3.js yolu) + tur4/takilar4.js (yeni takılar).
   Oyunun kaydına (localStorage) dokunmaz: her telefonun bellekte kendi sahte kaydı var. Saat sabit: 08/12/2026 17:48. */
(function () {
  'use strict';
  var Q = new URLSearchParams(location.search), EN = Q.get('dil') === 'en';
  var EK = window.KuyuEkonomi, KK = window.KuyuKarakter, IK = window.KuyuIkon, S3 = window.Sahne3, T4 = window.Takilar4;
  var AZALT = (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || Q.get('azalt') === '1';
  var GUN = '2026-12-08', HAFTA = '2026-12-07', KALAN = { gun: 6 * 60 + 12, hafta: 5 * 1440 + 6 * 60 };

  // ---------- metin: oyunun İngilizce sözlüğü + bu taslağın yeni metinleri (taşınırken js/dil/en.js'e eklenecek) ----------
  var SOZ = (window.KuyuDilSozluk || {}).en || {};
  var EN_YENI = {
    'Market': 'Shop', 'Koleksiyon': 'Collection', 'Oyna': 'Play', 'Yarışma': 'Compete', 'Profil': 'Profile',
    'HAFTANIN ÜRÜNÜ': 'ITEM OF THE WEEK', 'Günlük vitrin': 'Daily picks', '{s} sonra yenilenir': 'new in {s}', '{g}g {s}sa': '{g}d {s}h', '{s}sa {d}dk': '{s}h {d}m',
    'Video ile': 'With a video', 'yalnız sen seçersen': 'only if you choose', 'Raflar': 'Shelves', 'Dokun, önizle, al': 'Tap, try on, buy', 'Market rafları': 'Shop shelves',
    'Kutu': 'Box', 'Kutun hazır, aç!': 'Your box is ready, open it!', '{a}/{b} video izlendi': '{a}/{b} videos watched', '{n} video izle, aç': 'Watch {n} videos to open',
    'bugün {a}/{b}': 'today {a}/{b}', 'Yarın yeni kutu': 'New box tomorrow', 'ateşböceği': 'fireflies', 'Video izle · toplanan {a}/{b}': 'Watch a video · {a}/{b} collected',
    'Bugünün videoları tamam': "Today's videos are done", 'yarın yeniden': 'again tomorrow', 'Ateşböceği': 'Fireflies', '%{n}': '{n}%',
    'Sende olan eşya çıkarsa ateşböceğine döner.': 'If you already own the item, it turns into fireflies.', 'Kutudan çıkabilenler': 'What the box can hold',
    'Hepsi yalnızca görünüş; güçlendirme satılmaz. Ateşböceği bölümlerden, Günlük ve Haftalık Kuyu\'dan, görevlerden ve günlük girişten gelir. Efsane ürünler yalnız haftanın ürünü oldukları hafta satılır; Işık, lig, bölge ve sezon ürünleri satılmaz.': 'Looks only; no power-ups for sale. Fireflies come from levels, the Daily and Weekly Well, tasks and daily login. Legendary items are sold only in their week as item of the week; Light, league, region and season items are not sold.',
    'Bugünün vitrini sende. Yarın yenisi gelir.': "You own all of today's picks. New ones tomorrow.",
    'HAFTASINDA': 'ITS WEEK', 'KUŞANILDI': 'EQUIPPED', 'SENDE': 'OWNED', 'BÖLGE': 'REGION', 'ETKİNLİK': 'EVENT', 'SEZON': 'SEASON', 'IŞIK {n}': 'LIGHT {n}', 'HAFTASI GELİNCE': 'WHEN FEATURED', 'LİG': 'LEAGUE',
    '%50 İNDİRİM': '50% OFF', 'kuşanıldı': 'equipped', 'sende': 'owned', 'kilitli': 'locked', 'yeni': 'new',
    'Bölge ödülü': 'Region reward', 'Aynı boyut ve hız, yalnız görünüş.': 'Same size and speed, looks only.',
    '{e} olarak açılır; Market\'te satılmaz.': 'Unlocks as {e}; not sold in the Shop.', 'Kuyunun ışığı {n}. seviyeye gelince kendiliğinden açılır.': 'Unlocks by itself at well light level {n}.',
    'Haftalık Kuyu\'da {lig} ligine ulaşınca açılır.': 'Unlocks when you reach {lig} league in the Weekly Well.', 'Efsane: yalnız haftanın ürünü olduğu hafta satılır.': 'Legendary: sold only in its week as item of the week.',
    'Bugün vitrinde %50 indirimli.': '50% off in today\'s picks.', 'Bugünün vitrin indirimi: video izlersen %50.': "Today's deal: watch a video for 50% off.",
    'Efsane: yalnız bu hafta satılır': 'Legendary: on sale this week only',
    'AL': 'BUY', 'KUŞAN': 'EQUIP', 'Satılmaz': 'Not for sale', '{n} eksik': '{n} short', 'Video izle, %50 indirim': 'Watch a video, 50% off', 'Vazgeç': 'Not now',
    'Bakiyen': 'Your balance', 'Nereden kazanılır?': 'Where to earn?', 'Bölümler, Günlük ve Haftalık Kuyu, görevler ve günlük giriş.': 'Levels, the Daily and Weekly Well, tasks and daily login.',
    'Video izle, +{n}': 'Watch a video, +{n}', 'Alındı ve kuşanıldı': 'Bought and equipped', "Koleksiyon'da gör": 'See in Collection', 'Tamam': 'OK',
    'Ödüllü video': 'Reward video', 'Yükleniyor…': 'Loading…', 'Video şu an yok': 'No video right now', 'İnternet bağlantını kontrol et. İzlediklerin kaybolmaz.': 'Check your connection. Videos you watched are kept.',
    'Vazgeç (ödül yok)': 'Cancel (no reward)', 'Video bitti': 'Video finished', 'Deneme sürümünde reklam yok; burada ödüllü video oynar.': 'No ads in the test build; a reward video plays here.',
    'Bugünkü kutular açıldı, yarın yenisi gelir': "Today's boxes are open, a new one comes tomorrow", 'Video izlendi. Kutu için {n} video daha.': 'Video watched. {n} more for the box.',
    '+{n} ateşböceği': '+{n} fireflies', 'Bugün %50 indirimli': '50% off today', 'Yeni: {ad}': 'New: {ad}', '{ad} sende vardı: +{n} ateşböceği': 'You had {ad}: +{n} fireflies',
    '{ad} kuşanıldı': '{ad} equipped', '{ad} çıkarıldı': '{ad} taken off', 'Kuşan': 'Equip', 'Çıkar': 'Take off', "Market'te": 'In Shop', 'Kuşanılı': 'Equipped', 'Kuşanılı · başlangıç': 'Equipped · starter',
    'Sende': 'Owned', 'Sende değil': 'Not owned', 'Işık {n}. seviyede açılır': 'Unlocks at light level {n}', '{a} / {b} ateşböceği toplandı': '{a} / {b} fireflies earned',
    'Sezona git': 'Go to season', 'ücretsiz şerit': 'free track', 'sezon kartı': 'season pass', '{n}. basamak': 'step {n}', '{e} olarak açılır': 'Unlocks as {e}', "Market'te satılmaz.": 'Not sold in the Shop.',
    "Market'te {n} ateşböceği.": '{n} fireflies in the Shop.', 'Bakiyen yetiyor': 'You can afford it', 'Bugün vitrinde, video ile %50': "In today's picks, 50% off with a video",
    'Kuşanınca oyunda da görünür.': 'Shows in the game when equipped.', 'Başlangıç görünümü.': 'Starter look.', 'Haftalık': 'Weekly',
    'Henüz çerçeven yok. Çerçeve ve rozetler sezon şeridinden gelir.': 'No frames yet. Frames and badges come from the season track.', 'Henüz rozetin yok. Çerçeve ve rozetler sezon şeridinden gelir.': 'No badges yet. Frames and badges come from the season track.',
    'Koleksiyon türleri': 'Collection types', 'Taslakta yok': 'Not in this draft', 'Çıra': 'Ember', 'Çıra: Koleksiyon': 'Ember: Collection',
    '71. BÖLÜM': 'LEVEL 71', 'Akıntı Zinciri': 'Updraft Chain', 'Eski Kule · 10/23': 'Old Tower · 10/23', 'Kış Işığı': 'Winter Light', 'OYNA': 'PLAY',
    'Günlük': 'Daily', 'Bugün': 'Today', 'Dolap': 'Wardrobe', 'Ayarlar': 'Settings', 'Ana gezinme': 'Main navigation', 'Kapat': 'Close'
  };
  var EN_EKSIK = window.__enEksik = [];
  function T(s, v) {
    var o = s;
    if (EN) { if (EN_YENI[s] != null) o = EN_YENI[s]; else if (SOZ[s] != null) o = SOZ[s]; else if (/[a-zçğıöşü]/i.test(s) && EN_EKSIK.indexOf(s) < 0) EN_EKSIK.push(s); }
    return v ? o.replace(/\{(\w+)\}/g, function (m, k) { return v[k] != null ? v[k] : m; }) : o;
  }
  function sayi(n) { return Number(n).toLocaleString(EN ? 'en-US' : 'tr-TR'); }
  function buyuk(s) { return String(s).toLocaleUpperCase(EN ? 'en-US' : 'tr-TR'); }
  function sure(dk) { var g = Math.floor(dk / 1440), s = Math.floor(dk % 1440 / 60), d = dk % 60; return g ? T('{g}g {s}sa', { g: g, s: s }) : T('{s}sa {d}dk', { s: s, d: d }); }
  function ik(ad, boy, o) { return IK.e(ad, boy || 24, o) || IK.svg(ad, '', boy); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); }

  // ---------- nadirlik: renk + biçim + yazı ----------
  function yildizYol(cx, cy, R, r) { var d = ''; for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R; d += (i ? 'L' : 'M') + (cx + q * Math.cos(a)).toFixed(2) + ' ' + (cy + q * Math.sin(a)).toFixed(2); } return d + 'Z'; }
  var ND_YOL = {
    baslangic: '<circle class="nds" cx="8" cy="8" r="5.4"/>', sira: '<circle class="nds" cx="8" cy="8" r="5.6"/>',
    nadir: '<path class="nds" d="M8 1.4L14.6 8 8 14.6 1.4 8z"/>', destansi: '<path class="nds" d="M8 1.2l5.9 3.4v6.8L8 14.8l-5.9-3.4V4.6z"/>',
    efsane: '<path class="nds" d="' + yildizYol(8, 8.6, 7.4, 3.2) + '"/>', bolge: '<path class="nds" d="M3.4 14.6V1.8h9.8l-2.4 3.4 2.4 3.4H3.4"/>'
  };
  function ndSvg(n) { return '<svg viewBox="0 0 16 16" aria-hidden="true">' + ND_YOL[n] + '</svg>'; }
  function ndOf(it) { return it.bolgeOdul ? 'bolge' : it.fiyat === 0 ? 'baslangic' : EK.nadirlik(it); }
  function ndAd(it) { var n = ndOf(it); return n === 'bolge' ? T('Bölge ödülü') : T(EK.NADIRLIK[n]); }
  function ndRozet(it, cls) { var n = ndOf(it); return '<span class="nd nd-' + n + (cls ? ' ' + cls : '') + '">' + ndSvg(n) + buyuk(ndAd(it)) + '</span>'; }
  function turAd(t) { return T(EK.TURLER[t]); }

  // ---------- tür ikonları (E 24 kuralı: konturlu dolu; edilgen D: tek çizgi) ----------
  var K = 'stroke="#1a0f2e" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';
  var TUR_E = {
    karakter: '<path d="M9.4 8.4c.3-2.4 1.4-3.8 2.6-5.4 1.2 1.6 2.3 3 2.6 5.4" fill="#ffb03f" ' + K + '/><circle cx="12" cy="14.4" r="7" fill="#f26a3a" ' + K + '/><circle cx="12" cy="13.6" r="3.1" fill="#fff" ' + K + '/><circle cx="12.7" cy="12.8" r="1.4" fill="#1a1210"/>',
    govde: '<path d="M12 3c3.2 4.4 6 7.4 6 10.8a6 6 0 0 1-12 0C6 10.4 8.8 7.4 12 3z" fill="#5ec8ff" ' + K + '/><path d="M9.2 14.2a3 3 0 0 0 2.4 2.8" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>',
    bas: '<path d="M5 15.6c0-5 3.2-8.4 7-8.4s7 3.4 7 8.4z" fill="#ff3b4e" ' + K + '/><rect x="4" y="14.6" width="16" height="4.2" rx="2" fill="#fff" ' + K + '/><circle cx="12" cy="5.8" r="2.1" fill="#fff" ' + K + '/>',
    yuz: '<path d="M6.4 11.2L2.6 10M17.6 11.2l3.8-1.2" fill="none" ' + K + '/><rect x="6.2" y="7.4" width="11.6" height="10" rx="4.4" fill="#2a2140" ' + K + '/><path d="M8.6 9.4l2.2 0-2 5" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.6" stroke-linecap="round"/>',
    atki: '<path d="M14 12.4l1.2 7.8 3.4-.8-1.6-7.6z" fill="#e2445c" ' + K + '/><path d="M3.6 8.4c5.4 2.4 11.4 2.4 16.8 0v4.6c-5.4 2.4-11.4 2.4-16.8 0z" fill="#e2445c" ' + K + '/>',
    kanca: '<path d="M12 3.4v9.8a4.4 4.4 0 1 1-4.4-4.4" fill="none" stroke="#1a0f2e" stroke-width="5" stroke-linecap="round"/><path d="M12 3.4v9.8a4.4 4.4 0 1 1-4.4-4.4" fill="none" stroke="#f6ead2" stroke-width="2.2" stroke-linecap="round"/>',
    ip: '<path d="M3.6 7.4c4.2 0 4.2 4 8.4 4s4.2-4 8.4-4M3.6 14.2c4.2 0 4.2 4 8.4 4s4.2-4 8.4-4" fill="none" stroke="#1a0f2e" stroke-width="4.6" stroke-linecap="round"/><path d="M3.6 7.4c4.2 0 4.2 4 8.4 4s4.2-4 8.4-4M3.6 14.2c4.2 0 4.2 4 8.4 4s4.2-4 8.4-4" fill="none" stroke="#e9dcc0" stroke-width="2.2" stroke-linecap="round"/>',
    iz: '<path d="M3.4 20.4l5-5M6.8 21.6l3-3" stroke="#1a0f2e" stroke-width="4.2" stroke-linecap="round"/><path d="M3.4 20.4l5-5M6.8 21.6l3-3" stroke="#ffe066" stroke-width="2" stroke-linecap="round"/><path d="' + yildizYol(14.6, 9.6, 6.6, 2.9) + '" fill="#ffe066" ' + K + '/>',
    alev: '<path d="M12 2.8c2.8 3.6 5.6 6 5.6 9.8A5.6 5.6 0 0 1 6.4 12.6c0-2.6 1.8-4.4 2.8-5.8.3 2 1.1 3 2.2 3.6C11.6 7.8 11.3 5.2 12 2.8z" fill="#ff7a2f" ' + K + '/><path d="M12 13c1.2 1.3 2 2.3 2 3.5a2 2 0 0 1-4 0c0-1.2.8-2.2 2-3.5z" fill="#ffe066"/>',
    cerceve: '<rect x="3.6" y="3.6" width="16.8" height="16.8" rx="5" fill="#8fd6ff" ' + K + '/><rect x="7.4" y="7.4" width="9.2" height="9.2" rx="3" fill="#241d3a" stroke="#1a0f2e" stroke-width="1.6"/>',
    rozet: '<path d="M8.4 15.6l-1.6 6 3-1.4 2.2 2 .4-6.4M15.6 15.6l1.6 6-3-1.4" fill="#3b4fc4" ' + K + '/><path d="M12 2.6l7 4v8l-7 4-7-4v-8z" fill="#ffcf3f" ' + K + '/>'
  };
  var TUR_D = {
    karakter: '<circle cx="12" cy="14" r="7"/><circle cx="12" cy="13.4" r="2.6"/><path d="M10 7.6c.4-1.8 1-3 2-4.4 1 1.4 1.6 2.6 2 4.4"/>',
    govde: '<path d="M12 3c3.2 4.4 6 7.4 6 10.8a6 6 0 0 1-12 0C6 10.4 8.8 7.4 12 3z"/>', bas: '<path d="M5 15.6c0-5 3.2-8.4 7-8.4s7 3.4 7 8.4M4.4 15.6h15.2v3H4.4z"/>',
    yuz: '<rect x="6.2" y="7.4" width="11.6" height="10" rx="4.4"/><path d="M6.2 11L2.6 10M17.8 11l3.6-1"/>', atki: '<path d="M3.6 8.4c5.4 2.4 11.4 2.4 16.8 0v4.6c-5.4 2.4-11.4 2.4-16.8 0zM14.4 13.6l1 6.4 2.8-.6-1.2-6.4"/>',
    kanca: '<path d="M12 3.4v9.8a4.4 4.4 0 1 1-4.4-4.4"/>', ip: '<path d="M3.6 7.4c4.2 0 4.2 4 8.4 4s4.2-4 8.4-4M3.6 14.2c4.2 0 4.2 4 8.4 4s4.2-4 8.4-4"/>',
    iz: '<path d="M3.4 20.4l5-5M6.8 21.6l3-3M' + yildizYol(14.6, 9.6, 6.6, 2.9).slice(1) + '"/>', alev: '<path d="M12 2.8c2.8 3.6 5.6 6 5.6 9.8A5.6 5.6 0 0 1 6.4 12.6c0-2.6 1.8-4.4 2.8-5.8.3 2 1.1 3 2.2 3.6C11.6 7.8 11.3 5.2 12 2.8z"/>',
    cerceve: '<rect x="3.6" y="3.6" width="16.8" height="16.8" rx="5"/><rect x="7.6" y="7.6" width="8.8" height="8.8" rx="2.6"/>', rozet: '<path d="M12 2.6l7 4v8l-7 4-7-4v-8z"/>'
  };
  function turIk(t, boy) {
    return '<svg class="ik tik-d" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' + TUR_D[t] + '</g></svg>' +
      '<svg class="ik tik-e" viewBox="0 0 24 24" aria-hidden="true">' + TUR_E[t] + '</svg>';
  }

  // ---------- çizim yardımcıları ----------
  var kancaCiz = function (c, bicim, renkK, aci) {
    if (aci) c.rotate(aci);
    c.strokeStyle = renkK || '#cfd7d4'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(-4, 0); c.lineTo(4, 0); c.moveTo(4, 0); c.lineTo(0, -5); c.moveTo(4, 0); c.lineTo(0, 5); c.stroke();
  };
  var kancaKaynak = 'yedek (ok)';
  function kancaHazir() {
    return fetch('../../../js/game.js', { cache: 'no-store' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (m) {
      var a = m.indexOf('function kancaCiz('); if (a < 0) return;
      var kalan = m.slice(a), e = /\r?\n  \}\r?\n/.exec(kalan); if (!e) return;
      try { kancaCiz = new Function(kalan.slice(0, e.index + e[0].length) + '\nreturn kancaCiz;')(); kancaKaynak = 'game.js kancaCiz (canlı okundu)'; } catch (x) {}
    }).catch(function () {});
  }
  function hex(h) { var m = /^#?([0-9a-f]{6})$/i.exec(h || ''); if (!m) return null; var n = parseInt(m[1], 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function rgba(h, a) { var x = hex(h) || [255, 154, 60]; return 'rgba(' + x[0] + ',' + x[1] + ',' + x[2] + ',' + a + ')'; }
  function ipBoya(c, ip, x0, y0, x1, y1, t) {
    if (ip !== 'kuzey') return T4.renkCoz(ip || '#e9dcc0', t);
    var g = c.createLinearGradient(x0, y0, x1, y1); for (var k = 0; k <= 3; k++) g.addColorStop(k / 3, T4.renkCoz('kuzey', t + k * 0.9)); return g;
  }
  // alev: Çıra'nın çevresinde renkli hale ve yukarı kıvrılan diller (önizleme için sade çizim)
  function alevAura(c, x, y, r, t, r1, r2) {
    var g = c.createRadialGradient(x, y, r * 0.6, x, y, r * 2.1); g.addColorStop(0, rgba(r1, 0.5)); g.addColorStop(1, rgba(r1, 0)); c.fillStyle = g; c.fillRect(x - r * 2.2, y - r * 2.2, r * 4.4, r * 4.4);
    for (var k = 0; k < 5; k++) {
      var a = -Math.PI / 2 + (k - 2) * 0.42, boy = r * (0.75 + 0.22 * Math.sin(t * 7 + k * 1.7)), bx = x + Math.cos(a) * r * 0.8, by = y + Math.sin(a) * r * 0.8, ux = bx + Math.cos(a) * boy, uy = by + Math.sin(a) * boy - r * 0.2, w = r * 0.22;
      c.fillStyle = rgba(r1, 0.85); c.beginPath(); c.moveTo(bx - Math.sin(a) * w, by + Math.cos(a) * w); c.quadraticCurveTo(bx + Math.cos(a) * boy * 0.6, by + Math.sin(a) * boy * 0.6 - w, ux, uy); c.quadraticCurveTo(bx + Math.cos(a) * boy * 0.5 + w, by + Math.sin(a) * boy * 0.5, bx + Math.sin(a) * w, by - Math.cos(a) * w); c.closePath(); c.fill();
      c.fillStyle = rgba(r2 || '#fff0b0', 0.8); c.beginPath(); c.arc(bx + Math.cos(a) * boy * 0.35, by + Math.sin(a) * boy * 0.35, w * 0.45, 0, 6.29); c.fill();
    }
  }
  // ipte asılı Çıra. o: { ax, ay (halka), ip (boy), aci, r, L, t, bak, kirp, nefes, izAci (fonksiyon: zaman → açı) }
  function asiliCiz(c, o) {
    var t = o.t, L = o.L, a = o.aci, x = o.ax + Math.sin(a) * o.ip, y = o.ay + Math.cos(a) * o.ip + (o.nefes || 0), r = o.r;
    if (o.izAci) {
      var izc = L.iz === 'atki' ? T4.renkCoz(L.atki, t) : T4.renkCoz(L.iz, t); c.strokeStyle = izc; c.lineCap = 'round';
      for (var i = 1; i < 8; i++) { var a1 = o.izAci(t - (i - 1) * 0.05), a2 = o.izAci(t - i * 0.05); c.lineWidth = r * (0.34 - i * 0.04); c.globalAlpha = 1 - i * 0.12; c.beginPath(); c.moveTo(o.ax + Math.sin(a1) * o.ip, o.ay + Math.cos(a1) * o.ip); c.lineTo(o.ax + Math.sin(a2) * o.ip, o.ay + Math.cos(a2) * o.ip); c.stroke(); }
      c.globalAlpha = 1;
    }
    var s = Math.max(1.2, Math.min(2.4, r / 26));
    c.save(); c.translate(o.ax, o.ay - 6 * s); c.scale(s, s); kancaCiz(c, L.kanca, '#e6eeec', -Math.PI / 2); c.restore();
    c.lineWidth = Math.max(2.5, r * 0.07); c.strokeStyle = '#d08a45'; c.beginPath(); c.arc(o.ax, o.ay, Math.max(7, r * 0.17), 0, 6.29); c.stroke();
    c.strokeStyle = ipBoya(c, L.ip, o.ax, o.ay, x, y, t); c.lineWidth = Math.max(2, r * 0.055); c.lineCap = 'round';
    c.beginPath(); c.moveTo(o.ax + Math.sin(a) * Math.max(7, r * 0.17), o.ay + Math.cos(a) * Math.max(7, r * 0.17)); c.lineTo(x - Math.sin(a) * r * 0.2, y - Math.cos(a) * r * 0.9); c.stroke();
    if (o.alev) alevAura(c, x, y, r, t, L.alev, L.alev2);
    c.save(); c.translate(x, y); c.rotate(a * 0.45); T4.ciz(c, 0, 0, r, t, L, o.bak, { kirp: o.kirp }); c.restore();
    if (L.cerceve && KK.cerceve) { var sk = r * 3.1; KK.cerceve(c, L.cerceve, x - sk / 2, y - sk * 0.56, sk, t); }
    if (L.rozet && KK.rozet) KK.rozet(c, L.rozet, x + r * 1.55, y - r * 0.55, r * 0.42, t);
    return { x: x, y: y };
  }

  // ---------- küçük resimler (her eşya bir kez; başlangıç görünümünün üstünde) ----------
  var TABAN = EK.ensure({ cuzdan: { ates: 0, kazanilan: 0, harcanan: 0 }, best: {} });
  function kolEk(it) { var ek = {}; ek[it.tur] = it.id; return ek; }
  var RES = {};
  function resim(it) {
    if (RES[it.id]) return RES[it.id];
    var S = 88, d = 2, cv = document.createElement('canvas'); cv.width = cv.height = S * d;
    var c = cv.getContext('2d'); c.scale(d, d);
    var L = EK.gorunum(TABAN, kolEk(it)), t = 0.6, bak = { x: 0.25, y: -0.3 };
    if (it.tur === 'kanca') { c.translate(S / 2, S / 2 + 4); c.scale(3.4, 3.4); kancaCiz(c, it.renk, '#e6eeec', -Math.PI / 2); }
    else if (it.tur === 'ip') { c.strokeStyle = ipBoya(c, it.renk, 18, 16, 70, 72, 0.9); c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(18, 16); c.bezierCurveTo(70, 28, 18, 58, 70, 72); c.stroke(); }
    else if (it.tur === 'iz') { var izc = it.renk === 'atki' ? T4.renkCoz(L.atki, 0.9) : T4.renkCoz(it.renk, 0.9); c.strokeStyle = izc; c.lineCap = 'round'; for (var q = 0; q < 5; q++) { c.globalAlpha = 1 - q * 0.17; c.lineWidth = 13 - q * 2; c.beginPath(); c.moveTo(16 + q * 11, 70 - q * 10); c.lineTo(27 + q * 11, 59 - q * 10); c.stroke(); } c.globalAlpha = 1; }
    else if (it.tur === 'alev') { alevAura(c, S / 2, S / 2 + 10, 16, 0.4, it.renk, it.renk2); T4.ciz(c, S / 2, S / 2 + 10, 16, t, EK.gorunum(TABAN), bak); }
    else if (it.tur === 'cerceve') { T4.ciz(c, S / 2, S / 2 + 6, 18, t, EK.gorunum(TABAN), bak); if (it.renk) KK.cerceve(c, it.renk, S * 0.17, S * 0.14, S * 0.66, t); else { c.setLineDash([5, 5]); c.strokeStyle = 'rgba(246,238,221,.45)'; c.lineWidth = 3; c.strokeRect(S * 0.17, S * 0.14, S * 0.66, S * 0.66); } }
    else if (it.tur === 'rozet') { if (it.renk) KK.rozet(c, it.renk, S / 2, S * 0.4, S * 0.26, t); else { c.setLineDash([5, 5]); c.strokeStyle = 'rgba(246,238,221,.45)'; c.lineWidth = 3; c.beginPath(); for (var h = 0; h < 6; h++) { var ha = h / 6 * 6.283 - Math.PI / 2; c.lineTo(S / 2 + Math.cos(ha) * 22, S / 2 + Math.sin(ha) * 22); } c.closePath(); c.stroke(); } }
    else if (it.tur === 'bas') T4.ciz(c, S / 2, S / 2 + 16, 22, t, L, bak);
    else if (it.tur === 'atki' && it.sekil) T4.ciz(c, S / 2, S / 2 - 4, 22, t, L, bak);
    else T4.ciz(c, S / 2, S / 2 + 4, it.tur === 'karakter' ? 25 : 26, t, L, bak);
    return (RES[it.id] = cv.toDataURL());
  }

  // ---------- telefon (bir aday, kendi sahte kaydıyla) ----------
  var SAHIP = ['bas-bere', 'atki-kiraz', 'atki-mor', 'kanca-capa', 'yuz-biyik', 'govde-deniz', 'ip-gok', 'iz-kar', 'kr-kibrit'];
  function yeniKayit(ates) {
    var sv = { cuzdan: { ates: ates == null ? 1240 : ates, kazanilan: 2400, harcanan: 1160 }, dolap: { sahip: SAHIP.slice(), kusan: {} }, best: {} };
    EK.ensure(sv); EK.bolgeOdul(sv, 'tas1'); EK.bolgeOdul(sv, 'maden1');
    return sv;
  }
  function sahip(sv, id) { return sv.dolap.sahip.indexOf(id) >= 0; }
  var SEKMELER = [['market', 'Market', 'market'], ['kol', 'Koleksiyon', 'koleksiyon'], ['ana', 'Oyna', 'oyna'], ['yarisma', 'Yarışma', 'yarisma'], ['profil', 'Profil', 'profil']];
  var TELLER = {};

  function Tel(o) {
    this.o = o; this.sv = yeniKayit(o.ates); this.d = { mTur: 'karakter', kTur: o.kTur || 'karakter', kSec: o.kSec || null, urun: null };
    this.ekran = o.ekran || 'market'; this.itki = null; this.gec = null; this.ptr = null; this.videoHata = false; this.yer = {};
    var el = this.el = document.createElement('div');
    el.className = 'tel uy' + (o.kisa ? ' kisa' : ''); el.id = 'tel-' + o.id;
    el.style.cssText = '--w:' + o.w + 'px;--h:' + o.h + 'px;--st:' + o.st + 'px;--alt:' + o.alt + 'px';
    el.innerHTML = '<canvas class="cv"></canvas><div class="durum"><span>9:41</span><i></i></div>' +
      '<section class="ekr ekr-market m-' + o.am.toLowerCase() + '" data-ekr="market" hidden></section>' +
      '<section class="ekr ekr-kol k-' + o.ak.toLowerCase() + '" data-ekr="kol" hidden></section>' +
      '<section class="ekr ekr-ana" data-ekr="ana" hidden></section>' +
      '<nav class="altbar" data-blok="altbar" aria-label="' + T('Ana gezinme') + '">' + SEKMELER.map(function (s) { return '<button type="button" data-sekme="' + s[0] + '">' + IK.e(s[2], 24, { tur: 'd', cls: 'ab-d' }) + IK.e(s[2], 28, { cls: 'ab-e' }) + '<span>' + T(s[1]) + '</span></button>'; }).join('') + '<i class="ab-cizgi" aria-hidden="true"></i></nav>' +
      '<div class="sayfa-ort" hidden role="dialog" aria-modal="true"><div class="sayfa"></div></div>' +
      '<div class="video-ort" hidden role="dialog" aria-modal="true"></div>' +
      '<div class="tost" hidden aria-live="polite"><span></span></div><div class="ev-cizgi"></div>';
    this.cv = el.querySelector('canvas.cv');
    var self = this;
    el.addEventListener('click', function (e) { self.tikla(e); });
    el.addEventListener('pointermove', function (e) { var R = el.getBoundingClientRect(); self.ptr = { x: e.clientX - R.left, y: e.clientY - R.top, t: performance.now() }; });
    this.surukleKur();
    TELLER[o.id] = this;
  }
  Tel.prototype.$ = function (s) { return this.el.querySelector(s); };
  Tel.prototype.$$ = function (s) { return [].slice.call(this.el.querySelectorAll(s)); };
  Tel.prototype.hapAtes = function (arti) { return '<span class="hap" aria-label="' + sayi(this.sv.cuzdan.ates) + ' ' + T('ateşböceği') + '">' + ik('ates', 24) + '<b>' + sayi(this.sv.cuzdan.ates) + '</b>' + '' + '</span>'; };
  Tel.prototype.hapAltin = function () { return '<span class="hap">' + ik('altin', 24) + '<b>' + sayi(35) + '</b></span>'; };

  Tel.prototype.baslat = function () {
    this.renderAna(); this.renderMarket(); this.renderKol();
    this.goster(this.ekran, true);
    var self = this;
    S3.ekle({ el: this.el, ciz: function (t) { self.kare(t); } });
  };

  // ---------- ekran değişimi ----------
  Tel.prototype.goster = function (ekran, hemen) {
    var self = this, once = this.ekran;
    if (!hemen && once !== ekran && ((once === 'ana' && ekran === 'kol') || (once === 'kol' && ekran === 'ana'))) { this.gecisBaslat(this.o.gecis || 'G2', ekran === 'kol' ? 1 : -1); return; }
    this.ekran = ekran; this.urunKapat(true);
    this.$$('.ekr').forEach(function (s) { s.hidden = s.dataset.ekr !== ekran; s.style.opacity = ''; });
    this.sekmeIsaret(ekran);
    requestAnimationFrame(function () { self.olcu(); });
  };
  Tel.prototype.sekmeIsaret = function (ekran) {
    var i = SEKMELER.map(function (s) { return s[0]; }).indexOf(ekran), bar = this.$('.altbar');
    this.$$('.altbar [data-sekme]').forEach(function (b) { if (b.dataset.sekme === ekran) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    var w = this.o.w - 8; this.$('.ab-cizgi').style.left = (4 + (i + 0.5) * w / 5) + 'px';
    if (bar) bar.dataset.ekr = ekran;
  };
  // Çıra'nın yerleri ekrandaki kutulardan ölçülür (halka, ip boyu, r)
  Tel.prototype.olcu = function () {
    var R = this.el.getBoundingClientRect(), o = this.o;
    var a = this.$('.ekr-ana .a-orta');
    if (a && !this.$('.ekr-ana').hidden) { var ra = a.getBoundingClientRect(), top = ra.top - R.top, h = ra.height, r = Math.round(o.h * 0.22 / 4.3); this.yer.ana = { ax: o.w / 2, ay: top + h * 0.3, ip: h * 0.3, r: r }; var cb = this.$('.a-cira'); if (cb) { cb.style.top = (h * 0.6 - 60) + 'px'; cb.style.height = '120px'; } }
    var k = this.$('.ekr-kol [data-sahne="kol"]');
    if (k && !this.$('.ekr-kol').hidden) {
      var rk = k.getBoundingClientRect(), kt = rk.top - R.top, kh = rk.height, kx = rk.left - R.left + rk.width / 2, B = o.ak === 'B';
      var rr = Math.round(Math.max(28, Math.min(B ? 60 : 78, kh * (B ? 0.235 : 0.27), rk.width * (B ? 0.3 : 0.2))));
      var cy = kt + kh - rr * (B ? 1.3 : 1.32), ay = kt + (B ? 12 : 16);
      this.yer.kol = { ax: kx, ay: ay, ip: Math.max(rr * 1.6, cy - ay), r: rr, ox: B ? rk.left - R.left : 0, oy: B ? kt : 0, ow: rk.width, oh: kh };
    }
  };

  // ---------- Market ----------
  Tel.prototype.urunDurum = function (it) {
    var sv = this.sv, has = sahip(sv, it.id), on = sv.dolap.kusan[it.tur] === it.id, f = EK.fiyatBugun(sv, it.id, GUN);
    function kilit(m) { return { kilit: 1, hap: '<span class="fy kilit">' + ik('kilit', 18) + m + '</span>', metin: m }; }
    if (on) return { sahip: 1, on: 1, hap: '<span class="fy sende">' + ik('tik', 18) + T('KUŞANILDI') + '</span>', metin: T('kuşanıldı') };
    if (has) return { sahip: 1, hap: '<span class="fy sende">' + T('SENDE') + '</span>', metin: T('sende') };
    if (it.bolgeOdul) return kilit(T('BÖLGE'));
    if (it.sezon) return kilit(T('SEZON'));
    if (it.etkinlik) return kilit(T('ETKİNLİK'));
    if (it.isik) return kilit(T('IŞIK {n}', { n: it.isik }));
    if (it.lig != null) return kilit(buyuk(T(EK.LIG[it.lig].ad)));
    if (!EK.satista(it.id, HAFTA)) return kilit(T('HAFTASI GELİNCE'));
    var yet = sv.cuzdan.ates >= f;
    return { fiyat: f, yet: yet, hap: '<span class="fy' + (yet ? '' : ' yetmez') + '">' + ik('ates', 22) + sayi(f) + (f < it.fiyat ? '<s>' + sayi(it.fiyat) + '</s>' : '') + '</span>', metin: sayi(f) + ' ' + T('ateşböceği') };
  };
  Tel.prototype.urunKart = function (it, ind) {
    var B = this.o.am === 'B', n = ndOf(it), st = this.urunDurum(it), yeni = !st.sahip && EK.urunYeniMi(this.sv, it.id, GUN, HAFTA);
    var indirimde = ind && EK.fiyatBugun(this.sv, it.id, GUN) < it.fiyat;
    var serit = ind && !st.sahip ? '<span class="etiket-rozet"' + (B ? ' style="left:8px;right:auto"' : '') + '>' + (indirimde ? T('%50 İNDİRİM') : ik('video', 16) + T('%{n}', { n: 50 })) + '</span>' : '';
    var res = '<span class="res n-' + n + '"><img src="' + resim(it) + '" alt="">' + (B ? ndRozet(it, 'hap-ic') : '') + '</span>';
    var bilgi = '<span class="mu-bilgi"><span class="ad">' + it.ad + '</span>' + (B ? '<span class="tur-ad">' + turAd(it.tur) + '</span>' + st.hap : '<span class="alt">' + ndRozet(it) + '<span class="tur-ad">· ' + turAd(it.tur) + '</span></span>') + '</span>';
    var aria = it.ad + (yeni ? ', ' + T('yeni') : '') + ', ' + ndAd(it) + ', ' + turAd(it.tur) + ', ' + st.metin;
    return '<button type="button" class="g-kart m-urun' + (st.sahip ? ' sahip' : '') + (st.kilit ? ' kilitli' : '') + '" data-urun="' + it.id + '" aria-label="' + esc(aria) + '">' + (yeni ? '<i class="nokta yeni-nokta" aria-hidden="true"></i>' : '') + serit + res + bilgi + (B ? '' : st.hap) + '</button>';
  };
  Tel.prototype.kutuKart = function () {
    var kd = EK.kutuDurum(this.sv, GUN), kv = kd.izlenen >= kd.video ? T('Kutun hazır, aç!') : kd.izlenen ? T('{a}/{b} video izlendi', { a: kd.izlenen, b: kd.video }) : T('{n} video izle, aç', { n: kd.video });
    var pip = ''; for (var i = 0; i < kd.video; i++) pip += '<i class="' + (i < kd.izlenen ? 'ok' : '') + '"></i>';
    return '<button type="button" class="g-kart m-kutu' + (kd.kalan ? '' : ' bitti') + '" data-eylem="kutu" aria-label="' + esc(T('Kutu') + ': ' + (kd.kalan ? kv : T('Yarın yeni kutu'))) + '"><span class="ik-kap">' + ik('hediye', 48) + '</span><span class="mx-bilgi"><b>' + T('Kutu') + '</b><small>' + (kd.kalan ? kv : T('Yarın yeni kutu')) + '</small>' + (kd.kalan ? '<span class="pipler kutu-pip" aria-hidden="true">' + pip + '</span><small>' + T('bugün {a}/{b}', { a: kd.kalan, b: kd.gunluk }) + '</small>' : '') + '</span></button>';
  };
  Tel.prototype.vatesKart = function () {
    var vd = EK.videoAtesDurum(this.sv, GUN);
    var pip = vd.merdiven.map(function (m, i) { return '<i class="' + (i < vd.izlenen ? 'ok' : i === vd.izlenen ? 'sira-bu' : '') + '">+' + m + '</i>'; }).join('');
    return '<button type="button" class="g-kart m-vates' + (vd.kalan ? '' : ' bitti') + '" data-eylem="vates" aria-label="' + esc(vd.kalan ? T('+{n} ateşböceği', { n: vd.odul }) : T('Bugünün videoları tamam')) + '"><span class="ik-kap">' + ik('video', 48) + '</span><span class="mx-bilgi"><b>' + (vd.kalan ? T('+{n} ateşböceği', { n: vd.odul }) : T('Bugünün videoları tamam')) + '</b><small>' + (vd.kalan ? T('Video izle · toplanan {a}/{b}', { a: vd.toplanan, b: vd.toplam }) : T('yarın yeniden')) + '</small><span class="pipler" aria-hidden="true">' + pip + '</span></span></button>';
  };
  Tel.prototype.olasilik = function () {
    var kd = EK.kutuDurum(this.sv, GUN);
    return '<div class="m-olas"><div class="ol-sira">' + kd.olasilik.map(function (o) {
      return o[0] === 'ates' ? '<span class="ol">' + ik('ates', 16) + T('Ateşböceği') + ' ' + T('%{n}', { n: o[1] }) + ' (' + kd.ates.join('–') + ')</span>' : '<span class="ol nd-' + o[0] + '"><span class="nd nd-' + o[0] + '">' + ndSvg(o[0]) + '</span>' + T(EK.NADIRLIK[o[0]]) + ' ' + T('%{n}', { n: o[1] }) + '</span>';
    }).join('') + '</div><p>' + T('Sende olan eşya çıkarsa ateşböceğine döner.') + '</p></div>';
  };
  Tel.prototype.renderMarket = function (koru) {
    var sv = this.sv, d = this.d, self = this, kay = this.$('.ekr-market .kay'), y = kay && koru ? kay.scrollTop : 0;
    var hu = EK.item(EK.haftalikUrun(HAFTA)), v = EK.vitrin(GUN), hst = this.urunDurum(hu), hyeni = !hst.sahip && EK.urunYeniMi(sv, hu.id, GUN, HAFTA);
    var h = '<div class="ust" data-blok="ust"><h1>' + T('Market') + '</h1>' + this.hapAtes() + this.hapAltin() + '</div><div class="kay">';
    h += '<button type="button" class="g-kart m-hafta" data-urun="' + hu.id + '" aria-label="' + esc(T('HAFTANIN ÜRÜNÜ') + ', ' + hu.ad + ', ' + ndAd(hu) + ', ' + hst.metin) + '">' + (hyeni ? '<i class="nokta yeni-nokta" aria-hidden="true"></i>' : '') +
      '<span class="res n-' + ndOf(hu) + '"><canvas data-cv="hafta"></canvas></span><span class="mh-bilgi"><span class="mh-ust">' + T('HAFTANIN ÜRÜNÜ') + '</span><span class="mh-sure">' + ik('saat', 16) + sure(KALAN.hafta) + '</span>' +
      '<b class="mh-ad">' + hu.ad + '</b><span class="m-urun alt" style="display:flex;gap:6px;flex-wrap:wrap">' + ndRozet(hu) + '<span class="tur-ad">· ' + turAd(hu.tur) + '</span></span>' + (ndOf(hu) === 'efsane' ? '<span class="mh-not">' + T('Efsane: yalnız bu hafta satılır') + '</span>' : '') + hst.hap + '</span></button>';
    var vyeni = EK.yeniVarMi(sv, GUN, HAFTA, 'vitrin'), hepsi = v.urunler.every(function (id) { return sahip(sv, id); });
    h += '<div class="bas"><h2>' + T('Günlük vitrin') + (vyeni ? '<i class="nokta" aria-label="' + T('yeni') + '"></i>' : '') + '</h2><small>' + ik('saat', 16) + T('{s} sonra yenilenir', { s: sure(KALAN.gun) }) + '</small></div>';
    if (hepsi) h += '<p class="bos-durum" style="margin:0 0 10px">' + T('Bugünün vitrini sende. Yarın yenisi gelir.') + '</p>';
    h += '<div class="vit">' + v.urunler.map(function (id) { return self.urunKart(EK.item(id), id === v.indirimli); }).join('') + '</div>';
    h += '<div class="bas"><h2>' + T('Video ile') + '</h2><small>' + T('yalnız sen seçersen') + '</small></div><div class="m-ekstra">' + this.kutuKart() + this.vatesKart() + '</div>' + this.olasilik();
    var turler = EK.satilikTurler(); if (turler.indexOf(d.mTur) < 0) d.mTur = 'karakter';
    h += '<div class="bas"><h2>' + T('Raflar') + '</h2><small>' + T('Dokun, önizle, al') + '</small></div>';
    h += '<div class="cip-bar"><div class="yatay" role="tablist" aria-label="' + T('Market rafları') + '">' + turler.map(function (t) { var y2 = EK.sekmeYeniMi(sv, t, GUN, HAFTA); return '<button type="button" class="cip" role="tab" data-mtur="' + t + '" aria-selected="' + (t === d.mTur) + '">' + turIk(t) + turAd(t) + (y2 ? '<i class="nokta" aria-hidden="true"></i>' : '') + '</button>'; }).join('') + '</div></div>';
    var NS = { baslangic: 0, sira: 1, nadir: 2, destansi: 3, efsane: 4 };
    var liste = EK.KATALOG.filter(function (it) { return it.tur === d.mTur && it.fiyat !== 0 && !it.sezon; }).sort(function (a, b) { return (sahip(sv, a.id) - sahip(sv, b.id)) || (NS[EK.nadirlik(a)] - NS[EK.nadirlik(b)]) || ((a.fiyat || 0) - (b.fiyat || 0)); });
    h += '<div class="liste">' + liste.map(function (it) { return self.urunKart(it, false); }).join('') + '</div>';
    h += '<p class="m-not">' + T('Hepsi yalnızca görünüş; güçlendirme satılmaz. Ateşböceği bölümlerden, Günlük ve Haftalık Kuyu\'dan, görevlerden ve günlük girişten gelir. Efsane ürünler yalnız haftanın ürünü oldukları hafta satılır; Işık, lig, bölge ve sezon ürünleri satılmaz.') + '</p></div>';
    var sec = this.$('.ekr-market'); sec.innerHTML = h;
    if (koru) this.$('.ekr-market .kay').scrollTop = y;
    this.haftaCv = this.$('[data-cv="hafta"]');
  };

  // ---------- ürün sayfası ----------
  // mod: undefined (bugünkü durum) | 'basari' (alındı)
  Tel.prototype.sayfaHtml = function (id, mod) {
    var it = EK.item(id), sv = this.sv, st = this.urunDurum(it), v = EK.vitrin(GUN), has = sahip(sv, id), f = st.fiyat;
    var not = it.tur === 'karakter' ? T('Aynı boyut ve hız, yalnız görünüş.') : '';
    if (it.sezon || it.etkinlik) not = T('{e} olarak açılır; Market\'te satılmaz.', { e: it.etkinlik });
    else if (it.isik) not = T('Kuyunun ışığı {n}. seviyeye gelince kendiliğinden açılır.', { n: it.isik });
    else if (it.lig != null) not = T('Haftalık Kuyu\'da {lig} ligine ulaşınca açılır.', { lig: T(EK.LIG[it.lig].ad) });
    else if (!has && !EK.satista(id, HAFTA)) not = T('Efsane: yalnız haftanın ürünü olduğu hafta satılır.');
    else if (id === v.indirimli && !has) not = EK.fiyatBugun(sv, id, GUN) < it.fiyat ? T('Bugün vitrinde %50 indirimli.') : T('Bugünün vitrin indirimi: video izlersen %50.');
    var e = '', alt = '<div class="s-alt"><button type="button" class="dg-metin" data-eylem="kapat">' + T('Vazgeç') + '</button></div>';
    if (mod === 'basari') { e = '<div class="basari" role="status">' + ik('tik', 28) + T('Alındı ve kuşanıldı') + '</div><button type="button" class="g-dugme dg-ikincil dg-kucuk" data-eylem="kol-git">' + T("Koleksiyon'da gör") + '</button>'; alt = '<div class="s-alt"><button type="button" class="dg-metin" data-eylem="kapat">' + T('Tamam') + '</button></div>'; }
    else if (st.on) e = '<button type="button" class="g-dugme" disabled>' + T('KUŞANILDI') + '</button>';
    else if (has) e = '<button type="button" class="g-dugme" data-eylem="giy">' + T('KUŞAN') + '</button>';
    else if (st.kilit) e = '<button type="button" class="g-dugme" disabled>' + T('Satılmaz') + '</button>';
    else if (!st.yet) {
      var vd = EK.videoAtesDurum(sv, GUN);
      e = '<button type="button" class="g-dugme" disabled>' + ik('ates', 28) + T('{n} eksik', { n: sayi(f - sv.cuzdan.ates) }) + '</button><div class="s-yardim"><b>' + T('Nereden kazanılır?') + '</b>' + T('Bölümler, Günlük ve Haftalık Kuyu, görevler ve günlük giriş.') + '</div>' +
        (vd.kalan ? '<button type="button" class="g-dugme dg-ikincil dg-kucuk" data-eylem="vates">' + ik('video', 20) + T('Video izle, +{n}', { n: vd.odul }) + '</button>' : '');
    } else {
      e = '<button type="button" class="g-dugme" data-eylem="al">' + T('AL') + ' · ' + ik('ates', 28) + sayi(f) + '</button><p class="s-bakiye">' + T('Bakiyen') + ' ' + ik('ates', 16) + '<b>' + sayi(sv.cuzdan.ates) + '</b> → <b>' + sayi(sv.cuzdan.ates - f) + '</b></p>';
      if (id === v.indirimli && f === it.fiyat) e += '<button type="button" class="g-dugme dg-ikincil dg-kucuk" data-eylem="vindirim">' + ik('video', 20) + T('Video izle, %50 indirim') + '</button>';
    }
    return '<i class="tutamak" aria-hidden="true"></i><div class="s-onizle"><canvas data-cv="sayfa"></canvas></div><div class="s-ust">' + ndRozet(it) + '<span class="tur-ad">· ' + turAd(it.tur) + '</span></div>' +
      '<h3 id="sa-' + this.o.id + '">' + it.ad + '</h3><p class="s-not">' + not + '</p><div class="s-eylem">' + e + '</div>' + alt;
  };
  Tel.prototype.urunAc = function (id, mod) {
    var sv = this.sv;
    if (EK.urunYeniMi(sv, id, GUN, HAFTA)) { EK.urunGordu(sv, id, GUN, HAFTA); this.renderMarket(true); }
    this.d.urun = id;
    var ort = this.$('.sayfa-ort'), s = this.$('.sayfa');
    s.innerHTML = this.sayfaHtml(id, mod); ort.setAttribute('aria-labelledby', 'sa-' + this.o.id);
    clearTimeout(this.kapT); ort.classList.remove('kapaniyor'); s.style.transform = ''; ort.hidden = false;
    this.sayfaCv = s.querySelector('[data-cv="sayfa"]');
    if (!AZALT && !mod) { s.style.transition = 'none'; s.style.transform = 'translateY(100%)'; void s.offsetWidth; s.style.transition = ''; s.style.transform = ''; }
  };
  Tel.prototype.urunKapat = function (hemen) {
    var ort = this.$('.sayfa-ort'), self = this; this.d.urun = null; if (!ort || ort.hidden) return;
    if (hemen === true || AZALT) { ort.hidden = true; return; }
    ort.classList.add('kapaniyor'); this.kapT = setTimeout(function () { ort.hidden = true; ort.classList.remove('kapaniyor'); self.$('.sayfa').style.transform = ''; }, 240);
  };
  Tel.prototype.surukleKur = function () {
    var self = this, s = this.el.querySelector('.sayfa'), su = null;
    s.addEventListener('pointerdown', function (e) { if (e.target.closest('button')) return; su = { y: e.clientY, dy: 0 }; s.setPointerCapture(e.pointerId); s.style.transition = 'none'; });
    s.addEventListener('pointermove', function (e) { if (!su) return; su.dy = Math.max(0, e.clientY - su.y); s.style.transform = su.dy ? 'translateY(' + su.dy + 'px)' : ''; });
    function bitti() { if (!su) return; var dy = su.dy; su = null; s.style.transition = ''; if (dy > 90) self.urunKapat(); else s.style.transform = ''; }
    s.addEventListener('pointerup', bitti); s.addEventListener('pointercancel', bitti);
  };
  Tel.prototype.bocek = function (hedef) {
    if (AZALT || !hedef) return;
    for (var i = 0; i < 8; i++) { var p = document.createElement('i'), a = -Math.PI / 2 + (i - 3.5) * 0.34, dd = 38 + (i % 3) * 14; p.className = 'bocek-parca'; p.setAttribute('aria-hidden', 'true'); p.style.setProperty('--dx', (Math.cos(a) * dd).toFixed(1) + 'px'); p.style.setProperty('--dy', (Math.sin(a) * dd - 12).toFixed(1) + 'px'); hedef.appendChild(p); setTimeout(function (n) { n.remove(); }, 950, p); }
  };
  Tel.prototype.tost = function (m) {
    var t = this.$('.tost'); t.querySelector('span').textContent = m; t.hidden = false; clearTimeout(this.tostT);
    this.tostT = setTimeout(function () { t.hidden = true; }, 1800);
  };

  // ---------- ödüllü video (yer tutucu): yükleniyor → geri sayım → ödül; hata durumu ----------
  Tel.prototype.video = function (sonra) {
    var ort = this.$('.video-ort'), self = this, hata = this.videoHata;
    ort.innerHTML = '<div class="g-kart"><h3>' + T('Ödüllü video') + '</h3><canvas data-cv="video" width="240" height="192"></canvas><b class="v-sayi" aria-live="polite">' + T('Yükleniyor…') + '</b><p>' + T('Deneme sürümünde reklam yok; burada ödüllü video oynar.') + '</p><button type="button" class="dg-metin" data-eylem="video-vazgec">' + T('Vazgeç (ödül yok)') + '</button></div>';
    ort.hidden = false; this.videoCv = ort.querySelector('canvas'); this.videoSonra = sonra;
    var b = ort.querySelector('.v-sayi'), adim = 0, sayac = [3, 2, 1];
    clearInterval(this.vT);
    this.vT = setInterval(function () {
      adim++;
      if (hata && adim === 2) { clearInterval(self.vT); ort.querySelector('h3').textContent = T('Video şu an yok'); b.textContent = ''; ort.querySelector('p').textContent = T('İnternet bağlantını kontrol et. İzlediklerin kaybolmaz.'); ort.querySelector('[data-eylem="video-vazgec"]').outerHTML = '<button type="button" class="g-dugme dg-ikincil dg-kucuk" data-eylem="video-vazgec">' + T('Tamam') + '</button>'; self.videoSonra = null; return; }
      if (adim >= 2 && adim < 5) b.textContent = sayac[adim - 2];
      if (adim === 5) { clearInterval(self.vT); b.textContent = T('Video bitti'); ort.querySelector('[data-eylem="video-vazgec"]').outerHTML = '<button type="button" class="g-dugme" data-eylem="video-tamam">' + T('Tamam') + '</button>'; }
    }, 420);
  };
  Tel.prototype.videoKapat = function (odul) { clearInterval(this.vT); this.$('.video-ort').hidden = true; this.videoCv = null; var f = this.videoSonra; this.videoSonra = null; if (odul && f) f(); };

  // ---------- Koleksiyon ----------
  function kilitKisa(it) {
    if (it.bolgeOdul) return T('BÖLGE'); if (it.sezon) return T('SEZON'); if (it.etkinlik) return T('ETKİNLİK');
    if (it.isik) return T('IŞIK {n}', { n: it.isik }); if (it.lig != null) return T('LİG');
    return '';
  }
  Tel.prototype.kolKart = function (it) {
    var sv = this.sv, has = sahip(sv, it.id), on = sv.dolap.kusan[it.tur] === it.id, n = ndOf(it), sec = it.id === this.d.kSec, satilir = EK.satilir(it);
    var neden = has ? '' : satilir && !EK.satista(it.id, HAFTA) ? T('HAFTASINDA') : satilir ? ik('ates', 12).replace('class="ik', 'style="width:12px;height:12px;display:inline-block;vertical-align:-2px" class="ik') + sayi(it.fiyat) : kilitKisa(it);
    var aria = it.ad + ', ' + ndAd(it) + ', ' + (on ? T('kuşanıldı') : has ? T('sende') : T('kilitli') + (neden ? ' ' + neden.replace(/<[^>]+>/g, '') : ''));
    return '<button type="button" role="option" class="k-kart' + (has ? '' : ' kilitli') + (on ? ' kusanili' : '') + '" data-kid="' + it.id + '" aria-selected="' + sec + '" aria-label="' + esc(aria) + '">' +
      '<span class="kk-nd nd-' + n + '">' + ndSvg(n) + '</span>' + (on ? '<span class="kk-isaret">' + ik('tik', 16) + '</span>' : !has ? '<span class="kk-isaret">' + ik('kilit', 16) + '</span>' : '') +
      '<span class="res n-' + n + '"><img src="' + resim(it) + '" alt=""></span><span class="kk-ad">' + it.ad + '</span>' + (!has && neden ? '<span class="kk-neden">' + neden + '</span>' : '') + '</button>';
  };
  // bilgi satırı: ad, nadirlik, durum, eylem (Kuşan / Çıkar / Market'te) ve her zaman bir açıklama satırı (kilit nedeni ya da kısa not)
  Tel.prototype.kolBilgi = function (it) {
    var sv = this.sv, has = sahip(sv, it.id), on = sv.dolap.kusan[it.tur] === it.id, def = it.id === EK.VARSAYILAN[it.tur], satilir = EK.satilir(it);
    var durum = on ? ik('tik', 16) + (def ? T('Kuşanılı · başlangıç') : T('Kuşanılı')) : has ? T('Sende') : T('Sende değil');
    var e = '';
    if (on && !def) e = '<button type="button" class="g-dugme dg-ikincil dg-kucuk" data-eylem="cikar">' + T('Çıkar') + '</button>';
    else if (has && !on) e = '<button type="button" class="g-dugme dg-kucuk" data-eylem="kusan">' + T('Kuşan') + '</button>';
    else if (!has && satilir && EK.satista(it.id, HAFTA)) e = '<button type="button" class="g-dugme dg-ikincil dg-kucuk" data-eylem="market-git">' + T("Market'te") + ' · ' + ik('ates', 20) + sayi(it.fiyat) + '</button>';
    var kil = '', simge = ik('kilit', 24), cubuk = '', link = '';
    if (!has) {
      if (it.isik) { var hedef = EK.ISIK[it.isik], top = sv.cuzdan.kazanilan; kil = T('Işık {n}. seviyede açılır', { n: it.isik }); cubuk = '<span class="kk-cubuk" aria-hidden="true"><i style="width:' + Math.min(100, Math.round(top / hedef * 100)) + '%"></i></span><span>' + T('{a} / {b} ateşböceği toplandı', { a: sayi(top), b: sayi(hedef) }) + '</span>'; }
      else if (it.lig != null) { kil = T('Haftalık Kuyu\'da {lig} ligine ulaşınca açılır.', { lig: T(EK.LIG[it.lig].ad) }); link = '<button type="button" class="dg-metin" data-eylem="yok">' + T('Haftalık') + '</button>'; }
      else if (it.sezon) { kil = it.etkinlik + ' · ' + (it.pass === 'u' ? T('ücretsiz şerit') : T('sezon kartı')) + ', ' + T('{n}. basamak', { n: it.basamak }); cubuk = '<span>' + T("Market'te satılmaz.") + '</span>'; link = '<button type="button" class="dg-metin" data-eylem="yok">' + T('Sezona git') + '</button>'; simge = ik('pass', 24); }
      else if (it.etkinlik) { kil = T('{e} olarak açılır', { e: it.etkinlik }); cubuk = '<span>' + T("Market'te satılmaz.") + '</span>'; }
      else if (satilir && !EK.satista(it.id, HAFTA)) { kil = T('Efsane: yalnız haftanın ürünü olduğu hafta satılır.'); }
      else if (satilir) { var f = EK.fiyatBugun(sv, it.id, GUN); kil = T("Market'te {n} ateşböceği.", { n: sayi(f) }); cubuk = '<span>' + (EK.vitrin(GUN).urunler.indexOf(it.id) >= 0 && EK.vitrin(GUN).indirimli === it.id ? T('Bugün vitrinde, video ile %50') : sv.cuzdan.ates >= f ? T('Bakiyen yetiyor') : T('{n} eksik', { n: sayi(f - sv.cuzdan.ates) })) + '</span>'; simge = ik('market', 24); }
    } else { kil = def ? T('Başlangıç görünümü.') : it.tur === 'karakter' ? T('Aynı boyut ve hız, yalnız görünüş.') : T('Kuşanınca oyunda da görünür.'); simge = ik('tik', 24); }
    return '<div class="k-bilgi" data-blok="bilgi"><span class="k-alt">' + ndRozet(it) + '<span class="tur-ad">· ' + turAd(it.tur) + '</span></span><div class="k-eylem">' + e + '</div><h2 class="k-ad">' + it.ad + '</h2>' +
      '<div class="k-kilit' + (has ? ' sende' : '') + '">' + simge + '<span class="kk-metin"><b>' + kil + '</b>' + cubuk + '</span>' + link + '</div></div>';
  };
  Tel.prototype.renderKol = function () {
    var sv = this.sv, d = this.d, B = this.o.ak === 'B', kus = sv.dolap.kusan, self = this, NS = { baslangic: 0, sira: 1, nadir: 2, destansi: 3, efsane: 4 };
    var liste = EK.KATALOG.filter(function (it) { return it.tur === d.kTur; }).sort(function (a, b) { return (NS[EK.nadirlik(a)] - NS[EK.nadirlik(b)]) || ((a.fiyat || 0) - (b.fiyat || 0)); });
    if (!d.kSec || !EK.item(d.kSec) || EK.item(d.kSec).tur !== d.kTur) d.kSec = kus[d.kTur];
    var it = EK.item(d.kSec), ozel = EK.KATALOG.filter(function (x) { return x.fiyat !== 0; }), n = ozel.filter(function (x) { return sahip(sv, x.id); }).length;
    var serit = this.$('.ekr-kol .yatay[role="listbox"]'), sx = serit ? serit.scrollLeft : 0, kay = this.$('.ekr-kol .kay'), ky = kay ? kay.scrollTop : 0, sekx = this.$('.ekr-kol .k-sekme .yatay'), skx = sekx ? sekx.scrollLeft : 0;
    var bos = (d.kTur === 'cerceve' || d.kTur === 'rozet') && !liste.some(function (x) { return x.fiyat !== 0 && sahip(sv, x.id); }) ? '<p class="k-bos" style="margin:0;flex:none;width:200px;white-space:normal">' + ik('pass', 24) + T(d.kTur === 'cerceve' ? 'Henüz çerçeven yok. Çerçeve ve rozetler sezon şeridinden gelir.' : 'Henüz rozetin yok. Çerçeve ve rozetler sezon şeridinden gelir.') + '</p>' : '';
    var sek = '<div class="k-sekme" data-blok="sekme"><div class="yatay" role="tablist" aria-label="' + T('Koleksiyon türleri') + '">' + Object.keys(EK.TURLER).map(function (t) { return '<button type="button" class="cip" role="tab" data-ktur="' + t + '" aria-selected="' + (t === d.kTur) + '">' + turIk(t) + turAd(t) + '</button>'; }).join('') + '</div></div>';
    var kartlar = liste.map(function (x) { return self.kolKart(x); }).join('');
    var h = '<div class="ust" data-blok="ust"><h1>' + T('Koleksiyon') + '</h1><span class="hap k-sayac"><span><b>' + n + '</b> / ' + ozel.length + '</span></span></div>';
    if (!B) h += '<div class="k-sahne" data-sahne="kol"><button type="button" class="k-sahne-dokun" data-eylem="cira-dokun" aria-label="' + T('Çıra') + '"></button></div>' + this.kolBilgi(it) + sek + '<div class="k-serit" data-blok="serit"><div class="yatay" role="listbox" aria-label="' + esc(turAd(d.kTur)) + '">' + bos + kartlar + '</div></div>';
    else h += '<div class="g-kart k-onizleme" data-blok="onizleme"><div class="ko-sahne" data-sahne="kol"><canvas data-cv="kol"></canvas><button type="button" class="k-sahne-dokun" style="width:100%;left:0;margin:0" data-eylem="cira-dokun" aria-label="' + T('Çıra') + '"></button></div>' + this.kolBilgi(it).replace('data-blok="bilgi"', '') + '</div>' + sek + '<div class="kay" style="padding-top:2px">' + (bos ? bos.replace('width:200px;', 'width:auto;margin:0 0 10px;') : '') + '<div class="k-izgara" role="listbox" aria-label="' + esc(turAd(d.kTur)) + '">' + kartlar + '</div></div>';
    var sec = this.$('.ekr-kol'); sec.innerHTML = h;
    if (B) { var kb = sec.querySelector('.k-onizleme .k-kilit'); if (kb) { kb.remove(); sec.querySelector('.k-sekme').insertAdjacentElement('beforebegin', kb); } }
    var s2 = this.$('.ekr-kol .yatay[role="listbox"]'); if (s2) s2.scrollLeft = sx; var k2 = this.$('.ekr-kol .kay'); if (k2) k2.scrollTop = ky; var e2 = this.$('.ekr-kol .k-sekme .yatay'); if (e2) e2.scrollLeft = skx;
    if (!this.$('.ekr-kol').hidden) this.olcu();
  };
  Tel.prototype.kolSecGor = function () { var s = this.$('.ekr-kol [aria-selected="true"][data-kid]'); if (s && s.scrollIntoView) s.scrollIntoView({ block: 'nearest', inline: 'nearest' }); };

  // ---------- ana ekran (geçiş için sade kopya; gerçek ana ekran v0.99.75) ----------
  Tel.prototype.renderAna = function () {
    var M = function (ad, ikon, etiket, x, y, sag) { return '<span class="a-madalyon a-' + ad + '" data-blok="mad-' + ad + '" style="' + (sag ? 'right' : 'left') + ':' + x + 'px;top:' + y + '"><i>' + ik(ikon, 32) + '</i>' + etiket + '</span>'; };
    var h = '<div class="ust" data-blok="ust"><span class="a-profil"><i></i><b class="ap-ad">Deneme</b></span><span class="a-bosluk"></span>' + this.hapAtes(true) + this.hapAltin() + '<button type="button" class="dugme-yuvarlak" data-eylem="yok" aria-label="' + T('Ayarlar') + '">' + ik('ayarlar', 24) + '</button></div>' +
      '<div class="a-bas" data-blok="bas"><small>' + T('71. BÖLÜM') + '</small><b>' + T('Akıntı Zinciri') + '</b><span>' + T('Eski Kule · 10/23') + '</span></div>' +
      '<div class="a-orta">' + M('gunluk', 'gunluk', T('Günlük'), 6, '14%') + M('gorev', 'gorev', T('Bugün'), 6, '50%') + M('haftalik', 'haftalik', T('Haftalık'), 6, '18%', 1) + M('dolap', 'koleksiyon', T('Dolap'), 6, '54%', 1) +
      '<button type="button" class="a-cira" data-eylem="cira" aria-label="' + T('Çıra: Koleksiyon') + '"></button></div>' +
      '<div class="a-alt" data-blok="alt"><div class="g-kart a-pass">' + ik('pass', 32) + '<span><b>' + T('Kış Işığı') + '</b><span class="ap-cubuk"><i></i></span></span><b>3/15</b></div><div class="a-oyna-sira"><button type="button" class="g-dugme" data-eylem="yok">' + T('OYNA') + '</button><button type="button" class="a-vs" data-eylem="yok">VS</button></div></div>';
    this.$('.ekr-ana').innerHTML = h;
    var dol = this.$('.a-dolap'); dol.setAttribute('data-eylem', 'cira'); dol.setAttribute('role', 'button'); dol.setAttribute('tabindex', '0');
  };

  // ---------- Çıra → Koleksiyon geçişi ----------
  // G2 "Makara" (öneri): ana ekrandaki Çıra ipiyle yukarı çekilir, Koleksiyon'daki büyük Çıra yukarıdan ipiyle iner. Ölçeklenme yok.
  // G1 "Taşı": Çıra ipte kalır, halkası Koleksiyon'daki yerine kayar, boyu 43 → r_kol olur (OYNA geçişindeki "yalnız Çıra ölçeklenir" istisnası).
  var GECIS = { G2: 680, G1: 560 };
  function sinir(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function cik(x) { x = sinir(x); return 1 - Math.pow(1 - x, 3); }
  function gir(x) { x = sinir(x); return x * x * x; }
  function ikiYon(x) { x = sinir(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  Tel.prototype.gecisBaslat = function (aday, yon) {
    this.urunKapat(true);
    var ana = this.$('.ekr-ana'), kol = this.$('.ekr-kol'); ana.hidden = false; kol.hidden = false;
    this.olcu(); this.sekmeIsaret(yon > 0 ? 'kol' : 'ana');
    this.gec = { aday: aday, yon: yon, t0: performance.now(), sure: AZALT ? 0 : GECIS[aday] };
    this.gecisUygula(yon > 0 ? 0 : 1);
  };
  Tel.prototype.gecisBitir = function () {
    if (!this.gec) return; var yon = this.gec.yon; this.gec = null; this.gecisUygula(yon > 0 ? 1 : 0, true);
    this.ekran = yon > 0 ? 'kol' : 'ana';
    this.$('.ekr-ana').hidden = this.ekran !== 'ana'; this.$('.ekr-kol').hidden = this.ekran !== 'kol';
    this.$$('.ekr-ana [data-blok], .ekr-kol [data-blok]').forEach(function (e) { e.style.transform = ''; e.style.opacity = ''; });
  };
  // q: 0 ana ekran … 1 Koleksiyon (geri dönüşte aynı çizelge tersten)
  Tel.prototype.gecisUygula = function (q, son) {
    var g = this.gec || { aday: this.o.gecis || 'G2' }, G1 = g.aday === 'G1';
    var u = cik(q / 0.45), w = cik((q - (G1 ? 0.35 : 0.42)) / 0.45);
    function stil(e, tf, op) { if (e) { e.style.transform = tf; e.style.opacity = op; } }
    var A = this.el.querySelector('.ekr-ana'), Kk = this.el.querySelector('.ekr-kol');
    stil(A.querySelector('[data-blok="ust"]'), 'translateY(' + (-12 * u) + 'px)', 1 - u);
    stil(A.querySelector('[data-blok="bas"]'), 'translateY(' + (-16 * u) + 'px)', 1 - u);
    ['gunluk', 'gorev'].forEach(function (k) { stil(A.querySelector('[data-blok="mad-' + k + '"]'), 'translateX(' + (-48 * u) + 'px)', 1 - u); });
    ['haftalik', 'dolap'].forEach(function (k) { stil(A.querySelector('[data-blok="mad-' + k + '"]'), 'translateX(' + (48 * u) + 'px)', 1 - u); });
    stil(A.querySelector('[data-blok="alt"]'), 'translateY(' + (40 * u) + 'px)', 1 - u);
    stil(Kk.querySelector('[data-blok="ust"]'), '', w);
    ['bilgi', 'sekme', 'serit', 'onizleme'].forEach(function (k) { stil(Kk.querySelector('[data-blok="' + k + '"]'), 'translateY(' + (24 * (1 - w)) + 'px)', w); });
    var kb = Kk.querySelector('.k-b > .k-kilit, .ekr-kol > .k-kilit'); if (kb) stil(kb, 'translateY(' + (24 * (1 - w)) + 'px)', w);
    var iz = Kk.querySelector('.kay'); if (iz) stil(iz, 'translateY(' + (24 * (1 - w)) + 'px)', w);
    A.style.pointerEvents = q > 0.5 ? 'none' : ''; Kk.style.pointerEvents = q < 0.5 ? 'none' : '';
    this.gq = son ? null : q;
  };
  // geçişte Çıra(lar)ın yeri; q yoksa durağan
  Tel.prototype.ciraYerleri = function (q) {
    var a = this.yer.ana, k = this.yer.kol, H = this.o.h, out = [];
    if (q == null) { if (this.ekran === 'ana' && a) out.push({ y: a, dy: 0, kim: 'ana' }); if (this.ekran === 'kol' && k) out.push({ y: k, dy: 0, kim: 'kol' }); return out; }
    var gg = this.gec || { aday: this.o.gecis || 'G2', yon: 1 };
    if (gg.aday === 'G1') {
      if (!a || !k) return out; var p = ikiYon(q);
      out.push({ y: { ax: a.ax + (k.ax - a.ax) * p, ay: a.ay + (k.ay - a.ay) * p, ip: a.ip + (k.ip - a.ip) * p, r: a.r + (k.r - a.r) * p }, dy: 0, kim: p < 0.5 ? 'ana' : 'kol' });
      return out;
    }
    var v = gir(q / 0.42), z = sinir((q - 0.45) / 0.55);
    if (a && v < 1) out.push({ y: a, dy: -(a.ay + a.ip + a.r * 2.4 + 24) * v, kim: 'ana' });
    if (k && z > 0) { var yz = gg.yon < 0 ? cik(z) : S3.yay(z); out.push({ y: k, dy: -(k.ay + k.ip + k.r * 2.4 + 24) * (1 - yz), kim: 'kol', salla: gg.yon > 0 ? 0.2 * Math.exp(-4 * z) * Math.sin(z * 11) : 0 }); }
    return out;
  };

  // ---------- tuval karesi ----------
  Tel.prototype.zemin = function () {
    if (this.zc) return this.zc;
    var o = this.o, dpr = S3.dpr(), cv = document.createElement('canvas'); cv.width = o.w * dpr; cv.height = o.h * dpr;
    var c = cv.getContext('2d'); c.scale(dpr, dpr);
    var g = c.createLinearGradient(0, 0, 0, o.h); g.addColorStop(0, '#1b1433'); g.addColorStop(0.55, '#130e24'); g.addColorStop(1, '#0b0816'); c.fillStyle = g; c.fillRect(0, 0, o.w, o.h);
    c.strokeStyle = 'rgba(255,255,255,.028)'; c.lineWidth = 1;
    for (var y = 0, sira = 0; y < o.h; y += 26, sira++) { c.beginPath(); c.moveTo(0, y + 0.5); c.lineTo(o.w, y + 0.5); for (var x = (sira % 2) * 30; x < o.w; x += 60) { c.moveTo(x + 0.5, y); c.lineTo(x + 0.5, y + 26); } c.stroke(); }
    var v = c.createRadialGradient(o.w / 2, o.h * 0.42, o.w * 0.3, o.w / 2, o.h * 0.42, o.h * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.45)'); c.fillStyle = v; c.fillRect(0, 0, o.w, o.h);
    return (this.zc = cv);
  };
  Tel.prototype.koni = function (c, x, y0, y1, al) {
    if (al <= 0) return;
    var g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(255,222,170,' + (0.16 * al) + ')'); g.addColorStop(1, 'rgba(255,222,170,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(x - 26, y0); c.lineTo(x + 26, y0); c.lineTo(x + this.o.w * 0.42, y1); c.lineTo(x - this.o.w * 0.42, y1); c.closePath(); c.fill();
  };
  Tel.prototype.kare = function (t) {
    var o = this.o, c = S3.boyutla(this.cv, o.w, o.h), now = performance.now();
    if (this.gec) { var p = this.gec.sure ? (now - this.gec.t0) / this.gec.sure : 1; if (p >= 1) this.gecisBitir(); else this.gecisUygula(this.gec.yon > 0 ? p : 1 - p); }
    var q = this.donmus != null ? this.donmus : this.gq;
    if (this.donmus != null) this.gecisUygula(this.donmus);
    c.drawImage(this.zemin(), 0, 0, o.w, o.h);
    // ışık konisi: ana ekranda ve Koleksiyon A'da Çıra'ya düşer
    var konAl = this.ekran === 'market' && q == null ? 0 : 1;
    var hedef = (q != null ? (q < 0.5 ? this.yer.ana : this.yer.kol) : this.ekran === 'ana' ? this.yer.ana : this.yer.kol);
    if (konAl && hedef && !(this.ekran === 'kol' && o.ak === 'B' && q == null)) this.koni(c, hedef.ax, o.st, hedef.ay + hedef.ip + hedef.r * 2.2, 1);
    // ateşböcekleri
    for (var i = 0; i < 9; i++) { var fx = (i * 97 % o.w) + Math.sin(t * 0.4 + i) * 14, fy = o.st + 60 + (i * 131 % (o.h * 0.6)) + Math.cos(t * 0.33 + i * 2) * 10, fa = 0.25 + 0.35 * Math.max(0, Math.sin(t * 1.3 + i * 1.7)); c.fillStyle = 'rgba(232,242,124,' + fa.toFixed(2) + ')'; c.beginPath(); c.arc(fx, fy, 2.2, 0, 6.29); c.fill(); }
    var self = this, kus = EK.gorunum(this.sv), sec = EK.item(this.d.kSec), ek = {}; if (sec) ek[sec.tur] = sec.id;
    var Lk = EK.gorunum(this.sv, ek), kT = this.d.kTur;
    var kcv = o.ak === 'B' && this.$('.ekr-kol canvas[data-cv="kol"]'), kc = null;
    if (kcv && kcv.isConnected && this.yer.kol && !this.$('.ekr-kol').hidden) kc = S3.boyutla(kcv, this.yer.kol.ow, this.yer.kol.oh);
    this.ciraYerleri(q).forEach(function (Y) {
      var y = Y.y, kol = Y.kim === 'kol', cc = kol && kc && y.ox != null ? kc : c, itki = self.itki && (now - self.itki.t0) < 2200 ? self.itki : null;
      var genlik = kol && kT === 'iz' && q == null ? 0.42 : 0.035;
      var aciF = function (tt) { return genlik * Math.sin(tt * (genlik > 0.1 ? 1.7 : 1.9)); };
      var aci = aciF(t) + (itki ? itki.a * Math.exp(-(now - itki.t0) / 450) * Math.sin((now - itki.t0) / 95) : 0) + (Y.salla || 0);
      var cx = y.ax + Math.sin(aci) * y.ip, cy = y.ay + Math.cos(aci) * y.ip, bak = { x: Math.sin(t * 0.8) * 0.5, y: -0.3 };
      if (self.ptr && now - self.ptr.t < 2500) { bak = { x: Math.max(-1, Math.min(1, (self.ptr.x - cx) / 120)), y: Math.max(-1, Math.min(1, (self.ptr.y - cy) / 120)) }; }
      cc.save(); if (cc !== c) cc.translate(-y.ox, -y.oy); cc.translate(0, Y.dy);
      asiliCiz(cc, { ax: y.ax, ay: y.ay, ip: y.ip, aci: aci, r: y.r, t: t, L: kol ? Lk : kus, bak: bak, kirp: S3.kirpar(t, kol ? 0.7 : 0), nefes: Math.sin(t * 1.9) * 1.4, izAci: kol && kT === 'iz' && q == null ? aciF : null, alev: kol && kT === 'alev' });
      cc.restore();
    });
    // Market: haftanın ürünü (canlı), ürün sayfası, video yer tutucu
    if (this.ekran === 'market' && this.haftaCv && this.haftaCv.isConnected) {
      var hc = this.haftaCv, hw = hc.clientWidth, hh = hc.clientHeight; if (hw > 0) { var c2 = S3.boyutla(hc, hw, hh), hu = EK.item(EK.haftalikUrun(HAFTA)), e2 = {}; e2[hu.tur] = hu.id; var r2 = Math.min(hh * 0.2, hw * 0.24); asiliCiz(c2, { ax: hw / 2, ay: 14, ip: hh - 14 - r2 * 1.35, aci: 0.06 * Math.sin(t * 1.7), r: r2, t: t, L: EK.gorunum(TABAN, e2), bak: { x: 0.2, y: -0.2 }, kirp: S3.kirpar(t, 1.3) }); }
    }
    if (this.d.urun && this.sayfaCv && this.sayfaCv.isConnected) {
      var sc = this.sayfaCv, sw = sc.clientWidth, sh = sc.clientHeight; if (sw > 0) { var c3 = S3.boyutla(sc, sw, sh), ui = EK.item(this.d.urun), e3 = {}; e3[ui.tur] = ui.id; var r3 = Math.min(46, sh * 0.24), sa = function (tt) { return 0.42 * Math.sin(tt * 1.7); }; var izv = ui.tur === 'iz'; asiliCiz(c3, { ax: sw / 2, ay: 18, ip: sh - 18 - r3 * 1.35, aci: izv ? sa(t) : 0.08 * Math.sin(t * 1.7), izAci: izv ? sa : null, r: r3, t: t, L: EK.gorunum(TABAN, e3), bak: { x: Math.sin(t * 0.8) * 0.5, y: -0.4 }, kirp: S3.kirpar(t, 2), alev: ui.tur === 'alev' }); }
    }
    if (this.videoCv && this.videoCv.isConnected) { var c4 = S3.boyutla(this.videoCv, 120, 96); asiliCiz(c4, { ax: 60, ay: 12, ip: 50, aci: 0.5 * Math.sin(t * 3), r: 14, t: t, L: kus, bak: { x: 0, y: -1 } }); }
  };

  // ---------- dokunuşlar ----------
  Tel.prototype.tikla = function (e) {
    var b = e.target.closest('button, [data-eylem]'), self = this, sv = this.sv, d = this.d;
    if (this.gec) { this.gecisBitir(); return; }
    if (e.target.classList && e.target.classList.contains('sayfa-ort')) { this.urunKapat(); return; }
    if (!b || !this.el.contains(b)) return;
    if (b.dataset.sekme) { var s = b.dataset.sekme; if (s === 'yarisma' || s === 'profil') { this.tost(T('Taslakta yok')); return; } if (s === this.ekran) { var k = this.$('.ekr-' + s + ' .kay'); if (k) k.scrollTop = 0; return; } this.goster(s); return; }
    if (b.dataset.urun) { this.urunAc(b.dataset.urun); return; }
    if (b.dataset.mtur) { d.mTur = b.dataset.mtur; if (EK.sekmeYeniMi(sv, d.mTur, GUN, HAFTA)) EK.sekmeGordu(sv, d.mTur, GUN, HAFTA); this.renderMarket(true); return; }
    if (b.dataset.ktur) { d.kTur = b.dataset.ktur; d.kSec = null; this.renderKol(); var sl = this.$('.ekr-kol .yatay[role="listbox"]'); if (sl) sl.scrollLeft = 0; var kz = this.$('.ekr-kol .kay'); if (kz) kz.scrollTop = 0; this.kolSecGor(); return; }
    if (b.dataset.kid) { d.kSec = b.dataset.kid; this.renderKol(); this.itki = { t0: performance.now(), a: 0.18 }; return; }
    var ey = b.dataset.eylem, it = d.urun && EK.item(d.urun);
    if (ey === 'kapat') this.urunKapat();
    else if (ey === 'al' && it) { var r = EK.satinAl(sv, it.id, { gun: GUN, hafta: HAFTA }); if (r.ok) { this.renderMarket(true); this.renderKol(); this.urunAc(it.id, 'basari'); this.bocek(this.$('.s-onizle')); } else this.urunAc(it.id); }
    else if (ey === 'giy' && it) { EK.kusan(sv, it.id); this.renderMarket(true); this.renderKol(); this.urunAc(it.id); this.tost(T('{ad} kuşanıldı', { ad: it.ad })); }
    else if (ey === 'kol-git' && it) { d.kTur = it.tur; d.kSec = it.id; this.renderKol(); this.goster('kol', true); this.kolSecGor(); }
    else if (ey === 'vindirim' && it) { var id = it.id; this.urunKapat(true); this.video(function () { EK.vitrinVideo(sv, GUN); self.tost(T('Bugün %50 indirimli')); self.renderMarket(true); self.urunAc(id); }); }
    else if (ey === 'vates') { var ac = d.urun; if (!EK.videoAtesDurum(sv, GUN).kalan) { this.tost(T('Bugünün videoları tamam')); return; } this.video(function () { var n = EK.videoAtesAl(sv, GUN); self.tost(T('+{n} ateşböceği', { n: n })); self.renderMarket(true); self.renderAna(); if (ac) self.urunAc(ac); }); }
    else if (ey === 'kutu') {
      var kd = EK.kutuDurum(sv, GUN); if (!kd.kalan) { this.tost(T('Bugünkü kutular açıldı, yarın yenisi gelir')); return; }
      var ac2 = function () { var res = EK.kutuAc(sv, GUN, 'market'); self.renderMarket(true); self.renderKol(); if (!res) return; if (res.tur === 'esya') { var x = EK.item(res.id); self.tost(res.yinelenen ? T('{ad} sende vardı: +{n} ateşböceği', { ad: x.ad, n: res.ates }) : T('Yeni: {ad}', { ad: x.ad })); if (!res.yinelenen) self.urunAc(x.id); } else self.tost(T('+{n} ateşböceği', { n: res.ates })); };
      if (kd.izlenen >= kd.video) { ac2(); return; }
      this.video(function () { var rr = EK.kutuVideo(sv, GUN); if (rr && rr.hazir) ac2(); else { self.renderMarket(true); if (rr) self.tost(T('Video izlendi. Kutu için {n} video daha.', { n: rr.gerek - rr.izlenen })); } });
    }
    else if (ey === 'video-tamam') this.videoKapat(true);
    else if (ey === 'video-vazgec') this.videoKapat(false);
    else if (ey === 'kusan' || ey === 'cikar') {
      var ki = EK.item(d.kSec); if (!ki) return;
      if (ey === 'kusan') { EK.kusan(sv, ki.id); this.tost(T('{ad} kuşanıldı', { ad: ki.ad })); } else { EK.kusan(sv, EK.VARSAYILAN[ki.tur]); this.tost(T('{ad} çıkarıldı', { ad: ki.ad })); }
      this.renderKol(); this.renderMarket(true); this.itki = { t0: performance.now(), a: 0.3 }; this.bocek(this.$('.ekr-kol [data-sahne="kol"]'));
    }
    else if (ey === 'market-git') { var mi = EK.item(d.kSec); d.mTur = mi.tur; this.renderMarket(); this.goster('market', true); this.urunAc(mi.id); }
    else if (ey === 'cira') { if (this.ekran === 'ana') this.goster('kol'); }
    else if (ey === 'cira-dokun') this.itki = { t0: performance.now(), a: 0.3 };
    else if (ey === 'yok') this.tost(T('Taslakta yok'));
  };

  // ---------- denetim: 44 px, taşma, kesik yazı, blok çakışması, Çıra ile arayüz çakışması ----------
  function gorunur(e, kok) { if (!e) return false; for (var x = e; x && x !== kok; x = x.parentElement) { if (x.hidden) return false; var cs = getComputedStyle(x); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) return false; } var r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }
  function adOf(e) { return (e.dataset && (e.dataset.urun || e.dataset.kid || e.dataset.eylem || e.dataset.sekme || e.dataset.mtur || e.dataset.ktur || e.dataset.blok)) || ((e.getAttribute('class') || '').split(' ')[0]) || e.tagName; }
  function icKutu(e) { var r = e.getBoundingClientRect(), cs = getComputedStyle(e); return { left: r.left + parseFloat(cs.paddingLeft), right: r.right - parseFloat(cs.paddingRight), top: r.top + parseFloat(cs.paddingTop), bottom: r.bottom - parseFloat(cs.paddingBottom) }; }
  Tel.prototype.denetle = function (etiket) {
    var kok = this.el, R = kok.getBoundingClientRect(), out = [];
    kok.querySelectorAll('button, [role="tab"], [role="option"], [role="button"]').forEach(function (b) {
      if (!gorunur(b, kok)) return; var r = b.getBoundingClientRect();
      if (r.bottom <= R.top || r.top >= R.bottom || r.right <= R.left || r.left >= R.right) return;
      var kap = b.closest('.yatay, .kay'); if (kap) { var rk = kap.getBoundingClientRect(); if (r.right <= rk.left + 1 || r.left >= rk.right - 1 || r.bottom <= rk.top + 1 || r.top >= rk.bottom - 1) return; }
      if (r.width < 43.5 || r.height < 43.5) out.push('küçük ' + adOf(b) + ' ' + Math.round(r.width) + '×' + Math.round(r.height));
    });
    kok.querySelectorAll('.ekr *, .sayfa *, .altbar *').forEach(function (e) {
      if (e.closest('.yatay') || !gorunur(e, kok)) return; var r = e.getBoundingClientRect();
      if (r.right > R.right + 1 || r.left < R.left - 1) out.push('taşma ' + adOf(e) + ' ' + Math.round(r.left - R.left) + '..' + Math.round(r.right - R.left));
    });
    // kesik yazı: yalnız taşanı gizleyen öğelerde (üç nokta, satır sınırı)
    kok.querySelectorAll('.ekr *, .sayfa *, .altbar *').forEach(function (e) {
      if (!e.textContent.trim() || !gorunur(e, kok)) return; var cs = getComputedStyle(e);
      if (cs.overflowX === 'visible' && cs.overflowY === 'visible') return;
      if (e.classList.contains('kay') || e.classList.contains('yatay') || e.classList.contains('res') || e.classList.contains('s-onizle') || e.classList.contains('k-onizleme') || e.classList.contains('tel')) return;
      var tekSatir = cs.whiteSpace === 'nowrap' && cs.webkitLineClamp === 'none';
      if (e.scrollWidth > e.clientWidth + 1 || (!tekSatir && e.scrollHeight > e.clientHeight + 2)) out.push('kesik ' + adOf(e) + ' "' + e.textContent.trim().slice(0, 26) + '"');
    });
    // kart içinden taşan parça
    kok.querySelectorAll('.fy, .nd, .tur-ad, .ad, .mh-ad, .k-ad, .g-dugme, .kk-neden, .kk-ad, .mx-bilgi b, .mx-bilgi small, .pipler, .kk-metin, .mh-ust, .mh-sure, .s-bakiye').forEach(function (e) {
      if (!gorunur(e, kok)) return; var k = e.parentElement && e.parentElement.closest('.g-kart, .k-kart, .sayfa, .k-kilit, .k-bilgi'); if (!k) return;
      var r = e.getBoundingClientRect(), rk = icKutu(k);
      if (r.right > rk.right + 1.5 || r.left < rk.left - 1.5) out.push('kart taşması ' + adOf(e) + ' "' + e.textContent.trim().slice(0, 20) + '" ' + Math.round(r.right - rk.right));
    });
    var bl = [].slice.call(kok.querySelectorAll('[data-blok]')).filter(function (e) { return gorunur(e, kok); });
    for (var i = 0; i < bl.length; i++) for (var j = i + 1; j < bl.length; j++) {
      if (bl[i].contains(bl[j]) || bl[j].contains(bl[i])) continue;
      var a = icKutu(bl[i]), b = icKutu(bl[j]);
      if (a.left < b.right - 0.5 && a.right > b.left + 0.5 && a.top < b.bottom - 0.5 && a.bottom > b.top + 0.5) out.push('çakışma ' + bl[i].dataset.blok + ' × ' + bl[j].dataset.blok);
    }
    var y = this.ekran === 'kol' ? this.yer.kol : this.ekran === 'ana' ? this.yer.ana : null;
    if (y) {
      var cy = y.ay + y.ip, kutu = { l: y.ax - y.r * 1.1, r: y.ax + y.r * 1.1, t: cy - y.r * 1.95, b: cy + y.r * 1.25 };
      kok.querySelectorAll('.ekr-' + this.ekran + ' [data-blok]').forEach(function (e) { if (!gorunur(e, kok) || e.dataset.blok === 'onizleme') return; var r = e.getBoundingClientRect(), l = r.left - R.left, rt = r.right - R.left, tp = r.top - R.top, bt = r.bottom - R.top; if (kutu.l < rt && kutu.r > l && kutu.t < bt && kutu.b > tp) out.push('çıra × ' + e.dataset.blok); });
    }
    return { tel: this.o.id, durum: etiket || this.ekran, r: y ? y.r : null, sorun: out };
  };

  // ---------- pano ----------
  var BOY = { 390: { w: 390, h: 844, st: 47, alt: 34 }, 360: { w: 360, h: 640, st: 24, alt: 0, kisa: true } };
  function telKur(id, boy, ek) { var o = Object.assign({ id: id }, BOY[boy], ek); var t = new Tel(o); return t; }
  function cer(t, yazi, kare) { var d = document.createElement('div'); d.className = 'cer'; var f = document.createElement('div'); f.className = 'cerceve' + (kare ? ' kare' : ''); f.appendChild(t.el); d.appendChild(f); if (yazi) { var s = document.createElement('small'); s.innerHTML = yazi; d.appendChild(s); } return d; }
  function bolum(id, baslik, ozet, kural) { var s = document.createElement('section'); s.className = 'bolum'; s.id = id; s.innerHTML = '<h2>' + baslik + '</h2>' + (ozet ? '<p class="ozet">' + ozet + '</p>' : '') + (kural ? '<p class="kural">' + kural + '</p>' : ''); return s; }
  function sira() { var d = document.createElement('div'); d.className = 'sira'; return d; }
  var telListe = [];
  function ekleTel(kap, t, yazi) { kap.appendChild(cer(t, yazi, t.o.kisa)); t.baslat(); telListe.push(t); return t; }

  function marketBolum(P) {
    var s = bolum('market', 'Market · iki aday (A tek sütun, B iki sütunlu ızgara)', 'Gerçek veri: 08/12/2026 vitrini (Kömür, Güneş gözlüğü, Elmas kanca, Zümrüt atkı; Kömür video ile %50), haftanın ürünü Taç (pazartesi 07/12 haftası), kutu (3 video, günde 2) ve video ile ateşböceği merdiveni. Kaydırma, raflar, ürün sayfası, AL, video yer tutucu ve kutu çalışır. Bakiye 1.240.', 'Öneri: <b>B (iki sütunlu ızgara)</b>. Ürün resmi büyük (vitrin gibi), 4 vitrin ürünü 2×2 tek bakışta, raflarda iki kat ürün görünür. A satırları daha okunaklı ama resim küçük kalıyor. Gerekçe ve ölçüler rapor.md §3.');
    var r1 = sira(); s.appendChild(r1); P.appendChild(s);
    ekleTel(r1, telKur('market-a-390', 390, { am: 'A', ak: 'A', ekran: 'market' }), '<b>A · 390×844</b> tek sütun, satır kartları');
    ekleTel(r1, telKur('market-b-390', 390, { am: 'B', ak: 'A', ekran: 'market' }), '<b>B · 390×844 (öneri)</b> iki sütunlu ızgara');
    ekleTel(r1, telKur('market-a-360', 360, { am: 'A', ak: 'A', ekran: 'market' }), '<b>A · 360×640</b>');
    ekleTel(r1, telKur('market-b-360', 360, { am: 'B', ak: 'A', ekran: 'market' }), '<b>B · 360×640</b>');
  }
  function kolBolum(P) {
    var s = bolum('koleksiyon', 'Koleksiyon · iki aday (A büyük sahne + yatay şerit, B önizleme kartı + ızgara)', 'Çıra ana ekrandaki gibi ipte asılı, ışık konisi altında, nefes alıyor, göz kırpıyor, parmağı izliyor; seçilen eşyayı üstünde dener. Türler: Karakter, Renk, Baş, Yüz, Sırt, Kanca, İp, Uçuş izi, Alev, Çerçeve, Rozet. Kuşan, Çıkar ve "Market\'te" çalışır.', 'Öneri: <b>A (büyük sahne + şerit)</b>. Çıra 390×844\'te r ≈ 76, 360×640\'ta r ≈ 50 (B\'de 48 ve 37). Ana ekranın devamı gibi okunur: aynı sahne, aynı ışık, Çıra yalnız büyür. B daha çok eşyayı aynı anda gösterir ama Çıra küçük ve kartın içinde kalır.');
    var r1 = sira(); s.appendChild(r1); P.appendChild(s);
    ekleTel(r1, telKur('kol-a-390', 390, { am: 'B', ak: 'A', ekran: 'kol' }), '<b>A · 390×844 (öneri)</b> büyük sahne, altta şerit');
    ekleTel(r1, telKur('kol-b-390', 390, { am: 'B', ak: 'B', ekran: 'kol' }), '<b>B · 390×844</b> önizleme kartı + ızgara');
    ekleTel(r1, telKur('kol-a-360', 360, { am: 'B', ak: 'A', ekran: 'kol' }), '<b>A · 360×640</b>');
    ekleTel(r1, telKur('kol-b-360', 360, { am: 'B', ak: 'B', ekran: 'kol' }), '<b>B · 360×640</b>');
  }
  function gecisBolum(P) {
    var s = bolum('gecis', 'Çıra → Koleksiyon geçişi', 'Ana ekranda Çıra\'ya (ya da Dolap madalyonuna) dokun. Geri dönmek için alttaki Oyna sekmesi. İkinci dokunuş geçişi bitirir; hareket azaltmada anlık.', 'Öneri: <b>G2 · Makara</b> (680 ms). Ana ekrandaki Çıra ipiyle yukarı çekilir (0–290 ms), yan girişler yanlara, alt blok aşağı kayar; Koleksiyon\'un büyük Çıra\'sı yukarıdan ipiyle iner ve sönümlü salınımla oturur (300–680 ms). Hiçbir şey büyümez: boy farkı ekran dışında değişir. G1 · Taşı (560 ms) aynı yolda Çıra\'yı büyüterek taşır; "yalnız Çıra ölçeklenir" istisnasını ister.');
    var k = document.createElement('div'); k.className = 'gecis-kontrol';
    k.innerHTML = '<button type="button" data-g="G2" aria-pressed="true">G2 · Makara (öneri)</button><button type="button" data-g="G1" aria-pressed="false">G1 · Taşı ve büyüt</button><button type="button" data-g="oynat">Oynat: ana → Koleksiyon</button><button type="button" data-g="geri">Oynat: Koleksiyon → ana</button>';
    k.className = 'kontrol'; s.appendChild(k);
    var r1 = sira(); s.appendChild(r1); P.appendChild(s);
    var t1 = ekleTel(r1, telKur('gecis-390', 390, { am: 'B', ak: 'A', ekran: 'ana', gecis: 'G2' }), '<b>390×844</b> ana ekrandan başlar');
    var t2 = ekleTel(r1, telKur('gecis-360', 360, { am: 'B', ak: 'A', ekran: 'ana', gecis: 'G2' }), '<b>360×640</b>');
    k.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; var g = b.dataset.g;
      if (g === 'G1' || g === 'G2') { [t1, t2].forEach(function (t) { t.o.gecis = g; }); k.querySelectorAll('[data-g^="G"]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); return; }
      [t1, t2].forEach(function (t) { if (g === 'oynat') { if (t.ekran !== 'ana') t.goster('ana', true); setTimeout(function () { t.goster('kol'); }, 60); } else { if (t.ekran !== 'kol') { t.goster('kol', true); } setTimeout(function () { t.goster('ana'); }, 60); } });
    });
  }

  // ---------- durumlar ----------
  function parca(baslik, html, ctx) { var d = document.createElement('div'); d.className = 'parca uy' + (ctx && ctx.o.kisa ? ' kisa' : ''); d.style.cssText = '--alt:0px;--st:0px'; d.innerHTML = '<h4>' + baslik + '</h4>' + html; return d; }
  function sahteTel(ates, am) { var t = new Tel(Object.assign({ id: 'p' + Math.random().toString(36).slice(2, 7) }, BOY[390], { am: am || 'A', ak: 'A', ates: ates })); return t; }
  function canliCv(kap, fn) { kap.querySelectorAll('canvas[data-cv="sayfa"]').forEach(function (cv) { S3.ekle({ el: cv, ciz: function (t) { var w = cv.clientWidth, h = cv.clientHeight; if (!w) return; fn(S3.boyutla(cv, w, h), w, h, t, cv); } }); }); }
  function onizCiz(id) { return function (c, w, h, t) { var ui = EK.item(id), e = {}; e[ui.tur] = ui.id; var r = Math.min(46, h * 0.24); asiliCiz(c, { ax: w / 2, ay: 18, ip: h - 18 - r * 1.35, aci: 0.08 * Math.sin(t * 1.7), r: r, t: t, L: EK.gorunum(TABAN, e), bak: { x: 0.3, y: -0.4 }, kirp: S3.kirpar(t, 2) }); }; }
  function durumBolum(P) {
    var s = bolum('durumlar', 'Durumlar', 'Satın alma onayı, yetersiz bakiye, başarı, satılmayan Efsane; vitrin indirimi ve yeni rozetleri; kutu ve video merdiveni; video yükleniyor ve hata; boş durumlar; Koleksiyon\'da bütün kilit türleri; nadirliğin renk körlüğünde okunması.', 'Satın alma onayı: ürün sayfasının kendisi. Karta dokunmak hiçbir şey almaz; sayfada AL düğmesi (tek vurgu) fiyatı ve "bakiyen 1.240 → 980" satırını gösterir. Ayrı bir "emin misin?" penceresi eklenmedi (üç dokunuş olurdu); bugünkü akış korunur, yalnız bakiye sonrası görünür olur.');
    var kap = document.createElement('div'); kap.className = 'parcalar'; s.appendChild(kap); P.appendChild(s);
    var a = sahteTel(1240), b = sahteTel(120), c2 = sahteTel(1240);
    var p1 = parca('Ürün sayfası · onay (yeterli bakiye)', '<div class="sayfa">' + a.sayfaHtml('kanca-elmas') + '</div>', a); kap.appendChild(p1); canliCv(p1, onizCiz('kanca-elmas'));
    var p2 = parca('Ürün sayfası · yetersiz bakiye (120)', '<div class="sayfa">' + b.sayfaHtml('yuz-maske') + '</div>', b); kap.appendChild(p2); canliCv(p2, onizCiz('yuz-maske'));
    EK.satinAl(c2.sv, 'bas-silindir', { gun: GUN, hafta: HAFTA });
    var p3 = parca('Ürün sayfası · alındı ve kuşanıldı', '<div class="sayfa" style="position:relative">' + c2.sayfaHtml('bas-silindir', 'basari') + '</div>', c2); kap.appendChild(p3); canliCv(p3, onizCiz('bas-silindir'));
    var p4 = parca('Ürün sayfası · Efsane, haftası değil', '<div class="sayfa">' + a.sayfaHtml('kr-yildiz') + '</div>', a); kap.appendChild(p4); canliCv(p4, onizCiz('kr-yildiz'));
    var v = sahteTel(1240), v2 = sahteTel(1240); EK.vitrinVideo(v2.sv, GUN); EK.kusan(v.sv, 'atki-kiraz');
    kap.appendChild(parca('Vitrin kartları · indirim (video önce / sonra), yeni, sende, kuşanılı, kilitli', '<div class="m-a" style="display:flex;flex-direction:column;gap:12px">' + v.urunKart(EK.item('kr-komur'), true) + v2.urunKart(EK.item('kr-komur'), true) + v.urunKart(EK.item('yuz-gozluk'), false) + v.urunKart(EK.item('atki-mor'), false) + v.urunKart(EK.item('atki-kiraz'), false) + v.urunKart(EK.item('alev-altin'), false) + v.urunKart(EK.item('kr-yildiz'), false) + '</div>', v));
    var k1 = sahteTel(1240), k2 = sahteTel(1240), k3 = sahteTel(1240), k4 = sahteTel(1240);
    EK.kutuVideo(k2.sv, GUN); EK.kutuVideo(k2.sv, GUN); [1, 2, 3].forEach(function () { EK.kutuVideo(k3.sv, GUN); }); k4.sv.kutu = { gun: GUN, acilan: 2, izlenen: 0 };
    k2.sv.videoAtes = { gun: GUN, n: 3 }; k4.sv.videoAtes = { gun: GUN, n: 5 };
    kap.appendChild(parca('Kutu ve video merdiveni · başlangıç, 2/3, hazır, bitti', '<div class="m-a" style="display:flex;flex-direction:column;gap:10px">' + k1.kutuKart() + k2.kutuKart() + k3.kutuKart() + k4.kutuKart() + k1.vatesKart() + k2.vatesKart() + k4.vatesKart() + '</div>' + k1.olasilik(), k1));
    var vy = '<div class="video-ort" style="position:relative;inset:auto;padding:0;background:none"><div class="g-kart"><h3>' + T('Ödüllü video') + '</h3><canvas data-cv="sayfa" style="width:120px;height:96px"></canvas><b class="v-sayi">' + T('Yükleniyor…') + '</b><p>' + T('Deneme sürümünde reklam yok; burada ödüllü video oynar.') + '</p><button type="button" class="dg-metin">' + T('Vazgeç (ödül yok)') + '</button></div></div>';
    var vh = '<div class="video-ort" style="position:relative;inset:auto;padding:0;background:none;margin-top:16px"><div class="g-kart"><h3>' + T('Video şu an yok') + '</h3><p>' + T('İnternet bağlantını kontrol et. İzlediklerin kaybolmaz.') + '</p><button type="button" class="g-dugme dg-ikincil dg-kucuk">' + T('Tamam') + '</button></div></div>';
    var p5 = parca('Video · yükleniyor ve hata', vy + vh, k1); kap.appendChild(p5);
    canliCv(p5, function (c, w, h, t) { asiliCiz(c, { ax: w / 2, ay: 12, ip: 50, aci: 0.5 * Math.sin(t * 3), r: 14, t: t, L: EK.gorunum(TABAN), bak: { x: 0, y: -1 } }); });
    var bo = sahteTel(1240); EK.vitrin(GUN).urunler.forEach(function (id) { bo.sv.dolap.sahip.push(id); }); bo.d.kTur = 'rozet';
    kap.appendChild(parca('Boş durumlar · vitrinin hepsi sende; henüz rozet yok', '<p class="bos-durum">' + T('Bugünün vitrini sende. Yarın yenisi gelir.') + '</p><div style="height:12px"></div><p class="k-bos" style="margin:0">' + ik('pass', 24) + T('Henüz rozetin yok. Çerçeve ve rozetler sezon şeridinden gelir.') + '</p>', bo));
    // Koleksiyon bilgi satırları: bütün durum ve kilit türleri
    var ko = sahteTel(1240); EK.kusan(ko.sv, 'bas-bere');
    var kilitler = [['bas-bere', 'Kuşanılı → Çıkar'], ['atki-kiraz', 'Sende → Kuşan'], ['bas-tac', 'Market\'te (haftanın ürünü)'], ['kr-yildiz', 'Efsane, haftası değil'], ['govde-koz', 'Işık 14 (ilerleme çubuğu)'], ['atki-altin-lig', 'Lig (Altın)'], ['atki-kristal-kanat', 'Bölge ödülü'], ['bas-kulaklik', 'Sezon (pass, ücretli şerit)'], ['kr-anka', 'Etkinlik'], ['atki-turkuaz', 'Başlangıç, kuşanılı']];
    var kh = kilitler.map(function (x) { var it = EK.item(x[0]); return '<div style="margin:0 0 14px"><small style="color:#a8a8b0;font:600 11px/1.4 Figtree">' + x[1] + '</small>' + ko.kolBilgi(it) + '</div>'; }).join('');
    kap.appendChild(parca('Koleksiyon · bilgi satırı, bütün durumlar ve kilit türleri', kh, ko));
    ko.d.kSec = 'bas-tac';
    kap.appendChild(parca('Koleksiyon kartları · kuşanılı, sende, Market fiyatı, ışık, lig, bölge, sezon, seçili', '<div class="yatay" style="flex-wrap:wrap;overflow:visible;gap:10px">' + ['bas-bere', 'atki-kiraz', 'bas-tac', 'govde-koz', 'iz-elmas', 'atki-yosun', 'yuz-kayak', 'kr-anka'].map(function (id) { return ko.kolKart(EK.item(id)); }).join('') + '</div>', ko));
    // nadirlik ve renk körlüğü
    var nd = ['kr-cira', 'atki-kiraz', 'bas-kask', 'bas-tac', 'kr-yildiz', 'atki-yosun'];
    var ndHtml = function () { return '<div class="nd-izgara" style="grid-template-columns:repeat(6,1fr)">' + nd.map(function (id) { var it = EK.item(id); return '<figure><span class="res n-' + ndOf(it) + '" style="width:100%"><img src="' + resim(it) + '" alt=""></span>' + ndRozet(it) + '</figure>'; }).join('') + '</div>'; };
    var cv = [['Normal', ''], ['Protanopi', 'url(#cvd-p)'], ['Döteranopi', 'url(#cvd-d)'], ['Tritanopi', 'url(#cvd-t)'], ['Gri (renksiz)', 'grayscale(1)']];
    var nk = parca('Nadirlik · renk + biçim + yazı; renk körlüğü benzetimi (Machado 2009)', '<div class="cvd-satir">' + cv.map(function (x) { return '<div><span>' + x[0] + '</span><div style="filter:' + x[1] + '">' + ndHtml() + '</div></div>'; }).join('') + '</div>', ko);
    nk.style.width = '860px'; kap.appendChild(nk);
  }

  // ---------- takılar: önce / sonra ----------
  function takiBolum(P) {
    var s = bolum('takilar', 'Takılar · önce / sonra (r 60 ve r 90, kodla)', 'Önce: bugünkü js/karakter.js. Sonra: tur4/takilar4.js (karakter.js değişmedi). Son sütun aynı yeni çizimin küçük boyları (r 24 ve 43): ayrıntı boya göre azalır, silüet aynı kalır.', 'Kural: kontur r × 0,11 ama en çok 4 px (bugün r 90\'da 9,9 px). İki ton (gölge tarafı), tek parlama (sol üstten), r > 50\'de ince iç çizgi ve doku. Atkı artık gövdeye sarılan kıvrımlı bant: sağda düğüm, iki sarkan uç, uçlarda saçak.');
    var g = document.createElement('div'); g.className = 'takilar'; s.appendChild(g); P.appendChild(s);
    g.innerHTML = '<span></span><span class="th">Önce · r 60</span><span class="th">Sonra · r 60</span><span class="th">Önce · r 90</span><span class="th">Sonra · r 90</span>';
    g.style.gridTemplateColumns = '150px repeat(4, auto) auto';
    g.insertAdjacentHTML('beforeend', '<span class="th">Sonra · r 24 / 43</span>');
    var satirlar = [['atki-kiraz', 'Atkı', 'Kiraz (düz atkı)'], ['bas-kask', 'Madenci kaskı', 'Baş · Nadir'], ['bas-silindir', 'Silindir şapka', 'Baş · Nadir'], ['bas-tac', 'Taç', 'Baş · Destansı · haftanın ürünü'], ['yuz-gozluk', 'Güneş gözlüğü', 'Yüz · Sıradan · vitrinde']];
    satirlar.forEach(function (sr) {
      var L = EK.gorunum(TABAN, kolEk(EK.item(sr[0])));
      g.insertAdjacentHTML('beforeend', '<span class="ad">' + sr[1] + '<small>' + sr[2] + '</small></span>');
      [[60, 0], [60, 1], [90, 0], [90, 1]].forEach(function (k) {
        var r = k[0], w = Math.round(r * 2.7), h = Math.round(r * 3.4), cv = document.createElement('canvas'); cv.style.width = w + 'px'; cv.style.height = h + 'px'; g.appendChild(cv);
        S3.ekle({ el: cv, ciz: function (t) { var c = S3.boyutla(cv, w, h), y = h * 0.57, bak = { x: Math.sin(t * 0.8) * 0.4, y: -0.25 }; c.save(); c.translate(w / 2, y); c.rotate(0.03 * Math.sin(t * 1.9)); if (k[1]) T4.ciz(c, 0, 0, r, t, L, bak, { kirp: S3.kirpar(t, r / 30) }); else KK.ciz(c, 0, 0, r, t, L, bak, null, { kirp: S3.kirpar(t, r / 30) }); c.restore(); } });
      });
      var cvk = document.createElement('canvas'), wk = 170, hk = 150; cvk.style.width = wk + 'px'; cvk.style.height = hk + 'px'; g.appendChild(cvk);
      S3.ekle({ el: cvk, ciz: function (t) { var c = S3.boyutla(cvk, wk, hk); T4.ciz(c, 38, 96, 24, t, L, { x: 0.3, y: -0.2 }); T4.ciz(c, 116, 92, 43, t, L, { x: 0.3, y: -0.2 }); } });
    });
  }

  function denetimBolum(P) {
    var s = bolum('denetim', 'Sığma denetimi', 'Her telefonda: 44 px altında dokunulan öğe, ekrandan taşma, kesik yazı, blok çakışması, Çıra çizimiyle arayüz çakışması. Market (üst, raflar, ürün sayfası), Koleksiyon (Karakter, Baş · Taç, Sırt, Rozet), ana ekran.');
    var b = document.createElement('div'); b.className = 'kontrol'; b.innerHTML = '<button type="button" id="denetBtn">Denetimi çalıştır</button>'; s.appendChild(b);
    var o = document.createElement('pre'); o.className = 'denet-sonuc'; o.id = 'denetSonuc'; o.textContent = '—'; s.appendChild(o); P.appendChild(s);
    b.addEventListener('click', function () { tumDenetim().then(function (r) { o.textContent = r.metin; }); });
  }
  function bekle(ms) { return new Promise(function (c) { setTimeout(c, ms); }); }
  // her telefon için senaryolar; sonuç window.__denetSonuc
  function tumDenetim() {
    var sonuc = [];
    var adim = telListe.reduce(function (p, t) {
      return p.then(function () {
        var dEk = t.ekran, dKt = t.d.kTur, dKs = t.d.kSec;
        var g = Promise.resolve();
        function sen(fn, ad) { g = g.then(function () { fn(); return bekle(80); }).then(function () { t.olcu(); sonuc.push(t.denetle(ad)); }); }
        sen(function () { t.goster('market', true); t.$('.ekr-market .kay').scrollTop = 0; }, 'market-ust');
        sen(function () { var k = t.$('.ekr-market .kay'); k.scrollTop = t.$('.ekr-market .cip-bar').offsetTop - 4; }, 'market-raflar');
        sen(function () { t.urunAc(EK.haftalikUrun(HAFTA)); t.$('.sayfa').style.transition = 'none'; t.$('.sayfa').style.transform = ''; }, 'urun-sayfasi');
        sen(function () { t.urunKapat(true); t.d.kTur = 'karakter'; t.d.kSec = null; t.renderKol(); t.goster('kol', true); }, 'kol-karakter');
        sen(function () { t.d.kTur = 'bas'; t.d.kSec = 'bas-tac'; t.renderKol(); }, 'kol-bas-tac');
        sen(function () { t.d.kTur = 'govde'; t.d.kSec = 'govde-koz'; t.renderKol(); }, 'kol-renk-isik');
        sen(function () { t.d.kTur = 'rozet'; t.d.kSec = null; t.renderKol(); }, 'kol-rozet-bos');
        sen(function () { t.goster('ana', true); }, 'ana');
        return g.then(function () { t.d.kTur = dKt; t.d.kSec = dKs; t.renderKol(); t.goster(dEk, true); t.$$('.kay').forEach(function (k) { k.scrollTop = 0; }); });
      });
    }, Promise.resolve());
    return adim.then(function () {
      var sorunlu = sonuc.filter(function (x) { return x.sorun.length; });
      var rs = {}; sonuc.forEach(function (x) { if (x.r) rs[x.tel + ' ' + x.durum] = x.r; });
      var metin = 'Senaryo: ' + sonuc.length + ', sorunlu: ' + sorunlu.length + (EN ? ' (EN)' : ' (TR)') + '\n' + sorunlu.map(function (x) { return x.tel + ' · ' + x.durum + ': ' + x.sorun.join('; '); }).join('\n') +
        '\nÇıra r: ' + Object.keys(rs).filter(function (k) { return /kol-karakter|ana$/.test(k); }).map(function (k) { return k + '=' + rs[k]; }).join(', ') + (EN ? '\nEN eksik metin: ' + (EN_EKSIK.length ? EN_EKSIK.join(' | ') : 'yok') : '');
      window.__denetSonuc = { sonuc: sonuc, metin: metin }; return window.__denetSonuc;
    });
  }

  // ---------- başlat ----------
  window.__tel = function (id) { return TELLER[id]; };
  window.__denetle = tumDenetim;
  // geçişin q anındaki karesini dondurur (görüntü almak için); q null: çöz
  window.__gecisKare = function (id, aday, q) {
    var t = TELLER[id]; t.o.gecis = aday; t.gec = null;
    if (q == null) { t.donmus = null; t.gq = null; t.goster(t.ekran, true); return t; }
    t.$('.ekr-ana').hidden = false; t.$('.ekr-kol').hidden = false; t.olcu(); t.donmus = q; t.sekmeIsaret(q < 0.5 ? 'ana' : 'kol'); return t;
  };
  Promise.all([S3.hazir(), kancaHazir(), document.fonts ? document.fonts.ready : null]).then(function () {
    var P = document.getElementById('pano'), yalniz = Q.get('yalniz');
    document.getElementById('kaynakNot').textContent = 'Çizim kaynağı: ' + S3.kaynak() + '; kanca: ' + kancaKaynak + '. Katalog: js/ekonomi.js (' + EK.KATALOG.length + ' eşya). Tarih sabit: 08/12/2026 17:48.' + (AZALT ? ' Hareket azaltma açık.' : '');
    if (yalniz) {
      document.body.classList.add('yalniz');
      var parcalar = yalniz.split(','), r = sira(); r.style.gap = '24px'; P.appendChild(r);
      parcalar.forEach(function (p) {
        var m = /^(market|kol|gecis)-(a|b)?-?(390|360)$/.exec(p); if (!m) return;
        var ab = (m[2] || 'a').toUpperCase(), ek = m[1] === 'market' ? { am: ab, ak: 'A', ekran: 'market' } : m[1] === 'kol' ? { am: 'B', ak: ab, ekran: 'kol' } : { am: 'B', ak: 'A', ekran: 'ana', gecis: Q.get('g') || 'G2' };
        ekleTel(r, telKur(p, +m[3], ek), '');
      });
      if (/durumlar/.test(yalniz)) durumBolum(P);
      if (/takilar/.test(yalniz)) takiBolum(P);
    } else { marketBolum(P); kolBolum(P); gecisBolum(P); durumBolum(P); takiBolum(P); denetimBolum(P); }
    S3.baslat();
    window.__hazir = true;
  });
})();
