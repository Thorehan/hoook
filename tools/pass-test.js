// Aylık pass (v0.99.60, İstişare 12) birim testi: node tools/pass-test.js
// PP tablosu ve azalma, 150 PP basamak, ön sezon (15 basamak, rozet yok), 30. basamakta sade rozet, ödül alma,
// ücretli şerit kilitli, pass kutusu günlük kutu sınırına ve pass altını günlük altın tavanına sayılmaz,
// ay geçişinde alınmamış ödüllerin bekleyene gitmesi ve sezon sonu kartında verilmesi, saat geri alınınca sezonun geri gitmemesi.
const P = require('../js/pass.js');
const E = require('../js/ekonomi.js');
let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('HATA:', m); } };
const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
const yeni = () => E.ensure({ best: {} });

// ---------- sezonlar ----------
const ON = P.sezon('2026-12'), OC = P.sezon('2027-01'), SB = P.sezon('2027-02'), MR = P.sezon('2027-03'), NS = P.sezon('2027-04'), MY = P.sezon('2027-05'), BOS = P.sezon('2027-06');
ok(ON.onSezon && ON.adet === 15 && ON.ad === 'Kış Işığı', 'Aralık ön sezon 15 basamak');
ok(!OC.onSezon && OC.adet === 30 && OC.ad === 'Buz Feneri' && OC.gorunum.length === 6, 'Ocak Buz Feneri 30 basamak, 6 görünüm');
ok(P.sezon('2026-11').onSezon, 'ilk sezondan önceki her ay ön sezon');
ok(BOS.adet === 30 && BOS.gorunum.length === 0 && P.odul(BOS, 1, 'p')[0].id === null, 'içeriği yazılmamış ay: görünüm yerleri boş (Yakında)');
// ödüller
ok(P.odul(ON, 15, 'u').every(o => o.t !== 'g'), 'ön sezon 15. basamakta rozet yok');
ok(P.odul(ON, 1, 'p').length === 0 && P.toplam(ON, 'p').a === 0, 'ön sezonda ücretli şerit yok');
ok(P.odul(ON, 16, 'u').length === 0, 'ön sezonda 16. basamak yok');
const o30 = P.odul(OC, 30, 'u');
ok(o30.length === 2 && o30[0].t === 'g' && o30[0].id === 'rozet-kar-sade' && o30[1].t === 'al' && o30[1].n === 10, 'Ocak ücretsiz 30: sade rozet + 10 altın');
ok(P.odul(OC, 24, 'p')[0].id === 'rozet-kar' && P.odul(OC, 30, 'p')[0].id === 'kr-buz', 'ücretli 24 süslü rozet, 30 karakter');
const TU = P.toplam(OC, 'u'), TP = P.toplam(OC, 'p');
ok(TU.a === 690 && TU.al === 40 && TU.kutu === 2 && TU.g.length === 1, 'ücretsiz toplam 690 ateşböceği, 40 altın, 2 kutu, 1 rozet: ' + JSON.stringify(TU));
ok(TP.g.length === 6 && TP.a === 960 && TP.al === 200 && P.odul(OC, 10, 'p')[0].t === 'a', 'ücretli 6 görünüm, 960 ateşböceği, 200 altın: ' + JSON.stringify(TP));
['2027-01', '2027-02', '2027-03', '2027-04', '2027-05', '2027-12'].forEach(ay => { for (let no = 1; no <= 30; no++) ok(P.odul(P.sezon(ay), no, 'p').every(o => ['a', 'al', 'g'].includes(o.t)), ay + ' ücretli ' + no + ': rastgele ödül yok'); });
{ // Ocak tablosu değişti: ücretli şerit kimseye açık değil; açık olsaydı da 10. basamak bir kez verilir, alınan geri gitmez
  const k = yeni(); P.kayit(k, '2027-01').pp = 150 * 12; ok(P.al(k, '2027-01', '2027-01-12', 10, 'p', rnd).neden === 'kilitli', 'ücretli 10. basamak kilitli');
  const eski = yeni(); P.kayit(eski, '2027-01').pp = 150 * 12; P.hakKur({ acik: true }); P.hakYaz({ durum: 'aktif', bitis: Date.now() + 9e8, yenilenir: true, simdi: Date.now() }); eski.pass.alinan.p = [10]; eski.dolap.sahip.push('ip-altin'); // kutuyu eski tabloyla almış
  const once = JSON.stringify([eski.cuzdan, eski.dolap]);
  ok(P.al(eski, '2027-01', '2027-01-12', 10, 'p', rnd).neden === 'alindi' && JSON.stringify([eski.cuzdan, eski.dolap]) === once, 'eski tabloyla alınmış 10. basamak yeniden verilmez, eşya geri alınmaz');
  P.kayit(eski, '2027-02'); ok(P.bekleyenSon(eski).odul.filter(o => o.t === 'a' && o.n === 150).length === 0 && eski.dolap.sahip.includes('ip-altin'), 'sezon sonunda da ikinci kez verilmez');
  const acik = yeni(); P.kayit(acik, '2027-01').pp = 150 * 12; const a0 = acik.cuzdan.ates;
  ok(P.al(acik, '2027-01', '2027-01-12', 10, 'p', rnd).ok && acik.cuzdan.ates === a0 + 150 && !P.al(acik, '2027-01', '2027-01-12', 10, 'p', rnd).ok, 'açık şeritte 150 ateşböceği bir kez');
  P.hakKur({ acik: false }); // bundan sonrası bugünkü oyun: anahtar kapalı
}
ok(new Set(TP.g.concat(TU.g)).size === 7, 'ayda 7 çizim');
// sezon eşyaları katalogda: etkinlikli (Market'te, kutuda satılmaz), sezon alanı var
[...TP.g, ...TU.g].forEach(id => { const it = E.item(id); ok(it && it.etkinlik && it.sezon === '2027-01' && !E.satilir(it), id + ' katalogda, satılmaz'); });
ok(!E.satilikTurler().includes('cerceve') && !E.satilikTurler().includes('rozet'), 'Market sekmelerinde çerçeve ve rozet yok (satılık yok)');

