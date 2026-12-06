/* Açılış yolu · TASLAK (İstişare 11, 06/12/2026). Oyun koduna bağlı değil; yalnız taslak ekran görüntüsü için.
   Yerel önizlemede konsoldan yüklenir: var s = document.createElement('script'); s.src = 'docs/istisare-11/acilis-yolu-taslak.js'; document.body.appendChild(s);
   Sonra oyunu ilgili duruma getirip: AcilisTaslak.harita(3), .sayfa(), .sonuc(9), .kilitKart(27, 36), .an(). Belge: docs/istisare-11-acilis-yolu.md */
(function () {
  var KILIT = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.6" fill="#fff4dc" stroke="#15112a" stroke-width="2.4"/><path d="M8.2 10.5V8a3.8 3.8 0 0 1 7.6 0v2.5" fill="none" stroke="#15112a" stroke-width="2.4"/></svg>';
  var SIKKE = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="#ffcf3f" stroke="#15112a" stroke-width="2.4"/><circle cx="12" cy="12" r="5.2" fill="none" stroke="#c48e16" stroke-width="1.8"/></svg>';
  var CSS = [
    '.ty-taslak{position:fixed;left:2px;bottom:100px;z-index:99;background:#ff6fa8;color:#15112a;border:2px solid #15112a;border-radius:6px;font:400 11px/1.3 "Lilita One",sans-serif;padding:1px 6px;transform:rotate(3deg);pointer-events:none}',
    /* a) haritada asılı kilitli tabela */
    '.ty-tabela{position:absolute;z-index:3;width:92px;margin-left:-46px;transform-origin:50% -22px;transform:rotate(var(--e,-3deg));pointer-events:none}',
    '.ty-tabela::before{content:"";position:absolute;left:50%;top:-22px;width:3px;height:20px;margin-left:-1.5px;background:#efe2c4}',
    '.ty-tabela::after{content:"";position:absolute;left:50%;top:-27px;width:9px;height:9px;margin-left:-4.5px;border-radius:50%;background:#8a7f6a;border:2px solid #15112a}',
    '.ty-tk{border:3px solid #15112a;box-shadow:0 4px 0 #15112a;border-radius:12px;background:#f0483e;color:#fff;text-align:center;padding:5px 4px 5px;font:400 14px/1.1 "Lilita One",sans-serif}',
    '.ty-tabela.kilitli .ty-tk{filter:grayscale(1) brightness(.78)}',
    '.ty-tk .vs{display:inline-block;background:#fff;color:#f0483e;border:2px solid #15112a;border-radius:6px;font-size:12px;line-height:15px;padding:0 4px;margin-bottom:2px}',
    '.ty-tk small{display:flex;align-items:center;justify-content:center;gap:3px;font:800 11px/1.2 Nunito,system-ui,sans-serif;opacity:.95;margin-top:2px;white-space:nowrap}',
    '.ty-tk small svg{width:13px;height:13px}',
    /* b) haritada küçük "sıradaki açılış" hapı */
    '.ty-hap{position:fixed;left:50%;transform:translateX(-50%) rotate(-1.5deg);z-index:60;display:flex;align-items:center;gap:6px;white-space:nowrap;background:#2a2350;color:#fff4dc;border:3px solid #15112a;box-shadow:0 3px 0 #15112a;border-radius:16px;padding:3px 10px 3px 4px;font:400 13px/1.2 "Lilita One",sans-serif;pointer-events:none}',
    '.ty-hap .vs{background:#f0483e;color:#fff;border:2px solid #15112a;border-radius:7px;font-size:11px;line-height:14px;padding:0 4px}',
    '.ty-hap.sari{background:#ffe066;color:#15112a}',
    /* b) sonuç kartında tek satır */
    '.ty-satir{display:flex;align-items:center;gap:8px;margin:8px auto 10px;padding:6px 10px 6px 6px;width:fit-content;max-width:100%;border:3px solid #15112a;border-radius:12px;background:#2a2350;color:#fff4dc;box-shadow:0 3px 0 #15112a;font:400 15px/1.2 "Lilita One",sans-serif}',
    '.ty-satir .vs{background:#f0483e;color:#fff;border:2px solid #15112a;border-radius:7px;font-size:12px;line-height:16px;padding:0 5px}',
    '.ty-satir small{font:800 12px Nunito,system-ui,sans-serif;color:#b9b2dc}',
    '.ty-satir.sari{background:#ffe066;color:#15112a}.ty-satir.sari small{color:#5a4a10}',
    /* c) kilitli Ranked kartında ilerleme çubuğu */
    '.ty-cubuk{display:block;margin:5px auto 0;width:84%;height:9px;border-radius:5px;border:2px solid #15112a;background:#1c1838;overflow:hidden}',
    '.ty-cubuk i{display:block;height:100%;background:#ffe066}',
    '.ty-oran{display:block;font:400 13px/1.2 "Lilita One",sans-serif;margin-top:3px}',
    /* d) bölüm sayfasında hap */
    '.ty-sayfa-hap{display:flex;align-items:center;gap:8px;margin:6px auto 2px;width:fit-content;padding:5px 12px 5px 6px;border:3px solid #15112a;border-radius:14px;background:#ffe066;color:#15112a;box-shadow:0 3px 0 #15112a;font:400 14px/1.2 "Lilita One",sans-serif;transform:rotate(-1deg)}',
    '.ty-sayfa-hap .vs{background:#f0483e;color:#fff;border:2px solid #15112a;border-radius:7px;font-size:12px;line-height:16px;padding:0 5px}',
    /* e) açılış anı: uçan sikkeler, parlayan etiket */
    '.ty-sikke{position:fixed;z-index:60;width:24px;height:24px;margin:-12px 0 0 -12px;pointer-events:none;filter:drop-shadow(0 2px 0 #15112a)}',
    '.ty-iz{position:fixed;z-index:59;pointer-events:none}',
    '.ty-parla{outline:4px solid #ffe066;outline-offset:3px;border-radius:14px}',
    '.ty-not{position:fixed;z-index:61;background:#fff4dc;color:#15112a;border:2px solid #15112a;border-radius:8px;font:800 11px/1.25 Nunito,system-ui,sans-serif;padding:3px 7px;pointer-events:none;box-shadow:0 2px 0 #15112a}'
  ].join('\n');
  function $(id) { return document.getElementById(id); }
  function stil() { var s = $('tyStil'); if (!s) { s = document.createElement('style'); s.id = 'tyStil'; document.head.appendChild(s); } s.textContent = CSS; }
  function el(html, ana) { var d = document.createElement('div'); d.innerHTML = html; var e = d.firstChild; (ana || document.body).appendChild(e); return e; }
  function temizle() { document.querySelectorAll('.ty-tabela,.ty-hap,.ty-satir,.ty-cubuk,.ty-oran,.ty-sayfa-hap,.ty-sikke,.ty-iz,.ty-not,.ty-taslak').forEach(function (e) { e.remove(); }); document.querySelectorAll('.ty-parla').forEach(function (e) { e.classList.remove('ty-parla'); }); }
  function damga() { el('<span class="ty-taslak">taslak</span>'); }
  function kalanYazi(k) { return 'Ranked\'e ' + k + ' bölüm'; }

  // a + b: haritada açılış halkasının yanında asılı kilitli tabela ve üstte küçük hap (kalan ≤ 3: sarı)
  function harita(kalan, n) {
    stil(); temizle(); damga(); n = n || 36;
    var r = document.querySelector('.hr-halka[data-n="' + n + '"]'), duvar = $('hrDuvar');
    if (r) {
      var dr = duvar.getBoundingClientRect(), rr = r.getBoundingClientRect(), cx = rr.left + rr.width / 2 - dr.left, cy = rr.top + rr.height / 2 - dr.top;
      var sag = cx < dr.width / 2, x = cx + (sag ? 1 : -1) * (rr.width / 2 + 56);
      el('<div class="ty-tabela kilitli" style="left:' + x + 'px;top:' + (cy - 30) + 'px;--e:' + (sag ? 3 : -3) + 'deg"><div class="ty-tk"><span class="vs">VS</span><br>Ranked<small>' + KILIT + n + '. bölüm</small></div></div>', duvar);
    }
    var ust = document.querySelector('.hr-kiris').getBoundingClientRect().bottom;
    el('<div class="ty-hap' + (kalan <= 3 ? ' sari' : '') + '" style="top:' + (ust + 8) + 'px"><span class="vs">VS</span>' + kalanYazi(kalan) + '</div>');
  }
  // d: açılış bölümünün sayfasında hap
  function sayfa() {
    stil(); temizle(); damga();
    var u = document.querySelector('#hrSayfa .hr-s-ust');
    if (u) u.insertAdjacentHTML('afterend', '<div class="ty-sayfa-hap"><span class="vs">VS</span>Bu bölümü geçince Ranked açılır</div>');
  }
  // b: Hikâye sonuç kartında tek satır (sıradaki ana dek)
  function sonuc(kalan) {
    stil(); temizle(); damga();
    var b = $('sonrakiBtn');
    if (b) b.insertAdjacentHTML('beforebegin', '<div class="ty-satir' + (kalan <= 3 ? ' sari' : '') + '"><span class="vs">VS</span>' + kalanYazi(kalan) + ' kaldı<small>· 36. bölüm</small></div>');
  }
  // c: Kapışma alt sayfasında kilitli Ranked kartı: ilerleme çubuğu + dokununca bildirim
  function kilitKart(gecilen, n) {
    stil(); temizle(); damga();
    var a = $('kapRankedAlt');
    if (a) { a.innerHTML = KILIT + n + '. bölümde açılır'; a.insertAdjacentHTML('afterend', '<span class="ty-cubuk"><i style="width:' + Math.round(gecilen / n * 100) + '%"></i></span><span class="ty-oran">' + gecilen + '/' + n + '</span>'); }
    var kb = $('kapRankedBtn'); if (kb) kb.click(); // gerçek kilit bildirimi (bugünkü metin: "Ranked 36. bölümü geçince açılır · N bölüm kaldı")
  }
  // e: ana ekrana dönüş: Kapışma etiketi parlar ve salınır, hediye sikkeleri altın hapına uçar (durağan karede iz olarak)
  function an() {
    stil(); temizle(); damga();
    var k = $('kapismaBtn'), h = $('altinBtn');
    if (!k || !h) return;
    k.classList.add('ty-parla');
    var kr = k.getBoundingClientRect(), hr = h.getBoundingClientRect();
    var x0 = window.innerWidth / 2, y0 = window.innerHeight * 0.52, x1 = hr.left + 18, y1 = hr.top + hr.height / 2, cx = (x0 + x1) / 2 + 60, cy = Math.min(y0, y1) + 40;
    var W = window.innerWidth, H = window.innerHeight;
    el('<svg class="ty-iz" width="' + W + '" height="' + H + '" style="left:0;top:0"><path d="M' + x0 + ' ' + y0 + ' Q' + cx + ' ' + cy + ' ' + x1 + ' ' + y1 + '" fill="none" stroke="#ffe066" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round" opacity=".8"/></svg>');
    [0.25, 0.45, 0.62, 0.78, 0.9].forEach(function (t) {
      var x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1, y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y1;
      el('<span class="ty-sikke" style="left:' + x + 'px;top:' + y + 'px">' + SIKKE + '</span>');
    });
    el('<span class="ty-not" style="left:' + Math.max(6, kr.left - 128) + 'px;top:' + (kr.bottom + 10) + 'px">renklenir + salınır,<br>ses + titreşim</span>');
    el('<span class="ty-not" style="left:' + Math.max(6, hr.left - 10) + 'px;top:' + (hr.bottom + 8) + 'px">+30 hapa uçar</span>');
  }
  // Öğretici bölüm işareti (Fable 06/12: onaya ayrı taslak): sıradaki öğretici halkanın yanında küçük renkli askı,
  // yeni halkanın simgesi + "Yeni"; ad yok; yalnız en yakın bir tanesi; perdenin altındaysa görünür. Yer kuralı açılış
  // tabelasıyla aynı (komşu halkaların olmadığı yan).
  var OG_IK = {
    su: '<svg viewBox="0 0 24 24"><path d="M12 3.5v8M8.5 8.5L12 12l3.5-3.5" fill="none" stroke="#15112a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M2.5 16c2.4-2.2 4.4-2.2 6.3 0s4.4 2.2 6.3 0 4.4-2.2 6.4 0V21.5h-19z" fill="#5ec8ff" stroke="#15112a" stroke-width="2.2" stroke-linejoin="round"/></svg>',
    gecit: '<svg viewBox="0 0 24 24"><circle cx="8" cy="15" r="5.2" fill="none" stroke="#15112a" stroke-width="4.6"/><circle cx="8" cy="15" r="5.2" fill="none" stroke="#9b6bff" stroke-width="2.4"/><circle cx="16" cy="8" r="5.2" fill="none" stroke="#15112a" stroke-width="4.6"/><circle cx="16" cy="8" r="5.2" fill="none" stroke="#9b6bff" stroke-width="2.4"/></svg>',
    hiz: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="none" stroke="#15112a" stroke-width="5"/><circle cx="12" cy="12" r="8" fill="none" stroke="#5ec8ff" stroke-width="2.6"/><path d="M8.5 12.5L12 9l3.5 3.5M8.5 16L12 12.5l3.5 3.5" fill="none" stroke="#15112a" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    sarkac: '<svg viewBox="0 0 24 24"><path d="M12 2.5L16 15" stroke="#15112a" stroke-width="2.4" stroke-linecap="round"/><circle cx="16.5" cy="17" r="4.6" fill="none" stroke="#15112a" stroke-width="4.6"/><circle cx="16.5" cy="17" r="4.6" fill="none" stroke="#ff7a2f" stroke-width="2.4"/><circle cx="12" cy="2.8" r="1.8" fill="#15112a"/></svg>'
  };
  var YENI = '<svg viewBox="0 0 24 24"><path d="M12 2.5c.7 4.6 2.6 6.6 7.4 7.4-4.8.8-6.7 2.8-7.4 7.4-.7-4.6-2.6-6.6-7.4-7.4 4.8-.8 6.7-2.8 7.4-7.4z" fill="#ffe066" stroke="#15112a" stroke-width="2" stroke-linejoin="round"/></svg>';
  var OG_CSS = [
    '.ty-og{position:absolute;z-index:3;width:62px;margin-left:-31px;transform-origin:50% -18px;transform:rotate(var(--e,-3deg));pointer-events:none}',
    '.ty-og::before{content:"";position:absolute;left:50%;top:-18px;width:3px;height:16px;margin-left:-1.5px;background:#efe2c4}',
    '.ty-og::after{content:"";position:absolute;left:50%;top:-23px;width:8px;height:8px;margin-left:-4px;border-radius:50%;background:#8a7f6a;border:2px solid #15112a}',
    '.ty-og-k{display:flex;flex-direction:column;align-items:center;gap:1px;border:3px solid #15112a;box-shadow:0 3px 0 #15112a;border-radius:11px;background:#ffe066;color:#15112a;padding:4px 3px 3px;font:400 13px/1 "Lilita One",sans-serif}',
    '.ty-og-k > svg{width:26px;height:26px}',
    '.ty-og-k b{display:flex;align-items:center;gap:2px;font-weight:400}.ty-og-k b svg{width:12px;height:12px}'
  ].join('\n');
  function ogretici(n, tur) {
    stil(); var s = $('tyStil'); if (s.textContent.indexOf('.ty-og{') < 0) s.textContent += '\n' + OG_CSS;
    document.querySelectorAll('.ty-og,.ty-taslak').forEach(function (e) { e.remove(); }); damga();
    var duvar = $('hrDuvar'), dr = duvar.getBoundingClientRect(), W = dr.width;
    function mer(k) { var r = document.querySelector('.hr-halka[data-n="' + k + '"]'); if (!r) return null; var b = r.getBoundingClientRect(); return { x: b.left + b.width / 2 - dr.left, y: b.top + b.height / 2 - dr.top, r: b.width / 2 }; }
    var k = mer(n); if (!k) return;
    var kom = [mer(n - 1), mer(n + 1)].filter(Boolean), ort = kom.length ? kom.reduce(function (t, q) { return t + q.x; }, 0) / kom.length : W / 2;
    var sag = Math.abs(k.x - ort) < 8 ? k.x < W / 2 : k.x > ort, x = k.x + (sag ? 1 : -1) * (k.r + 44);
    if (x < 36 || x > W - 36) { sag = !sag; x = k.x + (sag ? 1 : -1) * (k.r + 44); }
    // aynı halkada açılış tabelası varsa (ör. 10: Hız Halkası + Günlük/Haftalık) işaret öbür yana geçer
    var tab = [].slice.call(duvar.querySelectorAll('.acl-tabela')).filter(function (t) { return Math.abs(parseFloat(t.style.top) + 30 - k.y) < 4; })[0];
    if (tab) { var tSag = parseFloat(tab.style.left) > k.x; sag = !tSag; x = k.x + (sag ? 1 : -1) * (k.r + 40); x = Math.max(34, Math.min(W - 34, x)); }
    el('<div class="ty-og" style="left:' + Math.round(x) + 'px;top:' + Math.round(k.y - 20) + 'px;--e:' + (sag ? 3 : -3) + 'deg"><div class="ty-og-k">' + (OG_IK[tur] || '') + '<b>' + YENI + 'Yeni</b></div></div>', duvar);
  }
  window.AcilisTaslak = { harita: harita, sayfa: sayfa, sonuc: sonuc, kilitKart: kilitKart, an: an, temizle: temizle, ogretici: ogretici };
})();
