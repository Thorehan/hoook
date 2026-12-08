/* Hoook · Sudan Kaç su hızı incelemesi (Görev 11, 08/12/2026). OYUNA DOKUNMAZ: yalnız js/kapisma.js'i okur ve botlarla ölçer.
   Kullanım: node tools/su-olcum.js [maç sayısı / kademe = 64] [svg klasörü]
     Bölümler: (1) su takvimi t = 0…60 sn (kademe başına hız ve yükseklik), (2) tek başına koşu: her bot modeli her takvimde
     ne zaman yanar, suyla arası zamanla nasıl değişir, (3) eşit kademe bot-bot maçları (oyundaki gibi havuz tohumları):
     süre dağılımı, suyun bitirdiği pay, ilk 10/20/30 sn'de tehdit payı, hatasız oyuncu, boş atıştan sonra toparlanma.
     SECENEK=a|a2: oyundaki deneme takvimleri (?su=a, ?su=a2; v0.99.69). SECENEK=A|B|R|T1|T2: raporun seçeneklerini dener (oyundaki AYAR'a dokunmaz, yalnız bu süreçte):
       A takvim (yalnız sayılar; TAKVIM_A='[[suBas,suHiz0,suIki],…]' ile başka sayılar), B lastik bant (su ARKADAKİ oyuncunun
       en çok LASTIK_M m altında, varsayılan 25; LASTIK_KENDI=1 her oyuncunun kendi suyu), T1 taban + üstel, T2 en büyüğü(taban, üstel) (denendi, raporda), R rampa (ORAN, RAMPA, IKI, BAS).
     HIZLI=1: tek başına koşuda yalnız kendi kademesindeki model (süre kısalır).
     svg klasörü verilirse su-zaman-k{0..4}.svg grafikleri yazılır. */
