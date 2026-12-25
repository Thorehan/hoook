// Ekonomi ölçümü: sanal oyuncular saatte ve tipik bir günde kaç ateşböceği kazanır, Dolap ve ışık yolu kaç günde biter?
//   node tools/ekonomi-olcum.js
// v0.53'ten beri oyuncular HATA YAPAR (tools/hata.js ve tools/denge.js ile aynı model): eski ölçüm hatasız ve yavaş bir
// botla Sonsuz'u saatte 121 ateşböceği sayıyordu; gerçekte koşular suya yakalanarak biter ve kazanç bunun iki katıdır.
// Bölümler: yalnızca ilk kez alınan ateşböceği ödenir; yanınca bölüm yeniden denenir. Sonsuz: toplanan her ateşböceği.
// Tipik gün (v0.64): 10 dk bölüm + 3 Günlük Kuyu denemesi (+ günün hedefi yıldızları) + haftada 5 Haftalık denemesinin günlük payı
// + 3 görev + günlük giriş + lig ödülünün ve seri ödülünün günlük payı. Serbest Sonsuz kalktı.
const E = require('../js/engine.js');
const G = require('../js/gen.js');
const EKO = require('../js/ekonomi.js');
const GOREV = require('../js/gorevler.js');
const C = E.CFG;
// Tırmanma yarışı ödülü: maç/gün ve kazanma oranı → ateşböceği/gün (js/yaris.js odulVer, 200 gün ortalaması; berabere yok)
function yarisOdul() {
  const Y = require('../js/yaris.js'), kat = require('../js/pass.js').kapismaKat, r = rng(94);
  const gunluk = (mac, oran, ranked) => { let top = 0; for (let g = 0; g < 200; g++) { const k = {}; for (let i = 0; i < mac; i++) top += Y.odulVer(k, 'g' + g, r() < oran ? 'galip' : 'yenik', ranked, kat); } return Math.round(top / 200); };
  return ['Tırmanma yarışı ödülü (yarısını kazanan oyuncu; ayraçta hepsini kazanan):'].concat([false, true].map(R => '  ' + (R ? 'Ranked ' : 'Sıradan') + ': ' + [3, 5, 10, 20].map(m => m + ' maç +' + gunluk(m, 0.5, R) + ' (' + gunluk(m, 1, R) + ')').join(' · ')));
}
if (process.env.YARIS_ODUL) { yarisOdul().forEach(s => console.log(s)); process.exit(0); }
function rng(seed) { let x = seed >>> 0 || 1; return () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296); }
const step = (s, sec, u) => { for (let i = 0; i < Math.round(sec / C.DT) && s.status === 'play'; i++) { E.step(s); if (u && u()) return; } };
function bekle(s, f, a) { if (!a.bekle) return a; if (a.k2) return E.k2BekleKos(s, a); const son = s.t + C.BEKLE_SN; while (s.status === 'play') { E.step(s); a = E.aim(s, f); if (!a.bekle || s.t >= son || s.p.y - s.p.py >= 0) break; } return a; }
const ringAt = (s, a) => s.rings.find(r => Math.hypot(r.x - a.x, r.y - a.y) < 3);
function taraf(s, ates) {
  const L = E.aim(s, 0.25), R = E.aim(s, 0.75), y = a => (a.bekle || a).y, ok = a => (a.kind !== 'none' && !a.miss) || a.bekle;
  if (L.rescue || R.rescue) return L.rescue ? 0.25 : 0.75;
  const ff = a => ok(a) && !a.bekle && ringAt(s, a) && ringAt(s, a).ff && !ringAt(s, a).got;
  if (ates && ff(L)) return 0.25; if (ates && ff(R)) return 0.75;
  return ok(L) && ok(R) ? (y(L) <= y(R) ? 0.25 : 0.75) : ok(L) ? 0.25 : ok(R) ? 0.75 : null;
}
// tarz: 'temkinli' (ipe sarılıp bekler) ya da 'akis' (ipi erken bırakıp zincirler); p: dokunuş başına hata olasılığı;
// ates: ateşböceği gösteren işareti seçer
function oyna(def, tarz, p, seed, maxT, ates) {
  const s = E.createSim(def), r = rng(seed * 977 + Math.round(p * 1000) + 5);
  while (s.t < maxT) {
    if (s.status === 'dead' && def.fenerli && E.fenerDon(s)) { step(s, 1); continue; } // Hikâye: son fenerden devam (perde ~1 sn)
    if (s.status !== 'play') break;
    let f = taraf(s, ates);
    if (f == null) { step(s, 0.1); continue; }
    const havada = !s.rope;
    if (r() < p) { if (!havada || r() < 0.5) f = 1 - f; else step(s, 0.9); }
    const a = bekle(s, f, E.aim(s, f));
    if (tarz === 'temkinli' && !a.miss) E.release(s);
    E.press(s, a.x, a.y, { f: a.f, keep: !!a.miss, rescue: !!a.rescue });
    step(s, 0.8, () => (s.rope && !s.hook) || !s.hook);
    if (!s.rope || a.miss) { step(s, 0.3); continue; }
    if (tarz === 'temkinli') { step(s, 1.6, () => (s.rope && s.rope.len <= C.MIN_LEN + 0.01 && Math.hypot(s.p.x - s.p.px, s.p.y - s.p.py) / C.DT < 120) || (!s.rope && !s.hook && s.springs > 0 && s.p.y - s.p.py > -0.4)); step(s, 0.35); }
    else { step(s, 1.2, () => s.rope && s.rope.len <= 60); E.release(s); step(s, 0.08); }
  }
  return s;
}

