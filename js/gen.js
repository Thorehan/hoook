/* Kuyu — prosedürel kuyu üretici. Tarayıcıda window.KuyuGen, Node'da module.exports.

   Önce her zaman ulaşılabilir bir "ana yol" kurulur: her düğüm (halka ya da ahşap duvar paneli)
   bir öncekinin asılma noktasından menzil içinde. Engeller (diken, taş çıkıntı) sonra eklenir ve
   ana yolun çevresinde bir koridoru boş bırakmak zorundadır. Böylece her bölüm ve sonsuz kuyunun
   her metresi çözülebilir kalır; tools/bot.js bunu gerçek fizikle dener.

   createLevel(n)   n >= 7 için sabit bir bölüm (aynı n hep aynı bölümü verir)
   createEndless(seed)  sonsuz koşu: kuyu oyuncu tırmandıkça yukarı doğru üretilir
*/
(function (root) {
  'use strict';
  var W = 360, WL = 16, WR = 344, MIN = 24, REACH = 258;
  // Şimdilik zorluk yok: diken ve taş çıkıntı üretilmez, tek tehlike alttan yükselen su.
  // Engelleri geri açmak için true yapın (koridor kuralları duruyor).
  var HAZARDS = false;

  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  // Görev 106-B: kuyu her tarayıcıda aynı üretilsin. hypot: Chrome'un Math.hypot'uyla aynı adımlar (büyüğe bölüp toplama), sonuç bit bit aynı;
  // atan2Der: iki yönün açısı (derece), yalnız + − × ÷. İkisi de tarayıcının kendi hesabını kullanmaz.
  function hypot(a, b) {
    a = Math.abs(a); b = Math.abs(b); var m = a > b ? a : b; if (!(m > 0)) return m;
    var n = a / m, t = n * n; n = b / m; return Math.sqrt(t + n * n) * m;
  }
  function atan2Der(y, x) {
    var a = Math.abs(y), b = Math.abs(x), ters = a > b, z = Math.max(a, b) ? Math.min(a, b) / Math.max(a, b) : 0, ek = z > 0.4142135623730951, w, r = 0, i;
    if (ek) z = (z - 1) / (z + 1);
    w = z * z; for (i = 41; i > 0; i -= 2) r = 1 / i - w * r;
    r = r * z * 57.29577951308232 + (ek ? 45 : 0); if (ters) r = 90 - r; if (x < 0) r = 180 - r;
    return y < 0 ? -r : r;
  }
  // −75°…75°, 15° arayla sin ve cos (sarkaç payı denetimi)
  var YAY_SIN = [-0.9659258262890683, -0.8660254037844386, -0.7071067811865475, -0.49999999999999994, -0.25881904510252074, 0, 0.25881904510252074, 0.49999999999999994, 0.7071067811865475, 0.8660254037844386, 0.9659258262890683];
  var YAY_COS = [0.25881904510252074, 0.5000000000000001, 0.7071067811865476, 0.8660254037844387, 0.9659258262890683, 1, 0.9659258262890683, 0.8660254037844387, 0.7071067811865476, 0.5000000000000001, 0.25881904510252074];
  function dist(a, b) { return hypot(a.x - b.x, a.y - b.y); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  // Düğümün tutunma noktası ve oyuncunun asılı kalacağı yaklaşık yer
  function target(n) { return n.kind === 'panelL' ? { x: WL + 10, y: n.y } : n.kind === 'panelR' ? { x: WR - 10, y: n.y } : { x: n.x, y: n.y }; }
  function hangOf(n) {
    if (n.kind === 'panelL') return { x: WL + 10 + 12, y: n.y + 20 };
    if (n.kind === 'panelR') return { x: WR - 10 - 12, y: n.y + 20 };
    if (n.makara) return { x: n.x, y: n.y - n.makara + MIN }; // v0.99.57: Hikâye makara düğümü; sıradaki düğüm rayın tepesinden
    return { x: n.x, y: n.y + MIN };
  }

  function nextNode(r, hp, diff, prevKind) {
    for (var tries = 0; tries < 60; tries++) {
      var dy = lerp(165, 232, diff) + (r() - 0.5) * 36;
      var roll = r(), panelP = 0.07 + 0.1 * diff, kind = 'ring', tx;
      if (roll < panelP && hp.x > 140 && prevKind !== 'panelL') { kind = 'panelL'; tx = WL + 10; }
      else if (roll > 1 - panelP && hp.x < 220 && prevKind !== 'panelR') { kind = 'panelR'; tx = WR - 10; }
      else {
        var dir = hp.x < 110 ? 1 : hp.x > 250 ? -1 : (r() < 0.5 ? -1 : 1);
        tx = clamp(hp.x + dir * (60 + r() * 130), 56, 304);
      }
      var ty = hp.y - dy, d = dist(hp, { x: tx, y: ty });
      if (d >= 150 && d <= REACH) return { kind: kind, x: tx, y: ty };
    }
    return { kind: 'ring', x: clamp(hp.x + (hp.x < 180 ? 70 : -70), 60, 300), y: hp.y - 185 };
  }

  // Bir dikdörtgenin bir doğru parçasına en yakın uzaklığı (örnekleyerek)
  function rectSegDist(rc, a, b) {
    var best = 1e9;
    for (var i = 0; i <= 24; i++) {
      var t = i / 24, x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t;
      var cx = clamp(x, rc.x, rc.x + rc.w), cy = clamp(y, rc.y, rc.y + rc.h);
      var d = hypot(x - cx, y - cy);
      if (d < best) best = d;
    }
    return best;
  }
  function rectPointDist(rc, p) {
    var cx = clamp(p.x, rc.x, rc.x + rc.w), cy = clamp(p.y, rc.y, rc.y + rc.h);
    return hypot(p.x - cx, p.y - cy);
  }

  // Ana yol: önceki asılma noktasından sonraki tutunma noktasına giden parçalar. Akışla oynayan
  // oyuncu ipi erken bırakıp halkanın ötesine fırlar ve doğrudan bir halkadan diğerine savrulur;
  // bu yüzden koridor şunları da kapsar: tutunma noktasının ötesine uzanan fırlama payı ve
  // ardışık tutunma noktaları arası.
  function corridor(segs, anchors) {
    var out = segs.slice();
    segs.forEach(function (sg) {
      var a = sg[0], t = sg[1], d = dist(a, t) || 1;
      out.push([t, { x: clamp(t.x + (t.x - a.x) / d * 110, WL, WR), y: t.y + (t.y - a.y) / d * 110 }]);
    });
    for (var i = 1; i < anchors.length; i++) out.push([anchors[i - 1], anchors[i]]);
    return out;
  }
  function clearOfPath(rc, segs, anchors, gap) {
    var all = corridor(segs, anchors);
    for (var i = 0; i < all.length; i++) if (rectSegDist(rc, all[i][0], all[i][1]) < gap) return false;
    for (var j = 0; j < anchors.length; j++) {
      var a = anchors[j];
      if (rectPointDist(rc, a) < gap + 40) return false;
      // sarkaç payı: halkanın altında ip boyu kadar savrulma yayı
      if (rc.type === 'k') {
        for (var th = -75; th <= 75; th += 15) {
          var ts = YAY_SIN[(th + 75) / 15], tc = YAY_COS[(th + 75) / 15];
          for (var L = 60; L <= 150; L += 45) {
            if (rectPointDist(rc, { x: a.x + ts * L, y: a.y + tc * L }) < 26) return false;
          }
        }
      }
    }
    return true;
  }

  // Bir yükseklik bandına engel ekle.
  function addHazards(r, out, diff, yTop, yBottom, segs, anchors, panels) {
    if (!HAZARDS) return;
    var count = Math.floor(diff * 2.6 + r() * 1.4);
    for (var k = 0; k < count; k++) {
      for (var tries = 0; tries < 14; tries++) {
        var roll = r(), rc;
        var y = lerp(yTop, yBottom, r());
        if (roll < 0.42) { // diken blok
          var w = 36 + Math.floor(r() * 50);
          rc = { x: clamp(40 + r() * (W - 80 - w), 30, W - 30 - w), y: y, w: w, h: 16, type: 'k', dir: r() < 0.5 ? 'u' : 'd' };
        } else if (roll < 0.72) { // taş çıkıntı (kancayı tutmaz)
          var w2 = 46 + Math.floor(r() * 70), left = r() < 0.5;
          rc = { x: left ? WL : WR - w2, y: y, w: w2, h: 14, type: 's' };
        } else { // duvar dikeni
          var h = 70 + Math.floor(r() * 110), leftW = r() < 0.5;
          rc = { x: leftW ? WL : WR - 14, y: y, w: 14, h: h, type: 'k', dir: leftW ? 'r' : 'l' };
          var hitsPanel = panels.some(function (p) { return p.x === (leftW ? WL : WR - 10) && p.y < rc.y + rc.h + 30 && p.y + p.h > rc.y - 30; });
          if (hitsPanel) continue;
        }
        if (clearOfPath(rc, segs, anchors, rc.type === 'k' ? 46 : 30) && !overlapsAny(rc, out.rects)) { out.rects.push(rc); break; }
      }
    }
  }
  function overlapsAny(rc, rects) {
    return rects.some(function (o) { return o.type !== 'wall' && rc.x < o.x + o.w + 12 && rc.x + rc.w > o.x - 12 && rc.y < o.y + o.h + 12 && rc.y + rc.h > o.y - 12; });
  }

  // Bir düğümü sahneye yerleştir.
  function placeNode(out, n) {
    if (n.kind === 'ring') out.rings.push({ x: n.x, y: n.y });
    else {
      var rc = { x: n.kind === 'panelL' ? WL : WR - 10, y: n.y - 55, w: 10, h: 110, type: 'w' };
      out.rects.push(rc); out.panels.push(rc);
    }
  }

  // ---------- ateşböceği halkaları ----------
  // Ana yoldaki bir tutunma noktasının (t) alternatifi: önceki asılma noktasından (from) ulaşılır,
  // kendisinden sonraki hedefe (next) de ulaşılır. Oyuncu ister bu halkaya gider (ateşböceğini alır),
  // ister ana halkaya gider (es geçer). Hiçbiri olmazsa null.
  function ffAlternative(r, from, t, next, rings) {
    var tries = [];
    var mx = 2 * from.x - t.x;            // önceki noktaya göre karşı taraf
    [0, 30, -30, 60, -60].forEach(function (ox) { [0, 25, -25].forEach(function (oy) { tries.push({ x: mx + ox, y: t.y + oy }); }); });
    // karşı taraf olmuyorsa aynı tarafta, ana halkanın biraz yanında
    [-90, 90, -120, 120].forEach(function (ox) { tries.push({ x: t.x + ox, y: t.y + 10 }); });
    for (var i = 0; i < tries.length; i++) {
      var c = { x: clamp(tries[i].x, 56, 304), y: tries[i].y };
      var d1 = dist(from, c);
      if (d1 < 120 || d1 > REACH) continue;
      if (dist(c, t) < 80) continue;
      if (next && dist({ x: c.x, y: c.y + MIN }, next) > REACH - 8) continue;
      var crowded = rings.some(function (rg) { return hypot(rg.x - c.x, rg.y - c.y) < 70; });
      if (crowded) continue;
      return { x: Math.round(c.x), y: Math.round(c.y) };
    }
    return null;
  }

  // ---------- rüzgâr şeritleri ----------
  // Yolun üstünde, bir asılma noktasından (from) sıradaki hedefe (to) giden hattın %40'ında yatay şerit.
  // Yalnızca karar noktası olmayan adımlara konur (yol tek, oyuncu oradan geçer). Rastgele sayı kullanmaz:
  // mevcut bölümler, adları ve Günlük Kuyu tohumları değişmez.
  var GATE_FR = 0.4;
  function gateOn(from, to, rings) {
    var g = { x: Math.round(lerp(from.x, to.x, GATE_FR)), y: Math.round(lerp(from.y, to.y, GATE_FR)) };
    if (rings.some(function (rg) { return hypot(rg.x - g.x, rg.y - g.y) < 50; })) return null;
    return g;
  }

  // ---------- geçit çiftleri ----------
  // Giriş (A) bir düğümün alternatifi, çıkış (B) iki düğüm yukarıdaki düğümün alternatifi: girene kestirme.
  // ffAlternative rastgele sayı kullanmaz; mevcut bölümler değişmez.
  var PORTAL_SKIP = 2;
  function portalPair(fromA, tA, nextA, fromB, tB, nextB, rings) {
    var A = ffAlternative(null, fromA, tA, nextA, rings);
    if (!A) return null;
    var B = ffAlternative(null, fromB, tB, nextB, rings.concat([A]));
    if (!B || B.y > A.y - 250) return null;
    return { a: A, b: B };
  }

  // ---------- yay halkaları ----------
  // Ana yoldaki bazı halkalar yay olur: ulaşınca seni okun yönüne fırlatır. Ok sıradaki hedefe bakar
  // (dikeyden en çok 40°). Karar noktası olmayan halkalar, en az 4 adım arayla; rastgele sayı kullanmaz.
  var YAY_GAP = 4;
  function yayAngle(from, to) {
    var a = atan2Der(to.x - from.x, from.y - to.y);
    return Math.round(clamp(a, -40, 40));
  }

  // ---------- sarkaç halkalar ----------
  // Ana yoldaki bazı halkalar zincirde sallanır. Duvara değmesin diye yalnızca ortadakiler (x 100–260),
  // karar noktası, yay ve geçit olmayanlar, en az 5 adım arayla. Rastgele sayı kullanmaz.
  var SARKAC_GAP = 5;
  function swingOk(n) { return n.kind === 'ring' && n.x >= 100 && n.x <= 260; }

  // ---------- yol ayrımı: fırlatma yolu ----------
  // Karar noktasında (from) ana hedefin (t) karşı tarafında turuncu oklu bir halka (B1). Ondan sonraki halka (B2)
  // asılıyken menzil dışında, yalnızca akışla ipi erken bırakıp fırlayınca ulaşılır; B2 ana yolda en az bir
  // düğüm atlatıp ana yola (nodes[k]) bağlanır. Akışı olmayan B1'den ana yolun sıradakine döner (ffAlternative
  // bunu garanti eder); sıkışma yok. Rastgele sayı kullanmaz ve en son eklenir: mevcut yerleşim değişmez.
  var DAL_ASILI = 340, DAL_MENZIL = 240;
  // Motor varsa B1'den akışla fırlayışın gerçek uçuş yolu çıkarılır (deterministik): karar noktasında asılıyken B1'e
  // atıl, ip halkaya 50 birim kala bırak, 1,2 sn uç. B2 bu yolun bir noktasından menzilde olmalı.
  function ucusYolu(from, b1, kala) {
    var E = (typeof root !== 'undefined' && root.KuyuEngine) || (typeof require === 'function' ? require('./engine.js') : null);
    if (!E) return null;
    var s = E.createSim({ start: [from.x, from.y], rects: [], rings: [[b1.x, b1.y]], firlat: null, hiz2: false }); // v0.99.72: üretici denetimi fırlatma denemesini (FIRLAT) hiç kullanmaz
    s.p.px = s.p.x; s.p.py = s.p.y;
    E.press(s, b1.x, b1.y);
    for (var k = 0; k < 120 && !(s.rope && !s.hook); k++) E.step(s);
    if (!s.rope) return null;
    for (k = 0; k < 150 && s.rope.len > E.CFG.MIN_LEN + kala; k++) E.step(s);
    E.release(s);
    var yol = [];
    for (k = 0; k < 144; k++) { E.step(s); if (k % 4 === 0) yol.push({ x: s.p.x, y: s.p.y }); }
    return yol;
  }
  // Sonsuz Kuyu için ayrımı küçük bir motor sahnesinde dener (çevredeki halkalarla): karar noktasında asılı başla,
  // B1'e tutun; a) asılı salınırken B2 menzilde olmamalı, b) akış penceresinde bırakınca uçarken menzile girip tutunulmalı.
  function dalMini(rings, from, b1, b2) {
    var E = (typeof root !== 'undefined' && root.KuyuEngine) || (typeof require === 'function' ? require('./engine.js') : null);
    if (!E) return false;
    var C = E.CFG, liste = rings.map(function (g) { return [g.x, g.y]; }).concat([[b1.x, b1.y, 'firlat'], [b2.x, b2.y]]);
    function sahne() {
      var s = E.createSim({ start: [from.x, from.y], rects: [], rings: liste, firlat: null, hiz2: false });
      s.p.px = s.p.x; s.p.py = s.p.y;
      E.press(s, b1.x, b1.y);
      for (var k = 0; k < 120 && !(s.rope && !s.hook); k++) E.step(s);
      var g1 = null; for (var q = 0; q < s.rings.length; q++) if (s.rings[q].firlat) g1 = s.rings[q];
      return s.rope && s.rope.ref === g1 ? s : null;
    }
    function bul(s) { for (var q = 0; q < s.rings.length; q++) { var g = s.rings[q]; if (g.x === b2.x && g.y === b2.y) return g; } return null; }
    function menzil(s, g) { return hypot(g.x - s.p.x, g.y - s.p.y) <= C.HOOK_MAX - 6 && E.reachable(s, { x: g.x, y: g.y, kind: 'ring', ref: g }, E.currentIgnore(s)); }
    var s = sahne(); if (!s) return false;
    var g2 = bul(s);
    for (var t = 0; t < 240; t++) { E.step(s); if (s.rope && s.rope.len <= C.MIN_LEN + 0.5 && menzil(s, g2)) return false; }
    var kalalar = [50, 30, 70], tuttu = 0;
    for (var ki = 0; ki < kalalar.length; ki++) {
      s = sahne(); if (!s) return false;
      for (t = 0; t < 150 && s.rope.len > C.MIN_LEN + kalalar[ki]; t++) E.step(s);
      E.release(s); g2 = bul(s);
      for (t = 0; t < 150; t++) {
        E.step(s);
        if (!s.hook && menzil(s, g2)) { E.press(s, g2.x, g2.y); for (var u = 0; u < 60 && !(s.rope || !s.hook); u++) E.step(s); if (s.rope && s.rope.ref === g2) tuttu++; break; }
      }
    }
    return tuttu >= 2;
  }
  function noktaHat(p, a, b) {
    var dx = b.x - a.x, dy = b.y - a.y, L = dx * dx + dy * dy || 1, t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / L, 0, 1);
    return hypot(p.x - (a.x + dx * t), p.y - (a.y + dy * t));
  }
  // hatlar: ana yolun ve alternatif yolların kanca hatları; ayrım halkaları bunların üstüne düşüp kancayı kesmesin
  function hattaMi(c, hatlar) { return hatlar.some(function (h) { return noktaHat(c, h[0], h[1]) < 40; }); }
  function dalBul(allPts, nodes, i, rings, hatlar) {
    var from = allPts[i], t = target(nodes[i]), next = target(nodes[i + 1]);
    var b1 = ffAlternative(null, from, t, next, rings);
    if (!b1 || Math.abs(b1.x - t.x) < 90) return null;          // iki seçenek ayrı taraflarda olsun
    if (hattaMi(b1, hatlar)) return null;
    // farklı varışlar: karar noktası biraz kaymış olabilir (salınım, panel); her biri üç bırakma anıyla
    var yollar = [];
    [[0, 0], [0, -20], [-14, 0], [14, 0]].forEach(function (o) {
      [30, 50, 70].forEach(function (kala) { yollar.push(ucusYolu({ x: from.x + o[0], y: from.y + o[1] }, b1, kala)); });
    });
    if (!yollar[1]) return null;
    var all = rings.concat([b1]);
    for (var k = Math.min(nodes.length - 1, i + 4); k >= i + 2; k--) { // en uzun kestirme önce
      var tk = target(nodes[k]), onceki = target(nodes[k - 1]);
      var best = null;
      for (var dx = -120; dx <= 120; dx += 20) for (var dy = 300; dy <= 460; dy += 15) {
        var c = { x: clamp(b1.x + dx, 56, 304), y: b1.y - dy };
        if (dist(b1, c) < DAL_ASILI) continue;                    // asılıyken menzil dışı
        // fırlayınca menzilde: akış penceresindeki üç bırakma anının en az ikisinde uçuş yolu B2'ye yaklaşır
        var tutar = yollar.filter(function (y) { return y && y.some(function (q) { return dist(q, c) <= DAL_MENZIL; }); }).length;
        if (tutar < yollar.length - 2) continue;
        if (c.y > onceki.y + 30) continue;                         // en az bir düğüm atlatsın
        if (dist({ x: c.x, y: c.y + MIN }, tk) > REACH - 8) continue; // ana yola bağlansın
        if (dist(c, tk) < 90) continue;
        if (hattaMi(c, hatlar)) continue;
        if (all.some(function (rg) { return hypot(rg.x - c.x, rg.y - c.y) < (rg.sarkac ? 150 : 70); })) continue; // sarkaç salınır: geniş pay
        var puan = Math.abs(c.y - onceki.y);
        if (!best || puan < best.puan) best = { x: Math.round(c.x), y: Math.round(c.y), puan: puan };
      }
      if (best) return { b1: b1, b2: { x: best.x, y: best.y }, i: i, k: k };
    }
    return null;
  }

  // ---------- bölge suyu (v0.52) ----------
  // Ölçüm (tools/denge.js): v0.51'de her bölüm, dört dokunuştan birinde hata yapan oyuncuyla bile ilk denemede
  // geçiliyordu; sıralı sol-sağ basan 74/76 bölüm geçiyordu. Bölümlerde zorluk eğrisi yoktu.
  // Artık Hikâye, Sonsuz Kuyu'nun kurallarını bölge bölge öğretir: Taş Kuyu (1–16) eskisi gibi bağışlayıcı;
  // Maden'den (17) başlayarak su tutunulan en yüksek noktanın altında izler (yalnız düşüş yakalatır, zaman değil)
  // ve yanlış tarafa basmak ipi bırakır. Mesafe bölgeyle daralır: Maden 26 m, Kristal Mağara 22 m, Eski Kule 18 m,
  // ikinci yolculuk 15 m, sonra dört bölgede bir 1 m (en az 12 m). Asılı beklemek serbest: su sürünmez.
  // Yerleşim ve rastgele sayı sırası değişmez; eski bölümlerin halkaları aynı yerde.
  function bolumSuyu(num) {
    if (num < 17) return null;
    var kat = Math.floor((num - 17) / 20);
    var m = kat < 3 ? 26 - 4 * kat : Math.max(12, 15 - Math.floor((kat - 3) / 4));
    return { bas: m, son: m, daralma: 1, bekle: 1e9, bekleSon: 1e9, surunme: 0, hiz: 220 };
  }

  // ---------- sonlu bölüm ----------
  function createLevel(num) {
    var r = rng(num * 7919 + 13);
    var nodesN = Math.min(18, 7 + Math.floor(num / 3));
    var diff = clamp(0.25 + (num - 7) / 45, 0.25, 1);
    var out = { rects: [], rings: [], panels: [] };
    var start = { x: 180, y: 0 }, hp = { x: 180, y: 0 }, nodes = [], prevKind = null;
    for (var i = 0; i < nodesN; i++) {
      var n = nextNode(r, hp, diff, prevKind);
      nodes.push(n); prevKind = n.kind;
      hp = hangOf(n);
    }
    // kova: son asılma noktasından ulaşılır
    var goal = { x: clamp(lerp(hp.x, 180, 0.6), 90, 270), y: hp.y - 175 };
    // engeller
    var allPts = [start].concat(nodes.map(hangOf));
    var segs = [], anchors = nodes.map(target);
    for (i = 0; i < nodes.length; i++) segs.push([allPts[i], target(nodes[i])]);
    segs.push([hp, goal]);
    nodes.forEach(function (nn) { placeNode(out, nn); });
    for (i = 0; i < nodes.length; i++) {
      var yB = allPts[i].y - 30, yT = target(nodes[i]).y + 10;
      if (i > 0) addHazards(r, out, diff, yT, yB, segs.slice(Math.max(0, i - 2), i + 3), anchors.slice(Math.max(0, i - 2), i + 3), out.panels);
    }
    // ateşböceği halkaları: üç karar noktasında, ana yolun alternatifi
    var ffRings = [], ffAt = {};
    [0.25, 0.5, 0.75].forEach(function (q) {
      var base = Math.max(1, Math.min(nodesN - 2, Math.round(nodesN * q)));
      for (var k = 0; k < 4; k++) {
        var ii = base + (k % 2 ? -1 : 1) * Math.ceil(k / 2);
        if (ii < 1 || ii > nodesN - 2 || ffAt[ii] || ffAt[ii - 1] || ffAt[ii + 1]) continue;
        var alt = ffAlternative(r, allPts[ii], target(nodes[ii]), target(nodes[ii + 1]), out.rings.concat(ffRings));
        if (alt) { ffRings.push(alt); ffAt[ii] = alt; break; }
      }
    });

    // hız halkaları: ateşböceği olmayan adımlarda, en fazla 3 adım arayla bir karar noktası kalsın
    var hizRings = [], hizAt = {}, lastDecision = 0;
    for (var hi = 1; hi <= nodesN - 2; hi++) {
      if (ffAt[hi]) { lastDecision = hi; continue; }
      if (ffAt[hi - 1] || ffAt[hi + 1] || hizAt[hi - 1]) continue;
      if (hi - lastDecision < 2 && r() < 0.6) continue;
      var alt2 = ffAlternative(r, allPts[hi], target(nodes[hi]), target(nodes[hi + 1]), out.rings.concat(ffRings, hizRings));
      if (alt2) { hizRings.push(alt2); hizAt[hi] = alt2; lastDecision = hi; }
    }

    // geçit çifti: bölüm başına bir tane, karar noktalarından uzak
    var portal = null, portalAt = {};
    for (var pi = 2; pi + PORTAL_SKIP < nodesN - 1 && !portal; pi++) {
      var pj = pi + PORTAL_SKIP;
      // giriş ve çıkış düğümünde başka alternatif yok; aradaki ateşböceği atlanmasın
      if (ffAt[pi] || hizAt[pi] || ffAt[pj] || hizAt[pj] || ffAt[pi + 1]) continue;
      portal = portalPair(allPts[pi], target(nodes[pi]), target(nodes[pi + 1]), allPts[pj], target(nodes[pj]), target(nodes[pj + 1]),
        out.rings.concat(ffRings, hizRings));
      if (portal) { portalAt[pi] = portal.a; portalAt[pj] = portal.b; }
    }

    // rüzgâr şeritleri: karar noktası olmayan adımlarda, en az bir adım arayla
    var gates = [], lastGate = -9;
    function altAt(k) { return ffAt[k] || hizAt[k]; } // geçit ana yolu değiştirmez; şerit/yay yalnızca ona binmesin
    for (var gi = 2; gi < nodesN; gi++) {
      if (altAt(gi) || altAt(gi - 1) || gi - lastGate < 2) continue;
      var gg = gateOn(allPts[gi], target(nodes[gi]), out.rings.concat(ffRings, hizRings, portal ? [portal.a, portal.b] : []));
      if (gg) { gates.push(gg); lastGate = gi; }
    }

    // yay halkaları
    var lastYay = -9;
    for (var yi = 2; yi < nodesN - 1; yi++) {
      if (nodes[yi].kind !== 'ring' || altAt(yi) || altAt(yi + 1) || yi - lastYay < YAY_GAP) continue;
      var yr = out.rings.filter(function (rg) { return rg.x === nodes[yi].x && rg.y === nodes[yi].y; })[0];
      if (!yr) continue;
      if (portalAt[yi]) continue;
      yr.yay = yayAngle(nodes[yi], target(nodes[yi + 1]));
      lastYay = yi;
    }

    // sarkaç halkalar
    var lastSw = -9;
    for (var si = 2; si < nodesN - 1; si++) {
      if (!swingOk(nodes[si]) || altAt(si) || portalAt[si] || si - lastSw < SARKAC_GAP) continue;
      var sr = out.rings.filter(function (rg) { return rg.x === nodes[si].x && rg.y === nodes[si].y; })[0];
      if (!sr || sr.yay != null) continue;
      sr.sarkac = true; lastSw = si;
    }

    // yol ayrımı (fırlatma yolu): 8. bölümden sonra, ortaya yakın bir karar noktasında; diğer her şeyden sonra
    var dalAday = [];
    if (num >= 8) {
      var tumu = out.rings.concat(ffRings, hizRings, gates, portal ? [portal.a, portal.b] : []);
      var hatlar = [];
      for (var hk = 0; hk < nodesN; hk++) {
        hatlar.push([allPts[hk], target(nodes[hk])]);
        var al = ffAt[hk] || hizAt[hk];
        if (al) { hatlar.push([allPts[hk], al]); if (hk + 1 < nodesN) hatlar.push([{ x: al.x, y: al.y + MIN }, target(nodes[hk + 1])]); }
      }
      hatlar.push([allPts[nodesN], goal]);
      var orta = Math.round(nodesN / 2);
      for (var di = 0; di < nodesN; di++) {
        var dk = orta + (di % 2 ? -1 : 1) * Math.ceil(di / 2);
        if (dk < 2 || dk > nodesN - 4) continue;
        var serbest = true;
        if (altAt(dk)) serbest = false;
        // karar noktasına asılı gelinmeli: önceki halka yay ya da sarkaç olmasın (oyuncu havada, yandan gelir)
        var onceRing = out.rings.filter(function (rg) { return rg.x === nodes[dk - 1].x && rg.y === nodes[dk - 1].y; })[0];
        if (onceRing && (onceRing.yay != null || onceRing.sarkac)) serbest = false;
        for (var dj = dk; dj <= dk + 4; dj++) if (portalAt[dj]) serbest = false;
        if (!serbest) continue;
        var dd = dalBul(allPts, nodes, dk, tumu, hatlar);
        if (dd) dalAday.push(dd);
      }
    }

    // koordinatları kaydır: kova y=50'de, taban aşağıda
    var off = 50 - goal.y;
    function sh(p) { return [Math.round(p.x), Math.round(p.y + off)]; }
    var H = Math.round(start.y + off + 60);
    var rects = [[WL, H - 40, W - 2 * WL, 40, 's']].concat(out.rects.map(function (rc) {
      return [Math.round(rc.x), Math.round(rc.y + off), rc.w, rc.h, rc.type, rc.dir];
    }));
    var takip = bolumSuyu(num);
    var waterLevel = !takip && num % 3 === 2;
    var route = nodes.map(function (nn) { var t = target(nn); return ['hook', Math.round(t.x), Math.round(t.y + off)]; });
    route.push(['hook', Math.round(goal.x), Math.round(goal.y + off)]);
    // ateşböceklerini alan rota: karar noktalarında ateşböceği halkasına gider
    var ffRoute = route.map(function (st, k) { var a = ffAt[k]; return a ? ['hook', a.x, Math.round(a.y + off)] : st; });
    // hız rotası: karar noktalarında hız halkasına gider
    var hizRoute = route.map(function (st, k) { var a = hizAt[k] || ffAt[k]; return a ? ['hook', a.x, Math.round(a.y + off)] : st; });
    var def = {
      id: num, name: levelName(num, r), H: H, generated: true,
      hint: takip ? 'Su ' + takip.bas + ' m altında izliyor: düşersen yakalar. Yanlış tarafa basarsan ip bırakılır; işarete bak, sonra dokun.'
        : waterLevel ? 'Su yükseliyor. Asılı kalma, fırlayıp tutun.' : 'Az tutunarak çık: ipi erken bırak, havadayken sıradakine at.',
      start: [180, Math.round(off - 20)], goal: sh(goal),
      water: waterLevel ? Math.min(90, 45 + num * 0.5) : 0,
      suTakip: takip, bosBirak: !!takip, bosKilit: takip ? 0.4 : 0,
      rects: rects,
      rings: out.rings.map(function (p) { var a = sh(p); if (p.yay != null) a.push('yay', p.yay); else if (p.sarkac) a.push('sarkac'); return a; }).concat(ffRings.map(function (a) { return [a.x, Math.round(a.y + off), 'ff']; }))
        .concat(hizRings.map(function (a) { return [a.x, Math.round(a.y + off), 'hiz']; }))
        .concat(gates.map(function (a) { return [a.x, Math.round(a.y + off), 'kapi']; }))
        .concat(portal ? [[portal.a.x, Math.round(portal.a.y + off), 'gecit', 1], [portal.b.x, Math.round(portal.b.y + off), 'cikis', 1]] : []),
      dalRoute: null,
      route: route,
      ffRoute: ffRoute,
      hizRoute: hizRoute,
      par: route.length,
      flow: Math.max(3, Math.floor(route.length * 0.5))
    };
    // fırlatma yolu: adaylar gerçek bölümde motorla denenir; ilk geçen eklenir (asılıyken ulaşılmaz, akışla ulaşılır)
    for (var ai = 0; ai < dalAday.length; ai++) {
      var dl = dalAday[ai];
      var b1 = [dl.b1.x, Math.round(dl.b1.y + off)], b2 = [dl.b2.x, Math.round(dl.b2.y + off)];
      // B2 ateşböceği halkası: fırlatma yolunun ödülü (akış ana yoldan zaten hızlı; ödül hız değil ateşböceği)
      var dene = Object.assign({}, def, { rings: def.rings.concat([[b1[0], b1[1], 'firlat'], [b2[0], b2[1], 'ff', 'dal']]) });
      if (!dalDogrula(dene, route, dl.i, b1, b2)) continue;
      def.rings = dene.rings;
      // fırlatma yolu rotası (akışla): ayrımda B1, fırlayıp B2, sonra ana yolun k. düğümü
      def.dalB2 = b2;
      def.dalRoute = route.slice(0, dl.i).concat([['hook', b1[0], b1[1]], ['hook', b2[0], b2[1]]], route.slice(dl.k));
      break;
    }
    return def;
  }

  // Ayrımı gerçek bölümde dener (tools/bot.js'teki denetimin aynısı): ana yolu asılarak karar noktasına kadar izle,
  // B1'e tutun. a) asılı salınırken B2 hiç menzilde olmamalı. b) akış penceresinde bırakınca uçarken menzile girip tutunulmalı.
  function dalDogrula(def, route, i, b1, b2) {
    var E = (typeof root !== 'undefined' && root.KuyuEngine) || (typeof require === 'function' ? require('./engine.js') : null);
    if (!E) return false;
    var C = E.CFG;
    function run(s, sec, until) { for (var n = 0, m = Math.round(sec / C.DT); n < m && s.status === 'play'; n++) { E.step(s); if (until && until()) return; } }
    function hiz(p) { return hypot(p.x - p.px, p.y - p.py) / C.DT; }
    function halka(s, x, y) { for (var q = 0; q < s.rings.length; q++) { var g = s.rings[q]; if ((g.sw ? g.sw.px === x && Math.abs(g.sw.py + C.SARKAC_L - y) < 1 : g.x === x && g.y === y)) return g; } return null; }
    function menzil(s, g) { return hypot(g.x - s.p.x, g.y - s.p.y) <= C.HOOK_MAX - 6 && E.reachable(s, { x: g.x, y: g.y, kind: 'ring', ref: g }, E.currentIgnore(s)); }
    function bas(s, x, y) {
      var g = halka(s, x, y);
      if (g && g.sw) for (var q = 0; q < 400 && s.status === 'play' && !menzil(s, g); q++) E.step(s);
      E.press(s, g ? g.x : x, g ? g.y : y);
    }
    function karara(s) {
      for (var k = 0; k < i && s.status === 'play'; k++) {
        E.release(s); bas(s, route[k][1], route[k][2]);
        run(s, 0.6, function () { return s.rope || !s.hook; });
        run(s, 1.6, function () { return (s.rope && s.rope.len <= C.MIN_LEN + 0.01 && hiz(s.p) < 120) || (!s.rope && !s.hook && s.springs > 0 && s.p.y - s.p.py > -0.4); });
      }
      E.release(s); bas(s, b1[0], b1[1]);
      run(s, 0.6, function () { return s.rope || !s.hook; });
      return s.rope && s.rope.ref === halka(s, b1[0], b1[1]);
    }
    var dsim = def.firlat === undefined ? Object.assign({}, def, { firlat: null, hiz2: false }) : def; // v0.99.72: denetim fırlatma denemesiz
    var s = E.createSim(dsim);
    if (!karara(s)) return false;
    var g2 = halka(s, b2[0], b2[1]);
    for (var t = 0; t < 240 && s.status === 'play'; t++) { E.step(s); if (s.rope && s.rope.len <= C.MIN_LEN + 0.5 && menzil(s, g2)) return false; }
    var kalalar = [50, 30, 70];
    for (var ki = 0; ki < kalalar.length; ki++) {
      s = E.createSim(dsim);
      if (!karara(s)) return false;
      run(s, 1.2, function () { return s.rope && s.rope.len <= C.MIN_LEN + kalalar[ki]; });
      E.release(s);
      g2 = halka(s, b2[0], b2[1]);
      for (t = 0; t < 150 && s.status === 'play'; t++) {
        E.step(s);
        if (!s.hook && menzil(s, g2)) { E.press(s, g2.x, g2.y); run(s, 0.5, function () { return s.rope || !s.hook; }); if (s.rope && s.rope.ref === g2) return true; break; }
      }
    }
    return false;
  }

  var NAMES_A = ['Yosunlu', 'Derin', 'Sessiz', 'Eski', 'Dar', 'Islak', 'Kör', 'Yankılı', 'Taşlı', 'Karanlık', 'Uzun', 'Serin'];
  var NAMES_B = ['Kuyu', 'Baca', 'Geçit', 'Dehliz', 'Boğaz', 'Kova Yolu', 'Sarnıç', 'Çukur'];
  function levelName(n, r) { return NAMES_A[Math.floor(r() * NAMES_A.length)] + ' ' + NAMES_B[Math.floor(r() * NAMES_B.length)]; }

  // ---------- Günlük Kuyu: günün kuralı ----------
  // Her gün herkes için aynı tek değişiklik. Kurallar yalnızca halkaların türünü değiştirir (yerleri, su ve zorluk aynı):
  // üretici aynı rastgele sayıları aynı sırayla çeker, yalnızca hangi halkanın yay/sarkaç/şerit/geçit/ateşböceği olacağı değişir.
  // Hikâye bölümlerinde zincir ateşböceğinin kanca hattındaki yeri (0 = önceki halka, 1 = hedef halka)
  var ZINCIR_AYAR = { oran: 0.5 };
  var KURALLAR = [
    { id: 'yay', ad: 'Yay günü', metin: 'Yay halkaları bol: tut, fırla, tepede süzül.', o: { yayGap: 2, sarkacGap: 99 } },
    { id: 'ruzgar', ad: 'Rüzgâr günü', metin: 'Rüzgâr şeritleri daha sık: akışla içinden geç.', o: { gateGap: 1 } },
    { id: 'ates', ad: 'Ateşböceği gecesi', metin: 'Karar noktalarında ateşböceği daha sık.', o: { ffP: 0.7 } },
    { id: 'sarkac', ad: 'Sarkaç günü', metin: 'Sallanan halkalar bol: yakına gelince tutun.', o: { yayGap: 6, sarkacGap: 3 } },
    { id: 'gecit', ad: 'Geçit günü', metin: 'Geçit çiftleri sık: girişe tutun, yukarıda çık.', o: { portalGap: 6 } },
    { id: 'hiz', ad: 'Hız günü', metin: 'Mavi hız halkaları daha sık: tut, bırak, fırla.', o: { ffP: 0.15 } }
  ];
  // v0.99.17: kural adı ve açıklaması dile göre (rastgele sayıya dokunmaz)
  function dilT(t) { var D = typeof root !== 'undefined' && root && root.KuyuDil; return D ? D.T(t) : t; }
  KURALLAR.forEach(function (k) { k.ad = dilT(k.ad); k.metin = dilT(k.metin); });
  // v0.99.21 (İstişare 10): Sarkıt günü. Gün sırasında yok (v0.99.22'de girdi, v0.99.27'de 02/12 gelmeden çıktı);
  // yalnız deneme modunda (?kural=sarkit). İleride karar verilirse bir tarihten itibaren sıraya eklenir.
  var KURAL_SARKIT = { id: 'sarkit', ad: dilT('Sarkıt günü'), metin: dilT('Bazı halkaların üstünde sarkıt var: titreyince ayrıl, düşerken asılı kalma.'), o: {} };
  var SARKIT_ARA = 6;
  // Gün sırasıyla döner: art arda iki gün aynı kural gelmez, altı günde hepsi bir kez.
  // v0.99.27 (Törehan 01/12): sarkıt gün sırasından çıktı ("ileriye karar olarak kalsın"); 02/12 hiç gelmeden geri alındı,
  // bu yüzden bütün günler eski altılı sırada. Sarkıt kodu ve deneme modu (?kural=sarkit) duruyor.
  function gunKurali(key) {
    var gun = Math.floor(Date.parse(key + 'T12:00:00Z') / 864e5);
    return KURALLAR[((gun % KURALLAR.length) + KURALLAR.length) % KURALLAR.length];
  }

  // ---------- sonsuz koşu ----------
  // Zorluk tırmanılan yüksekliğe göre artar; su hızı da. kural: Günlük Kuyu'nun günün kuralı (Sonsuz'da yok).
  // ayar.kor (v0.69): kor halka da çıkar (Günlük 24/11/2026'dan, Haftalık 30/11/2026 haftasından; eski tohumlar aynı kalır).
  // Kor halkalar rastgele sayı çekmez: yol, su ve diğer halkalar aynı kalır, yalnız bazı ana halkalar kor olur.
  // ayar.cark (v0.70): döner çark da çıkar (her 11 ana halkada en çok bir; aynı tarihlerden). Motor çarkı ilk adımda kurar.
  // ayar.akinti (v0.71): akıntı sütunu da çıkar (her 13 düğümde en çok bir; aynı tarihlerden).
  var KOR_ARA = 7, CARK_ARA = 11, CARK_R = 50, AKINTI_ARA = 13;
  function akintiUzak(a, x, y) { var dx = Math.max(a.x - x, 0, x - (a.x + a.w)), dy = Math.max(a.y - y, 0, y - (a.y + a.h)); return hypot(dx, dy); }
  function createEndless(seed, kural, ayar) {
    var r = rng(seed >>> 0), korAcik = !!(ayar && ayar.kor), carkAcik = !!(ayar && ayar.cark), akintiAcik = !!(ayar && ayar.akinti);
    var sarkitAcik = !!(kural && kural.id === 'sarkit'); // v0.99.21: rastgele sayı çekmez
    var zincirHalkaAcik = !!(ayar && ayar.zincirHalka); // v0.99.30: zincir halkalarda (Günlük 06/12, Haftalık 07/12 haftasından)
    var makaraAcik = !!(ayar && ayar.makara); // v0.99.53 (Sarnıç, plan §6): Günlük, Kapışma Yarış ve 30 Saniye; rastgele sayı çekmez
    var makaraAra = (ayar && ayar.makaraAra) || 10; // v0.99.57: deneme aralığı (düğüm); Günlük ve Kapışma kendi değerini verir
    // v0.99.31 (İstişare 11, Kapışma parkuru): ateşböceği, zincir ve güç yok; yan yol halkaları sade halka olarak kalır.
    // Rastgele sayı çağrıları aynı (yalnız sonuç nesneleri farklı), kapalıyken hiçbir şey değişmez.
    var kapismaAcik = !!(ayar && ayar.kapisma);
    // v0.99.33 (Törehan 05/12): Kapışma'da oyuncunun Hikâye'de henüz öğrenmediği halka türleri çıkmaz (ayar.kapali:
    // { hiz, yay, kapi, sarkac, gecit, dal }). Rastgele sayı çağrıları aynı; kapalı tür sade halka kalır ya da konmaz.
    var kapali = (kapismaAcik && ayar.kapali) || {};
    var ko = (kural && kural.o) || {};
    var yayGap = ko.yayGap || YAY_GAP, sarkacGap = ko.sarkacGap || SARKAC_GAP, gateGap = ko.gateGap || 2, portalGap = ko.portalGap || 12, ffP = ko.ffP != null ? ko.ffP : 0.4;
    var startY = 0;
    var st = { hp: { x: 180, y: startY }, prevKind: null, nodes: [], frontier: startY, segs: [], anchors: [], prevHp: null, prevT: null, lastFF: -9, altPrev: true, lastGate: -9, lastYay: -9, prevRing: null, hist: [], lastPortal: -9, portalN: 0, lastSw: -9, lastDal: -99, lastKor: -9, lastCark: -99, lastAkinti: -99, lastSarkit: -99 };
    var def = {
      id: 'sonsuz', name: dilT('Sonsuz Kuyu'), endless: true, seed: seed, kural: kural ? kural.id : null,
      hint: dilT('Su altında bekler, yalnız düşersen yakalar. Sağa ya da sola dokunarak tırman; ipi erken bırakıp zincirlersen ekstra puan.'),
      start: [180, startY - 20], rects: [[WL, startY, W - 2 * WL, 60, 's']], rings: [], fireflies: [],
      grip: Infinity, waterStart: 380, kurtarmaYok: true, bosBirak: true, bosKilit: 0.4,
      // Takip eden su (İstişare 2, 2026-11-12): zaman değil yanlış karar yakalatır. Su, tutunduğun en yüksek noktanın
      // 'bas' metre altında bekler; tırmandıkça mesafe 'daralma' metrede 'son'a iner. Yalnız düşersen yakalar.
      // Bir yerde 'bekle' saniyeden uzun asılı kalırsan su 'surunme' birim/sn ile yukarı sürünür ('bekle' de yükseklikle
      // 'bekleSon'a kısalır). El kayması yok, kurtarma kancası yok (düşüş gerçek). Eski zamanlı su: waterSpeed.
      suTakip: { bas: 30, son: 18, daralma: 1500, bekle: 4, bekleSon: 2, surunme: 150, hiz: 220 },
      // Su önce çok yavaş, tırmandıkça hızlanır: koşu erken bitmez, bekleyen oyuncuyu ancak yüksekte yakalar.
      // Su hızı = taban + metre × perM + (su başladıktan sonraki saniye) × perS, en çok cap (birim/sn).
      // Değerler v0.7 ile aynı (karar 2026-11-09: tempo şimdilik değişmeyecek). Denemek için: node tools/tempo.js taban perM perS cap
      waterSpeed: function (s) {
        var W = api.ENDLESS_WATER, m = (s.startY - s.topY) / 20, sec = s.waterFrom == null ? 0 : s.t - s.waterFrom;
        return Math.min(W.cap, W.base + m * W.perM + sec * W.perS);
      },
      path: st.nodes
    };
    // Fırlatma yolu (Sonsuz): her DAL_ARALIK düğümde bir denenir; karar noktası 4 düğüm geride (kestirmenin
    // bağlanacağı düğümler hazır olsun). Rastgele sayı kullanmaz: ana yol, tohumlar ve Günlük Kuyu değişmez.
    var DAL_ARALIK = 10;
    def.dallar = [];
    function halkaOf(s, nn) {
      for (var q = s.rings.length - 1; q >= 0; q--) { var g = s.rings[q]; if (g.sw ? (g.sw.px === nn.x) : (g.x === nn.x && g.y === nn.y)) return g; }
      return null;
    }
    // Ateşböceği zinciri (Sonsuz): her ZINCIR_ARALIK düğümde bir, art arda üç adımın kanca hattının ortasına sıralı
    // üç ateşböceği. Hat ip sarılırken izlenen yol; akışla zincirlemek hepsini alır. Rastgele sayı kullanmaz.
    var ZINCIR_ARALIK = 13;
    // Güçlendirmeler (İstişare 2): her GUC_ARALIK düğümde bir, ana yolun kanca hattı üstünde (ip sarılırken geçilir);
    // sırayla kalkan, fener, kanat. Rastgele sayı kullanmaz.
    var GUC_ARALIK = 22, GUC_SIRA = ['kalkan', 'fener', 'kanat'];
    function sonsuzGuc(s) {
      var nd = st.nodes, c = nd.length - 2;
      if (c < 10 || c - (st.lastGuc == null ? -99 : st.lastGuc) < GUC_ARALIK) return;
      if (Math.abs(c - st.lastDal) < 3 || (st.lastZincir != null && c >= st.lastZincir - 1 && c <= st.lastZincir + 3)) return;
      var a = hangOf(nd[c - 1]), b = target(nd[c]);
      var p = { x: Math.round(lerp(a.x, b.x, 0.55)), y: Math.round(lerp(a.y, b.y, 0.55)) };
      if (s.rings.some(function (g) { return hypot(g.x - p.x, g.y - p.y) < 50; })) return;
      st.gucN = (st.gucN || 0) + 1;
      var tur = GUC_SIRA[(st.gucN - 1) % GUC_SIRA.length];
      s.gucler.push({ x: p.x, y: p.y, tur: tur, got: false });
      (st.gucIdx || (st.gucIdx = [])).push({ c: c, tur: tur });
      st.lastGuc = c;
    }
    function sonsuzZincir(s) {
      var nd = st.nodes, c = nd.length - 4;
      if (kapismaAcik) return;
      if (c < 6 || c - (st.lastZincir == null ? -99 : st.lastZincir) < ZINCIR_ARALIK || Math.abs(c - st.lastDal) < 4) return;
      var noktalar = [];
      if (zincirHalkaAcik) {
        // v0.99.30 (Hikâye'deki v0.99.29 düzeltmesinin aynısı): zincir ana yolun üç ardışık düz halkasının içinde; ilk halka
        // zinciri başlatır, sonraki ikisine akış kopmadan tutunmak tamamlar. Özel halka ve yan yol çatalı yakını seçilmez.
        for (var j = c; j < c + 3; j++) {
          var tj = target(nd[j]);
          var rg = nd[j].kind === 'ring' ? s.rings.filter(function (g) { return g.x === tj.x && g.y === tj.y; })[0] : null;
          if (!rg || rg.yay != null || rg.sarkac || rg.sw || rg.kor || rg.carkKur || rg.cark || rg.kapi || rg.ff || rg.hiz || rg.gecit || rg.cikis || rg.firlat || rg.sarkit || rg.zincir != null) return;
          if (s.rings.some(function (g) { return (g.ff || g.hiz || g.firlat || g.gecit) && hypot(g.x - rg.x, g.y - rg.y) < 140; })) return;
          noktalar.push(rg);
        }
        st.zincirN = (st.zincirN || 0) + 1;
        noktalar.forEach(function (rg, k) { rg.zincir = st.zincirN; s.fireflies.push({ x: rg.x, y: rg.y, got: false, zincir: st.zincirN, sira: k + 1, ring: rg }); });
        st.lastZincir = c;
        return;
      }
      for (var j = c; j < c + 3; j++) {
        var a = hangOf(nd[j - 1]), b = target(nd[j]);
        var p = { x: Math.round(lerp(a.x, b.x, 0.5)), y: Math.round(lerp(a.y, b.y, 0.5)) };
        if (s.rings.some(function (g) { return hypot(g.x - p.x, g.y - p.y) < 45; })) return;
        noktalar.push(p);
      }
      st.zincirN = (st.zincirN || 0) + 1;
      noktalar.forEach(function (p, k) { s.fireflies.push({ x: p.x, y: p.y, got: false, zincir: st.zincirN, sira: k + 1 }); });
      st.lastZincir = c;
    }
    // Makara (v0.99.53, docs/sarnic-plan.md §6): her MAKARA_ARA düğümde bir denenir; 6 düğüm geride (üstü üretilmiş olsun) sade
    // bir ana halka (ya da yanındaki hız halkası), üstünde 360–520 birim boş dik ray alanı (yanda 30 birim) varsa makaraya döner. Yeni halka eklemez, rastgele sayı çekmez:
    // ana yol, tohumlar ve öbür halkalar aynı kalır. Rayın tepesinden menzilde yukarıda bir halka olmalı (geç kalan da sürer).
    // v0.99.57 (docs/makara-hikaye.md §c): yerinde dönüşüm olmazsa karar noktasının karşı yanına ya da duvar dibine yeni bir makara
    // halkası (yan makara) konur; akıntı denetimi gerçek çakışma; kalkan gibi güçler ±1 düğüm kapatır (kanat 9). Rastgele sayı yok.
    var MAKARA_RAY = [520, 500, 480, 460, 440, 420, 400, 380, 360];
    function sonsuzMakara(s) {
      var nd = st.nodes, c = nd.length - 6;
      if (c < 12 || c - (st.lastMakara == null ? -99 : st.lastMakara) < makaraAra || nd[c].kind !== 'ring') return;
      if (Math.abs(c - st.lastDal) < 4 || (st.lastZincir != null && c >= st.lastZincir - 1 && c <= st.lastZincir + 3)) return;
      if ((st.gucIdx || []).some(function (g) { return g.tur === 'kanat' ? c >= g.c - 2 && c <= g.c + 9 : c >= g.c - 1 && c <= g.c + 1; })) return;
      var once = halkaOf(s, nd[c - 1]);
      if (once && (once.yay != null || once.carkKur || once.cark)) return; // makaraya fırlatılarak gelinmesin
      // aday: bu düğümün sade ana halkası ya da yanındaki hız halkası seçeneği (karar noktasının hızlı yolu makara olur)
      var tc = target(nd[c]), aday = [];
      for (var q = 0; q < s.rings.length; q++) {
        var o = s.rings[q];
        if (o.sw || o.yay != null || o.sarkac || o.kor || o.carkKur || o.cark || o.kapi || o.ff || o.gecitId || o.gecit || o.cikis || o.firlat || o.sarkit || o.zincir != null || o.dal || o.makara || o.x < 40 || o.x > 320) continue;
        if (o.x === tc.x && o.y === tc.y && !o.hiz) aday.unshift(o); else if (o.hiz && Math.abs(o.y - tc.y) < 60) aday.push(o);
      }
      for (var ai = 0; ai < aday.length; ai++) if (makaraYap(s, aday[ai], c)) return;
      makaraYan(s, c);
    }
    // Yan makara: c düğümünün karşı yanında (önceki asılma noktasına göre) ya da duvar dibinde (x 30 / 330) yeni halka; c−1'den
    // ulaşılır, rayı boş, tepeden sıradaki halka menzilde. Adaylar sabit sırayla; ana yol aynı kalır, yalnız halka eklenir.
    function makaraYan(s, c) {
      var nd = st.nodes, from = hangOf(nd[c - 1]), t = target(nd[c]), mx = 2 * from.x - t.x, dene = [];
      [0, 30, -30, 60, -60].forEach(function (ox) { [0, 20, -20, 40].forEach(function (oy) { dene.push({ x: mx + ox, y: t.y + oy }); }); });
      [-90, 90, -120, 120].forEach(function (ox) { dene.push({ x: t.x + ox, y: t.y + 10 }); });
      [30, 330].forEach(function (wx) { [0, 30, -30, 60, 90].forEach(function (oy) { dene.push({ x: wx, y: t.y + oy, duvar: true }); }); });
      for (var i = 0; i < dene.length; i++) {
        var g = { x: Math.round(dene[i].x), y: Math.round(dene[i].y) }, d = hypot(g.x - from.x, g.y - from.y);
        if (g.x < (dene[i].duvar ? 24 : 40) || g.x > (dene[i].duvar ? 336 : 320) || d < 150 || d > REACH - 20) continue;
        if (s.rings.some(function (o) { var ox = o.sw ? o.sw.px : o.cark ? o.cark.cx : o.x, oy = o.sw ? o.sw.py + 100 : o.cark ? o.cark.cy : o.y; return hypot(ox - g.x, oy - g.y) < (o.cark || o.carkKur ? 100 : 60); })) continue;
        if (s.fireflies.some(function (o) { return hypot(o.x - g.x, o.y - g.y) < 50; })) continue;
        s.rings.push(g);
        if (makaraYap(s, g, c)) { g.yan = true; st.makaraYan = (st.makaraYan || 0) + 1; return true; }
        s.rings.pop();
      }
      return false;
    }
    function makaraYap(s, g, c) {
      for (var k = 0; k < MAKARA_RAY.length; k++) {
        var ust = g.y - MAKARA_RAY[k];
        var dolu = s.rings.some(function (o) { var ox = o.sw ? o.sw.px : o.cark ? o.cark.cx : o.x, oy = o.sw ? o.sw.py + 100 : o.cark ? o.cark.cy : o.y; return o !== g && Math.abs(ox - g.x) < (o.sw || o.carkKur || o.cark ? 120 : 30) && oy > ust - 50 && oy < g.y + 20; })
          || s.rects.some(function (o) { return !o.wall && o.type !== 'wall' && o.x < g.x + 40 && o.x + o.w > g.x - 40 && o.y < g.y && o.y + o.h > ust - 50; })
          || (s.akintilar || []).some(function (a) { return a.x < g.x + 40 && a.x + a.w > g.x - 40 && a.y < g.y + 20 && a.y + a.h > ust - 50; })
          || (s.gucler || []).some(function (o) { return Math.abs(o.x - g.x) < 50 && o.y > ust - 50 && o.y < g.y; })
          || s.fireflies.some(function (o) { return !o.ring && Math.abs(o.x - g.x) < 50 && o.y > ust - 50 && o.y < g.y; });
        if (dolu) continue;
        var sonra = s.rings.some(function (o) { return !o.sw && o.y < ust - 40 && hypot(o.x - g.x, o.y - ust) <= REACH - 40; });
        if (!sonra) continue;
        g.makara = { alt: g.y, ust: ust, v: 0, pencere: false, pay: 0 }; g.hiz = false;
        st.lastMakara = c; st.makaraN = (st.makaraN || 0) + 1;
        return true;
      }
      return false;
    }
    function sonsuzDal(s) {
      var nd = st.nodes, dk = nd.length - 5;
      if (dk < 8 || dk - st.lastDal < DAL_ARALIK) return;
      // güçlendirmenin yanına konmaz; kanat ~7 halka yukarı taşıdığından kanadın üstündeki 9 halkaya da (yol kaçırılırdı)
      if ((st.gucIdx || []).some(function (g) { return dk >= g.c - 2 && dk <= g.c + (g.tur === 'kanat' ? 9 : 2); })) return;
      if (kural && kural.id === 'gecit') { /* geçit gününde de olur */ }
      var once = halkaOf(s, nd[dk - 1]);
      if (once && (once.yay != null || once.sarkac || once.sw)) return;   // karar noktasına asılı gelinmeli
      var tdk = target(nd[dk]), from = hangOf(nd[dk - 1]);
      var yakin = s.rings.filter(function (g) { return g.y > target(nd[nd.length - 1]).y - 300 && g.y < from.y + 300; });
      if (yakin.some(function (g) { return (g.ff || g.hiz || g.gecitId || g.cikis) && Math.abs(g.y - tdk.y) < 45; })) return; // karar noktasında başka seçenek yok
      var allPts = []; allPts[dk] = from;
      var hatlar = [];
      for (var j = dk; j < nd.length; j++) hatlar.push([hangOf(nd[j - 1]), target(nd[j])]);
      yakin.forEach(function (g) {
        if (!(g.ff || g.hiz)) return;
        for (var j2 = dk; j2 < nd.length - 1; j2++) {
          var tj = target(nd[j2]);
          if (Math.abs(g.y - tj.y) < 45) { hatlar.push([hangOf(nd[j2 - 1]), g]); hatlar.push([{ x: g.x, y: g.y + MIN }, target(nd[j2 + 1])]); }
        }
      });
      var halkalar = yakin.map(function (g) { return g.sw ? { x: g.sw.px, y: g.sw.py + 100, sarkac: true } : { x: g.x, y: g.y, sarkac: !!g.sarkac }; });
      var dl = dalBul(allPts, nd, dk, halkalar, hatlar);
      if (!dl || !dalMini(yakin.filter(function (g) { return !g.sw && !g.sarkac && !g.kapi; }), from, dl.b1, dl.b2)) return;
      var b1 = { x: dl.b1.x, y: dl.b1.y, firlat: true }, b2 = kapismaAcik ? { x: dl.b2.x, y: dl.b2.y } : { x: dl.b2.x, y: dl.b2.y, ff: true, dal: true };
      s.rings.push(b1, b2);
      if (!kapismaAcik) s.fireflies.push({ x: b2.x, y: b2.y, got: false, ring: b2 });
      def.dallar.push({ i: dk, k: dl.k, b1: [b1.x, b1.y], b2: [b2.x, b2.y], from: [from.x, from.y] });
      st.lastDal = dk;
    }
    def.extend = function (s) {
      // oyuncunun 1400 birim üstüne kadar üret
      while (st.frontier > s.p.y - 1400) {
        var m = (startY - st.hp.y) / 20;
        var diff = clamp(m / 400, 0, 1);
        var n = nextNode(r, st.hp, diff, st.prevKind);
        st.prevKind = n.kind;
        var t = target(n);
        st.segs.push([st.hp, t]); st.anchors.push(t);
        if (st.segs.length > 4) { st.segs.shift(); st.anchors.shift(); }
        var out = { rects: [], rings: [], panels: s.panels || (s.panels = []) };
        placeNode(out, n);
        out.rects.forEach(function (rc) { rc.dir = rc.dir || 'u'; s.rects.push(rc); });
        out.rings.forEach(function (rg) { s.rings.push(rg); });
        var curRing = n.kind === 'ring' ? out.rings[0] : null;
        // engeller bir önceki asılma noktası ile bu tutunma noktası arasına
        if (m > 6) {
          var hz = { rects: [], rings: [], panels: s.panels };
          hz.rects = s.rects.filter(function (o) { return !o.wall && o.y > t.y - 300 && o.y < st.hp.y + 300; });
          var before = hz.rects.length;
          addHazards(r, hz, diff, t.y + 10, st.hp.y - 30, st.segs, st.anchors, s.panels);
          hz.rects.slice(before).forEach(function (rc) { s.rects.push(rc); });
        }
        // ateşböceği halkası: bir önceki düğümün alternatifi (artık sıradaki hedef belli: t)
        // her 2-3 adımda bir karar noktası: ateşböceği ya da hız halkası
        if (st.prevT && st.nodes.length - st.lastFF >= 2 && (st.nodes.length - st.lastFF >= 3 || r() < 0.6)) {
          var near = s.rings.filter(function (rg) { return Math.abs(rg.y - st.prevT.y) < 300; });
          var alt = ffAlternative(r, st.prevHp, st.prevT, t, near);
          if (alt) {
            var isFF = r() < ffP;
            var fr = { x: alt.x, y: alt.y, ff: isFF && !kapismaAcik, hiz: !isFF && !kapali.hiz };
            s.rings.push(fr);
            if (isFF && !kapismaAcik) s.fireflies.push({ x: alt.x, y: alt.y, got: false, ring: fr });
            st.lastAltFF = isFF;
            st.lastFF = st.nodes.length;
          }
        }
        var altNow = st.lastFF === st.nodes.length;
        // geçit çifti: giriş k-3. düğümün, çıkış k-1. düğümün alternatifi (k = bu düğüm); arada karar noktası yoksa
        var k = st.nodes.length, h = st.hist, portalHere = false;
        st.hist.push({ t: st.prevT, from: st.prevHp, alt: altNow, ff: altNow && st.lastAltFF });
        if (h.length > 6) h.shift();
        if (k >= 6 && k - st.lastPortal >= portalGap && h.length >= 4 && !h[h.length - 1].alt && !h[h.length - 3].alt && !h[h.length - 2].ff) {
          var nA = h[h.length - 3], nA1 = h[h.length - 2], nB = h[h.length - 1];
          var nearP = s.rings.filter(function (rg) { return Math.abs(rg.y - nA.t.y) < 700; });
          var pp = nA.from && nB.from ? portalPair(nA.from, nA.t, nA1.t, nB.from, nB.t, t, nearP) : null;
          if (pp && kapali.gecit) { st.lastPortal = k; } // öğrenilmemiş geçit konmaz (sıra aynı kalsın diye aralık sayılır)
          else if (pp) {
            st.portalN++;
            s.rings.push({ x: pp.a.x, y: pp.a.y, gecitId: st.portalN });
            var ex = { x: pp.b.x, y: pp.b.y, cikisId: st.portalN, cikis: true };
            s.rings.push(ex); s.rings[s.rings.length - 2].gecit = ex;
            st.lastPortal = k; nB.alt = true; portalHere = true;
          }
        }
        // rüzgâr şeridi: bir önceki adım (prevHp → prevT) karar noktası değilse
        if (st.prevT && st.prevHp && !altNow && !st.altPrev && st.nodes.length - st.lastGate >= gateGap) {
          var gg = gateOn(st.prevHp, st.prevT, s.rings.filter(function (rg) { return Math.abs(rg.y - st.prevT.y) < 300; }));
          if (gg) { if (!kapali.kapi) s.rings.push({ x: gg.x, y: gg.y, kapi: true }); st.lastGate = st.nodes.length; }
        }
        // yay halkası: bir önceki ana halka (prevT), karar noktası değilse; oku bu düğüme (t) bakar
        var kPrev = st.nodes.length - 1;
        if (st.prevRing && !altNow && !portalHere && kPrev >= 2 && kPrev - st.lastYay >= yayGap) {
          if (!kapali.yay) st.prevRing.yay = yayAngle(st.prevRing, t); st.lastYay = kPrev; // öğrenilmemiş yay: sade halka
        } else if (st.prevRing && !altNow && !portalHere && kPrev >= 2 && kPrev - st.lastSw >= sarkacGap && st.lastKor !== kPrev - 1 && st.lastCark !== kPrev - 1 && swingOk({ kind: 'ring', x: st.prevRing.x })) {
          // sarkaç halka (yay olmayan ana halka)
          if (!kapali.sarkac) st.prevRing.sarkac = true;   // motor ilk adımda salınımı kurar (öğrenilmemişse sade halka)
          st.lastSw = kPrev;
        } else if (korAcik && st.prevRing && !altNow && !portalHere && kPrev >= 8 && kPrev - st.lastKor >= KOR_ARA && !st.prevRing.ff && !st.prevRing.hiz) {
          st.prevRing.kor = true; st.lastKor = kPrev; // kor halka: sonraki halka sarkaç olmaz (yukarıdaki koşul)
        } else if (carkAcik && st.prevRing && !altNow && !st.altPrev && !portalHere && kPrev >= 10 && kPrev - st.lastCark >= CARK_ARA && st.lastSw !== kPrev - 1
          && st.prevRing.x >= 70 && st.prevRing.x <= 290 && dist({ x: st.prevRing.x, y: st.prevRing.y - CARK_R + MIN }, t) <= REACH - 10
          && !s.rings.some(function (rg) { return rg !== st.prevRing && hypot(rg.x - st.prevRing.x, rg.y - st.prevRing.y) < CARK_R + 34; })
          && !(s.akintilar || []).some(function (a) { return akintiUzak(a, st.prevRing.x, st.prevRing.y) < CARK_R + 24; })) {
          st.prevRing.carkKur = (st.prevRing.x + st.prevRing.y) % 2 ? 1 : -1; st.lastCark = kPrev; // döner çark: motor ilk adımda üç halkayı kurar
        }
        // sarkıt (v0.99.21, deneme): ilk ~10 düğümden sonra her SARKIT_ARA'da bir düz ana halka; faz düğüm sırasından
        if (sarkitAcik && st.prevRing && !altNow && !portalHere && kPrev >= 10 && kPrev - st.lastSarkit >= SARKIT_ARA && !st.prevRing.ff && !st.prevRing.hiz
          && st.prevRing.yay == null && !st.prevRing.sarkac && !st.prevRing.kor && !st.prevRing.carkKur && !st.prevRing.gecit) {
          st.prevRing.sarkit = 0.001 + (kPrev * 1.37) % 4; st.lastSarkit = kPrev;
        }
        // akıntı sütunu (v0.71): bu düğümün (t) 60 birim altından 400 birim üstüne; çarkların çevresinden uzak
        if (akintiAcik && k >= 12 && k - st.lastAkinti >= AKINTI_ARA && !portalHere) {
          var akx = clamp(t.x, WL + 60, WR - 60) - 40, aky = t.y - 400;
          var akA = { x: akx, y: aky, w: 80, h: 460 };
          if (!s.rings.some(function (rg) { return (rg.cark || rg.carkKur) && akintiUzak(akA, rg.cark ? rg.cark.cx : rg.x, rg.cark ? rg.cark.cy : rg.y) < CARK_R + 24; })) {
            (s.akintilar || (s.akintilar = [])).push(akA); st.lastAkinti = k;
          }
        }
        st.altPrev = altNow;
        st.prevHp = st.hp; st.prevT = t; st.prevRing = curRing;
        st.nodes.push(n);
        st.hp = hangOf(n);
        st.frontier = t.y;
        if (!kapali.dal) sonsuzDal(s);
        sonsuzZincir(s);
        if (s.gucler && !kapismaAcik) sonsuzGuc(s);
        if (makaraAcik) sonsuzMakara(s);
      }
      // çok aşağıda kalanları temizle
      if (s.water != null && s.t % 1 < 0.01) {
        var cut = s.water + 500;
        s.rects = s.rects.filter(function (o) { return o.wall || o.y < cut; });
        s.rings = s.rings.filter(function (o) { return o.y < cut; });
        s.fireflies = s.fireflies.filter(function (o) { return o.y < cut; });
        if (s.panels) s.panels = s.panels.filter(function (o) { return o.y < cut; });
        if (s.akintilar && s.akintilar.length) s.akintilar = s.akintilar.filter(function (o) { return o.y < cut; });
      }
    };
    return def;
  }

  // ---------- Haftalık Kuyu (v0.54, rekabet modu) ----------
  // Bir hafta boyunca herkes aynı kuyuyu oynar (tohum haftadan gelir); skor tablosunun ve lig kademelerinin zemini.
  // Sonsuz Kuyu'nun yolu ve kuralları; farkları: tohum sabit, devam hakkı yok (herkes eşit) ve su daha erken sıkışır:
  // mesafe 26 m'den başlar, 800 m'de 18 m'ye iner (Sonsuz'da 30 → 18 m, 1500 m'de). Koşular kısa ve yoğundur
  // (ölçüm tools/denge.js: %10 hata yapan ~1:20, akışla %5 hata ~2:40). Taban 18 m'nin altına inmez: 16 m ve altında
  // hatasız oynayan bot da yanıyordu (10 tohumda 1–3), yani yanmak karardan değil şanstan gelirdi.
  // Sonsuz Kuyu'nun kendi ayarı (kalıcı karar) değişmez.
  var HAFTALIK_SU = { bas: 26, son: 18, daralma: 800, bekle: 4, bekleSon: 2, surunme: 150, hiz: 220 };
  function createHaftalik(seed, ayar) {
    var def = createEndless(seed, null, ayar);
    def.id = 'haftalik'; def.name = dilT('Haftalık Kuyu'); def.haftalik = true;
    def.suTakip = { bas: HAFTALIK_SU.bas, son: HAFTALIK_SU.son, daralma: HAFTALIK_SU.daralma, bekle: HAFTALIK_SU.bekle, bekleSon: HAFTALIK_SU.bekleSon, surunme: HAFTALIK_SU.surunme, hiz: HAFTALIK_SU.hiz };
    def.hint = dilT('Haftalık Kuyu: bu hafta herkes aynı kuyuda. Su Sonsuz Kuyu\'dan erken sıkışır, devam hakkı yok. Haftanın en iyi puanın ligini belirler.');
    return def;
  }


  // ---------- Hikâye bölümleri (v0.57, docs/hikaye-bolumleri-plan.md) ----------
  // Tarif (js/bolumler.js) bölmelerden oluşur; her bölmenin ana yolu sırayla kurulur, aralarına fener (kontrol noktası)
  // konur. Ateşböceği ve hız halkaları bölmenin karar noktalarında ana yolun alternatifidir (ffAlternative: her zaman
  // ulaşılır, sonraki düğüme bağlanır). Her bölümün kendi tohumu var: aynı numara hep aynı bölümü verir.
  function tarifler() { return (typeof root !== 'undefined' && root.KuyuBolumler) || (typeof require === 'function' ? require('./bolumler.js') : null); }
  // ayni: { yon, p } (v0.63): Maden'den sonra halka p olasılıkla öncekiyle aynı yanda (sırayla sol-sağ basan spam yanlış yana basar)
  function bolmeDugum(r, hp, B, prevKind, ayni) {
    var dyA = B.dy ? B.dy[0] : 165, dyB = B.dy ? B.dy[1] : 210, pp = B.panel || 0;
    for (var tries = 0; tries < 80; tries++) {
      var dy = lerp(dyA, dyB, r()), roll = r(), kind = 'ring', tx;
      // panel yakın duvarda (aynı duvara art arda değil)
      var solP = hp.x < 200 && prevKind !== 'panelL', sagP = hp.x > 160 && prevKind !== 'panelR';
      if (roll < pp && (solP || sagP)) { kind = solP && (!sagP || hp.x < 180) ? 'panelL' : 'panelR'; tx = kind === 'panelL' ? WL + 10 : WR - 10; }
      else {
        // panelden sonra karşı yana; zikzakta sırayla iki yana
        var dir = prevKind === 'panelL' ? 1 : prevKind === 'panelR' ? -1 : B.duzen === 'zikzak' ? (hp.x < 180 ? 1 : -1) : hp.x < 110 ? 1 : hp.x > 250 ? -1 : (r() < 0.5 ? -1 : 1);
        var yan = 70 + r() * 110;
        if (ayni && ayni.yon && B.duzen !== 'zikzak' && prevKind !== 'panelL' && prevKind !== 'panelR' && r() < ayni.p && (ayni.yon > 0 ? hp.x <= 240 : hp.x >= 120)) { dir = ayni.yon; yan = 60 + (yan - 70) * 0.4; }
        tx = clamp(hp.x + dir * yan, 56, 304);
      }
      var ty = hp.y - dy, d = dist(hp, { x: tx, y: ty });
      if (d >= 150 && d <= REACH - 6) return { kind: kind, x: Math.round(tx), y: Math.round(ty) };
    }
    return { kind: 'ring', x: Math.round(clamp(hp.x + (hp.x < 180 ? 80 : -80), 60, 300)), y: Math.round(hp.y - 180) };
  }
  // Fener: bölme sonunda kuyunun ortasına yakın, rahat ulaşılan bir halka
  function fenerDugum(r, hp) {
    for (var tries = 0; tries < 60; tries++) {
      var tx = clamp(180 + (r() - 0.5) * 90, 120, 240), ty = hp.y - lerp(165, 195, r()), d = dist(hp, { x: tx, y: ty });
      if (d >= 150 && d <= REACH - 20) return { kind: 'ring', x: Math.round(tx), y: Math.round(ty), fener: true };
    }
    return { kind: 'ring', x: 180, y: Math.round(hp.y - 175), fener: true };
  }
  // İkinci yolculuk (25–48, v0.62; v0.65 denge): aynı tarif, duvar yazısı ve kutu yok; öğret bölmesi "sına"ya döner (zikzaksız,
  // birer ateşböceği; bölüm ilk yolculuk kadar uzun), su baştan ve daha yakından izler (Taş 22, Maden 18, Kristal 16, Kule 15 m),
  // halkalar biraz seyrek; yerleşim kendi tohumundan (aynı bölümün farklı kuyusu). Not yok.
  var IKINCI_TAKIP = [22, 18, 16, 15];
  function ikinciBolme(b) {
    var o = Object.assign({}, b, { yazilar: [], kutu: false, duzen: null, dy: [(b.dy ? b.dy[0] : 165) + 10, (b.dy ? b.dy[1] : 210) + 8] });
    if (b.tur === 'ogret') { o.tur = 'sina'; o.ff = Math.max(1, b.ff || 0); }
    return o;
  }
  function ikinciTarif(T, no) {
    var t = T.bul(no - T.sayi);
    if (!t) return null;
    return Object.assign({}, t, { no: no, bolmeler: t.bolmeler.map(ikinciBolme), takip: Math.min(t.takip || 99, IKINCI_TAKIP[t.bolge]), su: 0, suFener: null, not: 0, ikinci: true,
      ipucu: dilT('İkinci yolculuk: su baştan ve daha yakından izliyor, öğretici yazı yok.') + ' ' + t.ipucu });
  }
  function createBolum(no) {
    var T = tarifler(), tarif = T && (no > T.sayi ? ikinciTarif(T, no) : T.bul(no));
    if (!tarif) return null;
    return bolumKur(tarif, no, no * 104729 + 31);
  }
  // Kısa bölümler (v0.85, deneme; docs/kisa-bolumler-plan.md): tek bölmeli tarif (son bölmeye fener konmaz), kendi tohum alanı.
  // Oyunda 100 + no numarasıyla açılır; uzun bölümler, Günlük ve Haftalık tohumları değişmez.
  // Faz 2 (v0.95, İstişare 7, Törehan onayı 26/11): kısa bölümler ~%50 uzun, yoğunluk aynı. Düğümle birlikte ateşböceği ve özel halka
  // sayıları da artar (saat başı ateşböceği değişmez), akış hedefi de. Öğret ×1,2; diğerleri ×1,5; bölge sonu (18, 36, 60, 83) iki bölme
  // ×1,1 ve aralarında fener (90–120 sn). Öğret bölmesinde öğretilen halka en az 3 kez (geçit 2); hız ve geçit öğretiminde bir ateşböceği
  // o halkanın hemen ardında (ffYeni: kullanan alır). Boş tırmanış eklenmez. Tarifler (bolumler.js) değişmez; dönüşüm burada.
  // v0.99.8 (Törehan 30/11: akış zorlaşmıştı): bölüm uzarken akış hedefi aynı oranda büyümez; zincir tek hatada koptuğu için
  // uzun hedef doğrusal değil hızla zorlaşır. Akış hedefi: öğret ve final ×1, diğerleri ×1,2 (Faz 2'de ×1,2 / ×1,1 / ×1,5 idi).
  var AKIS_UZAT = { ogret: 1.0, diger: 1.2, final: 1.0 }, AKIS_ASILI = 0.55;
  var UZAT = { ogret: 1.2, diger: 1.5, final: 1.1 }, UZAT_SAY = ['ff', 'hiz', 'kor', 'yay', 'kapi', 'sarkac', 'gecit', 'dal', 'zincir', 'cark', 'akinti', 'makara'];
  var OGRET_EN_AZ = { hiz: 3, kor: 3, yay: 3, sarkac: 3, gecit: 2, cark: 3, akinti: 3, makara: 3 };
  function uzatBolme(b, k, ogret) {
    var o = Object.assign({}, b, { n: Math.round(b.n * k) });
    UZAT_SAY.forEach(function (s) { if (b[s]) o[s] = Math.max(b[s], Math.round(b[s] * k)); });
    if (ogret) { Object.keys(OGRET_EN_AZ).forEach(function (s) { if (b[s]) o[s] = Math.max(o[s], OGRET_EN_AZ[s]); }); if (b.hiz || b.gecit) o.ffYeni = true; }
    return o;
  }
  function kisaFinal(T, no) { var t = T.kisaBul(no), s = T.kisaBul(no + 1); return !!t && (!s || s.bolge !== t.bolge); }
  function kisaUzat(T, t) {
    var b = t.bolmeler[0];
    if (kisaFinal(T, t.no)) { var b2 = uzatBolme(b, UZAT.final, false); b2.yazilar = (b.yazilar || []).filter(function (yz) { return yz[0] === 'kova'; }); b2.kutu = false; b2.dal = 0; b2.akinti = 0; // fırlatma yolu ve akıntı ilk parçada (ikinci parçada yay ile akıntı üst üste gelince ateşböceği rotası kopuyordu)
      var b1 = uzatBolme(b, UZAT.final, false); b1.yazilar = (b.yazilar || []).filter(function (yz) { return yz[0] !== 'kova'; });
      return Object.assign({}, t, { bolmeler: [b1, b2], akis: Math.round(t.akis * AKIS_UZAT.final), final: true }); }
    var ogret = b.tur === 'ogret', k = ogret ? UZAT.ogret : UZAT.diger;
    return Object.assign({}, t, { bolmeler: [uzatBolme(b, k, ogret)].concat(t.bolmeler.slice(1)), akis: Math.round(t.akis * (ogret ? AKIS_UZAT.ogret : AKIS_UZAT.diger)) });
  }
  // v0.99.70 (Görev 12 Aşama 2, docs/atesbocegi-yerlesim.md): Hikâye ateşböcekleri akış yolunda ama seçim ister. Bölüm kurulduktan sonra
  // sabit tablodan (bolumler.js → FF_YER) ateşböceği işareti bir düz halkadan ötekine geçer. Halkalar, yerleri, sayıları ve rastgele sayılar
  // aynı; fırlatma yolu, zincir ve kraliçe yerinde. Tablodaki yerler bölümde tutmazsa (ör. ?makara=0) bölüm olduğu gibi kalır.
  // d.ffIlk: eski ateşböceği halkaları (kraliçe bunlardan seçilir, game.js → kraliceKur). d.ffEskiYer: yeni yer → eski yer (altın kimliği
  // eski yerde kalır, game.js → altinKimlik). ffRoute (bot rotası) yeni halkalara göre kurulur.
  function ffYerUygula(d, no, ortu) { // ortu: hız 2 örtüsünün tablosu (uyarla), FF_YER'in üstüne
    var T = tarifler(), tab = ortu || (T && T.FF_YER_ACIK && T.FF_YER && T.FF_YER[no]);
    if (!d || !tab || !tab.length) return d;
    function bul(x, y) { for (var i = 0; i < d.rings.length; i++) if (d.rings[i][0] === x && d.rings[i][1] === y) return i; return -1; }
    var eski = [], yeni = [], i, k;
    for (k = 0; k < tab.length; k++) {
      var a = bul(tab[k][0], tab[k][1]), b = bul(tab[k][2], tab[k][3]);
      if (a < 0 || b < 0 || !(d.rings[a].length === 3 || ((ortu || tab[k][4] === 'dal') && d.rings[a][3] === 'dal')) || d.rings[a][2] !== 'ff') return d; // örtüde ve 'dal' yazan satırda (141) fırlatma yolunun ucu da taşınabilir
      eski.push(a); yeni.push(b);
    }
    for (k = 0; k < yeni.length; k++) if (d.rings[yeni[k]].length !== 2 && eski.indexOf(yeni[k]) < 0) return d;
    if (!d.ffIlk) d.ffIlk = d.rings.filter(function (r) { return r[2] === 'ff'; }).map(function (r) { return r.slice(); });
    var onceki = d.ffEskiYer || {}; d.ffEskiYer = Object.assign({}, onceki);
    tab.forEach(function (e) { delete d.ffEskiYer[e[0] + ',' + e[1]]; });
    tab.forEach(function (e) { d.ffEskiYer[e[2] + ',' + e[3]] = onceki[e[0] + ',' + e[1]] || [e[0], e[1]]; });
    eski.forEach(function (j) { d.rings[j] = [d.rings[j][0], d.rings[j][1]]; });
    yeni.forEach(function (j) { d.rings[j] = [d.rings[j][0], d.rings[j][1], 'ff']; });
    // bot rotası: yerinde kalan ateşböceklerinin adımı kalır; yeni ateşböceği halkası rotada değilse yükseklikçe en yakın ana adımın yerine
    var ff = function (x, y) { var j = bul(x, y); return j >= 0 && d.rings[j][2] === 'ff'; };
    var R = d.route.map(function (st, j) { var f = d.ffRoute[j]; return f && f[0] === 'hook' && (f[1] !== st[1] || f[2] !== st[2]) && ff(f[1], f[2]) ? f : st; });
    var dolu = R.map(function (st) { return st[0] === 'hook' && ff(st[1], st[2]); });
    d.rings.forEach(function (r) {
      if (r[2] !== 'ff' || r[3] === 'dal' || R.some(function (st) { return st[0] === 'hook' && st[1] === r[0] && st[2] === r[1]; })) return;
      var en = -1;
      for (i = 1; i < R.length - 1; i++) {
        if (R[i][0] !== 'hook' || dolu[i] || (R[i - 1] && R[i - 1][0] !== 'hook') || (R[i + 1] && R[i + 1][0] !== 'hook')) continue;
        if (en < 0 || Math.abs(R[i][2] - r[1]) < Math.abs(R[en][2] - r[1])) en = i;
      }
      if (en >= 0) { R[en] = ['hook', r[0], r[1]]; dolu[en] = true; }
    });
    d.ffRoute = R; d.ffYer = true;
    return d;
  }
  // v0.99.119 (Görev 46): herkes için taşınan ateşböcekleri (FF_YER) ve parlak zincir halkaları (ZINCIR_YER)
  function yerUygula(d, no) {
    var T = tarifler(); d = ffYerUygula(d, no);
    return d && T && T.FF_YER_ACIK && T.ZINCIR_YER && T.ZINCIR_YER[no] ? zincirTasi(d, T.ZINCIR_YER[no]) : d;
  }
  // v0.99.117 (Görev 44): parlak zincirin halkası başka bir düz halkaya geçer (örtü ve ZINCIR_YER); sıra yeniden aşağıdan yukarıya
  function zincirTasi(d, tab) {
    var L = (d.fireflies || []).map(function (f) { return f.slice(); }), i;
    for (var k = 0; k < tab.length; k++) {
      var e = tab[k], f = null, bos = false;
      for (i = 0; i < L.length; i++) { if (L[i][0] === e[0] && L[i][1] === e[1]) f = L[i]; if (L[i][0] === e[2] && L[i][1] === e[3]) return d; }
      for (i = 0; i < d.rings.length; i++) if (d.rings[i][0] === e[2] && d.rings[i][1] === e[3] && d.rings[i].length === 2) bos = true;
      if (!f || f[2] == null || !bos) return d; // tutmazsa bölüm olduğu gibi kalır
      f[0] = e[2]; f[1] = e[3];
    }
    L.forEach(function (f) { if (f[2] != null) f[3] = 1 + L.filter(function (g) { return g[2] === f[2] && g[1] > f[1]; }).length; });
    d.fireflies = L.sort(function (a, b) { return a[2] == null || b[2] == null ? 0 : a[2] - b[2] || a[3] - b[3]; });
    return d;
  }
  // v0.99.109 (Görev 37, docs/uyarlama.md): hız 2 denemesi açıkken bölüm kurulduktan sonra js/uyarlama.js örtüsü (ateşböceği yeri, akış hedefi)
  function ortu() { // örtü yalnız hız 2 açıkken; yoksa null
    var U = (typeof root !== 'undefined' && root.KuyuUyarlama) || (typeof window === 'undefined' && typeof require === 'function' ? require('./uyarlama.js') : null);
    var E = (typeof root !== 'undefined' && root.KuyuEngine) || (typeof require === 'function' ? require('./engine.js') : null);
    return U && !U.KAPALI && E && E.H2_ACIK ? U : null;
  }
  function ortuTarif(no) { var U = ortu(); return (U && U.TARIF && U.TARIF[no]) || null; }
  function uyarla(d, no) {
    var U = ortu(); if (!d || !U) return d;
    if (U.FF[no]) ffYerUygula(d, no, U.FF[no]);
    if (U.ZINCIR && U.ZINCIR[no]) zincirTasi(d, U.ZINCIR[no]);
    if (U.ESIK[no]) d.flow = U.ESIK[no].flow;
    if (U.AD && U.AD[no]) d.name = dilT(U.AD[no]);
    return d;
  }
  // v0.99.92 (Görev 26): ilk bölge pilotu (js/pilot.js; ?pilot=1, Node'da PILOT=1). Kapalıyken hiçbir şey değişmez; açıkken 1–18 pilot
  // tarifinden ve kendi tohumuyla kurulur (bu dosyanın rastgele sayı sırasına dokunmaz), 19–83 bugünkü gibi (v0.99.94: 7–18 de pilotta).
  function pilotModul() {
    var P = (typeof root !== 'undefined' && root && root.KuyuPilot) || null;
    if (!P && typeof window === 'undefined' && typeof require === 'function') { try { P = require('./pilot.js'); } catch (e) { P = null; } }
    return P;
  }
  function createKisa(no) {
    var PL = pilotModul();
    if (PL && PL.ACIK && PL.varMi(no)) return PL.kur(no, api);
    var T = tarifler(), t = T && T.kisaBul && T.kisaBul(no);
    if (!t) return null;
    var OT = ortuTarif(no); if (OT) t = Object.assign({}, t, OT); // v0.99.117: hız 2 örtüsünde yeniden yazılan bölüm (11)
    var tarif = kisaUzat(T, t);
    var d = bolumKur(tarif, 100 + no, 900001 + no * 7919);
    d.kisa = no; d.fenerli = !!tarif.final; d.comboHang = AKIS_ASILI; // v0.99.8: Hikâye'de asılı kalma payı biraz geniş
    return uyarla(yerUygula(d, no), no);
  }
  // İkinci yolculuğun kısa bölümleri (v0.93, A5.3): ilk yolculuğun kısa tarifinden, uzun ikinci yolculuğun kurallarıyla (ikinciTarif):
  // yazı ve kutu yok, öğret → sına (en az 1 ateşböceği), su baştan ve daha yakından izler, halkalar biraz seyrek, not yok.
  // Kendi tohum alanı (ilk yolculuğun aynı bölümünün farklı kuyusu); öteki üreticilerin rastgele sayı sırası değişmez.
  // İkinci yolculuğun bölge kuralları (v0.99.6, İstişare 8 P1·7, Törehan 29/11): "aynı bölüm, daha zor" hissini kırmak için.
  // Taş II ayna yerleşim, Maden II karanlık, Kristal II ayna + karanlık, Kule II su daha yakın. Ayna, kurulan bölümün sonradan
  // yansıtılmasıdır (rastgele sayı çekilmez; ilk yolculuk, Günlük ve Haftalık aynı kalır); kontrol aynı (sol yarı sol hedef).
  var AYNA_BOLGE = [0, 2], KARANLIK_BOLGE = [1, 2], KULE2_YAKIN = 1;
  function aynala(d) {
    var W = 360;
    function ax(x) { return Math.round((W - x) * 100) / 100; }
    d.rings = d.rings.map(function (r) {
      var o = r.slice(); o[0] = ax(r[0]);
      if (r[2] === 'yay') o[3] = -(r[3] || 0);
      return o;
    });
    d.rects = (d.rects || []).map(function (r) {
      var o = r.slice(); o[0] = Math.round((W - r[0] - r[2]) * 100) / 100;
      if (o[5] === 'l') o[5] = 'r'; else if (o[5] === 'r') o[5] = 'l';
      return o;
    });
    d.start = [ax(d.start[0]), d.start[1]];
    if (d.goal) d.goal = [ax(d.goal[0]), d.goal[1]];
    ['akintilar'].forEach(function (k) { if (d[k]) d[k] = d[k].map(function (a) { var o = a.slice(); o[0] = Math.round((W - a[0] - a[2]) * 100) / 100; return o; }); });
    // v0.99.29: zincir ateşböcekleri (fireflies) de aynalanır; önceden aynalanmıyordu, ayna bölümlerinde zincir yolun dışında kalıyordu
    ['gucler', 'boxes', 'fenerler', 'fireflies'].forEach(function (k) { if (d[k]) d[k] = d[k].map(function (a) { var o = a.slice(); o[0] = ax(a[0]); return o; }); });
    if (d.buttons) d.buttons = d.buttons.map(function (b) { var o = b.slice(); o[0] = Math.round((W - b[0] - (b[2] || 0)) * 100) / 100; return o; });
    if (d.yazilar) d.yazilar = d.yazilar.map(function (y) { if (Array.isArray(y)) { var o = y.slice(); o[0] = ax(y[0]); return o; } var c = Object.assign({}, y); if (c.x != null) c.x = ax(c.x); return c; });
    if (d.dalB2) d.dalB2 = Array.isArray(d.dalB2) ? [ax(d.dalB2[0]), d.dalB2[1]] : Object.assign({}, d.dalB2, d.dalB2.x != null ? { x: ax(d.dalB2.x) } : {});
    ['route', 'ffRoute', 'hizRoute', 'dalRoute'].forEach(function (k) {
      if (d[k]) d[k] = d[k].map(function (st) { if ((st[0] === 'hook' || st[0] === 'fling') && typeof st[1] === 'number') { var o = st.slice(); o[1] = ax(st[1]); return o; } return st; });
    });
    d.ayna = true;
    return d;
  }
  function createKisaIkinci(no) {
    var T = tarifler(), t0 = T && T.kisaBul && T.kisaBul(no);
    if (!t0) return null;
    var t = kisaUzat(T, t0); // Faz 2: ikinci yolculuk da aynı uzunlukta
    // öğretten sınaya dönen bölme ve zikzaklı bölme zikzak kalır: tek tarafa basan oyuncu ilerleyemesin (hikaye-denge: tek taraf 0)
    var bl = t.bolmeler.map(function (b) { var o = ikinciBolme(b); if ((b.tur === 'ogret' && !b.panel) || b.duzen === 'zikzak') o.duzen = 'zikzak'; return o; }); // panel öğreten bölmede panel zaten yön seçtirir
    var kural = AYNA_BOLGE.indexOf(t.bolge) >= 0 && KARANLIK_BOLGE.indexOf(t.bolge) >= 0 ? 'Kuyu aynada ve karanlık.' : AYNA_BOLGE.indexOf(t.bolge) >= 0 ? 'Kuyu aynada: halkalar yer değiştirdi.' :
      KARANLIK_BOLGE.indexOf(t.bolge) >= 0 ? 'Karanlık: yalnız Çıra\'nın ışığı aydınlatır.' : t.bolge === 3 ? 'Su daha yakın.' : '';
    var tarif = Object.assign({}, t, { bolmeler: bl, takip: Math.min(t.takip || 99, IKINCI_TAKIP[t.bolge]) - (t.bolge === 3 ? KULE2_YAKIN : 0), su: 0, suFener: null, not: 0, ikinci: true,
      ipucu: dilT('İkinci yolculuk: su baştan ve daha yakından izliyor.') + ' ' + (kural ? dilT(kural) + ' ' : '') + t.ipucu });
    var d = bolumKur(tarif, 200 + no, 1900003 + no * 7927);
    d.kisa = no; d.kisaIkinci = no; d.fenerli = !!t.final; d.comboHang = AKIS_ASILI;
    if (AYNA_BOLGE.indexOf(t.bolge) >= 0) aynala(d);
    if (KARANLIK_BOLGE.indexOf(t.bolge) >= 0) d.karanlik = true;
    return uyarla(yerUygula(d, T.kisaSayi + no), T.kisaSayi + no);
  }
  var MK_RAY = 440, MK_OGRET_PAY = 110; // Hikâye makarası: ray boyu (birim; öğret dışında 400 ya da 440), öğret bölmesinde doğru an payı
  function bolumKur(tarif, no, tohum) {
    var r = rng(tohum);
    var nodes = [], hp = { x: 180, y: 0 }, prevKind = null, bolmeler = [];
    var kutu = null, ayniYan = tarif.bolge >= 1 || !!tarif.ikinci, sonYon = 0;
    tarif.bolmeler.forEach(function (B, bi) {
      var bas = nodes.length, k0 = 0;
      // Kutu ve kapak (eski 4. bölümün ölçüleri): halkaya çık, raftaki kutuyu kendine çek, düğmeye düşür, kapak açılır.
      // Yalnız ilk bölmede (tabanın üstünde); kapaktan sonraki halka kapak kapalıyken kanca hattını keser.
      if (B.kutu && bi === 0) {
        nodes.push({ kind: 'ring', x: 180, y: -230, kutu: true }); nodes.push({ kind: 'ring', x: 170, y: -470, kutu: true });
        hp = hangOf(nodes[nodes.length - 1]); prevKind = 'ring'; k0 = 2;
        kutu = { raf: [262, -100, 82, 16, 's'], kutu: [300, -114], dugme: [140, 12, 80], kapak: [WL, -360, W - 2 * WL, 20, 'g'] };
      }
      // makara (v0.99.57, docs/makara-hikaye.md): bölmenin eşit aralıklı sıralarındaki halka makaraya döner (panelse sıradaki halka);
      // sonraki düğümler rayın tepesinden kurulur. Rastgele sayı çekmez; makarasız bölmede hiçbir şey değişmez.
      var mkSira = {}, mkBekle = 0;
      for (var mq = 0; mq < (B.makara || 0); mq++) mkSira[Math.max(k0 + 2, Math.min(B.n - 3, Math.round((mq + 1) * B.n / (B.makara + 1)) - 1))] = true;
      for (var k = k0; k < B.n; k++) { var n = bolmeDugum(r, hp, B, prevKind, ayniYan ? { yon: sonYon, p: 0.4 } : null); sonYon = n.kind === 'ring' ? (n.x > hp.x ? 1 : -1) : 0;
        if (mkSira[k]) mkBekle++;
        if (mkBekle && n.kind === 'ring' && k < B.n - 1) { n.makara = B.tur === 'ogret' ? MK_RAY : MK_RAY - ((n.x + n.y) % 2) * 40; n.pay = B.tur === 'ogret' ? MK_OGRET_PAY : 0; mkBekle--; }
        nodes.push(n); prevKind = n.kind; hp = hangOf(n); }
      var fen = -1;
      if (bi < tarif.bolmeler.length - 1) { var f = fenerDugum(r, hp); nodes.push(f); prevKind = 'ring'; hp = hangOf(f); fen = nodes.length - 1; }
      bolmeler.push({ B: B, bas: bas, son: bas + B.n - 1, fener: fen });
    });
    var goal = { x: clamp(lerp(hp.x, 180, 0.6), 90, 270), y: hp.y - 175 };
    var start = { x: 180, y: 0 }, allPts = [start].concat(nodes.map(hangOf));
    var out = { rects: [], rings: [], panels: [] };
    nodes.forEach(function (nn) { placeNode(out, nn); if (nn.makara) { var mo = out.rings[out.rings.length - 1]; mo.makaraR = nn.makara; mo.pay = nn.pay; } });
    var fenerHalka = {};
    nodes.forEach(function (nn) { if (nn.fener) fenerHalka[nn.x + ',' + nn.y] = true; });
    // ateşböceği ve hız halkaları: her bölmede, bölmenin içindeki karar noktalarında (ilk düğüm ve fenerin yanı değil)
    var ffRings = [], hizRings = [], altAt = {};
    function alternatifKoy(bm, adet, liste) {
      if (!adet) return;
      var ic = [];
      for (var i = bm.bas + 1; i <= bm.son - 1; i++) if (!nodes[i].kutu && !nodes[i].makara && !(nodes[i - 1] && nodes[i - 1].kutu && i === bm.bas + 1)) ic.push(i);
      for (var q = 0; q < adet; q++) {
        var hedef = Math.round((q + 1) * ic.length / (adet + 1)) - 1;
        for (var tr = 0; tr < ic.length; tr++) {
          var j = ic[clamp(hedef + (tr % 2 ? -1 : 1) * Math.ceil(tr / 2), 0, ic.length - 1)];
          if (altAt[j] || altAt[j - 1] || altAt[j + 1] || nodes[j].fener || (nodes[j + 1] && nodes[j + 1].fener)) continue;
          var al = ffAlternative(r, allPts[j], target(nodes[j]), target(nodes[j + 1]), out.rings.concat(ffRings, hizRings));
          if (al) { liste.push(al); altAt[j] = al; break; }
        }
      }
    }
    bolmeler.forEach(function (bm) { alternatifKoy(bm, bm.B.ff || 0, ffRings); });
    bolmeler.forEach(function (bm) { alternatifKoy(bm, bm.B.hiz || 0, hizRings); });
    // Faz 2 öğret kuralı (ffYeni): öğretilen hız halkasının iki düğüm ardında bir ateşböceği; hızı kullanan yol onu da alır
    function ffArdina(bm, j) {
      for (var k = j + 2; k <= Math.min(bm.son - 1, j + 3); k++) {
        if (altAt[k] || altAt[k - 1] || altAt[k + 1] || nodes[k].fener || nodes[k].kutu || (nodes[k + 1] && nodes[k + 1].fener)) continue;
        var al = ffAlternative(r, allPts[k], target(nodes[k]), target(nodes[k + 1]), out.rings.concat(ffRings, hizRings));
        if (al) { ffRings.push(al); altAt[k] = al; return true; }
      }
      return false;
    }
    bolmeler.forEach(function (bm) {
      if (!bm.B.ffYeni || !bm.B.hiz) return;
      for (var j = bm.bas; j <= bm.son; j++) if (altAt[j] && hizRings.indexOf(altAt[j]) >= 0 && ffArdina(bm, j)) break;
    });
    // rüzgâr şeritleri, yay ve sarkaç halkaları: bölmenin ana yolunda, karar noktası olmayan adımlarda (createLevel kuralları)
    function halkaNesne(nn) { for (var q = 0; q < out.rings.length; q++) if (out.rings[q].x === nn.x && out.rings[q].y === nn.y) return out.rings[q]; return null; }
    function serbest(j) { return nodes[j] && !nodes[j].makara && !nodes[j].fener && !nodes[j].kutu && !altAt[j] && !(nodes[j + 1] && altAt[j + 1]) && !(nodes[j + 1] && nodes[j + 1].fener); }
    function dagit(bm, adet, aralik, uygun, yap) {
      if (!adet) return;
      var son = -99, ic = [];
      for (var i = bm.bas + 1; i <= bm.son - 1; i++) ic.push(i);
      for (var q = 0; q < adet; q++) {
        var hedef = Math.round((q + 1) * ic.length / (adet + 1)) - 1;
        for (var tr = 0; tr < ic.length; tr++) {
          var j = ic[clamp(hedef + (tr % 2 ? -1 : 1) * Math.ceil(tr / 2), 0, ic.length - 1)];
          if (Math.abs(j - son) < aralik || !uygun(j)) continue;
          if (yap(j)) { son = j; break; }
        }
      }
    }
    // geçit çiftleri (v0.61): giriş bir düğümün alternatifi, çıkış iki düğüm yukarıdakinin alternatifi (createLevel kuralı)
    var portals = [], portalAt = {};
    bolmeler.forEach(function (bm) {
      dagit(bm, bm.B.gecit || 0, 5, function (j) {
        var k = j + PORTAL_SKIP;
        if (k > bm.son - 1) return false;
        for (var q = j; q <= k + 1; q++) if (!nodes[q] || nodes[q].makara || nodes[q].fener || nodes[q].kutu || altAt[q]) return false;
        return true;
      }, function (j) {
        var k = j + PORTAL_SKIP, pp = portalPair(allPts[j], target(nodes[j]), target(nodes[j + 1]), allPts[k], target(nodes[k]), target(nodes[k + 1]),
          out.rings.concat(ffRings, hizRings, portals.reduce(function (a, p) { return a.concat([p.a, p.b]); }, [])));
        if (!pp) return false;
        portals.push(pp); altAt[j] = pp.a; altAt[k] = pp.b; portalAt[j] = portalAt[k] = true; return true;
      });
    });
    // Faz 2 öğret kuralı (ffYeni): ilk geçidin çıkışının ardında bir ateşböceği
    bolmeler.forEach(function (bm) {
      if (!bm.B.ffYeni || !bm.B.gecit) return;
      for (var j = bm.bas; j <= bm.son; j++) if (portalAt[j] && altAt[j] && portals.some(function (p) { return p.b === altAt[j]; }) && ffArdina(bm, j - 1)) break;
    });
    function portalNokta() { return portals.reduce(function (a, p) { return a.concat([p.a, p.b]); }, []); }
    var gates = [];
    bolmeler.forEach(function (bm) {
      dagit(bm, bm.B.kapi || 0, 2, function (j) { return !nodes[j].makara && !altAt[j] && !altAt[j - 1] && !nodes[j].kutu && !nodes[j].fener; }, function (j) {
        var gg = gateOn(allPts[j], target(nodes[j]), out.rings.concat(ffRings, hizRings, gates, portalNokta())); if (gg) gates.push(gg); return !!gg;
      });
      dagit(bm, bm.B.yay || 0, 3, function (j) { return serbest(j) && nodes[j].kind === 'ring' && nodes[j + 1]; }, function (j) {
        var o = halkaNesne(nodes[j]); if (!o || o.sarkac) return false; o.yay = yayAngle(nodes[j], target(nodes[j + 1])); return true;
      });
      dagit(bm, bm.B.sarkac || 0, 3, function (j) { return serbest(j) && swingOk(nodes[j]); }, function (j) {
        var o = halkaNesne(nodes[j]); if (!o || o.yay != null) return false; o.sarkac = true; return true;
      });
      // kor halka (v0.69): ana yolda, sonrası sarkaç olmayan (beklemek gerekmeyen) bir halka; art arda değil
      dagit(bm, bm.B.kor || 0, 2, function (j) { return serbest(j) && nodes[j].kind === 'ring' && nodes[j + 1]; }, function (j) {
        var o = halkaNesne(nodes[j]); if (!o || o.yay != null || o.sarkac) return false;
        var sonra = nodes[j + 1].kind === 'ring' ? halkaNesne(nodes[j + 1]) : null; if (sonra && (sonra.sarkac || sonra.yay != null)) return false;
        o.kor = true; return true;
      });
    });
    // fırlatma yolu (v0.61): Sonsuz'daki gibi küçük bir motor sahnesinde doğrulanır (dalMini: asılıyken ulaşılmaz, akışla ulaşılır)
    var dallar = [];
    function tumHalkalar() { return out.rings.concat(ffRings, hizRings, gates.map(function (g) { return { x: g.x, y: g.y, kapi: true }; }), portalNokta(), dallar.reduce(function (a, d) { return a.concat([d.b1, d.b2]); }, [])); }
    bolmeler.forEach(function (bm) {
      dagit(bm, bm.B.dal || 0, 5, function (j) {
        if (j < 1 || j + 4 >= nodes.length) return false;
        var once = halkaNesne(nodes[j - 1]); if (once && (once.yay != null || once.sarkac)) return false;
        for (var q = j; q <= j + 4; q++) if (!nodes[q] || nodes[q].makara || nodes[q].fener || nodes[q].kutu || altAt[q] || portalAt[q]) return false;
        return true;
      }, function (j) {
        var hatlar = [];
        for (var q = Math.max(1, j - 1); q <= Math.min(nodes.length - 1, j + 5); q++) { hatlar.push([allPts[q], target(nodes[q])]); var al = altAt[q]; if (al) { hatlar.push([allPts[q], al]); if (nodes[q + 1]) hatlar.push([{ x: al.x, y: al.y + MIN }, target(nodes[q + 1])]); } }
        var tum = tumHalkalar(), from = allPts[j];
        var yakin = tum.filter(function (g) { return g.y > target(nodes[Math.min(nodes.length - 1, j + 5)]).y - 300 && g.y < from.y + 300; });
        var halkalar = yakin.map(function (g) { return { x: g.x, y: g.y, sarkac: !!g.sarkac }; });
        var dl = dalBul(allPts, nodes, j, halkalar, hatlar);
        if (!dl || !dalMini(yakin.filter(function (g) { return !g.sarkac && !g.kapi; }), from, dl.b1, dl.b2)) return false;
        dallar.push({ b1: { x: dl.b1.x, y: dl.b1.y }, b2: { x: dl.b2.x, y: dl.b2.y }, j: j }); altAt[j] = dl.b1; return true;
      });
    });
    // ateşböceği zinciri (v0.61): üç ardışık kanca hattının ortasında parlak ateşböcekleri; akış kopmadan toplanınca sayılır
    var zincirler = [], zN = 0, gucler = [];
    function bos(p, pay) { return !tumHalkalar().some(function (g) { return hypot(g.x - p.x, g.y - p.y) < pay; }) && !zincirler.some(function (z) { return hypot(z[0] - p.x, z[1] - p.y) < pay; }) && !gucler.some(function (z) { return hypot(z[0] - p.x, z[1] - p.y) < pay; }); }
    bolmeler.forEach(function (bm) {
      // v0.99.29 (Törehan 05/12: "sıralı ateşböceği dizilimleri aşırı zor toplanıyor ya da toplanamıyor"): zincir artık
      // kanca hattının ortasında değil, ana yolun üç ardışık düz halkasının üstünde. Oyuncu o halkalara zaten tutunur;
      // akış kopmadan art arda tutunursa zincir tamamlanır. Halka türü (yay, sarkaç, kor, çark) ve fener olanlar seçilmez.
      // Rastgele sayı yok; dagit() aynı. Ölçüm: node tools/zincir-olcum.js
      function zincirHalka(q) {
        // yan yol (ateşböceği ya da hız halkası çatalı) bitişiğinde zincir yok: biri seçilince öbürü kaçar, madalya imkânsızlaşır
        if (!nodes[q] || nodes[q].makara || nodes[q].fener || nodes[q].kutu || q > bm.son || portalAt[q] || altAt[q] || altAt[q - 1] || altAt[q + 1]) return null;
        var o = halkaNesne(nodes[q]);
        if (!o || o.yay != null || o.sarkac || o.kor || o.carkKur || o.cark || fenerHalka[o.x + ',' + o.y]) return null;
        return o;
      }
      dagit(bm, bm.B.zincir || 0, 4, function (j) {
        for (var q = j; q < j + 3; q++) if (!zincirHalka(q)) return false;
        return true;
      }, function (j) {
        var pts = [];
        for (var q = j; q < j + 3; q++) { var o = zincirHalka(q); if (!o || zincirler.some(function (z) { return z[0] === o.x && z[1] === o.y; })) return false; pts.push({ x: o.x, y: o.y }); }
        zN++; pts.forEach(function (p, k) { zincirler.push([p.x, p.y, zN, k + 1]); }); return true;
      });
      (bm.B.guc || []).forEach(function (tur, gi) {
        var ic = [], adet = (bm.B.guc || []).length;
        for (var i = bm.bas + 1; i <= bm.son; i++) ic.push(i);
        var hedef = Math.round((gi + 1) * ic.length / (adet + 1)) - 1;
        for (var tr = 0; tr < ic.length; tr++) {
          var j = ic[clamp(hedef + (tr % 2 ? -1 : 1) * Math.ceil(tr / 2), 0, ic.length - 1)];
          if (nodes[j].fener || nodes[j].kutu || portalAt[j] || altAt[j]) continue;
          // kanat ~7 halka yukarı taşır: üstündeki 9 halkada ateşböceği, geçit, fırlatma yolu, zincir ya da fener olmasın (atlatılmasın)
          if (tur === 'kanat') { var dolu = false; for (var q = j; q <= j + 9; q++) if (!nodes[q] || nodes[q].fener || altAt[q] || portalAt[q] || zincirler.some(function (z) { return Math.abs(z[1] - target(nodes[q]).y) < 120; })) dolu = true; if (dolu) continue; }
          var a = allPts[j], b = target(nodes[j]), p = { x: Math.round(lerp(a.x, b.x, 0.55)), y: Math.round(lerp(a.y, b.y, 0.55)) };
          if (!bos(p, 50)) continue;
          gucler.push([p.x, p.y, tur]); break;
        }
      });
    });
    // döner çark (v0.70): ana yoldaki bir halka, yerinde dönen üç halkalı çarka döner (merkez = düğüm). Halkalardan biri her an
    // önceki asılma noktasından ulaşılır; sıradaki düğüm çarkın tepesinden menzilde olmalı (halka seni oraya taşır). Çevresi boş olmalı
    // (çarkın süpürdüğü çember). Rastgele sayı çekmez ve en son eklenir: mevcut yerleşim değişmez.
    var CR = 50, carklar = [];
    bolmeler.forEach(function (bm) {
      dagit(bm, bm.B.cark || 0, 3, function (j) {
        if (!serbest(j) || nodes[j].kind !== 'ring' || !nodes[j + 1] || !nodes[j - 1] || portalAt[j] || portalAt[j - 1] || portalAt[j + 1]) return false;
        if (nodes[j].x < 70 || nodes[j].x > 290) return false;
        if (dist({ x: nodes[j].x, y: nodes[j].y - CR + MIN }, target(nodes[j + 1])) > REACH - 10) return false; // çarkın tepesinden ulaşılır (halka seni oraya taşır)
        if (dallar.some(function (d) { return j >= d.j - 1 && j <= d.j + 5; })) return false;
        return true;
      }, function (j) {
        var o = halkaNesne(nodes[j]); if (!o || o.yay != null || o.sarkac || o.kor) return false;
        var once = nodes[j - 1].kind === 'ring' ? halkaNesne(nodes[j - 1]) : null, sonra = nodes[j + 1].kind === 'ring' ? halkaNesne(nodes[j + 1]) : null;
        if ((once && (once.sarkac || once.cark)) || (sonra && (sonra.sarkac || sonra.yay != null || sonra.kor))) return false;
        var c = { x: o.x, y: o.y };
        if (tumHalkalar().some(function (g) { return g !== o && !(g.x === o.x && g.y === o.y) && hypot(g.x - c.x, g.y - c.y) < CR + 34; })) return false;
        if (zincirler.some(function (z) { return hypot(z[0] - c.x, z[1] - c.y) < CR + 30; }) || gucler.some(function (z) { return hypot(z[0] - c.x, z[1] - c.y) < CR + 30; })) return false;
        o.cark = (o.x + o.y) % 2 ? 1 : -1; carklar.push(j); return true;
      });
    });
    // akıntı sütunu (v0.71): sıradaki halkanın üstünde uzun, dikey bir hava sütunu (halkanın 60 birim altından iki düğüm
    // yukarısına); akışla o halkadan bırakan atılmadan süzülür, iki halkayı atlar (kestirme). Çarkların
    // çevresinden ve başka sütundan uzak. Rastgele sayı çekmez ve en son eklenir: mevcut yerleşim değişmez.
    var AW = 80, akintilar = [];
    function rectUzak(rx, ry, rw, rh, px, py) { var dx = Math.max(rx - px, 0, px - (rx + rw)), dy = Math.max(ry - py, 0, py - (ry + rh)); return hypot(dx, dy); }
    bolmeler.forEach(function (bm) {
      dagit(bm, bm.B.akinti || 0, 4, function (j) {
        for (var q = j; q <= j + 3; q++) if (!nodes[q] || nodes[q].makara || nodes[q].fener || nodes[q].kutu || portalAt[q]) return false;
        return j + 3 <= bm.son + 1;
      }, function (j) {
        var a = allPts[j + 1], b = target(nodes[j + 1]);
        var cx = clamp(b.x, WL + 60, WR - 60), top = target(nodes[j + 3]).y - 40, alt = b.y + 60, h = alt - top;
        if (h < 380) return false;
        var x0 = cx - AW / 2;
        if (carklar.some(function (cj) { return rectUzak(x0, top, AW, h, nodes[cj].x, nodes[cj].y) < CR + 24; })) return false;
        if (akintilar.some(function (ak) { return ak[1] < alt + 100 && ak[1] + ak[3] > top - 100; })) return false;
        akintilar.push([Math.round(x0), Math.round(top), AW, Math.round(h)]); return true;
      });
    });
    // duvar ipuçları (bekçinin tebeşiri): düğümle sıradaki arasında, hedefin karşı yanında
    var yazilar = [];
    bolmeler.forEach(function (bm) {
      (bm.B.yazilar || []).forEach(function (yz) {
        var gi, y, x;
        if (yz[0] === 'fener') { if (bm.fener < 0) return; gi = bm.fener; }
        else if (yz[0] === 'kova') { y = goal.y + 70; x = goal.x < 180 ? 262 : 98; yazilar.push({ x: x, y: y, m: yz[1] }); return; }
        else gi = bm.bas + yz[0];
        if (!nodes[gi]) return;
        var t = target(nodes[gi]);
        y = Math.round((allPts[gi].y + t.y) / 2); x = t.x < 180 ? 262 : 98;
        yazilar.push({ x: x, y: y, m: yz[1] });
      });
    });
    var off = 50 - goal.y;
    function sh(p) { return [Math.round(p.x), Math.round(p.y + off)]; }
    var H = Math.round(start.y + off + 60);
    var rects = [[WL, H - 40, W - 2 * WL, 40, 's']].concat(out.rects.map(function (rc) { return [Math.round(rc.x), Math.round(rc.y + off), rc.w, rc.h, rc.type, rc.dir]; }));
    var route = nodes.map(function (nn) { var t = target(nn); return ['hook', Math.round(t.x), Math.round(t.y + off)]; });
    route.push(['hook', Math.round(goal.x), Math.round(goal.y + off)]);
    var ffRoute = route.map(function (st, k) { var a = altAt[k]; return a && ffRings.indexOf(a) >= 0 ? ['hook', a.x, Math.round(a.y + off)] : st; });
    var hizRoute = route.map(function (st, k) { var a = altAt[k]; return a ? ['hook', a.x, Math.round(a.y + off)] : st; });
    var ek = {};
    // izleyen su (Kristal ve Kule, v0.61): tutunduğun en yüksek yerin tarif.takip m altında; yanlış taraf ipi bırakır (Sonsuz kuralı)
    if (tarif.takip) ek.suTakip = { bas: tarif.takip, son: tarif.takip, daralma: 1, bekle: 1e9, bekleSon: 1e9, surunme: 0, hiz: 220 };
    // Karar önemli (v0.63, Aşama 5 denge): boş atışa (yanlış taraf) her bölümde 0,4 sn kilit (Sonsuz gibi; giriş tamponu düşünen oyuncuyu korur);
    // Maden'den sonra ve ikinci yolculukta yanlış taraf ipi bırakır (v0.52'de onaylanan bölge kuralı). Taş Kuyu öğretici: ip kalır.
    ek.bosKilit = 0.4;
    if (tarif.bolge >= 1 || tarif.ikinci || tarif.takip) ek.bosBirak = true;
    if (kutu) {
      // bot rotası: ilk halkaya tutun, kutuyu çek, düğmeye düşmesini bekle, halkaya yeniden tutun
      [route, ffRoute, hizRoute].forEach(function (rt) { rt.splice(1, 0, ['box', 0], ['wait', 0.8], rt[0].slice()); });
      rects.push([kutu.raf[0], kutu.raf[1] + off, kutu.raf[2], kutu.raf[3], 's'], [kutu.kapak[0], kutu.kapak[1] + off, kutu.kapak[2], kutu.kapak[3], 'g']);
      ek.boxes = [[kutu.kutu[0], kutu.kutu[1] + off]]; ek.buttons = [[kutu.dugme[0], Math.round(kutu.dugme[1] + off), kutu.dugme[2]]];
    }
    return Object.assign({
      id: no, name: tarif.ad, hikaye: no, ikinci: !!tarif.ikinci, bolge: tarif.bolge, H: H, generated: true, fenerli: true, dusus: 520,
      hint: tarif.ipucu, start: [180, Math.round(off - 20)], asiliBasla: 50, goal: sh(goal), water: tarif.su || 0, suFener: tarif.suFener != null ? tarif.suFener : null, not: tarif.not || 0,
      rects: rects,
      rings: out.rings.reduce(function (acc, p) {
        var a = sh(p);
        if (p.cark) { for (var ck = 0; ck < 3; ck++) acc.push([a[0], a[1], 'cark', ck, p.cark]); return acc; } // çark: üç halka, merkez düğüm
        if (p.makaraR) { a.push('makara', a[1] - p.makaraR); if (p.pay) a.push(p.pay); } else if (fenerHalka[p.x + ',' + p.y]) a.push('fener'); else if (p.yay != null) a.push('yay', p.yay); else if (p.sarkac) a.push('sarkac'); else if (p.kor) a.push('kor');
        acc.push(a); return acc;
      }, [])
        .concat(ffRings.map(function (a) { return [a.x, Math.round(a.y + off), 'ff']; }))
        .concat(hizRings.map(function (a) { return [a.x, Math.round(a.y + off), 'hiz']; }))
        .concat(gates.map(function (a) { return [a.x, Math.round(a.y + off), 'kapi']; }))
        .concat(portals.reduce(function (acc, pp, pi) { return acc.concat([[pp.a.x, Math.round(pp.a.y + off), 'gecit', pi + 1], [pp.b.x, Math.round(pp.b.y + off), 'cikis', pi + 1]]); }, []))
        .concat(dallar.reduce(function (acc, d) { return acc.concat([[d.b1.x, Math.round(d.b1.y + off), 'firlat'], [d.b2.x, Math.round(d.b2.y + off), 'ff', 'dal']]); }, [])),
      fireflies: zincirler.map(function (z) { return [z[0], Math.round(z[1] + off), z[2], z[3]]; }),
      gucler: gucler.map(function (g) { return [g[0], Math.round(g[1] + off), g[2]]; }),
      dalB2: dallar.length ? [dallar[0].b2.x, Math.round(dallar[0].b2.y + off)] : null, dalSay: dallar.length, zincirSay: zN, carkSay: carklar.length, akintiSay: akintilar.length, gecitSay: portals.length, kapiSay: gates.length,
      akintilar: akintilar.map(function (ak) { return [ak[0], Math.round(ak[1] + off), ak[2], ak[3]]; }),
      yazilar: yazilar.map(function (yz) { return { x: yz.x, y: Math.round(yz.y + off), m: yz.m }; }),
      fenerler: bolmeler.filter(function (bm) { return bm.fener >= 0; }).map(function (bm) { return sh(target(nodes[bm.fener])); }),
      route: route, ffRoute: ffRoute, hizRoute: hizRoute, dalRoute: null,
      par: route.length + tarif.bolmeler.length, flow: tarif.akis
    }, ek);
  }

  // ---------- sıralama kuyuları (Görev 106-B) ----------
  // Günlük (g) ve Haftalık (h) kuyusu: tohum tarihten, yenilikler TAHTA_GUN'deki günden itibaren (haftalıkta o pazartesi başlayan haftadan);
  // önceki günlerin kuyusu ve puanı değişmez. Oyun (js/game.js) ve skor sunucusu (koşuyu yeniden oynatır) aynı işlevi kullanır.
  //   kor: kor halka, döner çark, akıntı (v0.69–0.71) · zincir: parlak zincir (v0.99.30) · makara: yalnız Günlük (v0.99.59)
  //   halka: halka ustalığı puana katılır (v0.90) · tampon: giriş tamponu basılan yanı saklar (v0.99.50)
  //   trig: açı hesabı her tarayıcıda aynı (js/engine.js → matOf); kuyu yerleşimi aynı, koşu sunucuda birebir oynatılabilir
  var TAHTA_GUN = {
    g: { kor: '2026-11-24', zincir: '2026-12-06', makara: '2026-12-08', halka: '2026-11-26', tampon: '2026-12-07', trig: '2027-01-04' },
    h: { kor: '2026-11-30', zincir: '2026-12-07', makara: null, halka: '2026-11-30', tampon: '2026-12-07', trig: '2027-01-04' }
  };
  var MAKARA_ARA_GUNLUK = 10; // v0.99.57: Günlük'te makara deneme aralığı (düğüm; ölçüm tools/makara-mod-olcum.js)
  function tahtaTohum(tur, key) { var m = (tur === 'h' ? 'kuyu-haftalik-' : 'kuyu-gunluk-') + key, h = 2166136261 >>> 0; for (var i = 0; i < m.length; i++) { h ^= m.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h; }
  // o.seed: meydan okuma (tohum bağlantıdan, günün kuralı yok) · o.makara === false: makara kapalı (?makara=0)
  function tahtaKuyu(tur, key, o) {
    o = o || {}; var B = TAHTA_GUN[tur], y = key >= B.kor, md = o.seed != null, seed = md ? o.seed : tahtaTohum(tur, key);
    var A = { kor: y, cark: y, akinti: y, zincirHalka: key >= B.zincir, makara: o.makara !== false && !!B.makara && key >= B.makara, makaraAra: MAKARA_ARA_GUNLUK };
    var d = tur === 'h' ? createHaftalik(seed, A) : createEndless(seed, md ? null : gunKurali(key), A);
    d.halkaUstalik = key >= B.halka; if (key < B.tampon) d.tamponEski = true; d.trig = key >= B.trig;
    return d;
  }

  var api = { TAHTA_GUN: TAHTA_GUN, tahtaTohum: tahtaTohum, tahtaKuyu: tahtaKuyu, MAKARA_ARA_GUNLUK: MAKARA_ARA_GUNLUK, AYNA_BOLGE: AYNA_BOLGE, KARANLIK_BOLGE: KARANLIK_BOLGE, createBolum: createBolum, createKisa: createKisa, createKisaIkinci: createKisaIkinci, HAFTALIK_SU: HAFTALIK_SU, createHaftalik: createHaftalik, ENDLESS_WATER: { base: 38, perM: 0.3, perS: 0, cap: 300 }, createLevel: createLevel, bolumSuyu: bolumSuyu, createEndless: createEndless, KURALLAR: KURALLAR, KURAL_SARKIT: KURAL_SARKIT, ZINCIR_AYAR: ZINCIR_AYAR, gunKurali: gunKurali, target: target, hangOf: hangOf, ffAlternative: ffAlternative, rng: rng };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KuyuGen = api;
})(typeof window !== 'undefined' ? window : this);
