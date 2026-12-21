// Bölümleri yeni kurala uyarlama ölçümü (Görev 37, v0.99.109; docs/uyarlama.md): Hikâye 1–166, bugünkü kural ile hız 2 (Kanca 2 + hız 2) yan yana.
//   node tools/uyarlama-olcum.js [ilk=1] [son=166]     TOHUM=8 bölüm, kural ve model başına koşu · ARA=600 alınamayan ateşböceği ya da 3★ için arama koşusu
//   ONERI=ates OKU=dosya taşınacak ateşböcekleri ve yeni yerleri · ONERI=esik OKU=dosya TOHUM=24 akış hedefi önerisi (kurallar ates/esik işlevlerinde)
//   GOR=0 Görev 37'nin botları (parlak zinciri görmez) · BOLUM=35,38 yalnız bu bölümler · JSON=dosya ham sonucu yazar · OKU=dosya ölçmeden yalnız raporu ve eşik önerisini basar · UYARLAMA=0 js/uyarlama.js örtüsü olmadan (asıl veri)
// Yıldız süreye bağlı değil: 3★ üç madalya aynı koşuda (bütün ateşböcekleri · atış ≤ par, fenere dönmeden · en uzun akış ≥ hedef), 2★ en az biri.
// Modeller tools/yildiz-olcum.js'teki oyuncular, üçü de gördüğü ateşböceğini seçer: kusursuz (hep TAM penceresinde bırakır, hatasız) ·
// akis (aynısı, %5 yanlış yan ya da duraksama) · temkinli (asılarak, %5 hata). İlk ikisi makarayı doğru anda bırakır: makarayı bilmeyen model orada döngüye girer. Bitirme ayrıca tools/hiz2-olcum.js → oyna ile (kutuyu nişanla çeker).
process.env.KANCA = '2'; process.env.HIZ = '2'; // yerleşim oyundakiyle aynı olsun; koşunun kuralı def.kanca2 / def.hiz2 ile seçilir
const fs = require('fs'), E = require('../js/engine.js'), G = require('../js/gen.js'), T = require('../js/bolumler.js');
const Y = require('./yildiz-olcum.js'), H = require('./hiz2-olcum.js');
const ILK = +process.argv[2] || 1, SON = +process.argv[3] || 166, N = +process.env.TOHUM || 8, ARA = process.env.ARA == null ? 600 : +process.env.ARA;
const KURAL = { bugun: { kanca2: false, hiz2: false, makaraBil: true }, hiz2: { kanca2: true, hiz2: true, h2: '', makaraBil: true } };
if (process.env.GOR !== '0') for (const k in KURAL) KURAL[k].zincirGor = KURAL[k].kutuBil = true; // Görev 44: hızlı botlar parlak zinciri görür, kapağın kutusunu asılıyken çeker (GOR=0: Görev 37'deki botlar)
const MODEL = [['kusursuz', 'akis', 0, 55], ['akis', 'akis', 0.05, 60], ['temkinli', 'temkinli', 0.05, 0]];
const ad = n => (n > 83 ? G.createKisaIkinci(n - 83) : G.createKisa(n));
const orta = a => a.length ? a.slice().sort((x, y) => x - y)[a.length >> 1] : null;
const tam = a => a.reduce((x, y) => x + y, 0);

