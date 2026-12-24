// v0.99.136 (Fable Görev 59, Törehan B'yi seçti): sonuç kartı B yalnız ?cila=1'de. Kart kodu js/game.js'ten olduğu gibi alınır.
// Bütün bitiş türlerinde taşma, satır ve düğme ölçümü tarayıcıda yapıldı (docs/gelistirme-sureci.md). node tools/sonuc-karti-test.js
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const oku = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8').replace(/\r\n/g, '\n');
let n = 0, hata = 0; const ok = (c, m) => { n++; if (!c) { hata++; console.log('  HATA ' + m); } };
const kod = oku('js/game.js'), css = oku('css/cila.css'), en = oku('js/dil/en.js');
const kes = (bas, son) => { const i = kod.indexOf(bas), j = kod.indexOf(son, i); if (i < 0 || j < 0) throw new Error('kod bulunamadı: ' + bas); return kod.slice(i, j); };
const EN = { 'ilk geçiş': 'first clear', '2. yolculuk': '2nd journey', '2. yolculuk · yeni': '2nd journey · new', '{n}. deneme': 'try {n}' };
const kur = (cila, dil) => vm.runInNewContext('(function (window, O4, dlYer, dl) {' + kes('  function sonucSinif()', '  // Kart açıkken Çıra halkada') + ' return { SK, sonucSinif, sonucPanel, sonucIzgara, sonucSoz, sonucUzun }; })')(
  { KuyuGorunum: { cila } }, true, () => dil === 'en' ? 'en-US' : 'tr-TR', (t, o) => (dil === 'en' ? EN[t] || '??' + t : t).replace('{n}', o && o.n));
