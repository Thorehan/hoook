// v0.99.202 (Görev 100-F): sayfa, kart ve pencere açılıp kapanırken tek süre (140–180 ms), tek eğri; büyüme yok; "hareket azaltma"da anında.
// Kullanım: node tools/gecis-sure-test.js [başka bir kopyanın kökü]
'use strict';
const fs = require('fs'), path = require('path'), KOK = process.argv[2] || path.join(__dirname, '..');
const oku = p => fs.readFileSync(path.join(KOK, p), 'utf8').replace(/\r\n/g, '\n');
const C = oku('css/cila.css').replace(/\/\*[\s\S]*?\*\//g, ''), J = oku('js/screens.js'), O = oku('js/game.js');
let bad = 0, say = 0; const ok = (c, m) => { say++; if (!c) { bad++; console.log('HATA: ' + m); } };
const ms = +(/--c-t-gecis: (\d+)ms/.exec(C) || [])[1];
ok(ms >= 140 && ms <= 180, 'süre 140–180 ms: ' + ms);
const G = 'var(--c-t-gecis) var(--c-e-gecis) both';
// açılan ve kapanan pencere, alttan sayfa, sonuç kartı, "Maçtan çık?", maç kartı, ilk giriş kartı
const kurallar = C.split('}').map(x => { const i = x.lastIndexOf('{'); return { sec: x.slice(0, i).trim(), g: x.slice(i + 1) }; });
const hareket = s => kurallar.filter(r => r.sec.split(',').some(x => x.trim() === s) && /(^|[;\s])animation:/.test(r.g) && !/animation: none/.test(r.g)).map(r => /animation: ([^;]*)/.exec(r.g)[1]);
[['html.cila .katman-ust.pano', 'cSolGir'], ['html.cila .katman-ust.alt-sayfa', 'cSolGir'], ['html.cila .katman-ust.pano.kapaniyor', 'cSolCik'], ['html.cila .katman-ust.alt-sayfa.kapaniyor', 'cSolCik'],
  ['html.cila .katman-ust.pano > .kart', 'cPencereGir'], ['html.cila .katman-ust.pano.kapaniyor > .kart', 'cPencereCik'], ['html.cila .katman-ust.alt-sayfa > .kart.urun-kart', 'cSayfaGir'], ['html.cila .katman-ust.alt-sayfa.kapaniyor > .kart.urun-kart', 'cSayfaCik'],
  ['html.cila #oyunEkrani .katman.alt > #kart.o4s', 'cPencereGir'], ['html.cila #oyunEkrani #kapCik', 'cSolGir'], ['html.cila #oyunEkrani #kapCik > .kart', 'cPencereGir'], ['html.cila .kp-oy', 'cPencereGir'], ['html.cila #ekGiris .giris-kart', 'cPencereGir']
].forEach(([s, ad]) => { const L = hareket(s); ok(L.length === 1 && L[0] === ad + ' ' + G, s + ': ' + JSON.stringify(L)); });
const ek = kurallar.find(r => /animation-duration: var\(--c-t-gecis\); animation-timing-function: var\(--c-e-gecis\)/.test(r.g));
ok(ek && ['html.cila .ekran:not([hidden])', '#oyunEkrani .katman.pano', '#oyunEkrani .katman.pano.kapaniyor', '#duraklat > .kart', '#duraklat.kapaniyor > .kart', '.kart.yeni-kart', '.kart.sonme-kart', '.kart.soru-kart'].every(x => ek.sec.includes(x)), 'sayfa değişimi, duraklatma ve oyun içi kartlar aynı süre');
['cPencereGir', 'cPencereCik', 'cSayfaGir', 'cSayfaCik', 'cSolGir', 'cSolCik'].forEach(k => { const m = new RegExp('@keyframes ' + k + ' \\{(.*)\\}').exec(C); ok(m && !/scale/.test(m[1]), k + ': büyüme yok'); });
// kod pencereyi hareket bitmeden gizlemez, boşuna da bekletmez
const kap = +(/function gecisMs\(eski\) \{ return [^?]*\? (\d+) : eski; \}/.exec(J) || [])[1], dur = +(/contains\('cila'\) \? (\d+) : 230\)/.exec(O) || [])[1];
[['pencere', kap], ['duraklatma', dur]].forEach(([a, v]) => ok(v >= ms && v <= ms + 30, a + ' gizleme süresi ' + v + ' ms, hareket ' + ms + ' ms'));
ok((J.match(/gecisMs\(2[23]0\)/g) || []).length === 4, 'üç kapanış ve harita düğmesi aynı işlevden');
const T = oku('css/takim.css'); ok(/cPencereCik var\(--c-t-gecis\)/.test(T) && /th-inis \.katman-ust\.pano:is\(\.tk-pen, #tk\)\.kapaniyor \{ animation-duration: 220ms; \}/.test(T), 'Askıda: ipsiz kapanış aynı süre, ipin çekilişinde perde ip kadar sürer');
if (bad) { console.log(bad + ' hata / ' + say + ' denetim'); process.exit(1); }
console.log('Tamam: tek geçiş süresi, ' + say + ' denetim');
