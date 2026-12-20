// Ateşböceği yerleşimi ölçümü (Görev 12, Aşama 1; docs/atesbocegi-yerlesim.md). Oyun kodu değişmez: üretilen bölüm (def) bu
// betikte dönüştürülür ve gerçek motorla oynanır.
// Soru: Hikâye'de ateşböcekleri akış yolunun neresinde, üç madalya (ateşböceği · Kusursuz · Akış) tek koşuda alınıyor mu?
// "Akış yolu": düşünmeden ama hatasız akışla oynayan oyuncunun (iki işaretten yukarıdakine basar, ip 60 kala bırakır) tutunduğu
// halkalar. Akış oyuncusu ana yolun düğümlerinin üçte birini atlar; karar noktası (alternatif) ancak bir önceki düğümde asılıyken görünür.
// Üç yerleşim karşılaştırılır (halka yerleri ve sayısı değişmez; yalnız ateşböceğinin hangi halkada olduğu):
//   S0  bugünkü: ateşböceği karar noktasında ana halkanın alternatifinde
//   S1  hepsi yolda: ateşböceği akış yolunun en yakın (yükseklikçe) düz halkasına; akışla tırmanan herkes alır
//   S2  yolda ama seçim ister: akış yolundaki bir çatalda, yukarıdakinin yanındaki ötekine (en çok DY birim aşağıda, düz halka);
//       ateşböceğini gören o yana basar, akış ve atış bozulmaz (her yer motorla denenir); düşünmeden yukarıdakine basan almaz.
//       Uygun çatal yoksa S1 gibi yolda.
//   S3  zamanlama: S1 halkası, ama ateşböceği yalnız o halkadan TAM bırakışla alınır (motor değişmez; betik taklit eder)
//   S4  karma: S2; Kristal ve Kule'de taşınan ateşböceklerinden biri ayrıca TAM ister (S3 kuralı)
// Fırlatma yolu (dal), zincir ve kraliçe ateşböceği yerinde kalır. Dönüşüm rastgele sayı çekmez.
//   node tools/ff-yol-olcum.js [deneme sayısı, varsayılan 4] [ilk, 1] [son, 83]
//   IKINCI=1 node tools/ff-yol-olcum.js 2       ikinci yolculuk (oyunda 84–166 = gen.createKisaIkinci(n − 83)); numara 1–83 verilir
//   AYRINTI=1 node tools/ff-yol-olcum.js 0      her ateşböceği (S0): akış yolunda mı, almak için sapmanın bedeli (atış, süre, akış); modelsiz
//   CIZ=2,12,30 node tools/ff-yol-olcum.js 0    bu bölümlerin S0/S1/S2 çizimi (SVG) docs/atesbocegi-yerlesim/ altına
//   TABLO=1 node tools/ff-yol-olcum.js 0        S1–S4 yerleşim tablosu (bölüm → ateşböceği halkaları) JSON olarak
//   SEV=S0,S2 node tools/ff-yol-olcum.js        yalnız bu yerleşimler (varsayılan S0,S1,S2,S3,S4)
//   CIZ=45,66 CIZ_SEV=S4 SEV=S0,S1,S4 node tools/ff-yol-olcum.js 0   çizimin üçüncü paneli S4 (varsayılan S2)
//   DY=80                                       S2 çatalının en çok yükseklik farkı
//   FIRLAT=1|2 [AKIS_HEDEF=1.5] …               v0.99.72 fırlatma adayıyla (docs/firlatma-inceleme.md); akış hedefi çarpanıyla
// v0.99.70'ten beri oyun S2 yerleşimini kullanır (bolumler.js → FF_YER, gen.js → ffYerUygula): betikteki S0 artık oyunun yerleşimi.
//   FFYER=0 node tools/ff-yol-olcum.js …        eski (v0.99.69) yerleşim S0 olur; S1–S4 ve TABLO bunun üstünden kurulur
//   SEV=S0 node tools/ff-yol-olcum.js 4         oyunun yerleşimini doğrula (IKINCI=1 ile 84–166)
//   CIZ=2,8 CIZ_SONRA=1 SEV=S0 node tools/ff-yol-olcum.js 0   önce/sonra çizimi (sonra-b2.svg …: v0.99.69 ve gerçek üretici)
//   TABLO=1 SEV=S0,S2 FFYER=0 node tools/ff-yol-olcum.js 0   oyundaki FF_YER tablosunu yeniden üretir (IKINCI=1 ile 84–166)
// Modeller (tools/hikaye-denge.js, tools/ekonomi-olcum.js ile aynı nişan oyuncusu; rota bilmez, iki işarete bakar):
//   usta-rota  (yalnız S0) bölümü bilir: ateşböceği rotası + fırlatma yolu, her düğüme akışla (tools/bot.js 'akis'; deterministik)
//   usta       nişanla, hatasız, akış (ip 60 ± 10 kala bırakır); gördüğü ateşböceği, fırlatma, zincir halkasını ve S0 ateşböceğine
//              götüren önceki iki ana halkayı seçer (ileriye bakan oyuncu)
//   dikkatli   usta gibi ama %5 hata (yanlış yan ya da geç kalma), bırakışı dağınık (ip 35–95 kala), yaklaşma halkasını bilmez
//   düşünmeden akışla, %5 hata, ateşböceğine bakmaz: iki işaretten yukarıdakine basar
//   ortalama   asılarak (temkinli), %10 hata, gördüğü ateşböceğini seçer (tools/ekonomi-olcum.js "ateşböceği avcısı")
//   spam, sağ, sol (tools/hikaye-denge.js)
// "İlk deneme": tek koşu, ölünce biter. Üç madalya: geçti; atış ≤ par; en iyi akış ≥ hedef; ateşböceklerinin hepsi (zincir 3 sayılır).
// Süre (tek çekirdek): 83 bölüm, 4 deneme, SEV=S0,S1,S2,S4 ~5,5 dk; beş yerleşim ~7 dk; IKINCI=1 2 deneme S0,S2,S4 ~4 dk; AYRINTI ~2 dk.
const fs = require('fs');
const path = require('path');
const E = require('../js/engine.js');
const G = require('../js/gen.js');
const T = require('../js/bolumler.js');
const NOT = require('../js/notlar.js');
const C = E.CFG;
const IKINCI = process.env.IKINCI === '1', AYRINTI = process.env.AYRINTI === '1', TABLO = process.env.TABLO === '1';
const CIZ = (process.env.CIZ || '').split(',').filter(Boolean).map(Number), CIZ_SONRA = process.env.CIZ_SONRA === '1';
const N = process.argv[2] != null ? +process.argv[2] : 4, ILK = +process.argv[3] || 1, SON = +process.argv[4] || T.kisaSayi, MAXT = 200;
const DY = +process.env.DY || 80;
// v0.99.72 (Görev 15): FIRLAT=1|2 fırlatma adayıyla ölçülürken akış hedefi çarpanı (AKIS_HEDEF ya da adayın akisHedef'i; yoksa 1, çıktı aynı)
const AKIS_K = +process.env.AKIS_HEDEF || (E.FIRLAT_ORTAM && E.FIRLAT_ORTAM.akisHedef) || 1; // S2 çatalı: öteki halka yukarıdakinden en çok bu kadar aşağıda ("eşit iki yol")
function rng(seed) { let x = seed >>> 0 || 1; return () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296); }
const key = (x, y) => Math.round(x) + ',' + Math.round(y);

