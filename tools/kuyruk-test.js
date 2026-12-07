/* Hoook · genel eşleşme birim testleri (Görev 5b, v0.99.61; docs/istisare-11-canli.md).
   1) kuyruk çekirdeği (sunucu/src/kuyruk-cekirdek.js): ara denetimi, ilk gelen, mod ayrımı, süre, IP sınırı
   2) kuyruk nesnesi (sunucu/src/kuyruk.js) sahte soketlerle: sıra, eşleşme, eşleşme odasının kurulması, iptal, hata kodları
   2b) uyku: boş kuyruk süre harcamaz (zamanlayıcı/alarm/depo yok, Hibernation)
   3) eşleşme odası (sunucu/src/oda-cekirdek.js kurEslesme): kendiliğinden başlama, jetonsuz giriş yok, enY, ayrılma, 15 sn, rövanş
   Kullanım: node tools/kuyruk-test.js */
'use strict';
const KC = require('../sunucu/src/kuyruk-cekirdek.js');
const { Kuyruk } = require('../sunucu/src/kuyruk.js');
const { Oda } = require('../sunucu/src/oda.js');
const { OdaCekirdek, ESLESME_GEL, ESLESME_SONUC, BEKLE_KOPMA, BASLA_MS } = require('../sunucu/src/oda-cekirdek.js');
const AG = require('../js/kapisma-ag.js');

let hata = 0, n = 0;
const ok = (k, ad) => { n++; if (!k) { hata++; console.log('  ✗ ' + ad); } };

// ---------- 1) çekirdek ----------
{
  ok(KC.araDogrula({ t: 'ara', p: AG.PROTOKOL, mod: 'yaris' }).mod === 'yaris', 'geçerli arama');
  ok(KC.araDogrula({ t: 'ara', p: 99, mod: 'yaris' }).hata === 'surum', 'bilinmeyen protokol: surum');
  ok(KC.araDogrula({ t: 'ara', p: 1, mod: 'cark' }).hata === 'gecersiz', 'ranked (çark) kuyruğu yok');
  ok(KC.araDogrula({ t: 'x' }).hata === 'gecersiz', 'ara olmayan ileti');
  const t = 1e12, b = (mod, dt, ek) => ({ a: Object.assign({ durum: 'bekle', mod, t: t - dt, s: dt, ip: 'i1' }, ek || {}) });
  const L = [b('yaris', 3000), b('otuz', 9000), b('yaris', 8000), b('yaris', 70000), b('su', 100, { durum: 'eslesiyor' })];
  ok(KC.esBul(L, 'yaris', t) === L[2], 'ilk gelen (en eski, süresi dolmamış) eşleşir');
  ok(KC.esBul(L, 'otuz', t) === L[1], 'mod başına ayrı kuyruk');
  ok(KC.esBul(L, 'su', t) === null, 'eşleşmekte olan yeniden verilmez');
  ok(KC.eskiler(L, t).length === 1 && KC.eskiler(L, t)[0] === L[3], '60 sn\'yi geçen bekleyen düşer');
  ok(KC.ipSay(L, 'i1') === 5 && KC.ipSay(L, 'i2') === 0, 'IP sayımı (bekleyen + eşleşen)');
  ok(KC.ODA_AD.test(KC.odaAdi()) && KC.odaAdi() !== KC.odaAdi(), 'oda adı 24 onaltılık hane, her seferinde başka');
}

