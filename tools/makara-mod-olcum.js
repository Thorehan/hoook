// Makara modlarda (v0.99.53, docs/sarnic-plan.md §6; Fable 06/12): Günlük Kuyu'da makaralı ve makarasız aynı tohumlar, model model.
//   node tools/makara-mod-olcum.js [tohum sayısı, varsayılan 12] [bitiş m, varsayılan 500]
// Günlük ayarı bugünkü gibi (kor, çark, akıntı, zincir halka) + makara. Gün kuralı yok (sade gün). Modeller tools/hata.js ve
// tools/sarnic-denge.js ile aynı; makarada bırakış: geç (tepede asılı kalır), pencere (doğru an), erken (rayın yarısı).
// Kurallar: hatasız oyuncu makaralı da yanmaz; tek taraf ve spam makarayla güçlenmez; makara rastgele sayı çekmez (yol aynı).
// Tek taraf kuralı yeni tampon kipinde denetlenir: makara Günlük'e en erken TAMPON_GUNLUK (2026-12-07) gününden girer, eski kip
// (def.tamponEski) makaralı günde hiç olmaz; eski kip satırları yalnız bilgi (24 tohumda 13. tohumda eski kipte hep sağa basan
// makarasız da 367 m'ye çıkıyor, makara onu 500 m'ye taşıyor).
// Kapışma (Yarış, 30 Saniye): MAKARA=1 node tools/kapisma-olcum.js 12 yaris|otuz ile makarasızına karşı.
const E = require('../js/engine.js');
const G = require('../js/gen.js');
const C = E.CFG;
const N = +process.argv[2] || 12, BITIS = (+process.argv[3] || 500) * 20, MAXT = 300;
function rng(seed) { let x = seed >>> 0 || 1; return () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296); }
const step = (s, sec, u) => { for (let i = 0; i < Math.round(sec / C.DT) && s.status === 'play'; i++) { E.step(s); if (s.rope && s.rope.ref && s.rope.ref.makara) s.mkT = s.t; if (s.startY - s.topY >= BITIS) return; if (u && u()) return; } };
function bekle(s, f, a) { if (!a.bekle) return a; if (a.k2) return E.k2BekleKos(s, a); const son = s.t + C.BEKLE_SN; while (s.status === 'play') { E.step(s); a = E.aim(s, f); if (!a.bekle || s.t >= son || s.p.y - s.p.py >= 0) break; } return a; }
function iyiTaraf(s) { const L = E.aim(s, 0.25), R = E.aim(s, 0.75), y = a => (a.bekle || a).y, ok = a => (a.kind !== 'none' && !a.miss) || a.bekle; return ok(L) && ok(R) ? (y(L) <= y(R) ? 0.25 : 0.75) : ok(L) ? 0.25 : ok(R) ? 0.75 : null; }
// v0.99.57: deneme aralığı MK_ARA (varsayılan oyundaki Günlük değeri 6); yan makara yeni halka ekler, yol aynı kalır
const ARA = +process.env.MK_ARA || 10;
const AYAR0 = { kor: true, cark: true, akinti: true, zincirHalka: true, makaraAra: ARA };
function def(seed, makara, eski) { const d = G.createEndless(seed, null, Object.assign({}, AYAR0, { makara })); if (eski) d.tamponEski = true; return d; }
function oyna(seed, makara, tarz, p, birak, eski) {
  const s = E.createSim(def(seed, makara, eski)), r = rng(seed * 977 + Math.round(p * 1000) + 3); let k = 0;
  const bitti = () => s.status !== 'play' || s.startY - s.topY >= BITIS || s.t >= MAXT;
  while (!bitti()) {
    if (tarz === 'spam') {
      const f = k++ % 2 ? 0.75 : 0.25, a = bekle(s, f, E.aim(s, f));
      E.press(s, a.x, a.y, { f, keep: !!a.miss }); step(s, 0.15 + (r() * 2 - 1) * 0.05); E.release(s); step(s, Math.max(0.02, 0.1 + (r() * 2 - 1) * 0.05)); continue;
    }
    if (tarz === 'sag' || tarz === 'sol') {
      const f = tarz === 'sag' ? 0.75 : 0.25, a = E.aim(s, f);
      if (!a.miss) E.release(s);
      E.press(s, a.x, a.y, { f, keep: !!a.miss });
      step(s, 0.8, () => (s.rope && !s.hook) || !s.hook);
      if (a.miss || !s.rope) { step(s, 0.3); continue; }
      step(s, 1.6, () => s.rope && s.rope.len <= C.MIN_LEN + 0.01 && !(s.rope.ref && s.rope.ref.makara && s.rope.ref.makara.v > 0) && Math.hypot(s.p.x - s.p.px, s.p.y - s.p.py) / C.DT < 120);
      continue;
    }
    let f = iyiTaraf(s);
    if (f == null) { step(s, 0.1); continue; }
    const havada = !s.rope;
    if (r() < p) { if (!havada || r() < 0.5) f = 1 - f; else step(s, 0.9); }
    const a = bekle(s, f, E.aim(s, f));
    if (!a.miss && tarz !== 'akis') E.release(s);
    E.press(s, a.x, a.y, { f, keep: !!a.miss });
    step(s, 0.8, () => (s.rope && !s.hook) || !s.hook);
    if (!s.rope || a.miss) { step(s, 0.3); continue; }
    const M = s.rope.ref && s.rope.ref.makara ? s.rope.ref : null;
    if (M && birak === 'pencere') { step(s, 3, () => !s.rope || s.rope.ref !== M || M.makara.pencere || (M.makara.v === 0 && M.y <= M.makara.ust)); if (s.rope && s.rope.ref === M && M.makara.pencere) { E.release(s); step(s, 1, () => (s.p.y - s.p.py) / C.DT > -250); continue; } }
    if (M && birak === 'erken') { step(s, 3, () => !s.rope || s.rope.ref !== M || M.y <= (M.makara.alt + M.makara.ust) / 2); if (s.rope && s.rope.ref === M && M.makara.v > 0) { E.release(s); step(s, 1, () => (s.p.y - s.p.py) / C.DT > -250); continue; } }
    if (tarz === 'akis' && !M) { step(s, 1.2, () => s.rope && s.rope.len <= 60); E.release(s); step(s, 0.08); continue; }
    step(s, 1.6, () => s.rope && s.rope.len <= C.MIN_LEN + 0.01 && !(s.rope.ref && s.rope.ref.makara && s.rope.ref.makara.v > 0) && Math.hypot(s.p.x - s.p.px, s.p.y - s.p.py) / C.DT < 120);
    if (s.rope && tarz === 'akis') { E.release(s); step(s, 0.08); }
  }
  const m = Math.round((s.startY - s.topY) / 20);
  return { mkOlum: s.status === 'dead' && s.mkT != null && s.t - s.mkT < 4, yandi: s.status === 'dead', vardi: m >= BITIS / 20, t: s.t, m, mSay: s.makaraSay || 0, mItis: s.makaraItis || 0, puan: E.score ? E.score(s) : 0, maxV: s.maxSpeed };
}
const orta = a => a.length ? a.slice().sort((x, y) => x - y)[a.length >> 1] : 0;
const MOD = [['hatasız geç', 'temkinli', 0, 'gec'], ['hatasız pencere', 'temkinli', 0, 'pencere'], ['erken bırakan', 'temkinli', 0, 'erken'],
  ['temkinli %5', 'temkinli', 0.05, 'gec'], ['temkinli %10', 'temkinli', 0.1, 'gec'], ['akış %5 pencere', 'akis', 0.05, 'pencere'], ['akış %5 geç', 'akis', 0.05, 'gec'], ['akış %10 pencere', 'akis', 0.1, 'pencere'],
  ['spam', 'spam', 0, null], ['spam eski', 'spam', 0, null, true], ['sağ', 'sag', 0, null], ['sol', 'sol', 0, null], ['sağ eski', 'sag', 0, null, true], ['sol eski', 'sol', 0, null, true]];
