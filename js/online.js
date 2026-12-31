/* Kuyu — online: meydan okuma bağlantısı ve skor tablosu istemcisi. Tarayıcıda window.KuyuOnline, Node'da module.exports.

   1) Meydan okuma (arka uç gerekmez): koşunun tohumu, puanı ve oyuncu adı bağlantıya yazılır
      (?meydan=s-<tohum>-<puan>-<ad>). Bağlantıyı açan aynı kuyuyu oynar; sonuç kartı iki puanı karşılaştırır.
      Puan beyana dayanır (arkadaşlar arası).

   2) Skor tablosu (hazır ama KAPALI): AYAR boşken hiçbir istek atılmaz, arayüzde hiçbir şey görünmez.
      Kimlik Firebase'de anonim giriş (SDK yok, iki REST çağrısı), sunucu Cloudflare Worker + D1 (sunucu/src/index.js).
      Gönderilen: Firebase kimlik belgesi, oyuncu adı, puan, metre, tahta adı. Başka hiçbir şey gönderilmez.
      Oturum ayrı anahtarda ('kuyu.oturum') durur, kayda ve yedek koduna girmez.
      Kurulum: docs/online-kurulum.md. Yerelde: node tools/sahte-sunucu.js, sonra oyunu ?online=yerel ile aç (?online=kapat). */
