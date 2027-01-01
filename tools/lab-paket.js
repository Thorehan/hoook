// Cihaz denemesi paketi (Görev 108): www/ kopyasını çevrimdışı deneme paketine çevirir. Yalnız .github/workflows/lab-apk.yml koşar,
// tools/paket-hazirla.js'ten sonra. Yayındaki sayfaya ve mağaza paketine dokunmaz: yalnız www/index.html değişir (git'e girmez).
//   Sayfa kendi dosyaları dışında hiçbir yere bağlanamaz (Content-Security-Policy; ayrıca fetch kapalı, istatistik izni kapalı):
//   skor, istatistik ve hesap isteği gidemez, oyun ağ yokmuş gibi çalışır.
//   node tools/lab-paket.js [www klasörü] [--kip]     --kip: kendini oynatan deneme (tools/lab-kip.js + js/lab-kosu.js) ve hazır kayıt eklenir
const fs = require('fs'), path = require('path');
const KIP = process.argv.includes('--kip'), kok = process.argv.slice(2).find(a => a !== '--kip') || path.join(__dirname, '..', 'www'), yol = path.join(kok, 'index.html');
let h = fs.readFileSync(yol, 'utf8');
if (h.includes('HOOOK_LAB')) { console.log('zaten deneme paketi'); process.exit(0); }
const bas = '<meta charset="utf-8">', n = h.split(bas).length - 1;
if (n !== 1) { console.log('HATA: index.html başlığı beklendiği gibi değil'); process.exit(1); }
h = h.replace(bas, bas + `
<meta http-equiv="Content-Security-Policy" content="connect-src 'self' blob: data:; frame-src 'none'; form-action 'none'">
<script>window.HOOOK_LAB = 1; window.fetch = function () { return Promise.reject(new Error('lab')); }; try { localStorage.setItem('kuyu.olcum.kapali', '1'); } catch (e) {}</script>`);
if (KIP) {
  const best = {}; for (let i = 1; i <= 60; i++) best[i] = { done: true, stars: 2, ff: 2, time: 30 };
  const kayit = { best, hikayeV: 8, last: 61, maxLevel: 61, kademe: 'hepsi', gunluk: {}, kapGordu: true, muzik: false, mute: true, profile: { name: 'Deneme', method: 'misafir', createdAt: 1 }, cuzdan: { ates: 640, kazanilan: 2400, harcanan: 1760 } };
  h = h.replace("try { localStorage", `try { localStorage.setItem('kuyu.dil', 'tr'); localStorage.setItem('kuyu.v2', ${JSON.stringify(JSON.stringify(kayit)).replace(/</g, '\\u003c')}); localStorage`);
  const son = h.lastIndexOf('</body>'); if (son < 0 || !fs.existsSync(path.join(kok, 'js', 'lab-kosu.js'))) { console.log('HATA: </body> ya da js/lab-kosu.js yok'); process.exit(1); }
  fs.copyFileSync(path.join(__dirname, 'lab-kip.js'), path.join(kok, 'js', 'lab-kip.js'));
  h = h.slice(0, son) + '<script src="js/lab-kosu.js"></script>\n<script src="js/lab-kip.js"></script>\n' + h.slice(son);
}
fs.writeFileSync(yol, h); console.log('www/index.html: çevrimdışı deneme paketi');
