/* Hoook · bölümleri hız 2'ye uyarlama örtüsü (Görev 37, v0.99.109; docs/uyarlama.md). Tarayıcıda window.KuyuUyarlama, Node'da module.exports.
   Yalnız hız 2 denemesi açıkken (?hiz=2, Node'da HIZ=2) uygulanır: gen.js → uyarla(), bölüm kurulduktan sonra. Asıl tarifler, halkalar,
   yerleri ve rastgele sayılar değişmez; kapalıyken (ve yalnız ?kanca=2 ile) bu dosyanın hiçbir etkisi yoktur. Node'da UYARLAMA=0 örtüyü kapatır (ölçüm).
   FF: bölüm → [[eski x, eski y, yeni x, yeni y]] ateşböceği düz bir halkadan başka bir düz halkaya geçer (FF_YER ile aynı biçim, onun üstüne).
   ESIK: bölüm → { flow: akış madalyasının hedefi }. Değerler elle değil, tools/uyarlama-olcum.js ölçümünden. */
(function (root) {
  'use strict';
  var KAPALI = typeof process !== 'undefined' && !!process.env && process.env.UYARLAMA === '0';
  var FF = {
    20: [[304, 2075, 233, 1899]], 23: [[207, 1495, 297, 1505]], 46: [[152, 2845, 242, 2855]], 92: [[56, 4211, 178, 4399]],
    98: [[79, 4961, 164, 5150]], 101: [[196, 1700, 286, 1710]], 121: [[212, 3377, 56, 3540]], 125: [[224, 2844, 112, 3020]],
    129: [[139, 1833, 56, 1843]], 159: [[56, 5052, 128, 4880]], 163: [[215, 1661, 304, 1843]]
  };
  var ESIK = { 121: { flow: 11 } };
  var api = { KAPALI: KAPALI, FF: FF, ESIK: ESIK };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KuyuUyarlama = api;
})(typeof window !== 'undefined' ? window : this);
