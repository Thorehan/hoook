// v0.99.148 (Fable Görev 66): Askıda takımı yalnız ?takim=1'de. Anahtar, stil sınırı ve pencere anatomisi: başlık levhası, kapatma halkası,
// birincil düğme sağda/altta, tehlikeli eylem hiçbir pencerede birincil değil. Düğmeler js/hesap-ekran.js ve index.html'den okunur.
const fs = require('fs'), path = require('path');
const oku = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8').replace(/\r\n/g, '\n'), gor = oku('js/gorunum.js'), kod = oku('js/takim.js'), css = oku('css/takim.css');
let bad = 0, say = 0; const ok = (c, m) => { say++; if (!c) { bad++; console.log('HATA: ' + m); } };

// ---------- 1) anahtar ----------
const ac = (ara, kasa0, kapali) => { const kasa = Object.assign({}, kasa0), sinif = new Set(), yazi = [], w = {};
  const depo = { getItem: a => { if (kapali) throw 0; return a in kasa ? kasa[a] : null; }, setItem: (a, v) => { if (kapali) throw 0; kasa[a] = String(v); }, removeItem: a => { if (kapali) throw 0; delete kasa[a]; } };
  const d = { documentElement: { classList: { add: x => sinif.add(x), remove: x => sinif.delete(x) } }, write: x => yazi.push(x), head: { appendChild() {} }, createElement: () => ({}), currentScript: { src: 'js/gorunum.js?v=1.2.3' } };
  new Function('window', 'location', 'localStorage', 'sessionStorage', 'document', gor)(w, { search: ara }, depo, depo, d);
  return { g: w.KuyuGorunum, kasa, sinif, yazi, d }; };
const kapaliMi = (r, m) => ok(!r.g.takim && !r.sinif.has('takim') && !r.yazi.some(x => x.includes('takim.css')), m + ': kapalı, takim.css yüklenmez');
const acikMi = (r, m) => ok(r.g.takim === true && r.sinif.has('takim') && r.sinif.has('cila') && r.yazi.length === 2 && r.yazi[1].includes('css/takim.css?v=1.2.3"'), m + ': açık, cila.css\'ten sonra');
kapaliMi(ac('', {}), 'sorgusuz'); ok(!('hoook.takim' in ac('', {}).kasa), 'sorgusuz açılış iz bırakmaz');
let r = ac('?takim=1', {}); acikMi(r, '?takim=1'); acikMi(ac('?bolum=3', r.kasa), 'cihazda kalır'); kapaliMi(ac('?cila=0', r.kasa), 'eski görünüşte'); kapaliMi(ac('?eski=1', r.kasa), '?eski=1');
r = ac('?takim=0', r.kasa); kapaliMi(r, '?takim=0'); kapaliMi(ac('', r.kasa), 'kapanınca'); kapaliMi(ac('?takim=11', {}), 'tanınmayan değer'); kapaliMi(ac('?takim=1', {}, true), 'depo kapalı');
{ const f = ac('?takim=1', {}), m = /onerror="([^"]+)"/.exec(f.yazi[1]); ok(m, 'bağlantıda hata yolu'); new Function('KuyuGorunum', 'document', m[1])(f.g, f.d); ok(!f.g.takim && f.g.cila && !f.sinif.has('takim') && f.sinif.has('cila'), 'takim.css alınamayınca Fener kalır'); }

// ---------- 2) kapalıyken etkisiz ----------
const yukle = takim => { const w = { KuyuGorunum: { takim }, KuyuScreens: { pencere: {} } }, yasak = new Proxy({}, { get() { throw new Error('belgeye dokundu'); } });
  try { new Function('window', 'document', kod)(w, yasak); } catch (e) { return e.message; } return w.KuyuTakim; };
const TK = yukle(false); ok(TK && TK.ACIK === false && TK.geri() === false && TK.donat({}) === undefined && TK.ayar() === undefined, 'kapalı: belgeye dokunmaz, kancalar boş');
ok(typeof yukle(true) === 'string', 'açık: belgeye dokunur (deneme gerçekten ayırt ediyor)');
{ const h = oku('index.html'), sw = oku('sw.js'); ok(h.indexOf('js/takim.js') > h.indexOf('js/hesap-ekran.js') && h.indexOf('js/hesap-ekran.js') > 0, 'takim.js ekranlardan sonra'); ok(sw.includes("'css/takim.css'") && sw.includes("'js/takim.js'"), 'internetsiz açılış listesinde'); }

