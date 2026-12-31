/* Hoook · ilk bölge oynanış pilotu 2 (Görev 109; docs/pilot2.md). Tarayıcıda window.KuyuPilot2, Node'da module.exports.
   Açma: ?pilot2=1 (oturum boyunca, sessionStorage), ?pilot2=0 kapatır. Node'da PILOT2=1. Kapalıyken hiçbir şey değişmez.
   Açıkken Hikâye'nin ilk 10 bölümü bugünkü kuyularıyla, üstüne duvar panelleri (asıl sekme öğesi) ve birkaç eğimli tahtayla kurulur; SEKME kuralı işler:
     ipsizken eğimli tahtaya, duvara ya da duvar panelinin yüzüne çarpınca yatay hız ters döner ve yukarı itiş gelir (panel güçlü, çıplak duvar zayıf).
     İp sarılırken değme bugünkü gibidir (sekme yok). Çıplak duvarda ve tahtada art arda sekmede itiş azalır (ZINCIR); her panel bir uçuşta bir kez tam iter. Yeni tutunuşta sıfırlanır.
     Hız tavanı, kanca, nişan ve tutunma aynı; akış sekmeyle ne artar ne kopar.
   Eğimli tahta motor için yok sayılır: kanca hedefi değildir, ipi ve kancayı kesmez; ipteyken içinden geçilir. Duvar panelleri bugünkü gibi kanca hedefi.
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
  var AYAR = {
    ITIS: 300,          // duvardan sekince ek yukarı hız (birim/sn)
    TAHTA_ITIS: 480,    // duvar panelinden ve eğimli tahtadan sekince
    PANEL_YUK: 700,     // panelden sonra en az yukarı hız (düşerken çarpan da zıplasın)
    PANEL_YAN: 420,     // panelden sonra en az yatay hız (karşı duvardaki panele yetişsin)
    ZINCIR: [1, 0.7, 0.4], // tutunmadan art arda sekmelerde itişin payı; dördüncüden sonra yalnız yön döner
    YAN: 260,           // tahtadan sonra en az yatay hız
    GERI: 0.9,          // yatay hızın geri dönen payı
    EN_AZ: 60,          // duvara bundan yavaş değme sekme sayılmaz (süzülen Çıra duvarda titremesin)
    ARA: 0.18,          // iki sekme arası en az süre (sn)
    BOY: 64, EGIM: 75   // tahtanın boyu (birim) ve eğimi (derece)
  };
  // Eğimli tahtalar: [x, y, yön] (yön: sekince gidilen yan, 1 sağ, -1 sol). Yerler bot yollarından seçildi (tools/pilot2-olcum.js):
  // bir halkadan akışla bırakınca uçulan yolun üstünde, halkaların hizasının dışında, yüzü geliş yönüne dönük.
  var TAHTA = { // ikincil öğe: dört bölümde birer tane
    2: [[190, 1804, -1]],
    6: [[92, 3701, -1]],
    8: [[285, 3160, -1]],
    10: [[268, 2034, -1]]
  };
  // Duvar panelleri (109-A ikinci adım): [yan, üst y, boy]; yan -1 sol, 1 sağ duvar; boy yoksa 110. Bugünkü panellerle aynı ölçü (10 × 110) ve aynı kanca hedefi.
  // Yerler, halkadan bırakınca uçulan yolun duvara vardığı noktalardan seçildi (tools/pilot2-olcum.js).
  // İki panelli bölümlerde ikincisi karşı duvarda, ilk sekişin vardığı yerde: duvardan duvara zincir.
  var PANEL = {
    1: [[-1, 1765]],
    2: [[1, 2972]],
    3: [[-1, 2072]],
    4: [[-1, 3199], [1, 2819]],
    5: [[1, 4570], [-1, 4190]],
    6: [[-1, 5323], [1, 4918]],
    7: [[-1, 317]],
    8: [[1, 1665]],
    9: [[1, 1902], [-1, 1547]],
    10: [[1, 1063]]
  };
  // 1. bölümün tek satırlık öğretimi (öteki duvar yazıları gibi soluk), ilk panelin hemen altında
  var YAZI = { 1: { x: 100, y: 1975, m: 'Ahşaba çarp: yukarı zıplarsın.' } };
  function panelEkle(d, L) { (L || []).forEach(function (q) { d.rects.push([q[0] < 0 ? 16 : 334, q[1], 10, q[2] || 110, 'w']); }); }
  function ucl(e) { var a = AYAR.EGIM * Math.PI / 180, c = Math.cos(a) * AYAR.BOY / 2, s = Math.sin(a) * AYAR.BOY / 2 * e[2]; return [e[0] - c, e[1] - s, e[0] + c, e[1] + s]; }
  function uzak(x, y, u) { var bx = u[2] - u[0], by = u[3] - u[1], k = Math.max(0, Math.min(1, ((x - u[0]) * bx + (y - u[1]) * by) / (bx * bx + by * by))); return Math.hypot(x - u[0] - bx * k, y - u[1] - by * k); }
  // Motorun bir adımı + sekme. def.sekme yoksa yalnız E.step.
  function adim(E, s) {
    if (!s.def || !s.def.sekme) { E.step(s); return; }
    var C = E.CFG, dt = C.DT, p = s.p, ipli = !!s.rope, vx0 = (p.x - p.px) / dt, z = s.sek || (s.sek = { n: 0, t: -9, son: null, say: 0, tahta: 0, pan: [], panel: 0, enPan: 0 });
    E.step(s);
    if (s.status !== 'play') return;
    if (s.rope || ipli) { if (s.rope) { z.n = 0; z.pan = []; } return; }
    if (s.guc && s.guc.kanat > 0 || s.t - z.t < AYAR.ARA) return;
    var yon = 0, ref = null, pan = null, L = s.def.egik || [], R = C.R + 0.6, i;
    for (i = 0; i < L.length; i++) if (!(L[i] === z.son && s.t - z.t < 1) && Math.abs(L[i][1] - p.y) < 60 && uzak(p.x, p.y, ucl(L[i])) < C.R + 4) { yon = L[i][2]; ref = L[i]; break; }
    if (!ref && Math.abs(vx0) >= AYAR.EN_AZ) {
      if (vx0 < 0 && p.x <= C.WALL + R) yon = 1; else if (vx0 > 0 && p.x >= C.W - C.WALL - R) yon = -1;
      for (i = 0; !yon && i < s.rects.length; i++) { var r = s.rects[i];
        if (r.type !== 'w' || p.y < r.y - 4 || p.y > r.y + r.h + 4) continue;
        if (vx0 > 0 && p.x < r.x && r.x - p.x <= R) yon = -1; else if (vx0 < 0 && p.x > r.x + r.w && p.x - r.x - r.w <= R) yon = 1; if (yon) pan = r; }
    }
    if (!yon) return;
    var vy = (p.y - p.py) / dt, vx = Math.abs(vx0) * AYAR.GERI; if (ref) vx = Math.max(AYAR.YAN, vx); if (pan) vx = Math.max(AYAR.PANEL_YAN, vx);
    // Panel: bir uçuşta her panel bir kez tam iter (z.pan), yeniden çarpılan panel çıplak duvar sayılır. Karşılıklı panellerde zincir böyle sınırlı kalır.
    if (pan && z.pan.indexOf(pan) >= 0) pan = null;
    vy = pan ? Math.min(vy - AYAR.TAHTA_ITIS, -AYAR.PANEL_YUK) : vy - (ref ? AYAR.TAHTA_ITIS : AYAR.ITIS) * (AYAR.ZINCIR[z.n] || 0);
    vy = Math.max(vy, -C.MAXV); p.px = p.x - yon * vx * dt; p.py = p.y - vy * dt;
    if (pan) { z.pan.push(pan); z.panel++; z.enPan = Math.max(z.enPan, z.pan.length); } else z.n++;
    z.t = s.t; z.son = ref || pan; z.say++; if (ref) z.tahta++; s.air = 0;
    s.events.push({ type: 'sekme', x: p.x, y: p.y, yon: yon, tahta: !!(ref || pan), panel: !!pan, n: z.n });
  }
  function varMi(no) { return no >= 1 && no <= 10; }
  var kuruyor = false;
  // GEN: js/gen.js api. Bugünkü bölüm (createKisa) + eğimli tahtalar ve sekme kuralı
  function kur(no, GEN) {
    kuruyor = true; var d; try { d = GEN.createKisa(no); } finally { kuruyor = false; }
    if (d) { d.sekme = true; panelEkle(d, PANEL[no]); d.egik = (TAHTA[no] || []).map(function (e) { return e.slice(); }); d.pilot2 = true; if (YAZI[no]) d.yazilar = (d.yazilar || []).concat([Object.assign({}, YAZI[no])]); }
    return d;
  }
  var api = { acik: function () { return api.ACIK; }, ANAHTAR: 'kuyu.pilot2', KAPI: { bolum: 0, ilk: 1, son: 0, yildiz: 0 }, YENILIK: [], yenilikSonra: function () { return null; },
    HEPSI: 10,          // ilk 10 bölüm baştan açık (deneme; js/game.js acikMi)
    varMi: function (no) { return !kuruyor && varMi(no); }, kur: kur, grup: function (g) { return g ? (g.length >= 8 ? g.slice(0, 7) : g) + 'q' : null; },
    AYAR: AYAR, TAHTA: TAHTA, PANEL: PANEL, panelEkle: panelEkle, uclar: ucl, adim: adim, ACIK: acikBul() };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else { root.KuyuPilot2 = api; if (api.ACIK) root.KuyuPilot = api; }
})(typeof window !== 'undefined' ? window : this);
