/* Hoook · sunucuda saklanan yarış ödülleri testi (v0.99.128, Fable Görev 51; docs/yaris.md → "Sunucuda saklanan ödüller"). Gerçek sunucuya gidilmez:
   gerçek Worker, kuyruk ve oda kodu, bellekteki SQLite, sahte Firebase ("sahte.<uydurma kimlik>").
   1) sayaç: maçın katkısı, aynı maç iki kez sayılmaz, ödüller bir kez yazılır
   2) kuyruk + oda: Sıradan ve Ranked maçı sayılır; misafir, aynı ağ, aynı hesap, şüpheli ve günde 4. maç sayılmaz; istemci sayaç bildiremez
   3) rakibe giden görünüm: sunucuda olmayan ödül atılır; tablo yokken bugünkü gibi
   4) saklama: 60 günlük silme kazanılmış ödülü silmez; 24 ay kıpırdamayan silinir
   5) istemci: hesap açılınca, değişince, çevrimdışıyken; misafir
   Kullanım: node tools/tirman-odul-test.js */
'use strict';
process.env.YARIS = '2';
const fs = require('fs'), path = require('path');
const AG = require('../js/kapisma-ag.js'), Y = require('../js/yaris.js'), O = require('../js/odul.js'), E = require('../js/ekonomi.js');
const OD = require('../sunucu/src/tirman-odul.js'), W = require('../sunucu/src/index.js'), { Kuyruk } = require('../sunucu/src/kuyruk.js'), { Oda } = require('../sunucu/src/oda.js');
const T = require('./yaris-canli-test.js'), S = require('./sahte-sunucu.js');
let hata = 0, n = 0; const ok = (k, ad) => { n++; if (!k) { hata++; console.log('  ✗ ' + ad); } }, J = JSON.stringify;
const oku = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8').replace(/\r/g, '');
const gercek = Date.now; let kayma = 0; const ileri = ms => { kayma += ms; Date.now = () => gercek() + kayma; };
const GUN = 864e5, yeniDB = () => S.kur({ ag: { gecikme: 0, titreme: 0, kayip: 0 } });
const mac = o => Object.assign({ canli: true, kazandi: false, neden: 'tepe', bitti: true, sure: 60, donus: 2, seri: 0 }, o);
const say = (k, t, u) => k.db.prepare('SELECT COUNT(*) AS n FROM ' + t + (u ? ' WHERE uid = ?' : '')).get(...(u ? [u] : [])).n;
const satir = (k, u) => k.db.prepare('SELECT * FROM tirman_sayac WHERE uid = ?').get(u);
const rankKoy = (k, u, sezon, m, enIyi, guncel, puan) => k.db.prepare('INSERT INTO tirman_rank (uid, sezon, mac, en_iyi, guncel, puan) VALUES (?, ?, ?, ?, ?, ?)').run(u, sezon, m, enIyi, guncel, puan || 0);

