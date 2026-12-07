# Mağaza paketi (Capacitor) · iskelet, paket içi denetim, APK aşaması (Görev 6a, v0.99.64)

> Kurulumsuz hazırlık (Törehan 07/12): Android Studio ve JDK kurulmadı, APK çıkarılmadı, hesap açılmadı. Yalnız npm paketleri indirildi. Paket adı kesin: **`com.fundaymorninggames.hoook`**. Uygulama adı **Hoook!**.

## 1 · İskelet

| Dosya | Ne |
|---|---|
| `package.json` | Yalnız paket araçları (Capacitor 9.1.1, eklentiler). Web oyunu yine derlemesiz; Pages bu dosyayı kullanmaz. `"type"` yok: `tools/` CommonJS kalır. Node ≥ 24 (Capacitor 9 CLI şartı). |
| `capacitor.config.json` | `appId com.fundaymorninggames.hoook`, `appName "Hoook!"`, `webDir www`, Android `https` şeması, arka plan `#0f1016` (manifest rengi), hata ayıklama kapalı. |
| `tools/paket-hazirla.js` (`npm run paket`) | Web dosyalarını `www/`'ye kopyalar (`index.html`, `privacy.html`, `manifest.webmanifest`, `css/`, `js/`, `assets/`); `docs/`, `tools/`, `sunucu/`, `node_modules/`, `android/`, `.git` kopyalanmaz. Kopyada `index.html`'in yüklediği her dosyayı denetler. Sürüm adını ve kodunu yazar (§3), AdMob uygulama kimliğini `strings.xml`'e `js/reklam.js`'ten yazar. |
| `android/` | `npx cap add android` çıktısı (JDK/SDK istemedi, Gradle çalışmadı). Git'e giren 53 dosya; `android/app/src/main/assets/public` (web kopyası) ve derleme çıktıları Capacitor'ın kendi `.gitignore`'uyla dışarıda. |
| `js/paket.js` | Paket köprüsü; web'de hiçbir şey yapmaz (§2). |
| `js/reklam.js` | Reklam katmanı (`reklam.md`). |
| `.gitignore` | `www/` eklendi (`node_modules/` zaten vardı). |

Eklentiler (hepsi Capacitor 9): `@capacitor/app` 9.0.2 (geri tuşu, bağlantılar), `@capacitor/browser` 9.0.2 (dış bağlantı), `@capacitor/share` 9.0.2, `@capacitor/clipboard` 9.0.2, `@capacitor/haptics` 9.0.0, `@capacitor-community/admob` 9.0.0. `npx cap sync android` altısını da buldu.

