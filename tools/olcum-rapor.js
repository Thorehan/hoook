// Ölçüm raporu (v0.99.10): sunucudaki sayaçlardan bölüm bölüm geçme oranı, en çok takılınan bölümler, günlük etkin oyuncu
// ve ertesi gün dönüş. Cloudflare girişi gerekir (sunucu/ klasöründe `npx wrangler@4 login` bir kez).
//   node tools/olcum-rapor.js [gün sayısı, varsayılan 7]
//   node tools/olcum-rapor.js --dosya ornek.json   (wrangler çıktısı dosyadan; deneme için)
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const GUN = +process.argv.find(a => /^\d+$/.test(a)) || 7;
const dosya = process.argv.includes('--dosya') ? process.argv[process.argv.indexOf('--dosya') + 1] : null;

function sorgu(sql) {
  if (dosya) return JSON.parse(fs.readFileSync(dosya, 'utf8'))[sql.startsWith('SELECT tur') ? 0 : 1].results;
  const out = execFileSync('npx', ['wrangler@4', 'd1', 'execute', 'hoook-skor', '--remote', '--json', '--command', sql],
    { cwd: path.join(__dirname, '../sunucu'), encoding: 'utf8', shell: process.platform === 'win32' });
  return JSON.parse(out)[0].results;
}

const sayac = sorgu(`SELECT tur, bolum, SUM(sayi) AS n, SUM(sure) AS s, SUM(ilerleme) AS il FROM olay_sayac WHERE gun >= date('now', '-${GUN} days') GROUP BY tur, bolum`);
const oyuncu = sorgu(`SELECT gun, uid FROM olay_oyuncu WHERE gun >= date('now', '-${GUN + 1} days')`);

// bölüm bölüm: deneme = geçiş + ölüm + terk
const B = {};
sayac.filter(r => r.tur.startsWith('b_')).forEach(r => {
  const b = B[r.bolum] || (B[r.bolum] = { gecis: 0, olum: 0, terk: 0, sure: 0, ilOlum: 0, ilTerk: 0 });
  const t = r.tur.slice(2);
  b[t] += r.n;
  if (t === 'gecis') b.sure += r.s;
  if (t === 'olum') b.ilOlum += r.il;
  if (t === 'terk') b.ilTerk += r.il;
});
const satir = Object.keys(B).map(Number).sort((a, b) => a - b).map(n => {
  const b = B[n], d = b.gecis + b.olum + b.terk;
  return { n, d, oran: d ? b.gecis / d : 0, sure: b.gecis ? b.sure / b.gecis : 0, olum: b.olum, terk: b.terk,
    nerede: b.olum ? b.ilOlum / b.olum : 0 };
});
const yuzde = x => (x * 100).toFixed(0).padStart(3) + '%';

console.log(`Hoook ölçüm · son ${GUN} gün`);
const acilis = sayac.filter(r => r.tur === 'acilis').reduce((t, r) => t + r.n, 0);
const gunler = {}; oyuncu.forEach(r => { (gunler[r.gun] = gunler[r.gun] || new Set()).add(r.uid); });
const gs = Object.keys(gunler).sort();
console.log(`Açılış ${acilis} · günlük etkin oyuncu: ` + gs.map(g => g.slice(5) + ' ' + gunler[g].size).join(', '));
// ertesi gün dönüş: bir gün oynayanların ertesi gün de oynayanı
let don = 0, taban = 0;
for (let i = 0; i < gs.length - 1; i++) { const a = gunler[gs[i]], b = gunler[gs[i + 1]]; taban += a.size; a.forEach(u => { if (b.has(u)) don++; }); }
if (taban) console.log(`Ertesi gün dönüş: ${yuzde(don / taban)} (${don}/${taban})`);

console.log('\nBölüm · deneme · geçme · ort. süre · ölüm (ölümde bölümün neresi) · bırakma');
satir.forEach(r => console.log(String(r.n).padStart(4) + ' · ' + String(r.d).padStart(5) + ' · ' + yuzde(r.oran) + ' · ' + r.sure.toFixed(0).padStart(4) + ' sn · ' +
  String(r.olum).padStart(4) + ' (' + yuzde(r.nerede / 100) + ') · ' + String(r.terk).padStart(4)));

const zor = satir.filter(r => r.d >= 10).sort((a, b) => a.oran - b.oran).slice(0, 10);
if (zor.length) console.log('\nEn çok takılınan (en az 10 deneme): ' + zor.map(r => r.n + ' (' + yuzde(r.oran).trim() + ')').join(', '));
// en çok bırakılan bölüm: oyuncunun ilerlemesinin durduğu yer (sonraki bölümü deneyen azalır)
const enSon = satir.length ? satir[satir.length - 1].n : 0;
if (enSon) console.log('Ulaşılan en ileri bölüm: ' + enSon);

['g', 'h'].forEach(k => {
  const ad = k === 'g' ? 'Günlük' : 'Haftalık', r = t => (sayac.find(x => x.tur === k + '_' + t) || { n: 0 }).n;
  const top = r('kosu') + r('olum') + r('terk');
  if (top) console.log(`${ad} Kuyu: ${top} koşu (biten ${r('kosu')}, sönen ${r('olum')}, bırakılan ${r('terk')})`);
});

// v0.99.60 aylık pass: basamak basamak kaç oyuncu vardı (pass_basamak) ve kaç ücretsiz ödül alındı (pass_odul); bolum = basamak no
const pb = {}, po = {};
sayac.filter(r => r.tur === 'pass_basamak' || r.tur === 'pass_odul').forEach(r => { const m = r.tur === 'pass_basamak' ? pb : po; m[r.bolum] = (m[r.bolum] || 0) + r.n; });
const pbN = Object.keys(pb).map(Number).sort((a, b) => a - b);
if (pbN.length) {
  console.log('\nPass basamakları (varış · alınan ücretsiz ödül):');
  pbN.forEach(n => console.log('  ' + String(n).padStart(2) + '. basamak: ' + String(pb[n]).padStart(5) + ' · ' + String(po[n] || 0).padStart(5)));
}

// v0.99.61 genel canlı eşleşme (?canli=1): mod başına gerçek rakip bulunan (k_eslesme) ve 15 sn'de bota düşen (k_bot) aramalar;
// bolum = mod no (0 Yarış, 1 30 Saniye, 2 Sudan Kaç), sure = bekleme saniyesi
const KMOD = ['Yarış', '30 Saniye', 'Sudan Kaç'], ke = {}, kb = {};
sayac.filter(r => r.tur === 'k_eslesme' || r.tur === 'k_bot').forEach(r => { const m = r.tur === 'k_eslesme' ? ke : kb, x = m[r.bolum] || (m[r.bolum] = { n: 0, s: 0 }); x.n += r.n; x.s += r.s; });
if (Object.keys(ke).length || Object.keys(kb).length) {
  console.log('\nCanlı eşleşme (gerçek rakip · ort. bekleme · bota düşen):');
  [0, 1, 2].forEach(i => { const e = ke[i] || { n: 0, s: 0 }, b = kb[i] || { n: 0, s: 0 }; if (e.n || b.n) console.log('  ' + KMOD[i].padEnd(10) + String(e.n).padStart(5) + ' · ' + (e.n ? (e.s / e.n).toFixed(1) : '-').padStart(5) + ' sn · ' + String(b.n).padStart(5) + (e.n + b.n ? ' (' + yuzde(e.n / (e.n + b.n)).trim() + ' gerçek rakip)' : '')); });
}
