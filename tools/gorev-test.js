// Görev ve başarım mantığı testi: node tools/gorev-test.js
const G = require('../js/gorevler.js');
let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('HATA:', m); } };
// aynı gün aynı görevler, farklı türler, kademeler sırayla
const a = G.pick('2026-11-10'), b = G.pick('2026-11-10'), c = G.pick('2026-11-11');
ok(JSON.stringify(a) === JSON.stringify(b), 'aynı gün aynı görev');
ok(new Set(a.map(m => m.k)).size === 3, 'üç farklı tür');
ok(a.map(m => m.tier).join() === '0,1,2', 'kolay/orta/zor');
console.log('10 Kasım:', a.map(G.missionText).join(' | '));
console.log('11 Kasım:', c.map(G.missionText).join(' | '));
// 30 gün boyunca tür dağılımı
const cnt = {};
for (let d = 1; d <= 60; d++) { const k = new Date(Date.UTC(2026, 10, d)).toISOString().slice(0, 10); G.pick(k).forEach(m => cnt[m.k] = (cnt[m.k] || 0) + 1); }
console.log('60 günde tür sayısı:', JSON.stringify(cnt));
// eski kayıt: toplamlar bölüm ateşböceklerinden başlar
const save = { best: { 1: { ff: 3, done: true, perfect: true }, 2: { ff: 2, done: true } }, endless: { score: 900, meters: 620, combo: 14 }, stats: { maxSpeed: 47 }, streak: { max: 4 } };
G.ensure(save);
ok(save.totals.ff === 5 && save.totals.maxCombo === 14 && save.totals.maxMeters === 620, 'eski kayıttan başlatma');
// her türden ilerleme: bütün türleri zorla
save.missions = { date: 'X', list: Object.keys(G.MISSIONS).map(k => ({ k, tier: 0, target: G.MISSIONS[k].t[0], prog: 0, done: false, claimed: false })) };
let r = G.record(save, { mode: 'level', won: true, ff: 3, boosts: 1, maxCombo: 4, speed: 20.7, perfect: true }, 'X');
const p = k => save.missions.list.find(m => m.k === k);
ok(p('ff').prog === 3 && p('bolum').prog === 1 && p('kusursuz').prog === 1 && p('metre').prog === 0 && p('gunluk').prog === 0, 'bölüm koşusu ilerlemesi');
ok(p('kusursuz').done && p('bolum').done && r.missions.length === 2, 'kusursuz ve bölüm görevi tamam (v0.62: bölümler uzun, kolay hedef 1)');
ok(Number.isInteger(p('hizMs').prog), 'hız ilerlemesi tam sayı');
ok(r.ach.length === 4, 'eski kayıtla 4 başarım açılır');
console.log('ilk koşuda açılan başarımlar:', r.ach.map(x => x.ad + ' ' + x.kademe).join(', '));
r = G.record(save, { mode: 'daily', ff: 5, boosts: 4, maxCombo: 7, meters: 460, speed: 30 }, 'X');
ok(!p('gunluk').done, 'v0.99.12: Günlük görevi deneme sayısıyla değil yıldızla (yıldızsız koşu saymaz)');
r = G.record(save, { mode: 'daily', ff: 0, boosts: 0, maxCombo: 0, meters: 500, speed: 10, yildiz: 1 }, 'X');
ok(p('metre').done && p('gunluk').done && p('akis').done && p('hiz').done && p('ff').done && p('hizMs').done, 'günlük koşu görevleri (Günlük Kuyu\'yu bitir: 1 yıldız)');
ok(p('bolum').prog === 1, 'günlük koşu bölüm saymaz');
ok(save.totals.maxMeters === 620 && save.totals.ff === 13, 'toplamlar');
// ödül alma bir kez
const i = save.missions.list.indexOf(p('ff'));
ok(G.claim(save, i) === 5 && G.claim(save, i) === 0, 'ödül bir kez alınır (5 ateşböceği)');
const j = save.missions.list.indexOf(p('hiz'));
ok(G.claim(save, j, 2) === 10, 'video ile ikiye katlanır');
ok(!p('serit').done && G.claim(save, save.missions.list.indexOf(p('serit'))) === 0, 'bitmemiş görev alınmaz');
// kazanılmış kademe eşik yükselse de geri alınmaz
const es = { best: {}, ach: { ates: 2 }, totals: { ff: 120, boosts: 0, maxCombo: 0, maxMeters: 0, missions: 0, runs: 0 } };
ok(G.achList(es).find(a => a.id === 'ates').tier === 2 && G.newAch(es).length === 0, 'eski kademe korunur');
// başarım bir kez bildirilir
ok(G.newAch(save).length === 0, 'başarım tekrar bildirilmez');
// gün değişince yeni görevler
G.daily(save, '2026-11-12'); ok(save.missions.date === '2026-11-12' && save.missions.list.every(m => !m.done), 'yeni gün sıfırlanır');
// v0.99.13: Günlük ve Haftalık kilitliyken onlara bağlı görevler aynı zorlukta Hikâye görevine döner; açılınca değişmez
{
  let gun = null; for (let d = 1; d <= 60 && !gun; d++) { const k = new Date(Date.UTC(2026, 11, d)).toISOString().slice(0, 10); if (G.pick(k).some(m => m.k === 'gunluk' || m.k === 'metre')) gun = k; }
  let kap = true; G.kilit(() => kap);
  const s1 = {}, l1 = G.daily(s1, gun);
  ok(!l1.some(m => m.k === 'gunluk' || m.k === 'metre') && l1.map(m => m.tier).join() === '0,1,2', 'kilitliyken yarışma görevi gelmez, zorluk sırası aynı');
  ok(new Set(l1.map(m => m.k)).size === 3, 'yerine gelen görev listede yinelenmez');
  kap = false; const s2 = {}; ok(G.daily(s2, gun).some(m => m.k === 'gunluk' || m.k === 'metre'), 'açık oyuncuda görevler aynı');
  G.kilit(null);
}
console.log(bad ? bad + ' hata' : 'Tamam: görevler ve başarımlar, kilitli görev süzgeci');
process.exit(bad ? 1 : 0);
