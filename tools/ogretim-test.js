// Öğretim yolu testi (Görev 40, v0.99.112; js/ogretim.js, docs/yaris.md): yedi dersin her koşuda bitmesi, süresi, fırlatma oranı, her dersin
// kendi fikrini gerçekten yaşatması, ilerleme/kilit, sözlük ve anahtar kapalıyken değişmezlik. Ağ yok.
//   node tools/ogretim-test.js [koşu, varsayılan 40]   → bot tablosu ve denetimler
process.env.YARIS = '2';
const fs = require('fs'), path = require('path'), cp = require('child_process'), kok = path.join(__dirname, '..'), lf = f => fs.readFileSync(path.join(kok, f), 'utf8').replace(/\r\n/g, '\n');
let bad = 0, say = 0, atlanan = 0; const ok = (c, m) => { say++; if (!c) { bad++; console.log('HATA:', m); } };
const OG = require('../js/ogretim.js'), YR = require('../js/yaris.js'), E = require('../js/engine.js'), K = require('../js/kapisma.js'), O = require('./yaris-olcum.js'), j = JSON.stringify;
const N = +process.argv[2] || 40, f1 = x => x.toFixed(1);
// 1. bot tablosu
console.log('ders · model · bitiren · süre ortanca (en az–en çok) sn · dönüş · boşa atış · üç TAM fırlatması · akış fırlatması (koşu)');
for (let n = 1; n <= OG.SAYI; n++) for (const m of ['temkinli', 'akis', 'kusursuz']) {
  const o = []; for (let k = 1; k <= N; k++) o.push(O.kos(OG.kur(n), m, k * 31 + n));
  const w = o.filter(x => x.won), t = w.map(x => x.t).sort((a, b) => a - b), top = f => o.reduce((a, x) => a + f(x), 0) / N, seri = o.filter(x => x.h2.seri > 0).length, ak = o.filter(x => x.h2.akis > 0).length;
  console.log(n + ' ' + OG.ders(n).ad.padEnd(11), m.padEnd(9), w.length + '/' + N, f1(O.orta(t)) + ' (' + f1(t[0]) + '–' + f1(t[t.length - 1]) + ')', f1(top(x => x.donus)), f1(top(x => x.bos)), '%' + Math.round(seri / N * 100), '%' + Math.round(ak / N * 100));
  ok(w.length === N, n + ' ' + m + ': her koşuda biter');
  if (m === 'temkinli') ok(O.orta(t) >= 20 && O.orta(t) <= 40, n + ': temkinli ortanca süre 20–40 sn (' + f1(O.orta(t)) + ')');
  if (m === 'akis' && n === 5) ok(seri / N >= 0.7, '5: üç TAM fırlatması koşuların çoğunda (' + seri + '/' + N + ')');
  if (m === 'akis' && n === 6) ok(ak / N >= 0.7, '6: akış fırlatması koşuların çoğunda (' + ak + '/' + N + ')');
}
// 2. her ders kendi fikrini yaşatır (kancanın nişan kuralıyla)
const asili = (n, i) => { const def = OG.kur(n), s = new K.Taraf('tirman', def).s, r = s.rings[i]; s.p.x = s.p.px = r.x; s.p.y = s.p.py = r.y + 24; s.rope = { kind: 'anchor', x: r.x, y: r.y, len: 24, target: 'ring', ref: r }; return s; };
const bak = (s, f) => { const a = E.aim(s, f); return a.miss || a.kind === 'none' ? null : a; };
for (const n of [1, 2]) { const L = OG.ders(n).halka; for (let i = 0; i < L.length - 1; i++) { const s = asili(n, i), a = bak(s, 0.25), b = bak(s, 0.75); ok(!a !== !b, n + '. ders ' + i + '. halka: yalnız bir yanda halka var'); } }
{ const T = new K.Taraf('tirman', OG.kur(2)), y0 = T.s.p.y, r = T.s.rings[0], s = T.s; s.p.x = s.p.px = r.x; s.p.y = s.p.py = r.y + 24; s.rope = { kind: 'anchor', x: r.x, y: r.y, len: 24, target: 'ring', ref: r };
  const a = E.aim(s, 0.75); ok(a.miss, '2: ilk halkada sağda halka yok'); E.press(s, a.x, a.y, { f: a.f, keep: true });
  for (let i = 0; i < 240; i++) T.adim(); ok(!s.rope && s.status === 'play' && T.donus === 0 && Math.abs(s.p.y - y0) < 15, '2: ilk boşa atış güvenli: ip bırakılır, yere inilir, koşu sürer'); }
{ let iki = 0; const L = OG.ders(3).halka; for (let i = 0; i < L.length; i++) { const s = asili(3, i); for (const f of [0.25, 0.75]) { const a = bak(s, f); if (!a) continue;
    const ad = s.rings.filter(r => r.y < s.p.y - 30 - 24 && Math.hypot(r.x - s.p.x, r.y - s.p.y) <= 290 && (f < 0.5 ? r.x < s.p.x - 45 : r.x > s.p.x + 45)); if (ad.length < 2) continue;
    iki++; ok(ad.every(r => f < 0.5 ? a.x <= r.x : a.x >= r.x), '3: ' + i + '. halkadan kenara en yakın seçilir'); } } ok(iki >= 5, '3: en az 5 yerde aynı yanda iki halka (' + iki + ')'); }
{ let suz = 0; const L = OG.ders(4).halka; for (let i = 0; i < L.length - 1; i++) { const s = asili(4, i); if (!bak(s, 0.25) && !bak(s, 0.75)) suz++; } ok(suz >= 5, '4: en az 5 halkadan ancak bırakıp süzülerek devam edilir (' + suz + ')'); }
// 3. kuyular: sabit, yarışın kuralları, işaret yüksekliği, yazılar kuyunun içinde
for (let n = 1; n <= OG.SAYI; n++) { const d = OG.kur(n);
  ok(j(d) === j(OG.kur(n)) && d.yaris && d.ogretim === n && d.dusus === K.AYAR.tirman.dusus && !d.water, n + ': kuyu sabit ve yarış kuralında');
  ok(d.rings.every(r => r[0] >= 40 && r[0] <= 320), n + ': halkalar duvardan uzak'); ok(d.yazilar.length >= 1 && d.yazilar.length <= 2 && d.yazilar.every(y => y.y > d.bitisY && y.y < d.start[1] && y.m.length <= 60), n + ': en çok iki kısa duvar yazısı, bitişten önce');
  ok(d.yazilar.every(y => !d.rings.some(r => Math.abs(r[0] - y.x) < 75 && Math.abs(r[1] - y.y) < 42)), n + ': duvar yazısı halkaya binmez');
  ok(n < 7 ? Math.abs(d.isaretY - d.bitisY) < 1 : Math.abs((d.start[1] - d.isaretY) / (d.start[1] - d.bitisY) - 0.5) < 0.01, n + ': işaretler ' + (n < 7 ? 'sona dek' : 'yarıya dek') + ' açık'); }
