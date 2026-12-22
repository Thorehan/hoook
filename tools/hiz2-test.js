// Hız 2 birim testi (Görev 36, v0.99.108; docs/hiz2.md): her kuralın denetimi, anahtar kapalıyken bugünkü davranış, yerleşimin aynı kalması,
// gönderim kilidi. Ağ yok.   node tools/hiz2-test.js
for (const k of ['KANCA', 'SUZUL', 'HIZ', 'H2']) delete process.env[k];
const fs = require('fs'), path = require('path'), E = require('../js/engine.js'), C = E.CFG;
const lf = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8').replace(/\r\n/g, '\n');
let bad = 0, say = 0;
const ok = (c, m) => { say++; if (!c) { bad++; console.log('HATA:', m); } };
const vy = s => (s.p.y - s.p.py) / C.DT, vx = s => (s.p.x - s.p.px) / C.DT, adim = (s, sn) => { for (let i = 0; i < Math.round(sn / C.DT) && s.status === 'play'; i++) E.step(s); };
const hizla = (s, x, y) => { s.p.px = s.p.x - x * C.DT; s.p.py = s.p.y - y * C.DT; };
function kur(h, o) { o = o || {}; const s = E.createSim(Object.assign({ H: 9000, start: [180, 1000], rings: h || [], goal: [20, 20], kanca2: true, hiz2: true }, o.def)); s.p.x = s.p.px = 180; s.p.y = s.p.py = 1000; return s; }
// g halkasına ip: len uzunlukta, len0 ile başlamış
function ip(s, g, len, len0) { s.rope = { kind: 'anchor', x: g.x, y: g.y, len, len0: len0 || 260, target: 'ring', ref: g }; s.p.x = s.p.px = g.x; s.p.y = s.p.py = g.y + len; s.hang = 0; }
const olay = (s, tur) => s.events.filter(e => e.type === 'h2' && (!tur || e.tur === tur)).length;
const tut = (s, g) => { E.press(s, g.x, g.y, { f: g.x < s.p.x ? 0.25 : 0.75 }); for (let i = 0; i < 60 && !s.rope; i++) E.step(s); return !!s.rope; };
const H = E.h2Deger();

// ---- değerler ve anahtar ----
ok(H.asim === 1.25 && H.sure === 0.8, 'aşım tavanı ve süresi');
{ const a = E.h2Deger('seri:700,tam:300.5,yok:3,hizV:x,akis:-4'); ok(a.seri === 700 && a.tam === 300.5 && a.hizV === H.hizV && a.akis === H.akis && !('yok' in a), 'h2 metni: geçerliler alınır, bilinmeyen ve bozuk yok sayılır');
  ok(E.h2Deger('pay:3').pay === 1 && E.h2Deger('asim:9').asim === 2 && E.h2Deger('asim:0.5').asim === 1, 'h2 sınırları: pay en çok 1, aşım 1–2');
  ok(Object.keys(E.H2_AD).every(k => typeof C[E.H2_AD[k]] === 'number') && Object.keys(C).filter(k => /^H2_/.test(k)).length === Object.keys(E.H2_AD).length, 'her H2_ sabitinin kısa adı var'); }
ok(!kur([], { def: { hiz2: false } }).h2 && !E.createSim({ H: 9, start: [1, 1] }).h2 && !kur([], { def: { kanca2: false } }).h2, 'kapalıyken ve kanca 2 yokken alan yok');

