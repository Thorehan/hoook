/* Hoook · Askıda takımının sesi ve dokunuşu (Görev 69 Aşama 2, Törehan 24/12: C takımı, "Karışık"; deneme tahtası vitrin/his.html).
   Yalnız ?takim=1 açıkken; kapalıyken bu dosya hiçbir şey yapmaz, menü sesleri js/game.js'teki dokun ve dokunAna kalır. Koşu içi sesler burada değil.
   Ses: nesnenin kendi titreşimleri (kip) birer rezonatör, onları kısa bir darbe uyarır. Levha ve pencere ahşap, halka, kanca ve sayaç metal.
   Oyunun tek ses kabını kullanır (KuyuGame.sesYolu); örnekler boş zamanda bir kez hesaplanır, her çalışta biraz farklıdır.
   Efekt: tek seferlik, 150–300 ms, yalnız transform ve opacity. Az harekette solmaya iner. Listeden adı silinen efekt kapanır (sesi kalır). */
(function (kok) {
  'use strict';
  // inis: pencere ipten iner · otur: bırakınca düğme yaylanır · isik: halka ve anahtar parlar · olmaz: kilitli düğme sağa sola gider
  // ucus: ateşböcekleri sayaca (satın almada ürüne) uçar · nabiz: ürün aydınlanır · sekme: seçilen sekme ışır · kor: çubuğun ucu yanar · tik: tik çizilir
  var EFEKT = ['inis', 'otur', 'isik', 'olmaz', 'ucus', 'nabiz', 'sekme', 'kor', 'tik'];

  // ---------- ses: yapı taşları (vitrin/his-ses.js ile aynı; tools/takim-his-test.js örnek örnek karşılaştırır) ----------
  function rasgele(t) { var a = t >>> 0; return function () { a = (a + 0x6D2B79F5) | 0; var x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }
  function rezonans(o, sr, u, kipler, kazanc) { // kipler: [frekans, sönme süresi (sn, −60 dB), genlik]; u: uyarı dizisi
    kipler.forEach(function (k) {
      if (k[0] > sr * 0.45) return;
      var r = Math.pow(10, -3 / (k[1] * sr)), w = 2 * Math.PI * k[0] / sr, a = 2 * r * Math.cos(w), b = -r * r, g = Math.sin(w) * k[2] * kazanc, y1 = 0, y2 = 0;
      for (var i = 0; i < o.length; i++) { var y = (i < u.length ? u[i] * g : 0) + a * y1 + b * y2; y2 = y1; y1 = y; o[i] += y; }
    });
  }
  function darbe(u, sr, R, t, ms, g, puruz) { // temas süresi (ms) uzadıkça ses yumuşar; üstünde kısa gürültü (yüzeyin pürüzü)
    var i0 = Math.round(t * sr), n = Math.max(3, Math.round(ms * 0.42 / 1000 * sr)), y = 0;
    for (var i = 0; i < n && i0 + i < u.length; i++) u[i0 + i] += g * (1 - Math.cos(2 * Math.PI * (i + 0.5) / n)) / n * 21;
    var m = Math.round(0.006 * sr); for (i = 0; i < m && i0 + i < u.length; i++) { y += 0.45 * ((R() * 2 - 1) - y); u[i0 + i] += g * puruz * y * Math.exp(-5 * i / m); }
  }
  function dolu(sr, sn) { return new Float32Array(Math.round(sr * sn)); }
  function sapt(R, k, o) { return k.map(function (x) { return [x[0] * (1 + (R() - 0.5) * o), x[1] * (1 + (R() - 0.5) * 0.12), x[2] * (1 + (R() - 0.5) * 0.35)]; }); }
  var A = { tik: [[690, 0.06, 0.8], [1420, 0.05, 1], [2310, 0.034, 0.75], [3650, 0.02, 0.35]], tok: [[430, 0.11, 0.8], [860, 0.085, 1], [1390, 0.055, 0.7], [2250, 0.034, 0.4]],
    levha: [[285, 0.16, 0.5], [520, 0.13, 1], [940, 0.09, 0.8], [1610, 0.05, 0.4]], boguk: [[360, 0.05, 0.8], [610, 0.04, 1], [980, 0.024, 0.45]] };
  function M(f, sure, sert) { return [[f, sure, 1], [f * 1.006, sure * 0.9, 0.5], [f * 2.76, sure * 0.55, 0.55 * sert], [f * 5.4, sure * 0.28, 0.3 * sert], [f * 8.93, sure * 0.14, 0.16 * sert]]; }
  function vur(o, sr, R, t, kip, ms, puruz, g) { var u = dolu(sr, o.length / sr); darbe(u, sr, R, t, ms, g, puruz); rezonans(o, sr, u, sapt(R, kip, 0.03), 1); }
  function ip(o, sr, R, t, sure, g, yon) { // gerilen ip: sıklaşan küçük kopuşlar; yon < 0 ise gevşer
    var u = dolu(sr, o.length / sr), x = 0;
    while (x < 1) { var k = yon < 0 ? 1 - x : x; darbe(u, sr, R, t + x * sure, 0.9, g * (0.25 + 0.75 * Math.sin(Math.PI * Math.min(1, 0.15 + x))) * (0.5 + R() * 0.7), 1.5); x += (0.0125 - 0.0075 * k) * (0.7 + R() * 0.6) / sure; }
    [[520, 0.02, 0.8], [870, 0.016, 1], [1480, 0.011, 0.8], [2300, 0.008, 0.45]].forEach(function (k) { rezonans(o, sr, u, [k], 0.6); });
  }
  // ad → [süre, çizim, ölçü, çarpan]; ölçü: bugünkü dokun ('d') ya da dokunAna ('a') ile aynı yükseklik × çarpan
  var SES = {
    levha: [0.12, function (o, s, R) { vur(o, s, R, 0, A.tik, 1.1, 0.8, 1); }, 'd', 1],
    birincil: [0.3, function (o, s, R) { vur(o, s, R, 0, A.tok, 1.8, 0.7, 1); vur(o, s, R, 0.004, A.levha, 2.6, 0.3, 0.7); ip(o, s, R, 0.05, 0.13, 0.16, 1); }, 'a', 1],
    halka: [0.4, function (o, s, R) { vur(o, s, R, 0, M(1980, 0.3, 0.7), 0.5, 0.35, 1); }, 'd', 0.95],
    ac: [0.42, function (o, s, R) { ip(o, s, R, 0, 0.065, 0.16, 1); vur(o, s, R, 0.075, M(1760, 0.3, 0.7), 0.6, 0.4, 1); }, 'd', 1], // ip gerilir, kanca halkaya oturur
    kapa: [0.22, function (o, s, R) { vur(o, s, R, 0, M(1760, 0.05, 0.5), 0.8, 0.4, 0.45); vur(o, s, R, 0.07, A.tok, 2, 0.5, 1); }, 'd', 0.9], // halkadan çıkar, levhaya düşer
    pencereIp: [0.24, function (o, s, R) { ip(o, s, R, 0, 0.19, 0.5, 1); }, 'd', 0.6],
    pencereTok: [0.26, function (o, s, R) { vur(o, s, R, 0, A.levha, 2.8, 0.5, 1); vur(o, s, R, 0.045, A.tok, 2, 0.4, 0.3); }, 'a', 1],
    pencereKapa: [0.18, function (o, s, R) { ip(o, s, R, 0, 0.09, 0.4, -1); vur(o, s, R, 0.004, A.tik, 1.6, 0.4, 0.6); }, 'd', 0.8],
    satin: [0.6, function (o, s, R) { vur(o, s, R, 0, A.tok, 1.8, 0.6, 1); vur(o, s, R, 0.1, M(1568, 0.3, 0.45), 0.6, 0.3, 0.6); vur(o, s, R, 0.19, M(2093, 0.36, 0.4), 0.6, 0.3, 0.75); }, 'a', 1.1],
    kusan: [0.36, function (o, s, R) { vur(o, s, R, 0, M(2200, 0.04, 0.7), 0.5, 0.5, 0.45); vur(o, s, R, 0.05, M(1320, 0.2, 0.6), 0.7, 0.4, 0.7); vur(o, s, R, 0.055, A.tok, 1.8, 0.5, 0.7); }, 'a', 1],
    say: [0.08, function (o, s, R) { vur(o, s, R, 0, M(2640, 0.045, 0.5), 0.5, 0.4, 1); }, 'd', 0.5],
    sekme: [0.09, function (o, s, R) { vur(o, s, R, 0, A.tik.map(function (k) { return [k[0] * 1.15, k[1] * 0.8, k[2]]; }), 1.3, 0.5, 1); }, 'd', 0.8],
    tik: [0.2, function (o, s, R) { ip(o, s, R, 0, 0.05, 0.22, 1); vur(o, s, R, 0.06, M(2640, 0.12, 0.45), 0.5, 0.3, 0.8); }, 'd', 0.8],
    kilitli: [0.12, function (o, s, R) { vur(o, s, R, 0, A.boguk, 5, 0.25, 1); vur(o, s, R, 0.055, A.boguk, 5, 0.2, 0.7); }, 'd', 0.9],
    tehlike: [0.12, function (o, s, R) { vur(o, s, R, 0, A.boguk.map(function (k) { return [k[0] * 0.86, k[1] * 1.3, k[2]]; }), 6, 0.2, 1); }, 'd', 0.9] }; // sil, çık: tek boğuk vuruş, çınlama yok
  function duzey(x, sr) { // A ağırlığı ve 100 ms toplama: kulağın kısa sesi duyuşuna yakın
    var y = Float32Array.from(x);
    [20.6, 20.6, 107.7, 737.9].forEach(function (f) { var a = Math.exp(-2 * Math.PI * f / sr), p = 0, q = 0; for (var i = 0; i < y.length; i++) { var v = y[i]; q = a * (q + v - p); p = v; y[i] = q; } });
    [12194, 12194].forEach(function (f) { var a = 1 - Math.exp(-2 * Math.PI * Math.min(f, sr * 0.4) / sr), q = 0; for (var i = 0; i < y.length; i++) { q += a * (y[i] - q); y[i] = q; } });
    var e = 0, enc = 0, k = Math.exp(-1 / (0.1 * sr)); for (var i = 0; i < y.length; i++) { e = e * k + y[i] * y[i] / (0.1 * sr); if (e > enc) enc = e; } return Math.sqrt(enc);
  }
  function eski(ad, sr) { // js/game.js SFX.dokun ve dokunAna: yalnız ölçü için
    var o = dolu(sr, 0.12), f = function (t, f0, f1, sn, g, ucgen) { for (var i = 0, faz = 0, n = Math.round(sn * sr); i < n; i++) { var q = i / n; faz += f0 * Math.pow(f1 / f0, q) / sr; var z = faz % 1; o[Math.round(t * sr) + i] += g * Math.pow(0.0001 / g, q) * (ucgen ? 1 - 4 * Math.abs(z - 0.5) : Math.sin(2 * Math.PI * faz)); } };
    if (ad === 'a') { f(0, 520, 880, 0.07, 0.05, true); f(0.035, 1040, 1040, 0.06, 0.03, false); } else f(0, 1180, 1500, 0.045, 0.035, true); return o;
  }
  var OLCU = {};
  function uret(ad, sr, tohum) {
    var t = SES[ad], o = dolu(sr, t[0]), R = rasgele(7919 * (tohum + 1) + ad.length * 131), i, n = Math.round(0.008 * sr); t[1](o, sr, R);
    for (var tur = 0; tur < 2; tur++) for (var k0 = Math.exp(-2 * Math.PI * 240 / sr), p = 0, q = 0, j = 0; j < o.length; j++) { var v = o[j]; q = k0 * (q + v - p); p = v; o[j] = q; } // telefon hoparlörünün veremediği pesi at
    for (i = 0; i < n; i++) o[o.length - 1 - i] *= i / n; // sonda çıt olmasın
    var h = OLCU[sr] || (OLCU[sr] = { d: duzey(eski('d', sr), sr), a: duzey(eski('a', sr), sr) }), g = h[t[2]] * t[3] / (duzey(o, sr) || 1), tepe = 0;
    for (i = 0; i < o.length; i++) { o[i] *= g; tepe = Math.max(tepe, Math.abs(o[i])); }
    if (tepe > 0.2) for (i = 0; i < o.length; i++) o[i] *= 0.2 / tepe;
    return o;
  }
  // ---------- düğmenin rolü: yazıdan değil, data-rol'den, sınıftan ve erişilebilirlik rolünden ----------
  function rol(b, ana) {
    var v = b.getAttribute('data-rol'); if (v) return v;
    if (b.matches('.anahtar, [role="switch"]')) return 'anahtar';
    if (b.disabled || b.getAttribute('aria-disabled') === 'true' || b.matches('.oz-kilit, .kilitli:not(.k3-kart):not(.g-kart), .ps-od:not(.al):not(.alindi)')) return 'kilitli'; // kilitli ürün kartı açılıp bakılabilir: levha
    if (b.matches('[data-eylem="kusan"], [data-eylem="cikar"]')) return 'sonuc';
    if (b.matches('.tk-tehlike, .hs-tehlike, .hs-sil')) return 'tehlike';
    if (b.matches('.tk-sekmeler button, [role="tab"]')) return 'sekme';
    if (b.matches('[role="radio"], [role="option"], .dil-sec')) return 'tik';
    if (b.matches('.tk-kapat, .ps-geri, .tk-yenile, .pr-duzenle, .e-mdl, .cark-btn, .hr-halka, #altMenu button')) return 'halka';
    if (b.matches('.e-vs')) return 'levha'; // Kapışma: ana ekranda ikincil, tek birincil OYNA
    return ana || b.matches('.tk-birincil, .ana, .tk-kucuk, .g-al, .pa-al, .ps-od.al, #kapSeritSiradan, #yarisBasla, #hrDon') ? 'birincil' : 'levha';
  }
  if (typeof module !== 'undefined' && module.exports) { module.exports = { SES: SES, uret: uret, duzey: duzey, eski: eski, rol: rol, EFEKT: EFEKT, Calici: Calici }; return; }

  // ---------- çalma ----------
  // o: { kap() oyunun ses kabı (ses kapalıysa null), simdi() }. Aynı ses 40 ms içinde yeniden çalmaz, öncekini 15 ms'de susturur.
  // Kap askıdaysa (ilk dokunuş, arama, arka plan) istekler topluca patlamasın: kap açılınca yalnız son dokunuşun sesleri çalar, yarım saniyeyi geçen atılır.
  function Calici(o) {
    var T = this, depo = {}, son = {}, sayac = 0, kuyruk = [], ORNEK = 44100; T.calinan = [];
    function veri(ad, n) { var k = ad + n; return depo[k] || (depo[k] = { v: uret(ad, ORNEK, n) }); }
    T.hazirla = function () { for (var n = 0; n < 3; n++) for (var ad in SES) if (!depo[ad + n]) { veri(ad, n); return true; } return false; }; // her çağrıda bir örnek
    T.cal = function (ad, gec, perde) {
      var a = o.kap(); if (!a) return; if (a.state === 'running') { cal(a, ad, gec, perde); return; }
      var z = o.simdi(), v = a.resume && a.resume(); kuyruk = kuyruk.filter(function (k) { return z - k[3] < 60; }).concat([[ad, gec, perde, z]]);
      if (v && v.then) v.then(function () { if (a.state !== 'running') return; var K = kuyruk; kuyruk = []; if (o.kap()) K.forEach(function (k) { if (o.simdi() - k[3] < 500) cal(a, k[0], k[1], k[2]); }); }, function () {});
    };
    function cal(a, ad, gec, perde) {
      var t = a.currentTime + (gec || 0) / 1000, e = son[ad], d = veri(ad, sayac++ % 3), s = a.createBufferSource(), g = a.createGain();
      if (ad !== 'say' && e) { if (Math.abs(t - e.t) < 0.04) return; T.sus(ad, t); }
      if (!d.t) { d.t = a.createBuffer(1, d.v.length, ORNEK); d.t.getChannelData(0).set(d.v); }
      s.buffer = d.t; s.playbackRate.value = (1 + (Math.random() - 0.5) * 0.08) * (perde || 1); s.connect(g); g.connect(a.destination); s.start(t); son[ad] = { s: s, g: g, t: t };
      T.calinan.push(ad); if (T.calinan.length > 40) T.calinan.shift();
    }
    T.sus = function (ad, t) { var e = son[ad]; if (!e) return; delete son[ad]; try { if (t == null) t = 0; e.g.gain.setTargetAtTime(0, t, 0.005); e.s.stop(t ? t + 0.03 : 0); } catch (x) {} };
    T.sifirla = function () { kuyruk = []; Object.keys(son).forEach(function (k) { T.sus(k); }); };
  }

  var TK = kok.KuyuTakim, G = kok.KuyuGame; if (!TK || !TK.ACIK || !kok.KuyuScreens || !G) return;
  var $ = function (id) { return document.getElementById(id); }, H = document.documentElement, IK = kok.KuyuIkon, mq = kok.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var C = new Calici({ kap: function () { return document.hidden ? null : G.sesYolu(); }, simdi: Date.now }), VAR = {};
  EFEKT.forEach(function (e) { VAR[e] = 1; H.classList.add('th-' + e); }); // css/takim.css yalnız th-inis'i okur
  [['urunAl', 'sonuc'], ['kutuGiy', 'sonuc'], ['kolGiy', 'sonuc'], ['istatSifirla', 'tehlike']].forEach(function (x) { var e = $(x[0]); if (e) e.setAttribute('data-rol', x[1]); }); // sonuc: sesi basış değil, olan şey verir (alındı, kuşanıldı)
  document.body.insertAdjacentHTML('beforeend', '<div id="thKat" aria-hidden="true"></div>'); var KAT = $('thKat');
  function az() { return mq.matches; }
  function kosuda(b) { return !$('oyunEkrani').hidden && (!b || !b.closest('.katman, .kart, .kap-perde')); }

  // ---------- efekt araçları ----------
  var YUMUSAK = 'cubic-bezier(.2, .7, .3, 1)';
  function oynat(e, K, ms, o) { if (!e || !e.animate) return null; o = o || {}; return e.animate(K, { duration: ms, delay: o.gec || 0, easing: o.egri || 'linear', fill: 'backwards', composite: o.ekle ? 'add' : 'replace' }); }
  function solma(e, ms) { return oynat(e, [{ opacity: 0.55 }, { opacity: 1 }], ms || 180); }
  function gorunur(e) { return !!e && e.isConnected && e.offsetWidth > 0; }
  function kutu(e) { var q = e.getBoundingClientRect(); return { x: q.left, y: q.top, w: q.width, h: q.height }; }
  function parla(e, sinif, ms, gec) { // e'nin içinde bir kez yanıp sönen ışık; bitince iz kalmaz
    var s = document.createElement('i'), a; s.className = 'th-isik ' + (sinif || ''); s.setAttribute('aria-hidden', 'true'); if (sinif) e.classList.add('th-yer'); e.appendChild(s);
    a = oynat(s, [{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 0 }], ms, { gec: gec }); setTimeout(function () { s.remove(); }, a ? ms + (gec || 0) + 20 : 0);
  }
  function leke(sinif, q, ms, gec) { // ekranın üstünde, q kutusunda bir kez yanan ışık (sayfanın düzenine dokunmaz)
    var s = document.createElement('i'), a; s.className = sinif; s.style.cssText = 'left:' + q.x + 'px;top:' + q.y + 'px;width:' + q.w + 'px;height:' + q.h + 'px'; KAT.appendChild(s);
    a = oynat(s, [{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 0 }], ms, { gec: gec }); setTimeout(function () { s.remove(); }, a ? ms + (gec || 0) + 20 : 0);
  }
  function nabiz(e) { if (!VAR.nabiz || !gorunur(e)) return; if (az()) { solma(e, 250); return; } var q = kutu(e), r = Math.min(280, Math.max(q.w, q.h) * 1.2); leke('th-nabiz', { x: q.x + (q.w - r) / 2, y: q.y + (q.h - r) / 2, w: r, h: r }, 300); }
  function olmaz(e) { if (!VAR.olmaz) return; if (az()) solma(e, 200); else oynat(e, [0, -5, 5, -4, 4, 0].map(function (x) { return { transform: 'translateX(' + x + 'px)' }; }), 260, { ekle: true }); }
  function cizTik(v) { // tik soldan sağa açılır; bitince sarmalayan öğeler kalkar
    if (!VAR.tik || !v || !v.parentNode) return; if (az()) { solma(v.parentNode); return; } var w = v.getBoundingClientRect().width || 24, d = document.createElement('span'), i = document.createElement('span'); d.className = 'th-sil'; v.parentNode.insertBefore(d, v); d.appendChild(i); i.appendChild(v);
    oynat(d, [{ transform: 'translateX(' + -w + 'px)' }, { transform: 'none' }], 220, { egri: YUMUSAK }); oynat(i, [{ transform: 'translateX(' + w + 'px)' }, { transform: 'none' }], 220, { egri: YUMUSAK });
    setTimeout(function () { if (d.parentNode) d.parentNode.replaceChild(v, d); }, 240);
  }
  // ---------- uçuş: aynı anda bir tane; sayacın son değeri her zaman kayıttan okunur ----------
  var UCUS = null, SIRA = function () {};
  // uçuş sürerken sayfaya öğe girip çıkmaz (varan parça kendiliğinden görünmez) ve sayaç yalnız metin düğümünü değiştirir: her karede bütün sayfanın stili yeniden hesaplanmasın
  function yazSay(h, m) { var t = h.firstChild; if (t && t.nodeType === 3 && !t.nextSibling) t.data = m; else h.textContent = m; return m; }
  function bic(h, n) { return /^toplam/.test(h.id) ? window.KuyuDil.kisa(n) : String(n); } // ana ekran üst satırı kısa yazar (js/screens.js → kisaSayi)
  function sayaclar(tur) { return tur === 'altin' ? { ids: ['toplamAltin'], n: function () { return G.altin().bakiye; } } : { ids: ['toplamAtes', 'dolapBakiye'], n: function () { return G.cuzdan().ates; } }; }
  function ucusBitir() { // sırayla ya da yarıda: sayaç gerçek bakiyeyi gösterir, uçanlar kalkar, bekleyen pencere açılır
    var u = UCUS; if (!u) return; UCUS = null; u.z.forEach(clearTimeout); u.e.forEach(function (e) { e.remove(); }); if (u.say) yazSay(u.say, bic(u.say, u.oku())); if (u.bitti) u.bitti(); SIRA();
  }
  function ucur(p, q, n, ikon, u) { // p'den q'ya n parça; biri 300 ms, 45 ms arayla (10 parça 0,7 sn)
    ucusBitir(); u.z = []; u.e = []; UCUS = u;
    var kalip = document.createElement('i'), F = document.createDocumentFragment(); kalip.className = 'th-ucan'; kalip.innerHTML = IK.e(ikon, 24); for (var j = 0; j < n; j++) u.e.push(F.appendChild(kalip.cloneNode(true))); KAT.appendChild(F); // simge bir kez kurulur
    for (var i = 0; i < n; i++) (function (i) {
      var e = u.e[i], s = (i % 2 ? 1 : -1) * (14 + 6 * (i % 3)), x = (p[0] + q[0]) / 2 + s, y = (p[1] + q[1]) / 2, t = function (x, y) { return 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)'; };
      oynat(e, [{ transform: t(p[0], p[1]), opacity: 0 }, { transform: t(p[0] + (x - p[0]) * 0.4, p[1] + (y - p[1]) * 0.35), opacity: 1, offset: 0.2 }, { transform: t(x, y), opacity: 1, offset: 0.55 }, { transform: t(q[0], q[1]), opacity: 0.9 }], 300, { gec: i * 45, egri: 'ease-in' });
      u.z.push(setTimeout(function () { if (u.her) u.her(i); if (i === n - 1) ucusBitir(); }, 300 + i * 45));
    })(i);
  }
  function orta(e) { var q = e.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; }

  // ---------- olaylar (js/screens.js çağırır; ödülü ve alımı orası yapar, burası yalnız gösterir) ----------
  var OLAY = {
    // { ates | altin: miktar, el: nereden, tik: çizilecek işaret }: kayıt çoktan yazıldı
    odul: function (x) {
      var tur = x.ates ? 'ates' : 'altin', n = x.ates || x.altin || 0, S = sayaclar(tur), h = S.ids.map($).filter(gorunur)[0], p = gorunur(x.el) ? orta(x.el) : null;
      if (x.tik) cizTik(x.tik); if (!h || !n || !VAR.ucus || az() || !p) { G.sfx.firefly(); if (h && n) { h.textContent = bic(h, S.n()); if (az()) solma(h.parentNode); } return; }
      var son = S.n(), ilk = son - n, k = Math.min(10, n), yazdi = null, q = orta(h);
      ucur(p, q, k, tur, { say: h, oku: S.n, her: function (i) { if (yazdi !== null && h.textContent !== yazdi) return; yazdi = yazSay(h, bic(h, Math.round(ilk + n * (i + 1) / k))); C.cal('say', 0, 1 + i * 0.025); } }); // başkası yazdıysa sayaca karışma
      Promise.resolve().then(function () { if (UCUS && UCUS.say === h) yazdi = yazSay(h, bic(h, ilk)); }); setTimeout(function () { G.sfx.firefly(); }, 290);
    },
    satin: function () { // bakiyeden ürüne
      var b = [].slice.call(document.querySelectorAll('#tkUrun .tk-para')).pop(), h = $('urunOnizleme'); C.cal('satin');
      if (!VAR.ucus || az() || !gorunur(b) || !gorunur(h)) { nabiz(h); return; } ucur(orta(b), orta(h), 6, 'ates', { bitti: function () { nabiz(h); } });
    },
    kusan: function (x) { C.cal('kusan'); if (x && x.el) nabiz(x.el); },
    cikar: function () { C.cal('kapa'); } };
  // ---------- çubuk: bu oturumda son görülenden doluysa ucu bir kez yanar ----------
  var CUBUK = {}, cubukT = 0;
  function cubukBak() {
    [].forEach.call(document.querySelectorAll('.tk-cubuk > i, .ps-cubuk > i, .isik-cubuk > i, .kap-cubuk > i'), function (i) {
      if (!gorunur(i.parentNode)) return; var y = i.closest('[id]'), k = y ? y.id : '', v = parseFloat(i.style.width) || 0, e = CUBUK[k]; if (y && y.querySelectorAll('.tk-cubuk, .ps-cubuk, .isik-cubuk, .kap-cubuk').length > 1) return; CUBUK[k] = v; // liste satırlarının kimliği yok: karışmasın
      if (e === undefined || v <= e || !VAR.kor) return; var q = i.getBoundingClientRect(); if (q.top < 0 || q.bottom > innerHeight) return;
      C.cal('say'); if (az()) solma(i.parentNode); else leke('th-kor', { x: q.right - 17, y: q.top + q.height / 2 - 17, w: 34, h: 34 }, 300);
    });
  }

  var acik = 0, basla = null, ACIK_T = 0;
  TK.his = {
    rol: rol, calici: C, nabiz: nabiz, ucuyor: function () { return !!UCUS; }, bitir: ucusBitir,
    sira: function (f) { SIRA = f; }, // uçuş bitince bekleyen pencere ve bildirim (js/sira.js)
    olay: function (ad, x) { OLAY[ad](x || {}); return true; },
    // js/game.js dokunus: basış anının sesi. false: eski ses çalsın (koşudaki duraklat düğmesi)
    dokun: function (b, ana) {
      if (kosuda(b)) return false; var r = b ? rol(b, ana) : 'birincil'; if (r === 'anahtar' || r === 'sonuc') return true; // sesi tıklamanın sonucu verir
      var alt = !!b && b.matches('#altMenu button'); if (alt && r === 'halka' && b.getAttribute('aria-current') === 'page' && !(b.matches('.oyna-sekme') && !b.matches('.ana .oyna-sekme'))) return true; // zaten bu sayfada: sessiz
      C.cal(r); if (r === 'halka' && !alt && VAR.isik) { if (az()) solma(b); else { var hk = b.querySelector('.e-daire') || b; if (getComputedStyle(hk).position !== 'static') parla(hk, '', 260); } }
      if (r === 'kilitli' && b.matches('.oz-kilit')) olmaz(b); return true;
    },
    // js/takim.js: pencere yığına girdi / çıktı. Koşu ekranı açıkken sessiz
    pencere: function (k, ac) {
      if (kosuda()) return; if (ac) { ACIK_T = Date.now(); acik++; if (az() || !VAR.inis) C.cal('pencereTok'); else { C.cal('pencereIp', 20); C.cal('pencereTok', 245); } setTimeout(cubukBak, 420); return; }
      acik = Math.max(0, acik - 1); C.sus('pencereTok'); setTimeout(function () { if (Date.now() - ACIK_T > 40) C.cal('pencereKapa'); }, 0); // yerine hemen yenisi açıldıysa yalnız açılış duyulur
    },
    sayfa: function () { clearTimeout(cubukT); cubukT = setTimeout(cubukBak, 450); } };

  // ---------- dokunuşlar ----------
  // kilitli (etkisiz) düğme: tıklama olayı gelmez; parmak yerinde kalkınca "olmaz". Düğme bırakılınca bir kez yaylanır
  function kapali(b) { return b.disabled || b.getAttribute('aria-disabled') === 'true'; }
  addEventListener('pointerdown', function (e) { var b = e.isPrimary && !(e.button > 0) && e.target.closest ? e.target.closest('button, [role="tab"]') : null; basla = b && !kosuda(b) ? { b: b, x: e.clientX, y: e.clientY } : null; }, { capture: true, passive: true });
  addEventListener('pointerup', function (e) {
    var s = basla, b = s && s.b; basla = null; if (!s || !b.isConnected || Math.hypot(e.clientX - s.x, e.clientY - s.y) > 10) return;
    if (kapali(b)) { C.cal('kilitli'); if (G.titre) G.titre(6); olmaz(b); var p = document.querySelector('#urunKatman:not([hidden]) .tk-para.yetmez'); if (b.id === 'urunAl' && p && VAR.isik) { if (az()) solma(p); else parla(p, 'yan', 300); } return; }
    if (VAR.otur && !az() && b.matches('.tk-birincil, .tk-ikincil, .tk-tehlike, .tk-serit button') && !b.closest('#oyunEkrani')) oynat(b, [{ transform: 'translateY(3px)' }, { transform: 'translateY(-2px)', offset: 0.45 }, { transform: 'none' }], 200, { egri: YUMUSAK });
  }, { capture: true, passive: true });
  document.addEventListener('click', function (e) { // düğmenin kendi işi bittikten sonra
    var a = e.target.closest ? e.target.closest('.anahtar, [role="switch"]') : null, s = e.target.closest ? e.target.closest('#altMenu button') : null;
    if (a && !kapali(a) && !kosuda(a)) { var ac = a.getAttribute('aria-checked') === 'true', tus = a.closest('.tk-tus'); C.cal(ac ? 'ac' : 'kapa', ac && !az() ? 60 : 0); if (!VAR.isik) return; if (az()) solma(a); else if (ac) { var q = kutu(a); leke('th-isik', tus ? q : { x: q.x + q.w - 38, y: q.y + q.h / 2 - 18, w: 36, h: 36 }, 280, 150); } }
    if (s && VAR.sekme && s.getAttribute('aria-current') === 'page') { var ik = s.querySelector('.am-ik'); if (!ik) return; if (az()) solma(ik); else parla(ik, 'sekme', 280); }
  });
  document.addEventListener('visibilitychange', function () { if (document.hidden) { C.sifirla(); ucusBitir(); } });
  addEventListener('pagehide', ucusBitir);
  // örnekler boş zamanda, birer birer; koşuda hesap yok
  (function sonraki() { var is = function (d) { if (!$('oyunEkrani').hidden || (d && d.timeRemaining && d.timeRemaining() < 8 && !d.didTimeout)) { setTimeout(sonraki, 1500); return; } if (C.hazirla()) setTimeout(sonraki, 60); }; if (kok.requestIdleCallback) kok.requestIdleCallback(is, { timeout: 4000 }); else setTimeout(is, 400); })();
})(typeof window !== 'undefined' ? window : this);
