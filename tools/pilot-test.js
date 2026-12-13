// İlk bölge pilotu testi (v0.99.92, Görev 26; docs/pilot-bolge1.md): pilot kapalıyken üretici bugünkü gibi; açıkken 1–18 pilot
// tarifinden (geometri sınırları, ulaşılabilirlik, su, soru kalıpları); grup etiketi; ölçüm ayrımı (grupsuz cihaz hiçbir şey
// biriktirmez, gruplu cihaz 'kuyu.olay.p' kuyruğuna, genel ve grup kuyruğuna dokunulmaz); skor gönderimi kapalı.
// Ağ yok (online kapalı ayar). node tools/pilot-test.js
delete process.env.PILOT;
let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('HATA:', m); } };
const kasa = {};
global.localStorage = { getItem: k => (k in kasa ? kasa[k] : null), setItem: (k, v) => { kasa[k] = String(v); }, removeItem: k => { delete kasa[k]; } };
const P = require('../js/pilot.js');
const G = require('../js/gen.js');
const E = require('../js/engine.js');
const O = require('../js/online.js');
O.AYAR.url = ''; O.AYAR.firebase = '';
localStorage.setItem('kuyu.online', JSON.stringify({ url: 'http://localhost:1', firebase: 'yok', olcum: true }));

// ---- kapalı: bugünkü tarifler ----
ok(!P.acik() && !O.pilotAcik(), 'PILOT ortam değişkeni yokken pilot kapalı');
const once = [];
for (let n = 1; n <= 18; n++) once.push(JSON.stringify(G.createKisa(n)));
ok(!JSON.parse(once[0]).pilot && JSON.parse(once[0]).name === 'İlk Halka', 'kapalıyken 1. bölüm bugünkü tarif');

// ---- açık: 1–18 pilot (v0.99.94), 19 bugünkü ----
P.ACIK = true;
for (let n = 1; n <= 18; n++) {
  const d = G.createKisa(n), t = P.tarif(n);
  if (!t) { ok(JSON.stringify(d) === once[n - 1], n + '. bölüm pilotta bugünkü tarifle aynı'); continue; }
  ok(d.pilot && d.kisa === n && d.name === t.ad && d.hint === t.ipucu && d.bag === t.bag, n + '. bölüm pilot tarifinden (ad, ipucu, soru bağı)');
  ok(JSON.stringify(G.createKisa(n)) === JSON.stringify(d), n + '. bölüm iki kurulumda aynı (kendi tohumu)');
  ok((n <= 3 ? !d.water : d.water > 0 && d.water <= 70), n + '. bölüm suyu: 1–3 yok, 4–6 yükselen, en çok 70 (' + d.water + ')');
  ok(d.yazilar.length <= 3, n + '. bölümde en çok 3 yazı');
  const halka = d.rings.map(r => ({ x: r[0], y: r[1], t: r[2] }));
  ok(halka.every(r => r.x >= 40 && r.x <= 320 && r.y > 0 && r.y < d.H), n + '. bölüm halkaları kuyunun içinde');
  let yakin = 0;
  for (let i = 0; i < halka.length; i++) for (let j = i + 1; j < halka.length; j++) if (Math.hypot(halka[i].x - halka[j].x, halka[i].y - halka[j].y) < 60) yakin++;
  ok(yakin === 0, n + '. bölümde iç içe halka yok (60 birimden yakın çift ' + yakin + ')');
  let onceki = { x: d.start[0], y: d.start[1] }, uzak = 0;
  d.route.forEach(st => { const r = { x: st[1], y: st[2] }; if (Math.hypot(r.x - onceki.x, r.y - onceki.y + 24) > 262) uzak++; onceki = { x: r.x, y: r.y + 24 }; });
  ok(uzak === 0, n + '. bölüm ana yolunun her adımı asılı yerden menzilde (' + uzak + ' uzak)');
  const s = E.createSim(d);
  ok(n <= 3 ? s.water == null || !d.water : s.water != null, n + '. bölüm motorda su ' + (n <= 3 ? 'yok' : 'var'));
}
ok(G.createKisa(3).rings.some(r => r[2] === 'hiz'), '3. bölümde hız halkası (vay anı ≤ 3)');
ok(G.createKisa(6).tamHalka.length >= 1 && G.createKisa(6).not === 1, '6. bölümde TAM kalıbı ve bekçi notu');
ok(G.createKisa(5).kisaRoute && G.createKisa(5).par < G.createKisa(5).route.length + 1, '5. bölümde kısa yol ve kısaltılmış Kusursuz');
ok(P.KAPI.bolum === 18 && P.KAPI.yildiz > 0 && P.KAPI.yildiz <= 51, 'yıldız kapısı 18. bölümde, 1–17 içinde');
ok(P.yenilikSonra(1).no === 2 && P.yenilikSonra(17).no === 18, 'sıradaki yenilik');

