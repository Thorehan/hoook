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
const ON = P.sezon('2026-12'), OC = P.sezon('2027-01'), SB = P.sezon('2027-02');
ok(ON.onSezon && ON.adet === 15 && ON.ad === 'Kış Işığı', 'Aralık ön sezon 15 basamak');
ok(!OC.onSezon && OC.adet === 30 && OC.ad === 'Buz Feneri' && OC.gorunum.length === 6, 'Ocak Buz Feneri 30 basamak, 6 görünüm');
ok(P.sezon('2026-11').onSezon, 'ilk sezondan önceki her ay ön sezon');
ok(SB.adet === 30 && SB.gorunum.length === 0 && P.odul(SB, 1, 'p')[0].id === null, 'içeriği yazılmamış ay: görünüm yerleri boş (Yakında)');
// ödüller
ok(P.odul(ON, 15, 'u').every(o => o.t !== 'g'), 'ön sezon 15. basamakta rozet yok');
ok(P.odul(ON, 1, 'p').length === 0 && P.toplam(ON, 'p').a === 0, 'ön sezonda ücretli şerit yok');
ok(P.odul(ON, 16, 'u').length === 0, 'ön sezonda 16. basamak yok');
const o30 = P.odul(OC, 30, 'u');
ok(o30.length === 2 && o30[0].t === 'g' && o30[0].id === 'rozet-kar-sade' && o30[1].t === 'al' && o30[1].n === 10, 'Ocak ücretsiz 30: sade rozet + 10 altın');
ok(P.odul(OC, 24, 'p')[0].id === 'rozet-kar' && P.odul(OC, 30, 'p')[0].id === 'kr-buz', 'ücretli 24 süslü rozet, 30 karakter');
const TU = P.toplam(OC, 'u'), TP = P.toplam(OC, 'p');
ok(TU.a === 690 && TU.al === 40 && TU.kutu === 2 && TU.g.length === 1, 'ücretsiz toplam 690 ateşböceği, 40 altın, 2 kutu, 1 rozet: ' + JSON.stringify(TU));
ok(TP.g.length === 6 && TP.kutu === 1, 'ücretli 6 görünüm, 1 kutu: ' + JSON.stringify(TP));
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

console.log(bad ? bad + ' HATA' : 'pass-test: hepsi geçti');
process.exit(bad ? 1 : 0);
