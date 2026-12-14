/* Hoook · ilk bölge pilotu (Görev 26, v0.99.92; docs/pilot-bolge1.md). Tarayıcıda window.KuyuPilot, Node'da module.exports.
   Açma: ?pilot=1 (oturum boyunca kalır, sessionStorage; ?firlat= gibi), ?pilot=0 kapatır. Node'da PILOT=1 ortam değişkeni (ölçüm araçları).
   Kapalıyken hiçbir şey değişmez: gen.createKisa bugünkü tarifi kurar, kayıt 'kuyu.v2', ölçüm bugünkü gibi.
   Açıkken:
   - Kayıt ayrı anahtarda (ANAHTAR, 'kuyu.pilot'): pilot yeni bir oyuncu gibi başlar; gerçek kayda, cüzdana, görevlere, pass'e yazmaz
     (game.js). Pilot koşuları ateşböceği, altın, görev ve PP vermez; hayalet yok.
   - Ölçüm: grupsuz cihazda hiçbir şey gönderilmez; kapalı deneme grubunda (kuyu.deneme) olaylar grup + 'p' etiketiyle ayrı sayılır (online.js).
   - Taş Kuyu'nun 18 bölümü bu dosyadaki tariflerle (her bölümün tek sorusu var; soru anı elle, dolgu kendi tohumuyla; v0.99.92'de
     1–6, v0.99.94'te 7–18). 18 (bölge sonu) yıldız kapısıyla açılır (KAPI, sıralı ilerlemeye ek). 19 ve sonrası bugünkü tarifler.
   Üretici: kur(no, GEN). Rastgele sayı yalnız dolgu için ve kendi tohumuyla (5300011 + no × 7907); gen.js'in sayı sırasına dokunmaz. */
