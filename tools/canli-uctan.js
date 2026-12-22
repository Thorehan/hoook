/* Hoook · genel canlı eşleşme uçtan uca (Görev 5b, v0.99.61; docs/istisare-11-canli.md). Gerçek zamanlı: her istemci oyunun
   kendi kodu (js/canli.js + js/oda.js + kapisma.js ağ modu + bot) ile kuyruğa ve eşleşme odasına bağlanır; oyunun yerine küçük
   bir sahte KuyuGame (startKapisma ağ maçını botla oynar, kapAgIleti iletileri alır).
   Yerel: node tools/canli-uctan.js        → tools/sahte-sunucu.js (gerçek Worker, kuyruk ve oda nesnesi kodu)
   Canlı: node tools/canli-uctan.js canli  → GERÇEK Worker (js/online.js AYAR.url); yalnız Worker dağıtıldıktan sonra.
   Denetlenen:
   1) üç mod aynı anda: iki istemci eşleşir, maç kendiliğinden başlar, kazanan ve neden aynı botların ağsız maçıyla aynı;
      30 Saniye'de iki taraflı rövanş (yeni parkur); Yarış'tan sonra biri "Ana menü" → öbürüne "ayrıldı";
      Sudan Kaç'ta biri maçın 8. sn'sinde kopar ve dönmez → öbürü ~5 sn sonra kopmayla kazanır
   2) tek arayan 15 sn'de yerel bota düşer (kuyruğa girip sayfası kapanan biri onu eşleşmeye bağlamaz)
   3) iptal (Vazgeç): iptal edenin araması kalmaz, sonra arayan 15 sn'de bota düşer
   4) eşleşti ama rakip odaya hiç gelmedi → ~15 sn'de bota düşer
   5) tırmanma yarışı (v0.99.112; yalnız bu: node tools/canli-uctan.js [canli] tirman): aynı ayar eşleşir, aynı tohum; bitiren kazanır;
      tavanda yüksekte olan kazanır; tavanı farklı olan ve sıradan çıkan eşleşmez. Kanca 2 + hız 2 istediği için ayrı süreçte koşar
   6) Ranked (v0.99.113; yalnız bu: node tools/canli-uctan.js [canli] ranked; öbür koşulara girmez): yerelde iki sahte hesapla
      bir tam maç (en çok 90 sn) ve bir terk; puan GET /tirman/rank ile okunur. Canlıda (v0.99.116) yalnız sağlık ve kimliksiz okuma: aynı
      ağdan iki Ranked araması eşleşmez, hesap da açılmaz.
   7) gölge kipi (v0.99.136; yalnız bu: node tools/canli-uctan.js [canli] golge; öbür koşulara girmez): Sıradan'da hesap açmadan eşleşen iki
      istemci, tools/kayit-test.js'in "sayfadaki gibi oynanan" koşusunu dokunuş kaydıyla gerçek zamanında yollar; /golge/saglik'ta "tuttu"
      iki artmalı. Öbür tırmanma koşuları kayıt yollamaz (oyuncu yerine bot var) ve "kayit-yok:eski" sayılır. */
'use strict';
const TIRMAN = process.argv.includes('tirman'), RANKED = process.argv.includes('ranked'), GOLGE = process.argv.includes('golge');
if (TIRMAN || RANKED || GOLGE) process.env.YARIS = '2'; // motor yüklenmeden önce
const S = require('./sahte-sunucu.js');
const K = require('../js/kapisma.js');
const AG = require('../js/kapisma-ag.js');
const CANLI = process.argv.includes('canli');
AG.ISTEMCI_P = AG.PROTOKOL;
const bekle = ms => new Promise(r => setTimeout(r, ms));
let hata = 0;
const ok = (k, ad) => { console.log('  ' + (k ? '✓ ' : '✗ ') + ad); if (!k) hata++; };

