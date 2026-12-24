// Paketteki ikinci kayıt kopyası (js/paket.js → kopyaKur; docs/magaza/paket.md §5). Sahte WebView, sahte @capacitor/preferences; ağ yok.
//   node tools/paket-kopya-test.js
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const kaynak = fs.readFileSync(path.join(__dirname, '..', 'js', 'paket.js'), 'utf8');
let n = 0, hata = 0; const ok = (k, m) => { n++; if (!k) { hata++; console.log('  HATA ' + m); } };
const bekle = () => new Promise(r => setTimeout(r, 5));
const kayit = (b, ek) => { const best = {}; for (let i = 1; i <= b; i++) best[i] = { done: true }; return JSON.stringify(Object.assign({ best }, ek)); };
// t: { L: localStorage, K: Preferences deposu } açılışlar arasında yaşar. ac() oyunu bir kez açar.
function ac(t, o = {}) {
  let simdi = 1000; const zam = [], olay = {}, L = t.L;
  const D = { get: a => o.oku ? o.oku(a) : Promise.resolve({ value: a.key in t.K ? t.K[a.key] : null }), set: a => { if (o.yazma) return Promise.reject(new Error('yazılmadı')); t.K[a.key] = a.value; t.yazim = (t.yazim || 0) + 1; return Promise.resolve(); }, remove: a => { if (o.silme) return Promise.reject(new Error('silinmedi')); delete t.K[a.key]; return Promise.resolve(); } };
  const W = { yenilendi: 0, kilit: null, URL, URLSearchParams, Promise, Date: { now: () => simdi }, setTimeout: (f, ms) => { zam.push([simdi + ms, f]); }, setInterval: f => { W.tik = f; }, navigator: {}, addEventListener() {},
    localStorage: { getItem: k => (k in L ? L[k] : null), setItem: (k, v) => { if (o.dolu) throw new Error('dolu'); L[k] = String(v); }, removeItem: k => { delete L[k]; } }, sessionStorage: { getItem: () => null, setItem() {} },
    document: { documentElement: { style: {} }, visibilityState: 'visible', addEventListener: (a, f) => { olay[a] = f; } },
    location: { origin: 'https://hoook.localhost', pathname: '/', reload: () => { W.yenilendi++; } },
    KuyuGame: { kayitKilit: k => { W.kilit = k; } }, Capacitor: { isNativePlatform: () => o.web !== true, getPlatform: () => 'android', Plugins: o.eklentisiz ? {} : { Preferences: D, App: { addListener: (a, f) => { olay[a] = f; } } } } };
  W.window = W; vm.createContext(W); vm.runInContext(kaynak, W);
  W.ileri = ms => { simdi += ms; zam.filter(z => z[0] <= simdi).forEach(z => { z[0] = Infinity; z[1](); }); };
  W.gizli = () => W.document.documentElement.style.visibility === 'hidden'; W.olay = olay; return W;
}
const yeni = () => ({ L: {}, K: {} }), AD = 'hoook.kopya', IS = 'hoook.paket.kopya';
const kopyaliKur = async (b, ek) => { const t = yeni(); t.L['kuyu.v2'] = kayit(b, ek); const W = ac(t); await bekle(); W.tik(); await bekle(); return t; };

