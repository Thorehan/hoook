// Ölçüm raporu (v0.99.10): sunucudaki sayaçlardan bölüm bölüm geçme oranı, en çok takılınan bölümler, günlük etkin oyuncu
// ve ertesi gün dönüş. Cloudflare girişi gerekir (sunucu/ klasöründe `npx wrangler@4 login` bir kez).
//   node tools/olcum-rapor.js [gün sayısı, varsayılan 7]
//   node tools/olcum-rapor.js --dosya ornek.json   (wrangler çıktısı dosyadan; deneme için: [ {results: sayaçlar}, {results: oyuncular} ])
// v0.99.65 (Görev 7): Windows'ta kabuk kullanılmaz (eskiden shell: true ile SQL tırnaksız gidiyor, ">=" yönlendirme sayılıp
// sunucu/ altında başıboş dosya oluşuyordu): npx, Node ile doğrudan (npm'in npx-cli.js'i) çağrılır. Yalnız SELECT; yazma yok.
// Yeni bölümler: yeni oyuncu hunisi (yeni → b_ilk 1, 3, 5, 10), sönme kartı (sk_*, v0.99.66), öğretim (og_*, v0.99.67), Kapışma (ks/kr/kc/ko), pass, canlı eşleşme, tür özeti.
//   node tools/olcum-rapor.js 14 --sayfa [rapor.html]   (Görev 102: tek dosyalık sayfa, tools/olcum-sayfa.js; varsayılan olcum-rapor.html, depoya girmez)
// v0.99.86 (Görev 24): kapalı deneme grubu huni raporu (olay_grup tablosu, gün yok; docs/kapali-deneme.md):
//   node tools/olcum-rapor.js --grup d1
//   node tools/olcum-rapor.js --grup d1 --dosya ornek.json   (deneme için: [ {results: grup sayaçları} ]; tools/deneme-test.js)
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
  if (dosya) return JSON.parse(fs.readFileSync(dosya, 'utf8'))[sql.startsWith('SELECT tur') ? 0 : sql.startsWith('SELECT gun, tur') ? 2 : 1].results;
  let out;
  try { out = wrangler(['d1', 'execute', 'hoook-skor', '--remote', '--json', '--command', sql]); }
  catch (e) { console.error('wrangler hatası:\n' + String(e.stderr || e.message).split('\n').slice(0, 12).join('\n')); process.exit(1); }
  return JSON.parse(out.slice(out.indexOf('[')))[0].results;
}

// --grup: yalnız o grubun huni raporu (etiket istemci ve sunucudaki gibi doğrulanır; SQL'e yalnız [a-z0-9]{1,8} girer)
const grupI = process.argv.indexOf('--grup');
if (grupI > 0) {
  const g = String(process.argv[grupI + 1] || '');
  if (!/^[a-z0-9]{1,8}$/.test(g)) { console.error('grup etiketi yalnız harf ve rakam, en çok 8 (ör. --grup d1)'); process.exit(1); }
  grupRapor(g, sorgu(`SELECT tur, bolum, SUM(sayi) AS n, SUM(sure) AS s, SUM(ilerleme) AS il FROM olay_grup WHERE grup = '${g}' GROUP BY tur, bolum`));
  process.exit(0);
}

const sayac = sorgu(`SELECT tur, bolum, SUM(sayi) AS n, SUM(sure) AS s, SUM(ilerleme) AS il FROM olay_sayac WHERE gun >= date('now', '-${GUN} days') GROUP BY tur, bolum`);
const sayfaI = process.argv.indexOf('--sayfa');
const oyuncu = sorgu(`SELECT gun, uid FROM olay_oyuncu WHERE gun >= date('now', '-${GUN + (sayfaI > 0 ? 8 : 1)} days')`);
if (sayfaI > 0) {
  const huni = sorgu(`SELECT gun, tur, bolum, SUM(sayi) AS n FROM olay_sayac WHERE tur GLOB 's_*' AND gun >= date('now', '-${GUN + 8} days') GROUP BY gun, tur, bolum`);
  const hedef = path.resolve(/\.html$/.test(process.argv[sayfaI + 1] || '') ? process.argv[sayfaI + 1] : 'olcum-rapor.html');
  fs.writeFileSync(hedef, require('./olcum-sayfa.js').sayfa({ gunSayi: GUN, bugun: new Date(Date.now() + 108e5).toISOString().slice(0, 10), sayac, oyuncu, huni }));
  console.log('Sayfa yazıldı: ' + hedef); process.exit(0);
}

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

