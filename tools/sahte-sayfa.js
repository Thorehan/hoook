// Sahte sayfa (v0.99.118'de tools/harita-test.js'ten ayrıldı): sayfanın gerçek betiklerini DOM ve ağ olmadan yükler.
// Kullanan: tools/harita-test.js, tools/odul-test.js. require('./sahte-sayfa.js')(depo kökü) → sayfa(arama, depo, atla)
const fs = require('fs'), path = require('path'), vm = require('vm');
module.exports = function (kok) {
const html = fs.readFileSync(path.join(kok, 'index.html'), 'utf8');
const betikler = [...html.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]).filter(f => !/olcum\.js$/.test(f)), kaynak = {};
for (const f of betikler) kaynak[f] = new vm.Script(fs.readFileSync(path.join(kok, f), 'utf8'), { filename: f });

// arama: '?…', depo: localStorage içeriği, atla: yüklenmeyecek betikler
function sayfa(arama, depo, atla) {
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
    btoa: s => Buffer.from(s, 'binary').toString('base64'), atob: s => Buffer.from(s, 'base64').toString('binary'), crypto: { getRandomValues: a => a.fill(7), randomUUID: () => 'test' }, console: { log: bos, warn: bos, info: bos, error: (...a) => hatalar.push(a.map(x => x && x.message || x).join(' ')) }, ResizeObserver: class { observe() {} disconnect() {} }, MutationObserver: class { observe() {} disconnect() {} takeRecords() { return []; } }, IntersectionObserver: class { observe() {} disconnect() {} } };
  W.window = W.self = W.top = W.parent = W.globalThis = W; vm.createContext(W);
  for (const f of betikler) if (!atla || atla.indexOf(f) < 0) kaynak[f].runInContext(W);
  const kos = ms => { const son = simdi + ms; while (simdi < son) { simdi += 16; for (const [i, z] of [...zam]) if (z.t <= simdi && zam.has(i)) { zam.delete(i); z.f(); } const k = [...kare]; kare.clear(); k.forEach(x => x[1](simdi)); } };
  return { W, bul, kos, hatalar, G: W.KuyuGame, S: W.KuyuScreens, gorunen: () => [...html.matchAll(/<(?:section|div)[^>]*class="ekran[^"]*"[^>]*id="([^"]+)"/g)].map(m => m[1]).filter(i => !bul(i).hidden) };
}
return sayfa;
};
