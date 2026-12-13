/* Hoook · Kapışma fark kapanması ölçümü (v0.99.88, Fable Görev 25 B; docs/fark-kapanmasi.md). Yalnız bot-bot maçları, canlıya açılmaz.
   Kural taslağı (js/kapisma.js → FARK): gerideki tarafın ustalık itişleri (TAM, alev, çark, makara itişi, hız halkası, yay)
   1 + min(tavan, fark / F) ile güçlenir; fark yoksa etkisiz, ip çekme hızı (CFG.REEL) ve hız tavanı (MAXV) aynı.
   Fark: Yarış ve Sudan Kaç'ta yükseklik farkı (m), 30 Saniye'de puan farkı × OTUZ.bol (m karşılığı).
   Kullanım: node tools/fark-olcum.js [maç sayısı / eşleşme / mod = 24] [mod] [F listesi, ör. 100,250]
     Havuzdan uzun ölçümde (N > 64) tohum yinelenir, bot kararlarının tohumu tur tur değişir. ESL=Orta–Orta yalnız o eşleşme; TAVAN=0.08,0.15.
     Ölçütler: öndekinin kazanma oranı (maçın yarısında önde olan), geri dönüş (kazanan ≥ ESIK m geride kalmıştı, ilk 5 sn sayılmaz),
     maç sonu fark (Yarış: kaybedenin kalan metresi; Sudan Kaç: yükseklik farkı; 30 Saniye: puan farkı), spam'in güçlenen itişi. */
'use strict';
var K = require('../js/kapisma.js');
var N = +process.argv[2] || 24, SADECE = process.argv[3] && process.argv[3] !== 'hepsi' ? process.argv[3] : null;
var FL = (process.argv[4] || '100,400').split(',').map(Number);
var TAVAN = (process.env.TAVAN || '0.08,0.15,0.22').split(',').map(Number);
var ESIK = +process.env.ESIK || 15; // geri dönüş eşiği (m karşılığı)

var ESLESME = [
  { ad: 'Usta–Orta', a: 3, b: 1 },
  { ad: 'Orta–Orta', a: 1, b: 1 },
  { ad: 'Usta–İyi', a: 3, b: 2 },
  { ad: 'Spam–Orta', a: K.TEST_TARZ.spam, b: 1, spam: true }
];
var AYARLAR = [{ ad: 'kapalı', P: null }];
TAVAN.forEach(function (t) { FL.forEach(function (F) { AYARLAR.push({ ad: 'tavan %' + Math.round(t * 100) + ' F ' + F, P: { tavan: t, F: F } }); }); });

// denetim: çarpan, ağ maçında yok sayılma, kapalıyken bugünkü maçla birebir aynı
(function () {
  var hata = [], P = { tavan: 0.15, F: 100 }, eq = function (a, b) { return Math.abs(a - b) < 1e-9; };
  if (!(K.farkCarpan(null, 50) === 1 && K.farkCarpan(P, 0) === 1 && K.farkCarpan(P, -40) === 1 && eq(K.farkCarpan(P, 10), 1.1) && eq(K.farkCarpan(P, 1000), 1.15))) hata.push('çarpan');
  if (new K.Mac({ mod: 'yaris', tohum: 4096, rakip: new K.AgKaynagi('x'), ag: true, fark: 1 }).fark !== null) hata.push('ağ maçında fark açık');
  if (new K.Mac({ mod: 'yaris', tohum: 4096, rakip: new K.BotKaynagi(1, 1), fark: 0 }).fark !== null) hata.push('fark 0 açık');
  if (new K.Mac({ mod: 'yaris', tohum: 4096, rakip: new K.BotKaynagi(1, 1), fark: 2 }).fark !== K.FARK[2]) hata.push('fark 2');
  if (new K.Mac({ mod: 'otuz', tohum: 4096, rakip: new K.BotKaynagi(1, 1), fark: 1 }).fark !== null) hata.push('30 Saniye\'de fark 1 açık');
  var z = function (o) { var m = new K.Mac(Object.assign({ mod: 'su', tohum: 4096, rakip: new K.BotKaynagi(1, 7), oyuncuBot: new K.Bot(2, 9) }, o)); return JSON.stringify(m.kostur()); };
  if (z({}) !== z({ fark: null })) hata.push('kapalıyken maç farklı');
  console.log(hata.length ? 'DENETİM HATASI: ' + hata.join(', ') : 'Denetim: çarpan, ağ maçında kapalı, kapalıyken maç birebir aynı');
  if (hata.length) process.exitCode = 1;
})();

