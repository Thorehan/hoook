/* Aylık pass · TASLAK (İstişare 12 / Görev 4, 07/12/2026). Oyun koduna bağlı değil; yalnız taslak ekran görüntüsü için.
   Yerel önizlemede konsoldan yüklenir: var s = document.createElement('script'); s.src = 'docs/istisare-12/pass-taslak.js'; document.body.appendChild(s);
   Sonra: PassTaslak.ana() ana ekran, .serit(7) şerit sayfası, .kilit() kilitli ücretli kart, .an() basamak anı,
   .son() sezon sonu kartı, .onizle() 6 görünüm, .onSezon() Aralık ön sezonu. Belge: docs/istisare-12-pass.md */
(function () {
  var K = '#15112a';
  var SIKKE = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="#ffcf3f" stroke="#15112a" stroke-width="2.4"/><circle cx="12" cy="12" r="5.2" fill="none" stroke="#c48e16" stroke-width="1.8"/></svg>';
  var ATES = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="#fff36a" opacity=".35"/><circle cx="12" cy="12" r="5" fill="#f3ff8a" stroke="#15112a" stroke-width="2"/></svg>';
  var KUTU = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="9" width="16" height="11" rx="2" fill="#b8642a" stroke="#15112a" stroke-width="2.2"/><rect x="3" y="6" width="18" height="5" rx="2" fill="#d9813a" stroke="#15112a" stroke-width="2.2"/><path d="M12 6v14" stroke="#ffcf3f" stroke-width="2.4"/></svg>';
  var KILIT = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.6" fill="#fff4dc" stroke="#15112a" stroke-width="2.4"/><path d="M8.2 10.5V8a3.8 3.8 0 0 1 7.6 0v2.5" fill="none" stroke="#15112a" stroke-width="2.4"/></svg>';
  var TIK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12.5l4 4 8-9" fill="none" stroke="#15112a" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var KAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><g stroke="#15112a" stroke-width="2.2" stroke-linecap="round"><path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/></g><g stroke="#bfeaff" stroke-width="1.1" stroke-linecap="round"><path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/></g></svg>';

  var CSS = [
    '.pz-taslak{position:fixed;right:4px;top:calc(env(safe-area-inset-top,0px) + 64px);z-index:120;background:#ff6fa8;color:#15112a;border:2px solid #15112a;border-radius:6px;font:400 11px/1.3 "Lilita One",sans-serif;padding:1px 6px;transform:rotate(-3deg);pointer-events:none}',
    /* ana ekran: Bugün kartında basamak rozeti */
    '.pz-rozet{position:absolute;top:-12px;right:-12px;width:34px;height:34px;border-radius:50%;background:#2a2350;border:3px solid #15112a;box-shadow:0 2px 0 #15112a;display:grid;place-items:center;font:400 15px/1 "Lilita One",sans-serif;color:#fff4dc;z-index:3}',
    '.pz-rozet svg.yay{position:absolute;inset:-3px;width:34px;height:34px;transform:rotate(-90deg)}',
    '.pz-rozet.al{background:#ffe066;color:#15112a;animation:pzSal 1.6s ease-in-out infinite}',
    '@keyframes pzSal{0%,100%{transform:rotate(-7deg)}50%{transform:rotate(7deg)}}',
    '.pz-cerceve{outline:3px solid #bfeaff;outline-offset:1px;box-shadow:0 0 0 5px #15112a,0 0 10px 6px rgba(143,214,255,.55)!important}',
    /* Bugün sayfasında sezon satırı */
    '.pz-bugun{display:flex;align-items:center;gap:10px;width:100%;margin:0 0 12px;padding:10px 12px;border:3px solid #15112a;border-radius:16px;background:linear-gradient(180deg,#3a7bd5,#2a4fa8);color:#fff;box-shadow:0 4px 0 #15112a;text-align:left;font:inherit}',
    /* şerit sayfası */
    '.pz-bas{position:relative;border:3px solid #15112a;border-radius:18px;background:linear-gradient(180deg,#3f86e0 0%,#2a4fa8 100%);box-shadow:0 5px 0 #15112a;color:#fff;padding:10px 11px;margin:2px 0 12px}',
    '.pz-bas .ust{display:flex;align-items:center;gap:10px}',
    '.pz-bas h3{margin:0;font:400 22px/1.05 "Lilita One",sans-serif;letter-spacing:.3px;text-shadow:0 2px 0 #15112a}',
    '.pz-bas small{display:block;font:800 12px/1.3 Figtree,sans-serif;color:#dbe9ff}',
    '.pz-halka{flex:none;width:50px;height:50px;border-radius:50%;background:#15112a;display:grid;place-items:center;position:relative}',
    '.pz-halka b{font:400 24px/1 "Lilita One",sans-serif;color:#ffe066}',
    '.pz-halka svg{position:absolute;inset:0;transform:rotate(-90deg)}',
    '.pz-kar{flex:none;width:26px;height:26px;margin-left:auto}',
    '.pz-bar{position:relative;height:16px;margin:8px 0 2px;border:3px solid #15112a;border-radius:10px;background:#1c1838;overflow:hidden}',
    '.pz-bar i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(180deg,#ffe98a,#ffcf3f)}',
    '.pz-bar span{position:absolute;inset:0;display:grid;place-items:center;font:400 11px/1 "Lilita One",sans-serif;color:#fff;text-shadow:0 1px 0 #15112a}',
    '.pz-kaynak{display:flex;flex-wrap:wrap;gap:5px;margin-top:8px}',
    '.pz-kaynak span{font:800 11px/1 Figtree,sans-serif;background:rgba(21,17,42,.45);border:2px solid #15112a;border-radius:9px;padding:4px 7px;color:#fff4dc}',
    '.pz-kaynak span b{color:#ffe066}',
    '.pz-baslik{display:grid;grid-template-columns:1fr 46px 1fr;align-items:end;gap:6px;margin:0 0 6px;position:sticky;top:44px;z-index:4}',
    '.pz-baslik span{font:400 13px/1.1 "Lilita One",sans-serif;text-align:center;padding:5px 4px;border:2px solid #15112a;border-radius:10px;box-shadow:0 2px 0 #15112a}',
    '.pz-baslik .u{background:#fff4dc;color:#15112a}.pz-baslik .p{background:#7d5cff;color:#fff;display:flex;align-items:center;justify-content:center;gap:4px}',
    '.pz-baslik .p svg{width:15px;height:15px}',
    '.pz-serit{position:relative;display:flex;flex-direction:column;gap:8px;padding-bottom:70px}',
    '.pz-serit::before{content:"";position:absolute;left:50%;top:0;bottom:60px;width:5px;margin-left:-2.5px;background:repeating-linear-gradient(180deg,#e9d9b0 0 7px,#c9b88e 7px 10px);border-radius:3px}',
    '.pz-satir{display:grid;grid-template-columns:1fr 46px 1fr;align-items:center;gap:6px;position:relative}',
    '.pz-no{width:38px;height:38px;margin:auto;border-radius:50%;border:3px solid #15112a;background:#2a2350;color:#b9b2dc;display:grid;place-items:center;font:400 15px/1 "Lilita One",sans-serif;position:relative;z-index:1}',
    '.pz-satir.gecti .pz-no{background:#ffcf3f;color:#15112a}',
    '.pz-satir.simdi .pz-no{background:#fff4dc;color:#15112a;box-shadow:0 0 0 4px #ffe066,0 0 14px 4px rgba(255,224,102,.6)}',
    '.pz-od{position:relative;min-height:56px;border:3px solid #15112a;border-radius:13px;box-shadow:0 3px 0 #15112a;display:flex;align-items:center;justify-content:center;gap:6px;padding:6px;font:400 17px/1 "Lilita One",sans-serif}',
    '.pz-od.u{background:#fff4dc;color:#15112a}',
    '.pz-od.p{background:#5a3fd0;color:#fff}',
    '.pz-od svg.ik{width:26px;height:26px;flex:none}',
    '.pz-od canvas{width:46px;height:46px;flex:none}',
    '.pz-od small{position:absolute;left:0;right:0;bottom:3px;font:800 9.5px/1 Figtree,sans-serif;text-align:center;opacity:.9}',
    '.pz-od.g{flex-direction:column;gap:0;padding-bottom:14px}',
    '.pz-od .kil{position:absolute;right:-7px;top:-8px;width:24px;height:24px;border-radius:50%;background:#2a2350;border:2px solid #15112a;display:grid;place-items:center}',
    '.pz-od .kil svg{width:15px;height:15px}',
    '.pz-od.p.kitli{filter:saturate(.75)}',
    '.pz-od .tk{position:absolute;right:-7px;top:-8px;width:22px;height:22px;border-radius:50%;background:#5cd36a;border:2px solid #15112a;display:grid;place-items:center}',
    '.pz-od .tk svg{width:15px;height:15px}',
    '.pz-satir.gecti .pz-od.u{background:#e9e1cc;color:#6b6250}',
    '.pz-satir.gelecek .pz-od{opacity:.62}',
    '.pz-od.al{background:#ffe066;animation:pzSal 1.8s ease-in-out infinite;transform-origin:50% -10px}',
    '.pz-od.al::after{content:"AL";position:absolute;left:50%;bottom:-11px;transform:translateX(-50%);background:#ff7a2a;color:#fff;border:2px solid #15112a;border-radius:7px;font:400 11px/1 "Lilita One",sans-serif;padding:2px 7px}',
    '.pz-alt{position:fixed;left:12px;right:12px;bottom:calc(var(--a-alt-boy,64px) + 18px + env(safe-area-inset-bottom,0px));z-index:30;display:flex;align-items:center;gap:10px;padding:9px 12px;border:3px solid #15112a;border-radius:15px;background:#7d5cff;color:#fff;box-shadow:0 4px 0 #15112a}',
    '.pz-alt svg{width:26px;height:26px;flex:none}',
    '.pz-alt b{display:block;font:400 16px/1.1 "Lilita One",sans-serif}',
    '.pz-alt small{display:block;font:800 11.5px/1.25 Figtree,sans-serif;color:#e6ddff}',
    /* kartlar (kilit, an, sezon sonu) */
    '.pz-perde{position:fixed;inset:0;z-index:110;background:rgba(12,9,28,.62);display:flex;align-items:flex-end;justify-content:center;padding:0 12px calc(16px + env(safe-area-inset-bottom,0px))}',
    '.pz-perde.orta{align-items:center}',
    '.pz-kart{width:100%;max-width:400px;border:3px solid #15112a;border-radius:20px;background:#2a2350;color:#fff4dc;box-shadow:0 6px 0 #15112a;padding:16px 16px 14px;text-align:center;position:relative}',
    '.pz-kart h3{margin:0 0 6px;font:400 22px/1.1 "Lilita One",sans-serif}',
    '.pz-kart p{margin:0 0 10px;font:700 13.5px/1.4 Figtree,sans-serif;color:#d8d2f2}',
    '.pz-kart .dug{display:block;width:100%;min-height:48px;margin-top:8px;border:3px solid #15112a;border-radius:14px;box-shadow:0 4px 0 #15112a;font:400 19px/1 "Lilita One",sans-serif;color:#fff;background:#ff7a2a}',
    '.pz-kart .dug.ikinci{background:none;border:0;box-shadow:none;color:#b9b2dc;font-size:16px;min-height:44px}',
    '.pz-kart .etiket{position:absolute;left:50%;top:-20px;transform:translateX(-50%) rotate(-2deg);background:#fff4dc;color:#15112a;border:3px solid #15112a;border-radius:12px;box-shadow:0 3px 0 #15112a;font:400 18px/1 "Lilita One",sans-serif;padding:7px 16px;white-space:nowrap}',
    '.pz-liste{list-style:none;margin:6px 0 4px;padding:0;text-align:left;display:grid;gap:6px}',
    '.pz-liste li{display:flex;align-items:center;gap:8px;font:700 13px/1.3 Figtree,sans-serif;color:#fff4dc;background:rgba(255,255,255,.06);border:2px solid #15112a;border-radius:11px;padding:6px 9px}',
    '.pz-liste li svg{width:22px;height:22px;flex:none}',
    '.pz-liste li b{color:#ffe066;margin-left:auto;font:400 15px/1 "Lilita One",sans-serif;white-space:nowrap}',
    '.pz-an{position:fixed;left:0;right:0;margin:0 auto;top:calc(env(safe-area-inset-top,0px) + 96px);z-index:115;transform-origin:50% -40px;animation:pzSal 2.2s ease-in-out infinite;width:min(92vw,330px)}',
    '.pz-an::before,.pz-an::after{content:"";position:absolute;top:-44px;width:3px;height:44px;background:#efe2c4}',
    '.pz-an::before{left:26%}.pz-an::after{right:26%}',
    '.pz-an .ic{display:flex;align-items:center;gap:10px;border:3px solid #15112a;border-radius:16px;background:#ffe066;color:#15112a;box-shadow:0 5px 0 #15112a;padding:9px 12px}',
    '.pz-an .pz-halka{width:50px;height:50px}.pz-an .pz-halka b{font-size:21px}',
    '.pz-an b.bb{display:block;font:400 19px/1.05 "Lilita One",sans-serif}',
    '.pz-an small{display:block;font:800 12px/1.3 Figtree,sans-serif;color:#5a4a10}',
    '.pz-an .al{margin-left:auto;flex:none;min-width:52px;min-height:44px;border:3px solid #15112a;border-radius:12px;background:#ff7a2a;color:#fff;font:400 16px/1 "Lilita One",sans-serif;box-shadow:0 3px 0 #15112a}',
    '.pz-sonuc{display:flex;align-items:center;gap:8px;margin:8px auto 2px;padding:6px 10px;width:100%;max-width:330px;border:3px solid #15112a;border-radius:13px;background:#2a4fa8;color:#fff;box-shadow:0 3px 0 #15112a;text-align:left}',
    '.pz-sonuc .pz-bar{flex:1;margin:0;height:14px}',
    '.pz-sonuc b{font:400 15px/1 "Lilita One",sans-serif;white-space:nowrap}',
    '.pz-sonuc .pz-kar{width:22px;height:22px;margin:0}',
    /* önizleme */
    '.pz-izgara{display:grid;grid-template-columns:repeat(2,1fr);gap:12px;margin-top:4px}',
    '.pz-kutu{border:3px solid #15112a;border-radius:16px;background:#fff4dc;color:#15112a;box-shadow:0 4px 0 #15112a;padding:8px 6px 9px;text-align:center}',
    '.pz-kutu canvas{display:block;width:100%;height:auto;aspect-ratio:1;border-radius:11px;background:radial-gradient(90% 90% at 50% 40%,#3d2c86,#1a1440)}',
    '.pz-kutu b{display:block;margin-top:6px;font:400 16px/1.1 "Lilita One",sans-serif}',
    '.pz-kutu small{display:block;font:800 11px/1.25 Figtree,sans-serif;color:#6b6250}',
    '.pz-not{font:700 12px/1.4 Figtree,sans-serif;color:#cfc8ef;margin:2px 2px 10px}'
  ].join('\n');

  function $(id) { return document.getElementById(id); }
  function stil() { if ($('pzStil')) return; var s = document.createElement('style'); s.id = 'pzStil'; s.textContent = CSS; document.head.appendChild(s); }
  function etiket(t) { var e = document.querySelector('.pz-taslak'); if (!e) { e = document.createElement('div'); e.className = 'pz-taslak'; document.body.appendChild(e); } e.textContent = 'TASLAK · ' + t; }
  function temizle() { document.querySelectorAll('.pz-perde,.pz-an,.pz-alt').forEach(function (e) { e.remove(); }); }
  function yay(oran, boy, kal, renk) { var r = boy / 2 - kal / 2, c = 2 * Math.PI * r; return '<svg class="yay" viewBox="0 0 ' + boy + ' ' + boy + '" width="' + boy + '" height="' + boy + '"><circle cx="' + boy / 2 + '" cy="' + boy / 2 + '" r="' + r + '" fill="none" stroke="rgba(255,255,255,.15)" stroke-width="' + kal + '"/><circle cx="' + boy / 2 + '" cy="' + boy / 2 + '" r="' + r + '" fill="none" stroke="' + (renk || '#ffe066') + '" stroke-width="' + kal + '" stroke-linecap="round" stroke-dasharray="' + (c * oran).toFixed(1) + ' ' + c.toFixed(1) + '"/></svg>'; }

  // ---------- 6 sezon görünümü (kodla çizim; js/karakter.js ile aynı dil) ----------
  var KK = function () { return window.KuyuKarakter; };
  function cizgi(c, r) { c.lineWidth = Math.max(1.5, r * 0.11); c.strokeStyle = '#1a0f2e'; c.lineJoin = 'round'; c.lineCap = 'round'; }
  function buzFeneri(c, x, y, r, t) { // karakter: buzdan fener; içinde mavi alev, tepede demir kulp
    var g = c.createRadialGradient(x, y, r * 0.3, x, y, r * 2.1); g.addColorStop(0, 'rgba(143,214,255,.45)'); g.addColorStop(1, 'rgba(143,214,255,0)');
    c.fillStyle = g; c.fillRect(x - r * 2.2, y - r * 2.2, r * 4.4, r * 4.4);
    cizgi(c, r); c.fillStyle = '#4a5680';
    c.beginPath(); c.arc(x, y - r * 1.12, r * 0.28, Math.PI, 0); c.stroke();
    c.beginPath(); c.rect(x - r * 0.55, y - r * 1.02, r * 1.1, r * 0.26); c.fill(); c.stroke();
    c.fillStyle = '#d8f3ff'; c.beginPath(); c.moveTo(x - r * 0.78, y - r * 0.76); c.lineTo(x + r * 0.78, y - r * 0.76); c.quadraticCurveTo(x + r * 1.05, y + r * 0.2, x + r * 0.7, y + r * 0.92); c.lineTo(x - r * 0.7, y + r * 0.92); c.quadraticCurveTo(x - r * 1.05, y + r * 0.2, x - r * 0.78, y - r * 0.76); c.closePath(); c.fill(); c.stroke();
    var h = r * (0.62 + 0.06 * Math.sin(t * 7)); c.fillStyle = '#5cc8ff'; c.beginPath(); c.moveTo(x - r * 0.32, y + r * 0.62); c.quadraticCurveTo(x - r * 0.3, y + r * 0.1, x, y + r * 0.62 - h); c.quadraticCurveTo(x + r * 0.3, y + r * 0.1, x + r * 0.32, y + r * 0.62); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.moveTo(x - r * 0.58, y - r * 0.6); c.lineTo(x - r * 0.38, y - r * 0.6); c.lineTo(x - r * 0.5, y + r * 0.35); c.lineTo(x - r * 0.66, y + r * 0.2); c.closePath(); c.fill();
    c.fillStyle = '#4a5680'; c.beginPath(); c.rect(x - r * 0.75, y + r * 0.86, r * 1.5, r * 0.24); c.fill(); cizgi(c, r); c.stroke();
    c.fillStyle = '#eefaff'; [-0.6, -0.2, 0.25, 0.6].forEach(function (k, i) { c.beginPath(); c.moveTo(x + k * r - r * 0.08, y + r * 1.1); c.lineTo(x + k * r, y + r * (1.32 + (i % 2) * 0.12)); c.lineTo(x + k * r + r * 0.08, y + r * 1.1); c.fill(); });
    // göz (bütün karakterlerde ortak tek büyük göz)
    c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y - r * 0.22, r * 0.36, 0, 6.29); c.fill(); c.lineWidth = r * 0.06; c.strokeStyle = '#1a0f2e'; c.stroke();
    c.fillStyle = '#1a1210'; c.beginPath(); c.arc(x + r * 0.05, y - r * 0.32, r * 0.16, 0, 6.29); c.fill();
  }
  function kulaklik(c, x, y, r) { // baş takısı: kulaklık (kış)
    cizgi(c, r); c.lineWidth = r * 0.2; c.strokeStyle = '#1a0f2e'; c.beginPath(); c.arc(x, y + r * 0.62, r * 0.92, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
    c.lineWidth = r * 0.1; c.strokeStyle = '#5cc8ff'; c.beginPath(); c.arc(x, y + r * 0.62, r * 0.92, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
    [-1, 1].forEach(function (s) { var mx = x + s * r * 0.9, my = y + r * 0.72;
      c.fillStyle = '#f4f8ff'; c.beginPath(); for (var i = 0; i < 8; i++) { var a = i / 8 * 6.283, rr = r * (0.36 + (i % 2) * 0.05); c.lineTo(mx + Math.cos(a) * rr, my + Math.sin(a) * rr); } c.closePath(); c.fill(); cizgi(c, r); c.stroke();
      c.fillStyle = '#5cc8ff'; c.beginPath(); c.arc(mx, my, r * 0.17, 0, 6.29); c.fill(); });
  }
  function kayak(c, x, y, r) { // yüz takısı: kayak gözlüğü
    cizgi(c, r); c.fillStyle = '#3b4fc4'; c.fillRect(x - r * 1.0, y - r * 0.12, r * 2.0, r * 0.24); c.strokeRect(x - r * 1.0, y - r * 0.12, r * 2.0, r * 0.24);
    var g = c.createLinearGradient(x - r * 0.6, y - r * 0.35, x + r * 0.6, y + r * 0.35); g.addColorStop(0, '#ffcf3f'); g.addColorStop(0.55, '#ff7a3a'); g.addColorStop(1, '#a05cff');
    c.fillStyle = g; c.beginPath(); c.moveTo(x - r * 0.7, y - r * 0.32); c.quadraticCurveTo(x, y - r * 0.48, x + r * 0.7, y - r * 0.32); c.quadraticCurveTo(x + r * 0.82, y + r * 0.1, x + r * 0.55, y + r * 0.34); c.quadraticCurveTo(x, y + r * 0.18, x - r * 0.55, y + r * 0.34); c.quadraticCurveTo(x - r * 0.82, y + r * 0.1, x - r * 0.7, y - r * 0.32); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.65)'; c.beginPath(); c.ellipse(x - r * 0.32, y - r * 0.12, r * 0.18, r * 0.07, -0.3, 0, 6.29); c.fill();
  }
  function cira(c, x, y, r, t, L, katman) { var k = KK(); if (k) k.ciz(c, x, y, r, t, Object.assign({ karakter: 'cira', ozgun: true, atki: '#2fb3a6' }, L || {}), { x: 0.2, y: -0.4 }, katman); }
  function kuzeyRenk(t, k) { var a = ['#5fffb0', '#2fd3c0', '#8f7dff', '#ff7ad9']; var i = Math.floor((k * 3 + t * 0.6) % 4 + 4) % 4; return a[i]; }
  function kuzeyIp(c, w, h, t) { // ip: kuzey ışığı (renk ip boyunca akar)
    var x0 = w * 0.78, y0 = h * 0.14, x1 = w * 0.38, y1 = h * 0.66, N = 26;
    c.fillStyle = '#e8e8e8'; c.strokeStyle = '#1a0f2e'; c.lineWidth = 3; c.beginPath(); c.arc(x0, y0, w * 0.07, 0, 6.29); c.fillStyle = '#c96a2a'; c.fill(); c.stroke();
    c.lineCap = 'round';
    for (var i = 0; i < N; i++) { var a = i / N, b = (i + 1) / N, s = Math.sin(a * 9 + t * 4) * w * 0.012;
      c.strokeStyle = '#1a0f2e'; c.lineWidth = w * 0.05; c.beginPath(); c.moveTo(x0 + (x1 - x0) * a + s, y0 + (y1 - y0) * a); c.lineTo(x0 + (x1 - x0) * b + s, y0 + (y1 - y0) * b); c.stroke(); }
    for (var j = 0; j < N; j++) { var a2 = j / N, b2 = (j + 1) / N, s2 = Math.sin(a2 * 9 + t * 4) * w * 0.012;
      c.strokeStyle = kuzeyRenk(t, a2); c.lineWidth = w * 0.028; c.beginPath(); c.moveTo(x0 + (x1 - x0) * a2 + s2, y0 + (y1 - y0) * a2); c.lineTo(x0 + (x1 - x0) * b2 + s2, y0 + (y1 - y0) * b2); c.stroke(); }
    cira(c, x1, y1 + w * 0.1, w * 0.13, t);
  }
  function cerceve(c, w, h, t) { // profil çerçevesi: buz
    var x = w * 0.18, y = h * 0.18, s = w * 0.64, r = s * 0.22;
    function yol() { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + s, y, x + s, y + s, r); c.arcTo(x + s, y + s, x, y + s, r); c.arcTo(x, y + s, x, y, r); c.arcTo(x, y, x + s, y, r); c.closePath(); }
    c.save(); yol(); c.clip(); c.fillStyle = '#f26a3a'; c.fillRect(x, y, s, s); c.restore();
    c.save(); yol(); c.clip(); c.fillStyle = '#2a2350'; c.fillRect(x, y, s, s); cira(c, x + s / 2, y + s * 0.62, s * 0.3, t); c.restore();
    c.lineWidth = w * 0.065; c.strokeStyle = '#1a0f2e'; yol(); c.stroke();
    c.lineWidth = w * 0.035; var g = c.createLinearGradient(x, y, x + s, y + s); g.addColorStop(0, '#eefaff'); g.addColorStop(0.5, '#8fd6ff'); g.addColorStop(1, '#d8f3ff'); c.strokeStyle = g; yol(); c.stroke();
    c.fillStyle = '#eefaff'; c.strokeStyle = '#1a0f2e'; c.lineWidth = 2.5;
    [0.22, 0.38, 0.55, 0.7, 0.84].forEach(function (k, i) { var px = x + s * k, L = s * (0.1 + (i % 2) * 0.07); c.beginPath(); c.moveTo(px - s * 0.04, y + s); c.lineTo(px, y + s + L); c.lineTo(px + s * 0.04, y + s); c.closePath(); c.fill(); c.stroke(); });
    [[x, y], [x + s, y]].forEach(function (p) { kar(c, p[0], p[1], s * 0.13, t); });
  }
  function kar(c, x, y, r, t) { c.save(); c.translate(x, y); c.rotate(t * 0.4); c.lineCap = 'round';
    for (var k = 0; k < 2; k++) { c.strokeStyle = k ? '#bfeaff' : '#1a0f2e'; c.lineWidth = k ? r * 0.18 : r * 0.36;
      for (var i = 0; i < 3; i++) { c.rotate(Math.PI / 3); c.beginPath(); c.moveTo(-r, 0); c.lineTo(r, 0); c.moveTo(r * 0.55, 0); c.lineTo(r * 0.8, -r * 0.25); c.moveTo(r * 0.55, 0); c.lineTo(r * 0.8, r * 0.25); c.moveTo(-r * 0.55, 0); c.lineTo(-r * 0.8, -r * 0.25); c.moveTo(-r * 0.55, 0); c.lineTo(-r * 0.8, r * 0.25); c.stroke(); } }
    c.restore(); }
  function rozet(c, w, h, t) { // rozet: sezon rozeti (kar tanesi, kurdele)
    var x = w / 2, y = h * 0.44, r = w * 0.27; c.strokeStyle = '#1a0f2e'; c.lineWidth = 3;
    c.fillStyle = '#3b4fc4'; c.beginPath(); c.moveTo(x - r * 0.65, y + r * 0.5); c.lineTo(x - r * 0.85, y + r * 1.65); c.lineTo(x - r * 0.45, y + r * 1.4); c.lineTo(x - r * 0.15, y + r * 1.7); c.lineTo(x - r * 0.05, y + r * 0.6); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#5cc8ff'; c.beginPath(); c.moveTo(x + r * 0.65, y + r * 0.5); c.lineTo(x + r * 0.85, y + r * 1.65); c.lineTo(x + r * 0.45, y + r * 1.4); c.lineTo(x + r * 0.15, y + r * 1.7); c.lineTo(x + r * 0.05, y + r * 0.6); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#ffcf3f'; c.beginPath(); for (var i = 0; i < 6; i++) { var a = i / 6 * 6.283 - Math.PI / 2; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); c.fill(); c.lineWidth = 3.5; c.stroke();
    c.fillStyle = '#2a4fa8'; c.beginPath(); for (var j = 0; j < 6; j++) { var b = j / 6 * 6.283 - Math.PI / 2; c.lineTo(x + Math.cos(b) * r * 0.74, y + Math.sin(b) * r * 0.74); } c.closePath(); c.fill(); c.lineWidth = 2; c.stroke();
    kar(c, x, y, r * 0.48, t * 0.3);
  }
  // önizleme tuvali: tur = 'kr-buz' | 'bas-kulaklik' | 'yuz-kayak' | 'ip-kuzey' | 'cerceve-buz' | 'rozet-kar'
  function tuval(tur, px, t) {
    var cv = document.createElement('canvas'), d = 2; cv.width = cv.height = px * d; var c = cv.getContext('2d'); c.scale(d, d); t = t || 0.6;
    if (tur === 'kr-buz') buzFeneri(c, px / 2, px * 0.54, px * 0.24, t);
    else if (tur === 'bas-kulaklik') { cira(c, px / 2, px * 0.58, px * 0.26, t); kulaklik(c, px / 2, px * 0.58 - px * 0.26 * 0.82, px * 0.26); }
    else if (tur === 'yuz-kayak') { cira(c, px / 2, px * 0.56, px * 0.26, t); kayak(c, px / 2 + px * 0.26 * 0.05, px * 0.56 - px * 0.26 * 0.2, px * 0.26); }
    else if (tur === 'ip-kuzey') kuzeyIp(c, px, px, t);
    else if (tur === 'cerceve-buz') cerceve(c, px, px, t);
    else if (tur === 'rozet-kar') rozet(c, px, px, t);
    return cv;
  }
  var GOR = {
    'ip-kuzey': { ad: 'Kuzey ışığı', tur: 'İp', not: 'renk ip boyunca akar' },
    'bas-kulaklik': { ad: 'Kulaklık', tur: 'Baş takısı', not: 'yeni takı' },
    'cerceve-buz': { ad: 'Buz çerçeve', tur: 'Profil çerçevesi', not: 'yeni tür' },
    'yuz-kayak': { ad: 'Kayak gözlüğü', tur: 'Yüz takısı', not: 'yeni takı' },
    'rozet-kar': { ad: 'Kar tanesi', tur: 'Rozet', not: 'yeni tür · Ocak 2027' },
    'kr-buz': { ad: 'Buz feneri', tur: 'Karakter', not: 'sezonun büyük ödülü' }
  };

  // ---------- ödül tablosu (tools/pass-olcum.js ile aynı) ----------
  var U = [['a', 15], ['a', 15], ['a', 20], ['a', 20], ['al', 5], ['a', 20], ['a', 25], ['a', 25], ['a', 25], ['al', 5], ['a', 30], ['kutu', 1], ['a', 30], ['a', 30], ['al', 5], ['a', 30], ['a', 35], ['a', 35], ['a', 35], ['al', 5], ['a', 40], ['a', 40], ['a', 40], ['kutu', 1], ['al', 10], ['a', 40], ['a', 45], ['a', 45], ['a', 50], ['al', 10]];
  var P = [['g', 'ip-kuzey'], ['al', 15], ['a', 60], ['al', 15], ['a', 60], ['g', 'bas-kulaklik'], ['al', 15], ['a', 60], ['al', 15], ['kutu', 1], ['a', 70], ['g', 'cerceve-buz'], ['al', 15], ['a', 70], ['al', 15], ['a', 70], ['al', 15], ['g', 'yuz-kayak'], ['a', 80], ['al', 25], ['a', 80], ['al', 15], ['a', 80], ['g', 'rozet-kar'], ['al', 15], ['a', 90], ['al', 25], ['a', 90], ['al', 15], ['g', 'kr-buz']];
  function odul(o, sinif, durum) {
    var d = document.createElement('div'); d.className = 'pz-od ' + sinif + (o[0] === 'g' ? ' g' : '');
    if (o[0] === 'a') d.innerHTML = ATES.replace('<svg', '<svg class="ik"') + o[1];
    else if (o[0] === 'al') d.innerHTML = SIKKE.replace('<svg', '<svg class="ik"') + o[1];
    else if (o[0] === 'kutu') d.innerHTML = KUTU.replace('<svg', '<svg class="ik"') + '<small>Kutu</small>';
    else { d.appendChild(tuval(o[1], 46)); var s = document.createElement('small'); s.textContent = GOR[o[1]].ad; d.appendChild(s); }
    if (durum === 'alindi') d.insertAdjacentHTML('beforeend', '<span class="tk">' + TIK + '</span>');
    if (durum === 'al') d.classList.add('al');
    if (sinif === 'p' && durum !== 'alindi') { d.classList.add('kitli'); d.insertAdjacentHTML('beforeend', '<span class="kil">' + KILIT + '</span>'); }
    return d;
  }

  // ---------- ekranlar ----------
  function bugunAc() {}
  function git() { var e = $('ekGorevler'), ic = e.querySelector('.sayfa-ic'); if (ic._asil) { ic.innerHTML = ic._asil; e.querySelector('.sayfa-ust h2').textContent = 'Bugün'; } var b = $('anaGorevBtn'); if (e.hidden && b) b.click(); }
  function sayfa(baslik) {
    var e = $('ekGorevler'), ic = e.querySelector('.sayfa-ic');
    if (!ic.dataset.pzAsil) ic.dataset.pzAsil = '1', ic._asil = ic.innerHTML;
    e.querySelector('.sayfa-ust h2').textContent = baslik; e.scrollTop = 0; return ic;
  }
  function basKart(n, pp, gun, ad, ay, adet) {
    return '<div class="pz-bas"><div class="ust"><div class="pz-halka">' + yay(n / (adet || 30), 50, 5) + '<b>' + n + '</b></div><div><h3>' + (ad || 'Buz Feneri') + '</h3><small>' + (ay || 'Ocak sezonu') + ' · ' + gun + ' gün kaldı · ' + n + '/' + (adet || 30) + '</small></div>' + KAR.replace('<svg', '<svg class="pz-kar"') + '</div>' +
      '<div class="pz-bar"><i style="width:' + Math.round(pp / 150 * 100) + '%"></i><span>' + pp + ' / 150 PP</span></div>' +
      '<div class="pz-kaynak"><span>Görev <b>30–50</b></span><span>Yeni bölüm <b>6</b></span><span>Madalya <b>3</b></span><span>Günlük <b>10</b></span><span>Kapışma <b>6–12</b></span></div></div>';
  }
  function serit(n, o) {
    o = o || {}; stil(); temizle(); bugunAc(); var ic = sayfa(o.baslik || 'Sezon'); n = n == null ? 7 : n;
    var h = basKart(n, o.pp != null ? o.pp : 96, o.gun != null ? o.gun : 24, o.ad, o.ay, o.adet);
    h += '<div class="pz-baslik"><span class="u">Ücretsiz</span><i></i><span class="p">' + KILIT + 'Sezon kartı</span></div><div class="pz-serit" id="pzSerit"></div>';
    ic.innerHTML = h; var sr = $('pzSerit'), son = o.adet || 30;
    for (var i = 0; i < son; i++) {
      var no = i + 1, gecti = no < n || (no === n && o.tam), simdi = no === n, sat = document.createElement('div');
      sat.className = 'pz-satir ' + (gecti ? 'gecti' : simdi ? 'simdi' : 'gelecek');
      var ud = gecti ? (o.alinmadi && o.alinmadi.indexOf(no) >= 0 ? 'al' : 'alindi') : simdi ? 'al' : '';
      sat.appendChild(odul(U[i], 'u', ud));
      var nd = document.createElement('div'); nd.className = 'pz-no'; nd.textContent = no; sat.appendChild(nd);
      sat.appendChild(o.onSezon ? (function () { var d = document.createElement('div'); d.className = 'pz-od p kitli'; d.innerHTML = '<small style="position:static;font-size:11px">Ocak\'ta</small>'; return d; })() : odul(P[i], 'p', ''));
      sr.appendChild(sat);
    }
    var alt = document.createElement('div'); alt.className = 'pz-alt';
    alt.innerHTML = KILIT + '<span><b>' + (o.onSezon ? 'Ön sezon: yalnız ücretsiz şerit' : 'Sezon kartı mağaza sürümünde') + '</b><small>' + (o.onSezon ? 'Ocak\'ta 30 basamak ve sezon kartı başlıyor.' : 'Alınca geçtiğin basamakların ödülleri de verilir.') + '</small></span>';
    if (o.altSerit) document.body.appendChild(alt);
    var hedef = sr.children[n - 1]; if (hedef && o.kaydir !== false) $('ekGorevler').scrollTop += hedef.getBoundingClientRect().top - window.innerHeight * 0.42;
    etiket(o.onSezon ? 'Aralık ön sezonu' : 'Sezon şeridi');
  }
  function kilit() {
    serit(7); var p = document.createElement('div'); p.className = 'pz-perde';
    p.innerHTML = '<div class="pz-kart"><span class="etiket">Sezon kartı</span><p style="margin-top:10px">Ocak sezonunun 6 görünümü, <b style="color:#ffe066">200 altın</b> ve 810 ateşböceği ücretli şeritte.</p>' +
      '<ul class="pz-liste"><li>' + KILIT + 'Kartı alınca geçtiğin basamakların ödülleri hemen verilir</li><li>' + ATES + 'Günlük ve Haftalık Kuyu\'da deneme sınırı ve hak videosu yok</li><li>' + KAR + 'Sezon görünümleri Market\'te satılmaz</li></ul>' +
      '<button class="dug" disabled style="background:#7d5cff;opacity:.9">Mağaza sürümünde</button><button class="dug ikinci">Tamam</button></div>';
    document.body.appendChild(p); etiket('Kilitli sezon kartı');
  }
  function ana(o) {
    o = o || {}; stil(); temizle(); if (window.KuyuScreens) KuyuScreens.home(); var b = $('anaGorevBtn'); if (!b) return;
    var r = b.querySelector('.pz-rozet'); if (!r) { r = document.createElement('span'); r.className = 'pz-rozet'; b.style.position = 'relative'; b.appendChild(r); } var nk = $('anaGorevNokta'); if (nk) nk.hidden = true;
    r.innerHTML = yay(o.oran != null ? o.oran : 0.64, 34, 4) + '<span style="position:relative">' + (o.n || 7) + '</span>'; r.classList.toggle('al', !!o.al);
    var pb = $('profilBtn'), av = pb && pb.querySelector('canvas, .avatar, i, span'); if (av && o.cerceve) av.classList.add('pz-cerceve');
    etiket(o.al ? 'Ana ekran · ödül hazır' : 'Ana ekran · Bugün kartında basamak');
  }
  function bugunSatir() {
    stil(); temizle(); bugunAc(); var ic = $('ekGorevler').querySelector('.sayfa-ic');
    if (ic._asil) ic.innerHTML = ic._asil; $('ekGorevler').querySelector('.sayfa-ust h2').textContent = 'Bugün';
    var s = document.createElement('button'); s.className = 'pz-bugun';
    s.innerHTML = '<div class="pz-halka" style="width:48px;height:48px">' + yay(0.64, 48, 5) + '<b style="font-size:19px">7</b></div><span style="flex:1"><b style="display:block;font:400 18px/1.1 Lilita One,sans-serif;text-shadow:0 2px 0 #15112a">Sezon · Buz Feneri</b><small style="display:block;font:800 12px/1.3 Figtree,sans-serif;color:#dbe9ff">96/150 PP · 1 ödül hazır · 24 gün</small></span><span style="font:400 24px Lilita One">›</span>';
    ic.insertBefore(s, ic.firstChild); etiket('Bugün sayfasında sezon satırı');
  }
  function an() {
    ana({ n: 8, oran: 0.02, al: true }); var a = document.createElement('div'); a.className = 'pz-an';
    a.innerHTML = '<div class="ic"><div class="pz-halka">' + yay(1, 50, 5) + '<b>8</b></div><span><b class="bb">8. basamak!</b><small>Ücretsiz: 25 ateşböceği hazır</small></span><button class="al">Al</button></div>';
    document.body.appendChild(a); etiket('Basamak anı (koşu sonrası, ana ekranda)');
  }
  function sonucSatir() { // sonuç kartına eklenecek satır: kazanılan PP ve çubuk
    stil(); var k = document.querySelector('.katman:not([hidden]) .kart, .katman:not([hidden]) [class*="sonuc"]'); if (!k) return false;
    var s = document.createElement('div'); s.className = 'pz-sonuc'; s.innerHTML = KAR.replace('<svg', '<svg class="pz-kar"') + '<b>+14 PP</b><div class="pz-bar"><i style="width:73%"></i><span>110/150</span></div><b>7</b>';
    var hedef = k.querySelector('button'); if (hedef && hedef.parentNode) hedef.parentNode.insertBefore(s, hedef); else k.appendChild(s); etiket('Sonuç kartında sezon satırı'); return true;
  }
  function son() {
    ana({ n: 1, oran: 0 }); var p = document.createElement('div'); p.className = 'pz-perde orta';
    p.innerHTML = '<div class="pz-kart"><span class="etiket">Ocak bitti</span><div style="margin:12px auto 4px;width:72px;height:72px" id="pzSonRoz"></div>' +
      '<h3>Buz Feneri sezonu bitti</h3><p>30 basamağın 30\'unu çıktın. Alınmayan ödüller çantana kondu.</p>' +
      '<ul class="pz-liste"><li>' + ATES + 'Alınmamış 2 ödül<b>+85</b></li><li>' + SIKKE + 'Ranked: Altın kademe<b>+20</b></li><li>' + KAR + 'Şubat sezonu başladı<b>0/30</b></li></ul>' +
      '<button class="dug">Şubat sezonuna bak</button><button class="dug ikinci">Kapat</button></div>';
    document.body.appendChild(p); $('pzSonRoz').appendChild(tuval('rozet-kar', 72)); $('pzSonRoz').firstChild.style.cssText = 'width:72px;height:72px';
    etiket('Sezon sonu kartı (ay değişince ilk açılış)');
  }
  function onizle() {
    stil(); temizle(); bugunAc(); var ic = sayfa('Ocak · 6 görünüm');
    ic.innerHTML = '<p class="pz-not">Ücretli şeridin 6 görünümü, kodla çizildi (oyundaki karakter ve takılarla aynı dil). Basamak: ip 1, kulaklık 6, çerçeve 12, gözlük 18, rozet 24, karakter 30.</p><div class="pz-izgara" id="pzIz"></div>';
    Object.keys(GOR).forEach(function (id) { var g = GOR[id], k = document.createElement('div'); k.className = 'pz-kutu'; k.appendChild(tuval(id, 150)); k.insertAdjacentHTML('beforeend', '<b>' + g.ad + '</b><small>' + g.tur + ' · ' + g.not + '</small>'); $('pzIz').appendChild(k); });
    etiket('6 sezon görünümü');
  }
  function onSezon() { serit(4, { kaydir: false, onSezon: true, adet: 15, pp: 40, gun: 21, ad: 'Kış Işığı', ay: 'Aralık ön sezonu', baslik: 'Ön sezon' }); }
  window.PassTaslak = { git: git, ana: ana, bugun: bugunSatir, serit: serit, kilit: kilit, an: an, sonuc: sonucSatir, son: son, onizle: onizle, onSezon: onSezon, tuval: tuval, temizle: temizle };
})();
