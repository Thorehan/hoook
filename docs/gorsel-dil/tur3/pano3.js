/* Hoook görsel dil 3. tur (Görev 16): E düzeni ("Çıra sahnede") + D disiplini.
   Ana ekran adayları (Çıra boyu %22 / %28, sekme çubuğu yalnız seçili etiketli / hep etiketli), dört ekran boyu,
   durumlar (yeni oyuncu, bildirim, pass yok), OYNA geçişinin iki adayı (A aşağı iniş, B kamera yukarı kayar),
   ikonlar 24/32/48, birincil düğme, yazı karşılaştırması.
   Arka plan: gerçek oyunun 34. bölüm başlangıç karesi (Çıra ve ipi gizlenerek alındı, img/oyun-b34.jpg).
   Çıra: js/karakter.js + game.js korCiz (sahne3.js). Taslak; oyun koduna bağlı değil.
   Adres seçenekleri: ?dil=en · ?parca=tel|gecis|sekme|ikon|dugme|yazi &boy=22|28 &sekme=secili|hep &w= &h= &durum=yeni|rozet|passyok
   &zemin=a|b &aday=a|b &p=0..1 (geçişin tek karesi) &son=1 (canlı hareket yok, görüntü almak için) &az=1 (hareket azaltma) */
(function () {
  'use strict';
  var Q = new URLSearchParams(location.search);
  var DIL = Q.get('dil') === 'en' ? 'en' : 'tr';
  var PARCA = Q.get('parca') || '';
  var SON = Q.get('son') === '1';
  var AZ = Q.get('az') === '1' || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var YAVAS = 1;
  var S3 = window.Sahne3, IK = window.Ikon3;

  var M = {
    tr: { ates1: '1 240', altin1: '35', altin: 'Altın', ates: 'Ateşböceği', ayarlar: 'Ayarlar', kas: 'Maden', bolum: 'Bölüm', ad: 'Makara Rayı',
      gunluk: 'Günlük', haftalik: 'Haftalık', gorev: 'Görev', dolap: 'Dolap', kis: 'Kış Işığı', sonraki: 'Sırada: Buz Feneri', OYNA: 'OYNA', oyna: 'Oyna',
      market: 'Market', koleksiyon: 'Koleksiyon', yarisma: 'Yarışma', profil: 'Profil', kolAcilir: 'Koleksiyon açılır', girdi: '{ad} açılır',
      kilit: '{n}. bölümü geçince açılır', madalya: '{n}/3 madalya', odulHazir: 'Ödül hazır', kartBaslik: 'Makara halkası', yeni: 'YENİ',
      kartMetin: 'Tutun, rayın altın parçasında bırak: fırlarsın.', tamam: 'Tamam', cira: 'Çıra', kasYeni: 'Taş Kuyu', adYeni: 'Savrul', bekliyor: 'Oyun ilk dokunuşu bekliyor', gecisAtla: 'Geçiş atlandı' },
    en: { ates1: '1,240', altin1: '35', altin: 'Gold', ates: 'Fireflies', ayarlar: 'Settings', kas: 'Mine', bolum: 'Level', ad: 'Pulley Rail',
      gunluk: 'Daily', haftalik: 'Weekly', gorev: 'Missions', dolap: 'Wardrobe', kis: 'Winter Light', sonraki: 'Next: Ice Lantern', OYNA: 'PLAY', oyna: 'Play',
      market: 'Market', koleksiyon: 'Collection', yarisma: 'Compete', profil: 'Profile', kolAcilir: 'Opens Collection', girdi: 'Opens {ad}',
      kilit: 'Unlocks after level {n}', madalya: '{n}/3 medals', odulHazir: 'Reward ready', kartBaslik: 'Pulley ring', yeni: 'NEW',
      kartMetin: 'Grab it and let go on the gold part of the rail to launch.', tamam: 'OK', cira: 'Çıra', kasYeni: 'Stone Well', adYeni: 'Swing', bekliyor: 'The game waits for the first tap', gecisAtla: 'Transition skipped' }
  };
  function tx(k, o) { var s = (M[DIL][k] != null ? M[DIL][k] : k); if (o) for (var a in o) s = s.replace('{' + a + '}', o[a]); return s; }
  function ik(ad, boy, o) { return IK.svg(ad, boy, o); }
  function el(html) { var d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstChild; }
  function sinir(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function e3(x) { x = sinir(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; } // giriş-çıkış
  function eo(x) { x = sinir(x); return 1 - Math.pow(1 - x, 3); }                                      // çıkış
  function ei(x) { x = sinir(x); return x * x; }                                                        // giriş (yerçekimi)

  // ---------- gerçek oyun karesi (390×844, DPR 2'den) ----------
  var OYUN = { W: 390, H: 844, cira: { x: 195, y: 696.67, r: 11.92 }, cengel: { x: 195, y: 670.67 }, zemin: 770, ipK: 2.17 };
  var resim = new Image(), resimHazir = false, bulanik = null;
  resim.src = 'img/oyun-b34.jpg';
  var resimP = new Promise(function (coz) { resim.onload = function () { resimHazir = true; coz(); }; resim.onerror = function () { coz(); }; });
  function bulanikYap() {
    if (bulanik || !resimHazir) return bulanik;
    bulanik = document.createElement('canvas'); bulanik.width = resim.naturalWidth; bulanik.height = resim.naturalHeight;
    var c = bulanik.getContext('2d'); c.filter = 'blur(8px)'; c.drawImage(resim, 0, 0); c.filter = 'none';
    return bulanik;
  }
  // ışık hüzmesi: bir kez çizilip bulanıklaştırılır (her karede filtre yok)
  var KONI = null;
  function koni() {
    if (KONI) return KONI;
    var a = document.createElement('canvas'); a.width = 200; a.height = 400; var c = a.getContext('2d');
    var g = c.createLinearGradient(0, 0, 0, 400); g.addColorStop(0, 'rgba(255,214,150,.16)'); g.addColorStop(1, 'rgba(255,190,120,.07)');
    c.fillStyle = g; c.beginPath(); c.moveTo(80, 0); c.lineTo(120, 0); c.lineTo(170, 380); c.lineTo(30, 380); c.closePath(); c.fill();
    KONI = document.createElement('canvas'); KONI.width = 200; KONI.height = 400; var k = KONI.getContext('2d'); k.filter = 'blur(10px)'; k.drawImage(a, 0, 0); k.filter = 'none';
    return KONI;
  }
  // kuyunun yukarısı (A adayı): karenin tuğla bandı (halkasız 380–500 arası) yukarı doğru tekrarlanır
  var BANT = { y: 372, h: 128 };

  function guvenli(w, h) { return h >= 900 ? { st: 59, sb: 34 } : h >= 800 ? { st: 47, sb: 34 } : h >= 660 ? { st: 20, sb: 0 } : { st: 24, sb: 0 }; }
  function durumCubugu() { return '<div class="durum" aria-hidden="true"><span>9:41</span><i></i></div><div class="ev-cizgi" aria-hidden="true"></div>'; }

  // ---------- yerleşim (4/8 ızgara) ----------
  function yer(w, h, o) {
    var g = guvenli(w, h), st = g.st, sb = g.sb, kisa = h < 700, s = w / 390;
    var tabH = o.sekme === 'hep' ? 60 : 56, tabTop = h - sb - tabH;
    var oH = kisa ? 56 : 64, oTop = tabTop - (kisa ? 12 : 16) - oH;
    var pH = kisa ? 48 : 56, pTop = o.pass ? oTop - (kisa ? 8 : 12) - pH : oTop;
    var uTop = st + 8, tTop = uTop + 44 + (kisa ? 8 : 16), tH = kisa ? 44 : 76;
    var sTop = tTop + tH + (kisa ? 8 : 16), sBot = pTop - (kisa ? 8 : 16);
    var frac = o.boy === '28' ? 0.28 : 0.22;
    var r = (frac * h - 14) / 4, rMax = (sBot - sTop - 24 - 14) / 4;
    r = Math.max(24, Math.min(r, rMax));
    var blok = 14 + 4 * r, bTop = sTop + (sBot - sTop - blok) * 0.46;
    var ay = bTop + 7, cy = ay + 7 + 2.7 * r, alt = cy + 1.3 * r;
    var m = kisa ? 48 : 56, eH = m + 4 + 16, orta = cy - 0.2 * r;
    var y1 = Math.max(sTop - 8, orta - eH - 6), y2 = Math.min(sBot - eH, y1 + eH + 12);
    var zemin = Math.min(pTop - 20, alt + Math.max(24, (pTop - alt) * 0.45));
    return { st: st, sb: sb, kisa: kisa, s: s, tabH: tabH, tabTop: tabTop, oH: oH, oTop: oTop, pH: pH, pTop: pTop, uTop: uTop, tTop: tTop, sTop: sTop, sBot: sBot,
      r: r, blok: blok, frac: blok / h, ay: ay, cy: cy, alt: alt, m: m, y1: y1, y2: y2, zemin: zemin, cx: w / 2 };
  }

  // ---------- kilit (ikon.js'teki kilidin E kalınlığında sade hâli) ----------
  var KILIT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.6 10.5V8a4.4 4.4 0 0 1 8.8 0v2.5" fill="none" stroke="#0b0714" stroke-width="3"/><rect x="4.6" y="10.2" width="14.8" height="11" rx="2.6" fill="#0b0714"/></svg>';

  function sekmeler(tur, kilitli, nokta) {
    var ad = ['market', 'koleksiyon', 'oyna', 'yarisma', 'profil'];
    return '<nav class="sekme ' + tur + '" aria-label="Sekmeler">' + ad.map(function (a) {
      var cur = a === 'oyna', kl = kilitli && kilitli[a];
      var icon = cur ? ik(a, 24) : ik(a, 24, { tur: 'd' });
      var etiket = a === 'oyna' ? tx('oyna') : tx(a);
      return '<button type="button" class="' + (kl ? 'kilitli' : '') + '" data-toast="' + (kl ? 'kilit:' + kl : 'girdi:' + a) + '"' + (cur ? ' aria-current="page"' : '') + ' aria-label="' + etiket + (kl ? ', ' + tx('kilit', { n: kl }) : '') + '">' + icon + '<span>' + etiket + '</span>' +
        (kl ? '<i class="kilit" aria-hidden="true">' + KILIT + kl + '</i>' : '') + (nokta && nokta[a] ? '<i class="nokta-s" aria-hidden="true"></i>' : '') + '</button>';
    }).join('') + '</nav>';
  }

  // ---------- ana ekran (+ geçiş) ----------
  var L = { karakter: 'cira', atki: '#2fb3a6', atkiSekil: 'pelerin', bas: 'bere' };
  var LB = { karakter: 'buz', atki: '#8fd6ff', atkiSekil: 'atki' };
  var TELLER = [];
  function tel(w, h, o) {
    o = Object.assign({ boy: '22', sekme: 'hep', durum: '', zemin: 'b', aday: 'b', pass: true, kart: false }, o || {});
    if (o.durum === 'passyok') o.pass = false;
    var Y = yer(w, h, o), yeni = o.durum === 'yeni', rozet = o.durum === 'rozet';
    var kl = yeni ? { gorev: 5, gunluk: 10, haftalik: 10, yarisma: 10 } : {};
    var yan = function (yon, x, y, ad, etiket, ek) {
      var k = kl[ad];
      return '<button type="button" class="yan ' + yon + (k ? ' kilitli' : '') + '" data-k="yan-' + yon + '" style="left:' + x + 'px;top:' + y + 'px" data-toast="' + (k ? 'kilit:' + k : 'girdi:' + ad) + '" aria-label="' + etiket + (k ? ', ' + tx('kilit', { n: k }) : '') + '">' +
        '<span class="mdl panel">' + ik(ad === 'dolap' ? 'koleksiyon' : ad, Y.kisa ? 40 : 48) + (k ? '<i class="kilit" aria-hidden="true">' + KILIT + k + '</i>' : (ek || '')) + '</span><span>' + etiket + '</span></button>';
    };
    var xs = 16, xd = w - 16 - 64;
    var baslik = yeni ? '<small>' + tx('kasYeni') + ' · ' + tx('bolum') + ' 4</small><b>' + tx('adYeni') + '</b>' : '<small>' + tx('kas') + ' · ' + tx('bolum') + ' 34</small><b>' + tx('ad') + '</b>';
    var md = yeni ? 1 : 2;
    var passHtml = !o.pass ? '' :
      '<button type="button" class="pass panel" data-k="alt" data-toast="girdi:pass" style="top:' + Y.pTop + 'px;height:' + Y.pH + 'px" aria-label="' + tx('kis') + ' 12/30' + (rozet ? ', ' + tx('odulHazir') : '') + '">' +
      ik('pass', Y.kisa ? 32 : 40) +
      '<span class="bilgi"><span class="satir"><span>' + tx('kis') + '</span><span class="tnum">12/30</span></span><span class="cubuk"><i></i></span></span>' +
      '<canvas class="cv-odul" width="40" height="40" aria-hidden="true"></canvas>' + (rozet ? '<i class="hazir" aria-hidden="true">' + tx('odulHazir') + '</i>' : '') + '</button>';
    var html = '<div class="tel e3' + (Y.kisa ? ' kisa' : '') + '" style="--w:' + w + 'px;--h:' + h + 'px;--st:' + Y.st + 'px;--sb:' + Y.sb + 'px" lang="' + DIL + '">' +
      '<canvas class="cv"></canvas>' + durumCubugu() +
      '<div class="ui">' +
      '<div class="ust" data-k="ust"><span class="para"><button type="button" class="panel" data-toast="girdi:market" aria-label="' + tx('ates') + ' ' + tx('ates1') + '">' + ik('ates', 24) + '<span class="tnum">' + tx('ates1') + '</span></button>' +
      '<button type="button" class="panel" data-toast="girdi:market" aria-label="' + tx('altin') + ' ' + tx('altin1') + '">' + ik('altin', 24) + '<span class="tnum">' + tx('altin1') + '</span></button></span>' +
      '<button type="button" class="ayar panel" data-toast="girdi:ayarlar" aria-label="' + tx('ayarlar') + '">' + ik('ayarlar', 24) + '</button></div>' +
      '<div class="baslik" data-k="baslik" style="top:' + Y.tTop + 'px">' + baslik + '<span class="md" role="img" aria-label="' + tx('madalya', { n: md }) + '"><i class="var"></i><i' + (md > 1 ? ' class="var"' : '') + '></i><i></i></span></div>' +
      '<button type="button" class="cira-hit" data-cira="1" style="left:' + (Y.cx - Y.r * 1.3) + 'px;top:' + (Y.cy - Y.r * 2) + 'px;width:' + Math.max(88, Y.r * 2.6) + 'px;height:' + Y.r * 3.4 + 'px" aria-label="' + tx('cira') + ': ' + tx('kolAcilir') + '"></button>' +
      yan('sol', xs, Y.y1, 'gunluk', tx('gunluk'), rozet ? '<i class="rozet" aria-hidden="true">1</i>' : '') +
      yan('sol', xs, Y.y2, 'gorev', tx('gorev') + ' 1/3', rozet ? '<i class="rozet" aria-hidden="true">2</i>' : '') +
      yan('sag', xd, Y.y1, 'haftalik', tx('haftalik'), rozet ? '<i class="rozet nokta" aria-hidden="true"></i>' : '') +
      yan('sag', xd, Y.y2, 'dolap', tx('dolap'), '') +
      passHtml +
      '<button type="button" class="oyna" data-k="alt" data-oyna="1" style="top:' + Y.oTop + 'px;height:' + Y.oH + 'px" aria-label="' + tx('oyna') + ', ' + tx('bolum') + ' ' + (yeni ? 4 : 34) + '">' + tx('OYNA') + '</button>' +
      '<div data-k="alt" style="left:0;right:0;bottom:0;top:auto">' + sekmeler(o.sekme, yeni ? { yarisma: 10 } : null, rozet ? { market: 1 } : null) + '</div>' +
      '</div>' +
      '<img class="hud" src="img/hud-b34.webp" alt="" style="top:' + Y.st + 'px">' +
      '<div class="tanitim panel" role="dialog" aria-label="' + tx('kartBaslik') + '" style="bottom:' + (Y.sb + 24) + 'px"><span class="ti">' + ik('ayarlar', 48) + '</span><div><small>' + tx('yeni') + '</small><b>' + tx('kartBaslik') + '</b><p>' + tx('kartMetin') + '</p></div><button type="button" data-kapat="1">' + tx('tamam') + '</button></div>' +
      '<div class="toast" role="status"></div></div>';
    var t = el(html);
    // tanıtım kartının ikonu: makara (oyundaki karttaki gibi) yerine E kuralında küçük makara
    t.querySelector('.ti').innerHTML = ik('ayarlar', 48);
    var cv = t.querySelector('canvas.cv'), cvO = t.querySelector('.cv-odul');
    var ui = {}; t.querySelectorAll('[data-k]').forEach(function (e) { var k = e.getAttribute('data-k'); (ui[k] = ui[k] || []).push(e); });
    var hud = t.querySelector('img.hud'), kart = t.querySelector('.tanitim'), toastEl = t.querySelector('.toast');
    var gor = { x: 0, y: -0.2 }, darbe = -10, toastT = 0;
    var D0 = o.zemin === 'a' ? 110 : (Y.zemin - OYUN.zemin * Y.s); // ana ekranda dünyanın kayması (A: kuyunun yukarısı, B: dip, sahne zemini)
    var tam = w === OYUN.W && h === OYUN.H; // geçiş yalnız gerçek karenin boyunda birebir

    var durum = { faz: 'ana', p: 0, t0: 0, yon: 1 };
    if (Q.get('p') != null) { durum.p = +Q.get('p'); durum.faz = durum.p >= 1 ? 'oyun' : durum.p > 0 ? 'kare' : 'ana'; }
    function toast(m) { toastEl.textContent = m; toastEl.classList.add('acik'); clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('acik'); }, 1400); }
    t._toast = toast;
    t.addEventListener('pointermove', function (e) { var b = t.getBoundingClientRect(); gor.x = sinir((e.clientX - b.left) / w) * 2 - 1; gor.y = Math.max(-1, Math.min(1, (e.clientY - b.top - Y.cy) / (h / 3))); });
    t.addEventListener('pointerleave', function () { gor.x = 0; gor.y = -0.2; });

    function oynaBas() {
      if (durum.faz !== 'ana') return;
      var b = t.querySelector('.oyna'); b.classList.add('bas'); setTimeout(function () { b.classList.remove('bas'); }, 120);
      if (AZ) { durum.p = 1; durum.faz = 'oyun'; kartAc(); return; } // hareket azaltma: anlık geçiş
      durum.faz = 'gecis'; durum.t0 = performance.now(); durum.yon = 1;
    }
    function bitir() { durum.p = 1; durum.faz = 'oyun'; kartAc(); }
    function kartAc() { if (o.kart) setTimeout(function () { kart.classList.add('acik'); }, AZ ? 0 : 60); else toast(tx('bekliyor')); }
    t._oyna = oynaBas;
    t._geri = function () { kart.classList.remove('acik'); if (durum.faz !== 'oyun') return; if (AZ) { durum.p = 0; durum.faz = 'ana'; return; } durum.faz = 'geri'; durum.t0 = performance.now(); };
    t._sifirla = function () { kart.classList.remove('acik'); durum.faz = 'ana'; durum.p = 0; };
    t._kartAyar = function (v) { o.kart = v; };
    t.addEventListener('click', function (e) {
      var k = e.target.closest('[data-kapat]'); if (k) { kart.classList.remove('acik'); return; }
      if (durum.faz === 'gecis') { bitir(); toast(tx('gecisAtla')); return; } // ikinci dokunuş geçişi atlar
      if (durum.faz !== 'ana') return;
      if (e.target.closest('[data-oyna]')) { oynaBas(); return; }
      if (e.target.closest('[data-cira]')) { darbe = performance.now() / 1000; toast(tx('kolAcilir')); return; }
      var d = e.target.closest('[data-toast]'); if (!d) return;
      var v = d.getAttribute('data-toast').split(':');
      if (v[0] === 'kilit') toast(tx('kilit', { n: v[1] })); else toast(tx('girdi', { ad: v[1] === 'pass' ? tx('kis') : tx(v[1]) }));
    });

    // ---- kare: p (0 ana ekran → 1 oyun) için her şeyin yeri ----
    function seg(p, a, b) { return sinir((p * 900 - a) / (b - a)); }
    function uiKoy(p, aday, Dt) {
      var u = ui;
      var ustY = -(64 + Y.st) * ei(seg(p, 0, 280)), ustO = 1 - seg(p, 0, 200);
      (u.ust || []).forEach(function (e) { e.style.transform = 'translateY(' + ustY.toFixed(1) + 'px)'; e.style.opacity = ustO; });
      (u.baslik || []).forEach(function (e) { e.style.transform = 'translateY(' + (-12 * seg(p, 0, 180)).toFixed(1) + 'px)'; e.style.opacity = 1 - seg(p, 0, 180); });
      var yx = 96 * ei(seg(p, 30, 300)), yo = 1 - seg(p, 150, 300);
      (u['yan-sol'] || []).forEach(function (e) { e.style.transform = 'translateX(' + (-yx).toFixed(1) + 'px)'; e.style.opacity = yo; });
      (u['yan-sag'] || []).forEach(function (e) { e.style.transform = 'translateX(' + yx.toFixed(1) + 'px)'; e.style.opacity = yo; });
      var altY = aday === 'b' ? (Dt - D0) : h * 0.35 * ei(seg(p, 0, 320)), altO = aday === 'b' ? 1 - seg(p, 260, 520) : 1 - seg(p, 150, 320);
      (u.alt || []).forEach(function (e) { e.style.transform = 'translateY(' + altY.toFixed(1) + 'px)'; e.style.opacity = altO; });
      var hk = eo(seg(p, 620, 900));
      hud.style.transform = 'translateY(' + (-24 * (1 - hk)).toFixed(1) + 'px)'; hud.style.opacity = hk;
      var etkin = p < 0.02; t.querySelectorAll('.ui button').forEach(function (b) { b.tabIndex = etkin ? 0 : -1; });
      t.querySelector('.ui').style.pointerEvents = etkin ? '' : 'none';
    }

    // dünya: gerçek kare (keskin + bulanık), A'da üstte tuğla bandı, B'de altta zemin; karartma
    function dunya(c, Dt, bul) {
      var s = Y.s, iw = OYUN.W * s, ih = OYUN.H * s;
      if (!resimHazir) { c.fillStyle = '#1c1712'; c.fillRect(0, 0, w, h); return; }
      // üst: bant tekrarı (kare kuyunun yalnız bir kesiti; gerçek uygulamada oyun bölümü kendisi çizer)
      if (Dt > 0) {
        var by = Dt;
        while (by > 0) { var bh = BANT.h * s; by -= bh; c.drawImage(resim, 0, BANT.y * 2, 780, BANT.h * 2, 0, by, iw, bh); }
      }
      c.drawImage(resim, 0, Dt, iw, ih);
      if (bul > 0.01) { var b = bulanikYap(); if (b) { c.globalAlpha = bul; if (Dt > 0) { var by2 = Dt; while (by2 > 0) { by2 -= BANT.h * s; c.drawImage(b, 0, BANT.y * 2, 780, BANT.h * 2, 0, by2, iw, BANT.h * s); } } c.drawImage(b, 0, Dt, iw, ih); c.globalAlpha = 1; } }
      // alt: kuyunun dibi (B'nin sahne zemini); karenin altından devam eden toprak
      var zy = Dt + ih;
      if (zy < h) { var gz = c.createLinearGradient(0, zy, 0, h); gz.addColorStop(0, '#1b140e'); gz.addColorStop(1, '#0d0907'); c.fillStyle = gz; c.fillRect(0, zy - 1, w, h - zy + 1); }
      // karartma (ana ekranda okunurluk için), üstte ve altta biraz daha koyu
      if (bul > 0.01) {
        c.fillStyle = 'rgba(14,9,14,' + (0.26 * bul).toFixed(3) + ')'; c.fillRect(0, 0, w, h);
        var g1 = c.createLinearGradient(0, 0, 0, Y.sTop); g1.addColorStop(0, 'rgba(10,6,18,' + (0.55 * bul).toFixed(3) + ')'); g1.addColorStop(1, 'rgba(10,6,18,0)'); c.fillStyle = g1; c.fillRect(0, 0, w, Y.sTop);
      }
    }
    // ışık: tek yön, yukarıdan. Ana ekranda Çıra'ya düşen koni; A'da kıvılcımı izleyen huzme (F'den)
    function isik(c, x, y, a, gen) {
      if (a <= 0.01) return;
      var k = koni(); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = a;
      c.drawImage(k, x - gen * 1.7, -20, gen * 3.4, y + 70);
      var r = c.createRadialGradient(x, y, 4, x, y, gen * 2.2); r.addColorStop(0, 'rgba(255,190,120,.20)'); r.addColorStop(1, 'rgba(255,190,120,0)');
      c.fillStyle = r; c.fillRect(x - gen * 2.2, y - gen * 2.2, gen * 4.4, gen * 4.4);
      c.restore();
    }
    // halka: oyundaki başlangıç çengeli gibi (koyu levha + turuncu halka)
    function halka(c, x, y, rr, a) {
      if (a <= 0.01) return;
      c.save(); c.globalAlpha = a;
      c.fillStyle = '#120c0a'; c.fillRect(x - rr * 0.55, y - rr * 2.4, rr * 1.1, rr * 1.3);
      c.lineWidth = rr * 0.42; c.strokeStyle = '#7a4b22'; c.beginPath(); c.arc(x, y + 1, rr * 0.9, 0, 6.29); c.stroke();
      c.lineWidth = rr * 0.28; c.strokeStyle = '#d08a45'; c.beginPath(); c.arc(x, y, rr * 0.9, 0, 6.29); c.stroke();
      c.restore();
    }
    function kivilcim(c, x, y, a, iz) {
      if (a <= 0.01) return;
      c.save(); c.globalCompositeOperation = 'lighter';
      for (var i = iz.length - 1; i >= 0; i--) { var q = iz[i], k = 1 - i / iz.length; c.fillStyle = 'rgba(255,150,60,' + (0.35 * k * a).toFixed(3) + ')'; c.beginPath(); c.arc(q.x, q.y, 2 + 3 * k, 0, 6.29); c.fill(); }
      var g = c.createRadialGradient(x, y, 1, x, y, 26); g.addColorStop(0, 'rgba(255,236,170,' + a.toFixed(3) + ')'); g.addColorStop(0.25, 'rgba(255,160,70,' + (0.7 * a).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,120,40,0)');
      c.fillStyle = g; c.fillRect(x - 26, y - 26, 52, 52);
      c.restore();
    }

    t._sahne = function (tt) {
      var now = performance.now();
      if (durum.faz === 'gecis') { durum.p = sinir((now - durum.t0) / (900 * YAVAS)); if (durum.p >= 1) bitir(); }
      else if (durum.faz === 'geri') { durum.p = 1 - sinir((now - durum.t0) / (700 * YAVAS)); if (durum.p <= 0) { durum.p = 0; durum.faz = 'ana'; } }
      var p = durum.p, aday = o.aday;
      var c = S3.boyutla(cv, w, h);
      var Dt = tam || p === 0 ? D0 * (aday === 'b' ? 1 - e3(seg(p, 0, 820)) : 1 - e3(seg(p, 150, 850))) : D0;
      var bul = 1 - e3(seg(p, aday === 'b' ? 100 : 150, 800));
      dunya(c, Dt, bul);
      var canli = !SON && !AZ;
      var sal = canli ? 0.035 * Math.sin(tt * 1.1) + (tt - darbe < 1.6 ? 0.14 * Math.exp(-(tt - darbe) * 2.6) * Math.sin((tt - darbe) * 11) : 0) : 0;
      var nef = canli ? 1.4 * Math.sin(tt * 1.9) : 0;
      var kirp = canli && S3.kirpar(tt, 0.7);
      var bak = { x: gor.x * 0.8, y: gor.y * 0.8 };
      var cx = Y.cx, ay0 = Y.ay, cy0 = Y.cy, r0 = Y.r, L0 = cy0 - ay0;
      var hX = OYUN.cengel.x * Y.s, hY = OYUN.cengel.y * Y.s + Dt, cY1 = OYUN.cira.y * Y.s + Dt, r1 = OYUN.cira.r * Y.s, L1 = cY1 - hY;
      if (p <= 0 || !tam) {
        isik(c, cx, cy0, 1, r0 * 1.6);
        halka(c, cx, ay0, 9, 1);
        var bx = cx + Math.sin(sal) * (L0 + 7), byy = ay0 + 7 + Math.cos(sal) * (L0 - 7) + nef;
        S3.cira(c, { ax: cx, ay: ay0 + 7, x: bx, y: byy, r: r0, t: tt, L: L, bak: bak, kirp: kirp, ip: '#e9dcc0', ipK: Math.max(2, r0 * 0.06) });
      } else if (aday === 'b') {
        // B: Çıra kendi ipinde kalır; ipin ucu ana ekranın halkasından oyunun ilk çengeline geçer; boyu yol boyunca oyun boyuna iner
        var k = e3(seg(p, 60, 800)), kr = e3(seg(p, 80, 760));
        var ax = lerp(cx, hX, k), ayy = lerp(ay0, hY, k), rr = lerp(r0, r1, kr), LL = lerp(L0, L1, kr);
        isik(c, cx, lerp(cy0, cY1, k), bul, rr * 1.6);
        halka(c, ax, ayy, lerp(9, 10.8 * Y.s, k), 1 - seg(p, 720, 860));
        var sb2 = sal * (1 - k);
        S3.cira(c, { ax: ax, ay: ayy + lerp(7, 0, k), x: ax + Math.sin(sb2) * LL, y: ayy + Math.cos(sb2) * LL + nef * (1 - k), r: rr, t: tt, L: L, bak: { x: bak.x * (1 - k), y: lerp(bak.y, -1, k) }, ip: '#e9dcc0', ipK: lerp(Math.max(2, r0 * 0.06), OYUN.ipK, k) });
      } else {
        // A: Çıra halkayı bırakır, kor kıvılcımı olarak ışık huzmesinde düşer, ilk çengelde yeniden yanar (oyundaki fener dönüşü gibi)
        var kalk = -6 * eo(seg(p, 0, 120)) * (1 - seg(p, 120, 200));
        var dus = ei(seg(p, 120, 700)), yA = lerp(cy0 + kalk, cY1, dus);
        var halkaY = ay0 + (Dt - D0);
        halka(c, cx, halkaY, 9, 1 - seg(p, 120, 320));
        if (p * 900 < 200) { var ipU = seg(p, 120, 200); c.save(); c.strokeStyle = '#e9dcc0'; c.globalAlpha = 1 - ipU; c.lineWidth = Math.max(2, r0 * 0.06); c.beginPath(); c.moveTo(cx, halkaY + 7); c.lineTo(cx, lerp(yA - r0 * 0.2, halkaY + 12, ipU)); c.stroke(); c.restore(); }
        isik(c, cx, yA, Math.max(bul, 0.9 * (1 - seg(p, 650, 900))), lerp(r0 * 1.6, 26, seg(p, 120, 600)));
        var ca = 1 - seg(p, 160, 300);
        if (ca > 0.01) { c.save(); c.globalAlpha = ca; S3.cira(c, { ip: false, x: cx, y: yA, r: r0, t: tt, L: L, bak: { x: 0, y: 1 } }); c.restore(); }
        var ka = seg(p, 160, 280) * (1 - seg(p, 760, 860));
        var iz = []; for (var i = 1; i <= 8; i++) { var pp = Math.max(0, p - i * 0.018); iz.push({ x: cx, y: lerp(cy0 + kalk, cY1, ei(seg(pp, 120, 700))) }); }
        kivilcim(c, cx, yA, ka, iz);
        var tut = seg(p, 700, 760);
        if (tut > 0) { // ip ilk çengelden aşağı uzanır, Çıra yeniden yanar
          c.save(); c.strokeStyle = '#e9dcc0'; c.lineWidth = OYUN.ipK; c.lineCap = 'round'; c.beginPath(); c.moveTo(hX, hY); c.lineTo(hX, hY + (cY1 - hY - r1 * 0.2) * tut); c.stroke(); c.restore();
          var ya = seg(p, 700, 820);
          if (ya > 0) { c.save(); c.globalAlpha = ya; S3.cira(c, { ip: false, x: hX, y: cY1, r: r1, t: tt, L: L, bak: { x: 0, y: -1 } }); c.restore(); }
          var pa = seg(p, 700, 880); if (pa < 1) { c.save(); c.globalCompositeOperation = 'lighter'; var gg = c.createRadialGradient(hX, cY1, 2, hX, cY1, 44); gg.addColorStop(0, 'rgba(255,200,120,' + (0.55 * (1 - pa)).toFixed(3) + ')'); gg.addColorStop(1, 'rgba(255,200,120,0)'); c.fillStyle = gg; c.fillRect(hX - 44, cY1 - 44, 88, 88); c.restore(); }
        }
      }
      if (tam || p === 0) uiKoy(p, aday, Dt);
      if (cvO) { var co = S3.boyutla(cvO, 40, 40); S3.cira(co, { ip: false, x: 20, y: 23, r: 10, t: tt, L: LB }); }
    };
    TELLER.push(t);
    return t;
  }

  // sekme çubuğu tek başına (iki aday)
  function sekmeOrnek(w, tur) {
    var sb = 34, hh = (tur === 'hep' ? 60 : 56) + sb;
    return el('<div class="tel e3" style="--w:' + w + 'px;--h:' + hh + 'px;--st:0px;--sb:' + sb + 'px;background:#1c1712"><div class="ui"><div style="left:0;right:0;bottom:0">' + sekmeler(tur, null, null) + '</div></div><div class="ev-cizgi"></div></div>');
  }

  // ---------- ikon panosu ----------
  function ikonPano(zemin) {
    var A = IK.ADLAR, E = IK.ETIKET[DIL];
    var h = '<div class="ikonpano' + (zemin === 'acik' ? ' acik-zemin' : '') + '"><div class="ikon-tablo"><div class="bas"></div>' + A.map(function (a) { return '<div class="ad">' + E[a] + '</div>'; }).join('');
    [[48, 'e', '48 · tam'], [32, 'e', '32 · küçük halka'], [24, 'e', '24 · halkasız'], [24, 'd', '24 · çizgi (edilgen)']].forEach(function (s) {
      h += '<div class="bas">' + s[2] + '</div>' + A.map(function (a) { return '<div class="' + (s[0] === 48 ? 'izgara' : '') + '">' + ik(a, s[0], { tur: s[1] }) + '</div>'; }).join('');
    });
    return el(h + '</div></div>');
  }
  // ---------- düğme ----------
  function dugmePano() {
    var sark = '<canvas class="sarkac" width="36" height="60"></canvas>';
    var h = '<div class="dugmepano">' +
      '<div class="db"><span>Normal</span><button type="button" class="dg">' + tx('OYNA') + '</button></div>' +
      '<div class="db"><span>' + (DIL === 'en' ? 'Pressed' : 'Basılı') + '</span><button type="button" class="dg bas" tabindex="-1">' + tx('OYNA') + '</button></div>' +
      '<div class="db"><span>' + (DIL === 'en' ? 'Disabled' : 'Devre dışı') + '</span><button type="button" class="dg kapali ikili" aria-disabled="true">' + tx('OYNA') + '<small>' + tx('kilit', { n: 10 }) + '</small></button></div>' +
      '<div class="db"><span>' + (DIL === 'en' ? 'Loading' : 'Yükleniyor') + '</span><button type="button" class="dg yuk" aria-busy="true">' + sark + '<span>' + (DIL === 'en' ? 'Loading' : 'Yükleniyor') + '</span><span class="ip-yuk"><i></i></span></button></div></div>';
    var d = el(h);
    // yükleniyor: Çıra ipte sallanır (gerçek çizim, küçük); hareket azaltmada durur
    var cvs = d.querySelector('canvas.sarkac');
    S3.ekle({ el: cvs, ciz: function (tt) { var c = S3.boyutla(cvs, 18, 30), a = (SON || AZ) ? 0.2 : 0.35 * Math.sin(tt * 3.2); S3.cira(c, { ax: 9, ay: 0, x: 9 + Math.sin(a) * 18, y: Math.cos(a) * 18, r: 7, t: tt, L: L, ip: '#0b0714', ipK: 1.5 }); } });
    cvs.style.animation = 'none';
    return d;
  }
  // ---------- yazı ----------
  function yaziPano() {
    function kart(cls, ad, not) {
      return '<div class="yazi-kart ' + cls + '"><small>' + ad + ' · ' + not + '</small>' +
        '<p class="satir y32 f">Makara Rayı · Bölüm 34</p>' +
        '<p class="satir y24 f">Günlük Kuyu · Kış Işığı 12/30</p>' +
        '<p class="satir y20 f6">İĞŞÇÖÜ ığşçöü · Pulley Rail · Winter Light</p>' +
        '<p class="satir y20 f">1 240 · 35 · 4. · 0123456789</p>' +
        '<p class="satir y15 f6">Ateşböceklerinle görünüş al. Her gün üç görev.</p>' +
        '<div class="mini-oyna f">OYNA · PLAY</div></div>';
    }
    return el('<div class="yazipano">' + kart('baloo', 'Baloo 2', '800 / 600, değişken ağırlık') + kart('lilita', 'Lilita One', 'tek ağırlık (400)') + '</div>');
  }

  // ---------- pano ----------
  function cer(t, alt, kare) { var d = el('<div class="cer"><div class="cerceve' + (kare ? ' kare' : '') + '"></div><small>' + alt + '</small></div>'); d.firstChild.appendChild(t); return d; }
  function bolum(id, baslik, ozet, kural) { return el('<section class="bolum" id="' + id + '"><h2>' + baslik + '</h2><p class="ozet">' + ozet + '</p>' + (kural ? '<p class="kural">' + kural + '</p>' : '') + '<div class="sira"></div></section>'); }

  function kur() {
    var P = document.getElementById('pano');
    if (PARCA) {
      document.body.classList.add('yalniz');
      var w = +(Q.get('w') || 390), hh = +(Q.get('h') || 844);
      var o = { boy: Q.get('boy') || '22', sekme: Q.get('sekme') || 'hep', durum: Q.get('durum') || '', zemin: Q.get('zemin') || 'b', aday: Q.get('aday') || 'b', kart: Q.get('kart') === '1' };
      if (PARCA === 'tel' || PARCA === 'gecis') { var t = tel(w, hh, o); var c = cer(t, ''); c.lastChild.remove(); P.appendChild(c); if (Q.get('kart') === '1' && +Q.get('p') >= 1) t.querySelector('.tanitim').classList.add('acik'); }
      else if (PARCA === 'sekme') { var s = el('<div class="sekme-ornek"></div>'); s.appendChild(cer(sekmeOrnek(390, 'secili'), '<b>' + (DIL === 'en' ? 'A · only the selected tab labelled' : 'A · yalnız seçili etiketli') + '</b>', true)); s.appendChild(cer(sekmeOrnek(390, 'hep'), '<b>' + (DIL === 'en' ? 'B · always labelled (recommended)' : 'B · hep etiketli · önerilen') + '</b>', true)); P.appendChild(s); }
      else if (PARCA === 'ikon') { var kap = el('<div style="display:inline-flex;flex-direction:column;gap:16px"></div>'); kap.appendChild(ikonPano()); kap.appendChild(ikonPano('acik')); P.appendChild(kap); }
      else if (PARCA === 'dugme') P.appendChild(dugmePano());
      else if (PARCA === 'yazi') P.appendChild(yaziPano());
      return;
    }
    var b1 = bolum('cira-boy', 'Ana ekran · Çıra boyu', 'E düzeni + D disiplini. Çıra bloğu (halka + ip + Çıra) iki adayda: ekran yüksekliğinin %22\'si ve %28\'i (2. turda bu blok ≈ %40 idi). Arka plan sıradaki bölümün gerçek başlangıç karesi (bulanık, karartılmış); Çıra o bölümün ilk çengelinin hemen üstünde asılı.',
      'Dokun: Çıra → Koleksiyon; yan girişler, para, ayar → kısa bildirim; OYNA → geçiş (B adayı). Çıra nefes alır, göz kırpar, ipinde hafifçe salınır, parmağı izler.');
    b1.querySelector('.sira').appendChild(cer(tel(390, 844, { boy: '22' }), '<b>%22 · önerilen</b> · Çıra r ≈ 43 px (2. tur r = 80)'));
    b1.querySelector('.sira').appendChild(cer(tel(390, 844, { boy: '28' }), '<b>%28</b> · Çıra r ≈ 55 px'));
    P.appendChild(b1);
    var b2 = bolum('sekme', 'Sekme çubuğu', 'İki aday. Edilgen sekmeler D\'nin tek ip çizgisi (soluk), seçili sekme E\'nin dolu nesnesi + üstte kor çizgi. Dokunma alanı 78 × 60 (360 px’te 72 × 60). Öneri B: ikonlarımız alışılmış simgeler değil (kova, askı, kanca, damla); etiketsiz tanınmaz.', '');
    var so = el('<div class="sekme-ornek"></div>'); so.appendChild(cer(sekmeOrnek(390, 'secili'), '<b>A · yalnız seçili etiketli</b>', true)); so.appendChild(cer(sekmeOrnek(390, 'hep'), '<b>B · hep etiketli · önerilen</b> (60 px)', true));
    b2.querySelector('.sira').appendChild(so); P.appendChild(b2);
    var b3 = bolum('boyutlar', 'Dört ekran boyu', 'Önerilen aday (%22, hep etiketli sekme çubuğu). Kısa ekranda (yükseklik < 700) sığma kuralı: başlık tek satır, madalya noktaları gizli, madalyon 48, pass şeridi 48, OYNA 56; Çıra bloğu yine %22 ama sahne alanını aşamaz.', '');
    [[360, 640], [375, 667], [390, 844], [430, 932]].forEach(function (s) { b3.querySelector('.sira').appendChild(cer(tel(s[0], s[1], {}), s[0] + ' × ' + s[1])); });
    P.appendChild(b3);
    var b4 = bolum('durumlar', 'Durumlar', 'Yeni oyuncu (4. bölümde: Market açık, Görev 5., Günlük/Haftalık ve Yarışma 10. bölümde açılır), bildirim rozetli, pass yokken.', 'Kilitli giriş gizlenmez: gri, soluk, köşesinde kilit ve açılacağı bölüm numarası; dokununca ne zaman açılacağı yazar (oyundaki kademeli açılış kuralı).');
    [['yeni', 'Yeni oyuncu · kademeli açılış'], ['rozet', 'Bildirim rozetli'], ['passyok', 'Pass yokken']].forEach(function (d) { b4.querySelector('.sira').appendChild(cer(tel(390, 844, { durum: d[0] }), d[1])); });
    P.appendChild(b4);
    var b5 = bolum('gecis', 'OYNA geçişi · iki aday', 'OYNA\'ya bas: kesme ve karartma yok. Arayüz kayarak çekilir, Çıra oyunun başlangıç konumuna taşınır, bulanık arka plan netleşir ve oyunun gerçek karesi olur, HUD yukarıdan kayar. Süre 0,9 sn; ikinci dokunuş atlar; hareket azaltmada anlık. Geçiş bitince oyun ilk dokunuşu bekler.',
      'A · Aşağı iniş: kamera kuyunun yukarısından 110 px iner; Çıra halkayı bırakır, kor kıvılcımı olur, ışık huzmesinde düşer, ilk çengelde yeniden yanar (oyundaki fener dönüşü gibi). Boy farkı kıvılcımda saklanır, ölçekleme görünmez.<br>B · Kamera yukarı kayar: ana ekranın zemini kuyunun dibidir; OYNA\'da kamera yukarı kayar, zemin ve üstündeki arayüz aşağı iner; Çıra kendi ipinde kalır, ipin ucu ilk çengele geçer, boyu yol boyunca oyun boyuna iner.');
    var kt = el('<div class="kontrol"><label><input type="checkbox" id="kartAc"> Geçişten sonra tanıtım kartı</label><label><input type="checkbox" id="yavas"> Yavaş (× 4)</label><label><input type="checkbox" id="azalt"' + (AZ ? ' checked' : '') + '> Hareket azaltma</label></div>');
    b5.insertBefore(kt, b5.querySelector('.sira'));
    ['a', 'b'].forEach(function (a) {
      var t = tel(390, 844, { aday: a, zemin: a });
      var c = cer(t, '<b>' + (a === 'a' ? 'A · Aşağı iniş (kor + ışık)' : 'B · Kamera yukarı kayar · önerilen') + '</b>');
      var bt = el('<div class="kontrol"><button type="button">OYNA</button><button type="button">' + (DIL === 'en' ? 'Back to home (reverse)' : 'Ana ekrana dön (ters geçiş)') + '</button><button type="button">' + (DIL === 'en' ? 'Reset' : 'Sıfırla') + '</button></div>');
      bt.children[0].onclick = function () { t._sifirla(); t._oyna(); }; bt.children[1].onclick = function () { t._geri(); }; bt.children[2].onclick = function () { t._sifirla(); };
      c.appendChild(bt); b5.querySelector('.sira').appendChild(c);
    });
    var kr = el('<div style="margin-top:24px"><p class="ozet">Kare kare (0, 0,15, 0,3, 0,45, 0,6, 0,75, 1): <a href="gecis-a-kareler.jpg">A</a> · <a href="gecis-b-kareler.jpg">B</a> · <a href="karsilastir-gecis.jpg">karşılaştırma</a></p></div>');
    b5.appendChild(kr);
    P.appendChild(b5);
    document.getElementById('kartAc').onchange = function (e) { TELLER.forEach(function (t) { t._kartAyar(e.target.checked); }); };
    document.getElementById('yavas').onchange = function (e) { YAVAS = e.target.checked ? 4 : 1; };
    document.getElementById('azalt').onchange = function (e) { AZ = e.target.checked; };
    var b6 = bolum('ikon', 'İkonlar · 48 / 32 / 24', 'Birincil kural (E): her ikon bir halkaya asılı, koyu konturlu, dolu bir nesnedir. 32 px: halka küçülür, iç ayrıntı kalır. 24 px: asma halkası ve asma ipi kalkar, nesne kutuyu doldurur, iç ayrıntı ve parlama yok, kontur kalınlaşır (halka nesnenin parçasıysa kalır: Koleksiyon, Yarışma, Görev). İkincil (D çizgisi): yalnız edilgen sekme ve HUD.', '');
    b6.querySelector('.sira').appendChild(ikonPano()); var ia = ikonPano('acik'); b6.querySelector('.sira').appendChild(ia);
    P.appendChild(b6);
    var b7 = bolum('dugme', 'Birincil düğme · 4 durum', 'Tek vurgu (kor), 2 px kontur, 4 px katı taban gölgesi; basılınca 3 px iner (büyüme yok). Devre dışı: gri, gölge kalır, altında neden yazar. Yükleniyor: Çıra ipte sallanır + ince ip çizgisi akar.', '');
    b7.querySelector('.sira').appendChild(dugmePano()); P.appendChild(b7);
    var b8 = bolum('yazi', 'Yazı tipi · Baloo 2 mi, Lilita One mı?', 'Aynı metin, aynı boylar. Karar: Baloo 2 (gerekçe sistem.md\'de).', '');
    b8.querySelector('.sira').appendChild(yaziPano()); P.appendChild(b8);
  }

  function dongu() {
    TELLER.forEach(function (t) { S3.ekle({ el: t, ciz: function (tt) { t._sahne(tt); } }); });
    S3.baslat();
  }
  // Türkçe harfler (latin-ext alt kümesi) ayrı dosyada gelir: görüntü almadan önce hepsi yüklensin
  var ORNEK = 'İĞŞÇÖÜığşçöü Aa1';
  var yaziP = document.fonts ? Promise.all(['800 20px "Baloo 2"', '600 20px "Baloo 2"', '20px "Lilita One"', '500 15px Figtree', '700 15px Figtree', '800 15px Figtree'].map(function (f) { return document.fonts.load(f, ORNEK).catch(function () {}); })).then(function () { return document.fonts.ready; }) : Promise.resolve();
  Promise.all([S3.hazir(), resimP, yaziP]).then(function () {
    kur(); IK.sigdir(document);
    var k = document.getElementById('kaynakNot'); if (k) k.textContent = 'Çıra: ' + S3.kaynak() + ' · arka plan: oyunun gerçek 34. bölüm karesi';
    dongu();
    document.body.setAttribute('data-hazir', '1');
  });
  window.Pano3 = { teller: TELLER };
})();