// Bir istemci: oyunun js/oda.js ve js/canli.js'i kendi window'uyla (iki istemci aynı süreçte ayrı nesneler)
function Istemci(url, ad, guc) {
  const I = this; I.ad = ad; I.guc = guc; I.gelen = []; I.maclar = []; I.botlar = []; I.olaylar = []; I.yeniArama = 0; I.menu = 0;
  const ONL = { ayar: () => ({ url }), YEREL: { url }, acik: () => true };
  const G = {
    save: () => ({ profile: { name: ad } }), kusanilan: () => ({ govde: 'govde-mavi', cerceve: 'cerceve-altin' }), enYuksek: () => 999,
    kapAgMacta: () => !!I.mac, kapOlay: (tur, sn) => I.olaylar.push([tur, sn]),
    anaMenu: () => { I.menu++; I.mac = null; },
    startKapisma: (mod, guc0, tohum0, o) => { if (o && o.ag) I.basla(o.ag); else I.yeniArama++; },
    kapAgIleti: m => I.ileti(m)
  };
  const eski = { window: global.window, location: global.location };
  global.window = { KuyuOnline: ONL, KuyuKapismaAg: AG, KuyuGame: G }; global.location = { search: '?canli=1' };
  for (const f of ['../js/oda.js', '../js/canli.js']) { delete require.cache[require.resolve(f)]; require(f); }
  I.O = global.window.KuyuOda; I.C = global.window.KuyuCanli; global.window = eski.window; global.location = eski.location;
}
Istemci.prototype.ara = function (mod) { const I = this; I.botNeden = null; I.botAn = null; I.araAn = Date.now(); I.h = I.C.ara(mod, { bot: n => { I.botNeden = n; I.botAn = Date.now(); I.botlar.push(n); } }); return I.h; };
Istemci.prototype.basla = function (g) { // game.js kapKur + kapAgGonder ile aynı: ağ maçı, oyuncu yerine bot
  const I = this, tohum = K.havuzTohum(g.mod, K.rng(g.tohum));
  clearInterval(I.iv);
  const M = new K.Mac({ mod: g.mod, tohum, rakip: new K.AgKaynagi(g.ad), acik: Object.assign(K.acikTurler(g.enY), { makara: g.makara === true }), ag: true, oyuncuBot: new K.Bot(I.guc, tohum ^ (I.guc + 1) * 7919) });
  const mac = { g, tohum, M, sonuc: null, sonAn: null, sonucAn: null, rovans: null }; I.mac = mac; I.maclar.push(mac);
  let buf = [], ornekT = 0, paketT = -1, sonGitti = false, acc = 0, onceki = null;
  I.iv = setInterval(() => {
    const simdi = Date.now(); if (simdi < g.baslaAn) return;
    if (onceki == null) onceki = g.baslaAn;
    acc += (simdi - onceki) / 1000; onceki = simdi;
    let n = 0; while (acc >= 1 / 120 && n < 40 && !M.bitti) { M.adim(); acc -= 1 / 120; n++; }
    if (M.bitti || sonGitti || I.dondu) return;
    const T = M.oy.s.t;
    if (T + 1e-9 >= ornekT) { buf.push(AG.ornek(M.oy.durum())); ornekT = Math.floor(T * 10 + 1e-6) / 10 + 0.1; if (buf.length > 20) buf.shift(); }
    if (M.t - paketT >= AG.PAKET_MS / 1000 || M.oySon) {
      if (g.kanal.gonder({ t: 'k', tur: g.tur, o: buf, d: M.ozet() })) { buf = []; paketT = M.t; if (M.oySon) { sonGitti = true; mac.sonAn = Date.now(); } }
    }
  }, 4);
};
Istemci.prototype.ileti = function (m) {
  const I = this, mac = I.mac; I.gelen.push(m);
  if (!mac) return;
  if (m.t === 'k') mac.M.rakip.ekle(m.o, m.d);
  else if (m.t === 'sonuc' && m.tur === mac.g.tur) { mac.sonuc = m; mac.sonucAn = Date.now(); clearInterval(I.iv); }
  else if (m.t === 'rovans' || m.t === 'ayrildi') mac.rovans = m;
};
// aynı botların ağsız maçı (tools/oda-uctan.js ile aynı)
function agsiz(mod, tohum, gA, gB, kural, makara) {
  const ac = Object.assign(K.acikTurler(999), { makara: !!makara });
  const a = new K.Taraf(mod, K.parkur(mod, tohum, ac, K.suTakvim(null)), K.suTakvim(null)), b = new K.Taraf(mod, K.parkur(mod, tohum, ac, K.suTakvim(null)), K.suTakvim(null));
  const ba = new K.Bot(gA, tohum ^ (gA + 1) * 7919), bb = new K.Bot(gB, tohum ^ (gB + 1) * 7919);
  for (let i = 0; i < 120 * 400; i++) {
    if (!a.bitti && a.s.status === 'play' && !AG.sonMu(mod, AG.ozet(a.durum()))) ba.adim(a.s);
    if (!b.bitti && b.s.status === 'play' && !AG.sonMu(mod, AG.ozet(b.durum()))) bb.adim(b.s);
    if (!AG.sonMu(mod, AG.ozet(a.durum()))) a.adim();
    if (!AG.sonMu(mod, AG.ozet(b.durum()))) b.adim();
    const k = AG.agKarar(mod, AG.ozet(a.durum()), AG.ozet(b.durum()), kural);
    if (k) return k;
  }
  return null;
}
async function sonucBekle(I, J, sn) { for (let i = 0; i < sn * 4 && !(I.mac && I.mac.sonuc && J.mac && J.mac.sonuc); i++) await bekle(250); await bekle(300); }
function kararDenet(ad, I, J) { // I kuran mı misafir mi: koltuktan
  const a = I.mac, b = J.mac, s = a && a.sonuc;
  if (!s) { ok(false, ad + ': sonuç gelmedi'); return; }
  const kuran = a.g.koltuk === 'kuran' ? I : J, misafir = kuran === I ? J : I;
  const ref = agsiz(a.g.mod, a.tohum, kuran.guc, misafir.guc, a.g.kural, a.g.makara);
  const refKaz = ref && (ref.kazanan === 'a' ? 'kuran' : ref.kazanan === 'b' ? 'misafir' : 'berabere');
  ok(s.kazanan === refKaz && s.neden === ref.neden && b.sonuc && b.sonuc.kazanan === s.kazanan,
    ad + ': ' + s.kazanan + '/' + s.neden + ' (beklenen ' + refKaz + '/' + (ref && ref.neden) + ') · kural ' + a.g.kural + ' · makara ' + (a.g.makara ? 'var' : 'yok') +
    ' · tur ' + a.g.tur + ' · maç ' + (Math.max(s.d.kuran ? s.d.kuran.T : 0, s.d.misafir ? s.d.misafir.T : 0)).toFixed(1) + ' sn');
}

