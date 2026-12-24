/* Mağaza metinlerinin sınırlarını sayar (docs/magaza/metinler.md içindeki "alan" kutuları). node tools/magaza-metin-say.js
   Karakter: Unicode kod noktası. Anahtar sözcükler bayt (Apple 100 bayt sayar). Kaynaklar belgenin başında (24/12/2026). */
'use strict';
const fs = require('fs'), path = require('path');
const metin = fs.readFileSync(path.join(__dirname, '..', 'docs', 'magaza', 'metinler.md'), 'utf8').replace(/\r/g, '');
const SINIR = { ad: 30, altbaslik: 30, kisa: 80, tanitim: 170, anahtar: 100, uzun: 4000, yenilik: 500 };
const re = /<!-- alan: ([a-z]+)-(en|tr) -->\n```text\n([\s\S]*?)\n```/g;
const gorulen = {}; let m, hata = 0;
while ((m = re.exec(metin))) {
  const [, tur, dil, yazi] = m, sinir = SINIR[tur];
  if (!sinir) { console.log('HATA: bilinmeyen alan', tur); hata++; continue; }
  const n = tur === 'anahtar' ? Buffer.byteLength(yazi, 'utf8') : Array.from(yazi).length, ok = n > 0 && n <= sinir;
  gorulen[tur + '-' + dil] = true; if (!ok) hata++;
  console.log((ok ? '  ' : 'HATA ') + (tur + '-' + dil).padEnd(14) + String(n).padStart(5) + ' / ' + sinir + (tur === 'anahtar' ? ' bayt' : ''));
  if (tur === 'anahtar' && /, |,,|,$/.test(yazi)) { console.log('HATA: anahtar sözcüklerde boşluk ya da boş öğe'); hata++; }
}
for (const t of Object.keys(SINIR)) for (const d of t === 'ad' ? ['en'] : ['en', 'tr']) if (!gorulen[t + '-' + d]) { console.log('HATA: eksik alan', t + '-' + d); hata++; }
console.log(hata ? hata + ' hata' : 'Tamam: bütün metinler sınırın içinde');
process.exit(hata ? 1 : 0);
