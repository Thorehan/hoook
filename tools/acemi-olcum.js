// Erken bölümlerde acemi oyuncu ölçümü (Görev 7 A, v0.99.65; docs/sonme-inceleme.md). Oyuna dokunmaz, yalnız ölçer.
//   node tools/acemi-olcum.js [deneme sayısı, varsayılan 200] [bölümler, varsayılan 1-14]
//   DIZILIS=1 node tools/acemi-olcum.js 0 3,5   → bölümün halka dizilişi (yan, dikey/yatay aralık, % yükseklik)
// Her model her bölümü tek denemede oynar (kısa bölüm, fener yok); sönerse oyundaki ölçümle aynı biçimde "bölümün neresi"
// (başlangıçtan sönme anındaki yere yükseklik / bölüm boyu) yazılır. Dokunuş oyundaki gibi: parmak iner (press), kalkar (release, ip bırakılır).
// Modeller (insan davranışı varsayımları; ayrıntı docs/sonme-inceleme.md §2):
//   temkinli %20  : tools/hikaye-denge.js'teki model (hata: yanlış taraf ya da havada 0,9 sn bekleme)
//   savrul        : çekilirken rastgele bir yerde bırakır, 0,15–0,45 sn sonra basar; %10 yanlış taraf
//   savrul+zikzak : savrul + "sıra hep değişir" alışkanlığı (hedef bir öncekiyle aynı yandaysa %50 öbür yana)
//   savrul geç    : savrul, tepki 0,3–0,7 sn, ara sıra havada 0,4–0,9 sn bakar
//   sarıl-bırak   : halkaya kadar sarılır, asılı kalır, parmağı kaldırır (durgunken düşer), sonra basar; %10 yanlış taraf
//   kısa dokunuş  : basılı tutmaz (0,08–0,22 sn)
//   öğrenen sarıl : sarıl-bırak, yanlış taraf ilk dokunuşlarda yüksek, sonra azalır
// Ek: HIST=1 sönme yeri dağılımı, NEDEN=1 sönme nedeni, IZ=<tohum> adım adım iz, SPAM=1 spam ve tek taraf, MODEL='[...]' kendi modelin.
const E = require('../js/engine.js'), G = require('../js/gen.js'), C = E.CFG;
const N = process.argv[2] != null ? +process.argv[2] : 200;
const LISTE = (process.argv[3] || '1-14').split(',').flatMap(p => { const m = /^(\d+)-(\d+)$/.exec(p); if (!m) return [+p]; const a = []; for (let i = +m[1]; i <= +m[2]; i++) a.push(i); return a; });
function rng(seed) { let x = seed >>> 0 || 1; return () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296); }
const step = (s, sec, u) => { for (let i = 0; i < Math.round(sec / C.DT) && s.status === 'play'; i++) { E.step(s); if (u && u()) return; } };
function bekle(s, f, a) { if (!a.bekle) return a; if (a.k2) return E.k2BekleKos(s, a); const son = s.t + C.BEKLE_SN; while (s.status === 'play') { E.step(s); a = nisan(s, f); if (!a.bekle || s.t >= son || s.p.y - s.p.py >= 0) break; } return a; }
function iyiTaraf(s) {
  const L = E.aim(s, 0.25), R = E.aim(s, 0.75), y = a => (a.bekle || a).y, ok = a => (a.kind !== 'none' && !a.miss) || a.bekle;
  if (L.rescue || R.rescue) return L.rescue ? 0.25 : 0.75;
  return ok(L) && ok(R) ? (y(L) <= y(R) ? 0.25 : 0.75) : ok(L) ? 0.25 : ok(R) ? 0.75 : null;
}
// Seçenek denemesi (yalnız bu araçta, oyunun kendisi değişmez):
//   DUSUS=800   → düşüş sınırı 520 yerine 800 birim     BOSKILIT=0 → boş atış kilidi 0,4 yerine 0 sn
//   HAVADA=1    → havadayken basılan yanda hedef yoksa kanca öbür yandaki hedefe gider (havada boş atış yok)
const kur0 = no => no > 83 ? G.createKisaIkinci(no - 83) : G.createKisa(no); // 84–166 ikinci yolculuk
const kur = no => { const d = kur0(no); if (process.env.DUSUS) d.dusus = +process.env.DUSUS; if (process.env.BOSKILIT) d.bosKilit = +process.env.BOSKILIT; return d; };
const nisan = (s, f) => { const a = E.aim(s, f); if (process.env.HAVADA === '1' && !s.rope && a.miss) { const b = E.aim(s, 1 - f); if (!b.miss && b.kind !== 'none') return b; } return a; };
const U = (r, a, b) => a + (b - a) * r();
const nerede = s => Math.max(0, Math.min(1, (s.startY - s.p.y) / Math.max(1, s.startY - s.goal.y)));
const enYuksek = s => Math.max(0, Math.min(1, (s.startY - s.topY) / Math.max(1, s.startY - s.goal.y)));

