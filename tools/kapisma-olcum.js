/* Hoook · Kapışma ölçümü (İstişare 11, Görev 1): mod başına bot-bot maçları.
   Kabul: tek tarafa basan hiçbir modda kazanamaz; spam akış botuna her modda açık farkla kaybeder;
   eşit güçte iki botun maçları yakın biter; süreler hedef aralıkta (Yarış orta oyuncu 30–40 sn, Sudan Kaç 35–50 sn).
   Kullanım: node tools/kapisma-olcum.js [maç sayısı=12] [mod]
     AYAR'ı denemek için ortam: KAP_YARIS_BITIS, KAP_SU_HIZ0, KAP_SU_IKI, KAP_SU_TAVAN, KAP_SU_BAS, KAP_OTUZ_MAXV, KAP_OTUZ_ESIK
     Tohumlar oyundaki gibi elenmiş havuzdan (js/kapisma.js → HAVUZ); SERBEST=1 havuzsuz sabit tohumlar.
     HAVUZ=1: her mod için botla elenmiş tohum havuzu üretir (js/kapisma.js → HAVUZ'a yapıştırılır). v0.99.59: makara açıkken
     Yarış ve 30 Saniye tohumu makaralı ve makarasız parkurda ikisinde de uygun olmalı (34'ü geçen ve geçmeyen oyuncu aynı havuzdan). */
'use strict';
var K = require('../js/kapisma.js');
var N = +process.argv[2] || 12, SADECE = process.argv[3] || null;
var A = K.AYAR, env = process.env;
if (env.MAKARA) K.MAKARA.acik = env.MAKARA !== '0'; // v0.99.53: makaralı parkur (Yarış, 30 Saniye; öğrenilmiş türler hepsi açık)
if (env.MK_ARA) K.MAKARA.ara = +env.MK_ARA; // v0.99.57: makara deneme aralığı (varsayılan kapisma.js MAKARA.ara)
if (env.KAP_YARIS_BITIS) A.yaris.bitisM = +env.KAP_YARIS_BITIS;
if (env.KAP_SU_HIZ0) A.su.suHiz0 = +env.KAP_SU_HIZ0;
if (env.KAP_SU_IKI) A.su.suIki = +env.KAP_SU_IKI;
if (env.KAP_SU_TAVAN) A.su.suTavan = +env.KAP_SU_TAVAN;
if (env.KAP_SU_BAS) A.su.suBas = +env.KAP_SU_BAS;
// v0.99.34: su takvimi kademeye göre; KAP_SU_* verilirse bütün kademelere aynı takvim (eski davranış)
if (env.KAP_SU_BAS || env.KAP_SU_HIZ0 || env.KAP_SU_IKI) A.su.takvim = A.su.takvim.map(function () { return [A.su.suBas, A.su.suHiz0, A.su.suIki]; });
if (env.KAP_OTUZ_MAXV) A.otuz.maxV = +env.KAP_OTUZ_MAXV;
if (env.KAP_OTUZ_ESIK) A.otuz.esik = +env.KAP_OTUZ_ESIK;
if (env.OTUZ_ESKI) K.OTUZ.acik = false; // v0.99.55: puan kuralı varsayılan; OTUZ_ESKI=1 eski hız kuralı (hız + yükseklik ÷ OTUZ_BOL, varsayılan 3)
if (env.OTUZ_BOL) K.OTUZ.bol = +env.OTUZ_BOL;

function ad(g) { return typeof g === 'object' ? g.ad : K.GUCLER[g].ad; }
function mac(mod, tohum, gA, gB) {
  var kad = typeof gA === 'number' && typeof gB === 'number' ? Math.min(gA, gB) : typeof gB === 'number' ? gB : typeof gA === 'number' ? gA : 2; // su takvimi: zayıf olanın kademesi (Fable 05/12)
  var m = new K.Mac({ mod: mod, tohum: tohum, rakip: new K.BotKaynagi(gB, tohum ^ 0x5bd1), oyuncuBot: new K.Bot(gA, tohum ^ 0x9e37), suKademe: kad });
  return m.kostur();
}
function ort(a) { return a.length ? a.reduce(function (x, y) { return x + y; }, 0) / a.length : 0; }
function f1(x) { return (Math.round(x * 10) / 10).toFixed(1); }

// Tek taraf ölçüsü: aynı tohumda tek başına ne kadar (süre / hız / yükseklik)
function eslesme(mod, gA, gB, n) {
  var r = { oy: 0, rakip: 0, ber: 0, sure: [], farkSure: [], maxA: [], maxB: [], hizdanA: 0, hizdanB: 0, mA: [], mB: [], donus: 0, neden: {} };
  for (var i = 0; i < n; i++) {
    var hv = env.SERBEST ? [] : K.HAVUZ[mod], tohum = hv.length ? hv[i % hv.length] : (1000 + i * 7919) >>> 0, s = mac(mod, tohum, gA, gB);
    if (s.kazanan === 'oy') r.oy++; else if (s.kazanan === 'rakip') r.rakip++; else r.ber++;
    r.neden[s.neden] = (r.neden[s.neden] || 0) + 1;
    r.sure.push(s.sure); r.maxA.push(s.oy.maxVy); r.maxB.push(s.rakip.maxVy); r.mA.push(s.oy.m); r.mB.push(s.rakip.m);
    if (s.oy.maxHizdan) r.hizdanA++; if (s.rakip.maxHizdan) r.hizdanB++;
    r.donus += s.oy.donus + s.rakip.donus;
    if (mod === 'yaris' && s.neden === 'tepe') { var kay = s.kazanan === 'oy' ? s.rakip : s.oy; r.farkSure.push((A.yaris.bitisM - kay.m) / (A.yaris.bitisM / s.sure)); } // kaybedenin geride kaldığı süre (kazananın ortalama hızıyla)
  }
  return r;
}

