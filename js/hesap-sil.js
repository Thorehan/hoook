/* Hoook · web'den hesap ve veri silme (hesap-sil.html; Fable Görev 62 · 2d, v0.99.142). Oyunu açmaz; giriş ve silme js/hesap.js'te.
   İki adım: (1) uyarı ve Google ile doğrulama, (2) bulunan hesabın son onayı. Son düğmeye basılana kadar hiçbir şey silinmez. */
(function () {
  'use strict';
  var H = window.KuyuHesap, $ = function (id) { return document.getElementById(id); }, dil = 'en';
  var M = {
    tr: {
      baslik: 'Hoook! · Hesabını ve verilerini sil',
      kapali: 'Google ile bağlama henüz açık değil, bu yüzden silinecek bağlı hesap da yok. Misafir oynadıysan verini aşağıdan silebilirsin.',
      acik: 'Oyunu Google\'a bağladıysan hesabını ve sunucudaki bütün verini buradan silebilirsin. Bağlama özelliği yavaş yavaş açılıyor: oyununda hiç bağlamadıysan silinecek bağlı hesabın yoktur, misafir verin aşağıda.', sil: 'Hesabımı sil',
      uyari: 'Hesabındaki oyun kaydı, sıralama puanların, rank\'in ve yarış ödüllerin kalıcı olarak silinir. Geri alınamaz. Önce hesabın sana ait olduğunu Google ile doğrula; son onayı ondan sonra isteyeceğiz.', dogrula: 'Google ile doğrula', vazgec: 'Vazgeç',
      onay: 'Bulunan hesap: {k}. Kalıcı olarak silinsin mi? Bu geri alınamaz.', onayBos: 'Hesabın bulundu, içinde oyun kaydı yok. Kalıcı olarak silinsin mi? Bu geri alınamaz.', kayit: '{b} bölüm, {y} yıldız', kalici: 'Kalıcı olarak sil',
      siliniyor: 'Siliniyor…', bakiliyor: 'Hesabına bakılıyor…', silindi: 'Hesabın ve sunucudaki verilerin silindi.', yarim: 'Oyun verilerin silindi, hesabın kapanmadı. Bitirmek için yeniden dene.', yeniden: 'Yeniden dene',
      yok: 'Bu Google hesabı oyuna bağlı değil. Silinecek bir şey yok.', vazgecti: 'Google doğrulaması tamamlanmadı. Hiçbir şey silinmedi.', ag: 'Bağlantı kurulamadı. Hiçbir şey silinmedi. İnternetini denetleyip yeniden dene.', agSil: 'Bağlantı koptu, silme tamamlanmamış olabilir. Yeniden dene.', google: 'Google girişi tamamlanamadı. Hiçbir şey silinmedi.', oturum: 'Bu tarayıcıdaki misafir oturumu bitmiş, veriler buradan silinemiyor. Kendiliğinden silinme süreleri aşağıda.',
      mVar: 'Bu tarayıcıda misafir olarak çevrimiçi oynanmış.', mYok: 'Bu tarayıcıda çevrimiçi misafir verisi yok. Misafir verisi yalnız oynadığın tarayıcıdan silinebilir: onu bulmanın tek yolu o tarayıcıdaki rastgele kimlik.', mBagli: 'Bu tarayıcıda oyun Google\'a bağlı. Hesabını yukarıdan sil.', mSil: 'Misafir verimi sil',
      mUyari: 'Sıralama puanların, rank\'in ve yarış ödüllerin sunucudan kalıcı olarak silinir. Geri alınamaz. Bu tarayıcıdaki bölüm ilerlemen kalır.', mSilindi: 'Misafir verilerin sunucudan silindi.',
      mYarim: 'Misafir verilerin silindi, misafir kimliğin henüz kapanmadı. Bitirmek için yeniden dene.', mKimlik: 'Misafir verilerin sunucudan silindi. Boş misafir kimliğin Google\'ın giriş hizmetinde (Firebase) kaldı.', eskiGiris: 'Google doğrulamasının süresi doldu. Silmek için yeniden doğrula.'
    },
    en: {
      baslik: 'Hoook! · Delete your account and data',
      kapali: 'Linking with Google isn\'t available yet, so there is no linked account to delete. If you played as a guest, you can delete your data below.',
      acik: 'If you linked the game to Google, you can delete your account and all its server data here. Linking is being introduced gradually: if you never linked your game, you have no linked account to delete, and your guest data is below.', sil: 'Delete my account',
      uyari: 'Your saved game, leaderboard scores, rank and race rewards will be permanently deleted. This can\'t be undone. First confirm with Google that the account is yours; we ask for your final confirmation after that.', dogrula: 'Confirm with Google', vazgec: 'Cancel',
      onay: 'Account found: {k}. Delete it permanently? This can\'t be undone.', onayBos: 'Account found, with no saved game in it. Delete it permanently? This can\'t be undone.', kayit: '{b} levels, {y} stars', kalici: 'Delete permanently',
      siliniyor: 'Deleting…', bakiliyor: 'Looking up your account…', silindi: 'Your account and its server data were deleted.', yarim: 'Your game data is gone, but the account isn\'t closed yet. Try again to finish.', yeniden: 'Try again',
      yok: 'This Google account isn\'t linked to the game. There is nothing to delete.', vazgecti: 'Google confirmation wasn\'t completed. Nothing was deleted.', ag: 'No connection. Nothing was deleted. Check your internet and try again.', agSil: 'The connection dropped, so deletion may not be complete. Try again.', google: 'Google sign-in didn\'t finish. Nothing was deleted.', oturum: 'The guest session in this browser has ended, so its data can\'t be deleted from here. Automatic deletion times are listed below.',
      mVar: 'This browser has been used to play online as a guest.', mYok: 'There is no online guest data in this browser. Guest data can only be deleted from the browser you played in: the random ID stored there is the only way to find it.', mBagli: 'In this browser the game is linked to Google. Delete your account above.', mSil: 'Delete my guest data',
      mUyari: 'Your leaderboard scores, rank and race rewards will be permanently deleted from the server. This can\'t be undone. Your level progress in this browser stays.', mSilindi: 'Your guest data was deleted from the server.',
      mYarim: 'Your guest data was deleted, but your guest ID isn\'t closed yet. Try again to finish.', mKimlik: 'Your guest data was deleted from the server. Your empty guest ID remains in Google\'s sign-in service (Firebase).', eskiGiris: 'Your Google confirmation has expired. Confirm again to delete.'
    }
  };
  function t(k, v) { var s = M[dil][k]; for (var i in v || {}) s = s.replace('{' + i + '}', v[i]); return s; }
  var DUR = { hesap: null, misafir: null }; // dil değişince yeniden yazılır
  // d: { m, v (değişkenler), d: [[metin anahtarı, iş, sınıf]] }
  function yaz(kutu, d, odak) {
    DUR[kutu] = d; var K = $(kutu), p = document.createElement('p'), v = {}; for (var i in d.v || {}) v[i] = typeof d.v[i] === 'function' ? d.v[i]() : d.v[i];
    p.textContent = t(d.m, v); p.tabIndex = -1; K.textContent = ''; K.appendChild(p);
    (d.d || []).forEach(function (x) { var b = document.createElement('button'); b.type = 'button'; b.textContent = t(x[0]); b.className = x[2] || ''; b.addEventListener('click', x[1]); K.appendChild(b); });
    if (odak) p.focus();
  }
  function dilSec(d) {
    dil = d; document.documentElement.lang = d; document.title = t('baslik');
    document.querySelectorAll('[data-dil]').forEach(function (e) { e.hidden = e.dataset.dil !== d; }); document.querySelectorAll('nav.dil button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.sec === d ? 'true' : 'false'); });
    for (var k in DUR) if (DUR[k]) yaz(k, DUR[k]);
  }

  function hesapBas(odak) { yaz('hesap', H && H.ACIK && H.hal().google ? { m: 'acik', d: [['sil', hesapUyari, 'tehlike']] } : { m: 'kapali' }, odak); }
  function googleGit() { try { H.googleGit('silweb'); } catch (e) { yaz('hesap', { m: 'google', d: [['yeniden', hesapUyari]] }, true); } }
  function hesapUyari() { yaz('hesap', { m: 'uyari', d: [['dogrula', googleGit, 'tehlike'], ['vazgec', function () { hesapBas(true); }]] }, true); }
  function bak() {
    yaz('hesap', { m: 'bakiliyor' }, true);
    H.silWebBak().then(function (r) {
      if (!r) return hesapBas(true); if (r.tur === 'hesap-yok') return yaz('hesap', { m: 'yok' }, true);
      var o = r.ozet; yaz('hesap', { m: o ? 'onay' : 'onayBos', v: o ? { k: function () { return t('kayit', { b: o.bolum, y: o.yildiz }); } } : null, d: [['kalici', onayla, 'tehlike'], ['vazgec', function () { hesapBas(true); }]] }, true);
    }, function (e) { var ag = e.tur === 'ag' || e.tur === 'sunucu'; yaz('hesap', { m: ag ? 'ag' : e.tur === 'vazgecti' ? 'vazgecti' : 'google', d: [['yeniden', ag ? bak : hesapUyari]] }, true); });
  }
  function onayla() {
    yaz('hesap', { m: 'siliniyor' }, true);
    H.silWebOnay().then(function (r) { if (r.tur === 'silYarim') return yaz('hesap', { m: 'yarim', d: [['yeniden', onayla, 'tehlike']] }, true); yaz('hesap', { m: 'silindi' }, true); misafirBas(); },
      function (e) { if (e.tur === 'eski-giris') return yaz('hesap', { m: 'eskiGiris', d: [['dogrula', googleGit, 'tehlike']] }, true); yaz('hesap', { m: 'agSil', d: [['yeniden', onayla, 'tehlike']] }, true); });
  }

  function misafirBas(odak) {
    var h = H && H.ACIK ? H.hal() : { hal: 'misafir', oturum: false };
    yaz('misafir', h.hal !== 'misafir' ? { m: 'mBagli' } : h.oturum ? { m: 'mVar', d: [['mSil', misafirUyari, 'tehlike']] } : { m: 'mYok' }, odak);
  }
  function misafirUyari() { yaz('misafir', { m: 'mUyari', d: [['kalici', misafirSil, 'tehlike'], ['vazgec', function () { misafirBas(true); }]] }, true); }
  function misafirSil() {
    yaz('misafir', { m: 'siliniyor' }, true);
    H.misafirSil().then(function (r) { if (r.tur === 'misafirYarim') return yaz('misafir', { m: 'mYarim', d: [['yeniden', misafirSil, 'tehlike']] }, true); yaz('misafir', { m: r.kimlik === false ? 'mKimlik' : r.tur === 'silindi' ? 'mSilindi' : 'mYok' }, true); }, function (e) { yaz('misafir', e.tur === 'misafir-bitti' ? { m: 'oturum' } : { m: 'agSil', d: [['yeniden', misafirSil, 'tehlike']] }, true); });
  }

  var kayitli = null; try { kayitli = localStorage.getItem('kuyu.dil'); } catch (e) { /* depo kapalı */ }
  dilSec((kayitli || navigator.language || 'en').slice(0, 2).toLowerCase() === 'tr' ? 'tr' : 'en');
  document.querySelectorAll('nav.dil button').forEach(function (b) { b.addEventListener('click', function () { dilSec(b.dataset.sec); }); });
  $('islem').hidden = false; misafirBas(); if (H && H.ACIK && H.hal().geldi) bak(); else hesapBas();
})();
