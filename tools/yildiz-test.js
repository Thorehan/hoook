// Yıldız testi (v0.99.97, Görev 31): yıldız tek koşuda kazanılır. Koşunun yıldızı (1★ geçiş, 2★ o koşuda bir madalya, 3★ o koşuda
// üç madalya), kayıtta en iyi tek koşu (b.yz, düşmez), eski kayıtların geçişi (save.hikayeV 7 → 8, bir kez, kimsenin yıldızı
// düşmez), yedek kodu gidiş-dönüş ve pilot kaydı. Yıldız işlevleri game.js'ten okunur (DOM gerekmez).
//   node tools/yildiz-test.js
const fs = require('fs'), path = require('path');
const GC = require('../js/gecis.js');
const src = fs.readFileSync(path.join(__dirname, '../js/game.js'), 'utf8').replace(/\r\n/g, '\n'); // Windows çalışma kopyası CRLF olabilir
let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('HATA:', m); } };
// game.js'ten işlev gövdesi (girintili "  function ad(" ile başlar, aynı girintideki "  }" ile biter)
function islev(ad) {
  const i = src.indexOf('  function ' + ad + '(');
  if (i < 0) throw new Error(ad + ' bulunamadı');
  const tek = src.slice(i, src.indexOf('\n', i));
  if (/\}\s*$/.test(tek) && tek.split('{').length === tek.split('}').length) return tek;
  return src.slice(i, src.indexOf('\n  }\n', i) + 4);
}
const IKS = () => '★';
const dl = (s, v) => (v ? s.replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m)) : s);
const Y = new Function('IKS', 'dl', islev('yildizKosu') + '\n' + islev('yildiz') + '\n' + islev('yildizIpucu') + '\nreturn { yildizKosu, yildiz, yildizIpucu };')(IKS, dl);

// ---- koşunun yıldızı ----
ok(Y.yildizKosu(false, false, false) === 1, 'madalyasız geçiş 1★');
ok(Y.yildizKosu(true, false, false) === 2 && Y.yildizKosu(false, true, false) === 2 && Y.yildizKosu(false, false, true) === 2, 'bir madalya 2★');
ok(Y.yildizKosu(true, true, false) === 2 && Y.yildizKosu(false, true, true) === 2, 'iki madalya 2★');
ok(Y.yildizKosu(true, true, true) === 3, 'üç madalya aynı koşuda 3★');

// ---- kayıt: en iyi tek koşu, düşmez; madalyalar birikir ama yıldız onlardan türemez ----
// sonuç kartındaki kayıt güncellemesiyle aynı (game.js → showLevelResult: yz = max(eski yıldız, bu koşu))
ok(/yz: Math\.max\(yEski, yKosu\)/.test(src), 'game.js kayıtta yz = max(yEski, yKosu)');
function gecis(b, ffT, m) {
  const yEski = Y.yildiz(b, ffT), yKosu = Y.yildizKosu(m.ff >= ffT && ffT > 0, m.perfect, m.flow);
  return { ff: Math.max(b.ff || 0, m.ff), perfect: !!(b.perfect || m.perfect), flow: !!(b.flow || m.flow), done: true, yz: Math.max(yEski, yKosu) };
}
let b = {};
b = gecis(b, 3, { ff: 3, perfect: false, flow: false }); ok(b.yz === 2, '1. koşu: ateşböceği → 2★');
b = gecis(b, 3, { ff: 1, perfect: true, flow: false }); ok(b.yz === 2, '2. koşu: Kusursuz → hâlâ 2★');
b = gecis(b, 3, { ff: 0, perfect: false, flow: true }); ok(b.yz === 2 && b.ff === 3 && b.perfect && b.flow, '3. koşu: Akış → üç madalya birikti ama 2★ (Törehan 14/12)');
ok(Y.yildizIpucu(b, 3).indexOf('aynı koşuda') >= 0, '2★ ipucu: üç madalyayı aynı koşuda al');
b = gecis(b, 3, { ff: 3, perfect: true, flow: true }); ok(b.yz === 3, '4. koşu: üçü birden → 3★');
b = gecis(b, 3, { ff: 0, perfect: false, flow: false }); ok(b.yz === 3, '5. koşu madalyasız: yıldız düşmez (3★)');
ok(Y.yildizIpucu(b, 3) === '', '3★ ipucu yok');
ok(Y.yildiz({ done: true, yz: 1, ff: 3, perfect: true, flow: true }, 3) === 1, 'yz varken madalyalardan türemez');
ok(Y.yildiz({ done: false, yz: 3 }, 3) === 0, 'geçilmemiş bölüm 0★');
ok(Y.yildiz({ done: true, ff: 3, perfect: true, flow: true }, 3) === 3, 'yz yoksa (geçişten önce) eski kural');
ok(Y.yildizIpucu({ done: true, yz: 1 }, 3).indexOf('bir madalya') >= 0, '1★ ipucu: bir madalya kazan');

