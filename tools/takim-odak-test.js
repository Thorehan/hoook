// v0.99.155 (Görev 66 eki): Askıda takımının pencerelerinde odak. Gerçek index.html, takim.js ve screens.js'in pencere/yedek kodu, tools/mini-dom.js üstünde koşar.
// Kural: pencere açılınca odak görünür bir düğmede, Esc her zaman kapatır, arkası inert, kapanınca odak pencereyi açan öğede; tehlikeli son soruda odak "Vazgeç"te.
// Kullanım: node tools/takim-odak-test.js [başka bir kopyanın kökü]
'use strict';
const fs = require('fs'), path = require('path'), miniDom = require('./mini-dom'), KOK = process.argv[2] || path.join(__dirname, '..');
let bad = 0, say = 0; const ok = (c, m) => { say++; if (!c) { bad++; console.log('HATA: ' + m); } }, bek = (ms = 5) => new Promise(r => setTimeout(r, ms));
const ekran = fs.readFileSync(path.join(KOK, 'js/screens.js'), 'utf8').replace(/\r\n/g, '\n'), hesap = fs.readFileSync(path.join(KOK, 'js/hesap-ekran.js'), 'utf8').replace(/\r\n/g, '\n');
const parca = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error('parça yok: ' + a); return s.slice(i, j); };

function kur(az) {
  const M = miniDom(KOK, { gizliMi: e => e.classList.contains('tk-fazla') }), w = M.window, d = M.document, $ = id => d.getElementById(id), olay = [];
  w.KuyuGorunum = { takim: true, cila: true };
  w.KuyuGame = { save: () => ({ profile: { name: 'Deneme' } }), giris: () => ({ gun: 2, takvim: [10, 20, 30, 40, 50, 60, 70], hazir: true }), gorevler: () => [], yedekAl: () => 'KUYU1.x', yedekYukle: (k, dene) => { if (!dene) olay.push('EZDI'); return true; } };
  M.yukle('js/ikon.js'); M.yukle('js/dil.js');
  // pencere kabuğu ve yedek akışı: screens.js'in kendi satırları
  const kod = parca(ekran, '  function pencereAc(id)', '  // ---------- deneme hakkı penceresi') + parca(ekran, '  var yedekHal = null', "  $('yedekKatman').addEventListener('keydown'") + "$('yedekKapat').addEventListener('click', yedekKapat); $('yedekKatman').addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); yedekKapat(); } });" +
    parca(ekran, "  $('prAdBtn')", '\n') + parca(ekran, "  $('istatSifirla').addEventListener", '  // Yedek:');
  const P = new Function('window', 'document', 'navigator', 'location', '$', 'G', 'tx', 'toast', 'reduceMotion', 'olay', 'var sifirSor = false, CILA = true; function pencereSur(k, f) { f(); } function surBirak() {} function adHakYaz() { olay.push("hak"); } function openSettings() { olay.push("ayarlar"); $("ekProfil").hidden = true; $("ekAyarlar").hidden = false; } function openIstat() { sifirSor = false; olay.push("istat"); }' + kod + '; return { ac: pencereAc, kapat: pencereKapat, acik: pencereAcik };')
    (w, d, {}, { reload() {} }, $, Object.assign(w.KuyuGame, { istatSifirla: () => olay.push('SIFIRLANDI') }), s => s, () => {}, !!az, olay);
  w.KuyuScreens = { pencere: P };
  // hesap penceresi: hesap-ekran.js'in kendi kurulumu ve goster işlevi
  d.body.insertAdjacentHTML('beforeend', /insertAdjacentHTML\('beforeend', '(<div class="katman-ust pano" id="hesapKatman"[^\n]*)'\);/.exec(hesap)[1]);
  const goster = new Function('$', 'P', 'olay', 'var tx = function (s) { return s; }, kacis = tx, LOGO = "", hal = null, geriF = null; function satir() {} function yenileBak() { return false; }' + parca(hesap, '  function goster(ad, d)', '  function bekle(m)') +
    parca(hesap, "  $('hesapKatman').addEventListener('keydown'", '\n') + '\n' + parca(hesap, '  var KAPAT =', '\n') + '; return { goster: goster, KAPAT: KAPAT, geri: function () { geriF && geriF(); } };')($, P, olay);
  w.KuyuHesapEkran = { geri: () => goster.geri() };
  M.yukle('js/takim.js');
  const tus = (k, ek) => d.activeElement.dispatchEvent(Object.assign({ type: 'keydown', key: k, bubbles: true }, ek)), sayfa = id => d.querySelectorAll('.ekran').forEach(e => { e.hidden = e.id !== id; });
  return { w, d, $, P, olay, goster, tus, sayfa, odak: () => d.activeElement, gorunur: e => e && e !== d.body && e.offsetWidth > 0 };
}
const ad = e => e ? (e.id || e.className || e.tagName) : '-';

