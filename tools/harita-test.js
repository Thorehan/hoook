// Hikâye haritası testi (v0.99.115, Görev 42): sayfanın gerçek betikleri küçük bir sahte sayfada (DOM yok, ağ yok) sırayla yüklenir.
// v0.99.112–114'te harita çizimi hataya düşüyor, anahtarı kapalı oyuncuda boş kalıyordu; Node testleri menüyü hiç açmadığı için görmemişti.
//   node tools/harita-test.js
// Denetlenen: her bağlantıda (?…) ve ilerlemede haritada 166 halka, sayaç dolu, "Yeni" işareti; "Sıradaki bölüm" gerçekten bölümü başlatır;
// öğretimde her dersten sonra sıradaki ders, 7'den sonra Yarışma; ders yarıda bırakılınca ana menü ve harita sağlam.
const fs = require('fs'), path = require('path'), vm = require('vm'), kok = process.env.KOK || path.join(__dirname, '..');
const html = fs.readFileSync(path.join(kok, 'index.html'), 'utf8');
const betikler = [...html.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]).filter(f => !/olcum\.js$/.test(f)), kaynak = {};
for (const f of betikler) kaynak[f] = new vm.Script(fs.readFileSync(path.join(kok, f), 'utf8'), { filename: f });
let bad = 0, say = 0; const ok = (c, m) => { say++; if (!c) { bad++; if (bad <= 25) console.log('HATA:', m); } };

