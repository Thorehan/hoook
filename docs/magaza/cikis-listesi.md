# Çıkış listesi

> 25/12/2026, v0.99.190. Kur ~51,45 TL; ödeme günü değişir. Süreler bizim tahminimiz, kaynağı yazılı olanlar hariç. Hesap açma ve ödeme Törehan ile Mustafa'nın ortak kararıdır; Claude hesap açmaz, ödeme yapmaz.
> **Çerçeve (Törehan, 24/12/2026):** Android ve iOS birlikte çıkar. Hesaplar ve ödemeler en sonda, tek seferde; yayın ondan sonra. Oynanış eklemeleri en sona kaldı.

**Bugün nerede:** paketin girişi, satın alması ve sunucu denetimi yazıldı ve sahte ortamda sınandı. **Hiç paket derlenmedi, hiçbir telefonda denenmedi**, gerçek Apple ve mağaza sunucularıyla konuşulmadı.
**Ödemeden yayına en erken 4 hafta (Yol A) ya da 6 hafta (Yol B); gerçekçi süre 6–9 hafta.** Yol A'da bundan önce şirket ve D-U-N-S beklenir (Ek 2).

## 1 · Kod tarafında biten

| İş | Sürüm | Bugünkü hâli |
|---|---|---|
| Hikâye, Günlük, Haftalık, sıralama, canlı maç, arkadaş odası | — | Web'de açık |
| Paketin kökeni, kayıt kopyası, izinler, derlemesiz denetim | 0.99.172 | Hazır ([paket.md](paket.md)) |
| Pakete özel davranışlar: "reklam yükleniyor", ayar satırları, yazılar, iPhone'da kesilen ses | 0.99.177 | Yalnız pakette görünür |
| Adı bildirme ve gizleme; "yapay" işaretinin bütün yerleri | 0.99.179–181 | Açık |
| Mağaza simgesi, Android simgeleri | 0.99.185 | Hazır |
| Sezon kartı: haklar, sunucu, satın alma ekranları | 0.99.175–183 | Kapalı |
| Google Play ve App Store doğrulayıcıları, bildirim uçları | 0.99.187 | Kapalı; anahtar bekliyor |
| Satın alma köprüsü | 0.99.188 | Kapalı ([ayrıntı](satin-alma-eklentisi.md)) |
| Google ve Apple girişi, hesap silinirken Apple bağlantısının kaldırılması | 0.99.189 | Kapalı; Apple yalnız iPhone'da ([ayrıntı](giris-paket.md)) |
| Gizlilik ve silme sayfalarında paket girişi, Apple, abonelik kayıtları | 0.99.190 | Yayında, koşullu cümlelerle |
| Ödüllü reklam | 0.99.172 | Test kimlikleriyle |
| Kullanım koşulları metni | 0.99.186 | Törehan metni 25/12'de onayladı; **oyuna bağlı değil, yürürlükte değil** |

### Kodda kalan, hesap beklemeyen

