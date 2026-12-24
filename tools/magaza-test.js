// Sezon kartı hakkının istemci yarısı (Görev 78): js/magaza.js. Ağ yok; sahte oturum ve yanıtlar. node tools/magaza-test.js
'use strict';
const fs = require('fs'), path = require('path');
const P = require('../js/pass.js'), M = require('../js/magaza.js'), E = require('../js/ekonomi.js');
let n = 0, hata = 0; const ok = (c, m) => { n++; if (!c) { hata++; console.log('  HATA ' + m); } };
const T0 = Date.UTC(2027, 0, 10, 9), GUN = 864e5;
const depo = () => { const d = {}; return { d, getItem: k => (k in d ? d[k] : null), setItem: (k, v) => { d[k] = String(v); }, removeItem: k => { delete d[k]; } }; };
const hak = (ek) => Object.assign({ aktif: true, durum: 'aktif', bitis: T0 + 20 * GUN, magaza: 'google', yenilenir: true, simdi: T0 }, ek);
function yer(acik, uid) {
  const D = depo(), y = { t: T0, D, istek: [], hesap: 0, yazilan: [], ot: uid ? { uid, belge: 'b.' + uid, bitis: T0 + 1e9 } : null, yanit: async () => ({ kod: 200, veri: hak() }), online: true, save: { pass: null } };
  P.hakKur({ acik, depo: D, saat: () => y.t }); E.ensure(y.save);
  const O = { acik: () => y.online, oturum: async () => { if (!y.ot) { y.hesap++; y.ot = { uid: 'yeni', belge: 'b.yeni', bitis: T0 + 1e9 }; } if (!y.ot.bitis) y.ot = Object.assign({}, y.ot, { belge: 'b2.' + y.ot.uid, bitis: T0 + 1e9 }); return y.ot; },
    ic: { oturumOku: () => y.ot, oturumYaz: o => { y.ot = o; }, adres: a => 'yerel' + a, getir: async (u, s) => { y.istek.push([s.method, u, s.headers.Authorization]); return y.yanit(y.istek.length); } } };
  y.M = M.olustur({ P, O, saat: () => y.t, yaz: (v, k) => { y.yazilan.push(k); return P.hakYaz(v, k); } });
  return y;
}
(async () => {
  // anahtar kapalı: istek, hesap ve depo yok
  let y = yer(false, 'a'); ok(await y.M.basla() === false && await y.M.sor() === false && !y.istek.length && !y.hesap && !Object.keys(y.D.d).length, 'anahtar kapalı: hiçbir istek ve kayıt yok');
  // oturum yok, bitmiş ya da online kapalı: sorulmaz, hesap açılmaz
  y = yer(true, null); ok(await y.M.basla() === false && !y.istek.length && !y.hesap, 'oturum yoksa sorulmaz, hesap açılmaz');
  y = yer(true, 'a'); y.ot.bitti = 1; ok(await y.M.basla() === false && !y.istek.length, 'bitmiş oturumla sorulmaz');
  y = yer(true, 'a'); y.online = false; ok(await y.M.basla() === false && !y.istek.length, 'online kapalıyken sorulmaz');
  // hak gelir; tazeyken yeniden sorulmaz
  y = yer(true, 'a'); ok(await y.M.basla() === true && P.hakHal().acik && y.istek.length === 1 && y.istek[0].join(' ') === 'GET yerel/abone/durum Bearer b.a', 'açılışta sorulur, hak açılır ' + JSON.stringify(y.istek));
  y.t += 3600e3; await y.M.sor(); ok(y.istek.length === 1, 'taze hak yeniden sorulmaz'); y.t += 12 * 3600e3; await y.M.sor(); ok(y.istek.length === 2, '12 saatten eski hak yeniden sorulur');
  // hata yanıtları: sessiz, son hak durur, art arda sorulmaz
  for (const kod of [404, 503, 429, 500, 'ag']) {
    y = yer(true, 'a'); await y.M.basla(); y.t += 13 * 3600e3; const once = y.D.getItem('hoook.hak'); y.yanit = async () => { if (kod === 'ag') throw new Error('ağ'); return { kod, veri: { hata: 'yakinda' } }; };
    ok(await y.M.sor() === false && P.hakHal().acik && JSON.parse(y.D.getItem('hoook.hak')).sunucu === JSON.parse(once).sunucu, kod + ': son bilinen hak durur'); await y.M.sor(); ok(y.istek.length === 2, kod + ': hemen yeniden sorulmaz');
    y.t += M.ARA; await y.M.sor(); ok(y.istek.length === 3, kod + ': yarım saat sonra yeniden');
    y = yer(true, 'a'); y.yanit = async () => { if (kod === 'ag') throw new Error('ağ'); return { kod, veri: {} }; }; ok(await y.M.basla() === false && !P.hakHal().acik && !y.D.getItem('hoook.hak'), kod + ': hak yokken kilitli kalır');
  }
  // 401: belge bir kez yenilenir
  y = yer(true, 'a'); y.yanit = async i => i === 1 ? { kod: 401, veri: {} } : { kod: 200, veri: hak() }; ok(await y.M.basla() && y.istek.length === 2 && y.istek[1][2] === 'Bearer b2.a', '401: belge yenilenip bir kez daha');
  y = yer(true, 'a'); y.yanit = async () => ({ kod: 401, veri: {} }); ok(await y.M.basla() === false && y.istek.length === 2, 'süren 401: iki istekten sonra durur');
  // hesap değişti: eski oyuncunun hakkı silinir; yanıt beklerken değişirse yazılmaz
  y = yer(true, 'a'); await y.M.basla(); y.ot = { uid: 'b', belge: 'b.b', bitis: T0 + 1e9 }; y.t += M.ARA; y.yanit = async () => ({ kod: 503, veri: {} }); await y.M.basla(); ok(!P.hakHal().acik && !y.D.getItem('hoook.hak'), 'hesap değişince önceki hak silinir');
  y = yer(true, 'a'); y.yanit = async () => { y.ot = { uid: 'b', belge: 'b.b', bitis: T0 + 1e9 }; return { kod: 200, veri: hak() }; }; ok(await y.M.basla() === false && !y.yazilan.length && !P.hakHal().acik, 'yanıt beklenirken hesap değişti: hak yazılmaz');
  y = yer(true, 'a'); const iki = await Promise.all([y.M.basla(), y.M.sor(), y.M.sor()]); ok(y.istek.length === 1 && iki.every(Boolean), 'aynı anda tek istek');
  // "Hepsini al" ücretli hazır ödülleri de alır
  y = yer(true, 'a'); P.kayit(y.save, '2027-01').pp = 150 * 3; ok(P.hepsiniAl(y.save, '2027-01', '2027-01-10').every(r => r.serit === 'u'), 'hak yokken yalnız ücretsiz şerit');
  await y.M.basla(); const L = P.hepsiniAl(y.save, '2027-01', '2027-01-10'); ok(L.length === 3 && L.every(r => r.serit === 'p') && P.durum(y.save, '2027-01').hazir === 0, 'hak gelince geçilen basamakların ücretli ödülleri');
  // sayfa: yükleme sırası ve kancalar
  const oku = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), h = oku('index.html'), s = f => h.indexOf('js/' + f + '.js?'); ok(s('pass') > 0 && s('magaza') > s('screens') && s('magaza') > s('hesap'), 'magaza.js pass, hesap ve screens\'ten sonra');
  ok(/passHak: function \(y, uid\) \{ if \(!PASS \|\| !PASS\.hakYaz\(y, uid\)\) return false; passKayit\(\); persist\(\)/.test(oku('js/game.js')), 'hak yazılınca pAcik kaydedilir');
  P.hakKur({ acik: false });
  console.log(hata ? hata + ' HATA' : 'Tamam: sezon kartı hakkı, istemci, ' + n + ' denetim'); process.exit(hata ? 1 : 0);
})();
