// v0.99.139 (Fable Görev 63): Fener'de eski görünüşte kalan beş yer. Kapışma sonuç kartları sonuç kartı B'nin kalıbında (#kart.kap-b),
// ?cila=0'da kart HTML'i v0.99.138 ile harfi harfine aynı. Bütün bitişlerin taşma ve düğme ölçümü tarayıcıda yapıldı (docs/gelistirme-sureci.md).
// node tools/kapisma-karti-test.js
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const oku = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8').replace(/\r\n/g, '\n');
let n = 0, hata = 0; const ok = (c, m) => { n++; if (!c) { hata++; console.log('  HATA ' + m); } };
const kod = oku('js/game.js'), ekran = oku('js/screens.js'), css = oku('css/cila.css'), ark = oku('css/arayuz.css'), en = oku('js/dil/en.js'), html = oku('index.html');
const kes = (k, bas, son) => { const i = k.indexOf(bas), j = k.indexOf(son, i); if (i < 0 || j < 0) throw new Error('kod bulunamadı: ' + bas); return k.slice(i, j); };

// ---------- 1 · kart kalıbı ----------
const parca = kes(kod, '  function kapSinif(d)', '  var KAP_NEDEN');
const kur = cila => vm.runInNewContext('(function (SK, dl, sonucCira, sonucDugme, sonucSinif, sonucUzun) {' + parca + ' return { kapSinif, kapBas, kapBekleBas, kapDugmeler }; })')(
  cila, (t, o) => t.replace('{ad}', o && o.ad), () => '<c>', h => '<d>' + h + '</d>', () => ' o4s sk', () => '');
