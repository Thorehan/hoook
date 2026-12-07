/* Hoook · oda çekirdeği testleri (sunucu/src/oda-cekirdek.js; tools/oda-test.js çağırır). Sahte saatle, ağsız. */
'use strict';
const { OdaCekirdek, ODA_SURE, BEKLE_KOPMA, ROVANS_MS, BASLA_MS } = require('../sunucu/src/oda-cekirdek.js');
const AG = require('../js/kapisma-ag.js');

function calistir(ok) {
  let t = 1e12;
  const yeni = mod => { const o = new OdaCekirdek(); const token = o.kur('K7QF', mod || 'yaris', t); return { o, token }; };
  const ilet = (c, kime, tur) => c.giden.filter(g => (g[0] === kime || g[0] === 'hepsi') && (!tur || g[1].t === tur)).map(g => g[1]);
  const mer = (ek) => Object.assign({ t: 'merhaba', p: AG.PROTOKOL, ad: 'Ali', enY: 40 }, ek || {});
  const d = (T, ek) => Object.assign({ T, m: Math.round(T * 8), maxVy: 800, won: false, bitisT: null, sondu: false, sonduT: null }, ek || {});
  const nab = (o, tm) => { o.mesaj('kuran', { t: 'ping' }, tm); o.mesaj('misafir', { t: 'ping' }, tm); }; // iki taraf da canlı (gerçekte 0,5 sn'de bir ileti)
  const ikiKisi = (mod, pA, pB) => { // pA / pB: koltukların protokolü (verilmezse AG.PROTOKOL)
    const r = yeni(mod);
    const a = r.o.baglan(mer({ token: r.token, p: pA || AG.PROTOKOL }), t), b = r.o.baglan(mer({ ad: 'Veli', enY: 12, p: pB || AG.PROTOKOL }), t);
    return Object.assign(r, { a, b, mtoken: ilet(b, 'misafir', 'hos')[0].token });
  };

  // kurma, katılma, dolu, sürüm
  let r = ikiKisi();
  ok(r.a.koltuk === 'kuran' && r.b.koltuk === 'misafir', 'koltuklar');
  ok(ilet(r.b, 'kuran', 'oda')[0].misafir.ad === 'Veli', 'kuran misafiri görür');
  ok(r.o.baglan(mer({ ad: 'Can' }), t).hata === 'dolu', 'üçüncü kişi: dolu');
  ok(r.o.baglan(mer({ p: 99 }), t).hata === 'surum', 'protokol farkı: surum');
  ok(AG.PROTOKOL_DESTEK.includes(1) && AG.PROTOKOL_DESTEK.includes(AG.PROTOKOL), 'sunucu protokol 1 ve güncel protokolü kabul eder');
  { const r1 = ikiKisi('otuz', 1, 1); ok(r1.a.koltuk === 'kuran' && r1.b.koltuk === 'misafir', 'protokol 1 istemcileri odaya girer (eski istemci)'); }
  ok(new OdaCekirdek(null).baglan(mer(), t).hata === 'yok', 'odasız nesne: yok');
  ok(r.o.baglan(mer({ ad: 'sik', enY: 12, token: r.mtoken }), t).koltuk === 'misafir' && r.o.D.k.misafir.ad === 'Tırmanıcı', 'ad süzgeci ve jetonla yeniden bağlanma');
  // mod: yalnız kuran
  ok(!r.o.mesaj('misafir', { t: 'mod', mod: 'su' }, t).giden.length && r.o.D.mod === 'yaris', 'misafir modu değiştiremez');
  r.o.mesaj('kuran', { t: 'mod', mod: 'otuz' }, t); ok(r.o.D.mod === 'otuz', 'kuran modu değiştirir');
  // başlat: yalnız kuran; iki tarafa aynı tohum ve zayıfın bölümü
  ok(!r.o.mesaj('misafir', { t: 'basla' }, t).giden.length, 'misafir başlatamaz');
  let c = r.o.mesaj('kuran', { t: 'basla' }, t), bs = ilet(c, 'kuran', 'basla')[0];
  ok(bs && bs.mod === 'otuz' && bs.enY === 12 && bs.baslaAn === t + BASLA_MS && ilet(c, 'misafir', 'basla')[0].tohum === bs.tohum, 'başlat iletisi');
  ok(r.o.D.kapanis === null, 'maçta oda süresi işlemez');

  // Yarış: tepe; öbürünün zamanı yetişince karar; konum öbürüne gider
  r = ikiKisi('yaris'); r.o.mesaj('kuran', { t: 'basla' }, t); const t0 = t + BASLA_MS;
  nab(r.o, t0 + 10000); c = r.o.mesaj('kuran', { t: 'k', tur: 1, o: [[1, 2, 3, null, null, 0]], d: d(10) }, t0 + 10000);
  ok(ilet(c, 'misafir', 'k')[0].o.length === 1 && !ilet(c, 'kuran', 'k').length, 'konum yalnız rakibe');
  nab(r.o, t0 + 20000); r.o.mesaj('misafir', { t: 'k', tur: 1, d: d(20) }, t0 + 20000);
  nab(r.o, t0 + 30000); c = r.o.mesaj('kuran', { t: 'k', tur: 1, d: d(30, { won: true, bitisT: 29.5, m: 500 }) }, t0 + 30000);
  ok(!ilet(c, 'kuran', 'sonuc').length, 'rakip 29,5 sn\'ye yetişmeden karar yok');
  c = r.o.mesaj('misafir', { t: 'k', tur: 1, d: d(29.6) }, t0 + 30100);
  let so = ilet(c, 'misafir', 'sonuc')[0];
  ok(so && so.kazanan === 'kuran' && so.neden === 'tepe' && r.o.D.durum === 'sonuc', 'Yarış tepe kararı');
  ok(r.o.D.kapanis === t0 + 30100 + ODA_SURE, 'sonuçtan sonra 10 dk sayılır');
  // rövanş: tek taraf → bildirim; 15 sn düşer; ikisi → yeni tur
  c = r.o.mesaj('misafir', { t: 'rovans' }, t0 + 31000);
  ok(ilet(c, 'kuran', 'rovans')[0].misafir === true, 'rövanş isteği öbürüne');
  r.o.zaman(t0 + 31000 + ROVANS_MS + 1); ok(r.o.D.rovans === null, 'rövanş 15 sn sonra düşer');
  r.o.mesaj('misafir', { t: 'rovans' }, t0 + 50000); c = r.o.mesaj('kuran', { t: 'rovans' }, t0 + 51000);
  ok(ilet(c, 'hepsi', 'basla')[0].tur === 2 && r.o.D.durum === 'mac', 'iki taraflı rövanş yeni tur');
  // eski turun iletisi sayılmaz
  r.o.mesaj('kuran', { t: 'k', tur: 1, d: d(30, { won: true, bitisT: 29.5 }) }, t0 + 60000); ok(!r.o.D.mac.d.kuran, 'eski tur iletisi yok sayılır');

  // olanaksız özet: gönderen kaybeder
  r = ikiKisi('yaris'); r.o.mesaj('kuran', { t: 'basla' }, t);
  c = r.o.mesaj('misafir', { t: 'k', tur: 1, d: d(5, { won: true, bitisT: 5, m: 500 }) }, t + BASLA_MS + 6000);
  so = ilet(c, 'kuran', 'sonuc')[0]; ok(so && so.kazanan === 'kuran' && so.neden === 'gecersiz', 'olanaksız tepe reddedilir');

  // maçta kopma: 5 sn → rakip kazanır; 5 sn içinde dönerse sürer
  r = ikiKisi('su'); r.o.mesaj('kuran', { t: 'basla' }, t); let tm = t + BASLA_MS + 10000;
  nab(r.o, tm); r.o.mesaj('kuran', { t: 'k', tur: 1, d: d(10) }, tm); r.o.mesaj('misafir', { t: 'k', tur: 1, d: d(10) }, tm);
  c = r.o.kop('misafir', tm); ok(ilet(c, 'kuran', 'kopuk')[0].kim === 'misafir', 'kopuk bildirimi');
  r.o.mesaj('kuran', { t: 'k', tur: 1, d: d(13) }, tm + 3000);
  c = r.o.baglan(mer({ token: r.mtoken }), tm + 3000);
  ok(ilet(c, 'kuran', 'geri').length && ilet(c, 'misafir', 'basla')[0].geri, 'dönen tarafa maç yeniden gönderilir');
  r.o.mesaj('misafir', { t: 'k', tur: 1, d: d(13) }, tm + 3100);
  ok(!ilet(r.o.zaman(tm + 6000), 'kuran', 'sonuc').length, 'dönünce maç sürer');
  r.o.mesaj('kuran', { t: 'k', tur: 1, d: d(14) }, tm + 4000);
  ok(r.o.D.durum === 'mac', '5 sn dolmadan karar yok');
  c = r.o.zaman(tm + 3100 + AG.KOPMA_MS + 10); // misafirden 5 sn haber yok
  so = ilet(c, 'kuran', 'sonuc')[0]; ok(so && so.kazanan === 'kuran' && so.neden === 'kopma', 'sessiz taraf 5 sn sonra kaybeder');
  // terk
  r = ikiKisi('otuz'); r.o.mesaj('kuran', { t: 'basla' }, t);
  c = r.o.mesaj('kuran', { t: 'terk', tur: 1 }, t + BASLA_MS + 4000); so = ilet(c, 'misafir', 'sonuc')[0];
  ok(so && so.kazanan === 'misafir' && so.neden === 'terk', 'maçtan çıkan yenilir');
  // otuz (v0.99.55, protokol 2): kural maç başında koltukların protokolünden; aynı özetler iki kuralda farklı kazanan verir
  // kuran: 95 m/sn, 300 m → puan 195; misafir: 105 m/sn, 150 m → puan 155. Hız kuralında misafir, puan kuralında kuran kazanır.
  const otuzMac = (pA, pB, eskiDurum) => {
    const q = ikiKisi('otuz', pA, pB), cb = q.o.mesaj('kuran', { t: 'basla' }, t), bs = ilet(cb, 'misafir', 'basla')[0], tq = t + BASLA_MS;
    if (eskiDurum) delete q.o.D.mac.kural; // protokol 2 öncesi kaydedilmiş maç durumu (Worker güncellenirken süren maç)
    nab(q.o, tq + 30100); q.o.mesaj('kuran', { t: 'k', tur: 1, d: d(30, { maxVy: 1900, m: 300 }) }, tq + 30100);
    const cs = q.o.mesaj('misafir', { t: 'k', tur: 1, d: d(30, { maxVy: 2100, m: 150 }) }, tq + 30300);
    return { r: q, kural: bs && bs.kural, so: ilet(cs, 'kuran', 'sonuc')[0] };
  };
  let om = otuzMac(1, AG.PROTOKOL);
  ok(om.kural === 'hiz' && om.so && om.so.kazanan === 'misafir' && om.so.neden === 'hiz', '30 Saniye: bir oyuncu protokol 1 → hız kuralı');
  om = otuzMac(AG.PROTOKOL, 1);
  ok(om.kural === 'hiz' && om.so && om.so.kazanan === 'misafir' && om.so.neden === 'hiz', '30 Saniye: kuran protokol 1 → hız kuralı');
  om = otuzMac(1, 1);
  ok(om.kural === 'hiz' && om.so && om.so.kazanan === 'misafir' && om.so.neden === 'hiz', '30 Saniye: iki eski istemci → hız kuralı');
  om = otuzMac(AG.PROTOKOL, AG.PROTOKOL, true);
  ok(om.so && om.so.kazanan === 'misafir' && om.so.neden === 'hiz', '30 Saniye: kuralı yazılmamış eski maç durumu → hız kuralı');
  om = otuzMac(AG.PROTOKOL, AG.PROTOKOL);
  ok(om.kural === 'puan' && om.so && om.so.kazanan === 'kuran' && om.so.neden === 'puan', '30 Saniye: iki oyuncu protokol 2 → puan kuralı');
  r = om.r; tm = t + BASLA_MS;
  r.o.mesaj('misafir', { t: 'rovans' }, tm + 30500); r.o.mesaj('kuran', { t: 'rovans' }, tm + 30600);
  ok(r.o.D.mac && r.o.D.mac.kural === 'puan', 'rövanşta kural yeniden yazılır');
  // protokol 2 (makarasız istemci) ile 3 karşılaşınca kural yine puan
  om = otuzMac(2, 3); ok(om.kural === 'puan' && om.so && om.so.neden === 'puan', '30 Saniye: protokol 2 ve 3 → puan kuralı');
  // makara (v0.99.57, protokol 3): iki taraf 3 ise basla.makara true, değilse false; rövanşta yeniden yazılır; dönen tarafa da gider
  const mkBasla = (pA, pB, mod) => { const q = ikiKisi(mod || 'yaris', pA, pB), cb = q.o.mesaj('kuran', { t: 'basla' }, t); return { q, k: ilet(cb, 'kuran', 'basla')[0], m: ilet(cb, 'misafir', 'basla')[0] }; };
  let mb = mkBasla(3, 3); ok(mb.k.makara === true && mb.m.makara === true, 'makara: iki oyuncu protokol 3 → makara');
  mb = mkBasla(3, 2); ok(mb.k.makara === false && mb.m.makara === false, 'makara: biri protokol 2 → makarasız');
  mb = mkBasla(1, 3, 'otuz'); ok(mb.k.makara === false && mb.k.kural === 'hiz', 'makara: biri protokol 1 → makarasız, hız kuralı');
  mb = mkBasla(3, 3, 'otuz'); ok(mb.k.makara === true && mb.k.kural === 'puan', 'makara: 30 Saniye protokol 3 → makara ve puan');
  { const q = mb.q, tq = t + BASLA_MS; nab(q.o, tq + 30100); q.o.mesaj('kuran', { t: 'k', tur: 1, d: d(30, { maxVy: 1900, m: 300 }) }, tq + 30100); q.o.mesaj('misafir', { t: 'k', tur: 1, d: d(30, { maxVy: 2100, m: 150 }) }, tq + 30300);
    q.o.mesaj('misafir', { t: 'rovans' }, tq + 30500); const cr = q.o.mesaj('kuran', { t: 'rovans' }, tq + 30600);
    ok(ilet(cr, 'kuran', 'basla')[0].makara === true && q.o.D.mac.makara === true, 'makara: rövanşta yeniden yazılır');
    q.o.kop('misafir', tq + 31000); const cg = q.o.baglan(mer({ token: q.mtoken, ad: 'Veli', enY: 12, p: 3 }), tq + 32000);
    ok(ilet(cg, 'misafir', 'basla')[0].makara === true, 'makara: dönen tarafa maçla birlikte gider'); }
  r = otuzMac(AG.PROTOKOL, AG.PROTOKOL).r;
  // odaya dön
  c = r.o.mesaj('kuran', { t: 'odaya' }, tm + 31000); ok(r.o.D.durum === 'bekle' && ilet(c, 'misafir', 'odaya')[0].kim === 'kuran', 'odaya dön');
  // maç sınırı: ikisi de sessiz kalsa bile oda takılmaz
  r = ikiKisi('yaris'); r.o.mesaj('kuran', { t: 'basla' }, t);
  c = r.o.zaman(r.o.D.mac.sinir + 1); ok(r.o.D.durum === 'sonuc', 'maç süre sınırında zorla karar');

  // bekleme odası: 10 dk; kopma 30 sn; misafir ayrılır; kuran çıkar
  r = yeni(); r.o.baglan(mer({ token: r.token }), t);
  ok(r.o.alarm() === t + ODA_SURE, 'oda 10 dk sonra');
  c = r.o.zaman(t + ODA_SURE); ok(ilet(c, 'kuran', 'hata')[0].kod === 'kapandi' && !r.o.var(), 'arkadaş gelmezse 10 dk sonra kapanır');
  ok(r.o.baglan(mer({ token: r.token }), t + ODA_SURE + 1).hata === 'kapandi', 'kapanan odaya bağlanılmaz');
  r = ikiKisi(); r.o.kop('misafir', t);
  c = r.o.zaman(t + BEKLE_KOPMA); ok(r.o.D.k.misafir === null && ilet(c, 'kuran', 'ayrildi').length, 'bekleme odasında 30 sn dönmeyen misafir çıkar');
  r = ikiKisi(); c = r.o.mesaj('misafir', { t: 'ayril' }, t); ok(r.o.D.k.misafir === null && c.kapat.includes('misafir'), 'misafir ayrılır');
  r = ikiKisi(); c = r.o.mesaj('kuran', { t: 'ayril' }, t);
  ok(ilet(c, 'misafir', 'hata')[0].kod === 'kuran-cikti' && !r.o.var(), 'kuran çıkınca oda kapanır');
  r = ikiKisi(); r.o.kop('kuran', t); c = r.o.zaman(t + BEKLE_KOPMA);
  ok(ilet(c, 'misafir', 'hata')[0].kod === 'kuran-cikti', 'kuran 30 sn dönmezse oda kapanır');
  r = ikiKisi(); ok(r.o.mesaj('kuran', { t: 'ping', c: 5 }, t).giden[0][1].t === 'pong', 'ping');
  console.log('Oda çekirdeği: denendi');
}
module.exports = { calistir };