Android'e elle eklenenler (`AndroidManifest.xml`): AdMob `APPLICATION_ID` meta verisi (`@string/admob_app_id`, şimdilik TEST), `VIBRATE` izni (WebView'de titreşim), dikey ekran. Hedef API: şablon `targetSdkVersion 37`, `minSdkVersion 26` (Play'in 31/08/2026'dan beri şartı API 36 ve üstü ([Play hedef API](https://support.google.com/googleplay/android-developer/answer/11926878)): karşılanıyor).

**iOS:** `npx cap add ios` çalıştırılmadı (Windows'ta CocoaPods yok; iOS projesi Mac'te Xcode ile kurulur). `@capacitor/ios` paketi kurulu.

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
| Pano | ✅ | `navigator.clipboard` yoksa `@capacitor/clipboard` (yedek kodu, istatistik, davet). ☐ Android'de WebView panosu çalışıyorsa eklenti hiç devreye girmez; cihazda bak. |
| Titreşim | ✅ ☐ | Android: `VIBRATE` izni eklendi (WebView `navigator.vibrate` için şart). iOS WKWebView'de titreşim yok: pakette `@capacitor/haptics` ile kısa dokunuş hissi. Ayarlar'daki titreşim anahtarı ikisinde de geçerli. |
| Ses odağı | ✅ ☐ | Reklam ekrandayken oyun sesi susar (`KuyuReklam.dinle`). Arka plana geçince `visibilitychange` ile ses durur, oyun duraklar. ☐ Android'de Capacitor etkinlik duraklayınca WebView'e `visibilitychange` gidiyor mu cihazda bak; gitmiyorsa `App` `pause/resume` olaylarıyla aynı işlev çağrılır. Arama/bildirim sesi gelince AudioContext'in davranışı cihazda. |
| Güvenli alanlar | ☐ | `viewport-fit=cover` ve `env(safe-area-inset-*)` her yerde var. Android 15+ kenardan kenara zorunlu; eski WebView'ler `env()` değerini 0 verebiliyor. Capacitor 9'un `SystemBars` eklentisi (`insetsHandling: 'css'`) bunu çözer; cihazda çentik ve alt çubukla bak, gerekirse yapılandırmaya ekle. |
| Uygulama bağlantıları | ✅ iskelet ☐ | `appUrlOpen` ve açılış bağlantısı (`getLaunchUrl`) yakalanır; `?oda=`/`?meydan=` sorgusuyla oyun yeniden yüklenir, açılış akışı web'deki gibi. Manifest'e niyet süzgeci EKLENMEDİ: yol kararı Törehan'da (`baglantilar.md`). |
| Sunucu (Worker) kökeni | ☐ | Paketin kökeni Android'de `https://localhost`, iOS'ta `capacitor://localhost`. Worker `KOKENLER` bugün yalnız `https://thorehan.github.io,http://localhost:8766` (`sunucu/wrangler.toml`): pakette skor tablosu, ölçüm, arkadaş odası ve canlı eşleşme CORS'a takılır. APK aşamasında iki köken eklenip Worker yeniden dağıtılır (Fable dağıtır). WebSocket köken denetimi (`kokenIzinli`) de aynı listeyi kullanıyor. |
| Firebase anonim giriş | ☐ | REST ile (`identitytoolkit`, `securetoken`). API anahtarında HTTP yönlendiren kısıtı varsa paketin `https://localhost` kaynağı reddedilebilir; Google Cloud konsolunda anahtar kısıtlarına bak (Törehan'ın hesabı). |
| Google Fonts | ☐ | Yazı tipi ağdan geliyor; pakette ilk açılış çevrimdışıysa yazı yedek yazı tipine düşer. Çıkıştan önce yazı tipini pakete gömmek önerilir (lisans OFL, izinli). |
| `?` bayrakları | ✅ liste | Pakette adres çubuğu yok; bayrak ancak uygulama bağlantısının sorgusuyla gelebilir ve `paket.js` yalnız `oda` ve `meydan`'ı geçirir. Yani pakette deneme bayrakları (`?canli=0/1`, `?online=yerel`, `?olcum=1`, `?rank=1`, `?altin=1`, `?ay=`, `?sarnic=1`, `?makara=0`, `?kural=`, `?i10=0`, `?yazi=1`, `?otuz=eski`, `?cark=3`, `?olcum_gonder=`) yok. Karşılıkları: canlı eşleşme kapatma anahtarı `js/canli.js` → `ACIK` (yayınla gelir; pakette ancak paket güncellemesiyle); ölçüm Ayarlar → Anonim istatistik; `?olcum=1` gerekiyorsa Chrome uzaktan hata ayıklama (yalnız hata ayıklama paketinde). |
| Tam ekran ayarı | ⚑ | WebView'de Fullscreen API yok; pakette "Tam ekran açılamadı" uyarısı çıkar. Satırı pakette gizleme önerisi `reklam.md` §4 (görünür değişiklik, onay bekliyor). |
| Yükleme ekranı ve simge | ☐ | `android/` Capacitor'ın varsayılan simge ve açılış görselini taşıyor. APK aşamasında `@capacitor/assets` ile `assets/icons/maskable-512.png` ve Funday Morning logosundan üretilecek. |
| Dil | ✅ | Dil seçimi `localStorage`'da; paket kendi deposunu kullanır (web kaydı pakete taşınmaz; yedek kodu ile taşınır). |

## 3 · Sürüm adı ve kodu kuralı

- **Ad** = `index.html`'deki "Hoook v…" etiketi (`0.99.64`; iki parçalıysa `.0` eklenir).
- **Kod** = A·1 000 000 + B·1 000 + C → `0.99.64` = **99064**, `0.99.65` = 99065, `1.0.0` = 1 000 000. Hep artar; B ve C 999'u aşarsa betik durur.
- `tools/paket-hazirla.js` her çalışmada `android/app/build.gradle` → `versionCode`/`versionName`'i yazar. iOS'ta aynı değerler `CFBundleShortVersionString`/`CFBundleVersion` olur (iOS aşamasında).
- Aynı web sürümünden ikinci bir paket gerekirse (yalnız yerel düzeltme) web sürümü de artırılır; kod asla elle düşürülmez.

## 4 · APK aşamasında yapılacaklar (sırayla)

1. Android Studio (JDK ve Android SDK birlikte, birkaç GB) kurulur; Node ≥ 24.
2. `npm install` → `npm run paket:android` (kopya + sürüm + `cap sync`).
3. Simge ve açılış görseli: `@capacitor/assets` ile üret.
4. Worker `KOKENLER`'e `https://localhost` ve `capacitor://localhost` eklenir, Worker dağıtılır (Fable). Firebase API anahtarı kısıtlarına bakılır.
5. Android Studio'da hata ayıklama APK'sı; telefonda: geri tuşu sırası, paylaşma, pano, titreşim, ses (arka plan, reklam), güvenli alanlar, gizlilik bağlantısı, çevrimdışı açılış, yazı tipi, test reklamı (ödül, kapatma, uçak modu), AB rıza formu (UMP hata ayıklama coğrafyası `EEA` ile).
6. Yükleme anahtarı (upload key) oluşturulur; **anahtar ve parola depoya yazılmaz** (Play App Signing açık). İmza parmak izi (SHA-256) `assetlinks.json` için alınır (`baglantilar.md`).
7. Uygulama bağlantıları kararına göre niyet süzgeci ve `assetlinks.json`.
8. AdMob'da uygulama kaydı ve gerçek ödüllü birim → `js/reklam.js` → `KIMLIK` (test false). Kapalı denemede test cihazı kayıtlı kalır.
9. Play Console: imzalı AAB, kapalı deneme kanalı (kişisel hesapta 12 deneyici × 14 gün, kuruluş hesabında bu şart yok; hesap türü ortak karar, `hesaplar.md`), veri güvenliği formu (`veri-guvenligi.md`), gizlilik politikasının reklamlı sürümü yayına (`gizlilik-reklamli-taslak.md`).
10. `reklam.md` §4'teki görünür durumlar (onaylanırsa) ve ⚑ kararlar.
11. iOS: Mac'te `npx cap add ios`, `Info.plist` (`GADApplicationIdentifier`, `SKAdNetworkItems`, `NSUserTrackingUsageDescription`), gizlilik bildirimi (PrivacyInfo.xcprivacy), TestFlight.
