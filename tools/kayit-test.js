/* Hoook · yarış kaydı ve gölge kipi testi (v0.99.134, Fable Görev 53; docs/yaris.md → Sunucuda oynatma). Gerçek sunucuya hiç gidilmez.
   1) motor: yarış kuyusunun sin/cos'u Math'e çok yakın; yarış dışı kuyularda (Hikâye, Sonsuz, Kapışma modları) motor v0.99.130 ile bit bit aynı
   2) kayıt metni: yaz–oku aynı; bozuk metin reddedilir
   3) dürüst koşu: sayfadaki gibi oynanan (değişken kare hızı, takılma, kararsız parmak, boşa basış, düşüş) koşunun sunucudaki dilimli
      oynatması her pakette aynı özeti verir → "tuttu"  (KOSU=3000 ile uzun ölçüm; KAYDET=dosya: kayıtları yazar, başka JS motorunda oynatmak için)
   4) hile: değiştirilmiş bitiş, yükseklik, düşüş, üç TAM → "tutmadi" ve doğru kaba neden
   5) eski istemci, kaybolan paket, yeniden bağlanma, bozuk metin, farklı motor imzası
   6) oda (sunucu/src/oda.js, sahte Durable Object): gölge açık ve kapalı iletiler aynı; oynatma kodu hata fırlatırken ve nesne maç ortasında
      yeniden kurulurken maç bugünkü gibi biter, sayaca "oynatilamadi" düşer; tablo yoksa ya da GOLGE=0 ise hiç açılmaz; sayaçta kimlik yok
   Kullanım: node tools/kayit-test.js   (1'deki eski sürüm karşılaştırması git ve tar ister; yoksa atlanır) */
'use strict';
process.env.YARIS = '2';
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync, spawnSync } = require('child_process');
const E = require('../js/engine.js'), K = require('../js/kapisma.js'), Y = require('../js/yaris.js'), AG = require('../js/kapisma-ag.js'), KY = require('../js/kayit.js');
const { Golge, aile } = require('../sunucu/src/golge.js');
const DT = E.CFG.DT, ESKI = 'geri-donus-v0.99.130';
let hata = 0, n = 0;
const ok = (v, ad) => { n++; if (!v) { hata++; console.log('  HATA: ' + ad); } else if (require.main === module) console.log('  tamam: ' + ad); };
const rng = K.rng;
const kopya = o => JSON.parse(JSON.stringify(o));

