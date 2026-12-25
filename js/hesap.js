/* Hoook · kalıcı hesap, oyun tarafı (Fable Görev 62 · 2c, v0.99.141; docs/kalici-giris.md §12). Ekranları js/hesap-ekran.js; burada DOM yok.
   Tarayıcıda window.KuyuHesap, Node'da module.exports.kur (tools/hesap-istemci-test.js).
   Yalnız ?giris=1 açıkken çalışır (js/gorunum.js); kapalıyken ACIK false, hiçbir uca istek gitmez.

   - Google girişi sayfa yönlendirmesiyle (dış betik yok), yalnız "openid" istenir: e-posta ve ad bize gelmez.
   - Mağaza paketinde giriş telefonun kendi penceresiyle (js/giris-kopru.js, E.yerel): Google, iPhone'da Apple da. Belge e-posta içerebilir; ad ve fotoğraf Firebase'den hemen silinir (Görev 90).
   - Misafirin Firebase kimliği Google'a eklenir (uid aynı kalır). Google hesabı başka bir Hoook hesabına bağlıysa o hesaba girilir.
   - Bağlı oyuncunun kaydı (localStorage 'kuyu.v2') sürüm numarasıyla sunucuya yazılır. Sürüm tutmazsa hiçbir şey ezilmez, oyuncu seçer.
   - Durum 'hoook.hesap' anahtarında; kayda ve yedek koduna girmez. */
