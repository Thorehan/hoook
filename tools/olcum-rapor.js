// Ölçüm raporu (v0.99.10): sunucudaki sayaçlardan bölüm bölüm geçme oranı, en çok takılınan bölümler, günlük etkin oyuncu
// ve ertesi gün dönüş. Cloudflare girişi gerekir (sunucu/ klasöründe `npx wrangler@4 login` bir kez).
//   node tools/olcum-rapor.js [gün sayısı, varsayılan 7]
//   node tools/olcum-rapor.js --dosya ornek.json   (wrangler çıktısı dosyadan; deneme için: [ {results: sayaçlar}, {results: oyuncular} ])
// v0.99.65 (Görev 7): Windows'ta kabuk kullanılmaz (eskiden shell: true ile SQL tırnaksız gidiyor, ">=" yönlendirme sayılıp
// sunucu/ altında başıboş dosya oluşuyordu): npx, Node ile doğrudan (npm'in npx-cli.js'i) çağrılır. Yalnız SELECT; yazma yok.
// Yeni bölümler: yeni oyuncu hunisi (yeni → b_ilk 1, 3, 5, 10), sönme kartı (sk_*, v0.99.66), öğretim (og_*, v0.99.67), Kapışma (ks/kr/kc/ko), pass, canlı eşleşme, tür özeti.
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const GUN = +process.argv.find(a => /^\d+$/.test(a)) || 7;
const dosya = process.argv.includes('--dosya') ? process.argv[process.argv.indexOf('--dosya') + 1] : null;

