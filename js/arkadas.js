/* Hoook · arkadaş odası arayüzü (Görev 5a, docs/istisare-11-arkadas-odasi.md; Fable/Törehan onayı 06/12).
   Kapışma alt sayfasında "Arkadaşla" (Oda kur / Koda katıl), kod girişi, bekleme odası perdesi, paylaşım bağlantısı (?oda=K7QF),
   durumlar (§8). Bağlantı js/oda.js (window.KuyuOda); maçın kendisi game.js ağ modu (startKapisma o.ag).
   Bu sürümde giriş yalnız yerel sunucuyla görünür (?online=yerel); Worker yüklenince küçük bir sürümle canlıda açılır. */
(function () {
  'use strict';
  var G = window.KuyuGame, ODA = window.KuyuOda, AG = window.KuyuKapismaAg, ONL = window.KuyuOnline, KK = window.KuyuKarakter, IK = window.KuyuIkon;
  var $ = function (id) { return document.getElementById(id); };
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function tx(s, v) { return window.KuyuDil ? window.KuyuDil.T(s, v) : (v ? s.replace(/\{(\w+)\}/g, function (m, k) { return v[k] != null ? v[k] : m; }) : s); }
  function S() { return window.KuyuScreens || {}; }
  function toast(m, ms, tur) { if (S().toast) S().toast(m, ms, tur); }
  function takim(hal, bas) { var T = window.KuyuTakim; if (T && T.ACIK) T.sayfa('oda', { hal: hal, bas: bas }); } // Askıda takımı, yalnız ?takim=1: çizilen perde askıya dizilir
  function esc(s) { return String(s || '').replace(/[<>&"]/g, ''); }
  var MODLAR = [{ id: 'yaris', ad: 'Yarış', renk: '#5ec8ff' }, { id: 'otuz', ad: '30 Saniye', renk: '#ffe066' }, { id: 'su', ad: 'Sudan Kaç', renk: '#5fd38d' }];
  var modAd = function (id) { for (var i = 0; i < MODLAR.length; i++) if (MODLAR[i].id === id) return tx(MODLAR[i].ad); return id; };

  // Giriş yalnız yerel sunucu ayarıyla (Fable 06/12: Worker yüklenene dek yarım akış yayına çıkmasın)
  // v0.99.43: Worker yüklendi (06/12), canlıda açık. Sorun çıkarsa CANLI = false ile yalnız yerelde (?online=yerel) kalır.
  var CANLI = true;
  function acik() { return !!(ODA && AG && ODA.hazir() && (CANLI || ONL.ayar().url === ONL.YEREL.url)); }

  // ---------- durum ----------
  // A.faz: 'yok' | 'kuruluyor' | 'katiliyor' | 'bekle' | 'mac' | 'sonuc' | 'hata'
  var A = { faz: 'yok', bag: null, kod: null, oda: null, tur: 0, mod: 'yaris', sorCik: false, hata: null, rakipKopuk: false, benKopuk: false, link: false, sayacT: 0 };
  function sifirla() { if (A.bag) A.bag.kapat(false); clearInterval(A.sayacT); A = { faz: 'yok', bag: null, kod: null, oda: null, tur: 0, mod: A.mod, sorCik: false, hata: null, rakipKopuk: false, benKopuk: false, link: false, sayacT: 0 }; }
  function ben() { return A.bag && A.bag.koltuk; }
  function rk() { return ben() === 'kuran' ? 'misafir' : 'kuran'; }
  function rakip() { return A.oda && A.oda[rk()]; }
  function bilgi() {
    var s = G.save(); return { ad: (s.profile && s.profile.name) || tx('Tırmanıcı'), gor: G.kusanilan(), enY: G.enYuksek() };
  }

  // ---------- perde (bekleme odası ve yükleniyor / hata durumları) ----------
  function perdeAc() { var P = $('odaPerde'); if (P.hidden) { P.hidden = false; P.classList.remove('kapaniyor'); if (window.KuyuScreens && window.KuyuScreens.hikayeKapat) window.KuyuScreens.hikayeKapat(); } } // v0.99.44: bekleme odasının üstünde Hikâye kartı kalmasın
  function perdeKapat() { $('odaPerde').hidden = true; if (window.KuyuTakim) window.KuyuTakim.kapandi($('odaPerde')); cancelAnimationFrame(A.raf); clearInterval(A.sayacT); }
  function perdeAcik() { return !$('odaPerde').hidden; }
  // v0.99.146 (Görev 64): oda kartının tuvali ekranın gerçek piksel oranında (en çok 3); çizim birimi 96, dönen: birim başına piksel
  function boyla(c) { var px = Math.ceil((c.clientWidth || 96) * Math.min(3, window.devicePixelRatio || 1)); if (c.width !== px || c.height !== px) c.width = c.height = px; return px / 96; }
  // Kancada salınan Çıra (yükleniyor ve boş yuva)
  function salinanCira(c, t0) {
    if (!c) return;
    var ipli = /kp-cira-ip/.test(c.className), k = ipli ? 1 : boyla(c), x = c.getContext('2d'), W = ipli ? c.width : 96, H = ipli ? c.height : 96, L = G.gorunumAl(G.kusanilan());
    var ip = G.askiCiraCiz && /kp-cira-ip/.test(c.className); // v0.99.68: askıda Çıra tek parça halatla (game.js)
    var ciz = function (now) {
      if (!c.isConnected) return;
      if (ip) { G.askiCiraCiz(c, (now - t0) / 1000, L); if (!reduceMotion) A.raf = requestAnimationFrame(ciz); return; }
      var t = (now - t0) / 1000, a = reduceMotion ? 0 : Math.sin(t * 2.4) * 0.3, r = W * 0.12, uz = H * 0.55;
      x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, W, H);
      var px = W / 2 + Math.sin(a) * uz, py = Math.cos(a) * uz;
      x.strokeStyle = '#efe2c4'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(W / 2, 0); x.lineTo(px, py); x.stroke();
      if (KK) KK.ciz(x, px, py + r * 0.9, r, t, L, { x: Math.sin(a) * 0.6, y: -0.8 }); else { x.fillStyle = '#ff7a2f'; x.beginPath(); x.arc(px, py + r, r, 0, 7); x.fill(); }
      if (!reduceMotion) A.raf = requestAnimationFrame(ciz);
    };
    cancelAnimationFrame(A.raf); A.raf = requestAnimationFrame(ciz); ciz(t0);
  }
  function karakterCiz(c, gor, yon) {
    if (!c) return; boyla(c); var x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height);
    if (KK) KK.ciz(x, c.width / 2, c.height * 0.54, c.width * 0.29, 0, G.gorunumAl(gor || {}), { x: yon || 0.3, y: -0.6 });
  }
  // Yükleniyor: "Oda kuruluyor…" / "Odaya katılıyor…" + Vazgeç
  function yukleniyor(metin) {
    perdeAc();
    $('odaIc').innerHTML = '<div class="kp-aski"><canvas class="kp-cira kp-cira-ip" id="odaCira" width="160" height="146" aria-hidden="true"></canvas>' +
      '<div class="kp-tabela"><h2 id="odaBaslik">' + tx(metin) + '</h2></div></div>' +
      '<button type="button" class="kp-vazgec" id="odaVazgec">' + tx('Vazgeç') + '</button>';
    salinanCira($('odaCira'), performance.now());
    $('odaVazgec').onclick = function () { sifirla(); perdeKapat(); if (A.link) G.anaMenu(); };
    $('odaVazgec').focus({ preventScroll: true }); takim('yukleniyor');
  }
  // Durum kartı (§8): başlık, açıklama, birincil ve ikincil düğme
  function durumGoster(baslik, metin, bir, iki) {
    perdeAc(); cancelAnimationFrame(A.raf); clearInterval(A.sayacT);
    $('odaIc').innerHTML = '<div class="kp-aski"><i class="kp-ip" aria-hidden="true"></i><div class="kp-tabela oda-durum"><h2 id="odaBaslik">' + tx(baslik) + '</h2>' +
      (metin ? '<p>' + metin + '</p>' : '') + '</div></div>' +
      '<div class="oda-dugmeler">' + (bir ? '<button type="button" class="ana buyuk genis" id="odaBir">' + tx(bir.ad) + '</button>' : '') +
      (iki ? '<button type="button" class="oda-ikincil" id="odaIki">' + tx(iki.ad) + '</button>' : '') + '</div>';
    if (bir) { $('odaBir').onclick = bir.f; $('odaBir').focus({ preventScroll: true }); }
    if (iki) $('odaIki').onclick = iki.f; takim('durum', baslik);
  }
  function sayfaya(gorunum) { perdeKapat(); if (S().arkadasSayfa) S().arkadasSayfa(gorunum); }
  var TAMAM = function () { return { ad: 'Tamam', f: function () { sifirla(); sayfaya('kapArk'); } }; };
  var YENI_ODA = function () { return { ad: 'Yeni oda kur', f: function () { var m = A.mod; sifirla(); kur(m); } }; };
  var BOT = function () { return { ad: 'Bota karşı oyna', f: function () { var m = A.mod; sifirla(); perdeKapat(); G.startKapisma(m, null, null); } }; };
  function hataGoster(kod) {
    var ad = rakip() ? esc(rakip().ad) : tx('Arkadaşın'), tekrar = A.tekrar;
    var T2 = function () { return { ad: 'Tekrar dene', f: function () { if (tekrar) tekrar(); } }; };
    A.faz = 'hata';
    if (kod === 'yok') {
      if (A.link) { sifirla(); sayfaya('kapKod'); kodHata(tx('Bu kodla oda yok')); return; }
      durumGoster('Oda bulunamadı', tx('Bu kodla oda yok'), TAMAM());
    } else if (kod === 'dolu') durumGoster('Oda dolu', tx('Bu oda dolu (2 kişi)'), YENI_ODA(), TAMAM());
    else if (kod === 'kapandi') durumGoster('Oda kapandı', tx('Oda 10 dk içinde başlamadı ya da süresi doldu.'), YENI_ODA(), TAMAM());
    else if (kod === 'kuran-cikti') durumGoster('Oda kapandı', tx('{ad} odayı kapattı', { ad: ad }), TAMAM());
    else if (kod === 'surum') durumGoster('Sürüm farkı', tx('Arkadaşın oyunun eski sürümünde · sayfayı yenilesin'), TAMAM());
    else if (kod === 'cok') durumGoster('Biraz bekle', tx('Çok fazla deneme oldu. Birkaç dakika sonra yeniden dene.'), TAMAM());
    else if (kod === 'ag') durumGoster('İnternet yok', tx('Bağlantını denetle.'), T2(), BOT());
    else if (kod === 'kopuk') durumGoster('Bağlantı koptu', tx('Odaya yeniden bağlanılamadı.'), T2(), TAMAM());
    else durumGoster('Sunucu cevap vermiyor', tx('Arkadaş odası şu an açılamıyor'), T2(), BOT());
  }

  // ---------- bekleme odası (§5) ----------
  function odaCiz() {
    var D = A.oda; if (!D) return;
    perdeAc(); A.faz = 'bekle';
    var b = ben(), kuran = b === 'kuran', R = rakip(), K = D[b] || bilgi(), dolu = !!R;
    var kart = function (kim, o, sen) {
      return '<div class="oda-kart ' + (sen ? 'oda-sen' : 'oda-o') + (o && !o.bagli ? ' kopuk' : '') + '"><i class="kp-civi" aria-hidden="true"></i>' +
        '<canvas id="odaKart' + kim + '" width="96" height="96" aria-hidden="true"></canvas><b>' + (sen ? tx('Sen') : '<bdi data-dil-yok>' + esc(o.ad === 'Tırmanıcı' ? tx(o.ad) : o.ad) + '</bdi>') + '</b>' +
        '<small>' + (sen ? '<bdi data-dil-yok>' + esc(o.ad === 'Tırmanıcı' ? tx(o.ad) : o.ad) + '</bdi>' : o.bagli ? tx('arkadaş') : tx('Bağlantı bekleniyor…')) + '</small>' +
        ((sen ? kuran : !kuran) ? '<em class="oda-taci" title="' + tx('odayı kuran') + '" aria-label="' + tx('odayı kuran') + '">' + TAC + '</em>' : '') + '</div>';
    };
    var bos = '<div class="oda-kart oda-bos" aria-label="' + tx('Bekleniyor…') + '"><canvas id="odaBosC" width="96" height="96" aria-hidden="true"></canvas><small>' + tx('Bekleniyor…') + '</small></div>';
    var modlar = MODLAR.map(function (m) {
      var sec = m.id === D.mod;
      return '<button type="button" class="oda-mod' + (sec ? ' secili' : '') + '" role="radio" aria-checked="' + sec + '" data-mod="' + m.id + '" style="--kp-renk:' + m.renk + '"' +
        (kuran ? '' : ' disabled aria-disabled="true"') + '>' + tx(m.ad) + '</button>';
    }).join('');
    var dug = kuran
      ? (dolu ? '<button type="button" class="ana buyuk genis" id="odaBaslat"' + (R.bagli ? '' : ' disabled') + '>' + tx('Başlat') + '</button><button type="button" class="oda-ikincil" id="odaDavet">' + tx('Davet et') + '</button>'
        : '<button type="button" class="ana buyuk genis" id="odaDavet">' + tx('Davet et') + '</button>')
      : '<p class="oda-bilgi">' + tx('{ad} başlatacak', { ad: esc(D.kuran && D.kuran.ad) }) + '</p>';
    $('odaIc').innerHTML =
      '<div class="kp-aski"><i class="kp-ip" aria-hidden="true"></i><div class="kp-tabela oda-tabela"><h2 id="odaBaslik">' + tx('Arkadaş odası') + '</h2>' +
        '<button type="button" class="oda-kod" id="odaKodTab" aria-label="' + tx('Kodu kopyala: {kod}', { kod: A.kod }) + '"><bdi data-dil-yok>' + A.kod + '</bdi></button></div></div>' +
      '<div class="oda-kartlar' + (A.yeniGeldi ? ' geldi' : '') + '">' + kart('Sen', K, true) + (dolu ? kart('O', R, false) : bos) + '</div>' +
      '<div class="oda-modlar" role="radiogroup" aria-label="' + tx('Mod') + '">' + modlar + '</div>' +
      (kuran ? '' : '<p class="oda-bilgi kucuk">' + tx('Modu {ad} seçer', { ad: esc(D.kuran && D.kuran.ad) }) + '</p>') +
      (A.benKopuk ? '<p class="oda-uyari">' + tx('Bağlantı bekleniyor…') + '</p>' : '') +
      (A.surumUyari ? '<p class="oda-uyari">' + tx('Arkadaşın oyunun eski sürümünde · sayfayı yenilesin') + '</p>' : '') +
      '<div class="oda-dugmeler">' + dug + '</div>' +
      (A.sorCik ? '<div class="oda-sor" role="alertdialog" aria-label="' + tx('Odadan çıkılsın mı?') + '"><b>' + tx('Odadan çıkılsın mı?') + '</b><span><button type="button" id="odaCikEvet">' + tx('Çık') + '</button><button type="button" id="odaCikHayir">' + tx('Kal') + '</button></span></div>'
        : '<button type="button" class="metin-btn" id="odaCik">' + tx('Odadan çık') + '</button>') +
      '<p class="oda-sure" id="odaSure"></p>';
    karakterCiz($('odaKartSen'), K.gor, 0.3);
    if (dolu) karakterCiz($('odaKartO'), R.gor, -0.3); else salinanCira($('odaBosC'), performance.now());
    if (A.yeniGeldi) { A.yeniGeldi = false; if (!reduceMotion && $('odaBaslat')) $('odaBaslat').classList.add('ag-sal'); }
    $('odaKodTab').onclick = kodKopyala;
    if ($('odaDavet')) $('odaDavet').onclick = davet;
    if ($('odaBaslat')) $('odaBaslat').onclick = function () { this.disabled = true; A.bag.gonder({ t: 'basla' }); };
    if ($('odaCik')) $('odaCik').onclick = cikSor;
    if ($('odaCikEvet')) { $('odaCikEvet').onclick = cik; $('odaCikHayir').onclick = function () { A.sorCik = false; odaCiz(); }; $('odaCikHayir').focus({ preventScroll: true }); }
    $('odaIc').querySelector('.oda-modlar').onclick = function (e) {
      var m = e.target.closest('.oda-mod'); if (!m || !kuran || m.disabled || m.dataset.mod === D.mod) return;
      A.mod = m.dataset.mod; A.bag.gonder({ t: 'mod', mod: m.dataset.mod });
    };
    sureYaz(); clearInterval(A.sayacT); A.sayacT = setInterval(sureYaz, 1000);
    var f = $('odaBaslat') && !$('odaBaslat').disabled ? $('odaBaslat') : $('odaDavet');
    if (f && !A.sorCik && document.activeElement && !$('odaIc').contains(document.activeElement)) f.focus({ preventScroll: true });
    takim('oda');
  }
  var TAC = '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M3 14l1.5-8 4 4L10 4l1.5 6 4-4L17 14z" fill="#ffd24a" stroke="#15112a" stroke-width="1.8" stroke-linejoin="round"/><rect x="3" y="14.5" width="14" height="3" rx="1" fill="#ffd24a" stroke="#15112a" stroke-width="1.6"/></svg>';
  // "Oda 10 dk açık kalır · 9:41"; son dakika sarı. Süre yalnız beklerken işler (maç başlayınca durur).
  function sureYaz() {
    var el = $('odaSure'); if (!el || !A.oda) return;
    if (A.oda.kapanis == null) { el.textContent = ''; return; }
    var kalan = Math.max(0, Math.ceil((A.bag.yerelAn(A.oda.kapanis) - Date.now()) / 1000)), dk = Math.floor(kalan / 60), sn = kalan % 60;
    el.textContent = tx('Oda 10 dk açık kalır') + ' · ' + dk + ':' + (sn < 10 ? '0' : '') + sn;
    el.classList.toggle('son', kalan <= 60);
  }
  function davetAdres() {
    var u = (window.KuyuPaket ? window.KuyuPaket.kok() : location.origin + location.pathname) + '?oda=' + A.kod;
    return ONL.ayar().url === ONL.YEREL.url ? u + '&online=yerel' : u; // yerel denemede bağlantıyı açan da yerel sunucuya gider
  }
  function kopyala(metin, bildirim) {
    var bitti = function () { toast(tx(bildirim), 1800, 'cevap'); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(metin).then(bitti, bitti); else bitti();
  }
  function kodKopyala() { kopyala(A.kod, 'Kod kopyalandı'); }
  function davet() {
    var url = davetAdres(), metin = tx('Hoook!\'ta benimle kapış! Oda kodu: {kod}', { kod: A.kod });
    if (navigator.share) navigator.share({ title: 'Hoook!', text: metin, url: url }).catch(function () { /* vazgeçti */ });
    else kopyala(metin + ' ' + url, 'Davet bağlantısı kopyalandı');
  }
  function cikSor() { if (rakip()) { A.sorCik = true; odaCiz(); } else cik(); }
  function cik() { var link = A.link; sifirla(); perdeKapat(); if (link || !G.save().profile) menuyeDon(); else G.anaMenu(); }
  // Bağlantıdan gelen yeni oyuncu: maçtan sonra olağan ilk açılış akışı (ad, tanıtım)
  function menuyeDon() { G.anaMenu(); if (!G.save().profile && S().girisAc) S().girisAc(); }

  // ---------- bağlantı ----------
  function baglan(kod, token) {
    A.kod = kod;
    A.bag = new ODA.Baglanti(kod, token, bilgi(), dinle);
  }
  function kur(mod) {
    if (!acik()) return;
    sifirla(); A.mod = mod; A.faz = 'kuruluyor'; A.tekrar = function () { kur(mod); };
    if (S().kapKapat) S().kapKapat();
    yukleniyor('Oda kuruluyor…');
    ODA.kur(mod).then(function (o) { if (A.faz !== 'kuruluyor') return; baglan(o.kod, o.token); }, function (e) { if (A.faz === 'kuruluyor') hataGoster(e.tur); });
  }
  // kaynak: 'kod' (alt sayfadaki kutular) | 'link' (?oda=)
  function katil(kod, kaynak) {
    if (!acik()) return Promise.resolve(false);
    sifirla(); A.link = kaynak === 'link'; A.faz = 'katiliyor'; A.tekrar = function () { katil(kod, kaynak); };
    if (A.link) yukleniyor('Odaya katılıyor…');
    return ODA.bak(kod).then(function () {
      if (A.faz !== 'katiliyor') return false;
      if (S().kapKapat) S().kapKapat();
      if (!A.link) yukleniyor('Odaya katılıyor…');
      baglan(kod, null); return true;
    }, function (e) {
      if (A.faz !== 'katiliyor') return false;
      if (!A.link && (e.tur === 'yok' || e.tur === 'cok')) { A.faz = 'yok'; return e.tur; } // kod girişinde kalınır: kutular sallanır
      hataGoster(e.tur); return false;
    });
  }
  function dinle(m) {
    var macta = A.faz === 'mac' || A.faz === 'sonuc';
    switch (m.t) {
      case '_acik': return;
      case '_bitti':
        if (macta && G.kapAgMacta()) { G.kapAgIleti({ t: 'ayrildi', kapandi: m.kod === 'kuran-cikti' || m.kod === 'kapandi' }); A.bag = null; A.faz = 'bitti'; return; }
        A.bag = null; hataGoster(m.kod); return;
      case '_kopuk': case '_geri':
        A.benKopuk = m.t === '_kopuk';
        if (macta) G.kapAgIleti(m); else if (A.faz === 'bekle') odaCiz();
        return;
      case 'uyari': if (m.kod === 'surum') { A.surumUyari = true; if (A.faz === 'bekle') odaCiz(); } return;
      case 'oda': {
        var onceR = rakip(), once = A.oda;
        A.oda = m; A.mod = m.mod;
        if (!onceR && rakip() && once) { A.yeniGeldi = true; G.sesGeldi && G.sesGeldi(); } // arkadaş katıldı anı: kart iner, kısa tını ve titreşim
        if (m.durum === 'bekle' && (A.faz === 'katiliyor' || A.faz === 'kuruluyor' || A.faz === 'bekle')) odaCiz();
        return;
      }
      case 'basla':
        if (m.geri && macta && m.tur === A.tur) return; // bağlantı döndü: maç sürüyor
        if (m.geri && m.tur !== A.tur) { A.bag.gonder({ t: 'terk', tur: m.tur }); A.tur = m.tur; return; } // sayfa yenilendi: o maç kaybedildi
        A.tur = m.tur; A.faz = 'mac'; A.sorCik = false;
        perdeKapat(); if (S().ustleriKapat) S().ustleriKapat();
        var R = rakip() || { ad: tx('Arkadaş'), gor: {} };
        G.startKapisma(m.mod, null, null, { ag: { kanal: A.bag, tur: m.tur, mod: m.mod, tohum: m.tohum, enY: m.enY, kural: m.kural === 'puan' ? 'puan' : 'hiz', makara: m.makara === true, baslaAn: A.bag.yerelAn(m.baslaAn), ad: R.ad, gor: R.gor, koltuk: ben(),
          rovans: function () { A.bag.gonder({ t: 'rovans' }); },
          odaya: function () { A.bag.gonder({ t: 'odaya' }); A.faz = 'bekle'; G.anaMenu(); if (A.oda) { A.oda.durum = 'bekle'; odaCiz(); } },
          menu: function () { sifirla(); menuyeDon(); } } });
        return;
      case 'sonuc': A.faz = 'sonuc'; G.kapAgIleti(m); return;
      case 'kopuk': case 'geri':
        if (macta) G.kapAgIleti(m); // bekleme odasında "oda" görünümü bağlı/kopuk bilgisini taşır
        return;
      case 'ayrildi':
        if (macta) G.kapAgIleti(m); else toast(tx('{ad} odadan ayrıldı', { ad: esc(A.oda && A.oda.misafir ? A.oda.misafir.ad : tx('Arkadaşın')) }), 2200);
        return;
      case 'odaya': case 'rovans': case 'k':
        if (macta) G.kapAgIleti(m);
        return;
    }
  }

  // ---------- alt sayfa: Arkadaşla, kod girişi ----------
  function kutularYaz() {
    var v = AG.kodTemiz($('odaKodGir').value), K = $('odaKutular').children;
    for (var i = 0; i < K.length; i++) { K[i].textContent = v[i] || ''; K[i].classList.toggle('sira', i === v.length && document.activeElement === $('odaKodGir')); }
    $('odaKatilGit').disabled = v.length !== AG.KOD_UZ;
    return v;
  }
  function kodHata(metin) {
    var h = $('odaKodHata'); h.textContent = metin; h.hidden = !metin;
    var k = $('odaKutular'); if (metin && !reduceMotion) { k.classList.remove('salla'); void k.offsetWidth; k.classList.add('salla'); }
  }
  var katiliyor = false;
  function kodKatil() {
    var v = kutularYaz(); if (v.length !== AG.KOD_UZ || katiliyor) return;
    katiliyor = true; kodHata(''); $('odaKatilGit').textContent = tx('Odaya katılıyor…'); $('odaKatilGit').disabled = true;
    katil(v, 'kod').then(function (r) {
      katiliyor = false; $('odaKatilGit').textContent = tx('Katıl'); kutularYaz();
      if (r === 'yok') kodHata(tx('Bu kodla oda yok'));
      else if (r === 'cok') kodHata(tx('Çok fazla deneme oldu. Birkaç dakika sonra yeniden dene.'));
    });
  }
  function kur0() {
    if (!$('odaKodGir')) return;
    var g = $('odaKodGir');
    g.addEventListener('input', function () { var v = AG.kodTemiz(g.value); if (g.value !== v) g.value = v; kodHata(''); if (kutularYaz().length === AG.KOD_UZ) kodKatil(); });
    g.addEventListener('focus', kutularYaz); g.addEventListener('blur', kutularYaz);
    g.addEventListener('keydown', function (e) { if (e.key === 'Enter') kodKatil(); });
    $('odaKutular').addEventListener('click', function () { g.focus(); });
    $('odaKatilGit').addEventListener('click', kodKatil);
    $('odaKurBtn').addEventListener('click', function () { if (S().arkadasSayfa) S().arkadasSayfa('kapMod', 'oda'); });
    $('odaKatilBtn').addEventListener('click', function () { if (S().arkadasSayfa) S().arkadasSayfa('kapKod'); });
  }
  kur0();
  function kodGirisAc() { var g = $('odaKodGir'); g.value = ''; kodHata(''); kutularYaz(); setTimeout(function () { g.focus({ preventScroll: true }); }, 60); }

  // Android geri: soru açıksa kapanır; arkadaş varken önce sorar; yükleniyor/durum perdesinde Vazgeç/Tamam gibi
  function geri() {
    if (!perdeAcik()) return false;
    if (A.faz === 'bekle') { if (A.sorCik) { A.sorCik = false; odaCiz(); } else cikSor(); return true; }
    var b = $('odaVazgec') || $('odaIki') || $('odaBir'); if (b) b.click(); return true;
  }

  window.KuyuArkadas = { acik: acik, kur: kur, katil: katil, geri: geri, vazgec: function () { TAMAM().f(); }, kodGirisAc: kodGirisAc,
    // ?oda=K7QF bağlantısı: dil seçiminden sonra doğrudan "Odaya katılıyor" (ad sorulmaz; maçtan sonra olağan ilk açılış)
    link: function (kod) { kod = AG.kodTemiz(kod); if (!acik() || !AG.kodGecerli(kod)) return false; katil(kod, 'link'); return true; },
    // sayfa yenilendi (bu sekmede açık oda vardı): aynı koltuğa döner; oda kapandıysa olağan durum kartı
    donus: function () {
      var y = ODA.yedek && ODA.yedek(); if (!acik() || !y || !AG.kodGecerli(y.kod) || !y.token) return false;
      sifirla(); A.link = true; A.faz = 'katiliyor'; A.tekrar = function () { katil(y.kod, 'link'); };
      yukleniyor('Odaya katılıyor…'); baglan(y.kod, y.token); return true;
    },
    durum: function () { return { faz: A.faz, kod: A.kod, koltuk: ben(), oda: A.oda, olcum: A.bag && A.bag.olcum, rtt: A.bag && A.bag.rtt }; } };
})();