// Sayfadaki gibi oynanan canlı maç tarafı: kareler (60/90/120 Hz, ara sıra takılma), dokunuşlar kareler arasında, bekleyen basış kare
// sonunda (js/game.js kapKare, bekleyeniAt, kapAgGonder ile aynı sıra). Dönüş: paketler [{ sn, m }] ve maç.
function oyna(odaTohum, tohum, o) {
  o = o || {};
  const r = rng(tohum * 7919 + 17), hz = [60, 60, 90, 120][Math.floor(r() * 4) % 4], hata0 = r() * 0.25, tepki = 0.05 + r() * 0.2, kisa = r() * 0.15, birakUz = 60 + r() * 80;
  const bosta = { yaris: null, baslat() {}, adim() {}, durum() { return {}; } };
  const M = new K.Mac({ mod: 'tirman', tohum: Math.floor(rng(odaTohum)() * 4294967296), rakip: bosta, ag: true, tavan: o.tavan || 90, boy: o.boy || 1625 });
  const s = M.oy.s, P = []; let bek = null, acc = 0, sn = 0, paketT = 0, basili = false, sonraki = 0.1, birakT = null, git = false;
  const bas = f => { // pointerdown
    if (s.status !== 'play' || M.bitti) return;
    const a = E.aim(s, f); M.dokun(f); basili = true; birakT = null;
    if (a.bekle) { bek = a; return; } bek = null; M.bas(a.x, a.y, { rescue: !!a.rescue, keep: !!a.miss, f: a.f });
  };
  const birak = () => { basili = false; M.birak(); };
  const yuk = a => (a.miss && !a.bekle ? Infinity : (a.bekle || a).y);
  while (!git && sn < 400) {
    const dt = r() < 0.004 ? 0.05 + r() * 0.3 : 1 / hz; sn += dt;
    // parmak (kare arasında)
    if (s.status !== 'play') { if (basili) birak(); sonraki = sn + 0.15 + r() * 0.3; }
    else if (basili) {
      const ip = s.rope;
      if (birakT == null && ((ip && ip.len <= birakUz) || (!ip && !s.hook && !bek))) birakT = sn + r() * tepki * 0.6;
      if ((birakT != null && sn >= birakT) || r() < kisa * dt) { birak(); sonraki = sn + 0.02 + r() * tepki; }
    } else if (sn >= sonraki) {
      const L = E.aim(s, 0.25), R = E.aim(s, 0.75); let f = yuk(L) <= yuk(R) ? 0.25 : 0.75; if (r() < hata0) f = 1 - f;
      bas(f < 0.5 ? r() * 0.499 : 0.5 + r() * 0.499);
    }
    // kare
    acc += Math.min(0.05, dt); let k = 0;
    while (acc >= DT && k < 8 && !M.bitti) { M.adim(); acc -= DT; k++; }
    if (k === 8) acc = 0;
    if (bek) { if (s.status !== 'play') bek = null; else { const a = E.k2Bekle(s, bek); if (a) { bek = null; M.bas(a.x, a.y, { rescue: !!a.rescue, keep: !!a.miss, f: a.f, karar: true }); } } }
    if (M.t - paketT >= AG.PAKET_MS / 1000 || M.oySon) { P.push({ sn, m: kopya({ t: 'k', tur: 1, o: [], d: M.ozet(), g: M.kayit.paket(M.oySon, M.imza) }) }); M.kayit.gitti(); paketT = M.t; if (M.oySon) git = true; }
  }
  return { P, M, metin: M.kayit.y, adim: M.kayit.n };
}
// Paketleri sunucudaki gibi işler (iki taraf aynı anda); geri sayımda ısınma, saniyede bir saat, sonra kuyruğun kalanı
function sunucu(odaTohum, A, B, o) {
  o = o || {};
  const an = 1e12, G = new Golge({ tur: 1, baslaAn: an, tavan: o.tavan || 90, boy: o.boy || 1625, tohum: odaTohum }, o.motor), L = [];
  if (o.isinma !== false) for (let i = 0; i < 19 && G.isit(); i++);
  A.forEach(p => L.push([p.sn, 'kuran', p.m])); if (B) B.forEach(p => L.push([p.sn, 'misafir', p.m]));
  L.sort((x, y) => x[0] - y[0]); let s1 = 1, enUzun = 0;
  for (const [sn, k, m] of L) { while (s1 < sn) { G.saat(an + s1 * 1000); s1++; } G.al(k, m.g, m.d, an + sn * 1000, 'chrome'); const once = G.adim; G.dilim(k); enUzun = Math.max(enUzun, G.adim - once); }
  G.kapan(); const gec = Object.assign({}, G.gec); let ek = 0;
  while (!G.hazir() && ek < 300) { G.saat(an + (s1++) * 1000); ek++; if (G.hata) break; }
  return { R: G.sonuc(), gec, ek, enUzun, adim: G.adim };
}
module.exports = { oyna, sunucu };
if (require.main !== module) return;

