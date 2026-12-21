// Hız 2 ölçümü (Görev 36, v0.99.108; docs/hiz2.md): Kanca 2 (kapalı) ile hız 2 aynı bölüm ve tohumlarda yan yana. Tek süreç.
//   node tools/hiz2-olcum.js [ilk=1] [son=166]     ADIM=5 her 5. bölüm · TOHUM=2 bölüm başına koşu · SONSUZ=40 düşünmeyenlere tohum (0: Sonsuz yok) · DTOHUM=8 DSURE=120 düşünenlere tohum ve süre
//   AYAR="h2=;b=seri:700,tam:300" denenecek değerler (boş: öntanımlı) · MODEL=kusursuz,spam yalnız o modeller · HIKAYE=0 yalnız Sonsuz · YUKSEKLIK=1 yalnız fırlatma yükseklikleri
// Modeller: kusursuz (hep TAM penceresinde bırakır, hatasız) · akis (aynısı, %5 yanlış yan ya da duraksama) · temkinli (sarılınca sıradakine, %5 hata) ·
// düşünmeyenler: rastgele, sirali (kısa), uzun (0,5 sn tutar). Sonsuz: düşünenler 120 sn'de metre, düşünmeyenler yakalanana dek (en çok 600 sn).
// Fırlatma güvenliği: her ödülden sonraki 1 sn içinde ölüm; "boşa giden": 2,5 sn içinde ödül anındaki yerin üstünde bir yere tutunulmadı.
const E = require('../js/engine.js'), G = require('../js/gen.js');
const C = E.CFG, MAXT = 300, ILK = +process.argv[2] || 1, SON = +process.argv[3] || 166, ADIM = +process.env.ADIM || 1, TOHUM = +process.env.TOHUM || 2;
const AYAR = { kapali: { kanca2: true, hiz2: false } };
for (const a of (process.env.AYAR || 'h2=').split(';')) { const i = a.indexOf('='); AYAR[a.slice(0, i)] = { kanca2: true, hiz2: true, h2: a.slice(i + 1) }; }
const SEC = (process.env.MODEL || '').split(',').filter(Boolean);
const MODEL = [['kusursuz', 0], ['akis', 0.05], ['temkinli', 0.05], ['rastgele', 0], ['sirali', 0], ['uzun', 0]].filter(m => !SEC.length || SEC.includes(m[0]));
const DUSUNEN = ['kusursuz', 'akis', 'temkinli'], TUR = ['akis', 'seri', 'kurtar', 'hiz'];
const tarif = n => n > 83 ? G.createKisaIkinci(n - 83) : G.createKisa(n);
function rng(seed) { let x = seed >>> 0 || 1; return () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296); }
const ok = a => (a.kind !== 'none' && !a.miss) || !!a.bekle, hed = a => a.bekle || a;
const yeniIst = () => { const o = { tam: 0, birak: 0, olum: 0 }; TUR.forEach(t => { o[t] = { n: 0, olum: 0, bos: 0 }; }); return o; };

