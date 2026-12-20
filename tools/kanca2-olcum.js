// Kanca 2 ölçümü (Görev 34, v0.99.105; docs/kanca2.md): bugünkü nişan kuralı ile yeni kural aynı bölüm ve tohumlarda yan yana.
//   node tools/kanca2-olcum.js [ilk=1] [son=166]     (167–206: gizli Sarnıç bölümleri)   SUREC=6 paralel süreç sayısı   AYRINTI=1 her bölüm
// Ayarlar: eski (bugün) · k2 (yeni kural + süzülüş) · k2-sz (yeni kural, süzülüş yok). Bölümlere dokunmaz, yalnız ölçer.
// Düşünen modeller: temkinli (sarılınca sıradakine, hata %0 / %5), akış %5 (ipi erken bırakır), yavaş %5 (halkada 1,35 sn fazla bekler), arayan (iki yan da
// doluysa %30 öbürünü seçer), bakan (seçimin 5 halka ilerisine bakar; çıkmaza gitmez). Hepsi adayı olmayan yana basmaz, aday yoksa
// bekler; asılıyken 1 sn aday çıkmazsa ipi bırakır. "Hata": yanlış yana basma ya da duraksama (tools/hikaye-denge.js ile aynı).
// Düşünmeyenler: spam (sırayla), rastgele, uzun (sırayla, 0,5 sn tutar), sağ, sol. Ölünce fenerden ya da baştan; en çok 300 sn.
const E = require('../js/engine.js'), G = require('../js/gen.js'), SR = require('../js/sarnic.js');
const { fork } = require('child_process');
const C = E.CFG, MAXT = 300, ILK = +process.argv[2] || 1, SON = +process.argv[3] || 166;
const AYAR = { eski: { kanca2: false }, k2: { kanca2: true, suzulV: C.K2_SUZUL_V }, 'k2-sz': { kanca2: true, suzulV: 0 } };
// SUZULLER=420,460,500: yalnız yeni kural, bu süzülüş sınırlarıyla yan yana (ayar adları s420, s460…); süre oranı ilkine göre
if (process.env.SUZULLER) { for (const a in AYAR) delete AYAR[a]; for (const v of process.env.SUZULLER.split(',')) AYAR['s' + v] = { kanca2: true, suzulV: +v }; }
const REF = Object.keys(AYAR)[0], YENI = Object.keys(AYAR).filter(a => a !== 'eski');
const SEC = (process.env.MODEL || '').split(',').filter(Boolean); // MODEL=akis,spam yalnız o modeller
const MODEL = [['temkinli0', 0, 2], ['temkinli', 0.05, 3], ['akis', 0.05, 3], ['yavas', 0.05, 2], ['arayan', 0, 4], ['bakan', 0, 3], ['spam', 0, 4], ['rastgele', 0, 4], ['uzun', 0, 3], ['sag', 0, 1], ['sol', 0, 1]].filter(m => !SEC.length || SEC.includes(m[0]));
const DUSUNEN = ['temkinli0', 'temkinli', 'akis', 'yavas', 'arayan', 'bakan'].filter(m => MODEL.some(x => x[0] === m)), EZBER = ['spam', 'rastgele', 'uzun'].filter(m => MODEL.some(x => x[0] === m));
const tarif = n => n > 166 ? SR.bolum(n) : n > 83 ? G.createKisaIkinci(n - 83) : G.createKisa(n);
function rng(seed) { let x = seed >>> 0 || 1; return () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296); }
const asiliMi = s => !!(s.rope && s.rope.kind === 'anchor');
const ok = a => (a.kind !== 'none' && !a.miss) || !!a.bekle;
const hed = a => a.bekle || a;

// Bakan modelin ileri görüşü: (x, y) halkasında asılıyken kuralın iki yanda vereceği hedeflerle çıkılabilen en yüksek y (duvar ve kutu sayılmaz)
function umut(s, x, y, d) {
  if (d === 0) return y;
  const hy = y + C.MIN_LEN; let sol = null, sag = null;
  const bak = (rx, ry) => { if (y - ry <= C.K2_YUKARI || Math.hypot(rx - x, ry - hy) > C.HOOK_MAX - 4) return; if (rx - x <= C.K2_YAKIN_V && (!sol || rx < sol[0])) sol = [rx, ry]; if (rx - x >= -C.K2_YAKIN_V && (!sag || rx > sag[0])) sag = [rx, ry]; };
  for (const g of s.rings) if (!g.kapi && !g.batik && !(g.gecit)) bak(g.x, g.y);
  if (s.goal) bak(s.goal.x, s.goal.y);
  let en = y;
  for (const h of [sol, sag]) if (h) en = Math.min(en, s.goal && h[0] === s.goal.x && h[1] === s.goal.y ? -1e6 : umut(s, h[0], h[1], d - 1));
  return en;
}