function oyna(def, m, seed) {
  const s = E.createSim(def), r = rng(seed);
  let sonYan = null, hata = 0, bas = 0; const iz = { bos: -9, birak: -9, durgun: false, enAlt: 0, asagi: -9 };
  while (s.status === 'play' && s.t < 120) {
    let f = m.tarz === 'spam' || m.tarz === 'sag' || m.tarz === 'sol' ? 0.5 : iyiTaraf(s);
    if (f == null) { step(s, 0.1); continue; }
    if (m.tarz === 'spam' || m.tarz === 'sag' || m.tarz === 'sol') { // tools/hikaye-denge.js ile aynı: sıralı sol-sağ kısa basış ya da hep aynı yan
      const ff = m.tarz === 'sag' ? 0.75 : m.tarz === 'sol' ? 0.25 : bas++ % 2 ? 0.75 : 0.25, a = m.tarz === 'spam' ? bekle(s, ff, nisan(s, ff)) : nisan(s, ff);
      if (m.tarz === 'spam') { E.press(s, a.x, a.y, { f: a.f, keep: !!a.miss }); step(s, 0.15 + (r() * 2 - 1) * 0.05); E.release(s); step(s, Math.max(0.02, 0.1 + (r() * 2 - 1) * 0.05)); continue; }
      if (!a.miss) E.release(s);
      E.press(s, a.x, a.y, { f: a.f, keep: !!a.miss, rescue: !!a.rescue });
      step(s, 0.8, () => (s.rope && !s.hook) || !s.hook);
      if (a.miss || !s.rope) { step(s, 0.3); continue; }
      step(s, 1.6, () => s.rope && s.rope.len <= C.MIN_LEN + 0.01 && Math.hypot(s.p.x - s.p.px, s.p.y - s.p.py) / C.DT < 120);
      continue;
    }
    if (m.tarz === 'temkinli') { // tools/hikaye-denge.js ile aynı
      const havada = !s.rope;
      if (r() < m.p) { if (!havada || r() < 0.5) f = 1 - f; else step(s, 0.9); }
      const a = bekle(s, f, E.aim(s, f));
      if (!a.miss) E.release(s);
      E.press(s, a.x, a.y, { f: a.f, keep: !!a.miss, rescue: !!a.rescue });
      step(s, 0.8, () => (s.rope && !s.hook) || !s.hook);
      if (!s.rope || a.miss) { step(s, 0.3); continue; }
      step(s, 1.6, () => (s.rope && s.rope.len <= C.MIN_LEN + 0.01 && Math.hypot(s.p.x - s.p.px, s.p.y - s.p.py) / C.DT < 120) || (!s.rope && !s.hook && s.springs > 0 && s.p.y - s.p.py > -0.4));
      if (s.rope) step(s, 0.35);
      continue;
    }
    // acemi modelleri: dokunuş = bas (parmak iner) + tut + bırak (parmak kalkar; oyunda pointerup ipi bırakır)
    if (m.zikzak && sonYan != null && f === sonYan && r() < m.zikzak) { f = 1 - f; hata++; } // "sıra hep değişir" alışkanlığı
    else if (r() < m.yanlis * (m.ogren ? 1 + m.ogren * Math.exp(-bas / 6) : 1)) { f = 1 - f; hata++; } // öğrenen: ilk dokunuşlarda hata çok, sonra azalır
    bas++;
    const a = bekle(s, f, nisan(s, f));
    if (a.miss) iz.bos = s.t;
    if (process.env.IZ && seed === +process.env.IZ) console.log(`  t ${s.t.toFixed(2)} ${s.rope ? 'asılı' : 'havada'} sınıra ${s.dusTop == null ? '-' : Math.round(s.dusTop + s.def.dusus - s.p.y)} vy ${Math.round((s.p.y - s.p.py) / C.DT)} bas ${f < 0.5 ? 'sol' : 'sağ'} → ${a.miss ? 'BOŞ' : a.rescue ? 'kurtarma' : a.kind + ' ' + Math.round(s.p.y - a.y) + ' yukarı'}`);
    if (!s.rope && s.p.y > iz.enAlt) iz.enAlt = s.p.y;
    E.press(s, a.x, a.y, { f: a.f, keep: !!a.miss, rescue: !!a.rescue });
    sonYan = f;
    if (m.tutus === 'kisa') step(s, U(r, 0.08, 0.22)); // kısa dokunuş: kanca tutar tutmaz parmak kalkar
    else {
      step(s, 0.8, () => (s.rope && !s.hook) || !s.hook); // kanca gider
      if (s.rope && !a.miss && s.dusTop != null && s.rope.y + C.MIN_LEN > s.dusTop + 60) iz.asagi = s.t; // en yüksek tutunmanın 3 m'den fazla altındaki halkaya tutundu
      if (s.rope && !a.miss) {
        if (m.tutus === 'savrul') { const kes = U(r, 0.15, 0.85), L0 = s.rope.len; step(s, 1.6, () => !s.rope || s.rope.len <= C.MIN_LEN + (L0 - C.MIN_LEN) * (1 - kes)); } // çekilirken bir yerde bırakır
        else { step(s, 1.6, () => s.rope && s.rope.len <= C.MIN_LEN + 0.01 && Math.hypot(s.p.x - s.p.px, s.p.y - s.p.py) / C.DT < 120); step(s, U(r, 0.2, 0.8)); } // sarılır, asılı kalır
      }
    }
    iz.durgun = !!(s.rope && Math.hypot(s.p.x - s.p.px, s.p.y - s.p.py) / C.DT < 120); iz.birak = s.t;
    E.release(s);
    step(s, U(r, m.tepki[0], m.tepki[1]) * (m.ogren ? 1 + 0.5 * Math.exp(-bas / 6) : 1)); // parmak kalktı; bir sonraki dokunuşa kadar geçen süre
    if (m.bekleyen && r() < m.bekleyen) step(s, U(r, 0.4, 0.9)); // ara sıra havada "nereye?" diye bakar
  }
  // sönme nedeni: son 1,5 sn içinde boş atış (yanlış taraf → kanca dönene kadar ve 0,4 sn kilit) mı, yoksa parmak kalktıktan sonraki dokunuş mu geç kaldı
  if (process.env.IZ && seed === +process.env.IZ) console.log(`  son: ${s.status} t ${s.t.toFixed(2)}`);
  const neden = s.status !== 'dead' ? '' : s.t - iz.bos < 1.5 ? 'bos' : iz.durgun ? 'durgun-gec' : 'savrul-gec';
  // Görev 8 sönme kartı için oyunun görebileceği ayrım: son 1,5 sn'de boş atış → 'bos'; son 3 sn'de aşağıdaki halkaya tutunma → 'asagi'; ikisi de varsa sonuncusu; yoksa 'genel'
  const kb = s.t - iz.bos < 1.5, ka = s.t - iz.asagi < 3;
  const kart = s.status !== 'dead' ? '' : kb && ka ? (iz.bos > iz.asagi ? 'bos' : 'asagi') : kb ? 'bos' : ka ? 'asagi' : 'genel';
  return { won: s.status === 'won', dead: s.status === 'dead', neden, kart, sure: s.status === 'dead' ? s.t - iz.birak : 0, nerede: s.status === 'dead' ? nerede(s) : null, enY: enYuksek(s), hata, t: s.t };
}
const MODEL = (process.env.MODEL ? JSON.parse(process.env.MODEL) : [
  { ad: 'temkinli %20', tarz: 'temkinli', p: 0.2 },
  { ad: 'savrul', tutus: 'savrul', yanlis: 0.1, tepki: [0.15, 0.45] },
  { ad: 'savrul+zikzak', tutus: 'savrul', yanlis: 0.1, zikzak: 0.5, tepki: [0.15, 0.45] },
  { ad: 'savrul geç', tutus: 'savrul', yanlis: 0.1, tepki: [0.3, 0.7], bekleyen: 0.15 },
  { ad: 'sarıl-bırak', tutus: 'saril', yanlis: 0.1, tepki: [0.15, 0.45] },
  { ad: 'kısa dokunuş', tutus: 'kisa', yanlis: 0.1, tepki: [0.1, 0.35] },
  ...(process.env.SPAM ? [{ ad: 'spam', tarz: 'spam' }, { ad: 'sadece sağ', tarz: 'sag' }, { ad: 'sadece sol', tarz: 'sol' }] : []),
  { ad: 'öğrenen sarıl', tutus: 'saril', yanlis: 0.06, ogren: 3, tepki: [0.15, 0.45] },
]);