'use strict';
var K = require('../js/kapisma.js'), E = require('../js/engine.js');
var fs = require('fs'), path = require('path');
var N = +process.argv[2] || 64, SVG = process.argv[3] || null, DT = E.CFG.DT, GRACE = E.CFG.WATER_GRACE, R = E.CFG.R;
var A = K.AYAR.su, AD = K.GUCLER.map(function (g) { return g.ad; });
var SEC = process.env.SECENEK || '';
// Seçenekler (yalnız bu ölçümde)
var SECENEK = {
  A: { not: 'takvim: ilk hız kademenin tipik tırmanışının ~%75\'i, ikiye katlanma 40 sn (yalnız sayılar)',
    takvim: process.env.TAKVIM_A ? JSON.parse(process.env.TAKVIM_A) : [[60, 180, 40], [60, 200, 40], [100, 500, 40], [100, 640, 40], [100, 700, 40]] },
  B: { not: 'lastik bant: su, ' + (process.env.LASTIK_KENDI ? 'HER OYUNCUNUN KENDİ suyu, kendisinin' : 'ortak su, arkadaki oyuncunun') + ' en çok ' + (+process.env.LASTIK_M || 25) + ' m altında (takvim ' + (process.env.TAKVIM_A ? 'TAKVIM_A' : 'bugünkü') + ')', kendi: !!process.env.LASTIK_KENDI, m: +process.env.LASTIK_M || 25 },
  T1: { not: 'taban + üstel: hız = taban + bugünkü üstel (taban 6–9 m/sn)', taban: [120, 140, 160, 170, 180] },
  R: { not: 'rampa: hız = ORAN × kademenin tipik tırmanışı, ilk RAMPA sn doğrusal artar, IKI sn içinde ikiye katlanır; başta BAS m aşağıda (deterministik)',
    oran: +process.env.ORAN || 0.85, rampa: +process.env.RAMPA || 6, iki: +process.env.IKI || 45, bas: +process.env.BAS || 10, tirman: [12, 13.5, 33, 42, 45] },
  a: { not: 'oyundaki deneme takvimi ?su=a (AYAR.su.deneme.a)' },
  a2: { not: 'oyundaki deneme takvimi ?su=a2 (AYAR.su.deneme.a2, rampalı)' },
  T2: { not: 'alt sınır: hız = en büyüğü(taban, bugünkü üstel) (taban 6–9 m/sn)', taban: [120, 140, 160, 170, 180] }
};
if (SEC && !SECENEK[SEC]) throw new Error('SECENEK A, B, R, T1, T2, a ya da a2');
var orjHizi = K.suHizi;
function hiz(t, T, k) {
  if (SEC === 'T1') { var sec = t - GRACE; return sec <= 0 ? 0 : Math.min(T.suTavan, SECENEK.T1.taban[k] + T.suHiz0 * Math.pow(2, sec / T.suIki)); }
  if (SEC === 'T2') { var sc = t - GRACE; return sc <= 0 ? 0 : Math.max(SECENEK.T2.taban[k], orjHizi(t, T)); }
  if (SEC === 'R') { var sr = t - GRACE, R_ = SECENEK.R; return sr <= 0 ? 0 : Math.min(T.suTavan, T.suHiz0 * Math.min(1, sr / R_.rampa) * Math.pow(2, sr / T.suIki)); }
  return orjHizi(t, T);
}
if (SEC === 'R') SECENEK.R.takvim = SECENEK.R.tirman.map(function (v) { return [SECENEK.R.bas * 20, Math.round(v * 20 * SECENEK.R.oran), SECENEK.R.iki]; });
var DENEME = SEC === 'a' || SEC === 'a2' ? SEC : null; // v0.99.69: oyundaki deneme takvimi (kapisma.js → AYAR.su.deneme)
var TAKVIM = DENEME ? A.deneme[DENEME].takvim : SEC === 'R' ? SECENEK.R.takvim : SEC === 'A' || (SEC === 'B' && process.env.TAKVIM_A) ? SECENEK.A.takvim : A.takvim; // B + TAKVIM_A: birleşik
A.takvim = TAKVIM; // Mac de bu takvimi kullansın (yalnız bu süreçte)
function takvim(k) { if (DENEME) return K.suTakvim(k, DENEME); var r = TAKVIM[k]; return { suBas: r[0], suHiz0: r[1], suIki: r[2], suTavan: A.suTavan }; }
// B lastik bant: suyun inebileceği en alt y (birim; büyük y aşağı). Döngü her adımdan önce yazar.
var LASTIK_Y = null;
// Taraf.suAdim bu takvim + seçenekle (kademe bilinsin diye Taraf'a k yazılır)
K.Taraf.prototype.suAdim = function () {
  this.suD += hiz(this.s.t, DENEME ? K.suTakvim(this.k == null ? 1 : this.k, DENEME) : this.suT, this.k == null ? 1 : this.k) * DT;
  var altY = SEC !== 'B' ? null : SECENEK.B.kendi ? (this.s.status === 'play' ? this.s.p.y + SECENEK.B.m * 20 : null) : LASTIK_Y;
  if (altY != null && this.su0 - this.suD > altY) this.suD = this.su0 - altY;
  this.s.water = this.su0 - this.suD;
};
function lastik(L) { if (SEC !== 'B') return; var y = -Infinity; L.forEach(function (Tr) { if (!Tr.bitti && Tr.s.status === 'play') y = Math.max(y, Tr.s.p.y); }); LASTIK_Y = y > -Infinity ? y + SECENEK.B.m * 20 : null; }

function yuz(x) { return Math.round(100 * x) + '%'; }
function f1(x) { return (Math.round(x * 10) / 10).toFixed(1); }
function ort(a) { return a.length ? a.reduce(function (x, y) { return x + y; }, 0) / a.length : NaN; }
function yuzdelik(a, p) { if (!a.length) return NaN; var b = a.slice().sort(function (x, y) { return x - y; }); return b[Math.min(b.length - 1, Math.floor(p * b.length))]; }
function tohumlar(n) { var h = K.HAVUZ.su, o = []; for (var i = 0; i < n; i++) o.push(i < h.length ? h[i] : (h[i % h.length] ^ (i * 2654435761)) >>> 0); return o; }

