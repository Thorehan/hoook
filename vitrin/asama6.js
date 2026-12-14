/* Hoook · Aşama 6 arayüz cilası vitrini (Görev 32; docs/gorsel-dil/asama6/yaklasim.md).
   Üç yön (A Askıda Menü gelişmiş, B Oyuncak, C Fener ışığı), aynı beş parça: düğmeler, sonuç kartı, pencere, bildirim, ana ekran.
   Oyunun koduna bağlı değil, kayda yazmaz, ağdan istek atmaz. Okunanlar: js/dil/en.js (metinler), js/ikon.js (KuyuIkon),
   js/karakter.js (Çıra), js/game.js metni (Çıra'nın gövdesi korCiz; okunamazsa sade daire), kuyu.v2 ve kuyu.dil (yalnız okunur).
   Adres: ?yon=a|b|c  ?dil=tr|en  ?yazi=buyuk  ?hareket=az  ?ses=0  (ölçüm için ?yavas=10 bütün süreleri uzatır). */
(function () {
  'use strict';
  var H = document.documentElement, IK = window.KuyuIkon, KK = window.KuyuKarakter;
  var Q = new URLSearchParams(location.search);
  var SOZ = ((window.KuyuDilSozluk || {}).en) || {};
  var KAYIT = {}; try { KAYIT = JSON.parse(localStorage.getItem('kuyu.v2') || '{}') || {}; } catch (e) {}
  var DIL0 = null; try { DIL0 = localStorage.getItem('kuyu.dil'); } catch (e) {}
  var MQ = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

  // ---------- durum (adresle eşleşir) ----------
  var D = {
    yon: /^[abc]$/.test(Q.get('yon') || '') ? Q.get('yon') : 'a',
    dil: Q.get('dil') === 'en' || Q.get('dil') === 'tr' ? Q.get('dil') : (DIL0 === 'en' || DIL0 === 'tr' ? DIL0 : (/^tr/i.test(navigator.language || '') ? 'tr' : 'en')),
    buyuk: Q.get('yazi') === 'buyuk' || (Q.get('yazi') == null && !!KAYIT.buyukYazi),
    az: Q.get('hareket') === 'az',
    ses: Q.get('ses') === '0' ? false : !KAYIT.mute,
    tit: KAYIT.haptics !== false,
    yavas: Math.max(1, Math.min(40, +Q.get('yavas') || 1))
  };
  function azMi() { return D.az || MQ.matches; }
  function adresYaz() {
    var p = new URLSearchParams(location.search);
    p.set('yon', D.yon); p.set('dil', D.dil);
    if (D.buyuk) p.set('yazi', 'buyuk'); else p.delete('yazi');
    if (D.az) p.set('hareket', 'az'); else p.delete('hareket');
    if (!D.ses) p.set('ses', '0'); else p.delete('ses');
    try { history.replaceState(null, '', location.pathname + '?' + p.toString() + location.hash); } catch (e) {}
  }
  function sinifYaz() {
    H.classList.remove('cila-a', 'cila-b', 'cila-c'); H.classList.add('cila-' + D.yon);
    H.classList.toggle('buyuk-yazi', D.buyuk); H.classList.toggle('az-hareket', D.az);
    H.lang = D.dil; H.style.setProperty('--c-yavas', D.yavas);
  }

  // ---------- metin: oyunun sözlüğü (js/dil/en.js), yoksa vitrinin kendi küçük sözlüğü ----------
  var VEN = {
    'Görev tamamlandı': 'Mission complete',
    'Askıda': 'Hanging', 'Oyuncak': 'Toy', 'Fener': 'Lantern',
    'Askıda Menü, gelişmiş: ahşap raf, kâğıt çıkartma, ip. Etiketler asılıp sallanarak gelir.': 'Hanging Menu, refined: wooden shelf, paper stickers, rope. Tags arrive swinging.',
    'Oyuncak: dolgun, parlak hacim, kalın alt kenar. Yay gibi zıplar, ödül dönerek sayaca uçar.': 'Toy: plump glossy volume, thick bottom edge. Springy bounce, rewards spin into the counter.',
    'Fener ışığı: koyu mat yüzey, önemli olan aydınlanır. Solarak ve hafif kayarak gelir.': 'Lantern light: dark matte surfaces, what matters is lit. Fades in with a slight slide.',
    'Yön': 'Direction', 'Dil': 'Language', 'Ses': 'Sound', 'Büyük yazı': 'Large text', 'Hareket azalt': 'Reduce motion',
    'Düğmeler': 'Buttons', 'Ana': 'Primary', 'İkincil': 'Secondary', 'Yıkıcı': 'Destructive', 'Simge düğme': 'Icon button', 'Sekme': 'Tabs', 'Anahtar': 'Switch',
    'Normal': 'Normal', 'Basılı': 'Pressed', 'Devre dışı': 'Disabled', 'Odak': 'Focus',
    'Basılı tutunca kalın kenara oturur. Normal düğmeye dokun: ses, titreşim, yükleniyor.': 'Press and hold: the face sits on its thick edge. Tap a normal button: sound, vibration, loading.',
    'Sonuç kartı': 'Result card', 'Yeniden oynat': 'Play again',
    '2★ yeni': '2★ new', '2★, en iyi 3★': '2★, best 3★', '3★ rekor': '3★ record',
    'Yıldızlar tek tek oturur, ödül sayarak artar, rekor rozeti en sonda çıkar. Kural v0.99.97: koşunun yıldızı.': 'Stars land one by one, the reward counts up, the record badge comes last. Rule v0.99.97: the run\'s stars.',
    'Pencere': 'Window', 'Satın alma onayı': 'Purchase confirmation', 'Ödül: pass basamağı': 'Reward: pass step', 'Hata: bağlantı yok': 'Error: no connection',
    'Tek iskelet: simge, başlık, tek ana düğme, ikincil, kapat. Perdeye dokunmak ya da Esc kapatır.': 'One skeleton: icon, title, one primary, secondary, close. Tap the backdrop or press Esc to close.',
    'Bildirim': 'Notification', 'Başarı': 'Success', 'Uyarı': 'Warning', 'Üçü art arda': 'All three',
    'Sıraya girer, üst üste binmez, kendiliğinden çekilir. Yukarı ya da yana kaydırınca kapanır.': 'Queued, never stacked, dismisses itself. Swipe up or sideways to close.',
    'Ana ekran': 'Home screen', 'Üst satır, OYNA ve alt sekme çubuğu. Sekmelere dokun.': 'Top row, PLAY and the tab bar. Tap the tabs.',
    'Yalnız vitrin: oyunun görünüşü değişmedi. Yaklaşım ve ölçümler: docs/gorsel-dil/asama6/yaklasim.md': 'Showcase only: the game looks the same. Approach and measurements: docs/gorsel-dil/asama6/yaklasim.md',
    'Ses açık': 'Sound on', 'Ses kapalı': 'Sound off'
  };
  function T(tr, v) {
    var y = tr;
    if (D.dil === 'en') { if (SOZ[tr] != null) y = SOZ[tr]; else if (VEN[tr] != null) y = VEN[tr]; }
    return v ? y.replace(/\{(\w+)\}/g, function (m, k) { return v[k] != null ? v[k] : m; }) : y;
  }
  function kac(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // ---------- simgeler (KuyuIkon; vitrine özgü üç simge aynı kurallarla) ----------
  function e(ad, b) { return IK ? IK.e(ad, b || 24) : ''; }
  function dz(ad, b) { return IK ? IK.e(ad, b || 24, { tur: 'd' }) : ''; }
  function dYol(d, b) { var k = (b || 24) <= 28 ? 3.4 : 2.75; return '<svg class="ik ik-d" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path d="' + d + '" fill="none" stroke="currentColor" stroke-width="' + k + '" stroke-linecap="round" stroke-linejoin="round"/></svg>'; }
  var D_KAPAT = 'M15 15l18 18M33 15L15 33', D_OK = 'M18 9l15 15-15 15';
  var D_SES = 'M8 19h7l10-8v26l-10-8H8zM31 18q4 6 0 12M36 13q8 11 0 22', D_SESYOK = 'M8 19h7l10-8v26l-10-8H8zM32 19l10 10M42 19L32 29';
  // E kuralıyla (halkaya asılı, #1a0f2e kontur, sol üst parlama): kopmuş ip. Bağlantı yok.
  var K = '#1a0f2e';
  var E_KOPUK = '<svg class="ik ik-e" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><g fill="none" stroke-linecap="round" stroke-linejoin="round">' +
    '<circle cx="24" cy="7" r="4.4" stroke="' + K + '" stroke-width="2.6" fill="#cfc3ae"/>' +
    '<path d="M24 11.4v8.6l-2 2.4" stroke="' + K + '" stroke-width="5.6"/><path d="M24 11.4v8.6l-2 2.4" stroke="#e9dcc0" stroke-width="2.6"/>' +
    '<path d="M19.6 23.6l-2.2 1.2M22.4 24.2l-.6 2.2" stroke="#e9dcc0" stroke-width="1.6"/>' +
    '<path d="M26.6 30.4l-1.4 2.6v4" stroke="' + K + '" stroke-width="5.6"/><path d="M26.6 30.4l-1.4 2.6v4" stroke="#e9dcc0" stroke-width="2.6"/>' +
    '<path d="M28.6 29.2l1.8-1.4M25.6 29l.2-2.2" stroke="#e9dcc0" stroke-width="1.6"/>' +
    '<path d="M25.2 37v3.2a4.6 4.6 0 0 1-9.2 0l-1.4 2" stroke="' + K + '" stroke-width="5.4"/><path d="M25.2 37v3.2a4.6 4.6 0 0 1-9.2 0l-1.4 2" stroke="#e4e9ec" stroke-width="2.4"/>' +
    '</g><path d="M33 16.5l2.2 6.5M37.5 14.5l-.4 4.6" stroke="#ff7a2f" stroke-width="2.2" stroke-linecap="round"/></svg>';
  function yildizSvg() { return e('yildiz', 24) + dz('yildiz', 24); }
  function yz14() { return '<span aria-hidden="true">' + e('yildiz', 24).replace('<svg', '<svg style="width:14px;height:14px;vertical-align:-2px"') + '</span>'; }

  // ---------- ses: oyunun yolu (game.js → tone: osilatör + üstel sönüm), yön başına eşleme ----------
  var AC = null, GUR = null;
  function ac() {
    if (!D.ses) return null;
    if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (er) { return null; } }
    if (AC.state === 'suspended') AC.resume();
    return AC;
  }
  function ton(f, sure, tip, vol, kay, gec, atak) {
    var a = ac(); if (!a) return;
    var t = a.currentTime + (gec || 0) * D.yavas, o = a.createOscillator(), g = a.createGain();
    o.type = tip || 'sine'; o.frequency.setValueAtTime(f, t); if (kay) o.frequency.exponentialRampToValueAtTime(kay, t + sure);
    if (atak) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + atak); } else g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + sure);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + sure + 0.03);
  }
  function hisir(sure, vol, gec, frek, q) { // kısa süzülmüş gürültü: kâğıt ve ahşap tıkırtısı (A)
    var a = ac(); if (!a) return;
    if (!GUR) { GUR = a.createBuffer(1, a.sampleRate * 0.4, a.sampleRate); var v = GUR.getChannelData(0); for (var i = 0; i < v.length; i++) v[i] = Math.random() * 2 - 1; }
    var t = a.currentTime + (gec || 0) * D.yavas, s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = GUR; f.type = 'bandpass'; f.frequency.value = frek || 2400; f.Q.value = q || 1.2;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + sure);
    s.connect(f); f.connect(g); g.connect(a.destination); s.start(t); s.stop(t + sure + 0.02);
  }
  var SES = {
    a: { // ahşap ve kâğıt: tok vuruş, ksilofon
      buton: function () { ton(330, 0.06, 'triangle', 0.06, 260); hisir(0.03, 0.05, 0, 3200, 2); },
      onay: function () { ton(392, 0.08, 'triangle', 0.06); ton(523, 0.12, 'triangle', 0.06, null, 0.08); hisir(0.03, 0.04, 0.08, 3000, 2); },
      odul: function () { [523, 659, 784, 1047].forEach(function (f, i) { ton(f, 0.22, 'triangle', 0.055, null, i * 0.085); ton(f * 4, 0.05, 'sine', 0.012, null, i * 0.085); }); },
      yildiz: function (i) { var f = [659, 784, 988][i]; ton(f, 0.2, 'triangle', 0.06); ton(f * 3, 0.04, 'sine', 0.015); hisir(0.04, 0.05, 0, 1800, 1); },
      bildirim: function () { hisir(0.09, 0.04, 0, 1400, 0.8); ton(784, 0.14, 'triangle', 0.04, null, 0.05); },
      hata: function () { ton(247, 0.1, 'triangle', 0.06, 220); ton(196, 0.16, 'triangle', 0.06, 180, 0.12); },
      kapat: function () { hisir(0.08, 0.03, 0, 900, 0.7); }
    },
    b: { // oyuncak: zıplak kayan notalar, sikke çınlaması
      buton: function () { ton(520, 0.07, 'sine', 0.07, 900); },
      onay: function () { ton(523, 0.08, 'sine', 0.07, 784); ton(784, 0.12, 'sine', 0.07, 1175, 0.09); },
      odul: function () { [988, 1319, 988, 1319, 1568].forEach(function (f, i) { ton(f, 0.1, 'square', 0.022, null, i * 0.07); ton(f, 0.16, 'sine', 0.04, null, i * 0.07); }); },
      yildiz: function (i) { var f = [523, 659, 784][i]; ton(f, 0.16, 'sine', 0.08, f * 2); ton(f * 2, 0.12, 'triangle', 0.025, null, 0.06); },
      bildirim: function () { ton(420, 0.09, 'sine', 0.07, 1250); },
      hata: function () { ton(220, 0.22, 'sawtooth', 0.03, 110); ton(220, 0.22, 'sine', 0.05, 110); },
      kapat: function () { ton(700, 0.08, 'sine', 0.04, 380); }
    },
    c: { // fener: yumuşak atak, cam tınısı, uzun kuyruk, düşük ses
      buton: function () { ton(1320, 0.05, 'sine', 0.025, null, 0, 0.004); },
      onay: function () { ton(523, 0.4, 'sine', 0.035, null, 0, 0.015); ton(784, 0.45, 'sine', 0.025, null, 0.04, 0.015); },
      odul: function () { [784, 988, 1175, 1568].forEach(function (f, i) { ton(f, 0.6, 'sine', 0.03, null, i * 0.12, 0.01); ton(f * 2, 0.3, 'sine', 0.006, null, i * 0.12, 0.01); }); },
      yildiz: function (i) { var f = [1047, 1319, 1568][i]; ton(f, 0.7, 'sine', 0.032, null, 0, 0.006); ton(f * 1.5, 0.4, 'sine', 0.008, null, 0, 0.006); },
      bildirim: function () { ton(880, 0.5, 'sine', 0.03, null, 0, 0.01); ton(1320, 0.3, 'sine', 0.01, null, 0.02, 0.01); },
      hata: function () { ton(196, 0.38, 'sine', 0.05, 175, 0, 0.02); ton(147, 0.4, 'sine', 0.03, null, 0.05, 0.02); },
      kapat: function () { ton(660, 0.25, 'sine', 0.015, 440, 0, 0.01); }
    }
  };
  var TIT = {
    a: { buton: 10, onay: [12, 40, 12], odul: [15, 50, 15, 50, 30], yildiz: [12, 12, 16], bildirim: 8, hata: [30, 60, 30], kapat: 0 },
    b: { buton: 14, onay: [15, 30, 25], odul: [20, 40, 20, 40, 20, 40, 40], yildiz: [16, 20, 28], bildirim: [10, 30, 10], hata: [40, 40, 40], kapat: 0 },
    c: { buton: 5, onay: 10, odul: [8, 60, 8, 60, 12], yildiz: [8, 8, 10], bildirim: 6, hata: [20, 80, 20], kapat: 0 }
  };
  function his(ad, i) {
    var s = SES[D.yon][ad]; if (s) s(i);
    var t = TIT[D.yon][ad]; if (ad === 'yildiz') t = t[i];
    if (!t || !D.tit || !navigator.vibrate) return;
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
    try { navigator.vibrate(t); } catch (er) {}
  }

  // ---------- zamanlayıcılar (yön değişince ya da yeniden oynatınca hepsi silinir) ----------
  function sonra(ms, f, kume) { var id = setTimeout(f, azMi() ? 0 : ms * D.yavas); if (kume) kume.push(id); return id; }
  function sil(kume) { while (kume.length) clearTimeout(kume.pop()); }
  function yenidenAkit(el, sinif) { el.classList.remove(sinif); void el.offsetWidth; el.classList.add(sinif); }

  // ---------- Çıra: js/karakter.js + oyunun korCiz'i (game.js metninden; docs/gorsel-dil/tur3/sahne3.js ile aynı yol) ----------
  var KOR_HAZIR = false;
  function korBul(m) {
    var a = m.indexOf('function hexRgb(h)'), b = m.indexOf('function korCiz(');
    if (a < 0 || b < 0) return null;
    var s = /\r?\n  \}\r?\n/.exec(m.slice(b)); if (!s) return null;
    try { return new Function(m.slice(a, b + s.index + s[0].length) + '\nreturn korCiz;')(); } catch (er) { return null; }
  }
  if (KK && window.fetch) fetch('../js/game.js').then(function (r) { return r.ok ? r.text() : ''; }).then(function (m) {
    var k = korBul(m || ''); if (k) { KK.kur({ korCiz: function (c, x, y, r, t, r1, r2) { k(c, x, y, r, t, r1, r2); } }); KOR_HAZIR = true; tumCiz(); }
  }).catch(function () {});
  var IP_RENK = { a: '#dcc89b', b: '#fff1d6', c: '#e9dcc0' };
  function cira(c, o) { // o: x, y (gövde), ax, ay (ipin ucu), r, t, L, halka
    c.lineCap = 'round';
    if (o.ax != null) {
      c.strokeStyle = 'rgba(11,7,20,.55)'; c.lineWidth = 5; c.beginPath(); c.moveTo(o.ax, o.ay); c.lineTo(o.x, o.y - o.r * 0.6); c.stroke();
      c.strokeStyle = IP_RENK[D.yon]; c.lineWidth = 2.6; c.beginPath(); c.moveTo(o.ax, o.ay); c.lineTo(o.x, o.y - o.r * 0.6); c.stroke();
    }
    if (o.halka) { c.lineWidth = 5.4; c.strokeStyle = '#1a0f2e'; c.beginPath(); c.arc(o.ax, o.ay - 6, 7, 0, 7); c.stroke(); c.lineWidth = 2.6; c.strokeStyle = '#cfc3ae'; c.stroke(); }
    if (D.yon === 'c') { var g = c.createRadialGradient(o.x, o.y, o.r * 0.4, o.x, o.y, o.r * 3.2); g.addColorStop(0, 'rgba(255,170,90,.22)'); g.addColorStop(1, 'rgba(255,140,60,0)'); c.fillStyle = g; c.fillRect(o.x - o.r * 3.3, o.y - o.r * 3.3, o.r * 6.6, o.r * 6.6); }
    if (KK && KOR_HAZIR) KK.ciz(c, o.x, o.y, o.r, o.t, o.L || { karakter: 'cira', atki: '#2fb3a6', atkiSekil: 'atki' }, o.bak || { x: 0, y: -0.6 }, null, { kirp: ((o.t + (o.faz || 0)) % 3.4) > 3.27 });
    else { c.fillStyle = '#f26a3a'; c.strokeStyle = '#1a0f2e'; c.lineWidth = Math.min(4, o.r * 0.11); c.beginPath(); c.arc(o.x, o.y, o.r, 0, 7); c.fill(); c.stroke();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(o.x, o.y - o.r * 0.2, o.r * 0.4, 0, 7); c.fill(); c.fillStyle = '#1a1210'; c.beginPath(); c.arc(o.x, o.y - o.r * 0.32, o.r * 0.18, 0, 7); c.fill(); }
  }
  var SAHNE = []; // { cv, ciz(c, w, h, t), gorunur }
  var dpr = Math.min(2, window.devicePixelRatio || 1);
  function sahne(cv, ciz, canli) {
    var s = { cv: cv, ciz: ciz, canli: canli !== false, gorunur: true, w: cv.clientWidth, h: cv.clientHeight };
    if ('ResizeObserver' in window) new ResizeObserver(function (en) { var r = en[0].contentRect; s.w = r.width; s.h = r.height; birCiz(s, performance.now() / 1000); }).observe(cv); // boyutu her karede okuma (zorunlu yerleşim olmasın)
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { s.gorunur = en[0].isIntersecting; if (s.gorunur) dongu(); }, { rootMargin: '60px' }).observe(cv);
    SAHNE.push(s); return s;
  }
  function birCiz(s, t) {
    var w = s.w, h = s.h; if (!w || !h) return;
    if (s.cv.width !== Math.round(w * dpr) || s.cv.height !== Math.round(h * dpr)) { s.cv.width = Math.round(w * dpr); s.cv.height = Math.round(h * dpr); }
    var c = s.cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h); s.ciz(c, w, h, t);
  }
  var donuyor = false, sonKare = 0;
  function tumCiz() { var t = performance.now() / 1000; SAHNE.forEach(function (s) { if (s.cv.isConnected) birCiz(s, azMi() ? 0 : t); }); }
  function dongu() {
    if (donuyor || azMi()) { if (azMi()) tumCiz(); return; }
    donuyor = true;
    requestAnimationFrame(function kare(now) {
      var t = now / 1000, biri = false, ciz = now - sonKare >= 80; if (ciz) sonKare = now; // salınım CSS'te; tuvalde yalnız alev titrer ve göz kırpar: saniyede ~12 kare yeter
      SAHNE.forEach(function (s) { if (s.cv.isConnected && s.gorunur && s.canli) { if (ciz) birCiz(s, t); biri = true; } });
      if (biri && !azMi()) requestAnimationFrame(kare); else donuyor = false;
    });
  }

  // ---------- parça kurucuları ----------
  function dugme(tur, ic, o) {
    o = o || {};
    return '<button type="button" class="c6-dugme ' + tur + (o.cls ? ' ' + o.cls : '') + '"' + (o.dis ? ' disabled' : '') + (o.busy ? ' aria-busy="true"' : '') + (o.aria ? ' aria-label="' + kac(o.aria) + '"' : '') + (o.id ? ' id="' + o.id + '"' : '') + (o.veri ? ' ' + o.veri : '') + '>' +
      '<span class="c6-yuz"><span class="c6-ic">' + ic + '</span><span class="c6-yuk" aria-hidden="true"><i></i><i></i><i></i></span></span></button>';
  }
  function hucre(ic, etiket, orta) { return '<div class="v-hucre' + (orta ? ' orta' : '') + '">' + ic + '<small>' + kac(etiket) + '</small></div>'; }
  function durumlar(tur, ic, simge, aria) {
    var cls = simge ? 'simge' : 'genis';
    return '<div class="v-izgara' + (simge ? ' uc' : '') + '">' +
      hucre(dugme(tur + ' ' + cls, ic, { aria: aria, veri: 'data-canli="1"' }), T('Normal'), simge) +
      hucre(dugme(tur + ' ' + cls, ic, { cls: 'bas', aria: aria }), T('Basılı'), simge) +
      hucre(dugme(tur + ' ' + cls, ic, { dis: true, aria: aria }) + (simge ? '' : '<span class="c6-neden">' + kac(T('{n}. bölümü geçince açılır', { n: 10 })) + '</span>'), T('Devre dışı'), simge) +
      hucre(dugme(tur + ' ' + cls, ic, { busy: true, aria: aria }), T('Yükleniyor…'), simge) +
      hucre(dugme(tur + ' ' + cls, ic, { cls: 'odak', aria: aria }), T('Odak'), simge) +
      '</div>';
  }
  function sekme(ad, secenekler, sec, o) {
    o = o || {};
    return '<div class="c6-sekme" role="tablist" aria-label="' + kac(ad) + '" style="--n:' + secenekler.length + ';--s:' + sec + '"' + (o.id ? ' id="' + o.id + '"' : '') + '><span class="c6-sekme-im" aria-hidden="true"></span>' +
      secenekler.map(function (s, i) { return '<button type="button" role="tab" aria-selected="' + (i === sec) + '" data-i="' + i + '"' + (o.odak === i ? ' class="odak"' : '') + '>' + kac(s) + '</button>'; }).join('') + '</div>';
  }
  function anahtar(ad, alt, acik, o) {
    o = o || {};
    return '<button type="button" class="c6-anahtar' + (o.odak ? ' odak' : '') + '" role="switch" aria-checked="' + !!acik + '"' + (o.dis ? ' disabled' : '') + (o.bag ? ' data-bag="' + o.bag + '"' : '') + '><span>' + kac(ad) + (alt ? '<small>' + kac(alt) + '</small>' : '') + '</span><span class="c6-ray" aria-hidden="true"></span></button>';
  }
  var ATES = function (n) { return e('ates', 24) + '<span>' + n + '</span>'; };

  function bolumDugmeler() {
    var ok = dYol(D_OK, 24);
    return '<section class="v-bolum" id="dugmeler"><h2>' + T('Düğmeler') + '</h2><p class="v-not">' + T('Basılı tutunca kalın kenara oturur. Normal düğmeye dokun: ses, titreşim, yükleniyor.') + '</p>' +
      '<div class="c6-sahne v-demo">' +
      '<div class="v-tur"><h3>' + T('Ana') + '</h3>' + durumlar('ana', '<span>' + kac(T('Bölüm {n}', { n: 34 })) + '</span>' + ok) + '</div>' +
      '<div class="v-tur"><h3>' + T('İkincil') + '</h3>' + durumlar('ikincil', '<span>' + kac(T('Tekrar')) + '</span>') + '</div>' +
      '<div class="v-tur"><h3>' + T('Yıkıcı') + '</h3>' + durumlar('yikici', '<span>' + kac(T('Çık')) + '</span>') + '</div>' +
      '<div class="v-tur"><h3>' + T('Simge düğme') + '</h3>' + durumlar('ikincil', e('ayarlar', 32), true, T('Ayarlar')) +
        '<div class="v-izgara uc" style="margin-top:12px">' + hucre(dugme('ikincil simge', dz('geri', 24), { aria: T('Geri'), veri: 'data-canli="1"' }), T('Geri'), true) +
        hucre(dugme('ikincil simge', dz('duraklat', 24), { aria: T('Duraklatıldı'), veri: 'data-canli="1"' }), T('Normal'), true) +
        hucre(dugme('ikincil simge', dYol(D_KAPAT, 24), { aria: T('Kapat'), veri: 'data-canli="1"' }), T('Kapat'), true) + '</div></div>' +
      '<div class="v-tur"><h3>' + T('Sekme') + '</h3><div class="v-dugmeler">' + sekme(T('Sıralama'), [T('Haftalık'), T('Günlük')], 0) +
        '<div class="v-izgara"><div class="v-hucre">' + sekme(T('Sıralama'), [T('Haftalık'), T('Günlük')], 1, { odak: 1 }) + '<small>' + T('Odak') + '</small></div>' +
        '<div class="v-hucre"><div class="c6-sekme" style="--n:2;--s:0" role="tablist" aria-label="' + kac(T('Sıralama')) + '"><span class="c6-sekme-im"></span><button type="button" role="tab" aria-selected="true">' + kac(T('Haftalık')) + '</button><button type="button" role="tab" aria-selected="false" disabled>' + kac(T('Günlük')) + '</button></div><small>' + T('Devre dışı') + '</small></div></div></div></div>' +
      '<div class="v-tur"><h3>' + T('Anahtar') + '</h3><div class="c6-kart v-satirlar">' +
        anahtar(T('Ses efektleri'), T('Kanca, akış, ateşböceği'), D.ses, { bag: 'ses' }) + anahtar(T('Titreşim'), T('Tutunurken kısa titreşim'), D.tit, { bag: 'tit' }) +
        anahtar(T('Büyük yazı'), T('Odak'), D.buyuk, { odak: true, bag: 'buyuk' }) + anahtar(T('Nişan çizgisi'), T('Devre dışı'), true, { dis: true }) + '<span class="c6-kose"></span></div></div>' +
      '</div></section>';
  }

  // sonuç kartı: üç durum, gerçek bölüm (33. Alevi Koru, Maden: par 35, akış hedefi x13, 3 ateşböceği), ödül oyunun formülüyle
  // (100 + 25 × ateşböceği + 50 Kusursuz + 50 Akış) × çarpan
  var SONUC = [
    { ad: '2★ yeni', yz: 2, eski: 1, deneme: 3, ff: [3, 3], kanca: [41, 35], akis: [9, 13], odul: 196, rekor: true },
    { ad: '2★, en iyi 3★', yz: 2, eski: 3, deneme: 4, ff: [3, 3], kanca: [38, 35], akis: [11, 13], odul: 187, rekor: false },
    { ad: '3★ rekor', yz: 3, eski: 2, deneme: 5, ff: [3, 3], kanca: [33, 35], akis: [14, 13], odul: 360, rekor: true }
  ];
  var sonucSec = 0, sonucZ = [];
  function bolumSonuc() {
    return '<section class="v-bolum" id="sonuc"><h2>' + T('Sonuç kartı') + '</h2><p class="v-not">' + T('Yıldızlar tek tek oturur, ödül sayarak artar, rekor rozeti en sonda çıkar. Kural v0.99.97: koşunun yıldızı.') + '</p>' +
      '<div class="v-kontrol">' + sekme(T('Sonuç kartı'), SONUC.map(function (s) { return T(s.ad); }), sonucSec, { id: 'sonucSec' }) +
      dugme('ikincil simge', dz('bastan', 24), { aria: T('Yeniden oynat'), id: 'sonucOynat' }) + '</div>' +
      '<div class="c6-sahne c6-sonuc-sahne" id="sonucSahne"><span class="c6-kiris"></span><article class="c6-kart c6-sonuc" id="sonucKart" aria-live="polite"></article></div></section>';
  }
  function sonucIc(s) {
    var yeni = s.yz > s.eski, eniyi = s.yz >= s.eski ? '' : T('en iyi: {y}', { y: Math.max(s.yz, s.eski) + yz14() }), best = Math.max(s.yz, s.eski);
    var ipucu = best >= 3 ? '' : best === 2 ? T('{y}: üç madalyayı aynı koşuda al', { y: '3' + yz14() }) : T('{y} için bir madalya kazan', { y: '2' + yz14() });
    var ffv = s.ff[0] >= s.ff[1], kv = s.kanca[0] <= s.kanca[1], av = s.akis[0] >= s.akis[1];
    function md(ik, var_, deger, ad) { return '<li class="c6-madalya' + (var_ ? ' var' : '') + '" aria-label="' + kac(ad + ' ' + deger) + '">' + (var_ ? e(ik, 32) : dz(ik === 'ates' ? 'ates' : ik, 24)) + '<b>' + deger + '</b><small>' + kac(ad) + '</small></li>'; }
    var yzH = ''; for (var i = 0; i < 3; i++) yzH += '<i class="c6-yz" style="--yz-egim:' + [-6, 3, -2][i] + 'deg">' + yildizSvg() + '</i>';
    return '<span class="c6-ip sol"></span><span class="c6-ip sag"></span><span class="c6-kose"></span>' +
      '<div class="c6-s-bas"><canvas id="sonucCira" aria-hidden="true"></canvas><div class="c6-s-baslik"><div class="c6-s-satir"><h3>' + kac(T('Gün ışığı!')) + '</h3>' +
      '<span class="c6-yildizlar" role="img" aria-label="' + kac(T('{n} yıldız', { n: s.yz })) + '">' + yzH + '</span><em class="c6-yeni" hidden>' + kac(T('YENİ')) + '</em></div>' +
      '<p class="c6-s-alt">33. ' + kac(T('Alevi Koru')) + ' · ' + kac(T('{n}. deneme', { n: s.deneme })) + '</p></div></div>' +
      '<div class="c6-odul">' + e('ates', 32) + '<b class="c6-sayac" id="sonucSayi">0</b><em class="c6-rekor" hidden>' + kac(T('REKOR')) + '</em></div>' +
      '<ul class="c6-madalyalar">' + md('ates', ffv, s.ff.join('/'), T('Ateşböceği')) + md('kanca', kv, s.kanca.join('/'), T('Kusursuz')) + md('akis', av, 'x' + s.akis.join('/'), T('Akış')) + '</ul>' +
      '<p class="c6-ipucu">' + [eniyi, ipucu].filter(Boolean).join(' · ') + '</p>' +
      '<div class="c6-s-dugmeler">' + dugme('ana genis', '<span>' + kac(T('Bölüm {n}', { n: 34 })) + '</span>' + dYol(D_OK, 24), { veri: 'data-canli="1"' }) +
      '<div class="c6-iki">' + dugme('ikincil genis', '<span>' + kac(T('Tekrar')) + '</span>', { veri: 'data-canli="1"' }) + dugme('ikincil genis', '<span>' + kac(T('Bölümler')) + '</span>', { veri: 'data-canli="1"' }) + '</div></div>';
  }
  var sonucSahne = null;
  function sonucKur() {
    var k = document.getElementById('sonucKart'); if (!k) return;
    k.innerHTML = sonucIc(SONUC[sonucSec]);
    var cv = document.getElementById('sonucCira');
    SAHNE = SAHNE.filter(function (s) { return s.cv.isConnected; });
    sonucSahne = sahne(cv, function (c, w, h, t) { var a = 0; cira(c, { ax: w / 2, ay: 10, x: w / 2 + Math.sin(a) * 40, y: h - 30, r: 22, t: t, halka: true, bak: { x: 0.3, y: -0.2 } }); }); // salınım CSS'te (rotate, bileştiricide); tuval yalnız alev ve göz kırpma için
    birCiz(sonucSahne, 0);
  }
  function sonucOynat(anlik) {
    sil(sonucZ);
    var k = document.getElementById('sonucKart'); if (!k) return;
    sonucKur(); k = document.getElementById('sonucKart');
    var s = SONUC[sonucSec], yz = k.querySelectorAll('.c6-yz'), sayi = document.getElementById('sonucSayi'), rek = k.querySelector('.c6-rekor'), yeni = k.querySelector('.c6-yeni');
    k.querySelectorAll('.c6-uc, .c6-toz').forEach(function (x) { x.remove(); });
    function son() {
      for (var i = 0; i < s.yz; i++) yz[i].classList.add('dolu');
      sayi.textContent = s.odul; if (s.rekor) rek.hidden = false; if (s.yz > s.eski) yeni.hidden = false;
    }
    if (anlik || azMi()) { k.classList.remove('gir'); k.classList.add('durgun'); son(); if (!anlik) his(s.rekor ? 'odul' : 'onay'); dongu(); return; }
    k.style.transition = 'none'; k.classList.remove('durgun', 'gir'); void k.offsetWidth; k.style.transition = ''; k.classList.add('gir');
    var Y = D.yon, bas = Y === 'c' ? 640 : 560, aralik = Y === 'c' ? 420 : Y === 'b' ? 300 : 340;
    for (var i = 0; i < s.yz; i++) (function (i) {
      sonra(bas + i * aralik, function () { yz[i].classList.add('dolu', 'otur'); his('yildiz', i); if (Y === 'c') toz(k, yz[i], 5); }, sonucZ);
    })(i);
    var say0 = bas + s.yz * aralik + 80, sure = Y === 'c' ? 1100 : 900;
    if (s.yz > s.eski) sonra(say0 - 60, function () { yeni.hidden = false; yenidenAkit(yeni, 'cik'); }, sonucZ);
    sonra(say0, function () { sayac(sayi, s.odul, sure); if (Y === 'b') uclar(k, sayi, sure); }, sonucZ);
    sonra(say0 + sure + 60, function () {
      sayi.textContent = s.odul;
      if (s.rekor) { rek.hidden = false; yenidenAkit(rek, 'cik'); his('odul'); if (Y === 'c') toz(k, rek, 7); } else his('onay');
    }, sonucZ);
    dongu();
  }
  function sayac(el, hedef, sure) {
    var t0 = performance.now(), S = sure * D.yavas;
    (function kare(now) {
      if (!el.isConnected) return;
      var p = Math.min(1, (now - t0) / S), k = 1 - Math.pow(1 - p, 3);
      var v = Math.round(hedef * k); if (v !== el._v) { el._v = v; el.textContent = v; } // değişmeyen karede yazıya dokunma
      if (p < 1) requestAnimationFrame(kare);
    })(t0);
  }
  function merkez(el, kok) { var a = el.getBoundingClientRect(), b = kok.getBoundingClientRect(); return { x: a.left - b.left + a.width / 2, y: a.top - b.top + a.height / 2 }; }
  // B: ateşböcekleri madalyalardan dönerek sayaca uçar (translate + rotate, büyüme yok)
  function uclar(k, hedefEl, sure) {
    var kaynak = [].slice.call(k.querySelectorAll('.c6-madalya.var')); if (!kaynak.length) kaynak = [k.querySelector('.c6-madalya')];
    var h = merkez(hedefEl, k), n = 8;
    for (var i = 0; i < n; i++) (function (i) {
      var src = merkez(kaynak[i % kaynak.length], k), u = document.createElement('span');
      u.className = 'c6-uc'; u.innerHTML = e('ates', 24); k.appendChild(u);
      var x0 = src.x - 13 + (i % 3 - 1) * 10, y0 = src.y - 13, x1 = h.x - 13 - 30, y1 = h.y - 13, mx = (x0 + x1) / 2 + (i % 2 ? 40 : -40), my = Math.min(y0, y1) - 70 - (i % 3) * 14;
      var a = u.animate([
        { transform: 'translate(' + x0 + 'px,' + y0 + 'px) rotate(0deg)', opacity: 0 },
        { transform: 'translate(' + mx + 'px,' + my + 'px) rotate(300deg)', opacity: 1, offset: 0.5 },
        { transform: 'translate(' + x1 + 'px,' + y1 + 'px) rotate(600deg)', opacity: 0.9 }
      ], { duration: 620 * D.yavas, delay: i * (sure / n) * 0.8 * D.yavas, easing: 'cubic-bezier(.45,.05,.55,.95)', fill: 'both' });
      a.onfinish = function () { u.remove(); yenidenAkit(hedefEl, 'vur'); if (i % 2 === 0) ton(1319 + i * 40, 0.05, 'sine', 0.025); };
    })(i);
  }
  // C: parıltı tozu (birkaç nokta yükselip söner)
  function toz(k, el, n) {
    var m = merkez(el, k);
    for (var i = 0; i < n; i++) {
      var d = document.createElement('i'); d.className = 'c6-toz'; k.appendChild(d);
      var x = m.x + (Math.random() - 0.5) * 34, y = m.y + (Math.random() - 0.3) * 16, dx = (Math.random() - 0.5) * 18, dy = -22 - Math.random() * 20;
      var a = d.animate([{ transform: 'translate(' + x + 'px,' + y + 'px)', opacity: 0 }, { opacity: 1, offset: 0.25 }, { transform: 'translate(' + (x + dx) + 'px,' + (y + dy) + 'px)', opacity: 0 }],
        { duration: (900 + Math.random() * 500) * D.yavas, delay: i * 60 * D.yavas, easing: 'cubic-bezier(.25,.7,.3,1)', fill: 'both' });
      a.onfinish = (function (d) { return function () { d.remove(); }; })(d);
    }
  }

  // ---------- pencere kalıbı ----------
  function bolumPencere() {
    return '<section class="v-bolum" id="pencere"><h2>' + T('Pencere') + '</h2><p class="v-not">' + T('Tek iskelet: simge, başlık, tek ana düğme, ikincil, kapat. Perdeye dokunmak ya da Esc kapatır.') + '</p>' +
      '<div class="c6-sahne v-demo v-dugmeler">' + dugme('ikincil genis', '<span>' + kac(T('Satın alma onayı')) + '</span>', { veri: 'data-pencere="onay"' }) +
      dugme('ikincil genis', '<span>' + kac(T('Ödül: pass basamağı')) + '</span>', { veri: 'data-pencere="odul"' }) +
      dugme('ikincil genis', '<span>' + kac(T('Hata: bağlantı yok')) + '</span>', { veri: 'data-pencere="hata"' }) + '</div></section>';
  }
  var P = { acik: null, tetik: null, z: [] };
  function pencereIc(tur) {
    var ok = '<span style="display:inline-flex;width:18px;height:18px">' + dYol(D_OK, 18) + '</span>';
    if (tur === 'onay') return { simge: '<canvas id="pSimgeCv" width="144" height="144"></canvas>', ust: T('Nadir') + ' · ' + T('Baş'), baslik: T('Madenci kaskı'), metin: '',
      ek: '<span>' + kac(T('Bakiyen')) + '</span>' + e('ates', 24) + '<b>1240</b>' + ok + '<b>1020</b>', ana: T('AL · {f}', { f: e('ates', 32) + '220' }), ikincil: T('Vazgeç') };
    if (tur === 'odul') return { simge: e('hediye', 48), ust: T('Kış Işığı'), baslik: T('{n}. basamak!', { n: 12 }), metin: T('Ücretsiz: {o} hazır', { o: T('Kutu') }), ek: '', ana: T('Al'), ikincil: T('Sonra') };
    return { simge: E_KOPUK, ust: '', baslik: T('İnternet yok'), metin: T('Bağlantını denetle.'), ek: '', ana: T('Tekrar dene'), ikincil: T('Bota karşı oyna') };
  }
  function pencereAc(tur, tetik) {
    if (P.acik) return;
    sil(P.z);
    var o = pencereIc(tur), kat = document.getElementById('pKatman');
    kat.innerHTML = '<span class="c6-perde" data-kapat="1"></span><span class="c6-kiris"></span>' +
      '<div class="c6-kart c6-pencere" role="dialog" aria-modal="true" aria-labelledby="pBaslik" tabindex="-1">' +
      '<span class="c6-ip sol"></span><span class="c6-ip sag"></span><span class="c6-kose"></span>' +
      '<span class="c6-p-kapat">' + dugme('ikincil simge', dYol(D_KAPAT, 24), { aria: T('Kapat'), veri: 'data-kapat="1"' }) + '</span>' +
      '<div class="c6-p-simge" id="pSimge">' + o.simge + '</div>' + (o.ust ? '<p class="c6-p-ust">' + kac(o.ust) + '</p>' : '') +
      '<h2 class="c6-p-baslik" id="pBaslik">' + kac(o.baslik) + '</h2>' + '<p class="c6-p-metin" id="pMetin"' + (o.metin ? '' : ' hidden') + '>' + kac(o.metin) + '</p>' +
      (o.ek ? '<div class="c6-p-ek" id="pEk">' + o.ek + '</div>' : '') +
      '<div class="c6-p-dugmeler">' + dugme('ana genis', '<span>' + o.ana + '</span>', { id: 'pAna' }) + dugme('ikincil genis', '<span>' + kac(o.ikincil) + '</span>', { id: 'pIkincil' }) + '</div></div>';
    kat.hidden = false; kat.classList.remove('kapan'); void kat.offsetWidth; kat.classList.add('acik');
    P.acik = tur; P.tetik = tetik || null; P.adim = 0;
    var cv = document.getElementById('pSimgeCv');
    if (cv) { var c = cv.getContext('2d'); c.setTransform(2, 0, 0, 2, 0, 0); cira(c, { x: 36, y: 44, r: 22, t: 0.4, L: { karakter: 'cira', atki: '#2fb3a6', atkiSekil: 'atki', bas: 'kask' }, bak: { x: 0.2, y: -0.4 } }); }
    his(tur === 'hata' ? 'hata' : 'bildirim');
    sonra(60, function () { var a = document.getElementById('pAna'); if (a) a.focus({ preventScroll: true }); }, P.z);
  }
  function pencereKapat(ses) {
    if (!P.acik) return;
    var kat = document.getElementById('pKatman');
    P.acik = null; sil(P.z);
    kat.classList.remove('acik'); kat.classList.add('kapan');
    if (ses !== false) his('kapat');
    var dur = parseFloat(getComputedStyle(H).getPropertyValue('--c-t-cikis')) || 260;
    sonra(dur + 40, function () { kat.hidden = true; kat.classList.remove('kapan'); kat.innerHTML = ''; }, P.z);
    if (P.tetik && P.tetik.isConnected) P.tetik.focus({ preventScroll: true });
  }
  function pencereAna() {
    var a = document.getElementById('pAna'); if (!a || a.getAttribute('aria-busy') === 'true') return;
    var tur = P.acik;
    if (tur === 'onay') {
      a.setAttribute('aria-busy', 'true'); his('buton');
      sonra(700, function () { pencereKapat(false); his('onay'); bildir('basari'); }, P.z);
    } else if (tur === 'odul') {
      if (P.adim === 1) { pencereKapat(); return; }
      P.adim = 1;
      var sm = document.getElementById('pSimge'), b = document.getElementById('pBaslik'), m = document.getElementById('pMetin');
      sm.innerHTML = e('ates', 48); b.textContent = '+45'; m.hidden = false; m.textContent = T('+{n} ateşböceği cüzdana eklendi', { n: 45 });
      a.querySelector('.c6-ic').innerHTML = '<span>' + kac(T('Tamam')) + '</span>';
      var ik = document.getElementById('pIkincil'); if (ik) ik.hidden = true;
      his('odul');
      var pen = sm.closest('.c6-pencere');
      if (!azMi()) {
        if (D.yon === 'c') toz(pen, sm, 9);
        else if (D.yon === 'b') { sm.firstChild.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-12deg)' }, { transform: 'rotate(9deg)' }, { transform: 'rotate(-4deg)' }, { transform: 'rotate(0)' }], { duration: 600 * D.yavas, easing: 'ease-in-out' }); uclarPencere(pen, sm); }
        else sm.firstChild.animate([{ transform: 'translateY(-16px) rotate(-14deg)', opacity: 0 }, { transform: 'translateY(2px) rotate(5deg)', opacity: 1, offset: 0.55 }, { transform: 'none', opacity: 1 }], { duration: 480 * D.yavas, easing: 'cubic-bezier(.2,.8,.2,1)' });
      }
      a.focus({ preventScroll: true });
    } else {
      a.setAttribute('aria-busy', 'true'); his('buton');
      sonra(900, function () {
        a.removeAttribute('aria-busy'); his('hata');
        var pen = a.closest('.c6-pencere'); if (azMi() || !pen) return;
        if (D.yon === 'c') pen.animate([{ opacity: 1 }, { opacity: 0.72 }, { opacity: 1 }], { duration: 520 * D.yavas, easing: 'ease-in-out' });
        else pen.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(-3px)' }, { transform: 'translateX(0)' }], { duration: 360 * D.yavas, easing: 'ease-out' });
      }, P.z);
    }
  }
  function uclarPencere(pen, sm) { // B: ödül penceresinde ateşböcekleri yukarı saçılıp geri döner (dönerek)
    var m = merkez(sm, pen);
    for (var i = 0; i < 6; i++) {
      var u = document.createElement('span'); u.className = 'c6-uc'; u.innerHTML = e('ates', 24); pen.appendChild(u);
      var x0 = m.x - 13, y0 = m.y - 13, ang = -Math.PI / 2 + (i - 2.5) * 0.45, x1 = x0 + Math.cos(ang) * 70, y1 = y0 + Math.sin(ang) * 54;
      var a = u.animate([{ transform: 'translate(' + x0 + 'px,' + y0 + 'px) rotate(0)', opacity: 0 }, { transform: 'translate(' + x1 + 'px,' + y1 + 'px) rotate(260deg)', opacity: 1, offset: 0.55 }, { transform: 'translate(' + x0 + 'px,' + (y0 + 4) + 'px) rotate(520deg)', opacity: 0 }],
        { duration: 760 * D.yavas, delay: i * 50 * D.yavas, easing: 'cubic-bezier(.3,.7,.4,1)', fill: 'both' });
      a.onfinish = (function (u) { return function () { u.remove(); }; })(u);
    }
  }

  // ---------- bildirim kalıbı ----------
  function bolumBildirim() {
    return '<section class="v-bolum" id="bildirim"><h2>' + T('Bildirim') + '</h2><p class="v-not">' + T('Sıraya girer, üst üste binmez, kendiliğinden çekilir. Yukarı ya da yana kaydırınca kapanır.') + '</p>' +
      '<div class="c6-sahne v-demo"><div class="v-izgara">' + dugme('ikincil genis', '<span>' + kac(T('Başarı')) + '</span>', { veri: 'data-bildir="basari"' }) +
      dugme('ikincil genis', '<span>' + kac(T('Görev')) + '</span>', { veri: 'data-bildir="gorev"' }) + dugme('ikincil genis', '<span>' + kac(T('Uyarı')) + '</span>', { veri: 'data-bildir="uyari"' }) +
      dugme('ikincil genis', '<span>' + kac(T('Üçü art arda')) + '</span>', { veri: 'data-bildir="uc"' }) + '</div></div></section>';
  }
  var B = { kuyruk: [], aktif: null, z: [] }, B_SURE = 2600;
  function bildirimIc(tur) {
    if (tur === 'basari') return { ik: e('koleksiyon', 32), b: T('{ad} alındı ve kuşanıldı', { ad: T('Madenci kaskı') }), s: '' };
    if (tur === 'gorev') return { ik: e('gorev', 32), b: T('Görev tamamlandı'), s: T('{n} ateşböceği topla', { n: 20 }) + ' · +30' };
    return { ik: e('ates', 32), b: T('Ateşböceği yetmiyor'), s: T('{n} eksik', { n: 80 }) };
  }
  function bildir(tur) {
    if (tur === 'uc') { B.kuyruk.push('basari', 'gorev', 'uyari'); } else B.kuyruk.push(tur);
    if (B.aktif) siraYaz(); else bildirimSonraki();
  }
  function siraYaz() { if (B.aktif) { var s = B.aktif.el.querySelector('.c6-b-sira'); if (s) s.textContent = B.kuyruk.length ? '+' + B.kuyruk.length : ''; } }
  function bildirimSonraki() {
    if (B.aktif || !B.kuyruk.length) return;
    var tur = B.kuyruk.shift(), o = bildirimIc(tur), kap = document.getElementById('bKap');
    var el = document.createElement('div');
    el.className = 'c6-bildirim tur-' + tur;
    el.innerHTML = '<span class="c6-ip sol"></span><span class="c6-ip sag"></span><span class="c6-delik"></span><span class="c6-b-ik">' + o.ik + '</span>' +
      '<span class="c6-b-yazi"><b>' + kac(o.b) + '</b>' + (o.s ? '<small>' + kac(o.s) + '</small>' : '') + '</span><span class="c6-b-sira"></span><span class="c6-b-sure" aria-hidden="true"><i></i></span>';
    kap.appendChild(el);
    var A = B.aktif = { el: el, tur: tur, cikiyor: false };
    siraYaz();
    void el.offsetWidth; el.classList.add('gir');
    el.addEventListener('animationend', function f(ev) { if (ev.target === el && el.classList.contains('gir') && !A.cikiyor) { el.classList.add('durdu'); el.removeEventListener('animationend', f); } });
    his('bildirim');
    var cubuk = el.querySelector('.c6-b-sure i');
    A.ilerle = cubuk.animate(azMi() ? [{ opacity: 0.5 }, { opacity: 0.5 }] : [{ transform: 'translateX(0)' }, { transform: 'translateX(-100%)' }], { duration: B_SURE * D.yavas, delay: azMi() ? 0 : 300 * D.yavas, fill: 'both' }); // hareket azaltmada çubuk durur, yalnız süre sayar
    A.ilerle.onfinish = function () { if (B.aktif === A) bildirimCek(A); };
    kaydir(A);
  }
  function bildirimCek(A, yon) {
    if (A.cikiyor) return; A.cikiyor = true;
    var el = A.el, bitti = function () { el.remove(); if (B.aktif === A) B.aktif = null; sonra(120, bildirimSonraki, B.z); };
    if (A.ilerle) A.ilerle.cancel();
    if (yon) { // kaydırarak: parmağın yönünde uçar
      var x = yon === 'sol' ? -window.innerWidth : yon === 'sag' ? window.innerWidth : 0, y = yon === 'ust' ? -140 : 0;
      if (azMi()) { bitti(); return; }
      var a = el.animate([{ transform: el.style.transform || 'none', opacity: getComputedStyle(el).opacity }, { transform: 'translate(' + x * 0.6 + 'px,' + y + 'px)', opacity: 0 }], { duration: 200 * D.yavas, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' });
      a.onfinish = bitti; return;
    }
    el.style.transform = ''; el.classList.remove('durdu'); el.classList.add('cik');
    var dur = parseFloat(getComputedStyle(H).getPropertyValue('--c-t-cikis')) || 260;
    sonra(dur + 30, bitti, B.z);
  }
  function kaydir(A) {
    var el = A.el, x0 = 0, y0 = 0, t0 = 0, dx = 0, dy = 0, bas = false;
    el.addEventListener('pointerdown', function (ev) {
      if (A.cikiyor) return; bas = true; x0 = ev.clientX; y0 = ev.clientY; t0 = performance.now(); dx = dy = 0;
      el.setPointerCapture(ev.pointerId); el.classList.add('durdu', 'surukle'); if (A.ilerle) A.ilerle.pause();
    });
    el.addEventListener('pointermove', function (ev) {
      if (!bas) return; dx = ev.clientX - x0; dy = Math.min(0, ev.clientY - y0) * 0.9 + Math.max(0, ev.clientY - y0) * 0.15;
      el.style.transform = 'translate(' + dx + 'px,' + dy + 'px)'; el.style.opacity = String(Math.max(0.2, 1 - Math.max(Math.abs(dx) / 220, -dy / 120)));
    });
    function birak() {
      if (!bas) return; bas = false;
      var dt = Math.max(1, performance.now() - t0), vx = dx / dt, vy = dy / dt;
      if (Math.abs(dx) > 70 || Math.abs(vx) > 0.6) { his('kapat'); bildirimCek(A, dx < 0 ? 'sol' : 'sag'); return; }
      if (dy < -34 || vy < -0.5) { his('kapat'); bildirimCek(A, 'ust'); return; }
      var a = el.animate([{ transform: el.style.transform || 'none', opacity: el.style.opacity || 1 }, { transform: 'translate(0,0)', opacity: 1 }], { duration: (azMi() ? 1 : 260 * D.yavas), easing: D.yon === 'c' ? 'cubic-bezier(.25,.7,.3,1)' : 'cubic-bezier(.3,1.4,.5,1)' });
      el.style.transform = ''; el.style.opacity = '';
      a.onfinish = function () { el.classList.remove('surukle'); if (A.ilerle && !A.cikiyor) A.ilerle.play(); };
    }
    el.addEventListener('pointerup', birak); el.addEventListener('pointercancel', birak);
  }

  // ---------- ana ekran ----------
  var SEKMELER = [['market', 'Market'], ['koleksiyon', 'Koleksiyon'], ['oyna', 'Oyna'], ['yarisma', 'Yarışma'], ['profil', 'Profil']];
  var sekmeSec = 2;
  function bolumAna() {
    var sek = SEKMELER.map(function (s, i) {
      var roz = i === 0 ? '<i class="c6-rozet nokta" aria-hidden="true"></i>' : i === 3 ? '<i class="c6-rozet" aria-hidden="true">2</i>' : '';
      var etk = i === 3 ? T('Yarışma') + ', 2' : T(s[1]);
      return '<button type="button" data-sekme="' + i + '"' + (i === sekmeSec ? ' aria-current="page"' : '') + ' aria-label="' + kac(etk) + '"><span class="c6-s-ik">' + dz(s[0], 24) + e(s[0], 32) + roz + '</span><span>' + kac(T(s[1])) + '</span></button>';
    }).join('');
    return '<section class="v-bolum" id="ana"><h2>' + T('Ana ekran') + '</h2><p class="v-not">' + T('Üst satır, OYNA ve alt sekme çubuğu. Sekmelere dokun.') + '</p>' +
      '<div class="c6-sahne c6-ana" id="anaSahne"><canvas class="c6-ana-cv" id="anaCv" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;z-index:0"></canvas><span class="c6-kiris"></span>' +
      '<div class="c6-ust-satir"><span class="c6-hap">' + e('ates', 32) + '<b>1240</b></span><span class="c6-hap">' + e('altin', 32) + '<b>35</b></span><span class="bosluk"></span>' +
      dugme('ikincil simge', e('ayarlar', 32), { aria: T('Ayarlar'), veri: 'data-canli="1"' }) + '</div>' +
      '<div class="c6-ana-baslik"><small>' + kac(T('{n}. bölüm', { n: 34 })) + '</small><b><span class="c6-ip sol"></span><span class="c6-ip sag"></span>' + kac(T('Makara Rayı')) + '</b>' +
      '<span class="c6-madalya-nokta" role="img" aria-label="' + kac(T('{n} yıldız', { n: 2 })) + '"><i class="var"></i><i class="var"></i><i></i></span></div>' +
      '<div class="c6-ana-cira"></div>' +
      '<div class="c6-oyna-sira">' + dugme('ana', '<span>' + kac(T('OYNA')) + '</span>', { veri: 'data-canli="1"' }) +
      dugme('ikincil c6-vs', '<span class="c6-vs-et">VS</span><span>' + kac(T('Kapışma')) + '</span>', { veri: 'data-canli="1"' }) + '</div>' +
      '<nav class="c6-sekmeler" id="anaSekme" aria-label="Menü" style="--s:' + sekmeSec + '"><span class="c6-sekme-isik" aria-hidden="true"></span>' + sek + '</nav></div></section>';
  }
  function anaKur() {
    var cv = document.getElementById('anaCv'); if (!cv) return;
    sahne(cv, function (c, w, h, t) {
      var a = 0, ax = w / 2, ay = 184, ip = Math.max(60, h * 0.5 - ay + 50), r = Math.min(44, h * 0.075); // salınım CSS'te: tuval ipin ucundan (50% 184px) döner
      cira(c, { ax: ax, ay: ay, x: ax + Math.sin(a) * ip, y: ay + Math.cos(a) * ip, r: r, t: t, halka: true, faz: 1.2 });
    });
  }

  // ---------- sayfa ----------
  var YON_AD = { a: 'Askıda', b: 'Oyuncak', c: 'Fener' };
  var YON_NOT = {
    a: 'Askıda Menü, gelişmiş: ahşap raf, kâğıt çıkartma, ip. Etiketler asılıp sallanarak gelir.',
    b: 'Oyuncak: dolgun, parlak hacim, kalın alt kenar. Yay gibi zıplar, ödül dönerek sayaca uçar.',
    c: 'Fener ışığı: koyu mat yüzey, önemli olan aydınlanır. Solarak ve hafif kayarak gelir.'
  };
  function cubukCiz() {
    document.getElementById('vYonler').setAttribute('aria-label', T('Yön'));
    document.getElementById('vYonler').innerHTML = ['a', 'b', 'c'].map(function (y) {
      return '<button type="button" role="radio" aria-checked="' + (D.yon === y) + '" data-yon="' + y + '"><b>' + y.toUpperCase() + '</b><span>' + kac(T(YON_AD[y])) + '</span></button>';
    }).join('');
    var s = document.getElementById('vSes'); s.setAttribute('aria-pressed', String(D.ses)); s.setAttribute('aria-label', T(D.ses ? 'Ses açık' : 'Ses kapalı'));
    s.innerHTML = dYol(D.ses ? D_SES : D_SESYOK, 24);
    document.getElementById('vAyar').innerHTML =
      '<span class="v-dil" role="radiogroup" aria-label="' + kac(T('Dil')) + '"><button type="button" class="v-cip" role="radio" aria-checked="' + (D.dil === 'tr') + '" data-dil="tr">TR</button><button type="button" class="v-cip" role="radio" aria-checked="' + (D.dil === 'en') + '" data-dil="en">EN</button></span>' +
      '<button type="button" class="v-cip" aria-pressed="' + D.buyuk + '" data-ayar="buyuk">Aa · ' + kac(T('Büyük yazı')) + '</button>' +
      '<button type="button" class="v-cip" aria-pressed="' + D.az + '" data-ayar="az">' + kac(T('Hareket azalt')) + '</button>';
  }
  function sayfaCiz() {
    document.title = 'Hoook! · ' + (D.dil === 'en' ? 'UI polish showcase (Stage 6)' : 'Arayüz cilası vitrini (Aşama 6)');
    SAHNE = [];
    document.getElementById('vitrin').innerHTML = '<p class="v-yon-not" id="vYonNot"><b>' + D.yon.toUpperCase() + '</b> · ' + kac(T(YON_NOT[D.yon])) + '</p>' +
      bolumDugmeler() + bolumSonuc() + bolumPencere() + bolumBildirim() + bolumAna() + '<p class="v-dipnot">' + kac(T('Yalnız vitrin: oyunun görünüşü değişmedi. Yaklaşım ve ölçümler: docs/gorsel-dil/asama6/yaklasim.md')) + '</p>';
    sonucKur(); anaKur(); tumCiz();
    var ss = document.getElementById('sonucSahne'), ilk = true;
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting && ilk) { ilk = false; sonucOynat(); io.disconnect(); } }, { threshold: 0.35 });
      io.observe(ss);
    } else sonucOynat(true);
    sonucOynat(true);
  }
  function yonSec(y) {
    if (y === D.yon) return;
    D.yon = y; sinifYaz(); adresYaz(); cubukCiz();
    document.getElementById('vYonNot').innerHTML = '<b>' + y.toUpperCase() + '</b> · ' + kac(T(YON_NOT[y]));
    tumCiz();
    var ss = document.getElementById('sonucSahne'), r = ss.getBoundingClientRect();
    if (r.top < window.innerHeight && r.bottom > 0) sonucOynat(); else sonucOynat(true);
    his('buton');
  }

  // ---------- olaylar (tek dinleyici) ----------
  document.addEventListener('click', function (ev) {
    var t = ev.target.closest('button, [data-kapat]'); if (!t) return;
    if (t.dataset.yon) { yonSec(t.dataset.yon); return; }
    if (t.id === 'vSes') { D.ses = !D.ses; adresYaz(); cubukCiz(); var b = document.querySelector('[data-bag="ses"]'); if (b) b.setAttribute('aria-checked', String(D.ses)); if (D.ses) his('buton'); return; }
    if (t.dataset.dil) { if (D.dil !== t.dataset.dil) { D.dil = t.dataset.dil; sinifYaz(); adresYaz(); cubukCiz(); sayfaCiz(); } return; }
    if (t.dataset.ayar === 'buyuk' || t.dataset.bag === 'buyuk') { D.buyuk = !D.buyuk; sinifYaz(); adresYaz(); cubukCiz(); var bb = document.querySelector('[data-bag="buyuk"]'); if (bb) bb.setAttribute('aria-checked', String(D.buyuk)); his('buton'); return; }
    if (t.dataset.ayar === 'az') { D.az = !D.az; sinifYaz(); adresYaz(); cubukCiz(); tumCiz(); dongu(); return; }
    if (t.dataset.kapat) { pencereKapat(); return; }
    if (t.id === 'pAna') { pencereAna(); return; }
    if (t.id === 'pIkincil') { pencereKapat(); return; }
    if (t.dataset.pencere) { his('buton'); pencereAc(t.dataset.pencere, t); return; }
    if (t.dataset.bildir) { his('buton'); bildir(t.dataset.bildir); return; }
    if (t.id === 'sonucOynat') { his('buton'); sonucOynat(); return; }
    if (t.getAttribute('role') === 'tab') {
      var tl = t.closest('.c6-sekme'); if (!tl || t.disabled) return;
      tl.querySelectorAll('[role="tab"]').forEach(function (x) { x.setAttribute('aria-selected', String(x === t)); x.classList.remove('odak'); });
      tl.style.setProperty('--s', t.dataset.i); his('buton');
      if (tl.id === 'sonucSec') { sonucSec = +t.dataset.i; sonucOynat(); }
      return;
    }
    if (t.getAttribute('role') === 'switch') {
      if (t.disabled) return; var on = t.getAttribute('aria-checked') !== 'true'; t.setAttribute('aria-checked', String(on));
      if (t.dataset.bag === 'ses') { D.ses = on; adresYaz(); cubukCiz(); } else if (t.dataset.bag === 'tit') D.tit = on;
      his('buton'); return;
    }
    if (t.dataset.sekme) {
      var nav = t.closest('.c6-sekmeler'); sekmeSec = +t.dataset.sekme;
      nav.querySelectorAll('[data-sekme]').forEach(function (x) { if (x === t) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); });
      nav.style.setProperty('--s', sekmeSec); var ik = t.querySelector('.c6-s-ik'); yenidenAkit(ik, 'zipla'); his('buton'); return;
    }
    if (t.dataset.canli) { // normal düğme: ses, titreşim, kısa yükleniyor
      his('buton');
      if (t.classList.contains('simge') || t.classList.contains('c6-vs')) return;
      t.setAttribute('aria-busy', 'true'); setTimeout(function () { t.removeAttribute('aria-busy'); }, 800 * D.yavas);
    }
  });
  document.addEventListener('keydown', function (ev) {
    if (!P.acik) return;
    if (ev.key === 'Escape') { ev.preventDefault(); pencereKapat(); return; }
    if (ev.key === 'Tab') { // odak pencerenin içinde döner
      var f = [].slice.call(document.querySelectorAll('#pKatman button:not([disabled]):not([hidden])')).filter(function (b) { return b.offsetParent; });
      if (!f.length) return; var i = f.indexOf(document.activeElement);
      if (ev.shiftKey && i <= 0) { ev.preventDefault(); f[f.length - 1].focus(); } else if (!ev.shiftKey && i === f.length - 1) { ev.preventDefault(); f[0].focus(); }
    }
  });
  if (MQ.addEventListener) MQ.addEventListener('change', function () { tumCiz(); dongu(); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) dongu(); });

  sinifYaz(); adresYaz(); cubukCiz(); sayfaCiz(); dongu();
  // ölçüm ve görüntü betikleri için (oyunda yok)
  window.Vitrin = { yon: yonSec, sonucOynat: function (i) { if (i != null) { var b = document.querySelector('#sonucSec [data-i="' + i + '"]'); if (b) { b.click(); return; } } sonucOynat(); }, pencereAc: pencereAc, pencereKapat: pencereKapat, pencereAna: pencereAna, bildir: bildir, durum: D, ciraDurdur: function (v) { SAHNE.forEach(function (s) { s.canli = !v; }); dongu(); } };
})();
