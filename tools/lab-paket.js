// Cihaz denemesi paketi (Görev 108): www/ kopyasını çevrimdışı deneme paketine çevirir. Yalnız .github/workflows/lab-apk.yml koşar,
// tools/paket-hazirla.js'ten sonra. Yayındaki sayfaya ve mağaza paketine dokunmaz: yalnız www/index.html değişir (git'e girmez).
//   Sayfa kendi dosyaları dışında hiçbir yere bağlanamaz (Content-Security-Policy; ayrıca fetch kapalı, istatistik izni kapalı):
//   skor, istatistik ve hesap isteği gidemez, oyun ağ yokmuş gibi çalışır.
//   node tools/lab-paket.js [www klasörü]
const fs = require('fs'), path = require('path');
const yol = path.join(process.argv[2] || path.join(__dirname, '..', 'www'), 'index.html');
let h = fs.readFileSync(yol, 'utf8');
if (h.includes('HOOOK_LAB')) { console.log('zaten deneme paketi'); process.exit(0); }
const bas = '<meta charset="utf-8">', n = h.split(bas).length - 1;
if (n !== 1) { console.log('HATA: index.html başlığı beklendiği gibi değil'); process.exit(1); }
h = h.replace(bas, bas + `
<meta http-equiv="Content-Security-Policy" content="connect-src 'self' blob: data:; frame-src 'none'; form-action 'none'">
<script>window.HOOOK_LAB = 1; window.fetch = function () { return Promise.reject(new Error('lab')); }; try { localStorage.setItem('kuyu.olcum.kapali', '1'); } catch (e) {}</script>`);
fs.writeFileSync(yol, h); console.log('www/index.html: çevrimdışı deneme paketi');