// ---------- 1) motor ----------
function motorTesti() {
  let en = 0; for (let i = -40000; i <= 40000; i++) { const x = i * 0.00317; en = Math.max(en, Math.abs(E.TRIG.sin(x) - Math.sin(x)), Math.abs(E.TRIG.cos(x) - Math.cos(x))); }
  ok(en < 1e-11, 'yarış sin/cos\'u Math\'ten en çok ' + en.toExponential(1) + ' farklı');
  const G0 = require('../js/gen.js'), yr = [1, 2, 3, 4].map(t => E.createSim(Y.kuyu(t)).rings.filter(g => g.sw)).flat(), hk = []; for (let i = 1; i <= 83; i++) hk.push(...E.createSim(G0.createKisa(i)).rings.filter(g => g.sw));
  ok(yr.length > 2 && yr.every(g => g.sw.trig === E.TRIG) && hk.length > 10 && hk.every(g => !('trig' in g.sw)), 'yarış sarkaçları kendi sin/cos\'uyla (' + yr.length + '), Hikâye sarkaçları Math ile (' + hk.length + ')');
  const kod = fs.readFileSync(path.join(__dirname, '../js/engine.js'), 'utf8');
  ok(/function matOf\(def\) \{ return def\.yaris === true \|\| def\.trig === true \? TRIG : Math; \}/.test(kod) && (kod.match(/\? TRIG : Math/g) || []).length === 1 && /o\.sw\.trig \|\| Math/.test(kod), 'kendi sin/cos\'u yalnız def.yaris ya da def.trig ile');
  let kok; try { kok = fs.mkdtempSync(path.join(os.tmpdir(), 'hoook-kayit-')); const t = execFileSync('git', ['archive', '--format=tar', ESKI, 'js'], { cwd: path.join(__dirname, '..'), maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] });
    if (spawnSync('tar', ['-xf', '-'], { cwd: kok, input: t }).status !== 0) throw new Error('tar'); } catch (e) { console.log('  atlandı: eski motorla karşılaştırma (' + e.message + ')'); return; }
  // aynı girdiler (yalnız rastgele sayı ve adım numarasından) iki motorda; her adımda konum, ip ve olay sayısı
  const kos = (kd, kuyular, kanca) => { const Eo = require(kd + '/js/engine.js'), out = [];
    for (const [ad, def] of kuyular(kd)) { def.kanca2 = def.hiz2 = kanca; const s = Eo.createSim(def), r = rng(ad.length * 101 + out.length + 1); let iz = '', h = 0, bek = null, basT = 0;
      for (let i = 0; i < 1500 && s.status === 'play'; i++) {
        if (basT && i >= basT) { Eo.release(s); basT = 0; }
        if (bek) { const a = Eo.k2Bekle(s, bek); if (a) { bek = null; Eo.press(s, a.x, a.y, { keep: !!a.miss, rescue: !!a.rescue, f: a.f }); basT = i + 30; } }
        else if (!basT && r() < 0.08) { const a = Eo.aim(s, r()); if (a.bekle && a.k2) bek = a; else { Eo.press(s, a.x, a.y, { keep: !!a.miss, rescue: !!a.rescue, f: a.f }); basT = i + 12 + Math.floor(r() * 40); } }
        Eo.step(s); const v = [s.p.x, s.p.y, s.rope ? s.rope.len : 0, s.water, s.combo, s.events.length]; for (const q of v) h = (Math.imul(h, 31) + (Math.round((q || 0) * 1e9) % 2147483647)) | 0;
        if (i % 100 === 0) iz += v.join(',') + ';';
      }
      out.push(ad + ':' + h + ':' + iz + s.status + s.p.x + ',' + s.p.y);
    } return out; };
  const kuyular = kd => { const L = require(kd + '/js/bolumler.js'), G = require(kd + '/js/gen.js'), Ko = require(kd + '/js/kapisma.js'), o = [];
    for (let i = 1; i <= L.kisaSayi; i++) o.push(['b' + i, G.createKisa(i)], ['i' + i, G.createKisaIkinci(i)]);
    for (let t = 1; t <= 6; t++) o.push(['s' + t, G.createEndless(t * 977)]);
    for (const m of ['yaris', 'otuz', 'su']) for (let t = 1; t <= 3; t++) o.push([m + t, Ko.parkur(m, t * 31, Ko.acikTurler(999), Ko.suTakvim(2))]); return o; };
  for (const kanca of [false, true]) {
    const a = kos(kok, kuyular, kanca), b = kos(path.join(__dirname, '..'), kuyular, kanca); let f = 0; a.forEach((x, i) => { if (x !== b[i]) f++; });
    ok(a.length > 180 && a.length === b.length && f === 0, 'yarış dışı ' + a.length + ' kuyu ' + (kanca ? '(kanca 2 + hız 2 kuralı) ' : '') + ESKI + ' motoruyla bit bit aynı' + (f ? ' (farklı: ' + f + ')' : ''));
  }
  try { fs.rmSync(kok, { recursive: true, force: true }); } catch (e) { /* */ }
}