// ---------- bölüm (oyundaki gibi: game.js → levelDef, kraliceKur) ----------
// eski: v0.99.69 yerleşimi (bolumler.js → FF_YER kapalı; FFYER=0 ile bütün betik eski yerleşimle çalışır)
function bolum(no, eski) {
  const acik = T.FF_YER_ACIK; if (eski) T.FF_YER_ACIK = false;
  const d = IKINCI ? G.createKisaIkinci(no) : G.createKisa(no);
  T.FF_YER_ACIK = acik;
  if (no >= 19 && (no - 19) % 4 === 0) { // kraliçe: dal varsa o, yoksa duvara en yakın ateşböceği halkası; notun halkası değil (v0.99.70: eski halkalardan)
    const ilk = d.ffIlk ? Object.assign({}, d, { rings: d.ffIlk }) : d;
    const not = !d.ikinci && d.not ? NOT.halka(ilk) : null;
    const aday = ilk.rings.filter(r => r[2] === 'ff' && !(not && r[0] === not[0] && r[1] === not[1]));
    if (aday.length) {
      const dal = aday.filter(r => r[3] === 'dal');
      const sec = (dal.length ? dal : aday).slice().sort((a, b) => Math.abs(b[0] - 180) - Math.abs(a[0] - 180) || a[1] - b[1])[0];
      if (d.rings.some(r => r[2] === 'ff' && r[0] === sec[0] && r[1] === sec[1])) d.kralice = [sec[0], sec[1]];
    }
  }
  return d;
}
// Ateşböcekleri: tür (alt: karar noktası alternatifi, yeni: öğret bölmesinde hız/geçit ardı, dal: fırlatma yolu), kraliçe,
// rotadaki yeri (j: ffRoute'un route'tan ayrıldığı adım) ve ona götüren önceki iki ana halka (yaklaşma)
function ffDokum(d) {
  const tarif = T.kisaBul(d.kisa);
  const yeniVar = !d.ikinci && tarif.bolmeler.some(b => b.tur === 'ogret' && (b.hiz || b.gecit));
  const ffl = [];
  d.rings.forEach((r, i) => {
    if (r[2] !== 'ff') return;
    const o = { i, x: r[0], y: r[1], tur: r[3] === 'dal' ? 'dal' : 'alt', kralice: !!(d.kralice && d.kralice[0] === r[0] && d.kralice[1] === r[1]), yaklas: [] };
    if (o.tur === 'alt') {
      o.j = d.ffRoute.findIndex((st, k) => st[0] === 'hook' && st[1] === r[0] && st[2] === r[1] && (d.route[k][1] !== st[1] || d.route[k][2] !== st[2]));
      for (const q of [1, 2]) { const st = d.route[o.j - q]; if (o.j >= q && st && st[0] === 'hook') o.yaklas.push(key(st[1], st[2])); }
    }
    ffl.push(o);
  });
  if (yeniVar) { const alt = ffl.filter(o => o.tur === 'alt'); if (alt.length) alt[alt.length - 1].tur = 'yeni'; } // ffArdina en son eklenir
  return ffl;
}
const tasinir = o => o.tur !== 'dal' && !o.kralice && o.j >= 0;
function kopya(d0) { return Object.assign({}, d0, { rings: d0.rings.map(r => r.slice()) }); }
const duzMu = r => r.length === 2;

// ---------- oynatma ----------
// S3 (zamanlama) ateşböceği: halkada durur ama yalnız o halkadan TAM bırakışla (ip halkaya 70 kala, ≈0,09 sn pencere) alınır.
// Motor değişmeden denenir: def._tam halkaları düz kalır; sim'e uzakta (alınamaz) bir sayaç ateşböceği eklenir, TAM bırakış onu alır.
function yeniSim(def) {
  const s = E.createSim(def);
  if (def._tam) { s._tamFF = new Map(); def._tam.forEach(([x, y]) => { const rg = s.rings.find(g => g.x === x && g.y === y); if (!rg) return; const f = { x: -9999, y: -1e7, got: false, tamHalka: true }; s.fireflies.push(f); s._tamFF.set(rg, f); rg._tamff = f; }); }
  return s;
}
function tamYokla(s, f) {
  const ref = s.rope && s.rope.kind === 'anchor' ? s.rope.ref : null, n = s.tam;
  f();
  if (ref && s._tamFF && s.tam > n) { const q = s._tamFF.get(ref); if (q && !q.got) { q.got = true; s.ffGot++; s.fireflyPts += 25; } }
}
function birak(s) { tamYokla(s, () => E.release(s)); }
function bas0(s, x, y, o) { tamYokla(s, () => E.press(s, x, y, o)); }

