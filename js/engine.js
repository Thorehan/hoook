/* Kuyu — kanca fiziği ve kurallar (çizimden bağımsız). Tarayıcıda window.KuyuEngine, Node'da module.exports.

   Dünya: genişlik 360 birim, y aşağı doğru artar. Bölüm modunda taban y = H, kova üstte.
   Sonsuz modda (def.endless) kuyu yukarı doğru def.extend(sim) ile üretilir, y eksiye gider.

   Kural: kanca hafif şeyi (kutu) sana çeker, ağır şeye (halka, ahşap) seni çeker.
   Taş kancayı tutmaz. Diken öldürür. Su aşağıdan yükselir.

   Denge: Asılı kalmak bedava değil.
   - Tutunma gücü: ipin ucunda asılıyken (tam sarılmış) süre sayar; def.grip saniyeyi geçince el kayar.
   - Akış: ip tam sarılmadan bırakıp (fırlayıp) havadayken sıradaki noktaya tutunursan akış sayacı artar.
     Uzun asılı kalmak, yere basmak ya da havada çok kalmak akışı bozar.
*/
(function (root) {
  'use strict';

  var CFG = {
    W: 360, WALL: 16,
    G: 1500,            // yerçekimi (birim/s²)
    R: 11,              // oyuncu yarıçapı
    HOOK_SPEED: 2600,   // kanca uçuş hızı
    HOOK_BACK: 3400,    // geri sarılma hızı
    HOOK_MAX: 300,      // menzil
    REEL: 760,          // ip sarma hızı
    MIN_LEN: 24,        // asılı kalınca ip boyu
    BOX_R: 13,
    BOX_ZEMIN: 0.85,    // yerdeki kutunun yatay hızı her adım bu oranla söner
    RING_R: 10,
    DT: 1 / 120,
    MAXV: 1150,
    GRIP: 2.2,          // varsayılan tutunma süresi (s); seviye def.grip ile değiştirir
    EARLY: 0.25,        // bu süreden kısa asılıp bırakmak "fırlama" sayılır
    COMBO_HANG: 0.45,   // bundan uzun asılı kalmak akışı bozar
    COMBO_AIR: 1.1,     // havada bundan uzun tutunmadan kalmak akışı bozar
    KOR_SN: 1.5,        // kor halka (v0.69): tutunduktan bu kadar sonra söner ve seni bırakır (yayı görüp davranan yavaş oyuncu geçer; hiç tepki vermeyen takılır)
    KOR_SOGUK: 1.0,
    // Sarkıt (v0.99.21, İstişare 10 denemesi, yalnız "Sarkıt günü" kuralında): halkanın üstünde sabit ritimle düşer.
    // Döngü SARKIT_P sn: bekler, SARKIT_UYARI'dan itibaren titrer (haber), SARKIT_DUS'ta düşer, SARKIT_CARP'ta halkadan geçer,
    // SARKIT_BUY'dan sonra yeniden oluşur. Yalnız o halkaya asılıysan ipi koparır (yanmak yok). Son SARKIT_KIL sn içinde
    // o halkadan ayrılmak kıl payıdır (halka ustalığı).
    SARKIT_P: 4.0, SARKIT_UYARI: 2.0, SARKIT_DUS: 3.0, SARKIT_CARP: 3.15, SARKIT_BUY: 3.3, SARKIT_KIL: 0.3,
    CARK_R: 50,         // döner çark (v0.70): halkaların merkeze uzaklığı (birim)
    CARK_T: 4.5,        // bir tam tur (sn); yön çarkın yerinden (deterministik)
    CARK_N: 3,          // çarktaki halka sayısı
    AKINTI_A: 3200,     // akıntı sütunu (v0.71): akış sürerken (x2+) içindeyken yukarı ivme (yerçekimini yener; birim/s²)
    AKINTI_V: 600,      // ...en çok bu hızla yükseltir (birim/sn)
    AKINTI_W: 80,       // sütun genişliği (birim)
    YUZEN_PAY: 64,      // yüzen halka (Sarnıç, v0.99.45 denemesi): halka suyun bu kadar üstünde yüzer; asılı Çıra suyun ~40 birim üstünde kalır
    // Makara halkası (Sarnıç, v0.99.46 denemesi): tutunup ip sarılınca halka rayında yukarı taşır; doğru anda bırakış hızlandırır.
    MAKARA_V: 640,      // taşıma hızı (birim/sn); REEL 760'tan az: taşınmak tek başına en yüksek hızı büyütmez
    MAKARA_A: 5000,     // kalkışta hızlanma (birim/sn²)
    MAKARA_FREN: 6000,  // rayın tepesinde fren (birim/sn²); fren payı V²/2F ≈ 34 birim
    MAKARA_PENCERE: 70,  // doğru an: frenden hemen önceki bu kadar ray (≈0,11 sn; v0.99.47'de 120'den daraldı); burada bırakan itiş alır. Halka kendi payını verebilir: [x, alt, 'makara', üst, pencere]
    MAKARA_ITIS: 520,   // doğru anda bırakınca ek yukarı itiş (halkanın o anki hızıyla orantılı; v0.99.47'de 420'den büyüdü; hız tavanı MAXV yine geçerli)
    MAKARA_KALDIR: 0.75, // v0.99.47: doğru anda bırakıştan sonra, yükseliş sürdükçe yerçekimi bu kadarı (hız tavanını aşmadan daha yükseğe fırlatır)
    MAKARA_DON: 260,    // bırakılan halka rayın dibine bu hızla döner; dönerken yeniden tutulabilir
    CARK_ITIS: 300,     // halka yükselirken bırakınca ek yukarı itiş (en çok; halkanın yükselme payıyla orantılı)     // sönen kor halka bu kadar süre tutulamaz (kanca geçer, nişan saymaz), sonra yeniden kızarır
    UP_RISE: 60,        // nişan: bundan az yükselen hedef "yanda" sayılır (3 m)
    UP_ANGLE: 45,       // nişan: bundan düz açıdaki hedef "yanda" sayılır (derece)
    NEAR_V: 40,         // yatayda bu kadar yakın (tam tepedeki) hedef iki taraftan da alınır
    GATE_W: 56,         // rüzgâr şeridi: merkezden sağa-sola bu kadar (toplam 112 birim genişlik)
    YAY_V: 820,         // yay halkası: ulaşınca okun yönüne bu hızla fırlatır (birim/sn)
    YAY_FLOAT: 1.0,     // fırlatmanın tepesinde bu kadar süzülürsün (yavaş oyuncuya dokunma zamanı)
    YAY_FALL: 70,       // süzülürken en çok bu hızla alçalırsın (birim/sn)
    GECIT_LEN: 80,      // geçit: girişe bu kadar yaklaşınca çıkışa taşınırsın (akışla erken basan da girer)
    SARKAC_L: 100,      // sarkaç halka: zincir boyu (birim)
    SARKAC_AMP: 33,     // en büyük açı (derece): halka ±55 birim sallanır
    SARKAC_T: 2.6,      // bir tam salınım (sn)
    BOOST: 650,         // hız halkasından bırakınca eklenen yukarı hız (birim/sn)
    WATER_GRACE: 1.0,   // ilk halkaya tutunduktan bu kadar sonra su yükselmeye başlar
    RESCUE_MAX: 1000,   // kurtarma kancası: menzilde hedef yokken en yakın yukarıdaki hedefe bu kadar uzağa atılır
    SPEED_BASE: 200,    // hız çarpanı bu serbest uçuş hızından sonra başlar
    SPEED_TOP: 1150,    // bu hızda çarpan en yüksek (x1,5)
    TAM_PENCERE: 70,    // tam zamanında bırakma: ip halkaya bu kadar kala (≈0,09 sn) bırakılırsa
    TAM_SARIM: 80,      // ...ve o tutunuşta ip en az bu kadar sarıldıysa (yakın halkada kendiliğinden olmasın)
    TAM_PTS: 10,        // sonsuz mod: tam zamanında bırakma puanı (bölüm ödülünü değiştirmez)
    AKIS_PENCERE: 130,  // akış zamanlama ister: ip halkaya bundan uzaktayken (sarılırken) bırakmak akış sayılmaz
    BEKLE_VY: 150,      // nişan beklemesi: bundan hızlı yükselirken...
    BEKLE_EK: 110,      // ...yukarı hedef menzilin en çok bu kadar ötesindeyse kanca hemen aşağıya atılmaz
    BEKLE_SN: 0.35,     // en çok bu kadar beklenir; hedef menzile girmezse aşağıdakine atılır
    GEC_VY: 450,        // geç basma payı yalnız düşüş bu hızı geçmeden (tepe noktasının ~0,3 sn ardı)
    GEC_EK: 70,         // geç basma payı (v0.57): havada yukarı hedef menzilin bu kadar ötesindeyse ve kanca aksi hâlde geriye/boşa
                        // gidecekse kanca ona uzanır (tepe noktasını geçip düşmeye başlayan insan oyuncu geriye atılmasın)
    USTALIK_TAM: 0.05,  // çarpanın ustalık payı: her TAM bırakış...
    USTALIK_MAX: 0.5,   // ...en çok bu kadar (hız payıyla birlikte en çok x2,00)
    ZINCIR_N: 3,        // ateşböceği zinciri: sıralı bu kadar ateşböceği...
    ZINCIR_BONUS: 3,
    ZINCIR_R: 12,       // zincir ateşböceğini alma yarıçapı (Çıra'nın yarıçapına eklenir)
    ZINCIR_HALKA_R: 40, // halkadaki zincir ateşböceğini yakından geçerek alma yarıçapı (tutununca her zaman alınır)    // ...hepsi akış sürerken alınırsa bu kadar ateşböceği (tek tek alınanlar sayılmaz)
    GUC_FENER: 8,       // güçlendirme (Sonsuz/Günlük, İstişare 2): fener bu kadar saniye ateşböceklerini çeker...
    GUC_FENER_R: 150,   // ...bu yarıçaptan (zincir ve fırlatma yolu ateşböcekleri hariç: onlar beceri ister)
    GUC_KANAT: 3,       // kanat: bu kadar saniye otomatik yükseliş...
    GUC_KANAT_V: 460,   // ...bu hızla (birim/sn); kanca atılmaz, sonunda yukarı hızla serbest kalırsın
    TAM_ITIS: 200,      // tam zamanında bırakış ek yukarı itiş verir (birim/sn)
    TAM_SERI_ITIS: 150, // art arda her 3. tam bırakışta bunun kadar daha
    ALEV_ESIK: [2, 4, 7],        // alevlenme: akış sürerken bu kadar TAM bırakış yapınca Çıra alevlenir (1, 2, 3); akış bitince söner
    ALEV_ITIS: [150, 250, 350],  // alevliyken erken bırakış (fırlama) bu kadar ek yukarı itiş verir
    // (kanca uçuşu ve ip sarma hızı aynı kalır; hız halkası gibi yalnızca bırakış anında itiş: karar 2026-11-11)
    COMBO_PTS: 3,       // sonsuz mod: akışlı her tutunma min(akış, COMBO_CAP) × bu kadar puan
    COMBO_CAP: 12,
    // Kanca 2 denemesi (Görev 34, v0.99.105; ?kanca=2, Node'da KANCA=2; docs/kanca2.md). Kapalıyken hiçbiri kullanılmaz.
    K2_BEKLE_SN: 0.08,  // erken basış ve giriş tamponu: en çok bu kadar beklenir, daha erkeni boşa atış
    K2_YAKIN_V: 40,     // yatayda Çıra'ya bu kadar yakın hedef iki yanın da adayı (bugünkü NEAR_V)
    K2_YUKARI: 30,      // aday: tutunulan noktadan (havadaysan Çıra'dan) bundan fazla yukarıdaki hedef (bugünkü eşik)
    K2_SUZUL_V: 0,      // ipsiz düşüşün yumuşakça yaklaştığı hız (birim/sn); 0: sınır yok, düşüş canlı oyunla aynı (v0.99.130, Törehan 22/12; önce 460). ?suzul=N / SUZUL=N ile denenir
    // Hız 2 denemesi (Görev 36, v0.99.108; ?hiz=2, Node'da HIZ=2; docs/hiz2.md). Kanca 2'yi de açar. Kapalıyken hiçbiri kullanılmaz.
    // ?h2=ad:deger,ad:deger (Node'da H2=…) ile denenir; kısa adlar H2_AD'da.
    H2_ASIM: 1.25,      // aşım tavanı: yukarı hız en çok MAXV × bu
    H2_ASIM_SN: 0.8,    // aşım bu kadar sürer...
    H2_ASIM_IN: 0.3,    // ...sonra tavan bu sürede yumuşakça MAXV'ye iner
    H2_AKIS: 15,        // akışlı her tutunuşta basamak başına yukarı itiş (x2: 1 basamak, x3: 2 …)...
    H2_AKIS_TOP: 90,    // ...en çok bu kadar (birim/sn)
    H2_AKIS_N: 3,       // akış bunun katına varınca (3, 6, 9 …) fırlatma:
    H2_AKIS_FIRLAT: 350, // ...ek yukarı hız, tavanı aşar
    H2_AKIS_TAM: 3,     // ...ama yalnız bu akışta en az bu kadar TAM bırakış yapıldıysa (2 iken rastgele basan da kazanıyordu: docs/hiz2.md)
    H2_AKIS_YER: 1,     // fırlatma anı: 1 o halkadan akışla bırakınca, 0 hemen tutununca (ip savurur: ölçüm docs/hiz2.md)
    H2_TABAN: 600,      // fırlatmalı bırakışta itişten önce dikey hız en az bu kadar yukarı sayılır (ip savurduysa bile ödül yukarı atar)
    H2_TABAN_TAM: 0,    // 0: yalnız fırlatmalarda (akış eşiği, üç TAM); 1: düz TAM bırakışta da (sırayla basana yarıyor: docs/hiz2.md)
    H2_SERI: 500,       // art arda 3. TAM bırakışta ek yukarı hız, tavanı aşar (TAM_SERI_ITIS'in yerine)
    H2_TAM: 260,        // TAM bırakış itişi (TAM_ITIS'in yerine)
    H2_SON_DUSUS: 240,  // son an kurtarışı: tepe noktasından en az bu kadar düştükten sonra tutunmak...
    H2_SON_SU: 120,     // ...ya da suya / düşüş sınırına bu kadar kalmışken (en az H2_SON_AZ düşüşle)
    H2_SON_AZ: 60,
    H2_SON_PAY: 1,      // kaybedilen yüksekliğin en çok bu kadarı geri verilir (1'i geçmez)
    H2_HIZ_V: 1300,     // hız halkası: bırakınca dikey hız en az bu kadar yukarı (açıdan ve zamandan bağımsız), tavanı aşar
    H2_HIZ_YAN: 0.5,    // ...yatay hızın bu kadarı kalır
    H2_HIZ_ARA: 4000       // Sonsuz kuyularda iki hız halkası arasında en az bu kadar yükseklik (birim); yakındaki sıradan halka olur
  };

  // Kanca 2 anahtarı: tarayıcıda js/gorunum.js (?kanca=2, bu cihazda kalır), Node'da KANCA=2. Worker'da ikisi de yok: kapalı.
  // Tek bir koşu için def.kanca2 (true/false) ve def.suzulV (birim/sn, 0 kapalı) bunun yerine geçer (ölçüm ve test).
  var K2_ORTAM = typeof window !== 'undefined' ? (window.KuyuGorunum || {}) : typeof process !== 'undefined' && process.env ? { kanca: process.env.KANCA === '2' || process.env.HIZ === '2' || process.env.YARIS === '2', suzul: process.env.SUZUL, hiz: process.env.HIZ === '2' || process.env.YARIS === '2', h2: process.env.H2 } : {};
  var K2_ACIK = K2_ORTAM.kanca === true;
  function suzulOku(v) { var m = /^(\d{1,4})$/.exec(v == null ? '' : String(v)), n = m ? +m[1] : -1; return n === 0 || (n >= 60 && n <= 2000) ? n : CFG.K2_SUZUL_V; }

  // Hız 2 anahtarı: tarayıcıda js/gorunum.js (?hiz=2, bu cihazda kalır), Node'da HIZ=2. def.hiz2 (true/false) ve def.h2 (değer metni ya da
  // nesne) tek koşu için bunun yerine geçer. Kanca 2 kapalıysa hız 2 de yok.
  var H2_ACIK = K2_ACIK && K2_ORTAM.hiz === true;
  var H2_AD = { asim: 'H2_ASIM', sure: 'H2_ASIM_SN', inis: 'H2_ASIM_IN', akis: 'H2_AKIS', akisTop: 'H2_AKIS_TOP', akisN: 'H2_AKIS_N', akisFirlat: 'H2_AKIS_FIRLAT', akisYer: 'H2_AKIS_YER', akisTam: 'H2_AKIS_TAM',
    taban: 'H2_TABAN', tabanTam: 'H2_TABAN_TAM', seri: 'H2_SERI', tam: 'H2_TAM', dusus: 'H2_SON_DUSUS', su: 'H2_SON_SU', az: 'H2_SON_AZ', pay: 'H2_SON_PAY', hizV: 'H2_HIZ_V', hizYan: 'H2_HIZ_YAN', hizAra: 'H2_HIZ_ARA' };
  function h2Deger(m) { // 'seri:600,tam:300' ya da { seri: 600 } → bütün değerler; bilinmeyen ad ve geçersiz sayı yok sayılır
    var o = {}, k, x = {};
    for (k in H2_AD) o[k] = CFG[H2_AD[k]];
    if (m && typeof m === 'object') x = m;
    else String(m == null ? '' : m).split(',').forEach(function (c) { var y = /^([a-zA-Z]+):(\d{1,5}(?:\.\d{1,3})?)$/.exec(c.trim()); if (y) x[y[1]] = +y[2]; });
    for (k in x) if (Object.prototype.hasOwnProperty.call(H2_AD, k) && typeof x[k] === 'number' && x[k] >= 0 && x[k] <= 99999) o[k] = x[k];
    o.asim = Math.max(1, Math.min(2, o.asim)); o.pay = Math.min(1, o.pay); o.akisN = Math.max(1, Math.round(o.akisN)); o.hizYan = Math.min(1, o.hizYan);
    return o;
  }

  // Yukarı fırlatma denemesi (Görev 15 Aşama 1, v0.99.72; docs/firlatma-inceleme.md). Yalnız deneme: oyunda ?firlat=his|1|2
  // (Hikâye ve bot maçları), Node'da FIRLAT=his|1|2 ortam değişkeni (ölçüm araçları). s.firlat yoksa (parametresiz) her şey bugünkü gibi.
  //   guc: TAM bırakış itişinin (TAM_ITIS ve art arda 3. TAM'ın TAM_SERI_ITIS'i) çarpanı; uçuş ve ip sarma hızı (REEL) aynı
  //   kaldir: TAM bırakıştan sonra yükseliş sürdükçe yerçekimi bu kadarı (makara fırlayışı MAKARA_KALDIR gibi). Neden: TAM
  //           bırakışlarının yarısında (Hikâye 1–166 %53; alev 2'de %91) hız MAXV tavanına takılır, itişin çoğu boşa gider (ölçüm tools/firlat-olcum.js);
  //           yerçekimi payı hız tavanını aşmadan tepe noktasını yükseltir. Yeni ipte ya da düşüş başlayınca biter.
  //   akisTam: TAM bırakıştan sonraki akışlı tutunmada akışa eklenen ek (1: x+2)
  //   akisUsta: her ustalık fırlatması (TAM, alevli itiş, hız halkası, çark, makara) bir sonraki akışlı tutunmaya bu kadar ek
  //   akisHedef: Hikâye akış hedefinin çarpanı (oyun ve ölçüm araçları uygular; motor kullanmaz). Spam bugünden fazla Akış madalyası
  //           almasın, akış modelleri bugünden az almasın diye en küçük çarpan (tools/firlat-olcum.js, docs/firlatma-inceleme.md §B)
  //   his: yalnız his (game.js çizer); fizik ve akış aynı
  var FIRLAT = {
    his: { ad: 'his', his: true },
    1: { ad: '1', his: true, guc: 1.15, kaldir: 0.85, akisTam: 1, akisHedef: 1.3 },
    2: { ad: '2', his: true, guc: 1.3, kaldir: 0.75, akisUsta: 1, akisHedef: 1.7 }
  };
  function firlatAday(k) { return k == null || k === '' || k === '0' ? null : typeof k === 'object' ? k : FIRLAT[k] || null; }
  var FIRLAT_ORTAM = typeof process !== 'undefined' && process.env ? firlatAday(process.env.FIRLAT) : null;

  // Yarış kuyularının sin ve cos'u (v0.99.134, Görev 53; docs/yaris.md → Sunucuda oynatma). Math.sin ve Math.cos'un son basamağı tarayıcıdan tarayıcıya
  // değişebilir; sunucu koşuyu oyuncununkiyle birebir aynı oynatabilsin diye yalnız + − × ile (IEEE: her yerde aynı). Math'ten farkı en çok 6e-12.
  // Yalnız def.yaris: Hikâye, Günlük, Haftalık ve Kapışma bugünkü Math'le bit bit aynı (tools/kayit-test.js).
  var TRIG = (function () {
    var P2 = 2 * Math.PI, H = Math.PI / 2;
    function sin(x) {
      x = x - Math.round(x / P2) * P2; if (x > H) x = Math.PI - x; else if (x < -H) x = -Math.PI - x;
      var z = x * x;
      return x * (1 + z * (-1 / 6 + z * (1 / 120 + z * (-1 / 5040 + z * (1 / 362880 + z * (-1 / 39916800 + z * (1 / 6227020800 - z / 1307674368000)))))));
    }
    return { sin: sin, cos: function (x) { return sin(x + H); } };
  })();
  // Görev 106-B: def.trig (Günlük ve Haftalık, js/gen.js → TAHTA_GUN) aynı hesabı kullanır; sıralama koşusu da sunucuda oynatılabilsin diye.
  function matOf(def) { return def.yaris === true || def.trig === true ? TRIG : Math; }
  var UP_TAN = 0.9999999999999999; // tan(UP_ANGLE = 45°), sayı olarak yazılı: tarayıcının tan'ı kullanılmaz

  // Sarkaç halka: (x, y) salınımın en alt noktası, pim onun SARKAC_L üstünde. Faz konumdan türetilir (deterministik).
  // M: hesap işlevleri (matOf); TRIG ise açı hesabı her tarayıcıda aynı
  function makeSwing(o, M) {
    o.sw = { px: o.x, py: o.y - CFG.SARKAC_L, ph: ((o.x * 7 + o.y * 13) % 628) / 100 };
    if (M === TRIG) o.sw.trig = TRIG;
    swingAt(o, 0);
    return o;
  }
  function swingAt(o, t) {
    var M = o.sw.trig || Math, th = CFG.SARKAC_AMP * Math.PI / 180 * M.sin(2 * Math.PI * t / CFG.SARKAC_T + o.sw.ph);
    o.x = o.sw.px + CFG.SARKAC_L * M.sin(th);
    o.y = o.sw.py + CFG.SARKAC_L * M.cos(th);
  }

  // Döner çark (v0.70): (cx, cy) merkezli, CARK_R yarıçaplı çemberde dönen halkalar. Açı zamandan (deterministik).
  function makeCark(o, cx, cy, k, yon, M) {
    o.cark = { cx: cx, cy: cy, a0: k * 2 * Math.PI / CFG.CARK_N + ((cx * 3 + cy * 5) % 628) / 100, w: (yon < 0 ? -1 : 1) * 2 * Math.PI / CFG.CARK_T };
    if (M === TRIG) o.cark.trig = TRIG;
    carkAt(o, 0);
    return o;
  }
  function carkAt(o, t) {
    var M = o.cark.trig || Math, a = o.cark.a0 + o.cark.w * t;
    o.x = o.cark.cx + CFG.CARK_R * M.cos(a);
    o.y = o.cark.cy + CFG.CARK_R * M.sin(a);
  }
  // Yüzen halka (Sarnıç, Paket 1): yeri yalnız suyun yüksekliğinden (zaman ve rastgele sayı yok). Su dinlenme yerinin altındaysa
  // taş çıkıntıda durur; su gelince suyun YUZEN_PAY üstünde yükselir; tavanda durur. Asılı yeri suya girecekse batıktır: tutulmaz.
  function yuzenAt(s, o) {
    var y = o.yuzen.y0;
    if (s.water != null) y = Math.max(o.yuzen.tavan, Math.min(y, s.water - CFG.YUZEN_PAY));
    o.y = y;
    o.yuzuyor = y < o.yuzen.y0 - 0.01 && y > o.yuzen.tavan + 0.01; // suyla birlikte yükseliyor
    o.batik = s.water != null && s.water < y + CFG.MIN_LEN + CFG.R;
  }
  // halkanın o anki dikey hızı (birim/sn; eksi = yükseliyor)
  // Makara halkası: tutunan Çıra'nın ipi sarılınca (en kısa ip) halka rayında yukarı hızlanır (MAKARA_A, en çok MAKARA_V),
  // tepeye yaklaşınca frenler ve durur; tutulmadıkça MAKARA_DON hızıyla dibe döner. m.v > 0 yukarı taşıyor demektir.
  // m.pencere: halka doğru an parçasında (frenden hemen önceki MAKARA_PENCERE kadar ray) ve tam hızda taşıyor.
  function makaraAdim(s, o, dt) {
    var m = o.makara, rp = s.rope, tut = !!(rp && rp.kind === 'anchor' && rp.ref === o), once = m.pencere;
    var fren = CFG.MAKARA_V * CFG.MAKARA_V / (2 * CFG.MAKARA_FREN);
    if (tut && rp.len <= CFG.MIN_LEN + 0.01 && o.y > m.ust) {
      m.v = Math.min(Math.max(0, m.v) + CFG.MAKARA_A * dt, CFG.MAKARA_V, Math.sqrt(2 * CFG.MAKARA_FREN * Math.max(0, o.y - m.ust)) + CFG.MAKARA_FREN * dt);
      o.y -= m.v * dt;
      if (o.y <= m.ust + 0.01) { o.y = m.ust; m.v = 0; }
    } else if (tut) m.v = 0; // ip sarılırken ya da tepede tutulurken durur
    else if (o.y < m.alt) { m.v = -CFG.MAKARA_DON; o.y = Math.min(m.alt, o.y + CFG.MAKARA_DON * dt); if (o.y >= m.alt) m.v = 0; }
    else m.v = 0;
    m.pencere = tut && m.v > 0 && o.y > m.ust + fren && o.y <= m.ust + fren + (m.pay || CFG.MAKARA_PENCERE);
    if (m.pencere && !once) s.events.push({ type: 'makaraPencere', x: o.x, y: o.y });
    if (tut && m.v > 0) s.makaraSure = (s.makaraSure || 0) + dt; // taşınma süresi (ölçüm)
  }
  function carkVy(o, t) { return CFG.CARK_R * o.cark.w * (o.cark.trig || Math).cos(o.cark.a0 + o.cark.w * t); }

  function rect(a) { return { x: a[0], y: a[1], w: a[2], h: a[3], type: a[4], dir: a[5] || 'u' }; }

  function p0(s, x, y) { s.p.x = s.p.px = x; s.p.y = s.p.py = y; s.startY = s.topY = y; }
  function createSim(def) {
    var H = def.H || 0;
    var rects = [
      { x: -60, y: -1e7, w: 60 + CFG.WALL, h: 2e7, type: 's', wall: true },
      { x: CFG.W - CFG.WALL, y: -1e7, w: 60 + CFG.WALL, h: 2e7, type: 's', wall: true }
    ].concat((def.rects || []).map(rect));
    var sx = def.start[0], sy = def.start[1];
    var s = {
      def: def, H: H, endless: !!def.endless, rects: rects, t: 0, status: 'play',
      p: { x: sx, y: sy, px: sx, py: sy },
      pressed: false, hook: null, rope: null, lastAnchor: null,
      rings: (def.rings || []).map(function (r) {
        var o = { x: r[0], y: r[1], ff: r[2] === 'ff', hiz: r[2] === 'hiz', kapi: r[2] === 'kapi', firlat: r[2] === 'firlat' };
        if (r[2] === 'ff' && r[3] === 'dal') o.dal = true; // fırlatma yolunun ateşböceği: yalnız akışla alınır
        if (r[2] === 'ff' && def.kralice && r[0] === def.kralice[0] && r[1] === def.kralice[1]) o.kralice = true; // v0.99.19: kraliçe ateşböceği (yalnız görünüş ve ödül)
        if (r[2] === 'yay') o.yay = r[3] || 0; // okun dikeyden açısı (derece, eksi sol)
        if (r[2] === 'gecit') o.gecitId = r[3];  // geçit girişi; çıkışı aynı numaralı 'cikis'
        if (r[2] === 'cikis') o.cikisId = r[3];
        if (r[2] === 'sarkac') { o.sarkac = true; makeSwing(o, matOf(def)); if (def.ayna) { o.sw.ph = (((CFG.W - r[0]) * 7 + r[1] * 13) % 628) / 100 + Math.PI; swingAt(o, 0); } } // v0.99.6: ayna = asıl bölümün yansıması
        if (r[2] === 'fener') o.fener = true; // Hikâye kontrol noktası (v0.57)
        if (r[2] === 'yuzen') o.yuzen = { y0: r[1], tavan: r[3] != null ? r[3] : -1e9 }; // yüzen halka (Sarnıç): [x, dinlenme y, 'yuzen', tavan y]
        if (r[2] === 'kor') o.kor = true; // kor halka (v0.69): 1,5 sn sonra söner ve bırakır
        if (r[2] === 'makara') o.makara = { alt: r[1], ust: r[3] != null ? r[3] : r[1] - 300, v: 0, pencere: false, pay: r[4] || 0 }; // makara (Sarnıç): [x, ray dibi y, 'makara', ray tepesi y, doğru an payı (yoksa MAKARA_PENCERE)]
        if (r[2] === 'cark') { // döner çark halkası (v0.70): [merkez x, merkez y, 'cark', sıra, yön]
          makeCark(o, r[0], r[1], r[3] || 0, r[4] || 1, matOf(def));
          if (def.ayna) { o.cark.a0 = Math.PI - ((r[3] || 0) * 2 * Math.PI / CFG.CARK_N + (((CFG.W - r[0]) * 3 + r[1] * 5) % 628) / 100); o.cark.w = -o.cark.w; carkAt(o, 0); }
        }
        return o;
      }),
      goal: def.goal ? { x: def.goal[0], y: def.goal[1] } : null,
      boxes: (def.boxes || []).map(function (b) { return { x: b[0], y: b[1], px: b[0], py: b[1] }; }),
      buttons: (def.buttons || []).map(function (b) { return { x: b[0], y: b[1], w: b[2], h: 8, pressed: false }; }),
      fireflies: [],
      gatesOpen: false,
      water: def.water || def.waterSpeed || def.suTakip ? (def.endless ? sy + (def.waterStart || 300) : def.suBas != null ? sy + def.suBas : H + 80) : null,
      // El kayması yalnızca Sonsuz Kuyu'da: bölümlerde asılı kalınabilir (akış yine bozulur).
      grip: def.endless ? (def.grip || CFG.GRIP) : Infinity,
      events: [],
      grounded: false,
      // akış ve skor
      hang: 0, air: 0, chain: false, combo: 0, maxCombo: 0, hooks: 0, shots: 0, slips: 0,
      startY: sy, topY: sy, bonus: 0, fireflyPts: 0, maxSpeed: 0, rescues: 0, misses: 0, boosts: 0, gates: 0, springs: 0, float: 0, portals: 0, swings: 0, ffGot: 0, tam: 0, tamSeri: 0, halkaUsta: 0, alev: 0, alevPuan: 0, itisler: 0,
      akintilar: (def.akintilar || []).map(function (a) { return { x: a[0], y: a[1], w: a[2], h: a[3] }; }), // akıntı sütunları (v0.71): sol, üst, genişlik, boy
      gucler: (def.gucler || []).map(function (g) { return { x: g[0], y: g[1], tur: g[2], got: false }; }), guc: { fener: 0, kanat: 0, kalkan: false }, gucSay: 0,
      firlat: def.firlat !== undefined ? firlatAday(def.firlat) : FIRLAT_ORTAM, firlatEk: 0, firlatKalk: 0 // v0.99.72 deneme (yoksa null)
    };
    if (def.kanca2 != null ? def.kanca2 : K2_ACIK) { s.k2 = true; s.suzulV = def.suzulV != null ? def.suzulV : suzulOku(K2_ORTAM.suzul); } // Kanca 2 denemesi (kapalıyken alan yok)
    if (s.k2 && (def.hiz2 != null ? def.hiz2 : H2_ACIK)) { s.h2 = h2Deger(def.h2 != null ? def.h2 : K2_ORTAM.h2); s.h2Say = { akis: 0, seri: 0, kurtar: 0, hiz: 0 }; h2Sifir(s); } // Hız 2 denemesi (kapalıyken alan yok)
    // Bölümlerde asılı başlangıç (v0.83, Törehan 24/11): bölüm kuyunun ortasından bir kesit; Çıra başlangıcın üstündeki
    // bir halkada asılı başlar. Sonsuz modlar (Günlük, Haftalık) dipten, zeminden başlar: su hep dipten yükselir.
    // Halka listenin sonuna eklenir (üretici rastgele sayı çekmez; eski bölüm ve tohumlar aynı kalır).
    if (def.asiliBasla && !def.endless) {
      // Geçici çengel: Çıra başka bir yere tutununca düşüp kaybolur; ilk atıştan sonra bölüm eskisiyle aynıdır
      var bh = { x: sx, y: sy - def.asiliBasla, basHalka: true };
      s.rings.push(bh); s.basHalka = bh;
      s.rope = { kind: 'anchor', x: bh.x, y: bh.y, len: CFG.MIN_LEN, target: 'ring', ref: bh };
      p0(s, bh.x, bh.y + CFG.MIN_LEN);
    }
    s.rings.forEach(function (rg) { if (rg.yuzen) yuzenAt(s, rg); }); // yüzen halka ilk karede suya göre yerinde
    // geçit çiftlerini bağla
    s.rings.forEach(function (g) {
      if (g.gecitId == null) return;
      for (var k = 0; k < s.rings.length; k++) if (s.rings[k].cikisId === g.gecitId) { g.gecit = s.rings[k]; s.rings[k].cikis = true; }
    });
    // Ateşböcekleri halkaların içinde: o halkaya tutunmak ya da içinden geçmek yeter.
    s.rings.forEach(function (rg) { if (rg.ff) s.fireflies.push({ x: rg.x, y: rg.y, got: false, ring: rg }); });
    (def.fireflies || []).forEach(function (f) {
      var o = { x: f[0], y: f[1], got: false, zincir: f[2], sira: f[3] };
      // v0.99.29: Hikâye zinciri bir halkanın tam üstündeyse o halkaya bağlanır (tutununca ya da yakınından geçince alınır)
      for (var k = 0; k < s.rings.length; k++) if (s.rings[k].x === f[0] && s.rings[k].y === f[1]) { o.ring = s.rings[k]; s.rings[k].zincir = f[2]; break; }
      s.fireflies.push(o);
    });
    if (def.extend) def.extend(s);
    return s;
  }

  // ---------- geometri ----------
  function solid(s, r) {
    if (r.type === 'g') return !s.gatesOpen;
    return r.type === 's' || r.type === 'w';
  }

  function segRect(x0, y0, x1, y1, r) {
    var dx = x1 - x0, dy = y1 - y0, tmin = 0, tmax = 1;
    var axes = [[dx, x0, r.x, r.x + r.w], [dy, y0, r.y, r.y + r.h]];
    for (var i = 0; i < 2; i++) {
      var d = axes[i][0], o = axes[i][1], lo = axes[i][2], hi = axes[i][3];
      if (Math.abs(d) < 1e-9) { if (o < lo || o > hi) return null; continue; }
      var t1 = (lo - o) / d, t2 = (hi - o) / d;
      if (t1 > t2) { var tmp = t1; t1 = t2; t2 = tmp; }
      if (t1 > tmin) tmin = t1;
      if (t2 < tmax) tmax = t2;
      if (tmin > tmax) return null;
    }
    return { t: tmin };
  }

  function segCircle(x0, y0, x1, y1, cx, cy, r) {
    var dx = x1 - x0, dy = y1 - y0, fx = x0 - cx, fy = y0 - cy;
    var a = dx * dx + dy * dy, b = 2 * (fx * dx + fy * dy), c = fx * fx + fy * fy - r * r;
    if (c <= 0) return null; // başlangıç zaten içinde: bu nesneyi yok say
    var disc = b * b - 4 * a * c;
    if (disc < 0 || a < 1e-9) return null;
    var t = (-b - Math.sqrt(disc)) / (2 * a);
    return t >= 0 && t <= 1 ? t : null;
  }

  // Kanca ucunun bu adımda neye çarptığı. ignore: az önce tutunulan halka ya da ahşap.
  // Atış anında Çıra'nın değdiği (içinden geçtiği) halkalar: kanca onlara takılmaz, nişan da onları engel saymaz.
  // Değdiğin halkaya tutunmanın anlamı yok; aday listesi de 18 birimden yakın hedefleri zaten almaz.
  // Sönmüş kor halka (v0.69): soğuma süresince yokmuş gibi (kanca içinden geçer, nişan aday saymaz)
  // Aynı çarkın halkaları (v0.70): asılı olduğun ya da az önce bıraktığın çarkın diğer halkaları seninle döner; kanca onlara takılmaz
  function kardes(a, b) { return !!(a && b && a !== b && a.cark && b.cark && a.cark.cx === b.cark.cx && a.cark.cy === b.cark.cy); }
  function soguk(s, rg) { return !!(rg.kor && rg.korSon != null && s.t - rg.korSon < CFG.KOR_SOGUK); }
  function yakinHalkalar(s) {
    var out = [], lim = CFG.R + CFG.RING_R + 5;
    for (var i = 0; i < s.rings.length; i++) { var rg = s.rings[i]; if (!rg.kapi && dist(s.p.x, s.p.y, rg.x, rg.y) < lim) out.push(rg); }
    return out;
  }
  function hookRay(s, x0, y0, x1, y1, ignore, yakin) {
    var best = null, i;
    var minY = Math.min(y0, y1) - 40, maxY = Math.max(y0, y1) + 40;
    function consider(tt, hit) { if (tt != null && (!best || tt < best.t)) { hit.t = tt; best = hit; } }
    for (i = 0; i < s.rings.length; i++) {
      var rg = s.rings[i];
      if (rg === ignore || kardes(rg, ignore) || rg.kapi || rg.batik || soguk(s, rg) || rg.y < minY || rg.y > maxY || (yakin && yakin.indexOf(rg) >= 0)) continue;
      consider(segCircle(x0, y0, x1, y1, rg.x, rg.y, CFG.RING_R + (rg.sw ? 12 : 2)), { kind: 'ring', ring: rg });
    }
    if (s.goal) consider(segCircle(x0, y0, x1, y1, s.goal.x, s.goal.y, 16), { kind: 'goal' });
    for (i = 0; i < s.boxes.length; i++) consider(segCircle(x0, y0, x1, y1, s.boxes[i].x, s.boxes[i].y, CFG.BOX_R + 2), { kind: 'box', box: s.boxes[i] });
    for (i = 0; i < s.rects.length; i++) {
      var r = s.rects[i];
      if ((r.type === 'g' && s.gatesOpen) || r === ignore) continue;
      if (r.y > maxY || r.y + r.h < minY) continue;
      var h = segRect(x0, y0, x1, y1, r);
      if (h) consider(h.t, { kind: r.type === 'w' ? 'wood' : 'stone', rect: r });
    }
    if (best) { best.x = x0 + (x1 - x0) * best.t; best.y = y0 + (y1 - y0) * best.t; }
    return best;
  }

  // Daire ile dikdörtgen çakışmasını çöz. Döner: normal (ya da null).
  function collideCircle(b, r, R, friction) {
    var cx = Math.max(r.x, Math.min(b.x, r.x + r.w)), cy = Math.max(r.y, Math.min(b.y, r.y + r.h));
    var dx = b.x - cx, dy = b.y - cy, d2 = dx * dx + dy * dy;
    if (d2 >= R * R) return null;
    var d = Math.sqrt(d2), nx, ny;
    if (d < 1e-6) {
      var l = b.x - r.x, rr = r.x + r.w - b.x, t = b.y - r.y, bb = r.y + r.h - b.y, m = Math.min(l, rr, t, bb);
      if (m === t) { nx = 0; ny = -1; d = -t; } else if (m === bb) { nx = 0; ny = 1; d = -bb; }
      else if (m === l) { nx = -1; ny = 0; d = -l; } else { nx = 1; ny = 0; d = -rr; }
    } else { nx = dx / d; ny = dy / d; }
    b.x += nx * (R - d); b.y += ny * (R - d);
    var vx = b.x - b.px, vy = b.y - b.py, vn = vx * nx + vy * ny;
    if (vn < 0) {
      vx -= nx * vn; vy -= ny * vn;
      var f = ny < -0.5 ? friction : 0.985;
      vx *= f; vy *= f;
      b.px = b.x - vx; b.py = b.y - vy;
    }
    return { nx: nx, ny: ny };
  }

  function overlapsRect(b, r, R) {
    var cx = Math.max(r.x, Math.min(b.x, r.x + r.w)), cy = Math.max(r.y, Math.min(b.y, r.y + r.h));
    var dx = b.x - cx, dy = b.y - cy;
    return dx * dx + dy * dy < R * R;
  }

  function integrate(b, dt, maxV, gk) {
    var vx = (b.x - b.px) * 0.9995, vy = (b.y - b.py) * 0.9995;
    var max = (maxV || CFG.MAXV) * dt, sp = Math.sqrt(vx * vx + vy * vy); // v0.99.31: Kapışma 30 Saniye'de def.maxV
    if (sp > max) { vx *= max / sp; vy *= max / sp; }
    b.px = b.x; b.py = b.y;
    b.x += vx; b.y += vy + (gk ? CFG.G * gk : CFG.G) * dt * dt; // gk: makara fırlayışında yerçekimi payı (yoksa aynı hesap)
  }

  // ---------- Hız 2 denemesi (s.h2; docs/hiz2.md) ----------
  function h2Sifir(s) { s.h2Seri = 0; s.h2As = 0; s.h2Tepe = null; s.h2Bosta = false; s.h2AkisHak = false; }
  function h2Vy(s) { return (s.p.y - s.p.py) / CFG.DT; }
  function h2As(s) { s.h2As = s.h2.sure + s.h2.inis; } // aşımı aç: yukarı hız bir süre MAXV'yi geçebilir
  // Aşım yalnız yukarı yönde: yatay ve aşağı hız bugünkü tavanla sınırlı kalır; süre dolunca tavan yumuşakça iner.
  function h2Integrate(s, b, dt, maxV, gk) {
    var vx = (b.x - b.px) * 0.9995, vy = (b.y - b.py) * 0.9995, T = maxV || CFG.MAXV, max = T * dt, sp = Math.sqrt(vx * vx + vy * vy);
    if (sp > max) {
      var k = max / sp; vx *= k;
      if (vy < 0 && s.h2As > 0) {
        var ust = max * (1 + (s.h2.asim - 1) * (s.h2.inis > 0 ? Math.min(1, s.h2As / s.h2.inis) : 1));
        if (s.goal && !s.endless) ust = Math.max(max, Math.min(ust, h2KovaHiz(s) * dt)); // kovaya yaklaşırken aşım söner
        vy = Math.max(vy, -ust);
      }
      else vy *= k;
    }
    if (s.h2As > 0) s.h2As = Math.max(0, s.h2As - dt);
    b.px = b.x; b.py = b.y;
    b.x += vx; b.y += vy + (gk ? CFG.G * gk : CFG.G) * dt * dt;
  }
  function h2Olay(s, tur) { s.h2Say[tur]++; if (tur !== 'kurtar') h2As(s); s.events.push({ type: 'h2', tur: tur, x: s.p.x, y: s.p.y }); }
  // Bölüm sonu: ödül Çıra'yı kovanın üstüne, kuyunun dışına atmaz (tepe en çok kova hizası). Ödülsüz hız ve bugünkü TAM itişi kısılmaz.
  function h2KovaHiz(s) { return Math.sqrt(2 * CFG.G * Math.max(0, s.p.y - s.goal.y)); }
  function h2Kova(s, vOnce) {
    if (!s.goal || s.endless) return;
    var enCok = Math.max(h2KovaHiz(s), Math.min(s.def.maxV || CFG.MAXV, vOnce + CFG.TAM_ITIS), 0);
    if (-h2Vy(s) > enCok) s.p.py = s.p.y + enCok * CFG.DT;
  }
  // Tutunuş ödülü: son an kurtarışı (yalnız kaybedilen yükseklik kadar) ya da akış itişi; ikisi birden verilmez
  function h2Tutun(s, kanca) {
    var H = s.h2, p = s.p, kayip = s.h2Tepe == null ? 0 : p.y - s.h2Tepe, bosta = s.h2Bosta;
    s.h2Tepe = null; s.h2Bosta = false; s.h2AkisHak = false;
    var yakin = (s.water != null && s.water - p.y < H.su) || (s.def.dusus && s.dusTop != null && s.dusTop + s.def.dusus - p.y < H.su);
    if (!bosta && !(kanca && kanca.rescue) && (kayip >= H.dusus || (yakin && kayip >= H.az)) && H.pay > 0) {
      var v = Math.min(s.def.maxV || CFG.MAXV, Math.sqrt(2 * CFG.G * kayip * H.pay)); // tepe noktasına en çok bu hız yeter
      if (h2Vy(s) > -v) { p.py = p.y + v * CFG.DT; h2Olay(s, 'kurtar'); }
      return;
    }
    if (s.combo < 2) return;
    p.py += Math.min(H.akisTop, H.akis * (s.combo - 1)) * CFG.DT;
    h2Esik(s);
  }
  function h2Esik(s) { // akış eşiği (3, 6, 9 …): fırlatma ya hemen ya da o halkadan akışla bırakınca
    if (s.combo < 2 || s.combo % s.h2.akisN !== 0 || !(s.h2.akisFirlat > 0) || s.alevPuan < s.h2.akisTam) return;
    if (s.h2.akisYer && s.rope) { s.h2AkisHak = true; return; }
    s.p.py += s.h2.akisFirlat * CFG.DT; h2Olay(s, 'akis');
  }
  // Havadaki tepe noktası (düşüşün başı): son an kurtarışı yalnız buradan sayılan kaybı geri verir
  function h2Izle(s) {
    if (s.rope && s.rope.kind === 'anchor') s.h2Tepe = null;
    else if (s.grounded || s.h2Tepe == null || s.p.y < s.h2Tepe) s.h2Tepe = s.p.y;
  }
  // Sonsuz kuyularda hız halkası seyrek: bir öncekine yakın olan sıradan halkaya döner (üretici rastgele sayı çekmez)
  function h2Seyrelt(s, g) {
    g.h2Bak = true;
    if (!g.hiz) return;
    if (s.h2SonHiz != null && Math.abs(s.h2SonHiz - g.y) < s.h2.hizAra) g.hiz = false; else s.h2SonHiz = g.y;
  }

  // ---------- akış ----------
  // Sarkıtın döngüdeki yeri (sn): 0 … SARKIT_P. Faz halkada (üretici yerleştirir, rastgele sayı yok).
  function sarkitU(rg, t) { var P = CFG.SARKIT_P; return ((t + rg.sarkit) % P + P) % P; }
  function sarkitDurum(rg, t) {
    var u = sarkitU(rg, t);
    return { u: u, evre: u < CFG.SARKIT_UYARI ? 'bekle' : u < CFG.SARKIT_DUS ? 'uyari' : u < CFG.SARKIT_BUY ? 'dus' : 'buyu' };
  }
  function sarkitAdim(s, dt) {
    var C = CFG.SARKIT_CARP;
    for (var i = 0; i < s.rings.length; i++) {
      var rg = s.rings[i];
      if (!rg.sarkit || Math.abs(rg.y - s.p.y) > 900) continue;
      var u1 = sarkitU(rg, s.t), u0 = sarkitU(rg, s.t - dt);
      if (!(u0 < C && u1 >= C)) continue;
      var rp = s.rope;
      if (rp && rp.kind === 'anchor' && rp.ref === rg) {
        s.sarkitCarpti = (s.sarkitCarpti || 0) + 1;
        s.events.push({ type: 'sarkitCarpti', x: rg.x, y: rg.y });
        detach(s, 'sarkit'); s.chain = false; breakCombo(s, 'sarkıt');
      } else if ((!rp || rp.ref !== rg) && s.lastAnchor && s.lastAnchor.ref === rg && s.t - s.lastAnchorT <= CFG.SARKIT_KIL) {
        s.sarkitKil = (s.sarkitKil || 0) + 1;
        s.events.push({ type: 'sarkitKil', x: rg.x, y: rg.y }); halkaUstalik(s, 'sarkit', rg.x, rg.y);
      } else s.events.push({ type: 'sarkitDustu', x: rg.x, y: rg.y });
    }
  }
  function breakCombo(s, why) {
    if (s.combo >= 2) s.events.push({ type: 'comboBreak', combo: s.combo, why: why });
    s.combo = 0; s.chain = false; s.alevPuan = 0; s.firlatEk = 0;
    alevGuncelle(s);
  }
  // Alevlenme basamağı akış içindeki TAM bırakış sayısından gelir (kör ritim değil zamanlama); değişince olay yazılır
  function alevGuncelle(s) {
    var a = 0, E = CFG.ALEV_ESIK;
    for (var i = 0; i < E.length; i++) if (s.alevPuan >= E[i]) a = i + 1;
    if (a !== s.alev) { s.events.push({ type: 'alev', seviye: a, onceki: s.alev }); s.alev = a; }
  }

  // Halka ustalığı (v0.90; Muhammed'in isteği, Törehan onayı 25/11): özel halkayı işine yarayacak biçimde kullanmak (hız halkasından bırakış, çark itişi,
  // yay fırlatması, akışla kordan ayrılma, akıntıda süzülme) ustalık payına TAM bırakış gibi katılır (ortak tavan USTALIK_MAX).
  // Fizik, nişan ve hızlar aynı; yalnız ödül çarpanı ve geri bildirim. def.halkaUstalik === false olan kuyularda sayılmaz
  // (yeni günden/haftadan önceki Günlük ve Haftalık tohumları eski puanla kalır).
  function halkaUstalik(s, tur, x, y) {
    s.halkaUsta = (s.halkaUsta || 0) + 1;
    s.events.push({ type: 'halkaUsta', tur: tur, x: x, y: y, n: s.halkaUsta });
  }
  // v0.99.72 deneme (s.firlat): akışla bırakılan bir fırlatma, bir sonraki akışlı tutunmaya ek akış bırakır (s.firlatEk).
  // akisTam: yalnız TAM bırakış; akisUsta: her ustalık fırlatması (TAM, alevli itiş, hız halkası, çark, makara; yay kendiliğinden fırlatır, saymaz).
  // Akışsız bırakış (asılı kalıp ya da erken) ek bırakmaz; zincir koparsa ek silinir.
  function firlatAkis(s, rp, why, tamOldu, alevI, carkOldu) {
    var F = s.firlat, ek = 0;
    s.firlatEk = 0;
    if (!s.chain || (why !== 'release' && why !== 'repress')) return; // yay kendiliğinden fırlatır (zamanlama yok): ek vermez
    if (F.akisTam && tamOldu) ek += F.akisTam;
    if (F.akisUsta) {
      if (tamOldu) ek += F.akisUsta;
      if (alevI > 0) ek += F.akisUsta;
      if (rp.ref && rp.ref.hiz) ek += F.akisUsta;
      if (carkOldu) ek += F.akisUsta;
      if (rp.ref && rp.ref.makara && s.makaraKalk) ek += F.akisUsta;
    }
    s.firlatEk = ek;
  }
  // İpi bırak (parmak kalktı, yeni atış ya da el kaydı).
  function detach(s, why) {
    var rp = s.rope;
    if (!rp) return;
    if (rp.kind === 'anchor') {
      // Tam zamanında bırakma: ip halkaya varmadan hemen önce bırakılırsa küçük ödül (yalnızca geri bildirim + puan; fizik aynı)
      var tamOldu = false, itis = 0, carkOldu = false, seriOldu = false, vOnce = s.h2 ? -h2Vy(s) : 0;
      if ((why === 'release' || why === 'repress') && rp.len0 != null && rp.len > CFG.MIN_LEN + 0.5 && rp.len <= CFG.MIN_LEN + CFG.TAM_PENCERE && rp.len0 - rp.len >= CFG.TAM_SARIM) {
        tamOldu = true; s.tam++; s.tamSeri++; s.bonus += CFG.TAM_PTS; s.alevPuan++;
        var FG = s.firlat && s.firlat.guc ? s.firlat.guc : 0; // v0.99.72 deneme: TAM itişinin çarpanı (yoksa bugünkü değer)
        itis += FG ? Math.round(CFG.TAM_ITIS * FG) : s.h2 ? s.h2.tam : CFG.TAM_ITIS;
        if (s.firlat && s.firlat.kaldir) s.firlatKalk = s.firlat.kaldir; // v0.99.72 deneme: yükseliş sürdükçe yerçekimi bu kadarı (hız tavanı MAXV aynı)
        var tamNo = s.tamSeri;
        if (s.h2) { tamNo = ++s.h2Seri; if (tamNo >= 3) { s.h2Seri = 0; itis += s.h2.seri; seriOldu = true; h2Olay(s, 'seri'); } } // Hız 2: üç TAM üst üste, tavanı aşan fırlatma
        else if (s.tamSeri % 3 === 0) itis += FG ? Math.round(CFG.TAM_SERI_ITIS * FG) : CFG.TAM_SERI_ITIS;
        s.events.push({ type: 'tam', x: s.p.x, y: s.p.y, seri: tamNo });
      } else if (why !== 'repress') s.tamSeri = 0;
      if (s.h2 && !tamOldu && why !== 'yay') s.h2Seri = 0; // yay kendiliğinden bırakır: seriyi bozmaz
      s.sonTam = tamOldu;
      // boş atışla (yanlış taraf) bırakılan halka yok sayılmaz: hızlı davranan aynı halkayı yeniden yakalar
      if (why !== 'bos') { s.lastAnchor = rp; s.lastAnchorT = s.t; }
      s.chain = s.hang < CFG.EARLY && why !== 'slip';
      // Çok erken bırakış: ip daha halkaya varmadan, uzaktayken bırakmak akış sayılmaz (kör ritim akış kuramasın)
      if (s.chain && (why === 'release' || why === 'repress') && rp.len0 != null && rp.len > CFG.MIN_LEN + CFG.AKIS_PENCERE) {
        s.chain = false;
        s.events.push({ type: 'erken', x: s.p.x, y: s.p.y });
      }
      // Alevliyken erken bırakış (fırlama) ek yukarı itiş verir; asılı kalıp bırakan almaz
      var alevI = s.chain && s.alev > 0 ? CFG.ALEV_ITIS[s.alev - 1] : 0; itis += alevI;
      // kor halka: sönmeden, akışla ayrılmak ustalıktır
      if (rp.korBas != null && s.chain && (why === 'release' || why === 'repress')) halkaUstalik(s, 'kor', rp.x, rp.y);
      // Döner çark (v0.70): halka yükselirken bırakırsan çarkın hızı seni fırlatır (doğru an: halka en hızlı yükselirken)
      if (rp.ref && rp.ref.cark && (why === 'release' || why === 'repress')) {
        var cpay = -carkVy(rp.ref, s.t) / (CFG.CARK_R * Math.abs(rp.ref.cark.w));
        if (cpay > 0.15) { var ci = Math.round(CFG.CARK_ITIS * cpay); itis += ci; carkOldu = true; s.carkItis = (s.carkItis || 0) + 1; s.events.push({ type: 'carkItis', x: s.p.x, y: s.p.y, guc: ci }); halkaUstalik(s, 'cark', s.p.x, s.p.y); }
      }
      // Makara (Sarnıç): halka doğru an parçasında taşırken bırakmak ek itiş verir; erken bırakan yalnız taşınır, geç kalan tepede asılı kalır
      if (rp.ref && rp.ref.makara && rp.ref.makara.pencere && (why === 'release' || why === 'repress')) {
        var mi = Math.round(CFG.MAKARA_ITIS * Math.min(1, rp.ref.makara.v / CFG.MAKARA_V));
        itis += s.def.itisTek ? Math.max(0, mi - alevI) : mi; // v0.99.53: 30 Saniye'de (def.itisTek) makara ve alev itişi toplanmaz, büyüğü alınır
        s.makaraItis = (s.makaraItis || 0) + 1; s.makaraKalk = true; s.events.push({ type: 'makaraItis', x: s.p.x, y: s.p.y, guc: mi }); halkaUstalik(s, 'makara', s.p.x, s.p.y);
      }
      var h2Firlat = false;
      if (s.h2 && s.h2AkisHak) { s.h2AkisHak = false; if (s.chain && why !== 'bos') { h2Firlat = true; itis += s.h2.akisFirlat; h2Olay(s, 'akis'); } }
      if (itis > 0) {
        if (s.h2 && (h2Firlat || seriOldu || (tamOldu && s.h2.tabanTam))) s.p.py = Math.max(s.p.py, s.p.y + s.h2.taban * CFG.DT);
        s.p.py += itis * CFG.DT; s.itisler++;
        s.events.push({ type: 'itis', x: s.p.x, y: s.p.y, guc: itis, alev: s.alev, tam: tamOldu });
      }
      s.air = 0;
      // Hız halkası: bırakınca yukarı fırlatır (el kayması hariç)
      if (rp.ref && rp.ref.hiz && (s.h2 ? why !== 'bos' : why !== 'slip')) {
        if (s.h2) { s.p.px = s.p.x - (s.p.x - s.p.px) * s.h2.hizYan; s.p.py = Math.max(s.p.py, s.p.y + s.h2.hizV * CFG.DT); h2Olay(s, 'hiz'); } // Hız 2: herkese aynı, hep yukarı
        else s.p.py += CFG.BOOST * CFG.DT;
        s.boosts++;
        s.events.push({ type: 'boost', x: s.p.x, y: s.p.y });
        halkaUstalik(s, 'hiz', s.p.x, s.p.y);
      }
      if (s.h2) h2Kova(s, vOnce);
      if (s.firlat) firlatAkis(s, rp, why, tamOldu, alevI, carkOldu);
    }
    s.events.push({ type: why === 'slip' ? 'slip' : 'release', box: rp.kind === 'box', chain: s.chain });
    s.rope = null;
    s.hang = 0;
  }

  function onAttach(s, x, y, what, kanca) {
    s.hooks++;
    // bölme suyu fener bekliyorsa (def.suFener > 0) "su başladı" olayı fener yanınca verilir (suAcik)
    if (s.waterFrom == null) { s.waterFrom = s.t; if (s.water != null && !(s.def.suFener > 0)) s.events.push({ type: 'waterStart' }); }
    if (!(s.chain && s.combo > 0)) s.alevPuan = 0; // zincir koptuysa alev sayacı da sıfırlanır
    var fek = 0; // v0.99.72 deneme: fırlatmayla gelen akışlı tutunmada ek akış (s.firlat yoksa hep 0)
    if (s.firlat) { fek = s.chain && s.combo > 0 ? s.firlatEk || 0 : 0; s.firlatEk = 0; }
    s.combo = s.chain && s.combo > 0 ? s.combo + 1 + fek : 1;
    s.chain = false;
    s.hang = 0;
    if (s.combo > s.maxCombo) s.maxCombo = s.combo;
    if (s.combo >= 2) {
      s.bonus += Math.min(s.combo, CFG.COMBO_CAP) * CFG.COMBO_PTS;
      if (fek) { s.firlatAkisEk = (s.firlatAkisEk || 0) + fek; s.events.push({ type: 'combo', combo: s.combo, x: x, y: y, ek: fek + 1 }); }
      else s.events.push({ type: 'combo', combo: s.combo, x: x, y: y });
    }
    alevGuncelle(s);
    // TAM kova: kovaya akış sürerken ve son bırakış TAM iken tutunmak
    if (what === 'goal' && s.combo >= 2 && s.sonTam) { s.tamKova = true; s.events.push({ type: 'tamKova', x: x, y: y }); }
    s.events.push({ type: 'attach', x: x, y: y, what: what });
    if (s.h2 && what !== 'goal') h2Tutun(s, kanca);
  }

  // ---------- tek el nişan yardımı ----------
  // Telefonda oyuncu hedefe dokunmaz: başparmağın ekranın neresine bastığı yalnızca yönü seçer.
  //   f = dokunuşun ekran genişliğindeki yeri (0 sol kenar, 1 sağ kenar)
  //   sol taraf sol yukarı, orta düz yukarı, sağ taraf sağ yukarı.
  // O yönde menzilde ve görüşte olan tutunma noktaları (halka, kova, ahşap, kutu) arasından en uygunu seçilir.
  // Dokunuş bir hedefin hemen üstündeyse (tablet, fare) doğrudan o hedef alınır.
  function currentIgnore(s) {
    if (s.rope && s.rope.kind === 'anchor') return s.rope.ref;
    if (s.lastAnchor) {
      var dl = dist(s.p.x, s.p.y, s.lastAnchor.x, s.lastAnchor.y);
      if (dl < 48 || (s.t - s.lastAnchorT < 0.45 && dl < 110)) return s.lastAnchor.ref;
    }
    return null;
  }

  function candidates(s, range) {
    var p = s.p, R = (range || CFG.HOOK_MAX) - 4, out = [], i;
    function add(x, y, kind, ref) { var d = dist(p.x, p.y, x, y); if (d <= R && d > 18) out.push({ x: x, y: y, kind: kind, ref: ref, d: d }); }
    var tutulan = s.rope && s.rope.kind === 'anchor' ? s.rope.ref : null;
    for (i = 0; i < s.rings.length; i++) { var rg = s.rings[i]; if (!rg.kapi && !rg.batik && !soguk(s, rg) && !kardes(rg, tutulan) && Math.abs(rg.y - p.y) <= R) add(rg.x, rg.y, 'ring', rg); }
    if (s.goal) add(s.goal.x, s.goal.y, 'goal', 'goal');
    for (i = 0; i < s.boxes.length; i++) add(s.boxes[i].x, s.boxes[i].y, 'box', s.boxes[i]);
    for (i = 0; i < s.rects.length; i++) {
      var r = s.rects[i];
      if (r.type !== 'w' || r.y > p.y + R || r.y + r.h < p.y - R) continue;
      // ahşabın oyuncuya bakan yüzünde, menzile giren en yüksek nokta (en çok yükseklik kazandıran)
      var px = Math.max(r.x, Math.min(p.x, r.x + r.w));
      var hx = Math.abs(px - p.x);
      if (hx >= R) continue;
      var reachUp = Math.sqrt(R * R - hx * hx) * 0.96;
      var py = Math.max(r.y + 6, p.y - reachUp);
      if (py > r.y + r.h - 4) continue;
      add(px, py, 'wood', r);
    }
    return out;
  }

  // Bu noktaya atılan kanca gerçekten oraya mı takılır?
  function reachable(s, c, ignore) {
    var p = s.p, dx = c.x - p.x, dy = c.y - p.y, d = Math.sqrt(dx * dx + dy * dy);
    var hit = hookRay(s, p.x, p.y, p.x + dx / d * (d + 6), p.y + dy / d * (d + 6), ignore, yakinHalkalar(s));
    if (!hit) return false;
    if (c.kind === 'goal') return hit.kind === 'goal';
    return (hit.ring || hit.rect || hit.box) === c.ref;
  }

  // Yukarıdaki c'ye atılan kancanın önce çarptığı şey; bu tarafta ve dik yukarıdaysa (yukarı koşulu) hedef olarak döner.
  function engel(s, c, ignore, side, refX, refY, slope) {
    var p = s.p, dx = c.x - p.x, dy = c.y - p.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
    var ex = p.x + dx / d * (d + 6), ey = p.y + dy / d * (d + 6);
    var hit = hookRay(s, p.x, p.y, ex, ey, ignore, yakinHalkalar(s));
    if (!hit) return null;
    var ref = hit.ring || hit.rect, kind = hit.ring ? 'ring' : hit.rect && hit.rect.type === 'w' ? 'wood' : null;
    if (!ref || !kind || ref === ignore || (hit.ring && hit.ring.kapi)) return null;
    var hx = hit.ring ? hit.ring.x : p.x + (ex - p.x) * hit.t, hy = hit.ring ? hit.ring.y : p.y + (ey - p.y) * hit.t;
    var hdx = hx - p.x, sideOk = side < 0 ? hdx <= CFG.NEAR_V : hdx >= -CFG.NEAR_V;
    var rise = refY - hy;
    if (!sideOk || rise < CFG.UP_RISE || rise < Math.abs(hx - refX) * slope) return null; // yalnızca dik yukarıdaki
    return { x: hx, y: hy, kind: kind, ref: ref };
  }

  // Nişan (tek el): önce bu taraftaki dik yukarı hedef, sonra yandaki sığ hedef, en son aşağıdaki.
  // Yükselirken yukarı hedef menzilin hemen ötesindeyse (bekleme koşulu): sonuç "bekle" taşır; oyun kancayı kısa süre
  // (BEKLE_SN) tutar, hedef menzile girince ona atar. Koşul bozulursa (süre biter, düşmeye başlarsın) aşağıdakine atar.
  // v0.99.50 (Fable kararı 06/12): sonuç niyet edilen tarafı taşır (r.f: 0.25 sol, 0.75 sağ); press bunu giriş tamponuna saklar.
  // Ekranın yarısına basılınca o yarı; hedefin üstüne basılınca (yardımlı dokunuş) dokunulan hedefin Çıra'ya göre tarafı.
  function aim(s, f, tapX, tapY) {
    if (s.k2) return aimK2(s, f); // Kanca 2: yeni kural, dokunuş yeri (hassas dokunuş) kullanılmaz
    var r = aimIc(s, f, tapX, tapY);
    if (r.f == null) r.f = f < 0.5 ? 0.25 : 0.75;
    return r;
  }
  function aimIc(s, f, tapX, tapY) {
    var r = aimTemel(s, f, tapX, tapY);
    if (r.rescue || !(r.tier === 2 || r.miss)) return r; // yalnızca aşağıdaki hedef ya da boş atış yerine beklenir (yan halka geçerli)
    var p = s.p, vy = (p.y - p.py) / CFG.DT;
    if (s.rope && s.rope.kind === 'anchor') return r;
    var side = f < 0.5 ? -1 : 1, ignore = currentIgnore(s), yakin = yakinHalkalar(s), en = null;
    if (vy > -CFG.BEKLE_VY) { var u0 = gecHedef(s, side, ignore, yakin); return u0 || r; }
    var list = candidates(s, CFG.HOOK_MAX + CFG.BEKLE_EK);
    // bekleme sonunda (ya da tepe noktasında) varılacak yer: yukarı hedef oradan menzile girecekse beklenir
    var gB = s.firlatKalk ? CFG.G * s.firlatKalk : CFG.G; // v0.99.72 deneme: TAM fırlayışında yerçekimi payı (yoksa CFG.G)
    var vx = (p.x - p.px) / CFG.DT, tb = Math.min(CFG.BEKLE_SN, -vy / gB);
    var bx = p.x + vx * tb, by = p.y + vy * tb + 0.5 * gB * tb * tb;
    for (var i = 0; i < list.length; i++) {
      var c = list[i], dx = c.x - p.x;
      if (c.ref === ignore || c.d <= CFG.HOOK_MAX - 4) continue;                 // menzildeki zaten değerlendirildi
      if (!(side < 0 ? dx <= CFG.NEAR_V : dx >= -CFG.NEAR_V)) continue;
      if (p.y - c.y < CFG.UP_RISE) continue;                                   // yalnızca yukarıdaki
      var d = c.d, hit = hookRay(s, p.x, p.y, p.x + dx / d * (d + 6), p.y + (c.y - p.y) / d * (d + 6), ignore, yakin);
      if (!hit || (hit.ring || hit.rect || hit.box || (hit.kind === 'goal' ? 'goal' : null)) !== c.ref) continue;
      if (dist(bx, by, c.x, c.y) > CFG.HOOK_MAX - 16) continue;                // beklerken menzile girmeyecekse beklenmez
      if (!en || c.d < en.d) en = c;
    }
    if (en) r.bekle = { x: en.x, y: en.y, kind: en.kind, ref: en.ref };
    else { var u1 = gecHedef(s, side, ignore, yakin); if (u1) return u1; }
    return r;
  }
  // Geç basma payı: bu taraftaki dik yukarı hedef menzilin GEC_EK kadar ötesinde ve kanca hattı açıksa ona uzanılır
  function gecHedef(s, side, ignore, yakin) {
    // yalnız az önce bıraktığın halkanın hâlâ üstündeyken: daha aşağı düştüysen yakındaki halka kurtarır (uzun ipin sarkacı suya indirmesin)
    if (!s.lastAnchor || s.p.y >= s.lastAnchor.y + 30) return null;
    if ((s.p.y - s.p.py) / CFG.DT > CFG.GEC_VY) return null; // yalnız tepe noktasının hemen ardında (düşüş hızlanmadan)
    var p = s.p, list = candidates(s, CFG.HOOK_MAX + CFG.GEC_EK), en = null, slope = UP_TAN;
    for (var i = 0; i < list.length; i++) {
      var c = list[i], dx = c.x - p.x, rise = p.y - c.y;
      if (c.ref === ignore || c.d <= CFG.HOOK_MAX - 4 || c.kind === 'box') continue;
      if (!(side < 0 ? dx <= CFG.NEAR_V : dx >= -CFG.NEAR_V)) continue;
      if (rise < CFG.UP_RISE || rise < Math.abs(dx) * slope) continue;           // yalnızca dik yukarıdaki
      var d = c.d, hit = hookRay(s, p.x, p.y, p.x + dx / d * (d + 6), p.y + (c.y - p.y) / d * (d + 6), ignore, yakin);
      if (!hit || (hit.ring || hit.rect || hit.box || (hit.kind === 'goal' ? 'goal' : null)) !== c.ref) continue;
      if (!en || c.d < en.d) en = c;
    }
    return en ? { x: en.x, y: en.y, kind: en.kind, ref: en.ref, tier: 0, assisted: true, gec: true } : null;
  }

  function aimTemel(s, f, tapX, tapY) {
    var p = s.p, ignore = currentIgnore(s), list = candidates(s), i, c;
    // hassas dokunuş: hedefin üstüne basıldıysa onu al
    if (tapX != null) {
      var near = null;
      for (i = 0; i < list.length; i++) {
        c = list[i];
        if (c.ref === ignore) continue;
        var dt = dist(tapX, tapY, c.x, c.y);
        if (dt < 40 && (!near || dt < near.dt) && reachable(s, c, ignore)) near = { c: c, dt: dt };
      }
      if (near) return { x: near.c.x, y: near.c.y, kind: near.c.kind, assisted: true, f: near.c.x < p.x ? 0.25 : 0.75 };
    }
    // Ekran ikiye bölünür: sol yarı sol, sağ yarı sağ. Taraf seçimi oyuncunun kararıdır.
    var side = f < 0.5 ? -1 : 1;
    var th = (side < 0 ? -120 : -60) * Math.PI / 180;
    var M = matOf(s.def), dirX = M.cos(th), dirY = M.sin(th);
    // "Yukarı" asılı olduğun noktaya göre ölçülür: aynı yükseklikteki yan halka yukarı sayılmaz.
    var refY = s.rope && s.rope.kind === 'anchor' ? s.rope.y : p.y;
    var holding = s.rope && s.rope.kind === 'anchor';
    var refX = holding ? s.rope.x : p.x, slope = UP_TAN;
    // Yukarıdakiler ikiye ayrılır: dik (gerçekten yukarı) ve sığ (neredeyse aynı hizada, yanda).
    // Yandaki yakın hedef, aynı taraftaki daha yukarıdaki hedefin önüne geçmesin.
    var upSide = [], flatSide = [], downSide = [], anyReach = false;
    for (i = 0; i < list.length; i++) {
      c = list[i];
      if (c.ref === ignore) continue;
      var dx = c.x - p.x;
      // yalnızca bastığın taraf; tam tepedeki hedef (±NEAR_V) iki taraftan da alınır
      var sideOk = side < 0 ? dx <= CFG.NEAR_V : dx >= -CFG.NEAR_V;
      // tam tepedeki hedef ikinci sırada: o tarafta başka hedef varsa işaret onu gösterir (iki seçenek ayrışır)
      c.strict = side < 0 ? dx < -CFG.NEAR_V : dx > CFG.NEAR_V;
      var rise = refY - c.y, up = rise > 30;
      var flat = up && (rise < CFG.UP_RISE || rise < Math.abs(c.x - refX) * slope);
      if (sideOk) (flat ? flatSide : up ? upSide : downSide).push(c);
      else if (!anyReach && (up || !holding) && reachable(s, c, ignore)) anyReach = true;
    }
    // Öncelik: bu taraftaki en yakın dik yukarı hedef, sonra yandaki sığ hedef; tutunmuyorsan en son aşağıdaki.
    // Tutunurken aşağıya hiç atılmaz.
    // Kutu çekmek oyuncuyu aşağı indirmez: asılıyken alttaki kutu da seçilir (en son kademe; tek elle kutu bulmacası, v0.60)
    var tiers = holding ? [upSide, flatSide, downSide.filter(function (cc) { return cc.kind === 'box'; })] : [upSide, flatSide, downSide];
    for (var tI = 0; tI < tiers.length; tI++) {
      var tier = tiers[tI].sort(function (u, v) { return (u.strict === v.strict) ? u.d - v.d : (u.strict ? -1 : 1); });
      for (i = 0; i < tier.length; i++) {
        if (reachable(s, tier[i], ignore)) return { x: tier[i].x, y: tier[i].y, kind: tier[i].kind, ref: tier[i].ref, tier: tI, assisted: true };
      }
      // Yukarıdaki hedefin hattını başka bir halka/ahşap kesiyorsa ve o da bu tarafta, dik yukarıdaysa onu al:
      // kanca o yöne atılınca zaten ona takılır. Yukarı koşulu sağlanmazsa sıradaki kademeye (yan, sonra aşağı) geçilir.
      if (tI === 0) {
        for (i = 0; i < tier.length; i++) {
          var e = engel(s, tier[i], ignore, side, refX, refY, slope);
          if (e) return { x: e.x, y: e.y, kind: e.kind, ref: e.ref, tier: 0, assisted: true };
        }
      }
    }
    var missAt = { x: p.x + dirX * CFG.HOOK_MAX, y: p.y + dirY * CFG.HOOK_MAX, kind: 'none', miss: true, assisted: false };
    // Bu tarafta hedef yok. Diğer tarafta varsa ya da tutunuyorsan: kanca bu yöne boşa gider, ip bırakılmaz.
    if (holding || anyReach) return missAt;
    // İki tarafta da menzilde hiç hedef yok (dipte tıkanma): kurtarma kancası en yakın yukarıdaki hedefe uzanır.
    if (s.def.kurtarmaYok) return missAt; // Sonsuz: düşüş gerçek (İstişare 2); bölümlerde kurtarma kancası kalır
    var far = candidates(s, CFG.RESCUE_MAX).filter(function (cc) { return cc.ref !== ignore && cc.y < p.y - 12; })
      .sort(function (u, v) { return u.d - v.d; });
    for (i = 0; i < far.length; i++) {
      if (reachable(s, far[i], ignore)) return { x: far[i].x, y: far[i].y, kind: far[i].kind, ref: far[i].ref, rescue: true, assisted: true };
    }
    return missAt;
  }

  // ---------- Kanca 2: yeni nişan kuralı (Görev 34, Törehan 15/12; docs/kanca2.md) ----------
  // Basılan yanda (Çıra'ya göre), yukarıda ve menzildeki hedeflerden o kenara en yakını. Yoksa boşa atış; aşağıya hiç atılmaz.
  // Sonuç { x, y, kind, ref, f, k2 }; boşa atış { miss }, kurtarma { rescue }. Basılan yanda bir hedef K2_BEKLE_SN içinde menzile
  // girecekse boşa atış sonucu "bekle" taşır: çağıran press'ten önce k2Bekle ile (araçlar k2BekleKos ile) son kararı alır.
  function k2Yan(s, c, side) { var dx = c.x - s.p.x; return side < 0 ? dx <= CFG.K2_YAKIN_V : dx >= -CFG.K2_YAKIN_V; }
  // a, b'den önce mi gelir: kenara yakın olan; aynı hizadaysa (0,5 birim) Çıra'ya yakın olan
  function k2Once(a, b, side) { var d = (a.x - b.x) * side; return Math.abs(d) > 0.5 ? d > 0 : a.d < b.d; }
  function k2RefY(s) { return s.rope && s.rope.kind === 'anchor' ? s.rope.y : s.p.y; }
  function k2Hedef(c, f) { return { x: c.x, y: c.y, kind: c.kind, ref: c.ref, tier: 0, assisted: true, f: f, k2: true }; }
  function k2Bos(s, f) {
    var th = (f < 0.5 ? -120 : -60) * Math.PI / 180;
    var M = matOf(s.def);
    return { x: s.p.x + M.cos(th) * CFG.HOOK_MAX, y: s.p.y + M.sin(th) * CFG.HOOK_MAX, kind: 'none', miss: true, assisted: false, f: f, k2: true };
  }
  function aimK2(s, f) {
    var side = f < 0.5 ? -1 : 1, yan = side < 0 ? 0.25 : 0.75, ignore = currentIgnore(s), list = candidates(s), refY = k2RefY(s);
    var asili = !!(s.rope && s.rope.kind === 'anchor'), en = null, kutu = null, i, c;
    for (i = 0; i < list.length; i++) {
      c = list[i];
      if (c.ref === ignore || !k2Yan(s, c, side)) continue;
      if (refY - c.y > CFG.K2_YUKARI) { if ((!en || k2Once(c, en, side)) && reachable(s, c, ignore)) en = c; }
      else if (asili && !s.endless && c.kind === 'box' && (!kutu || k2Once(c, kutu, side)) && reachable(s, c, ignore)) kutu = c; // kutu istisnası: yalnız bölümlerde, asılıyken
    }
    if (en) return k2Hedef(en, yan);
    // kurtarma kancası: bugünkü koşul (asılı değilken, iki yanda da aşağısı dahil menzilde hiç hedef yokken, def.kurtarmaYok değilken)
    if (!asili && !s.def.kurtarmaYok && !list.some(function (cc) { return cc.ref !== ignore && reachable(s, cc, ignore); })) {
      var far = candidates(s, CFG.RESCUE_MAX).filter(function (cc) { return cc.ref !== ignore && cc.y < s.p.y - 12; }).sort(function (u, v) { return u.d - v.d; });
      for (i = 0; i < far.length; i++) if (reachable(s, far[i], ignore)) { c = k2Hedef(far[i], yan); c.rescue = true; delete c.tier; return c; }
    }
    var yakinda = kilitli(s) ? null : k2Yakinda(s, side, ignore, refY);
    if (!yakinda && kutu) { c = k2Hedef(kutu, yan); c.tier = 2; return c; }
    var bos = k2Bos(s, yan);
    if (yakinda) bos.bekle = { x: yakinda.x, y: yakinda.y, kind: yakinda.kind, ref: yakinda.ref, son: s.t + CFG.K2_BEKLE_SN };
    return bos;
  }
  // Basılan yandaki yukarı hedeflerden K2_BEKLE_SN içinde menzile (hattı da açık) girecek olan. Yan ve "yukarı" şimdiki yere göre;
  // ileriki yer şimdiki hızla (ipsizken yerçekimiyle) ve sarkaç/çark saatiyle hesaplanır, ortada ve sonda bakılır.
  function k2Yakinda(s, side, ignore, refY) {
    var p = s.p, x0 = p.x, y0 = p.y, T = CFG.K2_BEKLE_SN, vx = (p.x - p.px) / CFG.DT, vy = (p.y - p.py) / CFG.DT, en = null;
    var uzak = candidates(s, CFG.HOOK_MAX + 120).filter(function (c) { return c.ref !== ignore && k2Yan(s, c, side) && refY - c.y > CFG.K2_YUKARI; });
    if (!uzak.length) return null;
    var oynak = s.rings.filter(function (g) { return (g.sw || g.cark) && Math.abs(g.y - y0) < 600; }), yer = oynak.map(function (g) { return [g.x, g.y]; });
    for (var k = 1; k <= 2; k++) {
      var tau = T * k / 2, g = s.rope && s.rope.kind === 'anchor' ? 0 : CFG.G;
      p.x = x0 + vx * tau; p.y = y0 + vy * tau + 0.5 * g * tau * tau;
      oynak.forEach(function (o) { if (o.sw) swingAt(o, s.t + tau); else carkAt(o, s.t + tau); });
      candidates(s).forEach(function (c) {
        for (var i = 0; i < uzak.length; i++) if (uzak[i].ref === c.ref && (!en || k2Once(uzak[i], en, side)) && reachable(s, c, ignore)) en = uzak[i];
      });
      p.x = x0; p.y = y0; oynak.forEach(function (o, i) { o.x = yer[i][0]; o.y = yer[i][1]; });
    }
    return en;
  }
  // Bekleyen basışın kararı (oyun, bot, tampon ve araçlar aynı yardımcıyı kullanır). a: basış anındaki aim sonucu. null: bekle.
  // Hedef basışta sabitlenir: menzile girince ona, süre bitince boşa atılır. Bekleme taşımayan sonuç olduğu gibi döner.
  function k2Bekle(s, a) {
    if (!a.bekle || s.status !== 'play') return a;
    var ignore = currentIgnore(s), list = candidates(s), refY = k2RefY(s);
    for (var i = 0; i < list.length; i++) if (list[i].ref === a.bekle.ref && list[i].ref !== ignore && refY > list[i].y && reachable(s, list[i], ignore)) return k2Hedef(list[i], a.f);
    return s.t >= a.bekle.son - 1e-9 ? k2Bos(s, a.f) : null;
  }
  function k2BekleKos(s, a, adim) { var r; while (!(r = k2Bekle(s, a))) (adim || step)(s); return r; }
  function k2Tampon(s) {
    var tp = s.tampon;
    if (!s.pressed || s.status !== 'play') { s.tampon = null; return; }
    if (kilitli(s)) return;
    if (!tp.a) {
      if (s.t - tp.t > CFG.K2_BEKLE_SN + 1e-9) { s.tampon = null; s.tamponDusen = (s.tamponDusen || 0) + 1; return; } // fazla erken basış düşer
      tp.a = aimK2(s, tp.f);
      if (tp.a.bekle) tp.a.bekle.son = tp.t + CFG.K2_BEKLE_SN; // toplam bekleme dokunuştan sayılır
    }
    var a = k2Bekle(s, tp.a);
    if (!a) return;
    s.tampon = null; s.tamponla = (s.tamponla || 0) + 1;
    press(s, a.x, a.y, { keep: !!a.miss, rescue: !!a.rescue, f: tp.f });
    s.events.push({ type: 'tampon' });
  }
  // Boşa atılan kanca halkaya, kovaya, ahşaba ya da kutuya takılmaz; yalnız taş ve ahşap yüzeyden seker (bugünkü tınlama)
  function k2BosRay(s, x0, y0, x1, y1, ignore) {
    var en = null;
    for (var i = 0; i < s.rects.length; i++) {
      var r = s.rects[i], h = r === ignore || (r.type === 'g' && s.gatesOpen) ? null : segRect(x0, y0, x1, y1, r);
      if (h && (!en || h.t < en.t)) en = { kind: 'stone', rect: r, t: h.t, x: x0 + (x1 - x0) * h.t, y: y0 + (y1 - y0) * h.t };
    }
    return en;
  }
  // Süzülüş: ipsiz düşüşte yerçekimi payı; hız sınıra yaklaştıkça azalır, sınırdan hızlıysa eksiye döner (yumuşak fren).
  // 0: dokunma (yükseliş, ip, yay süzülmesi); integrate'te 0 bugünkü hesaptır.
  function k2Suzul(s) {
    var vy = (s.p.y - s.p.py) / CFG.DT;
    if (!s.suzulV || vy <= 0 || (s.rope && s.rope.kind === 'anchor') || (s.float > 0 && !s.rope && !s.hook)) return 0;
    var q = vy / s.suzulV;
    return Math.max(-1, 1 - q * q) || 1e-9;
  }

  // ---------- girdi ----------
  function press(s, tx, ty, opts) {
    if (s.status !== 'play') return;
    if (s.guc && s.guc.kanat > 0) return; // kanatla uçarken kanca atılmaz
    s.pressed = true;
    // Tutunduğun ya da az önce bıraktığın noktaya yeni atış takılmasın (zincirlerken ipin yolu üstünde kalır).
    var ignore = currentIgnore(s);
    var keep = !!(opts && opts.keep), havada = !(s.rope && s.rope.kind === 'anchor');
    // Boş atış (bu tarafta hedef yok): kanca gidip döner, tutunduğun ip bırakılmaz.
    if (s.rope && !keep) detach(s, 'repress');
    var dx = tx - s.p.x, dy = ty - s.p.y, d = Math.sqrt(dx * dx + dy * dy);
    if (d < 4) { dx = 0; dy = -1; d = 1; }
    var rescue = !!(opts && opts.rescue);
    // Boş atışın bedeli: kanca geri dönene kadar yeni atış yok, akış biter (yanlış tarafa basmak bedava olmasın)
    if (kilitli(s)) {
      // Giriş tamponu (v0.58): kilitliyken basılan dokunuşun tarafı saklanır; kilit bitince parmak hâlâ basılıysa kanca o yana atılır.
      // v0.99.50: saklanan taraf basılan taraf (opts.f, aim sonucundan). Eskiden hedefin Çıra'ya göre yeriydi: sol yarıya basılıp
      // seçilen hedef Çıra'nın biraz sağındaysa kanca sağa atılabiliyordu. def.tamponEski (eski Günlük/Haftalık tohumları) eski davranış.
      var yanF = opts && opts.f != null && !s.def.tamponEski ? (opts.f < 0.5 ? 0.25 : 0.75) : tx < s.p.x ? 0.25 : 0.75;
      s.tampon = { f: yanF, t: s.t };
      s.events.push({ type: 'kilit' }); return;
    }
    s.tampon = null;
    if (keep && !rescue) {
      if (s.h2) { s.h2Seri = 0; s.h2Bosta = true; } // boşa atış seriyi ve bu düşüşün kurtarış ödülünü bitirir
      s.tamSeri = 0; breakCombo(s, 'boş atış');
      // Sonsuz (İstişare 2): yanlış taraf ipi bırakır; düşüş gerçek. Bölümlerde ip kalır (öğretici).
      if (s.def.bosBirak && s.rope) { detach(s, 'bos'); s.chain = false; }
      if (s.def.bosKilit) s.kilitSon = s.t + s.def.bosKilit; // Sonsuz: boş atıştan sonra kısa kilit (spam düşüşü birikir)
    }
    s.hook = { x: s.p.x, y: s.p.y, ox: s.p.x, oy: s.p.y, dx: dx / d, dy: dy / d, state: 'fly', ignore: ignore,
      max: rescue ? CFG.RESCUE_MAX : (havada && !keep && d > CFG.HOOK_MAX - 4 && ty < s.p.y - CFG.UP_RISE ? Math.min(d + 12, CFG.HOOK_MAX + CFG.GEC_EK) : CFG.HOOK_MAX), rescue: rescue, keep: keep, yakin: yakinHalkalar(s) };
    if (s.k2 && keep && !rescue) s.hook.bos = true; // Kanca 2: boşa atış hiçbir hedefe takılmaz
    s.shots++;
    if (keep) s.misses++;
    if (rescue) { s.rescues++; if (s.combo > 0) breakCombo(s, 'kurtarma'); }
    s.events.push({ type: rescue ? 'rescue' : keep ? 'missShot' : 'fire' });
  }

  function kilitli(s) { return !!((s.hook && s.hook.keep) || (s.kilitSon && s.t < s.kilitSon)); }
  // Tampondaki dokunuşu at: parmak kalktıysa silinir; yukarı hedef birazdan menzile girecekse (nişan beklemesi) kısa süre beklenir
  function tamponAt(s) {
    if (s.k2) return k2Tampon(s);
    var tp = s.tampon;
    if (!s.pressed || s.status !== 'play') { s.tampon = null; return; }
    if (kilitli(s)) { tp.acik = s.t; return; }
    var a = aim(s, tp.f), vy = (s.p.y - s.p.py) / CFG.DT;
    if (a.bekle && vy < 0 && s.t - (tp.acik || s.t) < CFG.BEKLE_SN) return;
    s.tampon = null;
    s.tamponla = (s.tamponla || 0) + 1;
    press(s, a.x, a.y, { keep: !!a.miss, rescue: !!a.rescue, f: tp.f });
    s.events.push({ type: 'tampon' });
  }
  function release(s) {
    s.pressed = false; s.tampon = null;
    detach(s, 'release');
    if (s.hook && s.hook.state !== 'back') s.hook.state = 'back';
  }

  // ---------- adım ----------
  function step(s) {
    if (s.status !== 'play') return;
    var dt = CFG.DT, i, j, p = s.p;
    s.t += dt;
    if (s.endless && s.def.extend) s.def.extend(s);
    // sarkaç halkalar sallanır; tutunduğun sarkacın ipi de onunla gider
    for (i = 0; i < s.rings.length; i++) {
      var sg = s.rings[i];
      if (sg.carkKur && !sg.cark) { // Sonsuz/Günlük üreticisi çarkı işaretler (v0.70): halka merkez olur, üç halka kurulur
        var ccx = sg.x, ccy = sg.y;
        makeCark(sg, ccx, ccy, 0, sg.carkKur, matOf(s.def));
        for (var ck = 1; ck < CFG.CARK_N; ck++) s.rings.push(makeCark({ x: ccx, y: ccy, ff: false, hiz: false, kapi: false, firlat: false }, ccx, ccy, ck, sg.carkKur, matOf(s.def)));
      }
      if (s.h2 && s.endless && s.h2.hizAra > 0 && !sg.h2Bak && !s.def.yaris) h2Seyrelt(s, sg); // tırmanma yarışında (js/yaris.js) hız halkaları elle yerleşir
      if (sg.sarkac && !sg.sw) makeSwing(sg, matOf(s.def));
      if (sg.yuzen) yuzenAt(s, sg);
      else if (sg.makara) makaraAdim(s, sg, dt);
      else if (sg.sw) swingAt(sg, s.t);
      else if (sg.cark) carkAt(sg, s.t);
    }
    if (s.rope && s.rope.kind === 'anchor' && s.rope.ref && (s.rope.ref.sw || s.rope.ref.cark || s.rope.ref.yuzen || s.rope.ref.makara)) { s.rope.x = s.rope.ref.x; s.rope.y = s.rope.ref.y; }

    if (s.tampon) tamponAt(s);
    // kanca uçuşu
    var hk = s.hook;
    if (hk && hk.state === 'fly') {
      var hs = hk.rescue ? CFG.HOOK_SPEED * 2 : CFG.HOOK_SPEED;
      var nx = hk.x + hk.dx * hs * dt, ny = hk.y + hk.dy * hs * dt;
      // Sarkaç kancanın üstüne kayarsa kanca onun içinde kalır; çizgi testi içeriden başlayanı saymaz, burada yakala.
      var hit = null;
      for (i = 0; i < s.rings.length && !hit && !hk.bos; i++) {
        var sgr = s.rings[i];
        if ((sgr.sw || sgr.cark || (sgr.yuzen && !sgr.batik) || (sgr.makara && sgr.makara.v !== 0)) && sgr !== hk.ignore && !kardes(sgr, hk.ignore) && dist(hk.x, hk.y, sgr.x, sgr.y) < CFG.RING_R + (sgr.sw ? 12 : 8)) hit = { kind: 'ring', ring: sgr, x: hk.x, y: hk.y };
      }
      if (hk.bos) hit = k2BosRay(s, hk.x, hk.y, nx, ny, hk.ignore); // Kanca 2
      else if (!hit) hit = hookRay(s, hk.x, hk.y, nx, ny, hk.ignore, hk.yakin);
      if (hit) {
        if ((hit.kind === 'ring' || hit.kind === 'wood' || hit.kind === 'goal' || hit.kind === 'box') && s.rope) detach(s, 'repress');
        if (hit.kind === 'ring' || hit.kind === 'wood' || hit.kind === 'goal') {
          var ax = hit.kind === 'ring' ? hit.ring.x : hit.kind === 'goal' ? s.goal.x : hit.x;
          var ay = hit.kind === 'ring' ? hit.ring.y : hit.kind === 'goal' ? s.goal.y : hit.y;
          s.rope = { kind: 'anchor', x: ax, y: ay, len: dist(p.x, p.y, ax, ay), target: hit.kind, ref: hit.ring || hit.rect || null };
          s.rope.len0 = s.rope.len;
          if (hit.ring && hit.ring.kor) { s.rope.korBas = s.t; s.korSay = (s.korSay || 0) + 1; s.events.push({ type: 'kor', x: ax, y: ay }); }
          if (s.basHalka && hit.ring !== s.basHalka) { // başlangıç çengeli düşer (v0.83)
            var bi = s.rings.indexOf(s.basHalka); if (bi >= 0) s.rings.splice(bi, 1);
            s.events.push({ type: 'basDus', x: s.basHalka.x, y: s.basHalka.y }); s.basHalka = null;
          }
          s.hook = null;
          onAttach(s, ax, ay, hit.kind, hk);
          if (hit.ring && hit.ring.sw) s.swings++;
          if (hit.ring && hit.ring.cark) s.carkSay = (s.carkSay || 0) + 1;
          if (hit.ring && hit.ring.yuzen) s.yuzenSay = (s.yuzenSay || 0) + 1;
          if (hit.ring && hit.ring.makara) s.makaraSay = (s.makaraSay || 0) + 1;
          if (hit.ring && (hit.ring.ff || hit.ring.zincir != null)) collectRing(s, hit.ring);
          if (hit.ring && hit.ring.fener) fenerYak(s, hit.ring);
          if (hit.kind === 'goal') { s.status = 'won'; s.events.push({ type: 'won' }); return; }
        } else if (hit.kind === 'box') {
          s.rope = { kind: 'box', box: hit.box, len: dist(p.x, p.y, hit.box.x, hit.box.y) };
          s.hook = null;
          s.events.push({ type: 'attach', x: hit.box.x, y: hit.box.y, what: 'box' });
        } else {
          hk.x = hit.x; hk.y = hit.y; hk.state = 'back';
          s.events.push({ type: 'clink', x: hit.x, y: hit.y });
        }
      } else {
        hk.x = nx; hk.y = ny;
        if (dist(hk.ox, hk.oy, hk.x, hk.y) >= (hk.max || CFG.HOOK_MAX)) { hk.state = 'back'; s.events.push({ type: 'miss' }); }
      }
    } else if (hk && hk.state === 'back') {
      var bx = p.x - hk.x, by = p.y - hk.y, bd = Math.sqrt(bx * bx + by * by), stepLen = CFG.HOOK_BACK * dt;
      if (bd <= stepLen) s.hook = null; else { hk.x += bx / bd * stepLen; hk.y += by / bd * stepLen; }
    }

    // oyuncu
    if (s.h2) { // Hız 2: aynı yerçekimi payları, tavanı aşabilen hareket
      h2Integrate(s, p, dt, s.def.maxV, s.makaraKalk ? CFG.MAKARA_KALDIR : s.firlatKalk ? s.firlatKalk : k2Suzul(s));
      if ((s.makaraKalk || s.firlatKalk) && (s.rope || p.y - p.py >= 0)) { s.makaraKalk = false; s.firlatKalk = 0; }
    } else if (s.makaraKalk) { integrate(p, dt, s.def.maxV, CFG.MAKARA_KALDIR); if (s.rope || p.y - p.py >= 0) { s.makaraKalk = false; s.firlatKalk = 0; } } // yükseliş bitince ya da yeni ipte biter
    else if (s.firlatKalk) { integrate(p, dt, s.def.maxV, s.firlatKalk); if (s.rope || p.y - p.py >= 0) s.firlatKalk = 0; } // v0.99.72 deneme: TAM fırlayışı (makara gibi)
    else integrate(p, dt, s.def.maxV, s.k2 ? k2Suzul(s) : 0);
    // kanat: kancasız, sabit hızla yukarı; yatayda kuyunun ortasına doğru süzül
    if (s.guc && s.guc.kanat > 0) {
      s.guc.kanat -= dt;
      s.rope = null; s.hook = null;
      p.py = p.y + CFG.GUC_KANAT_V * dt;
      p.x += (CFG.W / 2 - p.x) * 1.5 * dt; p.px = p.x; // yatay hız yok, ortaya doğru süzül
      s.ilerlemeT = s.t;
      if (s.guc.kanat <= 0) { s.guc.kanat = 0; s.events.push({ type: 'gucBitti', tur: 'kanat' }); }
    }
    // Yay süzülmesi: fırlatmanın tepesinden sonra yavaşça alçalırsın (ipe ya da kancaya kadar)
    if (s.float > 0) {
      if (s.rope || s.hook) s.float = 0;
      else if (p.y - p.py >= 0) {
        s.float -= dt;
        if (p.y - p.py > CFG.YAY_FALL * dt) p.py = p.y - CFG.YAY_FALL * dt;
      }
    }
    // Akıntı sütunu (v0.71): akış sürerken (x2 ve üstü) ipsiz içinden geçen Çıra yukarı süzülür; akış yokken sütun sönüktür.
    // İçindeyken havada kalma süresi saymaz (akış kopmaz). Yolu kestirmek içindir; ip, kanca hızı ve nişan aynı.
    if (s.akintilar && s.akintilar.length) {
      var akIc = null;
      for (i = 0; i < s.akintilar.length; i++) { var ak = s.akintilar[i]; if (p.x > ak.x && p.x < ak.x + ak.w && p.y > ak.y && p.y < ak.y + ak.h) { akIc = ak; break; } }
      var akAcik = akIc && !s.rope && !s.hook && s.combo >= 2 && !(s.guc && s.guc.kanat > 0); // kanca atılınca akıntı bırakır
      if (akAcik) {
        var akVy = (p.y - p.py) / dt;
        if (akVy > -CFG.AKINTI_V) { var akDv = Math.min(CFG.AKINTI_A * dt, akVy + CFG.AKINTI_V); p.py += akDv * dt; }
        // yana hız söner, sütunun ortasına hafifçe çekilir (süzülürken sütundan savrulup çıkma)
        var akVx = (p.x - p.px) * (1 - 6 * dt) + ((ak.x + ak.w / 2) - p.x) * 8 * dt * dt;
        p.px = p.x - akVx;
        s.air = 0;
        if (s.akintiSon !== akIc) { s.akintiSon = akIc; s.akintiSay = (s.akintiSay || 0) + 1; s.events.push({ type: 'akinti', x: p.x, y: p.y }); halkaUstalik(s, 'akinti', p.x, p.y); }
      } else if (!akIc) s.akintiSon = null;
    }
    var rp = s.rope;
    if (rp && rp.kind === 'anchor') {
      rp.len = Math.max(CFG.MIN_LEN, rp.len - CFG.REEL * dt);
      var ddx = p.x - rp.x, ddy = p.y - rp.y, dd = Math.sqrt(ddx * ddx + ddy * ddy) || 1;
      var atMin = rp.len <= CFG.MIN_LEN + 0.01;
      if (dd > rp.len || atMin) {
        p.x = rp.x + ddx / dd * rp.len; p.y = rp.y + ddy / dd * rp.len;
        if (atMin) {
          var vx = (p.x - p.px) * 0.97, vy = (p.y - p.py) * 0.97;
          p.px = p.x - vx; p.py = p.y - vy;
        }
      }
      // Kor halka: tutunduktan KOR_SN sonra söner ve ipi bırakır (asılı beklemek yerine sıradakine atıl)
      if (rp.korBas != null && s.t - rp.korBas >= CFG.KOR_SN) {
        rp.ref.korSon = s.t; s.korSondu = (s.korSondu || 0) + 1;
        s.events.push({ type: 'korSondu', x: rp.x, y: rp.y });
        detach(s, 'kor'); rp = null;
      }
      // Geçit girişi: yaklaşınca çıkış halkasına taşınır, orada asılı kalırsın (akış sürer).
      if (rp && rp.ref && rp.ref.gecit && rp.len <= CFG.GECIT_LEN) { usePortal(s, rp.ref); rp = s.rope; atMin = false; }
      // Yay halkası: ulaştığın an seni okun yönüne fırlatır; ip kendiliğinden bırakılır, akış sürer.
      if (rp && atMin && rp.ref && rp.ref.yay != null) { launchSpring(s, rp.ref); rp = null; }
      // tutunma gücü ve akış
      else if (rp && atMin) {
        if (!(rp.ref && rp.ref.makara && rp.ref.makara.v > 0)) s.hang += dt;
        if (rp.ref && rp.ref.yuzuyor) s.yuzenSure = (s.yuzenSure || 0) + dt; // şamandırayla taşınma süresi (ölçüm)
        if (s.hang > (s.def.comboHang || CFG.COMBO_HANG) && s.combo > 0) breakCombo(s, 'asılı'); // v0.99.8: Hikâye'de 0,55 sn
        if (s.hang > s.grip) { s.slips++; detach(s, 'slip'); }
      }
    } else if (!rp) {
      s.air += dt;
      if (s.air > CFG.COMBO_AIR && s.combo > 0) breakCombo(s, 'hava');
    }
    s.grounded = false;
    for (j = 0; j < 2; j++) {
      for (i = 0; i < s.rects.length; i++) {
        var r = s.rects[i];
        if (!solid(s, r)) continue;
        if (r.y > p.y + 40 || r.y + r.h < p.y - 40) continue;
        var n = collideCircle(p, r, CFG.R, 0.86);
        if (n && n.ny < -0.5) s.grounded = true;
      }
    }
    if (s.grounded && !s.rope && s.combo > 0) breakCombo(s, 'yer');
    if (s.h2) h2Izle(s);

    // kutular
    for (i = 0; i < s.boxes.length; i++) {
      var b = s.boxes[i];
      integrate(b, dt);
      if (rp && rp.kind === 'box' && rp.box === b) {
        rp.len = Math.max(CFG.MIN_LEN + 6, rp.len - CFG.REEL * dt);
        var ex = b.x - p.x, ey = b.y - p.y, ed = Math.sqrt(ex * ex + ey * ey) || 1;
        if (ed > rp.len) { b.x = p.x + ex / ed * rp.len; b.y = p.y + ey / ed * rp.len; }
      }
      var zemin = false;
      for (j = 0; j < 2; j++) for (var k = 0; k < s.rects.length; k++) if (solid(s, s.rects[k])) { var cn = collideCircle(b, s.rects[k], CFG.BOX_R, 0.6); if (cn && cn.ny < -0.5) zemin = true; }
      // Yerde duran kutuda sürtünme: collideCircle sürtünmeyi yalnızca yüzeye doğru giderken uygular; duran kutunun
      // dikey hızı her adım sıfırlandığı için kutu buz gibi kayıyor, düğmeden çıkıyordu (4. bölüm). Ip kutuyu çekerken uygulanmaz.
      if (zemin && !(rp && rp.kind === 'box' && rp.box === b)) b.px = b.x - (b.x - b.px) * CFG.BOX_ZEMIN;
    }

    // düğmeler ve kapılar
    var wasOpen = s.gatesOpen, any = false;
    for (i = 0; i < s.buttons.length; i++) {
      var bt = s.buttons[i];
      bt.pressed = s.boxes.some(function (bb) { return bb.x > bt.x - 4 && bb.x < bt.x + bt.w + 4 && bb.y + CFG.BOX_R > bt.y - 3 && bb.y < bt.y + bt.h; });
      if (bt.pressed) any = true;
    }
    s.gatesOpen = any;
    if (any !== wasOpen) s.events.push({ type: any ? 'gateOpen' : 'gateClose' });

    // güçlendirmeler: yoldan toplanır; fener süresi işler (yakındaki ateşböcekleri çekilir)
    for (i = 0; i < s.gucler.length; i++) {
      var gc = s.gucler[i];
      if (!gc.got && Math.abs(gc.y - p.y) < 40 && dist(p.x, p.y, gc.x, gc.y) < CFG.R + 18) gucAl(s, gc);
    }
    if (s.guc && s.guc.fener > 0) {
      s.guc.fener -= dt;
      if (s.guc.fener <= 0) { s.guc.fener = 0; s.events.push({ type: 'gucBitti', tur: 'fener' }); }
    }
    sarkitAdim(s, dt);
    // ateşböcekleri
    for (i = 0; i < s.fireflies.length; i++) {
      var f = s.fireflies[i];
      var cekR = s.guc && s.guc.fener > 0 && f.zincir == null && !(f.ring && f.ring.dal) ? CFG.GUC_FENER_R : 0;
      var alR = CFG.R + (f.ring ? (f.zincir != null ? CFG.ZINCIR_HALKA_R : 20) : f.zincir != null ? CFG.ZINCIR_R : 12); // v0.99.30: halkadaki zincir biraz geniş
      if (!f.got && Math.abs(f.y - p.y) < Math.max(40, cekR, alR) && dist(p.x, p.y, f.x, f.y) < Math.max(alR, cekR) && !(f.ring && f.ring.dal && !akista(s))) {
        if (cekR) s.events.push({ type: 'cekildi', x: f.x, y: f.y });
        f.got = true;
        // zincir ateşböceği tek başına sayılmaz (herkes ip sarılırken geçer): ödül yalnızca zincir akışla tamamlanınca
        if (f.zincir != null) { zincirAl(s, f); continue; }
        if (f.ring) f.ring.got = true; s.fireflyPts += 25; s.ffGot++;
        if (f.ring && f.ring.kralice) s.kralice = true;
        s.events.push({ type: 'firefly', x: f.x, y: f.y, kralice: !!(f.ring && f.ring.kralice) });
      }
    }

    // Rüzgâr şeritleri (kapı) yolun üstünde durur; yalnızca akış sürerken (x2 ve üstü) içinden geçmek sayılır:
    // akış bir artar, havada kalma süresi tazelenir. Asılı kalıp akışı bozan için kapı sönüktür.
    var moving = !s.rope || (s.rope.kind === 'anchor' && s.rope.len > CFG.MIN_LEN + 1);
    if (moving && s.combo >= 2) {
      for (i = 0; i < s.rings.length; i++) {
        var gt = s.rings[i];
        // şeridi aşağıdan yukarı geçmek: bu adımda çizginin altından üstüne çıktıysan ve şerit genişliğindeysen
        if (gt.kapi && !gt.got && p.py > gt.y && p.y <= gt.y && Math.abs(p.x - gt.x) < CFG.GATE_W) passGate(s, gt);
      }
    }

    if (p.y < s.topY) s.topY = p.y;
    // Günlük Kuyu bitişi (v0.96, İstişare 7): def.bitisM metreye çıkılınca koşu kazanılır; süre s.bitisT (puan ve yıldız süreden)
    if (s.def.bitisM && meters(s) >= s.def.bitisM) { s.status = 'won'; s.bitisT = s.t; s.events.push({ type: 'won', bitis: true }); return; }
    // Raunttaki en yüksek hız: ipte değilken, yukarı ya da yana giderken. Kancanın çekme hızı ve düşüş sayılmaz.
    if (!s.rope) {
      var fvx = (p.x - p.px) / dt, fvy = (p.y - p.py) / dt;
      if (fvy <= 0) { var fv = Math.sqrt(fvx * fvx + fvy * fvy); if (fv > s.maxSpeed) s.maxSpeed = fv; }
    }

    // ölüm
    for (i = 0; i < s.rects.length; i++) {
      var hr = s.rects[i];
      if (hr.type === 'k' && hr.y < p.y + 30 && hr.y + hr.h > p.y - 30 && overlapsRect(p, hr, CFG.R * 0.8)) return die(s, 'diken');
    }
    if (s.water != null) {
      // Su ilk halkaya tutununca tetiklenir (oyuncu başlamadan beklerken yükselmez), kısa bir payla başlar.
      if (s.def.suTakip && s.waterFrom != null) suTakip(s, dt);
      else if (s.waterFrom != null && s.t - s.waterFrom > CFG.WATER_GRACE && suAcik(s)) {
        var speed = s.def.waterSpeed ? s.def.waterSpeed(s) : s.def.water;
        s.water -= speed * dt;
        // sonsuz modda su çok geride kalmasın
        if (s.endless && s.water > p.y + 950) s.water = p.y + 950;
      }
      if (p.y + CFG.R * 0.5 > s.water) {
        if (s.guc && s.guc.kalkan && s.sonGuvenli) kalkanKullan(s); // kalkan bir düşüşü affeder
        else return die(s, 'su');
      }
    }
    // Hikâye (v0.57): tutunulan en yüksek yerin def.dusus birim altına düşmek ölümdür (su olmayan bölmelerde de karar önemli)
    if (s.def.dusus) {
      if (s.rope && s.rope.kind === 'anchor') { var hy = s.rope.y + CFG.MIN_LEN; if (s.h2 && p.y > hy + CFG.HOOK_MAX + CFG.GEC_EK) hy = p.y; /* Hız 2: uzun kurtarma ipinde sınır halkadan değil bulunduğun yerden */ if (s.dusTop == null || hy < s.dusTop) s.dusTop = hy; }
      if (s.dusTop != null && p.y > s.dusTop + s.def.dusus) return die(s, 'düşüş');
    }
    if (!s.endless && p.y > s.H + 220) return die(s, 'düşüş');
  }

  // Takip eden su: hedef = tutunduğun en yüksek nokta + mesafe (yükseldikçe daralır); su yalnız yukarı, en çok 'hiz'
  // ile yaklaşır. 'bekle' saniye yükselmezsen (asılı bekleme ya da bir yerde dönüp durma) su 'surunme' ile sürünür.
  function suTakip(s, dt) {
    var T = s.def.suTakip, p = s.p, m = meters(s), k = Math.min(1, m / T.daralma);
    var asili = s.rope && s.rope.kind === 'anchor';
    // tutunma yüksekliği: oyuncunun yeri ama halkanın asılma noktasından (ip en kısa) yukarısı değil;
    // sarkacın tepesi sayılırsa sallanırken dipte su yaklaşır
    var tutY = asili ? Math.max(p.y, s.rope.y + CFG.MIN_LEN) : null;
    if (asili && !(s.rope.ref && s.rope.ref.yuzuyor) && (s.tutTop == null || tutY < s.tutTop - 1)) {
      s.tutTop = tutY; s.ilerlemeT = s.t;
      // devam hakkında buradan sürer (yay ve geçit halkası değil: tutununca fırlatır/taşır)
      var gr = s.rope.ref;
      if (!(gr && (gr.yay != null || gr.gecit || gr.cikis || gr.cark || gr.yuzen || gr.makara))) s.sonGuvenli = { x: s.rope.x, y: s.rope.y, ref: s.rope.ref, hedef: s.rope.target };
    }
    if (s.ilerlemeT == null) s.ilerlemeT = s.t;
    var mesafe = (T.bas + (T.son - T.bas) * k) * 20;
    var hedef = (s.tutTop != null ? s.tutTop : s.startY) + mesafe;
    var bekle = T.bekle + (T.bekleSon - T.bekle) * k;
    s.surunuyor = s.t - s.ilerlemeT > bekle; // bir süre yükselmezsen (asılı bekleme ya da döngü) su sürünür
    if (s.surunuyor) hedef = Math.min(hedef, s.water - T.surunme * dt);
    // hedefe uzaklıkla orantılı yetiş (en az T.hiz): hızlı tırmanışta su geride kalmasın, düşüş hep ~mesafe kadar sürsün
    if (s.water > hedef) s.water = Math.max(hedef, s.water - Math.max(T.hiz, (s.water - hedef) * 6) * dt);
    s.suMesafe = s.water - p.y;
  }

  function usePortal(s, g) {
    var o = g.gecit, p = s.p;
    p.x = p.px = o.x; p.y = p.py = o.y + CFG.MIN_LEN;
    s.rope = { kind: 'anchor', x: o.x, y: o.y, len: CFG.MIN_LEN, target: 'ring', ref: o };
    s.hang = 0;
    s.portals++;
    if (o.ff || o.zincir != null) collectRing(s, o);
    s.events.push({ type: 'gecit', x: g.x, y: g.y, x2: o.x, y2: o.y });
  }

  function launchSpring(s, rg) {
    var M = matOf(s.def), a = rg.yay * Math.PI / 180, vx = M.sin(a) * CFG.YAY_V, vy = -M.cos(a) * CFG.YAY_V, p = s.p;
    detach(s, 'yay');               // asılı kalma 0: zincir sürer
    p.px = p.x - vx * CFG.DT; p.py = p.y - vy * CFG.DT;
    s.springs++;
    s.float = CFG.YAY_FLOAT;
    s.events.push({ type: 'yay', x: rg.x, y: rg.y });
    halkaUstalik(s, 'yay', rg.x, rg.y);
  }

  function passGate(s, gt) {
    gt.got = true;
    s.gates++;
    s.combo++; alevGuncelle(s);
    s.air = 0;        // havada kalma süresi tazelenir
    if (s.combo > s.maxCombo) s.maxCombo = s.combo;
    if (s.h2) h2Esik(s);
    if (s.combo >= 2) s.bonus += Math.min(s.combo, CFG.COMBO_CAP) * CFG.COMBO_PTS;
    s.events.push({ type: 'kapi', x: gt.x, y: gt.y, combo: s.combo });
  }

  // Ateşböceği zinciri: sıralı üç ateşböceği; hepsi akış sürerken alınırsa ZİNCİR_BONUS ateşböceği daha
  function zincirAl(s, f) {
    var z = (s.zincirler || (s.zincirler = {}))[f.zincir] || (s.zincirler[f.zincir] = { n: 0, tamam: false, bozuk: false });
    z.n++;
    if (!akista(s) && !(f.ring && z.n === 1)) z.bozuk = true; // v0.99.29: halkaya bağlı zincirde ilk halka zinciri başlatır
    s.events.push({ type: 'zincirAdim', x: f.x, y: f.y, n: z.n, bozuk: z.bozuk });
    if (z.n === CFG.ZINCIR_N && !z.bozuk && !z.tamam) {
      z.tamam = true; s.zincir = (s.zincir || 0) + 1;
      s.ffGot += CFG.ZINCIR_BONUS; s.fireflyPts += 25 * CFG.ZINCIR_BONUS;
      s.events.push({ type: 'zincir', x: f.x, y: f.y });
    }
  }
  // Akış sürüyor mu: zincir en az x2, ya da pencere içinde erken bırakıp havadasın (zincir sürüyor)
  function akista(s) { return s.combo >= 2 || (!s.rope && s.chain); }
  function collectRing(s, rg) {
    if (rg.dal && !akista(s)) return; // fırlatma yolunun ateşböceği akışsız alınmaz
    for (var i = 0; i < s.fireflies.length; i++) {
      var f = s.fireflies[i];
      if (f.ring === rg && !f.got && f.zincir != null) { f.got = true; zincirAl(s, f); continue; }
      if (f.ring === rg && !f.got) { f.got = true; rg.got = true; s.fireflyPts += 25; s.ffGot++; if (rg.kralice) s.kralice = true; s.events.push({ type: 'firefly', x: f.x, y: f.y, kralice: !!rg.kralice }); }
    }
  }
  // Çarpan = hız payı (1,00 – 1,50, 0,05 adımlarla) + ustalık payı (her TAM bırakış ve her halka ustalığı +0,05, en çok +0,50).
  // Hızın tavanına akışla kolay varılıyor; ustalık payı zamanlamayı da ayrıştırır (en çok x2,00).
  function hizPay(s) {
    var k = Math.max(0, Math.min(1, (s.maxSpeed - CFG.SPEED_BASE) / (CFG.SPEED_TOP - CFG.SPEED_BASE)));
    return 1 + Math.round(k * 10) / 20;
  }
  function ustalikSay(s) { return (s.tam || 0) + (s.def && s.def.halkaUstalik === false ? 0 : (s.halkaUsta || 0)); }
  function ustalikPay(s) { return Math.min(CFG.USTALIK_MAX, Math.round(ustalikSay(s) * CFG.USTALIK_TAM * 100) / 100); }
  function speedMult(s) { return Math.round((hizPay(s) + ustalikPay(s)) * 100) / 100; }
  function speedMs(v) { return v / 20; } // birim/sn → m/sn (20 birim = 1 m)
  // Güçlendirme al: fener (süre), kanat (süre; ip bırakılır), kalkan (bir düşüşü affeder, bir tane tutulur)
  function gucAl(s, gc) {
    gc.got = true; s.gucSay++;
    if (gc.tur === 'fener') s.guc.fener = CFG.GUC_FENER;
    else if (gc.tur === 'kanat') { s.guc.kanat = CFG.GUC_KANAT; s.rope = null; s.hook = null; s.combo = Math.max(s.combo, 1); }
    else if (gc.tur === 'kalkan') s.guc.kalkan = true;
    s.events.push({ type: 'guc', tur: gc.tur, x: gc.x, y: gc.y });
  }
  // Kalkan: suya değince en yüksek güvenli halkaya sıçra (devam hakkı gibi, ama ücretsiz ve kendiliğinden)
  function kalkanKullan(s) {
    s.status = 'dead'; // dirilt ölü durumdan çalışır
    var d = s.devam;
    if (!dirilt(s)) { s.status = 'play'; return; }
    s.devam = d; s.guc.kalkan = false;
    s.events.pop(); // dirilt'in 'devam' olayı yerine kalkan olayı
    s.events.push({ type: 'kalkan', x: s.p.x, y: s.p.y });
  }
  // Devam hakkı (Sonsuz, İstişare 2): yakalanınca en yüksek tutunulan halkaya asılı geri dön; su güvenli mesafeye çekilir.
  function dirilt(s) {
    var a = s.sonGuvenli;
    if (!a || s.status !== 'dead') return false;
    var g = a.ref && a.ref.x != null && a.hedef === 'ring' ? a.ref : null, ax = g ? g.x : a.x, ay = g ? g.y : a.y;
    s.status = 'play';
    s.p.x = s.p.px = ax; s.p.y = s.p.py = ay + CFG.MIN_LEN;
    s.rope = { kind: 'anchor', x: ax, y: ay, len: CFG.MIN_LEN, target: a.hedef || 'ring', ref: a.ref };
    s.hook = null; s.hang = 0; s.air = 0; s.combo = 0; s.chain = false; s.alevPuan = 0; s.alev = 0; s.tamSeri = 0;
    s.kilitSon = 0; s.ilerlemeT = s.t; s.lastAnchor = null;
    s.tutTop = ay + CFG.MIN_LEN; // su hedefi dirilme noktasına göre (güvenli halka en yüksek noktanın altında olabilir)
    if (s.def.suTakip) s.water = Math.max(s.water, ay + CFG.MIN_LEN + s.def.suTakip.bas * 20);
    else if (s.water != null) s.water = Math.max(s.water, ay + 400);
    if (s.h2) h2Sifir(s);
    s.devam = (s.devam || 0) + 1;
    s.events.push({ type: 'devam', x: ax, y: ay + CFG.MIN_LEN, n: s.devam });
    return true;
  }
  // Fener (Hikâye kontrol noktası, v0.57): tutununca yanar; ölünce son yanan fenerden dönülür
  function fenerYak(s, g) {
    if (g.yandi) return;
    g.yandi = true; s.kontrol = { x: g.x, y: g.y, ref: g }; s.fenerSay = (s.fenerSay || 0) + 1;
    s.events.push({ type: 'fener', x: g.x, y: g.y, n: s.fenerSay });
  }
  // Bölme suyu (Hikâye, v0.60): def.suFener kadar fener yanınca su yükselmeye başlar; başladığı an son fenerin altından gelir
  function suAcik(s) {
    var k = s.def.suFener;
    if (k == null) return true;
    if ((s.fenerSay || 0) < k) return false;
    if (!s.suAcildi) { s.suAcildi = true; if (s.kontrol) s.water = Math.min(s.water, s.kontrol.y + 420); if (k > 0) s.events.push({ type: 'waterStart' }); }
    return true;
  }
  function fenerDon(s) {
    var k = s.kontrol;
    if (!k || s.status !== 'dead') return false;
    s.status = 'play'; s.pressed = false;
    s.p.x = s.p.px = k.x; s.p.y = s.p.py = k.y + CFG.MIN_LEN;
    s.rope = { kind: 'anchor', x: k.x, y: k.y, len: CFG.MIN_LEN, target: 'ring', ref: k.ref };
    s.hook = null; s.hang = 0; s.air = 0; s.combo = 0; s.chain = false; s.alevPuan = 0; s.alev = 0; s.tamSeri = 0; s.kilitSon = 0; s.lastAnchor = null;
    s.dusTop = k.y + CFG.MIN_LEN; s.tutTop = k.y + CFG.MIN_LEN; s.ilerlemeT = s.t;
    if (s.def.suTakip) s.water = Math.max(s.water, k.y + CFG.MIN_LEN + s.def.suTakip.bas * 20);
    else if (s.water != null) s.water = Math.max(s.water, k.y + 400);
    if (s.h2) h2Sifir(s);
    s.donus = (s.donus || 0) + 1;
    s.events.push({ type: 'fenerDon', x: k.x, y: k.y + CFG.MIN_LEN, n: s.donus });
    return true;
  }
  function die(s, why) { s.status = 'dead'; s.rope = null; s.hook = null; s.events.push({ type: 'dead', why: why }); }
  function dist(ax, ay, bx, by) { var x = ax - bx, y = ay - by; return Math.sqrt(x * x + y * y); }
  // Toplanan ateşböceği sayısı. Liste sayılmaz: Sonsuz kuyu suyun altında kalanları listeden siler.
  function fireflyCount(s) { return s.ffGot || 0; }
  // Sonsuz mod puanı: tırmanılan metre + akış bonusu + ateşböcekleri
  function meters(s) { return Math.max(0, Math.floor((s.startY - s.topY) / 20)); }
  function score(s) { return meters(s) + s.bonus + s.fireflyPts; }
  function finalScore(s) { return Math.round(score(s) * speedMult(s)); }

  var api = {
    CFG: CFG, createSim: createSim, step: step, press: press, release: release,
    fireflyCount: fireflyCount, kilitli: kilitli, akista: akista, sarkitDurum: sarkitDurum, dirilt: dirilt, fenerDon: fenerDon, hookRay: hookRay, meters: meters, score: score, segRect: segRect, aim: aim,
    candidates: candidates, reachable: reachable, currentIgnore: currentIgnore, makeSwing: makeSwing,
    speedMult: speedMult, hizPay: hizPay, ustalikPay: ustalikPay, speedMs: speedMs, finalScore: finalScore,
    H2_ACIK: H2_ACIK, H2_AD: H2_AD, h2Deger: h2Deger,
    K2_ACIK: K2_ACIK, suzulOku: suzulOku, k2Bekle: k2Bekle, k2BekleKos: k2BekleKos,
    TRIG: TRIG, FIRLAT: FIRLAT, firlatAday: firlatAday, FIRLAT_ORTAM: FIRLAT_ORTAM
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KuyuEngine = api;
})(typeof window !== 'undefined' ? window : this);
