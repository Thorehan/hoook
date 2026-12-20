// Yüzen halka denemesi ölçümü (Sarnıç Paket 1, Aşama 1): js/sarnic.js deneme bölümlerinde oyuncu modelleri.
//   node tools/yuzen-olcum.js [deneme sayısı, varsayılan 6]
// Modeller tools/hikaye-denge.js ile aynı (temkinli %0/%5/%20, akış %5, yavaş %5, spam, sağ, sol); ayrıca karar için iki tutum:
//   binen    : şamandıra bir yanda menzildeyse onu seçer (bekler ve biner)
//   tırmanan : başka yol varsa şamandırayı seçmez
// Kurallar: hatasız oyuncu (temkinli %0) hiç yanmaz; tek taraf hiçbir bölümü geçmez; spam düşünen oyuncudan (akış) belirgin yavaş.
// Çıktı: geçen/deneme, süre ortancası, dönüş (fener/baştan), şamandıraya binen koşu oranı ve binme süresi, madalyalar (ateşböceği, Kusursuz, Akış).
const E = require('../js/engine.js');
const S = require('../js/sarnic.js');
const C = E.CFG;
const N = +process.argv[2] || 6, MAXT = 300;
function rng(seed) { let x = seed >>> 0 || 1; return () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296); }
const step = (s, sec, u) => { for (let i = 0; i < Math.round(sec / C.DT) && s.status === 'play'; i++) { E.step(s); if (u && u()) return; } };
function bekle(s, f, a) { if (!a.bekle) return a; if (a.k2) return E.k2BekleKos(s, a); const son = s.t + C.BEKLE_SN; while (s.status === 'play') { E.step(s); a = E.aim(s, f); if (!a.bekle || s.t >= son || s.p.y - s.p.py >= 0) break; } return a; }
const yuzenMi = a => !!(a && a.ref && a.ref.yuzen);
function iyiTaraf(s, tutum) {
  const L = E.aim(s, 0.25), R = E.aim(s, 0.75), y = a => (a.bekle || a).y, ok = a => (a.kind !== 'none' && !a.miss) || a.bekle;
  if (L.rescue || R.rescue) return L.rescue ? 0.25 : 0.75;
  if (ok(L) && ok(R) && yuzenMi(L) !== yuzenMi(R)) {
    if (tutum === 'binen') return yuzenMi(L) ? 0.25 : 0.75;
    if (tutum === 'tirmanan') return yuzenMi(L) ? 0.75 : 0.25;
  }
  return ok(L) && ok(R) ? (y(L) <= y(R) ? 0.25 : 0.75) : ok(L) ? 0.25 : ok(R) ? 0.75 : null;
}
function oyna(def, tarz, p, seed, tutum) {
  let s = E.createSim(def), ek = 0, donus = 0, bastan = 0, k = 0, yuzen = 0, yuzenSure = 0;
  const r = rng(seed * 977 + Math.round(p * 1000) + 5);
  const topla = () => { yuzen += s.yuzenSay || 0; yuzenSure += s.yuzenSure || 0; };
  while (s.t + ek < MAXT) {
    if (s.status === 'won') break;
    if (s.status === 'dead') {
      if (def.fenerli && E.fenerDon(s)) { donus++; ek += 1; continue; }
      topla(); const t0 = s.t + ek; s = E.createSim(def); ek = t0 + 1; bastan++; continue;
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
    let f = iyiTaraf(s, tutum);
    if (f == null) { step(s, 0.1); continue; }
    const havada = !s.rope;
    if (r() < p) { if (!havada || r() < 0.5) f = 1 - f; else step(s, 0.9); }
    const a = bekle(s, f, E.aim(s, f));
    if (!a.miss && tarz !== 'akis') E.release(s);
    E.press(s, a.x, a.y, { f: a.f, keep: !!a.miss, rescue: !!a.rescue });
    step(s, 0.8, () => (s.rope && !s.hook) || !s.hook);
    if (!s.rope || a.miss) { step(s, 0.3); continue; }
    // binen: şamandıraya tutununca tavana ~70 birim kalana dek bekler (su taşır), sonra sıradakine
    if (tutum === 'binen' && s.rope.ref && s.rope.ref.yuzen) { const Y = s.rope.ref; step(s, 30, () => !s.rope || s.rope.ref !== Y || Y.y <= Y.yuzen.tavan + 70); continue; }
    if (tarz === 'akis' && !(s.rope.ref && s.rope.ref.yuzen)) { step(s, 1.2, () => s.rope && s.rope.len <= 60); E.release(s); step(s, 0.08); continue; }
    const korSinir = () => s.rope && s.rope.korBas != null && s.t >= s.rope.korBas + C.KOR_SN - 0.45;
    step(s, 1.6, () => korSinir() || (s.rope && s.rope.len <= C.MIN_LEN + 0.01 && Math.hypot(s.p.x - s.p.px, s.p.y - s.p.py) / C.DT < 120));
    if (!s.rope) continue;
    step(s, 0.35, korSinir); if (tarz === 'yavas' && s.rope) step(s, 1.35, korSinir);
  }
  topla();
  const ff = s.fireflies.filter(x => x.got).length, ffT = s.fireflies.length;
  return {
    won: s.status === 'won', t: s.t + ek, donus, bastan, yuzen, yuzenSure,
    mFF: s.status === 'won' && ff >= ffT, mKus: s.status === 'won' && s.shots - s.misses <= def.par && !s.donus && !bastan, mAkis: s.status === 'won' && s.maxCombo >= def.flow,
    metre: Math.max(0, Math.round((s.startY - s.topY) / 20)), boy: Math.round((s.startY - s.goal.y) / 20)
  };
}
const orta = a => a.length ? a.slice().sort((x, y) => x - y)[a.length >> 1] : 0;
const MOD = [['hatasız', 'temkinli', 0, N], ['temkinli %5', 'temkinli', 0.05, N], ['temkinli %20', 'temkinli', 0.2, N], ['akış %5', 'akis', 0.05, N], ['yavaş %5', 'yavas', 0.05, N],
  ['binen %5', 'temkinli', 0.05, N, 'binen'], ['tırmanan %5', 'temkinli', 0.05, N, 'tirmanan'], ['binen akış', 'akis', 0.05, N, 'binen'], ['tırmanan akış', 'akis', 0.05, N, 'tirmanan'],
  ['spam', 'spam', 0, 4], ['sağ', 'sag', 0, 1], ['sol', 'sol', 0, 1]];
const ozet = { tekGecen: 0, spamGecen: 0, hatasizYanan: 0, hatasizKalan: 0 };
for (let i = 1; i <= S.denemeSayi; i++) {
  const def = S.deneme(i);
  console.log(`\nD${i} · ${def.name} (${Math.round((def.start[1] - def.goal[1]) / 20)} m, su ${def.water} birim/sn, par ${def.par}, akış x${def.flow}, ateşböceği ${def.fireflies.length + def.rings.filter(r => r[2] === 'ff').length})`);
  console.log('  model            geçen  süre   dönüş  şamandıra (koşu · binme sn)  madalya: ateşböceği · Kusursuz · Akış');
  for (const [ad, tarz, p, n, tutum] of MOD) {
    const o = []; for (let k = 1; k <= n; k++) o.push(oyna(def, tarz, p, i * 31 + k, tutum));
    const kaz = o.filter(x => x.won), kn = kaz.length;
    if ((tarz === 'sag' || tarz === 'sol') && kn) ozet.tekGecen++;
    if (tarz === 'spam' && kn) ozet.spamGecen++;
    if (ad === 'hatasız') { if (o.some(x => x.donus + x.bastan > 0)) ozet.hatasizYanan++; if (kn < n) ozet.hatasizKalan++; }
    const sure = kn ? orta(kaz.map(x => x.t)).toFixed(0) + ' sn' : '%' + Math.round(100 * orta(o.map(x => x.metre)) / Math.max(1, o[0].boy));
    const yz = o.filter(x => x.yuzen > 0).length, ys = orta(o.filter(x => x.yuzen > 0).map(x => x.yuzenSure));
    const md = k => kn ? Math.round(100 * kaz.filter(x => x[k]).length / kn) + '%' : '-';
    console.log(`  ${ad.padEnd(15)} ${(kn + '/' + n).padEnd(6)} ${sure.padEnd(6)} ${String(orta(o.map(x => x.donus + x.bastan))).padEnd(6)} ${(yz + '/' + n).padEnd(5)} · ${ys.toFixed(1).padEnd(20)} ${md('mFF')} · ${md('mKus')} · ${md('mAkis')}`);
  }
}
console.log(`\nÖzet: tek taraf geçen bölüm ${ozet.tekGecen}, spam geçen bölüm ${ozet.spamGecen}, hatasız oyuncunun yandığı bölüm ${ozet.hatasizYanan}, bitiremediği ${ozet.hatasizKalan}`);
if (ozet.tekGecen || ozet.hatasizYanan || ozet.hatasizKalan) process.exitCode = 1;
