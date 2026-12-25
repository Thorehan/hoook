/* Hoook · tırmanma yarışı Ranked testi (v0.99.113, Fable Görev 41; docs/yaris.md → Ranked). Gerçek sunucuya hiç gidilmez: gerçek Worker, kuyruk ve
   oda kodu, bellekteki SQLite (sahte D1), sahte Firebase ("sahte.<uydurma kimlik>").
   1) istemci kuralları: kilit (3 maç), ödül miktarı ve günlük azalma, eşleşme aralığı, şüpheli maç denetimi
   2) puan (sunucu/src/tirman-rank.js): kazanma, kaybetme, berabere, taban, Elo; aynı maç iki kez yazılmaz; sezon değişince sıfırdan
   3) kuyruk: girişsiz oyuncu, puanı yakın olan, aralığın genişlemesi, aynı hesap kendisiyle eşleşmez, Sıradan ile karışmaz, iptal
   4) oda + D1: kazanma, terk, kopma, berabere, olanaksız ve şüpheli maç; rövanş yok; uid iletilerde yok; yazılamayan puan yeniden denenir
   4b) aynı ağdan iki arama eşleşmez; aynı iki oyuncu günde 3 maçtan sonra puan kazanmaz; günlük temizlik (v0.99.116)
   5) uçlar: /tirman/rank kimlik ister; puan yazan uç yok; tablo yokken "yakında" ve öbür uçlar aynı
   6) bayt bayt: Yarış, 30 Saniye, Sudan Kaç ve Sıradan tırmanma sunucu iletileri v0.99.112 ile aynı; bugünkü Ranked'in istemci kodu değişmedi
   7) uçtan uca (gerçek zamanlı): iki istemci Ranked'e girer, maç biter, rank iletisi gelir; belge reddi
   Kullanım: node tools/tirman-ranked-test.js [kisa: 7. adım yok] */
'use strict';
process.env.YARIS = '2';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const AG = require('../js/kapisma-ag.js'), RNK = require('../js/rank.js'), Y = require('../js/yaris.js'), OGR = require('../js/ogretim.js'), PASS = require('../js/pass.js');
const TR = require('../sunucu/src/tirman-rank.js');
const { Kuyruk } = require('../sunucu/src/kuyruk.js'), { Oda } = require('../sunucu/src/oda.js'), { OdaCekirdek } = require('../sunucu/src/oda-cekirdek.js');
const T = require('./yaris-canli-test.js'), S = require('./sahte-sunucu.js'), W = require('../sunucu/src/index.js');

let hata = 0, n = 0, atlanan = 0;
const ok = (k, ad) => { n++; if (!k) { hata++; console.log('  ✗ ' + ad); } };
const bekle = ms => new Promise(r => setTimeout(r, ms));
const gercekSimdi = Date.now; let kayma = 0;
const saatIleri = ms => { kayma += ms; Date.now = () => gercekSimdi() + kayma; };
const ozet = (s, m, won, bitisT) => ({ T: s, m, maxVy: 900, won: !!won, bitisT: won ? bitisT : null, sondu: false, sonduT: null });
const oku = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8').replace(/\r/g, '');