// ---------- PP ve basamak ----------
ok(P.basamak(149, 30) === 0 && P.basamak(150, 30) === 1 && P.basamak(99999, 30) === 30 && P.basamak(99999, 15) === 15, 'eşit 150 PP basamak, tavan');
let s = yeni();
const G = '2027-01-10', AY = '2027-01';
let r = P.olay(s, AY, G, 'gorev', { tier: 2 });
ok(r.pp === 50 && s.pass.pp === 50 && r.once.basamak === 0 && r.adet === 30, 'zor görev 50 PP');
ok(P.olay(s, AY, G, 'gorev', { tier: 0 }).pp === 30 && P.olay(s, AY, G, 'gorev', { tier: 1 }).pp === 40, 'kolay 30, orta 40');
r = P.olay(s, AY, G, 'bolum', { yeni: true, madalya: 2 });
ok(r.pp === 12, 'yeni bölüm 6 + 2 madalya 6 = 12');
ok(P.olay(s, AY, G, 'bolum', { yeni: false, madalya: 0 }).pp === 0, 'tekrar koşu 0');
// Günlük: 10, 5, 2, 2; bitiş günde bir kez 12; yıldız 4
const gun = [1, 2, 3, 4].map(() => P.olay(s, AY, G, 'gunluk', { bitti: true, yeniYildiz: 0 }).pp);
ok(gun.join() === '22,5,2,2', 'Günlük azalma ve bitiş günde bir: ' + gun);
ok(P.olay(s, AY, G, 'gunluk', { yeniYildiz: 1 }).pp === 6, 'yeni yıldız +4');
// Haftalık: günün ilk koşusu 10, sonrakiler 2; yıldız 8
const hf = [1, 2, 3].map(() => P.olay(s, AY, G, 'haftalik', {}).pp);
ok(hf.join() === '10,2,2', 'Haftalık azalma: ' + hf);
ok(P.olay(s, AY, G, 'haftalik', { yeniYildiz: 1 }).pp === 10, 'hafta yıldızı +8');
// Kapışma: 1–5 tam, 6–10 yarım, sonrası beşte bir; terk 0 ve sayılmaz
const kp = [];
for (let i = 0; i < 12; i++) kp.push(P.olay(s, AY, G, 'kapisma', { sonuc: 'galip' }).pp);
ok(kp.join() === '12,12,12,12,12,6,6,6,6,6,2,2', 'Kapışma azalma: ' + kp);
ok(P.olay(s, AY, G, 'kapisma', { sonuc: 'terk' }).pp === 0 && s.pass.bugun.kapisma === 12, 'terk 0 PP, sayaç artmaz');
ok(P.olay(s, AY, G, 'kapisma', { sonuc: 'yenik' }).pp === 1 && P.olay(s, AY, G, 'kapisma', { sonuc: 'berabere' }).pp === 2, 'yenik 6 × 0,2, berabere 8 × 0,2');
// ertesi gün sayaçlar sıfırlanır
ok(P.olay(s, AY, '2027-01-11', 'gunluk', {}).pp === 10 && P.olay(s, AY, '2027-01-11', 'kapisma', { sonuc: 'galip' }).pp === 12, 'ertesi gün azalma baştan');

// ---------- ödül alma ----------
s = yeni();
P.olay(s, AY, G, 'gorev', { tier: 2 }); // 50
ok(P.al(s, AY, G, 1, 'u', rnd).neden === 'gelecek', 'geçilmemiş basamak alınmaz');
s.pass.pp = 150 * 12; // 12. basamak (kutu)
let d = P.durum(s, AY);
ok(d.basamak === 12 && d.hazir === 12 && !d.aktif && d.icinde === 0, 'durum: 12 basamak, 12 ödül hazır (ücretli sayılmaz)');
ok(P.al(s, AY, G, 1, 'p', rnd).neden === 'kilitli', 'ücretli şerit kilitli');
const a0 = s.cuzdan.ates;
r = P.al(s, AY, G, 1, 'u', rnd);
ok(r.ok && s.cuzdan.ates === a0 + 15, '1. basamak 15 ateşböceği');
ok(P.al(s, AY, G, 1, 'u', rnd).neden === 'alindi', 'iki kez alınmaz');
// kutu: günlük Market kutusu sınırına sayılmaz, video istemez
s.kutu = { gun: G, acilan: 2, izlenen: 0 }; // bugün Market kutuları bitti
r = P.al(s, AY, G, 12, 'u', rnd);
ok(r.ok && r.verilen[0].t === 'kutu' && r.verilen[0].kutu && s.kutu.acilan === 2, 'pass kutusu açılır, Market kutu sayacı değişmez');
// altın: günlük tavana sayılmaz
const ak = E.altinKayit(s, G); ak.bugun = 10; // tavanda
const al0 = ak.bakiye;
r = P.al(s, AY, G, 5, 'u', rnd);
ok(r.ok && E.altinKayit(s, G).bakiye === al0 + 5 && E.altinKayit(s, G).bugun === 10, 'pass altını tavanda da verilir, tavana sayılmaz');
// hepsini al
const L = P.hepsiniAl(s, AY, G, rnd);
ok(L.length === 9 && P.durum(s, AY).hazir === 0, 'kalan 9 ödül tek seferde');
// 30. basamak: sade rozet dolaba
s.pass.pp = 150 * 30 + 999;
d = P.durum(s, AY);
ok(d.basamak === 30 && d.tamam && d.oran === 1, 'şerit tamam, PP fazlası birikir');
r = P.al(s, AY, G, 30, 'u', rnd);
ok(r.ok && E.sahip(s, 'rozet-kar-sade') && r.verilen[0].yeni, '30. basamak sade rozet dolaba');
ok(!E.sahip(s, 'rozet-kar'), 'süslü rozet verilmedi (ücretli)');

// ---------- basamak anı ----------
s = yeni();
P.olay(s, AY, G, 'gorev', { tier: 2 });
ok(P.anDurum(s, AY).yeni === 0, '0 basamakta an yok');
s.pass.pp = 320;
let an = P.anDurum(s, AY);
ok(an.yeni === 2 && an.hazir === 2, 'iki basamak geçildi: an');
P.anGordu(s, AY);
ok(P.anDurum(s, AY).yeni === 0, 'görüldükten sonra yok');

// ---------- ay değişimi: Aralık ön sezon → Ocak ----------
s = yeni();
P.olay(s, '2026-12', '2026-12-20', 'gorev', { tier: 2 });
s.pass.pp = 150 * 15 + 70; // ön sezon tamam (15)
P.al(s, '2026-12', '2026-12-20', 1, 'u', rnd); P.al(s, '2026-12', '2026-12-20', 2, 'u', rnd); // 2'si alındı, 13 bekliyor
ok(P.durum(s, '2026-12').basamak === 15 && P.durum(s, '2026-12').adet === 15, 'ön sezon 15/15');
// saat geri alındı: sezon geri gitmez (aynı ay kalır)
P.kayit(s, '2026-11');
ok(s.pass.ay === '2026-12' && s.pass.pp === 2320, 'saat geri: sezon geri gitmez');
// Ocak açılışı
d = P.durum(s, '2027-01');
ok(d.ay === '2027-01' && d.pp === 0 && d.basamak === 0 && d.ad === 'Buz Feneri' && d.adet === 30, 'Ocak: şerit sıfırdan');
let bk = P.bekleyenSon(s);
ok(bk && bk.ay === '2026-12' && bk.onSezon && bk.basamak === 15 && bk.odul.length === 13 && bk.odul.every(o => o.t !== 'g'), 'Aralık bekleyeni: 13 alınmamış ödül, rozet yok');
const bekAtes = bk.odul.filter(o => o.t === 'a').reduce((t, o) => t + o.n, 0), bekAlt = bk.odul.filter(o => o.t === 'al').reduce((t, o) => t + o.n, 0);
const at0 = s.cuzdan.ates, alt0 = E.altinKayit(s, '2027-01-01').bakiye;
r = P.sonAl(s, '2027-01-01', rnd);
ok(r && r.sezon.durum === 'alindi' && P.bekleyenSon(s) === null, 'sezon sonu kartında verildi, bir kez');
ok(s.cuzdan.ates >= at0 + bekAtes && E.altinKayit(s, '2027-01-01').bakiye === alt0 + bekAlt, 'bekleyen ateşböceği ve altın verildi (kutu dahil): ' + bekAtes + '/' + bekAlt);
ok(P.sonAl(s, '2027-01-01', rnd) === null, 'ikinci kez verilmez');
ok(s.pass.ozet.length === 1 && s.pass.ozet[0].basamak === 15, 'özet tutuldu');
// Ocak → Şubat: 30. basamak alınmadıysa sade rozet bekleyende
s.pass.pp = 150 * 30;
P.kayit(s, '2027-02');
bk = P.bekleyenSon(s);
ok(bk && bk.ay === '2027-01' && bk.odul.length === 31 && bk.odul.some(o => o.t === 'g' && o.id === 'rozet-kar-sade'), 'Ocak bekleyeni: 30 basamak + sade rozet');
P.sonAl(s, '2027-02-01', rnd);
ok(E.sahip(s, 'rozet-kar-sade'), 'sade rozet sezon sonunda verildi');
// birkaç ay atlanırsa tek geçiş
s = yeni();
P.olay(s, '2027-01', '2027-01-05', 'gorev', { tier: 2 });
P.kayit(s, '2027-04');
ok(s.pass.ay === '2027-04' && s.pass.bekleyen.length === 1 && s.pass.bekleyen[0].odul.length === 0, 'ay atlama: tek bekleyen, basamak yoksa ödül yok');
// PP yoksa bekleyen kaydı açılmaz
s = yeni();
P.kayit(s, '2026-12'); P.kayit(s, '2027-01');
ok(s.pass.bekleyen.length === 0, 'PP yoksa sezon sonu kartı yok');

