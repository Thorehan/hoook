/* Hoook · canlı tırmanma yarışı testi (v0.99.111, Fable Görev 39; docs/yaris.md). Gerçek sunucuya hiç gidilmez.
   1) kurallar (js/kapisma-ag.js): önce bitişe varan kazanır, tavanda yüksekte olan, eşitlikte berabere, tavan/uzunluk sınırları
   2) kuyruk (sunucu/src/kuyruk-cekirdek.js, kuyruk.js) sahte soketlerle: tırmanma ayrı kuyrukta; normal oyuncu tırmanma
      kuyruğuna, tırmanma oyuncusu normal kuyruğa düşmez; tavanı ya da uzunluğu farklı olan eşleşmez; oda kurulurken ayar gider
   3) eşleşme odası (sunucu/src/oda-cekirdek.js): "basla" tavan ve uzunluğu taşır; tavanda yüksekte olan / eşitlikte berabere;
      kopma (5 sn haber yok) → öbürü kazanır; terk
   4) bayt bayt: Yarış, 30 Saniye ve Sudan Kaç'ın kuyruk ve oda iletileri v0.99.110 sunucusuyla aynı (git HEAD kopyası, aynı
      rastgele sayı ve saatle); istemcinin normal "ara" iletisi aynı
   5) eski sunucu: /oda/saglik'te "tirman" yoksa ya da arama "gecersiz" dönerse istemci "yok" der (yakında), hata vermez
   6) uçtan uca (tools/sahte-sunucu.js, gerçek Worker kodu): iki istemci (js/canli.js + js/oda.js, kanca 2 denemesi açık) sıraya
      girer, ısınmadan maça geçer (ara → bulundu → mac), aynı tohum, tavan ve uzunluğu alır, kazanan aynı botların ağsız maçıyla
      aynı, ölçüm olayı yok; sıradan çıkan eşleşmez; maçta kopan kaybeder
   Kullanım: node tools/yaris-canli-test.js   (eski sürüm karşılaştırması git ister; yoksa atlanır) */
'use strict';
process.env.YARIS = '2';
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const AG = require('../js/kapisma-ag.js');
const KC = require('../sunucu/src/kuyruk-cekirdek.js');
const { Kuyruk } = require('../sunucu/src/kuyruk.js');
const { Oda } = require('../sunucu/src/oda.js');
const { OdaCekirdek } = require('../sunucu/src/oda-cekirdek.js');
const K = require('../js/kapisma.js');
const Y = require('../js/yaris.js');
const S = require('./sahte-sunucu.js');

let hata = 0, n = 0, atlanan = 0;
const ok = (k, ad) => { n++; if (!k) { hata++; console.log('  ✗ ' + ad); } };
const bekle = ms => new Promise(r => setTimeout(r, ms));
const d = (T, m, won, bitisT) => ({ T, m, maxVy: 900, won: !!won, bitisT: won ? bitisT : null, sondu: false, sonduT: null });

