// Sezon kartı satın alma (Görev 84): js/magaza.js köprüsü ve kuyruğu, js/magaza-ekran.js hâlleri. Ağ ve gerçek mağaza yok. node tools/magaza-ekran-test.js
'use strict';
const fs = require('fs'), path = require('path');
const P = require('../js/pass.js'), M = require('../js/magaza.js'), X = require('../js/magaza-ekran.js');
let n = 0, hata = 0; const ok = (c, m) => { n++; if (!c) { hata++; console.log('  HATA ' + m); } };
const T0 = Date.UTC(2027, 0, 10, 9), GUN = 864e5, oku = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const depo = () => { const d = {}; return { d, getItem: k => (k in d ? d[k] : null), setItem: (k, v) => { d[k] = String(v); }, removeItem: k => { delete d[k]; } }; };
const hak = ek => Object.assign({ aktif: true, durum: 'aktif', bitis: T0 + 20 * GUN, magaza: 'google', yenilenir: true, simdi: T0 }, ek);
function yer(o) {
  o = Object.assign({ acik: true, uid: 'a' }, o); const D = depo(), y = { t: T0, D, istek: [], hesap: 0, bitir: [], olay: [], magazada: [], ot: o.uid ? { uid: o.uid, belge: 'b', bitis: T0 + 1e9 } : null, yanit: async () => ({ kod: 200, veri: hak() }), al: async () => ({ tur: 'tamam', belge: 'B1', islem: 'i1' }), fiyat: async () => ' ₺99,99 ' };
  P.hakKur({ acik: o.acik, depo: D, saat: () => y.t });
  const O = { acik: () => true, oturum: async () => { if (!y.ot) { y.hesap++; y.ot = { uid: 'yeni', belge: 'b', bitis: T0 + 1e9 }; } return y.ot; },
    ic: { oturumOku: () => y.ot, oturumYaz: x => { y.ot = x; }, adres: a => a, getir: async (u, s) => { y.istek.push(s.method + ' ' + u + (s.body ? ' ' + s.body : '')); return y.yanit(u, s); } } };
  y.M = M.olustur({ P, O, acik: o.acik, depo: D, saat: () => y.t, fiyatSure: 30, degisti: x => y.olay.push(x), yaz: (v, k) => P.hakYaz(v, k) });
  y.kopru = { magaza: 'google', fiyat: () => y.fiyat(), al: () => y.al(), geriYukle: async () => y.magazada, bekleyen: async () => (y.acikta || []), bitir: async i => { y.bitir.push(i); } };
  y.kuruldu = y.M.kopruKur(o.kopru === null ? null : y.kopru); y.kuy = () => JSON.parse(D.getItem(M.KUYRUK) || '[]'); y.dogrula = () => y.istek.filter(x => /dogrula/.test(x)).length;
  return y;
}
const bol = async (ad, f) => { try { await f(); } catch (e) { ok(false, ad + ': ' + (e.stack || e)); } };
(async () => {
  await bol('kapalı', async () => {
    const y = yer({ acik: false }); y.D.d[M.KUYRUK] = JSON.stringify([{ magaza: 'google', belge: 'x' }]); await y.M.basla(); await y.M.on(); await y.M.fiyatAl(); await y.M.al(); await y.M.geriYukle();
    ok(!y.kuruldu && !y.istek.length && !y.hesap && Object.keys(y.D.d).length === 1, 'anahtar kapalı: köprü kurulmaz, istek ve kayıt yok');
  });
  await bol('satın alma', async () => {
    let y = yer(); ok(await y.M.al() === null && !y.dogrula(), 'fiyat gelmeden satın alınamaz'); ok(await y.M.fiyatAl() === '₺99,99' && y.M.hal().fiyat === 'var', 'fiyat mağazanın yazısı');
    ok(await y.M.al() === 'acik' && P.hakHal().acik && y.bitir.join() === 'i1' && !y.kuy().length && y.olay.pop() === 'acik', 'tamam: hak açılır, işlem biter, kuyruk boşalır'); ok(await y.M.al() === null && y.dogrula() === 1, 'kart açıkken ikinci alım başlamaz');
    y = yer({ uid: null }); await y.M.fiyatAl(); ok(!y.hesap, 'fiyat için hesap açılmaz'); ok(await y.M.al() === 'acik' && y.hesap === 1, 'oturumsuz misafir: hesap satın alınca açılır');
    y = yer(); await y.M.fiyatAl(); let birak; y.al = () => new Promise(r => { birak = r; }); const s = y.M.al(); await 0; ok(await y.M.al() === null && y.M.hal().is === 'magaza', 'mağaza açıkken ikinci dokunuş kapalı'); await 0; birak({ tur: 'vazgecti' }); ok(await s === null && !y.M.hal().is && !y.M.hal().ileti && !y.dogrula(), 'vazgeçti: sessiz');
    y.al = async () => { throw new Error('x'); }; await y.M.al(); ok(y.M.hal().ileti === 'magaza', 'mağaza hatası yazılır'); y.al = async () => ({ tur: 'bekliyor' }); ok(await y.M.al() === 'bekliyor' && y.M.hal().ileti === 'bekliyor' && !P.hakHal().acik, 'ödeme onayı bekliyor: hak yok');
    y = yer(); await y.M.fiyatAl(); y.al = async () => ({ tur: 'zaten' }); y.magazada = [{ belge: 'B9', islem: 'i9' }]; ok(await y.M.al() === 'acik' && y.bitir.join() === 'i9', 'zaten abone: geri yüklenir');
  });
  await bol('fiyat', async () => { for (const f of [async () => { throw new Error('x'); }, async () => '', async () => null, () => new Promise(() => {})]) { const y = yer(); y.fiyat = f; ok(await y.M.fiyatAl() === null && y.M.hal().fiyat === 'hata', 'fiyat gelmezse uydurulmaz'); y.fiyat = async () => '$2.99'; ok(await y.M.fiyatAl() === '$2.99', 'yeniden dene'); } });
  await bol('kuyruk', async () => {
    let y = yer(); await y.M.fiyatAl(); y.yanit = async () => { throw new Error('ağ'); }; ok(await y.M.al() === 'sonra' && y.kuy().length === 1 && y.M.hal().ileti === 'sonra' && !y.bitir.length, 'sunucuya ulaşılamadı: belge kuyrukta, işlem bitmez');
    ok(await y.M.al() === null && y.dogrula() === 1, 'doğrulanmamış alım varken yeniden satın alınmaz'); await y.M.on(); ok(y.dogrula() === 1, 'öne dönünce hemen değil'); y.t += M.TEKRAR; await y.M.on(); ok(y.dogrula() === 2, 'bir dakika sonra yeniden');
    y.istek = []; y.yanit = async () => ({ kod: 200, veri: hak() }); ok(await y.M.basla() === true && P.hakHal().acik && !y.kuy().length && y.bitir.join() === 'i1' && !y.istek.some(x => /GET/.test(x)), 'açılışta tamamlanır');
    for (const [kod, son, kalir, biter] of [[202, 'bekliyor', 1, 0], [503, 'sonra', 1, 0], [429, 'sonra', 1, 0], [401, 'sonra', 1, 0], [422, 'red', 0, 0], [409, 'cokCihaz', 0, 1]]) { y = yer(); await y.M.fiyatAl(); y.yanit = async () => ({ kod, veri: {} }); const r = await y.M.al(); ok(r === son && y.kuy().length === kalir && y.bitir.length === biter && y.M.hal().ileti === son && !P.hakHal().acik, kod + ': ' + r + ' ' + y.kuy().length + ' ' + y.bitir.length); }
    y = yer(); y.acikta = [{ belge: 'GEC', islem: 'g' }]; await y.M.basla(); ok(P.hakHal().acik && y.bitir.join() === 'g', 'mağazada açık kalan alım açılışta tamamlanır');
    y = yer(); y.D.d[M.KUYRUK] = '{bozuk'; await y.M.basla(); y.D.d[M.KUYRUK] = JSON.stringify([null, 5, { magaza: 'steam', belge: 'x' }, { magaza: 'google' }]); await y.M.basla(); ok(!y.dogrula(), 'bozuk kuyruk yok sayılır');
    y = yer(); await y.M.fiyatAl(); y.D.setItem = () => { throw new Error('dolu'); }; y.D.getItem = () => { throw new Error('kapalı'); }; ok(await y.M.al() === 'acik' && y.bitir.length === 1, 'depo yokken de satın alma tamamlanır');
    y = yer(); await y.M.fiyatAl(); y.yanit = async () => { y.ot = { uid: 'b', belge: 'b', bitis: T0 + 1e9 }; return { kod: 200, veri: hak() }; }; ok(await y.M.al() === 'sonra' && y.kuy().length === 1 && !P.hakHal().acik, 'yanıt beklenirken hesap değişti: hak yazılmaz, belge kalır');
  });
  await bol('geri yükleme', async () => {
    let y = yer(); ok(await y.M.geriYukle() === null && y.M.hal().ileti === 'geriYok' && !y.dogrula(), 'mağazada abonelik yok'); y.M.iletiSil(); ok(!y.M.hal().ileti, 'eski uyarı silinir');
    y.magazada = [{ belge: 'E', islem: 'e' }, { belge: 'Y', islem: 'y' }]; y.yanit = async (u, s) => (/"E"/.test(s.body) ? { kod: 422, veri: {} } : { kod: 200, veri: hak() }); ok(await y.M.geriYukle() === 'acik' && y.bitir.join() === 'y', 'birden çok belge: açan kazanır');
    y = yer(); y.magazada = [{ belge: 'E', islem: 'e' }]; y.yanit = async () => ({ kod: 200, veri: hak({ aktif: false, durum: 'bitti', bitis: T0 - GUN, yenilenir: false }) }); await y.M.geriYukle(); ok(y.M.hal().ileti === 'geriYok', 'bitmiş abonelik: kart yok');
    y = yer(); y.kopru.geriYukle = async () => { throw new Error('x'); }; await y.M.geriYukle(); ok(y.M.hal().ileti === 'magaza', 'mağaza yanıtsız');
  });
  await bol('yönetim ve silme', async () => {
    let y = yer(); ok(y.M.silUyari() === null && y.M.yonet() === null, 'abonelik yok'); P.hakYaz(hak(), 'a'); ok(y.M.silUyari().kendi && /play\.google\.com.*season_pass/.test(y.M.yonet()), 'kendi mağazası');
    P.hakYaz(hak({ magaza: 'apple' }), 'a'); ok(y.M.silUyari().kendi === false && y.M.yonet() === null, 'öbür mağazanın adresi verilmez'); P.hakYaz(hak({ durum: 'iptal', yenilenir: false }), 'a'); ok(y.M.silUyari() === null, 'iptal edilmiş abonelikte ücret uyarısı yok');
  });
  await bol('görünüm', async () => {
    const h = o => Object.assign({ acik: false, durum: 'yok', neden: 'yok' }, o), m = o => Object.assign({ magaza: 'google', fiyat: 'var', fiyatYazi: 'F', is: null, ileti: null }, o), g = (a, b, o) => X.gorunum(h(a), m(b), Object.assign({ satis: true, kendi: true }, o));
    let v = g(); ok(v.fiyat === 'F' && v.dugme.is === 'al' && v.kosul && v.bag.join() === 'geri,kosul,gizlilik', 'satış: fiyat, yenilenme, üç bağlantı');
    ok(g({}, {}, { on: true }).hal === 'on' && !g({}, {}, { on: true }).dugme, 'ön sezonda satış yok'); ok(!g({}, {}, { satis: false }).dugme, 'koşullar sayfası yokken gerçek satış açılmaz'); v = g({}, { magaza: null }, { web: true }); ok(v.hal === 'web' && !v.dugme && !v.bag.length, 'web: satın alma yok');
    ok(g({}, { fiyat: 'aliniyor' }).dugme.kilit && !g({}, { fiyat: 'hata' }).fiyat && g({}, { fiyat: 'hata' }).dugme.is === 'fiyat', 'fiyat yolda / yok'); for (const i of ['magaza', 'dogrula', 'geri']) ok(g({}, { is: i }).dugme.kilit, i + ': düğme kilitli');
    ok(!g({}, { ileti: 'bekliyor' }).dugme && g({}, { ileti: 'sonra' }).dugme.is === 'yeniden', 'bekleyen alımda ikinci kez satış yok');
    for (const d of [{ acik: true, durum: 'aktif' }, { acik: true, durum: 'ek', bitis: 1 }, { acik: true, durum: 'iptal', bitis: 1 }, { durum: 'askida', neden: 'bitti' }, { durum: 'aktif', neden: 'baglan' }]) ok(!(g(d).dugme || {}).is || g(d).dugme.is !== 'al', d.durum + ': satış düğmesi yok');
    ok(g({ durum: 'iade', neden: 'bitti' }).dugme.is === 'al' && g({ durum: 'bitti', neden: 'bitti' }).dugme.is === 'al', 'bitti ve iade: yeniden alınabilir');
    // mağaza adı: öbür mağazanınki hiçbir hâlde yazılmaz
    const D = [{}, { acik: true, durum: 'aktif' }, { acik: true, durum: 'ek', bitis: 1 }, { acik: true, durum: 'iptal', bitis: 1 }, { durum: 'askida', neden: 'bitti' }, { durum: 'iade', neden: 'bitti' }];
    for (const mag of ['google', 'apple', null]) for (const kendi of [true, false]) for (const d of D) for (const i of [null].concat(Object.keys(X.ILETI))) { const s = JSON.stringify(g(d, { magaza: mag, ileti: i }, { kendi: kendi && !!mag, web: !mag })); if (/App Store/.test(s) && mag !== 'apple' || /Google/.test(s) && mag !== 'google' || !kendi && /App Store|Google/.test(s)) ok(false, 'mağaza adı ' + mag + ' ' + s); }
    ok(true, 'mağaza adları');
    const en = {}; new Function('window', oku('js/dil/en.js')).call(null, en); const sz = JSON.stringify(en), kaynak = oku('js/magaza-ekran.js'); const L = Object.values(X.ILETI).concat(Object.values(X.SURER), [...kaynak.matchAll(/yaz\('\w+', '((?:[^'\\]|\\.)*)'/g)].map(x => x[1].replace(/\\'/g, "'")));
    L.forEach(x => ok(sz.includes(JSON.stringify(x).slice(1, -1)), 'İngilizcesi yok: ' + x)); ok(!/ücretsiz|indirim|deneme süresi/i.test(L.join(' ')), 'ücretsiz deneme ve indirim sözü yok');
  });
  await bol('sayfa', async () => {
    const e = oku('js/magaza-ekran.js'), b = oku('js/magaza.js'), i = oku('index.html'); ok(/if \(!M \|\| !M\.ACIK/.test(e) && e.indexOf('!M.ACIK') < e.indexOf('insertAdjacentHTML'), 'anahtar kapalıyken DOM\'a dokunulmaz'); ok(i.indexOf('js/magaza-ekran.js?') > i.indexOf('js/magaza.js?') && i.indexOf('js/magaza-ekran.js?') < i.indexOf('js/takim.js?'), 'yükleme sırası');
    ok(/ACIK && sahte && \/\^\(localhost\|127/.test(b) && /KuyuPaket\.yerel/.test(b) && !/sahte-magaza/.test(i + oku('sw.js')), 'sahte mağaza yalnız yerel web sayfasında'); ok(!/[₺$€]\s?\d/.test(e + b), 'oyun kodunda fiyat yok');
  });
  P.hakKur({ acik: false }); console.log(hata ? hata + ' HATA' : 'Tamam: sezon kartı satın alma, ' + n + ' denetim'); process.exit(hata ? 1 : 0);
})();