// ---------- eski kayıt ----------
const eski = E.ensure({ best: { 1: { ff: 3, done: true } }, cuzdan: { ates: 40, harcanan: 0 } });
ok(eski.pass === undefined, 'eski kayıtta pass yok');
d = P.durum(eski, '2026-12');
ok(d.pp === 0 && d.basamak === 0 && eski.pass.ay === '2026-12', 'eski kayıt: kayıt açılır, sıfırdan');
const bozuk = E.ensure({ best: {}, pass: { ay: '2026-12', pp: 300, alinan: null } });
d = P.durum(bozuk, '2026-12');
ok(d.basamak === 2 && Array.isArray(bozuk.pass.alinan.u), 'eksik alanlı kayıt onarılır');
// varsayılan çerçeve ve rozet
ok(E.gorunum(eski) && eski.dolap.kusan.cerceve === 'cerceve-yok' && eski.dolap.kusan.rozet === 'rozet-yok', 'çerçeve ve rozet varsayılan boş');

// ================= SEZON DÖNÜŞÜ DENETİMİ (Aralık ön sezonu → Ocak "Buz Feneri" → Şubat; 24/12/2026) =================
// bilinen(): bu dosyada düzeltilemeyen (js/pass.js dışındaki) kusur. Test takımını kırmaz; kusur sürüyorsa yazar, düzelince haber verir.
const fs = require('fs'), path = require('path');
const R = require('../js/rank.js'), H = require('../js/hesap.js');
const oku = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const bilinenler = [];
const bilinen = (duzeldi, m) => { bilinenler.push((duzeldi ? 'DÜZELMİŞ (testi kesin yap): ' : 'BİLİNEN KUSUR: ') + m); };
const kopya = o => JSON.parse(JSON.stringify(o));

// ---------- 1. saat: oyunun kendi ay ve gün işlevleri (js/game.js'ten okunur), farklı saat dilimlerinde ----------
const oyun = oku('js/game.js'), ekran = oku('js/screens.js');
const satir = b => { const L = oyun.split('\n').find(x => x.trim().startsWith(b)); ok(L, 'game.js içinde bulunamadı: ' + b); return L || ''; };
const saatKur = new Function('Date', 'PASS_AY', satir('var GUN_KAYMA') + '\n' + satir('function todayKey') + '\n' + satir('function passAy') + '\nreturn { ay: passAy, gun: todayKey };');
const TZ0 = process.env.TZ;
function saatte(tz, iso) { // o saat diliminde, o anda oyunun gördükleri
  process.env.TZ = tz; const ms = Date.parse(iso);
  class D extends Date { constructor(...a) { if (a.length) super(...a); else super(ms); } static now() { return ms; } }
  const S = saatKur(D, null), t = new D();
  return { ay: S.ay(), gun: S.gun(), rank: R.ayAnahtar(t), kalan: P.kalanGun(t), rankKalan: R.kalanGun(t), passAy: P.ayAnahtar(t) };
}
const trOnce = saatte('Europe/Istanbul', '2026-12-31T20:59:59Z'), trSonra = saatte('Europe/Istanbul', '2026-12-31T21:00:00Z');
ok(trOnce.ay === '2026-12' && trOnce.gun === '2026-12-31' && trOnce.rank === '2026-12' && trOnce.kalan === 1, 'Türkiye 23:59:59: Aralık, son gün ' + JSON.stringify(trOnce));
ok(trSonra.ay === '2027-01' && trSonra.gun === '2027-01-01' && trSonra.rank === '2027-01' && trSonra.kalan === 31, 'Türkiye 00:00: ay, gün ve rank birlikte döner ' + JSON.stringify(trSonra));
const ny = saatte('America/New_York', '2026-12-31T21:00:00Z'), tk = saatte('Asia/Tokyo', '2026-12-31T16:00:00Z');
ok(ny.ay === ny.rank && tk.ay === tk.rank, 'pass ve bot rankı her saat diliminde aynı anda döner');
ok([ny, tk].every(x => x.ay === x.gun.slice(0, 7) && x.rank === x.ay && x.rankKalan === x.kalan), 'oyunda pass, rank ve gün Türkiye saatiyle aynı anda döner: New York ' + ny.ay + '/' + ny.rank + '/' + ny.gun + ', Tokyo ' + tk.ay + '/' + tk.rank + '/' + tk.gun);
ok([ny, tk].every(x => x.passAy === x.gun.slice(0, 7)) && ny.kalan === 31 && tk.kalan === 1, 'pass.js ay anahtarı ve kalan gün Türkiye saatiyle: New York ' + ny.kalan + ', Tokyo ' + tk.kalan);
if (TZ0 == null) delete process.env.TZ; else process.env.TZ = TZ0;

// ---------- 2. gece yarısı açık oyun ----------
s = yeni();
P.olay(s, '2026-12', '2026-12-31', 'gorev', { tier: 2 }); s.pass.pp = 150 * 15 - 10; // 14. basamak
P.anGordu(s, '2026-12');
r = P.olay(s, '2027-01', '2027-01-01', 'gunluk', {}); // koşu Aralık'ta başladı, Ocak'ta bitti
ok(r.pp === 10 && r.once.basamak === 0 && r.once.pp === 0 && r.adet === 30 && s.pass.ay === '2027-01' && s.pass.pp === 10, 'gece yarısını aşan koşu: PP yeni aya, önce/sonra yeni şeritte');
ok(P.bekleyenSon(s).basamak === 14 && P.bekleyenSon(s).odul.length === 14, 'Aralık ödülleri bekleyende');
ok(s.pass.gorulen === 0 && P.anDurum(s, '2027-01').yeni === 0, 'yeni ayda basamak anı eski aydan çıkmaz');
// açık kalan Aralık şeridinde 3. basamağa dokunuldu: ödül verilmez ama kaybolmaz da
const a1 = s.cuzdan.ates;
ok(P.al(s, '2027-01', '2027-01-01', 3, 'u', rnd).neden === 'gelecek' && s.cuzdan.ates === a1 && P.bekleyenSon(s).odul.length === 14, 'eski şeritte dokunuş: ödül bekleyende kalır');
ok(P.hepsiniAl(s, '2027-01', '2027-01-01', rnd).length === 0, '"hepsini al" yeni ayda eski ödülü vermez');