function oyna(def0, ayar, tarz, p, seed, sinir, ist) {
  const def = Object.assign({}, def0, AYAR[ayar]), r = rng(seed * 977 + Math.round(p * 1000) + 5), spam = !DUSUNEN.includes(tarz);
  const kutulu = !!(def.boxes && def.boxes.length);
  let s = E.createSim(def), ek = 0, k = 0, kutuN = 0, kutuT = 0, donus = 0, bekT = 0, izle = [], tepe = 0;
  const adim = () => {
    const ot = s.t; s.events.length = 0; E.step(s); olay(ot);
  };
  function olay(ot) {
    for (const e of s.events) {
      if (e.type === 'h2') { ist[e.tur].n++; izle.push({ t: s.t, y: e.y, tur: e.tur }); }
      else if (e.type === 'tam') ist.tam++; else if (e.type === 'release') ist.birak++;
      else if (e.type === 'attach') izle = izle.filter(z => z.t === s.t || e.y >= z.y - 5);
      else if (e.type === 'dead') { ist.olum++; for (const z of izle) if (s.t - z.t <= 1) ist[z.tur].olum++; izle = []; }
    }
    s.events.length = 0;
    if (izle.length) izle = izle.filter(z => { if (s.t - z.t < 2.5) return true; ist[z.tur].bos++; return false; });
  }
  const bas = a => { E.press(s, a.x, a.y, { f: a.f, keep: !!a.miss, rescue: !!a.rescue }); olay(); };
  const birak = () => { E.release(s); olay(); };
  const step = (sec, u) => { for (let i = 0; i < Math.round(sec / C.DT) && s.status === 'play'; i++) { adim(); if (u && u()) return; } };
  const bekle = a => a.bekle ? E.k2BekleKos(s, a, adim) : a;
  function taraf() {
    const L = E.aim(s, 0.25), R = E.aim(s, 0.75);
    if (L.rescue || R.rescue) return L.rescue ? 0.25 : 0.75;
    const oL = ok(L) && hed(L).kind !== 'box', oR = ok(R) && hed(R).kind !== 'box';
    if (!oL && !oR) return null;
    if (oL && oR) return hed(L).y <= hed(R).y ? 0.25 : 0.75;
    return oL ? 0.25 : 0.75;
  }
  const korSinir = () => s.rope && s.rope.korBas != null && s.t >= s.rope.korBas + C.KOR_SN - 0.45;
  const yayTepe = () => !s.rope && !s.hook && s.springs > 0 && s.p.y - s.p.py > -0.4;
  const hiz = () => Math.hypot(s.p.x - s.p.px, s.p.y - s.p.py) / C.DT;
  while (s.t + ek < sinir) {
    if (s.status === 'won') break;
    if (s.status === 'dead') {
      if (def.endless) break;
      izle = [];
      if (E.fenerDon(s)) { donus++; ek += 1; continue; }
      const t0 = s.t + ek; s = E.createSim(def); ek = t0 + 1; kutuN = 0; donus++; continue;
    }
    if (spam) {
      const f = tarz === 'rastgele' ? (r() < 0.5 ? 0.25 : 0.75) : k++ % 2 ? 0.75 : 0.25;
      bas(bekle(E.aim(s, f)));
      step(tarz === 'uzun' ? 0.5 : tarz === 'rastgele' ? 0.08 + r() * 0.3 : 0.15); birak(); step(tarz === 'uzun' ? 0.05 : tarz === 'rastgele' ? 0.05 + r() * 0.2 : 0.1); continue;
    }
    const asili = !!(s.rope && s.rope.kind === 'anchor');
    if (kutulu && !s.gatesOpen && kutuN < 12 && asili && s.t - kutuT > 0.2) {
      const kf = [0.25, 0.75].find(f => hed(E.aim(s, f)).kind === 'box');
      if (kf != null) { kutuN++; const a = bekle(E.aim(s, kf)); birak(); bas(a); step(0.6, () => (s.rope && !s.hook) || !s.hook); step(1.2); birak(); step(1.0); kutuT = s.t; continue; }
    }
    let f = taraf();
    if (f == null) { step(0.05); bekT += 0.05; if (asili && bekT > 1) { birak(); step(0.15); bekT = 0; } continue; }
    bekT = 0;
    if (p && r() < p) { if (s.rope || r() < 0.5) f = 1 - f; else step(0.9); }
    const a = bekle(E.aim(s, f));
    if (!a.miss && tarz === 'temkinli') birak();
    bas(a); step(0.8, () => (s.rope && !s.hook) || !s.hook);
    if (!s.rope || a.miss) { step(0.05); continue; }
    if (def.kutuBil && kutulu && !s.gatesOpen && kutuN < 12 && s.rope.ref && s.rope.ref.y < s.boxes[0].y) { step(1.6, () => s.rope && s.rope.len <= C.MIN_LEN + 0.01 && hiz() < 120); continue; } // Görev 44: kapak kapalıyken asılı durur, döngünün başında kutuyu çeker
    if (tarz !== 'temkinli') { step(1.2, () => s.rope && s.rope.len <= 60); birak(); step(0.08); continue; }
    step(1.6, () => korSinir() || (s.rope && s.rope.len <= C.MIN_LEN + 0.01 && hiz() < 120) || yayTepe());
    if (s.rope) step(0.35, korSinir);
  }
  return { w: s.status === 'won' ? 1 : 0, t: Math.min(sinir, s.t + ek), d: donus, m: E.meters(s), combo: s.maxCombo };
}
// Fırlatma yüksekliği: halkanın 260 birim altından tutun, ip 60'a inince bırak, başka basış yok; halkanın üstüne kaç metre çıkıldı
function tepe(h2, o, kur) {
  const x = 180 + o.yan, s = E.createSim({ H: 4000, start: [180, 2000], rects: [], goal: [300, 100], rings: [[x, 1740, o.tur]], kanca2: true, hiz2: h2 });
  s.p.px = s.p.x; s.p.py = s.p.y; E.press(s, x, 1740, { f: 0.25 });
  for (let i = 0; i < 90 && !s.rope; i++) E.step(s);
  if (!s.rope) throw new Error('tutunmadı');
  if (kur) kur(s);
  while (s.rope && s.rope.len > (o.len || 60)) E.step(s);
  for (let i = 0; i < (o.bekle || 0) * 120; i++) E.step(s);
  E.release(s); const v = Math.round(-(s.p.y - s.p.py) / C.DT); let en = s.p.y;
  for (let i = 0; i < 400; i++) { E.step(s); en = Math.min(en, s.p.y); }
  return { m: (1740 - en) / 20, v };
}
const AN = [['erken bırakış (TAM değil)', { len: 120 }], ['TAM', {}], ['TAM, alev 3', {}, s => { s.combo = 5; s.alevPuan = 7; s.alev = 3; }], ['üst üste 3. TAM', {}, s => { s.tamSeri = 2; s.h2Seri = 2; }],
  ['akış eşiği (6) + TAM, alev 1', {}, s => { s.combo = 6; s.alevPuan = 3; s.alev = 1; s.h2AkisHak = true; }], ['hız halkası, TAM anında', { tur: 'hiz' }], ['hız halkası, 1 sn asılıp', { tur: 'hiz', bekle: 1 }]];
