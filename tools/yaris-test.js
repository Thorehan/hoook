// Tırmanma yarışı testi (Görev 38, v0.99.110; docs/yaris.md): bağlantı kuralı, tohum belirlenimi, dizilim kuralları, her parçanın tek başına
// ve her komşulukla bitirilebilirliği (hatasız akış ve hatasız asılan bot), tarayıcı bağlantısı ve metinler. Ağ yok.   node tools/yaris-test.js
process.env.YARIS = '2';
const fs = require('fs'), path = require('path'), kok = path.join(__dirname, '..'), lf = f => fs.readFileSync(path.join(kok, f), 'utf8').replace(/\r\n/g, '\n');
let bad = 0, say = 0; const ok = (c, m) => { say++; if (!c) { bad++; console.log('HATA:', m); } };
const Y = require('../js/yaris.js'), K = require('../js/kapisma.js'), O = require('./yaris-olcum.js'), L = Y.PARCALAR;
// parça havuzu ve bağlantı kuralı
const adlar = L.map(p => p.ad);
ok(L.length >= 14 && new Set(adlar).size === L.length, 'havuz: en az 14 parça, adlar tekil');
ok(L.filter(p => p.tur === 'catal').length >= 4 && ['akis', 'beceri', 'hiz'].every(t => L.some(p => p.tur === t)), 'havuz: en az 4 çatal ve her türden parça');
ok(L.filter(p => p.tur === 'hiz').length <= 3, 'havuz: hız halkalı parça az');
for (const p of L) {
  ok(!Y.baglantiHata(p).length, p.ad + ': bağlantı kuralı ' + Y.baglantiHata(p).join('; '));
  ok(p.h >= 600 && p.h <= 1400 && [1, 2, 3].includes(p.zor), p.ad + ': boy 1–2 ekran, zor 1–3');
  ok((p.halka || []).every(h => !h[2] || ['sarkac', 'kor', 'hiz', 'yay'].includes(h[2])), p.ad + ': yalnız mevcut halka türleri');
  if (p.catal) { const kol = p.catal.kolay === 'sol' ? h => h[0] < 180 : h => h[0] > 180, ic = p.halka.filter(h => h[1] > p.catal.alt && h[1] < p.catal.ust);
    ok(ic.some(kol) && ic.some(h => !kol(h)), p.ad + ': çatalın iki yanında da halka var'); }
}
// tohum belirlenimi ve dizilim kuralları
const j = JSON.stringify;
ok(j(Y.kuyu(7)) === j(Y.kuyu(7)) && j(Y.kuyu(7)) !== j(Y.kuyu(8)), 'tohum: aynı tohum aynı kuyu, başka tohum başka kuyu');
let artan = 0;
for (let t = 1; t <= 200; t++) {
  const d = Y.dizilim(t), def = Y.kuyu(t), z = d.map(a => Y.bul(a).zor), boy = d.reduce((a, x) => a + Y.bul(x).h, 0);
  ok(d.every((a, i) => i === 0 || a !== d[i - 1]), t + ': aynı parça art arda yok');
  const c = d.map((a, i) => Y.bul(a).tur === 'catal' ? i : -1).filter(i => i >= 0); ok(c.every((x, i) => i === 0 || x - c[i - 1] > Y.AYAR.catalAra), t + ': iki çatal arasında en az ' + Y.AYAR.catalAra + ' parça');
  const hz = d.map((a, i) => Y.bul(a).tur === 'hiz' ? i : -1).filter(i => i >= 0); ok(hz.every((x, i) => i === 0 || x - hz[i - 1] > Y.AYAR.hizAra), t + ': iki hız parçası arasında en az ' + Y.AYAR.hizAra + ' parça');
  ok(d.every(a => d.filter(b => b === a).length <= Y.AYAR.enCokAyni), t + ': bir parça en çok ' + Y.AYAR.enCokAyni + ' kez');
  ok(boy >= Y.AYAR.hedefBoy && boy - Y.bul(d[d.length - 1]).h < Y.AYAR.hedefBoy, t + ': boy hedefe varınca biter');
  ok(def.bitisM > 0 && def.bitisY > Math.min(...def.rings.map(r => r[1])) && def.parcalar.length === d.length, t + ': bitiş son halkanın altında');
  const n = z.length, ilk = z.slice(0, n / 3 | 0), son = z.slice(n - (n / 3 | 0)), ort = a => a.reduce((x, y) => x + y, 0) / a.length; if (ort(son) > ort(ilk)) artan++;
}
ok(artan >= 190, 'dizilim: zorluk baştan sona artar (200 tohumdan ' + artan + ')');
// kuyunun motor tanımı
const d1 = Y.kuyu(3);
ok(d1.endless && d1.yaris && !d1.water && !d1.suTakip && d1.dusus === K.AYAR.tirman.dusus && K.parkur('tirman', 3).rings.length === d1.rings.length, 'tanım: sonsuz kuyu gibi, su yok, düşüş Kapışma Yarış\'ınki');
ok(K.MODLAR.indexOf('tirman') < 0 && ['yaris', 'su'].every(m => K.CARK_IKI.includes(m)), 'Kapışma modları ve çark değişmedi');
// yumuşak geri konma: düşen oyuncu yarışı bitirmez, son halkaya döner
{ const T = new K.Taraf('tirman', Y.kuyu(1, { parcalar: ['zikzak', 'zikzak'] })), s = T.s; s.rope = null; s.p.y = s.p.py = -600; T.son = { x: 110, y: -370, ref: null, hedef: 'ring' }; s.dusTop = -900;
  for (let i = 0; i < 400 && T.donus === 0 && !T.bitti; i++) T.adim(); ok(T.donus === 1 && !T.bitti && s.status === 'play' && s.rope && s.rope.y === -370, 'düşüş: ~1 sn sonra son halkaya döner, koşu sürer'); }
