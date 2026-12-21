// 3★ onarım ölçümü (Görev 44, v0.99.117; docs/uyarlama.md → 3★ onarımı): üç madalya neden aynı koşuda gelmiyor, en küçük dokunuş ne.
//   node tools/uyarlama-onar.js teshis 16,51,59   bölüm bölüm madalya oranları ve ateşböceği başına alma sayısı (TOHUM=16 her hızlı bot)
//   node tools/uyarlama-onar.js ara 59,142        en küçük taşımayı arar (en çok EN=3 taşıma, 32 koşuda SINIR=8 kez 3★ olunca durur)
//   ZG=0: bot parlak zinciri görmez (Görev 37 ölçümü) · KURAL=bugun: hız 2 yerine bugünkü kural · UYARLAMA=0: örtüsüz
if (process.env.KURAL !== 'bugun' || process.argv[2] === 'ara') { // ara, bugünkü kuralla da örtünün taşıma yolunu kullanır (yalnız öneri; kapalıyken örtü uygulanmaz)
  process.env.KANCA = '2'; process.env.HIZ = '2'; }
const E = require('../js/engine.js'), G = require('../js/gen.js'), Y = require('./yildiz-olcum.js');
const BUGUN = process.env.KURAL === 'bugun', KURAL = BUGUN ? { kanca2: false, hiz2: false, makaraBil: true } : { kanca2: true, hiz2: true, h2: '', makaraBil: true };
if (process.env.ZG !== '0') KURAL.zincirGor = KURAL.kutuBil = true; // oyuncu gibi: parlak zinciri görür, kapak için kutuyu asılıyken çeker (ZG=0: Görev 37'deki bot)
const MODEL = { kusursuz: ['akis', 0, 55], akis: ['akis', 0.05, 60], temkinli: ['temkinli', 0.05, 0] };
const ad = n => Object.assign({}, n > 83 ? G.createKisaIkinci(n - 83) : G.createKisa(n), KURAL);
// tek ölçüm: n0..n0+N-1 tohumları (uyarlama-olcum.js ile aynı tohumlar 1–8)
function olc(d, no, m, N, n0 = 1) {
  const [tarz, p, birak] = MODEL[m], o = { N, g: 0, A: 0, K: 0, F: 0, U: 0, al: null, eksik: {}, atis: [], akis: [], t: [] };
  for (let k = n0; k < n0 + N; k++) {
    const s = Y.kosu(d, tarz, p, Y.rng((no * 31 + k) * 977 + Math.round(p * 1000) + 5), true, birak);
    if (!o.al) { o.al = s.fireflies.map(() => 0); o.ff = s.fireflies.map(f => [Math.round(f.x), Math.round(f.y), f.zincir != null ? 'Z' + f.zincir : f.ring && f.ring.dal ? 'dal' : '']); }
    s.fireflies.forEach((f, i) => { if (f.got) o.al[i]++; });
    if (s.zincirler) for (const z in s.zincirler) if (s.zincirler[z].tamam) o.zt = (o.zt || 0) + 1; else if (s.zincirler[z].n === 3) o.zb = (o.zb || 0) + 1;
    if (s.status !== 'won') continue;
    const x = Y.madalya(d, s); o.g++; if (x.ates) o.A++; if (x.kusursuz) o.K++; if (x.akis) o.F++; if (x.ates && x.kusursuz && x.akis) o.U++;
    if (s.donus) o.don = (o.don || 0) + 1; o.atis.push(s.shots - s.misses); o.akis.push(s.maxCombo); o.t.push(s.t);
  }
  return o;
}
const orta = a => a.length ? a.slice().sort((x, y) => x - y)[a.length >> 1] : '-';
module.exports = { olc, ad, MODEL, orta, E, G, Y };
if (require.main !== module) return;
if (process.argv[2] === 'teshis') {
  const N = +process.env.TOHUM || 16;
  for (const n of process.argv[3].split(',').map(Number)) {
    const d = ad(n); console.log(`\n${n} ${d.name} · par ${d.par} · akış x${d.flow} · halka ${d.rings.length}`);
    for (const m of ['kusursuz', 'akis', 'temkinli']) { const o = olc(d, n, m, m === 'temkinli' ? 8 : N);
      console.log(`  ${m.padEnd(9)} geçti ${o.g}/${o.N} A${o.A} K${o.K} F${o.F} üç ${o.U} · atış ${orta(o.atis)} akış x${orta(o.akis)} · fenere dönüş ${o.don || 0} · zincir tamam ${o.zt || 0} bozuk ${o.zb || 0} · ` + o.ff.map((f, i) => `${f[2] || 'ff'}[${f[0]},${f[1]}]:${o.al[i]}`).join(' ')); }
  }
}

