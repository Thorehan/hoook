// v0.99.131 (Fable Görev 56): basılı görünüş ("bas" sınıfı) ve ?cila=1 yön bulma. Kod js/screens.js'ten olduğu gibi alınır, sahte pencerede koşar.
// Gerçek dokunuşla süre ölçümü tarayıcıda yapıldı (docs/gelistirme-sureci.md). node tools/basili-test.js
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const oku = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8').replace(/\r\n/g, '\n');
let n = 0, hata = 0; const ok = (c, m) => { n++; if (!c) { hata++; console.log('  HATA ' + m); } };
const kod = oku('js/screens.js');
const kes = (bas, son) => { const i = kod.indexOf(bas), j = kod.indexOf(son, i); if (i < 0 || j < 0) throw new Error('kod bulunamadı: ' + bas); return kod.slice(i, j); };

// ---------- 1) basılı hâl ----------
function kur() {
  const L = {}, D = {}, dinle = (yer, t, f) => (yer[t] = yer[t] || []).push(f);
  const w = { addEventListener: (t, f) => dinle(L, t, f), removeEventListener: (t, f) => { L[t] = (L[t] || []).filter(x => x !== f); } };
  const d = { hidden: false, activeElement: null, alt: null, addEventListener: (t, f) => dinle(D, t, f), elementFromPoint: () => d.alt };
  vm.runInNewContext(kes('  var BAS_KAY = 10', '  // Her düğmeye basınca kısa ses'), { window: w, document: d, Object, Math });
  const dugme = (ek) => { const s = new Set(), e = Object.assign({ tagName: 'BUTTON', disabled: false, ekle: 0, classList: { add: x => { if (!s.has(x)) e.ekle++; s.add(x); }, remove: x => s.delete(x) }, contains: o => o === e || o === e.ic, bas: () => s.has('bas') }, ek);
    e.closest = () => e; e.ic = { closest: () => e }; return e; };
  const at = (yer, t, o) => (yer[t] || []).slice().forEach(f => f(Object.assign({ pointerId: 1, pointerType: 'touch', isPrimary: true, button: 0, buttons: 1, clientX: 100, clientY: 100 }, o)));
  return { L, d, dugme, w: (t, o) => at(L, t, o), b: t => at(D, t, {}), kay: () => (L.pointermove || []).length };
}
{ const T = kur(), a = T.dugme();
  T.w('pointerdown', { target: a.ic }); ok(a.bas(), 'dokunuş anında basılı (iç öğeye dokunulsa da)');
  T.w('pointerup', { target: a }); ok(!a.bas() && a.ekle === 1, 'kalkınca hemen söner, bir kez yanar'); ok(T.kay() === 0, 'kalkınca hareket dinleyicisi gider'); }
{ const T = kur(), a = T.dugme(); T.w('pointerdown', { target: a }); T.w('pointermove', { clientX: 106, clientY: 108 }); ok(a.bas(), '10 px\'te hâlâ basılı');
  T.w('pointermove', { clientY: 111 }); ok(!a.bas(), '11 px kayınca söner'); T.w('pointermove', { clientY: 100 }); ok(!a.bas() && a.ekle === 1, 'geri kayınca yeniden yanmaz'); T.w('pointerup', {}); ok(!a.bas(), 'sonra kalkması zararsız'); }
{ const T = kur(), a = T.dugme(); T.w('pointerdown', { target: a }); T.w('pointercancel', {}); ok(!a.bas(), 'tarayıcı kaydırmaya başlayınca (iptal) söner'); }
{ const T = kur(), a = T.dugme(); T.w('pointerdown', { target: a }); T.w('pointerup', { target: { closest: () => null } }); ok(!a.bas(), 'parmak düğme dışında kalkınca söner'); }
for (const [ad, f] of [['pencere odağı gidince', T => T.w('blur')], ['sayfa kapanınca', T => T.w('pagehide')], ['uygulama arka plana geçince', T => { T.d.hidden = true; T.b('visibilitychange'); }]]) {
  const T = kur(), a = T.dugme(); T.w('pointerdown', { target: a }); f(T); ok(!a.bas() && T.kay() === 0, ad + ' söner'); }
{ const T = kur(), a = T.dugme(), b = T.dugme(); T.w('pointerdown', { target: a }); T.w('pointerdown', { target: b, pointerId: 9 }); ok(!a.bas() && b.bas(), 'kalkışı hiç gelmeyen dokunuş, sonraki dokunuşta temizlenir'); T.w('pointerup', { pointerId: 9 }); ok(!b.bas() && T.kay() === 0, 'ardından takılı kalan yok'); }
{ const T = kur(), a = T.dugme(), b = T.dugme(); T.w('pointerdown', { target: a }); T.w('pointerdown', { target: b, pointerId: 2, isPrimary: false }); ok(a.bas() && b.bas(), 'iki parmak iki düğme'); T.w('pointerup', { pointerId: 1 }); ok(!a.bas() && b.bas() && T.kay() === 1, 'biri kalkınca yalnız o söner'); T.w('pointerup', { pointerId: 2 }); ok(!b.bas() && T.kay() === 0, 'öbürü de söner'); }
{ const T = kur(), a = T.dugme({ disabled: true }); T.w('pointerdown', { target: a }); ok(!a.bas(), 'kapalı düğme basılmaz'); }
{ const T = kur(); T.w('pointerdown', { target: { closest: () => null } }); ok(T.kay() === 0, 'oyun tuvaline dokununca hiçbir şey dinlenmez'); }
{ const T = kur(), a = T.dugme(); T.w('pointerdown', { target: a, pointerType: 'mouse', button: 2 }); ok(!a.bas(), 'sağ tık basmaz');
  T.w('pointerdown', { target: a, pointerType: 'mouse' }); T.d.alt = a.ic; T.w('pointermove', { pointerType: 'mouse', clientX: 140 }); ok(a.bas(), 'fare düğmenin içinde gezerken basılı kalır'); T.d.alt = {}; T.w('pointermove', { pointerType: 'mouse', clientX: 400 }); ok(!a.bas(), 'fare düğmeden çıkınca söner'); }
{ const T = kur(), a = T.dugme(); T.d.activeElement = a; T.w('keydown', { key: ' ' }); T.w('keydown', { key: ' ', repeat: true }); ok(a.bas(), 'boşluk tuşu'); T.w('keyup', { key: ' ' }); ok(!a.bas() && T.kay() === 0, 'boşluk kalkınca söner'); }
for (const f of ['kuyu', 'ekranlar', 'arayuz', 'cila']) { const kal = oku('css/' + f + '.css').split('\n').filter(l => l.includes(':active') && !l.includes('.dokun-alan')); ok(!kal.length, f + '.css: :active kalmadı (kalırsa kısa dokunuşta ikinci kez yanar) ' + kal.slice(0, 2).join(' ').slice(0, 160)); }

