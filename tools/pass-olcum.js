// Aylık pass ölçümü (İstişare 12 / Görev 4, TASLAK 07/12/2026): pass puanı (PP) tablosuyla model oyuncular sezonun
// 30 basamağına kaç günde varır, puan hangi kaynaktan gelir? Oyun koduna bağlı değil; belge docs/istisare-12-pass.md.
//   node tools/pass-olcum.js            · BASAMAK=150 basamak bedeli, GUN=31 sezon uzunluğu
// Oyuncu etkinliği günlük beklenen değerle sayılır (rastgele yok, iki koşu aynı). Hikâye hızı tools/ekonomi-olcum.js
// botlarından (10 dk'da 9–12 bölüm) yarıya indirildi: insan menü, kart ve tekrar süresi harcar.
const BASAMAK = +process.env.BASAMAK || 150, ADET = 30, GUN = +process.env.GUN || 31;

// ---- pass puanı tablosu (öneri) ----
const PP = {
  gorev: [30, 40, 50],            // günlük görev: kolay, orta, zor (günde bir kez her biri)
  bolumYeni: 6,                   // Hikâye: bölümü ilk kez geçmek
  madalya: 3,                     // Hikâye: yeni madalya (ateşböceği, akış, kusursuz); tekrar oynamak yalnız yeni madalyayla puan verir
  gunlukKosu: [10, 5, 2],          // Günlük Kuyu: günün 1., 2., 3.+ koşusu (video denemeleri 3.+ gibi)
  gunlukBitis: 12,                // Günlük: 500 m bitiş, günde bir kez
  gunlukYildiz: 4,                // Günlük: yıldız başına, günde bir kez
  haftalikKosu: [10, 2],           // Haftalık: günün ilk koşusu, sonrakiler
  haftalikYildiz: 8,              // Haftalık: hafta yıldızı (haftada en çok 3)
  kapisma: { galip: 12, berabere: 8, yenik: 6, terk: 0 }, // sıradan, ranked, arkadaş odası
  kapismaAzal: [[5, 1], [10, 0.5], [Infinity, 0.2]]    // günün 1–5. maçı tam, 6–10. yarı, sonrası beşte bir
};
const kapismaKat = i => PP.kapismaAzal.find(([n]) => i < n)[1];

// ---- model oyuncular (bir oyun gününde beklenen etkinlik) ----
// bas: Hikâye'de geçilmiş son bölüm; bolum: günde yeni bölüm; ilkMad: ilk geçişte madalya; tekrarMad: günde tekrarla yeni madalya;
// gorev: tamamlanan görev (kolaydan zora); gk: Günlük koşu, bitir: 500 m olasılığı, yildiz: bitince ortalama yıldız;
// hk: Haftalık koşu; hy: haftada yıldız; kap: Kapışma maçı, galip: kazanma oranı; hafta: haftada oynadığı gün
const PROFIL = [
  { ad: 'yeni (ilk ay, sıfırdan)', bas: 0, bolum: 5, ilkMad: 1.0, tekrarMad: 0.3, gorev: 2, gk: 2, bitir: 0.5, yildiz: 1.2, hk: 0.5, hy: 1, kap: 1, galip: 0.4, hafta: 7 },
  { ad: 'ortalama (40. bölümde)', bas: 40, bolum: 6, ilkMad: 1.5, tekrarMad: 1, gorev: 2.5, gk: 3, bitir: 0.9, yildiz: 2, hk: 1, hy: 2, kap: 3, galip: 0.5, hafta: 7 },
  { ad: 'avcı (100. bölümde, çok oynar)', bas: 100, bolum: 10, ilkMad: 2, tekrarMad: 3, gorev: 3, gk: 5, bitir: 1, yildiz: 2.6, hk: 3, hy: 3, kap: 10, galip: 0.55, hafta: 7 },
  { ad: 'Hikâyeyi bitirmiş (ortalama etkinlik)', bas: 166, bolum: 0, ilkMad: 0, tekrarMad: 1, gorev: 2.5, gk: 3, bitir: 0.95, yildiz: 2.2, hk: 1, hy: 2, kap: 4, galip: 0.5, hafta: 7 },
  { ad: 'seyrek (ortalama, haftada 4 gün)', bas: 40, bolum: 6, ilkMad: 1.5, tekrarMad: 1, gorev: 2.5, gk: 3, bitir: 0.9, yildiz: 2, hk: 1, hy: 2, kap: 3, galip: 0.5, hafta: 4 },
  { ad: 'yalnız görev + Günlük (kısa oturum)', bas: 60, bolum: 1, ilkMad: 1, tekrarMad: 0, gorev: 2.5, gk: 1, bitir: 0.8, yildiz: 1.5, hk: 0, hy: 0, kap: 0, galip: 0, hafta: 7 }
];
const SON_BOLUM = 166, ACILIS = { gorev: 5, yarisma: 10 };
const toplam = a => a.reduce((x, y) => x + y, 0);

