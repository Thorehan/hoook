/* Hoook · Kapışma (İstişare 11, Törehan 05/12/2026): 1v1 saf paralel maç. İki oyuncu aynı kuyuda, AYRI sim'lerde tırmanır;
   birbirine dokunamaz. Rakip bir "rakip kaynağı"nın arkasındadır (şimdi bot, Görev 5'te ağ): oyun rakibi yalnız konum
   akışından çizer, sonuç sim zamanına göre belirlenir, oyuncunun dokunuş günlüğü tutulur (ileride sunucu doğrulaması).
   Üç mod: Yarış (ilk tepeye varan), 30 Saniye (en yüksek anlık yukarı hız), Sudan Kaç (son hayatta kalan).
   DOM bilmez; Node'da da çalışır (tools/kapisma-olcum.js). Tarayıcıda window.KuyuKapisma. */
(function (root) {
  'use strict';
  var E = (root && root.KuyuEngine) || (typeof require === 'function' ? require('./engine.js') : null);
  var G = (root && root.KuyuGen) || (typeof require === 'function' ? require('./gen.js') : null);
  var AG = (root && root.KuyuKapismaAg) || (typeof require === 'function' ? require('./kapisma-ag.js') : null);
  var YR = (root && root.KuyuYaris) || (typeof require === 'function' ? require('./yaris.js') : null); // v0.99.110: tırmanma yarışı (?yaris=2)
  var KY = (root && root.KuyuKayit) || (typeof require === 'function' ? require('./kayit.js') : null); // v0.99.134: canlı tırmanmanın dokunuş kaydı (Görev 53)
  var C = E.CFG, DT = C.DT;

  var MODLAR = ['yaris', 'otuz', 'su'];
  // Mod ayarları (ölçüm: node tools/kapisma-olcum.js). Süreler sim saniyesi; uzunluklar birim (20 birim = 1 m).
  var AYAR = {
    yaris: { bitisM: 500, dusus: 520, donus: 1.0, enCok: 150 },              // Günlük gibi 500 m; Orta bot ~35 sn (hedef 30–40)
    otuz: { sure: 30, maxV: 2600, dusus: 520, donus: 1.0, esik: 0 },         // hız tavanı bu modda yüksek; esik: bu kadar yakın hız berabere (yüksekte olan kazanır)
    // Sudan Kaç: su başlangıç uzaklığı (suBas birim), ilk hızı (suHiz0 birim/sn), kaç sn'de iki kat (suIki). v0.99.34 (Törehan 05/12):
    // takvim maçın kademesine göre (bot döneminde bot kademesi; canlıda iki oyuncudan ZAYIF olanın gizli güç kademesi, Görev 3;
    // Fable 05/12: güç farkında zayıf olan ilk saniyelerde sönmesin, güçlü olan daha uzun dayanarak kazansın).
    // İki oyuncuya yine aynı su, yine yalnız sim zamanına bağlı. Hedef: eşit güçte iki oyuncu ~30–45 sn, baskı ilk ~8 sn'de.
    // Eşit kademe maç süresi (ölçüm): Acemi ~41, Orta ~35, İyi ~43, Usta ~42, Efsane ~43 sn. Kademesiz (varsayılan) Orta'nınki.
    // v0.99.110 (Görev 38, docs/yaris.md): tırmanma yarışı denemesi, tek başına (MODLAR'da yok; çark ve ağ görmez). Kuyu js/yaris.js'ten.
    tirman: { dusus: 520, donus: 1.0, enCok: 300 }, // 300 sn: yavaş oyuncu da bitişi görsün (Fable 21/12)
    su: { suBas: 60, suHiz0: 120, suIki: 16, suTavan: 3000, enCok: 180,
      takvim: [[60, 90, 16], [60, 120, 16], [100, 280, 20], [100, 600, 40], [100, 720, 60]], // [suBas, suHiz0, suIki] Acemi … Efsane
      // v0.99.69 (Görev 11b, Törehan 08/12: ortak su kalır, yalnız hızlanır): telefonda karşılaştırma için deneme takvimleri, yalnız bot maçlarında
      // (?su=a | ?su=a2; canlı ve oda bugünkü kuralla). rampa: ilk rampa sn hız doğrusal artar. Ölçüm: docs/su-hizi-inceleme.md §8, tools/su-olcum.js
      deneme: { a: { takvim: [[200, 160, 30], [200, 175, 30], [200, 420, 30], [200, 540, 30], [200, 580, 30]] },
        a2: { takvim: [[160, 192, 50], [160, 216, 50], [160, 528, 50], [160, 672, 50], [160, 720, 50]], rampa: 2 } } } // a2: 8 m aşağıdan, ilk 2 sn rampa, kademe tırmanışının ~%80'i, 50 sn'de iki kat
  };
  // Kademe (0–4, kesirli olabilir: en yakına yuvarlanır) için su takvimi; kademe yoksa varsayılan alanlar
  // deneme ('a' | 'a2', v0.99.69): AYAR.su.deneme takvimi; kademe yoksa Orta (1) satırı
  function suTakvim(kademe, deneme) {
    var A = AYAR.su, D = deneme && A.deneme && A.deneme[deneme];
    if (D) { var d = D.takvim[Math.max(0, Math.min(D.takvim.length - 1, Math.round(kademe == null ? 1 : kademe)))], T = { suBas: d[0], suHiz0: d[1], suIki: d[2], suTavan: A.suTavan, deneme: deneme }; if (D.rampa) T.rampa = D.rampa; return T; }
    var k = kademe == null || !A.takvim ? null : A.takvim[Math.max(0, Math.min(A.takvim.length - 1, Math.round(kademe)))];
    return k ? { suBas: k[0], suHiz0: k[1], suIki: k[2], suTavan: A.suTavan } : { suBas: A.suBas, suHiz0: A.suHiz0, suIki: A.suIki, suTavan: A.suTavan };
  }
  // Parkurda yalnız oyuncunun Hikâye'de öğrendiği türler (gen ayarıyla açılanlar): kor 20., çark 50., akıntı 69. bölümde
  // Halka türünün Hikâye'de öğretildiği bölüm (v0.99.33: hız, yay, rüzgâr kapısı, sarkaç, geçit, fırlatma yolu da; Törehan
  // 05/12: sıradan 5. bölümde açıldığı için oyuncu öğrenmediği halkayla karşılaşmamalı)
  var OGRENME = { hiz: 10, kor: 20, yay: 22, kapi: 25, sarkac: 28, gecit: 37, dal: 41, cark: 50, akinti: 69 };
  // v0.99.53 (Sarnıç, plan §6, Fable 06/12): makara Yarış ve 30 Saniye'de; Sudan Kaç'a girmez.
  // v0.99.57 (docs/makara-hikaye.md): Hikâye'de öğretildiği bölüm (34) geçilince; deneme aralığı 'ara' düğüm (yan makarayla).
  // Bayrak arkasında (MAKARA.acik, oyunda MAKARA_YAYIN): kapalıyken türler ve parkurlar bugünkü gibi.
  var MAKARA = { acik: true, bolum: 34, ara: 10 }; // v0.99.59: açık (oyunda game.js MAKARA_YAYIN ile, ?makara=0 kapatır)
  // v0.99.54 (Törehan 07/12, Fable C): 30 Saniye'de yeni kazanma kuralı, puan = en yüksek hız (m/sn) + yükseklik (m) ÷ bol.
  // v0.99.55 (Törehan onayı 07/12): bot maçlarında (sıradan, ranked) varsayılan; ?otuz=eski (Node OTUZ_ESKI=1) eski hız kuralı.
  // Ağ (arkadaş odası) maçlarında kazananı sunucu odanın kuralıyla verir (kapisma-ag.js agKarar, protokol 2; docs/otuz-puan.md).
  // Puan eşitse yüksek hız, o da eşitse berabere.
  var OTUZ = { acik: true, bol: 3 };
  function otuzPuan(d) { return Math.round((d.maxVy || 0) / 20 + (d.m || 0) / OTUZ.bol); }
  // v0.99.88 (Görev 25 B, docs/fark-kapanmasi.md): fark kapanması DENEMESİ, yalnız çevrimdışı bot maçlarında (?fark=1|2, Sıradan).
  // Gerideki tarafın ustalık itişleri (TAM, alev, çark, makara itişi: motorun 'itis' olayı; hız halkası 'boost'; yay) çarpanla
  // güçlenir: 1 + min(tavan, fark / F). Fark yoksa (öndeyse ya da eşitse) etkisiz; ustalık yapmayan hiçbir şey kazanmaz.
  // İp çekme hızı (CFG.REEL) ve hız tavanı (MAXV, 30 Saniye'de def.maxV) aynı: ek itiş tavana takılırsa boşa gider.
  // Fark: Yarış ve Sudan Kaç'ta yükseklik (m), 30 Saniye'de puan × OTUZ.bol (m karşılığı). Motor (engine.js) değişmedi: ek hız
  // olaydan sonraki adımda bu dosyada eklenir. Rastgele sayı çekmez. Ağ maçlarında (canlı, oda) Mac bunu yok sayar.
  // modlar: önerildiği modlar (30 Saniye'de etkisi ölçülemedi); ölçüm aracının verdiği nesnede modlar yoksa her mod
  var FARK = { 1: { tavan: 0.15, F: 100, modlar: ['yaris', 'su'] }, 2: { tavan: 0.22, F: 100, modlar: ['yaris', 'su'] } }; // öneri 1 (tools/fark-olcum.js; docs/fark-kapanmasi.md)
  function farkCarpan(P, geri) { return P && geri > 0 ? 1 + Math.min(P.tavan, geri / P.F) : 1; }
  function acikTurler(enYuksek) { var n = enYuksek == null ? 999 : enYuksek, o = {}; for (var k in OGRENME) o[k] = n >= OGRENME[k]; if (MAKARA.acik) o.makara = n >= MAKARA.bolum; return o; }

  // Botla önceden elenmiş tohum havuzu (tools/kapisma-olcum.js HAVUZ=1 ile üretilir). Boşsa tohum serbest.
  // v0.99.59 AYAR'ıyla üretildi (tüm halka türleri ve makara açık); yarış ve otuz tohumları makaralı ve makarasız parkurda
  // ikisinde de geçer (makaraya henüz açılmamış oyuncu aynı tohumu makarasız oynar). AYAR değişirse yeniden üretilir.
  var HAVUZ = {
    yaris: [4096,2654439857,1013908322,3668344083,2027812548,387281013,3041716774,1401185239,4055621000,2415089465,774557930,3428993691,1788462156,147930621,2802366382,1161834847,3816270608,2175739073,535207538,3189643299,1549111764,4203547525,922484455,3576920216,1936388681,295857146,2950292907,1309761372,3964197133,2323665598,683134063,3337569824,1697038289,56506754,2710942515,1070410980,3724846741,2084315206,443783671,3098219432,1457687897,4112123658,2471592123,831060588,3485496349,1844964814,204433279,2858869040,1218337505,3872773266,2232241731,591710196,3246145957,1605614422,4260050183,2619518648,978987113,3633422874,1992891339,352359804,3006795565,1366264030,4020699791,2380168256],
    otuz: [4096,2654439857,3668344083,2027812548,387281013,3041716774,4055621000,774557930,1788462156,147930621,2802366382,2175739073,535207538,3189643299,2950292907,1309761372,683134063,1697038289,2710942515,1070410980,2084315206,443783671,1457687897,4112123658,2471592123,3485496349,1844964814,2858869040,1218337505,3872773266,2232241731,4260050183,1992891339,3006795565,1366264030,4020699791,739636721,3394072482,1753540947,113009412,1126913638,3781349399,2140817864,500286329,2528094781,3541999007,260935937,3929275924,2288744389,648212854,3302648615,1662117080,21585545,3689925532,2049393997,408862462,3063298223,4077202449,2436670914,796139379,3450575140,1810043605,2823947831,3837852057],
    su: [4096,2654439857,1013908322,3668344083,2027812548,387281013,3041716774,1401185239,4055621000,2415089465,774557930,3428993691,1788462156,147930621,2802366382,1161834847,3816270608,2175739073,535207538,3189643299,1549111764,4203547525,2563015990,922484455,3576920216,1936388681,295857146,2950292907,1309761372,3964197133,2323665598,683134063,3337569824,1697038289,56506754,2710942515,1070410980,3724846741,2084315206,443783671,3098219432,1457687897,4112123658,2471592123,831060588,1844964814,204433279,2858869040,1218337505,3872773266,2232241731,591710196,3246145957,1605614422,4260050183,2619518648,978987113,3633422874,1992891339,352359804,3006795565,1366264030,4020699791,2380168256]
  };

  function rng(seed) { var x = (seed >>> 0) || 1; return function () { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; }; }
  function karistir(a) { var h = 2166136261 >>> 0; for (var i = 0; i < a.length; i++) { h ^= a.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h; }

  // ---------- parkur ----------
  // firlat (v0.99.72, Görev 15 deneme; yalnız bot maçı): iki tarafın parkuruna aynı fırlatma adayı (adil: aynı fizik)
  // boy (v0.99.111, yalnız tırmanma; canlı maçta odanın uzunluğu, m): verilmezse yerel varsayılan (?boy= dahil)
  function parkur(mod, tohum, acik, suT, firlat, boy) {
    var A = AYAR[mod];
    if (mod === 'tirman') { var dy = YR.kuyu(tohum >>> 0, boy ? { hedefBoy: boy * 20 } : null); dy.kapisma = mod; return dy; }
    acik = acik || acikTurler();
    var kapali = {}; ['hiz', 'yay', 'kapi', 'sarkac', 'gecit', 'dal'].forEach(function (k) { kapali[k] = acik[k] === false; });
    var d = G.createEndless(tohum >>> 0, null, { kor: acik.kor, cark: acik.cark, akinti: acik.akinti, kapisma: true, kapali: kapali, makara: !!acik.makara && mod !== 'su', makaraAra: MAKARA.ara });
    d.kapisma = mod; d.id = 'kapisma';
    if (firlat) d.firlat = firlat;
    if (mod === 'otuz' && acik.makara) d.itisTek = true; // makara itişi ile alev itişi toplanmaz
    d.suTakip = null; d.water = 0; d.waterSpeed = null; d.gucler = null;
    if (mod === 'yaris') { d.bitisM = A.bitisM; d.dusus = A.dusus; }
    else if (mod === 'otuz') { d.maxV = A.maxV; d.dusus = A.dusus; }
    else if (mod === 'su') {
      // iki tarafa AYNI su: yüksekliği yalnız sim zamanına bağlı (Taraf.suAdim yazar); motorun kendi su hızı 0, sonsuz mod yaklaştırması etkisiz
      d.waterStart = (suT || suTakvim()).suBas;
      d.waterSpeed = function () { return 0; };
    }
    return d;
  }

  // ---------- bir tarafın (oyuncu ya da bot) sim'i: mod kuralları ve ölçüler ----------
  function Taraf(mod, def, suT) {
    this.mod = mod; this.suT = suT || suTakvim(); this.s = E.createSim(def); this.olumT = null; this.maxVy = 0; this.bitti = false; this.sondu = false;
    this.donus = 0; this.evi = 0; this.sonHizT = -9; this.maxHizdan = false; // 30 Saniye ölçümü: en yüksek hız hız halkasından mı
    if (mod === 'su') { this.su0 = this.s.water; this.suD = 0; this.s.waterFrom = 0; } // su ilk kancayı beklemez: maç başında başlar
  }
  // Sudan Kaç suyu: WATER_GRACE sonra suHiz0'dan başlar, her suIki saniyede ikiye katlanır (suTavan'a dek)
  // rampa (yalnız deneme a2): ilk rampa sn hız 0'dan doğrusal artar; rampasız takvimde hesap bugünküyle birebir aynı
  function suHizi(t, T) { var A = T || suTakvim(), sec = t - C.WATER_GRACE; return sec <= 0 ? 0 : A.rampa ? Math.min(A.suTavan, A.suHiz0 * Math.min(1, sec / A.rampa) * Math.pow(2, sec / A.suIki)) : Math.min(A.suTavan, A.suHiz0 * Math.pow(2, sec / A.suIki)); }
  Taraf.prototype.suAdim = function () { this.suD += suHizi(this.s.t, this.suT) * DT; this.s.water = this.su0 - this.suD; };
  // Bir DT adımı: canlıysa motor adımı; Yarış ve 30 Saniye'de düşünce ~1 sn sonra son tutunduğu halkaya döner (sim zamanı akar)
  // Fark kapanması denemesi (yalnız farkK > 1 iken; yoksa hiçbir şey yapmaz): son adımdan beri gelen ustalık itişlerine ek hız.
  // 'itis' ve 'boost' yukarı (motordaki gibi py'ye), yay okun yönüne (o anki hız ölçeklenir). Sayaç: farkEk (ölçüm).
  Taraf.prototype.farkItis = function () {
    var s = this.s, ev = s.events, p = s.p, k = this.farkK - 1;
    if (this.fki == null || ev.length < this.fki) this.fki = ev.length;
    for (; this.fki < ev.length; this.fki++) {
      var e = ev[this.fki];
      if (e.type === 'itis') { p.py += e.guc * k * DT; this.farkEk = (this.farkEk || 0) + 1; }
      else if (e.type === 'boost') { p.py += C.BOOST * k * DT; this.farkEk = (this.farkEk || 0) + 1; }
      else if (e.type === 'yay') { p.px -= (p.x - p.px) * k; p.py -= (p.y - p.py) * k; this.farkEk = (this.farkEk || 0) + 1; }
    }
  };
  Taraf.prototype.adim = function () {
    var s = this.s, A = AYAR[this.mod];
    if (this.bitti) return;
    if (this.farkK != null) { if (this.farkK > 1 && s.status === 'play') this.farkItis(); else this.fki = s.events.length; } // v0.99.88 deneme
    if (s.status === 'play') {
      if (this.mod === 'su') this.suAdim();
      E.step(s);
      if (this.mod === 'su') s.water = this.su0 - this.suD;
      // son tutunulan güvenli halka (motor bunu yalnız izleyen suda tutar; düşüşte buraya dönülür)
      var r = s.rope;
      if (r && r.kind === 'anchor' && !(r.ref && (r.ref.yay != null || r.ref.gecit || r.ref.cikis || r.ref.cark))) this.son = { x: r.x, y: r.y, ref: r.ref, hedef: r.target };
      var ev = s.events; if (ev.length < this.evi) this.evi = 0;
      for (; this.evi < ev.length; this.evi++) if (ev[this.evi].type === 'boost') this.sonHizT = s.t;
      if (s.status === 'play') { var vy = (s.p.py - s.p.y) / DT; if (vy > this.maxVy) { this.maxVy = vy; this.maxHizdan = s.t - this.sonHizT < 0.6; } } // yalnız YUKARI hız
    } else if (s.status === 'dead') {
      if (this.mod === 'su') { this.sondu = true; this.bitti = true; return; }
      if (this.olumT == null) this.olumT = s.t;
      s.t += DT; // sim zamanı akar: düşüş zaman kaybettirir
      if (s.t - this.olumT >= A.donus) {
        this.olumT = null;
        if (this.son) s.sonGuvenli = this.son;
        if (E.dirilt(s)) { s.dusTop = s.p.y; this.donus++; } else { this.sondu = true; this.bitti = true; }
      }
    } else if (s.status === 'won') { this.bitti = true; }
  };
  Taraf.prototype.durum = function () {
    var s = this.s, r = s.rope, h = s.hook;
    return { x: s.p.x, y: s.p.y, ip: r && r.kind === 'anchor' ? { x: r.x, y: r.y } : h ? { x: h.x, y: h.y } : null,
      t: s.t, m: E.meters(s), maxVy: this.maxVy, maxHizdan: this.maxHizdan, status: s.status, bitisT: s.bitisT, sondu: this.sondu, donus: this.donus,
      akis: s.firlat && s.firlat.akisHedef ? Math.round((s.maxCombo || 0) / s.firlat.akisHedef) : s.maxCombo || 0, tam: s.tam || 0, kanca: s.hooks || 0, bos: Math.max(0, (s.shots || 0) - (s.hooks || 0)) }; // v0.99.36: özel görev ölçüleri (v0.99.72: fırlatma denemesinde akış, hedef çarpanıyla küçülür)
  };

  // ---------- bot ----------
  // Güç kademeleri (temkinli → akış); hata: yanlış taraf ya da geç kalma olasılığı (tools/hata.js modeli), tepki: insan gecikmesi.
  var GUCLER = [
    { ad: 'Acemi', tarz: 'temkinli', hata: 0.10, tepki: 0.26, makara: 0.25 },
    { ad: 'Orta', tarz: 'temkinli', hata: 0.04, tepki: 0.18, makara: 0.5 },
    { ad: 'İyi', tarz: 'akis', birak: 35, hata: 0.06, tepki: 0.14, makara: 0.7 },
    { ad: 'Usta', tarz: 'akis', birak: 60, hata: 0.03, tepki: 0.10, makara: 0.85 },
    { ad: 'Efsane', tarz: 'akis', birak: 90, hata: 0.015, tepki: 0.07, makara: 0.95 }
  ];
  // Ölçüm için ek tarzlar (oyunda yok): sırayla sol-sağ basan (spam) ve hep aynı tarafa basan (tek)
  var TEST_TARZ = { spam: { ad: 'Spam', tarz: 'spam' }, tek: { ad: 'Tek taraf', tarz: 'tek' } };
  function iyiTaraf(s) {
    var L = E.aim(s, 0.25), R = E.aim(s, 0.75), y = function (a) { return (a.bekle || a).y; }, ok = function (a) { return (a.kind !== 'none' && !a.miss) || a.bekle; };
    return ok(L) && ok(R) ? (y(L) <= y(R) ? 0.25 : 0.75) : ok(L) ? 0.25 : ok(R) ? 0.75 : null;
  }
  function Bot(guc, tohum) {
    this.g = typeof guc === 'object' ? guc : GUCLER[Math.max(0, Math.min(GUCLER.length - 1, guc | 0))];
    this.r = rng(tohum); this.durum = 'karar'; this.t0 = 0; this.bekleT = 0; this.bekS = 0; this.L = 60; this.k = 0;
  }
  // Kanca 2: kararı verilmiş basış (yalnız anahtar açıkken)
  Bot.prototype.bas = function (s, a) {
    if (this.g.tarz === 'temkinli' && !a.miss) E.release(s);
    E.press(s, a.x, a.y, { keep: !!a.miss, rescue: !!a.rescue, f: a.f });
    this.durum = 'atis'; this.t0 = s.t;
  };
  // Motor adımından önce çağrılır: karar → atış → asılı (akış: erken bırak; temkinli: sarılınca sıradakine)
  Bot.prototype.adim = function (s) {
    var g = this.g, t = s.t;
    if (s.status !== 'play') { this.durum = 'karar'; this.bekleT = t + 0.3; return; }
    if (t < this.bekleT) return;
    if (g.tarz === 'spam' || g.tarz === 'tek') {
      if (this.durum === 'basili') { E.release(s); this.durum = 'karar'; this.bekleT = t + 0.1 + (this.r() * 2 - 1) * 0.05; return; }
      var f0 = g.tarz === 'tek' ? 0.75 : (this.k++ % 2 ? 0.75 : 0.25), a0 = this.bekA || E.aim(s, f0);
      if (a0.k2 && a0.bekle) { this.bekA = a0; a0 = E.k2Bekle(s, a0); if (!a0) { this.k -= g.tarz === 'tek' ? 0 : 1; return; } this.bekA = null; } // Kanca 2
      E.press(s, a0.x, a0.y, { keep: !!a0.miss, f: a0.f }); this.durum = 'basili'; this.bekleT = t + 0.15 + (this.r() * 2 - 1) * 0.05; return;
    }
    if (this.bekA) { // Kanca 2: bekleyen basış (hedef basışta sabitlendi), oyundakiyle aynı yardımcı
      var b2 = E.k2Bekle(s, this.bekA); if (!b2) return;
      this.bekA = null; this.bas(s, b2); return;
    }
    if (this.durum === 'karar') {
      var f = iyiTaraf(s);
      if (f == null) { this.bekleT = t + 0.1; return; }
      if (this.r() < g.hata) { if (!s.rope || this.r() < 0.5) f = 1 - f; else { this.bekleT = t + 0.9; return; } }
      var a = E.aim(s, f);
      if (a.k2) { if (a.bekle) this.bekA = a; else this.bas(s, a); return; } // Kanca 2
      if (a.bekle) { // nişan kuralı: yukarı hedef menzile girecekse kısa bekle (oyundaki gibi)
        if (!this.bekS) this.bekS = t + C.BEKLE_SN;
        if (t < this.bekS && s.p.y - s.p.py < 0) return;
      }
      this.bekS = 0;
      if (g.tarz === 'temkinli') E.release(s);
      E.press(s, a.x, a.y, { keep: !!a.miss, f: a.f });
      this.durum = 'atis'; this.t0 = t;
      return;
    }
    if (this.durum === 'atis') {
      if ((s.rope && !s.hook) || !s.hook || t - this.t0 > 0.8) {
        if (!s.rope) { this.durum = 'karar'; this.bekleT = t + 0.3; }
        else { this.durum = 'asili'; this.t0 = t; this.L = (g.birak || 60) + (this.r() * 2 - 1) * 12; }
      }
      return;
    }
    if (this.durum === 'asili') {
      if (!s.rope) { this.durum = 'karar'; this.bekleT = t + g.tepki * (0.5 + this.r()); return; }
      // makara (v0.99.53; yalnız makaralı parkurda): binince doğru anı bekler; g.makara olasılıkla altın parçada bırakır, yoksa tepede kalır
      var M = s.rope.ref && s.rope.ref.makara;
      if (M && this.mk !== s.rope.ref) { this.mk = s.rope.ref; this.mkDogru = this.r() < (g.makara || 0); }
      if (M && (M.v > 0 || s.rope.len > C.MIN_LEN + 0.01) && !(M.v === 0 && s.rope.ref.y <= M.ust)) {
        if (M.pencere && this.mkDogru) { E.release(s); this.mk = null; this.durum = 'karar'; this.bekleT = t + 0.08 + g.tepki * 0.3 * this.r(); }
        else this.t0 = t;
        if (g.tarz === 'akis' || M.v > 0) return;
      }
      if (g.tarz === 'temkinli') {
        var hiz = Math.hypot(s.p.x - s.p.px, s.p.y - s.p.py) / DT;
        if (t - this.t0 > 1.6 || (s.rope.len <= C.MIN_LEN + 0.01 && hiz < 120)) { this.durum = 'karar'; this.bekleT = t + g.tepki * (0.5 + this.r()); }
      } else if (t - this.t0 > 1.2 || s.rope.len <= this.L) {
        E.release(s); this.durum = 'karar'; this.bekleT = t + 0.08 + g.tepki * 0.3 * this.r();
      }
    }
  };

  // ---------- rakip kaynağı: bot ----------
  // Arayüz (ağ kaynağı da aynısını sağlayacak): baslat(mod, tohum, acik) · adim() bir DT · durum() → konum ve ölçüler ·
  // yapay (bot mu) · ad. Oyun rakibi yalnız durum()'dan çizer.
  function BotKaynagi(guc, tohum) { this.guc = guc; this.tohum = tohum >>> 0; this.yapay = true; this.ad = (typeof guc === 'object' ? guc : GUCLER[guc | 0]).ad; }
  BotKaynagi.prototype.baslat = function (mod, tohum, acik, suT, firlat) {
    this.T = new Taraf(mod, parkur(mod, tohum, acik, suT, firlat), suT);
    this.bot = new Bot(this.guc, karistir('bot:' + this.tohum + ':' + tohum));
  };
  BotKaynagi.prototype.adim = function () { if (!this.T.bitti && this.T.s.status === 'play') this.bot.adim(this.T.s); this.T.adim(); };
  BotKaynagi.prototype.durum = function () { return this.T.durum(); };

  // v0.99.110: tırmanma yarışının tek başına koşusu: rakip yok (çizilmez, karara girmez)
  function TekKaynak() { this.tek = true; this.ad = ''; }
  TekKaynak.prototype.baslat = function () {};
  TekKaynak.prototype.adim = function () {};
  TekKaynak.prototype.durum = function () { return { x: 180, y: 0, ip: null, t: 0, m: 0, maxVy: 0, status: 'play', bitisT: null, sondu: false, donus: 0, akis: 0, tam: 0, kanca: 0, bos: 0 }; };

  // ---------- maç ----------
  // o: { mod, tohum, rakip (kaynak), acik (öğrenilen türler), oyuncuBot (ölçüm için; oyunda yok),
  //      ag (Görev 5a, arkadaş odası: karar yerelde verilmez, sunucudan gelir: agSonuc) }
  function Mac(o) {
    this.mod = o.mod; this.tohum = o.tohum >>> 0; this.A = AYAR[o.mod]; this.t = 0; this.bitti = false; this.sonuc = null;
    // su takvimi: o.suKademe (canlıda zayıf olanın kademesi) ya da bot kademesi
    var k = o.suKademe != null ? o.suKademe : o.rakip && typeof o.rakip.guc === 'number' ? o.rakip.guc : null;
    // o.suDeneme (v0.99.69): yalnız bot maçında deneme takvimi; ağ maçında (canlı, oda) yok sayılır
    this.suDeneme = !o.ag && o.suDeneme && AYAR.su.deneme && AYAR.su.deneme[o.suDeneme] ? o.suDeneme : null;
    this.suKademe = k; this.suT = suTakvim(k, this.suDeneme);
    // o.firlat (v0.99.72): yukarı fırlatma denemesi yalnız bot maçında, İKİ tarafa (oyuncu ve bot aynı fizikle); ağ maçında yok sayılır
    this.firlat = !o.ag && o.firlat ? o.firlat : null;
    // o.fark (v0.99.88): fark kapanması denemesi yalnız bot maçında (1 | 2 ya da { tavan, F }); ağ maçında yok sayılır
    this.fark = !o.ag && o.fark ? (typeof o.fark === 'object' ? o.fark : FARK[o.fark] || null) : null;
    if (this.fark && this.fark.modlar && this.fark.modlar.indexOf(o.mod) < 0) this.fark = null;
    this.tavan = o.tavan || null; // v0.99.111: canlı tırmanmada odanın süre tavanı (sn)
    this.oy = new Taraf(o.mod, o.def || parkur(o.mod, this.tohum, o.acik, this.suT, this.firlat, o.boy), this.suT); // o.def (v0.99.112): öğretim dersinin hazır kuyusu (js/ogretim.js, tek başına tırmanma)
    this.rakip = o.rakip; this.rakip.baslat(o.mod, this.tohum, o.acik, this.suT, this.firlat);
    if (this.rakip.ilkKonum) this.rakip.ilkKonum(this.oy.durum()); // ağ rakibi ilk örnek gelene dek başlangıçta durur
    this.oyuncuBot = o.oyuncuBot || null;
    this.ag = !!o.ag; this.oySon = false; // ağ: oyuncu kendi maçını bitirdi (sim durur), karar sunucudan beklenir
    this.gunluk = []; // oyuncunun dokunuşları: [sim zamanı, 'b' | 'k', x, y, taraf] (Görev 5: sunucu doğrulaması; taraf v0.99.50: 0.25 sol, 0.75 sağ, giriş tamponu)
    // v0.99.134 (Görev 53): canlı tırmanmada dokunuş kaydı ve motor imzası; k iletisinin g alanıyla sunucuya gider (js/kayit.js, js/game.js kapAgGonder)
    this.kayit = this.ag && o.mod === 'tirman' && !this.oyuncuBot && KY ? new KY.Yazici() : null;
    this.imza = this.kayit ? KY.imza(E, api, YR) : null;
  }
  Mac.prototype.sim = function () { return this.oy.s; };
  // Canlı tırmanmada (v0.99.134) ekrana her basış, basıldığı anda kayda yazılır; bekleyen basışın kararı bas ile gelir (op.karar)
  Mac.prototype.dokun = function (f) { if (this.kayit) this.kayit.dokun(f); };
  // Oyuncunun kancası ve bırakışı günlüğe yazılarak motora gider (oyun girişleri bunları çağırır)
  Mac.prototype.bas = function (x, y, op) { var f = op && op.f != null ? (op.f < 0.5 ? 0.25 : 0.75) : null; this.gunluk.push([Math.round(this.oy.s.t * 1000) / 1000, 'b', Math.round(x), Math.round(y), f]); if (this.kayit && op && op.karar) this.kayit.ekle(KY.KARAR); E.press(this.oy.s, x, y, op); };
  Mac.prototype.birak = function () { this.gunluk.push([Math.round(this.oy.s.t * 1000) / 1000, 'k']); if (this.kayit) this.kayit.ekle(KY.BIRAK); E.release(this.oy.s); };
  // Bir DT: iki taraf aynı sim zamanında ilerler, sonra mod kuralı bakılır
  Mac.prototype.adim = function () {
    if (this.bitti) return;
    if (this.fark && this.rakip.T) this.farkAyarla(); // v0.99.88 deneme: iki tarafın çarpanı (gerideki güçlenir)
    if (!this.oySon) {
      if (this.oyuncuBot && this.oy.s.status === 'play') this.oyuncuBot.adim(this.oy.s);
      this.oy.adim(); if (this.kayit) this.kayit.n++;
    }
    this.rakip.adim(); this.t += DT;
    if (this.ag) { if (!this.oySon && AG.sonMu(this.mod, this.ozet(), this.tavan)) this.oySon = true; return; }
    this.karar();
  };
  // Fark kapanması denemesi: Yarış ve Sudan Kaç'ta yükseklik farkı, 30 Saniye'de puan farkı (m karşılığı); iki tarafa aynı kural
  Mac.prototype.farkAyarla = function () {
    var a = this.oy, b = this.rakip.T, m = this.mod;
    function olc(T) { var ma = E.meters(T.s); return m === 'otuz' ? otuzPuan({ maxVy: T.maxVy, m: ma }) * OTUZ.bol : ma; }
    var fa = olc(a), fb = olc(b);
    a.farkK = farkCarpan(this.fark, fb - fa); b.farkK = farkCarpan(this.fark, fa - fb);
  };
  // Ağ özeti (kapisma-ag.js ozet): sunucuya giden
  Mac.prototype.ozet = function () {
    var d = AG.ozet(this.oy.durum());
    if (this.mod === 'tirman') { d.ds = this.oy.donus | 0; d.sr = (this.oy.s.h2Say && this.oy.s.h2Say.seri) | 0; } // v0.99.128: düşüş ve üç TAM sayısı (başarımları sunucu sayar)
    return d;
  };
  // Sunucunun kararı (ağ): kazanan 'oy' | 'rakip' | 'berabere'
  Mac.prototype.agSonuc = function (kazanan, neden) {
    if (this.bitti) return this.sonuc;
    this.bitti = true; this.sonuc = { kazanan: kazanan, neden: neden, sure: this.t, oy: this.oy.durum(), rakip: this.rakip.durum(), gunluk: this.gunluk.length };
    return this.sonuc;
  };
  Mac.prototype.karar = function () {
    var a = this.oy.durum(), b = this.rakip.durum(), A = this.A, m = this.mod, kazanan = null, neden = '';
    if (m === 'tirman') { // tek başına: bitişe varınca ya da süre dolunca biter
      if (a.status === 'won') { kazanan = 'oy'; neden = 'tepe'; } else if (this.t >= A.enCok) { kazanan = 'rakip'; neden = 'sure'; }
    } else if (m === 'yaris') {
      var aw = a.status === 'won', bw = b.status === 'won';
      if (aw || bw) {
        if (aw && bw) kazanan = a.bitisT < b.bitisT ? 'oy' : b.bitisT < a.bitisT ? 'rakip' : 'berabere';
        else kazanan = aw ? 'oy' : 'rakip';
        neden = 'tepe';
      } else if (this.t >= A.enCok) { kazanan = a.m > b.m ? 'oy' : b.m > a.m ? 'rakip' : 'berabere'; neden = 'sure'; }
    } else if (m === 'otuz') {
      if (this.t >= A.sure && OTUZ.acik && !this.ag) {
        var pa = otuzPuan(a), pb = otuzPuan(b);
        kazanan = pa > pb ? 'oy' : pb > pa ? 'rakip' : a.maxVy > b.maxVy ? 'oy' : b.maxVy > a.maxVy ? 'rakip' : 'berabere';
        neden = 'puan';
      } else if (this.t >= A.sure) {
        var fark = a.maxVy - b.maxVy;
        var ayri = Math.abs(fark) >= Math.max(1, A.esik || 0);
        kazanan = ayri ? (fark > 0 ? 'oy' : 'rakip') : a.m > b.m ? 'oy' : b.m > a.m ? 'rakip' : 'berabere';
        neden = ayri ? 'hiz' : 'yukseklik';
      }
    } else if (m === 'su') {
      if (a.sondu || b.sondu) {
        if (a.sondu && b.sondu) { kazanan = a.m > b.m ? 'oy' : b.m > a.m ? 'rakip' : 'berabere'; neden = 'ikisi'; }
        else { kazanan = a.sondu ? 'rakip' : 'oy'; neden = 'su'; }
      } else if (this.t >= A.enCok) { kazanan = a.m > b.m ? 'oy' : b.m > a.m ? 'rakip' : 'berabere'; neden = 'sure'; }
    }
    if (kazanan) { this.bitti = true; this.sonuc = { kazanan: kazanan, neden: neden, sure: this.t, oy: a, rakip: b, gunluk: this.gunluk.length }; }
  };
  // Oyuncu maçtan çıktı (duraklat → Maçtan çık, ya da canlı maçta uygulama 10 sn arka planda): yenilgi (v0.99.35)
  Mac.prototype.terk = function () {
    if (this.bitti) return this.sonuc;
    this.bitti = true; this.sonuc = { kazanan: 'rakip', neden: 'terk', sure: this.t, oy: this.oy.durum(), rakip: this.rakip.durum(), gunluk: this.gunluk.length };
    return this.sonuc;
  };
  // Tümünü koştur (ölçüm araçları)
  Mac.prototype.kostur = function () { var n = 0; while (!this.bitti && n++ < 120 * 400) this.adim(); return this.sonuc; };

  // ---------- akış iskeleti ----------
  // Ranked: mod tohumdan rastgele (ileride sunucu belirler); sıradan: oyuncu seçer. Bu görevde ücret, altın, rank puanı yok.
  // Ranked çarkı (Törehan 05/12): Bronze ve Silver'da iki dilim (Yarış, Sudan Kaç); 30 Saniye Gold kademesinden itibaren.
  // Rank Görev 3'te gelene dek iki dilim; uc true ise üç dilim (deneme: ?kapisma=cark&cark=3).
  var CARK_IKI = ['yaris', 'su'];
  function cark(tohum, uc) { var L = uc ? MODLAR : CARK_IKI; return L[karistir('cark:' + (tohum >>> 0)) % L.length]; }
  function havuzTohum(mod, r) { var h = HAVUZ[mod]; if (!h || !h.length) return (r() * 4294967296) >>> 0; return h[Math.floor(r() * h.length) % h.length]; }

  // ---------- özel görev (Görev 3, v0.99.36) ----------
  // Maç başına tek görev, iki oyuncuya aynı; mod ve tohumla belirlenir (ileride sunucu). Kazanmakla çelişmez, kaybeden için de
  // ölçülür (maç kazanan varınca biter; o ana dek yapılan sayılır). Eşik bantlara göre (KuyuRank.bant: 0 Bronze–Silver,
  // 1 Gold–Platinum, 2 Diamond+; canlıda iki oyuncudan düşük olanın bandı). null: o mod ya da bantta yok.
  // Eşikler botlarla ayarlandı (tools/rank-olcum.js): bandın temsilci botunda tamamlama ~%30–50.
  //   Elenenler: "hiç düşmeden" (botların ~%95'i hiç düşmüyor: kendiliğinden olur), yükseklik (kazanmayla aynı şey);
  //   Yarış bant 2'de "hiç boş atma" (%79, kendiliğinden yakın).
  var GOREVLER = [
    { id: 'akis', metin: 'x{n} akış', esik: { yaris: [4, 30, 43], otuz: [4, 40, 115], su: [4, 50, 150] }, olc: function (d) { return d.akis; } },
    { id: 'tam', metin: '{n} TAM bırakış', esik: { yaris: [null, 23, 20], otuz: [null, 45, 45], su: [null, 62, 60] }, olc: function (d) { return d.tam; } },
    { id: 'bossuz', metin: 'Hiç boş atma', esik: { yaris: [0, 0, null], otuz: [0, 0, 0], su: [0, 0, 0] }, olc: function (d) { return -d.bos; } },
    { id: 'azKanca', metin: 'Her kancada {n} m', esik: { yaris: [10.5, 13, 13], otuz: null, su: [10.5, 13, 13] }, olc: function (d) { return d.m / Math.max(1, d.kanca); } }
  ];
  function gorevSec(mod, tohum, bant) {
    var b = Math.max(0, Math.min(2, bant | 0)), L = GOREVLER.filter(function (g) { return g.esik[mod] && g.esik[mod][b] != null; });
    var g = L[karistir('gorev:' + mod + ':' + (tohum >>> 0)) % L.length];
    return { id: g.id, n: g.esik[mod][b], metin: g.metin, bant: b };
  }
  // d: Taraf.durum() (maç sonundaki) → görev tamam mı
  function gorevBak(gv, d) {
    if (!gv || !d) return false;
    var g = GOREVLER.filter(function (x) { return x.id === gv.id; })[0]; if (!g) return false;
    return g.olc(d) >= (gv.id === 'bossuz' ? -gv.n : gv.n);
  }
  // Maç sürerken ilerleme (üst panel rozeti için): { deger, hedef, tamam }
  function gorevIlerleme(gv, d) {
    if (!gv || !d) return null;
    var tamam = gorevBak(gv, d), v = gv.id === 'akis' ? d.akis : gv.id === 'tam' ? d.tam : gv.id === 'bossuz' ? d.bos : Math.round(d.m / Math.max(1, d.kanca) * 10) / 10;
    return { deger: v, hedef: gv.n, tamam: tamam };
  }

  var api = { MODLAR: MODLAR, CARK_IKI: CARK_IKI, AYAR: AYAR, OGRENME: OGRENME, HAVUZ: HAVUZ, GUCLER: GUCLER, TEST_TARZ: TEST_TARZ,
    acikTurler: acikTurler, MAKARA: MAKARA, OTUZ: OTUZ, FARK: FARK, farkCarpan: farkCarpan, otuzPuan: otuzPuan, AgKaynagi: AG && AG.AgKaynagi, suHizi: suHizi, suTakvim: suTakvim, parkur: parkur, Taraf: Taraf, Bot: Bot, BotKaynagi: BotKaynagi, TekKaynak: TekKaynak, Mac: Mac, cark: cark, havuzTohum: havuzTohum, rng: rng,
    GOREVLER: GOREVLER, gorevSec: gorevSec, gorevBak: gorevBak, gorevIlerleme: gorevIlerleme };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KuyuKapisma = api;
})(typeof window !== 'undefined' ? window : this);
