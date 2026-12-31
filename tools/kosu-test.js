// Sıralama koşusunun kaydı ve sunucuda oynatılması (Görev 106-B): js/kayit.js Kosu*, js/gen.js tahtaKuyu, sunucu/src/kosu.js.
//   node tools/kosu-test.js
// Oynatmada tarayıcının bütün hesap işlevleri (sin, cos, tan, atan2, hypot) bilerek bozulur: farklı telefon ve tarayıcıda da sonuç aynı çıkmalı.
'use strict';
const E = require('../js/engine.js'), G = require('../js/gen.js'), EKO = require('../js/ekonomi.js'), KY = require('../js/kayit.js');
const { DatabaseSync } = require('node:sqlite'), fs = require('fs'), path = require('path');
let say = 0, bad = 0; const ok = (b, m) => { say++; if (!b) { bad++; console.log('  HATA: ' + m); } };
const rng = s => { let x = s >>> 0 || 1; return () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296); };
const AD = ['sin', 'cos', 'tan', 'atan2', 'hypot'], HAM = AD.map(k => Math[k]);
const boz = f => { AD.forEach((k, i) => { let q = 0; Math[k] = (a, b) => { const v = HAM[i](a, b); return ++q % 7 ? v : v * (1 + 9e-16 * (q % 2 ? 1 : -1)); }; }); try { return f(); } finally { AD.forEach((k, i) => { Math[k] = HAM[i]; }); } };
const gunEk = (k, n) => { const d = new Date(k + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const TRIG = G.TAHTA_GUN.g.trig;

// Oyundaki girdi sırası (js/game.js): kare başına birkaç adım, sonra bekleyen atışın kararı, sonra dokunuş. fare: hedefin üstüne basış
function oyna(d, seed, kural, fare, enT) {
  d.kanca2 = !!(kural & 1); d.hiz2 = !!(kural & 2);
  const s = E.createSim(d), Z = new KY.KosuYazici(kural), r = rng(seed); let bek = null, ne = 0, bas = false, karar = 0;
  const at = a => E.press(s, a.x, a.y, { rescue: !!a.rescue, keep: !!a.miss, f: a.f });
  while (s.status === 'play') {
    for (let i = 1 + Math.floor(r() * 4); i > 0 && s.status === 'play'; i--) { E.step(s); Z.adim(); }
    if (bek && s.status === 'play') {
      const a = bek.k2 ? E.k2Bekle(s, bek.k2) : E.aim(s, bek.f), vy = (s.p.y - s.p.py) / E.CFG.DT;
      if (a && (bek.k2 || !a.bekle || s.t >= bek.son || vy >= 0)) { bek = null; karar++; Z.karar(); at(a); }
    }
    if (s.status !== 'play' || s.t < ne) continue;
    if (bas) { Z.birak(); E.release(s); bas = false; ne = s.t > enT ? 1e9 : s.t + 0.04 + r() * 0.1; continue; } // enT'den sonra dokunmaz: su yetişir, koşu biter
    const L = E.aim(s, 0.2), R = E.aim(s, 0.8), iyi = a => a.kind !== 'none' && !a.miss;
    let f = iyi(L) && iyi(R) ? (L.y <= R.y ? 0.3 * r() : 0.5 + 0.5 * r()) : iyi(L) || L.bekle ? 0.4 * r() : 0.5 + 0.4 * r(), a; if (r() < 0.03) f = 1 - f;
    if (fare) { const h = f < 0.5 ? L : R, w = Z.hassas(s.p, h.x + (r() - 0.5) * 60, h.y + (r() - 0.5) * 60, f); a = E.aim(s, f, w.x, w.y); } else { Z.dokun(f); a = E.aim(s, f); }
    bas = true; ne = s.t + 0.18 + r() * 0.4;
    if (a.bekle) { bek = { f, son: s.t + E.CFG.BEKLE_SN, k2: a.k2 ? a : null }; continue; }
    bek = null; at(a);
  }
  const m = E.meters(s), B = d.bitisM || 0;
  return { k: Z.paket(), puan: B ? (s.status === 'won' ? EKO.gunBitisPuan(s.bitisT) : Math.min(m, B - 1)) : E.finalScore(s), metre: m, t: s.t, karar, harf: Z.Z.y.length };
}

(async () => {
  const W = await import('../sunucu/src/kosu.js'), SK = await import('../sunucu/src/index.js');
  // 1) kayıt → oynatma: puan ve metre birebir
  let karar = 0;
  for (const [tahta, n, fare, kural, enT] of [['g', 24, false, 0, 1e9], ['g', 12, true, 0, 1e9], ['g', 12, false, 3, 1e9], ['g', 6, false, 0, 9], ['h', 10, false, 0, 60], ['h', 6, true, 0, 40], ['h', 6, false, 3, 60]]) {
    let ayni = 0, uzun = 0;
    for (let i = 0; i < n; i++) {
      const T = tahta + '-' + gunEk(TRIG, tahta === 'h' ? 7 * i : i), o = oyna(W.kuyu(T), i * 31 + n, kural, fare, enT), k = KY.kosuBak(JSON.parse(JSON.stringify(o.k))); karar += o.karar; uzun = Math.max(uzun, o.harf);
      if (k.neden) continue;
      const q = boz(() => { const P = new KY.KosuOynatici(E, W.kuyu(T), k); while (!P.git(97)); return P.sonuc(EKO); });
      if (!W.karsilastir(q, { puan: o.puan, metre: o.metre, k })) ayni++;
    }
    ok(ayni === n, `${tahta} kural ${kural} ${fare ? 'fare' : 'parmak'}: ${ayni}/${n} koşu aynı`); ok(uzun < KY.KOSU_UST, 'kayıt sınırın altında (' + uzun + ')');
  }
  ok(karar > 20, 'bekleyen atış kararı denendi (' + karar + ')');
  // 2) bozuk, eski, başka motor, uzun kayıt; oynanmamış puan
  const T = 'g-' + TRIG, o = oyna(W.kuyu(T), 5, 0, false, 1e9), nd = k => KY.kosuBak(k).neden, D = (i, v) => { const k = o.k.slice(); k[i] = v; return k; };
  ok(nd(undefined) === 'eski' && nd('x') === 'bozuk' && nd(D(0, 9)) === 'bozuk' && nd(D(1, 'ffffffff')) === 'motor' && nd(o.k.slice(0, 4)) === 'uzun' && nd(D(4, 'a b')) === 'bozuk' && nd(D(3, 1e9)) === 'bozuk' && nd(D(2, 7)) === 'bozuk' && !nd(o.k), 'kayıt denetimi');
  // 3) sunucu nesnesi: alarmla dilim dilim, D1 toplamı
  const db = new DatabaseSync(':memory:'); db.exec(fs.readFileSync(path.join(__dirname, '../sunucu/schema.sql'), 'utf8')); db.exec(fs.readFileSync(path.join(__dirname, '../sunucu/goc/010-kosu.sql'), 'utf8'));
  const DB = { prepare(sql) { const st = db.prepare(sql); let a = []; const q = { bind(...x) { a = x; return q; }, async first() { return st.get(...a) || null; }, async all() { return { results: st.all(...a) }; }, async run() { st.run(...a); return {}; } }; return q; } };
  const depo = new Map(); let alarm = null, yazim = 0, sinir = 1e9;
  const storage = { async get(k) { return depo.has(k) ? JSON.parse(depo.get(k)) : undefined; }, async put(k, v) { for (const [a, b] of typeof k === 'object' ? Object.entries(k) : [[k, v]]) { depo.set(a, JSON.stringify(b)); yazim++; } }, async delete(k) { depo.delete(k); },
    async list(s) { return new Map([...depo.keys()].filter(k => k.startsWith(s.prefix)).sort().slice(0, s.limit).map(k => [k, JSON.parse(depo.get(k))])); }, async getAlarm() { return alarm; }, async setAlarm(t) { alarm = t; }, async sync() { if (JSON.parse(depo.get('hal')).dilim > sinir) throw new Error('kapatıldı'); } }; // sinir: işlemci sınırının taklidi
  const env = { DB, KOKENLER: '' }; let N = new W.Kosu({ storage }, env); env.KOSU = { idFromName: a => a, get: () => ({ fetch: (u, i) => N.fetch(new Request(u, i)) }) };
  const bosalt = async () => { let n = 0; while (alarm != null && n < 5000) { const t = alarm; alarm = null; n++; try { await N.alarm(); } catch (e) { alarm = t; N = new W.Kosu({ storage }, env); } } return n; }; // kapatılan nesne yeniden kurulur, alarm yinelenir
  const sayac = () => Object.fromEntries(db.prepare('SELECT sonuc || \':\' || neden AS a, SUM(n) AS n FROM kosu_sayac GROUP BY 1').all().map(r => [r.a, r.n]));
  let saat = Date.parse(TRIG + 'T09:00:00Z'), kim = 0;
  const yolla = async (g, uid, ek) => { saat += 6000; const y = await SK.isle(new Request('https://x/skor', { method: 'POST', headers: { Authorization: 'Bearer b', 'User-Agent': 'Mozilla/5.0 Chrome/140 Safari/537' }, body: JSON.stringify(g) }), env, { dogrula: async () => uid || 'uydurma-' + (++kim), simdi: saat, ...ek }); return y; };
  const G1 = { tahta: T, ad: 'Deneme', puan: o.puan, metre: o.metre, k: o.k };
  ok((await yolla(G1)).status === 200, 'kayıtlı skor kabul'); ok(yazim > 0 && alarm != null, 'koşu kuyruğa girdi');
  const dilim = await bosalt(); ok(sayac()['tuttu:'] === 1 && dilim > 1, 'dürüst koşu tuttu (' + dilim + ' dilim)');
  await yolla(Object.assign({}, G1, { puan: o.puan + 1 })); await bosalt(); ok(sayac()['tutmadi:puan'] === 1, 'uydurma puan tutmadı');
  await yolla(Object.assign({}, G1, { metre: o.metre + 5 })); await bosalt(); ok(sayac()['tutmadi:metre'] === 1, 'uydurma metre tutmadı');
  await yolla(Object.assign({}, G1, { k: D(3, o.k[3] - 40) })); await bosalt(); ok(sayac()['tutmadi:bitis'] === 1, 'yarım koşu tutmadı');
  await yolla(Object.assign({}, G1, { k: undefined })); await yolla(Object.assign({}, G1, { k: D(1, 'ffffffff') })); await yolla(Object.assign({}, G1, { k: D(4, o.k[4].slice(0, -1) + '9') })); await bosalt();
  ok(sayac()['kayit-yok:eski'] === 1 && sayac()['motor-farkli:'] === 1 && sayac()['kayit-yok:bozuk'] === 1, 'kayıtsız, başka motor ve bozuk kayıt ayrı sayıldı ' + JSON.stringify(sayac()));
  const once = JSON.stringify(sayac()); await yolla(G1, 'uydurma-1'); await bosalt(); ok(JSON.stringify(sayac()) === once, 'kendi en iyisini geçmeyen gönderim oynatılmaz');
  ok((await yolla(Object.assign({}, G1, { tahta: 'h-' + gunEk(TRIG, -14) }))).status === 409, 'kapalı tahta kuralı aynı');
  // 4) nesne dilim ortasında kapatılırsa (işlemci sınırı) dilim küçülür, koşu baştan oynatılır, sonuç yine tutar
  sinir = 700; await yolla(G1); await bosalt(); const h = JSON.parse(depo.get('hal'));
  ok(sayac()['tuttu:'] === 2 && h.ust <= 700 && h.ust > 100, 'yarıda kesilince dilim küçülür ve koşu yine tutar (' + h.ust + ')');
  sinir = 1; await yolla(G1); await bosalt(); // en küçük dilimde bile kapanıyorsa sonsuza dek denemez
  ok(sayac()['oynatilamadi:yeniden'] === 1 && !sayac()['tutmadi:'] && sayac()['tutmadi:bitis'] === 1 && ![...depo.keys()].some(k => k.startsWith('is:')), 'hep kesilen koşu bırakılır, kuyruk boşalır'); sinir = 1e9;
  // 5) kuyruk sınırı, sağlık ucu, tablo yokken ve nesne yokken skor eskisi gibi
  for (let i = 0; i < W.KUYRUK_UST; i++) depo.set('is:dolu' + i, '{}'); await yolla(G1); ok(sayac()['kayit-yok:dolu'] === 1, 'dolu kuyruk sayılır'); [...depo.keys()].forEach(k => { if (k.startsWith('is:')) depo.delete(k); });
  const sg = await (await SK.isle(new Request('https://x/skor/saglik'), env, {})).json(); ok(sg.tablo && sg.nesne && sg.sonuc.tuttu === 2 && sg.sonuc.tutmadi === 3 && !/uydurma|Deneme/.test(JSON.stringify(sg)), 'sağlık ucu yalnız toplam verir');
  ok(!/uydurma-|Deneme/.test([...depo.values()].join()), 'nesnenin deposunda kimlik ve ad yok');
  // 6) eski istemci (kaydı bilmeyen js/online.js, v0.99.211 gövdesi) yeni sunucuya skor gönderir: 200, tabloya yazılır, yalnız "eski" sayılır
  { const y = await yolla({ tahta: T, ad: 'Eski', puan: 777, metre: 77 }, 'uydurma-eski'), j = await y.json(), t = await (await SK.isle(new Request('https://x/tablo?tahta=' + T), env, {})).json();
    ok(y.status === 200 && j.yazildi && j.puan === 777 && t.satirlar.some(s => s.ad === 'Eski' && s.puan === 777) && sayac()['kayit-yok:eski'] === 2, 'eski istemcinin skoru yazılır'); }
  // 7) oynatma skoru reddetmez ve bekletmez: nesne hiç yanıt vermezse de, hata verirse de skor 200 döner
  { const K0 = env.KOSU, asili = []; env.KOSU = { idFromName: a => a, get: () => ({ fetch: () => new Promise(() => {}) }) };
    const y = await Promise.race([yolla(G1, null, { ertele: p => asili.push(p) }), new Promise(c => setTimeout(() => c({ status: 'bekledi' }), 1500))]); ok(y.status === 200 && asili.length === 1, 'yanıt vermeyen nesne skoru bekletmez');
    env.KOSU = { idFromName: a => a, get: () => ({ fetch: async () => { throw new Error('sınır'); } }) }; ok((await yolla(G1)).status === 200, 'hata veren nesne skoru reddetmez'); env.KOSU = K0; }
  // 8) günlük temizlik: 90 günden eski sayım satırı silinir, yenisi kalır; tablo yokken de hata sayılmaz
  const gunluk = async () => { let b; await SK.default.scheduled({ scheduledTime: saat }, env, { waitUntil: p => { b = p; } }); await b; }, satir = () => db.prepare('SELECT COUNT(*) AS n FROM kosu_sayac').get().n, once8 = satir();
  db.exec("INSERT INTO kosu_sayac (gun, tur, sonuc, neden, aile, n) VALUES ('2026-01-01', 'g', 'tuttu', '', 'x', 1)"); await gunluk(); ok(satir() === once8 && once8 > 0, 'eski sayım satırı silinir, yenisi kalır');
  db.exec('DROP TABLE kosu_sayac'); alarm = null; ok((await yolla(G1)).status === 200 && (await yolla(Object.assign({}, G1, { k: undefined }))).status === 200, 'tablo yokken skor kabul'); await bosalt();
  delete env.KOSU; ok((await yolla(G1)).status === 200, 'nesne yokken skor kabul'); ok(db.prepare('SELECT COUNT(*) AS n FROM skorlar').get().n > 5, 'skorlar yazıldı');
  console.log(bad ? bad + ' hata / ' + say : 'Tamam: sıralama koşusu kaydı ve sunucuda oynatma, ' + say + ' denetim'); process.exit(bad ? 1 : 0);
})();