var MODLAR = SADECE ? [SADECE] : K.MODLAR;
var sorun = [];
MODLAR.forEach(function (mod) {
  console.log('\n=== ' + mod + ' (' + N + ' maç / eşleşme) ' + JSON.stringify(A[mod]));
  // 1) eşit güç
  for (var g = 0; g < K.GUCLER.length; g++) {
    var r = eslesme(mod, g, g, N);
    var satir = '  ' + ad(g) + ' = ' + ad(g) + ': ' + r.oy + '-' + r.rakip + (r.ber ? ' (' + r.ber + ' ber.)' : '') + '  süre ort ' + f1(ort(r.sure)) + ' sn (' + f1(Math.min.apply(0, r.sure)) + '–' + f1(Math.max.apply(0, r.sure)) + ')';
    if (mod === 'yaris') satir += '  kaybeden geride ~' + f1(ort(r.farkSure)) + ' sn';
    if (mod === 'otuz') satir += '  en yüksek hız ort ' + Math.round(ort(r.maxA.concat(r.maxB))) + '  hız halkasından ' + Math.round(100 * (r.hizdanA + r.hizdanB) / (2 * N)) + '%';
    if (mod === 'su') satir += '  sönme yüksekliği ort ' + Math.round(ort(r.mA.concat(r.mB))) + ' m';
    satir += '  dönüş ' + r.donus + '  ' + JSON.stringify(r.neden);
    console.log(satir);
    if (Math.abs(r.oy - r.rakip) > Math.max(3, N * 0.5)) sorun.push(mod + ': eşit ' + ad(g) + ' dengesiz ' + r.oy + '-' + r.rakip);
  }
  // 2) güç farkı: komşu kademeler ve uçlar
  [[1, 0], [2, 1], [3, 2], [4, 3], [4, 1]].forEach(function (p) {
    var r = eslesme(mod, p[0], p[1], N);
    console.log('  ' + ad(p[0]) + ' > ' + ad(p[1]) + ': ' + r.oy + '-' + r.rakip + '  süre ' + f1(ort(r.sure)) + (mod === 'otuz' ? '  hız ' + Math.round(ort(r.maxA)) + ' / ' + Math.round(ort(r.maxB)) : ''));
  });
  // 3) spam ve tek taraf, akış botuna (İyi) ve en zayıfa (Acemi) karşı
  [['spam', 2], ['spam', 0], ['tek', 0], ['tek', 1], ['tek', 2]].forEach(function (p) {
    var r = eslesme(mod, K.TEST_TARZ[p[0]], p[1], N);
    var t = '  ' + K.TEST_TARZ[p[0]].ad + ' vs ' + ad(p[1]) + ': ' + r.oy + '-' + r.rakip + (r.ber ? ' (' + r.ber + ' ber.)' : '') + '  süre ' + f1(ort(r.sure)) + '  yükseklik ' + Math.round(ort(r.mA)) + ' / ' + Math.round(ort(r.mB)) + ' m' + (mod === 'otuz' ? '  hız ' + Math.round(ort(r.maxA)) + ' / ' + Math.round(ort(r.maxB)) : '');
    console.log(t);
    if (p[0] === 'tek' && r.oy > 0) sorun.push(mod + ': tek taraf ' + r.oy + ' maç kazandı (' + ad(p[1]) + ')');
    if (p[0] === 'spam' && p[1] === 2 && r.oy > N * 0.2) sorun.push(mod + ': spam akış botuna ' + r.oy + '/' + N + ' kazandı');
  });
});
console.log('\n' + (sorun.length ? 'SORUN:\n  ' + sorun.join('\n  ') : 'Kabul ölçütleri tamam (tek taraf 0, spam akışa açık farkla kaybediyor, eşit güç dengeli).'));

if (env.HAVUZ) {
  // Havuz: iki Orta botun (ortalama oyuncu) maçı hedef sürede biten, takılmayan tohumlar; 30 Saniye'de iki İyi bot düşüşsüz
  var havuz = {};
  K.MODLAR.forEach(function (mod) {
    havuz[mod] = [];
    for (var i = 0; havuz[mod].length < 64 && i < 400; i++) {
      var t = (0x1000 + i * 2654435761) >>> 0;
      var uygun = function () {
        var s = mac(mod, t, mod === 'otuz' ? 2 : 1, mod === 'otuz' ? 2 : 1);
        if (mod === 'yaris') return s.neden === 'tepe' && s.sure > 28 && s.sure < 45 && s.oy.donus + s.rakip.donus === 0;
        if (mod === 'otuz') return s.oy.donus + s.rakip.donus === 0;
        return s.neden !== 'sure' && s.sure > 28 && s.sure < 45;
      };
      // v0.99.59: makara açıkken tohum hem makaralı (34'ü geçmiş) hem makarasız (geçmemiş) parkurda uygun olmalı; Sudan Kaç'ta makara yok
      var ok = uygun();
      if (ok && K.MAKARA.acik && mod !== 'su') { K.MAKARA.acik = false; ok = uygun(); K.MAKARA.acik = true; }
      if (ok) havuz[mod].push(t);
    }
  });
  console.log('\nHAVUZ = ' + JSON.stringify(havuz));
}
process.exitCode = sorun.length ? 1 : 0;
