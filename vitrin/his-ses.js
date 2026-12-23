/* Hoook! · Görev 69 Aşama 1 · malzeme sesleri (yalnız vitrin/his.html; oyun bu dosyayı yüklemez). Ses dosyası yok, hepsi kodla.
   Yöntem: nesnenin kendi titreşimleri (kip) birer rezonatör; onları kısa bir darbe ve gürültü patlaması uyarır. Ahşapta kipler çabuk söner,
   metalde uzun ve oransızdır, ipte uyarı tek darbe değil, sıklaşan küçük kopuşlardır (gerilme). Örnekler bir kez hesaplanıp AudioBuffer'a
   konur, her çalışta biraz farklı biri biraz farklı perdeyle çalınır. Yükseklik: her ses, bugünkü dokun / dokunAna ile A ağırlıklı ölçülüp
   ona eşitlenir ya da altında kalır (tools gerekmez: node -e "require('./his-ses.js')" ile de çalışır). */
(function (kok) {
  'use strict';
  // ---------- yapı taşları ----------
  function rasgele(t) { var a = t >>> 0; return function () { a = (a + 0x6D2B79F5) | 0; var x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }
  // kipler: [frekans, sönme süresi (sn, −60 dB), genlik]; u: uyarı dizisi
  function rezonans(o, sr, u, kipler, kazanc) {
    kipler.forEach(function (k) {
      if (k[0] > sr * 0.45) return;
      var r = Math.pow(10, -3 / (k[1] * sr)), w = 2 * Math.PI * k[0] / sr, a = 2 * r * Math.cos(w), b = -r * r, g = Math.sin(w) * k[2] * kazanc, y1 = 0, y2 = 0;
      for (var i = 0; i < o.length; i++) { var y = (i < u.length ? u[i] * g : 0) + a * y1 + b * y2; y2 = y1; y1 = y; o[i] += y; }
    });
  }
  // darbe: temas süresi (ms) uzadıkça ses yumuşar; üstünde kısa, süzülmüş gürültü (yüzeyin pürüzü)
  function darbe(u, sr, R, t, ms, g, puruz) {
    var i0 = Math.round(t * sr), n = Math.max(3, Math.round(ms * 0.42 / 1000 * sr)), y = 0;
    for (var i = 0; i < n && i0 + i < u.length; i++) u[i0 + i] += g * (1 - Math.cos(2 * Math.PI * (i + 0.5) / n)) / n * 21; // yumuşak tepe: kipleri yutan keskin çentik bırakmaz
    var m = Math.round(0.006 * sr); for (i = 0; i < m && i0 + i < u.length; i++) { y += 0.45 * ((R() * 2 - 1) - y); u[i0 + i] += g * puruz * y * Math.exp(-5 * i / m); }
  }
  function dolu(sr, sn) { return new Float32Array(Math.round(sr * sn)); }
  function sapt(R, k, o) { return k.map(function (x) { return [x[0] * (1 + (R() - 0.5) * o), x[1] * (1 + (R() - 0.5) * 0.12), x[2] * (1 + (R() - 0.5) * 0.35)]; }); } // her örnekte vuruş yeri biraz değişir
  // ---------- malzemeler ----------
  var AHSAP = { // içi dolu kısa tahta: telefon hoparlörü 300 Hz altını vermez, ağırlık 450–2400'de
    tik: [[690, 0.06, 0.8], [1420, 0.05, 1], [2310, 0.034, 0.75], [3650, 0.02, 0.35]],
    tok: [[430, 0.11, 0.8], [860, 0.085, 1], [1390, 0.055, 0.7], [2250, 0.034, 0.4]],
    levha: [[285, 0.16, 0.5], [520, 0.13, 1], [940, 0.09, 0.8], [1610, 0.05, 0.4]],
    boguk: [[360, 0.05, 0.8], [610, 0.04, 1], [980, 0.024, 0.45]],
    cita: [[1050, 0.03, 1], [2240, 0.02, 0.6], [3900, 0.012, 0.3]] };
  function metal(f, sure, sert) { // halka: oranlar 1 · 2,76 · 5,4 · 8,9 (tahta gibi tam kat değil); hafif çift kip dalgalanma verir
    return [[f, sure, 1], [f * 1.006, sure * 0.9, 0.5], [f * 2.76, sure * 0.55, 0.55 * sert], [f * 5.4, sure * 0.28, 0.3 * sert], [f * 8.93, sure * 0.14, 0.16 * sert]]; }
  function vur(o, sr, R, t, kip, ms, puruz, g) { var u = dolu(sr, o.length / sr); darbe(u, sr, R, t, ms, g, puruz); rezonans(o, sr, u, sapt(R, kip, 0.03), 1); }
  // ip gerilmesi: sıklaşan küçük kopuşlar (lif lif), 500–1900 Hz'te yükselen gövde; yon < 0 ise gevşer
  function ip(o, sr, R, t, sure, g, yon) {
    var u = dolu(sr, o.length / sr), x = 0;
    while (x < 1) { var k = yon < 0 ? 1 - x : x; darbe(u, sr, R, t + x * sure, 0.9, g * (0.25 + 0.75 * Math.sin(Math.PI * Math.min(1, 0.15 + x))) * (0.5 + R() * 0.7), 1.5); x += (0.0125 - 0.0075 * k) * (0.7 + R() * 0.6) / sure; }
    [[520, 0.02, 0.8], [870, 0.016, 1], [1480, 0.011, 0.8], [2300, 0.008, 0.45]].forEach(function (k) { rezonans(o, sr, u, [k], 0.6); });
  }
  function ton(o, sr, t, f, sure, g) { for (var i = Math.round(t * sr), n = 0; i < o.length && n < sure * sr; i++, n++) o[i] += g * Math.sin(2 * Math.PI * f * n / sr) * Math.pow(0.0001 / g, n / (sure * sr)); } // bugünkü ateşböceği sesi (oyundakiyle aynı iki nota)
  function ates(o, sr, t) { ton(o, sr, t, 880, 0.12, 0.09); ton(o, sr, t + 0.07, 1320, 0.16, 0.08); }
  // ---------- tarifler: ad → [süre, çizim, hedef]; hedef: bugünkü sese göre düzey ('d' dokun, 'a' dokunAna) × çarpan ----------
  var A = AHSAP, M = metal;
  var ORTAK = { kilitli: [0.12, function (o, s, R) { vur(o, s, R, 0, A.boguk, 5, 0.25, 1); vur(o, s, R, 0.055, A.boguk, 5, 0.2, 0.7); }, 'd', 0.9] };
  var TAKIM = {
    a: { ad: 'Ahşap', // her şey tahta ve ip
      levha: [0.12, function (o, s, R) { vur(o, s, R, 0, A.tik, 1.1, 0.8, 1); }, 'd', 1],
      birincil: [0.3, function (o, s, R) { vur(o, s, R, 0, A.tok, 1.8, 0.7, 1); vur(o, s, R, 0.004, A.levha, 2.6, 0.3, 0.7); ip(o, s, R, 0.05, 0.13, 0.16, 1); }, 'a', 1],
      halka: [0.12, function (o, s, R) { vur(o, s, R, 0, A.cita, 0.8, 0.7, 1); vur(o, s, R, 0.028, A.cita, 0.8, 0.5, 0.35); }, 'd', 0.95],
      ac: [0.22, function (o, s, R) { ip(o, s, R, 0, 0.07, 0.2, 1); vur(o, s, R, 0.085, A.tik.map(function (k) { return [k[0] * 1.32, k[1] * 1.2, k[2]]; }), 1, 0.7, 1); }, 'd', 1],
      kapa: [0.2, function (o, s, R) { vur(o, s, R, 0, A.cita, 0.9, 0.5, 0.3); vur(o, s, R, 0.07, A.tok, 2, 0.5, 1); }, 'd', 0.9],
      pencereIp: [0.24, function (o, s, R) { ip(o, s, R, 0, 0.19, 0.5, 1); }, 'd', 0.6],
      pencereTok: [0.26, function (o, s, R) { vur(o, s, R, 0, A.levha, 2.8, 0.5, 1); vur(o, s, R, 0.045, A.tok, 2, 0.4, 0.3); }, 'a', 1],
      pencereKapa: [0.18, function (o, s, R) { ip(o, s, R, 0, 0.09, 0.4, -1); vur(o, s, R, 0.004, A.tik, 1.6, 0.4, 0.6); }, 'd', 0.8],
      satin: [0.42, function (o, s, R) { vur(o, s, R, 0, A.tok, 1.8, 0.6, 1); [[0.1, 1], [0.19, 1.335]].forEach(function (k) { vur(o, s, R, k[0], [[784 * k[1], 0.2, 1], [784 * 3.9 * k[1], 0.05, 0.4], [784 * 9.2 * k[1], 0.02, 0.15]], 1.4, 0.4, 0.8); }); }, 'a', 1.1],
      kusan: [0.2, function (o, s, R) { ip(o, s, R, 0, 0.05, 0.25, 1); vur(o, s, R, 0.06, A.tik, 1.1, 0.7, 0.8); vur(o, s, R, 0.105, A.tok, 1.6, 0.5, 1); }, 'a', 1],
      say: [0.07, function (o, s, R) { vur(o, s, R, 0, A.cita, 0.8, 0.6, 1); }, 'd', 0.5],
      sekme: [0.09, function (o, s, R) { vur(o, s, R, 0, A.tik.map(function (k) { return [k[0] * 1.15, k[1] * 0.8, k[2]]; }), 1.3, 0.5, 1); }, 'd', 0.8],
      tik: [0.14, function (o, s, R) { ip(o, s, R, 0, 0.05, 0.25, 1); vur(o, s, R, 0.06, A.cita, 0.9, 0.6, 0.8); }, 'd', 0.8] },
    b: { ad: 'Metal', // levhalar da sac gibi; çınlama kısa tutulur
      levha: [0.16, function (o, s, R) { vur(o, s, R, 0, M(1240, 0.09, 0.8), 0.7, 0.5, 1); }, 'd', 0.95],
      birincil: [0.42, function (o, s, R) { vur(o, s, R, 0, M(640, 0.26, 0.9), 1.1, 0.5, 1); vur(o, s, R, 0, A.tok, 2, 0.3, 0.35); ip(o, s, R, 0.05, 0.13, 0.12, 1); }, 'a', 1],
      halka: [0.4, function (o, s, R) { vur(o, s, R, 0, M(1980, 0.3, 0.7), 0.5, 0.35, 1); }, 'd', 0.95],
      ac: [0.42, function (o, s, R) { vur(o, s, R, 0, M(2600, 0.05, 0.8), 0.5, 0.6, 0.45); vur(o, s, R, 0.075, M(1760, 0.3, 0.7), 0.6, 0.4, 1); }, 'd', 1],
      kapa: [0.24, function (o, s, R) { vur(o, s, R, 0, M(1760, 0.06, 0.6), 0.7, 0.4, 0.5); vur(o, s, R, 0.07, M(980, 0.09, 0.5), 1.2, 0.3, 1); }, 'd', 0.9],
      pencereIp: [0.26, function (o, s, R) { for (var i = 0; i < 5; i++) vur(o, s, R, 0.004 + i * 0.038, M(2300 + i * 130, 0.035, 0.7), 0.5, 0.6, 0.55 + i * 0.08); }, 'd', 0.6],
      pencereTok: [0.4, function (o, s, R) { vur(o, s, R, 0, M(410, 0.24, 1), 1.6, 0.4, 1); vur(o, s, R, 0.05, M(1240, 0.08, 0.6), 0.8, 0.3, 0.25); }, 'a', 1],
      pencereKapa: [0.18, function (o, s, R) { for (var i = 0; i < 3; i++) vur(o, s, R, i * 0.032, M(2500 - i * 260, 0.035, 0.7), 0.5, 0.6, 0.8 - i * 0.12); }, 'd', 0.8],
      satin: [0.62, function (o, s, R) { vur(o, s, R, 0, M(640, 0.12, 0.7), 1.1, 0.4, 0.7); vur(o, s, R, 0.1, M(1568, 0.34, 0.5), 0.6, 0.3, 0.8); vur(o, s, R, 0.19, M(2093, 0.4, 0.45), 0.6, 0.3, 0.9); }, 'a', 1.1],
      kusan: [0.4, function (o, s, R) { vur(o, s, R, 0, M(2600, 0.04, 0.8), 0.5, 0.6, 0.5); vur(o, s, R, 0.055, M(1320, 0.26, 0.7), 0.7, 0.4, 1); }, 'a', 1],
      say: [0.08, function (o, s, R) { vur(o, s, R, 0, M(2640, 0.045, 0.5), 0.5, 0.4, 1); }, 'd', 0.5],
      sekme: [0.14, function (o, s, R) { vur(o, s, R, 0, M(1480, 0.07, 0.6), 0.8, 0.4, 1); }, 'd', 0.8],
      tik: [0.26, function (o, s, R) { vur(o, s, R, 0, M(2200, 0.04, 0.6), 0.5, 0.5, 0.5); vur(o, s, R, 0.06, M(2640, 0.16, 0.5), 0.5, 0.3, 0.9); }, 'd', 0.8] },
    c: { ad: 'Karışık' } }; // her nesne kendi malzemesi: levha ve pencere ahşap, halka ve kanca metal
  var a = TAKIM.a, b = TAKIM.b, c = TAKIM.c;
  ['levha', 'birincil', 'pencereIp', 'pencereTok', 'pencereKapa', 'sekme'].forEach(function (k) { c[k] = a[k]; });
  ['halka', 'say'].forEach(function (k) { c[k] = b[k]; });
  c.ac = [0.42, function (o, s, R) { ip(o, s, R, 0, 0.065, 0.16, 1); vur(o, s, R, 0.075, M(1760, 0.3, 0.7), 0.6, 0.4, 1); }, 'd', 1]; // ip gerilir, kanca halkaya oturur
  c.kapa = [0.22, function (o, s, R) { vur(o, s, R, 0, M(1760, 0.05, 0.5), 0.8, 0.4, 0.45); vur(o, s, R, 0.07, A.tok, 2, 0.5, 1); }, 'd', 0.9]; // halkadan çıkar, levhaya düşer
  c.satin = [0.6, function (o, s, R) { vur(o, s, R, 0, A.tok, 1.8, 0.6, 1); vur(o, s, R, 0.1, M(1568, 0.3, 0.45), 0.6, 0.3, 0.6); vur(o, s, R, 0.19, M(2093, 0.36, 0.4), 0.6, 0.3, 0.75); }, 'a', 1.1];
  c.kusan = [0.36, function (o, s, R) { vur(o, s, R, 0, M(2200, 0.04, 0.7), 0.5, 0.5, 0.45); vur(o, s, R, 0.05, M(1320, 0.2, 0.6), 0.7, 0.4, 0.7); vur(o, s, R, 0.055, A.tok, 1.8, 0.5, 0.7); }, 'a', 1];
  c.tik = [0.2, function (o, s, R) { ip(o, s, R, 0, 0.05, 0.22, 1); vur(o, s, R, 0.06, M(2640, 0.12, 0.45), 0.5, 0.3, 0.8); }, 'd', 0.8];
  ['a', 'b', 'c'].forEach(function (k) { Object.keys(ORTAK).forEach(function (n) { TAKIM[k][n] = ORTAK[n]; }); });
  // ---------- düzey: A ağırlığı (birinci derece süzgeçlerle) ve 100 ms toplama; kulağın kısa sesi duyuşuna yakın ----------
  function duzey(x, sr) {
    var y = Float32Array.from(x);
    [20.6, 20.6, 107.7, 737.9].forEach(function (f) { var a = Math.exp(-2 * Math.PI * f / sr), p = 0, q = 0; for (var i = 0; i < y.length; i++) { var v = y[i]; q = a * (q + v - p); p = v; y[i] = q; } });
    [12194, 12194].forEach(function (f) { var a = 1 - Math.exp(-2 * Math.PI * Math.min(f, sr * 0.4) / sr), q = 0; for (var i = 0; i < y.length; i++) { q += a * (y[i] - q); y[i] = q; } });
    var e = 0, enc = 0, k = Math.exp(-1 / (0.1 * sr)); for (var i = 0; i < y.length; i++) { e = e * k + y[i] * y[i] / (0.1 * sr); if (e > enc) enc = e; } return Math.sqrt(enc);
  }
  function eski(ad, sr) { // bugünkü sesler (js/game.js SFX.dokun, dokunAna), karşılaştırma ve ölçü için
    var o = dolu(sr, 0.12), f = function (t, f0, f1, sn, g, ucgen) { for (var i = 0, faz = 0, n = Math.round(sn * sr); i < n; i++) { var q = i / n; faz += f0 * Math.pow(f1 / f0, q) / sr; var z = faz % 1; o[Math.round(t * sr) + i] += g * Math.pow(0.0001 / g, q) * (ucgen ? 1 - 4 * Math.abs(z - 0.5) : Math.sin(2 * Math.PI * faz)); } };
    if (ad === 'a') { f(0, 520, 880, 0.07, 0.05, true); f(0.035, 1040, 1040, 0.06, 0.03, false); } else f(0, 1180, 1500, 0.045, 0.035, true); return o;
  }
  var OLCU = {};
  function uret(takim, ad, sr, tohum) {
    if (ad === 'ates') { var q = dolu(sr, 0.26); ates(q, sr, 0); return q; }
    var t = TAKIM[takim][ad], o = dolu(sr, t[0]), R = rasgele(7919 * (tohum + 1) + ad.length * 131), i, n = Math.round(0.008 * sr); t[1](o, sr, R);
    for (var tur = 0; tur < 2; tur++) for (var k0 = Math.exp(-2 * Math.PI * 240 / sr), p = 0, q = 0, j = 0; j < o.length; j++) { var v = o[j]; q = k0 * (q + v - p); p = v; o[j] = q; } // telefon hoparlörünün veremediği pesi baştan at: yeri yüksekliğe kalsın
    for (i = 0; i < n; i++) o[o.length - 1 - i] *= i / n; // sonda çıt olmasın
    var h = OLCU[sr] || (OLCU[sr] = { d: duzey(eski('d', sr), sr), a: duzey(eski('a', sr), sr) }), g = h[t[2]] * t[3] / (duzey(o, sr) || 1), tepe = 0;
    for (i = 0; i < o.length; i++) { o[i] *= g; tepe = Math.max(tepe, Math.abs(o[i])); }
    if (tepe > 0.2) for (i = 0; i < o.length; i++) o[i] *= 0.2 / tepe; // sivri vuruş kulağı tırmalamasın
    return o;
  }
  // ---------- çalma ----------
  function Calici() {
    var ctx = null, depo = {}, cik = null, son = {}, sayac = 0, T = this; T.takim = 'c'; T.acik = true; T.calinan = 0;
    T.uyan = function () { // ilk dokunuşta (iPhone Safari'de yalnız bir dokunuşun içinde açılır)
      if (!ctx) { var K = window.AudioContext || window.webkitAudioContext; if (!K) return null; ctx = new K(); cik = ctx.createDynamicsCompressor(); cik.threshold.value = -14; cik.ratio.value = 8; cik.attack.value = 0.002; cik.release.value = 0.08; cik.connect(ctx.destination);
        var s = ctx.createBufferSource(); s.buffer = ctx.createBuffer(1, 1, 22050); s.connect(cik); s.start(0); }
      if (ctx.state !== 'running' && ctx.resume) ctx.resume(); return ctx;
    };
    function al(tk, ad, n) { var k = tk + ad + n; if (!depo[k]) { var v = tk === 'eski' ? eski(ad, ctx.sampleRate) : uret(tk, ad, ctx.sampleRate, n), t = ctx.createBuffer(1, v.length, ctx.sampleRate); t.getChannelData(0).set(v); depo[k] = t; } return depo[k]; }
    // gec: sn sonra; perde: çarpan (sayaç yükselirken). Aynı ses 40 ms içinde yeniden çalmaz, öncekini 15 ms'de susturur: hızlı basışta üst üste binmez
    // Kap askıdaysa (ilk dokunuş, telefon araması, arka plan) saati durur; istekler sıraya girip topluca patlamasın:
    // kap açılınca yalnız son dokunuşun sesleri (60 ms içinde istenenler) çalar, yarım saniyeyi geçen istek atılır.
    var kuyruk = [];
    T.cal = function (ad, gec, perde) {
      if (!T.acik || !T.uyan()) return; if (ctx.state === 'running') { cal(ad, gec, perde); return; }
      var z = Date.now(), v = ctx.resume && ctx.resume(); kuyruk = kuyruk.filter(function (k) { return z - k[3] < 60; }).concat([[ad, gec, perde, z]]);
      if (v && v.then) v.then(function () { if (ctx.state !== 'running') return; var K = kuyruk; kuyruk = []; if (T.acik) K.forEach(function (k) { if (Date.now() - k[3] < 500) cal(k[0], k[1], k[2]); }); }, function () {});
    };
    function cal(ad, gec, perde) {
      var tk = T.takim, t = ctx.currentTime + (gec || 0), e = son[ad];
      if (tk === 'eski') { if (ad === 'pencereIp' || ad === 'say' || ad === 'kilitli') return; if (ad !== 'ates') ad = /birincil|satin|kusan|pencereTok/.test(ad) ? 'a' : 'd'; }
      if (ad !== 'say' && e && Math.abs(t - e.t) < 0.04) return;
      if (ad !== 'say' && e) { try { e.g.gain.setTargetAtTime(0, t, 0.005); e.s.stop(t + 0.03); } catch (x) {} }
      var s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = al(ad === 'ates' ? 'a' : tk, ad, tk === 'eski' || ad === 'ates' ? 0 : sayac++ % 3);
      s.playbackRate.value = (tk === 'eski' || ad === 'ates' ? 1 : 1 + (Math.random() - 0.5) * 0.08) * (perde || 1); s.connect(g); g.connect(cik); s.start(t); son[ad] = { s: s, g: g, t: t }; T.calinan++;
    }
    T.durum = function () { return ctx ? ctx.state : 'yok'; };
    T.hazirla = function () { if (!T.uyan() || T.takim === 'eski') return; Object.keys(TAKIM.a).forEach(function (ad) { if (ad !== 'ad') al(T.takim, ad, 0); }); };
    T.sifirla = function () { kuyruk = []; Object.keys(son).forEach(function (k) { try { son[k].s.stop(); } catch (x) {} }); son = {}; };
  }
  var api = { TAKIM: TAKIM, uret: uret, eski: eski, duzey: duzey, Calici: Calici };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else kok.HisSes = api;
})(typeof window !== 'undefined' ? window : this);