// ---------- v0.99.86 kapalı deneme grubu raporu (Görev 24) ----------
// Küçük grup (5–8 kişi): her oranın yanında ham sayı. "kişi" sayıları cihaz başına bir kez sayılan olaylardan (d_ilk, d_ilkgec,
// yeni, d_donus, dq_*), kimlikten değil. Olay anlamları docs/kapali-deneme.md.
function grupRapor(g, satir) {
  const T = {}; satir.forEach(r => { const k = r.tur + ':' + r.bolum, o = T[k] || (T[k] = { n: 0, s: 0, il: 0 }); o.n += +r.n || 0; o.s += +r.s || 0; o.il += +r.il || 0; });
  const v = (tur, b, a) => (T[tur + ':' + (b || 0)] || { n: 0, s: 0, il: 0 })[a || 'n'];
  const top = (on, a) => Object.keys(T).filter(k => k.slice(0, k.lastIndexOf(':')) === on).reduce((t, k) => t + T[k][a || 'n'], 0);
  const bolumler = on => [...new Set(Object.keys(T).filter(k => k.slice(0, k.lastIndexOf(':')) === on).map(k => +k.slice(k.lastIndexOf(':') + 1)))].sort((a, b) => a - b);
  const oran = (a, b) => b ? `%${Math.round(a / b * 100)} (${a}/${b})` : `– (${a}/0)`;
  const sn = (s, n) => n ? (s / n).toFixed(0) + ' sn' : '–';
  if (!satir.length) { console.log(`Grup ${g}: kayıt yok (bağlantı açılmadı, Worker/göç dağıtılmadı ya da veriler henüz gönderilmedi)`); return; }
  console.log(`Hoook kapalı deneme · grup ${g} · yalnız toplam sayaç (kişi, cihaz, kimlik yok)`);
  // oturum ve dönüş
  // v0.99.87 (Fable kararı): oturum ve dönüş yalnız toplu; gün gün ya da oturum oturum dağılım gösterilmez (küçük grupta kişi seçilmesin)
  const yeni = v('yeni', 0), o1 = v('d_oturum', 1), oTop = top('d_oturum'), dTop = top('d_donus'); // d_oturum bolum 1: ilk oturumu sayılan cihaz
  console.log(`\nKişi (ilk oturumu sayılan cihaz) ${o1} · ilk açılış (yeni) ${yeni} · açılış ${top('acilis')}`);
  console.log(`  oturum toplam ${oTop} · kişi başına ortalama ${o1 ? (oTop / o1).toFixed(1) : '-'} · dönüş (sonraki günlerde açılış) toplam ${dTop} · 2. gün dönen ${v('d_donus', 1) > 0 ? 'var' : 'yok'}`);
  // bölüm hunisi
  const B = [...new Set([].concat(bolumler('d_ilk'), bolumler('d_basla'), bolumler('d_ilkgec'), bolumler('b_gecis'), bolumler('b_olum')))].filter(n => n > 0).sort((a, b) => a - b);
  console.log('\nBölüm · başlayan kişi → ilk kez geçen (oran) · deneme · ort. deneme (ilk geçişe kadar) · deneme geçme oranı · ort. deneme süresi · sönme · çıkış (duraklat → menü)');
  const R = B.map(n => {
    const bas = v('d_ilk', n), gec = v('d_ilkgec', n), den = v('d_basla', n), dg = v('d_ilkgec', n, 's'), bg = v('b_gecis', n);
    const biten = bg + v('b_olum', n) + v('b_terk', n), sure = v('b_gecis', n, 's') + v('b_olum', n, 's') + v('b_terk', n, 's');
    const son = ['su', 'bos', 'kor', 'asagi', 'diger'].reduce((t, k) => t + v('ds_' + k, n), 0), cik = v('d_cik', n);
    console.log(String(n).padStart(4) + ' · ' + String(bas).padStart(3) + ' → ' + String(gec).padStart(3) + ' ' + oran(gec, bas).padEnd(13) + ' · ' + String(den).padStart(4) +
      ' · ' + (gec ? (dg / gec).toFixed(1) : '–').padStart(4) + ' · ' + oran(bg, den).padEnd(14) + ' · ' + sn(sure, biten).padStart(6) + ' · ' + String(son).padStart(4) + ' · ' + String(cik).padStart(3));
    return { n, bas, gec, cik, kalan: Math.max(0, bas - gec) };
  });
  // sönme nedeni
  const SN = [['su', 'su'], ['bos', 'boş yana bastı'], ['kor', 'kor söndü'], ['asagi', 'aşağıdakine tutundu'], ['diger', 'diğer (çok düştü)']], sTop = SN.reduce((t, k) => t + top('ds_' + k[0]), 0);
  console.log('\nSönme nedeni (fener dönüşleri dahil): ' + (sTop ? SN.map(k => k[1] + ' ' + oran(top('ds_' + k[0]), sTop)).join(' · ') : 'kayıt yok'));
  const sB = bolumler('ds_su').concat(bolumler('ds_bos'), bolumler('ds_kor'), bolumler('ds_asagi'), bolumler('ds_diger')).filter((x, i, a) => a.indexOf(x) === i).sort((a, b) => a - b);
  sB.forEach(n => console.log('  ' + String(n).padStart(4) + ': ' + SN.map(k => k[0] + ' ' + v('ds_' + k[0], n)).join(' · ')));
  // en çok bırakılan
  const bir = R.filter(r => r.kalan || r.cik).sort((a, b) => b.kalan - a.kalan || b.cik - a.cik || a.n - b.n).slice(0, 5);
  console.log('\nEn çok bırakılan 5 bölüm (başlayıp henüz geçemeyen kişi · çıkış): ' + (bir.length ? bir.map(r => r.n + ' (' + r.kalan + '/' + r.bas + ' · çıkış ' + r.cik + ')').join(', ') : 'yok'));
  const durdu = R.filter(r => r.gec).map(r => { const s2 = R.find(x => x.n === r.n + 1); return { n: r.n, k: r.gec - (s2 ? s2.bas : 0) }; }).filter(r => r.k > 0).sort((a, b) => b.k - a.k || a.n - b.n).slice(0, 5); // ilerleme sıralı: n'yi geçip n+1'e başlamayan
  if (durdu.length) console.log('Geçip sonrakine başlamayan: ' + durdu.map(r => r.n + ' (' + r.k + ')').join(', '));
  // öğretim
  const ogB = top('og_basla'), ogBi = top('og_bitti'), ogH = Math.round(top('og_bitti', 'il') / 100);
  console.log(`\nÖğretim (1. bölüm rehberi): başlayan ${ogB} · biten ${oran(ogBi, ogB)} · hatasız biten ${oran(ogH, ogBi)} · ort. rehber ${sn(top('og_bitti', 's'), ogBi)}`);
  console.log('  adım hunisi (doğru tutunma): ' + [1, 2, 3, 4, 5].map(n => n + ': ' + v('og_adim', n)).join(' · ') + ' · yanlış: halkaya ' + top('og_halka') + ', başka yere ' + top('og_yanlis') + ', kısa ' + top('og_kisa') + ' · 2–3. bölüm desteği ' + (v('og_tekrar', 2) + v('og_tekrar', 3)));
  // kısa dokunuş, tanıtım, madalya
  console.log('\nKısa dokunuş (ilk 5 bölüm; kanca tutunmadan parmak kalktı) · deneme başına: ' + [1, 2, 3, 4, 5].map(n => n + ': ' + v('d_kisa', n) + ' (' + (v('d_basla', n) ? (v('d_kisa', n) / v('d_basla', n)).toFixed(1) : '–') + ')').join(' · '));
  const tB = bolumler('d_tanitim');
  console.log('Tanıtım kartı, açılıştan "Başla"ya: ' + (tB.length ? tB.map(n => (n ? n + '. bölüm' : 'Günlük/Haftalık') + ' ' + (v('d_tanitim', n, 's') / 10 / v('d_tanitim', n)).toFixed(1) + ' sn (' + v('d_tanitim', n) + ')').join(' · ') : 'kayıt yok'));
  console.log('Yeni madalya (bu cihazda ilk kez): ateşböceği ' + top('dm_ates') + ' · kusursuz ' + top('dm_kusur') + ' · akış ' + top('dm_akis') + (B.length ? ' · bölüm başına: ' + B.filter(n => v('dm_ates', n) + v('dm_kusur', n) + v('dm_akis', n)).map(n => n + ' ' + [v('dm_ates', n), v('dm_kusur', n), v('dm_akis', n)].join('/')).join(', ') : ''));
  // üç soru
  const SQ = [['anla', 'Nasıl oynandığı anlaşıldı mı?', ['evet', 'biraz', 'hayir']], ['zor', 'Zorluk nasıl?', ['kolay', 'tam', 'zor']], ['devam', 'Oynamaya devam eder misin?', ['evet', 'belki', 'hayir']]];
  console.log('\nÜç soru (her kişiye bir kez; atla dahil):');
  SQ.forEach(q => { const t = q[2].concat('atla').reduce((a, c) => a + top('dq_' + q[0] + '_' + c), 0);
    console.log('  ' + q[1].padEnd(28) + ' ' + q[2].concat('atla').map(c => c + ' ' + oran(top('dq_' + q[0] + '_' + c), t)).join(' · ')); });
  // nişan (Görev 24 eki)
  const nis = (on, ad, no) => { const a = top(on + 'atis'); console.log(`  ${ad.padEnd(14)} atış ${a} · aşağı/geri atış ${oran(top(on + 'asagi'), a)} · 200 ms içinde hedefi değişmiş ${oran(top(on + 'degis'), a)}`);
    bolumler(on + 'atis').forEach(n => console.log('    ' + no(n).padEnd(12) + ' atış ' + String(v(on + 'atis', n)).padStart(4) + ' · aşağı ' + oran(v(on + 'asagi', n), v(on + 'atis', n)).padEnd(14) + ' · değişmiş ' + oran(v(on + 'degis', n), v(on + 'atis', n)))); };
  console.log('\nNişan (basış başına; motor kuralı aynı, yalnız ölçüm):');
  nis('ns_', 'Hikâye 1–20', n => n + '. bölüm');
  nis('nk_', 'Kapışma', n => ['Yarış', '30 Saniye', 'Sudan Kaç'][n] || 'mod ' + n);
  const turTop = {}; satir.forEach(r => { turTop[r.tur] = (turTop[r.tur] || 0) + (+r.n || 0); });
  console.log('\nOlay türleri (toplam): ' + Object.keys(turTop).sort().map(t => t + ' ' + turTop[t]).join(', '));
}
