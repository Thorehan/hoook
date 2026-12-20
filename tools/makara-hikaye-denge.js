// Makara Hikâye denge ölçümü (v0.99.57): makaralı Hikâye bölümlerinde (js/bolumler.js → MAKARA_TARIF) oyuncu modelleri.
//   MAKARA=1 node tools/makara-hikaye-denge.js [deneme sayısı, varsayılan 4] [bölüm no …]   (IKINCI=1: ikinci yolculuk, numara 1–83)
//   Bayraksız çalıştırılırsa aynı bölümlerin makarasız hâlini ölçer (önce/sonra karşılaştırması).
// Modeller tools/sarnic-denge.js ile aynı. Makarada bırakış: geç (tepede asılı kalır), pencere (doğru an), erken (rayın yarısı).
// Kurallar: hatasız oyuncu hiç yanmaz ve bitirir; tek taraf 0; spam temkinli %5'ten yavaş; doğru an geç bırakıştan hızlı.
const E = require('../js/engine.js');
const G = require('../js/gen.js'); const IK = process.env.IKINCI === '1'; const S = { bolum: no => IK ? G.createKisaIkinci(no) : G.createKisa(no), imzaNo: () => [], tarifNo: () => require('../js/bolumler.js').MAKARA_BOLUM };
const C = E.CFG;
const args = process.argv.slice(2).map(Number);
const N = args[0] || 4, SEC = args.slice(1), MAXT = 300;
function rng(seed) { let x = seed >>> 0 || 1; return () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296); }
const step = (s, sec, u) => { for (let i = 0; i < Math.round(sec / C.DT) && s.status === 'play'; i++) { E.step(s); if (u && u()) return; } };
function bekle(s, f, a) { if (!a.bekle) return a; if (a.k2) return E.k2BekleKos(s, a); const son = s.t + C.BEKLE_SN; while (s.status === 'play') { E.step(s); a = E.aim(s, f); if (!a.bekle || s.t >= son || s.p.y - s.p.py >= 0) break; } return a; }
const makaraMi = a => !!(a && a.ref && a.ref.makara);
function bas(s, a, f, o) { o.f = f; E.press(s, a.x, a.y, o); }
function iyiTaraf(s, yol) {
  const L = E.aim(s, 0.25), R = E.aim(s, 0.75), y = a => (a.bekle || a).y, ok = a => (a.kind !== 'none' && !a.miss) || a.bekle;
  if (L.rescue || R.rescue) return L.rescue ? 0.25 : 0.75;
  if (yol === 'ff') { const ff = a => !!(ok(a) && (a.bekle || a).ref && (a.bekle || a).ref.ff && !(a.bekle || a).ref.got && y(a) < s.p.y - 40); if (ff(L) !== ff(R)) return ff(L) ? 0.25 : 0.75; }
  if (ok(L) && ok(R) && makaraMi(L.bekle || L) !== makaraMi(R.bekle || R)) {
    if (yol === 'binen') return makaraMi(L.bekle || L) ? 0.25 : 0.75;
    if (yol === 'tirmanan' || yol === 'ff') return makaraMi(L.bekle || L) ? 0.75 : 0.25;
  }
  return ok(L) && ok(R) ? (y(L) <= y(R) ? 0.25 : 0.75) : ok(L) ? 0.25 : ok(R) ? 0.75 : null;
}
function oyna(def, tarz, p, seed, birak, yol, eski) {
  const dk = eski ? Object.assign({}, def, { tamponEski: true }) : def;
  let s = E.createSim(dk), ek = 0, donus = 0, bastan = 0, k = 0, mSay = 0, mItis = 0, maxV = 0;
  const r = rng(seed * 977 + Math.round(p * 1000) + 5);
  const topla = () => { mSay += s.makaraSay || 0; mItis += s.makaraItis || 0; maxV = Math.max(maxV, s.maxSpeed); };
  while (s.t + ek < MAXT) {
    if (s.status === 'won') break;
    if (s.status === 'dead') {
      if (E.fenerDon(s)) { donus++; ek += 1; continue; }
      topla(); const t0 = s.t + ek; s = E.createSim(dk); ek = t0 + 1; bastan++; continue;
    }
    if (tarz === 'spam') {
      const f = k++ % 2 ? 0.75 : 0.25, a = bekle(s, f, E.aim(s, f));
      bas(s, a, f, { keep: !!a.miss }); step(s, 0.15 + (r() * 2 - 1) * 0.05); E.release(s); step(s, Math.max(0.02, 0.1 + (r() * 2 - 1) * 0.05)); continue;
    }
    if (tarz === 'sag' || tarz === 'sol') {
      const f = tarz === 'sag' ? 0.75 : 0.25, a = E.aim(s, f);
      if (!a.miss) E.release(s);
      bas(s, a, f, { keep: !!a.miss, rescue: !!a.rescue });
      step(s, 0.8, () => (s.rope && !s.hook) || !s.hook);
      if (a.miss || !s.rope) { step(s, 0.3); continue; }
      step(s, 1.6, () => (s.rope && s.rope.len <= C.MIN_LEN + 0.01 && Math.hypot(s.p.x - s.p.px, s.p.y - s.p.py) / C.DT < 120));
      continue;
    }
    let f = iyiTaraf(s, yol);
    if (f == null) { step(s, 0.1); continue; }
    const havada = !s.rope;
    if (r() < p) { if (!havada || r() < 0.5) f = 1 - f; else step(s, 0.9); }
    const a = bekle(s, f, E.aim(s, f));
    if (!a.miss && tarz !== 'akis') E.release(s);
    bas(s, a, f, { keep: !!a.miss, rescue: !!a.rescue });
    step(s, 0.8, () => (s.rope && !s.hook) || !s.hook);
    if (!s.rope || a.miss) { step(s, 0.3); continue; }
    const M = s.rope.ref && s.rope.ref.makara ? s.rope.ref : null;
    if (M && birak === 'pencere') { step(s, 3, () => !s.rope || s.rope.ref !== M || M.makara.pencere || (M.makara.v === 0 && M.y <= M.makara.ust)); if (s.rope && s.rope.ref === M && M.makara.pencere) { E.release(s); step(s, 1, () => (s.p.y - s.p.py) / C.DT > -250); continue; } }
    if (M && birak === 'erken') { step(s, 3, () => !s.rope || s.rope.ref !== M || M.y <= (M.makara.alt + M.makara.ust) / 2); if (s.rope && s.rope.ref === M && M.makara.v > 0) { E.release(s); step(s, 1, () => (s.p.y - s.p.py) / C.DT > -250); continue; } }
    if (tarz === 'akis' && !M) { step(s, 1.2, () => s.rope && s.rope.len <= 60); E.release(s); step(s, 0.08); continue; }
    const korSinir = () => s.rope && s.rope.korBas != null && s.t >= s.rope.korBas + C.KOR_SN - 0.45;
    step(s, 1.6, () => korSinir() || (s.rope && s.rope.len <= C.MIN_LEN + 0.01 && !(s.rope.ref && s.rope.ref.makara && s.rope.ref.makara.v > 0) && Math.hypot(s.p.x - s.p.px, s.p.y - s.p.py) / C.DT < 120));
    if (!s.rope) continue;
    step(s, 0.35, korSinir); if (tarz === 'yavas' && s.rope) step(s, 1.35, korSinir);
  }
  topla();
  const ff = E.fireflyCount ? E.fireflyCount(s) : 0, ffT = s.fireflies.length;
  return {
    won: s.status === 'won', t: s.t + ek, donus, bastan, mSay, mItis, maxV,
    mFF: s.status === 'won' && ffT > 0 && ff >= ffT, mKus: s.status === 'won' && s.shots - s.misses <= def.par && !s.donus && !bastan, mAkis: s.status === 'won' && s.maxCombo >= def.flow,
    atis: s.shots - s.misses, combo: s.maxCombo,
    metre: Math.max(0, Math.round((s.startY - s.topY) / 20)), boy: Math.round((s.startY - s.goal.y) / 20)
  };
}
const orta = a => a.length ? a.slice().sort((x, y) => x - y)[a.length >> 1] : 0;
const MOD = [['hatasız geç', 'temkinli', 0, N, 'gec'], ['hatasız pencere', 'temkinli', 0, N, 'pencere'], ['erken bırakan', 'temkinli', 0, N, 'erken'],
  ['temkinli %5', 'temkinli', 0.05, N, 'gec'], ['temkinli %20', 'temkinli', 0.2, N, 'gec'], ['akış %5', 'akis', 0.05, N, 'pencere'], ['yavaş %5', 'yavas', 0.05, N, 'gec'],
  ['binen akış', 'akis', 0.05, N, 'pencere', 'binen'], ['tırmanan %5', 'temkinli', 0.05, N, 'gec', 'tirmanan'],
  ['toplayan geç', 'temkinli', 0, N, 'gec', 'ff'], ['toplayan doğru', 'temkinli', 0, N, 'pencere', 'ff'], ['toplayan akış', 'akis', 0.05, N, 'pencere', 'ff'],
  ['spam', 'spam', 0, 4], ['spam eski', 'spam', 0, 4, null, null, true],
  ['sağ', 'sag', 0, 1], ['sol', 'sol', 0, 1], ['sağ eski', 'sag', 0, 1, null, null, true], ['sol eski', 'sol', 0, 1, null, null, true]];