async function sayacTesti() {
  const k = yeniDB(), D = k.env, t = Date.UTC(2026, 11, 21); let K;
  for (let i = 0; i < 9; i++) K = await OD.macSay(D, 'u', 'm' + i, mac({ kazandi: true }), t); ok(K.galip === 9 && !K.odul.hasOwnProperty('bas-zafer'), '9 galibiyet: bant yok');
  K = await OD.macSay(D, 'u', 'm9', mac({ kazandi: true, neden: 'terk', bitti: false, sure: null }), t); ok(K.galip === 10 && K.odul['bas-zafer'] === 0, '10. galibiyet (rakip çıktı): bant sunucuda yazılı');
  K = await OD.macSay(D, 'u', 'm9', mac({ kazandi: true }), t); ok(K.galip === 10 && K.mac === 10, 'aynı maç ikinci kez sayılmaz');
  ok(await OD.macSay(D, 'u', 'mx', mac({ neden: 'terk', bitti: false }), t) === null && await OD.macSay(D, 'u', 'my', mac({ neden: 'gecersiz' }), t) === null && satir(k, 'u').mac === 10, 'çıkılan ve geçersiz maç sayılmaz');
  K = await OD.macSay(D, 'u', 'a', mac({ seri: 3, donus: 0, sure: 39.5 }), t); ok(K.enSeri === 3 && K.temiz === 1 && K.hizli === 39.5 && ['yuz-vizor', 'atki-ip', 'bas-ruzgar'].every(i => i in K.odul), 'üç TAM, düşmeden ve 40 sn altı');
  K = await OD.macSay(D, 'u', 'b', mac({ sure: 50 }), t); ok(K.hizli === 39.5 && K.enSeri === 3, 'en iyiler korunur');
  for (let i = 0; i < 13; i++) K = await OD.macSay(D, 'u', 'c' + i, mac({ bitti: false, neden: 'sure', sure: null }), t); ok(K.mac === 25 && 'kombo-koz' in K.odul && K.temiz === 1, '25 maç: köz izi; tavanda biten maç düşmeden bitirme sayılmaz');
  const L = O.liste(Object.assign({}, { yaris: { kazan: Object.assign({}, K, { hesap: 'x', sahip: Object.keys(K.odul), sezon: {}, kusan: {}, gordu: [], rank: null }) } })); ok(L.filter(r => r.tamam).length === 5, 'sunucu ve istemci aynı kuralı uygular');
  const g = f => f.slice(f.indexOf('CREATE TABLE IF NOT EXISTS tirman_sayac')).split('\n-- Gölge kipi sayacı')[0].trim(); ok(g(oku('sunucu/schema.sql')) === g(oku('sunucu/goc/004-tirman-odul.sql')), 'schema.sql ile göç 004 aynı');
  const g5 = f => f.slice(f.indexOf('CREATE TABLE IF NOT EXISTS golge_sayac')).split('\n\n-- Bağlı oyuncunun')[0].trim(); ok(g5(oku('sunucu/schema.sql')) === g5(oku('sunucu/goc/005-golge.sql')) && g5(oku('sunucu/schema.sql')).length > 200, 'schema.sql ile göç 005 aynı');
  k.db.exec(oku('sunucu/goc/004-tirman-odul.sql')); ok(satir(k, 'u').mac === 25, 'göç ikinci kez çalışırsa veri kalır');
}

