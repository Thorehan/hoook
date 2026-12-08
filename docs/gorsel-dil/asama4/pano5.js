/* Hoook görsel dil Aşama 4 taslağı (Görev 21 B): oyun içi HUD, sonuç kartı, tanıtım kartı, duraklatma, sönme kartı.
   Yalnız taslak: oyun koduna bağlı değil, kayda dokunmaz. Çıra js/karakter.js + tur3/sahne3.js (oyunun korCiz'i) ile çizilir;
   E ailesi ikonları js/ikon.js'ten; HUD'un D glifleri ve madalya ikonlarının E taslağı bu dosyada (onaydan sonra js/ikon.js'e taşınır).
   ?dil=en İngilizce, ?boy=360 kısa ekran (360×640). */
(function () {
  'use strict';
  var IK = window.KuyuIkon, S3 = window.Sahne3;
  var EN = /[?&]dil=en/.test(location.search), KISA = /[?&]boy=360/.test(location.search);
  var W = KISA ? 360 : 390, H = KISA ? 640 : 844;
  if (EN) document.documentElement.lang = 'en';
  var SOZ = {
    'Makara Rayı': 'Pulley Rail', 'Ateşböceği': 'Fireflies', 'Kusursuz': 'Flawless', 'Akış': 'Flow', 'kaldı': 'left', 'hedef': 'target',
    'Gün ışığı!': 'Daylight!', 'Bölüm ödülü': 'Level reward', 'REKOR': 'RECORD', 'Bölüm 35': 'Level 35', 'Tekrar': 'Retry', 'Bölümler': 'Levels',
    '3 yıldız için Akış kaldı': 'Flow left for 3 stars', 'Bronz · Kâşif': 'Bronze · Explorer', 'İlk kez geçtin': 'First clear', '1. deneme': 'Try 1',
    'Hız halkası': 'Speed ring', 'Tutun, varmadan bırak: yukarı fırlarsın.': 'Grab it, let go before you arrive: you shoot up.', 'YENİ': 'NEW', 'Başla': 'Start',
    'Su artık seni izliyor': 'The water follows you now', 'Su en yüksek halkanın altında bekler: düşersen yakalar.': 'The water waits below your highest ring: fall and it catches you.',
    'Duraklatıldı': 'Paused', 'Devam et': 'Resume', 'Baştan başla': 'Restart', 'Ana menü': 'Main menu', 'atış': 'shots',
    'SÖNDÜN': 'YOU WENT OUT', 'Boş yana bastın': 'You tapped the empty side', 'Havadayken halkanın olduğu yana bas. Boş yana basınca kanca döner, düşersin.': 'In the air, tap the side with the ring. Tap the empty side and the hook comes back: you fall.',
    'Tekrar dene': 'Try again', 'Yeni bölge · Maden': 'New area · Mine',
    'Fenerlerin yağı bir zamanlar bu madenden çıkarılırdı.': 'Lantern oil was once dug from this mine.', 'Tepedesin!': 'You made the top!', 'Günlük Kuyu': 'Daily Well',
    'puan': 'points', 'Bir daha dene · 2 hak': 'Try again · 2 left', 'Hikâye · 71. bölüm': 'Story · level 71', '3 yıldız için 35 sn': '35 s for 3 stars',
    'Günün en iyisi': 'Best today', 'seri 3 gün': '3-day streak', 'Sen': 'You', 'süre': 'time', 'Bölüm': 'Level'
  };
  function T(s) { return EN && SOZ[s] != null ? SOZ[s] : s; }

  // ---------- ikonlar ----------
  var K = '#1a0f2e', KREM = '#f6ead2', KEMIK = '#cfc3ae', KOR = '#ff7a2f';
  function sv(ic, vb, cls) { return '<svg xmlns="http://www.w3.org/2000/svg" class="ik ' + (cls || '') + '" viewBox="' + (vb || '0 0 48 48') + '" aria-hidden="true">' + ic + '</svg>'; }
  function halka48() { return '<circle cx="24" cy="7.5" r="3.8" fill="none" stroke="' + K + '" stroke-width="4.7"/><circle cx="24" cy="7.5" r="3.8" fill="none" stroke="' + KEMIK + '" stroke-width="1.9"/>'; }
  function cift(d, renk, w) { w = w || 3.2; return '<path d="' + d + '" fill="none" stroke="' + K + '" stroke-width="' + (w + 3) + '" stroke-linecap="round" stroke-linejoin="round"/><path d="' + d + '" fill="none" stroke="' + renk + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  // E taslakları (48): madalya üçlüsü ve yıldız. Ateşböceği E ailesinden (KuyuIkon.e('ates')).
  var E5 = {
    kanca: function () { return halka48() + cift('M24 11v19a8 8 0 1 1-8-8', KEMIK, 3.6) + '<path d="M12.5 19.5l3.5 2.5-4 2z" fill="' + KEMIK + '" stroke="' + K + '" stroke-width="2.2" stroke-linejoin="round"/><path d="M26.4 14v12" stroke="#fff" stroke-opacity=".55" stroke-width="2" stroke-linecap="round"/>'; },
    akis: function () { return halka48() + cift('M24 11v6', KREM, 2.4) + cift('M26.5 29a8.5 8.5 0 1 1-17 0 8.5 8.5 0 1 1 17 0', '#ffb03f', 3.6) + cift('M38.5 29a8.5 8.5 0 1 1-17 0 8.5 8.5 0 1 1 17 0', KOR, 3.6) + '<path d="M13 25q2-3 5-3.4" stroke="#fff" stroke-opacity=".55" stroke-width="2" fill="none" stroke-linecap="round"/>'; },
    yildiz: function (dolu) {
      var d = '', i, a, rr;
      for (i = 0; i < 10; i++) { a = -Math.PI / 2 + i * Math.PI / 5; rr = i % 2 ? 7 : 15; d += (i ? 'L' : 'M') + (24 + rr * Math.cos(a)).toFixed(1) + ' ' + (26 + rr * Math.sin(a)).toFixed(1); }
      return '<path d="' + d + 'Z" fill="' + (dolu ? '#ffd23f' : 'rgba(11,7,20,.5)') + '" stroke="' + (dolu ? K : '#6d6388') + '" stroke-width="2.6" stroke-linejoin="round"/>' + (dolu ? '<path d="M18 22l3-1" stroke="#fff" stroke-opacity=".6" stroke-width="2" stroke-linecap="round"/>' : '');
    }
  };
  function e5(ad, x) { return sv(E5[ad](x), '0 0 48 48', 'ik-e'); }
  // D glifleri (24 birim, 16 px'te; tek kalınlık, dolgu yok, en çok bir nokta)
  var D5 = {
    kanca: '<path d="M13 3v11a5 5 0 1 1-10 0l2.5-2.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="13" cy="3" r="1.8" fill="currentColor"/>',
    akis: '<circle cx="9" cy="13" r="5" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="15.5" cy="11" r="5" fill="none" stroke="currentColor" stroke-width="2.4"/>',
    sure: '<path d="M7 3h10M7 21h10M8 3c0 5 8 6 8 9s-8 4-8 9M16 3c0 5-8 6-8 9s8 4 8 9" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
    metre: '<path d="M12 21V4M6 10l6-6 6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
    duraklat: '<path d="M8 5v14M16 5v14" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/>'
  };
  function d5(ad) { return ad === 'ates' ? IK.e('ates', 16, { tur: 'd' }) : sv(D5[ad], '0 0 24 24', 'ik-d'); }

  // ---------- oyun sahnesi (taslak arka plan: duvar, halkalar, su, Çıra) ----------
  function sahne(cv, o) {
    o = o || {};
    S3.ekle({ el: cv, ciz: function (t) {
      var c = S3.boyutla(cv, W, H), g = c.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#1d1830'); g.addColorStop(1, '#100c1a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.strokeStyle = 'rgba(255,255,255,.035)'; c.lineWidth = 1;
      for (var y = 0, s = 0; y < H; y += 26, s++) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); for (var x = (s % 2) * 30; x < W; x += 60) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 26); c.stroke(); } }
      var lamba = c.createRadialGradient(W * 0.5, H * 0.72, 10, W * 0.5, H * 0.72, 200); lamba.addColorStop(0, 'rgba(255,150,70,.14)'); lamba.addColorStop(1, 'rgba(255,150,70,0)'); c.fillStyle = lamba; c.fillRect(0, 0, W, H);
      var H6 = o.halkalar || [[0.24, 0.27], [0.7, 0.42], [0.3, 0.56], [0.68, 0.7, 'hiz']];
      H6.forEach(function (p) { halka(c, p[0] * W, p[1] * H, p[2]); });
      var su = H - (o.su || 70);
      c.fillStyle = '#1c6a72'; c.beginPath(); c.moveTo(0, su);
      for (var i = 0; i <= W; i += 10) c.lineTo(i, su + Math.sin(i / 22 + t * 1.4) * 3);
      c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fill(); c.strokeStyle = '#0b0714'; c.lineWidth = 2; c.stroke();
      if (o.cira !== false) {
        var cp = o.cira || [0.68, 0.7], ax = cp[0] * W, ay = cp[1] * H, r = 11;
        S3.cira(c, { ax: ax, ay: ay + 8, x: ax + Math.sin(t * 1.6) * 3, y: ay + 52, r: r, t: t, kirp: S3.kirpar(t, 0.4), ipK: 2 });
      }
    } });
  }
  function halka(c, x, y, tur) {
    c.lineWidth = 7; c.strokeStyle = '#0b0714'; c.beginPath(); c.arc(x, y, 10, 0, 7); c.stroke();
    c.lineWidth = 4; c.strokeStyle = tur === 'hiz' ? '#6fd3ff' : tur === 'ates' ? '#e8f27c' : '#e9a25a'; c.beginPath(); c.arc(x, y, 10, 0, 7); c.stroke();
  }

  // ---------- parçalar ----------
  function el(h) { var d = document.createElement('div'); d.innerHTML = h.trim(); return d.firstChild; }
  function tel(id, govde, so) {
    var t = el('<div class="tel' + (KISA ? ' k360' : '') + '" id="' + id + '"><canvas class="sahne" aria-hidden="true"></canvas>' + govde + '</div>');
    sahne(t.querySelector('canvas'), so); return t;
  }
  function aday(ad, oneri, t) { var a = el('<div class="aday"><b>' + ad + (oneri ? '<em>öneri</em>' : '') + '</b></div>'); a.appendChild(t); return a; }
  var dur = '<button class="dur" aria-label="' + T('Duraklatıldı') + '">' + d5('duraklat') + '</button>';
  function pip(n, top) { var s = '<span class="pip" aria-hidden="true">'; for (var i = 0; i < top; i++) s += '<i class="' + (i < n ? 'd' : '') + '"></i>'; return s + '</span>'; }
  var AD = '34. ' + T('Makara Rayı');

  // HUD A: madalya rozetleri + akış tek satır
  function hudA(gunluk) {
    var c = gunluk
      ? '<div class="cip">' + d5('sure') + '0:03</div><div class="cip">' + d5('metre') + '0<small>/500</small></div><div class="cip">' + d5('akis') + 'x2</div>'
      : '<div class="cip kazandi">' + IK.e('ates', 20) + '1<small>/1</small></div><div class="cip">' + d5('kanca') + '17 <small>' + T('kaldı') + '</small></div><div class="cip">' + d5('akis') + 'x2<small>/6</small>' + pip(2, 6) + '</div>';
    return '<div class="hud"><div class="sol"><div class="ad">' + (gunluk ? T('Günlük Kuyu') : AD) + '</div><div class="cipler">' + c + '</div>' +
      (gunluk ? '<div class="hedef">' + T('3 yıldız için 35 sn') + '</div>' : '') + '</div>' + dur + '</div>';
  }
  // HUD B: akış ayrı (sol kenarda dikey şerit)
  function hudB() {
    var k = ''; for (var i = 0; i < 6; i++) k += '<i class="' + (i < 2 ? 'd' : '') + '"></i>';
    return '<div class="hud"><div class="sol"><div class="ad">' + AD + '</div><div class="cipler"><div class="cip kazandi">' + IK.e('ates', 20) + '1<small>/1</small></div><div class="cip">' + d5('kanca') + '17 <small>' + T('kaldı') + '</small></div></div></div>' + dur + '</div>' +
      '<div class="akis-serit" aria-label="' + T('Akış') + ' x2/6"><b>x2</b><div class="kutu">' + k + '</div>' + d5('akis') + '</div>';
  }
  function etiket(x, y, yeni) { return '<div class="etiket" style="left:' + x + 'px;top:' + y + 'px">' + (yeni ? '<em>' + T('YENİ') + '</em>' : '') + HIZ_E.replace('class="ik', 'style="width:20px;height:20px;vertical-align:-5px;margin-right:2px" class="ik') + T('Hız halkası') + '</div>'; }
  function madalyalar(sik) {
    var m = [['ates', T('Ateşböceği'), '1/1', 1], ['kanca', T('Kusursuz'), sik ? '0/20' : '0/20 ' + T('atış'), 0], ['akis', T('Akış'), sik ? 'x4/6' : 'x4 · ' + T('hedef') + ' x6', 0]];
    return '<div class="madalyalar' + (sik ? ' sik' : '') + '">' + m.map(function (x, i) {
      var ic = x[3] ? (x[0] === 'ates' ? IK.e('ates', sik ? 28 : 48) : e5(x[0])) : (x[0] === 'ates' ? IK.e('ates', 24, { tur: 'd' }) : d5(x[0]));
      return '<div class="madalya ' + (x[3] ? 'var' : 'yok') + '"' + (sik ? ' aria-label="' + x[1] + ' ' + x[2] + '"' : '') + '>' + (x[3] && i === 0 && !sik ? '<span class="yeni">' + T('YENİ') + '</span>' : '') + ic + (sik ? '<span><b>' + x[2] + '</b></span>' : '<b>' + x[1] + '</b><small>' + x[2] + '</small>') + '</div>';
    }).join('') + '</div>';
  }
  function yildizlar(n, b) { var s = ''; for (var i = 0; i < 3; i++) s += sv(E5.yildiz(i < n), '0 0 48 48', ''); return '<span class="yildiz"' + (b ? ' style="--b:' + b + 'px"' : '') + '>' + s + '</span>'; }
  var ODUL = '<div class="odul">' + IK.e('ates', 32) + '<b>+150</b><span class="rozet-et">' + T('REKOR') + '</span></div>';
  var KAZ = '<div class="satir">' + IK.e('gorev', 24) + '<span>' + T('Bronz · Kâşif') + '</span><b>+10</b></div>';
  var PASS = '<div class="pass">' + IK.e('pass', 24) + '<b>+3 PP</b><div class="cubuk"><i style="width:4%"></i></div><span>3/150</span></div>';
  var BTN = '<button class="btn">' + T('Bölüm 35') + ' ›</button><div class="iki"><button class="btn ucuncul">' + T('Tekrar') + '</button><button class="btn ucuncul">' + T('Bölümler') + '</button></div>';

  // Sonuç A: madalyalar büyük (E 48), Çıra yalnız dünyada
  function sonucA() {
    return '<div class="karart"></div><div class="sonuc"><div class="kart g-kart"><div class="bas"><div class="yazi"><div class="ust">' + AD + ' · ' + T('İlk kez geçtin') + '</div><h3>' + T('Gün ışığı!') + yildizlar(2) + '</h3></div></div>' +
      madalyalar(false) + '<div class="ipucu">' + T('3 yıldız için Akış kaldı') + '</div>' + ODUL + KAZ + PASS + BTN + '</div></div>';
  }
  // Sonuç B: Çıra kartın halkasında asılı (r 22), madalyalar sık satır
  function sonucB() {
    return '<div class="karart"></div><div class="sonuc"><div class="kart g-kart"><div class="bas"><div class="cira-kutu"><canvas data-cira="1"></canvas></div><div class="yazi"><div class="ust">' + AD + '</div><h3>' + T('Gün ışığı!') + yildizlar(2) + '</h3></div></div>' +
      madalyalar(true) + '<div class="ipucu">' + T('3 yıldız için Akış kaldı') + '</div>' + ODUL + KAZ + PASS + BTN + '</div></div>';
  }
  // Günlük sonucu (seçilecek iskeletin uyarlaması: madalya yerine yıldız üçlüsü, ödül yerine puan)
  function sonucGunluk() {
    return '<div class="karart"></div><div class="sonuc"><div class="kart g-kart"><div class="bas"><div class="cira-kutu"><canvas data-cira="1"></canvas></div><div class="yazi"><div class="ust">' + T('Günlük Kuyu') + ' · ' + T('1. deneme') + '</div><h3>' + T('Tepedesin!') + '</h3></div></div>' +
      '<div class="odul">' + d5('sure') + '<b>9.580</b><span class="kucuk-not">' + T('puan') + '</span></div>' +
      '<div class="madalyalar">' + [1, 1, 0].map(function (v, i) { return '<div class="madalya ' + (v ? 'var' : 'yok') + '">' + sv(E5.yildiz(v), '0 0 48 48', '') + '<small>' + ['500 m', '75 sn', '35 sn'][i] + '</small></div>'; }).join('') + '</div>' +
      '<div class="puan-tablo"><div><span>1. Ece</span><b>9.720</b></div><div class="sen"><span>2. ' + T('Sen') + '</span><b>9.580</b></div><div><span>3. Mert</span><b>9.100</b></div></div>' +
      PASS + '<button class="btn">' + T('Bir daha dene · 2 hak') + '</button><div class="iki"><button class="btn ucuncul">' + T('Hikâye · 71. bölüm') + '</button><button class="btn ucuncul">' + T('Ana menü') + '</button></div></div></div>';
  }
  // Tanıtım kartları
  var HIZ_E = sv(halka48() + cift('M24 11v4', KREM, 2.4) + cift('M33 31a9 9 0 1 1-18 0 9 9 0 1 1 18 0', '#6fd3ff', 3.6) + cift('M18 21l6-5 6 5', '#6fd3ff', 3) + '<path d="M19 27q2-3 5-3.4" stroke="#fff" stroke-opacity=".6" stroke-width="2" fill="none" stroke-linecap="round"/>', '0 0 48 48', 'ik-e');
  var SU_E = sv(halka48() + cift('M24 11v6', KREM, 2.4) + '<circle cx="24" cy="22" r="5" fill="' + KOR + '" stroke="' + K + '" stroke-width="2.5"/>' + '<path d="M6 36q4.5-4 9 0t9 0 9 0 9 0V44H6z" fill="#2f7fd0" stroke="' + K + '" stroke-width="2.5" stroke-linejoin="round"/>' + cift('M10 30h28', '#fff4dc', 1.6), '0 0 48 48', 'ik-e');
  function sahneHiz() {
    var B = '<svg viewBox="0 0 300 132" preserveAspectRatio="xMidYMid meet" aria-hidden="true">', k = '#1a0f2e';
    return B + '<circle cx="90" cy="92" r="14" fill="none" stroke="' + k + '" stroke-width="9"/><circle cx="90" cy="92" r="14" fill="none" stroke="#6fd3ff" stroke-width="5"/>' +
      '<path d="M82 66l8-8 8 8M82 76l8-8 8 8" fill="none" stroke="#6fd3ff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M104 92C150 88 170 60 196 30" fill="none" stroke="rgba(255,244,220,.6)" stroke-width="2.6" stroke-dasharray="3 5" stroke-linecap="round"/>' +
      '<path d="M126 100h34" stroke="#efe2c4" stroke-width="2.6" stroke-dasharray="4 5" stroke-linecap="round"/><circle cx="168" cy="100" r="9" fill="#2fb3a6" stroke="' + k + '" stroke-width="2.6"/><path d="M164 100l3 3 5-6" fill="none" stroke="' + k + '" stroke-width="2.8" stroke-linecap="round"/>' +
      '<circle cx="204" cy="26" r="10" fill="#ff7a2f" stroke="' + k + '" stroke-width="3"/><circle cx="201" cy="23" r="3" fill="#ffd2a8"/>' +
      '<path d="M226 40l8-8 8 8" fill="none" stroke="#fff4dc" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }
  function tanitA() {
    return '<div class="karart"></div><div class="tanit g-kart"><div class="ust">' + T('YENİ') + '</div><div class="sahne-svg">' + sahneHiz() + '</div><h3>' + T('Hız halkası') + '</h3><p>' + T('Tutun, varmadan bırak: yukarı fırlarsın.') + '</p><button class="btn">' + T('Başla') + '</button></div>';
  }
  function tanitB() {
    return '<div class="karart"></div><div class="tanit g-kart"><div class="ust">' + T('YENİ') + '</div><div class="yan"><div class="ikon">' + HIZ_E + '</div><div><h3>' + T('Hız halkası') + '</h3><p>' + T('Tutun, varmadan bırak: yukarı fırlarsın.') + '</p></div></div><button class="btn">' + T('Başla') + '</button></div>';
  }
  function tanitC() {
    return '<div class="karart"></div><div class="tanit g-kart"><div class="ust">' + T('YENİ') + ' · 2</div><div class="sahne-svg" style="height:112px">' + sahneSu() + '</div>' +
      '<div class="yan"><div class="ikon">' + SU_E + '</div><div><h3 style="font:800 18px/24px var(--g-font-baslik)">' + T('Su artık seni izliyor') + '</h3><p style="font:700 13px/18px var(--g-font-govde)">' + T('Su en yüksek halkanın altında bekler: düşersen yakalar.') + '</p></div></div>' +
      '<div class="yan"><div class="ikon">' + HIZ_E + '</div><div><h3 style="font:800 18px/24px var(--g-font-baslik)">' + T('Hız halkası') + '</h3><p style="font:700 13px/18px var(--g-font-govde)">' + T('Tutun, varmadan bırak: yukarı fırlarsın.') + '</p></div></div>' +
      '<button class="btn">' + T('Başla') + '</button></div>';
  }
  function sahneSu() {
    var k = '#1a0f2e';
    return '<svg viewBox="0 0 300 112" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><circle cx="150" cy="22" r="11" fill="none" stroke="' + k + '" stroke-width="8"/><circle cx="150" cy="22" r="11" fill="none" stroke="#e9a25a" stroke-width="4.5"/>' +
      '<path d="M150 33v16" stroke="#efe2c4" stroke-width="2.6"/><circle cx="150" cy="58" r="10" fill="#ff7a2f" stroke="' + k + '" stroke-width="3"/>' +
      '<path d="M200 22h22M211 22V84M200 84h22" fill="none" stroke="#fff4dc" stroke-width="3" stroke-linecap="round"/><rect x="226" y="40" width="44" height="22" rx="8" fill="' + k + '"/><text x="248" y="56" text-anchor="middle" fill="#ffe066" style="font:800 14px Baloo 2">18 m</text>' +
      '<path d="M0 86c15-7 25-7 40 0s25 7 40 0 25-7 40 0 25 7 40 0 25-7 40 0 25 7 40 0 25-7 40 0 25 7 40 0V112H0z" fill="#2f7fd0" stroke="' + k + '" stroke-width="3"/></svg>';
  }
  function duraklat() {
    return '<div class="karart"></div><div class="durak g-kart"><div class="bas"><h3>' + T('Duraklatıldı') + '</h3><button class="disli" aria-label="Ayarlar">' + IK.e('ayarlar', 32) + '</button></div>' +
      '<div class="bilgi">' + AD + ' · 248 m</div>' + madalyalar(true) +
      '<button class="btn">' + IK.e('oyna', 24, { tur: 'd' }).replace('class="ik', 'style="color:#0b0714" class="ik') + T('Devam et') + '</button><button class="btn ikincil">' + T('Baştan başla') + '</button><button class="btn ucuncul">' + T('Ana menü') + '</button></div>';
  }
  function sonme() {
    var k = '#1a0f2e';
    var sah = '<svg viewBox="0 0 240 140" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M120 4V138" stroke="rgba(255,244,220,.22)" stroke-width="2" stroke-dasharray="5 6"/>' +
      '<path d="M0 110c15-7 25-7 40 0s25 7 40 0 25-7 40 0 25 7 40 0 25-7 40 0 25 7 40 0V140H0z" fill="#2f7fd0" stroke="' + k + '" stroke-width="3"/>' +
      '<circle cx="66" cy="30" r="11" fill="none" stroke="' + k + '" stroke-width="8"/><circle cx="66" cy="30" r="11" fill="none" stroke="#e9a25a" stroke-width="4.5"/>' +
      '<circle cx="88" cy="16" r="9" fill="#2fb3a6" stroke="' + k + '" stroke-width="2.6"/><path d="M84 16l3 3 5-6" fill="none" stroke="' + k + '" stroke-width="2.8" stroke-linecap="round"/>' +
      '<path d="M134 62L198 44" stroke="#efe2c4" stroke-width="2.6" stroke-dasharray="4 5" stroke-linecap="round"/><circle cx="206" cy="42" r="9" fill="#f2b23a" stroke="' + k + '" stroke-width="2.6"/><path d="M202.5 38.5l7 7M209.5 38.5l-7 7" stroke="' + k + '" stroke-width="2.6" stroke-linecap="round"/>' +
      '<circle cx="124" cy="64" r="10" fill="#ff7a2f" stroke="' + k + '" stroke-width="3"/><path d="M124 80v18M117 92l7 7 7-7" fill="none" stroke="#fff4dc" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    return '<div class="karart"></div><div class="sonme g-kart"><div class="ust">' + T('SÖNDÜN') + '</div><div class="sahne-svg">' + sah + '</div><h3>' + T('Boş yana bastın') + '</h3><p>' + T('Havadayken halkanın olduğu yana bas. Boş yana basınca kanca döner, düşersin.') + '</p><button class="btn">' + T('Tekrar dene') + '</button></div>';
  }
  function kagit() { return '<div class="kagit g-kart"><small>' + T('Yeni bölge · Maden') + '</small><span>' + T('Fenerlerin yağı bir zamanlar bu madenden çıkarılırdı.') + '</span></div>'; }

  // ---------- pano ----------
  function bolum(id, baslik, not, adaylar) {
    var s = el('<section id="' + id + '"><h2>' + baslik + '</h2><p class="not">' + not + '</p><div class="sira"></div></section>');
    adaylar.forEach(function (a) { s.querySelector('.sira').appendChild(a); });
    document.getElementById('pano').appendChild(s);
  }
  function ciraKart() {
    document.querySelectorAll('canvas[data-cira]').forEach(function (cv) {
      S3.ekle({ el: cv, ciz: function (t) { var c = S3.boyutla(cv, 72, 92); S3.cira(c, { ax: 36, ay: 2, x: 36 + Math.sin(t * 1.9) * 1.2, y: 60, r: 22, t: t, kirp: S3.kirpar(t, 1), bak: { x: 0.2, y: -0.2 }, ipK: 2 }); c.save(); c.lineWidth = 5; c.strokeStyle = '#0b0714'; c.beginPath(); c.arc(36, 6, 5, 0, 7); c.stroke(); c.lineWidth = 2.4; c.strokeStyle = '#cfc3ae'; c.stroke(); c.restore(); } });
    });
  }
  S3.hazir().then(function (kaynak) {
    var Y = KISA ? 0.92 : 1, et = KISA ? 440 : 600;
    bolum('hud', '1 · Oyun içi üst gösterge (HUD)', 'Karar 2. A: madalya rozetleri ve akış tek satırda. B: akış sol kenarda dikey şerit (Kapışma\'daki sağ harita şeridinin aynası). İkisinde de D çizgisi 16 px glifler, kazanılan madalya rozeti kor kenarlı ve E ikonlu, duraklat 44 px. Asılı etiket (dünyada, 12 px) ve bölge kâğıdı panel dilinde.', [
      aday('A · Tek satır', true, tel('hudA', hudA() + etiket(W * 0.5, et * Y, true) + kagit())),
      aday('B · Akış ayrı', false, tel('hudB', hudB() + etiket(W * 0.5, et * Y, true))),
      aday('A · Günlük uyarlaması', false, tel('hudG', hudA(true), { halkalar: [[0.3, 0.3, 'hiz'], [0.7, 0.45], [0.28, 0.6, 'ates'], [0.66, 0.72]] }))
    ]);
    bolum('sonuc', '2 · Koşu sonu sonuç kartı', 'Karar 1. A: madalyalar E 48 ile büyük, Çıra yalnız dünyada. B: Çıra kartın halkasında asılı (r 22, kuşandığı takılarla), madalyalar sık satır. İkisinde: "Sıradaki bölüm" birincil, Tekrar ve Bölümler üçüncül, ödül satırı tek, kazanım en çok 2 satır, pass şeridi. Günlük/Haftalık aynı iskelet.', [
      aday('A · Madalyalar büyük', false, tel('sonucA', sonucA(), { cira: [0.5, 0.06] })),
      aday('B · Çıra kartta', true, tel('sonucB', sonucB(), { cira: [0.5, 0.06] })),
      aday('B · Günlük uyarlaması', false, tel('sonucG', sonucGunluk(), { cira: false }))
    ]);
    bolum('tanitim', '3 · Koşu başı tanıtım kartı', 'Karar 3. A: mekaniğin küçük sahne çizimi (sönme kartının dili). B: E 48 ikon + başlık + tek cümle (bugünkü düzen). C: karma; kurallar (su, su izliyor, boş yan, el yorulur) sahneyle, nesneler ikonla. Animasyon yok; hepsinde 0,6 sn dokunma koruması aynen.', [
      aday('A · Sahne çizimi', false, tel('tanitA', tanitA())),
      aday('B · İkon + cümle', false, tel('tanitB', tanitB())),
      aday('C · Karma (kural sahneyle)', true, tel('tanitC', tanitC()))
    ]);
    bolum('durak', '4 · Duraklatma ve sönme kartı', 'Karar gerektirmiyor: işlevler aynı, yalnız panel dili. Duraklatmada madalya durumu sık satırla (bugün tek satır yazı). Sönme kartının sahnesi aynı, kontur #1a0f2e ve Baloo 2.', [
      aday('Duraklatma', false, tel('duraklat', duraklat())),
      aday('Sönme kartı', false, tel('sonme', sonme(), { cira: false }))
    ]);
    ciraKart();
    document.getElementById('kaynakNot').textContent = 'Çıra: ' + kaynak + ' · ' + W + '×' + H + (EN ? ' · EN' : ' · TR');
    S3.baslat();
  });
})();
