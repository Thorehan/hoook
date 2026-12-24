# Aylık pass: mağaza tarafı

> **Karar (Törehan, 24/12/2026):** sezon ve ücretli şerit ilk sürümde açık, pass aboneliği satın alınabilir. **Fiyat açık** (Törehan + Mustafa).
> Bu belge yalnız mağaza adımlarını anlatır. Satın alma akışı ve sunucu denetimi pass kolunda yazılıyor (`docs/istisare-13-pass-satin-alma.md`, dal `aylik-pass`; 24/12/2026'da henüz yoktu). Ürün adı, dönem ve ödüller için o belge esastır.
> Kaynaklar 24/12/2026'da okundu. **⚠** doğrulanacak. Vergi tavsiyesi değildir. Kur 1 $ ≈ 51,45 TL.

## Kim ne yapar

Banka, vergi ve sözleşme adımlarını yalnız hesap sahibi yapar; Claude bu ekranlara hiçbir şey girmez.

| # | Google Play | Kim |
|---|---|---|
| 1 | Play Console → ödeme profili: yasal ad, açık adres (posta kutusu olmaz), kart ekstresinde görünecek ad. **Ülke sonradan değişmez** ([kaynak](https://support.google.com/googleplay/android-developer/answer/7161426)) | Hesap sahibi |
| 2 | Banka hesabı, profille aynı ülkede. Doğrulama 5 güne kadar ([kaynak](https://support.google.com/googleplay/android-developer/answer/13628312)) | Hesap sahibi |
| 3 | İstenen vergi bilgileri. Hangi formun çıkacağı profile göre değişir ⚠ | Hesap sahibi + mali müşavir |
| 4 | %15 hizmet payı kademesine başvuru: hesap grubu kurulur, sonra kaydolunur; kendiliğinden olmaz ([kaynak](https://support.google.com/googleplay/android-developer/answer/10632485)) | Hesap sahibi |
| 5 | Abonelik ürünü, dönem ve fiyat | Törehan (Claude metni hazırlar) |
| 6 | Lisans deneyicileri: gerçek para çekilmeden satın alma denemesi ([kaynak](https://developer.android.com/google/play/billing/test)) | Törehan |

Türkiye satıcı kaydı için destekleniyor, para birimi TRY ([tablo](https://support.google.com/googleplay/android-developer/answer/9306917)). Türkiye'deki alımlarda KDV'yi Google ilgili makama gönderiyor ([kaynak](https://support.google.com/googleplay/android-developer/answer/138000)); bizim kendi kazancımızın vergisi ayrı konudur.

| # | App Store | Kim |
|---|---|---|
| 1 | **Paid Apps Agreement.** Yalnız Account Holder imzalar, geri alınamaz. İmzalanmadan deneme ortamında bile satın alma yapılamaz ([sözleşme](https://developer.apple.com/help/app-store-connect/manage-agreements/sign-and-update-agreements/), [deneme](https://developer.apple.com/documentation/storekit/testing-in-app-purchases-with-sandbox)) | Hesap sahibi |
| 2 | ABD vergi formu herkes için zorunlu; ABD dışında W-8 ailesi, Apple soruyla yönlendirir. Gönderilince App Store Connect'ten değiştirilemez | Hesap sahibi + mali müşavir |
| 3 | Banka hesabı: sahibinin adı, adresi, türü, IBAN | Hesap sahibi |
| 4 | Small Business Program başvurusu: pay %15 ([kaynak](https://developer.apple.com/app-store/small-business-program/)) | Hesap sahibi |
| 5 | Abonelik grubu ve ürünü; ilk abonelik yeni sürümle birlikte incelemeye gider ⚠ | Törehan |

## Mağaza payı

| | Pay |
|---|---|
| Play aboneliği | **%15.** Türkiye'de 31/12/2026'da yeni yapı başlıyor: %10 hizmet + %5 Google ödeme payı, abonelikte toplam yine %15 ([paylar](https://support.google.com/googleplay/android-developer/answer/112622), [takvim](https://support.google.com/googleplay/android-developer/answer/16954621)) |
| App Store | Small Business Program ile %15 |

**Fiyat seçmek için örnek** (yalnız mağaza payı; KDV ve gelir vergisi hariç, fiyat önerisi değildir):

| Liste fiyatı | %15 paydan sonra |
|---|---|
| 1,99 $ (~102 TL) | ~1,69 $ (~87 TL) |
| 2,99 $ (~154 TL) | ~2,54 $ (~131 TL) |
| 4,99 $ (~257 TL) | ~4,24 $ (~218 TL) |

Türkiye fiyatı elle ayrıca yazılabilir; kurdan çevrilen fiyat yüksek kalabilir.

## Ürün kuralları

**Play** ([abonelik oluşturma](https://support.google.com/googleplay/android-developer/answer/140504))
- Sıra: abonelik → temel plan (aylık, yenilenen) → isterse teklif.
- Ürün kimliği en çok 40 karakter, **sonradan değişmez, silinse de yeniden kullanılamaz.** Ay adı ya da fiyat içermesin.
- Ad en çok 55 karakter. En çok 4 fayda, her biri 40 karakter; faydaya fiyat ya da deneme süresi yazılmaz.
- Satın alma 3 gün içinde onaylanmazsa Google parayı iade eder ([kaynak](https://developer.android.com/google/play/billing/integrate)). Bu iş pass kolundadır.

**Apple** ([abonelikler](https://developer.apple.com/app-store/subscriptions/), [kural 3.1.2](https://developer.apple.com/app-store/review/guidelines/))
- Dönem en az 7 gün, oyuncunun bütün cihazlarında geçerli.
- Satın alma ekranında tahsil edilecek tutar en belirgin yazı olur; eski aboneye geri yükleme yolu; uygulamada ve mağaza sayfasında **Kullanım Koşulları** ve gizlilik bağlantısı.

**⚠ İki mağazanın da bakacağı tasarım noktası: süren değer.** Play, aboneliğin tek seferlik ödül ya da toplu oyun parası satmak için kullanılmasını yasaklıyor ([kaynak](https://support.google.com/googleplay/android-developer/answer/9900533)). Bizim için yorum:
- Her ay yeni ücretli şerit ve abonelik boyunca süren hak (Günlük ve Haftalık'ta sınırsız deneme) uygundur.
- "Abone ol, hemen şu kadar altın al" riskli olur. Ödül basamakla açılmalı, her ay yenilenmeli.
- Ay ortasında alan oyuncunun hangi sezonu, kaç gün aldığı satın almadan önce yazmalı. Abonelik satın alma gününden, sezon ayın birinden sayar; ikisi çakışmaz. **Pass kolunun çözmesi gereken en önemli konu bu.**

**⚠ Ücretli şeritte rastgele kutu var** (`js/pass.js` → `UCRETLI`, 10. basamak). Kutunun içi şansa bağlı; ücretli şeritte verilince **parayla rastgele eşya** sayılabilir (yorumumuz). Sonuçları:
- PEGI'de öntanımlı derece **16** ([kaynak](https://pegi.info/news/pegi-expands-age-rating-criteria-interactive-risk-categories)); App Store'da "loot box" **9+**, Avustralya'da **16+** ([kaynak](https://developer.apple.com/help/app-store-connect/reference/app-information/age-ratings-values-and-definitions/)).
- İki mağaza da olasılıkların **satın almadan önce** yazmasını istiyor.
- **Önerim: bu basamağa kutu yerine sabit ödül** (ateşböceği). Ücretsiz şeritteki iki kutu kalabilir. Tek satırlık değişiklik, soru bütünüyle kapanır.

## Satın alma ekranında bulunacaklar

- Ne alındığı: ücretli şerit, sınırsız deneme, sezonun bitişi.
- Fiyat ve dönem mağazadan okunur, elle yazılmaz: "{fiyat} / ay, iptal edene kadar yenilenir."
- Oyunun aboneliksiz oynandığı cümlesi; kapatma düğmesi açıkça görünür, 44 px.
- Kullanım Koşulları, Gizlilik, Satın alımı geri yükle.
- Ayarlar'da "Aboneliği yönet": Play ya da App Store'un abonelik sayfasını açar.
- Fiyat, dil ve koşul oyunun dilinde. Play, eksik çeviriyi kural dışı sayıyor.

**Eksik belge: Kullanım Koşulları sayfamız yok.** App Store'da Apple'ın standart sözleşmesi kullanılabilir ⚠; kendi metnimiz yazılacaksa hukuki görüş gerekir.

## Mağaza formlarına etkisi

| Yer | Yanıt |
|---|---|
| Play veri güvenliği | Finansal bilgi → **Purchase history: toplanıyor.** Kart bilgisi Google'da kalır, bildirilmez |
| App Store gizlilik etiketi | **Purchases → Purchase History**, kimliğe bağlı. Kart bilgisi bildirilmez |
| Yaş anketi | Uygulama içi satın alma: **Evet** |
| Mağaza metni | Pass'in ücretli olduğu yazar ([metinler.md](metinler.md)) |
| İnceleme erişimi | Girişsiz oynanır; ücretli şeridi inceleyiciye göstermenin yolu yazılır ([Play](https://support.google.com/googleplay/android-developer/answer/15748846)) |
| Gizlilik metni | [ana-kol-istekleri.md](ana-kol-istekleri.md) §5, 7. ve 8. öneri |

Ayrıntı: [veri-guvenligi.md](veri-guvenligi.md).

## Abonelik, hesap ve silme

- Satın alma telefonun mağaza hesabına bağlıdır, oyunun girişine değil. İki platform arasında geçerli olsun isteniyorsa Google ya da Apple ile bağlı oyuncu ve sunucu kaydı gerekir; pass kolunun kararı.
- **Oyun hesabını silmek aboneliği iptal etmez.** Silme ekranında "Aboneliğin sürüyor, mağazadan ayrıca iptal et" uyarısı ve bağlantı olmalı.
- İade ve ihtilafta pass'in geri alınması sunucu denetimi ister.
- Şirkete geçişte aboneler taşınır, eski siparişler eski hesapta kalır ([hesaplar.md](hesaplar.md)).

## Törehan ve Mustafa'nın kararları

1. Fiyat (dolar ve TL).
2. Ücretsiz deneme ya da ilk ay indirimi var mı? Önerim: ilk sürümde yok; koşul metni ve iptal şikâyeti azalır.
3. Kullanım Koşulları: Apple'ın standart metni mi, kendi metnimiz mi?
4. Ücretli şeritteki **kutu** (10. basamak): önerim sabit ödülle değiştirmek.
5. Ücretli şeritteki **200 altın** (ücretsiz şeritte 40): Ranked'e altınla giriş kalırsa önerim ücretli şeritten altını çıkarmak ([metinler.md](metinler.md) §5).
