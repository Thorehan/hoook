# Mağaza hesapları: kişisel ya da kuruluş yolu (Görev 6a, v0.99.64)

> Hoook! mağazada **Funday Morning Games** adıyla açılacak (Törehan 07/12). **Hesapları kimin, ne zaman ve hangi türde açacağı ortakların ortak kararı**; bu belge yalnız yolları yan yana koyar. Hesapları bir ortak kendi tarayıcısında açar; Claude hesap açmaz, ödeme yapmaz. Bu belgeye ve depoya **e-posta, anahtar, parola, kart, kimlik ya da banka bilgisi yazılmaz**.
>
> Şartlar 07/12/2026'da resmi sayfalardan okundu, kaynak her bölümün başında. **⚠** işaretli olanlar resmi sayfada açıkça yazmıyordu; hesap açılırken ekranda yazana bakılır. Kur: 1 $ ≈ 51 TL (07/12/2026 civarı; ödeme anında değişir).

> **24/12/2026 denetimi** (kur ~51,45 TL, bütün tutarlar yaklaşık):
> - 12 deneyici × 14 gün şartı sürüyor, yalnız 13/11/2023'ten sonra açılan **kişisel** Play hesapları için ([kaynak](https://support.google.com/googleplay/android-developer/answer/14151465)). Plan: [kapali-deneme-magaza.md](kapali-deneme-magaza.md).
> - Play kaydı 25 $ (~1.285 TL) bir kez, kimlik ve gerçek bir Android telefonla cihaz doğrulaması ([kaynak](https://support.google.com/googleplay/android-developer/answer/6112435)).
> - Apple 99 $ (~5.095 TL) yıllık ([kaynak](https://developer.apple.com/programs/enroll/)).
> - AdMob artık `app-ads.txt` doğrulamadan reklamı tam göstermiyor ([reklam.md](reklam.md) §6).
> - Aşağıdaki öbür satırlar 07/12'de okundu, bu turda yeniden okunmadı.

## 0 · Önce verilecek karar: stüdyo tüzel kişi mi?

Mağazalarda "kuruluş" demek **tüzel kişilik** demek. Apple açıkça yazıyor: şahıs işletmeleri (sole proprietorship) tüzel kişi sayılmaz, bireysel kaydolur; ticari unvan (DBA) ve şubeler kabul edilmez. Türkiye'de bu, kuruluş yolu için en az bir **limited ya da anonim şirket** gerektiği anlamına gelir; şahıs şirketi bireysel yola düşer. ⚠ Şirket kurma ve yıllık muhasebe maliyeti resmi mağaza kaynağında yok; mali müşavirden alınmalı (bu belgede tahmin yazılmadı).

| | Kişisel / bireysel yol | Kuruluş yolu |
|---|---|---|
| Gereken | Bir ortağın kendi adı ve kimliği | Tüzel kişi (Ltd./A.Ş.), D-U-N-S numarası, şirket alan adında e-posta ve web sitesi (Apple) |
| Mağazada geliştirici adı | Play: "Funday Morning Games" yazılabilir, ama hesap sahibinin **yasal adı** ve ülkesi herkese açık bilgide görünür. Apple: satıcı adı **ortağın kendi adı** ("bireysel hesap kuruluş adını satıcı olarak gösteremez") | İki mağazada da satıcı **şirketin yasal adı** (ör. "Funday Morning Games Yazılım Ltd. Şti."; ad şirket unvanına bağlı) |
| Herkese açık iletişim | Play: yasal ad, ülke, e-posta; para kazanan uygulamada **tam adres** de | Play: şirket adı, D-U-N-S, şirket adresi, e-posta, telefon |
| 12 deneyici × 14 gün şartı (Play) | **Var** | **Yok** (şart yalnız 13/11/2023'ten sonra açılan kişisel hesaplar için yazılı) |
| Sonradan geçiş | Play: uygulama başka hesaba aktarılabilir (yeni hesap 25 $); Apple: bireysel hesap kuruluşa taşınabilir (istekle, D-U-N-S ile) | — |
| İlk yıl ücret (Play + Apple) | 25 $ + 99 $ = **124 $ (~6.325 TL)** | Aynı 124 $ + şirket giderleri ⚠ |

## 1 · Google Play Console

Kaynaklar: [Kayıt ve ücret](https://support.google.com/googleplay/android-developer/answer/6112435), [Hesap türleri](https://support.google.com/googleplay/android-developer/answer/10788890), [Doğrulama ve herkese açık bilgiler](https://support.google.com/googleplay/android-developer/answer/13628312), [Kapalı deneme şartı](https://support.google.com/googleplay/android-developer/answer/14151465), [Tacir (trader) durumu](https://support.google.com/googleplay/android-developer/answer/17594752), [Uygulama aktarımı](https://support.google.com/googleplay/android-developer/answer/6230247).

| | Kişisel hesap | Kuruluş hesabı |
|---|---|---|
| Ücret | Bir kez **25 $ (~1.275 TL)** | Aynı, bir kez **25 $ (~1.275 TL)** |
| Şart | 18+, yasal ad; Google devlet kimliği ve aynı adla kart isteyebilir; ön ödemeli kart olmaz; bilgiler geçersizse 25 $ geri verilmez | **D-U-N-S zorunlu** ("geçerli D-U-N-S olmadan kuruluş hesabı açılamaz"); şirket bilgileri D&B kaydıyla aynı; şirket web sitesi; geliştirici e-postası ve telefonu tek kullanımlık kodla doğrulanır |
| Süre | Kimlik doğrulaması ⚠ süre yazmıyor (genelde birkaç gün); Android cihaz doğrulaması (Play Console uygulamasıyla) | D-U-N-S başvurusu ücretsiz, **30 güne kadar**; ödeme yönteminin doğrulanması (küçük para yatırma ya da banka belgesi) **5 güne kadar**; toplam ⚠ yazmıyor |
| Mağazada ad | Geliştirici adı yasal addan farklı olabilir ve sonradan değiştirilebilir → **"Funday Morning Games"** görünür; ama geliştirici sayfasındaki herkese açık bilgide ortağın **yasal adı, ülkesi, e-postası**; para kazanan uygulamada **tam adresi** | Geliştirici adı "Funday Morning Games"; herkese açık bilgide şirket yasal adı, D-U-N-S, adres, e-posta, telefon |
| Tacir (AB DSA) | Tacir beyan eden kişisel hesap telefonunu da gösterir; adres de herkese açık olur. Reklam, kâr amacı işareti sayılıyor. AEA ve İngiltere'de "Sunan: …" satırında Google yerine geliştirici/tacir adı; **1 Mart 2027'den itibaren** bu iletişim bilgileri her ülkede görünür | Şirket bilgileri görünür (zaten herkese açık) |
| Kapalı deneme | **En az 12 deneyici, kesintisiz 14 gün**; bitmeden üretim ve ön kayıt kapalı | Şart sayfasında kuruluş hesabı geçmiyor → **şart yok** |

- **Sonradan kuruluşa geçmek:** hesabın türünü değiştirmenin resmi yolu bulunamadı ⚠. Bilinen yol **uygulama aktarımı**: yeni (kuruluş) hesabı açılır (25 $ daha), uygulama oraya taşınır; kullanıcılar, puanlar, yorumlar taşınır; deneme grupları ve geçmiş kazanç raporları taşınmaz; Firebase ve benzeri bağlantılar elle yeniden kurulur; destek 2 iş gününde yanıtlar. Paket adı aynı kalır.
- Her iki yolda: **Play App Signing** açık, paket `com.fundaymorninggames.hoook` (bir kez yüklenince değişmez), hedef kitle 13+, "reklam içerir", gizlilik adresi, veri güvenliği (`veri-guvenligi.md`), içerik derecelendirmesi (`metinler.md` §4).
- Android'in 2026 geliştirici doğrulaması Play'den dağıtılan uygulamaların çoğunu kendiliğinden kaydediyor ([kaynak](https://developer.android.com/developer-verification)).

## 2 · Apple Developer Program

Kaynaklar: [Kayıt](https://developer.apple.com/programs/enroll/), [Kayıt ayrıntıları](https://developer.apple.com/help/account/membership/program-enrollment/), [Hesap bilgisi güncelleme / bireyselden kuruluşa](https://developer.apple.com/help/account/membership/updating-your-account-information/), [D-U-N-S](https://developer.apple.com/help/account/membership/D-U-N-S/).

| | Bireysel | Kuruluş |
|---|---|---|
| Ücret | Yıllık **99 $ (~5.050 TL)** | Yıllık **99 $ (~5.050 TL)** |
| Şart | İki adımlı doğrulamalı Apple hesabı, reşit olmak, **yasal ad** (şirket adı yazmak gecikmeye yol açar); şahıs işletmeleri de bireysel | Tüzel kişi (ticari unvan, şube kabul edilmez), **D-U-N-S**, kaydı yapanın şirketi bağlama yetkisi, **şirket alan adında e-posta**, şirket alan adında **çalışan, herkese açık web sitesi** |
| Süre | Kayıtta hemen ödenir; 24 saatte onay gelmezse destek | Apple doğrulaması bitmeden ödeme yapılamaz, ⚠ süre yazmıyor; D-U-N-S Apple üzerinden **ücretsiz, 5 iş gününe kadar** (+2 iş günü Apple'a ulaşması; 2 haftayı geçerse D&B'ye yazılır) |
| App Store'da satıcı adı | **Ortağın kendi yasal adı** ("Funday Morning Games" satıcı olarak gösterilemez; uygulama adı ve açıklamada stüdyo adı geçebilir) | **Şirketin yasal adı** |
| Sonradan geçiş | Bireysel hesap kuruluşa taşınabilir: istek formu, kurucu/ortak olmak, D-U-N-S, istenirse şirket belgeleri; ⚠ süre yazmıyor | — |

- AB tacir (DSA) bilgilerinin App Store'da nasıl göründüğü bu sayfalarda yok ⚠ (App Store Connect'te tacir beyanı istenir; beyan eden bireyin adresi ve telefonu AB'de görünür, uygulama sırasında ekranda doğrulanmalı).
- iOS derlemesi için **Mac + Xcode** gerekir (Xcode yalnız macOS'ta).
- Apple hesabı Android çıkışını bekletmez; iOS ikinci adım.

## 3 · AdMob (ücretsiz)

Kaynaklar: [Hesap](https://support.google.com/admob/answer/7356219), [Ödeme profili](https://support.google.com/admob/answer/12835021), [Ödeme eşiği](https://support.google.com/admob/answer/2772208), [Ödeme yöntemi ve PIN](https://support.google.com/admob/answer/3001017), [Vergi bilgisi](https://support.google.com/admob/answer/2772513), [Uygulama onayı](https://support.google.com/admob/answer/10564477), [AB rızası](https://support.google.com/admob/answer/9760862), [Politika](https://support.google.com/admob/answer/2753860).

| | Bireysel ödeme profili | Kuruluş ödeme profili |
|---|---|---|
| Ücret | Ücretsiz | Ücretsiz |
| Ad | Ödeme profilindeki ad **banka hesabındaki adla birebir** | Şirket adı **vergi belgesindeki adla** aynı; ayrı alanda irtibat kişisi |
| Vergi | ABD dışı yayıncı W-8 formu verir (bireysel için W-8BEN; kuruluş için W-8BEN-E ⚠ sayfada ayrımı okunamadı); o ay ödeme almak için ayın 20'sinden önce; W-8 formlarının süresi dolar. ABD kaynaklı kazançtan stopaj oranı ⚠ doğrulanmadı | Aynı |
| Seçim | Profil türü **sonradan değiştirilemez** | Aynı |

- Ülke sonradan değişmez; hesap doğrulaması genelde 24 saat, nadiren 2 haftaya kadar.
- Bakiye **10 $**'a ulaşınca adrese **PIN** postalanır (4 ay geçerli); PIN girilmeden ödeme yok. Ödeme yöntemi adrese göre EFT ya da havale.
- **Ödeme eşiği 100 $**: ayın 20'sinde eşiği aşan bakiye ~21'inde ödenir; azı devreder.
- Play hesabı kuruluş, AdMob bireysel olabilir mi: yasaklayan ya da izin veren resmi sayfa bulunamadı ⚠ (gelirin vergisi kimin adına kesilecekse AdMob o ada açılmalı; ortak karar).
- Gizlilik ve mesajlaşma → AB yönetmelikleri: Google'ın rıza mesajı (UMP) kurulur, gizlilik politikası adresi girilir; iOS için IDFA açıklama mesajı.
- Uygulama "henüz yayınlanmadı" diye eklenebilir → gerçek **uygulama kimliği** ve **ödüllü birim** → `js/reklam.js` → `KIMLIK` (bunlar gizli değil). Onay incelemesi uygulama Play'de listelenip bağlanınca başlar; gizli Play uygulamaları bağlanamaz.
- Geliştirme ve denemede **hep test reklamı**; kendi reklamına tıklamak hesabın kapatılmasına yol açabilir.

## 4 · Hangi adım neyi bekletir

- **Play hesabı** → kapalı deneme kanalı → (kişisel hesapta **12 deneyici × 14 gün**) → üretim (çıkış). Kişisel yolda çıkıştan en az ~3 hafta önce hesap hazır olmalı; kuruluş yolunda bu şart yok ama **D-U-N-S (30 güne kadar)** ve şirketin kendisi önce gelir.
- **Play App Signing** (ilk AAB yüklenince) → imza parmak izi → `assetlinks.json` (yol kararı `baglantilar.md`).
- **AdMob uygulama kaydı** → gerçek reklam kimlikleri; **AdMob onayı Play listelemesini bekler**. Ödeme profili türü (bireysel/kuruluş) değiştirilemediği için Play kararıyla birlikte verilmeli.
- **AdMob UMP mesajı** → AB oyuncusuna rıza formu.
- **Apple hesabı + Mac** → iOS paketi, TestFlight; Android'i bekletmez.
- **Hesap türü kararı** (kişisel/kuruluş) her şeyin önünde: Play'de sonradan türü değiştirmek yerine uygulama aktarımı gerekir; Apple'da bireyselden kuruluşa taşınabilir; AdMob ödeme profili hiç değişmez.

## 5 · Ortak karar için sorular (⚑)

1. Stüdyo şimdi tüzel kişi mi, çıkıştan önce olacak mı? (Kuruluş yolunun ön şartı.)
2. Kişisel yolda hesap hangi ortağın adına (yasal adı ve Play'de para kazanan uygulamada adresi herkese açık olur; Apple'da satıcı adı o kişinin adı)?
3. Kişisel yolda 12 deneyici listesi kimden toplanır?
4. AdMob geliri kimin adına (banka hesabı ve W-8 formu aynı ada)?
5. Apple ne zaman: Android çıkışıyla mı, sonra mı?
