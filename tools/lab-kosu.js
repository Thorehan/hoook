// Emülatör denemesinin koşu kayıtları (Görev 108): Node'da oynanır, sonucuyla yazılır; WebView aynı kaydı oynatıp aynı sonucu bulmalı.
//   node tools/lab-kosu.js <çıktı.js>     B: Günlük/Haftalık, motorun kendi hesabı (TAHTA_GUN.trig sonrası) · T: tarayıcının sin/cos'u (öncesi)
'use strict';
const E = require('../js/engine.js'), G = require('../js/gen.js'), EKO = require('../js/ekonomi.js'), KY = require('../js/kayit.js'), fs = require('fs');
const rng = s => { let x = s >>> 0 || 1; return () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296); };
const gunEk = (k, n) => { const d = new Date(k + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const kuyu = t => { const d = G.tahtaKuyu(t.charAt(0), t.slice(2)); if (t.charAt(0) === 'g' && EKO.gunBitisli(t.slice(2))) d.bitisM = EKO.GUN_BITIS.metre; return d; };
// parmakla oynayan bot: girdi sırası oyundakiyle aynı (tools/kosu-test.js oyna)
function oyna(d, seed, enT) {
  const s = E.createSim(d), Z = new KY.KosuYazici(0), r = rng(seed); let bek = null, ne = 0, bas = false;
  const at = a => E.press(s, a.x, a.y, { rescue: !!a.rescue, keep: !!a.miss, f: a.f });
  while (s.status === 'play') {
    for (let i = 1 + Math.floor(r() * 4); i > 0 && s.status === 'play'; i--) { E.step(s); Z.adim(); }
    if (bek && s.status === 'play') { const a = E.aim(s, bek.f), vy = (s.p.y - s.p.py) / E.CFG.DT; if (a && (!a.bekle || s.t >= bek.son || vy >= 0)) { bek = null; Z.karar(); at(a); } }
    if (s.status !== 'play' || s.t < ne) continue;
    if (bas) { Z.birak(); E.release(s); bas = false; ne = s.t > enT ? 1e9 : s.t + 0.04 + r() * 0.1; continue; }
    const L = E.aim(s, 0.2), R = E.aim(s, 0.8), iyi = a => a.kind !== 'none' && !a.miss;
    let f = iyi(L) && iyi(R) ? (L.y <= R.y ? 0.3 * r() : 0.5 + 0.5 * r()) : iyi(L) || L.bekle ? 0.4 * r() : 0.5 + 0.4 * r(); if (r() < 0.03) f = 1 - f;
    Z.dokun(f); const a = E.aim(s, f); bas = true; ne = s.t + 0.18 + r() * 0.4;
    if (a.bekle) { bek = { f, son: s.t + E.CFG.BEKLE_SN }; continue; }
    bek = null; at(a);
  }
  return Z.paket();
}
const L = [], T = G.TAHTA_GUN;
const ekle = (tur, gun, i, enT) => {
  const t = tur + '-' + gun, k = oyna(kuyu(t), i * 31 + 7, enT), b = KY.kosuBak(JSON.parse(JSON.stringify(k))); if (b.neden) throw new Error(t + ' kayıt: ' + b.neden);
  const P = new KY.KosuOynatici(E, kuyu(t), b); while (!P.git(1e5)); const q = P.sonuc(EKO); if (!q.bitti || q.adim !== b.adim) throw new Error(t + ' Node oynatması kaydı tutmadı');
  L.push({ t, h: gun >= T[tur].trig ? 'B' : 'T', k, s: [q.puan, q.metre, q.adim, P.s.p.x, P.s.p.y] });
};
for (let i = 0; i < 20; i++) { ekle('g', gunEk(T.g.trig, i), i, 1e9); ekle('g', gunEk(T.g.trig, -1 - i), i, 1e9); }
for (let i = 0; i < 4; i++) { ekle('h', gunEk(T.h.trig, 7 * i), i, 60); ekle('h', gunEk(T.h.trig, -7 * (i + 1)), i, 60); }
fs.writeFileSync(process.argv[2], 'window.LAB_KOSU = ' + JSON.stringify(L) + ';\n'); console.log(`${L.length} koşu (${L.filter(x => x.h === 'B').length} kendi hesabımız)`);
