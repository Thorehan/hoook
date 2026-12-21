/* 3★ alınamayan dört bölüm (v0.99.119, Görev 46; docs/uyarlama.md): 49, 72, 155 parlak zincir (bolumler.js → ZINCIR_YER), 141 fırlatma yolunun ucu (FF_YER 'dal').
   node tools/yer-test.js
   1) taşıma yalnız bu dört bölümü değiştirir; halkalar, atış hakkı, akış hedefi ve ateşböceği sayısı aynı
   2) bugünkü kuralla hızlı iki bot 32 koşuda en az 8 kez üç madalya alır, temkinli hiç; her bot bölümü bitirir
   3) oyuncu kaydı: önceden alınmış yıldız, ateşböceği ve ateşböceği kazancı aynı; altının kimliği eski yerde */
process.env.KURAL = 'bugun'; delete process.env.HIZ; delete process.env.KANCA;
const path = require('path'), T = require('../js/bolumler.js'), G = require('../js/gen.js'), O = require('./uyarlama-onar.js'), J = JSON.stringify;
let bad = 0, say = 0; const ok = (c, m) => { say++; if (!c) { bad++; console.log('HATA:', m); } };
const DORT = [49, 72, 141, 155], kur = n => (n > 83 ? G.createKisaIkinci(n - 83) : G.createKisa(n)), ffSay = d => d.rings.filter(r => r[2] === 'ff').length + (d.fireflies || []).length;

const Z = T.ZINCIR_YER, F141 = T.FF_YER[141], yeni = [], eski = [];
for (let n = 1; n <= 166; n++) yeni[n] = kur(n);
T.ZINCIR_YER = {}; T.FF_YER[141] = F141.filter(e => e[4] !== 'dal'); for (let n = 1; n <= 166; n++) eski[n] = kur(n); T.ZINCIR_YER = Z; T.FF_YER[141] = F141;
const fark = []; for (let n = 1; n <= 166; n++) if (J(yeni[n]) !== J(eski[n])) fark.push(n);
ok(J(fark) === J(DORT), 'yalnız dört bölüm değişir: ' + fark);
for (const n of DORT) {
  const a = eski[n], b = yeni[n], yer = d => J(d.rings.map(r => [r[0], r[1]]));
  ok(yer(a) === yer(b) && a.par === b.par && a.flow === b.flow && ffSay(a) === ffSay(b) && J(a.start) === J(b.start) && J(a.goal) === J(b.goal) && J(a.route) === J(b.route), n + ': halkalar, hedefler, yol ve ateşböceği sayısı aynı');
  for (const e of (Z[n] || [])) ok(b.fireflies.some(f => f[0] === e[2] && f[1] === e[3]) && !b.fireflies.some(f => f[0] === e[0] && f[1] === e[1]) && b.rings.some(r => r.length === 2 && r[0] === e[2] && r[1] === e[3]), n + ': zincir halkası yeni yerinde ' + e);
  const gr = {}; (b.fireflies || []).forEach(f => { (gr[f[2]] = gr[f[2]] || []).push(f); }); for (const g in gr) { const L = gr[g].slice().sort((p, q) => q[1] - p[1]); ok(L.length === 3 && J(L.map(f => f[3])) === '[1,2,3]', n + ': zincir ' + g + ' aşağıdan yukarı 1, 2, 3'); }
  const d = O.ad(n), k = O.olc(d, n, 'kusursuz', 16), ak = O.olc(d, n, 'akis', 16), t = O.olc(d, n, 'temkinli', 16);
  ok(k.U + ak.U >= 8, n + ': üç madalya ' + (k.U + ak.U) + '/32 (en az 8)'); ok(t.U === 0, n + ': temkinli üç madalya almaz (' + t.U + ')'); ok(k.g && ak.g && t.g, n + ': her bot bitirir (' + [k.g, ak.g, t.g] + ')');
}
ok(J(yeni[141].ffEskiYer['56,1458']) === '[266,1459]', '141: altın kimliği eski yerde');

// oyuncu kaydı: gerçek sayfa betikleriyle eski kayıt açılır
const sayfa = require('./sahte-sayfa.js')(path.join(__dirname, '..')), depo = {}, P0 = sayfa('', depo), s0 = P0.G.save();
for (let i = 1; i <= 166; i++) s0.best[i] = { done: true, ff: Math.min(2, ffSay(eski[i])), time: 20, perfect: false, flow: false, reward: 40 };
const KAYIT = { 49: { done: true, ff: 7, time: 9.1, perfect: true, flow: false, reward: 60 }, 72: { done: true, ff: 9, time: 14, perfect: true, flow: true, reward: 75 }, 141: { done: true, ff: 4, time: 12, perfect: true, flow: true, reward: 80 }, 155: { done: true, ff: 10, time: 15, perfect: false, flow: true, reward: 90 } };
for (const n in KAYIT) s0.best[n] = KAYIT[n]; const once = J([s0.best, s0.cuzdan, s0.dolap]); P0.G.persist();
const depoE = Object.assign({}, depo), yz = P => DORT.map(n => P.G.yildiz(P.G.save().best[n], P.G.ffToplam(P.G.levelDef(n)))), P1 = sayfa('', depo), Pe = sayfa('?ffyer=0', depoE); // ?ffyer=0: taşınmadan önceki yerler
for (const P of [P1, Pe]) { P.S.levels(); P.kos(300); for (const n of DORT) { P.G.startLevel(n); P.kos(500); } P.G.persist(); }
ok(J(P1.G.save().best) === J(JSON.parse(once)[0]), 'eski kayıttaki bölüm sonuçları açılınca bayt bayt aynı'); ok(J([P1.G.save().cuzdan, P1.G.save().dolap]) === J([Pe.G.save().cuzdan, Pe.G.save().dolap]), 'cüzdan ve koleksiyon önceki yerleşimle aynı'); ok(J(yz(P1)) === J(yz(Pe)) && yz(P1).every(x => x >= 2), 'yıldızlar önceki yerleşimle aynı: ' + J(yz(P1)) + ' / ' + J(yz(Pe)));
ok(DORT.every(n => P1.G.ffToplam(P1.G.levelDef(n)) === ffSay(eski[n])), 'bölümdeki ateşböceği toplamı aynı'); ok(!P1.hatalar.length, 'sayfa hatasız: ' + P1.hatalar[0]);

console.log(bad ? 'BAŞARISIZ ' + bad + '/' + say : 'Tamam: 3★ yerleri, ' + say + ' denetim'); process.exit(bad ? 1 : 0);
