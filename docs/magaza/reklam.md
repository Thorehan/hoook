# Ödüllü reklam katmanı ve rıza akışı (Görev 6a, v0.99.64)

> Fable Görev 6a, Törehan kararları 07/12. İlk mağaza sürümü "reklamlı sade çıkış": uygulama + gerçek ödüllü reklam (AdMob) + davet bağlantıları. Bu belge reklam katmanını, rıza planını ve onay bekleyen görünür durumları anlatır. Web'de görünen hiçbir şey değişmedi.

## 1 · Katman: `js/reklam.js` → `window.KuyuReklam`

| Çağrı | Ne yapar |
|---|---|
| `goster(bitti)` | Bir ödüllü reklam açar. `bitti` **tam bir kez** çağrılır: `'odul'` (ödül verildi), `'vazgecti'` (ödülsüz kapattı, geri tuşu dahil) ya da `'yuklenemedi'` (reklam yok, ağ yok, gösterilemedi). |
| `hazirMi()` | Reklam hemen gösterilebilir mi (taklit hep hazır; AdMob'da önceden yüklenmiş reklam var mı). |
| `saglayici()` | `'taklit'` ya da `'admob'`. |
| `baslat()` | Yalnız pakette: AdMob'u başlatır, rıza akışını yürütür, ilk reklamı yükler (`js/paket.js` açılıştan 1,5 sn sonra çağırır). |
| `dinle(fn)` | `'basla'` / `'bitti'`: reklam ekrandayken oyun sesi susar (`game.js`; iOS'ta sayfa görünür kaldığı için gerekli). |
| `gizlilikSecenekleriGerekli()`, `gizlilikSecenekleri()` | UMP'nin istediği "Gizlilik seçenekleri" girişi için (düğme onay bekliyor, §4). |

**Sağlayıcılar**
- **taklit** (web ve AdMob eklentisi olmayan paket): bugünkü 5 sn'lik yer tutucu video. `screens.js` kendini kaydeder (`taklitVideo`). Davranış v0.97'deki gibi: süre yalnız sayfa görünürken akar, Vazgeç ve geri tuşu ödül vermez, bitince "1/3 izlendi" onayı.
- **admob** (Capacitor paketinde `Capacitor.Plugins.AdMob` varsa): `@capacitor-community/admob` 9.0.0.

**Çağıran taraf değişmedi.** `screens.js` → `video(done, adet, iptal)` bütün video düğmelerinin tek kapısı (deneme hakkı, görev ikiye katlama, giriş ödülü, kutu, video ile ateşböceği, vitrin indirimi, ad değiştirme, Kapışma'daki çağrı). `video()` artık `KuyuReklam.goster`'e sorar; `'odul'` gelirse `done()` çağrılır (onay varsa gösterilir), gelmezse `iptal()`. Günlük sınırlar (`ekonomi.js`), tek tek video ve onay kuralları aynı.

**Ödül kuralı (AdMob):** ödül yalnız eklentinin `onRewardedVideoAdReward` olayında (ya da `showRewardVideoAd()` ödül nesnesiyle çözülünce; ikisi birden gelse de bir kez). Tıklama, gösterim, kapatma ödül değildir. Ödülsüz kapatma `'vazgecti'`, gösterilemedi/yüklenemedi `'yuklenemedi'`.

| Durum | Sonuç |
|---|---|
| Reklam sonuna kadar izlendi | `odul` (ardından gelen kapatma yanıtı değiştirmez) |
| Erken kapattı / Android geri tuşu | `vazgecti` |
| Uygulamadan çıkıp döndü | Reklam ekranı SDK'da kalır; ödül yine yalnız olayla gelir. Taklitte süre görünmezken akmaz. |
| Reklam yüklenemedi (stok yok, hata) | `yuklenemedi`; bir sonraki dokunuşta yeniden yüklenir |
| Yükleme 8 sn'de bitmedi | `yuklenemedi` (yükleme arkada sürer, sonraki dokunuşta hazır olabilir) |
| Çevrimdışı (`navigator.onLine` false) | hemen `yuklenemedi`, yükleme denenmez |
| Reklam ekrandayken ikinci istek | ikincisi `yuklenemedi`; ilk istek kendi sonucunu alır |
| AdMob başlatma ya da rıza hatası | reklam yine denenir (UMP kararı yoksa SDK kişiselleştirilmemiş ister) |

Her gösterimden sonra bir sonraki reklam arkada yüklenir (açılışta da bir tane).

## 2 · Kimlikler (tek yer: `js/reklam.js` → `KIMLIK`)

Yalnız Google'ın yayımlanmış **test** kimlikleri ([Android test reklamları](https://developers.google.com/admob/android/test-ads), [iOS test reklamları](https://developers.google.com/admob/ios/test-ads), uygulama kimlikleri hızlı başlangıç sayfalarından):

| | Uygulama kimliği | Ödüllü birim |
|---|---|---|
| Android | `ca-app-pub-3940256099942544~3347511713` | `ca-app-pub-3940256099942544/5224354917` |
| iOS | `ca-app-pub-3940256099942544~1458002511` | `ca-app-pub-3940256099942544/1712485313` |

- `KIMLIK.test = true`: AdMob test modunda başlar (`initializeForTesting`), istekler `isTesting`.
- Gerçek kimliğe geçiş (AdMob hesabı ve uygulama kaydı açılınca): yalnız `KIMLIK` içindeki dört değer + `test: false`. `tools/paket-hazirla.js` Android uygulama kimliğini `android/app/src/main/res/values/strings.xml` → `admob_app_id`'ye buradan yazar (iOS'ta `Info.plist` → `GADApplicationIdentifier`, iOS aşamasında).
- `tools/reklam-test.js`, `test` açıkken kaynakta Google test yayıncısı dışında kimlik olmadığını denetler.
- Kendi reklamına tıklamak AdMob politikasına aykırı ([AdMob politikası](https://support.google.com/admob/answer/2753860)); geliştirme ve kapalı denemede hep test kimlikleri ya da test cihazı.

## 3 · Rıza ve izin akışı (plan + iskelet)

Kod iskeleti `js/reklam.js` → `riza()`; yalnız pakette ve `baslat()` içinde çalışır. Web'de hiçbir şey görünmez.

1. **AdMob başlatma** (`initialize`): `tagForChildDirectedTreatment: false`, `tagForUnderAgeOfConsent: false`, `maxAdContentRating: 'ParentalGuidance'`. Gerekçe: oyun 13+ hedefli (Törehan 01/12), "Aileler" programında değil; içerik derecelendirmesi PEGI 3 / Everyone beklendiğinden reklam tavanı temkinli PG. ⚑ İstenirse T (Teen) yapılabilir: daha çok reklam stoku, oyunun derecelendirmesiyle daha az uyumlu.
2. **UMP (Google rıza formu):** `requestConsentInfo()` → durum `REQUIRED` ve form varsa `showConsentForm()`. Google'ın şartı AB, İngiltere ve İsviçre'deki kullanıcılar ([AdMob AB rızası](https://support.google.com/admob/answer/9760862)); IAB TCF'ye kayıtlı bir CMP gerekiyor, Google'ın kendi UMP'si bunu karşılıyor. Form metni ve görünüşü AdMob panelindeki "Gizlilik ve mesajlaşma" bölümünde kurulur (AdMob hesabını açanın adımı; hesap türü ortak karar, `hesaplar.md` §3).
3. **iOS ATT:** UMP'den sonra, `trackingAuthorizationStatus()` `notDetermined` ise `requestTrackingAuthorization()`. Daha önce yanıtlandıysa yeniden sorulmaz. Reddedilse de reklam gelir (kişiselleştirilmemiş). iOS paketinde `Info.plist` → `NSUserTrackingUsageDescription` metni gerekir (öneri EN: "This lets us show you more relevant ads. The game works the same either way.", TR sözlüğü iOS yerelleştirmesinde).
4. **Gizlilik seçenekleri:** UMP, rıza veren kullanıcının kararını sonradan değiştirebileceği bir giriş ister (`privacyOptionsRequirementStatus === 'REQUIRED'` ise). Düğme yaklaşımı §4'te, onay bekliyor.
5. **13+ ve yaş:** yaş sorusu yok (Törehan'ın 13+ kararı; gizlilik politikasında "13 yaş altına yönelik değil"). Google'ın yeni `setAgeRestrictedTreatment` ayarı eklentide henüz yok; çocuklara yönelik olmadığımız için gerekmez.

**Ne zaman:** paket açılışından 1,5 sn sonra (ilk kareyi bekletmez). İlk açılışta AB'deki oyuncu rıza formunu, iOS'taki oyuncu ATT sorusunu görür; sonra bir daha görmez.

## 4 · ⚑ Onay bekleyen görünür durumlar (yalnız pakette; web'de hiçbiri görünmez)

Kurala göre uygulanmadı; yaklaşım Fable onayına sunuldu. Bugünkü kodda pakette `'yuklenemedi'` olursa yalnız ödül verilmez ve çağıranın iptal yolu çalışır (görünür bir şey yok).

1. **Reklam yükleniyor / yüklenemedi.** Bugünkü video penceresi (`videoKatman`, ipte dönen kanca) kullanılır, yeni pencere yok:
   - Dokununca reklam hazırsa pencere hiç açılmaz, reklam hemen gelir.
   - Hazır değilse pencere açılır; sayaç yerine dönen kanca ve "Reklam yükleniyor…" (EN "Loading ad…"), altında "Vazgeç". En çok 8 sn.
   - Gelmezse ya da çevrimdışıysa aynı pencerede "Şu an reklam yok. Biraz sonra yine dene." (EN "No ad right now. Try again in a bit.") + Tamam. Ödül yok, hak harcanmaz.
   - Çevrimdışıyken video düğmeleri bugünkü gibi görünür kalır (gri yapılmaz); dokununca doğrudan "reklam yok" durumu.
2. **Pakette video penceresinin bilgi metni.** "Deneme sürümünde reklam yok; burada ödüllü video oynayacak…" metni pakette görünmez (reklam kendi ekranında oynar); yalnız onay ("1/3 izlendi", Tamam) aynı pencerede görünür.
3. **Ayarlar → "Gizlilik seçenekleri"** satırı (EN "Privacy options"): yalnız pakette ve UMP gerekli derse görünür; dokununca Google'ın formu açılır. Gizlilik politikası satırının hemen üstünde.
4. **Ayarlar → "Tam ekran"** satırı pakette gizlenir (uygulama zaten tam ekran; WebView'de Fullscreen API çalışmaz ve "Tam ekran açılamadı" uyarısı çıkar).

## 5 · ⚑ Karar bekleyen

- Reklam içerik tavanı: PG (öneri) ya da T.
- §4'teki dört görünür durum.
- Eklenti seçimi: `@capacitor-community/admob` 9.0.0 (Capacitor 9'u destekliyor, ödüllü reklam + UMP + ATT tek eklentide, yaygın ve bakımlı; alternatif `@capgo/capacitor-admob` 9.0.1 daha az yaygın, API'si incelenmedi). Değiştirmek yalnız `reklam.js` → `admobSaglayici`'yi etkiler.

## 6 · Testler

- `node tools/reklam-test.js` (53 denetim): kimlikler yalnız test; web'de taklit, sonucu bir kez geçer; başlatma seçenekleri; rıza gerekmezse form yok, Android'de ATT yok, iOS'ta sıra UMP → ATT, yanıtlanmış ATT yeniden sorulmaz; ödül yalnız olayla, ardından gelen kapatma değiştirmez, ses kapat/aç haberi, gösterimden sonra yeniden yükleme; kapatma, gösterilemedi, gösterim reddi, yüklenemedi, 8 sn zaman aşımı, çevrimdışı, üst üste istek; başlatma/rıza hatası reklamı engellemez.
- Tarayıcıda (web, 0.99.64): taklit video 5 sn → onay → Tamam; onaysız ödül pencereyi kapatır; Vazgeç ve geri tuşu "Video yarıda kaldı, ödül yok" ve iptal.