// ---------- 1) kurallar ----------
function kuralTesti() {
  ok(AG.ESLESME_MODLAR.join() === 'yaris,otuz,su,tirman' && AG.MODLAR.join() === 'yaris,otuz,su', 'tırmanma yalnız eşleşme modlarında; arkadaş odası modları aynı');
  ok(JSON.stringify(AG.tirmanAyar({})) === '{"tavan":90,"boy":1625}', 'varsayılan tavan 90 sn, uzunluk 1625 m');
  ok(JSON.stringify(AG.tirmanAyar({ tavan: 5, boy: 99999 })) === '{"tavan":30,"boy":3000}' && JSON.stringify(AG.tirmanAyar({ tavan: 'x', boy: -3 })) === '{"tavan":90,"boy":1625}', 'tavan 30–300, uzunluk 100–3000; bozuk değer varsayılan');
  ok(AG.kuyrukAnahtar('yaris') === 'yaris' && AG.kuyrukAnahtar('tirman', { tavan: 60, boy: 900 }) === 'tirman:60:900', 'kuyruk anahtarı');
  const k = (a, b, t) => AG.agKarar('tirman', a, b, 'hiz', t);
  ok(k(d(40, 1600, true, 38.2), d(40, 1500)).kazanan === 'a' && k(d(40, 1600, true, 38.2), d(40, 1500)).neden === 'tepe', 'önce bitişe varan kazanır');
  ok(k(d(40, 1600, true, 38.2), d(37, 1500)) === null, 'rakibin saati bitiş anına yetişmeden karar yok');
  ok(k(d(45, 1600, true, 41.0), d(45, 1610, true, 40.5)).kazanan === 'b', 'ikisi de bitirdiyse kısa süre kazanır');
  ok(k(d(90, 800), d(90, 760), 90).kazanan === 'a' && k(d(90, 800), d(90, 760), 90).neden === 'sure', 'tavan doldu: yüksekte olan kazanır');
  ok(k(d(90, 800), d(90, 800), 90).kazanan === 'berabere', 'tavanda eşit yükseklik: berabere');
  ok(k(d(89.9, 800), d(90, 700), 90) === null && k(d(60, 800), d(60, 700), 60).kazanan === 'a', 'karar odanın tavanıyla (60 sn)');
  ok(AG.sonMu('tirman', d(60, 1), 60) && !AG.sonMu('tirman', d(60, 1), 90) && AG.sonMu('tirman', d(3, 5, true, 3)), 'kendi maçın: bitişte ya da tavanda biter');
  ok(AG.makul('tirman', d(40, 1600, true, 38), null, 41, 1625) === null && AG.makul('tirman', d(12, 1600, true, 11), null, 13, 1625) === 'tepe' && AG.makul('tirman', d(4, 100, true, 3.5), null, 5, 100) === null,
    'olanaksız denetimi: en kısa bitiş uzunluk ÷ 110 m/sn (1625 m → 14,8 sn; 100 m → 0,9 sn)');
  // hız 2 ile en hızlı botun ölçüleri olanaksız sınırlarının altında kalmalı (yanlışlıkla reddedilmesin)
  let enV = 0, enC = 0, enH = 0;
  for (const t of [1, 2, 3]) {
    const def = Y.kuyu(t), T = new K.Taraf('tirman', def), b = new K.Bot(4, t * 7919); let onc = null;
    for (let i = 0; i < 120 * 120 && !(T.s.status === 'won'); i++) { if (T.s.status === 'play') b.adim(T.s); T.adim(); const o = AG.ozet(T.durum()); enV = Math.max(enV, o.maxVy);
      if (i % 60 === 0) { if (onc) enC = Math.max(enC, (o.m - onc.m) / (o.T - onc.T)); onc = o; } }
    if (T.s.status === 'won') enH = Math.max(enH, def.bitisM / T.s.bitisT);
  }
  console.log('  en güçlü bot (hız 2, 3 kuyu): anlık hız ' + Math.round(enV) + ', yarım sn tırmanış ' + Math.round(enC) + ' m/sn, ortalama ' + enH.toFixed(1) + ' m/sn');
  ok(enV < AG.UST.hiz.tirman * 0.8 && enC < AG.UST.tirmanis.diger * 0.7 && enH > 0 && enH < AG.UST.tirmanHiz * 0.7,
    'en güçlü bot (hız 2): anlık hız ' + Math.round(enV) + ' < ' + AG.UST.hiz.tirman + ', yarım sn tırmanış ' + Math.round(enC) + ' m/sn < ' + AG.UST.tirmanis.diger + ', ortalama ' + enH.toFixed(1) + ' m/sn < ' + AG.UST.tirmanHiz);
  ok(AG.zorlaKarar('tirman', d(90, 900), d(50, 400), 'hiz', 90).kazanan === 'a', 'zorla karar: tavanı dolan yüksekteyse kazanır');
}

// ---------- 2) kuyruk ----------
function sahteCtx() { const S = new Set(); return { acceptWebSocket(ws) { S.add(ws); ws._S = S; }, getWebSockets() { return Array.from(S); }, storage: {} }; }
function soket() {
  let ek = null;
  const ws = { gelen: [], ham: [], kapali: false,
    send(s) { if (!ws.kapali) { ws.ham.push(s); ws.gelen.push(JSON.parse(s)); } },
    close() { ws.kapali = true; if (ws._S) ws._S.delete(ws); },
    serializeAttachment(o) { ek = JSON.parse(JSON.stringify(o)); }, deserializeAttachment() { return ek; } };
  return ws;
}
function sahteOdalar(OdaS) {
  const odalar = new Map(), kurlar = [];
  const ctxOda = () => { const dp = new Map(); return { storage: { async get(k) { return dp.get(k); }, async put(k, v) { dp.set(k, JSON.parse(JSON.stringify(v))); }, async deleteAll() { dp.clear(); },
    async setAlarm() {}, async deleteAlarm() {} }, getWebSockets() { return []; }, acceptWebSocket() {}, blockConcurrencyWhile(f) { return f(); } }; };
  const ODA = { idFromName: x => x, get(id) { if (!odalar.has(id)) odalar.set(id, new OdaS(ctxOda(), {})); const o = odalar.get(id);
    return { fetch: async (u, i) => { if (i && i.body) kurlar.push(i.body); return o.fetch(new Request(u, i)); } }; } };
  return { ODA, odalar, kurlar };
}
async function kuyrukTesti() {
  const v = KC.araDogrula({ t: 'ara', p: AG.PROTOKOL, mod: 'tirman', ayar: { tavan: 60, boy: 900 } });
  ok(v.mod === 'tirman' && v.anahtar === 'tirman:60:900' && v.ayar.tavan === 60, 'tırmanma araması geçerli, anahtar tavan ve uzunlukla');
  ok(JSON.stringify(KC.araDogrula({ t: 'ara', p: AG.PROTOKOL, mod: 'yaris' })) === JSON.stringify({ mod: 'yaris', p: AG.PROTOKOL }), 'Yarış araması eskisi gibi (ayar ve anahtar yok)');
  const N = sahteOdalar(Oda), Q = new Kuyruk(sahteCtx(), { ODA: N.ODA });
  const yeni = ip => { const ws = soket(); Q.kabul(ws, ip); return ws; };
  const ara = (ws, mod, ayar) => Q.webSocketMessage(ws, JSON.stringify(ayar ? { t: 'ara', p: AG.PROTOKOL, mod, ayar } : { t: 'ara', p: AG.PROTOKOL, mod }));
  const son = ws => ws.gelen[ws.gelen.length - 1] || {};
  const T1 = yeni('i1'), N1 = yeni('i2'), T2 = yeni('i3'), T3 = yeni('i4'), N2 = yeni('i5');
  await ara(T1, 'tirman', { tavan: 90, boy: 1625 });
  await ara(N1, 'yaris');
  ok(son(T1).t === 'sira' && son(N1).t === 'sira', 'normal oyuncu tırmanma bekleyenle eşleşmez (ikisi de sırada)');
  await ara(T2, 'tirman', { tavan: 60, boy: 1625 });
  ok(son(T2).t === 'sira' && son(T1).t === 'sira', 'tavanı farklı tırmanma eşleşmez');
  await ara(T3, 'tirman', { tavan: 90, boy: 1625 });
  ok(son(T1).t === 'eslesti' && son(T3).t === 'eslesti' && son(T1).mod === 'tirman' && son(T1).koltuk === 'kuran' && son(T3).koltuk === 'misafir', 'aynı tavan ve uzunluk eşleşir (ilk gelen kuran)');
  const kb = JSON.parse(N.kurlar[N.kurlar.length - 1]);
  ok(kb.mod === 'tirman' && kb.eslesme && kb.ayar && kb.ayar.tavan === 90 && kb.ayar.boy === 1625, 'eşleşme odası tavan ve uzunlukla kurulur');
  await ara(N2, 'yaris');
  ok(son(N1).t === 'eslesti' && son(N2).t === 'eslesti' && son(T2).t === 'sira', 'normal oyuncular kendi aralarında eşleşir; tırmanma bekleyen dokunulmadan kalır');
  ok(JSON.parse(N.kurlar[N.kurlar.length - 1]).ayar === undefined, 'normal eşleşme odasına ayar gitmez');
  await Q.webSocketMessage(T2, JSON.stringify({ t: 'iptal' }));
  ok(son(T2).t === 'iptal' && T2.kapali, 'sıradan çıkma (iptal)');
}