// ---- 1: hız tavanı ----
{ const en = (as, x, y, def) => { const s = kur([], { def }); if (as && s.h2) s.h2As = as; hizla(s, x, y); E.step(s); return s; };
  ok(Math.abs(vy(en(0, 0, -2000)) + C.MAXV - C.G * C.DT) < 1, '1: ödül yokken yukarı hız MAXV');
  ok(Math.abs(vy(en(1, 0, -2000)) + C.MAXV * 1.25 - C.G * C.DT) < 1, '1: aşımda en çok MAXV × 1,25');
  ok(vy(en(1, 0, 2000)) === vy(en(0, 0, 2000, { hiz2: false })) && vy(en(1, 0, 2000)) <= C.MAXV + C.G * C.DT + 1, '1: aşağı hız tavanı ve süzülüş Kanca 2 ile aynı'); ok(Math.abs(vx(en(1, 2000, 0)) - C.MAXV) < 1, '1: yatay hız tavanı aynı');
  const a = en(1, 900, -1400), b = en(0, 900, -1400); ok(Math.abs(vx(a) - vx(b)) < 1e-6 && vy(a) < vy(b) - 100, '1: çaprazda yalnız yukarı bileşen aşar');
  const s = kur([]); s.h2As = H.sure + H.inis; let on = null, sicra = 0, son = 0;
  for (let i = 0; i < 180; i++) { s.p.y = 1000; hizla(s, 0, -3000); E.step(s); const v = -vy(s) + C.G * C.DT; if (on != null) sicra = Math.max(sicra, on - v); on = v; if (v > C.MAXV + 1) son = i * C.DT; }
  ok(Math.abs(son - (H.sure + H.inis)) < 0.03 && sicra < 12 && Math.abs(on - C.MAXV) < 1, '1: süre bitince tavan yumuşakça iner (' + son.toFixed(2) + ' sn, en büyük adım ' + sicra.toFixed(1) + ')');
  const t = en(1, 0, -2000, { maxV: 900 }); ok(Math.abs(vy(t) + 900 * 1.25 - C.G * C.DT) < 1, '1: def.maxV varsa aşım ona göre'); }

// ---- 2: akış: tutunuşta basamaklı küçük itiş, eşikte fırlatma, boşa atış bitirir ----
{ const dene = (combo, alevPuan, hiz2) => { const s = kur([[180, 800]], { def: { hiz2 } }); s.combo = combo - 1; s.chain = true; s.alevPuan = alevPuan; hizla(s, 0, -950); tut(s, s.rings[0]); return s; }; // ip 760 ile çeker: küçük itiş ancak bundan hızlı gelirken görünür
  const it = n => vy(dene(n, 0, false)) - vy(dene(n, 0, true));
  ok(Math.abs(it(2) - H.akis) < 1 && Math.abs(it(4) - 3 * H.akis) < 1 && Math.abs(it(30) - H.akisTop) < 1, '2: basamaklı ve tavanlı tutunma itişi (' + [it(2), it(4), it(30)].map(x => x.toFixed(0)) + ')');
  const s1 = kur([[180, 800]]), s0 = kur([[180, 800]], { def: { hiz2: false } }); tut(s1, s1.rings[0]); tut(s0, s0.rings[0]); ok(Math.abs(vy(s1) - vy(s0)) < 1e-9 && !olay(s1), '2: akışsız ilk tutunuşta itiş yok');
  for (const [n, al, v] of [[3, 3, 1], [6, 5, 1], [9, 3, 1], [4, 5, 0], [5, 5, 0], [3, 2, 0], [6, 2, 0], [6, 0, 0]]) { const s = dene(n, al, true); ok(!!s.h2AkisHak === !!v && !olay(s), '2: x' + n + ', ' + al + ' TAM → hak ' + v); }
  const birak = hak => { const s = kur([[180, 800]]); ip(s, s.rings[0], 100); hizla(s, 0, -760); s.combo = 3; s.h2AkisHak = hak; E.release(s); return s; }; // len 100: TAM penceresinin dışında, akış penceresinde
  const a = birak(true), b = birak(false); ok(olay(a, 'akis') === 1 && olay(b) === 0 && Math.abs(vy(b) - vy(a) - H.akisFirlat) < 1 && a.h2As > 1, '2: o halkadan akışla bırakınca fırlatma, aşım açılır');
  const c = kur([[180, 800]]); ip(c, c.rings[0], C.MIN_LEN); c.hang = 0.3; c.combo = 3; c.h2AkisHak = true; E.release(c); ok(!olay(c) && !c.h2AkisHak, '2: asılı kalıp bırakınca fırlatma yok');
  const d = dene(3, 3, true); E.press(d, 20, 500, { keep: true, f: 0.25 }); ok(d.combo === 0 && !olay(d), '2: boşa atış akışı bitirir, fırlatma vermez');
  const y = kur([[180, 800]], { def: { h2: 'akisYer:0' } }); y.combo = 2; y.chain = true; y.alevPuan = 3; tut(y, y.rings[0]); ok(olay(y, 'akis') === 1 && !y.h2AkisHak, '2: akisYer:0 fırlatmayı tutunma anına alır'); }

