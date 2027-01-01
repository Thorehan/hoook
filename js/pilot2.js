/* Hoook · ilk bölge oynanış pilotu 2 (Görev 109; docs/pilot2.md). Tarayıcıda window.KuyuPilot2, Node'da module.exports.
   Açma: ?pilot2=1 (oturum boyunca, sessionStorage), ?pilot2=0 kapatır. Node'da PILOT2=1. Kapalıyken hiçbir şey değişmez.
   Açıkken Hikâye'nin ilk 10 bölümü bugünkü kuyularıyla, üstüne duvar panelleri ve bölüm başına bir zor geçitle kurulur; TUTUŞMA kuralı işler:
     ipsizken duvar panelinin yüzüne değen Çıra alevlenir: yatay yön dönmez (duvara değme bugünkü gibi), kısa bir yukarı itiş gelir ve sıradaki kanca daha uzağa yetişir.
     İp sarılırken değme bugünkü gibi. Çıplak duvarda hiçbir şey olmaz. Bir uçuşta bir kez; tutununca ya da süre dolunca biter. Hız tavanı, kanca hızı, nişan kuralı aynı.
   Panel bugünkü gibi kanca hedefidir.
   Motor dosyasına (engine.js, gen.js) dokunmaz: adim() motorun adımını sarar. Böylece koşu doğrulamanın motor özeti (kayit.js KOSU_MOTOR) aynı kalır.
   Yalıtım: açıkken window.KuyuPilot'un yerine geçer (js/pilot.js ile aynı arayüz): ayrı kayıt ('kuyu.pilot2'), ödül, görev, pass, sıralama,
   canlı maç ve genel ölçüm yok. */
