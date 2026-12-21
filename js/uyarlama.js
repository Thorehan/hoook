/* Hoook · bölümleri hız 2'ye uyarlama örtüsü (Görev 37, v0.99.109; Görev 44, v0.99.117; docs/uyarlama.md). Tarayıcıda window.KuyuUyarlama, Node'da module.exports.
   Yalnız hız 2 denemesi açıkken (?hiz=2, Node'da HIZ=2) uygulanır: gen.js → uyarla(), bölüm kurulduktan sonra. Asıl tarifler, halkalar,
   yerleri ve rastgele sayılar değişmez (TARIF'teki bölüm hariç); kapalıyken (ve yalnız ?kanca=2 ile) bu dosyanın hiçbir etkisi yoktur. Node'da UYARLAMA=0 örtüyü kapatır (ölçüm).
   FF: bölüm → [[eski x, eski y, yeni x, yeni y]] ateşböceği düz bir halkadan başka bir düz halkaya geçer (FF_YER ile aynı biçim, onun üstüne).
   ZINCIR: bölüm → parlak zincirin bir halkası başka bir düz halkaya geçer (aynı biçim; sıra yeniden aşağıdan yukarı). TARIF: bölümün tarifi yeniden yazılır (11).
   AD: bölümün yalnız adı. ESIK: bölüm → { flow: akış madalyasının hedefi }. Değerler elle değil, tools/uyarlama-olcum.js ölçümünden. */
(function (root) {
  'use strict';
  var KAPALI = typeof process !== 'undefined' && !!process.env && process.env.UYARLAMA === '0';
  var FF = {
    20: [[304, 2075, 233, 1899]], 23: [[207, 1495, 297, 1505]], 46: [[152, 2845, 242, 2855]], 92: [[56, 4211, 178, 4399]],
    98: [[79, 4961, 164, 5150]], 101: [[196, 1700, 286, 1710]], 121: [[212, 3377, 56, 3540]], 125: [[224, 2844, 112, 3020]],
    129: [[139, 1833, 56, 1843]], 159: [[56, 5052, 128, 4880]], 163: [[215, 1661, 304, 1843]],
    // Görev 44 (v0.99.117): üç madalya aynı koşuda alınabilsin; en az taşıma (docs/uyarlama.md → 3★ onarımı)
    11: [[304, 3706, 212, 3882], [67, 2488, 215, 2488]], 49: [[177, 2455, 99, 2633]], 59: [[56, 4797, 56, 5018]], 72: [[224, 4722, 113, 3966], [192, 2042, 211, 2211]],
    135: [[198, 4509, 194, 4671]], 142: [[56, 2058, 56, 2226]], 162: [[56, 5072, 56, 5309], [56, 2850, 103, 3021]]
  };
  var ESIK = { 121: { flow: 11 } };
  // 72 ve 155: herkes için taşınan halkalar (bolumler.js → ZINCIR_YER, v0.99.119) hız 2'de 3★'ı kapatıyor; örtü v0.99.117'deki yerleri korur. 141 artık herkes için (FF_YER).
  var ZINCIR = { 71: [[227, 3995, 201, 4321]], 72: [[156, 4908, 198, 4164], [304, 2402, 56, 1492]], 155: [[153, 2112, 56, 1910]], 162: [[114, 1887, 230, 2246]] };
  var TARIF = {
    // Hız 2'de hız halkası hep aynı atar, "çekilirken bırak" dersi boşa düştü. Üç TAM ve akış fırlatması; cümleler öğretim yolunun 5. ve 6. dersiyle aynı (js/ogretim.js).
    11: { ad: 'Üç TAM', ipucu: 'İp halkaya varmadan hemen önce bırak: TAM! Üç TAM üst üste seni fırlatır.',
      bolmeler: [{ tur: 'uygula', n: 18, dy: [185, 215], duzen: 'zikzak', ff: 2, yazilar: [
        [0, 'Varmadan hemen önce bırak: TAM!'], [3, 'Üç TAM üst üste: fırlarsın.'], [10, 'Akışta üç TAM: bir fırlatma daha.']] }] }
  };
  // 11'in ikinci yolculuktaki eşi (v0.99.118): yerleşimi aynı, adı 11 ile aynı
  var AD = { 94: 'Üç TAM' };
  var api = { KAPALI: KAPALI, AD: AD, FF: FF, ZINCIR: ZINCIR, TARIF: TARIF, ESIK: ESIK };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KuyuUyarlama = api;
})(typeof window !== 'undefined' ? window : this);
