// Makara halkası denemesi ölçümü (Sarnıç Paket 1, Aşama 1, v0.99.46): js/sarnic.js → makara deneme bölümlerinde oyuncu modelleri.
//   node tools/makara-olcum.js [deneme sayısı, varsayılan 6]
// Modeller tools/hikaye-denge.js ile aynı (temkinli %0/%5/%20, akış %5, yavaş %5, spam, sağ, sol). Makarada bırakış tutumu:
//   geç     : halka durana dek asılı kalır (temkinli ve yavaş oyuncunun olağan davranışı: tepede durunca sıradakine atar)
//   pencere : halka altın parçaya girince bırakır (doğru an; akış oyuncusunun olağanı), fırlayışın tepesine yaklaşınca sıradakine atar
//   erken   : rayın yarısında bırakır (doğru andan önce; itiş yok)
// Yol seçimi (karar bölümü): binen makarayı, tırmanan halkaları seçer (iki yanda da hedef varsa).
// Kurallar: hatasız oyuncu hiç yanmaz; tek taraf hiçbir bölümü geçmez (iki tampon kipinde, v0.99.50); spam düşünen oyuncudan belirgin yavaş;
// doğru anda bırakış (pencere) geç ve erken bırakıştan hızlı.
const E = require('../js/engine.js');
const S = require('../js/sarnic.js');
const C = E.CFG;
const N = +process.argv[2] || 6, MAXT = 300;
function rng(seed) { let x = seed >>> 0 || 1; return () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296); }
const step = (s, sec, u) => { for (let i = 0; i < Math.round(sec / C.DT) && s.status === 'play'; i++) { E.step(s); if (u && u()) return; } };
function bekle(s, f, a) { if (!a.bekle) return a; if (a.k2) return E.k2BekleKos(s, a); const son = s.t + C.BEKLE_SN; while (s.status === 'play') { E.step(s); a = E.aim(s, f); if (!a.bekle || s.t >= son || s.p.y - s.p.py >= 0) break; } return a; }
const makaraMi = a => !!(a && a.ref && a.ref.makara);
function iyiTaraf(s, yol) {
  const L = E.aim(s, 0.25), R = E.aim(s, 0.75), y = a => (a.bekle || a).y, ok = a => (a.kind !== 'none' && !a.miss) || a.bekle;
  if (L.rescue || R.rescue) return L.rescue ? 0.25 : 0.75;
  if (ok(L) && ok(R) && makaraMi(L.bekle || L) !== makaraMi(R.bekle || R)) {
    if (yol === 'binen') return makaraMi(L.bekle || L) ? 0.25 : 0.75;
    if (yol === 'tirmanan') return makaraMi(L.bekle || L) ? 0.75 : 0.25;
  }
  return ok(L) && ok(R) ? (y(L) <= y(R) ? 0.25 : 0.75) : ok(L) ? 0.25 : ok(R) ? 0.75 : null;
}
function oyna(def, tarz, p, seed, birak, yol, eski) {
  const dk = eski ? Object.assign({}, def, { tamponEski: true }) : def; // v0.99.50: "eski" giriş tamponu kipi (def.tamponEski)
  let s = E.createSim(dk), ek = 0, donus = 0, bastan = 0, k = 0, mSay = 0, mItis = 0, mSure = 0, maxV = 0;
  const r = rng(seed * 977 + Math.round(p * 1000) + 5);
  const topla = () => { mSay += s.makaraSay || 0; mItis += s.makaraItis || 0; mSure += s.makaraSure || 0; maxV = Math.max(maxV, s.maxSpeed); };
  while (s.t + ek < MAXT) {
    if (s.status === 'won') break;
    if (s.status === 'dead') {
      if (def.fenerli && E.fenerDon(s)) { donus++; ek += 1; continue; }
      topla(); const t0 = s.t + ek; s = E.createSim(dk); ek = t0 + 1; bastan++; continue;
    }
    if (tarz === 'spam') {
      const f = k++ % 2 ? 0.75 : 0.25, a = bekle(s, f, E.aim(s, f));
      E.press(s, a.x, a.y, { f: a.f, keep: !!a.miss }); step(s, 0.15 + (r() * 2 - 1) * 0.05); E.release(s); step(s, Math.max(0.02, 0.1 + (r() * 2 - 1) * 0.05)); continue;
    }
    if (tarz === 'sag' || tarz === 'sol') {
      const f = tarz === 'sag' ? 0.75 : 0.25, a = E.aim(s, f);
      if (!a.miss) E.release(s);
      E.press(s, a.x, a.y, { f: a.f, keep: !!a.miss, rescue: !!a.rescue });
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
    E.press(s, a.x, a.y, { f: a.f, keep: !!a.miss, rescue: !!a.rescue });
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
  const ff = s.fireflies.filter(x => x.got).length, ffT = s.fireflies.length;
  return {
    won: s.status === 'won', t: s.t + ek, donus, bastan, mSay, mItis, mSure, maxV,
    mFF: s.status === 'won' && ff >= ffT, mKus: s.status === 'won' && s.shots - s.misses <= def.par && !s.donus && !bastan, mAkis: s.status === 'won' && s.maxCombo >= def.flow,
    metre: Math.max(0, Math.round((s.startY - s.topY) / 20)), boy: Math.round((s.startY - s.goal.y) / 20)
  };
}
const orta = a => a.length ? a.slice().sort((x, y) => x - y)[a.length >> 1] : 0;
const MOD = [['hatasız geç', 'temkinli', 0, N, 'gec'], ['hatasız pencere', 'temkinli', 0, N, 'pencere'], ['erken bırakan', 'temkinli', 0, N, 'erken'],
  ['temkinli %5', 'temkinli', 0.05, N, 'gec'], ['temkinli %20', 'temkinli', 0.2, N, 'gec'], ['akış %5', 'akis', 0.05, N, 'pencere'], ['yavaş %5', 'yavas', 0.05, N, 'gec'],
  ['binen akış', 'akis', 0.05, N, 'pencere', 'binen'], ['tırmanan akış', 'akis', 0.05, N, 'pencere', 'tirmanan'],
  ['binen %5', 'temkinli', 0.05, N, 'pencere', 'binen'], ['tırmanan %5', 'temkinli', 0.05, N, 'gec', 'tirmanan'],
  ['spam', 'spam', 0, 4], ['sağ', 'sag', 0, 1], ['sol', 'sol', 0, 1], ['sağ eski', 'sag', 0, 1, null, null, true], ['sol eski', 'sol', 0, 1, null, null, true]];
const ozet = { tekGecen: 0, spamGecen: 0, hatasizYanan: 0, hatasizKalan: 0 };
for (let i = 1; i <= S.makaraSayi; i++) {
  const def = S.makara(i);
  console.log(`\nM${i} · ${def.name} (${Math.round((def.start[1] - def.goal[1]) / 20)} m, su ${def.water} birim/sn, par ${def.par}, akış x${def.flow}, ateşböceği ${def.fireflies.length + def.rings.filter(r => r[2] === 'ff').length})`);
  console.log('  model             geçen  süre    dönüş  makara (koşu · doğru an · taşınma sn)  en yüksek hız  madalya: ateşböceği · Kusursuz · Akış');
  for (const [ad, tarz, p, n, birak, yol, eski] of MOD) {
    const o = []; for (let k = 1; k <= n; k++) o.push(oyna(def, tarz, p, i * 31 + k, birak, yol, eski));
    const kaz = o.filter(x => x.won), kn = kaz.length;
    if ((tarz === 'sag' || tarz === 'sol') && kn) ozet.tekGecen++;
    if (tarz === 'spam' && kn) ozet.spamGecen++;
    if (ad.startsWith('hatasız')) { if (o.some(x => x.donus + x.bastan > 0)) ozet.hatasizYanan++; if (kn < n) ozet.hatasizKalan++; }
    const sure = kn ? orta(kaz.map(x => x.t)).toFixed(1) + ' sn' : '%' + Math.round(100 * orta(o.map(x => x.metre)) / Math.max(1, o[0].boy));
    const mk = o.filter(x => x.mSay > 0).length;
    const md = k => kn ? Math.round(100 * kaz.filter(x => x[k]).length / kn) + '%' : '-';
    console.log(`  ${ad.padEnd(17)} ${(kn + '/' + n).padEnd(6)} ${sure.padEnd(7)} ${String(orta(o.map(x => x.donus + x.bastan))).padEnd(6)} ${(mk + '/' + n).padEnd(5)} · ${String(orta(o.map(x => x.mItis))).padEnd(2)} · ${orta(o.map(x => x.mSure)).toFixed(1).padEnd(21)} ${(E.speedMs(orta(o.map(x => x.maxV))).toFixed(0) + ' m/sn').padEnd(14)} ${md('mFF')} · ${md('mKus')} · ${md('mAkis')}`);
  }
}
console.log(`\nÖzet: tek taraf geçen bölüm ${ozet.tekGecen}, spam geçen bölüm ${ozet.spamGecen}, hatasız oyuncunun yandığı bölüm ${ozet.hatasizYanan}, bitiremediği ${ozet.hatasizKalan}`);
if (ozet.tekGecen || ozet.hatasizYanan || ozet.hatasizKalan) process.exitCode = 1;

// Doğru an isabeti (v0.99.47): insan zamanlaması modeli. Oyuncu rayın altın parçasını görür ve ortasına denk bırakmaya çalışır;
// bırakış anı pencerenin ortasına göre normal dağılımlı sapar (σ, kayma: varsayımdır, ölçülmüş insan verisi değildir).
// "tepki" oyuncusu öngörmez, parlamayı görünce bırakır (tepki süresi 0,22 ± 0,05 sn): pencereyi tepkiyle yakalamak zor olmalı.
function zamanla(pay, profil, n, seed) {
  const d = () => ({ H: 1600, start: [180, 1520], goal: [180, 100], rects: [[16, 1540, 328, 40, 's']], rings: [[180, 1400, 'makara', 1000, pay]], asiliBasla: 50, dusus: 2000, comboHang: 0.55 });
  let s = E.createSim(d()), m = s.rings[0], t0 = null, t1 = null;
  E.press(s, m.x, m.y, {});
  for (let i = 0; i < 900 && t1 == null; i++) { E.step(s); if (m.makara.pencere && t0 == null) t0 = s.t; if (!m.makara.pencere && t0 != null) t1 = s.t; }
  const r = rng(seed); let isabet = 0;
  const normal = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
  for (let k = 0; k < n; k++) {
    const tr = profil.tepki ? t0 + profil.tepki + profil.s * normal() : (t0 + t1) / 2 + profil.kay + profil.s * normal();
    const q = E.createSim(d()), qm = q.rings[0]; E.press(q, qm.x, qm.y, {});
    while (q.t < tr && q.t < 6) E.step(q);
    E.release(q); if (q.makaraItis) isabet++;
  }
  return { sure: t1 - t0, oran: isabet / n };
}
const PROFIL = [['usta', { s: 0.03, kay: 0 }], ['dikkatli', { s: 0.06, kay: 0.02 }], ['temkinli', { s: 0.08, kay: 0.03 }], ['acemi', { s: 0.12, kay: 0.05 }], ['tepki', { s: 0.05, tepki: 0.22 }]];
console.log('\nDoğru an isabeti (insan zamanlaması modeli; σ ve kayma varsayım, 400 deneme)');
for (const [ad, pay] of [['M2–M4 (' + C.MAKARA_PENCERE + ' birim)', 0], ['M1 öğret (110 birim)', 110]]) {
  const sat = PROFIL.map(([pa, pr], i) => { const z = zamanla(pay, pr, 400, 7 + i); return { pa, z }; });
  console.log(`  ${ad.padEnd(22)} pencere ${sat[0].z.sure.toFixed(3)} sn · ` + sat.map(x => `${x.pa} %${Math.round(100 * x.z.oran)}`).join(' · '));
}
