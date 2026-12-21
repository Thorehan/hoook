// Yıldız ölçümü (v0.99.97, Görev 31): yıldız tek koşuda kazanılır. Oyuncu modelleri (tools/pilot-olcum.js ile aynı) her bölümü
// geçene kadar dener, sonra iki kez daha geçer (3 geçiş koşusu). Eski kural: üç koşunun madalyaları birikir, yıldız birikimden.
// Yeni kural: yıldız en iyi tek koşudan (1★ geçiş, 2★ en az bir madalya, 3★ üç madalya aynı koşuda).
//   node tools/yildiz-olcum.js [tohum, varsayılan 3] [ilk] [son]          → Hikâye 1–83 (gen.createKisa, parametresiz)
//   PILOT=1 node tools/yildiz-olcum.js 3 1 18                             → ilk bölge pilotu (kapı önerisi de)
//   node tools/yildiz-olcum.js --uc [ilk] [son]                           → üç madalya aynı koşuda alınabiliyor mu (usta + arama)
//   ARA=20000 node tools/yildiz-olcum.js --uc 72 72                       → arama koşusu sayısı (varsayılan 1500)
//   MADALYA=1 node tools/yildiz-olcum.js 4 72 72                          → hücreye geçiş koşularında madalya oranları (A ateşböceği, K Kusursuz, F Akış, 3 üçü)
//   AKIS=72:12 node tools/yildiz-olcum.js ...                              → o bölümün Akış hedefini bu değerle dener (yalnız ölçüm)
const E = require('../js/engine.js');
const G = require('../js/gen.js');
const C = E.CFG;
const PILOT = process.env.PILOT === '1';
const P = PILOT ? require('../js/pilot.js') : null;
const UC = process.argv[2] === '--uc';
const A = UC ? process.argv.slice(3) : process.argv.slice(2);
const N = UC ? 0 : +A[0] || 3, ILK = +(UC ? A[0] : A[1]) || 1, SON = +(UC ? A[1] : A[2]) || (PILOT ? 18 : require('../js/bolumler.js').kisaSayi), MAXT = 300;
function rng(seed) { let x = seed >>> 0 || 1; return () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296); }
const step = (s, sec, u) => { for (let i = 0; i < Math.round(sec / C.DT) && s.status === 'play'; i++) { E.step(s); if (u && u()) return; } };
function bekle(s, f, a) { if (!a.bekle) return a; if (a.k2) return E.k2BekleKos(s, a); const son = s.t + C.BEKLE_SN; while (s.status === 'play') { E.step(s); a = E.aim(s, f); if (!a.bekle || s.t >= son || s.p.y - s.p.py >= 0) break; } return a; }
const okA = a => (a.kind !== 'none' && !a.miss) || a.bekle;
function iyiTaraf(s, ara) {
  const L = E.aim(s, 0.25), R = E.aim(s, 0.75), y = a => (a.bekle || a).y;
  if (L.rescue || R.rescue) return L.rescue ? 0.25 : 0.75;
  if (ara && okA(L) && okA(R)) {
    const us = a => { const q = (a.bekle || a).ref; return !!q && s.fireflies.some(f => !f.got && !f.ring && f.zincir == null && Math.abs(f.x - q.x) < 40 && f.y < q.y && q.y - f.y < 200); };
    const ul = us(L), ur = us(R); if (ul !== ur) return ul ? 0.25 : 0.75;
  }
  // def.zincirGor (Görev 44): parlak zincirin alınmamış halkasını da ateşböceği gibi seçer (bu bayrak yokken zincir halkalarını görmez)
  const zg = s.def && s.def.zincirGor ? r => r.zincir != null && s.fireflies.some(q => q.ring === r && q.zincir != null && !q.got) : () => false;
  if (ara && okA(L) && okA(R)) { const gor = a => { const q = (a.bekle || a).ref; return !!q && ((!!q.ff && !q.got) || zg(q)); }, fl = gor(L), fr = gor(R); if (fl !== fr) return fl ? 0.25 : 0.75; if (fl && fr) return y(L) >= y(R) ? 0.25 : 0.75; }
  return okA(L) && okA(R) ? (y(L) <= y(R) ? 0.25 : 0.75) : okA(L) ? 0.25 : okA(R) ? 0.75 : null;
}
function ustAtes(s, ust) { return s.fireflies.find(q => !q.got && !q.ring && q.zincir == null && Math.abs(q.x - s.p.x) < 40 && q.y < s.p.y && s.p.y - q.y < ust); }
function tepe(s) { step(s, 1.0, () => (s.p.y - s.p.py) >= 0); }
// tek koşu (tools/pilot-olcum.js → kosu ile aynı modeller)
function kosu(def, tarz, p, r, ara, birak) {
  const s = E.createSim(def); let k = 0, kutu = !(def.boxes && def.boxes.length);
  while (s.status === 'play' && s.t < 120) {
    if (def.kutuBil && s.gatesOpen) kutu = true;
    if (!kutu && s.rope && s.rope.kind === 'anchor' && tarz !== 'spam' && !(def.kutuBil && s.p.y > s.boxes[0].y)) {
      const b = s.boxes[0]; E.release(s); E.press(s, b.x, b.y); step(s, 0.6, () => s.rope || !s.hook);
      step(s, 1.2); E.release(s); step(s, 1.0); kutu = !def.kutuBil || !!s.gatesOpen; continue;
    }
    if (tarz === 'spam') { const f = k++ % 2 ? 0.75 : 0.25, a = bekle(s, f, E.aim(s, f)); E.press(s, a.x, a.y, { f: a.f, keep: !!a.miss }); step(s, 0.15 + (r() * 2 - 1) * 0.05); E.release(s); step(s, Math.max(0.02, 0.1 + (r() * 2 - 1) * 0.05)); continue; }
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
    if (def.kutuBil && !kutu && tarz === 'akis' && s.rope.ref && s.rope.ref.y < s.boxes[0].y) { // Görev 44: kapak kapalıyken önce asılı durur, sonra (döngünün başında) kutuyu çeker; bu bayrak yokken hiç asılmadığı için 16. bölümü geçemiyordu
      step(s, 1.6, () => s.rope && s.rope.len <= C.MIN_LEN + 0.01 && Math.hypot(s.p.x - s.p.px, s.p.y - s.p.py) / C.DT < 120); continue;
    }
    if (def.makaraBil && tarz === 'akis' && s.rope.ref && s.rope.ref.makara) { // tools/uyarlama-olcum.js: makarada doğru anda bırakır (makara-hikaye-denge.js "pencere" modeli); p oranında geç kalır
      const M = s.rope.ref, gec = p && r() < p; step(s, 3, () => !s.rope || s.rope.ref !== M || (!gec && M.makara.pencere) || (M.makara.v === 0 && M.y <= M.makara.ust));
      if (s.rope && s.rope.ref === M) { E.release(s); step(s, 1, () => (s.p.y - s.p.py) / C.DT > -250); } continue;
    }
    if (ara && tarz !== 'akis' && s.rope.ref && !s.rope.ref.hiz && (def.tamHalka || []).some(q => Math.abs(q[0] - s.rope.ref.x) < 40 && s.rope.ref.y - q[1] > 400 && s.rope.ref.y - q[1] < 520)) {
      step(s, 1.2, () => s.rope && s.rope.len <= 50); E.release(s); step(s, 0.02); tepe(s); continue;
    }
    if (tarz === 'akis') { const L = birak + (r() * 2 - 1) * 10; step(s, 1.2, () => s.rope && s.rope.len <= L); E.release(s); step(s, 0.08); if (ara && ustAtes(s, 460)) tepe(s); continue; }
    step(s, 1.6, () => s.rope && s.rope.len <= C.MIN_LEN + 0.01 && Math.hypot(s.p.x - s.p.px, s.p.y - s.p.py) / C.DT < 120);
    if (!s.rope) continue;
    if (ara && s.rope.ref && s.rope.ref.hiz && ustAtes(s, 150)) { step(s, 1.6, () => Math.hypot(s.p.x - s.p.px, s.p.y - s.p.py) / C.DT < 8); E.release(s); step(s, 0.02); tepe(s); continue; }
    step(s, 0.35); if (tarz === 'yavas' && s.rope) step(s, 1.35);
    if (tarz === 'bocala' && s.rope) { const q = r(); if (q < 0.15) step(s, 2 + r() * 1.5); else if (q < 0.6) step(s, 0.3 + r() * 1.2); }
  }
  return s;
}
// arama koşusu: her kararda yan rastgele (iki yan da uygunsa), ip boyu rastgele bırakılır ya da asılı beklenir; kutu ve tepe davranışı
function kosuAra(def, r) {
  const s = E.createSim(def); let kutu = !(def.boxes && def.boxes.length);
  const pAsili = r() * 0.5, Lort = 30 + r() * 90, ara = r() < 0.7;
  while (s.status === 'play' && s.t < 120) {
    if (!kutu && s.rope && s.rope.kind === 'anchor' && r() < 0.5) {
      const b = s.boxes[0]; E.release(s); E.press(s, b.x, b.y); step(s, 0.6, () => s.rope || !s.hook);
      step(s, 0.6 + r() * 1.2); E.release(s); step(s, 0.6 + r() * 0.8); kutu = true; continue;
    }
    const L0 = E.aim(s, 0.25), R0 = E.aim(s, 0.75);
    let f = r() < 0.6 ? iyiTaraf(s, ara) : (okA(L0) && okA(R0) ? (r() < 0.5 ? 0.25 : 0.75) : iyiTaraf(s, ara));
    if (f == null) { step(s, 0.1); continue; }
    const a = bekle(s, f, E.aim(s, f));
    const asili = r() < pAsili;
    if (!a.miss && asili) E.release(s);
    E.press(s, a.x, a.y, { f: a.f, keep: !!a.miss, rescue: !!a.rescue });
    step(s, 0.8, () => (s.rope && !s.hook) || !s.hook);
    if (!s.rope || a.miss) { step(s, 0.3); continue; }
    if (!asili) { const L = Math.max(C.MIN_LEN + 2, Lort + (r() * 2 - 1) * 30); step(s, 1.2, () => s.rope && s.rope.len <= L); E.release(s); step(s, 0.08); if (ara && ustAtes(s, 460) && r() < 0.7) tepe(s); continue; }
    step(s, 1.6, () => s.rope && s.rope.len <= C.MIN_LEN + 0.01 && Math.hypot(s.p.x - s.p.px, s.p.y - s.p.py) / C.DT < 120);
    if (!s.rope) continue;
    if (s.rope.ref && s.rope.ref.hiz && ustAtes(s, 150)) { step(s, 1.6, () => Math.hypot(s.p.x - s.p.px, s.p.y - s.p.py) / C.DT < 8); E.release(s); step(s, 0.02); tepe(s); continue; }
    step(s, 0.1 + r() * 0.4);
  }
  return s;
}
// oyunla aynı: Ateşböceği hepsi (bölümde en az bir), Kusursuz atış ≤ par ve fenere dönmeden, Akış en yüksek akış ≥ hedef
function madalya(def, s) {
  const ffT = s.fireflies.length;
  return { ates: ffT > 0 && E.fireflyCount(s) >= ffT, kusursuz: s.shots - s.misses <= def.par && !s.donus, akis: s.maxCombo >= def.flow };
}
function yildiz(m) { if (!m) return 0; const k = (m.ates ? 1 : 0) + (m.kusursuz ? 1 : 0) + (m.akis ? 1 : 0); return k >= 3 ? 3 : k >= 1 ? 2 : 1; }
function birlesim(a, b) { return a ? { ates: a.ates || b.ates, kusursuz: a.kusursuz || b.kusursuz, akis: a.akis || b.akis } : b; }
// geçene kadar dener (en çok MAXT sn): madalyalar ya da null
function gec(def, tarz, p, r, ara, birak) {
  let t = 0;
  while (t < MAXT) { const s = kosu(def, tarz, p, r, ara, birak); t += s.t + 1; if (s.status === 'won') return madalya(def, s); }
  return null;
}
const MOD = [
  ['acemi', 'temkinli', 0.2, false, 0], ['dikkatli', 'temkinli', 0.05, true, 0], ['hatasız', 'temkinli', 0, false, 0],
  ['yavaş', 'yavas', 0.05, false, 0], ['akış', 'akis', 0.05, false, 60], ['usta', 'akis', 0, true, 55],
  ['bocalayan', 'bocala', 0.12, false, 0], ['spam', 'spam', 0, false, 0]
];
const AKIS = {}; (process.env.AKIS || '').split(',').filter(Boolean).forEach(x => { const [no, v] = x.split(':').map(Number); AKIS[no] = v; });
const defOf = no => { const d = G.createKisa(no); if (AKIS[no]) d.flow = AKIS[no]; return d; };