// ---------- 1b) dokunma sesi ve titreşimi (v0.99.133, Görev 58, herkes için) ----------
function sesKur(kayar) {
  const L = {}, D = {}, C = [], dinle = yer => (t, f) => (yer[t] = yer[t] || []).push(f);
  const w = { addEventListener: dinle(L), removeEventListener: (t, f) => { L[t] = (L[t] || []).filter(x => x !== f); } }, body = {}, d = { hidden: false, body, addEventListener: dinle(D) };
  const liste = { scrollHeight: kayar === 'y' ? 900 : 300, clientHeight: 300, scrollWidth: kayar === 'x' ? 900 : 300, clientWidth: 300, parentElement: body };
  vm.runInNewContext(kes('  var BAS_KAY = 10', '  // savrulma bitince'), { window: w, document: d, Object, Math, reduceMotion: true, G: { dokunus: x => C.push(!!x) }, getComputedStyle: () => ({ overflowX: 'auto', overflowY: 'auto' }) });
  const dugme = sinif => { const e = { tagName: 'BUTTON', parentElement: liste, classList: { add() {}, remove() {}, contains: () => false }, getAttribute: () => null, contains: () => true, matches: q => !!sinif && q.split(', ').includes('.' + sinif) }; e.closest = () => e; return e; };
  const at = (t, o) => { const e = Object.assign({ pointerId: 1, pointerType: 'touch', isPrimary: true, button: 0, buttons: 1, clientX: 100, clientY: 100 }, o); for (const y of [L, D]) (y[t] || []).slice().forEach(f => f(e)); };
  return { C, dugme, at };
}
for (const yon of ['y', 'x']) {
  { const T = sesKur(yon), a = T.dugme(); T.at('pointerdown', { target: a }); ok(!T.C.length, yon + ': kayan listede karta değince ses beklenir'); T.at('pointerup', { target: a }); ok(T.C.length === 1 && T.C[0] === false, yon + ': yerinde kalkınca bir ses'); }
  { const T = sesKur(yon), a = T.dugme(); T.at('pointerdown', { target: a }); T.at('pointermove', { clientY: 115 }); T.at('pointerup', {}); ok(!T.C.length, yon + ': parmak kayınca ses yok'); }
  { const T = sesKur(yon), a = T.dugme(); T.at('pointerdown', { target: a }); T.at('pointercancel', {}); T.at('pointerup', {}); ok(!T.C.length, yon + ': tarayıcı kaydırmaya başlayınca ses yok'); }
  { const T = sesKur(yon), a = T.dugme('ana'); T.at('pointerdown', { target: a }); ok(T.C.length === 1 && T.C[0] === true, yon + ': ana düğmede hemen'); T.at('pointerup', {}); ok(T.C.length === 1, yon + ': ana düğmede ikinci ses yok'); }
  { const T = sesKur(yon), a = T.dugme('m-haftalik'); T.at('pointerdown', { target: a }); T.at('pointerup', {}); ok(T.C.length === 1 && T.C[0] === true, yon + ': haftanın ürünü dolgun sesle, kalkınca'); }
  { const T = sesKur(yon), a = T.dugme(); T.at('pointerdown', { target: a, pointerType: 'mouse' }); ok(T.C.length === 1, yon + ': farede hemen'); }
}
{ const T = sesKur(''), a = T.dugme(); T.at('pointerdown', { target: a }); ok(T.C.length === 1, 'kaymayan yerde hemen'); T.at('pointerup', {}); ok(T.C.length === 1, 'kaymayan yerde ikinci ses yok'); }