// ---------- 3. alınmamış ödüller: her basamakta kayıp ve çift ödeme yok ----------
for (const [ay, sonraki, adet] of [['2026-12', '2027-01', 15], ['2027-01', '2027-02', 30], ['2027-02', '2027-03', 30], ['2027-03', '2027-04', 30], ['2027-04', '2027-05', 30], ['2027-05', '2027-06', 30]]) for (let b = 0; b <= adet; b++) for (const alinan of [0, Math.floor(b / 2), b]) {
  const k = yeni(); P.kayit(k, ay).pp = P.sezon(ay).bedel * b + 7;
  for (let no = 1; no <= alinan; no++) P.al(k, ay, ay + '-15', no, 'u', rnd);
  P.kayit(k, sonraki); P.kayit(k, sonraki); // ikinci okuma bir şey eklemez
  const S = P.sezon(ay); let hak = []; for (let no = alinan + 1; no <= b; no++) hak = hak.concat(P.odul(S, no, 'u'));
  const B = P.bekleyenSon(k);
  if (!(B && B.basamak === b && JSON.stringify(B.odul) === JSON.stringify(hak) && k.pass.bekleyen.length === 1)) ok(false, `bekleyen ${ay} basamak ${b}, alınan ${alinan}`);
}
// kart gösterilip oyun kapatılırsa (sonAl çağrılmadan) ödül durur; kayıt yeniden okununca da
s = yeni(); P.kayit(s, '2026-12').pp = 900; P.kayit(s, '2027-01');
s = kopya(s); E.ensure(s); ok(P.bekleyenSon(s).odul.length === 6 && P.bekleyenSon(s).durum === 'bekliyor', 'kart açıkken kapanan oyun: ödül bekler');
// oyuna uzun ara: iki ay bekleyen birikirse ikisi de sırayla verilir
P.kayit(s, '2027-01').pp = 450; P.kayit(s, '2027-03');
ok(P.sonAl(s, '2027-03-02', rnd).sezon.ay === '2026-12' && P.sonAl(s, '2027-03-02', rnd).sezon.ay === '2027-01' && P.sonAl(s, '2027-03-02', rnd) === null, 'iki bekleyen sezon sırayla, birer kez');

// ---------- 4. kazanılan ve kuşanılan görünümler kalır ----------
s = yeni(); P.kayit(s, '2027-01').pp = 4500; P.al(s, '2027-01', '2027-01-30', 30, 'u', rnd);
const kusandi = E.kusan ? E.kusan(s, 'rozet-kar-sade') : null; const once = kopya(s.dolap);
P.kayit(s, '2027-02'); P.kayit(s, '2027-03');
ok(JSON.stringify(s.dolap) === JSON.stringify(once) && E.sahip(s, 'rozet-kar-sade'), 'sezon dönünce dolap ve kuşanılan aynı');
ok(kusandi === null || s.dolap.kusan.rozet === 'rozet-kar-sade', 'kuşanılan rozet takılı kalır');
s = yeni(); const d0 = kopya(s.dolap), ates0 = s.cuzdan.ates; P.kayit(s, '2026-12').pp = 2250; P.kayit(s, '2027-01');
ok(JSON.stringify(s.dolap) === JSON.stringify(d0) && s.cuzdan.ates === ates0, 'geçişin kendisi cüzdana ve dolaba dokunmaz (yalnız kart verir)');

// ---------- 5. rank sezonu aynı gün ----------
s = yeni(); P.kayit(s, '2026-12').pp = 600; s.rank = R.duzelt(null, '2026-12'); s.rank.puan = 1500; s.rank.enIyi = 4; s.rank.mac = 9;
P.kayit(s, '2027-01'); s.rank = R.duzelt(s.rank, '2027-01');
ok(s.pass.ay === s.rank.ay && P.bekleyenSon(s).ay === R.bekleyenOdul(s.rank).ay && s.rank.puan === 1000, 'pass ve rank birlikte Ocak\'ta; ikisinin de Aralık ödülü bekliyor');
ok(R.odulAl(s.rank) === R.ODUL[4] && R.odulAl(s.rank) === 0 && P.sonAl(s, '2027-01-01', rnd) && P.bekleyenSon(s) === null, 'tek kart: rank altını ve pass ödülü birer kez');
// saat geri: pass yerinde; rank?
s.rank.mac = 1; R.duzelt(s.rank, '2026-12'); P.kayit(s, '2026-12');
ok(s.pass.ay === '2027-01', 'saat bir ay geri: pass Ocak\'ta kalır');
ok(s.rank.ay === '2027-01' && s.rank.puan === 1000, 'rank sezonu da geri gitmez, kademe düşmez (v0.99.171)');
{ // geri giden saat, aynı ay, ileri ay, iki ay atlama; sezon altını bir kez
  const kur = (ay, puan, mac) => { const r = R.duzelt(null, ay); r.puan = puan; r.enIyi = R.kademe(puan); r.mac = mac; return r; }, al = r => { let n = 0, a; while ((a = R.odulAl(r))) n += a; return n; };
  let r = kur('2026-12', 1500, 9), z = JSON.stringify(r);
  R.duzelt(r, '2026-12'); ok(JSON.stringify(r) === z, 'rank, aynı ay: kayıt değişmez');
  for (const a of ['2026-11', '2025-12', '1970-01']) { R.duzelt(r, a); ok(JSON.stringify(r) === z, 'rank, saat geride (' + a + '): kayıt değişmez'); }
  R.duzelt(r, '2027-01'); ok(r.ay === '2027-01' && r.puan === 1000 && r.mac === 0 && r.odul.length === 1, 'rank, ileri ay: Diamond → Platinum, bir ödül');
  let altin = al(r); r.mac = 3; for (const a of ['2026-12', '2027-01', '2026-12', '2027-01']) { R.duzelt(r, a); altin += al(r); }
  ok(altin === R.ODUL[4] && r.puan === 1000 && r.gecmis.length === 1, 'rank: saat dört kez ileri geri alınınca sezon altını bir kez (' + altin + '), kademe aynı');
  r = kur('2026-12', 700, 4); R.duzelt(r, '2027-02'); ok(r.ay === '2027-02' && r.odul.length === 1 && r.gecmis.length === 1 && r.puan === 300, 'rank, iki ay atlama: geçiş bir kez (Gold → Silver)');
  r = kur('2026-12', 700, 4); r.ay = ''; R.duzelt(r, '2027-01'); ok(r.ay === '2027-01' && r.puan === 700 && !r.odul.length, 'rank, aysız eski kayıt: bugünkü ay yazılır, geçiş yok');
}

