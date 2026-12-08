/* Hoook görsel dil Aşama 5 taslağı (Görev 23 B): Yarışma, Profil, Pass, Kapışma akışı, OYNA → VS geçişi, harita.
   Yalnız taslak: oyun koduna bağlı değil, kayda dokunmaz, ağdan istek yok. Çıra js/karakter.js + tur3/sahne3.js ile,
   ikonlar js/ikon.js (E, D, rank rozeti) ile. ?dil=en İngilizce, ?boy=360 kısa ekran, ?tek=<id> tek telefon (görüntü almak için). */
(function () {
  'use strict';
  var IK = window.KuyuIkon, S3 = window.Sahne3;
  var Q = location.search, EN = /[?&]dil=en/.test(Q), KISA = /[?&]boy=360/.test(Q), TEK = (Q.match(/[?&]tek=([\w-]+)/) || [])[1];
  var W = KISA ? 360 : 390, H = KISA ? 640 : 844;
  if (EN) document.documentElement.lang = 'en';
  function T(tr, en) { return EN && en != null ? en : tr; }
  function e(ad, b) { return IK.e(ad, b || 24); }
  function d(ad, b) { return IK.e(ad, b || 24, { tur: 'd' }); }
  function yz(n, b) { var h = ''; for (var i = 0; i < 3; i++) h += i < n ? e('yildiz', b || 14) : d('yildiz', b || 14); return '<span class="yz" style="--yz:' + (b || 14) + 'px">' + h + '</span>'; }
  var CIRALAR = [];
  // Çıra tuvali: o = { w, h, x, y, r, ax, ay, halka, hayalet, bak }
  function cira(o, stil) { CIRALAR.push(o); return '<canvas data-ci="' + (CIRALAR.length - 1) + '" style="' + (stil || '') + '"></canvas>'; }
  function alt(on) {
    var L = [['market', T('Market')], ['koleksiyon', T('Koleksiyon', 'Collection')], ['oyna', T('Oyna', 'Play')], ['yarisma', T('Yarışma', 'Compete')], ['profil', T('Profil', 'Profile')]];
    return '<nav class="alt">' + L.map(function (s) { return '<span class="' + (s[0] === on ? 'on' : '') + '">' + (s[0] === on ? e(s[0], 24) : d(s[0], 24)) + s[1] + '</span>'; }).join('') + '</nav>';
  }
  function sb(baslik, sag, geri) { return '<header class="sb">' + (geri ? '<span class="geri">' + d('geri', 20) + '</span>' : '') + '<h1>' + baslik + '</h1>' + (sag || '') + '</header>'; }
  function satir(sol, orta, sag, cls) { return '<div class="sat ' + (cls || '') + '">' + sol + '<div>' + orta + '</div><div class="sag">' + sag + '</div></div>'; }
  var ATES = function (n) { return '<span class="hp">' + e('ates', 22) + n + '</span>'; };

  // ---------- K1 · Yarışma ----------
  function kapSerit() {
    return '<div class="kart kap-s"><span class="vsr">VS</span><b>' + T('Kapışma', 'Duel') + '</b><span class="dg krem kucuk" style="background:#5fd38d">' + T('Sıradan', 'Casual') + '</span><span class="dg krem kucuk">' + IK.rozet(0, 'mini').replace('<svg', '<svg style="width:20px;height:20px"') + ' Ranked</span>' +
      '<small style="grid-column:1/-1;font:var(--g-yazi-etiket);color:var(--g-soluk)">Bronze 0 · ' + T('Deneme sezonu · 23 gün kaldı', 'Trial season · 23 days left') + '</small></div>';
  }
  function ligKart() {
    return '<div class="kart lig"><span class="rz">' + e('haftalik', 48) + '</span><div><small class="et">' + T('Bu haftaki ligin', 'This week\'s league') + '</small><h3>' + T('Lig yok', 'No league') + '</h3><div class="cubuk"><i style="width:34%"></i></div><small style="font:var(--g-yazi-etiket);color:var(--g-soluk)">' + T('Bronz ligine 330 puan', '330 points to Bronze') + '</small></div>' +
      '<div class="od">' + T('Lig ödülü', 'League prize') + '<b>' + e('ates', 20) + '0</b>' + T('pazartesi', 'Monday') + '</div></div>';
  }
  function liste(n) {
    var A = [['Kaya', '2 340'], ['Mira', '2 105'], ['Efe', '1 980'], ['Deniz', '1 640', 'yapay'], ['Lale', '1 420'], ['Ozan', '1 260', 'yapay'], ['Sena', '1 120'], ['Arda', '980']];
    return '<div class="liste">' + A.slice(0, n).map(function (s, i) {
      var sol = i < 3 ? '<span class="md m' + (i + 1) + '">' + (i + 1) + '</span>' : '<span class="no">' + (i + 1) + '</span>';
      return satir(sol, '<b>' + s[0] + '</b>' + (s[2] ? ' <span class="cip-y">' + T('yapay', 'bot') + '</span>' : ''), s[1]);
    }).join('') + '</div>';
  }
  function ben() { return '<div class="alt-ben">' + satir('<span class="no">14</span>', '<b>Deneme</b> <span class="cip-y kor">' + T('sen', 'you') + '</span>', '640', 'ben') + '</div>'; }
  function k1a() {
    return sb(T('Yarışma', 'Compete'), '<span class="yd">' + d('bastan', 20) + '</span>') + '<div class="govde">' + kapSerit() +
      '<div class="seg"><b class="on">' + T('Haftalık', 'Weekly') + '</b><b>' + T('Günlük', 'Daily') + '</b></div>' + ligKart() +
      '<div class="et">' + T('Sıralama', 'Leaderboard') + '<em>' + T('42 oyuncu · 4 g 21 sa', '42 players · 4 d 21 h') + '</em></div>' + liste(KISA ? 3 : 6) + '</div>' + ben() + alt('yarisma');
  }
  function modKart(ik, ad, a, b, cls) { return '<div class="mk ' + (cls || '') + '"><div class="ust">' + ik + '</div><b>' + ad + '</b>' + a + '<small>' + b + '</small></div>'; }
  function k1b() {
    return sb(T('Yarışma', 'Compete'), '<span class="yd">' + d('bastan', 20) + '</span>') + '<div class="govde">' +
      '<div class="uc">' + modKart(e('gunluk', 40), T('Günlük', 'Daily'), yz(1), T('3/3 hak · 21 sa', '3/3 tries · 21 h')) +
      modKart(e('haftalik', 40), T('Haftalık', 'Weekly'), '<small>' + T('Bronz için 330', '330 to Bronze') + '</small>', T('1/5 hak · 4 g', '1/5 tries · 4 d')) +
      modKart('<span class="vsr">VS</span>' + IK.rozet(0, 'mini').replace('<svg', '<svg style="width:28px;height:28px"'), T('Kapışma', 'Duel'), '<small>Bronze 0</small>', T('Ranked 10 altın', 'Ranked 10 gold'), 'vs') + '</div>' +
      '<div class="et">' + T('Sıralama', 'Leaderboard') + '<em>' + T('42 oyuncu · 4 g 21 sa', '42 players · 4 d 21 h') + '</em></div>' +
      '<div class="seg"><b class="on">' + T('Haftalık', 'Weekly') + '</b><b>' + T('Günlük', 'Daily') + '</b></div>' +
      satir('<span style="width:32px">' + e('haftalik', 32) + '</span>', '<b>' + T('Lig yok', 'No league') + '</b><br><small>' + T('Bronz ligine 330 puan · ödül pazartesi', '330 points to Bronze · prize on Monday') + '</small>', '') +
      liste(KISA ? 2 : 4) + '</div>' + ben() + alt('yarisma');
  }

  // ---------- K2 · Profil ----------
  function sayilar() { return '<div class="uc"><div class="sayi"><b>70</b><small>' + T('Geçilen bölüm', 'Levels cleared') + '</small></div><div class="sayi"><b>630</b><small>' + T('Ateşböceği', 'Fireflies') + '</small></div><div class="sayi"><b>12 · 9</b><small>' + T('Kusursuz · Akış', 'Flawless · Flow') + '</small></div></div>'; }
  function duvar() {
    var h = '<div class="kart"><div class="et" style="margin-bottom:8px">' + T('Rekor duvarı', 'Record wall') + '<em>' + T('son 28 gün', 'last 28 days') + '</em></div><div class="duvar">', Y = [0, 1, 3, 2, 0, 3, 3, 1, 0, 0, 2, 3, 1, 0, 3, 2, 2, 0, 1, 3, 0, 0, 2, 1, 3, 3, 0, 2];
    for (var i = 0; i < 28; i++) h += '<i class="y' + Y[i] + (i === 27 ? ' bugun' : '') + '">' + ((i + 12) % 31 + 1) + '</i>';
    return h + '</div></div>';
  }
  function rozetler() { return '<span class="hp kucuk">' + IK.rozet(0, 'mini').replace('<svg', '<svg style="width:16px;height:16px"') + 'Bronze 0</span><span class="hp kucuk">' + T('Lig yok', 'No league') + '</span><span class="hp kucuk">' + T('3 gün seri', '3-day streak') + '</span>'; }
  function k2a() {
    return sb(T('Profil', 'Profile'), '<span class="hp kucuk">' + T('Işık 10/20', 'Light 10/20') + '</span>') + '<div class="govde">' +
      '<div class="sahne-p">' + cira({ w: 160, h: 200, x: 80, y: 120, r: 46, ax: 80, ay: 14, halka: 1 }) +
      '<div class="alt-k"><div style="flex:1"><div class="ad-b">Deneme</div><small style="font:var(--g-yazi-etiket);color:var(--g-soluk)">' + T('Misafir · ilerleme bu cihazda', 'Guest · progress on this device') + '</small><div style="display:flex;gap:6px;margin-top:6px;flex-wrap:wrap">' + rozetler() + '</div></div><span class="yd">' + d('ayarlar', 20) + '</span></div></div>' +
      sayilar() + duvar() + '</div>' + alt('profil');
  }
  function k2b() {
    return sb(T('Profil', 'Profile'), '<span class="hp kucuk">' + T('Işık 10/20', 'Light 10/20') + '</span>') + '<div class="govde">' +
      '<div class="kart kimlik"><span class="av">' + cira({ w: 64, h: 64, x: 32, y: 36, r: 20 }) + '</span><div><div class="ad-b">Deneme</div><small style="font:var(--g-yazi-etiket);color:var(--g-soluk)">' + T('Misafir · ilerleme bu cihazda', 'Guest · progress on this device') + '</small><div style="display:flex;gap:6px;margin-top:6px;flex-wrap:wrap">' + rozetler() + '</div></div><span class="yd">' + d('ayarlar', 20) + '</span></div>' +
      sayilar() + '<div class="kart"><div class="et" style="margin-bottom:6px">' + T('Kuyunun ışığı', 'Light of the well') + '<em>2400 / 2700</em></div><div class="cubuk"><i style="width:78%"></i></div><small style="display:block;margin-top:6px;font:var(--g-yazi-etiket);color:var(--g-soluk)">' + T('Işık 11\'de Altın alev açılır', 'Light 11 unlocks Golden flame') + '</small></div>' +
      duvar() + '</div>' + alt('profil');
  }

  // ---------- K3 · Pass ----------
  function psBas() {
    return '<div class="kart"><div class="ps-bas">' + e('pass', 48) + '<div><small class="et">' + T('Ön sezon · 23 gün kaldı', 'Pre-season · 23 days left') + '</small><h3>' + T('Kış Işığı', 'Winter Light') + '</h3><div class="cubuk" style="margin:6px 0 4px"><i style="width:22%"></i></div><small style="font:var(--g-yazi-etiket);color:var(--g-soluk)">33 / 150 PP · ' + T('3. basamak', 'step 3') + '</small></div></div>' +
      '<div class="kaynak" style="margin-top:10px"><span class="hp kucuk">' + T('Görev', 'Task') + ' +30</span><span class="hp kucuk">' + T('Yeni bölüm', 'New level') + ' +6</span><span class="hp kucuk">' + T('Madalya', 'Medal') + ' +3</span><span class="hp kucuk">' + T('Günlük', 'Daily') + ' +10</span><span class="hp kucuk">' + T('Kapışma', 'Duel') + ' +6</span></div></div>';
  }
  var ODUL = [[e('ates', 28), '15', 'alindi'], [e('ates', 28), '15', 'al'], [e('altin', 28), '20'], [e('ates', 28), '25'], [e('hediye', 28), T('Kutu', 'Box')], [e('ates', 28), '30']];
  function k3a() {
    var h = sb(T('Sezon', 'Season'), '', true) + '<div class="govde">' + psBas() + '<div class="ps-ser bas"><span>' + T('Ücretsiz', 'Free') + '</span><span></span><span>' + d('kanca', 14).replace('<svg', '<svg style="width:0;height:0"') + T('Sezon kartı', 'Season card') + '</span></div><div class="ps-yol">';
    ODUL.slice(0, KISA ? 3 : 6).forEach(function (o, i) {
      h += '<div class="ps-ser"><div class="od-t ' + (o[2] || '') + '" data-al="' + T('AL', 'CLAIM') + '">' + o[0] + o[1] + '</div><div class="no-h ' + (i < 2 ? 'gec' : i === 2 ? 'siradaki' : '') + '">' + (i + 1) + '</div><div class="od-t kil">' + e('kilit', 24) + T('Ocak\'ta', 'In January') + '</div></div>';
    });
    return h + '</div></div>' + alt('oyna');
  }
  function k3b() {
    var h = sb(T('Sezon', 'Season'), '', true) + '<div class="govde">' + psBas() + '<div class="ps-yol" style="gap:8px"><i class="yol-ip"></i>';
    ODUL.slice(0, KISA ? 3 : 6).forEach(function (o, i) {
      h += '<div class="ps-b"><div class="no-h ' + (i < 2 ? 'gec' : i === 2 ? 'siradaki' : '') + '">' + (i + 1) + '</div><div class="kartc ' + (o[2] === 'al' ? 'al' : '') + '" style="' + (o[2] === 'alindi' ? 'opacity:.55' : '') + '"><span class="u">' + o[0] + o[1] + (o[2] === 'al' ? ' <span class="cip-y kor">' + T('AL', 'CLAIM') + '</span>' : '') + '</span><span class="p">' + e('kilit', 16) + T('Ocak\'ta', 'In January') + '</span></div></div>';
    });
    return h + '</div></div>' + alt('oyna');
  }

  // ---------- K4 · Kapışma perdesi ----------
  var KS = { w: 160, h: 170 };
  function modHap() { return '<div class="kart mod-h">' + d('su', 32) + '<div><b>' + T('Sudan Kaç · Ranked', 'Escape the Water · Ranked') + '</b><br><small style="font:var(--g-yazi-etiket);color:var(--g-soluk)">' + T('Su hızlanarak yükselir, son kalan kazanır', 'Water rises faster, last one standing wins') + '</small></div></div>'; }
  function pot() { return '<div class="sat" style="justify-content:center"><b>' + e('altin', 22) + ' 10 + 10</b>' + d('geri', 16).replace('<svg', '<svg style="transform:scaleX(-1)"') + '<b>' + T('Kazanan 18', 'Winner 18') + '</b><span class="hp kucuk" style="margin-left:8px">' + T('Görev +5', 'Task +5') + '</span></div>'; }
  function k4aAra() {
    return '<div class="perde"><div class="kart p16" style="display:flex;flex-direction:column;align-items:center;gap:10px;margin-bottom:auto;margin-top:auto">' + cira({ w: 96, h: 120, x: 48, y: 80, r: 26, ax: 48, ay: 10, halka: 1 }) +
      '<h2 style="margin:0;font:var(--g-yazi-dugme)">' + T('Rakip aranıyor', 'Finding an opponent') + '</h2><div class="sayac">0:07</div><span class="dg pnl" style="width:100%">' + T('Vazgeç', 'Cancel') + '</span></div></div>';
  }
  function k4aVs() {
    return '<div class="perde"><div class="vs-sira" style="margin-top:auto"><div class="oy-k sen">' + cira({ w: 120, h: 130, x: 60, y: 84, r: 30, ax: 60, ay: 12, halka: 1 }) + '<b>' + T('Sen', 'You') + '</b><span class="hp kucuk">' + IK.rozet(0, 'mini').replace('<svg', '<svg style="width:16px;height:16px"') + 'Bronze</span></div><span class="vs-d">VS</span>' +
      '<div class="oy-k">' + cira({ w: 120, h: 130, x: 60, y: 84, r: 30, ax: 60, ay: 12, halka: 1, hayalet: 1 }) + '<b>Orta</b><span class="cip-y">' + T('yapay', 'bot') + '</span></div></div>' + modHap() + pot() + '<div class="sayac" style="margin-bottom:auto">3</div></div>';
  }
  function k4bAra() {
    return '<div class="kuyu-s"></div>' + cira({ w: W, h: 420, x: W * 0.32, y: 270, r: 34, ax: W * 0.32, ay: 120, halka: 1, bak: { x: 0.6, y: -0.2 } }, 'left:0;top:60px') +
      cira({ w: 120, h: 300, x: 60, y: 230, r: 0, ax: 60, ay: 60, halka: 1, bos: 1 }, 'left:' + (W * 0.68 - 60) + 'px;top:120px') +
      '<div class="ad-h" style="left:' + W * 0.32 + 'px;top:390px"><span class="hp kor">' + T('Sen', 'You') + '</span></div><div class="ad-h" style="left:' + W * 0.68 + 'px;top:390px"><span class="hp">?</span></div>' +
      '<div class="alt-panel"><div class="kart" style="text-align:center"><b style="font:var(--g-yazi-dugme)">' + T('Rakip aranıyor', 'Finding an opponent') + '</b><div class="sayac" style="font-size:32px;line-height:36px">0:07</div></div><span class="dg pnl">' + T('Vazgeç', 'Cancel') + '</span></div>';
  }
  function k4bVs() {
    return '<div class="kuyu-s"></div>' + cira({ w: W, h: 420, x: W * 0.28, y: 270, r: 34, ax: W * 0.28, ay: 120, halka: 1, bak: { x: 0.6, y: -0.2 } }, 'left:0;top:60px') +
      cira({ w: W, h: 420, x: W * 0.72, y: 270, r: 34, ax: W * 0.72, ay: 120, halka: 1, hayalet: 1 }, 'left:0;top:60px') +
      '<div class="ad-h" style="left:' + W * 0.28 + 'px;top:390px"><span class="hp kor">' + IK.rozet(0, 'mini').replace('<svg', '<svg style="width:18px;height:18px"') + T('Sen', 'You') + '</span></div>' +
      '<div class="ad-h" style="left:' + W * 0.72 + 'px;top:390px"><span class="hp">Orta <span class="cip-y">' + T('yapay', 'bot') + '</span></span></div>' +
      '<span class="vs-d" style="position:absolute;z-index:2;left:' + (W / 2 - 26) + 'px;top:300px">VS</span>' +
      '<div class="alt-panel">' + modHap() + pot() + '</div>';
  }

  // ---------- K5 · OYNA → VS geçişi (üç kare) ----------
  function anaEkran(ofset, solma, ciraX, ciraY) {
    return '<div class="kuyu-s"></div>' + cira({ w: W, h: 520, x: ciraX, y: ciraY, r: 42, ax: ciraX, ay: ciraY - 130, halka: 1 }, 'left:0;top:80px') +
      '<div class="ana-u" style="transform:translateY(' + ofset + 'px);opacity:' + solma + ';z-index:2">' +
      '<div style="padding:47px 12px 0;display:flex;gap:8px"><span class="hp">Deneme</span><span style="flex:1"></span>' + ATES(1240) + '</div>' +
      '<div style="text-align:center;margin-top:12px"><small class="et" style="justify-content:center">' + T('71. bölüm', 'Level 71') + '</small><div style="font:var(--g-yazi-baslik)">' + T('Akıntı Zinciri', 'Current Chain') + '</div></div>' +
      '<div style="margin-top:auto;padding:0 12px 12px;display:flex;gap:8px;align-items:center"><span class="dg" style="flex:1;min-height:64px;font-size:28px">' + T('OYNA', 'PLAY') + '</span><span class="vsr" style="width:64px;height:64px;font-size:22px;border-radius:16px">VS</span></div>' + alt('oyna') + '</div>';
  }
  function k5(sec, kare) {
    var N = ['1 · ' + T('mod seçildi', 'mode picked'), '2 · 0,4 sn', '3 · 0,9 sn'][kare - 1];
    if (kare === 1) return '<span class="kare-not">' + sec + ' ' + N + '</span>' + anaEkran(0, 1, W / 2, 360);
    if (sec === 'A') {
      if (kare === 2) return '<span class="kare-not">A ' + N + '</span>' + anaEkran(-90, 0.35, W * 0.38, 330) + '<div class="alt-panel" style="transform:translateY(120px);opacity:.5">' + modHap() + '</div>';
      return '<span class="kare-not">A ' + N + '</span>' + k4bAra();
    }
    if (kare === 2) return '<span class="kare-not">B ' + N + '</span><div style="position:absolute;inset:0;transform:translateY(-46%)">' + anaEkran(0, 1, W / 2, 360) + '</div><div style="position:absolute;inset:0;transform:translateY(54%)">' + k4bAra() + '</div>';
    return '<span class="kare-not">B ' + N + '</span>' + k4bAra();
  }

  // ---------- K6 · Kapışma sonuç kartı ----------
  function sonucAlt() {
    return '<div class="sat"><div class="rz" style="width:40px;flex:none">' + IK.rozet(0, 'mini').replace('<svg', '<svg style="width:36px;height:36px"') + '</div><div style="flex:1"><b>Bronze · 0</b><div class="cubuk" style="margin-top:4px"><i style="width:4%"></i></div><small>' + T('300 puan sonra Silver · görev olmadı', '300 points to Silver · task missed') + '</small></div><div class="sag deg">−16</div></div>' +
      '<div class="sat">' + e('altin', 24) + '<div><b>' + T('Giriş altını gitti', 'Entry gold lost') + '</b></div><div class="sag">−10</div></div>' +
      '<div class="sat">' + e('pass', 24) + '<div style="flex:1"><b>+3 PP</b><div class="cubuk" style="margin-top:4px"><i style="width:24%"></i></div></div><div class="sag">36/150</div></div>' +
      '<span class="dg">' + T('Yeni maç', 'New match') + '</span><div class="iki"><span class="dg pnl">' + T('Mod değiştir', 'Change mode') + '</span><span class="dg pnl">' + T('Ana menü', 'Main menu') + '</span></div>';
  }
  function k6a() {
    return '<div class="kuyu-s"></div><div class="sk"><div class="kart p16" style="display:flex;flex-direction:column;gap:10px"><div class="bas">' + cira({ w: 72, h: 106, x: 36, y: 74, r: 22, ax: 36, ay: 7, halka: 1 }) +
      '<div><small>' + T('Sudan Kaç · Ranked · ilk sönen kaybeder', 'Escape · Ranked · first out loses') + '</small><h2>' + T('Kaybettin', 'You lost') + '</h2></div></div>' +
      '<div class="sat"><b>' + T('Sen', 'You') + '</b><div class="sag">0:01,4 · 0 m</div></div><div class="sat ben"><b>Orta</b> <span class="cip-y">' + T('yapay', 'bot') + '</span><div class="sag">0:01,4 · 16 m</div></div>' + sonucAlt() + '</div></div>';
  }
  function k6b() {
    return '<div class="kuyu-s"></div><div class="sk"><div class="kart p16" style="display:flex;flex-direction:column;gap:10px"><div class="ikiz">' +
      '<div class="o">' + cira({ w: 96, h: 124, x: 48, y: 88, r: 26, ax: 48, ay: 8, halka: 1 }) + '<b>' + T('Sen', 'You') + '</b><small>0 m</small></div>' +
      '<h2>' + T('Kaybettin', 'You lost') + '</h2>' +
      '<div class="o kaz">' + cira({ w: 96, h: 124, x: 48, y: 88, r: 26, ax: 48, ay: 8, halka: 1, hayalet: 1, kor: 1 }) + '<b>Orta <span class="cip-y">' + T('yapay', 'bot') + '</span></b><small>16 m</small></div></div>' +
      '<small class="et" style="justify-content:center">' + T('Sudan Kaç · Ranked · ilk sönen kaybeder', 'Escape · Ranked · first out loses') + '</small>' + sonucAlt() + '</div></div>';
  }

  // ---------- K7 · Harita ----------
  var HN = [[0.3, 790, 59, 'gec', 3], [0.66, 712, 60, 'gec', 2], [0.36, 540, 61, 'gec', 3], [0.66, 460, 62, 'gec', 1], [0.38, 380, 63, 'gec', 3], [0.6, 300, 64, 'siradaki', 0], [0.32, 220, 65, 'kil'], [0.62, 145, 66, 'kil']];
  function harita(tabelaA) {
    var s = 1, h = '<div class="hr"></div><svg class="ip" viewBox="0 0 ' + W + ' ' + H + '"><path d="' + HN.map(function (n, i) { return (i ? 'L' : 'M') + (n[0] * W) + ' ' + n[1] * (H / 844); }).join('') + '" fill="none" stroke="#efe2c4" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round" opacity=".6"/></svg>';
    HN.forEach(function (n) { h += '<span class="hh ' + n[3] + '" style="left:' + n[0] * W + 'px;top:' + n[1] * (H / 844) * s + 'px">' + (n[3] === 'kil' ? d('kanca', 0).slice(0, 0) + e('kilit', 22) : n[2]) + (n[4] != null && n[3] === 'gec' ? '<span class="y">' + yz(n[4], 13).replace(/<\/?span[^>]*>/g, '') + '</span>' : '') + '</span>'; });
    h += cira({ w: 80, h: 110, x: 40, y: 72, r: 16, ax: 40, ay: 30 }, 'position:absolute;z-index:3;left:' + (0.6 * W - 40) + 'px;top:' + (300 * H / 844 - 10) + 'px');
    if (tabelaA) h += '<div class="kiris" style="top:' + 608 * H / 844 + 'px"></div><div class="tabela" style="left:50%;top:' + 636 * H / 844 + 'px">' + '<b>' + T('Eski Kule', 'Old Tower') + '</b><small>61–83 · ★ 46/69</small></div>';
    else h += '<div class="bhap" style="top:' + 606 * H / 844 + 'px">' + e('gunluk', 24) + '<b>' + T('Eski Kule', 'Old Tower') + '</b><small>61–83 · ★ 46/69</small></div>';
    h += '<header class="sb" style="position:absolute;left:0;right:0;top:0;z-index:6;background:linear-gradient(#1d1b3a,rgba(29,27,58,0))"><h1>' + T('Hikâye', 'Story') + '</h1><span class="hp">' + e('yildiz', 20) + '140/498</span><span class="hp">' + T('Liste', 'List') + '</span></header>';
    return h + '<div style="position:absolute;left:0;right:0;bottom:0;z-index:6">' + alt('oyna') + '</div>';
  }
  function bolum() {
    return harita(true) + '<div style="position:absolute;inset:0;z-index:4;background:rgba(11,7,20,.5)"></div><div class="sayfa-k"><div class="kart p16" style="display:flex;flex-direction:column;gap:12px">' +
      '<div class="bs-ust"><span class="hh siradaki" style="position:static;margin:0">64</span><div><small>' + T('Eski Kule', 'Old Tower') + '</small><h2>' + T('Kule Rüzgârı', 'Tower Wind') + '</h2>' + yz(0, 18) + '</div></div>' +
      '<div class="uc">' + [['ates', '0/2', T('Ateşböceği', 'Fireflies')], ['kanca', '≤ 38', T('Kusursuz', 'Flawless')], ['akis', 'x14', T('Akış', 'Flow')]].map(function (m) { return '<div class="sayi" style="align-items:center;text-align:center">' + d(m[0], 24) + '<b style="font-size:18px;line-height:22px">' + m[1] + '</b><small>' + m[2] + '</small></div>'; }).join('') + '</div>' +
      '<div class="sat">' + e('n_ff', 24) + '<small style="color:var(--g-krem)">' + T('İki akıntı, rüzgâr ve parlak zincir: akışı hiç koparma.', 'Two currents, wind and a bright chain: never break the flow.') + '</small></div>' +
      '<span class="dg">' + T('OYNA', 'PLAY') + '</span><span class="dg pnl">' + T('Vazgeç', 'Cancel') + '</span></div></div>';
  }

  // ---------- pano ----------
  var KARELER = [
    ['k1', T('K1 · Yarışma sekmesi', 'Q1 · Compete tab'), [['k1a', 'A · ' + T('Sıralama sayfası yeni dilde', 'Leaderboard page, new look'), k1a], ['k1b', 'B · ' + T('Üstte üç mod kartı, altta sıralama', 'Three mode cards on top, leaderboard below'), k1b, 1]]],
    ['k2', T('K2 · Profil', 'Q2 · Profile'), [['k2a', 'A · ' + T('Çıra sahnede', 'Ember on stage'), k2a], ['k2b', 'B · ' + T('Kimlik kartı', 'ID card'), k2b, 1]]],
    ['k3', T('K3 · Pass', 'Q3 · Pass'), [['k3a', 'A · ' + T('Üç sütun (bugünkü düzen)', 'Three columns (current layout)'), k3a, 1], ['k3b', 'B · ' + T('Tek kart satırı', 'One card per step'), k3b]]],
    ['k4', T('K4 · Kapışma perdesi', 'Q4 · Duel curtain'), [['k4a-ara', 'A · ' + T('Panel kartları: aranıyor', 'Panel cards: searching'), k4aAra], ['k4a-vs', 'A · VS', k4aVs], ['k4b-ara', 'B · ' + T('Kuyu sahnesi: aranıyor', 'Well scene: searching'), k4bAra, 1], ['k4b-vs', 'B · VS', k4bVs, 1]]],
    ['k5', T('K5 · OYNA → VS geçişi', 'Q5 · PLAY → VS transition'), [['k5-1', T('Ortak ilk kare (mod seçildi, pencere kapandı)', 'Shared first frame (mode picked, sheet closed)'), function () { return k5('A/B', 1); }], ['k5a-2', 'A · ' + T('Çıra kendi halkasıyla kayar', 'Ember slides with her ring'), function () { return k5('A', 2); }, 1], ['k5a-3', 'A · ' + T('son', 'end'), function () { return k5('A', 3); }, 1], ['k5b-2', 'B · ' + T('Ekran yukarı, sahne alttan', 'Screen up, scene from below'), function () { return k5('B', 2); }], ['k5b-3', 'B · ' + T('son', 'end'), function () { return k5('B', 3); }]]],
    ['k6', T('K6 · Kapışma sonuç kartı', 'Q6 · Duel result card'), [['k6a', 'A · ' + T('Aşama 4 iskeleti', 'Stage 4 skeleton'), k6a, 1], ['k6b', 'B · ' + T('İki Çıra karşılıklı', 'Two Embers facing'), k6b]]],
    ['k7', T('K7 · Hikâye haritası', 'Q7 · Story map'), [['k7a', 'A · ' + T('Kiriş ve asılı tabela kalır', 'Beam and hanging sign stay'), function () { return harita(true); }, 1], ['k7b', 'B · ' + T('Panel hapı', 'Panel pill'), function () { return harita(false); }], ['bolum', T('Bölüm sayfası (kendi kararım)', 'Level page (own call)'), bolum]]]
  ];
  var pano = document.getElementById('pano');
  KARELER.forEach(function (b) {
    if (TEK && !b[2].some(function (a) { return a[0] === TEK; })) return;
    var s = document.createElement('section'); s.id = b[0];
    s.innerHTML = TEK ? '' : '<h2>' + b[1] + '</h2>';
    var sira = document.createElement('div'); sira.className = 'sira'; s.appendChild(sira);
    b[2].forEach(function (a) {
      if (TEK && a[0] !== TEK) return;
      var k = document.createElement('div'); k.className = 'aday';
      k.innerHTML = (TEK ? '' : '<b>' + a[1] + (a[3] ? '<em>' + T('öneri', 'proposal') + '</em>' : '') + '</b>') + '<div class="tel duz' + (KISA ? ' k360' : '') + '" id="t-' + a[0] + '"><div class="ic">' + a[2]() + '</div></div>';
      sira.appendChild(k);
    });
    pano.appendChild(s);
  });
  if (TEK) { document.body.style.background = '#16111f'; document.querySelector('.pano').style.padding = '0'; document.querySelectorAll('.pano > h1, .pano > p, .pano > nav').forEach(function (x) { x.remove(); }); }

  S3.hazir().then(function (kaynak) {
    document.querySelectorAll('canvas[data-ci]').forEach(function (cv) {
      var o = CIRALAR[+cv.getAttribute('data-ci')];
      if (cv.style.left || cv.style.top) cv.style.position = 'absolute';
      S3.ekle({ el: cv, ciz: function (t) {
        var c = S3.boyutla(cv, o.w, o.h), sal = Math.sin(t * 1.9) * 1.2;
        if (o.halka) { c.save(); c.lineWidth = 6; c.strokeStyle = '#0b0714'; c.beginPath(); c.arc(o.ax, o.ay, Math.max(5, o.r * 0.22), 0, 7); c.stroke(); c.lineWidth = 3; c.strokeStyle = o.kor ? '#ff7a2f' : '#cfc3ae'; c.stroke(); c.restore(); }
        if (o.bos) { c.save(); c.setLineDash([3, 6]); c.strokeStyle = 'rgba(239,226,196,.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(o.ax, o.ay + 6); c.lineTo(o.ax, o.y); c.stroke(); c.restore(); return; }
        if (o.hayalet) c.globalAlpha = 0.92; // rakip: aynı karakter, mor atkı (oyunda rakibin kendi görünümü)
        S3.cira(c, { ax: o.ax != null ? o.ax : null, ay: o.ay, x: o.x + (o.ax != null ? sal : 0), y: o.y, r: o.r, t: t, kirp: S3.kirpar(t, 1), ipK: Math.max(2, o.r * 0.08), ip: o.ax != null ? '#efe2c4' : false, L: o.hayalet ? { karakter: 'cira', atki: '#8a6cff', atkiSekil: 'atki' } : null, bak: o.hayalet ? { x: -0.6, y: -0.2 } : (o.bak || { x: 0.2, y: -0.2 }) });
      } });
    });
    var kn = document.getElementById('kaynakNot'); if (kn) kn.textContent = 'Çıra: ' + kaynak + ' · ' + W + '×' + H + (EN ? ' · EN' : ' · TR');
    S3.baslat(); document.documentElement.setAttribute('data-hazir', '1');
  });
})();