// ---- grup etiketi ----
ok(P.grup('d1') === 'd1p' && P.grup('abcdefgh') === 'abcdefgp' && P.grup('abcdefg') === 'abcdefgp' && P.grup(null) === null, 'grup + p, en çok 8 harf');
ok(['d1', 'abcdefgh', 'x'].every(g => /^[a-z0-9]{1,8}$/.test(P.grup(g))), 'pilot grubu sunucu biçimine uyar');

// ---- ölçüm: grupsuz pilot cihazı hiçbir şey biriktirmez ----
O.olay('acilis', 0); O.olay('b_ilk', 1, 12); O.denemeOlay('d_basla', 1);
ok(!localStorage.getItem('kuyu.olay') && !localStorage.getItem('kuyu.olay.p') && !localStorage.getItem('kuyu.olay.d'), 'grupsuz cihaz pilotta olay biriktirmez');

// ---- gruplu cihaz: pilot olayları ayrı kuyrukta, grubun hunisi ayrı alanda ----
O.denemeKur('?deneme=d1');
O.denemeOturum(); O.olay('b_ilk', 2, 10); O.denemeBolum(2); O.denemeBolum(2); O.denemeGecti(2);
const pq = JSON.parse(localStorage.getItem('kuyu.olay.p') || '{}'), dd = JSON.parse(localStorage.getItem('kuyu.deneme'));
ok(pq['b_ilk:2'] && pq['b_ilk:2'][0] === 1 && pq['d_basla:2'][0] === 2 && pq['d_ilkgec:2'][1] === 2 && pq['d_oturum:1'], 'gruplu cihazın pilot olayları kuyu.olay.p kuyruğunda');
ok(!localStorage.getItem('kuyu.olay') && !localStorage.getItem('kuyu.olay.d'), 'pilotta genel ve grup kuyruğuna yazılmaz');
ok(dd.n === 0 && (dd.bas || []).length === 0 && dd.p && dd.p.n === 1 && dd.p.bas.indexOf(2) >= 0, 'pilot oturumu ve hunisi grubun sayısına girmez (d.p)');
ok(O.denemeSoru(30) === null, 'pilotta soru kartı yok');
let red = false; O.gonder({}, 'gunluk', 'a', 1, 1).then(() => {}, () => { red = true; });

// ---- pilot kapanınca: grubun kendi kuyruğu, pilot kuyruğu durur ----
P.ACIK = false;
O.olay('b_ilk', 3, 10);
ok(JSON.parse(localStorage.getItem('kuyu.olay.d') || '{}')['b_ilk:3'] && JSON.parse(localStorage.getItem('kuyu.olay.p'))['b_ilk:2'], 'pilotsuz sayfada olaylar grubun kuyruğuna; pilot kuyruğu gönderilene kadar kalır');
O.olcumIzin(false);
ok(!localStorage.getItem('kuyu.olay.p'), 'istatistik kapatılınca pilot kuyruğu da silinir');
O.olcumIzin(true);

setTimeout(() => {
  ok(red, 'pilotta skor gönderimi reddedilir');
  console.log(bad ? `pilot testi: ${bad} hata` : 'pilot testi: hata yok');
  process.exit(bad ? 1 : 0);
}, 20);