// ---- 3: üç TAM ----
{ const s = kur([[180, 800], [180, 400]]); const g = s.rings[0], tam = (len, neden) => { s.events.length = 0; ip(s, g, len); hizla(s, 0, -760); if (neden === 'repress') E.press(s, 180, 400, { f: 0.75 }); else E.release(s); s.hook = null; s.alev = 0; s.alevPuan = 0; return -vy(s) - 760; };
  const i1 = tam(60), n1 = s.h2Seri, i2 = tam(60), n2 = s.h2Seri; ok(Math.abs(i1 - H.tam) < 1 && Math.abs(i2 - H.tam) < 1 && n1 === 1 && n2 === 2 && !olay(s), '3: ilk iki TAM bugünkü türden itiş, sayaç 1 ve 2');
  const i3 = tam(60); ok(Math.abs(i3 - H.tam - H.seri) < 1 && olay(s, 'seri') === 1 && s.h2Seri === 0 && s.h2As > 1, '3: üçüncüde fırlatma, aşım açılır, sayaç baştan');
  ok(s.events.find(e => e.type === 'tam').seri === 3, '3: olay serideki sırayı taşır'); tam(60); ok(s.h2Seri === 1 && !olay(s), '3: dördüncü TAM yeni serinin birincisi');
  tam(100); ok(s.h2Seri === 0, '3: TAM olmayan bırakış sıfırlar'); tam(60); tam(100, 'repress'); ok(s.h2Seri === 0, '3: yeni basışla TAM olmayan bırakış da');
  tam(60); tam(60); E.press(s, 20, 500, { keep: true, f: 0.25 }); ok(s.h2Seri === 0, '3: boşa atış sıfırlar'); s.hook = null; tam(60); tam(60, 'repress'); ok(s.h2Seri === 2, '3: yeni basışla TAM bırakış sayılır');
  const t = kur([[180, 800]]); ip(t, t.rings[0], 60); hizla(t, 300, 400); t.h2Seri = 2; E.release(t); ok(Math.abs(-vy(t) - H.taban - H.tam - H.seri) < 1, '3: ip aşağı savurduysa bile fırlatma yukarı atar');
  ip(t, t.rings[0], 60); hizla(t, 0, 100); t.alev = 0; t.hang = 0.3; E.release(t); ok(Math.abs(-vy(t) + 100 - H.tam) < 1, '3: düz TAM bırakışta yukarı hız garantisi yok'); }

