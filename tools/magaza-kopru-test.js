// Mağaza paketindeki satın alma köprüsü (Görev 89): js/magaza-kopru.js, eklentinin (@capgo/native-purchases 9.0.1) kaynağından alınan yanıt ve hata biçimleriyle; js/magaza.js'in gerçek akışıyla uçtan uca. Ağ yok.
// node tools/magaza-kopru-test.js
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const K = require('../js/magaza-kopru.js'), M = require('../js/magaza.js'), P = require('../js/pass.js'), A = require('../sunucu/src/abone.js'), KOK = path.join(__dirname, '..');
let n = 0, hata = 0; const ok = (c, m) => { n++; if (!c) { hata++; console.log('  HATA ' + m); } };
const esit = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), m + ': ' + JSON.stringify(a)), GUN = 864e5, T0 = Date.UTC(2027, 0, 10, 9);
const ret = (ileti, kod) => { const e = new Error(ileti); if (kod) e.code = kod; return e; };
const droid = o => Object.assign({ transactionId: 'tok-1', purchaseToken: 'tok-1', productIdentifier: 'season_pass', productType: 'subs', orderId: 'GPA.1', purchaseState: '1', isAcknowledged: false, willCancel: null }, o);
const ios = o => Object.assign({ transactionId: '200001', jwsRepresentation: 'a.b.c', productIdentifier: 'hoook_season_pass_monthly', productType: 'subs', isActive: true, needsFinish: true }, o);
// Eklentinin taklidi: çağrılar kaydedilir; aynı anda iki sorgu çakışırsa Android gibi hata verir
function eklenti(magaza, o) {
  o = o || {}; const e = { cagri: [], dinleyen: null, bitmeyen: [], etkin: [], acik: 0 }, ornek = magaza === 'google' ? droid : ios;
  const is = (ad, f) => async a => { e.cagri.push([ad, a]); if (ad !== 'purchaseProduct') { if (e.acik) throw ret('Billing client closed', 'BILLING_CLIENT_CLOSED'); e.acik++; } try { await new Promise(r => setTimeout(r, 1)); return await f(a); } finally { if (ad !== 'purchaseProduct') e.acik--; } };
  Object.assign(e, {
    getProduct: is('getProduct', () => { if (o.fiyat === null) throw ret('Product not found', 'PRODUCT_NOT_FOUND'); return { product: { priceString: o.fiyat || '₺99,99', identifier: 'monthly' } }; }),
    purchaseProduct: is('purchaseProduct', () => { if (o.al) throw o.al; const x = ornek(o.alim); e.bitmeyen.push(x); e.etkin.push(x); return x; }),
    getPurchases: is('getPurchases', () => ({ purchases: e.etkin })), getUnfinishedTransactions: is('getUnfinishedTransactions', () => ({ transactions: e.bitmeyen })),
    restorePurchases: is('restorePurchases', () => { if (o.geri) e.etkin.push(o.geri); }), finishTransaction: is('finishTransaction', a => { e.bitmeyen = e.bitmeyen.filter(x => x.transactionId !== a.transactionId); }),
    addListener: (ad, f) => { e.dinleyen = [ad, f]; return Promise.resolve({ remove() {} }); }
  }); return e;
}
const son = (e, ad) => e.cagri.filter(c => c[0] === ad).map(c => c[1]);