if (process.env.DIZILIS === '1') {
  for (const no of LISTE) {
    const d = kur(no), top = d.start[1] - d.goal[1];
    console.log(`\n${no} ${d.name} · boy ${Math.round(top / 20)} m · halka ${d.rings.length} · düşüş sınırı ${d.dusus} birim (${d.dusus / 20} m)`);
    let onceki = { x: d.start[0], y: d.start[1] }, oncekiYon = 0;
    d.route.forEach((st, i) => {
      const x = st[1], y = st[2], yan = x < 180 ? 'S' : 'Ğ', dy = Math.round(onceki.y - y), dx = Math.round(x - onceki.x);
      const yon = Math.sign(x - onceki.x), ayni = i > 0 && yon === oncekiYon; oncekiYon = yon; // dokunuş tarafı Çıra'ya göre: bir önceki halkayla aynı tarafa mı basılır

      console.log(`  ${String(i + 1).padStart(2)} %${String(Math.round(100 * (d.start[1] - y) / top)).padStart(3)} ${yan} x${String(Math.round(x)).padStart(4)} dy ${String(dy).padStart(4)} dx ${String(dx).padStart(5)}${ayni ? '  aynı taraf' : ''}${Math.hypot(dx, dy) > C.HOOK_MAX ? '  MENZİL DIŞI' : ''}`);
      onceki = { x, y };
    });
  }
  process.exit(0);
}

