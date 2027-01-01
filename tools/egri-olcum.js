// Görev 109-C · zorluk eğrisi: hatalı eli olan oyuncu bölümü baştan sona oynar (bot; insan değil).   node tools/egri-olcum.js [koşu sayısı]
// temiz = hiç düşmeden bitirme, biten = 150 sn içinde bitirme, düşme = koşu başına ortalama düşme, süre = bitenlerin ortalaması (sn). "bugün" sütunu aynı oyuncunun bugünkü bölümüdür.
'use strict';
const E = require('../js/engine.js'), G = require('../js/gen.js'), P = require('../js/pilot2.js'), Q = require('./gecit-olcum.js'), C = E.CFG;
let tohum = 11; const rnd = () => { tohum = (tohum + 0x6D2B79F5) | 0; let t = Math.imul(tohum ^ (tohum >>> 15), 1 | tohum); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return (((t ^ (t >>> 14)) >>> 0) + .5) / 4294967296; }, gauss = () => Math.sqrt(-2 * Math.log(rnd())) * Math.cos(6.2831853 * rnd());
// kalkışta en iyi bırakış anı: o anki sallanışın kopyasında her an denenir, geçiren anların en uzun parçasının ortası
function enIyi(s0, g) {
  const L = [], y0 = s0.rope.y; // kalkışta ve ara halkada: bir üsttekine götüren anlar
  for (let i = 0; i < 84; i += 3) { const s = structuredClone(s0), git = (n, dur) => { for (let k = 0; k < n && s.status === 'play' && !(dur && dur()); k++) P.adim(E, s); }; git(i); if (!s.rope) break; E.release(s); git(14); const t0 = s.t;
    while (s.status === 'play' && s.t - t0 < 1.4 && !(s.gec && s.gec.gecti)) { if (s.rope) { if (s.rope.y < y0 - 20) L.push(i * C.DT); break; } if (s.p.y > y0 + 90) break;
      const q = [E.aim(s, .25), E.aim(s, .75)].filter(q => !q.miss && q.kind !== 'none' && q.y < y0 - 20 && (g.tur !== 'panel' || q.kind !== 'wood' || q.y <= g.u[1] + 12)).sort((a, b) => a.y - b.y)[0]; if (q) { E.press(s, q.x, q.y, { f: q.f }); git(96, () => s.rope || !s.hook); } else git(4); }
    if (s.gec && s.gec.gecti) L.push(i * C.DT); }
  return L.length ? Q.orta(L, .03) : .1;
}
// acele: geçitte varış halkasını beklemeden basar, kancası panele saplanabilir
// yap: fenere varmadan sönen oyuncu bölüme oyundaki gibi baştan başlar (yeni kuyu); süre sürer, koşu temiz sayılmaz
function kos(def, sapma, acele, yap) {
  let s = E.createSim(def), once = 0, bastan = 0; const g = def.gecit; let sap = 0, dusme = 0, bas = 0, dt = [], den = 0, g0 = null, g1 = null, ucus = false;
  const run = (sn, dur) => { for (let i = 0; i < Math.round(sn / C.DT); i++) { P.adim(E, s); if (s.status !== 'play' || dur && dur()) return; } };
  while (once + s.t < 150 && s.status !== 'won') {
    if (s.status === 'dead') { if (!E.fenerDon(s)) { dusme++; bastan++; if (!yap) break; once += s.t; s = E.createSim(yap()); g0 = g1 = null; continue; } dusme++; if (dt.length < 60) dt.push(Math.round(s.p.y)); }
    const icinde = g && !(s.gec && s.gec.gecti);
    if (g && s.kontrol && g0 === null) g0 = s.t; if (g && !icinde && g1 === null) g1 = s.t; if (g && s.status === 'won' && g1 === null) g1 = s.t;
    if (s.rope) {
      const y = s.rope.y, kalkis = icinde && y <= g.k[1] + 5 && y >= g.k[1] - 5, ara = icinde && y < g.k[1] - 5 && y > g.u[1] + 12;
      if (!kalkis && !ara) run(1.2, () => !s.rope || s.rope.len <= 70);
      if (s.rope && s.status === 'play') run(kalkis || ara ? Math.max(0, enIyi(s, g) + gauss() * sapma) : Math.max(.12, .3 + gauss() * sapma * 1.3), () => !s.rope);
      if (s.status !== 'play') continue; if (kalkis) den++; ucus = kalkis || ara; if (s.rope) E.release(s); run(.08 + rnd() * .12); if (s.status !== 'play') continue;
    }
    const sec = q => q.kind === 'none' || icinde && !acele && g.p && q.kind === 'wood' && q.y < g.f[1] && q.y > g.u[1] + 12 || icinde && ucus && (q.miss || q.y >= g.k[1] - 5) && s.p.y - s.p.py < 0 ? null : q;
    const L = sec(E.aim(s, .25)), R = sec(E.aim(s, .75)), p = L && L.rescue ? L : R && R.rescue ? R : L && R ? (L.miss !== R.miss ? (L.miss ? R : L) : L.y <= R.y ? L : R) : L || R;
    if (!p || p.miss) { run(C.DT * 4); continue; }
    E.press(s, p.x, p.y, { f: p.f, rescue: !!p.rescue }); bas++; const uc = icinde && s.p.y < g.k[1]; run(.8, () => s.rope && !s.hook || !s.hook); if (uc && s.rope && s.rope.target === 'wood' && s.rope.y > g.u[1] + 12) sap = 1;
  }
  return { ok: s.status === 'won', dusme, bastan, t: once + s.t, shots: s.shots || bas, donus: s.donus || 0, dt, den, sap, pan: s.tutus && s.tutus.say ? 1 : 0, gs: (g1 === null ? s.t : g1) - (g0 === null ? s.t : g0) };
}
function olc(no, sapma, n, bugun, acele) { tohum = no * 1000 + 11;
  const def = () => bugun ? G.createKisa(no) : P.kur(no, G); let enCok = 0, bastan = 0, sapDus = 0, pan = 0, sap = 0, ilk = 0, den = 0, gs = 0, temiz = 0, biten = 0, d = 0, t = 0; const yer = {};
  for (let i = 0; i < n; i++) { const r = kos(def(), sapma, acele, def); if (r.ok) { biten++; t += r.t; den += r.den; sap += r.sap; pan += r.pan; enCok = Math.max(enCok, r.dusme); if (r.sap && r.dusme) sapDus++; gs += r.gs; if (r.den <= 1 && !r.dusme) ilk++; if (!r.dusme) temiz++; } d += r.dusme; if (r.bastan) bastan++; r.dt.forEach(y => yer[y] = (yer[y] || 0) + 1); }
  return { enCok, bastan: bastan / n, sapDus: sapDus / n, pan: pan / n, sap: sap / n, ilk: ilk / n, den: den / biten, gs: gs / biten, temiz: temiz / n, biten: biten / n, dusme: d / n, sure: biten ? t / biten : Infinity };
}
module.exports = { kos, olc };
if (require.main === module) {
  const n = +process.argv[2] || 200, y = v => ('%' + Math.round(100 * v)).padStart(5), f = v => v.toFixed(1).padStart(6);
  console.log('temiz = hiç sönmeden bitirme; ilk = geçidi ilk atlayışta geçme; dönüş = koşu başına fenere dönüş (ortalama / en çok)\nbölüm geçit    | bugün süre | usta temiz ilk | orta temiz ilk biten dönüş geçit sn süre | acemi temiz biten dönüş süre | aceleci: saplanan, saplanıp dönen, temiz');
  for (let no = 1; no <= 10; no++) { const g = P.GECIT[no] || { tur: '-' }, b = olc(no, .07, n, true), u = olc(no, .04, n), o = olc(no, .07, n), a = olc(no, .11, n), h = g.p ? olc(no, .07, n, false, true) : null;
    console.log(String(no).padStart(4), g.tur.padEnd(8), '|', f(b.sure), '|', y(u.temiz), y(u.ilk), '|', y(o.temiz), y(o.ilk), y(o.biten), f(o.dusme) + '/' + o.enCok, f(o.gs), f(o.sure), '|', y(a.temiz), y(a.biten), f(a.dusme) + '/' + a.enCok, f(a.sure), '|', h ? y(h.sap) + y(h.sapDus) + y(h.temiz) : '', '| tutuşan usta/orta/acemi/aceleci', y(u.pan), y(o.pan), y(a.pan), h ? y(h.pan) : '', '| baştan başlayan acemi', y(a.bastan)); }
}
