// Kanca 2 birim testi (Görev 34, v0.99.105; docs/kanca2.md): dokuz kuralın her biri, süzülüş, anahtar kapalıyken eski seçim,
// anahtar açıkken gönderim yollarının ve gerçek kaydın kapalı olması. Ağ yok (sahte fetch yakalar).   node tools/kanca2-test.js
delete process.env.KANCA; delete process.env.SUZUL;
const fs = require('fs'), path = require('path');
const E = require('../js/engine.js'), K = require('../js/kapisma.js'), C = E.CFG;
let bad = 0, say = 0;
const lf = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8').replace(/\r\n/g, '\n'); // Windows çalışma kopyası CRLF olabilir
const ok = (c, m) => { say++; if (!c) { bad++; console.log('HATA:', m); } };
const SOL = 0.25, SAG = 0.75;

// Çıra (180, 1000)'de; h: halkalar [x, y, tür…]; asili: tutunulan halkanın sırası
function kur(h, o) {
  o = o || {};
  const s = E.createSim(Object.assign({ H: 2000, start: [180, 1000], rings: h, kanca2: true }, o.def));
  s.p.x = s.p.px = 180; s.p.y = s.p.py = 1000;
  if (o.vx) s.p.px = s.p.x - o.vx * C.DT; if (o.vy) s.p.py = s.p.y - o.vy * C.DT;
  if (o.asili != null) { const g = s.rings[o.asili]; s.rope = { kind: 'anchor', x: g.x, y: g.y, len: C.MIN_LEN, target: 'ring', ref: g }; }
  return s;
}
const sec = (s, f) => E.aim(s, f), no = (s, a) => s.rings.indexOf(a.ref);
const adim = (s, sn) => { for (let i = 0; i < Math.round(sn / C.DT) && s.status === 'play'; i++) E.step(s); };
const bas = (s, f) => { const a = E.k2BekleKos(s, sec(s, f)); E.press(s, a.x, a.y, { f: a.f, keep: !!a.miss, rescue: !!a.rescue }); return a; };

// ---- sabitler ----
ok(C.K2_BEKLE_SN === 0.08 && C.K2_YAKIN_V === C.NEAR_V && C.K2_YUKARI === 30 && C.K2_SUZUL_V === 0, 'sabitler');

// ---- 1: yalnız yukarı ve menzil; aşağıya hiç atılmaz; sığ/yan kademe ve engel yedeği yok ----
{ let s = kur([[100, 1150], [100, 985], [60, 600]]); // aşağıda · 15 birim yukarıda (eşik altı) · menzil dışı
  ok(sec(s, SOL).miss && !sec(s, SOL).rescue, '1: aşağıdaki, eşik altındaki ve menzil dışındaki aday değil');
  s = kur([[100, 1150]], { asili: null }); ok(sec(s, SOL).miss, '1: havada aşağıdaki halkaya atılmaz');
  s = kur([[180, 976], [100, 940], [100, 800]], { asili: 0 }); ok(no(s, sec(s, SOL)) >= 1 && sec(s, SOL).y < 976 - 30, '1: asılıyken yukarı, tutunulan noktaya göre');
  s = kur([[180, 976], [100, 950]], { asili: 0 }); ok(sec(s, SOL).miss, '1: tutunulan noktadan 26 birim yukarıdaki aday değil (Çıra\'dan 50)');
  s = kur([[60, 965]]); ok(no(s, sec(s, SOL)) === 0 && E.aim(kur([[60, 965]], { def: { kanca2: false } }), SOL).tier === 1, '1: sığ kademe yok, eşik (30) yukarıdakine yeter');
  s = kur([[100, 860], [60, 790]]); ok(no(s, sec(s, SOL)) === 0, '1: hattını başka halkanın kestiği hedef aday değil, kesen halka kendi başına aday'); }
// ---- 2: taraf Çıra'ya göre; ±40 iki yanın da adayı ----
{ const s = kur([[130, 800], [215, 830]]);
  ok(no(s, sec(s, SOL)) === 0 && no(s, sec(s, SAG)) === 1, '2: sol sol, sağ sağ');
  const t = kur([[205, 800]]); ok(no(t, sec(t, SOL)) === 0 && no(t, sec(t, SAG)) === 0, '2: 25 birim sağdaki (tam tepe) iki yandan da alınır');
  const u = kur([[225, 800]]); ok(sec(u, SOL).miss && no(u, sec(u, SAG)) === 0, '2: 45 birim sağdaki yalnız sağın adayı');
  const v = kur([[100, 800]]); v.p.x = v.p.px = 40; ok(sec(v, SOL).miss && no(v, sec(v, SAG)) === 0, '2: ekranın solundaki halka Çıra\'nın sağındaysa sağın adayı'); }
