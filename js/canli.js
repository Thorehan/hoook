/* Hoook · genel canlı eşleşme, yalnız Sıradan (Görev 5b, v0.99.61; docs/istisare-11-canli.md). Tarayıcıda window.KuyuCanli.
   v0.99.63'ten beri herkese açık (Törehan "aç", 07/12): Sıradan'da mod seçen herkes kuyruğa girer. Ranked canlıda kapalı (bot; hesap
   bağlama mağaza paketiyle). Kapatma: aşağıdaki ACIK = false (tek satır) → herkes bugünkü bot maçına; ?canli=0 tek cihazda kapatır,
   ?canli=1 ACIK false iken tek cihazda açar (deneme).
   Akış: Kapışma "Rakip aranıyor" perdesi (game.js kapPerde 'ara') buraya sorar → kuyruk nesnesine WebSocket (/eslesme/ws, ara {p, mod})
   → eşleşince eşleşme odasına bağlanılır (js/oda.js Baglanti, yol /eslesme/oda/<ad>/ws, jetonla) → oda "basla" deyince maç
   game.js ağ moduyla (startKapisma o.ag, arkadaş odasıyla aynı çekirdek) başlar. 15 sn'de gerçek rakip yoksa ya da sunucuya
   ulaşılamazsa bugünkü yerel "yapay" bot maçı. Gönderilen: oyuncu adı, kuşanılan eşya kimlikleri, Hikâye'de ulaşılan bölüm.
   v0.99.111 (Görev 39, docs/yaris.md): canlı tırmanma yarışı, yalnız ?yaris=2. Sıraya giren tek başına koşuyu (ısınma) oynar; arama
   süresizdir, bota düşülmez; sunucu kuyruğu (60 sn) ya da ağ kapanırsa sessizce yeniden girilir. Rakip bulununca maç ağ moduyla başlar.
   Kuyruk ayrı: ara {p, mod: 'tirman', ayar: {tavan, boy}} (yalnız aynı tavan ve uzunluk eşleşir). Sunucu "tirman"ı tanımıyorsa
   (eski Worker: /oda/saglik'te eslesmeModlar yok ya da arama "gecersiz") giriş "yakında" der. Ölçüm olayı gönderilmez.
   v0.99.113 (Görev 41): aynı akışın Ranked'i: ara {p, mod: 'tirman-ranked', belge} (Firebase kimliği, js/online.js rankedBelge); ayar gitmez (sunucuda
   sabit), 10 sn'de bir "yokla" (aralık genişledi). Puanı sunucu yazar; sonuçtan sonra "rank" iletisi gelir. Sunucuda yoksa "yakında". */