// ara: en az taşımayla 3★'ı açan yerleşim. Kaybolan ateşböceği ya da zincir halkası (hızlının az aldığı) yakındaki düz halkaya geçer; her adımda en iyi tek taşıma eklenir.
if (process.argv[2] === 'ara') {
  const U = require('../js/uyarlama.js'), EN = +process.env.EN || 3, SINIR = +process.env.SINIR || 8;
  const puan = (n) => { const d = ad(n), k = olc(d, n, 'kusursuz', 16), a = olc(d, n, 'akis', 16), t = olc(d, n, 'temkinli', 4), al = k.al.map((x, i) => x + a.al[i]); return { d, U: k.U + a.U, al, ff: k.ff, t, ic: al.reduce((x, y) => x + Math.log((y + 0.5) / 32), 0) }; };
  for (const n of process.argv[3].split(',').map(Number)) {
    delete U.FF[n]; delete U.ZINCIR[n]; let P = puan(n); const t0 = Date.now(), tT = P.t.al.reduce((a, b) => a + b, 0); console.log(`\n${n} ${P.d.name}: ${P.U}/32`);
    const F = [], Z = [];
    for (let tur = 0; tur < EN && P.U < SINIR; tur++) {
      let en = null; const zayif = P.ff.map((f, i) => [f, P.al[i]]).sort((a, b) => a[1] - b[1]).slice(0, 4).filter(x => x[1] < 27);
      for (const [f, al] of zayif) {
        const z = f[2][0] === 'Z', dolu = new Set((P.d.fireflies || []).map(q => q[0] + ',' + q[1])), yol = new Set();
        const aday = P.d.rings.filter(r => r.length === 2 && !dolu.has(r[0] + ',' + r[1]) && Math.abs(r[1] - f[1]) <= 420).sort((p, q) => Math.hypot(p[0] - f[0], p[1] - f[1]) - Math.hypot(q[0] - f[0], q[1] - f[1])).slice(0, 7);
        for (const r of aday) {
          if (z) { // zincir dağılmasın: üç halka en çok 760 birimlik aralıkta, araları en az 90
            const es = P.d.fireflies.filter(q => 'Z' + q[2] === f[2] && !(q[0] === f[0] && q[1] === f[1])).map(q => q[1]).concat(r[1]).sort((a, b) => a - b); if (es[2] - es[0] > 760 || es[1] - es[0] < 90 || es[2] - es[1] < 90) continue;
          }
          const T = z ? Z : F, onc = T.findIndex(e => e[2] === f[0] && e[3] === f[1]), e = onc >= 0 ? [T[onc][0], T[onc][1], r[0], r[1]] : [f[0], f[1], r[0], r[1]], Y2 = T.filter((_, i) => i !== onc).concat([e]);
          (z ? U.ZINCIR : U.FF)[n] = Y2; const Q = puan(n); if (F.length) U.FF[n] = F.slice(); else delete U.FF[n]; if (Z.length) U.ZINCIR[n] = Z.slice(); else delete U.ZINCIR[n];
          if (Q.t.U || Q.t.al.reduce((a, b) => a + b, 0) < tT - 2) continue;
          const deger = Q.U * 1 + Q.ic * 1.2; if (!en || deger > en.deger) en = { deger, Q, z, Y2, e, f };
        }
      }
      if (!en || en.deger <= P.U + P.ic * 1.2 + 0.05) { console.log('  daha iyisi yok'); break; }
      const T = en.z ? Z : F; T.length = 0; T.push(...en.Y2); (en.z ? U.ZINCIR : U.FF)[n] = T.slice(); P = en.Q;
      console.log(`  ${en.z ? 'zincir ' + en.f[2] : en.f[2] || 'ff'} [${en.e}] → ${P.U}/32 · ` + P.ff.map((f, i) => `${f[2] || 'ff'}[${f[0]},${f[1]}]:${P.al[i]}`).join(' ') + ` · temkinli ${P.t.al.join(',')}`);
    }
    console.log(`  SONUÇ ${n} FF ${JSON.stringify(F)} ZINCIR ${JSON.stringify(Z)} · ${P.U}/32 · ${Math.round((Date.now() - t0) / 1000)} sn`);
  }
}