ok(OG.SAYI === 7 && OG.ders(7).parcalar.length >= 3 && OG.ders(7).parcalar.length <= 4 && OG.ders(7).sure && OG.DERSLER.filter(d => d.sure).length === 1, 'yedi ders; mini yarış 3–4 parça, süre sayacı yalnız onda');
ok(OG.kur(0) === null && OG.kur(8) === null, 'geçersiz ders yok');
// 4. ilerleme ve kilit
ok(OG.biten(null) === 0 && !OG.bitti(null) && !OG.bitti({ en: 50, kos: 9 }) && !OG.bitti({ ders: 6 }) && OG.bitti({ ders: 7 }), 'yarış 7 dersten sonra açılır (eski deneme kaydı da öğretimden başlar)');
ok(OG.rankedKalan(null) === 3 && OG.rankedKalan({ mac: 1 }) === 2 && OG.rankedKalan({ mac: 9 }) === 0, 'Ranked satırı: 3 maç');
// 4b. eski oyuncu (v0.99.193, Görev 94): dersler zorunlu değil, ilk yarıştan önce bir kez teklif; yarış kapalıyken 6 ders
ok(OG.teklifGerek({ eski: 1 }) && OG.teklifGerek({ eski: 1, ders: 3 }) && !OG.bitti({ eski: 1 }), 'eski oyuncu: teklif gerekir'); ok(!OG.teklifGerek(null) && !OG.teklifGerek({ eski: 0 }) && !OG.teklifGerek({ eski: 1, ders: 7 }), 'teklif: yeni oyuncuda ve dersleri bitirende yok');
ok(OG.bitti({ eski: 1, teklif: 1 }) && !OG.teklifGerek({ eski: 1, teklif: 1, ders: 2 }) && !OG.bitti({ eski: 0, teklif: 1 }), 'yanıttan sonra yarış açık, bir daha sorulmaz; yeni oyuncuda yanıt dersleri atlatmaz');
{ const yuk = yaris => { const w = { KuyuYaris: YR, KuyuGorunum: { yaris } }; new Function('window', 'module', lf('js/ogretim.js'))(w, undefined); return w.KuyuOgretim; }, a = yuk(false), b = yuk(true); ok(a.SAYI === 6 && a.bitti({ ders: 6 }) && !a.YARIS_VAR && a.ders(6).ad === 'Akış' && b.SAYI === 7 && !b.bitti({ ders: 6 }), 'yarış kapalıyken 6 ders (yarış sözü yok), açılınca yedincisi kalır'); }
// 5. bağlantılar ve sözlük
const G = lf('js/game.js'), S = lf('js/screens.js'), H = lf('index.html'), EN = lf('js/dil/en.js');
ok(/OGR = YARIS \|\| HABER \? window\.KuyuOgretim/.test(G) && /OGR = window\.KuyuGorunum && window\.KuyuGorunum\.yaris \? window\.KuyuOgretim/.test(S), 'anahtar kapalıyken (?yaris yok) öğretim modülü hiç kullanılmaz');
ok(H.includes('js/ogretim.js?v=') && lf('sw.js').includes("'js/ogretim.js'") && H.indexOf('js/ogretim.js') > H.indexOf('js/yaris.js'), 'sayfa ve servis çalışanı listesi');
ok(/if \(OGR && YARIS && \(!save\.yaris \|\| save\.yaris\.eski == null\)\) yarisKayit\(\)\.eski = ilerlemis\(\) \? 1 : 0;/.test(G) && /!\(save\(\)\.yaris && save\(\)\.yaris\.eski\)\) \{ home\(true\);/.test(S), 'açılışta kendiliğinden ders yalnız yeni oyuncuda');
for (const m of ['Kısa dersler yarışın kurallarını gösterir. Atlarsan dersler burada, Yarışma sekmesinde kalır.', 'Derslere başla', 'Atla, yarışa geç', 'Dersler {a}/{b}']) ok(S.includes("'" + m + "'") && EN.includes("'" + m + "'"), 'teklif metni iki dilde: ' + m);
const metin = []; OG.DERSLER.forEach(d => { metin.push(d.ad, d.kural); d.yazi.forEach(y => metin.push(y[2])); });
metin.push('Öğretim {a}/{b}', 'Öğretim bitti', 'Tamam!', 'Tırmanma yarışı açıldı.', 'Yarışa geç', 'Sıradaki: {ad}', 'Ranked: {n} maç sonra', 'Ranked: yakında', 'Devam et', 'Başla', 'Yeniden', 'Ana menü', 'Süren', 'Çıktın', 'Süre doldu');
for (const m of metin) ok(EN.includes("'" + m + "': "), 'sözlükte yok: ' + m);
// 6. değişmezlik: yarış kuyuları ve hazır kuyu verilmeyen Kapışma, önceki sürümle aynı (git yoksa atlanır)
try {
  const onceki = 'geri-donus-v0.99.111^{commit}', al = f => cp.execFileSync('git', ['show', onceki.replace('^{commit}', '') + ':' + f], { cwd: kok, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 26 });
  cp.execFileSync('git', ['rev-parse', '--verify', onceki], { cwd: kok, stdio: 'ignore' });
  const M = { exports: {} }; new Function('module', 'require', al('js/yaris.js'))(M, x => require(path.join(kok, 'js', x)));
  let ayni = true; for (let t = 1; t <= 60; t++) if (j(M.exports.kuyu(t)) !== j(YR.kuyu(t))) ayni = false; ok(ayni, 'yarış kuyuları (60 tohum) v0.99.111 ile aynı');
  const suzulsuz = k => k.replace(/\r\n/g, '\n').replace(/^ *K2_SUZUL_V: \d+,.*$/m, ''); // v0.99.130: yalnız süzülüş varsayılanı değişti (460 → 0)
  // v0.99.134: yarış kuyularının kendi sin/cos'u (TRIG) çıkarılınca kalanı aynı mı; davranış karşılaştırması tools/kayit-test.js'te
  const trigsiz = s => s.replace(/  \/\/ Yarış kuyularının sin ve cos'u[^]*?\n  \}\)\(\);\n/, '').replace(/  \/\/ Görev 106-B: def\.trig[^]*?var UP_TAN = .*\n\n/, '').replace(/  \/\/ M: hesap işlevleri.*\n/, '')
    .replace(/, (?:matOf\((?:s\.)?def\)|M)\)( \{|;|\))/g, ')$1').replace(/    if \(M === TRIG\) o\.\w+\.trig = TRIG;\n/g, '').replace('(o.cark.trig || Math).cos(', 'Math.cos(').replace('TRIG: TRIG, ', '').replace(/\bUP_TAN\b/g, 'Math.tan(CFG.UP_ANGLE * Math.PI / 180)')
    .replace(/var M = (?:matOf\(s\.def\)|o\.\w+\.trig \|\| Math), /g, 'var ').replace(/ *var M = matOf\(s\.def\);\n/g, '').replace(/\bM\.(sin|cos)\(/g, 'Math.$1(');
  ok(suzulsuz(al('js/engine.js')) === suzulsuz(trigsiz(lf('js/engine.js'))), 'motor v0.99.111 ile aynı (süzülüş varsayılanı ve yarış sin/cos\'u dışında)');
} catch (e) { atlanan++; console.log('atlandı: v0.99.111 karşılaştırması (git ya da etiket yok)'); }
console.log(bad ? bad + ' hata / ' + say : 'Tamam: öğretim yolu, ' + say + ' denetim' + (atlanan ? ', ' + atlanan + ' atlandı' : ''));
process.exit(bad ? 1 : 0);