module.exports = { kosu, kosuAra, madalya, yildiz, rng };
if (require.main !== module) return; // tools/uyarlama-olcum.js aynı oyuncu modellerini kullanır

if (UC) {
  // üç madalya aynı koşuda: önce modeller (usta birak 35–90, dikkatli, hatasız, akış), bulunamazsa rastgele arama (en çok ARA, 1500 koşu)
  console.log(`Üç madalya aynı koşuda (${PILOT ? 'PILOT=1' : 'parametresiz'}), bölüm ${ILK}–${SON}; hücre: bulan · koşu sayısı · çiftler (AK ateş+kusursuz, AA ateş+akış, KA kusursuz+akış)`);
  const yok = [];
  for (let no = ILK; no <= SON; no++) {
    const def = defOf(no); let n = 0, bulan = null; const cift = { AK: 0, AA: 0, KA: 0, A: 0, K: 0, F: 0 }; let enAtis = Infinity, enAkis = 0, ffT = 0, gecen = 0; const ffKos = [];
    const kayit = (s, ad) => {
      n++; ffT = s.fireflies.length; if (s.status !== 'won') return false; gecen++;
      const m = madalya(def, s);
      if (m.ates) { cift.A++; enAtis = Math.min(enAtis, s.shots - s.misses); enAkis = Math.max(enAkis, s.maxCombo); ffKos.push((s.shots - s.misses) + '/' + def.par + ' x' + s.maxCombo + '/' + def.flow); }
      if (m.kusursuz) cift.K++; if (m.akis) cift.F++;
      if (m.ates && m.kusursuz) cift.AK++; if (m.ates && m.akis) cift.AA++; if (m.kusursuz && m.akis) cift.KA++;
      if (m.ates && m.kusursuz && m.akis) { bulan = ad; return true; }
      return false;
    };
    const denek = [];
    for (const b of [55, 45, 65, 35, 75, 90]) denek.push(['usta' + b, 'akis', 0, true, b]);
    denek.push(['dikkatli', 'temkinli', 0, true, 0], ['hatasız', 'temkinli', 0, false, 0], ['akış', 'akis', 0, false, 60], ['akış50a', 'akis', 0, true, 50]);
    dis: for (const [ad, tarz, p, ara, birak] of denek) for (let k = 1; k <= 6; k++) { const r = rng(no * 7919 + k * 31 + birak); if (kayit(kosu(def, tarz, p, r, ara, birak), ad)) break dis; }
    if (!bulan) for (let k = 1; k <= (+process.env.ARA || 1500); k++) { const r = rng(no * 104729 + k * 7907); if (kayit(kosuAra(def, r), 'arama')) break; }
    const ek = `ateşböceği ${ffT} · par ${def.par} · akış hedefi x${def.flow} · geçen ${gecen}/${n} · çift AK${cift.AK} AA${cift.AA} KA${cift.KA} · tek A${cift.A} K${cift.K} F${cift.F}` +
      (cift.A ? ` · hepsini alınca en az atış ${enAtis}, en yüksek akış x${enAkis}` : '');
    console.log(`${String(no).padStart(3)} ${def.name.slice(0, 16).padEnd(16)} ${bulan ? 'VAR (' + bulan + ', ' + n + ' koşu)' : 'BULUNAMADI'} · ${ek}`);
    if (!bulan) { yok.push(no); if (ffKos.length) console.log('      bütün ateşböceğini alan koşular (atış/par akış/hedef): ' + ffKos.slice(0, 12).join(' · ')); }
  }
  console.log(`\nÜç madalyası aynı koşuda bulunamayan bölüm: ${yok.length}${yok.length ? ' (' + yok.join(', ') + ')' : ''}`);
  process.exit(0);
}

