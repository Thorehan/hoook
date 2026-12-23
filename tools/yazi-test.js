// v0.99.132 (Fable Görev 57): ?cila=1 yazı düzeni. css/cila.css'te menü yazıları yalnız sekiz basamakta, bilgi taşıyan en küçük yazı 12 px,
// her sayfa başlığı aynı boy ve yerde. Koşu içi (#oyunEkrani) ve sonuç kartı kapsam dışı. node tools/yazi-test.js
'use strict';
const fs = require('fs'), path = require('path'), oku = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8').replace(/\r\n/g, '\n');
let n = 0, hata = 0; const ok = (c, m) => { n++; if (!c) { hata++; console.log('  HATA ' + m); } };
const MERDIVEN = [12, 13, 15, 17, 20, 24, 28, 32], css = oku('css/cila.css').replace(/\/\*[^]*?\*\//g, '');
const ISTISNA = /\.kp-sayim-aski b/; // geri sayım rakamı
const kural = /([^{}]+)\{([^{}]*)\}/g; let m, say = 0;
while ((m = kural.exec(css))) {
  const sec = m[1].trim(); if (ISTISNA.test(sec)) continue;
  const menu = sec.split(/,(?![^(]*\))/).some(s => !/#oyunEkrani|#kart\b/.test(s)); if (!menu) continue;
  const re = /font(?:-size)?:\s*(?:\d+ )?(\d+(?:\.\d+)?)px/g; let b;
  while ((b = re.exec(m[2]))) { say++; if (sec.includes('#duraklat') && b[1] === '22') continue; // koşu içi pencerelerle ortak düğme kuralı; menüdekiler sonda 20'ye iner
    ok(MERDIVEN.includes(+b[1]), b[1] + ' px merdivende yok: ' + sec.slice(0, 120)); }
}
ok(say > 60, 'yazı kuralları okundu (' + say + ')');
const son = css.slice(css.indexOf('html.cila .ekran.sayfa-ekran .sayfa-ust { align-items: center'));
ok(son.length > 1000 && /#ekHarita \.hr-tabela, html\.cila #ekDolap\.e3 \.m3-ust h2, html\.cila #ekKoleksiyon\.e3 \.k3-ust h2 \{ font: 700 28px\/32px/.test(son), 'bütün sayfa başlıkları tek kuralda');
const en = oku('js/dil/en.js'); ok(/'Yarışma': 'Compete'/.test(en) && /CILA && \$\('ekYarisma'\)[^\n]*textContent = 'Yarışma'/.test(oku('js/screens.js')), 'Yarışma sayfasının başlığı sekmenin adı (TR ve EN), yalnız ?cila=1');
ok(/<h2>Sıralama<\/h2>/.test(oku('index.html')), 'kapalıyken başlık eskisi (Sıralama)');
// v0.99.157: parça parça yazılan cümle çevrilmez ("Al +10", "18/30 kademe" İngilizcede Türkçe kalıyordu): sayıya ' sözcük' eklenmez, tx('{n} sözcük') yazılır
const D = {}; new Function('window', en)(D); const S = D.KuyuDilSozluk.en, IZIN = /^(sa |dk|m|yeni denemeler|eksik)$/; // süreler zm ile, metre iki dilde aynı; "yeni denemeler" tx içinde; "eksik" yalnız ?eski=1
for (const f of ['screens', 'takim', 'arkadas', 'hesap-ekran']) {
  const k = oku('js/' + f + '.js').replace(/ \/\/ .*$/gm, '');
  for (const p of k.matchAll(/[\w\])](?: \* \d+)? \+ ' ([a-zçğıöşü][^'<>=]*)'/g)) ok(IZIN.test(p[1]), f + ".js: çevrilmeyen parça ' " + p[1] + "'");
  ok(!/>Al \+' \+/.test(k), f + '.js: "Al +" parçası sözlükten');
  for (const p of k.matchAll(/\btx\('((?:[^'\\]|\\.)*)'/g)) { const a = p[1].replace(/\\'/g, "'"); if (a !== 'süre.' && !(a in S)) ok(false, f + '.js: İngilizcesi yok: ' + a); }
}
const GEN = require('../js/gen.js'); for (let i = 1; i <= 83; i++) { const h = GEN.createKisa(i).hint; if (h) ok(h in S, 'bölüm ' + i + ' ipucunun İngilizcesi yok'); }
console.log(hata ? hata + ' HATA / ' + n : 'Tamam: yazı düzeni, ' + n + ' denetim'); process.exit(hata ? 1 : 0);
