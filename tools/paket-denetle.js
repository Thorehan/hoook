// Mağaza paketi denetimi: derlemeden bakılabilen her şey (docs/magaza/paket.md §3). Dosya yazmaz, ağa çıkmaz, node_modules istemez.
//   node tools/paket-denetle.js
// HATA: paket iskeleti bozuk (çıkış kodu 1). BEKLEYEN: paket derlenmeden önce oyun ya da sunucu tarafında yapılacak bilinen iş (çıkış kodu 0).
const fs = require('fs'), path = require('path'), vm = require('vm');
const kok = path.join(__dirname, '..');
const { surum, DAHIL, HARIC } = require('./paket-hazirla.js');
const oku = (...p) => fs.readFileSync(path.join(kok, ...p), 'utf8');
const var_ = (...p) => fs.existsSync(path.join(kok, ...p));
let hata = 0, n = 0; const bekleyen = [];
const ok = (k, m) => { n++; if (!k) { hata++; console.log('  HATA: ' + m); } };
const iste = (k, m) => { n++; if (!k) bekleyen.push(m); };

const PAKET = 'com.fundaymorninggames.hoook';
const PLAY_HEDEF_API = 36; // Play'in yeni uygulamadan istediği en düşük hedef API; kaynak ve denetim tarihi docs/magaza/paket.md §1

// ---------- 1) kimlik, sürüm, SDK ----------
const cfg = JSON.parse(oku('capacitor.config.json')), gradle = oku('android/app/build.gradle'), deg = oku('android/variables.gradle'), s = surum();
ok(cfg.appId === PAKET, 'capacitor.config.json appId ' + cfg.appId);
ok(cfg.webDir === 'www' && !(cfg.server && cfg.server.url), 'webDir www olmalı, server.url olmamalı (paket kendi dosyalarını açar)');
ok(cfg.server && cfg.server.androidScheme === 'https' && !cfg.server.cleartext, 'androidScheme https, cleartext kapalı');
ok(cfg.android && cfg.android.webContentsDebuggingEnabled === false && cfg.android.allowMixedContent === false, 'uzaktan hata ayıklama ve karışık içerik kapalı olmalı');
ok(cfg.plugins && cfg.plugins.SystemBars && cfg.plugins.SystemBars.insetsHandling !== 'disable', 'güvenli alan: SystemBars açık olmalı');
ok(gradle.includes(`namespace = "${PAKET}"`) && gradle.includes(`applicationId "${PAKET}"`), 'build.gradle namespace ve applicationId');
ok(oku('android/app/src/main/res/values/strings.xml').includes(`<string name="package_name">${PAKET}</string>`), 'strings.xml package_name');
ok(var_('android/app/src/main/java', ...PAKET.split('.'), 'MainActivity.java'), 'MainActivity paket klasöründe değil');
const sayi = ad => +(new RegExp(ad + '\\s*=\\s*(\\d+)').exec(deg) || [])[1];
ok(/targetSdkVersion rootProject\.ext\.targetSdkVersion/.test(gradle) && sayi('targetSdkVersion') >= PLAY_HEDEF_API, `targetSdk ${sayi('targetSdkVersion')}, en az ${PLAY_HEDEF_API} ve build.gradle'da açıkça yazılı olmalı`);
ok(sayi('compileSdkVersion') >= sayi('targetSdkVersion'), 'compileSdk targetSdk\'dan küçük');
const kod = +(/versionCode (\d+)/.exec(gradle) || [])[1], ad = (/versionName "([^"]*)"/.exec(gradle) || [])[1];
iste(kod === s.kod && ad === s.ad, `build.gradle sürümü ${ad} (${kod}), oyun ${s.ad} (${s.kod}): paketten hemen önce "npm run paket"`);
ok(s.kod < 2100000000 && kod <= s.kod, 'sürüm kodu geriye gitmiş ya da Play sınırını (2 100 000 000) aşıyor');