const K = kur(false), F = kur(true);
ok(K.kapSinif('kazandi') === 'kart sonuc kap-sonuc kazandi' && K.kapSinif('bekle') === 'kart sonuc kap-sonuc ag-bekliyor' && K.kapSinif('kayip') === 'kart sonuc kap-sonuc' && K.kapSinif('berabere') === 'kart sonuc kap-sonuc', 'kapalı: sınıflar eskisi gibi');
ok(K.kapBas('Kaybettin', 'Yarış · Ranked', 'Tepeye ilk varan kazanır') === '<div class="sonuc-bas"><h2>Kaybettin</h2><span>Yarış · Ranked · Tepeye ilk varan kazanır</span></div>', 'kapalı: başlık eskisi gibi');
ok(K.kapBas('Berabere', 'Yarış', '') === '<div class="sonuc-bas"><h2>Berabere</h2><span>Yarış · </span></div>' && K.kapBas('Tamam!', 'Öğretim 2/7 · Boşa atış') === '<div class="sonuc-bas"><h2>Tamam!</h2><span>Öğretim 2/7 · Boşa atış</span></div>', 'kapalı: nedeni boş ve nedensiz başlık eskisi gibi');
ok(K.kapBekleBas('Süre doldu', 'Ayşe') === '<div class="sonuc-bas"><span class="ag-kanca" aria-hidden="true"><i></i></span><span>Süre doldu · Ayşe bekleniyor</span></div>' && K.kapDugmeler('x') === 'x', 'kapalı: bekleme başlığı ve düğmeler eskisi gibi');
for (const d of ['kazandi', 'kayip', 'berabere', 'bekle']) ok(F.kapSinif(d).startsWith(K.kapSinif(d) + ' ') && F.kapSinif(d).endsWith(' o4s sk kap-b d-' + d), 'Fener: ' + d + ' sınıfı');
const fb = F.kapBas('Kazandın!', 'Yarış · Ranked', 'Tepeye ilk varan kazanır');
ok(['<c>', 'Kazandın!', 'Yarış · Ranked', 'Tepeye ilk varan kazanır'].every(x => fb.includes(x)), 'Fener: başlıkta aynı bilgiler (sonuç, mod, neden)'); ok(/Süre doldu/.test(F.kapBekleBas('Süre doldu', 'Ayşe')) && /Ayşe bekleniyor/.test(F.kapBekleBas('Süre doldu', 'Ayşe')), 'Fener: beklemede aynı bilgiler');
ok(F.kapDugmeler('x') === '<d>x</d>', 'Fener: düğmeler kartın altında yapışık');
// kartların hepsi ortak yoldan
const kartlar = { kapSonuc: 1, yarisAgSonuc: 2, dersSonuc: 1, yarisSonuc: 1, kapAgSonuc: 2 };
for (const [ad, say] of Object.entries(kartlar)) { const g = kes(kod, '  function ' + ad + '(', '\n  }\n'); ok((g.match(/className = kapSinif\(/g) || []).length === say && (g.match(/kapGoster\(\);/g) || []).length === say && !/[^p]showSheet|'<div class="sonuc-bas">/.test(g) && /kapDugmeler\(/.test(g), ad + ' ortak kalıpta (' + say + ' kart)'); }
ok((kod.match(/kart sonuc kap-sonuc/g) || []).length === 1, 'kap-sonuc sınıfı tek yerde kurulur');

// ---------- 2 · stil ----------
const G = css.slice(css.indexOf('v0.99.139 · Görev 63')), L = G.split('\n').filter(l => /\{/.test(l) && !/^\s*(\/\*|@keyframes)/.test(l)); ok(L.length > 60, 'stil satırları (' + L.length + ')');
ok(L.every(l => l.replace(/^@media[^{]*\{/, '').split('{')[0].split(',').every(q => !q.trim() || /^\s*html\.cila/.test(q))), 'her kural html.cila altında (?cila=0 etkilenmez)');
const B = []; L.filter(l => !/\.sonuc-isik \.odul-satir b \{ font: 700 (40px\/42|36px\/38)px/.test(l)).forEach(l => { for (const m of l.matchAll(/font(?:-size)?:[^;]*?(\d+)px/g)) B.push(+m[1]); }); ok(B.length > 25 && B.every(b => [12, 13, 15, 17, 20, 24, 28, 32].includes(b)), 'yazı boyları sekiz basamakta: ' + [...new Set(B)].join());
ok(!/(?<!gray)scale\(|text-overflow|:hover/.test(L.filter(l => !/^html\.cila #ekAna\.e2 \.ana-ust \.selam-yazi b \{/.test(l)).join('\n')), /* tek istisna: ana ekrandaki ad kısalır, "+" görünür kalır (v0.99.196) */ 'büyüme, kesik yazı ve dokunmatikte kalan :hover yok'); ok(/d-kayip \.sonuc-cira canvas \{ filter/.test(G) && /d-kazandi \.kap-satirlar \{ background: radial/.test(G) && /d-berabere \.kap-satirlar/.test(G), 'kazanınca sıcak, kaybedince sönük, berabere ayrı');
ok(/prefers-reduced-motion/.test(G) && !/kap-b/.test(ark), 'hareket azaltma var; eski görünüşün dosyasında iz yok');

// ---------- 3 · sönme etiketi, ürün zemini, deneme notu ----------
ok(/\.sk-hatir > i \{ display: none; \}/.test(G) && /\.sk-hatir \{ animation: cSolGir/.test(G), 'sönme etiketi: ip ve salınım yok, solarak girer');
ok(/c\.fillStyle = CILA \? '#0a080e' : '#1c1838'; c\.fillRect/.test(kes(ekran, '  function urunOnizle3(', '\n  }\n')) && /#ekKoleksiyon\.e3 \{[^}]*#0a080e; \}/.test(css), 'ürün zemini Koleksiyon ile aynı renk');
const dn = kes(ekran, '  function denemeNotYer()', '\n  }\n'); ok(/if \(!CILA\) return;/.test(dn) && /html\.cila\.dn-var \.ekran \{ top: calc\(var\(--dn-boy/.test(G), 'deneme notu: ekranlar altından başlar, yalnız Fener');

// ---------- 4 · yedek kodu penceresi (js/olcum.js geliştirici aracıdır, yalnız ?olcum=1; oradaki kutu kalır) ----------
for (const f of fs.readdirSync(path.join(__dirname, '..', 'js')).filter(f => f.endsWith('.js') && f !== 'olcum.js')) ok(!/(^|[^.\w$])(window\.)?(prompt|confirm|alert)\(/m.test(oku('js/' + f).replace(/\/\/.*$/gm, '')), 'tarayıcı kutusu yok: ' + f);
for (const id of ['yedekKatman', 'yedekBaslik', 'yedekMetin', 'yedekKod', 'yedekHata', 'yedekTamam', 'yedekYapistir', 'yedekKapat']) ok(html.includes('id="' + id + '"'), 'pencerede ' + id);
const y = kes(ekran, '  function yedekHata(', "  $('ipucuSifirBtn')"); const M = [...y.matchAll(/'((?:[^'\\]|\\.)*)'/g)].map(m => m[1]).filter(m => /[a-zçğıöşü]{2}/.test(m) && (/[ ]/.test(m) || /^(Kopyala|Kapat|Devam|Vazgeç|Yükle)$/.test(m)));
ok(M.length >= 14, 'pencere metinleri bulundu (' + M.length + ')'); for (const m of M) ok(en.includes("'" + m + "':"), 'sözlükte: ' + m);
const g = vm.runInNewContext('(function (save, KEY, localStorage, btoa, atob, escape, unescape) { return { ' + kes(kod, '    yedekAl: function ()', '    dailyInfo: dailyInfo,') + ' }; })');
const depo = {}, Y = g({ best: { 1: { done: true } }, ad: 'Çıra ığüş' }, 'k', { setItem: (k, v) => { depo[k] = v; } }, btoa, atob, escape, unescape), kd = Y.yedekAl();
ok(Y.yedekYukle(kd, true) === true && !('k' in depo), 'onaydan önce yalnız denetim, kayda yazılmaz'); ok(Y.yedekYukle(' ' + kd + '\n') && JSON.parse(depo.k).ad === 'Çıra ığüş', 'yükleme: boşluk kırpılır, Türkçe harfler korunur');
delete depo.k; ok(['', null, 'merhaba', 'KUYU1.', 'KUYU1.bozuk', kd.slice(0, 20), 'KUYU1.' + btoa('{"a":1}'), 'KUYU1.' + btoa('[]')].every(b => !Y.yedekYukle(b)) && !('k' in depo), 'bozuk kodlar reddedilir, kayıt değişmez');
ok(/pencereAcik\('yedekKatman'\)\) \{ yedekKapat\(\); return true; \}/.test(ekran), 'geri tuşu pencereyi kapatır');
// ---------- 5 · giriş ekranı ----------
{ const g = kes(html, 'id="ekGiris"', '</section>'), h = kes(g, '<div id="girisSosyal" hidden>', '</div>\n  </form>'); ok((h.match(/class="sosyal"/g) || []).length === 2 && /class="veya"/.test(h) && (g.match(/class="sosyal"/g) || []).length === 2, 'giriş: "yakında" diyen iki düğme ve "veya" gizli'); }
console.log(hata ? hata + ' HATA / ' + n : 'Tamam: Kapışma kartı ve Görev 63, ' + n + ' denetim'); process.exit(hata ? 1 : 0);
