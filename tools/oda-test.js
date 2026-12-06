/* Hoook · arkadaş odası testleri (Görev 5a).
   1) Ortak kural (js/kapisma-ag.js): bot-bot maçlarında ağ kararı yerel Mac.karar ile aynı sonucu verir; özetler seyrek ve
      gecikmeli gelse de (paket 0,5 sn, gecikme 0–1,5 sn) kazanan değişmez; olanaksız özetler reddedilir; kod alfabesi.
   2) Oda çekirdeği (sunucu/src/oda-cekirdek.js): kur, katıl, mod, başlat, akış, sonuç, rövanş, kopma, süreler.
   Kullanım: node tools/oda-test.js [maç sayısı=4] */
'use strict';
const K = require('../js/kapisma.js');
const AG = require('../js/kapisma-ag.js');
const N = +process.argv[2] || 4;
let hata = 0;
const ok = (k, m) => { if (!k) { hata++; console.log('  HATA: ' + m); } };

// ---------- 1 · kurallar ----------
for (const mod of AG.MODLAR) for (const k of Object.keys(AG.SINIR[mod])) if (k !== 'kural' && k !== 'bol') ok(AG.SINIR[mod][k] === K.AYAR[mod][k], 'SINIR.' + mod + '.' + k + ' kapisma.js AYAR ile aynı değil');
ok(AG.SINIR.otuz.bol === K.OTUZ.bol, 'SINIR.otuz.bol kapisma.js OTUZ.bol ile aynı değil');
ok(AG.SINIR.otuz.kural === 'puan' && K.OTUZ.acik === true, '30 Saniye puan kuralı varsayılan olmalı (v0.99.55)');
for (const d of [{ maxVy: 1900, m: 300 }, { maxVy: 0, m: 0 }, { maxVy: 2133, m: 391 }]) ok(AG.otuzPuan(d) === K.otuzPuan(d), 'otuzPuan iki dosyada aynı değil');
ok(AG.odaKural(2, 2) === 'puan' && AG.odaKural(1, 2) === 'hiz' && AG.odaKural(2, 1) === 'hiz' && AG.odaKural(1, 1) === 'hiz', 'odaKural');
ok(!/[AEIOU01]/.test(AG.ALFABE) && AG.ALFABE.length === 29, 'alfabe ünlüsüz ve 29 karakter olmalı');
ok(AG.kodTemiz('k7qf') === 'K7QF' && AG.kodTemiz('https://x/hoook/?oda=b2cd&x=1') === 'B2CD' && AG.kodTemiz('a-b c1d0f') === 'BCDF', 'kodTemiz');
ok(AG.kodGecerli('K7QF') && !AG.kodGecerli('KAQF') && !AG.kodGecerli('K7Q'), 'kodGecerli');