function adim(s, sec, u) {
  for (let i = 0; i < Math.round(sec / C.DT) && s.status === 'play'; i++) {
    const once = s.combo; E.step(s);
    if (once >= 2 && s.combo < 2) s._kop = (s._kop || 0) + 1; // akış koptu (asılı kalma, havada uzun, zincirsiz tutunuş)
    if (s._iz && Math.round(s.t / C.DT) % 6 === 0) s._iz.push([Math.round(s.p.x), Math.round(s.p.y)]);
    if (u && u()) return;
  }
}
function bekle(s, f, a) { if (!a.bekle) return a; if (a.k2) return E.k2BekleKos(s, a, x => adim(x, C.DT)); const son = s.t + C.BEKLE_SN; while (s.status === 'play') { adim(s, C.DT); a = E.aim(s, f); if (!a.bekle || s.t >= son || s.p.y - s.p.py >= 0) break; } return a; }
const hedefHalka = a => (a.bekle ? a.bekle.ref : a.ref) || null;
// ara: { set: yalnız bu ateşböcekleri, yaklas: Map(yaklaşma halkası → ateşböceği anahtarı), yalin: yalnız ateşböceği halkası }
function istek(s, rg, ara) {
  if (!rg || !s.rings.includes(rg)) return false;
  const k = key(rg.x, rg.y);
  if ((rg.ff && !rg.got) || (rg._tamff && !rg._tamff.got)) return !ara.set || ara.set.has(k);
  if (ara.yaklas && ara.yaklas.has(k)) { const fk = ara.yaklas.get(k); return s.rings.some(g => g.ff && !g.got && key(g.x, g.y) === fk); }
  if (ara.set || ara.yalin) return false;
  if (rg.firlat) return s.rings.some(g => g.dal && !g.got);
  if (rg.zincir != null) return s.fireflies.some(f => f.ring === rg && !f.got);
  return false;
}
function taraf(s, ara) {
  const L = E.aim(s, 0.25), R = E.aim(s, 0.75), y = a => (a.bekle || a).y, ok = a => (a.kind !== 'none' && !a.miss) || a.bekle;
  if (L.rescue || R.rescue) return { f: L.rescue ? 0.25 : 0.75 };
  const yuk = ok(L) && ok(R) ? (y(L) <= y(R) ? 0.25 : 0.75) : ok(L) ? 0.25 : ok(R) ? 0.75 : null;
  let f = yuk;
  if (ara) {
    const iL = ok(L) && istek(s, hedefHalka(L), ara), iR = ok(R) && istek(s, hedefHalka(R), ara);
    if (iL && !iR) f = 0.25; else if (iR && !iL) f = 0.75;
  }
  return { f, L: ok(L) ? hedefHalka(L) : null, R: ok(R) ? hedefHalka(R) : null, yuk };
}
// m: { tarz: 'akis'|'temkinli'|'spam'|'sag'|'sol', p, ara, birak: r => ip boyu }; kayit: kararları yaz
function nisanOyna(def, m, seed, kayit) {
  const s = yeniSim(def), r = G.rng(seed * 977 + Math.round(m.p * 1000) + 5); // mulberry32 (LCG'nin ardışık çekilişleri ilişkili)
  if (kayit) { s._iz = []; s._karar = []; }
  let kutu = !(def.boxes && def.boxes.length), k = 0;
  while (s.status === 'play' && s.t < MAXT) {
    if (!kutu && s.rope && s.rope.kind === 'anchor' && m.tarz !== 'spam' && m.tarz !== 'sag' && m.tarz !== 'sol') {
      const b = s.boxes[0]; birak(s); bas0(s, b.x, b.y); adim(s, 0.6, () => s.rope || !s.hook);
      adim(s, 1.2); birak(s); adim(s, 1.0); kutu = true; continue;
    }
    if (m.tarz === 'spam') {
      const f = k++ % 2 ? 0.75 : 0.25, a = bekle(s, f, E.aim(s, f));
      bas0(s, a.x, a.y, { f: a.f, keep: !!a.miss }); adim(s, 0.15 + (r() * 2 - 1) * 0.05); birak(s); adim(s, Math.max(0.02, 0.1 + (r() * 2 - 1) * 0.05)); continue;
    }
    if (m.tarz === 'sag' || m.tarz === 'sol') {
      const f = m.tarz === 'sag' ? 0.75 : 0.25, a = E.aim(s, f);
      if (!a.miss) birak(s);
      bas0(s, a.x, a.y, { f: a.f, keep: !!a.miss, rescue: !!a.rescue });
      adim(s, 0.8, () => (s.rope && !s.hook) || !s.hook);
      if (a.miss || !s.rope) { adim(s, 0.3); continue; }
      adim(s, 1.6, () => (s.rope && s.rope.len <= C.MIN_LEN + 0.01 && Math.hypot(s.p.x - s.p.px, s.p.y - s.p.py) / C.DT < 120) || (!s.rope && !s.hook && s.springs > 0 && s.p.y - s.p.py > -0.4));
      continue;
    }
    const tr = taraf(s, m.ara);
    let f = tr.f;
    if (f == null) { adim(s, 0.1); continue; }
    if (kayit) s._karar.push({ t: s.t, L: tr.L, R: tr.R, yuk: tr.yuk, f });
    const havada = !s.rope;
    if (r() < m.p) { if (!havada || r() < 0.5) f = 1 - f; else adim(s, 0.9); }
    const a = bekle(s, f, E.aim(s, f));
    if (!a.miss && m.tarz !== 'akis') birak(s);
    bas0(s, a.x, a.y, { f: a.f, keep: !!a.miss, rescue: !!a.rescue });
    adim(s, 0.8, () => (s.rope && !s.hook) || !s.hook);
    if (!s.rope || a.miss) { adim(s, 0.3); continue; }
    const M = s.rope.ref && s.rope.ref.makara ? s.rope.ref : null;
    if (kayit && s.rope.ref && s.rope.ref.x != null && s.rope.len0 != null) (s._len0 = s._len0 || []).push([key(s.rope.ref.x, s.rope.ref.y), s.rope.len0]);
    if (m.tarz === 'akis') {
      if (M) { // makara: doğru anda bırak (tools/makara-olcum.js 'pencere')
        adim(s, 3, () => !s.rope || s.rope.ref !== M || M.makara.pencere || (M.makara.v === 0 && M.y <= M.makara.ust));
        if (s.rope) birak(s); adim(s, 1, () => (s.p.y - s.p.py) / C.DT > -250); continue;
      }
      const L = m.birak(r);
      if (L > C.MIN_LEN + 0.5) adim(s, 1.2, () => s.rope && s.rope.len <= L);
      else { adim(s, 1.2, () => s.rope && s.rope.len <= C.MIN_LEN + 0.01); adim(s, Math.min(1, (C.MIN_LEN + 0.5 - L) / C.REEL)); } // geç kalan: halkaya varınca bir an asılı
      birak(s); adim(s, 0.08); continue;
    }
    const korSinir = () => s.rope && s.rope.korBas != null && s.t >= s.rope.korBas + C.KOR_SN - 0.45;
    adim(s, 1.6, () => korSinir() || (s.rope && s.rope.len <= C.MIN_LEN + 0.01 && !(M && M.makara.v > 0) && Math.hypot(s.p.x - s.p.px, s.p.y - s.p.py) / C.DT < 120) || (!s.rope && !s.hook && s.springs > 0 && s.p.y - s.p.py > -0.4));
    if (!s.rope) continue;
    adim(s, 0.35, korSinir);
  }
  return s;
}
// Rota bilen akış oyuncusu (tools/bot.js 'akis' ile aynı adımlar)
function carkHalkasi(s, x, y) {
  const hs = s.rings.filter(g => g.cark && g.cark.cx === x && g.cark.cy === y);
  if (!hs.length) return null;
  const ok = g => Math.hypot(g.x - s.p.x, g.y - s.p.y) < C.HOOK_MAX - 30 && E.reachable(s, { x: g.x, y: g.y, kind: 'ring', ref: g }, E.currentIgnore(s));
  const puan = g => g.y + (Math.cos(g.cark.a0 + g.cark.w * s.t) * g.cark.w < 0 ? -40 : 0);
  return hs.filter(ok).sort((a, b) => puan(a) - puan(b))[0] || hs.slice().sort((a, b) => Math.hypot(a.x - s.p.x, a.y - s.p.y) - Math.hypot(b.x - s.p.x, b.y - s.p.y))[0];
}
function canli(s, x, y) { const r = s.rings.find(g => g.sw && g.sw.px === x && Math.abs(g.sw.py + C.SARKAC_L - y) < 1) || carkHalkasi(s, x, y); return r ? { x: r.x, y: r.y, ring: r } : { x, y }; }
function bekleMenzil(s, x, y) {
  if (!s.rope || s.rope.kind !== 'anchor') return;
  if (!(s.rope.ref && (s.rope.ref.sw || s.rope.ref.cark)) && !canli(s, x, y).ring) return;
  for (let k = 0; k < 400 && s.status === 'play'; k++) {
    const t = canli(s, x, y), gor = !t.ring || E.reachable(s, { x: t.x, y: t.y, kind: 'ring', ref: t.ring }, E.currentIgnore(s));
    if (Math.hypot(t.x - s.p.x, t.y - s.p.y) < C.HOOK_MAX - 30 && gor) return;
    adim(s, C.DT);
  }
}
function bas(s, x, y) {
  let t = canli(s, x, y);
  if (t.ring) for (let k = 0; k < 400 && s.status === 'play'; k++) {
    t = canli(s, x, y);
    if (Math.hypot(t.x - s.p.x, t.y - s.p.y) < C.HOOK_MAX - 30 && E.reachable(s, { x: t.x, y: t.y, kind: 'ring', ref: t.ring }, E.currentIgnore(s))) break;
    adim(s, C.DT);
  }
  bas0(s, t.x, t.y);
}
// Fırlatma yolu: B1 (firlat) karar noktasında ana halkanın yerine, B2 (dal ateşböceği) ardından, sonra B2'nin üstündeki ilk ana halka
function dalliRota(d, rota) {
  let R = rota.slice();
  const B1 = d.rings.filter(r => r[2] === 'firlat'), B2 = d.rings.filter(r => r[2] === 'ff' && r[3] === 'dal');
  B1.forEach((b1, q) => {
    const b2 = B2[q]; if (!b2) return;
    let j = -1, en = 1e9;
    R.forEach((st, k) => { if (st[0] === 'hook' && st[2] > b2[1] && Math.abs(st[2] - b1[1]) < en) { en = Math.abs(st[2] - b1[1]); j = k; } });
    if (j < 0) return;
    let m = R.findIndex((st, k) => k > j && st[0] === 'hook' && st[2] < b2[1] - 60);
    if (m < 0) m = R.length - 1;
    R = R.slice(0, j).concat([['hook', b1[0], b1[1]], ['hook', b2[0], b2[1]]], R.slice(m));
  });
  return R;
}
function rotaOyna(def, rota) {
  const s = yeniSim(def);
  let once = '', kanatY = null;
  for (const a of rota) {
    if (s.status !== 'play') break;
    if (s.guc && s.guc.kanat > 0) { adim(s, 4, () => !(s.guc.kanat > 0)); kanatY = s.p.y; }
    if (kanatY != null) { if (a[0] === 'hook' && a[2] > kanatY - 40) continue; kanatY = null; }
    if (a[0] === 'wait') { adim(s, a[1]); continue; }
    if (a[0] === 'box') { const b = s.boxes[a[1]]; birak(s); bas0(s, b.x, b.y); adim(s, 0.6, () => s.rope || !s.hook); adim(s, 1.2); birak(s); adim(s, 1.0); continue; }
    const [, x, y] = a, k = x + ',' + y;
    if (k === once) continue; once = k;
    bekleMenzil(s, x, y);
    bas(s, x, y);
    adim(s, 0.6, () => s.rope || !s.hook);
    for (let q = 0; q < 3 && !s.rope && s.status === 'play'; q++) { birak(s); adim(s, 0.3); bas(s, x, y); adim(s, 0.6, () => s.rope || !s.hook); }
    if (s.status !== 'play') break;
    if (!s.rope) { if (s.guc && s.guc.kanat > 0) continue; break; }
    const mk = s.rope.ref && s.rope.ref.makara ? s.rope.ref : null;
    if (mk) { adim(s, 6, () => !s.rope || s.rope.ref !== mk || mk.makara.pencere || mk.y <= mk.makara.ust + 0.5); continue; }
    adim(s, 1.2, () => s.rope && s.rope.len <= 70);
  }
  return s;
}
function sonuc(def, s) {
  const ffT = s.fireflies.length, ff = E.fireflyCount(s), shots = s.shots - s.misses, won = s.status === 'won';
  const o = { won, ff: won && ffT > 0 && ff >= ffT, kus: won && shots <= def.par && !s.donus, akis: won && s.maxCombo >= (AKIS_K === 1 ? def.flow : Math.round(def.flow * AKIS_K)), shots, combo: s.maxCombo, t: s.t, kop: s._kop || 0, ffGot: ff, ffT };
  o.uc = o.ff && o.kus && o.akis;
  o.eksik = !won ? 'kaldı' : [!o.ff && 'ff', !o.kus && 'atış', !o.akis && 'akış'].filter(Boolean).join('+') || '✓';
  o.kacan = s.fireflies.filter(f => !f.got).map(f => f.tamHalka ? 'TAM' : f.zincir != null ? 'zincir' : f.ring && f.ring.kralice ? 'kraliçe' : f.ring && f.ring.dal ? 'dal' : 'halka');
  if (o.kacan.includes('zincir')) o.kacan = o.kacan.filter(x => x !== 'zincir').concat(['zincir']);
  return o;
}
function yaklasMap(d) { const m = new Map(); ffDokum(d).forEach(o => { if (o.tur !== 'dal') o.yaklas.forEach(k => { if (!m.has(k)) m.set(k, key(o.x, o.y)); }); }); return m; }
// Bırakış anı (tools/makara-olcum.js'teki insan zamanlaması varsayımı): TAM penceresinin ortasına (ip 59 kala) niyet edilir, an normal
// dağılımla sapar; usta σ 0,03 sn, dikkatli ve düşünmeden σ 0,06 sn ve 0,02 sn geç. İp 760 birim/sn sarılır. Geç kalan asılı kalır (akış kopar).
const normal = r => { let t = 0; for (let i = 0; i < 6; i++) t += r(); return (t - 3) * Math.SQRT2; }; // yaklaşık normal (LCG ile Box-Muller kuyruğu bozuk)
const zaman = (kay, sig) => r => 59 - C.REEL * (kay + sig * normal(r));
const MOD = {
  usta: d => ({ tarz: 'akis', p: 0, ara: { yaklas: d._yaklas }, birak: zaman(0, 0.03) }),
  dikkatli: () => ({ tarz: 'akis', p: 0.05, ara: {}, birak: zaman(0.02, 0.06) }),
  dusunmeden: () => ({ tarz: 'akis', p: 0.05, ara: null, birak: zaman(0.02, 0.06) }),
  ortalama: () => ({ tarz: 'temkinli', p: 0.1, ara: {} }),
  spam: () => ({ tarz: 'spam', p: 0 }), sag: () => ({ tarz: 'sag', p: 0 }), sol: () => ({ tarz: 'sol', p: 0 })
};
const MOD_AD = { 'usta (en iyi)': 'usta (en iyi)', 'usta-rota': 'usta-rota', usta: 'usta', dikkatli: 'dikkatli', dusunmeden: 'düşünmeden', ortalama: 'ortalama', spam: 'spam', sag: 'sağ', sol: 'sol' };
const GREEDY = { tarz: 'akis', p: 0, ara: null, birak: () => 60 };

