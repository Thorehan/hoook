// Ödüllü reklam katmanı birim testi (Görev 6a, v0.99.64): js/reklam.js
//   node tools/reklam-test.js
// Sahte Capacitor + sahte AdMob eklentisiyle: ödül yalnız Rewarded'da, kapatma/geri/yüklenemedi/çevrimdışı ödülsüz,
// her goster() tam bir kez yanıtlanır, aynı anda iki reklam yok, gösterimden sonra yenisi yüklenir, kimlikler yalnız test.
// Web yolu: Capacitor yokken taklit sağlayıcı kullanılır ve sonucu olduğu gibi geçer.
const fs = require('fs'), path = require('path');
const R = require('../js/reklam.js');
let bad = 0, n = 0;
const ok = (k, m) => { n++; if (!k) { bad++; console.log('  HATA: ' + m); } };
const bekle = () => new Promise(r => setImmediate(r));
async function akit(k = 6) { for (let i = 0; i < k; i++) await bekle(); }

// sahte saat (yükleme zaman aşımı için)
function saat() {
  let t = 0, id = 0; const is = new Map();
  return {
    setTimeout: (f, ms) => { is.set(++id, { f, at: t + ms }); return id; },
    clearTimeout: i => is.delete(i),
    ilerle(ms) { t += ms; for (const [i, j] of [...is]) if (j.at <= t) { is.delete(i); j.f(); } },
  };
}
// sahte AdMob: yukleme 'tamam' | 'hata' | 'asili'; gosterim betiği test içinde olaylarla sürülür
function sahte(opt = {}) {
  const d = { dinle: {}, cagri: [], yukleme: opt.yukleme || 'tamam', rizaDurum: opt.rizaDurum || 'NOT_REQUIRED', att: opt.att || 'notDetermined', goster: opt.goster || 'tamam', showCoz: null };
  d.AM = {
    addListener(ad, fn) { (d.dinle[ad] = d.dinle[ad] || []).push(fn); return Promise.resolve({ remove() {} }); },
    initialize(o) { d.cagri.push(['initialize', o]); return Promise.resolve(); },
    requestConsentInfo(o) { d.cagri.push(['requestConsentInfo', o]); return Promise.resolve({ status: d.rizaDurum, isConsentFormAvailable: true, canRequestAds: d.rizaDurum !== 'REQUIRED', privacyOptionsRequirementStatus: 'REQUIRED' }); },
    showConsentForm() { d.cagri.push(['showConsentForm']); return Promise.resolve({ status: 'OBTAINED', canRequestAds: opt.formSonuc !== false }); },
    trackingAuthorizationStatus() { d.cagri.push(['trackingAuthorizationStatus']); return Promise.resolve({ status: d.att }); },
    requestTrackingAuthorization() { d.cagri.push(['requestTrackingAuthorization']); return Promise.resolve(); },
    showPrivacyOptionsForm() { d.cagri.push(['showPrivacyOptionsForm']); return Promise.resolve(); },
    prepareRewardVideoAd(o) {
      d.cagri.push(['prepare', o]);
      if (d.yukleme === 'tamam') return Promise.resolve({ adUnitId: o.adId });
      if (d.yukleme === 'hata') return Promise.reject(new Error('no fill'));
      return new Promise(() => {}); // asılı
    },
    showRewardVideoAd() {
      d.cagri.push(['show']);
      if (d.goster === 'red') return Promise.reject(new Error('show'));
      return new Promise(c => { d.showCoz = c; });
    },
  };
  d.ates = (ad, v) => (d.dinle[ad] || []).forEach(f => f(v));
  return d;
}
function kur(opt = {}) {
  const s = saat(), d = sahte(opt), nav = { onLine: opt.cevrimdisi ? false : true };
  const cap = { isNativePlatform: () => true, getPlatform: () => opt.platform || 'android', Plugins: { AdMob: d.AM } };
  const K = R.olustur({ Capacitor: cap, navigator: nav, setTimeout: s.setTimeout, clearTimeout: s.clearTimeout });
  const haber = []; K.dinle(t => haber.push(t));
  return { K, d, s, nav, haber };
}
function sonucTop() { const l = []; const f = x => l.push(x); f.l = l; return f; }
const O = R.OLAY;
const sayi = (d, ad) => d.cagri.filter(c => c[0] === ad).length;

