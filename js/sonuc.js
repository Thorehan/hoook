// v0.99.194 (Fable Görev 96): oyun sonu kartlarının ortak dizilişi, iki görünüşte de (Fener ve Askıda takımı). ?cila=0'daki eski kart bunu kullanmaz.
// Bir bakışta üç şey: sonuç (başlık, yıldız, puan), kazanç (tek satır) ve tek ana düğme. Gerisi "Ayrıntı"da; her kartta kapalı başlar.
// Veri js/game.js'ten hazır HTML parçalarıyla gelir, burada yalnız dizilir. Hesap ve ödül yok. Test: tools/sonuc-karti-test.js, tools/binme-test.js
(function () {
  'use strict';
  var I = window.KuyuIkon, $ = function (id) { return document.getElementById(id); };
  function tx(s, v) { return window.KuyuDil ? window.KuyuDil.T(s, v) : s; }
  var SN = window.KuyuSonuc = {};
  function oge(ik, yazi, ad, cls) { return '<span role="img" aria-label="' + ad + '"' + (cls ? ' class="' + cls + '"' : '') + '>' + ik + '<b>' + yazi + '</b></span>'; }
  // Kazanç satırı: bu koşunun kasaya giren sayıları. k: { ates, altin, pp, ppIk, cubuk }; altin eksi olabilir (Ranked girişi). cubuk: sezon basamağı atlandı, sayı çubukta yazar
  SN.kazanc = function (k) {
    var S = []; k = k || {};
    if (k.ates > 0) S.push(oge(I.e('ates', 22), '+' + k.ates, tx('+{n} ateşböceği', { n: k.ates })));
    if (k.altin > 0) S.push(oge(I.svg('sikke', '', 22), '+' + k.altin, tx('+{n} altın', { n: k.altin })));
    if (k.altin < 0) S.push(oge(I.svg('sikke', '', 22), '−' + -k.altin, tx('−{n} altın', { n: -k.altin }), 'eksi'));
    if (k.pp > 0 && !k.cubuk) S.push(oge(I.al(k.ppIk || 'sezon', { boy: 22 }), tx('+{n} PP', { n: k.pp }), tx('+{n} PP', { n: k.pp })));
    return (S.length ? '<div class="s2-k">' + S.join('') + '</div>' : '') + (k.cubuk || '');
  };
  // Kısa bilgi satırları: her bilgi kendi satırında (eskiden noktalarla tek paragraftı)
  SN.notlar = function (L) { L = L.filter(Boolean); return L.length ? '<ul class="s2-not">' + L.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' : ''; };
  // Ayrıntı düğmesi ve kapalı bölümü; n: içeride bekleyen yenilik sayısı (görev, başarım); yan: düğmenin yanında duran kısa haber ("Ranked açıldı!")
  SN.ayrinti = function (L, n, yan) {
    L = L.filter(Boolean); if (!L.length) return yan || '';
    return '<div class="s2-son">' + (yan || '') + '<button type="button" class="ayr-b" aria-expanded="false" aria-controls="sonucAyr">' + tx('Ayrıntı') +
      (n > 0 ? '<i class="ayr-n" role="img" aria-label="' + tx('{n} yeni', { n: n }) + '">' + n + '</i>' : '') + '</button></div><div class="ayr" id="sonucAyr" hidden>' + L.join('') + '</div>';
  };
  SN.sonuc = function (v) {
    var h = v.hedef || {}, k = v.kaz || {}, acildi = /class="acl-satir acik"/.test(v.acilis || '');
    // Görev 97 eki: yıldız ve puanın altında kazanç ve TEK durum satırı. Sıra: bölge bitti ya da seri ödülü → tepeye kalan yol → tablodaki yerin → sıradaki hedef. Ötekiler Ayrıntı'nın başında
    var hedef = h.b || h.k ? '<p class="s2-h">' + (h.b || '') + (h.k ? '<small>' + h.k + '</small>' : '') + '</p>' : '',
      tablo = v.tablo ? '<div class="s2-tk" id="skorTablo" aria-live="polite"><button type="button" class="s2-t" id="tamTabloBtn"><span>' + tx('Skor tablosu yükleniyor…') + '</span><em>' + tx('Tablo') + ' ›</em></button></div>' : '',
      D = [v.ust, v.kaldi ? hedef : '', tablo, v.kaldi ? '' : hedef].filter(Boolean);
    return v.bas + (v.madalya ? '<div class="sonuc-izgara">' + v.madalya + '</div>' : '') + SN.kazanc(k) + (D[0] || '') + (v.alt || '') +
      SN.ayrinti(D.slice(1).concat(v.ayrinti || [], v.kisayol || '', acildi ? '' : v.acilis || ''), (k.gorev || 0) + (k.basarim || 0), acildi ? v.acilis : '') + v.dugme;
  };
  if ($('kart')) $('kart').addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.ayr-b'), a = $('sonucAyr'), k = $('katman'), d = $('kart').querySelector('.sonuc-dugmeler'); if (!b || !a) return;
    a.hidden = !a.hidden; b.setAttribute('aria-expanded', String(!a.hidden)); if (a.hidden || !d) return;
    // açılınca kart kayar: Ayrıntı düğmelerin üstünde görünene kadar, ama "Ayrıntı" düğmesi ekranda kalacak kadar
    var y = Math.min(a.getBoundingClientRect().bottom + 10 - d.getBoundingClientRect().top, b.getBoundingClientRect().top - 12);
    if (y > 0) k.scrollBy({ top: y, behavior: window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });
})();
