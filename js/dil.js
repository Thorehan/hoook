// Hoook · çok dil (v0.99.14, İstişare 9, Törehan 30/11: oyun İngilizce + seçilebilir diller, ilk girişte dil seçimi).
//
// Kaynak dil Türkçe: metinler kodda ve sayfada Türkçe yazılır. Her dilin sözlüğü js/dil/<kod>.js içinde
//   window.KuyuDilSozluk.<kod> = { 'Türkçe metin': 'çeviri', 'Bölüm {n}': 'Level {n}' }
// Kullanım:
//   KuyuDil.T('Türkçe metin')                 → seçili dildeki karşılığı (yoksa Türkçesi)
//   KuyuDil.T('{n}. bölüm · {ad}', { n: 5, ad: 'Savrul' })  → yer tutucular doldurulur ({ad} gibi değerler ayrıca çevrilmez)
// Sayfadaki metin düğümleri ve aria-label / title / placeholder / alt kendiliğinden çevrilir: sözlükte birebir karşılığı olan
// her metin (sonradan kodla yazılanlar dahil; MutationObserver). Sayı ya da ad içeren metinler kodda T() ile sarılır.
// Dil seçilmemişse (ilk giriş) tarayıcı dilinden öneri yapılır; ekran "dilini seç" sorar (screens.js → dilSor).
(function (root) {
  var DILLER = [{ kod: 'en', ad: 'English' }, { kod: 'tr', ad: 'Türkçe' }];
  var ANAHTAR = 'kuyu.dil', kod = null;
  try { kod = root.localStorage && localStorage.getItem(ANAHTAR); } catch (e) {}
  if (kod && !DILLER.some(function (d) { return d.kod === kod; })) kod = null;

  // v0.99.106 (Görev 35, docs/kanca2.md): kanca 2 denemesi açıkken (?kanca=2, js/gorunum.js) eski nişan kuralını anlatan metinlerin
  // yeni hâli: Türkçe kaynak → yeni Türkçe; öbür dillerin karşılığı sözlükte yeni metnin altında. Kapalıyken K2M boştur, hiçbir şey değişmez.
  var K2M = root.KuyuGorunum && root.KuyuGorunum.kanca ? {
    'Halka hangi yandaysa ekranın o yanına bas. Basılı tut: ipe sarıl. Bırak: savrul.':
      'Yukarıdaki halka hangi yandaysa ekranın o yanına bas. Basılı tut: ipe sarıl. Bırak: savrul.',
    'Halka hangi yandaysa ekranın o yanına bas.':
      'Yukarıdaki halka hangi yandaysa ekranın o yanına bas.',
    'Havadayken ateşböceği hangi yandaysa o yana bas.':
      'Havadayken bas: kanca o yanda kenara en yakın halkaya gider.',
    'Panel hangi yandaysa o yana bas.':
      'Yukarıdaki panel hangi yandaysa o yana bas.',
    'Panel hangi yandaysa o yana bas; sarkacı bekle.':
      'Yukarıdaki panel hangi yandaysa o yana bas; sarkacı bekle.',
    'Sarkaç halka zincirde sallanır. Hangi taraftaysa o yana bas; yakına gelince tutun.':
      'Sarkaç halka zincirde sallanır. Bir yanda kenara en yakın halka o olunca o yana bas.',
    'Sarkaç halka sallanır: hangi taraftaysa o yana bas.':
      'Sarkaç halka sallanır: kenara en yakın o olunca o yana bas.',
    'Sallanır: hangi yandaysa o yana bas.':
      'Sallanır: kenara en yakın o olunca o yana bas.',
    'Parlayan halkada ateşböceği var. Yol öbür yanda da sürer: ateşböceği için onun yanına bas.':
      'Parlayan halkada ateşböceği var. Kanca kenara en yakın halkaya gider: parlayan halka kenardayken o yana bas.',
    'Parlayan halka yanda: o yana bas, ateşböceği senin.':
      'Parlayan halka kenardayken o yana bas: ateşböceği senin.',
    'Madende yanlış tarafa basarsan ip bırakılır. Önce işarete bak.':
      'Madende boş yana basarsan ip bırakılır. Önce halkalara bak.',
    'Yanlış tarafa basarsan ip bırakılır. Önce işarete bak.':
      'Boş yana basarsan ip bırakılır. Önce halkalara bak.',
    'Su artık seni izliyor: tutunduğun en yüksek yerin 22 m altında bekler, yalnız düşersen yakalar. Yanlış tarafa basarsan ip bırakılır; önce işarete bak.':
      'Su artık seni izliyor: tutunduğun en yüksek yerin 22 m altında bekler, yalnız düşersen yakalar. Boş yana basarsan ip bırakılır; önce halkalara bak.',
    'Rüzgâr, hız, sarkaç ve kor. Önce işarete bak.':
      'Rüzgâr, hız, sarkaç ve kor. Önce halkalara bak.',
    'Rüzgâr, hız, sarkaç, kor ve makara. Önce işarete bak.':
      'Rüzgâr, hız, sarkaç, kor ve makara. Önce halkalara bak.',
    'Sarkaç ve rüzgâr şeridi: önce işarete bak, sonra dokun.':
      'Sarkaç ve rüzgâr şeridi: önce halkalara bak, sonra dokun.',
    'Sarkaç, rüzgâr şeridi ve makara: önce işarete bak, sonra dokun.':
      'Sarkaç, rüzgâr şeridi ve makara: önce halkalara bak, sonra dokun.',
    'Fırtına: su 15 m altında izliyor. Sakin kal, işarete bak, sonra dokun.':
      'Fırtına: su 15 m altında izliyor. Sakin kal, halkalara bak, sonra dokun.',
    'Havadayken halkanın olduğu yana bas. Boş yana basınca kanca döner, düşersin.':
      'Havadayken yukarıdaki halkanın olduğu yana bas. Boş yana basınca kanca döner, düşersin.',
    'Havadayken yukarıdaki halkanın yanına bas. Aşağıdaki halka seni suya çeker.':
      'Bırakınca fazla düşmeden yukarıdaki halkanın yanına bas. Aşağıda tutunursan suya yaklaşırsın.',
    'Çıra\'dan kancanın gideceği halkaya ince bir çizgi; aşağıdaki halkaya giden çizgi kesikli':
      'İlk 6 bölümde Çıra\'dan kancanın gideceği halkaya ince bir çizgi',
    'ekranın sol yarısına dokun, kanca turkuaz işaretli hedefe; sağ yarısına dokun, sarı işaretli hedefe atılır. O tarafta hedef yoksa (soluk ×) kanca boşa gider, ipin bırakılmaz.':
      'ekranın sol yarısına dokun, kanca sol yukarıya; sağ yarısına dokun, sağ yukarıya atılır. O yanda birden fazla halka varsa kenara en yakın olana gider. O yanda yukarıda halka yoksa kanca boşa gider, akış biter. Aşağıya atılmaz.'
  } : null;
  // v0.99.109 (Görev 37, docs/uyarlama.md): hız 2 denemesinde hız halkası ne zaman bırakılırsa bırakılsın aynı hızla atar; yalnız ?hiz=2 açıkken.
  var H2M = {
    'Tutun, varmadan bırak: yukarı fırlarsın.':
      'Tutun ve bırak: hep yukarı fırlarsın.', // v0.99.193: ilk karşılaşma kartı (game.js → INTRO.hiz)
    'Mavi oklu halkaya tutun ve bırak: yukarı fırlarsın. Çekilirken bırakırsan daha da hızlanırsın.':
      'Mavi oklu halkaya tutun ve bırak: hep aynı güçle yukarı fırlarsın.',
    'Çekilirken bırakırsan daha da hızlanırsın.':
      'Ne zaman bırakırsan bırak, hep yukarı atar.',
    'İp seni çekerken bırak: hız halkasından daha da hızlı fırlarsın.':
      'Hız halkası seni hep yukarı atar. Havadayken sıradakine bas.'
  };
  if (K2M && root.KuyuGorunum.hiz) for (var hk in H2M) K2M[hk] = H2M[hk];
  function yeni(s) { return K2M && Object.prototype.hasOwnProperty.call(K2M, s) ? K2M[s] : s; }

  function onerilen() {
    var n = String((root.navigator && ((navigator.languages && navigator.languages[0]) || navigator.language)) || 'en').slice(0, 2).toLowerCase();
    return DILLER.some(function (d) { return d.kod === n; }) ? n : 'en';
  }
  function aktif() { return kod || onerilen(); }
  function secildi() { return !!kod; }
  function sozluk() { var d = aktif(); return d === 'tr' ? null : ((root.KuyuDilSozluk || {})[d] || null); }
  function bosluk(s) { return String(s).replace(/\s+/g, ' ').trim(); }
  function doldur(s, v) { return v ? s.replace(/\{(\w+)\}/g, function (m, k) { return v[k] != null ? v[k] : m; }) : s; }
  function T(s, v) {
    var S = sozluk(); if (K2M) s = yeni(s);
    var o = s;
    if (S) { var y = S[s]; if (y == null) y = S[bosluk(s)]; if (y != null) o = y; }
    return doldur(o, v);
  }

  // ---------- sayı ve süre yazımı (v0.99.141) ----------
  // Ekrandaki her ondalık, süre ve binlik buradan: Türkçede 0:41,3 · 1.234, öbür dillerde 0:41.3 · 1,234
  function yer() { return aktif() === 'tr' ? 'tr-TR' : 'en-US'; }
  function ondalik(n, d) { var s = (+n || 0).toFixed(d); return aktif() === 'tr' ? s.replace('.', ',') : s; }
  // sn → 0:41,3; tam: yalnız saniye (0:41)
  function sure(sn, tam) {
    var t = Math.max(0, Math.round(sn * 10)), dk = Math.floor(t / 600), k = t % 600, s = Math.floor(k / 10);
    return dk + ':' + (s < 10 ? '0' : '') + s + (tam ? '' : (aktif() === 'tr' ? ',' : '.') + k % 10);
  }
  function sayi(n) { return (+n || 0).toLocaleString(yer()); }
  // Dar yerdeki bakiye (v0.99.197): 9999'a kadar aynen, sonra 12,3B · 987B · 1,2Mn (öbür dillerde 12.3K · 1.2M); yukarı yuvarlanmaz
  function kisa(n) {
    n = Math.floor(+n || 0); if (n < 10000) return String(n);
    var tr = aktif() === 'tr', m = n >= 1e6, v = n / (m ? 1e6 : 1e3), s = v < 100 ? ondalik(Math.floor(v * 10) / 10, 1).replace(/[.,]0$/, '') : String(Math.floor(v));
    return s + (m ? tr ? 'Mn' : 'M' : tr ? 'B' : 'K');
  }

  // ---------- sayfa çevirisi ----------
  var ATTR = ['aria-label', 'title', 'placeholder', 'alt'], izci = null;
  var KAYIT = typeof WeakMap === 'function' ? new WeakMap() : null; // düğüm → { kaynak, cikti }
  function cevir(kaynak) {
    var S = sozluk(); if (!S && !K2M) return kaynak;
    var t = bosluk(kaynak); if (!t) return kaynak;
    var n = yeni(t), y = S ? S[n] : null; if (y == null && n !== t) y = n;
    return y == null ? kaynak : kaynak.replace(kaynak.trim(), y);
  }
  function dokunma(n) { var p = n.nodeType === 1 ? n : n.parentNode; return !!(p && p.closest && p.closest('[data-dil-yok]')); }
  function metin(n) {
    if (!KAYIT || dokunma(n)) return;
    var k = KAYIT.get(n), ham = n.nodeValue;
    var kaynak = k && ham === k.cikti ? k.kaynak : ham; // kod yeni bir şey yazdıysa kaynak odur
    var cikti = cevir(kaynak);
    KAYIT.set(n, { kaynak: kaynak, cikti: cikti });
    if (cikti !== ham) n.nodeValue = cikti;
  }
  function oznitelik(el, a) {
    var ham = el.getAttribute(a); if (ham == null || dokunma(el)) return;
    var kk = el.__dil || (el.__dil = {}), k = kk[a];
    var kaynak = k && ham === k.cikti ? k.kaynak : ham, cikti = cevir(kaynak);
    kk[a] = { kaynak: kaynak, cikti: cikti };
    if (cikti !== ham) el.setAttribute(a, cikti);
  }
  function agac(kok) {
    if (!kok) return;
    if (kok.nodeType === 3) { metin(kok); return; }
    if (kok.nodeType !== 1 || kok.tagName === 'SCRIPT' || kok.tagName === 'STYLE') return;
    ATTR.forEach(function (a) { if (kok.hasAttribute(a)) oznitelik(kok, a); });
    var w = document.createTreeWalker(kok, 5 /* öğe + metin */), n;
    while ((n = w.nextNode())) {
      if (n.nodeType === 3) { var p = n.parentNode; if (p && (p.tagName === 'SCRIPT' || p.tagName === 'STYLE')) continue; metin(n); }
      else ATTR.forEach(function (a) { if (n.hasAttribute(a)) oznitelik(n, a); });
    }
  }
  function izle() {
    if (izci || !sozluk() || typeof MutationObserver !== 'function') return;
    izci = new MutationObserver(function (ms) {
      for (var i = 0; i < ms.length; i++) {
        var m = ms[i];
        if (m.type === 'characterData') metin(m.target);
        else if (m.type === 'attributes') oznitelik(m.target, m.attributeName);
        else for (var j = 0; j < m.addedNodes.length; j++) agac(m.addedNodes[j]);
      }
    });
    izci.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTR });
  }
  function sayfa() {
    if (!root.document || !document.body) return;
    document.documentElement.lang = aktif();
    if (!sozluk()) { if (K2M) agac(document.body); return; } // Türkçe: kaynak dil, çeviri ve izleme yok (kanca 2'de sayfadaki metinler bir kez)
    agac(document.body); izle();
  }
  // Dil seç: kaydedilir. Türkçeden başka dile geçişte sayfa hemen çevrilir; çevrilmiş bir sayfadan geri dönmek için yeniden yükleme gerekir.
  function sec(k) {
    if (!DILLER.some(function (d) { return d.kod === k; })) return false;
    var once = aktif(); kod = k;
    try { localStorage.setItem(ANAHTAR, k); } catch (e) {}
    if (once !== k && once !== 'tr') return 'yenile';
    sayfa(); return true;
  }

  root.KuyuDil = { K2_METIN: K2M, DILLER: DILLER, T: T, aktif: aktif, secildi: secildi, sec: sec, sayfa: sayfa, onerilen: onerilen, ondalik: ondalik, sure: sure, sayi: sayi, kisa: kisa };
  sayfa();
})(typeof window !== 'undefined' ? window : this);
