/* Hoook · Kapışma ağ kuralları (Görev 5a, arkadaş odası; İstişare 11). İstemci (window.KuyuKapismaAg), oda sunucusu
   (sunucu/src/oda-cekirdek.js) ve Node testleri (tools/oda-test.js) AYNI dosyayı kullanır: kazanan iki tarafta da aynı
   kuralla, sim zamanına göre belirlenir.
   Her istemci kendi sim'ini koşturur; sunucuya seyrek "özet" (d) gönderir: { T sim sn, m metre, maxVy, won, bitisT, sondu,
   sonduT }. Kazananı sunucu ilan eder: bir taraf bittiğinde öbürünün sim zamanı o ana yetişince karar verilir.
   Motor (engine.js) gerektirmez; Kapışma mod sınırları kapisma.js AYAR ile aynı olmalı (test denetler). */
(function (root) {
  'use strict';
  // Protokol 2 (v0.99.55): 30 Saniye puan kuralı odada. Sunucu 1 ve 2'yi kabul eder; maç başlarken iki oyuncu da 2 ise oda
  // puan kuralıyla, biri 1 ise eski hız kuralıyla oynar (kural "basla" iletisinde gelir; eski istemci yok sayar, zaten hız kuralı).
  // İstemci, Worker dağıtılana dek 1 gönderir (ODA_PUAN false): eski sunucu 2'yi "surum" diye reddederdi. Bkz. docs/otuz-puan.md.
  // Protokol 3 (v0.99.57, docs/makara-hikaye.md): makara odada. İki oyuncu da 3 ise sunucu "basla"da makara: true gönderir, parkurda
  // makara olur (Hikâye'de öğrenilmişse). İstemci 3'ü yalnız makara açıkken (MAKARA_YAYIN) ve Worker dağıtıldıktan sonra (ODA_MAKARA) gönderir;
  // yoksa 2 (makarasız). Sunucu 1, 2 ve 3'ü kabul eder.
  var PROTOKOL = 3, PROTOKOL_DESTEK = [1, 2, 3];
  var ODA_PUAN = true;                          // v0.99.56: Worker protokol 2 ile dağıtıldı (Fable 07/12); istemci protokol 2 ile bağlanır
  var ODA_MAKARA = true;                        // v0.99.58: Worker protokol 3 ile dağıtıldı (Fable 07/12); v0.99.59: makara açık, istemci p3 (?makara=0 ile p2)
  var MAKARA_ACIK = !!(root && root.KuyuBolumler && root.KuyuBolumler.MAKARA_YAYIN);
  var ISTEMCI_P = ODA_MAKARA && MAKARA_ACIK ? 3 : ODA_PUAN ? 2 : 1;
  // Oda kodu: 4 harf; ünlü yok (kod sözcük oluşturmasın), karışan 0/O, 1/I yok → 21 ünsüz + 8 rakam = 29 karakter, 707.281 kod
  var ALFABE = 'BCDFGHJKLMNPQRSTVWXYZ23456789', KOD_UZ = 4;
  var SINIR = { yaris: { enCok: 150 }, otuz: { sure: 30, esik: 0, maxV: 2600, kural: 'puan', bol: 3 }, su: { enCok: 180 }, tirman: { enCok: 90 } }; // tirman.enCok: varsayılan tavan (maçta odanın tavanı)
  // Olanaksız sınırları: en güçlü botların ölçülen en yüksek değerinin ~2 katı (v0.99.42 ölçümü: 30 Saniye'de anlık yukarı hız
  // 4.490, yarım saniyede tırmanış 158 m/sn; diğer modlarda 1.433 ve 84 m/sn; Yarış'ta en kısa tepe 10,7 sn). Halka itişleri
  // motorun hız tavanını aşabildiği için tavan (MAXV) sınır olarak kullanılamaz.
  // hiz.tirman (v0.99.180): dürüst koşu 3000'i ara sıra geçiyordu (2000 kuyu, 6500 koşu: 12 haksız ret, en yüksek 3700). Bu gerçek hız değil, tek karelik
  // yer değiştirme: Çıra halkanın içinden ip boyu çemberine (MIN_LEN) ya da tahta köşesinden dışarı itilir. Fizikten çıkan üst sınır: halkada
  // (MAXV × 1,25 + MIN_LEN ÷ DT) × 0,97 ≈ 4190, köşede ≈ 4600. Hileye karşı asıl koruma bu değil: tirmanis (yarım sn), tirmanHiz ve RANKED.hizUst.
  // diger 5000 (v0.99.193): hız 2'de aynı tek karelik itiş Yarış ve Sudan Kaç'ta da 3000'i geçiyor (800 dürüst koşuda 6 haksız ret, en yüksek 3369; bugünkü
  // kuralla en yüksek 2004). Worker bu dosyayla, yeni kurallar açılmadan ÖNCE dağıtılır (docs/kural-acma.md).
  var UST = { hiz: { otuz: 9000, tirman: 5000, diger: 5000 }, tirmanis: { otuz: 320, diger: 170 }, tepe: 6, tirmanHiz: 110 }; // tirmanHiz (v0.99.111): tırmanmada en kısa bitiş = uzunluk ÷ 110 m/sn (ölçülen en hızlı ~56 m/sn'nin 2 katı)
  var MODLAR = ['yaris', 'otuz', 'su'];         // arkadaş odasının modları (değişmez)
  // v0.99.111 (Görev 39): tırmanma yarışı yalnız genel eşleşmede (?yaris=2 deneme oyuncuları birbiriyle; ayrı kuyruk). Kuyruk ve eşleşme
  // odası ESLESME_MODLAR'ı kabul eder; arkadaş odasında yok. Protokol aynı (3): eski sunucu "tirman" aramasını "gecersiz" diye reddeder,
  // istemci girişte "yakında" der. Tavan (sn) ve uzunluk (m) aramayla gider; yalnız ikisi aynı olanlar eşleşir, sunucu "basla"da yollar.
  var ESLESME_MODLAR = MODLAR.concat('tirman');
  var TIRMAN = { tavan: 90, tavanAlt: 30, tavanUst: 300, boy: 1625, boyAlt: 100, boyUst: 3000 };
  function tirmanAyar(o) {
    o = o && typeof o === 'object' ? o : {};
    var k = function (v, a, u, d) { v = Math.round(+v); return isFinite(v) && v > 0 ? Math.max(a, Math.min(u, v)) : d; };
    return { tavan: k(o.tavan, TIRMAN.tavanAlt, TIRMAN.tavanUst, TIRMAN.tavan), boy: k(o.boy, TIRMAN.boyAlt, TIRMAN.boyUst, TIRMAN.boy) };
  }
  function kuyrukAnahtar(mod, ayar) { if (mod !== 'tirman') return mod; var a = tirmanAyar(ayar); return 'tirman:' + a.tavan + ':' + a.boy; }
  // v0.99.113 (Görev 41, docs/yaris.md → Ranked): tırmanma Ranked denemesi. Aramada mod adı RANKED.mod (ESLESME_MODLAR'da değil: eski sunucu
  // "gecersiz" der); odada mod yine 'tirman'. Tavan ve uzunluk sabit (TIRMAN varsayılanı). Eşleşme görünen rank puanına göre (Fable Görev 41);
  // olcu 'guc' yapılırsa gizli güce (Elo) göre. Aralık ±aralik, her adimMs'de +artis, herkesMs'den sonra sınırsız. yoklaMs: istemci bekleyeni bu aralıkla yeniden baktırır.
  var RANKED = { mod: 'tirman-ranked', olcu: 'puan', aralik: 100, artis: 100, adimMs: 10000, herkesMs: 60000, yoklaMs: 10000, ciftUst: 3, hizUst: 75 }; // ciftUst (v0.99.116): aynı iki oyuncunun günde puana sayılan en çok maçı; hizUst (v0.99.127): bitişte ortalama m/sn üst sınırı (aşağıda)
  function rankedAralik(ms) { return ms >= RANKED.herkesMs ? Infinity : RANKED.aralik + RANKED.artis * Math.floor(Math.max(0, ms) / RANKED.adimMs); }
  // Ranked'de makul()'e ek denetim: neden (metin) ya da null. onceki: aynı tarafın önceki özeti, n: gelen özet sayısı (bu dahil), cizgi: bitiş çizgisi m (bitişte).
  // Yükseklik en yüksek noktadır, hiç azalmaz; istemci saniyede 2 özet yollar (en az 0,8 beklenir).
  // hizUst (v0.99.127, Görev 50): çizgi ÷ süre bundan büyükse bitiş akla yatkın değil (1625 m'lik kuyuda ≈22 sn altı). Ölçüm: tepki süresi SIFIR, hatasız
  // bot 250 kuyuda ortanca 57,6, en çok 60,8 m/sn; 0,10 sn tepkili kusursuz bot en çok 55,6. Sınır en hızlısının %23 üstünde.
  // Çizginin altında "bitirdim" diyen burada değil makul()'de reddedilir ('cizgi'): sunucu çizgiyi maçın tohumundan bilir, pay yok.
  function rankedSupheli(d, onceki, n, cizgi) {
    if (onceki && d.m < onceki.m) return 'azalan';
    if (onceki && d.m - onceki.m > Math.max(0, d.T - onceki.T) * UST.tirmanis.diger + 60) return 'sicrama';
    if (d.won && cizgi && cizgi / d.bitisT > RANKED.hizUst) return 'hizli';
    if (d.won && n < d.bitisT * 0.8) return 'seyrek';
    return null;
  }
  var ORNEK_HZ = 10, PAKET_MS = 500;           // konum örneği saniyede 10, sunucuya yarım saniyede bir paket
  var KOPMA_MS = 5000;                          // maçta bu kadar haber gelmezse kopmuş sayılır, rakip kazanır
  var GECIKME = 0.8;                            // rakip en az bu kadar sim sn geriden çizilir (ağ titremesine pay)
  var GECIKME_UST = 3;                          // ağ yavaşsa çizim gecikmesi buna dek uzar (AgKaynagi.gec)

  // Yazılanı koda çevirir: büyük harf, alfabe dışı atılır, en çok 4. Bağlantı yapıştırılırsa ?oda= değerini alır.
  function kodTemiz(s) {
    s = String(s || '');
    var m = /[?&]oda=([A-Za-z0-9]+)/.exec(s); if (m) s = m[1];
    var o = '', u = s.toUpperCase();
    for (var i = 0; i < u.length && o.length < KOD_UZ; i++) if (ALFABE.indexOf(u[i]) >= 0) o += u[i];
    return o;
  }
  function kodGecerli(s) { return typeof s === 'string' && s.length === KOD_UZ && kodTemiz(s) === s; }
  function kodUret(r) { var o = ''; for (var i = 0; i < KOD_UZ; i++) o += ALFABE[Math.floor(r() * ALFABE.length) % ALFABE.length]; return o; }

  // Taraf.durum() → ağ özeti (sayılar yuvarlanır; ileti küçük kalsın)
  function ozet(d, sonduT) {
    var r1 = function (v) { return Math.round(v * 1000) / 1000; };
    return { T: r1(d.t), m: d.m | 0, maxVy: Math.round(d.maxVy || 0), won: d.status === 'won', bitisT: d.status === 'won' && d.bitisT != null ? r1(d.bitisT) : null,
      sondu: !!d.sondu, sonduT: d.sondu ? r1(sonduT != null ? sonduT : d.t) : null };
  }
  // Bu taraf kendi maçını bitirdi mi (sim'i durur, karar sunucudan beklenir)
  function sonMu(mod, d, tavan) {
    if (!d) return false;
    if (mod === 'yaris') return !!d.won || d.T >= SINIR.yaris.enCok;
    if (mod === 'tirman') return !!d.won || d.T >= (tavan || SINIR.tirman.enCok);
    if (mod === 'otuz') return d.T >= SINIR.otuz.sure;
    if (mod === 'su') return !!d.sondu || d.T >= SINIR.su.enCok;
    return false;
  }
  function yuksek(a, b) { return a.m > b.m ? 'a' : b.m > a.m ? 'b' : 'berabere'; }
  // 30 Saniye puanı (kapisma.js otuzPuan ile aynı): en yüksek hız (m/sn = maxVy / 20) + yükseklik ÷ bol, yuvarlanır
  function otuzPuan(d) { return Math.round((d.maxVy || 0) / 20 + (d.m || 0) / SINIR.otuz.bol); }
  // Odanın 30 Saniye kuralı: protokolü 2 olmayan oyuncu varsa eski hız kuralı
  function odaKural(pA, pB) { return pA >= 2 && pB >= 2 ? SINIR.otuz.kural : 'hiz'; }
  // Odada makara: iki oyuncu da protokol 3 (v0.99.57)
  function odaMakara(pA, pB) { return pA >= 3 && pB >= 3; }
  // İki özetten karar: null (henüz belli değil) ya da { kazanan: 'a' | 'b' | 'berabere', neden }.
  // a / b ayrıca { terk: true } (maçtan çıktı) ya da { kopuk: true } (bağlantısı koptu) taşıyabilir.
  // Yerel Mac.karar ile aynı sonuçlar (iki taraf aynı sim zamanındayken); fark: öbür tarafın zamanı yetişene dek beklenir.
  // kural (yalnız 30 Saniye): 'puan' | 'hiz'; verilmezse SINIR.otuz.kural (sunucu her zaman odanın kuralını verir).
  // tavan (yalnız tırmanma yarışı): odanın süre tavanı sn; verilmezse SINIR.tirman.enCok
  function agKarar(mod, a, b, kural, tavan) {
    if (a && b && (a.terk || a.kopuk) && (b.terk || b.kopuk)) return { kazanan: 'berabere', neden: 'kopma' };
    if (a && (a.terk || a.kopuk)) return { kazanan: 'b', neden: a.terk ? 'terk' : 'kopma' };
    if (b && (b.terk || b.kopuk)) return { kazanan: 'a', neden: b.terk ? 'terk' : 'kopma' };
    if (!a || !b) return null;
    if (mod === 'yaris' || mod === 'tirman') { // tırmanma: önce bitişe varan; tavan dolunca yüksekte olan
      var E = mod === 'tirman' ? (tavan || SINIR.tirman.enCok) : SINIR.yaris.enCok;
      if (a.won && b.won) return { kazanan: a.bitisT < b.bitisT ? 'a' : b.bitisT < a.bitisT ? 'b' : 'berabere', neden: 'tepe' };
      if (a.won) return b.T >= a.bitisT ? { kazanan: 'a', neden: 'tepe' } : null;
      if (b.won) return a.T >= b.bitisT ? { kazanan: 'b', neden: 'tepe' } : null;
      if (a.T >= E && b.T >= E) return { kazanan: yuksek(a, b), neden: 'sure' };
      return null;
    }
    if (mod === 'otuz') {
      var S = SINIR.otuz;
      if (a.T < S.sure || b.T < S.sure) return null;
      if ((kural || S.kural) === 'puan') {
        var pa = otuzPuan(a), pb = otuzPuan(b);
        return { kazanan: pa > pb ? 'a' : pb > pa ? 'b' : a.maxVy > b.maxVy ? 'a' : b.maxVy > a.maxVy ? 'b' : 'berabere', neden: 'puan' };
      }
      var fark = a.maxVy - b.maxVy, ayri = Math.abs(fark) >= Math.max(1, S.esik || 0);
      return ayri ? { kazanan: fark > 0 ? 'a' : 'b', neden: 'hiz' } : { kazanan: yuksek(a, b), neden: 'yukseklik' };
    }
    if (mod === 'su') {
      var E2 = SINIR.su.enCok;
      if (a.sondu && b.sondu) {
        if (a.sonduT === b.sonduT) return { kazanan: yuksek(a, b), neden: 'ikisi' };
        return { kazanan: a.sonduT > b.sonduT ? 'a' : 'b', neden: 'su' };
      }
      if (a.sondu) return b.T >= a.sonduT ? { kazanan: 'b', neden: 'su' } : null;
      if (b.sondu) return a.T >= b.sonduT ? { kazanan: 'a', neden: 'su' } : null;
      if (a.T >= E2 && b.T >= E2) return { kazanan: yuksek(a, b), neden: 'sure' };
      return null;
    }
    return null;
  }
  // Süre aşımı (bir taraf bitti, öbürü yetişmiyor ya da sunucu sınırı doldu): eldeki bilgiyle zorla karar.
  // Haberi kesilen taraf kopuk sayılır; ikisi de sessizse yüksekte olan.
  function zorlaKarar(mod, a, b, kural, tavan) {
    var k = agKarar(mod, a, b, kural, tavan); if (k) return k;
    var yr = mod === 'yaris' || mod === 'tirman';
    if (!a && !b) return { kazanan: 'berabere', neden: 'kopma' };
    if (!a) return { kazanan: 'b', neden: 'kopma' };
    if (!b) return { kazanan: 'a', neden: 'kopma' };
    var as = sonMu(mod, a, tavan), bs = sonMu(mod, b, tavan);
    if (as && !bs) return yr && !a.won ? { kazanan: yuksek(a, b), neden: 'sure' } : mod === 'su' && a.sondu ? { kazanan: 'b', neden: 'su' } : { kazanan: 'a', neden: 'kopma' };
    if (bs && !as) return yr && !b.won ? { kazanan: yuksek(a, b), neden: 'sure' } : mod === 'su' && b.sondu ? { kazanan: 'a', neden: 'su' } : { kazanan: 'b', neden: 'kopma' };
    return { kazanan: yuksek(a, b), neden: 'sure' };
  }
  // Olanaksız özet mi (sunucu yalnız imkânsızı reddeder; Fable 05/12). gercekSn: maç başlangıcından beri geçen gerçek saniye.
  // onceki: aynı tarafın bir önceki özeti. Dönüş: neden (metin) ya da null.
  // boy (yalnız tırmanma): odanın uzunluğu m; bitiş süresi alt sınırı uzunluğa göre. cizgi (yalnız tırmanma, v0.99.127): bitiş çizgisi m;
  // motor koşuyu ancak tam metre çizgiye varınca bitirir, onun altında "bitirdim" olanaksızdır
  function makul(mod, d, onceki, gercekSn, boy, cizgi) {
    if (!d || typeof d !== 'object') return 'bicim';
    var sayi = function (v) { return typeof v === 'number' && isFinite(v); };
    if (!sayi(d.T) || !sayi(d.m) || !sayi(d.maxVy) || d.T < 0 || d.m < 0 || d.maxVy < 0) return 'bicim';
    if (gercekSn != null && d.T > gercekSn + 3) return 'zaman';                 // sim gerçek saatten öne geçemez
    if (d.maxVy > UST.hiz[mod === 'otuz' || mod === 'tirman' ? mod : 'diger']) return 'hiz';
    if (d.won) { if ((mod !== 'yaris' && mod !== 'tirman') || !sayi(d.bitisT) || d.bitisT < (mod === 'tirman' ? (boy || TIRMAN.boy) / UST.tirmanHiz : UST.tepe) || d.bitisT > d.T + 0.01) return 'tepe'; }
    if (d.won && mod === 'tirman' && cizgi != null && d.m < cizgi) return 'cizgi';
    if (d.sondu && (mod !== 'su' || !sayi(d.sonduT) || d.sonduT > d.T + 0.01)) return 'su';
    if (onceki) {
      if (d.T + 0.01 < onceki.T) return 'geri';
      var dt = d.T - onceki.T;
      if (dt >= 0.25 && d.m - onceki.m > dt * UST.tirmanis[mod === 'otuz' ? 'otuz' : 'diger'] + 5) return 'tirmanis';
    }
    return null;
  }
  // Konum örneği: [T, x, y, ipx, ipy, durum] (durum 0 oyunda, 1 düştü, 2 tepede, 3 söndü); ip yoksa ipx/ipy null
  function ornek(d) {
    return [Math.round(d.t * 100) / 100, Math.round(d.x), Math.round(d.y), d.ip ? Math.round(d.ip.x) : null, d.ip ? Math.round(d.ip.y) : null,
      d.sondu ? 3 : d.status === 'won' ? 2 : d.status === 'dead' ? 1 : 0];
  }
  // Örnek dizisinden T anındaki konum (doğrusal ara değer; dışarıda uçtaki örnek)
  function araDeger(L, T) {
    if (!L.length) return null;
    if (T <= L[0][0]) return L[0];
    var son = L[L.length - 1]; if (T >= son[0]) return son;
    var lo = 0, hi = L.length - 1;
    while (hi - lo > 1) { var md = (lo + hi) >> 1; if (L[md][0] <= T) lo = md; else hi = md; }
    var p = L[lo], q = L[hi], u = (T - p[0]) / Math.max(1e-6, q[0] - p[0]);
    if (p[5] !== q[5] || Math.abs(q[2] - p[2]) > 400) return p; // dönüş ya da sıçrama: ara değer yok
    return [T, p[1] + (q[1] - p[1]) * u, p[2] + (q[2] - p[2]) * u, q[3] != null ? q[3] : p[3], q[4] != null ? q[4] : p[4], p[5]];
  }

  // ---------- rakip kaynağı: ağ (kapisma.js BotKaynagi ile aynı arayüz) ----------
  // Rakibin konum örnekleri ağdan gelir (ekle); oyun her DT'de adim() çağırır, durum() rakibi gec sn geriden ara
  // değerle verir. gec ağa uyar: gelen en yeni örneğin yaşı + paket aralığı + pay (en az GECIKME, en çok GECIKME_UST);
  // yavaşça değişir (saniyede 0,25 sn), rakip sıçramaz, yalnız kısa süre biraz yavaş ya da hızlı oynar. Örnek gelmezse rakip son yerinde donar (kopuk: true → "bağlantı bekleniyor" rozeti).
  var DT = 1 / 120;
  function AgKaynagi(ad) { this.ad = ad || 'Tırmanıcı'; this.yapay = false; this.arkadas = true; this.ag = true; this.L = []; this.t = 0; this.d = null; this.ilk = null; this.kopuk = false; this.gec = GECIKME; this.hedef = GECIKME; this.yas = null; }
  AgKaynagi.prototype.baslat = function (mod) { this.mod = mod; this.L = []; this.t = 0; this.d = null; this.kopuk = false; this.gec = GECIKME; this.hedef = GECIKME; this.yas = null; };
  AgKaynagi.prototype.ilkKonum = function (d) { this.ilk = { x: d.x, y: d.y, ip: d.ip, m: d.m }; };
  AgKaynagi.prototype.adim = function () {
    this.t += DT;
    var f = this.hedef - this.gec, h = (f > 0 ? 0.6 : 0.25) * DT; this.gec += f > h ? h : f < -h ? -h : f; // uzarken çabuk, kısalırken yavaş
  };
  // o: örnek dizisi; d: rakibin son özeti (sunucu doğruladıysa)
  AgKaynagi.prototype.ekle = function (o, d) {
    var L = this.L;
    for (var i = 0; i < (o || []).length; i++) {
      var x = o[i]; if (!Array.isArray(x) || x.length !== 6) continue;
      if (!L.length || x[0] > L[L.length - 1][0]) L.push(x);
      else { var j = L.length - 1; while (j >= 0 && L[j][0] > x[0]) j--; if (j < 0 || L[j][0] !== x[0]) L.splice(j + 1, 0, x); } // geç gelen örnek araya
    }
    while (L.length > 2 && L[1][0] < this.t - 6) L.shift(); // 6 sn'den eskiler atılır
    if (o && o.length && L.length) { // gelişteki yaş: ağ gecikmesi (+ en çok bir örnek aralığı); yükselişe çabuk, inişe yavaş uyar
      var yas = Math.max(0, this.t - L[L.length - 1][0]);
      this.yas = this.yas == null ? yas : yas > this.yas ? this.yas * 0.5 + yas * 0.5 : this.yas * 0.9 + yas * 0.1;
      this.hedef = Math.max(GECIKME, Math.min(GECIKME_UST, this.yas + PAKET_MS / 1000 + 0.25));
    }
    if (d && (!this.d || d.T >= this.d.T)) this.d = d;
  };
  AgKaynagi.prototype.durum = function () {
    var T = this.t - this.gec, p = araDeger(this.L, T), d = this.d || {};
    var son = this.L.length ? this.L[this.L.length - 1] : null;
    var donuk = !son || son[0] < T - 1.2; // 1,2 sn'den uzun örnek yok: rakip donar
    var st = p ? p[5] : 0, I = this.ilk || { x: 0, y: 0, ip: null, m: 0 };
    return { x: p ? p[1] : I.x, y: p ? p[2] : I.y, ip: p ? (p[3] != null ? { x: p[3], y: p[4] } : null) : I.ip, t: p ? p[0] : 0,
      m: d.m != null ? d.m : I.m, maxVy: d.maxVy || 0, maxHizdan: false, status: st === 2 ? 'won' : st === 1 || st === 3 ? 'dead' : 'play',
      bitisT: d.bitisT, sondu: st === 3, donus: 0, akis: 0, tam: 0, kanca: 0, bos: 0, donuk: donuk && this.t > this.gec + 1.5, kopuk: this.kopuk };
  };

  var api = { ESLESME_MODLAR: ESLESME_MODLAR, RANKED: RANKED, rankedAralik: rankedAralik, rankedSupheli: rankedSupheli, TIRMAN: TIRMAN, tirmanAyar: tirmanAyar, kuyrukAnahtar: kuyrukAnahtar, AgKaynagi: AgKaynagi, UST: UST, PROTOKOL: PROTOKOL, PROTOKOL_DESTEK: PROTOKOL_DESTEK, ODA_PUAN: ODA_PUAN, ODA_MAKARA: ODA_MAKARA, ISTEMCI_P: ISTEMCI_P, otuzPuan: otuzPuan, odaKural: odaKural, odaMakara: odaMakara, ALFABE: ALFABE, KOD_UZ: KOD_UZ, SINIR: SINIR, MODLAR: MODLAR, ORNEK_HZ: ORNEK_HZ, PAKET_MS: PAKET_MS,
    KOPMA_MS: KOPMA_MS, GECIKME: GECIKME, GECIKME_UST: GECIKME_UST, kodTemiz: kodTemiz, kodGecerli: kodGecerli, kodUret: kodUret, ozet: ozet, sonMu: sonMu,
    agKarar: agKarar, zorlaKarar: zorlaKarar, makul: makul, ornek: ornek, araDeger: araDeger };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KuyuKapismaAg = api;
})(typeof window !== 'undefined' ? window : this);