// Kuyruk + oda, aynı veritabanı; sahte soketler. ara(uid | null, ag, ranked) → soket; mac(...) iki soketi bitişe dek oynatır
function dunya(k) {
  const odalar = new Map(), ctxOda = () => { const dp = new Map(), sok = new Set(); const c = { al: null, dp, sok, storage: { async get(a) { return dp.get(a); }, async put(a, v) { dp.set(a, JSON.parse(J(v))); }, async deleteAll() { dp.clear(); }, async setAlarm(ms) { c.al = ms; }, async deleteAlarm() { c.al = null; } },
    acceptWebSocket(ws) { sok.add(ws); ws._S = sok; }, getWebSockets() { return Array.from(sok); }, blockConcurrencyWhile(f) { return f(); } }; return c; };
  const env = { DB: k.env.DB }, kurlar = [];
  const ODA = { idFromName: x => x, get(id) { if (!odalar.has(id)) { const c = ctxOda(), o = new Oda(c, env); o.C2 = c; odalar.set(id, o); } const o = odalar.get(id); return { fetch: (u, i) => { kurlar.push(i.body); return o.fetch(new Request(u, i)); } }; } };
  const Q = new Kuyruk(T.sahteCtx(), { ODA, DB: k.env.DB }); Q.dogrula = async b => (/^sahte\./.test(b) ? b.slice(6) : null); let no = 0;
  const son = ws => ws.gelen[ws.gelen.length - 1] || {};
  const ara = async (uid, ag, ranked, ham) => { const ws = T.soket(); Q.kabul(ws, 'c' + no++, ag); const m = ranked ? { t: 'ara', p: AG.PROTOKOL, mod: 'tirman-ranked' } : { t: 'ara', p: AG.PROTOKOL, mod: 'tirman', ayar: { tavan: 90, boy: 1625 } }; if (uid) m.belge = (ham ? '' : 'sahte.') + uid; await Q.webSocketMessage(ws, J(m)); return ws; };
  const odaya = async (qa, qb, gor, gorB) => { const e = son(qa), f = son(qb), o = odalar.get('e:' + e.oda), a = T.soket(), b = T.soket(); o.kabul(a); o.kabul(b);
    const g = (ws, m) => o.webSocketMessage(ws, J(m)); await g(a, { t: 'merhaba', p: AG.PROTOKOL, token: e.token, ad: 'A', gor: gor || {}, enY: 1 }); await g(b, { t: 'merhaba', p: AG.PROTOKOL, token: f.token, ad: 'B', gor: gorB || {}, enY: 1 });
    return { o, a, b, g, bul: (ws, t) => ws.gelen.filter(m => m.t === t).pop(), kapat: () => clearInterval(o.tik) }; };
  const oyna = async (H, bit, ekA, ekB, tur) => { // a "bit" saniyede bitirir, b arkada kalır; ek: özete eklenen alanlar
    const bas = H.a.gelen.filter(m => m.t === 'basla').pop(), C = Math.ceil(Y.odaCizgi(bas.tohum, bas.boy)); ileri(bas.baslaAn - Date.now());
    const oz = (s, m, w) => ({ T: s, m, maxVy: 900, won: !!w, bitisT: w ? s : null, sondu: false, sonduT: null });
    for (let s = 0; s <= bit + 1; s += 0.5) { if (s) ileri(500); if (s <= bit) await H.g(H.a, { t: 'k', tur: tur || 1, o: [], d: Object.assign(s >= bit ? oz(bit, C, true) : oz(s, Math.min(C - 1, Math.round(s * C / bit * 0.99))), ekA) }); await H.g(H.b, { t: 'k', tur: tur || 1, o: [], d: Object.assign(oz(s, Math.round(s * 20)), ekB) }); }
    await new Promise(r => setTimeout(r, 5)); };
  return { Q, ara, odaya, oyna, son, env, kurlar, odalar };
}
async function odaTesti() {
  { const k = yeniDB(), D = dunya(k), a = await D.ara('hesap-a', 'agA'), b = await D.ara(null, 'agB'); ok(D.son(a).t === 'eslesti' && D.son(b).t === 'eslesti', 'Sıradan: hesaplı ile misafir eşleşir');
    const H = await D.odaya(a, b); await D.oyna(H, 40, { ds: 0, sr: 3 }, { ds: 1, sr: 5 }); const s = H.bul(H.a, 'sonuc'), o = H.bul(H.a, 'odul');
    ok(s.kazanan === 'kuran' && o && o.kazan.mac === 1 && o.kazan.galip === 1 && o.kazan.enSeri === 3 && o.kazan.temiz === 1 && o.kazan.hizli === 40, 'hesaplı oyuncunun maçı sayıldı: ' + J(o));
    ok(H.a.gelen.indexOf(o) > H.a.gelen.indexOf(s) && !H.bul(H.b, 'odul') && say(k, 'tirman_sayac') === 1, 'ileti sonuçtan sonra; misafire yazılmaz'); ok(!/hesap-a|uid|"ds"|"sr"/.test(H.a.ham.join() + H.b.ham.join()), 'iletilerde kimlik ve sayaç alanı yok; rakip görmez');
    for (const m of [{ t: 'odul', kazan: { mac: 99 } }, { t: 'sonuc', kazanan: 'kuran' }, { t: 'k', tur: 1, o: [], d: { sr: 9, ds: 0 } }]) await H.g(H.a, m); ok(satir(k, 'hesap-a').mac === 1 && satir(k, 'hesap-a').en_seri === 3, 'istemcinin bildirdiği sayaç yok sayılır');
    await H.g(H.a, { t: 'rovans' }); await H.g(H.b, { t: 'rovans' }); await D.oyna(H, 41, { ds: 1, sr: 0 }, {}, 2); ok(satir(k, 'hesap-a').mac === 2 && satir(k, 'hesap-a').temiz === 1, 'rövanş ayrı maç olarak sayılır');
    await H.g(H.a, { t: 'ayril' }); ok(!J(H.o.C.D).includes('hesap-a') && !J(Array.from(H.o.C2.dp.values())).includes('hesap-a'), 'oda kapanınca kimlik odada kalmaz'); H.kapat(); }
  { const k = yeniDB(), D = dunya(k), H = await D.odaya(await D.ara('eski', 'agA'), await D.ara('hileci', 'agB')); await D.oyna(H, 40, {}, { ds: 0, sr: 400 }); const a = satir(k, 'eski'), b = satir(k, 'hileci');
    ok(a.mac === 1 && a.temiz === 0 && a.en_seri === 0, 'eski istemci (alan yok): maç sayılır, düşmeden bitirme sayılmaz'); ok(b.mac === 1 && b.galip === 0 && b.en_seri === 0 && b.temiz === 0, 'saniyede 1\'den sık üç TAM kabul edilmez; bitirmeyen temiz sayılmaz'); H.kapat(); }
  { const k = yeniDB(), D = dunya(k); let H = await D.odaya(await D.ara('ev-1', 'agA'), await D.ara('ev-2', 'agA')); await D.oyna(H, 40, { ds: 0 }, {}); ok(H.bul(H.a, 'sonuc').kazanan === 'kuran' && say(k, 'tirman_sayac') === 0, 'aynı ağdaki iki oyuncu: maç olur, sayılmaz'); H.kapat();
    H = await D.odaya(await D.ara('tek', 'agA'), await D.ara('tek', 'agB')); await D.oyna(H, 40, { ds: 0 }, {}); ok(say(k, 'tirman_sayac') === 0, 'aynı hesap iki sekmede: sayılmaz'); H.kapat();
    H = await D.odaya(await D.ara('bozuk', 'agA', false, true), await D.ara(null, 'agB')); await D.oyna(H, 40, { ds: 0 }, {}); ok(H.bul(H.a, 'sonuc') && say(k, 'tirman_sayac') === 0, 'geçersiz belge: hata yok, misafir gibi oynar'); H.kapat(); }
  { const k = yeniDB(), D = dunya(k); // Ranked
    for (let i = 1; i <= 4; i++) { const H = await D.odaya(await D.ara('r-a', 'agA', true), await D.ara('r-b', 'agB', true)); await D.oyna(H, 40, { ds: 0, sr: 1 }, { ds: 0, sr: 0 });
      const r = H.bul(H.a, 'rank'), o = H.bul(H.a, 'odul'); if (i === 1) { ok(r && r.degisim.kazanc === 25 && o && o.kazan.galip === 1 && H.bul(H.b, 'odul').kazan.mac === 1 && H.a.gelen.indexOf(o) > H.a.gelen.indexOf(r), 'Ranked: iki taraf da sayılır, rank iletisinden sonra'); ok(!/"r-a"|"r-b"/.test(J(H.o.C.D)), 'yazınca kimlikler odadan silinir'); }
      if (i === 4) ok(r.sinir === 3 && !o && satir(k, 'r-a').mac === 3, 'günün 4. maçı: ne puan ne başarım'); H.kapat(); }
    const H = await D.odaya(await D.ara('s-a', 'agA', true), await D.ara('s-b', 'agB', true)); await D.oyna(H, 21, { ds: 0 }, {}); ok(H.bul(H.a, 'rank').supheli && !satir(k, 's-a') && !satir(k, 's-b'), 'şüpheli Ranked maçı: başarım da yazılmaz'); H.kapat(); }
  { const k = yeniDB(), D = dunya(k), H = await D.odaya(await D.ara('d1-a', 'agA', true), await D.ara('d1-b', 'agB', true)), DB = D.env.DB; // rank yazıldı, sayaç yazılamadı
    D.env.DB = { prepare(q) { if (/tirman_sayac/.test(q)) throw new Error('D1'); return DB.prepare(q); } }; await D.oyna(H, 40, { ds: 0 }, {}); ok(H.bul(H.a, 'rank').puan === 25 && !H.bul(H.a, 'odul') && H.o.C2.al != null, 'sayaç yazılamadı: rank etkilenmez, alarm kurulur');
    await H.g(H.a, { t: 'ayril' }); D.env.DB = DB; ileri(6000); await H.o.alarm(); ok(satir(k, 'd1-a').mac === 1 && satir(k, 'd1-b').mac === 1, 'oyuncu çıksa da yeniden denenir ve bir kez sayılır'); ok(!/"d1-a"/.test(J(H.o.C.D)), 'sonra kimlik kalmaz'); H.kapat(); }
}
async function gorunumTesti() {
  const G = { govde: 'govde-mavi', bas: 'bas-zafer', cerceve: 'cerceve-rank-2', atki: 'atki-kis-3', rozet: 'rozet-rank-6' };
  { const k = yeniDB(), D = dunya(k), sz = require('../sunucu/src/tirman-rank.js').sezonAy(Date.now()); rankKoy(k, 'g-a', '2026-01', 5, 4, Date.now()); k.db.exec("UPDATE tirman_rank SET sezon = '2026-12'"); if (sz === '2026-12') ileri(40 * GUN);
    rankKoy(k, 'g-a', require('../sunucu/src/tirman-rank.js').sezonAy(Date.now()), 3, 2, Date.now(), 700);
    const H = await D.odaya(await D.ara('g-a', 'agA'), await D.ara(null, 'agB'), G, G), v = H.bul(H.b, 'oda');
    ok(J(v.kuran.gor) === J({ govde: 'govde-mavi', cerceve: 'cerceve-rank-2', atki: 'atki-kis-3' }), 'hesaplı: sunucudaki kademe ve sezon kostümü geçer, kazanılmamış bant ve sahte rozet atılır: ' + J(v.kuran.gor));
    ok(J(v.misafir.gor) === J({ govde: 'govde-mavi' }), 'misafirin ödülleri rakibe gösterilmez'); H.kapat(); }
  ok(O.ESYA.filter(i => i.yaris !== 'bas').every(i => !O.izinli(null, i.id)) && E.KATALOG.filter(i => !i.yaris).every(i => O.izinli(null, i.id)), 'süzgeç yalnız yarış ödüllerine bakar');
}
const GOCSUZ = `process.env.YARIS='2';const S=require('./tools/sahte-sunucu.js'),W=require('./sunucu/src/index.js'),OD=require('./sunucu/src/tirman-odul.js');(async()=>{const k=S.kur({ag:{gecikme:0,titreme:0,kayip:0}});k.db.exec('DROP TABLE tirman_sayac;DROP TABLE tirman_odul');
const al=async(y,o)=>{const r=await W.isle(new Request('http://localhost'+y,o),k.env,{dogrula:async b=>b.slice(6),simdi:Date.now()});return r.json()};k.db.prepare('INSERT INTO tirman_rank (uid, sezon, mac, guncel) VALUES (?,?,?,?)').run('x','2026-09',3,1);
const p=[];W.default.scheduled({scheduledTime:Date.now()},k.env,{waitUntil:x=>p.push(x)});await Promise.all(p);
console.log(JSON.stringify([(await al('/oda/saglik')).odul,'kazan' in await al('/tirman/rank',{headers:{Authorization:'Bearer sahte.x'}}),await OD.odaOyuncu(k.env,{say:true,kuran:'x',misafir:null},1),k.db.prepare('SELECT COUNT(*) AS n FROM tirman_rank').get().n]))})()`;
async function saklamaTesti() {
  const k = yeniDB(), t = Date.UTC(2027, 3, 10), iste = async (u, s) => (await W.isle(new Request('http://localhost/tirman/rank', { headers: { Authorization: 'Bearer sahte.' + u } }), k.env, { dogrula: async b => b.slice(6), simdi: s || t })).json(), P = [];
  const temizlik = async s => { P.length = 0; W.default.scheduled({ scheduledTime: s }, k.env, { waitUntil: x => P.push(x) }); return (await Promise.all(P))[0]; };
  rankKoy(k, 'z', '2026-12', 8, 4, Date.UTC(2026, 11, 30), 1400); rankKoy(k, 'z', '2027-01', 2, 1, Date.UTC(2027, 0, 5), 300); rankKoy(k, 'bos', '2027-01', 0, 0, Date.UTC(2027, 0, 5)); await OD.macSay(k.env, 'w', 'w1', mac({ donus: 0 }), Date.UTC(2027, 0, 5));
  ok(await temizlik(t) === 0 && say(k, 'tirman_rank') === 0, '60 gün güncellenmeyen rank satırları silinir'); let v = await iste('z');
  ok(v.kazan.odul['sezon-2026-12'] === 4 && v.kazan.odul['sezon-2027-01'] === 1 && 'kombo-serit' in v.kazan.odul && v.mac === 0, 'hiç giriş yapmamış oyuncunun sezon kostümleri ve izi kalıcı tabloda: ' + J(v.kazan.odul));
  ok(!satir(k, 'bos') && 'atki-ip' in (await iste('w')).kazan.odul, 'oynamayana satır açılmaz; başarım 60 günde silinmez');
  const s = { best: {} }; E.ensure(s); O.kazanYaz(s, v.kazan, 'h1'); O.rankYaz(s, v); ok(O.sahip(s, 'atki-kis-3') && O.sahip(s, 'atki-buzcam-0') && O.sahip(s, 'kombo-serit'), 'aylar sonra yeni cihazda da gelir');
  await iste('z', t + 700 * GUN); await temizlik(t + 731 * GUN); ok(satir(k, 'z') && !satir(k, 'w') && say(k, 'tirman_odul', 'w') === 0 && say(k, 'tirman_odul', 'z') === 3, '24 ay kıpırdamayan silinir; bu arada oyunu açan kalır');
  { const DB = k.env.DB; rankKoy(k, 'q', '2027-05', 4, 3, t + 600 * GUN); k.env.DB = { prepare(q) { if (/INSERT INTO tirman_odul/.test(q)) throw new Error('D1'); return DB.prepare(q); } }; ok(await temizlik(t + 732 * GUN) > 0 && say(k, 'tirman_rank', 'q') === 1, 'ödül aktarılamazsa rank satırı silinmez'); k.env.DB = DB; await temizlik(t + 733 * GUN); ok(say(k, 'tirman_rank', 'q') === 0 && say(k, 'tirman_odul', 'q') === 2, 'ertesi gün aktarılır ve silinir'); }
  const c = require('child_process').execFileSync(process.execPath, ['--no-warnings', '-e', GOCSUZ], { cwd: path.join(__dirname, '..') }).toString().trim(); ok(c === '[false,false,null,0]', 'göç 004 yokken bugünkü davranış: ' + c);
}
function istemciTesti() {
  const yeni = () => { const s = { best: {} }; E.ensure(s); return s; }, K = o => Object.assign({ mac: 0, galip: 0, enSeri: 0, temiz: 0, hizli: null, odul: {} }, o), ay = O.ay; O.ay = () => '2027-01';
  const s = yeni(); O.macYaz(s, mac({ donus: 0 })); ok(O.sahip(s, 'atki-ip') && !O.oku(s).hesap, 'misafir: sayaç ve ödül bu cihazda'); O.kusan(s, 'atki-ip');
  let L = O.kazanYaz(s, K({ mac: 4, galip: 2, enSeri: 3, odul: { 'yuz-vizor': 0 } }), 'h1'); ok(J(L) === '["yuz-vizor"]' && O.oku(s).mac === 4 && O.sahip(s, 'atki-ip') && O.kusanilan(s).atki === 'atki-ip', 'giriş: sayaçlar sunucudan, misafirken kazanılan bu cihazda kalır, yalnız yeni gelen bildirilir');
  O.macYaz(s, mac({ kazandi: true, seri: 9 })); ok(O.oku(s).mac === 4, 'hesaplıyken istemci saymaz'); ok(!O.rankYaz(s, { sezon: '2027-01', puan: 700, mac: 3, enIyi: 2, gecen: { sezon: '2026-12', mac: 9, enIyi: 6 } }).length && !O.sahip(s, 'atki-kis-5') && O.sahip(s, 'cerceve-rank-2'), 'hesaplıyken sezon ödülünü rank yanıtı değil sunucudaki kayıt verir; çerçeve kademeyi izler');
  ok(!O.kazanYaz(s, K({ mac: 4, galip: 2, enSeri: 3, odul: { 'yuz-vizor': 0 } }), 'h1').length, 'aynı kayıt ikinci kez bildirilmez'); const once = J(O.oku(s));
  for (const v of [null, {}, { mac: 1 }, K({ mac: 'x' }), K({ odul: null })]) O.kazanYaz(s, v, 'h1'); O.kazanYaz(s, K(), null); ok(J(O.oku(s)) === once, 'eksik ya da bozuk yanıt son bilineni değiştirmez');
  const t = JSON.parse(J(s)); ok(O.sahip(t, 'yuz-vizor') && O.liste(t)[1].tamam, 'çevrimdışı açılış: son bilinen kayıtla');
  L = O.kazanYaz(s, K({ odul: { 'sezon-2026-12': 4, 'sezon-2031-01': 2, 'cerceve-rank-6': 0, uydurma: 0 } }), 'h2'); ok(J(L) === '["atki-kis-3"]' && O.oku(s).mac === 0 && !O.oku(s).rank && O.sahip(s, 'yuz-vizor') && !O.sahip(s, 'cerceve-rank-6') && !O.oku(s).sezon['2031-01'], 'hesap değişti: sayaç ve rank yeni hesabın, eski ödüller yalnız bu cihazda; bilinmeyen kimlik yok sayılır');
  ok(O.ayril(s) && !O.ayril(s) && O.sahip(s, 'atki-kis-3') && (O.macYaz(s, mac({ kazandi: true })), O.oku(s).mac === 1), 'oturum yoksa (yedek koduyla başka cihaz): ödüller kalır, sayım cihazda sürer');
  O.ay = ay; ok(/ONLINE\.oturum|hesapOzet/.test(oku('js/game.js')) && !/\buid\b/.test(oku('js/odul.js')), 'oyun kaydına kimliğin kendisi yazılmaz');
}
(async () => { await sayacTesti(); await odaTesti(); await gorunumTesti(); await saklamaTesti(); istemciTesti();
  console.log(hata ? hata + ' HATA (' + n + ' denetim)' : 'Tamam: sunucuda saklanan ödüller, ' + n + ' denetim'); process.exit(hata ? 1 : 0); })().catch(e => { console.error(e); process.exit(1); });