// ---------- 1) kurallar ----------
function kuralTesti() {
  ok(OGR.rankedKalan({ mac: 0 }) === 3 && OGR.rankedKalan({ mac: 2 }) === 1 && OGR.rankedKalan({ mac: 3 }) === 0 && OGR.rankedKalan(null) === 3, 'kilit: 3 biten canlı Sıradan maçı');
  const eskiL = global.location, yol = require.resolve('../js/ogretim.js');
  global.location = { search: '?yaris=2&ranked=1' }; delete require.cache[yol];
  ok(require('../js/ogretim.js').rankedKalan({ mac: 0 }) === 0, '?ranked=1 kilidi atlar'); global.location = eskiL; delete require.cache[yol];
  ok(/if \(!kap\.ag\.ranked && !\(s\.neden === 'terk' && s\.kazanan === 'rakip'\)\) \{ var ykm = yarisKayit\(\); ykm\.mac/.test(oku('js/game.js')), 'sayaç yalnız Sıradan maçında, çıkılan maçta artmaz');
  // ödül: deneme kaydı, günlük azalma
  const k = {}, v = (s, r) => Y.odulVer(k, '2026-12-21', s, r, PASS.kapismaKat);
  ok(v('galip') === 12 && v('yenik') === 6 && v('berabere') === 8 && v('galip', true) === 18 && v('yenik', true) === 9, 'ödül: Sıradan 12/8/6, Ranked 18/12/9');
  ok(v('terk') === 0 && k.odul.mac === 5, 'çıkan 0 alır, sayaç artmaz');
  ok(v('galip') === 6 && v('galip', true) === 9, 'günün 6. maçından sonra yarım (Sıradan ve Ranked aynı sayaç)');
  for (let i = 0; i < 3; i++) v('galip');
  ok(k.odul.mac === 10 && v('galip') === 2 && v('galip', true) === 4, 'günün 10. maçından sonra beşte bir');
  const top = k.odul.toplam;
  ok(Y.odulVer(k, '2026-12-22', 'galip', false, PASS.kapismaKat) === 12 && k.odul.toplam === top + 12 && k.odul.bugun === 12, 'ertesi gün baştan, toplam sürer');
  ok([0, 9999, 10000, 35000, 59999, 60000].map(AG.rankedAralik).join() === '100,100,200,400,600,Infinity', 'aralık: ±100, 10 sn\'de bir +100, 60 sn\'den sonra herkes');
  const sp = AG.rankedSupheli;
  ok(sp(ozet(1, 20), null, 1) === null && sp(ozet(1.5, 40), ozet(1, 20), 2) === null, 'olağan akış şüpheli değil');
  ok(sp(ozet(2, 10), ozet(1, 20), 3) === 'azalan' && sp(ozet(2, 900), ozet(1.5, 20), 4) === 'sicrama', 'yükseklik azalırsa ya da sıçrarsa şüpheli');
  ok(sp(ozet(40, 1630, true, 40), ozet(39.5, 1600), 10, 1626.5) === 'seyrek' && sp(ozet(40, 1630, true, 40), ozet(39.5, 1600), 80, 1626.5) === null, 'bitiren akış göndermiş olmalı');
  // v0.99.127 (Görev 50): bitiş süresi akla yatkın mı. Ölçülen en hızlı bot (tepki süresi sıfır) 60,8 m/sn, sınır 75
  ok(AG.RANKED.hizUst === 75 && sp(ozet(21, 1630, true, 21), ozet(20.5, 1600), 80, 1626.5) === 'hizli' && sp(ozet(26.9, 1637, true, 26.8), ozet(26.5, 1615), 80, 1636.4) === null, 'sıfır tepkili botun en iyi süresi şüpheli değil, 21 sn\'lik bitiş şüpheli');
  // v0.99.127: bitiş çizgisini sunucu tohumdan bilir; oyundaki kuyuyla aynı, altında biten reddedilir, tam çizgide biten geçer
  const KAP = require('../js/kapisma.js'); let fark = 0, alt = 0, red = 0, kacan = 0;
  for (let t = 1; t <= 3000; t++) {
    const th = (t * 2654435761) >>> 0, c = Y.odaCizgi(th, 1625), b = Math.ceil(c), m = d => AG.makul('tirman', d, null, 41, 1625, c);
    if (c !== KAP.parkur('tirman', KAP.havuzTohum('tirman', KAP.rng(th)), 0, null, null, 1625).bitisM) fark++; // oyunun yolu: game.js kapKur
    if (b < 1625) alt++; if (m(ozet(40, b, true, 40)) !== null) red++; if (m(ozet(40, b - 1, true, 40)) !== 'cizgi') kacan++;
  }
  // v0.99.180: tek karelik sıçraması 3000'i geçen üç dürüst koşu (ölçümden, sabit tohum) baştan sona kabul edilir; olanaksız hız yine reddedilir
  const son = []; for (const [oda, g, tarz] of [[1972494959, 1], [1329384272, 4], [3597732281, 0, 'spam']]) {
    const th = KAP.havuzTohum('tirman', KAP.rng(oda)), cz = Y.odaCizgi(oda, 1625), st = KAP.suTakvim(null), tr = new KAP.Taraf('tirman', KAP.parkur('tirman', th, KAP.acikTurler(999), st, null, 1625), st);
    const bot = new KAP.Bot(tarz ? Object.assign({}, KAP.GUCLER[0], { tarz }) : g, th ^ (tarz ? 6 : g === 4 ? 1 : 3) * 7919); let on = null, k = 0, ne = null;
    for (let a = 0; a < 120 * 95 && !ne; a++) { if (tr.s.status === 'play') bot.adim(tr.s); tr.adim(); const bt = tr.s.status !== 'play' || tr.bitti; if (a % 60 === 0 || bt) { const o = AG.ozet(tr.durum()); ne = AG.makul('tirman', o, on, 1e9, 1625, cz) || AG.rankedSupheli(o, on, ++k, cz); on = o; if (bt) break; } }
    son.push([Math.round(tr.maxVy), ne]);
  }
  ok(son.every(x => x[0] > 3000 && x[1] === null), 'dürüst ama 3000 üstü anlık hız kabul edilir: ' + JSON.stringify(son));
  { const h = (mod, v) => AG.makul(mod, { T: 20, m: 200, maxVy: v, won: false, bitisT: null, sondu: false, sonduT: null }, { T: 19.5, m: 195 }, 20.4, 1625);
    ok(h('tirman', 3700) === null && h('tirman', 5001) === 'hiz' && h('tirman', 2 * 3700) === 'hiz' && h('yaris', 3700) === null && h('yaris', 5001) === 'hiz' && h('su', 3700) === null && h('su', 5001) === 'hiz' && h('otuz', 9001) === 'hiz', 'olanaksız hız reddedilir; Yarış ve Sudan Kaç\'ta da 5000 (hız 2)'); }
  ok(fark === 0, '3000 oda tohumunda sunucunun çizgisi oyundaki kuyunun çizgisiyle aynı (' + fark + ' fark)');
  ok(alt > 0 && red === 0 && kacan === 0, '3000 kuyuda tam çizgide biten geçer, 1 m altında biten reddedilir (' + alt + ' kuyuda çizgi 1625 m altında; ' + red + ' yanlış ret, ' + kacan + ' kaçan)');
  let f2 = 0; for (const by of [100, 579, 3000]) for (let t = 1; t <= 300; t++) if (Y.odaCizgi(t * 7919, by) !== KAP.parkur('tirman', KAP.havuzTohum('tirman', KAP.rng(t * 7919)), 0, null, null, by).bitisM) f2++;
  ok(f2 === 0, 'öbür uzunluklarda da aynı (?boy=)');
}

// ---------- 2) puan ----------
const yeniDB = () => S.kur({ ag: { gecikme: 0, titreme: 0, kayip: 0 } });
const mac = (a, b, kazanan, supheli) => ({ sezon: '2026-12', k: { kuran: a, misafir: b }, is: { kazanan, supheli: supheli || {} } });
async function puanTesti() {
  const k = yeniDB(), env = { DB: k.env.DB }, satir = (u, s) => k.db.prepare('SELECT * FROM tirman_rank WHERE uid = ? AND sezon = ?').get(u, s || '2026-12');
  const A = { uid: 'deneme-a', puan: 0, guc: 1000 }, B = { uid: 'deneme-b', puan: 0, guc: 1000 };
  let y = await TR.macYaz(env, 'm1', mac(A, B, 'kuran'), 1e12);
  ok(y.kuran.puan === 25 && y.kuran.degisim.kazanc === 25 && y.misafir.puan === 0 && y.misafir.degisim.kazanc === -10, 'galibiyet +25; Bronze yenilgi −10, 0\'ın altına inmez');
  ok(satir('deneme-a').guc === 1016 && satir('deneme-b').guc === 984 && satir('deneme-a').galibiyet === 1 && satir('deneme-b').yenilgi === 1, 'gizli güç Elo (1000, K 32): 1016 / 984');
  y = await TR.macYaz(env, 'm1', mac(A, B, 'kuran'), 1e12);
  ok(y.kuran.puan === 25 && satir('deneme-a').mac === 1 && satir('deneme-b').mac === 1, 'aynı maç ikinci kez yazılmaz');
  let ayni = true;
  for (const p of [0, 5, 299, 300, 650, 1010, 1450, 1900, 2600]) for (const s of ['galip', 'yenik']) {
    const r = RNK.yeni('2026-12'); r.puan = p; r.guc = 1100; RNK.isle(r, { sonuc: s, gorev: false, rakipGuc: 1040 });
    const h = TR.hesap({ sezon: '2026-12', puan: p, guc: 1100, mac: 0, galip: 0, yenik: 0, ber: 0, enIyi: RNK.kademe(p) }, s, 1040);
    if (h.r.puan !== r.puan || h.r.guc !== r.guc) ayni = false;
  }
  ok(ayni, 'puan ve gizli güç bugünkü Ranked kuralıyla (js/rank.js isle) aynı, bütün kademelerde');
  const b0 = TR.hesap({ sezon: '2026-12', puan: 310, guc: 1100, mac: 4, galip: 3, yenik: 1, ber: 0, enIyi: 1 }, 'berabere', 1000);
  ok(b0.r.puan === 310 && b0.r.ber === 1 && b0.r.guc < 1100 && b0.r.guc > 1090, 'berabere: görünen puan aynı, gizli güç biraz değişir (1100 → ' + b0.r.guc + ')');
  y = await TR.macYaz(env, 'm2', mac(Object.assign({}, A, { guc: 1016 }), B, 'kuran', { kuran: 'sicrama' }), 1e12);
  ok(y.kuran.supheli && y.misafir.supheli && satir('deneme-a').puan === 25 && satir('deneme-a').mac === 1 && satir('deneme-a').supheli === 1 && satir('deneme-b').supheli === 0, 'şüpheli maçta iki tarafa da puan yazılmaz, yalnız şüphelinin sayacı artar');
  ok(TR.sezonAy(Date.UTC(2026, 11, 31, 20, 59)) === '2026-12' && TR.sezonAy(Date.UTC(2026, 11, 31, 21, 0)) === '2027-01', 'sezon: Türkiye saatiyle takvim ayı');
  k.db.prepare("UPDATE tirman_rank SET puan = 700, en_iyi = 2 WHERE uid = 'deneme-a'").run();
  const yn = await TR.rankOku(env, 'deneme-a', '2027-01');
  ok(yn.puan === 0 && yn.mac === 0 && yn.enIyi === 0 && yn.guc === 1016, 'yeni sezon: puan, maç ve kademe sıfırdan; gizli güç taşınır');
  await TR.macYaz(env, 'm3', Object.assign(mac({ uid: 'deneme-a', puan: 0, guc: 1016 }, B, 'misafir'), { sezon: '2027-01' }), 1e12);
  ok(satir('deneme-a', '2027-01').yenilgi === 1 && satir('deneme-a').puan === 700, 'yeni sezon ayrı satır, eski sezon durur');
  const g = TR.gorunum(yn); ok(!('guc' in g) && !('uid' in g) && !('supheli' in g), 'istemciye gizli güç, kimlik ve şüpheli sayacı gitmez');
}

// ---------- 3) kuyruk ----------
const son = ws => ws.gelen[ws.gelen.length - 1] || {};
async function kuyrukTesti() {
  const k = yeniDB(), N = T.sahteOdalar(Oda), Q = new Kuyruk(T.sahteCtx(), { ODA: N.ODA, DB: k.env.DB });
  Q.dogrula = async b => (b.startsWith('sahte.') ? b.slice(6) : null);
  const ay = TR.sezonAy(Date.now()), puan = (u, p) => k.db.prepare('INSERT INTO tirman_rank (uid, sezon, puan) VALUES (?, ?, ?)').run(u, ay, p);
  puan('p0', 0); puan('p90', 90); puan('p250', 250); puan('p300', 300); puan('p900', 900);
  let ip = 0; const yeni = () => { const ws = T.soket(); Q.kabul(ws, 'i' + ip++); return ws; };
  const yolla = (ws, m) => Q.webSocketMessage(ws, JSON.stringify(m));
  const ara = async (ws, belge) => { await yolla(ws, { t: 'ara', p: AG.PROTOKOL, mod: 'tirman-ranked', belge }); return ws; };
  const sara = ws => yolla(ws, { t: 'ara', p: AG.PROTOKOL, mod: 'tirman', ayar: { tavan: 90, boy: 1625 } });
  let x = await ara(yeni(), undefined); ok(son(x).t === 'hata' && son(x).kod === 'kimlik', 'belgesiz arama: "kimlik" (Ranked için giriş yap)');
  x = await ara(yeni(), 'bozuk'); ok(son(x).kod === 'kimlik' && x.kapali, 'geçersiz belge: "kimlik"');
  x = await ara(yeni(), 'sahte.' + 'u'.repeat(1100)); ok(son(x).t === 'sira', 'uzun kimlik belgesi (~1 KB) kabul edilir');
  await yolla(x, { t: 'iptal' }); ok(x.kapali && son(x).t === 'iptal', 'sıradan çıkılır');
  const z = yeni(); await yolla(z, { t: 'ara', p: AG.PROTOKOL, mod: 'yaris', dolgu: 'x'.repeat(600) }); ok(!z.gelen.length, 'öbür aramalarda ileti sınırı eskisi gibi (512)');
  // rank'a yakın olan
  const a = await ara(yeni(), 'sahte.p0'), b = await ara(yeni(), 'sahte.p300');
  ok(son(a).t === 'sira' && son(a).ranked && son(b).t === 'sira', '0 ve 300 puan hemen eşleşmez (±100)');
  const c = await ara(yeni(), 'sahte.p250');
  ok(son(c).t === 'eslesti' && son(b).t === 'eslesti' && son(a).t === 'sira' && son(c).mod === 'tirman', '250 puan, 300\'le eşleşir (ilk gelen 0 puan bekler)');
  const kb = JSON.parse(N.kurlar[N.kurlar.length - 1]);
  ok(kb.ayar.tavan === 90 && kb.ayar.boy === 1625 && kb.ranked.sezon === ay && kb.ranked.kuran.puan === 300, 'oda sabit ayarla (90 sn, 1625 m) ve iki oyuncunun puanıyla kurulur');
  ok(!/uid|p250|p300/.test(b.ham.join() + c.ham.join()), 'eşleşme iletisinde kimlik yok');
  const a2 = await ara(yeni(), 'sahte.p0'); ok(son(a2).t === 'sira', 'aynı hesap kendisiyle eşleşmez'); await yolla(a2, { t: 'iptal' });
  // Sıradan ile karışmaz
  const s1 = yeni(), s2 = yeni();
  await sara(s1); ok(son(s1).t === 'sira' && son(a).t === 'sira', 'Sıradan oyuncusu Ranked bekleyenle eşleşmez');
  const d = await ara(yeni(), 'sahte.p900'); ok(son(d).t === 'sira' && son(s1).t === 'sira', 'Ranked oyuncusu Sıradan bekleyenle eşleşmez');
  await sara(s2); ok(son(s1).t === 'eslesti' && son(s2).t === 'eslesti' && JSON.parse(N.kurlar[N.kurlar.length - 1]).ranked === undefined, 'Sıradan oyuncuları kendi aralarında, puansız');
  // aralığın genişlemesi
  saatIleri(25000); await yolla(a, { t: 'yokla' }); await yolla(d, { t: 'yokla' }); ok(son(a).t === 'sira' && son(d).t === 'sira', '25 sn: ±300, 0 ve 900 hâlâ eşleşmez');
  const e = await ara(yeni(), 'sahte.p250'); ok(son(e).t === 'eslesti' && son(a).t === 'eslesti', '25 sn bekleyenin aralığı ±300: 250 puanlı yeni gelenle eşleşir');
  const f = await ara(yeni(), 'sahte.p0'); saatIleri(30000); await yolla(f, { t: 'yokla' }); ok(son(f).t === 'sira', '55 sn: ±600, 900 uzak');
  saatIleri(10000); await yolla(f, { t: 'yokla' }); ok(son(f).t === 'eslesti' && son(d).t === 'eslesti', 'biri 60 sn beklediyse herkesle eşleşir (yokla ile)');
  k.db.exec('DROP TABLE tirman_rank'); x = await ara(yeni(), 'sahte.p0'); ok(son(x).kod === 'yakinda', 'rank tablosu yokken: "yakinda"');
}

// ---------- 4) oda + D1 ----------
function odaKur(k, pa, pb) { // gerçek Oda nesnesi, sahte soketler
  const depo = new Map(), sok = new Set(); let alarm = null;
  const ctx = { storage: { async get(a) { return depo.get(a); }, async put(a, v) { depo.set(a, JSON.parse(JSON.stringify(v))); }, async deleteAll() { depo.clear(); }, async setAlarm(ms) { alarm = ms; }, async deleteAlarm() { alarm = null; } },
    acceptWebSocket(ws) { sok.add(ws); ws._S = sok; }, getWebSockets() { return Array.from(sok); }, blockConcurrencyWhile(f) { return f(); } };
  const env = { DB: k.env.DB }, O = new Oda(ctx, env), a = T.soket(), b = T.soket();
  const mesaj = (ws, m) => O.webSocketMessage(ws, JSON.stringify(m));
  const kur = async () => {
    const y = await (await O.fetch(new Request('https://oda/kur', { method: 'POST', body: JSON.stringify({ kod: 'e:' + Math.random().toString(16).slice(2, 14), mod: 'tirman', eslesme: true, ayar: { tavan: 30, boy: 100 },
      ranked: { sezon: '2026-12', kuran: { uid: 'oda-a', puan: pa || 0, guc: 1000 }, misafir: { uid: 'oda-b', puan: pb || 0, guc: 1000 } } }) }))).json();
    O.kabul(a); O.kabul(b);
    await mesaj(a, { t: 'merhaba', p: AG.PROTOKOL, token: y.token, ad: 'A', gor: {}, enY: 1 }); await mesaj(b, { t: 'merhaba', p: AG.PROTOKOL, token: y.token2, ad: 'B', gor: {}, enY: 1 });
    const bas = a.gelen.find(m => m.t === 'basla'); CIZGI = Math.ceil(Y.odaCizgi(bas.tohum, bas.boy)); return bas;
  };
  return { O, a, b, mesaj, kur, env, alarm: () => alarm, bul: (ws, t) => ws.gelen.find(m => m.t === t), kapat: () => clearInterval(O.tik) };
}
const satirAl = (k, u) => k.db.prepare('SELECT * FROM tirman_rank WHERE uid = ?').get(u);
async function oyna(H, bas, fa, fb, sn) { // iki taraf 0,5 sn'de bir özet yollar; saat ileri alınır
  saatIleri(bas.baslaAn - Date.now());
  for (let s = 0; s <= sn; s += 0.5) {
    if (s) saatIleri(500);
    const x = fa(s), y = fb(s);
    if (x) await H.mesaj(H.a, { t: 'k', tur: 1, o: [], d: x });
    if (y) await H.mesaj(H.b, { t: 'k', tur: 1, o: [], d: y });
  }
}
let CIZGI = 1630; // o maçın bitiş çizgisi (tam metre); odaTesti her odada ayarlar
// v0.99.136: bitiren taraf çizgiye düzgün hızla varır; sabit 40 m/sn ile 1671 m'den uzun kuyuda (≈%3) son yarım saniyede 91 m sıçrıyor, sunucu haklı olarak reddediyordu
const tirman = (hiz, bit) => s => (bit && s >= bit ? ozet(bit, CIZGI, true, bit) : ozet(s, Math.min(bit ? CIZGI - 1 : 1624, Math.round(s * (bit ? Math.max(hiz, CIZGI / bit) : hiz)))));
async function odaTesti() {
  { const k = yeniDB(), H = odaKur(k, 40, 620), bas = await H.kur();
    ok(bas && bas.ranked === true && bas.puan.kuran === 40 && bas.puan.misafir === 620 && bas.tavan === 90 && bas.boy === 1625, 'basla: iki puan; tavan ve uzunluk sabit (URL ayarı yok sayılır)');
    await oyna(H, bas, tirman(40, 40), tirman(30), 41);
    const s = H.bul(H.a, 'sonuc'), ra = H.bul(H.a, 'rank'), rb = H.bul(H.b, 'rank');
    ok(s && s.kazanan === 'kuran' && s.neden === 'tepe' && ra && ra.degisim.kazanc === 25 && rb.degisim.kazanc === -10 && ra.puan === 25, 'oda kararı puanı yazar (değer tablodan)');
    ok(H.a.gelen.indexOf(s) < H.a.gelen.indexOf(ra) && !/oda-a|oda-b|uid|guc/.test(H.a.ham.join() + H.b.ham.join()), 'rank iletisi sonuçtan sonra; iletilerde kimlik ve gizli güç yok');
    await H.mesaj(H.a, { t: 'rovans' }); await H.mesaj(H.b, { t: 'rovans' }); ok(H.a.gelen.filter(m => m.t === 'basla').length === 1, 'Ranked\'de rövanş yok');
    await H.mesaj(H.a, { t: 'rank', puan: 9999 }); await H.mesaj(H.a, { t: 'sonuc', kazanan: 'kuran', puan: 9999 }); ok(satirAl(k, 'oda-a').puan === 25, 'istemcinin bildirdiği puan ve sonuç yok sayılır');
    ok(!JSON.stringify(H.O.C.D || {}).includes('oda-a'), 'yazınca oyuncu kimlikleri odadan silinir'); H.kapat(); }
  { const k = yeniDB(), H = odaKur(k), bas = await H.kur();
    await oyna(H, bas, tirman(20), tirman(18), 5); await H.mesaj(H.b, { t: 'terk', tur: 1 });
    ok(H.bul(H.a, 'sonuc').neden === 'terk' && satirAl(k, 'oda-a').galibiyet === 1 && satirAl(k, 'oda-b').yenilgi === 1 && satirAl(k, 'oda-a').puan === 25, 'terk: çıkan yenilgi, kalan galibiyet'); H.kapat(); }
  { const k = yeniDB(), H = odaKur(k), bas = await H.kur();
    await oyna(H, bas, tirman(20), s => (s <= 4 ? tirman(30)(s) : null), 12); await H.O.alarm();
    const s = H.bul(H.a, 'sonuc'); ok(s && s.neden === 'kopma' && satirAl(k, 'oda-b').yenilgi === 1 && satirAl(k, 'oda-a').puan === 25, 'kopma: kopan yenilgi (öndeyken de)'); H.kapat(); }
  { const k = yeniDB(), H = odaKur(k), bas = await H.kur();
    await oyna(H, bas, tirman(15), tirman(15), 90.5);
    const s = H.bul(H.a, 'sonuc'), y = satirAl(k, 'oda-a'); ok(s && s.kazanan === 'berabere' && y.berabere === 1 && y.puan === 0 && y.guc === 1000 && H.bul(H.a, 'rank').degisim.kazanc === 0, 'tavanda eşit yükseklik: berabere, puan değişmez'); H.kapat(); }
  { const k = yeniDB(), H = odaKur(k), bas = await H.kur(); // akışta geriye giden yükseklik (oynanmış istemci)
    await oyna(H, bas, s => (s === 20 ? ozet(20, tirman(40, 40)(19).m) : tirman(40, 40)(s)), tirman(30), 41); const ra = H.bul(H.a, 'rank');
    ok(H.bul(H.a, 'sonuc').kazanan === 'kuran' && ra.supheli && !ra.degisim && satirAl(k, 'oda-a').supheli === 1 && satirAl(k, 'oda-a').mac === 0 && !satirAl(k, 'oda-b'), 'şüpheli akış: puan yazılmaz, sayaç 1; rakip etkilenmez'); H.kapat(); }
  { const k = yeniDB(), H = odaKur(k), bas = await H.kur(); // çizginin 1 m altında "bitirdim" (v0.99.127): reddedilir, puan yok
    await oyna(H, bas, s => (s >= 41 ? ozet(41, CIZGI - 1, true, 41) : tirman(40)(s)), tirman(30), 95); const y = satirAl(k, 'oda-a'), s = H.bul(H.b, 'sonuc');
    ok(s && s.neden === 'gecersiz' && s.kazanan === 'misafir' && y && y.supheli === 1 && y.puan === 0 && !satirAl(k, 'oda-b'), 'çizginin 1 m altında bitiş bildirimi reddedilir: kazanamaz, puan yazılmaz, sayaç artar'); H.kapat(); }
  { const k = yeniDB(), H = odaKur(k), bas = await H.kur(); // çizgiye 21 sn'de varan (en hızlı bottan hızlı)
    await oyna(H, bas, tirman(77, 21), tirman(30), 22); const y = satirAl(k, 'oda-a'), ra = H.bul(H.a, 'rank');
    ok(ra && ra.supheli && y.supheli === 1 && y.puan === 0 && !satirAl(k, 'oda-b'), 'akla yatkın olmayan süre (21 sn): puan yazılmaz, sayaç artar'); H.kapat(); }
  { const k = yeniDB(), H = odaKur(k), bas = await H.kur(); // olanaksız bitiş (110 m/sn üstü)
    await oyna(H, bas, s => (s >= 5 ? ozet(5, 1630, true, 5) : tirman(40)(s)), tirman(30), 95); const y = satirAl(k, 'oda-a'), rs = H.bul(H.b, 'rank');
    ok(H.bul(H.b, 'sonuc') && rs && rs.supheli && y && y.supheli === 1 && y.puan === 0 && !satirAl(k, 'oda-b'), 'olanaksız bitiş: puan yazılmaz, sayaç artar'); H.kapat(); }
  { const k = yeniDB(), H = odaKur(k), bas = await H.kur(), DB = H.env.DB; // D1 geçici hata
    H.env.DB = { prepare() { throw new Error('D1 yok'); } }; await oyna(H, bas, tirman(20), tirman(18), 3); await H.mesaj(H.b, { t: 'terk', tur: 1 });
    ok(H.bul(H.a, 'sonuc') && H.bul(H.a, 'rank').bekliyor === true && !satirAl(k, 'oda-a') && H.alarm() != null, 'D1 yazılamadı: sonuç yine gider, "birazdan işlenecek", alarm kurulur');
    await H.mesaj(H.a, { t: 'ayril' }); await H.mesaj(H.b, { t: 'ayril' }); H.env.DB = DB; saatIleri(6000); await H.O.alarm();
    ok(satirAl(k, 'oda-a') && satirAl(k, 'oda-a').puan === 25 && satirAl(k, 'oda-b').yenilgi === 1, 'oyuncular çıksa da alarmla yeniden denenir ve bir kez yazılır'); H.kapat(); }
}

// ---------- 4b) kendine karşı oynama ve temizlik (v0.99.116, Görev 43) ----------
// Adresler belgeler için ayrılmış örnek aralıklardan (192.0.2.0/24, 198.51.100.0/24, 2001:db8::/32); gerçek kimseye ait değil.
async function onlemTesti() {
  const KC = require('../sunucu/src/kuyruk-cekirdek.js');
  ok(KC.agAdres('192.0.2.7') === '192.0.2.7' && KC.agAdres('::ffff:192.0.2.7') === '192.0.2.7' && KC.agAdres('192.0.2.8') !== KC.agAdres('192.0.2.7'), 'ağ: IPv4 adresin kendisi');
  ok(KC.agAdres('2001:db8:1:2:aaaa::1') === KC.agAdres('2001:0DB8:1:2::9') && KC.agAdres('2001:db8:1:2::1') !== KC.agAdres('2001:db8:1:3::1') && KC.agAdres('2001:db8::1') === '2001:db8:0:0::/64', 'ağ: IPv6 ilk 64 bit (aynı evdeki cihazlar aynı)');
  const k = yeniDB(), N = T.sahteOdalar(Oda), ctx = T.sahteCtx(), Q = new Kuyruk(ctx, { ODA: N.ODA, DB: k.env.DB }); Q.dogrula = async b => b.slice(6);
  // gerçek fetch yolunun verdiği özetler: aynı ağ → aynı ag, IP düz yazılmaz
  const kabuller = [], WSP = global.WebSocketPair, asil = Q.kabul; global.WebSocketPair = function () { return { 0: {}, 1: {} }; }; Q.kabul = (ws, ip, ag) => kabuller.push([ip, ag]);
  for (const ip of ['2001:db8:5:6::1', '2001:db8:5:6::2', '192.0.2.1']) try { await Q.fetch(new Request('https://k/eslesme/ws', { headers: { Upgrade: 'websocket', 'CF-Connecting-IP': ip } })); } catch (e) { /* Node 101 yanıtı kuramaz */ }
  Q.kabul = asil; global.WebSocketPair = WSP;
  ok(kabuller.length === 3 && kabuller[0][0] !== kabuller[1][0] && kabuller[0][1] === kabuller[1][1] && kabuller[2][1] !== kabuller[0][1] && !/2001|192/.test(kabuller.join()) && kabuller.join().split(',').every(x => /^[0-9a-f]{16}$/.test(x)), 'kuyruk yalnız kısa özet tutar; aynı evdeki iki cihaz aynı ağ özeti');
  let no = 0; const yolla = (ws, m) => Q.webSocketMessage(ws, JSON.stringify(m)), ara = async (uid, ag) => { const ws = T.soket(); Q.kabul(ws, 'c' + no++, ag); await yolla(ws, { t: 'ara', p: AG.PROTOKOL, mod: 'tirman-ranked', belge: 'sahte.' + uid }); return ws; };
  const a = await ara('ev-1', 'agA'), b = await ara('ev-2', 'agA'); ok(son(a).t === 'sira' && son(b).t === 'sira', 'aynı ağdan iki Ranked araması eşleşmez');
  saatIleri(61000); await yolla(a, { t: 'yokla' }); ok(son(a).t === 'sira', '60 saniyeden sonra da eşleşmez');
  const c = await ara('baska', 'agB'); ok(son(c).t === 'eslesti' && [a, b].filter(x => son(x).t === 'eslesti').length === 1, 'başka ağdan gelen eşleşir');
  const s1 = T.soket(), s2 = T.soket(); Q.kabul(s1, 'c1', 'agA'); Q.kabul(s2, 'c2', 'agA'); for (const w of [s1, s2]) await yolla(w, { t: 'ara', p: AG.PROTOKOL, mod: 'tirman', ayar: { tavan: 90, boy: 1625 } });
  ok(son(s1).t === 'eslesti' && son(s2).t === 'eslesti', 'Sıradan\'da aynı ağ serbest');
  // aynı iki oyuncu: günde 3 maç
  const env = { DB: k.env.DB }, A = { uid: 'cift-a', puan: 0, guc: 1000 }, B = { uid: 'cift-b', puan: 0, guc: 1000 }, D = { uid: 'cift-c', puan: 0, guc: 1000 }, st = u => k.db.prepare('SELECT * FROM tirman_rank WHERE uid = ?').get(u);
  const g1 = Date.UTC(2026, 11, 21, 10), M = (x, y, m, an, sp) => TR.macYaz(env, m, mac(x, y, 'kuran', sp), an); let y;
  await M(A, B, 'c1', g1); await M(B, A, 'c2', g1 + 1e5); await M(B, A, 'c2', g1 + 1.1e5); y = await M(A, B, 'c3', g1 + 2e5);
  ok(y.kuran.degisim && !y.kuran.sinir && st('cift-a').mac === 3 && st('cift-b').mac === 3, 'ilk 3 maç puanlı (koltuk değişse de, aynı maç yeniden denense de 1 sayılır)');
  const once = JSON.stringify([st('cift-a'), st('cift-b')]); y = await M(A, B, 'c4', g1 + 3e5);
  ok(y.kuran.sinir === 3 && y.misafir.sinir === 3 && !y.kuran.degisim && y.kuran.puan === st('cift-a').puan && JSON.stringify([st('cift-a'), st('cift-b')]) === once, '4. maç: iki tarafa da hiçbir şey yazılmaz, istemciye "sinir"');
  y = await M(A, B, 'c3', g1 + 4e5); ok(!y.kuran.sinir && y.kuran.yazildi, '3. maçın geç gelen yeniden denemesi sınıra takılmaz');
  y = await M(A, B, 'c5', g1 + 5e5, { kuran: 'makul' }); ok(y.kuran.supheli && !y.kuran.sinir && st('cift-a').supheli === 1, 'sınır dolmuşken şüpheli maç yine sayılır');
  y = await M(A, D, 'c6', g1 + 6e5); ok(y.kuran.degisim.kazanc === 25, 'başka rakiple puan sürer');
  y = await M(A, B, 'c7', Date.UTC(2026, 11, 21, 21, 5)); ok(y.kuran.degisim, 'Türkiye saatiyle ertesi gün yeniden puanlı');
  const satirlar = k.db.prepare('SELECT * FROM tirman_cift').all(); ok(satirlar.length === 7 && !/cift-/.test(JSON.stringify(satirlar)) && satirlar.every(r => /^[0-9a-f]{32}$/.test(r.cift)) && new Set(satirlar.map(r => r.cift)).size === 3, 'çift tablosunda oyuncu kimliği yok; özet güne ve çifte özel');
  // günlük temizlik (scheduled)
  const gun = 864e5, an = Date.UTC(2027, 2, 1, 1, 17), ekle = (sql, ...v) => k.db.prepare(sql).run(...v), sayim = t => k.db.prepare('SELECT COUNT(*) AS n FROM ' + t).get().n;
  for (const t of ['tirman_rank', 'tirman_cift', 'gonderim', 'olay_oyuncu', 'skorlar']) k.db.exec('DELETE FROM ' + t);
  for (const [u, g] of [['eski', 61], ['yeni', 59]]) { ekle('INSERT INTO tirman_rank (uid, sezon, guncel) VALUES (?, ?, ?)', u, '2026-12', an - g * gun); ekle('INSERT INTO gonderim (uid, zaman) VALUES (?, ?)', u, an - g * gun);
    const gk = new Date(an + 3 * 3600e3 - g * gun).toISOString().slice(0, 10); ekle('INSERT INTO olay_oyuncu (gun, uid) VALUES (?, ?)', gk, u); ekle('INSERT INTO skorlar (tahta, uid, ad, puan, metre, zaman) VALUES (?, ?, ?, ?, ?, ?)', 'g-' + gk, u, 'x', 1, 1, 1); }
  ekle('INSERT INTO tirman_cift VALUES (?, ?, ?)', 'x', 'dun', '2027-02-28'); ekle('INSERT INTO tirman_cift VALUES (?, ?, ?)', 'x', 'bugun', '2027-03-01');
  for (const g of [0, 60, 89, 90, 91, 120]) ekle("INSERT INTO golge_sayac (gun, sonuc, neden, aile, n, gec) VALUES (?, 'tuttu', '', 'safari', 1, 0)", new Date(an + 3 * 3600e3 - g * gun).toISOString().slice(0, 10));
  const cron = async (e, t) => { const bekleyen = []; W.default.scheduled({ scheduledTime: t }, e, { waitUntil: p => bekleyen.push(p) }); return (await Promise.all(bekleyen))[0]; };
  await cron(k.env, an); const kalan = ['tirman_rank', 'olay_oyuncu', 'skorlar'].map(sayim).join();
  ok(kalan === '1,1,1' && sayim('gonderim') === 2 && k.db.prepare('SELECT uid FROM tirman_rank').get().uid === 'yeni' && k.db.prepare('SELECT mac FROM tirman_cift').all().map(r => r.mac).join() === 'bugun', 'günlük temizlik: 60 günü geçen rank, ölçüm kimliği, sıralama ve sınır kaydı silinir; yeniler durur; dünkü çift sayacı silinir (' + kalan + ')');
  ok(sayim('golge_sayac') === 4 && k.db.prepare('SELECT MIN(gun) AS g FROM golge_sayac').get().g === '2026-12-01', 'gölge kipinin günlük toplamları 90 gün durur, eskisi silinir');
  for (const d of ['en', 'tr']) { const m = oku('privacy.html').split('id="' + d + '"')[1].split('</section>')[0]; ok((d === 'en' ? /not stored\. Only daily totals remain[^<]*after 90 days/ : /saklanmaz\. Geriye yalnız günlük toplamlar kalır[^<]*90 gün sonra/).test(m), 'gizlilik metni (' + d + ') koşu denetimini ve 90 günü yazar'); }
  await cron(k.env, an + gun - 5000); ok(sayim('tirman_rank') === 1, 'tetikleyici birkaç saniye erken gelse de çalışır'); await cron(k.env, an + 3 * gun); ok(sayim('tirman_rank') === 0 && sayim('skorlar') === 0, 'gönderim gelmeden, yalnız tetikleyiciyle silinir');
  const toml = oku('sunucu/wrangler.toml'); ok(/\[triggers\]\ncrons = \["17 1 \* \* \*"\]/.test(toml), 'wrangler.toml: günde bir tetikleyici');
  k.db.exec('DROP TABLE tirman_rank; DROP TABLE tirman_cift'); ekle('INSERT INTO gonderim (uid, zaman) VALUES (?, ?)', 'eski2', an - 90 * gun); ok(await cron(k.env, an) >= 2 && !k.db.prepare("SELECT 1 FROM gonderim WHERE uid = 'eski2'").get(), 'bir tablo yoksa öbür temizlikler yine çalışır');
}

// ---------- 5) uçlar ----------
const GOCSUZ = `process.env.YARIS='2';const S=require('./tools/sahte-sunucu.js'),W=require('./sunucu/src/index.js'),fs=require('fs');(async()=>{
const k=S.kur({ag:{gecikme:0,titreme:0,kayip:0}});k.db.exec('DROP TABLE tirman_rank;DROP TABLE tirman_cift');
const al=async(y,o)=>{const r=await W.isle(new Request('http://localhost'+y,o),k.env,{dogrula:async b=>b.slice(6),simdi:Date.now()});return [r.status,await r.json()]};
const a=await al('/oda/saglik'),b=await al('/tirman/rank',{headers:{Authorization:'Bearer sahte.x'}});
const sql=fs.readFileSync('sunucu/goc/002-tirman-rank.sql','utf8');k.db.exec(sql);k.db.exec(sql);
const TR=require('./sunucu/src/tirman-rank.js'),R=()=>({sezon:'2026-12',k:{kuran:{uid:'a',guc:1000},misafir:{uid:'b',guc:1000}},is:{kazanan:'kuran',supheli:{}}}),P=[];for(let i=0;i<5;i++)P.push((await TR.macYaz(k.env,'g'+i,R(),1e12)).kuran.puan);
const s3=fs.readFileSync('sunucu/goc/003-tirman-cift.sql','utf8');k.db.exec(s3);k.db.exec(s3);for(let i=5;i<9;i++)P.push((await TR.macYaz(k.env,'g'+i,R(),1e12)).kuran.puan);
console.log(JSON.stringify([a,b,await al('/oda/saglik'),P]))})()`;
async function ucTesti() {
  const k = yeniDB(), dogrula = async b => (b.startsWith('sahte.') ? b.slice(6) : null), simdi = Date.now(), say = () => k.db.prepare('SELECT COUNT(*) AS n FROM tirman_rank').get().n;
  const al = async (yol, o) => { const r = await W.isle(new Request('http://localhost' + yol, o), k.env, { dogrula, simdi }); return { kod: r.status, v: await r.json().catch(() => ({})) }; };
  let y = await al('/tirman/rank'); ok(y.kod === 401, 'kimliksiz /tirman/rank: 401');
  y = await al('/tirman/rank', { headers: { Authorization: 'Bearer sahte.yeni-oyuncu' } });
  ok(y.kod === 200 && y.v.puan === 0 && y.v.mac === 0 && y.v.sezon === TR.sezonAy(simdi) && say() === 0, 'yeni oyuncu: 0 puan, bu ayın sezonu; okumak satır açmaz');
  { // gecen (v0.99.120): oynanan en son eski sezon; yalnız okur
    const bu = TR.sezonAy(simdi), ekle = (u, s, m, e) => k.db.prepare('INSERT INTO tirman_rank (uid, sezon, puan, mac, en_iyi, guncel) VALUES (?, ?, ?, ?, ?, ?)').run(u, s, 100, m, e, simdi), oku = async u => (await al('/tirman/rank', { headers: { Authorization: 'Bearer sahte.' + u } })).v;
    ok(y.v.gecen === null, 'gecen: eski sezonu olmayana null');
    ekle('gc-a', '2020-03', 9, 5); ekle('gc-a', '2020-04', 4, 2); ekle('gc-a', '2020-05', 0, 0); ekle('gc-b', bu, 7, 3); ekle('gc-c', '2020-04', 6, 6); ekle('gc-c', bu, 2, 1); const n = say(); let v = await oku('gc-a');
    ok(JSON.stringify(v.gecen) === '{"sezon":"2020-04","mac":4,"enIyi":2}' && v.sezon === bu && v.mac === 0 && v.enIyi === 0, 'gecen: en son oynanan eski sezon (maçsız satır atlanır), bu sezon sıfırdan: ' + JSON.stringify(v));
    ok((await oku('gc-b')).gecen === null, 'gecen: yalnız bu sezonu oynayana null'); v = await oku('gc-c'); ok(v.gecen.enIyi === 6 && v.mac === 2 && v.enIyi === 1, 'gecen: bu sezon da oynanmışsa ikisi karışmaz');
    ok(say() === n && !/uid|guc|supheli|gc-/.test(JSON.stringify(v)), 'gecen: satır açılmaz; kimlik, gizli güç ve şüpheli sayısı dönmez'); k.db.prepare('DELETE FROM tirman_rank').run();
  }
  y = await al('/tirman/rank', { method: 'POST', headers: { Authorization: 'Bearer sahte.yeni-oyuncu', 'Content-Type': 'application/json' }, body: '{"puan":9999}' });
  ok(y.kod >= 400 && say() === 0, 'puan yazan uç yok (' + y.kod + ')');
  y = await al('/oda/saglik'); ok(y.v.tirmanRanked === true && y.v.eslesmeModlar.join() === 'yaris,otuz,su,tirman', '/oda/saglik: tirmanRanked true; mod listesi aynı');
  // göç yapılmamış sunucu: ayrı süreçte (tabloVar belleği ayrı)
  const c = JSON.parse(execFileSync(process.execPath, ['-e', GOCSUZ], { cwd: path.join(__dirname, '..'), stdio: ['ignore', 'pipe', 'ignore'] }).toString());
  ok(c[0][0] === 200 && c[0][1].tirmanRanked === false && c[0][1].eslesme === true && c[1][0] === 503, 'göç yapılmadan dağıtılırsa: Ranked kapalı görünür (503), öbür uçlar çalışır');
  ok(c[2][1].tirmanRanked === true, 'göç 002 (iki kez koşsa da) tabloyu kurar, yeniden dağıtım gerekmez');
  ok(c[3].join() === '25,50,75,100,125,150,175,200,200', 'göç 003 yokken puan bugünkü gibi yazılır, göçten sonra sınır başlar (' + c[3] + ')');
  const cs = sql => sql.slice(sql.indexOf('CREATE TABLE IF NOT EXISTS tirman_cift')).split('\n);')[0]; ok(cs(oku('sunucu/schema.sql')).trim() === cs(oku('sunucu/goc/003-tirman-cift.sql')).trim(), 'schema.sql ile göç 003 aynı tablo');
  const sutun = sql => sql.slice(sql.indexOf('CREATE TABLE IF NOT EXISTS tirman_rank')).split(');')[0];
  ok(sutun(oku('sunucu/schema.sql')) === sutun(oku('sunucu/goc/002-tirman-rank.sql')), 'schema.sql ile göç 002 aynı tablo');
}

// ---------- 6) bayt bayt ----------
const ESKI = 'geri-donus-v0.99.112';
async function baytTesti() {
  let kok, eskiOyun, eskiEkran, eskiRank, eskiKap;
  const git = f => execFileSync('git', ['show', ESKI + ':' + f], { cwd: path.join(__dirname, '..'), stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64e6 }).toString().replace(/\r/g, '');
  try { kok = T.eskiKopya(ESKI); eskiOyun = git('js/game.js'); eskiEkran = git('js/screens.js'); eskiRank = git('js/rank.js'); eskiKap = git('js/kapisma.js'); } catch (e) { console.log('  atlandı: bayt karşılaştırması (' + ESKI + ' git ile alınamadı)'); atlanan++; return; }
  const E = { K: require(path.join(kok, 'sunucu/src/kuyruk.js')).Kuyruk, O: require(path.join(kok, 'sunucu/src/oda.js')).Oda, C: require(path.join(kok, 'sunucu/src/oda-cekirdek.js')).OdaCekirdek }, modlar = ['yaris', 'otuz', 'su', 'tirman'];
  const eski = await T.sabitRastgele(() => T.senaryo(E.K, E.O, E.C, modlar)), yeni = await T.sabitRastgele(() => T.senaryo(Kuyruk, Oda, OdaCekirdek, modlar));
  const ic = ',"oyuncu":{"say":true,"kuran":null,"misafir":null}'; ok(yeni.filter(x => x.includes(ic)).length === 1, 'kuyruktan odaya giden iç istekte tek ek, tırmanmada: iki misafir (v0.99.128)'); yeni.forEach((x, i) => { yeni[i] = x.replace(ic, ''); });
  ok(eski.length === yeni.length && eski.every((x, i) => x === yeni[i]) && yeni.join('').length > 8000, 'sunucu iletileri (Yarış, 30 Saniye, Sudan Kaç, Sıradan tırmanma) v0.99.112 ile bayt bayt aynı');
  try { fs.rmSync(kok, { recursive: true, force: true }); } catch (e) { /* */ }
  const oyun = oku('js/game.js'), ekran = oku('js/screens.js');
  const govde = (s, ad) => { const i = s.indexOf('\n  function ' + ad + '('); if (i < 0) return null; const tek = s.indexOf('\n', i + 1); return s.slice(i, /\}\s*(\/\/.*)?$/.test(s.slice(i, tek)) ? tek : s.indexOf('\n  }\n', i)); };
  const farkli = (a, b, L) => L.filter(x => !govde(a, x) || govde(a, x) !== govde(b, x));
  // v0.99.139 (Görev 63): iki sonuç kartının yalnız kabuğu ortak işlevlere geçti (kapali görünüşte aynı HTML: tools/kapisma-karti-test.js). Bilinen satırlar birebir geri çevrilir, kalan kod donmuş sürümle aynı olmalı
  // v0.99.194 (Görev 96): kart sadeleşti; yalnız dizen satırlar. Puan, altın ve kayıt satırları yine birebir karşılaştırılır
  const KABUK = [
    ["    var kr = kapSozu(s, dl(kapNeden(s)));\n", '', 1, 'kapSonuc'], ["    var kr = kapSozu(s, nd);\n", '', 1, 'kapAgSonuc'],
    [" ' · ' + dl('Ranked') : ''), kr.bas) +", " ' · ' + dl('Ranked') : ''), dl(kapNeden(s))) +", 1, 'kapSonuc'], ["dl(canli ? 'Sıradan' : 'Arkadaş odası'), kr.bas) +", "dl(canli ? 'Sıradan' : 'Arkadaş odası'), nd) +", 1, 'kapAgSonuc'],
    ["(S2() ? kapKazanc({ altin: !(R && kap.ucret) ? 0 : ben ? altin : ber ? 0 : -EKO.ALTIN.giris }) + kapRankHtml(rankSonuc) + kapAyrinti([kr.ayr, R && kap.ucret && ber ? dl('Giriş altını geri verildi') : '', rankSonuc && rankSonuc.gorevVar && !rankSonuc.gorevPuan ? dl('görev olmadı') : ''], rankSonuc ? kapSezonNot() : '')\n        : altinHtml + kapRankHtml(rankSonuc) + passSatir()) +", "altinHtml + kapRankHtml(rankSonuc) + passSatir() +", 1, 'kapSonuc'],
    ["(S2() ? kapKazanc({}) : passSatir()) +", "passSatir() +", 1, 'kapAgSonuc'], [" + (S2() ? kapAyrinti([kr.ayr]) : '') +", " +", 1, 'kapAgSonuc'],
    ["dl(KAP_AG_NEDEN[s.neden] || kapNeden(s))", "dl(KAP_AG_NEDEN[s.neden] || KAP_NEDEN[s.neden] || '')", 1], // v0.99.160: berabere cümlesi, yalnız metin
    ["= kapSinif(ben ? 'kazandi' : ber ? 'berabere' : 'kayip');", "= 'kart sonuc kap-sonuc' + (ben ? ' kazandi' : '');", 1],
    ["= kapSinif('bekle');", "= 'kart sonuc kap-sonuc ag-bekliyor';", 1],
    ["kapGoster();", "showSheet();", 0],
    ["kapBas(title, dl(KAP_AD[kap.mod]) + (R ? ' · ' + dl('Ranked') : ''), dl(kapNeden(s))) +", "'<div class=\"sonuc-bas\"><h2>' + title + '</h2><span>' + dl(KAP_AD[kap.mod]) + (R ? ' · ' + dl('Ranked') : '') + ' · ' + dl(KAP_NEDEN[s.neden] || '') + '</span></div>' +", 1],
    ["kapBekleBas(neden, ad) +", "'<div class=\"sonuc-bas\"><span class=\"ag-kanca\" aria-hidden=\"true\"><i></i></span><span>' + dl(neden) + ' · ' + dl('{ad} bekleniyor', { ad: ad }) + '</span></div>' +", 1],
    ["kapBas(dl(ber ? 'Berabere' : ben ? 'Kazandın!' : 'Kaybettin'), dl(KAP_AD[kap.mod]) + ' · ' + dl(canli ? 'Sıradan' : 'Arkadaş odası'), nd) +", "'<div class=\"sonuc-bas\"><h2>' + dl(ber ? 'Berabere' : ben ? 'Kazandın!' : 'Kaybettin') + '</h2><span>' + dl(KAP_AD[kap.mod]) + ' · ' + dl(canli ? 'Sıradan' : 'Arkadaş odası') + ' · ' + nd + '</span></div>' +", 1],
    ["kapDugmeler(R ? ", "(R ? ", 1], ["kapDugmeler('<button", "'<button", 1], ["dl('Ana menü') + '</button></div>');\n    showSheet();", "dl('Ana menü') + '</button></div>';\n    showSheet();", 0, 'kapAgSonuc']
  ];
  const RANK_KART = [
    ['kapRankHtml', "r.gorevVar && !SK ? ", "r.gorevVar ? "], ['kapRankHtml', "'</div>' + (SK ? '' : kapSezonNot()); // v0.99.194: sezon notu Ayrıntı'da", "'</div><p class=\"kr-not\" id=\"krNot\">' + kapSezonYazi() + '</p>';"],
    ['kapRankOynat', "bitir(); var dy = dl('{k} kademesine düştün', { k: RNK.KADEMELER[r.kSonra].ad }); if (SK) $('krAlt').textContent = dy; else $('krNot').textContent = dy + ' · ' + kapSezonYazi();", "bitir(); $('krNot').textContent = dl('{k} kademesine düştün', { k: RNK.KADEMELER[r.kSonra].ad }) + ' · ' + kapSezonYazi();"]
  ];
  ok(RANK_KART.every(([ad, y]) => govde(oyun, ad).split(y).length === 2), 'puan kartının yalnız yazı satırları bilinen yerlerde');
  const kabuksuz = ['kapSonuc', 'kapAgSonuc'].reduce((s, ad) => { const g = govde(s, ad); return s.replace(g, () => KABUK.reduce((x, [y, e, , yer]) => (yer && yer !== ad ? x : x.split(y).join(e)), g)); }, RANK_KART.reduce((s, [ad, y, e]) => { const g = govde(s, ad); return s.replace(g, () => g.replace(y, () => e)); }, oyun));
  { const G = { kapSonuc: govde(oyun, 'kapSonuc'), kapAgSonuc: govde(oyun, 'kapAgSonuc') }, yok = []; KABUK.forEach(([y, e, v, yer]) => { let var_ = 0; for (const ad in G) if (!yer || yer === ad) { if (G[ad].includes(y)) var_ = 1; G[ad] = G[ad].split(y).join(e); } if (v && !var_) yok.push(y.slice(0, 60)); }); // satırlar sırayla geri çevrilir: her biri kendi sırasında bulunmalı
    ok(!yok.length, 'sonuç kartı kabuğu bilinen satırlarda' + (yok.length ? ' (yok: ' + yok.join(' | ') + ')' : '')); }
  const f1 = farkli(kabuksuz, eskiOyun, ['startKapisma', 'kapKur', 'kapBasla', 'kapSonuc', 'kapAgSonuc', 'kapRankHtml', 'kapRankOynat', 'kapAtlamaAni', 'kapRankAlt', 'kapSezonYazi', 'rankAcik', 'rankKayit', 'kapCarkCevir', 'kapTerk']);
  ok(!f1.length, 'bugünkü Ranked\'in oyun kodu aynı' + (f1.length ? ' (farklı: ' + f1 + ')' : ''));
  // v0.99.153 (Görev 67): sezon sonu kartının yalnız açılış sırası değişti (js/sira.js); bilinen iki satır geri çevrilir, kalan kod donmuş sürümle aynı olmalı
  const SIRA = [['function sezonBak(sirada) {', 'function sezonBak() {'], ["    if (!o && !ps) { anBak(); return; }\n    if (sirada !== true) { if (anada()) SIRA.pencere('sezon', function () { sezonBak(true); }, anada); return; } // v0.99.153: açık pencere kapanınca\n", "    if ((!o && !ps) || current !== 'ekAna' || pencereAcik('girisKatman') || pencereAcik('altinKatman') || pencereAcik('sezonKatman') || pencereAcik('kutuKatman')) { if (!o && !ps) anBak(); return; }\n"]];
  ok(SIRA.every(([y]) => ekran.split(y).length === 2), 'sezon sonu sırası bilinen satırlarda');
  SIRA.push(["IK.svg('sikke', '', 18) + tx('Sezon ödülü", "IK.svg('sikke') + tx('Sezon ödülü"]); // v0.99.168: simgenin boyu
  for (const [y, e] of [[`alt="">' : sezonIk(S.simge);`, `alt="">' : KAR_SVG;`], ["'<li>' + sezonIk(S.simge) + ad", "'<li>' + KAR_SVG + ad"], ["innerHTML = sezonIk(d.simge) + '<span>'", "innerHTML = KAR_SVG + '<span>'"]]) { ok(ekran.split(y).length === 2, 'sezon işareti bilinen satırda: ' + y); SIRA.push([y, e]); } // v0.99.173: kar tanesi yerine sezonun işareti
  const f2 = farkli(SIRA.reduce((x, [y, e]) => x.replace(y, () => e), ekran), eskiEkran, ['rankSayfa', 'rankProfil', 'sezonBak', 'kapRanked', 'kapBasla']);
  ok(!f2.length, 'bugünkü Ranked\'in ekran kodu aynı' + (f2.length ? ' (farklı: ' + f2 + ')' : ''));
  // v0.99.134: canlı tırmanmanın dokunuş kaydı (js/kayit.js) çıkarılınca kalanı aynı mı
  const kayitsiz = s => s.replace(/  var KY = .*\n/, '').replace(/    \/\/ v0\.99\.\d+ \(Görev 53\).*\n    this\.kayit = .*\n    this\.imza = .*\n/, '').replace(/  \/\/ Canlı tırmanmada \(v0\.99\.\d+\).*\n  Mac\.prototype\.dokun = .*\n/, '').replace(/ if \(this\.kayit[^;]*;/g, '');
  // v0.99.171 (Görev 75): rank'te yalnız ay: sezon geri dönmez, ay anahtarı ve kalan gün Türkiye saatiyle. Bilinen satırlar geri çevrilir; puan, kademe ve güç hesabı donmuş sürümle aynı
  const AY = [
    [/  \/\/ Saat aylarca ileri alınmış, sonra düzelmiş[^]*?(?=  function sezonGec)/, ''], ["r.mac > 0 && !r.odul.some(function (o) { return o.ay === r.ay; })", 'r.mac > 0'], // v0.99.174: ileri kaçan saat düzelince geriAc
    [/else if \(ay > r\.ay\) sezonGec\(r, ay\); else if \(ay >= EN_ERKEN[^\n]*geriAc[^\n]*/, "else if (r.ay !== ay) sezonGec(r, ay); }"],
    [/  \/\/ Ay anahtarı ve sezonun kalan günü: Türkiye[^]*?  function kalanGun\(t\) .*\n/, "  // Ay anahtarı ve sezonun kalan günü (yerel takvim; t: Date)\n  function ayAnahtar(t) { var m = t.getMonth() + 1; return t.getFullYear() + '-' + (m < 10 ? '0' : '') + m; }\n  function kalanGun(t) { var son = new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate(); return son - t.getDate() + 1; }\n"]];
  ok(AY.reduce((x, [y, e]) => x.replace(y, () => e), oku('js/rank.js')) === eskiRank && kayitsiz(oku('js/kapisma.js')).replace(/  Mac\.prototype\.ozet = function \(\) \{\n    var d = AG\.ozet[^]*?\n  \};/, '  Mac.prototype.ozet = function () { return AG.ozet(this.oy.durum()); };') === eskiKap, 'js/rank.js\'te yalnız ay kuralı (v0.99.171); js/kapisma.js\'de yalnız özet (tırmanmada iki sayaç) ve dokunuş kaydı');
  // online kilidi
  const eskiW = global.window, yol = require.resolve('../js/online.js');
  const dene = g => { global.window = { KuyuGorunum: g }; delete require.cache[yol]; const O = require('../js/online.js'); return { r: O.rankedAcik() + ',' + O.acik(), O }; };
  ok(dene({ yaris: false, kanca: false }).r === 'false,true' && dene({ yaris: false, kanca: true, kuralDeneme: true }).r === 'false,false' && dene({ yaris: false, kanca: true }).r === 'false,true', 'anahtar kapalı: Ranked kimliği yok; online yalnız ayrı kayıtlı denemede kapalı');
  const d = dene({ yaris: true, kanca: true, kuralDeneme: true }); ok(d.r === 'true,false', '?yaris=2: yalnız Ranked kimliği açık, skor ve ölçüm kapalı');
  const red = p => p.then(() => false, () => true);
  ok(await red(d.O.oturum()) && await red(d.O.gonder({}, 'g-2026-12-21', 'x', 1, 1)), '?yaris=2: normal oturum ve skor gönderimi yine reddedilir');
  global.window = eskiW; delete require.cache[yol];
}

// ---------- 7) uçtan uca ----------
async function uctanUca() {
  Date.now = gercekSimdi;
  const k = yeniDB(); await new Promise(r => k.sunucu.listen(0, '127.0.0.1', r)); const url = 'http://127.0.0.1:' + k.sunucu.address().port, I = [];
  const yap = (ad, guc, ek) => { const i = new T.Istemci(url, ad, guc, ek); I.push(i); return i; }, sonD = i => i.durumlar[i.durumlar.length - 1];
  try {
    const Z = yap('Zer', 2, { belge: 'sahte.uc-z' }); ok(await new Promise(r => Z.C.tirmanSaglik(r)) === 'var' && Z.C.rankedVar(), 'sağlık: Ranked var');
    ok(yap('Xer', 2).C.tirmanAra(() => {}, true) === null, 'kimlik yolu kapalıysa Ranked sırası yok');
    const ist = [], V = yap('Ver', 2, { belge: y => { ist.push(!!y); return 'bozuk'; } }); V.sira(true);
    for (let i = 0; i < 40 && sonD(V) !== 'kimlik'; i++) await bekle(100);
    ok(sonD(V) === 'kimlik' && ist.join() === 'false,true' && !V.mac, 'geçersiz belge: bir kez yenilenir, sonra "giriş olmadı"');
    const A = yap('Ayla', 4, { belge: 'sahte.uc-a' }), B = yap('Berk', 1, { belge: 'sahte.uc-b' }), N = yap('Nur', 2);
    N.sira(); A.sira(true); await bekle(600); B.sira(true);
    for (let i = 0; i < 40 && !(A.mac && B.mac); i++) await bekle(250);
    ok(A.mac && B.mac && A.mac.g.ranked && A.mac.g.puan.ben === 0 && A.mac.g.tohum === B.mac.g.tohum && !N.mac && N.C.tirmanDurum() === 'ara', 'Ranked eşleşti (aynı kuyu, puanlar geldi); Sıradan bekleyen yerinde');
    if (A.mac && B.mac) {
      for (let i = 0; i < 440 && !(A.mac.rank && B.mac.rank); i++) await bekle(250);
      const s = A.mac.sonuc, ka = !!s && s.kazanan === A.mac.g.koltuk, w = (ka ? A : B).mac.rank, l = (ka ? B : A).mac.rank;
      ok(w && l && w.degisim && l.degisim && w.degisim.kazanc === 25 && l.degisim.kazanc === -10, 'gerçek oyun akışı şüpheli sayılmadı; kazanan +25, kaybeden −10 (' + (s && s.neden) + ')');
      const ob = await (await fetch(url + '/tirman/rank', { headers: { Authorization: 'Bearer sahte.' + (ka ? 'uc-a' : 'uc-b') } })).json(); ok(ob.puan === 25 && ob.galibiyet === 1, 'GET /tirman/rank yeni puanı verir');
      A.mac.g.yeni(); ok(A.yarisCanli === 1 && A.sonRanked === true, 'Yeniden → yeniden Ranked sırası');
    }
  } finally { for (const i of I) { clearInterval(i.iv); i.C.tirmanBirak(); i.C.birak(); } k.sunucu.close(); }
}

(async () => {
  kuralTesti(); await puanTesti(); await kuyrukTesti(); await odaTesti(); await onlemTesti(); await ucTesti(); await baytTesti();
  if (!process.argv.includes('kisa')) await uctanUca();
  console.log(hata ? hata + ' HATA (' + n + ' denetim)' : 'Tamam: tırmanma Ranked, ' + n + ' denetim' + (atlanan ? ', ' + atlanan + ' atlandı' : ''));
  process.exit(hata ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