(function () {
  'use strict';
  var W = window, G = W.KuyuGame, ODA = W.KuyuOda, AG = W.KuyuKapismaAg, ONL = W.KuyuOnline;
  // KAPATMA ANAHTARI (v0.99.63): false yapılıp yayınlanırsa canlı eşleşme herkeste kapanır, Sıradan bugünkü yerel bot maçına döner.
  var ACIK = true;
  var AC = /[?&]canli=1(&|$)/.test(location.search), KAPAT = /[?&]canli=0(&|$)/.test(location.search); // tek cihazda aç / kapat
  var ARA_MS = 15000, IPTAL_MS = 2000, GEL_MS = 17000;
  var PILOT = !!(W.KuyuPilot && W.KuyuPilot.ACIK); // v0.99.92: ilk bölge pilotunda (?pilot=1) canlı eşleşme yok, Sıradan bot maçı
  var KANCA2 = !!(W.KuyuGorunum && W.KuyuGorunum.kuralDeneme); // v0.99.105: ayrı kayıtlı denemede canlı eşleşme yok, Sıradan bot maçı
  function acik() { return !!(!KAPAT && !PILOT && !KANCA2 && (ACIK || AC) && ODA && AG && G && ODA.hazir()); }
  // v0.99.111: canlı tırmanma: online deneme gereği kapalıyken de yalnız eşleşme (kuyruk + oda) açılır; Firebase, skor, ölçüm yok
  var YARIS = !!(W.KuyuGorunum && W.KuyuGorunum.yaris), ONLY = W.KuyuOnline;
  function tirmanAcik() {
    return !!(YARIS && !KAPAT && !PILOT && (ACIK || AC) && ODA && AG && G && W.KuyuYaris && typeof WebSocket !== 'undefined' &&
      ONLY && ONLY.ayar && ONLY.ayar().url && !(ONLY.yerelKilit && ONLY.yerelKilit()));
  }
  function tx(s, v) { return W.KuyuDil ? W.KuyuDil.T(s, v) : s; }
  function bilgi() { var s = G.save(); return { ad: (s.profile && s.profile.name) || tx('Tırmanıcı'), gor: G.kusanilan(), enY: G.enYuksek() }; }

  // Oda durumu (eşleşmeden sonra): faz 'bagla' (odaya bağlanılıyor) | 'mac' | 'bitti'
  var C = null;
  function odaKapat(ayril) { if (C && C.bag) C.bag.kapat(ayril); if (C) { clearTimeout(C.zam); C.faz = 'bitti'; } C = null; }
  function obur(k) { return k === 'kuran' ? 'misafir' : 'kuran'; }

  // Arama: geri { iptal() }. cb.bot(neden) bir kez çağrılır (gerçek rakip yok → yerel bot); eşleşmede maç kendiliğinden başlar.
  // o.surekli (v0.99.111, tırmanma): 15 sn sınırı yok; o.ayar aramayla gider
  function ara(mod, cb, o) {
    o = o || {};
    var h = { bitti: false, ws: null, t0: Date.now(), surekli: !!o.surekli }, zam = [];
    var temizle = function () { zam.forEach(clearTimeout); zam = []; if (h.ws) { var w = h.ws; h.ws = null; clearInterval(h.yokla); w.onclose = w.onmessage = w.onerror = null; try { w.close(1000); } catch (e) { /* */ } } };
    var bot = function (neden) { if (h.bitti) return; h.bitti = true; temizle(); odaKapat(true); if (cb && cb.bot) cb.bot(neden); };
    h.iptal = function () { // Vazgeç ya da maç dışına çıkış: kuyruktan / odadan çık (maç başladıysa dokunmaz)
      if (h.bitti && !(C && C.h === h && C.faz === 'bagla')) return;
      h.bitti = true; if (h.ws && h.ws.readyState === 1) { try { h.ws.send(JSON.stringify({ t: 'iptal' })); } catch (e) { /* */ } }
      temizle(); if (C && C.h === h && C.faz === 'bagla') odaKapat(true);
    };
    var ws; try { ws = new WebSocket(ODA.adres('/eslesme/ws').replace(/^http/, 'ws')); } catch (e) { setTimeout(function () { bot('ag'); }, 0); return h; }
    h.ws = ws;
    h.ranked = !!o.belge;
    ws.onopen = function () {
      if (h.ws !== ws) return;
      ws.send(JSON.stringify(o.belge ? { t: 'ara', p: AG.ISTEMCI_P || 1, mod: mod, belge: o.belge } : o.ayar ? { t: 'ara', p: AG.ISTEMCI_P || 1, mod: mod, ayar: o.ayar, belge: o.kimlik } : { t: 'ara', p: AG.ISTEMCI_P || 1, mod: mod }));
      if (o.belge) h.yokla = setInterval(function () { if (h.ws === ws && ws.readyState === 1) ws.send('{"t":"yokla"}'); }, AG.RANKED.yoklaMs);
    };
    ws.onerror = function () { /* onclose gelir */ };
    ws.onclose = function () { if (h.ws === ws) { h.ws = null; clearInterval(h.yokla); bot('ag'); } };
    ws.onmessage = function (e) {
      var m; try { m = JSON.parse(e.data); } catch (x) { return; }
      if (m.t === 'sira' && cb && cb.sira) { cb.sira(); return; }
      if (m.t === 'eslesti' && !h.bitti) { h.bitti = true; temizle(); if (cb && cb.bulundu) cb.bulundu(); bagla(h, m, cb); return; }
      if (m.t === 'iptal' || m.t === 'hata') bot(m.kod || 'iptal');
    };
    // 15 sn: kuyruktan çıkılır; sunucu o ana dek eşleştirmişse "eslesti" iptalden önce gelir (aynı soket sırası) ve maç olur
    if (!h.surekli) zam.push(setTimeout(function () {
      if (h.bitti) return;
      if (h.ws && h.ws.readyState === 1) h.ws.send(JSON.stringify({ t: 'iptal' }));
      zam.push(setTimeout(function () { bot('sure'); }, IPTAL_MS));
    }, ARA_MS));
    return h;
  }

  // Eşleşti: odaya bağlan; "basla" gelince maç. Rakip gelmezse (oda "gelmedi" ya da 17 sn) bot.
  function bagla(h, m, cb) {
    odaKapat(true);
    var c = C = { h: h, faz: 'bagla', oda: null, tur: 0, mod: m.mod, koltuk: m.koltuk, ranked: !!h.ranked, beklendi: Date.now() - h.t0, bag: null, zam: null };
    var dus = function (neden) { if (C !== c || c.faz !== 'bagla') return; odaKapat(true); if (cb && cb.bot) cb.bot(neden); };
    c.zam = setTimeout(function () { dus('gelmedi'); }, GEL_MS);
    c.bag = new ODA.Baglanti(m.oda, m.token, bilgi(), function (x) { dinle(c, x, dus); }, { yol: '/eslesme/oda/' + m.oda + '/ws', tirman: m.mod === 'tirman' });
  }
  function rakip(c) { return (c.oda && c.oda[obur(c.koltuk)]) || { ad: tx('Tırmanıcı'), gor: {} }; }
  function dinle(c, m, dus) {
    if (C !== c) return;
    var macta = c.faz === 'mac';
    switch (m.t) {
      case '_acik': case 'pong': case 'uyari': return;
      case '_bitti':
        if (!macta) { dus(m.kod || 'kopuk'); return; }
        c.faz = 'bitti';
        if (G.kapAgMacta()) G.kapAgIleti({ t: 'ayrildi', kapandi: m.kod !== 'rakip-ayrildi' }); // rakip ayrıldıysa "ayrildi" zaten geldi
        return;
      case 'oda': c.oda = m; return;
      case 'basla':
        if (m.geri && macta && m.tur === c.tur) return; // bağlantı döndü: maç sürüyor
        clearTimeout(c.zam); c.tur = m.tur; c.faz = 'mac';
        var R = rakip(c), tir = m.mod === 'tirman';
        if (tir && TR) TR.durum = 'mac';
        if (W.KuyuScreens && W.KuyuScreens.ustleriKapat) W.KuyuScreens.ustleriKapat();
        G.startKapisma(m.mod, null, null, { ag: { kanal: c.bag, tur: m.tur, mod: m.mod, tohum: m.tohum, enY: m.enY, kural: m.kural === 'puan' ? 'puan' : 'hiz', makara: m.makara === true,
          tavan: tir ? m.tavan : null, boy: tir ? m.boy : null,
          baslaAn: c.bag.yerelAn(m.baslaAn), ad: R.ad, gor: R.gor, koltuk: c.koltuk, canli: true, ranked: m.ranked === true, puan: m.ranked && m.puan ? { ben: +m.puan[c.koltuk] || 0, rakip: +m.puan[obur(c.koltuk)] || 0 } : null, bekledi: c.beklendi,
          rovans: function () { if (C === c && c.bag) c.bag.gonder({ t: 'rovans' }); },
          yeni: function () { var mod = c.mod; odaKapat(true); if (tir) { tirmanBirak(); if (G.yarisCanli) G.yarisCanli(c.ranked); } else G.startKapisma(mod, null, null); }, // aynı modda yeniden arama (tırmanma: ısınma + arama)
          menu: function () { odaKapat(true); if (tir) tirmanBirak(); G.anaMenu(); } } });
        if (!m.geri && m.tur === 1 && !tir) G.kapOlay && G.kapOlay('k_eslesme', Math.round(c.beklendi / 1000)); // tırmanma denemesi ölçüme gitmez
        return;
      case 'sonuc': case 'rank': case 'odul': case 'k': case 'kopuk': case 'geri': case 'rovans': case 'ayrildi': case '_kopuk': case '_geri':
        if (macta) G.kapAgIleti(m);
        return;
    }
  }

  // ---------- canlı tırmanma yarışı (v0.99.111) ----------
  // TR: { durum: 'ara' | 'bulundu' | 'mac' | 'yok', h (arama), zam, deneme, dinle(durum) }. Arama düşerse (kuyruk süresi, ağ, rakip
  // odaya gelmedi) artan aralıkla (1–10 sn) yeniden girilir; "gecersiz"/"surum" (sunucu tanımıyor) → 'yok'.
  // v0.99.113: TR.ranked (Ranked kuyruğu); 'kimlik' = giriş olmadı. RSAGLIK: sunucuda Ranked var mı (null: bilinmiyor)
  var TR = null, RSAGLIK = null, OSAGLIK = false, SAGLIK = null; // SAGLIK: null (sorulmadı) | 'soruluyor' | 'var' | 'yok'
  function tirmanAyar() { var Y = W.KuyuYaris.AYAR; return AG.tirmanAyar({ tavan: Y.canliTavan, boy: Y.ozelBoy || Math.round(Y.hedefBoy / 20) }); }
  function trBildir() { if (TR && TR.dinle) try { TR.dinle(TR.durum); } catch (e) { /* */ } }
  function trGir() {
    var t = TR; if (!t || t.durum === 'yok' || t.durum === 'mac') return;
    if (!t.ranked) { // v0.99.128: hesabı olan oyuncu belgesini de gönderir (başarımları sunucu sayar); belge alınamazsa misafir gibi girer. Hesap burada açılmaz.
      var gir = function (b) { if (TR === t && !t.h) trAra(t, 'tirman', { surekli: true, ayar: tirmanAyar(), kimlik: b || undefined }); };
      if (OSAGLIK && ONL.rankedAcik && ONL.rankedAcik() && ONL.rankedGirisVar()) ONL.rankedBelge().then(gir, function () { gir(); }); else gir();
      return;
    }
    ONL.rankedBelge(t.belgeRed).then(function (b) { if (TR === t && !t.h) { t.belgeRed = false; trAra(t, AG.RANKED.mod, { surekli: true, belge: b }); } }, function () { if (TR === t) trTekrar(t); }); // ağ ya da Firebase yok: yeniden dene
  }
  function trTekrar(t) { t.h = null; t.deneme++; clearTimeout(t.zam); t.zam = setTimeout(function () { if (TR === t) trGir(); }, Math.min(10000, 1000 * t.deneme)); }
  function trAra(t, mod, o) {
    t.h = ara(mod, {
      sira: function () { if (TR === t) { t.deneme = 0; t.kimlikRed = 0; if (t.durum !== 'ara') { t.durum = 'ara'; trBildir(); } } },
      bulundu: function () { if (TR === t) { t.durum = 'bulundu'; trBildir(); } },
      bot: function (neden) {
        if (TR !== t || t.durum === 'mac') return;
        if (neden === 'gecersiz' || neden === 'surum' || neden === 'yakinda') { if (t.ranked) RSAGLIK = 'yok'; else SAGLIK = 'yok'; t.durum = 'yok'; trBildir(); return; }
        if (neden === 'kimlik') { t.belgeRed = true; t.kimlikRed = (t.kimlikRed | 0) + 1; if (t.kimlikRed > 1) { t.durum = 'yok'; t.kimlik = true; TR.dinle && TR.dinle('kimlik'); return; } } // belge bir kez yenilenir
        t.durum = 'ara'; trBildir(); trTekrar(t);
      } }, o);
  }
  // Sıraya gir (ısınma koşusu oyunda: game.js yarisCanli). dinle(durum) arayüzü günceller.
  function tirmanAra(dinle, ranked) {
    ranked = ranked === true;
    if (TR && TR.durum !== 'yok' && TR.ranked === ranked) { TR.dinle = dinle; trBildir(); return TR; }
    tirmanBirak();
    if (!tirmanAcik() || SAGLIK === 'yok' || (ranked && (RSAGLIK === 'yok' || !ONL.rankedAcik || !ONL.rankedAcik()))) return null;
    TR = { durum: 'ara', ranked: ranked, h: null, zam: null, deneme: 0, dinle: dinle };
    trGir(); trBildir();
    return TR;
  }
  // Sıradan çık (ısınma koşusu sürer). Maç başladıysa dokunmaz (maçtan çıkış game.js'de).
  function tirmanBirak() {
    var t = TR; if (!t) return; TR = null;
    clearTimeout(t.zam); if (t.h) t.h.iptal();
    if (t.durum !== 'mac' && C && C.mod === 'tirman' && C.faz === 'bagla') odaKapat(true);
  }
  // Sunucu tırmanmayı tanıyor mu (girişte bir kez sorulur): cb('var' | 'yok'). Ağ yoksa 'var' sayılmaz ama sonraki açılışta yine sorulur.
  function tirmanSaglik(cb) {
    if (!tirmanAcik()) { cb('yok'); return; }
    if (SAGLIK === 'var' || SAGLIK === 'yok') { cb(SAGLIK); return; }
    SAGLIK = 'soruluyor';
    var bitti = false, son = function (v, kalici) { if (bitti) return; bitti = true; SAGLIK = kalici ? v : null; cb(v); };
    setTimeout(function () { son('yok', false); }, 8000);
    try {
      fetch(ODA.adres('/oda/saglik'), { method: 'GET', credentials: 'omit' }).then(function (r) { return r.json(); }).then(function (j) {
        var kuyu = !(j && typeof j.kuyu === 'string') || j.kuyu === W.KuyuYaris.imza(); // v0.99.127: sunucunun kuyuları başka sürümden → "yakında" (eski sunucu alanı göndermez)
        OSAGLIK = !!(j && j.odul === true); // v0.99.128: sunucu ödülleri tutuyor mu
        RSAGLIK = j && j.tirmanRanked === true && kuyu ? 'var' : 'yok';
        son(kuyu && j && Array.isArray(j.eslesmeModlar) && j.eslesmeModlar.indexOf('tirman') >= 0 ? 'var' : 'yok', true);
      }, function () { son('yok', false); });
    } catch (e) { son('yok', false); }
  }

  W.KuyuCanli = { acik: acik, ara: ara, ARA_MS: ARA_MS, birak: function () { odaKapat(true); },
    tirmanAcik: tirmanAcik, tirmanAra: tirmanAra, tirmanBirak: tirmanBirak, tirmanSaglik: tirmanSaglik, tirmanAyar: tirmanAyar, rankedVar: function () { return RSAGLIK === 'var' && !!(ONL.rankedAcik && ONL.rankedAcik()); },
    tirmanDurum: function () { return TR ? TR.durum : null; },
    durum: function () { return C ? { faz: C.faz, koltuk: C.koltuk, tur: C.tur, mod: C.mod, olcum: C.bag && C.bag.olcum, rtt: C.bag && C.bag.rtt } : null; } };
})();