const PROFIL = [
  ['yeni', 'temkinli', 0.20, false],
  ['ortalama', 'temkinli', 0.10, false],
  ['ateşböceği avcısı', 'temkinli', 0.10, true],
  ['akışla oynayan', 'akis', 0.10, false]
];
const gorev = EKO.GOREV_ATES.reduce((a, b) => a + b, 0), giris = EKO.GIRIS.reduce((a, b) => a + b, 0) / EKO.GIRIS.length;
// Haftalık Kuyu (v0.54) varsa: profilin vardığı lig kademesinin ödülü 7 güne bölünür
const haftalikPay = puan => { if (!EKO.ligOdul) return 0; return EKO.ligOdul(puan) / 7; };
const fiyatlar = EKO.KATALOG.filter(i => i.fiyat > 0).map(i => i.fiyat).sort((a, b) => a - b);
const dolapToplam = fiyatlar.reduce((a, b) => a + b, 0);
const basarimToplam = GOREV.ACH.length * EKO.BASARIM_ATES.reduce((a, b) => a + b, 0);
// Yarışma koşusu en çok 200 sn sayılır: insan koşusu 1–3 dk sürer (model çok daha uzun yaşar); 3 Günlük denemesi ~10 dk eder,
// v0.63'teki "10 dk Sonsuz" ile karşılaştırılabilir.
const N = 10, gunler = [], KOSU_SN = 200;
// v0.99.32: Haftalık günde 1 ücretsiz deneme (haftada 7; video ile günde en çok 5 → haftada 35). HAFTA_DENEME=5 eski kural, =35 hepsi videoyla
const HAFTA_DENEME = +process.env.HAFTA_DENEME || EKO.HAFTA_UCRETSIZ || EKO.HAK.haftalik;
for (const [ad, tarz, p, ates] of PROFIL) {
  // Günlük Kuyu (v0.64: serbest Sonsuz kalktı): günde 3 deneme (createEndless + günün kuralı); Haftalık: haftada HAFTA_DENEME deneme (v0.99.32: 7 ücretsiz)
  let gff = 0, gm = 0, yildiz = 0, puan = [], hff = 0;
  // v0.96: Günlük 28/11'den bitişli (500 m; yıldız süreden). ESKI_GUN=1: eski metre hedefli günler (11–20 Kasım)
  const ESKI = !!process.env.ESKI_GUN;
  for (let sd = 1; sd <= N; sd++) {
    const key = (ESKI ? '2026-11-' : '2026-12-') + String(10 + sd).padStart(2, '0'), kural = G.gunKurali(key), bitisli = EKO.gunBitisli && EKO.gunBitisli(key);
    let enM = 0, enSn = null;
    for (let d = 0; d < EKO.HAK.gunluk; d++) {
      const def = G.createEndless(sd * 13 + d * 101, kural); if (bitisli) def.bitisM = EKO.GUN_BITIS.metre;
      const s = oyna(def, tarz, p, sd * 7 + d, KOSU_SN, ates); gff += E.fireflyCount(s); enM = Math.max(enM, E.meters(s));
      if (s.status === 'won' && s.bitisT != null) enSn = enSn == null ? s.bitisT : Math.min(enSn, s.bitisT);
    }
    gm += enM; const y = bitisli ? EKO.gunSureYildiz(enSn) : EKO.yildizSay(key, enM); yildiz += (EKO.gunYildizOdul ? EKO.gunYildizOdul(key) : EKO.YILDIZ_ODUL).slice(0, y).reduce((a, b) => a + b, 0);
  }
  let haftaYildiz = 0;
  if (G.createHaftalik) for (let sd = 1; sd <= 4; sd++) { let en = 0; for (let d = 0; d < HAFTA_DENEME; d++) { const s = oyna(G.createHaftalik(sd * 7), tarz, p, sd * 11 + d, KOSU_SN, false); hff += E.fireflyCount(s); en = Math.max(en, E.finalScore(s)); } puan.push(en);
    if (EKO.haftaYildizSay) { const hk = '2026-12-' + String(sd * 7).padStart(2, '0'); haftaYildiz += EKO.HAFTA_YILDIZ_ODUL.slice(0, EKO.haftaYildizSay(hk, en)).reduce((a, b) => a + b, 0); } }
  puan.sort((a, b) => a - b);
  // Hikâye bölümleri: v0.92'den beri kısa bölümler 19–60 (Maden ve Kristal; eski uzun 7–18'in yerini aldılar). UZUN=1: eski ölçüm (uzun 7–18).
  // İlk geçişe kadar yeniden dene (en çok 3); deneme arası 6 sn, sonuç kartı 6 sn
  let lff = 0, lsn = 0, den = 0, gecilen = 0;
  const UZUN = !!process.env.UZUN, ILK = UZUN ? 7 : 19, SON = UZUN ? 18 : 60;
  for (let k = ILK; k <= SON; k++) {
    let best = 0;
    for (let d = 0; d < 3; d++) {
      const s = oyna(UZUN ? G.createBolum(k) : G.createKisa(k), tarz, p, k * 10 + d, 400, ates); den++; lsn += s.t + 6; best = Math.max(best, E.fireflyCount(s));
      if (s.status === 'won') { lff += best; lsn += 6; gecilen++; break; }
    }
  }
  const bolumSaat = lff / (lsn / 3600), gunlukGun = gff / N, yildizGun = yildiz / N, haftalikKosu = hff / (4 * 7);
  const haftalik = puan.length ? haftalikPay(puan[puan.length >> 1]) : 0;
  // seri ödülü: her gün oynayan için 30 günde 20+50+100+200 (yarısı sayılır: seri ara ara kopar)
  const seri = Object.values(EKO.SERI_ODUL).reduce((a, b) => a + b, 0) / 30 / 2;
  const haftaYildizGun = haftaYildiz / 4 / 7; // haftanın hedefi (v0.66): hafta yıldızlarının günlük payı
  const gun = Math.round(bolumSaat / 6 + gunlukGun + yildizGun + haftalikKosu + gorev + giris + haftalik + seri + haftaYildizGun);
  gunler.push(gun);
  console.log(`[${ad}]`);
  console.log(`  günlük:   3 denemede ${gunlukGun.toFixed(1)} ateşböceği, en iyi ${Math.round(gm / N)} m, günün hedefi ${yildizGun.toFixed(1)} · haftalık koşu payı ${haftalikKosu.toFixed(1)} · seri payı ${seri.toFixed(1)} · haftalık en iyi puan (ortanca) ${puan.length ? puan[puan.length >> 1] : 0}, hafta yıldızı payı ${haftaYildizGun.toFixed(1)}`);
  console.log(`  bölümler: ${ILK}–${SON} arası (${UZUN ? 'uzun' : 'kısa'}) ${gecilen}/${SON - ILK + 1} bölüm, ${lff} ateşböceği, ${den} deneme, ${Math.round(lsn / 60)} dk → saatte ${Math.round(bolumSaat)}`);
  console.log(`  tipik gün (10 dk bölüm + 3 Günlük + ${HAFTA_DENEME}/7 Haftalık koşu, 3 görev ${gorev}, giriş ort. ${giris.toFixed(0)}${haftalik ? ', haftalık lig payı ' + haftalik.toFixed(0) : ''}): ~${gun} ateşböceği, videolarla ~${gun + gorev + Math.round(giris)}`);
  console.log(`  Dolap ${Math.ceil(Math.max(0, dolapToplam - basarimToplam) / gun)} günde biter (başarımların ${basarimToplam} ateşböceği düşülerek); ışık yolu ${EKO.ISIK.length - 1}. seviye ${Math.ceil(EKO.ISIK[EKO.ISIK.length - 1] / gun)} günde`);
}
console.log(`Dolap: ${fiyatlar.length} satılık ürün (en ucuz ${fiyatlar[0]}, en pahalı ${fiyatlar[fiyatlar.length - 1]}, hepsi ${dolapToplam}) + ${EKO.KATALOG.filter(i => i.isik).length} ışık ödülü; başarımlar bir kez ${basarimToplam}`);
console.log(`Özet: tipik gün ortalama oyuncu ~${gunler[1]} ateşböceği (yeni ~${gunler[0]}, avcı ~${gunler[2]}, akışla ~${gunler[3]})`);
// Tırmanma yarışının maç ödülü (v0.99.193, Görev 94): yarış deneme olmaktan çıkınca cüzdana eklenen; günün 6. maçından sonra yarım, 11.'den sonra beşte bir. Yalnız bu satırlar: YARIS_ODUL=1
for (const satir of yarisOdul()) console.log(satir);