// ---------- 2) metin ----------
function metinTesti() {
  const Z = new KY.Yazici(), r = rng(5), L = []; for (let i = 0; i < 400; i++) { Z.n += Math.floor(r() * (i % 50 === 0 ? 9000 : 60)); const t = Math.floor(r() * 4) % 4; Z.ekle(t); L.push([Z.n, t]); }
  let i = 0, adim = 0, say = 0, ayni = true; while (i < Z.y.length) { const o = KY.oku(Z.y, i); adim += o.d; i = o.i; if (L[say][0] !== adim || L[say][1] !== o.tur) ayni = false; say++; }
  ok(ayni && say === 400, 'kayıt metni yaz–oku aynı (400 olay, ' + Z.y.length + ' harf)');
  ok(KY.gecerli(Z.y) && !KY.gecerli('ab c') && !KY.gecerli(5) && KY.oku('_____', 0) === null && KY.oku('_', 0) === null && KY.oku('', 0) === null, 'bozuk ve yarım metin tanınır');
  const im = KY.imza(E, K, Y), J = new KY.ImzaIsi(E, K, Y); while (!J.git(37)); ok(/^[0-9a-f]{1,8}$/.test(im) && J.deger === im, 'motor imzası dilimli hesapta da aynı (' + im + ')');
  const h0 = E.CFG.G; E.CFG.G = 1501; const J2 = new KY.ImzaIsi(E, K, Y); J2.git(Infinity); E.CFG.G = h0; ok(J2.deger !== im, 'motorun tek sayısı değişince imza değişir');
  const ayak = ['sarkac', 'kor', 'yay', 'hiz']; const Q = new KY.ImzaIsi(E, K, Y), say2 = {}; const T = Q.P.T; let onc = null; while (!Q.git(1)) { const rp = T.s.rope; if (rp && rp !== onc && rp.ref) for (const t of ayak) if (rp.ref[t] != null && rp.ref[t] !== false) say2[t] = 1; onc = rp; if (T.s.springs) say2.yay = 1; }
  console.log('  imza koşusunda tutulan özel halkalar: ' + Object.keys(say2).join(', '));
}

// ---------- 3) dürüst koşu ----------
function durustTesti() {
  const N = +process.env.KOSU || 40, R = {}, uz = [], ek = [], kayitlar = []; let gec = 0, dus = 0, bitiren = 0, uctam = 0, dilimUst = 0, tut = 0; const t0 = Date.now();
  for (let i = 0; i < N; i += 2) {
    const oda = (i * 2654435 + 12345) >>> 0, o = i % 20 === 0 ? { boy: 600, tavan: 60 } : {}, A = oyna(oda, i + 1, o), B = oyna(oda, i + 2, o), S = sunucu(oda, A.P, B.P, o);
    S.R.forEach(x => { const a = x.sonuc + (x.neden ? ':' + x.neden : ''); R[a] = (R[a] || 0) + 1; }); gec += (S.gec.kuran ? 1 : 0) + (S.gec.misafir ? 1 : 0); dilimUst = Math.max(dilimUst, S.enUzun);
    for (const X of [A, B]) { uz.push(X.metin.length); const d = X.P[X.P.length - 1].m.d; dus += d.ds; uctam += d.sr; if (d.won) bitiren++; ek.push(Math.max(...X.P.map(p => p.m.g ? JSON.stringify(p.m).length : 9999)));
      if (process.env.KAYDET) kayitlar.push([oda, o.boy || 1625, X.metin, X.P[X.P.length - 1].m.g[2], d]); }
  }
  uz.sort((a, b) => a - b); ek.sort((a, b) => a - b); tut = R.tuttu || 0;
  console.log('  ' + N + ' koşu: ' + JSON.stringify(R) + ' · bitiren ' + bitiren + ' · düşüş ' + dus + ' · üç TAM ' + uctam + ' · kayıt ' + uz[0] + '–' + uz[uz.length - 1] + ' harf (ortanca ' + uz[uz.length >> 1] + ') · en uzun ileti ' + ek[ek.length - 1] + ' bayt · karar anında geride ' + gec + ' · bir olayda en çok ' + dilimUst + ' adım · ' + Math.round((Date.now() - t0) / 1000) + ' sn');
  ok(tut === N, 'dürüst koşuların hepsi tuttu (' + tut + '/' + N + ')');
  ok(bitiren > N * 0.3 && dus > N * 0.3 && uctam > 0, 'koşular çeşitli (bitiren, düşen, üç TAM yapan var)');
  ok(ek[ek.length - 1] < 3500, 'en uzun k iletisi oda sınırının (4096) altında');
  if (process.env.KAYDET) fs.writeFileSync(process.env.KAYDET, JSON.stringify(kayitlar));
}