// ---------- 1) takvim ----------
console.log('Sudan Kaç su takvimi' + (SEC ? ' · SEÇENEK ' + SEC + ': ' + SECENEK[SEC].not : ' (bugünkü)'));
console.log('  WATER_GRACE ' + GRACE + ' sn, tavan ' + A.suTavan / 20 + ' m/sn. Takvim [suBas birim, suHiz0 birim/sn, suIki sn]: ' + JSON.stringify(TAKVIM));
var SAAT = [0, 1, 2, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60];
for (var k = 0; k < 5; k++) {
  var T = takvim(k), d = 0, t = 0, sat = {};
  for (var i = 0; i <= 60 / DT; i++) { t = i * DT; if (Math.abs(t - Math.round(t)) < DT / 2) sat[Math.round(t)] = { v: hiz(t, T, k) / 20, h: (d - T.suBas) / 20 }; d += hiz(t, T, k) * DT; }
  console.log('  ' + AD[k] + ' (başta ' + T.suBas / 20 + ' m aşağıda):');
  console.log('    t sn   ' + SAAT.map(function (s) { return ('' + s).padStart(6); }).join(''));
  console.log('    m/sn   ' + SAAT.map(function (s) { return f1(sat[s].v).padStart(6); }).join(''));
  console.log('    su m   ' + SAAT.map(function (s) { return f1(sat[s].h).padStart(6); }).join(''));
}

// ---------- tek taraf koşusu: zaman çizelgesi (saniyede bir) ----------
function kos(mod, tohum, k, bot, sinir) {
  var T = takvim(k), Tr = new K.Taraf(mod, K.parkur(mod, tohum, null, T), T); Tr.k = k;
  var s = Tr.s, sy = s.startY, iz = [], bos = [], olum = null, sonSn = -1;
  var b = new K.Bot(bot, tohum ^ 0x9e37), evi = 0;
  while (!Tr.bitti && s.t < (sinir || 180)) {
    if (s.status === 'play') b.adim(s);
    lastik([Tr]);
    Tr.adim();
    var ev = s.events; if (ev.length < evi) evi = 0;
    for (; evi < ev.length; evi++) if (ev[evi].type === 'missShot') bos.push(s.t);
    var sn = Math.floor(s.t + 1e-9);
    if (sn !== sonSn) { sonSn = sn; iz.push({ t: sn, oy: (sy - s.p.y) / 20, su: (sy - s.water) / 20, ara: (s.water - (s.p.y + R * 0.5)) / 20 }); }
  }
  if (Tr.sondu) olum = s.t;
  return { iz: iz, olum: olum, bos: bos, m: E.meters(s) };
}

