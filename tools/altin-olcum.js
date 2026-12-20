// Altın ölçümü (v0.99.33, İstişare 11 Görev 2): model oyuncular günde kaç altın toplar, tavan çalışıyor mu, kasma işe
// yarıyor mu, ranked akışında bakiye nasıl gider?
//   node tools/altin-olcum.js            · ALTIN_P Hikâye, ALTIN_GP Günlük tam olasılığı, GUN=14 gün
// Model oyuncular tools/ekonomi-olcum.js ile aynı (hata yapan temkinli / akış botları). Tipik gün: 3 Günlük Kuyu denemesi
// (bitirene +2) + 10 dk Hikâye (sıradaki bölümler). Altın ödemesi oyundaki gibi: bölüm geçilince ve Günlük koşusu bitince.
const E = require('../js/engine.js');
const G = require('../js/gen.js');
const EKO = require('../js/ekonomi.js');
const C = E.CFG, A = EKO.ALTIN;
if (process.env.ALTIN_P) A.olasilik = +process.env.ALTIN_P;
if (process.env.ALTIN_GP) A.gunlukOlasilik = +process.env.ALTIN_GP;
const GUN = +process.env.GUN || 14;

function rng(seed) { let x = seed >>> 0 || 1; return () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296); }
const step = (s, sec, u) => { for (let i = 0; i < Math.round(sec / C.DT) && s.status === 'play'; i++) { E.step(s); if (u && u()) return; } };
function bekle(s, f, a) { if (!a.bekle) return a; if (a.k2) return E.k2BekleKos(s, a); const son = s.t + C.BEKLE_SN; while (s.status === 'play') { E.step(s); a = E.aim(s, f); if (!a.bekle || s.t >= son || s.p.y - s.p.py >= 0) break; } return a; }
function taraf(s) {
  const L = E.aim(s, 0.25), R = E.aim(s, 0.75), y = a => (a.bekle || a).y, ok = a => (a.kind !== 'none' && !a.miss) || a.bekle;
  if (L.rescue || R.rescue) return L.rescue ? 0.25 : 0.75;
  return ok(L) && ok(R) ? (y(L) <= y(R) ? 0.25 : 0.75) : ok(L) ? 0.25 : ok(R) ? 0.75 : null;
}
function oyna(def, tarz, p, seed, maxT) {
  const s = E.createSim(def), r = rng(seed * 977 + Math.round(p * 1000) + 5);
  s.alinanFF = []; const adim = E.step;
  const izle = () => { for (const f of s.fireflies) if (f.got && !f._say) { f._say = 1; s.alinanFF.push(f); } };
  E.step = x => { adim(x); if (x === s) izle(); };
  while (s.t < maxT) {
    if (s.status === 'dead' && def.fenerli && E.fenerDon(s)) { step(s, 1); continue; }
    if (s.status !== 'play') break;
    let f = taraf(s);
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
  E.step = adim;
  return s;
}
const bolum = n => n <= 83 ? G.createKisa(n) : G.createKisaIkinci(n - 83);
const gunKey = d => '2026-12-' + String(10 + d).padStart(2, '0');
// Bir koşuda toplanan ve bugün altın taşıyan ateşböcekleri
// (sonsuz kuyu geride kalan ateşböceklerini diziden atar: toplananlar 'firefly' olayından izlenir, oyundaki gibi)
function altinlar(save, gun, kaynak, s, P) { return (s.alinanFF || []).filter(f => EKO.altinUygun(f) && EKO.altinTasir(save, gun, kaynak, EKO.altinId(f), P)).map(EKO.altinId); }

// tipik gün: önce 3 Günlük (altının ana kaynağı), sonra 10 dk Hikâye (sıradaki bölümden)
function gunOyna(save, prof, d, durum) {
  const gun = gunKey(d), [, tarz, p] = prof;
  let sn = 0, hik = 0, gnl = 0;
  if (durum.gunluk) for (let t = 0; t < 3; t++) {
    const def = G.createEndless(d * 13 + 7, G.gunKurali(gun)); def.bitisM = EKO.GUN_BITIS.metre;
    const s = oyna(def, tarz, p, d * 7 + t, 200);
    gnl += EKO.altinOde(save, gun, 'g', altinlar(save, gun, 'g', s, A.gunlukOlasilik).concat(s.status === 'won' ? EKO.altinBitisIdler() : []));
  }
  if (durum.hikaye) while (sn < 600 && durum.sira <= 166) {
    const n = durum.oynanan ? durum.oynanan(durum) : durum.sira, P = EKO.altinOlasilik(durum.sira, n);
    let gecti = false;
    for (let t = 0; t < 3 && sn < 600; t++) {
      const s = oyna(bolum(n), tarz, p, n * 31 + d * 7 + t, 400); sn += s.t + 6;
      if (s.status === 'won') { hik += EKO.altinOde(save, gun, 'b' + n, altinlar(save, gun, 'b' + n, s, P)); sn += 6; gecti = true; break; }
    }
    if (gecti && !durum.oynanan) durum.sira++;
    if (!gecti && !durum.oynanan) durum.sira++; // model takılmasın: 3 denemede geçemezse yine sıradakine (gerçekte yeniden dener)
  }
  return { hik, gnl, top: hik + gnl, tavan: EKO.altinTavanda(save, gun) };
}

const PROFIL = [['yeni', 'temkinli', 0.20], ['ortalama', 'temkinli', 0.10], ['akışla oynayan', 'akis', 0.10]];
console.log('Altın ölçümü · tam olasılık Hikâye ' + A.olasilik + ', Günlük ' + A.gunlukOlasilik + ' + bitiş ' + A.gunlukBitis + ' · tavan ' + A.tavan + '/gün · ' + GUN + ' gün');
const ozet = {};
for (const prof of PROFIL) {
  const satir = [];
  for (const [ad, durum0] of [
    ['Hikâye + Günlük (sıradaki bölümler, 19\'dan)', { hikaye: true, gunluk: true, sira: 19 }],
    ['yalnız Günlük (Hikâye bitti)', { hikaye: false, gunluk: true, sira: 167 }],
    ['yalnız Hikâye (Günlük yok, sıradaki bölümler)', { hikaye: true, gunluk: false, sira: 19 }],
    ['yalnız çok geride (sıradaki 100, oynadığı 60–69)', { hikaye: true, gunluk: false, sira: 100, oynanan: st => 60 + ((st.k = (st.k || 0) + 1) % 10) }]
  ]) {
    const save = {}, durum = Object.assign({}, durum0), g = [];
    let tavanGun = 0, hik = 0, gnl = 0;
    for (let d = 0; d < GUN; d++) { const r = gunOyna(save, prof, d, durum); g.push(r.top); hik += r.hik; gnl += r.gnl; if (r.tavan) tavanGun++; }
    const ort = g.reduce((a, b) => a + b, 0) / GUN;
    satir.push(`  ${ad}: günde ${ort.toFixed(1)} altın (Hikâye ${(hik / GUN).toFixed(1)}, Günlük ${(gnl / GUN).toFixed(1)}) · tavana ${tavanGun}/${GUN} gün · en az ${Math.min(...g)}, en çok ${Math.max(...g)}`);
    ozet[prof[0] + '|' + ad] = ort;
  }
  console.log('[' + prof[0] + ']\n' + satir.join('\n'));
}

// Kasma testi: aynı gün aynı bölümü art arda; geride kalmış bölüm
{
  const save = {}, gun = gunKey(0); let ilk = 0, sonra = 0;
  for (let t = 0; t < 8; t++) { const s = oyna(bolum(40), 'temkinli', 0.1, 900, 400); if (s.status !== 'won') continue; /* aynı oyun 8 kez */ const n = EKO.altinOde(save, gun, 'b40', altinlar(save, gun, 'b40', s, 1)); if (!ilk && n) ilk = n; else sonra += n; } // olasılık 1: her ateşböceği altın
  const s2 = {}; let geride = 0;
  for (let t = 0; t < 20; t++) { const s = oyna(bolum(60 + (t % 5)), 'temkinli', 0.1, 950 + t, 400); if (s.status === 'won') geride += EKO.altinOde(s2, gun, 'b' + (60 + t % 5), altinlar(s2, gun, 'b' + (60 + t % 5), s, EKO.altinOlasilik(95, 60 + t % 5))); }
  console.log(`Kasma: aynı gün aynı bölüm 8 kez (olasılık 1) → ilk geçişte ${ilk}, sonrakilerde ${sonra} (0 olmalı) · 30+ bölüm geride 20 geçiş → ${geride} (0 olmalı)`);
  if (!ilk || sonra || geride) process.exitCode = 1;
}

// Ranked akışı: günlük gelir (ortalama oyuncu, Hikâye + Günlük) + 30 hediye; oyuncu bakiyesi yettikçe ve en çok 12 maç oynar
{
  const gelir = ozet['ortalama|Hikâye + Günlük (sıradaki bölümler, 19\'dan)'];
  const gelirG = ozet['ortalama|yalnız Günlük (Hikâye bitti)'];
  console.log(`Ranked (giriş ${A.giris}, kazanan ${A.kazanc}, hediye ${A.hediye}; maç başına beklenen ${A.kazanc} × oran − ${A.giris}):`);
  for (const [gAd, gg] of [['Hikâye + Günlük', gelir], ['yalnız Günlük', gelirG]]) for (const w of [0.5, 0.6, 0.7]) {
    let mac = 0, bak = [], r = rng(Math.round(w * 1000) + Math.round(gg * 10)), TEKRAR = 200, gunlukMac = 0, b30 = 0;
    for (let k = 0; k < TEKRAR; k++) {
      let b = A.hediye;
      for (let d = 0; d < 30; d++) {
        b += Math.round(gg + (r() - 0.5) * 2); let m = 0;
        while (b >= A.giris && m < 12) { b -= A.giris; if (r() < w) b += A.kazanc; m++; }
        mac += m; if (d === 6) bak.push(b);
      }
      b30 += b;
    }
    gunlukMac = mac / (TEKRAR * 30);
    console.log(`  ${gAd} (gelir ${gg.toFixed(1)}/gün) · %${w * 100} kazanan: günde ${gunlukMac.toFixed(1)} maç · 7. gün bakiye ort ${Math.round(bak.reduce((a, b) => a + b, 0) / bak.length)} · 30. gün ${Math.round(b30 / TEKRAR)}`);
  }
}

// v0.99.38 (Törehan 06/12: altın 10. bölümden toplanır, Ranked 36. bölümde açılır): 10. bölümü geçen yeni oyuncu
// 36. bölümü geçene dek kaç gün oynar ve kaç altın biriktirir (hediye hariç; tipik gün: 3 Günlük + 10 dk Hikâye)
{
  console.log('Ranked açılışına birikim (10 → 36. bölüm; hediye hariç):');
  for (const prof of PROFIL) {
    const save = {}, durum = { hikaye: true, gunluk: true, sira: 11 };
    let gun = 0, top = 0, hik = 0, gnl = 0;
    while (durum.sira <= 36 && gun < 60) { const r = gunOyna(save, prof, 100 + gun, durum); top += r.top; hik += r.hik; gnl += r.gnl; gun++; }
    console.log(`  [${prof[0]}] ${gun} gün · ${top} altın (Hikâye ${hik}, Günlük ${gnl}) · hediyeyle ${top + A.hediye} → ${Math.floor((top + A.hediye) / A.giris)} ranked giriş`);
  }
}
