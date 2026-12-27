// Hoook · öğretim yolu (Görev 40, v0.99.112; docs/yaris.md → "Öğretim yolu"). Yalnız ?yaris=2 ile: yedi kısa ders, her biri tek fikir,
// sonra tırmanma yarışı açılır. Dersler yarışın tek başına koşusunda oynanır (js/kapisma.js → Taraf 'tirman'): kanca, boşa atış, düşünce son
// halkaya dönüş ve bitiş çizgisi yarıştakiyle aynı. Kuyular elle yazılı ve sabittir (tohum yok); 7. ders yarışın kendi parçalarından.
// ?ogretim=0 dersleri atlar (bu cihazda kalır, localStorage 'hoook.ogretim'), ?ogretim=1 baştan başlatır. İlerleme deneme kaydında (save.yaris.ders).
//   ad, kural   başlangıç kartındaki başlık ve tek cümle      halka  [x, u]: u ilk halkadan YUKARI (birim, 20 = 1 m)
//   yazi        [u, x, metin]: duvar yazısı (sol 98, sağ 262)   sure   süre sayacı görünür (yalnız mini yarış)
//   isaretPay   nişan çizgisi ve işaretler kuyunun bu kadarına dek açık (1: hep)
//   suzul       halkalar yan yana ve aynı hizada: asılıyken hedef yok, bırakıp süzülmek gerekir (ölçüm botu da bırakır)
(function (root) {
  'use strict';
  var YR = (root && root.KuyuYaris) || (typeof require === 'function' ? require('./yaris.js') : null);
  var RANKED_MAC = 3; // öğretimden sonra bu kadar canlı Sıradan maçı bitince Ranked açılır (v0.99.113; ?ranked=1 denemede atlar)
  var ISARET_YOK = 'Buradan sonra işaret yok: halkalara bak.';
  var DERSLER = [
    { ad: 'Yukarı', kural: 'Halka hangi yandaysa ekranın o yanına bas.', isaretPay: 1,
      halka: [[180, 0], [100, 170], [240, 340], [110, 510], [55, 680], [180, 850], [285, 1020], [150, 1190], [250, 1360], [305, 1530], [170, 1700], [80, 1870], [210, 2040], [120, 2210], [230, 2380], [180, 2560]],
      yazi: [[70, 262, 'Basılı tut: ipe sarılırsın.'], [600, 262, 'Aynı yanda bir halka daha: yine o yana bas.']] },
    { ad: 'Boşa atış', kural: 'O yanda halka yoksa kanca boşa gider ve ipin bırakılır.', isaretPay: 1,
      halka: [[180, 0], [110, 170], [55, 340], [160, 510], [240, 680], [305, 850], [200, 1020], [110, 1190], [55, 1360], [170, 1530], [270, 1700], [170, 1870], [90, 2040], [200, 2210], [290, 2380], [180, 2550]],
      yazi: [[60, 262, 'Bu yanda halka yok. Bas ve gör: yalnız yere inersin.'], [250, 262, 'Önce bak, sonra bas.']] },
    { ad: 'İki halka', kural: 'Aynı yanda iki halka varsa kenara en yakın olana tutunursun.', isaretPay: 1,
      // her düğümde bir yanda iki halka: kenardaki bazen alçak (öbür yan daha iyi), bazen yüksek
      halka: [[180, 0], [120, 180], [300, 330], [200, 390], [150, 560], [50, 690], [90, 780], [260, 740], [160, 940], [310, 1130], [220, 1080], [190, 1310], [50, 1400], [120, 1520], [290, 1490],
        [170, 1680], [305, 1850], [230, 1900], [180, 2050], [45, 2130], [100, 2270], [290, 2230], [180, 2420], [180, 2600]],
      yazi: [[290, 98, 'Sağda iki halka: kenara yakın olana gidersin.'], [640, 262, 'Hangi yan daha yukarı götürür?']] },
    { ad: 'Biraz düş', kural: 'Kanca aşağıya atılmaz. Halka senin hizandaysa bırak, biraz düş, sonra bas.', isaretPay: 1, suzul: true,
      // üçlü: kıyıdaki halkadan yukarısı menzil dışı; aynı hizadaki öbür halkaya ancak bırakıp süzülünce basılır, yol onun üstünden sürer
      halka: [[110, 0], [90, 230], [290, 230], [310, 430], [270, 630], [70, 630], [50, 830], [90, 1030], [290, 1030], [310, 1230], [270, 1430], [70, 1430], [50, 1630], [90, 1830], [290, 1830], [310, 2030], [270, 2230], [70, 2230], [50, 2430], [180, 2610]],
      yazi: [[150, 262, 'Bırak, biraz düş, sonra bas.'], [740, 180, 'Aşağıdaki halkaya kanca atılmaz.']] },
    { ad: 'TAM', kural: 'İp halkaya varmadan hemen önce bırak: TAM! Üç TAM üst üste seni fırlatır.', isaretPay: 1,
      halka: [[180, 0], [90, 200], [240, 400], [110, 600], [250, 800], [120, 1000], [260, 1200], [110, 1400], [250, 1600], [120, 1800], [260, 2000], [110, 2200], [240, 2400], [120, 2600], [250, 2800], [180, 2990]],
      yazi: [[100, 262, 'Varmadan hemen önce bırak: TAM!'], [500, 262, 'Üç TAM üst üste: fırlarsın.']] },
    { ad: 'Akış', kural: 'Varmadan bırak, havada sıradakine bas. Düşmeden sürdürürsen akış seni fırlatır.', isaretPay: 1,
      halka: [[180, 0], [100, 190], [250, 380], [130, 570], [60, 750], [190, 940], [300, 1120], [180, 1310], [80, 1500], [220, 1690], [300, 1870], [170, 2060], [60, 2240], [190, 2430], [270, 2620], [150, 2810], [180, 2990]],
      yazi: [[95, 262, 'Asılı bekleme: hep havada kal.'], [660, 262, 'Akışta üç TAM: bir fırlatma daha.']] },
    { ad: 'Mini yarış', kural: 'Bitişe en kısa sürede var', isaretPay: 0.5, sure: true,
      parcalar: ['zikzak', 'genis-zikzak', 'merdiven', 'uzun-zikzak'],
      yazi: [[1700, 98, ISARET_YOK]] }
  ];
  var A = YR.AYAR;
  // v0.99.193: 7. ders yarışın kendisi. Yarış açık değilken (yalnız kanca 2 ve hız 2 herkeste, haber kartından gelen oyuncu) dersler 6'da biter
  var YARIS_VAR = !(typeof window !== 'undefined' && window.KuyuGorunum && window.KuyuGorunum.yaris === false), SAYI = YARIS_VAR ? DERSLER.length : DERSLER.length - 1;
  function ders(n) { return DERSLER[n - 1] || null; }
  // n. dersin kuyusu (motorun def biçimi; yarış kuyusuyla aynı alanlar)
  function kur(n) {
    var D = ders(n); if (!D) return null;
    var def = YR.kuyu(n, { parcalar: D.parcalar || [] }), taban = def.start[1] - A.ilkU, sonY = null;
    if (D.halka) {
      D.halka.forEach(function (h) { var g = [h[0], taban - h[1]]; def.rings.push(g); if (sonY == null || g[1] < sonY) sonY = g[1]; });
      def.bitisY = sonY + A.bitisPay; def.bitisM = (def.start[1] - def.bitisY) / 20; def.H = def.start[1] - sonY + 200;
    }
    def.kapisma = 'tirman'; def.id = 'ogretim' + n; def.name = D.ad; def.ogretim = n;
    if (D.suzul) def.suzul = true;
    def.isaretY = def.start[1] - (def.start[1] - def.bitisY) * D.isaretPay; // Çıra bu yüksekliği geçince nişan yardımı kapanır
    // v0.99.199: işaretler kuyunun sonuna dek kalır, yarıda yalnız çizgi biter (?isaret=0: ikisi de biter)
    var ISR = typeof window !== 'undefined' && !!(window.KuyuGorunum && window.KuyuGorunum.isaret);
    def.yazilar = (D.yazi || []).map(function (y) { return { x: y[1], y: taban - y[0], m: ISR && y[2] === ISARET_YOK ? 'Buradan sonra çizgi yok: halkalara bak.' : y[2] }; });
    return def;
  }
  // Atla: ?ogretim=0 (kalıcı), ?ogretim=1 geri açar ve ilerlemeyi sıfırlar
  var atla = false, bastan = false;
  if (typeof location !== 'undefined' && typeof localStorage !== 'undefined') try {
    var m = /[?&]ogretim=(0|1)(&|$)/.exec(location.search);
    if (m) { if (m[1] === '0') localStorage.setItem('hoook.ogretim', '0'); else { localStorage.removeItem('hoook.ogretim'); bastan = true; } }
    atla = localStorage.getItem('hoook.ogretim') === '0';
  } catch (e) {}
  // k: save.yaris (yoksa null). Biten ders sayısı; bitti mi (ya da atlandı mı); Ranked satırı için kalan maç
  function biten(k) { return Math.max(0, Math.min(SAYI, (k && k.ders) | 0)); }
  // k.eski: yarış açıldığında ilerlemesi olan oyuncu (game.js). Dersler ona zorunlu değil: ilk yarıştan önce bir kez teklif edilir, yanıt k.teklif = 1
  function bitti(k) { return api.atla || biten(k) >= SAYI || !!(k && k.eski && k.teklif); }
  function teklifGerek(k) { return !!(k && k.eski) && !bitti(k); }
  var rankedAtla = typeof location !== 'undefined' && /[?&]ranked=1(&|$)/.test(location.search || '');
  function rankedKalan(k) { return rankedAtla ? 0 : Math.max(0, RANKED_MAC - Math.max(0, (k && k.mac) | 0)); }
  var api = { DERSLER: DERSLER, SAYI: SAYI, YARIS_VAR: YARIS_VAR, teklifGerek: teklifGerek, RANKED_MAC: RANKED_MAC, atla: atla, bastan: bastan, ders: ders, kur: kur, biten: biten, bitti: bitti, rankedKalan: rankedKalan };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KuyuOgretim = api;
})(typeof window !== 'undefined' ? window : this);