// ---------- 2) her model, her takvimde tek başına ----------
var HATASIZ = K.GUCLER.map(function (g) { var o = {}; for (var x in g) o[x] = g[x]; o.hata = 0; o.ad = g.ad + ' (hatasız)'; return o; });
var TS = tohumlar(N), CIZ = {};
console.log('\nTek başına koşu (' + N + ' tohum, havuz; en çok 120 sn): yanma sn medyan [%25–%75] · suyla ara m (medyan) t = 5 / 10 / 20 / 30 / 40 sn · en büyük ara ve zamanı · 3. sn\'den sonra ilk kez ara ≤ 5 m');
var SAN = [5, 10, 20, 30, 40];
for (k = 0; k < 5; k++) {
  console.log('  takvim ' + AD[k] + ':');
  CIZ[k] = {};
  for (var g = 0; g < 5; g++) {
    [K.GUCLER[g], HATASIZ[g]].forEach(function (bot, hz) {
      if (hz && g !== k) return; // hatasız yalnız kendi takviminde
      if (process.env.HIZLI && g !== k) return;
      var ol = [], aralar = SAN.map(function () { return []; }), enB = [], enBt = [], ilk5 = [], ort1 = {};
      TS.forEach(function (th) {
        var r = kos('su', th, k, bot, 120);
        ol.push(r.olum == null ? 120 : r.olum);
        SAN.forEach(function (c, j) { var z = r.iz.filter(function (q) { return q.t === c; })[0]; aralar[j].push(z ? z.ara : -1); }); // yanmışsa −1
        var mx = -1, mt = 0; r.iz.forEach(function (z) { if (z.ara > mx) { mx = z.ara; mt = z.t; } }); enB.push(mx); enBt.push(mt);
        var f = r.iz.filter(function (z) { return z.t >= 3 && z.ara <= 5; })[0]; ilk5.push(f ? f.t : r.olum || 120);
        r.iz.forEach(function (z) { if (z.t > 60) return; (ort1[z.t] = ort1[z.t] || []).push(z); });
      });
      if (!hz) CIZ[k][g] = Object.keys(ort1).map(function (t) { var a = ort1[t]; return { t: +t, oy: yuzdelik(a.map(function (z) { return z.oy; }), 0.5), ara: yuzdelik(a.map(function (z) { return z.ara; }), 0.5), n: a.length }; });
      console.log('    ' + (bot.ad).padEnd(18) + ' yanma ' + f1(yuzdelik(ol, 0.5)).padStart(5) + ' [' + f1(yuzdelik(ol, 0.25)) + '–' + f1(yuzdelik(ol, 0.75)) + ']' +
        '  ara ' + aralar.map(function (a) { var m = yuzdelik(a, 0.5); return m < 0 ? 'yandı' : f1(m); }).join(' / ') +
        '  en büyük ' + f1(yuzdelik(enB, 0.5)) + ' m @' + f1(yuzdelik(enBt, 0.5)) + ' sn' +
        '  ilk ≤5 m ' + f1(yuzdelik(ilk5, 0.5)) + ' sn');
    });
  }
}