// ---------- 3) eşleşme odası ----------
function odaTesti() {
  const C = new OdaCekirdek(), t0 = 1e12;
  const [ja, jb] = C.kurEslesme('e:x', 'tirman', t0, { tavan: 45, boy: 800 });
  const g = []; const al = c => { for (const x of c.giden) g.push(x); return c; };
  al(C.baglan({ t: 'merhaba', p: AG.PROTOKOL, token: ja, ad: 'A', gor: {}, enY: 10 }, t0 + 10));
  al(C.baglan({ t: 'merhaba', p: AG.PROTOKOL, token: jb, ad: 'B', gor: {}, enY: 10 }, t0 + 20));
  const b = g.find(x => x[1].t === 'basla');
  ok(!!b && b[1].mod === 'tirman' && b[1].tavan === 45 && b[1].boy === 800, 'basla: tavan ve uzunluk gelir');
  const an = b[1].baslaAn, M = C.D.mac;
  ok(M.sinir === an + (45 + 20) * 1000, 'sunucu sınırı tavan + 20 sn');
  for (let s = 0; s <= 45; s += 0.5) { // iki taraf da bitişe varmadan tavan dolar: A 700 m, B 650 m
    al(C.mesaj('kuran', { t: 'k', tur: 1, o: [], d: d(s, Math.round(s * 15.5)) }, an + s * 1000));
    al(C.mesaj('misafir', { t: 'k', tur: 1, o: [], d: d(s, Math.round(s * 14.4)) }, an + s * 1000 + 5));
  }
  const s1 = g.find(x => x[1].t === 'sonuc');
  ok(!!s1 && s1[1].kazanan === 'kuran' && s1[1].neden === 'sure', 'tavanda yüksekte olan kazanır (sunucu kararı)');
  // eşitlik
  const C2 = new OdaCekirdek(), [a2, b2] = C2.kurEslesme('e:y', 'tirman', t0, { tavan: 30, boy: 3000 }), g2 = [];
  C2.baglan({ t: 'merhaba', p: AG.PROTOKOL, token: a2, ad: 'A', gor: {}, enY: 1 }, t0); const c2 = C2.baglan({ t: 'merhaba', p: AG.PROTOKOL, token: b2, ad: 'B', gor: {}, enY: 1 }, t0);
  const an2 = c2.giden.find(x => x[1].t === 'basla')[1].baslaAn;
  for (let s = 0; s <= 30; s += 0.5) { for (const k of ['kuran', 'misafir']) for (const x of C2.mesaj(k, { t: 'k', tur: 1, o: [], d: d(s, Math.round(s * 10)) }, an2 + s * 1000).giden) g2.push(x); }
  const s2 = g2.find(x => x[1].t === 'sonuc');
  ok(!!s2 && s2[1].kazanan === 'berabere' && s2[1].neden === 'sure', 'tavanda eşit yükseklik: berabere');
  // kopma: B 10. sn'den sonra haber vermez
  const C3 = new OdaCekirdek(), [a3, b3] = C3.kurEslesme('e:z', 'tirman', t0, { tavan: 90, boy: 1625 }), g3 = [];
  C3.baglan({ t: 'merhaba', p: AG.PROTOKOL, token: a3, ad: 'A', gor: {}, enY: 1 }, t0); const c3 = C3.baglan({ t: 'merhaba', p: AG.PROTOKOL, token: b3, ad: 'B', gor: {}, enY: 1 }, t0);
  const an3 = c3.giden.find(x => x[1].t === 'basla')[1].baslaAn;
  for (let s = 0; s <= 20; s += 0.5) {
    for (const x of C3.mesaj('kuran', { t: 'k', tur: 1, o: [], d: d(s, s * 10) }, an3 + s * 1000).giden) g3.push(x);
    if (s <= 10) for (const x of C3.mesaj('misafir', { t: 'k', tur: 1, o: [], d: d(s, s * 12) }, an3 + s * 1000).giden) g3.push(x);
    for (const x of C3.zaman(an3 + s * 1000 + 1).giden) g3.push(x);
  }
  const s3 = g3.find(x => x[1].t === 'sonuc');
  ok(!!s3 && s3[1].kazanan === 'kuran' && s3[1].neden === 'kopma', 'maçta 5 sn haber vermeyen kaybeder (kopma), öndeyken de');
  // terk
  const C4 = new OdaCekirdek(), [a4, b4] = C4.kurEslesme('e:w', 'tirman', t0, {}), g4 = [];
  C4.baglan({ t: 'merhaba', p: AG.PROTOKOL, token: a4, ad: 'A', gor: {}, enY: 1 }, t0); C4.baglan({ t: 'merhaba', p: AG.PROTOKOL, token: b4, ad: 'B', gor: {}, enY: 1 }, t0);
  for (const x of C4.mesaj('misafir', { t: 'ayril' }, t0 + 9000).giden) g4.push(x);
  const s4 = g4.find(x => x[1].t === 'sonuc');
  ok(!!s4 && s4[1].kazanan === 'kuran' && s4[1].neden === 'terk' && g4.some(x => x[0] === 'kuran' && x[1].t === 'ayrildi'), 'maçtan çıkan kaybeder, öbürüne "ayrıldı"');
  // arkadaş odasında tırmanma yok
  const C5 = new OdaCekirdek(); C5.kur('ABCD', 'tirman', t0); ok(C5.D.mod === 'yaris', 'arkadaş odası tırmanma modunu kabul etmez');
}