// ---- 4: son an kurtarışı: yalnız kaybedilen yükseklik ----
{ const dus = (d, o) => { o = o || {}; const s = kur([[120, 1000 + d - 150]], { def: Object.assign({ water: o.su ? 1 : 0 }, o.def) }); if (o.su) s.water = 1000 + d + o.su; E.step(s); s.p.y = s.p.py = 1000 + d; hizla(s, 0, 430); if (o.once) o.once(s); s.events.length = 0; tut(s, s.rings[0]); s.kayip = s.p.y - 1000; return s; };
  for (const d of [250, 300, 420, 600, 900]) { const s = dus(d); ok(olay(s, 'kurtar') === 1 && s.h2As === 0, '4: ' + d + ' birim düşüşte ödül, aşım açılmaz');
    ok(vy(s) * vy(s) / 2 <= C.G * s.kayip * 1.0001 && vy(s) < 0, '4: enerji: ödül hızı düşüşün başındakinden fazlasını vermez (' + d + ')');
    s.rope = null; s.rings = []; let en = s.p.y; for (let i = 0; i < 300; i++) { E.step(s); en = Math.min(en, s.p.y); } ok(en >= 1000 - 0.5, '4: ödülle çıkılan en yüksek yer düşüşün başını geçmez (' + d + ' → ' + (1000 - en).toFixed(1) + ')'); }
  ok(!olay(dus(150)), '4: kısa düşüşte yok'); ok(olay(dus(120, { su: 100 }), 'kurtar') === 1 && !olay(dus(120, { su: 300 })) && !olay(dus(30, { su: 60 })), '4: suya çok yakınken kısa düşüşte de var, düşüşsüz yok');
  ok(olay(dus(150, { def: { dusus: 520 }, once: s => { s.dusTop = 1000 - 290; } }), 'kurtar') === 1, '4: düşüş sınırına (ekran altı) çok yakınken var');
  ok(!olay(dus(400, { once: s => { E.press(s, 20, 500, { keep: true, f: 0.25 }); s.hook = null; } })), '4: aynı düşüşte boşa atış yapana yok');
  ok(!olay(dus(400, { once: s => { s.grounded = true; s.h2Tepe = s.p.y; } })), '4: yere inilen düşüş bitmiştir');
  { const s = kur([[120, 900]]); E.step(s); s.p.y = s.p.py = 1500; hizla(s, 0, 430); E.press(s, 120, 900, { f: 0.25, rescue: true }); for (let i = 0; i < 90 && !s.rope; i++) E.step(s); ok(s.rope && !olay(s), '4: kurtarma kancası (yardım) ödül almaz'); }
  { const s = dus(400, { once: z => { z.combo = 5; z.chain = true; z.alevPuan = 5; } }); ok(olay(s, 'kurtar') === 1 && !olay(s, 'akis') && !s.h2AkisHak && vy(s) * vy(s) / 2 <= C.G * s.kayip * 1.0001, '4: kurtarış ile akış itişi aynı tutunuşta toplanmaz'); }
  // Aynı merdiven, aynı oyuncu: 5. halkadan sonra d saniye basmadan düşen, hiç düşmeyenden erken varamaz
  const merdiven = Array.from({ length: 40 }, (_, i) => [i % 2 ? 110 : 250, 8700 - i * 170]);
  const tirman = (bekle, hiz2) => { const s = E.createSim({ H: 9000, start: [180, 8900], rings: merdiven, goal: [180, 1950], kanca2: true, hiz2 }); let n = 0;
    while (s.status === 'play' && s.t < 90) { if (++n === 6) { E.release(s); adim(s, bekle); }
      const L = E.aim(s, 0.25), R = E.aim(s, 0.75), a = [L, R].filter(x => !x.miss && x.kind !== 'none').sort((x, y) => x.y - y.y)[0]; if (!a) { adim(s, 0.03); if (s.rope) E.release(s); n--; if (n === 5) n = 6; continue; }
      E.press(s, a.x, a.y, { f: a.f, rescue: !!a.rescue }); for (let i = 0; i < 200 && s.status === 'play' && !(s.rope && s.rope.len <= 60); i++) E.step(s); E.release(s); adim(s, 0.08); }
    return { t: s.status === 'won' ? s.t : Infinity, k: s.h2Say ? s.h2Say.kurtar : 0 }; };
  const duz = tirman(0, true); let odul = 0, enAz = Infinity; ok(duz.t < 60, '4: merdiven düşmeden biter (' + duz.t.toFixed(2) + ' sn)');
  for (let b = 0.5; b <= 2.4; b += 0.05) { const r = tirman(b, true); odul += r.k; enAz = Math.min(enAz, r.t - duz.t); }
  ok(odul >= 10 && enAz > 0, '4: düşüp kurtaran hiç düşmeyenden erken varamaz (' + odul + ' kurtarış, en iyi hâlde ' + enAz.toFixed(2) + ' sn geride)'); }

// ---- 5: atlama kombosu yok ----
ok(!Object.keys(E.H2_AD).some(k => /atla/i.test(k)) && JSON.stringify(Object.keys(kur([]).h2Say)) === '["akis","seri","kurtar","hiz"]', '5: yalnız dört ödül; atlama kombosu yok');

// ---- 6: hız halkası: herkese aynı, hep yukarı ----
{ const hb = (x, y, bekle, len) => { const s = kur([[180, 800, 'hiz']]); ip(s, s.rings[0], len || C.MIN_LEN); hizla(s, x, y); s.hang = bekle; E.release(s); return s; }, L = [];
  for (const x of [-900, 0, 700]) for (const y of [-700, 0, 800]) for (const b of [0, 0.3, 2]) L.push(hb(x, y, b, 200)); ok(L.every(s => Math.abs(vy(s) + H.hizV) < 1 && olay(s, 'hiz') === 1 && s.h2As > 1), '6: açı, hız ve bekleme ne olursa olsun aynı yukarı hız (' + L.length + ' durum)');
  ok(Math.abs(vx(hb(800, 0, 0)) - 400) < 1, '6: yatay hızın yarısı kalır'); const s = kur([[180, 800, 'hiz']]); ip(s, s.rings[0], 24); E.press(s, 20, 500, { keep: true, f: 0.25 }); ok(!olay(s), '6: boşa atış hız halkasını ateşlemez');
  const e = kur([[180, 800, 'hiz']], { def: { endless: true, grip: 0.2, extend() {} } }); ip(e, e.rings[0], 24); e.hang = 0.199; adim(e, 0.02); ok(!e.rope && e.slips === 1 && olay(e, 'hiz') === 1, '6: eli kayan da alır');
  const z = E.createSim({ H: 9000, start: [180, 8000], endless: true, extend() {}, rings: [[100, 7800, 'hiz'], [200, 6000, 'hiz'], [100, 3700, 'hiz'], [200, 3000]], kanca2: true, hiz2: true }); E.step(z); ok(z.rings.map(r => +!!r.hiz).join('') === '1010', '6: Sonsuz\'da 4000 birimden (200 m) yakın hız halkası sıradan olur');
  const hk = E.createSim({ H: 9000, start: [180, 8000], goal: [9, 9], rings: [[100, 7800, 'hiz'], [200, 7600, 'hiz']], kanca2: true, hiz2: true }); E.step(hk); ok(hk.rings.every(r => r.hiz), '6: bölümlerde hız halkalarına dokunulmaz'); }