// her parça tek başına ve her komşulukla (önce A sonra B) bitirilebilir: hatasız iki bot
// v0.99.130 (süzülüş sınırı kalktı): tepkisi hep aynı olan bot bir çiftte aynı salınım anına kilitleniyor; orada tepkisi oynayan bot 5 koşunun 5'ini bitirmeli
const kilit = [], bit = def => { if (!O.kos(def, 'kusursuz', 1).won) return false; if (O.kos(def, 'hatasiz', 1).won) return true;
  kilit.push(def.parcalar.map(p => p.ad).join(' → ')); return [1, 2, 3, 4, 5].every(k => O.kos(def, 'degisken', k).won); };
for (const p of L) ok(bit(Y.kuyu(1, { parcalar: [p.ad] })), p.ad + ': tek başına bitirilir');
for (const a of L) for (const b of L) if (a !== b) ok(bit(Y.kuyu(1, { parcalar: [a.ad, b.ad] })), a.ad + ' → ' + b.ad + ': komşulukla bitirilir');
ok(kilit.join() === 'hiz-yan → merdiven', 'sabit tepkili botun kilitlendiği tek yer hiz-yan → merdiven: ' + (kilit.join(', ') || 'yok'));
// tarayıcı bağlantısı, anahtar ve metinler
const html = lf('index.html'), yer = f => html.indexOf('js/' + f + '.js?v=');
ok(yer('yaris-parca') > 0 && yer('yaris-parca') < yer('yaris') && yer('yaris') < yer('kapisma') && yer('kapisma-ag') < yer('kapisma'), 'index.html: parça, kuyu, kapışma sırası');
ok(['js/yaris-parca.js', 'js/yaris.js'].every(f => lf('sw.js').includes("'" + f + "'")), 'sw.js listesinde');
ok(/id="yarisSerit" hidden/.test(html) && /KuyuGorunum\.yaris/.test(lf('js/screens.js')), 'giriş yalnız anahtar açıkken görünür');
const g = lf('js/gorunum.js'); ok(/boy=\(\\d\{1,4\}\)/.test(lf('js/yaris.js')) && K.AYAR.tirman.enCok === 300 && Y.AYAR.enCok === 300, 'uzunluk ?boy= ile denenir; tek başına koşuda tavan 300 sn');
ok(/yaris=\(2\|0\)/.test(g) && /if \(yaris\) \{ hiz = true; kanca = true; \}/.test(g), 'anahtar: ?yaris=2 hız 2 ve kanca 2\'yi açar, ?yaris=0 kapatır');
const en = require('../js/dil/en.js'), S = (en.KuyuDilSozluk || en).en || en, oyun = lf('js/game.js');
const yeni = ['deneme: tırmanma yarışı', 'Tırmanma yarışı', 'Bitişe en kısa sürede var', 'En iyi süren: {s}', 'Düşersen son halkana dönersin', 'bitişe', 'bitişe {n} metre', 'Bitiş!', 'Çıktın', 'Süre doldu', 'Süren', 'yeni en iyi', 'En iyi süren', 'Yeniden', 'Çıkarsan koşu biter.', 'deneme', 'Başla'];
for (const m of yeni) ok(typeof lf('js/dil/en.js') === 'string' && lf('js/dil/en.js').includes("'" + m + "':"), 'İngilizcesi var: ' + m);
ok(/function yarisSonuc/.test(oyun) && /kap\.tek\) return/.test(oyun), 'oyun: tek başına sonuç kartı, rakip çizilmez');
console.log(bad ? bad + ' hata (' + say + ' denetim)' : 'Tamam: yarış, ' + say + ' denetim'); process.exit(bad ? 1 : 0);
