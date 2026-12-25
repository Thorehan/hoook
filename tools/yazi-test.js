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
// v0.99.160: çeviriye değişkenden giden ya da düz yazılan metin de sözlükte olmalı ("Tepeye vardın", "Oyna ›" İngilizcede Türkçe kalıyordu)
const OZEL = /^(Kor Kanca|Mavi İp|Gece Çırası|Bakır Halka|Kıvrak|Çark Ustası|Fener Bekçisi|Kaya Kuşu|Kule Kedisi|Taş Yürek|Işıltı|Tek taraf|Bronze|Silver|Gold|Platinum|Diamond|Master|Challenger|Bronze Silver|Spam|Sekil|Hoook!?|Google|Apple|Bearer|Escape|Enter|Content-Type|ParentalGuidance|IntersectionObserver|DOMContentLoaded|Aa1 .*|Hikâye haritası çizilemedi)$/; // yapay rakip adları, rank adları, tarayıcı adları, geliştirici iletisi
let duz = 0;
for (const f of ['game', 'screens', 'takim', 'arkadas', 'canli', 'hesap-ekran', 'kapisma', 'rank', 'gorevler', 'ekonomi', 'pass', 'notlar', 'oda'].filter(f => fs.existsSync(path.join(__dirname, '..', 'js', f + '.js')))) oku('js/' + f + '.js').split('\n').forEach((l, i) => {
  for (const p of l.replace(/(^|\s)\/\/ .*$/, '').matchAll(/'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)"/g)) for (const a of (p[1] === undefined ? p[2] : p[1]).replace(/\\(.)/g, '$1').replace(/<[^>]*>/g, '|').split('|').map(x => x.trim())) {
    if (!/^[A-ZÇĞİÖŞÜ][^=;(){}<>"]*[a-zçğıöşü]{2}/.test(a) || /["=;]/.test(a) || OZEL.test(a)) continue; duz++; ok(a in S, f + '.js:' + (i + 1) + ': İngilizcesi yok: ' + a); } });
ok(duz > 300, 'düz metinler okundu (' + duz + ')');
// v0.99.167: görevlerin durduğu sayfanın adı "Bugün" (EN Today). Oyuncuyu oraya yollayan metin eski adı ("Görevler sekmesinde", "in Missions") söylemez.
// "Görevler" özelliğin adı olarak kalır (açılış tabelası, sezon hapı).
{ const h = oku('index.html'), sayfa = /id="ekGorevler"[^]*?<h2>([^<]+)<\/h2>/.exec(h)[1]; ok(sayfa === 'Bugün' && S[sayfa] === 'Today' && /anaGorevBaslik'\)\.textContent = 'Bugün'/.test(oku('js/screens.js')), 'sayfanın adı ana ekranda ve başlıkta Bugün / Today');
  const ESKI = /Görevler(?:\\?['’](?:den|de|da|dan)| sekme| sayfa| ekran)/, ESKI_EN = /\b(?:in|to|from|open|the) Missions\b|\bMissions (?:tab|page|screen)\b|\bTasks?\b/;
  for (const f of ['index.html', ...fs.readdirSync(path.join(__dirname, '../js')).filter(f => /\.js$/.test(f)).map(f => 'js/' + f)]) oku(f).replace(/<!--[^]*?-->/g, '').split('\n').forEach((l, i) => { const e = ESKI.exec(l.replace(/(^|\s)\/\/ .*$/, '')); if (e) ok(false, f + ':' + (i + 1) + ': sayfanın eski adı: ' + e[0]); });
  for (const a in S) ok(!ESKI.test(a) && !ESKI_EN.test(S[a]), 'sözlükte eski ad: ' + a);
  ok(S['Görev · Bugün sayfasından al'] && S['ve {n} tane daha · Bugün sayfasında'], 'sonuç kartının iki metni sözlükte'); }
const GEN = require('../js/gen.js'); for (let i = 1; i <= 83; i++) { const h = GEN.createKisa(i).hint; if (h) ok(h in S, 'bölüm ' + i + ' ipucunun İngilizcesi yok'); }
console.log(hata ? hata + ' HATA / ' + n : 'Tamam: yazı düzeni, ' + n + ' denetim'); process.exit(hata ? 1 : 0);
