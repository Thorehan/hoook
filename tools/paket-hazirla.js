// Mağaza paketi hazırlığı (Görev 6a, v0.99.64; docs/magaza/paket.md).
//   node tools/paket-hazirla.js          (ya da npm run paket)
// 1) Oyunun web dosyalarını www/ klasörüne kopyalar (Capacitor webDir). Kopyalanmayanlar: docs/, tools/, sunucu/, node_modules/,
//    android/, ios/, www/, .git ve geliştirici dosyaları. Kopya index.html'in yüklediği her dosyayı içermeli (denetlenir).
// 2) Sürüm adı ve kodunu index.html'deki "Hoook v…" etiketinden çıkarır: ad 0.99.64, kod A·1 000 000 + B·1 000 + C (0.99.64 → 99064,
//    1.0.0 → 1000000; hep artar). android/ varsa build.gradle'a, AdMob test uygulama kimliğini strings.xml'e yazar.
// Pages yayınını ve tools/kontrol.js'i etkilemez (www/ git'e girmez).
const fs = require('fs'), path = require('path');
const kok = path.join(__dirname, '..'), hedef = path.join(kok, 'www');
const R = require('../js/reklam.js');

const DAHIL = ['index.html', 'privacy.html', 'terms.html', 'manifest.webmanifest', 'css', 'js', 'assets', 'fonts']; // fonts: v0.99.73
// hesap-sil.js yalnız web'deki hesap-sil.html'in dosyası; o sayfa, sw.js ve vitrin/ pakete girmez (denetim: tools/paket-denetle.js)
const HARIC = /(^|[\\/])(\.DS_Store|Thumbs\.db|dev\.html|hesap-sil\.js)$/;

function surum() {
  const html = fs.readFileSync(path.join(kok, 'index.html'), 'utf8');
  const m = /Hoook v(\d+)\.(\d+)(?:\.(\d+))?/.exec(html);
  if (!m) throw new Error('index.html içinde "Hoook v…" etiketi yok');
  const [A, B, C] = [+m[1], +m[2], +(m[3] || 0)];
  if (B > 999 || C > 999) throw new Error('sürüm parçası 999\'u aşıyor: kod kuralı bozulur');
  return { ad: `${A}.${B}.${C}`, kod: A * 1e6 + B * 1e3 + C };
}
function kopyala(kaynak, varis) {
  const st = fs.statSync(kaynak);
  if (st.isDirectory()) { fs.mkdirSync(varis, { recursive: true }); let n = 0; for (const f of fs.readdirSync(kaynak)) n += kopyala(path.join(kaynak, f), path.join(varis, f)); return n; }
  if (HARIC.test(kaynak)) return 0;
  fs.copyFileSync(kaynak, varis); return 1;
}
function degistir(dosya, fn) {
  if (!fs.existsSync(dosya)) return false;
  const eski = fs.readFileSync(dosya, 'utf8'), yeni = fn(eski);
  if (yeni !== eski) fs.writeFileSync(dosya, yeni);
  return true;
}

if (require.main === module) {
  const s = surum();
  fs.rmSync(hedef, { recursive: true, force: true }); fs.mkdirSync(hedef);
  let adet = 0; for (const d of DAHIL) adet += kopyala(path.join(kok, d), path.join(hedef, d));
  // kopya tam mı: index.html'in yüklediği her yerel dosya www/'de olmalı
  const html = fs.readFileSync(path.join(hedef, 'index.html'), 'utf8');
  const eksik = [...html.matchAll(/(?:src|href)="([^"#:]+?)(?:\?v=[\d.]+)?"/g)].map(m => m[1]).filter(f => !fs.existsSync(path.join(hedef, f)));
  if (eksik.length) { console.log('HATA: www/ içinde eksik: ' + eksik.join(', ')); process.exit(1); }
  fs.writeFileSync(path.join(hedef, 'surum.json'), JSON.stringify({ ad: s.ad, kod: s.kod }) + '\n');
  console.log(`www/: ${adet} dosya · sürüm ${s.ad} (kod ${s.kod})`);

  // android/ varsa: sürüm ve AdMob uygulama kimliği (yalnız reklam.js → KIMLIK'ten)
  const gradle = path.join(kok, 'android', 'app', 'build.gradle');
  if (degistir(gradle, t => t.replace(/versionCode \d+/, 'versionCode ' + s.kod).replace(/versionName "[^"]*"/, `versionName "${s.ad}"`))) console.log('android/app/build.gradle: versionCode ' + s.kod + ', versionName ' + s.ad);
  const strings = path.join(kok, 'android', 'app', 'src', 'main', 'res', 'values', 'strings.xml');
  if (degistir(strings, t => /name="admob_app_id"/.test(t)
    ? t.replace(/(<string name="admob_app_id">)[^<]*(<\/string>)/, `$1${R.KIMLIK.android.uygulama}$2`)
    : t.replace('</resources>', `    <string name="admob_app_id">${R.KIMLIK.android.uygulama}</string>\n</resources>`))) console.log('strings.xml: admob_app_id ' + (R.KIMLIK.test ? '(TEST)' : '(GERÇEK)'));
}
module.exports = { surum, DAHIL, HARIC };