function oyna(def0, ayar, tarz, p, seed, ist) {
  const def = Object.assign({}, def0, AYAR[ayar]), k2 = ayar !== 'eski', r = rng(seed * 977 + Math.round(p * 1000) + 5);
  const kutulu = !!(def.boxes && def.boxes.length);
  let s = E.createSim(def), ek = 0, k = 0, kutuN = 0, oncekiSay = { shots: 0, misses: 0, rescues: 0 }, tikN = 0, bosT = null, gec = [], donus = 0, kutuT = 0;
  const top = { shots: 0, misses: 0, rescues: 0 };
  const topla = () => { for (const q of ['shots', 'misses', 'rescues']) top[q] += s[q] - oncekiSay[q]; };
  function gozle() { // her 0,05 sn: kurtarmasız boşluk ve sallanırken taraf değiştirme (yalnız yeni kural)
    if (!ist || !k2 || s.status !== 'play') { if (bosT != null && s.status === 'dead' && ist) { ist.boslukOlum++; } bosT = null; return; }
    if (tikN++ % 6 || (kutulu && !s.gatesOpen)) return; // kutu bulmacası sürerken sayılmaz (bot kutuyu bilerek düşerek çeker)
    const a = asiliMi(s);
    if (!a) {
      ist.havaOrnek++; gec = [];
      const L = E.aim(s, 0.25), R = E.aim(s, 0.75), ig = E.currentIgnore(s);
      const bos = !ok(L) && !ok(R) && !L.rescue && !R.rescue && !E.kilitli(s) && !s.hook && E.candidates(s).some(c => c.ref !== ig && E.reachable(s, c, ig));
      if (bos) { ist.boslukOrnek++; if (bosT == null) bosT = s.t; else if (s.t - bosT >= 0.2 && bosT >= 0) { ist.bosluk++; bosT = -1e9; } } else bosT = null;
      return;
    }
    bosT = null;
    if (tarz !== 'yavas') return;
    if (s.rope.len > C.MIN_LEN + 0.01) { gec = []; return; }
    const ig = E.currentIgnore(s), yan = new Map(), L = E.aim(s, 0.25), R = E.aim(s, 0.75);
    for (const c of E.candidates(s)) if (c.ref !== ig && s.rope.y - c.y > C.K2_YUKARI && E.reachable(s, c, ig)) yan.set(c.ref, c.x - s.p.x);
    gec.push({ rope: s.rope.ref, yan, L: ok(L) ? hed(L).ref : null, R: ok(R) ? hed(R).ref : null });
    const o = gec.length > 4 ? gec.shift() : null;
    if (!o || o.rope !== s.rope.ref) return;
    const n = gec[gec.length - 1];
    o.yan.forEach((dx, ref) => { ist.salHalka++; const d2 = n.yan.get(ref); if (d2 != null && Math.sign(d2) !== Math.sign(dx)) ist.salTaraf++; if (d2 != null && ((dx < -C.K2_YAKIN_V && d2 > C.K2_YAKIN_V) || (dx > C.K2_YAKIN_V && d2 < -C.K2_YAKIN_V))) ist.salTam++; });
    if (o.L) { ist.salSecim++; if (n.L !== o.L) ist.salSecimDeg++; } if (o.R) { ist.salSecim++; if (n.R !== o.R) ist.salSecimDeg++; }
  }
  const adim = x => { E.step(x); gozle(); };
  const step = (sec, u) => { for (let i = 0; i < Math.round(sec / C.DT) && s.status === 'play'; i++) { adim(s); if (u && u()) return; } };
  function bekle(f, a) { // bekleyen basış: yeni kuralda motorun ortak yardımcısı, bugünküde oyundaki döngü
    if (!a.bekle) return a;
    if (a.k2) return E.k2BekleKos(s, a, adim);
    const son = s.t + C.BEKLE_SN; while (s.status === 'play') { adim(s); a = E.aim(s, f); if (!a.bekle || s.t >= son || s.p.y - s.p.py >= 0) break; } return a;
  }
  const bas = a => { if (a.rescue && ist) ist.kurtarmaYer.push(Math.round((s.startY - s.p.y) / 20)); E.press(s, a.x, a.y, { f: a.f, keep: !!a.miss, rescue: !!a.rescue }); };
  function taraf() {
    const L = E.aim(s, 0.25), R = E.aim(s, 0.75), y = a => hed(a).y;
    if (L.rescue || R.rescue) return L.rescue ? 0.25 : 0.75;
    const oL = ok(L) && hed(L).kind !== 'box', oR = ok(R) && hed(R).kind !== 'box';
    if (!oL && !oR) return null;
    if (tarz === 'bakan') {
      const u = a => s.goal && hed(a).kind === 'goal' ? -1e6 : umut(s, hed(a).x, hed(a).y, 5), uL = oL ? u(L) : 1e9, uR = oR ? u(R) : 1e9, en = Math.min(uL, uR);
      const simdi = asiliMi(s) ? umut(s, s.rope.x, s.rope.y, 5) : null; // asılıyken umulandan kötüyse sallanmayı en çok 0,6 sn bekler
      if (simdi != null && en > simdi + 40 && bekT < 0.6) return 'bekle';
      return uL === uR ? (y(L) <= y(R) ? 0.25 : 0.75) : uL < uR ? 0.25 : 0.75;
    }
    if (oL && oR) { const f = y(L) <= y(R) ? 0.25 : 0.75; return tarz === 'arayan' && r() < 0.3 ? 1 - f : f; }
    return oL ? 0.25 : 0.75;
  }
  let bekT = 0;
  const korSinir = () => s.rope && s.rope.korBas != null && s.t >= s.rope.korBas + C.KOR_SN - 0.45;
  const yayTepe = () => !s.rope && !s.hook && s.springs > 0 && s.p.y - s.p.py > -0.4;
  const hiz = () => Math.hypot(s.p.x - s.p.px, s.p.y - s.p.py) / C.DT;
  while (s.t + ek < MAXT) {
    if (s.status === 'won') break;
    if (s.status === 'dead') {
      if (E.fenerDon(s)) { donus++; ek += 1; continue; }
      topla(); const t0 = s.t + ek; s = E.createSim(def); ek = t0 + 1; kutuN = 0; donus++; continue;
    }
    if (tarz === 'spam' || tarz === 'uzun' || tarz === 'rastgele') {
      const f = tarz === 'rastgele' ? (r() < 0.5 ? 0.25 : 0.75) : k++ % 2 ? 0.75 : 0.25;
      bas(bekle(f, E.aim(s, f)));
      step(tarz === 'uzun' ? 0.5 : tarz === 'rastgele' ? 0.08 + r() * 0.3 : 0.15 + (r() * 2 - 1) * 0.05); E.release(s); step(tarz === 'uzun' ? 0.05 : tarz === 'rastgele' ? 0.05 + r() * 0.2 : Math.max(0.02, 0.1 + (r() * 2 - 1) * 0.05)); continue;
    }
    if (tarz === 'sag' || tarz === 'sol') {
      const f = tarz === 'sag' ? 0.75 : 0.25, a = bekle(f, E.aim(s, f));
      if (!a.miss) E.release(s);
      bas(a); step(0.8, () => (s.rope && !s.hook) || !s.hook);
      if (a.miss || !s.rope) { step(0.3); continue; }
      step(1.6, () => (s.rope && s.rope.len <= C.MIN_LEN + 0.01 && hiz() < 120) || yayTepe()); continue;
    }
    if (kutulu && !s.gatesOpen && kutuN < 12 && asiliMi(s) && s.t - kutuT > 0.2) { // kutu: bugün üstüne basarak, yeni kuralda yalnız yan seçimiyle
      const b = s.boxes[0];
      if (!k2) { kutuN++; E.release(s); E.press(s, b.x, b.y); step(0.6, () => s.rope || !s.hook); step(1.2); E.release(s); step(1.0); kutuT = s.t; continue; }
      const kf = [0.25, 0.75].find(f => hed(E.aim(s, f)).kind === 'box');
      if (kf != null) { kutuN++; const a = bekle(kf, E.aim(s, kf)); E.release(s); bas(a); step(0.6, () => (s.rope && !s.hook) || !s.hook); step(1.2); E.release(s); step(1.0); kutuT = s.t; continue; }
    }
    let f = taraf();
    if (f === 'bekle') { step(0.05); bekT += 0.05; continue; }
    if (f == null) { step(0.05); bekT += 0.05; if (asiliMi(s) && bekT > 1) { E.release(s); step(0.15); bekT = 0; } continue; }
    bekT = 0;
    if (p && r() < p) { if (s.rope || r() < 0.5) f = 1 - f; else step(0.9); }
    const a = bekle(f, E.aim(s, f));
    if (!a.miss && tarz !== 'akis') E.release(s);
    bas(a); step(0.8, () => (s.rope && !s.hook) || !s.hook);
    if (!s.rope || a.miss) { step(k2 ? 0.05 : 0.3); continue; }
    if (tarz === 'akis') { step(1.2, () => s.rope && s.rope.len <= 60); E.release(s); step(0.08); continue; }
    step(1.6, () => korSinir() || (s.rope && s.rope.len <= C.MIN_LEN + 0.01 && hiz() < 120) || yayTepe());
    if (!s.rope) continue;
    step(0.35, korSinir); if (tarz === 'yavas' && s.rope) step(1.35, korSinir);
  }
  topla();
  const boy = s.goal ? (s.startY - s.goal.y) / 20 : 1;
  return { w: s.status === 'won' ? 1 : 0, t: Math.min(MAXT, s.t + ek), d: donus, y: s.status === 'won' ? 1 : Math.max(0, Math.min(1, (s.startY - s.topY) / 20 / boy)), a: top.shots, b: top.misses, k: top.rescues, kapi: kutulu ? !!s.gatesOpen : null };
}
const yeniIst = () => ({ havaOrnek: 0, boslukOrnek: 0, bosluk: 0, boslukOlum: 0, kurtarmaYer: [], salHalka: 0, salTaraf: 0, salTam: 0, salSecim: 0, salSecimDeg: 0 });

