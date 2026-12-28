/* Kuyu — ekran akışı: Funday Morning açılışı → (ilk açılışta) giriş → tanıtım → ana menü.
   Bölümler ve ayarlar sayfaları da burada. Oyunun kendisi js/game.js (window.KuyuGame). */
(function () {
  'use strict';
  var G = window.KuyuGame;
  var OD = window.KuyuOdul && window.KuyuOdul.ACIK ? window.KuyuOdul : null; // v0.99.118 (Görev 45, js/odul.js): yarışla kazanılan ödüller, yalnız ?yaris=2 açıkken
  var $ = function (id) { return document.getElementById(id); };
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // v0.99.177 (Görev 80): mağaza paketi (Capacitor); tarayıcıda hep false. Yalnız burada açılan her şey web'de sayfaya hiç eklenmez
  var PAKET = !!(window.KuyuPaket && window.KuyuPaket.yerel);
  var EKRANLAR = ['ekAcilis', 'ekDil', 'ekGiris', 'ekTanitim', 'ekAna', 'ekBolumler', 'ekAyarlar', 'ekProfil', 'ekGorevler', 'ekDolap', 'ekIstat', 'ekYarisma', 'ekKoleksiyon', 'ekHarita', 'ekPass'];
  var current = 'ekAcilis';
  var q = new URLSearchParams(location.search);
  var ONL = window.KuyuOnline;
  if (q.get('online') && ONL) ONL.ayarBaglanti(q.get('online')); // ?online=yerel: yerel sahte skor sunucusu; ?online=kapat (yalnız geliştirme makinesinde)
  var meydanLink = ONL && q.get('meydan') ? ONL.meydanCoz(q.get('meydan')) : null;
  // v0.99.42 arkadaş odası daveti: ?oda=K7QF (dil seçiminden sonra doğrudan odaya; js/arkadas.js)
  var deepLink = /^[A-Za-z0-9]{4}$/.test(q.get('oda') || '') ? { mode: 'oda', kod: q.get('oda') } : q.get('deneme') === 'yuzen' ? { mode: 'yuzen', n: /^[1-9]$/.test(q.get('d') || '') ? +q.get('d') : 1 } : q.get('deneme') === 'tasiyici' ? { mode: 'makara', n: /^[1-9]$/.test(q.get('d') || '') ? +q.get('d') : 1 } : q.get('deneme') === 'sarnic' ? { mode: 'imza', no: /^\d{3}$/.test(q.get('b') || '') ? +q.get('b') : 0 } : meydanLink ? { mode: 'meydan', m: meydanLink } : /^(yaris|otuz|su|cark)$/.test(q.get('kapisma') || '') ? { mode: 'kapisma', m: q.get('kapisma'), bot: /^[0-4]$/.test(q.get('bot') || '') ? +q.get('bot') : 1, tohum: /^\d+$/.test(q.get('tohum') || '') ? +q.get('tohum') : null } : q.get('mod') === 'gunluk' ? { mode: 'daily' } : q.get('mod') === 'haftalik' ? { mode: 'weekly' } : q.get('mod') === 'sonsuz' ? { mode: 'endless' } : q.get('bolum') ? { mode: 'level', n: parseInt(q.get('bolum'), 10) || 1 } : q.get('hikaye') ? { mode: 'hikaye', n: parseInt(q.get('hikaye'), 10) || 1 } : null;
  var save = function () { return G.save(); };
  function takim() { var T = window.KuyuTakim; return T && T.ACIK ? T : null; } // Askıda takımı, yalnız ?takim=1 (js/takim.js bu dosyadan sonra yüklenir)
  function his() { var T = takim(); return T && T.his || null; } // v0.99.160: takımın sesi ve dokunuşu (js/takim-his.js); yoksa bugünkü sesler
  var IK = window.KuyuIkon; // v0.90: çizilmiş SVG ikonlar (js/ikon.js), yazı simgeleri yerine
  function yildizTekrar(n) { var h = ''; for (var i = 0; i < n; i++) h += IK.svg('yildiz', '', 18); return h; }

  // v0.99.15: çeviri yardımcısı (js/dil.js; yoksa Türkçe, yer tutucular doldurulur)
  function yerKod() { return window.KuyuDil && window.KuyuDil.aktif() !== 'tr' ? 'en-US' : 'tr-TR'; }
  function zm(s) { // "3 sa 20 dk" gibi süreler (game.js kalanYazi) dile göre
    if (!window.KuyuDil || window.KuyuDil.aktif() === 'tr') return s;
    return String(s).replace(/(\d+) (gün|sa|dk|sn)(?![a-zçğıöşü])/g, function (m, n, b) { return tx('süre.' + b, { n: n }); });
  }
  function bolgeAd(n) { var a = G.bolgeAdi(n).split(' · '); return tx(a[0]) + (a[1] ? ' · ' + tx(a[1]) : ''); }
  function tx(s, v) { return window.KuyuDil ? window.KuyuDil.T(s, v) : (v ? s.replace(/\{(\w+)\}/g, function (m, k) { return v[k] != null ? v[k] : m; }) : s); }
  var SEKMELER = ['ekAna', 'ekBolumler', 'ekGorevler', 'ekDolap', 'ekProfil', 'ekAyarlar', 'ekIstat', 'ekYarisma', 'ekKoleksiyon', 'ekHarita', 'ekPass']; // v0.99.60: sezon şeridi

  // ---------- Kademeli açılış (v0.99.4, İstişare 8 P1·5, Törehan 29/11) ----------
  // Yeni oyuncu sistemlerle sırayla tanışır: Market 3., Görevler 5., Günlük ve Haftalık Kuyu 10., Kutu 12. bölüm geçilince açılır.
  // Kilitli giriş soluk görünür, köşesinde kilit; dokununca ne zaman açılacağı yazar. Açıldığı an ana ekranda duyurulur.
  // Mevcut kayıtlarda (ilerlemesi ya da bakiyesi olan) hepsi açık kalır: save.kademe = 'hepsi'.
  var ACILIS = [
    { id: 'market', n: 3, ad: 'Market', alt: 'Ateşböceklerinle görünüş al' },
    { id: 'gorev', n: 5, ad: 'Görevler', alt: 'Her gün üç görev, ödül ateşböceği' },
    { id: 'yarisma', n: 10, ad: 'Günlük ve Haftalık Kuyu', alt: 'Herkes aynı kuyuda yarışır' },
    { id: 'kutu', n: 12, ad: 'Kutu', alt: 'Market\'te, video ile açılır' },
    // v0.99.38 (İstişare 11, Törehan 06/12): sıradan Kapışma ve arkadaş odası ilk açılıştan herkese açık; eşik yalnız ranked'de
    // (36, aşağıda). Kendi duyuruları var (hediye kartı). Açılmamış girişler gizlenmez: gri, soluk, kilitli görünür.
    // Törehan 06/12: Ranked 36. bölümden sonra (Maden'in sonu); önceden açılmış kayıtta açık kalır (G.rankedAcik)
    { id: 'ranked', n: 36, ad: 'Ranked', alt: 'Altınla gir, kazanan alır', sessiz: true }
  ];
  function kademe() {
    var s = save();
    if (s.kademe == null) {
      var eski = Object.keys(s.best || {}).some(function (k) { return s.best[k] && s.best[k].done; }) || ((s.cuzdan && s.cuzdan.ates) || 0) > 0;
      s.kademe = eski ? 'hepsi' : 'yeni'; s.kademeGor = s.kademeGor || [];
      G.persist();
    }
    return s.kademe;
  }
  function acilisBul(id) { for (var i = 0; i < ACILIS.length; i++) if (ACILIS[i].id === id) return ACILIS[i]; return null; }
  // v0.99.13: Günlük ve Haftalık kilitliyken onlara bağlı görevler (Günlük Kuyu'yu bitir, tek koşuda N m) Hikâye görevine döner
  if (window.KuyuGorev && window.KuyuGorev.kilit) window.KuyuGorev.kilit(function () { return !ozAcik('yarisma'); });
  function ozAcik(id) { var a = acilisBul(id); return !a || kademe() === 'hepsi' || nextLevel() - 1 >= a.n || (id === 'ranked' && !!(G.rankedAcik && G.rankedAcik())); }
  function ozElemanlar() {
    return [['market', ['paraBtn', document.querySelector('#altMenu [data-sekme="ekDolap"]')]], ['gorev', ['anaGorevBtn', 'ePass']], // v0.99.74: ana ekranın pass şeridi Görevler'le açılır
      ['yarisma', ['yanGunluk', 'yanHaftalik', document.querySelector('#altMenu [data-sekme="ekYarisma"]')]], ['kutu', ['mKutu']],
      ['ranked', ['kapRankedBtn', 'kapSeritRanked']]]; // v0.99.38: Kapışma etiketi ilk günden görünür; ranked 10'a dek kilitli görünür
  }
  function kilitleriUygula() {
    ozElemanlar().forEach(function (o) {
      var acik = ozAcik(o[0]);
      o[1].forEach(function (x) {
        var el = typeof x === 'string' ? $(x) : x; if (!el) return;
        el.dataset.oz = o[0];
        el.classList.toggle('oz-kilit', !acik);
        var ik = el.querySelector(':scope > .oz-kilit-ik');
        // v0.99.41 açılış yolu (c): kilit rozetinde bölüm numarası
        if (!acik && !ik) el.insertAdjacentHTML('beforeend', '<span class="oz-kilit-ik sayili" aria-hidden="true">' + IK.svg('kilit', '', 18) + '<b>' + acilisBul(o[0]).n + '</b></span>');
        if (acik && ik) ik.remove();
        if (!acik) el.setAttribute('aria-description', tx('{n}. bölümü geçince açılır', { n: acilisBul(o[0]).n })); else el.removeAttribute('aria-description');
      });
    });
  }
  // kilitli girişe dokunmak: hiçbir şey açılmaz, ne zaman açılacağı yazar (yakalama evresinde, asıl dinleyiciden önce)
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-oz]');
    if (!b || ozAcik(b.dataset.oz)) return;
    e.preventDefault(); e.stopPropagation();
    var a = acilisBul(b.dataset.oz), kalan = a.n - (nextLevel() - 1);
    toast(tx('{ad} {n}. bölümü geçince açılır', { ad: tx(b.dataset.ozAd || a.ad), n: a.n }) + (kalan > 0 ? ' · ' + tx('{n} bölüm kaldı', { n: kalan }) : ''), 2000);
  }, true);
  // yeni açılanı ana ekranda duyur (her biri bir kez)
  function acilisDuyur() {
    if (kademe() === 'hepsi') return;
    var s = save(), gor = s.kademeGor || (s.kademeGor = []), yeni = ACILIS.filter(function (a) { return ozAcik(a.id) && gor.indexOf(a.id) < 0; });
    if (!yeni.length) return;
    yeni.forEach(function (a) { gor.push(a.id); }); G.persist();
    yeni = yeni.filter(function (a) { return !a.sessiz; }); if (!yeni.length) return;
    var a = yeni[yeni.length - 1];
    setTimeout(function () {
      toast(tx('Yeni açıldı: {ad} · {alt}', { ad: tx(a.ad), alt: tx(a.alt) }), 3400); if (G.sfx && G.sfx.firefly) G.sfx.firefly();
      // v0.99.41 açılış yolu (e): gri giriş renklendi; bir kez salınır, kısa titreşim
      yeni.forEach(function (y) { ozElemanlar().forEach(function (o) { if (o[0] === y.id) o[1].forEach(function (x) { aclSalla(typeof x === 'string' ? $(x) : x); }); }); });
      if (G.sfx && G.sfx.acilis) G.sfx.acilis(true);
    }, 500);
  }
  // ---------- Açılış yolu (v0.99.41, İstişare 11, Törehan 06/12; docs/istisare-11-acilis-yolu.md) ----------
  // Oyuncu açılış bölümüne varmadan orada ne açılacağını bilir: haritada asılı tabela, kirişin altında "N bölüm" hapı,
  // bölüm sayfasında hap, Hikâye sonuç kartında tek satır, kilitli Ranked kartında ilerleme çubuğu. Tırmanırken hiçbiri yok.
  // "Hepsi açık" eski kayıtlar hiçbir işaret görmez; Ranked'i önceden açmış kayıt Ranked işaretlerini görmez.
  var ACL_YON = { market: 'Market\'e', gorev: 'Görevler\'e', yarisma: 'Günlük ve Haftalık\'a', kutu: 'Kutu\'ya', ranked: 'Ranked\'e', sarnic: 'Sarnıç\'a' };
  var ACL_KISA = { market: 'Market', gorev: 'Görevler', yarisma: 'Yarışma', kutu: 'Kutu', ranked: 'Ranked', sarnic: 'Sarnıç' };
  // v0.99.51 (iki yol, Fable 06/12): Sarnıç'ın açılışı 83. Kademeden bağımsız (eski "hepsi açık" kayıt da görür), yalnız Sarnıç yayındayken.
  // ACILIS listesinde değil (ozAcik/kademe kuralları ona uymaz); hap, tabela, bölüm sayfası ve sonuç satırı ayrıca bakar.
  var SARNIC_ACL = { id: 'sarnic', n: 83, ad: 'Sarnıç' };
  var SU_IK = IK.al('s-su');
  var KUYU_IK = IK.al('s-kuyu');
  var DEGIS_IK = IK.al('s-degis');
  function sarnicYayin() { return !!(G.sarnicYayin && G.sarnicYayin()); }
  function sarnicBekliyor() { var b = (save().best || {})[SARNIC_ACL.n]; return sarnicYayin() && !(b && b.done); } // yayında ve 83 geçilmedi
  var ACL_IK = { market: 'atesbocegi', gorev: 'tik', yarisma: 'metre', kutu: 'hediye' };
  function aclRozet(a) { return a.id === 'sarnic' ? '<span class="acl-ik su" aria-hidden="true">' + SU_IK + '</span>' : a.id === 'ranked' ? '<span class="acl-vs" aria-hidden="true">VS</span>' : '<span class="acl-ik" aria-hidden="true">' + IK.svg(ACL_IK[a.id]) + '</span>'; }
  function aclSiradaki() { // en yakın açılmamış (ACILIS bölüme göre sıralı; Sarnıç en sonda, kademeden bağımsız)
    var g = nextLevel() - 1;
    if (kademe() !== 'hepsi') for (var i = 0; i < ACILIS.length; i++) if (!ozAcik(ACILIS[i].id)) return { a: ACILIS[i], kalan: ACILIS[i].n - g };
    if (sarnicBekliyor()) return { a: SARNIC_ACL, kalan: Math.max(1, SARNIC_ACL.n - g) };
    return null;
  }
  function aclBurada(n) {
    if (kademe() !== 'hepsi') for (var i = 0; i < ACILIS.length; i++) if (ACILIS[i].n === n && !ozAcik(ACILIS[i].id)) return ACILIS[i];
    return n === SARNIC_ACL.n && sarnicBekliyor() ? SARNIC_ACL : null;
  }
  function aclIlk(k) { var s = save(), iz = s.acilisIz || (s.acilisIz = []); if (iz.indexOf(k) >= 0) return false; iz.push(k); G.persist(); return true; }
  function aclSalla(el) {
    if (!el || reduceMotion) return;
    var a = el.parentElement && el.parentElement.classList.contains('aski') ? el.parentElement : el, c = a === el ? 'acl-salla' : 'savrul';
    a.classList.remove(c); void a.offsetWidth; a.classList.add(c);
    setTimeout(function () { a.classList.remove(c); }, 700);
  }
  // b) Hikâye sonuç kartında "sıradaki açılış" satırı; açılış bölümü ilk kez geçildiyse yeşil "{ad} açıldı!"
  function aclSatir(n) {
    if (n === SARNIC_ACL.n && sarnicYayin() && G.sarnicAcik() && aclIlk('sarnic-acildi')) return '<div class="acl-satir acik">' + aclRozet(SARNIC_ACL) + '<b>' + tx('{ad} açıldı!', { ad: tx('Sarnıç') }) + '</b></div>'; // v0.99.51
    var gor = save().kademeGor || [], yeni = kademe() === 'hepsi' ? [] : ACILIS.filter(function (a) { return a.n === n && ozAcik(a.id) && gor.indexOf(a.id) < 0; });
    if (yeni.length) { var y = yeni[yeni.length - 1]; return '<div class="acl-satir acik">' + aclRozet(y) + '<b>' + tx('{ad} açıldı!', { ad: tx(ACL_KISA[y.id]) }) + '</b></div>'; }
    var o = aclSiradaki(); if (!o) return '';
    var sari = o.kalan <= 3, salla = sari && aclIlk('sari-sonuc-' + o.a.id);
    return '<div class="acl-satir' + (sari ? ' sari' : '') + (salla ? ' salla' : '') + '">' + aclRozet(o.a) + '<b>' + tx('{yon} {n} bölüm kaldı', { yon: tx(ACL_YON[o.a.id]), n: o.kalan }) + '</b><small>· ' + tx('{n}. bölüm', { n: o.a.n }) + '</small></div>';
  }
  if (G.acilisSatir) G.acilisSatir(aclSatir);
  // a) haritada her açılışın halkasının yanında asılı tabela: kilitliyken gri, geçilince renkli (ilk görüşte bir kez salınır)
  // komşu halkaların (ve aradaki ipin) olmadığı yan: komşuların ortalamasından uzak taraf; yer yoksa öbür yan
  function hrYan(n, W, pay, sinir) {
    var k = hrKonum[n], kom = [hrKonum[n - 1], hrKonum[n + 1]].filter(Boolean), ort = kom.length ? kom.reduce(function (t, q) { return t + q.x; }, 0) / kom.length : W / 2;
    var sag = Math.abs(k.x - ort) < 8 ? k.x < W / 2 : k.x > ort, x = k.x + (sag ? 1 : -1) * (hrYaricap(n) + pay);
    if (x < sinir || x > W - sinir) { sag = !sag; x = k.x + (sag ? 1 : -1) * (hrYaricap(n) + pay); }
    return { sag: sag, x: Math.max(sinir, Math.min(W - sinir, x)) };
  }
  var aclYanlar = {}; // halka no → tabelanın yanı (sağ mı); öğretici işaret aynı halkadaysa öbür yana geçer
  function aclTabelalar(W) {
    aclYanlar = {};
    if (hrSarnic()) return '';
    var g = nextLevel() - 1, h = '', liste = (kademe() === 'hepsi' ? [] : ACILIS.slice()).concat(sarnicYayin() ? [SARNIC_ACL] : []); // v0.99.51: Sarnıç tabelası kademeden bağımsız
    liste.forEach(function (a) {
      var gecti = g >= a.n, k = hrKonum[a.n];
      if (!k || (!gecti && a.id !== 'sarnic' && ozAcik(a.id))) return; // önceden açılmış (ranked)
      var yan = hrYan(a.n, W, 58, 50), sag = yan.sag, x = yan.x;
      aclYanlar[a.n] = sag;
      var salla = gecti && aclIlk('tabela-' + a.id);
      h += '<div class="acl-tabela' + (gecti ? '' : ' kilitli') + (salla ? ' salla' : '') + (a.id === 'ranked' ? ' ranked' : '') + (a.id === 'sarnic' ? ' sarnic' : '') + '" style="left:' + Math.round(x) + 'px;top:' + (hrUstten(k.y) - 30) + 'px;--e:' + (sag ? 3 : -3) + 'deg" aria-hidden="true">' +
        '<div class="acl-tk">' + aclRozet(a) + '<b>' + tx(ACL_KISA[a.id]) + '</b><small>' + (gecti ? '' : IK.svg('kilit')) + tx('{n}. bölüm', { n: a.n }) + '</small></div></div>';
    });
    return h;
  }
  // ---------- Öğretici bölüm işareti (v0.99.44, İstişare 11, Törehan 06/12; docs/istisare-11-acilis-yolu.md) ----------
  // Sıradaki öğretici bölümün halkasının yanında küçük asılı sarı kart: bölümün öğrettiği yeni şeyin simgesi + kıvılcımlı "Yeni".
  // Ad yok (merak kalsın, adı bölüm sayfası söyler). Yalnız en yakın bir tanesi; bölüm geçilince kalkar; perdenin altında kalır;
  // dokunulmaz. Sonuç kartında satır yok. Kademeden bağımsız: "hepsi açık" eski kayıt da geçmediği öğretici bölümü görür.
  // Aynı halkada açılış tabelası varsa (10: Hız Halkası + Günlük/Haftalık) öbür yana geçer.
  // v0.99.115: adı OGR idi; öğretim yolunun OGR'si (aşağıda, v0.99.112) onu eziyor, anahtarı kapalı oyuncuda harita boş kalıyordu.
  var YENI_IS = { 1: 'og-halka', 4: 'og-savrul', 7: 'og-panel', 10: 'og-hiz', 13: 'og-tam', 16: 'og-kutu', 19: 'og-su', 20: 'og-kor', 22: 'og-yay', 25: 'og-ruzgar', 28: 'og-sarkac',
    31: 'og-alev', 37: 'og-gecit', 41: 'og-firlat', 45: 'og-izleyen', 49: 'og-zincir', 50: 'og-cark', 53: 'og-kalkan', 54: 'og-fener', 55: 'og-kanat', 69: 'og-akinti' };
  function ogrSiradaki() {
    for (var n = Math.max(1, nextLevel()); n <= G.kisaSayi; n++) if (YENI_IS[n] && !goalsOf(n).b.done) return n;
    return 0;
  }
  function ogrIsaret(W) {
    var n = ogrSiradaki(), k = n && hrKonum[n];
    if (!k) return '';
    var yan = aclYanlar[n] != null ? { sag: !aclYanlar[n] } : hrYan(n, W, 44, 36);
    if (yan.x == null) yan.x = Math.max(34, Math.min(W - 34, k.x + (yan.sag ? 1 : -1) * (hrYaricap(n) + 40)));
    return '<div class="ogr-isaret" data-n="' + n + '" style="left:' + Math.round(yan.x) + 'px;top:' + (hrUstten(k.y) - 20) + 'px;--e:' + (yan.sag ? 3 : -3) + 'deg" aria-hidden="true">' +
      '<div class="ogr-k">' + IK.svg(YENI_IS[n]) + '<b>' + IK.svg('yeni', '', 18) + tx('Yeni') + '</b></div></div>';
  }
  // b) haritada kirişin altında küçük hap: "Ranked'e 3 bölüm" (son 3 bölümde sarı, sarıya döndüğü ilk görüşte bir kez salınır)
  function aclHap() {
    var el = $('hrAcl'), o = hrSarnic() ? null : aclSiradaki(); // Sarnıç sekmesinde hap yok (açılışlar Kuyu'da)
    if (!o) { el.hidden = true; return; }
    var sari = o.kalan <= 3;
    el.className = 'acl-hap' + (sari ? ' sari' : '') + (sari && aclIlk('sari-harita-' + o.a.id) && !reduceMotion ? ' salla' : '');
    el.innerHTML = aclRozet(o.a) + tx('{yon} {n} bölüm', { yon: tx(ACL_YON[o.a.id]), n: o.kalan });
    el.hidden = false;
  }
  // e) Ranked açılış anı: hediye kartı "Harika" → 5 sikke kartın ortasından altın hapına uçar, hap sayar; sonra Kapışma etiketi parlar
  function aclSikke(sonra) {
    var hap = $('altinBtn'), A = G.altin(), son = A.bakiye, bas = Math.max(0, son - (A.hediye || 0)), say = $('toplamAltin');
    if (reduceMotion || !hap || hap.hidden || !hap.animate || son <= bas) { sonra(); return; }
    var hr = hap.getBoundingClientRect(), x0 = innerWidth / 2, y0 = innerHeight * 0.5, x1 = hr.left + 18, y1 = hr.top + hr.height / 2,
      cx = (x0 + x1) / 2 + 60, cy = Math.min(y0, y1) + 40;
    say.textContent = kisaSayi(bas);
    for (var i = 0; i < 5; i++) (function (i) {
      setTimeout(function () {
        var e = document.createElement('span'); e.className = 'acl-sikke'; e.setAttribute('aria-hidden', 'true'); e.innerHTML = IK.svg('sikke'); document.body.appendChild(e);
        var kf = []; for (var k = 0; k <= 12; k++) { var t = k / 12, x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1, y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y1; kf.push({ transform: 'translate(' + (x - 12) + 'px,' + (y - 12) + 'px)' }); }
        e.animate(kf, { duration: 420, easing: 'ease-in' }).onfinish = function () {
          e.remove(); say.textContent = kisaSayi(bas + Math.round((son - bas) * (i + 1) / 5));
          if (G.sfx && G.sfx.clink) G.sfx.clink();
          if (i === 4) { hap.classList.remove('salla'); void hap.offsetWidth; hap.classList.add('salla'); sonra(); }
        };
      }, i * 45);
    })(i);
  }
  function aclParla(el) {
    if (!el) return;
    if (G.sfx && G.sfx.acilis) G.sfx.acilis(true);
    if (reduceMotion) return;
    el.classList.remove('acl-parla'); void el.offsetWidth; el.classList.add('acl-parla');
    setTimeout(function () { el.classList.remove('acl-parla'); }, 900);
    aclSalla(el);
  }
  // Ekran geçişi (v0.78): alt sekmeler arasında yöne göre kayma, diğer ekranlarda hafif büyüyerek gelme
  var SEKME_SIRA = { ekDolap: 0, ekKoleksiyon: 1, ekAna: 2, ekYarisma: 3, ekProfil: 4 };
  function gecis(onceki, id) {
    var el = $(id); if (!el || reduceMotion || onceki === id || id === 'oyun' || id === 'ekAcilis') return;
    var a = SEKME_SIRA[onceki], b = SEKME_SIRA[id], sinif = a != null && b != null ? (b > a ? 'gec-sag' : 'gec-sol') : 'gec-pop';
    if (CILA) sinif = altYon(onceki, id) || sinif;
    el.classList.remove('gec-sag', 'gec-sol', 'gec-pop'); void el.offsetWidth; el.classList.add(sinif);
  }
  // v0.99.131 (Fable Görev 56, yalnız ?cila=1): Oyna'nın alt sayfaları ve üst sayfaları. Girişte sağdan, dönüşte soldan kayar; Oyna sekmesi seçili
  // kalır; başlığın solundaki ok ve telefonun geri tuşu üst sayfaya döner. İç sayfadan başka sekmeye geçiş Oyna'nın yerinden sayılır.
  var UST = { ekHarita: 'ekAna', ekGorevler: 'ekAna', ekAyarlar: 'ekAna', ekBolumler: 'ekHarita', ekIstat: 'ekAyarlar', ekPass: 'ekGorevler' };
  function derin(id) { var n = 0; while (UST[id]) { id = UST[id]; n++; } return n; }
  function altYon(a, b) { // '' = bugünkü geçiş
    if (!UST[a] && !UST[b]) return '';
    if (a !== 'ekAna' && !UST[a] && SEKME_SIRA[a] == null) return ''; // koşudan ya da açılıştan gelen: eskisi gibi
    if (!UST[b] && b !== 'ekAna') return SEKME_SIRA[b] == null ? '' : SEKME_SIRA[b] > SEKME_SIRA.ekAna ? 'gec-sag' : 'gec-sol';
    return derin(b) > (UST[a] || a === 'ekAna' ? derin(a) : -1) ? 'gec-sag' : 'gec-sol';
  }
  function ustSayfa() {
    var u = UST[current]; if (!CILA || !u) return false;
    if (u === 'ekHarita') openHarita(); else if (u === 'ekAyarlar') openSettings(); else if (u === 'ekGorevler') openTasks(); else home();
    return true;
  }
  var gecisSessiz = false; // v0.99.74: OYNA geçişinin sonunda ekran zaten yerinde (pop yok)
  function show(id) {
    var onceki = current;
    if (id === 'oyun' && current !== 'oyun') SIRA.cek(); // v0.99.196: menüde kalan duyuru koşu başı kartının üstüne binmez
    current = id;
    if (!gecisSessiz) gecis(onceki, id);
    EKRANLAR.forEach(function (e) { $(e).hidden = e !== id; });
    $('oyunEkrani').hidden = id !== 'oyun';
    if (window.KuyuHesapEkran) window.KuyuHesapEkran.ekran(id); // v0.99.141, yalnız ?giris=1
    // alt gezinme çubuğu yalnızca menü sekmelerinde
    $('altMenu').hidden = SEKMELER.indexOf(id) < 0; if (takim()) $('altMenu').classList.toggle('ana', id === 'ekAna'); // ana ekranda büyük OYNA var: alttaki yalnız seçili sekme gibi durur
    document.querySelectorAll('#altMenu [data-sekme]').forEach(function (b) {
      if (b.dataset.sekme === (CILA && UST[id] ? 'ekAna' : id) && (!b.dataset.mod || b.dataset.mod === dolapMod)) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    if (id === 'ekAna' || id === 'ekTanitim') startScene(); else stopScene();
    if (id !== 'ekDolap' && !$('urunKatman').hidden) urunKapat(true);
    if (id === 'ekKoleksiyon') kolBaslat(); else kolDur();
    if (id === 'ekProfil') prBaslat(); else prDur();
    if (id !== 'ekHarita') { hrDur(); ileriIptal(); }
    if (id !== 'oyun' && id !== 'ekAcilis') G.muzikSahne('menu'); // menülerde sakin müzik
    if (SEKMELER.indexOf(id) >= 0) { $('gorevNokta').hidden = !G.gorevBekleyen(); marketNoktaYaz(id); } // Market: bugünün vitrini görülmedi
    if (SEKMELER.indexOf(id) >= 0) kilitleriUygula(); // v0.99.4: kademeli açılış
    if (id === 'ekAna') acilisDuyur();
    denemeNotBak(id); // v0.99.86: kapalı deneme bildirimi
    SIRA.degisti(); // v0.99.153: bu ekranı bekleyen pencere ya da bildirim
  }
  // v0.99.86 (Fable Görev 24, docs/kapali-deneme.md): ?deneme= ile gelen cihazda tek cümlelik bildirim. Menü ekranlarında, "Tamam"a
  // basılana kadar; açılış, dil seçimi, tanıtım ve oyun ekranında gizli (koşuyu durdurmaz, dokunuş almaz).
  function denemeNotBak(id) {
    var O = window.KuyuOnline, el = $('denemeNot'); if (!el) return;
    el.hidden = !(O && O.denemeBildirim && O.denemeBildirim() && ['ekAcilis', 'ekDil', 'ekTanitim', 'oyun'].indexOf(id) < 0);
    denemeNotYer();
  }
  // v0.99.139 (Görev 63, Fener): not açıkken ekranlar onun altından başlar; başlığı, geri okunu ve üst düğmeleri örtmez
  function denemeNotYer() {
    if (!CILA) return;
    var el = $('denemeNot'), K = document.documentElement, v = el.hidden ? '' : el.offsetHeight + 'px';
    if (K.style.getPropertyValue('--dn-boy') === v) return;
    K.classList.toggle('dn-var', !!v); if (v) K.style.setProperty('--dn-boy', v); else K.style.removeProperty('--dn-boy');
    window.dispatchEvent(new Event('resize'));
  }
  window.addEventListener('resize', denemeNotYer);
  if ($('denemeNotKapat')) $('denemeNotKapat').onclick = function () { if (window.KuyuOnline && window.KuyuOnline.denemeBildirimKapat) window.KuyuOnline.denemeBildirimKapat(); $('denemeNot').hidden = true; denemeNotYer(); };

  // Hikâye kartı: ekranın üstünde, oyunu durdurmaz; dokununca ya da birkaç saniye sonra kapanır.
  // v0.99.67: koşu başı tanıtım kartı açıkken bekler, kart kapanınca gösterilir (game.js → closeIntro → hikayeBosalt)
  var hikayeT = null, hikayeSira = [];
  function hikaye(baslik, metin, ms) {
    if ((G.kosuKartAcik && G.kosuKartAcik()) || gB || current !== 'oyun' && (acikPencere() || perdeVar())) { hikayeSira.push([baslik, metin, ms]); return; } // v0.99.74: OYNA geçişi sürerken de bekler; v0.99.196: menüde açık pencereyi de
    $('hkBaslik').textContent = tx(baslik); $('hkMetin').textContent = tx(metin);
    var sr = CILA && current === 'oyun' ? document.querySelector('#oyunEkrani .serit').getBoundingClientRect().bottom : 0; $('hikayeKart').style.top = sr ? Math.round(sr + 10) + 'px' : ''; // v0.99.196: koşuda üst panelin altında
    $('hikayeKart').hidden = false; $('hikayeKart').classList.remove('gizlen'); if (current !== 'oyun') SIRA.cek(); // aynı yerde duran duyuru kart kapanınca gelir
    clearTimeout(hikayeT);
    hikayeT = setTimeout(hikayeKapat, ms || 5200);
  }
  function hikayeBosalt(at) { var q = hikayeSira; hikayeSira = []; if (!at) q.forEach(function (a) { hikaye(a[0], a[1], a[2]); }); }
  function hikayeKapat() { $('hikayeKart').classList.add('gizlen'); setTimeout(function () { $('hikayeKart').hidden = true; SIRA.degisti(); }, 300); }
  function hikayeAcik() { return !$('hikayeKart').hidden; }
  $('hikayeKart').addEventListener('click', function () { clearTimeout(hikayeT); hikayeKapat(); });
  var toastT = null;
  // v0.99.100: Fener ışığı (html.cila, ?cila=1) açıkken bildirim solarak çıkar ve kısa bir ses verir (bugün sessiz bir an); kapalıyken aynı
  var CILA = !!(window.KuyuGorunum && window.KuyuGorunum.cila);
  function gecisMs(eski) { return CILA && !(window.KuyuTakim && window.KuyuTakim.ACIK) ? 170 : eski; } // v0.99.202: kapanan pencere 160 ms'de söner (css/cila.css --c-t-gecis); Askıda takımında ip 220 ms çekilir
  // v0.99.153 (Görev 67, js/sira.js): duyurular pencere açıkken bekler. tur 'cevap': dokunuşun karşılığı, açık sayfanın üstünde de hemen
  // görünür (kilitli Ranked, yetmeyen ateşböceği); 'bekle': ödül yazısı; dokunuşla gelse de sırasını bekler, duyuruların önünde. Verilmezse dokunuş anında cevap sayılır.
  var dokunusta = false;
  window.addEventListener('click', function () { dokunusta = true; setTimeout(function () { dokunusta = false; }, 0); }, true);
  function acikPencere() { return !!document.querySelector('.katman-ust:not([hidden]):not(.kapaniyor)'); }
  // v0.99.160: arkadaş odasının ve maç öncesinin perdesi de pencere sayılır; ödül penceresi ve duyuru altında açılmaz, perde kapanınca gelir
  var PERDE = ['odaPerde', 'kapPerde'];
  function perdeVar() { return PERDE.some(function (id) { return $(id) && !$(id).hidden; }); }
  function anada() { return current === 'ekAna'; }
  var SIRA = window.KuyuSira.kur({
    acik: function () { return acikPencere() || perdeVar() || hikayeAcik() || !!(his() && his().ucuyor()); }, menude: function () { return current !== 'oyun' && !gB; }, goster: toastGoster,
    dolu: function () { return ['ogEtiket', 'skHatir', 'yeniKatman'].some(function (k) { return !$(k).hidden; }); },
    gizle: function () { clearTimeout(toastT); $('bildirim').hidden = true; $('bildirim').classList.remove('cik'); },
    simdi: function () { return performance.now(); }, bekle: function (f, ms) { return setTimeout(f, ms); }, birak: function (t) { clearTimeout(t); }
  });
  // pencerelerin açılıp kapandığı tek yerden izlenir (hepsi .katman-ust; sonradan eklenenler sayfa yüklenince)
  var pencereIzci = new MutationObserver(function (L) { L.forEach(function (m) { if (m.target.hidden) { SIRA.degisti(); if (hikayeSira.length && current !== 'oyun' && !acikPencere() && !perdeVar()) hikayeBosalt(); } else if (m.oldValue !== null) SIRA.acildi(); }); });
  function pencereIzle() { if (his()) his().sira(function () { SIRA.degisti(); }); document.querySelectorAll('.katman-ust').forEach(function (k) { pencereIzci.observe(k, { attributes: true, attributeFilter: ['hidden'], attributeOldValue: true }); });
    PERDE.forEach(function (id) { if ($(id)) pencereIzci.observe($(id), { attributes: true, attributeFilter: ['hidden'], attributeOldValue: true }); }); }
  window.addEventListener('load', pencereIzle);
  function toast(msg, ms, tur) { SIRA.bildirim(msg, ms || 2400, tur ? tur === 'cevap' : dokunusta, tur === 'bekle'); }
  function toastGoster(msg, ms) {
    var b = $('bildirim');
    if (current !== 'oyun' && hikayeAcik()) { clearTimeout(hikayeT); $('hikayeKart').hidden = true; } // v0.99.196: menüde dokunuşun cevabı kartın üstüne binmez, onun yerini alır
    if (takim()) b.dataset.yer = acikPencere() ? '' : document.querySelector('.ekran.tk-sayfa:not([hidden])') ? 'sayfa' : $('altMenu').hidden ? '' : 'alt'; // levhanın yeri: başlığın ya da cüzdanın altı
    b.textContent = msg; b.hidden = false;
    clearTimeout(toastT);
    if (CILA) { b.classList.remove('cik'); if (G.sfx && G.sfx.cBildirim) G.sfx.cBildirim(); }
    toastT = setTimeout(function () {
      if (!CILA || reduceMotion) { b.hidden = true; return; }
      b.classList.add('cik'); toastT = setTimeout(function () { b.hidden = true; b.classList.remove('cik'); }, 230);
    }, ms || 2400);
  }

  function cleanName(s) { return String(s || '').replace(/[<>&"]/g, '').replace(/\s+/g, ' ').trim().slice(0, 16); }

  // ---------- açılış ----------
  function boot() {
    show('ekAcilis');
    var loaded = false;
    var logo = $('acilisLogo');
    var waits = [document.fonts && document.fonts.ready, logo.decode ? logo.decode() : null];
    // v0.99.73: yazı tipleri pakette (index.html'de preload). Açılış ekranı dört dosyanın da (latin + latin-ext, Türkçe harfler
    // latin-ext'te) yüklenmesini bekler; böylece menü ve canvas yazıları ilk karede doğru yazı tipiyle çizilir, sonradan kaymaz.
    if (document.fonts && document.fonts.load) ['800 16px "Baloo 2"', '800 16px "Hoook Afis"', '700 16px "Figtree"'].forEach(function (f) { waits.push(document.fonts.load(f, 'Aa1 İĞŞÇÖÜığşçöü')); });
    Promise.all(waits.map(function (p) { return Promise.resolve(p).catch(function () {}); })).then(function () { loaded = true; });
    var t0 = performance.now(), MIN_MS = deepLink ? 900 : 2200;
    (function stepLoad(now) {
      var k = Math.min(1, (now - t0) / MIN_MS);
      var p = loaded ? k : Math.min(k, 0.9);
      $('yuklemeDolgu').style.width = (p * 100) + '%';
      if (p >= 1) setTimeout(afterSplash, 250);
      else requestAnimationFrame(stepLoad);
    })(t0);
  }
  // ---------- dil seçimi (v0.99.14, İstişare 9) ----------
  // İlk girişte bir kez sorulur (KuyuDil.secildi() false); Ayarlar'daki "Dil" düğmesi de açar. Dil değişince sayfa yeniden yüklenir
  // (kodla yazılmış metinler de yeni dilde gelsin); ilk girişte Türkçeden başka dile geçişte yüklemeye gerek yok.
  function dilSor(sonra, ayardan) {
    var D = window.KuyuDil; if (!D) { sonra(); return; }
    var once = D.aktif();
    $('dilListe').innerHTML = D.DILLER.map(function (d) {
      return '<button type="button" class="dil-sec' + (d.kod === once ? ' secili' : '') + '" role="radio" aria-checked="' + (d.kod === once) + '" data-dil="' + d.kod + '"><b>' + d.ad + '</b></button>';
    }).join('');
    $('dilGeri').hidden = !ayardan;
    $('dilGeri').onclick = function () { sonra(); };
    $('dilListe').onclick = function (e) {
      var b = e.target.closest('[data-dil]'); if (!b) return;
      var k = b.dataset.dil, r = D.sec(k);
      if (r === 'yenile' || (ayardan && k !== once)) { location.reload(); return; }
      sonra();
    };
    show('ekDil');
  }
  function afterSplash() {
    if (window.KuyuDil && !window.KuyuDil.secildi()) { dilSor(afterSplash); return; } // v0.99.14: ilk girişte dil
    if (deepLink && deepLink.mode === 'oda') return openDeepLink(); // arkadaş daveti ad sormaz (Fable 06/12); ad ve tanıtım maçtan sonra
    if (!deepLink && window.KuyuArkadas && window.KuyuArkadas.donus && window.KuyuArkadas.donus()) { show('ekAna'); return; } // v0.99.42: sayfa yenilendi, odaya dön
    if (!save().profile) { show('ekGiris'); $('oyuncuAd').focus({ preventScroll: true }); return; }
    if (deepLink) return openDeepLink();
    runIntro();
  }
  function openDeepLink() {
    var d = deepLink; deepLink = null;
    if (d.mode === 'imza') { if (G.startYuzDeneme && window.KuyuSarnic) G.startYuzDeneme(window.KuyuSarnic.imzaNo().indexOf(d.no) + 1 || 1, 'imza'); return; } // v0.99.49: Sarnıç imza bölümleri (?deneme=sarnic&b=187)
    if (d.mode === 'makara') { if (G.startYuzDeneme) G.startYuzDeneme(d.n, 'makara'); return; } // v0.99.46: Sarnıç makara (taşıyıcı halka) denemesi
    if (d.mode === 'yuzen') { if (G.startYuzDeneme) G.startYuzDeneme(d.n); return; } // v0.99.45: Sarnıç yüzen halka denemesi; adres kalır (yenileyince yine açılır)
    try { history.replaceState(null, '', location.pathname); } catch (e) {}
    // v0.99.31: Kapışma deneme adresi (menüde yok): ?kapisma=yaris|otuz|su|cark&bot=0-4&tohum=N (v0.99.33: &cark=3 üç dilimli çark)
    if (d.mode === 'kapisma') { if (G.startKapisma) G.startKapisma(d.m, d.bot, d.tohum); return; }
    if (d.mode === 'oda') {
      if (window.KuyuArkadas && window.KuyuArkadas.link(d.kod)) { show('ekAna'); return; }
      if (!save().profile) { show('ekGiris'); $('oyuncuAd').focus({ preventScroll: true }); } else runIntro(); // oda kapalıysa olağan açılış
      return;
    }
    if (d.mode === 'meydan') G.startMeydan(d.m); else if (d.mode === 'daily') G.startDaily(); else if (d.mode === 'weekly') G.startWeekly(); else if (d.mode === 'endless') G.startEndless(); else if (d.mode === 'hikaye') G.startHikaye(d.n); else G.startLevel(d.n);
  }

  // ---------- giriş ----------
  $('girisForm').addEventListener('submit', function (e) {
    e.preventDefault();
    G.unlockAudio();
    var s = save();
    s.profile = { name: cleanName($('oyuncuAd').value) || 'Tırmanıcı', method: 'misafir', createdAt: Date.now() };
    G.persist();
    if (deepLink) openDeepLink(); else runIntro();
  });
  document.querySelectorAll('[data-saglayici]').forEach(function (b) {
    b.addEventListener('click', function () { if (window.KuyuHesapEkran && window.KuyuHesapEkran.google(b.dataset.saglayici)) return; toast(tx('{s} ile giriş yakında. Şimdilik misafir olarak oynayabilirsin.', { s: b.dataset.saglayici }), 2800); });
  });

  // ---------- tanıtım ----------
  var OGR = window.KuyuGorunum && window.KuyuGorunum.yaris ? window.KuyuOgretim || null : null; // v0.99.112: öğretim yolu (js/ogretim.js), yalnız ?yaris=2
  var introStage = 0, introTimer = 0, dayStart = 0;
  function runIntro() {
    show('ekTanitim');
    $('ekTanitim').classList.remove('gun');
    introStage = 1;
    requestAnimationFrame(function () { $('sunar').classList.add('goster'); });
    introTimer = setTimeout(function () {
      $('sunar').classList.remove('goster');
      introTimer = setTimeout(introDay, 550);
    }, reduceMotion ? 900 : 2000);
  }
  function introDay() {
    clearTimeout(introTimer);
    introStage = 2;
    dayStart = performance.now();
    sceneT0 = performance.now();
    $('sunar').classList.remove('goster');
    $('ekTanitim').classList.add('gun');
    if (G.sfx && !save().mute) {
      var o = reduceMotion ? 0 : ONSOZ * 1000;
      setTimeout(function () { if (introStage === 2) G.sfx.firefly(); }, reduceMotion ? 0 : 1150); // kor dibe iner
      setTimeout(function () { if (introStage === 2) G.sfx.fire(); }, o + 300);
      setTimeout(function () { if (introStage === 2) G.sfx.attach(); }, o + 450);
      setTimeout(function () { if (introStage === 2) G.sfx.won(); }, o + 1350);
    }
  }
  $('ekTanitim').addEventListener('click', function () {
    G.unlockAudio();
    if (introStage === 1) introDay();
    else if (introStage === 2 && performance.now() - dayStart > 500) { introStage = 0; if (OGR && !OGR.atla && !OGR.biten(save().yaris) && !(save().yaris && save().yaris.eski)) { home(true); show('ekAna'); G.yarisDers(); } else home(); } // v0.99.112: ?yaris=2 ile ilk giriş öğretime düşer; v0.99.193: yalnız yeni oyuncu (günlük giriş penceresi dersten sonra, ana ekranda)
  });

  // ---------- ana menü ----------
  function medalCount() {
    var s = save(), n = 0, done = 0;
    Object.keys(s.best || {}).forEach(function (k) {
      var b = s.best[k];
      n += (b.ff || 0) + (b.perfect ? 1 : 0) + (b.flow ? 1 : 0);
      if (b.done) done++;
    });
    return { medals: n, done: done };
  }
  // yalnizDoldur === true: yalnız kartları ve sayıları tazele, ekran değişmez (Yarışma sekmesi kullanır)
  function home(yalnizDoldur) {
    var s = save();
    $('selamAd').textContent = adYazi((s.profile && s.profile.name) || 'Tırmanıcı');
    // dokun ve başla (v0.64): Hikâye'de sıradaki bölüm (geçilmemiş ilk bölüm); bölge ve bölgedeki ilerleme yazar
    // v0.99.51 iki yol: etkin yolun sıradaki bölümü (Sarnıç'ta OYNA turkuaz, bölüm çipinde kısım adı)
    var cur = G.siradakiOyna ? G.siradakiOyna() : G.siradaki(), bitti = G.hikayeBitti(), curDef = G.levelDef(cur), cb = (s.best || {})[cur] || {};
    var sar = !!(G.sarnicMi && G.sarnicMi(cur)), curAd = sar ? tx(curDef.name) : curDef.name;
    var bA = sar ? G.sarnicKisim(cur) : G.bolgeAraligi(cur), gGec = 0, bAd = sar ? tx(bA.ad) : bolgeAd(cur); // v0.92: bölge kısa bölüm aralığı (Taş 1–18, Maden 19–36 …)
    for (var gn = bA.a; gn <= bA.b; gn++) if (s.best[gn] && s.best[gn].done) gGec++;
    $('dokunBaslik').textContent = bitti ? 'BÖLÜMLER' : 'OYNA';
    $('dokunAlt').textContent = bitti ? 'Bir bölümü yeniden oyna, hedefleri tamamla' : tx('{n}. bölüm · {ad}', { n: cur, ad: curAd });
    $('dokunBolge').textContent = bitti ? tx('{n} bölüm geçildi', { n: G.bolumSayi + (G.sarnicAcik && G.sarnicAcik() ? G.sarnicSon - G.sarnicIlk + 1 : 0) }) : (CILA && bAd === curAd ? tx('Bölge') : bAd) + ' · ' + gGec + '/' + (bA.b - bA.a + 1);
    $('dokunIpucu').textContent = bitti ? 'Bölümler için dokun' : 'Başlamak için dokun';
    $('dokunBtn').setAttribute('aria-label', bitti ? 'Hikâye tamam: bölümleri aç' : tx('Başla: {n}. bölüm, {ad}, {b}', { n: cur, ad: curAd, b: bAd }));
    $('dokunBtn').classList.toggle('su', sar && !bitti);
    $('oynaHedef').hidden = bitti;
    if (YENI) { // v0.99.74: ana ekranın başlığı (bölüm numarası ve adı) ve arka planı (sıradaki bölümün bulanık sahnesi)
      $('eUst').textContent = bitti ? '' : tx('{n}. bölüm', { n: cur });
      $('eAd').textContent = bitti ? tx('Hikâye tamam') : curAd;
      eArkaCiz(cur);
    }
    yolCipi();
    sarnicDuyur();
    // bu bölümün hedefleri: ateşböceği noktaları + kusursuz + akış (Sarnıç'ta serbest ateşböcekleri de sayılır: sonuç kartıyla aynı)
    var ffN = G.ffToplam(curDef); // v0.99.98: tek kaynak (zincir dahil)
    var hd = '';
    for (var k = 0; k < ffN; k++) hd += '<i class="' + (k < (cb.ff || 0) ? 'var' : '') + '"></i>';
    hd += '<i class="m' + (cb.perfect ? ' var' : '') + '"></i><i class="m' + (cb.flow ? ' var' : '') + '"></i>';
    $('oynaHedef').innerHTML = hd;
    // üst şerit: toplam ödül ve ateşböceği
    var tot = 0, ates = 0;
    Object.keys(s.best || {}).forEach(function (k2) { tot += s.best[k2].reward || 0; ates += s.best[k2].ff || 0; });
    $('toplamOdul').textContent = tot + (s.odulEk || 0);
    home2(); // harcanabilir bakiye
    renderAnaGorev();
    susUygula(); // v0.99.60: profil düğmesinde kuşanılan çerçeve
    var di = G.dailyInfo();
    // Haftalık Kuyu: geçen haftanın lig ödülü (varsa) ve bu haftanın durumu
    var gecen = G.haftalikKapat();
    if (gecen) { home2(); setTimeout(function () { toast(tx('Geçen hafta {lig} ligindeydin · +{n} ateşböceği', { lig: tx(gecen.ligAd), n: gecen.odul }), 3600); }, 1600); }
    var hf = G.haftalikInfo();
    // ana ekranın yan kartları (v0.75): kısa durum. v0.89: Yarışma sekmesindeki kartlar kalktı (sekme Sıralama oldu)
    $('yanGunlukAlt').innerHTML = IK.yildizlar(di.yildiz, 'mini') + ' · ' + (di.hak.kalan > 0 ? di.hak.kalan + '/' + di.hak.toplam : 'bitti');
    $('yanGunlukNokta').hidden = !(di.hak.kalan > 0 && !di.playedToday);
    $('yanGunluk').setAttribute('aria-label', tx('Günlük Kuyu: {kural}, {hedef}, {y} yıldız, {hak}', { kural: tx(di.kural.ad), hedef: di.hedef.yazi, y: di.yildiz, hak: hakYazi(di.hak, 'yarın') }) +
      (di.streak ? ', ' + tx('{n} gün seri', { n: di.streak }) : ''));
    $('yanHaftalikAlt').textContent = (hf.ligAd ? hf.ligAd + ' · ' : '') + (hf.hak.kalan > 0 ? hf.hak.kalan + '/' + hf.hak.toplam : 'bitti');
    $('yanHaftalik').setAttribute('aria-label', tx('Haftalık Kuyu: hedef {p} puan, {y} yıldız, {lig}, {hak}', { p: hf.hedef.puan, y: hf.yildiz, lig: hf.ligAd ? tx('{lig} ligi', { lig: tx(hf.ligAd) }) : tx('lig yok'), hak: hakYazi(hf.hak, 'yarın') }));
    kapEtiket();
    isikGuncelle();
    var ik = G.isik ? G.isik() : null;
    if (ik && ik.seviye > ik.gorulen) { G.isikGordu(ik.seviye); setTimeout(function () { toast(tx('Kuyu biraz daha aydınlandı · Işık {a}/{b}', { a: ik.seviye, b: ik.en }) + (ik.odul ? ' · ' + tx('Dolap\'ta yeni: {ad} {tur}', { ad: tx(ik.odul.ad), tur: tx(window.KuyuEkonomi.TURLER[ik.odul.tur]).toLocaleLowerCase(yerKod()) }) : ''), ik.odul ? 3600 : 2400); }, 700); }
    if (yalnizDoldur === true) return;
    show('ekAna');
    homeSonra();
  }
  // ---------- yeni kuralların kartı ve ders teklifi (v0.99.193, Görev 94; docs/kural-acma.md) ----------
  // Tek pencere, iki içerik. Haber: ilerlemesi olan oyuncuya, kurallar herkeste değişince bir kez. Teklif: eski oyuncu ilk tırmanma yarışına girerken bir kez.
  // Bugün (kanca 2 ve yarış denemeyken) haber hiç çıkmaz; ikisi de kapalıyken pencere kurulmaz.
  var GOR = window.KuyuGorunum || {}, kuralTur = '';
  if (GOR.haber || OGR) {
    document.body.insertAdjacentHTML('beforeend', '<div class="katman-ust pano" id="kuralKatman" hidden role="dialog" aria-modal="true" aria-labelledby="kuralBaslik"><div class="kart kural-kart"><h2 class="pano-tabela" id="kuralBaslik"></h2>' +
      '<ul class="kural-liste" id="kuralListe"></ul><p class="pano-bilgi" id="kuralMetin"></p><button type="button" class="ana buyuk genis g-dugme" id="kuralTamam"></button><button type="button" class="genis pano-dugme krem" id="kuralIkinci"></button></div></div>');
    $('kuralTamam').addEventListener('click', function () { if (kuralTur === 'haber') kuralKapat(); else if (kuralTur) teklifYanit(true); });
    $('kuralIkinci').addEventListener('click', function () { if (kuralTur === 'haber') { kuralKapat(); G.yarisDers(); } else if (kuralTur) teklifYanit(false); });
  }
  function kuralAc(tur, baslik, metin, bir, iki) {
    kuralTur = tur; $('kuralBaslik').textContent = tx(baslik); $('kuralMetin').textContent = metin ? tx(metin) : ''; $('kuralMetin').hidden = !metin; $('kuralListe').hidden = tur !== 'haber';
    $('kuralListe').innerHTML = tur !== 'haber' ? '' : ['Bastığın yanda, yukarıdaki halkaya tutunursun.', 'O yanda halka yoksa atış boşa gider. Aşağıya atış yok.', 'Üç TAM üst üste seni fırlatır.'].map(function (m, i) {
      return '<li>' + IK.kural(i) + '<span>' + tx(m) + '</span></li>'; }).join('');
    $('kuralTamam').textContent = tx(bir); $('kuralIkinci').textContent = tx(iki);
    pencereAc('kuralKatman'); $('kuralTamam').focus({ preventScroll: true });
  }
  function haberAc() { if (G.kuralHaber()) kuralAc('haber', 'Kanca değişti', '', 'Tamam', 'Dersleri gör'); }
  // kapatmak: haber görülmüş sayılır; teklifte yanıt değildir, bir sonraki "Başla"da yeniden sorulur
  function kuralKapat() { if (kuralTur === 'haber') G.kuralGordu(); kuralTur = ''; pencereKapat('kuralKatman'); }
  function teklifYanit(ders) { G.yarisTeklif(); kuralKapat(); if (ders) G.yarisDers(); else yarisKos(); }
  function yarisKos() { G.startKapisma('tirman', null, null, { deneme: true, ara: false }); }
  function yarisBas() {
    if (OGR && OGR.teklifGerek(save().yaris)) kuralAc('teklif', 'Tırmanma yarışı', 'Kısa dersler yarışın kurallarını gösterir. Atlarsan dersler burada, Yarışma sekmesinde kalır.', 'Derslere başla', 'Atla, yarışa geç');
    else if (OGR && !OGR.bitti(save().yaris)) G.yarisDers(); else yarisKos();
  }
  var girisErtelendi = false; // v0.99.113: öğretimden Yarışma'ya ilk geçişte günlük giriş penceresi araya girmez; ana ekrana sonraki gelişte açılır
  function homeSonra() {
    if (girisErtelendi) { girisErtelendi = false; return; }
    if (G.kuralHaber && G.kuralHaber()) SIRA.pencere('kural', haberAc, anada); // v0.99.193: sıranın başında; günlük giriş ve ödüller kapanınca gelir
    // günlük giriş: bugün alınmadıysa ana menüye ilk gelişte bir kez göster
    var gd = G.giris();
    if (gd.hazir && girisSorulan !== G.dailyInfo().key) { girisSorulan = G.dailyInfo().key; SIRA.pencere('giris', openGiris, anada); }
    else hediyeBak();
  }
  // ---------- Kapışma girişi ve altın (v0.99.35, İstişare 11: docs/istisare-11-ana-ekran.md §1–§6) ----------
  // Ana ekranda sağ sütunun alt etiketi (eski Sıralama kısayolunun yeri; Sıralama Yarışma sekmesinde). v0.99.38: ilk günden görünür,
  // Sıradan açık, Ranked 10. bölüme dek kilitli; 10'dan sonra Ranked açık, altın hapı üst şeritte, bir kez 30 altın hediye.
  // "Yeni: Kapışma!" baloncuğu ilk bölüm geçildikten sonraki ilk gün (oyuncu kontrolü öğrenmişken), dokunulana dek.
  // v0.99.75: "Yeni: Kapışma!" balonu VS panelinin üstünde; balon görünürken OYNA sırası aşağı iner, balon pass şeridini örtmez
  function pilotMu() { return !!(window.KuyuPilot && window.KuyuPilot.ACIK); } // ilk bölge pilotu (js/pilot.js, ?pilot=1)
  function kapYeniYer() { var a = document.querySelector('#ekAna .e-alt'); if (a) a.classList.toggle('kap-yeni-var', !$('kapYeni').hidden && !$('kapismaBtn').hidden); }
  function kapEtiket() {
    var s = save(), acik = ozAcik('kapisma') && !pilotMu(), rOk = ozAcik('ranked'), bugun = G.dailyInfo().key; // v0.99.94: pilotta Kapışma yok (deneme yalnız Hikâye 1–18)
    $('kapismaBtn').hidden = !acik; $('kapSerit').hidden = !acik;
    // "Sıradan" sözlükte nadirlik adı (Common); kapışmada "Casual": ayrı anahtar, öğeler data-dil-yok
    var sAd = tx('kap.siradan'); if (sAd === 'kap.siradan') sAd = 'Sıradan';
    $('kapSeritSiradan').textContent = sAd; $('kapSiradanAd').textContent = sAd;
    var yeni = acik && !s.kapGordu && (kademe() === 'hepsi' || nextLevel() - 1 >= 1) && (s.kapIlk == null || s.kapIlk === bugun); // "Yeni: Kapışma!" 
    if (yeni && s.kapIlk == null) { s.kapIlk = bugun; G.persist(); }
    $('kapYeni').hidden = !yeni; $('kapNokta').hidden = !yeni; kapYeniYer();
    $('kapismaBtn').setAttribute('aria-label', tx('Kapışma: bir rakiple aynı kuyuda') + ' · ' + (rOk ? tx('Sıradan ücretsiz, Ranked 10 altın') : tx('Sıradan ücretsiz, Ranked {n}. bölümden sonra', { n: acilisBul('ranked').n })));
    // v0.99.38: altın 10. bölümden toplanır; hap Ranked'i beklemez, ilk altın kazanılınca görünür (Günlük etiketindeki sayaç altın açılınca)
    var A = G.altin(), altinAc = !!(G.altinAcik && G.altinAcik()), hap = rOk || A.kazanilan > 0 || A.bakiye > 0;
    $('altinBtn').hidden = !hap;
    $('ekAna').classList.toggle('altinli', hap); // 360 px: ad hapında yalnız yüz, ateşböceği hapında "+" yok
    var ga = $('yanGunlukAltin');
    if (hap) { $('toplamAltin').textContent = kisaSayi(A.bakiye); $('altinBtn').setAttribute('aria-label', tx('Altın: {n} · ne işe yarar', { n: A.bakiye })); }
    if (altinAc) { ga.innerHTML = IK.svg('sikke', '', 18) + (CILA ? A.bugun + '/' + A.tavan : tx('bugün {a}/{b}', { a: A.bugun, b: A.tavan })); ga.hidden = false; }
    else ga.hidden = true;
    ustSigdir();
    rankEtiket();
  }
  // ---------- Rank (v0.99.37, İstişare 11 Görev 3 §4.2, §4.5: docs/istisare-11-rank.md) ----------
  var SIKKE_RANKED = null;
  function sezonYazi(R) { return tx(R.deneme ? 'Deneme sezonu' : 'Sezon') + ' · ' + (R.kalan === 1 ? tx('son gün') : tx('{n} gün kaldı', { n: R.kalan })); }
  function rankAltYazi(R) { return !R.mac ? tx('İlk maçını oyna') : R.ust == null ? tx('en üst kademe') : tx('{n} puan sonra {k}', { n: R.ust - R.puan, k: R.sonrakiAd }); }
  function rankKilit() { return !ozAcik('ranked'); }
  function rankEtiket() {
    var R = G.rankDurum ? G.rankDurum() : null, rb = $('kapSeritRanked');
    if (SIKKE_RANKED == null) SIKKE_RANKED = rb.innerHTML;
    $('kapRozet').hidden = !R; if (R) $('kapRozet').innerHTML = IK.rozet(R.k);
    rb.innerHTML = R ? IK.rozet(R.k, 'mini') + 'Ranked' : SIKKE_RANKED;
    $('kapSeritAlt').hidden = !R || $('kapSerit').hidden;
    if (R) {
      $('kapSeritDolu').style.width = (R.oran * 100).toFixed(1) + '%';
      $('kapSeritYazi').textContent = R.ad + ' ' + R.puan + ' · ' + sezonYazi(R) + (rankKilit() ? '' : ' · ' + tx('rakip yapay').replace(' ', '\u00a0')); // v0.99.179 (Görev 82): şeritteki düğme altını sorar, işaret ondan önce görünür
      $('kapSeritAlt').classList.toggle('son', R.kalan <= 3);
    }
  }
  // Alt sayfadaki Ranked düğmesi ve sezon satırı
  function rankSayfa() {
    var R = G.rankDurum ? G.rankDurum() : null;
    $('kapRankRozet').hidden = !R; $('kapRankBilgi').hidden = !R; $('kapSezon').hidden = !R;
    if (!R) return;
    $('kapRankRozet').innerHTML = IK.rozet(R.k);
    $('kapRankAd').textContent = R.ad + ' · ' + R.puan;
    $('kapRankDolu').style.width = (R.oran * 100).toFixed(1) + '%';
    $('kapSezon').innerHTML = '<span>' + sezonYazi(R) + '</span><span class="ks-odul">' + IK.svg('sikke', '', 18) + tx('Sezon ödülü: {k} {n}', { k: window.KuyuRank.KADEMELER[R.enIyi].ad, n: R.odul }) + '</span>';
    $('kapSezon').classList.toggle('son', R.kalan <= 3);
  }
  // Profil'de Kapışma kartı (gizli güç gösterilmez)
  function rankProfil() {
    var R = G.rankDurum && !pilotMu() ? G.rankDurum() : null;
    $('kapProfil').hidden = !R; if (!R) return;
    $('kprSezon').textContent = sezonYazi(R);
    $('kprRozet').innerHTML = IK.rozet(R.k);
    $('kprAd').textContent = R.ad + ' · ' + R.puan;
    $('kprDolu').style.width = (R.oran * 100).toFixed(1) + '%';
    $('kprAlt').textContent = rankAltYazi(R);
    $('kprEnIyi').innerHTML = IK.rozet(R.enIyi, 'mini') + window.KuyuRank.KADEMELER[R.enIyi].ad;
    $('kprMac').textContent = R.mac + ' · ' + R.galip;
    $('kprGorev').textContent = R.gorev;
    var g = R.gecmis || [];
    $('kprGecmis').hidden = !g.length;
    $('kprGecmis').innerHTML = g.length ? '<small>' + tx('Geçmiş sezonlar') + '</small>' + g.map(function (z) { return '<span title="' + z.ay + '">' + IK.rozet(z.enIyi, 'mini') + '</span>'; }).join('') : '';
  }
  // Sezon sonu kartı: yeni ayda ilk açılışta bir kez (giriş ve hediye kartlarından sonra). v0.99.60: rank ve aylık pass tek kartta
  // ("ay bitti"): pass bölümü (sezon rozeti, çıkılan basamak, alınmayan ödüller "çantana kondu") ve rank satırı; ödüller kartı
  // kapatınca (ya da yeni sezona bakınca) verilir. Ücretsiz oyuncunun kilitli ücretli ödülleri yazılmaz (kayıp hissi yerine yeni sezon).
  var sezonKart = null;
  function sezonBak(sirada) {
    var R = G.rankDurum ? G.rankDurum() : null, o = R && R.bekleyen, ps = passAcik() ? G.passSon() : null;
    if (!o && !ps) { anBak(); return; }
    if (sirada !== true) { if (anada()) SIRA.pencere('sezon', function () { sezonBak(true); }, anada); return; } // v0.99.153: açık pencere kapanınca
    var K = window.KuyuRank.KADEMELER, EK = window.KuyuEkonomi, d = ps ? G.passDurum() : null;
    sezonKart = { rank: !!o, pass: ps };
    $('sezonRank').hidden = !o;
    if (o) {
      $('sezonEnIyiRozet').innerHTML = IK.rozet(o.kademe); $('sezonEnIyi').textContent = K[o.kademe].ad;
      $('sezonYeniRozet').innerHTML = IK.rozet(o.basla); $('sezonYeni').textContent = K[o.basla].ad;
      $('sezonOdul').innerHTML = IK.svg('sikke') + '<b>+' + o.altin + '</b>' + tx('altın') + ' · ' + tx('Ranked: {k}', { k: K[o.kademe].ad });
      $('sezonMetin').textContent = tx('Yeni sezon: {k} kademesinden başlıyorsun.', { k: K[o.basla].ad });
    }
    $('sezonPass').hidden = !ps;
    if (ps) {
      // sezonun simgesi: sade rozet (ücretsiz şeridin 30. basamağı); ön sezonda rozet yok, kar tanesi
      var S = G.passSezon(ps.ay), rz = !ps.onSezon && S.sade ? EK.item(S.sade) : null;
      $('sezonPassRozet').innerHTML = rz ? '<img src="' + resim(rz) + '" alt="">' : sezonIk(S.simge);
      $('sezonPassBaslik').textContent = tx(ps.onSezon ? '{ad} ön sezonu bitti' : '{ad} sezonu bitti', { ad: tx(ps.ad) });
      var top = { a: 0, al: 0, kutu: 0, g: [] };
      ps.odul.forEach(function (x) { if (x.t === 'g') top.g.push(EK.item(x.id).ad); else top[x.t] += x.n; });
      $('sezonPassMetin').textContent = tx('{b}/{n} basamak çıktın.', { b: ps.basamak, n: ps.adet }) + ' ' + tx(ps.odul.length ? 'Alınmayan ödüller çantana kondu.' : 'Bütün ödüllerini almıştın.');
      var L = [];
      if (top.a) L.push('<li><i class="ikon-ates" aria-hidden="true"></i>' + tx('Ateşböceği') + '<b>+' + top.a + '</b></li>');
      if (top.al) L.push('<li>' + IK.svg('sikke') + tx('Altın') + '<b>+' + top.al + '</b></li>');
      if (top.kutu) L.push('<li>' + IK.svg('hediye') + tx('Kutu') + '<b>' + top.kutu + '</b></li>');
      top.g.forEach(function (ad) { L.push('<li>' + sezonIk(S.simge) + ad + '<b>' + tx('Koleksiyon\'da') + '</b></li>'); });
      $('sezonPassListe').innerHTML = L.join('');
      $('sezonPassListe').hidden = !L.length;
    }
    $('sezonBaslik').textContent = ps ? tx('{ay} bitti', { ay: ayAd(ps.ay) }) : tx('Sezon bitti!');
    var yeniAd = d ? tx(d.onSezon ? 'Ön sezon · {ad}' : '{ad} sezonu', { ad: tx(d.ad) }) : null;
    $('sezonYeniSatir').hidden = !d;
    if (d) $('sezonYeniSatir').innerHTML = sezonIk(d.simge) + '<span>' + tx('{s} başladı', { s: yeniAd }) + '</span><b>0/' + d.adet + '</b>';
    $('sezonAl').textContent = d ? tx('{ay} sezonuna bak', { ay: ayAd(d.ay) }) : tx('Ödülü al');
    $('sezonKapat').hidden = !d;
    pencereAc('sezonKatman');
    if (G.sfx && G.sfx.firefly) G.sfx.firefly();
    $('sezonAl').focus({ preventScroll: true });
  }
  // git: yeni sezonun şeridine geç (kart "… sezonuna bak"); ödüller her iki durumda da verilir
  function sezonAl(git) {
    var k = sezonKart || {}, n = k.rank && G.sezonOdulAl ? G.sezonOdulAl() : 0, pr = k.pass ? G.passSonAl() : null;
    sezonKart = null;
    pencereKapat('sezonKatman'); kapEtiket(); renderAnaGorev();
    if (n && !reduceMotion) { var b = $('altinBtn'); b.classList.remove('salla'); void b.offsetWidth; b.classList.add('salla'); }
    if (git !== true || !k.pass) SIRA.yolda(450);
    if (pr && pr.verilen.length) passOdulGoster(pr.verilen, null);
    if (git === true && k.pass) { openPass(); return; }
    setTimeout(sezonBak, 450); // birden çok bekleyen sezon varsa sıradaki
  }
  $('sezonAl').addEventListener('click', function () { sezonAl(!!(sezonKart && sezonKart.pass)); });
  $('sezonKapat').addEventListener('click', function () { sezonAl(false); });
  // Ranked ilk açıldığında (eski ilerlemeli kayıtta da) bir kez: hediye kartı, sikke üst şeritteki hapa
  function hediyeBak() {
    if (current !== 'ekAna') return;
    if (!ozAcik('ranked') || G.altin().hediyeVerildi) { sezonBak(); return; } // v0.99.60: ranked kapalıyken de (aylık pass sezon sonu)
    if (pencereAcik('girisKatman') || pencereAcik('altinKatman')) return;
    G.altinHediye(); kapEtiket();
    SIRA.yolda(700); setTimeout(function () { SIRA.pencere('hediye', function () { altinKartAc(true); }, anada); }, 700); // altın yukarıda yazıldı; kart sırasını bekler
  }
  function altinKartAc(hediye) {
    var A = G.altin();
    $('altinBaslik').textContent = hediye ? tx('Ranked açıldı') : tx('Altın');
    $('altinKartSayi').textContent = hediye ? '+' + A.hediye : A.bakiye;
    $('altinMetin').textContent = hediye ? tx('Hediye {n} altın! Ranked kapışmaya giriş {g} altın; kazanan {k} alır.', { n: A.hediye, g: A.giris, k: A.kazanc })
      : tx('Ranked kapışmaya giriş {g} altın; kazanan {k} alır. Altın, sikkeli ateşböceklerinden gelir: en çok Günlük Kuyu\'da, biraz da Hikâye\'de.', { g: A.giris, k: A.kazanc }) +
        (ozAcik('ranked') ? '' : ' ' + tx('Ranked {n}. bölümü geçince açılır.', { n: acilisBul('ranked').n }));
    $('altinBugun').innerHTML = IK.svg('sikke') + tx('Bugün {a}/{b} altın toplandı', { a: A.bugun, b: A.tavan });
    $('altinTamam').textContent = tx(hediye ? 'Harika' : 'Tamam');
    $('altinKatman').dataset.hediye = hediye ? '1' : '';
    pencereAc('altinKatman');
    if (hediye && G.sfx && G.sfx.firefly) G.sfx.firefly();
    $('altinTamam').focus({ preventScroll: true });
  }
  function altinKartKapat() {
    var h = $('altinKatman').dataset.hediye === '1';
    pencereKapat('altinKatman');
    // v0.99.41 açılış yolu (e): sikkeler hapa uçar, hap sayar; ardından Kapışma etiketi parlar ve salınır
    if (h) SIRA.yolda(1800);
    if (h) aclSikke(function () { setTimeout(function () { aclParla($('kapismaBtn')); setTimeout(sezonBak, 900); }, 150); });
  }
  $('altinBtn').addEventListener('click', function () { altinKartAc(false); });
  $('altinTamam').addEventListener('click', altinKartKapat);
  $('altinKatman').addEventListener('click', function (e) { if (e.target === this) altinKartKapat(); });
  // Alt sayfa: Sıradan (→ mod seçimi aynı sayfada kayarak) / Ranked (→ rakip aranıyor ya da yetersiz altın)
  var KAP_MODLAR = [
    { id: 'yaris', ad: 'Yarış', kural: 'İlk tepeye varan kazanır · ~35 sn', ik: 'metre', renk: '#5ec8ff' },
    { id: 'otuz', ad: '30 Saniye', kural: 'En yüksek hıza ulaşan kazanır · 30 sn', ik: 'saat', renk: '#ffe066' },
    { id: 'su', ad: 'Sudan Kaç', kural: 'Su hızlanarak yükselir, son kalan kazanır · ~40 sn', ik: 'su', renk: '#5fd38d' }];
  var KAP_G = ['kapSec', 'kapMod', 'kapEksikG', 'kapArk', 'kapKod'], kapModAmac = 'siradan'; // v0.99.42: Arkadaşla ve kod girişi; mod seçimi oda için de
  function kapGorunum(id) {
    if (id === 'kapSec' || id === 'kapEksikG') kapModAmac = 'siradan';
    if (id === 'kapMod') $('kapModBaslik').textContent = tx(kapModAmac === 'oda' ? 'Odanın modu' : 'Mod seç');
    KAP_G.forEach(function (g) {
      var el = $(g), ac = g === id; if (el.hidden === !ac) return;
      el.hidden = !ac;
      if (ac && !reduceMotion && !$('kapKatman').hidden) { el.classList.remove('kay'); void el.offsetWidth; el.classList.add('kay'); }
    });
    if (takim()) takim().sayfa('kap', { g: id });
    var bas = id !== 'kapKod' ? $(id).querySelector('h2') : null; // v0.99.102 (Görev 33, Fable): odak sayfanın başlığına (tabindex −1), hiçbir kart seçili görünmez; Tab ile ilk kart (Sıradan) gelir. Kod girişinde bugünkü gibi
    if (bas) { if (!bas.hasAttribute('tabindex')) bas.setAttribute('tabindex', '-1'); bas.focus({ preventScroll: true }); return; }
    var ilk = $(id).querySelector('button:not([hidden])'); if (ilk) ilk.focus({ preventScroll: true });
  }
  function kapDoldur() {
    var rOk = ozAcik('ranked');
    var rA = acilisBul('ranked'), rG = Math.max(0, Math.min(nextLevel() - 1, rA.n));
    $('kapRankedAlt').innerHTML = rOk ? IK.svg('sikke', '', 18) + tx('{n} altın', { n: 10 }) + '<i class="kp-yapay">' + tx('rakip yapay') + '</i>' : IK.svg('kilit', '', 18) + tx('{n}. bölümde açılır', { n: rA.n });
    // v0.99.41 açılış yolu (c): kilitli Ranked kartında ilerleme çubuğu (gri kartta sarı kalır)
    $('kapRankedIlerle').hidden = rOk;
    if (!rOk) { $('kapRankedDolu').style.width = Math.round(rG / rA.n * 100) + '%'; $('kapRankedOran').textContent = rG + '/' + rA.n; }
    if (rOk) { var A = G.altin(); $('kapAltinBilgi').innerHTML = IK.svg('sikke', '', 18) + tx('Altının: {n} · kazanan {k} alır', { n: A.bakiye, k: A.kazanc }); }
    else $('kapAltinBilgi').textContent = tx('Ranked\'te giriş altınla; kazanan potu alır.');
    rankSayfa();
    var son = G.kapSon ? G.kapSon() : null, h = '';
    KAP_MODLAR.forEach(function (m) {
      h += '<div class="aski kap-mod-aski"><i class="aski-ip" aria-hidden="true"></i><i class="cengel" aria-hidden="true"></i>' +
        '<button type="button" class="kap-mod-kart' + (m.id === son ? ' son' : '') + '" data-mod="' + m.id + '" style="--kp-renk:' + m.renk + '">' +
        '<span class="km-ik">' + IK.svg(m.ik) + '</span><span class="km-yazi"><b>' + tx(m.ad) + '</b><small>' + tx(m.id === 'otuz' && (kapModAmac === 'oda' ? window.KuyuKapismaAg && window.KuyuKapismaAg.ODA_PUAN : window.KuyuKapisma && window.KuyuKapisma.OTUZ && window.KuyuKapisma.OTUZ.acik) ? 'Hız + yükseklik puanı · 30 sn' : m.kural) + '</small></span>' + // v0.99.55: bot maçında varsayılan; odada Worker dağıtılınca (ODA_PUAN)
        (m.id === son ? '<em class="km-son">' + tx('Son oynanan') + '</em>' : '') + '</button></div>';
    });
    $('kapModlar').innerHTML = h; if (takim()) takim().sayfa('modlar');
    $('kapArkAski').hidden = !(window.KuyuArkadas && window.KuyuArkadas.acik()); // v0.99.42: yalnız sunucu hazırken (v0.99.43'ten beri canlıda; arkadas.js → CANLI)
  }
  function kapAc(gorunum) {
    if (!ozAcik('kapisma')) return;
    var s = save(); if (!s.kapGordu) { s.kapGordu = true; G.persist(); $('kapYeni').hidden = true; $('kapNokta').hidden = true; kapYeniYer(); }
    kapDoldur();
    KAP_G.forEach(function (g) { $(g).hidden = true; });
    kapModAmac = 'siradan';
    if (gorunum === 'eksik') kapEksikDoldur();
    pencereAc('kapKatman');
    kapGorunum(gorunum === 'mod' ? 'kapMod' : gorunum === 'eksik' ? 'kapEksikG' : 'kapSec');
    kilitleriUygula();
  }
  function kapKapat() { pencereKapat('kapKatman'); }
  function kapEksikDoldur() {
    var A = G.altin();
    $('kapEksikMetin').textContent = tx('Ranked için {n} altın daha gerek.', { n: A.eksik });
    $('kapYonGunlukAlt').textContent = tx('altının ana kaynağı · bugün {a}/{b}', { a: A.bugun, b: A.tavan });
    $('kapYonHikayeAlt').textContent = G.hikayeBitti() ? tx('Bölümler') : tx('{n}. bölüm', { n: G.siradakiOyna ? G.siradakiOyna() : G.siradaki() });
    if (takim()) takim().sayfa('eksik', { A: A });
  }
  function kapRanked() {
    if (!ozAcik('ranked')) return;
    if (G.altin().eksik > 0) { if ($('kapKatman').hidden) kapAc('eksik'); else { kapEksikDoldur(); kapGorunum('kapEksikG'); } return; }
    kapKapat(); G.startKapisma('cark', null, null);
  }
  function kapBasla(mod) { kapKapat(); G.startKapisma(mod, null, null); }
  $('kapismaBtn').addEventListener('click', function () { kapAc(); });
  $('kapSeritSiradan').addEventListener('click', function () { kapAc('mod'); });
  $('kapSeritRanked').addEventListener('click', kapRanked);
  // v0.99.110 (Görev 38, docs/yaris.md): tırmanma yarışı denemesi, yalnız ?yaris=2 açıkken; tek başına koşu (ücret, kayıt ve ölçüm yok)
  if (window.KuyuGorunum && window.KuyuGorunum.yaris && window.KuyuYaris) {
    $('yarisSerit').hidden = false; $('yarisBasla').addEventListener('click', yarisBas);
    // v0.99.111 (Görev 39): canlı 1v1. Sunucu "tirman"ı tanıyorsa (GET /oda/saglik → eslesmeModlar) "Rakip ara": ısınma koşusu + sıra;
    // tanımıyorsa (Worker henüz dağıtılmadı) ya da canlı kapalıysa "Canlı: yakında" (dokunulmaz).
    var yrb = $('yarisRakip');
    var yrDurum = function (d) { yrb.hidden = !!(OGR && !OGR.bitti(save().yaris)); yrb.disabled = d !== 'var'; yrb.classList.toggle('oz-kilit', d !== 'var'); yrb.textContent = tx(d === 'yok' ? 'Canlı: yakında' : 'Rakip ara'); if (PAKET && d === 'yok') yrb.hidden = true; };
    var yrKur = function () { var YC = window.KuyuCanli; if (YC && YC.tirmanAcik && YC.tirmanAcik()) { yrDurum('soruluyor'); YC.tirmanSaglik(function (d) { yrDurum(d); yarisRankCiz(); }); } else yrDurum('yok'); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', yrKur); else setTimeout(yrKur, 0); // js/canli.js bu dosyadan sonra yüklenir
    yrb.addEventListener('click', function () { if (!yrb.disabled && G.yarisCanli) G.yarisCanli(); });
    $('yarisRankedBtn').addEventListener('click', yarisRankBas); // v0.99.113 (Görev 41)
  }
  $('kapSiradanBtn').addEventListener('click', function () { kapGorunum('kapMod'); });
  $('kapRankedBtn').addEventListener('click', kapRanked);
  $('kapModlar').addEventListener('click', function (e) {
    var b = e.target.closest('[data-mod]'); if (!b) return;
    if (kapModAmac === 'oda') { setTimeout(function () { window.KuyuArkadas.kur(b.dataset.mod); }, reduceMotion ? 0 : 160); return; } // arkadaş odası: modu kuran seçer
    setTimeout(function () { kapBasla(b.dataset.mod); }, reduceMotion ? 0 : 160); // kart kısa salınır, sonra rakip aranıyor
  });
  $('kapGeri').addEventListener('click', function () { kapGorunum(kapModAmac === 'oda' ? 'kapArk' : 'kapSec'); });
  $('kapArkadasBtn').addEventListener('click', function () { kapModAmac = 'siradan'; kapGorunum('kapArk'); });
  $('kapArkGeri').addEventListener('click', function () { kapGorunum('kapSec'); });
  $('kapKodGeri').addEventListener('click', function () { kapGorunum('kapArk'); });
  // js/arkadas.js: alt sayfayı istenen görünümde açar (amac 'oda': mod seçimi oda kurar)
  function arkadasSayfa(g, amac) {
    if ($('kapKatman').hidden) { if (current === 'oyun' || current === 'ekAcilis' || current === 'ekDil') { home(true); show('ekAna'); } kapAc(); }
    kapModAmac = amac || (g === 'kapMod' ? kapModAmac : 'siradan');
    kapGorunum(g);
    if (g === 'kapKod' && window.KuyuArkadas) window.KuyuArkadas.kodGirisAc();
  }
  $('kapKapat').addEventListener('click', kapKapat);
  $('kapEksikKapat').addEventListener('click', kapKapat);
  $('kapYonGunluk').addEventListener('click', function () { kapKapat(); G.startDaily(); });
  $('kapYonHikaye').addEventListener('click', function () { kapKapat(); if (G.hikayeBitti()) openLevels(); else G.startLevel(G.siradakiOyna ? G.siradakiOyna() : G.siradaki()); });
  $('kapYonSiradan').addEventListener('click', function () { kapGorunum('kapMod'); });
  $('kapKatman').addEventListener('click', function (e) { if (e.target === this) kapKapat(); }); // boşluğa dokununca iner
  var girisSorulan = null;
  // Ana menüdeki görev şeridi: kaç görev bitti, tamamlanmaya en yakın görev, alınmamış ödül, yenilenmeye kalan süre.
  // ---------- Bugün (v0.99.7, İstişare 8 P2·9, Törehan 30/11) ----------
  // Günün işleri tek yerde: günlük giriş, Günlük Kuyu, görevler, vitrin, kutu. Ana ekranda Görevler etiketi "Bugün 2/5" olur;
  // sayfada üstte bu liste, altında giriş ve görevler. Kademeli açılışta kilitli olanlar sayılmaz, kilitli görünür.
  var BG = CILA && !(window.KuyuGorunum && window.KuyuGorunum.takim); // Görev 98: Günlük giriş tek yerde (listede); Askıda'da zaten tekti
  function bugunListe() {
    var gi = G.giris(), di = G.dailyInfo(), gl = G.gorevler(), gb = gl.filter(function (m) { return m.done; }).length, kd = G.kutuDurum(), vb = G.vitrinBugun();
    var L = [
      BG ? { id: 'giris', ad: tx('Günlük giriş · {n}. gün', { n: gi.gun + 1 }), alt: tx(gi.hazir ? 'Bugünün ödülü {n} ateşböceği' : 'Bugün alındı · yarın {n} ateşböceği', { n: gi.odul }), tamam: !gi.hazir, al: gi.hazir }
        : { id: 'giris', ad: 'Günlük giriş', alt: gi.hazir ? 'Ödül hazır · aşağıda' : 'Alındı', tamam: !gi.hazir },
      { id: 'gunluk', oz: 'yarisma', ad: 'Günlük Kuyu', alt: di.playedToday ? tx('{n} yıldız', { n: di.yildiz }) : 'Bugün oynanmadı', tamam: !!di.playedToday, git: function () { G.startDaily(); } },
      { id: 'gorev', ad: 'Görevler', alt: tx('{a}/{b} tamam', { a: gb, b: gl.length }), tamam: gb === gl.length },
      { id: 'vitrin', oz: 'market', ad: 'Günlük vitrin', alt: vb ? 'Bakıldı' : 'Bugünün ürünleri', tamam: vb, git: function () { openDolap('market'); } },
      { id: 'kutu', oz: 'kutu', ad: 'Kutu', alt: tx('{a}/{b} açıldı', { a: kd.acilan, b: kd.gunluk }), tamam: kd.kalan === 0, git: function () { openDolap('market'); } }
    ];
    L.forEach(function (x) { x.kilit = !!(x.oz && !ozAcik(x.oz)); });
    return L;
  }
  function bugunSay(L) { var a = L.filter(function (x) { return !x.kilit; }); return { bitti: a.filter(function (x) { return x.tamam; }).length, top: a.length }; }
  function renderBugun() {
    passSatirYaz(); // v0.99.60
    var L = bugunListe(), el = $('bugunListe'); if (!el) return;
    el.innerHTML = L.map(function (x) {
      var ik = x.tamam ? IK.svg('tik') : x.kilit ? IK.svg('kilit') : '<i class="bg-bos"></i>';
      var alt = x.kilit ? tx('{n}. bölümü geçince açılır', { n: acilisBul(x.oz).n }) : x.alt;
      return '<button type="button" class="bugun-satir' + (x.tamam ? ' tamam' : '') + (x.kilit ? ' kilitli' : '') + ((x.git || x.al) && !x.kilit && !x.tamam ? ' gidilir' : '') + '" data-bugun="' + x.id + '">' +
        '<span class="bg-ik" aria-hidden="true">' + ik + '</span><span class="bg-yazi"><b>' + x.ad + '</b><small>' + alt + '</small></span>' +
        (x.al ? '<span class="ana g-al bg-al">' + tx('Al') + '</span>' : x.git && !x.kilit && !x.tamam ? '<span class="bg-git" aria-hidden="true">›</span>' : '') + '</button>';
    }).join(''); if (window.KuyuTakim) window.KuyuTakim.sayfa('bugun');
  }
  $('bugunListe').addEventListener('click', function (e) {
    var b = e.target.closest('[data-bugun]'); if (!b) return;
    var x = bugunListe().filter(function (y) { return y.id === b.dataset.bugun; })[0]; if (!x) return;
    if (x.kilit) { toast(tx('{ad} {n}. bölümü geçince açılır', { ad: tx(acilisBul(x.oz).ad), n: acilisBul(x.oz).n }), 1800); return; }
    if (x.id === 'giris' && BG) { if (x.al) openGiris(); return; }
    if (x.id === 'giris') { var gs = $('girisSatir'); if (gs) gs.scrollIntoView({ block: 'center', behavior: reduceMotion ? 'auto' : 'smooth' }); return; }
    if (x.id === 'gorev') { var gl2 = $('gorevListe'); if (gl2) gl2.scrollIntoView({ block: 'start', behavior: reduceMotion ? 'auto' : 'smooth' }); return; }
    if (x.git) x.git();
  });
  function renderAnaGorev() {
    var list = G.gorevler(), bitti = 0, bekleyen = 0, cubuk = '';
    list.forEach(function (m) {
      if (m.done) bitti++;
      if (m.done && !m.claimed) bekleyen++;
      cubuk += '<i class="' + (m.claimed ? 'alindi' : m.done ? 'bitti' : '') + '"><i style="width:' + Math.round(m.prog / m.target * 100) + '%"></i></i>';
    });
    var alt;
    if (bekleyen) alt = bekleyen === 1 ? tx('Ödül hazır · almak için dokun') : tx('{n} ödül hazır · almak için dokun', { n: bekleyen });
    else if (bitti === list.length) {
      var left = G.yeniGune(), hh = Math.floor(left / 3600000), mm = Math.floor(left % 3600000 / 60000);
      alt = tx('Hepsi tamam · yenileri {t} sonra', { t: zm((hh ? hh + ' sa ' : '') + mm + ' dk') });
    } else {
      // tamamlanmaya en yakın görev
      var en = list.filter(function (m) { return !m.done; }).sort(function (a, b) { return b.prog / b.target - a.prog / a.target; })[0];
      alt = window.KuyuGorev.missionText(en) + ' · ' + en.prog + '/' + en.target;
    }
    // v0.99.7: etiket "Bugün": günün işlerinden kaçı yapıldı; çubuk her iş için bir parça
    var BL = bugunListe(), bs = bugunSay(BL);
    cubuk = BL.filter(function (x) { return !x.kilit; }).map(function (x) { return '<i class="' + (x.tamam ? 'alindi' : '') + '"><i style="width:' + (x.tamam ? 100 : 0) + '%"></i></i>'; }).join('');
    $('anaGorevBaslik').textContent = 'Bugün';
    $('anaGorevAlt').textContent = bekleyen ? 'Ödül hazır' : bs.bitti + '/' + bs.top;
    $('anaGorevNokta').hidden = !bekleyen;
    $('anaGorevCubuk').innerHTML = cubuk;
    $('anaGorevBtn').classList.toggle('hazir', bekleyen > 0);
    // v0.99.60: pass açıkken köşede basamak rozeti; görev ya da sezon ödülü hazırsa sarı ve salınır (kırmızı nokta yerine; kartta tek uyarı)
    var pd = passRozetYaz();
    if (pd) { $('anaGorevNokta').hidden = true; $('passRozet').classList.toggle('al', bekleyen > 0 || pd.hazir > 0); }
    if (YENI) { $('anaGorevNokta').hidden = !bekleyen; anaPassYaz(); } // v0.99.74: sezon ödülü pass şeridinde, görev ödülü madalyonda
    $('anaGorevBtn').setAttribute('aria-label', tx('Bugün: {a} / {b} iş tamam. Görevler: {c} / {d}. {alt}', { a: bs.bitti, b: bs.top, c: bitti, d: list.length, alt: alt }) +
      (pd ? ' ' + tx('Sezon: {b}. basamak.', { b: pd.basamak }) + (pd.hazir ? ' ' + tx(pd.hazir === 1 ? '1 ödül hazır' : '{n} ödül hazır', { n: pd.hazir }) + '.' : '') : ''));
  }
  // ---------- Aylık pass (v0.99.60, İstişare 12, Görev 4: docs/istisare-12-pass.md (d)) ----------
  // Ana ekrana yeni öğe yok: "Bugün" kartının köşesinde basamak rozeti (ödül hazırsa sarı, salınır; kırmızı nokta yerine),
  // Bugün sayfasının üstünde sezon satırı, ayrı şerit sayfası (ekPass), kilitli sezon kartı, ana ekranda üstten inen basamak
  // etiketi, rank ödülüyle tek sezon sonu kartı. Kademeli açılışta Görevler'le (5. bölüm) açılır. Yükleniyor yok (yerel kayıt).
  function sezonIk(simge) { return IK.al(simge) || IK.al('sezon'); } // sezonun küçük işareti (js/pass.js → simge; v0.99.173, eskiden hep kar tanesi)
  function yay(oran, boy, kal, renk) {
    var r = boy / 2 - kal / 2, c = 2 * Math.PI * r, o = Math.max(0, Math.min(1, oran || 0));
    return '<svg class="ps-yay" viewBox="0 0 ' + boy + ' ' + boy + '" aria-hidden="true"><circle cx="' + boy / 2 + '" cy="' + boy / 2 + '" r="' + r + '" fill="none" stroke="rgba(255,255,255,.16)" stroke-width="' + kal + '"/>' +
      (o > 0 ? '<circle cx="' + boy / 2 + '" cy="' + boy / 2 + '" r="' + r + '" fill="none" stroke="' + (renk || '#ffe066') + '" stroke-width="' + kal + '" stroke-linecap="round" stroke-dasharray="' + (c * o).toFixed(1) + ' ' + c.toFixed(1) + '"/>' : '') + '</svg>';
  }
  function ayAd(ay) { var d = new Date(+ay.slice(0, 4), +ay.slice(5, 7) - 1, 15), s = d.toLocaleDateString(yerKod(), { month: 'long' }); return s.charAt(0).toLocaleUpperCase(yerKod()) + s.slice(1); }
  function passAcik() { return !!(G.passVar && G.passAcik()); }
  // ödülün yazısı ("25 ateşböceği", "5 altın", "Kutu", görünüm adı)
  function odulYazi(o) {
    if (o.t === 'a') return tx('{n} ateşböceği', { n: o.n });
    if (o.t === 'al') return tx('{n} altın', { n: o.n });
    if (o.t === 'kutu') return tx('Kutu');
    var it = o.id && window.KuyuEkonomi.item(o.id); return it ? it.ad : tx('Yakında');
  }
  // şerit etiketinin içi (tek ödül ya da 30. basamaktaki rozet + altın)
  function odulIc(L) {
    return L.map(function (o, i) {
      var kucuk = L.length > 1 && i > 0;
      if (o.t === 'a') return '<span class="ps-o' + (kucuk ? ' kucuk' : '') + '"><i class="ikon-ates" aria-hidden="true"></i><b>' + o.n + '</b></span>';
      if (o.t === 'al') return '<span class="ps-o' + (kucuk ? ' kucuk' : '') + '">' + IK.svg('sikke') + '<b>' + o.n + '</b></span>';
      if (o.t === 'kutu') return '<span class="ps-o dik">' + IK.svg('hediye') + '<small>' + tx('Kutu') + '</small></span>';
      var it = o.id && window.KuyuEkonomi.item(o.id);
      return '<span class="ps-o dik gor">' + (it ? '<img src="' + resim(it) + '" alt="">' : '<b class="ps-soru">?</b>') + '<small>' + (it ? it.ad : tx('Yakında')) + '</small></span>';
    }).join('');
  }
  // a) Bugün kartının köşesindeki basamak rozeti; pass kilitliyse gizli. Döner: pass durumu ya da null
  function passRozetYaz() {
    var b = $('anaGorevBtn'), r = $('passRozet'), d = passAcik() ? G.passDurum() : null;
    if (!d) { if (r) r.hidden = true; return null; }
    if (!r) { b.insertAdjacentHTML('beforeend', '<span class="pass-rozet" id="passRozet" aria-hidden="true"></span>'); r = $('passRozet'); }
    r.hidden = false; r.innerHTML = yay(d.oran, 34, 4) + '<b>' + d.basamak + '</b>';
    return d;
  }
  // b) Bugün sayfasının üstündeki sezon satırı
  function passSatirYaz() {
    var el = $('passSatir'); if (!el) return;
    var d = G.passVar ? G.passDurum() : null; el.hidden = !d; if (!d) return;
    var acik = passAcik();
    el.classList.toggle('kilitli', !acik); el.classList.toggle('hazir', acik && d.hazir > 0);
    var alt = !acik ? tx('{n}. bölümü geçince açılır', { n: acilisBul('gorev').n })
      : (d.tamam ? tx('Şerit tamam') : tx('{a}/{b} PP', { a: d.icinde, b: d.bedel })) + (d.hazir ? ' · ' + tx(d.hazir === 1 ? '1 ödül hazır' : '{n} ödül hazır', { n: d.hazir }) : '') + ' · ' + tx(d.kalan === 1 ? 'son gün' : '{n} gün kaldı', { n: d.kalan });
    el.innerHTML = '<span class="ps-halka">' + yay(acik ? d.oran : 0, 48, 5) + '<b>' + (acik ? d.basamak : IK.svg('kilit')) + '</b></span>' +
      '<span class="ps-sat-yazi"><b>' + tx(d.onSezon ? 'Ön sezon · {ad}' : 'Sezon · {ad}', { ad: tx(d.ad) }) + '</b><small>' + alt + '</small></span><span class="bg-git" aria-hidden="true">›</span>';
    el.setAttribute('aria-label', tx(d.onSezon ? 'Ön sezon · {ad}' : 'Sezon · {ad}', { ad: tx(d.ad) }) + ', ' + (acik ? tx('{b}. basamak', { b: d.basamak }) + ', ' : '') + alt);
    if (window.KuyuTakim) window.KuyuTakim.sayfa('satir');
  }
  $('passSatir').addEventListener('click', function () {
    if (!passAcik()) { toast(tx('{ad} {n}. bölümü geçince açılır', { ad: tx('Sezon'), n: acilisBul('gorev').n }), 1800); return; }
    openPass();
  });
  // c) şerit sayfası
  var passKaydirma = null;
  function openPass() { renderPass(); show('ekPass'); passKaydir(); }
  function passKaydir() {
    var d = G.passDurum(), sat = document.querySelector('#passSerit [data-no="' + Math.min(d.adet, d.basamak + 1) + '"]'), e = $('ekPass');
    e.scrollTop = 0; if (sat && d.basamak > 1) e.scrollTop = Math.max(0, sat.getBoundingClientRect().top - e.getBoundingClientRect().top - e.clientHeight * 0.42);
  }
  function renderPass() {
    var d = G.passDurum(), P = G.passPP, h = '';
    $('passBaslik').textContent = tx(d.onSezon ? 'Ön sezon' : 'Sezon');
    var ust = (d.onSezon ? tx('{ay} ön sezonu', { ay: ayAd(d.ay) }) : tx('{ay} sezonu', { ay: ayAd(d.ay) })) + ' · ' + tx(d.kalan === 1 ? 'son gün' : '{n} gün kaldı', { n: d.kalan }) + ' · ' + d.basamak + '/' + d.adet;
    var haplar = [[tx('Görevler'), P.gorev[0] + '–' + P.gorev[2]], [tx('Yeni bölüm'), P.bolumYeni], [tx('Madalya'), P.madalya], [tx('Günlük'), P.gunlukKosu[0]], [tx('Haftalık'), P.haftalikKosu[0]], [tx('Kapışma'), P.kapisma.yenik + '–' + P.kapisma.galip]];
    h += '<div class="ps-bas"><div class="ps-bas-ust"><span class="ps-halka buyuk">' + yay(d.basamak / d.adet, 52, 5) + '<b>' + d.basamak + '</b></span><span class="ps-bas-yazi"><h3>' + tx(d.ad) + '</h3><small>' + ust + '</small></span>' + sezonIk(d.simge) + '</div>' +
      '<div class="ps-bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + d.bedel + '" aria-valuenow="' + d.icinde + '"><i style="width:' + (d.oran * 100).toFixed(1) + '%"></i><span>' + (d.tamam ? tx('Şerit tamam · {n} PP', { n: d.pp }) : tx('{a} / {b} PP', { a: d.icinde, b: d.bedel })) + '</span></div>' +
      '<div class="ps-kaynak">' + (d.pp === 0 ? '<span class="ilk">' + tx('Bugün bir görev yap: +{n} PP', { n: P.gorev[0] }) + '</span>' : '') + haplar.map(function (x) { return '<span>' + x[0] + ' <b>' + x[1] + '</b></span>'; }).join('') + '</div></div>';
    h += '<div class="ps-sutun"><span class="u">' + tx('Ücretsiz') + '</span><i></i><button type="button" class="p" id="passSutunP">' + (d.aktif && !d.onSezon ? '' : IK.svg('kilit', '', 18)) + tx(d.onSezon ? 'Ocak\'ta' : 'Sezon kartı') + '</button></div>';
    h += '<div class="ps-serit" id="passSerit">';
    d.adimlar.forEach(function (a) {
      var al = a.gecti && !a.uAlindi, sinif = a.gecti ? 'gecti' : a.no === d.basamak + 1 ? 'siradaki' : 'gelecek';
      h += '<div class="ps-satir ' + sinif + '" data-no="' + a.no + '">' +
        '<button type="button" class="ps-od u' + (al ? ' al' : '') + (a.uAlindi ? ' alindi' : '') + (a.u.length > 1 ? ' coklu' : '') + '" data-u="' + a.no + '" aria-label="' + tx('{n}. basamak, ücretsiz: {o}', { n: a.no, o: a.u.map(odulYazi).join(', ') }) + ', ' + tx(a.uAlindi ? 'alındı' : al ? 'almak için dokun' : 'kilitli') + '">' +
          odulIc(a.u) + (a.uAlindi ? '<span class="ps-tik" aria-hidden="true">' + IK.svg('tik') + '</span>' : '') + (al ? '<em class="ps-al" aria-hidden="true">' + tx('AL') + '</em>' : '') + '</button>' +
        '<span class="ps-no" aria-hidden="true">' + a.no + '</span>' +
        (d.onSezon ? '<button type="button" class="ps-od p bos" data-p="' + a.no + '" aria-label="' + tx('Sezon kartı Ocak\'ta başlıyor') + '"><small>' + tx('Ocak\'ta') + '</small></button>'
          : a.pHazir || a.pAlindi || (d.aktif && !a.gecti) ? '<button type="button" class="ps-od p' + (a.pHazir ? ' al' : a.pAlindi ? ' alindi' : '') + '" data-p="' + a.no + '" aria-label="' + tx('{n}. basamak, sezon kartı: {o}', { n: a.no, o: a.p.map(odulYazi).join(', ') }) + ', ' + tx(a.pHazir ? 'almak için dokun' : a.pAlindi ? 'alındı' : 'kilitli') + '">' + odulIc(a.p) + (a.pHazir ? '<em class="ps-al" aria-hidden="true">' + tx('AL') + '</em>' : a.pAlindi ? '<span class="ps-tik" aria-hidden="true">' + IK.svg('tik') + '</span>' : '') + '</button>' // v0.99.175, yalnız ?abone=1
          : '<button type="button" class="ps-od p" data-p="' + a.no + '" aria-label="' + tx('{n}. basamak, sezon kartı: {o}, kilitli', { n: a.no, o: a.p.map(odulYazi).join(', ') }) + '">' + odulIc(a.p) + '<span class="ps-kil" aria-hidden="true">' + IK.svg('kilit', '', 18) + '</span></button>') +
        '</div>';
    });
    h += '</div><p class="not">' + tx('Sezon ayın son günü biter; alınmayan ödüller kaybolmaz, sezon sonunda verilir. Pass puanı (PP) her moddan gelir, en çok görevlerden.') + ((d.aktif || window.KuyuMagazaEkran) && !d.onSezon ? '' : ' ' + tx(d.onSezon ? 'Ocak\'ta 30 basamaklı ilk sezon ve sezon kartı başlıyor.' : PAKET ? 'Sezon kartı henüz satışta değil.' : 'Sezon kartı (ücretli şerit) mağaza sürümünde gelecek.')) + '</p>';
    $('passIc').innerHTML = h; if (window.KuyuMagazaEkran) window.KuyuMagazaEkran.serit(d); /* v0.99.183, yalnız ?abone=1 */ if (window.KuyuTakim) window.KuyuTakim.sayfa('pass'); // v0.99.155, yalnız ?takim=1
  }
  function passOdulGoster(verilen, el) {
    var ates = 0, altin = 0, gor = [], kutu = [];
    verilen.forEach(function (v) { if (v.t === 'a') ates += v.n; else if (v.t === 'al') altin += v.n; else if (v.t === 'g' && v.id) gor.push(window.KuyuEkonomi.item(v.id).ad); else if (v.t === 'kutu' && v.kutu) kutu.push(v.kutu); });
    var L = [];
    if (ates) L.push(tx('+{n} ateşböceği', { n: ates }));
    if (altin) L.push(tx('+{n} altın', { n: altin }));
    if (gor.length) L.push(tx('{ad} Koleksiyon\'da', { ad: gor.join(', ') }));
    if (kutu.length) SIRA.yolda(500);
    if (L.length) toast(L.join(' · '), gor.length ? 3200 : 2000, 'bekle');
    if (his() && (ates || altin || gor.length)) his().olay('odul', { ates: ates, altin: altin, el: el, tik: el && el.querySelector('.tk-h .ik') }); // v0.99.160, yalnız ?takim=1
    else if (ates || altin || gor.length) { if (G.sfx) G.sfx.firefly(); if (el) kutla(el); }
    if (gor.length) resimBellek = {};
    // birden çok kutu: biri kapanınca öteki (v0.99.171; ad aynı olsaydı sıraya yalnız sonuncusu girerdi)
    if (kutu.length) setTimeout(function () { kutu.forEach(function (k, i) { SIRA.pencere('kutu' + (i || ''), function () { kutuGoster(k, tx('Sezon kutusu')); }); }); }, ates || altin ? 500 : 0);
  }
  $('passIc').addEventListener('click', function (e) {
    var u = e.target.closest('[data-u]'), p = e.target.closest('[data-p]');
    var d = G.passDurum(), a = p && d.adimlar[+p.dataset.p - 1], pAcik = !!a && (a.pHazir || a.pAlindi || (d.aktif && !d.onSezon && !a.gecti)); // ücretli ödül dokunulabilir (yalnız ?abone=1)
    if (e.target.closest('#passSutunP') || (p && !pAcik)) { if (d.aktif && !d.onSezon && !window.KuyuMagazaEkran) toast(tx('Sezon kartın açık'), 1400); else passKilitAc(); return; }
    var serit = u ? 'u' : p ? 'p' : null; if (!serit) return;
    var no = +(u || p).dataset[serit]; a = d.adimlar[no - 1];
    if (u ? a.uAlindi : a.pAlindi) { toast(tx('Bu ödül alındı'), 1400); return; }
    if (!a.gecti) { toast(tx('{n}. basamakta açılır · {k} PP kaldı', { n: no, k: no * d.bedel - d.pp }), 1800); return; }
    var r = G.passAl(no, serit); if (!r || !r.ok) return;
    var ust = $('ekPass').scrollTop; renderPass(); $('ekPass').scrollTop = ust;
    passOdulGoster(r.verilen, document.querySelector('#passSerit [data-' + serit + '="' + no + '"]'));
  });
  $('passGeri').addEventListener('click', function () { openTasks(); });
  if (CILA && $('ekYarisma').querySelector('h2')) $('ekYarisma').querySelector('h2').textContent = 'Yarışma'; // v0.99.132 (Görev 57): başlık sekmenin adıyla aynı (EN: js/dil.js)
  // v0.99.131 (Görev 56, yalnız ?cila=1): alt sayfaların başlığının solunda geri oku (Sezon'unki vardı)
  if (CILA) ['ekHarita', 'ekBolumler', 'ekGorevler', 'ekAyarlar', 'ekIstat'].forEach(function (id) {
    var h = $(id).querySelector('.hr-kiris > h2, .sayfa-ust > h2'), b = h && $('passGeri').cloneNode(true);
    if (!h) return;
    b.removeAttribute('id'); b.className = 'ps-geri c-geri'; b.setAttribute('aria-label', 'Geri'); // çeviren: js/dil.js
    b.addEventListener('click', ustSayfa); h.parentNode.insertBefore(b, h);
  });
  // d) kilitli sezon kartı: bu sezonun görünümleri (ön sezonda Ocak'ınkiler), toplamlar, "Mağaza sürümünde" (fiyat yok)
  function passKilitAc() {
    var d = G.passDurum(), S = d.onSezon ? G.passSezon(G.passIlk) : null, gor = S ? S.gorunum : d.gorunum, EK = window.KuyuEkonomi;
    var TP = S ? window.KuyuPass.toplam(S, 'p') : d.toplamP, al = TP.al, at = TP.a;
    $('passKilitMetin').textContent = d.onSezon ? tx('Sezon kartı Ocak\'ta başlıyor: {g} görünüm, {al} altın ve {a} ateşböceği.', { g: gor.length, al: al, a: at })
      : !gor.length ? tx('{ay} sezonu: {al} altın ve {a} ateşböceği ücretli şeritte. Görünümler yakında.', { ay: ayAd(d.ay), al: al, a: at }) // içeriği yazılmamış ay (v0.99.171)
      : tx('{ay} sezonunun {g} görünümü, {al} altın ve {a} ateşböceği ücretli şeritte.', { ay: ayAd(d.ay), g: gor.length, al: al, a: at });
    $('passKilitIzgara').innerHTML = gor.map(function (id) { var it = EK.item(id); return it ? '<button type="button" class="pk-gor" data-kol="' + id + '" aria-label="' + tx('{ad}, önizle', { ad: it.ad }) + '"><img src="' + resim(it, 54) + '" alt=""><small>' + it.ad + '</small></button>' : ''; }).join('');
    $('passKilitListe').innerHTML = '<li>' + IK.svg('kilit') + tx('Kartı alınca geçtiğin basamakların ödülleri hemen verilir') + '</li>' +
      '<li><i class="ikon-ates" aria-hidden="true"></i>' + tx('Günlük ve Haftalık Kuyu\'da deneme sınırı ve hak videosu yok') + '</li>' +
      '<li>' + sezonIk((S || d).simge) + tx('Sezon görünümleri Market\'te satılmaz') + '</li>';
    var ab = window.KuyuMagazaEkran; if (ab) ab.hazirla(); // v0.99.183, yalnız ?abone=1: satın alma hâlleri aynı pencerede
    pencereAc('passKatman');
    if (ab) ab.odak(); else $('passKilitTamam').focus({ preventScroll: true });
  }
  $('passKilitTamam').addEventListener('click', function () { pencereKapat('passKatman'); });
  $('passKatman').addEventListener('click', function (e) { if (e.target === this) pencereKapat('passKatman'); });
  $('passKilitIzgara').addEventListener('click', function (e) {
    var b = e.target.closest('[data-kol]'); if (!b) return; var it = window.KuyuEkonomi.item(b.dataset.kol); if (!it) return;
    pencereKapat('passKatman'); openKol(it.tur, it.id); // Koleksiyon'da kilitli ama önizlenir
  });
  // e) basamak anı: sonuç kartından ana ekrana dönünce üstten asılı etiket iner; 4 sn sonra yukarı çekilir, ödül şeritte bekler
  var anT = 0;
  function anBak() {
    if (current !== 'ekAna' || !passAcik() || !$('passAn').hidden) return;
    if (acikPencere() || perdeVar()) { SIRA.pencere('basamak', anBak, anada); return; } // v0.99.153: pencere kapanınca iner
    var a = G.passAn(); if (!a || a.yeni <= 0) return;
    G.passAnGordu();
    var ilk = a.d.adimlar.filter(function (x) { return x.gecti && !x.uAlindi; })[0];
    $('passAnHalka').innerHTML = yay(1, 50, 5) + '<b>' + a.basamak + '</b>';
    $('passAnBaslik').textContent = tx('{n}. basamak!', { n: a.basamak }); // tek satır (dar ekranda kırılmasın); kaç basamak geçildiği halkada
    $('passAnAlt').textContent = !ilk ? tx('Sezon şeridinde') : a.hazir > 1 ? tx('{n} ödül hazır', { n: a.hazir }) : tx('Ücretsiz: {o} hazır', { o: odulYazi(ilk.u[0]) });
    $('passAnAl').hidden = !ilk;
    var el = $('passAn'); el.hidden = false; el.classList.remove('git');
    if (G.sfx && G.sfx.acilis) G.sfx.acilis(true); else if (G.sfx && G.sfx.firefly) G.sfx.firefly();
    clearTimeout(anT); anT = setTimeout(anKapat, 4000);
  }
  function anKapat() { var el = $('passAn'); clearTimeout(anT); if (el.hidden) return; el.classList.add('git'); setTimeout(function () { el.hidden = true; el.classList.remove('git'); }, reduceMotion ? 0 : 320); }
  $('passAnAl').addEventListener('click', function (e) {
    e.stopPropagation(); var L = G.passHepsi(), v = []; L.forEach(function (r) { v = v.concat(r.verilen); });
    anKapat(); renderAnaGorev(); passOdulGoster(v, $('anaGorevBtn'));
  });
  $('passAn').addEventListener('click', function () { anKapat(); openPass(); });
  // f) avatar çerçevesi ve rozet (ana ekrandaki profil düğmesi, Profil)
  function susUygula() {
    var sus = G.profilSus ? G.profilSus() : {};
    ['#profilBtn .avatar', '#prAvatar'].forEach(function (q) {
      var el = document.querySelector(q); if (!el) return;
      var img = el.querySelector('.av-cerceve');
      if (sus.cerceve) { if (!img) { img = document.createElement('img'); img.className = 'av-cerceve'; img.alt = ''; el.appendChild(img); } img.src = sus.cerceve; } else if (img) img.remove();
    });
    var rz = $('prRozet'); if (rz) { rz.hidden = !sus.rozet; if (sus.rozet) rz.src = sus.rozet; }
  }
  $('anaGorevBtn').addEventListener('click', function () { openTasks(); });
  // v0.75: ana ekranın yan kartları ve üst çubuğu
  $('yanGunluk').addEventListener('click', function () { oynaGecis(function () { G.startDaily(); }); }); // v0.99.74: zemine iniş geçişi
  $('yanHaftalik').addEventListener('click', function () { oynaGecis(function () { G.startWeekly(); }); });
  $('paraBtn').addEventListener('click', function () { openDolap('market'); });
  $('ayarBtn').addEventListener('click', function () { openSettings(); });
  $('bolumHap').addEventListener('click', function () { openHarita(); }); // v0.87: "harita ›" çipi kuyu duvarı haritasını açar
  // v0.99.26: CSS ::after yazıları dile göre (data- özniteliğinden)
  document.querySelectorAll('.bh-alt').forEach(function (e) { e.setAttribute('data-harita', tx('harita ›')); });
  if ($('ekHarita')) $('ekHarita').setAttribute('data-ileri', tx('Dokun, hemen başla'));
  // Yarışma sekmesi = Sıralama (v0.89): skor tablosu tam sayfa. Günlük ve Haftalık Kuyu ana ekranda.
  // Ana ekrandaki "Sıralama" etiketi ve sonuç kartındaki "Tam tablo ›" da buraya gelir (tur: 'haftalik' | 'gunluk').
  // v0.99.112 (Görev 40, js/ogretim.js): yarış şeridi: öğretim bitene dek "Öğretim n/7", bitince yarış ve kilitli Ranked satırı
  function yarisSeritCiz() {
    if (!OGR) return;
    var y = save().yaris, b = OGR.bitti(y), yb = b || OGR.teklifGerek(y); // v0.99.193: eski oyuncuda şerit yarışın kendisi, dersler düğmede
    $('yarisSerit').querySelector('b').textContent = yb ? tx('deneme: tırmanma yarışı') : tx('Öğretim {a}/{b}', { a: OGR.biten(y), b: OGR.SAYI });
    $('yarisBasla').textContent = tx(yb || !OGR.biten(y) ? 'Başla' : 'Devam et');
    $('yarisRakip').hidden = !b;
    var dv = b && !OGR.atla && !!(y && y.eski) && OGR.biten(y) < OGR.SAYI, db = $('yarisDersBtn');
    if (dv && !db) { db = document.createElement('button'); db.type = 'button'; db.className = 'r'; db.id = 'yarisDersBtn'; db.addEventListener('click', function () { G.yarisDers(); }); $('yarisSerit').appendChild(db); }
    if (db) { db.hidden = !dv; db.textContent = tx('Dersler {a}/{b}', { a: OGR.biten(y), b: OGR.SAYI }); }
    if (OD) { if (!$('yarisOdulBtn')) { var ob = document.createElement('button'); ob.type = 'button'; ob.className = 'r'; ob.id = 'yarisOdulBtn'; ob.textContent = tx('Ödüller'); ob.addEventListener('click', odulAc); $('yarisSerit').appendChild(ob); } $('yarisOdulBtn').hidden = !b; }
    yarisRankCiz(true);
  }
  // v0.99.113 (Görev 41): Ranked satırı: kilitli (3 canlı Sıradan maçı) → sunucuda yoksa "yakında" → girişsizse "Ranked için giriş yap" → rozet, kademe,
  // puan ve "Ranked" düğmesi. yrRank: son okunan rank (sunucudan); yrIs: istek sürüyor.
  var yrRank = null, yrIs = false, yrHata = false;
  function yarisRankCiz(tazele) {
    if (!OGR) return;
    var y = save().yaris, k = OGR.rankedKalan(y), r = $('yarisRanked'), d = $('yarisRankedBtn'), YC = window.KuyuCanli, ONL = window.KuyuOnline;
    var var_ = !!(YC && YC.rankedVar && YC.rankedVar()), giris = var_ && ONL.rankedGirisVar();
    r.hidden = !OGR.bitti(y); d.hidden = r.hidden || k > 0 || !var_;
    if (PAKET && !var_ && !(k > 0)) { r.hidden = true; return; } // mağaza sürümünde "yakında" yazmaz
    if (k > 0 || !var_) { r.textContent = k > 0 ? tx('Ranked: {n} maç sonra', { n: k }) : tx('Ranked: yakında'); return; }
    d.disabled = yrIs && !yrRank; d.textContent = tx(giris ? 'Ranked ara' : 'Ranked için giriş yap');
    if (yrRank && giris) {
      var K = window.KuyuRank.kademe(yrRank.puan);
      if (OD) r.classList.add('yo-rank');
      r.innerHTML = (OD ? '<img class="yo-portre" src="' + G.portre(K) + '" alt="">' : '') + IK.rozet(K, 'mini') + '<span>' + tx('Ranked: {k} · {p} puan', { k: window.KuyuRank.KADEMELER[K].ad, p: yrRank.puan }) + (yrRank.mac ? ' · ' + tx('{a} maç, {b} galibiyet', { a: yrRank.mac, b: yrRank.galibiyet }) : '') + '</span>';
    } else r.textContent = yrHata ? tx('Ranked: bağlantı yok') : giris ? tx('Ranked: yükleniyor') : tx('Ranked: puanın hesabında tutulur');
    if (giris && !r.hidden && (tazele || !yrRank) && !yrIs && !(yrHata && !tazele)) yarisRankAl();
  }
  function yarisRankAl() {
    yrIs = true; yrHata = false;
    window.KuyuOnline.rankedOku().then(function (v) { yrRank = v; yrHata = !v; if (OD) odulYeniBildir(G.odulRank(v)); }, function () { yrHata = true; }).then(function () { yrIs = false; yarisRankCiz(); });
  }
  function yarisRankBas() {
    if (yrIs && !yrRank) return;
    if (window.KuyuOnline.rankedGirisVar()) { G.yarisCanli(true); return; }
    yarisRankAl(); yarisRankCiz(); // giriş: oyunun anonim hesabı açılır, rank okunur
  }
  // ---------- yarış ödülleri (v0.99.118, Görev 45; js/odul.js) ----------
  // Yarışma şeridindeki "Ödüller" düğmesi alt sayfayı açar: üstte sezon kostümü vitrini (basamaklar), altında başarımlar ve kombo izleri (Bugün listesinin satırı).
  // Koleksiyon'daki kilit nedeni de aynı cümlelerden (odulKosul).
  var AY_AD = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  function odulSezonAd(s) { return tx(AY_AD[+s.slice(5) - 1]) + ' ' + s.slice(0, 4); }
  function odulVitrin() { return OD.vitrin(save()); }
  function odulIlerle(r) { return r.id === 'hizli' ? (r.tamam || r.a == null ? '' : tx('{s} sn', { s: window.KuyuDil.ondalik(r.a, 1) })) : r.tamam ? '' : r.a + '/' + r.b; }
  function odulKosul(it, has) {
    var o = { metin: '', alt: '' }, not = '<span>' + tx('Yarışla kazanılır, Market\'te satılmaz.') + '</span>';
    if (it.yaris === 'bas') o.metin = tx('Başlangıç görünümü.');
    else if (it.yaris === 'rank') { var R = OD.rank(save()); o.metin = has ? tx('Kademen değişince o da değişir: {k}.', { k: window.KuyuRank.KADEMELER[R.kademe].ad }) : tx('İlk Ranked maçınla gelir, kademeni gösterir.'); o.alt = not; }
    else if (it.yaris === 'sezon') {
      var V = OD.vitrin(save(), it.yarisSezon);
      o.metin = has ? tx('{s} sezonunda kazandın: {k}.', { s: odulSezonAd(it.yarisSezon), k: OD.basamakAd(it.kademe) }) : V && V.aday != null ? tx('Sezon bitince senin olur. Şimdiki basamağın: {k}.', { k: OD.basamakAd(V.aday) }) : tx('Bu sezon Ranked oyna; sezon bitince en yüksek kademene göre gelir.');
      o.alt = not;
    } else {
      var r = OD.liste(save()).filter(function (q) { return q.esya === it.id; })[0]; if (!r) return o;
      o.metin = tx(r.metin, r.v) + '.'; var i = odulIlerle(r), oran = r.id === 'hizli' ? 0 : Math.round(r.a / r.b * 100);
      o.alt = (!has && r.b > 1 && r.id !== 'hizli' ? '<span class="k3-cubuk" aria-hidden="true"><i style="width:' + oran + '%"></i></span>' : '') + (i && !has ? '<span>' + (r.id === 'hizli' ? tx('En iyin: {s}', { s: i }) : i) + '</span>' : not);
    }
    return o;
  }
  function odulKur() { // alt sayfa yalnız deneme açıkken kurulur
    if ($('odulKatman')) return;
    var K = document.createElement('div'); K.className = 'katman-ust alt-sayfa kap-katman'; K.id = 'odulKatman'; K.hidden = true;
    K.setAttribute('role', 'dialog'); K.setAttribute('aria-modal', 'true'); K.setAttribute('aria-labelledby', 'odulBaslik');
    K.innerHTML = '<div class="kart urun-kart kap-sayfa yo-sayfa"><div class="kap-gorunum"><h2 id="odulBaslik" tabindex="-1">' + tx('Yarış ödülleri') + '</h2><div class="yo-ic" id="odulIc"></div><button type="button" class="metin-btn" id="odulKapat">' + tx('Kapat') + '</button></div></div>';
    ($('kapKatman').parentNode || document.body).appendChild(K);
    $('odulKapat').addEventListener('click', function () { pencereKapat('odulKatman'); });
    K.addEventListener('click', function (e) {
      if (e.target === K) { pencereKapat('odulKatman'); return; }
      var b = e.target.closest('[data-odul]'); if (!b) return;
      var it = window.KuyuEkonomi.item(b.dataset.odul); pencereKapat('odulKatman'); openKol(it.tur, it.id);
    });
  }
  function odulCiz() {
    var EK = window.KuyuEkonomi, V = odulVitrin(), h = '';
    if (V) {
      var su = V.sahip != null ? V.sahip : V.aday, i, git = V.aile + '-' + (su == null ? 0 : su);
      h += '<button type="button" class="yo-vitrin" data-odul="' + git + '"><span class="yo-vb"><b>' + tx(EK.item(git).ad) + '</b><small>' + odulSezonAd(V.sezon) + ' · ' + tx(V.sahip != null ? 'kazanıldı' : 'kazanılacak') + '</small></span><span class="yo-basamak">';
      for (i = 0; i < V.basamak; i++) h += '<span class="' + (i === su ? 'su' : '') + '"><img src="' + resim(EK.item(V.aile + '-' + i), 64) + '" alt=""><small>' + (i ? OD.basamakAd(i) : 'Bronze Silver') + '</small></span>';
      h += '</span><small class="yo-not">' + odulKosul(EK.item(git), V.sahip != null).metin + '</small></button>';
    }
    h += OD.liste(save()).map(function (r) {
      var it = EK.item(r.esya), i = odulIlerle(r);
      return '<button type="button" class="bugun-satir' + (r.tamam ? ' tamam' : '') + '" data-odul="' + it.id + '"><img class="yo-res" src="' + resim(it) + '" alt=""><span class="bg-yazi"><b>' + tx(it.ad) + '</b><small>' + tx(r.metin, r.v) + '</small></span>' +
        (r.tamam ? '<span class="bg-ik" aria-label="' + tx('kazanıldı') + '">' + IK.svg('tik') + '</span>' : '<span class="yo-say">' + i + '</span>') + '</button>';
    }).join('');
    if (!OD.oku(save()).hesap) h += '<small class="yo-not">' + tx('Girişsiz oynarken ödüllerin yalnız bu cihazda durur.') + '</small>'; // v0.99.128
    $('odulIc').innerHTML = h; if (takim()) takim().sayfa('oduller');
  }
  function odulAc() { G.odulHesap(); odulKur(); odulCiz(); $('odulIc').scrollTop = 0; pencereAc('odulKatman'); $('odulBaslik').focus({ preventScroll: true }); }
  function odulYeniBildir(L) { if (L && L.length) toast(tx('Yeni ödül: {ad}', { ad: tx(window.KuyuEkonomi.item(L[0]).ad) }), 2200); }
  function openYarisma(tur) {
    home(true); // geçen haftanın lig ödülü ve sayılar tazelensin
    if (tur) tabloTur = tur === 'gunluk' ? 'gunluk' : 'haftalik';
    show('ekYarisma'); $('ekYarisma').scrollTop = 0;
    yarisSeritCiz();
    tabloCiz(true); // bellekteki tablo hemen, tazesi arkadan
  }
  // dokun ve başla: ilk bölüm geçilene dek öğretici (İlk Halka), sonra Sonsuz Kuyu
  function hakYazi(h, zaman) { return h.kalan > 0 ? tx('{a}/{b} deneme', { a: h.kalan, b: h.toplam }) : h.son ? tx(zaman + ' yeni denemeler') : tx('Deneme bitti, videoyla 1 deneme'); }
  $('dokunBtn').addEventListener('click', function () { if (G.hikayeBitti()) openLevels(); else oynaGecis(function () { G.startLevel(G.siradakiOyna ? G.siradakiOyna() : G.siradaki()); }); }); // v0.99.74: OYNA geçişi B
  // ---------- Yol çipi (v0.99.51, iki yol; docs/sarnic/iki-yol.md §2) ----------
  // OYNA'nın altında bölüm çipinin sağında, OYNA'ya iple asılı küçük etiket: öbür yolun adı ve sıradaki bölümü. Dokununca yalnız
  // etkin yol değişir (oyun başlamaz), OYNA ve çipler bir kez salınır. Yalnız iki yol da sürerken görünür.
  function yolCipi() {
    var aski = document.querySelector('#ekAna .a-bolum'); if (!aski) return;
    var goster = !!(G.ikiYolAcik && G.ikiYolAcik()), iki = aski.classList.contains('yol-iki');
    if (goster && !iki) {
      var kol = document.createElement('div'); kol.className = 'yol-kol';
      [].slice.call(aski.children).forEach(function (c) { kol.appendChild(c); });
      var kol2 = document.createElement('div'); kol2.className = 'yol-kol';
      kol2.innerHTML = '<i class="aski-ip" aria-hidden="true"></i><i class="cengel" aria-hidden="true"></i><button type="button" class="yol-degis" id="yolDegis"></button>';
      aski.appendChild(kol); aski.appendChild(kol2); aski.classList.add('yol-iki');
    } else if (!goster && iki) {
      var k1 = aski.querySelector('.yol-kol');
      [].slice.call(k1.children).forEach(function (c) { aski.appendChild(c); });
      aski.querySelectorAll('.yol-kol').forEach(function (k) { k.remove(); });
      aski.classList.remove('yol-iki');
    }
    if (!goster) return;
    var obur = G.etkinYol() === 'sarnic' ? 'kuyu' : 'sarnic', n = G.yolSiradaki(obur), d = $('yolDegis'), ad = obur === 'sarnic' ? tx('Sarnıç') : tx('Kuyu');
    d.className = 'yol-degis' + (obur === 'kuyu' ? ' kuyu' : '');
    d.dataset.yol = obur;
    d.innerHTML = DEGIS_IK + ad + '<small>' + n + '</small>' + (obur === 'sarnic' && !save().sarnicOynadi ? '<span class="yk-yeni">' + tx('Yeni') + '</span>' : '');
    d.setAttribute('aria-label', tx('Yol değiştir: {y}, {n}. bölüm', { y: ad, n: n }));
  }
  document.addEventListener('click', function (e) {
    var d = e.target.closest && e.target.closest('#yolDegis'); if (!d) return;
    e.stopPropagation();
    G.yolSec(d.dataset.yol); if (G.sfx && G.sfx.clink) G.sfx.clink();
    home(true);
    [$('dokunBtn'), $('bolumHap'), $('yolDegis')].forEach(aclSalla);
  });
  // 83'ü önceden geçmiş eski kayıt Sarnıç yayınlanınca: bir kez açılış kartı (etkin yol değişmez; yol çipinde "Yeni")
  // Kart, ana ekranda üstte pencere (günlük giriş, Ranked hediyesi …) yokken çıkar; gösterilince kayda yazılır (pencerenin arkasında kalmasın).
  var sarnicDuyurT = 0;
  function sarnicDuyur() {
    if (!(G.sarnicAcik && G.sarnicAcik()) || save().sarnicDuyuru || sarnicDuyurT) return;
    sarnicDuyurT = setTimeout(function dene() {
      sarnicDuyurT = 0;
      if (current !== 'ekAna' || save().sarnicDuyuru || !$('yolDegis')) return;
      if (document.querySelector('.katman-ust:not([hidden])')) { sarnicDuyurT = setTimeout(dene, 900); return; }
      save().sarnicDuyuru = true; G.persist();
      hikaye('Yeni yol · Sarnıç', 'Kuyunun suyu eski sarnıçtan gelir. Yol çipine dokun: makara halkası seni bekliyor.', 6500);
      aclSalla($('yolDegis'));
      if (G.sfx && G.sfx.acilis) G.sfx.acilis(true);
    }, 900);
  }
  // v0.83: "Başlamak için dokun": ana ekranda düğme olmayan her yere dokunmak OYNA ile aynı
  $('ekAna').addEventListener('click', function (e) { if (!e.target.closest('button, .ana-ust, .kiris, .e-kalkan') && !gB) { if (G.dokunus) G.dokunus(true); $('dokunBtn').click(); } });
  // ---------- Ana ekran E + D (v0.99.74, görsel dil Aşama 2; docs/gorsel-dil/sistem.md §6, §9, §10) ----------
  // Düzen: üst satır (profil, para, Ayarlar) · bölüm başlığı (dokununca harita) · sahne (Çıra ekranın %22'si, ipte asılı; dokununca
  // Koleksiyon; solda Günlük ve Bugün, sağda Haftalık ve Dolap) · pass şeridi · OYNA + Kapışma (VS). Bugünkü düğmeler kimlikleri ve
  // dinleyicileriyle yeni yerlerine taşınır: kilit, rozet, duyuru ve sayılar aynı kodla yazılır. Arka plan sıradaki bölümün kendisi
  // (game.js → onizleme, düşük çözünürlükte bir kez; büyütülerek bulanık). ?eski=1: eski Askıda Menü ve kesme geçiş.
  var YENI = !(window.KuyuGorunum && window.KuyuGorunum.eski) && !/[?&]eski=ana(&|$)/.test(location.search); // ?eski=ana: yalnız eski ana ekran + eski kesme geçiş
  var GECIS_D = 0.32; // OYNA geçişinde kameranın kayması: ekran yüksekliğinin oranı (game.js → gecisKur)
  function eDuzenKur() {
    var A = $('ekAna');
    document.documentElement.classList.add('e2');
    function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; }
    function dugme(id, cls, html) { var b = el('button', cls, html); b.type = 'button'; b.id = id; return b; }
    function mdl(b, ik) { // madalyon: 56 px daire + etiket; eski SVG ikonun yerine E ailesi
      var sv = b.querySelector(':scope > svg'), d = el('span', 'e-daire', IK.renkli(ik, 48));
      if (sv) b.replaceChild(d, sv); else b.insertBefore(d, b.firstChild);
      b.classList.add('e-mdl'); return b;
    }
    A.classList.add('e2');
    var arka = el('canvas'); arka.id = 'anaArka'; arka.setAttribute('aria-hidden', 'true'); A.insertBefore(arka, $('anaSahne'));
    var baslik = el('div', 'e-baslik'), sahne = el('div', 'e-sahne'), sol = el('div', 'e-sol'), sag = el('div', 'e-sag'), alt = el('div', 'e-alt'), sira = el('div', 'e-oyna-sira');
    $('bolumHap').insertAdjacentHTML('afterbegin', '<small class="e-ust" id="eUst"></small><b class="e-ad" id="eAd"></b>');
    baslik.appendChild(A.querySelector('.a-bolum')); // yol çipi (iki yol) aynı kapta kalır
    sol.appendChild(mdl($('yanGunluk'), 'gunluk')); sol.appendChild(mdl($('anaGorevBtn'), 'gorev'));
    var dolap = dugme('eDolap', 'yan-kart e-mdl', '<span class="e-daire">' + IK.renkli('koleksiyon', 48) + '</span><b>' + tx('Dolap') + '</b>');
    sag.appendChild(mdl($('yanHaftalik'), 'haftalik')); sag.appendChild(dolap);
    var cira = dugme('eCira', 'e-cira'); cira.setAttribute('aria-label', tx('Çıra: görünüşünü değiştir'));
    sahne.appendChild(sol); sahne.appendChild(cira); sahne.appendChild(sag);
    var pass = dugme('ePass', 'e-pass'); pass.hidden = true; pass.dataset.ozAd = 'Sezon';
    pass.innerHTML = '<span class="ep-ik" aria-hidden="true">' + IK.e('pass', 48) + '</span><span class="ep-bilgi"><span class="ep-satir"><b id="ePassAd"></b><em id="ePassSay"></em></span>' +
      '<span class="ep-cubuk" aria-hidden="true"><i id="ePassCubuk"></i></span><small id="ePassAlt"></small></span><span class="ep-odul" id="ePassOdul" aria-hidden="true"></span>' +
      '<span class="g-rozet-etiket ep-hazir" id="ePassHazir" hidden></span>';
    $('dokunBtn').classList.add('e-oyna'); $('kapismaBtn').classList.add('e-vs');
    sira.appendChild($('dokunBtn')); sira.appendChild($('kapismaBtn'));
    alt.appendChild(pass); alt.appendChild(sira);
    var ref = A.querySelector('.askilar');
    A.insertBefore(baslik, ref); A.insertBefore(sahne, ref); A.insertBefore(alt, ref);
    var kalkan = el('div', 'e-kalkan'); kalkan.id = 'eKalkan'; kalkan.hidden = true; kalkan.setAttribute('aria-hidden', 'true'); A.appendChild(kalkan);
    kalkan.addEventListener('pointerdown', function (e) { e.preventDefault(); if (gB) G.gecisAtla(); }); // ikinci dokunuş geçişi bitirir
    kalkan.addEventListener('click', function (e) { e.stopPropagation(); });
    dolap.addEventListener('click', function () { kolGecis(1); }); // v0.99.78: G2 "Makara" geçişi
    cira.addEventListener('click', function () { kolGecis(1); });
    pass.addEventListener('click', function () {
      if (!passAcik()) { toast(tx('{ad} {n}. bölümü geçince açılır', { ad: tx('Sezon'), n: acilisBul('gorev').n }), 1800); return; }
      openPass();
    });
    // sekme çubuğu: hep etiketli; edilgen sekme D çizgisi, seçili sekme E dolu ikon + üstte kor çizgi (CSS)
    var SEK = { ekDolap: 'market', ekKoleksiyon: 'koleksiyon', ekAna: 'oyna', ekYarisma: 'yarisma', ekProfil: 'profil' };
    document.querySelectorAll('#altMenu [data-sekme]').forEach(function (b) {
      var ad = SEK[b.dataset.sekme], ik = b.querySelector('.am-ik'); if (!ad || !ik) return;
      ik.innerHTML = IK.sekme(ad);
    });
    var oy = document.querySelector('#altMenu .oyna-sekme > span:not(.am-ik)'); if (oy) oy.textContent = tx('Oyna');
    $('altMenu').classList.add('e2');
  }
  if (YENI) eDuzenKur();
  // pass şeridi: sezon adı, basamak/toplam, ilerleme; ödül hazırsa köşede etiket rozeti; pass yoksa (sezon arası) şerit kalkar
  function anaPassYaz() {
    var el = $('ePass'); if (!el) return;
    var d = G.passVar ? G.passDurum() : null; el.hidden = !d; if (!d) return;
    var acik = passAcik(), top = (d.adimlar && d.adimlar.length) || 30, oran = acik ? Math.min(1, d.basamak / top) : 0;
    el.classList.toggle('kilitli', !acik); el.classList.toggle('hazir', acik && d.hazir > 0);
    $('ePassAd').textContent = tx(d.ad);
    $('ePassSay').textContent = acik ? d.basamak + '/' + top : '';
    $('ePassCubuk').style.width = Math.round(oran * 100) + '%';
    $('ePassAlt').textContent = acik ? '' : tx('{n}. bölümü geçince açılır', { n: acilisBul('gorev').n });
    var hz = $('ePassHazir'); hz.hidden = !(acik && d.hazir > 0); if (!hz.hidden) hz.textContent = tx('Ödül hazır'); if (window.KuyuMagazaEkran) window.KuyuMagazaEkran.ana(hz); // yalnız ?abone=1: ödeme sorunu
    var so = passSiradaki(d, acik), od = $('ePassOdul');
    od.className = 'ep-odul' + (so ? ' ' + so.durum : '') + (so && so.son ? ' son' : '');
    od.innerHTML = so ? passOdulCiz(so) : '';
    el.setAttribute('aria-label', tx(d.onSezon ? 'Ön sezon · {ad}' : 'Sezon · {ad}', { ad: tx(d.ad) }) + ', ' +
      (acik ? tx('{b}. basamak', { b: d.basamak }) + (d.hazir ? ', ' + tx(d.hazir === 1 ? '1 ödül hazır' : '{n} ödül hazır', { n: d.hazir }) : '') : $('ePassAlt').textContent) +
      (so && so.o ? ', ' + tx('sıradaki ödül: {x}', { x: odulYazi(so.o) }) : so && so.durum === 'tamam' ? ', ' + tx('Şerit tamam') : ''));
  }
  // v0.99.75 pass şeridinin sağındaki küçük ödül çizimi (js/pass.js → durum().adimlar). Döner { o, durum, son }:
  // hazir: alınmamış ilk ödül · sonraki: bir sonraki basamağın ödülü · kilitli: pass açılmadı, 1. basamak soluk · tamam: şerit bitti
  function passSiradaki(d, acik) {
    var A = d.adimlar || []; if (!A.length) return null;
    function sec(a, ucretli) { // görünüm (eşya) önce: şeridin en çekici ödülü; ücretli şerit yalnız pass alınmışsa
      var L = (ucretli && a.p.length ? a.p : []).concat(a.u), g = L.filter(function (o) { return o.t === 'g'; })[0];
      return g || L[0] || null;
    }
    if (!acik) return { o: sec(A[0], false), durum: 'kilitli', son: A.length === 1 };
    if (d.hazir > 0) {
      for (var i = 0; i < A.length && A[i].gecti; i++) {
        var a = A[i], pOk = a.pHazir && a.p.length;
        if (!a.uAlindi || pOk) return { o: !a.uAlindi ? sec({ u: a.u, p: pOk ? a.p : [] }, pOk) : sec({ u: [], p: a.p }, true), durum: 'hazir', son: a.no === d.adet };
      }
    }
    if (d.tamam) return { o: null, durum: 'tamam', son: true };
    var n = A[d.basamak]; return n ? { o: sec(n, d.aktif && !d.onSezon), durum: 'sonraki', son: n.no === d.adet } : null;
  }
  function passOdulCiz(so) {
    var o = so.o;
    if (!o) return IK.svg('tik');
    if (o.t === 'g') { var it = o.id && window.KuyuEkonomi.item(o.id); return it ? '<img src="' + resim(it) + '" alt="">' : '<b class="eo-soru">?</b>'; }
    var ik = o.t === 'a' ? IK.e('ates', 32) : o.t === 'al' ? IK.e('altin', 32) : IK.e('hediye', 32);
    return ik + (o.t === 'kutu' ? '' : '<b class="eo-n">' + o.n + '</b>');
  }
  // arka plan: sıradaki bölümün geçişin ilk karesindeki görüntüsü; 1/4 çözünürlükte çizilir, 1/8'e indirilip büyütülür (bulanık), üstü karartılır
  var eArkaKey = '';
  function eArkaCiz(n) {
    var c = $('anaArka'); if (!c) return;
    var w = Math.round(c.clientWidth || innerWidth), h = Math.round(c.clientHeight || innerHeight), key = n + 'x' + w + 'x' + h;
    if (key === eArkaKey || !w || !h) return;
    eArkaKey = key;
    var o = G.onizleme ? G.onizleme(n, w, h, 0.25, GECIS_D) : null, x;
    c.width = w; c.height = h; x = c.getContext('2d');
    x.fillStyle = '#0d0a18'; x.fillRect(0, 0, w, h);
    if (o) {
      var k = document.createElement('canvas'), kx; k.width = Math.max(1, Math.round(o.w / 8)); k.height = Math.max(1, Math.round(o.h / 8)); kx = k.getContext('2d');
      kx.imageSmoothingEnabled = true; kx.imageSmoothingQuality = 'high'; kx.drawImage(o.cv, 0, 0, k.width, k.height);
      x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(k, o.left, o.top, o.w, o.h);
    }
    x.fillStyle = 'rgba(11,7,20,.34)'; x.fillRect(0, 0, w, h);
    var g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, 'rgba(11,7,20,.62)'); g.addColorStop(0.24, 'rgba(11,7,20,0)'); g.addColorStop(0.6, 'rgba(11,7,20,0)'); g.addColorStop(1, 'rgba(11,7,20,.82)');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
  }
  window.addEventListener('resize', function () { eArkaKey = ''; if (current === 'ekAna' && YENI) eArkaCiz(G.siradakiOyna ? G.siradakiOyna() : G.siradaki()); });
  // Çıra bloğu: ekran yüksekliğinin %22'si (çengel + ip + Çıra), sahne alanına sığmazsa küçülür (r en az 24); sahnenin ortasında
  function eSahneYer(w, h) {
    var s = document.querySelector('#ekAna .e-sahne'), A = $('ekAna'); if (!s) return null;
    var sr = s.getBoundingClientRect(), ar = A.getBoundingClientRect(), sh = sr.height;
    if (!sh) return null;
    var blok = Math.min(h * 0.22, sh * 0.94), r = Math.max(24, blok * 0.231), ip = Math.max(8, blok - 2 * r - 14);
    var hy = sr.top - ar.top + (sh - blok) / 2 + 7;
    var bs = A.querySelector('.e-baslik'), so = s.querySelector('.e-sol'), sg = s.querySelector('.e-sag'), a1 = so && so.getBoundingClientRect(), a2 = sg && sg.getBoundingClientRect();
    return { hx: sr.left - ar.left + sr.width / 2, hy: hy, ip: ip, r: r, cs: Math.max(6, r * 0.2),
      sut: (a1 ? Math.min(a1.top, a2.top) : sr.top) - ar.top, sua: (a1 ? Math.max(a1.bottom, a2.bottom) : sr.bottom) - ar.top, // kısayolların üstü ve altı
      bas: bs ? bs.getBoundingClientRect().bottom - ar.top + 8 : 0 }; // bölüm başlığının altı
  }
  function eCengel(ctx, x, y, s) { ring(ctx, x, y, s); }
  // v0.99.195 (Görev 96): üst satır sığmıyorsa ad kısalır; sayılar hiç kırpılmaz, üst üste binmez
  function ustSigdir() {
    var u = document.querySelector('#ekAna.e2 .ana-ust'); if (!CILA || !u || !u.clientWidth) return;
    // v0.99.196 (Törehan): "+" hep görünür. Yer yetmezse önce ad bir boy küçülür (v0.99.197), sonra kısalır; dört harflik yeri kalmazsa ad gizlenir, yüz kalır
    u.classList.remove('dar2', 'dar1');
    var ad = $('selamAd'); if (ad.scrollWidth > ad.clientWidth + 1) u.classList.add('dar1');
    var kisa = ad.scrollWidth > ad.clientWidth + 1;
    if (kisa && ad.clientWidth < 40 || $('ayarBtn').getBoundingClientRect().right > u.getBoundingClientRect().right + 1) u.classList.add('dar2');
  }
  window.addEventListener('resize', function () { if (current === 'ekAna') ustSigdir(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(ustSigdir);
  if (CILA && window.ResizeObserver) (function () { var ro = new ResizeObserver(ustSigdir); ['toplamAtes', 'toplamAltin'].forEach(function (id) { ro.observe($(id)); }); })(); // bakiye değişince yeniden
  var eYer = null; // son çizilen ana ekran Çıra'sı: { x, y, r, hx, hy, cs } (geçişin başlangıcı)
  // v0.99.133 (Görev 58, yalnız ?cila=1): ışık konisi aşağı doğru söner, altı ve yanları düz çizgiyle kesilmez (iç içe dört ince koni)
  function cKoni(c, x, ust, alt, y1, renk, al) {
    var g = c.createLinearGradient(0, 0, 0, y1);
    g.addColorStop(0, 'rgba(' + renk + ',' + al / 4 + ')'); g.addColorStop(0.35, 'rgba(' + renk + ',' + al / 4 + ')'); g.addColorStop(1, 'rgba(' + renk + ',0)');
    c.fillStyle = g;
    for (var i = 0; i < 4; i++) {
      var k = 1.12 - i * 0.14;
      c.beginPath(); c.moveTo(x - ust * k, 0); c.lineTo(x + ust * k, 0); c.lineTo(x + alt * k, y1); c.lineTo(x - alt * k, y1); c.closePath(); c.fill();
    }
  }
  // v0.99.195 (Görev 96): duvar fenerleri ve ateşböcekleri kısayol sütunlarının (Günlük, Bugün; Haftalık, Dolap) arkasına düşmez
  function eFenerYer(Y, h) {
    var ust = (Y.sut - 26) / h, alt = (Y.sua + 30) / h, L = [];
    [ust, alt].forEach(function (y, i) { if (i || y > 0.17) { L.push([0.07, y + 0.012]); L.push([0.93, y - 0.012]); } });
    return L;
  }
  function eSonuk(x, y, w, Y) { var ic = (x < 104 || x > w - 104) && y > Y.sut - 16 && y < Y.sua + 16 || y < Y.bas; return ic ? 0.22 : 0.8; }
  function drawSceneE(now) {
    var f = fitCanvas(sceneCanvas), ctx = f.ctx, w = f.w, h = f.h, t = now / 1000, u = Math.min(w, 460) / 360;
    ctx.clearRect(0, 0, w, h);
    var Y = eSahneYer(w, h); if (!Y) return;
    var kg = kgCira('ana', Y.hy + Y.ip + Y.r * 2.4, now); // v0.99.78: Koleksiyon geçişi (G2) sırasında ipiyle çekilir ya da iner
    var ang = (reduceMotion ? 0 : Math.sin(t * 1.3) * 0.1) + kg.aci, L = Y.ip + Y.r, cx = Y.hx + Math.sin(ang) * L, cy = Y.hy + Math.cos(ang) * L;
    // ışık konisi yukarıdan Çıra'ya; arkasında sıcak parıltı
    if (CILA) cKoni(ctx, Y.hx, w * 0.16, Y.r * 2.6, cy + Y.r * 1.8, '255,236,200', 0.06);
    else { ctx.fillStyle = 'rgba(255,236,200,.05)';
    ctx.beginPath(); ctx.moveTo(Y.hx - w * 0.16, 0); ctx.lineTo(Y.hx + w * 0.16, 0); ctx.lineTo(Y.hx + Y.r * 2.6, cy + Y.r); ctx.lineTo(Y.hx - Y.r * 2.6, cy + Y.r); ctx.closePath(); ctx.fill(); }
    var gy = cy + kg.dy, pg = ctx.createRadialGradient(cx, gy, Y.r * 0.4, cx, gy, Y.r * 3.2);
    pg.addColorStop(0, 'rgba(255,150,70,.30)'); pg.addColorStop(1, 'rgba(255,150,70,0)');
    ctx.fillStyle = pg; ctx.fillRect(cx - Y.r * 3.2, gy - Y.r * 3.2, Y.r * 6.4, Y.r * 6.4);
    // kuyunun ışığı (bugünkü gibi): seviyeyle sıcak parıltı, duvar fenerleri ve daha çok ateşböceği
    var sv = isikSv;
    if (sv > 0) {
      var wg = ctx.createRadialGradient(w / 2, h * 0.62, 0, w / 2, h * 0.62, h * 0.7);
      wg.addColorStop(0, 'rgba(232,230,140,' + (0.025 * sv) + ')'); wg.addColorStop(1, 'rgba(232,230,140,0)');
      ctx.fillStyle = wg; ctx.fillRect(0, 0, w, h);
      var DF = CILA ? eFenerYer(Y, h) : DUVAR_FENER;
      for (var fi = 0; fi < Math.min(DF.length, sv - 2); fi++) duvarFener(ctx, DF[fi][0] * w, DF[fi][1] * h, u, t + fi);
    }
    flies.slice(0, 8 + 3 * sv).forEach(function (fl) {
      var x = (fl.x + Math.sin(t * 0.3 * fl.s + fl.p) * 0.05) * w, y = (fl.y + Math.cos(t * 0.4 * fl.s + fl.p) * 0.03) * h, a = 0.45 + 0.4 * Math.sin(t * 2 * fl.s + fl.p);
      if (CILA) a *= eSonuk(x, y, w, Y); // kısayolların ve yazıların arkasında kısılır
      var g = ctx.createRadialGradient(x, y, 0, x, y, 12 * u);
      g.addColorStop(0, 'rgba(232,242,124,' + (a * 0.9) + ')'); g.addColorStop(1, 'rgba(232,242,124,0)');
      ctx.fillStyle = g; ctx.fillRect(x - 12 * u, y - 12 * u, 24 * u, 24 * u);
    });
    ctx.save(); ctx.translate(0, kg.dy);
    eCengel(ctx, Y.hx, Y.hy, Y.cs);
    ctx.strokeStyle = G.renk(G.gorunum().ip); ctx.lineWidth = Math.max(2, Y.r * 0.06); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(Y.hx, Y.hy + Y.cs * 0.6); ctx.lineTo(cx, cy - Y.r * 0.9); ctx.stroke();
    hero(ctx, cx, cy, Y.r, { x: Math.sin(t * 0.8) * 0.6, y: -0.4 });
    ctx.restore();
    eYer = { x: cx, y: cy, r: Y.r, hx: Y.hx, hy: Y.hy, cs: Y.cs };
    var cb = $('eCira'), d = Math.round(Y.r * 2.3), k = Math.round(Y.hx - d / 2) + ',' + Math.round(Y.hy + L - d / 2) + ',' + d;
    if (cb && cb._k !== k) { cb._k = k; var sr = cb.parentNode.getBoundingClientRect(), ar = $('ekAna').getBoundingClientRect(); cb.style.left = (Y.hx - d / 2 - (sr.left - ar.left)) + 'px'; cb.style.top = (Y.hy + L - d / 2 - (sr.top - ar.top)) + 'px'; cb.style.width = cb.style.height = d + 'px'; }
  }

  // ---------- OYNA geçişi B ve ters geçiş (v0.99.74; game.js → gecisKur, gecisBilgi; sistem.md §10) ----------
  // El değiştirme: OYNA'da bölüm kurulur, oyun tuvali ana ekranın arkasında görünür; ana ekranın tuvali yalnız Çıra'yı çizer ve onu
  // bölümün ilk çengeline taşır (boyu oyun boyuna iner). Arayüz yalnız transform ve opacity ile kayar. Zaman çizelgesi tek işlevde
  // (gecisCiz(tau)); ters geçiş aynı işlevi tersten oynatır. İkinci dokunuş ve geri tuşu sona atlar; ilk 100 ms'de kare 24 ms'yi
  // aşarsa (yavaş telefon) sona atlanır. Hareket azaltmada geçiş yok (anlık). Tekrar oyna, sonraki bölüm ve harita akışında oynamaz.
  var gB = null;
  function sinir(k) { return k < 0 ? 0 : k > 1 ? 1 : k; }
  function gE(k) { k = sinir(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; } // game.js → gecisE ile aynı
  function oynaGecis(fn) {
    if (!YENI || reduceMotion || current !== 'ekAna' || gB || !G.gecisIste || anyPencere()) { fn(); return; }
    G.gecisIste({ D: GECIS_D });
    try { fn(); } finally { G.gecisIste(null); }
  }
  function anyPencere() { return !!document.querySelector('.katman-ust:not([hidden])'); } // açık pencereden (Kapışma, hak …) başlayan koşu kesmeyle
  function gecisGruplar() {
    var A = $('ekAna');
    return { ust: A.querySelector('.ana-ust'), bas: A.querySelector('.e-baslik'), sol: A.querySelector('.e-sol'), sag: A.querySelector('.e-sag'), alt: A.querySelector('.e-alt'), menu: $('altMenu'), arka: $('anaArka'), cira: $('eCira') };
  }
  function gecisHazir() { // oyun ekranı açıldı; ana ekran üstünde kalır (saydam, dokunuşu kalkan alır)
    $('ekAna').hidden = false; $('ekAna').classList.add('gecis-b');
    $('altMenu').hidden = false; $('altMenu').classList.add('gecis-b');
    $('eKalkan').hidden = false;
  }
  function gecisBasla(g) {
    var A = $('ekAna');
    if (g.yon < 0) { home(true); gecisHazir(); kilitleriUygula(); if (!$('hikayeKart').hidden) { clearTimeout(hikayeT); hikayeKapat(); } } // dönüşte koşunun hikâye kartı başlığın üstünde kalmaz
    var Y = eSahneYer(A.clientWidth || innerWidth, A.clientHeight || innerHeight);
    var bas = g.yon > 0 && eYer ? eYer : Y ? { x: Y.hx, y: Y.hy + Y.ip + Y.r, r: Y.r, hx: Y.hx, hy: Y.hy, cs: Y.cs } : { x: innerWidth / 2, y: innerHeight * 0.45, r: 40, hx: innerWidth / 2, hy: innerHeight * 0.3, cs: 8 };
    var cv0 = $('anaSahne');
    gB = { g: g, bas: bas, raf: 0, ilk: null, son: null, yavas: 0, f: cv0 && cv0.clientWidth ? fitCanvas(cv0) : null }; // tuval ölçüsü bir kez: karelerde düzen okunmaz
    stopScene();
    gecisCiz(g, g.yon > 0 ? 0 : GECIS_SURE_MS);
    var b = gB;
    function kare(now) {
      if (gB !== b) return;
      if (!b.isindi) { b.isindi = true; b.raf = requestAnimationFrame(kare); return; } // ilk kare ısınma: oyun tuvalinin ilk çizimi ve katmanların ilk birleşimi zamana sayılmaz (tau 0'da kalır)
      if (g.t0 == null) { g.t0 = now; b.ilk = now; }
      else if (now - b.ilk <= 100 && now - b.son > 24 && GECIS_ATLA && (++b.yavas >= 2 || now - b.son > 50)) { G.gecisAtla(); return; } // yavaş kareler: sona atla (tek takılma sayılmaz)
      b.son = now;
      var k = sinir((now - g.t0) / (g.yon > 0 ? GECIS_SURE_MS : DONUS_SURE_MS)), tau = g.yon > 0 ? k * GECIS_SURE_MS : (1 - k) * GECIS_SURE_MS;
      gecisCiz(g, tau);
      if (k >= 1) { G.gecisAtla(); return; }
      b.raf = requestAnimationFrame(kare);
    }
    b.raf = requestAnimationFrame(kare);
  }
  var GECIS_SURE_MS = 900, DONUS_SURE_MS = 700;
  var GECIS_ATLA = !/[?&]gecis_olc=1/.test(location.search); // ?gecis_olc=1: kare süresi ölçümü için yavaş karede atlamaz
  function gecisCiz(g, tau) {
    var P = gecisGruplar(), a1 = gE(tau / 280), kam = gE(tau / 820), kay = Math.max(g.DK, 140) * kam, so = 1 - gE((tau - 260) / 260);
    function tr(e, x, y, o) { if (!e) return; e.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)'; e.style.opacity = o.toFixed(3); }
    tr(P.ust, 0, -96 * a1, 1 - a1);
    tr(P.bas, 0, -24 * a1, 1 - a1);
    tr(P.sol, -120 * a1, 0, 1 - a1);
    tr(P.sag, 120 * a1, 0, 1 - a1);
    tr(P.alt, 0, kay, so);
    tr(P.menu, 0, kay, so);
    tr(P.arka, 0, g.DK * kam, 1 - gE((tau - 100) / 700));
    if (P.cira) P.cira.style.visibility = tau > 0 ? 'hidden' : '';
    gecisCira(g, tau);
  }
  // Çıra ve ipi: ana ekranın yerinden oyundaki yerine (oyunun o anki kamerasıyla); boyu ana ekran boyundan oyun boyuna
  function gecisCira(g, tau) {
    var f = gB.f; if (!f) return;
    f.ctx.setTransform(f.dpr, 0, 0, f.dpr, 0, 0);
    var x = f.ctx, w = f.w, H = gB.bas, b = g.bilgi || {}, off = g.DK * (1 - gE(tau / 820));
    var e2 = gE((tau - 60) / 740), a1 = gE(tau / 280), gc = b.cira, top = b.ofset ? b.ofset.y : 0;
    var hd = gc && gc.gorunur ? { x: gc.x, y: gc.y - off, r: gc.r } : { x: w / 2, y: top - 30, r: gc ? gc.r : 12 }; // görünmüyorsa (söndü, ekranın üstünde): yukarıdan
    var cx = H.x + (hd.x - H.x) * e2, cy = H.y + (hd.y - H.y) * e2, r = H.r + (hd.r - H.r) * e2;
    var an = b.cengel ? { x: b.cengel.x, y: b.cengel.y - off } : null, ax = an ? H.hx + (an.x - H.hx) * e2 : H.hx, ay = an ? H.hy + (an.y - H.hy) * e2 : H.hy, ipA = an ? 1 : 1 - e2;
    x.clearRect(0, 0, w, f.h);
    if (a1 < 1) { x.globalAlpha = 1 - a1; eCengel(x, H.hx, H.hy, H.cs); x.globalAlpha = 1; }
    if (ipA > 0.02) {
      x.globalAlpha = ipA; x.strokeStyle = G.renk(G.gorunum().ip); x.lineWidth = Math.max(2, r * 0.06 + (1 - e2) * 0.5); x.lineCap = 'round';
      x.beginPath(); x.moveTo(ax, ay + (an ? 0 : H.cs * 0.6)); x.lineTo(cx, cy - r * 0.9); x.stroke(); x.globalAlpha = 1;
    }
    hero(x, cx, cy, r, { x: 0, y: -0.5 });
  }
  // geçiş bitti (game.js → gecisBitir): satır içi stiller temizlenir; girişte ana ekran gizlenir, dönüşte ana ekran açılır
  function gecisSon(g, sessiz) {
    if (gB) { cancelAnimationFrame(gB.raf); gB = null; }
    var P = gecisGruplar();
    Object.keys(P).forEach(function (k) { var e = P[k]; if (e) { e.style.transform = ''; e.style.opacity = ''; e.style.visibility = ''; } });
    $('ekAna').classList.remove('gecis-b'); $('altMenu').classList.remove('gecis-b'); $('eKalkan').hidden = true;
    var cv = $('anaSahne'); if (cv && cv.width) cv.getContext('2d').clearRect(0, 0, cv.width, cv.height);
    if (g.yon > 0) {
      if (current === 'oyun') { $('ekAna').hidden = true; $('altMenu').hidden = true; }
      if (!sessiz && !(G.kosuKartAcik && G.kosuKartAcik())) hikayeBosalt(false);
    } else if (!sessiz) { gecisSessiz = true; try { show('ekAna'); } finally { gecisSessiz = false; } homeSonra(); }
    else if (current === 'oyun') { $('ekAna').hidden = true; $('altMenu').hidden = true; }
    denemeNotBak(current); // v0.99.86: oyundan geçişle dönülünce deneme bildirimi yeniden bakılır
  }
  // ---------- pencereler (v0.90, İstişare 5 Aşama 3): yukarıdan iki iple inen pano; kapanınca yukarı çekilir ----------
  // v0.99.133 (Görev 58), v0.99.136'ten beri herkeste (Görev 60, Törehan): kapanırken yeniden açılan (ya da açılırken kapanan) pencere bulunduğu
  // görünürlük ve yerden sürer. ?cila=1: --p0/--p1, css/cila.css'teki açılma ve kapanma hareketlerinin başlangıcı; başta silinir, yoksa olağan
  // başlangıç geçerlidir. Bugünkü görünüş (ipte inen pano, alttan gelen sayfa): o anki yerden hareketin bittiği yere kodla (pencereSurEski).
  function surBirak(k) { (k._sur || []).forEach(function (a) { a.cancel(); }); k._sur = null; }
  function pencereSurEski(k, degis) {
    var L = !reduceMotion && k.animate && k.getAnimations ? [k].concat([].slice.call(k.querySelectorAll(':scope > .kart'))) : [];
    var oku = function (e) { var c = getComputedStyle(e); return e === k ? { backgroundColor: c.backgroundColor } : { transform: c.transform, opacity: c.opacity }; };
    var ara = k.hidden ? null : L.map(oku);
    surBirak(k); degis(); if (!ara) return;
    var cik = k.classList.contains('kapaniyor');
    k._sur = L.map(function (e, i) {
      e.getAnimations().forEach(function (a) { if (a.animationName && a.effect.getComputedTiming().iterations !== Infinity) a.finish(); }); // stil dosyasındaki hareket bitmiş sayılır: varılacak yer okunur
      return e.animate([ara[i], oku(e)], { duration: cik ? 220 : e === k ? 250 : 320, easing: e === k ? 'ease' : cik ? 'ease-in' : 'cubic-bezier(.2, .8, .3, 1)', fill: cik ? 'both' : 'none' });
    });
  }
  function pencereSur(k, degis) {
    if (!CILA) { pencereSurEski(k, degis); return; }
    var L = !reduceMotion ? [k].concat([].slice.call(k.querySelectorAll(':scope > .kart'))) : [], ara = !k.hidden && L.length ? L.map(function (e) { var c = getComputedStyle(e), m = c.transform.match(/matrix\(([^)]*)\)/); return [c.opacity, m ? parseFloat(m[1].split(',')[5]) : 0]; }) : null;
    degis();
    L.forEach(function (e, i) {
      if (ara) { e.style.setProperty('--p0', ara[i][0]); e.style.setProperty('--p1', ara[i][1] + 'px'); } else { e.style.removeProperty('--p0'); e.style.removeProperty('--p1'); }
    });
  }
  function pencereAc(id) { var k = $(id); clearTimeout(k._kapaT); if (window.KuyuTakim) window.KuyuTakim.donat(k); /* v0.99.148, yalnız ?takim=1 */ if (!k.hidden && !k.classList.contains('kapaniyor')) return; pencereSur(k, function () { k.classList.remove('kapaniyor'); k.hidden = false; }); }
  function pencereKapat(id) {
    var k = $(id); if (k.hidden) return; clearTimeout(k._kapaT); if (window.KuyuTakim) window.KuyuTakim.kapandi(k);
    if (reduceMotion) { k.hidden = true; return; }
    pencereSur(k, function () { k.classList.add('kapaniyor'); });
    k._kapaT = setTimeout(function () { k.hidden = true; k.classList.remove('kapaniyor'); surBirak(k); }, gecisMs(230));
  }
  function pencereAcik(id) { var k = $(id); return !k.hidden && !k.classList.contains('kapaniyor'); }
  // ---------- deneme hakkı penceresi (v0.64) ----------
  var hakTur = null;
  function openHak(tur) {
    hakTur = tur;
    var d = G.hakDurum(tur), ad = tur === 'gunluk' ? tx('Günlük Kuyu') : tx('Haftalık Kuyu'), taban = window.KuyuEkonomi.HAK[tur];
    $('hakBaslik').textContent = 'Denemeler bitti'; // v0.90: kısa tabela; mod adı metnin başında
    if (d.son) {
      $('hakMetin').textContent = tx(tur === 'gunluk' ? '{ad} · bugün başka deneme yok. Yarın {n} yeni deneme. Bu arada Hikâye seni bekliyor.' : '{ad} · bugün başka deneme yok. Yarın 1 yeni deneme; haftanın en iyi koşun sayılır. Bu arada Hikâye seni bekliyor.', { ad: ad, n: taban });
      $('hakVideoBtn').hidden = true; $('hakVideoSay').innerHTML = '';
    } else {
      $('hakMetin').textContent = tx(tur === 'gunluk' ? '{ad} · video izleyerek 1 deneme daha alabilirsin. Her yenilemede bir video daha gerekir (1, 2, 3, 4, 5); {n} yenilemeden sonra yarına kadar başka deneme yok.' : '{ad} · her video 1 deneme daha verir; bugün {k} video hakkın kaldı. Günde en çok 5 deneme.', { ad: ad, n: window.KuyuEkonomi.YENILEME_EN, k: d.enCok - d.yenileme });
      $('hakVideoSay').innerHTML = tur === 'haftalik' ? '' : tx('{n}. yenileme:', { n: d.yenileme + 1 }) + ' ' + Array.apply(null, Array(d.bedel)).map(function (x, i) { return '<i class="' + (i < d.izlenen ? 'var' : '') + '"></i>'; }).join('');
      $('hakVideoBtn').hidden = false; $('hakVideoBtn').innerHTML = IK.svg('video') + tx('Video izle ({a}/{b})', { a: d.izlenen + 1, b: d.bedel });
    }
    $('hakHikayeBtn').textContent = G.hikayeBitti() ? 'Hikâye' : tx('Hikâye\'ye devam · {n}. bölüm', { n: G.siradakiOyna ? G.siradakiOyna() : G.siradaki() });
    pencereAc('hakKatman');
    ($('hakVideoBtn').hidden ? $('hakHikayeBtn') : $('hakVideoBtn')).focus({ preventScroll: true });
  }
  $('hakVideoBtn').addEventListener('click', function () {
    pencereKapat('hakKatman');
    video(function () {
      var r = G.hakVideo(hakTur);
      if (r && r.yenilendi) { toast('+1 deneme', 1800, 'cevap'); if (hakTur === 'gunluk') G.startDaily(); else G.startWeekly(); }
      else openHak(hakTur);
    });
  });
  $('hakHikayeBtn').addEventListener('click', function () { pencereKapat('hakKatman'); if (G.hikayeBitti()) openLevels(); else G.startLevel(G.siradakiOyna ? G.siradakiOyna() : G.siradaki()); });
  $('hakKapat').addEventListener('click', function () { pencereKapat('hakKatman'); if (current === 'ekAna') home(); });
  // ---------- skor tablosu (v0.73; v0.89 Sıralama sekmesi) ----------
  // Haftalık | Günlük. Üstte lig (ya da günün) kartı; ilk 3 kancalara asılı etiketler, 4–50 şeritler.
  // Senin satırın altta hep görünür (50 dışındaysan da); dokununca listede kendi yerine kayar. Durumlar: yükleniyor, boş, hata, kapalı.
  var tabloTur = 'haftalik', tabloIstek = 0, tabloBen = null;
  var KANCA_SVG = IK.al('sr-kanca');
  function sayi(n) { return window.KuyuDil.sayi(n); }
  // v0.99.76: kullanıcı girdisi (oyuncu adı) sözlük çevirisinden geçmez (dil.js → data-dil-yok); "Deneme" adı İngilizcede "Tries" olmasın
  function adEl(ad) { var e = document.createElement('bdi'); e.setAttribute('data-dil-yok', ''); e.textContent = adYazi(ad); return e; }
  function adYazi(ad) { ad = ad == null ? '' : String(ad); return ad === 'Tırmanıcı' ? tx(ad) : ad; } // varsayılan ad (boş bırakılınca) dile göre yazılır
  function yeniEl(tag, cls, yazi) { var e = document.createElement(tag); if (cls) e.className = cls; if (yazi != null) e.textContent = yazi; return e; }
  function oynaTur(tur) { if (tur === 'gunluk') G.startDaily(); else G.startWeekly(); }
  // v0.96: bitişli Günlük'te puan süreden gelir (10000 − süre × 10); listede süre yazılır, bitiremeyen metresiyle
  function gunBitisli() { var d = G.dailyInfo(); return !!(d.hedef && d.hedef.bitis); }
  function sureYazi(sn) { return window.KuyuDil.sure(sn); }
  function puanYazi(tur, p) { return tur === 'gunluk' && gunBitisli() ? (p >= 1000 ? sureYazi((10000 - p) / 10) : sayi(p) + ' m') : sayi(p); }
  function tabloSatir(sira, r, ben, tur) {
    var li = yeniEl('li', ben ? 'ben' : '');
    li.appendChild(yeniEl('b', 'sr-halka', sira));
    var ad = yeniEl('span', 'sr-ad'); ad.appendChild(adEl(r.ad)); if (ben) ad.appendChild(yeniEl('i', 'sr-sen', 'sen')); if (r.yapay) { ad.appendChild(yeniEl('i', 'sr-yapay', 'yapay')); li.classList.add('yapay'); }
    li.appendChild(ad);
    li.appendChild(yeniEl('small', '', r.metre ? sayi(r.metre) + ' m' : ''));
    li.appendChild(yeniEl('em', '', puanYazi(tur, r.puan)));
    return li;
  }
  function podyumEtiket(sira, r, ben, tur) {
    var li = yeniEl('li', 'sr-p p' + sira + (ben ? ' ben' : ''));
    li.appendChild(yeniEl('b', 'sr-madalya', sira));
    var ad = yeniEl('span', 'sr-ad'); ad.appendChild(adEl(r.ad)); li.appendChild(ad);
    li.appendChild(yeniEl('em', '', puanYazi(tur, r.puan)));
    li.appendChild(yeniEl('small', '', ben ? 'sen' : r.yapay ? 'yapay' : r.metre ? sayi(r.metre) + ' m' : ''));
    if (r.yapay) li.classList.add('yapay');
    return li;
  }
  // üst kart: Haftalık'ta ligin ve sonraki lige kalan puan; Günlük'te bugünkü en iyin ve yıldızların
  function tabloKart(tur) {
    var k = $('srKart'), L = window.KuyuEkonomi.LIG;
    if (tur === 'haftalik') {
      var hf = G.haftalikInfo(), alt = hf.lig < 0 ? 0 : L[hf.lig].puan, ust = hf.sonraki ? hf.sonraki.puan : 0;
      var oran = ust ? Math.max(0, Math.min(1, (hf.best - alt) / (ust - alt))) : 1;
      if (takim()) { takim().sayfa('lig', { hf: hf, oran: oran }); return; }
      k.className = 'sr-kart lig' + hf.lig;
      k.innerHTML = '<span class="sr-rozet" aria-hidden="true">' + IK.al('sr-lig') + '</span>' +
        '<span class="sr-kart-yazi"><small>Bu haftaki ligin</small><b>' + (hf.ligAd || 'Lig yok') + '</b>' +
        '<span class="sr-cubuk" aria-hidden="true"><i style="width:' + Math.round(oran * 100) + '%"></i></span>' +
        '<span>' + (hf.sonraki ? tx('{lig} ligine {p} puan', { lig: tx(hf.sonraki.ad), p: sayi(hf.sonraki.puan - hf.best) }) : tx('En üst lig')) + (hf.best ? ' · ' + tx('en iyin {p}', { p: sayi(hf.best) }) : '') + '</span></span>' +
        '<span class="sr-odul"><small>Lig ödülü</small><b><i class="ikon-ates" aria-hidden="true"></i>' + (hf.odul || 0) + '</b><small>pazartesi</small></span>';
    } else {
      var di = G.dailyInfo();
      if (takim()) { takim().sayfa('lig', { di: di, en: di.best ? (di.hedef.bitis ? puanYazi('gunluk', di.best) : tx('{p} puan', { p: sayi(di.best) })) : tx('Henüz yok') }); return; }
      k.className = 'sr-kart gun';
      k.innerHTML = '<span class="sr-rozet gun" aria-hidden="true">' + IK.al('sr-gun') + '</span>' +
        '<span class="sr-kart-yazi"><small>Bugünkü en iyin</small><b>' + (di.best ? (di.hedef.bitis ? puanYazi('gunluk', di.best) : tx('{p} puan', { p: sayi(di.best) })) : 'Henüz yok') + '</b>' +
        '<span class="sr-yildiz">' + [0, 1, 2].map(function (i) { return '<i class="' + (i < di.yildiz ? 'var' : '') + '">' + IK.svg('yildiz') + '</i>'; }).join('') + '</span>' +
        '<span>' + di.kural.ad + ' · ' + di.hedef.yazi + (di.streak ? ' · ' + tx('{n} gün seri', { n: di.streak }) : '') + '</span></span>' +
        '<span class="sr-odul"><small>Deneme</small><b>' + di.hak.kalan + '/' + di.hak.toplam + '</b><small>bugün</small></span>';
    }
  }
  function srDurum(tur, metin, dugme) {
    var d = $('srDurum');
    if (takim()) { takim().sayfa('tablo', { tur: tur, metin: metin, dugme: dugme }); return; }
    if (!tur) { d.hidden = true; d.innerHTML = ''; return; }
    d.hidden = false; d.className = 'sr-durum ' + tur;
    d.innerHTML = '<span class="sr-kanca" aria-hidden="true"><i class="ip"></i>' + KANCA_SVG + '</span>';
    d.appendChild(yeniEl('p', '', metin));
    if (dugme) { var b = yeniEl('button', 'ana', dugme.ad); b.type = 'button'; b.addEventListener('click', dugme.fn); d.appendChild(b); }
  }
  function benCiz(tur, ben, yapay) { // yapay: sıraya yapay rakipler de sayıldı (v0.99.179, Görev 82)
    var b = $('srBen'), s = save(), ad = (s.profile && s.profile.name) || 'Tırmanıcı';
    tabloBen = ben; b.hidden = false; b.innerHTML = '';
    b.className = 'sr-ben' + (ben ? '' : ' yok');
    if (ben) {
      b.appendChild(yeniEl('b', 'sr-halka', ben.sira));
      var a = yeniEl('span', 'sr-ad', ben.ad || ad); a.appendChild(yeniEl('i', 'sr-sen', ben.yer ? 'sıran geliyor' : ben.eski ? 'son gönderim' : 'sen')); if (yapay) a.appendChild(yeniEl('i', 'sr-yapay', 'yapaylar dahil')); b.appendChild(a);
      b.appendChild(yeniEl('em', '', puanYazi(tur, ben.puan)));
      b.setAttribute('aria-label', ben.yer ? tx('En iyin {p}, sıran yükleniyor', { p: puanYazi(tur, ben.puan) }) : tx(ben.eski ? 'Senin sıran {s}, {p}, son gönderimindeki sıra. Listede göster' : 'Senin sıran {s}, {p}. Listede göster', { s: ben.sira, p: puanYazi(tur, ben.puan) + (tur === 'gunluk' && gunBitisli() ? '' : ' ' + tx('puan')) }) + (yapay ? '. ' + tx('yapaylar dahil') : ''));
    } else {
      b.appendChild(yeniEl('b', 'sr-halka', '–'));
      b.appendChild(yeniEl('span', 'sr-ad', tx(tur === 'haftalik' ? 'Bu hafta henüz puanın yok' : 'Bugün henüz puanın yok')));
      b.appendChild(yeniEl('em', 'sr-oyna', tx('Oyna') + ' ›'));
      b.setAttribute('aria-label', tx(tur === 'haftalik' ? 'Haftalık Kuyu\'yu oyna: henüz puanın yok' : 'Günlük Kuyu\'yu oyna: henüz puanın yok'));
    }
  }
  // v0.96: Haftalık ↔ Günlük hızlı geçişte tablo silinip yeniden kurulmaz: her sekmenin son tablosu bellekte durur ve
  // hemen çizilir; 30 sn'den eskiyse arkada tazelenir (yükleniyor yazısı yalnız ilk açılışta). İlk açılışta kendi satırın
  // boş kalmaz: yerel en iyin "sıran geliyor" ile görünür.
  var tabloOnbellek = {};
  // v0.99.7 (İstişare 8 P2·10, Törehan 30/11): az oyuncu varken Haftalık sıralama boş görünmesin diye geçici yapay rakipler.
  // Gerçek oyuncu 20'den azsa liste 20'ye tamamlanır. Yapay satırlar "yapay" işaretli; haftaya göre hep aynı (herkes aynısını görür);
  // lig kademelerine, ödüllere ve sunucuya etkisi yok. Gerçek oyuncu 20'yi geçince kendiliğinden kalkar.
  var YAPAY_HEDEF = 20, YAPAY_AD = ['Fitil', 'Kor Kanca', 'Mavi İp', 'Gece Çırası', 'Bakır Halka', 'Kıvrak', 'Yosun', 'Çark Ustası', 'Akıntı', 'Fener Bekçisi',
    'Kaya Kuşu', 'Ateşböceği', 'Sarkaç', 'Kule Kedisi', 'Derin Su', 'Gölge', 'Kıvılcım', 'Taş Yürek', 'Rüzgâr', 'Işıltı'];
  function yapayRakip(tahta, gercekSay) {
    var eksik = YAPAY_HEDEF - gercekSay; if (eksik <= 0) return [];
    var h = 2166136261; for (var i = 0; i < tahta.length; i++) { h ^= tahta.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    function r() { h ^= h << 13; h >>>= 0; h ^= h >>> 17; h ^= h << 5; h >>>= 0; return h / 4294967296; }
    var adlar = YAPAY_AD.slice(), out = [];
    for (var k = 0; k < eksik; k++) {
      var ad = adlar.splice(Math.floor(r() * adlar.length), 1)[0] || 'Tırmanıcı ' + (k + 1), u = r();
      var puan = Math.round((u < 0.25 ? 200 + r() * 300 : u < 0.75 ? 500 + r() * 2500 : 3000 + r() * 4500) / 10) * 10; // çoğu Gümüş çevresi
      out.push({ ad: ad, puan: puan, metre: Math.round(puan / 6 + r() * 80), yapay: true });
    }
    return out;
  }
  function tabloYaz(tur, t, T) {
    var liste = $('tabloListe'), bilgi = $('tabloBilgi'), pod = $('srPodyum');
    liste.innerHTML = ''; pod.innerHTML = '';
    var yapay = tur === 'haftalik' ? yapayRakip(T[tur], t.satirlar.length) : [];
    if (yapay.length) { // gerçek ve yapay satırlar puana göre birlikte dizilir; senin yerin yeniden hesaplanır
      var benR = t.ben && !t.ben.eski ? t.satirlar[t.ben.sira - 1] : null, sat = t.satirlar.concat(yapay).sort(function (a, b) { return b.puan - a.puan; });
      t = { satirlar: sat, toplam: t.toplam, ben: t.ben ? Object.assign({}, t.ben, benR ? { sira: sat.indexOf(benR) + 1 } : {}) : null };
    }
    bilgi.textContent = (t.satirlar.length ? tx('{n} oyuncu', { n: sayi(t.toplam) }) + (yapay.length ? ' ' + tx('(+{n} yapay)', { n: yapay.length }) : '') + ' · ' : '') + (tur === 'haftalik' ? tx('Hafta bitimine {t}', { t: zm(T.haftaKalan) }) : tx('Gün bitimine {t}', { t: zm(T.gunKalan) }));
    if (!t.satirlar.length) {
      pod.hidden = true; $('srBen').hidden = true; tabloBen = null;
      srDurum('bos', tx(tur === 'haftalik' ? 'Bu hafta henüz kimse yok. İlk sen ol!' : 'Bugün henüz kimse yok. İlk sen ol!'), { ad: tx(tur === 'haftalik' ? 'Haftalık Kuyu\'yu oyna' : 'Günlük Kuyu\'yu oyna'), fn: function () { oynaTur(tur); } });
      return;
    }
    srDurum(null);
    var ben = t.ben, benSira = ben && !ben.eski ? ben.sira : 0, n = Math.min(50, t.satirlar.length);
    pod.hidden = false;
    var BL = window.KuyuBildir && window.KuyuBildir.ACIK ? window.KuyuBildir : null; // v0.99.178 (Görev 81): adı bildir ya da gizle, ?bildir=0 kapatır
    function ekle(yer, e, i) { if (BL) BL.satir(e, t.satirlar[i], benSira === i + 1, T[tur]); yer.appendChild(e); }
    for (var i = 0; i < Math.min(3, n); i++) ekle(pod, podyumEtiket(i + 1, t.satirlar[i], benSira === i + 1, tur), i);
    for (i = 3; i < n; i++) ekle(liste, tabloSatir(i + 1, t.satirlar[i], benSira === i + 1, tur), i);
    benCiz(tur, ben, !!yapay.length && !!benSira);
  }
  function tabloCiz(zorla) {
    var tur = tabloTur, istek = ++tabloIstek;
    $('tabloHaftalik').setAttribute('aria-selected', tur === 'haftalik'); $('tabloGunluk').setAttribute('aria-selected', tur === 'gunluk');
    tabloKart(tur);
    if (!G.onlineAcik()) {
      $('tabloListe').innerHTML = ''; $('srPodyum').innerHTML = ''; $('srPodyum').hidden = true; $('tabloBilgi').textContent = ''; $('srBen').hidden = true; tabloBen = null;
      srDurum('kapali', 'Sıralama şu an kapalı. Puanların bu cihazda kayıtlı; bağlantı açılınca burada görünür.'); return;
    }
    var T = G.tahtalar(), ob = tabloOnbellek[tur], taze = ob && ob.tahta === T[tur];
    if (taze) tabloYaz(tur, ob.t, T);
    else {
      $('tabloListe').innerHTML = ''; $('srPodyum').innerHTML = ''; $('srPodyum').hidden = true; $('tabloBilgi').textContent = '';
      var enIyi = tur === 'haftalik' ? G.haftalikInfo().best : G.dailyInfo().best;
      if (enIyi) benCiz(tur, { sira: '…', puan: enIyi, yer: true }); else { $('srBen').hidden = true; tabloBen = null; }
      srDurum('yukleniyor', 'Sıralama yükleniyor…');
    }
    if (taze && zorla !== true && Date.now() - ob.zaman < 30000) return;
    window.KuyuOnline.tamTablo(T[tur], 200).then(function (t) {
      tabloOnbellek[tur] = { tahta: T[tur], t: t, zaman: Date.now() };
      if (istek === tabloIstek) tabloYaz(tur, t, T);
    }).catch(function () {
      if (istek === tabloIstek && !taze) srDurum('hata', 'Sıralamaya ulaşılamadı. Bağlantını kontrol et.', { ad: 'Yeniden dene', fn: function () { tabloCiz(true); } });
    });
  }
  $('srBen').addEventListener('click', function () {
    if (!tabloBen) { oynaTur(tabloTur); return; }
    if (tabloBen.yer) { toast('Sıran yükleniyor', 1500); return; }
    var li = document.querySelector('#ekYarisma li.ben');
    if (!li) { toast(tx('{n}. sıradasın · ilk 50\'nin dışında', { n: tabloBen.sira }), 2200); return; }
    li.scrollIntoView({ block: 'center', behavior: reduceMotion ? 'auto' : 'smooth' });
    li.classList.remove('vurgu'); void li.offsetWidth; li.classList.add('vurgu');
  });
  $('tabloHaftalik').addEventListener('click', function () { if (tabloTur !== 'haftalik') { tabloTur = 'haftalik'; tabloCiz(); } });
  $('tabloGunluk').addEventListener('click', function () { if (tabloTur !== 'gunluk') { tabloTur = 'gunluk'; tabloCiz(); } });
  $('tabloYenile').addEventListener('click', function () { tabloCiz(true); });
  $('profilBtn').addEventListener('click', function () { openProfile(); });

  // ---------- profil kartı ----------
  function fmt(n, d) { return window.KuyuDil.ondalik(n, d); }
  // Kişisel rekor duvarı (v0.64): son 28 günün Günlük Kuyu yıldızları, son 8 haftanın ligi
  function renderDuvar(bugun) {
    var g = G.gecmis(), gun = g.gunluk || {}, hf = g.haftalik || {}, h = '';
    for (var i = 27; i >= 0; i--) {
      var d = new Date(bugun + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - i);
      var k = d.toISOString().slice(0, 10), o = gun[k];
      h += '<i class="g' + (o ? ' y' + (o.yildiz || 0) : '') + (i === 0 ? ' bugun' : '') + '" title="' + d.getUTCDate() + ' · ' + (o ? tx('{y} yıldız, {m} m', { y: o.yildiz || 0, m: o.metre || 0 }) : tx('oynanmadı')) + '"><b>' + d.getUTCDate() + '</b>' + (o && o.yildiz ? '<em>' + yildizTekrar(o.yildiz) + '</em>' : '') + '</i>';
    }
    $('pDuvar').innerHTML = h;
    var L = window.KuyuEkonomi.LIG;
    $('pHaftalar').innerHTML = Object.keys(hf).sort().reverse().slice(0, 8).map(function (k) {
      var o = hf[k]; return '<li><span>' + tx('{t} haftası', { t: new Date(k + 'T12:00:00Z').toLocaleDateString(yerKod(), { day: 'numeric', month: 'short' }) }) + (o.yildiz ? ' <i class="duvar-yildiz">' + yildizTekrar(o.yildiz) + '</i>' : '') + '</span><b>' + (o.lig >= 0 ? tx(L[o.lig].ad) : 'Lig yok') + '</b><em>' + (o.puan || 0) + '</em></li>';
    }).join('') || '<li class="bos">Henüz Haftalık Kuyu koşusu yok.</li>';
  }
  function openProfile() {
    var s = save(), st = s.stats || {}, rec = s.endless || {};
    var best = s.best || {}, keys = Object.keys(best);
    var done = keys.filter(function (k) { return best[k].done; }).map(Number);
    var ff = 0, perfect = 0, flow = 0, total = 0;
    keys.forEach(function (k) { var b = best[k]; ff += b.ff || 0; if (b.perfect) perfect++; if (b.flow) flow++; total += b.reward || 0; });
    $('pAd').textContent = adYazi((s.profile && s.profile.name) || 'Tırmanıcı');
    susUygula(); // v0.99.60: çerçeve ve rozet
    if (window.KuyuHesapEkran) window.KuyuHesapEkran.satir(); else $('pHesap').textContent = 'Misafir · ilerleme bu cihazda';
    $('pHiz').textContent = tx('{n} m/sn', { n: fmt(st.maxSpeed, 1) });
    var ik = G.isik();
    $('isikSeviye').textContent = tx('Işık {a}/{b}', { a: ik.seviye, b: ik.en });
    $('isikYazi').textContent = tx('{n} ateşböceği', { n: ik.toplam }) + ' · ' + (ik.ust ? tx('sonraki ışığa {n}', { n: ik.ust - ik.toplam }) : tx('kuyu tümüyle aydınlık')) +
      (ik.siradaki ? ' · ' + tx('Işık {n}\'te {ad} {tur} açılır', { n: ik.siradaki.isik, ad: tx(ik.siradaki.ad), tur: tx(window.KuyuEkonomi.TURLER[ik.siradaki.tur]).toLocaleLowerCase(yerKod()) }) : '');
    $('isikDolu').style.width = (ik.ust ? Math.round((ik.toplam - ik.alt) / (ik.ust - ik.alt) * 100) : 100) + '%';
    $('hikayeListe').innerHTML = G.hikaye().map(function (hb) {
      return '<div class="hk-sayfa' + (hb.acik ? '' : ' kilitli') + '" style="--isik:' + hb.isik + '"><b>' + hb.ad + '</b>' +
        '<span>' + (hb.acik ? hb.metin : tx('{n}. bölümde açılır', { n: hb.ilkBolum })) + '</span>' +
        (hb.acik && hb.notlar && hb.notlar.length ? '<ul class="hk-notlar">' + hb.notlar.map(function (n) {
          return n.metin ? '<li class="bulundu"><i aria-hidden="true"></i><span><em>' + tx('Bekçinin notu · {n}. bölüm', { n: n.bolum }) + '</em>' + n.metin + '</span></li>'
            : '<li><i aria-hidden="true"></i><span><em>' + tx('Bulunmadı · {n}. bölüm', { n: n.bolum }) + '</em>' + tx('Ateşböceği yolunda bir not asılı.') + '</span></li>';
        }).join('') + '</ul>' : '') +
        (hb.son ? '<p class="hk-son"><em>' + hb.son.baslik + '</em>' + hb.son.metin + '</p>' : '') +
        (hb.ikinci ? '<p class="hk-son"><em>İkinci yolculuk</em>' + hb.ikinci + '</p>' : '') + '</div>';
    }).join('');
    $('pHizNot').textContent = st.maxSpeed >= 40 ? 'Akış ustası: ipi erken bırakıp zincir kuruyorsun.' : 'İpi tam sarılmadan bırak, havadayken sıradakine tutun: hız ve ödül artar.';
    $('pBolum').textContent = done.length ? Math.max.apply(null, done) : '–';
    $('pGecilen').textContent = done.length;
    $('pAtes').textContent = ff;
    $('pMadalya').textContent = perfect + ' · ' + flow;
    rankProfil();
    $('pOdul').textContent = total;
    $('pEnIyiOdul').textContent = st.bestReward || 0;
    $('pRekor').textContent = rec.score || 0;
    $('pMetre').textContent = (rec.meters || 0) + ' m';
    $('pKat').textContent = Math.floor((rec.meters || 0) / 3);
    $('pAkis').textContent = 'x' + (rec.combo || 0);
    var di = G.dailyInfo();
    $('pGunluk').textContent = di.best;
    $('pSeri').textContent = tx('{n} gün', { n: di.streak });
    $('pMaxSeri').textContent = tx('{n} gün', { n: di.maxStreak });
    $('pDeneme').textContent = di.tries;
    renderDuvar(di.key);
    // v0.89: kimlik panosunun rozetleri (lig, seri), haftanın en iyisi, defterdeki bulunan not sayısı
    var hf = G.haftalikInfo();
    $('prLig').textContent = hf.ligAd ? tx('{lig} ligi', { lig: tx(hf.ligAd) }) : 'Lig yok'; $('prLig').className = 'pr-rozet lig' + hf.lig;
    $('prSeri').textContent = di.streak ? tx('{n} gün seri', { n: di.streak }) + (di.donmada ? ' · ' + tx('donmada') : '') : 'Seri yok';
    $('prSeri').className = 'pr-rozet' + (di.streak ? ' seri' : '');
    $('pHafta').textContent = hf.best;
    var notVar = 0, notHep = 0;
    G.hikaye().forEach(function (hb) { (hb.notlar || []).forEach(function (n) { notHep++; if (n.metin) notVar++; }); });
    $('prNotSay').textContent = tx('Hikâye · bekçinin notları {a}/{b}', { a: notVar, b: notHep });
    show('ekProfil'); $('ekProfil').scrollTop = 0;
  }
  // Ad değiştirme Ayarlar'da; kalem düğmesi oraya götürür ve ad kutusunu açar
  $('prAdBtn').addEventListener('click', function () { if (window.KuyuTakim && window.KuyuTakim.adAc(this)) { adHakYaz(); return; } openSettings(); setTimeout(function () { var a = $('adDegis'); a.scrollIntoView({ block: 'center' }); a.focus({ preventScroll: true }); }, 60); });
  // Profil panosundaki canlı Çıra: kuşandığın görünüşle halkada sallanır (Koleksiyon önizlemesi gibi)
  var prRaf = 0;
  function prBaslat() {
    var cv = $('prCira'), dpr = ekranOrani(), w = cv.clientWidth || 320, h = window.innerHeight <= 700 ? 130 : 150;
    cv.width = w * dpr; cv.height = h * dpr; cv.style.height = h + 'px';
    var c = cv.getContext('2d'), L = G.gorunum();
    cancelAnimationFrame(prRaf);
    (function tick(now) {
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      onizlemeCiz(c, w, h, reduceMotion ? 900 : now, L, false, CILA ? '#17111c' : '#1c1838', 1.3); // v0.99.121: Dilim 6, yalnız ?cila=1
      if (!reduceMotion) prRaf = requestAnimationFrame(tick);
    })(performance.now());
  }
  function prDur() { cancelAnimationFrame(prRaf); }
  document.querySelectorAll('[data-geri]').forEach(function (b) { b.addEventListener('click', home); });
  document.querySelectorAll('#altMenu [data-sekme]').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = b.dataset.sekme;
      if (t === current && (t !== 'ekDolap' || b.dataset.mod === dolapMod)) return;
      if (t === 'ekAna') home(); else if (t === 'ekBolumler') openLevels(); else if (t === 'ekGorevler') openTasks(); else if (t === 'ekDolap') openDolap(b.dataset.mod); else if (t === 'ekProfil') openProfile(); else if (t === 'ekYarisma') openYarisma(); else if (t === 'ekKoleksiyon') openKol(); else openSettings();
    });
  });

  // ---------- görevler ve başarımlar ----------
  var KADEME_AD = ['', 'Bronz', 'Gümüş', 'Altın'], ZORLUK = ['Kolay', 'Orta', 'Zor'], ODUL = [5, 10, 15]; // ateşböceği
  var ROZET = IK.al('b-rozet');
  // Görev 97: görev ve başarım satırı tek kalıp: simge (başarımda kademe rengi ve üç nokta), ad, kısa açıklama, çubuk + sayı, sağda ödül. ?cila=0'da eski satırlar
  var BS = CILA && !!IK.cc, BS_IK = { ates: 'ates', ruzgar: 'hiz', akis: 'akis', hizli: 'olcer', kasif: 'kuyu', kusursuz: 'tac', derin: 'metre', sadik: 'alev', koleksiyon: 'dolap', gorevci: 'takvim' },
    GV_IK = { ff: 'ates', hiz: 'hiz', akis: 'akis', bolum: 'kuyu', kusursuz: 'tac', metre: 'metre', gunluk: 'gunes', serit: 'ruzgar', hizMs: 'olcer' };
  function bsSatir(o) {
    return '<div class="bs ' + o.cls + '" role="group" aria-label="' + o.etiket + '"><span class="bs-sol" aria-hidden="true"><span class="bs-ik">' + IK.cc(o.ik, 30) + '</span>' + (o.nokta || '') + '</span>' +
      '<span class="bs-ic">' + (o.ust || '') + '<b>' + o.ad + '</b>' + (o.acik ? '<small>' + o.acik + '</small>' : '') +
      '<span class="bs-cu"><span class="cubuk"><i style="width:' + o.pct + '%"></i></span><em>' + o.sayi + '</em></span></span>' + o.sag + '</div>';
  }
  function bsOdul(n) { return '<span class="bs-od" aria-hidden="true"><i class="ikon-ates"></i>+' + n + '</span>'; }
  var BS_TIK = '<span class="bs-tik" aria-hidden="true">' + IK.svg('tik', '', 18) + '</span>';
  function bsBasarimlar(list) {
    var ATES = window.KuyuEkonomi.BASARIM_ATES, oran = function (a) { return a.next == null ? -1 : Math.min(1, a.val / a.next); };
    // önce kazanılmaya en yakın olan, sonda üç kademesi de bitenler
    return list.map(function (a, i) { return { a: a, i: i, o: oran(a) }; }).sort(function (p, q) { return q.o - p.o || p.i - q.i; }).map(function (x) {
      var a = x.a, bitti = a.next == null, n = '', sayi = bitti ? a.valText : a.val + ' / ' + a.nextText.replace(/^x/, '');
      for (var k = 1; k <= 3; k++) n += '<i class="' + (k <= a.tier ? 'var' : '') + '"></i>';
      return bsSatir({ cls: 't' + a.tier, ik: BS_IK[a.id] || 'basarim', nokta: '<span class="bs-nok">' + n + '</span>', ad: a.ad, acik: a.acik, pct: bitti ? 100 : Math.floor(x.o * 100), sayi: sayi, sag: bitti ? BS_TIK : bsOdul(ATES[a.tier]),
        etiket: a.ad + ', ' + tx(a.kademe || 'kazanılmadı') + '. ' + a.acik + ': ' + sayi + (bitti ? ', ' + tx('tamamlandı') : ', ' + tx('ödül {n} ateşböceği', { n: ATES[a.tier] })) });
    }).join('');
  }
  function openTasks() { renderTasks(); renderBugun(); show('ekGorevler'); $('ekGorevler').scrollTop = 0; }
  function renderGirisSatir() {
    if (BG) { $('girisSatir').hidden = true; return; }
    var gd = G.giris();
    $('girisSatir').innerHTML = '<i class="ikon-ates" aria-hidden="true"></i><span><b>' + tx('Günlük giriş · {n}. gün', { n: gd.gun + 1 }) + '</b><small>' +
      tx(gd.hazir ? 'Bugünün ödülü {n} ateşböceği' : 'Bugün alındı · yarın {n} ateşböceği', { n: gd.odul }) + '</small></span>' +
      (gd.hazir ? '<button type="button" class="ana g-al" id="girisSatirBtn">' + (CILA ? tx('Al') : 'Aç') + '</button>' : '<span class="g-alindi" aria-label="' + tx('alındı') + '">' + IK.svg('tik', '', 18) + '</span>');
    var b = $('girisSatirBtn'); if (b) b.onclick = openGiris; if (window.KuyuTakim) window.KuyuTakim.sayfa('giris');
  }
  function renderTasks() {
    renderGirisSatir();
    var left = G.yeniGune(), hh = Math.floor(left / 3600000), mm = Math.floor(left % 3600000 / 60000);
    $('gorevSure').textContent = tx('yenisi {t} sonra', { t: zm((hh ? hh + ' sa ' : '') + mm + ' dk') });
    $('gorevListe').innerHTML = G.gorevler().map(function (m, i) {
      var pct = Math.round(m.prog / m.target * 100), text = window.KuyuGorev.missionText(m);
      var sag = m.claimed ? '<span class="g-alindi">' + IK.svg('tik', '', 18) + 'Alındı</span>'
        : m.done ? '<span class="g-al-ikili"><button type="button" class="ana g-al" data-al="' + i + '">' + tx('Al +{n}', { n: ODUL[m.tier] }) + '</button>' +
          '<button type="button" class="g-al video-btn" data-al2="' + i + '" aria-label="' + tx('Video izle, {n} ateşböceği al', { n: ODUL[m.tier] * 2 }) + '">' + IK.svg('video', '', 18) + '+' + ODUL[m.tier] * 2 + '</button></span>'
        : '<span class="g-odul"><i class="ikon-ates" aria-hidden="true"></i>' + ODUL[m.tier] + '</span>';
      if (BS) return bsSatir({ cls: 'g' + (m.done ? ' tamam' : '') + (m.claimed ? ' alindi' : ''), ik: GV_IK[m.k] || 'takvim', ust: '<small class="bs-zor z' + m.tier + '">' + tx(ZORLUK[m.tier]) + '</small>', ad: text, pct: pct, sayi: m.prog + ' / ' + m.target,
        sag: m.claimed ? BS_TIK : m.done ? sag : bsOdul(ODUL[m.tier]), etiket: text + ', ' + m.prog + ' / ' + m.target + ', ' + (m.claimed ? tx('alındı') : tx('ödül {n} ateşböceği', { n: ODUL[m.tier] })) });
      return '<div class="gorev' + (m.done ? ' tamam' : '') + (m.claimed ? ' alindi' : '') + '">' +
        '<div class="g-ic"><small class="g-zor z' + m.tier + '">' + tx(ZORLUK[m.tier]) + '</small><b>' + text + '</b>' +
        '<div class="cubuk ince" aria-hidden="true"><i style="width:' + pct + '%"></i></div>' +
        '<span class="g-ilerleme">' + m.prog + ' / ' + m.target + '</span></div>' + sag + '</div>';
    }).join(''); if (window.KuyuTakim && !BS) window.KuyuTakim.sayfa('gorev', ODUL);
    var list = G.basarimlar(), got = 0;
    list.forEach(function (a) { got += a.tier; });
    if (BS) {
      $('basarimSay').innerHTML = '<span class="bs-top" aria-hidden="true"><i style="width:' + Math.round(got / list.length / 3 * 100) + '%"></i></span><span aria-label="' + tx('{a}/{b} kademe', { a: got, b: list.length * 3 }) + '">' + got + ' / ' + list.length * 3 + '</span>';
      $('basarimListe').innerHTML = bsBasarimlar(list);
    } else $('basarimSay').textContent = tx('{a}/{b} kademe', { a: got, b: list.length * 3 });
    if (!BS) $('basarimListe').innerHTML = list.map(function (a) {
      var pct = a.next == null ? 100 : Math.round(Math.max(0, a.val - a.prev) / (a.next - a.prev) * 100);
      var pips = '';
      for (var k = 1; k <= 3; k++) pips += '<i class="' + (k <= a.tier ? 'var' : '') + '"></i>';
      return '<div class="basarim t' + a.tier + '" aria-label="' + a.ad + ', ' + tx(a.kademe || 'kazanılmadı') + ', ' + a.valText + '">' +
        '<span class="b-rozet">' + ROZET + '</span>' +
        '<div class="b-ic"><div class="b-ust"><b>' + a.ad + '</b><span class="b-pip" aria-hidden="true">' + pips + '</span></div>' +
        '<small>' + a.acik + ': ' + a.valText + ' · ' + (a.nextText ? tx('sıradaki {k} {t}', { k: tx(KADEME_AD[a.tier + 1]), t: a.nextText }) : tx('tamamlandı')) + '</small>' +
        '<div class="cubuk ince" aria-hidden="true"><i style="width:' + pct + '%"></i></div></div></div>';
    }).join('');
    $('gorevNokta').hidden = !G.gorevBekleyen();
  }
  $('gorevListe').addEventListener('click', function (e) {
    var b2 = e.target.closest('[data-al2]');
    if (b2) { video(function () { var r2 = G.gorevAl(+b2.dataset.al2, 2); if (r2) { if (G.sfx) G.sfx.firefly(); toast(tx('+{n} ateşböceği', { n: r2 })); } renderTasks(); }); return; }
    var b = e.target.closest('[data-al]'); if (!b) return;
    var r = G.gorevAl(+b.dataset.al);
    if (r) { if (!his() && G.sfx) G.sfx.firefly(); toast(tx('+{n} ateşböceği', { n: r })); }
    renderTasks();
    if (r && his()) his().olay('odul', { ates: r, tik: document.querySelector('#gorevListe > :nth-child(' + (+b.dataset.al + 1) + ') :is(.tk-h, .bs-tik) .ik') });
  });

  // ---------- ödüllü video (yer tutucu) ----------
  // Web sürümünde reklam yok. Unity'de burada ödüllü reklam oynar; yalnızca oyuncu seçerse (Pofi kuralı).
  // v0.96: süre yalnız sayfa görünürken akar; uygulamadan çıkıp dönmek videoyu atlatmaz (uzun aralıklar sayılmaz).
  // "Vazgeç" ve Android geri ödül vermez.
  // v0.97: videolar art arda oynamaz; her video tek başına. done() bir onay döndürürse ({ metin, sira, tamam }) pencere
  // kapanmadan "1/3 izlendi" onayı görünür; oyuncu Tamam'a basar, bir sonraki video için yeniden video düğmesine basar.
  // İzlenen video hemen sayılır (onay beklenmez). İkinci argüman eski çağrılarla uyum için yok sayılır.
  // v0.99.64 (Görev 6a): çağrılar js/reklam.js arayüzünün arkasında (KuyuReklam.goster → 'odul' | 'vazgecti' | 'yuklenemedi').
  // Web'de sağlayıcı aşağıdaki taklit (davranış v0.97'deki gibi); mağaza paketinde AdMob ödüllü reklam.
  var VIDEO_SN = 5, videoAcik = null, videoTamamFn = null, REKLAM = window.KuyuReklam || null, videoBekle = false, reklamda = false;
  var VIDEO_BILGI = PAKET ? '' : 'Deneme sürümünde reklam yok; burada ödüllü video oynayacak. Video bitince ödülün gelir.';
  function videoHazirla() {
    $('videoSayac').hidden = false; $('videoTik').hidden = true; $('videoTamam').hidden = true; $('videoVazgec').hidden = false; $('videoSira').hidden = true;
    $('videoBilgi').textContent = VIDEO_BILGI; videoTamamFn = null; $('videoBaslik').textContent = tx('Ödüllü video'); $('videoKatman').classList.remove('hata');
  }
  // taklit sağlayıcı: 5 sn geri sayım; bitince 'odul' (pencere açık kalır, onay bunun üstünde görünür), Vazgeç ve geri 'vazgecti'
  var taklitVideo = { ad: 'taklit', hazirMi: function () { return true; }, goster: function (bitti) {
    var kalan = VIDEO_SN, son = performance.now(), iv = 0;
    videoHazirla();
    function yaz() { $('videoSayac').textContent = Math.max(0, Math.ceil(kalan)); }
    function kes() { clearInterval(iv); videoAcik = null; }
    pencereAc('videoKatman'); yaz();
    iv = setInterval(function () {
      var simdi = performance.now(), dt = (simdi - son) / 1000; son = simdi;
      if (document.hidden) return; // görünmezken süre akmaz
      kalan -= Math.min(dt, 0.5);
      if (kalan <= 0) { kes(); bitti('odul'); return; }
      yaz();
    }, 200);
    videoAcik = { iptal: function () { kes(); bitti('vazgecti'); } };
  } };
  if (REKLAM) REKLAM.kaydet(taklitVideo);
  // v0.99.177 (Görev 80): pakette reklam henüz gelmediyse aynı pencere "Reklam yükleniyor…" der; Vazgeç ve geri beklemeyi bırakır, reklam açılınca kapanır.
  // Web'deki taklit video bu haberleri hiç vermez.
  if (PAKET && REKLAM) REKLAM.dinle(function (t) {
    if (t === 'bekle') {
      videoHazirla(); $('videoSayac').hidden = true; $('videoBilgi').textContent = tx('Reklam yükleniyor…');
      videoBekle = true; videoAcik = { iptal: function () { REKLAM.vazgec(); } }; pencereAc('videoKatman'); $('videoVazgec').focus({ preventScroll: true });
      return;
    }
    reklamda = t === 'basla';
    if (reklamda && videoBekle) { videoBekle = false; videoAcik = null; pencereKapat('videoKatman'); }
  });
  function video(done, adet, iptal) {
    if (videoBekle || reklamda) return; // yalnız pakette: reklam yüklenirken ya da açılırken ikinci dokunuş sayılmaz
    (REKLAM || taklitVideo).goster(function (sonuc) {
      var bekledi = videoBekle; if (bekledi) { videoBekle = false; videoAcik = null; }
      if (sonuc === 'odul') {
        var onay = done();
        if (onay) { if (!pencereAcik('videoKatman')) { videoHazirla(); pencereAc('videoKatman'); } videoOnay(onay); } else pencereKapat('videoKatman');
        return;
      }
      if (sonuc === 'yuklenemedi' && YENI) { videoYok(iptal); return; } // v0.99.77: görünür durum (docs/magaza/reklam.md §4.1)
      pencereKapat('videoKatman');
      if (sonuc === 'vazgecti' && !bekledi) toast('Video yarıda kaldı, ödül yok', 1800); // beklerken vazgeçen video izlemedi
      // 'yuklenemedi' yalnız pakette olur (AdMob yüklenemedi, çevrimdışı). Eski görünüşte (?eski=1) pencere kapanır,
      // ödül yok, iptal yolu çalışır.
      if (iptal) iptal();
    });
  }
  // reklam gelmedi (stok yok, çevrimdışı): aynı pencerede "Şu an reklam yok" + Tamam, ödül yok, hak harcanmaz
  function videoYok(iptal) {
    if (!pencereAcik('videoKatman')) { videoHazirla(); pencereAc('videoKatman'); }
    $('videoKatman').classList.add('hata');
    $('videoSayac').hidden = true; $('videoTik').hidden = true; $('videoVazgec').hidden = true; $('videoSira').hidden = true;
    $('videoBaslik').textContent = tx('Video şu an yok'); $('videoBilgi').textContent = tx('Şu an reklam yok. Biraz sonra yine dene.');
    videoTamamFn = iptal || null; $('videoTamam').hidden = false; $('videoTamam').focus({ preventScroll: true });
  }
  function videoOnay(o) {
    $('videoSayac').hidden = true; $('videoTik').hidden = false; $('videoVazgec').hidden = true;
    $('videoSira').hidden = !o.sira; $('videoSira').textContent = o.sira || '';
    $('videoBilgi').textContent = o.metin; videoTamamFn = o.tamam || null;
    $('videoTamam').hidden = false; $('videoTamam').focus({ preventScroll: true });
  }
  function videoTamam() { var fn = videoTamamFn; videoTamamFn = null; pencereKapat('videoKatman'); if (fn) fn(); }
  $('videoVazgec').addEventListener('click', function () { if (videoAcik) videoAcik.iptal(); });
  $('videoTamam').addEventListener('click', videoTamam);

  // ---------- kutu (v0.96, Törehan onayı): Market'te art arda 3 video (günde 2), günlük girişin 7. günü ----------
  // Açılış: kutu sallanır, kapak açılır, içinden çıkan yükselir; dokunmak hemen açar. Büyüme yok.
  var kutuSonuc = null, kutuT1 = 0, kutuT2 = 0;
  function kutuGoster(sonuc, baslik) {
    if (!sonuc) return;
    kutuSonuc = sonuc;
    $('kutuBaslik').textContent = baslik || tx('Kutu');
    $('kutuSahne').className = 'kutu-sahne'; $('kutuCikan').innerHTML = ''; $('kutuNadir').textContent = ''; $('kutuNadir').className = 'n-yazi';
    $('kutuMetin').textContent = 'Dokun, kutu açılsın'; $('kutuGiy').hidden = $('kutuTamam').hidden = true;
    pencereAc('kutuKatman');
    clearTimeout(kutuT1); clearTimeout(kutuT2);
    kutuT1 = setTimeout(function () { $('kutuSahne').classList.add('sallan'); }, reduceMotion ? 0 : 450);
    kutuT2 = setTimeout(kutuAcilsin, reduceMotion ? 250 : 1650);
  }
  function kutuAcilsin() {
    var s = kutuSonuc; if (!s || $('kutuSahne').classList.contains('acik')) return;
    clearTimeout(kutuT1); clearTimeout(kutuT2);
    var EK = window.KuyuEkonomi, sahne = $('kutuSahne');
    sahne.classList.remove('sallan'); sahne.classList.add('acik');
    if (s.tur === 'esya') {
      var it = EK.item(s.id);
      $('kutuCikan').innerHTML = '<img src="' + resim(it, 104) + '" alt="">';
      $('kutuNadir').textContent = tx(EK.NADIRLIK[s.nadir]) + ' · ' + tx(EK.TURLER[it.tur]); $('kutuNadir').className = 'n-yazi n-' + s.nadir;
      if (YENI) { $('kutuNadir').innerHTML = ndRozet(it) + '<span class="m3-tur">· ' + turAd(it.tur) + '</span>'; $('kutuNadir').className = 'n-yazi m3-nd-satir'; $('kutuCikan').innerHTML = '<span class="m3-res n-' + ndOf(it) + '"><img src="' + resim(it, 104) + '" alt=""></span>'; $('kutuGiy').textContent = tx('KUŞAN'); }
      $('kutuMetin').textContent = s.yinelenen ? tx('{ad} sende vardı: +{n} ateşböceği', { ad: tx(it.ad), n: s.ates }) : tx('Yeni: {ad}', { ad: tx(it.ad) });
      $('kutuGiy').hidden = !!s.yinelenen; $('kutuGiy').dataset.urun = it.id;
    } else {
      $('kutuCikan').innerHTML = '<i class="ikon-ates" aria-hidden="true"></i><b>+' + s.ates + '</b>';
      $('kutuNadir').textContent = 'Ateşböceği'; $('kutuNadir').className = 'n-yazi n-ates';
      $('kutuMetin').textContent = tx('+{n} ateşböceği cüzdana eklendi', { n: s.ates });
      if (YENI) { $('kutuCikan').innerHTML = ikE('ates', 64) + '<b>+' + s.ates + '</b>'; $('kutuNadir').innerHTML = '<span class="m3-tur">' + tx('Ateşböceği') + '</span>'; $('kutuNadir').className = 'n-yazi m3-nd-satir'; }
    }
    $('kutuTamam').hidden = false;
    if (G.sfx) G.sfx.firefly();
    if (!reduceMotion) kutla($('kutuSahne'));
    ($('kutuGiy').hidden ? $('kutuTamam') : $('kutuGiy')).focus({ preventScroll: true });
  }
  function kutuKapat() { kutuSonuc = null; clearTimeout(kutuT1); clearTimeout(kutuT2); pencereKapat('kutuKatman'); if (current === 'ekDolap') renderMarket(); else if (current === 'ekAna') home2(); }
  $('kutuSahne').addEventListener('click', kutuAcilsin);
  $('kutuTamam').addEventListener('click', kutuKapat);
  $('kutuGiy').addEventListener('click', function () { var id = $('kutuGiy').dataset.urun; if (id && his()) his().olay('kusan'); if (id && G.kusan(id)) toast(YENI ? tx('{ad} kuşanıldı', { ad: tx(window.KuyuEkonomi.item(id).ad) }) : tx('Giyildi: {ad}', { ad: tx(window.KuyuEkonomi.item(id).ad) }), 0, 'bekle'); kutuKapat(); });

  // ---------- seçim panosu (v0.96): ad değiştirme hakkı ----------
  function secimAc(baslik, metin, videoYazi, atesYazi, atesOk, onVideo, onAtes) {
    $('secimBaslik').textContent = tx(baslik); $('secimMetin').textContent = tx(metin);
    $('secimVideo').innerHTML = videoYazi; $('secimAtes').innerHTML = atesYazi; $('secimAtes').disabled = !atesOk;
    $('secimVideo').onclick = function () { pencereKapat('secimKatman'); onVideo(); };
    $('secimAtes').onclick = function () { pencereKapat('secimKatman'); onAtes(); };
    pencereAc('secimKatman');
    $('secimVideo').focus({ preventScroll: true });
  }
  $('secimKapat').addEventListener('click', function () { pencereKapat('secimKatman'); });

  // ---------- günlük giriş ----------
  function openGiris() {
    var gd = G.giris(), h = '';
    for (var i = 0; i < gd.takvim.length; i++) {
      var durum = i < gd.gun ? 'alindi' : i === gd.gun ? (gd.hazir ? 'bugun' : 'alindi') : '';
      if (!gd.hazir && i === gd.gun) durum = 'yarin';
      // v0.90: her gün ipe asılı bir etiket (hafif eğik); alınanda yeşil damga, bugünkü sarı ve parlak, 7. gün hediye
      var egim = [-2.5, 2, -1.5, 2.5, -2, 1.5, -1][i % 7];
      h += '<div class="gun ' + durum + (i === 6 ? ' buyuk-gun' : '') + '" style="--e:' + egim + 'deg" aria-label="' + tx('{n}. gün', { n: i + 1 }) + ', ' + (i === 6 ? tx('kutu') : tx('{n} ateşböceği', { n: gd.takvim[i] })) +
        (durum === 'alindi' ? ', ' + tx('alındı') : durum === 'bugun' ? ', ' + tx('bugün') : durum === 'yarin' ? ', ' + tx('yarın') : '') + '"><small>' + tx('{n}. gün', { n: i + 1 }) + '</small>' +
        (i === 6 ? '<span class="kutu-cizim mini" aria-hidden="true"><i class="kc-kapak"></i><i class="kc-govde"></i></span>' : '<i class="ikon-ates" aria-hidden="true"></i>') + '<b>' + (i === 6 ? 'Kutu' : gd.takvim[i]) + '</b>' +
        (durum === 'alindi' ? '<span class="gun-damga" aria-hidden="true">' + IK.svg('tik', '', 18) + '</span>' : durum === 'bugun' ? '<em aria-hidden="true">BUGÜN</em>' : durum === 'yarin' ? '<em aria-hidden="true">YARIN</em>' : '') + '</div>';
    }
    $('girisTakvim').innerHTML = h;
    var kutuGunu = G.girisKutuMu && G.girisKutuMu(); // v0.96: 7. gün ateşböceği yerine kutu
    $('girisAlBtn').hidden = !gd.hazir; $('girisVideoBtn').hidden = !gd.hazir || kutuGunu;
    $('girisAlBtn').textContent = kutuGunu ? 'Kutuyu aç' : tx('Al +{n}', { n: gd.odul });
    $('girisVideoBtn').innerHTML = IK.svg('video') + tx('Video izle, +{n} al', { n: gd.odul * 2 });
    $('girisKapat').textContent = gd.hazir ? 'Sonra' : 'Kapat';
    pencereAc('girisKatman');
  }
  function closeGiris() { pencereKapat('girisKatman'); if (current === 'ekAna') { home2(); SIRA.yolda(450); setTimeout(hediyeBak, 450); } else if (current === 'ekGorevler') renderTasks(); }
  function kisaSayi(n) { return CILA ? window.KuyuDil.kisa(n) : n; } // ana ekran üst satırı: ada yer kalsın (v0.99.197)
  function home2() { $('toplamAtes').textContent = kisaSayi(G.cuzdan().ates); }
  function girisAl(kat) {
    var r = G.girisAl(kat);
    if (r) { if (his()) his().olay('odul', { ates: r, el: document.querySelector('#tkGiris .tk-oh') }); else if (G.sfx) G.sfx.firefly(); toast(tx('+{n} ateşböceği', { n: r }), 0, 'bekle'); }
    closeGiris();
  }
  $('girisAlBtn').addEventListener('click', function () {
    if (G.girisKutuMu && G.girisKutuMu()) { var r = G.girisKutuAl(); closeGiris(); kutuGoster(r, tx('7. gün kutusu')); return; }
    girisAl(1);
  });
  $('girisVideoBtn').addEventListener('click', function () { pencereKapat('girisKatman'); video(function () { girisAl(2); }); });
  $('girisKapat').addEventListener('click', closeGiris);

  // ---------- Market (v0.77, İstişare 4 Aşama 3) ----------
  // Haftanın ürünü (Destansı/Efsane, pazartesi döner), günlük vitrin (4 ürün, biri video ile %50), kategoriler.
  // Ürüne dokunmak ürün kartını açar: büyük önizleme, nadirlik, fiyat; Al ya da (sende varsa) Giy. Rastgele kutu yok.
  var dolapTur = 'karakter', dolapMod = 'market', urunId = null, urunRaf = 0;
  function openDolap() { renderMarket(); show('ekDolap'); if (CILA) cipGor($('m3Ic').querySelector('.m3-yatay')); $('ekDolap').scrollTop = 0; if ($('m3Kay')) { $('m3Kay').scrollTop = 0; m3Baslat(); kartResimleri('m3Ic'); } G.vitrinGordu(); $('marketNokta').hidden = true; }
  // alt menüdeki Market noktası (v0.97): bugün Market'e girilmedi ve görülmemiş yeni ürün var; Market'e girmek siler
  function marketNoktaYaz(id) { $('marketNokta').hidden = !G.vitrinYeni() || (id || current) === 'ekDolap'; }
  function urunDurum(it) {
    var EK = window.KuyuEkonomi, has = sahipMi(it.id), on = kusOlan()[it.tur] === it.id, f = G.fiyat(it.id);
    if (on) return { metin: 'KUŞANILDI', sinif: 'sende' };
    if (has) return { metin: 'SENDE', sinif: 'sende' };
    if (it.bolgeOdul) return { metin: 'BÖLGE', sinif: 'kilit' }; // v0.99.5: bölge sonu ödülü
    if (it.etkinlik) return { metin: 'ETKİNLİK', sinif: 'kilit' };
    if (it.isik) return { metin: tx('IŞIK {n}', { n: it.isik }), sinif: 'kilit' };
    if (it.lig != null) return { metin: EK.LIG[it.lig].ad.toLocaleUpperCase('tr-TR'), sinif: 'kilit' };
    if (!G.satista(it.id)) return { metin: 'HAFTANIN ÜRÜNÜ OLUNCA', sinif: 'kilit' };
    return { metin: '<i class="ikon-ates" aria-hidden="true"></i>' + f + (f < it.fiyat ? ' <s>' + it.fiyat + '</s>' : ''), sinif: G.cuzdan().ates >= f ? 'al' : 'yetmez', fiyat: f };
  }
  // v0.97: resim nadirlik renginde mini çerçevede; köşedeki taş sayısı nadirliği renksiz de söyler (Nadir 1, Destansı 2, Efsane 3).
  // Yeni gelen ürünün köşesinde "yeni" rozeti (ürün sayfası açılınca silinir).
  var TAS = { baslangic: 0, sira: 0, nadir: 1, destansi: 2, efsane: 3 };
  function yeniRozet(id) { return '<i class="m-yeni"' + (id ? ' id="' + id + '"' : '') + ' aria-hidden="true">' + IK.svg('yeni', '', 18) + '</i>'; }
  function cerceve(it, nad) { var t = ''; for (var i = 0; i < (TAS[nad] || 0); i++) t += '<i></i>'; return '<span class="m-cerceve"><img src="' + resim(it) + '" alt="">' + (t ? '<span class="m-taslar" aria-hidden="true">' + t + '</span>' : '') + '</span>'; }
  // v0.99.15: önerilenlerde (vitrin, haftanın ürünü) türü belli eden küçük ikon: karakter, renk, baş, yüz, sırt, kanca, ip, iz, alev
  function turIkon(it) { return IK.turKucuk(it.tur); }
  function urunKart(it, ek, turGoster) {
    var EK = window.KuyuEkonomi, nad = EK.nadirlik(it), d = urunDurum(it), yeni = G.urunYeni(it.id);
    return '<button type="button" class="m-urun n-' + nad + (d.sinif === 'kilit' ? ' kilit' : '') + (yeni ? ' yeni' : '') + '" data-urun="' + it.id + '" aria-label="' + it.ad + (yeni ? ', ' + tx('yeni') : '') + ', ' + tx(EK.NADIRLIK[nad]) + ', ' + tx(d.metin.replace(/<[^>]+>/g, '')) + '">' +
      (yeni ? yeniRozet() : '') + '<span class="m-nad">' + (turGoster ? turIkon(it) : '') + tx(EK.NADIRLIK[nad]).toLocaleUpperCase(yerKod()) + '</span>' + (ek || '') + cerceve(it, nad) + '<b>' + it.ad + '</b><span class="m-fiyat ' + d.sinif + '">' + d.metin + '</span></button>';
  }
  // v0.96: Market'te kutu ve video ile kıvılcım kartları
  function marketEkstra() {
    var EK = window.KuyuEkonomi, kd = G.kutuDurum(), vd = G.videoAtesDurum();
    var kv = kd.izlenen >= kd.video ? 'Kutun hazır, aç!' : kd.izlenen ? tx('{a}/{b} video izlendi', { a: kd.izlenen, b: kd.video }) : tx('{n} video izle, aç', { n: kd.video });
    $('mKutuAlt').innerHTML = kd.kalan ? IK.svg('video') + kv + ' · ' + tx('bugün {a}/{b}', { a: kd.kalan, b: kd.gunluk }) : tx('Yarın yeni kutu');
    $('mKutu').classList.toggle('bitti', !kd.kalan); $('mKutu').setAttribute('aria-label', tx('Kutu: {kv}; bugün {n} kutu kaldı', { kv: kv, n: kd.kalan }));
    // v0.99.15: artan merdiven; basamaklar, toplanan ve sıradaki ödül görünür; bitince video açılmaz
    $('mVideoAtesBas').innerHTML = vd.kalan ? '+' + vd.odul + ' <i class="ikon-ates" aria-hidden="true"></i>' : IK.svg('tik') + vd.toplam + ' <i class="ikon-ates" aria-hidden="true"></i>';
    $('mVideoAtesAlt').textContent = vd.kalan ? tx('Video izle · toplanan {a}/{b}', { a: vd.toplanan, b: vd.toplam }) : tx('Bugünün videoları tamam · yarın yeniden');
    $('mVideoMerdiven').innerHTML = vd.merdiven.map(function (o, i) { return '<i class="' + (i < vd.izlenen ? 'alindi' : i === vd.izlenen ? 'siradaki' : '') + '">+' + o + '</i>'; }).join('');
    $('mVideoAtes').setAttribute('aria-label', vd.kalan ? tx('Video izle, +{n} ateşböceği; bugün {a}/{b} toplandı', { n: vd.odul, a: vd.toplanan, b: vd.toplam }) : tx('Bugünün videoları tamam'));
    $('mVideoAtes').classList.toggle('bitti', !vd.kalan);
    $('mKutuOlasilik').textContent = tx('Kutudan çıkabilenler: {l}. Sende olan eşya çıkarsa ateşböceğine döner.', { l: kd.olasilik.map(function (o) { return (o[0] === 'ates' ? tx('Ateşböceği ({a})', { a: kd.ates.join('–') }) : tx(EK.NADIRLIK[o[0]])) + ' ' + tx('%{n}', { n: o[1] }); }).join(' · ') });
  }
  // v0.99.77: kutu ve video kartının eylemi adlı işlevde (eski ve yeni Market aynı akışı çağırır)
  function kutuTikla() {
    var kd = G.kutuDurum(); if (!kd.kalan) { toast('Bugünkü kutular açıldı, yarın yenisi gelir', 2000); return; }
    if (kd.izlenen >= kd.video) { kutuAcMarket(); return; } // videolar izlenmiş (onaydan önce çıkılmış olabilir)
    // v0.97: her video tek başına; bitince onay, sonraki video için kart yeniden basılır
    video(function () {
      var r = G.kutuVideo(); if (!r) return null;
      if (r.hazir) return { sira: r.izlenen + '/' + r.gerek, metin: tx('Videolar tamam. Kutun hazır!'), tamam: kutuAcMarket };
      return { sira: r.izlenen + '/' + r.gerek, metin: tx('Video izlendi. Kutu için {n} video daha; sıradakine Kutu kartından bas.', { n: r.gerek - r.izlenen }), tamam: renderMarket };
    });
  }
  $('mKutu').addEventListener('click', kutuTikla);
  function kutuAcMarket() { var r = G.kutuAc(); if (r) kutuGoster(r, 'Kutu'); else renderMarket(); }
  // acId: ürün sayfasından ("n eksik" altındaki video) açıldıysa ödülden sonra sayfa yeniden açılır
  function vatesTikla(acId) {
    if (!G.videoAtesDurum().kalan) { toast(tx('Bugünün videoları tamam · yarın yeniden'), 2000); return; } // son basamaktan sonra video açılmaz
    if (acId) urunKapat(true);
    video(function () { var n = G.videoAtesAl(); if (n) { if (!his() && G.sfx) G.sfx.firefly(); toast(tx('+{n} ateşböceği', { n: n }), 0, acId ? 'cevap' : 'bekle'); } renderMarket(); if (acId) urunAc(acId); if (n && his()) his().olay('odul', { ates: n, el: acId ? null : $('mVideoAtes') }); });
  }
  $('mVideoAtes').addEventListener('click', function () { vatesTikla(); });
  function renderMarket() {
    if (YENI) { m3Render(); return; } // v0.99.77: yeni Market (eskisi ?eski=1)
    var EK = window.KuyuEkonomi, T = G.tahtalar();
    marketEkstra();
    $('dolapBakiye').textContent = G.cuzdan().ates;
    // haftanın ürünü
    var hu = EK.item(G.haftaUrun());
    $('mHaftalik').hidden = !hu;
    if (hu) {
      var dh = urunDurum(hu);
      $('mHaftalik').className = 'm-haftalik n-' + EK.nadirlik(hu); $('mHaftalik').dataset.urun = hu.id;
      $('mHaftalikImg').src = resim(hu); $('mHaftalikAd').innerHTML = turIkon(hu) + '<span>' + hu.ad + '</span>'; $('mHaftalikAd').title = tx(EK.TURLER[hu.tur]);
      $('mHaftalikSure').innerHTML = IK.svg('saat') + zm(T.haftaKalan);
      $('mHaftalikFiyat').innerHTML = dh.metin; $('mHaftalikFiyat').className = 'm-fiyat ' + dh.sinif;
      $('mHaftalikYeni').hidden = !G.urunYeni(hu.id); $('mHaftalikYeni').innerHTML = IK.svg('yeni'); // v0.97: yeni rozeti
    }
    // günlük vitrin: indirimli ürünün üstünde video şeridi
    var v = G.vitrin();
    $('mVitrinSure').innerHTML = IK.svg('saat') + zm(T.gunKalan);
    $('mVitrinYeni').hidden = !G.yeniVar('vitrin'); $('mVitrinYeni').innerHTML = IK.svg('yeni'); // başlık: vitrinde görülmemiş yeni ürün varsa
    $('mVitrin').innerHTML = v.urunler.map(function (id) {
      var it = EK.item(id), ind = id === v.indirimli && !sahipMi(id);
      return urunKart(it, ind ? '<span class="m-serit">' + (G.vitrinIndirimde(id) ? '%50 İNDİRİM' : IK.svg('video') + tx('%{n}', { n: 50 })) + '</span>' : '', true);
    }).join('');
    // kategoriler
    var mTurler = EK.satilikTurler ? EK.satilikTurler() : Object.keys(EK.TURLER); // v0.99.60: satılık eşyası olmayan tür (Çerçeve, Rozet) Market'te yok
    if (mTurler.indexOf(dolapTur) < 0) dolapTur = 'karakter';
    $('mSekmeler').innerHTML = mTurler.map(function (t) { var y = G.sekmeYeni(t); return '<button type="button" role="tab" data-mtur="' + t + '" aria-selected="' + (t === dolapTur) + '"' + (y ? ' class="yeni" aria-label="' + tx('{t}, yeni ürün var', { t: tx(EK.TURLER[t]) }) + '"' : '') + '>' + EK.TURLER[t] + (y ? yeniRozet() : '') + '</button>'; }).join('');
    var NS = { baslangic: 0, sira: 1, nadir: 2, destansi: 3, efsane: 4 };
    $('mIzgara').innerHTML = EK.KATALOG.filter(function (it) { return it.tur === dolapTur && it.fiyat !== 0 && !it.sezon && !it.yaris; }) // v0.99.60: sezon görünümleri Market'te yok (Koleksiyon'da)
      .sort(function (a, b) { return (sahipMi(a.id) - sahipMi(b.id)) || (NS[EK.nadirlik(a)] - NS[EK.nadirlik(b)]) || ((a.fiyat || 0) - (b.fiyat || 0)); })
      .map(function (it) { return urunKart(it); }).join('');
  }
  // ürün kartı (katman)
  function urunAc(id) {
    var EK = window.KuyuEkonomi, it = EK.item(id); if (!it) return;
    urunId = id;
    if (G.urunYeni(id)) { G.urunGordu(id); if (current === 'ekDolap') renderMarket(); else marketNoktaYaz(); } // v0.97: ürünü görmek bütün rozetlerini siler
    var nad = EK.nadirlik(it), d = urunDurum(it), has = sahipMi(id), on = kusOlan()[it.tur] === id, v = G.vitrin();
    // v0.99.54: bölge sonu ödülünde nadirlik yerine "Bölge ödülü" (fiyatsız eşya "Sıradan" görünüyordu)
    $('urunAd').textContent = it.ad;
    $('urunNadir').textContent = (it.bolgeOdul ? tx('Bölge ödülü') : tx(EK.NADIRLIK[nad])) + ' · ' + tx(EK.TURLER[it.tur]); $('urunNadir').className = 'n-yazi n-' + nad;
    var not = it.tur === 'karakter' ? 'Aynı boyut ve hız, yalnız görünüş.' : '';
    if (it.etkinlik) not = tx('{e} olarak açılır; Market\'te satılmaz.', { e: tx(it.etkinlik) });
    else if (it.isik) not = tx('Kuyunun ışığı {n}. seviyeye gelince kendiliğinden açılır.', { n: it.isik });
    else if (it.lig != null) not = tx('Haftalık Kuyu\'da {lig} ligine ulaşınca açılır.', { lig: tx(EK.LIG[it.lig].ad) });
    else if (!has && !G.satista(id)) not = 'Efsane: yalnız haftanın ürünü olduğu hafta satılır.';
    else if (id === v.indirimli && !has) not = G.vitrinIndirimde(id) ? 'Bugün vitrinde %50 indirimli.' : 'Bugünün vitrin indirimi: video izlersen %50.';
    $('urunNot').textContent = not;
    var al = $('urunAl');
    al.disabled = false;
    if (on) { al.textContent = 'KUŞANILDI'; al.disabled = true; }
    else if (has) al.textContent = 'GİY';
    else if (d.sinif === 'kilit') { al.textContent = 'Satılmaz'; al.disabled = true; }
    else if (d.sinif === 'yetmez') { al.innerHTML = (d.fiyat - G.cuzdan().ates) + ' eksik'; al.disabled = true; }
    else al.innerHTML = 'AL · <i class="ikon-ates" aria-hidden="true"></i>' + d.fiyat;
    $('urunVideo').hidden = !(id === v.indirimli && !has && !G.vitrinIndirimde(id));
    clearTimeout(urunKapTimer);
    var uk = $('urunKatman'), uAc = function () { uk.classList.remove('kapaniyor'); $('urunSayfa').style.transition = ''; $('urunSayfa').style.transform = ''; uk.hidden = false; };
    if (uk.hidden || uk.classList.contains('kapaniyor')) pencereSur(uk, uAc); else uAc();
    if (YENI) urunAc3(it, d, has, on);
    if (takim()) takim().sayfa('urun', { it: it, d: d, has: has, on: on }); // v0.99.157, yalnız ?takim=1
    urunOnizle();
    urunBasOdak(); // v0.99.104 (Görev 33, Fable): odak ürün adında (tabindex −1), hiçbir düğme seçili görünmez; Tab ile ilk düğme gelir
  }
  function urunBasOdak() { var h = $('urunAd'); if (!h.hasAttribute('tabindex')) h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
  // v0.84: alttan açılan sayfa aşağı kayarak kapanır (hemen = true: animasyonsuz, ör. sekme değişince)
  var urunKapTimer = 0;
  function urunKapat(hemen) {
    var k = $('urunKatman');
    cancelAnimationFrame(urunRaf); urunId = null; clearTimeout(urunKapTimer);
    if (k.hidden) return; if (takim()) takim().kapandi(k);
    if (hemen === true || reduceMotion) { k.hidden = true; k.classList.remove('kapaniyor'); return; }
    pencereSur(k, function () { k.classList.add('kapaniyor'); });
    urunKapTimer = setTimeout(function () { k.hidden = true; k.classList.remove('kapaniyor'); $('urunSayfa').style.transform = ''; }, gecisMs(220));
  }
  // aşağı çekerek kapatma: düğmeler dışında bir yerden tutulur; 90 px'ten fazla çekilirse kapanır, azsa geri yerine oturur
  var surukle = null;
  $('urunSayfa').addEventListener('pointerdown', function (e) {
    if (e.target.closest('button') || takim()) return; // askıdaki pencere çekilmez
    surukle = { y: e.clientY, dy: 0 }; this.setPointerCapture(e.pointerId); this.style.transition = 'none';
  });
  $('urunSayfa').addEventListener('pointermove', function (e) {
    if (!surukle) return;
    surukle.dy = Math.max(0, e.clientY - surukle.y);
    this.style.transform = surukle.dy ? 'translateY(' + surukle.dy + 'px)' : '';
  });
  function surukBitti() {
    if (!surukle) return;
    var dy = surukle.dy, s = $('urunSayfa'); surukle = null;
    if (dy > 90) { urunKapat(); return; }
    s.style.transition = 'transform .2s cubic-bezier(.3, 1.3, .5, 1)'; s.style.transform = '';
  }
  $('urunSayfa').addEventListener('pointerup', surukBitti);
  $('urunSayfa').addEventListener('pointercancel', surukBitti);
  // çıkartma kartı savrulur; kutla: üstüne ateşböceği parçacıkları da yükselir (satın alma ve giyme başarısı)
  function salla(el) {
    if (!el) return;
    var h = el.id === 'mHaftalik' ? el.parentNode : el; // haftanın ürünü askısıyla birlikte savrulur
    h.classList.remove('savrul'); void h.offsetWidth; h.classList.add('savrul');
    setTimeout(function () { h.classList.remove('savrul'); }, 650);
  }
  function kutla(el) {
    if (!el) return;
    salla(el);
    if (his()) his().nabiz(el); else bocekUcur(el);
  }
  function bocekUcur(el) { // ateşböceği parçacıkları yükselir (büyüme yok)
    if (!el || reduceMotion) return;
    for (var i = 0; i < 8; i++) {
      var p = document.createElement('i'), a = -Math.PI / 2 + (i - 3.5) * 0.34, d = 38 + (i % 3) * 14;
      p.className = 'bocek-parca'; p.setAttribute('aria-hidden', 'true');
      p.style.setProperty('--dx', (Math.cos(a) * d).toFixed(1) + 'px'); p.style.setProperty('--dy', (Math.sin(a) * d - 12).toFixed(1) + 'px');
      el.appendChild(p);
      setTimeout(function (n) { n.remove(); }, 950, p);
    }
  }
  function marketKutla(id) {
    setTimeout(function () { document.querySelectorAll('#ekDolap [data-urun="' + id + '"]').forEach(kutla); }, 180);
  }
  function urunOnizle() {
    var cv = $('urunOnizleme'), dpr = ekranOrani(), w = cv.clientWidth || 300, h = window.innerHeight <= 700 ? (takim() || CILA ? 160 : 150) : takim() ? 220 : CILA ? 190 : 180; // v0.84: sayfa küçük ekrana sığsın
    cv.width = w * dpr; cv.height = h * dpr; cv.style.height = h + 'px';
    var c = cv.getContext('2d');
    cancelAnimationFrame(urunRaf);
    (function tick(now) {
      var it = urunId && window.KuyuEkonomi.item(urunId); if (!it) return;
      var ek = {}; ek[it.tur] = it.id;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (YENI) urunOnizle3(c, w, h, now, G.gorunumIle(ek), it); else onizlemeCiz(c, w, h, now, G.gorunumIle(ek), it.tur === 'alev', '#1c1838', 1.3);
      urunRaf = requestAnimationFrame(tick);
    })(performance.now());
  }
  // v0.99.80: ürün sayfası önizlemesi Koleksiyon sahnesinin çizimiyle (asiliCira), panele sığan en büyük boyda. Büyüme animasyonu yok
  function urunOnizle3(c, w, h, now, L, it) {
    var A5 = !!takim(), alt = (A5 || CILA) && it.tur === 'karakter' ? 1.75 : 1.25; // askıda: Kibrit ve Mum'un gövdesi alt kenarda kesilmesin
    var t = now / 1000, iz = it.tur === 'iz', ay = CILA ? 31 : 14, r = Math.max(18, Math.min((h - 29 - ay) / (alt + 2.05), w * 0.2)); // CILA: halkanın üstündeki kanca da görünsün
    var cy = h - 8 - r * alt, Y = { ax: w / 2, ay: ay, ip: Math.max(r * 1.4, cy - ay), r: r };
    c.fillStyle = CILA ? '#0a080e' : '#1c1838'; c.fillRect(0, 0, w, h); // v0.99.139: Fener'de Koleksiyon'un zemini (css/cila.css #ekKoleksiyon)
    if (CILA) cKoni(c, w / 2, w * 0.1, w * 0.35, h, '255,222,170', 0.066);
    else { c.fillStyle = 'rgba(255,222,170,.055)'; c.beginPath(); c.moveTo(w * 0.4, 0); c.lineTo(w * 0.6, 0); c.lineTo(w * 0.85, h); c.lineTo(w * 0.15, h); c.closePath(); c.fill(); }
    if (A5 && (it.tur === 'cerceve' || it.tur === 'rozet')) { susOnizle(c, w, h, now, it, true, true); return; } // profil süsü kahramanın üstünde görünmez: Koleksiyon'daki çizimi
    var genlik = reduceMotion ? 0 : iz ? 0.42 : 0.06, aci = genlik * Math.sin(t * (iz ? 1.7 : 1.9));
    asiliCira(c, Y, aci, L, now, { iz: iz && !reduceMotion, genlik: genlik, izHiz: 1.7, alev: it.tur === 'alev', bak: { x: Math.sin(t * 0.8) * 0.5, y: -0.3 } });
  }
  // v0.99.77: çift dokunma koruması (ikinci dokunuş aynı alımı ya da kuşanmayı yeniden tetiklemez)
  var alKilit = 0;
  $('urunAl').addEventListener('click', function () {
    var it = window.KuyuEkonomi.item(urunId); if (!it) return;
    var simdi = Date.now(); if (simdi - alKilit < 700) return; alKilit = simdi;
    if (sahipMi(it.id)) { G.kusan(it.id); if (his()) his().olay('kusan'); resimBellek = {}; toast(tx('{ad} kuşanıldı', { ad: tx(it.ad) }), 1600); urunKapat(); renderMarket(); marketKutla(it.id); return; }
    var r = G.satinAl(it.id);
    if (r.ok && YENI) { resimBellek = {}; if (his()) his().olay('satin'); else if (G.sfx) G.sfx.won(); renderMarket(); urunBasari(it); return; } // sayfa açık kalır: "Alındı ve kuşanıldı"
    if (r.ok) { resimBellek = {}; if (G.sfx) G.sfx.won(); toast(tx('{ad} alındı ve kuşanıldı', { ad: tx(it.ad) })); urunKapat(); renderMarket(); marketKutla(it.id); return; }
    if (r.neden === 'yetersiz') toast(tx('{n} ateşböceği eksik. Bölümlerde ateşböceği topla; Günlük ve Haftalık Kuyu, görev ve günlük giriş de ateşböceği verir.', { n: r.eksik }));
    urunAc(it.id);
  });
  $('urunVideo').addEventListener('click', function () {
    var id = urunId; $('urunKatman').hidden = true; if (takim()) takim().kapandi($('urunKatman')); cancelAnimationFrame(urunRaf);
    video(function () { G.vitrinVideo(); toast('Bugün %50 indirimli', 1600, 'cevap'); renderMarket(); urunAc(id); });
  });
  $('urunKapat').addEventListener('click', urunKapat);
  $('urunKatman').addEventListener('click', function (e) { if (e.target === $('urunKatman')) urunKapat(); });
  $('urunKatman').addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); urunKapat(); } });
  $('mSekmeler').addEventListener('click', function (e) { var b = e.target.closest('[data-mtur]'); if (!b) return; dolapTur = b.dataset.mtur; if (G.sekmeYeni(dolapTur)) G.sekmeGordu(dolapTur); renderMarket(); }); // v0.97: sekmeye dokunmak sekme rozetini siler
  ['mVitrin', 'mIzgara'].forEach(function (k) { $(k).addEventListener('click', function (e) { var b = e.target.closest('[data-urun]'); if (b) { salla(b); urunAc(b.dataset.urun); } }); });
  $('mHaftalik').addEventListener('click', function () { if ($('mHaftalik').dataset.urun) { salla($('mHaftalik')); urunAc($('mHaftalik').dataset.urun); } });
  // Önizleme (Market ve Koleksiyon, v0.76): halkada sallanan kahraman; L görünüm, alevGoster alev basamaklarını döndürür
  function onizlemeCiz(c, w, h, now, L, alevGoster, zemin, olcek) {
      var t = now / 1000;
      c.fillStyle = zemin || '#121b1a'; c.fillRect(0, 0, w, h);
      var cx = w / 2, ringY = 26, rope = h * 0.52, r = h * 0.107 * (olcek || 1);
      var ang = Math.sin(t * 1.7) * 0.5, hx = cx + Math.sin(ang) * rope, hy = ringY + Math.cos(ang) * rope;
      // iz: sallanmanın gerisinde kalan kısa çizgi
      var izc = L.iz === 'atki' ? G.renk(L.atki, now) : G.renk(L.iz, now);
      c.strokeStyle = izc; c.lineCap = 'round';
      for (var i = 1; i < 7; i++) {
        var a2 = Math.sin((t - i * 0.05) * 1.7) * 0.5, a1 = Math.sin((t - (i - 1) * 0.05) * 1.7) * 0.5;
        c.lineWidth = 9 - i * 1.1; c.globalAlpha = 1 - i * 0.12;
        c.beginPath(); c.moveTo(cx + Math.sin(a1) * rope, ringY + Math.cos(a1) * rope + 5); c.lineTo(cx + Math.sin(a2) * rope, ringY + Math.cos(a2) * rope + 5); c.stroke();
      }
      c.globalAlpha = 1;
      c.lineWidth = 3; c.strokeStyle = '#d08a45'; c.beginPath(); c.arc(cx, ringY, 9, 0, 6.29); c.stroke();
      c.strokeStyle = G.renk(L.ip, now); c.lineWidth = 2.5; c.beginPath(); c.moveTo(cx, ringY); c.lineTo(hx, hy - r * 0.2); c.stroke();
      c.save(); c.translate(cx, ringY - 13); c.scale(1.7, 1.7); G.kancaCiz(c, L.kanca, null, -Math.PI / 2); c.restore();
      // alev sekmesinde (ya da alev önizlenirken) Çıra alevli görünür; basamaklar sırayla döner
      if (alevGoster) G.alevCiz(c, hx, hy, r, now, 1 + Math.floor(t / 1.6) % 3, L.alev, L.alev2);
      hero(c, hx, hy, r, { x: Math.sin(t * 0.8) * 0.6, y: -0.5 }, null, L);
  }
  // ---------- v0.99.77 · Görsel dil Aşama 3: Market B (docs/gorsel-dil/tur4/rapor.md, sistem.md §14) ----------
  // Yeni görünüşte Market yeniden çizilir: üst satır (başlık, ateşböceği ve altın hapı), haftanın ürünü (ipte asılı Çıra),
  // günlük vitrin ve raflar iki sütun, kutu ve video kartları yan yana, olasılık kutusu, yapışık raf sekmeleri. İşlevler ve
  // G.* çağrıları aynı, yalnız görünüş ve yazı. Nadirlik renk + biçim + yazı (renk körlüğünde biçim yeter). ?eski=1: eski Market.
  var ND_YOL = {
    baslangic: '<circle class="nds" cx="8" cy="8" r="5.4"/>', sira: '<circle class="nds" cx="8" cy="8" r="5.6"/>',
    nadir: '<path class="nds" d="M8 1.4L14.6 8 8 14.6 1.4 8z"/>', destansi: '<path class="nds" d="M8 1.2l5.9 3.4v6.8L8 14.8l-5.9-3.4V4.6z"/>',
    efsane: '<path class="nds" d="M8 1.2L9.88 6.01 15.04 6.31 11.04 9.59 12.35 14.59 8 11.8 3.65 14.59 4.96 9.59.96 6.31 6.12 6.01z"/>',
    bolge: '<path class="nds" d="M3.4 14.6V1.8h9.8l-2.4 3.4 2.4 3.4H3.4"/>'
  };
  function ndOf(it) { return it.bolgeOdul ? 'bolge' : it.fiyat === 0 ? 'baslangic' : window.KuyuEkonomi.nadirlik(it); }
  function ndSvg(n) { return '<svg viewBox="0 0 16 16" aria-hidden="true">' + (ND_YOL[n] || ND_YOL.sira) + '</svg>'; }
  function ndAd(it) { var n = ndOf(it); return n === 'bolge' ? tx('Bölge ödülü') : tx(window.KuyuEkonomi.NADIRLIK[n]); }
  function ndRozet(it, cls) { var n = ndOf(it); return '<span class="nd nd-' + n + (cls ? ' ' + cls : '') + '">' + ndSvg(n) + ndAd(it).toLocaleUpperCase(yerKod()) + '</span>'; }
  function turAd(t) { return tx(window.KuyuEkonomi.TURLER[t]); }
  // tür ikonları: seçili sekmede E (konturlu dolu), edilgen D (tek çizgi, currentColor)
  function turIk(t) { return IK.tur(t); }
  function ikE(ad, boy) { return IK.e(ad, boy || 24) || IK.svg(ad); }
  // ürünün Market'teki durumu (urunDurum'un yeni görünüşü): fiyat hapı, kilit hapı ya da sende
  function durum3(it) {
    var EK = window.KuyuEkonomi, sv = save(), has = sahipMi(it.id), on = kusOlan()[it.tur] === it.id, f = G.fiyat(it.id);
    function kilit(m) { return { kilit: true, metin: m, hap: '<span class="fy kilit">' + ikE('kilit', 18) + m + '</span>' }; }
    if (on) return { sahip: true, on: true, metin: tx('kuşanıldı'), hap: '<span class="fy sende">' + ikE('tik', 18) + tx('KUŞANILDI') + '</span>' };
    if (has) return { sahip: true, metin: tx('sende'), hap: '<span class="fy sende">' + tx('SENDE') + '</span>' };
    if (it.bolgeOdul) return kilit(tx('BÖLGE'));
    if (it.sezon) return kilit(tx('SEZON'));
    if (it.etkinlik) return kilit(tx('ETKİNLİK'));
    if (it.isik) return kilit(tx('IŞIK {n}', { n: it.isik }));
    if (it.lig != null) return kilit(tx(EK.LIG[it.lig].ad).toLocaleUpperCase(yerKod()));
    if (!G.satista(it.id)) return kilit(tx('HAFTASI GELİNCE'));
    var yet = G.cuzdan().ates >= f;
    return { fiyat: f, yet: yet, metin: tx('{n} ateşböceği', { n: f }), hap: '<span class="fy' + (yet ? '' : ' yetmez') + '">' + ikE('ates', 22) + f + (f < it.fiyat ? '<s>' + it.fiyat + '</s>' : '') + '</span>' };
  }
  function urunKart3(it, ind) {
    var st = durum3(it), n = ndOf(it), yeni = G.urunYeni(it.id);
    var serit = ind && !st.sahip ? '<span class="m3-serit">' + (G.vitrinIndirimde(it.id) ? tx('%50 İNDİRİM') : ikE('video', 22) + tx('%{n}', { n: 50 })) + '</span>' : '';
    var aria = it.ad + (yeni ? ', ' + tx('yeni') : '') + ', ' + ndAd(it) + ', ' + turAd(it.tur) + ', ' + st.metin;
    return '<button type="button" class="g-kart m3-urun' + (st.sahip ? ' sahip' : '') + (st.kilit ? ' kilitli' : '') + '" data-urun="' + it.id + '" aria-label="' + aria.replace(/"/g, '&quot;') + '">' +
      (yeni ? '<i class="g-rozet-nokta m3-yeni" aria-hidden="true"></i>' : '') + serit +
      '<span class="m3-res n-' + n + '">' + kartResim(it) + (CILA ? '</span>' + ndRozet(it, 'nd-sat') : ndRozet(it, 'hap-ic') + '</span>') +
      '<span class="m3-ad">' + it.ad + '</span><span class="m3-tur">' + turAd(it.tur) + '</span>' + st.hap + '</button>';
  }
  function kutuKart3() {
    var kd = G.kutuDurum(), kv = kd.izlenen >= kd.video ? tx('Kutun hazır, aç!') : kd.izlenen ? tx('{a}/{b} video izlendi', { a: kd.izlenen, b: kd.video }) : tx('{n} video izle, aç', { n: kd.video });
    var pip = ''; for (var i = 0; i < kd.video; i++) pip += '<i class="' + (i < kd.izlenen ? 'ok' : '') + '"></i>';
    var aria = kd.kalan ? tx('Kutu: {kv}; bugün {n} kutu kaldı', { kv: kv, n: kd.kalan }) : tx('Kutu') + ': ' + tx('Yarın yeni kutu');
    return '<button type="button" id="mKutu" class="g-kart m3-ek m3-kutu' + (kd.kalan ? '' : ' bitti') + '" data-eylem="kutu" aria-label="' + aria + '"><span class="m3-ek-ik">' + ikE('hediye', 48) + '</span><span class="m3-ek-bilgi"><b>' + tx('Kutu') + '</b><small>' + (kd.kalan ? kv : tx('Yarın yeni kutu')) + '</small>' +
      (kd.kalan ? '<span class="m3-pip kutu-pip" aria-hidden="true">' + pip + '</span><small>' + tx('bugün {a}/{b}', { a: kd.kalan, b: kd.gunluk }) + '</small>' : '') + '</span></button>';
  }
  function vatesKart3() {
    var vd = G.videoAtesDurum();
    var pip = vd.merdiven.map(function (o, i) { return '<i class="' + (i < vd.izlenen ? 'ok' : i === vd.izlenen ? 'sira-bu' : '') + '">+' + o + '</i>'; }).join('');
    var bas = vd.kalan ? tx('+{n} ateşböceği', { n: vd.odul }) : tx('Bugünün videoları tamam');
    var aria = vd.kalan ? tx('Video izle, +{n} ateşböceği; bugün {a}/{b} toplandı', { n: vd.odul, a: vd.toplanan, b: vd.toplam }) : tx('Bugünün videoları tamam');
    return '<button type="button" id="mVideoAtes" class="g-kart m3-ek m3-vates' + (vd.kalan ? '' : ' bitti') + '" data-eylem="vates" aria-label="' + aria + '"><span class="m3-ek-ik">' + ikE('video', 48) + '</span><span class="m3-ek-bilgi"><b>' + bas + '</b><small>' +
      (vd.kalan ? tx('Video izle · toplanan {a}/{b}', { a: vd.toplanan, b: vd.toplam }) : tx('yarın yeniden')) + '</small><span class="m3-pip" aria-hidden="true">' + pip + '</span></span></button>';
  }
  // Görev 98: uzun metinler sayfada durmaz; başlıktaki bilgi düğmesi aynı metni küçük pencerede açar (kutunun olasılıkları tek dokunuşta: mağaza kuralı)
  function bilgiDug(k, ad) { return '<button type="button" class="m3-bil" data-bilgi="' + k + '" aria-haspopup="dialog" aria-label="' + ad + '">' + IK.al('bilgi') + '</button>'; }
  function bilgiAc(k) {
    $('bilgiBaslik').textContent = tx(k === 'kutu' ? 'Kutunun olasılıkları' : 'Raflar');
    $('bilgiIc').innerHTML = k === 'kutu' ? olasilik3() : '<p class="pano-bilgi">' + tx('Hepsi yalnızca görünüş; güçlendirme satılmaz. Kutunun olasılıkları Kutu\'nun bilgi düğmesinde yazar.') + '</p><p class="pano-bilgi">' + tx('Ateşböceği bölümlerden, Günlük ve Haftalık Kuyu\'dan, görevlerden ve günlük girişten gelir.') + '</p><p class="pano-bilgi">' + tx('Efsane ürünler yalnız haftanın ürünü oldukları hafta satılır; "Işık", lig ve etkinlik ürünleri satılmaz.') + '</p>';
    pencereAc('bilgiKatman'); $('bilgiTamam').focus({ preventScroll: true });
  }
  $('bilgiTamam').addEventListener('click', function () { pencereKapat('bilgiKatman'); });
  $('bilgiKatman').addEventListener('click', function (e) { if (e.target === this) pencereKapat('bilgiKatman'); });
  function olasilik3() {
    var EK = window.KuyuEkonomi, kd = G.kutuDurum();
    return '<div class="m3-olas"><div class="m3-ol-sira">' + kd.olasilik.map(function (o) {
      return o[0] === 'ates' ? '<span class="m3-ol">' + ikE('ates', 16) + tx('Ateşböceği') + ' ' + tx('%{n}', { n: o[1] }) + ' (' + kd.ates.join('–') + ')</span>' :
        '<span class="m3-ol"><span class="nd nd-' + o[0] + '">' + ndSvg(o[0]) + '</span>' + tx(EK.NADIRLIK[o[0]]) + ' ' + tx('%{n}', { n: o[1] }) + '</span>';
    }).join('') + '</div><p>' + tx('Sende olan eşya çıkarsa ateşböceğine döner.') + '</p></div>';
  }
  var m3Raf = 0, m3Cv = null;
  // Görev 98: tür sekmeleri. Devamı olan kenar solar (.sol, .sag); seçilen sekme ortaya kayar, iki yanındaki sekme de görünür
  function cipKenar(b) { b.classList.toggle('sol', b.scrollLeft > 3); b.classList.toggle('sag', b.scrollLeft + b.clientWidth < b.scrollWidth - 3); }
  function cipGor(b, x) {
    if (!b || !b.clientWidth) return; if (x != null) b.scrollLeft = x;
    var s = b.querySelector('[aria-selected="true"]'); if (s) { var h = Math.max(0, Math.min(b.scrollWidth - b.clientWidth, s.offsetLeft - b.offsetLeft - (b.clientWidth - s.offsetWidth) / 2)); if (Math.abs(h - b.scrollLeft) > 2) b.scrollTo({ left: h, behavior: reduceMotion || x == null ? 'auto' : 'smooth' }); }
    cipKenar(b);
  }
  if (CILA) document.addEventListener('scroll', function (e) { var b = e.target; if (b.classList && b.classList.contains('m3-yatay')) cipKenar(b); }, true);
  if (CILA) window.addEventListener('resize', function () { [].forEach.call(document.querySelectorAll('.m3-yatay[role=tablist]'), cipKenar); });
  function m3Render() {
    var EK = window.KuyuEkonomi, Tb = G.tahtalar(), kay = $('m3Kay'), y = kay ? kay.scrollTop : 0;
    $('dolapBakiye').textContent = G.cuzdan().ates;
    var A = G.altin ? G.altin() : null; if ($('m3Altin')) { $('m3Altin').textContent = A ? A.bakiye : 0; $('m3AltinHap').hidden = !A; }
    var hu = EK.item(G.haftaUrun()), h = '';
    if (hu) {
      var hs = durum3(hu), hy = !hs.sahip && G.urunYeni(hu.id), hn = ndOf(hu);
      h += '<button type="button" class="g-kart m3-hafta" data-urun="' + hu.id + '" aria-label="' + (tx('HAFTANIN ÜRÜNÜ') + ', ' + hu.ad + ', ' + ndAd(hu) + ', ' + hs.metin).replace(/"/g, '&quot;') + '">' + (hy ? '<i class="g-rozet-nokta m3-yeni" aria-hidden="true"></i>' : '') +
        '<span class="m3-res n-' + hn + '"><canvas id="m3HaftaCv" aria-hidden="true"></canvas></span><span class="mh-bilgi"><span class="mh-ust">' + tx('HAFTANIN ÜRÜNÜ') + '</span><span class="mh-sure">' + ikE('saat', 16) + zm(Tb.haftaKalan) + '</span>' +
        '<b class="mh-ad">' + hu.ad + '</b><span class="mh-nd">' + ndRozet(hu) + '<span class="m3-tur">· ' + turAd(hu.tur) + '</span></span>' + (hn === 'efsane' ? '<span class="mh-not">' + tx('Efsane: yalnız bu hafta satılır') + '</span>' : '') + hs.hap + '</span></button>';
    }
    var v = G.vitrin(), hepsi = v.urunler.every(function (id) { return sahipMi(id); });
    h += '<div class="m3-bas"><h3>' + tx('Günlük vitrin') + (G.yeniVar('vitrin') ? '<i class="g-rozet-nokta" aria-label="' + tx('yeni') + '"></i>' : '') + '</h3><small>' + ikE('saat', 16) + tx('{s} sonra yenilenir', { s: zm(Tb.gunKalan) }) + '</small></div>';
    if (hepsi) h += '<p class="m3-bos">' + tx('Bugünün vitrini sende. Yarın yenisi gelir.') + '</p>';
    h += '<div class="m3-izgara">' + v.urunler.map(function (id) { return urunKart3(EK.item(id), id === v.indirimli); }).join('') + '</div>';
    h += '<div class="m3-bas"><h3>' + tx('Video ile') + '</h3><small>' + tx('yalnız sen seçersen') + '</small></div><div class="m3-ekler">' + (CILA ? '<div class="m3-kutu-sar">' + kutuKart3() + bilgiDug('kutu', tx('Kutunun olasılıkları')) + '</div>' : kutuKart3()) + vatesKart3() + '</div>' + (CILA ? '' : olasilik3());
    var turler = EK.satilikTurler ? EK.satilikTurler() : Object.keys(EK.TURLER);
    if (turler.indexOf(dolapTur) < 0) dolapTur = 'karakter';
    h += '<div class="m3-bas"><h3>' + tx('Raflar') + (CILA ? bilgiDug('raf', tx('Raflar hakkında')) + '</h3></div>' : '</h3><small>' + tx('Dokun, önizle, al') + '</small></div>');
    h += '<div class="m3-cip-bar"><div class="m3-yatay" role="tablist" aria-label="' + tx('Market bölümü') + '">' + turler.map(function (t) {
      var y2 = G.sekmeYeni(t);
      return '<button type="button" class="m3-cip" role="tab" data-mtur="' + t + '" aria-selected="' + (t === dolapTur) + '"' + (y2 ? ' aria-label="' + tx('{t}, yeni ürün var', { t: turAd(t) }) + '"' : '') + '>' + turIk(t) + '<span>' + turAd(t) + '</span>' + (y2 ? '<i class="g-rozet-nokta" aria-hidden="true"></i>' : '') + '</button>';
    }).join('') + '</div></div>';
    var NS = { baslangic: 0, sira: 1, nadir: 2, destansi: 3, efsane: 4 };
    h += '<div class="m3-izgara">' + EK.KATALOG.filter(function (it) { return it.tur === dolapTur && it.fiyat !== 0 && !it.sezon && !it.yaris; })
      .sort(function (a, b) { return (sahipMi(a.id) - sahipMi(b.id)) || (NS[EK.nadirlik(a)] - NS[EK.nadirlik(b)]) || ((a.fiyat || 0) - (b.fiyat || 0)); })
      .map(function (it) { return urunKart3(it, false); }).join('') + '</div>';
    if (!CILA) h += '<p class="m3-not">' + tx('Hepsi yalnızca görünüş; güçlendirme satılmaz; kutunun olasılıkları üstünde yazar. Ateşböceği bölümlerden, Günlük ve Haftalık Kuyu\'dan, görevlerden ve günlük girişten gelir. Efsane ürünler yalnız haftanın ürünü oldukları hafta satılır; "Işık", lig ve etkinlik ürünleri satılmaz.') + '</p>';
    var cb = CILA && $('m3Ic').querySelector('.m3-yatay'), cx = cb ? cb.scrollLeft : 0;
    $('m3Ic').innerHTML = h;
    kay.scrollTop = y; kartResimleri('m3Ic'); if (CILA) cipGor($('m3Ic').querySelector('.m3-yatay'), cx);
    m3Cv = $('m3HaftaCv'); m3Baslat();
    kilitleriUygula(); // kutunun kademeli açılış kilidi (mKutu) yeniden çizilen kartta da
  }
  // haftanın ürünü: ipte asılı Çıra o ürünle (yalnız Market açıkken çizilir)
  function m3Baslat() {
    cancelAnimationFrame(m3Raf);
    (function tick(now) {
      if (current !== 'ekDolap' || !m3Cv || !m3Cv.isConnected) { m3Raf = 0; return; }
      var hu = window.KuyuEkonomi.item(G.haftaUrun());
      if (hu && m3Cv.clientWidth) {
        var f = fitCanvas(m3Cv), ek = CILA ? sadeEk(hu) : {}; ek[hu.tur] = hu.id;
        var L = G.gorunumIle(ek), t = now / 1000, r = Math.min(f.w * 0.27, f.h * 0.2), ax = f.w / 2, ay = Math.max(14, r * 0.55), ip = f.h - ay - r * 1.55;
        var ang = reduceMotion ? 0 : Math.sin(t * 1.3) * 0.1, x = ax + Math.sin(ang) * (ip + r * 0.2), yy = ay + Math.cos(ang) * (ip + r * 0.2);
        f.ctx.clearRect(0, 0, f.w, f.h);
        if (hu.tur === 'alev') G.alevCiz(f.ctx, x, yy, r, now, 1 + Math.floor(t / 1.6) % 3, L.alev, L.alev2);
        ring(f.ctx, ax, ay, Math.max(5, r * 0.2));
        f.ctx.strokeStyle = G.renk(L.ip, now); f.ctx.lineWidth = Math.max(2, r * 0.07); f.ctx.lineCap = 'round';
        f.ctx.beginPath(); f.ctx.moveTo(ax, ay + 3); f.ctx.lineTo(x, yy - r * 0.9); f.ctx.stroke();
        hero(f.ctx, x, yy, r, { x: Math.sin(t * 0.8) * 0.5, y: -0.4 }, null, L);
      }
      m3Raf = requestAnimationFrame(tick);
    })(performance.now());
  }
  function m3Kur() {
    var D = $('ekDolap');
    D.classList.remove('askida'); D.classList.add('e3');
    D.innerHTML = '<div class="m3-ust"><h2 id="dolapBaslik">' + tx('Market') + '</h2>' +
      '<span class="g3-hap" role="img" aria-label="' + tx('ateşböceği') + '">' + ikE('ates', 24) + '<b id="dolapBakiye">0</b></span>' +
      '<span class="g3-hap" id="m3AltinHap" role="img" aria-label="' + tx('altın') + '">' + ikE('altin', 24) + '<b id="m3Altin">0</b></span></div>' +
      '<div class="m3-kay" id="m3Kay"><div class="m3-ic" id="m3Ic"></div></div>';
    D.addEventListener('click', function (e) {
      var b = e.target.closest('[data-urun], [data-mtur], [data-eylem], [data-bilgi]'); if (!b || !D.contains(b)) return;
      if (b.dataset.bilgi) { bilgiAc(b.dataset.bilgi); return; }
      if (b.dataset.mtur) { dolapTur = b.dataset.mtur; if (G.sekmeYeni(dolapTur)) G.sekmeGordu(dolapTur); renderMarket(); var c = !CILA && D.querySelector('.m3-cip[aria-selected="true"]'); if (c && c.scrollIntoView) c.scrollIntoView({ block: 'nearest', inline: 'nearest' }); return; }
      if (b.dataset.urun) { salla(b); urunAc(b.dataset.urun); return; }
      if (b.dataset.eylem === 'kutu') kutuTikla(); else if (b.dataset.eylem === 'vates') vatesTikla();
    });
    // ürün sayfası: nadirlik satırı, bakiye sonrası, "Nereden kazanılır?" ve video, başarı hâli (alındı ve kuşanıldı)
    var S = $('urunSayfa'); $('urunKatman').classList.add('e3'); S.classList.add('e3');
    S.insertAdjacentHTML('afterbegin', '<i class="m3-tutamak" aria-hidden="true"></i>');
    $('urunAl').insertAdjacentHTML('afterend', '<p class="m3-bakiye" id="urunBakiye" hidden></p><div class="m3-basari" id="urunBasari" role="status" hidden></div>' +
      '<div class="m3-yardim" id="urunYardim" hidden><b>' + tx('Nereden kazanılır?') + '</b><span>' + tx('Bölümler, Günlük ve Haftalık Kuyu, görevler ve günlük giriş.') + '</span></div>' +
      '<button type="button" class="g-dugme ikincil m3-kucuk" id="urunVates" hidden></button><button type="button" class="g-dugme ikincil m3-kucuk" id="urunKolGit" hidden>' + tx("Koleksiyon'da gör") + '</button>');
    $('urunAl').classList.add('g-dugme'); $('urunVideo').classList.add('g-dugme', 'ikincil', 'm3-kucuk');
    $('urunVates').addEventListener('click', function () { var id = urunId; vatesTikla(id); });
    $('urunKolGit').addEventListener('click', function () { var it = window.KuyuEkonomi.item(urunId); urunKapat(true); if (it) openKol(it.tur, it.id); });
    // kutu ve video pencereleri yeni panel dilinde
    $('kutuKatman').classList.add('e3'); $('videoKatman').classList.add('e3');
    var kc = document.querySelector('#kutuSahne .kutu-cizim'); if (kc) kc.innerHTML = ikE('hediye', 96);
    $('kutuGiy').classList.add('g-dugme'); $('kutuTamam').classList.add('g-dugme', 'ikincil');
    $('kutuGiy').textContent = tx('KUŞAN'); // v0.99.79: kutu sonucunda da GİY → KUŞAN
    $('videoTamam').classList.add('g-dugme');
  }
  // ürün sayfası yeni görünüş (urunAc'ın sonunda): nadirlik rozeti, KUŞAN, eksik ve yardım, bakiye sonrası
  function urunAc3(it, d, has, on) {
    var al = $('urunAl');
    $('urunSayfa').classList.remove('basari');
    $('urunNadir').innerHTML = ndRozet(it) + '<span class="m3-tur">· ' + turAd(it.tur) + '</span>'; $('urunNadir').className = 'n-yazi m3-nd-satir';
    $('urunBasari').hidden = true; $('urunKolGit').hidden = true; $('urunKapat').textContent = tx('Vazgeç');
    $('urunBakiye').hidden = true; $('urunYardim').hidden = true; $('urunVates').hidden = true; al.hidden = false;
    var f = d.fiyat;
    if (on) al.textContent = tx('KUŞANILDI');
    else if (has) al.textContent = tx('KUŞAN');
    else if (d.sinif === 'kilit') al.textContent = tx('Satılmaz');
    else if (d.sinif === 'yetmez') {
      al.innerHTML = ikE('ates', 28) + tx('{n} eksik', { n: f - G.cuzdan().ates });
      $('urunYardim').hidden = false;
      var vd = G.videoAtesDurum(); if (vd.kalan) { $('urunVates').hidden = false; $('urunVates').innerHTML = ikE('video', 20) + tx('Video izle, +{n}', { n: vd.odul }); }
    } else {
      al.innerHTML = tx('AL · {f}', { f: ikE('ates', 28) + f });
      $('urunBakiye').hidden = false; $('urunBakiye').innerHTML = tx('Bakiyen') + ' ' + ikE('ates', 16) + '<b>' + G.cuzdan().ates + '</b><span class="m3-ok" aria-hidden="true">→</span><b>' + (G.cuzdan().ates - f) + '</b>';
      $('urunBakiye').setAttribute('aria-label', tx('Bakiyen {a}, aldıktan sonra {b}', { a: G.cuzdan().ates, b: G.cuzdan().ates - f }));
    }
  }
  // satın alındı: sayfa kapanmaz, aynı yerde "Alındı ve kuşanıldı", Koleksiyon'da gör ya da Tamam
  function urunBasari(it) {
    $('urunSayfa').classList.add('basari');
    $('urunAl').hidden = true; $('urunVideo').hidden = true; $('urunBakiye').hidden = true; $('urunYardim').hidden = true; $('urunVates').hidden = true; $('urunNot').textContent = '';
    $('urunBasari').hidden = false; $('urunBasari').innerHTML = ikE('tik', 28) + tx('Alındı ve kuşanıldı');
    $('urunKolGit').hidden = false; $('urunKapat').textContent = tx('Tamam');
    if (!his()) bocekUcur($('urunSayfa')); if (takim()) takim().sayfa('urun', { it: it, basari: true });
    urunBasOdak(); // v0.99.104: başarıda da odak başlıkta ("Koleksiyon'da gör" çerçevesiz; Tab ile ilk gelir)
  }
  if (YENI) m3Kur();
  // ---------- Koleksiyon (v0.76, İstişare 4 Aşama 2) ----------
  // Karakterler ve takılar: nadirlik çerçeveli ızgara, büyük önizleme; sende olanı GİY, olmayanın nasıl açıldığı yazar.
  var kolTur = 'karakter', kolSecili = null, kolRaf = 0, resimBellek = {};
  var NAD_SIRA = { baslangic: 0, sira: 1, nadir: 2, destansi: 3, efsane: 4 };
  // Görev 98 (yalnız html.cila): kart resminde sade Çıra ve yalnız satılan ürün; oyuncunun kuşandıkları ürün sayfasındaki önizlemede görünür
  var sadeResim = false;
  function sadeEk(it) { var ek = {}, V = window.KuyuEkonomi.VARSAYILAN; Object.keys(V).forEach(function (t) { ek[t] = V[t]; }); if (it) ek[it.tur] = it.id; return ek; }
  function kolEk(it) { if (sadeResim) return sadeEk(it); var ek = {}; ek[it.tur] = it.id; if (it.tur === 'karakter') { ek.govde = 'govde-turuncu'; ek.bas = 'bas-yok'; ek.yuz = 'yuz-yok'; ek.atki = 'atki-turkuaz'; } return ek; }
  // v0.99.79: ip, kanca, uçuş izi ve renk küçük resimleri yeni dilde (kontur en çok 4 px, iki ton, tek parlama, ışık sol üstten). ?eski=1 eskisi
  var KR_KONTUR = '#1a0f2e', KR_KANCA_UC = { ok: 12, capa: 26, hilal: 17, elmas: 19, kalp: 16, yildiz: 17 };
  function krBoya(c, renk, x0, y0, x1, y1) {
    if (renk !== 'kuzey' && renk !== 'gokkusagi') return G.renk(renk, 900);
    var g = c.createLinearGradient(x0, y0, x1, y1), K = renk === 'kuzey' ? ['#5fffb0', '#2fd3c0', '#8f7dff', '#ff7ad9'] : ['#ff5a5a', '#ffb03f', '#ffe45c', '#5fd39a', '#5cb8ff', '#a77cf2'];
    K.forEach(function (k, i) { g.addColorStop(i / (K.length - 1), k); });
    return g;
  }
  // kanca: 8 yöne kaydırılmış koyu kopya kontur olur, sağ alt yarı gölge tonu, sol üstte ince parlama şeridi
  function krKanca(c, x, y, olcek, bicim, aci) {
    var k = 0.6, O = [[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]];
    c.save(); c.translate(x, y); c.scale(olcek, olcek);
    O.forEach(function (o) { c.save(); c.translate(o[0] * k, o[1] * k); G.kancaCiz(c, bicim, KR_KONTUR, aci); c.restore(); });
    c.save(); G.kancaCiz(c, bicim, '#e6eeec', aci); c.restore();
    c.save(); c.beginPath(); c.moveTo(-20, 20); c.lineTo(20, -20); c.lineTo(20, 20); c.closePath(); c.clip(); G.kancaCiz(c, bicim, '#a9b7b5', aci); c.restore();
    c.save(); c.beginPath(); c.moveTo(-20, -5.5); c.lineTo(-5.5, -20); c.lineTo(-3.5, -20); c.lineTo(-20, -3.5); c.closePath(); c.clip(); G.kancaCiz(c, bicim, '#ffffff', aci); c.restore();
    c.restore();
  }
  function resimYeni(c, S, it, d) {
    if (it.tur === 'kanca') {
      var kcy = S / 2 - 2, kuc = kcy + (KR_KANCA_UC[it.renk] || 14) - 2;
      c.lineCap = 'round'; c.beginPath(); c.moveTo(S / 2, kuc); c.quadraticCurveTo(S / 2 + 6, (kuc + S) / 2, S / 2 - 2, S - 2);
      c.strokeStyle = KR_KONTUR; c.lineWidth = 6.5; c.stroke(); c.strokeStyle = '#eadfc4'; c.lineWidth = 3; c.stroke();
      krKanca(c, S / 2, kcy, 3, it.renk, -Math.PI / 2);
      return true;
    }
    if (it.tur === 'ip') {
      var P = [18, 14, 64, 26, 12, 50, 56, 60], ipYol = function () { c.beginPath(); c.moveTo(P[0], P[1]); c.bezierCurveTo(P[2], P[3], P[4], P[5], P[6], P[7]); };
      var nokta = function (u) { var m = 1 - u; return [m * m * m * P[0] + 3 * m * m * u * P[2] + 3 * m * u * u * P[4] + u * u * u * P[6], m * m * m * P[1] + 3 * m * m * u * P[3] + 3 * m * u * u * P[5] + u * u * u * P[7], 3 * m * m * (P[2] - P[0]) + 6 * m * u * (P[4] - P[2]) + 3 * u * u * (P[6] - P[4]), 3 * m * m * (P[3] - P[1]) + 6 * m * u * (P[5] - P[3]) + 3 * u * u * (P[7] - P[5])]; };
      c.lineCap = 'round'; c.lineJoin = 'round';
      ipYol(); c.strokeStyle = KR_KONTUR; c.lineWidth = 10; c.stroke();
      ipYol(); c.strokeStyle = krBoya(c, it.renk, P[0], P[1], P[6], P[7]); c.lineWidth = 6.4; c.stroke();
      var ipOz = (window.KuyuKarakter.IP || {})[it.sekil]; if (ipOz) { c.strokeStyle = ipOz.boya(c, P[0], P[1], P[6], P[7], 0); c.stroke(); } // sezon ipleri (js/karakter.js → IP)
      c.save(); c.translate(1.1, 1.1); ipYol(); c.strokeStyle = 'rgba(26,15,46,.32)'; c.lineWidth = 2.2; c.stroke(); c.restore();
      c.strokeStyle = 'rgba(26,15,46,.38)'; c.lineWidth = 1.1; c.beginPath();
      for (var b = 1; b < 16; b++) { var q = nokta(b / 16), L = Math.hypot(q[2], q[3]) || 1, ux = q[2] / L, uy = q[3] / L; c.moveTo(q[0] - uy * 2.6 - ux * 1.4, q[1] + ux * 2.6 - uy * 1.4); c.lineTo(q[0] + uy * 2.6 + ux * 1.4, q[1] - ux * 2.6 + uy * 1.4); }
      c.stroke();
      c.save(); c.translate(-1.2, -1.2); c.setLineDash([16, 400]); c.lineDashOffset = -4; ipYol(); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1.5; c.stroke(); c.restore();
      if (ipOz && ipOz.yaprak) [0.24, 0.44, 0.64, 0.84].forEach(function (u, i) { var y = nokta(u); ipOz.yaprak(c, y[0], y[1], Math.atan2(y[3], y[2]), i, 4.6); });
      c.beginPath(); c.arc(P[0], P[1], 4.6, 0, 6.29); c.strokeStyle = KR_KONTUR; c.lineWidth = 5; c.stroke(); c.strokeStyle = '#d08a45'; c.lineWidth = 2.4; c.stroke();
      var son = nokta(1), sL = Math.hypot(son[2], son[3]) || 1;
      krKanca(c, P[6] + son[2] / sL * 5, P[7] + son[3] / sL * 5, 1.5, 'ok', Math.atan2(son[3], son[2]));
      return true;
    }
    if (it.tur === 'iz') {
      var izR = it.renk === 'atki' ? (sadeResim ? G.gorunumIle(sadeEk()) : G.gorunum()).atki : it.renk, izE = sadeResim ? 12.5 : 8.4, tc = document.createElement('canvas'), x2, hx = 52, hy = 26, N = 24, yolN = [];
      tc.width = tc.height = Math.ceil(S * d); x2 = tc.getContext('2d'); x2.scale(d, d);
      for (var k = 0; k <= N; k++) { var u = k / N; yolN.push([8 + (hx - 8) * u, 68 + (hy - 68) * u + Math.sin(u * Math.PI) * 9, 0.8 + izE * u]); }
      var serit = function (kat) {
        x2.beginPath();
        yolN.forEach(function (p, i) { var a = yolN[Math.max(0, i - 1)], z = yolN[Math.min(N, i + 1)], tx = z[0] - a[0], ty = z[1] - a[1], L = Math.hypot(tx, ty) || 1; var px = p[0] - ty / L * p[2] * kat, py = p[1] + tx / L * p[2] * kat; if (i) x2.lineTo(px, py); else x2.moveTo(px, py); });
        for (var i = N; i >= 0; i--) { var p = yolN[i], a = yolN[Math.max(0, i - 1)], z = yolN[Math.min(N, i + 1)], tx = z[0] - a[0], ty = z[1] - a[1], L = Math.hypot(tx, ty) || 1; x2.lineTo(p[0] + ty / L * p[2] * kat, p[1] - tx / L * p[2] * kat); }
        x2.closePath();
      };
      serit(1); x2.fillStyle = krBoya(x2, izR, 8, 68, hx, hy); x2.fill();
      serit(0.4); x2.fillStyle = 'rgba(255,255,255,.5)'; x2.fill();
      x2.globalCompositeOperation = 'destination-in';
      var mg = x2.createLinearGradient(8, 68, hx, hy); mg.addColorStop(0, 'rgba(0,0,0,0)'); mg.addColorStop(0.4, 'rgba(0,0,0,.4)'); mg.addColorStop(1, 'rgba(0,0,0,1)');
      x2.fillStyle = mg; x2.fillRect(0, 0, S, S);
      c.drawImage(tc, 0, 0, tc.width / d, tc.height / d);
      G.kahramanCiz(c, hx, hy, 11, 0.6, G.gorunumIle(sadeResim ? sadeEk() : {}), { x: 0.6, y: -0.6 });
      return true;
    }
    if (it.tur === 'govde') {
      G.kahramanCiz(c, S / 2 - 6, S / 2 + 4, 20, 0.6, G.gorunumIle(kolEk(it)), { x: 0.25, y: -0.3 });
      var dx = S - 16, dy = S - 15, dr = 9, damla = function () { c.beginPath(); c.moveTo(dx, dy - dr * 1.75); c.bezierCurveTo(dx + dr * 0.35, dy - dr * 1.05, dx + dr, dy - dr * 0.55, dx + dr, dy); c.arc(dx, dy, dr, 0, Math.PI); c.bezierCurveTo(dx - dr, dy - dr * 0.55, dx - dr * 0.35, dy - dr * 1.05, dx, dy - dr * 1.75); c.closePath(); };
      damla(); c.fillStyle = krBoya(c, it.renk, dx - dr, dy - dr * 1.75, dx + dr, dy + dr); c.fill();
      c.save(); damla(); c.clip(); c.fillStyle = it.renk2 || 'rgba(26,15,46,.3)'; c.beginPath(); c.arc(dx + dr * 0.6, dy + dr * 0.45, dr * 0.95, 0, 6.29); c.fill(); c.restore();
      damla(); c.strokeStyle = KR_KONTUR; c.lineWidth = 2; c.lineJoin = 'round'; c.stroke();
      c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(dx - dr * 0.42, dy - dr * 0.25, dr * 0.18, dr * 0.32, 0.4, 0, 6.29); c.fill();
      return true;
    }
    return false;
  }
  // küçük resim (data URL); görünüm değişince bellek temizlenir (takılar seçili karakterin üstünde görünür)
  // css: gösterildiği en büyük boy (px). v0.99.146 (Görev 64): resim ekranın piksel oranında üretilir, büyütülerek gösterilmez
  function rozetDosya(it) { return it.yaris === 'rank' && it.tur === 'rozet' ? window.KuyuOdulCiz.rozetSrc(it.kademe) : null; }
  function resim(it, css) {
    var r = rozetDosya(it); if (r) return r;
    var px = Math.max(152, Math.ceil((css || 50) * ekranOrani())), k = it.id + '|' + px; if (resimBellek[k]) return resimBellek[k];
    var cv = document.createElement('canvas'); resimBas(cv, it, px);
    return (resimBellek[k] = cv.toDataURL());
  }
  function resimBas(cv, it, px) { var S = 76, d = px / S, c; cv.width = cv.height = px; c = cv.getContext('2d'); c.scale(d, d); resimCiz(c, S, it, d); }
  // Market ve Koleksiyon kartlarının resmi: tuvale doğrudan çizilir (büyük resmi PNG'ye çevirmek yavaş). Ekranda görünen kart hemen, öbürleri yaklaşınca
  function kartResim(it) { var r = rozetDosya(it); return r ? '<img src="' + r + '" alt="">' : '<canvas data-res="' + it.id + '" width="76" height="76" aria-hidden="true"></canvas>'; }
  // Ürünün tamamı kutuya sığar: çizimin mürekkep sınırı bir kez ölçülür (76'lık çizim alanının birimiyle, taşan yanlar dahil), sonra her yanda 8 px pay kalacak boyda çizilir
  var RES_SINIR = {}, RES_PAY = 8;
  function resSinir(it) {
    if (RES_SINIR[it.id]) return RES_SINIR[it.id];
    var o = 40, k = 2, N = (76 + 2 * o) * k, cv = document.createElement('canvas'), c, D, x0 = N, y0 = N, x1 = -1, y1 = -1; cv.width = cv.height = N; c = cv.getContext('2d', { willReadFrequently: true });
    c.scale(k, k); c.translate(o, o); sadeResim = true; try { c.save(); resimCiz(c, 76, it, k); c.restore(); } finally { sadeResim = false; }
    D = c.getImageData(0, 0, N, N).data; for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) if (D[(y * N + x) * 4 + 3] > 70) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    return (RES_SINIR[it.id] = x1 < 0 ? [0, 0, 76, 76] : [x0 / k - o, y0 / k - o, (x1 + 1) / k - o, (y1 + 1) / k - o]);
  }
  function resimSigdir(cv, it) {
    var s = getComputedStyle(cv), w = parseFloat(s.width) || 0, h = parseFloat(s.height) || 0, o = ekranOrani(), im = w + 'x' + h + 'x' + o; if (!(w > 0 && h > 0) || cv.dataset.px === im) return; cv.dataset.px = im;
    var B = resSinir(it), pay = Math.min(RES_PAY, Math.max(7, h * 0.1)), k = Math.min((w - 2 * pay) / (B[2] - B[0]), (h - 2 * pay) / (B[3] - B[1])), c;
    cv.width = Math.round(w * o); cv.height = Math.round(h * o); c = cv.getContext('2d'); c.scale(o, o); c.translate(w / 2 - k * (B[0] + B[2]) / 2, h / 2 - k * (B[1] + B[3]) / 2); c.scale(k, k);
    sadeResim = true; try { resimCiz(c, 76, it, o * k); } finally { sadeResim = false; }
  }
  function kartResimBas(cv) {
    if (CILA) { var ci = window.KuyuEkonomi.item(cv.dataset.res); if (ci) resimSigdir(cv, ci); return; }
    var s = getComputedStyle(cv), px = Math.ceil(Math.min(parseFloat(s.width) || 0, parseFloat(s.height) || 0) * ekranOrani() - 0.01), it = window.KuyuEkonomi.item(cv.dataset.res);
    if (!it || !(px > 0) || cv.dataset.px === String(px)) return; cv.dataset.px = px; resimBas(cv, it, px);
  }
  var resimGoz = {};
  // Kaydırılan kutu kök olmalı: pay (500 px) yalnız köke uygulanır, kart ekrana girmeden çizilmiş olur
  function kaydirKok(e) { for (; e && e !== document.body; e = e.parentElement) { var s = getComputedStyle(e); if (/auto|scroll/.test(s.overflowX + s.overflowY)) return e; } return null; }
  function kartResimleri(id) {
    var kok = $(id), goz = resimGoz[id], L = kok ? [].slice.call(kok.querySelectorAll('canvas[data-res]')) : [];
    if (goz) goz.disconnect(); if (!L.length) return;
    if (!('IntersectionObserver' in window)) { L.forEach(kartResimBas); return; }
    goz = resimGoz[id] = new IntersectionObserver(function (E) { E.forEach(function (e) { if (e.isIntersecting) { goz.unobserve(e.target); kartResimBas(e.target); } }); }, { root: kaydirKok(kok), rootMargin: '500px' });
    L.map(function (cv) { return [cv, cv.getBoundingClientRect()]; }).forEach(function (x) { var r = x[1]; if (r.width && r.top < innerHeight && r.bottom > 0 && r.left < innerWidth && r.right > 0) kartResimBas(x[0]); else goz.observe(x[0]); });
  }
  var resimBoyT = 0;
  window.addEventListener('resize', function () { clearTimeout(resimBoyT); resimBoyT = setTimeout(function () { ['m3Ic', 'kolIzgara'].forEach(kartResimleri); }, 200); });
  function resimCiz(c, S, it, d) {
    if (it.tur === 'kombo') { window.KuyuOdulCiz.kombo(c, it.renk, S * 0.64, S * 0.32, 0.62, -0.78, 0.8, 12); G.kahramanCiz(c, S * 0.64, S * 0.32, 12, 0.6, G.gorunumIle(sadeResim ? sadeEk() : {}), { x: 0.5, y: -0.6 }); return; }
    if (YENI && resimYeni(c, S, it, d)) return;
    if (it.tur === 'kanca') { c.translate(S / 2, S / 2 + 4); c.scale(3, 3); G.kancaCiz(c, it.renk, '#e6eeec', -Math.PI / 2); }
    else if (it.tur === 'cerceve') { G.kahramanCiz(c, S / 2, S / 2 + 6, 17, 0.6, G.gorunumIle(sadeResim ? sadeEk(it) : { cerceve: it.id }), { x: 0.2, y: -0.3 }); if (it.renk && window.KuyuKarakter) window.KuyuKarakter.cerceve(c, it.renk, S * 0.17, S * 0.15, S * 0.66, 0.6); } // v0.99.60
    else if (it.tur === 'rozet') { if (it.renk && window.KuyuKarakter) window.KuyuKarakter.rozet(c, it.renk, S / 2, S * 0.4, S * 0.27, 0.6); else { c.setLineDash([5, 5]); c.strokeStyle = 'rgba(255,244,220,.5)'; c.lineWidth = 3; c.beginPath(); for (var hx = 0; hx < 6; hx++) { var ha = hx / 6 * 6.283 - Math.PI / 2; c.lineTo(S / 2 + Math.cos(ha) * 20, S / 2 + Math.sin(ha) * 20); } c.closePath(); c.stroke(); } }
    else if (it.tur === 'ip' && it.renk === 'kuzey') { var kg = c.createLinearGradient(16, 14, 60, 62); ['#5fffb0', '#2fd3c0', '#8f7dff', '#ff7ad9'].forEach(function (k, i) { kg.addColorStop(i / 3, k); }); c.strokeStyle = kg; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(16, 14); c.bezierCurveTo(60, 26, 16, 50, 60, 62); c.stroke(); }
    else if (it.tur === 'ip') { c.strokeStyle = G.renk(it.renk, 900); c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(16, 14); c.bezierCurveTo(60, 26, 16, 50, 60, 62); c.stroke(); }
    else if (it.tur === 'iz') { var iz = it.renk === 'atki' ? G.renk(G.gorunum().atki, 900) : G.renk(it.renk, 900); c.strokeStyle = iz; c.lineCap = 'round'; for (var q = 0; q < 5; q++) { c.globalAlpha = 1 - q * 0.17; c.lineWidth = 12 - q * 2; c.beginPath(); c.moveTo(14 + q * 10, 60 - q * 9); c.lineTo(24 + q * 10, 50 - q * 9); c.stroke(); } c.globalAlpha = 1; }
    else if (it.tur === 'alev') G.alevCiz(c, S / 2, S / 2 + 8, 15, 400, 2, it.renk, it.renk2);
    else G.kahramanCiz(c, S / 2, S / 2 + (it.tur === 'bas' ? 10 : 6), it.tur === 'bas' ? 19 : 21, 0.6, G.gorunumIle(kolEk(it)), { x: 0.25, y: -0.3 });
  }
  function sahipMi(id) { return OD && OD.benim(id) ? OD.sahip(save(), id) : save().dolap.sahip.indexOf(id) >= 0; }
  function kusOlan() { return OD ? window.KuyuEkonomi.kusanilan(save()) : save().dolap.kusan; }
  function kolListe() { var L = window.KuyuEkonomi.KATALOG; return OD ? L.filter(function (it) { return !it.yaris || OD.gorunur(save(), it); }) : L; } // kademeli ödülün yalnız bir kartı
  function openKol(tur, id) {
    if (tur) kolTur = tur;
    kolSecili = id || null;
    if (YENI && id) kolGordu(id);
    renderKol(); show('ekKoleksiyon'); $('ekKoleksiyon').scrollTop = 0;
    if (YENI) { k3SecGor(); kartResimleri('kolIzgara'); }
  }
  function renderKol() {
    if (YENI) { k3Render(); return; } // v0.99.78: Koleksiyon A (eskisi ?eski=1)
    var EK = window.KuyuEkonomi, sv = save(), kus = kusOlan(), KAT = kolListe();
    var ozel = KAT.filter(function (it) { return it.fiyat !== 0; });
    $('kolSay').textContent = ozel.filter(function (it) { return sahipMi(it.id); }).length + ' / ' + ozel.length;
    $('kolSekmeler').innerHTML = Object.keys(EK.TURLER).map(function (t) { return '<button type="button" role="tab" data-kol="' + t + '" aria-selected="' + (t === kolTur) + '">' + EK.TURLER[t] + '</button>'; }).join('');
    var liste = KAT.filter(function (it) { return it.tur === kolTur; }).sort(function (a, b) { return (NAD_SIRA[EK.nadirlik(a)] - NAD_SIRA[EK.nadirlik(b)]) || ((a.fiyat || 0) - (b.fiyat || 0)); });
    if (!kolSecili || !EK.item(kolSecili) || EK.item(kolSecili).tur !== kolTur) kolSecili = kus[kolTur];
    $('kolIzgara').innerHTML = liste.map(function (it) {
      var has = sahipMi(it.id), on = kus[it.tur] === it.id, nad = EK.nadirlik(it);
      return '<button type="button" class="kol-kart n-' + nad + (has ? '' : ' kilit') + (it.id === kolSecili ? ' secili' : '') + '" data-kol-id="' + it.id + '" aria-label="' + it.ad + ', ' + tx(EK.NADIRLIK[nad]) + ', ' + tx(on ? 'kuşanıldı' : has ? 'sende' : 'kilitli') + '">' +
        '<img src="' + resim(it) + '" alt="">' + (on ? '<span class="tik" aria-hidden="true">' + IK.svg('tik') + '</span>' : '') + (has ? '' : '<span class="kilit-ik" aria-hidden="true">' + IK.svg('kilit') + '</span>') + (it.etkinlik ? '<span class="etk' + (it.bolgeOdul ? ' bolge' : it.sezon ? ' sezon' : '') + '" aria-hidden="true">' + (it.bolgeOdul ? 'BÖLGE' : it.sezon ? tx('SEZON') : 'ETKİNLİK') + '</span>' : '') + '<b>' + it.ad + '</b></button>';
    }).join('');
    kolBilgi();
  }
  function kolBilgi() {
    var EK = window.KuyuEkonomi, it = EK.item(kolSecili); if (!it) return;
    var has = sahipMi(it.id), on = kusOlan()[it.tur] === it.id, nad = EK.nadirlik(it), b = $('kolGiy'), ac = '';
    $('kolAd').textContent = it.ad;
    $('kolNadir').textContent = (it.bolgeOdul ? tx('Bölge ödülü') : tx(EK.NADIRLIK[nad])) + ' · ' + tx(EK.TURLER[it.tur]); $('kolNadir').className = 'n-yazi n-' + nad;
    b.disabled = false;
    if (on) { b.textContent = 'KUŞANILDI'; b.disabled = true; }
    else if (has) b.textContent = 'GİY';
    else if (it.yaris) { b.textContent = tx('YARIŞ'); b.disabled = true; ac = odulKosul(it, has).metin; } // v0.99.118
    else if (it.sezon) { b.textContent = tx('SEZON'); b.disabled = true; ac = tx(it.pass === 'u' ? '{e} · ücretsiz şerit, {n}. basamak. Market\'te satılmaz.' : '{e} · sezon kartı, {n}. basamak. Market\'te satılmaz.', { e: tx(it.etkinlik), n: it.basamak }); } // v0.99.60
    else if (it.bolgeOdul) { b.textContent = 'BÖLGE'; b.disabled = true; ac = tx('{e} olarak açılır; Market\'te satılmaz.', { e: tx(it.etkinlik) }); }
    else if (it.etkinlik) { b.textContent = 'ETKİNLİK'; b.disabled = true; ac = tx('{e} olarak açılır; Market\'te satılmaz.', { e: tx(it.etkinlik) }); }
    else if (it.isik) { b.textContent = tx('IŞIK {n}', { n: it.isik }); b.disabled = true; ac = tx('Kuyunun ışığı {n}. seviyeye gelince kendiliğinden açılır.', { n: it.isik }); }
    else if (it.lig != null) { b.textContent = tx('{lig} LİG', { lig: tx(EK.LIG[it.lig].ad).toLocaleUpperCase(yerKod()) }); b.disabled = true; ac = tx('Haftalık Kuyu\'da {lig} ligine ulaşınca açılır.', { lig: tx(EK.LIG[it.lig].ad) }); }
    else { b.innerHTML = 'MARKET · <i class="ikon-ates" aria-hidden="true"></i>' + it.fiyat; ac = tx('Market\'te {n} ateşböceği.', { n: it.fiyat }); }
    $('kolAcilis').textContent = ac;
  }
  $('kolSekmeler').addEventListener('click', function (e) { var b = e.target.closest('[data-kol]'); if (!b) return; kolTur = b.dataset.kol; kolSecili = null; renderKol(); });
  $('kolIzgara').addEventListener('click', function (e) { var b = e.target.closest('[data-kol-id]'); if (!b) return; kolSecili = b.dataset.kolId; renderKol(); salla($('kolIzgara').querySelector('.secili')); });
  $('kolGiy').addEventListener('click', function () {
    var EK = window.KuyuEkonomi, it = EK.item(kolSecili); if (!it) return;
    if (sahipMi(it.id)) { G.kusan(it.id); resimBellek = {}; if (G.sfx) G.sfx.won(); toast(tx('{ad} kuşanıldı', { ad: tx(it.ad) }), 1600); renderKol(); kutla($('kolIzgara').querySelector('.secili')); return; }
    if (!it.etkinlik && !it.isik && it.lig == null && it.fiyat > 0) { dolapTur = it.tur; openDolap(); urunAc(it.id); } // Market'te ürün kartıyla açılır
  });
  function kolBaslat() {
    if (YENI) { k3Baslat(); return; }
    var cv = $('kolOnizleme'), dpr = ekranOrani(), w = cv.clientWidth || 320, h = window.innerHeight <= 700 ? 150 : 170; // v0.84: ad şeridi altta, pano biraz kısaldı
    cv.width = w * dpr; cv.height = h * dpr; cv.style.height = h + 'px';
    var c = cv.getContext('2d');
    cancelAnimationFrame(kolRaf);
    (function tick(now) {
      var it = window.KuyuEkonomi.item(kolSecili), ek = {};
      if (it) ek[it.tur] = it.id;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (kolTur === 'cerceve' || kolTur === 'rozet') susOnizle(c, w, h, now, it); // v0.99.60: profil süsü (oyunun içinde görünmez)
      else onizlemeCiz(c, w, h, now, G.gorunumIle(ek), kolTur === 'alev', '#1c1838', 1.35);
      kolRaf = requestAnimationFrame(tick);
    })(performance.now());
  }
  function kolDur() { cancelAnimationFrame(kolRaf); }
  // Çerçeve ve rozet önizlemesi: profil düğmesi gibi; çerçevenin içinde kahraman, rozet adın yanında
  function susOnizle(c, w, h, now, it, seffaf, askida) { // askida (v0.99.157, ?takim=1 ürün sayfası): çerçeve ortada ve büyük, uzun ad sığana dek küçülür
    var t = now / 1000, KKr = window.KuyuKarakter, s = Math.min(h * 0.62, 110), x = w / 2 - s / 2, y = h * 0.14; if (askida) { s = Math.min(h * 0.72, 160); x = w / 2 - s / 2; y = (h - s) / 2; }
    if (!seffaf) { c.fillStyle = '#1c1838'; c.fillRect(0, 0, w, h); } // v0.99.78: Koleksiyon A sahnesinde zemin yok
    var L = G.gorunumIle(it ? (function () { var e = {}; e[it.tur] = it.id; return e; })() : {}), sus = it && it.renk;
    if ((it ? it.tur : kolTur) === 'cerceve') {
      c.save(); c.beginPath(); c.arc(w / 2, y + s / 2, s * 0.46, 0, 6.29); c.fillStyle = '#2a2350'; c.fill(); c.clip();
      G.kahramanCiz(c, w / 2, y + s * 0.56, s * 0.26, t, L, { x: Math.sin(t * 0.8) * 0.5, y: -0.3 }); c.restore();
      if (sus && KKr) KKr.cerceve(c, it.renk, x, y, s, t);
    } else {
      var ad = (save().profile && save().profile.name) || tx('Tırmanıcı'), r = h * 0.2;
      c.font = window.KuyuGorunum ? KuyuGorunum.afis(Math.round(h * 0.15)) : '800 ' + Math.round(h * 0.15) + 'px "Baloo 2", sans-serif'; c.textBaseline = 'middle'; // v0.99.73
      var tw = c.measureText(ad).width, bx = w / 2 - (tw + r * 2.4) / 2;
      if (askida && tw + r * 2.4 > w - 32) { var kc = (w - 32) / (tw + r * 2.4); c.translate(w / 2, h / 2); c.scale(kc, kc); c.translate(-w / 2, -h / 2); }
      if (it && it.yaris) window.KuyuOdulCiz.rozetCiz(c, it.kademe, bx + r, h * 0.44, r); else if (sus && KKr) KKr.rozet(c, it.renk, bx + r, h * 0.44, r, t); else { c.setLineDash([5, 5]); c.strokeStyle = 'rgba(255,244,220,.45)'; c.lineWidth = 3; c.beginPath(); c.arc(bx + r, h * 0.44, r * 0.8, 0, 6.29); c.stroke(); c.setLineDash([]); }
      c.fillStyle = '#fff4dc'; c.fillText(ad, bx + r * 2.4, h * 0.46);
    }
  }

  // ---------- v0.99.78 · Görsel dil Aşama 3: Koleksiyon A (docs/gorsel-dil/tur4/rapor.md, sistem.md §14.2) ----------
  // Büyük sahne: Çıra ana ekrandaki gibi ipte asılı (ışık konisi, ateşböcekleri), seçilen eşyayı üstünde dener. Altında bilgi satırı
  // (nadirlik · tür, ad, Kuşan / Çıkar / Market'te · fiyat, kilit nedeni ya da kısa not), türler yapışık çipte, eşyalar yatay şeritte.
  // İşlevler eski Koleksiyon'la aynı (G.kusan, openKol, openDolap + urunAc). ?eski=1: eski Koleksiyon.
  // "Yeni" rozeti: sahip olunan ama Koleksiyon'da henüz seçilmemiş eşya (save.kolGor: bakılan kimlikler, ilk açılışta o anki sahip listesi).
  var k3Yer = null, k3Ptr = null, k3Itki = null;
  function kolGorListe() { var s = save(); if (!s.kolGor) { s.kolGor = s.dolap.sahip.slice(); G.persist(); } return s.kolGor; }
  function kolYeniMi(id) { if (OD && OD.benim(id)) return !OD.goruldu(save(), id); return sahipMi(id) && kolGorListe().indexOf(id) < 0; }
  function kolGordu(id) { if (OD && OD.benim(id)) { if (OD.gor(save(), id)) G.persist(); return; } var g = kolGorListe(); if (id && sahipMi(id) && g.indexOf(id) < 0) { g.push(id); G.persist(); } }
  function kolTurYeni(t) { var EK = window.KuyuEkonomi, g = kolGorListe(); if (OD && OD.ESYA.some(function (it) { return it.tur === t && !OD.goruldu(save(), it.id); })) return true; return save().dolap.sahip.some(function (id) { var it = EK.item(id); return !!it && it.tur === t && g.indexOf(id) < 0; }); }
  function k3KilitKisa(it) {
    if (it.yaris) return tx('YARIŞ');
    if (it.bolgeOdul) return tx('BÖLGE'); if (it.sezon) return tx('SEZON'); if (it.etkinlik) return tx('ETKİNLİK');
    if (it.isik) return tx('IŞIK {n}', { n: it.isik }); if (it.lig != null) return tx('LİG');
    return '';
  }
  function k3Kart(it) {
    var EK = window.KuyuEkonomi, sv = save(), has = sahipMi(it.id), on = kusOlan()[it.tur] === it.id, n = ndOf(it), sec = it.id === kolSecili, satilir = EK.satilir(it), yeni = has && kolYeniMi(it.id);
    var neden = has ? '' : satilir && !G.satista(it.id) ? tx('HAFTASINDA') : satilir ? ikE('ates', 22) + G.fiyat(it.id) : k3KilitKisa(it);
    var aria = tx(it.ad) + ', ' + ndAd(it) + ', ' + (on ? tx('kuşanıldı') : has ? tx('sende') : tx('kilitli') + (neden ? ' ' + neden.replace(/<[^>]+>/g, '') : '')) + (yeni ? ', ' + tx('yeni') : '');
    return '<button type="button" role="option" class="k3-kart' + (has ? '' : ' kilitli') + (on ? ' kusanili' : '') + '" data-kol-id="' + it.id + '" aria-selected="' + sec + '" aria-label="' + aria.replace(/"/g, '&quot;') + '">' +
      '<span class="k3-nd nd-' + n + '" aria-hidden="true">' + ndSvg(n) + '</span>' +
      (on ? '<span class="k3-isaret" aria-hidden="true">' + ikE('tik', 16) + '</span>' : !has ? '<span class="k3-isaret" aria-hidden="true">' + ikE('kilit', 16) + '</span>' : '') +
      (yeni ? '<i class="g-rozet-nokta k3-yeni" aria-hidden="true"></i>' : '') +
      '<span class="m3-res n-' + n + '">' + kartResim(it) + '</span><span class="k3-ad">' + it.ad + '</span>' + (neden ? '<span class="k3-neden">' + neden + '</span>' : '') + '</button>';
  }
  // bilgi satırı: nadirlik · tür, ad, eylem. Altında her zaman bir açıklama kutusu (kilit nedeni ya da kısa not)
  function k3Bilgi(it) {
    var EK = window.KuyuEkonomi, sv = save(), has = sahipMi(it.id), on = kusOlan()[it.tur] === it.id, def = it.id === EK.VARSAYILAN[it.tur], satilir = EK.satilir(it);
    var e = '', kil = '', alt = '', simge = ikE('kilit', 24), link = '';
    if (it.yaris && has && def) e = on ? '' : '<button type="button" class="g-dugme k3-eylem-d" data-eylem="kusan">' + tx('Kuşan') + '</button>';
    else if (on && !def) e = '<button type="button" class="g-dugme ikincil k3-eylem-d" data-eylem="cikar">' + tx('Çıkar') + '</button>';
    else if (has && !on) e = '<button type="button" class="g-dugme k3-eylem-d" data-eylem="kusan">' + tx('Kuşan') + '</button>';
    else if (!has && satilir && G.satista(it.id)) e = '<button type="button" class="g-dugme ikincil k3-eylem-d" data-eylem="market">' + tx("Market'te") + ' · ' + ikE('ates', 20) + G.fiyat(it.id) + '</button>';
    if (it.yaris) { var OK = odulKosul(it, has); kil = OK.metin; alt = OK.alt; simge = ikE(has ? 'tik' : 'kilit', 24); link = '<button type="button" class="k3-link" data-eylem="oduller">' + tx('Ödüller') + '</button>'; }
    else if (!has) {
      if (it.isik) {
        var hedef = EK.ISIK[it.isik] || 1, top = (sv.cuzdan && sv.cuzdan.kazanilan) || 0;
        kil = tx('Işık {n}. seviyede açılır', { n: it.isik });
        alt = '<span class="k3-cubuk" aria-hidden="true"><i style="width:' + Math.min(100, Math.round(top / hedef * 100)) + '%"></i></span><span>' + tx('{a} / {b} ateşböceği toplandı', { a: Math.min(top, hedef), b: hedef }) + '</span>';
      } else if (it.lig != null) {
        kil = tx('Haftalık Kuyu\'da {lig} ligine ulaşınca açılır.', { lig: tx(EK.LIG[it.lig].ad) });
        link = '<button type="button" class="k3-link" data-eylem="haftalik">' + tx('Haftalık') + '</button>';
      } else if (it.sezon) {
        kil = tx(it.pass === 'u' ? '{e} · ücretsiz şerit, {n}. basamak. Market\'te satılmaz.' : '{e} · sezon kartı, {n}. basamak. Market\'te satılmaz.', { e: tx(it.etkinlik), n: it.basamak });
        link = '<button type="button" class="k3-link" data-eylem="sezon">' + tx('Sezona git') + '</button>'; simge = ikE('pass', 24);
      } else if (it.etkinlik) kil = tx('{e} olarak açılır; Market\'te satılmaz.', { e: tx(it.etkinlik) });
      else if (satilir && !G.satista(it.id)) kil = tx('Efsane: yalnız haftanın ürünü olduğu hafta satılır.');
      else if (satilir) {
        var f = G.fiyat(it.id), v = G.vitrin(), ates = G.cuzdan().ates;
        kil = tx('Market\'te {n} ateşböceği.', { n: f }); simge = ikE('market', 24);
        alt = '<span>' + (v && v.urunler.indexOf(it.id) >= 0 && v.indirimli === it.id && !G.vitrinIndirimde(it.id) ? tx('Bugün vitrinde, video ile %50') : ates >= f ? tx('Bakiyen yetiyor') : tx('{n} eksik', { n: f - ates })) + '</span>';
      }
    } else {
      simge = ikE('tik', 24);
      kil = def ? tx('Başlangıç görünümü.') : it.tur === 'karakter' ? tx('Aynı boyut ve hız, yalnız görünüş.') : it.tur === 'cerceve' || it.tur === 'rozet' ? tx('Profilinde ve Kapışma kartında görünür.') : tx('Kuşanınca oyunda da görünür.');
    }
    return '<div class="k3-ust-satir"><span class="m3-nd-satir">' + ndRozet(it) + '<span class="m3-tur">· ' + turAd(it.tur) + '</span></span><h3 class="k3-ad-b">' + it.ad + '</h3></div>' +
      '<div class="k3-eylem">' + e + '</div>' +
      '<div class="k3-kilit' + (has ? ' sende' : '') + '" aria-live="polite">' + simge + '<span class="k3-metin"><b>' + kil + '</b>' + alt + '</span>' + link + '</div>';
  }
  function k3Render() {
    var EK = window.KuyuEkonomi, sv = save(), kus = kusOlan(), KAT = kolListe();
    var ozel = KAT.filter(function (it) { return it.fiyat !== 0; });
    $('kolSay').innerHTML = '<b>' + ozel.filter(function (it) { return sahipMi(it.id); }).length + '</b> / ' + ozel.length;
    var liste = KAT.filter(function (it) { return it.tur === kolTur; }).sort(function (a, b) { return (NAD_SIRA[EK.nadirlik(a)] - NAD_SIRA[EK.nadirlik(b)]) || ((a.fiyat || 0) - (b.fiyat || 0)); });
    if (!kolSecili || !EK.item(kolSecili) || EK.item(kolSecili).tur !== kolTur) kolSecili = kus[kolTur];
    var sx = $('kolIzgara').scrollLeft, sy = $('kolIzgara').scrollTop, cx = $('kolSekmeler').scrollLeft;
    $('kolSekmeler').innerHTML = Object.keys(EK.TURLER).map(function (t) {
      var y = kolTurYeni(t);
      return '<button type="button" class="m3-cip" role="tab" data-kol="' + t + '" aria-selected="' + (t === kolTur) + '"' + (y ? ' aria-label="' + tx('{t}, yeni eşya var', { t: turAd(t) }) + '"' : '') + '>' + turIk(t) + '<span>' + turAd(t) + '</span>' + (y ? '<i class="g-rozet-nokta" aria-hidden="true"></i>' : '') + '</button>';
    }).join('');
    $('kolIzgara').setAttribute('aria-label', turAd(kolTur));
    var bos = (kolTur === 'cerceve' || kolTur === 'rozet') && !liste.some(function (x) { return x.fiyat !== 0 && sahipMi(x.id); }) ? '<p class="k3-bos">' + tx(OD ? 'Rank çerçevesi ve rozeti ilk Ranked maçınla gelir.' : kolTur === 'cerceve' ? 'Henüz çerçeven yok. Çerçeve ve rozetler sezon şeridinden gelir.' : 'Henüz rozetin yok. Çerçeve ve rozetler sezon şeridinden gelir.') + '</p>' : '';
    $('kolIzgara').innerHTML = liste.map(k3Kart).join('') + bos;
    $('kolIzgara').scrollLeft = sx; $('kolIzgara').scrollTop = sy; $('kolSekmeler').scrollLeft = cx; kartResimleri('kolIzgara'); if (CILA) cipGor($('kolSekmeler'), cx);
    var it = EK.item(kolSecili); if (it) $('k3Bilgi').innerHTML = k3Bilgi(it);
    if (current === 'ekKoleksiyon') k3Olcu();
  }
  // Izgarada en üstte hep tam sıra durur: alt pay, son konum da bir sıra başına denk gelsin diye ayarlanır; seçilen kart bütünüyle görünür alana kayar
  function k3Izgara() { return $('ekKoleksiyon').classList.contains('izgara'); }
  function k3IzgaraGor(yumusak) {
    var g = $('kolIzgara'), K = [].slice.call(g.querySelectorAll('.k3-kart')), boy = g.clientHeight, T = [], s = null, son = 0, PAY = 8; if (!K.length || !boy) return;
    g.style.paddingBottom = '14px'; var gt = g.getBoundingClientRect().top - g.scrollTop;
    K.forEach(function (k) { var r = k.getBoundingClientRect(), t = r.top - gt, a = t + r.height; if (!T.length || t - T[T.length - 1] > 4) T.push(t); son = Math.max(son, a); if (k.getAttribute('aria-selected') === 'true') s = [t, a]; });
    var bos = g.querySelector('.k3-bos'); if (bos) son = Math.max(son, bos.getBoundingClientRect().bottom - gt);
    var enCok = son + 14 - boy, ust = T.filter(function (t) { return t - PAY >= enCok - 1; })[0]; if (enCok > 1 && ust != null) g.style.paddingBottom = Math.ceil(14 + ust - PAY - enCok) + 'px';
    if (!s) return; var y = g.scrollTop, hedef = y;
    if (s[0] - PAY < y - 1) hedef = s[0] - PAY; else if (s[1] + 6 > y + boy) { hedef = T.filter(function (t) { return s[1] + 6 <= t - PAY + boy; })[0]; if (hedef == null || hedef > s[0]) hedef = s[0]; hedef -= PAY; }
    if (Math.abs(hedef - y) > 1) g.scrollTo({ top: hedef, behavior: yumusak && !reduceMotion ? 'smooth' : 'auto' });
  }
  function k3SecGor(yumusak) {
    if (k3Izgara()) { k3IzgaraGor(yumusak); cipGor($('kolSekmeler')); return; }
    var s = document.querySelector('#kolIzgara [aria-selected="true"]'); if (s && s.scrollIntoView) s.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    if (CILA) { cipGor($('kolSekmeler')); return; }
    var c = document.querySelector('#kolSekmeler [aria-selected="true"]'); if (c && c.scrollIntoView) c.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  // sahnenin yeri (ekran koordinatı): r 390×844'te ~78, kısa ekranda küçülür (en az 28)
  function k3Olcu() {
    var K = $('ekKoleksiyon'), S = $('k3Sahne'); if (!K || !S || K.hidden) return;
    var kr = K.getBoundingClientRect(), sr = S.getBoundingClientRect(), kt = sr.top - kr.top, kh = sr.height;
    if (kh < 10) return;
    var iz = k3Izgara() && kh < 190 ? 12 : 0; // kısa ekranda ızgara: kanca başlık satırına biraz sokulur, karakter büyük kalır
    var r = Math.round(Math.max(28, Math.min(78, iz ? 78 : kh * 0.27, kr.width * 0.2, (kh - 30 + iz) / 3.48))), cy = kt + kh - r * 1.32, ay = kt + 14 - iz; // v0.99.80: en uzun başlık (silindir, bere) ile halka arasında görünür ip kalsın
    k3Yer = { ax: kr.width / 2, ay: ay, ip: Math.max(r * 1.6, cy - ay), r: r, kt: kt, kh: kh };
    var b = $('k3Cira'), d = Math.round(r * 2.6);
    b.style.width = b.style.height = d + 'px'; b.style.left = (kr.width / 2 - d / 2) + 'px'; b.style.top = (k3Yer.ay + k3Yer.ip - d / 2 - kt) + 'px';
  }
  function k3Baslat() {
    var cv = $('k3Cv'); cancelAnimationFrame(kolRaf);
    k3Olcu();
    (function tick(now) {
      if (current !== 'ekKoleksiyon' && !(kG && kG.yon > 0)) { kolRaf = 0; return; }
      k3Kare(cv, now);
      kolRaf = requestAnimationFrame(tick);
    })(performance.now());
  }
  function k3Kare(cv, now) {
    var f = fitCanvas(cv), c = f.ctx, w = f.w, h = f.h, t = now / 1000, Y = k3Yer;
    c.clearRect(0, 0, w, h);
    if (!Y) return;
    var EK = window.KuyuEkonomi, it = EK.item(kolSecili), ek = {}; if (it) ek[it.tur] = it.id;
    var L = G.gorunumIle(ek), sus = kolTur === 'cerceve' || kolTur === 'rozet', boy = Y.ay + Y.ip + Y.r * 1.4, kg = kgCira('kol', boy, now);
    var genlik = reduceMotion ? 0 : kolTur === 'iz' ? 0.42 : 0.035, it2 = k3Itki && now - k3Itki.t0 < 2200 ? k3Itki : null;
    var aci = genlik * Math.sin(t * (kolTur === 'iz' ? 1.7 : 1.9)) + (it2 && !reduceMotion ? it2.a * Math.exp(-(now - it2.t0) / 450) * Math.sin((now - it2.t0) / 95) : 0) + kg.aci;
    var cx = Y.ax + Math.sin(aci) * Y.ip, cy = Y.ay + Math.cos(aci) * Y.ip;
    // ışık konisi yukarıdan Çıra'ya, arkasında sıcak parıltı, birkaç ateşböceği
    if (CILA) cKoni(c, Y.ax, w * 0.12, w * 0.44, Y.kt + Y.kh, '255,222,170', 0.066);
    else { c.fillStyle = 'rgba(255,222,170,.055)';
    c.beginPath(); c.moveTo(Y.ax - w * 0.12, 0); c.lineTo(Y.ax + w * 0.12, 0); c.lineTo(Y.ax + w * 0.44, Y.kt + Y.kh); c.lineTo(Y.ax - w * 0.44, Y.kt + Y.kh); c.closePath(); c.fill(); }
    for (var i = 0; i < 9; i++) {
      var fx = (i * 97 % w) + (reduceMotion ? 0 : Math.sin(t * 0.4 + i) * 14), fy = 70 + (i * 131 % Math.max(60, Y.kt + Y.kh - 60)) + (reduceMotion ? 0 : Math.cos(t * 0.33 + i * 2) * 10), fa = 0.25 + 0.35 * Math.max(0, Math.sin(t * 1.3 + i * 1.7));
      c.fillStyle = 'rgba(232,242,124,' + fa.toFixed(2) + ')'; c.beginPath(); c.arc(fx, fy, 2.2, 0, 6.29); c.fill();
    }
    c.save(); c.translate(0, kg.dy);
    if (kolTur === 'kombo' && !reduceMotion) { var kq = 1 - (t % 1.5) / 0.5; if (kq > 0) window.KuyuOdulCiz.kombo(c, L.kombo, cx, cy, Math.sin(aci), -Math.cos(aci), kq, Y.r * 0.62); } // kombo izi: 1,5 sn'de bir, oyundaki gibi kısa
    if (sus) {
      var sh = Math.min(Y.kh, 220); c.translate(0, Y.kt + (Y.kh - sh) / 2); susOnizle(c, w, sh, now, it, true);
    } else {
      var bak = { x: Math.sin(t * 0.8) * 0.5, y: -0.3 };
      if (k3Ptr && now - k3Ptr.t < 2500) bak = { x: Math.max(-1, Math.min(1, (k3Ptr.x - cx) / 120)), y: Math.max(-1, Math.min(1, (k3Ptr.y - cy) / 120)) };
      asiliCira(c, Y, aci, L, now, { iz: kolTur === 'iz' && !reduceMotion, genlik: genlik, izHiz: 1.7, kgAci: kg.aci, alev: kolTur === 'alev', bak: bak });
    }
    c.restore();
  }
  // v0.99.80: Koleksiyon sahnesinin asılı Çıra'sı (ışık, iz, alev, ip, kanca, halka, Çıra), Market ürün sayfası önizlemesi de bunu kullanır
  // Y: { ax, ay (halka), ip, r }, aci: ipin açısı, o: { iz, genlik, izHiz, kgAci, alev, bak }
  function asiliCira(c, Y, aci, L, now, o) {
    var t = now / 1000, cx = Y.ax + Math.sin(aci) * Y.ip, cy = Y.ay + Math.cos(aci) * Y.ip;
    var pg = c.createRadialGradient(cx, cy, Y.r * 0.4, cx, cy, Y.r * 3);
    pg.addColorStop(0, 'rgba(255,150,70,.26)'); pg.addColorStop(1, 'rgba(255,150,70,0)');
    c.fillStyle = pg; c.fillRect(cx - Y.r * 3, cy - Y.r * 3, Y.r * 6, Y.r * 6);
    if (o.iz) { // uçuş izi: sallanmanın son ~1 sn'lik yolu (açıdan hesaplanır, kare hızına bağlı değil)
      c.strokeStyle = L.iz === 'atki' ? G.renk(L.atki, now) : G.renk(L.iz, now); c.lineCap = 'round';
      var izN = 16, ox = cx, oy = cy;
      for (var k = 1; k <= izN; k++) {
        var ak = o.genlik * Math.sin((t - k * 0.06) * o.izHiz) + (o.kgAci || 0), nx = Y.ax + Math.sin(ak) * Y.ip, ny = Y.ay + Math.cos(ak) * Y.ip;
        c.globalAlpha = 0.9 * (1 - k / (izN + 1)); c.lineWidth = Y.r * 0.62 * (1 - k / (izN + 1));
        c.beginPath(); c.moveTo(ox, oy); c.lineTo(nx, ny); c.stroke(); ox = nx; oy = ny;
      }
      c.globalAlpha = 1;
    }
    if (o.alev) G.alevCiz(c, cx, cy, Y.r, now, 1 + Math.floor(t / 1.6) % 3, L.alev, L.alev2);
    c.strokeStyle = G.renk(L.ip, now); c.lineWidth = Math.max(2.5, Y.r * 0.06); c.lineCap = 'round';
    var cs = Math.max(6, Y.r * 0.16), ks = Math.max(1.7, Y.r / 26);
    c.beginPath(); c.moveTo(Y.ax, Y.ay + cs * 0.6); c.lineTo(cx, cy - Y.r * 0.9); c.stroke();
    if (window.KuyuKarakter && window.KuyuKarakter.ipSus) window.KuyuKarakter.ipSus(c, L.ipSekil, Y.ax, Y.ay + cs * 0.6, cx, cy - Y.r * 0.9, c.lineWidth); // sezon ipinin süsü
    c.save(); c.translate(Y.ax, Y.ay - cs * 1.2); c.scale(ks, ks); G.kancaCiz(c, L.kanca, null, -Math.PI / 2); c.restore();
    ring(c, Y.ax, Y.ay, cs);
    hero(c, cx, cy, Y.r, o.bak || { x: Math.sin(t * 0.8) * 0.5, y: -0.3 }, null, L);
  }
  function k3Kur() {
    var K = $('ekKoleksiyon');
    K.classList.remove('askida'); K.classList.add('e3'); if (CILA && !/[?&]izgara=0(&|$)/.test(location.search)) K.classList.add('izgara'); // Görev 98: üç sütunlu ızgara (?izgara=0: eski tek satır şerit)
    K.innerHTML = '<canvas class="k3-cv" id="k3Cv" aria-hidden="true"></canvas>' +
      '<div class="k3-ust"><h2>' + tx('Koleksiyon') + '</h2><span class="g3-hap k3-sayac" id="kolSay"></span></div>' +
      '<div class="k3-sahne" id="k3Sahne"><button type="button" class="k3-cira" id="k3Cira" aria-label="' + tx('Çıra') + '"></button></div>' +
      '<div class="k3-bilgi" id="k3Bilgi"></div>' +
      '<div class="k3-sekme"><div class="m3-yatay" role="tablist" id="kolSekmeler" aria-label="' + tx('Koleksiyon türleri') + '"></div></div>' +
      '<div class="k3-serit"><div class="m3-yatay" role="listbox" id="kolIzgara"></div></div>';
    K.addEventListener('click', function (e) {
      var b = e.target.closest('[data-kol], [data-kol-id], [data-eylem], #k3Cira'); if (!b || !K.contains(b)) return;
      var EK = window.KuyuEkonomi, it = EK.item(kolSecili);
      if (b.dataset.kol) { kolTur = b.dataset.kol; kolSecili = null; renderKol(); $('kolIzgara').scrollLeft = 0; $('kolIzgara').scrollTop = 0; k3SecGor(); return; }
      if (b.dataset.kolId) { kolSecili = b.dataset.kolId; kolGordu(kolSecili); renderKol(); if (k3Izgara()) k3IzgaraGor(true); k3Itki = { t0: performance.now(), a: 0.18 }; return; }
      if (b.id === 'k3Cira') { k3Itki = { t0: performance.now(), a: 0.3 }; return; }
      if (!it) return;
      var ey = b.dataset.eylem;
      if (ey === 'kusan' || ey === 'cikar') {
        if (ey === 'kusan') { G.kusan(it.id); kolGordu(it.id); toast(tx('{ad} kuşanıldı', { ad: tx(it.ad) }), 1600); }
        else { if (it.yaris) G.odulBirak(it.tur); else G.kusan(EK.VARSAYILAN[it.tur]); toast(tx('{ad} çıkarıldı', { ad: tx(it.ad) }), 1600); }
        resimBellek = {}; if (his()) his().olay(ey, { el: $('k3Cira') }); else if (G.sfx) G.sfx.won(); renderKol(); k3Itki = { t0: performance.now(), a: 0.3 }; if (!his()) bocekUcur($('k3Sahne'));
        var yb = K.querySelector('.k3-eylem-d'); if (yb) yb.focus({ preventScroll: true });
      } else if (ey === 'market') { dolapTur = it.tur; openDolap(); urunAc(it.id); }
      else if (ey === 'haftalik') openYarisma('haftalik');
      else if (ey === 'oduller') odulAc();
      else if (ey === 'sezon') { if (!passAcik()) { toast(tx('{ad} {n}. bölümü geçince açılır', { ad: tx('Sezon'), n: acilisBul('gorev').n }), 1800); return; } openPass(); }
    });
    K.addEventListener('pointermove', function (e) { var r = K.getBoundingClientRect(); k3Ptr = { x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() }; });
    K.addEventListener('pointerdown', function (e) { var r = K.getBoundingClientRect(); k3Ptr = { x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() }; });
    window.addEventListener('resize', function () { if (current === 'ekKoleksiyon') k3Olcu(); });
    try { kolGorListe(); } catch (e) {} // eski kayıtlarda o an sende olanlar "görülmüş" sayılır
  }

  // ---------- v0.99.78 · Çıra → Koleksiyon geçişi G2 "Makara" (tur4/rapor.md §5, sistem.md §14.2) ----------
  // Ana ekranda Çıra'ya ya da Dolap madalyonuna dokununca ana ekrandaki Çıra ipiyle yukarı çekilir (0–290 ms), yan girişler yanlara,
  // üst ve alt bloklar dışarı kayar. Koleksiyon'un büyük Çıra'sı yukarıdan ipiyle iner ve sönümlü salınımla oturur (300–680 ms).
  // Hiçbir şey büyümez: boy farkı ekran dışında değişir. Koleksiyon'dan sekmeyle dönüş kısa sayfa geçişi (v0.99.136; eskiden aynı çizelge tersten, 346 ms).
  // İkinci dokunuş geçişi bitirir, hareket azaltmada geçiş yok (anlık).
  var KG_SURE = 680, kG = null;
  function kgYay(z) { return 1 - Math.exp(-6 * z) * Math.cos(z * 9); }
  function kgCik(x) { x = sinir(x); return 1 - Math.pow(1 - x, 3); }
  function kgGir(x) { x = sinir(x); return x * x * x; }
  // asılı Çıra'nın geçişteki kayması: boy = Çıra'nın tuvaldeki en alt noktası (ekran dışına çıkacak kadar çekilir)
  function kgCira(kim, boy, now) {
    if (!kG) return { dy: 0, aci: 0 };
    var q = sinir((now - kG.t0) / KG_SURE), cikan = (kG.yon > 0) === (kim === 'ana');
    if (cikan) return { dy: -(boy + 24) * kgGir(q / 0.42), aci: 0 };
    var z = sinir((q - 0.45) / 0.55), yz = kG.yon > 0 ? kgYay(z) : kgCik(z);
    return { dy: -(boy + 24) * (1 - yz), aci: kG.yon > 0 && !reduceMotion ? 0.2 * Math.exp(-4 * z) * Math.sin(z * 11) : 0 };
  }
  function kgStil(e, tf, op) { if (e) { e.style.transform = tf; e.style.opacity = op; } }
  function kgUygula(p) {
    var q = kG.yon > 0 ? p : 1 - p, u = kgCik(q / 0.45), w = kgCik((q - 0.42) / 0.45), A = $('ekAna'), K = $('ekKoleksiyon');
    kgStil(A.querySelector('.ana-ust'), 'translateY(' + (-12 * u) + 'px)', 1 - u);
    kgStil(A.querySelector('.e-baslik'), 'translateY(' + (-16 * u) + 'px)', 1 - u);
    kgStil(A.querySelector('.e-sol'), 'translateX(' + (-48 * u) + 'px)', 1 - u);
    kgStil(A.querySelector('.e-sag'), 'translateX(' + (48 * u) + 'px)', 1 - u);
    kgStil(A.querySelector('.e-alt'), 'translateY(' + (40 * u) + 'px)', 1 - u);
    kgStil(K.querySelector('.k3-ust'), '', w);
    ['k3Bilgi'].map($).concat([K.querySelector('.k3-sekme'), K.querySelector('.k3-serit')]).forEach(function (e) { kgStil(e, 'translateY(' + (24 * (1 - w)) + 'px)', w); });
  }
  function kgTemizle() {
    var A = $('ekAna'), K = $('ekKoleksiyon');
    ['.ana-ust', '.e-baslik', '.e-sol', '.e-sag', '.e-alt'].forEach(function (s) { kgStil(A.querySelector(s), '', ''); });
    ['.k3-ust', '#k3Bilgi', '.k3-sekme', '.k3-serit'].forEach(function (s) { kgStil(K.querySelector(s), '', ''); });
  }
  function kgGec() { // ekran değişimi (çizelgenin ortasında): sekme kayması yok
    if (kG.gecti) return; kG.gecti = true;
    gecisSessiz = true;
    try { if (kG.yon > 0) openKol(); else home(); } finally { gecisSessiz = false; }
  }
  function kgBitir() {
    if (!kG) return; var g = kG;
    cancelAnimationFrame(g.raf); kgGec(); kG = null; kgTemizle();
    document.removeEventListener('click', kgYut, true);
  }
  // İkinci dokunuş sona atlar. v0.99.133 (Görev 58; v0.99.136'ten beri herkeste, Görev 60): dokunuş yutulmaz, geçiş biter ve dokunulan düğme çalışır; ekran daha
  // değişmeden ana ekranda başka bir düğmeye dokunulursa (ör. OYNA) geçiş geri alınır
  function kgYut(e) {
    var b = e.target.closest ? e.target.closest('button, [role="tab"], a[href]') : null, kaydi = !b && basSon && $('ekAna').contains(basSon) ? basSon : null;
    if (kaydi) b = kaydi; // düğme geçişte parmağın altından kaydı: ilk değdiği düğme sayılır
    if (!b || b.id === 'eDolap' || b.classList.contains('e-cira')) { e.preventDefault(); e.stopPropagation(); kgBitir(); return; }
    if (!kG.gecti && $('ekAna').contains(b)) { cancelAnimationFrame(kG.raf); kG = null; kgTemizle(); document.removeEventListener('click', kgYut, true); } else { kgBitir(); if (kaydi) { e.preventDefault(); e.stopPropagation(); } return; }
    if (kaydi) { e.preventDefault(); e.stopPropagation(); kaydi.click(); }
  }
  function kolGecis(yon) {
    var uygun = YENI && !reduceMotion && !kG && !gB && !anyPencere() && (yon > 0 ? current === 'ekAna' : current === 'ekKoleksiyon');
    if (!uygun) { if (yon > 0) openKol(); else home(); return; }
    kG = { yon: yon, t0: performance.now(), raf: 0, gecti: false };
    if (yon > 0) { kolSecili = null; renderKol(); }
    kgUygula(0);
    setTimeout(function () { if (kG) document.addEventListener('click', kgYut, true); }, 0);
    (function kare(now) {
      if (!kG) return;
      var p = sinir((now - kG.t0) / KG_SURE);
      if (p >= 0.45) kgGec();
      if (p >= 1) { kgBitir(); return; }
      kgUygula(p);
      kG.raf = requestAnimationFrame(kare);
    })(performance.now());
  }
  if (YENI) k3Kur();

  // ---------- bölümler ----------
  // Gruplar: 1–6 Öğrenme (el yapımı), sonra 10'arlı. Sıradaki bölüm = geçilmemiş ilk bölüm.
  var listUpto = 0, filtre = 'tumu';
  // v0.92–v0.93: Hikâye 83 kısa bölüm (dört bölge) + ikinci yolculuk (84–166, aynı dört bölge); her bölge bir grup
  function groupOf(n) { if (G.sarnicMi && G.sarnicMi(n)) { var q = G.sarnicKisim(n); return { a: q.a, b: q.b, ad: q.ad, bolge: 's' }; } var r = G.bolgeAraligi(n); return { a: r.a, b: r.b, ad: G.bolgeAdi(r.a), bolge: (r.ikinci ? '2-' : '1-') + r.bi }; } // bolge: haritadaki tabelanın data-bolge'si (v0.99.102, css/cila.css bölge vurgusu)
  function adOf(d) { return d.sarnic ? tx(d.name) : d.name; } // Sarnıç bölüm adları sözlükten (v0.99.51)
  function goalsOf(n) {
    var d = G.levelDef(n), ff = G.ffToplam(d); // v0.99.98: tek kaynak (game.js → ffToplam; zincir dahil bütün ateşböcekleri, sonuç kartıyla aynı)
    var b = (save().best || {})[n] || {};
    var got = Math.min(ff, b.ff || 0) + (b.perfect ? 1 : 0) + (b.flow ? 1 : 0);
    return { d: d, b: b, ff: ff, total: ff + 2, got: got, y: G.yildiz ? G.yildiz(b, ff) : 0 };
  }
  // v0.86 yıldızlar: geçilmiş kartın sağ üstünde 0–3★ (eskiden ✓ ya da ★); geçilmemişte yok.
  function kartIsaret(g, isNext) {
    if (isNext) return '<span class="etiket">Sıradaki</span>';
    if (!g.b.done) return '';
    return G.yildizHtml ? G.yildizHtml(g.y, 'bk-yildiz') : '<span class="tik" aria-hidden="true">' + IK.svg('tik') + '</span>';
  }
  function nextLevel() { var best = save().best || {}, n = 1; while (best[n] && best[n].done && n <= G.bolumSayi) n++; return n; }
  // v0.99.51 iki yol: liste haritanın sekmesindeki yolu (haritadan) ya da etkin yolu listeler
  var listeYol = 'kuyu';
  function yolNext(y) { if (y !== 'sarnic') return nextLevel(); return G.yolSiradaki('sarnic') + (G.yolBitti('sarnic') ? 1 : 0); }
  function openLevels(yol) {
    listeYol = yol || (current === 'ekHarita' ? hrYol : (G.etkinYol ? G.etkinYol() : 'kuyu'));
    if (listeYol === 'sarnic' && !(G.sarnicAcik && G.sarnicAcik())) listeYol = 'kuyu';
    var s = save(), nx = nextLevel();
    listUpto = G.bolumSayi;
    renderLevels();
    show('ekBolumler');
    // sıradaki bölüme kaydır
    var el = $('liste').querySelector('[data-siradaki]');
    var ek = $('ekBolumler');
    if (el) ek.scrollTop = Math.max(0, el.offsetTop - ek.clientHeight / 2 + el.offsetHeight / 2); else ek.scrollTop = 0;
  }
  function renderLevels() {
    var sy = listeYol === 'sarnic', ilk = sy ? G.sarnicIlk : 1, son = sy ? G.sarnicSon : listUpto;
    var s = save(), best = s.best || {}, nx = yolNext(listeYol), h = '', shown = 0;
    var doneAll = 0, gotAll = 0, totAll = 0, yAll = 0;
    Object.keys(best).forEach(function (k) {
      if (!best[k].done || +k < ilk || +k > (sy ? son : G.bolumSayi)) return; // v0.99.51: yalnız bu yolun bölümleri
      var g = goalsOf(+k); doneAll++; gotAll += g.got; totAll += g.total; yAll += g.y;
    });
    $('ozetGecilen').textContent = doneAll;
    $('ozetHedef').textContent = gotAll + '/' + totAll;
    if ($('ozetYildiz')) $('ozetYildiz').textContent = yAll + '/' + (sy ? son - ilk + 1 : G.bolumSayi) * 3;
    $('ozetCubuk').style.width = (totAll ? Math.round(gotAll / totAll * 100) : 0) + '%';
    for (var ga = ilk; ga <= son;) {
      var gr = groupOf(ga), cards = '', gDone = 0, gGot = 0, gTot = 0, gY = 0;
      for (var n = gr.a; n <= gr.b; n++) {
        var g = goalsOf(n), b = g.b, done = !!b.done, full = done && g.got >= g.total, isNext = n === nx, kilitli = !G.acikMi(n);
        gTot += g.total; gGot += g.got; gY += g.y; if (done) gDone++;
        if (filtre === 'eksik' && !(done && !full) && !isNext) continue;
        var dots = '';
        for (var k = 0; k < g.ff; k++) dots += '<i class="' + (k < (b.ff || 0) ? 'var' : '') + '"></i>';
        dots += '<i class="m' + (b.perfect ? ' var' : '') + '"></i><i class="m' + (b.flow ? ' var' : '') + '"></i>';
        cards += '<button type="button" class="bkart' + (done ? ' gecildi' : '') + (full ? ' tam' : '') + (isNext ? ' siradaki' : '') + (kilitli ? ' kilitli' : '') + '" data-n="' + n + '"' +
          (isNext ? ' data-siradaki aria-current="true"' : '') + ' aria-label="' + tx('Bölüm {n}, {ad}', { n: n, ad: adOf(g.d) }) + (done ? ', ' + tx('geçildi, {y} yıldız', { y: g.y }) : kilitli ? ', ' + tx('kilitli') : '') + ', ' + tx('{a}/{b} hedef', { a: g.got, b: g.total }) + '">' +
          '<span class="bk-ust"><span class="no">' + n + '</span>' + (kilitli ? '<span class="bk-kilit" aria-hidden="true">' + IK.svg('kilit', '', 18) + '</span>' : kartIsaret(g, isNext)) + '</span>' +
          '<b>' + adOf(g.d) + '</b><span class="rozet">' + dots + '</span></button>';
        shown++;
      }
      if (cards) {
        var pct = gTot ? Math.round(gGot / gTot * 100) : 0;
        h += '<div class="bgrup" data-bolge="' + gr.bolge + '"><div class="bgrup-ust"><b>' + (gr.ad ? gr.ad.split(' · ').map(function (p) { return tx(p); }).join(' · ') + ' · ' : '') + gr.a + '–' + gr.b + '</b><span>' + tx('{a}/{b} geçildi', { a: gDone, b: gr.b - gr.a + 1 }) + ' · ' + gY + '/' + (gr.b - gr.a + 1) * 3 + IK.svg('yildiz', '', 14) + '</span></div>' +
          '<div class="cubuk ince" aria-hidden="true"><i style="width:' + pct + '%"></i></div><div class="liste">' + cards + '</div></div>';
      }
      ga = gr.b + 1;
    }
    if (!shown) h = '<p class="bos">Eksik hedefi olan geçilmiş bölüm yok. Tümü sekmesinden yeni bölümlere geçebilirsin.</p>';
    $('liste').innerHTML = h;
    $('dahaBtn').hidden = true; // v0.62: liste sınırlı, hepsi görünür (v0.93: 166 bölüm)
  }
  $('liste').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-n]'); if (!b) return;
    var PKl = G.pilot ? G.pilot() : null; // v0.99.92: pilotun yıldız kapısı
    if (PKl && +b.dataset.n === PKl.kapi.bolum && PKl.eksik > 0 && !G.acikMi(+b.dataset.n) && G.acikMi(+b.dataset.n - 1) && (save().best[+b.dataset.n - 1] || {}).done) { toast(tx('{n} yıldız daha', { n: PKl.eksik }), 1800); return; }
    if (!G.acikMi(+b.dataset.n)) { toast(tx('Önce {n}. bölümü geç', { n: +b.dataset.n - 1 }), 1800); return; } // v0.94: sıralı ilerleme
    G.startLevel(+b.dataset.n);
  });

  // ---------- Hikâye haritası (v0.87, İstişare 6 A4; taslak docs/istisare-6/harita-taslak.html) ----------
  // Kuyu duvarı: 1. bölüm dipte, yukarı tırmanılır; bölgeler doku ve renkle ayrılır, her bölgenin dibinde kirişe asılı tabela.
  // Kilit yok (liste gibi her bölüme girilir). Bölüm geçildikten sonra harita açılınca Çıra ip atıp bir üst halkaya atlar
  // (save.haritaSon: haritada en son gösterilen halka; yalnız görünüş). Liste düğmesi bugünkü bölüm listesini açar.
  var HR = { ARALIK: 92, DIP: 190, UST: 240, XS: [0.30, 0.56, 0.74, 0.62, 0.34, 0.50], BOLGE: ['tas', 'maden', 'kristal', 'kule'] };
  // v0.90: tek duvar. Tuğlalar her yerde aynı (simetrik, yarı saydam); altındaki renk yukarı doğru bölgeden bölgeye yavaşça geçer.
  // İkinci yolculuk aynı sırayla, biraz daha gece. Sıradaki bölümün üstü giderek kararır: yukarıdaki bölümler zor seçilir.
  var HR_RENK = ['#222b2d', '#30241a', '#251f45', '#1b2a44'], HR_RENK2 = ['#1c2330', '#2a1f28', '#211b3d', '#17223a'];
  var hrKonum = {}, hrH = 0, hrCiraN = 1, hrRaf = 0, hrUcus = null, hrSavrulT = 0, hrSonW = 0, hrAcikN = 0;
  var HR_IK = {
    // v0.99.20: bölge tabelasının feneri (bölge bitince yanar)
    fener: IK.al('hr-fener', { boy: 16 }),
    // v0.99.19: kraliçe ateşböceği tacı (dolu: alındı)
    tac: IK.al('hr-tac'),
    tacDolu: IK.al('hr-tacDolu'),
    gunes: IK.al('hr-gunes'),
    kagit: IK.al('hr-kagit')
  };
  // v0.99.51 iki yol: harita bir yolu çizer (hrYol). Kuyu 1–166 (bugünkü), Sarnıç 167–206 (dört kısım). Sekmeler kirişte, "Hikâye" tabelasının yerinde.
  var hrYol = 'kuyu', HR_RENK_S = ['#11302c', '#14403a', '#17463f', '#1b4d46'];
  function hrSarnic() { return hrYol === 'sarnic'; }
  function hrIlk() { return hrSarnic() ? G.sarnicIlk : 1; }
  function hrSon() { return hrSarnic() ? G.sarnicSon : G.bolumSayi; }
  function hrNext() { return yolNext(hrYol); }
  function hrSonAnahtar() { return hrSarnic() ? 'haritaSonS' : 'haritaSon'; }
  function hrBuyuk(n) { return n === (G.sarnicMi && G.sarnicMi(n) ? G.sarnicKisim(n).b : G.bolgeAraligi(n).b); } // bölge (Sarnıç'ta kısım) sonu: büyük halka
  function hrYaricap(n) { return hrBuyuk(n) ? 34 : 28; }
  function hrUstten(y) { return hrH - y; }
  // aşağıdan yukarı yerleşim: her bölge bir bant (v0.92: kısa bölümlerde 18–24 halka); bandın dibinde kiriş ve tabela, ikinci yolculuk öncesi ek tabela
  function hrYerlesim(W) {
    var bantlar = [], y = HR.DIP, ARL = hrSarnic() ? G.sarnicKisimlar.map(function (q, i) { return { bi: i, a: q.a, b: q.b, ikinci: false, ad: q.ad, kisim: true }; }) : G.bolgeAraliklari;
    hrKonum = {};
    ARL.forEach(function (r, g) {
      var alt = y, ikinciBas = r.ikinci && (g === 0 || !ARL[g - 1].ikinci);
      if (ikinciBas) y += 130;
      var tabelaY = y + 64; y += 146;
      for (var n = r.a, k = 0; n <= r.b; n++, k++) { hrKonum[n] = { x: Math.round(HR.XS[k % 6] * W), y: y }; y += HR.ARALIK; }
      y += 10;
      bantlar.push({ g: g, r: r, alt: alt, ust: y, tabelaY: tabelaY, ikinciBas: ikinciBas });
    });
    hrH = y + HR.UST;
    bantlar[bantlar.length - 1].ust = hrH;
    return bantlar;
  }
  function hrCiz(ciraN) {
    var duvar = $('hrDuvar'), W = duvar.clientWidth || 360, bantlar = hrYerlesim(W), sira = hrNext(), h = '', toplam = 0, gs = [], I = hrIlk(), S = hrSon(), sy = hrSarnic();
    for (var n = I; n <= S; n++) { gs[n] = goalsOf(n); toplam += gs[n].y; }
    duvar.classList.toggle('sarnic', sy);
    hrSonW = W;
    duvar.style.height = hrH + 'px';
    bantlar.forEach(function (b) {
      var ikinci = b.r.ikinci, a = b.r.a, son = b.r.b, top = 0;
      for (var m = a; m <= son; m++) top += gs[m].y;
      var ad = b.r.kisim ? tx(b.r.ad) : tx(String(G.bolgeAdi(a)).replace(' · ikinci yolculuk', '')) + (ikinci ? ' · II' : '');
      var ky = hrUstten(b.tabelaY + 30);
      h += '<div class="hr-bkiris" style="top:' + ky + 'px" aria-hidden="true"></div>';
      var yandi = G.i10 && gs[son].b.done; // v0.99.20 (İstişare 10): bölge bitince tabelada fener yanar
      h += '<div class="hr-btabela' + (yandi ? ' yandi' : '') + '" data-bolge="' + (b.r.kisim ? 's-' : ikinci ? '2-' : '1-') + b.r.bi + '" style="top:' + (ky + 32) + 'px;--egim:' + (b.g % 2 ? 2 : -2) + 'deg"><b>' + (yandi ? HR_IK.fener : '') + ad + '</b><small>' + a + '–' + son + ' · ' + top + '/' + (son - a + 1) * 3 + IK.svg('yildiz', '', 18) + '</small></div>';
      if (b.ikinciBas) h += '<div class="hr-btabela buyuk" style="top:' + hrUstten(b.alt + 78) + 'px;--egim:-1.5deg"><b>İkinci yolculuk</b><small>Su baştan izler</small></div>';
    });
    var renk = bantlar.slice().reverse().map(function (b) { return (b.r.kisim ? HR_RENK_S : b.r.ikinci ? HR_RENK2 : HR_RENK)[b.r.bi] + ' ' + (hrUstten((b.alt + b.ust) / 2) / hrH * 100).toFixed(2) + '%'; });
    duvar.style.setProperty('--hr-renk', 'linear-gradient(180deg, ' + renk.join(', ') + ')');
    var ilkSon = sy ? null : hrKonum[G.kisaSayi]; // ilk yolculuğun sonu: gün ışığı
    if (ilkSon) h += '<div class="hr-gun" style="top:' + hrUstten(ilkSon.y + 190) + 'px;height:300px" aria-hidden="true"></div>';
    h += '<div class="hr-gun tepe" style="top:60px;height:' + (HR.UST + 80) + 'px" aria-hidden="true"></div>';
    // ip: geçilen kısım krem, sonrası noktalı; halkalar arasında hafif sarkar
    var yolG = '', yolS = '';
    for (var i = I; i < S; i++) {
      var p = hrKonum[i], q = hrKonum[i + 1];
      var d = 'M' + p.x + ' ' + hrUstten(p.y) + ' Q' + (p.x + q.x) / 2 + ' ' + (hrUstten((p.y + q.y) / 2) + 16) + ' ' + q.x + ' ' + hrUstten(q.y) + ' ';
      if (i < sira) yolG += d; else yolS += d;
    }
    h += '<svg class="hr-ipler" width="' + W + '" height="' + hrH + '" aria-hidden="true"><path class="golge" d="' + yolG + '"/><path class="gecti" d="' + yolG + '"/><path class="sonra" d="' + yolS + '"/></svg>';
    var T = window.KuyuBolumler, PK = !sy && G.pilot ? G.pilot() : null; // v0.99.92: pilotun yıldız kapısı (kilit ve "n yıldız daha")
    for (var r = I; r <= S; r++) {
      var g = gs[r], done = !!g.b.done, kapi = !!(PK && r === PK.kapi.bolum && !done && PK.eksik > 0);
      var durum = done ? 'gecildi' : kapi ? 'bekliyor kilitli' : r === sira ? 'siradaki' : G.acikMi(r) ? 'bekliyor' : 'bekliyor kilitli', final = hrBuyuk(r), tf = T && r <= G.kisaSayi ? T.kisaBul(r) : null;
      h += '<button type="button" class="hr-halka ' + durum + (kapi ? ' kapi' : '') + (final ? ' final' : '') + (r > G.kisaSayi && !sy ? ' ikinci' : '') + (G.i10 && done && g.y >= 3 ? ' tam3' : '') + '" data-n="' + r + '" style="left:' + hrKonum[r].x + 'px;top:' + hrUstten(hrKonum[r].y) + 'px"' +
        (durum === 'siradaki' ? ' aria-current="step"' : '') + ' aria-label="' + tx('Bölüm {n}, {ad}', { n: r, ad: adOf(g.d) }) + (done ? ', ' + tx('{n} yıldız', { n: g.y }) : durum === 'siradaki' ? ', ' + tx('sıradaki') : !G.acikMi(r) ? ', ' + tx('kilitli') + (kapi ? ', ' + tx('{n} yıldız daha', { n: PK.eksik }) : '') : '') + '">' +
        '<i class="h" aria-hidden="true"></i><span class="no" aria-hidden="true">' + r + '</span>' +
        (durum === 'bekliyor kilitli' ? '<span class="hr-kilit" aria-hidden="true">' + IK.svg('kilit', '', 18) + '</span>' : '') +
        (kapi ? '<span class="hr-kapi ' + (hrKonum[r].x > W / 2 ? 'sol' : 'sag') + '" aria-hidden="true">' + G.yildizHtml(1, 'hr-kapi-y') + tx('{n} yıldız daha', { n: PK.eksik }) + '</span>' : '') +
        (final ? HR_IK.gunes : tf && tf.not && r <= G.kisaSayi ? HR_IK.kagit : !sy && G.kraliceBolum && G.kraliceBolum(r) ? (g.b.kralice ? HR_IK.tacDolu : HR_IK.tac) : '') +
        (done ? G.yildizHtml(g.y, 'hr-yildiz') : '') +
        (durum === 'siradaki' ? '<span class="hr-sira" aria-hidden="true">Sıradaki</span>' : '') + '</button>';
    }
    h += '<div class="hr-dip" aria-hidden="true"></div>';
    // karanlık: sıradaki halkanın biraz üstünden tepeye doğru koyulaşır (halkalar dokunulabilir kalır)
    if (hrKonum[sira]) h += '<div class="hr-karanlik" style="height:' + Math.max(0, hrUstten(hrKonum[sira].y) - 54) + 'px" aria-hidden="true"></div>';
    // v0.96: kilit perdesi. Sıradakinin HR_PERDE bölüm üstünden yukarısı tamamen karanlık; bölüm geçtikçe perde yukarı kayar.
    // v0.97: perde 12 bölüm üstte; "Karanlık" tabelası duvarda değil, en üste gelince kirişten iple iner (#hrUstTabela)
    h += aclTabelalar(W); // v0.99.41 açılış yolu (a); perdenin altında kalır
    if (!sy) h += ogrIsaret(W); // v0.99.44 öğretici bölüm işareti; tabeladan sonra (aynı halkadaysa öbür yan)
    var perdeN = sira + HR_PERDE; hrPerdeY = 0;
    if (sira <= S && hrKonum[perdeN]) {
      hrPerdeY = Math.max(0, hrUstten(hrKonum[perdeN].y) - 70);
      h += '<div class="hr-perde" style="height:' + hrPerdeY + 'px" aria-hidden="true"></div>';
    }
    h += '<svg class="hr-atis" width="' + W + '" height="' + hrH + '" aria-hidden="true"><line id="hrAtisIp" x1="0" y1="0" x2="0" y2="0"/></svg>';
    h += '<canvas class="hr-cira" id="hrCira" width="128" height="168" aria-hidden="true"></canvas>';
    duvar.innerHTML = h;
    $('hrToplamSayi').textContent = toplam + '/' + (S - I + 1) * 3;
    $('hrToplam').setAttribute('aria-label', tx('toplam {n} yıldız', { n: toplam }));
    hrCiraKoy(ciraN || Math.min(sira, S));
    aclHap();
    hrSekmeler();
  }
  // Çıra halkanın altında iple asılı: tuval 64×84, ipin bağlandığı nokta tuvalin tepesi (32, 0)
  function hrAsili(n) { var k = hrKonum[n]; return { x: k.x - 32, y: hrUstten(k.y) + hrYaricap(n) - 6 }; }
  function hrCiraKoy(n) {
    hrCiraN = n; var c = $('hrCira'), p = hrAsili(n);
    if (!c) return;
    c.style.left = p.x + 'px'; c.style.top = p.y + 'px';
    // Çıra'nın asılı olduğu geçilmiş halkada (hikâye bitince son bölüm) yıldızlar yana kayar, Çıra'nın altında kalmasın
    $('hrDuvar').querySelectorAll('.hr-halka.cira-burada').forEach(function (b) { b.classList.remove('cira-burada'); });
    var hb = $('hrDuvar').querySelector('.hr-halka[data-n="' + n + '"]'); if (hb) hb.classList.add('cira-burada');
  }
  function hrKaydir(n, yumusak) {
    var k = $('hrKuyu'), t = hrUstten(hrKonum[n].y) - k.clientHeight * 0.55;
    k.scrollTo({ top: Math.max(hrEnUst(), t), behavior: yumusak && !reduceMotion ? 'smooth' : 'auto' });
  }
  // kaydırma sınırı: perdenin biraz altı ekranın tepesine gelir.
  // v0.97: sınırın HR_ESNEK px ötesine kadar kaydırılabilir (karanlığa bakılır), bırakınca yumuşakça sınıra geri kayar.
  // En üste gelince "Karanlık · Bölüm geçtikçe açılır" tabelası kirişin altından iple iner; aşağı inince geri çekilir.
  var HR_PERDE = 12, HR_ESNEK = 150, hrPerdeY = 0, hrGeriT = 0, hrDokunuyor = false;
  function hrEnUst() { return hrPerdeY ? Math.max(0, hrPerdeY - 120) : 0; }
  function hrUstTabela(ac) { var t = $('hrUstTabela'); if (t && t.classList.contains('iner') !== ac) t.classList.toggle('iner', ac); }
  function hrGeriKay() {
    var k = $('hrKuyu'), m = hrEnUst();
    if (!m || hrDokunuyor || hrUcus || hrKay || k.scrollTop >= m - 1) return;
    k.scrollTo({ top: m, behavior: reduceMotion ? 'auto' : 'smooth' });
  }
  $('hrKuyu').addEventListener('scroll', function () {
    hrDonGuncelle();
    var m = hrEnUst();
    if (!m) { hrUstTabela(false); return; }
    if (this.scrollTop < m - HR_ESNEK) this.scrollTop = m - HR_ESNEK;
    hrUstTabela(this.scrollTop <= m + 24);
    clearTimeout(hrGeriT); hrGeriT = setTimeout(hrGeriKay, 160);
  }, { passive: true });
  $('hrKuyu').addEventListener('touchstart', function () { hrDokunuyor = true; hrKay = null; clearTimeout(hrGeriT); }, { passive: true });
  $('hrKuyu').addEventListener('wheel', function () { hrKay = null; }, { passive: true });
  function hrBirak() { hrDokunuyor = false; clearTimeout(hrGeriT); hrGeriT = setTimeout(hrGeriKay, 160); }
  $('hrKuyu').addEventListener('touchend', hrBirak, { passive: true });
  $('hrKuyu').addEventListener('touchcancel', hrBirak, { passive: true });
  function hrAtisIp(x1, y1, x2, y2) { var l = $('hrAtisIp'); if (!l) return; l.setAttribute('x1', x1); l.setAttribute('y1', y1); l.setAttribute('x2', x2); l.setAttribute('y2', y2); }
  // Çıra çizimi: seçili karakter ve takılar (G.kahramanCiz); ipinde yavaşça sallanır, atlayınca savrulur
  function hrDongu() {
    cancelAnimationFrame(hrRaf);
    var c = $('hrCira'); if (!c) return;
    var hk = ekranOrani(), ctx = c.getContext('2d'), L = G.gorunum(); c.width = Math.round(64 * hk); c.height = Math.round(84 * hk);
    (function kare(now) {
      if (current !== 'ekHarita' || !document.body.contains(c)) return;
      var t = now / 1000, a = reduceMotion ? 0 : Math.sin(t * 1.8) * 0.07, s = (now - hrSavrulT) / 1000;
      if (!reduceMotion && s >= 0 && s < 1.2) a += Math.sin(s * 9) * 0.45 * Math.exp(-s * 3.2); // ipinde savrulma, sönerek
      ctx.setTransform(hk, 0, 0, hk, 0, 0); ctx.clearRect(0, 0, 64, 84);
      ctx.save(); ctx.translate(32, 0); ctx.rotate(hrUcus ? 0 : a); ctx.translate(-32, 0);
      if (!hrUcus) { ctx.strokeStyle = '#efe2c4'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(32, 0); ctx.lineTo(32, 30); ctx.stroke(); }
      G.kahramanCiz(ctx, 32, 46, 14, t, L, { x: 0, y: -0.6 });
      ctx.restore();
      hrRaf = requestAnimationFrame(kare);
    })(performance.now());
  }
  function hrDur() { cancelAnimationFrame(hrRaf); hrRaf = 0; hrUcus = null; hrKay = null; if (!$('hrKatman').hidden) hrKapat(true); }
  // atlama: ip hedef halkaya uzanır (0,26 sn) → Çıra kavisle atlar (0,52 sn) → ipinde savrulur
  // o (v0.97): { ip, uc } süreler (ms), takip: kamera her karede Çıra'yı izler (uzun ve hızlı atlamalar), sessiz: savrulmasın
  function hrAtla(a, b, bitti, o) {
    o = o || {};
    if (reduceMotion) { hrCiraKoy(b); hrKaydir(b, false); if (bitti) bitti(); return; }
    var bas = hrAsili(a), son = hrAsili(b), hx = hrKonum[b].x, hy = hrUstten(hrKonum[b].y) + 12, c = $('hrCira'), kuyu = $('hrKuyu');
    var IP = o.ip || 260, UC = o.uc || 520, t0 = performance.now(), ucus = { a: a, b: b }, izT = 0;
    hrUcus = ucus; hrDonGuncelle();
    // v0.99: kamera Çıra'ya sert kilitlenmez. Takipte her karede hedefe yumuşakça yaklaşır (sönümlü), sonunda kısa bir kaymayla oturur;
    // takip yoksa (sıradaki bölüme geçiş) baştan tek kesintisiz kayma.
    function izle(y, now) {
      var hedef = Math.max(hrEnUst(), y - kuyu.clientHeight * 0.55), dt = izT ? Math.min(0.05, (now - izT) / 1000) : 0.016; izT = now;
      kuyu.scrollTop += (hedef - kuyu.scrollTop) * (1 - Math.exp(-dt * 9));
    }
    if (!o.takip && !o.kamerasiz) hrKamKay(hrKamHedef(b), null, o.kam);
    // yedek (v0.97): kareler durursa (arka plan, yavaş cihaz) atlama süresinden biraz sonra kendiliğinden biter
    setTimeout(function () {
      if (hrUcus !== ucus) return;
      hrAtisIp(0, 0, 0, 0); hrUcus = null; hrCiraKoy(b);
      if (o.takip) kuyu.scrollTop = Math.max(hrEnUst(), son.y - kuyu.clientHeight * 0.55); else if (!o.kamerasiz) hrKaydir(b, false);
      if (bitti) bitti();
    }, IP + UC + 500);
    (function kare(now) {
      if (hrUcus !== ucus) return;
      if (current !== 'ekHarita' || !document.body.contains(c)) { hrUcus = null; return; }
      var t = now - t0, el = { x: bas.x + 32, y: bas.y + 34 }; // Çıra'nın eli
      if (t < IP) {
        var e = 1 - Math.pow(1 - t / IP, 3);
        hrAtisIp(el.x, el.y, el.x + (hx - el.x) * e, el.y + (hy - el.y) * e);
      } else if (t < IP + UC) {
        var u = (t - IP) / UC, k = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
        var cx = (bas.x + son.x) / 2, cy = Math.min(bas.y, son.y) - 46;
        var x = (1 - k) * (1 - k) * bas.x + 2 * (1 - k) * k * cx + k * k * son.x, y = (1 - k) * (1 - k) * bas.y + 2 * (1 - k) * k * cy + k * k * son.y;
        c.style.left = x + 'px'; c.style.top = y + 'px';
        hrAtisIp(hx, hy, x + 32, y + 34);
        if (o.takip) izle(y, now);
      } else {
        hrAtisIp(0, 0, 0, 0); hrUcus = null; hrCiraKoy(b); if (!o.sessiz) hrSavrulT = now;
        if (o.takip) hrKamKay(hrKamHedef(b)); else hrDonGuncelle();
        if (bitti) bitti();
        return;
      }
      requestAnimationFrame(kare);
    })(t0);
  }
  // v0.97: geçilmiş bir bölüme dokununca Çıra önce tek atışla oraya iner ve asılı bekler, bölüm sayfası sonra açılır.
  // v0.99 (İstişare 8 P0·1, Törehan 29/11): vazgeçilince kamera yerinde durur (eski 5 atlamalı geri tırmanış ve sert takip göz yoruyordu);
  // Çıra tek atışla sıradakine döner (hrGeriDon). Sıradaki halka ekranın dışındaysa altta
  // "Sıradakine dön" çıkar; basınca kamera tek ve kesintisiz kayar (hızlı başlar, yumuşak durur; en çok ~0,8 sn).
  function hrSira() { return Math.min(hrNext(), hrSon()); }
  function hrKamHedef(n) { var k = $('hrKuyu'); return Math.max(hrEnUst(), hrUstten(hrKonum[n].y) - k.clientHeight * 0.55); }
  var hrKay = null; // süren kamera kayması
  function hrKamKay(top, bitti, enCok) {
    var k = $('hrKuyu'), y0 = k.scrollTop, d = top - y0, ben = {};
    hrKay = null;
    if (reduceMotion || Math.abs(d) < 2) { k.scrollTop = top; hrDonGuncelle(); if (bitti) bitti(); return; }
    var sure = Math.min(enCok || 800, 260 + Math.sqrt(Math.abs(d)) * 8), t0 = performance.now(); // 1 bölüm ~0,34 sn, 50 bölüm ~0,8 sn
    hrKay = ben;
    (function kare(now) {
      if (hrKay !== ben) return;
      if (current !== 'ekHarita') { hrKay = null; return; }
      var u = Math.min(1, (now - t0) / sure), e = 1 - Math.pow(1 - u, 3);
      k.scrollTop = y0 + d * e;
      if (u < 1) { requestAnimationFrame(kare); return; }
      hrKay = null; hrDonGuncelle(); if (bitti) bitti();
    })(t0);
  }
  // sıradaki halka görünmüyorsa düğme çıkar; ok sıradakinin yönünü gösterir
  function hrDonGuncelle() {
    var b = $('hrDon'); if (!b) return;
    var s = hrSira(), k = $('hrKuyu'), goster = false, asagi = false;
    if (current === 'ekHarita' && hrKonum[s] && !hrUcus && !hrKay && $('hrKatman').hidden && !$('ekHarita').classList.contains('ileri')) {
      var y = hrUstten(hrKonum[s].y), ust = k.scrollTop + 70, alt = k.scrollTop + k.clientHeight - 90; // üstte kiriş, altta alt menü
      asagi = y > alt; goster = asagi || y < ust;
    }
    if (b.classList.contains('acik') !== goster) b.classList.toggle('acik', goster);
    b.classList.toggle('asagi', asagi);
    b.setAttribute('aria-hidden', goster ? 'false' : 'true'); b.tabIndex = goster ? 0 : -1;
  }
  $('hrDon').addEventListener('click', function () {
    var s = hrSira(); if (hrUcus || !hrKonum[s]) return;
    if (hrCiraN !== s) hrCiraKoy(s); // Çıra sıradaki halkada beklesin; kamera oraya kayar
    $('hrDon').classList.remove('acik');
    hrKamKay(hrKamHedef(s), function () { if (!reduceMotion) hrSavrulT = performance.now(); });
  });
  // v0.99.1 (Törehan 29/11): vazgeçilince Çıra kendiliğinden en son ulaşılan (sıradaki) bölüme döner: kancasını yukarı atar ve
  // tek atışta oraya çıkar. Kamera takip etmez, yerinde kalır; sıradakine bakmak için "Sıradakine dön".
  function hrGeriDon() {
    var s = hrSira();
    if (current !== 'ekHarita' || hrUcus || hrCiraN === s || !hrKonum[s]) { hrDonGuncelle(); return; }
    if (reduceMotion) { hrCiraKoy(s); hrDonGuncelle(); return; }
    hrAtla(hrCiraN, s, null, { ip: 200, uc: 460, kamerasiz: true });
  }
  // v0.99.20 (İstişare 10): bir bölge (ilk ya da ikinci yolculuk) ilk kez bitince haritaya dönüşte bölgenin halkaları
  // alttan üste sırayla kısa bir ışıkla parlar, tabeladaki fener tutuşur. Bir kez (save.hrTutus); ilk açılışta eski
  // kayıtlardaki bitmiş bölgeler sessizce görülmüş sayılır. Hareket azaltmada yalnız fener görünür.
  function hrTutus() {
    if (!G.i10 || hrSarnic()) return; // Sarnıç kısımlarında tutuşma yok (Kuyu bölgeleri)
    var s = save(), ilk = !s.hrTutus, yeni = [];
    if (ilk) s.hrTutus = {};
    G.bolgeAraliklari.forEach(function (r) {
      var k = (r.ikinci ? '2-' : '1-') + r.bi, bb = (s.best || {})[r.b];
      if (bb && bb.done && !s.hrTutus[k]) { s.hrTutus[k] = 1; if (!ilk) yeni.push({ r: r, k: k }); }
    });
    if (ilk || yeni.length) G.persist();
    if (reduceMotion) return;
    yeni.forEach(function (o) {
      var r = o.r, n = r.b - r.a + 1, adim = Math.min(90, 1400 / n), duvar = $('hrDuvar');
      for (var m = r.a; m <= r.b; m++) (function (m, i) {
        setTimeout(function () { var el = duvar.querySelector('.hr-halka[data-n="' + m + '"]'); if (el) el.classList.add('tutus'); }, 350 + i * adim);
      })(m, m - r.a);
      setTimeout(function () { var t = duvar.querySelector('.hr-btabela[data-bolge="' + o.k + '"]'); if (t) t.classList.add('tutusuyor'); if (G.sfx && G.sfx.firefly) G.sfx.firefly(); }, 350 + n * adim);
    });
  }
  function hrHata(e) { if (window.console && console.error) console.error('Hikâye haritası çizilemedi', e); }
  function openHarita(yol) {
    hrYol = yol || (G.etkinYol ? G.etkinYol() : 'kuyu'); // v0.99.51: etkin yolun sekmesi
    if (hrSarnic() && !(G.sarnicAcik && G.sarnicAcik())) hrYol = 'kuyu';
    var s = save(), sira = hrSira(), son = s[hrSonAnahtar()] || 0;
    var bas = son && son < sira && son >= hrIlk() ? sira - 1 : sira; // birden çok bölüm geçildiyse yalnız son atlama gösterilir
    show('ekHarita');
    try { hrCiz(bas); } catch (e) { hrHata(e); openLevels(hrYol); return; } // v0.99.115: çizim hatasında boş duvar yerine bölüm listesi
    hrKaydir(bas, false);
    hrDongu();
    if (bas !== sira) setTimeout(function () { if (current === 'ekHarita') hrAtla(bas, sira); }, 380);
    if (s[hrSonAnahtar()] !== sira) { s[hrSonAnahtar()] = sira; G.persist(); }
    hrDonGuncelle();
    hrTutus();
  }
  // Sıradaki bölüme geçiş (v0.94, İstişare 7 Faz 1): sonuç kartındaki "Bölüm N ›" haritayı açar, Çıra a'dan b'ye atlar
  // ve bölüm kendiliğinden başlar. Haritaya dokunmak beklemeyi keser (hemen başlar); başka ekrana geçilirse iptal.
  var ileriB = 0, ileriT = 0, ileriYedekT = 0;
  function ileriBasla() { if (!ileriB) return; var b = ileriB; ileriIptal(); G.startLevel(b); }
  function ileriDokun(e) { if (!ileriB) return; e.preventDefault(); e.stopPropagation(); ileriBasla(); }
  function ileriIptal() { ileriB = 0; clearTimeout(ileriT); clearTimeout(ileriYedekT); $('ekHarita').removeEventListener('pointerdown', ileriDokun, true); $('ekHarita').classList.remove('ileri'); }
  function ileri(a, b) {
    show('ekHarita');
    var yolA = G.yolOf ? G.yolOf(a) : 'kuyu', yolB = G.yolOf ? G.yolOf(b) : 'kuyu';
    hrYol = yolB;
    if (yolA !== yolB) a = b; // v0.99.51: öbür yola geçiş (83 → 167, yol bitince): Çıra o yolun halkasında bekler, atlama yok
    try { hrCiz(a); } catch (e) { hrHata(e); G.startLevel(b); return; } // v0.99.115: harita çizilemezse bölüm yine başlar
    hrKaydir(a, false); hrDongu();
    var s = save(), sira = hrSira();
    if (s[hrSonAnahtar()] !== sira) { s[hrSonAnahtar()] = sira; G.persist(); } // haritayı sonra açınca aynı atlama yinelenmesin
    hrTutus();
    ileriB = b;
    $('ekHarita').classList.add('ileri');
    $('ekHarita').addEventListener('pointerdown', ileriDokun, true);
    ileriT = setTimeout(function () {
      if (current !== 'ekHarita' || ileriB !== b) return;
      if (a === b) { if (!reduceMotion) hrSavrulT = performance.now(); ileriT = setTimeout(ileriBasla, 340); return; }
      hrAtla(a, b, function () { ileriT = setTimeout(ileriBasla, reduceMotion ? 250 : 50); }, { ip: 90, uc: 210, kam: 300 });
    }, reduceMotion ? 120 : 50); // v0.99.200 (Görev 100-A): düğmeden yeni bölüme ~0,5 sn (önce ~1,7 sn); atlama kalır, kısalır
    ileriYedekT = setTimeout(ileriBasla, 2200); // yedek: animasyon kareleri durursa (arka plan, yavaş cihaz) bölüm yine başlar
  }
  // bölüm sayfası
  function hrAc(n) {
    var PK = G.pilot ? G.pilot() : null, kb = save().best || {};
    if (PK && n === PK.kapi.bolum && !(kb[n] && kb[n].done) && PK.eksik > 0 && kb[n - 1] && kb[n - 1].done) { hrKapiAc(n, PK); return; } // v0.99.92: pilotun yıldız kapısı
    var ilkAcik = yolNext(G.yolOf ? G.yolOf(n) : 'kuyu');
    if (!G.acikMi(n)) { if (takim() && ilkAcik < n) hrKilitAc(n, ilkAcik); else toast(tx('Önce {n}. bölümü geç', { n: n - 1 }), 1800); return; } // v0.94: sıralı ilerleme
    var g = goalsOf(n), b = g.b, d = g.d, ffT = g.ff, done = !!b.done, IK = G.madalyaIkon || {};
    var ffVar = done && ffT > 0 && (b.ff || 0) >= ffT, pVar = done && !!b.perfect, aVar = done && !!b.flow, ip = G.yildizIpucu ? G.yildizIpucu(b, ffT) : '';
    var nxt = yolNext(G.yolOf ? G.yolOf(n) : 'kuyu');
    var bilgi = !done ? (n === nxt ? 'Sıradaki bölüm' : 'Henüz geçilmedi') :
      (b.time ? tx('En iyi {t} sn', { t: window.KuyuDil.ondalik(b.time, 1) }) : tx('Geçildi')) + (ip ? ' · ' + ip : g.y >= 3 && ffVar && pVar && aVar ? ' · ' + tx('bütün madalyalar') : ''); // v0.99.98: zincirli bölümde eski 3★ korunur ama madalya eksikse yazmaz
    var aclA = n === nextLevel() ? aclBurada(n) : null, sy = !!d.sarnic;
    function md(ok, ik, ad, alt, e) { return '<div class="hr-madalya' + (ok ? ' var' : '') + '" style="--e:' + e + 'deg">' + (ik || '') + '<b>' + ad + '</b><span>' + alt + '</span></div>'; }
    $('hrSayfa').innerHTML =
      '<div class="hr-s-ust"><span class="hr-s-no ' + (done ? 'gecildi' : n === nxt ? 'siradaki' : '') + '" aria-hidden="true">' + n + '</span>' +
      '<div class="hr-s-ad"><small>' + (sy ? tx(G.sarnicKisim(n).ad) : bolgeAd(n)) + '</small><h2 id="hrAd">' + adOf(d) + '</h2></div>' + G.yildizHtml(g.y, 'hr-s-yildiz') + '</div>' +
      (aclA ? '<p class="acl-sayfa">' + aclRozet(aclA) + '<span>' + tx('Bu bölümü geçince {ad} açılır', { ad: tx(ACL_KISA[aclA.id]) }) + '</span></p>' : '') + // v0.99.41 açılış yolu (d)
      '<div class="hr-madalyalar">' +
      md(ffVar, IK.ff, 'Ateşböceği', Math.min(b.ff || 0, ffT) + '/' + ffT, -2) +
      md(pVar, IK.perfect, 'Kusursuz', pVar ? tx('alındı') : tx('en çok {n} atış', { n: d.par }), 1.5) +
      md(aVar, IK.flow, 'Akış', aVar ? tx('alındı') : tx('hedef x{n}', { n: d.flow }), -1) + '</div>' +
      '<p class="hr-s-bilgi">' + bilgi + '</p>' +
      (d.kralice ? '<p class="hr-s-kralice' + (b.kralice ? ' alindi' : '') + '">' + HR_IK[b.kralice ? 'tacDolu' : 'tac'] + '<span>' + (b.kralice ? tx('Kraliçe ateşböceği alındı') : tx('Bu bölümde bir kraliçe ateşböceği var · +{n}', { n: window.KuyuEkonomi.KRALICE_ATES })) + '</span></p>' : '') +
      (d.hint ? '<p class="hr-s-ipucu">' + (sy ? tx(d.hint) : d.hint) + '</p>' : '') + // v0.94: oyundaki alt yazı kalktı, bölümün ipucu burada
      '<button type="button" class="ana buyuk genis" id="hrOyna">' + (done ? 'Tekrar oyna' : 'OYNA') + '</button>' +
      '<button type="button" class="metin-btn" id="hrVazgec">Vazgeç</button>';
    if (takim()) takim().sayfa('bolum', { n: n, hal: done ? 'gecildi' : n === nxt ? 'siradaki' : 'acik' });
    hrAcikN = n;
    hrKatmanAc();
    $('hrOyna').onclick = function () { hrKapat(true); G.startLevel(n); };
    $('hrVazgec').onclick = function () { hrKapat(); };
    $('hrOyna').focus({ preventScroll: true });
  }
  // v0.99.92 (Görev 26, ilk bölge pilotu): yıldız kapısının sayfası. Kaç yıldız eksik, hangi bölümlerde yıldız eksik (dokununca o
  // bölümün sayfası). Panel dili: g-kart, g-dugme (css/arayuz.css §6). Oyna yok: kapı yıldızla açılır.
  function hrKapiAc(n, PK) {
    var g = goalsOf(n), d = g.d, K = PK.kapi, liste = PK.eksikler.map(function (e) {
      return '<li><button type="button" class="pk-bolum" data-n="' + e.n + '" aria-label="' + tx('Bölüm {n}, {ad}', { n: e.n, ad: adOf(goalsOf(e.n).d) }) + ', ' + tx('{n} yıldız', { n: e.y }) + '">' +
        '<span class="pk-no" aria-hidden="true">' + e.n + '</span>' + G.yildizHtml(e.y, 'pk-y') + '</button></li>';
    }).join('');
    $('hrSayfa').innerHTML =
      '<div class="hr-s-ust"><span class="hr-s-no" aria-hidden="true">' + n + '</span>' +
      '<div class="hr-s-ad"><small>' + bolgeAd(n) + '</small><h2 id="hrAd">' + adOf(d) + '</h2></div>' + G.yildizHtml(0, 'hr-s-yildiz') + '</div>' +
      '<div class="pilot-kapi g-kart"><p class="pk-bas">' + IK.svg('kilit') + '<b>' + tx('{n} yıldız daha', { n: PK.eksik }) + '</b></p>' +
      '<p class="pk-alt">' + tx('Bu bölüm {a}–{b}. bölümlerden {y} yıldızla açılır. Şimdi {s} yıldızın var.', { a: K.ilk, b: K.son, y: K.yildiz, s: PK.yildiz }) + '</p>' +
      (liste ? '<p class="pk-alt">' + tx('Yıldızı eksik bölümler:') + '</p><ul class="pk-liste">' + liste + '</ul>' : '') + '</div>' +
      '<button type="button" class="metin-btn" id="hrVazgec">Vazgeç</button>';
    if (takim()) takim().sayfa('bolum', { n: n, hal: 'kapi', eksik: PK.eksik, yildiz: PK.yildiz, gerek: K.yildiz });
    hrAcikN = n;
    hrKatmanAc();
    Array.prototype.forEach.call($('hrSayfa').querySelectorAll('.pk-bolum'), function (b) { b.onclick = function () { hrAc(+b.dataset.n); }; });
    $('hrVazgec').onclick = function () { hrKapat(); };
    $('hrVazgec').focus({ preventScroll: true });
  }
  // v0.99.157, yalnız ?takim=1: kilitli bölüm bildirim yerine sayfa açar: neden kilitli ve sıradaki bölüme tek dokunuş (anahtar kapalıyken bildirim)
  function hrKilitAc(n, sira) {
    $('hrSayfa').innerHTML = '<div class="hr-s-ust"><div class="hr-s-ad"><small>' + bolgeAd(n) + '</small><h2 id="hrAd">' + tx('Bölüm {n}', { n: n }) + '</h2></div></div>' +
      '<button type="button" class="ana buyuk genis" id="hrGit">' + tx('{n}. bölüme git', { n: sira }) + '</button><button type="button" class="metin-btn" id="hrVazgec">Vazgeç</button>';
    takim().sayfa('bolum', { n: n, sira: sira, hal: 'kilitli' });
    hrAcikN = n; hrKatmanAc();
    $('hrGit').onclick = function () { hrKaydir(sira, !reduceMotion); hrAc(sira); }; $('hrVazgec').onclick = function () { hrKapat(); };
    $('hrGit').focus({ preventScroll: true });
  }
  var hrKapT = 0;
  function hrKatmanAc() {
    if (takim()) takim().donat($('hrKatman'));
    var k = $('hrKatman'), ac = function () { k.classList.remove('kapaniyor'); $('hrSayfa').style.transition = ''; $('hrSayfa').style.transform = ''; k.hidden = false; };
    clearTimeout(hrKapT); if (k.hidden || k.classList.contains('kapaniyor')) pencereSur(k, ac); else ac();
  }
  function hrKapat(hemen) {
    var k = $('hrKatman'), n = hrAcikN; hrAcikN = 0; clearTimeout(hrKapT);
    if (k.hidden) return; if (takim()) takim().kapandi(k);
    var odak = function () { var b = n && $('hrDuvar').querySelector('.hr-halka[data-n="' + n + '"]'); if (b && current === 'ekHarita') b.focus({ preventScroll: true }); };
    if (hemen === true || reduceMotion) { k.hidden = true; k.classList.remove('kapaniyor'); odak(); if (hemen !== true) hrGeriDon(); return; }
    pencereSur(k, function () { k.classList.add('kapaniyor'); });
    hrKapT = setTimeout(function () { k.hidden = true; k.classList.remove('kapaniyor'); $('hrSayfa').style.transform = ''; odak(); }, gecisMs(220));
    setTimeout(hrGeriDon, gecisMs(220) + 20); // v0.99: vazgeçildi: hiçbir şey hareket etmez, yalnız "Sıradakine dön" düğmesinin durumu güncellenir
  }
  $('hrDuvar').addEventListener('click', function (e) {
    var b = e.target.closest('.hr-halka'); if (!b || hrUcus) return;
    var n = +b.dataset.n;
    // v0.97: geçilmiş bölüm: Çıra önce oraya iner (tek atış, ~0,5 sn), sayfa sonra açılır
    if (G.acikMi(n) && n <= hrSira() && n !== hrCiraN && !reduceMotion) { hrAtla(hrCiraN, n, function () { hrAc(n); }, { ip: 150, uc: 340, takip: true }); return; }
    hrAc(n);
  });
  $('hrKatman').addEventListener('click', function (e) { if (e.target === this) hrKapat(); });
  $('hrListe').addEventListener('click', function () { openLevels(hrYol); });
  // ---------- Harita sekmeleri (v0.99.51, iki yol; docs/sarnic/iki-yol.md §3) ----------
  // Kirişte "Hikâye" tabelası yerine iki asılı sekme: Kuyu ve Sarnıç. Etkin olan biraz aşağı sarkar ve renklenir. Yıldız çipi
  // sekmelerin alt satırına taşındı (her yolun kendi yıldızı). 83'ten önce Sarnıç gri ve kilitli; dokununca Kuyu haritası 83'e kayar.
  // Sekme yalnız haritayı değiştirir; etkin yol değişmez (bölüm oynanınca değişir). Sarnıç yayında değilse sekme yok, kiriş bugünkü gibi.
  function yolYildiz(y) {
    var r = G.yolAralik(y), t = 0;
    for (var n = r.a; n <= r.b; n++) { var b = (save().best || {})[n]; if (b && b.done) t += goalsOf(n).y; }
    return t + '/' + (r.b - r.a + 1) * 3;
  }
  function tabelaSalla(el) { if (!el || reduceMotion) return; el.classList.remove('salla'); void el.offsetWidth; el.classList.add('salla'); setTimeout(function () { el.classList.remove('salla'); }, 1100); }
  function hrSekmeler() {
    var k = document.querySelector('#ekHarita .hr-kiris'), h2 = k && k.querySelector('.hr-tabela'), sec = $('hrYolSec');
    if (!h2) return;
    if (!sarnicYayin()) { if (sec) sec.remove(); h2.hidden = false; $('hrToplam').hidden = false; k.classList.remove('iki'); return; }
    if (!sec) { sec = document.createElement('div'); sec.id = 'hrYolSec'; sec.className = 'yol-sec'; sec.setAttribute('role', 'tablist'); sec.setAttribute('aria-label', tx('Yollar')); h2.parentNode.insertBefore(sec, h2.nextSibling); }
    h2.hidden = true; $('hrToplam').hidden = true; k.classList.add('iki');
    var kilit = !G.sarnicAcik(), YD = IK.al('y-yildiz', { boy: 14 });
    function tk(y, ad, ik, alt, ek) {
      var et = hrYol === y;
      return '<button type="button" class="yol-tk' + (y === 'sarnic' ? ' su' : '') + (et ? ' etkin' : '') + ek + '" role="tab" aria-selected="' + et + '" data-yol="' + y + '">' + ik +
        '<span>' + ad + '<small>' + alt + '</small></span>' + (y === 'sarnic' && kilit ? '<span class="yk-kilit">' + IK.svg('kilit') + '</span>' : '') + '</button>';
    }
    sec.innerHTML = tk('kuyu', tx('Kuyu'), KUYU_IK, YD + yolYildiz('kuyu'), '') +
      tk('sarnic', tx('Sarnıç'), SU_IK, kilit ? tx('{n}. bölümde', { n: SARNIC_ACL.n }) : YD + yolYildiz('sarnic'), kilit ? ' kilitli' : '');
    sec.querySelectorAll('.yol-tk').forEach(function (b) {
      b.setAttribute('aria-label', b.dataset.yol === 'sarnic' ? (kilit ? tx('Sarnıç, {n}. bölümü geçince açılır', { n: SARNIC_ACL.n }) : tx('Sarnıç, {y} yıldız', { y: yolYildiz('sarnic') })) : tx('Kuyu, {y} yıldız', { y: yolYildiz('kuyu') }));
    });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#hrYolSec .yol-tk'); if (!b || hrUcus) return;
    var y = b.dataset.yol;
    if (y === 'sarnic' && !G.sarnicAcik()) { // kilitli: Kuyu haritası 83'e kayar, açılış tabelası bir kez salınır (yakınlaşma yok)
      if (hrYol !== 'kuyu') { hrYol = 'kuyu'; hrCiz(hrSira()); hrDongu(); }
      if (hrKonum[SARNIC_ACL.n]) hrKamKay(hrKamHedef(SARNIC_ACL.n), function () { tabelaSalla($('hrDuvar').querySelector('.acl-tabela.sarnic')); });
      toast(tx('Sarnıç {n}. bölümü geçince açılır', { n: SARNIC_ACL.n }), 1800);
      return;
    }
    if (y === hrYol) return;
    hrKapat(true); hrYol = y;
    var sira = hrSira(); hrCiz(sira); hrKaydir(sira, false); hrDongu(); hrDonGuncelle();
    tabelaSalla($('hrYolSec') && $('hrYolSec').querySelector('.yol-tk.etkin'));
  });
  // aşağı çekerek kapatma (ürün sayfasıyla aynı: 90 px'ten fazla çekilirse kapanır)
  (function () {
    var sr = null, s = $('hrSayfa');
    s.addEventListener('pointerdown', function (e) { if (e.target.closest('button')) return; sr = { y: e.clientY, dy: 0 }; s.setPointerCapture(e.pointerId); s.style.transition = 'none'; });
    s.addEventListener('pointermove', function (e) { if (!sr) return; sr.dy = Math.max(0, e.clientY - sr.y); s.style.transform = sr.dy ? 'translateY(' + sr.dy + 'px)' : ''; });
    function bitti() { if (!sr) return; var dy = sr.dy; sr = null; if (dy > 90) { hrKapat(); return; } s.style.transition = 'transform .2s cubic-bezier(.3, 1.3, .5, 1)'; s.style.transform = ''; }
    s.addEventListener('pointerup', bitti); s.addEventListener('pointercancel', bitti);
  })();
  window.addEventListener('resize', function () {
    if (current !== 'ekHarita' || hrUcus) return;
    var d = $('hrDuvar'); if (d.clientWidth === hrSonW) return;
    var k = $('hrKuyu'), oran = k.scrollTop / (hrH || 1);
    hrCiz(hrCiraN); k.scrollTop = oran * hrH; hrDongu();
  });
  document.querySelectorAll('[data-filtre]').forEach(function (b) {
    b.addEventListener('click', function () {
      filtre = b.dataset.filtre;
      document.querySelectorAll('[data-filtre]').forEach(function (x) { x.setAttribute('aria-selected', x === b ? 'true' : 'false'); });
      renderLevels();
    });
  });
  $('dahaBtn').addEventListener('click', function () { listUpto = groupOf(listUpto + 1).b; renderLevels(); });
  $('gitForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var n = parseInt($('gitNo').value, 10);
    if (n > 0) G.startLevel(n); else toast('Bir bölüm numarası yaz (1 ya da daha büyük).');
  });

  // ---------- ayarlar ----------
  $('dilBtn').addEventListener('click', function () { dilSor(openSettings, true); });
  function openSettings() {
    if (window.KuyuDil) { var dk = window.KuyuDil.aktif(); $('dilBtn').textContent = (window.KuyuDil.DILLER.filter(function (d) { return d.kod === dk; })[0] || {}).ad || dk; }
    var s = save();
    $('sesAnahtar').setAttribute('aria-checked', s.mute ? 'false' : 'true');
    $('titresimAnahtar').setAttribute('aria-checked', s.haptics === false ? 'false' : 'true');
    $('muzikAnahtar').setAttribute('aria-checked', G.muzikAcik() ? 'true' : 'false');
    $('yaziAnahtar').setAttribute('aria-checked', s.buyukYazi ? 'true' : 'false');
    $('hayaletAnahtar').setAttribute('aria-checked', G.hayaletAcik() ? 'true' : 'false');
    $('nisanAnahtar').setAttribute('aria-checked', G.nisanAyar() ? 'true' : 'false'); // v0.99.91
    if (window.KuyuOnline && window.KuyuOnline.olcumIzinli) $('istatGonderAnahtar').setAttribute('aria-checked', window.KuyuOnline.olcumIzinli() ? 'true' : 'false'); // v0.99.11
    if (window.KuyuHesapEkran) window.KuyuHesapEkran.satir(); // v0.99.141
    if (window.KuyuMagazaEkran) window.KuyuMagazaEkran.satir(); // v0.99.183, yalnız ?abone=1
    if (PAKET && REKLAM) REKLAM.gizlilikSecenekleriGerekli().then(function (g) { $('reklamGizlilikBtn').hidden = !g; }, function () {}); // v0.99.177
    adHakYaz();
    $('adDegis').value = (s.profile && s.profile.name) || '';
    if (window.KuyuTakim) window.KuyuTakim.ayar(); // v0.99.148
    show('ekAyarlar');
  }
  $('muzikAnahtar').addEventListener('click', function () {
    var on = G.toggleMuzik();
    $('muzikAnahtar').setAttribute('aria-checked', on ? 'true' : 'false');
  });
  $('sesAnahtar').addEventListener('click', function () {
    var muted = G.toggleMute();
    $('sesAnahtar').setAttribute('aria-checked', muted ? 'false' : 'true');
  });
  // Büyük yazı (erişilebilirlik): <html class="buyuk-yazi">; menülerdeki küçük yazılar büyür, oyun alanı değişmez.
  function yaziUygula() { document.documentElement.classList.toggle('buyuk-yazi', !!save().buyukYazi); }
  yaziUygula();
  $('yaziAnahtar').addEventListener('click', function () {
    var on = G.toggleBuyukYazi();
    $('yaziAnahtar').setAttribute('aria-checked', on ? 'true' : 'false');
    yaziUygula();
  });
  $('hayaletAnahtar').addEventListener('click', function () {
    var on = G.toggleHayalet();
    $('hayaletAnahtar').setAttribute('aria-checked', on ? 'true' : 'false');
  });
  $('nisanAnahtar').addEventListener('click', function () { // v0.99.91: nişan çizgisi (varsayılan açık, oyunda hemen geçerli)
    var on = G.toggleNisan();
    $('nisanAnahtar').setAttribute('aria-checked', on ? 'true' : 'false');
  });
  $('istatGonderAnahtar').addEventListener('click', function () { // v0.99.11: anonim istatistik izni
    var O = window.KuyuOnline; if (!O || !O.olcumIzin) return;
    var on = $('istatGonderAnahtar').getAttribute('aria-checked') !== 'true';
    O.olcumIzin(on); $('istatGonderAnahtar').setAttribute('aria-checked', on ? 'true' : 'false');
  });
  $('titresimAnahtar').addEventListener('click', function () {
    var on = G.toggleHaptics();
    $('titresimAnahtar').setAttribute('aria-checked', on ? 'true' : 'false');
  });
  // v0.96: ad değiştirme hakkı: ilki bedava, sonrakiler art arda 2 video ya da 250 ateşböceği (video öne çıkar)
  function adUygula(name) {
    var s = save();
    s.profile = Object.assign({}, s.profile || { method: 'misafir', createdAt: Date.now() }, { name: name });
    G.persist(); adHakYaz(); if (window.KuyuTakim) window.KuyuTakim.ayar();
    toast(tx('Adın kaydedildi: {ad}', { ad: name })); if (current === 'ekProfil') openProfile(); // v0.99.155: ad penceresi Profil'den de açılır (?takim=1)
  }
  function adHakYaz() {
    var d = G.isimDurum ? G.isimDurum() : null, el = $('adHak'); if (!el || !d) return;
    el.textContent = d.bedava ? '1 ücretsiz değiştirme hakkın var' : tx('Sonraki değişiklik: {v} video{iz} ya da {a} ateşböceği', { v: d.video, iz: d.izlenen ? ' ' + tx('({a}/{b} izlendi)', { a: d.izlenen, b: d.video }) : '', a: d.ates });
  }
  $('adForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var s = save(), name = cleanName($('adDegis').value);
    if (!name) { toast('Ad boş olamaz.'); return; }
    if (s.profile && s.profile.name === name) { toast(tx('Ad zaten {ad}', { ad: name })); return; }
    var d = G.isimDurum();
    if (d.bedava) { G.isimHakki('bedava'); adUygula(name); return; }
    if (d.izlenen >= d.video) { if (G.isimHakki('video')) adUygula(name); return; } // videolar izlenmiş
    // v0.97: videolar tek tek; her biri bitince onay, ikincisinden sonra ad değişir
    var kalanV = d.video - d.izlenen;
    secimAc('Ad değiştirme', tx('Ücretsiz değiştirme hakkını kullandın. Yeni ad için {v} video izle{iz} ya da {a} ateşböceği ver.', { v: d.video, iz: d.izlenen ? ' ' + tx('({a}/{b} izlendi)', { a: d.izlenen, b: d.video }) : '', a: d.ates }),
      IK.svg('video') + (kalanV < d.video ? tx('Video izle · {n} kaldı', { n: kalanV }) : tx('Video izle · 1/{n}', { n: d.video })), '<i class="ikon-ates" aria-hidden="true"></i> ' + tx('{n} ateşböceği', { n: d.ates }) + (d.yeter ? '' : ' · ' + tx('yetmiyor')), d.yeter,
      function () {
        video(function () {
          var r = G.isimVideo();
          if (r.hazir) return { sira: r.izlenen + '/' + r.gerek, metin: tx('Videolar tamam. Adın değişiyor.'), tamam: function () { if (G.isimHakki('video')) adUygula(name); } };
          adHakYaz();
          return { sira: r.izlenen + '/' + r.gerek, metin: tx('Video izlendi. {n} video daha; sıradakine Kaydet ile bas.', { n: r.gerek - r.izlenen }) };
        });
      },
      function () { if (G.isimHakki('ates')) adUygula(name); else toast('Ateşböceği yetmiyor'); });
  });
  $('tanitimBtn').addEventListener('click', runIntro);

  // ---------- oyun istatistikleri (js/istatistik.js) ----------
  function kutu(etiket, deger) { return '<div><small>' + etiket + '</small><b>' + deger + '</b></div>'; }
  function openIstat() {
    var o = G.istatOzet(), b = o.bolumler, h = o.halka;
    $('istatBas').textContent = tx('{t} tarihinden beri bu cihazda oynadıkların. Hiçbir yere gönderilmez.', { t: o.baslangic });
    $('istatGenel').innerHTML = kutu('Oynama süresi', tx('{n} dk', { n: window.KuyuDil.ondalik(o.toplamSureDk, o.toplamSureDk % 1 ? 1 : 0) })) + kutu('Bölüm denemesi', b.deneme) +
      kutu('Geçiş', b.gecis) + kutu('Ölüm', b.olum) + kutu('Atlanan', b.atla) + kutu('Yarıda bırakılan', b.terk);
    $('istatZor').innerHTML = o.zorlanilan.length ? o.zorlanilan.map(function (z) {
      var parca = [tx('{n} deneme', { n: z.deneme }), tx('{n} geçiş', { n: z.gecis })];
      if (z.olum) parca.push(tx('{n} ölüm (çoğu %{y} yükseklikte)', { n: z.olum, y: z.olumYerOrtanca }));
      if (z.atla) parca.push(tx('{n} atlama', { n: z.atla }));
      if (z.terk) parca.push(tx('{n} yarıda', { n: z.terk }));
      return '<div class="istat-satir"><b>' + tx('{n}. bölüm', { n: z.n }) + '</b><span>' + parca.join(' · ') + '</span></div>';
    }).join('') : '<p class="bos">Henüz zorlanılan bölüm yok.</p>';
    function kosuSatir(ad, k) {
      if (!k.kosu) return '<div class="istat-satir"><b>' + ad + '</b><span>Henüz koşu yok</span></div>';
      return '<div class="istat-satir"><b>' + ad + '</b><span>' + tx('{k} koşu · ortanca {o} m · en iyi {e} m · en uzun akış x{a}', { k: k.kosu, o: k.ortancaMetre, e: k.enIyiMetre, a: k.enUzunAkis }) + '</span>' +
        '<small>' + tx('Son koşular: {l} m', { l: k.sonMetreler.join(', ') }) + '</small></div>';
    }
    $('istatKosu').innerHTML = kosuSatir('Sonsuz Kuyu', o.sonsuz) + kosuSatir('Günlük Kuyu', o.gunluk);
    $('istatHalka').innerHTML = kutu('Hız halkası', h.hiz) + kutu('Rüzgâr şeridi', h.serit) + kutu('Yay', h.yay) + kutu('Geçit', h.gecit) +
      kutu('Sarkaç', h.sarkac) + kutu('Boş atış', h.bos) + kutu('Kurtarma', h.kurtarma) + kutu('El kayması', h.kayma) + kutu('Atış', h.atis);
    $('istatSifirla').textContent = 'İstatistiği sıfırla'; sifirSor = false;
    var eskiMetin = document.querySelector('.istat-metin'); if (eskiMetin) eskiMetin.remove();
    show('ekIstat'); $('ekIstat').scrollTop = 0;
  }
  var sifirSor = false;
  $('istatBtn').addEventListener('click', openIstat);
  $('istatKopyala').addEventListener('click', function () {
    var metin = JSON.stringify({ oyun: 'Hoook', surum: (document.querySelector('.surum') || {}).textContent, istatistik: G.istatOzet() }, null, 1);
    function yedek() { // pano izni yoksa metni seçili bir kutuda göster
      var eski = document.querySelector('.istat-metin'); if (eski) eski.remove();
      var ta = document.createElement('textarea'); ta.value = metin; ta.className = 'istat-metin'; ta.readOnly = true;
      $('istatKopyala').after(ta); ta.focus(); ta.select(); toast('Metin seçildi; uzun basıp kopyala.');
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(metin).then(function () { toast('İstatistik panoya kopyalandı'); }, yedek);
    else yedek();
  });
  $('istatSifirla').addEventListener('click', function () {
    if (!sifirSor) { sifirSor = true; $('istatSifirla').textContent = 'Emin misin? Silmek için tekrar dokun'; return; }
    G.istatSifirla(); toast('İstatistik sıfırlandı'); openIstat();
  });
  // Yedek: ilerleme kodu panoya kopyalanır; geri yükleme kodu yapıştırılarak yapılır (bu cihazdaki ilerlemenin yerine geçer)
  // v0.99.139 (Görev 63): tarayıcının prompt ve confirm kutuları yerine oyunun kendi penceresi (paketlenmiş uygulamada o kutular güvenilir değil)
  // hâl: 'al' (pano izni yoksa kod kutuda durur) · 'yukle' (yapıştır) · 'onay' (kod geçerli, son soru)
  var yedekHal = null, yedekGelen = '';
  function yedekHata(m) { $('yedekHata').textContent = m ? tx(m) : ''; $('yedekKod').setAttribute('aria-invalid', m ? 'true' : 'false'); }
  function yedekGoster(hal, kod) {
    var K = $('yedekKod'), H = { al: ['Yedek kodu', 'Kodu kopyala; notlarına ya da kendine mesaj olarak sakla.', 'Kopyala', 'Kapat'],
      yukle: ['Yedekten yükle', 'Sakladığın yedek kodunu kutuya yapıştır.', 'Devam', 'Vazgeç'],
      onay: ['Emin misin?', 'Bu cihazdaki ilerlemenin yerine yedekteki ilerleme gelecek. Devam edilsin mi?', 'Yükle', 'Vazgeç'] }[hal];
    yedekHal = hal; yedekHata('');
    $('yedekBaslik').textContent = tx(H[0]); $('yedekMetin').textContent = tx(H[1]); $('yedekTamam').textContent = tx(H[2]); $('yedekKapat').textContent = tx(H[3]);
    K.hidden = hal === 'onay'; K.readOnly = hal === 'al'; if (kod != null) K.value = kod;
    $('yedekYapistir').hidden = hal !== 'yukle' || !(navigator.clipboard && navigator.clipboard.readText);
    $('yedekKatman').dataset.hal = hal; pencereAc('yedekKatman');
    (hal === 'onay' ? $('yedekKapat') : $('yedekYapistir').hidden ? $('yedekTamam') : $('yedekYapistir')).focus({ preventScroll: true }); // v0.99.155: son soruda odak "Vazgeç"te, Enter kaydı ezmesin
  }
  function yedekKapat() { yedekHal = null; yedekGelen = ''; $('yedekKod').blur(); pencereKapat('yedekKatman'); }
  function yedekKopyalandi() { toast('Yedek kodu kopyalandı. Notlarına ya da kendine mesaj olarak sakla.', 3600, 'cevap'); }
  $('yedekAlBtn').addEventListener('click', function () {
    var kod = G.yedekAl(), elle = function () { yedekGoster('al', kod); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(kod).then(yedekKopyalandi, elle); else elle();
  });
  $('yedekYukleBtn').addEventListener('click', function () { yedekGoster('yukle', ''); });
  $('yedekYapistir').addEventListener('click', function () {
    navigator.clipboard.readText().then(function (m) { if (yedekHal !== 'yukle') return; $('yedekKod').value = String(m || '').trim(); yedekHata($('yedekKod').value ? '' : 'Panoda bir şey yok.'); $('yedekTamam').focus({ preventScroll: true }); },
      function () { if (yedekHal === 'yukle') yedekHata('Panoya erişilemedi. Kutuya uzun basıp yapıştır.'); });
  });
  $('yedekKod').addEventListener('input', function () { yedekHata(''); });
  $('yedekTamam').addEventListener('click', function () {
    var K = $('yedekKod'), oldu = false;
    if (yedekHal === 'al') {
      K.focus({ preventScroll: true }); K.select(); K.setSelectionRange(0, K.value.length);
      try { oldu = document.execCommand('copy'); } catch (e) {}
      if (oldu) { yedekKapat(); yedekKopyalandi(); } else yedekHata('Kopyalanamadı. Koda uzun basıp kopyala.');
    } else if (yedekHal === 'yukle') {
      var kod = K.value.trim();
      if (!kod) return yedekHata('Önce kodu yapıştır.');
      if (!G.yedekYukle(kod, true)) return yedekHata('Kod geçersiz. KUYU1. ile başlayan kodun tamamını yapıştır.');
      yedekGelen = kod; yedekGoster('onay');
    } else if (yedekHal === 'onay') {
      if (G.yedekYukle(yedekGelen)) location.reload(); else { yedekGoster('yukle'); yedekHata('Yedek kaydedilemedi. Telefonda yer açıp yeniden dene.'); }
    }
  });
  $('yedekKapat').addEventListener('click', yedekKapat);
  $('yedekKatman').addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); yedekKapat(); } });
  $('ipucuSifirBtn').addEventListener('click', function () { G.resetIntros(); toast('Tanıtım kartları yeni şeyleri ilk gördüğünde yeniden çıkacak.'); });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && (current === 'ekBolumler' || current === 'ekAyarlar' || current === 'ekProfil' || current === 'ekYarisma')) home();
    if ((e.key === 'Enter' || e.key === ' ') && current === 'ekTanitim') $('ekTanitim').click();
  });

  // ---------- sahne: kuyunun içi (ana menü ve tanıtım) ----------
  // Tanıtımda kahraman dipten kanca atar, halkaya çekilir ve gün ışığına fırlar; sonra halkada sallanır.
  var sceneRaf = 0, sceneT0 = 0, sceneCanvas = null, brick = null, brickKey = '';
  var flies = [];
  for (var i = 0; i < 44; i++) flies.push({ x: 0.04 + Math.random() * 0.92, y: 0.2 + Math.random() * 0.7, p: Math.random() * 6.28, s: 0.4 + Math.random() * 0.6 });
  // Kuyunun ışığı (ana menü): seviye arttıkça daha çok ateşböceği, sıcak bir parıltı ve duvarda yanan fenerler.
  // Tanıtım sahnesi her zaman aynı kalır (önsöz).
  var isikSv = 0;
  function isikGuncelle() { isikSv = Math.min(10, G.isik ? G.isik().seviye : 0); } // sahne ilk 10 seviyeyle aydınlanır; 11–20 ışık yolu
  var DUVAR_FENER = [[0.07, 0.78], [0.93, 0.66], [0.07, 0.54], [0.93, 0.42], [0.07, 0.3], [0.93, 0.18], [0.07, 0.1], [0.93, 0.88]];

  function startScene() {
    sceneCanvas = current === 'ekAna' ? $('anaSahne') : $('tanitimSahne');
    if (!sceneRaf) sceneRaf = requestAnimationFrame(drawScene);
  }
  function stopScene() { if (sceneRaf) cancelAnimationFrame(sceneRaf); sceneRaf = 0; }

  // v0.99.146 (Görev 64): menülerdeki tuvaller ekranın gerçek piksel oranında çizilir (en çok 3); koşu içi çizimin sınırı ayrı (js/game.js DPR)
  function ekranOrani() { return Math.min(3, window.devicePixelRatio || 1); }
  function fitCanvas(c) {
    var dpr = ekranOrani(), w = c.clientWidth, h = c.clientHeight;
    if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
    var ctx = c.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx: ctx, w: w, h: h, dpr: dpr };
  }

  function bricks(w, h, dpr) {
    var key = w + 'x' + h + 'x' + dpr;
    if (brick && brickKey === key) return brick;
    brickKey = key;
    brick = document.createElement('canvas'); brick.width = Math.round(w * dpr); brick.height = Math.round(h * dpr);
    var c = brick.getContext('2d'), seed = 11, rowH = 26;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    c.scale(dpr, dpr);
    c.fillStyle = '#101817'; c.fillRect(0, 0, w, h);
    for (var r = 0; r * rowH < h; r++) {
      var y = r * rowH, x = -(r % 2) * 24;
      while (x < w) {
        var bw = 40 + Math.floor(rnd() * 26), sh = 28 + Math.floor(rnd() * 14);
        c.fillStyle = 'rgb(' + (sh - 6) + ',' + (sh + 4) + ',' + (sh + 1) + ')';
        c.fillRect(x + 1.5, y + 1.5, bw - 3, rowH - 3);
        if (rnd() < 0.16) { c.fillStyle = 'rgba(79,107,68,.35)'; c.beginPath(); c.ellipse(x + bw * rnd(), y + rowH - 3, 7 + rnd() * 8, 3, 0, 0, 6.29); c.fill(); }
        x += bw;
      }
    }
    // kenarlar daha koyu: kuyunun yuvarlak hissi
    var g = c.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, 'rgba(5,9,10,.75)'); g.addColorStop(0.22, 'rgba(5,9,10,0)'); g.addColorStop(0.78, 'rgba(5,9,10,0)'); g.addColorStop(1, 'rgba(5,9,10,.75)');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    return brick;
  }

  // v0.76: kahraman seçili karakter ve takılarla (js/karakter.js); scarf: tanıtımdaki parlayan atkı rengi
  function hero(ctx, x, y, r, look, scarf, L) {
    var L0 = L || G.gorunum();
    if (scarf) L0 = Object.assign({}, L0, { atki: scarf });
    G.kahramanCiz(ctx, x, y, r, performance.now() / 1000, L0, look);
  }
  function ring(ctx, x, y, r) {
    ctx.fillStyle = '#1b1310'; ctx.fillRect(x - r * 0.4, y - r * 1.4, r * 0.8, r * 0.6);
    ctx.lineWidth = r * 0.42; ctx.strokeStyle = '#7a4b22'; ctx.beginPath(); ctx.arc(x, y + 1, r * 0.9, 0, 6.29); ctx.stroke();
    ctx.lineWidth = r * 0.28; ctx.strokeStyle = '#d08a45'; ctx.beginPath(); ctx.arc(x, y, r * 0.9, 0, 6.29); ctx.stroke();
  }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : 1 - Math.pow(1 - t, 3); }

  function drawScene(now) {
    sceneRaf = requestAnimationFrame(drawScene);
    if (!sceneCanvas || sceneCanvas.clientWidth === 0) return;
    if (YENI && current === 'ekAna') { drawSceneE(now); return; } // v0.99.74: E düzeni (arka plan #anaArka'da)
    var f = fitCanvas(sceneCanvas), ctx = f.ctx, w = f.w, h = f.h, t = now / 1000;
    var u = Math.min(w, 460) / 360; // dünya birimi
    var cx = w / 2;
    ctx.drawImage(bricks(w, h, f.dpr), 0, 0, w, h);
    var cT = CILA && current === 'ekTanitim'; // v0.99.122 (Dilim 7, yalnız ?cila=1): tanıtımda duvar koyu, ışık sıcak (fener)
    if (cT) { ctx.fillStyle = 'rgba(12,8,16,.66)'; ctx.fillRect(0, 0, w, h); }
    // gün ışığı yukarıdan
    var lg = ctx.createRadialGradient(cx, -h * 0.15, 10, cx, -h * 0.15, h * 0.95);
    if (cT) { lg.addColorStop(0, 'rgba(255,206,140,.42)'); lg.addColorStop(0.35, 'rgba(255,170,96,.12)'); lg.addColorStop(1, 'rgba(255,150,80,0)'); }
    else { lg.addColorStop(0, 'rgba(227,244,242,.55)'); lg.addColorStop(0.35, 'rgba(191,230,238,.14)'); lg.addColorStop(1, 'rgba(191,230,238,0)'); }
    ctx.fillStyle = lg; ctx.fillRect(0, 0, w, h);
    if (cT) cKoni(ctx, cx, w * 0.28, w * 0.14, h * 0.75, '255,214,160', 0.06);
    else { ctx.fillStyle = 'rgba(227,244,242,.07)';
    ctx.beginPath(); ctx.moveTo(cx - w * 0.28, 0); ctx.lineTo(cx + w * 0.28, 0); ctx.lineTo(cx + w * 0.14, h * 0.75); ctx.lineTo(cx - w * 0.14, h * 0.75); ctx.closePath(); ctx.fill(); }

    // kuyunun ışığı: sıcak parıltı ve duvar fenerleri (yalnızca ana menüde)
    var ana = current === 'ekAna', sv = ana ? isikSv : 0;
    if (sv > 0) {
      var pg = ctx.createRadialGradient(cx, h * 0.62, 0, cx, h * 0.62, h * 0.7);
      pg.addColorStop(0, 'rgba(232,230,140,' + (0.025 * sv) + ')'); pg.addColorStop(1, 'rgba(232,230,140,0)');
      ctx.fillStyle = pg; ctx.fillRect(0, 0, w, h);
      for (var fi = 0; fi < Math.min(DUVAR_FENER.length, sv - 2); fi++) duvarFener(ctx, DUVAR_FENER[fi][0] * w, DUVAR_FENER[fi][1] * h, u, t + fi);
    }
    // ateşböcekleri: menüde ışık seviyesiyle çoğalır (8 + 3 × seviye), tanıtımda 14
    var flyN = ana ? 8 + 3 * sv : 14;
    flies.slice(0, flyN).forEach(function (fl) {
      var x = (fl.x + Math.sin(t * 0.3 * fl.s + fl.p) * 0.05) * w, y = (fl.y + Math.cos(t * 0.4 * fl.s + fl.p) * 0.03) * h;
      var a = 0.45 + 0.4 * Math.sin(t * 2 * fl.s + fl.p);
      var g = ctx.createRadialGradient(x, y, 0, x, y, 12 * u);
      g.addColorStop(0, 'rgba(232,242,124,' + (a * 0.9) + ')'); g.addColorStop(1, 'rgba(232,242,124,0)');
      ctx.fillStyle = g; ctx.fillRect(x - 12 * u, y - 12 * u, 24 * u, 24 * u);
    });

    // halkalar
    var ringY = current === 'ekAna' ? h * 0.47 : h * 0.52;
    if (current === 'ekAna') {
      // v0.83: Çıra kirişin altında, yan etiketlerin arasında asılı; OYNA'nın duvar halkasına binmez (ip 60u, yarıçap 19u)
      var kb = document.querySelector('#ekAna .kiris').offsetHeight, ob = document.querySelector('#ekAna .oyna-blok').offsetTop;
      ringY = kb + Math.max(18 * u, Math.min((ob - kb - 79 * u) * 0.4, ob - kb - 79 * u - 14 * u));
      ring(ctx, cx - 118 * u, ob - 70 * u, 9 * u); ring(ctx, cx + 116 * u, ob - 150 * u, 9 * u); // duvarda boş halkalar
    }
    ring(ctx, cx, ringY, 11 * u);
    if (current !== 'ekAna') { ring(ctx, cx - 110 * u, ringY + 150 * u, 9 * u); ring(ctx, cx + 105 * u, ringY - 140 * u, 9 * u); }

    var r = (current === 'ekAna' ? 19 : 13) * u, rope = (current === 'ekAna' ? 60 : 46) * u; // ana ekranda Çıra büyük (v0.75)
    if (current === 'ekTanitim') {
      // Önsöz (docs/hikaye.md): kuyunun ağzında fener → bir kıvılcım kopup düşer → dipte Çıra gözünü açar.
      var k0 = reduceMotion ? 99 : (now - sceneT0) / 1000, k = k0 - ONSOZ;
      var startY = h * 0.9, ringX = cx, fx = cx, fyF = h * 0.07;
      fener(ctx, fx, fyF, u, t, k0 < ONSOZ ? 1 : 0.6);
      if (k0 < ONSOZ) {
        if (k0 > 0.35 && k0 < 1.15) { // kıvılcım düşüyor
          var dk = (k0 - 0.35) / 0.8, sy = fyF + 14 * u + (startY - fyF - 14 * u) * dk * dk;
          var sg = ctx.createRadialGradient(fx, sy, 0, fx, sy, 14 * u);
          sg.addColorStop(0, 'rgba(255,200,120,0.9)'); sg.addColorStop(1, 'rgba(255,160,80,0)');
          ctx.fillStyle = sg; ctx.fillRect(fx - 14 * u, sy - 14 * u, 28 * u, 28 * u);
          ctx.strokeStyle = 'rgba(255,170,90,0.5)'; ctx.lineWidth = 2 * u; ctx.beginPath(); ctx.moveTo(fx, sy - 30 * u * dk); ctx.lineTo(fx, sy); ctx.stroke();
          ctx.fillStyle = '#ffd08a'; ctx.beginPath(); ctx.arc(fx, sy, 3 * u, 0, 6.29); ctx.fill();
        } else if (k0 >= 1.15) { // iner, parlar, Çıra uyanır
          var wk = Math.min(1, (k0 - 1.15) / 0.4), gl = ctx.createRadialGradient(cx, startY, 0, cx, startY, 40 * u * (1.2 - wk * 0.4));
          gl.addColorStop(0, 'rgba(255,190,110,' + (0.5 * (1 - wk * 0.5)) + ')'); gl.addColorStop(1, 'rgba(255,190,110,0)');
          ctx.fillStyle = gl; ctx.fillRect(cx - 50 * u, startY - 50 * u, 100 * u, 100 * u);
          hero(ctx, cx, startY, r * (0.4 + 0.6 * wk), { x: 0, y: wk < 0.7 ? 1 : -1 });
        }
      } else if (k < 0.3) { hero(ctx, cx, startY, r, { x: 0, y: -1 }); }
      else if (k < 0.45) { // kanca uçuyor
        var hk = ease((k - 0.3) / 0.15);
        ctx.strokeStyle = '#eadfc4'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, startY); ctx.lineTo(cx, startY + (ringY - startY) * hk); ctx.stroke();
        hero(ctx, cx, startY, r, { x: 0, y: -1 });
      } else if (k < 0.85) { // çekiliyor
        var pk = Math.pow((k - 0.45) / 0.4, 1.6), py = startY + (ringY + rope - startY) * pk;
        ctx.strokeStyle = '#eadfc4'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, py); ctx.lineTo(ringX, ringY); ctx.stroke();
        trailUp(ctx, cx, py, r, 0.6);
        hero(ctx, cx, py, r, { x: 0, y: -1 });
      } else if (k < 1.3) { // bırakıp gün ışığına fırlıyor
        var fk = (k - 0.85) / 0.45, fy = ringY + rope - (ringY + rope + r * 3) * ease(fk);
        trailUp(ctx, cx, fy, r, 1);
        hero(ctx, cx, fy, r, { x: 0, y: -1 }, '#e8f27c');
      } else { // geri gelip halkada sallanıyor
        swing(ctx, cx, ringY, rope, r, t, Math.min(1, (k - 1.3) / 0.5));
      }
      if (k > 1.05 && k < 1.6) { // ışık parlaması
        ctx.fillStyle = 'rgba(227,244,242,' + (0.35 * (1 - Math.abs(k - 1.25) / 0.35)) + ')';
        ctx.fillRect(0, 0, w, h);
      }
    } else {
      swing(ctx, cx, ringY, rope, r, t, 1);
    }

    // dipte su
    var wy = h - 34 * u;
    ctx.fillStyle = 'rgba(28,106,114,.85)';
    ctx.beginPath(); ctx.moveTo(0, h);
    for (var x = 0; x <= w + 12; x += 12) ctx.lineTo(x, wy + Math.sin(x / 30 + t * 2) * 3);
    ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(95,195,201,.8)'; ctx.lineWidth = 2; ctx.beginPath();
    for (var x2 = 0; x2 <= w + 12; x2 += 12) { var yy = wy + Math.sin(x2 / 30 + t * 2) * 3; if (x2 === 0) ctx.moveTo(x2, yy); else ctx.lineTo(x2, yy); }
    ctx.stroke();
    // ana menüde düğmeler okunur kalsın: alt kısım koyulaşır
    if (current === 'ekAna') {
      var bg = ctx.createLinearGradient(0, h * 0.55, 0, h);
      bg.addColorStop(0, 'rgba(13,20,22,0)'); bg.addColorStop(1, 'rgba(13,20,22,.75)');
      ctx.fillStyle = bg; ctx.fillRect(0, h * 0.55, w, h * 0.45);
    }
  }
  // Duvar feneri (kuyunun ışığı): duvara çakılı küçük fener
  function duvarFener(ctx, x, y, u, t) {
    var fl = 0.85 + 0.15 * Math.sin(t * 7);
    var g = ctx.createRadialGradient(x, y, 1, x, y, 34 * u);
    g.addColorStop(0, 'rgba(255,200,120,' + (0.38 * fl) + ')'); g.addColorStop(1, 'rgba(255,200,120,0)');
    ctx.fillStyle = g; ctx.fillRect(x - 34 * u, y - 34 * u, 68 * u, 68 * u);
    ctx.fillStyle = '#2b2118'; ctx.fillRect(x - 5 * u, y - 7 * u, 10 * u, 13 * u); ctx.fillRect(x - 7 * u, y - 9 * u, 14 * u, 2.5 * u);
    ctx.fillStyle = 'rgba(255,214,150,' + (0.7 + 0.3 * fl) + ')'; ctx.fillRect(x - 3 * u, y - 4 * u, 6 * u, 8 * u);
  }
  // Kuyunun ağzındaki fener (önsöz)
  var ONSOZ = 1.7;
  function fener(ctx, x, y, u, t, parlak) {
    var fl = (0.85 + 0.15 * Math.sin(t * 9)) * parlak;
    var g = ctx.createRadialGradient(x, y, 2, x, y, 70 * u);
    g.addColorStop(0, 'rgba(255,200,120,' + (0.5 * fl) + ')'); g.addColorStop(1, 'rgba(255,200,120,0)');
    ctx.fillStyle = g; ctx.fillRect(x - 70 * u, y - 70 * u, 140 * u, 140 * u);
    ctx.strokeStyle = 'rgba(160,140,120,0.8)'; ctx.lineWidth = 1.5 * u; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, y - 10 * u); ctx.stroke();
    ctx.fillStyle = '#2b2118'; ctx.fillRect(x - 8 * u, y - 10 * u, 16 * u, 20 * u);
    ctx.fillStyle = 'rgba(255,214,150,' + Math.min(1, 0.6 + 0.4 * fl) + ')'; ctx.fillRect(x - 5 * u, y - 6 * u, 10 * u, 12 * u);
    ctx.fillStyle = '#2b2118'; ctx.fillRect(x - 10 * u, y - 12 * u, 20 * u, 3 * u); ctx.fillRect(x - 10 * u, y + 9 * u, 20 * u, 3 * u);
  }
  function trailUp(ctx, x, y, r, a) {
    ctx.strokeStyle = 'rgba(232,242,124,' + (0.55 * a) + ')'; ctx.lineCap = 'round';
    for (var i = 1; i < 6; i++) { ctx.lineWidth = r * (0.6 - i * 0.08); ctx.beginPath(); ctx.moveTo(x, y + r * 0.4 + (i - 1) * r * 0.55); ctx.lineTo(x, y + r * 0.4 + i * r * 0.55); ctx.stroke(); }
  }
  function swing(ctx, cx, ringY, rope, r, t, amp) {
    var ang = Math.sin(t * 1.7) * 0.42 * amp;
    var hx = cx + Math.sin(ang) * rope, hy = ringY + Math.cos(ang) * rope;
    ctx.strokeStyle = G.renk(G.gorunum().ip); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, ringY); ctx.lineTo(hx, hy - r * 0.2); ctx.stroke();
    hero(ctx, hx, hy, r, { x: Math.sin(t * 0.8) * 0.6, y: -0.5 });
  }

  window.addEventListener('resize', function () { brickKey = ''; });

  // ---------- tam ekran ve kurulum ----------
  var standalone = (window.matchMedia && (window.matchMedia('(display-mode: fullscreen)').matches || window.matchMedia('(display-mode: standalone)').matches)) || navigator.standalone;
  var canFull = !!(document.documentElement.requestFullscreen) && !standalone;
  if (!canFull) {
    $('tamEkranBtn').hidden = true;
    $('tamEkranYazi').textContent = standalone ? 'Oyun ana ekrandan açıldı, zaten tam ekran.' : 'Bu tarayıcıda tam ekran yok. Paylaş menüsünden "Ana Ekrana Ekle" ile kurarsan tam ekran açılır.';
  }
  // v0.99.177 (Görev 80; docs/magaza/ana-kol-istekleri.md §2–3): mağaza paketinin ayar satırları ve yazıları. js/takim.js bu dosyadan sonra çalışır, satırları buradan alır
  if (PAKET) (function () {
    var yazi = function (id, m) { $(id).closest('.ayar-satir').querySelector('div > span').textContent = tx(m); };
    $('tamEkranSatir').hidden = true; // uygulama zaten tam ekran
    yazi('titresimAnahtar', 'Tutunurken ve ateşböceği alınca kısa titreşim');
    $('yedekAlBtn').parentNode.previousElementSibling.querySelector('span').textContent = tx('İlerleme bu cihazda durur. Kodu sakla; telefon değiştirince ya da oyun silinince geri yükle.');
    $('videoBilgi').textContent = ''; $('passKilitAl').hidden = true;
    var sr = document.querySelector('#ekAyarlar .surum'); sr.textContent = sr.textContent.replace(' · prototip', '');
    // AdMob'un rıza formu gereken bölgelerde kararı değiştirme yolu (openSettings gösterir)
    $('gizlilikBtn').insertAdjacentHTML('afterend', '<button type="button" class="ay-git" id="reklamGizlilikBtn" hidden>' + tx('Gizlilik seçenekleri') + '</button>');
    $('reklamGizlilikBtn').addEventListener('click', function () { REKLAM.gizlilikSecenekleri().catch(function () { toast('Şu an açılamadı. Biraz sonra yine dene.', 2600); }); });
  })();
  $('tamEkranBtn').addEventListener('click', function () {
    if (document.fullscreenElement) { document.exitFullscreen().catch(function () {}); return; }
    document.documentElement.requestFullscreen({ navigationUI: 'hide' }).then(function () {
      try { screen.orientation && screen.orientation.lock && screen.orientation.lock('portrait').catch(function () {}); } catch (e) {}
    }).catch(function () { toast('Tam ekran açılamadı.'); });
  });
  document.addEventListener('fullscreenchange', function () { $('tamEkranBtn').textContent = document.fullscreenElement ? 'Kapat' : 'Aç'; });

  // Servis çalışanı: ana ekrana eklenebilir ve internetsiz açılır (https ya da localhost'ta)
  // v0.99.64: mağaza paketinde kaydedilmez (dosyalar paketin içinde; iOS'ta zaten çalışmaz)
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost') && !(window.KuyuPaket && window.KuyuPaket.yerel)) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }

  // oyunun kullandığı arayüz
  window.KuyuScreens = {
    yapayVar: function (n) { return n < YAPAY_HEDEF; }, // v0.99.179: Haftalık listesine yapay rakip katılıyor mu (n: gerçek oyuncu)
    home: home,
    ozAcik: ozAcik, // v0.99.60: aylık pass Görevler'le açılır (game.js sonuç kartı satırı)
    kuralKapat: kuralKapat, // v0.99.193
    hikayeKapat: function () { if (!$('hikayeKart').hidden) { clearTimeout(hikayeT); hikayeKapat(); } }, // v0.99.44: Kapışma başlarken açık kalan Hikâye kartı kapanır
    hak: openHak,
    kapAc: function (g) { home(true); show('ekAna'); kapAc(g); }, // v0.99.35: sonuç kartından "Mod değiştir"
    kapEksik: function () { if (current === 'oyun') { home(true); show('ekAna'); } kapAc('eksik'); },
    girisErtele: function () { girisErtelendi = true; },
    tablo: openYarisma, // skor tablosu (v0.73); v0.89: Sıralama sekmesi
    // sonuç kartındaki kısa yol: Dolap o ürünün önizlemesiyle açılır
    koleksiyon: function (tur, id) { openKol(tur, id); }, esyaResim: function (id) { return resim(window.KuyuEkonomi.item(id)); }, oduller: function () { if (OD) odulAc(); },
    dolap: function (id) {
      var it = window.KuyuEkonomi.item(id);
      if (it) dolapTur = it.tur;
      openDolap();
      if (it) urunAc(id);
    },
    levels: function (liste) { if (liste) openLevels(); else openHarita(); },
    ileri: ileri,
    showGame: function (g) { show('oyun'); if (g) gecisHazir(); }, // v0.99.74 g: OYNA geçişi (ana ekran oyunun üstünde kalır)
    gecisBasla: gecisBasla, gecisSon: gecisSon, donusIste: function () { return YENI && !reduceMotion; },
    passTaze: function () { if (current === 'ekPass') { var y = $('ekPass').scrollTop; renderPass(); $('ekPass').scrollTop = y; } else if (current === 'ekGorevler') passSatirYaz(); else if (current === 'ekAna') anaPassYaz(); }, // js/magaza.js, yalnız ?abone=1
    passKart: passKilitAc, passSayfa: openPass, // js/magaza-ekran.js, yalnız ?abone=1
    toast: toast, toastCek: function () { SIRA.cek(); }, toastBekleyen: function () { return SIRA.durum().bildirim; },
    hikaye: hikaye,
    hikayeBosalt: hikayeBosalt,
    kapKapat: kapKapat, arkadasSayfa: arkadasSayfa, // v0.99.42 arkadaş odası
    // arkadaş maçı başlarken: ana ekranda açık kalan pencereler (günlük giriş kartı gibi) maçın üstünde kalmasın
    ustleriKapat: function () { document.querySelectorAll('.katman-ust').forEach(function (k) { if (!k.hidden && k.id) pencereKapat(k.id); }); },
    girisAc: function () { show('ekGiris'); $('oyuncuAd').focus({ preventScroll: true }); },
    pencere: { ac: pencereAc, kapat: pencereKapat, acik: pencereAcik }, simdiki: function () { return current; }, // v0.99.141 (js/hesap-ekran.js)
    video: video, // video(bitti, adet, iptal)
  };

  // ---------- yerel uygulama hissi (v0.78) ----------
  // Tarayıcı izleri: iki parmakla yakınlaştırma ve uzun basma menüsü kapalı (yazı alanları hariç); çift dokunuş yakınlaştırmasını CSS touch-action kapatır
  ['gesturestart', 'gesturechange'].forEach(function (t) { document.addEventListener(t, function (e) { e.preventDefault(); }, { passive: false }); });
  document.addEventListener('touchmove', function (e) { if (e.touches && e.touches.length > 1) e.preventDefault(); }, { passive: false });
  document.addEventListener('contextmenu', function (e) { if (!e.target.closest('input, textarea')) e.preventDefault(); });
  document.addEventListener('dragstart', function (e) { if (e.target.tagName === 'IMG') e.preventDefault(); });
  // ---------- Android geri tuşu ve geri hareketi (v0.80) ----------
  // Geçmişte görünmez bir koruma kaydı durur; geri gelince sırayla: açık pencere kapanır → oyunda duraklatılır
  // (duraklatmadaysa devam eder; sonuç kartında ana menüye dönülür) → OYNA dışındaki ekrandan OYNA'ya dönülür →
  // OYNA'da "Çıkmak için tekrar geri" uyarısı; 2 sn içinde ikinci geri uygulamadan çıkar.
  var GERI = { hoook: 'geri' }, cikisT = 0;
  function geriKur() { try { if (!(history.state && history.state.hoook === 'geri')) history.pushState(GERI, ''); } catch (e) {} }
  function geriIsle() {
    if (gB) { G.gecisAtla(); return true; } // v0.99.74: OYNA geçişi sürerken geri: geçiş biter
    if (pencereAcik('videoKatman')) { if (videoAcik) videoAcik.iptal(); else videoTamam(); return true; } // geri: video sürerken keser (ödül yok), onayda Tamam gibi // v0.96: geri videoyu keser, ödül yok
    if (window.KuyuHesapEkran && window.KuyuHesapEkran.geri()) return true; // v0.99.141
    if (window.KuyuBildir && window.KuyuBildir.ACIK && window.KuyuBildir.geri()) return true; // v0.99.178
    if (window.KuyuTakim && window.KuyuTakim.geri()) return true; // v0.99.148
    if (pencereAcik('kutuKatman')) { if ($('kutuSahne').classList.contains('acik')) kutuKapat(); else kutuAcilsin(); return true; }
    if (pencereAcik('secimKatman')) { pencereKapat('secimKatman'); return true; }
    if (pencereAcik('yedekKatman')) { yedekKapat(); return true; } // v0.99.139
    if (!$('urunKatman').hidden) { urunKapat(); return true; }
    if (!$('hrKatman').hidden) { hrKapat(); return true; }
    if (pencereAcik('hakKatman')) { $('hakKapat').click(); return true; }
    if (OD && $('odulKatman') && pencereAcik('odulKatman')) { pencereKapat('odulKatman'); return true; }
    if (pencereAcik('altinKatman')) { altinKartKapat(); return true; }
    if (pencereAcik('bilgiKatman')) { pencereKapat('bilgiKatman'); return true; }
    if (pencereAcik('sezonKatman')) { sezonAl(false); return true; }
    if ($('kuralKatman') && pencereAcik('kuralKatman')) { kuralKapat(); return true; } // v0.99.193
    if (pencereAcik('passKatman')) { pencereKapat('passKatman'); return true; } // v0.99.60
    if (current === 'ekPass') { openTasks(); return true; } // şeritten geri: Bugün
    if (window.KuyuArkadas && window.KuyuArkadas.geri()) return true; // v0.99.42: bekleme odası ve oda durumları
    if (pencereAcik('kapKatman')) { // v0.99.35: mod seçiminden geri: ilk görünüm (v0.99.42: Arkadaşla görünümleri)
      if (!$('kapKod').hidden || (!$('kapMod').hidden && kapModAmac === 'oda')) kapGorunum('kapArk');
      else if (!$('kapMod').hidden || !$('kapEksikG').hidden || !$('kapArk').hidden) kapGorunum('kapSec'); else kapKapat();
      return true;
    }
    if (pencereAcik('girisKatman')) { $('girisKapat').click(); return true; }
    if (G.geri && G.geri()) return true;
    if (ustSayfa()) return true; // v0.99.131, yalnız ?cila=1
    if (['ekAcilis', 'ekGiris', 'ekTanitim', 'ekAna', 'oyun'].indexOf(current) < 0) { home(); return true; }
    return false;
  }
  // v0.99.64: aynı sıra mağaza paketinde Capacitor geri tuşundan da çağrılır (js/paket.js); cik orada uygulamayı kapatır.
  function geriTusu(cik) {
    if (geriIsle()) return true;
    var t = Date.now();
    if (t - cikisT < 2000) { cik(); return false; } // ikinci geri: çık
    cikisT = t; toast('Çıkmak için tekrar geri', 2000, 'cevap'); return true;
  }
  window.KuyuScreens.geriTusu = geriTusu;
  window.addEventListener('popstate', function () {
    if (geriTusu(function () { try { history.back(); } catch (e) {} })) geriKur();
  });
  geriKur();

  // v0.99.131 (Fable Görev 56; Törehan: herkes için): basılı görünüş dokunuş anında. Tarayıcı :active'i dokunmada kaydırma olabilir diye
  // 100–200 ms bekletiyordu; artık "bas" sınıfını pointerdown koyar (css'te :active yok, yoksa kısa dokunuşta ikinci kez yanardı).
  // Kalkar: parmak kalkınca, dokunuş iptal olunca, 10 px kayınca (farede düğmeden çıkınca), sayfa ya da pencere arka plana geçince.
  // pointermove yalnız bir düğme basılıyken dinlenir; koşuda (tuval) hiçbir şey çalışmaz.
  var BAS_KAY = 10, basili = {}, basiliSay = 0, basSon = null; // basSon: son dokunuşun başladığı düğme
  function basKalk(id) {
    var b = basili[id]; if (!b) return;
    delete basili[id]; b.el.classList.remove('bas');
    if (!--basiliSay) window.removeEventListener('pointermove', basKay, true);
  }
  function basHepsi() { Object.keys(basili).forEach(basKalk); }
  function basKay(e) {
    var b = basili[e.pointerId]; if (!b) return;
    if (e.pointerType === 'mouse' ? !e.buttons || !b.el.contains(document.elementFromPoint(e.clientX, e.clientY)) : Math.hypot(e.clientX - b.x, e.clientY - b.y) > BAS_KAY) basKalk(e.pointerId);
  }
  window.addEventListener('pointerdown', function (e) {
    if (e.isPrimary) basHepsi(); // kaçmış bir "kalktı" olayı varsa burada temizlenir
    var el = e.button > 0 || !e.target.closest ? null : e.target.closest('button, a[href], [role="button"], [role="tab"]');
    basSon = el && !el.disabled ? el : null; if (!basSon) return;
    basKalk(e.pointerId); basili[e.pointerId] = { el: el, x: e.clientX, y: e.clientY }; el.classList.add('bas');
    if (++basiliSay === 1) window.addEventListener('pointermove', basKay, { capture: true, passive: true });
  }, { capture: true, passive: true });
  window.addEventListener('pointerup', function (e) { var b = basili[e.pointerId]; basKalk(e.pointerId); if (b && b.ses && G.dokunus) G.dokunus(b.ses > 1, b.el); }, { capture: true, passive: true });
  window.addEventListener('pointercancel', function (e) { basKalk(e.pointerId); }, { capture: true, passive: true });
  // v0.99.133 (Fable Görev 58; Törehan: herkes için): kayan bir listedeki kart ve satırda dokunma sesi ile titreşim, kaydırma olmadığı
  // anlaşılınca (parmak yerinde kalkınca) verilir; ana düğmelerde ve kaymayan yerlerde hemen. Farede kaydırma sürüklemeyle olmaz: hep hemen.
  function kayanYerde(e) {
    for (var p = e.parentElement; p && p !== document.body; p = p.parentElement) {
      var y = p.scrollHeight > p.clientHeight + 1, x = p.scrollWidth > p.clientWidth + 1;
      if (y || x) { var c = getComputedStyle(p); if (y && /auto|scroll/.test(c.overflowY) || x && /auto|scroll/.test(c.overflowX)) return true; }
    }
    return false;
  }
  // klavye: boşluk tuşu basılıyken de basılı görünür
  window.addEventListener('keydown', function (e) {
    var el = document.activeElement; if (e.key !== ' ' || e.repeat || basili.tus || !el || el.tagName !== 'BUTTON' || el.disabled) return;
    basili.tus = { el: el }; el.classList.add('bas'); if (++basiliSay === 1) window.addEventListener('pointermove', basKay, { capture: true, passive: true });
  }, true);
  window.addEventListener('keyup', function (e) { if (e.key === ' ') basKalk('tus'); }, true);
  window.addEventListener('blur', basHepsi); window.addEventListener('pagehide', basHepsi);
  document.addEventListener('visibilitychange', function () { if (document.hidden) basHepsi(); });

  // Her düğmeye basınca kısa ses ve hafif titreşim; ana düğmelerde (OYNA, Al, GİY, sekmeler) daha dolgun
  document.addEventListener('pointerdown', function (e) {
    var b = e.target.closest('button, [role="tab"]');
    if (!b || b.disabled || b.getAttribute('aria-disabled') === 'true') return;
    // v0.99.15: Market'teki asılı ürün kartına basınca biraz daha savrulur
    var mk = !reduceMotion && b.classList && b.classList.contains('m-urun') ? b : null;
    if (mk) { mk.classList.remove('savrul'); void mk.offsetWidth; mk.classList.add('savrul'); }
    // v0.82: asılı etikete basınca ipinde savrulur (hareket azaltma açıksa yok)
    var as = !reduceMotion && b.parentNode && b.parentNode.classList && b.parentNode.classList.contains('aski') ? b.parentNode : null;
    if (as) { as.classList.remove('savrul'); void as.offsetWidth; as.classList.add('savrul'); }
    var dolgun = b.matches('.ana, .oyna-dugme, .oyna-sekme, .yan-kart, .m-haftalik'), bs = basili[e.pointerId];
    if (e.pointerType !== 'mouse' && bs && !b.matches('.ana, .g-dugme, .oyna-dugme, .oyna-sekme') && kayanYerde(b)) { bs.ses = dolgun ? 2 : 1; return; }
    if (G.dokunus) G.dokunus(dolgun, b);
  }, { passive: true });

  // savrulma bitince etiket olağan salınımına döner (iç içe etiketlerde yalnız kendi animasyonu)
  document.addEventListener('animationend', function (e) { if (e.animationName === 'askiSavrul' || e.animationName === 'urunSavrul') e.target.classList.remove('savrul'); });

  boot();
})();
