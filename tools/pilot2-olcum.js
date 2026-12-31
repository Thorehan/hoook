// Görev 109 · pilot 2 ölçümü: eğimli tahtayı kullanan orta oyuncu ne kazanır.   node tools/pilot2-olcum.js
// Orta oyuncu (bot, insan değil): halkada "as" sn asılı kalır, bırakır, "gec" sn sonra yukarıdaki işarete basar. Üç koşu: (a) hep böyle,
// (b) tahtanın önündeki halkada erken bırakır ama tahta yok (akışın payı), (c) aynı yerde tahtadan seker ve yükselişin sonuna dek uçar.
'use strict';
const E = require('../js/engine.js'), G = require('../js/gen.js'), P = require('../js/pilot2.js'), C = E.CFG;
const HAL = [[.25, .12], [.35, .12], [.35, .2], [.45, .2]], var_ = a => a.kind !== 'none';
function onunde(s, L, gordu) { // şimdi bıraksa 0,45 sn içinde yolu bir tahtadan geçer mi
  const q = { x: s.p.x, y: s.p.y, vx: (s.p.x - s.p.px) / C.DT, vy: (s.p.y - s.p.py) / C.DT };
  for (let i = 0; i < 54; i++) { q.vy += C.G / 120; q.x += q.vx / 120; q.y += q.vy / 120; if (q.x < 27 || q.x > 333) return null; const e = L.find(e => !gordu.has(e) && Math.hypot(e[0] - q.x, e[1] - q.y) < 26); if (e) return e; }
  return null;
}
// şimdi bıraksa 0,65 sn içinde ulaşacağı, bu uçuşta kullanılmamış panel (motorun çarpışma sınırına göre)
function panele(s, def, gordu, adim) {
  let x = s.p.x, y = s.p.y, vx = (x - s.p.px) / C.DT, vy = (y - s.p.py) / C.DT; const L = def.rects.filter(r => r[4] === 'w' && !gordu.has(r));
  for (let i = 0; i < (adim || 78); i++) { vy += C.G / 120; x += vx / 120; y += vy / 120; for (const r of L) if (y > r[1] + 4 && y < r[1] + r[3] - 4 && (r[0] < 180 ? x <= 26 + C.R && vx < -70 : x >= 334 - C.R && vx > 70)) return r; if (x < 16 + C.R || x > 344 - C.R) return null; }
  return null;
}
function kos(def, o) {
  const s = E.createSim(def), gordu = new Set(); let enHiz = 0;
  const run = (sn, dur) => { for (let i = 0; i < Math.round(sn / C.DT); i++) { P.adim(E, s); enHiz = Math.max(enHiz, Math.hypot(s.p.x - s.p.px, s.p.y - s.p.py) / C.DT); if (s.status !== 'play' || (dur && dur())) return; } };
  while (s.status === 'play' && s.t < 90) {
    if (s.rope) {
      run(1.2, () => !s.rope || s.rope.len <= 70); if (s.status !== 'play') break;
      const pn = s.rope && o.panel && panele(s, def, gordu);
      if (pn) { // panele uç, sek; önünde bir panel daha varsa ona da
        E.release(s); if (o.sahte) { gordu.add(pn); run(o.gec); } else {
        for (let q = pn; q; q = o.zincir === false ? null : panele(s, def, gordu, 120)) { gordu.add(q); const b = s.sek.panel; run(1, () => s.rope || s.sek.panel > b); if (s.sek.panel === b) break; run(C.DT * 3); }
        if (s.status === 'play') run(.6, () => (s.p.y - s.p.py) / C.DT > -250); } if (s.status !== 'play') break; }
      const e = !pn && s.rope && onunde(s, o.yol || [], gordu);
      if (e) { gordu.add(e); E.release(s); const b = s.sek ? s.sek.say : 0; if (def.egik && def.egik.length) { run(.5, () => s.sek && s.sek.say > b); if (s.sek && s.sek.say > b) run(.7, () => (s.p.y - s.p.py) / C.DT > -250); } else run(o.gec); }
      else if (!pn) { run(o.as); if (s.status !== 'play') break; E.release(s); run(o.gec); }
      if (s.status !== 'play') break;
    }
    const L = E.aim(s, .25), R = E.aim(s, .75), p = L.rescue ? L : R.rescue ? R : var_(L) && var_(R) ? (L.y <= R.y ? L : R) : var_(L) ? L : var_(R) ? R : null;
    if (!p) { run(.1); continue; }
    E.press(s, p.x, p.y, { f: p.f, rescue: !!p.rescue, keep: !!p.miss }); run(.8, () => (s.rope && !s.hook) || !s.hook); if (s.status !== 'play') break; if (p.miss) run(.3);
  }
  return { s, panel: s.sek ? s.sek.panel : 0, enPan: s.sek ? s.sek.enPan : 0, st: s.status, t: s.t, tahta: s.sek ? s.sek.tahta : 0, enHiz };
}
const ort = L => L.reduce((a, b) => a + b, 0) / L.length;
// yok: bugünkü kuyu; akis: panelin önünde yalnız erken bırakan (sekme yok); bilmeyen: pilot kuyusu, panele hiç uçmayan; tek: yalnız ilk panel; kul: zincirle
function bolum(no) {
  const L = HAL.map(([as, gec]) => { const h = ek => Object.assign({ as, gec }, ek), k = () => P.kur(no, G), duz = k(); delete duz.sekme; return { yok: kos(G.createKisa(no), h()), akis: kos(duz, h({ panel: 1, sahte: 1 })), bil: kos(k(), h()), tek: kos(k(), h({ panel: 1, zincir: false })), kul: kos(k(), h({ panel: 1 })), tahta: kos(k(), h({ yol: P.TAHTA[no] })) }; });
  const o = { deg: L.map(q => q.kul.panel), zin: L.map(q => q.kul.enPan), tahtaDeg: L.map(q => q.tahta.tahta), kayip: 0 };
  for (const k of ['yok', 'akis', 'bil', 'tek', 'kul', 'tahta']) { o[k] = ort(L.map(q => q[k].t)); o.kayip += L.filter(q => q[k].st !== 'won').length; }
  o.kazanc = 1 - o.kul / o.yok; return o;
}
module.exports = { kos, bolum, HAL };
if (require.main === module) {
  const T = { yok: 0, akis: 0, bil: 0, tek: 0, kul: 0 }, f = v => v.toFixed(1).padStart(8);
  console.log('Süreler sn, dört temponun ortalaması. çarpan / zincir: her tempoda çarpılan panel ve bir uçuşta en çok panel.\nbölüm  çarpan    zincir      bugün  bilmeyen  erken bırakan  tek panel  zincirle  kazanç');
  for (let no = 1; no <= 10; no++) { const o = bolum(no); for (const k in T) T[k] += o[k]; console.log(String(no).padStart(5), ' ' + o.deg.join('/'), ' ' + o.zin.join('/'), f(o.yok), f(o.bil), ' ', f(o.akis), '  ', f(o.tek), ' ', f(o.kul), ('%' + Math.round(100 * o.kazanc)).padStart(7) + (o.kayip ? '  GEÇEMEDİ ' + o.kayip : '')); }
  const y = k => '%' + (100 * (1 - T[k] / T.yok)).toFixed(1); console.log('toplam: bilmeyen ' + y('bil') + ', yalnız erken bırakma ' + y('akis') + ', tek panel ' + y('tek') + ', zincirle ' + y('kul'));
}
