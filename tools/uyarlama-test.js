// Hız 2 bölüm örtüsü testi (Görev 37, v0.99.109; Görev 44, v0.99.117; docs/uyarlama.md): örtü yalnız hız 2 açıkken, yalnız ateşböceği ve zincir yeri, akış hedefi, 11. bölümün tarifi. Ağ yok.
//   node tools/uyarlama-test.js
for (const k of ['KANCA', 'HIZ', 'H2', 'UYARLAMA', 'FFYER', 'PILOT']) delete process.env[k];
const fs = require('fs'), path = require('path'), cp = require('child_process'), kok = path.join(__dirname, '..');
const lf = f => fs.readFileSync(path.join(kok, f), 'utf8').replace(/\r\n/g, '\n');
let bad = 0, say = 0; const ok = (c, m) => { say++; if (!c) { bad++; console.log('HATA:', m); } };
const U = require('../js/uyarlama.js'), T = require('../js/bolumler.js');
const uret = env => JSON.parse(cp.execFileSync(process.execPath, ['-e', "const G=require('./js/gen.js'),o={};for(let n=1;n<=166;n++)o[n]=n>83?G.createKisaIkinci(n-83):G.createKisa(n);process.stdout.write(JSON.stringify(o))"], { cwd: kok, env: Object.assign({}, process.env, env), maxBuffer: 1e9 }).toString());
const j = JSON.stringify, kapali = uret({}), kanca = uret({ KANCA: '2' }), hiz = uret({ HIZ: '2' }), ortusuz = uret({ HIZ: '2', UYARLAMA: '0' }), degisen = new Set([...Object.keys(U.FF), ...Object.keys(U.ESIK), ...Object.keys(U.ZINCIR)]);
ok(j(uret({ UYARLAMA: '0' })) === j(kapali), 'kapalıyken örtü hiçbir şeyi değiştirmez'); ok(j(ortusuz) === j(kanca), 'UYARLAMA=0: hız 2 yerleşimi Kanca 2 ile aynı');
const ff = d => d.rings.filter(r => r[2] === 'ff').map(r => r[0] + ',' + r[1]), yer = d => j(d.rings.map(r => [r[0], r[1]]));
for (let n = 1; n <= 166; n++) {
  const a = kanca[n], b = hiz[n]; if (U.TARIF[n]) continue; // aşağıda ayrı
  if (!degisen.has(String(n))) { ok(j(U.AD[n] ? Object.assign({}, a, { name: b.name }) : a) === j(b), n + ': örtüde yokken aynı'); continue; }
  ok(yer(a) === yer(b) && j([a.rects, a.start, a.goal, a.route, a.par, a.boxes]) === j([b.rects, b.start, b.goal, b.route, b.par, b.boxes]), n + ': halka yerleri, duvar, kova, atış hakkı aynı');
  { const Z = U.ZINCIR[n] || [], bek = a.fireflies.map(f => { const z = Z.find(e => e[0] === f[0] && e[1] === f[1]); return z ? [z[2], z[3], f[2]] : [f[0], f[1], f[2]]; }), s3 = L => j(L.map(f => f.slice(0, 3)).sort((p, q) => p[2] - q[2] || q[1] - p[1])); // zincir: yalnız örtüdeki halka taşınır, her zincir üç halka ve sıra aşağıdan yukarı
    ok(s3(bek) === s3(b.fireflies), n + ': zincir yalnız örtüdeki kadar'); for (const e of Z) { ok(a.fireflies.some(f => f[0] === e[0] && f[1] === e[1]), n + ': zincir halkası kaynakta'); ok(b.rings.some(r => r.length === 2 && r[0] === e[2] && r[1] === e[3]), n + ': zincir düz halkada'); }
    for (const z of new Set(b.fireflies.map(f => f[2]))) { const L = b.fireflies.filter(f => f[2] === z); ok(L.length === 3 && L.every((f, i) => f[3] === i + 1 && (!i || f[1] < L[i - 1][1] - 90)), n + ': zincir ' + z + ' üç halka, sıralı'); } }
  ok(ff(a).length === ff(b).length, n + ': ateşböceği sayısı aynı'); ok(b.flow === (U.ESIK[n] ? U.ESIK[n].flow : a.flow) && b.flow <= a.flow, n + ': akış hedefi yalnız örtüdeki, yükselmez');
  for (const [ex, ey, nx, ny] of U.FF[n] || []) {
    ok(ff(a).includes(ex + ',' + ey) && !ff(b).includes(ex + ',' + ey) && ff(b).includes(nx + ',' + ny) && !ff(a).includes(nx + ',' + ny), n + ': ateşböceği taşındı'); ok(Math.abs(ey - ny) <= (n === 72 ? 760 : 320), n + ': aynı ekranda (72: makaranın üstünden atladığı aranın dışına)');
    const once = (a.ffEskiYer || {})[ex + ',' + ey] || [ex, ey]; ok(j(b.ffEskiYer[nx + ',' + ny]) === j(once) && !b.ffEskiYer[ex + ',' + ey], n + ': altın kimliği ilk yerinde kalır');
  }
  ok(j(a.ffIlk || a.rings.filter(r => r[2] === 'ff')) === j(b.ffIlk || b.rings.filter(r => r[2] === 'ff')), n + ': kraliçe seçimi aynı halkalardan');
  const k = n > 83 ? n - 83 : n; if (k >= 19 && (k - 19) % 4 === 0) { const ilk = a.ffIlk || a.rings.filter(r => r[2] === 'ff'), NOT = require('../js/notlar.js'), nh = a.not && !a.ikinci ? NOT.halka(Object.assign({}, a, { rings: ilk })) : null, ay = ilk.filter(r => !(nh && r[0] === nh[0] && r[1] === nh[1])), dal = ay.filter(r => r[3] === 'dal');
    const sec = (dal.length ? dal : ay).slice().sort((p, q) => Math.abs(q[0] - 180) - Math.abs(p[0] - 180) || p[1] - q[1])[0], tas = sec && (U.FF[n] || []).find(e => e[0] === sec[0] && e[1] === sec[1]); // kraliçe ya yerinde ya da örtünün taşıdığı halkada (game.js → kraliceKur ffEskiYer'den bulur)
    ok(!sec || (tas ? ff(b).includes(tas[2] + ',' + tas[3]) && j(b.ffEskiYer[tas[2] + ',' + tas[3]]) === j([sec[0], sec[1]]) : ff(a).includes(sec[0] + ',' + sec[1]) === ff(b).includes(sec[0] + ',' + sec[1])), n + ': kraliçe bulunur'); }
}
// 11. bölüm: hız 2'de yeniden yazılır; kapalıyken ve yalnız Kanca 2 ile eskisi
{ const a = kanca[11], b = hiz[11], O = require('../js/ogretim.js').DERSLER, tum = O.map(d => d.kural).concat(...O.map(d => (d.yazi || []).map(y => y[2])));
  ok(kapali[11].name === 'Çekilirken Bırak' && a.name === 'Çekilirken Bırak' && ortusuz[11].name === 'Çekilirken Bırak' && b.name === 'Üç TAM', '11: ad yalnız hız 2 açıkken');
  ok(b.par === a.par && b.flow === a.flow && ff(b).length === ff(a).length && !b.rings.some(r => r[2] === 'hiz'), '11: atış hakkı, akış hedefi ve ateşböceği sayısı aynı, hız halkası yok');
  ok(b.yazilar.length === 3 && b.yazilar.map(y => y.m).concat(b.hint).every(m => tum.includes(m)), '11: metinler öğretim yolunun 5. ve 6. dersiyle aynı');
  process.env.HIZ = '2'; const kod = "const Y=require('./tools/yildiz-olcum.js'),G=require('./js/gen.js'),d=G.createKisa(11);let u=0,k=0,n=0;for(let i=1;i<=6;i++){const s=Y.kosu(d,'akis',0,Y.rng(i*977+5),true,55);if(s.status==='won')n++;u+=s.h2Say.seri;k+=s.h2Say.akis}console.log(JSON.stringify([n,u,k]))";
  const [n, u, k] = JSON.parse(cp.execFileSync(process.execPath, ['-e', kod], { cwd: kok, env: process.env }).toString()); delete process.env.HIZ;
  ok(n === 6 && u >= 9 && k >= 12, `11: usta her koşuda üç TAM ve akış fırlatması yaşar (${n}/6, ${u}, ${k})`); }
