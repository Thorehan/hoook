// v0.99.76: kullanıcı girdisi olan metinler (oyuncu adı, rakip adı, oda kodu, skor tablosu adları)
// sözlük çevirisinden geçmemeli. dil.js, [data-dil-yok] içindeki düğümlere dokunmaz; bu test,
// adların yazıldığı her yerde o işaretin durduğunu denetler. ("Deneme" adı İngilizcede "Tries" oluyordu.)
// Çalıştır: node tools/ad-dil-test.js
'use strict';
var fs = require('fs'), path = require('path');
var kok = path.join(__dirname, '..');
function oku(f) { return fs.readFileSync(path.join(kok, f), 'utf8'); }
var hata = 0, gecen = 0;
function bak(ad, kosul) { if (kosul) gecen++; else { hata++; console.log('HATA: ' + ad); } }
function say(s, alt) { return s.split(alt).length - 1; }

var dil = oku('js/dil.js'), en = oku('js/dil/en.js'), html = oku('index.html');
var scr = oku('js/screens.js'), game = oku('js/game.js'), ark = oku('js/arkadas.js');

// 1) Çeviri motoru işareti tanıyor (metin düğümü ve öznitelik)
bak('dil.js data-dil-yok içini atlıyor', /closest\('\[data-dil-yok\]'\)/.test(dil) && say(dil, 'dokunma(') >= 3);
// Sorunun kendisi: sözlükte yaygın bir ad gibi görünen anahtar var (varsa işaret şart)
bak('en.js "Deneme" anahtarı (sorunun kaynağı) hâlâ sözlükte', /'Deneme'\s*:/.test(en));

// 2) Ana ekran ve Profil'deki oyuncu adı
bak('index.html selamAd data-dil-yok', /id="selamAd" data-dil-yok/.test(html));
bak('index.html pAd data-dil-yok', /id="pAd" data-dil-yok/.test(html));

// 3) Skor tablosu ve podyum adları (screens.js)
bak('screens.js adEl yardımcısı data-dil-yok koyuyor', /function adEl\(ad\) \{[^}]*setAttribute\('data-dil-yok'/.test(scr));
bak('screens.js tablo ve podyum adı adEl ile', say(scr, 'appendChild(adEl(r.ad))') === 2);
bak('screens.js ad doğrudan sr-ad metni değil', !/yeniEl\('span', 'sr-ad', r\.ad\)/.test(scr));
bak('screens.js selamAd ve pAd varsayılan adı dile göre yazıyor', say(scr, "textContent = adYazi((s.profile && s.profile.name) || 'Tırmanıcı')") === 2);

// 4) Kapışma: rakip kartı, sonuç satırları, oyun içi skor listesi (game.js)
bak('game.js adBdi yardımcısı data-dil-yok koyuyor', /function adBdi\(s\) \{.*<bdi data-dil-yok>/.test(game));
bak('game.js rakip kartı ve sonuç satırı (ağ adı) adBdi ile', say(game, 'adBdi(kapAdTemiz(M.rakip.ad))') === 2);
bak('game.js ağ sonucu rakip satırları adBdi ile', say(game, "satir('rakip', adBdi(ad),") === 4); // v0.99.111: canlı tırmanma kartı da (yarisAgSonuc)
bak('game.js skor listesi adı adBdi ile', game.indexOf("'. ' + adBdi(r.ad) + '</span>") >= 0);
bak('game.js işaretsiz rakip satırı kalmadı', !/satir\('rakip', ad,/.test(game));

// 5) Arkadaş odası: oyuncu kartları ve oda kodu (arkadas.js)
bak('arkadas.js oyuncu adları işaretli', say(ark, "'<bdi data-dil-yok>' + esc(o.ad === 'Tırmanıcı' ? tx(o.ad) : o.ad) + '</bdi>'") === 2 && !/[^(]esc\(o\.ad\)/.test(ark));
bak('arkadas.js oda kodu işaretli', ark.indexOf("<bdi data-dil-yok>' + A.kod + '</bdi></button>") >= 0);

console.log('ad-dil-test: ' + gecen + ' geçti, ' + hata + ' hata');
process.exit(hata ? 1 : 0);