async function eslesmeTesti(url, mod, ekA, ekB) {
  const A = new Istemci(url, 'Ayla', 3), B = new Istemci(url, 'Berk', 1);
  A.ara(mod); await bekle(1200); B.ara(mod);
  for (let i = 0; i < 40 && !(A.mac && B.mac); i++) await bekle(250);
  const ga = A.mac && A.mac.g, gb = B.mac && B.mac.g;
  ok(!!(ga && gb) && ga.koltuk === 'kuran' && gb.koltuk === 'misafir' && ga.tohum === gb.tohum && ga.mod === mod && ga.ad === 'Berk' && gb.ad === 'Ayla' && ga.canli && gb.gor && gb.gor.cerceve === 'cerceve-altin',
    mod + ': eşleşti (ilk arayan kuran, aynı tohum, rakibin adı ve kuşandığı geliyor) · bekleme ' + (A.mac ? ((A.mac.g.bekledi || 0) / 1000).toFixed(1) : '?') + ' sn' +
    (A.botlar.length || B.botlar.length ? ' · bota düştü: ' + A.botlar.concat(B.botlar).join(',') : ''));
  ok(A.olaylar.some(o => o[0] === 'k_eslesme') && B.olaylar.some(o => o[0] === 'k_eslesme'), mod + ': ölçüm k_eslesme');
  if (!ga || !gb) return;
  if (ekB) await ekB(A, B);
  await sonucBekle(A, B, 200);
  if (!ekB || !ekB.kopma) kararDenet(mod, A, B);
  if (ekA) await ekA(A, B);
  A.C.birak(); B.C.birak();
}