for (const [h, ad] of [['2', 'Üç TAM'], ['', 'Çekilirken Bırak']]) { // v0.99.118: 94 hız 2'de 11 ile aynı ad, yalnız ad değişir
  const [n, y] = JSON.parse(cp.execFileSync(process.execPath, ['-e', "const G=require('./js/gen.js'),U=require('./js/uyarlama.js'),d=G.createKisaIkinci(11),n=d.name;delete U.AD[94];const e=G.createKisaIkinci(11);delete d.name;delete e.name;console.log(JSON.stringify([n,JSON.stringify(d)===JSON.stringify(e)]))"], { cwd: kok, env: Object.assign({}, process.env, { HIZ: h }) }).toString());
  ok(n === ad && y, '94: ad (hız ' + (h || 'kapalı') + ') ' + n); }
ok(T.FF_YER_ACIK && Object.keys(U.FF).length > 0, 'örtü dolu');
// tarayıcı bağlantısı ve metinler
const html = lf('index.html'), yeri = f => html.indexOf('js/' + f + '.js?v='); ok(yeri('uyarlama') > 0 && yeri('uyarlama') < yeri('gen') && yeri('engine') < yeri('gen'), 'index.html: örtü üreticiden önce yüklenir'); ok(lf('sw.js').includes("'js/uyarlama.js'"), 'sw.js listesinde');
const vm = require('vm'), yukle = (g, dil) => { const w = { KuyuGorunum: g }; w.localStorage = { getItem: k => k === 'kuyu.dil' ? dil : null, setItem() {} }; w.window = w; vm.createContext(w); for (const f of ['js/dil/en.js', 'js/dil.js', 'js/bolumler.js']) vm.runInContext(lf(f), w); return w; };
for (const m of [U.TARIF[11].ad, U.TARIF[11].ipucu].concat(U.TARIF[11].bolmeler[0].yazilar.map(y => y[1]))) ok(yukle({ kanca: true, hiz: true }, 'en').KuyuDil.T(m) !== m, 'metin: 11 İngilizcesi var: ' + m);
const H = yukle({ kanca: true, hiz: true }, 'tr'), HE = yukle({ kanca: true, hiz: true }, 'en'), K = yukle({ kanca: true, hiz: false }, 'tr'), O = yukle({ kanca: false, hiz: false }, 'tr'), M = H.KuyuDil.K2_METIN, S = HE.KuyuDilSozluk.en, ek = Object.keys(M).filter(e => !(e in K.KuyuDil.K2_METIN)), kaynak = lf('js/bolumler.js') + lf('js/game.js');
ok(ek.length === 4 && O.KuyuDil.K2_METIN === null, 'metin: hız 2 dört metni ekler, kapalıyken liste yok');
for (const e of ek) { const y = M[e]; ok(kaynak.includes(e), 'metin: kaynakta var: ' + e); ok(S[e] && S[y] && S[y] !== S[e], 'metin: İngilizcesi var: ' + y); ok(H.KuyuDil.T(e) === y && HE.KuyuDil.T(e) === S[y] && K.KuyuDil.T(e) === e && O.KuyuDil.T(e) === e, 'metin: yalnız hız 2 açıkken: ' + e); }
console.log(bad ? bad + ' hata (' + say + ' denetim)' : 'Tamam: uyarlama, ' + say + ' denetim'); process.exit(bad ? 1 : 0);
