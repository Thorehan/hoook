// Yukarı fırlatma ölçümü (Görev 15 Aşama 1, v0.99.72; docs/firlatma-inceleme.md).
//   node tools/firlat-olcum.js [deneme, varsayılan 2] [ilk, 1] [son, 166]      bugünkü kural
//   FIRLAT=1 node tools/firlat-olcum.js …                                     aday 1 (FIRLAT=2 aday 2, FIRLAT=his yalnız his: fizik aynı)
//   AKIS_HEDEF=1.5 …   akış hedefi çarpanı (yoksa adayın akisHedef'i) · YALNIZ_B=1 … Günlük/Haftalık bölümü atlanır
// Üç bölüm:
//  A. Fırlatma: Hikâye bölümlerinde her TAM bırakışta Çıra'nın hızı; buradan (motorun integrate'iyle, duvarsız) tepe noktasına
//     kadar yükseklik ve süre. "TAM payı" = aynı bırakış TAM olmasaydı (TAM itişi ve adayın yerçekimi payı yok; sarma hızı + öteki itişler) farkı.
//  B. Hikâye modelleri (tools/ff-yol-olcum.js ile aynı nişan oyuncusu, rota bilmez): geçme, süre, atış ≤ par, en iyi akış ≥ hedef
//     (Akış madalyası), TAM ve fırlatma ek akışı.
//  C. Günlük (10 gün × 3 deneme, bitişli 500 m) ve Haftalık (4 hafta × 3 deneme): puan (finalScore), en iyi akış, süre.
// Varsayılan deneme 2: ~3 dk (tek çekirdek). Parametresiz çıktı aday ortam değişkeniyle karşılaştırılır (aynı tohumlar).
const E = require('../js/engine.js');
const G = require('../js/gen.js');
const T = require('../js/bolumler.js');
const EKO = require('../js/ekonomi.js');
const C = E.CFG;
const N = +process.argv[2] || 2, ILK = +process.argv[3] || 1, SON = +process.argv[4] || T.kisaSayi * 2, MAXT = 200;
const F = E.FIRLAT_ORTAM;
const HK = +process.env.AKIS_HEDEF || (F && F.akisHedef) || 1; // akış hedefi çarpanı (AKIS_HEDEF=1.5 ile denenir)
const YALNIZ_B = process.env.YALNIZ_B === '1'; // yalnız A ve B (Günlük/Haftalık yok)
function rng(seed) { let x = seed >>> 0 || 1; return () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296); }
const step = (s, sec, u) => { for (let i = 0; i < Math.round(sec / C.DT) && s.status === 'play'; i++) { E.step(s); if (u && u()) return; } };
function bekle(s, f, a) { if (!a.bekle) return a; if (a.k2) return E.k2BekleKos(s, a); const son = s.t + C.BEKLE_SN; while (s.status === 'play') { E.step(s); a = E.aim(s, f); if (!a.bekle || s.t >= son || s.p.y - s.p.py >= 0) break; } return a; }
function iyiTaraf(s) {
  const L = E.aim(s, 0.25), R = E.aim(s, 0.75), y = a => (a.bekle || a).y, ok = a => (a.kind !== 'none' && !a.miss) || a.bekle;
  if (L.rescue || R.rescue) return L.rescue ? 0.25 : 0.75;
  return ok(L) && ok(R) ? (y(L) <= y(R) ? 0.25 : 0.75) : ok(L) ? 0.25 : ok(R) ? 0.75 : null;
}
// Balistik: bırakış hızından (birim/sn) tepe noktasına yükseklik (birim) ve süre (sn); motorun integrate'i (sönüm, hız tavanı), duvarsız
function tepe(vx, vy, maxV, gk) {
  const dt = C.DT, max = (maxV || C.MAXV) * dt;
  let x = 0, y = 0, px = -vx * dt, py = -vy * dt, enY = 0, t = 0;
  for (let i = 0; i < 1200; i++) {
    let ux = (x - px) * 0.9995, uy = (y - py) * 0.9995; const sp = Math.hypot(ux, uy);
    if (sp > max) { ux *= max / sp; uy *= max / sp; }
    px = x; py = y; x += ux; y += uy + C.G * (gk || 1) * dt * dt; t += dt;
    if (y < enY) enY = y;
    if (y - py >= 0) break;
  }
  return { h: -enY, t, x };
}
// TAM bırakışlarını kaydet: E.release sonrası yeni 'tam' olayı varsa hız ve TAM payı
const FIR = [];
function kayit(s, i0) {
  for (let i = i0; i < s.events.length; i++) {
    const e = s.events[i]; if (e.type !== 'tam') continue;
    const g = s.firlat && s.firlat.guc ? s.firlat.guc : 0;
    const pay = (g ? Math.round(C.TAM_ITIS * g) : C.TAM_ITIS) + (e.seri % 3 === 0 ? (g ? Math.round(C.TAM_SERI_ITIS * g) : C.TAM_SERI_ITIS) : 0);
    const vx = (s.p.x - s.p.px) / C.DT, vy = (s.p.y - s.p.py) / C.DT;
    const a = tepe(vx, vy, s.def.maxV, s.firlatKalk || (s.makaraKalk ? C.MAKARA_KALDIR : 1)), b = tepe(vx, vy + pay, s.def.maxV), ham = Math.hypot(vx, vy);
    // menzile giren hedefler: tepe noktasından menzilde olan, bırakış yerinden yukarıdaki (UP_RISE) halkalar; TAM'lı ve TAM'sız tepe
    const say = q => s.rings.filter(r => !r.kapi && !r.basHalka && r.y < s.p.y - C.UP_RISE && Math.hypot(r.x - (s.p.x + q.x), r.y - (s.p.y - q.h)) <= C.HOOK_MAX - 4).length;
    const na = say(a), nb = say(b);
    FIR.push({ h: a.h, t: a.t, hTam: a.h - b.h, tTam: a.t - b.t, vy: -vy, tavan: ham > (s.def.maxV || C.MAXV) + 1, alev: s.alev, men: na, menTam: na - nb });
  }
}
// tarz: usta (akış, ip 60 ± 10 kala, hatasız), dikkatli (akış, 35–95 kala, %5), dusunmeden (akış 60, %5), ortalama (temkinli %10), spam
function oyna(def, tarz, seed, olc) {
  const r = rng(seed * 977 + 5), p = tarz === 'usta' ? 0 : tarz === 'ortalama' ? 0.1 : 0.05;
  let s = E.createSim(def), k = 0, ek = 0;
  while (s.t + ek < MAXT) {
    if (s.status === 'won') break;
    if (s.status === 'dead') { if (def.fenerli && E.fenerDon(s)) { ek += 1; continue; } break; }
    if (tarz === 'spam') {
      const f = k++ % 2 ? 0.75 : 0.25, a = bekle(s, f, E.aim(s, f));
      E.press(s, a.x, a.y, { f: a.f, keep: !!a.miss }); step(s, 0.15 + (r() * 2 - 1) * 0.05); E.release(s); step(s, Math.max(0.02, 0.1 + (r() * 2 - 1) * 0.05)); continue;
    }
    let f = iyiTaraf(s);
    if (f == null) { step(s, 0.1); continue; }
    if (r() < p) { if (s.rope || r() < 0.5) f = 1 - f; else step(s, 0.9); }
    const a = bekle(s, f, E.aim(s, f));
    if (!a.miss && tarz === 'ortalama') E.release(s);
    E.press(s, a.x, a.y, { f: a.f, keep: !!a.miss, rescue: !!a.rescue });
    step(s, 0.8, () => (s.rope && !s.hook) || !s.hook);
    if (!s.rope || a.miss) { step(s, 0.3); continue; }
    if (tarz === 'ortalama') {
      step(s, 1.6, () => (s.rope && s.rope.len <= C.MIN_LEN + 0.01 && Math.hypot(s.p.x - s.p.px, s.p.y - s.p.py) / C.DT < 120) || (!s.rope && !s.hook && s.springs > 0 && s.p.y - s.p.py > -0.4));
      step(s, 0.35); continue;
    }
    const L = tarz === 'dikkatli' ? 35 + r() * 60 : 60 + (r() * 2 - 1) * 10;
    step(s, 1.2, () => s.rope && s.rope.len <= C.MIN_LEN + L);
    const i0 = s.events.length; E.release(s); if (olc) kayit(s, i0);
    step(s, 0.08);
  }
  return { s, t: s.t + ek };
}
const ort = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
const orta = a => { if (!a.length) return 0; const b = a.slice().sort((x, y) => x - y); return b[b.length >> 1]; };
const yz = (a, b) => b ? Math.round(100 * a / b) + '%' : '-';
console.log('Fırlatma ölçümü · aday: ' + (F ? F.ad + ' ' + JSON.stringify(F) : 'bugün (parametresiz)') + (HK !== 1 ? ' · akış hedefi ×' + HK : '') + ` · Hikâye ${ILK}–${SON}, ${N} deneme`);

