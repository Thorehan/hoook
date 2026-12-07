/* Sönme kartı · TASLAK (Görev 8, 08/12/2026). Oyun koduna bağlı değil; yalnız taslak ekran görüntüsü için. Belge: docs/sonme-karti.md
   Yerel önizlemede konsoldan yüklenir: var s = document.createElement('script'); s.src = 'docs/sonme-karti/taslak.js'; document.body.appendChild(s);
   Sonra: SonmeTaslak.kart('bos' | 'asagi' | 'genel', 'en'?) kart, .hatir('bos') 3. sönmede kısa hatırlatma, .kapat(),
   .yazi(2 | 3) bölüm başında yeni duvar yazısını sahneye koyar (yer temsilî; asıl yer gen.js'in duvar yazısı kuralıyla). */
(function () {
  var K = '#15112a', SU = '#2f7fd0', SU2 = '#5ec8ff', KOR = '#ff7a2f', HALKA = '#e9a25a', SOL = '#2fb3a6', SAG = '#f2b23a', IP = '#efe2c4';
  function halka(x, y, renk) { return '<circle cx="' + x + '" cy="' + y + '" r="11" fill="none" stroke="' + K + '" stroke-width="8"/><circle cx="' + x + '" cy="' + y + '" r="11" fill="none" stroke="' + (renk || HALKA) + '" stroke-width="4.5"/>'; }
  function cira(x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="10" fill="' + KOR + '" stroke="' + K + '" stroke-width="3"/><circle cx="' + (x - 3) + '" cy="' + (y - 3) + '" r="3" fill="#ffd2a8"/>'; }
  function su(y) { return '<path d="M0 ' + y + 'c15-7 25-7 40 0s25 7 40 0 25-7 40 0 25 7 40 0 25-7 40 0 25 7 40 0V140H0z" fill="' + SU + '" stroke="' + K + '" stroke-width="3"/><path d="M6 ' + (y + 9) + 'h22M70 ' + (y + 13) + 'h18M150 ' + (y + 10) + 'h26" stroke="' + SU2 + '" stroke-width="3" stroke-linecap="round"/>'; }
  function tik(x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="9" fill="' + SOL + '" stroke="' + K + '" stroke-width="2.6"/><path d="M' + (x - 4) + ' ' + y + 'l3 3 5-6" fill="none" stroke="' + K + '" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function carpi(x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="9" fill="' + SAG + '" stroke="' + K + '" stroke-width="2.6"/><path d="M' + (x - 3.5) + ' ' + (y - 3.5) + 'l7 7M' + (x + 3.5) + ' ' + (y - 3.5) + 'l-7 7" stroke="' + K + '" stroke-width="2.8" stroke-linecap="round"/>'; }
  function ok(x1, y1, x2, y2, renk) { var a = Math.atan2(y2 - y1, x2 - x1), u = 7, p = function (d) { return (x2 - u * Math.cos(a + d)).toFixed(1) + ' ' + (y2 - u * Math.sin(a + d)).toFixed(1); };
    return '<path d="M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2 + 'M' + p(0.6) + 'L' + x2 + ' ' + y2 + 'L' + p(-0.6) + '" fill="none" stroke="' + (renk || '#fff4dc') + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'; }
  var ORTA = '<path d="M120 4V138" stroke="rgba(255,244,220,.22)" stroke-width="2" stroke-dasharray="5 6"/>';
  var SAHNE = {
    // boş yana bastı: sağda hedef yok, kanca gidip döner; Çıra düşer. Halka solda (doğru yan)
    bos: '<svg viewBox="0 0 240 140" aria-hidden="true">' + ORTA + su(110) + halka(66, 30) + tik(88, 16) +
      '<path d="M134 62L198 44" stroke="' + IP + '" stroke-width="2.6" stroke-dasharray="4 5" stroke-linecap="round"/>' + carpi(206, 42) +
      '<path d="M200 60c-14 10-30 12-46 8" fill="none" stroke="rgba(255,244,220,.75)" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="3 4"/>' +
      cira(124, 64) + ok(124, 80, 124, 100) + '</svg>',
    // aşağıdaki halkaya tutundu: kanca alttaki halkaya, ip Çıra'yı suya doğru çeker. Yukarıdaki halka öbür yanda (doğru yan)
    asagi: '<svg viewBox="0 0 240 140" aria-hidden="true">' + ORTA + su(116) + halka(64, 26) + tik(86, 12) + halka(190, 92) +
      '<path d="M132 60L182 86" stroke="' + IP + '" stroke-width="3" stroke-linecap="round"/>' + carpi(212, 74) +
      cira(124, 56) + ok(108, 66, 118, 92) + '</svg>',
    // genel: en yüksek tutunduğun yerin 26 m altı su; çok düşünce yetişir
    genel: '<svg viewBox="0 0 240 140" aria-hidden="true">' + su(104) + halka(70, 22) +
      '<path d="M70 34C78 52 96 66 112 80" fill="none" stroke="rgba(255,244,220,.6)" stroke-width="2.6" stroke-dasharray="3 5" stroke-linecap="round"/>' +
      cira(118, 86) + '<path d="M168 22h22M179 22V104M168 104h22" fill="none" stroke="#fff4dc" stroke-width="3" stroke-linecap="round"/>' +
      '<rect x="186" y="50" width="44" height="24" rx="8" fill="' + K + '"/><text x="208" y="67" text-anchor="middle" fill="#ffe066" font-family="Lilita One, sans-serif" font-size="15">26 m</text>' +
      '<path d="M84 22h80" stroke="rgba(255,244,220,.35)" stroke-width="2" stroke-dasharray="4 5"/></svg>'
  };
  var METIN = {
    tr: { rozet: 'SÖNDÜN', dugme: 'Tekrar dene',
      bos: ['Boş yana bastın', 'Havadayken halkanın olduğu yana bas. Boş yana basınca kanca döner, düşersin.'],
      asagi: ['Aşağıdakine tutundun', 'Havadayken yukarıdaki halkanın yanına bas. Aşağıdaki halka seni suya çeker.'],
      genel: ['Çok düştün', 'Su, tutunduğun en yüksek yerin altında bekler. Bırakınca hemen sıradakine bas.'],
      hatir: 'Havada: halkanın olduğu yana' },
    en: { rozet: 'FADED', dugme: 'Try again',
      bos: ['Empty side', 'In the air, tap the side with a ring. Tap an empty side and the hook comes back, so you fall.'],
      asagi: ['Grabbed a lower ring', 'In the air, tap the side of the ring above. A lower ring pulls you down to the water.'],
      genel: ['Fell too far', 'Water waits below your highest grab. After you let go, tap the next ring right away.'],
      hatir: 'In the air: tap the ring\'s side' }
  };
  var CSS = [
    '.sk-taslak{position:fixed;right:4px;top:calc(env(safe-area-inset-top,0px) + 64px);z-index:120;background:#ff6fa8;color:#15112a;border:2px solid #15112a;border-radius:6px;font:400 11px/1.3 "Lilita One",sans-serif;padding:1px 6px;transform:rotate(-3deg);pointer-events:none}',
    '#skKatman .sk-sahne{width:100%;max-width:280px;aspect-ratio:12/7;border-radius:16px;background:var(--s-gece,#1c1838);border:3px solid var(--s-cizgi,#15112a);overflow:hidden;box-shadow:inset 0 -3px 0 rgba(0,0,0,.25)}',
    '#skKatman .sk-sahne svg{display:block;width:100%;height:100%}',
    '#skKatman .yeni-rozet{background:#ff7a2f;color:#15112a}',
    '#skKatman .kart.yeni-kart{max-width:340px;gap:8px;padding:20px 16px 14px}',
    '#skKatman h2{font-size:24px}',
    '#skKatman p{font-size:15px;max-width:30ch}',
    /* 3. sönmede hatırlatma: oyunu durdurmayan asılı etiket (iki ip, kalın çizgi, salınım; büyüme yok) */
    '.sk-hatir{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 92px);z-index:30;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;pointer-events:none;animation:skSal 2.4s ease-in-out infinite;transform-origin:50% 0}',
    '.sk-hatir i{display:flex;gap:120px}.sk-hatir i b{display:block;width:3px;height:16px;background:#efe2c4;box-shadow:1px 0 0 rgba(21,17,42,.45)}',
    '.sk-hatir div{display:flex;align-items:center;gap:8px;padding:6px 12px 6px 6px;border:3px solid #15112a;border-radius:14px;background:#fff4dc;box-shadow:0 3px 0 #15112a;font:400 14px/1.1 "Lilita One",sans-serif;color:#15112a;white-space:nowrap}',
    '.sk-hatir svg{width:56px;height:33px;border-radius:9px;background:#1c1838;border:2px solid #15112a}',
    '@keyframes skSal{0%,100%{transform:translateX(-50%) rotate(-2deg)}50%{transform:translateX(-50%) rotate(2deg)}}',
    '@media (prefers-reduced-motion:reduce){.sk-hatir{animation:none}}'
  ].join('\n');
  function stil() { if (document.getElementById('skStil')) return; var s = document.createElement('style'); s.id = 'skStil'; s.textContent = CSS; document.head.appendChild(s);
    var e = document.createElement('div'); e.className = 'sk-taslak'; e.textContent = 'TASLAK'; document.body.appendChild(e); }
  function kapat() { ['skKatman'].forEach(function (id) { var e = document.getElementById(id); if (e) e.remove(); }); document.querySelectorAll('.sk-hatir').forEach(function (e) { e.remove(); }); }
  function kart(neden, dil) {
    stil(); kapat(); var M = METIN[dil || 'tr'], ana = document.getElementById('yeniKatman'), k = ana.cloneNode(true);
    k.id = 'skKatman'; k.hidden = false; k.querySelectorAll('[id]').forEach(function (e) { e.removeAttribute('id'); });
    k.setAttribute('aria-labelledby', 'skBaslik');
    k.querySelector('.yeni-rozet').textContent = M.rozet;
    var ik = k.querySelector('.yeni-ikon'); var sh = document.createElement('div'); sh.className = 'sk-sahne'; sh.innerHTML = SAHNE[neden]; ik.replaceWith(sh);
    var h = k.querySelector('h2'); h.id = 'skBaslik'; h.textContent = M[neden][0];
    k.querySelector('p').textContent = M[neden][1];
    k.querySelector('button').textContent = M.dugme;
    ana.parentNode.appendChild(k);
  }
  function hatir(neden, dil) {
    stil(); kapat(); var M = METIN[dil || 'tr'], e = document.createElement('div'); e.className = 'sk-hatir';
    e.innerHTML = '<i><b></b><b></b></i><div>' + SAHNE[neden || 'bos'].replace('viewBox="0 0 240 140"', 'viewBox="0 0 240 140" preserveAspectRatio="xMidYMid slice"') + '<span>' + M.hatir + '</span></div>';
    document.body.appendChild(e);
  }
  // Duvar yazısı taslağı: metni bölümün gi. düğümüyle sıradaki arasına koyar (gen.js → yazilar kuralı: hedefin karşı yanı)
  var YAZI = { 2: [4, 'Bırakınca hemen sıradakinin yanına bas.'], 3: [1, 'Çok düşersen su yetişir.'] };
  function yazi(no) {
    stil(); var st = KuyuDebug.state(), d = st.sim.def, Y = YAZI[no], r = d.route, gi = Y[0];
    var onceki = gi > 0 ? { x: r[gi - 1][1], y: r[gi - 1][2] } : { x: d.start[0], y: d.start[1] };
    var y = Math.round((onceki.y + r[gi][2]) / 2), x = r[gi][1] < 180 ? 262 : 98;
    d.yazilar = (d.yazilar || []).concat([{ x: x, y: y, m: Y[1] }]);
    return { x: x, y: y };
  }
  window.SonmeTaslak = { kart: kart, hatir: hatir, kapat: kapat, yazi: yazi };
})();
