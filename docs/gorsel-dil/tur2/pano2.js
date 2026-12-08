/* Hoook görsel dil 2. tur: pano. Üç yönün ana ekranını (390×844, 360×640), ikon takımını (24/48) ve birincil düğmenin
   dört durumunu kurar; açılış ve OYNA basışı canlı. Parametreler:
   ?dil=en  ·  ?parca=tel&yon=d&w=390&h=844 (yalnız bir ekran) · ?parca=ikon&yon=d · ?parca=dugme&yon=d · ?parca=karsilastir
   &son=1: açılışı atla, son durumu göster (görüntü almak için)  ·  &cerceve=0: telefon çerçevesi yok */
(function () {
  'use strict';
  var Q = new URLSearchParams(location.search);
  var DIL = Q.get('dil') === 'en' ? 'en' : 'tr';
  var SON = Q.get('son') === '1';
  var AZ = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var KIRP = !SON; // görüntü alırken göz kırpma karesi yakalanmasın
  var I = window.Ikon2, S2 = window.Sahne2;

  var M = {
    tr: { kas: 'Maden', yol: 'İlk yolculuk', bolum: 'Bölüm', ad: 'Makara', oyna: 'Oyna', OYNA: 'OYNA', gunluk: 'Günlük', haftalik: 'Haftalık', gorev: 'Görev', pass: 'Pass', lig: 'Lig 4.', madalya: '2/3 madalya',
      market: 'Market', koleksiyon: 'Koleksiyon', yarisma: 'Yarışma', profil: 'Profil', ayarlar: 'Ayarlar', ates: 'Ateşböceği', altin: 'Altın', ates1: '1.240', kis: 'Kış Işığı', sonraki: 'Sırada: Buz Feneri',
      cira: 'Çıra', takim: 'Kırmızı bere · Turkuaz pelerin', dolap: 'Dolap', dokun: 'Dokun: dolap', kolAcilir: 'Koleksiyon açılır', ayarAcilir: 'Ayarlar açılır', marketAcilir: 'Market açılır', sekme: '{s} sekmesi', girdi: '{s} açılır',
      hazir: 'Hazırlanıyor', kilit: '36. bölümde açılır', normal: 'Normal', basili: 'Basılı', kapali: 'Devre dışı', yuk: 'Yükleniyor', bolumKisa: '34 · Makara', inis: 'Aşağı in' },
    en: { kas: 'The Mine', yol: 'First journey', bolum: 'Level', ad: 'The Reel', oyna: 'Play', OYNA: 'PLAY', gunluk: 'Daily', haftalik: 'Weekly', gorev: 'Tasks', pass: 'Pass', lig: 'League #4', madalya: '2/3 medals',
      market: 'Market', koleksiyon: 'Collection', yarisma: 'Compete', profil: 'Profile', ayarlar: 'Settings', ates: 'Firefly', altin: 'Gold', ates1: '1,240', kis: 'Winter Light', sonraki: 'Next: Ice Lantern',
      cira: 'Çıra', takim: 'Red beanie · Teal cape', dolap: 'Wardrobe', dokun: 'Tap: wardrobe', kolAcilir: 'Opens Collection', ayarAcilir: 'Opens Settings', marketAcilir: 'Opens Market', sekme: '{s} tab', girdi: 'Opens {s}',
      hazir: 'Getting ready', kilit: 'Unlocks at level 36', normal: 'Normal', basili: 'Pressed', kapali: 'Disabled', yuk: 'Loading', bolumKisa: '34 · The Reel', inis: 'Go down' }
  };
  var T = M[DIL];
  function tx(k, v) { var s = T[k] || k; return v ? s.replace(/\{(\w+)\}/g, function (m, a) { return v[a]; }) : s; }
  function ik(yon, ad, boy, durum) { return I.svg(yon, ad, boy, durum); }
  function el(html) { var d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstChild; }
  function guvenli(h) { return h >= 700 ? { st: 47, sb: 34 } : { st: 24, sb: 12 }; }
  function durumCubugu() { return '<div class="durum" aria-hidden="true"><span>9:41</span><i></i></div><div class="ev-cizgi" aria-hidden="true"></div>'; }
  function sekmeler(yon, secili) {
    var ad = ['market', 'koleksiyon', 'oyna', 'yarisma', 'profil'];
    return ad.map(function (a) {
      var cur = a === secili ? ' aria-current="page"' : '', etk = yon === 'f' && a !== secili ? 'edilgen' : null;
      var icon = yon === 'e' && a === 'oyna' ? '<span class="yuva">' + ik(yon, a, 48) + '</span>' : ik(yon, a, yon === 'e' ? 48 : 24, etk);
      return '<button type="button" class="tab-btn' + (a === 'oyna' ? ' orta' : '') + '" data-git="' + a + '"' + cur + ' aria-label="' + tx(a === 'oyna' ? 'oyna' : a) + '">' + icon + '<span>' + tx(a === 'oyna' ? 'oyna' : a) + '</span></button>';
    }).join('');
  }

  // ======================= D · SADE =======================
  function telD(w, h) {
    var g = guvenli(h), kisa = h < 700, st = g.st, sb = g.sb;
    var tabH = 60, oH = kisa ? 56 : 64, oTop = h - sb - tabH - (kisa ? 12 : 20) - oH, sH = kisa ? 56 : 64, sTop = oTop - (kisa ? 12 : 24) - sH;
    var aw = kisa ? 112 : 136, ax = w - 24 - aw, ay = st + (kisa ? 60 : 76), ah = sTop - (kisa ? 24 : 40) - ay;
    var bTop = st + (kisa ? 64 : 92);
    var kemerYol = 'M1 ' + (ah - 24) + 'V' + aw / 2 + 'A' + (aw / 2 - 1) + ' ' + (aw / 2 - 1) + ' 0 0 1 ' + (aw - 1) + ' ' + aw / 2 + 'V' + (ah - 24) + 'Q' + (aw - 1) + ' ' + (ah - 1) + ' ' + (aw - 24) + ' ' + (ah - 1) + 'H24Q1 ' + (ah - 1) + ' 1 ' + (ah - 24) + 'Z';
    var html = '<div class="tel d' + (kisa ? ' kisa' : '') + '" style="--w:' + w + 'px;--h:' + h + 'px;--st:' + st + 'px;--sb:' + sb + 'px" lang="' + DIL + '">' + durumCubugu() +
      '<div class="ust an g0"><div class="para"><button type="button" data-toast="marketAcilir" aria-label="' + tx('ates') + ' ' + tx('ates1') + '">' + ik('d', 'ates', 24) + '<span class="tnum">' + tx('ates1') + '</span></button>' +
      '<button type="button" data-toast="marketAcilir" aria-label="' + tx('altin') + ' 35">' + ik('d', 'altin', 24) + '<span class="tnum">35</span></button></div>' +
      '<button type="button" class="ayar" data-toast="ayarAcilir" aria-label="' + tx('ayarlar') + '">' + ik('d', 'ayarlar', 24) + '</button></div>' +
      '<div class="bilgi" style="top:' + bTop + 'px;width:' + (ax - 40) + 'px">' +
      '<div class="kas an g1">' + tx('kas') + ' · ' + tx('yol') + '</div><div class="sayi an g2" aria-label="' + tx('bolum') + ' 34">34</div><div class="ad an g3">' + tx('ad') + '</div>' +
      '<div class="madalya an g4"><b class="dolu"></b><b class="dolu"></b><b></b><span>' + tx('madalya') + '</span></div></div>' +
      '<div class="kemer" style="left:' + ax + 'px;top:' + ay + 'px;width:' + aw + 'px;height:' + ah + 'px"><canvas class="cv"></canvas></div>' +
      '<svg class="kemer-cizgi" style="left:' + ax + 'px;top:' + ay + 'px" width="' + aw + '" height="' + ah + '" aria-hidden="true"><path d="' + kemerYol + '" fill="none" stroke="#17151b" stroke-width="1.5"/></svg>' +
      '<div class="serit an g5" style="top:' + sTop + 'px">' +
      '<button type="button" data-toast="girdi" data-ad="gunluk"><span class="s1">' + ik('d', 'gunluk', 24) + '<span class="tnum">2/3</span></span><span class="s2">' + tx('gunluk') + '</span><i class="nokta" aria-label="ödül hazır"></i></button>' +
      '<button type="button" data-toast="girdi" data-ad="haftalik"><span class="s1">' + ik('d', 'haftalik', 24) + '<span class="tnum">' + (DIL === 'en' ? '#4' : '4.') + '</span></span><span class="s2">' + tx('haftalik') + '</span></button>' +
      '<button type="button" data-toast="girdi" data-ad="gorev"><span class="s1">' + ik('d', 'gorev', 24) + '<span class="tnum">1/3</span></span><span class="s2">' + tx('gorev') + '</span></button>' +
      '<button type="button" data-toast="girdi" data-ad="pass"><span class="s1">' + ik('d', 'pass', 24) + '<span class="tnum">12/30</span></span><span class="s2">' + tx('pass') + '</span></button></div>' +
      '<button type="button" class="oyna an g6" style="top:' + oTop + 'px" aria-label="' + tx('oyna') + ', ' + tx('bolum') + ' 34"><span class="o-ad">' + ik('d', 'oyna', 24) + tx('oyna') + '</span><span class="o-alt">' + tx('bolum') + ' 34</span><i class="o-ip"></i></button>' +
      '<nav class="alt an g7" aria-label="Sekmeler">' + sekmeler('d', 'oyna') + '</nav><div class="toast" role="status"></div><div class="perde"></div></div>';
    var t = el(html);
    var cv = t.querySelector('.kemer canvas');
    var geo = { aw: aw, ah: ah, r: kisa ? 24 : 30, L: ah * 0.44 };
    t._sahne = function (s, tt) {
      var c = S2.boyutla(cv, aw, ah), a = s.acilis(tt), b = s.basis(tt);
      var inis = S2.yay((a - 0.55) / 1.1), Lr = -geo.r * 3 + (geo.L + geo.r * 3) * inis;
      if (b != null) Lr -= (geo.L + geo.r * 4) * S2.kolay((b - 0.25) / 0.55);
      var th = AZ ? 0 : 0.055 * Math.sin(tt * 1.25) * (1 - 0.6 * (1 - inis));
      var nef = AZ ? 0 : 1.2 * Math.sin(tt * 2.1);
      var x = aw / 2 + Math.sin(th) * Lr, y = Math.cos(th) * Lr + nef;
      S2.cira(c, { ax: aw / 2, ay: -2, x: x, y: y, r: geo.r, t: tt, bak: { x: -0.35, y: 0.15 }, kirp: KIRP && !AZ && S2.kirpar(tt, 0.4) });
    };
    return t;
  }

  // ======================= E · ÇIRA SAHNEDE =======================
  function telE(w, h) {
    var g = guvenli(h), kisa = h < 700, st = g.st, sb = g.sb;
    var r = kisa ? 56 : 80, cy = kisa ? st + 180 : st + 280, tabH = 64;
    var oH = kisa ? 64 : 76, oTop = h - sb - tabH - (kisa ? 14 : 26) - oH;
    var isimTop = cy + r + (kisa ? 10 : 20), pTop = isimTop + (kisa ? 30 : 56), pH = kisa ? 48 : 56;
    var y1 = cy - (kisa ? 76 : 112), y2 = cy + (kisa ? 6 : 14);
    var yan = function (cls, x, y, ad, ekstra, alt) {
      return '<button type="button" class="yan an ' + cls + '" style="left:' + x + 'px;top:' + y + 'px" data-toast="girdi" data-ad="' + ad + '" aria-label="' + tx(ad === 'koleksiyon' ? 'dolap' : ad) + (alt ? ' ' + alt : '') + '"><span class="md panel">' + ik('e', ad, 48) + (ekstra || '') + '</span><span>' + (alt || tx(ad === 'koleksiyon' ? 'dolap' : ad)) + '</span></button>';
    };
    var html = '<div class="tel e' + (kisa ? ' kisa' : '') + '" style="--w:' + w + 'px;--h:' + h + 'px;--st:' + st + 'px;--sb:' + sb + 'px" lang="' + DIL + '">' +
      '<div class="zemin"></div><div class="zemin2"></div><div class="spot"></div><canvas class="cv"></canvas>' + durumCubugu() +
      '<div class="ust an ustten g4"><span class="para panel"><button type="button" data-toast="marketAcilir" aria-label="' + tx('ates') + ' ' + tx('ates1') + '" style="display:inline-flex;align-items:center;min-height:44px"><span>' + ik('e', 'ates', 48) + '<span class="tnum">' + tx('ates1') + '</span></span></button>' +
      '<button type="button" data-toast="marketAcilir" aria-label="' + tx('altin') + ' 35" style="display:inline-flex;align-items:center;min-height:44px"><span>' + ik('e', 'altin', 48) + '<span class="tnum">35</span></span></button></span>' +
      '<button type="button" class="ayar panel" data-toast="ayarAcilir" aria-label="' + tx('ayarlar') + '">' + ik('e', 'ayarlar', 48) + '</button></div>' +
      '<button type="button" class="cira-hit" data-cira="1" style="left:' + (w / 2 - r * 1.3) + 'px;top:' + (cy - r * 1.9) + 'px;width:' + r * 2.6 + 'px;height:' + r * 2.9 + 'px" aria-label="' + tx('cira') + ': ' + tx('kolAcilir') + '"></button>' +
      '<div class="isim an g0" style="top:' + isimTop + 'px"><b>' + tx('cira') + '</b>' + (kisa ? '' : '<small>' + ik('e', 'koleksiyon', 48) + tx('takim') + '</small>') + '</div>' +
      yan('sol g1', 12, y1, 'gunluk', '<i class="rozet">1</i>') + yan('sol g2', 12, y2, 'gorev', '', tx('gorev') + ' 1/3') +
      yan('sag g1', w - 12 - 64, y1, 'haftalik', '', tx('lig')) + yan('sag g2', w - 12 - 64, y2, 'koleksiyon') +
      '<button type="button" class="pass-serit panel an alttan g3" data-toast="girdi" data-ad="pass" style="position:absolute;left:24px;right:24px;top:' + pTop + 'px;height:' + pH + 'px;display:flex;align-items:center;gap:12px;padding:0 10px 0 8px;border-radius:16px">' +
      ik('e', 'pass', 48).replace('width="48" height="48"', 'width="' + (kisa ? 34 : 40) + '" height="' + (kisa ? 34 : 40) + '"') +
      '<span style="flex:1;display:flex;flex-direction:column;gap:5px;text-align:left"><span style="display:flex;justify-content:space-between;font:800 15px/18px Figtree,sans-serif"><span>' + tx('kis') + '</span><span class="tnum">12/30</span></span>' +
      '<span style="position:relative;height:8px;border-radius:4px;background:#130e22;border:2px solid #0b0714;overflow:hidden"><i style="position:absolute;left:0;top:0;bottom:0;width:40%;background:#ff7a2f"></i></span>' +
      (kisa ? '' : '<span style="font:800 12px/14px Figtree,sans-serif;color:#b7afc9">' + tx('sonraki') + '</span>') + '</span><canvas class="cv-odul" width="44" height="44" style="width:44px;height:44px;flex:none" aria-hidden="true"></canvas></button>' +
      '<button type="button" class="oyna an alttan g4" style="top:' + oTop + 'px" aria-label="' + tx('oyna') + ', ' + tx('bolum') + ' 34"><b>' + tx('OYNA') + '</b><small>' + tx('bolum') + ' ' + tx('bolumKisa') + '</small></button>' +
      '<nav class="alt an alttan g5" aria-label="Sekmeler">' + sekmeler('e', 'oyna') + '</nav><div class="toast" role="status"></div><div class="perde"></div></div>';
    var t = el(html);
    var cv = t.querySelector('canvas.cv'), cvO = t.querySelector('.cv-odul');
    var L = { karakter: 'cira', atki: '#2fb3a6', atkiSekil: 'pelerin', bas: 'bere' };
    var LB = { karakter: 'buz', atki: '#8fd6ff', atkiSekil: 'atki' };
    var gor = { x: 0, y: 0.15 }, darbe = -10;
    t._cira = function (tt) { darbe = tt; };
    t.addEventListener('pointermove', function (e) { var b = t.getBoundingClientRect(); gor.x = Math.max(-1, Math.min(1, (e.clientX - b.left - w / 2) / (w / 2))); gor.y = Math.max(-1, Math.min(1, (e.clientY - b.top - cy) / (h / 3))); });
    t.addEventListener('pointerleave', function () { gor.x = 0; gor.y = 0.15; });
    t._sahne = function (s, tt) {
      var c = S2.boyutla(cv, w, h), a = s.acilis(tt), b = s.basis(tt);
      var inis = S2.yay((a - 0.3) / 1.4), Ly = -r * 3 + (cy + r * 3) * inis;
      var sal = AZ ? 0 : 0.035 * Math.sin(tt * 1.1) + (tt - darbe < 1.6 ? 0.12 * Math.exp(-(tt - darbe) * 2.6) * Math.sin((tt - darbe) * 11) : 0);
      var bak = { x: gor.x * 0.9, y: gor.y * 0.9 };
      if (b != null) { bak = { x: 0, y: 1 }; Ly -= (cy + r * 4) * S2.kolay((b - 0.35) / 0.6); }
      var nef = AZ ? 0 : 1.6 * Math.sin(tt * 1.9);
      var ax = w / 2, ay = -12, x = ax + Math.sin(sal) * (Ly - ay), y = ay + Math.cos(sal) * (Ly - ay) + nef;
      var kirp = KIRP && !AZ && (S2.kirpar(tt, 1.2) || (a > 2.0 && a < 2.13));
      S2.cira(c, { ax: ax, ay: ay, x: x, y: y, r: r, t: tt, L: L, bak: bak, kirp: kirp, ipK: 3 });
      if (cvO) { var co = S2.boyutla(cvO, 44, 44); S2.cira(co, { ip: false, x: 22, y: 25, r: 11, t: tt, L: LB }); }
    };
    return t;
  }

  // ======================= F · KUYUNUN AĞZI =======================
  var KAYA_SOL = 'M0 40 C18 22 40 30 58 14 C80 0 104 16 122 10 C136 6 146 18 150 34 L156 120 L0 120 Z';
  var KAYA_SAG = 'M156 44 C140 26 120 34 104 18 C86 4 62 14 42 12 C26 10 14 22 8 38 L0 120 L156 120 Z';
  function telF(w, h) {
    var g = guvenli(h), kisa = h < 700, st = g.st, sb = g.sb;
    var cx = w / 2, my = kisa ? st + 84 : st + 108, rx = kisa ? w * 0.28 : w * 0.29, ry = rx * 0.42;
    var cyc = kisa ? Math.round(h * 0.40) : Math.round(h * 0.42), r = kisa ? 26 : 32;
    var tTop = cyc + r + (kisa ? 34 : 60), poolY = kisa ? 430 : 600, oH = kisa ? 88 : 104;
    var tabH = 58, kTop = h - sb - tabH - (kisa ? 92 : 104);
    var resimY = Math.round(my - 0.30 * (w * 1688 / 780));
    var yildiz = ''; for (var i = 0; i < 18; i++) { var a = (i * 137.5) % 360, rr = ((i * 53) % 100) / 100; yildiz += '<i class="yildiz" style="left:' + (50 + Math.cos(a) * 44 * rr).toFixed(1) + '%;top:' + (50 + Math.sin(a) * 40 * rr).toFixed(1) + '%;opacity:' + (0.35 + (i % 5) * 0.13).toFixed(2) + '"></i>'; }
    var tas = function (x, y, ad, say, alt) { return '<button type="button" class="tas an g4" style="left:' + x + 'px;top:' + y + 'px" data-toast="girdi" data-ad="' + ad + '" aria-label="' + tx(ad) + (say ? ' ' + say : '') + '">' + ik('f', ad, 48, ad === 'gunluk' ? null : 'edilgen') + (say ? '<i class="say">' + say + '</i>' : '') + '<span>' + (alt || tx(ad)) + '</span></button>'; };
    var html = '<div class="tel f' + (kisa ? ' kisa' : '') + '" style="--w:' + w + 'px;--h:' + h + 'px;--st:' + st + 'px;--sb:' + sb + 'px;--resimY:' + resimY + 'px" lang="' + DIL + '">' +
      '<div class="kat k-ic an g0"><div class="kuyu-ici"></div></div>' +
      '<div class="kat k-agiz an g1"><div class="agiz" style="left:' + (cx - rx) + 'px;top:' + (my - ry) + 'px;width:' + rx * 2 + 'px;height:' + ry * 2 + 'px"><i class="ay"></i>' + yildiz + '</div>' +
      '<svg class="agiz-tas" style="left:' + (cx - rx - 14) + 'px;top:' + (my - ry - 14) + 'px" width="' + (rx * 2 + 28) + '" height="' + (ry * 2 + 28) + '" aria-hidden="true"><ellipse cx="' + (rx + 14) + '" cy="' + (ry + 14) + '" rx="' + (rx + 6) + '" ry="' + (ry + 6) + '" fill="none" stroke="#05070d" stroke-width="15"/>' +
      '<ellipse cx="' + (rx + 14) + '" cy="' + (ry + 14) + '" rx="' + (rx + 6) + '" ry="' + (ry + 6) + '" fill="none" stroke="#141b2a" stroke-width="10" stroke-dasharray="22 2 15 2 27 2 9 2"/>' +
      '<path d="M' + 10 + ' ' + (ry + 14) + 'A' + (rx + 4) + ' ' + (ry + 4) + ' 0 0 1 ' + (rx + 14) + ' 10" fill="none" stroke="rgba(200,220,255,.35)" stroke-width="1.2"/></svg></div>' +
      '<canvas class="cv"></canvas>' +
      '<div class="kat k-sis"><div class="sis s1" style="top:' + (poolY - 60) + 'px"></div><div class="sis s2" style="top:' + (kTop - 40) + 'px;opacity:.8"></div></div>' +
      '<div class="kat k-kaya an alttan g4"><svg class="kaya" style="left:-6px;top:' + kTop + 'px" width="156" height="' + (h - kTop) + '" viewBox="0 0 156 120" preserveAspectRatio="none" aria-hidden="true"><path d="' + KAYA_SOL + '" fill="#04060c"/><path d="M0 40 C18 22 40 30 58 14 C80 0 104 16 122 10" fill="none" stroke="rgba(190,210,245,.28)" stroke-width="1.2" vector-effect="non-scaling-stroke"/></svg>' +
      '<svg class="kaya" style="right:-6px;top:' + kTop + 'px" width="156" height="' + (h - kTop) + '" viewBox="0 0 156 120" preserveAspectRatio="none" aria-hidden="true"><path d="' + KAYA_SAG + '" fill="#04060c"/><path d="M104 18 C86 4 62 14 42 12 C26 10 14 22 8 38" fill="none" stroke="rgba(190,210,245,.18)" stroke-width="1.2" vector-effect="non-scaling-stroke"/></svg></div>' +
      durumCubugu() +
      '<div class="ust an g5"><span class="para cam"><button type="button" data-toast="marketAcilir" aria-label="' + tx('ates') + ' ' + tx('ates1') + '" style="min-height:44px"><span>' + ik('f', 'ates', 48) + '<span class="tnum">' + tx('ates1') + '</span></span></button>' +
      '<button type="button" data-toast="marketAcilir" aria-label="' + tx('altin') + ' 35" style="min-height:44px"><span>' + ik('f', 'altin', 48) + '<span class="tnum">35</span></span></button></span>' +
      '<button type="button" class="ayar cam" data-toast="ayarAcilir" aria-label="' + tx('ayarlar') + '">' + ik('f', 'ayarlar', 48, 'edilgen') + '</button></div>' +
      '<div class="baslik an g3" style="top:' + tTop + 'px"><div class="kas">' + tx('kas') + ' · ' + tx('bolum') + ' 34</div><div class="ad">' + tx('ad') + '</div></div>' +
      '<button type="button" class="oyna an g3" style="top:' + (poolY - oH / 2) + 'px" aria-label="' + tx('oyna') + ', ' + tx('bolum') + ' 34"><i class="isik-havuz"></i><i class="isik-cekirdek"></i><b>' + tx('OYNA') + '</b><small>' + tx('inis') + '</small></button>' +
      tas(14, kTop + 14, 'gunluk', '1') + tas(72, kTop + 34, 'haftalik', '', tx('lig')) + tas(w - 72 - 56, kTop + 34, 'gorev', '', '1/3') + tas(w - 14 - 56, kTop + 14, 'pass', '', '12/30') +
      '<nav class="alt cam an g5" aria-label="Sekmeler">' + sekmeler('f', 'oyna') + '</nav><div class="toast" role="status"></div><div class="perde"></div></div>';
    var t = el(html);
    var cv = t.querySelector('canvas.cv');
    var katlar = [[t.querySelector('.k-agiz'), 0.12], [t.querySelector('.k-ic'), 0.3], [t.querySelector('.k-sis'), 0.65], [t.querySelector('.k-kaya'), 1.0]];
    var hedef = { x: 0, y: 0 }, poz = { x: 0, y: 0 };
    t.addEventListener('pointermove', function (e) { var b = t.getBoundingClientRect(); hedef.x = (e.clientX - b.left) / w * 2 - 1; hedef.y = (e.clientY - b.top) / h * 2 - 1; });
    t.addEventListener('pointerleave', function () { hedef.x = 0; hedef.y = 0; });
    var toz = []; for (var k = 0; k < (kisa ? 26 : 40); k++) toz.push({ u: Math.random(), v: Math.random(), s: 0.5 + Math.random() * 1.4, f: Math.random() * 6.28, h: 0.004 + Math.random() * 0.01 });
    var bocek = []; for (var j = 0; j < 5; j++) bocek.push({ x: 0.15 + Math.random() * 0.7, y: 0.5 + Math.random() * 0.3, f: Math.random() * 6.28 });
    t._sahne = function (s, tt) {
      var c = S2.boyutla(cv, w, h), a = s.acilis(tt), b = s.basis(tt);
      if (!AZ) { poz.x += (hedef.x + 0.25 * Math.sin(tt * 0.21) - poz.x) * 0.05; poz.y += (hedef.y + 0.2 * Math.cos(tt * 0.17) - poz.y) * 0.05; }
      var dus = b != null ? S2.kolay((b - 0.55) / 0.9) : 0;
      katlar.forEach(function (q) { if (q[0]) q[0].style.transform = 'translate3d(' + (-poz.x * 10 * q[1]).toFixed(2) + 'px,' + (-poz.y * 8 * q[1] - dus * 160 * q[1]).toFixed(2) + 'px,0)'; });
      var ox = -poz.x * 10 * 0.45, oy = -poz.y * 8 * 0.45 - dus * 160 * 0.45;
      // ışık huzmesi: ağızdan ışık havuzuna
      var ia = S2.kolay((a - 0.9) / 1.0) * (b != null ? 1 + 0.8 * S2.kolay(b / 0.4) : 1);
      if (ia > 0) {
        c.save(); c.globalCompositeOperation = 'screen';
        var ox2 = -poz.x * 10 * 0.3, oy2 = -poz.y * 8 * 0.3 - dus * 48;
        for (var n = 0; n < 3; n++) {
          var gen = [0.62, 0.42, 0.24][n], ust = [0.7, 0.5, 0.3][n], al = [0.10, 0.10, 0.12][n] * ia * (0.85 + 0.15 * Math.sin(tt * (0.7 + n * 0.3) + n));
          var gr = c.createLinearGradient(0, my, 0, poolY + 40);
          gr.addColorStop(0, 'rgba(255,240,210,' + (al * 1.6).toFixed(3) + ')'); gr.addColorStop(0.7, 'rgba(255,214,150,' + al.toFixed(3) + ')'); gr.addColorStop(1, 'rgba(255,200,120,0)');
          c.fillStyle = gr; c.beginPath();
          c.moveTo(cx - rx * ust + ox2, my + oy2); c.lineTo(cx + rx * ust + ox2, my + oy2); c.lineTo(cx + w * gen * 0.5 + ox, poolY + 40 + oy); c.lineTo(cx - w * gen * 0.5 + ox, poolY + 40 + oy); c.closePath(); c.fill();
        }
        // toz zerreleri (huzmenin içinde)
        for (var p = 0; p < toz.length; p++) {
          var z = toz[p]; if (!AZ) { z.v += z.h * 0.016 * 6; if (z.v > 1) { z.v = 0; z.u = Math.random(); } }
          var yy = my + (poolY - my) * z.v, gw = rx * 0.6 + (w * 0.45 - rx * 0.6) * z.v, xx = cx + (z.u - 0.5) * gw + Math.sin(tt * 0.6 + z.f) * 6;
          c.fillStyle = 'rgba(255,236,200,' + (ia * (0.25 + 0.35 * (0.5 + 0.5 * Math.sin(tt * 1.7 + z.f)))).toFixed(3) + ')';
          c.beginPath(); c.arc(xx + ox, yy + oy, z.s, 0, 6.29); c.fill();
        }
        c.restore();
      }
      // ateşböcekleri (kuyunun alt yarısında)
      for (var q = 0; q < bocek.length; q++) {
        var bo = bocek[q], bx = bo.x * w + Math.sin(tt * 0.5 + bo.f) * 18 + ox * 1.3, by = bo.y * h + Math.cos(tt * 0.4 + bo.f) * 12 + oy * 1.3, ba = (0.4 + 0.6 * Math.max(0, Math.sin(tt * 1.3 + bo.f))) * S2.kolay((a - 1.6) / 1);
        var gg = c.createRadialGradient(bx, by, 0, bx, by, 10); gg.addColorStop(0, 'rgba(232,242,124,' + (0.55 * ba).toFixed(3) + ')'); gg.addColorStop(1, 'rgba(232,242,124,0)');
        c.fillStyle = gg; c.fillRect(bx - 10, by - 10, 20, 20); c.fillStyle = 'rgba(251,255,216,' + ba.toFixed(3) + ')'; c.beginPath(); c.arc(bx, by, 1.4, 0, 6.29); c.fill();
      }
      // Çıra: ağzın ortasından iple iner
      var inis = S2.yay((a - 1.0) / 1.5), Ly = my + (cyc - my) * inis;
      var cAlfa = 1;
      if (b != null) { Ly += (poolY - cyc) * S2.kolay((b - 0.2) / 0.55); cAlfa = 1 - S2.kolay((b - 0.55) / 0.3); }
      var sal = AZ ? 0 : 0.03 * Math.sin(tt * 0.9);
      var axx = cx - poz.x * 10 * 0.12, ayy = my - poz.y * 8 * 0.12 - dus * 160 * 0.12;
      var x = axx + Math.sin(sal) * (Ly - my) + ox * 0.6, y = ayy + Math.cos(sal) * (Ly - my) + oy * 0.4 + (AZ ? 0 : 1.2 * Math.sin(tt * 1.8));
      if (a > 0.95 && cAlfa > 0) { c.save(); c.globalAlpha = cAlfa; S2.cira(c, { ax: axx, ay: ayy + ry * 0.2, x: x, y: y, r: r, t: tt, bak: { x: 0, y: 0.6 }, kirp: KIRP && !AZ && S2.kirpar(tt, 2.1), ip: 'rgba(233,220,192,.85)', ipK: 1.6 }); c.restore(); }
    };
    return t;
  }

  // ======================= ortak: açılış, basış, dokunma =======================
  var TELLER = [];
  function kur(t) {
    var s = { t0: SON ? -1000 : null, tb: null, el: t };
    s.acilis = function (tt) { if (s.t0 == null) s.t0 = tt; return tt - s.t0; };
    s.basis = function (tt) { if (s.tb == null) return null; if (s.tb === 'simdi') s.tb = tt; return tt - s.tb; };
    s.ciz = function (tt) { t._sahne(s, tt); };
    t._s = s;
    s.oynat = function () {
      t.classList.remove('acik', 'basildi'); s.tb = null;
      if (SON || AZ) { t.classList.add('son', 'acik'); s.t0 = -1000; return; }
      s.t0 = null; void t.offsetWidth; requestAnimationFrame(function () { requestAnimationFrame(function () { t.classList.add('acik'); }); });
    };
    var toast = t.querySelector('.toast'), tz = 0;
    function goster(m) { toast.textContent = m; toast.classList.add('gor'); clearTimeout(tz); tz = setTimeout(function () { toast.classList.remove('gor'); }, 1300); }
    t.addEventListener('click', function (e) {
      var o = e.target.closest('.oyna');
      if (o) {
        if (t.classList.contains('basildi')) return;
        t.classList.add('basildi'); s.tb = 'simdi';
        setTimeout(function () { s.oynat(); }, AZ ? 600 : 2300);
        return;
      }
      var b = e.target.closest('[data-toast],[data-git],[data-cira]');
      if (!b) return;
      if (b.dataset.cira) { if (t._cira) t._cira(performance.now() / 1000); goster(tx('kolAcilir')); return; }
      if (b.dataset.git) { goster(tx('sekme', { s: tx(b.dataset.git === 'oyna' ? 'oyna' : b.dataset.git) })); return; }
      if (b.dataset.toast === 'girdi') goster(tx('girdi', { s: tx(b.dataset.ad === 'koleksiyon' ? 'koleksiyon' : b.dataset.ad) })); else goster(tx(b.dataset.toast));
    });
    S2.ekle(s); TELLER.push(s);
    return t;
  }
  function tel(yon, w, h) { return kur(yon === 'd' ? telD(w, h) : yon === 'e' ? telE(w, h) : telF(w, h)); }

  // ======================= pano parçaları =======================
  function ikonPano(yon) {
    var b = '<div class="ikonpano ' + yon + '">';
    [48, 24].forEach(function (boy) {
      b += '<div class="boy-baslik">' + boy + ' px' + (boy === 24 ? ' (24 px için ayrı kalınlık; gerekenlerde sadeleşmiş çizim)' : '') + '</div><div class="ik-satir">';
      I.ADLAR.forEach(function (a) { b += '<div class="ik-hucre">' + ik(yon, a, boy) + '<span>' + I.ETIKET[DIL][a] + '</span></div>'; });
      b += '</div>';
    });
    if (yon === 'f') { b += '<div class="boy-baslik">24 px edilgen (seçili olmayan sekme, ikincil giriş)</div><div class="ik-satir">'; I.ADLAR.forEach(function (a) { b += '<div class="ik-hucre">' + ik('f', a, 24, 'edilgen') + '</div>'; }); b += '</div>'; }
    if (yon === 'd') { b += '<div class="boy-baslik">24 px vurgu zemininde (OYNA düğmesi içi)</div><div class="ik-satir" style="background:#d64a12;color:#fff;border-radius:10px;padding:6px 0">'; I.ADLAR.forEach(function (a) { b += '<div class="ik-hucre" style="--d-isik:#fff">' + ik('d', a, 24) + '</div>'; }); b += '</div>'; }
    return b + '</div>';
  }
  function dugmePano(yon) {
    var lab = yon === 'e' || yon === 'f' ? tx('OYNA') : tx('oyna');
    var icD = yon === 'd' ? ik('d', 'oyna', 24) : '';
    var dur = [
      ['normal', '', icD + lab, ''],
      ['basili', ' bas', icD + lab, yon === 'd' ? '2 px iner, ton koyulaşır, gölge daralır' : yon === 'e' ? 'taban çöker: 5 px iner' : 'ışık çekirdeği parlar, 1 px iner'],
      ['kapali', ' kapali', (yon === 'd' ? ik('d', 'oyna', 24) : '') + lab, tx('kilit')],
      ['yuk', ' yuk', yon === 'e' ? '<span class="sarkac" aria-hidden="true"></span>' + tx('hazir') : tx('hazir'), yon === 'd' ? 'ip çizgisi alttan akar' : yon === 'e' ? 'iple sallanan Çıra (dönme yok)' : 'ışık soldan sağa süzülür']
    ];
    var b = '<div class="dugmepano ' + yon + '">';
    dur.forEach(function (d) { b += '<div class="db"><span>' + tx(d[0]) + '</span><button type="button" class="dg ' + yon + d[1] + '"' + (d[0] === 'kapali' ? ' aria-disabled="true"' : '') + (d[0] === 'yuk' ? ' aria-busy="true"' : '') + '>' + d[2] + '</button><small class="dg-not">' + (d[3] || '&nbsp;') + '</small></div>'; });
    return b + '</div>';
  }

  var YON = {
    d: { ad: 'Yön D · Sade', ozet: 'Az öge, büyük boşluk, güçlü tipografi. Kireç zemin, mürekkep yazı, tek vurgu (kor). Bölüm numarası ekranın kahramanı; Çıra kuyuya açılan kemer pencerede iple asılı; dört günlük giriş tek ince şeritte.' },
    e: { ad: 'Yön E · Çıra sahnede', ozet: 'Karakter merkezli. Çıra ekranın ~%40\'ı (ip ve hale ile), giydiği kış kulaklığıyla; nefes alır, göz kırpar, ipte salınır, parmağı izler. Çıra\'ya dokunmak Koleksiyon\'u açar. Yan girişler çevresinde, az ve küçük; Pass şeridi Çıra\'nın hemen altında.' },
    f: { ad: 'Yön F · Kuyunun ağzı', ozet: 'Masalsı ve atmosferik. Kuyunun içinden yukarı, ağza bakıyoruz: arkada gerçek oyun sahnesi, önde kaya siluetleri, ortada iple inen Çıra. Ağızdan ışık iner; OYNA ışığın düştüğü havuzun kendisi. Arayüz ince cam ve duman.' }
  };
  var KURAL = {
    d: 'İkon kuralı: her ikon, bir ucu kanca kıvrımıyla biten tek kesintisiz ip çizgisidir; dolgu yok, en çok bir dolu nokta (ışık ya da göz).',
    e: 'İkon kuralı: her ikon oyundaki halkaya asılı (ya da tutunan) tek dolu nesnedir; tek koyu kontur, ışık sol üstten, gölge yok.',
    f: 'İkon kuralı: her ikonun dış silüeti Çıra\'nın alev damlasıdır; nesne damlanın içine boşluk olarak oyulur, ışık damlanın içinden gelir.'
  };

  function cerceveli(t, alt) { var c = document.createElement('div'); c.className = 'cer'; var f = document.createElement('div'); f.className = 'cerceve'; f.appendChild(t); c.appendChild(f); if (alt) c.insertAdjacentHTML('beforeend', '<small>' + alt + '</small>'); return c; }

  function panoKur() {
    var kok = document.getElementById('pano');
    var parca = Q.get('parca'), yon = Q.get('yon') || 'd', w = +(Q.get('w') || 390), h = +(Q.get('h') || 844);
    if (parca) {
      document.body.classList.add('yalniz');
      if (parca === 'tel') { var t = tel(yon, w, h); if (Q.get('cerceve') === '1') kok.appendChild(cerceveli(t)); else kok.appendChild(t); }
      else if (parca === 'ikon') kok.innerHTML = '<div style="width:' + (Q.get('gen') || 620) + 'px;padding:16px;background:#1d1d21">' + ikonPano(yon) + '</div>';
      else if (parca === 'dugme') kok.innerHTML = '<div style="width:460px;padding:16px;background:#1d1d21">' + dugmePano(yon) + '</div>';
      else if (parca === 'karsilastir') {
        var s = document.createElement('div'); s.style.cssText = 'display:flex;gap:24px;padding:24px;background:#1d1d21;width:max-content';
        ['d', 'e', 'f'].forEach(function (y) { var c = cerceveli(tel(y, 390, 844), YON[y].ad); c.querySelector(':scope > small').style.cssText = 'font:700 16px Figtree,sans-serif;color:#ddd'; s.appendChild(c); });
        kok.appendChild(s);
      }
      TELLER.forEach(function (s) { s.oynat(); });
      return;
    }
    // tam pano
    var k = document.createElement('section'); k.className = 'bolum'; k.style.borderTop = '0'; k.style.marginTop = '24px';
    k.innerHTML = '<h2>Üç ana ekran yan yana (390×844)</h2><p class="ozet">Üç ayrı iskelet: D tipografi + kemer pencere, E sahnedeki karakter, F katmanlı kuyu. Dokun, bas, OYNA\'ya bas.</p>';
    var sr = document.createElement('div'); sr.className = 'sira';
    ['d', 'e', 'f'].forEach(function (y) { sr.appendChild(cerceveli(tel(y, 390, 844), YON[y].ad)); });
    k.appendChild(sr); kok.appendChild(k);
    ['d', 'e', 'f'].forEach(function (y) {
      var b = document.createElement('section'); b.className = 'bolum'; b.id = 'yon-' + y;
      b.innerHTML = '<h2>' + YON[y].ad + '</h2><p class="ozet">' + YON[y].ozet + '</p><p class="kural">' + KURAL[y] + '</p>';
      var s = document.createElement('div'); s.className = 'sira';
      var t1 = tel(y, 390, 844), t2 = tel(y, 360, 640);
      s.appendChild(cerceveli(t1, '390 × 844')); s.appendChild(cerceveli(t2, '360 × 640'));
      var yan = document.createElement('div'); yan.className = 'yan-sutun';
      yan.innerHTML = '<div class="kutu"><h3>Hareket</h3><p class="not-kucuk" style="margin:0 0 12px">Açılış 3–4 sn; OYNA\'ya basınca geçiş. Büyüme ya da yakınlaşma yok; yalnız kayma, salınım, saydamlık. Hareket azaltma açıksa son durum doğrudan gelir.</p><button type="button" class="yeniden">Açılışı yeniden oynat</button></div>' +
        '<div class="kutu"><h3>Çekirdek ikon takımı · 48 ve 24 px</h3>' + ikonPano(y) + '</div><div class="kutu"><h3>Birincil düğme · 4 durum</h3>' + dugmePano(y) + '</div>';
      yan.querySelector('.yeniden').addEventListener('click', function () { t1._s.oynat(); t2._s.oynat(); });
      s.appendChild(yan); b.appendChild(s); kok.appendChild(b);
    });
    TELLER.forEach(function (s) { s.oynat(); });
  }

  S2.hazir().then(function (kaynak) {
    var not = document.getElementById('kaynakNot'); if (not) not.textContent = 'Çıra çizimi: js/karakter.js + ' + kaynak + '.';
    panoKur(); S2.baslat();
    document.documentElement.dataset.hazir = '1';
    window.Pano2 = { yeniden: function () { TELLER.forEach(function (s) { s.oynat(); }); }, bas: function (i) { var o = document.querySelectorAll('.tel .oyna')[i || 0]; if (o) o.click(); } };
  });
  var yb = document.getElementById('hepsiYeniden'); if (yb) yb.addEventListener('click', function () { TELLER.forEach(function (s) { s.oynat(); }); });
})();