// ---------- 2) kuyruk nesnesi ----------
function sahteCtx() {
  const S = new Set(), ctx = { acceptWebSocket(ws) { S.add(ws); ws._S = S; }, getWebSockets() { return Array.from(S); }, storage: {} };
  return ctx;
}
function soket() {
  let ek = null;
  const ws = { gelen: [], kapali: false,
    send(s) { if (!ws.kapali) ws.gelen.push(JSON.parse(s)); },
    close() { ws.kapali = true; if (ws._S) ws._S.delete(ws); },
    serializeAttachment(o) { ek = JSON.parse(JSON.stringify(o)); }, deserializeAttachment() { return ek; } };
  return ws;
}
function sahteOdaNesneleri() {
  const odalar = new Map();
  const ctxOda = () => { const d = new Map(); return { storage: { async get(k) { return d.get(k); }, async put(k, v) { d.set(k, JSON.parse(JSON.stringify(v))); }, async deleteAll() { d.clear(); },
    async setAlarm() {}, async deleteAlarm() {} }, getWebSockets() { return []; }, acceptWebSocket() {}, blockConcurrencyWhile(f) { return f(); } }; };
  const ODA = { idFromName: x => x, get(id) { if (!odalar.has(id)) odalar.set(id, new Oda(ctxOda(), {})); const o = odalar.get(id); return { fetch: (u, i) => o.fetch(new Request(u, i)) }; } };
  return { ODA, odalar };
}
(async () => {
  const N = sahteOdaNesneleri(), ctx = sahteCtx(), Q = new Kuyruk(ctx, { ODA: N.ODA });
  const yeni = ip => { const ws = soket(); Q.kabul(ws, ip || 'ipA'); return ws; };
  const ara = (ws, mod, p) => Q.webSocketMessage(ws, JSON.stringify({ t: 'ara', p: p || AG.PROTOKOL, mod }));
  const son = ws => ws.gelen[ws.gelen.length - 1] || {};
  const A = yeni('ip1'), B = yeni('ip2'), C = yeni('ip3');
  await ara(A, 'yaris'); await ara(B, 'otuz');
  ok(son(A).t === 'sira' && son(B).t === 'sira' && !A.kapali, 'ilk arayan kuyrukta bekler');
  await ara(C, 'yaris');
  const ea = son(A), ec = son(C);
  ok(ea.t === 'eslesti' && ec.t === 'eslesti' && ea.oda === ec.oda && ea.koltuk === 'kuran' && ec.koltuk === 'misafir' && ea.token !== ec.token, 'aynı modda iki arayan eşleşir; ilk gelen kuran');
  ok(A.kapali && C.kapali && !B.kapali, 'eşleşenlerin kuyruk soketi kapanır, öbür moddaki bekler');
  ok(ea.mod === 'yaris' && KC.ODA_AD.test(ea.oda), 'eşleşme iletisinde mod ve oda adı');
  const oda = N.odalar.get('e:' + ea.oda);
  ok(oda && oda.C.D.eslesme && oda.C.D.k.kuran.token === ea.token && oda.C.D.k.misafir.token === ec.token, 'eşleşme odası iki jetonla kurulur');
  // iptal
  await Q.webSocketMessage(B, JSON.stringify({ t: 'iptal' }));
  ok(son(B).t === 'iptal' && B.kapali, 'iptal: kuyruktan çıkar, soket kapanır');
  const D = yeni('ip4'); await ara(D, 'otuz');
  ok(son(D).t === 'sira', 'iptal eden eşleşmeye verilmez');
  // sayfa kapandı (soket koptu): kuyruktan düşer
  await Q.webSocketClose(D, 1001); D.kapali = true; ctx.getWebSockets().forEach(w => { if (w === D) w._S.delete(w); });
  const E = yeni('ip5'); await ara(E, 'otuz');
  ok(son(E).t === 'sira', 'kapanan sayfanın araması eşleşmez');
  // hatalar
  const F = yeni('ip6'); await ara(F, 'yaris', 99); ok(son(F).t === 'hata' && son(F).kod === 'surum' && F.kapali, 'eski sürüm: surum');
  const G = yeni('ip6'); await ara(G, 'cark'); ok(son(G).kod === 'gecersiz', 'ranked kuyruğu yok');
  const ayni = [0, 1, 2, 3, 4].map(() => yeni('ipX'));
  for (const w of ayni) await ara(w, 'su');
  // aynı IP'den 5 arama: ilk ikisi eşleşir (2 eşleşiyor/bitti), sonra 3'ü bekler … sınır yalnız bekleyen + eşleşen sayar
  ok(ayni.filter(w => son(w).t === 'eslesti').length === 4 && son(ayni[4]).t === 'sira', 'aynı evden iki telefon eşleşebilir (aynı IP)');
  // IP sınırı: aynı IP'den 3 bekleyen (üç ayrı mod) + 1 eşleşmekte olan = 4; 5. arama reddedilir
  const ctx3 = sahteCtx(), Q3 = new Kuyruk(ctx3, { ODA: N.ODA }), W3 = [];
  for (let i = 0; i < 4; i++) { const w = soket(); Q3.kabul(w, 'ipW'); W3.push(w); }
  for (let i = 0; i < 3; i++) await Q3.webSocketMessage(W3[i], JSON.stringify({ t: 'ara', p: AG.PROTOKOL, mod: AG.MODLAR[i] }));
  W3[3].serializeAttachment({ durum: 'eslesiyor', ip: 'ipW', mod: 'su', t: Date.now() }); // oda kurulurken
  const w5 = soket(); Q3.kabul(w5, 'ipW'); await Q3.webSocketMessage(w5, JSON.stringify({ t: 'ara', p: AG.PROTOKOL, mod: 'yaris' }));
  ok(son(w5).t === 'hata' && son(w5).kod === 'cok', "aynı IP'den aynı anda en çok 4 arama: 5. reddedilir");
  const w6 = soket(); Q3.kabul(w6, 'ipV'); await Q3.webSocketMessage(w6, JSON.stringify({ t: 'ara', p: AG.PROTOKOL, mod: 'yaris' }));
  ok(son(w6).t === 'eslesti' && son(W3[0]).t === 'eslesti', 'başka IP aynı modda bekleyenle eşleşir');
  // süresi dolan bekleyen (60 sn): bir sonraki aramada "sure" ile kapanır
  const ctx4 = sahteCtx(), Q4 = new Kuyruk(ctx4, { ODA: N.ODA }), Y = soket(); Q4.kabul(Y, 'a');
  const gercek = Date.now; let saat = gercek();
  Date.now = () => saat;
  await Q4.webSocketMessage(Y, JSON.stringify({ t: 'ara', p: AG.PROTOKOL, mod: 'su' }));
  saat += KC.KUYRUK_OMUR + 1000;
  const Z = soket(); Q4.kabul(Z, 'b'); await Q4.webSocketMessage(Z, JSON.stringify({ t: 'ara', p: AG.PROTOKOL, mod: 'su' }));
  Date.now = gercek;
  ok(son(Y).kod === 'sure' && Y.kapali && son(Z).t === 'sira', '60 sn bekleyen düşer, yeni arayanla eşleşmez');
  // oda kurulamazsa iki tarafa "sunucu"
  const ctx5 = sahteCtx(), Q5 = new Kuyruk(ctx5, { ODA: { idFromName: x => x, get: () => ({ fetch: async () => new Response('x', { status: 500 }) }) } });
  const P1 = soket(), P2 = soket(); Q5.kabul(P1, 'a'); Q5.kabul(P2, 'b');
  await Q5.webSocketMessage(P1, JSON.stringify({ t: 'ara', p: AG.PROTOKOL, mod: 'yaris' })); await Q5.webSocketMessage(P2, JSON.stringify({ t: 'ara', p: AG.PROTOKOL, mod: 'yaris' }));
  ok(son(P1).kod === 'sunucu' && son(P2).kod === 'sunucu', 'oda kurulamazsa iki tarafa sunucu hatası (istemci bota düşer)');
  // eşleşirken iptal: yok sayılır, eşleşme gelir
  const ctx6 = sahteCtx(); let birak; const bekleOda = new Promise(r => { birak = r; });
  const Q6 = new Kuyruk(ctx6, { ODA: { idFromName: x => x, get: id => ({ fetch: async (u, i) => { await bekleOda; return N.ODA.get(id).fetch(u, i); } }) } });
  const R1 = soket(), R2 = soket(); Q6.kabul(R1, 'a'); Q6.kabul(R2, 'b');
  await Q6.webSocketMessage(R1, JSON.stringify({ t: 'ara', p: AG.PROTOKOL, mod: 'otuz' }));
  const s2 = Q6.webSocketMessage(R2, JSON.stringify({ t: 'ara', p: AG.PROTOKOL, mod: 'otuz' }));
  await Q6.webSocketMessage(R1, JSON.stringify({ t: 'iptal' })); birak(); await s2;
  ok(son(R1).t === 'eslesti' && son(R2).t === 'eslesti', 'oda kurulurken gelen iptal yok sayılır (eşleşme önce gelir)');

  // uyku: boş kuyruk süre harcamaz. Nesne zamanlayıcı, alarm ya da depo kullanmaz; soketleri Hibernation API'siyle alır
  // (ctx.acceptWebSocket, ws.accept değil); son soket kapanınca bellekte tutan hiçbir şey kalmaz → Cloudflare nesneyi uyutur.
  {
    const kaynak = require('fs').readFileSync(require('path').join(__dirname, '../sunucu/src/kuyruk.js'), 'utf8')
      .replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    ok(!/setTimeout|setInterval|setAlarm|storage|\.accept\(|waitUntil|blockConcurrencyWhile/.test(kaynak), 'uyku: kuyruk kodunda zamanlayıcı, alarm, depo, ws.accept yok');
    const kullanilan = [], zaman = [], S = new Set();
    const depo = new Proxy({}, { get(_, k) { kullanilan.push('storage.' + String(k)); return () => { throw new Error('depo'); }; } });
    const ctxU = new Proxy({ acceptWebSocket(ws) { S.add(ws); ws._S = S; }, getWebSockets() { return Array.from(S); } },
      { get(h, k) { if (k === 'storage') return depo; if (!(k in h)) kullanilan.push('ctx.' + String(k)); return h[k]; } });
    const odaSahte = { idFromName: x => x, get: () => ({ fetch: async () => new Response(JSON.stringify({ token: 'a', token2: 'b' })) }) };
    const sok = () => { const w = soket(); w.accept = () => kullanilan.push('ws.accept'); return w; };
    const g = { st: global.setTimeout, si: global.setInterval };
    global.setTimeout = (...x) => { zaman.push('setTimeout'); return g.st(...x); };
    global.setInterval = (...x) => { zaman.push('setInterval'); return g.si(...x); };
    let bos = [];
    try {
      const QU = new Kuyruk(ctxU, { ODA: odaSahte });
      const msg = (w, m) => QU.webSocketMessage(w, JSON.stringify(m));
      const U1 = sok(); QU.kabul(U1, 'u1'); await msg(U1, { t: 'ara', p: AG.PROTOKOL, mod: 'yaris' });
      ok(son(U1).t === 'sira' && S.size === 1, 'uyku: bekleyen yalnız soket ekinde (Hibernation API ile alınmış soket)');
      await msg(U1, { t: 'iptal' }); bos.push(S.size);
      const U2 = sok(), U3 = sok(); QU.kabul(U2, 'u2'); QU.kabul(U3, 'u3');
      await msg(U2, { t: 'ara', p: AG.PROTOKOL, mod: 'otuz' }); await msg(U3, { t: 'ara', p: AG.PROTOKOL, mod: 'otuz' });
      ok(son(U2).t === 'eslesti' && son(U3).t === 'eslesti', 'uyku: eşleşme (sahte oda) gerçekleşir'); bos.push(S.size);
      const U4 = sok(); QU.kabul(U4, 'u4'); await msg(U4, { t: 'ara', p: AG.PROTOKOL, mod: 'su' });
      await QU.webSocketClose(U4, 1001); bos.push(S.size);
      const U5 = sok(); QU.kabul(U5, 'u5'); await msg(U5, { t: 'ara', p: 99, mod: 'su' }); bos.push(S.size);
    } finally { global.setTimeout = g.st; global.setInterval = g.si; }
    ok(bos.join() === '0,0,0,0', 'uyku: iptal, eşleşme, sayfa kapanması ve hata sonrası açık soket kalmaz (' + bos.join() + ')');
    ok(zaman.length === 0, 'uyku: hiçbir zamanlayıcı kurulmaz (' + zaman.join() + ')');
    ok(kullanilan.length === 0, 'uyku: depo, alarm, ws.accept ya da başka ctx özelliği kullanılmaz (' + kullanilan.join() + ')');
  }

  // ---------- 3) eşleşme odası çekirdeği ----------
  let t = 1e12;
  const mer = ek => Object.assign({ t: 'merhaba', p: AG.PROTOKOL, ad: 'Ali', enY: 40 }, ek || {});
  const ilet = (c, kime, tur) => c.giden.filter(g => (g[0] === kime || g[0] === 'hepsi') && (!tur || g[1].t === tur)).map(g => g[1]);
  const kurE = mod => { const o = new OdaCekirdek(); const [a, b] = o.kurEslesme('e:x', mod || 'yaris', t); return { o, a, b }; };
  let r = kurE('otuz');
  ok(r.o.baglan(mer(), t).hata === 'dolu', 'eşleşme odasına jetonsuz giriş yok');
  let c1 = r.o.baglan(mer({ token: r.a }), t);
  ok(c1.koltuk === 'kuran' && !ilet(c1, 'kuran', 'basla').length, 'tek taraf gelince maç başlamaz');
  let c2 = r.o.baglan(mer({ token: r.b, ad: 'Veli', enY: 12 }), t + 500);
  const bs = ilet(c2, 'kuran', 'basla')[0];
  ok(bs && ilet(c2, 'misafir', 'basla')[0].tohum === bs.tohum && bs.enY === 12 && bs.mod === 'otuz' && bs.kural === 'puan', 'iki taraf gelince maç kendiliğinden başlar (en küçük enY, oda kuralı)');
  ok(bs.makara === AG.odaMakara(AG.PROTOKOL, AG.PROTOKOL), 'makara iki taraf protokol 3 ise');
  ok(!r.o.mesaj('kuran', { t: 'mod', mod: 'su' }, t + 600).giden.length && r.o.D.mod === 'otuz', 'eşleşme odasında mod değişmez');
  // maçta ayrılma: terk, rakip kazanır, "ayrildi" ve oda kapanır
  const cA = r.o.mesaj('misafir', { t: 'ayril' }, t + BASLA_MS + 3000);
  const so = ilet(cA, 'kuran', 'sonuc')[0];
  ok(so && so.kazanan === 'kuran' && so.neden === 'terk', 'maçta ayrılan yenilir');
  ok(ilet(cA, 'kuran', 'ayrildi').length === 1 && ilet(cA, 'kuran', 'hata')[0].kod === 'rakip-ayrildi' && r.o.D.durum === 'kapali', 'ayrılınca öbürüne haber, oda kapanır');
  // 15 sn'de gelmeyen
  r = kurE('su'); r.o.baglan(mer({ token: r.a }), t);
  const cz = r.o.zaman(t + ESLESME_GEL + 1);
  ok(ilet(cz, 'kuran', 'hata')[0] && ilet(cz, 'kuran', 'hata')[0].kod === 'gelmedi' && r.o.D.durum === 'kapali', 'rakip 15 sn\'de gelmezse oda "gelmedi" ile kapanır');
  ok(r.o.alarm() === null, 'kapanan odada alarm yok');
  { const r2 = kurE('su'); ok(r2.o.alarm() === t + ESLESME_GEL, 'eşleşme odası 15 sn alarmı'); }
  // sonuç, rövanş, sonuçta kopma
  r = kurE('yaris'); r.o.baglan(mer({ token: r.a }), t); r.o.baglan(mer({ token: r.b }), t);
  const t0 = t + BASLA_MS, d = (T, ek) => Object.assign({ T, m: Math.round(T * 8), maxVy: 800, won: false, bitisT: null, sondu: false, sonduT: null }, ek || {});
  r.o.mesaj('misafir', { t: 'ping' }, t0 + 20000); // iki taraf da canlı (gerçekte yarım saniyede bir ileti)
  r.o.mesaj('kuran', { t: 'k', tur: 1, d: d(20, { won: true, bitisT: 19.5, m: 500 }) }, t0 + 20000);
  const cs = r.o.mesaj('misafir', { t: 'k', tur: 1, d: d(20) }, t0 + 20000);
  ok(ilet(cs, 'misafir', 'sonuc')[0].kazanan === 'kuran' && r.o.D.kapanis === t0 + 20000 + ESLESME_SONUC, 'sonuç; rövanş olmazsa oda 3 dk sonra kapanır');
  r.o.mesaj('kuran', { t: 'rovans' }, t0 + 21000); const cr = r.o.mesaj('misafir', { t: 'rovans' }, t0 + 22000);
  ok(ilet(cr, 'hepsi', 'basla')[0] && r.o.D.tur === 2, 'rövanş iki taraflı, yeni tur');
  ok(!r.o.mesaj('kuran', { t: 'odaya' }, t0 + 23000).giden.length, 'eşleşme odasında "odaya" yok');
  r = kurE('yaris'); r.o.baglan(mer({ token: r.a }), t); r.o.baglan(mer({ token: r.b }), t);
  r.o.mesaj('kuran', { t: 'terk', tur: 1 }, t0 + 1000);
  r.o.kop('misafir', t0 + 2000);
  ok(r.o.D.durum === 'sonuc' && r.o.alarm() === t0 + 2000 + BEKLE_KOPMA, 'sonuçta kopan için 30 sn alarmı');
  const ck = r.o.zaman(t0 + 2000 + BEKLE_KOPMA);
  ok(ilet(ck, 'kuran', 'ayrildi').length === 1 && r.o.D.durum === 'kapali', 'sonuçta 30 sn dönmeyen ayrılmış sayılır, oda kapanır');
  // ilk maçtan önce kopma: 30 sn kuralı değil 15 sn kuralı
  r = kurE('yaris'); r.o.baglan(mer({ token: r.a }), t); r.o.kop('kuran', t + 1000);
  ok(r.o.alarm() === t + ESLESME_GEL, 'ilk maçtan önce kopma: oda 15 sn kuralıyla kapanır');
  // arkadaş odası değişmedi
  { const o = new OdaCekirdek(); o.kur('K7QF', 'yaris', t); ok(!o.D.eslesme && o.baglan(mer(), t).koltuk === 'misafir', 'arkadaş odası eskisi gibi (jetonsuz misafir)'); }

  console.log(hata ? 'kuyruk-test: ' + hata + '/' + n + ' HATA' : 'kuyruk-test: ' + n + ' denetim, hepsi geçti');
  process.exit(hata ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