if (process.env.K2_PARCA) { // alt süreç: kendisine gelen bölümleri oynar
  process.on('message', n => {
    if (n == null) process.exit(0);
    const def = tarif(n), o = { n, ad: def.name, s: {} };
    for (const ay of Object.keys(AYAR)) for (const [m, p, kac] of MODEL) {
      const ist = yeniIst(), L = []; for (let i = 1; i <= kac; i++) L.push(oyna(def, ay, m.replace(/0$/, ''), p, n * 31 + i, ist));
      o.s[ay + '/' + m] = { L, ist };
    }
    process.send(o);
  });
} else {
  const sira = []; for (let n = ILK; n <= SON; n++) sira.push(n);
  const son = [], P = Math.max(1, Math.min(+process.env.SUREC || 6, sira.length)); let biten = 0;
  for (let i = 0; i < P; i++) {
    const c = fork(__filename, [], { env: Object.assign({}, process.env, { K2_PARCA: '1' }) });
    const ver = () => { const n = sira.shift(); c.send(n == null ? null : n); };
    c.on('message', o => { son.push(o); ver(); }); c.on('exit', k => { if (k) { console.log('alt süreç hata verdi'); process.exit(1); } if (++biten === P) rapor(son.sort((a, b) => a.n - b.n)); }); ver();
  }
}
function rapor(B) {
  const orta = a => a.length ? a.slice().sort((x, y) => x - y)[a.length >> 1] : NaN, top = (a, f) => a.reduce((x, y) => x + f(y), 0), AY = Object.keys(AYAR);
  console.log(`Bölüm ${B[0].n}–${B[B.length - 1].n} (${B.length} bölüm). geçti = 300 sn içinde kovaya varan koşu; süre = geçenlerin ortancası; boşa = boş atış / atış.`);
  for (const [m, p] of MODEL) {
    console.log(`${(m + (p ? ' %' + p * 100 : '')).padEnd(12)} ` + AY.map(ay => {
      const L = B.flatMap(b => b.s[ay + '/' + m].L), kz = L.filter(x => x.w);
      return `${ay}: geçti %${(100 * kz.length / L.length).toFixed(0)} süre ${orta(kz.map(x => x.t)).toFixed(1)} yol %${(100 * top(L, x => x.y) / L.length).toFixed(0)} boşa %${(100 * top(L, x => x.b) / Math.max(1, top(L, x => x.a))).toFixed(1)} dönüş ${(top(L, x => x.d) / L.length).toFixed(1)} kurtarma ${(top(L, x => x.k) / L.length).toFixed(2)}`;
    }).join(' | '));
  }
  for (const ay of YENI.filter(a => a !== REF)) for (const m of DUSUNEN.concat(EZBER.slice(0, 1))) { // aynı tohumda ikisi de bitirdiyse süre oranı
    const or = []; B.forEach(b => b.s[ay + '/' + m].L.forEach((x, i) => { const e = b.s[REF + '/' + m].L[i]; if (x.w && e.w) or.push(x.t / e.t); }));
    console.log(`süre oranı ${ay}/${REF} ${m}: ortanca ${orta(or).toFixed(2)} (${or.length} çift)`);
  }
  for (const ay of AY) {
    const hic = B.filter(b => !DUSUNEN.some(m => b.s[ay + '/' + m].L.some(x => x.w)));
    const az = B.filter(b => !hic.includes(b)).map(b => { const L = DUSUNEN.flatMap(m => b.s[ay + '/' + m].L); return [b, L.filter(x => x.w).length / L.length]; }).filter(x => x[1] < 0.5);
    console.log(`\n${ay}: hiçbir düşünen botun bitiremediği bölüm ${hic.length}: ` + hic.map(b => `${b.n} (yol %${Math.round(100 * Math.max(...DUSUNEN.flatMap(m => b.s[ay + '/' + m].L.map(x => x.y))))}${b.s[ay + '/' + DUSUNEN[0]].L[0].kapi === null ? '' : ', kutulu, kapı ' + (DUSUNEN.some(m => b.s[ay + '/' + m].L.some(x => x.kapi)) ? 'açıldı' : 'açılmadı')})`).join(', '));
    console.log(`${ay}: düşünen koşuların yarısından azının bitirdiği ${az.length}: ` + az.map(x => `${x[0].n} %${Math.round(x[1] * 100)}`).join(', '));
    if (MODEL.some(x => x[0] === 'sag') && MODEL.some(x => x[0] === 'sol')) { const tek = B.filter(b => b.s[ay + '/sag'].L[0].w || b.s[ay + '/sol'].L[0].w); console.log(`${ay}: tek yana basanın geçtiği bölüm ${tek.length}: ${tek.map(b => b.n).join(', ')}`); }
  }
  const IS = (ay, ms) => { const o = yeniIst(); B.forEach(b => ms.forEach(m => { const i = b.s[ay + '/' + m].ist; for (const k in o) if (k !== 'kurtarmaYer') o[k] += i[k]; })); return o; };
  console.log('');
  for (const ay of YENI) for (const ms of [DUSUNEN, EZBER].filter(x => x.length)) {
    const i = IS(ay, ms), kosu = top(B, b => top(ms, m => b.s[ay + '/' + m].L.length));
    console.log(`${ay} ${ms === DUSUNEN ? 'düşünen' : 'düşünmeyen'}: yukarıda aday yok, aşağıda halka var (kurtarma da yok): ipsiz sürenin %${(100 * i.boslukOrnek / Math.max(1, i.havaOrnek)).toFixed(1)}'i; 0,2 sn'den uzun ${i.bosluk} kez (${(i.bosluk / kosu).toFixed(2)}/koşu); ölüm anında bu durumda ${i.boslukOlum} düşüş; en çok: ${B.map(b => [b.n, top(ms, m => b.s[ay + '/' + m].ist.bosluk)]).filter(x => x[1]).sort((a, b) => b[1] - a[1]).slice(0, 8).map(x => x[0] + '×' + x[1]).join(' ')}`);
  }
  for (const ay of AY) { const L = B.map(b => [b.n, top(DUSUNEN, m => top(b.s[ay + '/' + m].L, x => x.k))]).filter(x => x[1]); console.log(`${ay} kurtarma (düşünen): ${L.length} bölümde ${top(L, x => x[1])} kez; en çok: ${L.sort((a, b) => b[1] - a[1]).slice(0, 12).map(x => x[0] + '×' + x[1]).join(' ')}`); }
  if (DUSUNEN.includes('yavas')) for (const ay of YENI) { const i = IS(ay, ['yavas']); console.log(`${ay} asılıyken sallanma (yavaş bot, 0,05 sn örnek, 0,2 sn arayla): halka Çıra'nın öbür yanına geçti %${(100 * i.salTaraf / Math.max(1, i.salHalka)).toFixed(2)} · bir yanın adayıyken yalnız öbür yanın adayı oldu %${(100 * i.salTam / Math.max(1, i.salHalka)).toFixed(2)} (${i.salHalka} örnek) · aynı yana basınca gelen hedef değişti %${(100 * i.salSecimDeg / Math.max(1, i.salSecim)).toFixed(2)} (${i.salSecim} örnek)`); }
  if (process.env.AYRINTI) B.forEach(b => console.log(String(b.n).padStart(3), String(b.ad).slice(0, 18).padEnd(18), AY.map(ay => ay + ' ' + DUSUNEN.map(m => { const L = b.s[ay + '/' + m].L; return m.slice(0, 4) + ' ' + L.filter(x => x.w).length + '/' + L.length; }).join(' ') + ' yol %' + Math.round(100 * Math.max(...DUSUNEN.flatMap(m => b.s[ay + '/' + m].L.map(x => x.y))))).join(' | ')));
}