function olc(n, kurallar) {
  const d0 = ad(n), o = { n, ad: d0.name, par: d0.par, flow: d0.flow, ff: null, kural: {} };
  for (const kr of kurallar || Object.keys(KURAL)) {
    const def = Object.assign({}, d0, KURAL[kr]), K = { model: {}, al: null, hepsi: 0, uc: null, olay: {}, ara: 0 };
    const isle = (s, ad) => { // her koşu (geçsin geçmesin): hangi ateşböcekleri alındı, hangi yenilik kullanıldı
      if (!K.al) { K.al = s.fireflies.map(() => 0); o.ff = s.fireflies.map(f => ({ x: Math.round(f.x), y: Math.round(f.y), halka: !!f.ring, zincir: f.zincir != null ? f.zincir : undefined, dal: !!(f.ring && f.ring.dal) || undefined })); }
      s.fireflies.forEach((f, i) => { if (f.got) K.al[i]++; });
      if (s.status !== 'won') return null;
      const m = Y.madalya(def, s); if (m.ates) K.hepsi++; if (m.ates && m.kusursuz && m.akis && !K.uc) K.uc = ad;
      return m;
    };
    for (const [mAd, tarz, p, birak] of MODEL) {
      const M = K.model[mAd] = { kos: 0, gecti: 0, t: [], atis: [], akis: [], ates: 0, kus: 0, ak: 0, yildiz: [0, 0, 0, 0], al: null, uclu: [] };
      for (let k = 1; k <= N; k++) {
        const s = Y.kosu(def, tarz, p, Y.rng((n * 31 + k) * 977 + Math.round(p * 1000) + 5), true, birak), m = isle(s, mAd);
        M.kos++; if (!M.al) M.al = s.fireflies.map(() => 0); s.fireflies.forEach((f, i) => { if (f.got) M.al[i]++; });
        for (const t of ['boosts', 'gates', 'springs', 'portals', 'swings', 'carkItis', 'makaraItis', 'akintiSay', 'zincir']) K.olay[t] = (K.olay[t] || 0) + (s[t] || 0);
        K.olay.kapak = (K.olay.kapak || 0) + (s.gatesOpen ? 1 : 0);
        M.yildiz[m ? Y.yildiz(m) : 0]++;
        if (!m) continue;
        M.gecti++; M.t.push(+s.t.toFixed(2)); M.atis.push(s.shots - s.misses); M.akis.push(s.maxCombo); if (m.ates) M.ates++; if (m.kusursuz) M.kus++; if (m.akis) M.ak++;
        M.uclu.push([m.ates ? 1 : 0, s.donus ? 999 : s.shots - s.misses, s.maxCombo]);
      }
    }
    // arama: hiç alınmamış ateşböceği varsa ya da üç madalya hiç birlikte gelmediyse
    for (let k = 1; k <= ARA && (K.al.some(x => !x) || !K.uc); k++) { K.ara++; isle(Y.kosuAra(def, Y.rng(n * 104729 + k * 7907)), 'arama'); }
    if (kr === 'hiz2') { // bitirme: feneri ve yeniden denemeyi de sayan koşu
      K.bit = {}; for (const [m, p, kac] of [['kusursuz', 0, 1], ['akis', 0.05, N], ['temkinli', 0.05, Math.min(N, 4)]]) { let w = 0; const i = H.yeniIst(); for (let sd = 1; sd <= kac; sd++) w += H.oyna(Object.assign({}, d0, { kutuBil: process.env.GOR !== '0' }), 'h2', m, p, n * 31 + sd, 300, i).w; K.bit[m] = [w, kac]; }
      if (!tam(Object.values(K.bit).map(x => x[0]))) { K.bitBugun = {}; for (const m of ['akis', 'temkinli']) K.bitBugun[m] = H.oyna(d0, 'kapali', m, 0.05, n * 31 + 1, 300, H.yeniIst()).w; }
    }
    o.kural[kr] = K;
  }
  return o;
}
// ONERI=ates: yeni kuralda kaybedilen tekil ateşböcekleri için en yakın uygun halka. Kayıp: 16 hızlı koşuda (kusursuz + akis) bugünden en az 6 az ve en çok 3 kez
// alınan, ya da temkinlinin bugün alıp (≥6/8) hız 2'de hiç alamadığı. Aday: aynı ekrandaki (dikeyde en çok 320 birim) düz ve boş halkalar, yakından uzağa;
// ilk uygun yer hızlı ≥ 11/16 ve temkinli ≥ 6/8. Zincir (sıralı üçlü), fırlatma yolu, kraliçe ve not halkası taşınmaz.
function sayFF(def, i) { let h = 0, t = 0; for (const [, tarz, p, birak] of MODEL) for (let k = 1; k <= 8; k++) { const s = Y.kosu(def, tarz, p, Y.rng((def._n * 31 + k) * 977 + Math.round(p * 1000) + 5), true, birak), f = s.fireflies.find(q => Math.round(q.x) === i[0] && Math.round(q.y) === i[1]); if (f && f.got) { if (tarz === 'temkinli') t++; else h++; } } return [h, t]; }
function ates(R) {
  const kisa = n => n > 83 ? n - 83 : n;
  for (const o of R) o.ff.forEach((x, i) => {
    const al = (k, m) => o.kural[k].model[m].al[i], b = al('bugun', 'kusursuz') + al('bugun', 'akis'), h = al('hiz2', 'kusursuz') + al('hiz2', 'akis'), tb = al('bugun', 'temkinli'), th = al('hiz2', 'temkinli');
    if (!((b - h >= 6 && h <= 3) || (tb >= 6 && !th))) return;
    const d0 = ad(o.n), bas = `${o.n} #${i} [${x.x}, ${x.y}] hızlı ${b}→${h}/16, temkinli ${tb}→${th}/8`;
    if (!o.kural.hiz2.model.kusursuz.gecti) return console.log(bas + ' · atlandı: hızlı botlar bu bölümü hiç geçemiyor');
    if (x.zincir != null || x.dal) return console.log(bas + ' · taşınmaz: ' + (x.dal ? 'fırlatma yolu' : 'zincir'));
    const NOT = require('../js/notlar.js'), k = kisa(o.n), nh = d0.not && !d0.ikinci ? NOT.halka(d0.ffIlk ? Object.assign({}, d0, { rings: d0.ffIlk }) : d0) : null;
    if (k >= 19 && (k - 19) % 4 === 0) { // kraliçe: game.js → kraliceKur ile aynı seçim
      const ay = (d0.ffIlk || d0.rings).filter(r => r[2] === 'ff' && !(nh && r[0] === nh[0] && r[1] === nh[1])), dal = ay.filter(r => r[3] === 'dal'), sec = (dal.length ? dal : ay).slice().sort((p, q) => Math.abs(q[0] - 180) - Math.abs(p[0] - 180) || p[1] - q[1])[0];
      if (sec && sec[0] === x.x && sec[1] === x.y) return console.log(bas + ' · taşınmaz: kraliçe');
    }
    if (nh && nh[0] === x.x && nh[1] === x.y) return console.log(bas + ' · taşınmaz: not halkası');
    const dolu = (d0.fireflies || []), adaylar = d0.rings.filter(r => r.length === 2 && Math.abs(r[1] - x.y) <= 320 && !dolu.some(f => f[0] === r[0] && f[1] === r[1])).sort((p, q) => Math.hypot(p[0] - x.x, p[1] - x.y) - Math.hypot(q[0] - x.x, q[1] - x.y));
    const den = [];
    for (const r of adaylar) {
      const d = Object.assign({}, d0, KURAL.hiz2, { _n: o.n, rings: d0.rings.map(q => q[0] === x.x && q[1] === x.y && q[2] === 'ff' ? [q[0], q[1]] : q === r ? [q[0], q[1], 'ff'] : q) }), [hy, ty] = sayFF(d, r); den.push(`[${r}] ${hy}/${ty}`);
      if (hy >= 11 && ty >= 6) return console.log(bas + ` · YENİ YER [${x.x}, ${x.y}, ${r[0]}, ${r[1]}] hızlı ${hy}/16, temkinli ${ty}/8 · denenen ${den.length}`);
    }
    console.log(bas + ' · uygun halka yok: ' + den.join(' '));
  });
}
// ONERI=esik: akış hedefi. Kusursuz botun ortancası ve akis botunun en iyi dörtte biri hedefe ulaşmıyorsa yeni hedef ikisinin küçüğü (TOHUM koşu); hiç yükseltilmez.
// Aday: 16 hızlı koşunun dörtte birinden fazlasında akış madalyası gelmeyen bölümler. Koşular js/uyarlama.js'teki ateşböceği yerleriyle, asıl hedefe karşı.
function esik(R) {
  const U = require('../js/uyarlama.js'), q = (a, p) => { a = a.slice().sort((x, y) => x - y); return a[Math.min(a.length - 1, Math.floor(a.length * p))]; }, tab = {};
  for (const o of R) {
    const h = o.kural.hiz2.model, g = h.kusursuz.gecti + h.akis.gecti; if (!g || (h.kusursuz.ak + h.akis.ak) / g >= 0.75) continue;
    const e = U.ESIK[o.n]; delete U.ESIK[o.n]; const d0 = ad(o.n); if (e) U.ESIK[o.n] = e;
    const def = Object.assign({}, d0, KURAL.hiz2), L = {};
    for (const [m, tarz, p, birak] of MODEL.slice(0, 2)) { L[m] = []; for (let k = 1; k <= N; k++) { const s = Y.kosu(def, tarz, p, Y.rng((o.n * 31 + k) * 977 + Math.round(p * 1000) + 5), true, birak); if (s.status === 'won') L[m].push(s.maxCombo); } }
    const k5 = q(L.kusursuz, 0.5), a75 = q(L.akis, 0.75), yeni = Math.min(d0.flow, k5, a75), oran = (a, v) => Math.round(100 * a.filter(x => x >= v).length / a.length) + '%';
    if (yeni < d0.flow) tab[o.n] = yeni;
    console.log(`${o.n} ${d0.name} · hedef x${d0.flow} (kusursuz ${oran(L.kusursuz, d0.flow)}, akis ${oran(L.akis, d0.flow)}) · ortanca ${k5}, akis %75 ${a75} → ${yeni < d0.flow ? 'x' + yeni + ` (${oran(L.kusursuz, yeni)}, ${oran(L.akis, yeni)})` : 'değişmez'}`);
  }
  console.log('ESIK = { ' + Object.entries(tab).map(([n, v]) => `${n}: { flow: ${v} }`).join(', ') + ' }');
}
module.exports = { olc, KURAL, ad };
if (require.main !== module) return;

