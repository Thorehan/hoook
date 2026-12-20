// Hız 2 bölüm örtüsü testi (Görev 37, v0.99.109; docs/uyarlama.md): örtü yalnız hız 2 açıkken, yalnız ateşböceği yeri ve akış hedefi. Ağ yok.
//   node tools/uyarlama-test.js
for (const k of ['KANCA', 'HIZ', 'H2', 'UYARLAMA', 'FFYER', 'PILOT']) delete process.env[k];
const fs = require('fs'), path = require('path'), cp = require('child_process'), kok = path.join(__dirname, '..');
const lf = f => fs.readFileSync(path.join(kok, f), 'utf8').replace(/\r\n/g, '\n');
let bad = 0, say = 0; const ok = (c, m) => { say++; if (!c) { bad++; console.log('HATA:', m); } };
const U = require('../js/uyarlama.js'), T = require('../js/bolumler.js');
const uret = env => JSON.parse(cp.execFileSync(process.execPath, ['-e', "const G=require('./js/gen.js'),o={};for(let n=1;n<=166;n++)o[n]=n>83?G.createKisaIkinci(n-83):G.createKisa(n);process.stdout.write(JSON.stringify(o))"], { cwd: kok, env: Object.assign({}, process.env, env), maxBuffer: 1e9 }).toString());
const j = JSON.stringify, kapali = uret({}), kanca = uret({ KANCA: '2' }), hiz = uret({ HIZ: '2' }), ortusuz = uret({ HIZ: '2', UYARLAMA: '0' }), degisen = new Set([...Object.keys(U.FF), ...Object.keys(U.ESIK)]);
ok(j(uret({ UYARLAMA: '0' })) === j(kapali), 'kapalıyken örtü hiçbir şeyi değiştirmez'); ok(j(ortusuz) === j(kanca), 'UYARLAMA=0: hız 2 yerleşimi Kanca 2 ile aynı');
const ff = d => d.rings.filter(r => r[2] === 'ff').map(r => r[0] + ',' + r[1]), yer = d => j(d.rings.map(r => [r[0], r[1]]));
for (let n = 1; n <= 166; n++) {
  const a = kanca[n], b = hiz[n]; if (!degisen.has(String(n))) { ok(j(a) === j(b), n + ': örtüde yokken aynı'); continue; }
  ok(yer(a) === yer(b) && j([a.rects, a.start, a.goal, a.fireflies, a.route, a.par, a.boxes]) === j([b.rects, b.start, b.goal, b.fireflies, b.route, b.par, b.boxes]), n + ': halka yerleri, duvar, kova, zincir, atış hakkı aynı');
  ok(ff(a).length === ff(b).length, n + ': ateşböceği sayısı aynı'); ok(b.flow === (U.ESIK[n] ? U.ESIK[n].flow : a.flow) && b.flow <= a.flow, n + ': akış hedefi yalnız örtüdeki, yükselmez');
  for (const [ex, ey, nx, ny] of U.FF[n] || []) {
    ok(ff(a).includes(ex + ',' + ey) && !ff(b).includes(ex + ',' + ey) && ff(b).includes(nx + ',' + ny) && !ff(a).includes(nx + ',' + ny), n + ': ateşböceği taşındı'); ok(Math.abs(ey - ny) <= 320, n + ': aynı ekranda');
    const once = (a.ffEskiYer || {})[ex + ',' + ey] || [ex, ey]; ok(j(b.ffEskiYer[nx + ',' + ny]) === j(once) && !b.ffEskiYer[ex + ',' + ey], n + ': altın kimliği ilk yerinde kalır');
  }
  ok(j(a.ffIlk || a.rings.filter(r => r[2] === 'ff')) === j(b.ffIlk || b.rings.filter(r => r[2] === 'ff')), n + ': kraliçe seçimi aynı halkalardan');
  const k = n > 83 ? n - 83 : n; if (k >= 19 && (k - 19) % 4 === 0) { const ilk = a.ffIlk || a.rings.filter(r => r[2] === 'ff'), NOT = require('../js/notlar.js'), nh = a.not && !a.ikinci ? NOT.halka(Object.assign({}, a, { rings: ilk })) : null, ay = ilk.filter(r => !(nh && r[0] === nh[0] && r[1] === nh[1])), dal = ay.filter(r => r[3] === 'dal');
    const sec = (dal.length ? dal : ay).slice().sort((p, q) => Math.abs(q[0] - 180) - Math.abs(p[0] - 180) || p[1] - q[1])[0]; ok(!sec || ff(a).includes(sec[0] + ',' + sec[1]) === ff(b).includes(sec[0] + ',' + sec[1]), n + ': kraliçe yerinde'); }
}
ok(T.FF_YER_ACIK && Object.keys(U.FF).length > 0, 'örtü dolu');
// tarayıcı bağlantısı ve metinler
const html = lf('index.html'), yeri = f => html.indexOf('js/' + f + '.js?v='); ok(yeri('uyarlama') > 0 && yeri('uyarlama') < yeri('gen') && yeri('engine') < yeri('gen'), 'index.html: örtü üreticiden önce yüklenir'); ok(lf('sw.js').includes("'js/uyarlama.js'"), 'sw.js listesinde');
const vm = require('vm'), yukle = (g, dil) => { const w = { KuyuGorunum: g }; w.localStorage = { getItem: k => k === 'kuyu.dil' ? dil : null, setItem() {} }; w.window = w; vm.createContext(w); for (const f of ['js/dil/en.js', 'js/dil.js', 'js/bolumler.js']) vm.runInContext(lf(f), w); return w; };
const H = yukle({ kanca: true, hiz: true }, 'tr'), HE = yukle({ kanca: true, hiz: true }, 'en'), K = yukle({ kanca: true, hiz: false }, 'tr'), O = yukle({ kanca: false, hiz: false }, 'tr'), M = H.KuyuDil.K2_METIN, S = HE.KuyuDilSozluk.en, ek = Object.keys(M).filter(e => !(e in K.KuyuDil.K2_METIN)), kaynak = lf('js/bolumler.js');
ok(ek.length === 3 && O.KuyuDil.K2_METIN === null, 'metin: hız 2 üç metni ekler, kapalıyken liste yok');
for (const e of ek) { const y = M[e]; ok(kaynak.includes(e), 'metin: kaynakta var: ' + e); ok(S[e] && S[y] && S[y] !== S[e], 'metin: İngilizcesi var: ' + y); ok(H.KuyuDil.T(e) === y && HE.KuyuDil.T(e) === S[y] && K.KuyuDil.T(e) === e && O.KuyuDil.T(e) === e, 'metin: yalnız hız 2 açıkken: ' + e); }
console.log(bad ? bad + ' hata (' + say + ' denetim)' : 'Tamam: uyarlama, ' + say + ' denetim'); process.exit(bad ? 1 : 0);