// ---------- yerleşimler (rastgele sayı yok; def dönüşümü) ----------
// Akış oyuncusunun yolu bırakış anına çok duyarlı: ip 40 ya da 80 kala bırakan başka halkalara tutunur. Bu yüzden yer seçimi tek
// koşuya değil örneklere dayanır: ÖRNEK koşu (bırakış 40–80 kala, hatasız, yerleşmiş ateşböceklerini arayan), her düz halka için
// tutunulma oranı (tut) ve iki işaretten birinde görünme oranı (gor).
const ORNEK = [40, 50, 60, 70, 80, 55];
function bosalt(d0, ffl) { const d = kopya(d0); ffl.filter(tasinir).forEach(o => { d.rings[o.i] = [o.x, o.y]; }); return d; }
function yerlestir(d, ri) { const r = d.rings[ri]; d.rings[ri] = [r[0], r[1], 'ff']; }
function hazirla(d, tasinan) { d.tasinan = tasinan; d._yaklas = yaklasMap(d); return d; }
const arayan = (d, L) => ({ tarz: 'akis', p: 0, ara: { yaklas: d._yaklas }, birak: () => L });
function ornekle(d) {
  hazirla(d, d.tasinan || []);
  const tut = new Map(), gor = new Map(), catalDy = new Map();
  ORNEK.forEach(L => {
    const s = nisanOyna(d, arayan(d, L), 1, true), t1 = new Set(), g1 = new Set();
    s.events.forEach(e => { if (e.type === 'attach' && e.what === 'ring') t1.add(key(e.x, e.y)); });
    s._karar.forEach(kr => {
      [kr.L, kr.R].forEach(g => { if (g && g.x != null) g1.add(key(g.x, g.y)); });
      if (kr.L && kr.R && kr.L.x != null && kr.R.x != null && kr.L !== kr.R) { const P = kr.L.y <= kr.R.y ? kr.L : kr.R, O = P === kr.L ? kr.R : kr.L, k = key(O.x, O.y); if (!catalDy.has(k) || O.y - P.y < catalDy.get(k)) catalDy.set(k, O.y - P.y); }
    });
    t1.forEach(k => tut.set(k, (tut.get(k) || 0) + 1 / ORNEK.length));
    g1.forEach(k => gor.set(k, (gor.get(k) || 0) + 1 / ORNEK.length));
  });
  return { tut, gor, catalDy };
}
function adaylar(d, zin, kul) { return d.rings.map((r, ri) => ri).filter(ri => duzMu(d.rings[ri]) && !kul.has(ri) && !zin.has(key(d.rings[ri][0], d.rings[ri][1]))); }
// S1: akış yolunda: tutunulma oranı en yüksek (≥ %80 olanlar arasında) ve yükseklikçe eski yerine en yakın düz halka
function S1(d0) {
  const ffl = ffDokum(d0), d = bosalt(d0, ffl), zin = new Set((d0.fireflies || []).map(f => key(f[0], f[1])));
  const { tut } = ornekle(d), kul = new Set(), tasinan = [];
  ffl.filter(tasinir).sort((a, b) => b.y - a.y).forEach(o => {
    const ad = adaylar(d, zin, kul).map(ri => ({ ri, p: tut.get(key(d.rings[ri][0], d.rings[ri][1])) || 0 })).filter(c => c.p > 0);
    const esik = Math.min(0.8, Math.max(0, ...ad.map(c => c.p)));
    const c = ad.filter(c => c.p >= esik - 1e-9).sort((a, b) => Math.abs(d.rings[a.ri][1] - o.y) - Math.abs(d.rings[b.ri][1] - o.y))[0];
    if (!c) { d.rings[o.i] = [o.x, o.y, 'ff']; tasinan.push({ from: [o.x, o.y], to: [o.x, o.y], tur: 'yerinde' }); return; }
    kul.add(c.ri); yerlestir(d, c.ri); tasinan.push({ from: [o.x, o.y], to: [d.rings[c.ri][0], d.rings[c.ri][1]], tur: 'yolda', p: c.p });
  });
  return hazirla(d, tasinan);
}
// S2: seçim: akış oyuncusunun çoğu kez gördüğü (gor ≥ %70) ama düşünmeden pek tutunmadığı (tut ≤ %35) düz halka; ateşböceğini
// arayan o yana basınca akış, atış ve sonraki ateşböcekleri bozulmamalı (ip 45, 55, 65, 75 kala bırakan dört koşunun hepsinde motorla denenir).
// Aşağıdan yukarıya sırayla; her yerleşimden sonra yol yeniden örneklenir. Uygun halka yoksa S1 kuralı (yolda).
function S2(d0, P) {
  P = P || { gor: 0.7, tut: 0.35, dy: DY };
  const ffl = ffDokum(d0), d = bosalt(d0, ffl), zin = new Set((d0.fireflies || []).map(f => key(f[0], f[1])));
  const kul = new Set(), tasinan = [];
  hazirla(d, tasinan);
  for (const o of ffl.filter(tasinir).sort((a, b) => b.y - a.y)) {
    const { tut, gor, catalDy } = ornekle(d);
    const ad = adaylar(d, zin, kul).map(ri => { const k = key(d.rings[ri][0], d.rings[ri][1]); return { ri, g: gor.get(k) || 0, t: tut.get(k) || 0, dy: catalDy.get(k) == null ? 1e9 : catalDy.get(k) }; })
      .filter(c => c.g >= P.gor && c.t <= P.tut && c.dy <= P.dy).sort((a, b) => Math.abs(d.rings[a.ri][1] - o.y) - Math.abs(d.rings[b.ri][1] - o.y));
    let ok = null;
    for (const c of ad.slice(0, 4)) {
      const dd = kopya(d); yerlestir(dd, c.ri); hazirla(dd, tasinan);
      let iyi = 0;
      for (const L of [45, 55, 65, 75]) {
        const ss = nisanOyna(dd, arayan(dd, L), 1), so = sonuc(dd, ss);
        const hepsi = ss.rings.filter(q => q.ff && !q.dal && !q.kralice).every(q => q.got);
        if (hepsi && so.won && so.akis && so.kus) iyi++;
      }
      if (iyi >= 4) { ok = c; break; }
    }
    if (ok) { yerlestir(d, ok.ri); kul.add(ok.ri); tasinan.push({ from: [o.x, o.y], to: [d.rings[ok.ri][0], d.rings[ok.ri][1]], tur: 'çatal', g: ok.g, t: ok.t }); hazirla(d, tasinan); continue; }
    const ad1 = adaylar(d, zin, kul).map(ri => ({ ri, p: tut.get(key(d.rings[ri][0], d.rings[ri][1])) || 0 })).filter(c => c.p > 0);
    const esik = Math.min(0.8, Math.max(0, ...ad1.map(c => c.p)));
    const c = ad1.filter(c => c.p >= esik - 1e-9).sort((a, b) => Math.abs(d.rings[a.ri][1] - o.y) - Math.abs(d.rings[b.ri][1] - o.y))[0];
    if (!c) { d.rings[o.i] = [o.x, o.y, 'ff']; tasinan.push({ from: [o.x, o.y], to: [o.x, o.y], tur: 'yerinde' }); continue; }
    yerlestir(d, c.ri); kul.add(c.ri); tasinan.push({ from: [o.x, o.y], to: [d.rings[c.ri][0], d.rings[c.ri][1]], tur: 'yolda', p: c.p }); hazirla(d, tasinan);
  }
  return hazirla(d, tasinan);
}