// ---------- 2) manifest ----------
const man = oku('android/app/src/main/AndroidManifest.xml').replace(/<!--[\s\S]*?-->/g, '');
const izin = [...man.matchAll(/<uses-permission android:name="([^"]+)"/g)].map(m => m[1].replace('android.permission.', '')).sort().join();
ok(izin === 'INTERNET,VIBRATE', 'uygulamanın kendi izinleri yalnız INTERNET ve VIBRATE olmalı: ' + izin);
ok(/screenOrientation="portrait"/.test(man) && /launchMode="singleTask"/.test(man), 'dikey ekran ve singleTask (bağlantı açılışı)');
ok(/android:allowBackup="false"/.test(man), 'allowBackup: gizlilik metni "ilerleme cihazında kalır" diyor');
ok(!/usesCleartextTraffic="true"|debuggable="true"/.test(man), 'manifest: cleartext ya da debuggable açık');
ok(/gms\.ads\.APPLICATION_ID[\s\S]*?@string\/admob_app_id/.test(man), 'AdMob uygulama kimliği meta verisi yok');
const R = require('../js/reklam.js');
ok(oku('android/app/src/main/res/values/strings.xml').includes(R.KIMLIK.android.uygulama), 'strings.xml admob_app_id js/reklam.js ile aynı değil');