// ---------- 6. ileri kaçmış saat ----------
s = yeni(); P.kayit(s, '2027-01').pp = 700; P.al(s, '2027-01', '2027-01-20', 1, 'u', rnd);
P.kayit(s, '2027-09'); // saat 8 ay ileri alındı
P.olay(s, '2027-09', '2027-09-02', 'gorev', { tier: 2 }); s.pass.pp = 320; P.al(s, '2027-09', '2027-09-02', 1, 'u', rnd);
P.kayit(s, '2027-01'); // düzeltildi
ok(s.pass.ay === '2027-01' && s.pass.pp === 320 && s.pass.alinan.u.join() === '1', 'saat aylarca ileri alınıp düzeltilirse pass bugünkü aya döner, PP ve alınanlar kalır');
ok(P.al(s, '2027-01', '2027-01-21', 1, 'u', rnd).neden === 'alindi', 'geri dönüşte alınmış basamak yeniden verilmez');
const bekN = s.pass.bekleyen.length; P.kayit(s, '2027-01'); P.kayit(s, '2026-12'); P.kayit(s, '2020-01'); P.kayit(s, '1970-01');
ok(s.pass.ay === '2027-01' && s.pass.bekleyen.length === bekN, 'bir ay geri ya da bozuk saat (2020, 1970): sezon geri gitmez');

// ---------- 7. iki cihaz, kalıcı hesap (js/hesap.js: kayıt bütün olarak seçilir, birleştirilmez) ----------
s = yeni(); P.kayit(s, '2026-12').pp = 1200; const A1 = kopya(s), B1 = kopya(s);
P.kayit(A1, '2027-01'); // A Ocak'ta açıldı, B hâlâ Aralık
ok(H.imza(A1) !== H.imza(B1), 'ay geçişi anlamlı değişikliktir: sunucuya gider');
P.kayit(B1, '2027-01'); ok(H.imza(A1) === H.imza(B1), 'iki cihaz aynı kayıttan Ocak\'a geçince imzaları aynı: çakışma sorusu çıkmaz');
P.sonAl(A1, '2027-01-01', rnd); const indi = kopya(A1); P.kayit(indi, '2026-12'); // B'nin saati geride, A'nın kaydını indirdi
ok(indi.pass.ay === '2027-01' && P.bekleyenSon(indi) === null, 'A\'da alınan ödül, kaydı indiren B\'de yeniden verilmez (B\'nin saati Aralık olsa da)');
const eskiB = kopya(s); P.kayit(eskiB, '2027-01'); ok(eskiB.pass.bekleyen.length === 1 && eskiB.pass.pp === 0, 'Aralık\'tan kalan kayıt (ya da 30 günlük yedek) Ocak\'ta indirilirse sezon bir kez geçer');

// ---------- 8. sezon içeriği: tanımlı her sezon eksiksiz ----------
const kk = oku('js/karakter.js'), K = require('../js/karakter.js'), sozluk = (() => { const w = {}; new Function('window', 'self', oku('js/dil/en.js'))(w, w); return w.KuyuDilSozluk.en; })();
const enVar = m => ok(sozluk[m] != null && sozluk[m] !== '', 'İngilizcesi yok: ' + m);
const tuvalSay = f => { let n = 0; const dg = { addColorStop() {} }; const c = new Proxy({ globalAlpha: 1 }, { get: (o, k) => k in o ? o[k] : /Gradient$/.test(k) ? () => dg : k === 'measureText' ? () => ({ width: 1 }) : () => { if (k === 'fill' || k === 'stroke' || k === 'fillRect') n++; }, set: (o, k, v) => { o[k] = v; return true; } }); f(c); return n; };
for (const ay of Object.keys(P.SEZONLAR)) {
  const S = P.sezon(ay), T = S.gorunum.map(id => E.item(id));
  ok(T.length === 6 && T.every(Boolean), ay + ': 6 görünüm katalogda');
  const say = f => T.filter(f).length;
  ok(say(i => i.tur === 'karakter') === 1 && say(i => ['bas', 'yuz', 'atki'].includes(i.tur)) === 2 && say(i => i.tur === 'cerceve') === 1 && say(i => i.tur === 'rozet') === 1 && say(i => ['ip', 'renk'].includes(i.tur)) === 1, ay + ': 1 karakter, 2 takı, 1 çerçeve, 1 rozet, 1 ip/alev');
  for (let no = 1; no <= 30; no++) P.odul(S, no, 'p').concat(P.odul(S, no, 'u')).forEach(o => { if (o.t === 'g') { const it = E.item(o.id); ok(it && it.basamak === no && it.sezon === ay && it.pass === (o.id === S.sade ? 'u' : 'p'), ay + ' ' + no + '. basamak: katalogdaki basamak ve şerit aynı'); } });
  T.concat(E.item(S.sade)).forEach(i => { enVar(i.ad); enVar(i.etkinlik);
    let n = 1;
    if (i.tur === 'cerceve') n = tuvalSay(c => K.cerceve(c, i.renk, 0, 0, 40, 0));
    else if (i.tur === 'rozet') n = tuvalSay(c => K.rozet(c, i.renk, 0, 0, 20, 0));
    else if (i.tur === 'karakter') n = K.KARAKTERLER.includes(i.renk) ? tuvalSay(c => K.ciz(c, 0, 0, 30, 0, { karakter: i.renk, ozgun: true }, { x: 0, y: 0 })) : 0;
    else if (i.tur === 'bas') n = K.BASLAR.includes(i.renk) ? 1 : 0; else if (i.tur === 'yuz') n = K.YUZLER.includes(i.renk) ? 1 : 0;
    else if (i.tur === 'atki') n = tuvalSay(c => K.ciz(c, 0, 0, 30, 0, { atki: i.renk, atkiSekil: i.sekil }, { x: 0, y: 0 })) - tuvalSay(c => K.ciz(c, 0, 0, 30, 0, { atkiSekil: 'yok' }, { x: 0, y: 0 }));
    else if (i.tur === 'ip' && i.sekil) n = K.IP[i.sekil] && /KK\.IP\[look\(\)\.ipSekil\]\.boya/.test(oyun) && /\.IP \|\| \{\}\)\[it\.sekil\]/.test(ekran) ? 1 : 0; // koşu ve Koleksiyon resmi
    else if (i.tur === 'ip' && !/^#/.test(i.renk)) n = oyun.includes("'" + i.renk + "'") ? 1 : 0;
    ok(n > 0, ay + ' ' + i.id + ': çizimi var'); });
  enVar(S.ad);
}
enVar(P.ON_SEZON.ad);
// sezon ekranının metinleri: şablonlar ve ay adları
['{ad} ön sezonu bitti', '{ad} sezonu bitti', '{b}/{n} basamak çıktın.', 'Alınmayan ödüller çantana kondu.', 'Bütün ödüllerini almıştın.', '{ay} bitti', '{ad} sezonu', '{s} başladı', '{ay} sezonuna bak', 'Yakında', 'Sezon kutusu', 'Yeni sezon: {k} kademesinden başlıyorsun.'].forEach(enVar);
['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'].forEach(enVar);

