/* Öğretim · TASLAK (Görev 9 Aşama 1, 08/12/2026). Oyun koduna bağlı değil; yalnız taslak ekran görüntüsü için. Belge: docs/ogretim-yaklasim.md
   Yerel önizlemede konsoldan yüklenir: var s = document.createElement('script'); s.src = 'docs/ogretim/taslak.js'; document.body.appendChild(s);
   Sonra (oyun bir bölümde açıkken):
     OgretimTaslak.el('bas', 'sol' | 'sag')   adım: yalnız o yarı yanar, parmak basar, halkadan o yarıya bağ
     OgretimTaslak.el('birak', 'sol' | 'sag') adım: parmak kalkar ("Bırak")
     OgretimTaslak.el('buraya', 'sol' | 'sag', { x, y })  yanlış yere (x, y ekran px) dokunuldu: parmak doğru yarıya yönlendirir
     OgretimTaslak.kart(['ahsap']) ya da kart(['su', 'yay'])   koşu başı tanıtım kartı (tek cümle)
     OgretimTaslak.etiket('hiz', ringIndex?)  bölüm içi asılı etiket (yeni öğe ekrana ilk girince 2–3 sn)
     OgretimTaslak.dil('en') · OgretimTaslak.kapat()
   Hedef halka: KuyuEngine.aim(sim, 0.25 | 0.75). Dünya → ekran: (x·K, (y − cam)·K). */