// makara sayısı ve yolun aynı kaldığı (rastgele sayı çekmez)
let mk = 0, ayni = 0, yan = 0, dug = 0;
for (let sd = 1; sd <= N; sd++) {
  const a = def(sd, false), b = def(sd, true), sa = E.createSim(a), sb = E.createSim(b);
  for (let y = 0; y > -BITIS - 1600; y -= 400) { sa.p.y = sb.p.y = y; a.extend(sa); b.extend(sb); }
  const m = sb.rings.filter(g => g.makara && g.makara.alt > -BITIS); mk += m.length; dug += b.path.filter(n => n.y > -BITIS).length;
  const ek = sb.rings.filter(g => g.yan).length; yan += m.filter(g => g.yan).length;
  if (a.path.length === b.path.length && a.path.every((n, i) => n.x === b.path[i].x && n.y === b.path[i].y) && sa.rings.length + ek === sb.rings.length) ayni++;
}
console.log(`Günlük Kuyu, ${N} tohum, bitiş ${BITIS / 20} m, aralık ${ARA}: makara ${(mk / N).toFixed(1)} / koşu (yan ${(yan / N).toFixed(1)}), ${(dug / Math.max(1, mk)).toFixed(1)} düğümde bir; yol aynı, halka farkı yalnız yan makara ${ayni}/${N}`);
console.log('  model              makarasız: vardı yandı süre   m    | makaralı: vardı yandı süre   m    binen doğru  | fark (sn)');
const sorun = [], R = {};
for (const [ad, tarz, p, birak, eski] of MOD) {
  const o0 = [], o1 = [];
  for (let sd = 1; sd <= N; sd++) { o0.push(oyna(sd, false, tarz, p, birak, eski)); o1.push(oyna(sd, true, tarz, p, birak, eski)); }
  const v0 = o0.filter(x => x.vardi), v1 = o1.filter(x => x.vardi), y0 = o0.filter(x => x.yandi).length, y1 = o1.filter(x => x.yandi).length;
  const t0 = v0.length ? orta(v0.map(x => x.t)) : null, t1 = v1.length ? orta(v1.map(x => x.t)) : null;
  // fark yalnız iki koşuda da varılan tohumlarda
  const f = []; for (let i = 0; i < N; i++) if (o0[i].vardi && o1[i].vardi) f.push(o1[i].t - o0[i].t);
  const sat = (v, y, t, o) => `${String(v.length).padStart(2)}/${N}  ${String(y).padStart(2)}    ${(t == null ? '-' : t.toFixed(1)).padStart(5)}  ${String(orta(o.map(x => x.m))).padStart(4)}`;
  const mo = o1.filter(x => x.mkOlum).length;
  console.log(`  ${ad.padEnd(18)} ${sat(v0, y0, t0, o0)}       | ${sat(v1, y1, t1, o1)}  ${String(o1.reduce((a, x) => a + x.mSay, 0)).padStart(4)}  ${String(o1.reduce((a, x) => a + x.mItis, 0)).padStart(4)}   | ${f.length ? (orta(f) >= 0 ? '+' : '') + orta(f).toFixed(1) : '-'}${mo ? '  (makaradan sonraki 4 sn içinde yanan ' + mo + ')' : ''}`);
  R[ad] = { fark: f.length ? orta(f) : 0, y0, y1 };
  if (ad.startsWith('hatasız') && y1 > y0) sorun.push(ad + ': makaralı ' + y1 + ' yandı (makarasız ' + y0 + ')');
  if ((tarz === 'sag' || tarz === 'sol') && !eski && orta(o1.map(x => x.m)) > orta(o0.map(x => x.m)) + 20) sorun.push(ad + ': tek taraf makarayla ' + orta(o1.map(x => x.m)) + ' m (makarasız ' + orta(o0.map(x => x.m)) + ')');
  if ((tarz === 'sag' || tarz === 'sol') && v1.length && !eski) sorun.push(ad + ': tek taraf ' + v1.length + ' koşuda bitişe vardı');
}
// v0.99.57 (Fable 07/12): spam makarayla temkinliden fazla kazanmaz (Günlük'te spam makarasız da temkinliden hızlı; fark büyümemeli);
// temkinli %10'un yanması belirgin artmaz (tohumların en çok %10'u kadar)
if (R.spam && R['temkinli %5'] && R.spam.fark < R['temkinli %5'].fark - 0.5) sorun.push(`spam makarayla ${(-R.spam.fark).toFixed(1)} sn kazanıyor, temkinli %5 ${(-R['temkinli %5'].fark).toFixed(1)} sn`);
if (R['temkinli %10'] && R['temkinli %10'].y1 > R['temkinli %10'].y0 + Math.max(1, Math.round(N / 10))) sorun.push(`temkinli %10 yanması ${R['temkinli %10'].y0} → ${R['temkinli %10'].y1}`);
console.log('\n' + (sorun.length ? 'SORUN:\n  ' + sorun.join('\n  ') : 'Kurallar tamam: hatasız makarayla yanmıyor, tek taraf makarayla güçlenmiyor.'));
process.exitCode = sorun.length ? 1 : 0;
