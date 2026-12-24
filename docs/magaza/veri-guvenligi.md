# Veri güvenliği (Google Play) ve gizlilik etiketi (App Store) · form yanıtları

> 24/12/2026'da v0.99.169'un kodundan doğrulandı (`js/online.js`, `js/hesap.js`, `js/canli.js`, `js/oda.js`, `sunucu/src/`). Reklamlı ilk sürüm içindir.
> **Kipler:** "Giriş" satırları yalnız Google ile giriş ilk sürümde açılırsa işaretlenir. "Reklam" satırları AdMob'dan gelir; Google'ın kendi açıklamasına dayanır, kodda ölçülmedi.
> Kaynaklar (24/12/2026): [Play veri güvenliği](https://support.google.com/googleplay/android-developer/answer/10787469) · [Play hesap silme](https://support.google.com/googleplay/android-developer/answer/13327111) · [AdMob Android veri açıklaması](https://developers.google.com/admob/android/privacy/play-data-disclosure) · [AdMob iOS veri açıklaması](https://developers.google.com/admob/ios/privacy/data-disclosure) · [Apple gizlilik etiketi](https://developer.apple.com/app-store/app-privacy-details/)

## 1 · Uygulamadan ne çıkıyor (koddan)

| Veri | Nereye | Ne zaman | Ne kadar durur |
|---|---|---|---|
| Anonim kullanıcı kimliği | Firebase | Ölçüm açıkken ilk açılıştan hemen sonra; kapalıysa ilk çevrimiçi işte | Oyuncu silene kadar |
| Oynanış sayaçları (gün, tür, bölüm; kimliksiz toplam) | Worker `/olay` | Anonim istatistik açıkken | Süresiz (kişiye bağlı değil) |
| O gün oynadı işareti (gün + kimlik) | `olay_oyuncu` | aynı | 60 gün |
| Takma ad, puan, metre + kimlik | `skorlar` | Günlük ya da Haftalık bitince | 60 gün |
| Son gönderim zamanı + kimlik | `gonderim` | aynı | 60 gün |
| Takma ad, kuşanılan eşyalar, en yüksek bölüm, maçta konum | Oda ve maç sunucusu, **rakip görür** | Oda ya da canlı maçta | Saklanmaz |
| Oda kurma sayacı (kimlikle), yanlış kod sayacı (IP özetiyle) | `oda_sinir` | Odada | ~20 dakika |
| IP adresi | Firebase ve Cloudflare bağlantı kurarken görür | Her istekte | Biz saklamıyoruz; sağlayıcıların kayıt süresi doğrulanmadı |
| Rank kaydı, yarış sayaçları, dokunuş kaydı | Worker | **Yalnız tırmanma yarışı denemesinde** | 60 gün · 24 ay · saklanmaz |
| Oyun kaydının tamamı + bağlı kimlik | `kayit`, `kayit_yedek` | **Yalnız giriş açılırsa** | Hesap silinene kadar; yedek 30 gün |
| Reklam kimliği, IP'den yaklaşık konum, etkileşim, tanılama | Google (AdMob) | Pakette, reklam istenirken | Google'ın kuralı |

Google girişinde yalnız `openid` istenir; ad ve e-posta istenmez. `js/olcum.js` yalnız ekrandaki performans göstergesidir, ağa bir şey göndermez.

## 2 · Google Play formu

**Genel**

| Soru | Yanıt |
|---|---|
| Veri topluyor ya da paylaşıyor mu? | **Evet** |
| Hepsi aktarımda şifreleniyor mu? | **Evet** (HTTPS, WSS) |
| Kullanıcı silinmesini isteyebilir mi? | **Evet**: stüdyo e-postası (gizlilik sayfasında yazılı). Uygulama içi düğme ana kolda açılınca o da |
| Hesap oluşturma yöntemi | Giriş kapalı: **hesap oluşturulmuyor**. Giriş açık: üçüncü taraf hesabı (Google) ⚑ seçeneğin birebir adı okunamadı |
| Hesap silme bağlantısı (giriş açıksa) | `https://thorehan.github.io/hoook/hesap-sil.html` + uygulama içi yol; Play ikisini de ister |
| Reklam içeriyor mu? | **Evet** |
| Reklam kimliği kullanıyor mu? | **Evet**: reklam, analiz, sahtekârlık önleme. `AD_ID` izninin SDK'dan geldiği derlenen pakette denetlenir ([kaynak](https://support.google.com/googleplay/android-developer/answer/6048248)) |

**Veri türleri**

| Tür | Toplanan | Paylaşılan | Geçici mi | Zorunlu mu | Amaç |
|---|---|---|---|---|---|
| Kişisel bilgi → **Ad** (takma ad) | Evet | Hayır | Hayır | Zorunlu | App functionality |
| Kişisel bilgi → **User IDs** (anonim Firebase kimliği) | Evet | Hayır | Hayır | Zorunlu | App functionality, Analytics, Fraud prevention; giriş açıksa Account management |
| Uygulama etkinliği → **App interactions** | Evet | **Evet** (Reklam) | Hayır | Zorunlu | App functionality, Analytics; Reklam: Advertising or marketing, Fraud prevention |
| Uygulama etkinliği → **Other actions** (puan, bölüm; giriş açıksa oyun kaydı) | Evet | Hayır | Hayır | Zorunlu | App functionality |
| **Device or other IDs** (Reklam kimliği) | Evet | **Evet** | Hayır | Zorunlu | Advertising or marketing, Analytics, Fraud prevention |
| Konum → **Approximate location** (IP'den, AdMob) | Evet | **Evet** | Hayır | Zorunlu | Advertising or marketing, Analytics, Fraud prevention |
| Uygulama bilgisi → **Diagnostics** (AdMob) | Evet | **Evet** | Hayır | Zorunlu | Advertising or marketing, Analytics, Fraud prevention |
| Uygulama bilgisi → **Crash logs** ⚑ | derlenen SDK sürümünün açıklamasına göre | | | | |
| Kesin konum, e-posta, telefon, finans, sağlık, mesaj, fotoğraf, ses, dosya, takvim, kişiler, web geçmişi | Hayır | Hayır | | | |

- **Neden "Zorunlu":** istatistik kapatılabilir ve reklam seçime bağlıdır, ama aynı türün başka bir kısmı (puan, maç konumu; reklam SDK'sının açılışta başlaması) kapatılamaz. Eksik bildirmek ret nedenidir, temkinli bildirmek değildir.
- **Anonim kimlik nerede:** eski taslak bunu "Device or other IDs" sayıyordu. Google hesap kimliğini "User IDs", cihaz ve kurulum kimliğini "Device or other IDs" diye ayırıyor; bizimki hesap kimliği. Bu bizim yorumumuz.
- **Firebase ve Cloudflare paylaşım sayılmaz**, bizim adımıza çalışırlar. AdMob bu istisnaya girmez.
- **Maçta rakibin gördükleri:** kullanıcının kendi başlattığı ve beklediği aktarım olarak paylaşım sayılmadı ⚑ (yorum).
- **Ranked denemesi açılırsa:** yeni veri türü gerekmez; App interactions'ın amaçlarına koşu denetimi nedeniyle Fraud prevention oyunun kendisi için de eklenir.
- ⚑ **AdMob'un açıklaması SDK 25.6.0 için.** Kullandığımız eklenti Google'ın yeni nesil SDK'sını taşıyor; derleme günü onun kendi açıklamasına bakılır.

## 3 · App Store "App Privacy"

| Veri | Kullanıcıya bağlı | İzleme | Amaç |
|---|---|---|---|
| Identifiers → **User ID** (anonim kimlik) | **Evet** | Hayır | App Functionality, Analytics |
| Identifiers → **Device ID** (AdMob) | Evet ⚑ | **Evet** | Third-Party Advertising, Analytics |
| User Content → **Gameplay Content** (puan; giriş açıksa oyun kaydı) | **Evet** | Hayır | App Functionality |
| User Content → **Other User Content** (takma ad) | **Evet** | Hayır | App Functionality |
| Usage Data → **Product Interaction** | **Evet** | Evet (AdMob payı) ⚑ | App Functionality, Analytics, Third-Party Advertising |
| Usage Data → **Advertising Data** (AdMob) | Evet ⚑ | **Evet** | Third-Party Advertising, Analytics |
| Location → **Coarse Location** (AdMob) | Evet ⚑ | Evet ⚑ | Third-Party Advertising, Analytics |
| Diagnostics → **Crash Data, Performance Data** (AdMob) | Hayır ⚑ | Hayır ⚑ | Third-Party Advertising, Analytics |

- **Değişen yanıt:** eski taslak "bağlı değil" diyordu. Apple, kimlikle birlikte saklanan veriyi aksi gösterilmedikçe bağlı sayar; skor satırları kimlikle duruyor. Doğru yanıt **Evet**.
- Google'ın iOS sayfası veri türlerini sayıyor ama "bağlı" ve "izleme" yanıtını vermiyor; ⚑ satırlar temkinli yorumumuz.
- "İzleme" seçildiği için iOS'ta ATT izni sorulur; ödül bu izne bağlanamaz ([5.1.2(i)](https://developer.apple.com/app-store/review/guidelines/)). Kod ödülü ATT yanıtına bağlamıyor.
- iOS aşamasında uygulamanın kendi gizlilik bildirimi (`PrivacyInfo.xcprivacy`) de yazılır.

## 4 · Kullanıcı içeriği (takma ad)

Play'in tanımı, başka kullanıcıların gördüğü içeriği kapsıyor; takma ad açıkça geçmiyor ama sıralamada göründüğü için kapsama girebilir ([Play UGC](https://support.google.com/googleplay/android-developer/answer/9876937); Apple [1.2](https://developer.apple.com/app-store/review/guidelines/)). İki mağaza da süzme, şikâyet, engelleme ve iletişim adresi bekliyor.

| Beklenen | Bizde |
|---|---|
| Süzme | Var: `sunucu/src/ad.js`, ama sözcük listesi başka dillerde sınırlı |
| İletişim adresi | Var |
| Şikâyet et / engelle | **Yok** → Törehan'ın kararı (öneri: sıralamadaki ada basınca "Adı bildir" ve "Gizle"; bildirim stüdyoya, gizleme cihazda) |
| Kabul edilen kurallar | **Yok** → ad yazılan yerde tek cümle |

## 5 · `privacy.html` ile uymayan yerler (metin değiştirilmedi)

| # | Yer | Metin | Gerçek |
|---|---|---|---|
| 1 | §2 | Anonim hesap çevrim içi özellik kullanılınca açılır | Ölçüm öntanımlı açık olduğu için hesap ilk açılışta açılıyor |
| 2 | §2–5 | IP adresi yalnız oda ve eşleşme sayaçlarındaki özetiyle geçiyor | Firebase ve Cloudflare her istekte IP adresini görür |
| 3 | §3, §5 | Son gönderim zamanı geçmiyor | `gonderim` tablosu kimlikle 60 gün tutar |
| 4 | §4 | "Yeni odaları sayar" diyor, neyle saydığını söylemiyor | Kullanıcı kimliğiyle sayılır, ~20 dakika |
| 5 | §2 | Hesap bağlandı işareti geçmiyor | `hesap_bagli` (yalnız giriş açıksa) |
| 6 | §7 | Gerçek reklam yok | Mağaza sürümünde AdMob var |
| 7 | §5, §8 | Reklam kimliği yok, yaklaşık konum toplanmaz | AdMob ikisini de işler |

TR/EN metin önerileri: [ana-kol-istekleri.md](ana-kol-istekleri.md) §5. 1–5 bugün web için de geçerli; mağazayı beklemeden düzeltilebilir. 6–7 reklamlı metinle gelir ([taslak](gizlilik-reklamli-taslak.md)).

Çelişki değil ama eksik: §10, yüklü uygulamadaki misafire silme için e-posta yolunu gösteriyor. Uygulama içi düğme açılırsa bu cümle değişir.