// ---------- 4) ve 5) ----------
function hileTesti() {
  let X, oda; for (let i = 1; i < 60 && !X; i++) { oda = i * 7717; const a = oyna(oda, i); const d = a.P[a.P.length - 1].m.d; if (d.won && d.ds > 0) X = a; } // bitiren ve en az bir kez düşen koşu
  const dene = f => { const P = kopya(X.P); f(P); return sunucu(oda, P).R[0]; }, ayni = (x, s, nd) => x.sonuc === s && x.neden === nd;
  ok(ayni(dene(() => {}), 'tuttu', ''), 'dokunulmamış koşu tuttu');
  ok(ayni(dene(P => { const d = P[P.length - 1].m.d; d.bitisT = Math.round((d.bitisT - 2) * 1000) / 1000; }), 'tutmadi', 'bitis'), 'bitiş süresi 2 sn kısaltılmış: tutmadı (bitis)');
  ok(ayni(dene(P => { const p = P[P.length >> 1].m.d; p.won = true; p.bitisT = p.T; }), 'tutmadi', 'bitis'), 'bitmeden "bitirdim": tutmadı (bitis)');
  ok(ayni(dene(P => P.forEach((p, i) => { if (i > 20) p.m.d.m += 40; })), 'tutmadi', 'yukseklik'), 'yükseklik 40 m fazla: tutmadı (yukseklik)');
  ok(ayni(dene(P => P.forEach(p => { p.m.d.ds = 0; })), 'tutmadi', 'dusus'), 'düşüş gizlenmiş: tutmadı (dusus)');
  ok(ayni(dene(P => P.forEach((p, i) => { if (i > 10) p.m.d.sr += 3; })), 'tutmadi', 'uctam'), 'üç TAM şişirilmiş: tutmadı (uctam)');
  ok(ayni(dene(P => P.forEach(p => { delete p.m.g; })), 'kayit-yok', 'eski'), 'kayıt alanı göndermeyen (eski) istemci: kayıt yok');
  const Q = kopya(X.P); // paketlerden biri yolda kayboldu; son paket baştan gelir
  Q.splice(5, 1); ok(ayni(sunucu(oda, Q).R[0], 'tuttu', ''), 'kaybolan paket: son paketin tam kaydıyla yine tuttu');
  ok(ayni(dene(P => { P.splice(5, 1); P.pop(); }), 'kayit-yok', 'eksik'), 'kaybolan paket ve son paket yok: kayıt yok (eksik)');
  ok(ayni(dene(P => { P.forEach(p => { if (p.m.g[0] === 0) p.m.g[3] = 'abc'; }); }), 'motor-farkli', ''), 'motor imzası farklı: oynatma atlanır, ayrı sayılır');
  ok(ayni(dene(P => { P[4].m.g[1] = 'a b!'; }), 'kayit-yok', 'bozuk') && ayni(dene(P => { P[3].m.g[2] = 1e9; }), 'kayit-yok', 'bozuk'), 'bozuk metin ya da olanaksız adım sayısı: kayıt yok (bozuk), oynatılmaz');
  // yeniden bağlanma: istemci kaydı baştan yollar (Yazici.bastan)
  const Z = new KY.Yazici(); Z.n = 9; Z.ekle(1); const p1 = Z.paket(false, 'ii'); Z.gitti(); Z.n = 20; Z.ekle(3); const p2 = Z.paket(false, 'ii'); Z.bastan(); const p3 = Z.paket(false, 'ii');
  ok(p1[0] === 0 && p1[3] === 'ii' && p2[0] === p1[1].length && p2.length === 3 && p3[0] === 0 && p3[1] === p1[1] + p2[1], 'parçalar ard arda; bağlantı dönünce baştan');
  const U = new KY.Yazici(); for (let i = 0; i < 3000; i++) { U.n += 5; U.ekle(i % 4); } ok(U.paket(true, 'x') === undefined, 'aşırı uzun kayıt iletiye konmaz (ileti sınırı aşılıp maç bozulmasın)');
  U.gitti(); U.ekle(1); ok(U.paket(true, 'x')[0] > 0, 'uzun kayıtta son paket yalnız yeni parçayı taşır');
  const A2 = new Golge({ tur: 1, baslaAn: 1e12, tavan: 90, boy: 1625, tohum: 5 }); ok(A2.sonuc().length === 0, 'hiç ileti göndermeyen taraf sayılmaz');
  ok(aile('Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0 Mobile/15E148 Safari/604.1') === 'safari' && aile('Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36') === 'chrome' &&
    aile('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15') === 'safari' && aile('Mozilla/5.0 (Android 14; Mobile; rv:133.0) Gecko/133.0 Firefox/133.0') === 'obur' && aile(null) === 'obur', 'tarayıcı ailesi: Safari (iPhone\'daki Chrome dahil), Chrome, öbür');
}