// ---------- B (ve A) ----------
const MODEL = ['usta', 'dikkatli', 'dusunmeden', 'ortalama', 'spam'];
const B = {};
MODEL.forEach(m => { B[m] = { n: 0, gec: 0, sure: [], par: 0, akis: 0, akisOran: [], tam: 0, kanca: 0, fek: 0, bolge: {} }; });
for (let no = ILK; no <= SON; no++) {
  const def = no > T.kisaSayi ? G.createKisaIkinci(no - T.kisaSayi) : G.createKisa(no);
  const bi = (no > T.kisaSayi ? 'II ' : 'I ') + (['Taş', 'Maden', 'Kristal', 'Kule'][def.bolge || 0] || def.bolge);
  const hedef = Math.round(def.flow * HK);
  for (const m of MODEL) {
    for (let d = 1; d <= N; d++) {
      const { s, t } = oyna(def, m, no * 31 + d, m === 'usta');
      const o = B[m], won = s.status === 'won', akisOk = won && s.maxCombo >= hedef;
      o.n++; if (won) { o.gec++; o.sure.push(t); }
      if (won && s.shots - s.misses <= def.par) o.par++;
      if (akisOk) o.akis++;
      o.akisOran.push(s.maxCombo / hedef); o.tam += s.tam; o.kanca += s.hooks; o.fek += s.firlatAkisEk || 0;
      const bb = o.bolge[bi] || (o.bolge[bi] = { n: 0, akis: 0 }); bb.n++; if (akisOk) bb.akis++;
    }
  }
}
console.log('\nA. TAM bırakış (usta modeli, ' + FIR.length + ' bırakış; tepe = bırakıştan tepe noktasına, duvarsız):');
console.log(`  yukarı hız ort ${ort(FIR.map(x => x.vy)).toFixed(0)} birim/sn · tepe ort ${(ort(FIR.map(x => x.h)) / 20).toFixed(2)} m, ortanca ${(orta(FIR.map(x => x.h)) / 20).toFixed(2)} m · tepeye süre ort ${ort(FIR.map(x => x.t)).toFixed(3)} sn`);
console.log(`  TAM payı: yükseklik ort +${(ort(FIR.map(x => x.hTam)) / 20).toFixed(2)} m, süre ort +${ort(FIR.map(x => x.tTam)).toFixed(3)} sn · hız tavanına (MAXV ${C.MAXV}) takılan ${yz(FIR.filter(x => x.tavan).length, FIR.length)}`);
console.log(`  menzil: tepeden menzildeki yukarı halka ort ${ort(FIR.map(x => x.men)).toFixed(2)} (TAM payı +${ort(FIR.map(x => x.menTam)).toFixed(2)}) · TAM'la yeni halka menzile giren bırakış ${yz(FIR.filter(x => x.menTam > 0).length, FIR.length)}`);
[0, 1, 2, 3].forEach(a => { const L = FIR.filter(x => x.alev === a); if (L.length) console.log(`    alev ${a}: ${L.length} bırakış, TAM payı +${(ort(L.map(x => x.hTam)) / 20).toFixed(2)} m / +${ort(L.map(x => x.tTam)).toFixed(3)} sn, tavana takılan ${yz(L.filter(x => x.tavan).length, L.length)}`); });

