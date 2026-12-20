// İlk bölge pilotu ölçümü (Görev 26, v0.99.92; docs/pilot-bolge1.md §6). Pilot tarifleriyle (PILOT=1 kendiliğinden açılır):
// her oyuncu modeli bölümleri sırayla oynar; geçene kadar baştan dener (en çok 5 dk). İlk geçişteki madalyalar → yıldız; su sönmeleri;
// soru madalyasının (tarifteki bag) alınma oranı. Sonunda 1–17 ilk geçiş yıldız toplamı (yıldız kapısı taslağı için) ve kapıya eksik.
//   node tools/pilot-olcum.js [deneme sayısı, varsayılan 4] [ilk] [son]     (PILOT=1 kendiliğinden; son varsayılan 17)
//   PILOT_KAPI=30 node tools/pilot-olcum.js   → kapı değeriyle eksik yıldız
process.env.PILOT = '1';
const E = require('../js/engine.js');
const G = require('../js/gen.js');
const P = require('../js/pilot.js');
const C = E.CFG;
// SU_KAT=1.3: pilot sularını bu katla dener (yalnız ölçüm; oyunu değiştirmez)
if (process.env.SU_KAT) P.TARIF.forEach(t => { if (t.su) t.su = Math.round(t.su * +process.env.SU_KAT); });
// SU=4:40,5:46,6:52 → o bölümlerin suyunu bu değerlerle dener (yalnız ölçüm)
if (process.env.SU) process.env.SU.split(',').forEach(x => { const [no, v] = x.split(':').map(Number); const t = P.tarif(no); if (t) t.su = v; });
// TOHUM=13:2 → o bölümün dolgusunu başka tohumla dener (yalnız ölçüm)
if (process.env.TOHUM) process.env.TOHUM.split(',').forEach(x => { const [no, v] = x.split(':').map(Number); const t = P.tarif(no); if (t) t.tohum = v; });
const N = +process.argv[2] || 4, ILK = +process.argv[3] || 1, SON = +process.argv[4] || 17, MAXT = 300;
const AYRINTI = process.argv.includes('-v');
function rng(seed) { let x = seed >>> 0 || 1; return () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296); }
const step = (s, sec, u) => { for (let i = 0; i < Math.round(sec / C.DT) && s.status === 'play'; i++) { E.step(s); if (u && u()) return; } };
function bekle(s, f, a) { if (!a.bekle) return a; if (a.k2) return E.k2BekleKos(s, a); const son = s.t + C.BEKLE_SN; while (s.status === 'play') { E.step(s); a = E.aim(s, f); if (!a.bekle || s.t >= son || s.p.y - s.p.py >= 0) break; } return a; }
// iki işaretten yukarıdakinin tarafı; ara: işaretlerden biri ateşböceği halkasıysa onu seçer (soruyu yanıtlayan oyuncu)
function iyiTaraf(s, ara) {
  const L = E.aim(s, 0.25), R = E.aim(s, 0.75), y = a => (a.bekle || a).y, ok = a => (a.kind !== 'none' && !a.miss) || a.bekle;
  if (L.rescue || R.rescue) return L.rescue ? 0.25 : 0.75;
  if (ara && ok(L) && ok(R)) {
    const us = a => { const q = (a.bekle || a).ref; return !!q && s.fireflies.some(f => !f.got && !f.ring && f.zincir == null && Math.abs(f.x - q.x) < 40 && f.y < q.y && q.y - f.y < 200); };
    const ul = us(L), ur = us(R); if (ul !== ur) return ul ? 0.25 : 0.75;
  }
  if (ara && ok(L) && ok(R)) { const fl = !!((L.bekle || L).ref && (L.bekle || L).ref.ff && !(L.bekle || L).ref.got), fr = !!((R.bekle || R).ref && (R.bekle || R).ref.ff && !(R.bekle || R).ref.got); if (fl !== fr) return fl ? 0.25 : 0.75; if (fl && fr) return y(L) >= y(R) ? 0.25 : 0.75; } // iki yan da ateşböceğiyse önce alçaktaki (sonra üstteki hâlâ menzilde)
  return ok(L) && ok(R) ? (y(L) <= y(R) ? 0.25 : 0.75) : ok(L) ? 0.25 : ok(R) ? 0.75 : null;
}
// üstte (|dx| < 40, en çok ust birim yukarıda) alınmamış serbest ateşböceği var mı (soruyu yanıtlayan oyuncu uçuşta tepeyi bekler)
function ustAtes(s, ust) { return s.fireflies.find(q => !q.got && !q.ring && q.zincir == null && Math.abs(q.x - s.p.x) < 40 && q.y < s.p.y && s.p.y - q.y < ust); }
function tepe(s) { step(s, 1.0, () => (s.p.y - s.p.py) >= 0); }
// tek koşu (hikaye-denge.js modelleri): temkinli asılı kalır, akış erken bırakır (birak: bırakma ip boyu), yavaş her halkada 1,35 sn bekler
function kosu(def, tarz, p, r, ara, birak) {
  const s = E.createSim(def); let k = 0, kutu = !(def.boxes && def.boxes.length);
  while (s.status === 'play' && s.t < 120) {
    if (!kutu && s.rope && s.rope.kind === 'anchor' && tarz !== 'spam' && tarz !== 'sag' && tarz !== 'sol') {
      const b = s.boxes[0]; E.release(s); E.press(s, b.x, b.y); step(s, 0.6, () => s.rope || !s.hook);
      step(s, 1.2); E.release(s); step(s, 1.0); kutu = true; continue;
    }
    if (tarz === 'spam') { const f = k++ % 2 ? 0.75 : 0.25, a = bekle(s, f, E.aim(s, f)); E.press(s, a.x, a.y, { f: a.f, keep: !!a.miss }); step(s, 0.15 + (r() * 2 - 1) * 0.05); E.release(s); step(s, Math.max(0.02, 0.1 + (r() * 2 - 1) * 0.05)); continue; }
    if (tarz === 'sag' || tarz === 'sol') {
      const f = tarz === 'sag' ? 0.75 : 0.25, a = E.aim(s, f);
      if (!a.miss) E.release(s);
      E.press(s, a.x, a.y, { f: a.f, keep: !!a.miss, rescue: !!a.rescue });
      step(s, 0.8, () => (s.rope && !s.hook) || !s.hook);
      if (a.miss || !s.rope) { step(s, 0.3); continue; }
      step(s, 1.6, () => s.rope && s.rope.len <= C.MIN_LEN + 0.01 && Math.hypot(s.p.x - s.p.px, s.p.y - s.p.py) / C.DT < 120);
      continue;
    }
    // bocalayan: asılıyken %30 önce bırakır, havada 0,1–0,4 sn geç basar (düşer)
    if (tarz === 'bocala' && s.rope && s.rope.kind === 'anchor' && r() < 0.3) { E.release(s); step(s, 0.1 + r() * 0.3); }
    let f = iyiTaraf(s, ara);
    if (f == null) { step(s, 0.1); continue; }
    const havada = !s.rope;
    if (r() < p) { if (!havada || r() < 0.5) f = 1 - f; else step(s, 0.9); }
    const a = bekle(s, f, E.aim(s, f));
    if (!a.miss && tarz !== 'akis') E.release(s);
    E.press(s, a.x, a.y, { f: a.f, keep: !!a.miss, rescue: !!a.rescue });
    step(s, 0.8, () => (s.rope && !s.hook) || !s.hook);
    if (!s.rope || a.miss) { step(s, 0.3); continue; }
    // soruyu bilen oyuncu: halkanın üstünde serbest ateşböceği varsa (TAM kalıbı) varmadan hemen önce bırakır (TAM) ve tepeyi bekler
    if (ara && tarz !== 'akis' && s.rope.ref && !s.rope.ref.hiz && (def.tamHalka || []).some(q => Math.abs(q[0] - s.rope.ref.x) < 40 && s.rope.ref.y - q[1] > 400 && s.rope.ref.y - q[1] < 520)) {
      step(s, 1.2, () => s.rope && s.rope.len <= 50); const rx = s.p.x, ry = s.p.y, rr = s.rope && s.rope.ref; E.release(s); step(s, 0.02); tepe(s); if (process.env.IZ) console.log('  tam', rr && rr.x, rr && rr.y, 'bırak', Math.round(rx), Math.round(ry), 'tepe', Math.round(s.p.x), Math.round(s.p.y), 'tam', s.tam, s.fireflies.map(q => q.got ? 1 : 0).join('')); continue;
    }
    if (tarz === 'akis') { const L = birak + (r() * 2 - 1) * 10; step(s, 1.2, () => s.rope && s.rope.len <= L); E.release(s); step(s, 0.08); if (ara && ustAtes(s, 460)) tepe(s); continue; }
    step(s, 1.6, () => s.rope && s.rope.len <= C.MIN_LEN + 0.01 && Math.hypot(s.p.x - s.p.px, s.p.y - s.p.py) / C.DT < 120);
    if (!s.rope) continue;
    if (process.env.IZ && ara && s.rope.ref && s.rope.ref.hiz) console.log('hiz asili', Math.round(s.p.x), Math.round(s.p.y), s.rope.ref.x, s.rope.ref.y, !!ustAtes(s, 150));
    if (ara && s.rope.ref && s.rope.ref.hiz && ustAtes(s, 150)) { step(s, 1.6, () => Math.hypot(s.p.x - s.p.px, s.p.y - s.p.py) / C.DT < 8); const vx0 = (s.p.x - s.p.px) / C.DT, y0 = s.p.y; E.release(s); step(s, 0.02); tepe(s); if (process.env.IZ) console.log('  tepe', Math.round(s.p.x), Math.round(y0 - s.p.y), 'vx', Math.round(vx0), s.fireflies.map(q => q.got ? 1 : 0).join('')); continue; }
    step(s, 0.35); if (tarz === 'yavas' && s.rope) step(s, 1.35);
    if (tarz === 'bocala' && s.rope) { const q = r(); if (q < 0.15) step(s, 2 + r() * 1.5); else if (q < 0.6) step(s, 0.3 + r() * 1.2); } // bocalayan: halkaların %45'inde 0,3–1,5 sn, %15'inde 2–3,5 sn duraksar
  }
  return s;
}
function madalya(def, s) {
  const ffT = s.fireflies.length;
  return { ates: ffT > 0 && E.fireflyCount(s) >= ffT, kusursuz: s.shots - s.misses <= def.par, akis: s.maxCombo >= def.flow };
}
function yildiz(m) { const k = (m.ates ? 1 : 0) + (m.kusursuz ? 1 : 0) + (m.akis ? 1 : 0); return k >= 3 ? 3 : k >= 1 ? 2 : 1; }
// geçene kadar dener: { gecti, deneme, su (su sönmesi), dusus, m (ilk geçişin madalyaları), t }
function ilkGecis(def, tarz, p, seed, ara, birak) {
  const r = rng(seed * 977 + Math.round(p * 1000) + 5); let t = 0, deneme = 0, su = 0, dusus = 0;
  while (t < MAXT) {
    deneme++;
    const s = kosu(def, tarz, p, r, ara, birak); t += s.t + 1;
    if (s.status === 'won') return { gecti: true, deneme, su, dusus, m: madalya(def, s), t, s };
    const why = (s.events.filter(e => e.type === 'dead').pop() || {}).why;
    if (process.env.IZ && tarz === 'temkinli' && p === 0) console.log('  öldü', why, 'y', Math.round(s.p.y), 'son halka', s.lastAnchor && [s.lastAnchor.x, s.lastAnchor.y], 't', s.t.toFixed(1), 'su', Math.round(s.water));
    if (why === 'su') su++; else dusus++;
  }
  return { gecti: false, deneme, su, dusus, m: null, t };
}
const MOD = [
  ['acemi', 'temkinli', 0.2, false, 0], ['dikkatli', 'temkinli', 0.05, true, 0], ['hatasız', 'temkinli', 0, false, 0],
  ['yavaş', 'yavas', 0.05, false, 0], ['akış', 'akis', 0.05, false, 60], ['usta', 'akis', 0, true, 55],
  ['bocalayan', 'bocala', 0.12, false, 0], ['spam', 'spam', 0, false, 0], ['sağ', 'sag', 0, false, 0], ['sol', 'sol', 0, false, 0]
];
// --su [ilk] [son] [tohum]: su ayarı. Her model her tohumda bölümü ilk kez dener; ilk denemede sönme (her türlü kalış) ve
// sönenin ikinci denemesinde geçme oranı. Bocalayan: hata %12 (yanlış yan ya da havada 0,9 sn gecikme), asılıyken %30 önce bırakıp
// havada 0,1–0,4 sn geç basar, halkaların %45'inde 0,3–1,5 sn ve %15'inde 2–3,5 sn duraksar.
// ilk deneme × T tohum: kalan, suda sönen, kalanın 2. denemede geçtiği
function suOran(def, [, tarz, p, ara, birak], T, no) {
  let kal = 0, su = 0, ikinci = 0;
  for (let k = 1; k <= T; k++) {
    const rr = rng(no * 7919 + k * 104729 + Math.round(p * 1000));
    const s1 = kosu(def, tarz, p, rr, ara, birak);
    if (s1.status === 'won') continue;
    kal++; if ((s1.events.filter(e => e.type === 'dead').pop() || {}).why === 'su') su++;
    const s2 = kosu(def, tarz, p, rr, ara, birak); if (s2.status === 'won') ikinci++;
  }
  return { kal: Math.round(100 * kal / T), su, ikinci: kal ? Math.round(100 * ikinci / kal) : null };
}
const SM0 = [['dikkatli', 'temkinli', 0.05, true, 0], ['hatasız', 'temkinli', 0, false, 0], ['yavaş', 'yavas', 0.05, false, 0], ['bocalayan', 'bocala', 0.12, false, 0], ['acemi', 'temkinli', 0.2, false, 0], ['spam', 'spam', 0, false, 0], ['akış', 'akis', 0.05, false, 60]];
const SM = SM0.slice(), YAVAS = SM0[2], BOCA = SM0[3];
// SUMOD=bocalayan: --su yalnız bu modeli ölçer (hızlı ayar; eşik ve taban yine hesaplanır)
if (process.env.SUMOD) SM.splice(0, SM.length, ...SM.filter(m => m[0] === process.env.SUMOD));
if (process.argv[2] === '--su') {
  const a = +process.argv[3] || 4, b = +process.argv[4] || 6, T = +process.argv[5] || 24;
  console.log(`Su ayarı (PILOT=1), bölüm ${a}–${b}, ${T} tohum; hücre: ilk denemede kalan % (su ile) · kalanın 2. denemede geçtiği %`);
  console.log('eşik: yavaş modelin ilk denemede %10 ve üstü kaldığı en düşük su (5 adımla); pay = (eşik − seçilen) / eşik; taban: bocalayan susuz');
  for (let no = a; no <= b; no++) {
    const def = G.createKisa(no), v0 = def.water;
    if (process.env.SUPAY) { const G0 = +process.env.SUPAY, v = def.water, K = +process.env.SUK || 2; def.waterSpeed = s => v + Math.max(0, s.water - s.p.y - G0) * K; } // deneme: su Çıra'dan SUPAY birimden uzaktaysa yetişir
    const h = SM.map(m => { const o = suOran(def, m, T, no); return `${m[0]} ${o.kal}%${o.kal ? ' (su ' + o.su + ') 2.→' + o.ikinci + '%' : ''}`; });
    let esik = '-', pay = '-', taban = '-';
    if (v0 > 0 && !process.argv.includes('--hizli')) {
      const yv = YAVAS;
      for (let v = Math.max(20, Math.round(v0 / 5) * 5); v <= 200; v += 5) { def.water = v; if (suOran(def, yv, 12, no).kal >= 10) { esik = v; break; } }
      def.water = 0; taban = suOran(def, BOCA, T, no).kal + '%'; def.water = v0;
      if (esik !== '-') pay = Math.round(100 * (esik - v0) / esik) + '%';
    } else if (!v0) { def.water = 0; taban = suOran(def, BOCA, T, no).kal + '%'; }
    console.log(`${String(no).padStart(2)} su ${v0} eşik ${esik} pay ${pay} taban(bocalayan, susuz) ${taban} · ${def.name.padEnd(11)} ${h.join(' · ')}`);
  }
  process.exit(0);
}
const top = {}; MOD.forEach(m => { top[m[0]] = { y: 0, n: 0, bolum: 0 }; });
const ozet = { tekGecen: 0, hatasizYanan: 0, kilitli: 0 };
console.log(`Pilot ölçümü (PILOT=1), bölüm ${ILK}–${SON}, model başına ${N} deneme; hücre: geçen · ortanca deneme · su sönmesi · ilk geçiş yıldız ortalaması · soru madalyası`);
for (let no = ILK; no <= SON; no++) {
  const def = G.createKisa(no), bag = def.bag;
  const hucre = MOD.map(([ad, tarz, p, ara, birak]) => {
    const n = tarz === 'sag' || tarz === 'sol' ? 1 : tarz === 'spam' ? 3 : N, o = [];
    for (let k = 1; k <= n; k++) o.push(ilkGecis(def, tarz, p, no * 31 + k, ara, birak));
    const g = o.filter(x => x.gecti);
    if ((tarz === 'sag' || tarz === 'sol') && g.length) ozet.tekGecen++;
    if (ad === 'hatasız' && o.some(x => x.su > 0)) ozet.hatasizYanan++;
    if (!g.length && tarz !== 'sag' && tarz !== 'sol' && tarz !== 'spam') ozet.kilitli++;
    const yo = g.length ? g.reduce((a, x) => a + yildiz(x.m), 0) / g.length : 0;
    if (tarz !== 'sag' && tarz !== 'sol') { top[ad].y += yo; top[ad].n++; }
    const soru = bag && g.length ? Math.round(100 * g.filter(x => x.m[bag]).length / g.length) : null;
    const su = o.reduce((a, x) => a + x.su, 0);
    const den = o.map(x => x.deneme).sort((a, b) => a - b)[o.length >> 1];
    // TAM kalıbı: yalnız TAM ile varılan ateşböceği halkalarının hepsi alındı mı (soru doğrudan)
    const tamT = (def.tamHalka || []).length && g.length ? Math.round(100 * g.filter(x => x.s.rings.filter(q => q.ff && def.tamHalka.some(t => t[0] === q.x && t[1] === q.y)).every(q => q.got)).length / g.length) : null;
    return `${ad} ${g.length}/${n} d${den}${su ? ' su' + su : ''} ★${yo.toFixed(1)}${soru != null ? ' ?' + soru + '%' : ''}${tamT != null ? ' T' + tamT + '%' : ''}`;
  });
  console.log(`${String(no).padStart(2)} ${def.name.slice(0, 13).padEnd(13)}${bag ? ' [' + bag + ']' : ''} ${hucre.join(' · ')}`);
  if (AYRINTI) {
    [['dikkatli', 'temkinli', 0.05, 0], ['usta', 'akis', 0, 55]].forEach(([ad, tarz, p, birak]) => {
      const o = ilkGecis(def, tarz, p, no * 31 + 1, true, birak), s = o.s;
      console.log(`    ${ad} 1: ` + JSON.stringify(o.m) + (s ? ` atış ${s.shots - s.misses}/${def.par} akış x${s.maxCombo}/${def.flow} ateşböceği ${E.fireflyCount(s)}/${s.fireflies.length} [${s.fireflies.map(q => q.got ? 1 : 0).join('')}] TAM ${s.tam || 0}` : ''));
    });
  }
}
const toplam = (SON - ILK + 1) * 3;
console.log(`\nİlk geçiş yıldız toplamı (${ILK}–${SON}, en çok ${toplam}); kapı ${P.KAPI.yildiz}:`);
MOD.filter(m => m[1] !== 'sag' && m[1] !== 'sol').forEach(([ad]) => { const y = Math.round(top[ad].y); console.log(`  ${ad.padEnd(9)} ${y}/${toplam}${SON >= P.KAPI.son ? '  kapıya eksik ' + Math.max(0, P.KAPI.yildiz - y) : ''}`); });
console.log(`Özet: tek taraf geçen bölüm ${ozet.tekGecen}, hatasız oyuncunun yandığı bölüm ${ozet.hatasizYanan}, hiç geçilemeyen (model × bölüm) ${ozet.kilitli}`);
if (ozet.tekGecen || ozet.hatasizYanan) process.exitCode = 1;