// S3 zamanlama: S1 gibi akış yolunun halkası (tutunulma ≥ %80), ama ateşböceği yalnız o halkadan TAM bırakışla alınır. TAM için ip en az
// 80 birim sarılmalı: örneklerde o halkaya hep ≥ 130 birim uzaktan tutunulmuş olmalı.
function S3(d0) {
  const ffl = ffDokum(d0), d = bosalt(d0, ffl), zin = new Set((d0.fireflies || []).map(f => key(f[0], f[1])));
  hazirla(d, []);
  const tut = new Map(), uzak = new Map();
  ORNEK.forEach(L => {
    const s = nisanOyna(d, arayan(d, L), 1, true), t1 = new Set();
    s.events.forEach(e => { if (e.type === 'attach' && e.what === 'ring') t1.add(key(e.x, e.y)); });
    (s._len0 || []).forEach(([k, l]) => uzak.set(k, Math.min(uzak.has(k) ? uzak.get(k) : 1e9, l)));
    t1.forEach(k => tut.set(k, (tut.get(k) || 0) + 1 / ORNEK.length));
  });
  const kul = new Set(), tasinan = [], tam = [];
  ffl.filter(tasinir).sort((a, b) => b.y - a.y).forEach(o => {
    const ad = adaylar(d, zin, kul).map(ri => { const k = key(d.rings[ri][0], d.rings[ri][1]); return { ri, p: tut.get(k) || 0, u: uzak.has(k) ? uzak.get(k) : 0 }; }).filter(c => c.p > 0 && c.u >= 130);
    const esik = Math.min(0.8, Math.max(0, ...ad.map(c => c.p)));
    const c = ad.filter(c => c.p >= esik - 1e-9).sort((a, b) => Math.abs(d.rings[a.ri][1] - o.y) - Math.abs(d.rings[b.ri][1] - o.y))[0];
    if (!c) { d.rings[o.i] = [o.x, o.y, 'ff']; tasinan.push({ from: [o.x, o.y], to: [o.x, o.y], tur: 'yerinde' }); return; }
    kul.add(c.ri); tam.push([d.rings[c.ri][0], d.rings[c.ri][1]]); tasinan.push({ from: [o.x, o.y], to: [d.rings[c.ri][0], d.rings[c.ri][1]], tur: 'TAM', p: c.p });
  });
  d._tam = tam;
  return hazirla(d, tasinan);
}
// S4 karma: S2 (seçim); Kristal ve Kule'de ayrıca taşınan ateşböceklerinden biri TAM ister (S3 kuralı). Hangisi: örnek koşularda
// o halkaya hep en uzaktan (≥ 150 birim; TAM için ip en az 80 birim sarılmalı) tutunulan; ip 45, 55, 65, 75 kala bırakan dört koşunun
// hepsinde (TAM penceresi içinde) üç madalya alınmalı. Uygun halka yoksa bölüm S2 kalır.
function S4(d0) {
  const d = S2(d0);
  if (d0.bolge < 2) return d;
  const uzak = new Map();
  ORNEK.forEach(L => { const s = nisanOyna(d, arayan(d, L), 1, true); (s._len0 || []).forEach(([k, l]) => uzak.set(k, Math.min(uzak.has(k) ? uzak.get(k) : 1e9, l))); });
  const ad = d.tasinan.filter(q => q.tur !== 'yerinde').map(t => ({ t, u: uzak.get(key(t.to[0], t.to[1])) || 0 })).filter(c => c.u >= 150).sort((a, b) => b.u - a.u);
  for (const c of ad) {
    const dd = kopya(d), ri = dd.rings.findIndex(r => r[0] === c.t.to[0] && r[1] === c.t.to[1] && r[2] === 'ff');
    if (ri < 0) continue;
    dd.rings[ri] = [c.t.to[0], c.t.to[1]]; dd._tam = [[c.t.to[0], c.t.to[1]]]; hazirla(dd, d.tasinan);
    let iyi = 0;
    for (const L of [45, 55, 65, 75]) { const so = sonuc(dd, nisanOyna(dd, arayan(dd, L), 1)); if (so.uc || (so.won && so.akis && so.kus && so.kacan.every(k => k === 'dal' || k === 'zincir' || k === 'kraliçe'))) iyi++; }
    if (iyi < 4) continue;
    dd.tasinan = d.tasinan.map(q => q === c.t ? Object.assign({}, q, { tur: q.tur + '+TAM' }) : q);
    return hazirla(dd, dd.tasinan);
  }
  return d;
}
// Rota bilen usta için S1–S3 rotası: S0 rotası (fırlatma yolu, kraliçe dahil), ateşböceği halkası rotada değilse yükseklikçe en yakın adımın yerine
function yeniRota(d) {
  const R = d.route.map((st, k) => { const f = d.ffRoute[k]; return f[0] === 'hook' && (f[1] !== st[1] || f[2] !== st[2]) && d.rings.some(r => r[0] === f[1] && r[1] === f[2] && r[2] === 'ff') ? f : st; });
  d.rings.concat((d._tam || []).map(t => [t[0], t[1], 'ff'])).forEach(r => {
    if (r[2] !== 'ff' || r[3] === 'dal' || R.some(st => st[1] === r[0] && st[2] === r[1])) return;
    let en = -1; R.forEach((st, k) => { if (st[0] === 'hook' && k < R.length - 1 && (en < 0 || Math.abs(st[2] - r[1]) < Math.abs(R[en][2] - r[1]))) en = k; });
    if (en >= 0) R[en] = ['hook', r[0], r[1]];
  });
  return dalliRota(d, R);
}

