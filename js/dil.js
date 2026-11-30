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
    var S = sozluk(), o = s;
    if (S) { var y = S[s]; if (y == null) y = S[bosluk(s)]; if (y != null) o = y; }
    return doldur(o, v);
  }

  // ---------- sayfa çevirisi ----------
  var ATTR = ['aria-label', 'title', 'placeholder', 'alt'], izci = null;
  var KAYIT = typeof WeakMap === 'function' ? new WeakMap() : null; // düğüm → { kaynak, cikti }
  function cevir(kaynak) {
    var S = sozluk(); if (!S) return kaynak;
    var t = bosluk(kaynak); if (!t) return kaynak;
    var y = S[t]; return y == null ? kaynak : kaynak.replace(kaynak.trim(), y);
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
    if (!sozluk()) return; // Türkçe: kaynak dil, çeviri ve izleme yok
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

  root.KuyuDil = { DILLER: DILLER, T: T, aktif: aktif, secildi: secildi, sec: sec, sayfa: sayfa, onerilen: onerilen };
  sayfa();
})(typeof window !== 'undefined' ? window : this);