// ---- 7: yükseklik ----
{ const O = require('./hiz2-olcum.js'); for (const yan of [0, 120]) for (const [ad, o, k] of O.AN) { const a = O.tepe(false, Object.assign({ yan }, o), k), b = O.tepe(true, Object.assign({ yan }, o), k), ust = /3\. TAM|eşiği|asılıp/.test(ad) ? 1.5 : 1; ok(b.m >= a.m * ust - 0.05 && (!/TAM değil/.test(ad) || Math.abs(a.m - b.m) < 1e-6), '7: ' + ad + ' (' + a.m.toFixed(1) + ' → ' + b.m.toFixed(1) + ' m)'); } }
{ const s = kur([[180, 400]], { def: { dusus: 520 } }); s.dusTop = 1000; E.press(s, 180, 400, { f: 0.25, rescue: true }); adim(s, 0.3); ok(s.status === 'play' && s.rope, 'uzun kurtarma ipi tutununca "düşüş"ten yakmaz'); }

// ---- bölüm sonu: ödül kovanın üstüne atmaz ----
{ const at = (tur, uzak, endless) => { const s = kur([[180, 1000 - 60, tur]], { def: { goal: [180, 940 - uzak], endless, extend: endless ? () => {} : undefined } }); ip(s, s.rings[0], 60); hizla(s, 0, -760); s.h2Seri = 2; const y0 = s.p.y; E.release(s); s.rings = []; const v = -vy(s); let en = y0; for (let i = 0; i < 300; i++) { E.step(s); en = Math.min(en, s.p.y); } return { v, ust: (940 - uzak) - en }; };
  for (const tur of [undefined, 'hiz']) for (const u of [320, 400, 520]) { const r = at(tur, u); ok(r.ust <= 1, 'kova: ' + u + ' birim yukarıdaki kovanın üstüne çıkmaz (' + (tur || 'üç TAM') + ', ' + r.ust.toFixed(0) + ')'); }
  { const s = kur([], { def: { goal: [180, 700] } }); s.h2As = 1; hizla(s, 0, -1437); E.step(s); ok(Math.abs(-vy(s) + C.G * C.DT - C.MAXV) < 1, 'kova: taşınan aşım hızı da kovaya yakınken bugünkü tavana iner'); }
  ok(Math.abs(at(undefined, 100).v - 760 - C.TAM_ITIS) < 1, 'kova: çok yakınken bugünkü TAM itişi kadar kalır'); ok(at(undefined, 3000).v > 1500, 'kova: uzaktayken kısılmaz'); ok(at(undefined, 100, true).v > 1500, 'kova: Sonsuz\'da sınır yok'); }

