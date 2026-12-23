# Veri güvenliği formu (Google Play) ve gizlilik etiketi (App Store) · reklamlı sürüm TASLAĞI (Görev 6a, v0.99.64)

> `metinler.md` §5–6'daki reklamsız taslağın yerini alır (çıkışta). Kaynak: oyunun bugünkü veri akışı (`privacy.html`) + AdMob SDK'sının topladıkları. ⚑ Google'ın AdMob için yayımladığı veri güvenliği rehberi çıkıştan önce yeniden okunmalı (SDK sürümüne göre değişebiliyor): https://developers.google.com/admob/android/privacy/play-data-disclosure

## 0 · Hazır yanıt tablosu (v0.99.142, Görev 62 · 2d)

Forma girerken bu tablo esas alınır; ayrıntı ve gerekçe §1'de. "Bağlı hesap" satırları yalnız Google ile giriş mağaza sürümünde **açıksa** işaretlenir (bugün `?giris=1` arkasında, pakette kapalı). "Reklam" satırları yalnız AdMob'lu sürümde.

| Play'deki veri türü | Bizde ne | Toplanıyor mu | Paylaşılıyor mu | Geçici işleme mi | Zorunlu mu | Amaç (formdaki adıyla) | Silinebilir mi |
|---|---|---|---|---|---|---|---|
| Kişisel bilgi → Ad | takma ad (sıralama, maç; bağlı hesapta kaydın içinde) | Evet | Hayır | Hayır | Evet | App functionality | Evet; sıralamada 60 günde kendiliğinden |
| Kişisel bilgi → User IDs | bağlı hesabın Firebase kimliği | Evet, **bağlı hesap** | Hayır | Hayır | İsteğe bağlı | App functionality, Account management | Evet, hesap silinince |
| Kişisel bilgi → E-posta ve öbürleri | — | Hayır (Google'dan yalnız `openid` istenir) | Hayır | — | — | — | — |
| Uygulama etkinliği → App interactions | bölüm toplamları, günlük dönüş, puan, maç konumu, rank kaydı, yarış sayaçları ve ödülleri | Evet | Hayır (**reklam:** Evet, Google) | Hayır | İstatistik kapatılabilir, puan ve maç çevrimiçi oyunda zorunlu | App functionality, Analytics (**reklam:** Advertising or marketing) | Evet; 60 gün / 24 ay |
| Uygulama etkinliği → App interactions (koşu denetimi, gölge kipi) | tırmanma maçında dokunuş anları ve ekran yarısı | Evet | Hayır | **Evet**: yalnız maç sırasında bellekte | Evet, o modda | App functionality, **Fraud prevention, security, and compliance** | Saklanmaz; kimliksiz toplamlar 90 günde |
| Uygulama etkinliği → Other actions | oyun kaydı (bölüm, yıldız, eşya, istatistik) | Evet, **bağlı hesap** | Hayır | Hayır | İsteğe bağlı | App functionality | Evet, hesap silinince; çakışma yedeği 30 gün (yalnız sonuncusu) |
| Cihaz ya da diğer kimlikler | anonim Firebase kimliği (misafir) | Evet | Hayır (**reklam:** reklam kimliği Google'a, Evet) | Hayır | Çevrimiçi oyunda evet | App functionality, Analytics, Fraud prevention, security, and compliance | Evet; 60 gün / 24 ay |
| Konum (kesin ya da yaklaşık) | — | Hayır (**reklam:** yaklaşık, Google ⚑) | Hayır (**reklam:** Evet) | — | — | (**reklam:** Advertising or marketing) | — |
| Tanılama, çökme | — | Hayır (**reklam:** SDK, Google) | Hayır (**reklam:** Evet) | — | — | (**reklam:** Advertising or marketing) | — |
| Finans, sağlık, mesaj, fotoğraf, ses, dosya, takvim, kişiler, web geçmişi | — | Hayır | Hayır | — | — | — | — |

- **Bir veri türünün iki satırı varsa** formda tek kez işaretlenir, amaçlar birleştirilir. Aynı türün bir kısmı saklandığı için "App interactions" için "geçici" yanıtı **Hayır** seçilir.
- **IP adresi:** adres saklanmaz; oda kodu denemelerinde tek yönlü özeti en çok ~20 dk, eşleşmede yalnız açık bağlantıyla birlikte tutulur. Amaç güvenlik; "Cihaz ya da diğer kimlikler" satırının güvenlik amacı bunu kapsar.
- **Hizmet sağlayıcı paylaşım sayılmaz** (Firebase ve Cloudflare bizim adımıza işler; [Play yardım sayfası](https://support.google.com/googleplay/android-developer/answer/10787469), 23/12/2026'da okundu). Geçici işlenen veri mağaza sayfasında görünmez ama formda bildirilir.

**Hesap ve silme soruları**

| Soru | Giriş kapalıyken | Giriş açılınca |
|---|---|---|
| Hesap oluşturma yöntemi | Uygulama hesap oluşturmaz | Var: Google ile giriş (OAuth) |
| Hesap silme bağlantısı | gerekmez | `https://thorehan.github.io/hoook/hesap-sil.html` |
| Hesabı silmeden veri silme yolu | aynı sayfa (misafir verisi, web) ve `privacy.html`'de yazan stüdyo e-postası (mağaza sayfasına da aynı adres girilir) | aynı |
| Uygulama içi silme | — | Ayarlar → Hesap → Yönet → Hesabı sil (Play ikisini de ister: [hesap silme kuralı](https://support.google.com/googleplay/android-developer/answer/13327111)) |

⚑ Formdaki hesap sorularının birebir metni okunamadı (sayfanın o bölümü gelmedi); doldururken Play Console'daki seçeneklerle karşılaştırılmalı. ⚑ Yüklü uygulamada misafir verisi web sayfasından silinemez (kimlik uygulamanın içinde durur); mağaza sürümünde Hesap düğmesi misafire de açılmalı ya da e-posta yolu kalmalı.

## 1 · Google Play veri güvenliği

**Genel sorular**

| Soru | Yanıt |
|---|---|
| Uygulama kullanıcı verisi topluyor ya da paylaşıyor mu? | Evet |
| Toplanan bütün veriler aktarımda şifreleniyor mu? | Evet (HTTPS; WebSocket'ler WSS) |
| Kullanıcı verilerinin silinmesini isteyebilir mi? | Evet: `hesap-sil.html` ve `privacy.html`'de yazan stüdyo e-postası; sıralama ve istatistik 60 günde, 60 gün güncellenmeyen rank kaydı ve 24 ay hareketsiz kalan yarış sayaçları ile ödüller kendiliğinden silinir; arkadaş odası ve canlı maç verisi saklanmaz (tırmanma Ranked'inin sonucu rank kaydına işlenir) |
| Hesap oluşturma | (Google ile giriş açılınca değişir, bkz. §0.) Yok (anonim kimlik; kullanıcı adı/parola yok). Hesap silme bağlantısı sorusu: hesap oluşturulmadığı için "uygulama hesap oluşturmaz". |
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
| Identifiers | User ID (anonim Firebase kimliği) | Hayır (Google ile giriş açılınca **Evet**; oyun kaydı da "Gameplay Content" olarak kullanıcıya bağlı: Evet) | Hayır | App Functionality, Analytics |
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
