// Tırmanma yarışı ölçümü (Görev 38, v0.99.110; docs/yaris.md). Kanca 2 + hız 2 (YARIS=2), düşen 1 sn sonra son halkaya döner (kapisma Taraf).
//   node tools/yaris-olcum.js [tohum sayısı, varsayılan 50]   → süre tablosu (kusursuz, akis, temkinli) ve tohum yayılımı
//   CATAL=1 node tools/yaris-olcum.js [deneme, 8]             → çatal tablosu: her çatal parçası kolay ve zor yoldan, tek başına
//   PARCA=1 node tools/yaris-olcum.js [deneme, 4]             → her parçanın tek başına süresi (bitirilebilirlik)
//   BOY=11000 hedef kuyu boyu (birim) denemesi
// Modeller tools/uyarlama-olcum.js'teki gibi: kusursuz (TAM penceresinde bırakır, hatasız) · akis (aynısı, %5 yanlış yan ya da duraksama)
// · temkinli (asılarak, %5 hata). Yarışta süre önemli olduğundan her basıştan önce insan tepki süresi (Kapışma botlarındaki Usta, İyi, Orta:
// 0,10 · 0,14 · 0,18 sn). Asılıyken menzilde hedef yoksa hız halkasından bırakılır (oyuncu parmağını kaldırır). Bot yarışta çatalı kendi seçer (yükseğe giden yan); CATAL ölçümü yolu zorlar.
process.env.YARIS = '2';
const E = require('../js/engine.js'), K = require('../js/kapisma.js'), Y = require('../js/yaris.js'), C = E.CFG;
const MOD = { kusursuz: ['akis', 0, 0.10], akis: ['akis', 0.05, 0.14], temkinli: ['temkinli', 0.05, 0.18] }, HATASIZ = { hatasiz: ['temkinli', 0, 0.18], degisken: ['temkinli', 0, 0.18, 1], hatali: ['akis', 0.2, 0.14] }, BIRAK = 55, MAXT = 300; // hatasiz ve degisken (tepkisi 0,11–0,25 sn arası oynar): yalnız test (tools/yaris-test.js)
const rng = Y.rng, okA = a => (a.kind !== 'none' && !a.miss) || a.bekle;
// Bir yarış koşusu. yol: { parça sırası: 'kolay' | 'zor' } çatalı zorlar. Döner: { won, t, donus, kanca }
function kos(def, model, seed, yol) {
  const [tarz, p, tepki0, oynak] = MOD[model] || HATASIZ[model], r2 = rng(seed * 131 + 7), tepki = () => oynak ? tepki0 * (0.6 + 0.8 * r2()) : tepki0, r = rng(seed * 977 + 13), T = new K.Taraf('tirman', def), s = T.s;
  const adim = () => { T.adim(); return T.bitti; };
  const step = (sec, u) => { for (let i = 0; i < Math.round(sec / C.DT); i++) { if (adim()) return; if (s.status !== 'play') continue; if (u && u()) return; } };
  const bant = () => def.parcalar.find(b => b.catal && s.p.y <= b.catal.alt + 40 && s.p.y > b.catal.ust + 140); // çıkış halkasına yaklaşınca serbest (orta halka iki yandan da alınır)
  function taraf() {
    const b = yol && bant();
    if (b && yol[b.sira]) { // zorlanan yan: o yanda hedef yoksa yükselirken bekler (oyuncu halkanın menzile girmesini bekler), inişte serbest
      const kolay = b.catal.kolay === 'sol' ? 0.25 : 0.75, f = yol[b.sira] === 'kolay' ? kolay : 1 - kolay;
      if (okA(E.aim(s, f))) return f; if (!s.rope && s.p.y - s.p.py < 0) return 'bekle';
    }
    const L = E.aim(s, 0.25), R = E.aim(s, 0.75), y = a => (a.bekle || a).y;
    if (L.rescue || R.rescue) return L.rescue ? 0.25 : 0.75;
    return okA(L) && okA(R) ? (y(L) <= y(R) ? 0.25 : 0.75) : okA(L) ? 0.25 : okA(R) ? 0.75 : null;
  }
  while (!T.bitti && s.t < MAXT) {
    if (s.status !== 'play') { adim(); continue; }
    let f = taraf();
    if (f === 'bekle') { step(0.04); continue; }
    if (f == null && def.suzul && s.rope && s.rope.kind === 'anchor') { step(tepki()); E.release(s); step(0.12); continue; } // öğretim 4 (js/ogretim.js): asılıyken hedef yok, bırakıp süzülür
    if (f == null) { if (s.rope && s.rope.kind === 'anchor' && s.rope.ref && s.rope.ref.hiz) { E.release(s); step(0.3); continue; } step(0.1); continue; }
    step(tepki()); if (s.status !== 'play' || T.bitti) continue;
    const havada = !s.rope;
    if (r() < p) { if (!havada || r() < 0.5) f = 1 - f; else step(0.9); }
    let a = E.aim(s, f); if (a.bekle && a.k2) a = E.k2BekleKos(s, a);
    if (s.status !== 'play') continue;
    if (!a.miss && tarz !== 'akis') E.release(s);
    E.press(s, a.x, a.y, { f: a.f, keep: !!a.miss, rescue: !!a.rescue });
    step(0.8, () => (s.rope && !s.hook) || !s.hook);
    if (!s.rope || a.miss) { step(0.3); continue; }
    if (tarz === 'akis') { const L = BIRAK + (r() * 2 - 1) * 10; step(1.2, () => s.rope && s.rope.len <= L); if (s.status === 'play') E.release(s); step(0.08); continue; }
    step(1.6, () => s.rope && s.rope.len <= C.MIN_LEN + 0.01 && Math.hypot(s.p.x - s.p.px, s.p.y - s.p.py) / C.DT < 120);
    if (!s.rope) continue;
    step(0.35);
  }
  // çatallarda hangi yanın halkasına tutunuldu (yol denetimi: zorlanan yoldan gerçekten geçildi mi)
  const yan = {}; for (const e of s.events) { if (e.type !== 'attach') continue; const b = def.parcalar.find(q => q.catal && e.y < q.catal.alt - 60 && e.y > q.catal.ust + 60); if (!b) continue;
    const sol = e.x < 180, k = (b.catal.kolay === 'sol') === sol ? 'kolay' : 'zor'; yan[b.sira] = yan[b.sira] || { kolay: 0, zor: 0 }; yan[b.sira][k]++; }
  const say = t => s.events.filter(e => e.type === t).length;
  return { h2: s.h2Say, tam: s.tam, bos: Math.max(0, (s.shots || 0) - (s.hooks || 0)), akis: s.maxCombo || 0, itis: say('itis'), won: s.status === 'won', t: s.status === 'won' ? s.bitisT : s.t, donus: T.donus, kanca: s.hooks || 0, yan };
}
const orta = a => { const b = a.slice().sort((x, y) => x - y); return b.length ? b[b.length >> 1] : NaN; };
const f1 = x => (x == null || isNaN(x) ? '-' : x.toFixed(1));
module.exports = { kos, MOD, orta };
if (require.main !== module) return;
const N = +process.argv[2] || (process.env.CATAL || process.env.PARCA ? 8 : 50), BOY = +process.env.BOY || undefined;
if (process.env.PARCA === '1') { // tek parça: önünde ve arkasında birer zikzak (giriş ve çıkış bağlantısı gerçek)
  console.log('parça · boy m · bitiren (kusursuz akis temkinli) · ortanca sn · dönüş (ortalama)');
  for (const P of Y.PARCALAR) {
    const def = Y.kuyu(1, { parcalar: ['zikzak', P.ad, 'zikzak'] }), sat = [];
    for (const m of Object.keys(MOD)) { const o = []; for (let k = 1; k <= N; k++) o.push(kos(def, m, k)); const w = o.filter(x => x.won); sat.push(m + ' ' + w.length + '/' + N + ' ' + f1(orta(w.map(x => x.t))) + ' sn, dönüş ' + (o.reduce((a, x) => a + x.donus, 0) / N).toFixed(1)); }
    console.log(P.ad.padEnd(14), Math.round(P.h / 20) + ' m', '·', sat.join(' · '));
  }
} else if (process.env.CATAL === '1') { // çatal: aynı parça kolay ve zor yoldan (yalnız o parça; önünde ve arkasında zikzak)
  console.log('çatal · model · kolay sn ortalama (o yoldan geçip bitiren/deneme, dönüş) · zor sn (aynı) · zor kazancı sn');
  for (const P of Y.PARCALAR.filter(p => p.tur === 'catal')) {
    const def = Y.kuyu(1, { parcalar: ['zikzak', P.ad, 'zikzak'] });
    for (const m of Object.keys(MOD).concat('hatali')) {
      const sonuc = {}; for (const yol of ['kolay', 'zor']) { const o = []; for (let k = 1; k <= N; k++) { const x = kos(def, m, k, { 1: yol }), y = x.yan[1] || { kolay: 0, zor: 0 }; if (y[yol] > y[yol === 'zor' ? 'kolay' : 'zor']) o.push(x); } sonuc[yol] = o; } // yalnız o yoldan geçen koşular
      const ort = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN, t = yol => ort(sonuc[yol].filter(x => x.won).map(x => x.t)), w = yol => sonuc[yol].filter(x => x.won).length, d = yol => (sonuc[yol].reduce((a, x) => a + x.donus, 0) / Math.max(1, sonuc[yol].length)).toFixed(1);
      console.log(P.ad.padEnd(13), m.padEnd(9), f1(t('kolay')) + ' (' + w('kolay') + '/' + N + ', ' + d('kolay') + ')', '·', f1(t('zor')) + ' (' + w('zor') + '/' + N + ', ' + d('zor') + ')', '·', f1(t('kolay') - t('zor')));
    }
  }
} else { // yarış: N tohum, her modelden bir koşu
  const R = {}, MODLAR = process.env.MODEL ? process.env.MODEL.split(',') : Object.keys(MOD), TK = +process.env.TEMKINLI_TOHUM || N; // MODEL=kusursuz,akis · TEMKINLI_TOHUM=10
  for (const m of MODLAR) R[m] = [];
  const parcaSay = [];
  for (let tohum = 1; tohum <= N; tohum++) {
    const def = Y.kuyu(tohum, { hedefBoy: BOY }); parcaSay.push(def.parcalar.length);
    if (process.env.HIZ2 === '0') def.hiz2 = false; if (process.env.KANCA2 === '0') { def.kanca2 = false; def.hiz2 = false; } // karşılaştırma
    for (const m of MODLAR) if (m !== 'temkinli' || tohum <= TK) R[m].push(Object.assign({ tohum, m: Math.round(def.bitisM) }, kos(def, m, tohum)));
  }
  console.log('kuyu: ' + N + ' tohum, parça ' + Math.min(...parcaSay) + '–' + Math.max(...parcaSay) + ', boy ortanca ' + orta(R.kusursuz.map(x => x.m)) + ' m');
  console.log('model · bitiren · süre ortanca (en az–en çok, %10–%90) · ortancadan sapma ortancası · dönüş ortalama');
  for (const m of MODLAR) {
    const n = R[m].length, w = R[m].filter(x => x.won), t = w.map(x => x.t).sort((a, b) => a - b), md = orta(t), sap = orta(t.map(x => Math.abs(x - md) / md * 100));
    console.log(m.padEnd(9), w.length + '/' + n, f1(md) + ' sn (' + f1(t[0]) + '–' + f1(t[t.length - 1]) + ', ' + f1(t[Math.floor(t.length * 0.1)]) + '–' + f1(t[Math.floor(t.length * 0.9)]) + ')', '%' + f1(sap), (R[m].reduce((a, x) => a + x.donus, 0) / n).toFixed(2));
  }
  if (process.env.JSON) require('fs').writeFileSync(process.env.JSON, JSON.stringify(R));
}
