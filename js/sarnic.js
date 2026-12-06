/* Hoook · Sarnıç (Paket 1, İstişare 7 §6; Fable görevi 06/12/2026). Aşama 1: yüzen halka denemesi (beğenilmedi 06/12, rafta)
   ve makara halkası denemesi (v0.99.46, ?deneme=tasiyici, aşağıda MAKARA; docs/sarnic-makara.md).
   Bu dosyada yalnız deneme bölümleri var; oyunun bölüm listesine bağlı değil, yalnız ?deneme=yuzen adresiyle açılır.
   Kurallar ve ölçümler: docs/sarnic-yuzen-halka.md. Motor: js/engine.js → 'yuzen' halkası.

   Yüzen halka: [x, dinlenme y, 'yuzen', tavan y]
     - Su altındayken halka dinlenme yerinde (taş çıkıntıda) durur: sıradan halka gibi.
     - Su gelince şamandıra yüzer: halka suyun YUZEN_PAY birim üstünde, suyla aynı hızda yükselir (tutunanı taşır).
     - Tavana varınca durur; su yükselmeye devam eder. Asılı kalan suya yetişilir: tepeye varmadan sıradakine atıl.
   Koordinatlar levels.js gibi: y aşağı doğru artar, Çıra dipten (start) başlar, kova (goal) tepede.
   suBas: su, başlangıcın bu kadar altından başlar (Sarnıç'ta su yakın; Hikâye'de H + 80). su: yükselme hızı (birim/sn). */