const NED = [], HIS = [], KRT = [];
console.log(`Acemi ölçümü · ${N} deneme · tek deneme geçme % · sönme % · sönme yeri ortanca (oyundaki "bölümün neresi")`);
console.log('Bölüm            ' + MODEL.map(m => m.ad.padEnd(22)).join(''));
for (const no of LISTE) {
  const d = kur(no);
  const h = MODEL.map((m, mi) => {
    const o = []; for (let k = 1; k <= N; k++) o.push(oyna(d, m, no * 7919 + k * 31 + mi * 1000003));
    const g = o.filter(x => x.won).length, dd = o.filter(x => x.dead), ner = dd.map(x => x.nerede).sort((a, b) => a - b);
    const med = ner.length ? ner[ner.length >> 1] : null;
    if (process.env.KART) { const say = {}; dd.forEach(x => say[x.kart] = (say[x.kart] || 0) + 1); KRT.push(`${String(no).padStart(3)} ${m.ad.padEnd(14)} ` + ['bos', 'asagi', 'genel'].map(k => k + ' ' + Math.round(100 * (say[k] || 0) / Math.max(1, dd.length)) + '%').join(' · ') + ` (${dd.length} sönme)`); }
    if (process.env.HIST) { const b = Array(10).fill(0); ner.forEach(v => b[Math.min(9, Math.floor(v * 10))]++); HIS.push(`${String(no).padStart(3)} ${m.ad.padEnd(14)} ` + b.map(v => String(v).padStart(4)).join('')); }
    if (process.env.NEDEN) { const say = {}; dd.forEach(x => say[x.neden] = (say[x.neden] || 0) + 1); NED.push(`${no} ${m.ad}: ` + Object.entries(say).map(([k, v]) => k + ' ' + Math.round(100 * v / Math.max(1, dd.length)) + '%').join(' · ') + ` · bırakıştan sönmeye ort. ${(dd.reduce((t, x) => t + x.sure, 0) / Math.max(1, dd.length)).toFixed(2)} sn`); }
    return `${String(Math.round(100 * g / N)).padStart(3)}% ${String(Math.round(100 * dd.length / N)).padStart(3)}% ${med == null ? '   -' : String(Math.round(med * 100)).padStart(3) + '%'}`.padEnd(22);
  });
  console.log(`${String(no).padStart(2)} ${d.name.slice(0, 13).padEnd(14)} ${h.join('')}`);
}
if (NED.length) console.log(['', 'Sönme nedeni (bos: son 1,5 sn içinde boş atış · durgun-gec: asılı dururken bıraktı, sonraki dokunuş geç · savrul-gec: savrulurken bıraktı, sonraki dokunuş geç)'].concat(NED).join('\n'));
if (HIS.length) console.log(['', 'Sönme yeri dağılımı (sönme sayısı; %0–10, %10–20 … %90–100)'].concat(HIS).join('\n'));
if (KRT.length) console.log(['', 'Sönme kartı ayrımı (KART=1; bos: son 1,5 sn boş atış · asagi: son 3 sn aşağıdaki halkaya tutunma · genel: ikisi de yok)'].concat(KRT).join('\n'));