// ---- 3: basılan yanda aday yoksa boşa atış, hepsi öbür yanda olsa da ----
{ const s = kur([[290, 900], [230, 780], [320, 800]]);
  ok(sec(s, SOL).miss && sec(s, SOL).kind === 'none' && !sec(s, SOL).bekle, '3: hepsi sağda, sola basış boşa');
  ok(no(s, sec(s, SAG)) === 2, '3: aynı durumda sağ en sağdakini alır');
  const t = kur([[180, 976], [250, 800]], { asili: 0 }); ok(sec(t, SOL).miss, '3: asılıyken de'); }
// ---- 4: aynı yanda birden fazla aday: kenara en yakın ----
{ const s = kur([[120, 860], [50, 900], [90, 760]]); ok(no(s, sec(s, SOL)) === 1, '4: solda üç halka, en soldaki');
  const t = kur([[240, 860], [270, 900], [315, 800]]); ok(no(t, sec(t, SAG)) === 2, '4: sağda üç halka, en sağdaki');
  const u = kur([[100, 760], [100, 900]]); ok(no(u, sec(u, SOL)) === 1, '4: aynı hizada yakın olan');
  const e = kur([[120, 860], [50, 900], [90, 760]], { def: { kanca2: false } }); ok(no(e, sec(e, SOL)) === 0, '4: bugünkü kural aynı durumda en yakını alır'); }
// ---- 5: boşa atış: bugünkü açı, hiçbir hedefe takılmaz, akış biter, dönene kadar yeni atış yok ----
{ const s = kur([[180, 976], [110, 1110], [260, 820]], { asili: 0 }); s.combo = 4; s.chain = true;
  const yol = kur([[180, 976], [130, 914]], { asili: 0 }), eski = kur([[180, 976]], { asili: 0, def: { kanca2: false } });
  const a = bas(s, SOL), e = E.aim(eski, SOL);
  ok(a.miss && Math.abs(a.x - e.x) < 1e-6 && Math.abs(a.y - e.y) < 1e-6, '5: bugünkü boş atış açısı');
  ok(s.combo === 0 && s.misses === 1 && s.events.some(x => x.type === 'missShot'), '5: akış biter, bugünkü boş atış olayı');
  ok(E.kilitli(s), '5: kanca dönerken kilitli');
  const n = s.shots; E.release(s); E.press(s, 260, 820, { f: SAG }); ok(s.shots === n && s.hook.keep, '5: dönmeden yeni atış yok');
  yol.rings[1].soguk = 0; yol.hook = null; E.press(yol, yol.p.x - 150, yol.p.y - 260, { keep: true, f: SOL }); adim(yol, 0.3);
  ok(yol.rope && yol.rope.ref === yol.rings[0] && !yol.hook, '5: yolundaki halkaya takılmadan döner');
  ok(yol.hooks === 0, '5: tutunma sayılmaz'); }
// ---- 6: erken basış ve tampon ----
{ const uzak = d => [180 - d * 0.5, 1000 - d * Math.sqrt(0.75)]; // Çıra'dan d uzakta, 60° sol yukarı
  let s = kur([uzak(316), [300, 1100]], { vy: -420 }), a = sec(s, SOL);
  ok(a.miss && a.bekle && a.bekle.ref === s.rings[0], '6: 0,08 sn içinde menzile girecek hedef beklenir');
  const t0 = s.t; let b = bas(s, SOL); ok(!b.miss && no(s, b) === 0 && s.t - t0 <= 0.08 + 1e-6 && s.t > t0, '6: menzile girince ona atılır (' + (s.t - t0).toFixed(3) + ' sn)');
  s = kur([uzak(360), [300, 1100]], { vy: -420 }); ok(sec(s, SOL).miss && !sec(s, SOL).bekle, '6: daha erkeni beklemeden boşa atış');
  s = kur([[30, 920], [300, 1100]], { vy: 60 }); s.p.x = 330; s.p.px = 330 + 400 * C.DT;
  ok(!!sec(s, SOL).bekle, '6: yükseliyor olma şartı yok (düşerken yana uçuş)');
  s = kur([uzak(316), [300, 1100]], { vy: -420 }); a = sec(s, SOL); s.p.py = s.p.y - 200 * C.DT; b = E.k2BekleKos(s, a); ok(b.miss && s.t <= 0.08 + C.DT + 1e-6, '6: süre bitince menzilde değilse boşa atış');
  s = kur([uzak(316), [20, 900], [300, 1100]], { vy: -420 }); s.rings[1].x = 400; a = sec(s, SOL); s.rings[1].x = 20; b = E.k2BekleKos(s, a); ok(no(s, b) === 0, '6: hedef basışta sabit (sonradan beliren kenar halkasına dönmez)');
  // tampon: kilit 0,06 sn sonra bitiyor → atılır; 0,2 sn sonra bitiyor → düşer
  for (const [kalan, beklenen] of [[0.06, true], [0.2, false]]) {
    s = kur([[180, 976], [100, 860]], { asili: 0 }); s.kilitSon = s.t + kalan; s.pressed = true; a = sec(s, SOL);
    E.press(s, a.x, a.y, { f: a.f, keep: !!a.miss }); ok(!!s.tampon && !s.hook, '6: kilitliyken basış tampona girer'); adim(s, kalan + 0.03);
    ok(beklenen ? s.tamponla === 1 && !s.tampon : !s.tamponla && s.tamponDusen === 1 && !s.hook && !s.tampon, '6: kilitten ' + kalan + ' sn önceki basış ' + (beklenen ? 'atılır' : 'düşer')); } }