// dağılım: model başına, bölüm × tohum; ilk geçiş, 3 geçişte eski (birikim) ve yeni (en iyi tek koşu)
const dag = {}; MOD.forEach(m => { dag[m[0]] = { ilk: [0, 0, 0, 0], eski: [0, 0, 0, 0], yeni: [0, 0, 0, 0], tIlk: 0, tEski: 0, tYeni: 0, bolum: {} }; });
console.log(`Yıldız ölçümü (${PILOT ? 'PILOT=1' : 'parametresiz'}), bölüm ${ILK}–${SON}, model başına ${N} tohum; hücre: ilk geçiş ★ · 3 geçişte eski kural ★ · yeni kural ★ (ortalama)`);
for (let no = ILK; no <= SON; no++) {
  const def = defOf(no);
  const hucre = MOD.map(([ad, tarz, p, ara, birak]) => {
    const n = tarz === 'spam' ? Math.min(N, 3) : N; let s1 = 0, se = 0, sy = 0; const L = [], mo = { A: 0, K: 0, F: 0, U: 0, n: 0 };
    for (let k = 1; k <= n; k++) {
      const r = rng((no * 31 + k) * 977 + Math.round(p * 1000) + 5);
      const m1 = gec(def, tarz, p, r, ara, birak), m2 = m1 && gec(def, tarz, p, r, ara, birak), m3 = m2 && gec(def, tarz, p, r, ara, birak);
      const y1 = yildiz(m1), ye = yildiz([m1, m2, m3].filter(Boolean).reduce(birlesim, null)), yy = Math.max(y1, yildiz(m2), yildiz(m3));
      [m1, m2, m3].filter(Boolean).forEach(m => { mo.n++; if (m.ates) mo.A++; if (m.kusursuz) mo.K++; if (m.akis) mo.F++; if (m.ates && m.kusursuz && m.akis) mo.U++; });
      const D = dag[ad]; D.ilk[y1]++; D.eski[ye]++; D.yeni[yy]++; s1 += y1; se += ye; sy += yy; L.push([y1, yildiz(m2), yildiz(m3)]);
    }
    const D = dag[ad]; D.tIlk += s1 / n; D.tEski += se / n; D.tYeni += sy / n; D.bolum[no] = L;
    const yz = k => mo.n ? Math.round(100 * mo[k] / mo.n) + '%' : '-';
    return `${ad} ${(s1 / n).toFixed(1)}/${(se / n).toFixed(1)}/${(sy / n).toFixed(1)}` + (process.env.MADALYA ? ` [${mo.n} koşu A${yz('A')} K${yz('K')} F${yz('F')} 3:${yz('U')}]` : '');
  });
  console.log(`${String(no).padStart(3)} ${def.name.slice(0, 14).padEnd(14)} ${hucre.join(' · ')}`);
}
const top = (SON - ILK + 1) * 3;
console.log(`\nDağılım (bölüm × tohum; 0★ = 5 dk içinde geçemedi): 3★ / 2★ / 1★ / 0★ · toplam yıldız ortalaması (en çok ${top})`);
const sat = a => `${a[3]}/${a[2]}/${a[1]}/${a[0]}`;
MOD.forEach(([ad]) => { const D = dag[ad]; console.log(`  ${ad.padEnd(9)} ilk geçiş ${sat(D.ilk).padEnd(14)} ${D.tIlk.toFixed(1).padStart(5)} · 3 geçiş eski ${sat(D.eski).padEnd(14)} ${D.tEski.toFixed(1).padStart(5)} · yeni ${sat(D.yeni).padEnd(14)} ${D.tYeni.toFixed(1).padStart(5)}`); });
if (PILOT) {
  // kapı (KAPI.ilk–KAPI.son): ilk geçiş toplamı; sonra eksik yıldızlı bölümlerin en verimlisinden başlayarak kaç tekrar (her biri bir geçiş koşusu) gerekir
  const K = P.KAPI;
  console.log(`\nKapı (${K.ilk}–${K.son}, en çok ${(K.son - K.ilk + 1) * 3}; koddaki ${K.yildiz}): tohum başına ilk geçiş toplamı ve 1–5 tekrar sonrası (en verimli bölümler önce, yeni kural)`);
  MOD.forEach(([ad]) => {
    const D = dag[ad], sat2 = [];
    const n = ad === 'spam' ? Math.min(N, 3) : N;
    for (let k = 0; k < n; k++) {
      let t = 0; const kaz = [];
      for (let no = K.ilk; no <= K.son; no++) { const L = D.bolum[no] && D.bolum[no][k]; if (!L) continue; t += L[0]; kaz.push(Math.max(0, L[1] - L[0]), Math.max(0, L[2] - Math.max(L[0], L[1]))); }
      // tekrar kazancı: bölüm başına ilk tekrar (2. koşu) kazancı sıralı; aynı bölümün ikinci tekrarı listeye ayrıca girer
      const g = []; for (let no = K.ilk; no <= K.son; no++) { const L = D.bolum[no] && D.bolum[no][k]; if (L) g.push(Math.max(0, L[1] - L[0])); }
      g.sort((x, y) => y - x); const ar = [t]; let c = t; for (let i = 0; i < 5; i++) { c += g[i] || 0; ar.push(c); }
      sat2.push(ar.join('→'));
    }
    console.log(`  ${ad.padEnd(9)} ${sat2.join(' | ')}`);
  });
}