async function calistir(url) {
  // Canlıda bütün istemciler bu bilgisayarın tek IP'sinden gelir; kuyruk aynı IP'den en çok 4 aramaya izin verir (IP_UST),
  // bu yüzden canlıda üç mod sırayla denenir (yerel sahte sunucu her istemciye ayrı IP verir, orada aynı anda).
  console.log('1) Üç mod ' + (CANLI ? 'sırayla (tek IP)' : 'aynı anda') + ' (Ayla İyi bot ilk arar, Berk Orta bot 1,2 sn sonra):');
  const rovans = async (A, B) => { // 30 Saniye: iki taraflı rövanş
    A.mac.g.rovans(); await bekle(800); B.mac.g.rovans();
    for (let i = 0; i < 20 && !(A.maclar.length === 2 && B.maclar.length === 2); i++) await bekle(250);
    ok(A.maclar.length === 2 && A.mac.g.tur === 2 && A.mac.tohum !== A.maclar[0].tohum, 'otuz: rövanş yeni turda, yeni parkur');
    await sonucBekle(A, B, 60); kararDenet('otuz rövanş', A, B);
  };
  const cikis = async (A, B) => { // Yarış: Berk "Ana menü" → Ayla'ya "ayrıldı"
    B.mac.g.menu();
    for (let i = 0; i < 20 && !(A.mac && A.mac.rovans && A.mac.rovans.t === 'ayrildi'); i++) await bekle(250);
    ok(!!(A.mac && A.mac.rovans && A.mac.rovans.t === 'ayrildi') && B.menu === 1, 'yaris: sonuçtan sonra Ana menü → rakibe "ayrıldı"');
  };
  const kopma = async (A, B) => { // Sudan Kaç: Berk 8. sn'de kopar, dönmez
    await bekle(5000 + 8000);
    const an = Date.now(); clearInterval(B.iv); B.dondu = true;
    const ws = B.C.durum() && B.O; void ws; // bağlantı: canli.js içindeki Baglanti
    const bag = B.mac.g.kanal; bag.bitti = true; try { bag.ws.close(); } catch (e) { /* */ }
    for (let i = 0; i < 60 && !(A.mac.sonuc); i++) await bekle(250);
    const s = A.mac.sonuc;
    ok(!!s && s.kazanan === A.mac.g.koltuk && s.neden === 'kopma', 'su: rakip maçta kopup dönmeyince kazandın (kopma), ' + (s ? ((A.mac.sonucAn - an) / 1000).toFixed(1) : '?') + ' sn sonra');
    B.mac.sonuc = s;
  };
  kopma.kopma = true;
  const testler = [() => eslesmeTesti(url, 'yaris', cikis), () => eslesmeTesti(url, 'otuz', rovans), () => eslesmeTesti(url, 'su', null, kopma)];
  if (CANLI) { for (const t of testler) await t(); } else await Promise.all(testler.map(t => t()));

  console.log('2–4) Bota düşme, iptal, gelmeyen rakip (aynı anda, ayrı modlarda):');
  await Promise.all([
    (async () => { // 2) tek arayan; önce biri kuyruğa girip sayfasını kapatır
      const w = new WebSocket(url.replace(/^http/, 'ws') + '/eslesme/ws'); await new Promise(r => { w.onopen = r; });
      w.send(JSON.stringify({ t: 'ara', p: AG.PROTOKOL, mod: 'yaris' })); await bekle(500); w.close(); await bekle(500);
      const A = new Istemci(url, 'Tek', 2); A.ara('yaris');
      for (let i = 0; i < 80 && !A.botNeden; i++) await bekle(250);
      const sn = A.botAn ? (A.botAn - A.araAn) / 1000 : null;
      ok(A.botNeden && !A.mac && sn >= 14.5 && sn < 18, 'yaris: gerçek rakip yok → ' + (sn ? sn.toFixed(1) : '?') + ' sn\'de bota düştü (' + A.botNeden + '); sayfası kapanan eşleşmedi');
    })(),
    (async () => { // 3) iptal
      const A = new Istemci(url, 'Vaz', 2), B = new Istemci(url, 'Son', 2);
      A.ara('otuz'); await bekle(1000); A.h.iptal(); await bekle(800);
      B.ara('otuz');
      for (let i = 0; i < 80 && !B.botNeden; i++) await bekle(250);
      ok(!A.mac && !B.mac && !A.botNeden && B.botNeden, 'otuz: Vazgeç → kuyruktan çıktı; sonra arayan onunla eşleşmedi, ' + (B.botAn ? ((B.botAn - B.araAn) / 1000).toFixed(1) : '?') + ' sn\'de bota düştü');
    })(),
    (async () => { // 4) eşleşti, rakip gelmedi
      const A = new Istemci(url, 'Gel', 2); A.ara('su'); await bekle(800);
      const w = new WebSocket(url.replace(/^http/, 'ws') + '/eslesme/ws'); let es = null;
      w.onmessage = e => { const m = JSON.parse(e.data); if (m.t === 'eslesti') es = m; };
      await new Promise(r => { w.onopen = r; }); w.send(JSON.stringify({ t: 'ara', p: AG.PROTOKOL, mod: 'su' }));
      for (let i = 0; i < 80 && !A.botNeden; i++) await bekle(250);
      const sn = A.botAn ? (A.botAn - A.araAn) / 1000 : null;
      ok(!!es && A.botNeden && !A.mac, 'su: eşleşti ama rakip odaya gelmedi → ' + (sn ? sn.toFixed(1) : '?') + ' sn\'de bota düştü (' + A.botNeden + ')');
    })()
  ]);
}