// ---------- 9. içeriği yazılmamış ay ----------
d = P.durum(yeni(), '2027-06');
ok(d.adet === 30 && !d.onSezon && d.gorunum.length === 0 && d.sade === null && d.adimlar.filter(a => a.p[0].t === 'g' && a.p[0].id === null).length === 6, 'Haziran: 6 yer "Yakında", 30 basamak çalışır');
ok(d.adimlar[29].u.length === 1 && d.adimlar[29].u[0].t === 'al', 'Haziran 30. basamak: rozet yazılmadıysa yalnız altın, boş ödül yok');
ok(d.ad === 'Haziran' && P.sezon('2027-12').ad === 'Aralık' && sozluk[d.ad] === 'June', 'içeriksiz ayın adı ayın kendisi ("Haziran sezonu başladı" / "June season has started")');

// ---------- 9b. Şubat 2027 "Demirhane": 140 PP, 1 Şubat dönüşü (24/12/2026) ----------
ok(SB.ad === 'Demirhane' && SB.bedel === 140 && OC.bedel === 150 && ON.bedel === 150 && BOS.bedel === 150 && MY.bedel === 150 && NS.bedel === 145, 'Şubat 140, Nisan 145, ötekiler 150 PP');
const PU = S => JSON.stringify([...Array(30)].map((_, i) => ['u', 'p'].map(q => P.odul(S, i + 1, q).map(o => o.t === 'g' ? 'g' : o.t + o.n))));
ok(PU(SB) === PU(OC), 'Şubat ödül tablosu Ocak ile basamak basamak aynı');
ok(P.basamak(139, 30, 140) === 0 && P.basamak(140, 30, 140) === 1 && P.basamak(4200, 30, 140) === 30, '140 PP basamak, şerit 4200 PP');
s = yeni(); P.kayit(s, '2027-01').pp = 150 * 9 + 100; P.anGordu(s, '2027-01');
ok(P.BEDEL === 150 && P.durum(s, '2027-01').icinde === 100, 'Ocak kaydı okununca BEDEL 150');
d = P.durum(s, '2027-02'); // 1 Şubat
ok(P.bekleyenSon(s).ay === '2027-01' && P.bekleyenSon(s).basamak === 9 && P.bekleyenSon(s).odul.length === 9, 'Ocak basamağı 150 PP ile kapanır, alınmamış 9 ödül bekler');
ok(d.ad === 'Demirhane' && d.pp === 0 && d.bedel === 140 && P.BEDEL === 140 && P.anDurum(s, '2027-02').yeni === 0, 'Şubat sıfırdan, sonuç kartının okuduğu BEDEL 140');
const g1 = P.olay(s, '2027-02', '2027-02-01', 'gorev', { tier: 2 }); P.olay(s, '2027-02', '2027-02-01', 'gorev', { tier: 2 }); const g3 = P.olay(s, '2027-02', '2027-02-01', 'gorev', { tier: 1 });
ok(g1.sonra.basamak === 0 && g3.sonra.basamak === 1 && P.durum(s, '2027-02').oran === 0, '140 PP: ilk basamak 50 + 50 + 40 ile geçilir');
s.pass.pp = 4200; d = P.durum(s, '2027-02'); ok(d.tamam && d.basamak === 30 && d.oran === 1, '4200 PP ile şerit tamam');
ok(P.al(s, '2027-02', '2027-02-27', 30, 'u', rnd).verilen.some(o => o.id === 'rozet-ors-sade') && !E.sahip(s, 'rozet-ors'), 'Şubat 30: sade örs rozeti; süslüsü ücretli');
ok(P.al(s, '2027-02', '2027-02-27', 1, 'p', rnd).neden === 'kilitli', 'Şubat ücretli şerit kilitli');
P.kayit(s, '2027-03'); ok(P.bekleyenSon(s).ay === '2027-01' && s.pass.bekleyen[1].basamak === 30 && P.BEDEL === 150, 'Mart\'a geçişte Şubat 30 basamakla kapanır, bedel 150\'ye döner');
SB.gorunum.concat(SB.sade).forEach(id => { const it = E.item(id); ok(it.etkinlik && !E.satilir(it), id + ' Market\'te satılmaz'); });
// Mart 2027 "Kristal Bahçe": 150 PP, 1 Mart dönüşü
ok(MR.ad === 'Kristal Bahçe' && MR.bedel === 150 && PU(MR) === PU(OC), 'Mart 150 PP, ödül tablosu Ocak ile aynı');
s = yeni(); P.kayit(s, '2027-02').pp = 140 * 11 + 130; P.al(s, '2027-02', '2027-02-20', 1, 'u', rnd); P.anGordu(s, '2027-02');
d = P.durum(s, '2027-03'); // 1 Mart
ok(P.bekleyenSon(s).ay === '2027-02' && P.bekleyenSon(s).ad === 'Demirhane' && P.bekleyenSon(s).basamak === 11 && P.bekleyenSon(s).odul.length === 10, 'Şubat 140 PP ile kapanır (11. basamak), alınmamış 10 ödül bekler');
ok(d.ad === 'Kristal Bahçe' && d.pp === 0 && d.bedel === 150 && P.BEDEL === 150 && P.anDurum(s, '2027-03').yeni === 0, 'Mart sıfırdan, bedel 150');
ok(P.sonAl(s, '2027-03-01', rnd) && P.sonAl(s, '2027-03-01', rnd) === null, 'Şubat ödülü bir kez verilir');
P.kayit(s, '2027-02'); ok(s.pass.ay === '2027-03', 'saat Şubat\'a geri alınırsa Mart kalır');
s.pass.pp = 4500; ok(P.al(s, '2027-03', '2027-03-30', 30, 'u', rnd).verilen.some(o => o.id === 'rozet-kristalcicek-sade') && !E.sahip(s, 'rozet-kristalcicek'), 'Mart 30: sade çiçek rozeti');
{ const cizim = []; const c = new Proxy({}, { get: (o, k) => k in o ? o[k] : k === 'translate' ? (x, y) => cizim.push([x, y]) : () => {} }); // Sarmaşık: yapraklar halkaya göre sabit, ip kısalınca kaymaz
  K.ipSus(c, 'sarmasik', 0, 0, 0, 200, 2); const uzun = cizim.splice(0); K.ipSus(c, 'sarmasik', 0, 0, 0, 100, 2); const kisa = cizim.splice(0);
  ok(kisa.length > 3 && uzun.length > kisa.length && kisa.every((q, i) => q.join() === uzun[i].join()), 'sarmaşık yaprakları ip kısalınca yerinde kalır');
  K.ipSus(c, 'sarmasik', 0, 0, 0, 200, 0); ok(cizim.length === 0, 'kalınlık 0 iken süs yok, döngü biter');
  K.ipSus(c, 'kizgin', 0, 0, 0, 200, 2); K.ipSus(c, undefined, 0, 0, 0, 200, 2); ok(cizim.length === 0, 'öteki iplerde süs yok'); }