// ---------- 3) eşit kademe bot-bot maçları (oyundaki Sıradan gibi: bot kademesi = su takvimi) ----------
console.log('\nEşit kademe maçlar (' + N + ' maç, havuz tohumları; iki taraf aynı model): süre · bitiren · 3–10 / 3–20 / 3–30 sn tehdit payı (ara ≤ 5 m, iki taraf, yaşarken) · boş atıştan sonra 6 sn içinde yanma');
var MAC = {};
for (k = 0; k < 5; k++) {
  var sure = [], suyla = 0, ikisi = 0, sureyle = 0, tehdit = { 10: [0, 0], 20: [0, 0], 30: [0, 0] }, ekran = { 10: [0, 0], 20: [0, 0], 30: [0, 0] }, erken = 0, bosN = 0, bosOl = 0, ilkOl = [];
  TS.forEach(function (th, i) {
    var T = takvim(k);
    var m = new K.Mac({ mod: 'su', tohum: th, rakip: new K.BotKaynagi(k, th ^ 0x5bd1), oyuncuBot: new K.Bot(k, th ^ 0x9e37), suKademe: k });
    m.oy.k = k; m.rakip.T.k = k;
    var taraflar = [m.oy, m.rakip.T], bosT = [[], []], evi = [0, 0], olT = [null, null];
    while (!m.bitti) {
      lastik(taraflar);
      m.adim();
      taraflar.forEach(function (Tr, j) {
        var s = Tr.s, ev = s.events; if (ev.length < evi[j]) evi[j] = 0;
        for (; evi[j] < ev.length; evi[j]++) if (ev[evi[j]].type === 'missShot') bosT[j].push(s.t);
        if (Tr.sondu && olT[j] == null) olT[j] = s.t;
        if (s.status === 'play' && m.t >= 3 && Math.abs(m.t - Math.round(m.t)) < DT / 2) {
          var ara = (s.water - (s.p.y + R * 0.5)) / 20;
          [10, 20, 30].forEach(function (c) { if (m.t <= c) { tehdit[c][1]++; if (ara <= 5) tehdit[c][0]++; ekran[c][1]++; if (ara <= 30) ekran[c][0]++; } });
        }
      });
    }
    var so = m.sonuc; sure.push(so.sure); if (so.sure < 8) erken++;
    if (so.neden === 'su') suyla++; else if (so.neden === 'ikisi') ikisi++; else if (so.neden === 'sure') sureyle++;
    var ilk = Math.min(olT[0] == null ? 999 : olT[0], olT[1] == null ? 999 : olT[1]); if (ilk < 999) ilkOl.push(ilk);
    bosT.forEach(function (L, j) { L.forEach(function (bt) { if (bt > so.sure - 6 && olT[j] == null) return; bosN++; if (olT[j] != null && olT[j] - bt <= 6 && olT[j] >= bt) bosOl++; }); });
  });
  MAC[k] = { sure: sure, ilkOl: ilkOl };
  console.log('  ' + AD[k].padEnd(7) + ' süre medyan ' + f1(yuzdelik(sure, 0.5)) + ' sn [%10 ' + f1(yuzdelik(sure, 0.1)) + ', %25 ' + f1(yuzdelik(sure, 0.25)) + ', %75 ' + f1(yuzdelik(sure, 0.75)) + ', %90 ' + f1(yuzdelik(sure, 0.9)) + ']' +
    '  su bitirdi ' + yuz((suyla + ikisi) / N) + (sureyle ? ' (süre ' + sureyle + ')' : '') +
    '  ilk yanma medyan ' + f1(yuzdelik(ilkOl, 0.5)) + ' sn' +
    '  tehdit ' + yuz(tehdit[10][0] / Math.max(1, tehdit[10][1])) + ' / ' + yuz(tehdit[20][0] / Math.max(1, tehdit[20][1])) + ' / ' + yuz(tehdit[30][0] / Math.max(1, tehdit[30][1])) +
    '  ekranda (ara ≤ 30 m) ' + yuz(ekran[10][0] / Math.max(1, ekran[10][1])) + ' / ' + yuz(ekran[20][0] / Math.max(1, ekran[20][1])) + ' / ' + yuz(ekran[30][0] / Math.max(1, ekran[30][1])) +
    '  8 sn öncesi biten ' + yuz(erken / N) +
    '  boş atış ' + bosN + ', ardından yanma ' + yuz(bosOl / Math.max(1, bosN)));
}

// ---------- 4) yeni oyuncunun maçı: Acemi takvimi, oyuncu Acemi/Orta, rakip Acemi bot (oyunda ilk Sıradan maçı) ----------
console.log('\nİlk Sıradan maçı (bot ve su Acemi): oyuncu modeli → kazanma, süre medyanı');
[0, 1, 2, 3].forEach(function (gA) {
  var kaz = 0, sr = [];
  TS.forEach(function (th) { var m = new K.Mac({ mod: 'su', tohum: th, rakip: new K.BotKaynagi(0, th ^ 0x5bd1), oyuncuBot: new K.Bot(gA, th ^ 0x9e37), suKademe: 0 }); m.oy.k = 0; m.rakip.T.k = 0; while (!m.bitti) { lastik([m.oy, m.rakip.T]); m.adim(); } var so = m.sonuc; if (so.kazanan === 'oy') kaz++; sr.push(so.sure); });
  console.log('  ' + AD[gA].padEnd(7) + ' kazanma ' + yuz(kaz / N) + '  süre medyanı ' + f1(yuzdelik(sr, 0.5)) + ' sn');
});