function gunPuan(p, durum, gunNo) {
  const k = { gorev: 0, hikaye: 0, gunluk: 0, haftalik: 0, kapisma: 0 };
  // Hikâye: kalan bölüm kadar
  const yeni = Math.min(p.bolum, SON_BOLUM - durum.bolum);
  durum.bolum += yeni;
  k.hikaye = yeni * (PP.bolumYeni + p.ilkMad * PP.madalya) + p.tekrarMad * PP.madalya;
  if (durum.bolum >= ACILIS.gorev) { const g = Math.floor(p.gorev), kes = p.gorev - g; k.gorev = toplam(PP.gorev.slice(0, g)) + (g < 3 ? kes * PP.gorev[g] : 0); }
  if (durum.bolum >= ACILIS.yarisma) {
    for (let i = 0; i < Math.ceil(p.gk); i++) { const pay = Math.min(1, p.gk - i); k.gunluk += pay * PP.gunlukKosu[Math.min(i, 2)]; }
    k.gunluk += p.bitir * (PP.gunlukBitis + p.yildiz * PP.gunlukYildiz);
    for (let i = 0; i < Math.ceil(p.hk); i++) { const pay = Math.min(1, p.hk - i); k.haftalik += pay * PP.haftalikKosu[Math.min(i, 1)]; }
    if (p.hk > 0) k.haftalik += p.hy * PP.haftalikYildiz / p.hafta; // hafta yıldızları oynadığı günlere yayılır
  }
  for (let i = 0; i < Math.ceil(p.kap); i++) {
    const pay = Math.min(1, p.kap - i), ort = p.galip * PP.kapisma.galip + (1 - p.galip) * PP.kapisma.yenik;
    k.kapisma += pay * ort * kapismaKat(i);
  }
  return k;
}

console.log(`Pass ölçümü (taslak): ${ADET} basamak × ${BASAMAK} PP = ${ADET * BASAMAK} PP, sezon ${GUN} gün`);
const sonuc = [];
for (const p of PROFIL) {
  const durum = { bolum: p.bas }, kaynak = { gorev: 0, hikaye: 0, gunluk: 0, haftalik: 0, kapisma: 0 };
  let pp = 0, gun30 = null, oynanan = 0, gun1 = null;
  for (let g = 1; g <= GUN; g++) {
    const haftaGunu = (g - 1) % 7, oynar = haftaGunu < p.hafta;
    if (oynar) {
      oynanan++;
      const k = gunPuan(p, durum, g);
      for (const x in k) { kaynak[x] += k[x]; pp += k[x]; }
      if (g === 1) gun1 = Math.round(toplam(Object.values(k)));
    }
    if (gun30 == null && pp >= ADET * BASAMAK) gun30 = g;
  }
  const basamak = Math.min(ADET, Math.floor(pp / BASAMAK));
  const pay = Object.entries(kaynak).map(([x, v]) => `${x} %${Math.round(100 * v / pp)}`).join(' · ');
  sonuc.push({ ad: p.ad, gun30 });
  console.log(`[${p.ad}]`);
  console.log(`  ilk gün ${gun1} PP, ortalama oyun günü ${Math.round(pp / oynanan)} PP; ${gun30 ? '30. basamak ' + gun30 + '. gün' : 'sezon sonunda ' + basamak + '. basamak'} (sezonda ${Math.round(pp)} PP)`);
  console.log(`  kaynak: ${pay}`);
}
console.log('Özet: ' + sonuc.map(s => `${s.ad.split(' (')[0]} ${s.gun30 ? s.gun30 + ' gün' : 'bitiremez'}`).join(' · '));