function sayfa(arama, depo) {
  const kimlik = {}, idler = h => [...String(h).matchAll(/\sid="([^"]+)"/g)].map(m => m[1]), sabit = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1])), hatalar = [];
  let simdi = 1000, sira = 0; const zam = new Map(), kare = new Map();
  const bos = () => {}, cizer = new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : k === 'width' ? 10 : k === 'data' ? new Uint8ClampedArray(4) : cizer, apply: () => cizer, set: () => true });
  class El {
    constructor(id, tag) { this.id = id || ''; this.tagName = (tag || 'DIV').toUpperCase(); this._h = ''; this._t = ''; this.hidden = false; this.style = { setProperty: bos, removeProperty: bos, getPropertyValue: () => '' }; this.dataset = {}; this.children = []; this._c = {}; this._d = {}; this._a = {}; this._s = new Set();
      const s = this._s; this.classList = { add: (...a) => a.forEach(x => s.add(x)), remove: (...a) => a.forEach(x => s.delete(x)), contains: x => s.has(x), toggle: (x, v) => { if (v === undefined) v = !s.has(x); v ? s.add(x) : s.delete(x); return v; } };
      this.clientWidth = this.offsetWidth = 390; this.clientHeight = this.offsetHeight = 844; this.scrollTop = 0; this.scrollHeight = 2000; this.value = ''; this.width = 390; this.height = 844; this.parentElement = null; this.parentNode = null; }
    get innerHTML() { return this._h; } set innerHTML(v) { for (const i of idler(this._h)) { sabit.delete(i); delete kimlik[i]; } this._h = String(v); this._c = {}; for (const i of idler(this._h)) { sabit.add(i); delete kimlik[i]; } }
    get textContent() { return this._t; } set textContent(v) { this._t = String(v); }
    get className() { return [...this._s].join(' '); } set className(v) { this._s.clear(); String(v).split(/\s+/).forEach(x => x && this._s.add(x)); }
    get isConnected() { return true; }
    setAttribute(k, v) { this._a[k] = String(v); } getAttribute(k) { return k in this._a ? this._a[k] : null; } removeAttribute(k) { delete this._a[k]; } hasAttribute(k) { return k in this._a; }
    addEventListener(t, f) { (this._d[t] || (this._d[t] = [])).push(f); } removeEventListener(t, f) { this._d[t] = (this._d[t] || []).filter(x => x !== f); }
    querySelector(s) { return /^[a-z0-9]+$/i.test(s) || /^\.[\w-]+$/.test(s) && !this._h ? this._c[s] || (this._c[s] = new El('', /^\./.test(s) ? 'div' : s)) : null; } querySelectorAll() { return []; }
    closest() { return null; } contains() { return true; } matches() { return false; }
    appendChild(x) { this.children.push(x); if (x) { x.parentElement = this; if (x.id) kimlik[x.id] = x; } return x; } insertBefore(x) { return this.appendChild(x); } append() {} prepend() {} insertAdjacentHTML(y, h) { this._h += h; for (const i of idler(h)) sabit.add(i); } insertAdjacentElement() {} removeChild(x) { return x; } remove() {} replaceWith() {} cloneNode() { return new El('', this.tagName); }
    focus() {} blur() {} select() {} scrollTo(o) { if (o && o.top != null) this.scrollTop = o.top; } scrollIntoView() {} setPointerCapture() {} releasePointerCapture() {} getBoundingClientRect() { return { left: 0, top: 0, right: 390, bottom: 844, width: 390, height: 844, x: 0, y: 0 }; }
    getContext() { return cizer; } toDataURL() { return ''; } decode() { return Promise.resolve(); } getTotalLength() { return 1; } getPointAtLength() { return { x: 0, y: 0 }; }
    animate() { const a = { cancel: bos, finish: bos, finished: Promise.resolve() }; return a; } getAnimations() { return []; }
    click() { const e = olay(this); if (this.onclick) this.onclick(e); (this._d.click || []).forEach(f => f.call(this, e)); }
  }
  const olay = t => ({ target: t, currentTarget: t, preventDefault: bos, stopPropagation: bos, clientX: 100, clientY: 400, pointerId: 1, button: 0 });
  const bul = id => { if (kimlik[id]) return kimlik[id]; return sabit.has(id) ? kimlik[id] = new El(id) : null; };
  const doc = new El('', 'html'); Object.assign(doc, { documentElement: new El('', 'html'), body: new El('', 'body'), head: new El('', 'head'), hidden: false, readyState: 'complete', title: '', cookie: '', visibilityState: 'visible', activeElement: null, fonts: { ready: Promise.resolve(), load: () => Promise.resolve([]), check: () => true },
    getElementById: bul, createElement: t => new El('', t), createElementNS: (n, t) => new El('', t), createTextNode: () => new El(), createDocumentFragment: () => new El(), write: bos, currentScript: null });
  const ls = d => ({ getItem: k => k in d ? d[k] : null, setItem: (k, v) => { d[k] = String(v); }, removeItem: k => { delete d[k]; }, key: i => Object.keys(d)[i], get length() { return Object.keys(d).length; } });
  const W = { document: doc, localStorage: ls(depo), sessionStorage: ls({}), location: { search: arama, hash: '', href: 'http://localhost/' + arama, origin: 'http://localhost', pathname: '/', host: 'localhost', hostname: 'localhost', protocol: 'http:', reload: bos, replace: bos },
    history: { pushState: bos, replaceState: bos, back: bos, state: null, length: 1 }, navigator: { userAgent: 'test', language: 'tr-TR', languages: ['tr-TR'], vibrate: bos, onLine: false, maxTouchPoints: 5, platform: 'test' }, screen: { width: 390, height: 844 },
    innerWidth: 390, innerHeight: 844, devicePixelRatio: 1, performance: { now: () => simdi, mark: bos, measure: bos }, matchMedia: () => ({ matches: false, addEventListener: bos, addListener: bos }), getComputedStyle: () => ({ getPropertyValue: () => '', display: 'block' }),
    requestAnimationFrame: f => { kare.set(++sira, f); return sira; }, cancelAnimationFrame: i => kare.delete(i), setTimeout: (f, ms, ...a) => { zam.set(++sira, { t: simdi + (ms || 0), f: () => f(...a) }); return sira; }, clearTimeout: i => zam.delete(i), setInterval: () => ++sira, clearInterval: bos,
    Image: class extends El {}, Path2D: class { constructor() { return cizer; } }, fetch: () => Promise.reject(new Error('ağ yok')), WebSocket: undefined, addEventListener: bos, removeEventListener: bos, dispatchEvent: bos, scrollTo: bos, alert: bos, open: bos, URL, URLSearchParams, TextEncoder, TextDecoder,
    btoa: s => Buffer.from(s, 'binary').toString('base64'), atob: s => Buffer.from(s, 'base64').toString('binary'), crypto: { getRandomValues: a => a.fill(7), randomUUID: () => 'test' }, console: { log: bos, warn: bos, info: bos, error: (...a) => hatalar.push(a.map(x => x && x.message || x).join(' ')) }, ResizeObserver: class { observe() {} disconnect() {} }, IntersectionObserver: class { observe() {} disconnect() {} } };
  W.window = W.self = W.top = W.parent = W.globalThis = W; vm.createContext(W);
  for (const f of betikler) kaynak[f].runInContext(W);
  const kos = ms => { const son = simdi + ms; while (simdi < son) { simdi += 16; for (const [i, z] of [...zam]) if (z.t <= simdi && zam.has(i)) { zam.delete(i); z.f(); } const k = [...kare]; kare.clear(); k.forEach(x => x[1](simdi)); } };
  return { W, bul, kos, hatalar, G: W.KuyuGame, S: W.KuyuScreens, gorunen: () => [...html.matchAll(/<(?:section|div)[^>]*class="ekran[^"]*"[^>]*id="([^"]+)"/g)].map(m => m[1]).filter(i => !bul(i).hidden) };
}
const ilerle = (s, p) => { s.best = {}; for (let i = 1; i <= p; i++) s.best[i] = { done: true, ff: i % 3, time: 20, perfect: i % 2 === 0, flow: i % 3 === 0 }; };
const halka = P => (P.bul('hrDuvar').innerHTML.match(/class="hr-halka/g) || []).length;
function harita(P, ad) {
  const s = P.G.save(), d = P.bul('hrDuvar'), t = P.bul('hrToplamSayi');
  ok(halka(P) === P.G.bolumSayi && P.G.bolumSayi >= 166, ad + ': haritada ' + P.G.bolumSayi + ' halka olmalı (' + halka(P) + ')');
  ok(/^\d+\/[1-9]\d*$/.test(t.textContent), ad + ': yıldız sayacı dolu (' + t.textContent + ')');
  ok(!P.hatalar.some(h => h.includes('haritası çizilemedi')), ad + ': çizim hatası yok (' + P.hatalar[0] + ')');
  return { s, d };
}
// 1. harita ve sıradaki bölüm: bütün bağlantılar × ilerleme. Eski kayıt: önce ?hiz=2 ile oynanmış, sonra ?yaris=2
const YOL = ['', '?kanca=2', '?hiz=2', '?yaris=2', '?yaris=2&ogretim=0', '?yaris=2&ogretim=1', '?yaris=2&ranked=1', '?cila=1'], P0 = [0, 1, 4, 9, 18, 35, 82, 83, 120, 165];
for (const yol of YOL) {
  const P = sayfa(yol, {}), s = P.G.save(); let isaret = 0; P.kos(200);
  for (const kademe of ['yeni', 'hepsi']) for (const p of P0) { const ad = (yol || 'anahtarsız') + ' · ' + kademe + ' · ' + p + ' bölüm geçilmiş';
    s.kademe = kademe; ilerle(s, p); P.bul('hrDuvar').innerHTML = ''; P.bul('hrToplamSayi').textContent = '0/0';
    try { P.S.levels(); } catch (e) { ok(false, ad + ': harita açılırken hata: ' + e.message); }
    harita(P, ad); if (/class="ogr-isaret/.test(P.bul('hrDuvar').innerHTML)) isaret++; ok(P.gorunen().join() === 'ekHarita', ad + ': açık ekran harita (' + P.gorunen() + ')');
  }
  // 69'dan sonra öğretici bölüm yok: P0'ın ilk altısı × iki kademe
  ok(isaret === 12, (yol || 'anahtarsız') + ': öğretici bölümü kalan her ilerlemede "Yeni" işareti var (' + isaret + ')');
  for (const p of [1, 4, 18, 83, 120]) { const ad = (yol || 'anahtarsız') + ' · sıradaki bölüm ' + (p + 1); ilerle(s, p); P.bul('hrDuvar').innerHTML = ''; P.bul('hrToplamSayi').textContent = '0/0';
    try { P.S.ileri(p, p + 1); harita(P, ad); P.kos(2600); } catch (e) { ok(false, ad + ': hata: ' + e.message); }
    ok(!P.bul('oyunEkrani').hidden && P.bul('baslik').textContent.startsWith((p + 1) + '.'), ad + ' kendiliğinden başlar ("' + P.bul('baslik').textContent + '")'); }
}
{ const depo = {}, a = sayfa('?hiz=2', depo); ilerle(a.G.save(), 30); a.G.persist(); const b = sayfa('?yaris=2', depo); ok(Object.keys(b.G.save().best).length === 30, 'hız 2 kaydı ?yaris=2\'de sürer'); b.S.levels(); harita(b, '?hiz=2 kaydı → ?yaris=2');
  const c = sayfa('', depo); c.S.levels(); harita(c, 'anahtar cihazda kalmışken sorgusuz açılış'); const d = sayfa('?yaris=0&hiz=0&kanca=0', depo); ok(!d.W.KuyuGorunum.kanca, 'anahtarlar kapanır'); d.S.levels(); harita(d, 'anahtarlar kapatıldıktan sonra'); }
// 2. öğretim: her dersten sonraki ekran
{ const P = sayfa('?yaris=2&ogretim=1', {}), K = P.W.KuyuKapisma, OG = P.W.KuyuOgretim, s = P.G.save(); let mac = null; const asil = K.Mac.prototype.adim; K.Mac.prototype.adim = function () { mac = this; return asil.apply(this, arguments); };
  P.kos(200); P.G.yarisDers();
  for (let n = 1; n <= OG.SAYI; n++) { const ad = n + '. ders'; mac = null; P.bul('kart').innerHTML = ''; P.kos(5000); ok(mac && mac.oy.s.def.ogretim === n, ad + ' açık (' + (mac && mac.oy.s.def.ogretim) + ')'); if (!mac) break;
    ok(!P.bul('oyunEkrani').hidden, ad + ': oyun ekranında');
    const q = mac.oy.s, d = q.def; q.rope = null; q.p.y = q.p.py = d.bitisY - 60; P.kos(4000);
    ok(/id="sonrakiBtn"/.test(P.bul('kart').innerHTML) && (s.yaris.ders | 0) === n, ad + ': bitti, ilerleme yazıldı (' + (s.yaris && s.yaris.ders) + ')'); if (!P.bul('sonrakiBtn')) break;
    if (n === 3) { P.bul('menuDonBtn').click(); P.kos(300); ok(P.gorunen().join() === 'ekAna', 'ders sonrası Ana menü (' + P.gorunen() + ')'); P.S.levels(); harita(P, 'öğretim yarıdayken harita'); P.G.yarisDers(); }
    else P.bul('sonrakiBtn').click(); }
  P.kos(300); ok(P.gorunen().join() === 'ekYarisma', '7. dersten sonra Yarışma sekmesi (' + P.gorunen() + ')'); P.S.levels(); harita(P, 'öğretim bittikten sonra harita'); }
// 3. yedek: harita bir gün yine çizilemezse boş duvar kalmaz
{ const P = sayfa('', {}), s = P.G.save(), asil = P.G.yildizHtml; P.kos(200); ilerle(s, 4); P.G.yildizHtml = () => { throw new Error('deneme'); };
  P.S.ileri(4, 5); P.kos(100); ok(!P.bul('oyunEkrani').hidden && P.bul('baslik').textContent.startsWith('5.'), 'çizim hatasında sıradaki bölüm yine başlar'); P.G.yildizHtml = asil; }
console.log(bad ? bad + ' hata / ' + say : 'Tamam: Hikâye haritası, ' + say + ' denetim'); process.exit(bad ? 1 : 0);