// ---- ortam ve yerleşim (ayrı süreçte) ----
{ const ko = (env, kod) => require('child_process').execFileSync(process.execPath, ['-e', kod], { cwd: path.join(__dirname, '..'), env: Object.assign({}, process.env, env), maxBuffer: 1e8 }).toString().trim();
  const kod = "const E=require('./js/engine.js');const s=E.createSim({H:9,start:[1,1]});console.log(E.K2_ACIK,E.H2_ACIK,s.h2?s.h2.seri:'-')";
  ok(ko({ HIZ: '2' }, kod) === `true true ${H.seri}` && ko({ HIZ: '2', H2: 'seri:321' }, kod) === 'true true 321', 'HIZ=2 kanca 2 ile birlikte açar, H2 değerleri');
  ok(ko({ KANCA: '2' }, kod) === 'true false -' && ko({ HIZ: '1' }, kod) === 'false false -' && ko({}, kod) === 'false false -', 'HIZ yokken kapalı');
  const yer = "const G=require('./js/gen.js'),E=require('./js/engine.js'),h=require('crypto').createHash('md5');for(let n=1;n<=166;n+=3){const d=n>83?G.createKisaIkinci(n-83):G.createKisa(n);h.update(JSON.stringify([d.rings,d.rects,d.goal,d.par,d.flow]));}for(const t of [1,2,3]){const d=G.createEndless(t),s=E.createSim(Object.assign({},d,{hiz2:false}));s.water=null;for(let i=0;i<30;i++){s.p.y=s.p.py=s.p.y-900;d.extend(s);}h.update(JSON.stringify(s.rings.map(r=>[r.x,r.y,!!r.hiz,!!r.ff,!!r.firlat])));}console.log(h.digest('hex'))";
  ok(ko({ HIZ: '2', UYARLAMA: '0' }, yer) === ko({ KANCA: '2' }, yer), 'bölüm ve Sonsuz yerleşimi Kanca 2 ile aynı (bölüm örtüsü: tools/uyarlama-test.js)'); }

// ---- anahtar, kayıt ve gönderim kilidi ----
{ const gor = (ara, kasa0) => { const kasa = Object.assign({}, kasa0), ot = {}, dep = o => ({ getItem: k => (k in o ? o[k] : null), setItem: (k, v) => { o[k] = String(v); }, removeItem: k => { delete o[k]; } });
    const w = {}; new Function('window', 'location', 'localStorage', 'sessionStorage', 'document', lf('js/gorunum.js'))(w, { search: ara }, dep(kasa), dep(ot), { documentElement: { classList: { add() {} } }, write() {}, head: { appendChild() {} }, createElement: () => ({}) }); return { g: w.KuyuGorunum, kasa, ot }; };
  let r = gor('?hiz=2'); ok(r.g.hiz && r.g.kanca && r.kasa['hoook.hiz'] === '2' && !r.kasa['hoook.kanca'], '?hiz=2 açar ve kalır, kanca 2 de açık'); ok(gor('', r.kasa).g.hiz, 'sonraki açılışta da açık');
  r = gor('?hiz=0', r.kasa); ok(!r.g.hiz && !r.g.kanca, '?hiz=0 kapatır, kanca 2 tek başına kalmaz'); ok(!gor('?kanca=0', { 'hoook.hiz': '2', 'hoook.kanca': '2' }).g.hiz && gor('?hiz=0', { 'hoook.hiz': '2', 'hoook.kanca': '2' }).g.kanca, '?kanca=0 ikisini kapatır; ?hiz=0 ayrıca açılmış kanca 2\'ye dokunmaz');
  ok(gor('?hiz=2&h2=seri:700,tam:300').g.h2 === 'seri:700,tam:300' && gor('?hiz=2&h2=seri%3A700%2Ctam%3A300').g.h2 === 'seri:700,tam:300' && !gor('').g.hiz, '?h2= değerleri; parametresiz kapalı');
  process.env.HIZ = '2'; global.localStorage = { getItem: () => null, setItem() {}, removeItem() {} }; global.location = { hostname: 'thorehan.github.io', search: '' }; const O = require('../js/online.js'); ok(O.kancaAcik() && !O.acik() && !O.olcumAcik(), 'açıkken çevrimiçi gönderim kapalı'); delete process.env.HIZ; ok(!O.kancaAcik() && O.acik(), 'kapalıyken açık');
  const g = lf('js/game.js'); ok(/'deneme: hız 2': 'test: speed 2'/.test(lf('js/dil/en.js')) && /H2 \? 'deneme: hız 2'/.test(g), 'etiket iki dilde'); ok(/if \(!reduceMotion && !H2\) nefes/.test(g) && !/shake|nefes|floatText|kartAc/.test(g.slice(g.indexOf('function h2His'), g.indexOf('var h2Dolu'))), 'fırlatmada sarsıntı, yakınlaşma ve yazı yok'); }
console.log(bad ? bad + ' hata (' + say + ' denetim)' : 'Tamam: hız 2, ' + say + ' denetim'); process.exit(bad ? 1 : 0);
