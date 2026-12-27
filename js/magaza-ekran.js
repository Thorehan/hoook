/* Hoook · sezon kartı satın alma ekranları (Görev 84; İstişare 13, docs/istisare-13-pass-satin-alma.md §4). Yalnız ?abone=1: anahtar kapalıyken sayfaya hiçbir şey eklenmez.
   Yeni ekran yok: her hâl bugünkü sezon kartı penceresinde (#passKatman) görünür. Akış ve köprü js/magaza.js'te, hak kuralları js/pass.js'te.
   - gorunum(): hangi hâlde ne yazar (DOM yok; tools/magaza-ekran-test.js okur). Fiyat yalnız mağazanın verdiği yazıdır.
   - Mağaza adı yalnız abonelik bu cihazın mağazasındaysa yazılır; öbür mağazanın adı hiçbir yazıda geçmez. Web'de ad ve satın alma yok.
   - KOSUL: Kullanım koşullarının satış bölümü hazır olunca sayfanın adresi. terms.html v0.99.199'da Ayarlar'a bağlandı ama satış maddeleri yok; burası dolana kadar gerçek mağazayla satış açılmaz (sahte mağazada bağlantı "hazırlanıyor" der). */
(function (root) {
  'use strict';
  var KOSUL = null, GIZLILIK = 'privacy.html';
  var ILETI = { bekliyor: 'Ödemen onaylanınca kartın açılacak.', sonra: 'Satın alman tamam. Kartını açıyoruz…', red: 'Satın alma doğrulanamadı. Ücret alındıysa destek adresimize yaz.',
    cokCihaz: 'Bu abonelik çok fazla cihazda açıldı. Destek adresimize yaz.', geriYok: 'Bu mağaza hesabında açık bir sezon kartı yok.', magaza: 'Mağazaya ulaşılamadı.' };
  var SURER = { magaza: 'Mağaza açılıyor…', dogrula: 'Kartın açılıyor…', geri: 'Satın alman aranıyor…' };
  // h: KuyuPass.hakHal() · m: KuyuMagaza.hal() · o: { on (ön sezon), web, kendi, satis }
  // Döner: { hal, durum: [yazı, { gun: ms }] | null, uyari, fiyat, dugme: { yazi, is, kilit } | null, kosul, bag: ['geri','kosul','gizlilik','yonet'], liste }
  function gorunum(h, m, o) {
    var g = { hal: 'sat', durum: null, uyari: false, fiyat: null, dugme: null, kosul: false, bag: [], liste: true }; // liste: kartın getirdikleri; durum yazısı varken yer ona kalır
    function yaz(hal, s, gun, uyari) { g.liste = hal === 'web' || hal === 'yok'; g.hal = hal; g.durum = [s, gun ? { gun: gun } : null]; g.uyari = !!uyari; }
    var geri = m.magaza ? ['geri'] : [];
    if (h.acik) {
      if (h.durum === 'ek') { yaz('ek', 'Ödemen alınamadı. {gun} gününe kadar kartın açık.', h.bitis, true); if (o.kendi) g.dugme = { yazi: 'Aboneliği yönet', is: 'yonet' }; }
      else if (h.durum === 'iptal') yaz('iptal', 'Aboneliğin iptal edildi. Kartın {gun} gününe kadar açık.', h.bitis);
      else yaz('acik', !o.kendi ? 'Kartın açık. Aboneliğini, satın aldığın cihazdan yönetebilirsin.' : m.magaza === 'apple' ? 'Kartın açık. Aboneliğini App Store\'dan yönetebilirsin.' : 'Kartın açık. Aboneliğini Google Play\'den yönetebilirsin.');
      g.bag = (o.kendi && !g.dugme ? ['yonet'] : []).concat(geri); return kilitle();
    }
    if (h.neden === 'baglan' || h.neden === 'saat') { yaz('baglan', 'İnternete bağlanınca kartın açılır.', 0, true); g.dugme = { yazi: 'Yeniden dene', is: 'yeniden' }; g.bag = geri; return kilitle(); }
    if (h.durum === 'askida') { yaz('askida', 'Ödemen alınamadığı için kartın kapalı. Düzeltince kaldığın yerden sürer.', 0, true); if (o.kendi) g.dugme = { yazi: 'Aboneliği yönet', is: 'yonet' }; g.bag = geri; return kilitle(); }
    if (o.on) { g.hal = 'on'; return g; } // ön sezonda satılacak kart yok
    if (!m.magaza) { if (o.web) yaz('web', 'Kart telefondaki uygulamadan alınır.'); else yaz('yok', 'Sezon kartı henüz satışta değil.'); return g; }
    if (!o.satis) { yaz('yok', 'Sezon kartı henüz satışta değil.'); return g; }
    if (h.durum === 'bitti' || h.durum === 'iptal' || h.durum === 'ek') yaz('sat', 'Sezon kartının süresi doldu.');
    if (h.durum === 'iade') yaz('sat', 'Ücretin iade edildi, kartın kapandı. Aldığın ödüller sende.');
    g.bag = ['geri', 'kosul', 'gizlilik'];
    if (m.ileti) yaz('sat', ILETI[m.ileti], 0, m.ileti === 'red' || m.ileti === 'cokCihaz' || m.ileti === 'magaza');
    if (m.ileti === 'bekliyor') { g.hal = 'bekliyor'; return kilitle(); } // ikinci kez para alınmasın
    if (m.ileti === 'sonra') { g.hal = 'sonra'; g.dugme = { yazi: 'Yeniden dene', is: 'yeniden' }; return kilitle(); }
    g.kosul = true;
    if (m.fiyat === 'var') { g.fiyat = m.fiyatYazi; g.dugme = { yazi: 'Abone ol', is: 'al' }; }
    else if (m.fiyat === 'hata') { yaz('sat', ILETI.magaza, 0, true); g.dugme = { yazi: 'Yeniden dene', is: 'fiyat' }; }
    else g.dugme = { yazi: 'Fiyat alınıyor…', is: null, kilit: true };
    return kilitle();
    function kilitle() { if (m.is) { if (m.is !== 'magaza') g.durum = null; g.dugme = { yazi: SURER[m.is], is: null, kilit: true }; } return g; }
  }
  var api = { gorunum: gorunum, ILETI: ILETI, SURER: SURER };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  var M = root.KuyuMagaza, S = root.KuyuScreens, P = S && S.pencere, G = root.KuyuGame, PS = root.KuyuPass, IK = root.KuyuIkon;
  if (!M || !M.ACIK || !P || !G || !G.passVar) return;
  var D = root.KuyuDil, $ = function (id) { return document.getElementById(id); }, KATMAN = $('passKatman'), PAKET = !!(root.KuyuPaket && root.KuyuPaket.yerel), acildi = false, sonHal = null;
  function tx(s, v) { return D ? D.T(s, v) : s.replace(/\{(\w+)\}/g, function (t, k) { return v && k in v ? v[k] : t; }); }
  function gunYaz(t, kisa) { return new Date(t).toLocaleDateString(D && D.aktif() !== 'tr' ? 'en-US' : 'tr-TR', { day: 'numeric', month: kisa ? 'short' : 'long' }); }
  function yazi(a) { return a ? tx(a[0], a[1] ? { gun: gunYaz(a[1].gun) } : undefined) : ''; }
  function ac(url) { var a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove(); } // pakette js/paket.js dış bağlantıyı tarayıcıda açar

  // ---------- pencere ----------
  $('passKilitAl').hidden = true;
  $('passKilitListe').insertAdjacentHTML('afterend', '<div class="ab" id="abone"><p class="ab-durum" id="abDurum" role="status" aria-live="polite"></p><p class="ab-fiyat" id="abFiyat" data-dil-yok></p>' +
    '<button type="button" class="ana buyuk genis" id="abDugme"></button><p class="ab-kosul" id="abKosul"></p><div class="ab-bag" id="abBag"></div></div>');
  $('abKosul').textContent = tx('Her ay kendiliğinden yenilenir. İstediğin an mağazadan iptal edebilirsin.') + ' ' + tx('Sezon ayın son günü biter, aboneliğin aldığın günden sayılır.');
  var BAG = { geri: 'Satın almayı geri yükle', kosul: 'Kullanım koşulları', gizlilik: 'Gizlilik', yonet: 'Aboneliği yönet', oteki: 'Kartını öbür cihazlarında da kullan' };
  function bak() { return gorunum(PS.hakHal(), M.hal(), { on: G.passDurum().onSezon, web: !PAKET, kendi: M.kendi(), satis: !!KOSUL || !PAKET }); }
  function misafirMi() { var H = root.KuyuHesap, d = H && H.ACIK && root.KuyuHesapEkran ? H.hal() : null; return !!d && d.hal === 'misafir' && !!d.google; }
  function ciz() {
    var g = bak(), d = G.passDurum(), t = $('passKilitTamam'), b = $('abDugme');
    if (acildi && !PS.hakHal().acik) acildi = false;
    if (acildi) g = { hal: 'acildi', durum: d.hazir ? [d.hazir === 1 ? '1 ödül hazır' : '{n} ödül hazır', null] : null, dugme: { yazi: 'Ödüllerini gör', is: 'seri' }, bag: misafirMi() ? ['oteki'] : [], liste: false };
    KATMAN.dataset.abone = g.hal; KATMAN.classList.toggle('ab-kapali', !(g.dugme && !g.dugme.kilit)); // tek birincil: satın alma düğmesi varken "Tamam" ikincildir
    $('passKilitBaslik').textContent = tx(acildi ? 'Sezon kartın açık' : 'Sezon kartı');
    $('passKilitMetin').hidden = g.hal !== 'on' && g.hal !== 'web' && g.hal !== 'yok'; $('passKilitListe').hidden = !g.liste; $('passKilitIzgara').hidden = g.hal === 'acildi';
    $('abDurum').textContent = acildi && d.hazir ? tx(g.durum[0], { n: d.hazir }) : yazi(g.durum); $('abDurum').hidden = !g.durum; $('abDurum').classList.toggle('uyari', !!g.uyari);
    $('abFiyat').textContent = g.fiyat ? tx('{fiyat} / ay', { fiyat: g.fiyat }) : ''; $('abFiyat').hidden = !g.fiyat; $('abKosul').hidden = !g.kosul;
    var odakta = document.activeElement === b; b.hidden = !g.dugme; b.textContent = g.dugme ? tx(g.dugme.yazi) : ''; b.dataset.is = g.dugme && g.dugme.is || ''; b.setAttribute('aria-disabled', g.dugme && g.dugme.kilit ? 'true' : 'false'); // disabled değil: ekran okuyucu ve odak düğmede kalsın
    if (odakta && b.hidden) t.focus({ preventScroll: true });
    t.textContent = tx(g.dugme ? 'Kapat' : 'Tamam'); t.className = g.dugme ? 'metin-btn' : 'ana buyuk genis';
    $('abBag').innerHTML = g.bag.map(function (x) { var u = x === 'gizlilik' ? GIZLILIK : x === 'kosul' ? KOSUL : null, s = tx(BAG[x]); return u ? '<a class="tk-disi" href="' + u + '" target="_blank" rel="noopener">' + s + '</a>' : '<button type="button" class="tk-disi" data-bag="' + x + '">' + s + '</button>'; }).join('');
    $('abBag').hidden = !g.bag.length; $('abone').hidden = !(g.durum || g.dugme || g.bag.length);
    sonHal = g.hal; return g;
  }
  function yenile() { if (!P.acik('passKatman')) return; ciz(); P.ac('passKatman'); } // açık pencerede ac yalnız ?takim=1 düğme şeridini yeniden dizer
  // screens.js passKilitAc, pencere açılmadan hemen önce
  function hazirla() { acildi = false; M.iletiSil(); var g = ciz(); if (g.kosul && M.hal().fiyat !== 'var') M.fiyatAl(); }
  function odak() { var b = $('abDugme'); (b.hidden ? $('passKilitTamam') : b).focus({ preventScroll: true }); }
  function kartAc() { acildi = true; if (P.acik('passKatman')) { yenile(); odak(); if (G.sfx && G.sfx.firefly) G.sfx.firefly(); } else { acildi = false; if (S.simdiki() !== 'oyun') S.toast(tx('Sezon kartın açık'), 2400); } }
  M.dinle = function (olay) { if (olay === 'acik') kartAc(); else yenile(); satir(); };
  var IS = {
    al: function () { M.al(); }, yeniden: function () { M.yeniden(); }, fiyat: function () { M.fiyatAl(); }, geri: function () { M.geriYukle().then(function (r) { if (r === null && PS.hakHal().acik) S.toast(tx(ILETI[M.hal().ileti] || ILETI.magaza), 2800); }); },
    yonet: function () { var u = M.yonet(); if (u) ac(u); }, kosul: function () { S.toast(tx('Bu sayfa hazırlanıyor.'), 2000); },
    seri: function () { P.kapat('passKatman'); S.passSayfa(); }, oteki: function () { P.kapat('passKatman'); root.KuyuHesapEkran.ac(); } };
  $('abDugme').addEventListener('click', function () { var i = IS[this.dataset.is]; if (i && this.getAttribute('aria-disabled') !== 'true') i(); });
  $('abBag').addEventListener('click', function (e) { var b = e.target.closest('[data-bag]'); if (b && !M.hal().is) IS[b.dataset.bag](); });

  // ---------- sezon şeridi ve ana ekran (E1, E5): koşuda hiçbir yazı çıkmaz ----------
  function sorun(h) { return h.durum === 'ek' && h.acik ? ['Ödemen alınamadı. {gun} gününe kadar kartın açık.', { gun: h.bitis }] : h.durum === 'askida' ? ['Ödemen alınamadığı için kartın kapalı. Düzeltince kaldığın yerden sürer.', null] : h.neden === 'baglan' || h.neden === 'saat' ? ['İnternete bağlanınca kartın açılır.', null] : null; }
  function serit(d) { // screens.js renderPass
    var h = PS.hakHal(), u = sorun(h), b = $('passSutunP');
    if (h.acik && !d.onSezon) { b.innerHTML = IK.svg('tik', '', 18) + '<span class="ab-ad">' + tx('Sezon kartı') + '<small>' + gunYaz(h.bitis, true) + '</small></span>'; b.classList.add('ab-acik'); b.setAttribute('aria-label', tx('Sezon kartın açık') + ', ' + gunYaz(h.bitis)); }
    if (u) $('passIc').querySelector('.ps-sutun').insertAdjacentHTML('beforebegin', '<button type="button" class="ab-uyari" id="abUyari">' + IK.al('bilgi') + '<span>' + yazi(u) + '</span></button>');
  }
  $('passIc').addEventListener('click', function (e) { if (e.target.closest('#abUyari')) S.passKart(); });
  function ana(rozet) { if (sorun(PS.hakHal()) && PS.hakHal().neden !== 'baglan' && PS.hakHal().neden !== 'saat') { rozet.hidden = false; rozet.textContent = tx('Ödeme sorunu'); } } // screens.js anaPassYaz

  // ---------- Ayarlar satırı (E4) ----------
  $('hesapYazi').closest('.ayar-satir').insertAdjacentHTML('afterend', '<div class="ayar-satir g-kart" id="aboneSatir"><div><b>' + tx('Sezon kartı') + '</b><span id="aboneYazi"></span></div><button type="button" class="dil-btn" id="aboneBtn"></button></div>');
  $('aboneBtn').addEventListener('click', function () { S.passKart(); });
  function satir() {
    var h = PS.hakHal(), a = $('aboneSatir'); a.hidden = !M.hal().magaza && h.durum === 'yok'; // web'de kartı olmayana satır çıkmaz; uygulamada geri yükleme hep bulunur
    $('aboneYazi').textContent = h.durum === 'ek' && h.acik || h.durum === 'askida' ? tx('Ödeme sorunu') : h.acik ? tx(h.durum === 'iptal' ? 'Açık · {gun} günü biter' : 'Açık · {gun} günü yenilenir', { gun: gunYaz(h.bitis) }) : tx('Kapalı');
    $('aboneBtn').textContent = tx(h.acik || h.durum === 'askida' ? 'Yönet' : 'Bak');
  }
  satir();
  root.KuyuMagazaEkran = { hazirla: hazirla, odak: odak, serit: serit, ana: ana, satir: satir, hal: function () { return sonHal; }, yonet: IS.yonet };
})(typeof window !== 'undefined' ? window : this);
