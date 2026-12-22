// v0.99.137 (Fable Görev 61): Fener ışığı öntanımlı görünüş; ?cila=0 bir önceki görünüşü açar ve cihazda kalır. js/gorunum.js sahte sayfada koşar.
const fs = require('fs'), path = require('path');
const oku = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), kod = oku('js/gorunum.js');
let bad = 0, say = 0; const ok = (c, m) => { say++; if (!c) { bad++; console.log('HATA: ' + m); } };
const ac = (ara, kasa0, kapali, ot0) => { const kasa = Object.assign({}, kasa0), ot = Object.assign({}, ot0), sinif = new Set(), yazi = [], w = {};
  const depo = (o, k) => ({ getItem: a => { if (k) throw new Error('kapalı'); return a in o ? o[a] : null; }, setItem: (a, v) => { if (k) throw new Error('kapalı'); o[a] = String(v); }, removeItem: a => { if (k) throw new Error('kapalı'); delete o[a]; } });
  const d = { documentElement: { classList: { add: x => sinif.add(x), remove: x => sinif.delete(x) } }, write: x => yazi.push(x), head: { appendChild() {} }, createElement: () => ({}), currentScript: { src: 'js/gorunum.js?v=1.2.3' } };
  new Function('window', 'location', 'localStorage', 'sessionStorage', 'document', kod)(w, { search: ara }, depo(kasa, kapali), depo(ot, kapali), d);
  return { g: w.KuyuGorunum, kasa, sinif, yazi, w, d }; };
const fener = (r, m) => ok(r.g.cila === true && r.sinif.has('cila') && r.yazi.length === 1 && r.yazi[0].includes('css/cila.css?v=1.2.3"'), m + ': Fener');
const eski = (r, m) => ok(r.g.cila === false && !r.sinif.has('cila') && !r.yazi.length, m + ': bir önceki görünüş, cila.css yüklenmez');

fener(ac('', {}), 'hiç yazmamış cihaz'); ok(!('hoook.cila' in ac('', {}).kasa), 'sorgusuz açılış iz bırakmaz');
fener(ac('', { 'hoook.cila': '1' }), 'önceden ?cila=1 yazmış cihaz');
let r = ac('?cila=0', {}); eski(r, '?cila=0'); eski(ac('', r.kasa), 'sonraki sorgusuz açılış'); eski(ac('?bolum=3', r.kasa), 'başka sorguyla');
r = ac('?bolum=3&cila=1', r.kasa); fener(r, '?cila=1 geri döner'); fener(ac('', r.kasa), 've kalır');
eski(ac('?cila=0', { 'hoook.cila': '1' }), '?cila=0, önceden 1 yazmış cihaz'); fener(ac('?cila=01', {}), 'tanınmayan değer yok sayılır');
fener(ac('', {}, true), 'depo kapalı'); eski(ac('?cila=0', {}, true), 'depo kapalı, ?cila=0');
eski(ac('?eski=1', {}), '?eski=1'); eski(ac('?eski=1&cila=1', {}), '?eski=1&cila=1');
// oynanış denemeleri görünüşle birlikte açılmaz
for (const a of ['', '?cila=0', '?cila=1']) { const g = ac(a, {}).g; ok(!g.kanca && !g.hiz && !g.yaris && g.suzul == null, (a || 'sorgusuz') + ': kanca 2, hız 2, yarış ve süzülme kapalı'); }
// cila.css alınamazsa yarım görünüş kalmaz
{ const f = ac('', {}), m = /onerror="([^"]+)"/.exec(f.yazi[0]); ok(m, 'bağlantıda hata yolu var'); new Function('KuyuGorunum', 'document', m[1])(f.g, f.d); ok(f.g.cila === false && !f.sinif.has('cila'), 'cila.css alınamayınca bir önceki görünüş'); }
// ayrıştırıcı: gorunum.js oyundan önce; önbellek listesinde
{ const h = oku('index.html'); ok(h.indexOf('js/gorunum.js') > h.indexOf('css/arayuz.css') && h.indexOf('js/gorunum.js') < h.indexOf('js/engine.js'), 'gorunum.js stillerden sonra, oyundan önce'); ok(oku('sw.js').includes("'css/cila.css'"), 'cila.css internetsiz açılış listesinde'); }
console.log(bad ? bad + ' hata / ' + say : 'Tamam: Fener ışığı öntanımlı, ' + say + ' denetim'); process.exit(bad ? 1 : 0);