// ---------- 2) yön (yalnız ?cila=1) ----------
const Y = vm.runInNewContext('(function(){ var SEKME_SIRA = { ekDolap: 0, ekKoleksiyon: 1, ekAna: 2, ekYarisma: 3, ekProfil: 4 };' + kes('  var UST = {', '  function ustSayfa()') + ' return { UST: UST, altYon: altYon }; })()');
const y = (a, b, s) => ok(Y.altYon(a, b) === s, a + ' → ' + b + ': ' + (s || 'bugünkü') + ' (gelen ' + Y.altYon(a, b) + ')');
for (const s of ['ekHarita', 'ekGorevler', 'ekAyarlar']) { y('ekAna', s, 'gec-sag'); y(s, 'ekAna', 'gec-sol'); y(s, 'ekProfil', 'gec-sag'); y(s, 'ekDolap', 'gec-sol'); y('ekProfil', s, 'gec-sag'); y('oyun', s, ''); }
y('ekAyarlar', 'ekIstat', 'gec-sag'); y('ekIstat', 'ekAyarlar', 'gec-sol'); y('ekIstat', 'ekAna', 'gec-sol'); y('ekHarita', 'ekBolumler', 'gec-sag'); y('ekBolumler', 'ekHarita', 'gec-sol'); y('ekGorevler', 'ekPass', 'gec-sag'); y('ekPass', 'ekGorevler', 'gec-sol');
y('ekAna', 'ekProfil', ''); y('ekDolap', 'ekKoleksiyon', ''); y('oyun', 'ekAna', ''); y('ekGorevler', 'oyun', '');
ok(/if \(CILA\) sinif = altYon\(onceki, id\) \|\| sinif;/.test(kod) && /if \(!CILA \|\| !u\) return false;/.test(kod) && /b\.dataset\.sekme === \(CILA && UST\[id\] \? 'ekAna' : id\)/.test(kod) && /if \(CILA\) \['ekHarita', 'ekBolumler', 'ekGorevler', 'ekAyarlar', 'ekIstat'\]/.test(kod), 'yön, ok ve seçili sekme yalnız ?cila=1\'de');