// ---------- 4) bayt bayt: v0.99.110 sunucusu ile aynı ----------
function eskiKopya(etiket) { // etiket: karşılaştırılan sürüm (tools/tirman-ranked-test.js başka sürüm verir)
  const kok = fs.mkdtempSync(path.join(os.tmpdir(), 'hoook-eski-'));
  // karşılaştırma tabanı: bu sürümün değişikliklerinden önceki commit (v0.99.110 = geri-donus-v0.99.110)
  const taban = execFileSync('git', ['rev-parse', (etiket || 'geri-donus-v0.99.110') + '^{commit}'], { cwd: path.join(__dirname, '..'), stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
  const al2 = f => { const h = path.join(kok, f); fs.mkdirSync(path.dirname(h), { recursive: true }); fs.writeFileSync(h, execFileSync('git', ['show', taban + ':' + f], { cwd: path.join(__dirname, '..') })); };
  for (const f of ['sunucu/package.json', 'sunucu/src/kuyruk-cekirdek.js', 'sunucu/src/kuyruk.js', 'sunucu/src/oda.js', 'sunucu/src/oda-cekirdek.js', 'sunucu/src/ad.js', 'js/kapisma-ag.js']) al2(f);
  return kok;
}
function sabitRastgele(f) { // aynı rastgele sayılar ve aynı saat: iki sürüm aynı girdiyle koşar
  const gercek = globalThis.crypto, eskiNow = Date.now; let x = 12345, t = 1.7e12;
  const sahte = { getRandomValues(a) { for (let i = 0; i < a.length; i++) { x = (x * 1103515245 + 12345) >>> 0; a[i] = a instanceof Uint8Array ? x >>> 24 : x; } return a; }, subtle: gercek.subtle, randomUUID: () => gercek.randomUUID() };
  Object.defineProperty(globalThis, 'crypto', { value: sahte, configurable: true, writable: true });
  Date.now = () => (t += 7);
  return Promise.resolve().then(f).finally(() => { Object.defineProperty(globalThis, 'crypto', { value: gercek, configurable: true, writable: true }); Date.now = eskiNow; });
}
async function senaryo(KuyrukS, OdaS, CekS, modlar) { // kuyruk + eşleşme odası iletileri (üç mod), sıralı ham metin
  const out = [];
  for (const mod of modlar || ['yaris', 'otuz', 'su']) {
    const N = sahteOdalar(OdaS), Q = new KuyrukS(sahteCtx(), { ODA: N.ODA });
    const A = soket(), B = soket(); Q.kabul(A, 'ipA'); Q.kabul(B, 'ipB');
    await Q.webSocketMessage(A, JSON.stringify({ t: 'ara', p: AG.PROTOKOL, mod })); await Q.webSocketMessage(B, JSON.stringify({ t: 'ara', p: AG.PROTOKOL, mod }));
    out.push(mod + ' kuyruk', A.ham.join('|'), B.ham.join('|'), N.kurlar.join('|'));
    const C = new CekS(), t0 = 1e12, [ja, jb] = C.kurEslesme('e:abc', mod, t0), g = [];
    const al = c => { for (const x of c.giden) g.push(JSON.stringify(x)); };
    al(C.baglan({ t: 'merhaba', p: AG.PROTOKOL, token: ja, ad: 'Ayla', gor: { govde: 'govde-mavi' }, enY: 30 }, t0 + 5));
    al(C.baglan({ t: 'merhaba', p: AG.PROTOKOL, token: jb, ad: 'Berk', gor: {}, enY: 12 }, t0 + 9));
    const an = C.D.mac.baslaAn;
    for (let s = 0; s <= 40; s += 0.5) {
      al(C.mesaj('kuran', { t: 'k', tur: 1, o: [[s, 100, -s * 300, null, null, 0]], d: { T: s, m: Math.round(s * 14), maxVy: 1200, won: false, bitisT: null, sondu: false, sonduT: null } }, an + s * 1000));
      if (s !== 20) al(C.mesaj('misafir', { t: 'k', tur: 1, o: [], d: { T: s, m: Math.round(s * 13), maxVy: 1100, won: false, bitisT: null, sondu: false, sonduT: null } }, an + s * 1000 + 3));
      al(C.zaman(an + s * 1000 + 4));
    }
    al(C.kop('misafir', an + 41000)); al(C.baglan({ t: 'merhaba', p: AG.PROTOKOL, token: jb, ad: 'Berk', gor: {}, enY: 12 }, an + 41500)); // dönüş: "basla" geri
    al(C.zaman(an + 400000));
    al(C.mesaj('kuran', { t: 'rovans' }, an + 401000)); al(C.mesaj('misafir', { t: 'rovans' }, an + 401100));
    al(C.mesaj('kuran', { t: 'ayril' }, an + 402000));
    out.push(mod + ' oda', g.join('\n'));
  }
  return out;
}
async function baytTesti() {
  let kok;
  // git deposu ya da etiket yoksa (kopyalanmış klasör) bu denetim atlanır; öbürleri sürer (v0.99.112)
  try { kok = eskiKopya(); } catch (e) { console.log('  atlandı: bayt karşılaştırması (eski sürüm geri-donus-v0.99.110 git ile alınamadı)'); atlanan++; return; }
  const E = { K: require(path.join(kok, 'sunucu/src/kuyruk.js')).Kuyruk, O: require(path.join(kok, 'sunucu/src/oda.js')).Oda, C: require(path.join(kok, 'sunucu/src/oda-cekirdek.js')).OdaCekirdek };
  const eski = await sabitRastgele(() => senaryo(E.K, E.O, E.C)), yeni = await sabitRastgele(() => senaryo(Kuyruk, Oda, OdaCekirdek));
  let ayni = eski.length === yeni.length, ilk = -1;
  for (let i = 0; i < eski.length; i++) if (eski[i] !== yeni[i]) { ayni = false; if (ilk < 0) ilk = i; }
  ok(ayni, 'Yarış, 30 Saniye, Sudan Kaç: kuyruk ve oda iletileri v0.99.110 ile bayt bayt aynı' + (ilk >= 0 ? ' (ilk fark: ' + eski[ilk - (ilk % 2 ? 1 : 0)] + ')' : ''));
  ok(yeni.join('').length > 5000 && /"t":"sonuc"/.test(yeni.join('')) && /"geri":true/.test(yeni.join('')), 'karşılaştırma senaryosu dolu (sonuç, dönüş, rövanş, ayrılma)');
  try { fs.rmSync(kok, { recursive: true, force: true }); } catch (e) { /* */ }
}

// ---------- istemci (js/canli.js + js/oda.js) ayrı window ile ----------
function Istemci(url, ad, guc, ek) {
  const I = this; I.ad = ad; I.guc = guc; I.durumlar = []; I.maclar = []; I.olaylar = []; I.menu = 0; I.yarisCanli = 0;
  ek = ek || {};
  const ONL = { ayar: () => ({ url }), acik: () => false, kancaAcik: () => true, yerelKilit: () => false, // kanca 2 denemesi: online kapalı
    rankedAcik: () => !!ek.belge, rankedBelge: yeni => ek.belge ? Promise.resolve(typeof ek.belge === 'function' ? ek.belge(yeni) : ek.belge) : Promise.reject(new Error('giriş yok')) }; // v0.99.113
  const G = {
    save: () => ({ profile: { name: ad } }), kusanilan: () => ({}), enYuksek: () => 999,
    kapAgMacta: () => !!I.mac, kapOlay: (tur, sn) => I.olaylar.push([tur, sn]), anaMenu: () => { I.menu++; I.mac = null; },
    startKapisma: (mod, g0, t0, o) => { if (o && o.ag) I.basla(o.ag); }, kapAgIleti: m => I.ileti(m), yarisCanli: r => { I.yarisCanli++; I.sonRanked = r === true; }
  };
  const eski = { window: global.window, location: global.location, fetch: global.fetch };
  global.window = { KuyuOnline: ONL, KuyuKapismaAg: AG, KuyuGame: G, KuyuGorunum: { yaris: true, kanca: true, hiz: true }, KuyuYaris: Object.assign({}, Y, { AYAR: Object.assign({}, Y.AYAR, ek.ayar || {}) }) };
  global.location = { search: '?canli=1' + (ek.ara || '') };
  if (ek.WebSocket) global.WebSocket = ek.WebSocket;
  for (const f of ['../js/oda.js', '../js/canli.js']) { delete require.cache[require.resolve(f)]; require(f); }
  I.O = global.window.KuyuOda; I.C = global.window.KuyuCanli;
  global.window = eski.window; global.location = eski.location;
}
Istemci.prototype.sira = function (ranked) { const I = this; I.R = I.C.tirmanAra(dd => I.durumlar.push(dd), ranked); return I.R; };
Istemci.prototype.basla = function (g) { // game.js kapKur + kapAgGonder: ağ maçı, oyuncu yerine bot
  const I = this, tohum = K.havuzTohum(g.mod, K.rng(g.tohum));
  clearInterval(I.iv);
  const M = new K.Mac({ mod: g.mod, tohum, rakip: new K.AgKaynagi(g.ad), acik: K.acikTurler(g.enY), ag: true, tavan: g.tavan, boy: g.boy, oyuncuBot: new K.Bot(I.guc, tohum ^ (I.guc + 1) * 7919) });
  const mac = { g, tohum, M, sonuc: null, rovans: null, bitisM: M.oy.s.def.bitisM }; I.mac = mac; I.maclar.push(mac);
  let buf = [], ornekT = 0, paketT = -1, sonGitti = false, acc = 0, onceki = null;
  I.iv = setInterval(() => {
    const simdi = Date.now(); if (simdi < g.baslaAn) return;
    if (onceki == null) onceki = g.baslaAn;
    acc += (simdi - onceki) / 1000; onceki = simdi;
    let k = 0; while (acc >= 1 / 120 && k < 40 && !M.bitti) { M.adim(); acc -= 1 / 120; k++; }
    if (M.bitti || sonGitti || I.dondu) return;
    const T = M.oy.s.t;
    if (T + 1e-9 >= ornekT) { buf.push(AG.ornek(M.oy.durum())); ornekT = Math.floor(T * 10 + 1e-6) / 10 + 0.1; if (buf.length > 20) buf.shift(); }
    if (M.t - paketT >= AG.PAKET_MS / 1000 || M.oySon) { if (g.kanal.gonder({ t: 'k', tur: g.tur, o: buf, d: M.ozet() })) { buf = []; paketT = M.t; if (M.oySon) sonGitti = true; } }
  }, 4);
};
Istemci.prototype.ileti = function (m) {
  const mac = this.mac; if (!mac) return;
  if (m.t === 'k') mac.M.rakip.ekle(m.o, m.d);
  else if (m.t === 'sonuc' && m.tur === mac.g.tur) { mac.sonuc = m; clearInterval(this.iv); }
  else if (m.t === 'rank') mac.rank = m; // v0.99.113
  else if (m.t === 'ayrildi') mac.rovans = m;
};
function agsiz(tohum, gA, gB, tavan, boy) { // aynı botların ağsız maçı
  const ac = K.acikTurler(999), mk = () => new K.Taraf('tirman', K.parkur('tirman', tohum, ac, K.suTakvim(null), null, boy), K.suTakvim(null));
  const a = mk(), b = mk(), ba = new K.Bot(gA, tohum ^ (gA + 1) * 7919), bb = new K.Bot(gB, tohum ^ (gB + 1) * 7919);
  for (let i = 0; i < 120 * 400; i++) {
    const sa = AG.sonMu('tirman', AG.ozet(a.durum()), tavan), sb = AG.sonMu('tirman', AG.ozet(b.durum()), tavan);
    if (!sa && !a.bitti && a.s.status === 'play') ba.adim(a.s);
    if (!sb && !b.bitti && b.s.status === 'play') bb.adim(b.s);
    if (!sa) a.adim(); if (!sb) b.adim();
    const k = AG.agKarar('tirman', AG.ozet(a.durum()), AG.ozet(b.durum()), 'hiz', tavan);
    if (k) return k;
  }
  return null;
}

// ---------- 5) eski sunucu ----------
async function eskiSunucuTesti() {
  // arama "gecersiz" (v0.99.110 kuyruğu tırmanmayı tanımaz) → 'yok', bota düşme ya da hata yok
  const gidenler = [];
  function SahteWS(u) { const w = this; w.readyState = 0; setTimeout(() => { w.readyState = 1; w.onopen && w.onopen(); }, 5); w.u = u; }
  SahteWS.prototype.send = function (s) { gidenler.push(s); const w = this, m = JSON.parse(s); if (m.t === 'ara') setTimeout(() => { w.onmessage && w.onmessage({ data: JSON.stringify(m.mod === 'tirman' ? { t: 'hata', kod: 'gecersiz' } : { t: 'sira', mod: m.mod }) }); if (m.mod === 'tirman') { w.readyState = 3; w.onclose && w.onclose({}); } }, 5); };
  SahteWS.prototype.close = function () { this.readyState = 3; };
  const eskiWS = global.WebSocket;
  const I = new Istemci('http://eski.invalid', 'Eski', 2, { WebSocket: SahteWS });
  I.sira(); await bekle(120);
  ok(I.durumlar[I.durumlar.length - 1] === 'yok' && I.C.tirmanDurum() === 'yok', 'eski sunucu tırmanma aramasını reddedince durum "yok" (giriş "yakında")');
  ok(I.C.tirmanAra(() => {}) === null, 'sonra yeniden sıraya girilmez (sunucu tanımıyor)');
  // normal arama iletisi eskisi gibi
  const J = new Istemci('http://eski.invalid', 'Eski2', 2, { WebSocket: SahteWS });
  const h = J.C.ara('yaris', { bot: () => {} }); await bekle(60); h.iptal();
  ok(gidenler.includes('{"t":"ara","p":' + AG.ISTEMCI_P + ',"mod":"yaris"}') || gidenler.includes('{"t":"ara","p":1,"mod":"yaris"}'), 'normal "ara" iletisi bayt bayt aynı (ayar alanı yok)');
  ok(gidenler.some(s => /"mod":"tirman","ayar":\{"tavan":90,"boy":\d+\}/.test(s)), 'tırmanma araması tavan ve uzunlukla gider');
  // /oda/saglik: eslesmeModlar yok → yok; varsa → var
  const eskiFetch = global.fetch;
  for (const [cevap, beklenen] of [[{ ok: true, protokol: 3, destek: [1, 2, 3], oda: true, eslesme: true }, 'yok'], [{ ok: true, eslesmeModlar: AG.ESLESME_MODLAR }, 'var'], [{ ok: true, eslesmeModlar: AG.ESLESME_MODLAR, kuyu: Y.imza() }, 'var'], [{ ok: true, eslesmeModlar: AG.ESLESME_MODLAR, kuyu: 'baska' }, 'yok']]) {
    global.fetch = async () => ({ json: async () => cevap });
    const Z = new Istemci('http://eski.invalid', 'S', 2, { WebSocket: SahteWS });
    const v = await new Promise(r => Z.C.tirmanSaglik(r));
    ok(v === beklenen, '/oda/saglik ' + (beklenen === 'var' ? 'tirman içeriyor → "Rakip ara"' : cevap.kuyu ? 'kuyuları başka sürümden → "yakında"' : 'eski (eslesmeModlar yok) → "yakında"'));
  }
  global.fetch = async () => { throw new Error('ağ yok'); };
  const Z2 = new Istemci('http://eski.invalid', 'S2', 2, { WebSocket: SahteWS });
  ok(await new Promise(r => Z2.C.tirmanSaglik(r)) === 'yok', 'sunucuya ulaşılamazsa "yakında" (hata yok)');
  global.fetch = eskiFetch; global.WebSocket = eskiWS;
  // anahtar kapalıyken (yaris yok) tırmanma kapalı, canlı Sıradan kapısı eskisi gibi (kanca 2'de kapalı)
  const eskiW = global.window, eskiL = global.location;
  global.window = { KuyuOnline: { ayar: () => ({ url: 'http://x' }), acik: () => true, kancaAcik: () => false, yerelKilit: () => false }, KuyuKapismaAg: AG, KuyuGame: {} , KuyuGorunum: { yaris: false, kanca: false } };
  global.location = { search: '' };
  for (const f of ['../js/oda.js', '../js/canli.js']) { delete require.cache[require.resolve(f)]; require(f); }
  ok(!global.window.KuyuCanli.tirmanAcik() && global.window.KuyuCanli.tirmanAra(() => {}) === null, 'anahtar kapalı: tırmanma sırası yok');
  ok(global.window.KuyuCanli.acik() === true, 'anahtar kapalı: canlı Sıradan açık (bugünkü gibi)');
  global.window = eskiW; global.location = eskiL;
}

// ---------- 6) uçtan uca ----------
async function uctanUca() {
  const k = S.kur({ ag: { gecikme: 0, titreme: 0, kayip: 0 } });
  await new Promise(r => k.sunucu.listen(0, '127.0.0.1', r));
  const url = 'http://127.0.0.1:' + k.sunucu.address().port;
  try {
    // a) ısınmadan maça: A sıraya girer (bekler), B 1 sn sonra; kısa kuyu (100 m) ve 40 sn tavan
    const ay = { canliTavan: 40, ozelBoy: 100, hedefBoy: 2000 };
    const A = new Istemci(url, 'Ayla', 4, { ayar: ay }), B = new Istemci(url, 'Berk', 2, { ayar: ay });
    A.sira(); await bekle(1000);
    ok(A.durumlar[A.durumlar.length - 1] === 'ara' && !A.mac, 'sıraya giren bekler (ısınma), bot yok');
    B.sira();
    for (let i = 0; i < 40 && !(A.mac && B.mac); i++) await bekle(250);
    const ga = A.mac && A.mac.g, gb = B.mac && B.mac.g;
    ok(!!(ga && gb) && ga.mod === 'tirman' && ga.tohum === gb.tohum && ga.tavan === 40 && ga.boy === 100 && gb.tavan === 40 && ga.koltuk === 'kuran',
      'eşleşti: aynı tohum, tavan 40 sn, uzunluk 100 m (ilk giren kuran)');
    ok(A.durumlar.join(',').indexOf('ara,bulundu') >= 0 && A.durumlar[A.durumlar.length - 1] === 'bulundu' && A.C.tirmanDurum() === 'mac', 'durum: ara → bulundu → maç');
    if (ga && gb) {
      ok(Math.abs(A.mac.bitisM - B.mac.bitisM) < 1e-9 && A.mac.bitisM >= 85 && A.mac.bitisM < 160, 'iki tarafta aynı kuyu (' + Math.floor(A.mac.bitisM) + ' m)');
      for (let i = 0; i < 160 && !(A.mac.sonuc && B.mac.sonuc); i++) await bekle(250);
      const s = A.mac.sonuc, ref = agsiz(A.mac.tohum, 4, 2, 40, 100), refK = ref && (ref.kazanan === 'a' ? 'kuran' : ref.kazanan === 'b' ? 'misafir' : 'berabere');
      ok(!!s && !!B.mac.sonuc && s.kazanan === refK && s.neden === ref.neden && B.mac.sonuc.kazanan === s.kazanan,
        'kazanan ağsız maçla aynı: ' + (s && s.kazanan + '/' + s.neden) + ' (beklenen ' + refK + '/' + (ref && ref.neden) + ')');
      ok(!A.olaylar.length && !B.olaylar.length, 'ölçüm olayı gönderilmedi');
      A.mac.g.menu(); for (let i = 0; i < 20 && !(B.mac.rovans); i++) await bekle(100);
      ok(B.mac.rovans && B.mac.rovans.t === 'ayrildi' && A.menu === 1 && A.C.tirmanDurum() === null, 'sonuçtan sonra Çık → sıradan da çıkılır, rakibe "ayrıldı"');
      B.mac.g.yeni(); ok(B.yarisCanli === 1, 'Yeniden → yeni ısınma ve sıra');
      B.C.tirmanBirak();
    }
    // b) sıradan çıkan eşleşmez; tavanı farklı eşleşmez
    const Cc = new Istemci(url, 'Cem', 2, { ayar: ay }), D = new Istemci(url, 'Dila', 2, { ayar: ay }), F = new Istemci(url, 'Fer', 2, { ayar: { canliTavan: 41, ozelBoy: 100 } });
    Cc.sira(); await bekle(600); Cc.C.tirmanBirak(); await bekle(400);
    D.sira(); F.sira(); await bekle(2500);
    ok(!Cc.mac && !D.mac && !F.mac && D.C.tirmanDurum() === 'ara' && F.C.tirmanDurum() === 'ara', 'sıradan çıkan eşleşmez; tavanı farklı olan eşleşmez');
    // c) normal oyuncu tırmanma bekleyenle eşleşmez
    const Nn = new Istemci(url, 'Nur', 2); let botNeden = null; const nh = Nn.C.ara('yaris', { bot: x => { botNeden = x; } });
    await bekle(2000);
    ok(!D.mac && D.C.tirmanDurum() === 'ara' && !botNeden, 'normal Yarış araması tırmanma bekleyenle eşleşmez');
    nh.iptal(); D.C.tirmanBirak(); F.C.tirmanBirak();
    // d) maçta kopma: uzun kuyu, B 3. sn'de bağlantıyı kaybeder ve dönmez
    const ay2 = { canliTavan: 90, ozelBoy: 1625 };
    const P = new Istemci(url, 'Pa', 3, { ayar: ay2 }), Q = new Istemci(url, 'Qe', 3, { ayar: ay2 });
    P.sira(); await bekle(300); Q.sira();
    for (let i = 0; i < 40 && !(P.mac && Q.mac); i++) await bekle(250);
    if (P.mac && Q.mac) {
      await bekle(Math.max(0, P.mac.g.baslaAn - Date.now()) + 3000);
      clearInterval(Q.iv); Q.dondu = true; const bag = Q.mac.g.kanal; bag.bitti = true; try { bag.ws.close(); } catch (e) { /* */ }
      for (let i = 0; i < 60 && !P.mac.sonuc; i++) await bekle(250);
      ok(!!P.mac.sonuc && P.mac.sonuc.kazanan === P.mac.g.koltuk && P.mac.sonuc.neden === 'kopma', 'maçta kopup dönmeyen kaybeder (kopma)');
    } else ok(false, 'kopma denemesi: eşleşme olmadı');
    P.C.tirmanBirak(); Q.C.tirmanBirak();
  } finally { k.sunucu.close(); }
}

module.exports = { Istemci, agsiz, eskiKopya, sabitRastgele, senaryo, sahteCtx, soket, sahteOdalar };
if (require.main === module) (async () => {
  kuralTesti();
  await kuyrukTesti();
  odaTesti();
  await baytTesti();
  await eskiSunucuTesti();
  await uctanUca();
  console.log(hata ? hata + ' HATA (' + n + ' denetim)' : 'Tamam: canlı tırmanma, ' + n + ' denetim' + (atlanan ? ', ' + atlanan + ' atlandı' : ''));
  process.exit(hata ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
