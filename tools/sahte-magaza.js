/* Sahte mağaza (Görev 84; yalnız yerel deneme): js/magaza.js'in köprüsünü mağaza eklentisi yerine bu dosya kurar. Para, gerçek mağaza ve ağ yok.
   1) node tools/sahte-sunucu.js      2) python -m http.server 8766
   3) http://localhost:8766/?abone=1&online=yerel&ay=2027-01&magaza=google      (apple: iPhone yazıları; ay: sezon kartı Ocak'ta başlıyor)
   Ek: &fiyat=yok (mağazaya ulaşılamadı) | &fiyat=yavas (6 sn) | &fiyat=<yazı>. Fiyat yalnız örnektir, karar değildir.
   Abonelik senaryosu alttaki küçük pencereden seçilir; belgeyi sahte sunucu imzalar (/sahte-magaza). Sıfırlama: localStorage.removeItem('sahte.magaza') */
(function (W) {
  'use strict';
  var q = new URLSearchParams(W.location.search), ad = q.get('magaza'), YER = 'sahte.magaza', DK = 60e3, GUN = 864e5, en = W.KuyuDil && W.KuyuDil.aktif() !== 'tr';
  function oku() { try { return JSON.parse(W.localStorage.getItem(YER)) || []; } catch (e) { return []; } }
  function yaz(L) { W.localStorage.setItem(YER, JSON.stringify(L)); }
  function belge(s) { return W.KuyuOnline.ic.getir(W.KuyuOnline.ic.adres('/sahte-magaza?s=' + encodeURIComponent(JSON.stringify(s))), { method: 'GET' }).then(function (y) { if (y.kod !== 200) throw new Error('sahte sunucu ' + y.kod); return y.veri.belge; }); }
  function islem(x) { return belge(x.s).then(function (b) { return { belge: b, islem: x.s.no }; }); }
  // ad: { yazı, senaryo (şu an) } · senaryo alanları: sunucu/src/abone.js "sahte mağaza"
  var SEC = {
    tamam: ['Onayla', function (t) { return { bas: t, donem: 30 * GUN, kac: 12 }; }],
    vazgec: ['Vazgeç'],
    bekle: ['Ebeveyn onayı bekle (1 dk)', function (t) { return { bas: t, donem: 30 * GUN, kac: 12, bekle: t + DK }; }],
    iptal: ['Onayla, sonra iptal et', function (t) { return { bas: t, donem: 30 * GUN, kac: 12, iptal: t + 1 }; }],
    ek: ['Ödeme alınamadı (ek süre)', function (t) { return { bas: t - 31 * GUN, donem: 30 * GUN, kac: 1, ek: 7 * GUN, aski: 30 * GUN }; }],
    askida: ['Ödeme alınamadı (askıda)', function (t) { return { bas: t - 40 * GUN, donem: 30 * GUN, kac: 1, ek: 7 * GUN, aski: 30 * GUN }; }],
    iade: ['Onayla, 10 sn sonra iade', function (t) { return { bas: t, donem: 30 * GUN, kac: 12, iade: t + 10e3 }; }],
    kisa: ['1 dakikalık abonelik', function (t) { return { bas: t, donem: DK, kac: 1 }; }],
    sahtebelge: ['Bozuk belge (sunucu reddeder)', function (t) { return { bas: t, donem: 30 * GUN, kac: 12, urun: 'baska_urun' }; }],
    hata: ['Mağaza hatası']
  };
  function sor() { // mağazanın kendi penceresinin yerine
    if (W.KuyuSahteMagaza.sec) return Promise.resolve(W.KuyuSahteMagaza.sec); // otomatik deneme
    return new Promise(function (tamam) {
      var k = document.createElement('div'); k.id = 'sahteMagaza'; k.setAttribute('style', 'position:fixed;inset:auto 0 0 0;z-index:99999;background:#fff;color:#111;padding:14px 16px;font:15px/20px sans-serif;border-radius:14px 14px 0 0;display:grid;gap:6px');
      k.innerHTML = '<b>Sahte mağaza (yerel deneme)</b>' + Object.keys(SEC).map(function (x) { return '<button type="button" data-x="' + x + '" style="min-height:44px;border:1px solid #999;border-radius:8px;background:#f3f3f3;color:#111;font:inherit">' + SEC[x][0] + '</button>'; }).join('');
      k.addEventListener('click', function (e) { var b = e.target.closest('[data-x]'); if (!b) return; e.stopPropagation(); k.remove(); tamam(b.dataset.x); }); document.body.appendChild(k);
    });
  }
  W.KuyuSahteMagaza = { sec: null, SEC: SEC };
  W.KuyuMagaza.kopruKur({
    magaza: ad,
    fiyat: function () { var f = q.get('fiyat'), y = f && f !== 'yavas' ? f : en ? '$2.99' : '₺99,99'; return new Promise(function (t, r) { setTimeout(function () { if (f === 'yok') r(new Error('mağaza yok')); else t(y); }, f === 'yavas' ? 6000 : 250); }); },
    al: function () {
      return sor().then(function (x) {
        if (x === 'vazgec') return { tur: 'vazgecti' }; if (x === 'hata') throw new Error('sahte mağaza hatası');
        var y = { s: Object.assign({ no: ad + Date.now() }, SEC[x][1](Date.now())), bitti: false }; yaz(oku().concat(y));
        return islem(y).then(function (r) { return { tur: 'tamam', belge: r.belge, islem: r.islem }; });
      });
    },
    geriYukle: function () { return Promise.all(oku().filter(function (y) { return y.s.no.indexOf(ad) === 0; }).map(islem)); },
    bekleyen: function () { return Promise.all(oku().filter(function (y) { return !y.bitti && y.s.no.indexOf(ad) === 0; }).map(islem)); },
    bitir: function (no) { yaz(oku().map(function (y) { if (y.s.no === no) y.bitti = true; return y; })); return Promise.resolve(); }
  });
})(window);