// 5) tırmanma: istemci tools/yaris-canli-test.js'inki (oyunun js/canli.js + js/oda.js kodu, oyuncu yerine bot).
// Tavanlar gerçek oyuncularınkinden (90) farklı: canlıda denenirken gerçek bir oyuncuyla eşleşilmez.
async function tirmanTesti(url) {
  const { Istemci: TI, agsiz: tAgsiz } = require('./yaris-canli-test.js');
  console.log('5) Tırmanma yarışı (kanca 2 + hız 2):');
  const mac = async (ad, tavan, boy, gA, gB, neden) => {
    const ay = { canliTavan: tavan, ozelBoy: boy }, A = new TI(url, 'Ayla', gA, { ayar: ay }), B = new TI(url, 'Berk', gB, { ayar: ay });
    A.sira(); await bekle(1200); B.sira();
    for (let i = 0; i < 60 && !(A.mac && B.mac); i++) await bekle(250);
    const ga = A.mac && A.mac.g, gb = B.mac && B.mac.g;
    ok(!!(ga && gb) && ga.mod === 'tirman' && ga.tohum === gb.tohum && ga.tavan === tavan && gb.tavan === tavan && ga.boy === boy && ga.koltuk === 'kuran' && gb.koltuk === 'misafir', ad + ': eşleşti, aynı tohum, tavan ' + tavan + ' sn, uzunluk ' + boy + ' m');
    if (ga && gb) {
      for (let i = 0; i < (tavan + 40) * 4 && !(A.mac.sonuc && B.mac.sonuc); i++) await bekle(250);
      const s = A.mac.sonuc, ref = tAgsiz(A.mac.tohum, gA, gB, tavan, boy), rk = ref && (ref.kazanan === 'a' ? 'kuran' : ref.kazanan === 'b' ? 'misafir' : 'berabere');
      const y = s && s.d ? ' · ' + ['kuran', 'misafir'].map(k => s.d[k] ? (s.d[k].won ? s.d[k].bitisT.toFixed(1) + ' sn' : s.d[k].m + ' m') : '?').join(' / ') : '';
      ok(!!s && !!B.mac.sonuc && B.mac.sonuc.kazanan === s.kazanan && s.kazanan === rk && s.neden === neden && ref.neden === neden, ad + ': ' + (s ? s.kazanan + '/' + s.neden : 'sonuç gelmedi') + ' (beklenen ' + rk + '/' + neden + ')' + y);
    }
    A.C.tirmanBirak(); B.C.tirmanBirak(); if (ga) ga.menu(); if (gb) gb.menu(); await bekle(500);
  };
  await mac('bitiş', 47, 100, 4, 2, 'tepe');
  await mac('tavan', 31, 3000, 4, 2, 'sure'); // 3000 m: en hızlı bot da 31 sn'de bitiremez (1625 m'lik kolay bir kuyuyu 28,4 sn'de bitirmişti)
  const C1 = new TI(url, 'Cem', 2, { ayar: { canliTavan: 47, ozelBoy: 100 } }), D = new TI(url, 'Dila', 2, { ayar: { canliTavan: 47, ozelBoy: 100 } }), F = new TI(url, 'Fer', 2, { ayar: { canliTavan: 48, ozelBoy: 100 } });
  C1.sira(); await bekle(1500); C1.C.tirmanBirak(); await bekle(1000);
  D.sira(); F.sira(); await bekle(4000);
  ok(!C1.mac && !D.mac && D.C.tirmanDurum() === 'ara', 'sıradan çıkan eşleşmez');
  ok(!D.mac && !F.mac && F.C.tirmanDurum() === 'ara', 'tavanı farklı olan eşleşmez (47 ve 48 sn), ikisi de sırada kalır');
  D.C.tirmanBirak(); F.C.tirmanBirak(); await bekle(300);
}

