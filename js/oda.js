/* Hoook · arkadaş odası bağlantısı (Görev 5a). Tarayıcıda window.KuyuOda. Arayüz bilmez (js/arkadas.js kullanır).
   Sunucu: Worker (POST /oda kurar, GET /oda/<kod> var mı), oda nesnesi WebSocket'i (sunucu/src/oda-cekirdek.js protokolü).
   Gönderilen: oyuncu adı, kuşanılan eşya kimlikleri (karakter görünümü), Hikâye'de ulaşılan bölüm (parkurdaki halka
   türleri için), maçta konum örnekleri ve ölçüler. Kurmak için Firebase anonim kimlik (online.js oturum); katılmak kimliksiz. */
(function (root) {
  'use strict';
  var ONL = root.KuyuOnline, AG = root.KuyuKapismaAg;
  var YEDEK = 'kuyu.oda'; // sayfa yenilenirse aynı koltuğa dönmek için (yalnız bu sekme: sessionStorage)

  function adres(yol) { return ONL.ayar().url.replace(/\/$/, '') + yol; }
  function kanca2() { return !!(ONL && ONL.kancaAcik && ONL.kancaAcik()); } // v0.99.105: kanca 2 denemesinde oda ve canlı eşleşme yok
  function getir(yol, secenek) {
    if (kanca2()) return Promise.reject(hata('sunucu'));
    var kes = typeof AbortController === 'function' ? new AbortController() : null, z = kes ? setTimeout(function () { kes.abort(); }, 8000) : null;
    secenek = secenek || {}; if (kes) secenek.signal = kes.signal;
    return fetch(adres(yol), secenek).then(function (r) {
      if (z) clearTimeout(z);
      return r.json().catch(function () { return {}; }).then(function (v) { return { kod: r.status, veri: v || {} }; });
    }, function (e) { if (z) clearTimeout(z); throw e; });
  }
  // Hata türü: 'ag' (internet yok / ulaşılamadı), 'sunucu' (cevap vermiyor ya da kapalı), 'yok', 'cok', 'dolu'
  function hataTur(e) { return e && e.tur ? e.tur : (typeof navigator !== 'undefined' && navigator.onLine === false) ? 'ag' : 'sunucu'; }
  function hata(tur) { var e = new Error(tur); e.tur = tur; return e; }

  // Oda kur → { kod, token }
  function kur(mod) {
    return ONL.oturum().then(function (o) {
      return getir('/oda', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + o.belge }, body: JSON.stringify({ mod: mod }) });
    }).then(function (y) {
      if (y.kod === 200 && y.veri.kod) return y.veri;
      throw hata(y.kod === 429 ? 'cok' : 'sunucu');
    }, function (e) { throw hata(hataTur(e)); });
  }
  // Kod var mı (katılmadan önce; yanlış kodlar sunucuda sayılır)
  function bak(kod) {
    return getir('/oda/' + encodeURIComponent(kod)).then(function (y) {
      if (y.kod === 200) return true;
      throw hata(y.kod === 404 ? 'yok' : y.kod === 429 ? 'cok' : 'sunucu');
    }, function (e) { throw hata(hataTur(e)); });
  }
  function saklaOku() { try { return JSON.parse(sessionStorage.getItem(YEDEK) || 'null'); } catch (e) { return null; } }
  function saklaYaz(v) { try { if (v) sessionStorage.setItem(YEDEK, JSON.stringify(v)); else sessionStorage.removeItem(YEDEK); } catch (e) { /* */ } }

  // Bağlantı: bilgi { ad, gor, enY }; dinle(ileti) sunucu iletilerini alır, ayrıca yerel olaylar:
  //   { t: '_acik' } ilk bağlanış · { t: '_kopuk' } bağlantı gitti (yeniden deneniyor) · { t: '_geri' } döndü ·
  //   { t: '_bitti', kod } bağlantı kalıcı kapandı (hata ya da kapat())
  // sec.yol (v0.99.61, genel eşleşme odası, js/canli.js): WebSocket yolu (ör. /eslesme/oda/<ad>/ws); verilirse oda kodu sorulmaz
  // (GET /oda/<kod> yok) ve sayfa yenilenince dönmek için sekmeye kaydedilmez.
  // sec.tirman (v0.99.111, Görev 39): canlı tırmanma yarışı (?yaris=2) eşleşme odası; kanca 2 denemesinde online kapalıyken de bağlanır
  // (yalnız eşleşme odası: skor, ölçüm, giriş yine kapalı).
  function Baglanti(kod, token, bilgi, dinle, sec) {
    this.kod = kod; this.token = token || null; this.bilgi = bilgi; this.dinle = dinle; this.yol = (sec && sec.yol) || null; this.tirman = !!(sec && sec.tirman && this.yol);
    this.koltuk = null; this.fark = 0; this.rtt = null; this.durum = 'baglaniyor'; this.deneme = 0; this.ilkAcik = false; this.bitti = false;
    this.olcum = { giden: 0, gelen: 0, bayt: 0 };
    this._ac();
  }
  Baglanti.prototype._ac = function () {
    if (kanca2() && !this.tirman) { var k2b = this; this.bitti = true; setTimeout(function () { k2b.dinle({ t: '_bitti', kod: 'ag' }); }, 0); return; }
    var b = this, url = adres(this.yol || '/oda/' + encodeURIComponent(this.kod) + '/ws').replace(/^http/, 'ws');
    var ws; try { ws = new WebSocket(url); } catch (e) { this._kapandi(); return; }
    this.ws = ws; this.acildi = false;
    ws.onopen = function () {
      b.acildi = true;
      b._yolla({ t: 'merhaba', p: AG.ISTEMCI_P || 1, token: b.token, ad: b.bilgi.ad, gor: b.bilgi.gor, enY: b.bilgi.enY });
      b._pingler();
    };
    ws.onmessage = function (e) {
      var m; try { m = JSON.parse(e.data); } catch (x) { return; }
      b.olcum.gelen++; b.olcum.bayt += e.data.length;
      if (m.t === 'pong') { b._pong(m); return; }
      if (m.t === 'hos') {
        b.koltuk = m.koltuk; b.token = m.token; b.deneme = 0;
        if (!b.yol) saklaYaz({ kod: b.kod, token: b.token });
        if (b.rtt == null) b.fark = m.s - Date.now();
        var ilk = !b.ilkAcik; b.ilkAcik = true; b.durum = 'acik';
        b.dinle({ t: ilk ? '_acik' : '_geri' });
        return;
      }
      if (m.t === 'hata') { b.bitti = true; if (!b.yol) saklaYaz(null); b.dinle({ t: '_bitti', kod: m.kod }); return; }
      b.dinle(m);
    };
    ws.onclose = function () { if (b.ws === ws) b._kapandi(); };
    ws.onerror = function () { /* onclose gelir */ };
  };
  // Saat farkı: üç ping, en kısa gidiş-dönüşün ortası (sunucu anı = yerel + fark)
  Baglanti.prototype._pingler = function () { var b = this; [0, 250, 600].forEach(function (ms) { setTimeout(function () { b._yolla({ t: 'ping', c: Date.now() }); }, ms); }); };
  Baglanti.prototype._pong = function (m) {
    var simdi = Date.now(), rtt = simdi - m.c;
    if (this.rtt == null || rtt <= this.rtt) { this.rtt = rtt; this.fark = m.s - (m.c + rtt / 2); }
  };
  Baglanti.prototype._kapandi = function () {
    this.ws = null;
    if (this.bitti) return;
    var b = this;
    if (this.durum !== 'kopuk') { this.durum = 'kopuk'; if (this.ilkAcik) this.dinle({ t: '_kopuk' }); }
    this.deneme++;
    // ilk bağlanışta 3 deneme; sonra 60 sn'ye dek artan aralıkla (bekleme odası 30 sn, maç 5 sn kuralı sunucuda)
    if ((!this.ilkAcik && this.deneme > 3) || this.deneme > 25) { this.bitti = true; this.dinle({ t: '_bitti', kod: this.ilkAcik ? 'kopuk' : 'ag' }); return; }
    clearTimeout(this.zam);
    var sonra = function () { b.zam = setTimeout(function () { if (!b.bitti) b._ac(); }, Math.min(3000, 300 * b.deneme)); };
    // iki denemeden sonra oda hâlâ var mı bir kez sorulur: kapanmış odaya inatla bağlanmak yanlış kod sınırını doldurmasın
    if (this.ilkAcik && this.deneme === 2 && !this.yol) {
      bak(this.kod).then(sonra, function (e) {
        if (b.bitti) return;
        if (e.tur === 'yok' || e.tur === 'cok') { b.bitti = true; saklaYaz(null); b.dinle({ t: '_bitti', kod: e.tur === 'yok' ? 'kapandi' : 'cok' }); } else sonra();
      });
      return;
    }
    sonra();
  };
  Baglanti.prototype._yolla = function (m) {
    if (!this.ws || this.ws.readyState !== 1) return false;
    var s = JSON.stringify(m); this.ws.send(s); this.olcum.giden++; this.olcum.bayt += s.length; return true;
  };
  Baglanti.prototype.gonder = function (m) { return this._yolla(m); };
  Baglanti.prototype.sunucuAni = function () { return Date.now() + this.fark; };
  Baglanti.prototype.yerelAn = function (sunucuMs) { return sunucuMs - this.fark; };
  // Odadan çık: sunucuya haber verir, bağlantıyı kapatır
  Baglanti.prototype.kapat = function (ayril) {
    if (ayril !== false) this._yolla({ t: 'ayril' });
    this.bitti = true; if (!this.yol) saklaYaz(null); clearTimeout(this.zam);
    var ws = this.ws; this.ws = null;
    if (ws) setTimeout(function () { try { ws.close(1000); } catch (e) { /* */ } }, 100);
  };

  root.KuyuOda = { kur: kur, bak: bak, Baglanti: Baglanti, adres: adres, yedek: saklaOku, yedekSil: function () { saklaYaz(null); },
    hazir: function () { return !!(ONL && AG && typeof WebSocket !== 'undefined' && ONL.acik()); } };
})(typeof window !== 'undefined' ? window : this);
