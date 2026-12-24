// Hoook · Kapışma rankı (İstişare 11, Görev 3; v0.99.36). Saf hesap: kayıt nesnesi alır, yenisini döndürür;
// Görev 5b'de aynı dosya sunucuda (Worker) çalışacak biçimde kuruldu (DOM, localStorage, zaman yok).
//   Onaylı (Törehan 05/12): kademeler Bronze … Challenger; galibiyet +25; özel görev +5 (kazanan da kaybeden de);
//     yenilgi Bronze −10 … Diamond ve üstü −25; puan 0'ın altına inmez; eşleştirme ayrı gizli güç puanıyla (yalnız galibiyet
//     ve yenilgi girer); bot döneminin rankı canlıda sıfırlanır ("deneme sezonu").
//   Varsayılan (Fable 05/12): eşikler 0/300/600/1000/1400/1900/2500; ara yenilgiler −13/−16/−20; eşiğin altına inen kademe
//     düşer; beraberlikte rank ve güç değişmez (görev yapıldıysa +5); maçtan çıkan yenilir, görev puanı almaz;
//     gizli güç Elo (başlangıç 1000, K 32).
(function (root) {
  var KADEMELER = [
    { id: 'bronze', ad: 'Bronze', esik: 0, kayip: 10 },
    { id: 'silver', ad: 'Silver', esik: 300, kayip: 13 },
    { id: 'gold', ad: 'Gold', esik: 600, kayip: 16 },
    { id: 'platinum', ad: 'Platinum', esik: 1000, kayip: 20 },
    { id: 'diamond', ad: 'Diamond', esik: 1400, kayip: 25 },
    { id: 'master', ad: 'Master', esik: 1900, kayip: 25 },
    { id: 'challenger', ad: 'Challenger', esik: 2500, kayip: 25 }
  ];
  var KAZANC = 25, GOREV = 5, ELO_BAS = 1000, ELO_K = 32;
  var UC_DILIM = 2;   // Gold'dan (2) itibaren çark üç dilim: 30 Saniye girer
  var SEZON = 'deneme'; // bot dönemi; canlı eşleşme açılınca (Görev 5b) yeni sezon, puanlar sıfırdan

  // Aylık sezon (Törehan 06/12): takvim ayı, aylık pass ile aynı gün döner. Sezon sonunda Diamond, Master ve Challenger
  // Platinum eşiğinden (1000), diğerleri bir alt kademenin eşiğinden başlar (Bronze 0'da kalır); gizli güç sıfırlanmaz.
  // Ödül (onaylı 06/12): sezonda ulaşılan en yüksek kademeye göre altın (ODUL), günlük tavana sayılmaz; hiç ranked oynamayan
  // almaz; sezon sonu kartında verilir (r.odul → durum 'bekliyor' → 'alindi'); sezon rozeti Görev 4'te eklenir.
  // Ay anahtarı dışarıdan verilir ("2026-12"; saf hesap, saat okunmaz). Uzun ara verilirse geçiş bir kez uygulanır.
  var ODUL = [5, 10, 20, 35, 50, 70, 100], SEZON_TABAN = 4; // Diamond ve üstü sezon sonunda Platinum eşiğine iner
  function yeni(ay) { return { sezon: SEZON, ay: ay || '', puan: 0, guc: ELO_BAS, mac: 0, galip: 0, yenik: 0, ber: 0, gorev: 0, enIyi: 0, gecmis: [], odul: [] }; }
  // Eski ya da eksik kaydı tamamlar; başka sezon türünden kalan kayıt sıfırlanır (deneme → gerçek); ay değiştiyse sezon geçişi
  function duzelt(r, ay) {
    if (!r || typeof r !== 'object' || r.sezon !== SEZON) return yeni(ay);
    var y = yeni(); for (var k in y) if (typeof r[k] !== typeof y[k] || (Array.isArray(y[k]) && !Array.isArray(r[k]))) r[k] = y[k];
    if (r.puan < 0) r.puan = 0;
    if (ay) { if (!r.ay) r.ay = ay; else if (ay > r.ay) sezonGec(r, ay); else if (ay >= EN_ERKEN && ayNo(r.ay) - ayNo(ay) >= 2) geriAc(r, ay); } // yalnız ileri (v0.99.171; aylarca ileri kaçan saat düzelince geriAc, v0.99.174): saat ya da saat dilimi geri gidince kademe düşmez, sezon altını yeniden yazılmaz
    return r;
  }
  // Saat aylarca ileri alınmış, sonra düzelmiş (pass.js ile aynı kural: en az 2 ay). Erken kapanan sezonlar geri açılır: kademe düşüşü geri
  // alınır, arada kazanılan ve kaybedilen puan ve maçlar eklenir. Alınmamış erken ödül silinir; alınmış olan durur, o ayın ödülü bir daha yazılmaz.
  var EN_ERKEN = '2026-12'; // bundan eski ay: cihazın saati bozuk
  function ayNo(ay) { return +ay.slice(0, 4) * 12 + +ay.slice(5, 7); }
  function geriAc(r, ay) {
    for (var h; (h = r.gecmis[r.gecmis.length - 1]) && h.ay >= ay;) {
      r.gecmis.pop();
      r.puan = Math.max(0, h.puan + r.puan - KADEMELER[yeniBaslangic(h.kademe)].esik);
      r.enIyi = Math.max(h.enIyi, kademe(r.puan));
      r.mac += h.mac || 0; r.galip += h.galip || 0; r.gorev += h.gorev || 0;
      r.yenik = Math.max(0, r.mac - r.galip - r.ber);
    }
    r.odul = r.odul.filter(function (o) { return o.durum !== 'bekliyor' || o.ay < ay; });
    r.ay = ay; return r;
  }
  function sezonGec(r, ay) {
    var k = kademe(r.puan);
    r.gecmis.push({ ay: r.ay, kademe: k, enIyi: r.enIyi, puan: r.puan, mac: r.mac, galip: r.galip, gorev: r.gorev });
    if (r.gecmis.length > 24) r.gecmis.shift();
    if (r.mac > 0 && !r.odul.some(function (o) { return o.ay === r.ay; })) r.odul.push({ ay: r.ay, kademe: r.enIyi, altin: ODUL[r.enIyi], basla: yeniBaslangic(k), durum: 'bekliyor' });
    r.puan = KADEMELER[yeniBaslangic(k)].esik;
    r.enIyi = kademe(r.puan); r.mac = 0; r.galip = 0; r.yenik = 0; r.ber = 0; r.gorev = 0; r.ay = ay;
    return r;
  }
  function yeniBaslangic(k) { return k >= SEZON_TABAN ? SEZON_TABAN - 1 : Math.max(0, k - 1); }
  // Sezon sonu kartı: bekleyen ilk kayıt (yoksa null); al() onu 'alindi' yapar ve altını döndürür (veren oyun tarafı)
  function bekleyenOdul(r) { for (var i = 0; r && r.odul && i < r.odul.length; i++) if (r.odul[i].durum === 'bekliyor') return r.odul[i]; return null; }
  function odulAl(r) { var o = bekleyenOdul(r); if (!o) return 0; o.durum = 'alindi'; return o.altin || 0; }
  // Ay anahtarı ve sezonun kalan günü: Türkiye saatiyle, pass.js ve canlı Ranked (sunucu) ile aynı (v0.99.171; t: Date)
  var GUN_KAYMA = 3 * 3600e3;
  function ayAnahtar(t) { return new Date(+t + GUN_KAYMA).toISOString().slice(0, 7); }
  function kalanGun(t) { var d = new Date(+t + GUN_KAYMA); return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate() - d.getUTCDate() + 1; }
  function kademe(puan) { var i = 0; while (i + 1 < KADEMELER.length && puan >= KADEMELER[i + 1].esik) i++; return i; }
  // Kademe içinde ilerleme: { k, alt, ust, oran } (Challenger'da ust null, oran 1)
  function ilerleme(puan) {
    var k = kademe(puan), alt = KADEMELER[k].esik, ust = k + 1 < KADEMELER.length ? KADEMELER[k + 1].esik : null;
    return { k: k, alt: alt, ust: ust, oran: ust == null ? 1 : (puan - alt) / (ust - alt) };
  }
  function ucDilim(puan) { return kademe(puan) >= UC_DILIM; }
  function beklenen(a, b) { return 1 / (1 + Math.pow(10, (b - a) / 400)); }

  // Maç sonucu: r rank kaydı (değiştirilir ve döndürülür), o = { sonuc: 'galip'|'yenik'|'berabere'|'terk', gorev: bool, rakipGuc }
  // Dönüş: { once, sonra, kazanc, gorevPuan, kOnce, kSonra, atladi, dustu, gucOnce, guc }
  function isle(r, o) {
    r = duzelt(r);
    var once = r.puan, kOnce = kademe(once), sonuc = o.sonuc, gp = 0, d = 0;
    if (sonuc === 'galip') d = KAZANC;
    else if (sonuc === 'yenik' || sonuc === 'terk') d = -KADEMELER[kOnce].kayip;
    if (o.gorev && sonuc !== 'terk') gp = GOREV;
    r.puan = Math.max(0, once + d + gp);
    // gizli güç: yalnız galibiyet ve yenilgi
    var gucOnce = r.guc;
    if (sonuc !== 'berabere') {
      var s = sonuc === 'galip' ? 1 : 0, rg = o.rakipGuc != null ? o.rakipGuc : r.guc;
      r.guc = Math.round((r.guc + ELO_K * (s - beklenen(r.guc, rg))) * 10) / 10;
    }
    r.mac++; if (sonuc === 'galip') r.galip++; else if (sonuc === 'berabere') r.ber++; else r.yenik++;
    if (gp) r.gorev++;
    var kSonra = kademe(r.puan); if (kSonra > r.enIyi) r.enIyi = kSonra;
    return { once: once, sonra: r.puan, kazanc: d, gorevPuan: gp, kOnce: kOnce, kSonra: kSonra, atladi: kSonra > kOnce, dustu: kSonra < kOnce, gucOnce: gucOnce, guc: r.guc };
  }

  // Bot döneminde rakip: gizli güce en yakın bot kademesi (KuyuKapisma.GUCLER sırası). BOT_GUC: kademelerin Elo karşılığı.
  var BOT_GUC = [800, 950, 1100, 1250, 1400];
  function botSec(guc) {
    var en = 0; for (var i = 1; i < BOT_GUC.length; i++) if (Math.abs(BOT_GUC[i] - guc) < Math.abs(BOT_GUC[en] - guc)) en = i;
    return en;
  }
  // Özel görev eşik bandı: Bronze–Silver 0, Gold–Platinum 1, Diamond ve üstü 2 (canlıda iki oyuncudan düşük olanınki)
  function bant(puan) { var k = kademe(puan); return k <= 1 ? 0 : k <= 3 ? 1 : 2; }

  var api = { KADEMELER: KADEMELER, KAZANC: KAZANC, GOREV: GOREV, ELO_BAS: ELO_BAS, ELO_K: ELO_K, UC_DILIM: UC_DILIM, SEZON: SEZON, BOT_GUC: BOT_GUC,
    ODUL: ODUL, SEZON_TABAN: SEZON_TABAN, yeni: yeni, duzelt: duzelt, sezonGec: sezonGec, yeniBaslangic: yeniBaslangic, bekleyenOdul: bekleyenOdul, odulAl: odulAl, ayAnahtar: ayAnahtar, kalanGun: kalanGun, kademe: kademe, ilerleme: ilerleme, ucDilim: ucDilim, beklenen: beklenen, isle: isle, botSec: botSec, bant: bant };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KuyuRank = api;
})(typeof window !== 'undefined' ? window : this);