(async () => {
  for (const az of [false, true]) { const t = az ? ' (az hareket)' : '';
    { // her takım penceresi: açan düğme → aç → odak içeride ve görünür → arkası inert → Esc kapatır → odak döner
      for (const id of ['hakKatman', 'girisKatman', 'kutuKatman', 'altinKatman', 'sezonKatman', 'secimKatman', 'passKatman', 'videoKatman']) {
        const X = kur(az), k = X.$(id), a = X.d.querySelector('#altMenu button'); X.$('altMenu').hidden = false; X.sayfa('ekAna'); a.focus();
        const kapi = { hakKatman: 'hakKapat', girisKatman: 'girisKapat', kutuKatman: 'kutuSahne', altinKatman: 'altinTamam', sezonKatman: 'sezonKapat', secimKatman: 'secimKapat', passKatman: 'passKilitTamam', videoKatman: 'videoVazgec' }[id];
        X.$(kapi).addEventListener('click', () => X.P.kapat(id)); X.P.ac(id); await bek();
        ok(k.contains(X.odak()) && X.gorunur(X.odak()), id + t + ': açılınca odak görünür düğmede (' + ad(X.odak()) + ')');
        ok(X.$('altMenu').inert === true && X.$('ekAna').inert === true && !k.inert, id + t + ': arkası etkisiz');
        if (!k.contains(X.odak())) k.focus(); X.tus('Escape'); await bek(); ok(!X.P.acik(id), id + t + ': Esc kapatır');
        ok(X.odak() === a, id + t + ': kapanınca odak açana döner (' + ad(X.odak()) + ')'); ok(!X.$('altMenu').inert && !X.$('ekAna').inert, id + t + ': arka plan geri gelir'); } }
    { // hesap: [ana, Kapat] düzeninde ilk düğme görünmeyen "Kapat" olmasın
      const X = kur(az), a = X.$('ekAyarlar'); X.sayfa('ekAyarlar'); const s = a.querySelector('[data-tk="dil"]'); s.focus();
      X.goster.goster('hata', { bas: 'Olmadı', metin: 'x', dugme: [{ ad: 'Yeniden dene', sinif: 'ana buyuk genis', is() {} }, X.goster.KAPAT] }); await bek();
      ok(X.odak().textContent === 'Yeniden dene', 'hesap' + t + ': odak birincilde (' + ad(X.odak()) + ')'); X.tus('Escape'); await bek(); ok(!X.P.acik('hesapKatman'), 'hesap' + t + ': Esc kapatır'); ok(X.odak() === s, 'hesap' + t + ': odak satıra döner');
      X.goster.goster('bekle', { bas: 'Bir saniye', metin: 'x', ic: '<i class="hs-don"></i>', geri: null }); await bek(); ok(X.$('hesapKatman').contains(X.odak()), 'hesap bekleme' + t + ': düğme yokken odak pencerede'); }
    { // Yedek: satır → Yedek penceresi → Yükle → iç pencere; kapanınca satıra; son soruda Enter ezmez
      const X = kur(az), s = X.$('ekAyarlar').querySelector('[data-tk="yedek"]'); X.sayfa('ekAyarlar'); s.focus(); s.click(); await bek(); ok(X.P.acik('tkYedek') && X.$('tkYedek').contains(X.odak()), 'yedek' + t + ': pencere açık, odak içeride');
      X.$('yedekYukleBtn').focus(); X.$('yedekYukleBtn').click(); await bek(); ok(X.P.acik('yedekKatman') && !X.P.acik('tkYedek') && X.$('yedekKatman').contains(X.odak()), 'yedek yükle' + t + ': iç pencere, odak içeride'); ok(!X.$('yedekKatman').inert && X.$('ekAyarlar').inert, 'yedek yükle' + t + ': yalnız en üstteki etkin');
      X.$('yedekKod').value = 'KUYU1.y'; X.$('yedekTamam').click(); await bek(); ok(X.odak() === X.$('yedekKapat'), 'yedek son soru' + t + ': odak "Vazgeç"te (' + ad(X.odak()) + ')'); if (X.odak() !== X.d.body) X.odak().click(); await bek(); ok(!X.olay.includes('EZDI'), 'yedek son soru' + t + ': Enter kaydı ezmez');
      if (X.P.acik('yedekKatman')) X.$('yedekKapat').click(); await bek(); ok(X.odak() === s, 'yedek' + t + ': iki pencereden sonra odak satırda (' + ad(X.odak()) + ')'); ok(!X.$('ekAyarlar').inert, 'yedek' + t + ': arka plan geri gelir'); }
    { // Profil'deki kalem ad penceresini açar
      const X = kur(az); X.sayfa('ekProfil'); X.$('prAdBtn').focus(); X.$('prAdBtn').click(); await bek(80); ok(X.P.acik('tkAd') && X.odak() === X.$('adDegis') && !X.olay.includes('ayarlar'), 'Profil' + t + ': "Adını değiştir" ad penceresini açar');
      if (X.odak() !== X.d.body) X.tus('Escape'); await bek(); ok(X.odak() === X.$('prAdBtn'), 'Profil' + t + ': odak kaleme döner'); }
    { // tam ekran olmayan tarayıcı: satır ve açıklaması durur
      const X = kur(az); X.$('tamEkranBtn').hidden = true; X.$('tamEkranYazi').textContent = 'Paylaş menüsünden kur.'; X.w.KuyuTakim.ayar(); X.sayfa('ekAyarlar'); ok(!X.$('tkEkran').hidden, 'Tam ekran satırı' + t + ' durur'); X.$('tkEkran').querySelector('[data-bil]').click(); await bek(); ok(X.P.acik('tkBilgi') && /Paylaş/.test(X.$('tkBilgiM').textContent), 'Tam ekran' + t + ': açıklama okunur'); }
    { // istatistik sıfırlama: son soru; "Vazgeç" siler gibi davranmaz, "Sıfırla" bir kez siler
      const X = kur(az), b = X.$('istatSifirla'); X.sayfa('ekIstat'); b.focus(); b.click(); await bek(); ok(!!X.$('tkSor') && X.P.acik('tkSor') && X.odak().textContent === 'Vazgeç' && !X.olay.length, 'istatistik' + t + ': son soru, odak "Vazgeç"te');
      if (X.$('tkSor')) { X.odak().click(); await bek(); ok(!X.P.acik('tkSor') && !X.olay.length && X.odak() === b, 'istatistik' + t + ': vazgeçince değişmez'); b.click(); await bek(); X.$('tkSor').querySelector('.tk-tehlike').click(); await bek(); ok(X.olay.filter(x => x === 'SIFIRLANDI').length === 1 && !X.P.acik('tkSor'), 'istatistik' + t + ': bir kez sıfırlanır'); } }
  }
  { // hesap: geri alınamaz silmede odak "Vazgeç"te
    const X = kur(); X.sayfa('ekAyarlar'); X.goster.goster('misafirSil', { bas: 'x', metin: 'x', dugme: [{ ad: 'Sil', sinif: 'genis pano-dugme krem hs-tehlike', is() { X.olay.push('SİLİNDİ'); } }, { ad: 'Vazgeç', sinif: 'ana buyuk genis', is() {} }] }); await bek(); ok(X.odak().textContent === 'Vazgeç', 'hesap silme: odak "Vazgeç"te (' + X.odak().textContent + ')'); }
  { // kapanınca liste yeniden çizilirse odak yeni düğmeye, düğme kalmadıysa aynı kutuya
    const X = kur(), L = X.$('gorevListe'), ciz = h => { L.innerHTML = h; }; X.sayfa('ekGorevler'); ciz('<button id="girisYeni">Aç</button>'); X.$('girisYeni').focus(); X.P.ac('girisKatman'); await bek(); X.P.kapat('girisKatman'); ciz('<button id="girisYeni">Aç</button>'); await bek(); ok(X.odak() === X.$('girisYeni') && X.odak() !== X.d.body, 'yeniden çizilen satır: odak yeni düğmede (' + ad(X.odak()) + ')');
    ciz('<button data-al="0">Al</button><button data-al2="0">iki kat</button>'); L.querySelector('[data-al2]').focus(); X.P.ac('videoKatman'); await bek(); ciz('<button data-al="1">Al</button>'); X.P.kapat('videoKatman'); await bek(); ok(X.odak() === L.querySelector('button'), 'video ödülü: odak listede (' + ad(X.odak()) + ')'); }
  { // kutu penceresi kapandıktan sonra zamanlayıcısı dolarsa arka plan etkisiz kalmaz (maçta dokunuş çalışır)
    const X = kur(); X.sayfa('ekAna'); X.$('kutuTamam').hidden = true; X.P.ac('kutuKatman'); await bek(); X.P.kapat('kutuKatman'); X.$('kutuTamam').hidden = false; await bek(); ok(!X.$('ekAna').inert && !X.$('altMenu').inert, 'kutu dışarıdan kapandı: arka plan etkin'); }
  { const X = kur(); X.sayfa('ekProfil'); X.$('prAdBtn').click(); await bek(); ok(X.olay.includes('hak'), 'Profil: ad penceresinde hak ve ücret satırı yazılır'); }
  { // sezon başlığındaki çubuk: ortak çubuk kuralından öncelikli olmalı (yoksa PP yazısı alttaki satıra taşar)
    const c = fs.readFileSync(path.join(KOK, 'css/takim.css'), 'utf8'); ok(/html\.takim:is\(\*, #tk\.a\.b\) #ekPass\.ekran\.tk-sayfa \.ps-bar \{ height: auto/.test(c), 'sezon çubuğu: yükseklik kuralı ortak kuralı geçer'); }
  { // dil: ok tuşu gezer, tek durak; çift bağlama yok
    const X = kur(), s = X.$('ekAyarlar').querySelector('[data-tk="dil"]'); X.sayfa('ekAyarlar'); s.focus(); s.click(); await bek(); const L = [...X.$('tkDil').querySelectorAll('.dil-sec')]; ok(L.length > 1 && L.filter(b => b.tabIndex === 0).length === 1 && L.includes(X.odak()), 'dil: tek durak'); const n = L.indexOf(X.odak());
    if (n >= 0) { X.tus('ArrowDown'); ok(X.odak() === L[(n + 1) % L.length] && X.odak().tabIndex === 0 && L.filter(b => b.tabIndex === 0).length === 1, 'dil: aşağı ok sonrakine'); X.tus('ArrowUp'); ok(X.odak() === L[n], 'dil: yukarı ok geri'); }
    const k = X.$('tkNasil').querySelector('.tk-kay'); ok(k.getAttribute('role') === 'region' && X.$(k.getAttribute('aria-labelledby')), 'nasıl oynanır: adlı bölge'); }
  { const X = kur(), k = X.$('hakKatman'); let n = 0; X.$('hakKapat').addEventListener('click', () => { n++; X.P.kapat('hakKatman'); }); X.P.ac('hakKatman'); await bek(); X.w.KuyuTakim.donat(k); k.querySelector('.tk-kapat').remove(); X.w.KuyuTakim.donat(k); await bek(); k.focus(); k.dispatchEvent({ type: 'keydown', key: 'Escape', bubbles: true }); ok(n === 1, 'yeniden kurulan pencerede Esc bir kez kapatır (' + n + ')'); }
  console.log(bad ? bad + ' hata / ' + say : 'Tamam: takım pencerelerinde odak, ' + say + ' denetim'); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('HATA: ' + e.stack); process.exit(1); });