(async () => {
  let t, W;
  // ilk açılış: kopya yok, ekran hemen görünür, sonra kopya yazılır
  t = yeni(); W = ac(t); ok(W.gizli() && W.KuyuPaket.kopya.durum === 'yok', 'ilk açılışta kopya beklenirken ekran gizli'); await bekle(); ok(!W.gizli() && !W.yenilendi, 'kopya yoksa oyun olağan açılır');
  t.L['kuyu.v2'] = kayit(1); W.tik(); await bekle(); ok(JSON.parse(t.K[AD]).s === kayit(1) && t.L[IS], 'kayıt kopyalanır, işaret konur');
  const y = t.yazim; W.tik(); await bekle(); ok(t.yazim === y, 'değişmeyen kayıt yeniden yazılmaz');
  t.L['kuyu.v2'] = kayit(2); W.olay.pause(); await bekle(); ok(JSON.parse(t.K[AD]).s === kayit(2), 'arka plana geçince yazılır');
  t.L['kuyu.olcum.kapali'] = '1'; W.document.visibilityState = 'hidden'; W.olay.visibilitychange(); await bekle(); ok(/olcum\.kapali/.test(JSON.parse(t.K[AD]).e), 'istatistik tercihi de kopyada');
  // olağan ikinci açılış
  W = ac(t); await bekle(); ok(W.KuyuPaket.kopya.durum === 'var' && !W.gizli() && !W.yenilendi, 'işaretli kayıtta bekleme ve yenileme yok');
  // depo bütünüyle silindi → geri gelir
  t = await kopyaliKur(20, { cuzdan: { ates: 90 } }); t.L['kuyu.dil'] = 'tr'; t.L['kuyu.olcum.kapali'] = '1'; t.L['kuyu.oturum'] = '{"yenile":"gizli-belge"}'; t.L['hoook.hesap'] = '{"uid":"u"}'; W = ac(t); W.tik(); await bekle();
  ok(!/gizli-belge|hoook\.hesap/.test(JSON.stringify(t.K)), 'oturum ve hesap bilgisi kopyaya girmez');
  const asil = t.L['kuyu.v2']; t.L = {}; W = ac(t); await bekle();
  ok(W.yenilendi === 1 && t.L['kuyu.v2'] === asil && t.L['kuyu.dil'] === 'tr' && t.L['kuyu.olcum.kapali'] === '1' && W.kilit === true, 'depo silinince kayıt, dil ve istatistik tercihi geri gelir, bir kez yenilenir');
  W = ac(t); await bekle(); ok(!W.yenilendi && W.KuyuPaket.kopya.durum === 'var', 'geri geldikten sonra yenileme döngüsü yok');
  // oyun yanıt gelmeden boş kayıt yazdıysa
  t = await kopyaliKur(20); t.L = {}; W = ac(t); t.L['kuyu.v2'] = kayit(0); await bekle(); ok(W.yenilendi === 1 && t.L['kuyu.v2'] === kayit(20), 'oyunun açılışta yazdığı boş kayıt geri gelmeyi engellemez');
  // çıkış ya da silme: işaret durur, kayıt yoktur → kopya silinir, geri gelmez
  t = await kopyaliKur(20); delete t.L['kuyu.v2']; W = ac(t); await bekle(); ok(W.KuyuPaket.kopya.durum === 'silindi' && !(AD in t.K) && !t.L['kuyu.v2'] && !W.yenilendi && !t.L[IS], 'bilerek silinen kayıt geri gelmez, kopyası da silinir');
  t = await kopyaliKur(20); W = ac(t); delete t.L['kuyu.v2']; W.tik(); await bekle(); ok(!(AD in t.K), 'oyun açıkken silinen kaydın kopyası da silinir');
  t = await kopyaliKur(20); delete t.L['kuyu.v2']; W = ac(t, { silme: true }); await bekle(); ok(t.L[IS] && !t.L['kuyu.v2'], 'kopya silinemezse işaret kalır'); W = ac(t); await bekle(); ok(!(AD in t.K), 'sonraki açılışta silinir');
  // bozuk asıl, bozuk kopya
  t = await kopyaliKur(20); t.L['kuyu.v2'] = '{"best":{"1"'; W = ac(t); await bekle(); ok(W.KuyuPaket.kopya.durum === 'bozuk' && t.L['kuyu.v2'] === kayit(20) && W.yenilendi === 1, 'okunamayan asıl kayıt kopyadan onarılır');
  for (const [ad, f] of [['yarım', s => s.slice(0, 40)], ['özeti tutmayan', s => s.replace('"v":1', '"v":1').replace('done', 'dona')], ['başka sürüm', s => s.replace('"v":1', '"v":9')], ['kayıt olmayan', () => '{"v":1,"h":"x","e":"{}","s":"[]"}']]) { t = await kopyaliKur(20); t.L = {}; t.K[AD] = f(t.K[AD]); W = ac(t); await bekle(); ok(!W.yenilendi && !t.L['kuyu.v2'] && !W.gizli(), ad + ' kopya kullanılmaz'); }
  // iki kopya farklı: asıl kazanır
  t = await kopyaliKur(20); t.L['kuyu.v2'] = kayit(5, { cuzdan: { harcanan: 10 } }); W = ac(t); await bekle(); W.tik(); await bekle(); ok(!W.yenilendi && JSON.parse(t.K[AD]).s === t.L['kuyu.v2'], 'işaretli asıl kayıt kopyadan geride olsa da kazanır (yedek kodu, hesaptan gelen kayıt)');
  t = await kopyaliKur(20); t.L = { 'kuyu.v2': kayit(8) }; W = ac(t); await bekle(); ok(!W.yenilendi && t.L['kuyu.v2'] === kayit(8), 'işaretsiz ama ilerlemiş kayıt ezilmez');
  // geç yanıt ve okunamayan kopya: iyi kopyanın üstüne yazılmaz, sonraki açılışta gelir
  let coz; t = await kopyaliKur(20); const K0 = t.K[AD]; t.L = {}; W = ac(t, { oku: () => new Promise(r => { coz = r; }) }); W.ileri(1500); ok(!W.gizli(), 'kopya gelmese de ekran 1,5 saniyede açılır'); W.ileri(1); t.L['kuyu.v2'] = kayit(1); coz({ value: K0 }); await bekle(); W.tik(); await bekle();
  ok(!W.yenilendi && t.K[AD] === K0, 'geç gelen kopya oyunu bölmez, üstüne de yazılmaz'); W = ac(t); await bekle(); ok(W.yenilendi === 1 && t.L['kuyu.v2'] === kayit(20), 'sonraki açılışta geri gelir');
  t = await kopyaliKur(20); t.L = {}; W = ac(t, { oku: () => Promise.reject(new Error('okunmadı')) }); await bekle(); t.L['kuyu.v2'] = kayit(1); W.tik(); await bekle(); ok(!W.gizli() && JSON.parse(t.K[AD]).s === kayit(20), 'okunamayan kopyanın üstüne yazılmaz');
  // sınır, dolu depo, yazma hatası
  t = await kopyaliKur(20); W = ac(t); t.L['kuyu.v2'] = kayit(21, { x: 'a'.repeat(W.KuyuPaket.kopya.UST) }); W.tik(); await bekle(); ok(JSON.parse(t.K[AD]).s === kayit(20), 'sınırı aşan kayıt kopyalanmaz, son kopya kalır');
  t = await kopyaliKur(20); t.L = {}; W = ac(t, { dolu: true }); await bekle(); ok(!W.yenilendi && !W.gizli() && W.kilit === false, 'depo yazılamıyorsa yenileme döngüsü yok');
  t = await kopyaliKur(20); W = ac(t, { yazma: true }); t.L['kuyu.v2'] = kayit(21); W.tik(); await bekle(); W = ac(t); W.tik(); await bekle(); ok(JSON.parse(t.K[AD]).s === kayit(21), 'yazılamayan kopya sonra yeniden denenir');
  // web ve eklentisiz paket: hiçbir şey yapmaz
  t = yeni(); W = ac(t, { web: true }); ok(!W.KuyuPaket.kopya && !W.tik && !W.gizli(), 'web\'de hiç çalışmaz'); W = ac(t, { eklentisiz: true }); ok(!W.KuyuPaket.kopya && !W.gizli(), 'eklenti yoksa oyun olağan açılır');
  console.log(hata ? `${hata} hata / ${n} denetim` : `Tamam: paketteki kayıt kopyası, ${n} denetim`); process.exit(hata ? 1 : 0);
})().catch(e => { console.log('HATA', e); process.exit(1); });
