// Duman testi: sözdizimi, sayfanın yüklediği dosyalar, servis çalışanı listesi, sürüm etiketi.
//   node tools/kontrol.js
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const root = path.join(__dirname, '..');
let bad = 0;
const fail = m => { bad++; console.log('  HATA: ' + m); };

// 1) her js dosyası sözdizimi (v0.99.46: js/dil/ sözlükleri de; v0.99.45'te en.js'teki kesme işareti gözden kaçmıştı)
for (const dir of ['js', 'js/dil', 'tools']) for (const f of fs.readdirSync(path.join(root, dir))) {
  if (!f.endsWith('.js')) continue;
  try { execFileSync(process.execPath, ['--check', path.join(root, dir, f)], { stdio: 'pipe' }); } catch (e) { fail(`${dir}/${f} sözdizimi: ${String(e.stderr).split('\n')[0]}`); }
}
if (fs.existsSync(path.join(root, 'sw.js'))) { try { execFileSync(process.execPath, ['--check', path.join(root, 'sw.js')], { stdio: 'pipe' }); } catch (e) { fail('sw.js sözdizimi'); } }

// 1b) aynı ad bir dosyanın en dış kapsamında iki kez tanımlanmasın (v0.99.115: screens.js'te ikinci "var OGR" haritayı boş bırakmıştı).
// Dosyalar tek işlev içinde, iki boşluk girintili; yalnız o girintideki ve girintisiz satırlara bakılır.
for (const dir of ['js']) for (const f of fs.readdirSync(path.join(root, dir))) {
  if (!f.endsWith('.js')) continue;
  const gor = {};
  fs.readFileSync(path.join(root, dir, f), 'utf8').split(/\r?\n/).forEach((l, i) => {
    const m = /^( {2}|)(?:async )?(var|let|const|function)\*? +([\w$].*)$/.exec(l); if (!m) return;
    const ad = [];
    if (m[2] === 'function') ad.push(/^[\w$]+/.exec(m[3])[0]);
    else { let d = 0, q = '', bas = true; for (let k = 0; k < m[3].length; k++) { const c = m[3][k];
      if (q) { if (c === '\\') k++; else if (c === q) q = ''; continue; }
      if (bas) { const a = /^\s*([\w$]+)/.exec(m[3].slice(k)); if (a) { ad.push(a[1]); k += a[0].length - 1; } bas = false; continue; }
      if (c === '/' && m[3][k + 1] === '/') break;
      if (c === "'" || c === '"' || c === '`') q = c; else if ('([{'.includes(c)) d++; else if (')]}'.includes(c)) d--; else if (c === ',' && d === 0) bas = true; else if (c === ';' && d <= 0) break; } }
    for (const a of ad) { const k = m[1].length + a; if (gor[k]) fail(`${dir}/${f}: "${a}" iki kez tanımlı (satır ${gor[k]} ve ${i + 1})`); else gor[k] = i + 1; }
  });
}