function olc(mod, T) { var d = T.durum(); return mod === 'otuz' ? K.otuzPuan(d) * K.OTUZ.bol : d.m; }
function mac(mod, tohum, e, P, tur) {
  var kad = typeof e.a === 'number' && typeof e.b === 'number' ? Math.min(e.a, e.b) : typeof e.b === 'number' ? e.b : 2;
  var m = new K.Mac({ mod: mod, tohum: tohum, rakip: new K.BotKaynagi(e.b, tohum ^ 0x5bd1 ^ Math.imul(tur || 0, 0x1000193)), oyuncuBot: new K.Bot(e.a, tohum ^ 0x9e37 ^ Math.imul(tur || 0, 0x01000193)), suKademe: kad, fark: P });
  var orn = [], n = 0;
  while (!m.bitti && n++ < 120 * 400) { m.adim(); if (n % 60 === 0) orn.push(olc(mod, m.oy) - olc(mod, m.rakip.T)); }
  var s = m.sonuc, son = olc(mod, m.oy) - olc(mod, m.rakip.T);
  return { s: s, orn: orn, son: son, ekA: m.oy.farkEk || 0, ekB: m.rakip.T.farkEk || 0 };
}
function yuzde(a, b) { return b ? Math.round(100 * a / b) + '%' : '-'; }
function yuzdelik(a, q) { if (!a.length) return 0; var b = a.slice().sort(function (x, y) { return x - y; }); return b[Math.min(b.length - 1, Math.floor(q * b.length))]; }

var MODLAR = SADECE ? [SADECE] : K.MODLAR;
MODLAR.forEach(function (mod) {
  console.log('\n=== ' + mod + ' (' + N + ' maç / eşleşme)');
  ESLESME.filter(function (e) { return !process.env.ESL || e.ad === process.env.ESL; }).forEach(function (e) {
    console.log('  ' + e.ad + (e.spam ? ' (soldaki spam)' : ''));
    AYARLAR.forEach(function (A) {
      var r = { oy: 0, rakip: 0, ber: 0, onde: 0, ondeN: 0, donus: 0, sonF: [], ekA: 0, ekB: 0 };
      for (var i = 0; i < N; i++) {
        var hv = K.HAVUZ[mod], tohum = hv.length ? hv[i % hv.length] : (1000 + i * 7919) >>> 0, x = mac(mod, tohum, e, A.P, hv.length ? Math.floor(i / hv.length) : 0), k = x.s.kazanan;
        if (k === 'oy') r.oy++; else if (k === 'rakip') r.rakip++; else r.ber++;
        var orta = x.orn[Math.floor(x.orn.length / 2)];
        if (orta && k !== 'berabere') { r.ondeN++; if ((orta > 0) === (k === 'oy')) r.onde++; }
        // geri dönüş: kazanan, 5. sn'den sonra en az ESIK geride kalmıştı
        var enGeri = 0; for (var j = 10; j < x.orn.length; j++) enGeri = Math.max(enGeri, k === 'oy' ? -x.orn[j] : x.orn[j]);
        if (k !== 'berabere' && enGeri >= ESIK) r.donus++;
        var sf = mod === 'yaris' ? (x.s.neden === 'tepe' ? Math.abs(x.son) : Math.abs(x.son)) : mod === 'otuz' ? Math.abs(x.son) / K.OTUZ.bol : Math.abs(x.son);
        r.sonF.push(sf); r.ekA += x.ekA; r.ekB += x.ekB;
      }
      var bir = mod === 'otuz' ? ' puan' : ' m';
      console.log('    ' + A.ad.padEnd(18) + ' ' + (r.oy + '-' + r.rakip + (r.ber ? ' (' + r.ber + ' b)' : '')).padEnd(10) +
        ' öndeki kazandı ' + (yuzde(r.onde, r.ondeN) + ' (' + r.onde + '/' + r.ondeN + ')').padEnd(14) +
        ' geri dönüş ' + (yuzde(r.donus, N) + ' (' + r.donus + ')').padEnd(10) +
        ' son fark ort ' + (r.sonF.reduce(function (a, b) { return a + b; }, 0) / N).toFixed(1) + ' · ortanca ' + yuzdelik(r.sonF, 0.5).toFixed(1) + ' · %90 ' + yuzdelik(r.sonF, 0.9).toFixed(1) + bir +
        (A.P ? ' · güçlenen itiş/maç ' + (r.ekA / N).toFixed(1) + ' / ' + (r.ekB / N).toFixed(1) : ''));
    });
  });
});
