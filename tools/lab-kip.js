/* Emülatör denemesi (Görev 108): yalnız deneme paketinde (tools/lab-paket.js koyar). Ekranları sırayla gezer, koşu kayıtlarını oynatır, bir Günlük koşu
   oynar, sonunda tek satır özet yazar. Kabuk (tools/lab-calis.sh) logcat'teki "LAB EKRAN" satırında görüntü alır.
   Eski WebView'de de çalışsın diye eski yazımla. */
(function () {
  'use strict';
  var HATA = [], BEKLE = 7000, $ = function (id) { return document.getElementById(id); };
  function yaz(m) { console.log('LAB ' + m); }
  function hata(m) { m = String(m).slice(0, 160); HATA.push(m); yaz('HATA ' + m); }
  window.addEventListener('error', function (e) { hata((e.message || 'yüklenemedi: ' + ((e.target && (e.target.src || e.target.href)) || '?')) + ' ' + (e.lineno || '')); }, true);
  window.addEventListener('unhandledrejection', function (e) { var m = e.reason && e.reason.message || e.reason; if (m !== 'lab') hata('söz: ' + m); });
  function sekme(id) { return function () { document.querySelector('#altMenu [data-sekme="' + id + '"]').click(); }; }
  function tik(id) { return function () { $(id).click(); }; }
  function yeni() { var b = $('yeniTamam'); if (b && b.getBoundingClientRect().width) b.click(); } // "Yeni" kartı oyunu bekletir; gizlemek yetmez, düğmesine basılır
  function kapat() { yeni(); [].forEach.call(document.querySelectorAll('.katman-ust'), function (k) { k.hidden = true; }); }
  function ana() { kapat(); KuyuGame.anaMenu ? KuyuGame.anaMenu() : sekme('ekAna')(); }
  var EKRAN = [['ana', function () { ana(); setTimeout(kapat, 1500); }], ['harita', tik('bolumHap')], ['yarisma', sekme('ekYarisma')], ['market', sekme('ekDolap')], ['koleksiyon', sekme('ekKoleksiyon')], ['profil', sekme('ekProfil')],
    ['gorevler', tik('anaGorevBtn')], ['ayarlar', tik('ayarBtn')], ['kosu', function () { KuyuGame.startLevel(20); setTimeout(yeni, 900); }]];
  function kayar(b) { for (b = b.parentElement; b && b !== document.body; b = b.parentElement) if (/auto|scroll/.test(getComputedStyle(b).overflowX)) return true; return false; } // yana kaydırılan şeridin içi taşma sayılmaz
  // sayfanın kenardan taşması ve ekran dışında kalan düğmeler
  function tasma() {
    var W = innerWidth, H = innerHeight, n = 0; if (document.documentElement.scrollWidth > W + 1) n++;
    [].forEach.call(document.querySelectorAll('button'), function (b) { var r = b.getBoundingClientRect(); if (r.width && r.bottom > 0 && r.top < H && (r.left < -1 || r.right > W + 1) && !kayar(b)) n++; }); return n;
  }
  function kayitlar(bitti) {
    var L = window.LAB_KOSU || [], i = 0, S = { B: [0, 0], T: [0, 0] }, M = Math.imul ? 0 : 1;
    (function sonraki() {
      if (i >= L.length) return bitti('kendi ' + S.B.join('/') + ' tarayici ' + S.T.join('/'));
      var o = L[i++], g = o.t.slice(2), d = KuyuGen.tahtaKuyu(o.t.charAt(0), g), b = KuyuKayit.kosuBak(o.k), P, q; S[o.h][1]++;
      if (o.t.charAt(0) === 'g' && KuyuEkonomi.gunBitisli(g)) d.bitisM = KuyuEkonomi.GUN_BITIS.metre;
      try { P = new KuyuKayit.KosuOynatici(KuyuEngine, d, b); while (!P.git(1e5)); q = P.sonuc(KuyuEkonomi);
        if (q.bitti && [q.puan, q.metre, q.adim, P.s.p.x, P.s.p.y].join() === o.s.join()) S[o.h][0]++; else yaz('FARK ' + o.t + ' ' + q.puan + '/' + o.s[0] + ' adım ' + q.adim + '/' + o.s[2]); } catch (e) { hata('kayıt ' + o.t + ' ' + e.message); }
      setTimeout(sonraki, 0);
    })();
  }
  function kosu(bitti) { // gerçek sayfada bir Günlük koşu: hazır bot dokunur; kare süresi yalnız bilgi, emülatörden akıcılık okunmaz
    var K = [], son = 0, bas = 0, ne = 0, t0 = Date.now(); KuyuGame.startDaily();
    (function basla() { yeni(); if (Date.now() - t0 < 5000) setTimeout(basla, 300); })();
    requestAnimationFrame(function kare(z) {
      if (son) K.push(z - son); son = z; var st = KuyuDebug.state(), s = st.sim, c = document.querySelector('#oyunEkrani canvas');
      if (Date.now() - t0 > 90000 || (s && s.status !== 'play' && Date.now() - t0 > 8000)) { K.sort(function (a, b) { return a - b; }); return bitti('kosu ' + (s ? s.status + ' ' + KuyuEngine.meters(s) + 'm' : 'yok') + ' kare ' + Math.round(K[K.length >> 1]) + '/' + Math.round(K[Math.floor(K.length * .95)]) + 'ms'); }
      requestAnimationFrame(kare); if (!s || s.status !== 'play' || !c || s.t < ne) return;
      var r = c.getBoundingClientRect(), ev = function (t, x) { c.dispatchEvent(new PointerEvent(t, { pointerId: 7, pointerType: 'touch', clientX: x, clientY: r.top + r.height * .7, bubbles: true, cancelable: true })); };
      if (bas) { ev('pointerup', 1); bas = 0; ne = s.t + .08; return; }
      var L = KuyuEngine.aim(s, .25), R = KuyuEngine.aim(s, .75), iyi = function (a) { return a.kind !== 'none' && !a.miss; }, sol = iyi(L) && iyi(R) ? L.y <= R.y : iyi(L);
      ev('pointerdown', r.left + (sol ? .25 : .75) * r.width); bas = 1; ne = s.t + .35;
    });
  }
  window.addEventListener('load', function () {
    var i = 0, T = 0, wv = (/Chrome\/([\d.]+)/.exec(navigator.userAgent) || [])[1] || '?', an = (/Android ([\d.]+)/.exec(navigator.userAgent) || [])[1] || '?';
    yaz('BASLA ' + innerWidth + 'x' + innerHeight + ' webview ' + wv + ' android ' + an);
    setTimeout(function don() {
      if (i >= EKRAN.length) { ana(); return kayitlar(function (k) { kosu(function (o) {
        var ozet = 'OZET android ' + an + ' webview ' + wv + ' ekran ' + innerWidth + 'x' + innerHeight + ' | hesap ' + k + ' | ' + o + ' | tasma ' + T + ' | hata ' + HATA.length;
        var d = document.createElement('div'); d.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:99999;background:#000;color:#fff;font:13px monospace;padding:40px 8px 8px'; d.textContent = ozet; document.body.appendChild(d); yaz(ozet); yaz('BITTI'); }); }); }
      var e = EKRAN[i++]; if (i > 1) try { ana(); } catch (x) { hata('ana ' + x.message); }
      setTimeout(function () { try { kapat(); e[1](); } catch (x) { hata(e[0] + ' ' + x.message); }
        setTimeout(function () { var t = tasma(); T += t; yaz('EKRAN ' + e[0] + ' tasma ' + t); setTimeout(don, 4000); }, BEKLE - 4000); }, 600);
    }, 9000);
  });
})();
