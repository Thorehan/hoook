/* Hoook · Sarnıç (Paket 1, İstişare 7 §6; Fable görevi 06/12/2026). Aşama 1: yüzen halka denemesi.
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
  // Bölüm tanımını Hikâye bölümleriyle aynı alanlarla tamamlar (asılı başlangıç, düşüş sınırı, boş atış kuralı, akış payı)
  function deneme(i) {
    var t = DENEME[(i | 0) - 1];
    if (!t) return null;
    var d = JSON.parse(JSON.stringify(t));
    d.deneme = i; d.bolge = 1; d.asiliBasla = 50; d.dusus = 520; d.bosKilit = 0.4; d.bosBirak = true; d.comboHang = 0.55;
    d.fireflies = d.fireflies || []; d.yazilar = d.yazilar || [];
    return d;
  }
  var api = { deneme: deneme, denemeSayi: DENEME.length };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KuyuSarnic = api;
})(this);