// 2) index.html'in yüklediği yerel dosyalar diskte mi, servis çalışanı listesinde mi, sürüm etiketi aynı mı
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
const refs = [...html.matchAll(/(?:src|href)="([^"#:]+?)(\?v=([\d.]+))?"/g)].map(m => ({ file: m[1], v: m[3] }));
const versions = new Set(refs.filter(r => /\.(js|css)$/.test(r.file)).map(r => r.v));
if (versions.size !== 1 || versions.has(undefined)) fail('CSS/JS sürüm etiketleri aynı değil ya da eksik: ' + [...versions].join(', '));
for (const r of refs) {
  if (!fs.existsSync(path.join(root, r.file))) fail(`index.html'deki ${r.file} diskte yok`);
  if (!sw.includes(`'${r.file}'`)) fail(`${r.file} sw.js listesinde yok (internetsiz açılmaz)`);
}
// 2b) web'den silme sayfası (v0.99.142): betikleri diskte, sürüm etiketi oyunla aynı, dış betik yok
const silS = fs.readFileSync(path.join(root, 'hesap-sil.html'), 'utf8'), silB = [...silS.matchAll(/<script src="([^"?]+)(?:\?v=([\d.]+))?"/g)];
if (!silB.length || silB.some(m => !versions.has(m[2]) || !fs.existsSync(path.join(root, m[1])))) fail('hesap-sil.html betikleri: dosya yok ya da sürüm etiketi farklı');
if (/<(?:script|link|img)[^>]+https?:/.test(silS)) fail('hesap-sil.html başka bir sunucudan dosya yüklüyor');
// 2c) kullanım koşulları (v0.99.199, Görev 99): oyundan ve gizlilik sayfasından bağlı, iki dilde aynı madde sayısı, boş yer tutucu ve e-posta yok
{ const ks = fs.readFileSync(path.join(root, 'terms.html'), 'utf8'), gz = fs.readFileSync(path.join(root, 'privacy.html'), 'utf8'), govde = ks.slice(ks.indexOf('</style>')), [en, tr] = govde.split('id="tr"');
  if (!html.includes('href="terms.html"') || !gz.includes('href="terms.html#en"') || !gz.includes('href="terms.html#tr"') || !en.includes('privacy.html#en') || !tr.includes('privacy.html#tr')) fail('kullanım koşulları bağlantısı eksik (index.html, privacy.html, terms.html)');
  if (/class="yer"|\[[^\]]*\]|TODO|doldurul|taslak|\bdraft\b|noindex/i.test(ks.slice(0, ks.indexOf('<style>')) + govde)) fail('terms.html içinde boş yer tutucu ya da taslak yazısı var');
  if (/@/.test(govde)) fail('terms.html içinde e-posta adresi var (iletişim gizlilik sayfasında)');
  if ((en.match(/<h3>/g) || []).length !== 15 || (tr.match(/<h3>/g) || []).length !== 15) fail('terms.html: iki dilde 15 madde olmalı'); }
// 3) servis çalışanı listesindeki her dosya diskte mi
for (const m of sw.matchAll(/'([^'\s]+\.(?:js|css|html|webmanifest|png|webp|woff2))'/g)) {
  if (!fs.existsSync(path.join(root, m[1]))) fail(`sw.js listesindeki ${m[1]} diskte yok`);
}
// 3b) yazı tipleri (v0.99.73): CSS'teki her @font-face dosyası diskte ve servis çalışanı listesinde; Google Fonts isteği yok
for (const f of fs.readdirSync(path.join(root, 'css')).filter(f => f.endsWith('.css'))) {
  const css = fs.readFileSync(path.join(root, 'css', f), 'utf8');
  for (const m of css.matchAll(/url\("?\.\.\/(fonts\/[^")]+)"?\)/g)) {
    if (!fs.existsSync(path.join(root, m[1]))) fail(`css/${f} içindeki ${m[1]} diskte yok`);
    if (!sw.includes(`'${m[1]}'`)) fail(`${m[1]} sw.js listesinde yok (internetsiz açılmaz)`);
  }
}
if (/fonts\.(googleapis|gstatic)\.com/.test(html)) fail('index.html Google Fonts sunucusuna istek atıyor (yazı tipleri fonts/ altında olmalı)');
if (!fs.existsSync(path.join(root, 'fonts', 'OFL.txt'))) fail('fonts/OFL.txt (yazı tipi lisansı) yok');
// 4) manifest simgeleri
const man = JSON.parse(fs.readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8'));
for (const ic of man.icons) if (!fs.existsSync(path.join(root, ic.src))) fail(`manifest simgesi ${ic.src} yok`);

// 5) koşu doğrulama motorunun özeti (Görev 106-B): js/kayit.js → KOSU_MOTOR, motorun, kuyu üreticisinin ve kaydın kod özetidir (yorumlar sayılmaz).
// Bu dosyalardan biri değişince "node tools/kontrol.js --motor" yeni özeti yazar ve Worker da yeniden dağıtılır; dağıtılana dek yeni sayfanın
// koşuları sunucuda "motor-farkli" sayılır, yanlış yakalanmaz.
{ const yol = path.join(root, 'js/kayit.js'), al = f => fs.readFileSync(path.join(root, 'js', f), 'utf8').replace(/\r/g, ''), RE = /KOSU_MOTOR = '([0-9a-f]+)'/;
  const kod = ['engine.js', 'gen.js', 'kayit.js'].map(al).join('\n').replace(RE, '').split('\n').map(l => l.replace(/(^|\s)\/\/.*$/, '').trim()).filter(Boolean).join('\n');
  const oz = require('crypto').createHash('sha256').update(kod).digest('hex').slice(0, 8), src = fs.readFileSync(yol, 'utf8');
  if (process.argv.includes('--motor')) { fs.writeFileSync(yol, src.replace(RE, "KOSU_MOTOR = '" + oz + "'")); console.log('KOSU_MOTOR = ' + oz); }
  else if ((RE.exec(src) || [])[1] !== oz) fail('js/kayit.js KOSU_MOTOR eski: "node tools/kontrol.js --motor" ile yenile (Worker da yeniden dağıtılmalı)'); }

console.log(bad ? `${bad} hata` : `Tamam: sözdizimi, ${refs.length} sayfa bağlantısı, servis çalışanı listesi, manifest simgeleri, sürüm etiketi ${[...versions][0]}`);
process.exit(bad ? 1 : 0);