function wrangler(args) {
  const secenek = { cwd: path.join(__dirname, '../sunucu'), encoding: 'utf8', maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'pipe'] };
  if (process.platform !== 'win32') return execFileSync('npx', ['--yes', 'wrangler@4', ...args], secenek);
  // Windows: npx.cmd kabuksuz çalıştırılamaz; kabukla da argümanlar tırnaklanmaz. npm'in kendi npx-cli.js'i Node ile çağrılır.
  const npx = path.join(path.dirname(process.execPath), 'node_modules', 'npm', 'bin', 'npx-cli.js');
  if (!fs.existsSync(npx)) throw new Error('npx-cli.js bulunamadı (' + npx + '); Node ile birlikte gelen npm gerekir');
  return execFileSync(process.execPath, [npx, '--yes', 'wrangler@4', ...args], secenek);
}
function sorgu(sql) {
  if (!/^\s*SELECT\b/i.test(sql)) throw new Error('rapor yalnız SELECT çalıştırır');
  if (dosya) return JSON.parse(fs.readFileSync(dosya, 'utf8'))[sql.startsWith('SELECT tur') ? 0 : 1].results;
  let out;
  try { out = wrangler(['d1', 'execute', 'hoook-skor', '--remote', '--json', '--command', sql]); }
  catch (e) { console.error('wrangler hatası:\n' + String(e.stderr || e.message).split('\n').slice(0, 12).join('\n')); process.exit(1); }
  return JSON.parse(out.slice(out.indexOf('[')))[0].results;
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

// v0.99.65 yeni oyuncu hunisi: bu cihazda ilk açılış (yeni) → bölümü ilk kez geçen (b_ilk). Aynı oyuncunun farklı günleri
// toplanır, bir kişi bir bölümü bir kez geçer; uygulama silinip kurulursa yeniden "yeni" sayılır. v0.99.65'ten önceki oyuncular
// "yeni" sayılmaz ama bölüm ilk geçişleri sayılır: ilk günlerde 1. basamak "yeni"den büyük görünebilir.
const say = (tur, bolum) => sayac.filter(r => r.tur === tur && (bolum == null || r.bolum === bolum)).reduce((t, r) => t + r.n, 0);
const yeni = say('yeni'), huni = [1, 3, 5, 10].map(n => [n, say('b_ilk', n)]);
if (yeni || huni.some(h => h[1])) {
  console.log('\nYeni oyuncu hunisi (ilk açılış → bölümü ilk kez geçen):');
  console.log('  ilk açılış  ' + String(yeni).padStart(5));
  huni.forEach(([n, k]) => console.log('  ' + (n + '. bölüm').padEnd(11) + String(k).padStart(5) + (yeni ? ' (' + yuzde(k / yeni).trim() + ')' : '')));
}

// v0.99.66 (Görev 8) sönme kartı: Hikâye 1–6'da ilk düşüş sönmesinde bir kez, nedene göre (boş yana / aşağıdakine / çok düştün).
// hatırlatma = aynı bölümde 3. sönmede asılı etiket; geçti = kartı gören oyuncu o bölümü (ilk kez) geçti.
const skSat = [1, 2, 3, 4, 5, 6].map(n => ({ n, bos: say('sk_bos', n), asagi: say('sk_asagi', n), genel: say('sk_genel', n), hatir: say('sk_hatir', n), gecti: say('sk_gecti', n) }))
  .filter(r => r.bos + r.asagi + r.genel + r.hatir + r.gecti);
if (skSat.length) {
  console.log('\nSönme kartı (bölüm · boş yana · aşağıdakine · çok düştün · hatırlatma · geçti / gösterilen):');
  skSat.forEach(r => { const g = r.bos + r.asagi + r.genel;
    console.log(String(r.n).padStart(4) + ' · ' + [r.bos, r.asagi, r.genel, r.hatir, r.gecti].map(x => String(x).padStart(5)).join(' · ') + (g ? ' (' + yuzde(r.gecti / g).trim() + ')' : '')); });
}

// v0.99.67 (Görev 9) öğretim: 1. bölüm adım adım el. basla = rehber açıldı (oturumda bir kez), adim n = n. doğru tutunmaya varan (huni 1–5),
// bitti: ilerleme 100 = hatasız bitti (5 doğru, son ikisi hatasız), 0 = tavandan (10 tutunma ya da bölüm bitti); sure = rehberde geçen sn.
// halka / yanlis / kisa = tutunma no'ya göre yanlış dokunuş (halkaya 60 birim içinde / başka yere / kanca tutunmadan parmak kalktı;
// tutunma başına türü en çok 3). tekrar = 2–3. bölümde "buraya" desteği. Yanında 1. bölümün b_ilk ve b_olum sayıları.
const ogSat = (tur, b) => sayac.filter(r => r.tur === tur && (b == null || r.bolum === b));
const ogTop = (tur, b, k) => ogSat(tur, b).reduce((t, r) => t + (r[k || 'n'] || 0), 0);
const ogBasla = ogTop('og_basla'), ogBitti = ogTop('og_bitti');
if (ogBasla || ogBitti) {
  const hatasiz = Math.round(ogTop('og_bitti', null, 'il') / 100);
  console.log('\nÖğretim (1. bölüm adım adım el):');
  console.log('  başlayan ' + ogBasla + ' · biten ' + ogBitti + (ogBasla ? ' (' + yuzde(ogBitti / ogBasla).trim() + ')' : '') +
    ' · hatasız biten ' + hatasiz + (ogBitti ? ' (' + yuzde(hatasiz / ogBitti).trim() + ')' : '') +
    ' · ort. rehber süresi ' + (ogBitti ? (ogTop('og_bitti', null, 's') / ogBitti).toFixed(0) : '–') + ' sn');
  console.log('  adım hunisi (doğru tutunma 1–5): ' + [1, 2, 3, 4, 5].map(n => n + ': ' + ogTop('og_adim', n)).join(' · '));
  const tsat = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => ({ n, h: ogTop('og_halka', n), y: ogTop('og_yanlis', n), k: ogTop('og_kisa', n) })).filter(r => r.h + r.y + r.k);
  if (tsat.length) {
    console.log('  yanlış dokunuş (tutunma no · halkaya · başka yere · kısa dokunuş):');
    tsat.forEach(r => console.log('  ' + String(r.n).padStart(4) + ' · ' + [r.h, r.y, r.k].map(x => String(x).padStart(5)).join(' · ')));
  }
  console.log('  2–3. bölüm desteği: 2. bölüm ' + ogTop('og_tekrar', 2) + ' · 3. bölüm ' + ogTop('og_tekrar', 3));
  console.log('  1. bölüm yanında: ilk kez geçen (b_ilk) ' + say('b_ilk', 1) + ' · sönme (b_olum) ' + say('b_olum', 1));
}

['g', 'h'].forEach(k => {
  const ad = k === 'g' ? 'Günlük' : 'Haftalık', r = t => (sayac.find(x => x.tur === k + '_' + t) || { n: 0 }).n;
  const top = r('kosu') + r('olum') + r('terk');
  if (top) console.log(`${ad} Kuyu: ${top} koşu (biten ${r('kosu')}, sönen ${r('olum')}, bırakılan ${r('terk')})`);
});

