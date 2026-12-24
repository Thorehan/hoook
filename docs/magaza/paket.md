# Mağaza paketi (Capacitor) · iskelet, paket içi denetim, APK aşaması

> 24/12/2026, v0.99.169. Android Studio, JDK ve SDK **kurulmadı, hiçbir şey derlenmedi**; aşağıdaki ✅ işaretleri kod okuması ve `node tools/paket-denetle.js` demektir, cihaz denemesi değil. Paket adı kesin: **`com.fundaymorninggames.hoook`**. Uygulama adı **Hoook!**.
> Kaynaklar (24/12/2026): [Play hedef API](https://support.google.com/googleplay/android-developer/answer/11926878) · [Capacitor 9 geçişi](https://capacitorjs.com/docs/updating/9-0) · [Capacitor Android](https://capacitorjs.com/docs/android) · [SystemBars](https://capacitorjs.com/docs/apis/system-bars) · [16 KB sayfa](https://developer.android.com/guide/practices/page-sizes)

## 1 · İskelet

| Dosya | Ne |
|---|---|
| `package.json` | Yalnız paket araçları (Capacitor 9.1.1, eklentiler). Web oyunu yine derlemesiz; Pages bu dosyayı kullanmaz. `"type"` yok: `tools/` CommonJS kalır. Node ≥ 24 (Capacitor 9 CLI şartı). |
| `capacitor.config.json` | `appId com.fundaymorninggames.hoook`, `appName "Hoook!"`, `webDir www`, Android `https` şeması, arka plan `#0f1016` (manifest rengi), hata ayıklama kapalı. |
| `tools/paket-hazirla.js` (`npm run paket`) | Web dosyalarını `www/`'ye kopyalar (bugün 62 dosya, 3,2 MB). `vitrin/`, `docs/`, `tools/`, `sunucu/`, `sw.js`, `hesap-sil.html` ve `js/hesap-sil.js` girmez. `index.html`'in yüklediği her dosyayı denetler. Sürümü ve AdMob uygulama kimliğini Android dosyalarına yazar. |
| `tools/paket-denetle.js` | İskeletin derlemesiz denetimi: dosya listesi, izinler, API düzeyleri, simge boyutları, kimlikler, betik sırası, video çağrı yerleri. Bekleyen işleri ayrı sayar. |
| `tools/magaza-simge.py` | Mağaza ve Android simgelerini `tools/simge.py`'nin çiziminden üretir. |
| `android/` | `npx cap add android` çıktısı. Web kopyası ve derleme çıktıları git'e girmez. |
| `js/paket.js` | Paket köprüsü; web'de hiçbir şey yapmaz (§2). |
| `js/reklam.js` | Reklam katmanı (`reklam.md`). |
| `.gitignore` | `www/` eklendi (`node_modules/` zaten vardı). |

Eklentiler (hepsi Capacitor 9): `@capacitor/app` 9.0.2 (geri tuşu, bağlantılar), `@capacitor/browser` 9.0.2 (dış bağlantı), `@capacitor/share` 9.0.2, `@capacitor/clipboard` 9.0.2, `@capacitor/haptics` 9.0.0, `@capacitor-community/admob` 9.0.0. `npx cap sync android` altısını da buldu.

Android'e elle eklenenler: AdMob uygulama kimliği (TEST), `VIBRATE` izni, dikey ekran, `allowBackup="false"`, oyunun simgesi ve koyu açılış ekranı, açıkça yazılı `targetSdkVersion`. AdMob'un reklam arayüzü bağımlılığı 1.2.3'e sabitlendi (`gradle.properties`), yoksa her derlemede sürümü değişebilir.

**API düzeyi:** en düşük 26 (Android 8), hedef ve derleme 37. Play 31/08/2026'dan beri yeni uygulamada en az 36 istiyor: karşılanıyor. **16 KB sayfa:** 01/02/2027'den sonra uymayan güncelleme yayınlanamıyor; oyunun kendi yerel kütüphanesi yok, eklentilerinki derlenen pakette denetlenir.

**İzinler:** `INTERNET`, `VIBRATE`. AdMob'un `AD_ID` ve ağ durumu gibi izinler eklemesi beklenir; kesin liste derlenen pakette görülür.

**Sürümler:** kilitli sürümler Capacitor 9.1.1 ve AdMob eklentisi 9.0.0. 24/12/2026'da yayındaki son sürümler 9.2.1 ve 9.1.2. Kurulum günü bir kez yükseltilip sınanır; şimdi değiştirilmedi.

**iOS:** `npx cap add ios` çalıştırılmadı; Mac'te **Xcode 27+** ile kurulur, en düşük iOS 16.

**Pages ve kontrol.js etkilenmedi:** `kontrol.js` yalnız `js/`, `js/dil/`, `tools/` ve `index.html`/`sw.js` listesine bakar; `android/` ve `www/`'ye bakmaz. Pages `package.json`, `capacitor.config.json`, `android/` dosyalarını da yayınlar ama oyun bunları yüklemez (zararsız, gizli bilgi yok).

## 2 · Paket içi davranış denetimi

Kod okundu; düzeltilenler ✅, APK aşamasında cihazda bakılacaklar ☐.

| Konu | Durum | Ne yapıldı / ne kaldı |
|---|---|---|
| Servis çalışanı | ✅ | Pakette kaydedilmez (`screens.js` → `KuyuPaket.yerel`). Dosyalar zaten paketin içinde; iOS'ta (`capacitor://`) zaten çalışmaz, Android'de eski önbellekle karışma riski olurdu. |
| Paylaşılan bağlantılar | ✅ | Oda daveti (`arkadas.js`) ve meydan okuma (`game.js`) `location.origin + location.pathname` kullanıyordu; pakette bu `https://localhost/` olurdu (arkadaşa çalışmayan bağlantı). Artık `KuyuPaket.kok()`: web'de aynı adres, pakette `https://thorehan.github.io/hoook/`. |
| Android geri tuşu | ✅ | Web'de geri `popstate` ile yakalanıyor; pakette WebView geçmişi bitince geri uygulamayı hemen kapatırdı ve "tekrar geri" uyarısı tutmazdı. Pakette `@capacitor/app` `backButton` dinleniyor, sıra web'dekiyle aynı (`screens.js` → `geriTusu`): pencere kapanır → oyun durur → OYNA'ya dönülür → "Çıkmak için tekrar geri" → 2 sn içinde ikinci geri `App.exitApp()`. Web davranışı değişmedi. |
| Dış bağlantılar | ✅ | Ayarlar → Gizlilik politikası (`target=_blank`) pakette sistem tarayıcısında (`@capacitor/browser`) ve herkese açık adresle açılır (paketteki kopya değil; böylece politika güncellenince paket güncellemesi gerekmez). |
| Paylaşma | ✅ | Android WebView'de `navigator.share` yok, oyun panoya düşerdi; pakette `@capacitor/share` ile sistemin paylaşım menüsü. |
| Pano | ✅ ☐ | Pakette hep `@capacitor/clipboard`: WebView'in kendi panosu okumaya izin vermediği için yedek kodunda "Yapıştır" çalışmazdı. |
| Titreşim | ✅ ☐ | Android: `VIBRATE` izni eklendi (WebView `navigator.vibrate` için şart). iOS WKWebView'de titreşim yok: pakette `@capacitor/haptics` ile kısa dokunuş hissi. Ayarlar'daki titreşim anahtarı ikisinde de geçerli. |
| Ses odağı | ✅ ☐ | Reklam ekrandayken oyun sesi susar (`KuyuReklam.dinle`). Arka plana geçince `visibilitychange` ile ses durur, oyun duraklar. ☐ Android'de Capacitor etkinlik duraklayınca WebView'e `visibilitychange` gidiyor mu cihazda bak; gitmiyorsa `App` `pause/resume` olaylarıyla aynı işlev çağrılır. Arama/bildirim sesi gelince AudioContext'in davranışı cihazda. |
| Güvenli alanlar | ✅ ☐ | `capacitor.config.json` → `SystemBars`: `insetsHandling: native`, `viewport-fit=cover`. WebView 140+ `env()` değerlerini doğru verir; daha eskisinde Capacitor sayfayı içeri alır, `env()` 0 olur. Eski ve yeni WebView'de çentikle bak. |
| Uygulama bağlantıları | ✅ iskelet ☐ | `appUrlOpen` ve açılış bağlantısı yakalanır; yalnız `oda` ve `meydan` geçer. Süzgeç ve dosya şablonları `sablon/` içinde; yol kararı bekliyor (`baglantilar.md`). |
| Çevrimiçi özellikler | ⛔ | **İki engel, ikisi de ana kolda.** (1) `js/online.js` → `yerelKilit()` adresi `localhost` olan her sayfayı geliştirme makinesi sayıp kapatıyor; paketin adresi de `localhost`. Kod Node'da paket ortamı taklit edilerek çalıştırıldı: kapalı çıktı. (2) Worker `KOKENLER` listesinde `https://localhost` ve `capacitor://localhost` yok; sunucu dağıtımı gerekir. |
| Firebase anonim giriş | ☐ | REST ile (`identitytoolkit`, `securetoken`). API anahtarında HTTP yönlendiren kısıtı varsa paketin `https://localhost` kaynağı reddedilebilir; Google Cloud konsolunda anahtar kısıtlarına bak (Törehan'ın hesabı). |
| Yazı tipleri | ✅ | v0.99.73'ten beri pakette; dışarı istek yok. |
| Çevrimdışı açılış | ✅ ☐ | Bütün dosyalar pakette. Uçak modunda ilk açılış cihazda denenir. |
| Yedekleme | ⚑ | Android'in Google yedeği kapalı (`allowBackup=false`), çünkü gizlilik metni ilerlemenin cihazda kaldığını söylüyor. Giriş de kapalıysa telefon değiştiren oyuncu ilerlemesini ancak yedek koduyla taşır. Törehan'ın kararı. |
| Kayıt güvenliği | ⛔ | Oyunun kaydı `localStorage`'da. Capacitor bunun geçici sayılması gerektiğini, telefonda yer azalınca işletim sisteminin silebileceğini yazıyor ([kaynak](https://capacitorjs.com/docs/guides/storage), 24/12/2026). Pakette kaydın bir kopyası `@capacitor/preferences`'a yazılmalı; kayıt boşsa oradan geri gelmeli. Oyunun kayıt yoluna dokunduğu için ana kol. |
| `?` bayrakları | ✅ liste | Pakette adres çubuğu yok; bayrak ancak uygulama bağlantısının sorgusuyla gelebilir ve `paket.js` yalnız `oda` ve `meydan`'ı geçirir. Yani pakette deneme bayrakları (`?canli=0/1`, `?online=yerel`, `?olcum=1`, `?rank=1`, `?altin=1`, `?ay=`, `?sarnic=1`, `?makara=0`, `?kural=`, `?i10=0`, `?yazi=1`, `?otuz=eski`, `?cark=3`, `?olcum_gonder=`) yok. Karşılıkları: canlı eşleşme kapatma anahtarı `js/canli.js` → `ACIK` (yayınla gelir; pakette ancak paket güncellemesiyle); ölçüm Ayarlar → Anonim istatistik; `?olcum=1` gerekiyorsa Chrome uzaktan hata ayıklama (yalnız hata ayıklama paketinde). |
| Tam ekran ayarı | ⛔ | WebView'de çalışmaz; satır pakette gizlenmeli (ana kol). |
| Yükleme ekranı ve simge | ✅ ☐ | Capacitor'ın öntanımlı görselleri gitti; oyunun simgesi ve koyu zemin geldi. Cihazda kırpılmaya bak. |
| Dil | ✅ | Dil seçimi `localStorage`'da; paket kendi deposunu kullanır (web kaydı pakete taşınmaz; yedek kodu ile taşınır). |

## 3 · Sürüm adı ve kodu kuralı

- **Ad** = `index.html`'deki "Hoook v…" etiketi (`0.99.64`; iki parçalıysa `.0` eklenir).
- **Kod** = A·1 000 000 + B·1 000 + C → `0.99.64` = 99064, `0.99.169` = **99169**, `1.0.0` = 1 000 000. Hep artar; B ve C 999'u aşarsa betik durur.
- `tools/paket-hazirla.js` her çalışmada `android/app/build.gradle` → `versionCode`/`versionName`'i yazar. iOS'ta aynı değerler `CFBundleShortVersionString`/`CFBundleVersion` olur (iOS aşamasında).
- Aynı web sürümünden ikinci bir paket gerekirse (yalnız yerel düzeltme) web sürümü de artırılır; kod asla elle düşürülmez.

## 4 · APK aşamasında yapılacaklar (sırayla)

1. Android Studio (JDK ve Android SDK birlikte, birkaç GB) kurulur; Node ≥ 24.
2. `npm install` → `npm run paket:android` (kopya + sürüm + `cap sync`).
3. Ana koldaki `yerelKilit` düzeltmesinin alındığını denetle: `node tools/paket-denetle.js`.
4. Worker `KOKENLER`'e `https://localhost` ve `capacitor://localhost` eklenir, Worker dağıtılır (Fable). Firebase API anahtarı kısıtlarına bakılır.
5. Android Studio'da hata ayıklama APK'sı; telefonda: geri tuşu sırası, paylaşma, pano, titreşim, ses (arka plan, reklam), güvenli alanlar, gizlilik bağlantısı, çevrimdışı açılış, yazı tipi, test reklamı (ödül, kapatma, uçak modu), AB rıza formu (UMP hata ayıklama coğrafyası `EEA` ile).
6. Yükleme anahtarı (upload key) oluşturulur; **anahtar ve parola depoya yazılmaz** (Play App Signing açık). İmza parmak izi (SHA-256) `assetlinks.json` için alınır (`baglantilar.md`).
7. Uygulama bağlantıları kararına göre niyet süzgeci ve `assetlinks.json`.
8. AdMob'da uygulama kaydı ve gerçek ödüllü birim → `js/reklam.js` → `KIMLIK` (test false). Kapalı denemede test cihazı kayıtlı kalır.
9. Play Console: imzalı AAB, kapalı deneme kanalı (kişisel hesapta 12 deneyici × 14 gün, kuruluş hesabında bu şart yok; hesap türü ortak karar, `hesaplar.md`), veri güvenliği formu (`veri-guvenligi.md`), gizlilik politikasının reklamlı sürümü yayına (`gizlilik-reklamli-taslak.md`).
10. `reklam.md` §4'teki eksikler (ana kol).
11. iOS: Mac'te `npx cap add ios`, `Info.plist` (`GADApplicationIdentifier`, `SKAdNetworkItems`, `NSUserTrackingUsageDescription`), gizlilik bildirimi (PrivacyInfo.xcprivacy), TestFlight.