// 6) Ranked: yerelde iki sahte hesapla tam maç; canlıda yalnız uçlar (v0.99.116). Belgeler ve kimlikler yazdırılmaz.
async function rankedTesti(url, saglik) {
  const { Istemci: TI } = require('./yaris-canli-test.js');
  console.log('6) Tırmanma Ranked:');
  ok(saglik.tirmanRanked === true, '/oda/saglik tirmanRanked: true (göç 002 yapılmış, yeni Worker dağıtılmış)');
  if (saglik.tirmanRanked !== true) return;
  if (CANLI) { // v0.99.116: aynı ağdan iki Ranked araması eşleşmez; tek bilgisayardan tam maç artık kurulamaz. Hesap açılmaz.
    ok((await fetch(url + '/tirman/rank')).status === 401, 'kimliksiz rank okunmaz (401)');
    console.log('  atlandı: tam Ranked maçı (iki istemci aynı ağda olduğu için eşleşmez; yerelde koşar, canlıda iki telefonla ayrı ağdan denenir)'); return;
  }
  const kim = url;
  const hesap = async () => (await (await fetch(kim + '/v1/accounts:signUp?key=' + 'yerel', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"returnSecureToken":true}' })).json()).idToken;
  const oku = async b => (await fetch(url + '/tirman/rank', { headers: { Authorization: 'Bearer ' + b } })).json();
  const ba = await hesap(), bb = await hesap(); ok(!!ba && !!bb, 'iki anonim hesap');
  if (!ba || !bb) return;
  ok((await fetch(url + '/tirman/rank')).status === 401, 'kimliksiz rank okunmaz (401)');
  const r0 = await oku(ba); ok(r0.puan === 0 && r0.mac === 0, 'yeni oyuncu 0 puandan başlar, sezon ' + r0.sezon);
  const N = new TI(url, 'Nur', 2, { ayar: { canliTavan: 49, ozelBoy: 100 } }); N.sira(); // Sıradan'da bekleyen: Ranked oyuncusuna düşmemeli
  const A = new TI(url, 'Ayla', 4, { belge: ba }), B = new TI(url, 'Berk', 1, { belge: bb });
  const es = async () => { A.C.tirmanBirak(); B.C.tirmanBirak(); A.mac = null; B.mac = null; A.sira(true); await bekle(1000); B.sira(true); for (let i = 0; i < 60 && !(A.mac && B.mac); i++) await bekle(250); return !!(A.mac && B.mac && A.mac.g.tohum === B.mac.g.tohum); };
  const rank = async () => { for (let i = 0; i < 480 && !(A.mac.rank && B.mac.rank); i++) await bekle(250); return !!(A.mac.rank && B.mac.rank); };
  ok(await es() && A.mac.g.ranked && A.mac.g.tavan === 90 && A.mac.g.boy === 1625 && !N.mac, 'eşleşti: tavan 90 sn, 1625 m; Sıradan sırasındaki karışmadı');
  if (A.mac && B.mac) {
    ok(await rank() && A.mac.sonuc && A.mac.sonuc.kazanan !== 'berabere', 'maç bitti, iki tarafa rank iletisi geldi (' + (A.mac.sonuc && A.mac.sonuc.neden) + ')');
    const ak = A.mac.sonuc && A.mac.sonuc.kazanan === A.mac.g.koltuk, ra = await oku(ba), rb = await oku(bb);
    ok((ak ? ra : rb).puan === 25 && (ak ? rb : ra).puan === 0 && ra.mac === 1 && rb.mac === 1, 'puan sunucuda: kazanan +25, kaybeden 0 tabanında');
    A.mac.g.menu(); B.mac.g.menu(); await bekle(800);
    ok(await es(), 'ikinci maç eşleşti');
    if (A.mac && B.mac) {
      await bekle(Math.max(0, A.mac.g.baslaAn - Date.now()) + 2000); clearInterval(B.iv); B.mac.g.kanal.gonder({ t: 'terk', tur: B.mac.g.tur });
      ok(await rank(), 'terk: rank iletileri geldi'); const a2 = await oku(ba), b2 = await oku(bb);
      ok(a2.puan === ra.puan + 25 && a2.galibiyet === ra.galibiyet + 1 && b2.yenilgi === rb.yenilgi + 1, 'terk eden yenildi, kalan +25');
      A.mac.g.menu(); B.mac.g.menu();
    }
  }
  clearInterval(A.iv); clearInterval(B.iv); A.C.tirmanBirak(); B.C.tirmanBirak(); N.C.tirmanBirak(); await bekle(300);
}

// 7) gölge kipi: tavan (43) ve uzunluk gerçek oyuncularınkinden farklı, gerçek biriyle eşleşilmez. Koşu geri sayımda üretilir, paketleri kendi anında gider.
async function golgeTesti(url) {
  const { Istemci: TI } = require('./yaris-canli-test.js'), { oyna } = require('./kayit-test.js');
  console.log('7) Gölge kipi (dokunuş kayıtlı tırmanma, Sıradan, hesapsız):');
  const oku = () => fetch(url + '/golge/saglik').then(r => r.json()), once = await oku();
  ok(once.tablo === true && once.acik === true, '/golge/saglik: tablo ve acik true (göç 005 yapılmış, yeni Worker dağıtılmış)');
  if (!once.acik) return;
  const ay = { canliTavan: 43, ozelBoy: 400 }, L = [new TI(url, 'Ayla', 0, { ayar: ay }), new TI(url, 'Berk', 0, { ayar: ay })];
  L.forEach((I, no) => { I.basla = g => {
    const P = oyna(g.tohum, 11 + no * 12, { tavan: g.tavan, boy: g.boy }).P; I.mac = { g, sonuc: null, M: { rakip: { ekle() {} } } }; I.paket = P.length; I.giden = 0; I.son = P[P.length - 1].m.d; clearInterval(I.iv);
    I.iv = setInterval(() => { while (P.length && Date.now() >= g.baslaAn + P[0].sn * 1000 + 40 && g.kanal.gonder(Object.assign({}, P[0].m, { tur: g.tur }))) { P.shift(); I.giden++; } }, 10);
  }; });
  const [A, B] = L; A.sira(); await bekle(1200); B.sira();
  for (let i = 0; i < 60 && !(A.mac && B.mac); i++) await bekle(250);
  ok(!!(A.mac && B.mac) && A.mac.g.tohum === B.mac.g.tohum, 'eşleşti, aynı tohum');
  if (A.mac && B.mac) {
    for (let i = 0; i < 90 * 4 && !(A.mac.sonuc && B.mac.sonuc); i++) await bekle(250);
    ok(!!(A.mac.sonuc && B.mac.sonuc), 'maç bitti: ' + (A.mac.sonuc ? A.mac.sonuc.kazanan + '/' + A.mac.sonuc.neden : 'sonuç gelmedi') + ' · giden paket ' + A.giden + '/' + A.paket + ' ve ' + B.giden + '/' + B.paket + ' · ' + A.son.m + ' m ve ' + B.son.m + ' m');
    let s = await oku(); for (let i = 0; i < 60 && s.taraf < once.taraf + 2; i++) { await bekle(500); s = await oku(); }
    const fark = {}; for (const k in s.sonuc) fark[k] = s.sonuc[k] - (once.sonuc[k] || 0);
    ok(fark.tuttu >= 2 && !fark.tutmadi && !fark['motor-farkli'] && !fark.oynatilamadi, 'sayaç farkı ' + JSON.stringify(fark) + ' (beklenen: tuttu 2; o sırada gerçek maç da bittiyse fazlası onundur)');
  }
  L.forEach(I => { clearInterval(I.iv); I.C.tirmanBirak(); if (I.mac) I.mac.g.menu(); }); await bekle(500);
}

// Tarayıcıda elle denemek için rakip: node -e "require('./tools/canli-uctan.js').rakip('http://localhost:8767', 'otuz')"
module.exports = { Istemci, rakip: (url, mod, guc) => { const R = new Istemci(url, 'Deniz', guc == null ? 2 : guc); R.ara(mod || 'yaris'); return R; } };
if (require.main === module) (async () => {
  let url, kapat = () => {}, saglik = null;
  if (CANLI) {
    url = require('../js/online.js').AYAR.url;
    const sg = await fetch(url + '/oda/saglik').then(r => r.json()).catch(e => ({ hata: String(e) }));
    console.log('Canlı Worker: ' + url + ' · /oda/saglik ' + JSON.stringify(sg)); saglik = sg;
    if (!sg.eslesme) { console.log('Worker\'da genel eşleşme yok (dağıtılmadı).'); process.exit(1); }
  } else {
    const k = S.kur({ ag: { gecikme: 0, titreme: 0, kayip: 0 } });
    await new Promise(r => k.sunucu.listen(0, '127.0.0.1', r));
    url = 'http://127.0.0.1:' + k.sunucu.address().port; kapat = () => k.sunucu.close();
    console.log('Yerel sunucu: ' + url);
  }
  if (GOLGE) {
    await golgeTesti(url);
  } else if (RANKED) {
    await rankedTesti(url, saglik || await fetch(url + '/oda/saglik').then(r => r.json()));
  } else if (TIRMAN) {
    await tirmanTesti(url);
  } else await calistir(url);
  kapat();
  if (!TIRMAN && !RANKED && !GOLGE) try { require('child_process').execFileSync(process.execPath, [__filename, 'tirman'].concat(CANLI ? ['canli'] : []), { stdio: 'inherit' }); } catch (e) { hata++; }
  console.log(hata ? hata + ' HATA' : 'Tamam: hata yok');
  process.exit(hata ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
