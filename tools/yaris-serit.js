// Tırmanma yarışı kuyusunun baştan sona tek görüntüsü (uzun şerit, SVG). Görev 38, v0.99.110; docs/yaris.md.
//   node tools/yaris-serit.js [tohum=1] [dosya=yaris-serit.svg]     (ölçek 0,4: 1 m = 8 px; dipte başlangıç, tepede bitiş)
process.env.YARIS = '2';
const fs = require('fs'), Y = require('../js/yaris.js');
const tohum = +process.argv[2] || 1, dosya = process.argv[3] || 'yaris-serit.svg', d = Y.kuyu(tohum), k = 0.4, W = 360 * k, ust = d.bitisY - 120, alt = d.start[1] + 80, H = (alt - ust) * k;
const y = v => ((v - ust) * k).toFixed(1), x = v => (v * k).toFixed(1), RENK = { sarkac: '#c58cff', kor: '#ff7a45', hiz: '#5ec8ff', yay: '#5fd38d' };
const o = ['<svg xmlns="http://www.w3.org/2000/svg" width="' + (W + 150) + '" height="' + H.toFixed(0) + '" viewBox="0 0 ' + (W + 150) + ' ' + H.toFixed(0) + '" font-family="system-ui,sans-serif">',
  '<rect width="' + (W + 150) + '" height="' + H.toFixed(0) + '" fill="#12161c"/>', '<rect x="0" y="0" width="' + W + '" height="' + H.toFixed(0) + '" fill="#1c232b"/>'];
d.parcalar.forEach((b, i) => {
  o.push('<rect x="0" y="' + y(b.ust) + '" width="' + W + '" height="' + ((b.alt - b.ust) * k).toFixed(1) + '" fill="' + (i % 2 ? '#1c232b' : '#20282f') + '"/>');
  if (b.catal) { const sol = b.catal.kolay === 'sol'; o.push('<rect x="' + (sol ? 0 : W / 2) + '" y="' + y(b.catal.ust) + '" width="' + W / 2 + '" height="' + ((b.catal.alt - b.catal.ust) * k).toFixed(1) + '" fill="#2f4a36" opacity=".55"/>');
    o.push('<rect x="' + (sol ? W / 2 : 0) + '" y="' + y(b.catal.ust) + '" width="' + W / 2 + '" height="' + ((b.catal.alt - b.catal.ust) * k).toFixed(1) + '" fill="#5a2f2f" opacity=".55"/>'); }
  o.push('<line x1="0" x2="' + (W + 150) + '" y1="' + y(b.alt) + '" y2="' + y(b.alt) + '" stroke="#3a4652" stroke-width="1"/>');
  o.push('<text x="' + (W + 6) + '" y="' + (+y(b.alt) - 6) + '" fill="#c9d4de" font-size="11">' + (i + 1) + '. ' + b.ad + ' · ' + b.tur + (b.catal ? ' (kolay ' + b.catal.kolay + ')' : '') + '</text>');
});
d.rects.filter(r => r[4] === 'w').forEach(r => o.push('<rect x="' + x(r[0]) + '" y="' + y(r[1]) + '" width="' + x(r[2]) + '" height="' + (r[3] * k).toFixed(1) + '" fill="#a0703c"/>'));
d.rings.forEach(r => o.push('<circle cx="' + x(r[0]) + '" cy="' + y(r[1]) + '" r="5" fill="none" stroke="' + (RENK[r[2]] || '#f0a54a') + '" stroke-width="2.2"/>'));
o.push('<line x1="0" x2="' + W + '" y1="' + y(d.bitisY) + '" y2="' + y(d.bitisY) + '" stroke="#fff" stroke-width="3" stroke-dasharray="6 4"/>');
o.push('<text x="' + (W + 6) + '" y="' + (+y(d.bitisY) + 4) + '" fill="#fff" font-size="12" font-weight="700">BİTİŞ ' + Math.floor(d.bitisM) + ' m</text>');
o.push('<rect x="0" y="' + y(d.start[1] + 20) + '" width="' + W + '" height="24" fill="#3a3f46"/><text x="' + (W + 6) + '" y="' + y(d.start[1] + 10) + '" fill="#c9d4de" font-size="11">başlangıç · tohum ' + tohum + '</text>');
o.push('<text x="4" y="14" fill="#c9d4de" font-size="9">yeşil: kolay yol · kırmızı: zor yol · mor sarkaç · turuncu kor · mavi hız · yeşil halka yay · kahve ahşap</text>', '</svg>');
fs.writeFileSync(dosya, o.join('\n')); console.log(dosya, d.parcalar.length + ' parça', Math.floor(d.bitisM) + ' m', Math.round(H) + ' px');