(async () => {
  // 0) kimlikler: test açıkken yalnız Google test yayıncısı; dört kimlik de var
  console.log('0) kimlikler');
  ok(R.KIMLIK.test === true, 'KIMLIK.test true olmalı (gerçek kimlik yok)');
  for (const p of ['android', 'ios']) for (const k of ['uygulama', 'odullu']) {
    ok(/^ca-app-pub-3940256099942544[~/]\d+$/.test(R.KIMLIK[p][k]), `${p}.${k} test kimliği değil: ${R.KIMLIK[p][k]}`);
  }
  ok(/~/.test(R.KIMLIK.android.uygulama) && /\//.test(R.KIMLIK.android.odullu), 'uygulama ~, birim / ile');
  // kaynakta başka yayıncı kimliği yok
  const kaynak = fs.readFileSync(path.join(__dirname, '..', 'js', 'reklam.js'), 'utf8');
  ok(!(kaynak.match(/ca-app-pub-\d+/g) || []).some(x => x !== 'ca-app-pub-3940256099942544'), 'reklam.js içinde test dışı yayıncı kimliği var');

  // 1) web: Capacitor yok → taklit; sonucu olduğu gibi geçer, bir kez
  console.log('1) web: taklit sağlayıcı');
  {
    const K = R.olustur({ navigator: { onLine: true } });
    ok(K.yerel === false && K.saglayici() === null, 'kayıtsız web: sağlayıcı yok');
    const f0 = sonucTop(); K.goster(f0); ok(f0.l.join() === 'yuklenemedi', 'sağlayıcı yokken yuklenemedi');
    let son = null;
    K.kaydet({ ad: 'taklit', hazirMi: () => true, goster: b => { son = b; } });
    ok(K.saglayici() === 'taklit' && K.hazirMi(), 'taklit kayıtlı ve hazır');
    for (const s of ['odul', 'vazgecti']) { const f = sonucTop(); K.goster(f); son(s); son(s); son('odul'); ok(f.l.join() === s, `taklit ${s} bir kez geçmeli: ${f.l}`); }
    const f2 = sonucTop(); K.kaydet({ ad: 'taklit', hazirMi: () => true, goster: () => { throw new Error('x'); } }); K.goster(f2); ok(f2.l.join() === 'yuklenemedi', 'taklit hata atarsa yuklenemedi');
    let baslat = await K.baslat(); ok(baslat === false, 'web: baslat bir şey yapmaz');
  }
  // paket ama AdMob eklentisi yok → taklit
  {
    const K = R.olustur({ Capacitor: { isNativePlatform: () => true, getPlatform: () => 'android', Plugins: {} }, navigator: { onLine: true } });
    K.kaydet({ ad: 'taklit', hazirMi: () => true, goster: b => b('odul') });
    ok(K.yerel && K.saglayici() === 'taklit', 'pakette AdMob yoksa taklit');
  }
  // Capacitor var ama yerel değil (tarayıcıda @capacitor/core) → taklit
  {
    const d = sahte(); const K = R.olustur({ Capacitor: { isNativePlatform: () => false, Plugins: { AdMob: d.AM } }, navigator: {} });
    K.kaydet({ ad: 'taklit', hazirMi: () => true, goster: () => {} });
    ok(!K.yerel && K.saglayici() === 'taklit', 'yerel olmayan Capacitor: taklit');
  }

  // 2) başlatma: test modu, içerik tavanı, çocuk/rıza yaşı işaretleri; rıza gerekmezse form yok; Android'de ATT yok
  console.log('2) başlatma ve rıza');
  {
    const { K, d } = kur();
    ok(K.saglayici() === 'admob', 'pakette admob');
    await K.baslat(); await akit();
    const ini = d.cagri.find(c => c[0] === 'initialize')[1];
    ok(ini.initializeForTesting === true && ini.maxAdContentRating === 'ParentalGuidance' && ini.tagForChildDirectedTreatment === false && ini.tagForUnderAgeOfConsent === false, 'initialize seçenekleri: ' + JSON.stringify(ini));
    ok(sayi(d, 'showConsentForm') === 0, 'rıza gerekmezken form açılmamalı');
    ok(sayi(d, 'trackingAuthorizationStatus') === 0, 'Android\'de ATT sorulmamalı');
    ok(sayi(d, 'prepare') === 1 && d.cagri.find(c => c[0] === 'prepare')[1].adId === R.KIMLIK.android.odullu, 'başlatınca Android test birimi yüklenir');
    ok(K.hazirMi(), 'yükleme bitince hazır');
    await K.baslat(); ok(sayi(d, 'initialize') === 1, 'baslat bir kez');
  }
  // Karar 24/12/2026: ilk sürümde herkese kişiselleştirilmemiş reklam; izleme izni sorulmaz
  ok(R.AYAR.kisisel === false, 'kişiselleştirme kapalı');
  for (const platform of ['android', 'ios']) for (const rizaDurum of ['NOT_REQUIRED', 'REQUIRED']) {
    const { K, d } = kur({ platform, rizaDurum });
    await K.baslat(); await akit();
    const p = d.cagri.filter(c => c[0] === 'prepare');
    ok(p.length > 0 && p.every(c => c[1].npa === true), `${platform}/${rizaDurum}: her istek npa`);
    ok(sayi(d, 'showConsentForm') === (rizaDurum === 'REQUIRED' ? 1 : 0), `${platform}/${rizaDurum}: formu yalnız UMP belirler`);
    ok(sayi(d, 'trackingAuthorizationStatus') === 0 && sayi(d, 'requestTrackingAuthorization') === 0, `${platform}/${rizaDurum}: ATT sorulmaz`);
  }
  // kişiselleştirme ileride açılırsa: npa kalkar, ATT rızadan sonra sorulur
  R.AYAR.kisisel = true;
  {
    const { K, d } = kur({ platform: 'ios', rizaDurum: 'REQUIRED' });
    await K.baslat(); await akit();
    ok(d.cagri.find(c => c[0] === 'prepare')[1].npa === false, 'kişiselleştirme açıkken npa yok');
    const sira = d.cagri.map(c => c[0]).filter(c => /Consent|tracking|Tracking/.test(c));
    ok(sira.join() === 'requestConsentInfo,showConsentForm,trackingAuthorizationStatus,requestTrackingAuthorization', 'iOS sıra UMP → ATT: ' + sira);
    ok(d.cagri.findIndex(c => c[0] === 'initialize') > d.cagri.findIndex(c => c[0] === 'requestTrackingAuthorization'), 'SDK rıza ve ATT bittikten sonra başlar');
    ok(d.cagri.find(c => c[0] === 'prepare')[1].adId === R.KIMLIK.ios.odullu, 'iOS test birimi');
  }
  {
    const { K, d } = kur({ platform: 'ios', att: 'denied' });
    await K.baslat(); await akit();
    ok(sayi(d, 'requestTrackingAuthorization') === 0, 'ATT önceden yanıtlandıysa yeniden sorulmaz');
    ok(await K.gizlilikSecenekleriGerekli() === true, 'gizlilik seçenekleri durumu okunur');
    await K.gizlilikSecenekleri(); ok(sayi(d, 'showPrivacyOptionsForm') === 1, 'gizlilik seçenekleri formu');
  }
  R.AYAR.kisisel = false;

  // 3) ödül yalnız Rewarded olayında; sonra gelen Dismissed ödülü geri almaz, ikinci yanıt yok; ardından yeni reklam yüklenir
  console.log('3) ödül');
  {
    const { K, d, haber } = kur();
    await K.baslat(); await akit();
    const f = sonucTop(); K.goster(f); await akit();
    ok(sayi(d, 'show') === 1 && f.l.length === 0, 'gösterim başladı, henüz sonuç yok');
    ok(haber.join() === 'basla', 'basla haberi (oyun sesi susar)');
    d.ates(O.gosterildi); ok(f.l.length === 0, 'gösterildi ödül değil');
    d.ates(O.odul, { type: 'coin', amount: 1 }); ok(f.l.join() === 'odul', 'Rewarded → odul');
    d.showCoz({ type: 'coin', amount: 1 }); d.ates(O.kapandi); await akit();
    ok(f.l.join() === 'odul', 'kapandı ve show çözülmesi ikinci yanıt vermez: ' + f.l);
    ok(haber.join() === 'basla,bitti', 'bitti haberi (ses geri)');
    ok(sayi(d, 'prepare') === 2 && K.hazirMi(), 'gösterimden sonra yenisi yüklendi');
  }
  // show sözü olaydan önce ödülle çözülürse de ödül (bir kez)
  {
    const { K, d } = kur(); await K.baslat(); await akit();
    const f = sonucTop(); K.goster(f); await akit();
    d.showCoz({ type: 'coin', amount: 1 }); await akit(); d.ates(O.odul, {}); d.ates(O.kapandi); await akit();
    ok(f.l.join() === 'odul', 'show çözülmesi ödül sayılır, bir kez: ' + f.l);
  }

  // 4) ödülsüz yollar
  console.log('4) ödülsüz: kapatma, gösterilemedi, yüklenemedi, zaman aşımı, çevrimdışı, üst üste');
  {
    const { K, d } = kur(); await K.baslat(); await akit();
    const f = sonucTop(); K.goster(f); await akit();
    d.ates(O.kapandi); await akit();
    ok(f.l.join() === 'vazgecti', 'ödülsüz kapatma (geri tuşu dahil) → vazgecti: ' + f.l);
    d.ates(O.odul, {}); ok(f.l.join() === 'vazgecti', 'kapandıktan sonra gelen ödül sayılmaz');
  }
  {
    const { K, d } = kur(); await K.baslat(); await akit();
    const f = sonucTop(); K.goster(f); await akit();
    d.ates(O.gosterilemedi, {}); await akit();
    ok(f.l.join() === 'yuklenemedi', 'gösterilemedi → yuklenemedi');
    ok(K._admob.durum() !== 'gosteriliyor', 'gösterilemedikten sonra yeni gösterim mümkün');
  }
  {
    const { K, d } = kur({ goster: 'red' }); await K.baslat(); await akit();
    const f = sonucTop(); K.goster(f); await akit();
    ok(f.l.join() === 'yuklenemedi', 'show reddi → yuklenemedi');
  }
  {
    const { K, d } = kur({ yukleme: 'hata' }); await K.baslat(); await akit();
    ok(!K.hazirMi(), 'yükleme hatası: hazır değil');
    const f = sonucTop(); K.goster(f); await akit();
    ok(f.l.join() === 'yuklenemedi' && sayi(d, 'show') === 0, 'yüklenemeyen reklam gösterilmez → yuklenemedi');
    d.yukleme = 'tamam'; const f2 = sonucTop(); K.goster(f2); await akit();
    ok(sayi(d, 'show') === 1, 'ağ düzelince sonraki dokunuşta yüklenip gösterilir');
  }
  {
    const { K, d, s } = kur({ yukleme: 'asili' }); await K.baslat(); await akit();
    const f = sonucTop(); K.goster(f); await akit();
    ok(f.l.length === 0, 'yükleme sürerken bekler');
    s.ilerle(R.AYAR.yukleMs - 1); await akit(); ok(f.l.length === 0, 'süre dolmadan yanıt yok');
    s.ilerle(1); await akit(); ok(f.l.join() === 'yuklenemedi' && sayi(d, 'show') === 0, 'yükleme zaman aşımı → yuklenemedi');
  }
  {
    const { K, d, nav } = kur({ cevrimdisi: true }); await K.baslat(); await akit();
    ok(sayi(d, 'prepare') === 0, 'çevrimdışıyken yükleme denenmez');
    const f = sonucTop(); K.goster(f); await akit();
    ok(f.l.join() === 'yuklenemedi', 'çevrimdışı → hemen yuklenemedi');
    nav.onLine = true; const f2 = sonucTop(); K.goster(f2); await akit();
    ok(sayi(d, 'show') === 1, 'bağlantı gelince gösterilir');
  }
  {
    const { K, d } = kur(); await K.baslat(); await akit();
    const f = sonucTop(), g = sonucTop(); K.goster(f); await akit(); K.goster(g); await akit();
    ok(g.l.join() === 'yuklenemedi' && sayi(d, 'show') === 1, 'reklam ekrandayken ikinci istek → yuklenemedi, ikinci gösterim yok');
    d.ates(O.odul, {}); d.ates(O.kapandi); await akit();
    ok(f.l.join() === 'odul' && g.l.join() === 'yuklenemedi', 'ilk istek kendi sonucunu alır');
  }
  // beklerken 'bekle' haberi; vazgeçince 'vazgecti', sonradan yüklenen reklam kendiliğinden açılmaz ama sıradaki dokunuşa hazırdır
  {
    const { K, d, s, haber } = kur(); let yuklendi; d.AM.prepareRewardVideoAd = () => new Promise(r => { yuklendi = r; }); await K.baslat(); await akit(); ok(!K.vazgec(), 'bekleyen istek yokken vazgec false');
    const f = sonucTop(), g = sonucTop(); K.goster(f); await akit(); ok(haber.join() === 'bekle', 'reklam hazır değilken bekle haberi: ' + haber);
    K.goster(g); await akit(); ok(g.l.join() === 'yuklenemedi' && !f.l.length, 'beklerken ikinci istek ilkini bozmaz');
    ok(K.vazgec() && f.l.join() === 'vazgecti' && !K.vazgec(), 'beklerken vazgeç → vazgecti, bir kez');
    s.ilerle(R.AYAR.yukleMs); await akit(); ok(f.l.length === 1 && !sayi(d, 'show'), 'vazgeçilen istek sonradan gösterim açmaz, ikinci yanıt yok');
    yuklendi({}); await akit(); ok(K.hazirMi() && !sayi(d, 'show'), 'arkada yüklenen reklam kendiliğinden açılmaz'); const h = sonucTop(); K.goster(h); await akit(); ok(sayi(d, 'show') === 1 && !h.l.length, 'vazgeçtikten sonra yeni istek çalışır');
  }
  {
    const { K, d } = kur(); await K.baslat(); await akit(); const f = sonucTop(); K.goster(f); await akit();
    ok(!K.vazgec() && sayi(d, 'show') === 1 && !f.l.length, 'reklam ekrandayken vazgec bir şey yapmaz');
  }
  // rıza yoksa hiç reklam istenmez, SDK başlamaz; sonradan rıza alınabilirse reklam gelir
  {
    const { K, d } = kur({ rizaDurum: 'REQUIRED', formSonuc: false }); await K.baslat(); await akit();
    const f = sonucTop(); K.goster(f); await akit();
    ok(f.l.join() === 'yuklenemedi' && !sayi(d, 'initialize') && !sayi(d, 'prepare') && !sayi(d, 'show'), 'canRequestAds false: SDK başlamaz, istek yok');
  }
  {
    const { K, d } = kur(), asil = d.AM.requestConsentInfo; d.AM.requestConsentInfo = () => Promise.reject(new Error('ump'));
    ok(await K.baslat() === false, 'UMP yanıtsız: baslat false'); await akit();
    ok(!sayi(d, 'initialize') && !sayi(d, 'prepare'), 'UMP yanıtsız: SDK başlamaz, istek yok');
    d.AM.requestConsentInfo = asil; const f = sonucTop(); K.goster(f); await akit();
    ok(sayi(d, 'show') === 1, 'UMP sonradan yanıt verirse aynı oturumda reklam gelir');
  }
  {
    const { K, d } = kur(), asil = d.AM.initialize; d.AM.initialize = () => Promise.reject(new Error('init'));
    await K.baslat(); await akit(); ok(!sayi(d, 'prepare'), 'başlatma hatası: içerik tavanı ayarlanmadan istek yok');
    d.AM.initialize = asil; const f = sonucTop(); K.goster(f); await akit(); ok(sayi(d, 'show') === 1, 'başlatma sonradan başarılıysa reklam gelir');
  }

  console.log(bad ? `${bad} hata / ${n} denetim` : `Tamam: ${n} denetim`);
  process.exit(bad ? 1 : 0);
})();