// ---------- SVG: su ve modellerin yüksekliği (medyan), 0–60 sn ----------
if (SVG) {
  fs.mkdirSync(SVG, { recursive: true });
  var RENK = ['#d9822b', '#2f9e8f', '#5b6ee1', '#b04fb5', '#333333'];
  for (k = 0; k < 5; k++) {
    var W = 640, H = 400, L = 56, Rm = 150, U = 30, B = 46, ymax = 0;
    for (g = 0; g < 5; g++) if (CIZ[k][g]) CIZ[k][g].forEach(function (z) { if (z.n >= N / 2) ymax = Math.max(ymax, z.oy); });
    ymax = Math.ceil((ymax + 20) / 100) * 100;
    var X = function (t) { return L + (W - L - Rm) * t / 60; }, Y = function (m) { return H - B - (H - U - B) * (m + 10) / (ymax + 10); };
    var o = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" font-family="system-ui, sans-serif" font-size="12">',
      '<rect width="100%" height="100%" fill="#fff"/>',
      '<text x="' + L + '" y="18" font-size="14" font-weight="700">Sudan Kaç · takvim ' + AD[k] + (SEC ? ' · seçenek ' + SEC : ' (bugün)') + ' · medyan yükseklik (m)</text>'];
    for (var gy = 0; gy <= ymax; gy += 100) o.push('<line x1="' + L + '" x2="' + (W - Rm) + '" y1="' + Y(gy) + '" y2="' + Y(gy) + '" stroke="#e5e5e5"/><text x="' + (L - 6) + '" y="' + (Y(gy) + 4) + '" text-anchor="end" fill="#555">' + gy + '</text>');
    for (var gx = 0; gx <= 60; gx += 10) o.push('<line x1="' + X(gx) + '" x2="' + X(gx) + '" y1="' + U + '" y2="' + (H - B) + '" stroke="#f0f0f0"/><text x="' + X(gx) + '" y="' + (H - B + 16) + '" text-anchor="middle" fill="#555">' + gx + '</text>');
    o.push('<text x="' + ((L + W - Rm) / 2) + '" y="' + (H - 10) + '" text-anchor="middle" fill="#333">saniye</text>');
    // su (takvimden, kesin)
    var T = takvim(k), d = 0, pts = [];
    for (i = 0; i <= 60 / DT; i++) { var tt = i * DT; if (i % 60 === 0) { var hm = (d - T.suBas) / 20; if (hm <= ymax) pts.push(X(tt).toFixed(1) + ',' + Y(hm).toFixed(1)); } d += hiz(tt, T, k) * DT; }
    o.push('<polyline fill="none" stroke="#1e88e5" stroke-width="4" points="' + pts.join(' ') + '"/>');
    var ly = U + 10;
    o.push('<rect x="' + (W - Rm + 14) + '" y="' + (ly - 5) + '" width="16" height="6" fill="#1e88e5"/><text x="' + (W - Rm + 36) + '" y="' + (ly + 2) + '">su</text>');
    for (g = 0; g < 5; g++) {
      if (!CIZ[k][g]) continue;
      var p2 = CIZ[k][g].filter(function (z) { return z.n >= N / 2; }).map(function (z) { return X(z.t).toFixed(1) + ',' + Y(z.oy).toFixed(1); });
      o.push('<polyline fill="none" stroke="' + RENK[g] + '" stroke-width="2" stroke-dasharray="' + (g === k ? '' : '5 3') + '" points="' + p2.join(' ') + '"/>');
      ly += 20; o.push('<line x1="' + (W - Rm + 14) + '" x2="' + (W - Rm + 30) + '" y1="' + (ly - 2) + '" y2="' + (ly - 2) + '" stroke="' + RENK[g] + '" stroke-width="2" stroke-dasharray="' + (g === k ? '' : '5 3') + '"/><text x="' + (W - Rm + 36) + '" y="' + (ly + 2) + '">' + AD[g] + (g === k ? ' (bu kademe)' : '') + '</text>');
    }
    o.push('<text x="' + (W - Rm + 14) + '" y="' + (ly + 30) + '" fill="#666" font-size="11">çizgi yarıdan çok</text><text x="' + (W - Rm + 14) + '" y="' + (ly + 44) + '" fill="#666" font-size="11">koşu yaşarken çizilir</text>');
    o.push('</svg>');
    fs.writeFileSync(path.join(SVG, 'su-zaman-k' + k + (SEC ? '-' + SEC : '') + '.svg'), o.join('\n'));
  }
  // Ara grafiği: her kademenin kendi modeli, kendi takviminde; suyla ara (m, medyan); 0–30 m bandı ≈ ekranda
  var W2 = 640, H2 = 400, L2 = 56, R2 = 150, U2 = 30, B2 = 46, amax = 0;
  for (k = 0; k < 5; k++) if (CIZ[k][k]) CIZ[k][k].forEach(function (z) { if (z.n >= N / 2) amax = Math.max(amax, z.ara); });
  amax = Math.max(100, Math.ceil((amax + 10) / 50) * 50);
  var X2 = function (t) { return L2 + (W2 - L2 - R2) * t / 60; }, Y2 = function (m) { return H2 - B2 - (H2 - U2 - B2) * Math.max(0, m) / amax; };
  var q = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W2 + ' ' + H2 + '" font-family="system-ui, sans-serif" font-size="12">',
    '<rect width="100%" height="100%" fill="#fff"/>',
    '<text x="' + L2 + '" y="18" font-size="14" font-weight="700">Suyla ara (m, medyan) · her kademe kendi takviminde' + (SEC ? ' · seçenek ' + SEC : ' (bugün)') + '</text>',
    '<rect x="' + L2 + '" y="' + Y2(30) + '" width="' + (W2 - L2 - R2) + '" height="' + (Y2(0) - Y2(30)) + '" fill="#e3f2fd"/>',
    '<text x="' + (L2 + 6) + '" y="' + (Y2(30) + 14) + '" fill="#1e88e5" font-size="11">0–30 m: su ekranda görünür</text>'];
  var adim2 = amax > 300 ? 100 : 50;
  for (var gy2 = 0; gy2 <= amax; gy2 += adim2) q.push('<line x1="' + L2 + '" x2="' + (W2 - R2) + '" y1="' + Y2(gy2) + '" y2="' + Y2(gy2) + '" stroke="#e5e5e5"/><text x="' + (L2 - 6) + '" y="' + (Y2(gy2) + 4) + '" text-anchor="end" fill="#555">' + gy2 + '</text>');
  for (var gx2 = 0; gx2 <= 60; gx2 += 10) q.push('<text x="' + X2(gx2) + '" y="' + (H2 - B2 + 16) + '" text-anchor="middle" fill="#555">' + gx2 + '</text>');
  q.push('<text x="' + ((L2 + W2 - R2) / 2) + '" y="' + (H2 - 10) + '" text-anchor="middle" fill="#333">saniye</text>');
  var ly2 = U2 + 10;
  for (k = 0; k < 5; k++) {
    if (!CIZ[k][k]) continue;
    var p3 = CIZ[k][k].filter(function (z) { return z.n >= N / 2; }).map(function (z) { return X2(z.t).toFixed(1) + ',' + Y2(z.ara).toFixed(1); });
    q.push('<polyline fill="none" stroke="' + RENK[k] + '" stroke-width="2.5" points="' + p3.join(' ') + '"/>');
    q.push('<line x1="' + (W2 - R2 + 14) + '" x2="' + (W2 - R2 + 30) + '" y1="' + (ly2 - 2) + '" y2="' + (ly2 - 2) + '" stroke="' + RENK[k] + '" stroke-width="2.5"/><text x="' + (W2 - R2 + 36) + '" y="' + (ly2 + 2) + '">' + AD[k] + '</text>');
    ly2 += 20;
  }
  q.push('<text x="' + (W2 - R2 + 14) + '" y="' + (ly2 + 20) + '" fill="#666" font-size="11">çizgi yarıdan çok</text><text x="' + (W2 - R2 + 14) + '" y="' + (ly2 + 34) + '" fill="#666" font-size="11">koşu yaşarken çizilir</text>');
  q.push('</svg>');
  fs.writeFileSync(path.join(SVG, 'su-ara' + (SEC ? '-' + SEC : '') + '.svg'), q.join('\n'));
  console.log('\nSVG: ' + SVG);
}