// v0.99.133: pencere kaldığı yerden sürer, makara yalnız Çıra'ya ya da Dolap'a basınca. v0.99.136 (Görev 60): ikisi de herkeste
{ const css = oku('css/cila.css'); ok((css.match(/from \{ opacity: var\(--p0, [01]\)/g) || []).length === 6, '?cila=1: altı açılma/kapanma hareketi --p0 ile başlar');
  ok(!/kolGecis\(-1\)/.test(kod) && (kod.match(/kolGecis\(1\)/g) || []).length === 2, 'makara yalnız Çıra ve Dolap\'ta; sekmeden dönüşte yok');
  ok(!/CILA/.test(kes('  function kgYut(e) {', '  function kolGecis(')), 'makara sürerken dokunuş kapalı oyunda da yutulmaz');
  ok(/@media \(prefers-contrast: more\) \{ html\.cila \{ --c-kk: \.45; \} \}/.test(css) && /--c-kk: 0;/.test(css), 'yüksek karşıtlık payı'); }
{ // bugünkü görünüş: sahte pencerede kapanırken aç, açılırken kapat
  const kur3 = (az) => {
    const P = []; const el = (ad, bas) => { const e = { ad, stil: Object.assign({}, bas), css: [{ animationName: 'panoIn', bitti: false, effect: { getComputedTiming: () => ({ iterations: 1 }) }, finish() { this.bitti = true; e.stil = Object.assign({}, e.son); } },
        { animationName: 'panoSal', bitti: false, effect: { getComputedTiming: () => ({ iterations: Infinity }) }, finish() { this.bitti = true; } }], son: { backgroundColor: 'dolu', transform: 'none', opacity: '1' },
      getAnimations: () => e.css, animate: (kare, o) => { const a = { ad, kare, o, iptal: false, cancel() { this.iptal = true; } }; P.push(a); return a; } }; return e; };
    const kart = el('kart', { transform: 'matrix(1,0,0,1,0,-249)', opacity: '1' }), sinif = new Set(), k = Object.assign(el('zemin', { backgroundColor: 'yarim' }), { hidden: false, querySelectorAll: () => [kart],
      classList: { add: x => sinif.add(x), remove: x => sinif.delete(x), contains: x => sinif.has(x) } });
    let is = null; const F = vm.runInNewContext('(function (window, CILA, reduceMotion, $, setTimeout, clearTimeout, getComputedStyle) {' + kes('  function gecisMs(', '\n') + '\n' + kes('  function surBirak(k)', '  function pencereAcik(id)') + ' return { ac: pencereAc, kapat: pencereKapat }; })')({}, false, !!az, () => k, f => { is = f; return 1; }, () => { is = null; }, e => e.stil);
    return { P, k, kart, F, sinif, is: () => is && is() }; };
  let T = kur3(); T.sinif.add('kapaniyor'); T.F.ac('x'); let a = T.P.find(p => p.ad === 'kart'), z = T.P.find(p => p.ad === 'zemin');
  ok(!T.sinif.has('kapaniyor') && a.kare[0].transform === 'matrix(1,0,0,1,0,-249)' && a.kare[1].transform === 'none', 'kapanırken açınca kart bulunduğu yerden iner');
  ok(z.kare[0].backgroundColor === 'yarim' && z.kare[1].backgroundColor === 'dolu' && !('transform' in z.kare[0]), 'karartma da kaldığı koyuluktan sürer'); ok(a.o.fill === 'none' && T.kart.css[0].bitti && !T.kart.css[1].bitti, 'açılış bitince stil dosyasına döner; sonsuz salınım kesilmez');
  T.F.kapat('x'); ok(T.P[0].iptal && T.P[1].iptal && T.P.length === 4 && T.P[2].o.fill === 'both' && T.P[2].o.duration === 220 && T.sinif.has('kapaniyor'), 'açılırken kapatınca öncekiler iptal, kapanış sürer');
  T.is(); ok(T.k.hidden && !T.sinif.has('kapaniyor') && T.P.every(p => p.iptal), 'kapanınca geride hareket kalmaz'); const say = T.P.length; T.F.ac('x'); ok(!T.k.hidden && T.P.length === say, 'olağan açılış bugünkü stil hareketiyle');
  T = kur3(true); T.F.kapat('x'); ok(T.k.hidden && !T.P.length, 'hareket azaltmada hemen kapanır'); T.F.ac('x'); ok(!T.k.hidden && !T.P.length, 'hareket azaltmada hemen açılır'); }

console.log(hata ? hata + ' HATA / ' + n : 'Tamam: basılı görünüş ve yön, ' + n + ' denetim'); process.exit(hata ? 1 : 0);