// ---------- 9c. Nisan 2027 "Saat Kulesi" (145 PP) ve Mayıs 2027 "Bal Kovanı" (150 PP) (v0.99.191) ----------
ok(NS.ad === 'Saat Kulesi' && MY.ad === 'Bal Kovanı' && PU(NS) === PU(OC) && PU(MY) === PU(OC), 'Nisan ve Mayıs ödül tablosu Ocak ile aynı');
ok(P.basamak(144, 30, 145) === 0 && P.basamak(145, 30, 145) === 1 && P.basamak(4350, 30, 145) === 30, '145 PP basamak, şerit 4350 PP');
s = yeni(); P.kayit(s, '2027-03').pp = 150 * 5 + 140; d = P.durum(s, '2027-04'); // 1 Nisan
ok(P.bekleyenSon(s).basamak === 5 && d.ad === 'Saat Kulesi' && d.pp === 0 && d.bedel === 145 && P.BEDEL === 145, 'Mart 150 PP ile kapanır, Nisan sıfırdan 145 PP');
s.pass.pp = 4350; ok(P.durum(s, '2027-04').tamam && P.al(s, '2027-04', '2027-04-30', 30, 'u', rnd).verilen.some(o => o.id === 'rozet-calarsaat-sade') && !E.sahip(s, 'rozet-calarsaat'), 'Nisan 30: sade saat rozeti; süslüsü ücretli');
d = P.durum(s, '2027-05'); ok(s.pass.bekleyen[1].basamak === 30 && d.ad === 'Bal Kovanı' && d.pp === 0 && P.BEDEL === 150, 'Nisan 30 basamakla kapanır, Mayıs sıfırdan 150 PP');
s.pass.pp = 4500; ok(P.al(s, '2027-05', '2027-05-31', 30, 'u', rnd).verilen.some(o => o.id === 'rozet-petek-sade') && !E.sahip(s, 'rozet-petek') && P.al(s, '2027-05', '2027-05-31', 1, 'p', rnd).neden === 'kilitli', 'Mayıs 30: sade petek rozeti; ücretli şerit kilitli');
P.kayit(s, '2027-06'); ok(P.sezon('2027-06').ad === 'Haziran' && s.pass.ay === '2027-06' && s.pass.bekleyen.length === 3 && s.pass.bekleyen[2].ay === '2027-05', 'Mayıs Haziran\'a geçişte kapanır');
{ // her sezon eşyasının çizimi var ve hata vermeden, geçersiz sayı üretmeden çizilir (dört boyda); türü yerine uyuyor
  const kotu = []; const c = new Proxy({}, { get: (o, k) => k in o ? o[k] : /Gradient$/.test(k) ? (...a) => { if (a.some(v => !Number.isFinite(v))) kotu.push(k); return { addColorStop() {} }; } : (...a) => { if (a.some(v => typeof v === 'number' && !Number.isFinite(v))) kotu.push(k); if ((k === 'arc' && a[2] < 0) || (k === 'ellipse' && (a[2] < 0 || a[3] < 0))) kotu.push('eksi yarıçap'); } });
  const yer = { ip: i => K.IP[i.sekil], bas: i => K.BASLAR.includes(i.renk), yuz: i => K.YUZLER.includes(i.renk), karakter: i => K.KARAKTERLER.includes(i.renk) && K.OZGUN[i.renk] };
  for (const S of [SB, MR, NS, MY]) S.gorunum.concat(S.sade).forEach((id, n) => { const it = E.item(id); ok(it && it.sezon === S.ay && it.basamak === [1, 6, 12, 18, 24, 30, 30][n] && !E.satilir(it), id + ' katalogda, basamağı doğru, satılmaz'); if (yer[it.tur]) ok(yer[it.tur](it), id + ' çizimi var');
    for (const r of [11, 17, 28, 54]) for (const t of [0, 1.7]) { let n = 0; const c2 = new Proxy(c, { get: (o, k) => { n++; return o[k]; } });
      if (it.tur === 'cerceve') K.cerceve(c2, it.renk, 0, 0, r * 2, t); else if (it.tur === 'rozet') K.rozet(c2, it.renk, 0, 0, r, t); else if (it.tur === 'ip') { K.IP[it.sekil].boya(c2, 0, 0, 40, 90, t); K.ipSus(c2, it.sekil, 0, 0, 40, 90, r / 6); n = 9; } else K.ciz(c2, 0, 0, r, t, { karakter: it.tur === 'karakter' ? it.renk : 'cira', ozgun: true, bas: it.tur === 'bas' ? it.renk : null, yuz: it.tur === 'yuz' ? it.renk : null, atki: '#2fb3a6', atkiSekil: it.tur === 'atki' ? it.sekil : 'atki' }, { x: 0.3, y: -0.4 });
      ok(n > 8, id + ' çizilmiyor'); } });
  ok(!kotu.length, 'geçersiz çizim değeri: ' + [...new Set(kotu)]); }
for (const S of [NS, MY]) ok([S.ad, ...S.gorunum.concat(S.sade).flatMap(id => [E.item(id).ad, E.item(id).etkinlik])].every(m => sozluk[m]), S.ad + ': adların İngilizcesi var');
// K2: gerçek passKilitAc 1 Şubat'ta "0 görünüm" ya da Ocak metni yazmaz
{ const g = /  function passKilitAc\(\) \{[\s\S]*?\n  \}/.exec(ekran.replace(/\r/g, ''))[0], el = {}, kutu = id => el[id] = el[id] || { focus() {} };
  const tx = (m, v) => m.replace(/\{(\w+)\}/g, (_, a) => v && v[a] != null ? v[a] : '');
  const yaz = ay => { new Function('G', 'window', '$', 'tx', 'ayAd', 'resim', 'IK', 'sezonIk', 'pencereAc', g + '; passKilitAc();')({ passDurum: () => P.durum(yeni(), ay), passSezon: P.sezon, passIlk: P.ILK_SEZON }, { KuyuEkonomi: E, KuyuPass: P }, kutu, tx, a => a, () => '', { svg: () => '' }, () => '', () => {}); return el; };
  ok(/6 görünüm, 200 altın ve 960 ateşböceği/.test(yaz('2026-12').passKilitMetin.textContent), 'ön sezonda kilit kartı toplamı tablodan: ' + el.passKilitMetin.textContent);
  ok(/^2027-03 sezonunun 6 görünümü/.test(yaz('2027-03').passKilitMetin.textContent) && MR.gorunum.every(id => el.passKilitIzgara.innerHTML.includes('data-kol="' + id + '"')), 'Mart kilit kartı altı görünüm');
  const m = yaz('2027-02').passKilitMetin.textContent, iz = el.passKilitIzgara.innerHTML;
  ok(/^2027-02 sezonunun 6 görünümü/.test(m) && !/\b0 görünüm/.test(m) && !/Ocak/.test(m), 'Şubat kilit kartı metni: ' + m);
  ok((iz.match(/data-kol=/g) || []).length === 6 && !/Yakında/.test(iz) && SB.gorunum.every(id => iz.includes('data-kol="' + id + '"')), 'Şubat kilit kartında altı görünüm'); }