// Bir maçı adım adım koştur; her taraftan 0,5 sn'de bir özet, rastgele gecikmeyle "sunucuya" varır. Sunucu yalnız elindekiyle karar verir.
function agMac(mod, tohum, gA, gB, gecikme, kural) {
  const kad = Math.min(gA, gB);
  const m = new K.Mac({ mod, tohum, rakip: new K.BotKaynagi(gB, tohum ^ 0x5bd1), oyuncuBot: new K.Bot(gA, tohum ^ 0x9e37), suKademe: kad });
  const r = K.rng(tohum ^ 0x77);
  const yol = []; // [varış sn, taraf, özet]
  let son = { a: null, b: null }, agSonuc = null, sonPaket = -1, adim = 0;
  const bitti = { a: false, b: false };
  while (!agSonuc && adim++ < 120 * 400) {
    // yerel karar zaten verildiyse iki taraf da kendi "sonuna" dek koşmayı sürdürür (ağda öbürünü beklemez)
    if (!bitti.a && m.oyuncuBot && m.oy.s.status === 'play') m.oyuncuBot.adim(m.oy.s);
    if (!bitti.a) m.oy.adim();
    if (!bitti.b) m.rakip.adim();
    m.t += 1 / 120;
    const da = AG.ozet(m.oy.durum()), db = AG.ozet(m.rakip.durum());
    const sa = AG.sonMu(mod, da), sb = AG.sonMu(mod, db);
    const paket = Math.floor(m.t / 0.5);
    const gonder = (taraf, d) => yol.push([m.t + gecikme * r(), taraf, d]);
    if (paket !== sonPaket || (sa && !bitti.a) || (sb && !bitti.b)) { sonPaket = paket; if (!bitti.a) gonder('a', da); if (!bitti.b) gonder('b', db); }
    if (sa) bitti.a = true; if (sb) bitti.b = true;
    yol.sort((x, y) => x[0] - y[0]);
    while (yol.length && yol[0][0] <= m.t) { const [, t, d] = yol.shift(); if (!son[t] || d.T >= son[t].T) son[t] = d; }
    agSonuc = AG.agKarar(mod, son.a, son.b, kural);
    if (bitti.a && bitti.b && !yol.length && !agSonuc) agSonuc = AG.zorlaKarar(mod, son.a, son.b, kural);
  }
  return { ag: agSonuc && agSonuc.kazanan, agNeden: agSonuc && agSonuc.neden };
}
function yerelMac(mod, tohum, gA, gB) {
  const m = new K.Mac({ mod, tohum, rakip: new K.BotKaynagi(gB, tohum ^ 0x5bd1), oyuncuBot: new K.Bot(gA, tohum ^ 0x9e37), suKademe: Math.min(gA, gB) });
  const s = m.kostur();
  return { yerel: { oy: 'a', rakip: 'b', berabere: 'berabere' }[s.kazanan], yerelNeden: s.neden };
}
let say = 0, ayni = 0;
// 30 Saniye iki kuralla (v0.99.55): puan (yerel OTUZ.acik) ve hız (eski istemcili oda; yerel OTUZ.acik false)
for (const [mod, kural] of [['yaris'], ['otuz', 'puan'], ['otuz', 'hiz'], ['su']]) {
  if (kural) K.OTUZ.acik = kural === 'puan';
  for (let i = 0; i < N; i++) {
    const tohum = K.HAVUZ[mod][i % K.HAVUZ[mod].length] ^ (i * 7919);
    const gA = i % 5, gB = (i * 3 + 1) % 5;
    const y = yerelMac(mod, tohum >>> 0, gA, gB);
    for (const gec of [0, 0.2, 1.5]) {
      const s = Object.assign(agMac(mod, tohum >>> 0, gA, gB, gec, kural), y); say++;
      if (s.yerel === s.ag && s.yerelNeden === s.agNeden) ayni++;
      else ok(false, mod + (kural ? '/' + kural : '') + ' tohum ' + tohum + ' güç ' + gA + '-' + gB + ' gecikme ' + gec + ': yerel ' + s.yerel + '/' + s.yerelNeden + ' ağ ' + s.ag + '/' + s.agNeden);
    }
  }
}
K.OTUZ.acik = true;
console.log('Kural: ' + ayni + '/' + say + ' maçta ağ kararı yerel kararla aynı (gecikme 0 / 0,2 / 1,5 sn)');

// olanaksız özetler
const iyi = { T: 20, m: 200, maxVy: 900, won: false, bitisT: null, sondu: false, sonduT: null };
ok(AG.makul('yaris', iyi, { T: 19.5, m: 195, maxVy: 900 }, 20.4) === null, 'makul özet reddedildi');
ok(AG.makul('yaris', Object.assign({}, iyi, { T: 30 }), null, 20) === 'zaman', 'saatten önde sim');
ok(AG.makul('yaris', Object.assign({}, iyi, { won: true, bitisT: 5, T: 5 }), null, 6) === 'tepe', '5 sn tepe');
ok(AG.makul('otuz', Object.assign({}, iyi, { maxVy: 9500 }), null, 21) === 'hiz', 'olanaksız hız');
ok(AG.makul('yaris', iyi, { T: 19, m: 0, maxVy: 0 }, 21) === 'tirmanis', '1 sn\'de 200 m');
// gerçek maçlar hiç reddedilmemeli (en güçlü botlar dahil)
for (const mod of AG.MODLAR) {
  let red = 0;
  for (let i = 0; i < 6; i++) {
    const m = new K.Mac({ mod, tohum: (K.HAVUZ[mod][i] ^ i) >>> 0, rakip: new K.BotKaynagi(4, i), oyuncuBot: new K.Bot(i % 2 ? 4 : 3, i + 9), suKademe: 4 });
    let o = null, sp = -1;
    while (!m.bitti) { m.adim(); const d = AG.ozet(m.oy.durum()), p = Math.floor(d.T * 2); if (p !== sp) { sp = p; if (AG.makul(mod, d, o, d.T)) red++; o = d; } }
  }
  ok(!red, mod + ': gerçek maçta ' + red + ' özet reddedildi');
}
ok(AG.makul('yaris', Object.assign({}, iyi, { sondu: true, sonduT: 10 }), null, 21) === 'su', 'Yarış\'ta sönme');

module.exports = { ok, hataSay: () => hata };
if (require.main === module) {
  let cekirdek = null;
  try { cekirdek = require('./oda-cekirdek-test.js'); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; }
  const p = cekirdek ? cekirdek.calistir(ok) : Promise.resolve();
  Promise.resolve(p).then(() => { console.log(hata ? hata + ' HATA' : 'Tamam: hata yok'); process.exit(hata ? 1 : 0); });
}