(async () => {
  for (const [m, urun, belge, islem] of [['google', 'season_pass', 'tok-1', 'tok-1'], ['apple', 'hoook_season_pass_monthly', 'a.b.c', '200001']]) {
    let e = eklenti(m), k = K.olustur(e, m, () => {}); ok(k.magaza === m && A.AYAR.urun[m] === urun && K.URUN[m] === urun, m + ': ürün kimliği sunucuyla aynı');
    ok(await k.fiyat() === '₺99,99', m + ': fiyat mağazanın yazısı'); esit(son(e, 'getProduct')[0], { productIdentifier: urun, productType: 'subs' }, m + ': ürün sorgusu');
    esit(await k.al(), { tur: 'tamam', belge, islem }, m + ': alım'); const a = son(e, 'purchaseProduct')[0]; ok(a.autoAcknowledgePurchases === false && a.planIdentifier === 'monthly' && a.productType === 'subs' && a.productIdentifier === urun && !('appAccountToken' in a), m + ': eklenti onaylamaz, oyuncu kimliği mağazaya gitmez');
    ok(!son(e, 'finishTransaction').length, m + ': alım kendiliğinden bitmez'); esit(await k.bekleyen(), [{ belge, islem }], m + ': bitmemiş alım'); await k.bitir(islem); esit(await k.bekleyen(), [], m + ': bitince listede yok');
    esit(await k.geriYukle(), [{ belge, islem }], m + ': geri yükleme, etkin alım'); ok(!son(e, 'restorePurchases').length && son(e, 'getPurchases')[0].onlyCurrentEntitlements === true, m + ': etkin alım varsa mağaza eşitlemesi (parola) istenmez');
    e = eklenti(m, { geri: (m === 'google' ? droid : ios)() }); esit(await K.olustur(e, m).geriYukle(), [{ belge, islem }], m + ': telefonda yoksa mağazayla eşitlenir'); e = eklenti(m); esit(await K.olustur(e, m).geriYukle(), [], m + ': hiç yok');
    e = eklenti(m); e.etkin = [(m === 'google' ? droid : ios)({ productIdentifier: 'baska' }), null, (m === 'google' ? droid : ios)({ purchaseToken: undefined, jwsRepresentation: undefined })]; e.bitmeyen = e.etkin; esit(await K.olustur(e, m).bekleyen(), [], m + ': başka ürün ve belgesiz kayıt atlanır');
    e = eklenti(m); k = K.olustur(e, m); const [f, b, g] = await Promise.all([k.fiyat(), k.bekleyen(), k.geriYukle()]); ok(f && b && g, m + ': aynı anda istenen sorgular sırayla gider');
    e = eklenti(m, { fiyat: null }); k = K.olustur(e, m); ok(await k.fiyat().catch(() => 'ret') === 'ret' && (await k.bekleyen()).length === 0, m + ': hata sırayı kilitlemez'); e = eklenti(m, { alim: { jwsRepresentation: null, purchaseToken: null } }); ok(await K.olustur(e, m).al().catch(() => 'ret') === 'ret', m + ': belgesiz alım hata sayılır');
  }
  for (const [m, h, t] of [['google', ret('Purchase is not purchased', 'USER_CANCELED'), 'vazgecti'], ['google', ret('Purchase is pending', 'PURCHASE_PENDING'), 'bekliyor'], ['google', ret('Purchase is not purchased', 'ITEM_ALREADY_OWNED'), 'zaten'], ['google', ret('Purchase is not purchased', 'NETWORK_ERROR'), 'ret'], ['google', ret('Billing', 'BILLING_UNAVAILABLE'), 'ret'], ['apple', ret('User cancelled'), 'vazgecti'], ['apple', ret('Transaction pending'), 'bekliyor'], ['apple', ret('Cannot connect to iTunes Store'), 'ret']])
    ok(await K.olustur(eklenti(m, { al: h }), m).al().then(y => y.tur, () => 'ret') === t, m + ': ' + (h.code || h.message) + ' → ' + t);

  // js/magaza.js'in gerçek akışı: önce sunucu, sonra mağazada bitirme
  for (const m of ['google', 'apple']) {
    const sira = [], D = new Map(), depo = { getItem: k => (D.has(k) ? D.get(k) : null), setItem: (k, v) => D.set(k, v), removeItem: k => D.delete(k) }; let kod = 503, t = T0; P.hakKur({ acik: true, depo, saat: () => t }); const e = eklenti(m), ot = { uid: 'u', belge: 'b', bitis: T0 + 1e9 };
    const O = { acik: () => true, oturum: async () => ot, ic: { oturumOku: () => ot, oturumYaz() {}, adres: y => y, getir: async (y, s) => { sira.push(y); if (y === '/abone/durum') return { kod: 503, veri: {} }; const b = JSON.parse(s.body); ok(b.magaza === m && b.belge === (m === 'google' ? 'tok-1' : 'a.b.c'), m + ': sunucuya giden belge'); return kod === 200 ? { kod, veri: { aktif: true, durum: 'aktif', bitis: t + 30 * GUN, magaza: m, yenilenir: true, simdi: t } } : { kod, veri: {} }; } } };
    const X = M.olustur({ P, O, acik: true, depo, saat: () => t, yaz: (v, u) => P.hakYaz(v, u) }), f = e.finishTransaction; e.finishTransaction = a => { sira.push('bitir'); return f(a); }; X.kopruKur(K.olustur(e, m, () => X.on()));
    await X.fiyatAl(); ok(X.hal().fiyat === 'var', m + ': fiyat ekrana gelir'); ok(await X.al() === 'sonra' && !sira.includes('bitir') && e.bitmeyen.length === 1, m + ': sunucu yanıtsızsa alım mağazada bitirilmez');
    if (m === 'apple') e.bitmeyen[0] = Object.assign({}, e.bitmeyen[0], { jwsRepresentation: 'a.b.yeni' }); t += 2 * M.TEKRAR; await X.basla(); ok(JSON.parse(D.get(M.KUYRUK)).length === 1, m + ': aynı işlemin yeniden imzalanmış belgesi kuyruğa ikinci kez girmez');
    kod = 200; t += 2 * M.TEKRAR; sira.length = 0; await X.basla(); ok(P.hakHal().acik && sira.indexOf('/abone/dogrula') >= 0 && sira.indexOf('/abone/dogrula') < sira.indexOf('bitir') && !e.bitmeyen.length, m + ': sonraki açılışta doğrulanır, sonra biter (' + sira + ')');
    e.bitmeyen.push((m === 'google' ? droid : ios)()); t += 2 * M.TEKRAR; e.dinleyen[1]({}); for (let i = 0; i < 80 && e.bitmeyen.length; i++) await new Promise(r => setTimeout(r, 25)); /* yüklü bilgisayarda 40 ms yetmiyordu */ ok(e.dinleyen[0] === 'transactionUpdated' && !e.bitmeyen.length, m + ': mağazadan kendiliğinden gelen işlem de doğrulanıp biter');
  }
  P.hakKur({ acik: false });

  // sayfadaki kurulum: web'de, anahtar kapalıyken ve eklenti yokken hiçbir şey
  const kaynak = fs.readFileSync(path.join(KOK, 'js/magaza-kopru.js'), 'utf8'), ac = w => { let kurulan = null; w.KuyuMagaza = { ACIK: w.ACIK, on() {}, kopruKur: k => { kurulan = k; } }; vm.runInNewContext(kaynak, { window: w }); return kurulan; };
  const paket = (platform, ACIK, e) => ({ ACIK, KuyuPaket: { yerel: true, platform }, Capacitor: { Plugins: e ? { NativePurchases: e } : {} } }), bos = eklenti('google');
  ok(ac({ ACIK: true, KuyuPaket: { yerel: false, platform: 'web' } }) === null && ac({ ACIK: true }) === null, 'web: köprü kurulmaz'); ok(ac(paket('android', false, bos)) === null && !bos.dinleyen && !bos.cagri.length, 'pakette anahtar kapalı: köprü yok, eklentiye dokunulmaz'); ok(ac(paket('android', true, null)) === null, 'eklentisiz paket: köprü yok'); ok(ac(paket('android', true, bos)).magaza === 'google' && ac(paket('ios', true, eklenti('apple'))).magaza === 'apple', 'paket: Android google, iPhone apple');

  // paket ayarları
  const pk = JSON.parse(fs.readFileSync(path.join(KOK, 'package.json'))), cfg = JSON.parse(fs.readFileSync(path.join(KOK, 'capacitor.config.json'))); ok(pk.dependencies['@capgo/native-purchases'] === '9.0.1', 'eklenti sürümü sabit (hata iletileri bu sürümün kaynağından)'); ok(cfg.plugins.NativePurchases && cfg.plugins.NativePurchases.autoFinishTransactions === false, 'eklenti alımı kendiliğinden bitirmez');
  const tanim = path.join(KOK, 'node_modules/@capgo/native-purchases/dist/esm/definitions.d.ts'); if (fs.existsSync(tanim)) { const d = fs.readFileSync(tanim, 'utf8'); ok(['getProduct', 'purchaseProduct', 'getPurchases', 'getUnfinishedTransactions', 'restorePurchases', 'finishTransaction'].every(a => new RegExp('\\b' + a + '\\(').test(d)) && /jwsRepresentation/.test(d), 'kurulu eklentide kullanılan işlevler var'); }
})().catch(e => { hata++; console.log('  HATA ' + (e.stack || e)); }).then(() => { console.log(hata ? hata + ' HATA / ' + n : 'Tamam: satın alma köprüsü, ' + n + ' denetim'); process.exit(hata ? 1 : 0); });