(function (root) {
  'use strict';
  function acikBul() {
    if (typeof window === 'undefined') return typeof process !== 'undefined' && !!process.env && process.env.PILOT2 === '1';
    try {
      var m = /[?&]pilot2=(1|0)(&|$)/.exec(location.search);
      if (m) { if (m[1] === '0') sessionStorage.removeItem('hoook.pilot2'); else sessionStorage.setItem('hoook.pilot2', '1'); }
      return sessionStorage.getItem('hoook.pilot2') === '1';
    } catch (e) { return false; }
  }
  // Tutuşma (109-A2, Törehan "Kor tutuşsun"): ipsizken duvar paneline değen Çıra alevlenir. Yatay yön dönmez, kısa bir yukarı itiş gelir,
  // alevliyken kanca daha uzağa yetişir. İlk tutunuşta ya da TUTUS_SN sonra biter; bir uçuşta bir kez. Çıplak duvar bugünkü gibi.
  var AYAR = {
    ITIS: 300,          // panele değince ek yukarı hız (birim/sn)
    YUK: 520,           // değdikten sonra en az yukarı hız (düşerken değen de biraz yükselsin)
    MENZIL: 1.25,       // alevliyken kanca menzilinin çarpanı
    TUTUS_SN: 1.5,      // alevin en uzun süresi
    EN_AZ: 40,          // panele bundan yavaş sürtünme tutuşturmaz
    KOPAN: 0.6,         // kopan halka: tutunduktan bu kadar sonra düşer (ip çekilirken geçen süre dahil)
    GECIT_DUS: 50,      // geçidi kaçıran, kalkış halkasının bu kadar altına inince düşmüş sayılır (yalnız g.dus)
    KOPAN_DON: 1.8      // koptuktan bu kadar sonra yerine gelir (feneri yeniden tutan oyuncu tıkanmasın)
  };
  // Duvar panelleri (109-A ikinci adım): [yan, üst y, boy]; yan -1 sol, 1 sağ duvar; boy yoksa 110. Bugünkü panellerle aynı ölçü (10 × 110) ve aynı kanca hedefi.
  // Yerler, halkadan erken bırakan oyuncunun dört temposundan en az üçünde değip tutuştuğu noktalardan seçildi (tools/pilot2-olcum.js).
  // 1 ve 2 bugünkü gibi sade; 7 ve 8'de geçit paneli yeter.
  var PANEL = {
    3: [[-1, 2060]],
    4: [[1, 2680]],
    5: [[1, 4220]],
    6: [[-1, 1420]],
    9: [[-1, 3240]],
    10: [[-1, 1560]]
  };
  // Tek satırlık öğretim (öteki duvar yazıları gibi soluk): ilk kor panelinin (3. bölümün geçidi) yanında
  var YAZI = { 3: { x: 250, y: 2905, m: 'Ahşaba değ, tutuş: kancan uzar.' } };
  function panelEkle(d, L) { (L || []).forEach(function (q) { var x = q[0] < 0 ? 16 : 334; d.rects.push([x, q[1], 10, q[2] || 110, 's']); (d.korPanel = d.korPanel || []).push([x, q[1]]); }); }
  // Zor geçitler (109-B): bölüm başına bir tane. f: hemen altındaki fener, k: kalkış halkası, u: varış. Aradaki halkalar (ve paneller) kalkar;
  // 109-C basamakları: 1-3 kaçıran kalkış halkasını yeniden tutar; 4-7 kk: kalkış halkası atlayınca kopar; 8-10 dus: kalkışın altına inen düşmüş sayılır, fenerden sürer.
  // tur 'bosluk' (geniş aralık), 'panel' (p: duvar paneliyle aşılan aralık; p2: yandaki ateşböceği halkasından kalkan için ikinci panel), 'kopan' (ara halkalar kalır ama tutununca kopar; kal: yalnız bu halkalar kalır, sn: kopma süresi).
  // Kalkış halkası bilerek normal: fenerden hızsız dönen oyuncu önce ondan hız alır. Geçitte kurtarma kancası yok.
  var GECIT = {
    1: { tur: 'bosluk', f: [296, 1151], k: [151, 1017], u: [164, 751] },
    2: { tur: 'bosluk', f: [56, 938], k: [234, 799], u: [146, 509] },
    3: { tur: 'panel', f: [155, 3022], k: [56, 2859], u: [150, 2449], p: [-1, 2859], tasi: [[56, 2501, 150, 2449]] },
    4: { tur: 'kopan', kk: 1, f: [285, 1675], k: [186, 1487], u: [125, 767], sn: 0.5 },
    5: { tur: 'bosluk', kk: 1, f: [270, 1382], k: [156, 1220], u: [304, 873] },
    6: { tur: 'panel', kk: 1, f: [188, 2367], k: [258, 2182], u: [280, 1772], p: [1, 2062], p2: [-1, 2062], tasi: [[56, 1852, 280, 1772]] },
    7: { tur: 'panel', kk: 1, f: [304, 1735], k: [154, 1565], u: [150, 1155], p: [-1, 1565], tasi: [[110, 1257, 150, 1155]] },
    8: { tur: 'kopan', kk: 1, dus: 1, f: [187, 2928], k: [287, 2783], u: [201, 2246], sn: 0.45, kal: [[67, 2522]], p: [1, 2715], tasi: [[116, 2778, 287, 2783], [190, 2614, 67, 2522]] },
    9: { tur: 'kopan', kk: 1, dus: 1, f: [304, 1383], k: [105, 1262], u: [304, 713], sn: 0.4, kal: [[291, 996]], p: [-1, 1209], tasi: [[156, 1227, 105, 1262], [77, 1068, 291, 996]] },
    10: { tur: 'kopan', kk: 1, dus: 1, f: [137, 1167], k: [282, 1027], u: [198, 362], sn: 0.45, kal: [[60, 769], [191, 553]], p: [1, 966], tasi: [[221, 992, 282, 1027], [304, 826, 60, 769], [221, 666, 191, 553]] }
  };
  function gecitKur(d, g) {
    var ara = function (y) { return y < g.k[1] - 5 && y > g.u[1] + 5; };
    // tasi: [x, y, yeni x, yeni y] · bir halkanın yeri küçük bir kaymayla ayarlanır (geçidin zorluğu)
    (g.tasi || []).forEach(function (q) { var v = function (L, i) { L.forEach(function (r) { if (r[i] === q[0] && r[i + 1] === q[1]) { r[i] = q[2]; r[i + 1] = q[3]; } }); }; v(d.rings, 0); v(d.route, 1); });
    d.rings = d.rings.map(function (r) { return r[0] === g.f[0] && r[1] === g.f[1] ? [r[0], r[1], 'fener'] : r; });
    var kal = function (x, y) { return !!g.kal && g.kal.some(function (q) { return q[0] === x && q[1] === y; }); };
    if (g.tur !== 'kopan' || g.kal) {
      d.rings = d.rings.filter(function (r) { return !ara(r[1]) || kal(r[0], r[1]); });
      d.rects = d.rects.filter(function (r) { return r[4] !== 'w' || r[1] <= g.u[1] + 20 || r[1] >= g.k[1] - 20; });
      d.route = d.route.filter(function (q) { return !ara(q[2]) || kal(q[1], q[2]); });
    }
    if (g.p) panelEkle(d, g.p2 ? [g.p, g.p2] : [g.p]);
    d.gecit = g; d.fenerli = true;
  }
  // Geçidin kendi adımı: kopan halkalar, geçidin geçilmesi, kurtarma kancasının geçitte kapalı olması
  function gecitAdim(E, s) {
    var g = s.def.gecit, z = s.gec || (s.gec = { gecti: false, kopuk: [], bas: null }), rp = s.rope, i, k;
    s.def.kurtarmaYok = s.p.y < g.f[1] + 60 && s.p.y > g.u[1] - 20;
    if (!s.kontrol && s.p.y < g.f[1]) { // fenere tutunmadan üstünden geçen de feneri yakar (yoksa geçitte düşünce bölüm baştan başlardı)
      for (i = 0; i < s.rings.length; i++) if (s.rings[i].fener && !s.rings[i].yandi) { k = s.rings[i]; k.yandi = true; s.kontrol = { x: k.x, y: k.y, ref: k }; s.fenerSay = (s.fenerSay || 0) + 1; s.events.push({ type: 'fener', x: k.x, y: k.y, n: s.fenerSay }); }
    }
    for (i = z.kopuk.length - 1; i >= 0; i--) { k = z.kopuk[i]; if (s.t - k.t >= AYAR.KOPAN_DON) { s.rings.push(k.ring); z.kopuk.splice(i, 1); } }
    // 109-C · ikinci basamak (g.kk): kalkış halkası atlayınca kopar, kaçıran fenere iner. Üçüncü basamak (g.dus): kaçırıp kalkışın altına inen düşmüş sayılır.
    if (g.kk && !z.gecti) {
      if (rp && rp.kind === 'anchor' && rp.target === 'ring' && rp.ref.x === g.k[0] && rp.ref.y === g.k[1]) { z.kal = rp.ref; z.atla = null; }
      else if (!rp && z.kal) { z.atla = z.kal; i = s.rings.indexOf(z.kal); if (i >= 0) { s.rings.splice(i, 1); z.kopuk.push({ ring: z.kal, t: s.t }); } s.events.push({ type: 'kopan', x: z.kal.x, y: z.kal.y }); z.kal = null; }
      if (g.dus && z.atla && s.kontrol && s.p.y > s.p.py && s.p.y > g.k[1] + AYAR.GECIT_DUS && !(rp && rp.y < g.k[1] - 5)) {
        while (z.kopuk.length) s.rings.push(z.kopuk.pop().ring); // fenerden sürerken geçit baştan hazır
        z.atla = z.bas = null; s.status = 'dead'; s.rope = s.hook = null; s.events.push({ type: 'dead', why: 'geçit' }); return;
      }
    }
    if (g.tur === 'kopan') {
      if (rp && rp.kind === 'anchor' && rp.target === 'ring' && rp.ref.y < g.k[1] - 5 && rp.ref.y > g.u[1] + 5) {
        if (!z.bas || z.bas.ring !== rp.ref) z.bas = { ring: rp.ref, t: s.t };
        else if (s.t - z.bas.t >= (g.sn || AYAR.KOPAN)) {
          k = rp.ref; E.release(s); i = s.rings.indexOf(k); if (i >= 0) { s.rings.splice(i, 1); z.kopuk.push({ ring: k, t: s.t }); }
          z.bas = null; s.events.push({ type: 'kopan', x: k.x, y: k.y });
        }
      } else z.bas = null;
    }
    if (!z.gecti && rp && rp.kind === 'anchor' && rp.y <= g.u[1] + 12) { z.gecti = true; s.events.push({ type: 'gecit', x: rp.x, y: rp.y, fx: g.f[0], fy: g.f[1] }); }
  }
  // Menzil motorda CFG.HOOK_MAX'tan okunur; motor dosyasına dokunmadan, yalnız alevliyken geçici büyütülür ve alev bitince geri konur.
  var taban = null, cfg = null;
  function menzil(C, k) { if (taban === null) { taban = C.HOOK_MAX; cfg = C; } var m = taban * k; if (C.HOOK_MAX !== m) C.HOOK_MAX = m; }
  function sifirla() { if (cfg) cfg.HOOK_MAX = taban; } // bölüm değişince, çıkınca: başka hiçbir mod büyük menzil görmez
  // Motorun bir adımı + tutuşma. def.tutusur yoksa yalnız E.step.
  function adim(E, s) {
    var C = E.CFG;
    if (!s.def || !s.def.tutusur) { menzil(C, 1); E.step(s); return; }
    var dt = C.DT, p = s.p, z = s.tutus || (s.tutus = { bas: null, pan: null, say: 0, son: null, sonT: -9, kul: 0 }), vx0 = (p.x - p.px) / dt, ipli = !!s.rope;
    menzil(C, z.bas !== null ? AYAR.MENZIL : 1);
    E.step(s);
    if (s.status !== 'play') { z.bas = z.pan = null; menzil(C, 1); return; }
    if (s.def.gecit) gecitAdim(E, s);
    if (s.status !== 'play' || s.rope) { // tutundu: alev biter
      if (z.bas !== null && s.rope && Math.hypot(s.rope.x - z.ax, s.rope.y - z.ay) > taban - 4) z.kul++; // ölçüm: bugünkü menzille yetişilmeyen tutunuş
      z.bas = z.pan = null; menzil(C, 1); return;
    }
    if (s.hook && z.hk !== s.hook) { z.hk = s.hook; z.ax = s.hook.ox; z.ay = s.hook.oy; }
    if (z.bas !== null && s.t - z.bas >= AYAR.TUTUS_SN && !s.hook) { z.bas = null; menzil(C, 1); }
    if (ipli || z.pan || s.guc && s.guc.kanat > 0 || Math.abs(vx0) < AYAR.EN_AZ) return;
    for (var i = 0, R = C.R + 0.6; i < s.rects.length; i++) { var r = s.rects[i];
      if (!panelMi(s, r) || p.y < r.y - 4 || p.y > r.y + r.h + 4) continue;
      if (!(vx0 > 0 && p.x < r.x && r.x - p.x <= R || vx0 < 0 && p.x > r.x + r.w && p.x - r.x - r.w <= R)) continue;
      var vy = Math.max(-C.MAXV, Math.min((p.y - p.py) / dt - AYAR.ITIS, -AYAR.YUK));
      p.py = p.y - vy * dt; z.bas = s.t; z.pan = z.son = r; z.sonT = s.t; z.say++; s.air = 0; menzil(C, AYAR.MENZIL);
      s.events.push({ type: 'tutus', x: p.x, y: p.y }); return;
    }
  }
  // Kor paneli: pilotun eklediği, yüzünde ışık çizgisi olan panel. Yalnız tutuşturur, kanca tutmaz: motor için taştır (kanca seker, hedef sayılmaz),
  // çizim ve tutuşma için ahşap. Bölümün kendi panelleri (7-9) bugünkü gibi kanca tutar ve tutuşturmaz: onlar bölümün tutunma yerleri.
  function panelMi(s, r) {
    if (r.pan === undefined) r.pan = r.type === 's' && !r.wall && (s.def.korPanel || []).some(function (q) { return q[0] === r.x && q[1] === r.y; });
    return r.pan;
  }
  function varMi(no) { return no >= 1 && no <= 10; }
  var kuruyor = false;
  // GEN: js/gen.js api. Bugünkü bölüm (createKisa) + duvar panelleri, tutuşma ve zor geçit
  function kur(no, GEN, gecitsiz) {
    sifirla(); kuruyor = true; var d; try { d = GEN.createKisa(no); } finally { kuruyor = false; }
    if (d) { d.tutusur = true; d.pilot2 = true; if (GECIT[no] && !gecitsiz) gecitKur(d, GECIT[no]); panelEkle(d, PANEL[no]); if (YAZI[no]) d.yazilar = (d.yazilar || []).concat([Object.assign({}, YAZI[no])]); }
    return d;
  }
  var api = { acik: function () { return api.ACIK; }, ANAHTAR: 'kuyu.pilot2', KAPI: { bolum: 0, ilk: 1, son: 0, yildiz: 0 }, YENILIK: [], yenilikSonra: function () { return null; },
    HEPSI: 10,          // ilk 10 bölüm baştan açık (deneme; js/game.js acikMi)
    varMi: function (no) { return !kuruyor && varMi(no); }, kur: kur, grup: function (g) { return g ? (g.length >= 8 ? g.slice(0, 7) : g) + 'q' : null; },
    AYAR: AYAR, PANEL: PANEL, GECIT: GECIT, gecitKur: gecitKur, panelEkle: panelEkle, panelMi: panelMi, adim: adim, sifirla: sifirla, ACIK: acikBul() };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else { root.KuyuPilot2 = api; if (api.ACIK) root.KuyuPilot = api; }
})(typeof window !== 'undefined' ? window : this);
