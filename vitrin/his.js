/* Hoook! · Görev 69 Aşama 1 · dokunuş ve ses denemesi. Her efekt tek seferlik, 150–300 ms, yalnız transform ve opacity (Element.animate).
   Az harekette hepsi solmaya iner, uçan ateşböceği yoktur. Yavaş (0,25×) hareketi yavaşlatır; sesin kendisi gerçek hızda, vuruş anı görüntüyle birlikte. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); }, SES = new window.HisSes.Calici(), Q = new URLSearchParams(location.search), kok = $('his'), IK = window.KuyuIkon;
  var hiz = Q.get('hiz') === '0.25' ? 0.25 : 1, az = Q.get('hareket') === 'az' || (Q.get('hareket') !== 'tam' && !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)), tit = true, bekleyen = {};
  var NOT = { a: 'Seçilmedi. Ahşap: her şey tahta ve ip. Kuru, kısa, sakin.', b: 'Seçilmedi. Metal: her şey halka ve sac. Parlak, hafif çınlar.', c: 'Seçilen takım (Törehan 24/12), oyunda ?takim=1 ile. Karışık: her nesne kendi malzemesi. Levha ve pencere ahşap, halka, kanca ve sayaç metal.', eski: 'Bugünkü oyunun sesleri, karşılaştırman için. Kilitli düğme, pencere ipi ve sayaç bugün sessiz.' };
  var YUMUSAK = 'cubic-bezier(.2, .7, .3, 1)', INIS = 'cubic-bezier(.3, .1, .35, 1)', KALKIS = 'cubic-bezier(.5, 0, .8, .5)';
  document.querySelectorAll('[data-ik]').forEach(function (e) { e.innerHTML = IK.e(e.dataset.ik, 24) || IK.svg(e.dataset.ik); });

  // ---------- araçlar ----------
  function oynat(e, kareler, ms, o) { o = o || {}; if (!e.animate) return null; (e._an || []).forEach(function (a) { if (a._ad === (o.ad || '')) a.cancel(); });
    var a = e.animate(kareler, { duration: ms / hiz, delay: (o.gec || 0) / hiz, easing: o.egri || 'linear', fill: 'backwards' }); a._ad = o.ad || ''; e._an = (e._an || []).filter(function (x) { return x.playState === 'running'; }).concat(a); return a; }
  function solma(e, ms) { return oynat(e, [{ opacity: 0.55 }, { opacity: 1 }], ms || 180, { ad: 'solma' }); }
  function parla(e, ms, gec) { return oynat(e, [{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 0 }], ms, { gec: gec, ad: 'parla' }); }
  function sonra(ad, f, ms) { clearTimeout(bekleyen[ad]); bekleyen[ad] = setTimeout(f, ms / hiz); }
  function cal(ad, ms, perde) { SES.cal(ad, (ms || 0) / 1000 / hiz, perde); }
  function titre(n) { if (tit && navigator.vibrate) navigator.vibrate(n); }
  function orta(e) { var q = e.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; }
  // ateşböcekleri a'dan b'ye uçar; her biri 300 ms, 45 ms arayla. her(i) varışta, bitti() sonuncusunda. Az harekette uçuş yok, sonuç hemen
  function ucur(a, b, n, her, bitti) {
    if (az) { for (var k = 0; k < n; k++) her(k, true); bitti(); return; }
    var p = orta(a), q = orta(b); for (var i = 0; i < n; i++) (function (i) {
      var e = document.createElement('span'), s = (i % 2 ? 1 : -1) * (14 + 6 * (i % 3)), x = (p[0] + q[0]) / 2 + s, y = (p[1] + q[1]) / 2; e.className = 'his-ucan'; e.setAttribute('aria-hidden', 'true'); e.innerHTML = IK.e('ates', 24); document.body.appendChild(e);
      var t = function (x, y) { return 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)'; };
      oynat(e, [{ transform: t(p[0], p[1]), opacity: 0 }, { transform: t(p[0] + (x - p[0]) * 0.4, p[1] + (y - p[1]) * 0.35), opacity: 1, offset: 0.2 }, { transform: t(x, y), opacity: 1, offset: 0.55 }, { transform: t(q[0], q[1]), opacity: 0.9 }], 300, { gec: i * 45, egri: 'ease-in' });
      setTimeout(function () { e.remove(); her(i, false); if (i === n - 1) bitti(); }, (300 + i * 45) / hiz);
    })(i);
  }

  // ---------- basma: parmak inince çöker, kalkınca bir kez yaylanıp oturur ----------
  function bas(e, acik) { // e: ipiyle birlikte hareket eden parça; düğmenin kendi basılı yüzü takım stilinde (.bas)
    var b = e.matches('button') ? e : e.querySelector('button'); b.classList.toggle('bas', acik && !az); if (az) { if (acik) solma(b); return; }
    if (e === b) return; clearTimeout(e._bt); if (acik) { e.style.transition = 'transform ' + 80 / hiz + 'ms'; e.style.transform = 'translateY(3px)'; }
    else { e.style.transition = ''; e.style.transform = ''; oynat(e, [{ transform: 'translateY(3px)' }, { transform: 'translateY(-2px)', offset: 0.45 }, { transform: 'none' }], 200, { egri: YUMUSAK, ad: 'otur' }); }
  }
  function dugme(b, sar, is) { // gerçek parmak: iner, kalkar; ses ve iş tıklamada (oyundaki gibi)
    b.addEventListener('pointerdown', function () { bas(sar, true); }); ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (o) { b.addEventListener(o, function () { if (b._bas === false) return; if (b.classList.contains('bas') || (sar !== b && sar.style.transform)) bas(sar, false); }); });
    b.addEventListener('click', is); }
  function basTekrar(sar, is) { bas(sar, true); sonra('bas' + (sar.id || sar.className), function () { bas(sar, false); is(); }, 130); }
  // "olmaz": iki kısa sağa sola
  function olmaz(e) { if (az) solma(e, 200); else oynat(e, [0, -5, 5, -4, 4, 0].map(function (x) { return { transform: 'translateX(' + x + 'px)' }; }), 260, { ad: 'olmaz' }); }

  var levha = $('levhaBtn'), oyna = $('oynaBtn'), asma = function (b) { return b.closest('.his-asma'); };
  function isLevha() { cal('levha'); titre(6); } function isOyna() { cal('birincil'); titre(12); }
  dugme(levha, asma(levha), isLevha); dugme(oyna, asma(oyna), isOyna);
  var hb = $('halkaBtn'); function isHalka() { cal('halka'); titre(6); if (az) solma(hb); else parla(hb.querySelector('.his-isik'), 260); }
  hb.addEventListener('pointerdown', function () { if (!az) hb.style.transform = 'translateY(3px)'; }); ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (o) { hb.addEventListener(o, function () { hb.style.transform = ''; }); }); hb.addEventListener('click', isHalka);
  function isKilitli() { cal('kilitli'); titre(6); olmaz($('kilitliBtn')); } $('kilitliBtn').addEventListener('click', isKilitli);

  // ---------- kanca anahtarı ----------
  var an = $('anahtar'); function isAnahtar() { var a = an.getAttribute('aria-checked') !== 'true'; an.setAttribute('aria-checked', a); cal(a ? 'ac' : 'kapa', a && !az ? 60 : 0); titre(a ? 12 : 6); if (az) solma(an); else if (a) parla(an.parentNode.querySelector('.his-isik'), 280, 150); }
  an.addEventListener('click', isAnahtar);

  // ---------- pencere: iner, bir kez sallanır, durur ----------
  var pk = $('ornekPencere'), pkart = pk.querySelector('.kart'), acan = null, kapaniyor = false;
  function pencereAc() {
    clearTimeout(bekleyen.pencere); kapaniyor = false; if (pk.hidden) acan = document.activeElement; pk.hidden = false; kok.inert = true;
    if (az) { oynat(pk, [{ opacity: 0 }, { opacity: 1 }], 200, { ad: 'pencere' }); cal('pencereTok'); }
    else { var y = pkart.getBoundingClientRect().bottom + 30; oynat(pk, [{ opacity: 0 }, { opacity: 1 }], 160, { ad: 'pencere' });
      oynat(pkart, [{ transform: 'translateY(' + -y + 'px)' }, { transform: 'none' }], 260, { egri: INIS, ad: 'in' });
      oynat(pkart, [{ transform: 'none' }, { transform: 'rotate(1.1deg)', offset: 0.35 }, { transform: 'rotate(-.4deg)', offset: 0.75 }, { transform: 'none' }], 300, { gec: 260, egri: 'ease-in-out', ad: 'sal' }).effect.updateTiming({ fill: 'none' });
      cal('pencereIp', 20); cal('pencereTok', 245); }
    titre(6); $('ornekTamam').focus({ preventScroll: true });
  }
  function pencereKapa() {
    if (pk.hidden || kapaniyor) return; kapaniyor = true; cal('pencereKapa'); titre(6); var son = az ? 150 : 200;
    if (!az) { var y = pkart.getBoundingClientRect().bottom + 30, a = oynat(pkart, [{ transform: 'none' }, { transform: 'translateY(' + -y + 'px)' }], 200, { egri: KALKIS, ad: 'in' }); if (a) a.effect.updateTiming({ fill: 'both' }); }
    var s = oynat(pk, [{ opacity: 1 }, { opacity: 0 }], son, { ad: 'pencere', egri: 'ease-in' }); if (s) s.effect.updateTiming({ fill: 'both' });
    sonra('pencere', function () { pk.hidden = true; kapaniyor = false; [pk, pkart].forEach(function (e) { (e._an || []).forEach(function (a) { a.cancel(); }); }); kok.inert = false; if (acan && acan.focus) acan.focus({ preventScroll: true }); }, son);
  }
  $('pencereBtn').addEventListener('click', pencereAc); $('ornekTamam').addEventListener('click', pencereKapa); $('ornekKapat').addEventListener('click', pencereKapa); pk.addEventListener('click', function (e) { if (e.target === pk) pencereKapa(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') pencereKapa(); });

  // ---------- ürün: satın al, kuşan ----------
  var bak = 900, bakS = 900, hal = 'al', alB = $('alBtn'), bakB = $('bakiye').querySelector('b'), mesgul = false;
  function ciz() { var c = $('cizim'), o = Math.min(3, window.devicePixelRatio || 1), w = c.clientWidth || 300, h = 150; c.width = w * o; c.height = h * o; var x = c.getContext('2d'); x.scale(o, o); x.strokeStyle = '#efe2c4'; x.lineWidth = 3; x.beginPath(); x.moveTo(w / 2, 0); x.lineTo(w / 2, 40); x.stroke(); window.KuyuKarakter.ciz(x, w / 2, 78, 33, 1, { karakter: 'kibrit', atki: '#2fb3a6', govde: 'ozgun' }, { x: 0.2, y: -0.2 }); }
  function urunHal(h) { hal = h; $('hesap').hidden = h !== 'al'; $('durumSat').hidden = h === 'al'; $('durumHalka').className = 'tk-h ' + (h === 'kusanildi' ? 'altin' : 'bakir'); $('durumHalka').innerHTML = h === 'kusanildi' ? IK.e('kanca', 24) : '<svg class="ik" viewBox="0 0 24 24"><path d="M4.500 12.500l5 5L19.500 7" fill="none" stroke="#ffe28a" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    $('durumAd').textContent = h === 'kusanildi' ? 'Kuşanıldı' : 'Sende'; alB.textContent = h === 'al' ? 'SATIN AL' : h === 'sende' ? 'KUŞAN' : 'Baştan'; }
  function nabiz() { var n = document.querySelector('.his-nabiz'); if (az) solma($('cizim'), 250); else parla(n, 300); }
  function urunSifir() { bak = bakS = 900; bakB.textContent = 900; urunHal('al'); mesgul = false; }
  function isAl() {
    if (mesgul) return; if (hal === 'kusanildi') { cal('levha'); urunSifir(); return; }
    if (hal === 'sende') { cal('kusan'); titre(12); urunHal('kusanildi'); nabiz(); if (az) solma($('durumSat')); return; }
    mesgul = true; cal('satin'); titre(12); var n = 6, ilk = bak; bak -= 240;
    for (var i = 0; i < n && !az; i++) (function (i) { sonra('harca' + i, function () { bakS = Math.round(ilk - 240 * (i + 1) / n); bakB.textContent = bakS; }, 45 * i); })(i);
    ucur($('bakiye'), document.querySelector('.his-cizim'), n, function () {}, function () { bakB.textContent = bak; nabiz(); sonra('sende', function () { urunHal('sende'); mesgul = false; if (az) solma($('durumSat')); }, 220); });
  }
  alB.addEventListener('click', isAl);
  function isYetmez() { cal('kilitli'); titre(6); olmaz($('yetmezBtn')); if (az) solma($('azBakiye')); else parla($('azBakiye').querySelector('.his-yan'), 300); } $('yetmezBtn').addEventListener('click', isYetmez);

  // ---------- ödül ----------
  var say = 120, sayB = $('sayac').querySelector('b'), ucus = false;
  function isOdul() { // sayı, verilen miktarı ucusla birlikte sayar; ödülün kendisi oyunda dokunuşta verilir, uçuş yalnız gösterir
    if (ucus) return; ucus = true; if (say > 900) say = 120; var ilk = say, n = 10; say += 10; cal('birincil'); titre(12); cal('ates', az ? 60 : 290);
    ucur($('odulHalka'), $('sayac'), n, function (i, hemen) { if (hemen) return; sayB.textContent = ilk + i + 1; SES.cal('say', 0, 1 + i * 0.025); }, function () { sayB.textContent = say; ucus = false; if (az) solma($('sayac')); });
  }
  $('odulBtn').addEventListener('click', isOdul);

  // ---------- ikinci tur ----------
  var SEK = [['market', 'Market'], ['koleksiyon', 'Koleksiyon'], ['oyna', 'Oyna'], ['yarisma', 'Yarışma'], ['profil', 'Profil']], nav = $('nav'), sec = 2;
  nav.innerHTML = SEK.map(function (s, i) { return '<button type="button" role="tab" aria-selected="' + (i === sec) + '"><i></i>' + (IK.e(s[0], 26) || IK.svg(s[0])) + '<span>' + s[1] + '</span></button>'; }).join('');
  function isSekme(i) { sec = i; [].forEach.call(nav.children, function (b, k) { b.setAttribute('aria-selected', k === i); }); cal('sekme'); titre(6); var b = nav.children[i]; if (az) solma(b); else parla(b.querySelector('i'), 280); }
  nav.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) isSekme([].indexOf.call(nav.children, b)); });
  var yuz = 35; function isCubuk() { yuz = yuz >= 85 ? 35 : yuz + 25; var c = $('cubuk'), i = c.firstElementChild; i.style.width = yuz + '%'; var k = $('kor'), q = i.getBoundingClientRect(), p = c.parentNode.getBoundingClientRect(); k.style.left = q.right - p.left + 'px'; if (az) solma(c); else parla(k, 300); cal('say'); }
  function isTik() { var d = document.querySelector('.his-sil'), ic = d.firstElementChild; cal('tik'); titre(6); if (az) { solma(d); return; } oynat(d, [{ transform: 'translateX(-24px)' }, { transform: 'none' }], 220, { egri: YUMUSAK }); oynat(ic, [{ transform: 'translateX(24px)' }, { transform: 'none' }], 220, { egri: YUMUSAK }); }

  // ---------- "Tekrar" ----------
  var TEKRAR = { levha: function () { basTekrar(asma(levha), isLevha); }, birincil: function () { basTekrar(asma(oyna), isOyna); }, halka: isHalka, kilitli: isKilitli, anahtar: isAnahtar, pencere: function () { pencereAc(); sonra('tekrarP', function () { pencereKapa(); }, 1100); }, urun: function () { if (mesgul) return; if (hal !== 'sende') urunSifir(); isAl(); }, yetmez: isYetmez, odul: isOdul, sekme: function () { isSekme((sec + 1) % 5); }, cubuk: isCubuk, tik: isTik };
  document.querySelectorAll('section[data-bolum]').forEach(function (s) { var b = document.createElement('button'), ad = s.dataset.bolum; b.type = 'button'; b.className = 'his-tekrar'; b.textContent = 'Tekrar'; b.setAttribute('aria-label', 'Tekrar: ' + s.querySelector('h2').textContent); b.addEventListener('click', TEKRAR[ad]); s.querySelector('h2').insertAdjacentElement('afterend', b); });

  // ---------- üst çubuk ----------
  function setSec(s, ses) { SES.sifirla(); SES.takim = s; [].forEach.call($('setler').children, function (b) { var a = b.dataset.set === s; b.setAttribute('aria-checked', a); b.tabIndex = a ? 0 : -1; }); $('setNot').textContent = NOT[s]; if (ses) { SES.uyan(); cal('birincil'); setTimeout(function () { SES.hazirla(); }, 350); } }
  $('setler').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) setSec(b.dataset.set, true); });
  $('setler').addEventListener('keydown', function (e) { var y = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key], L = $('setler').children; if (!y) return; e.preventDefault(); var i = ([].indexOf.call(L, document.activeElement) + y + L.length) % L.length; L[i].focus(); setSec(L[i].dataset.set, true); });
  function yaz() { $('hizBtn').setAttribute('aria-pressed', hiz !== 1); $('hizBtn').textContent = hiz === 1 ? 'Hız 1x' : 'Hız 0,25x'; $('azBtn').setAttribute('aria-pressed', az); $('sesBtn').setAttribute('aria-pressed', SES.acik); $('titBtn').setAttribute('aria-pressed', tit); kok.classList.toggle('az', az); kok.classList.toggle('yavas', hiz !== 1); }
  $('hizBtn').addEventListener('click', function () { hiz = hiz === 1 ? 0.25 : 1; yaz(); }); $('azBtn').addEventListener('click', function () { az = !az; yaz(); });
  $('sesBtn').addEventListener('click', function () { SES.acik = !SES.acik; if (!SES.acik) SES.sifirla(); yaz(); cal('levha'); }); $('titBtn').addEventListener('click', function () { tit = !tit; yaz(); titre(6); });
  document.addEventListener('visibilitychange', function () { if (document.hidden) SES.sifirla(); });
  urunSifir(); ciz(); yaz(); setSec({ a: 1, b: 1, c: 1, eski: 1 }[Q.get('set')] ? Q.get('set') : 'c'); window.KuyuHis = { SES: SES, tekrar: TEKRAR };
})();