// ---- 30 basamaklı ödül tablosu (öneri) ve ekonomiye etkisi ----
// a: ateşböceği, al: altın, kutu: bir kutu (normalde 3 video), g: sezon görünümü (yalnız ücretli şerit, Market'te satılmaz)
const UCRETSIZ = [
  ['a', 15], ['a', 15], ['a', 20], ['a', 20], ['al', 5], ['a', 20], ['a', 25], ['a', 25], ['a', 25], ['al', 5],
  ['a', 30], ['kutu', 1], ['a', 30], ['a', 30], ['al', 5], ['a', 30], ['a', 35], ['a', 35], ['a', 35], ['al', 5],
  ['a', 40], ['a', 40], ['a', 40], ['kutu', 1], ['al', 10], ['a', 40], ['a', 45], ['a', 45], ['a', 50], ['al', 10]];
const UCRETLI = [
  ['g', 'ip-kuzey'], ['al', 15], ['a', 60], ['al', 15], ['a', 60], ['g', 'bas-kulaklik'], ['al', 15], ['a', 60], ['al', 15], ['kutu', 1],
  ['a', 70], ['g', 'cerceve-buz'], ['al', 15], ['a', 70], ['al', 15], ['a', 70], ['al', 15], ['g', 'yuz-kayak'], ['a', 80], ['al', 25],
  ['a', 80], ['al', 15], ['a', 80], ['g', 'rozet-kar'], ['al', 15], ['a', 90], ['al', 25], ['a', 90], ['al', 15], ['g', 'kr-buz']];
const say = (L, t) => L.filter(x => x[0] === t).reduce((s, x) => s + (t === 'g' ? 1 : x[1]), 0);
const EKO = require('../js/ekonomi.js');
const ATES_GUN = 152, ALTIN_GUN = 8.9; // taban5 ekonomi-olcum (ortalama oyuncu) ve v0.99.34 altın ölçümü
const dolap = EKO.KATALOG.filter(i => i.fiyat > 0).reduce((s, i) => s + i.fiyat, 0) - 850; // başarımlar düşülür (ekonomi-olcum gibi)
for (const [ad, L] of [['Ücretsiz şerit', UCRETSIZ], ['Ücretli şerit', UCRETLI]]) {
  const a = say(L, 'a'), al = say(L, 'al');
  console.log(`${ad}: ${a} ateşböceği, ${al} altın, ${say(L, 'kutu')} kutu, ${say(L, 'g')} görünüm · ayda 30 günle günde +${(a / 30).toFixed(0)} ateşböceği (+%${Math.round(100 * a / 30 / ATES_GUN)}), +${(al / 30).toFixed(1)} altın`);
}
const fa = say(UCRETSIZ, 'a') / 30, pa = say(UCRETLI, 'a') / 30;
console.log(`Dolap (satılık hepsi ${dolap + 850}, başarımlar düşülünce ${dolap}): bugün ~${Math.ceil(dolap / ATES_GUN)} gün · ücretsiz şeritle ~${Math.ceil(dolap / (ATES_GUN + fa))} gün · iki şeritle ~${Math.ceil(dolap / (ATES_GUN + fa + pa))} gün`);
console.log(`Altın: bugün ortalama ~${ALTIN_GUN}/gün · ücretsizle ~${(ALTIN_GUN + say(UCRETSIZ, 'al') / 30).toFixed(1)} · iki şeritle ~${(ALTIN_GUN + (say(UCRETSIZ, 'al') + say(UCRETLI, 'al')) / 30).toFixed(1)} (ranked girişi ${EKO.ALTIN.giris})`);