// v0.99.65 Kapışma: tür × mod başına başlayan (geri sayım bitti), biten (sonuç), terk (oyuncu çıktı), kopuk (başladı ama sonucu
// gelmedi: uygulama kapandı, bağlantı koptu), kazanma oranı (bitenlerde), ortalama maç süresi. bolum = mod no.
const KTIP = [['ks', 'Bot sıradan'], ['kr', 'Bot Ranked'], ['kc', 'Canlı'], ['ko', 'Arkadaş odası']], KMOD = ['Yarış', '30 Saniye', 'Sudan Kaç'];
const kSat = [];
KTIP.forEach(([t, ad]) => [0, 1, 2].forEach(m => {
  const g = u => sayac.filter(r => r.tur === t + '_' + u && r.bolum === m).reduce((a, r) => ({ n: a.n + r.n, s: a.s + r.s, il: a.il + r.il }), { n: 0, s: 0, il: 0 });
  const b = g('basla'), bi = g('bitti'), te = g('terk');
  if (b.n || bi.n || te.n) kSat.push({ ad, mod: KMOD[m], b, bi, te });
}));
if (kSat.length) {
  console.log('\nKapışma (başlayan · biten · terk · kopuk · kazanma · ort. süre):');
  kSat.forEach(k => console.log('  ' + k.ad.padEnd(14) + k.mod.padEnd(10) + String(k.b.n).padStart(5) + ' · ' + String(k.bi.n).padStart(5) + ' · ' + String(k.te.n).padStart(4) +
    ' · ' + String(Math.max(0, k.b.n - k.bi.n - k.te.n)).padStart(4) + ' · ' + (k.bi.n ? yuzde(k.bi.il / 100 / k.bi.n) : '   -') + ' · ' +
    (k.bi.n + k.te.n ? ((k.bi.s + k.te.s) / (k.bi.n + k.te.n)).toFixed(0) : '-').padStart(3) + ' sn'));
} else console.log('\nKapışma: kayıt yok (v0.99.65 ile başladı; Worker dağıtılana kadar sunucu bu türleri atar)');

// v0.99.60 aylık pass: basamak basamak kaç oyuncu vardı (pass_basamak) ve kaç ücretsiz ödül alındı (pass_odul); bolum = basamak no
const pb = {}, po = {};
sayac.filter(r => r.tur === 'pass_basamak' || r.tur === 'pass_odul').forEach(r => { const m = r.tur === 'pass_basamak' ? pb : po; m[r.bolum] = (m[r.bolum] || 0) + r.n; });
const pbN = Object.keys(pb).map(Number).sort((a, b) => a - b);
const poN = Object.keys(po).map(Number).filter(n => !(n in pb)), pN = [...new Set(pbN.concat(poN))].sort((a, b) => a - b);
if (pN.length) {
  console.log('\nPass basamakları (varış · alınan ücretsiz ödül):');
  pN.forEach(n => console.log('  ' + String(n).padStart(2) + '. basamak: ' + String(pb[n] || 0).padStart(5) + ' · ' + String(po[n] || 0).padStart(5)));
} else console.log('\nPass: kayıt yok (basamağa varan ya da ödül alan olmadı)');

// v0.99.61 genel canlı eşleşme (?canli=1): mod başına gerçek rakip bulunan (k_eslesme) ve 15 sn'de bota düşen (k_bot) aramalar;
// bolum = mod no (0 Yarış, 1 30 Saniye, 2 Sudan Kaç), sure = bekleme saniyesi
const ke = {}, kb = {};
sayac.filter(r => r.tur === 'k_eslesme' || r.tur === 'k_bot').forEach(r => { const m = r.tur === 'k_eslesme' ? ke : kb, x = m[r.bolum] || (m[r.bolum] = { n: 0, s: 0 }); x.n += r.n; x.s += r.s; });
if (Object.keys(ke).length || Object.keys(kb).length) {
  console.log('\nCanlı eşleşme (gerçek rakip · ort. bekleme · bota düşen):');
  [0, 1, 2].forEach(i => { const e = ke[i] || { n: 0, s: 0 }, b = kb[i] || { n: 0, s: 0 }; if (e.n || b.n) console.log('  ' + KMOD[i].padEnd(10) + String(e.n).padStart(5) + ' · ' + (e.n ? (e.s / e.n).toFixed(1) : '-').padStart(5) + ' sn · ' + String(b.n).padStart(5) + (e.n + b.n ? ' (' + yuzde(e.n / (e.n + b.n)).trim() + ' gerçek rakip)' : '')); });
}

// tür özeti: hangi olay türlerinden kaç satır geldi (eksik ölçümü görmek için)
const turTop = {}; sayac.forEach(r => { turTop[r.tur] = (turTop[r.tur] || 0) + r.n; });
console.log('\nOlay türleri (toplam): ' + Object.keys(turTop).sort().map(t => t + ' ' + turTop[t]).join(', '));