(function (root) {
  'use strict';
  var KAYIT = 'kuyu.v2', DURUM = 'hoook.hesap', BEKLE = 'hoook.girisBekle', OYUN = 'hoook.sonOyun';
  var DK = 60e3, ARALIK = 5 * DK, ARKA = DK, SEYREK = 15 * DK, GUN_COK = 40; // bağlı kayıt: en sık 5 dakikada bir, arka plana geçerken en az 1 dk arayla; günde 40'tan sonra 15 dk
  var BEKLE_OMUR = 15 * DK;
  var TASI_COK = 5, TASI_ARA = 60 * DK; // sunucu taşımayı reddederse (400): en sık saatte bir, en çok 5 kez denenir
  // cihazın tercihleri: sunucuya gitmez, gelen kayıtta bu cihazınki kalır ("online": eski cihaz kimliği)
  var CIHAZ = ['mute', 'haptics', 'muzik', 'hayalet', 'nisan', 'buyukYazi', 'online'];
  // anlamlı değişiklik: bunlardan biri değişmediyse kayıt gönderilmez ve iki cihaz arasında soru çıkmaz
  var ANLAMLI = { best: 1, ikinci: 1, cuzdan: ['ates'], dolap: 1, altin: ['bakiye'], pass: ['ay', 'pp', 'alinan', 'toplamPP', 'pAcik', 'bekleyen'], profile: ['name'], gecmis: 1, finaller: 1, notlar: 1, ach: 1, giris: 1, rank: ['puan', 'mac', 'galip', 'enIyi', 'gorev', 'odul', 'gecmis'], haftalik: 1 };
  var OYNANAN = { best: 1, dolap: ['sahip'], gecmis: 1 };

  // ---------- saf işler ----------
  function Hata(tur, ek) { var e = new Error('hesap: ' + tur); e.tur = tur; for (var k in ek || {}) e[k] = ek[k]; return e; }
  function bosDeger(d) { return !d || (typeof d === 'object' && !Object.keys(d).length); }
  function sirali(v) { // anahtar sırası ve boş alan (0 altın, hiç alınmamış ödül) içerik farkı sayılmaz: oyun yeni telefonda bunları kendisi yazar
    if (!v || typeof v !== 'object') return v; if (Array.isArray(v)) return v.map(sirali);
    var o = {}; Object.keys(v).sort().forEach(function (k) { var d = sirali(v[k]); if (!bosDeger(d)) o[k] = d; }); return o;
  }
  function ozut(s) { var a = 2166136261, b = 5381; for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i); a = Math.imul(a ^ c, 16777619) >>> 0; b = (Math.imul(b, 33) ^ c) >>> 0; } return a.toString(36) + b.toString(36) + s.length.toString(36); }
  function imza(s, alanlar) {
    var A = alanlar || ANLAMLI, o = {}; if (!s) return '';
    for (var k in A) if (s[k] != null) { if (A[k] === 1) o[k] = s[k]; else { o[k] = {}; A[k].forEach(function (q) { o[k][q] = s[k][q]; }); if (k === 'pass' && !s[k].pp && !s[k].toplamPP) delete o[k]; } }
    return ozut(JSON.stringify(sirali(o)));
  }
  function gecilen(s) { var b = (s && s.best) || {}; return Object.keys(b).filter(function (n) { return b[n] && b[n].done; }); }
  function ozetYap(s, oyun) {
    var y = 0, L = gecilen(s); L.forEach(function (n) { var b = s.best[n], m = (b.perfect ? 1 : 0) + (b.flow ? 1 : 0); y += typeof b.yz === 'number' ? b.yz : m ? 2 : 1; });
    return { bolum: L.length, yildiz: y, oyun: Math.max(0, Math.floor(oyun || 0)), bicim: Math.max(0, Math.floor(s.hikayeV || 0)) };
  }
  // "yok" sayılan ilerleme: en çok 3 bölüm ve hiç harcama yok → hesaptaki kayıt sorusuz gelir
  function bosMu(s) { return !s || (gecilen(s).length <= 3 && !(s.cuzdan && s.cuzdan.harcanan) && !(s.altin && s.altin.harcanan)); }
  function kayitMi(o) { return !!o && typeof o === 'object' && !Array.isArray(o) && !!o.best && typeof o.best === 'object' && !Array.isArray(o.best); }
  function b64(u) { var s = ''; for (var i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s); }
  function b64coz(s) { var h = atob(s), u = new Uint8Array(h.length); for (var i = 0; i < h.length; i++) u[i] = h.charCodeAt(i); return u; }
  function akit(u, A) { return new Response(new Blob([u]).stream().pipeThrough(A)).arrayBuffer().then(function (b) { return new Uint8Array(b); }); }
  // Z1.: gzip + base64 (eski telefonda CompressionStream yoksa D1.: düz JSON)
  async function paketle(s) {
    var o = Object.assign({}, s); CIHAZ.forEach(function (k) { delete o[k]; }); var j = JSON.stringify(o);
    if (typeof CompressionStream === 'function') try { return 'Z1.' + b64(await akit(new TextEncoder().encode(j), new CompressionStream('gzip'))); } catch (e) { /* düz gider */ }
    return 'D1.' + j;
  }
  async function ac(v) {
    var o = null;
    try {
      if (String(v).indexOf('D1.') === 0) o = JSON.parse(v.slice(3));
      else if (String(v).indexOf('Z1.') === 0) { if (typeof DecompressionStream !== 'function') throw Hata('eski-tarayici'); o = JSON.parse(new TextDecoder().decode(await akit(b64coz(v.slice(3)), new DecompressionStream('gzip')))); }
    } catch (e) { if (e.tur) throw e; }
    if (!kayitMi(o)) throw Hata('bozuk'); return o;
  }

  // ---------- çalışan hesap ----------
  // E: { O: KuyuOnline, acik(), depo, git(url), kok, adres: { hash, temizle() }, simdi(), bekle(ms), kilit(k), musait(), bicim, rasgele() }
  function kur(E) {
    var O = E.O, ic = O.ic, ACILIS = null, sonuc = null, gelen = null, sira = Promise.resolve();
    function al(k) { try { return JSON.parse(E.depo.getItem(k) || 'null'); } catch (e) { return null; } }
    function koy(k, v) { if (v == null) E.depo.removeItem(k); else E.depo.setItem(k, JSON.stringify(v)); }
    function koyRahat(k, v) { try { koy(k, v); } catch (e) { /* depo dolu: sonraki seferde */ } }
    function kayit() { var s = al(KAYIT); return kayitMi(s) ? s : null; }
    function oturum() { var o = ic.oturumOku(); return o && o.uid ? o : null; }
    function bagliMi() { var o = oturum(); return !!(o && o.bagli); }
    function durum() { var d = al(DURUM), h = O.hesapOzet(); return d && d.hesap === h ? d : { hesap: h, surum: null }; }
    function durumYaz(d) { koyRahat(DURUM, d); }
    function hazir() { return E.acik() && O.acik(); }
    function sonOyun() { return +al(OYUN) || E.simdi(); }
    function tek(f) { var p = sira.then(f, f); sira = p.catch(function () {}); return p; } // işler sırayla: bağlama, gönderme ve silme birbirine girmez
    ACILIS = kayit(); var acilisImza = imza(ACILIS), acilisOynanan = imza(ACILIS, OYNANAN), oynanan = acilisOynanan;

    // ---- ağ ----
    async function ag(p) { try { return await p; } catch (e) { if (e && e.tur) throw e; throw Hata('ag'); } }
    async function belge(X) {
      if (!X) try { return (await O.oturum()).belge; } catch (e) { throw Hata(oturum() && oturum().bitti ? 'oturum' : 'ag'); }
      if (X.bitis - DK < E.simdi()) { var r = await ag(ic.yenileIste(X)); if (!r.oturum) throw Hata('oturum'); Object.assign(X, r.oturum); }
      return X.belge;
    }
    async function uc(yontem, yol, govde, X, kalsin) {
      for (var i = 0; ; i++) {
        var h = { Authorization: 'Bearer ' + await belge(X) }, s = { method: yontem, headers: h };
        if (govde) { h['Content-Type'] = 'application/json'; s.body = JSON.stringify(govde); if (kalsin && s.body.length < 6e4) s.keepalive = true; }
        var y = await ag(ic.getir(ic.adres('/hesap' + yol), s));
        if (y.kod === 401 && !i) { if (X) X.bitis = 0; else { var o = ic.oturumOku(); if (o) { o.bitis = 0; ic.oturumYaz(o); } } continue; }
        if (y.kod === 200 || y.kod === 409 || y.kod === 404) return y;
        throw Hata(y.veri.hata === 'yeniden-giris' ? 'eski-giris' : y.kod === 401 ? 'oturum' : y.kod === 429 ? 'sik' : y.kod === 413 ? 'buyuk' : y.kod === 403 ? 'kimlik' : 'sunucu', { bekle: y.veri.bekle, kod: y.kod });
      }
    }
    async function sabirla(f) { // sunucunun 20 saniyelik arası: oyuncu başlattıysa beklenir
      try { return await f(); } catch (e) { if (e.tur !== 'sik' || !(e.bekle <= 25)) throw e; await E.bekle(e.bekle * 1000 + 300); return f(); }
    }

    // ---- Google, pakette Apple ----
    var YER = E.yerel || null;
    function googleVar() { return hazir() && (YER ? YER.google() : !!O.ayar().google); }
    function appleVar() { return hazir() && !!YER && YER.apple(); }
    function googleGit(amac, ek) {
      if (!googleVar()) throw Hata('kapali');
      var a = O.ayar(), b = { amac: amac, ek: ek || null, durum: E.rasgele(), tek: E.rasgele(), zaman: E.simdi() };
      try { koy(BEKLE, b); } catch (e) { throw Hata('depo'); }
      E.git((a.googleUrl || 'https://accounts.google.com/o/oauth2/v2/auth') + '?' + [['client_id', a.google], ['redirect_uri', E.kok], ['response_type', 'id_token'], ['scope', 'openid'], ['prompt', 'select_account'], ['state', b.durum], ['nonce', b.tek]]
        .concat(amac === 'sil' || amac === 'silweb' ? [['max_age', '0']] : []) // silerken Google'dan yeni giriş istenir
        .map(function (x) { return x[0] + '=' + encodeURIComponent(x[1]); }).join('&'));
    }
    // Google'dan dönüş: belge adres çubuğundan hemen silinir. state ve nonce bu cihazın başlattığı girişle eşleşmeli.
    (function donusOku() {
      var h = String(E.adres.hash || '').replace(/^#/, ''); if (!/(^|&)(id_token|error)=/.test(h) || !/(^|&)state=/.test(h)) return;
      E.adres.temizle(); var b = al(BEKLE); koyRahat(BEKLE, null); if (!hazir()) return;
      var p = new URLSearchParams(h), t = p.get('id_token'), y = null;
      if (!b || p.get('state') !== b.durum || !(E.simdi() - b.zaman < BEKLE_OMUR)) { gelen = { hata: 'google' }; return; }
      if (!t) { gelen = { hata: p.get('error') === 'access_denied' ? 'vazgecti' : 'google', amac: b.amac }; return; }
      try { y = JSON.parse(new TextDecoder().decode(b64coz(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))); } catch (e) { /* okunamayan belge */ }
      gelen = y && y.nonce === b.tek && y.aud === O.ayar().google ? { belge: t, amac: b.amac, ek: b.ek } : { hata: 'google', amac: b.amac };
    })();
    // Pakette: sayfa değişmez, sonuç aynı donus() yolundan geçer. Döner: donus() ile aynı
    async function yerelGit(saglayici, amac, ek) {
      if (!YER || !(saglayici === 'apple' ? appleVar() : googleVar())) throw Hata('kapali');
      var y = await YER.giris(saglayici, E.rasgele()); gelen = { belge: y.belge, tek: y.tek, kod: y.kod, saglayici: saglayici, amac: amac, ek: ek || null };
      return donus();
    }
    async function adSil(X) { // yerel girişin belgesindeki ad ve fotoğraf Firebase hesabında kalmasın (e-postayı silme seçeneği yok); olmazsa giriş bozulmaz
      var a = O.ayar(); await ic.getir((a.kimlikUrl || ic.KIMLIK_URL) + '/v1/accounts:update?key=' + encodeURIComponent(a.firebase), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken: X.belge, deleteAttribute: ['DISPLAY_NAME', 'PHOTO_URL'], returnSecureToken: false }) });
    }
    async function idp(g, eski) { // g: { belge, saglayici?, tek? }
      var a = O.ayar(), b = { postBody: 'id_token=' + encodeURIComponent(g.belge) + '&providerId=' + (g.saglayici || 'google') + '.com' + (g.tek ? '&nonce=' + encodeURIComponent(g.tek) : ''), requestUri: E.kok, returnSecureToken: true, returnIdpCredential: false };
      if (eski) b.idToken = eski.belge;
      var y = await ag(ic.getir((a.kimlikUrl || ic.KIMLIK_URL) + '/v1/accounts:signInWithIdp?key=' + encodeURIComponent(a.firebase), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }));
      var m = String((y.veri.error && y.veri.error.message) || y.veri.errorMessage || '').split(/[\s:]/)[0];
      if (m === 'FEDERATED_USER_ID_ALREADY_LINKED') return { baskasina: true };
      if (y.kod === 200 && !m && y.veri.idToken && y.veri.localId) {
        var X = ic.yap(y.veri.localId, y.veri.idToken, y.veri.refreshToken, y.veri.expiresIn, 1); if (g.saglayici === 'apple') X.saglayici = 'apple';
        if (YER) await adSil(X).catch(function () {}); return { oturum: X, yeni: !!y.veri.isNewUser };
      }
      if (eski && /^(INVALID_ID_TOKEN|USER_NOT_FOUND|TOKEN_EXPIRED)$/.test(m)) return idp(g, null); // misafir hesabı artık yok
      throw Hata(y.kod >= 500 || y.kod === 429 || y.kod === 408 ? 'ag' : /^(OPERATION_NOT_ALLOWED|CONFIGURATION_NOT_FOUND)/.test(m) ? 'kapali' : 'google', { m: m });
    }
    async function firebaseSil(b) { // true: silindi (ya da zaten yok); false: Google ile yeniden giriş gerekiyor
      var a = O.ayar(), y = await ag(ic.getir((a.kimlikUrl || ic.KIMLIK_URL) + '/v1/accounts:delete?key=' + encodeURIComponent(a.firebase), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken: b }) }));
      var m = String((y.veri.error && y.veri.error.message) || ''); if (y.kod === 200 || /^USER_NOT_FOUND/.test(m)) return true;
      if (/^(CREDENTIAL_TOO_OLD|TOKEN_EXPIRED|INVALID_ID_TOKEN)/.test(m)) return false; throw Hata('ag');
    }

    // ---- hesabı kabul et, misafirin ödüllerini taşı ----
    function kabul(X, eski, surum, im) {
      var once = oturum(), ayni = !!(once && once.uid === X.uid); ic.oturumYaz(X); if (!ayni) ic.senSil();
      durumYaz({ hesap: O.hesapOzet(), surum: surum, imza: im || '', son: surum ? E.simdi() : null, tasi: eski && eski.uid !== X.uid ? eski : undefined });
      return !ayni;
    }
    // Yarım kalırsa sonraki açılışta yeniden dener; sunucuda ikinci kez zararsızdır. Misafir hesabı ve not yalnız sunucu "taşındı" (200) deyince silinir.
    // Dönüş: false yalnız ağ ya da sunucu hatasında; ret (400) çıkışı ve eşitlemeyi durdurmaz, not durur, sınırlı sayıda yeniden denenir.
    async function tasi() {
      var d = durum(), T = d.tasi; if (!T || !bagliMi()) return true;
      if (d.tasiN >= TASI_COK || (d.tasiZ && E.simdi() - d.tasiZ < TASI_ARA)) return true;
      try {
        var b = null; try { b = await belge(T); } catch (e) { if (e.tur !== 'oturum') throw e; }
        if (b) { // b yoksa misafir oturumu bitmiş: eski ödüllere artık ulaşılamaz, not düşer
          var y; try { y = await uc('POST', '/tasi', { eski: b }); } catch (e) { if (e.kod !== 400) throw e; y = { kod: 400 }; }
          if (y.kod !== 200) { d = durum(); d.tasiN = (d.tasiN || 0) + 1; d.tasiZ = E.simdi(); durumYaz(d); return true; }
          await firebaseSil(b).catch(function () {});
        }
      } catch (e) { return false; }
      d = durum(); delete d.tasi; delete d.tasiN; delete d.tasiZ; durumYaz(d); return true;
    }

    // ---- gönder, al ----
    // Telefondaki kayıt hesaptakiyle değişmeden önce yedeğe. Yazıldığı kesinleşmezse hata: çağıran telefondakini ezmez.
    async function yedegeKoy(s, X) {
      var v = await paketle(s), oz = ozetYap(s, sonOyun()), y = await sabirla(function () { return uc('POST', '/yedek', { veri: v, ozet: oz }, X); });
      if (y.kod !== 200) throw Hata('yedek');
    }
    // Yazmadan önce ne gönderildiği not edilir (d.giden): yanıt yolda kaybolursa (sayfa kapandı) kendi yazdığımız çakışma sanılmaz.
    async function gonder(o) {
      o = o || {}; var X = o.X || null, s = kayit(), d = X ? null : durum(), taban = o.taban != null ? o.taban : d.surum || 0;
      if (!s || !s.profile) return { tur: 'bos' };
      var im = imza(s), v = await paketle(s); if (d) { d.giden = { taban: taban, imza: im }; durumYaz(d); }
      var y = await uc('POST', '/kayit', { taban: taban, veri: v, ozet: ozetYap(s, sonOyun()), sec: o.sec || undefined, elle: o.elle || undefined }, X, o.kalsin);
      if (y.kod !== 200) return { tur: y.veri.hata === 'eski-bicim' ? 'eski-surum' : 'cakisma', surum: y.veri.surum };
      if (X) return { tur: 'gitti', surum: y.veri.surum, imza: im };
      var gun = Math.floor(E.simdi() / 864e5); d = durum(); delete d.giden; d.surum = y.veri.surum; d.imza = im; d.son = E.simdi(); d.gunN = d.gun === gun ? (d.gunN || 0) + 1 : 1; d.gun = gun; durumYaz(d);
      return { tur: 'gitti' };
    }
    // Gelen kayıt cihaza yazılır; oyun bellektekini üstüne yazamasın diye kilitlenir, ekran sayfayı yeniler. X: hesap ancak kayıt yazılabildiyse kabul edilir
    function uygula(s, surum, ozet, X, eski) {
      var y = al(KAYIT) || {}, o = Object.assign({}, s); CIHAZ.forEach(function (k) { if (y[k] !== undefined) o[k] = y[k]; else delete o[k]; });
      E.kilit(true); try { koy(KAYIT, o); } catch (e) { E.kilit(false); throw Hata('depo'); }
      if (X) kabul(X, eski, surum, '');
      if (ozet) koyRahat(OYUN, ozet.oyun);
      var d = durum(); delete d.giden; d.surum = surum; d.imza = imza(o); d.son = E.simdi(); durumYaz(d);
    }
    // Hesaptaki kayıt ile bu cihazdaki. X: henüz kabul edilmemiş oturum (yoksa bağlı olan). Kabul, oyuncu karar verince yapılır.
    async function karsilastir(X, eski) {
      var y = (await uc('GET', '/kayit', null, X)).veri, s = kayit(), d = X ? {} : durum(), degisti = false; sonuc = null;
      if (!y.surum) {
        if (X) degisti = kabul(X, eski, 0, ''); else { if (d.surum > 0) return silinmis(); d.surum = 0; delete d.giden; durumYaz(d); }
        try { await gonder(); } catch (e) { /* kayıt cihazda bekler */ } await tasi(); return { tur: 'bagli', yenile: degisti };
      }
      if (y.ozet.bicim > E.bicim) return { tur: 'eski-surum' };
      var h = await ac(y.veri), hi = imza(h);
      if (d.giden && d.giden.imza === hi && y.surum === d.giden.taban + 1) { d.surum = y.surum; d.imza = hi; d.son = y.guncel; delete d.giden; durumYaz(d); return { tur: 'ayni' }; } // kendi son yazdığımız
      if (hi === imza(s)) { if (X) degisti = kabul(X, eski, y.surum, hi); else { d.surum = y.surum; d.imza = hi; delete d.giden; durumYaz(d); } await tasi(); return { tur: 'bagli', yenile: degisti }; }
      if (bosMu(s) || (!X && temizMi(d, s))) {
        if (X) { uygula(h, y.surum, y.ozet, X, eski); await tasi(); return { tur: 'indi', yenile: true }; }
        if (!E.musait()) return { tur: 'mesgul' }; // koşu sürüyor: ana ekrana dönünce yeniden bakılır
        if (d.surum > 0 && s && s.profile && imza(s) !== d.imza) await yedegeKoy(s, null); // oynanmamış ama gönderilmemiş bir şey var (alınan ödül, altın, ad): soru çıkmaz, yedekte durur
        await tasi(); if (!E.musait() || imza(kayit()) !== imza(s)) return { tur: 'mesgul' }; // beklerken koşu başladı ya da kayıt değişti
        uygula(h, y.surum, y.ozet); return { tur: 'indi', yenile: true }; // yazma ile dönüş arasında bekleme yok: kilitli kayıtla koşuya başlanamaz
      }
      sonuc = { X: X, eski: eski, surum: y.surum, kayit: h, ozet: y.ozet };
      return { tur: 'cakisma', hesap: y.ozet, telefon: ozetYap(s, sonOyun()) };
    }
    // Cihazda gönderilmemiş anlamlı bir şey yok mu? Açılıştaki kayda bakılır: oyunun açılırken kendisinin yazdıkları (yeni gün, haftalık ödeme) sayılmaz, oynanan bölüm sayılır.
    function temizMi(d, s) { return imza(s) === d.imza || (acilisImza === d.imza && imza(s, OYNANAN) === acilisOynanan); }
    function silinmis() { var o = ic.oturumOku(); if (o) { o.bitti = 1; ic.oturumYaz(o); } return { tur: 'bitti' }; } // hesap başka yerden silinmiş: kayıt sessizce geri yazılmaz

    // ---- dışarıya ----
    async function donus() {
      var g = gelen; gelen = null; if (!g) return null; if (g.hata) throw Hata(g.hata, { amac: g.amac });
      try { return g.amac === 'sil' ? await silGoogle(g) : await bagla(g); } catch (e) { if (e.tur === 'ag' || e.tur === 'sunucu') gelen = g; throw e; } // ağ hatasında aynı belgeyle yeniden denenir
    }
    async function bagla(g) {
      var o = oturum(), eski = null, r;
      if (o && !o.bagli) { await belge(null); eski = oturum(); }
      r = await idp(g, eski); if (r.baskasina) r = await idp(g, null); if (r.baskasina) throw Hata('google');
      var X = r.oturum;
      if (eski && X.uid === eski.uid) { ic.oturumYaz(X); durumYaz({ hesap: O.hesapOzet(), surum: null }); return karsilastir(null, null); }
      if (o && o.bagli && o.uid === X.uid) { // yeniden giriş, aynı hesap
        ic.oturumYaz(X); var d = durum(); if (o.bitti && d.surum > 0 && !(await uc('GET', '/kayit?ozet=1')).veri.surum) { d.surum = null; durumYaz(d); }
        return karsilastir(null, null);
      }
      return karsilastir(X, eski);
    }
    async function sec(hangi) { // çakışma kartı: 'hesap' ya da 'telefon'; seçilmeyen 30 gün yedekte
      var c = sonuc, s = kayit(), degisti = false; if (!c) throw Hata('bozuk');
      if (hangi === 'hesap') {
        if (s && s.profile) await yedegeKoy(s, c.X);
        uygula(c.kayit, c.surum, c.ozet, c.X, c.eski); sonuc = null; await tasi(); return { tur: 'indi', yenile: true };
      }
      var r = await sabirla(function () { return gonder({ X: c.X, taban: c.surum, sec: true }); });
      if (r.tur === 'cakisma') return karsilastir(c.X, c.eski); // bu arada hesaptaki yine değişti: kartlar yeni bilgiyle
      if (r.tur !== 'gitti') return r;
      if (c.X) degisti = kabul(c.X, c.eski, r.surum, r.imza); sonuc = null; await tasi(); return { tur: 'bagli', yenile: degisti };
    }
    // sebep: 'acilis' | 'donus' (sayfa öne geldi) | 'dakika' | 'arka' (arka plana geçti) | 'elle'
    async function esitle(sebep) {
      if (!hazir() || !bagliMi() || sonuc) return { tur: 'yok' };
      if (oturum().bitti) return { tur: 'bitti' };
      var d = durum(), s = kayit(), kirli = !!s && imza(s) !== d.imza, t = E.simdi();
      if (d.silYarim) return { tur: 'silYarim' };
      if (sebep === 'dakika' || sebep === 'arka') {
        if (!kirli || d.surum == null) return { tur: 'yok' };
        var cok = d.gun === Math.floor(t / 864e5) && d.gunN >= GUN_COK, en = cok ? SEYREK : sebep === 'arka' ? ARKA : ARALIK; if (d.son && t - d.son < en) return { tur: 'yok' };
      } else {
        if (d.tasi) await tasi();
        var y = (await uc('GET', '/kayit?ozet=1')).veri; d = durum(); d.yedek = y.yedek || null; durumYaz(d);
        if (d.surum == null || y.surum !== d.surum) return karsilastir(null, null);
        if (!kirli) return { tur: 'ayni' };
      }
      var r; try { r = await (sebep === 'elle' ? sabirla(function () { return gonder({ elle: true }); }) : gonder({ kalsin: sebep === 'arka' })); } catch (e) { if (e.tur === 'sik' && sebep !== 'elle') return { tur: 'yok' }; throw e; }
      return r.tur === 'cakisma' ? karsilastir(null, null) : r;
    }
    function temizle(tamami) { // cihaz: oturum ve hesap bilgisi; tamami: ilerleme de
      ic.oturumYaz(null); ic.senSil(); koyRahat(DURUM, null);
      if (tamami) [KAYIT, 'kuyu.hayalet', 'kuyu.kanca2', 'kuyu.kanca2.hayalet', OYUN].forEach(function (k) { koyRahat(k, null); });
    }
    // Çıkış: son kayıt hesaba yazılmadan çıkılmaz. Oturum zaten bittiyse kayıt cihazda kalır, yalnız bağ kalkar.
    async function cik() {
      var o = oturum(); if (!o || !o.bagli) throw Hata('bozuk');
      if (o.bitti) { E.kilit(true); temizle(false); return { tur: 'cikti', kaldi: true, yenile: true }; }
      var r = await esitle('elle'); if (['gitti', 'ayni', 'bagli', 'bos'].indexOf(r.tur) < 0) return r;
      if (!await tasi()) throw Hata('ag');
      ic.kapat(true); E.kilit(true); temizle(true); return { tur: 'cikti', yenile: true };
    }
    async function geri() { // yedek ile hesaptaki kayıt yer değiştirir; önce bu cihazdaki son hâl gider
      var gorulen = durum().yedek, r = await esitle('elle'); if (r.tur !== 'gitti' && r.tur !== 'ayni' && r.tur !== 'bagli') return r;
      var q = (await uc('GET', '/kayit?ozet=1&yedek=1')).veri.yedek, k = null, d; if (!q) throw Hata('yedek-yok');
      if (gorulen && gorulen.zaman !== q.zaman) throw Hata('yedek-degisti'); // öbür cihaz bu arada başka bir yedek yazmış: oyuncu gördüğüne dönsün
      if (q.ozet.bicim > E.bicim) return { tur: 'eski-surum' };
      if (q.veri) try { k = await ac(q.veri); } catch (e) { throw e.tur === 'eski-tarayici' ? e : Hata('yedek-bozuk'); } // takastan önce: bu cihazda açılabiliyor mu (eski sunucu veriyi göndermez, denenemez)
      var y = await sabirla(function () { return uc('POST', '/geri', { taban: durum().surum, zaman: q.zaman }); });
      if (y.kod === 404) throw Hata('yedek-yok'); if (y.kod === 409) { if (y.veri.hata === 'yedek') throw Hata('yedek-degisti'); return karsilastir(null, null); }
      if (k) uygula(k, y.veri.surum, q.ozet); else { var g = (await uc('GET', '/kayit')).veri; uygula(await ac(g.veri), g.surum, g.ozet); }
      d = durum(); delete d.yedek; durumYaz(d); return { tur: 'indi', yenile: true }; // yeni yedeğin bilgisi sonraki eşitlemede gelir
    }
    // Silme: önce sunucudaki satırlar, sonra Firebase hesabı, en son cihaz. Bağlı hesapta son 10 dakikada Google ile giriş yapılmış olmalı (sunucu denetler).
    // Dönüş: true her şey silindi; satırlar silindi ama giriş hesabı kapanmadıysa false (Firebase yeni giriş istiyor) ya da null (yanıt alınamadı)
    // kod: Apple'ın tek kullanımlık kodu; sunucu Apple'daki bağlantıyı da kaldırır. Kaldıramadıysa appleKaldi: oyuncuya elle kaldırma yolu söylenir
    var appleKaldi = false;
    async function satirlariSil(X, kod) {
      ic.kapat(true); appleKaldi = false;
      try { var y = await uc('POST', '/sil', kod ? { onay: true, appleKod: kod } : { onay: true }, X); appleKaldi = X.saglayici === 'apple' && y.veri.apple !== true; } catch (e) { ic.kapat(false); throw e; }
      var oldu = null; try { oldu = await firebaseSil(await belge(X)); } catch (e) { /* aşağıda */ }
      return oldu;
    }
    async function silGoogle(g) {
      var o = oturum(), telefon = !!(g.ek && g.ek.telefon), oz = null, r = await idp(g, null); if (r.baskasina) throw Hata('google');
      if (!o || r.oturum.uid !== o.uid) { if (r.yeni) await firebaseSil(r.oturum.belge).catch(function () {}); throw Hata('baska'); } // başka Google hesabı seçildi: hiçbir şey silinmez, yanlışlıkla açılan boş hesap kaldırılır
      ic.oturumYaz(r.oturum);
      if (durum().silYarim) return silBitir(r.oturum, telefon, g.kod); // son onay daha önce verildi, satırlar silindi: yalnız giriş hesabı kaldı
      try { var y = (await uc('GET', '/kayit?ozet=1')).veri; oz = y.surum ? y.ozet : null; } catch (e) { /* özet yalnız pencerede görünür, silmeyi engellemez */ }
      silBekle = { X: r.oturum, telefon: telefon, kod: g.kod }; return { tur: 'silOnay', telefon: telefon, ozet: oz };
    }
    var silBekle = null; // Google doğrulaması yapıldı, oyuncunun son onayı bekleniyor (yalnız bellekte: sayfa kapanırsa hiçbir şey silinmez)
    async function silOnay() { if (!silBekle) throw Hata('google'); return silBitir(silBekle.X, silBekle.telefon, silBekle.kod); }
    async function silBitir(X, telefon, kod) {
      var oldu = await satirlariSil(X, kod), ap = appleKaldi; silBekle = null;
      if (!oldu) { var d = durum(); d.silYarim = 1; d.silTelefon = telefon ? 1 : 0; durumYaz(d); ic.kapat(false); return { tur: 'silYarim' }; }
      E.kilit(true); temizle(telefon); return { tur: 'silindi', telefon: telefon, yenile: true, appleKaldi: ap };
    }
    // Web'den silme sayfası (hesap-sil.html, v0.99.142): oyun açılmadan, bu tarayıcıda oturum olmasa da. Google girişi hesabı bulur, silme ayrı onayla olur.
    var web = null;
    async function silWebBak() {
      var g = gelen; gelen = null; if (!g) return null; if (g.hata) throw Hata(g.hata);
      try {
        var r = await idp(g, null); if (r.baskasina) throw Hata('google');
        if (r.yeni) { await firebaseSil(r.oturum.belge).catch(function () {}); return { tur: 'hesap-yok' }; } // bu Google hesabı oyuna hiç bağlanmamış: girişin açtığı boş hesap kaldırılır
        var y = (await uc('GET', '/kayit?ozet=1', null, r.oturum)).veri; web = r.oturum; return { tur: 'onay', ozet: y.surum ? y.ozet : null };
      } catch (e) { if (e.tur === 'ag' || e.tur === 'sunucu') gelen = g; throw e; }
    }
    async function silWebOnay() { // sonuç silYarim ise yeniden çağrılabilir: satırların ikinci silinişi zararsız
      if (!web) throw Hata('google'); var X = web, oldu = await satirlariSil(X); ic.kapat(false); if (!oldu) return { tur: 'silYarim' };
      var o = oturum(); web = null; if (o && o.uid === X.uid) temizle(false); return { tur: 'silindi' };
    }
    async function misafirSil() { // misafirin çevrimiçi verisi (skor, rank, ödül); ilerleme cihazda kalır
      var o = oturum(); if (!o) return { tur: 'veri-yok' }; if (o.bagli) throw Hata('bozuk');
      var b = await belge(null), X = oturum(); if (!X || X.uid !== o.uid) throw Hata('misafir-bitti'); // eski anonim oturum bitmiş, oyun yeni kimlik almış: eski satırlara artık ulaşılamaz, "silindi" denmez
      var oldu = await satirlariSil(Object.assign({}, X, { belge: b })); if (oldu === null) { ic.kapat(false); return { tur: 'misafirYarim' }; } // oturum durur, yeniden denenebilir
      E.kilit(true); temizle(false); return { tur: 'silindi', kimlik: oldu, yenile: true }; // kimlik false: Firebase eski misafir girişini kapatmıyor, veriler silindi ama boş kimlik orada kaldı
    }
    function hal() {
      var o = oturum(), d = durum(), s = kayit();
      return { acik: hazir(), google: googleVar(), apple: appleVar(), yerel: !!YER, saglayici: o && o.bagli ? o.saglayici || 'google' : null, hal: o && o.bagli ? (o.bitti ? 'bitti' : d.silYarim ? 'silYarim' : 'bagli') : 'misafir', oturum: !!o, son: d.son || null, bekliyor: !!s && imza(s) !== d.imza, silTelefon: !!d.silTelefon, yedek: d.yedek && d.yedek.biter > E.simdi() ? d.yedek : null, geldi: !!gelen, amac: gelen ? gelen.amac : null };
    }
    function oynandi() { var i = imza(kayit(), OYNANAN); if (i !== oynanan) { oynanan = i; koyRahat(OYUN, E.simdi()); } else if (al(OYUN) == null && gecilen(ACILIS).length) koyRahat(OYUN, E.simdi()); }
    return { hal: hal, googleGit: googleGit, yerelGit: function (s, a, ek) { return tek(function () { return yerelGit(s, a, ek); }); }, oynandi: oynandi, vazgec: function () { sonuc = null; gelen = null; silBekle = null; },
      donus: function () { return tek(donus); }, sec: function (h) { return tek(function () { return sec(h); }); }, esitle: function (s) { return tek(function () { return esitle(s); }); },
      cik: function () { return tek(cik); }, geri: function () { return tek(geri); }, misafirSil: function () { return tek(misafirSil); },
      silOnay: function () { return tek(silOnay); }, silWebBak: function () { return tek(silWebBak); }, silWebOnay: function () { return tek(silWebOnay); } };
  }

  var saf = { kur: kur, imza: imza, ozetYap: ozetYap, bosMu: bosMu, paketle: paketle, ac: ac, ANLAMLI: ANLAMLI, CIHAZ: CIHAZ, ARALIK: ARALIK, ARKA: ARKA };
  if (typeof module !== 'undefined' && module.exports) { module.exports = saf; return; }
  // Deneme modlarında (?kanca, ?hiz, ?yaris, ?pilot) kapalı: oradaki kayıt bu oyunun asıl kaydı değil. Mağaza paketinde yalnız giriş eklentisi varken (Görev 90)
  // VERI (v0.99.177, Görev 80): pakette giriş kapalıyken yalnız misafirin çevrimiçi verisini silme
  var G = root.KuyuGorunum || {}, PAKET = !!(root.KuyuPaket && root.KuyuPaket.yerel), TEMEL = !!(!G.kuralDeneme && !(root.KuyuPilot && root.KuyuPilot.ACIK) && root.KuyuOnline && root.KuyuOnline.ic),
    KOPRU = (PAKET && root.KuyuGirisKopru) || null,
    ACIK = TEMEL && !!G.giris && (!PAKET || !!KOPRU), VERI = TEMEL && PAKET && !ACIK;
  root.KuyuHesap = { ACIK: ACIK }; if (VERI) root.KuyuHesap.VERI = true; if (!ACIK && !VERI) return;
  Object.assign(root.KuyuHesap, kur({
    O: root.KuyuOnline, acik: function () { return true; }, depo: root.localStorage, yerel: ACIK ? KOPRU : null, kok: PAKET ? 'http://localhost' : location.origin + location.pathname.replace(/index\.html$/, ''), // pakette Firebase'in istediği adres yalnız biçimseldir (yönlendirme yok)
    git: function (u) { location.assign(u); }, adres: { hash: location.hash, temizle: function () { try { history.replaceState(history.state, '', location.pathname + location.search); } catch (e) { location.hash = ''; } } },
    simdi: Date.now, bekle: function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, kilit: function (k) { if (root.KuyuGame && root.KuyuGame.kayitKilit) root.KuyuGame.kayitKilit(k); },
    musait: function () { var e = document.getElementById('oyunEkrani'); return !e || e.hidden; },
    bicim: (root.KuyuGecis && root.KuyuGecis.SURUM_YILDIZ) || 0, rasgele: function () { var u = new Uint8Array(18); crypto.getRandomValues(u); return b64(u).replace(/\+/g, '-').replace(/\//g, '_'); }
  }));
})(typeof window !== 'undefined' ? window : this);
