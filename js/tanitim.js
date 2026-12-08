/* Hoook · koşu başı tanıtım taraması (v0.99.67, Görev 9; docs/ogretim-yaklasim.md §2). Tarayıcıda window.KuyuTanitim, Node'da module.exports.
   gez(sim, f): koşudaki tanıtılacak her öğe için f(tür, x, y, nesne). Yalnız okur: sim'e yazmaz, rastgele sayı çekmez.
   tara(sim): türler ve her birinin ilk karşılaşılacağı yükseklik (en büyük y; tırmanış y'yi azaltır), karşılaşma sırasıyla.
   bul(sim, tür, y0, y1): o türün y0–y1 arasındaki ilk öğesi (bölüm içi asılı etiket için) ya da null.
   golge(uret, E, metre): sonsuz modlar (Günlük, Haftalık) ileriyi baştan bilmez (def.extend). uret() her çağrıda AYNI tohum ve
     ayarla YENİ bir def verir; burada ikinci (gölge) def kurulur, kendi sim'inde metre kadar yukarı üretilir, türleri döner.
     Üreticinin durumu ve rastgele sayısı her def'in kendi kapanışında: gerçek koşunun def'i ve sayı sırası değişmez (tools/tanitim-test.js). */
(function (root) {
  'use strict';
  var M = 20; // 1 m = 20 birim (engine.meters)
  function gez(s, f) {
    var i, r;
    var R = s.rings || [];
    for (i = 0; i < R.length; i++) {
      r = R[i];
      if (r.basHalka) continue;
      if (r.ff && !r.got) f('ff', r.x, r.y, r);
      if (r.hiz) f('hiz', r.x, r.y, r);
      if (r.kapi && !r.got) f('kapi', r.x, r.y, r);
      if (r.yay != null) f('yay', r.x, r.y, r);
      if (r.gecit) f('gecit', r.x, r.y, r);
      if (r.sw || r.sarkac) f('sarkac', r.x, r.y, r);
      if (r.firlat) f('firlat', r.x, r.y, r);
      if (r.makara) f('makara', r.x, r.y, r);
      if (r.kor) f('kor', r.x, r.y, r);
      if (r.sarkit) f('sarkit', r.x, r.y - 6, r);
      if (r.cark || r.carkKur) f('cark', r.cark ? r.cark.cx : r.x, r.cark ? r.cark.cy : r.y, r);
      if (r.yuzen) f('yuzen', r.x, r.y, r);
    }
    (s.akintilar || []).forEach(function (a) { f('akinti', a.x + a.w / 2, a.y + a.h - 60, a); });
    (s.gucler || []).forEach(function (g) { if (!g.got) f('guc_' + g.tur, g.x, g.y, g); });
    (s.fireflies || []).forEach(function (q) { if (q.zincir != null && !q.got) f('zincir', q.x, q.y, q); });
    (s.rects || []).forEach(function (q) { if (q.type === 'w') f('ahsap', q.x + q.w / 2, q.y + q.h / 2, q); });
    (s.boxes || []).forEach(function (b) { f('kutu', b.x, b.y, b); });
  }
  function tara(s) {
    var o = {};
    gez(s, function (k, x, y) { if (o[k] == null || y > o[k]) o[k] = y; });
    return Object.keys(o).map(function (k) { return { k: k, y: o[k] }; }).sort(function (a, b) { return b.y - a.y; });
  }
  function bul(s, k, y0, y1) {
    var en = null;
    gez(s, function (t, x, y, ref) { if (t === k && y > y0 && y < y1 && (!en || y > en.y)) en = { k: t, x: x, y: y, ref: ref }; });
    return en;
  }
  function golge(uret, E, metre) {
    var d = uret(), s = E.createSim(d), hedef = s.p.y - (metre || 300) * M;
    if (d.extend) { var py = s.p.y; s.p.y = hedef + 1400; d.extend(s); s.p.y = py; } // extend oyuncunun 1400 birim üstüne kadar üretir
    return tara(s).filter(function (e) { return e.y >= hedef; });
  }
  var api = { gez: gez, tara: tara, bul: bul, golge: golge, M: M };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KuyuTanitim = api;
})(typeof window !== 'undefined' ? window : this);
