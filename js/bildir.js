/* Hoook · sıralamadaki adı bildirme ve bu telefonda gizleme (Fable Görev 81; docs/ad-bildirme.md). v0.99.181'den beri herkese açık; ?bildir=0 kapatır: sayfaya hiçbir şey eklenmez, istek atılmaz.
   - Sıralama'da başka gerçek oyuncunun satırına dokununca pencere: "Adı bildir", "Bu oyuncuyu gizle". Kendi satırında ve yapay satırda açılmaz.
   - Satırı sunucunun verdiği kısa özet (kim) tanır; eski sunucuda kim yoktur, satır dokunulmaz. Özet her tabloda başkadır (oyuncu izlenemesin),
     o yüzden gizleme sonraki tabloda adla sürer: aynı ad yine gizlenir. Ortak ad "Tırmanıcı" yalnız özetle gizlenir.
   - Gizlenenler yalnız cihazda durur (localStorage 'hoook.gizli', en yeni 200): oyun kaydına, yedek koduna ve hesaba girmez. Gizli satıra dokununca "Adı göster".
   - Bildirim: POST /ad/bildir. Sunucuya ad gönderilmez, o kendi sıralamasından okur. Kendiliğinden gizleme yok, stüdyo bakar. */
(function (root) {
  'use strict';
  var DEPO = 'hoook.gizli', UST = 200, ORTAK = 'Tırmanıcı';
  // o: { depo (localStorage), O (KuyuOnline) }
  function olustur(o) {
    function liste() { try { var a = JSON.parse(o.depo.getItem(DEPO)); return Array.isArray(a) ? a.filter(function (x) { return x && typeof x === 'object' && /^[0-9a-f]{16}$/.test(x.k) && typeof x.a === 'string'; }) : []; } catch (e) { return []; } }
    function yaz(a) { try { if (a.length) o.depo.setItem(DEPO, JSON.stringify(a.slice(-UST))); else o.depo.removeItem(DEPO); } catch (e) {} }
    function ayni(x, kim, ad) { return x.k === kim || (!!x.a && x.a === ad); }
    function gizli(kim, ad) { return liste().some(function (x) { return ayni(x, kim, ad); }); }
    function gizle(kim, ad, acik) { var a = liste().filter(function (x) { return !ayni(x, kim, ad); }); if (acik !== false) a.push({ k: kim, a: ad === ORTAK ? '' : ad }); yaz(a); }
    // Döner: 'tamam' | 'cok' | 'olmadi' (söz hiç reddedilmez). Hesabı olmayan misafire o anda anonim hesap açılır (KuyuOnline.oturum)
    function bildir(tahta, kim, yeniden) {
      var O = o.O;
      return O.oturum().then(function (x) {
        return O.ic.getir(O.ic.adres('/ad/bildir'), { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + x.belge }, body: JSON.stringify({ tahta: tahta, kim: kim }) });
      }).then(function (y) {
        if (y.kod === 401 && !yeniden) { var s = O.ic.oturumOku(); if (s) { s.bitis = 0; O.ic.oturumYaz(s); } return bildir(tahta, kim, true); } // belge reddedildi: bir kez yenilenir
        return y.kod === 200 ? 'tamam' : y.kod === 429 ? 'cok' : 'olmadi';
      }).catch(function () { return 'olmadi'; });
    }
    return { liste: liste, gizli: gizli, gizle: gizle, bildir: bildir };
  }
  var api = { olustur: olustur, UST: UST, DEPO: DEPO };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  var ACIK = !!(root.document && root.KuyuOnline && root.KuyuScreens && !/[?&]bildir=0(&|$)/.test((root.location && root.location.search) || ''));
  root.KuyuBildir = { ACIK: ACIK }; if (!ACIK) return;

  var S = root.KuyuScreens, P = S.pencere, D = root.KuyuDil, $ = function (id) { return document.getElementById(id); }, acilan = null, sira = 0;
  var B = olustur({ depo: root.localStorage, O: root.KuyuOnline });
  function tx(s, v) { return D ? D.T(s, v) : s; }
  document.body.insertAdjacentHTML('beforeend', '<div class="katman-ust pano" id="bildirKatman" hidden role="dialog" aria-modal="true" aria-labelledby="bildirAd" aria-describedby="bildirMetin"><div class="kart">' +
    '<h2 class="pano-tabela" id="bildirAd" data-dil-yok></h2><p class="pano-bilgi" id="bildirMetin"></p>' +
    '<button type="button" class="genis pano-dugme krem" id="bildirBtn"></button><button type="button" class="ana buyuk genis" id="bildirGizle"></button><button type="button" class="metin-btn" id="bildirKapat"></button></div></div>');
  function kapat() { var b = acilan && acilan.dugme; sira++; P.kapat('bildirKatman'); acilan = null; if (b && b.isConnected) b.focus({ preventScroll: true }); }
  function ac(a) {
    var g = B.gizli(a.kim, a.ad); acilan = a; sira++;
    $('bildirAd').textContent = g ? tx('Gizlenen oyuncu') : a.ad;
    $('bildirMetin').textContent = tx(g ? 'Bu oyuncunun adını bu telefonda gizledin.' : 'Bu ad uygunsuz mu? Bildirirsen bakarız. Gizlersen ad yalnız bu telefonda görünmez.');
    $('bildirBtn').hidden = g; $('bildirBtn').disabled = false; $('bildirBtn').textContent = tx('Adı bildir');
    $('bildirGizle').textContent = tx(g ? 'Adı göster' : 'Bu oyuncuyu gizle'); $('bildirKapat').textContent = tx('Vazgeç');
    P.ac('bildirKatman'); $('bildirGizle').focus({ preventScroll: true });
  }
  $('bildirBtn').addEventListener('click', function () {
    var a = acilan, n = sira, b = this; if (!a || b.disabled) return;
    b.disabled = true; b.textContent = tx('Gönderiliyor…');
    B.bildir(a.tahta, a.kim).then(function (r) {
      if (n === sira) kapat();
      S.toast(tx(r === 'tamam' ? 'Bildirdin. Teşekkürler, bakacağız.' : r === 'cok' ? 'Bugün çok bildirim gönderdin. Yarın yine dene.' : 'Şu an bildirilemedi. Biraz sonra yine dene.'), 2800);
    });
  });
  $('bildirGizle').addEventListener('click', function () { var a = acilan; if (!a) return; B.gizle(a.kim, a.ad, !B.gizli(a.kim, a.ad)); document.querySelectorAll('#ekYarisma li.sr-bl').forEach(function (li) { if (li._ciz) li._ciz(); }); kapat(); });
  $('bildirKapat').addEventListener('click', kapat);
  $('bildirKatman').addEventListener('click', function (e) { if (e.target === this && P.acik('bildirKatman')) kapat(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && P.acik('bildirKatman')) { e.preventDefault(); e.stopPropagation(); kapat(); } }, true);

  // screens.js tabloYaz: li listeye eklenmeden önce. r: { ad, kim, yapay }
  function satir(li, r, ben, tahta) {
    if (ben || r.yapay || !/^[0-9a-f]{16}$/.test(r.kim || '')) return;
    var yer = li.querySelector('.sr-ad bdi'), ad = yer.textContent, b = document.createElement('button');
    b.type = 'button'; b.className = 'sr-bil'; b.setAttribute('data-dil-yok', ''); b.setAttribute('aria-haspopup', 'dialog');
    li.classList.add('sr-bl'); li.appendChild(b);
    li._ciz = function () { var g = B.gizli(r.kim, ad); yer.textContent = g ? tx('Gizlenen oyuncu') : ad; li.classList.toggle('sr-gizli', g); b.setAttribute('aria-label', g ? tx('Gizlenen oyuncu') : tx('{ad}: adı bildir ya da gizle', { ad: ad })); };
    li._ciz(); b.addEventListener('click', function () { ac({ kim: r.kim, ad: ad, tahta: tahta, dugme: b }); });
  }
  // Ad yazılan iki yerde tek cümlelik kural (js/takim.js formu taşıdıktan sonra)
  root.addEventListener('load', function () {
    var k = function () { var e = document.createElement('small'); e.className = 'ad-kural'; e.textContent = tx('Adın sıralamada ve maçlarda görünür. Hakaret, nefret ya da başkasının adı olmasın; uygunsuz adları gizleriz.'); return e; };
    var f = $('adForm'); if (f.classList.contains('tk-form')) $('adHak').after(k()); else f.appendChild(k());
    $('oyuncuAd').closest('label').after(k());
  });
  Object.assign(root.KuyuBildir, { satir: satir, geri: function () { if (!P.acik('bildirKatman')) return false; kapat(); return true; } });
})(typeof window !== 'undefined' ? window : this);