// ---- 7: hassas dokunuş yok ----
{ const s = kur([[120, 900], [60, 860]]), g = s.rings[0]; ok(no(s, E.aim(s, SOL, g.x, g.y)) === 1 && no(s, E.aim(s, SAG, g.x, g.y)) === -1, '7: halkanın üstüne basmak seçimi değiştirmez');
  const js = lf('js/game.js'); ok(/var hassas = !K2 && \(/.test(js), '7: oyunda fare ve kalem dahil kapalı'); }
// ---- 8: kutu istisnası ----
{ const kutu = { def: { boxes: [[110, 1100]] }, asili: 0 };
  let s = kur([[180, 976], [260, 820]], kutu); ok(sec(s, SOL).kind === 'box' && sec(s, SAG).kind === 'ring', '8: asılıyken o yanda yukarı aday yoksa alttaki kutu');
  s = kur([[180, 976], [100, 820]], kutu); ok(sec(s, SOL).kind === 'ring', '8: yukarıda aday varsa kutu değil');
  s = kur([[180, 976], [100, 820]], kutu); ok(sec(s, SAG).miss, '8: kutu öbür yandaysa boşa');
  s = kur([[260, 820]], { def: { boxes: [[110, 1100]] } }); ok(sec(s, SOL).miss, '8: havadayken kutu çekilmez');
  s = kur([[180, 976], [260, 820]], { asili: 0, def: { boxes: [[110, 1100]], endless: true } }); ok(sec(s, SOL).miss, '8: yalnız bölümlerde'); }
// ---- 9: kurtarma kancası ----
{ let s = kur([[100, 500]]); ok(sec(s, SOL).rescue && sec(s, SAG).rescue && no(s, sec(s, SAG)) === 0, '9: havada, menzilde hiç hedef yokken iki yandan da kurtarma');
  s = kur([[100, 500], [300, 1150]]); ok(sec(s, SOL).miss && !sec(s, SOL).rescue && !sec(s, SAG).rescue, '9: aşağıda menzilde halka varsa kurtarma yok');
  s = kur([[180, 976], [100, 500]], { asili: 0 }); ok(sec(s, SOL).miss && !sec(s, SOL).rescue, '9: asılıyken yok');
  s = kur([[100, 500]], { def: { kurtarmaYok: true } }); ok(sec(s, SOL).miss && !sec(s, SOL).rescue, '9: def.kurtarmaYok');
  const e = kur([[100, 500]], { def: { kanca2: false } }); ok(E.aim(e, SOL).rescue === true && E.aim(e, SOL).y === 500, '9: bugünküyle aynı hedef'); }

// ---- süzülüş ----
{ const dus = (def, vy, sn) => { const s = kur([], { vy, def: Object.assign({ H: 99999, kurtarmaYok: true }, def) }), iz = []; for (let i = 0; i < Math.round(sn / C.DT); i++) { E.step(s); iz.push((s.p.y - s.p.py) / C.DT); } return { s, iz }; };
  for (const hiz2 of [false, true]) { const y = JSON.stringify(dus({ hiz2 }, 0, 2).iz); ok(y === JSON.stringify(dus({ kanca2: false }, 0, 2).iz) && JSON.stringify(dus({ hiz2 }, 900, 1).iz) === JSON.stringify(dus({ kanca2: false }, 900, 1).iz), 'öntanımlı düşüş canlı kuralla bit bit aynı (hız 2 ' + (hiz2 ? 'açık' : 'kapalı') + ')'); } // v0.99.130
  const a = dus({ suzulV: 460 }, 0, 2).iz, ivme = a.slice(1).map((v, i) => (v - a[i]) / C.DT);
  ok(Math.max(...a) <= 461 && a[a.length - 1] > 435, 'süzülüş: düşüş 460 birim/sn\'ye yaklaşır, aşmaz (' + a[a.length - 1].toFixed(0) + ')');
  ok(ivme.every((v, i) => !i || v <= ivme[i - 1] + 2) && Math.max(...ivme.slice(1).map((v, i) => Math.abs(v - ivme[i]))) < 60, 'süzülüş: ivme yumuşakça azalır, sıçrama yok');
  const h = dus({ suzulV: 460 }, 900, 1.5).iz; ok(h.every((v, i) => !i || v <= h[i - 1] + 1e-6) && h[1] > 850 && h[h.length - 1] < 480, 'süzülüş: daha hızlı düşüyorsa yumuşakça iner');
  ok(dus({ suzulV: 250 }, 0, 2).iz.pop() < 251 && dus({ suzulV: 0 }, 0, 1.2).iz.pop() > 1000, 'süzülüş: sınır ayarlanır, 0 kapatır');
  ok(!/\bcila\b/.test(lf('js/engine.js') + lf('js/kapisma.js')), 'Fener ışığı (cila) motorda geçmez');
  ok(E.suzulOku('300') === 300 && E.suzulOku('0') === 0 && ['abc', '', '-5', '12', '99999', null, '3.5'].every(v => E.suzulOku(v) === 0), 'SUZUL: geçersiz değer yok sayılır');
  const yuk = (k2, vx, vy) => { const s = kur([], { vx, vy, def: { kanca2: k2, H: 99999, kurtarmaYok: true } }), o = []; while (s.p.y - s.p.py < 0) { E.step(s); o.push(s.p.x, s.p.y); } return JSON.stringify(o); };
  ok(yuk(true, 120, -900) === yuk(false, 120, -900), 'süzülüş: yükseliş birebir aynı');
  const yan = k2 => { const s = kur([], { vx: 90, vy: 10, def: { kanca2: k2, H: 99999, kurtarmaYok: true } }); adim(s, 0.5); return s.p.x; }; ok(yan(true) === yan(false), 'süzülüş: yatay hız aynı');
  const yay = k2 => { const s = kur([], { vy: -50, def: { kanca2: k2, H: 99999, kurtarmaYok: true } }); s.float = C.YAY_FLOAT; adim(s, 0.9); return s.p.y; }; ok(yay(true) === yay(false), 'süzülüş: yay süzülmesi aynı');
  const sal = k2 => { const s = kur([[180, 900]], { asili: 0, vx: 200, def: { kanca2: k2 } }); s.rope.len = 100; adim(s, 0.6); return s.p.x + ',' + s.p.y; }; ok(sal(true) === sal(false), 'süzülüş: ipte etkisi yok'); }

// ---- anahtar kapalı: eski seçim, alan yok ----
{ const s = E.createSim({ H: 2000, start: [180, 1000], rings: [[120, 860], [50, 900]] }); s.p.x = s.p.px = 180; s.p.y = s.p.py = 1000;
  ok(!E.K2_ACIK && !('k2' in s) && !('suzulV' in s), 'kapalı: koşuda yeni alan yok'); ok(E.aim(s, SOL).tier === 0 && s.rings.indexOf(E.aim(s, SOL).ref) === 0 && !('k2' in E.aim(s, SOL)), 'kapalı: eski kural (en yakın)');
  ok(E.aim(s, SOL, 50, 900).ref === undefined && E.aim(s, SOL, 50, 900).x === 50, 'kapalı: hassas dokunuş bugünkü gibi');
  s.rings.length = 0; s.rings.push({ x: 120, y: 1100 }); ok(E.aim(s, SOL).tier === 2, 'kapalı: aşağı kademe duruyor'); }

// ---- bot: adayı olmayan yana basmaz, aday yokken bekler ----
{ const s = kur([[180, 976], [250, 820]], { asili: 0, def: { endless: true, kurtarmaYok: true } }), b = new K.Bot({ tarz: 'temkinli', hata: 0, tepki: 0.1 }, 5);
  for (let i = 0; i < 240 && s.shots === 0; i++) { b.adim(s); E.step(s); } ok(s.shots === 1 && s.misses === 0, 'bot: aday olan yana basar');
  const t = kur([[180, 976], [250, 1100]], { asili: 0, def: { endless: true, kurtarmaYok: true, grip: 99 } }), c = new K.Bot({ tarz: 'temkinli', hata: 0, tepki: 0.1 }, 5);
  for (let i = 0; i < 240; i++) { c.adim(t); E.step(t); } ok(t.shots === 0, 'bot: aday yokken basmaz'); }

// ---- ortam anahtarı (ayrı süreçte): KANCA=2 açar, başka değer açmaz ----
{ const ko = (env, kod) => require('child_process').execFileSync(process.execPath, ['-e', kod], { cwd: path.join(__dirname, '..'), env: Object.assign({}, process.env, env) }).toString().trim();
  const kod = "const E=require('./js/engine.js');const s=E.createSim({H:9,start:[1,1]});console.log(E.K2_ACIK,s.k2,s.suzulV)";
  ok(ko({ KANCA: '2' }, kod) === 'true true 0' && ko({ KANCA: '2', SUZUL: '300' }, kod) === 'true true 300' && ko({ KANCA: '2', SUZUL: 'x' }, kod) === 'true true 0', 'KANCA=2 ve SUZUL');
  ok(ko({ KANCA: '1' }, kod) === 'false undefined undefined' && ko({}, kod) === 'false undefined undefined', 'KANCA yokken ya da başka değerken kapalı');
  const isci = "process.env={};const p=process;delete globalThis.process;const m={exports:{}};new Function('module','require',require('fs').readFileSync('./js/engine.js','utf8'))(m);p.stdout.write(String(m.exports.K2_ACIK))";
  ok(ko({ KANCA: '2' }, isci.replace('process.env={};', '')) === 'false', 'Worker benzeri ortamda (process ve window yok) kapalı'); }

// ---- nişan yardımı (v0.99.106): işaretler ve × yalnız Hikâye 1–6 ----
{ const js = lf('js/game.js');
  const al = ad => { const i = js.indexOf('  function ' + ad + '('), j = js.indexOf('\n  }\n', i), k = js.indexOf('\n', i); return js.slice(i, /\}$/.test(js.slice(i, k).trim()) ? k : j + 4); };
  const ciz = (k2, mode, levelNo, sol, sag, kap, y, her) => new Function('K2', 'mode', 'levelNo', 'K2_CIZGI_SON', 'sol', 'sag', 'kap', 'y', 'ISARET_HER', `
    var n = { isaret: 0, bos: 0, cizgi: 0, onizleme: 0, kurtarma: 0 }, sim = { status: 'play', p: { y: y }, def: { isaretY: 500 } }, DNM = null, ctx = {}, COL_SOL = '', COL_SAG = '';
    var E = { aim: function (s, f) { return f < 0.5 ? sol : sag; } };
    function nisanAcik() { return true; } function nisanCizgi() { n.cizgi++; } function marker() { n.isaret++; } function arrow() { n.isaret++; }
    function emptySide() { n.bos++; } function drawOnizleme() { n.onizleme++; } function drawRescueMarker() { n.kurtarma++; }
    ${al('dersYardim')}
    ${al('nisanYardim')}
    ${al('drawAimMarkers')}
    drawAimMarkers(0); return n;`)(k2, mode, levelNo, +/K2_CIZGI_SON = (\d+);/.exec(js)[1], sol, sag, kap, y, !!her);
  const halka = { kind: 'ring', x: 90, y: 800 }, yok = { kind: 'none', miss: true, x: 300, y: 800 }, kurt = { kind: 'ring', x: 90, y: 500, rescue: true };
  const tam = n => n.isaret === 1 && n.bos === 1 && n.cizgi === 1 && n.onizleme === 1, hic = n => !n.isaret && !n.bos && !n.cizgi && !n.onizleme;
  for (let b = 1; b <= 6; b++) ok(tam(ciz(true, 'level', b, halka, yok)), 'işaret: Hikâye ' + b + ' var');
  for (const b of [7, 12, 83, 90, 166, 201, 1001]) ok(hic(ciz(true, 'level', b, halka, yok)), 'işaret: bölüm ' + b + ' yok');
  for (const m of ['endless', 'kapisma']) for (const b of [1, 6, 40]) ok(hic(ciz(true, m, b, halka, yok)), 'işaret: ' + m + ' yok (son bölüm ' + b + ')');
  for (const [m, b] of [['level', 3], ['level', 90], ['endless', 1], ['kapisma', 1]]) ok(tam(ciz(false, m, b, halka, yok)), 'işaret: kapalıyken her yerde (' + m + ' ' + b + ')');
  // v0.99.112: öğretim dersinde açık, isaretY geçilince kapanır ve düşünce geri açılmaz; ders olmayan yarışta yok
  const drs = { ders: 7 }; ok(tam(ciz(true, 'kapisma', 1, halka, yok, drs, 900)), 'işaret: öğretim dersinde var');
  ok(hic(ciz(true, 'kapisma', 1, halka, yok, drs, 480)) && hic(ciz(true, 'kapisma', 1, halka, yok, drs, 900)), 'işaret: dersin işaret sınırından sonra kapalı kalır');
  ok(hic(ciz(true, 'kapisma', 1, halka, yok, { ders: 0 }, 900)), 'işaret: ders olmayan yarışta yok');
  // v0.99.192 (Görev 93): öntanımlı (v0.99.199, Görev 99): işaretler, × ve önizleme her yerde, nişan çizgisi yine yalnız 1–6 ve derslerde
  const cizgisiz = n => n.isaret === 1 && n.bos === 1 && n.onizleme === 1 && !n.cizgi;
  for (const [m, b] of [['level', 7], ['level', 90], ['endless', 1], ['kapisma', 1]]) ok(cizgisiz(ciz(true, m, b, halka, yok, null, 0, true)), 'isaret=1: işaret var, çizgi yok (' + m + ' ' + b + ')');
  ok(tam(ciz(true, 'level', 3, halka, yok, null, 0, true)) && tam(ciz(true, 'kapisma', 1, halka, yok, { ders: 7 }, 900, true)) && cizgisiz(ciz(true, 'kapisma', 1, halka, yok, { ders: 7 }, 480, true)), 'isaret=1: 1–6 ve derste çizgi de var, ders 7 yarısından sonra yalnız işaret');
  { const g = lf('js/gorunum.js'), kur = (arama, depo) => { const w = {}, d = Object.assign({}, depo); const doc = { documentElement: { classList: { add() {}, remove() {} } }, write() {}, head: { appendChild() {} }, createElement: () => ({}), currentScript: null };
      const st = o => ({ getItem: k => k in o ? o[k] : null, setItem: (k, v) => { o[k] = String(v); }, removeItem: k => { delete o[k]; } });
      new Function('window', 'document', 'location', 'localStorage', 'sessionStorage', g)(w, doc, { search: arama }, st(d), st({})); return { g: w.KuyuGorunum, d }; };
    const a = kur('?yaris=2', {}); ok(a.g.isaret && a.g.kanca && !('hoook.isaret' in a.d) && kur('', { ...a.d, 'hoook.isaret': '1' }).g.isaret, 'kanca 2 açıkken öntanımlı; eski deneme cihazında da açık');
    const k0 = kur('?isaret=0', a.d); ok(!k0.g.isaret && k0.g.kanca && k0.d['hoook.isaret'] === '0' && !kur('', k0.d).g.isaret && kur('?isaret=1', k0.d).g.isaret, 'isaret=0 yalnız işareti kapatır ve kalır; isaret=1 geri açar');
    ok(!kur('?isaret=1', {}).g.isaret && !kur('', {}).g.isaret && !kur('', {}).g.kanca, 'kanca 2 kapalıyken etkisi yok');
    ok(/var ISARET_HER = K2 && /.test(js), 'game.js yalnız kanca 2 ile okur');
    // göz yormama: her yerde görünen işaret büyüyüp küçülmez, dönmez, daha ince ve soluktur; bekleyen hedefinki yarı soluk. Eski kurallarda çizim aynı.
    const mk = js.split('\n  function marker(m, color, dir, t) {')[1].split('\n  }')[0], cz = (her, al, t) => { const c = { globalAlpha: al, save() {}, restore() {}, beginPath() {}, stroke() {}, setLineDash() {}, arc(x, y, r) { this.r = r; } }; new Function('ISARET_HER', 'ctx', 'arrow', 'm', 'color', 'dir', 't', mk)(her, c, () => {}, { x: 0, y: 0 }, '', 1, t); return [c.r, c.lineWidth, +c.globalAlpha.toFixed(2), c.lineDashOffset].join(); };
    ok(cz(true, 1, 0) === '17,1.8,0.8,0' && cz(true, 1, 283) === '17,1.8,0.8,0' && cz(true, .5, 100) === '17,1.8,0.4,0', 'işaret her yerdeyken durgun ve ince');
    ok(cz(false, 1, 283) === [17 * (1 + 0.08 * Math.sin(283 / 180)), 2.2, 0.9, -283 / 60].join() && cz(false, .5, 0) === [17, 2.2, 0.9, -0].join(), 'eski kurallarda işaret çizimi aynı'); }
  ok(ciz(true, 'endless', 1, kurt, kurt).kurtarma === 1, 'işaret: kurtarma kancası her yerde');
  const bos = js.split('\n').find(l => l.includes("e.type === 'missShot'")); ok(/floatText\([^;]*'bu tarafta yok'/.test(bos) && !/K2|nisanYardim/.test(bos), 'işaret: boşa atış yazısı koşulsuz'); }

// ---- metinler (v0.99.106): açıkken yeni kural, kapalıyken eski metin, iki dilde ----
{ const vm = require('vm'), oku = lf;
  const yukle = (kanca, dil) => { const w = { KuyuGorunum: { kanca } }; w.localStorage = { getItem: k => k === 'kuyu.dil' ? dil : null, setItem() {} }; w.window = w; vm.createContext(w);
    for (const f of ['js/dil/en.js', 'js/dil.js', 'js/bolumler.js']) vm.runInContext(oku(f), w); return w; };
  const A = yukle(true, 'tr'), AE = yukle(true, 'en'), K0 = yukle(false, 'tr'), K0E = yukle(false, 'en'), M = A.KuyuDil.K2_METIN, S = AE.KuyuDilSozluk.en, eskiler = Object.keys(M);
  const kaynak = ['bolumler', 'pilot', 'game'].map(f => oku('js/' + f + '.js')).join('') + oku('index.html');
  ok(K0.KuyuDil.K2_METIN === null && K0E.KuyuDil.K2_METIN === null, 'metin: kapalıyken liste yok');
  for (const e of eskiler) { const y = M[e];
    ok(kaynak.includes(e) || kaynak.includes(e.replace(/'/g, "\\'")), 'metin: kaynakta var: ' + e);
    ok(S[e] && S[y] && S[e] !== S[y], 'metin: İngilizcesi eski ve yeni için var: ' + y); ok(!(y in M), 'metin: yeni metin yeniden çevrilmez: ' + y);
    ok(A.KuyuDil.T(e) === y && AE.KuyuDil.T(e) === S[y], 'metin: açıkken yeni: ' + e); ok(K0.KuyuDil.T(e) === e && K0E.KuyuDil.T(e) === S[e], 'metin: kapalıyken eski: ' + e); }
  const topla = w => JSON.stringify(Object.keys(w).filter(k => /Bolum/.test(k)).map(k => { const B = w[k]; return Array.from({ length: 83 }, (_, i) => B.kisaBul && B.kisaBul(i + 1)); }));
  const a = topla(A), k0 = topla(K0); ok(a.length > 5000 && k0.length > 5000, 'metin: bölüm tarifleri okundu');
  ok(!/işarete bak|anlış tarafa/.test(a) && /işarete bak/.test(k0), 'metin: 1–83 tariflerinde açıkken eski metin kalmadı'); ok(!/marker|wrong side/.test(topla(AE)), 'metin: İngilizcede de'); }

// ---- gönderim ve kayıt ----
(async () => {
  const kasa = {}, istek = [];
  global.localStorage = { getItem: k => (k in kasa ? kasa[k] : null), setItem: (k, v) => { kasa[k] = String(v); }, removeItem: k => { delete kasa[k]; } };
  global.location = { hostname: 'thorehan.github.io', search: '?deneme=d1&olcum_gonder=1' }; // yayındaki adres gibi
  global.fetch = u => { istek.push(String(u)); return Promise.reject(new Error('yakalandı')); };
  process.env.KANCA = '2';
  const O = require('../js/online.js'), red = p => p.then(() => false, () => true), bekleyen = { 'b_ilk:1': [1, 5, 100] };
  kasa['kuyu.olay'] = JSON.stringify(bekleyen); kasa['kuyu.oturum'] = JSON.stringify({ uid: 'x', belge: 'b', yenile: 'y', bitis: Date.now() + 9e6 });
  const once = JSON.stringify(kasa);
  ok(!O.acik() && !O.olcumAcik() && O.kancaAcik(), 'açıkken online ve ölçüm kapalı (yayındaki adreste)');
  ok(await red(O.gonder({}, 'g-2026-12-15', 'a', 100, 5)) && await red(O.tablo('g-2026-12-15', 10)) && await red(O.oturum()) && await red(O.tamTablo('g-2026-12-15')), 'skor, tablo ve giriş istekleri reddedilir');
  O.olay('b_ilk', 2, 10); O.denemeKur('?deneme=d1'); O.denemeOturum(); O.denemeOlay('d_basla', 1); O.denemeBolum(3); O.denemeGecti(3); await O.olayGonder();
  ok(istek.length === 0, 'hiç istek çıkmadı (' + istek.length + ')'); ok(JSON.stringify(kasa) === once, 'bekleyen ölçüm kuyruğuna ve deneme kaydına yazılmadı');
  delete process.env.KANCA; ok(O.acik() && O.olcumAcik(), 'kapalıyken online bugünkü gibi açık'); await red(O.tablo('g-2026-12-15', 10)); ok(istek.length === 1, 'kapalıyken istek çıkar (yakalandı): kilit denetimi boşuna değil');
  const g = lf('js/game.js'), od = lf('js/oda.js'), ca = lf('js/canli.js');
  ok(/KEY = P2 \? 'kuyu\.kanca2\.pilot2' : PILOT \? 'kuyu\.kanca2\.pilot' : 'kuyu\.kanca2'/.test(g) && !/localStorage\.setItem\((ASIL_KEY|'kuyu\.)/.test(g) && /if \(K2D\) HY = null/.test(g), 'kayıt ayrı anahtarda, gerçek kayda ve hayalete yazan yol yok');
  // v0.99.193 (Görev 94): yeni kural kartı: denemede ve kapalıyken hiç yok; kurallar asıl oyunda geçerliyken yalnız ilerlemesi olana, bir kez
  { const gg = lf('js/gorunum.js'), ek = lf('js/screens.js'), EN = lf('js/dil/en.js');
    ok(/var kuralDeneme = (kanca|yaris), haber = hiz && !kuralDeneme;/.test(gg), 'haber: yalnız kurallar deneme değilken');
    const kur = (haber, save) => new Function('HABER', 'save', g.match(/  function ilerlemis\(\) \{.*\n/)[0] + g.match(/  function kuralHaber\(\) \{.*\n/)[0] + 'return kuralHaber;')(haber, save), s = o => Object.assign({ best: {}, maxLevel: 1, endless: { meters: 0 }, seen: {} }, o);
    ok(!kur(false, s({ best: { 1: { done: true } } }))(), 'haber: bugün çıkmaz'); ok(kur(true, s({ best: { 1: { done: true } } }))() && kur(true, s({ endless: { meters: 9 } }))() && kur(true, s({ haftalik: {} }))(), 'haber: ilerlemesi olana çıkar');
    const y = s({}), f = kur(true, y); ok(!f() && y.seen.kural === 1, 'haber: yeni oyuncuda işaretlenir'); y.best[1] = { done: true }; ok(!f(), 'haber: yeni oyuncu ilerleyince de çıkmaz'); ok(!kur(true, s({ best: { 1: {} }, seen: { kural: 1 } }))(), 'haber: bir kez');
    ok(/if \(GOR\.haber \|\| OGR\) \{\n    document\.body\.insertAdjacentHTML/.test(ek) && /SIRA\.pencere\('kural', haberAc, anada\)/.test(ek), 'haber: kapalıyken pencere kurulmaz, sıraya girer');
    for (const m of ['Kanca değişti', 'Dersleri gör', 'Bastığın yanda, yukarıdaki halkaya tutunursun.', 'O yanda halka yoksa atış boşa gider. Aşağıya atış yok.', 'Üç TAM üst üste seni fırlatır.']) ok(ek.includes("'" + m + "'") && EN.includes("'" + m + "'"), 'haber metni iki dilde: ' + m);
    ok(/if \(!K2D && kap\.agOdul\) EKO\.kazan\(save, kap\.agOdul\);/.test(g), 'yarış ödülü: denemede cüzdana yazılmaz, sonra yazılır'); }
  ok(/if \(kanca2\(\)\) return Promise\.reject/.test(od) && /if \(kanca2\(\) && !this\.tirman\) \{ var k2b/.test(od) && /this\.tirman = !!\(sec && sec\.tirman && this\.yol\)/.test(od) && /!KANCA2 && \(ACIK/.test(ca), 'oda ve canlı eşleşme kilitli (v0.99.111: yalnız ?yaris=2 tırmanma eşleşme odası istisna; skor, ölçüm, giriş yine kapalı)');
  console.log(bad ? bad + ' hata (' + say + ' denetim)' : 'Tamam: kanca 2, ' + say + ' denetim');
  process.exit(bad ? 1 : 0);
})();
