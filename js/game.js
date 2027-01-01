/* Kuyu — ekranlar, çizim, ses ve girdi. Kurallar js/engine.js, bölümler js/levels.js ve js/gen.js. */
(function () {
  'use strict';
  // v0.99.17: oyun içi metinler dile göre (js/dil.js); kaynak Türkçe
  function dl(s, v) { return window.KuyuDil ? window.KuyuDil.T(s, v) : (v ? s.replace(/\{(\w+)\}/g, function (m, k) { return v[k] != null ? v[k] : m; }) : s); }
  function dlYer() { return window.KuyuDil && window.KuyuDil.aktif() !== 'tr' ? 'en-US' : 'tr-TR'; }
  // v0.99.73 (görsel dil Aşama 1): canvas başlık yazısı Baloo 2 800 (?eski=1'de Lilita One; js/gorunum.js)
  var O4 = !(window.KuyuGorunum && window.KuyuGorunum.oyunEski); // v0.99.82 görsel dil Aşama 4 (oyun içi), ?eski=oyun ya da ?eski=1 eski görünüş
  function afisYazi(px) { return window.KuyuGorunum ? window.KuyuGorunum.afis(px) : '800 ' + px + 'px "Baloo 2", system-ui, sans-serif'; }
  var E = window.KuyuEngine, HAND = window.KuyuLevels, GEN = window.KuyuGen, GOREV = window.KuyuGorev, EKO = window.KuyuEkonomi, IST = window.KuyuIstat, NOT = window.KuyuNotlar, HY = window.KuyuHayalet, ONLINE = window.KuyuOnline, CFG = E.CFG;
  if (window.KuyuPilot && window.KuyuPilot.ACIK) HY = null; // v0.99.92: pilotta bölüm hayaleti yok (gerçek 'kuyu.hayalet' kaydına yazılmaz)
  // v0.99.105 (Görev 34, docs/kanca2.md): kanca 2 denemesi (?kanca=2, js/gorunum.js). Kendi kaydı var ('kuyu.kanca2', ilk açılışta gerçek
  // kaydın kopyası); gerçek kayda ve hayaletlere yazılmaz, sunucuya hiçbir şey gitmez (js/online.js → kancaAcik).
  // v0.99.193: ayrı kayıt K2D'ye bakar (KuyuGorunum.kuralDeneme; bugün K2 ile aynı).
  var K2 = !!E.K2_ACIK, K2D = K2 && !!(window.KuyuGorunum && window.KuyuGorunum.kuralDeneme), HK_KEY = K2D ? 'kuyu.kanca2.hayalet' : 'kuyu.hayalet';
  var H2 = !!E.H2_ACIK, H2_KURTAR = '#bfe6ee'; // v0.99.108 (Görev 36, docs/hiz2.md): hız 2 denemesi (?hiz=2); kanca 2 de açıktır
  if (K2D) HY = null;
  var $ = function (id) { return document.getElementById(id); };
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var COL = {
    tasAcik: '#3a4743', tasKoyu: '#141c1b',
    ahsap: '#a2693a', ahsapKoyu: '#6e4223', bakir: '#d08a45', bakirKoyu: '#7a4b22',
    ip: '#eadfc4', gok: '#bfe6ee', atesbocegi: '#e8f27c', suAcik: '#5fc3c9',
    kahraman: '#f26a3a', kahramanKoyu: '#b8401b', atki: '#2fb3a6', diken: '#c9d1cf'
  };

  // ---------- kayıt ----------
  // v0.99.92 (Görev 26): ilk bölge pilotu (?pilot=1, js/pilot.js). Pilot kendi kaydında ('kuyu.pilot') yeni bir oyuncu gibi başlar;
  // gerçek kayda ('kuyu.v2'), hayalete ve cüzdana dokunmaz. Kayıt taşımaları pilotta çalışmaz (hikayeV en günceliyle başlar).
  var PILOT = window.KuyuPilot && window.KuyuPilot.ACIK ? window.KuyuPilot : null;
  var P2 = window.KuyuPilot2 && window.KuyuPilot2.ACIK ? window.KuyuPilot2 : null; // Görev 109 (?pilot2=1, js/pilot2.js): PILOT'un yerine geçer; tutuşma ve zor geçit adımı
  function motorAdim() { if (P2) P2.adim(E, sim); else E.step(sim); }
  var KEY = PILOT ? PILOT.ANAHTAR : 'kuyu.v2', ASIL_KEY = KEY;
  if (K2D) {
    KEY = P2 ? 'kuyu.kanca2.pilot2' : PILOT ? 'kuyu.kanca2.pilot' : 'kuyu.kanca2';
    try { if (!localStorage.getItem(KEY) && localStorage.getItem(ASIL_KEY)) localStorage.setItem(KEY, localStorage.getItem(ASIL_KEY)); } catch (e) {}
  }
  var save = { best: {}, last: 1, mute: false, haptics: true, endless: { score: 0, meters: 0, combo: 0 }, maxLevel: 1, profile: null, stats: { maxSpeed: 0, bestReward: 0 }, seen: {} };
  if (PILOT && window.KuyuGecis) save.hikayeV = window.KuyuGecis.SURUM_YILDIZ || window.KuyuGecis.SURUM_MAKARA; // v0.99.97: yeni pilot kaydı yıldız geçişini gerektirmez
  try { var raw = localStorage.getItem(KEY); if (raw) save = Object.assign(save, JSON.parse(raw)); } catch (e) {}
  var YENI_KAYIT = !raw; // v0.99.65 (Görev 7): bu cihazda ilk açılış (ölçüm hunisinin başı)
  if (!save.stats) save.stats = { maxSpeed: 0, bestReward: 0 };
  if (!save.seen) save.seen = {};
  // Hikâye geçişi (v0.62): 24 uzun bölüm + ikinci yolculuk (25–48) asıl Hikâye oldu. Eski bölüm kayıtları save.eskiBest'e
  // arşivlenir; geçilen eski bölümler bölgeye göre oranla yeni bölümlere çevrilir (geçildi, madalyasız: yeniden kazanılır).
  // Deneme kayıtları (save.yeniHikaye) gerçek oyundur, korunur. Toplam ödül puanı odulEk'e taşınır; notlar, finaller, cüzdan kalır.
  (function hikayeGecisi() {
    if (save.hikayeV >= 2) return;
    var eski = save.best || {}, deneme = save.yeniHikaye || {}, nb = {}, odul = 0;
    var ARALIK = [[1, 16, 1], [17, 36, 7], [37, 56, 13], [57, 76, 19], [77, 96, 25], [97, 116, 31], [117, 136, 37], [137, 156, 43]];
    Object.keys(eski).forEach(function (k) { odul += eski[k].reward || 0; });
    ARALIK.forEach(function (a) {
      var say = 0; for (var n = a[0]; n <= a[1]; n++) if (eski[n] && eski[n].done) say++;
      var k = Math.floor(say * 6 / (a[1] - a[0] + 1));
      for (var i = 0; i < k; i++) nb[a[2] + i] = { done: true, ff: 0, perfect: false, flow: false, reward: 0, speed: 0, tasindi: true };
    });
    Object.keys(deneme).forEach(function (k) { nb[k] = Object.assign({}, deneme[k]); });
    if (Object.keys(eski).length) save.eskiBest = eski;
    save.best = nb; delete save.yeniHikaye;
    save.odulEk = (save.odulEk || 0) + odul;
    var sira = 1; while (nb[sira] && nb[sira].done && sira < 48) sira++;
    save.last = sira; save.maxLevel = sira;
    try { // bölüm hayaletleri: eski numaralar silinir, deneme hayaletleri ('y1') yeni numaraya geçer
      var hk = JSON.parse(localStorage.getItem(HK_KEY) || 'null');
      if (hk && hk.bolum) { var yb = {}; Object.keys(hk.bolum).forEach(function (k) { if (k.charAt(0) === 'y') yb[k.slice(1)] = hk.bolum[k]; }); hk.bolum = yb; localStorage.setItem(HK_KEY, JSON.stringify(hk)); }
    } catch (e) {}
    save.hikayeV = 2;
    try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {}
  })();
  // Kısa bölümlere geçiş (v0.92, İstişare 6 A5.2): js/gecis.js. Bir kez çalışır (save.hikayeV 3); hayaletler de taşınır.
  (function kisaGecisi() {
    var GC = window.KuyuGecis, T = window.KuyuBolumler;
    if (!GC || !T || !T.kisaSayi || (save.hikayeV || 0) >= GC.SURUM) return;
    function ffSay(d) { return (d.rings || []).filter(function (r) { return r[2] === 'ff'; }).length; }
    var hk = null; try { hk = JSON.parse(localStorage.getItem(HK_KEY) || 'null'); } catch (e) {}
    GC.kisaGecis(save, { kisaSayi: T.kisaSayi, kaynak: function (c) { var t = T.kisaBul(c); return t && t.kaynak ? t.kaynak[0] : 0; },
      ffKisa: function (c) { return ffSay(GEN.createKisa(c)); }, ffUzun: function (k) { return ffSay(GEN.createBolum(k)); } }, hk);
    try { if (hk) localStorage.setItem(HK_KEY, JSON.stringify(hk)); localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {}
  })();
  // İkinci yolculuk kısa bölümler (v0.93, A5.3): uzun ikinci yolculuk kayıtları (84–107) kısa bölümlere (84–166) taşınır (save.hikayeV 4)
  (function ikinciGecisi() {
    var GC = window.KuyuGecis, T = window.KuyuBolumler;
    if (!GC || !GC.ikinciGecis || !T || !T.kisaSayi || (save.hikayeV || 0) !== GC.SURUM) return;
    function ffSay(d) { return (d.rings || []).filter(function (r) { return r[2] === 'ff'; }).length; }
    var hk = null; try { hk = JSON.parse(localStorage.getItem(HK_KEY) || 'null'); } catch (e) {}
    GC.ikinciGecis(save, { kisaSayi: T.kisaSayi, kaynak: function (c) { var t = T.kisaBul(c); return t && t.kaynak ? t.kaynak[0] : 0; },
      ffKisaIkinci: function (c) { return ffSay(GEN.createKisaIkinci(c)); }, ffUzunIkinci: function (u) { return ffSay(GEN.createBolum(u)); } }, hk);
    try { if (hk) localStorage.setItem(HK_KEY, JSON.stringify(hk)); localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {}
  })();
  // Faz 2 (v0.95): bölümler uzadı; en iyi süreler ve bölüm hayaletleri bir kez silinir (save.hikayeV 5), madalyalar kalır
  (function faz2() {
    var GC = window.KuyuGecis;
    if (!GC || !GC.faz2Sifirla || (save.hikayeV || 0) !== GC.SURUM_IKINCI) return;
    var hk = null; try { hk = JSON.parse(localStorage.getItem(HK_KEY) || 'null'); } catch (e) {}
    GC.faz2Sifirla(save, hk);
    try { if (hk) localStorage.setItem(HK_KEY, JSON.stringify(hk)); localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {}
  })();
  // v0.99.6 (İstişare 8 P1·7): aynalanan ikinci yolculuk bölgelerinin (Taş II, Kristal II) hayaletleri bir kez silinir (save.hikayeV 6)
  (function ayna() {
    var GC = window.KuyuGecis, T = window.KuyuBolumler;
    if (!GC || !GC.aynaSifirla || !T || !T.kisaSayi || (save.hikayeV || 0) !== GC.SURUM_FAZ2) return;
    var hk = null; try { hk = JSON.parse(localStorage.getItem(HK_KEY) || 'null'); } catch (e) {}
    GC.aynaSifirla(save, hk, function (n) { return n > T.kisaSayi && GEN.AYNA_BOLGE.indexOf((T.kisaBul(n - T.kisaSayi) || {}).bolge) >= 0; });
    try { if (hk) localStorage.setItem(HK_KEY, JSON.stringify(hk)); localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {}
  })();
  // v0.99.57: makara açıkken makaralı bölümlerin (ilk ve ikinci yolculuk) hayaletleri bir kez silinir (save.hikayeV 7)
  (function makaraHayalet() {
    var GC = window.KuyuGecis, T = window.KuyuBolumler;
    if (!GC || !GC.makaraSifirla || !T || !T.MAKARA_YAYIN || (save.hikayeV || 0) !== GC.SURUM_AYNA) return;
    var hk = null; try { hk = JSON.parse(localStorage.getItem(HK_KEY) || 'null'); } catch (e) {}
    GC.makaraSifirla(save, hk, function (n) { return T.MAKARA_BOLUM.indexOf(n > T.kisaSayi ? n - T.kisaSayi : n) >= 0; });
    try { if (hk) localStorage.setItem(HK_KEY, JSON.stringify(hk)); localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {}
  })();
  GOREV.ensure(save);
  EKO.ensure(save);
  if (ONLINE) ONLINE.kosuda = function () { return !paused && !!sim && !resultShown && !$('oyunEkrani').hidden; }; // v0.99.208: ölçüm koşu sürerken gönderilmez
  if (ONLINE && ONLINE.olay) ONLINE.olay('acilis', 0); // v0.99.10: ölçüm (kapalıysa hiçbir şey yapmaz)
  if (ONLINE && ONLINE.olay && YENI_KAYIT) ONLINE.olay('yeni', 0); // v0.99.65: ilk açılış (huni: yeni → b_ilk 1, 3, 5, 10)
  if (ONLINE && ONLINE.huniGun) { if (YENI_KAYIT) ONLINE.ilkKur(); ONLINE.huniGun(); } // Görev 102: bırakma hunisi, ilk oturum
  // v0.99.86 (Görev 24, kapalı deneme): ?deneme=<etiket> ile gelen cihaz (js/online.js → denemeKur). Etiketsizse DNM null ve aşağıdaki
  // deneme çağrılarının hiçbiri çalışmaz. Yalnız ölçüm ve koşu dışı soru kartı; oyun mantığı aynı.
  var DNM = ONLINE && ONLINE.denemeGrup && ONLINE.denemeGrup() ? ONLINE : null;
  if (DNM) DNM.denemeOturum(); // d_oturum, d_donus
  // v0.99.5: bölge sonu ödülleri geriye dönük (bölgenin son bölümü geçilmişse; sessiz, Koleksiyon'da görünür)
  var bolgeOdulGeri = 0;
  IST.ensure(save);
  var kayitKilitli = false; // v0.99.141 (js/hesap.js): hesaptan gelen kayıt yazıldı ya da çıkış yapıldı, sayfa yenileniyor; bellekteki eski kayıt üstüne yazılmaz
  function persist() { if (kayitKilitli) return; try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} }

  // ---------- dolap görünümü (js/ekonomi.js) ----------
  var GORUNUM = null;
  function look() { if (!GORUNUM) GORUNUM = EKO.gorunum(save); return GORUNUM; }
  // Karakter ve takı çizimi (v0.76, js/karakter.js): Çıra'nın gövdesi korCiz; diğer karakterler ve takılar modülde
  var KK = window.KuyuKarakter;
  if (KK) KK.kur({ korCiz: function (c, x, y, r, t, r1, r2) { korCiz(c, x, y, r, t, r1, r2); }, renk: renk, eski: !!(window.KuyuGorunum && window.KuyuGorunum.eski) }); // v0.99.79: ?eski=1 eski takı çizimi
  function renk(c, t) { return c === 'gokkusagi' ? 'hsl(' + Math.round((t || performance.now()) / 12 % 360) + ',85%,62%)' : c === 'kuzey' ? kuzeyRenk(t, 0) : c; }
  // v0.99.60 (aylık pass, Ocak 2027): kuzey ışığı ipi; yeşil, turkuaz, mor ve pembe ip boyunca akar (k: ip üstünde 0–1)
  var KUZEY = [[95, 255, 176], [47, 211, 192], [143, 125, 255], [255, 122, 217]];
  function kuzeyRenk(t, k) {
    var f = (((t || performance.now()) / 900 + (k || 0) * 1.6) % 4 + 4) % 4, i = Math.floor(f), a = KUZEY[i], b = KUZEY[(i + 1) % 4], q = f - i;
    return 'rgb(' + [0, 1, 2].map(function (j) { return Math.round(a[j] + (b[j] - a[j]) * q); }).join(',') + ')';
  }
  // İp çizgisinin rengi (x0,y0 → x1,y1): kuzey ışığında akan geçiş, diğerlerinde düz renk
  function ipBoya(c, ip, x0, y0, x1, y1, t) {
    if (KK && KK.IP && KK.IP[look().ipSekil]) return KK.IP[look().ipSekil].boya(c, x0, y0, x1, y1, t || performance.now()); // sezon ipleri (js/karakter.js → IP)
    if (ip !== 'kuzey') return renk(ip, t);
    var g = c.createLinearGradient(x0, y0, x1, y1); t = t || performance.now();
    for (var k = 0; k <= 4; k++) g.addColorStop(k / 4, kuzeyRenk(t, k / 4));
    return g;
  }
  function scarfCol(t) { return renk(look().atki, t); }
  function trailCol(t) { var c = look().iz; return c === 'atki' ? scarfCol(t) : renk(c, t); }
  function ropeCol() { return renk(look().ip); }
  // Kanca biçimi: başlangıç noktasında, aci yönüne bakar. Kalp ve yıldız döndürülmez (hep dik okunsun).
  function kancaCiz(c, bicim, renkK, aci) {
    if (aci && bicim !== 'kalp' && bicim !== 'yildiz') c.rotate(aci);
    c.strokeStyle = renkK || '#cfd7d4'; c.fillStyle = renkK || '#cfd7d4'; c.lineWidth = 2; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath();
    if (bicim === 'capa') {
      c.moveTo(-6, 0); c.lineTo(4, 0); c.moveTo(-3, -3.5); c.lineTo(-3, 3.5);
      c.moveTo(5.5, -4.5); c.arc(0.5, 0, 5, -1.1, 1.1); c.stroke();
      c.beginPath(); c.arc(-7.5, 0, 1.6, 0, Math.PI * 2); c.stroke();
    } else if (bicim === 'yildiz') {
      for (var i = 0; i < 10; i++) { var a = i * Math.PI / 5, rr = i % 2 ? 2.4 : 6; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
      c.closePath(); c.fill();
    } else if (bicim === 'kalp') {
      // dik kalp, ucu aşağıda
      c.moveTo(0, 5.5); c.bezierCurveTo(-2, 2, -7, -0.5, -5.5, -3.8); c.bezierCurveTo(-4, -6.5, -1, -6, 0, -3.2);
      c.bezierCurveTo(1, -6, 4, -6.5, 5.5, -3.8); c.bezierCurveTo(7, -0.5, 2, 2, 0, 5.5); c.closePath(); c.fill();
    } else if (bicim === 'hilal') {
      c.lineWidth = 2.6; c.arc(-1, 0, 5, 1.05, 5.23); c.stroke();
    } else if (bicim === 'elmas') {
      c.moveTo(6.5, 0); c.lineTo(0, -4.2); c.lineTo(-6.5, 0); c.lineTo(0, 4.2); c.closePath(); c.fill();
    } else { // ok (varsayılan)
      c.moveTo(-4, 0); c.lineTo(4, 0); c.moveTo(4, 0); c.lineTo(0, -5); c.moveTo(4, 0); c.lineTo(0, 5); c.stroke();
    }
  }

  // ---------- bölümler ----------
  var genCache = {};
  // Hikâye (v0.92, İstişare 6 A5.2): 83 kısa bölüm (1–83, gen.createKisa; her biri tek fikir, fener yok). Eski 24 uzun bölüm oyundan
  // kalktı (save.uzunBest). v0.93 (A5.3): ikinci yolculuk da kısa bölümler, 84–166 (gen.createKisaIkinci(n − 83)); eski uzun ikinci yolculuk save.uzunIkinci.
  var KISA_SAYI = (window.KuyuBolumler && window.KuyuBolumler.kisaSayi) || 0, BOLUM_SAYI = KISA_SAYI * 2;
  function kisaMi(n) { return n >= 1 && n <= KISA_SAYI; }
  function noYazi(n) { return n > 3000 ? (window.KuyuSarnic ? window.KuyuSarnic.imzaNo()[n - 3001] : n - 3000) : n > 2000 ? 'M' + (n - 2000) : n > 1000 ? 'D' + (n - 1000) : n; } // ekranda görünen numara (v0.92'den beri bölüm numarasıyla aynı; v0.99.45: yüzen halka denemesi D1–D4)
  function levelDef(n) {
    n = Math.floor(n) || 1;
    if (sarnicMi(n)) return sarnicDef(n);
    n = Math.max(1, Math.min(BOLUM_SAYI, n));
    if (!genCache[n]) { genCache[n] = kisaMi(n) ? GEN.createKisa(n) : GEN.createKisaIkinci(n - KISA_SAYI); kraliceKur(genCache[n], n); }
    return genCache[n];
  }
  // v0.99.19 (İstişare 10, Törehan 01/12): kraliçe ateşböceği. Taş Kuyu'da yok; 19. bölümden itibaren her 4 bölümde bir
  // (ikinci yolculukta aynı sıra: 102, 106, …). Yeni nesne yok: bölümdeki ateşböceği halkalarından biri kraliçe olur.
  // Önce fırlatma yolunun ateşböceği (akış ister), yoksa duvara en yakın olan; bekçinin notunun halkası seçilmez.
  function kraliceBolum(n) { var k = n > KISA_SAYI ? n - KISA_SAYI : n; return I10 && k >= 19 && (k - 19) % 4 === 0; }
  // v0.99.70: ateşböcekleri akış yoluna taşınınca (gen.js → ffYerUygula) kraliçe yine eski halkalardan seçilir (d.ffIlk); o halka taşınmaz.
  function kraliceKur(d, n) {
    if (!d || !kraliceBolum(n)) return;
    var ilk = d.ffIlk ? Object.assign({}, d, { rings: d.ffIlk }) : d;
    var not = !d.ikinci && d.not && NOT && NOT.halka ? NOT.halka(ilk) : null;
    var aday = (ilk.rings || []).filter(function (r) { return r[2] === 'ff' && !(not && r[0] === not[0] && r[1] === not[1]); });
    if (!aday.length) return;
    var dal = aday.filter(function (r) { return r[3] === 'dal'; });
    var sec = (dal.length ? dal : aday).slice().sort(function (a, b) { return Math.abs(b[0] - 180) - Math.abs(a[0] - 180) || a[1] - b[1]; })[0];
    // v0.99.117: hız 2 örtüsü kraliçenin halkasını taşıdıysa (js/uyarlama.js) kraliçe yeni halkasında; kapalıyken kraliçe hiç taşınmaz
    var EY = d.ffEskiYer || {}; for (var ek in EY) if (EY[ek][0] === sec[0] && EY[ek][1] === sec[1]) sec = ek.split(',').map(Number);
    if (!(d.rings || []).some(function (r) { return r[2] === 'ff' && r[0] === sec[0] && r[1] === sec[1]; })) return;
    d.kralice = [sec[0], sec[1]];
  }
  // Bölgeler: kısa bölümlerin tarifindeki bölgeden (Taş 1–18, Maden 19–36, Kristal 37–60, Kule 61–83); ikinci yolculukta aynı aralıklar + 83
  var BOLGE_ARALIK = (function () {
    var T = window.KuyuBolumler, out = [], son = null;
    for (var n = 1; n <= KISA_SAYI; n++) {
      var bi = (T.kisaBul(n) || {}).bolge || 0;
      if (!son || son.bi !== bi) { son = { bi: bi, a: n, b: n, ikinci: false }; out.push(son); } else son.b = n;
    }
    out.slice().forEach(function (r) { out.push({ bi: r.bi, a: r.a + KISA_SAYI, b: r.b + KISA_SAYI, ikinci: true }); });
    return out;
  })();
  var SARNIC_ARALIK = { bi: 4, a: 167, b: 206, ikinci: false, sarnic: true }; // v0.99.51: Sarnıç tek bölge (bölge sonu 206; ödülü Aşama 2 adım 5)
  function bolgeAraligi(n) { if (n >= SARNIC_ARALIK.a && n <= SARNIC_ARALIK.b) return SARNIC_ARALIK; for (var i = 0; i < BOLGE_ARALIK.length; i++) if (n >= BOLGE_ARALIK[i].a && n <= BOLGE_ARALIK[i].b) return BOLGE_ARALIK[i]; return BOLGE_ARALIK[0]; }
  (function () {
    var bst = save.best || {};
    BOLGE_ARALIK.forEach(function (r) { if (bst[r.b] && bst[r.b].done && EKO.bolgeOdul(save, EKO.bolgeOdulAnahtar(r.bi, r.ikinci))) bolgeOdulGeri++; });
    if (EKO.SARNIC_ESYA && bst[SARNIC_ARALIK.b] && bst[SARNIC_ARALIK.b].done && EKO.bolgeOdul(save, 'sarnic1')) bolgeOdulGeri++; // v0.99.54
    if (bolgeOdulGeri) { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} }
  })();

  // ---------- ses ----------
  var audio = null;
  function muzikAcik() { return save.muzik !== false; }
  function ac() {
    if (save.mute && !muzikAcik()) return null;
    if (!audio) { try { audio = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
    if (audio.state !== 'running' && audio.state !== 'closed' && !document.hidden) audio.resume(); // iPhone'da arama ya da Siri'den sonra durum 'interrupted' olabilir (v0.99.177)
    if (window.KuyuMuzik) window.KuyuMuzik.baslat(audio, muzikAcik());
    return audio;
  }
  var MZ = { sahne: function (s) { if (window.KuyuMuzik) window.KuyuMuzik.sahne(s); }, kis: function (k) { if (window.KuyuMuzik) window.KuyuMuzik.kis(k); } };
  function tone(freq, dur, type, vol, slide) {
    if (save.mute) return; // efektler kapalı (müzik ayrı)
    var a = ac(); if (!a) return;
    var o = a.createOscillator(), g = a.createGain(), t = a.currentTime;
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    g.gain.setValueAtTime(vol || 0.12, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  var SFX = {
    // menü dokunuşu (v0.78): kısa tık; ana düğmelerde (OYNA, Al, GİY) biraz daha dolgun ve yükselen
    dokun: function () { tone(1180, 0.045, 'triangle', 0.035, 1500); },
    dokunAna: function () { tone(520, 0.07, 'triangle', 0.05, 880); setTimeout(function () { tone(1040, 0.06, 'sine', 0.03); }, 35); },
    fire: function () { tone(520, 0.08, 'triangle', 0.05, 900); },
    attach: function () { tone(180, 0.12, 'square', 0.06, 90); },
    // akış bir melodiye döner (v0.67): her tutunma pentatonik dizide bir nota yükselir, üstte hafif bir oktav
    combo: function (n) { var f = akisNota(n); tone(f, 0.12, 'triangle', 0.07); tone(f * 2, 0.09, 'sine', 0.02); },
    clink: function () { tone(1400, 0.07, 'square', 0.04, 1900); },
    slip: function () { tone(500, 0.2, 'sawtooth', 0.04, 200); },
    firefly: function () { tone(880, 0.12, 'sine', 0.09); setTimeout(function () { tone(1320, 0.16, 'sine', 0.08); }, 70); },
    // v0.99.41 açılış yolu: bir giriş açıldı (iki nota + kısa titreşim)
    acilis: function (titre) { tone(659, 0.14, 'triangle', 0.06); setTimeout(function () { tone(988, 0.22, 'triangle', 0.06); }, 130); if (titre) buzz([18, 60, 28]); },
    gate: function () { tone(110, 0.35, 'sawtooth', 0.06, 70); },
    dead: function () { tone(300, 0.3, 'sawtooth', 0.06, 60); },
    won: function () { [660, 880, 1100, 1320].forEach(function (f, i) { setTimeout(function () { tone(f, 0.18, 'triangle', 0.08); }, i * 90); }); },
    // TAM: parlak akor (üç nota birlikte); her 3. art arda TAM'da üstüne bir nota daha
    tam: function (seri3) {
      [784, 988, 1175].forEach(function (f) { tone(f, 0.22, 'sine', 0.032); });
      setTimeout(function () { tone(seri3 ? 1760 : 1568, 0.2, 'sine', 0.04); }, 55);
    },
    // akış koptu: son notadan aşağı kayan ses
    kopus: function (n) { var f = akisNota(n); tone(f, 0.32, 'triangle', 0.04, f / 2.6); },
    // v0.99.100 · Fener ışığı (yalnız ?cila=1): bugün sesi olmayan anlara C takımından yumuşak sesler (vitrin/asama6.js)
    cBildirim: function () { tone(880, 0.4, 'sine', 0.022); setTimeout(function () { tone(1320, 0.35, 'sine', 0.016); }, 90); },
    cYildiz: function (i) { tone([1047, 1319, 1568][i % 3], 0.3, 'sine', 0.028); }
  };
  // ---------- his (v0.67): yalnız görüntü, ses ve titreşim; fizik, nişan ve botlar etkilenmez ----------
  var PENTA = [0, 2, 4, 7, 9];
  function akisNota(n) { var k = Math.max(0, (n || 2) - 2), o = Math.min(2, Math.floor(k / 5)); return 392 * Math.pow(2, (PENTA[k % 5] + 12 * o) / 12); }
  // Titreşim desenleri: hepsi ayarlardaki titreşim anahtarına bağlı (buzz)
  var TIT = { tutun: 8, kutu: 14, tam: [10, 35, 14], alev: function (s) { return 40 + 15 * s; }, su: [25, 45, 25, 45, 70], dusus: [90] };
  // Zaman: TAM'da kısa donma (hit-stop), uzun akışta (x10, x20, x30) kısa ağır çekim. Yalnız gerçek zaman bekletilir;
  // motor aynı sabit adımlarla ilerler, uçuş hızı aynı kalır. Hareket azaltma açıksa ağır çekim yok.
  var durak = 0, yavas = 0, YAVAS_SURE = 0.6, nefes = 0, NEFES_SURE = 0.34, vurgu = null, ezil = null;
  function zamanOlcek(dt) {
    if (durak > 0) { durak -= dt; return 0; }
    if (yavas > 0) { yavas = Math.max(0, yavas - dt); return 1 - 0.4 * Math.sin(Math.PI * (1 - yavas / YAVAS_SURE)); }
    return 1;
  }
  function hisSifirla() { durak = 0; yavas = 0; nefes = 0; vurgu = null; ezil = null; hizSifirla(); }
  // Tatmin anları (v0.68, İstişare 3 Aşama B): kovaya varış, fener yanması, uzun akış, düşüş ve dönüş. Yalnız görüntü ve ses.
  var anlar = null, kenarIsi = 0, UNVAN = ['Isındın!', 'Yanıyorsun!', 'KOR!'];
  var akisParla = false; // v0.99.19: akış hedefine varınca üst paneldeki akış rozeti bir kez parlar
  // v0.99.19: İstişare 10 oyun içi yenilikleri (akış kademeleri, kraliçe ateşböceği, bitiş sesi, harita izi).
  // Karşılaştırma testi için adrese ?i10=0 eklenince kapanır; geri dönüş etiketi geri-donus-v0.99.18.
  var I10 = !/[?&]i10=0(&|$)/.test(location.search);
  // v0.99.23 (Törehan 01/12): tırmanırken okunacak yazı yok; her an kendi animasyonu, sesi ve titreşimiyle hissettirir.
  // Karşılaştırma için adrese ?yazi=1 eklenince eski yüzen yazılar ve tırmanış ortası kartlar geri gelir.
  var YAZI = /[?&]yazi=1(&|$)/.test(location.search);
  // v0.99.72 (Görev 15 Aşama 1, docs/firlatma-inceleme.md): yukarı fırlatma denemesi ?firlat=his | 1 | 2 (?firlat=0 kapatır); oturum
  // boyunca kalır (sessionStorage, ?su= gibi). Yalnız Hikâye bölümlerinde ve bot maçlarında (iki tarafa); Günlük, Haftalık, meydan
  // okuma, canlı ve oda bugünkü kuralla. his: yalnız his (çömel-geril, ip şaklaması, halka titremesi, hız izi, kamera itmesi, "vın",
  // titreşim, tepe süzülmesi); 1 ve 2: his + motor adayı (js/engine.js → FIRLAT). Deneme koşuları ve maçları ölçüme gönderilmez.
  var FIRLAT_DENEME = (function () {
    try { var m = /[?&]firlat=(his|1|2|0)(&|$)/.exec(location.search); if (m) { if (m[1] === '0') sessionStorage.removeItem('hoook.firlat'); else sessionStorage.setItem('hoook.firlat', m[1]); }
      var v = sessionStorage.getItem('hoook.firlat'); return v === 'his' || v === '1' || v === '2' ? v : null; } catch (e) { return null; }
  })();
  var FIRLAT_ADAY = FIRLAT_DENEME && E.firlatAday ? E.firlatAday(FIRLAT_DENEME) : null;
  // bu koşuda deneme açık mı (Hikâye ya da bot maçı); FH(): fırlatma hissi çizilsin mi
  function firlatKosu() { return !!(FIRLAT_ADAY && sim && sim.firlat); }
  function FH() { return firlatKosu() && sim.firlat.his; }
  // deneme koşusunda görev ve başarıma giden akış, hedefle aynı çarpanla küçülür (ek akış görevleri kolaylaştırmasın)
  function firlatAkisGorev(n) { return firlatKosu() && FIRLAT_ADAY.akisHedef ? Math.round(n / FIRLAT_ADAY.akisHedef) : n; }
  // Nişan çizgisi (docs/nisan-cizgisi.md): v0.99.87 deneme (Görev 25 A), v0.99.89 sakinleştirme, v0.99.91 (Görev 28, Törehan 13/12:
  // "b ayarı olsun", "her yerde açık") herkese ve her modda varsayılan açık: ince çizgi + b degradesi (Çıra'nın yanında saydam,
  // hedefe doğru belirgin). Yalnız çizim: hedef drawAimMarkers'ın zaten hesapladığı E.aim sonucu, motor, nişan kuralı, protokol ve
  // tekrar/hayalet kayıtları aynı. Kapışma'da yalnız kendi Çıra'n (rakip silüet olarak çizilir, çizgisi yok). Ayarlar → "Nişan
  // çizgisi" (save.nisan, false = kapalı). ?nisan=0 karşılaştırma için oturum boyunca kapatır (sessionStorage hoook.nisan = '0'),
  // eski ?nisan=cizgi | cizgi2 adresleri zararsız: açık bırakır (oturum kapatmasını siler). Deneme işareti ve ölçüm dışlaması kalktı.
  var NISAN_KAPALI = (function () {
    try { var m = /[?&]nisan=(cizgi|cizgi2|0)(&|$)/.exec(location.search); if (m) { if (m[1] === '0') sessionStorage.setItem('hoook.nisan', '0'); else sessionStorage.removeItem('hoook.nisan'); }
      sessionStorage.removeItem('hoook.nc'); return sessionStorage.getItem('hoook.nisan') === '0'; } catch (e) { return false; }
  })();
  function nisanAcik() { return !NISAN_KAPALI && save.nisan !== false; }
  // v0.99.21: sarkıt denemesi. Adrese ?kural=sarkit eklenince Günlük Kuyu düğmesi "Sarkıt günü" kuralıyla bir deneme koşusu
  // açar: gerçek Günlük Kuyu, deneme hakkı, sıralama, ödül, görev ve ölçüm etkilenmez.
  var SARKIT_DENEME = I10 && /[?&]kural=sarkit(&|$)/.test(location.search), sarkitDeneme = false;
  // v0.99.45 (Sarnıç, Paket 1 Aşama 1): yüzen halka denemesi. ?deneme=yuzen adresi açılıştan sonra js/sarnic.js'in deneme
  // bölümlerini (D1–D4) açar; menüye bağlı değil. Kayıt, ödül, altın, görev, istatistik ve hayalet etkilenmez (sarkıt denemesi gibi).
  // v0.99.46: yüzen halka beğenilmedi (Törehan 06/12); yerine makara halkası denemesi ?deneme=tasiyici (M1–M4, numara 2000 + i).
  // İkisi aynı deneme akışını kullanır: denemeTur 'yuzen' ya da 'makara'.
  var yuzDeneme = 0, yuzKart = false, denemeTur = 'yuzen', makKart = false;
  // v0.99.33 (İstişare 11 Görev 2): altın. v0.99.38 (Törehan 06/12): altın 10. bölümden (Günlük Kuyu ile) toplanır, Ranked
  // 36. bölümde (Maden'in sonu) açılır; oyuncu Ranked'e birikimle gelir. Ranked'i önceden açmış kayıt (hediye alınmış ya da
  // ranked maç oynanmış) açık kalır; ilerlemesi olan eski kayıtta ikisi de hemen açık. Öncesinde kayda dokunmaz (?altin=1 zorla açar). Hangi ateşböceğinin altın taşıdığı EKO.altinTasir ile (rastgele
  // sayıya dokunmaz); toplanan altın koşu sonunda ödenir. Sikke ateşböceğinin sağ üstünde; günün tavanı dolunca çizilmez.
  var ALTIN_ZORLA = /[?&]altin=1(&|$)/.test(location.search), ALTIN_ACILIS = 10, RANKED_ACILIS = 36, altinSim = null, altinK = null, altinP = 0, altinRun = [];
  function rankedAcik() { return ALTIN_ZORLA || save.kademe === 'hepsi' || siradakiBolum() - 1 >= RANKED_ACILIS || !!(save.altin && save.altin.hediye) || !!(save.rank && save.rank.mac > 0); }
  function altinAcik() { return rankedAcik() || siradakiBolum() - 1 >= ALTIN_ACILIS; }
  function altinDurum() {
    if (!sim) return null;
    if (altinSim !== sim) {
      altinSim = sim; altinRun = []; altinK = null; altinP = 0;
      if (sarkitDeneme || yuzDeneme || meydan || !altinAcik()) {} // deneme ve meydan okuma altın vermez
      else if (mode === 'level') { altinK = 'b' + levelNo; altinP = EKO.altinOlasilik(siradakiBolum(), levelNo); }
      else if (mode === 'endless' && dailyKey) { altinK = 'g'; altinP = EKO.ALTIN.gunlukOlasilik; } // Haftalık ve Kapışma vermez
    }
    return altinK && altinP > 0 ? { gun: dailyKey || todayKey(), k: altinK, P: altinP } : null;
  }
  function altinVar(f) {
    var d = altinDurum(); if (!d || !EKO.altinUygun(f)) return false;
    if (EKO.altinKayit(save, d.gun).bugun + altinRun.length >= EKO.ALTIN.tavan) return false; // günün tavanı doldu: sikke yok
    return EKO.altinTasir(save, d.gun, d.k, altinKimlik(f), d.P);
  }
  // v0.99.70: Hikâye'de yeri değişen ateşböceğinin altın kimliği eski yeri (gen.js → ffYerUygula, def.ffEskiYer). Böylece hangi
  // ateşböceğinin altın taşıdığı değişmez ve yayın günü önceki yerde alınmış altın yeni yerde yeniden çıkmaz.
  function altinKimlik(f) {
    var m = mode === 'level' && def ? def.ffEskiYer : null, o = m && m[Math.round(f.x) + ',' + Math.round(f.y)];
    return EKO.altinId(o ? { x: o[0], y: o[1] } : f);
  }
  function altinNokta(x, y, t) { // ateşböceğinin sağ üstünde iple asılı küçük sikke (sarı-turuncu, koyu kenarlı); kraliçe büyük, mor ve taçlı
    var sx = x + 9, sy = y - 10 + Math.sin(t / 300 + x) * 1.2;
    ctx.strokeStyle = 'rgba(239,226,196,.7)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(x + 3, y - 4); ctx.lineTo(sx, sy - 4); ctx.stroke();
    ctx.fillStyle = '#15112a'; ctx.beginPath(); ctx.arc(sx, sy + 0.9, 5.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8961c'; ctx.beginPath(); ctx.arc(sx, sy, 4.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd24a'; ctx.beginPath(); ctx.arc(sx - 0.5, sy - 0.5, 3.1, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff6c8'; ctx.fillRect(sx - 1.9, sy - 2.1, 1.3, 1.3);
  }
  // sonuç kartı satırı için: bu koşuda ödenen altın ve günün sayacı (altın kapalıysa null)
  function altinBilgi(n) { var d = altinDurum(); if (!d) return null; return { n: n || 0, bugun: EKO.altinKayit(save, d.gun).bugun, tavan: EKO.ALTIN.tavan }; }
  // ---------- aylık pass (v0.99.60, İstişare 12, Görev 4: js/pass.js) ----------
  // PP her moddan: Hikâye (yeni bölüm, yeni madalya), Günlük, Haftalık, Kapışma ve tamamlanan görevler. Sezon takvim ayı (rank gibi
  // yerel ay); ?ay=2027-01 deneme için ayı değiştirir. Kademeli açılışta pass Görevler'le (5. bölüm) açılır; öncesinde PP birikir ama
  // sonuç kartında satır yok. Koşu sırasında yazı yok; sonuç kartında tek satır (+PP, çubuk, basamak).
  var PASS = window.KuyuPass || null, PASS_AY = (/[?&]ay=(\d{4}-\d{2})(&|$)/.exec(location.search) || [])[1] || null;
  function passAy() { return PASS_AY || todayKey().slice(0, 7); } // Türkiye saati: gün, pass ve rank aynı anda döner (v0.99.171)
  function passAcik() { return !!PASS && !!(window.KuyuScreens && window.KuyuScreens.ozAcik ? window.KuyuScreens.ozAcik('gorev') : true); }
  function passKayit() { var ay0 = save.pass && save.pass.ay, p = PASS.kayit(save, passAy()); if (p.ay !== ay0) persist(); return p; }
  var passKos = null; // bu sonuç kartının PP'si: { pp, once, sonra, adet }
  function passOlay(tur, v) {
    if (!PASS) return null;
    passKayit();
    var r = PASS.olay(save, passAy(), todayKey(), tur, v);
    if (!passKos) passKos = { pp: 0, once: r.once, adet: r.adet };
    passKos.pp += r.pp; passKos.sonra = r.sonra;
    if (ONLINE && ONLINE.olay) for (var b = r.once.basamak + 1; b <= r.sonra.basamak; b++) ONLINE.olay('pass_basamak', b); // ölçüm: basamağa varış
    persist();
    return r;
  }
  function sezonSimge() { return PASS.sezon((save.pass && save.pass.ay) || passAy()).simge; }
  function sezonIk() { return IKA(sezonSimge()); } // sezonun küçük işareti (v0.99.173)
  function passOran(o) { var B = PASS.BEDEL; return o.basamak >= passKos.adet ? 1 : (o.pp - o.basamak * B) / B; }
  function passIcYazi(o) { var B = PASS.BEDEL; return o.basamak >= passKos.adet ? passKos.adet + '/' + passKos.adet : (o.pp - o.basamak * B) + '/' + B; }
  // Sonuç kartı satırı (kar tanesi, +PP, çubuk, basamak); PP yoksa ya da pass kilitliyse boş
  function passSatir() {
    if (!passKos || passKos.pp <= 0 || !passAcik()) return '';
    var o = passKos.once;
    // v0.99.83: yeni görünüşte basamak yazısı çubuğun dışında (3/150 çubuğa sığmıyordu), kimlikler aynı (passOynat)
    if (O4) return '<div class="pass-sonuc o4p" id="passSonuc" role="img" aria-label="' + dl('Sezon: +{n} PP, {b}. basamak', { n: passKos.pp, b: passKos.sonra.basamak }) + '">' + sezonIk() +
      '<b class="ps-pp">' + dl('+{n} PP', { n: passKos.pp }) + '</b><span class="ps-cubuk"><i id="psDolu" style="width:' + (passOran(o) * 100).toFixed(1) + '%"></i></span><span class="ps-yazi" id="psYazi">' + passIcYazi(o) + '</span>' +
      '<b class="ps-no" id="psNo">' + o.basamak + '</b></div>';
    return '<div class="pass-sonuc" id="passSonuc" role="img" aria-label="' + dl('Sezon: +{n} PP, {b}. basamak', { n: passKos.pp, b: passKos.sonra.basamak }) + '">' + sezonIk() +
      '<b class="ps-pp">' + dl('+{n} PP', { n: passKos.pp }) + '</b><span class="ps-cubuk"><i id="psDolu" style="width:' + (passOran(o) * 100).toFixed(1) + '%"></i><span id="psYazi">' + passIcYazi(o) + '</span></span>' +
      '<b class="ps-no" id="psNo">' + o.basamak + '</b></div>';
  }
  // Kart açıldıktan sonra çubuk dolar; basamak geçildiyse satır sarıya döner, kısa ses
  function passOynat() {
    var el = $('passSonuc'); if (!el || !passKos) return;
    var k = passKos, dolu = $('psDolu'), son = function () { $('psYazi').textContent = passIcYazi(k.sonra); $('psNo').textContent = k.sonra.basamak; dolu.style.width = (passOran(k.sonra) * 100).toFixed(1) + '%'; };
    if (k.sonra.basamak > k.once.basamak) {
      setTimeout(function () { dolu.style.width = '100%'; }, 650);
      setTimeout(function () {
        el.classList.add('gecti'); dolu.style.transition = 'none'; dolu.style.width = '0%'; void dolu.offsetWidth; dolu.style.transition = ''; son();
        if (!reduceMotion) { el.classList.remove('salla'); void el.offsetWidth; el.classList.add('salla'); }
        tone(784, 0.14, 'triangle', 0.045); setTimeout(function () { tone(1175, 0.2, 'triangle', 0.045); }, 110); buzz([8, 30, 8]);
      }, 1250);
    } else setTimeout(son, 650);
  }
  // v0.99.118 (Görev 45, js/odul.js): yarışla kazanılan ödüller, yalnız ?yaris=2 açıkken; kayıt save.yaris.kazan
  var OD = window.KuyuOdul && window.KuyuOdul.ACIK ? window.KuyuOdul : null;
  // v0.99.146 (Görev 64): kart ve pencere tuvalleri ekranın gerçek piksel oranında (en çok 3); koşu içi çizimin sınırı (DPR) ayrı
  function ekranOrani() { return Math.min(3, window.devicePixelRatio || 1); }
  function tuvalBoy(c, birim) { var px = Math.ceil((c.clientWidth || birim) * ekranOrani()); if (c.width !== px || c.height !== px) c.width = c.height = px; return px / birim; } // kare tuval; dönen: çizim birimi başına piksel
  // Küçük portre: karakter ve kademenin çerçevesi (Yarışma şeridi, sonuç kartı). gor: rakibin kuşandığı kimlikler (yoksa oyuncu)
  function portre(kademe, gor) {
    if (!KK) return '';
    var S = 96, cv = document.createElement('canvas'), c = cv.getContext('2d'), L = gor ? EKO.gorunum(save, gor) : look(), px = Math.max(S, Math.ceil(48 * ekranOrani())); cv.width = cv.height = px; c.scale(px / S, px / S); // 48: en büyük gösterim
    c.save(); c.beginPath(); c.arc(S / 2, S * 0.51, S * 0.35, 0, 6.29); c.fillStyle = '#241d42'; c.fill(); c.clip(); KK.ciz(c, S / 2, S * 0.55, S * 0.2, 0, L, { x: 0.3, y: -0.5 }); c.restore();
    if (kademe != null) KK.cerceve(c, 'rank-' + kademe, S * 0.16, S * 0.16, S * 0.68, 0);
    return cv.toDataURL();
  }
  // Sunucunun rank yanıtı (tek giriş yeri): yeni açılan ödülleri döner
  function odulRank(v) { if (!OD || !v) return []; var L = (v.kazan ? OD.kazanYaz(save, v.kazan, window.KuyuOnline.hesapOzet()) : []).concat(OD.rankYaz(save, v)); GORUNUM = null; persist(); return L; }
  // Profil süsü (çerçeve, rozet): kuşanılanın küçük resmi (data URL); "Yok" ise null. Ana ekran, Profil, Kapışma VS kartı.
  var SUS_BELLEK = {};
  function profilSus(kusan) { // kusan: başkasının kuşandığı kimlikler (v0.99.61 canlı rakip); verilmezse oyuncununki
    var k = kusan || (OD ? EKO.kusanilan(save) : (save.dolap && save.dolap.kusan)) || {}, out = { cerceve: null, rozet: null };
    ['cerceve', 'rozet'].forEach(function (t) {
      var it = EKO.item(k[t]); if (!it || !it.renk || !KK) return;
      if (it.yaris && t === 'rozet') { out[t] = window.KuyuOdulCiz.rozetSrc(it.kademe); return; }
      if (!SUS_BELLEK[it.id]) {
        var cv = document.createElement('canvas'), S = 96, px = Math.max(S, Math.ceil((t === 'cerceve' ? 104 : 32) * ekranOrani())); cv.width = cv.height = px; var c = cv.getContext('2d'); c.scale(px / S, px / S); // Kapışma kartında çerçeve 104 px
        if (t === 'cerceve') KK.cerceve(c, it.renk, S * 0.14, S * 0.12, S * 0.72, 0.6); else KK.rozet(c, it.renk, S / 2, S * 0.4, S * 0.3, 0.6);
        SUS_BELLEK[it.id] = cv.toDataURL();
      }
      out[t] = SUS_BELLEK[it.id];
    });
    return out;
  }
  function altinOdeKos() {
    var d = altinDurum(); if (!d) return 0;
    if (d.k === 'g' && sim.status === 'won') altinRun = altinRun.concat(EKO.altinBitisIdler()); // v0.99.34: Günlük'ü bitirene günde bir kez +2
    if (!altinRun.length) return 0;
    var n = EKO.altinOde(save, d.gun, d.k, altinRun); altinRun = []; return n;
  }
  function anlarSifirla() { anlar = { kova: null, akanlar: [], dalga: [], unvan: null, sonme: null, yanma: null }; kenarIsi = 0; }
  anlarSifirla();
  function setMuteIcon() {
    if (!$('sesBtn')) return; // ses düğmesi artık duraklatma panelinde
    $('sesBtn').innerHTML = save.mute
      ? IKA('sesKapali')
      : IKA('sesAcik');
    $('sesBtn').setAttribute('aria-label', dl(save.mute ? 'Sesi aç' : 'Sesi kapat'));
  }

  // v0.90: arayüz ikonları (js/ikon.js); yazı simgeleri yerine çizilmiş SVG
  function IKS(ad, cls, boy) { return window.KuyuIkon ? window.KuyuIkon.svg(ad, cls, boy) : ''; }
  function IKH(ad) { return window.KuyuIkon ? window.KuyuIkon.svg(ad, '', 0, 'eski') : ''; } // koşu içi sayaçlar: iki görünüşte de eski çizim (göz yormama)
  function IKA(ad, boy) { return window.KuyuIkon ? window.KuyuIkon.al(ad, { boy: boy }) : ''; } // eskiden bu dosyada duran çizimler

  // ---------- titreşim (Android tarayıcıları; iOS Safari desteklemez, sessizce atlanır) ----------
  var acilisSatirF = null;
  function buzz(pattern) {
    if (save.haptics === false || !navigator.vibrate) return;
    // Tarayıcı, kullanıcı sayfaya hiç dokunmadan titreşime izin vermez (konsola hata basar).
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
    try { navigator.vibrate(pattern); } catch (e) {}
  }

  // ---------- durum ----------
  var mode = 'level', levelNo = 1, def, sim = null, paused = true, deaths = 0, cam = 0, shake = 0, parts = [], floaters = [], trail = [];
  // Görsel akıcılık (v0.56): kamera hızı ve ileri bakışı, perde (koşu başı / yeniden doğuş kararması), arka duvar paralaksı
  var camV = 0, camBak = 0, perde = 0, PARALAKS = 0.88;
  var winT = null, deadT = null, resultShown = false, finalT = null, finalBi = 0;
  var aim = { x: 0, y: -1 };
  var canvas = $('oyun'), ctx = canvas.getContext('2d');
  var K = 1, DPR = 1, viewW = 0, viewH = 0, brick = null;

  function layout() {
    // v0.90: üst şerit ve alt ipucu oyunun içine taşındı; tuval bütün ekranı doldurur (çok uzun ekranlarda 2,3 oranında kalır, ortalanır)
    var box = $('sahne').getBoundingClientRect();
    var w = Math.min(box.width, 480), h = box.height;
    if (h / w > 2.3) h = w * 2.3;
    if (h < 360) h = 360;
    viewW = Math.floor(w); viewH = Math.floor(h);
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    canvas.style.width = viewW + 'px'; canvas.style.height = viewH + 'px';
    canvas.style.top = Math.max(0, Math.round((box.height - viewH) / 2)) + 'px';
    ogOfs.x = Math.round((box.width - viewW) / 2); ogOfs.y = Math.max(0, Math.round((box.height - viewH) / 2)); // v0.99.67: el ve etiket tuvale göre
    canvas.width = Math.round(viewW * DPR); canvas.height = Math.round(viewH * DPR);
    K = viewW / CFG.W;
    buildBricks();
    if (kap && kap.ray && mode === 'kapisma' && !$('kapRay').hidden) kapRayKur(true); // v0.99.71: ekran boyu değişince harita şeridinin boyu da
  }

  // ---------- bölgeler (4. aşama: görsellik) ----------
  // Yalnızca görünüm değişir: duvar dokusu, taş rengi, ortam ışığı ve arka plan süsleri. Halkalar, işaretler ve
  // oyun renkleri her bölgede aynı kalır (okunabilirlik). Bölümlerde bölge bölüm numarasından, Sonsuz Kuyu'da
  // kuyunun yüksekliğinden gelir (her 500 m'de bir; sınır kuyunun içinde görünür).
  var BOLGELER = [
    { id: 'tas', ad: 'Taş Kuyu', zemin: '#121a19', taban: 30, d: [-6, 4, 1], yosun: '79,107,68', yosunP: 0.18, benek: null,
      duvar: '#141c1b', kenar: '#3a4743', isik: '191,230,238',
      hikaye: 'Köyün eski kuyusu. Çıra fenerden düştüğünde burada uyandı; yukarıda gün ışığı, aşağıda soğuk su.',
      ikinci: 'Fener yanıyor ama ateşböcekleri hâlâ kuyunun her yanına dağınık. Çıra onları toplamak için yeniden dibe indi.',
      final: { baslik: 'Taş Kuyu geride kaldı', metin: 'Ateşböcekleri bir araya gelip yukarıyı gösterdi. Orada eski bir maden var.' } },
    { id: 'maden', ad: 'Maden', zemin: '#1a120b', taban: 33, d: [16, 4, -10], yosun: null, yosunP: 0, benek: '214,170,90', benekP: 0.22,
      duvar: '#1b140e', kenar: '#5a4430', isik: '255,190,120',
      hikaye: 'Fenerlerin yağı bir zamanlar bu madenden çıkarılırdı. Duvardaki eski fenerler hâlâ Çıra\'yı tanıyor.',
      ikinci: 'Madenin fenerleri bu kez Çıra gelmeden yanmış. Maden onu bekliyordu.',
      final: { baslik: 'Maden geride kaldı', metin: 'Çıra geçerken madenin eski fenerleri bir bir yandı. Maden onu hatırladı.' } },
    { id: 'kristal', ad: 'Kristal Mağara', zemin: '#0f0c1c', taban: 28, d: [-4, -7, 17], yosun: '120,200,210', yosunP: 0.07, benek: '180,150,255', benekP: 0.16,
      duvar: '#15121f', kenar: '#4a4268', isik: '180,150,255',
      hikaye: 'Kristaller ışığı saklar. Çıra\'nın saçılan ışığının bir kısmı burada, taşların içinde parlıyor.',
      ikinci: 'Kristaller Çıra\'yı tanıdı. Her savruluşta biraz daha parlıyorlar.',
      final: { baslik: 'Kristal Mağara geride kaldı', metin: 'Kristaller sakladıkları ışığı Çıra\'ya geri verdi. Çıra hiç bu kadar parlak olmamıştı.' } },
    { id: 'kule', ad: 'Eski Kule', zemin: '#1a1b20', taban: 47, d: [3, 4, 11], yosun: '79,107,68', yosunP: 0.06, benek: null,
      duvar: '#1b1c21', kenar: '#5a5d68', isik: '200,215,255',
      hikaye: 'Kuyunun en üstünde fener kulesi. Fener sönük; bekçi her gece pencereden Çıra\'yı bekliyor.',
      ikinci: 'Kulenin penceresinde artık iki ışık var: biri fener, biri bekçinin lambası. Ateşböcekleri eve dönüyor.',
      final: { baslik: 'Fener yeniden yandı', metin: 'Çıra fenerine kavuştu. Bekçinin penceresinde ışık var; kuyunun her köşesi aydınlandı.' } },
    // v0.99.48 (Sarnıç, Paket 1): ikinci kuyu. Kuyu 1'den daha açık taş (Fable: "parlak çizgi film"), turkuaz su, kemerler, suyun duvara vuran ışığı.
    // Yalnız Sarnıç bölümlerinde (def.bolge 4); Sonsuz/Kapışma bölge döngüsü Kuyu 1'in dört bölgesinde kalır (KUYU1_BOLGE).
    { id: 'sarnic', ad: 'Sarnıç', zemin: '#11302c', taban: 40, d: [-16, 8, 3], yosun: '110,190,130', yosunP: 0.2, benek: '170,240,225', benekP: 0.07,
      duvar: '#16403b', kenar: '#5aa096', isik: '120,225,205',
      hikaye: 'Kuyunun suyu eski sarnıçtan gelir. Bekçinin makaraları hâlâ dönüyor.',
      ikinci: '',
      final: { baslik: 'Sarnıç berraklaştı', metin: 'Havuzdaki ışık Çıra\'nınmış. Kova bu gece dolu döndü.' } }
  ];
  var KUYU1_BOLGE = 4, SARNIC = 4; // Kuyu 1'in bölge sayısı (döngüler bununla); Sarnıç bölgesinin sırası
  // Sarnıç bölümleri tamamlanana dek menüde (Çıra'nın yolu, harita, iki yol) görünmez (Fable 06/12).
  // v0.99.51: ?sarnic=1 yalnız deneme için açar (iki yol arayüzü; eksik bölümler yer tutucu). Açıkken oynanan Sarnıç bölümleri kayda yazılır.
  var SARNIC_YAYIN = /[?&]sarnic=1(&|$)/.test(location.search);
  // v0.99.57 (docs/makara-hikaye.md): makara Sarnıç'tan ayrıldı; kendi bayrağı (bolumler.js → MAKARA_YAYIN; ?makara=1). Açıkken Hikâye'de
  // 34'te öğretilir, Günlük ve Kapışma'da sıklaşır. MAKARA_DENEME: adres varsayılandan saptırmış (v0.99.59'dan beri ?makara=0; Günlük/Haftalık skoru gitmez).
  var MAKARA_YAYIN = !!(window.KuyuBolumler && window.KuyuBolumler.MAKARA_YAYIN), MAKARA_DENEME = !!(window.KuyuBolumler && window.KuyuBolumler.MAKARA_DENEME);
  // v0.99.18 (A4): bölge hikâyesi dile göre (ad sözlükten, gösterirken çevrilir)
  BOLGELER.forEach(function (B) { B.hikaye = dl(B.hikaye); B.ikinci = B.ikinci && dl(B.ikinci); B.final = { baslik: dl(B.final.baslik), metin: dl(B.final.metin) }; });
  var BOLGE_ILK = [1, 19, 37, 61, 167]; // her bölgenin açıldığı bölüm (v0.92: kısa bölümler)
  // Bölüm numarasından bölge: 1–16 Taş Kuyu, 17–36 Maden, 37–56 Kristal Mağara, 57–76 Eski Kule, sonra baştan (20'şer).
  function bolgeBolum(n) { return n <= 16 ? 0 : (1 + Math.floor((n - 17) / 20)) % KUYU1_BOLGE; }
  // Kaçıncı yolculuk: 1–76 ilk (0), 77–156 ikinci (1), sonra her 80 bölümde bir
  function dongu(n) { return n <= 76 ? 0 : 1 + Math.floor((n - 77) / 80); }
  function yolculukAdi(d) { return d === 1 ? 'ikinci yolculuk' : (d + 1) + '. yolculuk'; }
  var SONSUZ_BOLGE_M = 500;
  function bolgeY(y) {
    if ((mode !== 'endless' && mode !== 'kapisma') || !sim) return levelBolge; // v0.99.31: Kapışma parkuru sonsuz kuyu gibi
    var m = Math.max(0, (sim.startY - y) / 20);
    return Math.floor(m / SONSUZ_BOLGE_M) % KUYU1_BOLGE;
  }
  var levelBolge = 0, bricks = [];

  // Duvar dokusu: her bölge için 360 x 240 birimlik bir karo, dikeyde tekrar eder.
  function buildBricks() {
    bricks = BOLGELER.map(function (B) { return buildBrick(B); });
    brick = bricks[0];
  }
  function buildBrick(B) {
    var tw = Math.round(CFG.W * K * DPR), th = Math.round(240 * K * DPR);
    var cv = document.createElement('canvas'); cv.width = tw; cv.height = th;
    var c = cv.getContext('2d'), s = K * DPR, rowH = 24, seed = 7;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    c.fillStyle = B.zemin; c.fillRect(0, 0, tw, th);
    for (var r = 0; r < 10; r++) {
      var y = r * rowH, off = (r % 2) * 22, x = -off;
      while (x < CFG.W) {
        var bw = 38 + Math.floor(rnd() * 24), shade = B.taban + Math.floor(rnd() * 14);
        c.fillStyle = 'rgb(' + (shade + B.d[0]) + ',' + (shade + B.d[1]) + ',' + (shade + B.d[2]) + ')';
        c.fillRect((x + 1.5) * s, (y + 1.5) * s, (bw - 3) * s, (rowH - 3) * s);
        c.fillStyle = 'rgba(255,255,255,0.035)';
        c.fillRect((x + 1.5) * s, (y + 1.5) * s, (bw - 3) * s, 2 * s);
        var r1 = rnd(), r2 = rnd(), r3 = rnd();
        if (B.yosun && r1 < B.yosunP) {
          c.fillStyle = 'rgba(' + B.yosun + ',' + (0.25 + r2 * 0.25) + ')';
          c.beginPath(); c.ellipse((x + bw * r3) * s, (y + rowH - 3) * s, (6 + r2 * 8) * s, 3 * s, 0, 0, Math.PI * 2); c.fill();
        }
        if (B.benek && r2 < B.benekP) { // maden damarı / kristal kırıntısı
          c.fillStyle = 'rgba(' + B.benek + ',' + (0.35 + r1 * 0.3) + ')';
          for (var k = 0; k < 3; k++) c.fillRect((x + 6 + (bw - 12) * ((r3 + k * 0.29) % 1)) * s, (y + 6 + (rowH - 12) * ((r1 + k * 0.41) % 1)) * s, 2 * s, 2 * s);
        }
        x += bw;
      }
    }
    return cv;
  }

  // Arka plan süsleri (karo başına, deterministik). Halkaya ya da ahşaba benzemesin diye soluk ve duvara yakın.
  function drawDecor(bi, ti, top, t) {
    var h = ((ti * 2654435761) >>> 0) % 1000 / 1000, B = BOLGELER[bi];
    if (B.id === 'maden') {
      var lx = ti % 2 ? 46 : 314, ly = top + 70 + h * 60;
      ctx.strokeStyle = 'rgba(120,100,80,0.5)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(lx, top); ctx.lineTo(lx, ly - 6); ctx.stroke();
      var fl = 0.8 + 0.2 * Math.sin(t / 130 + ti * 1.7);
      var lg = ctx.createRadialGradient(lx, ly, 2, lx, ly, 70);
      lg.addColorStop(0, 'rgba(255,190,120,' + (0.42 * fl) + ')'); lg.addColorStop(1, 'rgba(255,190,120,0)');
      ctx.fillStyle = lg; ctx.fillRect(lx - 70, ly - 70, 140, 140);
      ctx.fillStyle = '#3a2a18'; ctx.fillRect(lx - 4, ly - 6, 8, 11);
      ctx.fillStyle = 'rgba(255,214,150,' + (0.85 * fl) + ')'; ctx.fillRect(lx - 2.5, ly - 3.5, 5, 6);
    } else if (B.id === 'kristal') {
      [[ti % 2 ? 22 : 338, top + 110 + h * 80, ti % 2 ? 1 : -1, 1.4], [ti % 2 ? 336 : 24, top + 30 + h * 40, ti % 2 ? -1 : 1, 0.9]].forEach(function (kc) {
      var cx = kc[0], cy = kc[1], dir = kc[2], sc = kc[3];
      var glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, 56 * sc);
      glow.addColorStop(0, 'rgba(180,150,255,' + (0.3 + 0.08 * Math.sin(t / 600 + ti)) + ')'); glow.addColorStop(1, 'rgba(180,150,255,0)');
      ctx.fillStyle = glow; ctx.fillRect(cx - 56 * sc, cy - 56 * sc, 112 * sc, 112 * sc);
      [[0, 22 * sc, 6 * sc], [9 * sc, 15 * sc, 5 * sc], [-7 * sc, 13 * sc, 4 * sc]].forEach(function (k) {
        var bx = cx + dir * k[0], bl = k[1], bw = k[2];
        ctx.fillStyle = 'rgba(170,140,255,0.42)'; ctx.strokeStyle = 'rgba(220,205,255,0.55)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(bx - bw, cy + 6); ctx.lineTo(bx + dir * bl * 0.5, cy - bl); ctx.lineTo(bx + bw, cy + 6); ctx.closePath(); ctx.fill(); ctx.stroke();
      });
      });
    } else if (B.id === 'sarnic') {
      // taş kemer (bir sağda bir solda): koyu siluet, iç kenarında suyun ışığı
      var kx = ti % 2 ? 228 : -38, ky = top + 150 + h * 40;
      ctx.fillStyle = 'rgba(6,22,20,0.42)';
      ctx.fillRect(kx, ky, 26, 240); ctx.fillRect(kx + 144, ky, 26, 240);
      ctx.beginPath(); ctx.moveTo(kx, ky + 8); ctx.quadraticCurveTo(kx + 85, ky - 96, kx + 170, ky + 8); ctx.lineTo(kx + 170, ky - 40); ctx.lineTo(kx, ky - 40); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(' + B.isik + ',0.16)'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(kx + 26, ky + 8); ctx.quadraticCurveTo(kx + 85, ky - 58, kx + 144, ky + 8); ctx.stroke();
      // suyun duvara vuran ışığı: yavaş salınan soluk lekeler (büyüme yok, yalnız kayma)
      for (var q = 0; q < 3; q++) {
        var qx = 50 + ((ti * 97 + q * 113) % 260) + Math.sin(t / 1700 + ti + q * 2.1) * 9, qy = top + 40 + q * 70 + Math.cos(t / 2100 + q) * 6;
        var qg = ctx.createRadialGradient(qx, qy, 2, qx, qy, 42);
        qg.addColorStop(0, 'rgba(' + B.isik + ',' + (0.13 + 0.05 * Math.sin(t / 900 + q + ti)).toFixed(3) + ')'); qg.addColorStop(1, 'rgba(' + B.isik + ',0)');
        ctx.fillStyle = qg; ctx.fillRect(qx - 42, qy - 42, 84, 84);
      }
      // damla: duvardan süzülen ince iz ve düşen damla
      var dx = ti % 2 ? 40 : 320, dp = ((t / 1800 + h) % 1);
      ctx.strokeStyle = 'rgba(170,240,225,0.18)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(dx, top); ctx.lineTo(dx, top + 60); ctx.stroke();
      ctx.fillStyle = 'rgba(190,245,235,' + (0.6 * (1 - dp)).toFixed(3) + ')'; ctx.fillRect(dx - 1, top + 60 + dp * 150, 2, 4);
    } else if (B.id === 'kule') {
      var wx = ti % 2 ? 250 : 110, wy = top + 60 + h * 40;
      ctx.fillStyle = '#0d1630';
      ctx.beginPath(); ctx.moveTo(wx - 16, wy + 52); ctx.lineTo(wx - 16, wy + 16); ctx.arc(wx, wy + 16, 16, Math.PI, 0); ctx.lineTo(wx + 16, wy + 52); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(90,93,104,0.9)'; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = 'rgba(230,236,255,0.8)';
      ctx.fillRect(wx - 7, wy + 14, 1.6, 1.6); ctx.fillRect(wx + 5, wy + 26, 1.4, 1.4); ctx.fillRect(wx - 2, wy + 38, 1.2, 1.2);
      var mg = ctx.createLinearGradient(0, wy, 0, wy + 120);
      mg.addColorStop(0, 'rgba(200,215,255,0.16)'); mg.addColorStop(1, 'rgba(200,215,255,0)');
      ctx.fillStyle = mg; ctx.beginPath(); ctx.moveTo(wx - 16, wy + 52); ctx.lineTo(wx + 16, wy + 52); ctx.lineTo(wx + 40, wy + 150); ctx.lineTo(wx - 40, wy + 150); ctx.closePath(); ctx.fill();
    }
  }

  // ---------- Günlük Kuyu ----------
  // Tohum günün tarihinden üretilir: o gün herkes aynı kuyuyu oynar. Online skor tablosunun zemini.
  // Gün sınırı herkes için İstanbul saati (UTC+3, yaz saati yok): yeni kuyu Türkiye'de gece yarısı gelir.
  var dailyKey = null;
  var GUN_KAYMA = 3 * 3600 * 1000; // UTC+3
  function todayKey() { return new Date(Date.now() + GUN_KAYMA).toISOString().slice(0, 10); }
  function prevKey(key) { var d = new Date(key + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - 1); return d.toISOString().slice(0, 10); }
  // ---------- Haftalık Kuyu (v0.54) ----------
  // Hafta pazartesi başlar (İstanbul saati); anahtar o pazartesinin tarihi. Herkes aynı tohumu oynar.
  var weekKey = null;
  // Meydan okuma (v0.55): bağlantıdan gelen { tur, seed, puan, ad }; aynı kuyu oynanır, devam hakkı yok, rekorlara yazılmaz
  var meydan = null;
  function haftaKey() { var d = new Date(Date.now() + GUN_KAYMA); d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7); return d.toISOString().slice(0, 10); }
  function msHaftaSonu() { var n = new Date(Date.now() + GUN_KAYMA), t = Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate() - (n.getUTCDay() + 6) % 7 + 7); return t - n.getTime(); }
  function kalanYazi(ms) { var g = Math.floor(ms / 864e5), sa = Math.floor(ms % 864e5 / 36e5), dk = Math.floor(ms % 36e5 / 6e4); return g ? dl('{g} gün {s} sa', { g: g, s: sa }) : sa ? dl('{s} sa {d} dk', { s: sa, d: dk }) : dl('{d} dk', { d: dk }); }
  function haftalikInfo() { var d = EKO.haftalikDurum(save, haftaKey()); d.kalan = kalanYazi(msHaftaSonu()); d.hak = EKO.hakDurum(save, 'haftalik', todayKey(), haftaKey()); /* v0.99.32: Haftalık hakkı günlük */ d.hedef = EKO.haftaHedef(haftaKey()); d.yildiz = EKO.haftaYildizDurum(save, haftaKey()); return d; }
  // Hikâye'de sıradaki bölüm: geçilmemiş ilk bölüm (dokun ve başla buradan sürer, v0.64)
  function siradakiBolum() { var n = 1; while (save.best[n] && save.best[n].done && n < BOLUM_SAYI) n++; return n; }
  function hikayeBitti() { for (var n = 1; n <= BOLUM_SAYI; n++) if (!(save.best[n] && save.best[n].done)) return false; return !sarnicAcik() || yolBitti('sarnic'); } // v0.99.51: Sarnıç açıksa o da
  // Sıralı ilerleme (v0.94, İstişare 7 Faz 1): bölüm açıksa geçilmiştir ya da önceki bölüm geçilmiştir (1. bölüm hep açık).
  // Bölüm atlama yok; kilitli bölüme her girişte (harita, liste, bağlantı) sıradaki bölüm açılır.
  function acikMi(n) {
    n = Math.floor(n) || 1; if (n <= 1 || (P2 && n <= P2.HEPSI)) return true; var b = save.best || {};
    if (sarnicMi(n)) return sarnicAcik() && (n === SARNIC_ILK || !!(b[n] && b[n].done) || !!(b[n - 1] && b[n - 1].done)); // v0.99.51: Sarnıç kendi içinde sıralı, 83'ten sonra
    if (PILOT && !(b[n] && b[n].done) && pilotKapiEksik(n) > 0) return false; // v0.99.92: pilotun yıldız kapısı (sıralı ilerlemeye ek)
    return !!(b[n] && b[n].done) || !!(b[n - 1] && b[n - 1].done);
  }
  // ---------- İki yol: Kuyu ve Sarnıç (v0.99.51, Aşama 2, Fable onayı 06/12; docs/sarnic/iki-yol.md) ----------
  // 83'ü bitiren Sarnıç'a girer: ikinci yolculuk (84–166) ve Sarnıç (167–206) yan yana iki yol, her biri kendi içinde sıralı.
  // save.yol ('kuyu' | 'sarnic') etkin yol: OYNA onun sıradaki bölümünü açar. Ana ekrandaki yol çipi ya da haritada bir yolun bölümünü
  // oynamak etkin yolu değiştirir; bir yol bitince öbürüne geçilir. 83 ilk kez geçilince etkin yol Sarnıç olur; 83'ü önceden geçmiş
  // eski kayıtta etkin yol değişmez, yol çipinde "Yeni" rozeti ve bir kez açılış kartı (screens.js). siradakiBolum() Kuyu'nun sıradakidir (değişmedi).
  var SARNIC_ILK = 167, SARNIC_SON = 206, SARNIC_KAPI = 83;
  // v0.99.54 (Törehan onayı 07/12): II–IV bölmeye ilk girişte oyunu durdurmayan kısa kart (I'de bölge kartı var)
  var SARNIC_KISIM = [{ a: 167, b: 176, ad: 'Sarnıç Ağzı' }, { a: 177, b: 186, ad: 'Taş Kemerler', kart: 'Kemerlerin altında eski kovalar asılı.' },
    { a: 187, b: 196, ad: 'Su Kanalları', kart: 'Kanallar suyu kuyuya taşır. Su burada daha yakın.' }, { a: 197, b: 206, ad: 'Büyük Havuz', kart: 'Havuzun dibinde bir ışık var.' }];
  function sarnicKisimDuyur(n) {
    var k = sarnicKisim(n), id = 'sarnic-' + k.a;
    if (!k.kart || !save.bolgeler || !save.bolgeler.sarnic || save.bolgeler[id]) return;
    save.bolgeler[id] = true; persist();
    if (window.KuyuScreens && window.KuyuScreens.hikaye) window.KuyuScreens.hikaye(dl('Sarnıç · {k}', { k: dl(k.ad) }), dl(k.kart), 5000);
  }
  function sarnicMi(n) { return n >= SARNIC_ILK && n <= SARNIC_SON; }
  function sarnicKisim(n) { for (var i = 0; i < SARNIC_KISIM.length; i++) if (n <= SARNIC_KISIM[i].b) return SARNIC_KISIM[i]; return SARNIC_KISIM[SARNIC_KISIM.length - 1]; }
  function gecti(n) { var b = save.best && save.best[n]; return !!(b && b.done); }
  function sarnicAcik() { return SARNIC_YAYIN && gecti(SARNIC_KAPI); }
  function yolAralik(y) { return y === 'sarnic' ? { a: SARNIC_ILK, b: SARNIC_SON } : { a: 1, b: BOLUM_SAYI }; }
  function yolBitti(y) { var r = yolAralik(y); for (var n = r.a; n <= r.b; n++) if (!gecti(n)) return false; return true; }
  function yolSiradaki(y) { var r = yolAralik(y), n = r.a; while (gecti(n) && n < r.b) n++; return n; }
  function yolOf(n) { return sarnicMi(n) ? 'sarnic' : 'kuyu'; }
  function etkinYol() {
    if (!sarnicAcik()) return 'kuyu';
    var y = save.yol === 'sarnic' ? 'sarnic' : 'kuyu', o = y === 'sarnic' ? 'kuyu' : 'sarnic';
    return yolBitti(y) && !yolBitti(o) ? o : y;
  }
  function ikiYolAcik() { return sarnicAcik() && !yolBitti('kuyu') && !yolBitti('sarnic'); } // yol çipi yalnız iki yol da sürerken
  function yolSec(y) { if (save.yol !== y) { save.yol = y; persist(); } }
  function siradakiOyna() { return yolSiradaki(etkinYol()); } // OYNA ve "dokun ve başla"
  // Sarnıç bölümü: js/sarnic.js → 15 imza + 25 tarifli bölüm (v0.99.52). Yer tutucu yalnız sarnic.js eksik bir numara verirse (olmamalı)
  var sarnicCache = {};
  function sarnicDef(n) {
    if (sarnicCache[n]) return sarnicCache[n];
    var KS = window.KuyuSarnic, d = KS && (KS.bolum ? KS.bolum(n) : KS.imza(n));
    if (!d && KS) { var NO = KS.imzaNo(), m = NO[0]; NO.forEach(function (k) { if (k <= n) m = k; }); d = KS.imza(m); d.id = n; d.hikaye = n; d.sarnic = n; d.name = 'Yapım aşamasında'; d.yerTutucu = true; }
    d.kisa = true;
    var sn = NOT && NOT.NOTLAR.filter(function (x) { return x.sarnic && x.bolum === n; })[0]; if (sn) d.not = sn.no; // v0.99.54: bekçinin notu
    return (sarnicCache[n] = d);
  }
  function msToNextDay() { var n = new Date(Date.now() + GUN_KAYMA), t = Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate() + 1); return t - n.getTime(); }
  function dailyInfo() {
    var key = todayKey(), d = save.daily || {}, st = save.streak || {};
    var today = d.date === key ? d : null;
    // seri canlı mı: bugün ya da dün oynandıysa
    var donma = st.donma == null ? 1 : st.donma, donmada = st.last === prevKey(prevKey(key)) && donma > 0;
    var alive = st.last === key || st.last === prevKey(key) || donmada;
    return { key: key, best: today ? today.best : 0, meters: today ? today.meters : 0, tries: today ? today.tries : 0,
      streak: alive ? (st.count || 0) : 0, maxStreak: st.max || 0, playedToday: st.last === key, kural: GEN.gunKurali(key),
      donma: donma, donmada: donmada, hedef: EKO.gunHedef(key), yildiz: EKO.gunYildizDurum(save, key), hak: EKO.hakDurum(save, 'gunluk', key) };
  }

  // ---------- akış ----------
  // ---------- yerel istatistik (js/istatistik.js) ----------
  // Her koşu tek sonla kaydedilir: gecis, olum, atla, terk (yarıda bırakma) ya da kosu (Sonsuz/Günlük bitti).
  function istatBitir(tur) {
    if (!sim || sim._istat) return;
    if (sarkitDeneme || yuzDeneme || mode === 'kapisma') { sim._istat = true; return; } // v0.99.21: deneme koşusu ölçülmez; v0.99.31: Kapışma da
    if (tur === 'terk' && (sim.status !== 'play' || sim.t < 1)) return; // 1 sn'den kısa denemeler sayılmaz
    sim._istat = true;
    // v0.99.10: ölçüm (sunucuda açılana kadar kapalı; kişisel veri yok): deneme nasıl bitti, kaç sn, bölümün neresinde
    if (ONLINE && ONLINE.olay && !firlatKosu()) { // v0.99.72: fırlatma denemesi ölçüme gitmez (v0.99.91: nişan çizgisi artık deneme değil, sayılır)
      var oTop = mode === 'level' && sim.goal ? sim.startY - sim.goal.y : 0;
      ONLINE.olay((mode === 'level' ? 'b_' : dailyKey ? 'g_' : 'h_') + tur, mode === 'level' ? levelNo : 0, sim.t,
        tur === 'gecis' ? 1 : oTop > 0 ? Math.max(0, Math.min(1, (sim.startY - sim.p.y) / oTop)) : 0);
      if (tur !== 'terk') ONLINE.ilkAdim('kosu');
      if (mode !== 'level' && dailyKey) ONLINE.ilkAdim('gunluk');
    }
    var c = { t: sim.t, boosts: sim.boosts, gates: sim.gates, springs: sim.springs, portals: sim.portals, swings: sim.swings,
      misses: sim.misses, rescues: sim.rescues, slips: sim.slips, shots: sim.shots };
    if (mode === 'level') {
      var top = sim.goal ? sim.startY - sim.goal.y : 0;
      c.ilerleme = top > 0 ? Math.max(0, Math.min(1, (sim.startY - sim.p.y) / top)) : 0;
      IST.bolum(save, levelNo, tur, c);
    } else {
      c.metre = E.meters(sim); c.akis = sim.maxCombo;
      IST.kosu(save, dailyKey ? 'gunluk' : 'sonsuz', c); // Haftalık Kuyu koşuları Sonsuz hanesine yazılır
    }
    persist();
  }


  // ---------- kapalı deneme ölçümü (v0.99.86, Fable Görev 24; docs/kapali-deneme.md) ----------
  // Yalnız etiketli cihazda (DNM). Hepsi olay çağrısı: mekanik, nişan, üretici ve rastgele sayılar aynı. Deneme koşuları
  // (sarkıt, yüzen/makara, fırlatma) sayılmaz. Bölüm numarası olarak Hikâye bölümü; Kapışma'da mod no.
  function dnmBolum() { return !!(DNM && mode === 'level' && !yuzDeneme && !sarkitDeneme && !firlatKosu() && levelNo >= 1); }
  function dnmIlerleme() { var top = sim && sim.goal ? sim.startY - sim.goal.y : 0; return top > 0 ? Math.max(0, Math.min(1, (sim.startY - sim.p.y) / top)) : 0; }
  // sönme nedeni: su (motor 'su'); düşüşte son anın nedeni: boş yana basış (1,5 sn), kor söndü (3 sn), aşağıdakine tutunma (3 sn),
  // hangisi en son olduysa; yoksa diğer. Sönme kartıyla aynı izler (sk.bos, sk.asagi) + kor (sk.kor). Fener dönüşleri de sayılır.
  function dnmSonme(why) {
    if (!dnmBolum()) return;
    var t = sim.t, n = 'diger', en = -1;
    if (why === 'su') n = 'su';
    else if (why === 'düşüş') [['bos', sk.bos, SK_BOS_SN], ['kor', sk.kor, 3], ['asagi', sk.asagi, SK_ASAGI_SN]].forEach(function (a) { if (t - a[1] < a[2] && a[1] > en) { en = a[1]; n = a[0]; } });
    DNM.denemeOlay('ds_' + n, levelNo, t, dnmIlerleme());
  }
  // kısa dokunuş (ilk 5 bölüm): kanca tutunmadan parmak kalktı (1. bölüm rehberinin og_kisa tanımı)
  function dnmKisa() {
    if (!dnmBolum() || levelNo > 5 || !sim || sim.status !== 'play') return;
    if (sim.hook && sim.hook.state === 'fly' && !sim.hook.keep && !(sim.rope && sim.rope.kind === 'anchor')) DNM.denemeOlay('d_kisa', levelNo);
  }
  // Nişan sayaçları (Görev 24 eki, Törehan 13/12: "neden buraya kanca attı?"). Hikâye 1–20 (ns_*, bolum = bölüm) ve Kapışma (nk_*,
  // bolum = mod no) ayrı. atis: her basış; asagi: atılan hedef Çıra'nın altında (tools/nisan.js → asagiDenetle tanımı: havada,
  // boş atış/kurtarma değil, hedef y > Çıra y + 5); degis: basıştan önceki 200 ms'de o yanın gösterilen hedefi değişmişti.
  // Hedef geçmişi yalnız çizimden (drawAimMarkers'ın zaten hesapladığı E.aim sonucu); motora yeni çağrı yok.
  var dnmIz = [], DNM_IZ_MS = 200;
  function dnmNisanTur() {
    if (!DNM || !sim) return null;
    if (mode === 'kapisma') return kap ? 'nk_' : null;
    return dnmBolum() && levelNo <= 20 ? 'ns_' : null;
  }
  function dnmNisanNo() { return mode === 'kapisma' ? Math.max(0, KAP ? KAP.MODLAR.indexOf(kap.mod) : 0) : levelNo; }
  function dnmHedef(a) { return a.rescue ? 'k' : a.kind === 'none' || a.miss ? null : a.ref || null; }
  function dnmIzle(L, R) {
    if (!dnmNisanTur()) return;
    var now = performance.now();
    dnmIz.push([now, dnmHedef(L), dnmHedef(R)]);
    while (dnmIz.length && now - dnmIz[0][0] > DNM_IZ_MS + 100) dnmIz.shift();
  }
  function dnmBasis(f) {
    var on = dnmNisanTur(); if (!on) return;
    var now = performance.now(), j = f < 0.5 ? 1 : 2, son = null, degis = false, ilk = true;
    for (var i = dnmIz.length - 1; i >= 0; i--) {
      var e = dnmIz[i]; if (now - e[0] > DNM_IZ_MS) break;
      if (ilk) { son = e[j]; ilk = false; } else if (e[j] !== son) { degis = true; break; }
    }
    var no = dnmNisanNo();
    DNM.denemeOlay(on + 'atis', no);
    if (degis) DNM.denemeOlay(on + 'degis', no);
  }
  function dnmAtis(a) {
    var on = dnmNisanTur(); if (!on || !a) return;
    if (a.miss || a.rescue || a.kind === 'none' || (sim.rope && sim.rope.kind === 'anchor')) return;
    if (a.y > sim.p.y + 5) DNM.denemeOlay(on + 'asagi', dnmNisanNo());
  }

  function startLevel(n) {
    if (PILOT && !acikMi(Math.floor(n) || 1) && pilotKapiEksik(Math.floor(n) || 1) > 0) { goLevels(); return; } // v0.99.92: kapı kapalıysa harita (kilit ve eksik yıldız orada)
    istatBitir('terk');
    dailyKey = null; weekKey = null; meydan = null; yuzDeneme = 0;
    mode = 'level'; yeni = true;
    n = Math.floor(n) || 1;
    levelNo = sarnicMi(n) && sarnicAcik() ? n : Math.max(1, Math.min(BOLUM_SAYI, n));
    def = levelDef(levelNo);
    save.last = levelNo; if (levelNo <= BOLUM_SAYI && levelNo > save.maxLevel) save.maxLevel = levelNo;
    if (sarnicAcik()) { save.yol = yolOf(levelNo); if (sarnicMi(levelNo)) save.sarnicOynadi = true; } // v0.99.51: oynanan bölümün yolu etkin olur; Sarnıç oynanınca "Yeni" rozeti kalkar
    persist();
    deaths = 0;
    $('puan').hidden = true;
    $('baslik').textContent = noYazi(levelNo) + '. ' + (sarnicMi(levelNo) ? dl(def.name) : def.name) + (def.ikinci ? ' · ikinci yolculuk' : '');
    levelBolge = def.bolge || 0;
    reset();
    if (ONLINE && ONLINE.huniBolum && !firlatKosu()) ONLINE.huniBolum(levelNo); // Görev 102
    if (def.ikinci) ikinciDuyur(levelBolge); else bolgeDuyur(levelBolge);
    if (sarnicMi(levelNo)) sarnicKisimDuyur(levelNo);
    MZ.sahne(BOLGELER[levelBolge].id);
  }
  // Yüzen halka denemesi (v0.99.45): bölüm gibi oynanır, numarası 1000 + i (kayda yazılmaz; noYazi "D1" gösterir)
  // Makara denemesi (v0.99.46): tur 'makara', numarası 2000 + i (noYazi "M1")
  // Sarnıç imza bölümleri (v0.99.49): tur 'imza', i sıradaki imza (1–15), numarası 3000 + i (noYazi gerçek numara: 167 …); yayından önce yalnız ?deneme=sarnic
  function startYuzDeneme(i, tur) {
    if (!window.KuyuSarnic) return;
    istatBitir('terk');
    dailyKey = null; weekKey = null; meydan = null; sarkitDeneme = false;
    denemeTur = tur === 'makara' || tur === 'imza' ? tur : 'yuzen';
    var KS = window.KuyuSarnic, NO = KS.imzaNo(), d;
    if (denemeTur === 'imza') { i = NO[(i | 0) - 1] ? i | 0 : 1; d = KS.imza(NO[i - 1]); d.deneme = i; }
    else d = denemeTur === 'makara' ? KS.makara(i) || KS.makara(1) : KS.deneme(i) || KS.deneme(1);
    yuzDeneme = d.deneme; mode = 'level'; yeni = true; levelNo = (denemeTur === 'imza' ? 3000 : denemeTur === 'makara' ? 2000 : 1000) + yuzDeneme; def = d; deaths = 0;
    $('puan').hidden = true;
    $('baslik').textContent = noYazi(levelNo) + '. ' + dl(def.name);
    levelBolge = def.bolge || 0;
    reset();
    MZ.sahne(BOLGELER[levelBolge].id);
  }
  // ---------- Hikâye bölümleri (deneme, v0.59; docs/hikaye-bolumleri-plan.md) ----------
  // Tarifli uzun bölümler (js/bolumler.js → gen.createBolum); v0.62'den beri asıl Hikâye (save.best).
  // Bölmeler arasında fener: ölünce son yanan fenerden dönülür (engine.fenerDon); duvarda bekçinin tebeşir ipuçları.
  var yeni = false, BOL = window.KuyuBolumler;
  function bestKayit() { return save.best; }
  function startHikaye(n) { startLevel(n); }
  // v0.99.51: sonraki bölüm etkin yolda. 83 ilk kez geçilince etkin yol Sarnıç (167); bir yolun sonunda öbür yolun sıradakine; ikisi de bitince yok
  function sonrakiNo() {
    var y = etkinYol();
    if (yolOf(levelNo) === y) { var r = yolAralik(y); if (levelNo < r.b) return levelNo + 1; }
    return hikayeBitti() || yolBitti(y) ? 0 : yolSiradaki(y);
  }
  function sonBolumMu() { return !sonrakiNo(); }
  // v0.94: sıradaki bölüme haritadan geçilir: Çıra bir üst halkaya atlar, bölüm kendiliğinden başlar (screens.js → ileri)
  function sonrakiBolum() {
    var b = sonrakiNo();
    if (!b || (PILOT && !acikMi(b))) { goLevels(); return; } // v0.99.92: pilotun kapısı kapalıysa haritaya
    if (!(window.KuyuScreens && window.KuyuScreens.ileri)) { startLevel(b); return; }
    istatBitir('terk'); closePause(); paused = true; if (sim) birakK();
    window.KuyuScreens.ileri(levelNo, b);
  }
  // Yeni bir bölgeye ilk girişte oyunu durdurmayan kısa duyuru (bölge başına bir kez)
  function bolgeDuyur(bi, ek) {
    if (!save.bolgeler) save.bolgeler = {};
    var B = BOLGELER[bi];
    if (bi === 0 || save.bolgeler[B.id]) return;
    save.bolgeler[B.id] = true; persist();
    // hikâye kartı: bölge adı + tek cümle (docs/hikaye.md); oyunu durdurmaz
    var bBas = dl('Yeni bölge · {b}', { b: dl(B.ad) }) + (ek ? ' · ' + dl(ek) : '');
    if (mode === 'endless' && sim && sim.status === 'play') kartErtele(bBas, B.hikaye, 5000); // v0.99.23: tırmanırken kart yok
    else if (window.KuyuScreens && window.KuyuScreens.hikaye) window.KuyuScreens.hikaye(bBas, B.hikaye);
  }
  // İkinci yolculuk (77+): bölgeye o yolculukta ilk girişte kendi kartı (bölge başına bir kez)
  function ikinciDuyur(bi) {
    if (!save.ikinci) save.ikinci = {};
    var B = BOLGELER[bi];
    if (save.ikinci[B.id]) return;
    save.ikinci[B.id] = true; persist();
    if (window.KuyuScreens && window.KuyuScreens.hikaye) window.KuyuScreens.hikaye((bi === 0 ? dl('İkinci yolculuk') : dl('İkinci yolculuk') + ' · ' + dl(B.ad)), B.ikinci, 6000);
  }
  var sonsuzBolge = 0;

  function startEndless(daily, weekly, md, dn) {
    istatBitir('terk');
    sarkitDeneme = !!dn; yuzDeneme = 0;
    mode = 'endless'; yeni = false;
    meydan = md || null;
    dailyKey = daily && !meydan ? todayKey() : null;
    weekKey = weekly && !daily && !meydan ? haftaKey() : null;
    deaths = 0;
    $('puan').hidden = false;
    $('baslik').textContent = dl(sarkitDeneme ? 'Sarkıt denemesi' : meydan ? 'Meydan okuma' : dailyKey ? 'Günlük Kuyu' : weekKey ? 'Haftalık Kuyu' : 'Sonsuz Kuyu');
    reset();
    if (sarkitDeneme && window.KuyuScreens && window.KuyuScreens.hikaye) window.KuyuScreens.hikaye(dl('Günün kuralı · {k}', { k: GEN.KURAL_SARKIT.ad }), GEN.KURAL_SARKIT.metin + ' ' + dl('Deneme: puan, ödül ve görev sayılmaz.'), 5200);
    if (meydan && window.KuyuScreens && window.KuyuScreens.hikaye) window.KuyuScreens.hikaye(dl('{ad} sana meydan okudu', { ad: meydan.ad }), dl('Aynı kuyu, {p} puan. Geçebilir misin? Devam hakkı yok.', { p: meydan.puan }), 4200);
    var kural = dailyKey ? GEN.gunKurali(dailyKey) : null;
    // günün kuralı: koşu başında oyunu durdurmayan kısa kart
    if (kural && window.KuyuScreens && window.KuyuScreens.hikaye) window.KuyuScreens.hikaye(dl('Günün kuralı · {k}', { k: kural.ad }), kural.metin, 3800);
  }
  // Günlük ve Haftalık kuyusu, yeniliklerin gün gün açılışı (kor halka, zincir, makara, halka ustalığı, giriş tamponu, aynı açı hesabı):
  // js/gen.js → tahtaKuyu ve TAHTA_GUN (Görev 106-B: skor sunucusu da aynı işlevle kurar). Meydan okuma bağlantısı tarih taşımaz:
  // açıldığı gün geçerli kurala göre kurulur.
  // u: endlessUretici() (aynı tohumla yeniden kurulabilir: koşu başı tanıtımının gölge taraması, js/tanitim.js)
  var sonsuzUret = null;
  // Görev 106-B: sıralama koşusunun dokunuş kaydı (js/kayit.js → KosuYazici); /skor ile gider, sunucu koşuyu yeniden oynatır. Yalnız Günlük ve
  // Haftalık, açı hesabı her tarayıcıda aynı olduğu günden (def.trig). null: kayıt yok, oyun aynı.
  var kosu = null, KY = window.KuyuKayit || null;
  function kosuKur() { kosu = KY && mode === 'endless' && !meydan && (dailyKey || weekKey) && def.trig ? new KY.KosuYazici((K2 ? 1 : 0) + (H2 ? 2 : 0)) : null; }
  function birakK() { if (kosu) kosu.birak(); E.release(sim); }
  function newEndlessDef(u) {
    var d = (u || endlessUretici())();
    // v0.96: Günlük Kuyu 28/11'den itibaren bitişli (500 m; js/ekonomi.js → GUN_BITIS); Günlük meydan okuması açıldığı güne göre
    var gk = dailyKey || (meydan && meydan.tur !== 'h' ? todayKey() : null);
    if (gk && EKO.gunBitisli(gk)) d.bitisM = EKO.GUN_BITIS.metre;
    return d;
  }
  function endlessUretici() { // her çağrıda yeni ayar nesnesi (üretici ayarı değiştirse de gölge ve gerçek ayrı)
    var md = meydan, dk = dailyKey, wk = weekKey;
    if (md) return function () { return md.tur === 'h' ? GEN.tahtaKuyu('h', haftaKey(), { seed: md.seed }) : GEN.tahtaKuyu('g', todayKey(), { seed: md.seed, makara: MAKARA_YAYIN }); };
    if (dk || wk) return function () { return dk ? GEN.tahtaKuyu('g', dk, { makara: MAKARA_YAYIN }) : GEN.tahtaKuyu('h', wk); };
    var sd = (Date.now() ^ (Math.random() * 1e9)) >>> 0, kr = sarkitDeneme ? GEN.KURAL_SARKIT : null; // serbest koşu: tohum bir kez seçilir
    return function () { var d = GEN.createEndless(sd, kr, { kor: true, cark: true, akinti: true, zincirHalka: true }); d.halkaUstalik = true; d.trig = true; return d; };
  }
  // ---------- OYNA geçişi B (v0.99.74, görsel dil Aşama 2; docs/gorsel-dil/sistem.md §10) ----------
  // Ana ekrandan girişte kamera kuyunun dibinden (camTarget + D) bölümün başına kayar. Bu sürede Çıra'yı ve ipini ana ekranın
  // tuvali çizer (el değiştirme, screens.js → gecisBasla); oyun kendininkini çizmez. Geçiş yalnız görüntü: motor adım atmaz
  // (su, süre ve hayalet bekler), girdi sayılmaz. Zaman çizelgesi ikisinde aynı: tau 0 → 900 ms (giriş); dönüşte 900 → 0 (700 ms).
  // Kamera kayması: ofset(tau) = D · (1 − e(tau / 820)); giriş ucunda (tau 900) kamera oyunun kendi yerinde (camTarget ya da dönüşte bulunduğu yer).
  var gecisIstek = null, gecis = null, GECIS_SURE = 900, GECIS_KAM = 820, DONUS_SURE = 700;
  function gecisE(k) { k = k < 0 ? 0 : k > 1 ? 1 : k; return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; }
  function gecisTau(t) {
    if (!gecis || gecis.bitti) return gecis && gecis.yon < 0 ? 0 : GECIS_SURE;
    if (gecis.t0 == null) return gecis.yon > 0 ? 0 : GECIS_SURE;
    var k = Math.max(0, Math.min(1, (t - gecis.t0) / (gecis.yon > 0 ? GECIS_SURE : DONUS_SURE)));
    return gecis.yon > 0 ? k * GECIS_SURE : (1 - k) * GECIS_SURE;
  }
  function gecisOfset(tau) { return gecis ? gecis.D * (1 - gecisE(tau / GECIS_KAM)) : 0; }
  // Çıra'nın, ipin ucunun ve tuvalin ekran yeri (CSS piksel; uzun ekranda tuvalin üst ofseti dahil), kameranın şu anki yerinde
  function gecisBilgi() {
    if (!sim) return null;
    var r = canvas.getBoundingClientRect(), an = sim.rope && sim.rope.kind === 'anchor' ? sim.rope : sim.rope && sim.rope.kind === 'box' ? sim.rope.box : null;
    function ek(x, y) { return { x: r.left + x * K, y: r.top + (y - cam) * K }; }
    var c = ek(sim.p.x, sim.p.y);
    return { cira: { x: c.x, y: c.y, r: CFG.R * K, gorunur: sim.status !== 'dead' && c.y > r.top - CFG.R * K && c.y < r.bottom + CFG.R * K },
      cengel: an ? ek(an.x, an.y) : null, K: K, ofset: { x: r.left, y: r.top, w: r.width, h: r.height }, zemin: mode !== 'level' };
  }
  // yon 1: ana ekrandan oyuna (reset sonunda); -1: oyundan ana ekrana (goHome). gi.D: kayma, ekran yüksekliğinin oranı
  function gecisKur(gi, yon) {
    var vh = viewH / K;
    gecis = { yon: yon, t0: null, bitti: false, D: mode === 'level' ? (gi.D || 0) * vh : 0, camRef: 0 };
    if (yon > 0) { camBak = 0; camV = 0; gecis.camRef = camTarget(); cam = gecis.camRef; }
    else gecis.camRef = cam;
    var b = gecisBilgi(); // kayma bitince (oyunun kendi yerinde)
    perde = 0; active = null; bekleyen = null;
    if (yon > 0) { cam = gecis.camRef + gecis.D; lastT = 0; acc = 0; $('oyunEkrani').classList.add('gecis-hud'); }
    gecis.bilgi = b; gecis.DK = gecis.D * K;
    window.KuyuScreens.gecisBasla(gecis);
  }
  function gecisKare(t, dt) {
    cam = gecis.camRef + gecisOfset(gecisTau(t)); camV = 0;
    render(t, dt);
  }
  // atla: ikinci dokunuş, geri tuşu ya da yavaş kare (screens.js çağırır); sessiz: yeni koşu başlarken eski geçiş
  function gecisBitir(sessiz) {
    var g = gecis; if (!g) return;
    gecis = null; $('oyunEkrani').classList.remove('gecis-hud', 'gecis-cik');
    if (g.yon > 0) { cam = g.camRef; camV = 0; lastT = 0; acc = 0; if (!sessiz) { ogKosu(); kosuBasiBak(); } }
    else if (sim) birakK();
    if (window.KuyuScreens && window.KuyuScreens.gecisSon) window.KuyuScreens.gecisSon(g, !!sessiz);
  }
  // Ana ekranın arka planı: sıradaki bölümün başlangıç sahnesi, geçişin ilk karesindeki kamerayla (camTarget + D). Düşük çözünürlükte
  // bir kez çizilir (screens.js büyüterek bulanıklaştırır; CSS süzgeci yok). Oyunun durumu değişmez: değişkenler geri konur.
  // Çıra, ip, parçacık, hayalet, el ve etiket çizilmez; yalnız duvar, bölge süsleri, halkalar, ateşböcekleri, hedef ve su.
  function onizleme(n, sw, sh, oran, Dor) {
    var es = [mode, levelNo, def, sim, cam, camBak, ctx, K, DPR, viewW, viewH, levelBolge, bricks, brick, winT, yuzDeneme], son = null;
    try {
      var bw = Math.min(sw, 480), vw = Math.floor(bw), vhp = sh;
      if (vhp / vw > 2.3) vhp = vw * 2.3;
      if (vhp < 360) vhp = 360;
      vhp = Math.floor(vhp);
      var d = levelDef(n), cv = document.createElement('canvas');
      cv.width = Math.max(1, Math.round(vw * oran)); cv.height = Math.max(1, Math.round(vhp * oran));
      mode = 'level'; levelNo = n; def = d; sim = E.createSim(d); levelBolge = d.bolge || 0; winT = null; camBak = 0; yuzDeneme = 0;
      viewW = vw; viewH = vhp; K = vw / CFG.W; DPR = oran; ctx = cv.getContext('2d');
      buildBricks();
      var vh = viewH / K, t = performance.now();
      cam = camTarget() + (Dor || 0) * vh;
      ctx.setTransform(K * DPR, 0, 0, K * DPR, 0, -cam * K * DPR);
      drawBackground(t);
      drawGoal(t);
      for (var i = 0; i < sim.rects.length; i++) drawRect(sim.rects[i]);
      sim.buttons.forEach(drawButton);
      sim.rings.forEach(function (r) { if (r.y > cam - 40 && r.y < cam + vh + 40) { if (r.kapi) drawGate(r, t); else if (r.gecit || r.cikis) drawPortal(r, t); else { drawRing(r.x, r.y); if (r.ff && !r.got) drawFireflyRing(r, t); } } });
      sim.fireflies.forEach(function (f) { if (f.y > cam - 20 && f.y < cam + vh + 20) drawFirefly(f, t); });
      sim.boxes.forEach(drawBox);
      drawWater(t);
      son = { cv: cv, w: vw, h: vhp, left: Math.round((sw - vw) / 2), top: Math.max(0, Math.round((sh - vhp) / 2)), bolge: levelBolge };
    } catch (e) { son = null; }
    mode = es[0]; levelNo = es[1]; def = es[2]; sim = es[3]; cam = es[4]; camBak = es[5]; ctx = es[6]; K = es[7]; DPR = es[8]; viewW = es[9]; viewH = es[10];
    levelBolge = es[11]; bricks = es[12]; brick = es[13]; winT = es[14]; yuzDeneme = es[15];
    return son;
  }
  function reset() {
    kapTemizle(); // v0.99.35: önceki maçın perdesi, zamanlayıcıları ve rayı
    dalgalar = []; ucanlar = []; hizIz = 0; komboKal = 0; alevBoy = 0; alevBasCombo = 0;
    kpMin = Infinity; takla = null; dusSuY = null; sonmeDalga = null; flas = null; // v0.99.7: kıl payı · v0.99.9: su ve sönme
    if (typeof sk === 'object' && sk) { skIzSifirla(); if (sk.acik) sonmeKartGizle(); sonmeHatirGizle(true); } // v0.99.66: sönme kartı
    if (typeof soru === 'object' && soru && soru.acik) soruGizle(); // v0.99.86: kapalı deneme soru kartı
    // Günlük ve Haftalık Kuyu (v0.64): her koşu bir deneme hakkı harcar (Yeniden dene ve Baştan başla dahil). Hak yoksa
    // koşu başlamaz; hak penceresi açılır (video ile yenileme ya da Hikâye'ye devam). Meydan okuma hak harcamaz.
    if (mode === 'endless' && !meydan && (dailyKey || weekKey)) {
      var hTur = dailyKey ? 'gunluk' : 'haftalik';
      if (!EKO.hakKullan(save, hTur, dailyKey || todayKey(), weekKey)) { persist(); if (window.KuyuScreens && window.KuyuScreens.hak) window.KuyuScreens.hak(hTur); return; }
      persist();
    }
    istatBitir('terk'); // Baştan başla / Yeni koşu
    var gi = gecisIstek; gecisIstek = null; // v0.99.74: ana ekrandan OYNA geçişi (hak düştükten sonra; hak yoksa geçiş de yok)
    if (gecis) gecisBitir(true); // önceki geçiş yarıda kaldıysa
    if (mode === 'endless') { sonsuzUret = endlessUretici(); def = newEndlessDef(sonsuzUret); } else sonsuzUret = null;
    // v0.99.72: fırlatma denemesinde Hikâye akış hedefi adayın çarpanıyla (def'in kopyası; bölüm önbelleği ve harita aynı)
    if (mode === 'level' && FIRLAT_ADAY && FIRLAT_ADAY.akisHedef && FIRLAT_ADAY.akisHedef !== 1 && def && def.flow && !def._firlatHedef) def = Object.assign({}, def, { flow: Math.round(def.flow * FIRLAT_ADAY.akisHedef), _firlatHedef: def.flow });
    if (mode === 'kapisma') { kapTezBak(); kapKur(); } else sim = E.createSim(def); // v0.99.31: Kapışma'da sim maçın oyuncu tarafı
    kosuKur();
    if (mode === 'level' && FIRLAT_ADAY && sim) sim.firlat = FIRLAT_ADAY; // v0.99.72: fırlatma denemesi yalnız Hikâye (bot maçında kapKur → KAP.Mac)
    if (dnmBolum()) DNM.denemeBolum(levelNo); // v0.99.86: d_basla (her deneme), d_ilk (bölüme ilk başlayış)
    firlatHisSifirla();
    hisSifirla(); anlarSifirla();
    notKur();
    hayaletKur();
    sonsuzBolge = 0;
    if (mode === 'endless' || mode === 'kapisma') MZ.sahne('tas');
    MZ.kis(false);
    devamKapat();
    parts = []; floaters = []; trail = []; winT = null; deadT = null; finalT = null; bekleyen = null; resultShown = false; lastHud = '';
    $('katman').hidden = true;
    closePause(); closeIntro(true);
    paused = false; acc = 0; lastT = 0;
    if (window.KuyuScreens) window.KuyuScreens.showGame(!!gi && !reduceMotion);
    layout();
    camBak = 0; camV = 0;
    cam = camTarget() + (reduceMotion ? 0 : 60); // koşu başında kamera hafifçe süzülerek yerine oturur
    perde = reduceMotion ? 0.6 : 1;
    updateHud(true);
    notGoster(); // önceki denemede bulunup su yetişen notun metni
    if (gi && !reduceMotion && window.KuyuScreens && window.KuyuScreens.gecisBasla) gecisKur(gi, 1); // v0.99.74: el ve tanıtım kartı geçiş bitince
    else { ogKosu(); kosuBasiBak(); } // v0.99.67: adım adım el ve koşu başı tanıtım kartı (docs/ogretim-yaklasim.md)
  }

  // ---------- Hayalet (js/hayalet.js) ----------
  // En iyi koşunun soluk kopyası aynı zamanlamayla tırmanır. Yalnızca görüntü: nişan, puan ve fizik etkilenmez.
  // Sonsuz Kuyu her koşuda farklı olduğundan orada hayalet yükseklik yarışıdır; Günlük ve bölümlerde aynı yolu izler.
  var hayaletKayit = null, hayaletIz = null;
  function hayaletAcik() { return save.hayalet !== false; }
  function hayaletYeri() {
    if (mode === 'level') return { tur: 'bolum', n: levelNo };
    return dailyKey ? { tur: 'gunluk', gun: dailyKey } : weekKey ? { tur: 'haftalik', hafta: weekKey } : { tur: 'sonsuz' };
  }
  function hayaletKur() {
    hayaletKayit = HY ? HY.yeni(sim.startY) : null;
    hayaletGecildi = false; rekorGecildi = false;
    hayaletIz = HY && hayaletAcik() && mode !== 'kapisma' && !yuzDeneme ? HY.al(hayaletYeri()) : null;
  }
  // Hayalet sade gösterilir (dikkat dağıtmasın): koşunun ilk 3 saniyesinde görünüp söner; sonra yalnızca sana
  // dikeyde yakınken (160 birim) soluk belirir. Geçince bir kez "hayaletini geçtin". Ekran kenarı işareti yok.
  // Sonsuz/Günlük'te rekor yüksekliğine 25 m kala ince bir rekor çizgisi belirir; geçince bir kez "YENİ REKOR!".
  var hayaletGecildi = false, rekorGecildi = false;
  function rekorMetre() {
    if (mode !== 'endless') return 0;
    if (dailyKey) return save.daily && save.daily.date === dailyKey ? (save.daily.meters || 0) : 0;
    if (weekKey) return save.haftalik && save.haftalik.key === weekKey ? (save.haftalik.meters || 0) : 0;
    return (save.endless && save.endless.meters) || 0;
  }
  function drawRekorCizgisi() {
    if (mode !== 'endless' || !hayaletAcik()) return;
    var rm = rekorMetre(), m = E.meters(sim);
    if (rm < 30) return;
    if (m > rm) {
      if (!rekorGecildi) { rekorGecildi = true; tone(784, 0.18, 'triangle', 0.05, 1175); floatText(sim.p.x, sim.p.y - 40, 'YENİ REKOR!', '#ffd36a', 18); if (!YAZI) hedefHis(sim.p.x, sim.p.y); buzz([10, 40, 10]); }
      return;
    }
    if (m < rm - 25) return;
    var y = sim.startY - rm * 20, a = 0.18 + 0.27 * (1 - (rm - m) / 25);
    ctx.save();
    ctx.globalAlpha = a; ctx.strokeStyle = '#ffd36a'; ctx.lineWidth = 1.5; ctx.setLineDash([6, 8]);
    ctx.beginPath(); ctx.moveTo(CFG.WALL + 4, y); ctx.lineTo(CFG.W - CFG.WALL - 4, y); ctx.stroke(); ctx.setLineDash([]);
    ctx.font = '700 10px "Figtree", system-ui, sans-serif'; ctx.textAlign = 'right'; ctx.textBaseline = 'bottom';
    ctx.fillStyle = '#ffd36a'; ctx.fillText(dl('rekor {n} m', { n: rm }), CFG.W - CFG.WALL - 6, y - 3);
    ctx.restore();
  }
  function drawHayalet(t) {
    if (mode === 'kapisma') { drawRakip(t); return; }
    if (sim.status !== 'play') return;
    drawRekorCizgisi();
    if (!hayaletIz) return;
    var p = HY.yer(hayaletIz, sim.t);
    if (!p) return;
    var x = p.x, y = sim.startY + p.y;
    if (!hayaletGecildi && sim.t > 3 && sim.p.y < y - 40 && mode === 'level') { hayaletGecildi = true; floatText(sim.p.x, sim.p.y - 30, 'hayaletini geçtin', '#dff3f6', 13, 'mini'); burst(sim.p.x, sim.p.y + 30, 8, 'rgba(223,243,246,0.8)', 90, 0.6, -40); }
    var bas = 0.38 * Math.min(1, sim.t / 0.4) * Math.max(0, Math.min(1, (3 - sim.t) / 0.8));
    var yak = Math.abs(y - sim.p.y), yakin = sim.t >= 2.2 && yak < 160 ? 0.2 * (1 - yak / 160) : 0;
    var a = Math.max(bas, yakin);
    if (a < 0.02) return;
    ctx.save();
    ctx.globalAlpha = a;
    if (bas > yakin) {
      var g = ctx.createRadialGradient(x, y, 2, x, y, CFG.R * 2.2);
      g.addColorStop(0, 'rgba(223,243,246,0.55)'); g.addColorStop(1, 'rgba(223,243,246,0)');
      ctx.fillStyle = g; ctx.fillRect(x - CFG.R * 2.2, y - CFG.R * 2.2, CFG.R * 4.4, CFG.R * 4.4);
    }
    ctx.fillStyle = '#dff3f6'; ctx.beginPath(); ctx.arc(x, y, CFG.R, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5b6f73'; ctx.beginPath(); ctx.arc(x + 2, y - 2, 2.6, 0, Math.PI * 2); ctx.fill();
    if (YAZI && sim.t < 3) {
      ctx.globalAlpha = Math.max(0, Math.min(1, (3 - sim.t))) * 0.8;
      ctx.font = '700 11px "Figtree", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(8,13,14,0.85)'; ctx.strokeText(dl('en iyi koşun'), x, y - CFG.R - 6);
      ctx.fillStyle = '#dff3f6'; ctx.fillText(dl('en iyi koşun'), x, y - CFG.R - 6);
    }
    ctx.restore();
    void t;
  }

  // ---------- Bekçinin notları (js/notlar.js) ----------
  // Not, bölümün en üstteki ateşböceği halkasına iliştirilir; o halkayı alan notu bulur. Bulunan not hemen kaydedilir
  // (su yetişse bile kaybolmaz); metni oyunu bölmemek için bölüm bitince ya da yeniden başlarken gösterilir.
  var notAktif = null, notHalka = null, notBekleyen = null;
  function notBulundu(no) { return !!(save.notlar && save.notlar[no]); }
  function notKur() {
    notAktif = null; notHalka = null;
    if (mode !== 'level' || !NOT || yuzDeneme) return;
    // yeni Hikâye: not tarifte (def.not, 1–12); eski bölümlerde bölüm numarasından
    var n = def.ikinci ? null : def.kisa ? (def.not ? NOT.NOTLAR.filter(function (x) { return x.no === def.not; })[0] || null : null) : NOT.bolumde(levelNo), h = n && NOT.halka(def); // notlar ilk yolculukta (notlar.js, bölüm 2, 4, …, 24)
    if (!h || notBulundu(n.no)) return;
    notAktif = n;
    notHalka = sim.rings.find(function (r) { return r.ff && r.x === h[0] && r.y === h[1]; }) || null;
  }
  function notAl(e) {
    if (!notAktif || !notHalka || e.x !== notHalka.x || e.y !== notHalka.y) return;
    if (!save.notlar) save.notlar = {};
    save.notlar[notAktif.no] = true; persist();
    notBekleyen = notAktif; notAktif = null;
    tone(523, 0.3, 'triangle', 0.07, 784);
    floatText(e.x, e.y - 30, 'Bekçinin notu!', '#ffd08a', 16);
    burst(e.x, e.y, 10, '#ffd08a', 120, 0.7, -60); dalga(e.x, e.y, 'rgba(255,208,138,0.9)', 12, 40, 0.5, 3);
  }
  function notGoster() {
    if (!notBekleyen || !window.KuyuScreens || !window.KuyuScreens.hikaye) return;
    var n = notBekleyen; notBekleyen = null;
    var top = NOT.NOTLAR.filter(function (x) { return notBulundu(x.no); }).length;
    var hep = NOT.NOTLAR.filter(function (x) { return SARNIC_YAYIN || !x.sarnic; }).length; // v0.99.54: Sarnıç notları yalnız Sarnıç açıkken sayılır
    window.KuyuScreens.hikaye(dl('Bekçinin notu · {a}/{b}', { a: top, b: hep }), n.metin, 7000);
  }
  function drawNot(r, t) {
    var a = Math.sin(t / 520 + r.x) * 0.18, x = r.x, y = r.y + CFG.RING_R;
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    ctx.strokeStyle = 'rgba(233,220,190,.7)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 6); ctx.stroke();
    ctx.fillStyle = '#e9dcbe'; ctx.fillRect(-6, 6, 12, 14);
    ctx.fillStyle = '#c9b78f'; ctx.beginPath(); ctx.moveTo(2, 6); ctx.lineTo(6, 6); ctx.lineTo(6, 10); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#8a7656'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(-3.5, 12); ctx.lineTo(3.5, 12); ctx.moveTo(-3.5, 15); ctx.lineTo(3.5, 15); ctx.moveTo(-3.5, 18); ctx.lineTo(1, 18); ctx.stroke();
    ctx.restore();
  }

  function camTarget() {
    var vh = viewH / K;
    var sonsuz = mode === 'endless' || mode === 'kapisma';
    var t = sim.p.y - vh * (sonsuz ? 0.58 : 0.62) + camBak;
    if (winT !== null) t = sim.p.y - vh * 0.5;
    if (sonsuz) return Math.min(sim.startY + 80 - vh, t);
    return Math.max(-170, Math.min(sim.H + 30 - vh, t));
  }

  // Üst şerit: bölüm adı ve altında küçük göstergeler. Dar ekranda kesilmesin diye kısa tutulur.
  var IK = {
    tam: IKA('m-tam', 16),
    atis: IKA('m-atis', 16),
    akis: IKA('m-akis', 16),
    hiz: IKA('m-hiz', 16),
    metre: IKA('m-metre', 16)
  };
  function cip(cls, icon, text, label) { return '<span class="cip ' + cls + '" title="' + label + '" aria-label="' + label + '">' + icon + '<b>' + text + '</b></span>'; }
  var lastHud = '';
  // Alev göstergesi (v0.67): akış sürerken bir sonraki alev basamağına kaç TAM kaldığı (akış çipinin içinde küçük noktalar)
  function alevPip(combo) {
    if (combo < 2) return '';
    var E2 = CFG.ALEV_ESIK, a = sim.alev || 0, pu = sim.alevPuan || 0, alt = a > 0 ? E2[a - 1] : 0, ust = a < E2.length ? E2[a] : E2[E2.length - 1];
    if (a >= E2.length) alt = E2[E2.length - 2];
    var h = '<span class="alev-pip" aria-hidden="true">', renk = alevRenk(Math.min(3, a + 1));
    for (var i = alt; i < ust; i++) h += '<i' + (pu > i ? ' style="background:' + renk + ';box-shadow:0 0 5px ' + renk + '"' : '') + '></i>';
    return h + '</span>';
  }
  // Üst panel (v0.94, İstişare 7 Faz 1): Hikâye'de üç madalyanın canlı hâli, sonuç kartındaki ikonlarla aynı:
  // ateşböceği (toplanan / bölümdeki), Kusursuz (kalan atış; aşılınca "kaçtı"), akış (şimdiki / hedef). Hedefe ulaşan rozet yanar,
  // kaçan söner. İlk 3 bölümde ikonların altında adları yazar. Günlük ve Haftalık'ta puan ortada büyük; metre, akış ve çarpan rozet.
  function rozet(cls, ik, deger, ad, aria, ek) {
    var etiket = mode === 'level' && levelNo <= 3;
    return '<span class="rozet ' + cls + '" role="img" aria-label="' + aria + '">' + hudIk(ik, / tam/.test(cls)) + '<b>' + deger + '</b>' + (ek || '') + (etiket ? '<small>' + ad + '</small>' : '') + '</span>';
  }
  // v0.99.82 (Aşama 4, docs/gorsel-dil/asama4/yaklasim.md §3): HUD'da D çizgisi (16 px, soluk), kazanılan madalya E dolu ikon
  var HUD_D = { atesbocegi: 'ates', kanca: 'kanca', akis: 'akis', metre: 'metre', hiz: 'hiz', su: 'su', alev: 'alev' };
  var HUD_E = { atesbocegi: 'ates', kanca: 'kanca', akis: 'akis' };
  function hudIk(ik, tam, kart) { // kart: sonuç kartı boyu (E 28, D 24)
    var KI = window.KuyuIkon;
    if (!O4 || !KI || !KI.e) return kart ? IKS(ik) : IKH(ik);
    var ai = kart ? '' : 'eski'; // aile: koşu içinde hep eski çizim
    if (tam && HUD_E[ik]) return KI.e(HUD_E[ik], kart ? 28 : 20, { aile: ai });
    return HUD_D[ik] ? KI.e(HUD_D[ik], kart ? 24 : 16, { tur: 'd', aile: ai }) : kart ? IKS(ik) : IKH(ik);
  }
  // Sık madalya satırı (duraklatma, sonuç kartı): [{ ik, deger, aria, var, kacti, yeni, alt }]
  function madalyaSik(L, kart) {
    return '<div class="msik' + (kart ? ' msik-kart' : '') + '">' + L.map(function (o, i) {
      return '<span class="msik-o' + (o.var ? ' var' : '') + (o.kacti ? ' kacti' : '') + (o.yeni ? ' yeni' : '') + '" style="--i:' + i + '" role="img" aria-label="' + o.aria + (o.yeni ? ', ' + dl('YENİ') : '') + '">' +
        (o.yeni ? '<em class="yeni-etiket" aria-hidden="true">' + dl('YENİ') + '</em>' : '') + (kart && SK ? '<i class="msik-ik">' + hudIk(o.ik, true, kart) + (o.var ? '<i class="msik-tik">' + IKS('tik', '', 12) + '</i>' : '') + '</i>' : hudIk(o.ik, o.var, kart)) + '<b>' + o.deger + '</b>' + (o.alt ? '<small>' + o.alt + '</small>' : '') + '</span>';
    }).join('') + '</div>';
  }
  // v0.99.83 (Aşama 4, karar 1 B): sonuç kartı · Çıra kartın halkasında asılı (r 22, kuşandığı takılarla), E yıldızlar, düğmeler kartın altında
  function sonucCira() { return O4 ? '<div class="sonuc-cira" aria-hidden="true"><canvas id="sonucCira"></canvas></div>' : ''; }
  function yildizIk(on, b) { var KI = window.KuyuIkon; return KI && KI.e ? (on ? KI.e('yildiz', b) : KI.e('yildiz', b, { tur: 'd' })) : IKS('yildiz'); }
  function yildizO4(n) {
    var h = '<span class="o4y" role="img" aria-label="' + dl('{n} yıldız', { n: n }) + '">';
    for (var i = 0; i < 3; i++) h += '<i class="' + (i < n ? 'dolu' : '') + '" style="--i:' + i + '">' + yildizIk(i < n, 24) + '</i>';
    return h + '</span>';
  }
  function sonucDugme(html) { return O4 ? '<div class="sonuc-dugmeler">' + html + '</div>' : html; }
  function sonucSinif() { return O4 ? ' o4s' + (SK ? ' sk' : '') : ''; }
  function sonucHal(d) { return SK && d ? ' d-' + d : ''; } // v0.99.164, yalnız görünüş (css/takim.css): kazandi, kayip
  // v0.99.136 (Fable Görev 59, Törehan B'yi seçti; yalnız ?cila=1): yıldız ile ödül yan yana, ışıklı tek panelde; madalya ve sayılar tek ızgarada; kazanımlar hap
  var SK = O4 && !!(window.KuyuGorunum && window.KuyuGorunum.cila);
  // v0.99.194 (Görev 96): Törehan'ın Askıda için seçtiği "S2 · Ayıkla" iki görünüşte de: kartta sonuç, kazanç, ana düğme; gerisi "Ayrıntı"da (js/sonuc.js). Hesap ve ödül aynı yerde, burada yalnız dizilişi değişir
  function S2() { return SK && window.KuyuSonuc || null; }
  function sonucPanel(sol, sag) { return sol || sag ? '<div class="sonuc-isik">' + (sol ? '<div class="si-yildiz">' + sol + '</div>' : '') + (sag || '') + '</div>' : ''; }
  function sonucIzgara(madalya, arada, sayilar) { // sayilar: '<div class="istatistik">…</div>'; arada: iki satırın arasındaki yazı (yeni kartta ızgaranın altında)
    if (!SK) return madalya + arada + sayilar;
    var n = sayilar.split('buyuk-cip').length - 1;
    return '<div class="sonuc-izgara' + (n === 4 || n === 2 ? ' cift' : '') + '">' + madalya + sayilar + '</div>' + arada;
  }
  function sonucUzun(t, n) { return SK && t.length > (n || 26) ? ' class="uzun"' : ''; } // uzun etiket ve başlık bir küçük boyda: tek satır kalsın
  // Başlığın yanındaki küçük söz. Türkçe dışında kısa sözler; "ikinci yolculuk" da etikete sığmadığı için buraya gelir (en uzun adla 360'ta tek satır)
  function sonucSoz(first, n, ikinci) {
    if (dlYer() === 'tr-TR') return first ? 'ilk kez geçildi' : n > 1 ? n + '. deneme' : '';
    var d = n > 1 ? dl('{n}. deneme', { n: n }) : '';
    return ikinci ? first ? dl('2. yolculuk · yeni') : dl('2. yolculuk') + (d ? ' · ' + d : '') : first ? dl('ilk geçiş') : d;
  }
  // Kart açıkken Çıra halkada hafifçe salınır (hareket azaltmada durur), kart kapanınca ya da değişince döngü biter
  function sonucCiraBasla() {
    var c = $('sonucCira'); if (!c) return;
    if (window.KuyuGorunum && window.KuyuGorunum.cila) cilaYildizSes();
    var t0 = performance.now(), L = look();
    (function kare(now) {
      if (!document.body.contains(c) || $('katman').hidden) return;
      var t = (now - t0) / 1000, dpr = Math.min(3, window.devicePixelRatio || 1), W = c.clientWidth || 72, H = c.clientHeight || 106;
      var pw = Math.round(W * dpr), ph = Math.round(H * dpr);
      if (c.width !== pw || c.height !== ph) { c.width = pw; c.height = ph; }
      var x = c.getContext('2d'), a = reduceMotion ? 0 : Math.sin(t * 1.9) * 0.06, hy = 7, gy = ((c.parentNode || c).clientHeight || 106) - 30; // v0.99.133: ?cila=1'de tuval kutusundan taşar (ışık kare kesilmesin), Çıra'nın yeri aynı
      x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H);
      x.save(); x.translate(W / 2, hy); x.rotate(-a);
      x.lineCap = 'butt'; x.lineWidth = 2.5;
      x.strokeStyle = 'rgba(11,7,20,.5)'; x.beginPath(); x.moveTo(1, 0); x.lineTo(1, gy - hy - 18); x.stroke();
      x.strokeStyle = '#efe2c4'; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, gy - hy - 18); x.stroke();
      if (KK) KK.ciz(x, 0, gy - hy, 22, t, L, { x: 0.2 + Math.sin(a) * 0.6, y: -0.2 }); else { x.fillStyle = '#ff7a2f'; x.beginPath(); x.arc(0, gy - hy, 22, 0, 7); x.fill(); }
      x.restore();
      x.lineWidth = 5; x.strokeStyle = '#0b0714'; x.beginPath(); x.arc(W / 2, hy, 5, 0, 7); x.stroke();
      x.lineWidth = 2.4; x.strokeStyle = '#cfc3ae'; x.stroke();
      if (!reduceMotion) requestAnimationFrame(kare);
    })(t0);
  }
  // v0.99.100 (?cila=1): sonuç kartında yıldızlar yanarken (css/cila.css, gecikme .3 + i × .22 sn) her yıldıza yumuşak bir nota; bugün bu an sessiz
  function cilaYildizSes() {
    var ys = document.querySelectorAll('#kart .sonuc-bas .o4y i.dolu, #kart .sonuc-isik .o4y i.dolu');
    for (var i = 0; i < ys.length; i++) (function (k) { setTimeout(function () { if (!$('katman').hidden) SFX.cYildiz(k); }, reduceMotion ? 0 : 300 + k * 220); })(i);
  }
  // Haftalık hedef sırası (v0.96, İstişare 7): koşu başında bir kez kurulur: alınmamış hafta yıldızları, haftanın en iyisi
  // (rekorun), üstteki ligler. Puan ölçüsü sonuçtaki puan (çarpanlı, E.finalScore). Geçilen hedef kutlanır, sıradaki görünür.
  function haftaSiradaki() {
    if (!sim._hedef) {
      var hy = EKO.haftaYildizDurum(save, weekKey), hh = EKO.haftaHedef(weekKey), hd = EKO.haftalikDurum(save, weekKey), L = [];
      for (var i = hy; i < 3; i++) L.push({ ad: dl('{n}. yıldız', { n: i + 1 }), puan: hh.esik[i], ik: 'yildiz' });
      if (hd.best > 0) L.push({ ad: 'rekorun', puan: hd.best, ik: 'kanca' });
      EKO.LIG.forEach(function (lg, k) { if (k > hd.lig) L.push({ ad: lg.ad, puan: lg.puan, ik: 'kilit' }); });
      L.sort(function (a, b) { return a.puan - b.puan; });
      sim._hedef = L;
    }
    var fs = E.finalScore(sim), L2 = sim._hedef;
    while (L2.length && fs >= L2[0].puan) {
      var g = L2.shift();
      if (sim.status === 'play') { floatText(sim.p.x, sim.p.y - 52, g.ad === 'rekorun' ? 'Rekorunu geçtin!' : g.ik === 'kilit' ? dl('{lig} ligi!', { lig: dl(g.ad) }) : g.ad + '!', '#ffe066', 20); burst(sim.p.x, sim.p.y, 14, '#ffe066', 180, 0.7, -40); buzz(18); if (!YAZI) hedefHis(sim.p.x, sim.p.y); }
    }
    return L2[0] || null;
  }
  // rozet satırının altındaki sıradaki hedef yazısı (v0.96; Hikâye'de gizli)
  function hudHedef(h) { var el = $('hudHedef'); if (!el || el._h === h) return; el._h = h; el.innerHTML = h; el.hidden = !h; }
  function updateHud(force) {
    if (mode === 'kapisma') return kapHud(force);
    var m = E.meters(sim), mult = E.speedMult(sim), combo = sim.combo;
    if (mode === 'endless' && sim.def.bitisM) {
      // v0.96: bitişli Günlük: ortada süre; altında sıradaki yıldızın süresi. Rozetler: tepeye kalan metre, akış
      var BM = sim.def.bitisM, sn = sim.status === 'won' ? sim.bitisT : sim.t, ss = EKO.GUN_BITIS.sure;
      var hd = sn <= ss[1] ? dl('3 yıldız için {n} sn', { n: ss[1] }) : sn <= ss[0] ? dl('2 yıldız için {n} sn', { n: ss[0] }) : dl('1 yıldız için tepeye çık');
      var keyB = 'b' + Math.floor(sn) + '|' + m + '|' + combo + '|' + sim.alev;
      if (keyB === lastHud && !force) return; lastHud = keyB;
      $('puan').innerHTML = window.KuyuDil.sure(sn, true) + '<small>' + dl('süre') + '</small>';
      hudHedef(IKH('yildiz') + hd);
      $('cipler').innerHTML = rozet('r-metre' + (m >= BM ? ' tam' : ''), 'metre', Math.min(m, BM) + '/' + BM, dl('tepe'), dl('tepeye {n} metre kaldı', { n: Math.max(0, BM - m) })) +
        rozet('r-akis' + (combo >= 2 ? ' aktif' : ''), 'akis', 'x' + combo, dl('akış'), dl('akış x{n}', { n: combo }), alevPip(combo));
    } else if (mode === 'endless') {
      var sc = E.score(sim), key = 'e' + sc + '|' + m + '|' + combo + '|' + mult + '|' + sim.alevPuan + sim.alev;
      // v0.96: Haftalık'ta sıradaki hedef (haftanın yıldızları, rekorun, sonraki lig) puanın altında; geçince kutlama
      var hdf = weekKey && !meydan ? haftaSiradaki() : null;
      if (key === lastHud && !force) return;
      $('puan').innerHTML = sc + '<small>' + dl('puan') + '</small>';
      hudHedef(hdf ? IKH(hdf.ik) + dl('Sıradaki: {ad} · {p} puan', { ad: hdf.ad === 'rekorun' ? dl('rekorun') : dl(hdf.ad), p: hdf.puan }) : '');
      if (key === lastHud && !force) return; lastHud = key;
      $('cipler').innerHTML = rozet('r-metre', 'metre', m + ' m', dl('yükseklik'), dl('{n} metre', { n: m })) +
        rozet('r-akis' + (combo >= 2 ? ' aktif' : ''), 'akis', 'x' + combo, dl('akış'), dl('akış x{n}', { n: combo }), alevPip(combo)) +
        rozet('r-hiz' + (mult > 1 ? ' aktif' : ''), 'hiz', 'x' + fmt(mult, 2), dl('çarpan'), dl('çarpan x{n} (hız ve ustalık)', { n: fmt(mult, 2) }));
    } else {
      hudHedef((PILOT ? '<span class="kg-mini su-deneme">' + dl('deneme: ilk bölge pilotu') + '</span>' : '') + (firlatKosu() ? '<span class="kg-mini su-deneme">' + dl('deneme: fırlatma {s}', { s: sim.firlat.ad }) + '</span>' : '')); // v0.99.72: fırlatma denemesi işareti (yoksa bugünkü gibi boş); v0.99.92: ilk bölge pilotu işareti
      var n = E.fireflyCount(sim), ffT = sim.fireflies.length, shots = sim.shots - sim.misses, kalan = def.par - shots;
      var kusursuz = kalan >= 0 && !sim.donus, akisTam = sim.maxCombo >= def.flow;
      var key2 = 'l' + n + '|' + combo + '|' + shots + '|' + sim.maxCombo + '|' + (sim.donus || 0) + '|' + sim.alevPuan + sim.alev;
      if (key2 === lastHud && !force) return; lastHud = key2;
      $('cipler').innerHTML =
        (ffT ? rozet('r-ates' + (n >= ffT ? ' tam' : ''), 'atesbocegi', n + '/' + ffT, dl('ateşböceği'), dl('ateşböceği {a} / {b}', { a: n, b: ffT })) : '') +
        rozet('r-atis' + (kusursuz ? '' : ' kacti'), 'kanca', kusursuz ? dl('{n} kaldı', { n: kalan }) : dl('kaçtı'), dl('atış'), kusursuz ? dl('Kusursuz için {n} atış kaldı', { n: kalan }) : dl('Kusursuz kaçtı')) +
        rozet('r-akis' + (akisTam ? ' tam' : '') + (combo >= 2 ? ' aktif' : '') + (akisParla ? ' parla' : ''), 'akis', 'x' + combo + '/' + def.flow, dl('akış'), dl('akış x{n}, hedef x{h}', { n: combo, h: def.flow }), alevPip(combo));
      akisParla = false;
    }
  }

  // ---------- parçacıklar ve yazılar ----------
  function burst(x, y, n, color, speed, life, grav) {
    if (reduceMotion) n = Math.ceil(n / 3);
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2, v = speed * (0.4 + Math.random() * 0.8);
      parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: life, max: life, color: color, g: grav == null ? 600 : grav, r: 1.5 + Math.random() * 1.8 });
    }
  }
  function floatText(x, y, text, color, size, kalsin, once) {
    // v0.99.23: büyük yazılar yok; v0.99.25 (Törehan 01/12): sayı ve küçük bilgi gösteren mini yazılar ('mini') kalır, küçük boyutta
    if (!YAZI && !kalsin) return;
    if (!YAZI && kalsin === 'mini') size = Math.min(size || 13, 14);
    var f = { x: x, y: y, text: dl(String(text)), color: color, size: size || 15, life: 0.9, max: 0.9, once: once == null ? 1 : once, cik: null };
    if (!YAZI) for (var i = floaters.length - 1; i >= 0; i--) { // v0.99.201 (Görev 100-B): aynı anda tek mini yazı
      var s = floaters[i]; if (s.cik !== null) continue;
      if (f.once < s.once && s.max - s.life < MINI_EN_AZ) return;
      if (s.cy == null) floaters.splice(i, 1); else s.cik = MINI_CIK; // aynı karede doğup hiç çizilmeyen yazı iz bırakmaz
    }
    floaters.push(f);
  }
  // Geç bırakış: ip sarıldıktan 0,25 sn sonra bırakınca akış sürmez, sonraki tutunuşta 1'den başlar. Kural aynı, yalnız söylenir (?gec=0 kapatır).
  // Seyrek: akış x3 ve üstü bozulunca, koşuda en çok 2 kez. Sönmekte olan yazı beklenmeden kalkar; ekrandaki yazı daha yeniyse bu çıkmaz ve sayılmaz.
  var GEC = !/[?&]gec=0(&|$)/.test(location.search), GEC_EN_COK = 2;
  function gecYaz() {
    if ((sim.gecSay || 0) >= GEC_EN_COK) return;
    var once = floaters.length ? floaters[floaters.length - 1] : null; floatText(sim.p.x, sim.p.y - 24, 'geç kaldın!', '#8fa09c', 13, 'mini', 0);
    if (!floaters.length || floaters[floaters.length - 1] === once) return;
    sim.gecSay = (sim.gecSay || 0) + 1;
    for (var i = floaters.length - 1; i >= 0; i--) if (floaters[i].cik !== null) floaters.splice(i, 1);
    burst(sim.p.x, sim.p.y, 5, 'rgba(143,160,156,0.8)', 60, 0.35, 40);
  }
  // Öncelik (once): 4 uyarı (akış bitti, el kaydı, su, fener) · 3 akış · 2 TAM · 1 zincir ve küçük kazanç · 0 erken, boş yan. Yeni yazı eskisinin
  // yerini alır; önceliği düşükse ekrandakinin en az MINI_EN_AZ sn görünmesi beklenir, o ana denk gelen küçük yazı hiç çıkmaz. Yalnız çizim:
  // puan, ses, kıvılcım ve titreşim aynı. Yerini bırakan yazı MINI_CIK içinde söner.
  var MINI_EN_AZ = 0.4, MINI_CIK = 0.12;
  // v0.99.196: koşu içi yazılar birbirine ve üst panele binmez. Yeni yazı doğduğu yer doluysa altına iner; hepsi aynı hızla
  // yükseldiği için arası açık kalır. Üst panele varan yazı panelin altında bekler. Yalnız çizim yeri; kural ve puan aynı.
  var ustPanelT = -1e9, ustPanelY = 0, altSinir = 1e9; // v0.99.201: açık bildirim de sayılır (üstteyse altında, alttaysa üstünde kalınır)
  function ustPanelAlt() {
    var n = performance.now();
    if (n - ustPanelT > 120) { var s = $('hikayeKart'); if (!s || s.hidden) s = document.querySelector('#oyunEkrani .serit'); ustPanelT = n; var c = canvas.getBoundingClientRect(); ustPanelY = s ? s.getBoundingClientRect().bottom - c.top : 0; altSinir = 1e9;
      ['bildirim', 'skHatir'].forEach(function (k) { var b = $(k), r = b && !b.hidden ? b.getBoundingClientRect() : null; if (!r || !r.height) return; if (r.top + r.bottom < 2 * c.top + c.height) ustPanelY = Math.max(ustPanelY, r.bottom - c.top); else altSinir = Math.min(altSinir, r.top - c.top); }); }
    return Math.max(0, ustPanelY) / K + cam + 9; // pay: akış çipi büyürken
  }
  function yaziCakis(a, ay, b, by) { return Math.abs(a.x - b.x) < (a.w + b.w) / 2 + 2 && Math.abs(ay - by) < (a.size + b.size) * 0.45; }
  function yaziYer() {
    var en = viewW / K;
    floaters.forEach(function (f, i) {
      if (f.w || f.cik !== null) return;
      ctx.font = '800 ' + f.size + 'px "Baloo 2", system-ui, sans-serif'; f.w = ctx.measureText(f.text).width + 4;
      f.x = Math.max(f.w / 2 + 3, Math.min(en - f.w / 2 - 3, f.x));
      for (var n = 0, d = true; d && n < 8; n++) { d = false; for (var j = 0; j < i; j++) if (floaters[j].cik === null && yaziCakis(f, f.y, floaters[j], floaters[j].y)) { f.y = floaters[j].y + (f.size + floaters[j].size) * 0.45 + 1; d = true; } }
    });
    var ust = ustPanelAlt(), L = floaters.filter(function (f) { return f.cik === null; }).sort(function (a, b) { return a.y - b.y; });
    L.forEach(function (f, i) { f.cy = Math.max(Math.min(f.y, altSinir / K + cam - 4 - f.size * 0.45), ust + f.size * 0.45); for (var j = 0; j < i; j++) if (yaziCakis(f, f.cy, L[j], L[j].cy)) f.cy = L[j].cy + (f.size + L[j].size) * 0.45 + 1; });
  }

  // ---------- güçlü sönme (v0.99.9, Törehan 30/11: "sönme daha efektif hissettirilsin") ----------
  // Suya düşünce: büyük sıçrama, yüzeyde yayılan halka, kısa ekran parlaması, derin "tıss" ve güçlü titreşim. Kural aynı.
  var sonmeDalga = null, flas = null;
  function sonmeGuclu(x, wy) {
    if (wy == null) wy = sim.p.y;
    tone(95, 0.28, 'sine', 0.09, 55); setTimeout(function () { tone(2400, 0.4, 'sine', 0.014, 700); }, 40);
    buzz([30, 30, 90]); shake = Math.max(shake, 7);
    burst(x, wy - 4, 20, COL.suAcik, 280, 0.75, 520);
    burst(x, wy - 10, 8, 'rgba(230,240,240,0.8)', 70, 1.1, -60); // buhar yükselir
    if (reduceMotion) return;
    sonmeDalga = { x: x, y: wy, t0: lastT }; flas = { t0: lastT };
  }
  function drawSonmeDalga(t) {
    if (!sonmeDalga) return;
    var k = (t - sonmeDalga.t0) / 750; if (k > 1) { sonmeDalga = null; return; }
    ctx.save(); ctx.strokeStyle = 'rgba(190,240,245,' + (0.85 * (1 - k)).toFixed(3) + ')'; ctx.lineWidth = 3 * (1 - k) + 1;
    for (var i = 0; i < 2; i++) { var r = (20 + 140 * k) * (1 - i * 0.4); ctx.beginPath(); ctx.ellipse(sonmeDalga.x, sonmeDalga.y, r, r * 0.22, 0, 0, 6.29); ctx.stroke(); }
    ctx.restore();
  }
  function drawFlas(t) {
    if (!flas) return;
    var k = (t - flas.t0) / 220; if (k > 1) { flas = null; return; }
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = 'rgba(200,245,250,' + (0.32 * (1 - k)).toFixed(3) + ')'; ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height); ctx.restore();
  }

  // ---------- kıl payı anı (v0.99.7, İstişare 8 P2·8) ----------
  // Çıra suya ya da düşüş sınırına 40 birimden (~2 m) fazla yaklaşıp sonra bir yere tutunursa: "KIL PAYI!", kısa ağır çekim,
  // havada takla, titreşim. Yalnız his: fizik, hız, puan ve ödül değişmez (istismar edilecek bir şey yok). Hareket azaltmada yalnız yazı.
  var KP_ESIK = 40, kpMin = Infinity, kpT = -1e9, takla = null;
  function kpTehlike() {
    var d = Infinity, ly = dususY();
    if (sim.water != null) d = sim.water - sim.p.y;
    if (ly != null) d = Math.min(d, ly - sim.p.y);
    return d;
  }
  function kilPayi() {
    var p = sim.p; kpT = lastT;
    floatText(p.x, p.y - 30, 'KIL PAYI!', '#9fe8ff', 19);
    buzz([12, 40, 12]);
    tone(392, 0.09, 'triangle', 0.045, 784); setTimeout(function () { tone(988, 0.12, 'sine', 0.035); }, 90);
    if (reduceMotion) return;
    yavas = Math.max(yavas, YAVAS_SURE * 0.7);
    takla = { t0: lastT, yon: sim.p.x - sim.p.px >= 0 ? 1 : -1 };
    burst(p.x, p.y + 12, 10, '#9fe8ff', 160, 0.5, 300);
  }
  function handleEvents() {
    var ev = sim.events; sim.events = [];
    if (sim.status === 'play' && !(sim.rope && sim.rope.kind === 'anchor')) kpMin = Math.min(kpMin, kpTehlike());
    for (var i = 0; i < ev.length; i++) {
      var e = ev[i];
      if (e.type === 'fire') SFX.fire();
      else if (e.type === 'guc') {
        var GG = GUC[e.tur];
        tone(660, 0.1, 'triangle', 0.06); setTimeout(function () { tone(990, 0.18, 'triangle', 0.06); }, 70);
        burst(e.x, e.y, 18, 'rgb(' + GG.renk + ')', 200, 0.5, -30); buzz([10, 30, 10]);
        floatText(e.x, e.y - 28, dl(GG.ad).toLocaleUpperCase(dlYer()) + '!', 'rgb(' + GG.renk + ')', 17);
        dalga(e.x, e.y, 'rgb(' + GG.renk + ')', 10, 48, 0.45, 4);
      }
      else if (e.type === 'gucBitti') tone(440, 0.15, 'sine', 0.04, 330);
      else if (e.type === 'fener') {
        // fener yanması: duvar boyunca yayılan ışık dalgası ve üç notalı kısa tını
        [659, 988, 1319].forEach(function (f, i) { setTimeout(function () { tone(f, 0.4 - i * 0.06, 'sine', 0.05); }, i * 70); });
        anlar.dalga.push({ x: e.x, y: e.y - 32, t0: lastT });
        burst(e.x, e.y - 26, 20, '#ffd36a', 160, 0.7, -50); floatText(e.x, e.y - 46, 'fener yandı', '#ffd36a', 15, 'mini', 4); buzz([15, 30, 15]);
      }
      else if (e.type === 'fenerDon') {
        // fenerden dönüş: kor küçük bir kıvılcımdan yeniden alevlenir
        anlar.sonme = null; anlar.yanma = { t0: lastT };
        setTimeout(function () { tone(330, 0.4, 'triangle', 0.05, 660); }, 120);
        floatText(e.x, e.y - 40, 'fenerden devam', '#ffd36a', 14, 'mini', 4);
      }
      else if (e.type === 'kalkan') { perde = Math.max(perde, 0.55); tone(523, 0.15, 'triangle', 0.06, 1047); burst(e.x, e.y, 22, 'rgb(127,214,255)', 220, 0.6, -40); floatText(e.x, e.y - 34, 'kalkan kurtardı!', 'rgb(127,214,255)', 15); buzz([20, 40, 20]); }
      else if (e.type === 'cekildi') burst(e.x, e.y, 4, COL.atesbocegi, 80, 0.25, 0);
      else if (e.type === 'zincirAdim') { tone(e.bozuk ? 440 : 523 + e.n * 110, 0.09, 'sine', 0.05); burst(e.x, e.y, 6, e.bozuk ? '#8fa09c' : '#ffd36a', 120, 0.35, -20); floatText(e.x + 14, e.y - 16, e.n + '/' + CFG.ZINCIR_N, e.bozuk ? '#8fa09c' : '#ffd36a', 12, 'mini'); if (!e.bozuk) dalga(e.x, e.y, 'rgba(255,211,106,0.9)', 8, 24 + e.n * 6, 0.35, 2.5); }
      else if (e.type === 'zincir') {
        tone(659, 0.12, 'triangle', 0.06); setTimeout(function () { tone(880, 0.12, 'triangle', 0.06); }, 80); setTimeout(function () { tone(1175, 0.2, 'triangle', 0.06); }, 160);
        burst(e.x, e.y, 22, '#ffd36a', 220, 0.6, -40); buzz([10, 30, 10, 30, 10]);
        floatText(e.x, e.y - 30, dl('ZİNCİR! +{n}', { n: CFG.ZINCIR_BONUS }), '#ffd36a', 18);
        for (var zi = 0; zi < CFG.ZINCIR_BONUS; zi++) ucur(e.x + (zi - 1) * 14, e.y, mode === 'level' ? '#cipler .r-ates' : '#puan', 'ates', zi * 0.12);
      }
      else if (e.type === 'tamKova') {
        tone(784, 0.15, 'triangle', 0.06); setTimeout(function () { tone(1047, 0.25, 'triangle', 0.06); }, 90);
        burst(e.x, e.y, 18, '#ffd36a', 200, 0.6, -30);
        floatText(e.x, e.y + 40, 'TAM KOVA!', '#ffd36a', 18);
      }
      else if (e.type === 'erken') { if (sim.combo >= 2) { floatText(e.x, e.y - 24, 'erken!', '#8fa09c', 13, 'mini', 0); burst(e.x, e.y, 5, 'rgba(143,160,156,0.8)', 60, 0.35, 40); } }
      else if (GEC && e.type === 'release' && !e.chain && !e.box && sim.combo >= 3 && !ev.some(function (o) { return o.type === 'erken'; })) gecYaz();
      else if (e.type === 'kilit') tone(180, 0.05, 'square', 0.025);
      else if (e.type === 'missShot') { if (mode === 'level') sk.bos = sim.t; ogYanlis('bos'); tone(300, 0.08, 'triangle', 0.04, 200); floatText(sim.p.x + (aim.x < 0 ? -30 : 30), sim.p.y - 26, 'bu tarafta yok', '#8fa09c', 12, 'mini', 0); burst(sim.p.x + (aim.x < 0 ? -44 : 44), sim.p.y - 52, 7, 'rgba(143,160,156,0.85)', 80, 0.45, 90); }
      else if (e.type === 'boost') { SFX.combo(8); if (!firlatHisBas(e.x, e.y, 0.8, '111,211,255')) buzz(15); burst(e.x, e.y + 8, 12, '#6fd3ff', 180, 0.45, 200); floatText(e.x, e.y - 30, 'HIZ!', '#6fd3ff', 18); hizIz = reduceMotion ? 0 : 0.6; hizIzRenk = '111,211,255'; dalga(e.x, e.y, 'rgba(111,211,255,0.9)', 12, 44, 0.35, 3); }
      else if (e.type === 'h2') h2His(e);
      else if (e.type === 'rescue') { SFX.fire(); buzz(25); floatText(sim.p.x, sim.p.y - 26, 'kurtarma kancası', COL.gok, 14); }
      else if (e.type === 'attach') {
        if (mode === 'level' && e.what !== 'box' && sim.def.dusus && sim.dusTop != null && e.y + CFG.MIN_LEN > sim.dusTop + SK_ASAGI_PAY) sk.asagi = sim.t; // v0.99.66: aşağıdakine tutundu
        if (e.what !== 'box' && kpMin < KP_ESIK && lastT - kpT > 3000 && sim.status === 'play') kilPayi(); // v0.99.7
        kpMin = Infinity;
        if (e.what !== 'box') ogTutun(e); // v0.99.67: adım adım el
        SFX.attach(); if (!HIS) shake = Math.max(shake, 3); buzz(e.what === 'box' ? TIT.kutu : TIT.tutun);
        burst(e.x, e.y, 8, e.what === 'wood' || e.what === 'box' ? COL.ahsap : COL.bakir, 140, 0.4);
        // tutunma vurgusu: halka parlar ve titrer, Çıra ipe doğru esner
        var rp0 = sim.rope && sim.rope.kind === 'anchor' ? sim.rope : null;
        vurgu = { x: e.x, y: e.y, t0: lastT, rp: rp0, ahsap: e.what === 'wood' || e.what === 'box' };
        if (!reduceMotion) ezil = { t0: lastT, ang: Math.atan2(e.y - sim.p.y, e.x - sim.p.x) };
      } else if (e.type === 'combo') {
        SFX.combo(e.combo);
        var cOnce = e.combo - (e.ek || 1); // v0.99.72 deneme: ek akışla bir tutunmada birden çok basamak atlanabilir (ek yoksa combo − 1)
        if (I10 && mode === 'level' && def && def.flow && e.combo >= def.flow && cOnce < def.flow && !sim._akisHedef) {
          // v0.99.19: akış hedefine varış (Akış madalyası bu koşuda kazanıldı): büyük yazı, rozet parlar, üç nota
          sim._akisHedef = true; akisParla = true;
          if (YAZI) anlar.unvan = { t0: lastT, m: (bestKayit()[levelNo] || {}).flow ? 'AKIŞ HEDEFİ!' : 'AKIŞ MADALYASI!', renk: '#ffe066' };
          else { ucur(e.x, e.y, '#cipler .r-akis', 'madalya', 0.05); dalga(sim.p.x, sim.p.y, 'rgba(255,224,102,0.95)', CFG.R + 4, CFG.R + 52, 0.5, 4); }
          [0, 1, 2].forEach(function (i) { setTimeout(function () { tone(akisNota(e.combo + 2 + i * 3) * 2, 0.18, 'triangle', 0.05); }, 80 + i * 90); });
          buzz([12, 30, 12, 30, 20]);
        } else if (Math.floor(e.combo / 10) > Math.floor(cOnce / 10) && e.combo - e.combo % 10 <= 30) {
          if (!reduceMotion) { yavas = YAVAS_SURE; nefes = NEFES_SURE; } // uzun akış: kısa ağır çekim
          if (YAZI) anlar.unvan = { t0: lastT, m: UNVAN[Math.floor(e.combo / 10) - 1] }; // kısa unvan yazısı (v0.99.23: yalnız ?yazi=1)
          else dalga(sim.p.x, sim.p.y, 'rgba(255,170,80,0.9)', CFG.R + 4, CFG.R + 40 + e.combo, 0.5, 4);
          [0, 1, 2].forEach(function (i) { setTimeout(function () { tone(akisNota(e.combo + i * 2) * 2, 0.16, 'triangle', 0.045); }, 90 + i * 75); });
          buzz([10, 30, 10, 30, 25]);
        }
        var pts = Math.min(e.combo, CFG.COMBO_CAP) * CFG.COMBO_PTS;
        if (e.ek) { dalga(e.x, e.y, 'rgba(255,211,106,0.95)', CFG.RING_R + 2, CFG.RING_R + 22, 0.35, 3); tone(akisNota(e.combo) * 2, 0.12, 'sine', 0.03); } // v0.99.72 deneme: fırlatmayla gelen ek akış
        floatText(e.x, e.y - 16, dl('AKIŞ x{n}', { n: e.combo }) + (e.ek ? ' (+' + e.ek + ')' : '') + (mode === 'endless' ? '  +' + pts : ''), e.combo >= 8 ? COL.atesbocegi : COL.gok, 13 + Math.min(e.combo, 10), 'mini', 3);
        if (HIS) akisCember = { t: lastT, c: e.combo >= 8 ? COL.atesbocegi : COL.gok }; // tutunma çemberi akışın rengini alır, ikinci çember yok
        else if (!YAZI) dalga(e.x, e.y, e.combo >= 8 ? COL.atesbocegi : COL.gok, CFG.RING_R, CFG.RING_R + 10 + Math.min(e.combo, 12) * 1.5, 0.3, 2);
      } else if (e.type === 'comboBreak') { if (e.combo >= 3) SFX.kopus(e.combo); floatText(sim.p.x, sim.p.y - 26, dl('akış bitti ({w})', { w: dl(e.why) }), '#8fa09c', 12, 'mini', 4); if (e.combo >= 2) rozetKopus(); }
      else if (e.type === 'basDus') { burst(e.x, e.y, 7, '#c9a27a', 90, 0.45, 260); } // başlangıç çengeli düştü (v0.83)
      else if (e.type === 'slip') { SFX.slip(); buzz(30); floatText(sim.p.x, sim.p.y - 24, 'el kaydı!', COL.kahraman, 15, 'mini', 4); burst(sim.p.x, sim.p.y - CFG.R, 8, '#ffd36a', 140, 0.35, 260); }
      else if (e.type === 'tam') {
        // Tam zamanında bırakma: altın ışıltı, iki notalı tını; sonsuzda puanı da yazar. Her 3. art arda TAM'da ek itiş.
        var seri3 = e.seri && e.seri % 3 === 0;
        SFX.tam(seri3); if (!firlatHisBas(e.x, e.y, seri3 ? 1.3 : 1)) buzz(TIT.tam); // v0.99.72 deneme: fırlatma hissi (kendi titreşimiyle)
        durak = seri3 ? 0.085 : 0.065; // kısa donma: bırakış anı "oturur"
        if (!reduceMotion && !H2) nefes = NEFES_SURE; // hız 2: yakınlaşma yok
        burst(e.x, e.y, seri3 ? 18 : 10, '#ffd36a', 190, 0.35, -30);
        floatText(e.x + 18, e.y - 14, (seri3 ? dl('TAM x{n}!', { n: e.seri }) : 'TAM!') + (mode === 'endless' ? ' +' + CFG.TAM_PTS : ''), '#ffd36a', seri3 ? 17 : 14, 'mini', 2);
        dalga(e.x, e.y, 'rgba(255,211,106,0.95)', 8, seri3 ? 46 : 32, 0.32, seri3 ? 4 : 3); if (seri3 && !H2) dalga(e.x, e.y, 'rgba(255,240,190,0.8)', 6, 26, 0.4, 2);
      }
      else if (e.type === 'itis') {
        // bırakış itişi (TAM ya da alev): aşağı saçılan kıvılcımlar ve kısa bir hışırtı
        if (!(e.tam && FH())) tone(260 + e.guc * 0.4, 0.16, 'triangle', 0.04, 520 + e.guc * 0.8); // v0.99.72 deneme: TAM'da yerine "vın"
        burst(e.x, e.y + CFG.R, 6 + Math.round(e.guc / 50), e.alev ? alevRenk(e.alev) : '#ffd36a', 160, 0.4, 220);
        if (e.guc >= 300) buzz(10);
      }
      else if (e.type === 'alev') {
        if (e.seviye > 0 && !e.onceki) alevBasCombo = sim.combo; // v0.99.24: büyüme bu akıştan sayılır
        if (e.seviye > e.onceki) {
          tone([392, 523, 659][e.seviye - 1], 0.3, 'sawtooth', 0.035, [523, 659, 880][e.seviye - 1]);
          burst(sim.p.x, sim.p.y, 14 + 4 * e.seviye, alevRenk(e.seviye), 200, 0.5, -60);
          floatText(sim.p.x, sim.p.y - 34, ALEV_AD[e.seviye - 1], alevRenk(e.seviye), 16 + 2 * e.seviye);
          // v0.99.23 tutuşma: alev halkası dışarıdan Çıra'ya oturur, sonra kıvılcımlar ve "fwoosh"
          dalga(sim.p.x, sim.p.y, alevRenk(e.seviye), CFG.R + 34 + 6 * e.seviye, CFG.R + 2, 0.3, 4 + e.seviye);
          setTimeout(function () { if (sim) { dalga(sim.p.x, sim.p.y, alevRenk(e.seviye), CFG.R + 2, CFG.R + 26 + 8 * e.seviye, 0.4, 3); burst(sim.p.x, sim.p.y - CFG.R, 8 + 3 * e.seviye, '#fff0b0', 170, 0.45, -220); } }, 300);
          tone(150, 0.4, 'sawtooth', 0.025, 480); tone(75, 0.35, 'sine', 0.06, 110);
          buzz(TIT.alev(e.seviye));
          // ilk alevlenmede bir kez, oyunu durdurmayan kısa açıklama
          if (!save.seen.alev && mode !== 'kapisma' && !yuzDeneme && window.KuyuScreens && window.KuyuScreens.hikaye) { // v0.99.44: Kapışma'da Hikâye öğretim notu yok (sonra Hikâye'de çıkar)
            save.seen.alev = 1; persist();
            kartErtele('Alevlendin!', 'Akış sürerken TAM bırakışlar Çıra\'yı alevlendirir (2, 4 ve 7 TAM). Alevliyken her akış bırakışı seni daha yükseğe fırlatır; akış bitince alev söner.', 6000);
          }
        } else if (e.seviye === 0) tone(330, 0.25, 'sine', 0.04, 165); // alev söndü
      }
      else if (e.type === 'akinti') {
        // akıntıya girdin (akışla): yükselen rüzgâr sesi
        tone(240, 0.45, 'sine', 0.045, 640); tone(480, 0.3, 'triangle', 0.015, 960); buzz(10);
        burst(e.x, e.y + 10, 8, 'rgb(' + COL_AKINTI + ')', 120, 0.5, -200);
        floatText(e.x, e.y - 26, 'AKINTI!', 'rgb(' + COL_AKINTI + ')', 15);
      }
      else if (e.type === 'halkaUsta') {
        // halka ustalığı: küçük renkli "+ustalık" yazısı ve kıvılcım; ilk seferde oyunu durdurmayan kısa açıklama
        if (sim.def.halkaUstalik === false) continue;
        var hRenk = 'rgb(' + (e.tur === 'akinti' ? COL_AKINTI : CEKIM_RENK[e.tur] || '255,224,102') + ')';
        floatText(e.x, e.y + 24, '+ustalık', hRenk, 12, 'mini');
        burst(e.x, e.y, 6, hRenk, 110, 0.35, -20);
        dalga(e.x, e.y, hRenk, 8, 30, 0.35, 2.5); if (mode === 'endless') rozetZipla('#cipler .r-hiz');
        if (!save.seen.halkaUsta && mode !== 'kapisma' && !yuzDeneme && window.KuyuScreens && window.KuyuScreens.hikaye) {
          save.seen.halkaUsta = 1; persist();
          kartErtele('Halka ustalığı!', 'Özel halkayı işine yarayacak biçimde kullandın. Hız halkasından bırakmak, çark, yay, kordan akışla ayrılmak ve akıntı TAM bırakış gibi ödül çarpanını artırır.', 6000);
        }
      }
      else if (e.type === 'makaraPencere') { tone(1320, 0.05, 'square', 0.025); buzz(6); }
      else if (e.type === 'makaraItis') {
        // makaradan doğru anda bırakış: makara gıcırtısı yerine yükselen ıslık, altın kıvılcım ve iki dalga
        tone(420, 0.2, 'triangle', 0.05, 1260); tone(840, 0.14, 'sine', 0.02, 1680); if (!firlatHisBas(e.x, e.y, 0.8)) buzz(16);
        burst(e.x, e.y + 8, 14, '#ffd36a', 190, 0.45, 260);
        dalga(e.x, e.y, 'rgba(255,211,106,0.95)', 8, 40, 0.3, 3.5); dalga(e.x, e.y, 'rgba(255,240,190,0.7)', 6, 24, 0.4, 2);
      }
      else if (e.type === 'carkItis') {
        // çark fırlattı: yükselen ıslık, turkuaz kıvılcım
        tone(300, 0.22, 'triangle', 0.05, 900); if (!firlatHisBas(e.x, e.y, 0.8, COL_CARK)) buzz(14);
        burst(e.x, e.y + 6, 10, 'rgb(' + COL_CARK + ')', 170, 0.45, 200);
        floatText(e.x, e.y - 26, 'ÇARK!', 'rgb(' + COL_CARK + ')', 15 + Math.round(e.guc / 100));
      }
      else if (e.type === 'kor') { tone(240, 0.16, 'sawtooth', 0.025, 360); }
      else if (e.type === 'korSondu') {
        if (mode === 'level') sk.kor = sim.t; // v0.99.86: kapalı deneme sönme nedeni (kor söndü)
        // kor söndü: tıslayan ses, duman, kısa titreşim; ip bırakıldı
        tone(700, 0.35, 'sine', 0.03, 160); buzz(20);
        burst(e.x, e.y, 8, 'rgba(150,140,130,0.8)', 70, 0.6, -60);
        floatText(e.x, e.y - 22, 'kor söndü', '#c9a48a', 13, 'mini');
        burst(e.x, e.y - 6, 6, 'rgba(150,140,135,0.7)', 50, 0.8, -70);
      }
      else if (e.type === 'clink') { SFX.clink(); burst(e.x, e.y, 7, '#e9f3f0', 220, 0.25, 0); }
      else if (e.type === 'sarkitCarpti') {
        // v0.99.21: sarkıt asılı olduğun halkaya düştü: ip koptu (yanmak yok), akış bitti
        tone(140, 0.25, 'square', 0.05, 60); tone(90, 0.3, 'sine', 0.08); shake = Math.max(shake, 6); buzz([30, 20, 40]);
        burst(e.x, e.y, 18, '#9aa3ad', 180, 0.6, 300); floatText(e.x, e.y - 30, 'SARKIT!', '#ffb08a', 17);
      }
      else if (e.type === 'sarkitKil') { tone(988, 0.12, 'triangle', 0.05, 1480); floatText(e.x, e.y - 30, 'KIL PAYI!', '#9fe8ff', 18); kilPayiHis(sim.p.x, sim.p.y); }
      else if (e.type === 'sarkitDustu') { if (Math.abs(e.y - sim.p.y) < 500) { burst(e.x, e.y + 50, 6, 'rgba(185,190,198,0.8)', 90, 0.5, 200); tone(110, 0.15, 'sine', 0.025); } }
      else if (e.type === 'firefly' && e.kralice) {
        // v0.99.19: kraliçe ateşböceği: büyük ışık halkası, üç notalı arpej, ödül yazısı
        SFX.firefly(); [0, 1, 2].forEach(function (i) { setTimeout(function () { tone([1047, 1319, 1568][i], 0.2, 'sine', 0.05); }, 70 + i * 85); });
        buzz([10, 30, 10, 30, 30]); burst(e.x, e.y, 26, 'rgb(225,205,255)', 220, 0.8, -40); burst(e.x, e.y, 12, '#ffffff', 140, 0.6, -60);
        floatText(e.x, e.y - 28, dl('KRALİÇE! +{n}', { n: EKO.KRALICE_ATES }), '#e6d4ff', 18); notAl(e);
        dalga(e.x, e.y, 'rgba(225,205,255,0.95)', 12, 60, 0.5, 4); ucur(e.x, e.y, '#cipler .r-ates', 'tac', 0.15);
      }
      else if (e.type === 'firefly') { if (altinVar(e)) { altinRun.push(altinKimlik(e)); tone(1568, 0.09, 'triangle', 0.04, 2093); burst(e.x, e.y, 8, '#ffd24a', 120, 0.5, -30); } SFX.firefly(); buzz([8, 40, 8]); burst(e.x, e.y, 16, COL.atesbocegi, 160, 0.6, -40); if (mode === 'endless') floatText(e.x, e.y - 10, '+25', COL.atesbocegi, 14, 'mini'); notAl(e); }
      else if (e.type === 'gecit') {
        tone(330, 0.25, 'sine', 0.08, 990); buzz([10, 30, 10]);
        burst(e.x, e.y, 14, 'rgb(' + GECIT_COL + ')', 160, 0.45, 0); burst(e.x2, e.y2, 18, 'rgb(' + GECIT_COL + ')', 200, 0.55, -40);
        floatText(e.x2, e.y2 - 24, dl('GEÇİT +{n} m', { n: Math.round((e.y - e.y2) / 20) }), 'rgb(' + GECIT_COL + ')', 16, 'mini', 3);
        dalga(e.x2, e.y2, 'rgb(' + GECIT_COL + ')', 46, 10, 0.35, 4); dalga(e.x, e.y, 'rgb(' + GECIT_COL + ')', 10, 40, 0.3, 3);
        trail = [];
      }
      else if (e.type === 'tutus') { // Görev 109: panele değdi, kor tutuştu: kısa sıcak ses, üç dört kıvılcım; sarsıntı ve yazı yok
        tone(190, 0.22, 'triangle', 0.045, 330); buzz(8); burst(e.x, e.y, 5, '#ffb066', 80, 0.35, -60);
      }
      else if (e.type === 'kopan') { tone(180, 0.14, 'triangle', 0.05, 110); buzz(10); burst(e.x, e.y, 6, COL.ahsap, 90, 0.4, 420); }
      else if (e.type === 'gecit') { // zor geçit geçildi: kısa ve sakin ışık, iki nota; yazı yok
        [523, 784].forEach(function (f, i) { setTimeout(function () { tone(f, 0.32, 'sine', 0.045); }, i * 90); }); buzz(12);
        dalga(e.x, e.y, 'rgba(255,211,106,0.8)', 12, 60, 0.6, 2.5);
      }
      else if (e.type === 'yay') {
        tone(220, 0.22, 'triangle', 0.08, 880); buzz(18); shake = Math.max(shake, 3);
        burst(e.x, e.y, 12, 'rgb(' + YAY_COL + ')', 200, 0.45, 300); floatText(e.x, e.y - 22, 'YAY!', 'rgb(' + YAY_COL + ')', 17); dalga(e.x, e.y, 'rgb(' + YAY_COL + ')', 10, 38, 0.3, 3);
      }
      else if (e.type === 'kapi') {
        SFX.combo(e.combo + 3); buzz(10); burst(e.x, e.y, 14, COL.atesbocegi, 170, 0.5, -60);
        var kp = Math.min(e.combo, CFG.COMBO_CAP) * CFG.COMBO_PTS;
        floatText(e.x, e.y - 18, dl('RÜZGÂR · AKIŞ x{n}', { n: e.combo }) + (mode === 'endless' ? '  +' + kp : ''), COL.atesbocegi, 14, 'mini', 3);
        dalga(e.x, e.y, COL.atesbocegi, 14, 46, 0.35, 3);
      }
      else if (e.type === 'gateOpen') { SFX.gate(); buzz(35); shake = Math.max(shake, 5); }
      else if (e.type === 'waterStart') { if (!sim.def.suTakip) { floatText(sim.p.x, sim.p.y + 40, 'su yükseliyor', COL.suAcik, 14, 'mini', 4); tone(70, 0.7, 'sine', 0.05, 55); shake = Math.max(shake, 2); } }
      else if (e.type === 'devam') { perde = Math.max(perde, 0.7); tone(523, 0.12, 'triangle', 0.06, 784); burst(e.x, e.y, 18, '#ffd36a', 180, 0.5, -40); floatText(e.x, e.y - 34, 'devam!', '#ffd36a', 16); }
      else if (e.type === 'dead') {
        sk.why = e.why; // v0.99.66: sönme kartı nedeni (düşüş sınırı)
        dnmSonme(e.why); // v0.99.86: kapalı deneme, sönme nedeni
        var suya = e.why === 'su' || (e.why === 'düşüş' && dusSuY != null); // v0.99.9: düşüş sınırı da su
        // düşüş: kor yumuşakça söner (suda buhar), ceza gibi değil
        if (suya) { tone(420, 0.5, 'triangle', 0.045, 110); tone(1800, 0.35, 'sine', 0.012, 600); } else SFX.dead();
        shake = suya ? 4 : 6; buzz(suya ? TIT.su : TIT.dusus); hisSifirla(); kartlariGoster(900);
        anlar.sonme = { x: sim.p.x, y: sim.p.y, t0: lastT, su: suya, buhar: 0 };
        burst(sim.p.x, sim.p.y, suya ? 10 : 16, suya ? COL.suAcik : (look().govde || COL.kahraman), suya ? 150 : 220, 0.6);
        if (e.why === 'düşüş' && !suya) floatText(sim.p.x, sim.p.y - 34, 'çok düştün', '#b9a8ff', 15);
        if (suya) sonmeGuclu(sim.p.x, e.why === 'su' ? sim.water : dusSuY); // v0.99.9: daha etkili sönme
        deadT = 0;
      } else if (e.type === 'won') { SFX.won(); if (I10 && mode === 'level') bitisSesi(def.bolge || 0, sim.p.x, sim.p.y); buzz([20, 60, 30]); winT = 0; burst(sim.p.x, sim.p.y, 20, COL.gok, 200, 0.8, -60); if (e.bitis) { burst(sim.p.x, sim.p.y, 26, '#ffe066', 260, 1, -40); floatText(sim.p.x, sim.p.y - 40, 'Tepedesin!', '#ffe066', 24, true); } else kovaBasla(); }
    }
  }

  // ---------- çizim ----------
  // Görev 100-E: duvarda sönük oyuklar; içinden görünen derin duvar öndekinden yavaş kayar (ikinci derinlik katmanı; ?derinlik=0 kapalı).
  // Oyuk duvardan koyudur: halka, ateşböceği ve işaretin karşıtlığı düşmez. Kule'nin penceresi, Sarnıç'ın kemeri kendi derinliğini verir.
  var DERIN = !/[?&]derinlik=0(&|$)/.test(location.search), DERIN_KAT = 0.7;
  function drawOyuk(bi, ti, top, kay) {
    var B = BOLGELER[bi]; if (ti % 2 || B.id === 'kule' || B.id === 'sarnic') return;
    var h = ((ti * 2654435761) >>> 0) % 1000 / 1000, w = 58 + h * 22, b = 96 + h * 34, x = (ti / 2) % 2 ? CFG.W - 62 - w : 62, y = top + 60 + h * 70, r = w / 2, img = bricks[bi] || brick;
    var Y = sim.def.yazilar || [], vh = viewH / K, pf = reduceMotion ? 1 : PARALAKS;
    for (var i = 0; i < Y.length; i++) { var yp = Y[i].y - (Y[i].y - vh * 0.5) * (1 - pf); if (yp > y - 36 && yp < y + b + 36) return; } // duvar yazısının yanına oyuk konmaz
    function yol() { ctx.beginPath(); ctx.moveTo(x, y + b); ctx.lineTo(x, y + r); ctx.arc(x + r, y + r, r, Math.PI, 0); ctx.lineTo(x + w, y + b); ctx.closePath(); }
    ctx.save(); yol(); ctx.clip();
    for (var d = Math.floor((y - kay) / 240) * 240; d + kay < y + b; d += 240) ctx.drawImage(img, 0, d + kay, CFG.W, 240);
    ctx.fillStyle = 'rgba(4,7,8,0.5)'; ctx.fillRect(x, y, w, b);
    var g = ctx.createLinearGradient(0, y, 0, y + b * 0.6); g.addColorStop(0, 'rgba(2,4,5,0.55)'); g.addColorStop(1, 'rgba(2,4,5,0)');
    ctx.fillStyle = g; ctx.fillRect(x, y, w, b);
    ctx.restore();
    ctx.save(); yol(); ctx.globalAlpha = 0.5; ctx.lineWidth = 3; ctx.strokeStyle = B.kenar; ctx.stroke();
    ctx.fillStyle = B.kenar; ctx.fillRect(x - 5, y + b - 1, w + 10, 4); ctx.restore();
  }
  function drawBackground(t) {
    // arka duvar (tuğla + dekor) halkalardan biraz yavaş kayar: derinlik. Bölge dokusu paralaks uzayında sabit (kayarken dokular değişmez)
    var tileH = 240, vh = viewH / K, pf = reduceMotion ? 1 : PARALAKS, pc = cam * pf, start = Math.floor(pc / tileH) * tileH;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (var y = start; y < pc + vh + tileH; y += tileH) ctx.drawImage(bricks[bolgeY((y + tileH / 2) / pf)] || brick, 0, Math.round((y - pc) * K * DPR));
    ctx.restore();
    ctx.save(); ctx.translate(0, cam - pc);
    if (DERIN) for (var y3 = start - tileH; y3 < pc + vh + tileH; y3 += tileH) drawOyuk(bolgeY((y3 + tileH / 2) / pf), Math.round(y3 / tileH), y3, pc - cam * (reduceMotion ? 1 : DERIN_KAT));
    for (var y2 = start; y2 < pc + vh + tileH; y2 += tileH) { var bi = bolgeY((y2 + tileH / 2) / pf); if (bi) drawDecor(bi, Math.round(y2 / tileH), y2, t); }
    if (sim.def.yazilar && ogMod() !== 1) drawYazilar(vh, pf, pc); // v0.99.67: rehber açıkken 1. bölümün duvar yazıları yok
    ctx.restore();
    drawKenarGolge(vh);
    // bölgenin ortam ışığı (taş kuyuda yok)
    var ob = BOLGELER[bolgeY(cam + vh / 2)];
    if (ob.id !== 'tas') { ctx.fillStyle = 'rgba(' + ob.isik + ',' + (ob.id === 'sarnic' ? 0.09 : 0.07) + ')'; ctx.fillRect(0, cam, CFG.W, vh); }
    if (mode === 'endless' || mode === 'kapisma') {
      // derinlik hissi: yükseldikçe kuyu biraz aydınlanır
      var m = E.meters(sim), a = Math.max(0.18, 0.55 - m / 3000);
      ctx.fillStyle = 'rgba(6,10,11,' + a + ')'; ctx.fillRect(0, cam, CFG.W, vh);
      var lg2 = ctx.createLinearGradient(0, cam, 0, cam + vh);
      lg2.addColorStop(0, 'rgba(191,230,238,0.10)'); lg2.addColorStop(1, 'rgba(191,230,238,0)');
      ctx.fillStyle = lg2; ctx.fillRect(0, cam, CFG.W, vh);
      return;
    }
    var g = ctx.createLinearGradient(0, cam, 0, cam + vh);
    var top = Math.max(0, Math.min(1, cam / sim.H)), bottom = Math.max(0, Math.min(1, (cam + vh) / sim.H)), kr = levelBolge === SARNIC ? 0.6 : 1;
    g.addColorStop(0, 'rgba(6,10,11,' + (0.15 + top * 0.55) * kr + ')');
    g.addColorStop(1, 'rgba(6,10,11,' + (0.15 + bottom * 0.55) * kr + ')');
    ctx.fillStyle = g; ctx.fillRect(0, cam, CFG.W, vh);
    var lg = ctx.createRadialGradient(180, -120, 20, 180, -120, 900);
    lg.addColorStop(0, 'rgba(191,230,238,0.30)'); lg.addColorStop(0.5, 'rgba(191,230,238,0.06)'); lg.addColorStop(1, 'rgba(191,230,238,0)');
    ctx.fillStyle = lg; ctx.fillRect(0, cam, CFG.W, vh);
    if (cam < 40) {
      var sg = ctx.createLinearGradient(0, -400, 0, 0);
      sg.addColorStop(0, '#7fc6dc'); sg.addColorStop(1, '#e3f4f2');
      ctx.fillStyle = sg; ctx.fillRect(CFG.WALL, -400, CFG.W - 2 * CFG.WALL, 400);
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      var cx = 90 + Math.sin(t / 4000) * 30;
      ctx.beginPath(); ctx.ellipse(cx, -110, 40, 12, 0, 0, Math.PI * 2); ctx.ellipse(cx + 30, -118, 28, 12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = COL.tasAcik;
      ctx.fillRect(0, -16, CFG.WALL + 6, 22); ctx.fillRect(CFG.W - CFG.WALL - 6, -16, CFG.WALL + 6, 22);
      var hg = ctx.createLinearGradient(0, 0, 0, 420);
      hg.addColorStop(0, 'rgba(227,244,242,0.22)'); hg.addColorStop(1, 'rgba(227,244,242,0)');
      ctx.fillStyle = hg;
      ctx.beginPath(); ctx.moveTo(60, 0); ctx.lineTo(300, 0); ctx.lineTo(250, 420); ctx.lineTo(110, 420); ctx.closePath(); ctx.fill();
    }
  }

  // Duvar paneli (Görev 109, ?pilot2=1): yüzünde sakin, kor rengi bir ışık çizgisi. Hareket etmez; Çıra değip tutuşunca 0,4 sn parlar.
  function drawPanelKor(vh) {
    sim.rects.forEach(function (r) {
      if (!P2.panelMi(sim, r) || r.y > cam + vh + 10 || r.y + r.h < cam - 10) return;
      var sol = r.x < CFG.W / 2, x = (sol ? r.x + r.w : r.x) + (sol ? 1.5 : -1.5), v = sim.tutus && sim.tutus.son === r ? Math.max(0, 1 - (sim.t - sim.tutus.sonT) / 0.4) : 0;
      ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = '#ffb066'; ctx.globalAlpha = 0.5 + 0.5 * v; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x, r.y + 5); ctx.lineTo(x, r.y + r.h - 5); ctx.stroke(); ctx.restore();
    });
  }
  // Kopan halka (109-B): ince çatlaklar; tutununca kalan süreyi gösteren ince yay
  function drawKopan(vh) {
    var g = sim.def.gecit, kk = g && g.kk && !(sim.gec && sim.gec.gecti); if (!g || g.tur !== 'kopan' && !kk) return; // kk: kalkış halkası da atlayınca kopar, aynı çatlak
    ctx.save(); ctx.lineCap = 'round';
    sim.rings.forEach(function (r) {
      var kal = kk && Math.abs(r.y - g.k[1]) < 2 && Math.abs(r.x - g.k[0]) < 2; if (!kal && (g.tur !== 'kopan' || r.y >= g.k[1] - 5 || r.y <= g.u[1] + 5) || r.y < cam - 30 || r.y > cam + vh + 30) return;
      ctx.strokeStyle = '#0d1512'; ctx.lineWidth = 2;
      [0.5, 2.4, 4.4].forEach(function (a) { ctx.beginPath(); ctx.moveTo(r.x + Math.cos(a) * 6, r.y + Math.sin(a) * 6); ctx.lineTo(r.x + Math.cos(a + 0.22) * 12, r.y + Math.sin(a + 0.22) * 12); ctx.stroke(); });
      var b = sim.gec && sim.gec.bas; if (!b || b.ring !== r) return;
      ctx.strokeStyle = COL.atesbocegi; ctx.globalAlpha = 0.8; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(r.x, r.y, 16, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0, 1 - (sim.t - b.t) / (g.sn || P2.AYAR.KOPAN))); ctx.stroke(); ctx.globalAlpha = 1;
    });
    ctx.restore();
  }
  function drawRect(r) {
    var vh = viewH / K;
    var RB = BOLGELER[bolgeY(r.wall ? cam + vh / 2 : r.y)];
    if (r.wall) { ctx.fillStyle = RB.duvar; ctx.fillRect(r.x, cam - 10, r.w, vh + 20); return; }
    if (r.y > cam + vh + 10 || r.y + r.h < cam - 10) return;
    var kor = !!P2 && P2.panelMi(sim, r); // pilot 2: kor paneli motor için taş, çizimde ahşap
    if (r.type === 's' && !kor) {
      ctx.fillStyle = RB.duvar; ctx.fillRect(r.x, r.y, r.w, r.h);
      ctx.fillStyle = RB.kenar; ctx.fillRect(r.x, r.y, r.w, Math.min(3, r.h));
      ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1;
      ctx.strokeRect(r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1);
    } else if (r.type === 'w' || kor) {
      ctx.fillStyle = COL.ahsap; ctx.fillRect(r.x, r.y, r.w, r.h);
      ctx.strokeStyle = COL.ahsapKoyu; ctx.lineWidth = 1;
      var vert = r.h > r.w;
      ctx.beginPath();
      if (vert) { for (var gy = r.y + 9; gy < r.y + r.h; gy += 11) { ctx.moveTo(r.x, gy); ctx.lineTo(r.x + r.w, gy + 1.5); } }
      else { for (var gx = r.x + 14; gx < r.x + r.w; gx += 18) { ctx.moveTo(gx, r.y); ctx.lineTo(gx + 1.5, r.y + r.h); } }
      ctx.stroke();
      ctx.lineWidth = 1.5; ctx.strokeRect(r.x + 0.75, r.y + 0.75, r.w - 1.5, r.h - 1.5);
    } else if (r.type === 'k') {
      ctx.fillStyle = '#2b2f2f'; ctx.fillRect(r.x, r.y, r.w, r.h);
      ctx.fillStyle = COL.diken;
      var d = r.dir, n, i, sz = 9;
      ctx.beginPath();
      if (d === 'u' || d === 'd') {
        n = Math.max(1, Math.round(r.w / sz)); var sw = r.w / n;
        for (i = 0; i < n; i++) {
          var x0 = r.x + i * sw;
          if (d === 'u') { ctx.moveTo(x0, r.y + 4); ctx.lineTo(x0 + sw / 2, r.y - 7); ctx.lineTo(x0 + sw, r.y + 4); }
          else { ctx.moveTo(x0, r.y + r.h - 4); ctx.lineTo(x0 + sw / 2, r.y + r.h + 7); ctx.lineTo(x0 + sw, r.y + r.h - 4); }
        }
      } else {
        n = Math.max(1, Math.round(r.h / sz)); var sh = r.h / n;
        for (i = 0; i < n; i++) {
          var y0 = r.y + i * sh;
          if (d === 'r') { ctx.moveTo(r.x + r.w - 4, y0); ctx.lineTo(r.x + r.w + 7, y0 + sh / 2); ctx.lineTo(r.x + r.w - 4, y0 + sh); }
          else { ctx.moveTo(r.x + 4, y0); ctx.lineTo(r.x - 7, y0 + sh / 2); ctx.lineTo(r.x + 4, y0 + sh); }
        }
      }
      ctx.fill();
    } else if (r.type === 'g') {
      if (sim.gatesOpen) {
        ctx.strokeStyle = 'rgba(208,138,69,0.35)'; ctx.setLineDash([4, 5]); ctx.lineWidth = 1.5;
        ctx.strokeRect(r.x + 1, r.y + 1, r.w - 2, r.h - 2); ctx.setLineDash([]);
        return;
      }
      ctx.fillStyle = '#3b2a1c'; ctx.fillRect(r.x, r.y, r.w, r.h);
      ctx.strokeStyle = COL.bakir; ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (var bx = r.x + 10; bx < r.x + r.w; bx += 14) { ctx.moveTo(bx, r.y); ctx.lineTo(bx, r.y + r.h); }
      ctx.moveTo(r.x, r.y + r.h / 2); ctx.lineTo(r.x + r.w, r.y + r.h / 2);
      ctx.stroke();
    }
  }

  // Fener halkası (Hikâye kontrol noktası): halkanın üstünde asılı fener; tutununca yanar. Yanmamışken halka hafifçe davet eder.
  function drawFener(r, t) {
    var x = r.x, y = r.y - 32, yan = r.yandi, fl = reduceMotion ? 1 : 0.88 + 0.08 * Math.sin(t / 110 + r.x) + 0.04 * Math.sin(t / 37);
    if (yan) parilti(x, y, 78 * fl, '255,190,110', 0.5);
    ctx.strokeStyle = 'rgba(120,96,70,0.9)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(x, r.y - 15); ctx.lineTo(x, y + 10); ctx.stroke();
    ctx.fillStyle = '#2b2118'; ctx.fillRect(x - 7, y - 9, 14, 18); ctx.fillRect(x - 9, y - 12, 18, 3); ctx.fillRect(x - 9, y + 8, 18, 3);
    ctx.fillStyle = yan ? 'rgba(255,214,150,' + (0.75 + 0.25 * fl).toFixed(3) + ')' : 'rgba(120,110,95,0.6)';
    ctx.fillRect(x - 4.5, y - 6, 9, 12);
    if (!yan) {
      ctx.strokeStyle = 'rgba(255,214,150,' + (0.3 + 0.25 * Math.sin(t / 300)).toFixed(3) + ')'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(r.x, r.y, CFG.RING_R + 6, 0, Math.PI * 2); ctx.stroke();
    }
  }
  // Duvar ipuçları (bekçinin tebeşiri): arka duvar katmanında; ekranın ortasına geldiğinde gerçek yerinde durur
  function drawYazilar(vh, pf, pc) {
    var L = sim.def.yazilar;
    ctx.font = '600 12px "Figtree", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (var i = 0; i < L.length; i++) {
      var yz = L[i], yp = yz.y - (yz.y - vh * 0.5) * (1 - pf), sc = yp - pc;
      if (sc < -60 || sc > vh + 60) continue;
      var lines = satirla(dl(yz.m), 130);
      ctx.save(); ctx.translate(yz.x, yp); ctx.rotate(-0.035);
      ctx.fillStyle = 'rgba(236,229,210,0.62)';
      for (var k = 0; k < lines.length; k++) ctx.fillText(lines[k], 0, (k - (lines.length - 1) / 2) * 15);
      ctx.restore();
    }
  }
  function drawRing(x, y) {
    ctx.fillStyle = '#1b1310'; ctx.fillRect(x - 4, y - 14, 8, 6);
    ctx.lineWidth = 4; ctx.strokeStyle = COL.bakirKoyu;
    ctx.beginPath(); ctx.arc(x, y + 1, CFG.RING_R - 1, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 2.6; ctx.strokeStyle = COL.bakir;
    ctx.beginPath(); ctx.arc(x, y, CFG.RING_R - 1, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,230,190,0.6)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(x, y, CFG.RING_R - 1, -2.4, -1.2); ctx.stroke();
  }

  // Yüzen halka (v0.99.45, Sarnıç denemesi): yosunlu taş rayın dibinde çıkıntı (dinlenme yeri), tepesinde tavan kelepçesi; halka
  // kırmızı-beyaz bir şamandıranın üstünde. Su gelince şamandıra suda yüzer; tavanda durur. Batık halka soluk (tutulmaz).
  function drawYuzenRay(r, vh) {
    var Y = r.yuzen, ust = Y.tavan - CFG.RING_R - 8, alt = Y.y0 + CFG.YUZEN_PAY - 2;
    if (alt < cam - 40 || ust > cam + vh + 40) return;
    ctx.save();
    ctx.strokeStyle = 'rgba(120,196,170,0.22)'; ctx.lineWidth = 3; ctx.setLineDash([2, 7]);
    ctx.beginPath(); ctx.moveTo(r.x, ust + 6); ctx.lineTo(r.x, alt); ctx.stroke();
    ctx.setLineDash([]);
    // tavan kelepçesi: şamandıra buraya varınca durur
    ctx.fillStyle = '#2d3a36'; ctx.strokeStyle = '#7cc4aa'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(r.x - 16, ust); ctx.lineTo(r.x + 16, ust); ctx.lineTo(r.x + 11, ust + 6); ctx.lineTo(r.x - 11, ust + 6); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#7cc4aa'; ctx.fillRect(r.x - 2, ust - 6, 4, 6);
    // dinlenme çıkıntısı (taş)
    ctx.fillStyle = '#3c4a45'; ctx.fillRect(r.x - 18, alt, 36, 7);
    ctx.fillStyle = 'rgba(124,196,170,0.55)'; ctx.fillRect(r.x - 18, alt, 36, 2);
    ctx.restore();
  }
  function drawYuzen(r, t) {
    var x = r.x, y = r.y, bob = r.yuzuyor && !reduceMotion ? Math.sin(t / 380 + x) * 1.2 : 0, by = y + CFG.YUZEN_PAY - 12 + bob;
    ctx.save();
    if (r.batik) ctx.globalAlpha = 0.45;
    // halkayı şamandıraya bağlayan direk
    ctx.strokeStyle = '#1b1310'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, y + CFG.RING_R - 1); ctx.lineTo(x, by - 7); ctx.stroke();
    // şamandıra: kırmızı-beyaz kuşaklı fıçı
    ctx.fillStyle = '#e9e2cf'; ctx.strokeStyle = '#15112a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(x, by, 14, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.ellipse(x, by, 14, 9, 0, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = '#e2503a'; ctx.fillRect(x - 14, by - 9, 7, 18); ctx.fillRect(x + 7, by - 9, 7, 18);
    ctx.restore();
    ctx.beginPath(); ctx.ellipse(x, by, 14, 9, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fillRect(x - 5, by - 6, 6, 2);
    // halka: yeşil-turkuaz yosunlu bakır (sıradan halkadan ayrılsın)
    ctx.lineWidth = 4; ctx.strokeStyle = '#1f5a50';
    ctx.beginPath(); ctx.arc(x, y + 1, CFG.RING_R - 1, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 2.6; ctx.strokeStyle = '#5fd0b4';
    ctx.beginPath(); ctx.arc(x, y, CFG.RING_R - 1, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(220,255,240,0.6)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(x, y, CFG.RING_R - 1, -2.4, -1.2); ctx.stroke();
    // yüzerken: suda halka halka dalga
    if (r.yuzuyor && !reduceMotion) {
      var ph = (t / 900) % 1;
      ctx.strokeStyle = 'rgba(160,230,220,' + (0.5 * (1 - ph)).toFixed(3) + ')'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(x, y + CFG.YUZEN_PAY, 14 + 16 * ph, 3 + 2 * ph, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }

  // Makara halkası (v0.99.46, Sarnıç denemesi): duvardaki demir rayın tepesinde ahşap kirişe bağlı makara, rayda pirinç halka.
  // Rayın tepeye yakın altın parçası doğru anı gösterir: halka oradayken bırakan fırlar. Halka altın parçadayken altın parlar.
  var MAKARA_YAKLAS = 110; // ön işaret mesafesi (birim, ≈0,17 sn)
  function makaraFren() { return CFG.MAKARA_V * CFG.MAKARA_V / (2 * CFG.MAKARA_FREN); }
  function drawMakaraRay(r, vh) {
    var m = r.makara, ust = m.ust - 30, alt = m.alt + 16;
    if (alt < cam - 40 || ust > cam + vh + 40) return;
    var x = r.x, p1 = m.ust + makaraFren(), p2 = p1 + (m.pay || CFG.MAKARA_PENCERE);
    // v0.99.47 ön işaret: taşınan halka altın parçaya yaklaşırken (son MAKARA_YAKLAS birim) ray ısınır, şerit kızarır; yazı yok
    var yak = m.v > 0 && r.y > p2 ? Math.max(0, 1 - (r.y - p2) / MAKARA_YAKLAS) : 0;
    ctx.save();
    // ray: iki ince demir çizgi ve aralıklı perçinler
    ctx.strokeStyle = 'rgba(150,132,118,0.55)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x - 5, ust); ctx.lineTo(x - 5, alt); ctx.moveTo(x + 5, ust); ctx.lineTo(x + 5, alt); ctx.stroke();
    ctx.fillStyle = 'rgba(150,132,118,0.5)';
    for (var py = ust + 30; py < alt; py += 46) { ctx.fillRect(x - 7, py, 14, 2); }
    // yukarı okları (rayın yönü)
    ctx.strokeStyle = 'rgba(200,184,160,0.35)'; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    var oy = (p2 + m.alt) / 2;
    ctx.beginPath(); ctx.moveTo(x - 4, oy + 4); ctx.lineTo(x, oy); ctx.lineTo(x + 4, oy + 4); ctx.moveTo(x - 4, oy + 12); ctx.lineTo(x, oy + 8); ctx.lineTo(x + 4, oy + 12); ctx.stroke();
    // doğru an parçası: altın şerit
    if (yak > 0) { // halkayla altın parça arasındaki ray ısınır
      var gr = ctx.createLinearGradient(0, r.y, 0, p2);
      gr.addColorStop(0, 'rgba(255,150,70,0)'); gr.addColorStop(1, 'rgba(255,170,80,' + (0.75 * yak).toFixed(2) + ')');
      ctx.fillStyle = gr; ctx.fillRect(x - 6.5, p2, 3, r.y - p2); ctx.fillRect(x + 3.5, p2, 3, r.y - p2);
      ctx.globalAlpha = 0.35; ctx.fillRect(x - 10, p2, 20, r.y - p2); ctx.globalAlpha = 1;
    }
    var parla = m.pencere ? 1 : 0.75 + 0.2 * yak;
    ctx.fillStyle = 'rgba(255,211,106,' + (0.22 * parla).toFixed(2) + ')'; ctx.fillRect(x - 10, p1, 20, p2 - p1);
    ctx.fillStyle = 'rgba(255,211,106,' + (0.9 * parla).toFixed(2) + ')'; ctx.fillRect(x - 6.5, p1, 3, p2 - p1); ctx.fillRect(x + 3.5, p1, 3, p2 - p1);
    ctx.fillRect(x - 11, p1 - 1, 22, 2); ctx.fillRect(x - 11, p2 - 1, 22, 2);
    // dipte durak takozu
    ctx.fillStyle = '#4a3f3a'; ctx.fillRect(x - 13, m.alt + 12, 26, 6);
    // tepede kiriş ve makara (halka yükseldikçe döner)
    var wy = m.ust - 30, a = (m.alt - r.y) / 12;
    ctx.fillStyle = '#5b3f2a'; ctx.strokeStyle = '#15112a'; ctx.lineWidth = 2;
    ctx.fillRect(x - 24, wy - 18, 48, 8); ctx.strokeRect(x - 24, wy - 18, 48, 8);
    ctx.fillStyle = '#2a2426'; ctx.beginPath(); ctx.arc(x, wy, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#a89280'; ctx.lineWidth = 2;
    for (var k = 0; k < 3; k++) { var aa = a + k * Math.PI / 3; ctx.beginPath(); ctx.moveTo(x - Math.cos(aa) * 9, wy - Math.sin(aa) * 9); ctx.lineTo(x + Math.cos(aa) * 9, wy + Math.sin(aa) * 9); ctx.stroke(); }
    ctx.fillStyle = '#d9c3a0'; ctx.beginPath(); ctx.arc(x, wy, 3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  function drawMakaraHalka(r, t) {
    var m = r.makara, x = r.x, y = r.y, wy = m.ust - 30;
    ctx.save();
    // makaradan halkaya inen zincir
    ctx.strokeStyle = '#2a2426'; ctx.lineWidth = 2.4; ctx.setLineDash([4, 3]);
    ctx.beginPath(); ctx.moveTo(x + 12, wy); ctx.lineTo(x + 12, y - 2); ctx.lineTo(x + CFG.RING_R - 2, y - 4); ctx.stroke();
    ctx.setLineDash([]);
    var p2 = m.ust + makaraFren() + (m.pay || CFG.MAKARA_PENCERE), yak = m.v > 0 && y > p2 ? Math.max(0, 1 - (y - p2) / MAKARA_YAKLAS) : 0;
    if (m.pencere || yak > 0) { // altın parçada tam parıltı; yaklaşırken ısınan, sönük turuncu hale (ön işaret)
      var g = ctx.createRadialGradient(x, y, 2, x, y, 30);
      g.addColorStop(0, m.pencere ? 'rgba(255,224,130,0.75)' : 'rgba(255,170,80,' + (0.4 * yak).toFixed(2) + ')'); g.addColorStop(1, 'rgba(255,211,106,0)');
      ctx.fillStyle = g; ctx.fillRect(x - 32, y - 32, 64, 64);
    }
    // pirinç halka
    ctx.lineWidth = 4; ctx.strokeStyle = '#5a3a12';
    ctx.beginPath(); ctx.arc(x, y + 1, CFG.RING_R - 1, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 2.8; ctx.strokeStyle = m.pencere ? '#ffe27a' : '#d9a43a';
    ctx.beginPath(); ctx.arc(x, y, CFG.RING_R - 1, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,246,210,0.7)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(x, y, CFG.RING_R - 1, -2.4, -1.2); ctx.stroke();
    // taşırken: rayda hız çizgileri
    if (m.v > 0 && !reduceMotion) {
      ctx.strokeStyle = 'rgba(255,224,160,0.45)'; ctx.lineWidth = 1.5;
      for (var k = 0; k < 3; k++) { var hy = y + 16 + k * 10 + ((t / 30) % 10); ctx.beginPath(); ctx.moveTo(x - 9, hy); ctx.lineTo(x - 9, hy + 6); ctx.moveTo(x + 9, hy); ctx.lineTo(x + 9, hy + 6); ctx.stroke(); }
    }
    ctx.restore();
  }

  function drawGoal(t) {
    var g = sim.goal; if (!g) return;
    var bob = Math.sin(t / 700) * 1.5;
    ctx.strokeStyle = COL.ip; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(g.x, -400); ctx.lineTo(g.x, g.y - 10 + bob); ctx.stroke();
    var pg = ctx.createRadialGradient(g.x, g.y + 14, 2, g.x, g.y + 14, 46);
    pg.addColorStop(0, 'rgba(232,242,124,0.35)'); pg.addColorStop(1, 'rgba(232,242,124,0)');
    ctx.fillStyle = pg; ctx.fillRect(g.x - 50, g.y - 36, 100, 100);
    ctx.strokeStyle = '#9aa3a0'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(g.x, g.y + 6 + bob, 14, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = COL.ahsap;
    ctx.beginPath();
    ctx.moveTo(g.x - 15, g.y + 6 + bob); ctx.lineTo(g.x + 15, g.y + 6 + bob);
    ctx.lineTo(g.x + 11, g.y + 30 + bob); ctx.lineTo(g.x - 11, g.y + 30 + bob); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5c6664';
    ctx.fillRect(g.x - 14, g.y + 11 + bob, 28, 3); ctx.fillRect(g.x - 12, g.y + 23 + bob, 24, 3);
  }

  // Günlük bitiş çizgisi (v0.96): kuyunun def.bitisM metresinde kenardan kenara damalı şerit ve tabela
  function drawBitis(t) {
    var BM = sim.def.bitisM; if (!BM) return;
    var y = sim.startY - BM * 20, x0 = CFG.WALL, x1 = CFG.W - CFG.WALL, kare = 10;
    var pg = ctx.createLinearGradient(0, y - 70, 0, y + 10);
    pg.addColorStop(0, 'rgba(255,224,102,0)'); pg.addColorStop(1, 'rgba(255,224,102,' + (0.22 + 0.08 * Math.sin(t / 400)) + ')');
    ctx.fillStyle = pg; ctx.fillRect(x0, y - 70, x1 - x0, 80);
    ctx.fillStyle = '#15112a'; ctx.fillRect(x0, y - 2 * kare - 2, x1 - x0, 2 * kare + 4);
    for (var x = x0, k = 0; x < x1; x += kare, k++) {
      ctx.fillStyle = k % 2 ? '#ffe066' : '#fff4dc'; ctx.fillRect(x, y - 2 * kare, Math.min(kare, x1 - x), kare);
      ctx.fillStyle = k % 2 ? '#fff4dc' : '#ffe066'; ctx.fillRect(x, y - kare, Math.min(kare, x1 - x), kare);
    }
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.font = afisYazi(20); ctx.lineWidth = 4; ctx.strokeStyle = '#15112a'; ctx.fillStyle = '#ffe066'; // v0.99.73: Lilita One yerine Baloo 2 800 (js/gorunum.js)
    var tx = CFG.W / 2, ty = y - 2 * kare - 10;
    ctx.strokeText(dl('TEPE · {n} m', { n: BM }), tx, ty); ctx.fillText(dl('TEPE · {n} m', { n: BM }), tx, ty);
    ctx.restore();
  }

  function drawBox(b) {
    var s = CFG.BOX_R + 1;
    ctx.fillStyle = COL.ahsap; ctx.fillRect(b.x - s, b.y - s, s * 2, s * 2);
    ctx.strokeStyle = COL.ahsapKoyu; ctx.lineWidth = 2;
    ctx.strokeRect(b.x - s + 1, b.y - s + 1, s * 2 - 2, s * 2 - 2);
    ctx.beginPath(); ctx.moveTo(b.x - s + 2, b.y - s + 2); ctx.lineTo(b.x + s - 2, b.y + s - 2);
    ctx.moveTo(b.x + s - 2, b.y - s + 2); ctx.lineTo(b.x - s + 2, b.y + s - 2); ctx.stroke();
  }

  function drawButton(b) {
    var dy = b.pressed ? 4 : 0;
    if (b.pressed) {
      var g = ctx.createRadialGradient(b.x + b.w / 2, b.y, 2, b.x + b.w / 2, b.y, 60);
      g.addColorStop(0, 'rgba(232,242,124,0.35)'); g.addColorStop(1, 'rgba(232,242,124,0)');
      ctx.fillStyle = g; ctx.fillRect(b.x - 20, b.y - 60, b.w + 40, 70);
    }
    ctx.fillStyle = COL.bakirKoyu; ctx.fillRect(b.x, b.y + 2, b.w, 6);
    ctx.fillStyle = b.pressed ? COL.atesbocegi : COL.bakir; ctx.fillRect(b.x + 4, b.y - 2 + dy, b.w - 8, 5);
  }

  // Hız halkası: mavi halka ve yukarı oklar. Tutun, bırakınca yukarı fırlarsın.
  // Halka ustalığı (v0.90): menzile giren özel halkanın çevresinde kendi renginde yavaşça nefes alan bir hale.
  // Yalnız görüntü: nişan kuralı ve hedef seçimi aynı; oyuncunun gözü işine yarayacak halkaya gitsin diye.
  var CEKIM_RENK = { hiz: '111,211,255', kor: '255,122,47', cark: '143,211,199', yay: '127,229,142', firlat: '255,190,90' };
  function cekimTur(r) { return r.hiz ? 'hiz' : r.kor ? 'kor' : r.cark ? 'cark' : r.yay != null ? 'yay' : r.firlat ? 'firlat' : null; }
  function drawCekim(r, t) {
    var tur = cekimTur(r); if (!tur || !sim || sim.status !== 'play') return;
    if (sim.rope && sim.rope.ref === r) return;
    var dx = r.x - sim.p.x, dy = r.y - sim.p.y, d = Math.sqrt(dx * dx + dy * dy);
    if (d > CFG.HOOK_MAX || d < 26) return;
    var yak = 1 - Math.max(0, (d - CFG.HOOK_MAX * 0.6) / (CFG.HOOK_MAX * 0.4)); // menzilin ucunda soluk, yaklaştıkça belirgin
    var a = (reduceMotion ? 0.26 : 0.2 + 0.12 * Math.sin(t / 260 + r.x * 0.05)) * yak;
    ctx.save();
    ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(' + CEKIM_RENK[tur] + ',' + a.toFixed(3) + ')';
    ctx.beginPath(); ctx.arc(r.x, r.y, CFG.RING_R + 9, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(' + CEKIM_RENK[tur] + ',' + (a * 0.7).toFixed(3) + ')';
    ctx.beginPath(); ctx.arc(r.x, r.y, CFG.RING_R + 15, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
  function drawSpeedRing(r, t) {
    var a = 0.7 + 0.3 * Math.sin(t / 200 + r.y);
    ctx.lineWidth = 2.6; ctx.strokeStyle = 'rgba(111,211,255,' + a + ')';
    ctx.beginPath(); ctx.arc(r.x, r.y, CFG.RING_R + 2, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(111,211,255,' + (0.85 * a) + ')'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    for (var k = 0; k < 2; k++) {
      var yy = r.y - 20 - k * 7 - ((t / 90) % 7);
      ctx.beginPath(); ctx.moveTo(r.x - 6, yy + 5); ctx.lineTo(r.x, yy); ctx.lineTo(r.x + 6, yy + 5); ctx.stroke();
    }
  }
  // Fırlatma yolu başı: turuncu halka, üstünde uzun kesikli bir yay ve üç ok. "Buradan akışla fırla, yukarıda halka var."
  function drawFirlatRing(r, t) {
    var a = 0.7 + 0.3 * Math.sin(t / 180 + r.x);
    var g = ctx.createRadialGradient(r.x, r.y, 0, r.x, r.y, 26);
    g.addColorStop(0, 'rgba(255,150,60,' + (0.35 * a) + ')'); g.addColorStop(1, 'rgba(255,150,60,0)');
    ctx.fillStyle = g; ctx.fillRect(r.x - 26, r.y - 26, 52, 52);
    ctx.lineWidth = 2.6; ctx.strokeStyle = 'rgba(255,154,60,' + a + ')';
    ctx.beginPath(); ctx.arc(r.x, r.y, CFG.RING_R + 2, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,170,80,' + (0.9 * a) + ')'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    for (var k = 0; k < 3; k++) {
      var yy = r.y - 20 - k * 9 - ((t / 70) % 9);
      ctx.globalAlpha = 1 - k * 0.25;
      ctx.beginPath(); ctx.moveTo(r.x - 7, yy + 6); ctx.lineTo(r.x, yy); ctx.lineTo(r.x + 7, yy + 6); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  // Sarkaç halka: tepedeki pimden zincirle asılı, sağa sola sallanır. Halkanın kendisi normal bakır halka.
  function drawSwingChain(r) {
    var px = r.sw.px, py = r.sw.py, dx = r.x - px, dy = r.y - py, n = 9;
    // pim
    ctx.fillStyle = COL.tasAcik; ctx.beginPath(); ctx.arc(px, py, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = COL.bakirKoyu; ctx.beginPath(); ctx.arc(px, py, 2.4, 0, Math.PI * 2); ctx.fill();
    // zincir halkaları
    ctx.strokeStyle = 'rgba(201,209,207,0.75)'; ctx.lineWidth = 1.6;
    for (var k = 1; k < n; k++) {
      var cx = px + dx * k / n, cy = py + dy * k / n;
      ctx.beginPath(); ctx.ellipse(cx, cy, 2.2, 3.6, Math.atan2(dx, -dy), 0, Math.PI * 2); ctx.stroke();
    }
  }
  // Geçit çifti: mor giriş halkasında dönen girdap, çıkışta dışa yayılan halkalar; aralarında soluk noktalı çizgi.
  var GECIT_COL = '195,139,255';
  function drawPortal(r, t) {
    var a = 0.75 + 0.25 * Math.sin(t / 200 + r.y);
    ctx.lineWidth = 2.8; ctx.strokeStyle = 'rgba(' + GECIT_COL + ',' + a + ')';
    ctx.beginPath(); ctx.arc(r.x, r.y, CFG.RING_R + 2, 0, Math.PI * 2); ctx.stroke();
    var gl = ctx.createRadialGradient(r.x, r.y, 0, r.x, r.y, 28);
    gl.addColorStop(0, 'rgba(' + GECIT_COL + ',' + (0.35 * a) + ')'); gl.addColorStop(1, 'rgba(' + GECIT_COL + ',0)');
    ctx.fillStyle = gl; ctx.fillRect(r.x - 28, r.y - 28, 56, 56);
    if (r.gecit) {
      // giriş: içeri dönen girdap
      ctx.lineWidth = 1.6; ctx.strokeStyle = 'rgba(' + GECIT_COL + ',' + (0.9 * a) + ')';
      for (var k = 0; k < 3; k++) {
        var st = t / 260 + k * 2.09;
        ctx.beginPath(); ctx.arc(r.x, r.y, 6, st, st + 1.4); ctx.stroke();
      }
      // çıkışa giden soluk noktalı çizgi
      ctx.setLineDash([3, 8]); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(' + GECIT_COL + ',0.22)';
      ctx.beginPath(); ctx.moveTo(r.x, r.y - 16); ctx.lineTo(r.gecit.x, r.gecit.y + 16); ctx.stroke();
      ctx.setLineDash([]);
    } else {
      // çıkış: dışa yayılan halka
      var ph = (t / 900) % 1;
      ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(' + GECIT_COL + ',' + (0.6 * (1 - ph)) + ')';
      ctx.beginPath(); ctx.arc(r.x, r.y, CFG.RING_R + 4 + ph * 14, 0, Math.PI * 2); ctx.stroke();
    }
  }
  // Yay halkası: yeşil halka, çevresinde yay sargısı ve fırlatacağı yönü gösteren ok.
  var YAY_COL = '155,227,122';
  function drawSpringRing(r, t) {
    var a = r.yay * Math.PI / 180, ux = Math.sin(a), uy = -Math.cos(a);
    var pulse = 0.75 + 0.25 * Math.sin(t / 180 + r.x);
    ctx.lineWidth = 2.6; ctx.strokeStyle = 'rgba(' + YAY_COL + ',' + pulse + ')';
    ctx.beginPath(); ctx.arc(r.x, r.y, CFG.RING_R + 2, 0, Math.PI * 2); ctx.stroke();
    // halkanın altında sıkışmış yay sargısı (okun tersine)
    ctx.lineWidth = 1.8; ctx.lineCap = 'round';
    ctx.beginPath();
    for (var k = 0; k <= 12; k++) {
      var d = CFG.RING_R + 4 + k * 1.2, side = (k % 2 ? 1 : -1) * 4;
      var px = r.x - ux * d + uy * side * -1, py = r.y - uy * d + ux * side;
      if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
    // ok: okun yönünde, hafifçe ileri geri
    var off = 20 + 3 * Math.sin(t / 140 + r.y), ax = r.x + ux * off, ay = r.y + uy * off;
    ctx.strokeStyle = 'rgba(' + YAY_COL + ',' + (0.9 * pulse) + ')'; ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(ax - ux * 7 - uy * 6, ay - uy * 7 + ux * 6); ctx.lineTo(ax, ay); ctx.lineTo(ax - ux * 7 + uy * 6, ay - uy * 7 - ux * 6);
    ctx.stroke();
  }
  // Rüzgâr şeridi: yolun üstünde yatay şerit. Akış sürerken (x2+) altın renginde yanar ve yukarı akan rüzgâr
  // çizgileri gösterir; akış yokken soluk ve kesiklidir. Geçilince söner.
  function drawGate(r, t) {
    if (r.got) return;
    var hw = CFG.GATE_W, on = sim.combo >= 2;
    var a = on ? 0.75 + 0.25 * Math.sin(t / 160 + r.x) : 0.28;
    var col = on ? '232,242,124' : '191,230,238';
    if (on) {
      var gl = ctx.createLinearGradient(0, r.y - 26, 0, r.y + 6);
      gl.addColorStop(0, 'rgba(232,242,124,0)'); gl.addColorStop(1, 'rgba(232,242,124,' + (0.16 * a) + ')');
      ctx.fillStyle = gl; ctx.fillRect(r.x - hw, r.y - 26, hw * 2, 32);
    }
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(' + col + ',' + a + ')'; ctx.lineWidth = on ? 3 : 2;
    if (!on) ctx.setLineDash([6, 7]);
    ctx.beginPath(); ctx.moveTo(r.x - hw, r.y); ctx.lineTo(r.x + hw, r.y); ctx.stroke();
    ctx.setLineDash([]);
    // uç direkleri
    ctx.fillStyle = 'rgba(' + col + ',' + Math.min(1, a + 0.15) + ')';
    ctx.beginPath(); ctx.arc(r.x - hw, r.y, 3.2, 0, Math.PI * 2); ctx.arc(r.x + hw, r.y, 3.2, 0, Math.PI * 2); ctx.fill();
    // yukarı akan rüzgâr çizgileri
    ctx.strokeStyle = 'rgba(' + col + ',' + (on ? 0.7 * a : 0.18) + ')'; ctx.lineWidth = 1.6;
    for (var k = 0; k < 4; k++) {
      var xx = r.x - hw * 0.66 + k * hw * 0.44, ph = ((t / (on ? 9 : 22) + k * 13) % 22);
      ctx.beginPath(); ctx.moveTo(xx, r.y - 4 - ph); ctx.lineTo(xx, r.y - 12 - ph); ctx.stroke();
    }
  }
  // Ateşböceği halkası: halkanın içinde parlayan ateşböceği. Tutun ya da içinden geç, alınır.
  function drawFireflyRing(r, t) {
    // fırlatma yolunun ateşböceği akış yokken sönük: ancak akışla (erken bırakıp havadayken tutununca) alınır
    var sonuk = r.dal && !E.akista(sim);
    if (sonuk) { ctx.save(); ctx.globalAlpha = 0.35; drawFireflyRingIc(r, t); ctx.restore(); return; }
    drawFireflyRingIc(r, t);
    if (!r.got && altinDurum()) { for (var ai = 0; ai < sim.fireflies.length; ai++) if (sim.fireflies[ai].ring === r) { if (altinVar(sim.fireflies[ai])) altinNokta(r.x + 8, r.y - 8, t); break; } } // kimlik ateşböceğinin ilk yerinden
  }
  function drawFireflyRingIc(r, t) {
    if (r.kralice) { drawKralice(r, t); return; }
    var a = 0.75 + 0.25 * Math.sin(t / 260 + r.x);
    var g = ctx.createRadialGradient(r.x, r.y, 0, r.x, r.y, 30);
    g.addColorStop(0, 'rgba(232,242,124,' + (0.55 * a) + ')'); g.addColorStop(1, 'rgba(232,242,124,0)');
    ctx.fillStyle = g; ctx.fillRect(r.x - 30, r.y - 30, 60, 60);
    ctx.lineWidth = 2.4; ctx.strokeStyle = 'rgba(232,242,124,' + (0.9 * a) + ')';
    ctx.beginPath(); ctx.arc(r.x, r.y, CFG.RING_R + 2, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#fbffd8'; ctx.beginPath(); ctx.arc(r.x + Math.cos(t / 300) * 2, r.y + Math.sin(t / 240) * 2, 3, 0, Math.PI * 2); ctx.fill();
  }
  // v0.99.20 (İstişare 10): bölümün sonunda bölgeye göre ses ve küçük ışık; ortak bitiş arpeji (SFX.won) üstüne çalar.
  // Taş Kuyu kova gıcırtısı ve damla, Maden vagon zili, Kristal yankılı çınlama, Kule çan. Sesler sentez (dosya yok).
  function bitisSesi(b, x, y) {
    var B = BOLGELER[b] || BOLGELER[0], sonra = function (ms, fn) { setTimeout(fn, ms); };
    if (b === 0) { sonra(380, function () { tone(240, 0.28, 'sawtooth', 0.018, 330); }); sonra(700, function () { tone(1500, 0.09, 'sine', 0.05, 620); }); }
    else if (b === 1) { [0, 200].forEach(function (d) { sonra(380 + d, function () { tone(1568, 0.4, 'sine', 0.05); tone(2349, 0.3, 'sine', 0.02); }); }); }
    else if (b === 2) { [0, 130, 260, 460].forEach(function (d, i) { sonra(360 + d, function () { tone([2093, 2637, 3136, 2637][i], 0.5, 'sine', 0.04 / (1 + i * 0.6)); }); }); }
    else if (b === SARNIC) { [0, 170, 300].forEach(function (d, i) { sonra(360 + d, function () { tone([1319, 1760, 2637][i], 0.35, 'sine', 0.045 / (1 + i * 0.5), [990, 1320, 1980][i]); }); }); }
    else { sonra(380, function () { tone(392, 1.1, 'sine', 0.07); tone(784, 0.8, 'sine', 0.03); tone(1175, 0.5, 'sine', 0.014); }); }
    if (!reduceMotion) setTimeout(function () { if (sim) burst(x, y - 10, 14, 'rgb(' + B.isik + ')', 150, 0.8, -50); }, 380);
  }
  // Sarkıt (v0.99.21, İstişare 10 denemesi): halkanın 130 birim üstünde taş tutamaktan sarkar. Zaman motorla aynı
  // (sim.t): titreme, uyarı halkası ve "!" düşüşten 1 sn önce başlar; düşer, halkadan geçer, yavaşça yeniden oluşur.
  function drawSarkitlar(vh) {
    var C = CFG;
    sim.rings.forEach(function (r) {
      if (!r.sarkit) return;
      var y0 = r.y - 130;
      if (y0 > cam + vh + 40 || r.y < cam - 170) return;
      var d = E.sarkitDurum(r, sim.t), u = d.u, L = 42, W = 18, y = y0, a = 1, sall = 0;
      ctx.save(); ctx.lineWidth = 2.4; ctx.strokeStyle = '#15112a'; ctx.fillStyle = '#3a3f4a';
      ctx.beginPath(); ctx.ellipse(r.x, y0 - 4, 16, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
      if (d.evre === 'uyari') {
        var k = (u - C.SARKIT_UYARI) / (C.SARKIT_DUS - C.SARKIT_UYARI);
        sall = reduceMotion ? 0 : Math.sin(sim.t * 55) * (1 + 2.5 * k);
        sarkitUyari(r, k);
        var dongu = Math.floor((sim.t + r.sarkit) / C.SARKIT_P);
        if (r._uyariSes !== dongu) { r._uyariSes = dongu; if (Math.abs(r.y - sim.p.y) < 450) tone(620, 0.07, 'triangle', 0.025, 520); }
        if (!reduceMotion && Math.random() < 0.12) burst(r.x + (Math.random() - 0.5) * 12, y0 + 2, 1, 'rgba(185,190,198,0.85)', 20, 0.6, 160);
      } else if (d.evre === 'dus') {
        var f = (u - C.SARKIT_DUS) / (C.SARKIT_BUY - C.SARKIT_DUS); y = y0 + (r.y + 60 - y0) * f * f; a = f > 0.8 ? (1 - f) * 5 : 1;
      } else if (d.evre === 'buyu') { a = (u - C.SARKIT_BUY) / (C.SARKIT_P - C.SARKIT_BUY); L = 42 * a; }
      if (L < 2) return;
      ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, a)); ctx.translate(r.x + sall, y);
      ctx.lineWidth = 2.4; ctx.strokeStyle = '#15112a'; ctx.lineJoin = 'round'; ctx.fillStyle = '#9aa3ad';
      ctx.beginPath(); ctx.moveTo(-W / 2, 0); ctx.lineTo(W / 2, 0); ctx.lineTo(1.5, L); ctx.lineTo(-1.5, L); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.moveTo(-W / 2 + 3, 2); ctx.lineTo(-1, 2); ctx.lineTo(-0.5, L * 0.7); ctx.closePath(); ctx.fill();
      ctx.restore();
    });
  }
  // Uyarı: halkanın çevresinde nabız atan turuncu halka ve köşesinde "!" (sarkıt düşmeden 1 sn önce)
  function sarkitUyari(r, k) {
    var pu = reduceMotion ? 1 : 0.6 + 0.4 * Math.sin(sim.t * 18);
    ctx.save(); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,110,60,' + ((0.55 + 0.35 * k) * pu).toFixed(3) + ')';
    ctx.beginPath(); ctx.arc(r.x, r.y, CFG.RING_R + 7, 0, Math.PI * 2); ctx.stroke();
    var bx = r.x + CFG.RING_R + 10, by = r.y - CFG.RING_R - 10;
    ctx.fillStyle = '#ff6a3c'; ctx.strokeStyle = '#15112a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(bx, by, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = '800 12px "Baloo 2", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('!', bx, by + 1);
    ctx.restore();
  }
  // Kraliçe ateşböceği (v0.99.19): daha büyük, beyaz-mor hale, yavaş nabız, çevresinde üç kıvılcım döner
  function drawKralice(r, t) {
    var a = reduceMotion ? 0.9 : 0.78 + 0.22 * Math.sin(t / 420 + r.x);
    var g = ctx.createRadialGradient(r.x, r.y, 0, r.x, r.y, 46);
    g.addColorStop(0, 'rgba(255,255,255,' + (0.6 * a) + ')'); g.addColorStop(0.35, 'rgba(205,170,255,' + (0.45 * a) + ')'); g.addColorStop(1, 'rgba(205,170,255,0)');
    ctx.fillStyle = g; ctx.fillRect(r.x - 46, r.y - 46, 92, 92);
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(225,205,255,' + (0.95 * a) + ')';
    ctx.beginPath(); ctx.arc(r.x, r.y, CFG.RING_R + 3, 0, Math.PI * 2); ctx.stroke();
    for (var i = 0; i < 3; i++) {
      var aci = (reduceMotion ? 0 : t / 700) + i * Math.PI * 2 / 3, rr = CFG.RING_R + 9;
      ctx.fillStyle = 'rgba(255,240,200,' + (0.85 * a) + ')'; ctx.beginPath(); ctx.arc(r.x + Math.cos(aci) * rr, r.y + Math.sin(aci) * rr, 1.8, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(r.x + Math.cos(t / 360) * 2, r.y + Math.sin(t / 300) * 2, 4.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(205,170,255,0.9)'; ctx.beginPath(); ctx.arc(r.x + Math.cos(t / 360) * 2, r.y + Math.sin(t / 300) * 2, 2.2, 0, Math.PI * 2); ctx.fill();
  }
  function drawFirefly(f, t) {
    if (f.got) return;
    if (f.zincir != null) { drawZincirAtes(f, t); return; } // v0.99.29: halkaya bağlı zincir de (halkanın içinde)
    if (f.ring) return;
    var y = f.y + Math.sin(t / 400 + f.x) * 3, x = f.x + Math.cos(t / 600 + f.y) * 2;
    var g = ctx.createRadialGradient(x, y, 0, x, y, 16);
    g.addColorStop(0, 'rgba(232,242,124,0.9)'); g.addColorStop(0.3, 'rgba(232,242,124,0.35)'); g.addColorStop(1, 'rgba(232,242,124,0)');
    ctx.fillStyle = g; ctx.fillRect(x - 16, y - 16, 32, 32);
    ctx.fillStyle = '#fbffd8'; ctx.beginPath(); ctx.arc(x, y, 2.6, 0, Math.PI * 2); ctx.fill();
    if (altinVar(f)) altinNokta(x, y, t);
  }

  // Zincir ateşböceği: altın renkli, sıra numaralı; sıradakine kesikli ince bir çizgiyle bağlı
  function drawZincirAtes(f, t) {
    var x = f.x, y = f.y + Math.sin(t / 380 + f.sira) * 2;
    var sonraki = null;
    for (var i = 0; i < sim.fireflies.length; i++) { var o = sim.fireflies[i]; if (o.zincir === f.zincir && o.sira === f.sira + 1 && !o.got) sonraki = o; }
    if (sonraki) {
      ctx.save(); ctx.globalAlpha = 0.35; ctx.strokeStyle = '#ffd36a'; ctx.lineWidth = 1.2; ctx.setLineDash([2, 5]);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(sonraki.x, sonraki.y); ctx.stroke(); ctx.restore();
    }
    var g = ctx.createRadialGradient(x, y, 0, x, y, 17);
    g.addColorStop(0, 'rgba(255,211,106,0.9)'); g.addColorStop(0.35, 'rgba(255,211,106,0.35)'); g.addColorStop(1, 'rgba(255,211,106,0)');
    ctx.fillStyle = g; ctx.fillRect(x - 17, y - 17, 34, 34);
    ctx.strokeStyle = 'rgba(255,211,106,0.8)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(x, y, 2.8, 0, Math.PI * 2); ctx.fill();
    ctx.font = '800 9px "Baloo 2", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffd36a'; ctx.fillText(String(f.sira), x + 10, y - 9);
  }

  // Düşüş sınırı (v0.98): Hikâye'de tutunulan en yüksek yerin def.dusus birim altı da Çıra'yı söndürür (engine.js, v0.57).
  // Önceden çizilmiyordu; oyuncu "su görünmeden yandım" sanıyordu. Sınırın altı karanlık (Taş Kuyu susuz, su değil),
  // kenarında ince çizgi; ekranın altındayken yaklaştıkça alt kenarda mor uyarı. Su sınırdan yukarıdaysa çizilmez (önce su yakalar).
  function dususY() { return mode === 'level' && sim.def.dusus && sim.dusTop != null ? sim.dusTop + sim.def.dusus : null; }
  // v0.99.9 (Törehan 30/11: "hiçbir şey çizilmemesi kötü duruyor, su/sıvı yükselişi olsun"): düşüş sınırı yükselen su olarak çizilir.
  // Kural aynı (tutunulan en yüksek yerin 520 birim altı); su yalnız görsel ve sınıra hızla yetişir (yükselir), Taş Kuyu dahil.
  var dusSuY = null;
  function drawDusus(t, dt) {
    var ly = dususY(); if (ly == null) { dusSuY = null; return; }
    if (sim.water != null && sim.water <= ly + 10) { dusSuY = null; return; } // gerçek su sınırdan yukarıda: o çizilir
    if (dusSuY == null || dusSuY < ly || dusSuY > ly + 600) dusSuY = ly; // ilk kare, geri dönüş ya da büyük sıçrama: hemen yerine
    else dusSuY += (ly - dusSuY) * Math.min(1, (dt || 0.016) * 5); // yükselirken yumuşak
    drawWater(t, dusSuY);
  }

  var surunmeDuyuruldu = false;
  function drawWater(t, wyGorsel) {
    if (sim.water == null && wyGorsel == null) return;
    var wy = wyGorsel != null ? wyGorsel : sim.water, alt = cam + viewH / K;
    // takip eden su (Sonsuz) ya da düşüş sınırı suyu ekranın altındaysa: alt kenarda yakınlığa göre güçlenen mavi parıltı
    if ((sim.def.suTakip || wyGorsel != null) && wy > alt - 4) {
      var yak = Math.max(0, Math.min(1, 1 - (wy - alt) / 260)), nab = sim.surunuyor ? 0.75 + 0.25 * Math.sin(t / 160) : 1;
      if (yak > 0.02) {
        var eg = ctx.createLinearGradient(0, alt, 0, alt - 70);
        eg.addColorStop(0, 'rgba(95,195,201,' + (0.45 * yak * nab).toFixed(3) + ')'); eg.addColorStop(1, 'rgba(95,195,201,0)');
        ctx.fillStyle = eg; ctx.fillRect(0, alt - 70, CFG.W, 70);
      }
    }
    if (sim.def.suTakip && wyGorsel == null) {
      if (sim.surunuyor && !surunmeDuyuruldu) { surunmeDuyuruldu = true; floatText(sim.p.x, sim.p.y + 40, 'su yükseliyor', COL.suAcik, 13, 'mini', 4); tone(70, 0.7, 'sine', 0.04, 55); }
      if (!sim.surunuyor) surunmeDuyuruldu = false;
    }
    if (wy > alt + 20) return;
    // arka dalga (koyu, başka evrede): suya derinlik. Sarnıç'ta (v0.99.48) su canlı turkuaz
    var SR = mode === 'level' && levelBolge === SARNIC;
    ctx.fillStyle = SR ? 'rgba(30,140,130,0.6)' : 'rgba(22,84,92,0.55)';
    ctx.beginPath(); ctx.moveTo(0, wy + 60);
    for (var xb = 0; xb <= CFG.W; xb += 12) ctx.lineTo(xb, wy - 4 + Math.sin(xb / 41 - t / 420) * 4);
    ctx.lineTo(CFG.W, wy + 60); ctx.closePath(); ctx.fill();
    var g = ctx.createLinearGradient(0, wy, 0, wy + 300);
    if (SR) { g.addColorStop(0, 'rgba(47,179,166,0.86)'); g.addColorStop(0.35, 'rgba(22,110,104,0.92)'); g.addColorStop(1, 'rgba(8,40,40,0.97)'); }
    else { g.addColorStop(0, 'rgba(28,106,114,0.88)'); g.addColorStop(1, 'rgba(8,30,34,0.97)'); }
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(0, wy + 2000);
    for (var x = 0; x <= CFG.W; x += 12) ctx.lineTo(x, wy + Math.sin(x / 26 + t / 300) * 3);
    ctx.lineTo(CFG.W, wy + 2000); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = SR ? 'rgba(160,245,230,0.95)' : 'rgba(95,195,201,0.8)'; ctx.lineWidth = SR ? 2.5 : 2;
    ctx.beginPath();
    for (var x2 = 0; x2 <= CFG.W; x2 += 12) { var yy = wy + Math.sin(x2 / 26 + t / 300) * 3; if (x2 === 0) ctx.moveTo(x2, yy); else ctx.lineTo(x2, yy); }
    ctx.stroke();
    // Çıra yaklaşınca yüzeye sıcak yansıma düşer (tehlike hissi, ışık)
    if (sim.status !== 'dead') {
      var yk = Math.max(0, Math.min(1, 1 - (wy - sim.p.y) / 260));
      if (yk > 0.02) { ctx.save(); ctx.translate(sim.p.x, wy); ctx.scale(1, 0.28); parilti(0, 0, 90, '255,170,90', 0.5 * yk); ctx.restore(); }
    }
    if (reduceMotion) return;
    // yüzey pırıltıları ve yükselen kabarcıklar
    ctx.fillStyle = 'rgba(200,240,240,0.55)';
    for (var j = 0; j < 7; j++) {
      var gx = (j * 53 + t / 40 * (j % 2 ? 1 : -1)) % CFG.W; if (gx < 0) gx += CFG.W;
      var ga = 0.5 + 0.5 * Math.sin(t / 260 + j * 2.1); if (ga < 0.3) continue;
      ctx.fillRect(gx, wy + Math.sin(gx / 26 + t / 300) * 3 + 3, 7 * ga, 1.4);
    }
    for (var q = 0; q < 6; q++) {
      var ph = ((t / 2600 + q * 0.37) % 1), bx = (q * 67 + 23) % CFG.W + Math.sin(t / 500 + q) * 4, by = wy + 150 - ph * 140;
      ctx.strokeStyle = 'rgba(150,220,225,' + (0.35 * (1 - ph)).toFixed(3) + ')'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(bx, by, 1.5 + q % 3, 0, Math.PI * 2); ctx.stroke();
    }
  }

  function drawRange() {
    if (sim.rope || sim.hook || sim.status !== 'play') return;
    ctx.save();
    ctx.setLineDash([3, 7]); ctx.strokeStyle = 'rgba(191,230,238,0.13)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(sim.p.x, sim.p.y, CFG.HOOK_MAX, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  function drawRope() {
    var p = sim.p, tx = null, ty = null;
    if (sim.rope) {
      if (sim.rope.kind === 'box') { tx = sim.rope.box.x; ty = sim.rope.box.y; }
      else { tx = sim.rope.x; ty = sim.rope.y; }
      if (sim.hook) { // boş atış: ip dururken ikinci, ince bir kanca çizgisi
        ctx.save(); ctx.strokeStyle = 'rgba(234,223,196,0.55)'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.moveTo(p.x, p.y - 2); ctx.lineTo(sim.hook.x, sim.hook.y); ctx.stroke(); ctx.restore();
      }
    } else if (sim.hook) { tx = sim.hook.x; ty = sim.hook.y; }
    if (tx === null) return;
    if (sim.rope && sim.rope.kind === 'anchor') ipSon = { x: tx, y: ty }; // v0.99.72: bırakılınca şaklama ve titreme buradan
    ctx.strokeStyle = ipBoya(ctx, look().ip, tx, ty, p.x, p.y - 2); ctx.lineWidth = 2; ctx.lineCap = 'round';
    var ipD = fh ? firlatIpDalga(lastT) : 0;
    ctx.beginPath(); ctx.moveTo(p.x, p.y - 2);
    if (ipD > 0) { // v0.99.72 deneme: ip şaklaması (sönen dalga)
      var ddx = tx - p.x, ddy = ty - p.y + 2, dL = Math.hypot(ddx, ddy) || 1, nx = -ddy / dL, ny = ddx / dL;
      for (var di = 1; di <= 12; di++) { var u = di / 12, w = Math.sin(u * Math.PI * 3 - (1 - ipD) * 9) * Math.sin(u * Math.PI) * 9 * ipD; ctx.lineTo(p.x + ddx * u + nx * w, p.y - 2 + ddy * u + ny * w); }
    } else ctx.lineTo(tx, ty);
    ctx.stroke();
    if (KK && KK.ipSus) KK.ipSus(ctx, look().ipSekil, tx, ty, p.x, p.y - 2, 2); // sezon ipinin süsü (Sarmaşık yaprakları)
    if (sim.hook) {
      var a = Math.atan2(sim.hook.dy, sim.hook.dx);
      ctx.save(); ctx.translate(tx, ty);
      kancaCiz(ctx, look().kanca, null, a);
      ctx.restore();
    }
  }

  // Akıntı sütunu (v0.71): yukarı esen hava. Akış sürerken (x2+) parlak ve hızlı akan çizgiler; akış yokken sönük ve yavaş.
  var COL_AKINTI = '150,210,255';
  function drawAkintilar(t, vh) {
    var L = sim.akintilar; if (!L || !L.length) return;
    var acik = sim.status === 'play' && sim.combo >= 2;
    for (var i = 0; i < L.length; i++) {
      var a = L[i]; if (a.y > cam + vh + 20 || a.y + a.h < cam - 20) continue;
      ctx.save();
      var g = ctx.createLinearGradient(0, a.y, 0, a.y + a.h), al = acik ? 0.17 : 0.06;
      g.addColorStop(0, 'rgba(' + COL_AKINTI + ',0)'); g.addColorStop(0.15, 'rgba(' + COL_AKINTI + ',' + al + ')');
      g.addColorStop(0.85, 'rgba(' + COL_AKINTI + ',' + al + ')'); g.addColorStop(1, 'rgba(' + COL_AKINTI + ',0)');
      ctx.fillStyle = g; ctx.fillRect(a.x, a.y, a.w, a.h);
      // yukarı akan çizgiler
      var hiz = acik ? 0.42 : 0.08, n = 7;
      ctx.strokeStyle = 'rgba(' + COL_AKINTI + ',' + (acik ? 0.55 : 0.18) + ')'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
      for (var k = 0; k < n; k++) {
        var x = a.x + (k + 0.5) * a.w / n + (reduceMotion ? 0 : Math.sin(t / 500 + k * 1.7) * 3);
        var y = a.y + a.h - ((t * hiz + k * 97) % a.h), uz = acik ? 22 : 12;
        if (y - uz < a.y) continue;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - uz); ctx.stroke();
      }
      // kenarlar
      ctx.strokeStyle = 'rgba(' + COL_AKINTI + ',' + (acik ? 0.3 : 0.1) + ')'; ctx.lineWidth = 1; ctx.setLineDash([6, 8]);
      ctx.beginPath(); ctx.moveTo(a.x, a.y + 20); ctx.lineTo(a.x, a.y + a.h - 20); ctx.moveTo(a.x + a.w, a.y + 20); ctx.lineTo(a.x + a.w, a.y + a.h - 20); ctx.stroke();
      ctx.restore();
    }
  }
  // Döner çark (v0.70): göbek, demir kollar ve soluk çember; dönüş yönünü gösteren küçük ok. Halka yükselirken parlar
  // (o an bırakırsan çark seni fırlatır): doğru anın ipucu.
  var COL_CARK = '143,211,199';
  function drawCarklar(t, vh) {
    var gor = {};
    for (var i = 0; i < sim.rings.length; i++) {
      var r = sim.rings[i]; if (!r.cark) continue;
      var c = r.cark, key = c.cx + ',' + c.cy;
      if (c.cy < cam - 90 || c.cy > cam + vh + 90) continue;
      ctx.strokeStyle = 'rgba(70,80,78,0.95)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(c.cx, c.cy); ctx.lineTo(r.x, r.y); ctx.stroke();
      if (gor[key]) continue; gor[key] = 1;
      ctx.save();
      ctx.strokeStyle = 'rgba(' + COL_CARK + ',0.22)'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 6]);
      ctx.beginPath(); ctx.arc(c.cx, c.cy, CFG.CARK_R, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#2a302f'; ctx.beginPath(); ctx.arc(c.cx, c.cy, 8, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(' + COL_CARK + ',0.9)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(c.cx, c.cy, 8, 0, Math.PI * 2); ctx.stroke();
      // yön oku: göbeğin çevresinde dönen kısa yay
      var a0 = c.a0 + c.w * sim.t, yon = c.w > 0 ? 1 : -1, ar = 15;
      ctx.strokeStyle = 'rgba(' + COL_CARK + ',0.7)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(c.cx, c.cy, ar, a0 + 0.5 * yon, a0 + 1.6 * yon, yon < 0); ctx.stroke();
      var ua = a0 + 1.6 * yon, ux = c.cx + ar * Math.cos(ua), uy = c.cy + ar * Math.sin(ua), tx = -Math.sin(ua) * yon, ty = Math.cos(ua) * yon;
      ctx.beginPath(); ctx.moveTo(ux + tx * 4, uy + ty * 4); ctx.lineTo(ux - ty * 3 - tx * 2, uy + tx * 3 - ty * 2); ctx.lineTo(ux + ty * 3 - tx * 2, uy - tx * 3 - ty * 2); ctx.closePath();
      ctx.fillStyle = 'rgba(' + COL_CARK + ',0.7)'; ctx.fill();
      ctx.restore();
    }
  }
  function drawCarkHalka(r) {
    var c = r.cark, vy = CFG.CARK_R * c.w * Math.cos(c.a0 + c.w * sim.t), pay = -vy / (CFG.CARK_R * Math.abs(c.w));
    ctx.save();
    if (pay > 0.15) parilti(r.x, r.y, 20, COL_CARK, 0.45 * pay);
    ctx.strokeStyle = 'rgba(' + COL_CARK + ',' + (0.55 + 0.4 * Math.max(0, pay)).toFixed(3) + ')'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(r.x, r.y, CFG.RING_R + 2, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
  // Kor halka (v0.69): kızıl, titreyen ışıkla çizilir; tutununca çevresinde azalan süre yayı (1,5 sn), bitince söner (gri)
  // ve soğuma süresince kanca tutmaz; sonra yeniden kızarır.
  function drawKorHalka(r, t) {
    var x = r.x, y = r.y, soguma = r.korSon != null ? (sim.t - r.korSon) / CFG.KOR_SOGUK : 9;
    var fl = reduceMotion ? 1 : 0.85 + 0.1 * Math.sin(t / 90 + x) + 0.05 * Math.sin(t / 31 + y);
    ctx.save();
    if (soguma < 1) { // sönük: kül rengi, yavaşça yeniden kızarır
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(110,104,98,0.95)';
      ctx.beginPath(); ctx.arc(x, y, CFG.RING_R - 1, 0, Math.PI * 2); ctx.stroke();
      if (soguma > 0.6) { ctx.globalAlpha = (soguma - 0.6) / 0.4; ctx.strokeStyle = '#ff6a3a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, CFG.RING_R - 1, 0, Math.PI * 2); ctx.stroke(); }
      ctx.restore(); return;
    }
    var rp = sim.rope, bende = rp && rp.ref === r && rp.korBas != null, k = bende ? Math.max(0, 1 - (sim.t - rp.korBas) / CFG.KOR_SN) : 1;
    var sicak = bende ? 1 - k : 0, yan = bende && k < 0.3 && !reduceMotion ? (Math.sin(t / 45) > 0 ? 1 : 0.55) : 1;
    parilti(x, y, 22 + 10 * sicak, '255,' + Math.round(110 - 40 * sicak) + ',50', (0.32 + 0.3 * sicak) * fl * yan);
    ctx.lineWidth = 2.6; ctx.strokeStyle = 'rgba(255,' + Math.round(106 - 50 * sicak) + ',58,' + (0.95 * yan).toFixed(3) + ')';
    ctx.beginPath(); ctx.arc(x, y, CFG.RING_R - 1, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,214,150,' + (0.7 * fl).toFixed(3) + ')'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(x, y, CFG.RING_R - 1, -2.4, -1.2); ctx.stroke();
    if (bende) { // kalan süre: halkanın çevresinde azalan yay
      ctx.lineWidth = 2.5; ctx.lineCap = 'round'; ctx.strokeStyle = k < 0.3 ? '#ff4a2a' : '#ffb347';
      ctx.beginPath(); ctx.arc(x, y, CFG.RING_R + 5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); ctx.stroke();
    }
    ctx.restore();
  }
  // Tutunma vurgusu (v0.67): tutunulan halka bir an parlar, hafifçe titrer ve dışa bir ışık halkası yayar.
  function drawVurgu(t) {
    if (!vurgu) return;
    if (HIS) return drawTutun(t);
    var e = (t - vurgu.t0) / 1000, D = 0.38;
    if (e > D || e < 0) { vurgu = null; return; }
    var k = 1 - e / D, x = vurgu.rp ? vurgu.rp.x : vurgu.x, y = vurgu.rp ? vurgu.rp.y : vurgu.y;
    if (!reduceMotion) x += Math.sin(e * 70) * 1.6 * k;
    ctx.save();
    ctx.globalAlpha = 0.85 * k; ctx.lineWidth = 3; ctx.strokeStyle = vurgu.ahsap ? '#ffe2b0' : '#fff2d6';
    ctx.beginPath(); ctx.arc(x, y, CFG.RING_R - 1, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 0.5 * k; ctx.lineWidth = 2; ctx.strokeStyle = '#ffd9a0';
    ctx.beginPath(); ctx.arc(x, y, CFG.RING_R + 3 + (1 - k) * 22, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
  // Görev 101-G: kısa parlama (70 ms tam, 50 ms'de söner) ve tek ince çember (120 ms, 1,25 px); titreme yok. Hareket azaltmada yalnız parlama.
  function drawTutun(t) {
    var e = t - vurgu.t0; if (e > 120 || e < 0) { vurgu = null; return; }
    var x = vurgu.rp ? vurgu.rp.x : vurgu.x, y = vurgu.rp ? vurgu.rp.y : vurgu.y, k = e / 120;
    ctx.save();
    ctx.globalAlpha = 0.8 * (e < 70 ? 1 : 1 - (e - 70) / 50); ctx.lineWidth = 2.5; ctx.strokeStyle = vurgu.ahsap ? '#ffe2b0' : '#fff2d6';
    ctx.beginPath(); ctx.arc(x, y, CFG.RING_R - 1, 0, Math.PI * 2); ctx.stroke();
    if (!reduceMotion) {
      ctx.globalAlpha = 0.4 * (1 - k); ctx.lineWidth = 1.25; ctx.strokeStyle = akisCember && akisCember.t === vurgu.t0 ? akisCember.c : '#ffd9a0';
      ctx.beginPath(); ctx.arc(x, y, CFG.RING_R + 3 + (1 - (1 - k) * (1 - k)) * 11, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }
  // ---------- hız görünümü (Görev 100-D ve 101-G; ?his=0 bugünkü hâl) ----------
  // Tek ölçü: hk (0 yavaş … 1 hızlı, yumuşatılmış). İz ve atkı uçları hızla uzar, yavaşlayınca toplanır; akış 3'ten başlayarak arkada dört
  // ince çizgi, akış bozulunca söner. Yalnız çizim: gövde, kamera ve fizik aynı. Hareket azaltmada iz sabit boyda, uç ve çizgi yok.
  var HIS = !/[?&]his=0(&|$)/.test(location.search); // ?his=0: iki çember, uzun parlama ve tutunma titremesi geri gelir
  var akisCember = null;
  var hk = 0, hkX = 0, hkY = 0, cizgiA = 0, HIZ_ALT = 350, HIZ_UST = 1150, IZ_ADIM = 1000 / 60;
  function hizGuncelle(dt) {
    var p = sim.p, vx = (p.x - p.px) / CFG.DT, vy = (p.y - p.py) / CFG.DT, v = Math.hypot(vx, vy), q = 1 - Math.exp(-dt * 9), oyna = sim.status === 'play' && !reduceMotion;
    hk += ((oyna ? Math.min(1, Math.max(0, (v - HIZ_ALT) / (HIZ_UST - HIZ_ALT))) : 0) - hk) * q;
    if (v > 1) { hkX += (vx / v - hkX) * q; hkY += (vy / v - hkY) * q; }
    cizgiA += ((oyna && sim.combo >= 3 ? 1 : 0) - cizgiA) * (1 - Math.exp(-dt * 10));
  }
  function hizSifirla() { hk = 0; hkX = 0; hkY = 0; cizgiA = 0; }
  function drawHizCizgi() {
    var g = cizgiA * hk; if (g < 0.05 || hizIz > 0 || komboKal > 0) return; // hız halkasının ve kombonun kendi izi varken yinelenmez
    var p = sim.p, n = Math.hypot(hkX, hkY) || 1, ux = hkX / n, uy = hkY / n;
    ctx.save(); ctx.globalAlpha = 0.3 * g; ctx.lineWidth = 1.4; ctx.lineCap = 'round'; ctx.strokeStyle = '#ffe9c4'; ctx.beginPath();
    for (var i = 0; i < 4; i++) {
      var o = [-21, -13, 13, 21][i], b = CFG.R + (i % 3 ? 4 : 12), L = 12 + 20 * hk - (i % 3 ? 0 : 6), x = p.x - uy * o - ux * b, y = p.y + ux * o - uy * b;
      ctx.moveTo(x, y); ctx.lineTo(x - ux * L, y - uy * L);
    }
    ctx.stroke(); ctx.restore();
  }
  // İz noktaları zamana göre örneklenir (1/60 sn aralık): 120 Hz ekranda da aynı boy. Taban sayı eskisiyle aynı, hızla en çok 4 nokta uzar
  function izNoktalari(t, taban) {
    var N = taban + Math.round(4 * hk), L = [], j = 0;
    for (var i = 0; i < N; i++) {
      var h = t - i * IZ_ADIM; while (j < trail.length - 1 && trail[j + 1].t > h) j++;
      if (j >= trail.length - 1) { if (!i && trail.length) L.push(trail[0]); break; }
      var a = trail[j], b = trail[j + 1], k = a.t > b.t ? Math.min(1, Math.max(0, (a.t - h) / (a.t - b.t))) : 0;
      L.push({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k });
    }
    return L;
  }
  // Atkının iki ucu gövdenin arkasında: yavaşken gövdenin ardında saklı, hızlanınca geriye uzar. Pelerin, kanat ve ödül sırtlıklarında çizilmez
  function drawAtkiUc(t) {
    var g = look(); if (hk < 0.05 || (g.atkiSekil && g.atkiSekil !== 'atki')) return;
    var p = sim.p, n = Math.hypot(hkX, hkY) || 1, ux = -hkX / n, uy = -hkY / n, B = CFG.R * 0.8 + 17 * hk;
    ctx.fillStyle = scarfCol(t); ctx.strokeStyle = 'rgba(8,13,14,0.55)'; ctx.lineWidth = 1; ctx.lineJoin = 'round';
    for (var i = 0; i < 2; i++) {
      var s = i ? 1 : -1, L = B - i * 5, w = Math.sin(t * 0.016 + i * 1.7) * 2.6 * hk, x = p.x, y = p.y + 4, nx = -uy, ny = ux, y0 = s * 3, y1 = s * 5 + w;
      ctx.beginPath(); ctx.moveTo(x + nx * (y0 - 2.2), y + ny * (y0 - 2.2));
      ctx.quadraticCurveTo(x + ux * L * 0.55 + nx * (y0 - 2 - w * 0.5), y + uy * L * 0.55 + ny * (y0 - 2 - w * 0.5), x + ux * L + nx * (y1 - 1.6), y + uy * L + ny * (y1 - 1.6));
      ctx.lineTo(x + ux * L + nx * (y1 + 1.6), y + uy * L + ny * (y1 + 1.6));
      ctx.quadraticCurveTo(x + ux * L * 0.55 + nx * (y0 + 2 - w * 0.5), y + uy * L * 0.55 + ny * (y0 + 2 - w * 0.5), x + nx * (y0 + 2.2), y + ny * (y0 + 2.2));
      ctx.closePath(); ctx.stroke(); ctx.fill();
    }
  }
  // TAM bölgesi (v0.67): ip kısalırken halkaya doğru daralan altın bir çember; TAM penceresine girince halka parlar.
  // Yalnız gösterge: TAM kuralı motorda (engine.js → detach) aynı kalır.
  function drawTamBolge(t) {
    var rp = sim.rope;
    if (sim.status !== 'play' || !rp || rp.kind !== 'anchor' || rp.len0 == null) return;
    if (rp.len0 - CFG.MIN_LEN < CFG.TAM_SARIM) return; // bu tutunuşta TAM olamaz (halka çok yakın)
    var fark = rp.len - CFG.MIN_LEN; if (fark <= 0.5) return;
    var k = fark / CFG.TAM_PENCERE; if (k > 3) return;
    var icinde = k <= 1 && rp.len0 - rp.len >= CFG.TAM_SARIM;
    ctx.save();
    if (icinde) {
      var g = ctx.createRadialGradient(rp.x, rp.y, 2, rp.x, rp.y, CFG.RING_R + 14);
      g.addColorStop(0, 'rgba(255,211,106,0.45)'); g.addColorStop(1, 'rgba(255,211,106,0)');
      ctx.fillStyle = g; ctx.fillRect(rp.x - 26, rp.y - 26, 52, 52);
      ctx.globalAlpha = 0.95; ctx.lineWidth = 3; ctx.strokeStyle = '#ffd36a';
      ctx.beginPath(); ctx.arc(rp.x, rp.y, CFG.RING_R + 4, 0, Math.PI * 2); ctx.stroke();
    } else if (k > 1) {
      ctx.globalAlpha = 0.18 + 0.35 * (3 - k) / 2; ctx.lineWidth = 2; ctx.strokeStyle = '#ffd36a';
      ctx.beginPath(); ctx.arc(rp.x, rp.y, CFG.RING_R + 4 + (k - 1) * 11, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }
  // Sıradaki hedefin ötesi (v0.67): asılıyken, gidilecek yukarı hedeften sonraki halka soluk ve kesik çizgiyle görünür.
  function drawOnizleme(L, R) {
    if (!sim.rope || sim.rope.kind !== 'anchor') return;
    var T = null;
    [L, R].forEach(function (m) { if (m && m.kind !== 'none' && m.y < sim.p.y - 20 && (!T || m.y < T.y)) T = m; });
    if (!T) return;
    var best = null, bd = 1e9;
    for (var i = 0; i < sim.rings.length; i++) {
      var r = sim.rings[i];
      if (r.kapi || r.gecit || r.cikis || r.y > T.y - 50 || r.y < T.y - 280 || Math.abs(r.x - T.x) > 220) continue;
      var d = Math.hypot(r.x - T.x, r.y - T.y); if (d < bd) { bd = d; best = r; }
    }
    if (!best) return;
    ctx.save(); ctx.globalAlpha = 0.28; ctx.strokeStyle = '#eadfc4'; ctx.lineWidth = 1.6; ctx.setLineDash([3, 4]);
    ctx.beginPath(); ctx.arc(best.x, best.y, CFG.RING_R + 6, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  // ---------- tatmin anları (v0.68) ----------
  // Kovaya varış: toplanan ateşböcekleri (en az 3 ışık) Çıra'dan kovaya akar; her biri varınca yükselen bir nota
  function kovaBasla() {
    var n = Math.min(12, 3 + E.fireflyCount(sim));
    anlar.kova = { t0: lastT };
    for (var i = 0; i < n; i++) anlar.akanlar.push({ x0: sim.p.x + (Math.random() - 0.5) * 36, y0: sim.p.y + (Math.random() - 0.5) * 30, yan: Math.random() < 0.5 ? -1 : 1, gec: 0.1 + i * 0.07, sure: 0.5 + Math.random() * 0.15, i: i, t0: lastT });
  }
  function drawAkanlar(t) {
    var L = anlar.akanlar, g = sim.goal; if (!L.length || !g) return;
    var gx = g.x, gy = g.y + 14;
    for (var i = L.length - 1; i >= 0; i--) {
      var a = L[i], e = (t - a.t0) / 1000 - a.gec, x, y;
      if (e < 0) { x = a.x0 + Math.sin(t / 120 + a.i) * 3; y = a.y0 + Math.cos(t / 140 + a.i) * 3; }
      else {
        var k = Math.min(1, e / a.sure), q = k * k * (3 - 2 * k), cx = (a.x0 + gx) / 2 + a.yan * 50, cy = Math.min(a.y0, gy) - 40;
        x = (1 - q) * (1 - q) * a.x0 + 2 * (1 - q) * q * cx + q * q * gx; y = (1 - q) * (1 - q) * a.y0 + 2 * (1 - q) * q * cy + q * q * gy;
        if (k >= 1) { L.splice(i, 1); tone(akisNota(2 + a.i) * 2, 0.14, 'sine', 0.04); burst(gx, gy, 3, COL.atesbocegi, 90, 0.3, -20); continue; }
      }
      parilti(x, y, 11, '232,242,124', 0.55);
      ctx.fillStyle = COL.atesbocegi; ctx.beginPath(); ctx.arc(x, y, 2.4, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Gün ışığı patlaması: kovadan ekrana yayılan sıcak ışık (ekran katmanı)
  function drawKovaIsigi(t) {
    if (!anlar.kova || !sim.goal) return;
    var e = (t - anlar.kova.t0) / 1000; if (e > 1.4) { anlar.kova = null; return; }
    var a = e < 0.18 ? e / 0.18 : Math.max(0, 1 - (e - 0.18) / 1.2);
    var S = K * DPR, gx = sim.goal.x * S, gy = (sim.goal.y - cam) * S, r = Math.max(40, canvas.height * (0.3 + 0.9 * Math.min(1, e / 0.6)));
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    var g = ctx.createRadialGradient(gx, gy, 0, gx, gy, r);
    g.addColorStop(0, 'rgba(255,246,214,' + (0.6 * a).toFixed(3) + ')'); g.addColorStop(0.4, 'rgba(255,226,160,' + (0.25 * a).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,226,160,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
  }
  // Fener yanması: fenerden dışa genişleyen sıcak halka; iki duvar boyunca yukarı ve aşağı akan ışık
  function drawDalga(t) {
    var L = anlar.dalga;
    for (var i = L.length - 1; i >= 0; i--) {
      var d = L[i], k = (t - d.t0) / 1000 / 1.1;
      if (k >= 1) { L.splice(i, 1); continue; }
      if (k < 0) continue;
      var a = (1 - k) * (1 - k), r = 30 + k * 520;
      ctx.save();
      ctx.strokeStyle = 'rgba(255,200,120,' + (0.35 * a).toFixed(3) + ')'; ctx.lineWidth = 3 + 12 * (1 - k);
      ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2); ctx.stroke();
      [10, CFG.W - 10].forEach(function (wx) { parilti(wx, d.y - r, 46, '255,200,120', 0.5 * a); parilti(wx, d.y + r, 46, '255,200,120', 0.35 * a); });
      ctx.restore();
    }
  }
  // Uzun akış: x10, x20, x30'da ekran kenarı ısınır (akış sürdükçe kalır, kopunca söner).
  // v0.99.19 (İstişare 10): Hikâye'de kademeler bölümün akış hedefine bağlı: hedefin yarısı, hedef, 1,5 katı
  function akisKademe(c) {
    if (I10 && mode === 'level' && def && def.flow) { var f = def.flow; return c >= Math.ceil(f * 1.5) ? 3 : c >= f ? 2 : c >= Math.ceil(f / 2) ? 1 : 0; }
    return c >= 30 ? 3 : c >= 20 ? 2 : c >= 10 ? 1 : 0;
  }
  function drawKenarIsi(t, dt) {
    var c = sim.status === 'play' ? sim.combo : 0, hedef = akisKademe(c);
    kenarIsi += (hedef - kenarIsi) * Math.min(1, dt * 3);
    if (kenarIsi < 0.03) return;
    var W = canvas.width, H = canvas.height, w = W * 0.16, pu = reduceMotion ? 1 : 0.85 + 0.15 * Math.sin(t / 180), a = Math.min(0.42, 0.13 * kenarIsi) * pu;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    var lg = ctx.createLinearGradient(0, 0, w, 0); lg.addColorStop(0, 'rgba(255,120,40,' + a.toFixed(3) + ')'); lg.addColorStop(1, 'rgba(255,120,40,0)');
    ctx.fillStyle = lg; ctx.fillRect(0, 0, w, H);
    var rg = ctx.createLinearGradient(W, 0, W - w, 0); rg.addColorStop(0, 'rgba(255,120,40,' + a.toFixed(3) + ')'); rg.addColorStop(1, 'rgba(255,120,40,0)');
    ctx.fillStyle = rg; ctx.fillRect(W - w, 0, w, H);
    var bg = ctx.createLinearGradient(0, H, 0, H - w); bg.addColorStop(0, 'rgba(255,150,60,' + (a * 0.8).toFixed(3) + ')'); bg.addColorStop(1, 'rgba(255,150,60,0)');
    ctx.fillStyle = bg; ctx.fillRect(0, H - w, W, w);
    ctx.restore();
  }
  // Kısa unvan yazısı (Isındın! / Yanıyorsun! / KOR!): ekranın üst üçte birinde büyüyüp söner
  function drawUnvan(t) {
    var u = anlar.unvan; if (!u) return;
    var e = (t - u.t0) / 1000, D = 1.3;
    if (e > D) { anlar.unvan = null; return; }
    if (e < 0) return;
    var s = reduceMotion ? 1 : e < 0.18 ? 0.6 + 0.5 * (e / 0.18) : e < 0.3 ? 1.1 - 0.1 * ((e - 0.18) / 0.12) : 1, a = e > D - 0.4 ? (D - e) / 0.4 : Math.min(1, e / 0.08);
    var S = K * DPR;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.translate(canvas.width / 2, canvas.height * 0.3); ctx.scale(s * S, s * S);
    ctx.globalAlpha = Math.max(0, a); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '800 34px "Baloo 2", system-ui, sans-serif';
    ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(40,16,6,0.8)'; ctx.strokeText(dl(u.m), 0, 0);
    ctx.fillStyle = u.renk || (u.m === 'KOR!' ? '#ffe08a' : '#ffb347'); ctx.fillText(dl(u.m), 0, 0);
    ctx.restore();
  }
  // Düşüş: kor yumuşakça söner; suya düştüyse buhar yükselir
  function drawSonme(t) {
    var d = anlar.sonme; if (!d) return;
    var e = (t - d.t0) / 1000, k = Math.min(1, e / 0.7);
    if (d.su && !reduceMotion && e < 0.9 && t - d.buhar > 70) {
      d.buhar = t;
      parts.push({ x: d.x + (Math.random() - 0.5) * 14, y: d.y - 4, vx: (Math.random() - 0.5) * 20, vy: -40 - Math.random() * 30, g: -10, r: 2.2 + Math.random() * 2, life: 0.7, max: 0.7, color: 'rgba(214,226,224,0.55)' });
    }
    if (k >= 1) return;
    ctx.save(); ctx.globalAlpha = 1 - k * 0.9;
    ctx.translate(d.x, d.y + (d.su ? k * 6 : 0)); ctx.scale(1 - 0.5 * k, 1 - 0.5 * k);
    if (KK) KK.ciz(ctx, 0, 0, CFG.R, t / 1000, look(), null, 'govde'); else korCiz(ctx, 0, 0, CFG.R, t / 1000, look().govde || COL.kahraman, look().govde2 || COL.kahramanKoyu);
    ctx.globalAlpha = k * 0.7; ctx.fillStyle = '#3a3a36'; ctx.beginPath(); ctx.arc(0, 0, CFG.R, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // Asılıyken elin ne kadar dayanacağı: oyuncunun çevresinde azalan yay.
  function drawGrip() {
    if (!isFinite(sim.grip)) return; // bölümlerde el kaymaz
    if (!sim.rope || sim.rope.kind !== 'anchor' || sim.hang <= 0) return;
    var left = Math.max(0, 1 - sim.hang / sim.grip);
    ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.beginPath(); ctx.arc(sim.p.x, sim.p.y, CFG.R + 6, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = left < 0.35 ? COL.kahraman : COL.gok;
    ctx.beginPath(); ctx.arc(sim.p.x, sim.p.y, CFG.R + 6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * left); ctx.stroke();
  }

  // Alevlenme (akış x5 / x10 / x15): Çıra'nın etrafında titreyen alev; basamak büyüdükçe büyür ve sararır
  var ALEV_AD = ['ALEV!', 'ALEV x2!', 'TAM ALEV!']; // basamaklar: akış içinde 2, 4, 7 TAM
  // Alev rengi Dolap'tan (v0.53): taban renk 1. basamak, uç renk 3. basamak (TAM ALEV), 2. basamak ikisinin ortası
  function alevTon(a, r1, r2) { return rgbS(karis(hexRgb(r1) || [255, 154, 60], hexRgb(r2) || [255, 224, 138], (a - 1) / 2)); }
  function alevRenk(a) { return alevTon(a, look().alev, look().alev2); }
  // v0.99.24 (Törehan 01/12): oyunda alev daha büyük ve büyüyerek gelir. alevBoy: tutuşunca 0'dan basamağa doğru büyür,
  // alevliyken her akış tutunuşuyla biraz daha büyür; en çok ALEV_MAX (basamak 3 + 1). Alev sönünce küçülerek kaybolur.
  var alevBoy = 0, alevBasCombo = 0, alevSonT = 0, ALEV_MAX = 4;
  function drawAlev(p, t, a) {
    var dtA = Math.min(0.05, Math.max(0, (t - (alevSonT || t)) / 1000)); alevSonT = t;
    var hedef = a ? Math.min(ALEV_MAX, a + Math.min(1, Math.max(0, sim.combo - alevBasCombo) / 12)) : 0;
    alevBoy += (hedef - alevBoy) * Math.min(1, dtA * (hedef > alevBoy ? 3.5 : 6));
    if (alevBoy < 0.05) return;
    alevCiz(ctx, p.x, p.y, CFG.R, t, alevBoy, look().alev, look().alev2, true);
    if (!reduceMotion && a && Math.random() < dtA * (3 + 3 * alevBoy)) burst(p.x + (Math.random() - 0.5) * CFG.R * 1.6, p.y - CFG.R * 0.6, 1, Math.random() < 0.5 ? '#fff0b0' : alevRenk(Math.min(3, a)), 50, 0.6, -150);
  }
  // v0.99.28 (Törehan 01/12: "yanma çok png gözüküyor, etrafı saran bir alev olmalı, alt kısım dümdüz olmasın"):
  // oyunda alev Çıra'yı her yandan saran bir zarf. Kutupsal çizim: aşağıda gövdeyi yuvarlak saran ince bir kenar,
  // yukarı doğru dillere ayrılır; dillerin sayısı, boyu ve yeri zamanla dalgalanır (sabit resim gibi durmaz).
  // Üç katman: dış (taban renk), orta (ara renk), iç çekirdek (sarı-beyaz). Çıra önde çizilir.
  function alevKatman(c, x, y, rr, L, t, faz, dilSay) {
    var N = 72;
    c.beginPath();
    for (var i = 0; i <= N; i++) {
      var f = -Math.PI + (i / N) * Math.PI * 2;                 // 0 = yukarı, ±π = aşağı
      var yuk = Math.max(0, Math.cos(f)), yan = Math.pow(yuk, 1.3);
      var dil = 0.55 + 0.45 * Math.abs(Math.sin(f * dilSay * 0.5 + t / 140 + faz));   // dil dişleri
      var tit = 0.82 + 0.18 * Math.sin(t / 55 + f * 7 + faz) * Math.sin(t / 97 + f * 3 - faz); // titreme (açıya bağlı, yumuşak)
      var kenar = rr * (1 + 0.05 * Math.sin(t / 70 + f * 4 + faz) + 0.03 * Math.sin(t / 43 - f * 6));  // altta da yumuşak kıpırdar
      var rad = kenar + L * yan * dil * tit;
      var sal = Math.sin(t / 260 + faz) * L * 0.08 * yan;      // dil uçları hafifçe sallanır
      var px = x + Math.sin(f) * rad + sal, py = y - Math.cos(f) * rad;
      if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.closePath(); c.fill();
  }
  function alevZarf(c, x, y, R, t, a, r1, r2) {
    var ar = Math.min(3, Math.max(1, a)), L = R * (0.9 + 0.55 * a);
    c.save(); c.lineJoin = 'round';
    c.fillStyle = alevTon(1, r1, r2); c.globalAlpha = 0.62;
    alevKatman(c, x, y, R * (1.28 + 0.06 * a), L, t, 0, 5 + Math.round(a));
    c.fillStyle = alevTon(Math.min(3, ar + 0.6), r1, r2); c.globalAlpha = 0.72;
    alevKatman(c, x, y + R * 0.05, R * (1.12 + 0.04 * a), L * 0.72, t * 1.15, 1.7, 4 + Math.round(a));
    c.fillStyle = 'rgba(255,246,205,1)'; c.globalAlpha = Math.min(0.75, 0.3 + 0.12 * a);
    alevKatman(c, x, y + R * 0.1, R * 0.95, L * 0.45, t * 1.3, 3.1, 3);
    c.restore();
  }
  function alevCiz(c, x, y, R, t, a, r1, r2, oyun) {
    var taban = hexRgb(r1) || [255, 154, 60], k1 = R / CFG.R, ar = Math.min(3, Math.max(1, a)); // renk 1–3 arası
    var r = oyun ? R * (2.1 + 0.75 * a) : R * (1.7 + 0.45 * a), fl = 0.85 + 0.15 * Math.sin(t / 60);
    var g = c.createRadialGradient(x, y, R * 0.6, x, y, r * fl);
    g.addColorStop(0, rgbS(taban, Math.min(0.75, (oyun ? 0.42 : 0.35) + 0.12 * a))); g.addColorStop(1, rgbS(taban, 0));
    c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
    // yukarı kıvrılan alev dilleri (oyunda daha uzun, geniş ve dolgun)
    c.fillStyle = alevTon(ar, r1, r2);
    if (oyun) { alevZarf(c, x, y, R, t, a, r1, r2); c.globalAlpha = 1; return; }
    // Dolap önizlemesi: yukarı kıvrılan alev dilleri (eski çizim)
    var gen = 4, boy = 0.9 + 0.35 * a;
    for (var k = 0; k < 3 + a; k++) {
      var ph = t / 90 + k * 2.1, ox = Math.sin(ph) * R * 0.7, h = R * boy * (0.7 + 0.3 * Math.sin(ph * 1.7));
      c.globalAlpha = 0.55;
      c.beginPath(); c.moveTo(x + ox - gen * k1, y - R * 0.5); c.quadraticCurveTo(x + ox + Math.sin(ph * 2) * gen * k1, y - R * 0.5 - h * 0.6, x + ox, y - R * 0.5 - h);
      c.quadraticCurveTo(x + ox + gen * 0.5 * k1, y - R * 0.5 - h * 0.4, x + ox + gen * k1, y - R * 0.5); c.closePath(); c.fill();
    }
    c.globalAlpha = 1;
  }


  // ---------- Güçlendirmeler (İstişare 2): yoldaki küreler, Çıra'nın çevresindeki etki, simgeler ----------
  var GUC = {
    kalkan: { ad: 'Kalkan', renk: '127,214,255' },
    fener: { ad: 'Fener', renk: '255,211,106' },
    kanat: { ad: 'Kanat', renk: '200,240,255' }
  };
  function gucSimge(c, tur, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.lineWidth = 1.6; c.lineJoin = 'round'; c.lineCap = 'round';
    if (tur === 'kalkan') {
      c.fillStyle = 'rgba(127,214,255,.35)'; c.strokeStyle = '#bfeaff';
      c.beginPath(); c.moveTo(0, -6); c.lineTo(5, -4); c.lineTo(4.5, 1.5); c.quadraticCurveTo(3, 5, 0, 6.5); c.quadraticCurveTo(-3, 5, -4.5, 1.5); c.lineTo(-5, -4); c.closePath(); c.fill(); c.stroke();
    } else if (tur === 'fener') {
      c.fillStyle = '#2b2118'; c.fillRect(-4, -5, 8, 10); c.fillStyle = '#ffd36a'; c.fillRect(-2.5, -3, 5, 6);
      c.fillStyle = '#2b2118'; c.fillRect(-5, -6.5, 10, 2); c.fillRect(-5, 4.5, 10, 2);
    } else {
      c.fillStyle = 'rgba(220,245,255,.9)';
      c.beginPath(); c.moveTo(-1, 3); c.quadraticCurveTo(-7, 1, -7, -5); c.quadraticCurveTo(-4, -2, -1, -2); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(1, 3); c.quadraticCurveTo(7, 1, 7, -5); c.quadraticCurveTo(4, -2, 1, -2); c.closePath(); c.fill();
    }
    c.restore();
  }
  function drawGucler(t) {
    if (!sim.gucler || !sim.gucler.length) return;
    var vh = viewH / K;
    for (var i = 0; i < sim.gucler.length; i++) {
      var g = sim.gucler[i];
      if (g.got || g.y < cam - 30 || g.y > cam + vh + 30) continue;
      var y = g.y + Math.sin(t / 420 + g.x) * 3, R = GUC[g.tur].renk, a = 0.75 + 0.25 * Math.sin(t / 240 + g.y);
      var gr = ctx.createRadialGradient(g.x, y, 0, g.x, y, 24);
      gr.addColorStop(0, 'rgba(' + R + ',' + (0.45 * a) + ')'); gr.addColorStop(1, 'rgba(' + R + ',0)');
      ctx.fillStyle = gr; ctx.fillRect(g.x - 24, y - 24, 48, 48);
      ctx.fillStyle = 'rgba(14,20,22,.85)'; ctx.beginPath(); ctx.arc(g.x, y, 11, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(' + R + ',' + (0.9 * a) + ')'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(g.x, y, 11, 0, Math.PI * 2); ctx.stroke();
      gucSimge(ctx, g.tur, g.x, y, 1);
    }
  }
  // Etkin güçlendirmeler: oyun alanının sol üst köşesinde simge + kalan süre halkası (kalkan: dolu halka, taşınır)
  function drawGucHud() {
    var gu = sim.guc; if (!gu || (!gu.kalkan && !(gu.fener > 0) && !(gu.kanat > 0))) { gucHudY = null; return; }
    var liste = [];
    if (gu.kanat > 0) liste.push(['kanat', gu.kanat / CFG.GUC_KANAT]);
    if (gu.fener > 0) liste.push(['fener', gu.fener / CFG.GUC_FENER]);
    if (gu.kalkan) liste.push(['kalkan', 1]);
    ctx.save(); ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    if (O4) { gucHudO4(liste); ctx.restore(); return; }
    for (var i = 0; i < liste.length; i++) {
      var x = 22 + i * 34, y = 22, R = GUC[liste[i][0]].renk;
      ctx.fillStyle = 'rgba(14,20,22,.78)'; ctx.beginPath(); ctx.arc(x, y, 14, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(' + R + ',.25)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 14, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgb(' + R + ')'; ctx.beginPath(); ctx.arc(x, y, 14, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * liste[i][1]); ctx.stroke();
      gucSimge(ctx, liste[i][0], x, y, 1.15);
    }
    ctx.restore();
  }
  // v0.99.85 (görsel dil, Aşama 4 sonrası): güç göstergesi HUD'un hap dilinde. Rozet satırının altında solda (eskisi rozetlerin
  // üstüne biniyordu), 32 px koyu daire, 2 px koyu kontur, kalan süre güç renginde yay. Süre ve mantık aynı, yalnız çizim.
  var gucHudY = null;
  function gucHudO4(liste) {
    if (gucHudY == null) { var cr = canvas.getBoundingClientRect(), rb = 0; ['cipler', 'hudHedef'].forEach(function (id) { var el = $(id); if (el && !el.hidden && el.offsetParent) rb = Math.max(rb, el.getBoundingClientRect().bottom); }); gucHudY = Math.max(56, Math.round(rb - cr.top) + 24); }
    for (var i = 0; i < liste.length; i++) {
      var x = 28 + i * 40, y = gucHudY, R = GUC[liste[i][0]].renk, o = liste[i][1];
      ctx.fillStyle = 'rgba(26,20,48,.86)'; ctx.beginPath(); ctx.arc(x, y, 16, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#0b0714'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 17, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,.14)'; ctx.beginPath(); ctx.arc(x, y, 12.5, 0, Math.PI * 2); ctx.stroke();
      ctx.lineCap = 'round'; ctx.strokeStyle = 'rgb(' + R + ')'; ctx.beginPath(); ctx.arc(x, y, 12.5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.02, o)); ctx.stroke(); ctx.lineCap = 'butt';
      gucSimge(ctx, liste[i][0], x, y, 1.05);
    }
  }
  // Çıra'nın çevresinde etkin güçlendirmenin görüntüsü (gövdenin arkasında çizilir)
  function drawGucEtki(p, t) {
    var gu = sim.guc; if (!gu) return;
    if (gu.fener > 0) {
      var fa = Math.min(1, gu.fener / 1.5) * (0.12 + 0.05 * Math.sin(t / 200));
      ctx.strokeStyle = 'rgba(255,211,106,' + fa.toFixed(3) + ')'; ctx.lineWidth = 2; ctx.setLineDash([4, 8]);
      ctx.beginPath(); ctx.arc(p.x, p.y, CFG.GUC_FENER_R, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      var fg = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 60);
      fg.addColorStop(0, 'rgba(255,211,106,0.18)'); fg.addColorStop(1, 'rgba(255,211,106,0)');
      ctx.fillStyle = fg; ctx.fillRect(p.x - 60, p.y - 60, 120, 120);
    }
    if (gu.kanat > 0) {
      var ac = Math.sin(t / 70) * 0.5;
      ctx.fillStyle = 'rgba(220,245,255,.85)';
      for (var sgn = -1; sgn <= 1; sgn += 2) {
        ctx.save(); ctx.translate(p.x + sgn * CFG.R * 0.8, p.y - 2); ctx.rotate(sgn * (0.4 + ac)); ctx.scale(sgn, 1);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(14, -2, 20, -14); ctx.quadraticCurveTo(10, -8, 2, -6); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
    }
    if (gu.kalkan) {
      var ka = 0.35 + 0.1 * Math.sin(t / 300);
      ctx.strokeStyle = 'rgba(127,214,255,' + ka.toFixed(2) + ')'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(p.x, p.y, CFG.R + 8, 0, Math.PI * 2); ctx.stroke();
      var kg = ctx.createRadialGradient(p.x, p.y, CFG.R, p.x, p.y, CFG.R + 10);
      kg.addColorStop(0, 'rgba(127,214,255,0)'); kg.addColorStop(1, 'rgba(127,214,255,' + (ka * 0.4).toFixed(2) + ')');
      ctx.fillStyle = kg; ctx.beginPath(); ctx.arc(p.x, p.y, CFG.R + 10, 0, Math.PI * 2); ctx.fill();
    }
  }

  // ---------- Çıra: kor görünümü (oyun, menü, Dolap aynı çizimi kullanır) ----------
  // Gövde rengi (Dolap) korun tonunu verir: içi açık ve sıcak, kenarı koyu; kül çatlakları, nabız gibi atan
  // sıcak noktalar, tepede küçük bir alev ucu ve titreyen bir hale. c: tuval, (x, y) merkez, r yarıçap, t saniye.
  function hexRgb(h) {
    if (!h || h[0] !== '#') return null;
    var n = parseInt(h.length === 4 ? h[1] + h[1] + h[2] + h[2] + h[3] + h[3] : h.slice(1, 7), 16);
    return [n >> 16 & 255, n >> 8 & 255, n & 255];
  }
  function karis(a, b, k) { return [Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), Math.round(a[2] + (b[2] - a[2]) * k)]; }
  function rgbS(a, al) { return 'rgba(' + a[0] + ',' + a[1] + ',' + a[2] + ',' + (al == null ? 1 : al) + ')'; }
  function korCiz(c, x, y, r, t, renk1, renk2, sade) {
    var a1 = hexRgb(renk1) || [242, 106, 58], a2 = hexRgb(renk2) || [184, 64, 27];
    var ic = karis(a1, [255, 236, 170], 0.62), sicak = karis(a1, [255, 210, 120], 0.35);
    var fl = 0.85 + 0.1 * Math.sin(t * 9.1) + 0.05 * Math.sin(t * 23.7);
    // hale
    if (!sade) {
      var hg = c.createRadialGradient(x, y, r * 0.6, x, y, r * 2.3 * fl);
      hg.addColorStop(0, rgbS(sicak, 0.32)); hg.addColorStop(1, rgbS(sicak, 0));
      c.fillStyle = hg; c.fillRect(x - r * 2.4, y - r * 2.4, r * 4.8, r * 4.8);
    }
    // alev ucu (gövdenin arkasında, tepede)
    var fh = r * (1.05 + 0.22 * Math.sin(t * 7.3)), fw = r * 0.55, sw = Math.sin(t * 5.1) * r * 0.16;
    c.fillStyle = rgbS(karis(a1, [255, 190, 90], 0.5), 0.9);
    c.beginPath(); c.moveTo(x - fw, y - r * 0.55); c.quadraticCurveTo(x - fw * 0.6 + sw, y - r * 0.55 - fh * 0.7, x + sw * 1.6, y - r * 0.55 - fh);
    c.quadraticCurveTo(x + fw * 0.6 + sw, y - r * 0.55 - fh * 0.6, x + fw, y - r * 0.55); c.closePath(); c.fill();
    c.fillStyle = rgbS([255, 236, 170], 0.85);
    c.beginPath(); c.moveTo(x - fw * 0.45, y - r * 0.6); c.quadraticCurveTo(x + sw, y - r * 0.55 - fh * 0.55, x + sw * 1.3, y - r * 0.6 - fh * 0.62);
    c.quadraticCurveTo(x + fw * 0.3 + sw, y - r * 0.6 - fh * 0.3, x + fw * 0.45, y - r * 0.6); c.closePath(); c.fill();
    // gövde: içi parlak, kenarı koyu kor
    var kabuk = karis(a2, [28, 14, 10], 0.45);
    var g = c.createRadialGradient(x - r * 0.12, y - r * 0.15, r * 0.08, x, y, r * 1.02);
    g.addColorStop(0, rgbS(ic)); g.addColorStop(0.45, rgbS(a1)); g.addColorStop(0.85, rgbS(a2)); g.addColorStop(1, rgbS(kabuk));
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
    // ışıyan çatlaklar (korun içindeki ateş kabuğun yarıklarından görünür)
    c.save();
    if (!sade) { c.shadowColor = rgbS([255, 200, 110], 0.9); c.shadowBlur = r * 0.5; }
    c.strokeStyle = rgbS(karis(ic, [255, 250, 220], 0.4), 0.55 + 0.25 * fl); c.lineWidth = Math.max(0.9, r * 0.085); c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(x - r * 0.78, y + r * 0.1); c.lineTo(x - r * 0.45, y + r * 0.28); c.lineTo(x - r * 0.52, y + r * 0.6);
    c.moveTo(x + r * 0.82, y - r * 0.05); c.lineTo(x + r * 0.5, y + r * 0.12); c.lineTo(x + r * 0.58, y + r * 0.42);
    c.moveTo(x - r * 0.1, y + r * 0.92); c.lineTo(x + r * 0.08, y + r * 0.66);
    c.stroke();
    c.restore();
    // nabız gibi atan sıcak noktalar
    if (!sade) {
      var noktalar = [[-0.5, 0.42, 0], [0.55, 0.3, 2.1], [0.05, 0.78, 4.2]];
      for (var i = 0; i < noktalar.length; i++) {
        var q = noktalar[i], pa = 0.35 + 0.35 * Math.sin(t * 3.2 + q[2]);
        c.fillStyle = 'rgba(255,230,150,' + pa.toFixed(2) + ')';
        c.beginPath(); c.arc(x + q[0] * r, y + q[1] * r, r * 0.11, 0, Math.PI * 2); c.fill();
      }
    }
    // üstte ışık yansıması
    c.fillStyle = 'rgba(255,255,255,0.12)'; c.beginPath(); c.arc(x - r * 0.34, y - r * 0.4, r * 0.2, 0, Math.PI * 2); c.fill();
  }
  var kivilcimT = 0;
  function drawHero(t) {
    var p = sim.p, vx = p.x - p.px, vy = p.y - p.py;
    var sp = Math.sqrt(vx * vx + vy * vy);
    if (HIS) { trail.unshift({ x: p.x, y: p.y, t: t }); while (trail.length > 2 && t - trail[trail.length - 1].t > 260) trail.pop(); }
    else { trail.unshift({ x: p.x, y: p.y }); if (trail.length > (sim.alev ? 10 : 7)) trail.pop(); }
    var hot = sim.combo >= 2, alev = sim.alev || 0;
    drawGucEtki(p, t);
    if (kenarIsi > 0.05) parilti(p.x, p.y, CFG.R * (2.6 + kenarIsi), alev ? '255,170,80' : '255,211,106', 0.16 * kenarIsi); // uzun akışta alev büyür
    if (P2 && sim.tutus && sim.tutus.bas !== null) parilti(p.x, p.y, CFG.R * 2.9, '255,176,102', 0.3 * Math.min(1, (P2.AYAR.TUTUS_SN - (sim.t - sim.tutus.bas)) / 0.3 + 0.15)); // pilot 2: tutuşan Çıra'nın hâlesi biraz sıcak; süre dolarken söner
    if (alev || alevBoy > 0.05) drawAlev(p, t, alev);
    var yS = 1;
    if (anlar.yanma) { // fenerden dönüş: kor kıvılcımdan büyür
      var ye = (t - anlar.yanma.t0) / 1000 - 0.12;
      if (ye > 0.6) anlar.yanma = null;
      else if (ye < 0) yS = 0.2;
      else { var yk = Math.min(1, ye / 0.4), c1 = 1.70158; yS = Math.max(0.2, 1 + (c1 + 1) * Math.pow(yk - 1, 3) + c1 * Math.pow(yk - 1, 2)); parilti(p.x, p.y, CFG.R * (2 + 4 * yk), '255,200,120', 0.5 * (1 - yk)); }
    }
    var iz = trail, izT = sim.alev ? 10 : 7, izK = 0.55;
    if (HIS) { iz = izNoktalari(t, izT); izK = 0.55 * (izT - 1) / Math.max(izT - 1, iz.length - 1); } // uzayan iz aynı incelikte biter
    if (iz.length > 2) {
      ctx.strokeStyle = alev ? alevRenk(alev) : hot ? COL.atesbocegi : trailCol(t); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (var i = 1; i < iz.length; i++) {
        ctx.lineWidth = (alev ? 6 + alev : hot ? 6 : 5) + (I10 ? Math.min(1.5, kenarIsi * 0.75) : 0) - i * izK; // v0.99.19: akış kademesiyle iz kalınlaşır
        if (ctx.lineWidth <= 0) break;
        ctx.beginPath(); ctx.moveTo(iz[i - 1].x, iz[i - 1].y + 3); ctx.lineTo(iz[i].x, iz[i].y + 3 + i * 0.6); ctx.stroke();
      }
    }
    if (HIS && yS > 0.5) drawAtkiUc(t);
    var st = Math.min(0.25, sp / 40), ang = Math.atan2(vy, vx);
    var kirp = Math.floor(t / 2600) % 3 === 0 && t % 2600 < 110;
    if (KK && yS > 0.5) KK.ciz(ctx, p.x, p.y, CFG.R, t / 1000, look(), aim, 'arka'); // pelerin, kanat
    ctx.save(); ctx.translate(p.x, p.y);
    if (sp > 1) { ctx.rotate(ang); ctx.scale(1 + st, 1 - st * 0.6); ctx.rotate(-ang); }
    if (ezil) { // tutunma anı: ipe doğru esneyip yaylanarak oturur
      var ee = (t - ezil.t0) / 1000;
      if (ee > 0.4 || ee < 0) ezil = null;
      else { var kz = Math.exp(-ee * 9) * Math.cos(ee * 26) * 0.26; ctx.rotate(ezil.ang); ctx.scale(1 + kz, 1 - kz * 0.75); ctx.rotate(-ezil.ang); }
    }
    if (yS !== 1) ctx.scale(yS, yS);
    var fo = fh ? firlatOlcek(t) : null; if (fo) ctx.scale(fo[0], fo[1]); // v0.99.72 deneme: çömel-geril (gövde)
    if (KK) KK.ciz(ctx, 0, 0, CFG.R, t / 1000, look(), aim, 'govde');
    else korCiz(ctx, 0, 0, CFG.R, t / 1000, look().govde || COL.kahraman, look().govde2 || COL.kahramanKoyu);
    ctx.restore();
    // ara ara yükselen kıvılcım (hareket azaltma açıksa yok)
    if (!reduceMotion && t - kivilcimT > (sp > 3 ? 90 : 220)) {
      kivilcimT = t;
      parts.push({ x: p.x + (Math.random() - 0.5) * CFG.R, y: p.y - CFG.R * 0.6, vx: (Math.random() - 0.5) * 30 - vx * 4, vy: -50 - Math.random() * 40, g: -20, r: 1 + Math.random() * 0.9, life: 0.6, max: 0.6, color: Math.random() < 0.5 ? '#ffd36a' : '#ff9a3c' });
    }
    if (KK) { if (yS > 0.5) KK.ciz(ctx, p.x, p.y, CFG.R, t / 1000, look(), aim, 'ust', { kirp: kirp }); return; } // atkı, göz, yüz, baş
    ctx.fillStyle = scarfCol(t); ctx.fillRect(p.x - 8, p.y + 2, 16, 4);
    var lx = aim.x, ly = aim.y;
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(p.x + lx * 3, p.y - 2 + ly * 2, 4.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1a1210';
    ctx.beginPath(); ctx.arc(p.x + lx * 5, p.y - 2 + ly * 3.4, 2, 0, Math.PI * 2); ctx.fill();
    if (kirp) { ctx.fillStyle = look().govde2 || COL.kahramanKoyu; ctx.fillRect(p.x + lx * 3 - 5, p.y - 7 + ly * 2, 10, 5); }
  }

  // Kanca 2 işareti: oyun ekranının dibinde küçük, sakin etiket (dokunuşu engellemez); açılışta sürümün yanında
  if (K2D) (function () {
    var im = $('kanca2Im'), ad = dl(window.KuyuGorunum && window.KuyuGorunum.yaris ? 'deneme: tırmanma yarışı' : H2 ? 'deneme: hız 2' : 'deneme: kanca 2'); if (im) { im.textContent = ad; im.hidden = false; }
    document.querySelectorAll('.ek-surum').forEach(function (e) { e.textContent += ' · ' + ad; });
  })();
  // Sol ve sağ dokunuşun kancayı nereye atacağı: sol hedef turkuaz, sağ hedef sarı halka ve ok.
  var COL_SOL = '#2fb3a6', COL_SAG = '#f2b23a';
  var K2_CIZGI_SON = 6; // Kanca 2: nişan çizgisi yalnız Hikâye'nin ilk 6 bölümünde ve derslerde
  var ISARET_HER = K2 && !!(window.KuyuGorunum && window.KuyuGorunum.isaret); // v0.99.199: halka işaretleri, × ve sıradaki halka önizlemesi her yerde (?isaret=0: çizgiyle birlikte)
  function nisanYardim() { return !K2 || (mode === 'level' && levelNo <= K2_CIZGI_SON) || dersYardim(); }
  // v0.99.112: öğretim derslerinde açık; son derste kuyunun yarısı geçilince kapanır (düşünce geri açılmaz)
  function dersYardim() {
    if (mode !== 'kapisma' || !kap || !kap.ders) return false;
    if (!kap.isaretBitti && sim.p.y <= sim.def.isaretY) kap.isaretBitti = true;
    return !kap.isaretBitti;
  }
  function drawAimMarkers(t) {
    if (sim.status !== 'play') return;
    var L = E.aim(sim, 0.25), R = E.aim(sim, 0.75);
    if (DNM) dnmIzle(L.bekle || L, R.bekle || R); // v0.99.86: gösterilen hedefin geçmişi (kapalı deneme nişan sayacı)
    if (nisanAcik() && nisanYardim()) nisanCizgi(L, R, t); // v0.99.87, v0.99.91 herkese açık: nişan çizgisi (işaretlerin altında)
    if (L.rescue || R.rescue) { drawRescueMarker(L.rescue ? L : R, t); return; }
    if (!nisanYardim() && !ISARET_HER) return;
    // bekleme koşulu sağlanıyorsa işaret, kancanın bekleyip atılacağı yukarı hedefi soluk gösterir (hemen değil, az sonra)
    var bL = !!L.bekle, bR = !!R.bekle;
    if (bL) L = L.bekle; if (bR) R = R.bekle;
    var same = L.kind !== 'none' && R.kind !== 'none' && Math.hypot(L.x - R.x, L.y - R.y) < 4;
    if (L.kind !== 'none') { if (bL) ctx.globalAlpha = 0.5; marker(L, COL_SOL, -1, t); ctx.globalAlpha = 1; } else emptySide(-1);
    if (R.kind !== 'none' && !same) { if (bR) ctx.globalAlpha = 0.5; marker(R, COL_SAG, 1, t); ctx.globalAlpha = 1; } else if (R.kind === 'none') emptySide(1);
    if (same) arrow(R.x, R.y, COL_SAG, 1);
    drawOnizleme(L, R);
  }
  // Nişan çizgisi (v0.99.87 deneme, v0.99.91 herkese açık, Görev 28): Çıra'dan o yanın hedefine ince çizgi (sol turkuaz, sağ sarı),
  // hedef yoksa çizgi yok. Çizgi boyunca renk geçişi (v0.99.89 ayar b, ncEgim): Çıra'nın yanında saydam, hedefin yanında 0,45.
  // Hedef değişince uç NC_GECIS ms'de yumuşakça kayar (hızlı uçuşta titremesin), beliren çizgi solarak gelir, çıkan söner.
  // Hareket azaltma (prefers-reduced-motion) açıksa kayma ve solma yok, çizgi doğrudan hedefe çizilir. Uç halkaya değmeden biter.
  // Aşağı/geri hedef (tools/nisan.js → asagiDenetle: boş atış, kurtarma, ilk çengel değil; hedef Çıra'nın 5 px altında) kesikli ve
  // soluk. Bekleyen yukarı hedef (L.bekle) yarı saydam, işaret gibi. Karanlıkta drawKaranlik işaretlerle birlikte yeniden çizer
  // (aynı karede durum değişmez: geçiş zamana bağlı). 1. bölümün adım adım eli görünürken çizgi eli bastırmasın (ncOgKat).
  var NC_GECIS = 100, NC_BAS = 16, NC_UC = 25, NC_KALIN = 1.6, NC_OPAK = 0.45, ncYan = [null, null];
  function ncHedef(a) {
    if (!a || a.rescue || a.miss || a.kind === 'none') return null;
    var b = a.bekle || a;
    return { x: b.x, y: b.y, ref: b.ref || (Math.round(b.x) + ',' + Math.round(b.y)), bekle: !!a.bekle,
      asagi: !a.bekle && !(sim.rope && sim.rope.kind === 'anchor') && b.y > sim.p.y + 5 };
  }
  function ncGuncelle(i, h, t) {
    var y = ncYan[i];
    if (!h) { if (y && y.h) { y.cik = ncKonum(y, t); y.cikT = t; y.h = null; } return; }
    if (!y || !y.h) {
      ncYan[i] = { h: h, ref: h.ref, from: null, t0: t, cik: null, cikT: 0 };
      if (y && y.cik && t - y.cikT < NC_GECIS) { ncYan[i].from = y.cik; ncYan[i].t0 = t; }
      return;
    }
    if (h.ref !== y.ref) { y.from = ncKonum(y, t); y.t0 = t; y.ref = h.ref; }
    y.h = h;
  }
  function ncKonum(y, t) {
    var h = y.h; if (!h) return y.cik;
    if (!y.from) return { x: h.x, y: h.y };
    var k = Math.min(1, (t - y.t0) / NC_GECIS), e = 1 - Math.pow(1 - k, 3);
    var q = { x: y.from.x + (h.x - y.from.x) * e, y: y.from.y + (h.y - y.from.y) * e };
    if (k >= 1) y.from = null;
    return q;
  }
  // 1. bölüm eli (ogCiz, v0.99.67) görünürken: tam elde (Faz 1: parmak, çip, öbür yarı karartılı) çizgi gizli, Faz 2'de (yalnız
  // ışık ve bağ) ve 2–3. bölümün hafif tekrarında yarı soluk. og.alfa elin kendi solma değeriyle birlikte yumuşakça değişir.
  function ncOgKat() {
    if (mode !== 'level' || !og.cz || og.alfa < 0.02) return 1;
    return Math.max(0, 1 - og.alfa * (og.cz.faz === 1 ? 1 : 0.5));
  }
  // v0.99.95 (Görev 30): basış hemen atmayacaksa çizgi geri çekilir. Kanatla uçarken (motor kanca atmaz) hiç görünmez; boş atışın
  // kilidinde (basış tampona girer, kilit bitince yeniden nişan alınır) çok soluk. Yanıp sönmesin diye alfa doğrusal geçer
  // (hareket azaltmada doğrudan). Aynı karede ikinci çağrı (drawKaranlik) değeri değiştirmez.
  var NC_KILIT_MS = 150, NC_KILIT_SOLUK = 0.18, ncKilit = { k: 1, t: null };
  function ncKilitKat(t) {
    var hedef = sim.guc && sim.guc.kanat > 0 ? 0 : E.kilitli(sim) ? NC_KILIT_SOLUK : 1;
    if (reduceMotion || ncKilit.t == null || t < ncKilit.t) ncKilit.k = hedef;
    else { var d = (t - ncKilit.t) / NC_KILIT_MS; ncKilit.k = hedef > ncKilit.k ? Math.min(hedef, ncKilit.k + d) : Math.max(hedef, ncKilit.k - d); } // doğrusal: tam geçiş NC_KILIT_MS
    ncKilit.t = t;
    return ncKilit.k;
  }
  function nisanCizgi(L, R, t) {
    var rescue = L.rescue || R.rescue, hl = rescue ? null : ncHedef(L), hr = rescue ? null : ncHedef(R);
    if (hl && hr && Math.hypot(hl.x - hr.x, hl.y - hr.y) < 4) hr = null; // iki yan aynı hedef: tek çizgi (işaretteki gibi sol renk)
    var ok = ncOgKat() * ncKilitKat(t);
    if (reduceMotion) { ncYan[0] = ncYan[1] = null; }
    else { ncGuncelle(0, hl, t); ncGuncelle(1, hr, t); }
    if (ok <= 0.01) return;
    ctx.save(); ctx.lineCap = 'round';
    for (var i = 0; i < 2; i++) {
      var y = ncYan[i], a = 1, h, q;
      if (reduceMotion) { h = i === 0 ? hl : hr; if (!h) continue; q = h; }
      else {
        if (!y) continue;
        h = y.h;
        if (h) { q = ncKonum(y, t); a = y.from || t - y.t0 >= NC_GECIS ? 1 : Math.max(0, (t - y.t0) / NC_GECIS); } // yeni beliren çizgi solarak gelir
        else { if (!y.cik || t - y.cikT >= NC_GECIS) { ncYan[i] = null; continue; } q = y.cik; a = 1 - (t - y.cikT) / NC_GECIS; }
      }
      var dx = q.x - sim.p.x, dy = q.y - sim.p.y, d = Math.hypot(dx, dy);
      if (d < NC_BAS + NC_UC + 6) continue;
      var ux = dx / d, uy = dy / d, asagi = h ? h.asagi : false;
      ctx.globalAlpha = NC_OPAK * a * ok * (h && h.bekle ? 0.5 : 1) * (asagi ? 0.6 : 1);
      var x0 = sim.p.x + ux * NC_BAS, y0 = sim.p.y + uy * NC_BAS, x1 = q.x - ux * NC_UC, y1 = q.y - uy * NC_UC;
      ctx.strokeStyle = ncEgim(i === 0 ? COL_SOL : COL_SAG, x0, y0, x1, y1); ctx.lineWidth = NC_KALIN;
      ctx.setLineDash(asagi ? [3, 6] : []);
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    }
    ctx.restore();
  }
  // Çıra'dan hedefe saydamdan tama giden renk geçişi (v0.99.89 ayar b, v0.99.91 varsayılan)
  function ncEgim(renk, x0, y0, x1, y1) {
    var n = parseInt(renk.slice(1), 16), rgb = (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255), g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, 'rgba(' + rgb + ',0)'); g.addColorStop(1, 'rgba(' + rgb + ',1)');
    return g;
  }
  // Bu tarafta hedef yok: oyuncunun o yanında soluk bir ×; o yana basmak kancayı boşa atar.
  function emptySide(dir) {
    var x = sim.p.x + dir * 34, y = sim.p.y - 30;
    ctx.save();
    ctx.globalAlpha = 0.45; ctx.strokeStyle = dir < 0 ? COL_SOL : COL_SAG; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 5, y - 5); ctx.lineTo(x + 5, y + 5); ctx.moveTo(x + 5, y - 5); ctx.lineTo(x - 5, y + 5); ctx.stroke();
    ctx.restore();
  }
  // Menzilde hedef yok: kurtarma kancasının gideceği hedef ve yol, nereye basılırsa basılsın.
  function drawRescueMarker(m, t) {
    ctx.save();
    ctx.strokeStyle = COL.gok; ctx.globalAlpha = 0.55; ctx.lineWidth = 2; ctx.setLineDash([3, 7]); ctx.lineDashOffset = -t / 40;
    ctx.beginPath(); ctx.moveTo(sim.p.x, sim.p.y); ctx.lineTo(m.x, m.y); ctx.stroke();
    ctx.globalAlpha = 0.95; ctx.setLineDash([5, 4]); ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(m.x, m.y, 19 * (1 + 0.1 * Math.sin(t / 150)), 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '800 13px "Baloo 2", system-ui, sans-serif';
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(8,13,14,0.85)';
    ctx.strokeText(dl('dokun: kurtarma kancası'), sim.p.x, sim.p.y - 30);
    ctx.fillStyle = COL.gok; ctx.fillText(dl('dokun: kurtarma kancası'), sim.p.x, sim.p.y - 30);
  }
  function marker(m, color, dir, t) {
    // v0.99.199: kanca 2'de işaret koşunun sonuna dek görünür; göz yormasın diye halka büyüyüp küçülmez, dönmez, biraz daha incedir
    var pulse = ISARET_HER ? 1 : 1 + 0.08 * Math.sin(t / 180);
    ctx.save();
    ctx.strokeStyle = color; ctx.lineWidth = ISARET_HER ? 1.8 : 2.2; ctx.globalAlpha = ISARET_HER ? 0.8 * ctx.globalAlpha : 0.9;
    ctx.setLineDash([5, 4]); ctx.lineDashOffset = ISARET_HER ? 0 : -t / 60;
    ctx.beginPath(); ctx.arc(m.x, m.y, 17 * pulse, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    arrow(m.x, m.y, color, dir);
  }
  function arrow(x, y, color, dir) {
    var ax = x + dir * 27;
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.moveTo(ax + dir * 6, y); ctx.lineTo(ax - dir * 3, y - 6); ctx.lineTo(ax - dir * 3, y + 6); ctx.closePath(); ctx.fill();
  }

  // v0.99.67: 1. bölümün iki yarı ipucu (drawTouchHint) kalktı; yerine adım adım el (ogCiz, docs/ogretim-yaklasim.md §1)

  function drawParticles(dt) {
    for (var i = parts.length - 1; i >= 0; i--) {
      var q = parts[i];
      q.life -= dt; if (q.life <= 0) { parts.splice(i, 1); continue; }
      q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt;
      ctx.globalAlpha = Math.max(0, q.life / q.max);
      ctx.fillStyle = q.color; ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  // ---------- his efektleri (v0.99.23): yazı yerine ----------
  // dalga: dünyada genişleyen (ya da daralan) ince halka; ucan: Çıra'dan üst paneldeki rozete uçan küçük simge;
  // hizIz: hız halkasından sonra Çıra'nın arkasında kısa hız çizgileri.
  var dalgalar = [], ucanlar = [], hizIz = 0, hizIzRenk = '111,211,255', ertelenen = []; // v0.99.72: fırlatma denemesinde iz altın
  function dalga(x, y, renk, r0, r1, sure, kalin) {
    if (reduceMotion) r1 = r0 + (r1 - r0) * 0.5;
    dalgalar.push({ x: x, y: y, renk: renk, r0: r0, r1: r1, sure: sure || 0.4, t: 0, kalin: kalin || 3 });
  }
  function drawDalgalar(dt) {
    for (var i = dalgalar.length - 1; i >= 0; i--) {
      var d = dalgalar[i]; d.t += dt;
      var k = d.t / d.sure; if (k >= 1) { dalgalar.splice(i, 1); continue; }
      var e = 1 - Math.pow(1 - k, 3), rr = d.r0 + (d.r1 - d.r0) * e;
      ctx.globalAlpha = (1 - k) * 0.9; ctx.lineWidth = d.kalin * (1 - k * 0.6); ctx.strokeStyle = d.renk;
      ctx.beginPath(); ctx.arc(d.x, d.y, Math.max(1, rr), 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  // Hız 2 (v0.99.108): fırlatmada tek, kısa işaret: arkada hız izi; akış eşiğinde ve kurtarışta ince bir halka ve bugünkü itiş sesi.
  // Üçlü TAM'ın halkası ve sesi 'tam' olayından, hız halkasınınki 'boost' olayından gelir (burada yinelenmez).
  function h2His(e) {
    if (e.tur === 'seri') h2Dolu = lastT + 450;
    if (e.tur === 'hiz') return;
    if (OD && e.tur !== 'kurtar' && look().kombo !== 'isik') { komboIz = look().kombo; komboKal = reduceMotion ? 0 : KOMBO_SN; hizIz = 0; } else
    hizIz = reduceMotion ? 0 : 0.4;
    hizIzRenk = e.tur === 'kurtar' ? '191,230,238' : '255,211,106';
    if (e.tur === 'seri') return;
    dalga(e.x, e.y, e.tur === 'kurtar' ? H2_KURTAR : 'rgba(255,211,106,0.9)', 12, 34, 0.3, 2);
    tone(380, 0.16, 'triangle', 0.04, 780); buzz(10);
  }
  // Üç TAM serisi: Çıra'nın yanında, izinden ve alevinden uzakta üç küçük nokta (alttan dolar); seri yokken hiç çizilmez
  var h2Dolu = 0;
  function drawH2Seri(t) {
    var n = t < h2Dolu ? 3 : sim.h2Seri || 0;
    if (!sim.h2 || !n || sim.status !== 'play') return;
    var yan = sim.p.x > CFG.W - 70 ? -1 : 1; // sağ duvara yakınken sola geçer
    ctx.save(); ctx.lineWidth = 1.4; ctx.strokeStyle = 'rgba(20,16,10,0.85)';
    for (var i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(sim.p.x + yan * 34, sim.p.y + 9 - i * 9, 3, 0, Math.PI * 2); ctx.fillStyle = i < n ? '#ffe08a' : 'rgba(255,224,138,0.22)'; ctx.fill(); ctx.stroke(); }
    ctx.restore();
  }
  // v0.99.118 (Görev 45): kuşanılan kombo izi (js/odul-ciz.js); üç TAM ve akış fırlatmasında ışık çizgilerinin yerine, yalnız kendi Çıra'nda
  var KOMBO_SN = 0.4, komboIz = null, komboKal = 0;
  function drawHizIz(dt) {
    if (komboKal > 0 && sim) {
      var kx = sim.p.x - sim.p.px, ky = sim.p.y - sim.p.py, kv = Math.hypot(kx, ky) || 1;
      window.KuyuOdulCiz.kombo(ctx, komboIz, sim.p.x, sim.p.y, kx / kv, ky / kv, komboKal / KOMBO_SN, CFG.R); komboKal = Math.max(0, komboKal - dt);
    }
    if (hizIz <= 0 || !sim) return;
    hizIz = Math.max(0, hizIz - dt);
    var p = sim.p, vx = p.x - p.px, vy = p.y - p.py, v = Math.hypot(vx, vy) || 1, ux = vx / v, uy = vy / v, a = Math.min(1, hizIz / 0.3);
    ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(' + hizIzRenk + ',' + (0.7 * a).toFixed(3) + ')';
    for (var i = 0; i < 5; i++) {
      var off = (i - 2) * 7, ox = -uy * off, oy = ux * off, L = 22 + ((i * 13) % 17);
      ctx.lineWidth = 2.2 - Math.abs(i - 2) * 0.4;
      ctx.beginPath(); ctx.moveTo(p.x + ox - ux * (CFG.R + 4), p.y + oy - uy * (CFG.R + 4)); ctx.lineTo(p.x + ox - ux * (CFG.R + 4 + L), p.y + oy - uy * (CFG.R + 4 + L)); ctx.stroke();
    }
    ctx.restore();
  }
  // ---------- yukarı fırlatma hissi (v0.99.72, Görev 15 Aşama 1; yalnız ?firlat=… denemesinde, FH()) ----------
  // Yalnız görüntü, ses ve titreşim: fizik, nişan, botlar aynı. Bırakış anında: Çıra kısa çömelir ve dikine gerilir (ölçülü
  // deformasyon), bırakılan ip şaklar (sönen dalga), ayrıldığı halka titrer, arkasında altın hız izi, kamera bir an yukarı öne
  // bakar (yakınlaşma yok), yükselen "vın" ve "çömel-fırla" titreşimi. Tepe noktasına ipsiz varılırsa kısa süzülme hissi: Çıra
  // hafifçe yayılır, yavaş süzülen kıvılcımlar ve ince bir tını. Hareket azaltmada deformasyon, kamera itmesi ve titreşim kapanır
  // (ses ve ışık kalır). k: güç (TAM 1; art arda 3. TAM 1,3; hız halkası, çark, makara 0,8).
  var fh = null, ipSon = null, kamItis = 0;
  function firlatHisSifirla() { fh = null; ipSon = null; kamItis = 0; }
  function firlatHisBas(x, y, k, renk) {
    if (!FH()) return false;
    if (fh && lastT - fh.t0 < 40 && fh.k >= k) return true; // aynı bırakışta ikinci kez (TAM + hız halkası): güçlü olan kalır
    var a = ipSon || { x: x, y: y - 60 };
    fh = { t0: lastT, k: k, ax: a.x, ay: a.y, renk: renk || '255,211,106', tepe: null, vy0: sim.p.y - sim.p.py };
    tone(196, 0.3, 'sine', 0.05, 784 + 196 * k); tone(392, 0.24, 'triangle', 0.016, 1568 + 200 * k); // yükselen "vın"
    if (!reduceMotion) { buzz(k > 1 ? [8, 22, 30] : [6, 20, 22]); kamItis = Math.max(kamItis, 22 * k); }
    hizIz = Math.max(hizIz, reduceMotion ? 0 : 0.5); hizIzRenk = fh.renk;
    burst(x, y + CFG.R, 6, 'rgb(' + fh.renk + ')', 120, 0.3, 380); // ayak altından aşağı saçılan kıvılcım (itiş)
    return true;
  }
  // Çömel-geril ölçeği (Çıra çiziminde; ekran eksenlerinde): ilk 0,06 sn dikine basılır, sonra dikine uzar ve yaylanarak oturur
  function firlatOlcek(t) {
    if (!fh || reduceMotion) return null;
    var fe = (t - fh.t0) / 1000, q;
    if (fe < 0) return null;
    if (fe < 0.06) q = -0.2 * fh.k * Math.sin(Math.PI * fe / 0.12);
    else if (fe < 0.5) q = 0.26 * fh.k * Math.exp(-(fe - 0.06) * 7) * Math.cos((fe - 0.06) * 13);
    else q = 0;
    if (fh.tepe != null) { var te = (t - fh.tepe) / 1000; if (te >= 0 && te < 0.35) q -= 0.07 * Math.sin(Math.PI * te / 0.35); } // tepede yayılma
    return q ? [1 - q * 0.55, 1 + q] : null;
  }
  // İp şaklaması: bırakıştan sonra 0,18 sn ip (geri sarılan kanca ya da halka ile Çıra arası) sönen bir dalga çizer
  function firlatIpDalga(t) { if (!fh || sim.rope) return 0; var fe = (t - fh.t0) / 1000; return fe >= 0 && fe < 0.18 ? (1 - fe / 0.18) : 0; }
  function drawFirlatHis(t) {
    if (!fh) return;
    var fe = (t - fh.t0) / 1000, p = sim.p;
    // tepe noktası: ipsiz yükseliş bitti (yalnız görüntü)
    if (fh.tepe == null && fe > 0.12 && fe < 1.6 && !sim.rope && p.y - p.py >= 0) {
      fh.tepe = t; tone(1568, 0.3, 'sine', 0.016, 1760);
      if (!reduceMotion) for (var i = 0; i < 5; i++) parts.push({ x: p.x + (Math.random() - 0.5) * 18, y: p.y + 4, vx: (Math.random() - 0.5) * 40, vy: -20 - Math.random() * 25, g: -10, r: 1.2 + Math.random(), life: 0.7, max: 0.7, color: 'rgb(' + fh.renk + ')' });
      dalga(p.x, p.y, 'rgba(' + fh.renk + ',0.55)', CFG.R + 2, CFG.R + 16, 0.45, 2);
    }
    if (sim.rope && fh.tepe == null && fe > 0.05) fh.tepe = -1; // yeni ipe tutundu: tepe hissi yok
    // ayrılma noktasında halka titremesi (0,3 sn)
    if (fe < 0.3) {
      var j = reduceMotion ? 0 : 3.2 * fh.k * (1 - fe / 0.3) * Math.sin(fe * 95);
      ctx.save(); ctx.strokeStyle = 'rgba(' + fh.renk + ',' + (0.9 * (1 - fe / 0.3)).toFixed(3) + ')'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(fh.ax + j, fh.ay, CFG.RING_R + 1.5, 0, 6.29); ctx.stroke(); ctx.restore();
    }
    if (fe > 1.8 && (fh.tepe == null || fh.tepe < 0 || t - fh.tepe > 600)) fh = null;
  }
  // Üst paneldeki rozet (ya da puan): tuval pikseline çevrilmiş merkez
  function rozetNokta(sec) {
    var el = document.querySelector(sec); if (!el) return null;
    var r = el.getBoundingClientRect(), c = canvas.getBoundingClientRect(); if (!r.width || !c.width) return null;
    var o = canvas.width / c.width;
    return { x: (r.left + r.width / 2 - c.left) * o, y: (r.top + r.height / 2 - c.top) * o, el: el };
  }
  function rozetZipla(sec) {
    setTimeout(function () { var el = document.querySelector(sec); if (!el) return; el.classList.remove('zipla'); void el.offsetWidth; el.classList.add('zipla'); }, 0);
  }
  function rozetKopus() { setTimeout(function () { var el = document.querySelector('#cipler .r-akis'); if (el) el.classList.add('koptu'); }, 30); }
  // simge Çıra'dan rozete yay çizerek uçar; varınca rozet zıplar
  function ucur(x, y, sec, tur, gec) {
    if (!document.querySelector(sec)) return;
    ucanlar.push({ x: x, y: y, sec: sec, tur: tur, t: -(gec || 0), sure: 0.55 });
  }
  function drawUcanlar(dt) {
    if (!ucanlar.length) return;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (var i = ucanlar.length - 1; i >= 0; i--) {
      var u = ucanlar[i]; u.t += dt;
      if (u.t < 0) continue;
      var h = rozetNokta(u.sec), k = u.t / u.sure;
      if (!h || k >= 1) { ucanlar.splice(i, 1); if (h) { rozetZipla(u.sec); tone(u.tur === 'tac' ? 1568 : 1319, 0.08, 'sine', 0.035); } continue; }
      var sx = u.x * K * DPR, sy = (u.y - cam) * K * DPR, e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      var mx = (sx + h.x) / 2, my = Math.min(sy, h.y) - 60 * DPR;
      var px = (1 - e) * (1 - e) * sx + 2 * (1 - e) * e * mx + e * e * h.x, py = (1 - e) * (1 - e) * sy + 2 * (1 - e) * e * my + e * e * h.y;
      var R = (u.tur === 'ates' ? 5 : 9) * DPR * (1 - 0.3 * e);
      var renk = u.tur === 'tac' ? '215,184,255' : u.tur === 'madalya' ? '255,214,90' : '232,242,124';
      var g = ctx.createRadialGradient(px, py, 0, px, py, R * 2.4);
      g.addColorStop(0, 'rgba(' + renk + ',0.9)'); g.addColorStop(1, 'rgba(' + renk + ',0)');
      ctx.fillStyle = g; ctx.fillRect(px - R * 2.4, py - R * 2.4, R * 4.8, R * 4.8);
      ctx.fillStyle = 'rgb(' + renk + ')'; ctx.strokeStyle = '#15112a'; ctx.lineWidth = 2 * DPR;
      if (u.tur === 'tac') { ctx.beginPath(); ctx.moveTo(px - R, py + R * 0.6); ctx.lineTo(px - R * 1.1, py - R * 0.5); ctx.lineTo(px - R * 0.4, py); ctx.lineTo(px, py - R * 0.9); ctx.lineTo(px + R * 0.4, py); ctx.lineTo(px + R * 1.1, py - R * 0.5); ctx.lineTo(px + R, py + R * 0.6); ctx.closePath(); ctx.fill(); ctx.stroke(); }
      else { ctx.beginPath(); ctx.arc(px, py, R, 0, Math.PI * 2); ctx.fill(); if (u.tur === 'madalya') ctx.stroke(); }
    }
    ctx.restore();
  }
  // Kısa ağır çekim ve beyaz parıltı: son anda kurtuluş (kıl payı)
  function kilPayiHis(x, y) {
    if (!reduceMotion) yavas = Math.max(yavas, YAVAS_SURE * 0.4);
    dalga(x, y, 'rgba(230,250,255,0.95)', CFG.R + 2, CFG.R + 34, 0.35, 3);
    tone(1800, 0.16, 'sine', 0.025, 700); tone(420, 0.2, 'triangle', 0.03, 980); buzz([8, 20, 8]);
  }
  // Puan ya da sıradaki hedef satırı altın parlar, küçük konfeti ve akor (rekor, hafta hedefi)
  function hedefHis(x, y) {
    ['#ffe066', '#ff8fb1', '#7fd6ff', '#9be37a'].forEach(function (c) { burst(x, y - 10, 6, c, 200, 0.8, 260); });
    [523, 659, 784].forEach(function (f) { tone(f, 0.3, 'triangle', 0.04); });
    rozetZipla('#puan'); rozetZipla('#hudHedef');
  }
  // Tırmanış ortasında açıklama kartı yok: koşu bitince (sonuç ya da sönme) gösterilir
  function kartErtele(b, m, ms) {
    if (mode === 'kapisma') return; // v0.99.44: Kapışma'da (bot, arkadaş, ranked) kart yok; maç kartı, sayım ve sonuç kartının üstüne çıkmasın
    if (YAZI) { if (window.KuyuScreens && window.KuyuScreens.hikaye) window.KuyuScreens.hikaye(b, m, ms); return; }
    ertelenen.push([b, m, ms]);
  }
  function kartlariGoster(gec, sonuc) {
    if (!ertelenen.length || !window.KuyuScreens || !window.KuyuScreens.hikaye) return;
    var L = ertelenen; ertelenen = []; gec = gec || 700;
    // v0.99.84: yeni görünüşte sonuç kartı açılırken bekleyen açıklamalar kartın içinde panel satırı olur (üstteki kâğıt kartın üstüne binmesin)
    if (O4 && sonuc) { setTimeout(function () { sonucKagit(L); }, 0); return; }
    L.forEach(function (k) { setTimeout(function () { window.KuyuScreens.hikaye(k[0], k[1], k[2]); }, gec); gec += k[2] + 300; });
  }
  function kagitIceri() { // v0.99.101 (Görev 33 Dilim 2, anahtardan bağımsız): sonuç kartı gelince hikâye kâğıdı (yeni bölge notu) hâlâ açıksa ve kartın üst kenarına biniyorsa (360×640, 375×667, 390×844) kâğıt kapanır, metni kartın içinde satır olur; binmiyorsa (430×932) hiçbir şey değişmez
    var hk = $('hikayeKart'), k = $('kart');
    if (!O4 || !hk || hk.hidden || hk.classList.contains('gizlen') || !k || !k.classList.contains('o4s') || !window.KuyuScreens || !window.KuyuScreens.hikayeKapat) return;
    var ty = function (el) { var m = /matrix\(([^)]+)\)/.exec(getComputedStyle(el).transform || ''); return m ? +m[1].split(',')[5] || 0 : 0; }; // kayarak gelme payı düşülür
    var kr = k.getBoundingClientRect(), alt = hk.getBoundingClientRect().bottom - ty(hk), bs = k.querySelector('.sonuc-bas'), ust = Math.min(kr.top, bs ? bs.getBoundingClientRect().top : kr.top) - ty(k); // v0.99.164: ?takim=1'de başlık levhası kartın üstüne taşar
    if (!kr.height || alt <= ust) return; // kart henüz çizilmediyse ya da kâğıt kartın üstünde kalıyorsa dokunulmaz
    var b = $('hkBaslik').textContent, m = $('hkMetin').textContent;
    window.KuyuScreens.hikayeKapat();
    var od = k.querySelector('.ayr') ? k.querySelector('.s2-h') || k.querySelector('.sonuc-isik') : k.querySelector('.odul-hesap') || k.querySelector('.odul-satir'), yer = od ? od.nextSibling : k.querySelector('.sonuc-izgara') || k.querySelector('.msik-kart'); // v0.99.102 (Görev 33 Dilim 3, Fable): not ilk bakışta görünsün: ödül satırının hemen altı, madalya kutularının üstü
    sonucKagit([[b, m]], yer); k.classList.add('kagit-ici'); // arayuz.css: yapışkan düğmeler ekranın altına oturur, kart altındaki satır aradan görünmez
  }
  function sonucKagit(L, yer) { // yer: satırın önüne konduğu öğe (yoksa düğmelerin önü)
    var k = $('kart'), d = k && k.classList.contains('o4s') ? k.querySelector('.s2-son') || k.querySelector('.sonuc-dugmeler') : null;
    if (!d) { L.forEach(function (a) { window.KuyuScreens.hikaye(a[0], a[1], a[2]); }); return; }
    L.forEach(function (a) {
      var e = document.createElement('div'), b = document.createElement('small'), m = document.createElement('span');
      e.className = 'sonuc-kagit'; e.setAttribute('role', 'status'); b.textContent = dl(a[0]); m.textContent = dl(a[1]);
      e.appendChild(b); e.appendChild(m); k.insertBefore(e, yer && yer.parentNode === k ? yer : d);
    });
  }
  function drawFloaters(dt) {
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (var i = floaters.length - 1; i >= 0; i--) {
      var f = floaters[i];
      f.life -= dt; if (f.cik !== null) f.cik -= dt; if (f.life <= 0 || (f.cik !== null && f.cik <= 0)) { floaters.splice(i, 1); continue; }
      f.y -= 36 * dt;
    }
    if (floaters.length) yaziYer();
    for (i = floaters.length - 1; i >= 0; i--) {
      f = floaters[i];
      ctx.globalAlpha = Math.min(1, f.life / f.max * 1.6, f.cik === null ? 1 : 0.34 * f.cik / MINI_CIK);
      ctx.font = '800 ' + f.size + 'px "Baloo 2", system-ui, sans-serif';
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(8,13,14,0.85)'; ctx.strokeText(f.text, f.x, f.cy);
      ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, f.cy);
    }
    ctx.globalAlpha = 1;
  }

  function render(t, dt) {
    var sx = 0, sy = 0;
    if (shake > 0 && !reduceMotion) { sx = (Math.random() - 0.5) * shake; sy = (Math.random() - 0.5) * shake; }
    shake = Math.max(0, shake - dt * 30);
    ctx.setTransform(K * DPR, 0, 0, K * DPR, sx * DPR, (-cam * K + sy) * DPR);
    drawBackground(t);
    drawDalga(t);
    drawToz(t, 0.55, 12, 0.9, 0.10);
    // Kameranın kısa nefesi (v0.81): duvar ve arka plan sabit kalır; yalnız oyun katmanı (Çıra, halkalar, ip, su) Çıra'nın
    // çevresinde minik yaklaşıp uzaklaşır: önce %1,8 yakın, sonra hafif açılıp yerine oturur
    if (nefes > 0) {
      var nk = 1 - nefes / NEFES_SURE, nz = 1 + 0.018 * Math.sin(2 * Math.PI * nk) * (1 - 0.4 * nk), np = sim.p;
      ctx.translate(np.x, np.y); ctx.scale(nz, nz); ctx.translate(-np.x, -np.y);
      nefes = Math.max(0, nefes - dt);
    }
    drawKorIsigi(t);
    drawGoal(t);
    drawBitis(t);
    var vh = viewH / K;
    for (var i = 0; i < sim.rects.length; i++) drawRect(sim.rects[i]);
    if (P2) drawPanelKor(vh);
    sim.buttons.forEach(drawButton);
    if (HIS) { hizGuncelle(dt); drawHizCizgi(); } // halkaların ve işaretlerin arkasında
    drawAkintilar(t, vh);
    drawCarklar(t, vh);
    sim.rings.forEach(function (r) { if (r.yuzen) drawYuzenRay(r, vh); else if (r.makara) drawMakaraRay(r, vh); });
    sim.rings.forEach(function (r) { if (r.y > cam - 30 - (r.sw ? CFG.SARKAC_L : 0) && r.y < cam + vh + 30 + (r.yuzen ? 50 : 0)) { if (r.kapi) { drawGate(r, t); return; } if (r.gecit || r.cikis) { drawPortal(r, t); return; } if (r.sw) drawSwingChain(r); drawCekim(r, t); if (r.yuzen) drawYuzen(r, t); else if (r.makara) drawMakaraHalka(r, t); else drawRing(r.x, r.y); if (r.kor) drawKorHalka(r, t); if (r.cark) drawCarkHalka(r); if (r.yay != null) drawSpringRing(r, t); if (r.ff && !r.got) { drawFireflyRing(r, t); if (r === notHalka && notAktif) drawNot(r, t); } if (r.hiz) drawSpeedRing(r, t); if (r.firlat) drawFirlatRing(r, t); if (r.fener) drawFener(r, t); } });
    if (P2) drawKopan(vh);
    if (sim.def.kural === 'sarkit') drawSarkitlar(vh);
    sim.fireflies.forEach(function (f) { if (f.y > cam - 20 && f.y < cam + vh + 20) drawFirefly(f, t); });
    sim.boxes.forEach(drawBox);
    drawVurgu(t);
    drawHayalet(t);
    drawGucler(t);
    drawAimMarkers(t);
    if (!gecis) drawRope(); // v0.99.74: geçişte Çıra'yı ve ipini ana ekranın tuvali çizer
    drawFirlatHis(t);
    drawTamBolge(t);
    if (sim.status !== 'dead' && !gecis) {
      var tk = takla ? (t - takla.t0) / 550 : 1;
      if (tk < 1) { var ta = takla.yon * 2 * Math.PI * (1 - Math.pow(1 - tk, 3)); ctx.save(); ctx.translate(sim.p.x, sim.p.y); ctx.rotate(ta); ctx.translate(-sim.p.x, -sim.p.y); drawHero(t); ctx.restore(); }
      else { takla = null; drawHero(t); }
      drawGrip();
    } else if (!gecis) drawSonme(t);
    drawAkanlar(t);
    drawParticles(dt);
    drawDusus(t, dt);
    if (sim.def.karanlik) drawKaranlik(t, vh);
    drawWater(t);
    drawSonmeDalga(t);
    drawToz(t, 1.25, 6, 1.5, 0.13);
    drawDalgalar(dt);
    drawHizIz(dt); if (H2) drawH2Seri(t);
    drawFloaters(dt);
    drawKenarIsi(t, dt);
    drawKovaIsigi(t);
    drawUnvan(t);
    drawUcanlar(dt);
    if (!gecis) { ogGuncelle(dt); ogCiz(dt); } // v0.99.67: 1. bölüm adım adım el (v0.99.74: geçiş bitince)
    drawEtiketIp();
    drawGucHud();
    if (finalT !== null) drawFinal();
    drawFlas(t);
    drawPerde(dt);
  }

  // ---------- karanlık (v0.99.6, İstişare 8 P1·7) ----------
  // Maden II ve Kristal II: kuyuyu yalnız Çıra'nın ışığı aydınlatır. Yalnız görüntü: fizik, nişan ve botlar aynı.
  // Adil kalsın diye kanca menzilindeki halkalar karanlığın üstünde soluk bir parıltıyla görünür, hedef işaretleri ve
  // ateşböcekleri (kendi ışıkları var) karanlığın üstüne yeniden çizilir; su ve gösterge her zaman görünür.
  function drawKaranlik(t, vh) {
    var p = sim.p, ic = 150, dis = 330;
    var g = ctx.createRadialGradient(p.x, p.y, ic, p.x, p.y, dis);
    g.addColorStop(0, 'rgba(4,5,10,0)'); g.addColorStop(0.55, 'rgba(4,5,10,0.6)'); g.addColorStop(1, 'rgba(4,5,10,0.9)');
    ctx.fillStyle = g; ctx.fillRect(-40, cam - 40, CFG.W + 80, vh + 80);
    ctx.save();
    ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,214,150,' + (0.32 + 0.08 * Math.sin(t * 3)) + ')';
    sim.rings.forEach(function (r) {
      var d = Math.hypot(r.x - p.x, r.y - p.y);
      if (d < ic || d > CFG.HOOK_MAX + 20 || r.y < cam - 30 || r.y > cam + vh + 30) return;
      ctx.beginPath(); ctx.arc(r.x, r.y, CFG.RING_R, 0, 6.29); ctx.stroke();
    });
    ctx.restore();
    sim.fireflies.forEach(function (f) { if (!f.got && f.y > cam - 20 && f.y < cam + vh + 20) drawFirefly(f, t); });
    drawAimMarkers(t);
  }

  // ---------- görsel akıcılık (v0.56) ----------
  // Kamera: hızla ileri bakış (yükselirken üstü daha çok görünür) + kritik sönümlü yay (ani duruş ve sarsıntı yok).
  // Yalnız görüntü: fizik, nişan ve botlar etkilenmez.
  function kameraIlerlet(dt) {
    var vh = viewH / K;
    if (sim.status === 'play' && !reduceMotion) {
      var vy = (sim.p.y - sim.p.py) / CFG.DT, bak = Math.max(-0.16, Math.min(0.05, vy / 2600)) * vh;
      camBak += (bak - camBak) * Math.min(1, dt * 2.2);
    } else camBak += -camBak * Math.min(1, dt * 2);
    var target = camTarget();
    if (kamItis > 0) { target -= kamItis * Math.min(1, (lastT - (fh ? fh.t0 : 0)) / 60); kamItis = Math.max(0, kamItis - kamItis * Math.min(1, dt * 4) - dt * 2); } // v0.99.72 deneme: kısa yukarı itme (yakınlaşma yok)
    if (reduceMotion || sim.status === 'dead') { cam += (target - cam) * Math.min(1, dt * (sim.status === 'dead' ? 2 : 7)); camV = 0; return; }
    var w = 11; camV += ((target - cam) * w * w - 2 * w * camV) * dt; cam += camV * dt;
    if (H2 && sim.status === 'play') { var ustS = Math.max(target, sim.p.y - vh * 0.28); if (cam > ustS) cam += (ustS - cam) * Math.min(1, dt * 18); } // hız 2: fırlatmada Çıra üst çeyreği geçerken kamera yetişir (ekran dışına çıkmasın)
  }
  // Perde: koşu başında ve bölümde yeniden doğuşta kısa kararma; bölümde ölünce yeniden başlamadan önce kararır
  function drawPerde(dt) {
    perde = Math.max(0, perde - dt * (reduceMotion ? 4 : 2.6));
    var a = perde;
    if (mode === 'level' && sim.status === 'dead' && deadT !== null) a = Math.max(a, Math.min(1, (deadT - 0.4) / 0.35));
    if (a <= 0.01) return;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = 'rgba(8,12,13,' + (a * a * (3 - 2 * a)).toFixed(3) + ')'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
  }
  // Kuyunun kenarları gölgede: silindir derinliği
  function drawKenarGolge(vh) {
    var kg = ctx.createLinearGradient(0, 0, 60, 0);
    kg.addColorStop(0, 'rgba(4,7,8,0.42)'); kg.addColorStop(1, 'rgba(4,7,8,0)');
    ctx.fillStyle = kg; ctx.fillRect(0, cam, 60, vh);
    var sg = ctx.createLinearGradient(CFG.W, 0, CFG.W - 60, 0);
    sg.addColorStop(0, 'rgba(4,7,8,0.42)'); sg.addColorStop(1, 'rgba(4,7,8,0)');
    ctx.fillStyle = sg; ctx.fillRect(CFG.W - 60, cam, 60, vh);
  }
  // Toz zerreleri: f < 1 uzak katman (yavaş), f > 1 yakın katman (hızlı); yere göre sabit, hafifçe salınır
  function tozHash(n) { n = Math.imul(n ^ (n >>> 15), 2246822519) >>> 0; n = Math.imul(n ^ (n >>> 13), 3266489917) >>> 0; return ((n ^ (n >>> 16)) >>> 0) / 4294967296; }
  function drawToz(t, f, n, r, a) {
    if (reduceMotion) return;
    var vh = viewH / K, tile = 420, sc = cam * f, k0 = Math.floor(sc / tile), k1 = Math.floor((sc + vh) / tile), rgb = BOLGELER[bolgeY(cam + vh / 2)].isik || '255,226,180';
    for (var k = k0; k <= k1; k++) {
      for (var i = 0; i < n; i++) {
        var s = (k * 131 + i * 17 + Math.round(f * 100)) | 0, ys = k * tile + tozHash(s + 7) * tile - sc;
        if (ys < -4 || ys > vh + 4) continue;
        var x = tozHash(s) * CFG.W + Math.sin(t / 1900 + i * 1.3 + k) * 9, al = a * (0.55 + 0.45 * Math.sin(t / 700 + s));
        ctx.fillStyle = 'rgba(' + rgb + ',' + al.toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(x, cam + ys, r * (0.7 + tozHash(s + 3) * 0.6), 0, Math.PI * 2); ctx.fill();
      }
    }
  }
  // Çıra'nın duvara düşen ışığı: kor titrer, alevlenince büyür
  function drawKorIsigi(t) {
    if (!sim || sim.status === 'dead') return;
    var p = sim.p, al = sim.alev || 0, fl = reduceMotion ? 1 : 0.9 + 0.06 * Math.sin(t / 90) + 0.04 * Math.sin(t / 37);
    parilti(p.x, p.y, (130 + al * 25) * fl, '255,168,90', 0.13 + al * 0.03);
  }

  // ---------- bölge finalleri (docs/hikaye.md) ----------
  // Bölgenin son bölümü (16, 36, 56, 76) ilk kez geçilince sonuç kartından önce kısa, sözsüz bir sahne oynar:
  // Taş Kuyu'da ateşböcekleri yukarıyı gösterir, madende fenerler bir bir yanar, mağarada kristaller çınlar,
  // kulede fener yeniden yanar. Dokunmak geçer. Sahne bir kez oynar; metni Çıra'nın yolu'nda kalır.
  var FINAL = { 16: 0, 36: 1, 56: 2, 76: 3 }, FINAL_SURE = 7.5, finalCalan = {};
  function finalGoruldu(bi) { return !!(save.finaller && save.finaller[BOLGELER[bi].id]); }
  var FINAL_YENI = {}; // v0.92: bölge finalleri ilk yolculukta her bölgenin son kısa bölümünde (18, 36, 60, 83)
  BOLGE_ARALIK.forEach(function (r) { if (!r.ikinci) FINAL_YENI[r.b] = r.bi; });
  FINAL_YENI[SARNIC_ARALIK.b] = SARNIC_ARALIK.bi; // v0.99.54: Sarnıç finali (206)
  function finalNo() { return FINAL_YENI[levelNo]; }
  function finalBekliyor() { return mode === 'level' && finalNo() != null && !finalGoruldu(finalNo()); }
  function finalBasla() { finalBi = finalNo(); finalT = 0; finalCalan = {}; MZ.kis(true); }
  function finalBitir() {
    if (finalT === null) return;
    if (!save.finaller) save.finaller = {};
    save.finaller[BOLGELER[finalBi].id] = true; persist();
    finalT = null; MZ.kis(false);
    if (!resultShown) showLevelResult();
  }
  // Sahnenin sesleri: her biri zamanı gelince bir kez çalar
  function sesBir(k, at, fn) { if (finalT >= at && !finalCalan[k]) { finalCalan[k] = true; fn(); } }
  function finalSes() {
    var i;
    if (finalBi === 0) {
      sesBir('a', 0.7, function () { tone(523, 0.5, 'sine', 0.06, 784); });
      sesBir('b', 2.4, function () { tone(784, 0.6, 'triangle', 0.06, 1047); });
    } else if (finalBi === 1) {
      for (i = 0; i < 6; i++) (function (i) { sesBir('f' + i, 0.9 + i * 0.4, function () { tone([294, 330, 349, 392, 440, 494][i], 0.35, 'triangle', 0.07); }); })(i);
    } else if (finalBi === 2) {
      for (i = 0; i < KRISTAL.length; i++) (function (j) { sesBir('k' + j, kristalAn(j), function () { tone([659, 740, 831, 932, 988, 1109, 1245, 1319, 1480][j], 0.7, 'sine', 0.05); }); })(i);
    } else if (finalBi === SARNIC) {
      // havuzdan yükselen ışık: alçak bir su sesi, sonra ateşböcekleri yukarı aktıkça yükselen çınlamalar, kova çıkınca akor
      sesBir('h', 0.6, function () { tone(196, 1.6, 'sine', 0.05, 294); });
      for (i = 0; i < 5; i++) (function (j) { sesBir('d' + j, 1.6 + j * 0.32, function () { tone([587, 659, 784, 880, 988][j], 0.45, 'sine', 0.045); }); })(i);
      sesBir('k', 3.6, function () { tone(523, 1.2, 'triangle', 0.06); tone(659, 1.2, 'triangle', 0.05); tone(784, 1.4, 'triangle', 0.05); buzz([20, 60, 40]); });
    } else {
      sesBir('y', 0.7, function () { tone(330, 1.4, 'sine', 0.05, 660); });
      sesBir('t', 2.3, function () { tone(523, 1.2, 'triangle', 0.06); tone(659, 1.2, 'triangle', 0.05); tone(784, 1.4, 'triangle', 0.05); buzz([20, 60, 40]); });
    }
  }
  function kolay(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
  // Kristallerin ekrandaki yeri (oran) ve ışık dalgasının onlara varış anı
  var KRISTAL = [[0.12, 0.62], [0.88, 0.58], [0.2, 0.42], [0.8, 0.38], [0.1, 0.24], [0.9, 0.2], [0.34, 0.14], [0.66, 0.1], [0.5, 0.3]];
  function kristalAn(j) {
    var k = KRISTAL[j], dx = (k[0] - 0.5) * viewW, dy = (k[1] - 0.72) * viewH;
    return 0.8 + Math.sqrt(dx * dx + dy * dy) / (viewW * 0.55);
  }
  function satirla(text, maxW) {
    var words = text.split(' '), lines = [], cur = '';
    words.forEach(function (wd) { var t2 = cur ? cur + ' ' + wd : wd; if (ctx.measureText(t2).width > maxW && cur) { lines.push(cur); cur = wd; } else cur = t2; });
    if (cur) lines.push(cur);
    return lines;
  }
  function parilti(x, y, r, rgb, a) {
    var g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)');
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function finalFener(x, y, u, yanik) {
    if (yanik > 0) parilti(x, y, 60 * u * (0.6 + 0.4 * yanik), '255,190,110', 0.55 * yanik);
    ctx.fillStyle = '#2b2118'; ctx.fillRect(x - 8 * u, y - 10 * u, 16 * u, 20 * u);
    ctx.fillStyle = yanik > 0 ? 'rgba(255,214,150,' + (0.35 + 0.65 * yanik) + ')' : '#3a3026';
    ctx.fillRect(x - 5 * u, y - 6 * u, 10 * u, 12 * u);
    ctx.fillStyle = '#2b2118'; ctx.fillRect(x - 10 * u, y - 12 * u, 20 * u, 3 * u); ctx.fillRect(x - 10 * u, y + 9 * u, 20 * u, 3 * u);
  }
  function drawFinal() {
    var w = viewW, h = viewH, u = Math.min(w / 360, h / 640), p = finalT, B = BOLGELER[finalBi], t = performance.now() / 1000;
    ctx.save();
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.fillStyle = 'rgba(6,9,10,' + (0.95 * kolay(p / 0.6)) + ')'; ctx.fillRect(0, 0, w, h);
    var cx = w / 2, cy = h * 0.66, i;
    if (finalBi === 0) {
      // ateşböcekleri dağınık yerlerden gelip Çıra'nın üstünde yukarı akan bir yol olur; tepede maden kirişleri belirir
      var kir = kolay((p - 2.0) / 1.2);
      if (kir > 0) {
        parilti(cx, h * 0.1, 120 * u, '255,190,120', 0.35 * kir);
        ctx.globalAlpha = kir; ctx.fillStyle = '#6e4223';
        ctx.fillRect(cx - 70 * u, h * 0.04, 12 * u, h * 0.12); ctx.fillRect(cx + 58 * u, h * 0.04, 12 * u, h * 0.12);
        ctx.fillStyle = '#a2693a'; ctx.fillRect(cx - 80 * u, h * 0.04, 160 * u, 12 * u);
        ctx.globalAlpha = 1;
      }
      for (i = 0; i < 30; i++) {
        var sx0 = ((i * 97) % 100) / 100 * w, sy0 = ((i * 61 + 13) % 100) / 100 * h;
        var k = kolay((p - 0.6 - i * 0.03) / 1.5);
        var yol = (i / 30 + (p > 2.1 ? (p - 2.1) * 0.12 : 0)) % 1;
        var tx = cx + Math.sin(i * 1.7 + t * 2) * 10 * u, ty = cy - 30 * u - yol * (cy - 30 * u - h * 0.14);
        var fx = sx0 + (tx - sx0) * k, fy = sy0 + (ty - sy0) * k;
        parilti(fx, fy, 9 * u, '232,242,124', 0.8);
        ctx.fillStyle = '#fbffd8'; ctx.beginPath(); ctx.arc(fx, fy, 1.8 * u, 0, Math.PI * 2); ctx.fill();
      }
    } else if (finalBi === 1) {
      // maden: iki direk, kirişler; fenerler alttan yukarı bir bir yanar
      ctx.fillStyle = '#4a2f18'; ctx.fillRect(w * 0.1, 0, 10 * u, h); ctx.fillRect(w * 0.9 - 10 * u, 0, 10 * u, h);
      for (i = 0; i < 6; i++) {
        var ly = h * (0.6 - i * 0.095), lx = i % 2 ? w * 0.74 : w * 0.26, yan = kolay((p - 0.9 - i * 0.4) / 0.3);
        ctx.fillStyle = '#6e4223'; ctx.fillRect(i % 2 ? w * 0.5 : w * 0.1, ly - 30 * u, w * 0.4, 6 * u);
        ctx.strokeStyle = 'rgba(160,140,120,.8)'; ctx.lineWidth = 1.5 * u; ctx.beginPath(); ctx.moveTo(lx, ly - 24 * u); ctx.lineTo(lx, ly - 10 * u); ctx.stroke();
        finalFener(lx, ly, u, yan * (0.9 + 0.1 * Math.sin(t * 9 + i)));
      }
    } else if (finalBi === 2) {
      // kristal: Çıra'dan yayılan ışık dalgası kristallere değdikçe çınlarlar
      var R = (p - 0.8) * w * 0.55;
      if (R > 0 && R < h * 1.2) { ctx.strokeStyle = 'rgba(200,180,255,' + Math.max(0, 0.6 - R / (h * 1.4)) + ')'; ctx.lineWidth = 3 * u; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke(); }
      KRISTAL.forEach(function (kr, j) {
        var x = kr[0] * w, y = kr[1] * h, an = p - kristalAn(j), parla = an > 0 ? 0.55 + 0.45 * Math.exp(-an * 2.5) : 0;
        if (parla) parilti(x, y, 46 * u, '180,150,255', 0.6 * parla);
        var s2 = (14 + (j % 3) * 4) * u;
        ctx.fillStyle = parla ? 'rgba(' + Math.round(150 + 105 * parla) + ',' + Math.round(130 + 110 * parla) + ',255,1)' : '#2e2848';
        ctx.beginPath(); ctx.moveTo(x, y - s2 * 1.6); ctx.lineTo(x + s2 * 0.6, y); ctx.lineTo(x, y + s2 * 0.5); ctx.lineTo(x - s2 * 0.6, y); ctx.closePath(); ctx.fill();
      });
    } else if (finalBi === SARNIC) {
      // sarnıç (plan §3): havuzun dibindeki ışık yükselir, ateşböceklerine dönüşür, kanaldan yukarı akar; tepede kova dolu çıkar
      var su = h * 0.72, yuks = kolay((p - 0.6) / 1.2), akis = kolay((p - 1.6) / 1.6), kova = kolay((p - 3.0) / 1.0);
      ctx.fillStyle = 'rgba(22,64,59,0.9)'; ctx.fillRect(0, su, w, h - su); // havuz
      ctx.strokeStyle = 'rgba(120,225,205,0.35)'; ctx.lineWidth = 1.5 * u;
      for (i = 0; i < 3; i++) { ctx.beginPath(); for (var sx = 0; sx <= w; sx += 8 * u) ctx.lineTo(sx, su + i * 10 * u + Math.sin(sx / (30 * u) + t * 1.5 + i) * 2 * u); ctx.stroke(); }
      ctx.fillStyle = 'rgba(6,22,20,0.75)'; ctx.fillRect(cx - 26 * u, 0, 6 * u, su); ctx.fillRect(cx + 20 * u, 0, 6 * u, su); // kanal duvarları
      var ix = cx, iy = h * 0.9 + (su - h * 0.9) * yuks; // havuzdaki ışık
      if (akis < 1) parilti(ix, iy, (40 + 30 * yuks) * u, '120,225,205', 0.7 * (1 - akis));
      for (i = 0; i < 24; i++) {
        var gec = kolay((p - 1.6 - i * 0.05) / 1.4); if (gec <= 0) continue;
        var ay = iy - gec * (iy - h * 0.12) + ((i * 37) % 11) * u, ax = cx + Math.sin(i * 1.9 + t * 2.4) * 9 * u;
        parilti(ax, ay, 8 * u, '232,242,124', 0.8 * (1 - kova * 0.5));
        ctx.fillStyle = '#fbffd8'; ctx.beginPath(); ctx.arc(ax, ay, 1.7 * u, 0, Math.PI * 2); ctx.fill();
      }
      var ky2 = h * 0.04 + (1 - kova) * -40 * u + kova * 30 * u; // kova yukarıda belirir, dolu sallanır
      if (kova > 0) {
        ctx.globalAlpha = kova;
        ctx.strokeStyle = 'rgba(190,180,160,.8)'; ctx.lineWidth = 1.5 * u; ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(cx, ky2); ctx.stroke();
        ctx.save(); ctx.translate(cx, ky2); ctx.rotate(Math.sin(t * 1.6) * 0.06);
        ctx.fillStyle = '#5a4430'; ctx.beginPath(); ctx.moveTo(-16 * u, 4 * u); ctx.lineTo(16 * u, 4 * u); ctx.lineTo(12 * u, 30 * u); ctx.lineTo(-12 * u, 30 * u); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(120,225,205,.95)'; ctx.fillRect(-14 * u, 4 * u, 28 * u, 5 * u);
        parilti(0, 6 * u, 40 * u, '232,242,124', 0.5);
        ctx.restore(); ctx.globalAlpha = 1;
      }
      cy = su - 30 * u;
    } else {
      // kule: Çıra fenere yükselir, fener yanar, ışık bütün kuyuya yayılır
      var fy2 = h * 0.2, yuk = kolay((p - 0.7) / 1.6), tut = kolay((p - 2.3) / 0.8);
      if (tut > 0) {
        ctx.fillStyle = 'rgba(255,200,120,' + (0.16 * tut) + ')'; ctx.fillRect(0, 0, w, h);
        ctx.save(); ctx.translate(cx, fy2); ctx.rotate(t * 0.15);
        for (i = 0; i < 10; i++) { ctx.rotate(Math.PI / 5); ctx.fillStyle = 'rgba(255,214,150,' + (0.08 * tut) + ')'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-12 * u, -h); ctx.lineTo(12 * u, -h); ctx.closePath(); ctx.fill(); }
        ctx.restore();
        parilti(cx, fy2, (60 + 200 * tut) * u, '255,200,120', 0.6 * tut);
      }
      ctx.fillStyle = '#1b1c21'; ctx.fillRect(cx - 34 * u, fy2 + 16 * u, 68 * u, h * 0.5);
      ctx.fillStyle = tut > 0 ? 'rgba(255,214,150,' + (0.3 + 0.6 * tut) + ')' : '#2a2c34'; ctx.fillRect(cx + 10 * u, fy2 + 60 * u, 12 * u, 18 * u);
      finalFener(cx, fy2, u * 1.4, tut);
      cy = cy + (fy2 - cy) * yuk;
      if (yuk >= 1 && tut > 0) cy = -999; // Çıra fenerin içinde
    }
    // Çıra
    if (cy > 0) {
      parilti(cx, cy, (34 + (finalBi === 2 ? 30 * kolay((p - 0.8) / 2) : 0)) * u, '255,150,80', 0.6);
      if (KK) KK.ciz(ctx, cx, cy, 9 * u, t, look(), { x: 0, y: -1 }); else korCiz(ctx, cx, cy, 9 * u, t, look().govde || COL.kahraman, look().govde2 || COL.kahramanKoyu);
    }
    // metin
    var buyuk = document.documentElement.classList.contains('buyuk-yazi'), ya = kolay((p - 2.8) / 0.6);
    if (ya > 0) {
      ctx.globalAlpha = ya; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      var ty2 = h * 0.76;
      ctx.font = '800 ' + (buyuk ? 24 : 21) + 'px "Baloo 2", system-ui, sans-serif'; ctx.fillStyle = '#ffd08a';
      ctx.fillText(B.final.baslik, cx, ty2);
      ctx.font = '500 ' + (buyuk ? 17 : 15) + 'px "Figtree", system-ui, sans-serif'; ctx.fillStyle = 'rgba(231,238,233,.92)';
      satirla(B.final.metin, Math.min(w - 48, 380)).forEach(function (ln, li) { ctx.fillText(ln, cx, ty2 + (buyuk ? 34 : 30) + li * (buyuk ? 24 : 21)); });
    }
    if (p > 4) {
      ctx.globalAlpha = 0.55 + 0.25 * Math.sin(t * 3); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
      ctx.font = '600 12px "Figtree", system-ui, sans-serif'; ctx.fillStyle = '#9fb0ac'; ctx.fillText('dokun', cx, h - 20);
    }
    ctx.restore();
  }

  // ---------- döngü ----------
  var acc = 0, lastT = 0;
  function frame(t) {
    requestAnimationFrame(frame);
    if (gecis && sim && !$('oyunEkrani').hidden) { var dtg = Math.min(0.05, (t - (lastT || t)) / 1000); lastT = t; gecisKare(t, dtg); return; } // v0.99.74: OYNA geçişi (motor beklemede; düzen okunmaz)
    if (P2 && !(mode === 'level' && sim && sim.tutus && sim.tutus.bas !== null)) P2.sifirla(); // pilot 2: uzayan menzil yalnız alevliyken
    if (paused || !sim) { lastT = 0; return; }
    // oyun ekranı gizliyse (menüye başka yoldan geçildi) çizme ve ilerleme: boyutu 0 tuvale çizim hata verir, pil harcar
    if (canvas.offsetParent === null) { lastT = 0; return; }
    var dt = Math.min(0.05, (t - (lastT || t)) / 1000); lastT = t;
    if (mode === 'kapisma') kapKare(dt);
    else if (sim.status === 'play') {
      acc += dt * zamanOlcek(dt);
      var n = 0;
      while (acc >= CFG.DT && n < 8) { motorAdim(); if (kosu) kosu.adim(); acc -= CFG.DT; n++; if (sim.status !== 'play') break; }
      if (n === 8) acc = 0;
      if (bekleyen) bekleyeniAt();
      if (HY) HY.ornekle(hayaletKayit, sim);
    } else if (sim.status === 'won' && winT !== null) {
      winT += dt;
      if (!sim.goal) { sim.p.px = sim.p.x; sim.p.py = sim.p.y; sim.p.y -= 70 * dt * Math.max(0, 1 - winT); if (winT > 1 && !resultShown) showEndlessResult(); } // Günlük bitiş (v0.96)
      else {
      sim.p.px = sim.p.x; sim.p.py = sim.p.y;
      sim.p.x += (sim.goal.x - sim.p.x) * Math.min(1, dt * 8);
      sim.p.y += (sim.goal.y + 34 - sim.p.y) * Math.min(1, dt * 8);
      if (winT > 0.35) { sim.goal.y -= 420 * dt; sim.p.y = sim.goal.y + 34; }
      if (winT > 1.1 && !resultShown && finalT === null) { if (finalBekliyor()) finalBasla(); else showLevelResult(); }
      if (finalT !== null) { finalT += dt; finalSes(); if (finalT > FINAL_SURE) finalBitir(); }
      }
    } else if (sim.status === 'dead' && deadT !== null) {
      deadT += dt;
      if (mode === 'level' && deadT > (P2 && sim.kontrol ? 0.4 : 0.75)) { // pilot 2: fenerden dönüş çabuk
        if (sim.def.fenerli && E.fenerDon(sim)) { deaths++; deadT = null; acc = 0; perde = 1; trail = []; bekleyen = null; } // son yanan fenerden
        else { istatBitir('olum'); deaths++; if (sonmeKartBak()) deadT = null; else { var skN = skNeden(), skW = sk.why; reset(); sonmeHatirBak(skN, skW); } } // v0.99.66: sönme kartı, 3. sönmede hatırlatma
      }
      else if (mode === 'endless' && deadT > 0.6 && !resultShown && !devamDurum) { if (devamUygun()) devamTeklif(); else showEndlessResult(); }
    }
    handleEvents();
    if (window.KuyuMuzik) window.KuyuMuzik.yogunluk(sim.status === 'play' && sim.combo >= 2 ? (sim.combo - 1) / 12 : 0);
    if (mode === 'endless' && sim.status === 'play') { var nb = bolgeY(sim.topY); if (nb !== sonsuzBolge) { /* en yüksek noktaya göre: sınırda inip çıkınca tekrar etmez */ sonsuzBolge = nb; MZ.sahne(BOLGELER[nb].id); floatText(sim.p.x, sim.p.y - 40, BOLGELER[nb].ad, 'rgb(' + BOLGELER[nb].isik + ')', 18); bolgeDuyur(nb, E.meters(sim) + ' m'); } }
    if (!paused && mode !== 'kapisma') etiketKare(); // v0.99.67: bölüm içinde kart yok, asılı etiket (maçta yok)
    kameraIlerlet(dt);
    render(t, dt);
    updateHud();
  }

  // ---------- Kapışma (v0.99.31, İstişare 11 Görev 1; v0.99.35 arayüz: docs/istisare-11-arayuz.md §3–§11) ----------
  // Ana ekrandaki Kapışma etiketinden (js/screens.js) açılır; deneme adresi ?kapisma=yaris|otuz|su|cark&bot=0–4&tohum=N (ücret yok).
  // Akış: rakip aranıyor (bot döneminde 1,5–3 sn) → (ranked) çark → maç kartı → 3·2·1 → maç → sonuç. Maç başlamadan girdi sayılmaz.
  // Maçta duraklat yok (iki tarafın saati aynı): duraklat düğmesi "Maçtan çık?" sorar, çıkan yenilir (ranked'de giriş altını gider).
  // Rakip yalnız konum akışından soluk çizilir (karakterin silik hattı; efekt, ses, titreşim yok); maç kuralları js/kapisma.js'de.
  var KAP = window.KuyuKapisma || null, kap = null, kapAyar = null;
  // v0.99.112: öğretim yolu, yalnız ?yaris=2; v0.99.193: yeni kurallar herkeste geçerliyken haber kartının "Dersleri gör" düğmesi için de
  var YARIS = !!(window.KuyuGorunum && window.KuyuGorunum.yaris), HABER = !!(window.KuyuGorunum && window.KuyuGorunum.haber) && !PILOT;
  var OGR = YARIS || HABER ? window.KuyuOgretim || null : null;
  function ilerlemis() { return Object.keys(save.best || {}).length > 0 || save.maxLevel > 1 || !!(save.endless && save.endless.meters > 0) || !!save.daily || !!save.haftalik || !!(save.kapisma && save.kapisma.mac > 0); }
  // eski: yarış ilk görüldüğünde ilerlemesi olan oyuncu; dersler ona kendiliğinden açılmaz (js/ogretim.js → teklifGerek)
  if (OGR && YARIS && (!save.yaris || save.yaris.eski == null)) yarisKayit().eski = ilerlemis() ? 1 : 0;
  if (OGR && OGR.bastan && save.yaris) { save.yaris.ders = 0; save.yaris.eski = 0; save.yaris.teklif = 0; persist(); } // ?ogretim=1: yeni oyuncu gibi baştan
  // Kuralın değiştiğini söyleyen kart yalnız eski oyuncuya, bir kez; ilerlemesi olmayan zaten yeni kuralla başlar (işaret kayda sonraki yazışta girer)
  function kuralHaber() { if (!HABER || save.seen.kural) return false; if (ilerlemis()) return true; save.seen.kural = 1; return false; }
  kuralHaber();
  if (KAP && KAP.MAKARA) KAP.MAKARA.acik = MAKARA_YAYIN; // v0.99.57: Sarnıç bayrağından ayrıldı
  if (KAP && KAP.OTUZ) KAP.OTUZ.acik = !/[?&]otuz=eski(&|$)/.test(location.search); // v0.99.55: 30 Saniye puan kuralı varsayılan (Törehan 07/12); ?otuz=eski karşılaştırma
  function otuzYeni(ag) { return ag ? ag.kural === 'puan' : !!(KAP && KAP.OTUZ && KAP.OTUZ.acik); } // ağ maçı: sunucunun bildirdiği oda kuralı (protokol 2) // v0.99.53: makara Yarış ve 30 Saniye'de (176'yı geçene), bayrak arkasında
  // Rank ve özel görev (v0.99.36 mekanik, v0.99.37 arayüz; docs/istisare-11-rank.md): ranked açılınca (10. bölüm) rank da açık.
  // Bot döneminde "deneme sezonu" (aylık geçiş işler; genel eşleşmede sıfırlanır); kayıt cihazda (save.rank), 5b'de sunucuya.
  var RNK = window.KuyuRank || null, RANK_ZORLA = /[?&]rank=1(&|$)/.test(location.search);
  function rankAcik() { return !!(RNK && (RANK_ZORLA || rankedAcik())); }
  function rankKayit() { save.rank = RNK.duzelt(save.rank, RNK.ayAnahtar(new Date())); return save.rank; } // v0.99.37: aylık sezon
  var KAP_AD = { yaris: 'Yarış', otuz: '30 Saniye', su: 'Sudan Kaç', tirman: 'Tırmanma yarışı' };
  var KAP_KURAL = { yaris: 'İlk tepeye varan kazanır', otuz: 'En yüksek hıza ulaşan kazanır', su: 'Su hızlanarak yükselir, son kalan kazanır', tirman: 'Bitişe en kısa sürede var' };
  function kapKural(mod, ag) { return mod === 'otuz' && otuzYeni(ag) ? 'Puan: en yüksek hız + yükseklik ÷ 3' : mod === 'tirman' && ag ? 'Bitişe ilk varan kazanır' : KAP_KURAL[mod]; }
  var KAP_RENK = { yaris: '#5ec8ff', otuz: '#ffe066', su: '#5fd38d', tirman: '#5ec8ff' };
  // v0.99.110 (Görev 38, docs/yaris.md): tırmanma yarışı denemesi (?yaris=2), tek başına: rakip yok, en iyi süre ayrı deneme kaydında (save.yaris)
  function yarisKayit() { if (!save.yaris) save.yaris = { en: null, kos: 0 }; return save.yaris; }
  // Kayıt: son oynanan sıradan mod, bot gücü (bot döneminde kazanınca bir kademe güçlenir, kaybedince zayıflar), maç sayıları
  // v0.99.38: yeni kayıtta bot en zayıf kademeden (Acemi) başlar (Kapışma ilk günden açık; Törehan 06/12)
  // v0.99.69 (Görev 11b): Sudan Kaç su deneme takvimi ?su=a | ?su=a2 (?su=0 kapatır); oturum boyunca kalır, yalnız bot maçında (js/kapisma.js → AYAR.su.deneme)
  var SU_DENEME = (function () {
    try { var m = /[?&]su=(a2|a|0)(&|$)/.exec(location.search); if (m) { if (m[1] === '0') sessionStorage.removeItem('hoook.suDeneme'); else sessionStorage.setItem('hoook.suDeneme', m[1]); }
      var v = sessionStorage.getItem('hoook.suDeneme'); return v === 'a' || v === 'a2' ? v : null; } catch (e) { return null; }
  })();
  // v0.99.88 (Görev 25 B, docs/fark-kapanmasi.md): fark kapanması denemesi ?fark=1 | 2 (?fark=0 kapatır); oturum boyunca kalır,
  // yalnız Sıradan bot maçında (ranked, canlı ve oda bugünkü kuralla; js/kapisma.js → FARK). Deneme maçları ölçüme gönderilmez.
  var FARK_DENEME = (function () {
    try { var m = /[?&]fark=(1|2|0)(&|$)/.exec(location.search); if (m) { if (m[1] === '0') sessionStorage.removeItem('hoook.fark'); else sessionStorage.setItem('hoook.fark', m[1]); }
      var v = sessionStorage.getItem('hoook.fark'); return v === '1' || v === '2' ? +v : null; } catch (e) { return null; }
  })();
  function kapKayit() { if (!save.kapisma) save.kapisma = { son: null, guc: 0, mac: 0, galip: 0 }; return save.kapisma; }
  // o: { deneme (adres: ücret ve kayıt yok), ara: false (rövanş: arama atlanır) }
  function startKapisma(mod, guc, tohum, o) {
    if (!KAP) return;
    o = o || {};
    var ranked = mod === 'cark';
    if (ranked && !o.deneme && EKO.altinEksik(save) > 0) { kapEksikGoster(); return; }
    istatBitir('terk');
    dailyKey = null; weekKey = null; meydan = null; sarkitDeneme = false; yuzDeneme = 0;
    mode = 'kapisma'; yeni = false; deaths = 0;
    var K0 = kapKayit();
    if (!ranked && !o.deneme && !o.ag) { K0.son = mod; persist(); }
    // o.ag (Görev 5a, arkadaş odası; js/arkadas.js): { kanal, tur, mod, tohum, enY, baslaAn (yerel ms), ad, gor, koltuk, ... }.
    // Arkadaş maçı sıradan sayılır ama kayda geçmez: altın, rank, bot gücü, özel görev yok.
    kapAyar = { mod: mod, ranked: ranked, guc: guc == null ? K0.guc : guc, sabitGuc: guc != null, tohum: tohum, uc: /[?&]cark=3(&|$)/.test(location.search),
      deneme: !!o.deneme || !!o.ag, ara: o.ara !== false, ag: o.ag || null, ders: o.ders || 0 };
    $('puan').hidden = false;
    reset();
  }
  function kapEksikGoster() { if (window.KuyuScreens && window.KuyuScreens.kapEksik) window.KuyuScreens.kapEksik(); }
  function kapKur() {
    if (window.KuyuScreens && window.KuyuScreens.hikayeKapat) window.KuyuScreens.hikayeKapat(); // v0.99.44: Hikâye'den kalan kart maç kartının, sayımın üstünde kalmasın
    var A = kapAyar, r = KAP.rng((Date.now() ^ (Math.random() * 1e9)) >>> 0);
    var tohum = A.tohum != null ? A.tohum >>> 0 : null, mod = A.mod;
    A.tohum = null; // rövanş ve yeni maç: yeni parkur
    if (A.ranked) { if (tohum == null) tohum = (r() * 4294967296) >>> 0; mod = KAP.cark(tohum, A.uc); } // ranked: mod tohumdan (ileride sunucu)
    else if (tohum == null) tohum = KAP.havuzTohum(mod, r); // sıradan: botla elenmiş havuzdan
    var enYuksek = siradakiBolum() - 1; // parkurda yalnız Hikâye'de öğrenilen halka türleri
    var gorev = null;
    if (A.ranked && rankAcik()) { // v0.99.36: bot gücü gizli güç puanından, Gold'dan itibaren üç dilimli çark, maç başına özel görev
      var rk = rankKayit();
      if (!A.sabitGuc) A.guc = RNK.botSec(rk.guc);
      mod = KAP.cark(tohum, A.uc || RNK.ucDilim(rk.puan));
      gorev = KAP.gorevSec(mod, tohum, RNK.bant(rk.puan));
    }
    var AGK = A.ag;
    if (AGK && pauseOpen) closePause(); // v0.99.111: ısınmada çık sorusu açıkken rakip bulunursa
    if (AGK) { // arkadaş odası: mod, tohum ve öğrenilen türler (iki oyuncudan az olanınki) sunucudan; iki tarafta aynı parkur
      mod = AGK.mod; tohum = KAP.havuzTohum(mod, KAP.rng(AGK.tohum)); gorev = null;
    }
    var tek = mod === 'tirman' && !AGK; if (tek) { gorev = null; A.ara = false; } // v0.99.111: canlı tırmanma (AGK) iki kişilik
    var rakip = AGK ? new KAP.AgKaynagi(AGK.ad) : tek ? new KAP.TekKaynak() : new KAP.BotKaynagi(A.guc, (r() * 4294967296) >>> 0);
    var acikT = KAP.acikTurler(AGK ? AGK.enY : enYuksek);
    if (AGK && acikT.makara) acikT.makara = AGK.makara === true; // v0.99.57: odada makara yalnız iki taraf protokol 3 ise (sunucu basla.makara)
    kap = { mod: mod, tohum: tohum, ders: tek ? A.ders | 0 : 0, isaretBitti: false, mac: new KAP.Mac({ mod: mod, tohum: tohum, def: tek && A.ders ? OGR.kur(A.ders) : null, rakip: rakip, acik: acikT, ag: !!AGK, tavan: AGK && AGK.tavan, boy: AGK && AGK.boy, suDeneme: AGK || mod !== 'su' ? null : SU_DENEME, firlat: AGK ? null : FIRLAT_ADAY, fark: AGK || A.ranked ? null : FARK_DENEME }), donus: 0, sonT: 0, makara: !!acikT.makara && mod !== 'su',
      faz: 'hazir', zam: [], raf: 0, ucret: false, sonmeT: null, rekorVy: 0, ziplaT: 0, gizliT: null, r: r, gorev: gorev, yeniOyuncu: enYuksek < 3,
      ag: AGK, buf: [], ornekT: 0, paketT: -1, sonGitti: false, bekT: 0, benKopuk: false, rovans: null, tek: tek };
    if (tek) kap.makara = false;
    sim = kap.mac.sim(); def = sim.def;
    $('baslik').textContent = kap.ders ? dl('Öğretim {a}/{b}', { a: kap.ders, b: OGR.SAYI }) + (OGR.ders(kap.ders).sure ? '' : ' · ' + dl(def.name)) : dl(KAP_AD[mod]) + (A.ranked ? ' · ' + dl('Ranked') : '');
    if (kap.ders) $('puan').hidden = !OGR.ders(kap.ders).sure; // süre sayacı yalnız mini yarışta
    var ilk = A.ranked || (A.ara && !AGK) ? 'ara' : 'kart';
    A.ara = true;
    kapPerde(ilk);
  }
  // Maç dışına çıkınca (ana menü, başka mod, yeni maç): zamanlayıcılar, perde, ray ve çık sorusu kapanır
  function kapTemizle() {
    if (kap) { kap.zam.forEach(clearTimeout); kap.zam = []; cancelAnimationFrame(kap.raf); if (kap.canli) { kap.canli.iptal(); kap.canli = null; } } // v0.99.61: canlı arama kuyruktan çıkar
    $('kapPerde').hidden = true; $('kapPerde').className = 'kap-perde'; $('kapRay').hidden = true; $('kapCik').hidden = true;
    $('puan').classList.remove('son5');
  }
  function kapZam(fn, ms) { var k = kap; k.zam.push(setTimeout(function () { if (kap === k) fn(); }, ms)); }
  // Bir kare: iki taraf aynı sim zamanında ilerler (yavaşlatma yok: rakiple aynı saat). Maç öncesi saat durur.
  function kapKare(dt) {
    var M = kap.mac;
    if (kap.faz !== 'mac') return;
    if (!M.bitti) {
      acc += dt; var n = 0;
      while (acc >= CFG.DT && n < 8 && !M.bitti) { M.adim(); acc -= CFG.DT; n++; }
      if (n === 8) acc = 0;
      if (bekleyen && sim.status === 'play') bekleyeniAt();
      if (M.oy.donus !== kap.donus) { kap.donus = M.oy.donus; anlar.sonme = null; anlar.yanma = { t0: lastT }; perde = Math.max(perde, 0.6); trail = []; deadT = null; } // düşüşten son halkaya dönüş
      if (kap.ag) {
        kapAgGonder();
        if (M.oySon && !resultShown) { kap.bekT += dt; if (kap.bekT > 0.8) kapSonuc(); } // kendi maçın bitti: kart açılır, karar beklenir
      }
    } else if (!resultShown) { kap.sonT += dt; if (kap.sonT > 1) kapSonuc(); }
  }

  // ---------- maç öncesi perde (§4–§6) ----------
  function kapPerde(faz) {
    var P = $('kapPerde'), ic = $('kpIc'), A = kapAyar, M = kap.mac;
    kap.faz = faz; cancelAnimationFrame(kap.raf);
    P.hidden = false; P.className = 'kap-perde faz-' + faz;
    active = null; bekleyen = null;
    if (faz === 'ara') {
      ic.innerHTML = '<div class="kp-aski"><canvas class="kp-cira kp-cira-ip" id="kpCira" width="160" height="146" aria-hidden="true"></canvas>' +
        '<div class="kp-tabela"><h2 id="kpBaslik">' + dl('Rakip aranıyor') + '</h2><p class="kp-sure" id="kpSure">0:00</p></div></div>' +
        '<button type="button" class="kp-vazgec" id="kpVazgec">' + dl('Vazgeç') + '</button>';
      $('kpVazgec').onclick = kapVazgec;
      $('kpVazgec').focus({ preventScroll: true });
      var t0 = performance.now(), bul = 1500 + kap.r() * 1500; // bot döneminde 1,5–3 sn (Görev 5: gerçek arama)
      var sure = function () { var s = Math.floor((performance.now() - t0) / 1000); if ($('kpSure')) $('kpSure').textContent = '0:' + (s < 10 ? '0' : '') + s; };
      var iv = setInterval(sure, 250); kap.zam.push(iv);
      kapCiraSal(t0);
      var botBul = function () {
        clearInterval(iv); $('kpBaslik').textContent = dl('Rakip bulundu'); $('kpSure').textContent = dl(M.rakip.ad) + ' · ' + dl('yapay');
        tone(660, 0.1, 'triangle', 0.05); setTimeout(function () { tone(990, 0.14, 'triangle', 0.05); }, 90); buzz(12);
        kapZam(function () { kapPerde(A.ranked ? 'cark' : 'kart'); }, 700);
      };
      // v0.99.61 (Görev 5b; v0.99.63'ten beri herkese açık, kapatma js/canli.js → ACIK, ?canli=0): Sıradan'da gerçek rakip aranır; 15 sn'de yoksa ya da sunucuya ulaşılamazsa aynı bot maçı (oyuncu hata görmez).
      // Eşleşince maç canli.js'den ağ moduyla başlar (startKapisma o.ag; bu perde ve zamanlayıcıları kapanır).
      if (!A.ranked && !A.ag && window.KuyuCanli && window.KuyuCanli.acik()) {
        var kc = kap, dus = function () { if (kap === kc && kc.faz === 'ara') { kc.canli = null; kapOlay('k_bot', Math.round((performance.now() - t0) / 1000)); kapZam(botBul, 300); } };
        kap.canli = window.KuyuCanli.ara(kap.mod, { bot: dus });
      } else kapZam(botBul, bul);
    } else if (faz === 'cark') {
      ic.innerHTML = '<div class="kp-aski kp-cark-aski"><i class="kp-ip" aria-hidden="true"></i><canvas class="kp-cark" id="kpCark" width="240" height="240" aria-hidden="true"></canvas>' +
        '<div class="kp-tabela"><h2 id="kpBaslik">' + dl('Çark dönüyor') + '</h2><p class="kp-sure" id="kpSure">&nbsp;</p></div></div>';
      kapCarkCevir();
    } else if (faz === 'kart' && kap.ders) { // v0.99.112: öğretim dersi: ad ve tek cümle; sayım yalnız mini yarışta
      var DR = OGR.ders(kap.ders);
      ic.innerHTML = '<div class="kp-mod" style="--kp-renk:' + KAP_RENK.tirman + '"><b>' + dl(DR.ad) + '</b><span>' + dl(DR.kural) + '</span></div>' +
        '<div class="kp-sayim-aski" id="kpSayim" hidden><i class="kp-ip" aria-hidden="true"></i><b id="kpSayi">3</b></div>';
      kapZam(function () { if (DR.sure) kapPerde('sayim'); else kapBasla(); }, DR.sure ? 1600 : 3200);
    } else if (faz === 'kart' && kap.tek) { // tırmanma yarışı: rakipsiz sade kart (mod, kural, en iyi süre), sonra 3·2·1
      var yk = yarisKayit();
      ic.innerHTML = '<div class="kp-mod" style="--kp-renk:' + KAP_RENK.tirman + '"><b>' + dl(KAP_AD.tirman) + '</b><span>' + dl(KAP_KURAL.tirman) + '</span></div>' +
        '<p class="kp-ipucu">' + (yk.en != null ? dl('En iyi süren: {s}', { s: sureYazi(yk.en) }) : dl('Düşersen son halkana dönersin')) + '</p>' + kapTezYazi() +
        '<div class="kp-sayim-aski" id="kpSayim" hidden><i class="kp-ip" aria-hidden="true"></i><b id="kpSayi">3</b></div>';
      kapZam(function () { kapPerde('sayim'); }, 1600);
    } else if (faz === 'kart') {
      var ad = (save.profile && save.profile.name) || dl('Tırmanıcı'), SUS = yarisKartSus(A.ag, 'ben', profilSus());
      ic.innerHTML = '<div class="kp-kartlar">' +
        '<div class="kp-oy kp-sen"><i class="kp-civi" aria-hidden="true"></i><span class="kp-cv"><canvas id="kpSenC" width="96" height="96" aria-hidden="true"></canvas>' + (SUS.cerceve ? '<img class="kp-cerceve" src="' + SUS.cerceve + '" alt="">' : '') + '</span><b>' + (SUS.rozet ? '<img class="kp-rozet" src="' + SUS.rozet + '" alt="">' : '') + dl('Sen') + '</b><small>' + kapAdTemiz(ad) + '</small>' + yarisKartRank(A.ag, 'ben') + '</div>' + // v0.99.60: kuşanılan çerçeve ve rozet (bot döneminde yalnız oyuncunun)
        '<span class="kp-vs" aria-label="' + dl('karşı') + '">VS</span>' +
        kapRakipKart(A, M) +
        '</div>' +
        '<div class="kp-mod" style="--kp-renk:' + KAP_RENK[kap.mod] + '"><b>' + dl(KAP_AD[kap.mod]) + (A.ranked || (A.ag && A.ag.ranked) ? ' · ' + dl('Ranked') : '') + '</b><span>' + (kap.mod === 'tirman' && A.ag && A.ag.tavan ? dl('Bitişe ilk varan kazanır; {n} sn dolunca yüksekte olan', { n: A.ag.tavan }) : dl(kapKural(kap.mod, A.ag))) + '</span></div>' +
        (kap.yeniOyuncu ? '<p class="kp-ipucu">' + dl('Sol yarı sola, sağ yarı sağa kanca atar') + '</p>' : '') + // v0.99.38: ilk bölümleri geçmemiş oyuncuya
        kapTezYazi() +
        (kap.gorev ? '<div class="kp-gorev-aski"><i class="kp-ip" aria-hidden="true"></i><div class="kp-gorev" role="note" aria-label="' + dl('Görev: {g}', { g: kapGorevYazi(kap.gorev) }) + ' · +' + RNK.GOREV + '">' +
          IKS(KAP_GOREV_IK[kap.gorev.id]) + '<span><small>' + dl('Görev') + '</small><b>' + kapGorevYazi(kap.gorev) + '</b></span><em>+' + RNK.GOREV + '</em></div></div>' : '') +
        (A.ranked ? '<div class="kp-pot" id="kpPot">' + IKS('sikke') + '<span>' + dl('{a} + {a} → Kazanan {k}', { a: EKO.ALTIN.giris, k: EKO.ALTIN.kazanc }).replace('→', IKA('ok')) + '</span></div>' : '') +
        '<div class="kp-sayim-aski" id="kpSayim" hidden><i class="kp-ip" aria-hidden="true"></i><b id="kpSayi">3</b></div>';
      kapKartCiz();
      // v0.99.57: parkurda makara varsa ve kart görülmediyse maç öncesi bir kez makara kartı (maç sırasında kart açılmaz). Botla: sayım
      // kart kapanınca başlar. Odada sayım sunucunun anında başladığından kart sayımla kapanır.
      var mkKart = !save.seen.makara && kap.makara;
      if (mkKart && !A.ag) { kapKartBekle = function () { kapKartBekle = null; if (kap && kap.faz === 'kart') kapZam(function () { kapPerde('sayim'); }, 600); }; kapZam(kapMakaraKart, 500); return; }
      if (mkKart) kapZam(kapMakaraKart, 300);
      // arkadaş odası: 3·2·1 sunucunun ortak anında biter (iki tarafta aynı); bot: kart 2 sn
      kapZam(function () { kapPerde('sayim'); }, A.ag ? Math.max(200, A.ag.baslaAn - Date.now() - 2400) : 2000);
    } else if (faz === 'sayim') {
      if (introOpen && kap.ag) closeIntro();
      var sy = $('kpSayim'), n = 3;
      sy.hidden = false;
      var adim = function () {
        if (n === 0) { if (A.ag && A.ag.baslaAn - Date.now() > 30) { kapZam(adim, A.ag.baslaAn - Date.now()); A.ag.baslaAn = 0; return; } kapBasla(); return; }
        $('kpSayi').textContent = n; sy.classList.remove('sal'); void sy.offsetWidth; sy.classList.add('sal');
        tone(n === 1 ? 1180 : 880, 0.06, 'square', 0.035); buzz(6);
        n--; kapZam(adim, 800);
      };
      adim();
    }
  }
  // v0.99.200: "Rövanş" ile gelen bot maçında (sıradan) kart ve sayım dokununca atlanır. Kurulumdan önce bakılır (kapKur aramayı hep geri açar);
  // makara kartı çıkacaksa dokunuş o karta aittir
  var kapTez = 0;
  function kapTezBak() { kapTez = !kapAyar.ag && !kapAyar.ders && !kapAyar.ranked && kapAyar.ara === false ? performance.now() : 0; }
  function kapTezMi() { return !!kap && kapTez > 0 && !!(save.seen.makara || !kap.makara); }
  function kapTezYazi() { return kapTezMi() ? '<p class="kp-ipucu">' + dl('Dokun, hemen başla') + '</p>' : ''; }
  var KAP_GOREV_IK = { akis: 'akis', tam: 'kanca', bossuz: 'nisan', azKanca: 'metre' };
  // Maç kartında rakip: bot "yapay" (silik siluet), arkadaş odası "arkadaş", canlı eşleşme "oyuncu" + kuşandığı çerçeve ve rozet (v0.99.61)
  function kapEtiket(ag) { return ag ? (ag.canli ? 'oyuncu' : 'arkadaş') : 'yapay'; }
  function kapEtiketSinif(ag) { return 'kp-yapay' + (ag ? (ag.canli ? ' kp-oyuncu' : ' kp-arkadas') : ''); }
  function kapRakipKart(A, M) {
    var SUS = yarisKartSus(A.ag, 'rakip', A.ag && A.ag.canli ? profilSus(A.ag.gor || {}) : { cerceve: null, rozet: null });
    return '<div class="kp-oy kp-rakip"><i class="kp-civi" aria-hidden="true"></i><span class="kp-cv"><canvas id="kpRakipC" width="96" height="96" aria-hidden="true"></canvas>' + (SUS.cerceve ? '<img class="kp-cerceve" src="' + SUS.cerceve + '" alt="">' : '') + '</span>' +
      '<b>' + (SUS.rozet ? '<img class="kp-rozet" src="' + SUS.rozet + '" alt="">' : '') + (A.ag ? adBdi(kapAdTemiz(M.rakip.ad)) : dl(M.rakip.ad)) + '</b><small class="' + kapEtiketSinif(A.ag) + '">' + dl(kapEtiket(A.ag)) + '</small>' + yarisKartRank(A.ag, 'rakip') + '</div>';
  }
  // v0.99.113: Ranked tırmanma maçında iki oyuncunun kademesi (puan sunucudan, basla.puan)
  // v0.99.118: Ranked'de kartın çerçevesi kademenin (puan sunucudan); Sıradan'da rakibin rank çerçevesi ve rozeti gösterilmez (doğrulanamaz)
  function yarisKartSus(ag, kim, SUS) {
    if (!OD || !ag || !ag.canli) return SUS;
    var g = kim === 'ben' ? EKO.kusanilan(save) : ag.gor || {}, o = { cerceve: SUS.cerceve, rozet: SUS.rozet }, rk = /^(cerceve|rozet)-rank-/;
    if (ag.ranked && ag.puan && RNK) { o.cerceve = profilSus({ cerceve: 'cerceve-rank-' + RNK.kademe(ag.puan[kim]) }).cerceve; if (rk.test(g.rozet || '')) o.rozet = null; }
    else if (kim === 'rakip') { if (rk.test(g.cerceve || '')) o.cerceve = null; if (rk.test(g.rozet || '')) o.rozet = null; }
    return o;
  }
  function yarisKartRank(ag, kim) {
    if (!ag || !ag.ranked || !ag.puan || !RNK) return '';
    var k = RNK.kademe(ag.puan[kim]); return '<span class="kp-rank">' + window.KuyuIkon.rozet(k, 'mini') + RNK.KADEMELER[k].ad + '</span>';
  }
  function kapGorevYazi(g) { return dl(g.metin, { n: g.n % 1 ? fmt(g.n, 1) : g.n }); }
  function kapAdTemiz(s) { return String(s || '').replace(/[<>&"]/g, '').slice(0, 16); }
  // v0.99.76: oyuncu adı çeviriden muaf (dil.js → data-dil-yok); yalnız varsayılan ad 'Tırmanıcı' dile göre yazılır
  function adBdi(s) { var a = String(s == null ? '' : s); return '<bdi data-dil-yok>' + (a === 'Tırmanıcı' ? dl(a) : a) + '</bdi>'; }
  // geri sayım bitti: ranked ücreti kesilir (vazgeçilirse ya da rakip bulunmazsa kesilmez), perde yukarı kayar, maç başlar
  function kapBasla() {
    if (!kap || kap.faz === 'mac') return;
    if (kapAyar.ranked && !kapAyar.deneme && !kap.ucret) {
      if (!EKO.altinGiris(save)) { kapTemizle(); goHome(); kapEksikGoster(); return; }
      kap.ucret = true; persist();
      if ($('kpPot')) $('kpPot').innerHTML = IKS('sikke') + '<span>' + dl('Kazanan {k}', { k: EKO.ALTIN.kazanc }) + '</span>';
    }
    tone(1320, 0.16, 'triangle', 0.05); buzz(14);
    kap.faz = 'mac'; acc = 0; lastT = 0; active = null; bekleyen = null;
    kapOlcum('basla');
    var P = $('kapPerde');
    if (reduceMotion) P.hidden = true;
    else { P.classList.add('kalk'); kapZam(function () { P.hidden = true; P.classList.remove('kalk'); }, 320); }
    kapRayKur();
    if (kap.ag) { // nabız: sim durunca da (arka plan) sunucu bağlantıyı canlı görsün; 10 sn'den uzun arka planda maçtan çıkılır
      var k0 = kap, nb = setInterval(function () {
        if (kap !== k0 || k0.mac.bitti) { clearInterval(nb); return; }
        if (k0.gizliT && Date.now() - k0.gizliT > 10000) { clearInterval(nb); kapTerk(); return; }
        k0.ag.kanal.gonder({ t: 'ping', c: Date.now() });
      }, 2000);
      kap.zam.push(nb);
    }
    canvas.focus && canvas.focus({ preventScroll: true });
  }
  // Arkadaş odası: konum örneği saniyede 10, sunucuya yarım saniyede bir paket (özetle); kendi maçın bitince hemen son paket
  function kapAgGonder() {
    var M = kap.mac, T = M.oy.s.t, AGM = window.KuyuKapismaAg;
    if (kap.sonGitti) return;
    if (T + 1e-9 >= kap.ornekT) { kap.buf.push(AGM.ornek(M.oy.durum())); kap.ornekT = Math.floor(T * 10 + 1e-6) / 10 + 0.1; if (kap.buf.length > 20) kap.buf.shift(); }
    if (M.t - kap.paketT >= AGM.PAKET_MS / 1000 || M.oySon) {
      if (M.oySon && kap.buf.length && kap.buf[kap.buf.length - 1][0] < T) kap.buf.push(AGM.ornek(M.oy.durum()));
      if (kap.ag.kanal.gonder({ t: 'k', tur: kap.ag.tur, o: kap.buf, d: M.ozet(), g: M.kayit ? M.kayit.paket(M.oySon, M.imza) : undefined })) { kap.buf = []; if (M.kayit) M.kayit.gitti(); kap.paketT = M.t; if (M.oySon) kap.sonGitti = true; }
    }
  }
  // Oda bağlantısından gelen (js/arkadas.js iletir): rakibin konumu, sunucunun kararı, kopma, rövanş
  function kapAgIleti(m) {
    if (!kap || !kap.ag || mode !== 'kapisma') return false;
    var M = kap.mac;
    if (m.t === 'k') { M.rakip.ekle(m.o, m.d); return true; }
    if (m.t === 'sonuc' && m.tur === kap.ag.tur) {
      var ben = kap.ag.koltuk, rk = ben === 'kuran' ? 'misafir' : 'kuran', rd = m.d && m.d[rk];
      if (M.bitti && M.agKarar) return true;
      M.agSonuc(m.kazanan === 'berabere' ? 'berabere' : m.kazanan === ben ? 'oy' : 'rakip', m.neden);
      M.agKarar = true;
      if (rd) M.sonuc.rakip = { x: 0, y: 0, t: rd.T, m: rd.m, maxVy: rd.maxVy, status: rd.won ? 'won' : 'play', bitisT: rd.bitisT, sondu: rd.sondu };
      if (resultShown) { resultShown = false; kapSonuc(); }
      return true;
    }
    if (m.t === 'rank') { if (kap.ag.ranked) { kap.agRank = m; if (OD) kap.odulRankYeni = odulRank(m); if (resultShown && M.sonuc) yarisRankYaz(); } return true; }
    if (m.t === 'odul') { // v0.99.128: sunucu maçı saydı (hesaplı oyuncu); yeni ödüller sonuç kartına
      if (OD) { kap.odulYeni = (kap.odulYeni || []).concat(OD.kazanYaz(save, m.kazan, window.KuyuOnline.hesapOzet())); GORUNUM = null; persist(); if (resultShown && $('yrOdul')) $('yrOdul').outerHTML = yarisOdulHtml(); }
      return true;
    }
    if (m.t === '_kopuk' || m.t === '_geri') { if (M.kayit) M.kayit.bastan(); kap.benKopuk = m.t === '_kopuk'; lastHud = ''; return true; }
    if (m.t === 'kopuk' || m.t === 'geri') { M.rakip.kopuk = m.t === 'kopuk'; lastHud = ''; return true; }
    if (m.t === 'rovans' || m.t === 'odaya' || m.t === 'ayrildi') { kap.rovans = m; if (resultShown && M.bitti) kapAgRovans(); return true; }
    return false;
  }
  function kapVazgec() { kapTemizle(); goHome(); }
  // v0.99.61 ölçüm (Görev 5b, canlı eşleşme): k_eslesme (gerçek rakip bulundu) / k_bot (15 sn'de bota düştü); bolum = mod no, sure = bekleme sn
  // v0.99.65 (Görev 7): Kapışma ölçümü, toplam sayaç. tur: ks (bot sıradan) | kr (bot Ranked) | kc (canlı) | ko (arkadaş odası)
  // + _basla (geri sayım bitti, maç başladı) | _bitti (sonuç) | _terk (oyuncu maçtan çıktı); bolum = mod no (0 Yarış, 1 30 Saniye,
  // 2 Sudan Kaç), sure = maç süresi sn, ilerleme = kazandı (1/0). Her maçta bir başlangıç, bir son (rövanş yeni maç sayılır).
  function kapOlcum(son) {
    if (!kap || !kap.mac || !kapAyar || !ONLINE || !ONLINE.olay || !KAP) return;
    var ag = kap.ag, M = kap.mac, s = M.sonuc, bas = son === 'basla', k = bas ? '_olcB' : '_olcS';
    if ((kapAyar.deneme && !ag) || kap.mod === 'tirman' || M.suDeneme || M.firlat || M.fark || M[k]) return; // v0.99.111: tırmanma denemesi (canlı da) ölçüme gitmez // v0.99.69: su deneme maçı ölçüme gönderilmez; v0.99.72: fırlatma denemesi de
    M[k] = true;
    var tip = ag ? (ag.canli ? 'kc' : 'ko') : kapAyar.ranked ? 'kr' : 'ks';
    var tur = bas ? 'basla' : s && s.neden === 'terk' && s.kazanan === 'rakip' ? 'terk' : 'bitti';
    ONLINE.olay(tip + '_' + tur, Math.max(0, KAP.MODLAR.indexOf(kap.mod)), bas ? 0 : (s ? s.sure : M.t) || 0, !bas && s && s.kazanan === 'oy' ? 1 : 0);
    if (!bas) ONLINE.ilkAdim('kapisma');
  }
  function kapOlay(tur, sn) { if (ONLINE && ONLINE.olay && KAP) ONLINE.olay(tur, Math.max(0, KAP.MODLAR.indexOf(kap ? kap.mod : 'yaris')), Math.max(0, sn | 0)); }
  // Askıda Çıra (rakip aranıyor; arkadaş odası "kuruluyor"): halat tepedeki askı noktasından uca tek parça çizilir,
  // Çıra halatın ucunda onunla birlikte döner. v0.99.68: eskiden üstteki 28 px'lik sabit CSS ipi dik dururken tuvaldeki
  // ip onun altından sallanıyordu; birleşim yerinde halat kırık görünüyordu. Tuval artık o ipin yerini de kaplar
  // (.kp-cira-ip 160×146, düzen aynı) ve cihaz piksel oranında çizilir.
  var ASKI_IP = 100, ASKI_GOVDE = 14, ASKI_SAL = 0.26;
  function askiCiraCiz(c, t, L) {
    var dpr = Math.min(3, window.devicePixelRatio || 1), W = c.clientWidth || 160, H = c.clientHeight || 146;
    var pw = Math.round(W * dpr), ph = Math.round(H * dpr);
    if (c.width !== pw || c.height !== ph) { c.width = pw; c.height = ph; }
    var x = c.getContext('2d'), a = reduceMotion ? 0 : Math.sin(t * 2.4) * ASKI_SAL;
    var ip = Math.min(ASKI_IP, H - 46), r = 15;
    x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H);
    x.save(); x.translate(W / 2, 0); x.rotate(-a); // +y ekseni halat boyunca
    x.lineCap = 'butt';
    x.strokeStyle = 'rgba(21,17,42,.45)'; x.lineWidth = 3; x.beginPath(); x.moveTo(1, 0); x.lineTo(1, ip); x.stroke(); // CSS ipinin gölgesi gibi
    x.strokeStyle = '#efe2c4'; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, ip + 2); x.stroke();
    if (KK) KK.ciz(x, 0, ip + ASKI_GOVDE, r, t, L, { x: Math.sin(a) * 0.6, y: -0.8 }); else { x.fillStyle = '#ff7a2f'; x.beginPath(); x.arc(0, ip + ASKI_GOVDE, r, 0, 7); x.fill(); }
    x.restore();
  }
  // Rakip aranıyor: Çıra kancada salınır (hareket azaltma açıksa durur)
  function kapCiraSal(t0) {
    var c = $('kpCira'); if (!c) return;
    var k = kap;
    var ciz = function (now) {
      if (kap !== k || k.faz !== 'ara' || !c.isConnected) return;
      askiCiraCiz(c, (now - t0) / 1000, look());
      if (!reduceMotion) k.raf = requestAnimationFrame(ciz);
    };
    k.raf = requestAnimationFrame(ciz); ciz(t0);
  }
  // Çark (yalnız ranked): sonuç tohumdan önceden bellidir, çark yalnız gösterir. ~2 sn yavaşlar, ok dilimde durur, dilim sallanır.
  function kapCarkCevir() {
    var c = $('kpCark'), x = c.getContext('2d'), k = kap;
    var L = kapAyar.uc ? KAP.MODLAR : KAP.CARK_IKI, hedef = L.indexOf(k.mod), dilim = Math.PI * 2 / L.length;
    var son = -Math.PI / 2 - (hedef + 0.5) * dilim + (k.r() - 0.5) * dilim * 0.5; // dilimin ortası (biraz kaymış) okun altında
    var tur = 4 * Math.PI * 2, bas = son - tur, SURE = 2100, t0 = performance.now();
    var ciz = function (aci, sal) {
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 240, 240);
      x.save(); x.translate(120, 128); x.rotate(sal || 0);
      for (var i = 0; i < L.length; i++) {
        var a0 = aci + i * dilim;
        x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, 100, a0, a0 + dilim); x.closePath();
        x.fillStyle = KAP_RENK[L[i]]; x.fill(); x.lineWidth = 4; x.strokeStyle = '#15112a'; x.stroke();
        x.save(); x.rotate(a0 + dilim / 2); x.translate(60, 0); x.rotate(Math.PI / 2);
        x.fillStyle = '#15112a'; x.font = afisYazi(L.length > 2 ? 17 : 20); x.textAlign = 'center'; x.textBaseline = 'middle';
        x.fillText(dl(KAP_AD[L[i]]), 0, 0); x.restore();
      }
      x.beginPath(); x.arc(0, 0, 100, 0, Math.PI * 2); x.lineWidth = 5; x.strokeStyle = '#15112a'; x.stroke();
      x.beginPath(); x.arc(0, 0, 11, 0, Math.PI * 2); x.fillStyle = '#fff4dc'; x.fill(); x.lineWidth = 4; x.stroke();
      x.restore();
      x.beginPath(); x.moveTo(108, 14); x.lineTo(132, 14); x.lineTo(120, 38); x.closePath(); // ok (tepede)
      x.fillStyle = '#ff6fa8'; x.fill(); x.lineWidth = 4; x.strokeStyle = '#15112a'; x.lineJoin = 'round'; x.stroke();
    };
    var bitti = function () {
      $('kpBaslik').textContent = dl(KAP_AD[k.mod]); $('kpSure').textContent = dl(kapKural(k.mod, false));
      tone(784, 0.12, 'triangle', 0.05); setTimeout(function () { tone(1175, 0.18, 'triangle', 0.05); }, 100); buzz([10, 30, 10]);
      kapZam(function () { kapPerde('kart'); }, 1100);
    };
    if (reduceMotion) { ciz(son); bitti(); return; }
    var son2 = null, tik = -1;
    var kare = function (now) {
      if (kap !== k || k.faz !== 'cark' || !c.isConnected) return;
      var u = Math.min(1, (now - t0) / SURE), e = 1 - Math.pow(1 - u, 3);
      if (u < 1) {
        var aci = bas + tur * e, d = Math.floor((aci + Math.PI / 2) / dilim);
        if (d !== tik) { tik = d; tone(1400, 0.025, 'square', 0.018); }
        ciz(aci); k.raf = requestAnimationFrame(kare); return;
      }
      if (son2 == null) { son2 = now; bitti(); }
      var s = (now - son2) / 1000; // dilim hafif sallanır (büyüme yok)
      ciz(son, s < 0.6 ? Math.sin(s * 22) * 0.05 * (1 - s / 0.6) : 0);
      if (s < 0.6) k.raf = requestAnimationFrame(kare);
    };
    k.raf = requestAnimationFrame(kare); ciz(bas);
  }
  // Maç kartı: Sen (karakterin) ve Rakip (karakteri silik)
  function kapKartCiz() {
    var a = $('kpSenC'), b = $('kpRakipC'); if (!a || !b) return;
    var ka = tuvalBoy(a, 96), kb = tuvalBoy(b, 96), xa = a.getContext('2d'), xb = b.getContext('2d'); xa.setTransform(ka, 0, 0, ka, 0, 0); xb.setTransform(kb, 0, 0, kb, 0, 0); xa.clearRect(0, 0, 96, 96); xb.globalAlpha = 1; xb.clearRect(0, 0, 96, 96);
    if (KK) KK.ciz(xa, 48, 52, 28, 0, look(), { x: 0.3, y: -0.6 }); else { xa.fillStyle = '#ff7a2f'; xa.beginPath(); xa.arc(48, 52, 28, 0, 7); xa.fill(); }
    if (kap && kap.ag && KK) { KK.ciz(xb, 48, 52, 28, 0, EKO.gorunum(save, kap.ag.gor || {}), { x: -0.3, y: -0.6 }); return; } // arkadaş: kendi karakteri
    var s = kapSiluet(2.2 * kb), sw = s && s.c.width / kb; if (s) { xb.globalAlpha = 0.85; xb.drawImage(s.c, 48 - sw / 2, 52 - sw / 2, sw, sw); }
  }
  // Silik siluet: karakterin dış hattı, renksiz (ölçek: dünya birimi başına piksel). Bot döneminde rakip varsayılan Çıra.
  var silBellek = {};
  function kapSiluet(olcek) {
    var key = olcek.toFixed(2); if (silBellek[key]) return silBellek[key];
    var R = CFG.R * olcek, S = Math.ceil(R * 3.4), c1 = document.createElement('canvas'); c1.width = c1.height = S;
    var x1 = c1.getContext('2d');
    if (KK) KK.ciz(x1, S / 2, S / 2, R, 0, { atkiSekil: 'yok' }, { x: 0, y: -1 }); else { x1.beginPath(); x1.arc(S / 2, S / 2, R, 0, 7); x1.fill(); } // v0.99.79: atkısız, siluet eskisiyle aynı kalsın (atkının yeni uçları dış hattı değiştirmesin)
    // maske: yarı saydam parıltı ve gölge dışarıda kalsın (yalnız gövdenin kendisi), renksiz açık ton
    var im = x1.getImageData(0, 0, S, S), px = im.data;
    for (var i = 0; i < px.length; i += 4) { var op = px[i + 3] > 150; px[i] = 223; px[i + 1] = 243; px[i + 2] = 246; px[i + 3] = op ? 255 : 0; }
    x1.putImageData(im, 0, 0);
    var c2 = document.createElement('canvas'); c2.width = c2.height = S; var x2 = c2.getContext('2d'), w = Math.max(1.2, olcek * 1.1), d = w * 0.7;
    [[-w, 0], [w, 0], [0, -w], [0, w], [-d, -d], [d, -d], [-d, d], [d, d]].forEach(function (o) { x2.drawImage(c1, o[0], o[1]); });
    x2.globalCompositeOperation = 'destination-out'; x2.drawImage(c1, 0, 0);
    return (silBellek[key] = { c: c2, olcek: olcek });
  }

  // ---------- maçtan çık (§10) ----------
  function kapCikAc() {
    if (!kap || kap.faz !== 'mac' || kap.mac.bitti || resultShown) return;
    pauseOpen = true; active = null; // maç durmaz: rakiple aynı saat
    var siraVar = kap.tek && window.KuyuCanli && window.KuyuCanli.tirmanDurum && window.KuyuCanli.tirmanDurum() === 'ara';
    $('kapSiraBtn').hidden = !siraVar; // v0.99.111: ısınmada sıradan çıkılır, koşu sürer
    $('kapCikMetin').textContent = kap.tek ? dl('Çıkarsan koşu biter.') : dl(kapAyar.ranked && kap.ucret ? 'Çıkarsan yenilmiş sayılırsın; giriş altını gider.' : 'Çıkarsan yenilmiş sayılırsın.');
    $('kapCik').hidden = false;
    $('kapDonBtn').focus({ preventScroll: true });
  }
  function kapTerk() {
    if (!kap || kap.mac.bitti) return;
    closePause();
    if (kap.ag) kap.ag.kanal.gonder({ t: 'terk', tur: kap.ag.tur }); // sunucu da rakibe kazandı der
    kap.mac.terk();
    if (kap.ag) kap.mac.agKarar = true;
    resultShown = false;
    kapSonuc();
  }
  $('kapDonBtn').onclick = function () { resumeGame(); };
  $('kapCikBtn').onclick = function () { kapTerk(); };
  $('kapSiraBtn').onclick = function () { if (window.KuyuCanli) window.KuyuCanli.tirmanBirak(); lastHud = ''; resumeGame(); };

  // ---------- maç içi (§7, §8) ----------
  // Soluk rakip: karakterin silik hattı ve 1 px ip; Sudan Kaç'ta sönünce yarım saniyede kaybolur. Ekran dışındaysa kenarda ok ve metre farkı.
  function drawRakip(t) {
    if (!kap || kap.tek) return;
    var d = kap.mac.rakip.durum(), vh = viewH / K, a = 0.3;
    if (d.sondu || (kap.mod === 'su' && d.status === 'dead')) { if (kap.sonmeT == null) kap.sonmeT = kap.mac.t; a = 0.3 * Math.max(0, 1 - (kap.mac.t - kap.sonmeT) / 0.5); }
    else if (d.status === 'dead') a = 0.12; // Yarış ve 30 Saniye: düşüşte daha silik, son halkaya döner
    if (a > 0.005) {
      ctx.save();
      ctx.globalAlpha = a;
      if (d.ip) { ctx.strokeStyle = '#dff3f6'; ctx.lineWidth = 1 / K; ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.ip.x, d.ip.y); ctx.stroke(); }
      var s = kapSiluet(Math.max(1, K * DPR));
      ctx.drawImage(s.c, d.x - s.c.width / 2 / s.olcek, d.y - s.c.height / 2 / s.olcek, s.c.width / s.olcek, s.c.height / s.olcek);
      ctx.restore();
    }
    if (a <= 0.005) return;
    var ust = cam + vh * 0.17, alt = cam + vh - 18, fark = Math.round((sim.p.y - d.y) / 20);
    if (d.y > ust && d.y < alt) return;
    var yukari = d.y <= ust, x = Math.max(16, Math.min(CFG.W - 24, d.x)), y = yukari ? ust : alt;
    ctx.save();
    ctx.globalAlpha = 0.7; ctx.fillStyle = '#dff3f6';
    ctx.beginPath(); ctx.moveTo(x, y + (yukari ? -6 : 6)); ctx.lineTo(x - 5, y); ctx.lineTo(x + 5, y); ctx.closePath(); ctx.fill();
    ctx.font = '700 11px "Figtree", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = yukari ? 'top' : 'bottom';
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(8,13,14,0.8)';
    var yz = (fark > 0 ? '+' : '') + fark + ' m';
    ctx.strokeText(yz, x, y + (yukari ? 3 : -3)); ctx.fillText(yz, x, y + (yukari ? 3 : -3));
    ctx.restore();
    void t;
  }
  // Harita şeridi (v0.99.71, Görev 11c, docs/harita-seridi.md; önce v0.99.35 mini yükseklik rayı): sağ kenarda, duraklat düğmesinin
  // 16 px altından ekranın ortasına (alt yarı başparmak alanı). Yalnız görüntü: kural, protokol, Worker aynı; bot, canlı ve odada aynı çizim.
  //   Sudan Kaç: sabit eksen, dip 0 m, tepe en yüksek(sen, rakip, su) + görünen boyun %15'i (yalnız büyür); işaretler ANLIK yükseklikte (suya uzaklık
  //     çipiyle aynı). Su dipten dolar (istemcinin kendi sim.water'ı; ?su=a|a2 denemesi de). Uzun maçta alt sınır yukarı kayar (RAY_PXM, RAY_PAY).
  //   Yarış: 0–bitiş (tepede bitiş işareti). 30 Saniye: ikinizin ortası (v0.99.35 ekseni), su yok.
  //   Üst üste (< RAY_YAN px): rakip sola kayar ve yalnız o zaman fark sayısı (≤ 14 px) görünür.
  var RAY_YAN = 17, RAY_PXM = 0.8, RAY_PAY = 0.1;
  function kapRayKur(yeniden) {
    var R = $('kapRay'), mb = $('menuBtn').getBoundingClientRect(), sb = $('sahne').getBoundingClientRect();
    var ust = Math.round(mb.bottom - sb.top + 16);
    R.style.top = ust + 'px';
    R.style.height = Math.max(120, Math.round(sb.height * 0.5) - ust) + 'px';
    if (!yeniden || !kap.ray) {
      R.className = 'kap-ray m-' + (kap.mod === 'tirman' ? 'yaris m-tirman' : kap.mod);
      kap.ray = { sen: R.querySelector('.kr-sen'), rk: R.querySelector('.kr-rakip'), su: R.querySelector('.kr-su'), yuz: R.querySelector('.kr-yuz'), fark: R.querySelector('.kr-fark'),
        alt: 0, ust: 60, altH: 0, ustH: 60, t: null, yan: false, sondu: false, ft: '', yk: 0 };
      kap.ray.rk.className = 'kr-rakip'; kap.ray.fark.hidden = true; kap.ray.fark.textContent = '';
      kap.ray.rk.hidden = !!kap.tek; // tırmanma yarışı: yalnız sen ve bitiş
    }
    R.hidden = false;
    kap.ray.L = R.clientHeight;
  }
  function kapRay(a, b) {
    var Y = kap.ray; if (!Y || !Y.L) return;
    var L = Y.L, su = kap.mod === 'su', hA, hB, hS = 0, alt, ust;
    if (su) {
      hA = (sim.startY - sim.p.y) / 20; hB = (sim.startY - b.y) / 20; hS = (sim.startY - sim.water) / 20;
      if (!b.sondu) hB = Math.max(hB, hS); // ağ: rakip ≥ 0,8 sn geriden çizilir; sönmemiş rakip suyun altına çizilmez
      // hedef tepe: en yüksek + görünen boyun %15'i (dip 0 iken en yüksek × 1,15). Hedef dip (uzun maç): eksen L / RAY_PXM metreden uzunsa
      // dip yukarı kayar (en az 0,8 px/m: 30 m ≥ 24 px); en alttaki yanan işaret dipten en az %10 yukarıda kalır. Su dibin altındaysa dipte
      // ince su (maç başındaki gibi), yetişince dipten dolar. Hedefler yalnız büyür; çizilen dip ve tepe onlara yumuşakça kayar (τ 0,2 sn,
      // sim saati): geçitten geçme ya da hızlı fırlama ekseni sıçratmaz.
      var hU = Math.max(hA, hB, hS), boy = L / RAY_PXM;
      Y.ustH = Math.max(Y.ustH, hU + 0.15 * Math.max(0, hU - Y.altH));
      Y.altH = Math.max(Y.altH, Math.min(Y.ustH - boy, (b.sondu ? hA : Math.min(hA, hB)) - RAY_PAY * boy));
      var t = kap.mac.t, k = Y.t == null ? 1 : 1 - Math.exp(-Math.max(0, t - Y.t) * 5); Y.t = t;
      Y.ust += (Y.ustH - Y.ust) * k; Y.alt += (Y.altH - Y.alt) * k;
      alt = Y.alt; ust = Y.ust;
    } else if (kap.mod === 'yaris') { hA = a.m; hB = b.m; alt = 0; ust = KAP.AYAR.yaris.bitisM; }
    else if (kap.mod === 'tirman') { hA = a.m; hB = kap.tek ? 0 : b.m; alt = 0; ust = Math.max(1, Math.floor(sim.def.bitisM)); } // canlıda rakibin ince işareti de
    else { var orta = (a.m + b.m) / 2, gen = Math.max(60, Math.abs(a.m - b.m) * 1.5 + 20); hA = a.m; hB = b.m; alt = orta - gen / 2; ust = orta + gen / 2; }
    var yp = function (m) { return L - Math.max(0, Math.min(1, (m - alt) / (ust - alt))) * L; };
    var yA = yp(hA), yB = yp(hB);
    Y.sen.style.transform = 'translateY(' + yA.toFixed(1) + 'px)';
    Y.rk.style.transform = 'translateY(' + yB.toFixed(1) + 'px) rotate(45deg)';
    var yan = Math.abs(yA - yB) < RAY_YAN;
    if (yan !== Y.yan) { Y.yan = yan; Y.rk.classList.toggle('yan', yan); }
    if (!!b.sondu !== Y.sondu) { Y.sondu = !!b.sondu; Y.rk.classList.toggle('sondu', Y.sondu); }
    var fk = yan && !b.sondu ? Math.round(hB - hA) : 0, ft = fk ? (fk > 0 ? '+' : '−') + Math.abs(fk) : '';
    if (ft !== Y.ft) { Y.ft = ft; Y.fark.textContent = ft; Y.fark.hidden = !ft; }
    if (ft) Y.fark.style.transform = 'translateY(' + yB.toFixed(1) + 'px)';
    if (su) {
      var yS = Math.min(L - 3, yp(hS)), ara = (sim.water - sim.p.y) / 20, yk = ara <= 10 ? 2 : ara <= 30 ? 1 : 0; // dipte her zaman en az 3 px su
      Y.su.style.transform = 'translateY(' + yS.toFixed(1) + 'px)';
      Y.yuz.style.transform = 'translateY(' + yS.toFixed(1) + 'px)';
      if (yk !== Y.yk) { Y.yk = yk; var R = $('kapRay'); R.classList.toggle('yakin', yk > 0); R.classList.toggle('cok-yakin', yk === 2); }
    }
  }
  function kapHud(force) {
    var M = kap.mac, a = M.oy.durum(), b = M.rakip.durum(), A = KAP.AYAR[kap.mod], m = a.m;
    if (kap.faz === 'mac' && !$('kapRay').hidden) kapRay(a, b);
    var su = kap.mod === 'su' ? Math.max(0, Math.round((sim.water - sim.p.y) / 20)) : 0;
    var key = 'k' + Math.floor(M.t * 10) + '|' + m + '|' + b.m + '|' + Math.round(a.maxVy) + '|' + Math.round(b.maxVy) + '|' + su + '|' + b.sondu + '|' + !!b.donuk + !!b.kopuk + !!kap.benKopuk;
    if (key === lastHud && !force) return; lastHud = key;
    var rk = function (deger, aria) { return rozet('r-rakip', 'metre', deger, dl('rakip'), aria); };
    if (kap.mod === 'otuz') {
      var kalan = Math.max(0, Math.ceil(A.sure - M.t)), yeni = otuzYeni(kap.ag);
      $('puan').innerHTML = kalan + '<small>' + dl('sn') + '</small>';
      $('puan').classList.toggle('son5', kalan <= 5 && kap.faz === 'mac'); // son 5 sn renk değiştirir, büyümez
      var hz = Math.round(E.speedMs(a.maxVy));
      if (yeni) { // v0.99.54: puan çipi (hız + yükseklik ÷ 3); altında küçük hız · metre
        var pa = KAP.otuzPuan(a), pb = KAP.otuzPuan(b);
        $('cipler').innerHTML = rozet('r-hiz r-puan', 'hiz', pa, dl('puan'), dl('puanın {p}: {h} m/sn, {m} m', { p: pa, h: fmt(E.speedMs(a.maxVy), 0), m: m }), '<i class="r-alt">' + dl('{n} m/sn', { n: fmt(E.speedMs(a.maxVy), 0) }) + ' · ' + m + ' m</i>') +
          rk(pb, dl('rakibin puanı {p}', { p: pb }));
      } else
      $('cipler').innerHTML = rozet('r-hiz', 'hiz', fmt(E.speedMs(a.maxVy), 0), dl('en yüksek'), dl('en yüksek hızın {n} m/sn', { n: fmt(E.speedMs(a.maxVy), 0) })) +
        rk(fmt(E.speedMs(b.maxVy), 0), dl('rakibin en yüksek hızı {n} m/sn', { n: fmt(E.speedMs(b.maxVy), 0) }));
      if (hz > kap.rekorVy) { if (kap.rekorVy > 0 && M.t - kap.ziplaT > 0.6) { rozetZipla('#cipler .r-hiz'); kap.ziplaT = M.t; } kap.rekorVy = hz; } // yeni en yüksek hız: rozet zıplar
    } else {
      $('puan').innerHTML = window.KuyuDil.sure(M.t, true) + '<small>' + dl('süre') + '</small>';
      if (kap.mod === 'tirman' && M.tavan) $('puan').classList.toggle('son5', M.tavan - M.t <= 10 && kap.faz === 'mac'); // canlı: tavanın son 10 sn'si renk değiştirir
      if (kap.mod === 'su') {
        $('cipler').innerHTML = rozet('r-su' + (su <= 10 ? ' yakin' : ''), 'su', su + ' m', dl('suya'), dl('suya {n} metre', { n: su })) +
          rozet('r-rakip' + (b.sondu ? ' sondu' : ''), 'alev', dl(b.sondu ? 'söndü' : 'yanıyor'), dl('rakip'), dl(b.sondu ? 'rakip söndü' : 'rakip yanıyor'));
      } else if (kap.mod === 'tirman') { // bitişe kalan metre; rakip çipi yok (canlıda rakip yalnız rayda ve soluk siluet)
        var kal = Math.max(0, Math.floor(sim.def.bitisM) - m);
        $('cipler').innerHTML = rozet('r-metre', 'metre', kal + ' m', dl('bitişe'), dl('bitişe {n} metre', { n: kal }));
      } else {
        $('cipler').innerHTML = rozet('r-metre', 'metre', Math.min(m, A.bitisM) + '/' + A.bitisM, dl('yükseklik'), dl('{n} metre', { n: m })) +
          rk(b.m + ' m', dl('rakip {n} metrede', { n: b.m }));
      }
    }
    if (kap.tek) { hudHedef(yarisSiraMini()); return; }
    if (kap.mod === 'tirman') { // canlı tırmanma: yalnız bağlantı durumu
      var th = '';
      if ((b.donuk || b.kopuk) && !M.bitti) th += '<span class="kg-mini ag-bekle">' + dl('bağlantı bekleniyor') + '</span>';
      if (kap.benKopuk && !M.bitti) th += '<span class="kg-mini ag-kopuk" role="img" aria-label="' + dl('bağlantın koptu') + '">' + AG_KOPUK_IK + '</span>';
      hudHedef(th); return;
    }
    var hh = kap.ag ? dl(kap.ag.canli ? 'Rakip: {ad} · oyuncu' : 'Rakip: {ad} · arkadaş', { ad: kapAdTemiz(M.rakip.ad) }) : dl('Rakip: {ad} · yapay', { ad: dl(M.rakip.ad) });
    if (kap.ag && (b.donuk || b.kopuk) && !M.bitti) hh += '<span class="kg-mini ag-bekle">' + dl('bağlantı bekleniyor') + '</span>'; // rakibin bağlantısı
    if (M.suDeneme) hh += '<span class="kg-mini su-deneme">' + dl('deneme: su {s}', { s: M.suDeneme }) + '</span>'; // v0.99.69: hangi su kuralı oynanıyor
    if (M.firlat) hh += '<span class="kg-mini su-deneme">' + dl('deneme: fırlatma {s}', { s: M.firlat.ad }) + '</span>'; // v0.99.72: fırlatma denemesi
    if (M.fark) hh += '<span class="kg-mini su-deneme">' + dl('deneme: fark {s}', { s: FARK_DENEME || '' }) + '</span>'; // v0.99.88: fark kapanması denemesi
    if (kap.ag && kap.benKopuk && !M.bitti) hh += '<span class="kg-mini ag-kopuk" role="img" aria-label="' + dl('bağlantın koptu') + '">' + AG_KOPUK_IK + '</span>'; // senin bağlantın (yazısız)
    if (kap.gorev) { // görev mini sayacı (≤14 px): akış ve TAM "12/30"; diğerleri yalnız ikon, bozulunca soluk; tamamlanınca bir kez sallanır
      var gv = kap.gorev, gi = KAP.gorevIlerleme(gv, a), sayac = gv.id === 'akis' || gv.id === 'tam';
      var bozuk = !gi.tamam && (gv.id === 'bossuz' || gv.id === 'azKanca');
      hh += '<span class="kg-mini' + (gi.tamam ? ' tamam' : bozuk ? ' bozuk' : '') + '" role="img" aria-label="' + dl('Görev: {g}', { g: kapGorevYazi(gv) }) + '">' + IKH(KAP_GOREV_IK[gv.id]) +
        (gi.tamam ? IKH('tik') : sayac ? Math.min(gi.deger, gi.hedef) + '/' + gi.hedef : '') + '</span>';
      if (gi.tamam && !kap.gorevOk && gv.id !== 'bossuz' && gv.id !== 'azKanca') { kap.gorevOk = true; [784, 1046].forEach(function (f, i) { setTimeout(function () { tone(f, 0.12, 'triangle', 0.035); }, i * 90); }); buzz([6, 30, 6]); }
    }
    hudHedef(hh);
  }

  // ---------- sonuç (§9) ----------
  // v0.99.139 (Fable Görev 63): Kapışma, oda, canlı, tırmanma ve öğretim kartları Fener'de sonuç kartı B'nin kalıbında (css/cila.css #kart.kap-b).
  // d: 'kazandi' | 'kayip' | 'berabere' | 'bekle'; ışık buna göre sıcak, sönük ya da nötr. İçerik ve sıra aynı; ?cila=0'da çıktı eskisiyle harfi harfine aynı.
  function kapSinif(d) { return 'kart sonuc kap-sonuc' + (d === 'kazandi' ? ' kazandi' : d === 'bekle' ? ' ag-bekliyor' : '') + (SK ? sonucSinif() + ' kap-b d-' + d : ''); }
  function kapBas(baslik, mod, neden) {
    if (!SK) return '<div class="sonuc-bas"><h2>' + baslik + '</h2><span>' + mod + (neden == null ? '' : ' · ' + neden) + '</span></div>';
    return '<div class="sonuc-bas">' + sonucCira() + '<div class="sonuc-baslik"><h2>' + baslik + '</h2>' + (neden ? '<small>' + neden + '</small>' : '') + '</div><span' + sonucUzun(mod) + '>' + mod + '</span></div>';
  }
  function kapBekleBas(neden, ad) {
    if (!SK) return '<div class="sonuc-bas"><span class="ag-kanca" aria-hidden="true"><i></i></span><span>' + dl(neden) + ' · ' + dl('{ad} bekleniyor', { ad: ad }) + '</span></div>';
    return '<div class="sonuc-bas">' + sonucCira() + '<div class="sonuc-baslik" role="status"><h2>' + dl(neden) + '</h2><small>' + dl('{ad} bekleniyor', { ad: ad }) + '<i class="kb-nefes" aria-hidden="true"></i></small></div></div>';
  }
  function kapDugmeler(h) { return SK ? sonucDugme(h) : h; }
  // v0.99.194: Kapışma kartları da aynı kalıpta. Kuralın kendisi ("Tepeye ilk varan kazanır") Ayrıntı'da; olağan dışı bitiş (kopma, terk, süre) başlıkta kalır
  var KAP_OLAGAN = ['tepe', 'hiz', 'puan', 'su'];
  function kapSozu(s, yazi) { return SK && KAP_OLAGAN.indexOf(s.neden) >= 0 && s.kazanan !== 'berabere' ? { bas: '', ayr: yazi } : { bas: yazi, ayr: '' }; }
  // pp: bu maçın sezon puanı (çubuk yalnız basamak atlanınca kartta); k: { ates, altin }
  function kapKazanc(k) { var p = kazancSayi({ missions: [], ach: [] }, 0, null); return S2().kazanc({ ates: k.ates, altin: k.altin, pp: p.pp, ppIk: p.ppIk, cubuk: p.cubuk }); }
  function kapAyrinti(notlar, ek) { var p = kazancSayi({ missions: [], ach: [] }, 0, null); return S2().ayrinti([S2().notlar(notlar), ek || '', p.cubuk ? '' : passSatir()]); }
  function kapGoster() { showSheet(); if (SK) sonucCiraBasla(); }
  var KAP_NEDEN = { tepe: 'Tepeye ilk varan kazanır', hiz: 'En yüksek hıza ulaşan kazanır', yukseklik: 'Hızlar eşit: yüksekte olan kazandı', puan: 'Puanı yüksek olan kazanır', su: 'İlk sönen kaybeder',
    ikisi: 'İkiniz de söndünüz: yüksekte olan kazandı', sure: 'Süre doldu: yüksekte olan kazandı', terk: 'Maçtan çıktın: yenilmiş sayılırsın' };
  // v0.99.160: berabere bitince kazananı anlatan cümle yazılmaz (yalnız metin; karar js/kapisma.js'te)
  var KAP_BERABERE = { ikisi: 'Berabere: ikiniz de aynı yükseklikte söndünüz.', sure: 'Berabere: süre dolduğunda aynı yükseklikteydiniz.', yukseklik: 'Berabere: hızınız da yüksekliğiniz de aynı.' };
  function kapNeden(s) { return s.kazanan === 'berabere' && KAP_BERABERE[s.neden] || KAP_NEDEN[s.neden] || ''; }
  function kapSonuc() {
    if (resultShown) return;
    if (kap.ag && kap.mod === 'tirman') { yarisAgSonuc(); return; }
    if (kap.ag) { kapAgSonuc(); return; }
    if (kap.ders) { dersSonuc(); return; }
    if (kap.tek) { yarisSonuc(); return; }
    resultShown = true;
    kapOlcum('son');
    kartlariGoster(700);
    $('kapRay').hidden = true; $('kapCik').hidden = true; pauseOpen = false; $('puan').classList.remove('son5');
    var M = kap.mac, s = M.sonuc, a = s.oy, b = s.rakip, A = KAP.AYAR[kap.mod], R = kapAyar.ranked;
    var ben = s.kazanan === 'oy', ber = s.kazanan === 'berabere';
    var altin = 0, rankSonuc = null;
    passKos = null;
    if (!kapAyar.deneme) {
      passOlay('kapisma', { sonuc: s.neden === 'terk' ? 'terk' : ben ? 'galip' : ber ? 'berabere' : 'yenik' }); // v0.99.60: 12/8/6, çıkan 0; günün 6. maçından sonra azalır
      var K0 = kapKayit(); K0.mac++; if (ben) K0.galip++;
      if (!kapAyar.sabitGuc && !(R && rankAcik())) { K0.guc = Math.max(0, Math.min(4, K0.guc + (ben ? 1 : ber ? 0 : -1))); kapAyar.guc = K0.guc; }
      if (R && rankAcik()) {
        var gTamam = s.neden !== 'terk' && KAP.gorevBak(kap.gorev, a);
        rankSonuc = RNK.isle(rankKayit(), { sonuc: s.neden === 'terk' ? 'terk' : ben ? 'galip' : ber ? 'berabere' : 'yenik', gorev: gTamam, rakipGuc: RNK.BOT_GUC[kapAyar.guc] });
        rankSonuc.gorevTamam = gTamam; rankSonuc.gorevVar = !!kap.gorev;
      }
      if (R && kap.ucret) altin = ben ? EKO.altinSonuc(save, true) : ber ? EKO.altinVer(save, EKO.ALTIN.giris) : 0; // berabere: giriş geri
      persist();
    }
    if (ben) SFX.won(); else tone(330, 0.25, 'triangle', 0.05, 220);
    var title = dl(ber ? 'Berabere' : ben ? 'Kazandın!' : 'Kaybettin');
    function deger(d) {
      if (kap.mod === 'yaris') return d.status === 'won' ? sureYazi(d.bitisT) : dl('{n} m kaldı', { n: Math.max(0, A.bitisM - d.m) });
      if (kap.mod === 'otuz' && otuzYeni(kap.ag)) return '<em class="kap-puan">' + dl('{p} puan', { p: KAP.otuzPuan(d) }) + '</em> ' + dl('{n} m/sn', { n: fmt(E.speedMs(d.maxVy), 0) }) + ' · ' + d.m + ' m'; // v0.99.54
      if (kap.mod === 'otuz') return dl('{n} m/sn', { n: fmt(E.speedMs(d.maxVy), 0) }) + ' · ' + d.m + ' m';
      return (d.sondu ? sureYazi(d.t) : sureYazi(s.sure)) + ' · ' + d.m + ' m';
    }
    var satir = function (kim, ad, ek, d, kaz) {
      return '<div class="kap-satir ' + kim + (kaz ? ' kazanan' : '') + '"><b>' + ad + ek + '</b><span>' + deger(d) + '</span></div>';
    };
    var altinHtml = '';
    if (R && kap.ucret) altinHtml = ben ? '<div class="kap-altin arti">' + IKS('sikke') + '<b>' + dl('+{n} altın', { n: altin }) + '</b></div>'
      : ber ? '<div class="kap-altin">' + IKS('sikke') + '<b>' + dl('Giriş altını geri verildi') + '</b></div>'
      : '<div class="kap-altin eksi">' + IKS('sikke') + '<b>' + dl('−{n} altın', { n: EKO.ALTIN.giris }) + '</b></div>';
    $('kart').className = kapSinif(ben ? 'kazandi' : ber ? 'berabere' : 'kayip');
    var kr = kapSozu(s, dl(kapNeden(s)));
    $('kart').innerHTML =
      kapBas(title, dl(KAP_AD[kap.mod]) + (R ? ' · ' + dl('Ranked') : ''), kr.bas) +
      '<div class="kap-satirlar">' + satir('sen', dl('Sen'), '', a, ben) + satir('rakip', M.ag ? adBdi(kapAdTemiz(M.rakip.ad)) : dl(M.rakip.ad), ' <small class="kp-yapay">' + dl('yapay') + '</small>', b, s.kazanan === 'rakip') + '</div>' +
      (S2() ? kapKazanc({ altin: !(R && kap.ucret) ? 0 : ben ? altin : ber ? 0 : -EKO.ALTIN.giris }) + kapRankHtml(rankSonuc) + kapAyrinti([kr.ayr, R && kap.ucret && ber ? dl('Giriş altını geri verildi') : '', rankSonuc && rankSonuc.gorevVar && !rankSonuc.gorevPuan ? dl('görev olmadı') : ''], rankSonuc ? kapSezonNot() : '')
        : altinHtml + kapRankHtml(rankSonuc) + passSatir()) +
      kapDugmeler(R ? '<button type="button" class="ana buyuk genis" id="yenidenBtn">' + dl('Yeni maç') + '</button>' +
        '<div class="dur-iki"><button type="button" id="menuDonBtn">' + dl('Ana menü') + '</button></div>'
        : '<button type="button" class="ana buyuk genis" id="yenidenBtn">' + dl('Rövanş') + '</button>' +
        '<div class="dur-iki"><button type="button" id="kapModBtn">' + dl('Mod değiştir') + '</button><button type="button" id="menuDonBtn">' + dl('Ana menü') + '</button></div>');
    kapGoster();
    kapRankOynat(rankSonuc);
    passOynat();
    $('menuDonBtn').onclick = function () { goHome(); };
    if ($('kapModBtn')) $('kapModBtn').onclick = function () { goHome(); if (window.KuyuScreens && window.KuyuScreens.kapAc) window.KuyuScreens.kapAc('mod'); };
    $('yenidenBtn').onclick = function () {
      if (R) { if (!kapAyar.deneme && EKO.altinEksik(save) > 0) { goHome(); kapEksikGoster(); return; } kapAyar.ara = true; } // yeni maç: yeniden arama, ücret yeniden
      else kapAyar.ara = false; // rövanş: aynı mod, yeni parkur; bot döneminde arama yok
      reset();
    };
    $('yenidenBtn').focus({ preventScroll: true });
  }

  // ---------- canlı tırmanma yarışı (v0.99.111, Görev 39, docs/yaris.md) ----------
  // Sıraya giren tek başına koşuyu (ısınma) oynar; rakip bulununca canli.js maçı ağ moduyla başlatır. Bekleme süresizdir, bot yok.
  var yarisRanked = false; // v0.99.113: son girilen sıra Ranked mı
  var yarisSira = null; // son bildirilen sıra durumu: 'ara' | 'bulundu' | 'yok' | null
  function yarisSiraMini() {
    if (yarisSira === 'ara') return '<span class="kg-mini yaris-sira">' + (yarisRanked ? dl('Ranked') + ' · ' : '') + dl('rakip aranıyor') + '</span>';
    if (yarisSira === 'kimlik') return '<span class="kg-mini yaris-sira">' + dl('Ranked: giriş olmadı') + '</span>';
    if (yarisSira === 'bulundu') return '<span class="kg-mini yaris-sira bulundu">' + dl('rakip bulundu') + '</span>';
    return '';
  }
  function yarisSiraDinle(d) {
    var once = yarisSira; yarisSira = d === 'mac' ? null : d; lastHud = '';
    if (d === 'bulundu' && once !== 'bulundu') { tone(880, 0.1, 'triangle', 0.04); buzz(8); }
  }
  function odulHesap() { if (OD && !window.KuyuOnline.rankedGirisVar() && OD.ayril(save)) persist(); } // v0.99.128: oturum yoksa kayıt misafirinki
  function yarisCanli(ranked) {
    yarisRanked = ranked === true; odulHesap();
    var C = window.KuyuCanli;
    if (C && C.tirmanAra) yarisSira = C.tirmanAra(yarisSiraDinle, yarisRanked) ? 'ara' : null;
    startKapisma('tirman', null, null, { deneme: true, ara: false });
  }
  // canlı tırmanma sonucu: sade; iki süre (bitiren) ya da tavanda iki yükseklik. Altın, pass, rank, ölçüm yok.
  var YARIS_NEDEN = { tepe: 'Bitişe ilk varan kazanır', sure: 'Süre doldu: yüksekte olan kazandı', terk: 'Maçtan çıkan yenilir', kopma: 'Bağlantı koptu', gecersiz: 'Olanaksız sonuç reddedildi' };
  // v0.99.113 (Görev 41): sonuç kartında Ranked satırı. Puan sunucudan "rank" iletisiyle gelir (sonuçtan hemen sonra); gelene dek "yazılıyor".
  function yarisRankHtml() {
    if (!kap.ag.ranked) return '';
    var m = kap.agRank, not = function (t) { return '<p class="ag-rovans">' + dl(t) + '</p>'; };
    return '<div id="yrRank" aria-live="polite">' + (!m ? not('Rank puanı yazılıyor') : m.sinir ? '<p class="ag-rovans">' + dl('Aynı rakiple günde yalnız {n} maç puana sayılır', { n: +m.sinir || 3 }) + '</p>' : m.supheli ? not('Bu maçta rank puanı yazılmadı') : !m.degisim ? not('Rank puanı birazdan işlenecek') : kapRankHtml(yarisRankSonuc(m))) + '</div>';
  }
  // v0.99.118: maçta ya da rank yanıtıyla açılan ödüller: küçük resim ve ad
  function yarisOdulHtml() {
    if (!OD) return '';
    return '<div id="yrOdul" aria-live="polite">' + (kap.odulYeni || []).concat(kap.odulRankYeni || []).map(function (id) {
      return '<div class="yo-yeni"><img src="' + window.KuyuScreens.esyaResim(id) + '" alt=""><span><b>' + dl(EKO.item(id).ad) + '</b><small>' + dl('Yeni ödül, Koleksiyon\'da') + '</small></span></div>';
    }).join('') + '</div>';
  }
  function yarisPortre(kim) { // Ranked sonuç satırında çerçeveli portre; puan işlenince yeni kademeyle
    if (!OD || !kap.ag.ranked || !kap.ag.puan) return '';
    var d = kim === 'ben' && kap.agRank && kap.agRank.degisim, k = d ? d.kSonra : RNK.kademe(kap.ag.puan[kim]);
    return '<img class="yo-portre" id="yoPortre-' + kim + '" src="' + portre(k, kim === 'ben' ? null : kap.ag.gor || {}) + '" alt="' + RNK.KADEMELER[k].ad + '">';
  }
  function yarisRankSonuc(m) { return Object.assign({ gorevPuan: 0, gorevVar: false }, m.degisim); }
  function yarisRankYaz() { var el = $('yrRank'); if (!el || !kap) return; el.outerHTML = yarisRankHtml(); if (OD) { if ($('yrOdul')) $('yrOdul').outerHTML = yarisOdulHtml(); if ($('yoPortre-ben')) $('yoPortre-ben').outerHTML = yarisPortre('ben'); } if (kap.agRank && kap.agRank.degisim) kapRankOynat(yarisRankSonuc(kap.agRank)); }
  function yarisAgSonuc() {
    var M = kap.mac, s = M.sonuc, ad = kapAdTemiz(M.rakip.ad), ilk = !resultShown;
    resultShown = true;
    if (ilk) { kartlariGoster(700); $('kapRay').hidden = true; $('kapCik').hidden = true; pauseOpen = false; $('puan').classList.remove('son5'); }
    var a = s ? s.oy : M.oy.durum();
    var deger = function (d) { return !d ? '…' : d.status === 'won' && d.bitisT != null ? sureYazi(d.bitisT) : dl('{n} m', { n: d.m | 0 }); };
    var satir = function (kim, adY, d, kaz) { return '<div class="kap-satir ' + kim + (kaz ? ' kazanan' : '') + '"><b>' + yarisPortre(kim === 'sen' ? 'ben' : 'rakip') + adY + '</b><span>' + deger(d) + '</span></div>'; };
    if (s && !kap.macSay) { // bir kez: ödül (deneme kaydı) ve sayaç
      kap.macSay = true;
      kap.agOdul = window.KuyuYaris.odulVer(yarisKayit(), todayKey(), s.neden === 'terk' && s.kazanan === 'rakip' ? 'terk' : s.kazanan === 'oy' ? 'galip' : s.kazanan === 'berabere' ? 'berabere' : 'yenik', kap.ag.ranked, PASS ? PASS.kapismaKat : function () { return 1; }); // v0.99.113
      if (!K2D && kap.agOdul) EKO.kazan(save, kap.agOdul); // v0.99.193: yarış deneme olmaktan çıkınca ödül gerçek cüzdana; ?yaris=2 denemesinde yalnız sayaç
      if (OD) kap.odulYeni = (kap.odulYeni || []).concat(OD.macYaz(save, { canli: kap.ag.canli === true, kazandi: s.kazanan === 'oy', neden: s.neden, bitti: a.status === 'won' && a.bitisT != null, sure: a.bitisT, // v0.99.118: başarımlar
        donus: M.oy.donus, seri: (M.oy.s.h2Say && M.oy.s.h2Say.seri) | 0 }));
      persist();
      if (kap.ag.ranked) kapZam(function () { if (!kap.agRank) { kap.agRank = { bekliyor: true }; if (resultShown) yarisRankYaz(); } }, 8000); // ileti gelmedi (bağlantı koptu)
      if (!kap.ag.ranked && !(s.neden === 'terk' && s.kazanan === 'rakip')) { var ykm = yarisKayit(); ykm.mac = (ykm.mac | 0) + 1; persist(); } // v0.99.112: "Ranked: N maç sonra" sayacı (biten canlı Sıradan maçı); çıkılan maç sayılmaz
    }
    if (!s) { // karar bekleniyor (önce biten taraf)
      $('kart').className = kapSinif('bekle');
      $('kart').innerHTML = kapBekleBas(a.status === 'won' ? 'Bitişe vardın' : 'Süre doldu', ad) +
        '<div class="kap-satirlar">' + satir('sen', dl('Sen'), a, false) + satir('rakip', adBdi(ad), null, false) + '</div>';
      kapGoster();
      return;
    }
    var ben = s.kazanan === 'oy', ber = s.kazanan === 'berabere';
    if (ben) SFX.won(); else tone(330, 0.25, 'triangle', 0.05, 220);
    var nd = s.neden === 'kopma' ? (ben ? dl('{ad} bağlantıyı kaybetti', { ad: ad }) : dl('Bağlantı koptu')) : s.neden === 'terk' && ben ? dl('{ad} maçtan çıktı', { ad: ad }) : dl(YARIS_NEDEN[s.neden] || '');
    $('kart').className = kapSinif(ben ? 'kazandi' : ber ? 'berabere' : 'kayip');
    var kr = kapSozu(s, nd);
    $('kart').innerHTML =
      kapBas(dl(ber ? 'Berabere' : ben ? 'Kazandın!' : 'Kaybettin'), dl(KAP_AD.tirman) + (kap.ag.ranked ? ' · ' + dl('Ranked') : ''), kr.bas) +
      '<div class="kap-satirlar">' + satir('sen', dl('Sen'), a, ben) + satir('rakip', adBdi(ad), s.rakip, s.kazanan === 'rakip') + '</div>' +
      (S2() ? S2().kazanc({ ates: kap.agOdul }) + yarisOdulHtml() + yarisRankHtml() + S2().ayrinti([S2().notlar([kr.ayr, kap.agOdul && K2D ? dl('+{n} ateşböceği', { n: kap.agOdul }) + ' · ' + dl('deneme') : '']), kap.ag.ranked ? kapSezonNot() : '']) : (kap.agOdul ? '<div class="kap-altin arti">' + IKS('atesbocegi') + '<b>' + dl('+{n} ateşböceği', { n: kap.agOdul }) + '</b>' + (K2D ? '<small>' + dl('deneme') + '</small>' : '') + '</div>' : '') + yarisOdulHtml() + yarisRankHtml()) +
      kapDugmeler('<button type="button" class="ana buyuk genis" id="yenidenBtn">' + dl('Yeniden') + '</button>' +
      '<div class="dur-iki"><button type="button" id="menuDonBtn">' + dl('Çık') + '</button></div>');
    kapGoster();
    if (kap.agRank && kap.agRank.degisim) kapRankOynat(yarisRankSonuc(kap.agRank));
    $('menuDonBtn').onclick = function () { var g = kap && kap.ag; if (g) g.menu(); else goHome(); };
    $('yenidenBtn').onclick = function () { var g = kap && kap.ag; if (g) g.yeni(); }; // yeniden: ısınma koşusu ve sıra
    $('yenidenBtn').focus({ preventScroll: true });
  }

  // ---------- öğretim yolu (v0.99.112, Görev 40; js/ogretim.js, docs/yaris.md) ----------
  // Yedi kısa ders, yarışın tek başına koşusunda. İlerleme save.yaris.ders (biten ders sayısı); ödül, ölçüm, en iyi süre yok.
  function yarisDers(n) { startKapisma('tirman', null, null, { deneme: true, ara: false, ders: Math.max(1, Math.min(OGR.SAYI, n || OGR.biten(save.yaris) + 1)) }); }
  function dersSonuc() {
    resultShown = true;
    kartlariGoster(700);
    $('kapRay').hidden = true; $('kapCik').hidden = true; pauseOpen = false;
    var n = kap.ders, DR = OGR.ders(n), s = kap.mac.sonuc, gecti = s.neden === 'tepe', yk = yarisKayit(), son = n >= OGR.SAYI;
    if (gecti && (yk.ders | 0) < n) { yk.ders = n; persist(); }
    if (gecti) SFX.won(); else tone(330, 0.25, 'triangle', 0.05, 220);
    $('kart').className = kapSinif(gecti ? 'kazandi' : 'kayip');
    $('kart').innerHTML =
      kapBas(dl(gecti ? (son ? 'Öğretim bitti' : 'Tamam!') : s.neden === 'terk' ? 'Çıktın' : 'Süre doldu'), dl('Öğretim {a}/{b}', { a: n, b: OGR.SAYI }) + ' · ' + dl(DR.ad)) +
      (DR.sure && gecti ? '<div class="kap-satirlar"><div class="kap-satir sen"><b>' + dl('Süren') + '</b><span>' + sureYazi(s.oy.bitisT) + '</span></div></div>' : '') +
      (gecti && son && YARIS && !yk.eski ? '<p class="ag-rovans">' + dl('Tırmanma yarışı açıldı.') + '</p>' : '') +
      kapDugmeler('<button type="button" class="ana buyuk genis" id="sonrakiBtn">' + (!gecti ? dl('Yeniden') : son ? dl(YARIS ? 'Yarışa geç' : 'Ana menü') : dl('Sıradaki: {ad}', { ad: dl(OGR.ders(n + 1).ad) })) + '</button>' +
      '<div class="dur-iki">' + (gecti ? '<button type="button" id="yenidenBtn">' + dl('Yeniden') + '</button>' : '') + (gecti && son && !YARIS ? '' : '<button type="button" id="menuDonBtn">' + dl('Ana menü') + '</button>') + '</div>');
    kapGoster();
    if ($('menuDonBtn')) $('menuDonBtn').onclick = function () { goHome(); };
    if (gecti) $('yenidenBtn').onclick = function () { yarisDers(n); };
    $('sonrakiBtn').onclick = function () { if (!gecti) yarisDers(n); else if (!son) yarisDers(n + 1); else if (!YARIS) goHome(); else { if (window.KuyuScreens && window.KuyuScreens.girisErtele) window.KuyuScreens.girisErtele(); goHome(); if (window.KuyuScreens && window.KuyuScreens.tablo) window.KuyuScreens.tablo(); } }; // v0.99.113: günlük giriş penceresi ana ekrana sonraki gelişte
    $('sonrakiBtn').focus({ preventScroll: true });
  }

  // tırmanma yarışı sonucu: süre ve kendi en iyi süren (ölçüm, altın, pass, rank yok; kayıt deneme kaydında)
  function yarisSonuc() {
    resultShown = true;
    kartlariGoster(700);
    $('kapRay').hidden = true; $('kapCik').hidden = true; pauseOpen = false; $('puan').classList.remove('son5');
    var s = kap.mac.sonuc, a = s.oy, bitti = s.neden === 'tepe', yk = yarisKayit(), once = yk.en, rekor = bitti && (once == null || a.bitisT < once);
    yk.kos++; if (rekor) yk.en = a.bitisT; persist();
    if (bitti) SFX.won(); else tone(330, 0.25, 'triangle', 0.05, 220);
    var kal = Math.max(0, Math.floor(sim.def.bitisM) - a.m);
    $('kart').className = kapSinif(bitti ? 'kazandi' : 'kayip');
    $('kart').innerHTML =
      kapBas(dl(bitti ? 'Bitiş!' : s.neden === 'terk' ? 'Çıktın' : 'Süre doldu'), dl(KAP_AD.tirman) + ' · ' + dl('deneme')) +
      '<div class="kap-satirlar"><div class="kap-satir sen' + (rekor ? ' kazanan' : '') + '"><b>' + dl('Süren') + (rekor && once != null ? ' <small>' + dl('yeni en iyi') + '</small>' : '') + '</b><span>' + (bitti ? sureYazi(a.bitisT) : dl('{n} m kaldı', { n: kal })) + '</span></div>' +
      '<div class="kap-satir"><b>' + dl('En iyi süren') + '</b><span>' + (yk.en != null ? sureYazi(yk.en) : '–') + '</span></div></div>' +
      (yarisSira === 'ara' ? '<p class="ag-rovans" aria-live="polite">' + dl('rakip aranıyor') + '</p>' : '') + // v0.99.111: sıra sürüyor
      kapDugmeler('<button type="button" class="ana buyuk genis" id="yenidenBtn">' + dl('Yeniden') + '</button>' +
      '<div class="dur-iki"><button type="button" id="menuDonBtn">' + dl('Ana menü') + '</button></div>');
    kapGoster();
    $('menuDonBtn').onclick = function () { goHome(); };
    $('yenidenBtn').onclick = function () { kapAyar.ara = false; reset(); }; // yeni tohum: yeni kuyu (sıra sürer)
    $('yenidenBtn').focus({ preventScroll: true });
  }

  // ---------- arkadaş odası sonucu (Görev 5a, docs/istisare-11-arkadas-odasi.md §6) ----------
  // Önce biten tarafta kart açılır, tabela yerine "{ad} bekleniyor" ve salınan kanca; karar gelince tabela iner.
  // Altın, rank ve görev satırı yok. Rövanş iki taraflı (aynı mod, yeni parkur), Odaya dön, Ana menü.
  var AG_KOPUK_IK = IKA('kopuk');
  var KAP_AG_NEDEN = { terk: 'Maçtan çıkan yenilir', kopma: 'Bağlantı koptu', gecersiz: 'Olanaksız sonuç reddedildi' };
  function kapAgSonuc() {
    var M = kap.mac, s = M.sonuc, A = KAP.AYAR[kap.mod], ad = kapAdTemiz(M.rakip.ad), ilk = !resultShown;
    if (s) kapOlcum('son');
    resultShown = true;
    if (ilk) { kartlariGoster(700); $('kapRay').hidden = true; $('kapCik').hidden = true; pauseOpen = false; $('puan').classList.remove('son5'); }
    var a = s ? s.oy : M.oy.durum();
    function deger(d) {
      if (!d) return '…';
      if (kap.mod === 'yaris') return d.status === 'won' ? sureYazi(d.bitisT) : dl('{n} m kaldı', { n: Math.max(0, A.bitisM - d.m) });
      if (kap.mod === 'otuz' && otuzYeni(kap.ag)) return '<em class="kap-puan">' + dl('{p} puan', { p: KAP.otuzPuan(d) }) + '</em> ' + dl('{n} m/sn', { n: fmt(E.speedMs(d.maxVy), 0) }) + ' · ' + d.m + ' m'; // v0.99.63: oda ve canlı kartında da puan (bot kartı gibi)
      if (kap.mod === 'otuz') return dl('{n} m/sn', { n: fmt(E.speedMs(d.maxVy), 0) }) + ' · ' + d.m + ' m';
      return (d.sondu ? sureYazi(d.t) : sureYazi(s ? s.sure : d.t)) + ' · ' + d.m + ' m';
    }
    var satir = function (kim, adY, ek, d, kaz) { return '<div class="kap-satir ' + kim + (kaz ? ' kazanan' : '') + '"><b>' + adY + ek + '</b><span>' + deger(d) + '</span></div>'; };
    var arkEk = ' <small class="' + kapEtiketSinif(kap.ag) + '">' + dl(kapEtiket(kap.ag)) + '</small>', canli = !!kap.ag.canli;
    if (!s) { // karar bekleniyor
      var neden = kap.mod === 'yaris' && a.status === 'won' ? 'Tepeye vardın' : a.sondu ? 'Söndün' : 'Süre doldu';
      $('kart').className = kapSinif('bekle');
      $('kart').innerHTML = kapBekleBas(neden, ad) +
        '<div class="kap-satirlar">' + satir('sen', dl('Sen'), '', a, false) + satir('rakip', adBdi(ad), arkEk, null, false) + '</div>';
      kapGoster();
      return;
    }
    var ben = s.kazanan === 'oy', ber = s.kazanan === 'berabere';
    if (!kap.passVerildi) { kap.passVerildi = true; passKos = null; passOlay('kapisma', { sonuc: s.neden === 'terk' && !ben ? 'terk' : ben ? 'galip' : ber ? 'berabere' : 'yenik' }); } // v0.99.60: oda maçı da PP
    if (ben) SFX.won(); else tone(330, 0.25, 'triangle', 0.05, 220);
    var nd = s.neden === 'kopma' ? (ben ? dl('{ad} bağlantıyı kaybetti', { ad: ad }) : dl('Bağlantı koptu')) : s.neden === 'terk' && ben ? dl('{ad} maçtan çıktı', { ad: ad }) : dl(KAP_AG_NEDEN[s.neden] || kapNeden(s));
    $('kart').className = kapSinif(ben ? 'kazandi' : ber ? 'berabere' : 'kayip');
    var kr = kapSozu(s, nd);
    $('kart').innerHTML =
      kapBas(dl(ber ? 'Berabere' : ben ? 'Kazandın!' : 'Kaybettin'), dl(KAP_AD[kap.mod]) + ' · ' + dl(canli ? 'Sıradan' : 'Arkadaş odası'), kr.bas) +
      '<div class="kap-satirlar">' + satir('sen', dl('Sen'), '', a, ben) + satir('rakip', adBdi(ad), arkEk, s.rakip, s.kazanan === 'rakip') + '</div>' +
      (S2() ? kapKazanc({}) : passSatir()) + '<p class="ag-rovans" id="agRovans" aria-live="polite"></p>' + (S2() ? kapAyrinti([kr.ayr]) : '') +
      kapDugmeler('<button type="button" class="ana buyuk genis" id="yenidenBtn">' + dl('Rövanş') + '</button>' +
      '<div class="dur-iki"><button type="button" id="kapOdayaBtn">' + dl(canli ? 'Yeni rakip' : 'Odaya dön') + '</button><button type="button" id="menuDonBtn">' + dl('Ana menü') + '</button></div>');
    kapGoster();
    $('menuDonBtn').onclick = function () { var g = kap && kap.ag; if (g) g.menu(); };
    $('kapOdayaBtn').onclick = function () { var g = kap && kap.ag; if (g) (g.canli ? g.yeni : g.odaya)(); }; // v0.99.61 canlı: aynı modda yeni arama
    $('yenidenBtn').onclick = function () {
      var g = kap && kap.ag; if (!g) return;
      if (kap.rovans && kap.rovans.kapandi) return;
      if (kap.rovans && kap.rovans.t === 'odaya') { g.odaya(); return; } // arkadaş odaya döndü: Rövanş "Odaya dön" olur
      g.rovans(); kap.rovansBen = Date.now(); kapAgRovans();
    };
    $('yenidenBtn').focus({ preventScroll: true });
    passOynat();
    kapAgRovans();
  }
  // Rövanş durumu satırı: "Rövanş istedin · {ad} bekleniyor" (15 sn çubuk) / "{ad} rövanş istiyor" / "{ad} odaya döndü" / "{ad} odadan ayrıldı"
  function kapAgRovans() {
    var el = $('agRovans'), btn = $('yenidenBtn'); if (!el || !btn || !kap || !kap.ag) return;
    var r = kap.rovans, ben = kap.ag.koltuk, rk = ben === 'kuran' ? 'misafir' : 'kuran', ad = kapAdTemiz(kap.mac.rakip.ad);
    var benIstedi = r && r.t === 'rovans' ? !!r[ben] : !!kap.rovansBen && Date.now() - kap.rovansBen < 15000, oIstedi = r && r.t === 'rovans' && !!r[rk];
    if (r && r.t === 'rovans' && !r[ben] && !r[rk]) { kap.rovansBen = 0; benIstedi = false; }
    btn.disabled = false; btn.textContent = dl('Rövanş'); el.className = 'ag-rovans'; $('kapOdayaBtn').hidden = false;
    if (r && (r.t === 'ayrildi' || r.kapandi)) {
      if (kap.ag.canli) { el.textContent = dl('{ad} ayrıldı', { ad: ad }); btn.hidden = true; $('kapOdayaBtn').focus({ preventScroll: true }); return; } // v0.99.61: Yeni rakip kalır
      el.textContent = dl(r.kapandi ? '{ad} odayı kapattı' : '{ad} odadan ayrıldı', { ad: ad }); btn.hidden = true; $('kapOdayaBtn').hidden = !!r.kapandi;
      $('menuDonBtn').focus({ preventScroll: true }); return;
    }
    if (r && r.t === 'odaya') { el.textContent = dl('{ad} odaya döndü', { ad: ad }); btn.textContent = dl('Odaya dön'); $('kapOdayaBtn').hidden = true; return; }
    if (benIstedi) {
      el.innerHTML = dl('Rövanş istedin · {ad} bekleniyor', { ad: ad }) + '<i class="ag-cubuk" aria-hidden="true"></i>'; el.classList.add('istedin');
      btn.disabled = true;
      return;
    }
    if (oIstedi) {
      el.innerHTML = '<b class="ag-pul">' + dl('{ad} rövanş istiyor', { ad: ad }) + '</b>';
      if (!reduceMotion && !btn.classList.contains('ag-sal')) { btn.classList.add('ag-sal'); tone(880, 0.08, 'triangle', 0.04); buzz(10); }
      return;
    }
    el.textContent = '';
  }

  // Sonuç kartı rank satırı (§4.4): rozet, kademe ve puan, kademe içi çubuk (eski → yeni kayar), +25 / −16, ayrı "görev +5" pulu.
  // Kademe atlarsa çubuk dolar, yeni rozet iple iner ("Gold!", fanfar); düşüşte sessiz küçük satır. Gold'a ilk çıkışta çark kartı.
  function kapRankHtml(r) {
    if (!r) return '';
    var d = r.kazanc, il = RNK.ilerleme(r.once);
    var deg = r.kazanc === 0 && !r.gorevPuan ? '<b class="kr-sifir">' + dl('rank değişmedi') + '</b>' : '<b class="' + (d < 0 ? 'eksi' : 'arti') + '">' + (d < 0 ? '−' : '+') + Math.abs(d) + '</b>';
    return '<div class="kap-rank" id="kapRank">' +
      '<span class="kr-rozet" id="krRozet">' + window.KuyuIkon.rozet(r.kOnce) + '</span>' +
      '<span class="kr-orta"><b id="krAd">' + RNK.KADEMELER[r.kOnce].ad + ' · ' + r.once + '</b><span class="kr-cubuk"><i id="krDolu" style="width:' + (il.oran * 100).toFixed(1) + '%"></i></span>' +
      '<small id="krAlt">' + kapRankAlt(r.kOnce, r.once) + '</small></span>' +
      '<span class="kr-deg">' + deg + (r.gorevPuan ? '<em class="kr-gorev">' + IKS('kanca') + dl('görev +{n}', { n: r.gorevPuan }) + '</em>' : r.gorevVar && !SK ? '<em class="kr-gorev yok">' + dl('görev olmadı') + '</em>' : '') + '</span>' +
      '</div>' + (SK ? '' : kapSezonNot()); // v0.99.194: sezon notu Ayrıntı'da
  }
  function kapSezonNot() { return '<p class="kr-not" id="krNot">' + kapSezonYazi() + '</p>'; }
  function kapRankAlt(k, puan) { var il = RNK.ilerleme(puan); return il.ust == null ? dl('en üst kademe') : dl('{n} puan sonra {k}', { n: il.ust - puan, k: RNK.KADEMELER[k + 1].ad }); }
  function kapSezonYazi() { var g = RNK.kalanGun(new Date()); return dl('Deneme sezonu') + ' · ' + dl(g === 1 ? 'son gün' : '{n} gün kaldı', { n: g }); }
  // Sonuç kartı açıldıktan sonra: çubuk kayar; kademe değiştiyse atlama anı ya da sessiz düşüş
  function kapRankOynat(r) {
    if (!r || !$('kapRank')) return;
    var dolu = $('krDolu'), yeniOran = RNK.ilerleme(r.sonra).oran, ad = $('krAd');
    var bitir = function () {
      $('krRozet').innerHTML = window.KuyuIkon.rozet(r.kSonra); ad.textContent = RNK.KADEMELER[r.kSonra].ad + ' · ' + r.sonra; $('krAlt').textContent = kapRankAlt(r.kSonra, r.sonra);
      dolu.style.transition = 'none'; dolu.style.width = (r.atladi ? 0 : 100) + '%'; void dolu.offsetWidth; dolu.style.transition = '';
      dolu.style.width = (yeniOran * 100).toFixed(1) + '%';
    };
    var adim = function (fn, ms) { kapZamSonuc(fn, ms); };
    if (r.atladi) {
      adim(function () { dolu.style.width = '100%'; }, 350);
      adim(function () { kapAtlamaAni(r, bitir); }, 1000);
    } else if (r.dustu) {
      adim(function () { dolu.style.width = '0%'; }, 350);
      adim(function () { bitir(); var dy = dl('{k} kademesine düştün', { k: RNK.KADEMELER[r.kSonra].ad }); if (SK) $('krAlt').textContent = dy; else $('krNot').textContent = dy + ' · ' + kapSezonYazi(); }, 1000);
    } else adim(function () { dolu.style.width = (yeniOran * 100).toFixed(1) + '%'; ad.textContent = RNK.KADEMELER[r.kSonra].ad + ' · ' + r.sonra; $('krAlt').textContent = kapRankAlt(r.kSonra, r.sonra); }, 350);
  }
  // Sonuç kartındaki zamanlayıcılar (kart kapanınca ya da yeni maçta iptal): kap.zam'a eklenir
  function kapZamSonuc(fn, ms) { if (kap) kapZam(fn, ms); }
  // Kademe atlama anı: kart üstünde yeni rozet iple iner, "Gold!" tabelası, fanfar; 1,6 sn ya da dokununca geçer
  function kapAtlamaAni(r, sonra) {
    var K = RNK.KADEMELER[r.kSonra], el = document.createElement('div');
    el.className = 'kr-atla'; el.setAttribute('role', 'status');
    el.innerHTML = '<div class="kr-atla-aski"><i class="kp-ip" aria-hidden="true"></i>' + window.KuyuIkon.rozet(r.kSonra, 'buyuk') + '<b class="kr-tabela">' + K.ad + '!</b><small>' + dl('{k} kademesine çıktın!', { k: K.ad }) + '</small></div>' +
      '<i class="kr-pul p1"></i><i class="kr-pul p2"></i><i class="kr-pul p3"></i><i class="kr-pul p4"></i><i class="kr-pul p5"></i><i class="kr-pul p6"></i>';
    $('kart').appendChild(el);
    [523, 659, 784, 1046].forEach(function (f, i) { setTimeout(function () { tone(f, 0.22, 'triangle', 0.045); }, i * 110); }); buzz([10, 40, 10, 40, 20]);
    var bitti = false, kapat = function () {
      if (bitti) return; bitti = true; el.classList.add('git'); setTimeout(function () { el.remove(); }, 260); sonra();
      if (r.kSonra >= RNK.UC_DILIM && !rankKayit().cark3Gordu) kapCark3Kart();
    };
    el.addEventListener('click', kapat);
    kapZamSonuc(kapat, 1600);
  }
  // Gold'a ilk çıkış: "Ranked çarkına 30 Saniye eklendi" (bir kez)
  function kapCark3Kart() {
    var rk = rankKayit(); rk.cark3Gordu = true; persist();
    var el = document.createElement('div'); el.className = 'kr-atla kr-cark3'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', dl('Ranked çarkına 30 Saniye eklendi'));
    var dilim = function (a0, a1, c) { var r = 30, x0 = 32 + r * Math.cos(a0), y0 = 32 + r * Math.sin(a0), x1 = 32 + r * Math.cos(a1), y1 = 32 + r * Math.sin(a1); return '<path d="M32 32L' + x0.toFixed(1) + ' ' + y0.toFixed(1) + 'A30 30 0 0 1 ' + x1.toFixed(1) + ' ' + y1.toFixed(1) + 'Z" fill="' + c + '" stroke="#15112a" stroke-width="2.4" stroke-linejoin="round"/>'; };
    var T = Math.PI * 2 / 3, b = -Math.PI / 2;
    el.innerHTML = '<div class="kr-atla-aski"><i class="kp-ip" aria-hidden="true"></i><svg class="kr-cark" viewBox="0 0 64 64" aria-hidden="true">' +
      dilim(b, b + T, KAP_RENK.yaris) + dilim(b + T, b + 2 * T, KAP_RENK.su) + dilim(b + 2 * T, b + 3 * T, KAP_RENK.otuz) + '<circle cx="32" cy="32" r="5" fill="#fff" stroke="#15112a" stroke-width="2.4"/></svg>' +
      '<b class="kr-tabela">' + dl('30 Saniye eklendi') + '</b><small>' + dl('Gold ve üstünde ranked çarkı üç dilimli: Yarış, Sudan Kaç, 30 Saniye.') + '</small>' +
      '<button type="button" class="ana" id="krCark3Tamam">' + dl('Tamam') + '</button></div>';
    $('kart').appendChild(el);
    $('krCark3Tamam').onclick = function () { el.classList.add('git'); setTimeout(function () { el.remove(); }, 260); };
  }

  // ---------- sonuçlar ----------
  // v0.94: madalya ikonları üst paneldekilerle aynı (js/ikon.js: ateşböceği, kanca, akış)
  var ICON = { ff: IKS('atesbocegi'), perfect: IKS('kanca'), flow: IKS('akis') };
  // Yıldızlar (v0.86, İstişare 6 A3; ödülsüz, düşmez). v0.99.97 (Görev 31, Törehan 14/12): yıldız tek koşuda kazanılır.
  // Bir koşu: 1★ geçiş · 2★ o koşuda en az bir madalya · 3★ o koşuda üç madalya. Kayıtta b.yz en iyi tek koşunun yıldızı; madalyalar
  // (ff, perfect, flow) ayrı birikir ama yıldız onlardan türemez. b.yz yoksa (geçişten önceki kayıt) eski kural (js/gecis.js → yildizEski).
  function yildizKosu(ffOk, perfect, flow) { var m = (ffOk ? 1 : 0) + (perfect ? 1 : 0) + (flow ? 1 : 0); return m >= 3 ? 3 : m >= 1 ? 2 : 1; }
  function yildiz(b, ffT) {
    if (!b || !b.done) return 0;
    if (typeof b.yz === 'number') return b.yz;
    var m = (ffT > 0 && (b.ff || 0) >= ffT ? 1 : 0) + (b.perfect ? 1 : 0) + (b.flow ? 1 : 0);
    return m >= 3 ? 3 : m >= 1 ? 2 : 1;
  }
  // bölümün ateşböceği madalyası için gereken sayı, tek kaynak (sonuç kartı, harita, liste, bölüm sayfası, ana ekran, bölge sonu):
  // halkalar + serbest ateşböcekleri (Sarnıç, pilot, zincir). Motorun s.fireflies sayısıyla aynı. v0.99.98 (Görev 31b): zincirli
  // bölümlerde harita eskiden yalnız halkaları sayıyordu; kartın kuralı (zincir dahil hepsi) her yerde geçerli.
  function ffToplam(d) { return (d.rings || []).filter(function (r) { return r[2] === 'ff'; }).length + (d.fireflies || []).length; }
  // v0.99.97'deki sayım (zincirli bölümde yalnız halkalar): yalnız yıldız geçişi için, o sürümde gösterilen yıldız düşmesin
  function ffHalka(d) { return (d.rings || []).filter(function (r) { return r[2] === 'ff'; }).length + (d.sarnic || d.pilot ? (d.fireflies || []).length : 0); }
  // ---------- ilk bölge pilotu (v0.99.92, Görev 26; js/pilot.js) ----------
  // Yıldız kapısı: KAPI.bolum, sıralı ilerlemeye ek olarak KAPI.ilk–KAPI.son bölümlerinden KAPI.yildiz yıldız ister.
  function pilotYildiz() {
    if (!PILOT) return 0; var K = PILOT.KAPI, t = 0;
    for (var n = K.ilk; n <= K.son; n++) t += yildiz(bestKayit()[n], ffToplam(levelDef(n)));
    return t;
  }
  function pilotKapiEksik(n) { return PILOT && n === PILOT.KAPI.bolum ? Math.max(0, PILOT.KAPI.yildiz - pilotYildiz()) : 0; }
  // yıldızı eksik bölümler (bölüm sayfası): [{ n, y }] (y: bugünkü yıldız, 3'ten az)
  function pilotEksikler() {
    var K = PILOT ? PILOT.KAPI : null, o = []; if (!K) return o;
    for (var n = K.ilk; n <= K.son; n++) { var y = yildiz(bestKayit()[n], ffToplam(levelDef(n))); if (y < 3) o.push({ n: n, y: y }); }
    return o;
  }
  // sonuç kartı: "2 bölüm sonra: Yay" gibi küçük, sakin bir satır + pilot notu
  function pilotSatir(n) {
    var y = PILOT.yenilikSonra(n), k = y ? y.no - n : 0;
    var yz = !y ? '' : k <= 1 ? dl('Sıradaki bölümde: {s}', { s: dl(y.ad) }) : dl('{n} bölüm sonra: {s}', { n: k, s: dl(y.ad) });
    var e = pilotKapiEksik(PILOT.KAPI.bolum), kapi = n < PILOT.KAPI.bolum && e > 0 && n >= PILOT.KAPI.bolum - 6 ? dl('{b}. bölüm için {n} yıldız daha', { b: PILOT.KAPI.bolum, n: e }) : '';
    return '<p class="pilot-satir">' + (yz ? '<span>' + yz + '</span>' : '') + (kapi ? '<span>' + kapi + '</span>' : '') + '<small>' + dl('Pilot: ateşböceği, görev ve pass sayılmaz.') + '</small></p>';
  }
  function yildizHtml(n, cls) {
    var h = '<span class="yildizlar' + (cls ? ' ' + cls : '') + '" role="img" aria-label="' + (window.KuyuDil ? window.KuyuDil.T('{n} yıldız', { n: n }) : n + ' yıldız') + '">';
    for (var i = 0; i < 3; i++) h += window.KuyuIkon ? window.KuyuIkon.kartYildiz(i < n, i, cls === 'hr-s-yildiz' ? 44 : 14) : '';
    return h + '</span>';
  }
  // Bir sonraki yıldız için ipucu (3★ ise boş). v0.99.97: 3★ yalnız üç madalya aynı koşuda alınınca (eksik madalya listesi kalktı).
  function yildizIpucu(b, ffT) {
    var n = yildiz(b, ffT);
    if (n >= 3 || n < 1) return '';
    if (n === 1) return dl('{y} için bir madalya kazan', { y: '2' + IKS('yildiz', '', 17) });
    return dl('{y}: üç madalyayı aynı koşuda al', { y: '3' + IKS('yildiz', '', 17) });
  }
  // v0.99.83 (Aşama 4, karar 1 B): bölüm sonu madalyaları sık satırda (E kazanılan, D kazanılmamış, ad ekran okuyucuda)
  function madalyaSonuc(ff, ffT, shots, perfect, flow, newFF, newPerfect, newFlow) {
    return madalyaSik([
      { ik: 'atesbocegi', deger: ff + '/' + ffT, aria: dl('Ateşböceği') + ' ' + ff + '/' + ffT, var: ffT > 0 && ff >= ffT, yeni: newFF },
      { ik: 'kanca', deger: shots + '/' + def.par, aria: dl('Kusursuz') + ', ' + (sim.donus ? dl('{n} kez fenere döndün', { n: sim.donus }) : dl('{a}/{b} atış', { a: shots, b: def.par })), var: perfect, yeni: newPerfect,
        alt: sim.donus ? dl('{n} kez fenere döndün', { n: sim.donus }) : '' },
      { ik: 'akis', deger: 'x' + sim.maxCombo + '/' + def.flow, aria: dl('Akış') + ', ' + dl('x{n} · hedef x{h}', { n: sim.maxCombo, h: def.flow }), var: flow, yeni: newFlow }
    ], true);
  }
  // Bölüm sonu madalyası; bu oyunda ilk kez kazanıldıysa "YENİ" etiketi ve küçük bir zıplama.
  function medal(ok, icon, title, sub, isNew, i) {
    return '<div class="madalya' + (ok ? ' var' : '') + (isNew ? ' yeni' : '') + '" style="--i:' + (i || 0) + '">' +
      (isNew ? '<span class="yeni-etiket">' + dl('YENİ') + '</span>' : '') + icon + '<b>' + title + '</b><span>' + sub + '</span></div>';
  }
  function fmt(n, d) { return window.KuyuDil.ondalik(n, d); }
  // Günlük bitiş süresi (v0.96): 0:42,3 (öbür dillerde 0:42.3)
  function sureYazi(sn) { return window.KuyuDil.sure(sn); }
  function stat(icon, text, label, rec) {
    return '<span class="cip buyuk-cip' + (rec ? ' rekor-cip' : '') + '" aria-label="' + label + '">' + icon + '<b>' + text + '</b>' + (rec ? '<em>REKOR</em>' : '') + '</span>';
  }
  var SURE_IK = IKA('m-sure', 16);
  // Büyük sayı 0'dan sayarak gelir (hareket azaltma açıksa hemen).
  function countUp(el, to) {
    if (reduceMotion || to <= 0) { el.textContent = to; return; }
    var t0 = performance.now(), dur = 750;
    (function tick(now) {
      var k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(to * e);
      if (k < 1 && document.body.contains(el)) requestAnimationFrame(tick); else el.textContent = to;
    })(t0);
    setTimeout(function () { el.textContent = to; }, dur + 400); // sekme arka plandaysa da doğru sayı kalsın
  }
  function noteStats(speed, reward) {
    var st = save.stats || (save.stats = { maxSpeed: 0, bestReward: 0 });
    if (speed > (st.maxSpeed || 0)) st.maxSpeed = speed;
    if (reward > (st.bestReward || 0)) st.bestReward = reward;
    persist();
  }
  // Koşu bitti: görev ilerlemesi ve başarımlar (js/gorevler.js).
  function recordRun(run) {
    var r = GOREV.record(save, run, todayKey());
    r.missions.forEach(function (m) { passOlay('gorev', { tier: m.tier }); }); // v0.99.60: görev tamamlanınca 30/40/50 PP
    // başarım kademesi ödülü: geçilen her kademe için (bronz 10, gümüş 25, altın 50)
    r.ach.forEach(function (a) { a.ates = 0; for (var k = (a.onceki || 0) + 1; k <= a.tier; k++) a.ates += EKO.kazan(save, EKO.BASARIM_ATES[k - 1]); });
    persist();
    return r;
  }
  var KAZ_IK = {
    gorev: IKA('m-gorev'),
    basarim: IKA('m-basarim')
  };
  // S2'nin kazanç satırı (yalnız sayılar); ek: yıldız ödülü gibi, kendi satırı olmayan ateşböceği
  function kazancSayi(r, ates, al, ek) {
    var ac = !!(passKos && passKos.pp > 0 && passAcik());
    return { ates: (ates || 0) + (r.kralice || 0) + (ek || 0) + r.ach.reduce(function (t, a) { return t + (a.ates || 0); }, 0), altin: al ? al.n : 0, gorev: r.missions.length, basarim: r.ach.length,
      pp: ac ? passKos.pp : 0, ppIk: ac ? sezonSimge() : null, cubuk: ac && passKos.sonra.basamak > passKos.once.basamak ? passSatir() : '' };
  }
  function kazanimHtml(r, ates, al, hepsi) { // hepsi: S2'nin Ayrıntı listesi (kısaltma yok); { yildiz: n } yıldız ödülü
    var items = [];
    // v0.99.67: ilk akışın açıklaması koşu bitince (bölüm içinde kart yok), bir kez
    if (!hepsi && !save.seen.akis && sim && sim.maxCombo >= 2 && mode !== 'kapisma') { save.seen.akis = true; persist(); items.push('<li class="kz-akis">' + introIk('akis', 22) + '<span><small>' + dl('Yeni: Akış!') + '</small>' + dl(INTRO.akis.m) + '</span></li>'); }
    // v0.99.35: altın satırı (Görev 2): +n ve bugünkü sayaç; tavan dolunca "yarın yine"
    if (SK && al && al.n > 0) items.push('<li class="kz-altin">' + IKS('sikke') + '<span>' + (al.bugun >= al.tavan ? dl('Bugünkü altın tamam ({a}/{b})', { a: al.bugun, b: al.tavan }) : dl('Bugün altın {a}/{b}', { a: al.bugun, b: al.tavan })) + '</span><em>+' + al.n + '</em></li>');
    else if (al && al.n > 0) items.push('<li class="kz-altin">' + IKS('sikke') + '<span><small>' + (al.bugun >= al.tavan ? dl('Bugünkü altın tamam ({a}/{b}) · yarın yine', { a: al.bugun, b: al.tavan }) : dl('Bugün altın {a}/{b}', { a: al.bugun, b: al.tavan })) + '</small>' + dl('Altın') + '</span><em>+' + al.n + '</em></li>');
    else if (al && al.bugun >= al.tavan) items.push('<li class="kz-altin tamam">' + IKS('sikke') + '<span><small>' + dl('yarın yine') + '</small>' + dl('Bugünkü altın tamam ({a}/{b})', { a: al.bugun, b: al.tavan }) + '</span></li>');
    if (SK && r.kralice) items.push('<li class="kz-ates kz-kralice"><i class="ikon-ates" aria-hidden="true"></i><span>' + dl('Kraliçe ateşböceği') + '</span><em>+' + r.kralice + '</em></li>');
    else if (r.kralice) items.push('<li class="kz-ates kz-kralice"><i class="ikon-ates" aria-hidden="true"></i><span><small>' + dl('Kraliçe ateşböceği') + '</small>' + dl('cüzdana eklendi') + '</span><em>+' + r.kralice + '</em></li>');
    if (SK && ates > 0) items.push('<li class="kz-ates"><i class="ikon-ates" aria-hidden="true"></i><span>' + dl('Ateşböceği') + '</span><em>+' + ates + '</em></li>');
    else if (ates > 0) items.push('<li class="kz-ates"><i class="ikon-ates" aria-hidden="true"></i><span><small>' + dl('Ateşböceği') + '</small>' + dl('cüzdana eklendi') + '</span><em>+' + ates + '</em></li>');
    if (hepsi && hepsi.yildiz) items.push('<li class="kz-ates">' + IKS('yildiz') + '<span>' + dl('Yıldız ödülü') + '</span><em>+' + hepsi.yildiz + '</em></li>');
    r.missions.forEach(function (m) { items.push('<li class="kz-gorev">' + KAZ_IK.gorev + '<span><small>' + dl('Görev · Bugün sayfasından al') + '</small>' + m.text + '</span><em>+' + m.reward + '</em></li>'); });
    r.ach.forEach(function (a) { items.push('<li class="kz-basarim t' + a.tier + '">' + KAZ_IK.basarim + '<span>' + (SK ? a.ad + ' <small>' + a.kademe + '</small>' : '<small>' + a.kademe + '</small>' + a.ad) + '</span>' + (a.ates ? '<em>+' + a.ates + '</em>' : '') + '</li>'); });
    if (!items.length) return '';
    // kısa ekranda (720 pikselden kısa) en çok 2 satır, yoksa 3; fazlası tek satırda
    var max = O4 || window.innerHeight < 720 ? 2 : 3; // v0.99.83: yeni görünüşte en çok 2
    if (hepsi) max = items.length;
    var more = items.length > max ? '<li class="kz-daha">' + dl('ve {n} tane daha · Bugün sayfasında', { n: items.length - max }) + '</li>' : '';
    return '<ul class="kazanimlar" aria-label="' + dl('Kazanımlar') + '">' + items.slice(0, max).join('') + more + '</ul>';
  }
  // Dolap kısa yolu: bu koşunun kazancıyla İLK KEZ yetişilen en ucuz ürün (eşik bu koşuda aşıldıysa; her seferinde değil).
  function dolapKisaYol(once) {
    var simdi = save.cuzdan.ates, sahip = save.dolap.sahip;
    var aday = EKO.KATALOG.filter(function (it) { return it.fiyat > once && it.fiyat <= simdi && sahip.indexOf(it.id) < 0 && EKO.satista(it.id, haftaKey()); })
      .sort(function (a, b) { return a.fiyat - b.fiyat; })[0];
    if (!aday) return '';
    var renk = aday.renk === 'gokkusagi' ? 'conic-gradient(#ff5d5d, #ffd35d, #7ce36a, #5dd6ff, #9b6bff, #ff5d5d)' : aday.renk === 'atki' ? scarfCol() : /^#/.test(aday.renk) ? aday.renk : 'radial-gradient(circle at 40% 35%, #fff0a0, #ff7a2f 70%)';
    var rs = window.KuyuScreens && window.KuyuScreens.esyaResim ? window.KuyuScreens.esyaResim(aday.id) : null; // v0.99.174: eşyanın kendi çizimi (eskiden yalnız renk dairesi)
    return '<button type="button" class="dolap-kisayol" id="dolapKisaBtn" data-urun="' + aday.id + '">' +
      (rs ? '<img class="esya" src="' + rs + '" alt="">' : '<span class="renk" style="background:' + renk + '" aria-hidden="true"></span>') +
      '<span><small>' + dl('Market\'te yeni') + (S2() ? ' · ' + dl(EKO.TURLER[aday.tur]).toLocaleLowerCase(dlYer()) : '') + '</small>' + (S2() ? dl('{ad} alınabilir', { ad: aday.ad }) : dl('{ad} {tur} alınabilir', { ad: aday.ad, tur: dl(EKO.TURLER[aday.tur]).toLocaleLowerCase(dlYer()) })) + '</span><em>›</em></button>';
  }
  function dolapKisaBagla() {
    var b = $('dolapKisaBtn'); if (!b) return;
    b.onclick = function () {
      // oyundan çıkarken döngüyü durdur (goHome gibi); yoksa gizli tuvale çizmeye devam eder
      closePause(); paused = true; if (sim) birakK();
      if (window.KuyuScreens && window.KuyuScreens.dolap) window.KuyuScreens.dolap(b.dataset.urun);
    };
  }
  function showSheet() {
    MZ.kis(true);
    $('katman').classList.add('alt');
    $('katman').hidden = false;
    if (window.KuyuHesapEkran) setTimeout(window.KuyuHesapEkran.an, 1500); // v0.99.141, yalnız ?giris=1: bölüm bitince kayıt hesaba
  }
  function showLevelResult() {
    kartlariGoster(700, true); setTimeout(kagitIceri, 0);
    resultShown = true;
    passKos = null;
    if (yuzDeneme) { yuzSonuc(); return; }
    setTimeout(notGoster, 600);
    istatBitir('gecis');
    var cuzdanOnce = save.cuzdan.ates;
    var ff = E.fireflyCount(sim), ffT = sim.fireflies.length, time = sim.t;
    // Kusursuz: boş atışlar (o tarafta hedef yokken basmak) sayılmaz; kurtarma kancası sayılır.
    var shots = sim.shots - sim.misses;
    var perfect = shots <= def.par && !sim.donus, flow = sim.maxCombo >= def.flow; // Kusursuz: fenere dönmeden
    var b = bestKayit()[levelNo] || {};
    // Ödül: temel (bölüm + ateşböceği + madalyalar) × çarpan (hız + ustalık)
    var base = 100 + 25 * ff + (perfect ? 50 : 0) + (flow ? 50 : 0) + (sim.tamKova ? 50 : 0); // TAM kova +50
    var mult = E.speedMult(sim), reward = Math.round(base * mult);
    var speed = E.speedMs(sim.maxSpeed);
    // bu oyunda kırılan rekorlar ve ilk kez kazanılan madalyalar
    var first = !b.done || !!b.tasindi; // taşınan (eski ilerlemeden) bölümde ilk gerçek geçiş
    if (!b.done && save.skBolum === levelNo) { if (ONLINE && ONLINE.olay && !firlatKosu()) ONLINE.olay('sk_gecti', levelNo); delete save.skBolum; } // v0.99.66: kartı gören oyuncu o bölümü geçti
    if (!b.done && ONLINE && ONLINE.olay && !firlatKosu()) ONLINE.olay('b_ilk', levelNo, time); // v0.99.65: bölüm bu cihazda ilk kez geçildi (huni; taşınan bölümler sayılmaz)
    var newFF = ff > (b.ff || 0) && ff >= ffT && ffT > 0, newPerfect = perfect && !b.perfect, newFlow = flow && !b.flow;
    if (dnmBolum()) { // v0.99.86: kapalı deneme, ilk geçişe kadar deneme sayısı ve bu cihazda ilk kez alınan madalyalar
      if (!b.done) DNM.denemeGecti(levelNo);
      if (newFF) DNM.denemeOlay('dm_ates', levelNo); if (newPerfect) DNM.denemeOlay('dm_kusur', levelNo); if (newFlow) DNM.denemeOlay('dm_akis', levelNo);
    }
    var recTime = !first && time < (b.time || Infinity), recReward = !first && reward > (b.reward || 0), recSpeed = !first && speed > (b.speed || 0) + 0.05;
    if (HY && (first || recTime || !b.time)) HY.sakla(hayaletYeri(), hayaletKayit, time); // en kısa süreli koşu hayalet olur
    var yEski = yildiz(b, ffT), yKosu = yildizKosu(ffT > 0 && ff >= ffT, perfect, flow); // v0.99.97: bu koşunun yıldızı
    var yeniKayit = bestKayit()[levelNo] = {
      ff: Math.max(b.ff || 0, ff), time: b.time ? Math.min(b.time, time) : time,
      perfect: !!(b.perfect || perfect), flow: !!(b.flow || flow), done: true,
      reward: Math.max(b.reward || 0, reward), speed: Math.max(b.speed || 0, speed), yz: Math.max(yEski, yKosu)
    };
    if (b.kralice || sim.kralice) yeniKayit.kralice = true;
    var kraliceOd = sim.kralice && !b.kralice && !PILOT ? EKO.kazan(save, EKO.KRALICE_ATES) : 0; // v0.99.19: bir kez (v0.99.92: pilotta ödül yok)
    var yYeni = yildiz(yeniKayit, ffT), yIpucu = yildizIpucu(yeniKayit, ffT);
    // sonuç kartı bu koşunun yıldızını gösterir; rekor değilse küçük satırda en iyi tek koşu (v0.99.97)
    var yEniyi = yKosu < yEski ? dl('en iyi: {y}', { y: yYeni + IKS('yildiz', '', 14) }) : ''; // v0.99.98: yalnız bu koşu en iyiden düşükse
    noteStats(speed, reward);
    if (levelNo < BOLUM_SAYI && levelNo + 1 > save.maxLevel) save.maxLevel = levelNo + 1;
    if (levelNo === SARNIC_KAPI && first && SARNIC_YAYIN) { save.yol = 'sarnic'; save.sarnicDuyuru = true; } // v0.99.51 (Fable S1): 83 ilk kez geçilince etkin yol Sarnıç; açılış kartı gerekmez (sonuç kartı duyurur)
    persist();
    // yalnızca ilk kez alınan ateşböcekleri (v0.92: kısa bölüme taşınan uzun bölümde toplananlar odenen'de, ikinci kez ödenmez)
    var onceOd = Math.max(b.ff || 0, b.odenen || 0), odenen = PILOT ? 0 : EKO.bolumOde(save, onceOd, Math.max(onceOd, ff)); // v0.99.92: pilot koşusu ateşböceği, altın, görev ve PP vermez
    var altinOd = PILOT ? 0 : altinOdeKos(); if (altinOd) persist(); // v0.99.33: altın (v0.99.35: ranked açıkken)
    if (b.odenen) yeniKayit.odenen = b.odenen;
    if (!PILOT) passOlay('bolum', { yeni: first, madalya: (newFF ? 1 : 0) + (newPerfect ? 1 : 0) + (newFlow ? 1 : 0) }); // v0.99.60: yeni bölüm 6, yeni madalya 3 PP
    var kaz = PILOT ? { missions: [], ach: [] } : recordRun({ mode: 'level', won: true, ff: ff, boosts: sim.boosts, gates: sim.gates, maxCombo: firlatAkisGorev(sim.maxCombo), speed: speed, perfect: perfect });
    kaz.kralice = kraliceOd;
    // v0.99.5 (İstişare 8 P1·6): bölgenin son bölümü ilk kez geçildi → kutlama ve bölgeye özel, satılmayan görünüm
    var bAr = bolgeAraligi(levelNo), bOd = null, bSonu = levelNo === bAr.b;
    if (bSonu && !PILOT) { bOd = EKO.bolgeOdul(save, EKO.bolgeOdulAnahtar(bAr.bi, bAr.ikinci)); if (bOd) persist(); } // v0.99.54: Sarnıç sonu da (sarnic1); v0.99.92: pilotta Koleksiyon'a yazılmaz
    var bYildiz = 0, bTop = 0;
    if (bSonu) for (var bm = bAr.a; bm <= bAr.b; bm++) { var bdef = levelDef(bm), bk = bestKayit()[bm] || {}; bYildiz += yildiz(bk, ffToplam(bdef)); bTop += 3; }
    var bolgeHtml = bSonu ? '<div class="bolge-sonu' + (bOd ? ' odullu' : '') + '"><b>' + dl('{b} tamam!', { b: dl(BOLGELER[bAr.bi] ? BOLGELER[bAr.bi].ad : 'Bölge') + (bAr.ikinci ? ' · ' + dl('ikinci yolculuk') : '') }) + '</b>' +
      '<span>' + dl('{n} bölüm · {a}/{b} yıldız', { n: bAr.b - bAr.a + 1, a: bYildiz, b: bTop }) + '</span>' +
      (bOd ? '<span class="bs-odul">' + dl('Ödül:') + ' <em>' + bOd.ad + '</em> · ' + dl('Koleksiyon\'da') + '</span>' : '') + '</div>' : '';
    if (bSonu && !reduceMotion) { setTimeout(function () { tone(523, 0.18, 'triangle', 0.05); setTimeout(function () { tone(659, 0.18, 'triangle', 0.05); }, 140); setTimeout(function () { tone(784, 0.18, 'triangle', 0.05); }, 280); setTimeout(function () { tone(1047, 0.32, 'sine', 0.05); }, 420); }, 300); buzz([20, 60, 20, 60, 40]); }
    var sonucAd = noYazi(levelNo) + '. ' + (sarnicMi(levelNo) ? dl(def.name) : def.name) + (def.ikinci && dlYer() === 'tr-TR' ? ' · ikinci yolculuk' : ''), sonucKs = sonucSoz(first, deaths + 1, def.ikinci);
    var odulHtml = '<div class="odul-satir">' + (SK ? '' : O4 && window.KuyuIkon ? window.KuyuIkon.e('ates', 32) : '<i class="ikon-odul" aria-hidden="true"></i>') + '<b id="odulSayi">0</b>' + (SK ? '<small>' + dl('puan') + '</small>' : '') + /* v0.99.194: bu sayı bölüm puanı, kasaya giren ateşböceği değil; ikonu ikisini karıştırıyordu */ (recReward ? '<em class="rekor-etiket">REKOR</em>' : '') + '</div>';
    $('kart').className = 'kart sonuc' + (bSonu ? ' bolge-sonu-kart' : '') + sonucSinif() + sonucHal('kazandi');
    var T2 = S2(), dugmeHtml = sonucDugme('<button type="button" class="ana buyuk genis" id="sonrakiBtn">' + (sonBolumMu() || (PILOT && !acikMi(sonrakiNo())) ? dl('Hikâye') + ' ›' : dl('Bölüm {n}', { n: sonrakiNo() }) + ' ›') + '</button>' +
      '<div class="dur-iki"><button type="button" id="tekrarBtn">Tekrar</button><button type="button" id="bolumlerDonBtn">Bölümler</button></div>');
    var hesapHtml = PILOT ? '' : // v0.99.92: pilotta ödül sayısı ve açıklaması yok (pilot koşusu ödül vermez, alttaki pilot satırı söyler)
      '<p class="odul-hesap">' + (mult > 1 ? dl('{b} × x{m} çarpan', { b: base, m: fmt(mult, 2) }) + (E.ustalikPay(sim) > 0 ? ' (' + dl('hız x{h} + ustalık {u}', { h: fmt(E.hizPay(sim), 2), u: fmt(E.ustalikPay(sim), 2) }) + (sim.halkaUsta ? ', ' + dl('{n} halka ustalığı', { n: sim.halkaUsta }) : '') + ')' : '') : dl('Bölüm ödülü · hızlanırsan, TAM bırakırsan ve özel halkaları kullanırsan çarpan artar')) + '</p>';
    var istHtml = '<div class="istatistik">' +
      stat(SURE_IK, dl('{n} sn', { n: fmt(time, 1) }), dl('süre {n} saniye', { n: fmt(time, 1) }), recTime) +
      stat(IK.hiz, dl('{n} m/sn', { n: fmt(speed, 0) }), dl('en yüksek hız {n} metre/saniye', { n: fmt(speed, 1) }), recSpeed) +
      (sim.tam ? stat(IK.tam, dl('{n} tam', { n: sim.tam }), dl('{n} kez tam zamanında bıraktın', { n: sim.tam }), false) : '') +
      (sim.tamKova && !PILOT ? stat(IK.tam, dl('TAM kova +50'), dl('kovaya akışla ve TAM bırakışla girdin, ödüle 50 eklendi'), false) : '') +
      '</div>';
    var kisaYol = PILOT ? '' : dolapKisaYol(cuzdanOnce), acilisHtml = acilisSatirF ? acilisSatirF(levelNo) : ''; // v0.99.41 açılış yolu (b): sıradaki açılışa kalan bölüm
    var basSk = '<div class="sonuc-bas">' + sonucCira() + '<div class="sonuc-baslik"><h2>' + dl('Gün ışığı!') + '</h2></div><span' + sonucUzun(sonucAd) + '>' + sonucAd + '</span></div>' +
        sonucPanel(yildizO4(yKosu) + (yKosu > yEski ? '<em class="yildiz-yeni">' + dl('YENİ') + '</em>' : ''), PILOT ? '' : odulHtml); // yalnız ?cila=1
    $('kart').innerHTML = T2 ? T2.sonuc({
      bas: basSk,
      hedef: { b: yIpucu }, ust: bolgeHtml, madalya: madalyaSonuc(ff, ffT, shots, perfect, flow, newFF, newPerfect, newFlow),
      rekor: [recTime && { ik: SURE_IK, y: dl('{n} sn', { n: fmt(time, 1) }), a: dl('süre {n} saniye', { n: fmt(time, 1) }) }, recSpeed && { ik: IK.hiz, y: dl('{n} m/sn', { n: fmt(speed, 0) }), a: dl('en yüksek hız {n} metre/saniye', { n: fmt(speed, 1) }) }],
      kaz: kazancSayi(kaz, odenen, altinBilgi(altinOd)), alt: PILOT ? pilotSatir(levelNo) : '', kisayol: kisaYol, acilis: acilisHtml,
      ayrinti: [sonucIzgara('', '', istHtml), hesapHtml, T2.notlar([sonucKs, yEniyi]), kazanimHtml(kaz, odenen, altinBilgi(altinOd), {})], dugme: dugmeHtml
    }) :
      (SK ? basSk
      : '<div class="sonuc-bas">' + sonucCira() + '<div class="sonuc-baslik"><h2>' + dl('Gün ışığı!') + '</h2>' + (O4 ? yildizO4(yKosu) : yildizHtml(yKosu, 'sonuc-yildiz')) +
      (yKosu > yEski ? '<em class="yildiz-yeni">' + dl('YENİ') + '</em>' : '') + '</div><span>' + noYazi(levelNo) + '. ' + (sarnicMi(levelNo) ? dl(def.name) : def.name) + (def.ikinci ? ' · ' + dl('ikinci yolculuk') : '') + (first ? ' · ' + dl('ilk kez geçildi') : deaths ? ' · ' + dl('{n}. deneme', { n: deaths + 1 }) : '') + '</span></div>') +
      (SK || PILOT ? '' : odulHtml) + hesapHtml +
      bolgeHtml +
      sonucIzgara((O4 ? madalyaSonuc(ff, ffT, shots, perfect, flow, newFF, newPerfect, newFlow) : '<div class="madalyalar">' +
      medal(ffT > 0 && ff >= ffT, ICON.ff, 'Ateşböceği', ff + '/' + ffT, newFF, 0) +
      medal(perfect, ICON.perfect, dl('Kusursuz'), sim.donus ? dl('{n} kez fenere döndün', { n: sim.donus }) : dl('{a}/{b} atış', { a: shots, b: def.par }), newPerfect, 1) +
      medal(flow, ICON.flow, dl('Akış'), dl('x{n} · hedef x{h}', { n: sim.maxCombo, h: def.flow }), newFlow, 2) +
      '</div>'),
      yEniyi || yIpucu ? '<p class="yildiz-ipucu">' + [yEniyi, yIpucu].filter(Boolean).join(' · ') + '</p>' : '',
      istHtml) + kazanimHtml(kaz, odenen, altinBilgi(altinOd)) + (PILOT ? '' : passSatir()) +
      (PILOT ? pilotSatir(levelNo) : '') + // v0.99.92: pilotun sıradaki yenilik satırı ve "ödül sayılmaz" notu
      kisaYol + acilisHtml + dugmeHtml;
    showSheet();
    sonucCiraBasla();
    passOynat();
    if ($('odulSayi')) countUp($('odulSayi'), reward);
    // madalyalar tek tek yanar (CSS) ve her biri bir nota çalar
    [ffT > 0 && ff >= ffT, perfect, flow].forEach(function (ok, i) { if (ok) setTimeout(function () { tone([784, 988, 1175][i], 0.22, 'triangle', 0.05); tone([1568, 1976, 2349][i], 0.12, 'sine', 0.015); }, 380 + i * 280); });
    $('tekrarBtn').onclick = function () { soruAraya(reset); }; // v0.99.86: kapalı denemede soru kartı önce (yoksa hemen)
    $('sonrakiBtn').onclick = function () { soruAraya(sonrakiBolum); };
    dolapKisaBagla();
    $('bolumlerDonBtn').onclick = function () { soruAraya(goLevels); };
    $('sonrakiBtn').focus({ preventScroll: true });
  }
  // Yüzen halka denemesinin sonuç kartı (v0.99.45): madalyalar gösterilir ama kayda yazılmaz; ödül yok
  function yuzSonuc() {
    var ff = E.fireflyCount(sim), ffT = sim.fireflies.length, shots = sim.shots - sim.misses;
    var perfect = shots <= def.par && !sim.donus, flow = sim.maxCombo >= def.flow;
    var imz = denemeTur === 'imza', mak = denemeTur === 'makara' || imz, NO = window.KuyuSarnic.imzaNo(), sayi = imz ? NO.length : mak ? window.KuyuSarnic.makaraSayi : window.KuyuSarnic.denemeSayi, harf = mak ? 'M' : 'D';
    var son = yuzDeneme >= sayi, binme = mak ? sim.makaraSure || 0 : sim.yuzenSure || 0, dogru = sim.makaraItis || 0, binis = sim.makaraSay || 0;
    $('kart').className = 'kart sonuc' + sonucSinif() + sonucHal('kazandi');
    var T2 = S2(), bas = '<div class="sonuc-bas">' + sonucCira() + '<div class="sonuc-baslik"><h2>' + dl('Gün ışığı!') + '</h2></div><span' + (SK ? ' class="uzun"' : '') + '>' + noYazi(levelNo) + '. ' + dl(def.name) + ' · ' + dl(imz ? 'Sarnıç denemesi' : mak ? 'makara denemesi' : 'yüzen halka denemesi') + (deaths ? ' · ' + dl('{n}. deneme', { n: deaths + 1 }) : '') + '</span></div>';
    var istHtml = '<div class="istatistik">' +
      stat(SURE_IK, dl('{n} sn', { n: fmt(sim.t, 1) }), dl('süre {n} saniye', { n: fmt(sim.t, 1) }), false) +
      (mak ? stat(IK.tam, dl('doğru an {a}/{b}', { a: dogru, b: binis }), dl('makaradan {b} binişin {a} tanesinde doğru anda bıraktın', { a: dogru, b: binis }), false) +
        stat(IK.hiz, dl('{n} m/sn', { n: fmt(E.speedMs(sim.maxSpeed), 0) }), dl('en yüksek hızın {n} m/sn', { n: fmt(E.speedMs(sim.maxSpeed), 0) }), false)
        : stat(IK.metre, dl('şamandırada {n} sn', { n: fmt(binme, 1) }), dl('şamandırayla {n} saniye taşındın', { n: fmt(binme, 1) }), false)) +
      '</div>';
    var notHtml = '<p class="odul-hesap">' + dl('Deneme: kayıt, ödül ve görev sayılmaz.') + '</p>';
    var dugmeHtml = sonucDugme('<button type="button" class="ana buyuk genis" id="sonrakiBtn">' + (imz ? dl('{n}. bölüm', { n: NO[son ? 0 : yuzDeneme] }) : son ? dl('Baştan · {h}1', { h: harf }) : dl('Deneme {h}{n}', { h: harf, n: yuzDeneme + 1 })) + ' ›</button>' +
      '<div class="dur-iki"><button type="button" id="tekrarBtn">Tekrar</button><button type="button" id="menuDonBtn">Ana menü</button></div>');
    $('kart').innerHTML = T2 ? T2.sonuc({ bas: bas, madalya: madalyaSonuc(ff, ffT, shots, perfect, flow, false, false, false), alt: notHtml, ayrinti: [sonucIzgara('', '', istHtml)], dugme: dugmeHtml }) :
      bas +
      sonucIzgara((O4 ? madalyaSonuc(ff, ffT, shots, perfect, flow, false, false, false) : '<div class="madalyalar">' +
      medal(ffT > 0 && ff >= ffT, ICON.ff, 'Ateşböceği', ff + '/' + ffT, false, 0) +
      medal(perfect, ICON.perfect, dl('Kusursuz'), sim.donus ? dl('{n} kez fenere döndün', { n: sim.donus }) : dl('{a}/{b} atış', { a: shots, b: def.par }), false, 1) +
      medal(flow, ICON.flow, dl('Akış'), dl('x{n} · hedef x{h}', { n: sim.maxCombo, h: def.flow }), false, 2) +
      '</div>'), '',
      istHtml) +
      notHtml +
      dugmeHtml;
    showSheet();
    sonucCiraBasla();
    [ffT > 0 && ff >= ffT, perfect, flow].forEach(function (ok, i) { if (ok) setTimeout(function () { tone([784, 988, 1175][i], 0.22, 'triangle', 0.05); }, 380 + i * 280); });
    $('tekrarBtn').onclick = function () { reset(); };
    $('sonrakiBtn').onclick = function () { startYuzDeneme(son ? 1 : yuzDeneme + 1, denemeTur); };
    $('menuDonBtn').onclick = function () { goHome(); };
    $('sonrakiBtn').focus({ preventScroll: true });
  }
  // ---------- Devam hakkı (Sonsuz, İstişare 2) ----------
  // Su yakalayınca 5 sn teklif: ilk devamda video (oyuncu seçerse), ya da ateşböceği (25 / 50 / 100), ya da geç.
  // Bir koşuda en çok 3. Günlük Kuyu'da yok (herkes için eşit). Devam edince en yüksek güvenli halkadan sürer.
  var devamDurum = null;
  function devamUygun() { return mode === 'endless' && !dailyKey && !weekKey && !meydan && sim.def.suTakip && sim.sonGuvenli && EKO.devamBedel(sim.devam || 0) != null; }
  function devamKapat() { if (devamDurum) { clearInterval(devamDurum.iv); devamDurum = null; } }
  function devamTeklif() {
    var n = sim.devam || 0, bedel = EKO.devamBedel(n), bakiye = (save.cuzdan && save.cuzdan.ates) || 0, yeter = bakiye >= bedel;
    devamDurum = { kalan: 5, iv: null };
    $('kart').className = 'kart devam-kart';
    $('kart').innerHTML =
      '<h2>' + dl('Devam?') + '</h2><p class="devam-alt">' + E.meters(sim) + ' m · ' + dl('{n}. devam (bir koşuda en çok {e})', { n: n + 1, e: EKO.DEVAM_BEDEL.length }) + '</p>' +
      '<div class="devam-sayac" aria-hidden="true"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19"></circle><circle class="dolu" cx="22" cy="22" r="19"></circle></svg><b id="devamSn">5</b></div>' +
      (n === 0 ? '<button type="button" class="ana buyuk genis" id="devamVideo">' + IKS('video') + 'Video izle, devam et</button>' : '') +
      '<button type="button" class="' + (n === 0 ? 'genis' : 'ana buyuk genis') + '" id="devamAtes"' + (yeter ? '' : ' disabled') + '><i class="ikon-ates" aria-hidden="true"></i> ' + dl('{n} ateşböceği ile devam', { n: bedel }) + (yeter ? '' : ' · ' + dl('{n} eksik', { n: bedel - bakiye })) + '</button>' +
      '<button type="button" class="metin-btn" id="devamGec">Geç</button>';
    $('katman').classList.remove('alt');
    $('katman').hidden = false;
    devamDurum.iv = setInterval(function () {
      if (!devamDurum) return;
      devamDurum.kalan--; var el = $('devamSn'); if (el) el.textContent = Math.max(0, devamDurum.kalan);
      if (devamDurum.kalan <= 0) devamBitir(false);
    }, 1000);
    var v = $('devamVideo');
    if (v) v.onclick = function () {
      clearInterval(devamDurum.iv); // video sırasında sayaç durur
      var kosu = sim;
      if (window.KuyuScreens && window.KuyuScreens.video) window.KuyuScreens.video(function () { if (sim === kosu) devamBitir(true); }, 1, function () { if (sim === kosu) devamBitir(false); }); // v0.96: video yarıda kalırsa devam yok
      else devamBitir(true);
    };
    $('devamAtes').onclick = function () { if (EKO.devamOde(save, sim.devam || 0)) { persist(); devamBitir(true); } };
    $('devamGec').onclick = function () { devamBitir(false); };
  }
  function devamBitir(kabul) {
    if (!devamDurum) return;
    devamKapat();
    if (kabul && E.dirilt(sim)) { $('katman').hidden = true; deadT = null; acc = 0; MZ.kis(false); return; }
    showEndlessResult();
  }

  // Sonuç kartındaki ana düğme: hak varsa yeniden dene, yoksa hak penceresi (reset açar)
  function yenidenYazi() {
    if (meydan || !(dailyKey || weekKey)) return 'Bir daha dene';
    var h = EKO.hakDurum(save, dailyKey ? 'gunluk' : 'haftalik', dailyKey || todayKey(), weekKey);
    return h.kalan > 0 ? dl('Bir daha dene · {n} hak', { n: h.kalan }) : h.son ? dl('Bugünlük bu kadar') : IKS('video') + dl('Deneme yenile');
  }
  function showEndlessResult() {
    kartlariGoster(700, true); setTimeout(kagitIceri, 0);
    resultShown = true;
    passKos = null;
    istatBitir('kosu');
    var cuzdanOnce = save.cuzdan.ates;
    var raw = E.score(sim), mult = E.speedMult(sim), sc = E.finalScore(sim), m = E.meters(sim);
    var speed = E.speedMs(sim.maxSpeed);
    // v0.96: bitişli Günlük: puan süreden (bitiren her zaman bitiremeyenden önde), bitiremeyen metresi kadar
    var bitisM = sim.def.bitisM || 0, bitti = !!bitisM && sim.status === 'won', sure = bitti ? sim.bitisT : null;
    if (bitisM) sc = bitti ? EKO.gunBitisPuan(sure) : Math.min(m, bitisM - 1);
    var isRecord, recM, recC = false, title, sub, recLine, skYildiz = '';
    var T2 = S2(), hdf = {}, ustEk = '', ayrEk = [], yzOdul = 0; // S2: sıradaki tek hedef { b: cümle, k: altındaki küçük yazı }, kartta kalan ek satır, Ayrıntı'ya giden satırlar, yıldız ödülü
    if (dailyKey) {
      // Günlük: günün en iyisi, deneme sayısı, seri
      var d = save.daily && save.daily.date === dailyKey ? save.daily : { date: dailyKey, best: 0, meters: 0, tries: 0 };
      isRecord = sc > d.best; recM = m > d.meters;
      d.tries = (d.tries || 0) + 1; d.best = Math.max(d.best, sc); d.meters = Math.max(d.meters, m);
      save.daily = d;
      var st = save.streak || { last: null, count: 0, max: 0 }, seriOdul = 0, donmaKul = false;
      if (st.donma == null) st.donma = 1;
      if (st.last !== dailyKey) {
        var dun = prevKey(dailyKey);
        if (st.last === dun) st.count = (st.count || 0) + 1;
        else if (st.last === prevKey(dun) && st.donma > 0) { st.donma--; st.count = (st.count || 0) + 1; donmaKul = true; } // bir günlük donma
        else st.count = 1;
        st.last = dailyKey; st.max = Math.max(st.max || 0, st.count);
        if (EKO.SERI_ODUL[st.count]) { seriOdul = EKO.SERI_ODUL[st.count]; EKO.kazan(save, seriOdul); }
        if (st.count % 7 === 0) st.donma = 1;
      }
      save.streak = st;
      var yz = EKO.gunYildizKaydet(save, dailyKey, m, sure), hedef = EKO.gunHedef(dailyKey);
      if (!sarkitDeneme) passOlay('gunluk', { bitti: bitti, yeniYildiz: yz.yeni }); // v0.99.60: koşu 10/5/2, bitiş 12, yeni yıldız 4 PP
      EKO.gecmisYaz(save, 'gunluk', dailyKey, { puan: d.best, metre: d.meters, yildiz: yz.yildiz });
      var hedefYazi = hedef.bitis ? dl('Tepe {m} m · 2 yıldız {a} sn · 3 yıldız {b} sn', { m: hedef.metre, a: hedef.sure[0], b: hedef.sure[1] }) : dl('Günün hedefi {l} m', { l: hedef.esik.join(' · ') });
      if (SK) skYildiz = yildizO4(yz.yildiz);
      var yildizHtml = (SK ? '<p class="gun-hedef">' + hedefYazi + (yz.odul ? ' · ' + dl('+{n} ateşböceği', { n: yz.odul }) : '') + '</p>' : '<div class="gun-yildiz" aria-label="' + hedefYazi + ', ' + dl('{n} yıldız', { n: yz.yildiz }) + '"><span class="' + (O4 ? 'o4y' : 'yildizlar') + '">' +
        [0, 1, 2].map(function (i) { return '<i class="' + (i < yz.yildiz ? 'var' : '') + '">' + (O4 ? yildizIk(i < yz.yildiz, 32) : IKS('yildiz')) + '</i>'; }).join('') + '</span><small>' + hedefYazi +
        (yz.odul ? ' · ' + dl('+{n} ateşböceği', { n: yz.odul }) : '') + '</small></div>') +
        (seriOdul ? '<p class="seri-odul">' + dl('{n} günlük seri! +{o} ateşböceği', { n: st.count, o: seriOdul }) + '</p>' : '') +
        (donmaKul ? '<p class="seri-odul">' + dl('Dün kaçırdın ama donma hakkın seriyi korudu.') + '</p>' : '');
      if (T2) {
        var yy = Math.min(3, yz.yildiz); yzOdul = yz.odul;
        hdf = !hedef.bitis ? { b: yy < 3 ? dl('{k}. yıldız: {n} m', { k: yy + 1, n: hedef.esik[yy] }) : '' }
          : bitti ? { b: yy < 3 ? dl(yy === 2 ? '3 yıldız için {n} sn' : '2 yıldız için {n} sn', { n: hedef.sure[yy === 2 ? 1 : 0] }) : '', k: dl('Bu koşu {t}', { t: sureYazi(sure) }) }
          : { b: dl('Tepeye {n} m kaldı', { n: bitisM - m }) };
        ustEk = (seriOdul ? '<p class="seri-odul">' + dl('{n} günlük seri! +{o} ateşböceği', { n: st.count, o: seriOdul }) + '</p>' : '') + (donmaKul ? '<p class="seri-odul">' + dl('Dün kaçırdın ama donma hakkın seriyi korudu.') + '</p>' : '');
      }
      var left = msToNextDay(), hh = Math.floor(left / 3600000), mm = Math.floor(left % 3600000 / 60000);
      title = dl(bitisM && !bitti ? 'Su yetişti' : isRecord && d.tries > 1 ? 'Günün rekoru!' : bitti ? 'Tepedesin!' : isRecord ? 'Bugünün ilk puanı' : 'Su yetişti');
      sub = dl('Günlük Kuyu') + ' · ' + new Date(dailyKey + 'T12:00:00Z').toLocaleDateString(dlYer(), { day: 'numeric', month: 'long' }) + ' · ' + dl('{n}. deneme', { n: d.tries });
      var gh = EKO.hakDurum(save, 'gunluk', dailyKey);
      recLine = dl('Bugünün en iyisi {b} puan · seri {s} gün · {k} deneme kaldı · yeni kuyu {t} sonra', { b: d.best, s: st.count, k: gh.kalan, t: dl('{s} sa {d} dk', { s: hh, d: mm }) });
      if (T2) ayrEk = [hedefYazi].concat(recLine.split(' · '));
    } else if (meydan) {
      // Meydan okuma: iki puan karşılaştırılır; Sonsuz rekoruna yazılmaz (tohum ve kural bağlantıdan geldi)
      isRecord = false; recM = false;
      title = dl(sc > meydan.puan ? 'Kazandın!' : sc === meydan.puan ? 'Berabere!' : 'Bu sefer olmadı');
      sub = SK ? dl('Meydan okuma') + ' · ' + meydan.ad : dl('Meydan okuma · {ad} ile aynı kuyu', { ad: meydan.ad });
      recLine = dl('Sen {a} puan · {ad} {b} puan', { a: sc, ad: meydan.ad, b: meydan.puan }) + (sc > meydan.puan ? ' · ' + dl('{n} puan öndesin', { n: sc - meydan.puan }) : sc < meydan.puan ? ' · ' + dl('{n} puan eksik', { n: meydan.puan - sc }) : '');
      if (T2) { var ikiPuan = dl('Sen {a} puan · {ad} {b} puan', { a: sc, ad: meydan.ad, b: meydan.puan }), fark = sc > meydan.puan ? dl('{n} puan öndesin', { n: sc - meydan.puan }) : sc < meydan.puan ? dl('{n} puan eksik', { n: meydan.puan - sc }) : ''; hdf = fark ? { b: fark.charAt(0).toLocaleUpperCase(dlYer()) + fark.slice(1), k: ikiPuan } : { b: ikiPuan }; }
    } else if (weekKey) {
      // Haftalık: haftanın en iyisi ve lig (js/ekonomi.js); ödül hafta bitince ödenir
      var hk = EKO.haftalikKaydet(save, weekKey, sc, m), hd = EKO.haftalikDurum(save, weekKey);
      // haftanın hedefi (v0.66): puanla 1–3 yıldız, her yıldız haftada bir kez ödül
      var hy = EKO.haftaYildizKaydet(save, weekKey, sc), hh = EKO.haftaHedef(weekKey);
      passOlay('haftalik', { yeniYildiz: hy.yeni }); // v0.99.60: günün ilk koşusu 10, sonrakiler 2, hafta yıldızı 8 PP
      if (SK) skYildiz = yildizO4(hy.yildiz);
      var haftaYildizHtml = SK ? '<p class="gun-hedef">' + dl('Haftanın hedefi {l} puan', { l: hh.esik.join(' · ') }) + (hy.odul ? ' · ' + dl('+{n} ateşböceği', { n: hy.odul }) : '') + '</p>' : '<div class="gun-yildiz" aria-label="' + dl('Haftanın hedefi {p} puan, {y} yıldız', { p: hh.puan, y: hy.yildiz }) + '"><span class="' + (O4 ? 'o4y' : 'yildizlar') + '">' +
        [0, 1, 2].map(function (i) { return '<i class="' + (i < hy.yildiz ? 'var' : '') + '">' + (O4 ? yildizIk(i < hy.yildiz, 32) : IKS('yildiz')) + '</i>'; }).join('') + '</span><small>' + dl('Haftanın hedefi {l} puan', { l: hh.esik.join(' · ') }) +
        (hy.odul ? ' · ' + dl('+{n} ateşböceği', { n: hy.odul }) : '') + '</small></div>';
      isRecord = hk.rekor; recM = false;
      title = hk.ligAtladi ? dl('{lig} ligi!', { lig: dl(hd.ligAd) }) : dl(isRecord && hd.tries > 1 ? 'Haftanın rekoru!' : isRecord ? 'Haftanın ilk puanı' : 'Su yetişti');
      sub = dl('Haftalık Kuyu') + ' · ' + dl('{n}. deneme', { n: hd.tries });
      var kalanDeneme = dl('bugün {n} deneme kaldı', { n: EKO.hakDurum(save, 'haftalik', todayKey(), weekKey).kalan }); if (!SK) sub += ' · ' + kalanDeneme; // yeni kartta etiket tek satır: kalan deneme alttaki satırda
      if (hk.yeniGorunum && hk.yeniGorunum.length) setTimeout(function () { bildir(dl('Dolap\'ta yeni: {l} (lig ödülü)', { l: hk.yeniGorunum.map(function (it) { return it.ad; }).join(', ') }), 3600); }, 900);
      recLine = dl('Haftanın en iyisi {n} puan', { n: hd.best }) + ' · ' + (hd.ligAd ? dl('{lig} ligi (hafta sonunda +{n} ateşböceği)', { lig: dl(hd.ligAd), n: hd.odul }) : dl('henüz lig yok')) +
        (hd.sonraki ? ' · ' + dl('{lig} için {n} puan daha', { lig: dl(hd.sonraki.ad), n: hd.sonraki.puan - hd.best }) : '') + (SK ? ' · ' + kalanDeneme : '') + ' · ' + dl('yeni kuyu {t} sonra', { t: kalanYazi(msHaftaSonu()) });
      if (T2) { // yakın olan önce: sıradaki yıldız ya da sıradaki lig
        var sirada = [hy.yildiz < 3 && [hh.esik[hy.yildiz], dl('{k}. yıldız: {n} puan', { k: hy.yildiz + 1, n: hh.esik[hy.yildiz] })], hd.sonraki && [hd.sonraki.puan, dl('{lig} ligi: {n} puan', { lig: dl(hd.sonraki.ad), n: hd.sonraki.puan })]].filter(Boolean).sort(function (a, b) { return a[0] - b[0]; });
        hdf = { b: sirada[0] ? sirada[0][1] : '' }; yzOdul = hy.odul;
        ayrEk = [dl('Haftanın hedefi {l} puan', { l: hh.esik.join(' · ') })].concat(recLine.split(' · '));
      }
    } else if (sarkitDeneme) {
      // v0.99.21: sarkıt denemesi: rekor, ödül, görev yok
      isRecord = false; recM = false;
      title = dl('Sarkıt denemesi');
      sub = dl('{m} m · {c} sarkıt çarpması · {k} kıl payı', { m: m, c: sim.sarkitCarpti || 0, k: sim.sarkitKil || 0 });
      recLine = dl('Deneme: puan, ödül ve görev sayılmaz.'); if (T2) ustEk = '<p class="rekor-satir">' + recLine + '</p>';
    } else {
      var rec = save.endless || {};
      isRecord = sc > (rec.score || 0); recM = m > (rec.meters || 0); recC = sim.maxCombo > (rec.combo || 0);
      save.endless = { score: Math.max(rec.score || 0, sc), meters: Math.max(rec.meters || 0, m), combo: Math.max(rec.combo || 0, sim.maxCombo) };
      title = dl(isRecord ? 'Yeni rekor!' : 'Su yetişti');
      sub = dl('Sonsuz Kuyu') + ' · ' + dl('{n} sn', { n: fmt(sim.t, 0) });
      recLine = dl('Rekor {p} puan · en yüksek {m} m', { p: save.endless.score, m: save.endless.meters });
      if (T2) { hdf = { b: isRecord ? '' : dl('Rekora {n} puan kaldı', { n: Math.max(1, save.endless.score - sc) }) }; ayrEk = [recLine]; }
    }
    if (!sarkitDeneme) noteStats(speed, 0);
    if (HY && isRecord) HY.sakla(hayaletYeri(), hayaletKayit, sc); // rekor koşu (Günlük'te günün en iyisi) hayalet olur
    var odenen = sarkitDeneme ? 0 : EKO.kazan(save, E.fireflyCount(sim));
    var altinOd = altinOdeKos(); if (altinOd) persist(); // v0.99.33: altın (yalnız Günlük; Haftalık vermez)
    var kaz = sarkitDeneme ? { missions: [], ach: [] } : recordRun({ mode: dailyKey ? 'daily' : weekKey ? 'weekly' : 'endless', ff: E.fireflyCount(sim), boosts: sim.boosts, gates: sim.gates, maxCombo: sim.maxCombo, meters: m, speed: speed,
      yildiz: dailyKey && yz ? yz.yildiz : 0 }); // v0.99.12: Günlük görevi yıldızla ölçülür
    // Online skor tablosu (v0.55): yalnız arka uç ayarlıysa ve ortak tohumlu modlarda (Haftalık, Günlük)
    var tahta = ONLINE && ONLINE.acik() && !meydan ? (weekKey ? 'h-' + weekKey : dailyKey ? 'g-' + dailyKey : null) : null;
    var odulHtml = '<div class="odul-satir"><b id="odulSayi">0</b><small>' + dl('puan') + '</small>' + (isRecord ? '<em class="rekor-etiket">' + dl('REKOR') + '</em>' : '') + '</div>';
    $('kart').className = 'kart sonuc' + sonucSinif() + sonucHal(meydan ? (sc > meydan.puan ? 'kazandi' : sc < meydan.puan ? 'kayip' : '') : sarkitDeneme ? '' : bitti || (isRecord && !bitisM) || (weekKey && hk.ligAtladi) ? 'kazandi' : 'kayip');
    var bas = '<div class="sonuc-bas">' + sonucCira() + '<h2' + sonucUzun(title, 14) + '>' + title + '</h2><span' + sonucUzun(sub) + '>' + sub + '</span></div>';
    var hesapHtml = '<p class="odul-hesap">' + (bitti ? dl('Tepeye {t} · puan 10000 − süre × 10', { t: sureYazi(sure) }) : bitisM ? dl('Tepeye {n} m kaldı · bitiremeyen metresi kadar puan alır', { n: bitisM - m })
        : dl('{m} m + {b} akış + {f} ateşböceği', { m: m, b: sim.bonus, f: sim.fireflyPts }) + (mult > 1 ? ' = ' + dl('{r} × x{k} hız', { r: raw, k: fmt(mult, 2) }) : '')) + '</p>';
    var istHtml = '<div class="istatistik">' +
      (bitti ? stat(SURE_IK, sureYazi(sure), dl('süre {t}', { t: sureYazi(sure) }), isRecord) : '') +
      stat(IK.metre, m + ' m', dl('{n} metre', { n: m }), recM && !isRecord) +
      stat(IK.akis, 'x' + sim.maxCombo, dl('en uzun akış x{n}', { n: sim.maxCombo }), recC) +
      stat(IK.hiz, dl('{n} m/sn', { n: fmt(speed, 0) }), dl('en yüksek hız'), false) +
      (sim.tam ? stat(IK.tam, dl('{n} tam', { n: sim.tam }), dl('{n} kez tam zamanında bıraktın', { n: sim.tam }), false) : '') +
      (sim.zincir ? stat(IK.tam, dl('{n} zincir', { n: sim.zincir }), dl('{n} ateşböceği zincirini akışla tamamladın', { n: sim.zincir }), false) : '') +
      (sim.devam ? stat(IK.akis, dl('{n} devam', { n: sim.devam }), dl('{n} kez devam ettin', { n: sim.devam }), false) : '') +
      '</div>';
    var dugmeHtml = sonucDugme('<button type="button" class="ana buyuk genis" id="yenidenBtn">' + yenidenYazi() + '</button>' +
      (dailyKey ? '<div class="dur-iki"><button type="button" id="hikayeDonBtn">' + dl('Hikâye · {n}. bölüm', { n: siradakiBolum() }) + '</button><button type="button" id="menuDonBtn">Ana menü</button></div>'
        : sarkitDeneme ? '<div class="dur-iki"><button type="button" id="menuDonBtn">Ana menü</button></div>'
        : '<div class="dur-iki"><button type="button" id="meydanBtn">' + (meydan ? 'Karşılık ver' : 'Meydan oku') + '</button><button type="button" id="menuDonBtn">Ana menü</button></div>'));
    $('kart').innerHTML = T2 ? T2.sonuc({
      bas: bas + sonucPanel(skYildiz, odulHtml), hedef: hdf, kaldi: !!(dailyKey && bitisM && !bitti), ust: ustEk,
      rekor: [recM && !isRecord && { ik: IK.metre, y: m + ' m', a: dl('{n} metre', { n: m }) }, recC && { ik: IK.akis, y: 'x' + sim.maxCombo, a: dl('en uzun akış x{n}', { n: sim.maxCombo }) }],
      kaz: kazancSayi(kaz, odenen, altinBilgi(altinOd), yzOdul), tablo: !!tahta, kisayol: dolapKisaYol(cuzdanOnce),
      ayrinti: [sonucIzgara('', '', istHtml), hesapHtml, T2.notlar(ayrEk), kazanimHtml(kaz, odenen, altinBilgi(altinOd), { yildiz: yzOdul })], dugme: dugmeHtml
    }) : bas +
      (SK ? sonucPanel(skYildiz, odulHtml) : odulHtml) + hesapHtml +
      sonucIzgara('', '', istHtml) +
      (dailyKey ? yildizHtml : weekKey && !meydan ? haftaYildizHtml : '') +
      '<p class="rekor-satir">' + recLine + '</p>' + kazanimHtml(kaz, odenen, altinBilgi(altinOd)) + passSatir() +
      dolapKisaYol(cuzdanOnce) +
      (tahta ? '<div class="skor-tablo" id="skorTablo" aria-live="polite"><small>' + dl('Skor tablosu yükleniyor…') + '</small></div>' : '') + dugmeHtml;
    showSheet();
    sonucCiraBasla();
    passOynat();
    countUp($('odulSayi'), sc);
    $('menuDonBtn').onclick = function () { goHome(); };
    $('yenidenBtn').onclick = function () { reset(); };
    if ($('hikayeDonBtn')) $('hikayeDonBtn').onclick = function () { startLevel(siradakiBolum()); };
    // Meydan oku: bu koşunun kuyusu (tohum) ve puanı bağlantıya yazılır; açan aynı kuyuyu oynar
    var kosuTohum = sim.def.seed, kosuTur = sim.def.haftalik ? 'h' : 's';
    if ($('meydanBtn')) $('meydanBtn').onclick = function () { meydanPaylas({ tur: kosuTur, seed: kosuTohum, puan: sc, ad: (save.profile && save.profile.name) || 'Tırmanıcı' }); };
    if (tahta) skorTablosu(tahta, sc, m);
    dolapKisaBagla();
    $('yenidenBtn').focus({ preventScroll: true });
  }

  function bildir(msg, ms) { if (window.KuyuScreens && window.KuyuScreens.toast) window.KuyuScreens.toast(msg, ms); }
  function meydanPaylas(m) {
    var url = ONLINE.meydanBaglanti(window.KuyuPaket ? window.KuyuPaket.kok() : location.origin + location.pathname, m); // v0.99.64: pakette herkese açık adres
    var metin = dl('Hoook!\'ta {p} puan yaptım. Aynı kuyuda beni geçebilir misin?', { p: m.puan });
    if (navigator.share) { navigator.share({ title: 'Hoook!', text: metin, url: url }).catch(function () {}); return; }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(metin + ' ' + url).then(function () { bildir(dl('Bağlantı kopyalandı. Arkadaşına gönder.'), 2800); }, function () { bildir(url, 6000); });
    else bildir(url, 6000);
  }
  // Skoru gönder, sonra listeyi çek: ilk 5 ve kendi sıran. Ağ yoksa sessizce tek satır not.
  function skorTablosu(tahta, puan, metre) {
    var kayit = kosu && KY ? kosu.paket() : undefined, kosuS = sim, ad = (save.profile && save.profile.name) || 'Tırmanıcı';
    function yaz(html) { var el = $('skorTablo'); if (el && sim === kosuS) el.innerHTML = html; }
    function tabloAc() { // v0.89: tam tablo Sıralama sekmesinde; oyundan çıkarken döngü durur (Market kısayolu gibi)
      closePause(); paused = true; if (sim) birakK();
      if (window.KuyuScreens && window.KuyuScreens.tablo) window.KuyuScreens.tablo(tahta.charAt(0) === 'h' ? 'haftalik' : 'gunluk');
    }
    var hf = tahta.charAt(0) === 'h', sade = S2() ? function (html) { var el = $('skorTablo'); el = el && sim === kosuS && el.querySelector('.s2-t span'); if (el) el.innerHTML = html; } : null; // S2: düğme yerinde kalır, yalnız yazısı değişir (basılan düğme elden kaçmasın)
    if (sade && $('tamTabloBtn')) $('tamTabloBtn').onclick = tabloAc;
    if (MAKARA_DENEME) { (sade || yaz)('<b>' + dl('Makara denemesi: skor tabloya gönderilmedi.') + '</b>'); return; } // v0.99.57: varsayılandan farklı makara ayarıyla (v0.99.59: ?makara=0) koşu tabloyu karıştırmasın
    if (PILOT) { (sade || yaz)('<b>' + dl('Pilot: skor tabloya gönderilmedi.') + '</b>'); return; } // v0.99.92: pilot kaydı gerçek tabloya gitmez
    ONLINE.gonder(save, tahta, ad, puan, metre, kayit).then(function () { persist(); return ONLINE.tablo(tahta, 100); }).then(function (rows) {
      var oz = ONLINE.ozet(rows, ONLINE.kimlik(save), 5);
      if (hf && window.KuyuScreens && window.KuyuScreens.yapayVar(rows.length)) { // v0.99.179 (Görev 82): Sıralama'da yapay rakipler de sayılır; burada başka bir sıra yazılmaz, yalnız puan
        var enIyi = dl('Bu haftaki en iyin {p}', { p: Math.max(puan, (oz.liste.filter(function (r) { return r.ben; })[0] || {}).puan || 0) });
        if (sade) { sade(enIyi); return; }
        yaz('<b>' + enIyi + '</b><button type="button" class="metin-btn tablo-tam" id="tamTabloBtn">Tam tablo ›</button>'); $('tamTabloBtn').onclick = tabloAc; return;
      }
      if (sade) { sade(oz.sira ? dl(hf ? 'Bu hafta {s}. sıradasın' : 'Bugün {s}. sıradasın', { s: oz.sira }) : dl(hf ? 'Bu hafta ilk 100 dışındasın' : 'Bugün ilk 100 dışındasın')); return; }
      yaz('<b>' + dl('Skor tablosu') + ' · ' + (oz.sira ? dl('{s}. sıradasın ({n} oyuncu)', { s: oz.sira, n: oz.toplam }) : dl('ilk 100 dışındasın')) + '</b><ol>' +
        oz.liste.map(function (r) { return '<li class="' + (r.ben ? 'ben' : '') + '"><span>' + r.sira + '. ' + adBdi(r.ad) + '</span><em>' + r.puan + '</em></li>'; }).join('') + '</ol>' +
        '<button type="button" class="metin-btn tablo-tam" id="tamTabloBtn">Tam tablo ›</button>');
      var tb = $('tamTabloBtn'); if (tb) tb.onclick = tabloAc;
    }).catch(function () { if (sade) { sade(dl('Skor tablosuna ulaşılamadı') + '<small>' + dl('Puanın bu cihazda kayıtlı') + '</small>'); return; } yaz('<small>' + dl('Skor tablosuna ulaşılamadı. Puanın bu cihazda kayıtlı.') + '</small>'); });
  }

  // ---------- ekranlar ----------
  // Menü, açılış ve giriş js/screens.js içinde. Oyun ana menüye dönünce durur (su da durur).
  function goLevels() {
    istatBitir('terk');
    closePause();
    paused = true;
    if (sim) birakK();
    // v0.87: Hikâye bölümünden haritaya (Çıra'nın atlaması orada görülür); kısa deneme bölümünden listeye (deneme grubu orada)
    if (window.KuyuScreens && window.KuyuScreens.levels) window.KuyuScreens.levels(); else goHome();
  }
  function goHome() {
    // v0.99.74: Hikâye, Günlük ve Haftalık'tan ana ekrana ters geçiş (Kapışma'da yok: maç perdesi ayrı); ana ekran izin vermezse (?eski=1) kesme
    var don = !gecis && mode !== 'kapisma' && !reduceMotion && !!sim && !$('oyunEkrani').hidden && !!(window.KuyuScreens && window.KuyuScreens.donusIste && window.KuyuScreens.donusIste());
    istatBitir('terk');
    sonmeKartGizle(); sonmeHatirGizle(true); // v0.99.66
    if (typeof soru === 'object' && soru && soru.acik) soruGizle(); // v0.99.86
    if (kap && kap.ag && kap.ag.canli && window.KuyuCanli) window.KuyuCanli.birak(); // v0.99.61: canlı eşleşme odasından çıkılır (rakibe "ayrıldı")
    if (window.KuyuCanli && window.KuyuCanli.tirmanBirak) window.KuyuCanli.tirmanBirak(); // v0.99.111: tırmanma sırasından çıkılır
    if (gecis) gecisBitir(true);
    kapTemizle();
    closePause();
    paused = true;
    if (don) { $('oyunEkrani').classList.add('gecis-cik'); gecisKur({ D: 0.32 }, -1); return; } // ana ekran dönüşün sonunda açılır (screens.js → gecisSon)
    if (sim) birakK();
    if (window.KuyuScreens) window.KuyuScreens.home();
  }

  // ---------- tanıtım kartları ----------
  // Her kart bir kez (save.seen), tek cümle. v0.99.67'den beri yalnız koşu başında açılır (kosuBasiBak); bölüm içinde asılı etiket.
  var INTRO = {
    ff: { t: 'Ateşböceği halkası', m: 'Tutun ya da içinden geç: ateşböceği senin.',
      i: '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="22" fill="#e8f27c" opacity=".18"/><circle cx="32" cy="32" r="13" fill="none" stroke="#e8f27c" stroke-width="4"/><circle cx="32" cy="32" r="4" fill="#fbffd8"/></svg>' },
    hiz: { t: 'Hız halkası', m: 'Tutun, varmadan bırak: yukarı fırlarsın.',
      i: '<svg viewBox="0 0 64 64"><circle cx="32" cy="40" r="13" fill="none" stroke="#6fd3ff" stroke-width="4"/><path d="M24 20l8-8 8 8M24 29l8-8 8 8" fill="none" stroke="#6fd3ff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>' },
    ahsap: { t: 'Ahşap', m: 'Kanca ahşaba saplanır: panelin olduğu yana bas.',
      i: '<svg viewBox="0 0 64 64"><rect x="8" y="10" width="14" height="44" fill="#26312f"/><rect x="22" y="14" width="9" height="36" rx="2" fill="#a2693a" stroke="#6e4223" stroke-width="2"/><path d="M22 24h9M22 34h9M22 44h9" stroke="#6e4223" stroke-width="1.6"/><path d="M56 50L31 30" stroke="#eadfc4" stroke-width="2.5"/><circle cx="56" cy="50" r="6" fill="#f26a3a"/></svg>' },
    kutu: { t: 'Kutu ve düğme', m: 'Kutuyu kendine çek, düğmeye düşür: kapak açılır.',
      i: '<svg viewBox="0 0 64 64"><rect x="20" y="14" width="24" height="24" rx="2" fill="#a2693a" stroke="#6e4223" stroke-width="2.5"/><path d="M22 16l20 20M42 16L22 36" stroke="#6e4223" stroke-width="2.5"/><rect x="14" y="48" width="36" height="5" rx="2" fill="#d08a45"/><rect x="10" y="53" width="44" height="5" fill="#7a4b22"/></svg>' },
    su: { t: 'Su', m: 'Su altında bekler: düşersen yakalar.',
      i: '<svg viewBox="0 0 64 64"><circle cx="32" cy="18" r="7" fill="#f26a3a"/><path d="M4 40c6-5 10-5 14 0s10 5 14 0 10-5 14 0 10 5 14 0V60H4z" fill="#1c6a72"/><path d="M4 40c6-5 10-5 14 0s10 5 14 0 10-5 14 0 10 5 14 0" fill="none" stroke="#5fc3c9" stroke-width="3"/><path d="M32 34v-6" stroke="#5fc3c9" stroke-width="3" stroke-linecap="round"/><path d="M28 31l4-4 4 4" fill="none" stroke="#5fc3c9" stroke-width="3" stroke-linecap="round"/></svg>' },
    bolgeSu: { t: 'Su artık seni izliyor', m: 'Su en yüksek halkanın altında bekler: düşersen yakalar.',
      i: '<svg viewBox="0 0 64 64"><circle cx="32" cy="14" r="7" fill="none" stroke="#d08a45" stroke-width="3.5"/><path d="M32 21v9" stroke="#eadfc4" stroke-width="2.5"/><circle cx="32" cy="34" r="6" fill="#f26a3a"/><path d="M32 42v6M28 45l4 4 4-4" stroke="#5fc3c9" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 54c6-5 10-5 14 0s10 5 14 0 10-5 14 0 10 5 14 0V64H4z" fill="#1c6a72"/><path d="M4 54c6-5 10-5 14 0s10 5 14 0 10-5 14 0 10 5 14 0" fill="none" stroke="#5fc3c9" stroke-width="3"/></svg>' },
    akis: { t: 'Akış!', m: 'Varmadan bırak, havada sıradakine tutun: akış uzar.',
      i: '<svg viewBox="0 0 64 64"><path d="M6 40C14 22 22 22 30 40S46 58 58 30" fill="none" stroke="#e8f27c" stroke-width="5" stroke-linecap="round"/><text x="40" y="22" fill="#e8f27c" font-family="Baloo 2, sans-serif" font-weight="800" font-size="16">x2</text></svg>' },
    guc_kalkan: { t: 'Kalkan', m: 'Bir düşüşünü affeder: son güvenli halkaya sıçrarsın.',
      i: '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="22" fill="rgba(127,214,255,.15)" stroke="#7fd6ff" stroke-width="3"/><path d="M32 16l12 4-1 13c-2 7-6 11-11 13-5-2-9-6-11-13l-1-13z" fill="rgba(127,214,255,.4)" stroke="#bfeaff" stroke-width="2.5" stroke-linejoin="round"/></svg>' },
    guc_fener: { t: 'Fener', m: '8 saniye boyunca çevrendeki ateşböcekleri sana gelir.',
      i: '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="24" fill="none" stroke="#ffd36a" stroke-width="2" stroke-dasharray="4 6"/><rect x="25" y="22" width="14" height="20" fill="#2b2118"/><rect x="28" y="26" width="8" height="12" fill="#ffd36a"/><rect x="23" y="19" width="18" height="4" fill="#2b2118"/><rect x="23" y="41" width="18" height="4" fill="#2b2118"/></svg>' },
    guc_kanat: { t: 'Kanat', m: '3 saniye kendiliğinden yükselirsin, sonra sıradakine bas.',
      i: '<svg viewBox="0 0 64 64"><circle cx="32" cy="36" r="9" fill="#f26a3a"/><path d="M24 34c-10-2-14-10-14-18 5 5 10 7 15 8z" fill="#dcf5ff"/><path d="M40 34c10-2 14-10 14-18-5 5-10 7-15 8z" fill="#dcf5ff"/><path d="M32 20v-10M26 14l6-6 6 6" stroke="#c8f0ff" stroke-width="3" fill="none" stroke-linecap="round"/></svg>' },
    zincir: { t: 'Ateşböceği zinciri', m: '1, 2, 3\'ü akış kopmadan al: +{n} ateşböceği.',
      i: '<svg viewBox="0 0 64 64"><path d="M12 48L32 32L52 16" stroke="#ffd36a" stroke-width="2" stroke-dasharray="2 5" fill="none"/><circle cx="12" cy="48" r="6" fill="none" stroke="#ffd36a" stroke-width="2.5"/><circle cx="32" cy="32" r="6" fill="none" stroke="#ffd36a" stroke-width="2.5"/><circle cx="52" cy="16" r="6" fill="none" stroke="#ffd36a" stroke-width="2.5"/><circle cx="12" cy="48" r="2.5" fill="#fff3c4"/><circle cx="32" cy="32" r="2.5" fill="#fff3c4"/><circle cx="52" cy="16" r="2.5" fill="#fff3c4"/></svg>' },
    firlat: { t: 'Fırlatma yolu', m: 'Turuncu oklu halkadan akışla fırla, ateşböceğine uzan.',
      i: '<svg viewBox="0 0 64 64"><circle cx="22" cy="50" r="8" fill="none" stroke="#ff9a3c" stroke-width="4"/><path d="M15 36l7-6 7 6M15 28l7-6 7 6" fill="none" stroke="#ffaa50" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M24 40C28 22 36 14 46 12" fill="none" stroke="#ffaa50" stroke-width="2" stroke-dasharray="3 4"/><circle cx="48" cy="12" r="7" fill="none" stroke="#d08a45" stroke-width="3.5"/></svg>' },
    sarkac: { t: 'Sarkaç halka', m: 'Sallanır: hangi yandaysa o yana bas.',
      i: '<svg viewBox="0 0 64 64"><circle cx="32" cy="8" r="4" fill="#3a4743"/><path d="M32 10L44 40" stroke="#c9d1cf" stroke-width="2.5" stroke-dasharray="3 3"/><circle cx="46" cy="46" r="9" fill="none" stroke="#d08a45" stroke-width="4"/><path d="M14 50c4 6 10 8 16 8" fill="none" stroke="#c9d1cf" stroke-width="2" stroke-linecap="round" opacity=".5"/></svg>' },
    gecit: { t: 'Geçit', m: 'Mor halkaya tutun: seni yukarıdaki mor çıkışa taşır.',
      i: '<svg viewBox="0 0 64 64"><circle cx="20" cy="46" r="10" fill="none" stroke="#c38bff" stroke-width="4"/><path d="M16 46a4 4 0 1 1 4 4" fill="none" stroke="#c38bff" stroke-width="2.5" stroke-linecap="round"/><circle cx="46" cy="16" r="10" fill="none" stroke="#c38bff" stroke-width="4"/><circle cx="46" cy="16" r="15" fill="none" stroke="#c38bff" stroke-width="2" opacity=".5"/><path d="M26 38L40 24" stroke="#c38bff" stroke-width="2.5" stroke-dasharray="3 5" stroke-linecap="round"/></svg>' },
    yay: { t: 'Yay halkası', m: 'Tutun: seni okun yönüne fırlatır.',
      i: '<svg viewBox="0 0 64 64"><circle cx="32" cy="38" r="12" fill="none" stroke="#9be37a" stroke-width="4"/><path d="M26 54l12-3-12-3 12-3" fill="none" stroke="#9be37a" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M24 18l8-8 8 8" fill="none" stroke="#9be37a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>' },
    kapi: { t: 'Rüzgâr şeridi', m: 'Akış sürerken içinden geç: akış bir artar.',
      i: '<svg viewBox="0 0 64 64"><path d="M8 40h48" stroke="#e8f27c" stroke-width="4" stroke-linecap="round"/><circle cx="8" cy="40" r="4" fill="#e8f27c"/><circle cx="56" cy="40" r="4" fill="#e8f27c"/><path d="M20 32v-10M32 30v-14M44 32v-10" stroke="#e8f27c" stroke-width="2.5" stroke-linecap="round" opacity=".75"/><circle cx="32" cy="52" r="6" fill="#f26a3a"/></svg>' },
    bosBirak: { t: 'Boş yan ipi bırakır', m: 'Burada boş yana basarsan ip de bırakılır.',
      i: '<svg viewBox="0 0 64 64"><circle cx="18" cy="14" r="8" fill="none" stroke="#d08a45" stroke-width="3.5"/><path d="M18 22L26 38" stroke="#eadfc4" stroke-width="2.5" stroke-dasharray="3 4"/><circle cx="28" cy="42" r="6" fill="#f26a3a"/><path d="M42 18l10 10M52 18L42 28" stroke="#f2b23a" stroke-width="4" stroke-linecap="round"/><path d="M28 50v8M24 54l4 4 4-4" stroke="#5fc3c9" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>' },
    kurtarma: { t: 'Kurtarma kancası', m: 'Dokun: kanca uzanır',
      i: '<svg viewBox="0 0 64 64"><circle cx="46" cy="12" r="8" fill="none" stroke="#d08a45" stroke-width="3.5"/><path d="M18 54L44 18" stroke="#bfe6ee" stroke-width="3" stroke-dasharray="4 5" stroke-linecap="round"/><circle cx="16" cy="56" r="6" fill="#f26a3a"/></svg>' },
    akinti: { t: 'Akıntı sütunu', m: 'Akış sürerken içinden ipsiz geç: süzülerek yükselirsin.',
      i: '<svg viewBox="0 0 64 64"><rect x="20" y="6" width="24" height="52" rx="6" fill="#96d2ff" opacity=".18"/><path d="M26 46v-12M32 52v-16M38 44v-12" stroke="#96d2ff" stroke-width="2.5" stroke-linecap="round"/><path d="M24 22l8-8 8 8" fill="none" stroke="#96d2ff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="32" cy="30" r="6" fill="#f26a3a"/></svg>' },
    cark: { t: 'Döner çark', m: 'Yükselen halkaya tutun, yükselirken bırak: fırlarsın.',
      i: '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="20" fill="none" stroke="#8fd3c7" stroke-width="2" stroke-dasharray="4 5" opacity=".6"/><path d="M32 32L32 12M32 32L49 42M32 32L15 42" stroke="#46504e" stroke-width="3"/><circle cx="32" cy="32" r="5" fill="#2a302f" stroke="#8fd3c7" stroke-width="2"/><circle cx="32" cy="12" r="6" fill="none" stroke="#d08a45" stroke-width="3.5"/><circle cx="49" cy="42" r="6" fill="none" stroke="#d08a45" stroke-width="3.5"/><circle cx="15" cy="42" r="6" fill="none" stroke="#d08a45" stroke-width="3.5"/><path d="M52 22a22 22 0 0 0-8-9" fill="none" stroke="#8fd3c7" stroke-width="2.5" stroke-linecap="round"/></svg>' },
    kor: { t: 'Kor halka', m: '1,5 saniye sonra söner: hemen sıradakine atıl.',
      i: '<svg viewBox="0 0 64 64"><circle cx="32" cy="34" r="16" fill="#ff6a3a" opacity=".18"/><circle cx="32" cy="34" r="11" fill="none" stroke="#ff6a3a" stroke-width="4"/><path d="M32 15a19 19 0 0 1 18 13" fill="none" stroke="#ffb347" stroke-width="3" stroke-linecap="round"/><path d="M28 56c0-4 4-5 4-9 2 3 4 5 4 9" fill="#ffb347" opacity=".8"/></svg>' },
    sarkit: { t: 'Sarkıt', m: 'Titremeye başlayınca o halkadan ayrıl.',
      i: '<svg viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="32" cy="9" rx="14" ry="5" fill="#3a3f4a" stroke="#15112a" stroke-width="2.5"/><path d="M24 12h16l-6 22h-4z" fill="#9aa3ad" stroke="#15112a" stroke-width="2.5" stroke-linejoin="round"/><circle cx="32" cy="48" r="10" fill="none" stroke="#ff6a3c" stroke-width="4"/><circle cx="48" cy="38" r="7" fill="#ff6a3c" stroke="#15112a" stroke-width="2"/><path d="M48 34v5M48 41.5v.5" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg>' },
    yuzen: { t: 'Yüzen halka', m: 'Su gelince yüzer ve seni taşır: tepeye varmadan atıl.',
      i: '<svg viewBox="0 0 64 64"><path d="M32 6v40" stroke="#7cc4aa" stroke-width="2" stroke-dasharray="2 4" opacity=".6"/><path d="M20 6h24l-4 4H24z" fill="#2d3a36" stroke="#7cc4aa" stroke-width="2"/><circle cx="32" cy="20" r="7" fill="none" stroke="#5fd0b4" stroke-width="3.5"/><path d="M32 27v6" stroke="#1b1310" stroke-width="3"/><ellipse cx="32" cy="38" rx="11" ry="7" fill="#e9e2cf" stroke="#15112a" stroke-width="2"/><path d="M23 33v10M41 33v10" stroke="#e2503a" stroke-width="5"/><path d="M4 46c6-5 10-5 14 0s10 5 14 0 10-5 14 0 10 5 14 0V60H4z" fill="#1c6a72"/><path d="M4 46c6-5 10-5 14 0s10 5 14 0 10-5 14 0 10 5 14 0" fill="none" stroke="#5fc3c9" stroke-width="3"/><path d="M52 30v-10M48 24l4-4 4 4" stroke="#5fc3c9" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>' },
    makara: { t: 'Makara halkası', m: 'Tutun, rayın altın parçasında bırak: fırlarsın.',
      i: '<svg viewBox="0 0 64 64"><path d="M18 6h28v6H18z" fill="#5b3f2a" stroke="#15112a" stroke-width="2"/><circle cx="32" cy="16" r="8" fill="#2a2426" stroke="#15112a" stroke-width="2"/><circle cx="32" cy="16" r="2.5" fill="#d9c3a0"/><path d="M27 16v42M37 16v42" stroke="#968476" stroke-width="2"/><path d="M27 24h10v16H27z" fill="#ffd36a" opacity=".35"/><path d="M26 24v16M38 24v16" stroke="#ffd36a" stroke-width="3"/><path d="M40 16v28" stroke="#2a2426" stroke-width="2.4" stroke-dasharray="4 3"/><circle cx="32" cy="46" r="7" fill="none" stroke="#d9a43a" stroke-width="3.5"/><path d="M50 40V26M45 31l5-5 5 5" stroke="#ffd36a" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>' },
    kayma: { t: 'El yorulur', m: 'Asılı kaldıkça yay azalır, bitince elin kayar.',
      i: '<svg viewBox="0 0 64 64"><circle cx="32" cy="34" r="10" fill="#f26a3a"/><circle cx="32" cy="34" r="18" fill="none" stroke="rgba(255,255,255,.15)" stroke-width="4"/><path d="M32 16a18 18 0 0 1 17 12" fill="none" stroke="#f26a3a" stroke-width="4" stroke-linecap="round"/></svg>' }
  };
  // v0.99.67 (Görev 9 Karar 2, docs/ogretim-yaklasim.md §2): bölüm içinde oyunu durduran kart yok. Kart yalnız koşu başında
  // (ilk dokunuştan önce; Çıra çengelde ya da zeminde), en çok 2 satır: önce kurallar (su, su izliyor, boş yan, el yorulur), sonra
  // nesneler ilk karşılaşma sırasıyla (Hikâye: bölüm taranır; Günlük/Haftalık: aynı tohumla gölge kuyu 300 m üretilir, js/tanitim.js).
  // Kalan yeni nesneler bu koşuda "YENİ" rozetli asılı etiket alır, kartı sonraki koşuda. Kart görülen nesnenin etiketi en çok iki koşu.
  var TAN = window.KuyuTanitim || null;
  // v0.99.85: yeni görünüşte nesne ikonu E dilinde (js/ikon.js → n_*), eski görünüşte INTRO çizimi
  function introIk(k, boy) { var KI = window.KuyuIkon, h = O4 && KI && KI.e ? KI.e('n_' + k, boy) : ''; return h || (INTRO[k] ? INTRO[k].i : ''); }
  var introOpen = false, introAcT = 0, INTRO_KORUMA_MS = 600;
  var OGE_KART = ['ff', 'hiz', 'ahsap', 'kutu', 'kapi', 'yay', 'gecit', 'sarkac', 'firlat', 'zincir', 'kor', 'cark', 'akinti', 'sarkit', 'yuzen', 'makara', 'guc_kalkan', 'guc_fener', 'guc_kanat'];
  function inView(y) { var vh = viewH / K; return y > cam + 30 && y < cam + vh - 40; }
  // deneme modlarının yüzen ve makara kartı kayda yazılmaz (sayfa açılışında bir kez)
  function denemeKart(k) { return yuzDeneme && (k === 'yuzen' || k === 'makara'); }
  function gorulmedi(k) { return denemeKart(k) ? !(k === 'yuzen' ? yuzKart : makKart) : !save.seen[k]; }
  function kosuBasiBak() {
    etiketKapat(true);
    et = { keys: [], gor: {}, acik: null, bekle: 0, say: 0 };
    if (!sim || mode === 'kapisma' || !TAN) return;
    if (mode === 'level' && levelNo === 1) return; // 1. bölüm: yalnız adım adım el (§1)
    var B = bestKayit(), kural = [], oge = [], tur;
    if (mode === 'level' && sim.def.suTakip) kural.push('bolgeSu');
    else if ((sim.water != null || sim.def.suFener > 0) && !(yuzDeneme && denemeTur === 'yuzen')) kural.push('su'); // yüzen denemesi "bekleme" demez
    if (sim.def.bosBirak && !(B[19] && B[19].done)) kural.push('bosBirak');
    if (mode === 'endless' && isFinite(sim.grip)) kural.push('kayma');
    kural = kural.filter(gorulmedi);
    try { tur = mode === 'endless' && sonsuzUret ? TAN.golge(function () { return newEndlessDef(sonsuzUret); }, E, 300) : TAN.tara(sim); } catch (e) { tur = []; }
    tur.forEach(function (e) { if (INTRO[e.k] && gorulmedi(e.k) && oge.indexOf(e.k) < 0) oge.push(e.k); });
    // v0.99.170 (v0.99.194'ten beri iki görünüşte de): ilk akışın açıklaması sonuç kartından buraya geldi. Yine ömür boyu bir kez ve gösterilince işaretlenir; yer kalmazsa sonraki koşuyu bekler. Yeni kayıt alanı yok: en uzun akış totals'ta zaten durur
    if (S2() && gorulmedi('akis') && save.totals && save.totals.maxCombo >= 2) oge.push('akis');
    var kart = kural.concat(oge).slice(0, 2), EN = save.etiketN || (save.etiketN = {});
    kart.forEach(function (k) {
      if (denemeKart(k)) { if (k === 'yuzen') yuzKart = true; else makKart = true; }
      else { save.seen[k] = true; if (OGE_KART.indexOf(k) >= 0) EN[k] = 0; }
    });
    // asılı etiket: kartın nesneleri, kartı ertelenenler (YENİ) ve kartı önceki koşuda görülenler
    et.keys = OGE_KART.filter(function (k) { return kart.indexOf(k) >= 0 || gorulmedi(k) || (EN[k] != null && EN[k] < 2); });
    if (!kart.length) return;
    persist();
    // kart açıkken döngü durur: açılış perdesi ve kamera süzülmesi atlanır, sahne kartın arkasında bir kez çizilir
    perde = 0; cam = camTarget(); camV = 0;
    try { render(performance.now(), 0); } catch (e) {}
    kartAc(kart);
  }
  function kartAc(keys) {
    var tek = keys.length === 1, kk = $('yeniKatman').querySelector('.yeni-kart');
    introOpen = true; introAcT = performance.now(); paused = true; active = null; bekleyen = null; // parmak kartta kalkarsa ip bırakılmasın
    $('yeniRozet').textContent = dl('YENİ') + (tek ? '' : ' · ' + keys.length);
    $('yeniTek').hidden = !tek; $('yeniSatirlar').hidden = tek;
    // v0.99.84 (Aşama 4, karar 3 C): kartta kural varsa (su, su izliyor, boş yan, el yorulur) üstte küçük sahne, nesneler ikonla
    var sahne = O4 ? keys.filter(function (k) { return SK_SAHNE.kural[k]; })[0] : null, sh = $('yeniSahne');
    if (sh) { sh.hidden = !sahne; sh.innerHTML = sahne ? SK_SAHNE.kural[sahne] : ''; }
    $('yeniIkon').hidden = !!(tek && sahne);
    if (tek) {
      var c = INTRO[keys[0]];
      $('yeniIkon').innerHTML = introIk(keys[0], 52); $('yeniBaslik').textContent = dl(c.t); $('yeniMetin').textContent = dl(c.m, { n: CFG.ZINCIR_BONUS });
      $('yeniKatman').setAttribute('aria-labelledby', 'yeniBaslik');
    } else {
      var sat = $('yeniSatirlar'); sat.textContent = '';
      keys.forEach(function (k) {
        var c = INTRO[k], d = document.createElement('div'), ik = document.createElement('div'), m = document.createElement('div'), b = document.createElement('b'), s = document.createElement('span');
        d.className = 'yeni-satir'; ik.className = 'yeni-ikon'; ik.setAttribute('aria-hidden', 'true'); ik.innerHTML = introIk(k, 44);
        b.textContent = dl(c.t); s.textContent = dl(c.m, { n: CFG.ZINCIR_BONUS });
        m.appendChild(b); m.appendChild(s); d.appendChild(ik); d.appendChild(m); sat.appendChild(d);
      });
      $('yeniKatman').setAttribute('aria-labelledby', 'yeniRozet');
    }
    kk.classList.add('koruma'); setTimeout(function () { kk.classList.remove('koruma'); }, INTRO_KORUMA_MS);
    $('yeniKatman').hidden = false;
    $('yeniTamam').focus({ preventScroll: true });
  }
  // Kapışma maç öncesi kartı (makara): aynı kart, tek cümle
  function openIntro(key) {
    if (!INTRO[key]) return;
    if (!denemeKart(key)) { save.seen[key] = true; persist(); }
    kartAc([key]);
  }
  // silent: koşu değişti, ana menü ya da duraklatma (kartın sıradaki hikâye etiketleri atılır)
  function closeIntro(silent) {
    var HK = window.KuyuScreens;
    if (!introOpen) { $('yeniKatman').hidden = true; return; }
    if (!silent && DNM && mode !== 'kapisma') DNM.denemeOlay('d_tanitim', mode === 'level' ? levelNo : 0, Math.min(3600, Math.round((performance.now() - introAcT) / 100))); // v0.99.86: kart açılışından Başla'ya, onda bir sn; en çok 360 sn (sunucu satır başına sure ≤ 3600)
    introOpen = false; $('yeniKatman').hidden = true; $('yeniKatman').classList.remove('kap-ust');
    if (!silent && !pauseOpen) { paused = false; lastT = 0; acc = 0; }
    if (HK && HK.hikayeBosalt) HK.hikayeBosalt(!!silent); // kart açıkken bekleyen bölge ve günün kuralı etiketi
    if (kapKartBekle) kapKartBekle(); // v0.99.57: Kapışma maç öncesi makara kartı kapandı: sayım başlar
  }

  // ---------- bölüm içi asılı etiket (v0.99.67, §2 "Bölüm içi asılı etiket") ----------
  // Öğe o koşuda ekrana ilk girince bir kez, 2,5 sn; dünyaya bağlı (kamerayla kayar), oyunu durdurmaz, dokunuş almaz. Aynı anda bir
  // etiket, ikincisi 0,5 sn arayla. O öğeye tutunulursa hemen çıkar. Kurtarma kancası (menzilde hedef yok): Çıra'nın yanında
  // "Dokun: kanca uzanır", ilk dokunuşa ya da 3 sn'ye kadar, bir kez.
  var et = { keys: [], gor: {}, acik: null, bekle: 0, say: 0 }, ET_SURE = 2500, ET_ARA = 500, ET_KURTAR = 3000;
  function etiketKare() {
    var now = performance.now();
    if (et.acik) {
      var a = et.acik, rp = sim.rope && sim.rope.kind === 'anchor' ? sim.rope : null;
      var bitti = sim.status !== 'play' || now - a.t0 > (a.k === 'kurtarma' ? ET_KURTAR : ET_SURE) || (a.k === 'kurtarma' ? !!(sim.rope || sim.hook) : !!(rp && a.ref && rp.ref === a.ref));
      if (bitti) etiketKapat(); else etiketYer();
      return;
    }
    if (sim.status !== 'play' || now < et.bekle || (et.say++ % 6)) return;
    if (!save.seen.kurtarma && !sim.rope && !sim.hook && E.aim(sim, 0.25).rescue) {
      save.seen.kurtarma = true; persist();
      etiketAc({ k: 'kurtarma', ref: null }, dl(INTRO.kurtarma.m), false); return;
    }
    if (!et.keys.length) return;
    var vh = viewH / K;
    for (var i = 0; i < et.keys.length; i++) {
      var k = et.keys[i]; if (et.gor[k]) continue;
      var o = TAN.bul(sim, k, cam + 110 / K, cam + vh - 60); // üst panelin (110 px) altına girince
      if (!o) continue;
      et.gor[k] = 1;
      var yeniMi = gorulmedi(k), EN = save.etiketN || (save.etiketN = {});
      if (!yeniMi && EN[k] != null) { EN[k]++; persist(); }
      etiketAc(o, dl(INTRO[k].t), yeniMi);
      return;
    }
  }
  function etiketAc(o, metin, yeniMi) {
    var e = $('ogEtiket'), c = INTRO[o.k]; if (window.KuyuScreens && window.KuyuScreens.toastCek) window.KuyuScreens.toastCek(); // v0.99.196
    $('ogEtIkon').innerHTML = c ? introIk(o.k, 24) : ''; $('ogEtMetin').textContent = metin; $('ogEtYeni').textContent = dl('YENİ'); $('ogEtYeni').hidden = !yeniMi;
    e.classList.remove('cik'); e.hidden = false;
    et.acik = { k: o.k, ref: o.ref, t0: performance.now(), w: e.offsetWidth || 120 };
    etiketYer();
  }
  // öğenin ekran yeri (sarkaç ve çark kıpırdar: her kare yeniden)
  function etiketNokta(a) {
    var r = a.ref;
    if (a.k === 'kurtarma' || !r) return { x: sim.p.x, y: sim.p.y + 6 };
    if (a.k === 'cark' && r.cark) return { x: r.cark.cx, y: r.cark.cy };
    if (a.k === 'akinti') return { x: r.x + r.w / 2, y: r.y + r.h - 60 };
    if (a.k === 'ahsap') return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
    return { x: r.x, y: r.y };
  }
  function etiketYer() {
    var a = et.acik, e = $('ogEtiket'), n = etiketNokta(a), sx = n.x * K, sy = (n.y - cam) * K, w = a.w;
    // öğenin ekran ortasına bakan yanında; ekran kenarından 6 px içeride; öğe üstte (110 px) ise biraz aşağıda
    var lx = sx > viewW / 2 ? sx - w / 2 - 14 : sx + w / 2 + 14;
    lx = Math.max(w / 2 + 6, Math.min(viewW - w / 2 - 6, lx));
    var ty = sy + (sy < 110 ? 18 : 2);
    a.sx = sx; a.sy = sy; a.lx = lx; a.ty = ty;
    e.style.left = Math.round(ogOfs.x + lx - w / 2) + 'px'; e.style.top = Math.round(ogOfs.y + ty) + 'px';
  }
  function etiketKapat(hemen) {
    var e = $('ogEtiket'); if (!e) return;
    et.acik = null; et.bekle = performance.now() + ET_ARA + 300;
    if (e.hidden) return;
    if (hemen || reduceMotion) { e.hidden = true; e.classList.remove('cik'); return; }
    e.classList.add('cik'); setTimeout(function () { if (!et.acik) { e.hidden = true; e.classList.remove('cik'); } }, 300);
  }
  // etiketten öğeye ince kesik ip (tuvalde, ekran uzayında)
  function drawEtiketIp() {
    var a = et.acik; if (!a || a.sx == null || a.k === 'kurtarma') return;
    ctx.save(); ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.strokeStyle = '#efe2c4'; ctx.lineWidth = 2.5; ctx.lineCap = 'round'; ctx.setLineDash([3, 4]);
    ctx.beginPath(); ctx.moveTo(a.sx, a.sy + 12); ctx.lineTo(a.lx, a.ty + 4); ctx.stroke();
    ctx.restore();
  }

  // ---------- adım adım el (v0.99.67, Görev 9 Karar 1; docs/ogretim-yaklasim.md §1) ----------
  // Yalnız 1. bölüm (ilk yolculuk, geçilmemiş, save.seen.el yok): hangi an hangi yarıya basılacağını tek tek gösterir. Yalnız o yarı
  // yanar, hedef halkadan basılacak yere bağ iner, parmak ve tek kelimelik çip (Bas, basılı tut / Bırak / Buraya / Basılı tut).
  // Faz 1 (ilk 3 doğru tutunma) tam el; Faz 2 (4–5) yalnız ışık ve bağ. 5 doğru ve son ikisi hatasızsa biter (seen.el = 1);
  // 10 tutunmada ya da bölüm bitince sessizce biter (seen.el = 2). Yanlış dokunuş sonuca göre: boş atış, aşağıdakine tutunma, kısa
  // dokunuş. Mekanik, nişan kuralı ve hassas dokunuş aynı (halkaya isabetli dokunuş doğru sayılır). 2. bölümün ilk 2 tutunmasında
  // Faz 2 görünüşü, 2–3. bölümde aynı tutunmada 2 yanlışta bir kez Faz 1 ("buraya" desteği); yalnız 1. bölümü bu rehberle geçenlere.
  var OG_BIRAK = CFG.REEL * 0.35, OG_HALKA_R = 60, OG_BURAYA_MS = 1200, OG_TAVAN = 10, OG_HEDEF = 5;
  var OG_RGB = { sol: '47,179,166', sag: '242,178,58' };
  var og = { dogru: 0, seri: 0, tut: 0, hataBu: 0, zorla: 0, basladi: false, bitti: false, sure: 0, l2: 0, destekBu: false, sayac: {},
    alfa: 0, buraya: 0, burayaDok: null, dok: null, kisa: false, kisaT: 0, sonY: null, son: null, gor: null, cz: null, domK: '' };
  var ogOfs = { x: 0, y: 0 };
  function ogMod() { // 1: 1. bölüm rehberi, 2: 2–3. bölüm hafif tekrar, 0: yok
    if (mode !== 'level' || yuzDeneme || sarkitDeneme || !sim) return 0;
    var B = bestKayit();
    if (levelNo === 1) return !(B[1] && B[1].done) && !save.seen.el && !og.bitti ? 1 : 0;
    if ((levelNo === 2 || levelNo === 3) && save.seen.el && !(B[levelNo] && B[levelNo].done)) return 2;
    return 0;
  }
  function ogOlay(tur, bolum, sure, ilerleme) { if (ONLINE && ONLINE.olay) ONLINE.olay(tur, bolum, sure, ilerleme); }
  function ogBitir(hatasiz) {
    if (og.bitti) return;
    og.bitti = true; og.gor = null;
    save.seen.el = hatasiz ? 1 : 2; persist();
    ogOlay('og_bitti', 1, og.sure, hatasiz ? 1 : 0);
  }
  // koşu başı (reset): bölüm baştan başlarsa rehber Faz 1'den, sayaç kaldığı yerden (oturumda; kayda yazılmaz)
  function ogKosu() {
    og.sonY = sim && sim.rope && sim.rope.kind === 'anchor' ? sim.rope.y : sim ? sim.p.y : null;
    og.kisa = false; og.buraya = 0; og.burayaDok = null; og.dok = null; og.son = null; og.hataBu = 0; og.sayac = {}; og.destekBu = false;
    og.gor = null; og.cz = null; og.alfa = 0; ogDom(null);
    if (og.basladi && og.dogru > 0) og.zorla = Math.max(og.zorla, 1);
  }
  // rehberin halkası: Çıra'nın tutunduğu (ya da bıraktığı) yerin üstündeki, iki yarıdan birinin nişanının verdiği halka
  function ogHedef() {
    var rp = sim.rope && sim.rope.kind === 'anchor' ? sim.rope : null, refY = rp ? rp.y : sim.p.y;
    function al(f) { var a = E.aim(sim, f); a = a.bekle || a; return a.kind && a.kind !== 'none' && a.kind !== 'box' && !a.miss && !a.rescue && a.y < refY - 20 ? a : null; }
    var l = al(0.25), r = al(0.75), h, yan;
    if (!l && !r) return null;
    if (l && r && l.ref === r.ref) { h = l; yan = l.x < sim.p.x ? 'sol' : 'sag'; }
    else if (l && r) {
      var lf = !!(l.ref && l.ref.ff), rf = !!(r.ref && r.ref.ff);
      h = lf !== rf ? (lf ? l : r) : (l.y >= r.y ? l : r); yan = h === l ? 'sol' : 'sag'; // v0.99.70: ateşböceği akış yolunda; rehber onu gösterir (önce ateşböceği olmayanı)
    } else { h = l || r; yan = l ? 'sol' : 'sag'; }
    return { x: h.x, y: h.y, ref: h.ref, yan: yan };
  }
  function ogGuncelle(dt) {
    var m = ogMod(); og.gor = null;
    if (!m) return;
    if (m === 1 && sim.status === 'won') { ogBitir(false); return; }
    if (sim.status !== 'play' || paused) return;
    if (m === 1) { if (!og.basladi) { og.basladi = true; ogOlay('og_basla', 1); } og.sure += dt; }
    var faz = m === 1 ? (og.dogru < 3 || og.zorla > 0 ? 1 : 2) : og.destekBu ? 1 : levelNo === 2 && og.l2 < 2 ? 2 : 0;
    if (!faz) return;
    var rp = sim.rope && sim.rope.kind === 'anchor' ? sim.rope : null, h, adim;
    if (performance.now() < og.buraya) adim = 'buraya';
    else if (sim.pressed) adim = rp && rp.len - CFG.MIN_LEN <= OG_BIRAK ? 'birak' : 'tut';
    else if (og.kisa) adim = 'kisa';
    else adim = 'bas';
    // basılıyken (tut, bırak) bastığı hedef ve yarı kalır; öbür adımlarda sıradaki halka
    if ((adim === 'tut' || adim === 'birak') && og.son) h = rp ? { x: rp.x, y: rp.y, ref: rp.ref, yan: og.son.yan } : og.son;
    else { h = ogHedef(); if (!sim.pressed) og.son = h; }
    if (!h) return;
    og.gor = { yan: h.yan, x: h.x, y: h.y, adim: adim, faz: faz, koyu: og.hataBu >= 2 };
  }
  // pointerdown: dokunuşun dünya ve tuval yeri (yanlış dokunuşun izi ve "halkaya dokunuş" ölçümü için)
  function ogDokun(w, sx, sy) { if (ogMod()) og.dok = { x: w.x, y: w.y, sx: sx, sy: sy }; }
  function ogHalkaYakin(d) {
    for (var i = 0; i < sim.rings.length; i++) { var r = sim.rings[i]; if (inView(r.y) && Math.hypot(d.x - r.x, d.y - r.y) < OG_HALKA_R) return true; }
    return false;
  }
  // yanlış dokunuş: tur 'bos' (boş atış) | 'asagi' (aşağıdakine tutundu) | 'kisa' (kanca tutunmadan parmak kalktı)
  function ogYanlis(tur) {
    var m = ogMod(); if (!m || !og.dok) return;
    og.hataBu++;
    if (m === 1) {
      var ad = tur === 'kisa' ? 'og_kisa' : ogHalkaYakin(og.dok) ? 'og_halka' : 'og_yanlis';
      og.sayac[ad] = (og.sayac[ad] || 0) + 1;
      if (og.sayac[ad] <= 3) ogOlay(ad, Math.min(OG_TAVAN, og.tut + 1)); // taşmayı önleme: tutunma başına türü en çok 3
      if (og.dogru >= 3) og.zorla = 2; // Faz 2'de yanlış: bu ve sıradaki tutunma yeniden Faz 1
    } else if (og.hataBu >= 2 && !og.destekBu) { og.destekBu = true; ogOlay('og_tekrar', levelNo); }
    if (tur === 'kisa') { og.kisa = true; og.kisaT = performance.now(); }
    else { og.buraya = performance.now() + OG_BURAYA_MS; og.burayaDok = og.dok; }
  }
  // parmak kalkarken: kanca hâlâ uçuyorsa kısa dokunuş (bas-çek boşa gider; engine.release kancayı geri çağırır)
  function ogBirakti() {
    if (!ogMod() || !sim || sim.status !== 'play') return;
    if (sim.hook && sim.hook.state === 'fly' && !sim.hook.keep && !(sim.rope && sim.rope.kind === 'anchor')) ogYanlis('kisa');
  }
  function ogTutun(e) {
    var m = ogMod(); if (!m) return;
    var sonY = og.sonY, asagi = sonY != null && e.y > sonY + 20, yukari = sonY == null || e.y < sonY - 20;
    og.sonY = e.y;
    if (asagi) ogYanlis('asagi');
    if (levelNo === 2) og.l2++;
    og.kisa = false; og.destekBu = false; // og.son kalır: parmak basılıyken "Bırak" bastığı yarıda
    if (m !== 1) { og.hataBu = 0; return; }
    og.tut++;
    if (og.zorla > 0) og.zorla--;
    if (yukari) { og.seri = og.hataBu === 0 ? og.seri + 1 : 0; og.dogru++; if (og.dogru <= OG_HEDEF) ogOlay('og_adim', og.dogru); }
    else if (asagi) og.seri = 0;
    og.hataBu = 0; og.sayac = {};
    if (og.dogru >= OG_HEDEF && og.seri >= 2) ogBitir(true);
    else if (og.tut >= OG_TAVAN) ogBitir(false);
  }
  function ogYol(x, y, w, h, r) { ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  // tuvalde, ekran uzayında: yarı ışığı, öteki yarının karartması, hedef halkanın parıltısı, bağ, yanlış dokunuşun izi
  function ogCiz(dt) {
    var g = og.gor;
    og.alfa += ((g ? 1 : 0) - og.alfa) * Math.min(1, dt * 6);
    if (g) og.cz = g; else g = og.cz;
    if (!g || og.alfa < 0.02) { og.cz = og.gor; if (!og.gor) og.alfa = 0; ogDom(null); return; }
    var w = viewW, h = viewH, sol = g.yan === 'sol', renk = sol ? COL_SOL : COL_SAG, rgb = OG_RGB[g.yan];
    var x0 = sol ? 0 : w / 2, xd = sol ? w / 2 : 0, yb = h * 0.56, yw = w / 2, px = x0 + yw / 2, py = h * 0.80, A = og.alfa, now = performance.now();
    var hx = g.x * K, hy = (g.y - cam) * K;
    ctx.save(); ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (g.faz === 1) {
      ctx.globalAlpha = A; ctx.fillStyle = 'rgba(10,8,24,0.30)'; ctx.fillRect(xd, 0, yw, h);
      ctx.fillStyle = g.koyu ? 'rgba(10,8,24,0.50)' : 'rgba(10,8,24,0.30)'; ctx.fillRect(xd, yb, yw, h - yb);
    }
    ctx.beginPath(); ogYol(x0 + 6, yb, yw - 12, h - yb - 6, 18);
    ctx.globalAlpha = A * 0.16; ctx.fillStyle = renk; ctx.fill();
    ctx.globalAlpha = A; ctx.strokeStyle = renk; ctx.lineWidth = 3; ctx.setLineDash([8, 7]); ctx.stroke(); ctx.setLineDash([]);
    if (g.adim !== 'birak' && hy > -20 && hy < h + 20) {
      // bağ: halkadan basılacak yere; hedef halka parlar (yarıda görünen başka halkalardan baskın)
      ctx.beginPath(); ctx.moveTo(hx, hy + 18); ctx.lineTo(px, py - 46);
      ctx.globalAlpha = A * 0.55; ctx.strokeStyle = '#15112a'; ctx.lineWidth = 7; ctx.stroke();
      ctx.globalAlpha = A; ctx.strokeStyle = renk; ctx.lineWidth = 3; ctx.setLineDash([2, 8]); ctx.stroke(); ctx.setLineDash([]);
      var nab = reduceMotion ? 0.75 : 0.6 + 0.4 * Math.sin(now / 240);
      var gr = ctx.createRadialGradient(hx, hy, 8, hx, hy, 40);
      gr.addColorStop(0, 'rgba(' + rgb + ',' + (0.6 * nab).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(' + rgb + ',0)');
      ctx.globalAlpha = A; ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(hx, hy, 40, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(hx, hy, 17, 0, Math.PI * 2);
      ctx.globalAlpha = A * 0.6; ctx.strokeStyle = '#15112a'; ctx.lineWidth = 7; ctx.stroke();
      ctx.globalAlpha = A; ctx.strokeStyle = renk; ctx.lineWidth = 3.5; ctx.stroke();
    }
    if (g.adim === 'buraya' && og.burayaDok) {
      // yanlış dokunuşun izi: soluk kesik ×, izden doğru yarının başparmak bölgesine kavisli kesik ok
      var d = og.burayaDok, sg = sol ? 1 : -1, mx = (d.sx + px) / 2 + sg * 30, my = Math.max(d.sy, py - 120) + 10;
      ctx.globalAlpha = A; ctx.fillStyle = 'rgba(255,244,220,0.12)'; ctx.strokeStyle = 'rgba(255,244,220,0.55)'; ctx.lineWidth = 2.5; ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.arc(d.sx, d.sy, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = 'rgba(255,244,220,0.75)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(d.sx - 6, d.sy - 6); ctx.lineTo(d.sx + 6, d.sy + 6); ctx.moveTo(d.sx + 6, d.sy - 6); ctx.lineTo(d.sx - 6, d.sy + 6); ctx.stroke();
      ctx.strokeStyle = '#fff4dc'; ctx.setLineDash([3, 6]);
      ctx.beginPath(); ctx.moveTo(d.sx, d.sy + 20); ctx.quadraticCurveTo(mx, my, px + sg * 30, py - 20); ctx.stroke(); ctx.setLineDash([]);
    }
    if (g.adim === 'kisa' && g.faz === 1) {
      // basılı tutma halkası dolar (dolgu, büyüme yok)
      var pr = reduceMotion ? 1 : ((now - og.kisaT) % 900) / 900;
      ctx.globalAlpha = A * 0.6; ctx.strokeStyle = '#15112a'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(px, py, 22, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = A; ctx.strokeStyle = renk; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(px, py, 22, -Math.PI / 2, -Math.PI / 2 + pr * Math.PI * 2); ctx.stroke();
    }
    if (g.adim === 'birak' && g.faz === 2) {
      // Faz 2'de "Bırak": Çıra'nın üstünde kısa yukarı ok
      var cx = sim.p.x * K, cy = (sim.p.y - cam) * K - 30;
      ctx.globalAlpha = A; ctx.beginPath(); ctx.moveTo(cx - 9, cy + 6); ctx.lineTo(cx, cy - 3); ctx.lineTo(cx + 9, cy + 6); ctx.moveTo(cx - 9, cy - 4); ctx.lineTo(cx, cy - 13); ctx.lineTo(cx + 9, cy - 4);
      ctx.strokeStyle = '#15112a'; ctx.lineWidth = 7; ctx.stroke(); ctx.strokeStyle = '#fff4dc'; ctx.lineWidth = 3.5; ctx.stroke();
    }
    ctx.restore();
    ogDom(g.faz === 1 ? g : null, px, py, h);
  }
  // parmak ve çip DOM'da (CSS kayma animasyonu; hareket azaltmada durur). Yalnız durum değişince yazılır.
  var OG_CIP = { bas: 'Bas, basılı tut', tut: 'Bas, basılı tut', birak: 'Bırak', buraya: 'Buraya', kisa: 'Basılı tut' };
  function ogDom(g, px, py, h) {
    var kat = $('ogKat'); if (!kat) return;
    if (!g) { if (!kat.hidden) { kat.hidden = true; og.domK = ''; } return; }
    var k = [g.adim, g.yan, Math.round(px), Math.round(py), ogOfs.x, ogOfs.y].join('|');
    if (k !== og.domK) {
      og.domK = k;
      kat.className = 'og-kat og-' + g.adim + ' og-' + g.yan;
      kat.style.left = ogOfs.x + 'px'; kat.style.top = ogOfs.y + 'px';
      var el = $('ogEl'); el.style.left = px + 'px'; el.style.top = py + 'px';
      var iz = $('ogIz'); iz.style.left = px + 'px'; iz.style.top = py + 'px';
      var cip = $('ogCip'); cip.textContent = dl(OG_CIP[g.adim]); cip.style.left = px + 'px';
      cip.style.top = (h - 48 < py + 70 ? py + 70 : h - 48) + 'px';
      kat.hidden = false;
    }
    var o = og.alfa > 0.98 ? '' : og.alfa.toFixed(2);
    if (kat.style.opacity !== o) kat.style.opacity = o;
  }
  var kapKartBekle = null;

  // ---------- kapalı deneme soru kartı (v0.99.86, Fable Görev 24; docs/kapali-deneme.md) ----------
  // Yalnız etiketli cihazda (DNM), Hikâye sonuç kartından çıkarken (Bölüm ›, Tekrar, Bölümler, menü, geri tuşu): sorulacak soru
  // varsa sonuç kartı kapanır, soru kartı açılır; yanıt ya da Atla'dan sonra asıl eylem. Sıradaki soru da hazırsa art arda
  // (20. bölümde zorluk + devam). Koşu dışında: bölüm bitti (sim 'won'), oyun durmaz, girdi yok. Soru ve sıra js/online.js → SORULAR.
  var soru = { acik: false, q: null, sonra: null, bolum: 0, acT: 0 }, SORU_KORUMA_MS = 400;
  function soruAraya(fn) {
    var q = DNM && mode === 'level' && !yuzDeneme && !sarkitDeneme && resultShown ? DNM.denemeSoru(levelNo) : null;
    if (!q) { fn(); return; }
    soru.q = q; soru.sonra = fn; soru.bolum = levelNo; soru.acik = true; soru.acT = performance.now();
    $('katman').hidden = true;
    $('soruBaslik').textContent = dl(q.s);
    var kutu = $('soruSecenek'); kutu.textContent = '';
    q.c.forEach(function (c) { var b = document.createElement('button'); b.type = 'button'; b.dataset.cevap = c[0]; b.textContent = dl(c[1]); kutu.appendChild(b); });
    var kart = $('soruKatman').querySelector('.soru-kart'); kart.classList.add('koruma');
    setTimeout(function () { kart.classList.remove('koruma'); }, SORU_KORUMA_MS);
    $('soruKatman').hidden = false;
    kutu.firstChild.focus({ preventScroll: true });
  }
  // zorla: geri tuşu ve Esc (Atla); dokunuş 0,4 sn korumalı (sonuç kartındaki dokunuş art arda düşmesin)
  function soruYanit(c, zorla) {
    if (!soru.acik || (!zorla && performance.now() - soru.acT < SORU_KORUMA_MS)) return;
    DNM.denemeYanit(soru.q.k, c, soru.bolum);
    var fn = soru.sonra; soruGizle();
    soruAraya(fn);
  }
  function soruGizle() { soru.acik = false; soru.q = null; soru.sonra = null; $('soruKatman').hidden = true; }
  $('soruSecenek').addEventListener('click', function (e) { var b = e.target.closest('button[data-cevap]'); if (b) soruYanit(b.dataset.cevap, false); });
  $('soruAtla').onclick = function () { soruYanit('atla', false); };

  // ---------- sönme kartı (v0.99.66, Görev 8, Törehan onayı 08/12; docs/sonme-karti.md) ----------
  // Hikâye 1–6'da (ilk yolculuk) ilk düşüş sönmesinde, bölüm baştan başlamadan önce bir kez nedenini çizerek söyler.
  // Neden motorun olaylarından (rastgele sayı ve mekanik yok): son 1,5 sn'de boş atış → 'bos'; son 3 sn'de en yüksek tutunmanın
  // 3 m'den fazla altındaki halkaya tutunma → 'asagi'; ikisi de varsa sonuncusu; yoksa 'genel'. 6. bölümü geçmiş kayıt görmez.
  // Aynı bölümde 3. sönmede oyunu durdurmayan asılı etiket (bölüm başına en çok bir kez). Ölçüm sk_bos/asagi/genel, sk_hatir, sk_gecti.
  var SK_SON = 6, SK_BOS_SN = 1.5, SK_ASAGI_SN = 3, SK_ASAGI_PAY = 60, SK_KORUMA_MS = 600;
  var sk = { bos: -9, asagi: -9, kor: -9, why: null, acik: false, acT: 0, hatirZ: null };
  var SK_METIN = {
    bos: ['Boş yana bastın', 'Havadayken halkanın olduğu yana bas. Boş yana basınca kanca döner, düşersin.'],
    asagi: ['Aşağıdakine tutundun', 'Havadayken yukarıdaki halkanın yanına bas. Aşağıdaki halka seni suya çeker.'],
    genel: ['Çok düştün', 'Su, tutunduğun en yüksek yerin altında bekler. Bırakınca hemen sıradakine bas.']
  };
  var SK_SAHNE = (function () {
    var K = O4 ? '#1a0f2e' : '#15112a', HALKA = '#e9a25a', IP = '#efe2c4'; // v0.99.84: yeni görünüşte ikon konturu (#1a0f2e)
    function halka(x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="11" fill="none" stroke="' + K + '" stroke-width="8"/><circle cx="' + x + '" cy="' + y + '" r="11" fill="none" stroke="' + HALKA + '" stroke-width="4.5"/>'; }
    function cira(x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="10" fill="#ff7a2f" stroke="' + K + '" stroke-width="3"/><circle cx="' + (x - 3) + '" cy="' + (y - 3) + '" r="3" fill="#ffd2a8"/>'; }
    function su(y) { return '<path d="M0 ' + y + 'c15-7 25-7 40 0s25 7 40 0 25-7 40 0 25 7 40 0 25-7 40 0 25 7 40 0V140H0z" fill="#2f7fd0" stroke="' + K + '" stroke-width="3"/><path d="M6 ' + (y + 9) + 'h22M70 ' + (y + 13) + 'h18M150 ' + (y + 10) + 'h26" stroke="#5ec8ff" stroke-width="3" stroke-linecap="round"/>'; }
    function tik(x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="9" fill="#2fb3a6" stroke="' + K + '" stroke-width="2.6"/><path d="M' + (x - 4) + ' ' + y + 'l3 3 5-6" fill="none" stroke="' + K + '" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>'; }
    function carpi(x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="9" fill="#f2b23a" stroke="' + K + '" stroke-width="2.6"/><path d="M' + (x - 3.5) + ' ' + (y - 3.5) + 'l7 7M' + (x + 3.5) + ' ' + (y - 3.5) + 'l-7 7" stroke="' + K + '" stroke-width="2.8" stroke-linecap="round"/>'; }
    function ok(x1, y1, x2, y2) { var a = Math.atan2(y2 - y1, x2 - x1), p = function (d) { return (x2 - 7 * Math.cos(a + d)).toFixed(1) + ' ' + (y2 - 7 * Math.sin(a + d)).toFixed(1); };
      return '<path d="M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2 + 'M' + p(0.6) + 'L' + x2 + ' ' + y2 + 'L' + p(-0.6) + '" fill="none" stroke="#fff4dc" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'; }
    var ORTA = '<path d="M120 4V138" stroke="rgba(255,244,220,.22)" stroke-width="2" stroke-dasharray="5 6"/>', B = '<svg viewBox="0 0 240 140" preserveAspectRatio="xMidYMid slice" aria-hidden="true">';
    return {
      bos: B + ORTA + su(110) + halka(66, 30) + tik(88, 16) + '<path d="M134 62L198 44" stroke="' + IP + '" stroke-width="2.6" stroke-dasharray="4 5" stroke-linecap="round"/>' + carpi(206, 42) +
        '<path d="M200 60c-14 10-30 12-46 8" fill="none" stroke="rgba(255,244,220,.75)" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="3 4"/>' + cira(124, 64) + ok(124, 80, 124, 100) + '</svg>',
      asagi: B + ORTA + su(116) + halka(64, 26) + tik(86, 12) + halka(190, 92) + '<path d="M132 60L182 86" stroke="' + IP + '" stroke-width="3" stroke-linecap="round"/>' + carpi(212, 74) + cira(124, 56) + ok(108, 66, 118, 92) + '</svg>',
      genel: B + su(104) + halka(70, 22) + '<path d="M70 34C78 52 96 66 112 80" fill="none" stroke="rgba(255,244,220,.6)" stroke-width="2.6" stroke-dasharray="3 5" stroke-linecap="round"/>' + cira(118, 86) +
        '<path d="M168 22h22M179 22V104M168 104h22" fill="none" stroke="#fff4dc" stroke-width="3" stroke-linecap="round"/><rect x="186" y="50" width="44" height="24" rx="8" fill="' + K + '"/>' +
        '<text x="208" y="67" text-anchor="middle" fill="#ffe066" style="font: 800 15px var(--font-afis)">26 m</text><path d="M84 22h80" stroke="rgba(255,244,220,.35)" stroke-width="2" stroke-dasharray="4 5"/></svg>',
      // v0.99.84 (Aşama 4, karar 3 C): dört kural tanıtım kartında aynı sahne diliyle (nesneler ikonla kalır)
      kural: {
        su: B + su(108) + halka(74, 30) + '<path d="M78 42C92 60 112 70 128 74" fill="none" stroke="rgba(255,244,220,.6)" stroke-width="2.6" stroke-dasharray="3 5" stroke-linecap="round"/>' + cira(132, 76) + ok(150, 72, 150, 100) + '</svg>',
        bolgeSu: B + su(104) + halka(104, 28) + '<path d="M104 39V58" stroke="' + IP + '" stroke-width="3" stroke-linecap="round"/>' + cira(104, 66) +
          '<path d="M160 28h20M170 28V96M160 96h20" fill="none" stroke="#fff4dc" stroke-width="3" stroke-linecap="round"/>' + ok(40, 128, 40, 112) + ok(214, 128, 214, 112) + '</svg>',
        bosBirak: B + ORTA + su(112) + halka(66, 30) + '<path d="M72 40L104 60" stroke="' + IP + '" stroke-width="2.6" stroke-dasharray="4 5" stroke-linecap="round"/>' + cira(110, 64) + ok(110, 80, 110, 100) +
          '<circle cx="190" cy="52" r="16" fill="none" stroke="rgba(255,244,220,.55)" stroke-width="2.6" stroke-dasharray="4 4"/>' + carpi(190, 52) + '</svg>',
        kayma: B + su(114) + halka(120, 26) + '<path d="M120 37V56" stroke="' + IP + '" stroke-width="3" stroke-linecap="round"/>' + cira(120, 66) +
          '<circle cx="120" cy="66" r="20" fill="none" stroke="rgba(255,244,220,.15)" stroke-width="5"/><path d="M120 46a20 20 0 0 1 17 9.4" fill="none" stroke="#ff7a2f" stroke-width="5" stroke-linecap="round"/>' + ok(160, 66, 160, 98) + '</svg>'
      }
    };
  })();
  function skBolumu() { return mode === 'level' && !yuzDeneme && !sarkitDeneme && levelNo >= 1 && levelNo <= SK_SON && !(bestKayit()[SK_SON] && bestKayit()[SK_SON].done); }
  function skIzSifirla() { sk.bos = -9; sk.asagi = -9; sk.kor = -9; sk.why = null; }
  function skNeden() {
    var t = sim.t, kb = t - sk.bos < SK_BOS_SN, ka = t - sk.asagi < SK_ASAGI_SN;
    return kb && ka ? (sk.bos > sk.asagi ? 'bos' : 'asagi') : kb ? 'bos' : ka ? 'asagi' : 'genel';
  }
  // Sönme dalı: kart gösterildiyse true (bölüm kart kapanınca baştan başlar)
  function sonmeKartBak() {
    if (!skBolumu() || sk.why !== 'düşüş' || save.seen.sonme) return false;
    var n = skNeden(), M = SK_METIN[n];
    save.seen.sonme = true; save.skBolum = levelNo;
    persist();
    if (ONLINE && ONLINE.olay) ONLINE.olay('sk_' + n, levelNo);
    sk.acik = true; sk.acT = performance.now(); paused = true; active = null; bekleyen = null; MZ.kis(true); // müzik kısılır; ses ve titreşim yok
    $('skSahne').innerHTML = SK_SAHNE[n]; $('skBaslik').textContent = dl(M[0]); $('skMetin').textContent = dl(M[1]);
    var kart = $('sonmeKatman').querySelector('.sonme-kart'); kart.classList.add('koruma');
    setTimeout(function () { kart.classList.remove('koruma'); }, SK_KORUMA_MS);
    $('sonmeKatman').hidden = false;
    $('skTamam').focus({ preventScroll: true });
    return true;
  }
  // zorla: klavye ve geri tuşu (bilerek); dokunuş 0,6 sn korumalı
  function sonmeKartKapat(zorla) {
    if (!sk.acik) return;
    if (!zorla && performance.now() - sk.acT < SK_KORUMA_MS) return;
    sk.acik = false; $('sonmeKatman').hidden = true;
    paused = false; lastT = 0; acc = 0;
    reset();
  }
  function sonmeKartGizle() { sk.acik = false; $('sonmeKatman').hidden = true; } // bölüm değişti, ana menü
  $('sonmeKatman').addEventListener('click', function () { sonmeKartKapat(false); });
  // 3. sönmede hatırlatma: bölüm baştan başlarken, kart görülmüşse, bölüm geçilmemişse, bölüm başına bir kez
  function sonmeHatirBak(n, why) {
    if (!skBolumu() || why !== 'düşüş' || !save.seen.sonme || deaths < 3) return;
    if (ogMod() === 1) return; // v0.99.67: 1. bölüm rehberi aynı şeyi gösteriyor; hatırlatma hakkı harcanmaz
    var b = bestKayit()[levelNo]; if (b && b.done) return;
    var H = save.seen.sonmeHatir || (save.seen.sonmeHatir = {});
    if (H[levelNo]) return;
    H[levelNo] = 1; persist();
    if (ONLINE && ONLINE.olay) ONLINE.olay('sk_hatir', levelNo);
    $('skHatirSahne').innerHTML = SK_SAHNE[n];
    var e = $('skHatir'); e.classList.remove('cik'); e.hidden = false;
    clearTimeout(sk.hatirZ); sk.hatirZ = setTimeout(sonmeHatirGizle, 3000);
  }
  function sonmeHatirGizle(hemen) {
    var e = $('skHatir'); clearTimeout(sk.hatirZ); sk.hatirZ = null;
    if (e.hidden) return;
    if (hemen || reduceMotion) { e.hidden = true; e.classList.remove('cik'); return; }
    e.classList.add('cik'); sk.hatirZ = setTimeout(function () { e.hidden = true; e.classList.remove('cik'); }, 300);
  }
  // v0.99.57: maç öncesi makara kartı Kapışma perdesinin (VS) üstünde açılır; perde arkada soluk görünür
  function kapMakaraKart() { openIntro('makara'); $('yeniKatman').classList.add('kap-ust'); }
  $('yeniKatman').addEventListener('click', function () { if (performance.now() - introAcT < INTRO_KORUMA_MS) return; closeIntro(false); }); // v0.99.67: 0,6 sn dokunma koruması

  // ---------- duraklatma ----------
  // Oyun ve su durur. Tutunduğun ip bırakılmaz: devam edince aynı yerden sürersin.
  var pauseOpen = false;
  function muzikDegis() {
    save.muzik = !muzikAcik(); persist();
    var a = ac(); if (window.KuyuMuzik) window.KuyuMuzik.acik(muzikAcik());
    return muzikAcik();
  }
  function pauseGame() {
    if (mode === 'kapisma' && kap) { kapCikAc(); return; } // v0.99.35: maçta duraklat yok, "Maçtan çık?" sorulur
    if (introOpen) closeIntro(true);
    ogDom(null);
    if (!sim || sim.status !== 'play' || pauseOpen) return;
    pauseOpen = true; paused = true;
    MZ.kis(true);
    active = null; // parmak panelde kalkarsa ip bırakılmasın
    var m = E.meters(sim);
    if (mode === 'endless') {
      $('duraklatBilgi').textContent = dl(dailyKey ? 'Günlük Kuyu' : weekKey ? 'Haftalık Kuyu' : 'Sonsuz Kuyu') + ' · ' + m + ' m · ' + dl('{p} puan · akış x{n}', { p: E.score(sim), n: sim.combo });
      $('bastanYazi').textContent = dl('Yeni koşu');
    } else {
      var depth = Math.max(0, Math.round(sim.p.y / 20));
      $('duraklatBilgi').textContent = noYazi(levelNo) + '. ' + def.name + ' · ' + depth + ' m' + (O4 ? '' : ' · ' + dl('atış {a}/{b}', { a: sim.shots - sim.misses, b: def.par }) +
        ' · ' + dl('ateşböceği {a}/{b}', { a: E.fireflyCount(sim), b: sim.fireflies.length }));
      $('bastanYazi').textContent = 'Baştan başla';
    }
    durMadalya();
    syncPauseToggles();
    durAyarGoster(false);
    $('duraklat').classList.remove('kapaniyor');
    $('duraklat').hidden = false;
    $('devamBtn').focus({ preventScroll: true });
  }
  // v0.99.82 (Aşama 4, karar 5): duraklatmada madalya durumu sık satırla (yalnız Hikâye, Günlük/Haftalık'ta bilgi satırı yeter)
  function durMadalya() {
    var el = $('durMadalya'); if (!el) return;
    if (!O4 || mode !== 'level') { el.hidden = true; el.innerHTML = ''; return; }
    var n = E.fireflyCount(sim), ffT = sim.fireflies.length, shots = sim.shots - sim.misses, kus = shots <= def.par && !sim.donus;
    var L = [];
    if (ffT) L.push({ ik: 'atesbocegi', deger: n + '/' + ffT, aria: dl('ateşböceği {a} / {b}', { a: n, b: ffT }), var: n >= ffT });
    L.push({ ik: 'kanca', deger: shots + '/' + def.par, aria: dl('atış {a}/{b}', { a: shots, b: def.par }), kacti: !kus });
    L.push({ ik: 'akis', deger: 'x' + sim.maxCombo + '/' + def.flow, aria: dl('akış x{n}, hedef x{h}', { n: sim.maxCombo, h: def.flow }), var: sim.maxCombo >= def.flow });
    el.innerHTML = madalyaSik(L); el.hidden = false;
  }
  // v0.90: pano kapanırken yukarı çekilir (hareket azaltma açıksa hemen gizlenir); oyun beklemeden sürer
  var durKapaT = 0;
  function closePause() {
    pauseOpen = false; MZ.kis(false);
    $('kapCik').hidden = true; // v0.99.35: Kapışma'da duraklatma yerine çık sorusu
    var k = $('duraklat'); clearTimeout(durKapaT);
    if (k.hidden || reduceMotion) { k.hidden = true; return; }
    k.classList.add('kapaniyor');
    durKapaT = setTimeout(function () { k.hidden = true; k.classList.remove('kapaniyor'); }, document.documentElement.classList.contains('cila') ? 170 : 230); // v0.99.202: 160 ms'lik kapanış (css/cila.css)
  }
  // Dişli: duraklatma panosunda ses ve titreşim anahtarları (Ayarlar'daki anahtarların aynısı)
  function durAyarGoster(acik) {
    $('durAna').hidden = acik; $('durAyar').hidden = !acik;
    $('dAyarBtn').setAttribute('aria-expanded', acik ? 'true' : 'false');
    $('duraklatBaslik').textContent = acik ? 'Ayarlar' : 'Duraklatıldı';
    (acik ? $('dMuzikBtn') : $('devamBtn')).focus({ preventScroll: true });
  }
  function resumeGame() {
    if (!pauseOpen) return;
    closePause();
    paused = false; lastT = 0; acc = 0;
    canvas.focus && canvas.focus({ preventScroll: true });
  }
  function syncPauseToggles() {
    $('dSesBtn').setAttribute('aria-checked', save.mute ? 'false' : 'true');
    $('dMuzikBtn').setAttribute('aria-checked', muzikAcik() ? 'true' : 'false');
    $('dTitresimBtn').setAttribute('aria-checked', save.haptics === false ? 'false' : 'true');
  }
  // Sonuç kartı açıkken (bölüm bitti / yakalandın) duraklatmanın anlamı yok: menüye döner.
  // Bölüm sonu yürüyüşü ya da bölge finali sürerken menü düğmesi sonuç kartını açar (bölüm kaydedilmeden çıkılmasın).
  $('menuBtn').onclick = function () {
    if (devamDurum) { devamBitir(false); return; } // teklif açıkken: geç (koşu kaydedilir)
    if (mode === 'kapisma' && kap) { if (resultShown) goHome(); else if (kap.mac.bitti) kapSonuc(); else if (kap.faz === 'mac') kapCikAc(); else kapVazgec(); return; }
    if (sim && sim.status === 'won' && !resultShown) { if (mode === 'kapisma') kapSonuc(); else if (mode === 'endless') showEndlessResult(); else if (finalT !== null) finalBitir(); else showLevelResult(); return; }
    if (soru.acik) { soruYanit('atla', true); return; } // v0.99.86: soru kartı açıkken Atla
    if (sim && sim.status === 'play' && !paused) pauseGame(); else if (resultShown && mode === 'level') soruAraya(goHome); else goHome();
  };
  $('devamBtn').onclick = resumeGame;
  $('bastanBtn').onclick = function () { closePause(); reset(); };
  $('anaMenuBtn').onclick = function () { if (dnmBolum() && sim && sim.status === 'play') DNM.denemeOlay('d_cik', levelNo, sim.t, dnmIlerleme()); goHome(); }; // v0.99.86: duraklat → ana menü
  $('dSesBtn').onclick = function () { save.mute = !save.mute; persist(); setMuteIcon(); syncPauseToggles(); };
  $('dMuzikBtn').onclick = function () { muzikDegis(); syncPauseToggles(); };
  $('dTitresimBtn').onclick = function () { save.haptics = save.haptics === false; persist(); syncPauseToggles(); };
  $('dAyarBtn').onclick = function () { durAyarGoster($('durAyar').hidden); };
  $('dAyarGeri').onclick = function () { durAyarGoster(false); };
  // v0.99.64: mağaza paketinde ödüllü reklam ekrandayken oyun sesi susar (iOS'ta sayfa görünür kalır); web'de olay hiç gelmez
  if (window.KuyuReklam) window.KuyuReklam.dinle(function (t) {
    if (!audio) return;
    if (t === 'basla') audio.suspend(); else if (!document.hidden && (!save.mute || muzikAcik())) audio.resume();
  });
  // Telefon arka plana alınınca (bildirim, arama, uygulama değişimi) oyun kendiliğinden durur.
  document.addEventListener('visibilitychange', function () {
    if (audio) { if (document.hidden) audio.suspend(); else if (!save.mute || muzikAcik()) audio.resume(); }
    if (mode === 'kapisma' && kap && !$('oyunEkrani').hidden) { // v0.99.35: maç durmaz; 10 sn'den uzun arka planda kalan yenilir (§10)
      if (document.hidden) kap.gizliT = Date.now();
      else if (kap.gizliT) { var gz = Date.now() - kap.gizliT; kap.gizliT = null; if (gz > 10000 && kap.faz === 'mac' && !kap.mac.bitti) kapTerk(); }
      return;
    }
    if (document.hidden && !$('oyunEkrani').hidden) pauseGame();
  });
  setMuteIcon();

  // ---------- girdi ----------
  var active = null;
  function toWorld(ev) {
    var r = canvas.getBoundingClientRect();
    return { x: (ev.clientX - r.left) / K, y: cam + (ev.clientY - r.top) / K };
  }
  canvas.addEventListener('pointerdown', function (ev) {
    ev.preventDefault();
    ac();
    if (gecis) { gecisBitir(false); return; } // v0.99.74: geçişte dokunuş geçişi bitirir (ana ekranın kalkanı da yakalar)
    if (finalT !== null) { if (finalT > 1) finalBitir(); return; }
    if (bitisAtla()) return;
    sonmeHatirGizle(); // v0.99.66: ilk dokunuşta hatırlatma kayarak çıkar
    if (et.acik && et.acik.k === 'kurtarma') etiketKapat(); // v0.99.67: kurtarma etiketi ilk dokunuşta çıkar
    if (!sim || paused || sim.status !== 'play' || (mode === 'kapisma' && kap && (kap.mac.bitti || kap.faz !== 'mac' || pauseOpen))) return; // maç öncesi dokunuş sayılmaz
    active = ev.pointerId;
    try { canvas.setPointerCapture(ev.pointerId); } catch (e) {}
    // Tek el: dokunuşun ekrandaki yatay yeri yönü seçer (sol / orta / sağ), nişan yardımı hedefi bulur.
    // Hedefin tam üstüne basılırsa (tablet, fare) doğrudan o hedef alınır.
    var w = toWorld(ev), r = canvas.getBoundingClientRect();
    var f = (ev.clientX - r.left) / Math.max(1, r.width);
    ogDokun(w, ev.clientX - r.left, ev.clientY - r.top);
    // v0.99.95 (Görev 30, Törehan 13/12 "telefonda kapat"): dokunmatikte hassas dokunuş yok, yalnız yarı (f) seçer; başparmak
    // Çıra'nın altındaki halkaya değince kanca aşağı ya da öbür yana gitmesin, çizginin gösterdiğine gitsin. Fare ve kalemde hedefin
    // üstüne basmak bugünkü gibi o hedefi alır. pointerType boş ya da bilinmeyen: dokunmatik. Motor aynı (E.aim dokunuş yerisiz).
    var hassas = !K2 && (ev.pointerType === 'mouse' || ev.pointerType === 'pen'); // Kanca 2: hiçbir aygıtta yok
    if (kosu) { if (hassas) w = kosu.hassas(sim.p, w.x, w.y, f); else kosu.dokun(f); }
    var tgt = hassas ? E.aim(sim, f, w.x, w.y) : E.aim(sim, f);
    dnmBasis(f); // v0.99.86: kapalı deneme nişan sayacı (atış, 200 ms'de hedef değişti)
    // Tutunurken yukarıda hedef yoksa ip bırakılmaz ve aşağı atılmaz; parmak kalkınca yine bırakılır.

    if (mode === 'kapisma' && kap) kap.mac.dokun(f); // v0.99.134: canlı tırmanmanın dokunuş kaydı
    var hd = tgt.bekle || tgt, dx = hd.x - sim.p.x, dy = hd.y - sim.p.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
    aim = { x: dx / d, y: dy / d };
    // Yükselirken yukarıdaki hedef menzilin hemen ötesindeyse kanca kısa süre bekler (nişan kuralı: yukarısı öncelikli)
    if (tgt.bekle) { bekleyen = { f: f, son: sim.t + CFG.BEKLE_SN, k2: tgt.k2 ? tgt : null }; return; }
    bekleyen = null;
    dnmAtis(tgt); // v0.99.86: aşağı atış sayacı
    basK(tgt.x, tgt.y, { rescue: !!tgt.rescue, keep: !!tgt.miss, f: tgt.f });
  });
  // v0.99.200 (Görev 100-A): düşüş ve bitiş anı dokununca kısalır (dokunulmazsa süreler aynı: düşüş 0,75 / 0,6 sn, bitiş 1,1 sn). İlk an
  // korumalı: son atışa basan parmak anı kesmesin. Sönme kartı, fenerden dönüş, final sahnesi ve ödül hesabı aynı yoldan geçer.
  var ATLA_DUSUS = 0.25, ATLA_BITIS = 0.45;
  function bitisAtla() {
    if (!sim || paused || resultShown || mode === 'kapisma' && (!kap || kap.ag || pauseOpen)) return false; // odada ve canlıda kart sunucunun kararıyla
    if (mode === 'kapisma') { if (!kap.mac.bitti) return false; if (kap.sonT > ATLA_BITIS) kap.sonT = Math.max(kap.sonT, 1.01); return true; }
    if (sim.status === 'won' && winT !== null) { if (winT > ATLA_BITIS) winT = Math.max(winT, 1.11); return true; }
    if (sim.status === 'dead' && deadT !== null) { if (deadT > ATLA_DUSUS) deadT = Math.max(deadT, 0.76); return true; }
    return false;
  }
  // Rövanşta (bot, sıradan) maç kartına ya da sayıma dokunmak maçı hemen başlatır; dokunulmazsa kart ve 3·2·1 aynı
  $('kapPerde').addEventListener('pointerdown', function () {
    if (!kapTezMi() || introOpen || (kap.faz !== 'kart' && kap.faz !== 'sayim') || performance.now() - kapTez < 250) return;
    kap.zam.forEach(clearTimeout); kap.zam = []; kapBasla();
  });
  // Bekleyen atış: yukarı hedef menzile girince ona; süre biter ya da düşmeye başlarsan o taraftaki hedefe (aşağıdaki)
  var bekleyen = null;
  function bekleyeniAt() {
    if (!bekleyen || !sim || sim.status !== 'play') { bekleyen = null; return; }
    var a = bekleyen.k2 ? E.k2Bekle(sim, bekleyen.k2) : E.aim(sim, bekleyen.f), vy = (sim.p.y - sim.p.py) / CFG.DT;
    if (!a || (!bekleyen.k2 && a.bekle && sim.t < bekleyen.son && vy < 0)) return; // Kanca 2: hedef basışta sabit, en çok K2_BEKLE_SN
    bekleyen = null; if (kosu) kosu.karar();
    var dx = a.x - sim.p.x, dy = a.y - sim.p.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
    aim = { x: dx / d, y: dy / d };
    dnmAtis(a); // v0.99.86: aşağı atış sayacı (bekleyen atış)
    basK(a.x, a.y, { rescue: !!a.rescue, keep: !!a.miss, f: a.f, karar: true });
  }
  // Kapışma'da kanca ve bırakış maçın dokunuş günlüğüne yazılarak gider (Görev 5: sunucu doğrulaması)
  function basK(x, y, op) { if (mode === 'kapisma' && kap) kap.mac.bas(x, y, op); else E.press(sim, x, y, op); }
  function up(ev) {
    if (ev.pointerId !== active) return;
    active = null;
    if (mode === 'kapisma' && kap) kap.mac.birak(); else { ogBirakti(); dnmKisa(); birakK(); }
  }
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  window.addEventListener('keydown', function (e) {
    if (e.target && e.target.tagName === 'INPUT') return;
    if (gecis) { if (!/^(Shift|Control|Alt|Meta)$/.test(e.key)) { e.preventDefault(); gecisBitir(false); } return; } // v0.99.74: geçişte tuş geçişi bitirir, kanca atmaz
    if (sk.acik) { if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') { e.preventDefault(); sonmeKartKapat(true); } return; } // v0.99.66
    if (introOpen) { if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') { e.preventDefault(); closeIntro(false); } return; }
    if (soru.acik) { if (e.key === 'Escape') { e.preventDefault(); soruYanit('atla', true); } return; } // v0.99.86: seçenekler Tab ve Enter ile
    if (pauseOpen) {
      if (!$('durAyar').hidden) { if (e.key === 'Escape') { e.preventDefault(); durAyarGoster(false); } return; }
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); resumeGame(); }
      else if ((e.key === 'r' || e.key === 'R') && mode !== 'kapisma') { closePause(); reset(); }
      return;
    }
    if (paused) return;
    if (mode === 'kapisma' && kap) { // v0.99.35: R yok (maç yeniden başlatılamaz); Esc çık sorusu ya da vazgeç; Enter sonuç kartının ana düğmesi
      if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') { e.preventDefault(); $('menuBtn').onclick(); }
      else if (e.key === 'Enter' && resultShown && $('yenidenBtn')) { e.preventDefault(); $('yenidenBtn').click(); }
      return;
    }
    if (e.key === 'r' || e.key === 'R') { if (resultShown && mode === 'level') soruAraya(reset); else reset(); }
    else if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') { if (sim && sim.status === 'play') pauseGame(); else if (resultShown && mode === 'level') soruAraya(goHome); else goHome(); }
    else if (e.key === 'Enter' && !$('katman').hidden) { if (mode === 'level') soruAraya(sonrakiBolum); else reset(); }
  });
  var rt = null;
  window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(layout, 80); });

  // test ve hata ayıklama için salt okunur erişim
  window.KuyuDebug = { state: function () { return { sim: sim, cam: cam, K: K, mode: mode, level: levelNo }; },
    // test: oyun döngüsü çalışmazken (gizli sekme) sonuç kartını göster
    sonuc: function () { if (sim) { sim.status = mode === 'level' ? 'won' : 'dead'; if (mode === 'level') showLevelResult(); else showEndlessResult(); } },
    // test: döngü durmuşken (gizli panel) motoru n adım ilerletip bir kare çizer. t gerçek saatle (performance.now() ve sonrası) verilmeli: ileri bir t, gerçek döngüde eksi dt verir ve kamerayı bozar
    kare: function (n, t) {
      if (mode === 'kapisma' && kap && kap.faz === 'mac') { for (var j = 0; j < (n || 0) && !kap.mac.bitti; j++) kap.mac.adim(); kap.sonT = kap.mac.bitti ? 9 : 0; if (kap.mac.bitti && !resultShown) kapSonuc(); }
      else for (var i = 0; i < (n || 0) && sim.status === 'play'; i++) { motorAdim(); if (kosu) kosu.adim(); }
      lastT = t || lastT; handleEvents(); if (!paused && mode !== 'kapisma') etiketKare(); kameraIlerlet(1 / 60); render(t || lastT, 1 / 60); updateHud(); },
    kapisma: function () { return kap; },
    gecis: function () { return gecis; }, // v0.99.74 test: OYNA geçişinin durumu
    og: function () { return og; }, // v0.99.67 test: adım adım elin durumu
    tanit: function (k) { if (Array.isArray(k)) kartAc(k); else openIntro(k); }, // v0.99.84 test: dizi verilirse iki satırlı kart (kayda yazılmaz)
    // v0.99.84 test (görüntü için, kayda yazmaz): sönme kartı ya da hatırlatması, asılı etiket, ertelenen açıklama
    sonmeGoster: function (n, hatir) { if (hatir) { $('skHatirSahne').innerHTML = SK_SAHNE[n]; $('skHatir').hidden = false; return; } $('skSahne').innerHTML = SK_SAHNE[n]; $('skBaslik').textContent = dl(SK_METIN[n][0]); $('skMetin').textContent = dl(SK_METIN[n][1]); $('sonmeKatman').hidden = false; },
    etiket: function (k, yeni) { etiketAc({ k: k, ref: null }, dl(INTRO[k] ? (k === 'kurtarma' ? INTRO[k].m : INTRO[k].t) : k), !!yeni); },
    ertele: function (b, m) { ertelenen.push([b, m, 4000]); }, // v0.99.84 test: bekleyen açıklama ekle (sonuç kartında panel satırı olur, kayda yazılmaz)
    // v0.99.35 test: perde zamanlayıcılarını bekleme; 'mac' doğrudan maçı başlatır (ranked ücreti dahil)
    kapFaz: function (f) { if (!kap) return; kap.zam.forEach(clearTimeout); kap.zam = []; if (f === 'mac') kapBasla(); else kapPerde(f); } };

  // Ekran yöneticisinin kullandığı arayüz
  // v0.99.97 (Görev 31): yıldız tek koşuda; eski kayıtlara bir kez bugünkü kuralın yıldızı b.yz olarak yazılır (save.hikayeV 8, js/gecis.js).
  // Bölüm tanımları burada hazır (levelDef, kraliçe); gerçek kayıt, yedekten gelen kayıt (yükleyip yeniler) ve pilot kaydı aynı yoldan geçer.
  (function yildizGecisi() {
    var GC = window.KuyuGecis;
    if (!GC || !GC.yildizGecis) return;
    if (GC.yildizGecis(save, function (n) { return (n >= 1 && n <= BOLUM_SAYI) || sarnicMi(n) ? ffHalka(levelDef(n)) : null; })) persist();
  })();
  window.KuyuGame = {
    startKapisma: function (mod, guc, tohum, o) { ac(); startKapisma(mod, guc, tohum, o); }, // v0.99.35: ana ekrandaki Kapışma etiketinden (guc null: bot gücü kayıttan)
    kapSon: function () { return kapKayit().son; },
    rank: function () { return RNK ? rankKayit() : null; },
    // Menü için rank özeti (§4.2, §4.5); ranked kapalıysa null. Ay değiştiyse sezon geçişi burada da işlenir.
    rankDurum: function () {
      if (!rankAcik()) return null;
      var ay0 = save.rank && save.rank.ay, r = rankKayit(), il = RNK.ilerleme(r.puan);
      if (r.ay !== ay0) persist();
      return { k: il.k, ad: RNK.KADEMELER[il.k].ad, puan: r.puan, alt: il.alt, ust: il.ust, oran: il.oran, enIyi: r.enIyi, mac: r.mac, galip: r.galip, gorev: r.gorev,
        kalan: RNK.kalanGun(new Date()), deneme: r.sezon === 'deneme', gecmis: r.gecmis.slice(-6), bekleyen: RNK.bekleyenOdul(r), odul: RNK.ODUL[r.enIyi], sonrakiAd: il.ust == null ? null : RNK.KADEMELER[il.k + 1].ad };
    },
    // Sezon sonu kartı "Ödülü al": bekleyen ödül altın olarak verilir (günlük tavana sayılmaz)
    sezonOdulAl: function () { var r = rankKayit(), n = RNK.odulAl(r); if (n) EKO.altinVer(save, n); persist(); return n; },
    // v0.99.60 aylık pass (js/pass.js): durum, basamak ödülü, ana ekrandaki basamak anı, sezon sonu (alınmamış ödüller)
    passVar: !!PASS, passAcik: passAcik, passPP: PASS ? PASS.PP : null, passSezon: function (ay) { return PASS ? PASS.sezon(ay) : null; }, passIlk: PASS ? PASS.ILK_SEZON : null,
    passDurum: function () { if (!PASS) return null; passKayit(); var d = PASS.durum(save, passAy()); d.kalan = PASS.kalanGun(new Date()); return d; },
    passAl: function (no, serit) { if (!PASS) return null; var r = PASS.al(save, passAy(), todayKey(), no, serit === 'p' ? 'p' : 'u'); if (r.ok) { GORUNUM = null; persist(); if (ONLINE && ONLINE.olay) ONLINE.olay('pass_odul', no); } return r; },
    passHepsi: function () { if (!PASS) return []; var L = PASS.hepsiniAl(save, passAy(), todayKey()); if (L.length) { GORUNUM = null; persist(); L.forEach(function (r) { if (ONLINE && ONLINE.olay) ONLINE.olay('pass_odul', r.no); }); } return L; },
    passHak: function (y, uid) { if (!PASS || !PASS.hakYaz(y, uid)) return false; passKayit(); persist(); return true; }, // js/magaza.js, yalnız ?abone=1: sunucunun hak yanıtı; açıkken ulaşılan basamak o anda kayda girer
    passAn: function () { if (!PASS) return null; passKayit(); return PASS.anDurum(save, passAy()); },
    passAnGordu: function () { if (PASS) { PASS.anGordu(save, passAy()); persist(); } },
    passSon: function () { if (!PASS) return null; passKayit(); return PASS.bekleyenSon(save); },
    passSonAl: function () { if (!PASS) return null; var r = PASS.sonAl(save, todayKey()); GORUNUM = null; persist(); return r; },
    profilSus: profilSus,
    // v0.99.35: altın (ranked açıkken; öncesinde çağrılmaz, kayda dokunmaz)
    rankedAcik: rankedAcik, altinAcik: altinAcik, RANKED_ACILIS: RANKED_ACILIS,
    // v0.99.42 arkadaş odası (js/arkadas.js): oda iletisi maça; maçta mı; ana menüye dönüş; karakter görünümü ve ilerleme
    kapAgIleti: function (m) { return kapAgIleti(m); },
    kapOlay: function (tur, sn) { kapOlay(tur, sn); }, // v0.99.61 (js/canli.js)
    kuralHaber: kuralHaber, kuralGordu: function () { save.seen.kural = 1; persist(); }, // v0.99.193: haber kartı
    yarisTeklif: function () { yarisKayit().teklif = 1; persist(); }, // v0.99.193: eski oyuncu ders teklifini yanıtladı
    yarisDers: OGR ? function (n) { ac(); yarisDers(n); } : null, // v0.99.112: öğretim yolu (n yoksa sıradaki ders)
    yarisCanli: function (ranked) { ac(); yarisCanli(ranked === true); }, // v0.99.111: canlı tırmanma: ısınma koşusu + sıra (js/screens.js, js/canli.js)
    kapAgMacta: function () { return !!(kap && kap.ag && mode === 'kapisma' && !$('oyunEkrani').hidden); },
    anaMenu: function () { goHome(); },
    // v0.99.74 OYNA geçişi B (görsel dil Aşama 2): ana ekran bir sonraki koşu başlangıcını geçişle ister; atla: ikinci dokunuş, geri tuşu, yavaş kare
    gecisIste: function (o) { gecisIstek = o || null; }, gecisAtla: function () { gecisBitir(false); }, gecisVar: function () { return !!gecis; },
    gecisBilgi: gecisBilgi, onizleme: onizleme,
    sesGeldi: function () { tone(660, 0.09, 'triangle', 0.05); setTimeout(function () { tone(990, 0.12, 'triangle', 0.05); }, 90); buzz([10, 40, 10]); }, // arkadaş katıldı anı
    kusanilan: function () { var k = (OD ? EKO.kusanilan(save) : save.dolap && save.dolap.kusan) || {}, o = {}; for (var t in k) if (typeof k[t] === 'string' && !(OD && t === 'kombo')) o[t] = k[t]; return o; }, // kombo izi rakibe gönderilmez
    gorunumAl: function (ids) { return EKO.gorunum(save, ids || {}); },
    enYuksek: function () { return siradakiBolum() - 1; },
    altin: function () { var A = EKO.altinKayit(save, todayKey()); return { bakiye: A.bakiye, kazanilan: A.kazanilan || 0, bugun: A.bugun, tavan: EKO.ALTIN.tavan, giris: EKO.ALTIN.giris, kazanc: EKO.ALTIN.kazanc, hediyeVerildi: !!A.hediye, hediye: EKO.ALTIN.hediye, eksik: EKO.altinEksik(save) }; },
    acilisSatir: function (f) { acilisSatirF = f; }, // v0.99.41: menü, Hikâye sonuç kartına açılış yolu satırını verir
    altinHediye: function () { var n = EKO.altinHediye(save); if (n) persist(); return n; },
    // skor tablosu (v0.73): bugünün ve bu haftanın tahta adı, bitişe kalan süre
    tahtalar: function () { return { gunluk: 'g-' + todayKey(), haftalik: 'h-' + haftaKey(), haftaKalan: kalanYazi(msHaftaSonu()), gunKalan: kalanYazi(864e5 - (Date.now() + GUN_KAYMA) % 864e5) }; },
    onlineAcik: function () { return !!(ONLINE && ONLINE.acik()); },
    startLevel: function (n) { ac(); startLevel(acikMi(n) ? n : (sarnicMi(n) && sarnicAcik() ? yolSiradaki('sarnic') : siradakiBolum())); },
    startYuzDeneme: function (i, tur) { ac(); startYuzDeneme(i, tur); }, // v0.99.45: ?deneme=yuzen (Sarnıç Aşama 1); v0.99.46: tur 'makara' → ?deneme=tasiyici
    startHikaye: function (n) { ac(); startHikaye(acikMi(n) ? n : siradakiBolum()); },
    acikMi: acikMi,
    pilot: function () { return PILOT ? { kapi: PILOT.KAPI, eksik: pilotKapiEksik(PILOT.KAPI.bolum), yildiz: pilotYildiz(), eksikler: pilotEksikler() } : null; }, // v0.99.92: ilk bölge pilotu (harita kilidi, bölüm sayfası)
    ffToplam: ffToplam,
    startEndless: function () { ac(); startEndless(true); }, // v0.64: serbest Sonsuz kalktı; eski bağlantılar Günlük Kuyu'ya
    siradaki: siradakiBolum, hikayeBitti: hikayeBitti,
    // v0.99.51 iki yol (Kuyu ve Sarnıç)
    sarnicYayin: function () { return SARNIC_YAYIN; }, sarnicAcik: sarnicAcik, sarnicMi: sarnicMi, sarnicKisim: sarnicKisim, sarnicKisimlar: SARNIC_KISIM,
    sarnicIlk: SARNIC_ILK, sarnicSon: SARNIC_SON, sarnicKapi: SARNIC_KAPI, etkinYol: etkinYol, yolSec: yolSec, yolSiradaki: yolSiradaki, yolBitti: yolBitti,
    yolAralik: yolAralik, yolOf: yolOf, ikiYolAcik: ikiYolAcik, siradakiOyna: siradakiOyna,
    hakDurum: function (tur) { return EKO.hakDurum(save, tur, todayKey(), haftaKey()); }, // v0.99.32: iki tür de günün anahtarıyla
    hakVideo: function (tur) { var r = EKO.hakVideo(save, tur, todayKey(), haftaKey()); persist(); return r; },
    gecmis: function () { return save.gecmis || { gunluk: {}, haftalik: {} }; },
    startDaily: function () { ac(); if (SARKIT_DENEME) startEndless(false, false, null, true); else startEndless(true); },
    startWeekly: function () { ac(); startEndless(false, true); },
    startMeydan: function (m) { ac(); startEndless(false, false, m); },
    // Yedek (v0.55): ilerleme tek bir metin kodu olarak dışa verilir; başka cihazda ya da tarayıcı verisi silinince geri yüklenir
    yedekAl: function () { return 'KUYU1.' + btoa(unescape(encodeURIComponent(JSON.stringify(save)))); },
    yedekYukle: function (kod, bak) { // bak: kayda yazmadan yalnız denetler (v0.99.139, onaydan önce)
      try {
        var p = String(kod || '').trim();
        if (p.indexOf('KUYU1.') !== 0) return false;
        var o = JSON.parse(decodeURIComponent(escape(atob(p.slice(6)))));
        if (!o || typeof o !== 'object' || Array.isArray(o) || typeof o.best !== 'object' || !o.best) return false;
        if (!bak) localStorage.setItem(KEY, JSON.stringify(o));
        return true;
      } catch (e) { return false; }
    },
    dailyInfo: dailyInfo,
    haftalikInfo: haftalikInfo,
    // yeni hafta başladıysa geçen haftanın lig ödülünü öder; ödenen varsa { ligAd, puan, odul } döner
    haftalikKapat: function () { var r = EKO.haftalikKapat(save, haftaKey()); if (r) persist(); return r; },
    gorevler: function () { return GOREV.daily(save, todayKey()); },
    gorevAl: function (i, kat) { var r = GOREV.claim(save, i, kat); if (r) EKO.kazan(save, r); persist(); return r; },
    cuzdan: function () { return save.cuzdan; },
    giris: function () { return EKO.girisDurum(save, todayKey()); },
    girisAl: function (kat) { var r = EKO.girisAl(save, todayKey(), kat); persist(); return r; },
    // v0.96: kutu (Market'te 3 video, günde 2; günlük girişin 7. günü), video ile ateşböceği, ad değiştirme hakkı
    girisKutuMu: function () { return EKO.girisKutuMu(save, todayKey()); },
    girisKutuAl: function () { var r = EKO.girisKutuAl(save, todayKey()); GORUNUM = null; persist(); return r; },
    kutuDurum: function () { return EKO.kutuDurum(save, todayKey()); },
    vitrinBugun: function () { return EKO.marketDurum(save).gorulen === todayKey(); }, // v0.99.7: Bugün listesi
    kutuVideo: function () { var r = EKO.kutuVideo(save, todayKey()); persist(); return r; },
    kutuAc: function () { var r = EKO.kutuAc(save, todayKey(), 'market'); GORUNUM = null; persist(); return r; },
    videoAtesDurum: function () { return EKO.videoAtesDurum(save, todayKey()); },
    videoAtesAl: function () { var r = EKO.videoAtesAl(save, todayKey()); persist(); return r; },
    isimDurum: function () { return EKO.isimDurum(save); },
    isimVideo: function () { var r = EKO.isimVideo(save); persist(); return r; },
    isimHakki: function (yol) { var r = EKO.isimHakki(save, yol); persist(); return r; },
    satinAl: function (id) { var r = EKO.satinAl(save, id, { gun: todayKey(), hafta: haftaKey() }); GORUNUM = null; persist(); return r; },
    // Market (v0.77): günün vitrini, haftanın ürünü, bugünkü fiyat, video indirimi
    vitrin: function () { return EKO.vitrin(todayKey()); },
    haftaUrun: function () { return EKO.haftalikUrun(haftaKey()); },
    fiyat: function (id) { return EKO.fiyatBugun(save, id, todayKey()); },
    satista: function (id) { return EKO.satista(id, haftaKey()); },
    vitrinVideo: function () { var v = EKO.vitrinVideo(save, todayKey()); persist(); return v; },
    vitrinIndirimde: function (id) { return EKO.marketDurum(save).video[todayKey()] === id; },
    vitrinGordu: function () { EKO.vitrinGordu(save, todayKey()); persist(); },
    vitrinYeni: function () { return EKO.marketDurum(save).gorulen !== todayKey() && EKO.yeniVarMi(save, todayKey(), haftaKey()); }, // alt menü: Market'e bugün girilmedi ve yeni ürün var
    // v0.97: yeni ürün rozetleri (js/ekonomi.js → urunYeniMi)
    urunYeni: function (id) { return EKO.urunYeniMi(save, id, todayKey(), haftaKey()); },
    urunGordu: function (id) { var once = EKO.urunYeniMi(save, id, todayKey(), haftaKey()); EKO.urunGordu(save, id, todayKey(), haftaKey()); if (once) persist(); },
    sekmeYeni: function (tur) { return EKO.sekmeYeniMi(save, tur, todayKey(), haftaKey()); },
    sekmeGordu: function (tur) { EKO.sekmeGordu(save, tur, todayKey(), haftaKey()); persist(); },
    yeniVar: function (yer) { return EKO.yeniVarMi(save, todayKey(), haftaKey(), yer); },
    kusan: function (id) { var r = EKO.kusan(save, id); GORUNUM = null; persist(); return r; },
    odulBirak: function (tur) { if (!OD) return; OD.birak(save, tur); GORUNUM = null; persist(); }, odulRank: odulRank, odulHesap: odulHesap, portre: portre, // v0.99.118 (Görev 45)
    gorunum: function () { return look(); },
    korCiz: function (c, x, y, r, t, r1, r2, sade) { korCiz(c, x, y, r, t, r1, r2, sade); },
    // v0.76: seçili (ya da ek ile değiştirilmiş) görünümle kahramanın tamamı; ek: { tur: id } önizleme
    kahramanCiz: function (c, x, y, r, t, L, bak, katman, s) { if (KK) KK.ciz(c, x, y, r, t, L || look(), bak, katman, s); else korCiz(c, x, y, r, t, (L || look()).govde, (L || look()).govde2); },
    gorunumIle: function (ek) { return EKO.gorunum(save, ek); },
    renk: renk,
    kancaCiz: kancaCiz,
    alevCiz: alevCiz,
    gorevBekleyen: function () { return GOREV.unclaimed(save, todayKey()); },
    basarimlar: function () { return GOREV.achList(save); },
    yeniGune: msToNextDay,
    pause: function () { paused = true; },
    save: function () { return save; }, kayitKilit: function (k) { kayitKilitli = !!k; },
    persist: persist,
    levelDef: levelDef,
    bolumSayi: BOLUM_SAYI, kisaSayi: KISA_SAYI, bolgeAraliklari: BOLGE_ARALIK, bolgeAraligi: bolgeAraligi,
    finalMi: function (n) { return FINAL_YENI[n] != null; },
    yildiz: yildiz, yildizHtml: yildizHtml, yildizIpucu: yildizIpucu, madalyaIkon: ICON,
    toggleMuzik: function () { return muzikDegis(); },
    muzikAcik: muzikAcik,
    muzikSahne: function (s) { MZ.sahne(s); MZ.kis(false); },
    toggleMute: function () { save.mute = !save.mute; persist(); setMuteIcon(); return save.mute; },
    resetIntros: function () { save.seen = {}; persist(); },
    // Çıra'nın yolu (Profil): açılan bölgelerin hikâyesi; Taş Kuyu baştan açık
    hikaye: function () {
      var gor = save.bolgeler || {};
      return BOLGELER.slice(0, SARNIC_YAYIN ? BOLGELER.length : KUYU1_BOLGE).map(function (B, i) {
        var notlar = (NOT ? NOT.NOTLAR : []).filter(function (n) { return n.bolge === i; })
          .map(function (n) { return { no: n.no, bolum: n.bolum, metin: notBulundu(n.no) ? n.metin : null }; });
        return { ad: B.ad, metin: B.hikaye, acik: i === 0 || !!gor[B.id], ilkBolum: BOLGE_ILK[i], isik: B.isik, notlar: notlar,
          son: finalGoruldu(i) ? B.final : null, ikinci: save.ikinci && save.ikinci[B.id] ? B.ikinci : null };
      });
    },
    i10: I10, kraliceBolum: kraliceBolum, kraliceVar: function (n) { return !!levelDef(n).kralice; },
    bolgeAdi: function (n) { var d = levelDef(n); return BOLGELER[d.bolge || 0].ad + (d.ikinci ? ' · ikinci yolculuk' : ''); },
    istatOzet: function () { return IST.ozet(save); },
    istatSifirla: function () { IST.sifirla(save); persist(); },
    toggleBuyukYazi: function () { save.buyukYazi = !save.buyukYazi; persist(); return save.buyukYazi; },
    // Kuyunun ışığı: ömür boyu kazanılan ateşböceği (harcamak söndürmez) menüdeki kuyuyu kalıcı aydınlatır
    isik: function () {
      var ESIK = EKO.ISIK, n = (save.cuzdan && save.cuzdan.kazanilan) || 0, sv = EKO.isikSeviye(save);
      var son = sv + 1 >= ESIK.length, sira = EKO.isikSiradaki(save);
      // odul: bu seviyede açılan görünüm; siradaki: bir sonraki ışık ödülü (v0.53 ışık yolu)
      return { seviye: sv, en: ESIK.length - 1, toplam: n, alt: ESIK[sv], ust: son ? null : ESIK[sv + 1], gorulen: save.isikGorulen || 0,
        odul: EKO.KATALOG.filter(function (it) { return it.isik === sv; })[0] || null, siradaki: sira };
    },
    isikGordu: function (sv) { save.isikGorulen = sv; persist(); },
    toggleHayalet: function () { save.hayalet = !hayaletAcik(); persist(); return hayaletAcik(); },
    hayaletAcik: function () { return hayaletAcik(); },
    toggleNisan: function () { save.nisan = save.nisan === false; persist(); return save.nisan; }, // v0.99.91: Ayarlar → Nişan çizgisi (kayıtta save.nisan, varsayılan açık)
    nisanAyar: function () { return save.nisan !== false; },
    // v0.78: menü düğmesine basınca ses ve hafif titreşim (efekt sesi ve titreşim ayarlarına uyar)
    dokunus: function (ana, el) { ac(); var h = window.KuyuTakim && window.KuyuTakim.his; if (!(h && h.dokun(el, ana))) { if (ana) SFX.dokunAna(); else SFX.dokun(); } buzz(ana ? 12 : 6); }, // v0.99.160: h yalnız ?takim=1 (js/takim-his.js)
    sesYolu: function () { return save.mute ? null : ac(); }, titre: function (n) { buzz(n); }, // yalnız takim-his.js: tek ses kabı
    toggleHaptics: function () { save.haptics = save.haptics === false; persist(); if (save.haptics) buzz(20); return save.haptics; },
    unlockAudio: function () { ac(); },
    pause: function () { pauseGame(); },
    askiCiraCiz: askiCiraCiz, // v0.99.68: arkadaş odası "kuruluyor" perdesi de aynı halatı çizer (arkadas.js)
    kosuKartAcik: function () { return introOpen; }, // v0.99.67: koşu başı kartı açıkken hikâye etiketi bekler (screens.js)
    resume: function () { resumeGame(); },
    // Android geri tuşu (v0.80): oyun ekranında Escape ile aynı sıra; işlendiyse true
    geri: function () {
      if ($('oyunEkrani').hidden) return false;
      if (sk.acik) { sonmeKartKapat(true); return true; } // v0.99.66: geri tuşu kartı kapatır, bölüm baştan
      if (introOpen) { closeIntro(false); return true; }
      if (soru.acik) { soruYanit('atla', true); return true; } // v0.99.86: geri tuşu Atla
      if (pauseOpen) { if (!$('durAyar').hidden) durAyarGoster(false); else resumeGame(); return true; }
      if (mode === 'kapisma' && kap && !resultShown) { $('menuBtn').onclick(); return true; } // v0.99.35: maç öncesi vazgeç, maçta çık sorusu
      if (sim && sim.status === 'play' && !paused && $('katman').hidden) { pauseGame(); return true; }
      if (resultShown && mode === 'level') { soruAraya(goHome); return true; } // v0.99.86: sonuç kartından çıkarken soru
      goHome(); return true;
    },
    sfx: SFX
  };
  // Kanca 2'de yedek gerçek kayıttan alınır (deneme kaydı yedek koduyla gerçek kayda taşınmasın)
  if (K2D) (function () {
    var al = window.KuyuGame.yedekAl;
    window.KuyuGame.yedekAl = function () { var asil = null; try { asil = localStorage.getItem(ASIL_KEY); } catch (e) {} return asil ? 'KUYU1.' + btoa(unescape(encodeURIComponent(asil))) : al(); };
  })();

  requestAnimationFrame(frame);
})();
