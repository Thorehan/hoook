// Hoook · tırmanma yarışı parçaları (Görev 38, v0.99.110; docs/yaris.md). Yalnız ?yaris=2 ile kullanılır (js/yaris.js dizer).
// Elle yazılır ve düzenlenir. Birim: 20 birim = 1 m, ekran 360 birim geniş (kenar duvarları 16).
// Her parça:
//   ad     kısa ad (tekil)          tur   'akis' düz akış · 'beceri' mevcut türlerden beceri · 'hiz' hız halkalı · 'catal' iki yol
//   zor    1 kolay … 3 zor (dizilimde zorluk baştan sona hafif artar)   h   parçanın boyu (birim)
//   halka  [x, u, tür?, ek?]: u parçanın dibinden YUKARI (birim). tür yoksa sade halka; 'sarkac' (u en alt nokta), 'kor', 'hiz', 'yay' (ek: okun açısı, eksi sol)
//   ahsap  [x, u, genişlik, boy]: ahşap panel (kanca saplanır); u panelin alt ucu
//   catal  { kolay: 'sol' | 'sag', alt: u, ust: u }: iki yolun yan yana olduğu bant; zor yol öbür yanda
// BAĞLANTI KURALI (js/yaris.js → baglantiHata, tools/yaris-test.js denetler): en alttaki halka u = 0 ve x 110–250 arasında (giriş);
// en üstteki halka u = h − 220 … h − 160 ve x 110–250 arasında (çıkış); bir sonraki parçanın girişi bu parçanın h'sinde başlar.
// Böylece her çıkıştan her girişe dikey 160–220, yatay en çok 140 birim kalır (kanca menzili 300). Panel parçanın içinde kalır.
(function (root) {
  'use strict';
  var PARCALAR = [
    // ---- düz akış ----
    { ad: 'zikzak', tur: 'akis', zor: 1, h: 760,
      halka: [[180, 0], [110, 190], [250, 380], [140, 570]] },
    { ad: 'genis-zikzak', tur: 'akis', zor: 1, h: 800,
      halka: [[150, 0], [70, 200], [230, 400], [130, 610]] },
    { ad: 'merdiven', tur: 'akis', zor: 2, h: 880,
      halka: [[200, 0], [290, 180], [290, 360], [170, 540], [130, 700]] },
    { ad: 'uzun-zikzak', tur: 'akis', zor: 2, h: 960,
      halka: [[180, 0], [100, 190], [240, 380], [110, 570], [240, 760]] },
    // ---- beceri (mevcut türler) ----
    { ad: 'sarkac', tur: 'beceri', zor: 2, h: 900,
      halka: [[180, 0], [100, 190], [180, 400, 'sarkac'], [250, 560], [150, 720]] },
    { ad: 'ahsap-duvar', tur: 'beceri', zor: 2, h: 900,
      halka: [[180, 0], [110, 190], [230, 400], [120, 560], [150, 700]],    // panelin her noktasından menzilde bir halka kalır
      ahsap: [[16, 220, 30, 200], [314, 420, 30, 200]] },
    { ad: 'kor', tur: 'beceri', zor: 2, h: 960,
      halka: [[180, 0], [100, 190, 'kor'], [240, 380, 'kor'], [120, 570, 'kor'], [200, 760]] },
    { ad: 'yay', tur: 'beceri', zor: 3, h: 920,
      halka: [[180, 0], [120, 190, 'yay', 15], [250, 520], [160, 720]] },
    { ad: 'cift-sarkac', tur: 'beceri', zor: 3, h: 980,
      halka: [[180, 0], [110, 220, 'sarkac'], [250, 470, 'sarkac'], [130, 640], [210, 780]] },
    // ---- hız halkalı (az) ----
    { ad: 'hiz-orta', tur: 'hiz', zor: 2, h: 1100,
      halka: [[180, 0], [110, 190], [180, 380, 'hiz'], [250, 600], [150, 800], [170, 900]] },
    { ad: 'hiz-yan', tur: 'hiz', zor: 3, h: 1140,
      halka: [[180, 0], [250, 190, 'hiz'], [130, 410], [230, 640], [130, 820], [160, 930]] },
    // ---- çatal: kolay-yavaş yol ile zor-hızlı yol yan yana ----
    // Kolay yol sık ve küçük adımlı (her kancada ~6 m, hata bağışlar); zor yol zamanlama ister (sarkaç, kor, yay, hız halkası) ve daha az kanca.
    { ad: 'catal-sarkac-sag', tur: 'catal', zor: 2, h: 1100, catal: { kolay: 'sol', alt: 0, ust: 900 },
      halka: [[180, 0], [100, 140], [50, 270], [110, 400], [50, 530], [110, 660], [60, 790],   // kolay: sık zikzak
        [270, 280, 'sarkac'], [270, 620, 'sarkac'],                                          // zor: iki sarkaç
        [180, 900]] },
    { ad: 'catal-sarkac', tur: 'catal', zor: 3, h: 1150, catal: { kolay: 'sag', alt: 0, ust: 960 },
      halka: [[180, 0], [260, 140], [310, 270], [250, 400], [310, 530], [250, 660], [310, 790], // kolay: sık zikzak
        [90, 300, 'sarkac'], [90, 640, 'sarkac'],                                            // zor: iki sarkaç
        [180, 960]] },
    { ad: 'catal-hiz', tur: 'catal', zor: 3, h: 1200, catal: { kolay: 'sol', alt: 0, ust: 1010 },
      halka: [[180, 0], [100, 140], [50, 270], [110, 400], [50, 530], [110, 660], [50, 790], [110, 900], // kolay: sık zikzak
        [270, 200, 'hiz'], [280, 420], [270, 780],                                            // zor: hız halkası, menzildeki halka ve uzak halka
        [180, 1010]] },
    { ad: 'catal-yay', tur: 'catal', zor: 3, h: 1150, catal: { kolay: 'sag', alt: 0, ust: 960 },
      halka: [[180, 0], [260, 140], [310, 270], [250, 400], [310, 530], [250, 660], [310, 790], // kolay: sık zikzak
        [90, 220, 'yay', -8], [100, 760],                                                    // zor: yay ve uzak halka
        [180, 960]] },
    { ad: 'catal-kor', tur: 'catal', zor: 2, h: 1100, catal: { kolay: 'sag', alt: 0, ust: 900 },
      halka: [[180, 0], [260, 140], [310, 270], [250, 400], [310, 530], [250, 660], [310, 790], // kolay: sık zikzak
        [80, 270, 'kor'], [80, 560, 'kor'], [80, 850, 'kor'],                                // zor: seyrek kor sütunu (1,5 sn sonra bırakır)
        [180, 900]] }
  ];
  var api = { PARCALAR: PARCALAR };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KuyuYarisParca = api;
})(typeof window !== 'undefined' ? window : this);