(function (root) {
  'use strict';
  var SU = 60; // 3 m/sn (Maden 2,25–3,3); şamandıra da bu hızla taşır
  function zemin(H) { return [16, H - 60, 328, 40, 's']; }
  var DENEME = [
    { // 1 · öğret: şamandıra tek yol (duvarda halka yok), rayda iki ateşböceği
      id: 'Y1', name: 'Şamandıra', H: 1900, water: SU, suBas: 40,
      hint: 'Yüzen halka suyla birlikte yükselir. Tutun ve bekle: su gelince seni taşır. Tepeye varmadan sıradakine atıl.',
      start: [180, 1820], goal: [210, 650],
      rects: [zemin(1900)],
      rings: [[180, 1660, 'yuzen', 1240], [110, 1100], [250, 950], [70, 950, 'ff'], [140, 800]],
      fireflies: [[180, 1500], [180, 1340]],
      yazilar: [{ x: 270, y: 1740, m: 'Yüzen halka suyla yükselir.' }, { x: 90, y: 1450, m: 'Tutun ve bekle: su seni taşır.' }, { x: 270, y: 1230, m: 'Tepeye varmadan sıradakine atıl.' }],
      par: 6, flow: 3
    },
    { // 2 · karar: solda şamandıra (yavaş; iki ateşböceği, az atış = Kusursuz), sağda kor halkalarla tırmanış (hızlı; uzun akış)
      id: 'Y2', name: 'Bekle ya da Tırman', H: 2500, water: SU, suBas: 60,
      hint: 'Solda şamandıra: bekler, ateşböceklerini toplar, az atışla çıkarsın. Sağda kor halkalar: durmadan tırmanırsan akış senin.',
      start: [180, 2420], goal: [160, 1060],
      rects: [zemin(2500)],
      rings: [[80, 2270, 'yuzen', 1900],
        [270, 2280], [310, 2120, 'kor'], [300, 1960, 'kor'], [220, 1800, 'kor'],
        [140, 1680], [60, 1520], [150, 1370], [240, 1220]],
      fireflies: [[80, 2110], [80, 1960]],
      yazilar: [{ x: 180, y: 2330, m: 'Bekle mi, tırman mı?' }],
      par: 7, flow: 6
    },
    { // 3 · pekiştir: iki şamandıra art arda; birincinin tepesinden ikinciye geç
      id: 'Y3', name: 'İki Şamandıra', H: 2300, water: SU, suBas: 60,
      hint: 'Birinci şamandıra tavana varmadan ikinciye atıl; su onu da birazdan kaldırır.',
      start: [180, 2220], goal: [170, 970],
      rects: [zemin(2300)],
      rings: [[100, 2070, 'yuzen', 1820], [260, 1760, 'yuzen', 1420], [150, 1280], [270, 1130]],
      fireflies: [[100, 1930], [260, 1600], [260, 1480]],
      yazilar: [{ x: 250, y: 2000, m: 'Tavana varınca öbürüne geç.' }],
      par: 5, flow: 3
    },
    { // 4 · birleştir ve sına: başta seçim (şamandıra ya da hız + kor), ortada fener, sonra uzun tırmanış
      id: 'Y4', name: 'Sarnıç Yolu', H: 2900, water: SU, suBas: 60, fenerli: true,
      hint: 'Seç: şamandırayla bin ya da sağdan hız halkasıyla tırman. Fenerden sonra durmadan çık.',
      start: [180, 2820], goal: [150, 1030],
      rects: [zemin(2900)],
      rings: [[80, 2670, 'yuzen', 2250],
        [270, 2680], [320, 2520, 'hiz'], [240, 2360, 'kor'], [160, 2200],
        [220, 2060, 'fener'],
        [140, 1910], [60, 1760], [150, 1610], [240, 1460], [90, 1460, 'ff'], [310, 1310], [230, 1170]],
      fireflies: [[80, 2500], [80, 2350]],
      yazilar: [],
      par: 9, flow: 7
    }
  ];
  // Makara halkası denemesi (v0.99.46; Törehan 06/12: yüzen halka beğenilmedi, yerine yukarı hızlı taşıyan halka).
  // Makara: [x, ray dibi y, 'makara', ray tepesi y]. Tutunup ip sarılınca halka rayında hızla yukarı taşır (MAKARA_V);
  // doğru an parçasında (rayın tepesine yakın altın parça) bırakan ek itişle fırlar, erken bırakan yalnız taşınır,
  // geç kalan tepede asılı kalır (akış kopar). Bırakılan halka dibe döner. ?deneme=tasiyici
  var MAKARA = [
    { // 1 · öğret: tek makara, üstte doğru anda bırakanın uçuş yolunda iki ateşböceği
      id: 'M1', name: 'Makara', H: 1900, water: SU, suBas: 60,
      hint: 'Makara halkası tutunanı rayında hızla yukarı taşır. Altın parçada bırak: fırlarsın.',
      start: [180, 1820], goal: [200, 640],
      rects: [zemin(1900)],
      rings: [[180, 1640, 'makara', 1240, 110], [100, 1060], [260, 900], [150, 790]],
      fireflies: [[180, 1150], [180, 1040]],
      yazilar: [{ x: 280, y: 1700, m: 'Makara seni yukarı taşır.' }, { x: 80, y: 1420, m: 'Altın parçada bırak.' }],
      par: 5, flow: 3
    },
    { // 2 · hız: üç makara iki yanda sırayla; doğru anda bırakan ara halkayı atlayıp sıradaki makaraya havada tutunur; tepeye süre
      id: 'M2', name: 'Hızlı Yol', H: 2900, water: SU, suBas: 60,
      hint: 'Üç makara art arda. Altın parçada bırakırsan ara halkayı atlar, sıradaki makaraya havada tutunursun.',
      start: [180, 2820], goal: [190, 620],
      rects: [zemin(2900)],
      rings: [[80, 2640, 'makara', 2260], [200, 2110], [30, 2200], [290, 1880, 'makara', 1480], [190, 1340], [334, 1370], [70, 1200, 'makara', 800]],
      fireflies: [],
      yazilar: [{ x: 250, y: 2700, m: 'Tepeye ne kadar hızlı?' }],
      par: 6, flow: 5
    },
    { // 3 · karar: solda uzun makara (hızlı, ateşböceği yok), sağda halkalarla tırmanış (ateşböceği halkaları, uzun akış)
      id: 'M3', name: 'Makara mı Halka mı', H: 2600, water: SU, suBas: 60,
      hint: 'Solda makara: tepeye en hızlı yol. Sağda halkalar: ateşböceklerini toplar, akış kurarsın.',
      start: [180, 2520], goal: [150, 1050],
      rects: [zemin(2600)],
      rings: [[70, 2370, 'makara', 1820],
        [270, 2380], [310, 2220, 'ff'], [250, 2070, 'kor'], [310, 1920, 'ff'], [230, 1770, 'ff'],
        [120, 1620], [260, 1460], [100, 1310], [260, 1170]], // v0.99.50: üst kısım geniş zikzak, her adım öbür yana (tek taraf geçemez, iki tampon kipinde)
      fireflies: [],
      yazilar: [{ x: 180, y: 2430, m: 'Hız mı, ateşböceği mi?' }],
      par: 7, flow: 6
    },
    { // 4 · birleştir ve sına: başta makara ya da halkalar, ortada fener, sonra ikinci makara (rayında ateşböcekleri), kor ve tırmanış
      id: 'M4', name: 'Sarnıç Yolu', H: 3200, water: SU, suBas: 60, fenerli: true,
      hint: 'Başta makara ya da halkalar. Fenerden sonra ikinci makaranın rayında ateşböcekleri var; altın parçada bırakırsan kor halkayı atlarsın.',
      start: [180, 3120], goal: [160, 1050],
      rects: [zemin(3200)],
      rings: [[70, 2970, 'makara', 2420],
        [270, 2980], [310, 2820, 'kor'], [250, 2670, 'kor'], [310, 2520], [230, 2370],
        [160, 2200, 'fener'],
        [290, 2060, 'makara', 1680], [30, 2120],
        [180, 1540, 'kor'], [334, 1580], [80, 1400], [90, 1260, 'ff'], [240, 1260, 'hiz']],
      fireflies: [[290, 1960], [290, 1840]],
      yazilar: [],
      par: 8, flow: 7
    }
  ];
  // ---------- İmza bölümleri (v0.99.49, Aşama 2 adım 2; docs/sarnic-plan.md §1) ----------
  // Elle tasarım. Kurucu aşağıdan yukarı yazar: y imleci son tutunma noktası (Çıra'nın başladığı yer 0, yukarısı eksi).
  //   z([x…], dy)          : art arda halkalar, her biri imlecin dy üstünde (x'ler elle; yön değişimi tek tarafı keser)
  //   h(x, dy, tür, a, b)  : tek halka (tür: kor, hiz, sarkac, yay açı, ff, fener …)
  //   m(x, ara, ray, pay)  : makara; ray dibi imlecin ara üstünde, tepesi ray kadar yukarıda; imleç ray tepesine gelir
  //   yan(x, dy, tür)      : imleci oynatmayan halka (yan yol, tuzak, ateşböceği halkası)
  //   ff(x, dy)            : imleci oynatmayan ateşböceği (havada; doğru bırakışın uçuş yolu)
  //   yaz(x, dy, metin)    : duvarda tebeşir yazısı
  //   cark(x, dy, yön)     : döner çark (üç halka), imleç merkeze
  // Bitişte kova en üst noktanın 175 üstünde; numara, bölge (4), su ve madalya hedefleri tarifte.
  function kur(t) {
    var y = 0, R = [], F = [], Y = [], A = [], ust = 0;
    function tut(yy) { if (yy < ust) ust = yy; }
    var b = {
      z: function (xs, dy) { xs.forEach(function (x) { y -= dy || 165; R.push([x, y]); tut(y); }); return b; },
      h: function (x, dy, tur, a, c) { y -= dy; var r = [x, y]; if (tur) r.push(tur); if (a != null) r.push(a); if (c != null) r.push(c); R.push(r); tut(y); return b; },
      m: function (x, ara, ray, pay, zid, sira) { var alt = y - ara, tep = alt - ray; var r = [x, alt, 'makara', tep]; if (pay) r.push(pay); R.push(r); if (zid) F.push([x, alt, zid, sira]); y = tep; tut(tep); return b; },
      yan: function (x, dy, tur, a) { var r = [x, y - dy]; if (tur) r.push(tur); if (a != null) r.push(a); R.push(r); tut(y - dy); return b; },
      ff: function (x, dy) { F.push([x, y - dy]); tut(y - dy); return b; },
      zin: function (x, dy, id, sira) { F.push([x, y - dy, id, sira]); return b; },
      yaz: function (x, dy, m) { Y.push({ x: x, y: y - dy, m: m }); return b; },
      cark: function (x, dy, yon) { y -= dy; for (var k = 0; k < 3; k++) R.push([x, y, 'cark', k, yon || 1]); tut(y - 60); return b; },
      git: function (dy) { y -= dy; return b; },
      // akz(xs, dy): z gibi; ilk halkanın 60 altından son halkanın 40 üstüne akıntı sütunu (gen.js gibi, genişlik 80)
      akz: function (xs, dy) { var y1 = y - (dy || 165); b.z(xs, dy); var cx = Math.max(76, Math.min(284, xs[0])), top = y - 40; A.push([cx - 40, top, 80, y1 + 60 - top]); return b; }
    };
    t.yap(b);
    var goalY = ust - 175, off = 50 - goalY, sy = Math.round(off), H = sy + 80;
    function k(a) { var o = a.slice(); o[1] = Math.round(a[1] + off); if (o[2] === 'makara') o[3] = Math.round(a[3] + off); return o; }
    var d = {
      id: t.no, name: t.ad, hikaye: t.no, sarnic: t.no, bolge: 4, H: H, fenerli: !!t.fenerli, dusus: 520, hint: t.ipucu,
      start: [180, sy], asiliBasla: 50, goal: [t.kovaX || 180, 50], water: t.su || 0, suFener: null, not: t.not || 0,
      rects: [zemin(H)], rings: R.map(k), fireflies: F.map(k), yazilar: Y.map(function (q) { return { x: q.x, y: Math.round(q.y + off), m: q.m }; }),
      gucler: [], akintilar: A.map(function (a) { return [a[0], Math.round(a[1] + off), a[2], a[3]]; }), fenerler: R.filter(function (r) { return r[2] === 'fener'; }).map(function (r) { return [r[0], Math.round(r[1] + off)]; }),
      par: t.par, flow: t.akis, bosKilit: 0.4, bosBirak: true, comboHang: 0.55
    };
    if (t.takip) d.suTakip = { bas: t.takip, son: t.takip, daralma: 1, bekle: 1e9, bekleSon: 1e9, surunme: 0, hiz: 220 };
    return d;
  }
  var IMZA = [
    // ---- I · Sarnıç Ağzı (167–176): makarayı öğret; 167–169 pay 110, sonra 90; 167–170 susuz, 171'den yavaş yükselen su ----
    { // öğret: iki makara; doğru bırakışın uçuşunda ateşböcekleri, geç kalan yandaki halkadan devam eder
      no: 167, ad: 'Makara', par: 16, akis: 6,
      ipucu: 'Makara halkası tutunanı rayında hızla yukarı taşır. Altın parçada bırak: fırlarsın.',
      yap: function (b) {
        b.z([270, 110, 240], 165).yaz(225, 60, 'Makara seni yukarı taşır.')
          .m(150, 175, 480, 110).yaz(60, -200, 'Altın parçada bırak.').ff(150, 230).ff(150, 330)
          .yan(275, 150).h(110, 330).z([250, 120, 270], 165)
          .m(170, 175, 500, 110).ff(145, 230).ff(140, 330).yan(60, 150).h(240, 330).z([100, 230], 165);
      }
    },
    { // öğret: uzun ray; geç kalan yandaki halkadan dolaşır, doğru bırakan doğrudan üstteki ateşböceği halkasına
      no: 168, ad: 'Erken mi Geç mi', par: 17, akis: 8,
      ipucu: 'Erken bırakırsan alçakta kalırsın, geç kalırsan tepede asılı. Altın parçada bırakan en yükseğe çıkar.',
      yap: function (b) {
        b.z([90, 250, 130], 165)
          .m(200, 175, 560, 110).yaz(70, -300, 'Erken mi, geç mi?').yan(310, 150).h(190, 400, 'ff')
          .z([290, 120, 250], 165)
          .m(110, 175, 560, 110).yan(260, 150).h(150, 400, 'ff').z([290, 80, 230], 165);
      }
    },
    { // uygula: üç makara; doğru bırakış sıradaki makaraya havada taşır, geç kalan ara halkalardan gider
      no: 169, ad: 'İki Makara', par: 14, akis: 6,
      ipucu: 'Altın parçada bırakırsan ara halkayı atlar, sıradaki makaraya havada tutunursun.',
      yap: function (b) {
        b.z([250, 100], 165)
          .m(80, 175, 420, 110).yan(210, 150).yan(60, 240).m(270, 380, 420, 110)
          .yan(150, 150).yan(300, 240).m(110, 380, 420, 110)
          .yan(240, 150).h(130, 330).yan(300, 450, 'ff').z([280, 150, 60], 165);
      }
    },
    { // pekiştir: dört makara art arda (pay 90), yavaş yükselen su; akış hedefi yalnız doğru anlarla
      no: 173, ad: 'Makara Merdiveni', par: 18, akis: 7, su: 40,
      ipucu: 'Dört makara art arda. Her birinde altın parçada bırakırsan akış kopmaz.',
      yap: function (b) {
        b.z([260, 100, 240], 165)
          .m(80, 175, 420, 90).yan(210, 150).yan(60, 240).m(270, 380, 420, 90)
          .yan(150, 150).yan(300, 240).m(90, 380, 420, 90)
          .yan(220, 150).yan(60, 240).m(270, 380, 420, 90)
          .yan(150, 150).h(250, 330).yan(170, 450, 'ff').z([110, 280, 140, 260], 165);
      }
    },
    { // sına: bölme sonu; üç makara, yükselen su; ateşböceği halkaları yalnız doğru bırakışla
      no: 176, ad: 'Sarnıç Ağzı', par: 16, akis: 8, su: 45,
      ipucu: 'Bölme sonu. Ateşböceği halkalarına yalnız altın parçada bırakan yetişir.',
      yap: function (b) {
        b.z([100, 260, 120, 280], 165)
          .m(170, 175, 480, 90).yan(290, 150).h(170, 330).yan(50, 450, 'ff')
          .z([290, 110, 260], 165)
          .m(90, 175, 420, 90).yan(220, 150).yan(60, 240).m(270, 380, 420, 90)
          .yan(150, 150).h(240, 330).yan(110, 450, 'ff').z([90, 250, 120, 270], 165);
      }
    },
    // ---- II · Taş Kemerler (177–186): makarayı eski halkalarla birleştir; pay 70, yükselen su ----
    { // birleştir: makaradan hız halkasına; iki itiş art arda (hız tavanı aynı)
      no: 177, ad: 'Hızlı Makara', par: 20, akis: 8, su: 50,
      ipucu: 'Makaradan fırla, hız halkasına tutun ve tepede bırak: iki itiş art arda.',
      yap: function (b) {
        b.z([260, 100, 230], 165)
          .m(120, 175, 460).yan(250, 150).h(150, 360, 'hiz').z([280, 110], 200)
          .z([260, 120], 165)
          .m(260, 175, 460).yan(130, 150).h(220, 360, 'hiz').z([80, 260], 200).yan(80, 330, 'ff')
          .z([140, 280, 110], 165);
      }
    },
    { // birleştir: sarkacın ucundan makaraya; makaradan sarkaca
      no: 180, ad: 'Sarkaçtan Raya', par: 18, akis: 7, su: 50,
      ipucu: 'Sarkaç uca gelince makaraya atıl. Makaradan bırakınca sarkaç seni bekler.',
      yap: function (b) {
        b.z([260, 100, 240], 165)
          .h(170, 170, 'sarkac').m(290, 175, 440).yan(170, 150).h(180, 330, 'sarkac')
          .m(70, 175, 440).yan(200, 150).h(160, 330).yan(170, 450, 'ff')
          .z([280, 120], 165).h(180, 170, 'sarkac').z([70, 240, 110], 165);
      }
    },
    { // sına: bölme sonu; dört makara, hız, kor, sarkaç ve çark
      no: 186, ad: 'Taş Kemerler Sonu', par: 18, akis: 10, su: 50,
      ipucu: 'Bölme sonu: makara, hız, kor, sarkaç ve çark bir arada.',
      yap: function (b) {
        b.z([100, 260, 140], 165)
          .m(270, 175, 440).yan(150, 150).h(240, 330, 'hiz').z([90, 250], 190)
          .h(150, 165, 'kor').m(290, 175, 420).yan(160, 150).yan(310, 240).m(110, 380, 420)
          .yan(240, 150).h(150, 330).yan(290, 450, 'ff')
          .z([280], 165).cark(170, 190, 1).z([60, 240], 190)
          .h(170, 165, 'sarkac').m(60, 175, 440).yan(190, 150).h(110, 330).z([280, 120, 260], 165);
      }
    },
    // ---- III · Su Kanalları (187–196): karar, makara mı halka mı; izleyen su ----
    { // karar: solda uzun makara (hızlı), sağda ateşböceği halkalarıyla tırmanış (yavaş, akış); iki yol yukarıda birleşir
      no: 187, ad: 'İki Yol', par: 19, akis: 8, takip: 22,
      ipucu: 'Solda makara: tepeye en hızlı yol. Sağda halkalar: ateşböceklerini toplar, akış kurarsın.',
      yap: function (b) {
        b.z([270, 100], 165).yaz(180, 80, 'Hız mı, ateşböceği mi?')
          .yan(230, 160).yan(300, 320, 'ff').yan(220, 480, 'kor').yan(150, 640).yan(260, 800, 'ff')
          .m(70, 175, 560).h(170, 150).z([290, 130, 260, 100], 165)
          .yan(130, 160).yan(60, 320, 'ff').yan(140, 480, 'kor').yan(210, 640).yan(100, 800, 'ff')
          .m(280, 175, 560).h(190, 150).z([70, 230, 110, 270], 165);
      }
    },
    { // karar: kor halkalı kısa yol (sönmeden geç) mı, makaralı güvenli yol mu
      no: 190, ad: 'Kanal Ağzı', par: 19, akis: 8, takip: 22,
      ipucu: 'Sağda kor halkalar: kısa ama sönmeden geçmelisin. Solda makara: güvenli.',
      yap: function (b) {
        b.z([260, 100, 230], 165)
          .m(70, 175, 520).yan(280, 20, 'kor').yan(220, 190, 'kor').yan(300, 360, 'kor')
          .h(180, 330).h(60, 165).z([250, 110], 165)
          .m(290, 175, 520).yan(80, 20, 'kor').yan(150, 190, 'kor').yan(60, 360, 'kor')
          .h(170, 330).h(300, 165).yan(80, 280, 'ff').z([120, 270, 100, 250], 165);
      }
    },
    { // sına: bölme sonu; izleyen su yaklaşır (18 m), dört makara, kor ve çark
      no: 196, ad: 'Su Kanalları Sonu', par: 17, akis: 9, takip: 18,
      ipucu: 'Bölme sonu. Su yakın: makarada geç kalma.',
      yap: function (b) {
        b.z([100, 260, 130], 165)
          .m(280, 175, 440).yan(150, 150).yan(310, 240).m(110, 380, 420)
          .yan(240, 150).h(140, 330).yan(290, 450, 'ff')
          .z([290, 120], 165).h(240, 165, 'kor').cark(150, 190, -1).z([270, 90], 190)
          .m(250, 175, 440).yan(120, 150).yan(290, 240).m(90, 380, 420)
          .yan(220, 150).h(130, 330).z([270, 100, 250], 165);
      }
    },
    // ---- IV · Büyük Havuz (197–206): ustalık ve final; izleyen su 18 m ----
    { // uygula: havuzun ortasında uzun raylar
      no: 197, ad: 'Büyük Havuz', par: 22, akis: 7, takip: 18,
      ipucu: 'Uzun raylar. Altın parçayı bekle, erken bırakma.',
      yap: function (b) {
        b.z([260, 100, 250], 165)
          .m(160, 175, 600).yan(290, 150).h(170, 330).yan(50, 450, 'ff')
          .z([290, 120], 165)
          .m(240, 175, 600).yan(110, 150).h(200, 330).yan(320, 450, 'ff')
          .z([80, 250, 120], 165)
          .m(150, 175, 560).yan(280, 150).h(160, 330).z([60, 240, 110], 165);
      }
    },
    { // sına: 200. bölüm; altın zincir makaralarda: üç makaraya akış kopmadan tutun
      no: 200, ad: 'Altın Zincir', par: 24, akis: 8, takip: 18,
      ipucu: 'Altın zincir makaralarda. Üç makaraya akışı koparmadan tutunursan zincir tamam.',
      yap: function (b) {
        b.z([260, 100, 240], 165)
          .m(80, 175, 420, 0, 1, 1).yan(210, 150).yan(60, 240).m(270, 380, 420, 0, 1, 2)
          .yan(150, 150).yan(300, 240).m(90, 380, 420, 0, 1, 3)
          .yan(220, 150).h(130, 330).z([280, 110, 250], 165)
          .m(120, 175, 460, 0, 2, 1).yan(250, 150).yan(60, 240).m(270, 380, 420, 0, 2, 2)
          .yan(150, 150).yan(310, 240).m(110, 380, 420, 0, 2, 3)
          .yan(240, 150).h(150, 330).z([280, 110], 165);
      }
    },
    { // sına: fenerli iki bölme; ortada fener
      no: 205, ad: 'Sarnıç Kapağı', par: 20, akis: 10, takip: 18, fenerli: true,
      ipucu: 'İki bölme, ortada fener. Fenerden sonra makaralar art arda.',
      yap: function (b) {
        b.z([100, 260, 130], 165)
          .m(280, 175, 460).yan(150, 150).h(250, 330, 'hiz').z([90, 240], 190).h(130, 165, 'kor')
          .m(290, 175, 440).yan(160, 150).h(260, 330).yan(200, 450, 'ff')
          .z([90, 240], 165).h(170, 165, 'fener')
          .z([60, 250], 165)
          .m(90, 175, 420).yan(220, 150).yan(60, 240).m(270, 380, 420)
          .yan(150, 150).yan(300, 240).m(100, 380, 420)
          .yan(230, 150).h(140, 330).z([280, 110, 250], 165);
      }
    },
    { // final: fenerli, iki fener, beş makara; tepede kova
      no: 206, ad: 'Sarnıç', par: 32, akis: 16, takip: 18, fenerli: true,
      ipucu: 'Son sarnıç. Havuzun dibindeki ışık yukarıda.',
      yap: function (b) {
        b.z([260, 100, 240, 120], 165)
          .m(270, 175, 480).yan(150, 150).h(250, 330).yan(190, 450, 'ff')
          .z([90, 250], 165).h(150, 165, 'sarkac').z([290, 110], 165).h(180, 165, 'fener')
          .z([60, 260], 165)
          .m(100, 175, 440).yan(230, 150).yan(70, 240).m(270, 380, 420)
          .yan(150, 150).h(240, 330, 'hiz').z([80, 260], 190).yan(260, 330, 'ff')
          .z([120], 165).cark(220, 190, 1).z([80, 260], 190).h(160, 165, 'fener')
          .z([280, 100], 165)
          .m(250, 175, 460).yan(120, 150).yan(290, 240).m(90, 380, 420)
          .yan(220, 150).h(130, 330).yan(170, 450, 'ff').z([270, 110, 250, 150], 165);
      }
    }
  ];
  // ---------- Tarifli bölümler (v0.99.52, Aşama 2 adım 3; docs/sarnic-plan.md §1 "T") ----------
  // 25 bölüm bölme tarifinden üretilir: tarif yalnız parçaların sırasını verir, üretici parçaları imza bölümlerinde denenmiş
  // kalıplarla kurar (kur). Yan seçimi, küçük x oynaması ve ray boyu bölüm numarasından tohumlanan AYRI bir rastgele sayı
  // akışından gelir: gen.js'in, eski bölümlerin ve Günlük'ün sırası değişmez. Parçalar:
  //   ['z', n, dy]      zikzak, her halka öbür yanda (tek taraf geçemez)
  //   ['kor', n]        kor halkalarla zikzak
  //   ['m', k, {…}]     k makara art arda: ilk makara son halkanın öbür yanında, aralarda geç kalan için iki yan halka;
  //                     çıkışta geç kalana yan halka, doğru bırakana 330 üstte ana halka, 450'de ateşböceği halkası.
  //                     Seçenek: ray (taban boy), cikis 'hiz' | 'kor' | 'sarkac', ff false, tuzak (rayın yanında söner halka), yaz
  //   ['yol']           yan yol: makaranın yanında ateşböcekli halka tırmanışı, tepede birleşir (187 gibi)
  //   ['sarkac']        ortada sarkaç; ['cark', yön] zikzak + çark + iki halka; ['yay'] yay halkası ve öbür yanda hedef
  //   ['gecit']         geçit: üç halkayı atlatır; ['ak'] üç halkalık zikzak + akıntı sütunu (akışla süzülür)
  // Par ana yoldaki tutunma sayısı + 4 (imza bölümleri gibi); su, akış ve ad tarifte.
  function rngNo(no) { var x = (no * 2654435761) >>> 0 || 1; return function () { return ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296); }; }
  function tarifYap(t, w) {
    return function (b) {
      var r = rngNo(t.no), sag = r() < 0.5, ana = 0, pay = t.no <= 176 ? 90 : 0;
      function j(a, c) { return Math.round(a + (r() * 2 - 1) * c); }
      function yanX(sg) { return sg ? j(272, 14) : j(88, 14); }
      function zik(n, dy, tur) {
        var xs = [];
        for (var i = 0; i < n; i++) { sag = !sag; xs.push(yanX(sag)); }
        if (tur) xs.forEach(function (x) { b.h(x, dy || 165, tur); }); else b.z(xs, dy || 165);
        ana += n;
      }
      function mak(k, o) {
        var M = !sag, ray = o.ray || 420;
        for (var i = 0; i < k; i++) {
          var mx = M ? j(276, 8) : j(84, 8), rr = ray + 20 * Math.floor(r() * 3);
          b.m(mx, i ? 380 : 175, rr, pay); ana++;
          if (i === 0 && o.yaz) b.yaz(M ? 90 : 270, -200, o.yaz);
          if (i < k - 1) { b.yan(M ? 150 : 210, 150).yan(M ? 300 : 60, 240); M = !M; }
        }
        if (o.tuzak) b.yan(M ? 300 : 60, 205, 'kor');
        b.yan(M ? 150 : 240, 150);
        var hx = M ? 250 : 130;
        if (o.cikis === 'hiz') b.h(hx, 360, 'hiz');
        else if (o.cikis === 'sarkac') b.h(180, 330, 'sarkac');
        else b.h(hx, 330, o.cikis);
        ana++;
        if (o.ff !== false) b.yan(M ? 170 : 300, 450, 'ff');
        sag = M;
        if (o.cikis === 'hiz') zik(2, 200);
      }
      function yol() {
        var M = !sag, f = function (x) { return M ? x : 360 - x; };
        b.yan(f(130), 160).yan(f(60), 320, 'ff').yan(f(140), 480).yan(f(210), 640).yan(f(100), 800, 'ff')
          .m(f(280), 175, 560, pay).h(f(190), 150);
        ana += 2; sag = M;
      }
      t.b.forEach(function (p) {
        var o = p[2] || {};
        if (p[0] === 'z') zik(p[1], p[2]);
        else if (p[0] === 'kor') zik(p[1], 165, 'kor');
        else if (p[0] === 'm') mak(p[1], o);
        else if (p[0] === 'yol') yol();
        else if (p[0] === 'sarkac') { b.h(j(178, 8), 170, 'sarkac'); ana++; }
        else if (p[0] === 'cark') { b.cark(j(178, 18), 190, p[1] || 1); ana++; zik(2, 190); }
        else if (p[0] === 'yay') {
          sag = !sag; var yx = sag ? j(240, 10) : j(120, 10), nx = sag ? j(90, 10) : j(270, 10);
          b.h(yx, 165, 'yay', Math.round(Math.atan2(nx - yx, 300) * 180 / Math.PI)).h(nx, 300); ana += 2; sag = !sag;
        }
        else if (p[0] === 'gecit') {
          sag = !sag; b.h(yanX(sag), 165, 'gecit', 1); ana++;
          var xs = []; for (var i = 0; i < 3; i++) { sag = !sag; xs.push(yanX(sag)); } b.z(xs, 165);
          sag = !sag; b.h(yanX(sag), 165, 'cikis', 1); ana++;
        }
        else if (p[0] === 'ak') { var ax = []; for (var q = 0; q < 3; q++) { sag = !sag; ax.push(yanX(sag)); } b.akz(ax, 165); ana += 2; }
      });
      w.par = ana + 4;
    };
  }
  var TARIF = [
    // ---- I · Sarnıç Ağzı: pay 90; 170 susuz, 171'den yavaş yükselen su ----
    { no: 170, ad: 'Dönen Halka', akis: 6, b: [['z', 3], ['m', 1, { yaz: 'Bırakılan halka dibe döner.' }], ['z', 3], ['m', 1], ['z', 2]],
      ipucu: 'Bıraktığın makara rayın dibine döner. Kaçırırsan yeniden binebilirsin.' },
    { no: 171, ad: 'İlk Su', akis: 7, su: 40, b: [['z', 3], ['m', 1], ['z', 3], ['m', 1], ['z', 3]],
      ipucu: 'Su yükseliyor. Tepede asılı kalan akışı kaybeder, ama su yavaş: acele etme.' },
    { no: 172, ad: 'Kısa Ray', akis: 7, su: 40, b: [['z', 2], ['m', 1, { ray: 380 }], ['z', 2], ['m', 2, { ray: 380 }], ['z', 3]],
      ipucu: 'Kısa raylar: altın parça çabuk gelir.' },
    { no: 174, ad: 'Yan Yol', akis: 7, su: 40, b: [['z', 3], ['yol'], ['z', 3], ['m', 1, { ff: false }], ['z', 2]],
      ipucu: 'Makara hızlı. Yanındaki halkalarda ateşböcekleri var.' },
    { no: 175, ad: 'Sığ Kemer', akis: 8, su: 45, b: [['z', 3], ['m', 1], ['z', 2], ['m', 2], ['z', 3]],
      ipucu: 'Altın parçada bırakan kemerin üstündeki halkaya uçar.' },
    // ---- II · Taş Kemerler: pay 70, yükselen su ----
    { no: 178, ad: 'Kor ve Makara', akis: 8, su: 50, b: [['z', 2], ['kor', 2], ['m', 1], ['kor', 2], ['m', 1, { cikis: 'kor' }], ['z', 3]],
      ipucu: 'Kor sönmeden makaraya geç.' },
    { no: 179, ad: 'Taş Kemerler', akis: 8, su: 50, b: [['z', 3], ['m', 1, { cikis: 'hiz' }], ['kor', 2], ['m', 2], ['z', 3]],
      ipucu: 'Makaradan hız halkasına, sonra kor halkalardan makaralara.' },
    { no: 181, ad: 'Kemer Altı', akis: 8, su: 50, b: [['z', 3], ['sarkac'], ['m', 1, { cikis: 'sarkac' }], ['z', 2], ['m', 2], ['z', 2]],
      ipucu: 'Sarkaç ve makara: ikisinde de zamanı bekle.' },
    { no: 182, ad: 'Çark ve Makara', akis: 8, su: 50, b: [['z', 3], ['m', 1], ['z', 1], ['cark', 1], ['m', 1], ['z', 2]],
      ipucu: 'Çarkın itişi ile makaranın itişi ayrı anlarda: önce biri, sonra öbürü.' },
    { no: 183, ad: 'Kemer Yolu', akis: 9, su: 50, b: [['z', 3], ['m', 1, { cikis: 'hiz' }], ['z', 1], ['cark', -1], ['m', 2], ['z', 2]],
      ipucu: 'Hız halkası, çark ve iki makara: akışı koparma.' },
    { no: 184, ad: 'Yay ve Ray', akis: 8, su: 50, b: [['z', 3], ['m', 1], ['z', 1], ['yay'], ['z', 1], ['m', 1], ['z', 2]],
      ipucu: 'Yay halkası seni öbür yana fırlatır; tepede süzülürken sıradakine tutun.' },
    { no: 185, ad: 'Dar Geçit', akis: 8, su: 50, b: [['z', 3], ['m', 1], ['z', 3], ['gecit'], ['m', 2], ['z', 2]],
      ipucu: 'Geçide tutun: yukarıda çıkarsın.' },
    // ---- III · Su Kanalları: izleyen su 22 m (195: 18 m) ----
    { no: 188, ad: 'Kanal', akis: 8, takip: 22, b: [['z', 3], ['m', 1], ['z', 3], ['m', 2], ['z', 3]],
      ipucu: 'Su artık seni izliyor. Durmadan çık.' },
    { no: 189, ad: 'Akıntı ve Makara', akis: 9, takip: 22, b: [['z', 3], ['ak'], ['m', 1], ['z', 2], ['ak'], ['m', 1], ['z', 2]],
      ipucu: 'Akış sürerken akıntı seni yukarı taşır; oradan makaraya geç.' },
    { no: 191, ad: 'Su Kapağı', akis: 8, takip: 22, b: [['z', 3], ['m', 2], ['z', 3], ['m', 1], ['z', 3]],
      ipucu: 'İki makara art arda, sonra bir tane daha.' },
    { no: 192, ad: 'Dönen Kanal', akis: 9, takip: 22, b: [['z', 3], ['m', 1], ['z', 1], ['cark', 1], ['m', 2], ['z', 2]],
      ipucu: 'Çarktan makaraya: çark seni öbür yana atar.' },
    { no: 193, ad: 'Tuzak Halka', akis: 7, takip: 22, b: [['z', 3], ['m', 1, { tuzak: true }], ['z', 3], ['m', 1, { tuzak: true }], ['z', 2]],
      ipucu: 'Rayın yanındaki kor halka söner. Öbür yandakine tutun.' },
    { no: 194, ad: 'Kanal Yolu', akis: 9, takip: 22, b: [['z', 3], ['m', 1, { cikis: 'hiz' }], ['kor', 2], ['m', 2], ['z', 3]],
      ipucu: 'Hız ve kor halkaları arasında makaralar.' },
    { no: 195, ad: 'Taşkın', akis: 9, takip: 18, b: [['z', 3], ['m', 2], ['z', 2], ['m', 1], ['z', 3]],
      ipucu: 'Su çok yakın. Makarada altın parçayı kaçırma.' },
    // ---- IV · Büyük Havuz: izleyen su 18 m ----
    { no: 198, ad: 'Havuz Kenarı', akis: 9, takip: 18, b: [['z', 3], ['sarkac'], ['m', 1], ['z', 2], ['m', 2, { cikis: 'sarkac' }], ['z', 3]],
      ipucu: 'Makaradan sarkaca, sarkaçtan makaraya.' },
    { no: 199, ad: 'Yosun', akis: 9, takip: 18, b: [['z', 3], ['kor', 2], ['m', 2], ['kor', 2], ['m', 1], ['z', 3]],
      ipucu: 'Yosunlu halkalar kor gibi söner: oyalanma.' },
    { no: 201, ad: 'Derin Su', akis: 8, takip: 18, b: [['z', 3], ['m', 2], ['z', 1], ['cark', -1], ['m', 2], ['z', 2]],
      ipucu: 'Dört makara ve bir çark. Su derin, yol uzun.' },
    { no: 202, ad: 'Kemer Kulesi', akis: 10, takip: 18, b: [['z', 3], ['m', 2, { cikis: 'hiz' }], ['z', 1], ['yay'], ['z', 1], ['m', 2], ['z', 2]],
      ipucu: 'Makara, hız, yay: üç itiş, her biri kendi anında.' },
    { no: 203, ad: 'Uzun Ray', akis: 8, takip: 18, b: [['z', 3], ['m', 1, { ray: 560 }], ['ak'], ['m', 2, { ray: 480 }], ['z', 3]],
      ipucu: 'Uzun rayda sabret. Akıntı akış sürerken taşır.' },
    { no: 204, ad: 'Son Kanal', akis: 10, takip: 18, b: [['z', 3], ['m', 1, { cikis: 'hiz' }], ['kor', 2], ['m', 1], ['z', 1], ['cark', 1], ['m', 2, { cikis: 'sarkac' }], ['z', 2]],
      ipucu: 'Son kanal: hız, kor, çark, sarkaç ve dört makara.' }
  ];
  function tarif(no) { for (var i = 0; i < TARIF.length; i++) if (TARIF[i].no === no) { var t = TARIF[i], w = { no: t.no, ad: t.ad, akis: t.akis, su: t.su, takip: t.takip, ipucu: t.ipucu }; w.yap = tarifYap(t, w); return kur(w); } return null; }
  // Bölüm tanımını Hikâye bölümleriyle aynı alanlarla tamamlar (asılı başlangıç, düşüş sınırı, boş atış kuralı, akış payı)
  function deneme(i, liste) {
    var t = (liste || DENEME)[(i | 0) - 1];
    if (!t) return null;
    var d = JSON.parse(JSON.stringify(t));
    d.deneme = i; d.bolge = liste === MAKARA ? 4 : 1; d.asiliBasla = 50; d.dusus = 520; d.bosKilit = 0.4; d.bosBirak = true; d.comboHang = 0.55; // v0.99.48: makara denemeleri Sarnıç görünüşünde (bolge 4)
    d.fireflies = d.fireflies || []; d.yazilar = d.yazilar || [];
    return d;
  }
  function imza(no) { for (var i = 0; i < IMZA.length; i++) if (IMZA[i].no === no) return kur(IMZA[i]); return null; }
  var api = { deneme: deneme, denemeSayi: DENEME.length, makara: function (i) { return deneme(i, MAKARA); }, makaraSayi: MAKARA.length,
    imza: imza, imzaNo: function () { return IMZA.map(function (t) { return t.no; }); },
    tarif: tarif, tarifNo: function () { return TARIF.map(function (t) { return t.no; }); },
    bolum: function (no) { return imza(no) || tarif(no); } }; // v0.99.52: 167–206 hepsi (15 imza + 25 tarif)
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KuyuSarnic = api;
})(this);
