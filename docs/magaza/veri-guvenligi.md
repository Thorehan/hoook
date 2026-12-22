# Veri güvenliği formu (Google Play) ve gizlilik etiketi (App Store) · reklamlı sürüm TASLAĞI (Görev 6a, v0.99.64)

> `metinler.md` §5–6'daki reklamsız taslağın yerini alır (çıkışta). Kaynak: oyunun bugünkü veri akışı (`privacy.html`) + AdMob SDK'sının topladıkları. ⚑ Google'ın AdMob için yayımladığı veri güvenliği rehberi çıkıştan önce yeniden okunmalı (SDK sürümüne göre değişebiliyor): https://developers.google.com/admob/android/privacy/play-data-disclosure

## 1 · Google Play veri güvenliği

**Genel sorular**

| Soru | Yanıt |
|---|---|
| Uygulama kullanıcı verisi topluyor ya da paylaşıyor mu? | Evet |
| Toplanan bütün veriler aktarımda şifreleniyor mu? | Evet (HTTPS; WebSocket'ler WSS) |
| Kullanıcı verilerinin silinmesini isteyebilir mi? | Evet: mağaza sayfasındaki geliştirici e-postası; sıralama ve istatistik 60 günde, 60 gün güncellenmeyen rank kaydı ve 24 ay hareketsiz kalan yarış sayaçları ile ödüller kendiliğinden silinir; arkadaş odası ve canlı maç verisi saklanmaz (tırmanma Ranked'inin sonucu rank kaydına işlenir) |
| Hesap oluşturma | Yok (anonim kimlik; kullanıcı adı/parola yok). Hesap silme bağlantısı sorusu: hesap oluşturulmadığı için "uygulama hesap oluşturmaz". |
| Aileler politikası / çocuk hedefi | Hayır (13+) |

**Veri türleri** ("Paylaşılan": üçüncü tarafa aktarım. Hizmet sağlayıcıya (Firebase, Cloudflare) giden ve bizim adımıza işlenen veri Play'in tanımında paylaşım sayılmaz; AdMob SDK'sının Google adına topladığı veri ise **paylaşılan** olarak bildirilir.)

| Veri türü | Toplanan | Paylaşılan | Amaç | İsteğe bağlı mı | Kaynak |
|---|---|---|---|---|---|
| Kişisel bilgi → Ad (takma ad) | ✔ | ✘ | Uygulama işlevi (sıralama, arkadaş odası, canlı maç rakibi görür) | Hayır (varsayılan "Climber"), değiştirilebilir | Oyun |
| Uygulama etkinliği → Uygulama içi etkileşimler | ✔ | ✔ (reklam etkileşimleri, Google) | Analiz (bölüm toplamları), uygulama işlevi (puan, maç konumu, tırmanma Ranked'inin rank kaydı: puan, güç, maç sayıları, sezon; yarış başarımlarının sayaçları ve kazanılan ödüller), sahtekârlık önleme ve güvenlik (tırmanma yarışında dokunuş kaydıyla koşu denetimi; kayıt saklanmaz), reklam (gösterim/izleme/tıklama) | İstatistik kapatılabilir; reklam yalnız izlenirse | Oyun + AdMob |
| Uygulama bilgileri ve performans → Çökme kayıtları, Tanılama | ✔ | ✔ (Google) | Reklam (SDK tanılaması), sahtekârlık önleme | Yalnız reklam izlenirse | AdMob |
| Cihaz ya da diğer kimlikler → Reklam kimliği / cihaz kimliği | ✔ | ✔ (Google) | Reklam, analiz (reklam ölçümü), sahtekârlık önleme ve güvenlik; kişiselleştirme yalnız rızayla | Reklam izlenirse; kullanıcı cihazda silebilir | AdMob |
| Cihaz ya da diğer kimlikler → anonim Firebase kimliği | ✔ | ✘ | Uygulama işlevi (sıralama, rank kaydı), analiz | Çevrim içi özellikler | Oyun |
| Konum → Yaklaşık konum | ✔ ⚑ | ✔ (Google) | Reklam (IP'den ülke/bölge; rıza bölgesi) | — | AdMob |
| Konum (kesin), kişiler, fotoğraf, ses, dosyalar, takvim, finans, sağlık, mesajlar, e-posta, web geçmişi | ✘ | ✘ | — | — | — |

**Rank kaydı (v0.99.113–116, tırmanma Ranked denemesi; `privacy.html` §4):** anonim kimliğe bağlı satır (rank puanı, gizli güç, maç sayıları, en yüksek kademe, sezon, puan yazılmayan maç sayısı, son maçın rastgele kodu, güncelleme zamanı); 60 gün güncellenmezse silinir. Aynı iki oyuncunun günlük maç sayısı için iki kimlikten üretilen tek yönlü kod en çok 2 gün durur. IP adresi saklanmaz: özeti yalnız açık bağlantıyla birlikte tutulur. Yeni veri türü gerektirmez: yukarıdaki "uygulama içi etkileşimler" ve "anonim Firebase kimliği" satırları kapsar. Ranked mağaza sürümünde kapalıysa bu paragraf ve iki satırdaki rank sözü çıkarılır.

**Yarış sayaçları ve ödüller (v0.99.128; `privacy.html` §4):** aynı anonim kimliğe bağlı bir sayaç satırı (maç, galibiyet, üç TAM, düşmeden bitirme, en kısa süre, son maçın rastgele kodu, güncelleme zamanı) ve kazanılan ödüllerin listesi (ad, değer, tarih). 24 ay hareketsizse silinir. Yeni veri türü yok: Uygulama etkinliği ve anonim kimlik satırlarına girer.

**Koşu denetimi (v0.99.134–135, tırmanma yarışı denemesi; `privacy.html` §4):** canlı tırmanma maçında dokunuş kaydı (hangi anda ekranın hangi yarısına basıldığı, ne zaman bırakıldığı) sunucuya gider; sonucu doğrulamak için maç sürerken bellekte oynatılır, saklanmaz, rakibe gitmez. Geriye kimliksiz günlük toplamlar kalır (sonuç, kaba neden, tarayıcı ailesi); 90 gün sonra silinir. Yeni veri türü yok: "uygulama içi etkileşimler" satırına girer; amaç uygulama işlevi, ayrıca sahtekârlık önleme ve güvenlik (formda bu amaç da işaretlenir).

⚑ **Yaklaşık konum:** Google'ın rehberi, AdMob SDK'sının IP adresinden yaklaşık konum türettiğini ve bunun "yaklaşık konum" olarak bildirilmesini önerir (geçmiş sürümlerde böyleydi). Çıkıştan önce rehberle teyit edilir; bildirmemek ret sebebi olabilir, gereğinden fazla bildirmek değildir.

**Android izinleri (manifest):** `INTERNET`, `VIBRATE`; AdMob SDK'sı `com.google.android.gms.permission.AD_ID`'yi kendisi ekler (Android 13+ için reklam kimliği izni). Play Console'daki "reklam kimliği kullanıyor mu" sorusu: **Evet, reklam ve analiz için**.

**Reklam içeriyor mu?** Evet (mağaza sayfasında "Reklam içerir" etiketi).

## 2 · App Store gizlilik etiketi ("App Privacy")

| Kategori | Veri | Kullanıcıya bağlı mı | İzleme için mi | Amaç |
|---|---|---|---|---|
| Identifiers | Device ID (IDFA; yalnız ATT izni verilirse) | Hayır | **Evet** | Third-Party Advertising |
| Identifiers | User ID (anonim Firebase kimliği) | Hayır | Hayır | App Functionality, Analytics |
| Usage Data | Product Interaction (oyun toplamları, rank kaydı, reklam etkileşimleri) | Hayır | Hayır (oyun) / Evet (reklam, izinle) | Analytics, App Functionality, Third-Party Advertising |
| Usage Data | Advertising Data | Hayır | Evet (izinle) | Third-Party Advertising |
| Diagnostics | Crash Data, Performance Data (SDK) | Hayır | Hayır | Third-Party Advertising (SDK), App Functionality |
| Location | Coarse Location (IP'den, SDK) ⚑ | Hayır | Hayır | Third-Party Advertising |
| User Content | Other User Content (takma ad) | Hayır | Hayır | App Functionality |

- ⚑ **"Kullanıcıya bağlı mı: Hayır"** yanıtı çıkıştan önce yeniden bakılmalı: sıralama satırları ve rank kaydı anonim kimlikle birlikte saklanır (kimlik gerçek kişiyle eşleştirilmez).
- **Tracking: Evet** (ATT izniyle IDFA → üçüncü taraf reklam). Bu yüzden ATT sorusu zorunlu ([App Store kuralı 5.1.2(i)](https://developer.apple.com/app-store/review/guidelines/)).
- Gizlilik bildirimi: uygulama ve SDK'lar için `PrivacyInfo.xcprivacy` (Google Mobile Ads SDK kendi bildirimini taşır; uygulamanınki iOS aşamasında: `UserDefaults`/`localStorage` gerekçesi).

## 3 · İçerik derecelendirmesi (IARC) eki

`metinler.md` §4'e ek: "Uygulama reklam içeriyor mu?" **Evet**. Rastgele ödül (Market kutusu) yanıtı aynı (gerçek parayla satın alma yok). "Kullanıcılar etkileşime giriyor mu?" **Evet**: takma ad sıralamada ve canlı maçta rakibe görünür; sohbet yok, konum paylaşımı yok.