// ---------- çizim (SVG) ----------
function svgBolum(def, iz, baslik, ox, olc) {
  const sx = x => (ox + x * olc).toFixed(1), sy = y => (y * olc).toFixed(1);
  let o = `<g><text x="${sx(180)}" y="-4" font-size="10" text-anchor="middle" font-family="sans-serif" fill="#111">${baslik}</text>`;
  o += `<rect x="${sx(0)}" y="0" width="${(360 * olc).toFixed(1)}" height="${sy(def.H)}" fill="#1d2533"/>`;
  (def.rects || []).forEach(r => { o += `<rect x="${sx(r[0])}" y="${sy(r[1])}" width="${(r[2] * olc).toFixed(1)}" height="${(r[3] * olc).toFixed(1)}" fill="${r[4] === 'w' ? '#a8743c' : '#6b7280'}"/>`; });
  (def.akintilar || []).forEach(a => { o += `<rect x="${sx(a[0])}" y="${sy(a[1])}" width="${(a[2] * olc).toFixed(1)}" height="${(a[3] * olc).toFixed(1)}" fill="#60a5fa" opacity="0.15"/>`; });
  o += `<polyline fill="none" stroke="#64748b" stroke-width="0.8" stroke-dasharray="3,3" points="${def.route.filter(st => st[0] === 'hook').map(st => sx(st[1]) + ',' + sy(st[2])).join(' ')}"/>`;
  if (iz && iz.length) o += `<polyline fill="none" stroke="#f472b6" stroke-width="1.3" opacity="0.9" points="${iz.map(p => sx(p[0]) + ',' + sy(p[1])).join(' ')}"/>`;
  (def.tasinan || []).forEach(t => { if (t.from[0] !== t.to[0] || t.from[1] !== t.to[1]) o += `<line x1="${sx(t.from[0])}" y1="${sy(t.from[1])}" x2="${sx(t.to[0])}" y2="${sy(t.to[1])}" stroke="#facc15" stroke-width="0.8" stroke-dasharray="1.5,1.5"/><circle cx="${sx(t.from[0])}" cy="${sy(t.from[1])}" r="5" fill="none" stroke="#facc15" stroke-width="0.6" stroke-dasharray="1,1"/>`; });
  def.rings.forEach(r => {
    const t = r[2], kr = def.kralice && def.kralice[0] === r[0] && def.kralice[1] === r[1];
    const renk = t === 'ff' ? (kr ? '#c084fc' : r[3] === 'dal' ? '#fb923c' : '#facc15') : t === 'hiz' ? '#38bdf8' : t === 'firlat' ? '#f97316' : t === 'kor' ? '#ef4444' : t === 'yay' ? '#4ade80' : t === 'sarkac' ? '#a78bfa' : t === 'cark' ? '#2dd4bf' : t === 'fener' ? '#fde68a' : t === 'gecit' || t === 'cikis' ? '#e879f9' : t === 'makara' ? '#fca5a5' : t === 'kapi' ? '#94a3b8' : '#e5e7eb';
    if (t === 'kapi') { o += `<line x1="${sx(r[0] - 56)}" y1="${sy(r[1])}" x2="${sx(r[0] + 56)}" y2="${sy(r[1])}" stroke="${renk}" stroke-width="1.2"/>`; return; }
    const ff = t === 'ff';
    o += `<circle cx="${sx(r[0])}" cy="${sy(r[1])}" r="${ff ? 5 : 3.6}" fill="${ff ? renk : 'none'}" stroke="${renk}" stroke-width="${ff ? 1 : 1.3}"/>`;
  });
  (def.fireflies || []).forEach(f => { o += `<circle cx="${sx(f[0])}" cy="${sy(f[1])}" r="2.2" fill="#fef08a"/>`; });
  (def._tam || []).forEach(t => { o += `<circle cx="${sx(t[0])}" cy="${sy(t[1])}" r="5" fill="#facc15" stroke="#22d3ee" stroke-width="1.6"/>`; });
  o += `<circle cx="${sx(def.goal[0])}" cy="${sy(def.goal[1])}" r="6" fill="none" stroke="#fbbf24" stroke-width="2"/>`;
  return o + '</g>';
}
function ciz(no, defs, izler, ad, on) {
  const olc = 0.18, gen = 360 * olc + 12, H = Math.max(...defs.map(d => d.H)) * olc;
  ad = ad || ['S0 bugün', 'S1 hepsi yolda', (process.env.CIZ_SEV || 'S2') === 'S3' ? 'S3 TAM' : 'S2 seçim'];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${(gen * defs.length).toFixed(0)}" height="${(H + 16).toFixed(0)}" viewBox="0 -14 ${(gen * defs.length).toFixed(0)} ${(H + 16).toFixed(0)}"><rect x="0" y="-14" width="100%" height="100%" fill="#fff"/>` +
    defs.map((d, i) => svgBolum(d, izler[i], ad[i], gen * i, olc)).join('') + '</svg>';
  const dir = path.join(__dirname, '..', 'docs', 'atesbocegi-yerlesim'); fs.mkdirSync(dir, { recursive: true });
  const dosya = path.join(dir, (on || '') + (IKINCI ? 'i' : 'b') + no + '.svg'); fs.writeFileSync(dosya, svg); return path.relative(path.join(__dirname, '..'), dosya);
}