| ☐ | İş | Neyi bekler |
|---|---|---|
| ☐ | "Kişisel veri, reklam takibi yok" ve "sayfayı yenile" yazılarının paket karşılığı ([§11](ana-kol-istekleri.md)) | İlk cümle için Törehan'ın onayı |
| ☐ | Yeni görünüşü herkese açma (`docs/takim-acma.md`; değişiklik hazır) | Törehan'ın telefon denemesi, 25 dk |
| ☐ | Mağaza görselleri, iki platform, EN ve TR ([plan](ekran-goruntuleri.md)); sezon kartı görünen karede ücretli olduğu yazar | Yeni görünüşün açılması |
| ☐ | Mağaza metinleri ve form yanıtlarının son okuması ([metinler.md](metinler.md), [veri-guvenligi.md](veri-guvenligi.md)) | Kararlar (4. bölüm) |
| ☐ | Kullanım koşullarını oyuna ve satın alma ekranına bağlama; bağlanana kadar satış pakette kapalı kalır | Koşullardaki boşluklar, Törehan'ın "bağla" demesi |
| ☐ | Pakette giriş ve satış anahtarlarını açma (web'deki `?giris=1` ve `?abone=1` pakette çalışmaz) | Cihaz denemeleri |

## 2 · Hesap açılınca yapılacak

### Bugün de yapılabilir, ücretsiz

| ☐ | İş | Kim |
|---|---|---|
| ☐ | Firebase'e Android ve iOS uygulaması ekleme (yalnız paket adı ister) | Törehan, Claude tarif eder |
| ☐ | Google Cloud'da iOS istemcisi; kimliği `js/online.js` → `AYAR.googleIos`'a yazılır. Boşken iPhone'da yalnız Apple düğmesi çıkar | Törehan, sonra Claude |
| ☐ | Google Cloud'da Android istemcisi; imzanın SHA-1'i ister, o da Android Studio ile gelir | Törehan |

### Hesap ve ödeme ister

| ☐ | İş | Kim | Ücret |
|---|---|---|---|
| ☐ | Yol A: şirket, alan adı, site, şirket e-postası, D-U-N-S | Törehan, Mustafa | Şirket gideri ayrıca; alan adı ~10,5 $ (~540 TL) / yıl |
| ☐ | Play Console | Hesap sahibi | **25 $ (~1.285 TL)**, bir kez |
| ☐ | Apple Developer | Hesap sahibi | **99 $ (~5.095 TL) / yıl** |
| ☐ | Play ödeme profili, banka, %15 kademesi; Apple sözleşmesi, vergi, banka, küçük işletme programı ([satin-alma.md](satin-alma.md)) | Hesap sahibi | — |
| ☐ | Abonelik ürünü ve fiyat, iki mağaza; ürün kimlikleri koddakiyle aynı (`season_pass`, `hoook_season_pass_monthly`) | Törehan, Claude tarif eder | — |
| ☐ | Sunucunun mağaza ve Apple girişi anahtarları, adım adım: [sunucu-anahtarlari.md](sunucu-anahtarlari.md) | Törehan | — |
| ☐ | Apple uygulama kimliğinde "Sign in with Apple"; Firebase'de Apple sağlayıcısı | Törehan, Claude tarif eder | — |
| ☐ | İmza anahtarı, depo dışında iki yerde yedek; mağaza imzasının SHA-1'i Google Cloud'a | Törehan | — |
| ☐ | AdMob: iki uygulama; rıza mesajı **"Everywhere"**, iOS IDFA mesajı **kurulmaz**; gerçek kimlikler `js/reklam.js`'e | Törehan, sonra Claude | — |
| ☐ | Gizlilik sayfasının mağaza hâlini yayınlama, paketten **önce**: reklam ([taslak](gizlilik-reklamli-taslak.md)), paketteki kayıt kopyası ve Android yedeği ([§5](ana-kol-istekleri.md), 6 ve 9) | Claude, onay Törehan | — |
| ☐ | Alan kökü: `assetlinks.json`, `apple-app-site-association`, `app-ads.txt`; manifestte bağlantı süzgeci ([baglantilar.md](baglantilar.md)) | Törehan açar, Claude doldurur | — |
| ☐ | Mağaza sayfaları, yaş anketi, gizlilik formları | Törehan | — |
| ☐ | Kapalı deneme ([plan](kapali-deneme-magaza.md)); Yol A'da isteğe bağlı 1 hafta | Törehan | — |
| ☐ | **Tek seferlik sıfırlama** (Ek 3) | Claude, Törehan'ın açık onayıyla | — |
| ☐ | Takvim çapası: çıkış haftasının pazartesisi (`TAKVIM_HAFTA1`) | Claude | — |
| ☐ | Yayın, iki mağazada aynı gün; tercihen ayın ilk haftası (sezon kartı ayın birinden sayılır) | Törehan, Mustafa | — |
| ☐ | Yalnız kota gerekirse: Cloudflare Workers Paid | Törehan | 5 $ (~257 TL) / ay |

**Toplam mağaza ücreti:** 124 $ (~6.380 TL). Yol A'da alan adı ve şirket giderleri ayrıca.

## 3 · Cihazda denenecek

### Hesapsız denenebilir

| ☐ | İş | Nerede | Ön koşul | Süre |
|---|---|---|---|---|
| ☐ | Mac'in Xcode 27 kurabildiğine bakma ([Capacitor şartı](https://capacitorjs.com/docs/ios)) | Mustafa'nın Mac'i | — | 15 dk, **şimdi bakılmalı** |
| ☐ | Android Studio kurulumu, eklentileri son sürüme alma, `node tools/paket-denetle.js` | Bu bilgisayar | **Törehan "kur" der**; birkaç GB boş yer | 1 gün |
| ☐ | Hata ayıklama paketi, telefonda liste ([paket.md](paket.md) §2, §4); canlı maç ve test reklamı dahil | aynı | Kurulum | 2–3 gün |
| ☐ | Google girişi, hata ayıklama imzasıyla ([liste](giris-paket.md)) | aynı | Android istemcisi | 1–2 gün |
| ☐ | Android yedeğini açıp iki telefonda deneme ([paket.md](paket.md) §2) | aynı | Gizlilik cümlesi yayında | yarım gün |
| ☐ | `npx cap add ios`, `Info.plist`, gizlilik bildirimi, yalnız iPhone | Mac | Xcode 27 | 1 gün |
| ☐ | Simülatörde: güvenli alanlar, `capacitor://` kökeni, kayıt, ses, canlı maç, test reklamı | Mac | Yukarıdaki | 1–2 gün |
| ☐ | Gerçek iPhone'da oyun: his, titreşim, ses, sessiz anahtarı, alt kenar kaydırması, klavye ([§10](ana-kol-istekleri.md)) | Mac + iPhone | Kendi Apple hesabı, ücretsiz: uygulama 7 gün çalışır, en çok 3 cihaz ([Apple](https://developer.apple.com/help/account/basics/about-your-developer-account)) | 1–2 gün |
| ☐ | Google girişi iPhone'da | Mac + iPhone | iOS istemcisi | 1 gün |
| ☐ | Abonelik ekranları, Xcode'un yerel mağazasıyla | Mac, simülatör | Xcode 27 | 1–2 gün |

### Mağaza hesabı ister

| ☐ | İş | Liste |
|---|---|---|
| ☐ | Apple ile giriş ve Apple'a bağlı hesabı silme | [giris-paket.md](giris-paket.md) |
| ☐ | Google girişi, mağazadan inen sürümle | aynı |
| ☐ | Gerçek mağazadan deneme alımı, yenilenme, iptal, iade, geri yükleme | [satin-alma-eklentisi.md](satin-alma-eklentisi.md) |
| ☐ | Gerçek rıza formu ve gerçek reklam kimliği | [reklam.md](reklam.md) §7 |
| ☐ | Apple düğmesinin logosu ve Türkçe yazısı, Apple'ın kendi dosyasıyla karşılaştırma | [ana-kol-istekleri.md](ana-kol-istekleri.md) §10 |

Gecikmenin en olası kaynağı ilk ve üçüncü satır; takvimde ikisi için 1–2 hafta ayrıldı.

## 4 · Törehan / Mustafa kararı

| # | Karar | Kim | Öneri |
|---|---|---|---|
| 1 | Yol A (önce şirket) ya da Yol B (kişisel, sonra aktar) ([hesaplar.md](hesaplar.md)) | İkisi | A; şirket aylarca kurulamayacaksa B |
| 2 | Sezon kartının fiyatı | İkisi | Mağaza payı hesabı [satin-alma.md](satin-alma.md)'de |
| 3 | Ranked'e altınla giriş | İkisi | Mağaza açısından kalkması; kalırsa ücretli şerit altın vermesin |
| 4 | Yeni görünüş herkese açılsın mı | Törehan | Telefon denemesinden sonra |
| 5 | Android'de Apple girişi | Törehan | Bugün kodda yok; Android'de çıkmıyor |
| 6 | Kullanım koşulları: metin onaylı; şirket adı, adres, cayma hakkı, hukuk ve merci boş. Kendi metnimiz mi, iPhone için Apple'ın standart metni mi | Törehan, hukukçu | Boşluklar dolmadan bağlanmaz |
| 7 | Reklamlı gizlilik metni ([taslak](gizlilik-reklamli-taslak.md)) | Törehan | Gerçek reklamdan önce |
| 8 | İlk ülkelerin listesi ([§9](ana-kol-istekleri.md)) | Törehan | Türkiye + Yeni Zelanda + Kanada |
| 9 | Android Studio kurulumu ("kur") | Törehan | Android denemelerinin hepsi bunu bekliyor |
| 10 | Mali müşavir görüşmesi, sorular [hesaplar.md](hesaplar.md)'de | İkisi | Hesaplardan önce |
| 11 | Deneyici bulma: Yol B'de 18–20 kişi, Yol A'da 5–10; birkaçı iPhone'lu | İkisi | Şimdi başlanabilir, 1–2 hafta |
| 12 | Eski Cloudflare hesabında çalışan kopya kaldı mı; Mustafa'ya yedek erişim | İkisi | Sunucu v0.99.90'dan beri stüdyo hesabında |

### Verilen kararlar (Törehan, 24/12/2026)

| Karar | Sonuç |
|---|---|
| İlk sürümün platformları | Android ve iOS **birlikte**; hesap ve ödemeler en sonda, yayın ondan sonra |
| Hesaplar kimin adına | Funday Morning |
| Google ve Apple girişi | İlk sürümde var |
| Canlı maç | İlk sürümde açık |
| Sezon ve ücretli şerit | İlk sürümde açık, **gerçek parayla** satılır (teyit edildi) |
| Ücretsiz deneme, ilk ay indirimi | Yok |
| Ücretli şeritteki rastgele kutu | Sabit ödül (v0.99.173) |
| Şubat ve Mart 2027 sezonları | Demirhane (The Forge), Kristal Bahçe (Crystal Garden) |
| Nisan ve Mayıs 2027 sezonları | Saat Kulesi (The Clock Tower), Bal Kovanı (The Beehive) |
| Bağlantı ve `app-ads.txt` yolu | Hesap yolunu izler: Yol A'da alınacak alan adı, Yol B'de kök depo + `hoook://`. Yol kararı bekliyor |
| Android yedeği | Cihazda denendikten sonra, gizlilik cümlesiyle birlikte açılır |
| Sıralamadaki adı bildirme ve gizleme | İlk sürümden önce küçük çözüm ([§6](ana-kol-istekleri.md)) |
| Reklam | İçerik tavanı PG; ilk sürümde **herkese kişiselleştirilmemiş** (kodda) |
| Rıza mesajı | Her yerde (AdMob panelinde "Everywhere") |
| İlk ülkeler | Türkiye ve birkaç ülke; ABD ve Brezilya yaş yasalarına bakıldıktan sonra |
| Yapay rakipler | Kalır, "yapay" işareti görünür ([§7](ana-kol-istekleri.md)) |
| Mağaza simgesi | Yeni simge ailesine uyar, görsel çekiminden önce ([§8](ana-kol-istekleri.md)) |
| iPad | İlk sürüm yalnız iPhone |
| Alt başlık ve kısa açıklama | "Swing to the Light" / "Işığa Savrul"; kısa açıklama [metinler.md](metinler.md)'deki gibi |

## Ek 1 · Hesapsız nereye kadar gidilebilir

| İş | Hesapsız nereye kadar | Neyle taklit edilir | Mağaza hesabı ne zaman şart |
|---|---|---|---|
| **Google girişi, Android** | Sonuna kadar, hata ayıklama imzasıyla. Google Cloud istemcisi bugünkü ücretsiz projede açılır; Play hesabı gerekmez. Ama SHA-1 için JDK gerekir, o da Android Studio ile gelir ([kaynak](https://developers.google.com/android/guides/client-auth)) | Kurulumdan önce: sahte eklenti | Mağazanın kendi imzası için: üçüncü SHA-1 ancak Play Console'da görünür |
| **Google girişi, iPhone** | Sonuna kadar. İstemci yalnız Bundle ID ister, **bugün** açılabilir ([kaynak](https://developers.google.com/identity/sign-in/ios/start-integrating)) | Sahte eklenti | Gerekmez; yine de TestFlight'ta bir kez bakılır |
| **Firebase'e uygulama ekleme** | Android ve iOS uygulaması yalnız paket adıyla eklenir, ücretsiz, **bugün** | — | Gerekmez |
| **Apple girişi** | Kod, düğme, sunucu ucu ve testler. **Gerçek giriş denenemez:** yetki yalnız ücretli üyelikte ([tablo](https://developer.apple.com/help/account/reference/supported-capabilities-ios/)) | Sahte eklenti; kendi ürettiğimiz imzalı örnek belge; sahte Apple sunucusu | Uygulama kimliği, anahtar, ekip numarası, Firebase'de Apple sağlayıcısı |
| **Abonelik, iPhone** | Fiyatlı ekran, alma, yenileme, iptal ve geri yükleme: Xcode'daki yerel yapılandırma dosyasıyla, App Store Connect olmadan ([kaynak](https://developer.apple.com/documentation/xcode/setting-up-storekit-testing-in-xcode)) | O dosya. Sunucu tarafı sahte Apple yanıtıyla; yerel alımı gerçek Apple sunucusu tanımaz | Deneme ortamı için üyelik + ücretli uygulama sözleşmesi |
| **Abonelik, Android** | Ekran ve sunucu kodu. Google'ın yerel mağaza dosyasını bulamadık; satın alma penceresi açılmaz | Sahte eklenti, sahte Google yanıtı | Play hesabı, ürün ve lisans deneyicisi. Sonrası mağazaya yüklemeden, elle kurulan paketle denenebilir ([kaynak](https://developer.android.com/google/play/billing/test)) |
| **Ürün kimlikleri** | Ad kodda: `season_pass` ve `hoook_season_pass_monthly` (pass kolu). Konsolda açılınca **değişmez**, onun için önceden kesinleşir | Aynı kimlikler sahte ortamda | Ürünü açmak için |
| **Reklam** | Google'ın test kimlikleriyle gösterim, ödül, kapatma | Test reklamı | Gerçek kimlik ve **rıza formu**: form AdMob panelinde kurulur ([kaynak](https://developers.google.com/admob/ios/privacy)). ⚠ Test kimliğiyle reklam izni gelmeyebilir ([reklam.md](reklam.md) §7) |
| **Uygulama bağlantısı** (`?oda=`) | Kod ve dosya şablonları; Android'de hata ayıklama imzasıyla denenebilir, kök adres ister | `hoook://` şemasıyla iki platformda | iPhone'da üyelik (yetki tablosunda ücretli), Android'de mağaza imzası |
| **İmza anahtarı** | Yükleme anahtarı hesapsız üretilir (JDK ile) | — | Mağazanın imza anahtarı Play'de doğar |

## Ek 2 · Bekleme süreleri ve takvim

### Ne neyi bekliyor

```text
Yol A:  şirket → alan adı, site, e-posta → D-U-N-S ─┐
Yol B:  (bekleme yok) ──────────────────────────────┤
                                                    ├─ Play hesabı ─ ödeme profili, banka ─ ürün ─┐
                                                    ├─ Apple üyeliği ─ sözleşme, vergi, banka ─ ürün ─┤
                                                    └─ AdMob ─ uygulama kaydı, rıza mesajı ───────┤
                                                                                                  └─ gerçek cihazda deneme ─ (Yol B: 14 gün + başvuru) ─ inceleme ─ yayın
```

### Bekleme süreleri

| Bekleme | Süre | Neyi bekler |
|---|---|---|
| Şirket kuruluşu (yalnız Yol A) | Bilmiyoruz; mali müşavir sorusu | — |
| D-U-N-S (yalnız Yol A), **ücretsiz** | Google 30 güne kadar diyor ([kaynak](https://support.google.com/googleplay/android-developer/answer/13628312)); Apple üzerinden 5 iş günü + 2 ([kaynak](https://developer.apple.com/help/account/membership/D-U-N-S/)) | Şirket |
| Play hesabının doğrulanması | ~1 hafta (tahmin; süre yazmıyor) | Yol A'da D-U-N-S; 25 $ |
| Apple üyeliğinin doğrulanması | 1–2 hafta (tahmin; süre yazmıyor ⚠) | Yol A'da D-U-N-S, site, e-posta; 99 $ |
| Banka doğrulaması, Play | 5 güne kadar ([kaynak](https://support.google.com/googleplay/android-developer/answer/13628312)) | Play hesabı |
| Apple ücretli uygulama sözleşmesi, vergi, banka | Birkaç gün (tahmin ⚠) | Apple üyeliği. **İmzalanmadan deneme ortamında bile satın alma yok** |
| Kapalı deneme (yalnız Yol B) | En az 14 gün, 12 kişi ([kaynak](https://support.google.com/googleplay/android-developer/answer/14151465)) | Play'e yüklenen paket |
| Üretim başvurusu (yalnız Yol B) | Genelde 7 gün ya da az (aynı kaynak) | 14 gün |
| Play incelemesi | 7 gün ya da daha uzun olabilir ([kaynak](https://support.google.com/googleplay/android-developer/answer/9859751)) | Üretim izni |
| App Store incelemesi | Yarısı 24, %90'ı 48 saatten kısa ([kaynak](https://developer.apple.com/distribute/app-review/)). Bir ret için birkaç gün eklenir | Yüklenen sürüm |

### Takvim: H0 = mağaza ücretlerinin ödendiği gün

| | Yol A · Şirket (D-U-N-S elde) | Yol B · Kişisel hesap |
|---|---|---|
| Hafta 1 | Hesap doğrulamaları; AdMob kaydı | aynı |
| Hafta 2 | Banka ve sözleşmeler, ürünler, anahtarlar, imzalı paketler | aynı, ayrıca **kapalı deneme başlar** |
| Hafta 3 | Gerçek cihazda Apple girişi, satın alma, mağaza imzasıyla Google girişi, gerçek rıza formu | aynı, deneme sürerken |
| Hafta 4 | İki mağazada inceleme, **yayın** | Deneme biter |
| Hafta 5 | | Üretim başvurusu |
| Hafta 6 | | İnceleme, **yayın** |
| **En erken** (hiçbir şey takılmazsa) | **4 hafta** | **6 hafta** |
| **Gerçekçi** | **6–8 hafta** | **7–9 hafta** |
| Ödemeden önce | Şirket + D-U-N-S (~1,5–4 hafta) | Yok |

- **Yol A'nın başı ödeme günü değil, şirketin kurulduğu gündür:** oradan yayına en erken ~6, gerçekçi 8–12 hafta.
- Yol B'de 14 gün, Apple tarafındaki işlerle aynı anda geçer; o yüzden fark yalnız ~2 haftadır.
- **Aynı gün çıkış:** iki mağazada da sürüm onaylanıp elle yayınlanacak biçimde bekletilir. Biri takılırsa öbürünün beklemesi yeni bir karardır.
- **"En sonda, tek seferde"nin bedeli:** hesap türü, Apple yetkisi ve sözleşme sorunları en son haftalarda görülür. Kararı değiştirmeden azaltmanın yolu, ücretsiz olan üç işi şimdi yapmak: mali müşavir görüşmesi, hesap yolunun seçimi, Yol A'da şirket ve D-U-N-S.

## Ek 3 · Tek seferlik sıfırlama (şimdi YAPILMAZ)

- Ne için: deneme sırasında biriken sıralama, istatistik ve deneme kayıtları gerçek oyuncunun tablosuna karışmasın.
- **Silmeden önce** veritabanının yedeği alınır, tablo tablo sayı yazılır, Törehan listeyi onaylar. Geri alınamaz.
- Aday tablolar: `skorlar`, `gonderim`, `olay_sayac`, `olay_oyuncu`, `olay_grup`, `golge_sayac`, `tirman_rank`, `tirman_cift`.
- **Dokunulmaz, ayrıca sorulur:** `kayit`, `kayit_yedek`, `hesap_bagli`, `tirman_sayac`, `tirman_odul`. Bunlar gerçek oyuncunun ilerlemesi ve kazandığı ödüldür.
- Web oyuncularının telefonundaki kayıt bundan etkilenmez.