let R;
if (process.env.OKU) R = JSON.parse(fs.readFileSync(process.env.OKU, 'utf8'));
else {
  const t0 = Date.now(); R = [];
  const SEC = (process.env.BOLUM || '').split(',').filter(Boolean).map(Number), NL = SEC.length ? SEC : Array.from({ length: SON - ILK + 1 }, (_, i) => ILK + i);
  for (const n of NL) { R.push(olc(n)); if (process.env.JSON) fs.writeFileSync(process.env.JSON, JSON.stringify(R)); if (n % 10 === 0) console.error(n + ' · ' + Math.round((Date.now() - t0) / 1000) + ' sn'); }
}
if (process.env.ONERI) { (process.env.ONERI === 'ates' ? ates : esik)(R); process.exit(0); }
const yz = a => a.slice().reverse().join('/');
console.log('no ad · ateşböceği hiç alınamayan [bugün → hız 2] · üç madalya birlikte [bugün → hız 2] · hız 2 yıldızları 3/2/1/0 kusursuz, akis, temkinli · hız 2 ortanca atış/par ve akış/hedef (kusursuz, akis)');
for (const o of R) {
  const b = o.kural.bugun, h = o.kural.hiz2, yok = k => k ? k.al.map((x, i) => x ? null : i).filter(x => x != null).join('+') || '-' : '?';
  const s = k => `${orta(h.model[k].atis)} x${orta(h.model[k].akis)}`;
  console.log(`${String(o.n).padStart(3)} ${o.ad.slice(0, 16).padEnd(16)} ff${o.ff.length} yok ${yok(b)} → ${yok(h)} · üç ${b && b.uc || '-'} → ${h.uc || '-'} · ${yz(h.model.kusursuz.yildiz)} ${yz(h.model.akis.yildiz)} ${yz(h.model.temkinli.yildiz)} (bugün ${b ? yz(b.model.kusursuz.yildiz) + ' ' + yz(b.model.akis.yildiz) : '?'}) · par ${o.par} hedef x${o.flow}: ${s('kusursuz')} · ${s('akis')} · bitti ${Object.values(h.bit).map(x => x.join('/')).join(' ')}`);
}
