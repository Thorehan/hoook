// Görev 109-B · zor geçit ölçümü (rastgele hatalı oyuncu; insan değil).   node tools/gecit-olcum.js [deneme sayısı]
// Her deneme fenerden, hızsız başlar: kalkış halkasına tutunur, ideal bırakış anından SAPMA kadar şaşarak bırakır, sonra yukarıdaki halkaya basar.
// Sütunlar: pencere = geçiren bırakış anlarının toplamı (ms), geçme = bir denemede geçme, takılma = en az bir kez düşme (%), süre = geçidin ortalama toplam süresi (sn).
'use strict';
const E = require('../js/engine.js'), G = require('../js/gen.js'), P = require('../js/pilot2.js'), C = E.CFG;
let tohum = 7; const rnd = () => (tohum = (tohum * 16807) % 2147483647) / 2147483647, gauss = () => Math.sqrt(-2 * Math.log(rnd())) * Math.cos(6.2831853 * rnd());
function basla(no) {
  const def = P.kur(no, G), g = def.gecit, s = E.createSim(def), fr = s.rings.find(r => r.x === g.f[0] && r.y === g.f[1]);
  s.p.x = s.p.px = g.f[0]; s.p.y = s.p.py = g.f[1] + C.MIN_LEN; s.rope = { kind: 'anchor', x: g.f[0], y: g.f[1], len: C.MIN_LEN, target: 'ring', ref: fr }; s.dusTop = s.p.y; if (s.basHalka) s.basHalka = null;
  return { s, g, fr };
}
// bek: kalkışta tutunduktan sonra bırakma (sn); gec: yeniden basma gecikmesi; tut(): ara halkalarda tutma süresi
// acele: panelli geçitte varış halkasını beklemeden basar (kanca panele saplanabilir); yoksa halka menzile girene dek sekip uçar
function dene(no, bek, gec, tut, acele) {
  const { s, g, fr } = basla(no), git = (sn, dur) => { for (let i = 0; i < Math.round(sn / C.DT) && s.status === 'play' && !(dur && dur()); i++) P.adim(E, s); };
  git(.35); const t0 = s.t, a = E.aim(s, g.k[0] < s.p.x ? .25 : .75); if (a.miss) return { ok: false, t: 1, neden: 'kalkış' };
  E.press(s, a.x, a.y, { f: a.f }); git(1, () => s.rope && s.rope.ref !== fr); if (!s.rope) return { ok: false, t: s.t - t0, neden: 'kalkış' };
  let ilk = true;
  while (s.status === 'play' && s.t - t0 < 12) {
    if (s.gec && s.gec.gecti) return { ok: true, t: s.t - t0, tahta: s.tutus ? s.tutus.say : 0 };
    if (s.rope) { const y0 = s.rope.y; if (y0 > g.k[1] + 60) return { ok: false, t: s.t - t0, neden: 'aşağı' }; git(ilk ? bek : tut(), () => !s.rope); ilk = false; if (s.rope) E.release(s); git(typeof gec === 'function' ? gec() : gec); continue; }
    const L = E.aim(s, .25), R = E.aim(s, .75), iyi = [L, R].filter(q => !q.miss && q.kind !== 'none' && q.y < g.k[1] - 5 && (acele || g.tur !== 'panel' || q.kind !== 'wood' || q.y <= g.u[1] + 12)).sort((u, v) => u.y - v.y)[0];
    if (!iyi) { git(C.DT * 4); continue; }
    E.press(s, iyi.x, iyi.y, { f: iyi.f }); git(.8, () => s.rope || !s.hook);
  }
  return { ok: !!(s.gec && s.gec.gecti), t: s.t - t0, neden: 'düştü', tahta: s.tutus ? s.tutus.say : 0 };
}
function pencere(no) { const L = []; for (let t = 0; t < 72; t += 2) if (dene(no, t * C.DT, .1, () => .28).ok) L.push(t * C.DT); return L; }
// iyi an: geçiren anların en uzun kesintisiz parçasının ortası
function orta(L, ara) { let en = [], p = []; for (const t of L) { if (p.length && t - p[p.length - 1] > (ara || .02)) p = []; p.push(t); if (p.length > en.length) en = p.slice(); } return en.length ? en[en.length >> 1] : .1; }
function olc(no, sapma, n, acele) {
  const L = pencere(no), m = orta(L); let g = 0, t = 0, dus = 0, tah = 0;
  for (let i = 0; i < n; i++) { const r = dene(no, Math.max(0, m + gauss() * sapma), () => .08 + rnd() * .12, () => Math.max(.12, .3 + gauss() * sapma * 1.3), acele); if (r.ok) { g++; t += r.t; if (r.tahta) tah++; } else dus += r.t + .4; }
  const p = g / n; return { pencere: Math.round(L.length * 2 * C.DT * 1000), orta: m, p, takilma: 1 - p, sure: g ? t / g + dus / Math.max(1, n - g) * (1 - p) / p : Infinity, tahta: tah / Math.max(1, g) };
}
module.exports = { dene, pencere, olc, orta };
if (require.main === module) {
  const n = +process.argv[2] || 300; console.log('bölüm tür      pencere | usta (±40 ms) | orta (±70 ms): geçme, geçit süresi | acemi (±110 ms) | paneli kullanan | acele basan orta');
  for (let no = 1; no <= 10; no++) if (P.GECIT[no]) { const y = v => ('%' + Math.round(100 * v)).padStart(4), u = olc(no, .04, n), o = olc(no, .07, n), a = olc(no, .11, n); console.log(String(no).padStart(4), P.GECIT[no].tur.padEnd(8), String(o.pencere).padStart(5) + ' ms |', y(u.p), '|', y(o.p), o.sure.toFixed(1) + ' sn |', y(a.p), a.sure.toFixed(1) + ' sn |', y(o.tahta), P.GECIT[no].tur === 'panel' ? '| ' + y(olc(no, .07, n, true).p) : ''); }
}
