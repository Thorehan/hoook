# İstişare 13 · Sezon kartı satın alma · uygulamaya hazır tasarım

> Durum (24/12/2026, dal `aylik-pass`, taban v0.99.169): **hak kuralları ve sunucu tarafı yazıldı, sahte mağazayla denendi (§15); ekranlar, eklenti ve gerçek mağaza bağlantısı yok.** Kaynaklar 24/12/2026'da okundu, liste §13'te.
> Törehan'ın kararları (24/12): sezon ve ücretli şerit **ilk mağaza sürümünde açık**, abonelik satın alınabilir; Google ve Apple girişi de ilk sürümde; hesaplar Funday Morning adına (kuruluş); fiyat Törehan ile ortağının. **Sezon kartı ilk sürümde gerçek parayla satılacak (teyit). Ücretsiz deneme yok, ilk ay indirimi de yok. Ücretli şeritte rastgele kutu yok.**
> Hesap açma, sözleşme, ödeme profili ve mağaza formları burada yok: `magaza-hazirlik` dalı → `docs/magaza/` (`hesaplar.md`, `cikis-listesi.md`, `giris-paket.md`).
> **⚑** resmî sayfadan doğrulanamadı, uygulama günü ekranda bakılır.

## 0. Özet

- **Tek ürün:** aylık, kendiliğinden yenilenen "Sezon kartı". Yıllık yok, haftalık yok.
- **Ücretsiz deneme yok (karar, 24/12).** "Geç alan geçmiş ücretli ödülleri de alır" kuralıyla birleşince 3 günlük denemeyle bütün ayın ödülleri bedava alınır.
- **Satın almadan önce giriş şart olmasın**, hemen sonra önerilsin. Hak mağaza aboneliğine bağlı; oyun hesabı onu öbür cihazlara taşır.
- **Hakkı sunucu bilir, kayıt bilmez.** Bugün `save.pass.aktif` kayıtta ve yedek kodunda durduğu için kopyalanabiliyor; alan kayıttan çıkar.
- **Mağaza bildirimi yalnız zil:** Worker her durumda mağazaya kendisi sorar. Sahte bildirim hak kazandırmaz.
- **Eklenti önerisi:** `@capgo/native-purchases`. RevenueCat kullanılmaz: ek üçüncü taraf ve gelirden pay.
- **İş yükü:** kod Claude için 3 oturum; takvimi mağaza hesapları, sözleşmeler ve cihazda deneme belirler (§11).

## 1. Ürün

| | Google Play | App Store |
|---|---|---|
| Ürün kimliği | `season_pass` | `hoook_season_pass_monthly` |
| Plan / grup | temel plan `monthly`, aylık, kendiliğinden yenilenen | abonelik grubu "Season Pass", tek seviye |
| Kimlik kuralı | küçük harf ya da rakamla başlar; küçük harf, rakam, `_`, `.`; en çok 40 [G1]. Plan kimliğinde tire olur, alt çizgi yok | App Store Connect'te girilir, sonradan değişmez ⚑ |
| Ek süre (grace) | açık; süre konsoldan ⚑ | 3 gün (seçenekler 3, 16, 28) [A4] |
| Askı (hold) | varsayılan 60 gün eksi ek süre [G3] | 60 gün boyunca yeniden dener, hak yok [A3] |
| Duraklatma | **kapatılır** (varsayılan açık [G2]) | yok |
| Aile paylaşımı | belgede bulunamadı ⚑ | **kapalı** bırakılır; açılırsa 5 kişiye kadar [A2] |

- Kimlikler ay adı içermez: ürün aydan bağımsız, sezon değişince mağazada bir şey değişmez.
- Fiyat hiçbir yerde koda yazılmaz; ekrandaki yazı mağazadan gelen yerel fiyattır.
- **Karar (Törehan, 24/12): ücretsiz deneme yok, ilk ay indirimi de yok.** Ücretsiz şerit zaten deneme görevini görüyor. Konsollarda teklif (offer) ya da tanıtım fiyatı açılmaz.

## 2. Hak kuralları

Abonelik alındığı günden sayılır, sezon takvim ayıdır; ikisi aynı gün dönmez.

| Durum | Ne olur |
|---|---|
| Ay ortasında alır | Bu sezonda geçtiği bütün basamakların ücretli ödülleri hemen alınabilir (karar, 07/12) |
| Sezon döner, abonelik sürüyor | Eski sezonun alınmamış ücretli ödülleri sezon sonu kartında verilir; yeni sezon açık başlar |
| Yenilemeyi kapatır | Ödediği sürenin sonuna kadar her şey açık. "31 Mart'a kadar açık" yazar |
| Süre biter | O ana dek **açıkken ulaştığı** basamaklar onundur; sonra geçtikleri kilitlenir |
| Ek süre | Hak sürer, sakin bir uyarı |
| Askı | Ücretli şerit kilitlenir, alınanlar durur; ödeme düzelince açılır |
| İade | Hak hemen biter. Verilen görünüm ve altın **geri alınmaz**: eksi altın ve kaybolan karakter destek yükü doğurur |

**Bir ödeme iki sezona değer.** 20 Ocak'ta alan, 20 Şubat'a kadar iki sezonun ücretli şeridine de dokunur. Bu takvim sezonu ile aylık aboneliğin doğal sonucu; ek kural önerilmez. Tersi (yalnız alınan ayı açmak) aboneliği anlatılamaz hâle getirir.

**Kod (yazıldı):** `js/pass.js`. Hak açıkken ulaşılan en yüksek basamak `save.pass.pAcik`'te durur; ücretli ödül yalnız oraya kadar verilir. Süresi dolmuş aboneliğin sezon sonunda ücretli ödül alması kusuru kapandı. Ayrıntı §15.

**Kutu: çıktı (karar, Törehan 24/12).** Ücretli şeritte rastgele içerikli ödül yok; satın alma ekranında olasılık yazmak gerekmiyor. Ücretsiz şeritteki 2 kutu ve Market'in videolu kutusu aynı kaldı. 10. basamağın yeni ödülü `js/pass.js` → `KUTU_YERINE`, bütün aylarda tek satır:

| Seçenek | Ücretli toplam | Satılık dolabın bitmesi (iki şerit) | Not |
|---|---|---|---|
| **150 ateşböceği (uygulandı)** | 960 | 62 gün | Kutunun ortalama karşılığı: yeni oyuncuda 180, ucuz eşyaları almış oyuncuda 149, dolabı doluda 30 |
| 90 ateşböceği | 900 | 63 gün | Yeni oyuncudaki ortanca; ekonomiye daha hafif |
| 15 altın | 810 | 64 gün | Paralı şeritteki altını artırır, önerilmez |

Belirli bir eşya önerilmez: ona sahip oyuncu boş basamak görür. Ölçüm 20.000 kutu, çıkan eşya Market fiyatıyla sayıldı; kutu eskiden dolabı doğrudan kısalttığı için gerçek fark tablodakinden küçük.

**Ücretli şerit altın vermeli mi?** Bugün 12 basamakta toplam 200 altın var: 20 Ranked girişi (giriş 10, kazanan 17). Yani kartı alan, girişi altın isteyen ve altın kazandıran bir yarışa parayla altın almış olur. Öneri: Ranked'e giriş altınla kalacaksa ücretli şeritteki altın ateşböceğine dönsün (15 → 40, 25 → 60); toplam 1.480 ateşböceği, dolap 57 gün. Giriş altınsız olursa altın kalabilir. Bu madde uygulanmadı, Ranked kararını bekliyor. Mağaza kuralları açısından değerlendirme mağaza kolunda.

## 3. Hesap: misafir satın alabilir mi?

**Öneri: evet, giriş şart değil.**

- Apple, hesaba dayalı önemli özelliği olmayan uygulamanın girişsiz kullanılmasını istiyor [A1, 5.1.1(v)]. Oyunumuz girişsiz oynanıyor; satın almada zorunlu giriş ret riski doğurur.
- Abonelik mağaza hesabına bağlı olduğu için misafir de geri yükleyebilir. Giriş kapısı satışı düşürür, koruduğu şey az.
- Girişin gerçek yararı: Android'de alınan kartın iPhone'da ve web'de açılması, oyun kaydının korunması. Bu yüzden **satın alma biter bitmez** "Kartını öbür cihazlarında da kullan" önerisi çıkar; kapatılabilir.

**Eşleşme:** Her oyuncunun Firebase kimliği var (misafirde anonim). Abonelik en çok 5 oyun kimliğine bağlanır; altıncı gelince en eskisi düşer.

| Durum | Ne olur |
|---|---|
| Misafir satın alır, sonra Google/Apple'a bağlar | Kimlik aynı kalır (`js/hesap.js`), iş yok |
| Bağladığı hesap başka bir Hoook hesabıysa | `/hesap/tasi` abonelik bağını da taşır |
| Yeni telefon, aynı mağaza hesabı | Açılışta sessiz denetim; bulunmazsa "Satın almayı geri yükle" |
| Yeni telefon, öbür mağaza (Android → iPhone) | Yalnız aynı oyun hesabına girince açılır |
| Uygulama silinip kuruldu, misafir | Yeni kimlik doğar; geri yükleme aynı aboneliği ona da bağlar. Oyun kaydı geri gelmez, kart gelir |
| İki mağazada birden abone olma | Hak açıkken satın alma düğmesi çıkmaz; yerine "Kartın açık" satırı gelir (metinler §4, "Mağaza adı") |
| Aile bireyi aynı mağaza hesabında | 5 kimlik sınırı içinde çalışır |

