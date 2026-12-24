# Ödüllü reklam katmanı ve rıza akışı

> 24/12/2026, v0.99.169. Reklam yalnız oyuncu isterse açılan ödüllü videodur; AdMob hesabı yok, yalnız test kimlikleri var. **Bu dalda rıza sırası düzeltildi, kişiselleştirme kapatıldı** (§3); web'de değişen bir şey yok.
> **Karar (Törehan, 24/12/2026):** içerik tavanı PG, ilk sürümde herkese kişiselleştirilmemiş reklam, rıza mesajı her yerde.
> Kaynaklar (24/12/2026): [AB rızası](https://support.google.com/admob/answer/13554116) · [Rıza mesajı](https://support.google.com/admob/answer/10113207) · [Ödüllü reklam kuralları](https://support.google.com/admob/answer/7313578) · [Hedefleme ve yaş](https://developers.google.com/admob/android/targeting) · [Test reklamları](https://developers.google.com/admob/android/test-ads) · [app-ads.txt](https://support.google.com/admob/answer/9363762) · [KVKK çerez rehberi](https://www.kvkk.gov.tr/Icerik/7353)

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
| Rıza öğrenilemedi, `canRequestAds` false ya da AdMob başlatılamadı | `yuklenemedi`; reklam istenmez, sonraki dokunuşta yeniden sorulur |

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

## 3 · Rıza ve izin akışı

`js/reklam.js` → `baslat()`, yalnız pakette, açılıştan 1,5 sn sonra:

1. **UMP:** `requestConsentInfo()`; durum `REQUIRED` ve form varsa `showConsentForm()`.
2. **`canRequestAds !== true` ise dur.** SDK başlamaz, reklam istenmez. Sonraki video dokunuşu yeniden sorar.
3. **iOS izleme izni (ATT) sorulmaz.** Kişiselleştirme kapalıyken istenmesi gereksiz. `AYAR.kisisel` açılırsa rızadan sonra bir kez sorulur.
4. **AdMob başlatma** ve ilk reklamın yüklenmesi. Her istek `npa: true` taşır (kişiselleştirilmemiş); eklenti bunu iki platformda da Google'a iletir ([Android](https://unpkg.com/@capacitor-community/admob@9.0.0/android/src/main/java/com/getcapacitor/community/admob/helpers/RequestHelper.java), [iOS](https://unpkg.com/@capacitor-community/admob@9.0.0/ios/Sources/AdMobPlugin/AdMobPlugin.swift)).

**Tek anahtar:** `js/reklam.js` → `AYAR.kisisel` (bugün `false`). İkisini birlikte yönetir: `npa` ve ATT.

**Panelde yapılacak (kod yetmez):**
- Rıza mesajı **"Everywhere"** seçeneğiyle yayımlanır. Kodda bölge ayrımı yok; formu nerede göstereceğini panel belirler.
- iOS için **IDFA mesajı yayımlanmaz.** Yayımlanırsa rıza aracı izleme iznini kendisi sorar ([eklenti belgesi](https://unpkg.com/@capacitor-community/admob@9.0.0/docs/consent.md)).

**Bilinmesi gereken iki sonuç:**
- Kişiselleştirilmemiş reklam da cihaz kimliğini kullanabilir: hedefleme için değil, sıklık sınırı ve toplu rapor için ([AdMob](https://support.google.com/admob/answer/7676680)). Gizlilik metninden reklam kimliği çıkmaz.
- Formda "izin vermiyorum" diyen oyuncuya reklam hiç gelmeyebilir ya da sınırlı reklam gelir ([AdMob](https://support.google.com/admob/answer/10113207)). O zaman bugünkü "Şu an reklam yok" yazısı çıkar. ⚠ Cihazda denenmeli: Türkiye'de de form çıkacağı için daha çok oyuncuyu etkiler.

Eskiden SDK rızadan önce başlıyor, rıza hatasında reklam yine isteniyordu; bu dalda düzeldi.

| Bölge | Ne gerekir |
|---|---|
| AB, İngiltere, İsviçre | Kişiselleştirilmiş reklam için Google onaylı rıza aracı; UMP bunu karşılıyor. Mesaj AdMob panelinde kurulur, kurulmadan kod tek başına yetmez |
| Türkiye | Google zorunlu tutmuyor. KVKK rehberi davranışsal reklam çerezinde açık rıza istiyor; rehber web içindir, reklam kimliğine uygulanması yorumdur ⚑ |
| Karar | Rıza mesajı **"Everywhere"**: Türkiye dahil herkes aynı soruyu görür, ayrı kod gerekmez |
| ABD | AdMob'un eyalet mesajı var; ABD açılacaksa panelde kurulur |

**KVKK, yurt dışına aktarım:** Firebase, Cloudflare ve AdMob yurt dışında işler. Standart sözleşme yolu seçilirse imzadan sonra **5 iş günü** içinde Kurum'a bildirim gerekir ([KVKK](https://www.kvkk.gov.tr/Icerik/8170)). Hangi yolun uygun olduğu hukukçu sorusudur ⚑.

**Yaş işaretleri:** çocuklara yönelik değil, rıza yaşı altı değil, içerik tavanı PG. Google bu iki işareti `setAgeRestrictedTreatment` (CHILD, TEEN, UNSPECIFIED) ile değiştiriyor; kullandığımız eklentinin 9.0.0 sürümünde yok. Yaş sormadığımız için 13–17 yaşı ayıramıyoruz; bu yüzden ilk sürümde **herkese kişiselleştirilmemiş reklam** isteniyor. Kazancı azaltır, rıza formunu AB'de kaldırmaz.

**iOS metni** (`NSUserTrackingUsageDescription`), ilk sürümde `Info.plist`'e **konmaz**; kişiselleştirme açılırsa kullanılır: "This lets us show you more relevant ads. The game works the same either way." / "Sana daha uygun reklamlar göstermemizi sağlar. Oyun iki durumda da aynıdır."

## 4 · Görünür durumlar (pakette)

| Durum | Bugün | Kalan (ana kol) |
|---|---|---|
| Reklam gelmedi | ✅ "Şu an reklam yok. Biraz sonra yine dene." (v0.99.77) | |
| Reklam yükleniyor (en çok 8 sn) | **Hiçbir şey görünmüyor**; `js/reklam.js` haberi ve vazgeçmeyi destekliyor | Ekran tarafı: [ana-kol-istekleri.md](ana-kol-istekleri.md) §1 |
| "Deneme sürümünde reklam yok" yazısı | Paketin HTML'inde duruyor | Pakette görünmediği cihazda denetlenir |
| Ayarlar → Gizlilik seçenekleri | Yok | UMP gerekli derse görünmeli (`KuyuReklam.gizlilikSecenekleriGerekli`) |
| Ayarlar → Tam ekran | Görünüyor | Pakette gizlenmeli |

## 5 · Ödüllü videonun çağrı yerleri (koddan, v0.99.169)

| # | Yer | Ödül | Sınır |
|---|---|---|---|
| 1 | `js/screens.js:1509` Günlük/Haftalık ek deneme | +1 deneme | Günlük: 1→5 video, 5 yenileme. Haftalık: 1 video, günde 4 |
| 2 | `js/screens.js:1816` Görev ödülü | 2 katı | Görev başına bir |
| 3 | `js/screens.js:1974` Günlük giriş ödülü | 2 katı | Günde bir |
| 4 | `js/screens.js:2026` Market kutusu | Rastgele eşya ya da ateşböceği | 3 video, günde 2 kutu |
| 5 | `js/screens.js:2038` Ateşböceği | +5, 8, 12, 15, 20 | Günde 5 |
| 6 | `js/screens.js:2200` Vitrin | %50 indirim | Günün ürünü |
| 7 | `js/screens.js:3498` Ad değiştirme | Bir değişiklik | 2 video ya da 250 ateşböceği |
| 8 | `js/game.js:4763` "Devam?" | | **Bugün ulaşılmıyor**, eski serbest mod kalıntısı |

Hepsi `video()` → `KuyuReklam.goster()` kapısından geçer; ödül yalnız AdMob'un ödül olayıyla verilir. Google ödüllü reklamda açık onay, dokunmadan önce yazılı ödül ve gerekiyorsa video sayısını istiyor; ödül başkasına aktarılamaz ve paraya dönmez.

**Kutu:** Google rastgele ödüle izin veriyor, şartı şansın ve olası ödüllerin reklamdan **önce** bildirilmesi. Kutuda oranlar (45, 25, 8, 2, 20) ve 3 video yazıyor. Yeni görünüşte de dokunmadan önce görünür kalmalı; sahip olunan eşyanın ateşböceğine döndüğü de aynı yerde okunmalı.

## 6 · app-ads.txt

Yeni uygulamalarda dosya doğrulanmadan reklam tam gösterilmiyor ([AdMob](https://support.google.com/admob/answer/14538460), 24/12/2026).

```text
google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0
```

- Satır AdMob panelinden **hazır kopyalanır**; yukarıdaki yalnız biçimdir.
- Google mağazadaki geliştirici web sitesinin alan adına bakar, yolu atar. `thorehan.github.io/hoook/app-ads.txt` **bulunmaz**; dosya `thorehan.github.io/app-ads.txt`'te olmalı. Bu, [baglantilar.md](baglantilar.md)'deki kök depoyu (A) gerektirir.
- ⚑ `github.io` paylaşılan bir alan; AdMob'un bunu nasıl ele aldığı yazmıyor. Dosya doğrulanmazsa çözüm kendi alan adımız (yılda ~10,5 $, ~540 TL).
- Play'de web sitesi, App Store'da pazarlama adresi dolu olmalı. Tarama 24 saati bulabilir.

## 7 · Deneme cihazı

1. Emülatör kendiliğinden test cihazıdır. Telefon: AdMob paneli → Ayarlar → Test cihazları.
2. İlk günler `KIMLIK.test = true` kalır. Test kimlikleri çıkış paketinden önce gerçekleriyle değişir; `paket-denetle.js` bunu bekleyen iş diye sayar.
3. Gerçek kimlikli paketle yalnız kayıtlı test cihazlarında oynanır; kendi reklamına dokunmak hesabı kapattırabilir ([kural](https://support.google.com/admob/answer/2753860)).
4. AB formu UMP'nin deneme coğrafyasıyla (EEA) denenir.
5. ⚑ Google'ın örnek uygulama kimliğiyle rıza bilgisinin `canRequestAds` verip vermediği bilinmiyor. Test reklamı hiç gelmezse ilk bakılacak yer burası.

## 8 · Testler

`node tools/reklam-test.js` (81 denetim): test kimlikleri, web'de taklit video, iki platformda her isteğin kişiselleştirilmemiş olması ve izleme izninin sorulmaması, rıza → başlatma sırası, rıza yoksa istek yok, ödülün yalnız olayla ve bir kez gelmesi, kapatma, yüklenememe, 8 sn, çevrimdışı, üst üste istek.