// ---------- 6) oda ----------
async function odaTesti() {
  const { Oda } = require('../sunucu/src/oda.js'), S = require('./sahte-sunucu.js'), { DatabaseSync } = require('node:sqlite'), W = require('../sunucu/src/index.js');
  const gNow = Date.now, gInt = global.setInterval, gCl = global.clearInterval; let simdi = 1.8e12; // sahte saat; tik elle işletilir
  const ODA_TOHUM = 777123, oda32 = crypto.getRandomValues;
  const yeniDb = golge => { const db = new DatabaseSync(':memory:'); db.exec(fs.readFileSync(path.join(__dirname, '../sunucu/schema.sql'), 'utf8')); if (!golge) db.exec('DROP TABLE golge_sayac'); return db; };
  const X = oyna(ODA_TOHUM, 11), Z = oyna(ODA_TOHUM, 23);
  async function mac(o) { // iki tarafın kaydedilmiş paketleri gerçek Oda nesnesinden geçer; dönüş: gönderilen bütün iletiler
    const db = yeniDb(o.tablo !== false), env = { DB: S.d1(db), GOLGE: o.golge }, depo = new Map(), sok = new Set(), tik = new Set(), out = [];
    Date.now = () => simdi; global.setInterval = f => { const h = { f }; tik.add(h); return h; }; global.clearInterval = h => tik.delete(h);
    const ctx = { storage: { async get(k) { return depo.has(k) ? JSON.parse(depo.get(k)) : undefined; }, async put(k, v) { depo.set(k, JSON.stringify(v)); }, async deleteAll() { depo.clear(); }, async setAlarm() {}, async deleteAlarm() {} },
      getWebSockets: () => Array.from(sok), acceptWebSocket(w) { sok.add(w); }, blockConcurrencyWhile: f => f() };
    const soket = ad => { let ek = null; const w = { send: m => out.push(ad + ' ' + m), close() { sok.delete(w); }, serializeAttachment(v) { ek = JSON.parse(JSON.stringify(v)); }, deserializeAttachment: () => ek }; return w; };
    const vur = async () => { for (const h of Array.from(tik)) h.f(); await new Promise(r => setImmediate(r)); await new Promise(r => setImmediate(r)); };
    try {
      simdi = 1.8e12; let O = new Oda(ctx, env); if (o.motor) O.golgeMotor = o.motor; await new Promise(r => setImmediate(r));
      crypto.getRandomValues = a => { for (let i = 0; i < a.length; i++) a[i] = a instanceof Uint32Array ? ODA_TOHUM : i + (o.n = (o.n || 0) + 1); return a; };
      const J = await (await O.fetch(new Request('https://oda/kur', { method: 'POST', body: JSON.stringify({ kod: 'e:t', mod: 'tirman', eslesme: true, ayar: { tavan: 90, boy: 1625 } }) }))).json();
      const a = soket('A'), b = soket('B'); O.kabul(a, 'safari'); O.kabul(b, 'chrome');
      await O.webSocketMessage(a, JSON.stringify({ t: 'merhaba', p: 3, token: J.token, ad: 'Ayla', gor: {}, enY: 9 })); simdi += 20;
      await O.webSocketMessage(b, JSON.stringify({ t: 'merhaba', p: 3, token: J.token2, ad: 'Berk', gor: {}, enY: 9 }));
      const an = O.C.D.mac.baslaAn, L = X.P.map(p => [p.sn, a, p.m]).concat(Z.P.map(p => [p.sn, b, p.m])).sort((x, y) => x[0] - y[0]);
      for (let i = 1; i <= 4; i++) { simdi = an - 5000 + i * 1000; await vur(); }
      let sn = 1, bitti = false;
      for (const [t, w, m] of L) {
        while (sn < t) { simdi = an + sn * 1000; await vur(); sn++; }
        if (o.yeniden && t > 15 && !o.oldu) { o.oldu = true; tik.clear(); O = new Oda(ctx, env); await new Promise(r => setImmediate(r)); await new Promise(r => setImmediate(r)); } // nesne düştü, soketler durdu
        if (bitti) break; simdi = an + t * 1000 + 40; await O.webSocketMessage(w, JSON.stringify(m)); bitti = out.some(x => x.indexOf('"t":"sonuc"') > 0);
      }
      for (let i = 0; i < 30 && tik.size; i++) { simdi += 1000; await vur(); }
      const oku = await (await W.isle(new Request('https://x/golge/saglik'), env)).json();
      return { out, satir: o.tablo === false ? [] : db.prepare('SELECT * FROM golge_sayac').all().map(r => Object.assign({}, r)), oku, tik: tik.size, G: O.G };
    } finally { Date.now = gNow; global.setInterval = gInt; global.clearInterval = gCl; delete crypto.getRandomValues; if (crypto.getRandomValues !== oda32) crypto.getRandomValues = oda32; }
  }
  const kapali = await mac({ golge: '0' }), acik = await mac({}), yok = await mac({ tablo: false });
  const sonuc = r => { const x = r.out.find(y => y.indexOf('"t":"sonuc"') > 0); return x ? JSON.parse(x.slice(2)) : null; };
  ok(!!sonuc(kapali) && kapali.satir.length === 0 && kapali.G === null, 'GOLGE=0: maç bitti, oynatma açılmadı');
  ok(acik.out.join('\n') === kapali.out.join('\n'), 'gölge kipi açıkken oyunculara giden iletiler bayt bayt aynı (' + acik.out.length + ' ileti)');
  ok(acik.satir.length === 2 && acik.satir.every(r => r.sonuc === 'tuttu' && r.n === 1) && acik.satir.map(r => r.aile).sort().join() === 'chrome,safari', 'iki taraf da tuttu, aileleriyle sayıldı');
  ok(acik.tik === 0, 'sayım bitince saat durur');
  ok(yok.out.join('\n') === kapali.out.join('\n') && yok.oku.tablo === false && yok.G === null, 'tablo yokken (göç yapılmadan dağıtım) oynatma hiç açılmaz, maç aynı');
  const at = () => { throw new Error('oynatma çöktü'); };
  for (const [ad, motor] of [['kuyu kurulurken', { E, Y, K: Object.assign({}, K, { parkur: at }) }], ['maç ortasında', { E, Y, K: Object.assign({}, K, { Taraf: function (m, d) { const T = new K.Taraf(m, d); let i = 0; const f = T.adim; T.adim = function () { if (++i > 900) at(); return f.call(T); }; return T; } }) }]]) {
    const r = await mac({ motor }); ok(r.out.join('\n') === kapali.out.join('\n') && sonuc(r) && r.satir.length === 2 && r.satir.every(x => x.sonuc === 'oynatilamadi' && x.neden === 'hata') && r.tik === 0, 'oynatma ' + ad + ' hata fırlatırken maç bugünkü gibi bitti, sayaçta "oynatilamadi"');
  }
  const yd = await mac({ yeniden: true });
  ok(!!sonuc(yd) && JSON.stringify([sonuc(yd).kazanan, sonuc(yd).neden]) === JSON.stringify([sonuc(kapali).kazanan, sonuc(kapali).neden]), 'oda nesnesi maç ortasında yeniden kurulunca maç sürer, sonuç aynı (kimse kopmuş sayılmaz)');
  ok(yd.satir.length === 2 && yd.satir.every(x => x.sonuc === 'oynatilamadi' && x.neden === 'yeniden'), 'yeniden kurulan nesne oynatmayı bir daha denemez, sayaca yazılır');
  ok(acik.oku.taraf === 2 && acik.oku.sonuc.tuttu === 2 && acik.oku.acik === true && !/Ayla|Berk|uid|e:t/.test(JSON.stringify(acik.oku) + JSON.stringify(acik.satir)), '/golge/saglik toplu sayımı verir; kimlik, ad, oda kodu yok');
}

(async () => {
  const bol = process.env.BOLUM ? process.env.BOLUM.split(',') : ['motor', 'metin', 'durust', 'hile', 'oda'];
  for (const [ad, f] of [['motor', motorTesti], ['metin', metinTesti], ['durust', durustTesti], ['hile', hileTesti], ['oda', odaTesti]]) if (bol.includes(ad)) { console.log(ad); await f(); }
  console.log(hata ? 'HATA: ' + hata + '/' + n : 'Tamam: ' + n + ' denetim geçti.'); process.exit(hata ? 1 : 0);
})();