(function () {
  var K_ = '#15112a', KREM = '#fff4dc', SOL = '#2fb3a6', SAG = '#f2b23a', GECE = '#1c1838';
  var dilKod = 'tr';
  var SOZ = {
    tr: { bas: 'Bas, basılı tut', birak: 'Bırak', buraya: 'Buraya', yeni: 'YENİ', basla: 'Başla', taslak: 'TASLAK' },
    en: { bas: 'Tap and hold', birak: 'Let go', buraya: 'Here', yeni: 'NEW', basla: 'Start', taslak: 'DRAFT' }
  };
  // Tek cümlelik kart metinleri (TR, EN). Başlıklar bugünkü kartlarla aynı.
  var KART = {
    ff: ['Ateşböceği halkası', 'Tutun ya da içinden geç: ateşböceği senin.', 'Firefly ring', 'Grab it or fly through it: the firefly is yours.'],
    hiz: ['Hız halkası', 'Tutun, varmadan bırak: yukarı fırlarsın.', 'Speed ring', 'Grab it and let go before you arrive to shoot up.'],
    ahsap: ['Ahşap', 'Kanca ahşaba saplanır: panelin olduğu yana bas.', 'Wood', 'Your hook sticks in wood: tap the panel\'s side.'],
    su: ['Su', 'Su altında bekler: düşersen yakalar.', 'Water', 'Water waits below: fall and it catches you.'],
    yay: ['Yay halkası', 'Tutun: seni okun yönüne fırlatır.', 'Spring ring', 'Grab it: it launches you along the arrow.'],
    kor: ['Kor halka', '1,5 saniye sonra söner: hemen sıradakine atıl.', 'Cinder ring', 'It burns out in 1.5 seconds: move on fast.']
  };
  var IKON = {
    ff: '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="22" fill="#e8f27c" opacity=".18"/><circle cx="32" cy="32" r="13" fill="none" stroke="#e8f27c" stroke-width="4"/><circle cx="32" cy="32" r="4" fill="#fbffd8"/></svg>',
    hiz: '<svg viewBox="0 0 64 64"><circle cx="32" cy="40" r="13" fill="none" stroke="#6fd3ff" stroke-width="4"/><path d="M24 20l8-8 8 8M24 29l8-8 8 8" fill="none" stroke="#6fd3ff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    ahsap: '<svg viewBox="0 0 64 64"><rect x="8" y="10" width="14" height="44" fill="#26312f"/><rect x="22" y="14" width="9" height="36" rx="2" fill="#a2693a" stroke="#6e4223" stroke-width="2"/><path d="M22 24h9M22 34h9M22 44h9" stroke="#6e4223" stroke-width="1.6"/><path d="M56 50L31 30" stroke="#eadfc4" stroke-width="2.5"/><circle cx="56" cy="50" r="6" fill="#f26a3a"/></svg>',
    su: '<svg viewBox="0 0 64 64"><circle cx="32" cy="18" r="7" fill="#f26a3a"/><path d="M4 40c6-5 10-5 14 0s10 5 14 0 10-5 14 0 10 5 14 0V60H4z" fill="#1c6a72"/><path d="M4 40c6-5 10-5 14 0s10 5 14 0 10-5 14 0 10 5 14 0" fill="none" stroke="#5fc3c9" stroke-width="3"/></svg>',
    yay: '<svg viewBox="0 0 64 64"><circle cx="32" cy="38" r="12" fill="none" stroke="#9be37a" stroke-width="4"/><path d="M26 54l12-3-12-3 12-3" fill="none" stroke="#9be37a" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M24 18l8-8 8 8" fill="none" stroke="#9be37a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    kor: '<svg viewBox="0 0 64 64"><circle cx="32" cy="34" r="16" fill="#ff6a3a" opacity=".18"/><circle cx="32" cy="34" r="11" fill="none" stroke="#ff6a3a" stroke-width="4"/><path d="M32 15a19 19 0 0 1 18 13" fill="none" stroke="#ffb347" stroke-width="3" stroke-linecap="round"/></svg>'
  };
  // İşaret parmağı (kalın çizgi, krem): uç (0,0) noktasında, aşağı değil yukarı bakar
  var PARMAK = '<g class="og-el"><path d="M-7 4V-26a7 7 0 0 1 14 0V2l3-1a6 6 0 0 1 7 4l1 3 2-1a6 6 0 0 1 7 4l1 4 1 0a6 6 0 0 1 6 6v14c0 13-9 22-22 22h-4c-9 0-15-5-19-12L-20 30a6 6 0 0 1 9-7l4 4z" transform="translate(0 26)" fill="' + KREM + '" stroke="' + K_ + '" stroke-width="3.2" stroke-linejoin="round"/>' +
    '<path d="M-3 -2h6" transform="translate(0 26)" stroke="rgba(21,17,42,.35)" stroke-width="2" stroke-linecap="round"/></g>';
  var CSS = [
    '.og-taslak{position:absolute;right:4px;top:calc(env(safe-area-inset-top,0px) + 64px);z-index:120;background:#ff6fa8;color:#15112a;border:2px solid #15112a;border-radius:6px;font:400 11px/1.3 "Lilita One",sans-serif;padding:1px 6px;transform:rotate(-3deg);pointer-events:none}',
    '.og-katman{position:absolute;inset:0;z-index:3;pointer-events:none;overflow:hidden}',
    '.og-katman svg.og-sv{position:absolute;left:0;top:0;width:100%;height:100%}',
    '.og-bas .og-el{animation:ogBas 1.1s ease-in-out infinite}',
    '.og-bas .og-iz{animation:ogIz 1.1s ease-in-out infinite}',
    '.og-birak .og-el{animation:ogBirak 1.2s ease-in-out infinite}',
    '.og-buraya .og-el{animation:ogSal .9s ease-in-out infinite}',
    '@keyframes ogBas{0%,100%{transform:translateY(-10px)}35%,70%{transform:translateY(0)}}',
    '@keyframes ogIz{0%,25%,100%{opacity:0}40%,70%{opacity:1}}',
    '@keyframes ogBirak{0%,30%{transform:translateY(0)}65%,100%{transform:translateY(-16px)}}',
    '@keyframes ogSal{0%,100%{transform:translateX(-6px)}50%{transform:translateX(6px)}}',
    '.og-cip{position:absolute;transform:translateX(-50%);padding:4px 10px;border:3px solid #15112a;border-radius:12px;background:#fff4dc;box-shadow:0 3px 0 #15112a;font:400 14px/1.1 "Lilita One",sans-serif;color:#15112a;white-space:nowrap}',
    /* koşu başı kartı: bugünkü tanıtım kartının kalıbı, tek cümle; iki öğede iki satır */
    '#ogKart .kart.yeni-kart{max-width:340px;gap:8px;padding:20px 16px 14px;animation:none}',
    '#ogKart h2{font-size:24px}#ogKart p{font-size:15px;max-width:28ch}',
    '#ogKart .og-satirlar{display:flex;flex-direction:column;gap:10px;width:100%}',
    '#ogKart .og-satir{display:flex;align-items:center;gap:12px;text-align:left;padding:8px 10px;border:3px solid #15112a;border-radius:14px;background:rgba(255,244,220,.07)}',
    '#ogKart .og-satir .yeni-ikon{width:56px;height:56px;flex:none;border-radius:14px}',
    '#ogKart .og-satir .yeni-ikon svg{width:44px;height:44px}',
    '#ogKart .og-satir b{display:block;font:400 18px/1.1 "Lilita One",sans-serif;color:#fff4dc}',
    '#ogKart .og-satir span{display:block;font-size:14px;line-height:1.3;margin-top:2px;opacity:.85}',
    /* bölüm içi asılı etiket: sönme hatırlatmasının dili, dünyada öğenin yanında */
    '.og-etiket{position:absolute;display:flex;flex-direction:column;align-items:center;transform-origin:50% 0;animation:ogEt 2.4s ease-in-out infinite}',
    '.og-etiket i{display:block;width:3px;height:14px;background:#efe2c4;box-shadow:1px 0 0 rgba(21,17,42,.45)}',
    '.og-etiket div{display:flex;align-items:center;gap:6px;padding:4px 10px 4px 4px;border:3px solid #15112a;border-radius:12px;background:#fff4dc;box-shadow:0 3px 0 #15112a;font:400 14px/1.1 "Lilita One",sans-serif;color:#15112a;white-space:nowrap}',
    '.og-etiket svg{width:24px;height:24px;border-radius:7px;background:#1c1838;border:2px solid #15112a}',
    '.og-etiket em{font-style:normal;font-size:10px;background:#e8f27c;border:2px solid #15112a;border-radius:6px;padding:0 4px;margin-left:2px}',
    '@keyframes ogEt{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(2deg)}}',
    '@media (prefers-reduced-motion:reduce){.og-katman *,.og-etiket{animation:none!important}}'
  ].join('\n');
  function $(id) { return document.getElementById(id); }
  function stil() { if ($('ogStil')) return; var s = document.createElement('style'); s.id = 'ogStil'; s.textContent = CSS; document.head.appendChild(s); }
  function ekran() { return $('oyunEkrani') || document.body; }
  function kapat() {
    ['ogKatman', 'ogKart', 'ogTaslakEt'].forEach(function (id) { var e = $(id); if (e) e.remove(); });
    Array.prototype.slice.call(document.querySelectorAll('.og-etiket')).forEach(function (e) { e.remove(); });
  }
  function taslakEt() { var t = document.createElement('div'); t.id = 'ogTaslakEt'; t.className = 'og-taslak'; t.textContent = SOZ[dilKod].taslak; ekran().appendChild(t); }
  function durum() { return window.KuyuDebug.state(); }
  function kutu() { var c = document.querySelector('#oyunEkrani canvas') || document.querySelector('canvas'), r = c.getBoundingClientRect(), o = ekran().getBoundingClientRect(); return { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height }; }
  function ekr(x, y) { var d = durum(), b = kutu(); return { x: b.x + x * d.K, y: b.y + (y - d.cam) * d.K }; }
  function hedef(yan) { var d = durum(); return window.KuyuEngine.aim(d.sim, yan === 'sol' ? 0.25 : 0.75); }

  // ---------- adım adım el ----------
  function el(adim, yan, dok) {
    kapat(); stil(); taslakEt();
    var b = kutu(), w = b.w, h = b.h, sol = yan === 'sol', renk = sol ? SOL : SAG;
    var x0 = b.x + (sol ? 0 : w / 2), xd = b.x + (sol ? w / 2 : 0), yb = b.y + h * 0.56, yarW = w / 2;
    var px = x0 + yarW / 2, py = b.y + h * 0.80; // parmak ucu: başparmak bölgesi
    var t = hedef(yan), hx = null;
    if (t && t.kind !== 'none') hx = ekr(t.x, t.y);
    var s = '<svg class="og-sv" viewBox="0 0 ' + (b.x * 2 + w) + ' ' + (b.y * 2 + h) + '" aria-hidden="true">';
    // öteki yarı sönük (bütün yükseklik hafif, başparmak bölgesi daha koyu)
    s += '<rect x="' + xd + '" y="' + b.y + '" width="' + yarW + '" height="' + h + '" fill="rgba(10,8,24,.30)"/>';
    s += '<rect x="' + xd + '" y="' + yb + '" width="' + yarW + '" height="' + (b.y + h - yb) + '" fill="rgba(10,8,24,.30)"/>';
    // basılacak yarı: başparmak bölgesi renkli pano
    s += '<rect x="' + (x0 + 6) + '" y="' + yb + '" width="' + (yarW - 12) + '" height="' + (b.y + h - yb - 6) + '" rx="18" fill="' + renk + '" fill-opacity=".16" stroke="' + renk + '" stroke-width="3" stroke-dasharray="8 7"/>';
    // halka → basılacak yer bağı
    if (hx && adim !== 'birak') {
      s += '<path d="M' + hx.x + ' ' + (hx.y + 16) + 'L' + px + ' ' + (py - 46) + '" stroke="' + K_ + '" stroke-width="7" stroke-linecap="round" opacity=".55"/>';
      s += '<path d="M' + hx.x + ' ' + (hx.y + 16) + 'L' + px + ' ' + (py - 46) + '" stroke="' + renk + '" stroke-width="3" stroke-linecap="round" stroke-dasharray="2 8"/>';
      s += '<circle cx="' + hx.x + '" cy="' + hx.y + '" r="17" fill="none" stroke="' + K_ + '" stroke-width="6" opacity=".55"/><circle cx="' + hx.x + '" cy="' + hx.y + '" r="17" fill="none" stroke="' + renk + '" stroke-width="3"/>';
    }
    if (adim === 'buraya' && dok) {
      // yanlış dokunuşun izi: soluk ×, izden doğru yere kavisli ok
      s += '<circle cx="' + dok.x + '" cy="' + dok.y + '" r="16" fill="rgba(255,244,220,.12)" stroke="rgba(255,244,220,.55)" stroke-width="2.5" stroke-dasharray="4 4"/>';
      s += '<path d="M' + (dok.x - 6) + ' ' + (dok.y - 6) + 'l12 12M' + (dok.x + 6) + ' ' + (dok.y - 6) + 'l-12 12" stroke="rgba(255,244,220,.75)" stroke-width="3" stroke-linecap="round"/>';
      var mx = (dok.x + px) / 2 + (sol ? 30 : -30), my = Math.max(dok.y, py - 120) + 10;
      s += '<path d="M' + dok.x + ' ' + (dok.y + 20) + 'Q' + mx + ' ' + my + ' ' + (px + (sol ? 30 : -30)) + ' ' + (py - 20) + '" fill="none" stroke="' + KREM + '" stroke-width="3" stroke-linecap="round" stroke-dasharray="3 6"/>';
    }
    // parmak ucu izi (basınca görünür)
    var izClass = adim === 'bas' ? 'og-iz' : '';
    if (adim !== 'birak') s += '<circle class="' + izClass + '" cx="' + px + '" cy="' + py + '" r="14" fill="' + renk + '" fill-opacity=".35" stroke="' + K_ + '" stroke-width="3"/>';
    else s += '<path d="M' + (px - 14) + ' ' + (py - 50) + 'v-12M' + px + ' ' + (py - 56) + 'v-14M' + (px + 14) + ' ' + (py - 50) + 'v-12" stroke="' + KREM + '" stroke-width="3" stroke-linecap="round"/>';
    s += '<g transform="translate(' + px + ' ' + py + ')"><g class="og-el-kap">' + PARMAK + '</g></g>';
    s += '</svg>';
    var k = document.createElement('div'); k.id = 'ogKatman'; k.className = 'og-katman og-' + adim; k.innerHTML = s;
    var cip = document.createElement('div'); cip.className = 'og-cip'; cip.textContent = SOZ[dilKod][adim];
    cip.style.left = px + 'px'; cip.style.top = (b.y + h - 34 - 14) + 'px';
    if (b.y + h - 48 < py + 70) cip.style.top = (py + 70) + 'px';
    k.appendChild(cip);
    ekran().appendChild(k);
    return { hedef: t, ekran: hx, parmak: { x: px, y: py } };
  }

  // ---------- koşu başı kartı ----------
  function kart(liste) {
    kapat(); stil(); taslakEt();
    var en = dilKod === 'en', S = SOZ[dilKod];
    var ic;
    if (liste.length === 1) {
      var c = KART[liste[0]];
      ic = '<div class="yeni-ikon" aria-hidden="true">' + IKON[liste[0]] + '</div><h2>' + (en ? c[2] : c[0]) + '</h2><p>' + (en ? c[3] : c[1]) + '</p>';
    } else {
      ic = '<div class="og-satirlar">' + liste.map(function (k) { var c = KART[k];
        return '<div class="og-satir"><div class="yeni-ikon" aria-hidden="true">' + IKON[k] + '</div><div><b>' + (en ? c[2] : c[0]) + '</b><span>' + (en ? c[3] : c[1]) + '</span></div></div>'; }).join('') + '</div>';
    }
    var k = document.createElement('div'); k.id = 'ogKart'; k.className = 'katman alt tanitim-katman';
    k.innerHTML = '<div class="kart yeni-kart"><span class="yeni-rozet">' + S.yeni + (liste.length > 1 ? ' · ' + liste.length : '') + '</span>' + ic +
      '<button type="button" class="ana buyuk genis">' + S.basla + '</button></div>';
    ekran().appendChild(k);
  }

  // ---------- bölüm içi asılı etiket ----------
  function etiket(tur, i) {
    kapat(); stil(); taslakEt();
    var d = durum(), en = dilKod === 'en', r = null;
    var test = { hiz: function (g) { return g.hiz; }, yay: function (g) { return g.yay != null; }, kor: function (g) { return g.kor; }, ff: function (g) { return g.ff; } }[tur];
    var vh = d.sim ? (kutu().h / d.K) : 0;
    var list = d.sim.rings.filter(function (g) { return test(g) && g.y > d.cam + 40 && g.y < d.cam + vh - 40; });
    r = list[i || 0] || d.sim.rings.filter(test)[0];
    if (!r) return null;
    var p = ekr(r.x, r.y), b = kutu(), solda = p.x > b.x + b.w / 2;
    var e = document.createElement('div'); e.className = 'og-etiket';
    e.innerHTML = '<i></i><div>' + IKON[tur] + '<span>' + (en ? KART[tur][2] : KART[tur][0]) + '</span><em>' + SOZ[dilKod].yeni + '</em></div>';
    ekran().appendChild(e);
    var ew = e.getBoundingClientRect().width;
    var lx = solda ? p.x - ew / 2 - 14 : p.x + ew / 2 + 14;
    lx = Math.max(b.x + ew / 2 + 6, Math.min(b.x + b.w - ew / 2 - 6, lx));
    e.style.left = (lx - ew / 2) + 'px'; e.style.top = (p.y + 2) + 'px';
    // ip: halkadan etikete ince bağ
    var k = document.createElement('div'); k.id = 'ogKatman'; k.className = 'og-katman';
    k.innerHTML = '<svg class="og-sv" aria-hidden="true"><path d="M' + p.x + ' ' + (p.y + 12) + 'L' + lx + ' ' + (p.y + 16) + '" stroke="#efe2c4" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="3 4"/></svg>';
    ekran().insertBefore(k, e);
    return { x: p.x, y: p.y };
  }

  window.OgretimTaslak = { el: el, kart: kart, etiket: etiket, kapat: kapat, dil: function (k) { dilKod = k; } };
})();
