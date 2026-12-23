// Hoook · küçük sahte DOM (yalnız Node, bağımlılık yok): gerçek index.html + gerçek js/*.js ile pencere ve odak denemesi.
// Kullanım:  const { window, document, yukle } = require('./mini-dom')(kok, { gizliMi, search, dil, depo, html });
// Yerleşim ve CSS YOK: "görünür" = belgede + kendisinde/atasında hidden, style.display='none' ve gizliMi(el) yok.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');

const BOS = new Set('area base br col embed hr img input link meta source track wbr'.split(' ')); // kapanışsız etiketler
const VARLIK = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0', middot: '·', times: '×', hellip: '…', mdash: '—', ndash: '–', larr: '←', rarr: '→', copy: '©' };
const coz = s => s.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (m, v) => v[0] === '#' ? String.fromCodePoint(v[1] === 'x' || v[1] === 'X' ? parseInt(v.slice(2), 16) : +v.slice(1)) : (v in VARLIK ? VARLIK[v] : m));
const kacir = (s, oz) => s.replace(oz ? /[&"\u00a0]/g : /[&<>\u00a0]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', '\u00a0': '&nbsp;' })[c]);
const kebab = s => s.replace(/[A-Z]/g, c => '-' + c.toLowerCase());

// ---------- seçiciler ----------
// Ayırıcıyı yalnız parantez, köşeli parantez ve tırnak DIŞINDA böler.
function bol(s, ayrac) {
  const L = []; let der = 0, tirnak = '', p = '';
  for (const c of s) {
    if (tirnak) { if (c === tirnak) tirnak = ''; } else if (c === '"' || c === "'") tirnak = c; else if (c === '(' || c === '[') der++; else if (c === ')' || c === ']') der--;
    else if (!der && ayrac.test(c)) { L.push(p); p = ''; continue; }
    p += c;
  }
  return L.concat(p).map(x => x.trim()).filter(Boolean);
}
const ONBELLEK = new Map();
function derle(secici) { // → [[{bag, kosul:[fn]}]]
  let D = ONBELLEK.get(secici); if (D) return D;
  D = bol(secici, /,/).map(q => {
    // birleştiricilerin çevresine boşluk koy, sonra boşluktan böl
    let der = 0, t = ''; for (const c of q) { if (c === '(' || c === '[') der++; if (c === ')' || c === ']') der--; t += !der && '>+~'.includes(c) ? ' ' + c + ' ' : c; }
    const zincir = []; let bag = ' ';
    for (const p of bol(t, /\s/)) { if ('>+~'.includes(p)) bag = p; else { zincir.push({ bag, kosul: bilesik(p) }); bag = ' '; } }
    return zincir;
  });
  if (!D.length) throw new Error('mini-dom: boş seçici');
  ONBELLEK.set(secici, D); return D;
}
function bilesik(s) {
  const K = [], re = /^(?:(\*)|#([\w\u00c0-\uffff-]+)|\.([\w\u00c0-\uffff-]+)|\[\s*([\w:-]+)\s*(?:([\^$*~]?=)\s*(?:"([^"]*)"|'([^']*)'|([^\]\s]*))\s*)?\]|:([\w-]+)|([\w-]+))/;
  while (s) {
    const m = re.exec(s); if (!m) throw new Error('mini-dom: desteklenmeyen seçici: ' + s);
    s = s.slice(m[0].length);
    const [, hepsi, id, sinif, oz, is, d1, d2, d3, sozde, etiket] = m;
    if (hepsi) continue;
    if (id) K.push(e => e.getAttribute('id') === id);
    else if (sinif) K.push(e => e.classList.contains(sinif));
    else if (etiket) K.push(e => e.localName.toLowerCase() === etiket.toLowerCase());
    else if (oz) {
      const d = d1 ?? d2 ?? d3;
      K.push(e => { const v = e.getAttribute(oz); if (v == null) return false; return !is || (is === '=' ? v === d : is === '^=' ? v.startsWith(d) : is === '$=' ? v.endsWith(d) : is === '*=' ? v.includes(d) : v.split(/\s+/).includes(d)); });
    } else {
      let ic = null;
      if (s[0] === '(') { let der = 0, i = 0; do { if (s[i] === '(') der++; if (s[i] === ')') der--; i++; } while (der && i < s.length); ic = s.slice(1, i - 1).trim(); s = s.slice(i); }
      const sira = e => e.parentNode.children.indexOf(e) + 1;
      if (sozde === 'not') { const D = derle(ic); K.push((e, k) => !uyar(e, D, k)); }
      else if (sozde === 'is' || sozde === 'where') { const D = derle(ic); K.push((e, k) => uyar(e, D, k)); }
      else if (sozde === 'scope') K.push((e, k) => e === (k || e.ownerDocument.documentElement));
      else if (sozde === 'first-child') K.push(e => !!e.parentNode && sira(e) === 1);
      else if (sozde === 'last-child') K.push(e => !!e.parentNode && sira(e) === e.parentNode.children.length);
      else if (sozde === 'nth-child') {
        const n = /^([+-]?\d*)n\s*([+-]\s*\d+)?$/.exec(ic === 'odd' ? '2n+1' : ic === 'even' ? '2n' : ic);
        const a = n ? (n[1] === '' || n[1] === '+' ? 1 : n[1] === '-' ? -1 : +n[1]) : 0, b = n ? +(n[2] || '0').replace(/\s/g, '') : +ic;
        K.push(e => { if (!e.parentNode) return false; const f = sira(e) - b; return a ? f % a === 0 && f / a >= 0 : f === 0; });
      } else if (sozde === 'checked') K.push(e => !!e.checked);
      else if (sozde === 'disabled') K.push(e => e.hasAttribute('disabled'));
      else throw new Error('mini-dom: desteklenmeyen sözde sınıf :' + sozde);
    }
  }
  return K;
}
function uyar(el, D, kapsam) {
  const esle = (e, z, i) => {
    if (!z[i].kosul.every(f => f(e, kapsam))) return false;
    if (!i) return true;
    const bag = z[i].bag;
    if (bag === '>' || bag === ' ') { for (let a = e.parentElement; a; a = a.parentElement) { if (esle(a, z, i - 1)) return true; if (bag === '>') break; } return false; }
    for (let a = e.previousElementSibling; a; a = a.previousElementSibling) { if (esle(a, z, i - 1)) return true; if (bag === '+') break; }
    return false;
  };
  return D.some(z => esle(el, z, z.length - 1));
}

module.exports = function (kok, secenek = {}) {
  const gizliMi = secenek.gizliMi || (() => false);
  const gozculer = new Set(); let odak = null, document, window;

  // ---------- olaylar ----------
  class Event {
    constructor(type, o = {}) { Object.assign(this, o); this.type = type; this.bubbles = !!o.bubbles; this.cancelable = o.cancelable !== false; this.defaultPrevented = false; this.target = this.currentTarget = null; this._dur = 0; }
    preventDefault() { if (this.cancelable) this.defaultPrevented = true; }
    stopPropagation() { this._dur = this._dur || 1; }
    stopImmediatePropagation() { this._dur = 2; }
  }
  class Hedef {
    addEventListener(tip, fn, o) {
      if (!fn) return; const capture = o === true || !!(o && o.capture), L = (this._dinle || (this._dinle = []));
      if (!L.some(d => d.tip === tip && d.fn === fn && d.capture === capture)) L.push({ tip, fn, capture, once: !!(o && o.once) });
    }
    removeEventListener(tip, fn, o) { const capture = o === true || !!(o && o.capture); if (this._dinle) this._dinle = this._dinle.filter(d => !(d.tip === tip && d.fn === fn && d.capture === capture)); }
    dispatchEvent(olay) {
      const e = olay instanceof Event ? olay : new Event(olay.type, Object.assign({ bubbles: true }, olay)); // düz nesne: {type, key}
      const yol = []; for (let n = this; n; n = n.parentNode || (n === document ? window : null)) yol.push(n);
      e.target = this; e._dur = 0;
      const cagir = (n, capture) => {
        e.currentTarget = n;
        for (const d of (n._dinle || []).slice()) {
          if (d.tip !== e.type || d.capture !== capture || !n._dinle.includes(d)) continue;
          if (d.once) n.removeEventListener(d.tip, d.fn, d.capture);
          typeof d.fn === 'function' ? d.fn.call(n, e) : d.fn.handleEvent(e);
          if (e._dur === 2) return;
        }
        if (!capture && typeof n['on' + e.type] === 'function') n['on' + e.type](e);
      };
      for (let i = yol.length - 1; i >= 0 && !e._dur; i--) cagir(yol[i], true);
      for (let i = 0; i < yol.length && !e._dur && (!i || e.bubbles); i++) cagir(yol[i], false);
      e.currentTarget = null;
      return !e.defaultPrevented;
    }
  }

  // ---------- değişiklik bildirimi ----------
  function bildir(target, kayit) {
    for (const g of gozculer) {
      const uyan = g._izle.some(({ hedef, o }) => (hedef === target || (o.subtree && hedef.contains(target))) &&
        (kayit.type === 'attributes' ? (o.attributes || o.attributeFilter) && (!o.attributeFilter || o.attributeFilter.includes(kayit.attributeName)) : o[kayit.type]));
      if (!uyan) continue;
      if (!g._kuyruk.length) queueMicrotask(() => { const L = g._kuyruk.splice(0); if (L.length) g._cb(L, g); });
      g._kuyruk.push(Object.assign({ target, addedNodes: [], removedNodes: [], attributeName: null }, kayit));
    }
  }
  class MutationObserver {
    constructor(cb) { this._cb = cb; this._kuyruk = []; this._izle = []; }
    observe(hedef, o) { this._izle = this._izle.filter(x => x.hedef !== hedef).concat({ hedef, o }); gozculer.add(this); }
    disconnect() { this._izle = []; this._kuyruk.length = 0; gozculer.delete(this); }
    takeRecords() { return this._kuyruk.splice(0); }
  }

  // ---------- düğümler ----------
  class Node extends Hedef {
    constructor() { super(); this.parentNode = null; this.childNodes = []; }
    get ownerDocument() { return document; }
    get parentElement() { return this.parentNode && this.parentNode.nodeType === 1 ? this.parentNode : null; }
    get children() { return this.childNodes.filter(n => n.nodeType === 1); }
    get firstChild() { return this.childNodes[0] || null; }
    get lastChild() { return this.childNodes[this.childNodes.length - 1] || null; }
    get firstElementChild() { return this.children[0] || null; }
    get lastElementChild() { return this.children.pop() || null; }
    get childElementCount() { return this.children.length; }
    _kardes(yon, ogeMi) { const L = this.parentNode ? this.parentNode.childNodes : []; for (let i = L.indexOf(this) + yon; i >= 0 && i < L.length; i += yon) if (!ogeMi || L[i].nodeType === 1) return L[i]; return null; }
    get nextSibling() { return this._kardes(1); }
    get previousSibling() { return this._kardes(-1); }
    get nextElementSibling() { return this._kardes(1, true); }
    get previousElementSibling() { return this._kardes(-1, true); }
    get isConnected() { return document.contains(this); }
    contains(n) { for (; n; n = n.parentNode) if (n === this) return true; return false; }
    removeChild(n) {
      const i = this.childNodes.indexOf(n); if (i < 0) throw new Error('mini-dom: removeChild: çocuk değil');
      if (odak && n.contains(odak)) odak = null; // odaktaki öğe çıktı → body (blur olayı üretilmez)
      this.childNodes.splice(i, 1); n.parentNode = null; bildir(this, { type: 'childList', removedNodes: [n] }); return n;
    }
    insertBefore(n, once) {
      if (n.nodeType === 11) { n.childNodes.slice().forEach(c => this.insertBefore(c, once)); return n; }
      if (n.contains(this)) throw new Error('mini-dom: döngü');
      if (once && once.parentNode !== this) throw new Error('mini-dom: insertBefore: başvuru çocuk değil');
      if (once === n) once = n.nextSibling;
      if (n.parentNode) n.parentNode.removeChild(n);
      this.childNodes.splice(once ? this.childNodes.indexOf(once) : this.childNodes.length, 0, n); n.parentNode = this;
      bildir(this, { type: 'childList', addedNodes: [n] }); return n;
    }
    appendChild(n) { return this.insertBefore(n, null); }
    append(...L) { L.forEach(n => this.appendChild(typeof n === 'string' ? new Text(n) : n)); }
    replaceChild(yeni, eski) { if (yeni !== eski) { this.insertBefore(yeni, eski); this.removeChild(eski); } return eski; }
    remove() { if (this.parentNode) this.parentNode.removeChild(this); }
    get textContent() { return this.childNodes.map(n => n.textContent).join(''); }
    set textContent(v) { this._doldur(v == null || v === '' ? [] : [new Text(String(v))]); }
    _doldur(L) { this.childNodes.slice().forEach(c => this.removeChild(c)); L.forEach(c => this.appendChild(c)); }
    querySelectorAll(s) { const D = derle(s), L = [], gez = n => n.childNodes.forEach(c => { if (c.nodeType !== 1) return; if (uyar(c, D, this.nodeType === 1 ? this : null)) L.push(c); gez(c); }); gez(this); return L; }
    querySelector(s) { return this.querySelectorAll(s)[0] || null; }
  }
  class Text extends Node {
    constructor(v) { super(); this.nodeType = 3; this._v = v; }
    get nodeValue() { return this._v; }
    set nodeValue(v) { this._v = String(v); bildir(this, { type: 'characterData' }); }
    get data() { return this._v; } set data(v) { this.nodeValue = v; }
    get textContent() { return this._v; } set textContent(v) { this.nodeValue = v; }
    cloneNode() { return new Text(this._v); }
  }
  class Fragment extends Node { constructor() { super(); this.nodeType = 11; } }

  const odaklanir = el => el.matches('button, input:not([type="hidden"]), textarea, select, a[href], [tabindex]');
  const gorunur = el => { if (!el.isConnected) return false; for (let a = el; a && a.nodeType === 1; a = a.parentNode) if (a.hasAttribute('hidden') || a.style.display === 'none' || gizliMi(a)) return false; return true; };
  const odakOlur = el => { if (!odaklanir(el) || !gorunur(el)) return false; for (let a = el; a && a.nodeType === 1; a = a.parentNode) if (a.hasAttribute('inert') || a.hasAttribute('disabled')) return false; return true; };
  const odakDenetle = () => { if (odak && !odakOlur(odak)) odak = null; };
  const olayAt = (el, tip, bubbles, ek) => el.dispatchEvent(new Event(tip, Object.assign({ bubbles }, ek)));

  class Element extends Node {
    constructor(ad, svg) { super(); this.nodeType = 1; this.localName = ad; this._svg = !!svg; this.tagName = this.nodeName = svg ? ad : ad.toUpperCase(); this._oz = new Map(); this.scrollTop = this.scrollLeft = 0; }
    _ad(a) { return this._svg ? a : a.toLowerCase(); }
    getAttribute(a) { const v = this._oz.get(this._ad(a)); return v === undefined ? null : v; }
    hasAttribute(a) { return this._oz.has(this._ad(a)); }
    setAttribute(a, v) { a = this._ad(a); this._oz.set(a, String(v)); odakDenetle(); bildir(this, { type: 'attributes', attributeName: a }); }
    removeAttribute(a) { a = this._ad(a); if (!this._oz.delete(a)) return; odakDenetle(); bildir(this, { type: 'attributes', attributeName: a }); }
    toggleAttribute(a, z) { z = z === undefined ? !this.hasAttribute(a) : !!z; if (!z) this.removeAttribute(a); else if (!this.hasAttribute(a)) this.setAttribute(a, ''); return z; }
    get attributes() { return [...this._oz].map(([name, value]) => ({ name, value })); }
    get classList() {
      const el = this, al = () => (el.getAttribute('class') || '').split(/\s+/).filter(Boolean), yaz = L => el.setAttribute('class', [...new Set(L)].join(' '));
      return {
        contains: c => al().includes(c), add: (...c) => yaz(al().concat(c)), remove: (...c) => yaz(al().filter(x => !c.includes(x))),
        toggle(c, z) { z = z === undefined ? !al().includes(c) : !!z; z ? this.add(c) : this.remove(c); return z; },
        get length() { return al().length; }, [Symbol.iterator]: () => al()[Symbol.iterator]()
      };
    }
    get dataset() {
      const el = this, ad = k => 'data-' + kebab(k);
      return new Proxy({}, {
        get: (_, k) => typeof k === 'string' && el.hasAttribute(ad(k)) ? el.getAttribute(ad(k)) : undefined,
        set: (_, k, v) => { el.setAttribute(ad(k), v); return true; },
        has: (_, k) => el.hasAttribute(ad(k)), deleteProperty: (_, k) => { el.removeAttribute(ad(k)); return true; },
        ownKeys: () => [...el._oz.keys()].filter(a => a.startsWith('data-')).map(a => a.slice(5).replace(/-([a-z])/g, (m, c) => c.toUpperCase())),
        getOwnPropertyDescriptor: (_, k) => el.hasAttribute(ad(k)) ? { value: el.getAttribute(ad(k)), enumerable: true, configurable: true } : undefined
      });
    }
    get style() {
      const el = this, oku = () => new Map(bol(el.getAttribute('style') || '', /;/).map(s => { const i = s.indexOf(':'); return [s.slice(0, i).trim(), s.slice(i + 1).trim()]; }));
      const yaz = (k, v) => { const M = oku(); v === '' || v == null ? M.delete(k) : M.set(k, String(v)); el.setAttribute('style', [...M].map(([a, b]) => a + ': ' + b).join('; ')); };
      const islev = { setProperty: (k, v) => yaz(k, v), getPropertyValue: k => oku().get(k) || '', removeProperty: k => { const v = oku().get(k) || ''; yaz(k, ''); return v; } };
      return new Proxy(islev, {
        get: (_, k) => k in islev ? islev[k] : k === 'cssText' ? el.getAttribute('style') || '' : typeof k === 'string' ? oku().get(kebab(k)) || '' : undefined,
        set: (_, k, v) => { k === 'cssText' ? el.setAttribute('style', v) : yaz(kebab(k), v); return true; }
      });
    }
    set style(v) { this.setAttribute('style', v); }

    // --- yansıyan özellikler ---
    get type() { return this.getAttribute('type') || (this.localName === 'button' ? 'submit' : this.localName === 'input' ? 'text' : ''); }
    set type(v) { this.setAttribute('type', v); }
    get value() {
      if (this._deger !== undefined) return this._deger;
      if (this.localName === 'textarea') return this.textContent;
      if (this.localName === 'select') { const o = this.querySelector('option[selected]') || this.querySelector('option'); return o ? o.value : ''; }
      const v = this.getAttribute('value'); return v != null ? v : this.localName === 'option' ? this.textContent : '';
    }
    set value(v) { this._deger = String(v); }
    get checked() { return this._secili !== undefined ? this._secili : this.hasAttribute('checked'); }
    set checked(v) { this._secili = !!v; }
    get tabIndex() { const v = this.getAttribute('tabindex'); return v != null ? +v : odaklanir(this) ? 0 : -1; }
    set tabIndex(v) { this.setAttribute('tabindex', v); }
    get offsetWidth() { return gorunur(this) ? 100 : 0; }
    get offsetHeight() { return gorunur(this) ? 100 : 0; }

    // --- HTML ---
    get innerHTML() { return this.childNodes.map(seri).join(''); }
    set innerHTML(v) { this._doldur(ayristir(String(v), this._svg).childNodes.slice()); }
    get outerHTML() { return seri(this); }
    set outerHTML(v) { const p = this.parentNode; if (!p) throw new Error('mini-dom: outerHTML: ebeveyn yok'); p.insertBefore(ayristir(String(v), !!p._svg), this); this.remove(); }
    insertAdjacentHTML(yer, v) {
      const ic = yer === 'afterbegin' || yer === 'beforeend', p = ic ? this : this.parentNode, f = ayristir(String(v), !!(p && p._svg));
      const once = { beforebegin: this, afterbegin: this.firstChild, beforeend: null, afterend: this.nextSibling }[yer];
      if (once === undefined || !p) throw new Error('mini-dom: insertAdjacentHTML: ' + yer);
      p.insertBefore(f, once);
    }
    cloneNode(derin) { const k = new Element(this.localName, this._svg); k._oz = new Map(this._oz); if (derin) this.childNodes.forEach(c => k.appendChild(c.cloneNode(true))); return k; }
    matches(s) { return uyar(this, derle(s), this); }
    closest(s) { const D = derle(s); for (let a = this; a && a.nodeType === 1; a = a.parentNode) if (uyar(a, D, this)) return a; return null; }

    // --- odak ve tıklama ---
    focus() {
      if (odak === this || !odakOlur(this)) return;
      if (odak) odak.blur();
      odak = this; olayAt(this, 'focus', false); olayAt(this, 'focusin', true);
    }
    blur() { if (odak !== this) return; odak = null; olayAt(this, 'blur', false); olayAt(this, 'focusout', true); }
    click() {
      if (this.hasAttribute('disabled') && this.matches('button, input, select, textarea')) return;
      const kutu = this.localName === 'input' && /^(checkbox|radio)$/.test(this.type), once = kutu && this.checked;
      if (kutu) this.checked = this.type === 'radio' || !once;
      if (!olayAt(this, 'click', true)) { if (kutu) this.checked = once; return; }
      if (kutu && this.checked !== once) { olayAt(this, 'input', true); olayAt(this, 'change', true); }
      const d = this.closest('button, input'), form = d && d.type === 'submit' && !d.hasAttribute('disabled') && d.closest('form'); // düğmenin içindeki simgeye tıklama da gönderir
      if (form && d === this) olayAt(form, 'submit', true, { submitter: d });
    }
    scrollIntoView() {} setSelectionRange() {} select() {} getAnimations() { return []; }
  }
  for (const a of ['id', 'name', 'title', 'placeholder', 'alt', 'src', 'href', 'role']) Object.defineProperty(Element.prototype, a, { get() { return this.getAttribute(a) || ''; }, set(v) { this.setAttribute(a, v); } });
  Object.defineProperty(Element.prototype, 'className', { get() { return this.getAttribute('class') || ''; }, set(v) { this.setAttribute('class', v); } });
  for (const a of ['hidden', 'disabled', 'inert']) Object.defineProperty(Element.prototype, a, { get() { return this.hasAttribute(a); }, set(v) { this.toggleAttribute(a, !!v); } });

  function seri(n) {
    if (n.nodeType === 3) return kacir(n.nodeValue);
    const oz = [...n._oz].map(([a, v]) => ' ' + a + '="' + kacir(v, true) + '"').join('');
    return '<' + n.localName + oz + '>' + (BOS.has(n.localName) ? '' : n.innerHTML + '</' + n.localName + '>');
  }
  // ---------- HTML ayrıştırıcı (iyi biçimli HTML için; örtük <p>/<li> kapatma yok) ----------
  function ayristir(html, svgIci) {
    const kokD = new Fragment(), yigin = [kokD];
    const re = /<!--[\s\S]*?(?:-->|$)|<![^>]*>|<\/([a-zA-Z][\w:-]*)[^>]*>|<([a-zA-Z][\w:-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>|([^<]+|<)/g;
    let m, metin = '';
    const bosalt = () => { if (metin) yigin[yigin.length - 1].appendChild(new Text(coz(metin))); metin = ''; };
    while ((m = re.exec(html))) {
      const [, son, ad, ic, duz] = m;
      if (duz) { metin += duz; continue; }
      bosalt();
      if (son) { for (let i = yigin.length - 1; i > 0; i--) if (yigin[i].localName.toLowerCase() === son.toLowerCase()) { yigin.length = i; break; } continue; }
      if (!ad) continue;
      const ust = yigin[yigin.length - 1], kucuk = ad.toLowerCase(), svg = kucuk === 'svg' || (ust === kokD ? !!svgIci : ust._svg && ust.localName !== 'foreignObject');
      const el = new Element(svg ? ad : kucuk, svg), kapali = /\/\s*$/.test(ic);
      for (const a of ic.matchAll(/([^\s"'=<>\/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)) { const k = el._ad(a[1]); if (!el._oz.has(k)) el._oz.set(k, coz(a[2] ?? a[3] ?? a[4] ?? '')); }
      ust.appendChild(el);
      if (/^(script|style|textarea|title)$/.test(kucuk) && !kapali) { // ham içerik: script/style atlanır, textarea/title metin
        const bit = new RegExp('</' + kucuk + '\\s*>', 'ig'); bit.lastIndex = re.lastIndex; const b = bit.exec(html), govde = html.slice(re.lastIndex, b ? b.index : html.length);
        if (govde && (kucuk === 'textarea' || kucuk === 'title')) el.appendChild(new Text(coz(govde)));
        re.lastIndex = b ? bit.lastIndex : html.length; continue;
      }
      if (!BOS.has(kucuk) && !(svg && kapali)) yigin.push(el);
    }
    bosalt();
    return kokD;
  }

  // ---------- belge ----------
  class Document extends Node {
    constructor() { super(); this.nodeType = 9; this.readyState = 'complete'; this.visibilityState = 'visible'; this.hidden = false; this.currentScript = null; }
    get ownerDocument() { return null; }
    get documentElement() { return this.children[0] || null; }
    get head() { return this.querySelector('head'); }
    get body() { return this.querySelector('body'); }
    get activeElement() { odakDenetle(); return odak || this.body; }
    getElementById(id) { const bul = n => { for (const c of n.childNodes) { if (c.nodeType !== 1) continue; if (c.getAttribute('id') === id) return c; const b = bul(c); if (b) return b; } return null; }; return bul(this); }
    createElement(ad) { return new Element(ad.toLowerCase()); }
    createElementNS(ns, ad) { return /svg/.test(ns) ? new Element(ad, true) : new Element(ad); }
    createTextNode(v) { return new Text(String(v)); }
    createDocumentFragment() { return new Fragment(); }
    createTreeWalker(k, neyi = -1) { // yalnız nextNode(); 1 = öğe, 4 = metin
      const L = [], gez = n => n.childNodes.forEach(c => { if (neyi & (c.nodeType === 1 ? 1 : 4)) L.push(c); gez(c); }); gez(k); let i = 0;
      return { nextNode: () => L[i++] || null };
    }
  }
  document = new Document();
  document.appendChild(ayristir(fs.readFileSync(path.join(kok, secenek.html || 'index.html'), 'utf8').replace(/^\uFEFF/, '')));
  document.childNodes = document.childNodes.filter(n => n.nodeType === 1);

  // ---------- window ----------
  const depo = ilk => { const M = new Map(Object.entries(ilk || {})); return { getItem: k => M.has(k) ? M.get(k) : null, setItem: (k, v) => { M.set(k, String(v)); }, removeItem: k => { M.delete(k); }, clear: () => M.clear(), key: i => [...M.keys()][i] ?? null, get length() { return M.size; } }; };
  const search = secenek.search ?? '?takim=1', hostname = 'localhost', dil = secenek.dil || 'tr-TR';
  const location = { search, hostname, pathname: '/', hash: '', href: 'http://' + hostname + '/' + search, yenilemeSayisi: 0, reload() { this.yenilemeSayisi++; } };
  // window = betiklerin küresel nesnesi: çıplak `KuyuX` adları da çalışır.
  window = vm.createContext({
    document, location, navigator: { language: dil, languages: [dil], userAgent: 'mini-dom', onLine: true, vibrate: () => true },
    localStorage: depo(secenek.depo), sessionStorage: depo(), MutationObserver, Event, KeyboardEvent: Event, CustomEvent: Event, Node, Element,
    matchMedia: q => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }),
    setTimeout, clearTimeout, setInterval, clearInterval, queueMicrotask, requestAnimationFrame: f => setTimeout(() => f(Date.now()), 16), cancelAnimationFrame: clearTimeout,
    getComputedStyle: () => new Proxy({ getPropertyValue: () => '' }, { get: (o, k) => k in o ? o[k] : '' }),
    innerWidth: 390, innerHeight: 844, devicePixelRatio: 1, console
  });
  for (const a of ['addEventListener', 'removeEventListener', 'dispatchEvent']) window[a] = Hedef.prototype[a].bind(window);
  vm.runInContext('var window = this, self = this;', window);
  // Olay yolunun son halkası window nesnesidir: dinleyicileri bağlamın üstünde durur.

  const yukle = dosya => { const tam = path.resolve(kok, dosya); vm.runInContext(fs.readFileSync(tam, 'utf8').replace(/^\uFEFF/, ''), window, { filename: tam }); return window; };
  return { window, document, yukle };
};