(function (root) {
  'use strict';
  var W = 360, WL = 16, WR = 344, MIN = 24, REACH = 258;
  function acikBul() {
    if (typeof window === 'undefined') return typeof process !== 'undefined' && !!process.env && process.env.PILOT === '1';
    try {
      var m = /[?&]pilot=(1|0)(&|$)/.exec(location.search);
      if (m) { if (m[1] === '0') sessionStorage.removeItem('hoook.pilot'); else sessionStorage.setItem('hoook.pilot', '1'); }
      return sessionStorage.getItem('hoook.pilot') === '1';
    } catch (e) { return false; }
  }
  var ACIK = acikBul();
  var ANAHTAR = 'kuyu.pilot';
  // Yıldız kapısı: 18 (Taş Kuyu'nun sonu) ancak 1–17'den bu kadar yıldızla açılır (Törehan 13/12, Öneri A: dikkatli oyuncu ilk
  // geçişte 3–4 yıldız eksik kalır, akış madalyası gerekmez, akışsız tavanın, 34'ün, üstüne çıkmaz). Değer tools/pilot-olcum.js
  // ölçümüyle (docs/pilot-bolge1.md §4). Node'da PILOT_KAPI ile denenir. v0.99.97 (Görev 31, yıldız tek koşuda): 34 hiç 3★ istemez
  // (bölüm başına 2★), 1★ → 2★ için tek madalya yeter; yeni kuralla aynı kalır (tools/yildiz-olcum.js, docs/pilot-bolge1.md §4).
  var KAPI = { bolum: 18, ilk: 1, son: 17, yildiz: 34 };
  if (typeof process !== 'undefined' && process.env && process.env.PILOT_KAPI) KAPI.yildiz = +process.env.PILOT_KAPI;
  // Sonuç kartının "sıradaki yenilik" satırı: bölümde ilk kez görülen şey (yalnız pilotta)
  var YENILIK = [
    { no: 2, ad: 'Ateşböceği' }, { no: 3, ad: 'Hız halkası' }, { no: 4, ad: 'Su' }, { no: 5, ad: 'Kısa yol' }, { no: 6, ad: 'TAM' },
    { no: 7, ad: 'Ahşap' }, { no: 16, ad: 'Kutu ve kapak' }, { no: 18, ad: 'Bölge sonu' }, { no: 19, ad: 'Maden' }
  ];
  function yenilikSonra(n) { for (var i = 0; i < YENILIK.length; i++) if (YENILIK[i].no > n) return YENILIK[i]; return null; }

  // ---------- tarifler (1–18) ----------
  // parcalar: { d: düğüm sayısı, dy: [en az, en çok], zz: zikzak, panel: ahşap panel olasılığı } dolgu · { k: kalıp adı } soru anı (KALIP)
  // ff: ateşböceği halkası konan ana yol düğümleri (sıra no; ateşböceği o adımın alternatifi, öbür yanda: "yolda ama seçim ister")
  // yazilar: [düğüm sırası | 'kova', metin] (öğretim bölümlerinde en çok 3) · su: yükselen su hızı (birim/sn; 20 birim = 1 m)
  // bag: madalya ile sorunun bağı (ates | kusursuz | akis), belge ve bölüm sayfası için · parEk: Kusursuz par'ına ek (eksi: kısa yol)
  var TARIF = [
    { no: 1, ad: 'İlk Halka', soru: 'Halka hangi yanda?', bag: 'kusursuz', akis: 5, su: 0,
      ipucu: 'Halka hangi yandaysa ekranın o yanına bas. Basılı tut: ipe sarıl. Bırak: savrul.',
      parcalar: [{ d: 15, dy: [150, 172], zz: true }], ff: [11],
      yazilar: [[0, 'Halka hangi yandaysa ekranın o yanına bas.'], [2, 'Basılı tut: ipe sarılırsın.'], ['kova', 'En üstteki kovaya tutun: gün ışığı!']] },
    { no: 2, ad: 'Uzan', soru: 'Parlayan halka yanda: uzanır mısın?', bag: 'ates', akis: 6, su: 0,
      ipucu: 'Parlayan halkada ateşböceği var. Yol öbür yanda da sürer: ateşböceği için onun yanına bas.',
      parcalar: [{ d: 16, dy: [160, 192], zz: true }], ff: [4, 9, 13],
      yazilar: [[1, 'Bırakınca hemen sıradakinin yanına bas.'], [4, 'Parlayan halka yanda: o yana bas, ateşböceği senin.']] },
    { no: 3, ad: 'Mavi Halka', soru: 'Mavi halkadan uçar mısın?', bag: 'ates', akis: 6, su: 0,
      ipucu: 'Mavi oklu halkaya tutun ve bırak: yukarı fırlarsın. Havadaki ateşböcekleri uçarken alınır.',
      parcalar: [{ d: 6, dy: [165, 195], zz: true }, { k: 'hiz' }, { d: 4, dy: [165, 195], zz: true }, { k: 'hiz' }, { d: 3, dy: [165, 195], zz: true }], ff: [3],
      yazilar: [[6, 'Mavi halka: tutun, bırak, uç!']] },
    { no: 4, ad: 'Su Geliyor', soru: 'Su yükseliyor: beklemeden çıkar mısın?', bag: 'akis', akis: 7, su: 20,
      ipucu: 'Su aşağıdan yükseliyor. Asılı bekleme: ipi halkaya varmadan bırak, havadayken sıradakine bas.',
      parcalar: [{ d: 5, dy: [160, 185], zz: true }, { d: 9, dy: [160, 185], zz: true }, { d: 4, dy: [160, 185], zz: true }], ff: [3, 15], // ilk su: aralıklar 1–2 kadar kısa (düşüş az)
      yazilar: [[0, 'Su yükseliyor. Asılı bekleme.'], [5, 'Varmadan bırak, havada sıradakine bas: akış!']] },
    { no: 5, ad: 'Kısa Yol', soru: 'Havadan kısa yol mu, uzun ve güvenli yol mu?', bag: 'kusursuz', akis: 7, su: 55,
      ipucu: 'Halkalar uzun yoldan da çıkar. Kısa yol: varmadan bırak, havadan uzaktaki parlayan halkaya tutun. İki halka atlarsın, Kusursuz gelir.',
      parcalar: [{ d: 4, dy: [175, 205], zz: true }, { k: 'kisa' }, { d: 3, dy: [175, 205], zz: true }, { k: 'kisa' }, { d: 3, dy: [175, 205], zz: true }], ff: [2, 11], parEk: -2,
      yazilar: [] },
    { no: 6, ad: 'TAM', soru: 'TAM bırakmazsan yetişir misin?', bag: 'kusursuz', akis: 8, su: 56, not: 1,
      ipucu: 'İp halkaya varmadan hemen önce bırak: TAM! Seni daha yükseğe iter: yukarıdaki parlayan halkaya yetişirsen iki halka atlarsın.',
      parcalar: [{ d: 4, dy: [175, 205], zz: true }, { k: 'tam' }, { d: 2, dy: [175, 205], zz: true }, { k: 'tam' }, { d: 2, dy: [175, 205], zz: true }, { k: 'tam' }, { d: 2, dy: [175, 205], zz: true }], ff: [2, 17], parEk: -3, // 17: en üst ateşböceği halkası dolguda (bekçinin notu oraya, ateşböceği rotasıyla alınır)
      yazilar: [[4, 'İp halkaya varmadan hemen önce bırak: TAM!']] },
    // 7–18 (v0.99.94): her bölüm ya bir yeni şey (7 ahşap, 16 kutu) ya da bilinen iki şeyin birleşimi; 18 sınav, yeni şey yok
    { no: 7, ad: 'Ahşap', soru: 'Halka yoksa: ahşap hangi yanda?', bag: 'ates', akis: 7, su: 30,
      ipucu: 'Kanca ahşaba saplanır, taştan seker. Halka yoksa kahverengi panelin olduğu yana bas.',
      parcalar: [{ d: 3, dy: [160, 185], zz: true }, { d: 13, dy: [165, 195], panel: 0.4 }], ff: [6, 12],
      yazilar: [[3, 'Kanca ahşaba saplanır, taştan seker.'], [6, 'Panel hangi yandaysa o yana bas.']] },
    { no: 8, ad: 'Ahşap ve Su', soru: 'Su gelirken panelde beklemeden çıkar mısın?', bag: 'akis', akis: 8, su: 45,
      ipucu: 'Su yükseliyor, yol ahşaptan geçiyor. Panelde de asılı bekleme: varmadan bırak, havada sıradakine bas.',
      parcalar: [{ d: 17, dy: [165, 195], panel: 0.35 }], ff: [5, 13], yazilar: [] },
    { no: 9, ad: 'Mavi ve Ahşap', soru: 'Mavi halkadan fırlayınca ahşaba tutunur musun?', bag: 'ates', akis: 8, su: 45,
      ipucu: 'Mavi halkadan fırla, havadaki ateşböceklerini al. Panellerin arasındaki parlayan halkayı da kaçırma; yukarıda halka yoksa panelin yanına bas.',
      parcalar: [{ d: 4, dy: [165, 195], panel: 0.35 }, { k: 'hiz' }, { d: 4, dy: [165, 195], panel: 0.35 }, { k: 'hiz' }, { d: 4, dy: [165, 195], panel: 0.35 }], ff: [7], yazilar: [] },
    { no: 10, ad: 'Kısa Yol ve Su', soru: 'Su yükselirken kısa yolu bulur musun?', bag: 'kusursuz', akis: 8, su: 50,
      ipucu: 'Su arkanda. Kısa yol: varmadan bırak, havadan uzaktaki parlayan halkaya tutun. İki halka atlarsın, su geride kalır.',
      parcalar: [{ d: 4, dy: [170, 200], zz: true }, { k: 'kisa' }, { d: 3, dy: [170, 200], zz: true }, { k: 'kisa' }, { d: 4, dy: [170, 200], zz: true }], ff: [2], parEk: -2, yazilar: [] },
    { no: 11, ad: 'TAM ve Ahşap', soru: 'Panelden sonra TAM bırakabilir misin?', bag: 'kusursuz', akis: 8, su: 45,
      ipucu: 'Yol ahşaptan geçiyor; tepedeki parlayan halkaya yalnız TAM bırakınca yetişirsin: iki halka atlarsın.',
      parcalar: [{ d: 3, dy: [165, 195], panel: 0.4 }, { k: 'tam' }, { d: 3, dy: [165, 195], panel: 0.4 }, { k: 'tam' }, { d: 3, dy: [165, 195], panel: 0.4 }], ff: [1], parEk: -3, yazilar: [] }, // -3: dolguda bir atlama payı var (panelden), Kusursuz yine iki TAM ister
    { no: 12, ad: 'Mavi Kısa Yol', soru: 'Mavi halkadan sonra kısa yolu seçer misin?', bag: 'kusursuz', akis: 9, su: 45, not: 2,
      ipucu: 'Mavi halkadan fırla. Sonra kısa yol: varmadan bırak, havadan uzaktaki parlayan halkaya tutun. İki halka atlarsın.',
      parcalar: [{ d: 1, dy: [160, 185], zz: true }, { k: 'hiz' }, { d: 2, dy: [160, 185], zz: true }, { k: 'kisa' }, { d: 2, dy: [160, 185], zz: true }, { k: 'hiz' }, { d: 1, dy: [160, 185], zz: true }, { k: 'kisa' }, { d: 2, dy: [160, 185], zz: true }], ff: [18], parEk: -2, yazilar: [] }, // 18: en üst ateşböceği halkası dolguda (bekçinin notu 2)
    { no: 13, ad: 'Uzun Akış', soru: 'Su yükselirken akışı kesmeden çıkar mısın?', bag: 'akis', akis: 10, su: 45, suBas: 450,
      ipucu: 'Asılı kalmadan zincirle: akış uzadıkça su geride kalır. Zincir koparsa dert değil, yeniden başla.',
      parcalar: [{ d: 19, dy: [170, 200], zz: true }], ff: [6, 14], yazilar: [] },
    { no: 14, ad: 'Kısa Yol ve Ahşap', soru: 'Ahşaptan sonra havadan kısa yolu bulur musun?', bag: 'kusursuz', akis: 9, su: 50,
      ipucu: 'Paneller arasında da kısa yol var: varmadan bırak, havadan uzaktaki parlayan halkaya tutun. İki halka atlarsın.',
      parcalar: [{ d: 3, dy: [165, 195], panel: 0.4 }, { k: 'kisa' }, { d: 3, dy: [165, 195], panel: 0.4 }, { k: 'kisa' }, { d: 3, dy: [165, 195], panel: 0.4 }], ff: [], parEk: -3, yazilar: [] },
    { no: 15, ad: 'Mavi ve TAM', soru: 'Mavi halka mı, TAM mı: ikisini de kullanır mısın?', bag: 'ates', akis: 10, su: 45,
      ipucu: 'Mavi halkadan fırla, havadaki ateşböceklerini al; tepedeki parlayan halkaya TAM bırakınca yetişirsin.',
      parcalar: [{ d: 3, dy: [170, 200], zz: true }, { k: 'hiz' }, { d: 2, dy: [170, 200], zz: true }, { k: 'tam' }, { d: 2, dy: [170, 200], zz: true }, { k: 'hiz' }, { d: 2, dy: [170, 200], zz: true }, { k: 'tam' }, { d: 2, dy: [170, 200], zz: true }], ff: [], yazilar: [] },
    { no: 16, ad: 'Kutu ve Kapak', soru: 'Kapak kapalı: kutuyu çekip açar mısın?', bag: 'ates', akis: 7, su: 30, suBas: 500, // suBas: su başlangıçta bu kadar aşağıda (kutu dipte zaman alır)
      ipucu: 'Kanca hafif şeyleri sana çeker. Halkaya çık, sağa bas: kanca raftaki kutuyu çeker, kutu düğmeye düşer, kapak açılır.',
      parcalar: [{ k: 'kutu' }, { d: 12, dy: [165, 195], zz: true }], ff: [4, 10],
      yazilar: [[0, 'Önce halkaya çık.'], [1, 'Kapak kapalı. Kutu sağda: sağa bas, kanca onu sana çeker. Düğmeye düşünce kapak açılır.']] },
    { no: 17, ad: 'Kutu ve Su', soru: 'Su gelirken kutuyu çabuk çeker misin?', bag: 'akis', akis: 8, su: 45, suBas: 450,
      ipucu: 'Su kutuyu beklemez: halkaya çık, kutuyu hemen çek, kapak açılınca ahşaptan yukarı tırman.',
      parcalar: [{ k: 'kutu' }, { d: 15, dy: [155, 180], panel: 0.3 }], ff: [4, 10], yazilar: [] },
    { no: 18, ad: 'Gün Işığı', soru: 'Taş Kuyu\'da öğrendiklerinin hepsi: gün ışığına çıkar mısın?', bag: 'kusursuz', akis: 10, su: 55, suBas: 80, not: 3,
      ipucu: 'Taş Kuyu\'nun sonu. Ahşap, mavi halka, kısa yol ve TAM: hepsini kullanırsan gün ışığına çabuk çıkarsın.',
      parcalar: [{ d: 3, dy: [170, 200], panel: 0.3 }, { k: 'hiz' }, { d: 2, dy: [170, 200], panel: 0.3 }, { k: 'kisa' }, { d: 2, dy: [170, 200], panel: 0.3 }, { k: 'tam' }, { d: 2, dy: [170, 200], panel: 0.3 }, { k: 'kisa' }, { d: 2, dy: [170, 200], zz: true }], ff: [1, 22], parEk: -3, // 22: bekçinin notu 3
      yazilar: [['kova', 'Gün ışığı yukarıda.']] }
  ];
  function tarif(no) { for (var i = 0; i < TARIF.length; i++) if (TARIF[i].no === no) return TARIF[i]; return null; }
  function varMi(no) { return !!tarif(no); }

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
  function segUzak(a, b, p) { var dx = b.x - a.x, dy = b.y - a.y, u = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(a.x + u * dx - p.x, a.y + u * dy - p.y); } // p noktasının a–b doğru parçasına uzaklığı
  // ahşap panel düğümü (gen.js target/hangOf): kanca duvardaki panele saplanır, Çıra panelin biraz altında ve önünde asılır
  function hedef(n) { return n.kind === 'panelL' ? { x: WL + 10, y: n.y } : n.kind === 'panelR' ? { x: WR - 10, y: n.y } : { x: n.x, y: n.y }; }
  function asili(n) {
    if (n.kind === 'panelL') return { x: WL + 10 + 12, y: n.y + 20 };
    if (n.kind === 'panelR') return { x: WR - 10 - 12, y: n.y + 20 };
    return { x: n.x, y: n.y + MIN };
  }
  // dolgu düğümü: zikzakta sırayla iki yana; asılma noktasından 150–252 birim (gen.js bolmeDugum ölçüleri). P.panel: yakın duvarda
  // ahşap panel olasılığı (aynı duvara art arda değil; panelden sonra karşı yana). Panelsiz parçada rastgele sayı sırası v0.99.92 ile aynı.
  function dolgu(r, hp, P, onceki) {
    for (var t = 0; t < 80; t++) {
      if (P.panel) {
        var dyP = P.dy[0] + (P.dy[1] - P.dy[0]) * r(), roll = r();
        var solP = hp.x < 200 && onceki !== 'panelL', sagP = hp.x > 160 && onceki !== 'panelR';
        if (roll < P.panel && (solP || sagP)) {
          var pk = solP && (!sagP || hp.x < 180) ? 'panelL' : 'panelR', pn = { kind: pk, x: pk === 'panelL' ? WL + 10 : WR - 10, y: Math.round(hp.y - dyP) }, pd = dist(hp, hedef(pn));
          if (pd >= 150 && pd <= REACH - 6) return pn;
          continue;
        }
        var dirP = onceki === 'panelL' ? 1 : onceki === 'panelR' ? -1 : hp.x < 110 ? 1 : hp.x > 250 ? -1 : (r() < 0.5 ? -1 : 1);
        var xP = clamp(hp.x + dirP * (70 + r() * 110), 56, 304), yP = hp.y - dyP, dP = dist(hp, { x: xP, y: yP });
        if (dP >= 150 && dP <= REACH - 6) return { x: Math.round(xP), y: Math.round(yP) };
        continue;
      }
      var dy = P.dy[0] + (P.dy[1] - P.dy[0]) * r(), dir = P.zz ? (hp.x < 180 ? 1 : -1) : hp.x < 110 ? 1 : hp.x > 250 ? -1 : (r() < 0.5 ? -1 : 1);
      var x = clamp(hp.x + dir * (70 + r() * 110), 56, 304), y = hp.y - dy, d = dist(hp, { x: x, y: y });
      if (d >= 150 && d <= REACH - 6) return { x: Math.round(x), y: Math.round(y) };
    }
    return { x: Math.round(clamp(hp.x + (hp.x < 180 ? 80 : -80), 60, 300)), y: Math.round(hp.y - 180) };
  }
  // ---------- soru kalıpları (elle; hp: Çıra'nın asılı olacağı yer, sonraki düğümler buna göre) ----------
  // Her kalıp: { dugum: [ana yol], ek: [{ tur: 'ates' (havada serbest ateşböceği) | 'ff' (yol dışı ateşböceği halkası), x, y }], usta: n }
  // usta: yalnız beceriyle alınan ateşböceği (asılarak gezen bot alamaz; tools/bot.js toleransı)
  var KALIP = {
    // hiz: hız halkası hemen üstte; bırakınca dik fırlarsın. Havadaki iki ateşböceği fırlayışın hattında (ip sarılırken geçilmez:
    // sıradaki halka yanda). Yandaki halka asılıyken de menzilde: uçmadan geçen de sürer (tadımlık, öğretmeden).
    hiz: function (hp) {
      var s = hp.x < 180 ? 1 : -1, H = { x: Math.round(clamp(hp.x + s * 18, 70, 290)), y: hp.y - 200, tur: 'hiz' };
      var N = { x: Math.round(clamp(H.x + s * 118, 60, 300)), y: H.y - 220 };
      return { dugum: [H, N], ek: [{ tur: 'ates', x: H.x, y: H.y - 40 }, { tur: 'ates', x: H.x, y: H.y - 80 }], usta: 2 };
    },
    // kisa: uzun yol A → B → C → D (zikzak, asılı oyuncu da çıkar). Kısa yol F, A'nın dik üstünde: A'da asılıyken menzil dışı
    // (≈ 354 birim), A'ya çekilirken varmadan bırakıp havadan uzanınca menzilde; F'den D dik üstte. Kısa yol bir halka atlar
    // (Kusursuz: parEk) ve ateşböceği halkasıdır. B'den F'ye yana uzanmak da olur (ateşböceği alınır, atış kısalmaz).
    kisa: function (hp) {
      var s = hp.x < 180 ? 1 : -1, A = { x: Math.round(clamp(hp.x + s * 120, 70, 290)), y: hp.y - 185 };
      var B = { x: Math.round(clamp(A.x - s * 150, 70, 290)), y: A.y - 180 }, C = { x: Math.round(clamp(B.x + s * 60, 70, 290)), y: A.y - 360 };
      if (Math.abs(C.x - A.x) < 70) C.x = Math.round(clamp(A.x - s * 90, 70, 290)); // B kenara dayanınca C, F'nin (A'nın dik üstü) dibine düşmesin
      var D = { x: Math.round(clamp(A.x - s * 30, 70, 290)), y: A.y - 520 };
      return { dugum: [A, B, C, D], ek: [{ tur: 'ff', x: A.x, y: A.y - 330, kisa: [0, 3] }], usta: 1 };
    },
    // tam: halka (T) dik üstte; ateşböceği halkası (F) T'nin 470 birim üstünde. T'de asılıyken ve TAM'sız bırakışın tepesinden
    // (≈ 190 birim) menzil dışı; TAM itişinin tepesinden (≈ 300 birim) menzilde: T → F → sonraki, yan yolun iki halkasını (N, M)
    // atlar (Kusursuz: parEk). F yan yoldan (M'den) de alınır ama atış kısalmaz: 360 genişlikte ve 300 kanca menzilinde M'nin
    // F'ye uzanamayacağı yer yok (docs/pilot-bolge1.md §3, 6. bölüm). Kanca menzili geniş: ipin açısı uçuşu kaydırsa da F'ye tutunulur.
    // kutu (yalnız bölümün başında): gen.js'in kutu ve kapak ölçüleri. Halkaya çık, raftaki kutuyu kendine çek (sağa bas), kutu
    // düğmeye düşer, kapak açılır; kapaktan sonraki halka kapak kapalıyken kanca hattını keser.
    kutu: function () {
      return { dugum: [{ x: 180, y: -230, kutu: true }, { x: 170, y: -470, kutu: true }], kutu: { raf: [262, -100, 82, 16, 's'], kutu: [300, -114], dugme: [140, 12, 80], kapak: [WL, -360, W - 2 * WL, 20, 'g'] } };
    },
    tam: function (hp) {
      var s = hp.x < 180 ? 1 : -1, T = { x: Math.round(clamp(hp.x + s * 12, 70, 290)), y: hp.y - 205 };
      var N = { x: Math.round(clamp(T.x + s * 120, 60, 300)), y: T.y - 200 };
      var M = { x: Math.round(clamp(N.x - s * 20, 60, 300)), y: N.y - 190 }; // M, F'nin sütununda değil (yoksa nişan F yerine M'yi seçer)
      return { dugum: [T, N, M], ek: [{ tur: 'ff', x: T.x, y: T.y - 470, tam: true, kisa: [0, 3] }], usta: 1 };
    }
  };

  // ---------- kurulum ----------
  // GEN: js/gen.js api (rng, ffAlternative). Çıktı gen.createKisa ile aynı biçimde (oyun, botlar ve ölçüm araçları aynı yolu kullanır).
  function kur(no, GEN) {
    var t = tarif(no); if (!t || !GEN) return null;
    var r = GEN.rng(5300011 + no * 7907 + (t.tohum || 0) * 104729); // tohum: dolguyu yeniden çeker (v0.99.96, bocalayan ayarı)
    var nodes = [], hp = { x: 180, y: 0 }, ek = [], usta = 0, kisalar = [], kutu = null, tamFf = null;
    t.parcalar.forEach(function (P) {
      if (P.d) {
        for (var k = 0; k < P.d; k++) {
          var n = dolgu(r, hp, P, nodes.length ? nodes[nodes.length - 1].kind : null);
          if (no > 6 && k === 0 && tamFf && !n.kind && segUzak(hp, hedef(n), tamFf) < 70) { // TAM'dan sonraki ilk düğüm: yol TAM ateşböceğinden geçmesin (7–18; 1–6 v0.99.92 ile aynı)
            var ayna = { x: Math.round(clamp(2 * hp.x - n.x, 56, 304)), y: n.y }, da = dist(hp, ayna);
            if (da >= 150 && da <= REACH - 6 && segUzak(hp, ayna, tamFf) >= 70) n = ayna;
          }
          tamFf = null; nodes.push(n); hp = asili(n);
        }
        return;
      }
      var o = KALIP[P.k](hp, P), bas = nodes.length;
      if (o.kutu) kutu = o.kutu;
      o.dugum.forEach(function (n) { nodes.push(n); hp = asili(n); });
      (o.ek || []).forEach(function (e) { var c = Object.assign({}, e); if (c.kisa) c.kisa = [bas + c.kisa[0], bas + c.kisa[1]]; ek.push(c); if (c.kisa) kisalar.push(c); });
      tamFf = (o.ek || []).filter(function (e) { return e.tam; })[0] || null;
      usta += o.usta || 0;
    });
    var start = { x: 180, y: 0 }, allPts = [start].concat(nodes.map(asili));
    var goal = { x: clamp(hp.x + (180 - hp.x) * 0.6, 90, 270), y: hp.y - 175 };
    // ateşböceği halkaları: tarifte yazılı adımlarda ana yolun alternatifi (gen.js ffAlternative: önceki asılma yerinden ve sonraki düğüme ulaşılır)
    var tumHalka = function () { return nodes.concat(ek.filter(function (e) { return e.tur === 'ff'; })); }, ffAt = {}, ffRings = [];
    // panel ya da kutu düğümüne düşen adım sıradaki halkaya kayar (en çok 3 adım)
    (t.ff || []).forEach(function (j0) {
      for (var j = j0; j < j0 + 4; j++) {
        if (!nodes[j] || !nodes[j + 1] || ffAt[j] || nodes[j].kutu || nodes[j].kind) continue;
        var al = GEN.ffAlternative(r, allPts[j], nodes[j], hedef(nodes[j + 1]), tumHalka().filter(function (q) { return !q.kind; }).concat(ffRings));
        if (al) { ffRings.push(al); ffAt[j] = al; return; }
      }
    });
    var yazilar = [], kapakY = kutu ? kutu.kapak[1] : null;
    (t.yazilar || []).forEach(function (yz) {
      if (yz[0] === 'kova') { yazilar.push({ x: goal.x < 180 ? 262 : 98, y: goal.y + 70, m: yz[1] }); return; }
      var n = nodes[yz[0]]; if (!n) return;
      var hn = hedef(n);
      var yy = Math.round((allPts[yz[0]].y + hn.y) / 2);
      if (kapakY != null && Math.abs(yy - kapakY) < 90) yy = kapakY + 95; // kutu bölümü: uzun yazı kapağın üstüne binmesin, kapağın altında dursun
      yazilar.push({ x: hn.x < 180 ? 262 : 98, y: yy, m: yz[1] });
    });
    var off = 50 - goal.y, H = Math.round(start.y + off + 60);
    function sh(p) { return [Math.round(p.x), Math.round(p.y + off)]; }
    function adim(p) { var q = hedef(p); return ['hook', Math.round(q.x), Math.round(q.y + off)]; }
    var rings = nodes.filter(function (n) { return !n.kind; }).map(function (n) { var a = sh(n); if (n.tur) a.push(n.tur); return a; })
      .concat(ffRings.map(function (a) { return sh(a).concat(['ff']); }))
      .concat(ek.filter(function (e) { return e.tur === 'ff'; }).map(function (e) { return sh(e).concat(['ff']); }));
    var fireflies = ek.filter(function (e) { return e.tur === 'ates'; }).map(function (e) { return sh(e); });
    var route = nodes.map(adim).concat([adim(goal)]);
    var ffRoute = route.map(function (st, k) { return ffAt[k] ? adim(ffAt[k]) : st; });
    // kısa yol rotası (usta bot): kısa yol halkası, atlanan iki ana halkanın yerine
    var kisaRoute = route.slice();
    kisalar.slice().reverse().forEach(function (c) { kisaRoute.splice(c.kisa[0] + 1, c.kisa[1] - c.kisa[0] - 1, adim(c)); });
    // ahşap paneller (10 × 60; gen.js'te 10 × 110, kanca noktası ortada). Nişan panelin menzildeki en üst noktasını seçer: uzun panelde
    // kanca yukarı saplanıp sıradaki düğüm atlanıyor (Kusursuz herkese düşüyordu) ya da fırlayıştan sonra alt ucuna tutunup yol
    // kopuyordu. Kısa panel kanca noktasının hemen çevresinde. Kutu (bot rotası: ilk halka, kutuyu çek, bekle, yeniden halka).
    var rects = [[16, H - 40, W - 32, 40, 's']].concat(nodes.filter(function (n) { return n.kind; }).map(function (n) { return [n.kind === 'panelL' ? WL : WR - 10, Math.round(n.y - 15 + off), 10, 60, 'w', null]; }));
    var kutuEk = {};
    if (kutu) {
      [route, ffRoute, kisaRoute].forEach(function (rt) { rt.splice(1, 0, ['box', 0], ['wait', 0.8], rt[0].slice()); });
      rects.push([kutu.raf[0], kutu.raf[1] + off, kutu.raf[2], kutu.raf[3], 's'], [kutu.kapak[0], kutu.kapak[1] + off, kutu.kapak[2], kutu.kapak[3], 'g']);
      kutuEk = { boxes: [[kutu.kutu[0], kutu.kutu[1] + off]], buttons: [[kutu.dugme[0], Math.round(kutu.dugme[1] + off), kutu.dugme[2]]] };
    }
    var def = {
      id: 100 + no, name: t.ad, hikaye: 100 + no, ikinci: false, bolge: 0, H: H, generated: true, fenerli: false, dusus: 520,
      hint: t.ipucu, start: [180, Math.round(off - 20)], asiliBasla: 50, goal: sh(goal), water: t.su || 0, suFener: null, not: t.not || 0,
      rects: rects, rings: rings, fireflies: fireflies, gucler: [],
      dalB2: null, dalSay: 0, zincirSay: 0, carkSay: 0, akintiSay: 0, gecitSay: 0, kapiSay: 0, akintilar: [],
      yazilar: yazilar.map(function (yz) { return { x: yz.x, y: Math.round(yz.y + off), m: yz.m }; }), fenerler: [],
      route: route, ffRoute: ffRoute, hizRoute: ffRoute, kisaRoute: kisalar.length ? kisaRoute : null, dalRoute: null,
      par: route.length + 1 + (t.parEk || 0), flow: t.akis, bosKilit: 0.4,
      kisa: no, comboHang: 0.55, pilot: true, soru: t.soru, bag: t.bag, ustaFF: usta,
      tamHalka: ek.filter(function (e) { return e.tam; }).map(sh) // ölçüm araçları için: TAM kalıbının ateşböceği halkaları
    };
    if (kutu) { def.boxes = kutuEk.boxes; def.buttons = kutuEk.buttons; }
    if (t.suBas) def.suBas = t.suBas;
    return def;
  }

  // Kapalı deneme grubunun pilot etiketi: d1 → d1p (sunucu biçimi [a-z0-9]{1,8}: 8 harflik etiketin son harfi düşer)
  function grup(g) { return g ? (g.length >= 8 ? g.slice(0, 7) : g) + 'p' : null; }

  var api = { ACIK: ACIK, acik: function () { return api.ACIK; }, // ACIK yalnız testte değiştirilir (tools/pilot-test.js)
    ANAHTAR: ANAHTAR, KAPI: KAPI, YENILIK: YENILIK, yenilikSonra: yenilikSonra,
    TARIF: TARIF, tarif: tarif, varMi: varMi, kur: kur, grup: grup, KALIP: KALIP };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KuyuPilot = api;
})(typeof window !== 'undefined' ? window : this);
