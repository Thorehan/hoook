// Parlak zincir (sıralı 1-2-3 ateşböceği) ölçümü: zincirli Hikâye bölümlerinde oyuncu modelleri zinciri ne kadar
// tamamlıyor, kaç zincir ateşböceğine hiç değmiyor. Toplanamayan zincir, Ateşböceği madalyasını (3 yıldız) imkânsız kılar.
//   node tools/zincir-olcum.js [deneme sayısı, varsayılan 4]
const E = require('../js/engine.js');
const G = require('../js/gen.js');
const T = require('../js/bolumler.js');
const C = E.CFG;
const N = +process.argv[2] || 4, MAXT = 240;
// deneme: ZINCIR_ORAN=0.7 ZINCIR_R=24 node tools/zincir-olcum.js
if (process.env.ZINCIR_ORAN) G.ZINCIR_AYAR.oran = +process.env.ZINCIR_ORAN;
if (process.env.ZINCIR_R) C.ZINCIR_R = +process.env.ZINCIR_R;
if (process.env.ZINCIR_HALKA_R) C.ZINCIR_HALKA_R = +process.env.ZINCIR_HALKA_R;
function rng(seed) { let x = seed >>> 0 || 1; return () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296); }
const step = (s, sec, u) => { for (let i = 0; i < Math.round(sec / C.DT) && s.status === 'play'; i++) { E.step(s); if (u && u()) return; } };
function bekle(s, f, a) { if (!a.bekle) return a; if (a.k2) return E.k2BekleKos(s, a); const son = s.t + C.BEKLE_SN; while (s.status === 'play') { E.step(s); a = E.aim(s, f); if (!a.bekle || s.t >= son || s.p.y - s.p.py >= 0) break; } return a; }
function iyiTaraf(s) { const L = E.aim(s, 0.25), R = E.aim(s, 0.75), y = a => (a.bekle || a).y, ok = a => (a.kind !== 'none' && !a.miss) || a.bekle; return ok(L) && ok(R) ? (y(L) <= y(R) ? 0.25 : 0.75) : ok(L) ? 0.25 : ok(R) ? 0.75 : null; }
// oyuncu: akış (ipi erken bırakır) ya da temkinli (asılı kalır); erken: bırakma uzunluğu (küçük = geç bırakır)
function oyna(def, tarz, sd, birak) {
  const s = E.createSim(def), r = rng(sd * 7919);
  while (s.status === 'play' && s.t < MAXT) {
    const f = iyiTaraf(s); if (f == null) { step(s, 0.1); continue; }
    const a = bekle(s, f, E.aim(s, f));
    if (tarz === 'temkinli') E.release(s);
    E.press(s, a.x, a.y, { f: a.f, keep: !!a.miss });
    step(s, 0.8, () => (s.rope && !s.hook) || !s.hook);
    if (!s.rope) { step(s, 0.3); continue; }
    if (tarz === 'temkinli') step(s, 1.6, () => !s.rope || (s.rope.len <= C.MIN_LEN + 0.01 && Math.hypot(s.p.x - s.p.px, s.p.y - s.p.py) / C.DT < 120));
    else { const L = birak + (r() * 2 - 1) * 12; step(s, 1.2, () => !s.rope || s.rope.len <= L); E.release(s); step(s, 0.08); }
  }
  return s;
}
const satirlar = [], ORT = {};
let toplamZ = 0, hicTamam = 0;
for (let n = 1; n <= T.kisaSayi * 2; n++) {
  const def = n <= T.kisaSayi ? G.createKisa(n) : G.createKisaIkinci(n - T.kisaSayi);
  const z = def.zincirSay || 0; if (!z) continue;
  toplamZ++;
  const sonuc = {};
  for (const [ad, tarz, birak] of [['akış erken', 'akis', 90], ['akış', 'akis', 60], ['akış geç', 'akis', 35], ['temkinli', 'temkinli', 0]]) {
    let tamam = 0, degdi = 0, gecti = 0;
    for (let d = 1; d <= N; d++) {
      const s = oyna(def, tarz, d, birak);
      tamam += s.zincir || 0; if (s.status === 'won') gecti++;
      degdi += s.fireflies.filter(f => f.zincir != null && f.got).length;
    }
    sonuc[ad] = { tamam: tamam / N, degdi: degdi / N, gecti };
    const o = ORT[ad] || (ORT[ad] = { t: 0, z: 0 }); o.t += tamam / N; o.z += z;
  }
  const enIyi = Math.max(...Object.values(sonuc).map(o => o.tamam));
  if (enIyi === 0) hicTamam++;
  satirlar.push(String(n).padStart(3) + ' ' + def.name.slice(0, 18).padEnd(18) + ' zincir ' + z + ' | ' +
    Object.entries(sonuc).map(([ad, o]) => ad + ' ' + o.tamam.toFixed(2) + '/' + z + ' (değdi ' + o.degdi.toFixed(1) + '/' + z * 3 + ')').join(' · ') + (enIyi === 0 ? '  ← hiçbir model tamamlayamadı' : ''));
}
console.log(satirlar.join('\n'));
console.log(`Zincirli bölüm ${toplamZ}; hiçbir modelin tamamlayamadığı ${hicTamam}; ortalama tamamlanan (model başına) ` + Object.entries(ORT).map(([k, v]) => k + ' %' + Math.round(100 * v.t / v.z)).join(' · '));