(function (root) {
  'use strict';
  // Hesaplar açılınca doldurulur. url: Worker adresi; firebase: Firebase web apiKey (herkese açık olacak şekilde
  // tasarlanmıştır, gizli anahtar değildir). Boşken online kapalıdır.
  var AYAR = { url: 'https://hoook-skor.fundaymorninggames.workers.dev', firebase: 'AIzaSyB4PlqU2y8fzorDA8cDaGJt0_C0MboReJM', olcum: true }; // olcum: v0.99.11 açıldı (30/11); url: v0.99.90 stüdyo Cloudflare hesabı (Görev 27, 13/12)
  AYAR.google = '516229396554-g8cb8c14i0ddiaeod55dkrlr164m0nkv.apps.googleusercontent.com'; // Google istemci kimliği (herkese açık değer; docs/kalici-giris.md §7 madde 3; v0.99.144). Boşken bağlama düğmesi görünmez.
  AYAR.googleIos = ''; // iPhone paketinin Google istemci kimliği (herkese açık değer; Törehan konsolda açınca yazılır, docs/magaza/giris-paket.md). Boşken iPhone'da Google düğmesi çıkmaz.
  var YEREL = { url: 'http://localhost:8767', firebase: 'yerel-deneme', kimlikUrl: 'http://localhost:8767', yenileUrl: 'http://localhost:8767', google: 'yerel-istemci', googleUrl: 'http://localhost:8767/sahte-google' };
  var KIMLIK_URL = 'https://identitytoolkit.googleapis.com', YENILE_URL = 'https://securetoken.googleapis.com';
  var DEPO = 'kuyu.online', OTURUM = 'kuyu.oturum', SEN_DEPO = 'kuyu.online.sen'; // SEN_DEPO: tahta başına son gönderimin sırası ve puanı (v0.73)

  function depo() { try { return typeof localStorage !== 'undefined' ? localStorage : null; } catch (e) { return null; } }
  function oku(k) { var d = depo(); try { return d && JSON.parse(d.getItem(k) || 'null'); } catch (e) { return null; } }
  function yaz(k, v) { var d = depo(); try { if (d) { if (v == null) d.removeItem(k); else d.setItem(k, JSON.stringify(v)); } } catch (e) {} }
  // v0.99.154 (Görev 68): yerel ayar yalnız geliştirme makinesinde geçer. Yayındaki adreste ve mağaza paketinde ?online= yok sayılır:
  // yoksa bağlantıya dokunan oyuncunun oturumu silinir, uçlar localhost'a döner
  // Mağaza paketinin kökeni (capacitor.config.json → server.hostname): Android https://hoook.localhost, iOS capacitor://hoook.localhost.
  // Geliştirme makinesinden ayrı bir addır; aynı ad sunucu/wrangler.toml → KOKENLER'de (docs/magaza/paket.md §5). Uçları yalnız gerçek
  // pakette açılır: ad + Capacitor köprüsü + http olmayan şema. Biri eksikse yerel sayılır ve kapalı kalır.
  var PAKET_ADRES = 'hoook.localhost';
  function paketMi() {
    try {
      var C = typeof window !== 'undefined' && window.Capacitor;
      return !!(C && typeof C.isNativePlatform === 'function' && C.isNativePlatform()) && String(location.hostname) === PAKET_ADRES && location.protocol !== 'http:';
    } catch (e) { return false; }
  }
  function yerelKoken() {
    if (typeof window !== 'undefined' && window.Capacitor) return false;
    var h = typeof location !== 'undefined' && location ? String(location.hostname || '') : ''; return !h || yerelAdres(h);
  }
  function yerelUrl(u) { try { return yerelAdres(new URL(u).hostname); } catch (e) { return false; } }
  function ayar() { var o = oku(DEPO); return o && o.url && o.firebase && (yerelKoken() || !yerelUrl(o.url)) ? o : AYAR; }
  // ?online=yerel → yerel sahte sunucu; ?online=kapat → varsayılana dön. Ayar değişince oturum da sıfırlanır.
  function ayarBaglanti(deger) {
    if (!yerelKoken()) return;
    if (deger === 'yerel') { yaz(DEPO, YEREL); yaz(OTURUM, null); yaz(SEN_DEPO, null); }
    else if (deger === 'kapat') { yaz(DEPO, null); yaz(OTURUM, null); yaz(SEN_DEPO, null); }
  }
  // v0.99.93 (Fable, 13/12): yerel kökende (localhost, 127.0.0.1, ::1) gerçek sunucu varsayılan KAPALI: ölçüm, skor, Firebase girişi,
  // oda ve canlı eşleşme hiç başlamaz (önizleme paneli parametresiz açılınca gerçek sunucuya yazıyordu). Yalnız ?olcum_gonder=1 bu sekme
  // için açar (sessionStorage), ?olcum_gonder=0 geri kapatır. Ayar yerel sahte sunucuysa (?online=yerel) serbest. Yayındaki adreste etkisiz.
  var YEREL_GERCEK = 'hoook.yerelGercek';
  function yerelKilit() {
    var h = typeof location !== 'undefined' && location ? String(location.hostname || '') : '';
    if (!yerelAdres(h) || paketMi()) return false;
    try { if (yerelAdres(new URL(ayar().url).hostname)) return false; } catch (e) {}
    try {
      var q = (String(location.search || '').match(/[?&]olcum_gonder=([01])/) || [])[1];
      if (q === '1') sessionStorage.setItem(YEREL_GERCEK, '1');
      if (q === '0') sessionStorage.removeItem(YEREL_GERCEK);
      return sessionStorage.getItem(YEREL_GERCEK) !== '1';
    } catch (e) { return true; }
  }
  // v0.99.105 (Görev 34): kanca 2 denemesinde (?kanca=2, Node'da KANCA=2) online bütünüyle kapalı: skor, ölçüm, giriş, tablo, oda ve
  // canlı eşleşme yok; bekleyen kuyruklara da yazılmaz. Adres ve ayar ne olursa olsun geçerli; getir() ikinci kilit.
  function kancaAcik() {
    if (typeof window !== 'undefined') return !!(window.KuyuGorunum && window.KuyuGorunum.kuralDeneme);
    return typeof process !== 'undefined' && !!process.env && (process.env.KANCA === '2' || process.env.HIZ === '2'); // hız 2 (v0.99.108) kanca 2'yi açar
  }
  var kapali = false; // v0.99.141 (js/hesap.js): çıkış ve silme sürerken bu sayfadan başka çevrimiçi iş başlamaz (silinen satırlar geri yazılmasın)
  function acik() { var a = ayar(); return !!(a.url && a.firebase) && !kapali && !yerelKilit() && !kancaAcik(); }

  function uuid() {
    var c = typeof crypto !== 'undefined' ? crypto : null;
    if (c && c.randomUUID) return c.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (ch) { var r = Math.random() * 16 | 0; return (ch === 'x' ? r : (r & 3 | 8)).toString(16); });
  }
  // Oyuncu kimliği: Firebase oturumu varsa onun kimliği; yoksa (online kapalı) cihazda üretilen eski rastgele kimlik.
  function kimlik(save) {
    var o = oku(OTURUM); if (o && o.uid) return o.uid;
    if (!save.online) save.online = {}; if (!save.online.kimlik) save.online.kimlik = uuid(); return save.online.kimlik;
  }
  function temizAd(s) { return String(s || '').replace(/[<>&"]/g, '').replace(/\s+/g, ' ').trim().slice(0, 16) || 'Tırmanıcı'; }

  function getir(url, secenek, ranked) {
    if (kancaAcik() && !(ranked && rankedAcik())) return Promise.reject(new Error('kanca 2')); // v0.99.105
    if (typeof fetch !== 'function') return Promise.reject(new Error('fetch yok'));
    var kes = typeof AbortController === 'function' ? new AbortController() : null;
    var zaman = kes ? setTimeout(function () { kes.abort(); }, 6000) : null;
    if (kes) secenek.signal = kes.signal;
    return fetch(url, secenek).then(function (r) {
      if (zaman) clearTimeout(zaman);
      return r.json().catch(function () { return {}; }).then(function (veri) { return { kod: r.status, veri: veri || {} }; });
    }, function (e) { if (zaman) clearTimeout(zaman); throw e; });
  }

  // ---------- Firebase anonim oturum (REST) ----------
  var bekleyen = null;
  function yap(uid, belge, yenileBelge, sn, bagli) { var o = { uid: uid, belge: belge, yenile: yenileBelge, bitis: Date.now() + (+sn || 3600) * 1000 }; if (bagli) o.bagli = 1; return o; }
  function kaydet(uid, belge, yenileBelge, sn, bagli) { var o = yap(uid, belge, yenileBelge, sn, bagli); yaz(OTURUM, o); return o; }
  function yeniHesap(a, ranked) {
    return getir((a.kimlikUrl || KIMLIK_URL) + '/v1/accounts:signUp?key=' + encodeURIComponent(a.firebase), {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ returnSecureToken: true })
    }, ranked).then(function (y) {
      if (y.kod !== 200 || !y.veri.idToken) throw new Error('giriş ' + y.kod);
      return kaydet(y.veri.localId, y.veri.idToken, y.veri.refreshToken, y.veri.expiresIn);
    });
  }
  // v0.99.138 (Görev 62 · 2a): Firebase'in "bu oturum bitti" yanıtları (belge: Auth REST → Exchange a refresh token for an ID token).
  // 429, 408, ağ hatası, okunamayan gövde, anahtar ayarı (403) ve tanınmayan kod geçicidir: hesabı, rankı ve ödülleri düşürmez.
  var BITEN = ['TOKEN_EXPIRED', 'USER_DISABLED', 'USER_NOT_FOUND', 'INVALID_REFRESH_TOKEN'];
  function oturumBitti(y) {
    var h = y.veri && y.veri.error, m = h && typeof h.message === 'string' ? h.message.split(/[\s:]/)[0] : '';
    return y.kod >= 400 && y.kod < 500 && y.kod !== 408 && y.kod !== 429 && BITEN.indexOf(m) >= 0;
  }
  // v0.99.141 (Görev 62 · 2c): Google'a bağlı oturum (o.bagli) biterse YENİ HESAP AÇILMAZ: oyuncu bağlı sanırken anonim hesapta oynamasın.
  // Oturum "bitti" diye işaretlenir, çevrimiçi istekler reddedilir, Ayarlar → Hesap yeniden girişi önerir. Giriş anahtarından (?giris=1) bağımsızdır.
  function yenileIste(a, o, ranked) { // depoya yazmaz: { oturum } ya da { bitti: true }; geçici hatada reddedilir
    return getir((a.yenileUrl || YENILE_URL) + '/v1/token?key=' + encodeURIComponent(a.firebase), {
      method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(o.yenile)
    }, ranked).then(function (y) {
      if (y.kod === 200 && y.veri.id_token) { var n = yap(y.veri.user_id || o.uid, y.veri.id_token, y.veri.refresh_token || o.yenile, y.veri.expires_in, o.bagli); if (o.saglayici) n.saglayici = o.saglayici; return { oturum: n }; } // saglayici: 'apple' (yoksa Google; Görev 90)
      if (oturumBitti(y)) return { bitti: true };
      throw new Error('yenileme ' + y.kod);
    });
  }
  function yenile(a, o, ranked) {
    return yenileIste(a, o, ranked).then(function (r) {
      if (r.oturum) { yaz(OTURUM, r.oturum); return r.oturum; }
      if (o.bagli) { o.bitti = 1; yaz(OTURUM, o); throw new Error('oturum bitti'); }
      yaz(OTURUM, null); return yeniHesap(a, ranked); // yalnız kesin yanıtta yeni anonim hesap; öbürlerinde oturum yerinde kalır, sonraki istek yeniden dener
    });
  }
  // Geçerli kimlik belgesi; gerekirse yeniler ya da ilk kez anonim hesap açar. Aynı anda tek istek.
  function oturum(ranked) {
    if (!(ranked === true ? rankedAcik() : acik())) return Promise.reject(new Error('online kapalı'));
    var a = ayar(), o = oku(OTURUM);
    if (o && o.bitti) return Promise.reject(new Error('oturum bitti'));
    if (o && o.belge && o.bitis - 60000 > Date.now()) return Promise.resolve(o);
    if (!bekleyen) bekleyen = (o && o.yenile ? yenile(a, o, ranked) : yeniHesap(a, ranked)).then(function (x) { bekleyen = null; return x; }, function (e) { bekleyen = null; throw e; });
    return bekleyen;
  }

  // ---------- tırmanma yarışı Ranked denemesi (v0.99.113, Görev 41) ----------
  // Kanca 2 kilidinin tek istisnası, yalnız ?yaris=2'de: Ranked için kimlik (oyunun bugünkü anonim Firebase oturumu) ve kendi rankını okuma.
  // Skor, ölçüm, tablo ve oda yine kapalı. Hesap yalnız oyuncu "Ranked için giriş yap"a basınca açılır; puan gönderilmez, sunucu hesaplar.
  function rankedAcik() {
    var W = typeof window !== 'undefined' ? window : null, a = ayar();
    return !!(W && W.KuyuGorunum && W.KuyuGorunum.yaris && a.url && a.firebase) && !yerelKilit() && !pilotAcik();
  }
  function rankedGirisVar() { var o = oku(OTURUM); return !!(o && o.uid && (o.yenile || o.belge)); }
  function hesapOzet() { // hesabın kısa özeti (kimliğin kendisi oyun kaydına yazılmaz): kayıttaki ödül kopyası hangi hesaba ait
    var o = oku(OTURUM), h = 2166136261, s = o && o.uid ? String(o.uid) : ''; if (!s) return null;
    for (var i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0;
    return h.toString(16);
  }
  function rankedBelge(yeni) { // yeni: sunucu belgeyi reddetti, yenilenir
    var o = oku(OTURUM); if (yeni && o) { o.bitis = 0; yaz(OTURUM, o); }
    return oturum(true).then(function (x) { return x.belge; });
  }
  // Kendi rankın: { sezon, puan, mac, galibiyet, yenilgi, berabere, enIyi, gecen, kazan (v0.99.128: sayaçlar ve ödüller) }; tablo sunucuda yoksa null
  function rankedOku() {
    var al = function (yeni) { return rankedBelge(yeni).then(function (b) { return getir(adres('/tirman/rank'), { method: 'GET', headers: { Authorization: 'Bearer ' + b } }, true); }); };
    return al(false).then(function (y) { return y.kod === 401 ? al(true) : y; }).then(function (y) {
      if (y.kod === 200) return y.veri; if (y.kod === 503 || y.kod === 404) return null; throw new Error('rank ' + y.kod);
    });
  }

  // ---------- skor tablosu ----------
  var sonSen = {}; // tahta → sunucunun son gönderimde verdiği { sira, toplam, puan, ad }
  function adres(yol) { return ayar().url.replace(/\/$/, '') + yol; }
  // tahta: 'h-2026-11-09' (Haftalık Kuyu, pazartesi tarihi) ya da 'g-2026-11-11' (Günlük Kuyu).
  // Sunucu kabul ederse true (puan eskisinden kötüyse yazılmaz ama yine true), reddederse false; ağ hatasında reddedilir.
  // kayit: koşunun dokunuş kaydı (js/kayit.js → KosuYazici.paket; Görev 106-B), sunucu koşuyu yeniden oynatıp puanı doğrular
  function gonder(save, tahta, ad, puan, metre, kayit) {
    if (pilotAcik()) return Promise.reject(new Error('pilot')); // v0.99.92: pilot kaydı skor tablosuna gitmez
    return oturum().then(function (o) {
      return getir(adres('/skor'), {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + o.belge },
        body: JSON.stringify({ tahta: tahta, ad: temizAd(ad), puan: Math.max(0, Math.floor(puan)), metre: Math.max(0, Math.floor(metre || 0)), k: kayit })
      });
    }).then(function (y) {
      if (y.kod === 200) { sonSen[tahta] = { sira: y.veri.sira, toplam: y.veri.toplam, puan: y.veri.puan, ad: y.veri.ad }; senSakla(tahta, sonSen[tahta]); return true; }
      if (y.kod === 401) { var o = oku(OTURUM); if (o) { o.bitis = 0; yaz(OTURUM, o); } } // belge reddedildi: sonra yenilenir
      if (y.kod >= 500) throw new Error('sunucu ' + y.kod);
      return false;
    });
  }
  // İlk n satır (en yüksek puan önce). Dizi; ayrıca .toplam (tahtadaki oyuncu sayısı) ve .sen (son gönderimin sırası).
  function tablo(tahta, n) {
    if (!acik()) return Promise.reject(new Error('online kapalı'));
    return getir(adres('/tablo?tahta=' + encodeURIComponent(tahta) + '&n=' + (n || 100) + (root.KuyuBildir && root.KuyuBildir.ACIK ? '&kim=1' : '')), { method: 'GET' }).then(function (y) {
      if (y.kod !== 200) throw new Error('sunucu ' + y.kod);
      var rows = Array.isArray(y.veri.satirlar) ? y.veri.satirlar : [];
      rows.toplam = +y.veri.toplam || rows.length; rows.sen = sonSen[tahta] || null;
      return rows;
    });
  }
  // Son gönderim cihazda saklanır (v0.73): tam tablo sayfa yenilense de senin satırını bulur. En son 6 tahta tutulur.
  function senSakla(tahta, sen) {
    var d = oku(SEN_DEPO) || {}; d[tahta] = sen;
    var k = Object.keys(d).sort(); while (k.length > 6) delete d[k.shift()];
    yaz(SEN_DEPO, d);
  }
  function benim(tahta) { return sonSen[tahta] || (oku(SEN_DEPO) || {})[tahta] || null; }
  // Tam tablo (v0.73): ilk n satır (en çok 200) ve senin yerin. Sunucu listede kimlik döndürmez; senin satırın, son
  // gönderimindeki ad ve puanla eşleşen ilk satırdır (güncel sıra). Listede yoksa son gönderimdeki sıra (eski: true).
  function tamTablo(tahta, n) {
    return tablo(tahta, Math.min(200, n || 200)).then(function (rows) {
      var b = benim(tahta), ben = null;
      if (b) {
        for (var i = 0; i < rows.length; i++) if (temizAd(rows[i].ad) === temizAd(b.ad) && +rows[i].puan === +b.puan) { ben = { sira: i + 1, ad: b.ad, puan: b.puan, eski: false }; break; }
        if (!ben) ben = { sira: b.sira, ad: b.ad, puan: b.puan, eski: true };
      }
      return { satirlar: rows.map(function (r) { var s = { ad: temizAd(r.ad), puan: +r.puan || 0, metre: +r.metre || 0 }; if (r.kim) s.kim = String(r.kim); return s; }), toplam: Math.max(rows.toplam || 0, ben ? ben.sira : 0), ben: ben };
    });
  }
  // Listedeki yerin: { sira (1'den), toplam, liste: ilk 'ust' satır + sen }. Sıra sunucunun son gönderimde verdiğidir
  // (rows.sen); yoksa satırdaki oyuncu kimliğiyle aranır. Bilinmiyorsa sira null.
  function ozet(rows, benim, ust) {
    ust = ust || 5;
    var sen = rows.sen, sira = sen ? sen.sira : null;
    if (!sen) for (var i = 0; i < rows.length; i++) if (rows[i].oyuncu && rows[i].oyuncu === benim) { sira = i + 1; break; }
    var liste = rows.slice(0, ust).map(function (r, k) { return { sira: k + 1, ad: temizAd(r.ad), puan: r.puan, ben: sira === k + 1 }; });
    if (sira && sira > liste.length) {
      var r = sen ? { ad: sen.ad, puan: sen.puan } : rows[sira - 1];
      liste.push({ sira: sira, ad: temizAd(r.ad), puan: r.puan, ben: true }); // ilk 'ust' dışındaysan kendi satırın da eklenir
    }
    return { sira: sira, toplam: Math.max(rows.toplam || rows.length, sira || 0), liste: liste };
  }

  // ---------- meydan okuma ----------
  // tur: 's' Sonsuz Kuyu kuralları, 'h' Haftalık Kuyu kuralları. Tohum 32 bit, 36'lık yazılır.
  function meydanKodla(m) { return (m.tur === 'h' ? 'h' : 's') + '-' + (m.seed >>> 0).toString(36) + '-' + Math.max(0, Math.floor(m.puan)) + '-' + encodeURIComponent(temizAd(m.ad)); }
  function meydanCoz(str) {
    var p = /^([sh])-([0-9a-z]{1,7})-(\d{1,9})-(.{1,96})$/.exec(String(str || ''));
    if (!p) return null;
    var seed = parseInt(p[2], 36), ad;
    try { ad = decodeURIComponent(p[4]); } catch (e) { return null; }
    if (!(seed >= 0 && seed <= 0xFFFFFFFF)) return null;
    return { tur: p[1], seed: seed >>> 0, puan: parseInt(p[3], 10), ad: temizAd(ad) };
  }
  function meydanBaglanti(taban, m) { return taban + '?meydan=' + meydanKodla(m); }

  // ---------- ölçüm (v0.99.10, İstişare 7/8: bölüm bölüm takılma verisi) ----------
  // Deneme sonuçları cihazda sayaç olarak toplanır (kuyu.olay: "tur:bolum" → [sayi, sure, ilerleme]) ve en çok 20 sn'de bir
  // tek istekte gönderilir; gönderilemezse cihazda kalır. Kişisel veri yok. KAPALI başlar: sunucuda tablo kurulunca
  // AYAR.olcum = true yapılır (ya da denemede ?olcum_gonder=1). Online kapalıysa hiçbir şey birikmez.
  var OLAY = 'kuyu.olay', olaySon = 0, olayT = 0;
  // ---------- kapalı deneme (v0.99.86, Fable Görev 24; docs/kapali-deneme.md) ----------
  // ?deneme=<etiket> (harf/rakam, en çok 8, küçük harf) ilk açılışta 'kuyu.deneme' anahtarına yazılır ve kalır (PWA'da da: aynı
  // köken, aynı depo; manifest start_url değişmez). Etiketli cihazın bütün olayları ayrı kuyrukta ('kuyu.olay.d') toplanır ve
  // istekte ayrı alanla gider: { sayaclar: [etiketsiz], deneme: { grup, sayaclar } }. Eski Worker 'deneme' alanını okumaz.
  // Yalnız toplam sayaç: kimlik, cihaz ya da kişi bazında kayıt yok. Etiketsiz cihazda hiçbir şey değişmez.
  var DENEME = 'kuyu.deneme', OLAY_D = 'kuyu.olay.d', D_ANAHTAR_EN = 200, D_SAYI_EN = 500; // D_SAYI_EN: sunucu satır başına en çok 500 kabul eder
  var D_GELISTIRME = ['yuzen', 'tasiyici', 'sarnic']; // ?deneme=yuzen|tasiyici|sarnic geliştirme denemeleri (screens.js deepLink), grup sayılmaz
  // İlk bölge pilotu (v0.99.92, Görev 26; js/pilot.js, ?pilot=1): pilot sayfasında grupsuz cihaz hiçbir olay biriktirmez; gruplu
  // cihazın olayları ayrı kuyrukta ('kuyu.olay.p') toplanır ve grup + 'p' etiketiyle gider (d1 → d1p). Genel sayaçlar ve grubun
  // kendi kuyruğu pilot sayfasında gönderilmez (cihazda kalır; pilotsuz açılışta gider). Pilotsuz sayfada bekleyen pilot kuyruğu,
  // grubun kendi kuyruğu boşsa gönderilir. Pilot durumu (bölüm hunisi) 'kuyu.deneme' içinde ayrı alanda (d.p).
  var OLAY_P = 'kuyu.olay.p';
  function pilotMod() {
    var P = root && root.KuyuPilot;
    if (!P && typeof window === 'undefined' && typeof require === 'function') { try { P = require('./pilot.js'); } catch (e) { P = null; } }
    return P || null;
  }
  function pilotAcik() { var P = pilotMod(); return !!(P && P.acik()); }
  function pilotGrup(g) { var P = pilotMod(); return g && P ? P.grup(g) : null; }
  function denemeEtiket(ham) {
    var e = String(ham == null ? '' : ham).toLowerCase();
    return /^[a-z0-9]{1,8}$/.test(e) && D_GELISTIRME.indexOf(e) < 0 ? e : null;
  }
  function yerelGun(t) { var d = new Date(t == null ? Date.now() : t); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function gunFark(a, b) { var p = function (s) { var x = s.split('-'); return Date.UTC(+x[0], +x[1] - 1, +x[2]); }; return Math.round((p(b) - p(a)) / 864e5); }
  function denemeDurum() { if (kancaAcik()) return null; var d = oku(DENEME); return d && denemeEtiket(d.g) ? d : null; }
  function denemeGrup() { var d = denemeDurum(); return d ? d.g : null; }
  // sayfa açılışında: geçerli etiket varsa ve cihazda henüz etiket yoksa yazılır (sonraki etiketler yok sayılır)
  function denemeKur(arama) {
    if (kancaAcik()) return null; // v0.99.105: kanca 2'de deneme grubu yazılmaz
    var m = /[?&]deneme=([^&#]*)/.exec(String(arama || '')), e = null;
    if (m) { try { e = denemeEtiket(decodeURIComponent(m[1])); } catch (x) { e = null; } }
    var d = denemeDurum();
    if (e && !d) { d = { g: e, ilk: yerelGun(), son: yerelGun(), n: 0, bas: [], dn: {}, s: {}, not: 0 }; yaz(DENEME, d); }
    return d;
  }
  // geliştirme ortamı: sayfa localhost'taysa etiketli olaylar gerçek sunucuya gitmez (yalnız ?online=yerel sahte sunucuya)
  function yerelAdres(h) { return h === 'localhost' || /\.localhost$/.test(h) || h === '127.0.0.1' || h === '::1' || h === '[::1]'; }
  function denemeGonderilir() {
    var h = typeof location !== 'undefined' && location ? String(location.hostname || '') : '';
    if (!yerelAdres(h) || paketMi()) return true;
    try { return yerelAdres(new URL(ayar().url).hostname); } catch (e) { return false; }
  }
  function olcumAcik() {
    if (!acik()) return false;
    try { if (localStorage.getItem('kuyu.olcum.kapali') === '1') return false; } catch (e) {} // oyuncu Ayarlar'dan kapattı
    try { var q = (location.search.match(/[?&]olcum_gonder=([01])/) || [])[1]; if (q === '1') localStorage.setItem('kuyu.olcum.gonder', '1'); if (q === '0') { localStorage.removeItem('kuyu.olcum.gonder'); return false; } } catch (e) {} // v0.99.81: ?olcum_gonder=0 bu sayfada gönderimi kesin kapatır (sunucu ayarı açık olsa da)
    var a = ayar(); if (a.olcum === true || AYAR.olcum === true) return true;
    try { return localStorage.getItem('kuyu.olcum.gonder') === '1'; } catch (e) { return false; }
  }
  // Etiketli cihazda olaylar ayrı kuyruğa (OLAY_D) gider; kuyruk en çok D_ANAHTAR_EN satır, satır başına en çok D_SAYI_EN (eski
  // sunucuda grup alanı yok sayılır ve gönderilenler düşülür: kuyruk sınırsız büyümez).
  function olay(tur, bolum, sure, ilerleme) {
    if (!olcumAcik()) return;
    var dg = denemeGrup(), Q = dg ? OLAY_D : OLAY;
    if (pilotAcik()) { if (!dg) return; Q = OLAY_P; } // v0.99.92: pilot sayfası: yalnız gruplu cihaz, ayrı kuyruk
    var q = oku(Q) || {}, k = tur + ':' + (bolum || 0), o = q[k];
    if (!o) { if (dg && Object.keys(q).length >= D_ANAHTAR_EN) return; o = q[k] = [0, 0, 0]; }
    if (dg && o[0] >= D_SAYI_EN) return;
    o[0]++; o[1] += Math.max(0, Math.round(sure || 0)); o[2] += Math.max(0, Math.min(100, Math.round((ilerleme || 0) * 100)));
    yaz(Q, q);
    olayKur(Math.max(1500, 20000 - (Date.now() - olaySon)));
  }
  // v0.99.208 (Görev 102): koşu sürerken istek atılmaz; koşu bitince, duraklatınca ya da sayfa gizlenince gider. api.kosuda'yı game.js verir (yoksa eskisi gibi).
  function olayKur(ms) { clearTimeout(olayT); olayT = setTimeout(olayZaman, ms); if (olayT && olayT.unref) olayT.unref(); }
  function olayZaman() {
    var k = false; try { k = !!api.kosuda && api.kosuda() && !(typeof document !== 'undefined' && document.hidden); } catch (e) { k = false; }
    if (k) olayKur(500); else olayGonder();
  }
  // yalnız deneme oyuncusunda sayılan olaylar (d_*, ds_*, dm_*, dq_*, n?_*); etiketsiz cihazda hiçbir şey yapmaz
  function denemeOlay(tur, bolum, sure, ilerleme) { if (denemeGrup()) olay(tur, bolum, sure, ilerleme); }
  function satirlar(q, ks) { return ks.map(function (k) { var i = k.lastIndexOf(':'); return [k.slice(0, i), +k.slice(i + 1), q[k][0], q[k][1], q[k][2]]; }); }
  function dus(Q, gonderilen) {
    var g = oku(Q) || {}; // gönderilenleri düş (bu arada yenileri eklenmiş olabilir)
    Object.keys(gonderilen).forEach(function (k) { var a = g[k], b = gonderilen[k]; if (!a) return; a[0] -= b[0]; a[1] -= b[1]; a[2] -= b[2]; if (a[0] <= 0) delete g[k]; });
    yaz(Q, g);
  }
  function olayGonder() {
    if (!olcumAcik()) return Promise.resolve(false);
    var pl = pilotAcik(), q = pl ? {} : oku(OLAY) || {}, ks = Object.keys(q).slice(0, 60);
    var dg = denemeGrup(), DQ = pl ? OLAY_P : OLAY_D, dq = dg && denemeGonderilir() ? oku(DQ) || {} : {}, dks = Object.keys(dq).slice(0, 60), gg = pl ? pilotGrup(dg) : dg;
    if (!pl && dg && !dks.length && denemeGonderilir()) { dq = oku(OLAY_P) || {}; dks = Object.keys(dq).slice(0, 60); if (dks.length) { DQ = OLAY_P; gg = pilotGrup(dg); } } // pilotsuz sayfada kalan pilot sayaçları
    if ((!ks.length && !dks.length) || Date.now() - olaySon < 20000) return Promise.resolve(false);
    olaySon = Date.now();
    var gonderilen = {}, dGonderilen = {};
    ks.forEach(function (k) { gonderilen[k] = q[k].slice(); });
    dks.forEach(function (k) { dGonderilen[k] = dq[k].slice(); });
    var govde = { sayaclar: satirlar(q, ks) };
    if (dks.length) govde.deneme = { grup: gg, sayaclar: satirlar(dq, dks) }; // etiketsiz cihazda gövde eskisiyle birebir aynı
    return oturum().then(function (o) {
      return getir(adres('/olay'), { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + o.belge }, body: JSON.stringify(govde) });
    }).then(function (y) {
      // 200: hepsi düşülür (eski Worker grup alanını okumaz: grup sayaçları kaybolur ama birikmez).
      // 400 ve deneme alanı vardı: eski Worker boş "sayaclar"ı, yeni Worker ayrılmış etiketi reddeder; yeniden denemek işe
      // yaramaz, deneme sayaçları düşülür. Etiketsiz sayaçlar 400'de eskisi gibi cihazda kalır. 401/429/5xx/ağ: hepsi kalır.
      if (y.kod === 200) { if (ks.length) dus(OLAY, gonderilen); if (dks.length) dus(DQ, dGonderilen); return true; }
      if (y.kod === 400 && dks.length) dus(DQ, dGonderilen);
      return false;
    }, function () { return false; });
  }
  if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('visibilitychange', function () { if (document.hidden) olayGonder(); });

  // ---------- bırakma hunisi ve ilk oturum (Görev 102) ----------
  // Cihaz yalnız bugünün son Hikâye bölümünü (SON) ve ilk oturumda atılan adımları (ILK) bilir; sunucuya kimliksiz toplam sayaç gider:
  // s_gir (bölüm bugünün son bölümü oldu), s_cik (artık değil), s_d1…s_d7 (o bölümde kalan oyuncu 1…7 gün sonra döndü). Bir günün
  // gir − cik toplamı o gün o bölümde kalanlardır. i_*: yeni oyuncuda birer kez; i_don: ilk dönüş, bolum = kaç gün sonra.
  var SON = 'kuyu.olcum.son', ILK = 'kuyu.olcum.ilk';
  function huniAcik() { return olcumAcik() && !pilotAcik() && !denemeGrup(); }
  function trGun() { return new Date(Date.now() + 108e5).toISOString().slice(0, 10); } // sunucunun günü (gunKey) ile aynı
  // Günü geçmiş ve gönderilememiş gir/cik satırları silinir (yanlış güne yazılmasın). Döner: sunucunun o oyuncu için bildiği son bölüm ya da null
  function huniTemizle(b) {
    var q = oku(OLAY) || {}, net = {}, L = Object.keys(q).filter(function (k) { return /^s_(gir|cik):/.test(k); });
    if (!L.length) return b;
    L.forEach(function (k) { var n = k.slice(6); net[n] = (net[n] || 0) + (k.charAt(2) === 'g' ? 1 : -1) * q[k][0]; delete q[k]; });
    yaz(OLAY, q);
    var eski = Object.keys(net).filter(function (n) { return net[n] < 0; })[0];
    return eski != null ? +eski : net[b] > 0 ? null : b;
  }
  function huniGun() { // açılışta ve bölüm başında: gün değiştiyse dün kalınan bölüme "döndü"
    if (!huniAcik()) return;
    var g = trGun(), s = oku(SON), i = oku(ILK), f, b;
    if (s && s.g !== g) { f = gunFark(s.g, g); b = huniTemizle(s.b); yaz(SON, null); if (b != null && f >= 1 && f <= 7) olay('s_d' + f, b); }
    if (i && !i.don && i.g !== g) { f = gunFark(i.g, g); if (f > 0) { i.don = 1; yaz(ILK, i); olay('i_don', Math.min(60, f)); } }
  }
  function huniBolum(n) { // Hikâye bölümü başladı
    if (!huniAcik()) return;
    huniGun(); var s = oku(SON); if (s && s.b === n) return;
    if (s) olay('s_cik', s.b);
    yaz(SON, { g: trGun(), b: n }); olay('s_gir', n);
  }
  function ilkKur() { if (huniAcik()) yaz(ILK, { g: trGun() }); } // yalnız yeni oyuncu; eski oyuncuda ilk adımlar sayılmaz
  function ilkAdim(ad) { var i = huniAcik() ? oku(ILK) : null; if (!i || i[ad]) return; i[ad] = 1; yaz(ILK, i); olay('i_' + ad, 0); }

  // Ayarlar'daki "Anonim istatistik" anahtarı: kapatınca hiçbir şey gönderilmez, cihazda biriken sayaçlar silinir
  function olcumIzin(ac) {
    try { if (ac) localStorage.removeItem('kuyu.olcum.kapali'); else { localStorage.setItem('kuyu.olcum.kapali', '1'); yaz(OLAY, null); yaz(OLAY_D, null); yaz(OLAY_P, null); yaz(SON, null); yaz(ILK, null); } } catch (e) {}
    return olcumAcik();
  }
  function olcumIzinli() { try { return localStorage.getItem('kuyu.olcum.kapali') !== '1'; } catch (e) { return true; } }

  // ---------- kapalı deneme: oturum, 2. gün, bölüm hunisi, üç soru (yalnız etiketli cihazda; durum 'kuyu.deneme'de) ----------
  // Oturum: her sayfa açılışı (d_oturum, bolum = kaçıncı oturum, en çok 99). Dönüş: ilk açılış gününden sonraki her yerel günde
  // bir kez d_donus (bolum = ilk günden kaç gün sonra, en çok 60; 1 = ertesi gün). Tarih ve kimlik gönderilmez.
  function denemeOturum() {
    var d = denemeDurum(); if (!d) return null;
    if (pilotAcik()) { var p = d.p || (d.p = {}); p.n = (p.n || 0) + 1; yaz(DENEME, d); denemeOlay('d_oturum', Math.min(99, p.n)); return d; } // pilot oturumu: grubun oturum ve dönüş sayısına girmez
    var bugun = yerelGun();
    d.n = (d.n || 0) + 1;
    if (bugun !== d.son && bugun !== d.ilk) { var f = gunFark(d.ilk, bugun); if (f > 0) { d.son = bugun; yaz(DENEME, d); denemeOlay('d_donus', Math.min(60, f)); } }
    yaz(DENEME, d);
    denemeOlay('d_oturum', Math.min(99, d.n));
    return d;
  }
  // Hikâye denemesi başladı: d_basla her denemede; d_ilk bölüme bu cihazda ilk başlayışta; ilk geçişe kadar deneme sayılır
  function denemeBolum(n) {
    var d = denemeDurum(); if (!d || !(n > 0)) return;
    var h = pilotAcik() ? d.p || (d.p = {}) : d; // pilotun hunisi ayrı (d.p.bas, d.p.dn)
    var b = h.bas || (h.bas = []), dn = h.dn || (h.dn = {}), yeni = b.indexOf(n) < 0;
    if (yeni) { b.push(n); if (b.length > 400) b.shift(); }
    if (yeni || dn[n] != null) dn[n] = (dn[n] || 0) + 1;
    yaz(DENEME, d);
    denemeOlay('d_basla', n);
    if (yeni) denemeOlay('d_ilk', n);
  }
  // bölüm bu cihazda ilk kez geçildi: d_ilkgec, sure = ilk geçişe kadar deneme sayısı (geçen deneme dahil)
  function denemeGecti(n) {
    var d = denemeDurum(); if (!d) return;
    var h = pilotAcik() ? d.p || (d.p = {}) : d, dn = h.dn || {}, k = dn[n] || 1;
    delete dn[n]; yaz(DENEME, d);
    denemeOlay('d_ilkgec', n, k);
  }
  // Üç kısa soru (Törehan, Görev 24): bir kez sorulur, atlanabilir. Sıra anla → zor → devam.
  var SORULAR = [
    { k: 'anla', s: 'Nasıl oynandığı anlaşıldı mı?', c: [['evet', 'Evet'], ['biraz', 'Biraz'], ['hayir', 'Hayır']], uygun: function (b) { return b >= 5; } },
    { k: 'zor', s: 'Zorluk nasıl?', c: [['kolay', 'Kolay'], ['tam', 'Tam kararında'], ['zor', 'Zor']], uygun: function (b) { return b >= 20; } },
    { k: 'devam', s: 'Oynamaya devam eder misin?', c: [['evet', 'Evet'], ['belki', 'Belki'], ['hayir', 'Hayır']], uygun: function (b, d) { return b >= 20 || (d.n || 0) >= 3; } }
  ];
  // geçilen bölümden sonra sorulacak ilk soru (yoksa null). İstatistik kapalıysa soru yok (yanıt gidemez).
  function denemeSoru(bolum) {
    var d = denemeDurum(); if (!d || !olcumIzinli() || pilotAcik()) return null; // pilotta soru kartı yok (sorular grubun kendi oyununda)
    var s = d.s || {};
    for (var i = 0; i < SORULAR.length; i++) if (!s[SORULAR[i].k] && SORULAR[i].uygun(bolum || 0, d)) return SORULAR[i];
    return null;
  }
  function denemeYanit(k, cevap, bolum) {
    var d = denemeDurum(); if (!d) return;
    var q = SORULAR.filter(function (x) { return x.k === k; })[0]; if (!q) return;
    var c = cevap === 'atla' || q.c.some(function (x) { return x[0] === cevap; }) ? cevap : 'atla';
    (d.s || (d.s = {}))[k] = c; yaz(DENEME, d);
    denemeOlay('dq_' + k + '_' + c, Math.max(0, Math.min(5000, bolum | 0)));
  }
  // ilk açılış bildirimi ("Bu bir deneme sürümü; anonim oynanış sayıları toplanır"): kapatılana kadar menü ekranlarında
  function denemeBildirim() { var d = denemeDurum(); return !!(d && !d.not); }
  function denemeBildirimKapat() { var d = denemeDurum(); if (d) { d.not = 1; yaz(DENEME, d); } }
  if (typeof location !== 'undefined' && location && typeof location.search === 'string') denemeKur(location.search);

  // js/hesap.js'in kullandığı iç kısım (bağlama, kayıt eşitleme, silme)
  var ic = { getir: getir, adres: adres, yap: yap, yenileIste: function (o) { return yenileIste(ayar(), o); }, oturumOku: function () { return oku(OTURUM); }, oturumYaz: function (o) { yaz(OTURUM, o); },
    senSil: function () { yaz(SEN_DEPO, null); sonSen = {}; }, kapat: function (k) { kapali = !!k; }, KIMLIK_URL: KIMLIK_URL };
  var api = { ic: ic, rankedAcik: rankedAcik, rankedGirisVar: rankedGirisVar, rankedBelge: rankedBelge, rankedOku: rankedOku, hesapOzet: hesapOzet, olcumIzin: olcumIzin, olcumIzinli: olcumIzinli, olay: olay, olayGonder: olayGonder, huniGun: huniGun, huniBolum: huniBolum, ilkKur: ilkKur, ilkAdim: ilkAdim, olcumAcik: olcumAcik, AYAR: AYAR, YEREL: YEREL, ayar: ayar, ayarBaglanti: ayarBaglanti, acik: acik, yerelKilit: yerelKilit, paketMi: paketMi, PAKET_ADRES: PAKET_ADRES, kancaAcik: kancaAcik, kimlik: kimlik, temizAd: temizAd, oturum: oturum,
    gonder: gonder, tablo: tablo, ozet: ozet, tamTablo: tamTablo, benim: benim, meydanKodla: meydanKodla, meydanCoz: meydanCoz, meydanBaglanti: meydanBaglanti,
    denemeEtiket: denemeEtiket, denemeKur: denemeKur, denemeGrup: denemeGrup, denemeDurum: denemeDurum, denemeGonderilir: denemeGonderilir, denemeOlay: denemeOlay,
    denemeOturum: denemeOturum, denemeBolum: denemeBolum, denemeGecti: denemeGecti, denemeSoru: denemeSoru, denemeYanit: denemeYanit, SORULAR: SORULAR,
    denemeBildirim: denemeBildirim, denemeBildirimKapat: denemeBildirimKapat, yerelGun: yerelGun, pilotAcik: pilotAcik, pilotGrup: pilotGrup, OLAY_P: OLAY_P };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.KuyuOnline = api;
})(typeof window !== 'undefined' ? window : this);