module.exports = { oyna, AYAR, yeniIst, tarif, tepe, AN };
if (require.main === module) {
  const orta = a => a.length ? a.slice().sort((x, y) => x - y)[a.length >> 1] : NaN, ort = a => a.reduce((x, y) => x + y, 0) / a.length, AY = Object.keys(AYAR);
  const sure = (n, ay, m) => ay + '/' + m, bas0 = Date.now();
  const guven = i => TUR.map(t => `${t} ${i[t].n}` + (i[t].n ? ` (ölüm ${i[t].olum}, boşa ${(100 * i[t].bos / i[t].n).toFixed(1)}%)` : '')).join(' · ') + ` · TAM ${i.tam}/${i.birak} bırakış · ölüm ${i.olum}`;
  if (process.env.YUKSEKLIK) { // YUKSEKLIK=1: yalnız fırlatma yükseklikleri
    for (const yan of [0, 120]) for (const [ad, o, kur] of AN) { const a = tepe(false, Object.assign({ yan }, o), kur), b = tepe(true, Object.assign({ yan }, o), kur); console.log(`halka ${yan ? 'yanda ' : 'tepede'} · ${ad.padEnd(30)} bugün ${a.m.toFixed(1)} m (${a.v}) → hız 2 ${b.m.toFixed(1)} m (${b.v})`); }
    process.exit(0);
  }
  if (process.env.HIKAYE !== '0') {
    const NL = []; for (let n = ILK; n <= SON; n += ADIM) NL.push(n);
    console.log(`== Hikâye ${ILK}–${SON}, ${NL.length} bölüm × ${TOHUM} tohum (300 sn)`);
    for (const [m, p] of MODEL) {
      const R = {};
      for (const ay of AY) { const i = yeniIst(); R[ay] = { i, L: NL.flatMap(n => { const d = tarif(n), o = []; for (let sd = 1; sd <= TOHUM; sd++) o.push(Object.assign(oyna(d, ay, m, p, n * 31 + sd, MAXT, i), { n })); return o; }) }; }
      for (const ay of AY) {
        const L = R[ay].L, or = L.map((x, j) => x.w && R.kapali.L[j].w ? x.t / R.kapali.L[j].t : null).filter(x => x != null), top = or.length ? L.reduce((a, x, j) => a + (x.w && R.kapali.L[j].w ? x.t : 0), 0) / L.reduce((a, x, j) => a + (x.w && R.kapali.L[j].w ? R.kapali.L[j].t : 0), 0) : NaN;
        const bit = new Set(L.filter(x => !x.w).map(x => x.n)); L.filter(x => x.w).forEach(x => bit.delete(x.n));
        console.log(`${m.padEnd(9)} ${ay.padEnd(8)} geçti %${(100 * ort(L.map(x => x.w))).toFixed(1)} süre ${orta(L.filter(x => x.w).map(x => x.t)).toFixed(1)} · aynı koşuda oran: ortanca ${orta(or).toFixed(3)}, toplam ${top.toFixed(3)} · dönüş ${ort(L.map(x => x.d)).toFixed(2)} · hiç bitmeyen: ${[...bit].join(',') || 'yok'}`);
        if (ay !== 'kapali') console.log('          ' + guven(R[ay].i));
      }
    }
  }
  const N = process.env.SONSUZ == null ? 40 : +process.env.SONSUZ, DN = +process.env.DTOHUM || 8, DSN = +process.env.DSURE || 120;
  if (N > 0) {
    console.log(`== Sonsuz (düşünenler ${DN} tohum, ${DSN} sn; düşünmeyenler ${N} tohum, yakalanana dek)`);
    for (const [m, p] of MODEL) {
      const d = DUSUNEN.includes(m); let k0 = 0;
      for (const ay of AY) {
        const i = yeniIst(), L = []; for (let sd = 1; sd <= (d ? DN : N); sd++) L.push(oyna(G.createEndless(sd), ay, m, p, sd * 7, d ? DSN : 600, i));
        const M = L.map(x => x.m), o = ort(M), se = Math.sqrt(M.reduce((a, b) => a + (b - o) ** 2, 0) / Math.max(1, M.length - 1) / M.length); if (ay === 'kapali') k0 = o;
        console.log(`${m.padEnd(9)} ${ay.padEnd(8)} ${Math.round(o)} ± ${Math.round(se)} m (${(100 * (o / k0 - 1)).toFixed(0)}%), ortanca ${Math.round(orta(M))}, süre ${Math.round(ort(L.map(x => x.t)))} sn`);
        if (ay !== 'kapali' || d) console.log('          ' + guven(i));
      }
    }
  }
  console.log(`(${Math.round((Date.now() - bas0) / 1000)} sn)`);
}