console.log('\nB. Hikâye modelleri (ilk deneme, ölünce son fenerden; geçme · süre ortanca · atış ≤ par · Akış madalyası · en iyi akış / hedef · TAM / kanca · fırlatma ek akışı / koşu):');
for (const m of MODEL) {
  const o = B[m];
  console.log(`  ${m.padEnd(10)} geç ${yz(o.gec, o.n)} · süre ${orta(o.sure).toFixed(1)} sn · par ${yz(o.par, o.n)} · Akış ${yz(o.akis, o.n)} · akış/hedef ${ort(o.akisOran).toFixed(2)} · TAM ${yz(o.tam, o.kanca)} · ek ${(o.fek / o.n).toFixed(1)}`);
  console.log('             Akış madalyası bölgeye göre: ' + Object.keys(o.bolge).map(k => `${k} ${yz(o.bolge[k].akis, o.bolge[k].n)}`).join(' · '));
}

// ---------- C ----------
if (YALNIZ_B) process.exit(0);
console.log('\nC. Günlük (10 gün × 3, 500 m bitiş) ve Haftalık (4 hafta × 3, 200 sn): puan ortanca · en iyi akış ortanca · bitiş süresi ortanca');
for (const m of ['usta', 'dikkatli', 'ortalama', 'spam']) {
  const gp = [], ga = [], gs = [], hp = [], ha = [];
  for (let sd = 1; sd <= 10; sd++) {
    const key = '2026-12-' + String(10 + sd).padStart(2, '0'), kural = G.gunKurali(key);
    for (let d = 0; d < 3; d++) {
      const def = G.createEndless(sd * 13 + d * 101, kural); def.bitisM = EKO.GUN_BITIS ? EKO.GUN_BITIS.metre : 500;
      const { s } = oyna(def, m, sd * 7 + d, false);
      gp.push(E.finalScore(s)); ga.push(s.maxCombo); if (s.status === 'won' && s.bitisT != null) gs.push(s.bitisT);
    }
  }
  if (G.createHaftalik) for (let sd = 1; sd <= 4; sd++) for (let d = 0; d < 3; d++) { const { s } = oyna(G.createHaftalik(sd * 7), m, sd * 11 + d, false); hp.push(E.finalScore(s)); ha.push(s.maxCombo); }
  console.log(`  ${m.padEnd(10)} Günlük puan ${orta(gp)} · akış x${orta(ga)} · bitiş ${gs.length ? orta(gs).toFixed(1) + ' sn (' + gs.length + '/30)' : '-'}  |  Haftalık puan ${orta(hp)} · akış x${orta(ha)}`);
}
