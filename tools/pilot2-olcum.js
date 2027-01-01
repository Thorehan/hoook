// Görev 109 · pilot 2 ölçümü: duvar paneline değip tutuşan oyuncu ne kazanır.   node tools/pilot2-olcum.js
// Orta oyuncu (bot, insan değil): halkada "as" sn asılı kalır, bırakır, "gec" sn sonra yukarıdaki işarete basar. Kullanan: önünde panel varsa
// erken bırakıp ona uçar, tutuşur, menzile giren en yüksek halkaya basar.
'use strict';
const E = require('../js/engine.js'), G = require('../js/gen.js'), P = require('../js/pilot2.js'), C = E.CFG;
const HAL = [[.25, .12], [.35, .12], [.35, .2], [.45, .2]], var_ = a => a.kind !== 'none';
// şimdi bıraksa 0,65 sn içinde ulaşacağı, bu uçuşta kullanılmamış panel (motorun çarpışma sınırına göre)
function panele(s, def, gordu, adim) {
  let x = s.p.x, y = s.p.y, vx = (x - s.p.px) / C.DT, vy = (y - s.p.py) / C.DT; const L = def.rects.filter(r => (def.korPanel || []).some(q => q[0] === r[0] && q[1] === r[1]) && !gordu.has(r));
  for (let i = 0; i < (adim || 78); i++) { vy += C.G / 120; x += vx / 120; y += vy / 120; for (const r of L) if (y > r[1] + 4 && y < r[1] + r[3] - 4 && (r[0] < 180 ? x <= 26 + C.R && vx < -45 : x >= 334 - C.R && vx > 45)) return r; if (x < 16 + C.R || x > 344 - C.R) return null; }
  return null;
}
function kos(def, o) {
  const s = E.createSim(def), gordu = new Set(); let enHiz = 0;
  const run = (sn, dur) => { for (let i = 0; i < Math.round(sn / C.DT); i++) { P.adim(E, s); enHiz = Math.max(enHiz, Math.hypot(s.p.x - s.p.px, s.p.y - s.p.py) / C.DT); if (s.status !== 'play' || (dur && dur())) return; } };
  const g = def.gecit; let dusme = 0, atla = 0; const KAY = [0, .04, -.04, .08, -.08, .12, -.12]; // kaçıran bot aynı anı yinelemez, biraz kaydırır
  while (s.t < 150 && s.status !== 'won') {
    if (s.status === 'dead') { if (!E.fenerDon(s)) break; dusme++; }
    if (g && s.rope && !(s.gec && s.gec.gecti) && s.rope.y <= g.k[1] + 2 && s.rope.y > g.u[1] + 12) { // zor geçit: kalkışta iyi anda bırakır, ara halkada oyalanmaz, menzile gireni hemen tutar
      run(s.rope.y > g.k[1] - 5 ? Math.max(0, o.bek + KAY[atla++ % 7]) : .28, () => !s.rope); if (s.rope) E.release(s); run(.1);
      for (let i = 0; i < 60 && s.status === 'play'; i++) { const q = [E.aim(s, .25), E.aim(s, .75)].filter(q => var_(q) && !q.miss && q.y < g.k[1] - 5 && (g.tur !== 'panel' || q.kind !== 'wood' || q.y <= g.u[1] + 12)).sort((u, v) => u.y - v.y)[0]; if (q) { E.press(s, q.x, q.y, { f: q.f }); run(.8, () => s.rope || !s.hook); break; } run(C.DT * 4); }
      if (s.status !== 'play' || s.rope) continue;
    }
    if (s.rope) {
      run(1.2, () => !s.rope || s.rope.len <= 70); if (s.status !== 'play') continue;
      const pn = s.rope && o.panel && panele(s, def, gordu);
      if (pn) { E.release(s); gordu.add(pn); if (o.sahte) run(o.gec); else { const b = s.tutus.say; run(1, () => s.rope || s.tutus.say > b); run(o.gec); if (o.tepe !== 0 && s.tutus.say > b) run(.5, () => s.rope || (s.p.y - s.p.py) / C.DT > -(o.tepe || 250)); } }
      else { run(o.as); if (s.status !== 'play') continue; E.release(s); run(o.gec); }
      if (s.status !== 'play') continue;
    }
    // geçidin panelini kancayla tutmaz: oradan boşluğa yetişilmez (paneli bilen oyuncu)
    const gp = q => g && g.p && !(s.gec && s.gec.gecti) && q.kind === 'wood' && q.y < g.f[1] && q.y > g.u[1] ? { kind: 'none' } : q;
    const L = gp(E.aim(s, .25)), R = gp(E.aim(s, .75)), p = L.rescue ? L : R.rescue ? R : var_(L) && var_(R) ? (L.y <= R.y ? L : R) : var_(L) ? L : var_(R) ? R : null;
    if (!p) { run(.1); continue; }
    E.press(s, p.x, p.y, { f: p.f, rescue: !!p.rescue, keep: !!p.miss }); run(.8, () => (s.rope && !s.hook) || !s.hook); if (s.status !== 'play') continue; if (p.miss) run(.3);
  }
  return { s, dusme, panel: s.tutus ? s.tutus.say : 0, uzak: s.tutus ? s.tutus.kul : 0, st: s.status, t: s.t, enHiz };
}
const ort = L => L.reduce((a, b) => a + b, 0) / L.length;
// yok: bugünkü kuyu; akis: panelin önünde yalnız erken bırakan (tutuşma yok); bil: pilot kuyusu, panele hiç uçmayan; kul: tutuşan. Geçitler çıkarılmış.
function bolum(no) {
  const L = HAL.map(([as, gec]) => { const h = ek => Object.assign({ as, gec }, ek), k = () => P.kur(no, G, true), duz = k(); delete duz.tutusur; return { yok: kos(G.createKisa(no), h()), akis: kos(duz, h({ panel: 1, sahte: 1 })), bil: kos(k(), h()), kul: kos(k(), h({ panel: 1 })) }; });
  const o = { deg: L.map(q => q.kul.panel), uzak: L.map(q => q.kul.uzak), kayip: 0 };
  for (const k of ['yok', 'akis', 'bil', 'kul']) { o[k] = ort(L.map(q => q[k].t)); o.kayip += L.filter(q => q[k].st !== 'won').length; }
  o.kazanc = 1 - o.kul / o.yok; return o;
}
module.exports = { kos, bolum, HAL };
if (require.main === module) {
  const T = { yok: 0, akis: 0, bil: 0, kul: 0 }, f = v => v.toFixed(1).padStart(8);
  console.log('Süreler sn, dört temponun ortalaması. tutuşan: her tempoda kaç kez; uzak: bugünkü menzille yetişilmeyen tutunuş.\nbölüm  tutuşan   uzak      bugün  bilmeyen  erken bırakan  tutuşan  kazanç');
  for (let no = 1; no <= 10; no++) { const o = bolum(no); for (const k in T) T[k] += o[k]; console.log(String(no).padStart(5), ' ' + o.deg.join('/'), ' ' + o.uzak.join('/'), f(o.yok), f(o.bil), '   ', f(o.akis), f(o.kul), ('%' + Math.round(100 * o.kazanc)).padStart(7) + (o.kayip ? '  GEÇEMEDİ ' + o.kayip : '')); }
  const y = k => '%' + (100 * (1 - T[k] / T.yok)).toFixed(1); console.log('toplam: bilmeyen ' + y('bil') + ', yalnız erken bırakma ' + y('akis') + ', tutuşan ' + y('kul'));
}
