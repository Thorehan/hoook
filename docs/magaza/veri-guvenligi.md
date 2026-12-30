# Veri güvenliği (Google Play) ve gizlilik etiketi (App Store) · form yanıtları

> 24/12/2026'da v0.99.169'un kodundan doğrulandı (`js/online.js`, `js/hesap.js`, `js/canli.js`, `js/oda.js`, `sunucu/src/`). Reklamlı ilk sürüm içindir.
> **İlk sürümün kapsamı (Törehan, 24/12/2026):** Google girişi (iPhone'da Apple da), canlı maç ve satın alınan aylık pass açık. Bunların satırları kodu yazılınca yeniden denetlenir. "Reklam" satırları AdMob'dan gelir; Google'ın kendi açıklamasına dayanır, kodda ölçülmedi.
> **25/12/2026 (Görev 91):** giriş ve abonelik satırları v0.99.189'un kodundan yeniden denetlendi; `privacy.html` ve `hesap-sil.html` aynı şeyi söylüyor. Cihazda ölçülmedi.
> Kaynaklar (24/12/2026): [Play veri güvenliği](https://support.google.com/googleplay/android-developer/answer/10787469) · [Play hesap silme](https://support.google.com/googleplay/android-developer/answer/13327111) · [AdMob Android veri açıklaması](https://developers.google.com/admob/android/privacy/play-data-disclosure) · [AdMob iOS veri açıklaması](https://developers.google.com/admob/ios/privacy/data-disclosure) · [Apple gizlilik etiketi](https://developer.apple.com/app-store/app-privacy-details/)

## 1 · Uygulamadan ne çıkıyor (koddan)

| Veri | Nereye | Ne zaman | Ne kadar durur |
|---|---|---|---|
| Anonim kullanıcı kimliği | Firebase | Ölçüm açıkken ilk açılıştan hemen sonra; kapalıysa ilk çevrimiçi işte | Oyuncu silene kadar |
| Oynanış sayaçları (gün, tür, bölüm; kimliksiz toplam) | Worker `/olay` | Anonim istatistik açıkken | Süresiz (kişiye bağlı değil) |
| Bırakma ve ilk oturum sayaçları (Görev 102; `s_*`, `i_*`, kimliksiz toplam) | Worker `/olay` | Anonim istatistik açıkken | Süresiz (kişiye bağlı değil). Son bölüm ve gün yalnız cihazda; mağaza bildiriminde yeni veri türü yok |
| O gün oynadı işareti (gün + kimlik) | `olay_oyuncu` | aynı | 60 gün |
| Takma ad, puan, metre + kimlik | `skorlar` | Günlük ya da Haftalık bitince | 60 gün |
| Son gönderim zamanı + kimlik | `gonderim` | aynı | 60 gün |
| Ad bildirimi: iki kimlik, bildirilen ad, zaman | `ad_bildirim` | Oyuncu bir adı bildirirse | 60 gün; ikisinden biri hesabını silerse hemen |
| Gizlenen adın kimliği | `ad_gizli` | Stüdyo adı gizlerse | 60 gün; sıralamada kaydı varsa daha uzun |
| Takma ad, kuşanılan eşyalar, en yüksek bölüm, maçta konum | Oda ve maç sunucusu, **rakip görür** | Oda ya da canlı maçta | Saklanmaz |
| Oda kurma sayacı (kimlikle), yanlış kod sayacı (IP özetiyle) | `oda_sinir` | Odada | ~20 dakika |
| IP adresi | Firebase ve Cloudflare bağlantı kurarken görür | Her istekte | Biz saklamıyoruz; sağlayıcıların kayıt süresi doğrulanmadı |
| Rank kaydı, yarış sayaçları, dokunuş kaydı | Worker | **Yalnız tırmanma yarışı denemesinde** | 60 gün · 24 ay · saklanmaz |
| Oyun kaydının tamamı + bağlı kimlik | `kayit`, `kayit_yedek` | Oyuncu Google ya da Apple'a bağlarsa | Hesap silinene kadar; yedek 30 gün |
| E-posta, ad, fotoğraf adresi | Firebase | **Pakette Google'a bağlarken** belgenin içinde gelir, çıkarılamaz ([giris-paket.md](giris-paket.md)) | E-posta hesap silinene kadar; ad ve fotoğraf bağladıktan hemen sonra silinir |
| E-posta (gizli adres olabilir) | Firebase | **iPhone'da Apple'a bağlarken**, Apple belgeye koyarsa. Biz ad ve e-posta istemiyoruz ⚠ cihazda bakılacak | Hesap silinene kadar |
| Apple'ın tek kullanımlık kodu | Worker → Apple | Apple'a bağlı hesap silinirken | Saklanmaz |
| Satın alma belgesi, mağaza, ürün, durum, bitiş, yenileme, denetim zamanları | `abone` | Sezon kartı alınınca, geri yüklenince, mağaza bildirince | Bittikten ya da iadeden 180 gün sonra silinir; kimliği kalmayan kayıt normalde bir gün içinde; yerine yenisi geçen kayıt 180 gün |
| Abonelik ile kimliğin bağı (en çok 5 kimlik) | `abone_uid` | aynı | Hesap silinince hemen; yoksa abonelik kaydıyla birlikte |
| Doğrulama sayacı (kimliğin ve 10 dakikanın özeti) | `abone_sinir` | Belge gönderilince | En geç bir gün kadar |
| Reklam kimliği, IP'den yaklaşık konum, etkileşim, tanılama | Google (AdMob) | Pakette, reklam istenirken | Google'ın kuralı |

"Aboneliği yönet" düğmesi (v0.99.183, satış kapalı) mağazanın kendi abonelik sayfasını açar; adreste oyuncuya ait bilgi yoktur, oyun oraya veri göndermez.

**Web'deki** Google girişinde yalnız `openid` istenir; ad ve e-posta gelmez. Paket farklıdır (tablo). `js/olcum.js` yalnız ekrandaki performans göstergesidir, ağa bir şey göndermez.

## 2 · Google Play formu

**Genel**

| Soru | Yanıt |
|---|---|
| Veri topluyor ya da paylaşıyor mu? | **Evet** |
| Hepsi aktarımda şifreleniyor mu? | **Evet** (HTTPS, WSS) |
| Kullanıcı silinmesini isteyebilir mi? | **Evet**: oyunun içinden (Ayarlar), silme sayfasından ya da stüdyo e-postasıyla (gizlilik sayfasında yazılı) |
| Hesap oluşturma yöntemi | **Üçüncü taraf hesabı** (Google; iPhone'da Apple da) ⚑ seçeneğin birebir adı okunamadı |
| Hesap silme bağlantısı | `https://thorehan.github.io/hoook/hesap-sil.html` + uygulama içi yol; Play ikisini de ister |
| Reklam içeriyor mu? | **Evet** |
| Reklam kimliği kullanıyor mu? | **Evet**: reklam, analiz, sahtekârlık önleme. `AD_ID` izninin SDK'dan geldiği derlenen pakette denetlenir ([kaynak](https://support.google.com/googleplay/android-developer/answer/6048248)) |

**Veri türleri**

| Tür | Toplanan | Paylaşılan | Geçici mi | Zorunlu mu | Amaç |
|---|---|---|---|---|---|
| Kişisel bilgi → **Ad** (takma ad; Google belgesindeki ad) | Evet | Hayır | Hayır | Zorunlu | App functionality, Account management |
| Kişisel bilgi → **E-posta** (Google ya da Apple belgesinden) | **Evet** | Hayır | Hayır | **İsteğe bağlı** (giriş seçime bağlı) | Account management |
| Finansal bilgi → **Purchase history** (pass) | **Evet** | Hayır | Hayır | **İsteğe bağlı** | App functionality, Fraud prevention (sunucu belgeyi mağazaya sorar) |
| Kişisel bilgi → **User IDs** (anonim Firebase kimliği) | Evet | Hayır | Hayır | Zorunlu | App functionality, Analytics, Fraud prevention, Account management |
| Uygulama etkinliği → **App interactions** | Evet | **Evet** (Reklam) | Hayır | Zorunlu | App functionality, Analytics; Reklam: Advertising or marketing, Fraud prevention |
| Uygulama etkinliği → **Other actions** (puan, bölüm, bağlı hesabın oyun kaydı) | Evet | Hayır | Hayır | Zorunlu | App functionality |
| **Device or other IDs** (Reklam kimliği) | Evet | **Evet** | Hayır | Zorunlu | Advertising or marketing, Analytics, Fraud prevention |
| Konum → **Approximate location** (IP'den, AdMob) | Evet | **Evet** | Hayır | Zorunlu | Advertising or marketing, Analytics, Fraud prevention |
| Uygulama bilgisi → **Diagnostics** (AdMob) | Evet | **Evet** | Hayır | Zorunlu | Advertising or marketing, Analytics, Fraud prevention |
| Uygulama bilgisi → **Crash logs** ⚑ | derlenen SDK sürümünün açıklamasına göre | | | | |
| Kesin konum, telefon, kart ve banka bilgisi, sağlık, mesaj, fotoğraf, ses, dosya, takvim, kişiler, web geçmişi | Hayır | Hayır | | | |

- **Neden "Zorunlu":** istatistik kapatılabilir ve reklam seçime bağlıdır, ama aynı türün başka bir kısmı (puan, maç konumu; reklam SDK'sının açılışta başlaması) kapatılamaz. Eksik bildirmek ret nedenidir, temkinli bildirmek değildir.
- **Satın alma geçmişi neden var, kart neden yok:** Play kendi ödeme sisteminin topladığı kart bilgisini bildirmemizi istemiyor, ama satın alma geçmişini ayrıca düşünmemizi istiyor ([kaynak](https://support.google.com/googleplay/android-developer/answer/10787469)). Aboneliği sunucuda denetliyoruz (Görev 88), yani satın alma belgesi bize gelir. Kart bilgisi gelmez.
- **E-posta neden var:** sunucumuz görmez, ama telefondan Firebase'e gider ve Firebase bizim adımıza tutar. Bu toplama sayılır (yorumumuz). Fotoğraf adresi için ayrı bir tür bulunmadı ⚑.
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
| User Content → **Gameplay Content** (puan, bağlı hesabın oyun kaydı) | **Evet** | Hayır | App Functionality |
| Purchases → **Purchase History** (pass) | **Evet** | Hayır | App Functionality |
| Contact Info → **Email Address, Name** (Google ya da Apple belgesinden) ⚠ iPhone'da denenecek | **Evet** | Hayır | App Functionality |
| User Content → **Other User Content** (takma ad) | **Evet** | Hayır | App Functionality |
| Usage Data → **Product Interaction** | **Evet** | Evet (AdMob payı) ⚑ | App Functionality, Analytics, Third-Party Advertising |
| Usage Data → **Advertising Data** (AdMob) | Evet ⚑ | **Evet** | Third-Party Advertising, Analytics |
| Location → **Coarse Location** (AdMob) | Evet ⚑ | Evet ⚑ | Third-Party Advertising, Analytics |
| Diagnostics → **Crash Data, Performance Data** (AdMob) | Hayır ⚑ | Hayır ⚑ | Third-Party Advertising, Analytics |

- **Değişen yanıt:** eski taslak "bağlı değil" diyordu. Apple, kimlikle birlikte saklanan veriyi aksi gösterilmedikçe bağlı sayar; skor satırları kimlikle duruyor. Doğru yanıt **Evet**.
- Google'ın iOS sayfası veri türlerini sayıyor ama "bağlı" ve "izleme" yanıtını vermiyor; ⚑ satırlar temkinli yorumumuz.
- **24/12/2026 kararı sonrası izleme sütunu yeniden bakılacak ⚠.** İlk sürümde reklam kişiselleştirilmemiş ve izleme izni (ATT) sorulmuyor, IDFA okunamaz. "İzleme: Evet" işaretleyip izin sormamak çelişki olur ([5.1.2(i)](https://developer.apple.com/app-store/review/guidelines/)). Beklenen yanıt bütün satırlarda **Hayır**; iOS derlemesinde Google'ın kendi gizlilik bildirimine bakılıp kesinleşir. O bildirim izleme diyorsa ya ATT açılır ya da reklam ilk iPhone sürümünden çıkar.
- iOS aşamasında uygulamanın kendi gizlilik bildirimi (`PrivacyInfo.xcprivacy`) de yazılır.

## 4 · Kullanıcı içeriği (takma ad)

Play'in tanımı, başka kullanıcıların gördüğü içeriği kapsıyor; takma ad açıkça geçmiyor ama sıralamada göründüğü için kapsama girebilir ([Play UGC](https://support.google.com/googleplay/android-developer/answer/9876937); Apple [1.2](https://developer.apple.com/app-store/review/guidelines/)). İki mağaza da süzme, şikâyet, engelleme ve iletişim adresi bekliyor.

| Beklenen | Bizde |
|---|---|
| Süzme | Var: `sunucu/src/ad.js`, ama sözcük listesi başka dillerde sınırlı |
| İletişim adresi | Var |
| Şikâyet et / engelle | **Yok** → karar verildi (24/12/2026): ilk sürümden önce. Seçenekler ve öneri [ana-kol-istekleri.md](ana-kol-istekleri.md) §6. Bildirim kaydı form yanıtına yeni satır ekleyebilir ⚑ |
| Kabul edilen kurallar | **Yok** → ad yazılan yerde tek cümle |

## 5 · `privacy.html` ile uymayan yerler (1–5 ve 8–10 düzeltildi, 6–7 reklamı bekliyor)

| # | Yer | Metin | Gerçek |
|---|---|---|---|
| 1 | §2 | Anonim hesap çevrim içi özellik kullanılınca açılır | Ölçüm öntanımlı açık olduğu için hesap ilk açılışta açılıyor |
| 2 | §2–5 | IP adresi yalnız oda ve eşleşme sayaçlarındaki özetiyle geçiyor | Firebase ve Cloudflare her istekte IP adresini görür |
| 3 | §3, §5 | Son gönderim zamanı geçmiyor | `gonderim` tablosu kimlikle 60 gün tutar |
| 4 | §4 | "Yeni odaları sayar" diyor, neyle saydığını söylemiyor | Kullanıcı kimliğiyle sayılır, ~20 dakika |
| 5 | §2 | Hesap bağlandı işareti geçmiyor | `hesap_bagli` |
| 6 | §7 | Gerçek reklam yok | Mağaza sürümünde AdMob var |
| 7 | §5, §8 | Reklam kimliği yok, yaklaşık konum toplanmaz | AdMob ikisini de işler |
| 8 | §2 | Google'dan e-posta, ad ve fotoğraf "istemeyiz, almayız" | Web'de doğru. **Android paketinde yanlış olur** |
| 9 | §2 | Apple ile giriş geçmiyor | iPhone sürümünde var |
| 10 | — | Satın alma geçmiyor | Aylık pass satılacak |

TR/EN metin önerileri: [ana-kol-istekleri.md](ana-kol-istekleri.md) §5. 1–5 v0.99.176'da düzeltildi (24/12/2026). 6–7 reklamlı metinle gelir ([taslak](gizlilik-reklamli-taslak.md)). 8–10 v0.99.190'da düzeltildi (25/12/2026), "oyununda açıksa" ve "alırsan" koşuluyla: satış ve paket girişi açılmadan da doğru.

Çelişki değil ama eksik: §10, yüklü uygulamadaki misafire silme için e-posta yolunu gösteriyor. Uygulama içi düğme açılırsa bu cümle değişir.