// ---------- 3) stil: yalnız html.takim, büyüme yok, belgedeki yazı basamakları ----------
{ const s = css.replace(/\/\*[\s\S]*?\*\//g, ''), kural = []; let der = 0, bas = '', kare = 0;
  for (const c of s) { if (c === '{') { if (/@keyframes/.test(bas)) kare = der + 1; else if (!/^\s*@/.test(bas) && !kare) kural.push(bas.trim()); der++; bas = ''; } else if (c === '}') { der--; if (der < kare) kare = 0; bas = ''; } else if (c === ';' ) bas = ''; else bas += c; }
  const bol = q => { let d = 0, p = '', L = []; for (const c of q) { if (c === '(') d++; if (c === ')') d--; if (c === ',' && !d) { L.push(p); p = ''; } else p += c; } return L.concat(p); };
  ok(kural.length > 80 && der === 0, 'stil ayrıştı (' + kural.length + ' kural)'); const dis = kural.flatMap(bol).map(q => q.trim()).filter(q => !/^html\.takim[ .{]?/.test(q) && q !== 'html.takim'); ok(!dis.length, 'html.takim dışında kural: ' + dis[0]);
  ok(!/scale|zoom/.test(s), 'büyüme yok'); ok(!/:hover/.test(s), 'fare üstü kuralı yok'); ok(/prefers-reduced-motion: reduce/.test(s), 'hareket azaltma var');
  const boy = [...s.matchAll(/font: \d+ ([\d.]+)px|font-size: ([\d.]+)px/g)].map(m => +(m[1] || m[2])); ok(boy.length > 20 && boy.every(x => [12, 13, 15, 17, 20, 24, 28, 32].includes(x)), 'yazı basamakları: ' + boy.filter(x => ![12, 13, 15, 17, 20, 24, 28, 32].includes(x)));
  ok(/\.tk-kapat[^{]*\{[^}]*width: 54px;[^}]*height: 54px/.test(s), 'kapatma halkası 54 px'); }

// ---------- 3b) halka içindeki işaret: iç boşluğun en çok %60'ı, kenara değmez; asan halka oyundaki oranda ----------
{ const s = css.replace(/\/\*[\s\S]*?\*\//g, ''), g = oku('js/game.js'), govde = (son, ek) => { const L = [...s.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(m => m[1].trim().endsWith(son) && (!ek || ek.test(m[2]))); return L.length ? L[L.length - 1][2] : ''; };
  const px = (b, ad) => { const m = new RegExp('(?:^|[;\\s])' + ad + ': (-?[\\d.]+)px').exec(b); return m ? +m[1] : NaN; }, H = TK.HALKA, isaret = [];
  const koy = (ad, halka, ic, tur) => { const d = TK.bosluk(tur || 'genis', halka), o = ic / d; isaret.push(ad + ' %' + Math.round(o * 100)); ok(o > .4 && o <= .6, ad + ': işaret / iç boşluk ' + ic + ' / ' + d.toFixed(1) + ' = %' + (o * 100).toFixed(0) + ', en çok %60'); };
  ok(H.kosu.r === 9 && H.kosu.a === 4 && H.kosu.u === 2.8 && new RegExp('RING_R: ' + (H.kosu.r + 1) + '\\b').test(oku('js/engine.js')) && /lineWidth = 4; ctx\.strokeStyle = COL\.bakirKoyu;\s+ctx\.beginPath\(\); ctx\.arc\(x, y \+ 1, CFG\.RING_R - 1,/.test(g), 'asan halka koşudaki ölçüde (yarıçap 9)'); ok(TK.bosluk('kosu', 84) < 36 && TK.bosluk('genis', 84) > 53, 'geniş halkanın boşluğu 84 px\'te 35 yerine 53 px');
  const kap = govde('button.ps-geri', /--tk-genis/), svg = govde('button.ps-geri svg'); ok(kap && px(kap, 'width') === 54 && px(svg, 'width') === px(svg, 'height'), 'kapatma ve geri geniş halkada, 54 px'); koy('kapatma ve geri', px(kap, 'width'), px(svg, 'width'));
  const an = govde('.anahtar i', /--tk-genis/), kn = govde('.anahtar i::before'), h = +(/(\d+)px \d+px no-repeat/.exec(an) || [])[1], w = px(kn, 'width'); ok(px(an, 'width') === 2 * h && px(an, 'height') === h && px(govde('.anahtar', /flex: none/), 'height') >= 44, 'anahtar: iki halka yan yana, dokunma alanı 44 px'); koy('kanca', h, w);
  ok(Math.abs(px(kn, 'left') + w / 2 - h / 2) <= .5 && Math.abs(px(kn, 'top') + w / 2 - (h / 2 + h / 56)) <= .5, 'kanca halkanın ortasında'); ok(new RegExp('translateX\\(' + h + 'px\\)').test(govde('.anahtar[aria-checked="true"] i::before')), 'açıkken öteki halkanın tam ortasında');
  const dil = govde('.tk-diller i'), kor = +(/#f58a35 [\d.]+px, transparent ([\d.]+)px/.exec(govde('.tk-diller [aria-checked="true"] i')) || [])[1]; ok(/--tk-genis-kul/.test(dil), 'dil halkası geniş'); koy('dil koru', px(dil, 'width'), 2 * kor);
  const dar = [...s.matchAll(/([^{}]+)\{[^{}]*var\(--tk-halka(?:-tam|-kul)?\)/g)].map(m => m[1].trim().split(/, (?=html)/).pop()); ok(dar.length >= 1 && dar.every(q => /h2::after$|\.e-ad::after$|\.hr-tabela::after$|#ekAcilis (?:\.yukleme|#yuklemeDolgu)$|#sonmeKatman, #soruKatman\) > \.kart$|#sonmeKatman > \.kart$|\.ep-cubuk|\.(cubuk|isik-cubuk|kr-cubuk|ps-bar)\)|\.tk-cubuk|\.b-pip i|\.tk-kopuk::after|\.kp-(tabela|oy)|\.(?:kap-b|sk)(\.d-[a-z]+)?( \.(kr-cubuk|kap-satir|sonuc-(?:baslik|bas) h2).*)?$/.test(q)), 'asan halkanın içinde işaret yok (yalnız başlık levhası, ip ucu ve sonuç satırı): ' + dar.filter(q => !/ps-bar|kr-cubuk/.test(q)).join(' | '));
  // üç tuş: simge halkanın ortasında, kenar koşudaki kalınlığa yakın; satır yüksekliği düğmenin 84 px'i, halka taşar ama etikete binmez; kapalı hâl biçimle ayrılır
  const T = '.tk-tus, #tk) .anahtar', D = govde(T, /84px/), b = govde(T + '::before', /content/), ik = govde('.tk-tus, #tk) .tk-ik', /left/), hp = px(b, 'width'), orta = px(b, 'top') + hp / 2 + hp / 56, dis = H.tus.r + H.tus.k / 2; ok(/--tk-tus\)/.test(b), 'üç tuş halka'); koy('üç tuş', hp, px(ik, 'width'), 'tus');
  ok(px(D, 'width') === 84 && px(D, 'height') === 84 && px(b, 'height') === hp, 'tuş 84 px'); ok(Math.abs(px(ik, 'left') + px(ik, 'width') / 2 - 42) <= .5 && Math.abs(px(b, 'left') + hp / 2 - 42) <= .5 && Math.abs(px(ik, 'top') + px(ik, 'height') / 2 - orta) <= .5, 'simge halkanın ortasında');
  ok(orta + dis * hp / 28 <= 86 && dis + .5 <= 14, 'halka etikete binmez, çizimi kesilmez'); ok(H.tus.k * hp / 28 >= .9 * H.kosu.k * 3, 'kenar koşudaki oranın en az %90\'ı kalın (84 px\'e göre): ' + (H.tus.k * hp / 28).toFixed(1) + ' px');
  const K = T + '[aria-checked="false"]'; ok(/content/.test(govde(K + '::after')) && /rotate\(-45deg\)/.test(govde(K + '::after')) && /rotate\(9deg\)/.test(govde(K)) && px(govde('.tk-tus, #tk):has([aria-checked="false"])::before'), 'height') < px(govde('.tk-tus, #tk)::before', /content/), 'height'), 'kapalı: üstü çizili, eğik, ipi kopuk (yalnız renk değil)'); ok(/--tk-tus-kul/.test(govde(K + '::before')), 'kapalı: sönük halka');
  // Dilim 2: ilk giriş dil koru, yenileme noktaları, video onayı ve sayacı
  const kor2 = b => 2 * +(/#f58a35 [\d.]+px, transparent ([\d.]+)px/.exec(b) || [])[1], ilk = govde('button.dil-sec::before', /content/), nokta = govde('.hak-video i', /--tk-genis-kul/), tik = govde('.video-tik .ik', /width/), sayac = govde('.video-tik)', /--tk-tus\)/);
  koy('ilk giriş dil', px(ilk, 'width'), kor2(govde('button.dil-sec.secili::before'))); koy('yenileme', px(nokta, 'width'), kor2(govde('.hak-video i.var'))); koy('video onay', px(sayac, 'width'), px(tik, 'width')); koy('video sayacı', px(sayac, 'width'), +(/font: 700 (\d+)px/.exec(sayac) || [])[1], 'tus');
  // Dilim 3: ödül halkası (büyük ve yan), gün halkaları
  const gunH = govde('.takvim .gun::after', /--tk-genis-kul/), gunI = govde(':is(.ikon-ates, .kutu-cizim, .gun-damga)', /width/);
  const tam = (son, dis) => { const L = [...s.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(m => m[1].trim().endsWith(son) && !(dis && m[1].includes(dis))); return L.length ? L[0][2] : ''; }, buyuk = tam('.tk-oh', '.yan'), yan = tam('.tk-odul.yan .tk-oh'); // her boy kendi kuralından
  for (const [ad, b, i] of [['ödül', buyuk, tam('.tk-oh .ik', '.yan')], ['yan ödül', yan, tam('.tk-odul.yan .tk-oh .ik')]]) { ok(/--tk-genis-tam/.test(b) && px(b, 'width') === px(b, 'height'), ad + ' halkası geniş ve tam altın'); koy(ad, px(b, 'width'), px(i, 'width')); }
  { const pa = tam('.pa-halka'); ok(/--tk-genis-tam/.test(pa) && px(pa, 'width') === px(pa, 'height'), 'basamak etiketi halkası'); koy('basamak etiketi', px(pa, 'width'), +(/font: 700 (\d+)px/.exec(tam('.pa-halka b')) || [])[1]); }
  // dokunma alanı: takımın bütün düğme türleri en az 44 px
  for (const q of ['button.tk-kucuk', 'button.tk-bil', 'button.tk-veri', '.tk-satir', '.pa-al', '.tk-serit button', 'button.tk-birincil', 'button.dil-sec', '.tk-bas', '.tk-sekmeler, #tk) > button', '.tk-hata, #tk) > button', '.ps-geri', '.pr-duzenle']) { const L = [...s.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(m => m[1].split(/, (?=html)/).some(x => x.trim().endsWith(q)) && /min-height: (?!0)/.test(m[2])); ok(L.length && L.every(m => px(m[2], 'min-height') >= 44), q + ': en az 44 px (' + L.map(m => px(m[2], 'min-height')) + ')'); }
  ok(!/drop-shadow|100vmax/.test(s), 'parıltı gölge ya da arka plan; süzgeç yok'); ok((s.match(/repeating-linear-gradient\(140deg/g) || []).length === 1 && (s.match(/#ffbd6c, #f98232/g) || []).length === 1, 'ip ve birincil gövde tek yerde tanımlı');
  { const az = s.slice(s.indexOf('@media (prefers-reduced-motion: reduce)')).split('@media (prefers-reduced-motion: no-preference)')[0]; ok(/button \{ transition: none !important; \}/.test(az) && !/\.kapaniyor > \.kart/.test(az), 'az harekette basma kayması anında, ölü kural yok'); }
  for (const q of ['.tk-cubuk', '.tk-rozet', '.tk-sekmeler', '.tk-bos', '.tk-hata', '.tk-satir', '.tk-h']) ok(s.includes(q) && oku('docs/gorsel-dil/askida-takim.md').includes('`' + q), 'ortak parça tanımlı ve belgede: ' + q);
 ok(px(buyuk, 'width') === 108 && px(yan, 'width') === 76, 'ödül halkası 108 ve 76 px'); koy('gün', px(gunH, 'width'), px(gunI, 'width'));
  // Dilim 4: sayfaların halkası (işaret çapın sabit oranı), ilerleme ipinin kancası ucundaki halkaya sığar
  const h4 = govde('.tk-h', /--h: 56px/), i4 = +(/width: calc\(var\(--h\) \* ([\d.]+)\)/.exec(govde('.tk-h > .ik', /calc/)) || [])[1]; ok(h4 && /--tk-genis-kul/.test(h4), 'sayfa halkası geniş, kül'); for (const c of [56, 52, 44]) koy('sayfa halkası ' + c, c, c * i4);
  ok(/--tk-genis-tam/.test(govde('.tk-h.altin', /background/)) && /--tk-genis\)/.test(govde('.tk-h.bakir', /background/)), 'alınabilir altın, alınmış bakır'); ok(!/animation: (?!none)[^;]*infinite/.test(s), 'sürekli hareket yok');
  { const d4 = s.slice(s.indexOf('.tk-tahta { margin: 14px')); ok(d4.length > 20000 && !/filter: (?!none)/.test(d4), 'uzun listede süzgeç yok'); }
  ok(!/:is\([^()]*::/.test(s), ':is() içinde ::before / ::after yok (tarayıcı kuralı atar)');
  const SIMGE = (() => { const w = { KuyuGorunum: { takim: true } }; new Function('window', oku('js/ikon.js'))(w); return w.KuyuIkon.c; })();
  // v0.99.170 (Görev 74): sayfa ve pencere halkasındaki küçük çizimin görünen boyu iç boşluğun ~%55'i (çizimin en uzun kenarı / 48'lik kutu, tarayıcıda getBBox ile ölçüldü; çizim değişirse yeniden ölç)
  { const KG = { kanca: .837, kilit: .812, altin: .813, tik: .769, ates: .89, kutu: .833, oyna: .731, saat: .854, profil: .819, akis: .871, kupa: .813 }, kat = q => +(/width: calc\(var\(--h\) \* ([\d.]+)\)/.exec(govde(q, /calc/)) || [])[1], g = kat('.tk-h > .ik-c'), b = kat('.tk-h > :is(.ik-tik, .ik-oyna)');
    const L = Object.keys(KG).map(a => [a, KG[a] * (/^(tik|oyna)$/.test(a) ? b : g) * 56 / TK.bosluk('genis', 56)]); ok(L.every(x => x[1] >= .52 && x[1] <= .6), 'küçük halkada görünen çizim: ' + L.map(x => x[0] + ' %' + Math.round(x[1] * 100)).join(', '));
    const oz = require('crypto').createHash('sha1').update(Object.keys(KG).map(a => SIMGE.ciz(a, true)).join('\n')).digest('hex').slice(0, 8); ok(oz === 'cb07720a', 'küçük çizim değişmiş, görünen boyu yeniden ölç: ' + oz); }
  // v0.99.161 (Görev 70): alt panel beş ayrı halka; en az 48 px, işaret iç boşluğun %60'ını geçmez, ana ekranda Oyna dolu turuncu değil
  // v0.99.169: kutu değil görünen çizim ölçülür (koyu kontur koyu halkada görünmez): çizimin en uzun kenarı / kutu, tarayıcıda getBBox ile ölçüldü. Çizim değişirse özet tutmaz: yeniden ölç.
  const GORUNEN = { market: [.808, '1d8713bd'], dolap: [.881, 'd694add6'], kupa: [.812, 'e117db83'], profil: [.819, '8191d21c'], oyna: [.731, 'c12a6455'], gunes: [.938, 'ace6bbc8'], ay: [.85, 'fd4a88ff'], takvim: [.819, '57d0ecbc'], ayar: [.843, '27538f52'] };
  const dolu = (ad, a, kutu, bos) => { const o = GORUNEN[a][0] * kutu / bos; isaret.push(ad + ' %' + Math.round(o * 100)); ok(o >= .52 && o <= .605, ad + ': görünen çizim iç boşluğun %' + (o * 100).toFixed(0) + '\'i'); ok(require('crypto').createHash('sha1').update(SIMGE.ciz(a)).digest('hex').slice(0, 8) === GORUNEN[a][1], a + ' çizimi değişmiş: görünen oranı yeniden ölç'); };
  { const A = '#altMenu.e2.tk-alt button';
    const h = govde('.oyna-sekme .am-ik', /width: 48px/), o = govde(A + '.oyna-sekme .am-ik', /width: 58px/); ok(h && px(h, 'height') === 48 && o && px(o, 'height') === 58, 'halka 48, Oyna 58 px'); for (const a of ['market', 'dolap', 'kupa', 'profil']) dolu('alt panel ' + a, a, px(govde('.am-ik svg', /width: 26px/), 'width'), 48 - 2 * 4.5); dolu('alt panel oyna', 'oyna', px(govde('.am-ik svg', /width: 37px/), 'width'), 58 - 2 * 5);
    ok(/\.tk-alt:not\(\.ana\) button\.oyna-sekme \.am-ik,[^{]*\{[^}]*#ff8a45/.test(s) && /classList\.toggle\('ana', id === 'ekAna'\)/.test(oku('js/screens.js')), 'Oyna yalnız ana ekran dışında dolu turuncu'); ok(!/#altMenu(?!\.e2\.tk-alt)[^{]*\{[^}]*background/.test(s), 'eski kiriş kuralı kalmadı'); }
  // v0.99.162 (Dilim 7a): ana ekranın halkaları, kart kabı bir kez tanımlı, bulanık gölge yok (uzun listede kaydırma), nadirlik rengi değişmez
  for (const a of ['gunes', 'ay', 'dolap', 'takvim']) dolu('yan ' + a, a, px(govde('.e-daire > svg', /width: 26px/), 'width'), TK.bosluk('genis', px(govde('.e-mdl .e-daire', /width: 64px/), 'width'))); dolu('ayar halkası', 'ayar', px(govde('.cark-btn > svg', /width/), 'width'), TK.bosluk('genis', 44 + 10));
  { const d7 = s.slice(s.indexOf(':is(.tk-kart,'), s.indexOf('html.takim #thKat')); ok((d7.match(/:is\(\.tk-kart, /g) || []).length === 2 && /\.tk-kart\.los/.test(d7) && /\.tk-kart\.sec/.test(d7) && oku('docs/gorsel-dil/askida-takim.md').includes('`.tk-kart`'), 'kart kabı tek yerde tanımlı ve belgede');
    ok(!/filter: (?!none)/.test(d7) && !/animation: (?!none|tkSolma)/.test(d7), 'gövdelerde süzgeç ve hareket yok'); ok(!/--c-nd/.test(d7), 'nadirlik rengi değişmez');
    const kart = govde('.k3-kart, .bkart)', /linear-gradient/); ok(kart && !/0 0 \d\dpx|px \d+px \d+px rgba/.test(kart.split('box-shadow')[1]), 'kartta bulanık gölge yok'); }
  // v0.99.163 (Dilim 7b): haritada sürekli hareket yok, bulanık gölge yalnız sıradaki halkada; liste üçlü ızgara (v0.99.164)
  { const h7 = s.slice(s.indexOf('#ekHarita .hr-kiris')), hk = [...h7.matchAll(/([^{}]*\.hr-halka[^{}]*)\{([^{}]*)\}/g)]; ok(hk.length > 10 && hk.every(m => /siradaki/.test(m[1]) || !/0 0 1\dpx/.test(m[2])), 'harita halkasında bulanık gölge yok'); ok(/\.hr-halka\.siradaki::before \{ animation: none/.test(h7), 'sıradaki halkanın ışığı durağan');
    const no = govde('.bk-ust .no', /width: 36px/); ok(no && px(no, 'height') === 36 && /#ekBolumler \.liste \{ display: grid; grid-template-columns: repeat\(3,/.test(s) && /ekBolumler'\)\.classList\.add\('tk-sayfa'\)/.test(kod), 'bölüm listesi takımın sayfası, üçlü ızgara, numara halkası 36 px'); }
  // v0.99.164 (Dilim 8): duraklatma, koşu içi pencereler, sonuç kartları. Sürekli hareket, büyüme ve kart içinde süzgeç yok; HUD'a dokunulmaz
  { const d8 = css.slice(css.indexOf('Dilim 8a')), i8 = d8.indexOf('v0.99.160 · dokunuş'), k8 = d8.slice(0, i8).replace(/\/\*[\s\S]*?\*\//g, ''); ok(i8 > 0 && /Dilim 8b/.test(d8), 'Dilim 8 kuralları yerinde'); ok(!/infinite|scale\(|@keyframes(?! tkSolma)/.test(k8) && !/animation: (?!none|tkSolma)/.test(k8), 'koşu içinde yeni hareket yok'); ok(!/(^|[^-])filter: (?!none)/.test(k8), 'sonuç kartında süzgeç yok');
    ok(!/\.serit(?![-\w])|kapRay|kg-mini|hudSol|hudSag|floatText/.test(k8), 'koşu içi sayaçlara dokunulmaz'); const y = govde('.sonuc-isik .o4y .ik', /width: 44px/); ok(y && px(y, 'height') === 44, 'yıldızlar 44 px'); ok(/\.odul-satir b \{[^}]*700 32px/.test(k8), 'ödül sayısı 32 px');
    const g = oku('js/game.js'); ok(/function sonucHal\(d\) \{ return SK && d \? ' d-' \+ d : ''; \}/.test(g) && (g.match(/sonucSinif\(\) \+ sonucHal\(/g) || []).length === 3, 'kazanma ve kalma sınıfı üç kartta, yalnız görünüş');
    ok(/PEN\.duraklat = \{[^}]*halka: false/.test(kod) && ['dMuzikBtn', 'dSesBtn', 'dTitresimBtn'].every(x => kod.includes(x)), 'duraklatma takımın penceresi, ayarlar geniş halka'); }
  if (!bad) console.log('  işaret / iç boşluk: ' + isaret.join(', ')); }

// ---------- 4) anatomi: düğme düzeni ----------
const D = (L, onay) => TK.duzen(L.map(x => Object.assign({ gizli: false, not: false, simge: false, boy: (x.yazi || '').length, kapat: x.id ? ['hakKapat', 'sezonKapat'].includes(x.id) : /hs-kapat/.test(x.sinif) }, x)), onay), son = d => d.sira.filter(n => !d.fazla[n]).pop();
const denet = (ad, L, onay) => { const d = D(L, onay), P = d.rol.filter((x, n) => x === 'birincil' && !L[n].gizli).length; ok(P <= 1, ad + ': en çok bir birincil');
  L.forEach((b, n) => { if (/hs-tehlike|hs-sil/.test(b.sinif)) ok(d.rol[n] === 'tehlike', ad + ': "' + b.yazi + '" tehlikeli, birincil değil'); });
  if (P && d.say <= 2 && !L.some(b => b.not)) ok(d.rol[son(d)] === 'birincil', ad + ': birincil en sağda / altta'); ok(L.every((b, n) => !d.fazla[n] || d.rol[n] === 'ikincil'), ad + ': yalnız vazgeç gizlenir'); return d; };
{ // hesap pencereleri: bütün hâller
  const H = oku('js/hesap-ekran.js').replace("var KAPAT = { ad: 'Kapat', sinif: 'metin-btn hs-kapat'", 'var KAPAT = {'), hal = {}; H.split("goster('").slice(1).forEach(p => { const ad = p.slice(0, p.indexOf("'")), g = p.split(/\n  (?:function|\/\/|\})/)[0].split("goster('")[0], L = [];
    for (const m of g.matchAll(/\{ ad: (?:[^',]*\? )?'((?:[^'\\]|\\.)*)'((?:, (?:not|sinif): '(?:[^'\\]|\\.)*'|, logo: true)*)/g)) { const s = /sinif: '([^']*)'/.exec(m[2]); if (/not: '/.test(m[2])) L.push({ sinif: 'hs-not', yazi: 'x', not: true }); L.push({ sinif: s ? s[1] : 'genis pano-dugme krem', yazi: m[1], simge: /logo/.test(m[2]) }); }
    if (/KAPAT\]|KAPAT,/.test(g)) L.push({ sinif: 'metin-btn hs-kapat', yazi: 'Kapat' }); hal[ad] = L; });
  const bekle = ['hata', 'surum', 'karar', 'misafir', 'silYarim', 'bitti', 'bagli', 'geri', 'sil', 'misafirSil']; ok(bekle.every(k => hal[k] && hal[k].length), 'hesap hâlleri okundu: ' + Object.keys(hal).map(k => k + ' ' + hal[k].length).join(', '));
  for (const k of bekle) if (hal[k]) denet('hesap/' + k, hal[k]);
  for (const k of ['sil', 'misafirSil']) { const d = D(hal[k]); ok(hal[k][son(d)].yazi === 'Vazgeç' && d.rol[son(d)] === 'birincil', k + ': birincil "Vazgeç"'); }
  { const d = D(hal.bagli); ok(d.fazla[hal.bagli.length - 1] && d.sira[d.sira.length - 1] === hal.bagli.length - 1 && d.fazla.filter(Boolean).length === 1, 'Hesabın: "Kapat" yerine köşedeki halka'); } }
{ // yedek ve ad değiştirme: düğmeler sayfadaki sırayla
  const h = oku('index.html'), al = id => { const p = h.slice(h.indexOf('id="' + id + '"')), q = p.slice(0, p.indexOf('\n</div>')); return [...q.matchAll(/<button type="button" class="([^"]*)" id="([^"]+)"[^>]*>([^<]*)/g)].map(m => ({ sinif: m[1], id: m[2], yazi: m[3] })); };
  const y = al('yedekKatman'), s = al('secimKatman'); ok(y.length === 3 && s.length === 3, 'yedek ' + y.length + ', seçim ' + s.length + ' düğme');
  denet('yedekten yükle', y); denet('ad değiştirme', s); const d = denet('yedek son soru', y.map(b => Object.assign({}, b, { gizli: b.id === 'yedekYapistir' })), true);
  ok(y[son(d)].id === 'yedekKapat' && d.rol[y.findIndex(b => b.id === 'yedekTamam')] === 'tehlike', 'yedek son soru: birincil "Vazgeç", "Yükle" tehlikeli'); }
{ // Dilim 2: deneme hakkı ve video, görünen düğmelere göre
  const h = oku('index.html'), al = (id, gizli) => { const p = h.slice(h.indexOf('id="' + id + '"')), q = p.slice(0, p.indexOf('\n</div>')); return [...q.matchAll(/<button type="button" class="([^"]*)" id="([^"]+)"[^>]*>([^<]*)/g)].map(m => ({ sinif: m[1], id: m[2], yazi: m[3], gizli: gizli.includes(m[2]) })); };
  const rol = (L, id) => denet(L[0].id, L).rol[L.findIndex(b => b.id === id)], h1 = al('hakKatman', []), h2 = al('hakKatman', ['hakVideoBtn']), v1 = al('videoKatman', ['videoTamam']), v2 = al('videoKatman', ['videoVazgec']);
  ok(h1.length === 3 && v1.length === 2, 'hak ' + h1.length + ', video ' + v1.length + ' düğme'); ok(rol(h1, 'hakVideoBtn') === 'birincil' && rol(h1, 'hakHikayeBtn') === 'ikincil' && D(h1).fazla[2], 'deneme hakkı: birincil video; "Kapat" yerine halka');
  ok(rol(h2, 'hakHikayeBtn') === 'birincil', 'video kalmayınca tek eylem birincil'); ok(rol(v1, 'videoVazgec') === 'ikincil' && !D(v1).fazla[1], 'süren videoda "Vazgeç (ödül yok)" görünür, birincil değil'); ok(rol(v2, 'videoTamam') === 'birincil', 'video bitince "Tamam" birincil');
  ok(/videoKatman: \{[^\n]*karartma: function \(\) \{ return \$\('videoVazgec'\)\.hidden; \}/.test(kod), 'süren video karartmayla kesilmez');
  // bilgi penceresi: metin sayfadaki açıklamanın kendisi; anonim istatistik eksiksiz
  const L = /\['nisanAnahtar'[^\]]*\]/.exec(kod); ok(L, 'açıklama listesi'); for (const id of eval(L[0])) { const i = h.indexOf('id="' + id + '"'), sat = h.slice(h.lastIndexOf('<div class="ayar-satir', i), i), m = /<span[^>]*>([^<]{40,})<\/span>/.exec(sat); ok(m && kod.includes("'" + id + "'"), id + ': açıklama sayfada'); if (m && !/tamEkran/.test(id)) ok(oku('js/dil/en.js').includes(m[1].replace(/'/g, "\\'")) || oku('js/dil/en.js').includes(m[1]), id + ': açıklama çevrili'); if (id === 'istatGonderAnahtar') ok(m && /yalnız toplam sayılar/.test(m[1]) && /Kişisel veri, reklam takibi yok/.test(m[1]), 'anonim istatistik metni eksiksiz'); }
  ok(!/slice\(|substr|text-overflow|line-clamp/.test(kod.split("'click', function (e) {\n    var b = e.target.closest('[data-tk]')")[1].slice(0, 500)) && !/text-overflow|line-clamp/.test(css), 'açıklama kısaltılmaz');
  ok(/sesK: /.test(oku('js/ikon.js')) && /aria-checked="false"\] \.tk-ik:nth-of-type\(2\)/.test(css), 'kapalı Ses için ayrı hoparlör'); }
{ // Dilim 4: sayfalar. Öğeler taşınır, kimlik kaybolmaz; ödül mantığı takim.js'te yok; kapalıyken kanca boş
  const h = oku('index.html'), ek = kod.slice(kod.indexOf('// ---------- Dilim 4:')); ok(TK.sayfa('pass') === undefined, 'kapalı: sayfa kancası boş');
  for (const m of ek.slice(0, ek.indexOf('// halka: altın')).matchAll(/\$\('((?!tkBilgi)[^']+)'\)/g)) ok(h.includes('id="' + m[1] + '"'), 'sayfada var: ' + m[1]);
  ok(!/passAl|gorevAl|persist|satinAl|kusan\(|innerHTML = ''/.test(ek) && !/\.remove\(\)/.test(ek.slice(0, ek.indexOf('// ---------- Dilim 5'))), 'ödül verme ve kayıt screens.js\'te kalır'); ok(['pass', 'satir', 'bugun', 'giris', 'gorev'].every(x => new RegExp("KuyuTakim\\.sayfa\\('" + x + "'").test(oku('js/screens.js'))), 'beş kanca screens.js\'te');
  const p = h.slice(h.indexOf('id="passKatman"')), q = p.slice(0, p.indexOf('\n</div>')); ok(/id="passKilitAl" disabled/.test(q), 'satın alma kapalı'); ok(/\.pk-gor, \.pk-magaza/.test(kod), 'önizlemeler ve mağaza satırı düğme şeridine girmez');
  const d = D([{ sinif: 'ana', yazi: 'Tamam' }]); ok(d.rol[0] === 'birincil' && !d.fazla[0], 'sezon kartı: tek birincil "Tamam"'); }
{ // Dilim 5 (v0.99.157): ürün ve bölüm sayfası. Satın alma screens.js'te; fiyat ve bakiye tek bileşen (.tk-para); kapalıyken kancaların hepsi boş
  const e = oku('js/screens.js'), d5 = kod.slice(kod.indexOf('// ---------- Dilim 5: ürün'), kod.indexOf('TK.sayfa = function')), belge = oku('docs/gorsel-dil/askida-takim.md');
  ok(d5.length > 2000 && !/satinAl|kusan\(|startLevel|vitrinVideo|persist/.test(d5), 'takım satın almaz, bölüm başlatmaz'); ok(/function takim\(\) \{ var T = window\.KuyuTakim; return T && T\.ACIK \? T : null; \}/.test(e), 'kancalar yalnız takım açıkken');
  ok((d5.match(/class="tk-para/g) || []).length === 1 && /\.tk-para\.yetmez/.test(css) && /\.tk-para/.test(belge), 'fiyat ve bakiye tek bileşen, belgede'); ok(/dataset\.harca/.test(kod) && /urunKatman: \{[^\n]*karartma: false/.test(kod) && /hrKatman: \{ esc: true/.test(kod), 'harcama sırasında karartma kapatmaz');
  ok(/ekranOrani\(\)/.test(e.slice(e.indexOf('function urunOnizle()'), e.indexOf('function urunOnizle3'))), 'ürün çizimi ekran oranında (keskin)'); ok(/#bildirim\.bildirim \{ bottom: auto; top:[^}]*pointer-events: none/.test(css), 'bildirim yukarıdan iner, dokunuşu engellemez'); }
{ // Dilim 6 (v0.99.159): yarışma, kapışma, oda, maç öncesi, sonuç. Yalnız görünüş; eşleşme, oda, altın ve rank dokunulmaz
  const e = oku('js/screens.js'), ar = oku('js/arkadas.js'), h = oku('index.html'), d6 = kod.slice(kod.indexOf('// ---------- Dilim 6:'), kod.lastIndexOf('TK.sayfa = function')), belge = oku('docs/gorsel-dil/askida-takim.md');
  ok(d6.length > 5000 && !/persist|startKapisma|startYaris|\.gonder\(|KuyuOda|KuyuAg|altinVer|setTimeout|setInterval/.test(d6), 'takım maç başlatmaz, ileti göndermez, zamanlayıcı kurmaz');
  for (const x of ['kap', 'modlar', 'eksik', 'lig', 'tablo', 'oduller']) ok(new RegExp("if \\(takim\\(\\)\\) \\{? ?takim\\(\\)\\.sayfa\\('" + x + "'").test(e), 'kanca yalnız takım açıkken: ' + x);
  ok(/if \(T && T\.ACIK\) T\.sayfa\('oda'/.test(ar) && (ar.match(/takim\('(yukleniyor|durum|oda)'/g) || []).length === 3, 'oda: üç hâl, yalnız takım açıkken');
  for (const m of d6.matchAll(/\$\('((?!tk|sonucAyr|oda(Cira|Vazgec|KodTab|Cik|CikEvet|CikHayir|Sure|Baslik)'|odul)[^']+)'\)/g)) ok(h.includes('id="' + m[1] + '"'), 'sayfada var: ' + m[1]);
  for (const b of [...ar.matchAll(/durumGoster\('([^']+)'/g)].map(m => m[1])) ok(oku('js/dil/en.js').includes(b), 'oda kartı çevrili: ' + b);
  ok(/cevrimdisi/.test(d6) && /addEventListener\('online'/.test(d6) && /tk-bekle/.test(d6), 'sıralama: yükleniyor, hata, çevrimdışı ayrı'); ok(/köşe halkası kapatır/i.test(belge) && /Dilim 6/.test(belge), 'kapatma kuralı ve Dilim 6 belgede');
  for (const s of ['d-kazandi', 'd-kayip']) ok(css.includes('#kart.sk.' + s), 'sonuç rengi: ' + s); ok(/\.tk-perde/.test(css) && !/serit|kapRay|kg-mini/.test((css.split('Dilim 6: Yarışma')[1] || '').replace(/tk-serit|kap-serit|m3-serit|k3-serit/g, '')), 'koşu içi göstergelere dokunulmaz'); }
{ // Dilim 3: ödül pencereleri. Tek birincil, video ikincil, karartma kapatmaz; verme mantığı screens.js'te kalır
  const h = oku('index.html'), al = (id, gizli) => { const p = h.slice(h.indexOf('id="' + id + '"')), q = p.slice(0, p.indexOf('\n</div>')); return [...q.matchAll(/<button type="button" class="([^"]*)" id="([^"]+)"[^>]*>([^<]*)/g)].map(m => ({ sinif: m[1], id: m[2], yazi: m[3], gizli: gizli.includes(m[2]) })); };
  const tek = (ad, L, id) => { const d = denet(ad, L), G = L.map((b, n) => n).filter(n => !L[n].gizli && !d.fazla[n]); ok(G.filter(n => d.rol[n] === 'birincil').length === 1 && d.rol[L.findIndex(b => b.id === id)] === 'birincil', ad + ': tek birincil ' + id); return d; };
  const g = al('girisKatman', []), k = al('kutuKatman', []); ok(g.length === 3 && k.length === 2, 'giriş ' + g.length + ', kutu ' + k.length + ' düğme');
  { const d = tek('günlük giriş', g, 'girisAlBtn'); ok(d.rol[g.findIndex(b => b.id === 'girisVideoBtn')] === 'ikincil' && d.fazla[2], 'video ikincil, "Sonra" yerine halka'); } tek('günlük giriş, kutu günü', al('girisKatman', ['girisVideoBtn']), 'girisAlBtn');
  tek('kutu, eşya', k, 'kutuGiy'); tek('kutu, ateşböceği', al('kutuKatman', ['kutuGiy']), 'kutuTamam'); tek('altın', al('altinKatman', []), 'altinTamam'); tek('sezon sonu', al('sezonKatman', []), 'sezonAl'); tek('sezon sonu, yalnız rank', al('sezonKatman', ['sezonKapat']), 'sezonAl');
  for (const id of ['girisKatman', 'kutuKatman', 'altinKatman', 'sezonKatman']) ok(new RegExp('\\n    ' + id + ': \\{ esc: true, kapat: [^\\n]*karartma: false').test(kod), id + ': karartma kapatmaz, Esc var');
  ok(/dataset\.hediye === '1'\) e\.stopPropagation\(\); \}, true\)/.test(kod), 'hediye kartında eski karartma yolu da kapalı');
  ok(!/girisAl\(|sezonOdulAl|passSonAl|altinHediye|altinVer|kutuAc\(|girisKutuAl|kazan\(/.test(kod), 'takım ödül vermez'); ok(/#tk\) :is\(\.bocek-parca, #tk\) \{ display: none/.test(css), 'savrulan parça yok');
  ok(/tkSarkac/.test(css) && /prefers-reduced-motion: reduce\)[\s\S]*#kutuSahne\.sallan \.kutu-cizim \{ animation: none/.test(css), 'az harekette kutu sallanmaz'); }
ok(D([{ sinif: 'metin-btn', yazi: 'Vazgeç' }, { sinif: 'ana', yazi: 'Kaydet' }]).cift && !D([{ sinif: 'metin-btn', yazi: 'Sonra' }, { sinif: 'ana', yazi: 'Google ile bağla', simge: true }]).cift, 'kısa düğmeler yan yana, uzunlar alt alta');
// ---------- 4b) Dilim 9: koşu içi kısa ipler, açılış ve oyun dışı sayfalar ----------
{ const B = css.slice(css.indexOf('#oyunEkrani #kart.sk .sonuc-bas h2::before, html.takim:is(*, #tk.a.b) #oyunEkrani #kart.sk .sonuc-bas h2::after { height: 50px'));
  for (const q of ['#oyunEkrani #kart.sk .sonuc-bas h2::after', '#oyunEkrani :is(.yeni-rozet, .soru-rozet)::after', ':is(#duraklat, #kapCik).tk-perde .pano-tabela::after']) { const m = B.split(q + ' { height: ')[1] || ''; ok(parseInt(m, 10) <= 50 && /^\d+px; -webkit-mask: linear-gradient\(transparent/.test(m), 'koşu içi ip kısa ve solarak biter: ' + q); }
  const dolgu = /#ekAcilis #yuklemeDolgu \{([^}]*)\}/.exec(css); ok(dolgu && /repeat-x/.test(dolgu[1]) && !/animation: tk/.test(dolgu[1]), 'açılış göstergesi halka dizisi, sonsuz hareket yok');
  for (const f of ['hesap-sil.html', 'privacy.html', 'terms.html']) { const h = oku(f), st = /<style>([\s\S]*?)<\/style>/.exec(h)[1]; ok(!/url\((?!["']?fonts\/)/.test(st) && !/@import/.test(st) && !/<link[^>]+stylesheet/.test(h), f + ': stil sayfanın içinde, yazı tipi pakette, dış kaynak yok'); ok(/min-height: 44px/.test(st) && /:focus-visible/.test(st) && !/animation|transition/.test(st), f + ': dokunma alanı, odak çizgisi, hareket yok'); } }
// ---------- 4c) simge ailesi "C · Kuyudan" (v0.99.168, Görev 73): tek kaynak js/ikon.js, aile tek yerde seçilir ----------
{ const src = oku('js/ikon.js'), yap = takim => { const w = { KuyuGorunum: { takim } }; new Function('window', src)(w); return w.KuyuIkon; }, E = yap(false), C = yap(true), k = C.c;
  ok(E.aile === 'eski' && C.aile === 'c' && (src.match(/\.takim\b/g) || []).length === 1, 'aile tek yerde seçilir');
  // ikon.js dışında satır içi çizim yok; izinli liste: ad → en çok kaç tane
  const IZIN = { 'js/game.js': [['devam sayacı', /^<svg viewBox="0 0 44 44"><circle/, 1], ['öğretici sahne', /^<svg viewBox="0 0 240 140"/, 1], ['tanıtım: oyun nesnesi', /^<svg (class="kr-cark" )?viewBox="0 0 64 64"/, 26]], 'js/hesap-ekran.js': [['Google işareti', /^<svg class="hs-g"/, 1]],
    'js/odul-ciz.js': [['ödül çizimi: boy değişimi', /^<svg ', '<svg /, 1], ['ödül çizimi: boy değişimi', /^<svg xmlns="[^"]+" width="96"/, 1]], 'js/screens.js': [['sezon yayı', /^<svg class="ps-yay"/, 1], ['nadirlik', /^<svg viewBox="0 0 16 16" aria-hidden="true">' \+ \(ND_YOL/, 1], ['harita ipleri', /^<svg class="hr-(ipler|atis)"/, 2]],
    'js/takim.js': [['halka, kanca, ip zemini', /^<svg xmlns=[^>]+viewBox="' \+ vb/, 1], ['lig rozeti', /^<svg class="ik" viewBox="2 1.500 20 21"/, 1]], 'index.html': [['öğretici el', /^<svg viewBox="-30 -12 64 100"/, 1], ['koşu içi bayrak', /^<svg class="kr-bayrak"/, 1], ['Hoook! harfleri', /^<svg class="tb-harf/, 6]] };
  for (const f of fs.readdirSync(path.join(__dirname, '../js')).filter(f => /\.js$/.test(f) && f !== 'ikon.js').map(f => 'js/' + f).concat('index.html')) { const t = oku(f), say = {};
    for (const m of t.matchAll(/<svg[ >]/g)) { const p = t.slice(m.index, m.index + 160), z = (IZIN[f] || []).find(z => z[1].test(p)); if (!z) { ok(false, f + ': satır içi çizim: ' + p.slice(0, 90)); continue; } say[z[1]] = (say[z[1]] || 0) + 1; }
    for (const z of IZIN[f] || []) ok(say[z[1]] >= 1 && say[z[1]] <= z[2], f + ' izinli: ' + z[0] + ' ' + say[z[1]]); }
  // her kavram iki ailede de var
  const esk = a => k.O[a] || k.VAR(a) || k.TUR[1][a], c2 = a => k.ADLAR.includes(a); ok(k.ADLAR.length >= 65, 'C ailesi ' + k.ADLAR.length + ' kavram');
  for (const [L, ad] of [[k.CAD, 'ad'], [k.CO, 'çizim'], [k.CTUR, 'tür']]) for (const a in L) ok(esk(a) && c2(L[a]), ad + ' iki ailede: ' + a + ' → ' + L[a]);
  const bag = new Set(['yildizBos'].concat(...[k.CAD, k.CO, k.CTUR].map(L => Object.values(L)))); ok(k.ADLAR.every(a => bag.has(a)), 'eski karşılığı olmayan: ' + k.ADLAR.filter(a => !bag.has(a))); ok(k.KUCUK.every(c2), 'küçük çizimin büyüğü var');
  ok(k.TUR.slice(0, 2).every(T => Object.keys(k.CTUR).every(t => T[t])), 'eşya türleri eski ailede tam');
  // iki yönde de istenen ad çiziliyor; koşu içi sayaçlar iki görünüşte aynı
  for (const a in k.CAD) { ok(/ik-c"/.test(C.svg(a)) && !/ik-c/.test(E.svg(a)) && E.svg(a).length > 60, 'svg ' + a); ok(C.svg(a, '', 0, 'eski') === E.svg(a) && C.e(a, 16, { tur: 'd', aile: 'eski' }) === E.e(a, 16, { tur: 'd' }), 'koşu içi eski çizim: ' + a); }
  for (const a in k.O) ok(E.al(a) === k.O[a] && (k.CO[a] ? /<use href="#ikc-/.test(C.al(a)) : C.al(a) === E.al(a)), 'al ' + a);
  ok(/#ikc-ates-k"/.test(C.svg('ates', '', 16)) && /#ikc-ates"/.test(C.svg('ates', '', 24)) && /#ikc-yildizBos-k/.test(C.yildizlar(0)), '20 px ve altında küçük çizim');
  for (const a of ['carpi', 'bilgi', 'ileri', 'yenile-t', 'h-yenile', 'ok']) ok(k.O[a] && !k.CO[a], 'değişmeyen işaret: ' + a); ok(!Object.keys(k.CAD).some(a => /^(n_|og)|duraklat/.test(a)), 'oyun nesneleri ailede değil');
  // kazanılmamış yıldız içi boş, yalnız kenar (v0.99.169): "3'te 2" bir bakışta okunur
  for (const kk of [false, true]) ok(!/fill="#/.test(k.ciz('tacBos', kk)) && /stroke="#c2a482"/.test(k.ciz('tacBos', kk)), 'boş taç çerçeveli' + (kk ? ', küçük' : '')); // v0.99.170
  for (const kk of [false, true]) ok(!/fill="#/.test(k.ciz('yildizBos', kk)) && /stroke="#c2a482"/.test(k.ciz('yildizBos', kk)), 'boş yıldız çerçeveli' + (kk ? ', küçük' : ''));
  // tek renk + en çok bir vurgu: dolgu renkleri (hat ve gölge dışında) en çok üç; para birimleri işaretini korur
  const renk = a => [...new Set([...k.ciz(a).matchAll(/fill="(?:var\([^,]+, )?(#[0-9a-f]{6})/g)].map(m => m[1]))]; ok(k.ADLAR.every(a => renk(a).length <= 4), 'renk kalabalığı: ' + k.ADLAR.filter(a => renk(a).length > 4).map(a => a + ' ' + renk(a)));
  ok(!/<(image|text|filter|linearGradient)/.test(k.ADLAR.map(a => k.ciz(a) + k.ciz(a, true)).join('')), 'düz çizim: yazı, resim, geçiş yok');
  // anahtarsız oyunun çizimleri donuk: v0.99.167'deki DOM ile bire bir karşılaştırıldı (Görev 73). Bilerek değiştirilirse özet yenilenir.
  const oz = require('crypto').createHash('sha1').update(Object.keys(k.O).filter(a => !/^(ors|cicek|sezon)$/.test(a)).sort().map(a => E.al(a)).concat(Object.keys(k.CAD).sort().map(a => E.svg(a) + E.e(a, 16) + E.e(a, 24) + E.e(a, 40) + E.e(a, 24, { tur: 'd' })), Object.keys(k.CTUR).map(t => E.tur(t) + E.turKucuk(t)), [0, 1, 2].map(i => E.kartYildiz(i < 2, i)), E.yildizlar(2)).join('\n')).digest('hex').slice(0, 12);
  ok(oz === 'b6eff83ee9ef', 'eski çizim değişmiş: ' + oz);
  const h = oku('index.html'); for (const m of h.matchAll(/data-iks="([^"]+)"/g)) ok(k.O[m[1]], 'sayfadaki simge tanımlı: ' + m[1]); ok((h.match(/data-iks=/g) || []).length >= 16, 'sayfada yer tutucular');
}
// ---------- 5) yeni metinler çevrili ----------
{ const en = oku('js/dil/en.js'); for (const m of ['Bugünün ödülü', 'Yarının ödülü', 'Kutu', 'Bilgi', 'Tamam', 'Ses', 'Müzik', 'Titreşim', 'Oyuncu adı', 'Hesap', 'Dil', 'Nişan çizgisi', 'Kancanın hedefi', 'Hayalet ve rekor', 'Büyük yazı', 'Tam ekran', 'Nasıl oynanır', 'Tanıtımı yeniden izle', 'İpuçlarını yeniden göster', 'İstatistikler', 'Yedek', 'Anonim istatistik', 'Kişisel veri gönderilmez', 'Gizlilik politikası', 'Kapat', 'Vazgeç', 'Emin misin?', 'Oynanış sayıların sıfırlanır. İlerlemen, rekorların ve ödüllerin kalır.', 'Sıfırla']) ok(kod.includes("'" + m) || kod.includes('"' + m + '"') || kod.includes('>' + m) ? en.includes("'" + m + "':") : false, 'çeviri: ' + m); }
console.log(bad ? bad + ' hata / ' + say : 'Tamam: Askıda takımı, ' + say + ' denetim'); process.exit(bad ? 1 : 0);
