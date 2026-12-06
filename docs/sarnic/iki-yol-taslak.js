// İki yol taslağı (Aşama 2, Fable onayı bekliyor). Oyuna yüklenmez; yalnız ekran görüntüsü için,
// yerel sunucuda açık oyunun konsolunda çalıştırılır:
//   fetch('docs/sarnic/iki-yol-taslak.js').then(r => r.text()).then(eval); __ikiYol('ana')
// Durumlar: 'ana' (ana ekran, iki yol açık, etkin Kuyu), 'ana-sarnic' (etkin Sarnıç),
// 'harita' (Kuyu haritası, iki sekme), 'harita-kilit' (83'ten önce: Sarnıç sekmesi kilitli + "Sarnıç'a 3 bölüm"),
// 'harita-sarnic' (Sarnıç haritası: turkuaz duvar, 167'den başlayan halkalar, dört kısım tabelası).
(function () {
  var SU = '<svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8C9 7.4 6.2 10.6 6.2 14.4a5.8 5.8 0 0 0 11.6 0C17.8 10.6 15 7.4 12 2.8z" fill="#6fe3d3" stroke="#15112a" stroke-width="2.3" stroke-linejoin="round"/><path d="M9.4 14.6a2.7 2.7 0 0 0 2.4 2.8" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></svg>';
  var KUYU = '<svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9h14v11.5H5z" fill="#b98a5a" stroke="#15112a" stroke-width="2.3" stroke-linejoin="round"/><path d="M5 13.2h14M9.6 9v4.2M14.4 13.2v4.6M9.6 17.8v2.7" stroke="#15112a" stroke-width="1.8"/><path d="M3.5 9h17M12 3.4v5.6" stroke="#15112a" stroke-width="2.3" stroke-linecap="round"/></svg>';
  var DEGIS = '<svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8.5h12.5M14 5l3.5 3.5L14 12M19 15.5H6.5M10 12l-3.5 3.5L10 19" fill="none" stroke="#15112a" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 8.5h12.5M14 5l3.5 3.5L14 12M19 15.5H6.5M10 12l-3.5 3.5L10 19" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var YILDIZ = '<svg class="ik yk-y" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.6l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z" fill="#ffe066" stroke="#15112a" stroke-width="2.4" stroke-linejoin="round"/></svg>';
  var KILIT = window.KuyuIkon && KuyuIkon.svg ? KuyuIkon.svg('kilit') : '';
  var CSS = [
    ':root { --s-su: #2fb3a6; --s-su2: #1d7f78; }',
    /* harita: kirişteki iki yol sekmesi ("Hikâye" tabelasının yerine) */
    '.yol-sec { display: flex; gap: 6px; margin: 0 0 0 2px; align-items: flex-start; }',
    '.yol-tk { position: relative; display: flex; align-items: center; gap: 5px; min-height: 44px; margin-top: 18px; padding: 4px 10px 3px 6px; border-radius: 12px; border: 3px solid var(--s-cizgi);',
    '  box-shadow: 0 4px 0 var(--s-cizgi); background: #cfc3a6; color: var(--s-cizgi); font: 400 18px/1 var(--font-afis); letter-spacing: .3px; transform-origin: 50% -18px; transform: rotate(var(--e, 1.5deg)); }',
    '.yol-tk::before { content: ""; position: absolute; left: 50%; top: -21px; width: 3px; height: 18px; margin-left: -1.5px; background: var(--s-ip); box-shadow: 1px 0 0 rgba(21,17,42,.45); }',
    '.yol-tk .ik { width: 22px; height: 22px; flex: none; }',
    '.yol-tk span { display: flex; flex-direction: column; align-items: flex-start; }',
    '.yol-tk small { display: flex; align-items: center; gap: 2px; font: 800 11px/1.15 var(--font-metin); opacity: .85; white-space: nowrap; }',
    '.yol-tk small .yk-y { width: 12px; height: 12px; }',
    '.yol-tk.etkin { margin-top: 24px; background: var(--s-krem); --e: -2deg; }',
    '.yol-tk.etkin::before { top: -27px; height: 24px; }',
    '.yol-tk.su.etkin { background: var(--s-su); color: #fff; text-shadow: 0 2px 0 rgba(21,17,42,.55); }',
    '.yol-tk.su.etkin small { opacity: 1; }',
    '.yol-tk.kilitli { background: #9c9584; color: #3b3650; }',
    '.yol-tk.kilitli .ik:first-child { filter: grayscale(1) brightness(.85); }',
    '.yol-tk .yk-kilit { position: absolute; right: -9px; top: -10px; width: 22px; height: 22px; }',
    '.yol-tk .yk-yeni { position: absolute; right: -8px; top: -9px; padding: 1px 5px; border-radius: 8px; border: 2px solid var(--s-cizgi); background: var(--s-pembe); color: #fff; font: 400 11px/14px var(--font-afis); }',
    '@media (max-width: 370px) { .yol-tk { padding-right: 8px; font-size: 17px; } .yol-tk .ik { width: 20px; height: 20px; } }',
    /* açılış yolu: Sarnıç rozeti turkuaz */
    '.acl-ik.su { background: var(--s-su); }',
    /* ana ekran: bölüm çipinin yanında küçük asılı "yol değiştir" çipi */
    '#ekAna .a-bolum.yol-iki { display: flex; flex-direction: row; align-items: flex-start; gap: 6px; position: relative; left: -29px; }',
    '#ekAna .yol-kol { display: flex; flex-direction: column; align-items: center; }',
    '#ekAna .yol-degis { position: relative; display: flex; flex-direction: column; align-items: center; gap: 1px; flex: none; width: 64px; height: auto; min-height: 50px; padding: 13px 4px 5px; border-radius: 12px;',
    '  border: 3px solid var(--s-cizgi); box-shadow: 0 3px 0 var(--s-cizgi); background: var(--s-su); color: #fff; font: 400 14px/1 var(--font-afis); text-shadow: 0 2px 0 rgba(21,17,42,.5); }',
    '#ekAna .yol-degis.kuyu { background: #c8925b; }',
    '#ekAna .yol-degis::before { content: ""; position: absolute; left: 50%; top: 4px; width: 8px; height: 8px; margin-left: -4px; border-radius: 50%; background: var(--s-cizgi); }',
    '#ekAna .yol-degis .ik { width: 18px; height: 18px; }',
    '#ekAna .yol-degis small { font: 800 10.5px/1.1 var(--font-metin); }',
    '#ekAna .yol-degis .yk-yeni { position: absolute; right: -9px; top: -9px; padding: 1px 5px; border-radius: 8px; border: 2px solid var(--s-cizgi); background: var(--s-pembe); color: #fff; font: 400 11px/14px var(--font-afis); text-shadow: none; }',
    '#ekAna .oyna-dugme.su { background: var(--s-su); }',
  ].join('\n');
  function stil() {
    if (document.getElementById('ikiYolStil')) return;
    var s = document.createElement('style'); s.id = 'ikiYolStil'; s.textContent = CSS; document.head.appendChild(s);
  }
  function sekmeler(etkin, kilit) {
    var k = document.querySelector('#ekHarita .hr-kiris'), h2 = k.querySelector('.hr-tabela, .yol-sec');
    var kuyu = '<div class="yol-tk' + (etkin === 'kuyu' ? ' etkin' : '') + '" role="tab" aria-selected="' + (etkin === 'kuyu') + '">' + KUYU + '<span>Kuyu<small>' + YILDIZ + (kilit ? '40/498' : '212/498') + '</small></span></div>';
    var sar = '<div class="yol-tk su' + (etkin === 'sarnic' ? ' etkin' : '') + (kilit ? ' kilitli' : '') + '" role="tab" aria-selected="' + (etkin === 'sarnic') + '">' + SU + '<span>Sarnıç<small>' + (kilit ? '83. bölümde' : YILDIZ + '6/120') + '</small></span>' +
      (kilit ? '<span class="yk-kilit">' + KILIT + '</span>' : '') + '</div>';
    var d = document.createElement('div'); d.className = 'yol-sec'; d.setAttribute('role', 'tablist'); d.innerHTML = kuyu + sar;
    h2.replaceWith(d); k.classList.add('iki');
    var cip = document.getElementById('hrToplam'); if (cip) cip.style.display = 'none'; // yıldız sayısı sekmelere taşındı
  }
  function haritaSarnic() {
    var hk = document.getElementById('hrKuyu'), duv = document.getElementById('hrDuvar');
    duv.style.setProperty('--hr-renk', 'linear-gradient(180deg, #123b37 0%, #16403b 40%, #1a4a44 75%, #11302c 100%)');
    duv.querySelectorAll('.acl-tabela, .ogr-isaret, .hr-btabela, .hr-bkiris, .hr-gun').forEach(function (e) { e.style.display = 'none'; });
    var halkalar = [].slice.call(duv.querySelectorAll('.hr-halka')), konum = {}, etiket = null;
    halkalar.forEach(function (b) { [].forEach.call(b.children, function (c) { if (!etiket && /Sıradaki/.test(c.textContent)) etiket = c; }); });
    halkalar.forEach(function (b) {
      var no = b.querySelector('.no'), n = +b.getAttribute('data-n');
      if (!n || !no) return;
      if (n > 40) { b.style.display = 'none'; return; }
      konum[n] = b;
      no.textContent = n + 166;
      b.className = 'hr-halka ' + (n <= 3 ? 'gecildi' : n === 4 ? 'siradaki' : 'bekliyor') + (n === 40 ? ' final' : '');
      var y = b.querySelector('.hr-yildiz'); if (y) y.style.visibility = n <= 3 ? '' : 'hidden';
    });
    if (etiket && konum[4]) konum[4].appendChild(etiket);
    duv.querySelectorAll('.hr-perde, .hr-karanlik').forEach(function (e) { e.style.display = 'none'; });
    // kısım tabelaları: Sarnıç Ağzı 167–176, Taş Kemerler 177–186, Su Kanalları 187–196, Büyük Havuz 197–206
    var KISIM = [[1, 'Sarnıç Ağzı', '167–176 · 6/30'], [11, 'Taş Kemerler', '177–186 · 0/30'], [21, 'Su Kanalları', '187–196 · 0/30'], [31, 'Büyük Havuz', '197–206 · 0/30']];
    KISIM.forEach(function (q, i) {
      var b = konum[q[0]]; if (!b) return;
      var t = parseFloat(b.style.top) + 70;
      var kr = document.createElement('div'); kr.className = 'hr-bkiris'; kr.style.top = (t - 32) + 'px'; kr.style.background = 'linear-gradient(180deg, #3f6f69, #28504b)';
      var tb = document.createElement('div'); tb.className = 'hr-btabela'; tb.style.top = t + 'px'; tb.style.setProperty('--egim', (i % 2 ? 2 : -2) + 'deg');
      if (i === 0) tb.style.background = 'var(--s-su)', tb.style.color = '#fff';
      tb.innerHTML = '<b>' + q[1] + '</b><small>' + q[2] + '</small>';
      duv.appendChild(kr); duv.appendChild(tb);
    });
    // Çıra sıradaki halkaya (170)
    var c = document.getElementById('hrCira'), s = konum[4];
    if (c && s) { c.style.left = (parseFloat(s.style.left) - 64) + 'px'; c.style.top = (parseFloat(s.style.top) - 4) + 'px'; }
    var hap = document.getElementById('hrAcl'); if (hap) hap.hidden = true;
    var tp = document.getElementById('hrToplamSayi'); if (tp) tp.textContent = '6/120';
    if (s) hk.scrollTop = parseFloat(s.style.top) - hk.clientHeight * 0.22;
    var don = document.getElementById('hrDon'); if (don) don.style.display = 'none';
  }
  function anaIki(etkin) {
    var oy = document.getElementById('dokunBtn'), alt = document.getElementById('dokunAlt'), bol = document.getElementById('dokunBolge'), aski = document.querySelector('#ekAna .a-bolum');
    if (!aski.classList.contains('yol-iki')) {
      var hap = aski.querySelector('#bolumHap'), kol = document.createElement('div'); kol.className = 'yol-kol';
      var ip = aski.querySelector('.aski-ip'), ce = aski.querySelector('.cengel');
      kol.appendChild(ip); kol.appendChild(ce); kol.appendChild(hap);
      var kol2 = document.createElement('div'); kol2.className = 'yol-kol';
      kol2.innerHTML = '<i class="aski-ip" aria-hidden="true"></i><i class="cengel" aria-hidden="true"></i><button type="button" class="yol-degis" id="yolDegis"></button>';
      aski.appendChild(kol); aski.appendChild(kol2); aski.classList.add('yol-iki');
    }
    var d = document.getElementById('yolDegis');
    if (etkin === 'kuyu') {
      oy.classList.remove('su'); alt.textContent = '92. bölüm · İkinci yolculuk'; bol.textContent = 'Taş II · 8/18';
      d.className = 'yol-degis'; d.setAttribute('aria-label', 'Yol değiştir: Sarnıç, 170. bölüm');
      d.innerHTML = DEGIS + 'Sarnıç<small>170</small><span class="yk-yeni">Yeni</span>';
    } else {
      oy.classList.add('su'); alt.textContent = '170. bölüm · Sarnıç Ağzı'; bol.textContent = 'Sarnıç Ağzı · 3/10';
      d.className = 'yol-degis kuyu'; d.setAttribute('aria-label', 'Yol değiştir: Kuyu, 92. bölüm');
      d.innerHTML = DEGIS + 'Kuyu<small>92</small>';
    }
  }
  window.__ikiYol = function (durum) {
    stil();
    if (durum === 'ana') return anaIki('kuyu');
    if (durum === 'ana-sarnic') return anaIki('sarnic');
    if (durum === 'harita') return sekmeler('kuyu', false);
    if (durum === 'harita-kilit') {
      sekmeler('kuyu', true);
      var hap = document.getElementById('hrAcl');
      if (hap) { hap.hidden = false; hap.className = 'acl-hap sari'; hap.innerHTML = '<span class="acl-ik su" aria-hidden="true">' + SU + '</span>Sarnıç\'a 3 bölüm'; }
      return;
    }
    if (durum === 'harita-sarnic') { sekmeler('sarnic', false); return haritaSarnic(); }
  };
})();