const ozet = { tekGecen: [], hatasizYanan: [], hatasizKalan: [], spamHizli: [], pencereYavas: [], ffYok: [] };
const liste = SEC.length ? SEC : S.imzaNo().concat(S.tarifNo()).sort((a, b) => a - b);
for (const no of liste) {
  const def = S.bolum(no);
  if (!def) { console.log(`\n${no}: bölüm yok`); continue; }
  const ffT = def.fireflies.filter(f => f[2] == null).length + def.rings.filter(r => r[2] === 'ff').length, mk = def.rings.filter(r => r[2] === 'makara').length;
  console.log(`\n${no} · ${def.name} (${Math.round((def.start[1] - def.goal[1]) / 20)} m, ${def.suTakip ? 'izleyen su ' + def.suTakip.bas + ' m' : def.water ? 'su ' + def.water + ' birim/sn' : 'susuz'}, makara ${mk}, par ${def.par}, akış x${def.flow}, ateşböceği ${ffT}${def.fireflies.some(f => f[2] != null) ? ', zincir' : ''})`);
  console.log('  model             geçen  süre    dönüş  atış  akış  binen · doğru an  en yüksek hız  madalya: ateşböceği · Kusursuz · Akış');
  const sure = {}; let ffAl = false;
  for (const [ad, tarz, p, n, birak, yol, eski] of MOD) {
    const o = []; for (let k = 1; k <= n; k++) o.push(oyna(def, tarz, p, no * 31 + k, birak, yol, eski));
    const kaz = o.filter(x => x.won), kn = kaz.length;
    if (tarz !== 'spam' && tarz !== 'sag' && tarz !== 'sol' && kaz.some(x => x.mFF)) ffAl = true;
    if ((tarz === 'sag' || tarz === 'sol') && kn) ozet.tekGecen.push(no + ' ' + ad);
    if (ad.startsWith('hatasız')) { if (o.some(x => x.donus + x.bastan > 0)) ozet.hatasizYanan.push(no + ' ' + ad); if (kn < n) ozet.hatasizKalan.push(no + ' ' + ad); }
    sure[ad] = kn === n ? orta(kaz.map(x => x.t)) : Infinity;
    const st = kn ? orta(kaz.map(x => x.t)).toFixed(1) + ' sn' : '%' + Math.round(100 * orta(o.map(x => x.metre)) / Math.max(1, o[0].boy));
    const md = k => kn ? Math.round(100 * kaz.filter(x => x[k]).length / kn) + '%' : '-';
    console.log(`  ${ad.padEnd(17)} ${(kn + '/' + n).padEnd(6)} ${st.padEnd(7)} ${String(orta(o.map(x => x.donus + x.bastan))).padEnd(6)} ${String(orta(o.map(x => x.atis))).padEnd(5)} ${('x' + orta(o.map(x => x.combo))).padEnd(5)} ${String(orta(o.map(x => x.mSay))).padEnd(5)} · ${String(orta(o.map(x => x.mItis))).padEnd(9)} ${(E.speedMs(orta(o.map(x => x.maxV))).toFixed(0) + ' m/sn').padEnd(14)} ${md('mFF')} · ${md('mKus')} · ${md('mAkis')}`);
  }
  if (Math.min(sure['spam'], sure['spam eski']) < sure['temkinli %5']) ozet.spamHizli.push(no);
  if (ffT && !ffAl) ozet.ffYok.push(no);
  if (!(sure['hatasız pencere'] < sure['hatasız geç'])) ozet.pencereYavas.push(no);
}
console.log(`\nÖzet (${liste.length} bölüm): tek taraf geçen ${ozet.tekGecen.length ? ozet.tekGecen.join(', ') : 0} · hatasız yanan ${ozet.hatasizYanan.join(', ') || 0} · hatasız bitiremeyen ${ozet.hatasizKalan.join(', ') || 0}`);
console.log(`  spam temkinli %5'ten hızlı: ${ozet.spamHizli.join(', ') || 'yok'} · doğru an geç bırakıştan hızlı değil: ${ozet.pencereYavas.join(', ') || 'yok'} · ateşböceği madalyasını hiçbir modelin alamadığı: ${ozet.ffYok.join(', ') || 'yok'}`);
if (ozet.tekGecen.length || ozet.hatasizYanan.length || ozet.hatasizKalan.length) process.exitCode = 1;