// ---------- ana döngü ----------
const BOLGE = ['Taş', 'Maden', 'Kristal', 'Kule'], SEV = (process.env.SEV || 'S0,S1,S2,S3,S4').split(',');
const top = {}, ustaYok = { S0: [], S1: [], S2: [], S3: [], S4: [] }, ayrinti = [], tablo = {}, yerSay = { S1: {}, S2: {}, S3: {}, S4: {} };
const t0 = Date.now();
function ekle(sev, bg, mod, o) { const a = ((top[sev] = top[sev] || {})[bg] = top[sev][bg] || {}); const m = a[mod] || (a[mod] = { uc: 0, ff: 0, kus: 0, akis: 0, won: 0, n: 0 }); m.n++; for (const k of ['uc', 'ff', 'kus', 'akis', 'won']) if (o[k]) m[k]++; }
if (N > 0) console.log('Bölüm · ateşböceği (A alternatif, Y öğret ardı, D fırlatma, K kraliçe, Z zincir) · akış hedefi · par | yerleşim: usta-rota / usta 3M · dikkatli 3M · düşünmeden FF');
for (let no = ILK; no <= SON; no++) {
  const d0 = hazirla(bolum(no), []), ffl = ffDokum(d0), bg = d0.bolge;
  const URET = { S0: () => d0, S1: () => S1(d0), S2: () => S2(d0), S3: () => S3(d0), S4: () => S4(d0) }, D = {};
  SEV.forEach(sev => { D[sev] = URET[sev](); if (sev !== 'S0') D[sev].tasinan.forEach(t => { const y = yerSay[sev]; y[t.tur] = (y[t.tur] || 0) + 1; }); });
  if (TABLO) tablo[(IKINCI ? 83 : 0) + no] = Object.fromEntries(SEV.filter(v => v !== 'S0').map(v => [v, D[v].tasinan.filter(t => t.from[0] !== t.to[0] || t.from[1] !== t.to[1]).map(t => [t.from[0], t.from[1], t.to[0], t.to[1]])]));
  const turYaz = ffl.map(o => o.kralice ? 'K' : o.tur === 'dal' ? 'D' : o.tur === 'yeni' ? 'Y' : 'A').join('') + (d0.zincirSay ? ' Z' + d0.zincirSay : '');
  const hucre = [];
  if (N > 0) SEV.forEach(sev => {
    const d = D[sev];
    const ur = sonuc(d, rotaOyna(d, sev === 'S0' ? dalliRota(d, d.ffRoute) : yeniRota(d)));
    const us = []; for (let k = 1; k <= N; k++) us.push(sonuc(d, nisanOyna(d, MOD.usta(d), no * 31 + k)));
    const ustaUc = (ur && ur.uc) || us.some(o => o.uc);
    if (ur) ekle(sev, bg, 'usta-rota', ur);
    us.forEach(o => ekle(sev, bg, 'usta', o));
    ekle(sev, bg, 'usta (en iyi)', { uc: ustaUc, ff: (ur && ur.ff) || us.some(o => o.ff), kus: (ur && ur.kus) || us.some(o => o.kus), akis: (ur && ur.akis) || us.some(o => o.akis), won: (ur && ur.won) || us.some(o => o.won) });
    if (!ustaUc) ustaYok[sev].push(`${no} ${d.name}: ${ur ? 'rota ' + ur.eksik + (ur.kacan.length ? ' [' + ur.kacan.join(',') + ']' : '') + ` x${ur.combo}/${d.flow} ${ur.shots}/${d.par}; ` : ''}nişan ${us.map(o => o.eksik + (o.kacan.length ? '[' + o.kacan.join(',') + ']' : '') + ` x${o.combo}`).join(' ')} (hedef x${d.flow}, par ${d.par})`);
    let dk = 0, dg = 0;
    for (const mod of ['dikkatli', 'dusunmeden', 'ortalama', 'spam', 'sag', 'sol']) {
      const n = mod === 'sag' || mod === 'sol' ? 1 : mod === 'spam' ? Math.max(1, N >> 1) : N;
      for (let k = 1; k <= n; k++) {
        const o = sonuc(d, nisanOyna(d, MOD[mod](d), no * 31 + k));
        ekle(sev, bg, mod, o);
        if (mod === 'dikkatli' && o.uc) dk++;
        if (mod === 'dusunmeden' && o.ff) dg++;
      }
    }
    hucre.push(`${sev} ${ur ? (ur.uc ? '✓' : ur.eksik) + '/' : ''}${us.filter(o => o.uc).length}/${N} d${dk}/${N} g${dg}/${N}`);
  });
  if (N > 0) console.log(`${String(no).padStart(2)} ${d0.name.slice(0, 15).padEnd(15)} ${String(ffl.length + (d0.zincirSay || 0) * 3).padStart(2)} ${turYaz.padEnd(7)} x${String(d0.flow).padEnd(2)} p${d0.par} | ${hucre.join(' | ')}`);
  if (AYRINTI) {
    // her ateşböceği (S0): düşünmeden hatasız akış oyuncusu alıyor mu (yolda); almak isteyen usta (yalnız onu ve ona götüren iki
    // ana halkayı arar) alabiliyor mu, düşünmedene göre bedeli
    const g = nisanOyna(d0, GREEDY, 1), gs = sonuc(d0, g);
    ffl.forEach(o => {
      const rg = g.rings.find(q => q.ff && q.x === o.x && q.y === o.y), yolda = !!(rg && rg.got);
      let bedel = null;
      if (o.tur !== 'dal') {
        const ym = new Map(o.yaklas.map(k => [k, key(o.x, o.y)]));
        const sn = nisanOyna(d0, { tarz: 'akis', p: 0, ara: { set: new Set([key(o.x, o.y)]), yaklas: ym }, birak: () => 60 }, 1), ns = sonuc(d0, sn);
        bedel = { aldi: !!sn.rings.find(q => q.ff && q.x === o.x && q.y === o.y && q.got), atis: ns.shots - gs.shots, sn: +(ns.t - gs.t).toFixed(1), kop: ns.kop - gs.kop, combo: ns.combo - gs.combo, won: ns.won, akis: ns.akis, kus: ns.kus };
      }
      ayrinti.push({ no, bg, tur: o.kralice ? 'kraliçe' : o.tur, yolda, bedel, gs });
    });
  }
  if (CIZ.includes(no) && CIZ_SONRA) { // önce (v0.99.69) ve sonra (oyunun gerçek üreticisi, v0.99.70)
    const once = hazirla(bolum(no, true), []), sonra = hazirla(bolum(no), Object.entries(d0.ffEskiYer || {}).map(([k, e]) => ({ from: e, to: k.split(',').map(Number) })));
    const cz = [once, sonra], izler = cz.map(d => nisanOyna(d, MOD.usta(d), no * 31 + 1, true)._iz);
    console.log('çizim: ' + ciz(no, cz, izler, ['önce', 'sonra'], 'sonra-'));
  } else if (CIZ.includes(no)) {
    const cz = ['S0', 'S1', process.env.CIZ_SEV || 'S2'].map(v => D[v] || URET[v]()), izler = cz.map(d => nisanOyna(d, MOD.usta(d), no * 31 + 1, true)._iz);
    console.log('çizim: ' + ciz(no, cz, izler));
  }
}
console.log(`\nYerleşim: S1 ${JSON.stringify(yerSay.S1)} · S2 ${JSON.stringify(yerSay.S2)} (yolda: akış yolunun halkası, çatal: seçim ister, yerinde: yer bulunamadı)`);
if (N > 0) {
  console.log(`\nUstanın (S0'da usta-rota ya da ${N} usta koşusundan biri) üç madalyayı tek koşuda alamadığı bölümler:`);
  SEV.forEach(sev => console.log(`  ${sev}: ${ustaYok[sev].length} bölüm${ustaYok[sev].length ? '\n    ' + ustaYok[sev].join('\n    ') : ''}`));
  console.log('\nBölgeye göre oranlar (ilk deneme; 3M = üç madalya tek koşuda, FF = ateşböceği madalyası; bölge: 3M/FF):');
  const yuz = (a, b) => b ? Math.round(100 * a / b) + '%' : '-';
  for (const mod of ['usta (en iyi)', 'usta-rota', 'usta', 'dikkatli', 'dusunmeden', 'ortalama', 'spam', 'sag', 'sol']) {
    const sat = [];
    SEV.forEach(sev => {
      const parca = [0, 1, 2, 3].filter(b => top[sev] && top[sev][b] && top[sev][b][mod]).map(b => { const m = top[sev][b][mod]; return `${BOLGE[b]} ${yuz(m.uc, m.n)}/${yuz(m.ff, m.n)}`; });
      if (!parca.length) return;
      const hep = [0, 1, 2, 3].reduce((a, b) => { const m = top[sev] && top[sev][b] && top[sev][b][mod]; if (m) for (const k of ['uc', 'ff', 'n', 'won', 'kus', 'akis']) a[k] += m[k]; return a; }, { uc: 0, ff: 0, n: 0, won: 0, kus: 0, akis: 0 });
      sat.push(`${sev}: 3M ${yuz(hep.uc, hep.n)} FF ${yuz(hep.ff, hep.n)} Kus ${yuz(hep.kus, hep.n)} Akış ${yuz(hep.akis, hep.n)} G ${yuz(hep.won, hep.n)} (${parca.join(' · ')})`);
    });
    console.log(`  ${MOD_AD[mod].padEnd(13)} ${sat.join('\n                ')}`);
  }
}
if (AYRINTI) {
  const isr = v => (v >= 0 ? '+' : '') + v;
  console.log('\nAteşböceği ayrıntısı S0 (yolda = düşünmeden hatasız akış oyuncusu alıyor; bedel: yalnız onu isteyen usta, düşünmedene göre)');
  ayrinti.forEach(a => console.log(`${String(a.no).padStart(2)} ${a.tur.padEnd(7)} ${a.yolda ? 'yolda' : 'sapma'} ` +
    (a.bedel ? `${a.bedel.aldi ? 'aldı' : 'ALAMADI'} atış ${isr(a.bedel.atis)} süre ${isr(a.bedel.sn)} sn kopma ${isr(a.bedel.kop)} en iyi akış ${isr(a.bedel.combo)}${a.bedel.won ? '' : ' KALDI'}${a.bedel.won && !a.bedel.akis ? ' akış madalyası gitti' : ''}${a.bedel.won && !a.bedel.kus ? ' atış aştı' : ''}` : '(fırlatma yolu)')));
  const BG = [0, 1, 2, 3, 'hepsi'];
  console.log('\nÖzet (halka ateşböcekleri; fırlatma yolu hariç):');
  for (const b of BG) {
    const al = ayrinti.filter(a => a.bedel && (b === 'hepsi' || a.bg === b)), n = al.length; if (!n) continue;
    const say = f => al.filter(f).length, alan = al.filter(a => a.bedel.aldi && !a.yolda);
    const ort = f => alan.length ? (alan.reduce((x, a) => x + f(a), 0) / alan.length).toFixed(1) : '-';
    console.log(`  ${(b === 'hepsi' ? 'Hepsi' : BOLGE[b]).padEnd(8)} ${n} ateşböceği · yolda ${say(a => a.yolda)} (%${Math.round(100 * say(a => a.yolda) / n)}) · sapma ${n - say(a => a.yolda)} · sapıp alan usta ${alan.length}, alamayan ${say(a => !a.bedel.aldi)} · ` +
      `sapınca ortalama: atış ${ort(a => a.bedel.atis)}, süre ${ort(a => a.bedel.sn)} sn, kopma ${ort(a => a.bedel.kop)}, en iyi akış ${ort(a => a.bedel.combo)}; akış madalyası giden ${alan.filter(a => !a.bedel.akis).length}, atış aşan ${alan.filter(a => !a.bedel.kus).length}`);
  }
}
if (TABLO) console.log('\nTABLO ' + JSON.stringify(tablo));
console.log(`\nSüre ${((Date.now() - t0) / 1000).toFixed(0)} sn`);