// ---- geçiş (save.hikayeV 7 → 8) ----
const ffSay = n => (n === 9 ? 0 : 3);
const eski = () => ({ hikayeV: GC.SURUM_MAKARA, best: {
  1: { done: true, ff: 3, perfect: true, flow: true }, // ayrı koşularda birikmiş üç madalya: bugün 3★, kalır
  2: { done: true, ff: 3, perfect: false, flow: false }, 3: { done: true, ff: 1, perfect: false, flow: false },
  4: { done: true, ff: 0, perfect: false, flow: false, tasindi: true }, 5: { done: false, ff: 2 }, 9: { done: true, ff: 0, perfect: true, flow: true } } });
const s1 = eski(), once = {}; Object.keys(s1.best).forEach(k => { once[k] = Y.yildiz(s1.best[k], ffSay(+k)); });
ok(GC.yildizGecis(s1, ffSay) === true && s1.hikayeV === GC.SURUM_YILDIZ && GC.SURUM_YILDIZ === 8, 'geçiş çalışır, hikayeV 8');
ok(s1.best[1].yz === 3 && s1.best[2].yz === 2 && s1.best[3].yz === 1 && s1.best[4].yz === 1 && s1.best[9].yz === 2, 'geçişte yz bugünkü kuralla');
ok(s1.best[5].yz === undefined, 'geçilmemiş bölüme yz yazılmaz');
ok(Object.keys(s1.best).every(k => Y.yildiz(s1.best[k], ffSay(+k)) === once[k]), 'geçişte kimsenin yıldızı düşmez (gösterilen aynı)');
ok(s1.best[1].ff === 3 && s1.best[1].perfect && s1.best[1].flow, 'geçişte madalyalar kalır');
const kopya = JSON.stringify(s1); ok(GC.yildizGecis(s1, ffSay) === false && JSON.stringify(s1) === kopya, 'geçiş bir kez (ikinci çağrı değiştirmez)');
const s6 = eski(); s6.hikayeV = GC.SURUM_AYNA; ok(GC.yildizGecis(s6, ffSay) === false && s6.best[1].yz === undefined, 'önceki geçişler bitmeden çalışmaz (makara geçişi sonra, sırayla)');
const sk = eski(); sk.best[2].yz = 3; GC.yildizGecis(sk, ffSay); ok(sk.best[2].yz === 3, 'yz olan kayda dokunulmaz');
const sn = eski(); GC.yildizGecis(sn, n => (n === 3 ? null : 3)); ok(sn.best[3].yz === undefined && sn.best[2].yz === 2, 'tanımı olmayan bölüme yz yazılmaz (okurken eski kural)');
ok(/GC\.yildizGecis\(save,/.test(src) && src.indexOf('function yildizGecisi') < src.indexOf('window.KuyuGame = {') && src.indexOf('function yildizGecisi') > src.indexOf('function ffToplam'), 'game.js geçişi bölüm tanımları hazır olunca çalıştırır');

// ---- yedek kodu gidiş-dönüş (game.js → yedekAl / yedekYukle ile aynı kodlama) ----
const yedekAl = s => 'KUYU1.' + Buffer.from(JSON.stringify(s), 'utf8').toString('base64');
const yedekAc = k => JSON.parse(Buffer.from(k.slice(6), 'base64').toString('utf8'));
ok(/yedekAl: function \(\) \{ return 'KUYU1\.' \+ btoa\(unescape\(encodeURIComponent\(JSON\.stringify\(save\)\)\)\); \}/.test(src), 'yedek kodu tüm kaydı taşır (yz dahil)');
const gidis = yedekAc(yedekAl(s1)); ok(JSON.stringify(gidis) === JSON.stringify(s1) && gidis.best[1].yz === 3 && gidis.hikayeV === 8, 'yeni kayıt yedekten aynen döner');
const eskiYedek = yedekAc(yedekAl(eski())); GC.yildizGecis(eskiYedek, ffSay);
ok(eskiYedek.hikayeV === 8 && eskiYedek.best[1].yz === 3 && eskiYedek.best[3].yz === 1, 'eski cihazın yedeği yüklenince (sayfa yenilenir) geçiş bir kez çalışır');

// ---- pilot kaydı (kuyu.pilot) ----
ok(/save\.hikayeV = window\.KuyuGecis\.SURUM_YILDIZ \|\| window\.KuyuGecis\.SURUM_MAKARA/.test(src), 'yeni pilot kaydı hikayeV 8 ile başlar');
const pil = { hikayeV: GC.SURUM_MAKARA, best: { 5: { done: true, ff: 2, perfect: true, flow: false }, 6: { done: true, ff: 0, perfect: true, flow: true } } };
GC.yildizGecis(pil, n => (n === 5 ? 2 : 1)); ok(pil.best[5].yz === 2 && pil.best[6].yz === 2 && pil.hikayeV === 8, 'v0.99.92–96 pilot kaydı da geçer');
const yeniPilot = { hikayeV: GC.SURUM_YILDIZ, best: {} }; ok(GC.yildizGecis(yeniPilot, ffSay) === false, 'yeni pilot kaydında geçiş yok');

// ---- v0.99.98: "en iyi" satırı yalnız bu koşu en iyiden düşükse; zincirli bölümlerde ateşböceği sayısı her yerde aynı ----
ok(/var yEniyi = yKosu < yEski \? dl\('en iyi: \{y\}'/.test(src), '"en iyi" satırı yalnız yKosu < yEski (eşit ya da rekorsa yok)');
const eniyi = (yEski, yKosu) => yKosu < yEski; // game.js → showLevelResult ile aynı koşul
ok(!eniyi(2, 2) && !eniyi(2, 3) && !eniyi(0, 1) && eniyi(3, 1) && eniyi(3, 2), 'eşit koşuda ve rekorda satır yok, düşük koşuda var');
ok(Y.yildizIpucu({ done: true, yz: 2 }, 3) === '3★: üç madalyayı aynı koşuda al', '2★ koşuda ipucu tek başına');
const FT = new Function(islev('ffToplam') + '\nreturn ffToplam;')();
const G = require('../js/gen.js'), E = require('../js/engine.js');
let uymaz = [], zincirli = 0;
for (let n = 1; n <= 166; n++) {
  const d = n <= 83 ? G.createKisa(n) : G.createKisaIkinci(n - 83), k = E.createSim(d).fireflies.length;
  if ((d.fireflies || []).some(f => f[2] != null)) zincirli++;
  if (FT(d) !== k) uymaz.push(n);
}
ok(!uymaz.length, 'ffToplam sonuç kartının sayısıyla (motor s.fireflies) aynı, 1–166' + (uymaz.length ? ' (uymayan ' + uymaz.join(',') + ')' : ''));
ok(zincirli === 18, 'zincirli bölüm 18 (9 + ikinci yolculuk), bulunan ' + zincirli);
ok(FT(G.createKisa(49)) === 7 && FT(G.createKisaIkinci(49)) === 7, '49 Parlak Zincir: 1 halka + 6 zincir = 7 (harita, liste, sayfa, kart)');
const scr = fs.readFileSync(path.join(__dirname, '../js/screens.js'), 'utf8');
ok(/ff = G\.ffToplam\(d\)/.test(scr) && /var ffN = G\.ffToplam\(curDef\)/.test(scr), 'screens.js harita, liste, bölüm sayfası (goalsOf) ve ana ekran ffToplam kullanır');
ok(!/r\[2\] === 'ff'; \}\)\.length/.test(scr), 'screens.js kendi ateşböceği sayımını yapmaz');
ok(/ffHalka\(levelDef\(n\)\)/.test(src), 'yıldız geçişi v0.99.97 sayımıyla (gösterilen yıldız düşmez)');
ok(/akis: 10, takip: 18,/.test(fs.readFileSync(path.join(__dirname, '../js/bolumler.js'), 'utf8')) && G.createKisa(72).flow === 12 && G.createKisaIkinci(72).flow === 12, '72 Uzun Akış hedefi x12 (ikinci yolculukta 155 de)');

console.log(bad ? bad + ' HATA' : 'yildiz-test: hepsi geçti');
process.exitCode = bad ? 1 : 0;
