/* Hoook · Kapışma rank ve özel görev ölçümü (İstişare 11, Görev 3; v0.99.36).
   1) Özel görev tamamlama oranı: mod × görev × bant; bandın temsilci botları eşit güçte birbirine karşı (iki taraf sayılır).
      Bant 0 (Bronze–Silver): Acemi + Orta · bant 1 (Gold–Platinum): İyi · bant 2 (Diamond+): Usta + Efsane.
      Hedef: ~%30–50; hiçbir görev kendiliğinden (≥%90) ya da imkânsız (≤%5) olmamalı.
   2) Rank gidişi: sabit kazanma oranlı oyuncu (%45/%50/%55/%60), günde 6 maç, görev oranı (1'den), Monte Carlo:
      kademeye kaç günde varılıyor (medyan) ve 7/14/30/60. günde kademe.
   Kullanım: node tools/rank-olcum.js [maç/bot=12] · GOREV=0 yalnız rank gidişi · GUN=6 günlük maç · ORAN=0.4 görev oranı */
'use strict';
var K = require('../js/kapisma.js'), R = require('../js/rank.js');
var N = +process.argv[2] || 12, env = process.env;
var BANT_BOT = [[0, 1], [2], [3, 4]];
function yuzde(x) { return Math.round(100 * x) + '%'; }
var sorun = [], ortOran = [];

if (env.GOREV !== '0') {
  console.log('=== Özel görev tamamlama oranı (' + N + ' maç / bot, iki taraf) ===');
  K.MODLAR.forEach(function (mod) {
    var hv = K.HAVUZ[mod];
    // bant başına maç sonu ölçüleri
    var olcu = BANT_BOT.map(function (bots) {
      var L = [];
      bots.forEach(function (g) {
        for (var i = 0; i < N; i++) {
          var t = hv[(i * 5 + g) % hv.length];
          var m = new K.Mac({ mod: mod, tohum: t, rakip: new K.BotKaynagi(g, t ^ 0x5bd1), oyuncuBot: new K.Bot(g, t ^ 0x9e37), suKademe: g });
          var s = m.kostur(); L.push(s.oy, s.rakip);
        }
      });
      return L;
    });
    console.log('\n' + mod);
    K.GOREVLER.forEach(function (g) {
      if (!g.esik[mod]) return;
      var satir = '  ' + (g.id + '          ').slice(0, 9);
      for (var b = 0; b < 3; b++) {
        var n = g.esik[mod][b];
        if (n == null) { satir += ' | bant ' + b + ': —        '; continue; }
        var gv = { id: g.id, n: n }, L = olcu[b], ok = L.filter(function (d) { return K.gorevBak(gv, d); }).length, o = ok / L.length;
        satir += ' | bant ' + b + ': ' + (g.metin.replace('{n}', n) + '              ').slice(0, 17) + ' ' + yuzde(o);
        ortOran.push(o);
        if (o >= 0.9) sorun.push(mod + ' ' + g.id + ' bant ' + b + ': kendiliğinden (' + yuzde(o) + ')');
        if (o <= 0.05) sorun.push(mod + ' ' + g.id + ' bant ' + b + ': imkânsıza yakın (' + yuzde(o) + ')');
      }
      console.log(satir);
    });
  });
  // seçim dağılımı: havuz tohumlarında hangi görev ne sıklıkla çıkıyor
  var say = {};
  K.MODLAR.forEach(function (mod) { K.HAVUZ[mod].forEach(function (t) { for (var b = 0; b < 3; b++) { var g = K.gorevSec(mod, t, b); say[g.id] = (say[g.id] || 0) + 1; } }); });
  console.log('\nSeçim sıklığı (havuz tohumları × 3 bant): ' + JSON.stringify(say));
  var ort = ortOran.reduce(function (a, b) { return a + b; }, 0) / ortOran.length;
  console.log('Ortalama tamamlama: ' + yuzde(ort));
}

// ---------- rank gidişi ----------
var GUN = +env.GUN || 6, ORAN = env.ORAN != null ? +env.ORAN : 0.4, KOS = 400, GUNLER = 120;
function rng(seed) { var x = seed >>> 0 || 1; return function () { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; }; }
console.log('\n=== Rank gidişi (günde ' + GUN + ' maç, görev oranı ' + yuzde(ORAN) + ', ' + KOS + ' koşu, beraberlik yok) ===');
var ADLAR = R.KADEMELER.map(function (k) { return k.ad; });
console.log('  kazanma | ' + ADLAR.slice(1).map(function (a) { return (a + '      ').slice(0, 10); }).join(' ') + ' | 7. gün    14. gün   30. gün   60. gün   120. gün');
[0.45, 0.5, 0.55, 0.6].forEach(function (p) {
  var var_ = ADLAR.map(function () { return []; }), gunK = { 7: [], 14: [], 30: [], 60: [], 120: [] };
  for (var k = 0; k < KOS; k++) {
    var r = rng(k * 7919 + Math.round(p * 1000)), rk = R.yeni(), ilk = {};
    for (var d = 1; d <= GUNLER; d++) {
      for (var m = 0; m < GUN; m++) R.isle(rk, { sonuc: r() < p ? 'galip' : 'yenik', gorev: r() < ORAN, rakipGuc: rk.guc });
      for (var i = 0; i <= rk.enIyi; i++) if (ilk[i] == null) ilk[i] = d;
      if (gunK[d]) gunK[d].push(R.kademe(rk.puan));
    }
    for (var j = 1; j < ADLAR.length; j++) var_[j].push(ilk[j] != null ? ilk[j] : Infinity);
  }
  function med(a) { var b = a.slice().sort(function (x, y) { return x - y; }); return b[Math.floor(b.length / 2)]; }
  var satir = '  %' + Math.round(p * 100) + '     | ';
  for (var j = 1; j < ADLAR.length; j++) { var v = med(var_[j]); satir += ((v === Infinity ? '>' + GUNLER : v + '. gün') + '          ').slice(0, 10) + ' '; }
  satir += '| ' + [7, 14, 30, 60, 120].map(function (d) { return (ADLAR[med(gunK[d])] + '          ').slice(0, 9); }).join(' ');
  console.log(satir);
});
var bek = function (p, k) { return p * R.KAZANC - (1 - p) * R.KADEMELER[k].kayip + ORAN * R.GOREV; };
console.log('  Maç başına beklenen puan (kazanma %45/50/55/60): ' + R.KADEMELER.map(function (k, i) { return k.ad + ' ' + [0.45, 0.5, 0.55, 0.6].map(function (p) { return bek(p, i).toFixed(1); }).join('/'); }).join(' · '));

if (env.GOREV !== '0') console.log('\n' + (sorun.length ? 'SORUN:\n  ' + sorun.join('\n  ') : 'Görev oranları kabul aralığında (hiçbiri kendiliğinden ya da imkânsız değil).'));
process.exitCode = sorun.length ? 1 : 0;