const K = kur(false), C = kur(true), I = kur(true, 'en');
ok(K.sonucSinif() === ' o4s' && C.sonucSinif() === ' o4s sk', 'sk sınıfı yalnız ?cila=1');
ok(K.sonucIzgara('M', 'A', 'S') === 'MAS', 'kapalı: madalya, ipucu, sayılar bugünkü sırada, ek kutu yok'); ok(K.sonucUzun('x'.repeat(60)) === '', 'kapalı: ek sınıf yok');
const cip = k => '<div class="istatistik">' + '<span class="cip buyuk-cip"></span>'.repeat(k) + '</div>';
ok(C.sonucIzgara('M', 'A', cip(3)) === '<div class="sonuc-izgara">M' + cip(3) + '</div>A', 'açık: tek ızgara, ipucu altında'); ok([2, 4].every(k => / cift"/.test(C.sonucIzgara('', '', cip(k)))) && [1, 3, 5, 7].every(k => !/ cift"/.test(C.sonucIzgara('', '', cip(k)))), '2 ve 4 sayı ikişer dizilir');
ok(C.sonucPanel('', '') === '' && !/si-yildiz/.test(C.sonucPanel('', 'x')) && /si-yildiz">Y<\/div>O/.test(C.sonucPanel('Y', 'O')), 'panel: yıldızsız kartta yalnız puan, pilotta yalnız yıldız');
ok(C.sonucSoz(true, 1) === 'ilk kez geçildi' && C.sonucSoz(false, 3) === '3. deneme' && C.sonucSoz(false, 1) === '' && C.sonucSoz(true, 1, true) === 'ilk kez geçildi', 'başlığın yanındaki söz (TR)');
ok(I.sonucSoz(true, 1) === 'first clear' && I.sonucSoz(false, 12, true) === '2nd journey · try 12' && I.sonucSoz(true, 1, true) === '2nd journey · new' && I.sonucSoz(false, 1, true) === '2nd journey' && I.sonucSoz(false, 1) === '', 'başlığın yanındaki söz (EN)');
for (const k of ['ilk geçiş', '2. yolculuk', '2. yolculuk · yeni']) ok(en.includes("'" + k + "': '" + EN[k] + "'"), 'sözlükte: ' + k);
ok(/class="uzun"/.test(C.sonucUzun('149. Yaylar ve Geçitler · ikinci yolculuk')) && !C.sonucUzun('14. Uzun Akış') && C.sonucUzun('Bugünün ilk puanı', 14) && !C.sonucUzun('Gün ışığı!', 14), 'uzun etiket ve başlık küçük boyda');
// stil: hepsi ?cila=1 altında; yazılar merdivende; büyüme hareketi yok
const L = css.split('\n').filter(l => l.includes('#kart.sk') && !l.startsWith('/*')); ok(L.length > 30, 'stil satırları (' + L.length + ')'); ok(L.every(l => l.trim().split('{')[0].split(',').every(q => /^\s*html\.cila\.oyun4/.test(q))), 'her kural html.cila altında');
const B = []; L.forEach(l => { for (const m of l.matchAll(/font(?:-size)?:[^;]*?(\d+)px/g)) B.push(+m[1]); }); ok(B.length > 10 && B.every(b => [12, 13, 15, 17, 20, 24, 28, 32].includes(b)), 'yazı boyları merdivende: ' + [...new Set(B)].join()); ok(!L.some(l => /scale\(|zoom/.test(l)), 'büyüme yok');
ok(!/kart\.sk/.test(oku('css/arayuz.css') + oku('css/ekranlar.css') + oku('css/kuyu.css')), 'kapalı oyunun stil dosyalarında iz yok');
// Kapışma, yarış ve öğretim kartları v0.99.139'den beri aynı kalıpta, ayrı sınıfla (kap-b): tools/kapisma-karti-test.js
ok(!/className = 'kart sonuc kap-sonuc/.test(kod) && !/kap-b/.test(kes('  function sonucSinif()', '  // Kart açıkken Çıra halkada')), 'kap-sonuc kartları kendi sınıfında (kapSinif)');
// ---------- v0.99.170 · S2 "Ayıkla" (Görev 74), yalnız ?takim=1 ----------
{ const tk = oku('js/takim.js'), ekr = oku('js/screens.js'), kes2 = (t, a, b) => { const i = t.indexOf(a), j = t.indexOf(b, i); if (i < 0 || j < 0) throw new Error('kod bulunamadı: ' + a); return t.slice(i, j); };
  const dl = (t, o) => t.replace(/\{(\w+)\}/g, (_, k) => o && k in o ? o[k] : '{' + k + '}');
  const TK = {}; vm.runInNewContext('(function (TK, window, tx) {' + kes2(tk, '  TK.sonuc = function (v)', "  if ($('kart')) $('kart').addEventListener") + '})')(TK, { KuyuIkon: { e: a => '[' + a + ']', svg: a => '[' + a + ']', al: a => '[' + a + ']' } }, dl);
  const v = { bas: '<h2>B</h2>', hedef: { b: 'HEDEF', k: 'ALT' }, ust: '<i>UST</i>', madalya: '<i>MADALYA</i>', rekor: [false, { ik: '', y: '9,9 sn', a: 'süre' }], kaz: { ates: 55, altin: 2, pp: 30, gorev: 1, basarim: 5, cubuk: '' }, tablo: true, alt: '<i>MARKET</i>', acilis: '<div class="acl-satir">KALAN</div>', ayrinti: ['HESAP', 'SAYILAR', 'ADLAR'], dugme: '<div class="sonuc-dugmeler">D</div>' };
  const H = TK.sonuc(v), [kart, ayr] = H.split('<div class="ayr" id="sonucAyr" hidden>');
  ok(ayr && ayr.startsWith('HESAPSAYILARADLAR</div><div class="sonuc-dugmeler">') && !/HESAP|SAYILAR|ADLAR/.test(kart), 'puan hesabı, sayılar ve adlar yalnız kapalı Ayrıntı\'da, düğmeler en sonda');
  ok(/aria-expanded="false" aria-controls="sonucAyr"/.test(kart) && (H.match(/ayr-b"/g) || []).length === 1, 'Ayrıntı kapalı başlar');
  const sira = ['<h2>B', 'HEDEF<small>ALT', 'UST', 'MADALYA', '9,9 sn', '+55', '+2', '+30 PP', '1 görev', '5 başarım', 'id="skorTablo"', 'MARKET', 'KALAN', 'ayr-b'].map(x => kart.indexOf(x)); ok(sira.every((x, i) => x > 0 && (!i || x > sira[i - 1]) || (!i && x === 0)), 'kartın sırası: ' + sira);
  ok(/class="rekor"[^]*<em>REKOR<\/em>/.test(kart), 'rekor sayı etiketiyle dışarıda'); ok(/s2-son"><div class="acl-satir acik"/.test(TK.sonuc(Object.assign({}, v, { acilis: '<div class="acl-satir acik">AÇ</div>' }))), '"açıldı!" satırı Ayrıntı ile yan yana');
  ok(!/s2-k|s2-tk|s2-h|skorTablo/.test(TK.sonuc({ bas: '', ayrinti: [], dugme: '' })), 'boş veri satır bırakmaz'); ok(/CUBUK/.test(TK.sonuc({ bas: '', kaz: { pp: 30, cubuk: 'CUBUK' }, ayrinti: [], dugme: '' })) && !/30 PP/.test(TK.sonuc({ bas: '', kaz: { pp: 30, cubuk: 'CUBUK' }, ayrinti: [], dugme: '' })), 'basamak atlanınca çubuk, tekrar yazı yok');
  // kazanç satırındaki toplam, Ayrıntı'daki satırların toplamı; hiçbir ad kısaltılmaz
  const kaz = SK => vm.runInNewContext('(function (SK, dl, IKS, KAZ_IK, O4, save, sim, mode, persist, introIk, INTRO, passKos, passAcik, passSatir, window) { var PASS = { sezon: a => ({ simge: a === "2027-02" ? "ors" : "kar" }) }, passAy = () => "2027-02";' + kes2(kod, '  function sezonSimge()', '  function sezonIk()') + kes2(kod, '  function kazancSayi(', '  // Dolap kısa yolu: bu koşunun') + ' return { kazancSayi, kazanimHtml, save }; })')(SK, dl, a => '[' + a + ']', { gorev: 'G', basarim: 'B' }, true, { seen: {} }, { maxCombo: 4 }, 'level', () => {}, () => 'A', { akis: { m: 'metin' } }, { pp: 30, once: { basamak: 1 }, sonra: { basamak: 1 } }, () => true, () => 'CUBUK', { innerHeight: 800 });
  const r = { kralice: 5, missions: [{ text: 'Görev adı', reward: 10 }], ach: [1, 2, 3].map(i => ({ ad: 'Başarım ' + i, kademe: 'Bronz', tier: 1, ates: 10 })) }, al = { n: 2, bugun: 2, tavan: 10 }, X = kaz(true);
  const say = X.kazancSayi(r, 7, al, 45), uzun = X.kazanimHtml(r, 7, al, { yildiz: 45 }), top = [...uzun.matchAll(/<li class="(kz-ates|kz-basarim)[^"]*">.*?<em>\+(\d+)<\/em><\/li>/g)].reduce((t, m) => t + +m[2], 0);
  ok(say.ates === 87 && top === 87 && say.altin === 2 && say.gorev === 1 && say.basarim === 3 && say.pp === 30 && say.cubuk === '', 'toplam ' + say.ates + ' = Ayrıntı ' + top); ok(/Görev adı/.test(uzun) && [1, 2, 3].every(i => uzun.includes('Başarım ' + i)) && !/kz-daha|kz-akis/.test(uzun), 'bütün adlar Ayrıntı\'da');
  ok(say.ppIk === 'ors' && /\[ors\]<b>\+30 PP/.test(TK.sonuc({ bas: '', kaz: say, ayrinti: [], dugme: '' })), 'PP sayısının simgesi sezona göre (v0.99.173)');
  ok(!X.save.seen.akis, 'S2 akış ipucunu görüldü saymaz'); const eski = X.kazanimHtml(r, 7, al); ok(/kz-akis/.test(eski) && /kz-daha/.test(eski) && X.save.seen.akis === true, 'anahtarsız kartta akış ipucu ve kısaltma bugünkü gibi');
  const oz = require('crypto').createHash('sha1').update([true, false].map(b => { const Y = kaz(b); return Y.kazanimHtml(r, 7, al) + Y.kazanimHtml({ missions: [], ach: [] }, 0, { n: 0, bugun: 10, tavan: 10 }) + Y.kazanimHtml(r, 0, null); }).join('\n')).digest('hex').slice(0, 12); ok(oz === 'c8ae84901c0d', 'anahtarsız kazanımlar değişmiş: ' + oz);
  // akış ipucu sıradaki koşunun kartında: yalnız S2'de, gösterilince işaretlenir, 1. bölümde ve Kapışma'da kart yok (öbür kartlar gibi)
  const kb = kes2(kod, '  function kosuBasiBak()', '  function kartAc(keys)'); ok(/if \(S2\(\) && gorulmedi\('akis'\) && save\.totals && save\.totals\.maxCombo >= 2\) oge\.push\('akis'\);\n    var kart = kural\.concat\(oge\)\.slice\(0, 2\)/.test(kb) && /kart\.forEach\([^]*save\.seen\[k\] = true/.test(kb), 'akış ipucu tanıtım kartında, yalnız gösterilince işaretlenir');
  ok((kod.match(/innerHTML = T2 \? T2\.sonuc\(\{/g) || []).length === 3 && /function S2\(\) \{ var T = window\.KuyuTakim; return SK && T && T\.ACIK && T\.sonuc \? T : null; \}/.test(kod), 'üç kart, yalnız ?takim=1');
  // karttan çıkan bilgiler adı geçen ekranda
  for (const [ad, q] of [['bugünün en iyisi', "tx('Bugünkü en iyin')"], ['haftanın en iyisi', "tx('en iyin {p}'"], ['seri (Yarışma)', "tx('{n} gün seri'"], ['lig ödülü', "tx('Lig ödülü')"]]) ok(kes2(tk, '  SAYFA.lig = function', '  };').includes(q), 'Yarışma\'da: ' + ad);
  ok(/\$\('pSeri'\)/.test(ekr) && /\$\('pHafta'\)/.test(ekr) && /\$\('pGunluk'\)/.test(ekr) && /tx\('Gün bitimine \{t\}'/.test(ekr), 'Profil\'de seri ve en iyiler; Yarışma\'da gün bitimi'); ok((kod.match(/ayrEk = [^\n]*yeni kuyu \{t\} sonra/g) || []).length === 2, 'yeni kuyunun süresi Ayrıntı\'da (Yarışma\'da yalnız bağlantı varken)');
  for (const m of new Set([...(kes2(tk, '  TK.sonuc = function (v)', '  // Boş, yükleniyor').matchAll(/tx\('([^']+)'/g)), ...kod.matchAll(/dl\((?:hf \? )?'([^']*(?:sıradasın|dışındasın|kaldı|yıldız: \{n\}[^']*|ligi: [^']*|\{ad\} alınabilir|Bu koşu \{t\}|Yıldız ödülü))'/g)].map(x => x[1]))) ok(en.includes("'" + m + "':"), 'sözlükte: ' + m);
  const tc = oku('css/takim.css'); for (const q of ['.s2-t {', '.ayr-b {']) ok(new RegExp('#kart\\.sk ' + q.replace('.', '\\.').replace(' {', ' \\{[^}]*min-height: 44px')).test(tc), '44 px: ' + q); }
console.log(hata ? hata + ' HATA / ' + n : 'Tamam: sonuç kartı B, ' + n + ' denetim'); process.exit(hata ? 1 : 0);