// ---------- 3) pakete giren dosyalar ----------
const giren = [];
const gez = p => { if (HARIC.test(p)) return; if (fs.statSync(path.join(kok, p)).isDirectory()) fs.readdirSync(path.join(kok, p)).forEach(f => gez(p + '/' + f)); else giren.push(p); };
DAHIL.forEach(gez);
const html = oku('index.html'), G = new Set(giren);
ok(!giren.some(f => /^(vitrin|docs|tools|sunucu|android|ios|node_modules|www)\/|^(sw\.js|hesap-sil\.html|package.*\.json|capacitor\.config\.json)$|hesap-sil/.test(f)), 'pakete girmemesi gereken dosya var');
const ister = [...html.matchAll(/(?:src|href)="([^"#:]+?)(?:\?v=[\d.]+)?"/g)].map(m => m[1]);
ister.push('css/cila.css', 'css/takim.css'); // js/gorunum.js yükler
giren.filter(f => f.endsWith('.css')).forEach(f => { for (const m of oku(f).matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)) if (!/^(data:|#|https?:)/.test(m[1]) && !m[1].startsWith('%23')) ister.push(path.posix.join(path.posix.dirname(f), m[1].split('?')[0])); });
ister.forEach(f => ok(G.has(f), 'paketin istediği dosya kopyaya girmiyor: ' + f));
const yetim = giren.filter(f => /^js\/.*\.js$/.test(f) && !ister.includes(f));
ok(!yetim.length, 'index.html\'in yüklemediği js pakete giriyor: ' + yetim.join(', '));
const boyut = giren.reduce((t, f) => t + fs.statSync(path.join(kok, f)).size, 0);

// ---------- 4) açılışta ağ gerekmez: dışarıdan betik, stil ya da yazı tipi yok ----------
ok(!/(?:src|href)="https?:/.test(html), 'index.html dış adresten dosya yüklüyor (çevrimdışı açılmaz)');
giren.filter(f => f.endsWith('.css')).forEach(f => ok(!/url\(\s*["']?https?:|@import/.test(oku(f)), f + ' dış adresten dosya yüklüyor'));
const IZINLI = ['hoook-skor.fundaymorninggames.workers.dev', 'identitytoolkit.googleapis.com', 'securetoken.googleapis.com', 'accounts.google.com', 'thorehan.github.io', 'www.w3.org', 'localhost', 'hoook.localhost', // sonuncusu paketin kendi adı
  'play.google.com', 'apps.apple.com', // "Aboneliği yönet": oyuncu dokununca mağazanın kendi sayfası açılır, oyun oraya veri göndermez
  'fonts.googleapis.com']; // yalnız ?eski=1 karşılaştırma görünüşü; pakette sorgu geçmez
const adresler = new Set(); giren.filter(f => f.endsWith('.js')).forEach(f => { for (const m of oku(f).matchAll(/(?:https?|wss?):\/\/([a-z0-9.-]+)/gi)) adresler.add(m[1]); });
[...adresler].forEach(a => ok(IZINLI.includes(a), 'yeni dış adres: ' + a + ' (veri güvenliği formu ve bu liste birlikte güncellenir)'));

// ---------- 5) paket içi davranış (kaynaktan) ----------
const ekran = oku('js/screens.js'), paket = oku('js/paket.js');
ok(/serviceWorker' in navigator[^\n]*!\(window\.KuyuPaket && window\.KuyuPaket\.yerel\)/.test(ekran), 'servis çalışanı pakette kapalı değil');
ok(/dinle\(P\.App, 'backButton'/.test(paket) && /window\.KuyuScreens\.geriTusu = geriTusu/.test(ekran), 'Android geri tuşu köprüsü');
ok(/viewport-fit=cover/.test(html) && /env\(safe-area-inset-top/.test(giren.filter(f => f.endsWith('.css')).map(f => oku(f)).join('')), 'güvenli alan: viewport-fit=cover ve env()');
ok(/new URLSearchParams\(\)[\s\S]*\['oda', 'meydan'\]/.test(paket), 'uygulama bağlantısından yalnız oda ve meydan geçmeli');
const yer = f => html.indexOf('<script src="' + f);
ok(yer('js/paket.js') > 0 && ['js/hesap.js', 'js/game.js', 'js/screens.js'].every(f => yer(f) > yer('js/paket.js')) && yer('js/reklam.js') > 0 && yer('js/reklam.js') < yer('js/screens.js'), 'paket.js, hesap.js, game.js ve screens.js\'ten önce yüklenmeli');
// ---------- 5b) paketin kökeni: ad üç yerde aynı (capacitor.config.json, js/online.js, sunucu/wrangler.toml) ----------
// js/online.js paketin kökeninde çalıştırılır: çevrimiçi özellikler açık olmalı
const depo = () => { const d = {}; return { getItem: k => (k in d ? d[k] : null), setItem: (k, v) => { d[k] = String(v); }, removeItem: k => { delete d[k]; } }; };
const ANA = (cfg.server && cfg.server.hostname) || 'localhost', SEMA = { Android: cfg.server.androidScheme || 'https', iOS: cfg.server.iosScheme || 'capacitor' };
ok(/^[a-z0-9-]+\.localhost$/.test(ANA), `server.hostname "${ANA}": sahiplenilemeyen, ayrılmış .localhost altında, "localhost"tan farklı bir ad olmalı`);
const cevrim = (sema, ad, C) => { const W = { localStorage: depo(), sessionStorage: depo(), location: { protocol: sema + ':', hostname: ad, search: '' }, document: { addEventListener() {} }, URL, setTimeout, clearTimeout, Capacitor: C }; W.window = W; vm.createContext(W); vm.runInContext(oku('js/online.js'), W); return W.KuyuOnline; };
const YERLI = { isNativePlatform: () => true, getPlatform: () => 'android' };
ok(cevrim('https', ANA, YERLI).PAKET_ADRES === ANA, 'js/online.js PAKET_ADRES ile server.hostname aynı değil');
for (const p of Object.keys(SEMA)) { const O = cevrim(SEMA[p], ANA, YERLI); ok(O.acik() && O.olcumAcik() && O.denemeGonderilir(), p + ' paketinde skor, ölçüm, oda ve canlı maç kapalı (js/online.js yerelKilit)'); }
ok(!cevrim('http', 'localhost').acik() && !cevrim('https', ANA).acik() && !cevrim('http', ANA, YERLI).acik(), 'geliştirme sayfası gerçek sunucuya açık');
const koken = (/^KOKENLER = "([^"]*)"/m.exec(oku('sunucu/wrangler.toml')) || [])[1] || '';
const KOK_L = koken.split(',').map(x => x.trim());
Object.values(SEMA).map(x => x + '://' + ANA).forEach(k => ok(KOK_L.includes(k), `sunucu/wrangler.toml KOKENLER içinde ${k} yok: pakette sunucu istekleri CORS'a takılır`));
ok(!KOK_L.some(k => /:\/\/(localhost|127\.0\.0\.1|\[::1\])(:|$)/.test(k) || k.startsWith('http:')), 'KOKENLER içinde geliştirme kökeni var');
// Worker yeni KOKENLER ile 24/12/2026'da dağıtıldı (v0.99.172 dosyalarından; ana oturum doğruladı)

// ---------- 5c) kaydın ikinci kopyası ----------
const dep = JSON.parse(oku('package.json')).dependencies, kilit = JSON.parse(oku('package-lock.json')).packages;
ok(/^9\./.test(dep['@capacitor/preferences'] || ''), 'package.json: @capacitor/preferences yok');
Object.keys(dep).forEach(d => ok(/^\d/.test(dep[d]) && (kilit['node_modules/' + d] || {}).version === dep[d], `package-lock.json: ${d} sabit sürümle kilitli değil`));
const ayarG = oku('android/capacitor.settings.gradle'), appG = oku('android/app/capacitor.build.gradle');
Object.keys(dep).filter(d => !/\/(android|core|ios)$/.test(d)).forEach(d => { const g = d.replace('@', '').replace('/', '-'); ok(ayarG.includes(`':${g}'`) && appG.includes(`':${g}'`), 'Android iskeletinde eklenti yok: ' + d + ' ("npx cap sync android")'); });
ok(/var D = P\.Preferences, ANA = 'kuyu\.v2'/.test(paket) && /PILOT\.ANAHTAR : 'kuyu\.v2', ASIL_KEY = KEY/.test(oku('js/game.js')) && /KAYIT = 'kuyu\.v2'/.test(oku('js/hesap.js')), 'kayıt anahtarı js/paket.js, js/game.js ve js/hesap.js içinde aynı olmalı');
ok(!/kuyu\.oturum|hoook\.hesap/.test(paket), 'oturum ya da hesap bilgisi kopyaya girmemeli');
ok(/kayitKilit: function/.test(oku('js/game.js')), 'KuyuGame.kayitKilit yok: geri gelen kaydın üstüne yazılabilir');
{ const c = require('child_process').spawnSync(process.execPath, [path.join(__dirname, 'paket-kopya-test.js')], { encoding: 'utf8' }); ok(c.status === 0, 'tools/paket-kopya-test.js geçmiyor:\n' + c.stdout); }
iste(R.KIMLIK.test === false, 'js/reklam.js test reklam kimlikleriyle (gerçekleri AdMob hesabı açılınca)');
iste(/<data[^>]*android:host=/.test(man), 'uygulama bağlantısı süzgeci manifestte yok (karar: docs/magaza/baglantilar.md)');

// ---------- 6) simgeler ----------
const png = p => { const b = fs.readFileSync(path.join(kok, p)); return { en: b.readUInt32BE(16), boy: b.readUInt32BE(20), alfa: b[25] === 4 || b[25] === 6 }; };
const RES = 'android/app/src/main/res/';
for (const [d, k] of [['mdpi', 1], ['hdpi', 1.5], ['xhdpi', 2], ['xxhdpi', 3], ['xxxhdpi', 4]]) {
  ok(png(RES + 'mipmap-' + d + '/ic_launcher.png').en === 48 * k && png(RES + 'mipmap-' + d + '/ic_launcher_round.png').en === 48 * k, d + ' simge boyu');
  const kat = a => png(RES + 'mipmap-' + d + '/ic_launcher_' + a + '.png'), z = kat('background'), on = kat('foreground'), tek = kat('monochrome');
  ok([z, on, tek].every(x => x.en === 108 * k && x.boy === 108 * k), d + ' uyarlanır simge boyu'); ok(!z.alfa && on.alfa && tek.alfa, d + ' uyarlanır simge: zemin dolu, şekil ve tek renk saydam');
}
for (const f of ['ic_launcher', 'ic_launcher_round']) { const x = oku(RES + 'mipmap-anydpi-v26/' + f + '.xml'); ok(['background', 'foreground', 'monochrome'].every(a => x.includes(`<${a} android:drawable="@mipmap/ic_launcher_${a}"/>`)), f + '.xml üç katman'); }
const GOR = 'docs/magaza/gorseller/';
let g = png(GOR + 'simge-play-512.png'); ok(g.en === 512 && g.boy === 512, 'Play simgesi 512×512');
g = png(GOR + 'simge-appstore-1024.png'); ok(g.en === 1024 && g.boy === 1024 && !g.alfa, 'App Store simgesi 1024×1024, saydamsız');
g = png(GOR + 'one-cikan-1024x500.png'); ok(g.en === 1024 && g.boy === 500 && !g.alfa, 'öne çıkan görsel 1024×500, saydamsız');

// ---------- 7) gizli bilgi: e-posta, özel anahtar (gizlilik metni dışında) ----------
const tara = []; const gez2 = p => { const t = path.join(kok, p); if (fs.statSync(t).isDirectory()) fs.readdirSync(t).forEach(f => gez2(p + '/' + f)); else if (/\.(md|xml|gradle|json|properties|java|js|toml)$/.test(p)) tara.push(p); };
['docs/magaza', 'android', 'capacitor.config.json', 'js'].forEach(gez2);
tara.filter(f => !/\/(build|\.gradle)\/|assets\/public/.test(f)).forEach(f => { const t = oku(f);
  ok(!/[\w.+-]+@(?:gmail|outlook|hotmail|icloud|yahoo)\.\w+/i.test(t), 'e-posta adresi: ' + f);
  ok(!/BEGIN [A-Z ]*PRIVATE KEY|storePassword\s*[=:]?\s*["'][^"']+["']/.test(t), 'anahtar ya da parola: ' + f); });
ok(!tara.some(f => /\.(jks|keystore|p12|p8)$/.test(f)) && !var_('android/app/google-services.json'), 'imza ya da hizmet dosyası depoda');

// ---------- bilgi: ödüllü videonun çağrıldığı yerler (docs/magaza/reklam.md §5 ile karşılaştırılır) ----------
const cagri = []; for (const f of ['js/screens.js', 'js/game.js', 'js/takim.js', 'js/arkadas.js', 'js/canli.js']) oku(f).split('\n').forEach((l, i) => { if (/(^|[^\w.])video\(function|KuyuScreens\.video\(/.test(l)) cagri.push(f + ':' + (i + 1)); });
ok(cagri.length === 8, `ödüllü video çağrı yeri 8 olmalıydı, ${cagri.length} bulundu: reklam.md §5 güncellenmeli`);

console.log(`Paket: ${giren.length} dosya, ${(boyut / 1048576).toFixed(1)} MB · oyun ${s.ad} (kod ${s.kod}) · hedef API ${sayi('targetSdkVersion')}, en düşük ${sayi('minSdkVersion')}`);
console.log('Ödüllü video: ' + cagri.join(' · '));
bekleyen.forEach(b => console.log('  BEKLEYEN: ' + b));
console.log(hata ? `${hata} hata / ${n} denetim` : `Tamam: ${n} denetim, ${bekleyen.length} bekleyen iş`);
process.exit(hata ? 1 : 0);