// ---------- 10. ölçüm olayları ----------
const tur = /const OLAY_TUR = (\/.*?\/),/.exec(oku('sunucu/src/index.js'));
ok(tur && new Function('return ' + tur[1])().test('pass_basamak') && new Function('return ' + tur[1])().test('pass_odul'), 'sunucu pass olaylarını tanır');
bilinen(/passSonAl: function \(\) \{[^\n]*ONLINE\.olay/.test(oyun), 'sezon sonunda verilen (alınmamış) ödüller ölçülmüyor: passSonAl olay göndermez');

bilinenler.forEach(m => console.log(m));

// ---------- sezon eşyaları Market vitrininde, haftanın ürününde, yeni ürün rozetinde ve kutuda çıkmaz (Ocak–Mayıs 2027, 151 gün, 3000 kutu; v0.99.173) ----------
{ const SZ = new Set(['2027-01', '2027-02', '2027-03', '2027-04', '2027-05'].flatMap(a => [...P.sezon(a).gorunum, P.sezon(a).sade])), cikan = [], gorulen = new Set(), kutudan = new Set(); ok(SZ.size === 35, 'beş sezonda 35 eşya');
  const gez = (o, yer) => { if (typeof o === 'string') { if (E.item(o)) gorulen.add(o); if (SZ.has(o)) cikan.push(yer + ' ' + o); } else if (o && typeof o === 'object') Object.values(o).forEach(x => gez(x, yer)); };
  for (let d = 0; d < 151; d++) { const g = new Date(Date.UTC(2027, 0, 1) + d * 864e5).toISOString().slice(0, 10), p = new Date(Date.UTC(2027, 0, 1) + d * 864e5); p.setUTCDate(p.getUTCDate() - (p.getUTCDay() + 6) % 7); const h = p.toISOString().slice(0, 10);
    gez(E.vitrin(g), 'vitrin ' + g); gez(E.haftalikUrun(h), 'hafta ' + h); }
  for (let i = 0; i < 3000; i++) { const y = yeni(); E.kutuAc(y, '2027-02-10', 'pass', rnd); y.dolap.sahip.forEach(id => kutudan.add(id)); }
  ok(gorulen.size > 25 && kutudan.size > 40 && !cikan.length && ![...kutudan].some(id => SZ.has(id)), 'sezon dışı satış yok: vitrin ' + gorulen.size + ', kutu ' + kutudan.size + ' çeşit ' + cikan.slice(0, 3)); }
// ---------- rank: saat aylarca ileri kaçıp düzelince (K3'ün eşi, v0.99.174) ----------
{ const kur = (puan, mac) => { const r = R.duzelt(null, '2027-01'); r.puan = puan; r.enIyi = R.kademe(puan); r.mac = mac; r.galip = mac; return r; }, al = r => { let n = 0, a; while ((a = R.odulAl(r))) n += a; return n; };
  let r = kur(1500, 9), z = kopya(r); R.duzelt(r, '2027-06'); ok(r.puan === 1000, 'saat Haziran: kademe düştü'); R.duzelt(r, '2027-01');
  ok(r.ay === '2027-01' && r.puan === 1500 && r.enIyi === z.enIyi && r.mac === 9 && r.galip === 9 && !r.gecmis.length && !r.odul.length, 'saat düzelince Ocak kaldığı yerden: puan, maç, geçmiş; bekleyen erken ödül silindi ' + JSON.stringify(r));
  R.duzelt(r, '2027-02'); ok(r.puan === 1000 && r.odul.length === 1 && al(r) === R.ODUL[4], 'gerçek Şubat: bir düşüş, bir ödül');
  // ödül yanlış ayda alınmışsa bir daha verilmez
  r = kur(1500, 9); R.duzelt(r, '2027-06'); let top = al(r); R.duzelt(r, '2027-01'); R.isle(r, { sonuc: 'galip', rakipGuc: 1000 }); R.duzelt(r, '2027-02'); top += al(r); ok(top === R.ODUL[4] && r.puan === 1000, 'erken alınan Ocak altını Şubat\'ta yeniden verilmez: ' + top);
  top = 0; r = kur(1500, 9); for (let i = 0; i < 6; i++) { R.duzelt(r, i % 2 ? '2027-01' : '2027-09'); top += al(r); R.isle(r, { sonuc: 'galip', rakipGuc: 1000 }); } ok(top <= R.ODUL[4] + R.ODUL[R.kademe(1525)] && r.puan >= 1500, 'saat gidip geldikçe altın birikmez: ' + top);
  // arada oynanan maçlar sayılır; iki sıçrama birden geri açılır
  r = kur(1500, 9); R.duzelt(r, '2027-06'); R.isle(r, { sonuc: 'galip', rakipGuc: 1000 }); R.duzelt(r, '2027-08'); R.duzelt(r, '2027-01'); ok(r.puan === 1525 && r.mac === 10 && r.galip === 10 && !r.gecmis.length, 'Haziran ve Ağustos sıçraması geri açılır, aradaki galibiyet durur: ' + r.puan);
  // gerçekten biten sezon geri açılmaz; küçük oynamada kural yine yalnız ileri; bozuk (çok eski) saat dikkate alınmaz
  r = kur(1500, 9); R.duzelt(r, '2027-02'); const sb = kopya(r); R.duzelt(r, '2027-06'); R.duzelt(r, '2027-02'); ok(r.puan === sb.puan && r.gecmis.length === 1 && r.odul.length === 1, 'biten Ocak kapalı kalır, ödülü bekler');
  z = JSON.stringify(r); R.duzelt(r, '2027-01'); ok(JSON.stringify(r) === z, 'bir ay geri: kayıt değişmez'); R.duzelt(r, '1970-01'); R.duzelt(r, '2026-11'); ok(JSON.stringify(r) === z, 'bozuk saat: kayıt değişmez');
  r = R.duzelt(null, '2029-05'); r.puan = 300; r.mac = 2; R.duzelt(r, '2027-01'); ok(r.ay === '2027-01' && r.puan === 300 && r.mac === 2, 'ileri saatle başlamış kayıt: puan kalır, ay düzelir'); }
// ---------- sezonun küçük işareti (v0.99.173): her ayın çizimi var, satırlarda kar tanesi sabit değil ----------
{ const ik = fs.readFileSync(path.join(__dirname, '../js/ikon.js'), 'utf8'), ek = fs.readFileSync(path.join(__dirname, '../js/screens.js'), 'utf8') + fs.readFileSync(path.join(__dirname, '../js/game.js'), 'utf8') + fs.readFileSync(path.join(__dirname, '../js/takim.js'), 'utf8');
  for (const [ay, ad] of [['2026-12', 'kar'], ['2027-01', 'kar'], ['2027-02', 'ors'], ['2027-03', 'cicek'], ['2027-04', 'calarsaat'], ['2027-05', 'petek'], ['2027-06', 'sezon']]) { const g = P.sezon(ay).simge; ok(g === ad && ik.includes("    '" + g + "': '<svg") && new RegExp('CO = \\{[^\\n]*\\b' + g + ':').test(ik), 'sezon işareti ' + ay + ': ' + g); }
  ok(!/al\('kar'|IKA\('kar'/.test(ek), 'kar tanesi hiçbir yerde sabit değil');
}

console.log(bad ? bad + ' HATA' : 'pass-test: hepsi geçti');
process.exit(bad ? 1 : 0);