Satın almaya hesap izi: Firebase kimliğinden türetilen bir UUID (SHA-256'nın ilk 16 baytı, UUID biçiminde). Apple UUID istiyor [A5]; Google aynı değeri `obfuscatedAccountId` olarak alır. E-posta ya da ham kimlik gönderilmez. İz tutmasa da geri yükleme çalışır; yalnız inceleme içindir.

## 4. İstemci: ekran ekran

Yeni dosya `js/magaza.js` (DOM yok; `window.KuyuMagaza`). Pencereler bugünkü `passKatman` üzerine kurulur, yeni ekran açılmaz. Web'de satın alma yoktur: düğme yerine "Kart telefondaki uygulamadan alınır"; bağlı hesapta hak web'de de geçerlidir.

**Mağaza adı.** Bir platformda öbür mağazanın adı hiçbir yazıda geçmez (Apple 2.3.10). iPhone'da yalnız "App Store", Android'de yalnız "Google Play" yazılabilir; web'de ad yazılmaz. Metin `hakHal().magaza` ile cihazın mağazasına göre seçilir:

| Abonelik nereden | Türkçe | İngilizce |
|---|---|---|
| Bu cihazın mağazası, iPhone | Kartın açık. Aboneliğini App Store'dan yönetebilirsin. | Your card is active. Manage your subscription in the App Store. |
| Bu cihazın mağazası, Android | Kartın açık. Aboneliğini Google Play'den yönetebilirsin. | Your card is active. Manage your subscription on Google Play. |
| Öbür mağaza ya da web | Kartın açık. Aboneliğini, satın aldığın cihazdan yönetebilirsin. | Your card is active. Manage your subscription on the device you bought it on. |

**E1 · Sezon şeridi.** Ücretli tarafın başındaki kilit E2'yi açar. Hak açıksa kilit yerine tik ve bitiş günü.

**E2 · Sezon kartı** (`passKatman`). Bugünkü önizleme ızgarası ve liste durur, altına şunlar gelir; hepsi kaydırmadan görünmeli (360×640 dahil):

| Yer | Türkçe | İngilizce |
|---|---|---|
| Fiyat | {fiyat} / ay | {fiyat} / month |
| Düğme | Abone ol | Subscribe |
| Yenileme | Her ay kendiliğinden yenilenir. İstediğin an mağazadan iptal edebilirsin. | Renews automatically every month. Cancel anytime in the store. |
| Sezon | Sezon ayın son günü biter, aboneliğin aldığın günden sayılır. | Seasons end on the last day of the month. Your subscription runs from the day you buy. |
| Bağlantılar | Satın almayı geri yükle · Kullanım koşulları · Gizlilik | Restore purchase · Terms of Use · Privacy Policy |

Apple bu ekranda ad, süre, tam yenileme fiyatı ve geri yükleme yolu; uygulamada ve mağaza sayfasında koşullar ile gizlilik bağlantısı istiyor [A2]. Google teklifin koşullarını, bedelini ve sıklığını istiyor [G9]. "Ücretsiz", geri sayım ve önceden seçili kutu kullanılmaz.

| Hâl | Ekran |
|---|---|
| Fiyat yükleniyor | Düğme yerinde "Fiyat alınıyor…", dokunulmaz |
| Mağazaya ulaşılamadı | "Mağazaya ulaşılamadı." + Yeniden dene; fiyat uydurulmaz |
| Mağaza penceresi açık | Düğme kilitli; ikinci dokunuş kapalı |
| Vazgeçti | Sessizce E2'ye döner, uyarı yok |
| Ödeme bekliyor (Google pending, Apple onay isteği) | "Ödemen onaylanınca kartın açılacak." Hak verilmez [G5] |
| Mağaza onayladı, sunucuya ulaşılamadı | "Satın alman tamam. Kartını açıyoruz…" Belge cihazda kuyruğa girer, her açılışta denenir |
| Sunucu reddetti | "Satın alma doğrulanamadı. Ücret alındıysa destek adresimize yaz." |

**E3 · Açıldı.** "Sezon kartın açık." Geçilen basamakların ücretli ödülleri şeritte yanar; tek düğme "Ödüllerini gör". Misafirse altında "Kartını öbür cihazlarında da kullan" → hesap ekranı. Büyüme animasyonu yok; levha salınarak iner.

**E4 · Aboneliği yönet.** Ayarlar'da ve hak açıkken E2'de: durum satırı, "Aboneliği yönet", "Satın almayı geri yükle".
- Google: `https://play.google.com/store/account/subscriptions?sku=season_pass&package=com.fundaymorninggames.hoook` [G2]
- Apple: `https://apps.apple.com/account/subscriptions/` [A6]
- Her platformda yalnız kendi mağazasının bağlantısı açılır. Abonelik öbür mağazadansa ya da oyun web'deyse "Aboneliği yönet" düğmesi çıkmaz, yukarıdaki adsız cümle yazar.

**E5 · Ödeme sorunu.** Ek sürede: "Ödemen alınamadı. {gün} gününe kadar kartın açık." Askıda: "Ödemen alınamadığı için kartın kapalı. Düzeltince kaldığın yerden sürer." Yalnız ana ekranda ve şeritte, koşuda asla. Google kendi uyarısını da gösterebilir.

**E6 · Hesap silme.** Abonelik açıksa silmeden önce: "Hesabını silmek aboneliğini iptal etmez. Ücret alınmaya devam eder; önce mağazadan iptal et." + "Aboneliği yönet" (abonelik bu cihazın mağazasındansa; değilse "Aboneliğini, satın aldığın cihazdan iptal edebilirsin." / "You can cancel it on the device you bought it on.") + "Yine de sil". Apple bu bildirimi açıkça istiyor, silmeyi abonelik bitimine zorla erteletmeye izin vermiyor [A6]; Google iptal adımının açık yazılmasını istiyor [G10]. `hesap-sil.html`'de de aynı uyarı olur.

**Sıra (satın alma):**
1. Eklenti `autoFinishTransactions: false`, `autoAcknowledgePurchases: false` ile kurulur. Öntanımlısı kendisi onaylıyor; o zaman sunucumuz doğrulamadan satın alma kesinleşir.
2. Satın alma → belge kuyruğa (`hoook.magazaBekle`) yazılır → `POST /abone/dogrula`.
3. Yanıt `ok` ise hak yazılır, işlem mağazada bitirilir, kuyruk boşalır.
4. Açılışta ve öne gelişte bekleyen kuyruk ve mağazadaki açık alımlar denetlenir. Google bunu öneriyor [G4].

**Hak nerede durur (yazıldı):** `localStorage['hoook.hak']`: sunucunun son yanıtı. Kayda, yedek koduna ve hesap eşitlemesine girmez. Eski `save.pass.aktif` ve `bitis` okunmaz, silinir.
**Çevrimdışı:** dönem sonuna kadar açık. Yenilenen abonelikte 3 gün daha, sonra "İnternete bağlanınca kartın açılır". İptal ve ek sürede 3 gün yok.

## 5. Sunucu

`sunucu/src/abone.js` ve göç `sunucu/goc/008-abonelik.sql` (üç tablo: `abone`, `abone_uid`, `abone_sinir`) yazıldı. Google ve Apple doğrulayıcıları v0.99.187'de yazıldı (§16), anahtarlar girilene kadar kapalı. Tasarımdan farklar §15 ve §16'da.

| Uç | Kim çağırır | İş |
|---|---|---|
| `GET /abone/saglik` | herkes | `{ ok, surum, tablo, google, apple, sahte }`: göç ve anahtarlar yerinde mi (değer dönmez) |
| `GET /abone/durum` | oyuncu (misafir ya da bağlı) | `{ aktif, durum, bitis, magaza, yenilenir }`; satır eskiyse mağazaya sorar |
| `POST /abone/dogrula` `{ magaza, belge }` | oyuncu | Mağazaya sorar, satırı yazar, kimliği bağlar, Google'da onaylar. Geri yükleme de budur |
| `POST /abone/zil/google/<ZIL_YOL>` | Pub/Sub | Bildirimdeki belgeyi yeniden sorar |
| `POST /abone/zil/apple/<ZIL_YOL>` | App Store | Bildirimdeki işlemi yeniden sorar |

**Google'a sorma:** `purchases.subscriptionsv2.get`. Servis hesabı anahtarıyla RS256 imzalı istek → erişim belgesi (1 saat bellekte). Kapsam `androidpublisher` ⚑.
**Apple'a sorma:** App Store Server API, "Get All Subscription Statuses"; ES256 imzalı istek ⚑. İstemciden gelen imzalı metinden yalnız işlem numarası okunur; hak Apple'ın doğrudan yanıtından gelir. Böylece Worker'da sertifika zinciri denetlemek gerekmez. Üretim adresi "yok" derse deneme (sandbox) adresi denenir: App Store incelemesi deneme ortamında satın alır ⚑.

**Durum eşleme:**

| Bizde | Hak | Google | Apple [A7] |
|---|---|---|---|
| `aktif` | var | `ACTIVE` | 1, yenileme açık |
| `iptal` | `bitis`'e kadar | `CANCELED`, süresi dolmamış | 1, yenileme kapalı |
| `ek` | var | `IN_GRACE_PERIOD` | 4 |
| `askida` | yok | `ON_HOLD`, `PAUSED` | 3 |
| `bitti` | yok | `EXPIRED` | 2 |
| `iade` | yok | iptal edilmiş alım (bildirim 12, voided) | 5 |
| kayıt yazılmaz | yok | `PENDING` | — |

**Doğrulama adımları:**
1. Kimlik belgesi (`belgeOku`). Uyuşmazsa 401. Oyuncu başına 10 dakikada 10 deneme.
2. Belge biçimi ve uzunluğu; mağazaya sorulur. Mağaza yanıt vermezse 503, istemci kuyruğu saklar.
3. Paket adı ve ürün kimliği bizim mi; `PENDING` ise 202.
4. `linkedPurchaseToken` varsa eski satır `bitti` olur, kimlikleri yeni satıra taşınır [G5].
5. Tek işlemde: `abone` yaz, `abone_uid` ekle, 5'ten fazlasını sil.
6. Google'da `acknowledge`. **3 gün içinde onaylanmazsa para kendiliğinden iade edilir** [G4]; başarısızsa `onayli = 0` kalır, günlük iş yeniden dener.
7. Deneme alımları (`deneme = 1`) üretimde de geçer: mağaza incelemesi ve bizim denememiz böyle yapılır. Raporda ayrı sayılır.

**Günlük iş** (bugünkü 01:17 UTC tetikleyicisine eklenir): onaysızlar, süresi dün dolanlar ve askıdakiler yeniden sorulur, en çok 40 satır. Hiçbir kimliğe bağlı olmayan satır silinir. Bildirim hiç gelmese de sistem doğru kalır, yalnız gecikir.

**Bildirimler:** Google için Pub/Sub konusu ve adrese itme aboneliği, Apple için App Store Connect'te adres. İki adres de uzun gizli bir yol parçası taşır; bildirimin içeriğine güvenilmez, yalnız eldeki satır yeniden sorulur. Bilinmeyen belge 200 ile yok sayılır. Aynı satır 10 saniyede bir kereden sık sorulmaz.

**Hesap işleri:**
- `UID_TABLO`'ya `['abone_uid', 'uid = ?', …]` eklenir; `tools/hesap-test.js` eksikse zaten hata verir. Hesap silinince bağ gider, sahipsiz abonelik satırı günlük işte silinir. Mağazadaki abonelik sürer, oyuncu geri yüklerse satır yeniden doğar.
- `/hesap/tasi`: `UPDATE OR IGNORE abone_uid SET uid = ? WHERE uid = ?`, silmeden önce.

**Gizli değerler** (`npx wrangler@4 secret put …`, ortak kendisi girer; depoya, belgeye, sohbete yazılmaz): `PLAY_HESAP`, `APPLE_ANAHTAR`, `APPLE_ANAHTAR_NO`, `APPLE_YAYINCI`, `ZIL_YOL`.

**Güven sınırı:** Sunucu hakkı doğrular, ama ödüller istemci kaydında durur. Kaydını kurcalayan oyuncu görünüm edinebilir; bu bugün bütün ekonomi için böyle. Rank ve gerçek yarış ödülleri zaten bu kayıttan okunmuyor.

## 6. Eklenti

| | `@capgo/native-purchases` | `cordova-plugin-purchase` | `@revenuecat/purchases-capacitor` |
|---|---|---|---|
| Son sürüm (npm) | 9.0.1 · 11/12/2026 | 13.20.1 · 11/12/2026 | 15.5.1 · 24/12/2026 |
| Capacitor 9 | evet, ana sürüm Capacitor'ı izler | Capacitor uyarlayıcısı var; 9 için açık söz bulunamadı ⚑ | `>=8` |
| Play Billing | 9.1.0 (depodaki `build.gradle`; README'de 7.x yazısı eski) | 9.0.0 (sürüm notu) | bakılmadı |
| Lisans | MPL-2.0 | MIT | MIT |
| GitHub yıldız / açık kayıt | 51 / 5 | 1369 / 88 | 236 / 24 |
| Kendi sunucumuz | `purchaseToken` ve iOS imzalı metni verir | doğrulayıcı kendi düzenini ister | RevenueCat sunucusu doğrular |
| Bedel | yok | yok | ayda 2.500 $ izlenen gelire kadar yok, sonra %1 |
| Zayıf yanı | küçük topluluk | daha büyük ve kendi mağaza katmanı var | oyuncu verisi üçüncü tarafa gider, gizlilik metni ve veri formu değişir |

**Öneri: Capgo.** Mağaza kolunun giriş için önerdiği eklentiyle aynı yayıncı, Capacitor 9'a hazır, elle onay ayarı var. Yayıncının bakımı durursa yalnız `js/magaza-kopru.js` değişir (v0.99.188'de eklendi, `docs/magaza/satin-alma-eklentisi.md`); yedek `cordova-plugin-purchase`.

**Billing sürümü:** bugün en az 8 gerekiyor (7'nin süresi 31/08/2026'da, uzatması 01/11/2026'da doldu); 8 için son gün 31/08/2027 [G6]. Son sürüm 9.2.1 (08/12/2026) [G7]. Eklenti 9.1.0 ile uygun.

## 7. Zorunlu metin ve sayfalar

- **Kullanım koşulları sayfası yok**, yazılmalı: `terms.html`, TR ve EN. İçerik: ne satılıyor, dönem, kendiliğinden yenileme, iptal yolu, iade, sezon sonunda ne olur, görünümlerin süresi, sürüm kapanırsa ne olur. Metni bir hukukçu ya da mali müşavir okumalı.
- `privacy.html`: mağaza satın alma belgesi, süre ve oyun kimliği saklanır; kart bilgisi bize gelmez. Play veri güvenliği formunda "satın alma geçmişi" satırı (mağaza kolu, `veri-guvenligi.md`).
- Mağaza açıklamasında koşullar ve gizlilik bağlantısı.
- Oyundaki "Mağaza sürümünde" yazıları ve `passKilitListe` cümleleri E2 metniyle değişir; İngilizceleri `js/dil/en.js`'e.
- 27/01/2027'den itibaren Google'ın koşula bağlı indirim açıklaması kuralları başlıyor [G9]; tanıtım fiyatı konursa okunmalı.

## 8. İade ve iptal

- Google: ilk 48 saatte oyuncu Google'dan isteyebilir, sonra geliştiriciye yönlendirilir [G11]. Destek adresi ve kısa bir yanıt şablonu gerekir.
- Apple: iade kararı Apple'ın; bize yalnız bildirim gelir.
- İptal aboneliği hemen bitirmez, dönem sonuna kadar sürer [G2]. Uygulamayı silmek de iptal etmez [G12]; koşullarda yazılmalı.
- Türkiye'deki cayma hakkı ve fatura konusu mali müşavire sorulmalı; burada araştırılmadı.

## 9. Komisyon ve elde kalan

| | Pay | Not |
|---|---|---|
| Google, Türkiye | 31/12/2026'dan itibaren aboneliklerde **%10 + Play ile ödeme payı** | Ödeme payı açılan bölgelerde %5; Türkiye oranı sayfada yok ⚑ [G8] |
| Google, ABD, İngiltere, AEA | %10 + %5 | 30/06/2026'dan beri [G8] |
| Google, öbür ülkeler | aboneliklerde %15 | yeni düzen 30/09/2027 [G8, G13] |
| Apple, küçük işletme programı | %15 | Önceki yıl geliri 1 milyon $'a kadar olan ve yeni geliştiriciler; **başvurmak gerekiyor** [A8] |
| Apple, programsız | ilk yıl %30, bir yıllık abonede %15 | [A2] |

Google'da abonelik payı için ayrı program gerekmiyor. Apple programına ilk satıştan önce başvurulmalı.

## 10. Fiyat aralığı

App Store'un ABD ve Türkiye sayfalarındaki uygulama içi satın alma listeleri, 24/12/2026. Liste süreyi ve abonelik olup olmadığını her zaman yazmıyor; ad ne diyorsa o. Aynı adla eski fiyatlar da durabiliyor.

| Oyun | Ürün | ABD | Türkiye |
|---|---|---|---|
| Archero | Monthly Card | 2,99 $ | 30,99 TL |
| Archero | VIP Sub | — | 109,99 TL |
| Archero | Battle Pass | 4,99 $ | 299,99 TL |
| Mob Control | VIP Club | 5,99 $ | 149,99 TL |
| Mob Control | Season Pass | 6,99 $ | 399,99 TL |
| Tomb of the Mask | Monthly Premium | — | 97,99 TL |
| Tomb of the Mask | Weekly Premium | 7,99 $ | 38,99 ve 249,99 TL |
| Survivor!.io | Survivor Pass | — | 299,99 TL |
| Survivor!.io | Month Card 2 | 9,99 $ | 599,99 TL |
| Stumble Guys | Stumble Pass | — | 59,99 ile 74,99 TL |
| Brawl Stars | Brawl Pass | — | 189,00 TL |
| Brawl Stars | Season Pass | 6,99 $ | 379,00 TL |
| Clash Royale | Diamond Pass | 11,99 $ | 379,00 ve 659,00 TL |
| Royal Match | Royal Pass | 9,99 $ | — |

"—": sayfanın ilk on ürünü arasında yoktu; satılmadığı anlamına gelmez.

- Tablodaki ABD aylık kart ve pass'leri **2,99 ile 11,99 $** arasında (listelerde 12,99 ve 16,99 $'lık üst pass'ler de var); hızlı oyuna yakın olanlar 2,99 ile 6,99 $.
- Türkiye'de adında aylık, VIP ya da abonelik geçen ürünler **31 ile 150 TL** arasında yoğunlaşıyor; pass'ler 60 ile 400 TL. Türkiye fiyatı düz kur çevirisi değil (4,99 $ ≈ 257 TL).
- **Bakılabilecek aralık:** ABD **2,99 ile 4,99 $**, Türkiye **79,99 ile 149,99 TL**. Alt uç: oyun yeni, tanınmıyor, içerik ayda altı görünüm. Üst uç: hak videosu ve deneme sınırı kalkıyor, 200 altın veriyor.
- **Elde kalan, yaklaşık:** %15 payla 2,99 $ → 2,54 $; 4,99 $ → 4,24 $ (vergi hariç). 99,99 TL'nin içinde %20 KDV varsa ~70,8 TL ⚑ (vergiyi mağaza mı keser, mali müşavir doğrulasın).
- Ucuz başlayıp yükseltmek zor: mevcut aboneye zam bazı durumlarda onay ister, onaylamayanın aboneliği biter [A2]. Yeni aboneye zam serbest.
- Kart, gördüğü reklamın gelirini de alır: abone hak videosu izlemiyor. Oyuncu başına reklam geliri belli olunca fiyatla karşılaştırılmalı.

## 11. İş sırası ve yük

"Oturum" Claude'un bir çalışma oturumudur, saatlerle değil denetimle uzar. Günler dış beklemelerdir.

| # | İş | Kim | Ön koşul | Yük |
|---|---|---|---|---|
| 1 ✓ | `js/pass.js`: `pAcik`, süre denetimi; hak kayıttan çıkar; testler | Claude | — | yarım oturum, **mağaza hesabı gerekmez** |
| 2 ✓ | `sunucu/src/abone.js`, göç, sahte mağazayla test | Claude | — | 1 oturum, hesap gerekmez |
| 3 | `js/magaza.js` ve E1–E6, sahte eklentiyle; TR ve EN | Claude | 1, 2 ve metin onayı | 1 oturum |
| 4 | Koşullar ve gizlilik metni | Claude yazar, ortaklar okutur | satış kuralları kararı | metin kısa, okutma dış süre |
| 5 | Ödeme profili, sözleşmeler, küçük işletme başvurusu | ortaklar | mağaza hesapları (mağaza kolu) | dış süre |
| 6 | Ürünleri konsollarda açma | Törehan, Claude tarif eder | 5, fiyat | yarım gün |
| 7 | Servis hesabı, Apple anahtarı, Pub/Sub; gizli değerleri girme | Törehan, Claude tarif eder | 5 | yarım gün; Play izninin işlemesi sürebilir ⚑ |
| 8 | Eklentiyi pakete ekleme, göç ve dağıtım | Claude, onay Törehan | 2, 3, 7 | yarım oturum |
| 9 | Cihazda deneme (§12) | Törehan + Claude | 6, 8, giriş çalışıyor | 2–3 gün |
| 10 | Mağaza incelemesi | mağaza | 9 | dış süre |

- 1, 2 ve 3 **bugün başlayabilir**. En uzun kalem 5.
- Google ile Apple aynı gün şart değil: Android önce çıkabilir, `/abone/saglik` hangi mağazanın hazır olduğunu söyler.
- **Yetişmezse:** pass'in ilk sürümde satılması karar olduğu için satın alma çıkışın ön koşuludur. Yine de ürün mağazada açılmadıysa E2 kilitli önizleme gösterir; Apple çalışmayan düğmeyi reddeder ⚑, bu yüzden "yakında" düğmesi değil önizleme gösterilir.
- Kapalı denemedeki ödemesiz deneyiciler "license tester" listesine alınmalı, yoksa gerçek ödeme ister.

## 12. Test planı

**Kendiliğinden (Node, ağ yok):** `tools/abone-test.js` (yazıldı, 128 denetim), Worker'ı sahte mağaza ve bellek içi SQLite ile dener.

| Konu | Beklenen |
|---|---|
| Durum tablosundaki her satır | doğru hak ve bitiş |
| Yanlış paket, yanlış ürün, bozuk belge, bekleyen ödeme | hak yok |
| Aynı belge iki kez | tek satır |
| 6 kimlik aynı belgeyle | en eskisi düşer |
| Mağaza 500 verir | 503, satır bozulmaz |
| Onay başarısız | hak var, günlük iş yeniden dener |
| Sahte zil | satır yalnız mağaza yanıtıyla değişir |
| Hesap silme ve taşıma | bağ silinir / taşınır |
| Göç yok | 503, öbür uçlar aynı |

`tools/pass-test.js`'e: süre sezon ortasında biter, sezon dönerken biter, 31'inde alınır, çevrimdışı 3 gün, yedek kodunda eski `aktif` hak vermez, geç alan geçmişi alır.

**Google, license tester ile** (aylık dönem 5 dakika, en çok 6 yenileme; ek süre 5, askı 10 dakika [G14]):
1. İç deneme kanalına paket; deneyici adresleri Play Console'da listeye (depoya yazılmaz).
2. "Always approves" kartıyla al → E3, geçmiş basamaklar açılır.
3. Uygulamayı ödeme anında öldür → açılışta kart kendiliğinden açılır.
4. Yavaş kartla al → bekleyen ödeme hâli, onaydan sonra hak.
5. Play Billing Lab ile ek süreye ve askıya geçir → E5, hak kalkar ve döner.
6. İptal et → bitiş gününe kadar açık; sonra kilit, alınanlar duruyor.
7. Sunucuyu ulaşılmaz yap → "Kartını açıyoruz…"; onaylanmayan deneme alımı dakikalar içinde iade olur.
8. İkinci telefonda geri yükle; uygulamayı silip kur, geri yükle.
9. Hesabı sil → E6 uyarısı, sonra geri yükleme.

**Apple, Sandbox hesabıyla** (aylık dönem 5 dakika, en çok 12 yenileme; hız 3 dakika ile 1 saat arası seçilir [A9]): aynı liste; ayrıca onay isteği, kesintiye uğrayan alım, abonelik yönetimi penceresi. TestFlight'ta bir kez baştan sona.

**Mağazalar arası:** Android'de al, bağla, iPhone'da aynı hesaba gir → açık, satın alma düğmesi yok, hiçbir yazıda "Google Play" geçmiyor. Tersi de denenir. Web'de aynı.

**Gerçek para:** çıkıştan hemen önce ortaklardan biri bir kez alır, iade eder; `iade` durumu görülür. Claude satın alma yapmaz.

## 13. Kaynaklar (24/12/2026)

- [G1] [Play Console: abonelik oluşturma](https://support.google.com/googleplay/android-developer/answer/140504)
- [G2] [Abonelik yaşam döngüsü](https://developer.android.com/google/play/billing/lifecycle/subscriptions), [Abonelikler](https://developer.android.com/google/play/billing/subscriptions)
- [G3] aynı yaşam döngüsü sayfası · [G4] [Entegrasyon](https://developer.android.com/google/play/billing/integrate) · [G5] [Güvenlik](https://developer.android.com/google/play/billing/security)
- [G6] [Kütüphane son günleri](https://developer.android.com/google/play/billing/deprecation-faq) · [G7] [Sürüm notları](https://developer.android.com/google/play/billing/release-notes)
- [G8] [Yeni hizmet payları ve takvim](https://support.google.com/googleplay/android-developer/answer/16954621) · [G13] [Hizmet payları](https://support.google.com/googleplay/android-developer/answer/112622)
- [G9] [Abonelik politikası](https://support.google.com/googleplay/android-developer/answer/9900533) · [G10] [Hesap silme](https://support.google.com/googleplay/android-developer/answer/13327111)
- [G11] [İade](https://support.google.com/googleplay/answer/15574908) · [G12] [İptal](https://support.google.com/googleplay/answer/7018481) · [G14] [Abonelik denemesi](https://developer.android.com/google/play/billing/test/subscriptions)
- Alanlar ve bildirim türleri: [subscriptionsv2](https://developers.google.com/android-publisher/api-ref/rest/v3/purchases.subscriptionsv2), [RTDN](https://developer.android.com/google/play/billing/rtdn-reference)
- [A1] [App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/) (3.1.1, 3.1.2, 5.1.1) · [A2] [Abonelikler](https://developer.apple.com/app-store/subscriptions/) · [A3] [Bildirim türleri](https://developer.apple.com/documentation/appstoreservernotifications/notificationtype)
- [A4] [Ek süre](https://developer.apple.com/help/app-store-connect/manage-subscriptions/enable-billing-grace-period-for-auto-renewable-subscriptions/) · [A5] [appAccountToken](https://developer.apple.com/documentation/storekit/product/purchaseoption/appaccounttoken(_:)) · [A6] [Hesap silme](https://developer.apple.com/support/offering-account-deletion-in-your-app/)
- [A7] [Abonelik durumu](https://developer.apple.com/documentation/appstoreserverapi/status) · [A8] [Küçük işletme programı](https://developer.apple.com/app-store/small-business-program/) · [A9] [Sandbox ayarları](https://developer.apple.com/help/app-store-connect/test-in-app-purchases/manage-sandbox-apple-account-settings)
- Eklentiler: [Capgo](https://github.com/Cap-go/capacitor-native-purchases), [cordova-plugin-purchase](https://github.com/j3k0/cordova-plugin-purchase), [RevenueCat](https://github.com/RevenueCat/purchases-capacitor), [RevenueCat fiyatı](https://www.revenuecat.com/pricing)
- Fiyatlar (App Store, `/us/` ve `/tr/`): [Archero](https://apps.apple.com/tr/app/id1453651052), [Mob Control](https://apps.apple.com/tr/app/id1562817072), [Tomb of the Mask](https://apps.apple.com/tr/app/id1057889290), [Survivor!.io](https://apps.apple.com/tr/app/id1528941310), [Stumble Guys](https://apps.apple.com/tr/app/id1541153375), [Brawl Stars](https://apps.apple.com/tr/app/id1229016807), [Clash Royale](https://apps.apple.com/tr/app/id1053012308), [Royal Match](https://apps.apple.com/us/app/id1482155847)

Google sayfaları ile Apple'ın [A2], [A4], [A6], [A8] sayfaları özetleyen bir araçla okundu; forma girerken ekrandaki metin esas alınır.

## 14. Törehan'ın kararı gerekenler

| # | Karar | Seçenekler | Öneri ve gerekçe |
|---|---|---|---|
| 1 | Fiyat (ortağıyla) | ABD 2,99 · 3,99 · 4,99 $; Türkiye 79,99 · 99,99 · 149,99 TL | Aralık §10'da; sayı ortakların |
| 2 | Ücretsiz deneme, ilk ay indirimi | — | **KARAR (24/12): ikisi de yok** |
| 3 | Satın almadan önce giriş | şart değil · şart | şart değil, sonra önerilir: Apple riski yok, satış kapısı yok |
| 4 | Süre bitince | ulaşılan basamaklar kalır · alınmayan yanar | kalır: ödediğini almış olur |
| 5 | İadede verilenler | kalır · geri alınır | kalır: geri alma karmaşık ve destek yükü |
| 6 | Ücretli şeritteki kutu | — | **KARAR (24/12): çıktı.** Yerine 150 ateşböceği uygulandı; miktar §2'deki seçeneklerden değişebilir |
| 6b | Ücretli şeritteki 200 altın | kalsın · ateşböceğine dönsün | Ranked girişi altınla kalırsa dönsün (§2) |
| 7 | Eklenti | Capgo · cordova-plugin-purchase · RevenueCat | Capgo |
| 8 | İlk sürümde satış | — | **KARAR (24/12, teyit): pass ilk sürümde gerçek parayla satılır.** Açık kalan: iki mağaza birbirini beklesin mi; öneri: hazır olanla çıkılsın |

## 15. Yazılanlar (24/12/2026)

Hepsi `?abone=1` arkasında ve göç 008'e bağlı. Anahtar yoksa ücretli şerit bugünkü gibi kilitli.

### İstemci (`js/pass.js`)

| İşlev | Ne yapar |
|---|---|
| `KuyuPass.hakYaz(yanit, uid)` | Sunucu yanıtını yazar. Hata yanıtında `false` döner, eldeki hak durur |
| `KuyuPass.hakHal()` | `{ acik, durum, bitis, magaza, yenilenir, cevrimdisi, neden, sor }`; `sor`: sunucuya sorma vakti |
| `KuyuPass.hakKim(uid)` | Cihazdaki hak başka oyuncununsa siler |
| `durum().adimlar[i].pHazir` | Ücretli ödül şimdi alınabilir (süre bitmiş olsa da) |

- **Saat oynama:** cihaz saati sunucununkiyle düzeltilir. Saat, görülen en ileri andan 1 günden çok geri giderse hak sunucu yanıtına dek kapanır (`neden: 'saat'`).
- **İade:** alınmamış ücretli ödüller düşer, verilenler kalır.
- **Şubat'ta alan** kapanmış Ocak'ın ücretli ödüllerini almaz.
- **Deneme sınırı:** hak gün içinde biterse hak videosu yine bir deneme kazandırır (eski sayımda boşa gidiyordu).

**Ana koldaki kanca** (v0.99.175, Görev 78: beşi de yazıldı; hesap değişince sayfa yenilendiği için 5. madde açılıştaki `hakKim` ile karşılanır):

1. `index.html` ve `sw.js`: `magaza.js` satırı, `pass.js`'ten sonra.
2. `js/game.js` → `passAl: function (no, serit)`; içte `PASS.al(…, serit === 'p' ? 'p' : 'u')`.
3. `js/screens.js`: ücretli etiketin "alınabilir" koşulu `d.aktif && …` yerine `a.pHazir`. Bugünkü koşulla süre bitince hak edilmiş ödüller görünmez.
4. Açılışta: `hakKim(uid)`; `hakHal().sor` ise `GET /abone/durum` → `hakYaz(yanit, uid)`. Yanıttan sonra `passDurum()` ve kayıt (`persist`): `pAcik` o anda yazılır.
5. Hesap değişince ve silinince `hakKim(yeni uid)`.

### Satın alma ekranları (v0.99.183, Görev 84)

`js/magaza.js` köprü ve kuyruk (DOM yok), `js/magaza-ekran.js` ekranlar. İkisi de yalnız `?abone=1`; anahtar yokken sayfa birebir aynıdır.

- **Köprü:** mağazaya giden her çağrı `KuyuMagaza.kopruKur({ magaza, fiyat, al, geriYukle, bekleyen, bitir })` ile verilen tek nesneden geçer (sözleşme dosyanın başında). Pakete eklenti gelince yalnız bu nesne yazılır.
- **Yerelde deneme:** `node tools/sahte-sunucu.js` ve `python -m http.server 8766`, sonra `http://localhost:8766/?abone=1&online=yerel&ay=2027-01&magaza=google` (iPhone yazıları için `magaza=apple`; fiyat hâlleri `&fiyat=yok` ve `&fiyat=yavas`). Sahte fiyat örnektir, karar değildir. Sahte mağaza yayındaki adreste ve pakette kurulmaz.
- **Kullanım koşulları:** `js/magaza-ekran.js` → `KOSUL` boş (`terms.html`'de satış maddesi yok). Adres yazılana kadar pakette satış düğmesi çıkmaz; bağlantının yeri hazır.
- **Tasarımdan farklar:**
  - Durum yazısı varken kartın getirdikleri listesi gizlenir, 700 px'ten kısa ekranda listenin üçüncü maddesi de çıkmaz (360×640'ta kaydırmasız sığsın).
  - Ana ekranda ödeme sorunu iki sözcüklük etikettir ("Ödeme sorunu"); uzun cümle sezon şeridinde ve pencerede.
  - Doğrulanmamış ya da askıda bir alım varken "Abone ol" çıkmaz: ikinci kez para alınmasın.
  - Ön sezonda (Aralık) satış yok.
- **Koşullar (v0.99.199, Görev 99, Törehan 27/12):** `terms.html` yürürlükte; Ayarlar'dan ve gizlilik sayfasından bağlı, pakete girer. Hukukçu denetiminden geçmedi. Satış maddeleri çıkarıldı ("şu an gerçek parayla satış yok"), bu yüzden `KOSUL` boş kalır ve satış açılamaz. Satıştan önce yazılacaklar: abonelik maddeleri (taslağı git geçmişinde, `git show d3ba34b:terms.html` 6. ve 7. madde), cayma hakkı metni, şirketin yasal adı, adresi ve telefonu, kapanıştan önceki duyuru süresi, uygulanacak hukuk ve yetkili merci; sonra hukukçu denetimi ve `KOSUL = 'terms.html'`. Apple, kendi koşullarını yazandan asgari içerik ve ad, adres, telefon, e-posta istiyor ([kaynak](https://www.apple.com/legal/internet-services/itunes/dev/minterms/)).
- **Kalan:** gerçek eklenti, `terms.html`'in satış maddeleri ve hukukçu denetimi, `privacy.html`'de abonelik verisi (§7), web'deki "Mağaza sürümünde" yazılarının satış açılınca kalkması.
- Test: `node tools/magaza-ekran-test.js`.

### Sunucu

- **Eski istemci:** `/abone`'u çağırmaz, fark görmez. Canlı yarışın protokol sürümü artmaz; `/abone` kendi sürümünü `/abone/saglik` → `surum: 1` ile verir. Yeni istemci eski Worker'dan 404, göçsüz Worker'dan 503 alır; ikisinde de eldeki hak durur.
- **Tasarımdan farklar:**
  - Üçüncü tablo `abone_sinir`: doğrulama sayacı. Kimlik yerine tek yönlü özet yazılır.
  - 30 günde en çok 10 yeni kimlik; fazlası 409 `cok-cihaz`. Belgenin elden ele dolaşmasını keser.
  - Yerine yenisi geçmiş alımın eski belgesi bir daha hak vermez (`yerine` sütunu).
  - Dönem dolmuş ve mağaza yanıtsızsa "bitti" denmez, 503 döner.
- **Hesap:** `/hesap/tasi` kartı misafirden bağlı hesaba taşır; `/hesap/sil` bağı siler. Satır günlük işte gider, mağazadaki abonelik sürer.
- **Sahte mağaza:** `ABONE_SAHTE` verilmiş **ve** adres localhost olmalı. Canlıda sahte belge 422 alır. Yerelde: `node tools/sahte-sunucu.js`, belge için `node tools/sahte-abone.js`.
- **Gerçek mağaza:** §16. Sırların adları: `PLAY_HESAP`, `APPLE_ANAHTAR`, `APPLE_ANAHTAR_NO`, `APPLE_YAYINCI`, `ZIL_YOL`.

### Dağıtım (istişare oturumu yapar)

`sunucu/` klasöründe:

1. `npx wrangler@4 d1 execute hoook-skor --remote --file=goc/008-abonelik.sql`
2. `npx wrangler@4 deploy`
3. `/abone/saglik` yanıtı `{"ok":true,"surum":1,"tablo":true,"google":false,"apple":false,"sahte":false}` olmalı.

Ters sırada bozulan yok. `ABONE_SAHTE` canlıya girilmez.

## 16. Gerçek mağaza doğrulayıcıları (v0.99.187, Görev 88)

Dosyalar: `sunucu/src/magaza-google.js`, `sunucu/src/magaza-apple.js`, ortak imza işleri `sunucu/src/imza.js`. Dış kütüphane yok. Göç yok. Anahtarları girme adımları: [magaza/sunucu-anahtarlari.md](magaza/sunucu-anahtarlari.md). Test `node tools/magaza-dogrula-test.js` (ağa çıkmaz; Apple'ın herkese açık gerçek sertifika zinciri `tools/ornek/apple-sertifika.json`).

| Konu | Google Play | App Store |
|---|---|---|
| Kimlik | Servis hesabı, RS256 → 1 saatlik erişim belgesi (bellekte) | Her istekte 10 dakikalık ES256 belge |
| Durum | `purchases.subscriptionsv2.get` | Get All Subscription Statuses; üretim `4040010` derse deneme ortamı |
| Onay | `purchases.subscriptions.acknowledge` | Yok, işlemi telefon kapatır |
| Bildirim | Pub/Sub itmesi, gizli yol | Gizli yol **ve** Apple köküne kadar imza denetimi |

**Tasarımdan farklar:**
- **App Store belgesi imzalı metindir, işlem numarası değil.** Numaralar tahmin edilebilir: çıplak numara kabul edilseydi başkasının aboneliği bağlanabilirdi. İmza sunucuda denetlenir, veritabanına yalnız numara yazılır. Eklenti iOS'ta StoreKit 2'nin imzalı metnini vermeli.
- **Google'da iade** abonelik yanıtında ayrı bir hal değil, `EXPIRED` görünür. Süresi bitmiş alımda son sipariş (`orders.get`) sorulur; iade edilmişse `iade`, sipariş okunamazsa `bitti`. Erişim geri alınmadan yapılan iadede (mağaza öyle seçerse) kart dönem sonuna kadar açık kalır.
- Ek sürenin sonu App Store'da `gracePeriodExpiresDate`, Google'da `expiryTime` (Google ek sürede bunu ileri alır).
- Günlük iş 40 yerine en çok 20 satır sorar: ücretsiz Worker'da bir çalışmada 50 dış istek sınırı var.
- Bilinmeyen yeni bir durum gelirse hak verilmez, "sonra yeniden" denir (503).
- İptal edilmiş sertifika sorgusu (OCSP) yapılmaz; Apple'ın bildirimi zaten yalnız "yeniden sor" demektir.

Kaynaklar (25/12/2026): [Play alan tanımları](https://androidpublisher.googleapis.com/$discovery/rest?version=v3), [abonelik yaşam döngüsü](https://developer.android.com/google/play/billing/lifecycle/subscriptions), [RTDN](https://developer.android.com/google/play/billing/rtdn-reference), [servis hesabı](https://developers.google.com/identity/protocols/oauth2/service-account), [App Store Server API](https://developer.apple.com/documentation/appstoreserverapi), [bildirimler](https://developer.apple.com/documentation/appstoreservernotifications), [Apple'ın kendi kitaplığı](https://github.com/apple/app-store-server-library-node), [Apple PKI](https://www.apple.com/certificateauthority/).
