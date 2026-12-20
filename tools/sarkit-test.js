// Sarkıt denemesi (v0.99.21, İstişare 10): "Sarkıt günü" kuralının etkisi. Aynı tohumlarla sarkıtsız ve sarkıtlı kuyu,
// hata.js'teki oyuncu modelleriyle. "Dikkatli" oyuncu sarkıtı görür: titreyen halkadan ayrılır, titreyen ya da düşen
// sarkıtın halkasına atılmaz (öbür yana bakar ya da bekler). "Kör" oyuncu sarkıtı hiç görmez.
// Ölçüt: hatasız dikkatli oyuncu hiç yanmamalı; sarkıt üreticinin rastgele sayılarını değiştirmemeli (halkalar aynı yerde).
//   node tools/sarkit-test.js [tohum sayısı, varsayılan 8]
const E = require('../js/engine.js');
const G = require('../js/gen.js');
const C = E.CFG;
const TOHUM = +process.argv[2] || 8, MAXT = 240, AYAR = { kor: true, cark: true, akinti: true };
function rng(seed) { let x = seed >>> 0 || 1; return () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296); }
const step = (s, sec, u) => { for (let i = 0; i < Math.round(sec / C.DT) && s.status === 'play'; i++) { E.step(s); if (s._sk && i % 30 === 0) s.rings.forEach(r => { if (r.sarkit) s._sk.add(r.x + ',' + r.y); }); if (u && u()) return; } };
function bekle(s, f, a) { if (!a.bekle) return a; if (a.k2) return E.k2BekleKos(s, a); const son = s.t + C.BEKLE_SN; while (s.status === 'play') { E.step(s); a = E.aim(s, f); if (!a.bekle || s.t >= son || s.p.y - s.p.py >= 0) break; } return a; }
function iyiTaraf(s) { const L = E.aim(s, 0.25), R = E.aim(s, 0.75), y = a => (a.bekle || a).y, ok = a => (a.kind !== 'none' && !a.miss) || a.bekle; return ok(L) && ok(R) ? (y(L) <= y(R) ? 0.25 : 0.75) : ok(L) ? 0.25 : ok(R) ? 0.75 : null; }
const halkaOf = (s, a) => s.rings.find(r => r.x === a.x && r.y === a.y) || null;
const tehlikeli = (s, rg) => !!(rg && rg.sarkit && ['uyari', 'dus'].includes(E.sarkitDurum(rg, s.t).evre));
const titriyor = s => !!(s.rope && s.rope.ref && s.rope.ref.sarkit && E.sarkitDurum(s.rope.ref, s.t).evre === 'uyari');

function oyna(seed, kural, tarz, dikkat, p) {
  const s = E.createSim(G.createEndless(seed, kural, AYAR)), r = rng(seed * 977 + Math.round(p * 1000)); s._sk = new Set();
  while (s.status === 'play' && s.t < MAXT) {
    let f = iyiTaraf(s);
    if (f == null) { step(s, 0.1); continue; }
    if (dikkat) {
      const a0 = E.aim(s, f);
      if (tehlikeli(s, halkaOf(s, a0.bekle || a0))) {
        const f2 = 1 - f, a2 = E.aim(s, f2);
        if (a2.kind !== 'none' && !a2.miss && !tehlikeli(s, halkaOf(s, a2.bekle || a2))) f = f2;
        else if (s.rope) { step(s, 0.1); continue; } // asılıyken bekle (kendi halkası titremiyorsa)
      }
    }
    if (r() < p) { if (!s.rope || r() < 0.5) f = 1 - f; else step(s, 0.9); }
    const a = bekle(s, f, E.aim(s, f));
    if (tarz === 'temkinli') E.release(s);
    E.press(s, a.x, a.y, { f: a.f, keep: !!a.miss });
    step(s, 0.8, () => (s.rope && !s.hook) || !s.hook);
    if (!s.rope) { step(s, 0.3); continue; }
    const kac = () => dikkat && titriyor(s); // ip koparsa (sarkıt) gerçek oyuncu gibi hemen yeniden basar
    if (tarz === 'temkinli') step(s, 1.6, () => !s.rope || kac() || (s.rope && s.rope.len <= C.MIN_LEN + 0.01 && Math.hypot(s.p.x - s.p.px, s.p.y - s.p.py) / C.DT < 120));
    else { step(s, 1.2, () => !s.rope || kac() || (s.rope && s.rope.len <= 60)); E.release(s); step(s, 0.08); }
  }
  return s;
}
let hataVar = false;
// 1) rastgele sayılar değişmemeli: sarkıtlı ve sarkıtsız kuyuda halkalar aynı yerde
for (let sd = 1; sd <= 3; sd++) {
  const a = E.createSim(G.createEndless(sd, null, AYAR)), b = E.createSim(G.createEndless(sd, G.KURAL_SARKIT, AYAR));
  for (let i = 0; i < 120 * 30; i++) { E.press(a, 180, a.p.y - 200, {}); E.press(b, 180, b.p.y - 200, {}); E.step(a); E.step(b); }
  const ka = a.rings.map(r => r.x + ',' + r.y).join(';'), kb = b.rings.map(r => r.x + ',' + r.y).join(';');
  if (ka !== kb) { console.log('HATA: tohum ' + sd + ' sarkıtla halkaların yeri değişti'); hataVar = true; }
}
// 2) oyuncu modelleri
const sat = (ad, kural, tarz, dikkat, p) => {
  let olu = 0, m = [], carp = 0, kil = 0, sarkit = 0;
  for (let sd = 1; sd <= TOHUM; sd++) { const s = oyna(sd, kural, tarz, dikkat, p); if (s.status === 'dead') olu++; m.push(E.meters(s)); carp += s.sarkitCarpti || 0; kil += s.sarkitKil || 0; sarkit += s._sk.size; }
  m.sort((a, b) => a - b);
  console.log(`${ad.padEnd(34)} yandı ${olu}/${TOHUM}, metre (ortanca) ${String(m[m.length >> 1]).padStart(5)}, sarkıt ${String(Math.round(sarkit / TOHUM)).padStart(3)}/koşu, çarpma ${(carp / TOHUM).toFixed(1)}, kıl payı ${(kil / TOHUM).toFixed(1)}`);
  return olu;
};
console.log('Sarkıtsız (karşılaştırma):');
for (const p of [0, 0.05]) { sat('  temkinli, hata %' + p * 100, null, 'temkinli', false, p); sat('  akış, hata %' + p * 100, null, 'akis', false, p); }
console.log('Sarkıt günü:');
for (const p of [0, 0.05]) {
  for (const tarz of ['temkinli', 'akis']) {
    const o = sat('  ' + tarz + ', dikkatli, hata %' + p * 100, G.KURAL_SARKIT, tarz, true, p);
    if (p === 0 && o > 0) { console.log('HATA: hatasız dikkatli oyuncu yandı (' + tarz + ')'); hataVar = true; }
    sat('  ' + tarz + ', kör, hata %' + p * 100, G.KURAL_SARKIT, tarz, false, p);
  }
}
if (hataVar) process.exit(1);
console.log('Tamam: sarkıt rastgele sayıları değiştirmiyor, hatasız dikkatli oyuncu yanmıyor');
