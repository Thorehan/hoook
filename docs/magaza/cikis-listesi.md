# Çıkış listesi

> 24/12/2026. Kur ~51,45 TL; ödeme günü değişir. Süreler bizim tahminimiz, kaynağı yazılı olanlar hariç. Hesap açma ve ödeme Törehan ile Mustafa'nın ortak kararıdır; Claude hesap açmaz, ödeme yapmaz.

> ### Çerçeve kararı (Törehan, 24/12/2026)
> **İlk sürüm Android ve iOS'ta birlikte çıkacakmış gibi geliştirilir. Hesap açma ve ödemeler en sonda, tek seferde yapılır; yayın ondan sonra gelir.**
> - **Aşama A:** hesap ve ödeme gerektirmeyen her şey. Şimdi.
> - **Aşama B:** hesap ve ödeme gerektirenler. En sonda.

**Ödemeden yayına en erken 4 hafta (Yol A) ya da 6 hafta (Yol B); gerçekçi süre 6–9 hafta.** Yol A'da bundan önce şirket ve D-U-N-S beklenir (§4).

## 1 · İlk sürümün kapsamı

| Özellik | Android | iPhone | Durum |
|---|---|---|---|
| Hikâye, Günlük ve Haftalık Kuyu, sıralama | Var | Var | Hazır |
| Canlı maç ve arkadaş odası | Var | Var | Web'de çalışıyor; pakette denenmedi |
| Google ile giriş | Var | Var | Web'de hazır; paket tarafı yazılmadı ([hazırlık](giris-paket.md)) |
| Apple ile giriş | Öneri: yok | **Zorunlu** | Yazılmadı |
| Aylık sezon + ücretli şerit | Var, satın alınır | Var, satın alınır | Tasarım bitti (pass kolu, `docs/istisare-13-pass-satin-alma.md`), kod yok; **fiyat açık** |
| Ödüllü reklam | Var | Var | Kod hazır, test kimlikleriyle; pakette denenmedi |
| Ranked'e altınla giriş | **Karar bekliyor** | aynı | Etkisi [metinler.md](metinler.md) §5'te |

## 2 · Aşama A: hesapsız yapılacaklar

### A1 · Derleme gerektirmez (bugün başlayabilir)

| ☐ | İş | Kim | Süre |
|---|---|---|---|
| ☐ | Paket engelleri, iki platform: yükleniyor durumu, ayar satırları, yazılar, iOS maddeleri ([ana-kol-istekleri.md](ana-kol-istekleri.md) §1–3, §10) | Claude (ana kol) | 1–2 oturum |
| ☐ | Giriş: ortak kod, Google ve Apple düğmesi, sahte eklentiyle test ([giris-paket.md](giris-paket.md)) | Claude | 1 oturum |
| ☐ | Apple belgesinin iptal ucu, sahte Apple yanıtıyla test | Claude | 1 oturum |
| ☐ | Abonelik: hak kuralları, sunucu, satın alma ekranları; sahte mağaza ve sahte eklentiyle test | Claude (pass kolu), metin onayı Törehan | 2–3 oturum |
| ☑ | Adı bildirme ve gizleme: v0.99.181'de herkese açık ([ad-bildirme.md](../ad-bildirme.md)); bildirimlere düzenli bakmak sürer | Stüdyo | sürekli |
| ☑ | "Yapay" işaretinin eksik yerleri ([§7](ana-kol-istekleri.md)) | Claude (ana kol) | kısa |
| ☐ | Yayın öncesi metin notları: "reklam takibi yok" cümlesi, "sayfayı yenile" uyarıları ([§11](ana-kol-istekleri.md)) | Claude (ana kol), onay Törehan | kısa |
| ☑ | Mağaza simgesi: üç taslak, seçim, üretim (v0.99.185) ([§8](ana-kol-istekleri.md)) | Claude (ana kol), seçim Törehan | 1 oturum |
| ☐ | Yeni görünüşün herkese açılması (`docs/takim-acma.md`) | Törehan | 25 dk |
| ☐ | Mağaza görselleri, Android ve iPhone boyutları, EN ve TR ([plan](ekran-goruntuleri.md)); pass görünen karede ücretli olduğu yazar | Claude, onay Törehan | 1 oturum; yeni görünüş ve simgeden sonra |
| ☐ | Mağaza metinleri, form ve yaş anketi yanıtlarının son hâli, iki mağaza ([metinler.md](metinler.md), [veri-guvenligi.md](veri-guvenligi.md)) | Claude, onay Törehan | giriş ve pass kodundan sonra |
| ☐ | `privacy.html`'in web'i ilgilendiren cümleleri (1–5); mağaza cümleleri hazır bekler | Claude, onay Törehan | kısa |
| ☐ | Kullanım Koşulları metni | Törehan karar verir | ⚠ |
| ☐ | Sunucuyu iki paket adresiyle dağıtma (ayar hazır) | Claude (ana oturum) | kısa, dal ana kola alınınca |
| ☐ | Firebase ve Google Cloud'da ücretsiz adımlar (§3'te "bugün" yazanlar) | Törehan, Claude tarif eder | 30 dk |
| ☐ | Kararlar: hesap yolu, fiyat, Ranked altını, ilk ülkeler ([§9](ana-kol-istekleri.md)) | Törehan, Mustafa | 1 oturum |
| ☐ | Mali müşavir görüşmesi, sorular [hesaplar.md](hesaplar.md)'de | Törehan, Mustafa | 1 hafta içinde |
| ☐ | Deneyici bulma: Yol B'de 18–20 kişi, Yol A'da 5–10 kişi; iPhone'lu birkaç kişi | Törehan, Mustafa | 1–2 hafta |

### A2 · Derleme gerektirir, yine hesapsız

| ☐ | İş | Nerede | Ön koşul | Süre |
|---|---|---|---|---|
| ☐ | Android Studio kurulumu | Bu bilgisayar | **Törehan "kur" der**; birkaç GB boş yer | 1–2 saat |
| ☐ | Eklentileri son sürüme alma, giriş ve satın alma eklentileri, `node tools/paket-denetle.js` | aynı | Kurulum | 1 oturum |
| ☐ | Hata ayıklama paketi, telefonda liste ([paket.md](paket.md) §2, §4); canlı maç ve test reklamı dahil | aynı | Yukarıdakiler | 2–3 gün |
| ☐ | Google girişi, hata ayıklama imzasıyla | aynı | Google Cloud'da Android istemcisi | 1–2 gün |
| ☐ | Android yedeğini açıp iki telefonda deneme ([paket.md](paket.md) §2) | aynı | Gizlilik cümlesi yayında | yarım gün |
| ☐ | Mac'in Xcode 27 kurabildiğine bakma ([Capacitor şartı](https://capacitorjs.com/docs/ios)) | Mustafa'nın Mac'i | — | 15 dk, **şimdi bakılmalı** |
| ☐ | `npx cap add ios`, `Info.plist`, gizlilik bildirimi, yalnız iPhone | Mac | Xcode 27 | 1 gün |
| ☐ | Simülatörde: güvenli alanlar, `capacitor://` kökeni, kayıt, ses, canlı maç, test reklamı | Mac | Yukarıdaki | 1–2 gün |
| ☐ | Gerçek iPhone'da oyun: his, titreşim, ses, performans | Mac + iPhone | Kendi Apple hesabı, ücretsiz | 1–2 gün |
| ☐ | Google girişi iPhone'da | Mac + iPhone | Google Cloud'da iOS istemcisi | 1 gün |
| ☐ | Abonelik ekranları, Xcode'un yerel mağazasıyla | Mac, simülatör | Pass kodu | 1–2 gün |

**Ücretsiz Apple hesabının sınırı:** uygulama telefonda 7 gün çalışır, sonra yeniden kurulur; en çok 3 cihaz ([Apple](https://developer.apple.com/help/account/basics/about-your-developer-account)).

**A bitti sayılır:** iki platformda da oyun, canlı maç, test reklamı ve Google girişi gerçek telefonda; Apple girişi ve satın alma sahte ortamda çalışıyor; metin, görsel ve form yanıtları onaylı; hesap yolu ve fiyat seçilmiş.

## 3 · Hesapsız sanılan ama yarım kalan işler

| İş | Hesapsız nereye kadar | Neyle taklit edilir | Mağaza hesabı ne zaman şart |
|---|---|---|---|
| **Google girişi, Android** | Sonuna kadar, hata ayıklama imzasıyla. Google Cloud istemcisi bugünkü ücretsiz projede açılır; Play hesabı gerekmez. Ama SHA-1 için JDK gerekir, o da Android Studio ile gelir ([kaynak](https://developers.google.com/android/guides/client-auth)) | Kurulumdan önce: sahte eklenti | Mağazanın kendi imzası için: üçüncü SHA-1 ancak Play Console'da görünür |
| **Google girişi, iPhone** | Sonuna kadar. İstemci yalnız Bundle ID ister, **bugün** açılabilir ([kaynak](https://developers.google.com/identity/sign-in/ios/start-integrating)) | Sahte eklenti | Gerekmez; yine de TestFlight'ta bir kez bakılır |
| **Firebase'e uygulama ekleme** | Android ve iOS uygulaması yalnız paket adıyla eklenir, ücretsiz, **bugün** | — | Gerekmez |
| **Apple girişi** | Kod, düğme, sunucu ucu ve testler. **Gerçek giriş denenemez:** yetki yalnız ücretli üyelikte ([tablo](https://developer.apple.com/help/account/reference/supported-capabilities-ios/)) | Sahte eklenti; kendi ürettiğimiz imzalı örnek belge; sahte Apple sunucusu | Uygulama kimliği, anahtar, ekip numarası, Firebase'de Apple sağlayıcısı |
| **Abonelik, iPhone** | Fiyatlı ekran, alma, yenileme, iptal ve geri yükleme: Xcode'daki yerel yapılandırma dosyasıyla, App Store Connect olmadan ([kaynak](https://developer.apple.com/documentation/xcode/setting-up-storekit-testing-in-xcode)) | O dosya. Sunucu tarafı sahte Apple yanıtıyla; yerel alımı gerçek Apple sunucusu tanımaz | Deneme ortamı için üyelik + ücretli uygulama sözleşmesi |
| **Abonelik, Android** | Ekran ve sunucu kodu. Google'ın yerel mağaza dosyasını bulamadık; satın alma penceresi açılmaz | Sahte eklenti, sahte Google yanıtı | Play hesabı, ürün ve lisans deneyicisi. Sonrası mağazaya yüklemeden, elle kurulan paketle denenebilir ([kaynak](https://developer.android.com/google/play/billing/test)) |
| **Ürün kimlikleri** | Ad koda yazılır: `season_pass` ve `hoook_season_pass_monthly` (pass kolu). Konsolda açılınca **değişmez**, onun için A'da kesinleşir | Aynı kimlikler sahte ortamda | Ürünü açmak için |
| **Reklam** | Google'ın test kimlikleriyle gösterim, ödül, kapatma | Test reklamı | Gerçek kimlik ve **rıza formu**: form AdMob panelinde kurulur ([kaynak](https://developers.google.com/admob/ios/privacy)). ⚠ Test kimliğiyle reklam izni gelmeyebilir ([reklam.md](reklam.md) §7) |
| **Uygulama bağlantısı** (`?oda=`) | Kod ve dosya şablonları; Android'de hata ayıklama imzasıyla denenebilir, kök adres ister | `hoook://` şemasıyla iki platformda | iPhone'da üyelik (yetki tablosunda ücretli), Android'de mağaza imzası |
| **İmza anahtarı** | Yükleme anahtarı hesapsız üretilir (JDK ile) | — | Mağazanın imza anahtarı Play'de doğar |

**Sonuç:** A sonunda gerçek ortamda hiç denenmemiş iki parça kalır: **Apple girişi** ve **gerçek mağazadan satın alma.** B'deki gecikmenin en olası kaynağı bunlardır; takvimde ikisi için 1–2 hafta ayrıldı.

## 4 · Aşama B: hesap, ödeme, yayın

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
- **"En sonda, tek seferde"nin bedeli:** hesap türü, Apple yetkisi ve sözleşme sorunları en son haftalarda görülür. Kararı değiştirmeden azaltmanın yolu, ücretsiz olan üç işi A'da yapmak: mali müşavir görüşmesi, hesap yolunun seçimi, Yol A'da şirket ve D-U-N-S.

### B'nin iş listesi

| ☐ | İş | Kim | Ücret |
|---|---|---|---|
| ☐ | Yol A: şirket, alan adı, site, şirket e-postası, D-U-N-S | Törehan, Mustafa | Şirket gideri ayrıca; alan adı ~10,5 $ (~540 TL) / yıl |
| ☐ | Play Console | Hesap sahibi | **25 $ (~1.285 TL)**, bir kez |
| ☐ | Apple Developer | Hesap sahibi | **99 $ (~5.095 TL) / yıl** |
| ☐ | Play ödeme profili, banka, %15 kademesi; Apple sözleşmesi, vergi, banka, küçük işletme programı ([satin-alma.md](satin-alma.md)) | Hesap sahibi | — |
| ☐ | AdMob: iki uygulama kaydı; rıza mesajı **"Everywhere"**, iOS IDFA mesajı **kurulmaz**; gerçek kimlikler | Törehan + Claude | — |
| ☐ | İmza anahtarı; depo dışında iki yerde yedek | Törehan | — |
| ☐ | Mağaza imzasının SHA-1'i Google Cloud'a; Apple uygulama kimliği, giriş anahtarı, Firebase'de Apple; Worker gizli değerleri ([giris-paket.md](giris-paket.md)) | Törehan, Claude tarif eder | — |
| ☐ | Abonelik ürünleri ve fiyat, iki mağaza; sunucunun mağaza anahtarları | Törehan, Claude tarif eder | — |
| ☐ | Alan kökü: `assetlinks.json`, `apple-app-site-association`, `app-ads.txt` | Törehan açar, Claude doldurur | — |
| ☐ | Mağaza sayfaları, yaş anketi ve gizlilik formları, iki mağaza | Törehan | — |
| ☐ | Gizlilik sayfasının mağaza hâlini yayınlama, paketten **önce** | Claude, onay Törehan | — |
| ☐ | İç deneme ve TestFlight: giriş, satın alma, iptal, iade, reklam, canlı maç | Törehan, Mustafa | — |
| ☐ | Kapalı deneme ([plan](kapali-deneme-magaza.md)); Yol A'da isteğe bağlı 1 hafta | Törehan | — |
| ☐ | **Tek seferlik sıfırlama** (aşağıda) | Claude, Törehan'ın açık onayıyla | — |
| ☐ | Takvim çapası: çıkış haftasının pazartesisi (`TAKVIM_HAFTA1`) | Claude | — |
| ☐ | Yayın, iki mağazada aynı gün; tercihen ayın ilk haftası | Törehan, Mustafa | — |
| ☐ | Yalnız kota gerekirse: Cloudflare Workers Paid | Törehan | 5 $ (~257 TL) / ay |

**Toplam mağaza ücreti:** 124 $ (~6.380 TL), iki platform birlikte çıktığı için baştan. Yol A'da alan adı ve şirket giderleri ayrıca.
**Neden ayın ilk haftası:** pass ayın birinden sayılıyor; ay sonunda çıkan oyunda pass alan oyuncu birkaç günlük sezon almış olur.

## Tek seferlik sıfırlama (şimdi YAPILMAZ)

- Ne için: deneme sırasında biriken sıralama, istatistik ve deneme kayıtları gerçek oyuncunun tablosuna karışmasın.
- **Silmeden önce** veritabanının yedeği alınır, tablo tablo sayı yazılır, Törehan listeyi onaylar. Geri alınamaz.
- Aday tablolar: `skorlar`, `gonderim`, `olay_sayac`, `olay_oyuncu`, `olay_grup`, `golge_sayac`, `tirman_rank`, `tirman_cift`.
- **Dokunulmaz, ayrıca sorulur:** `kayit`, `kayit_yedek`, `hesap_bagli`, `tirman_sayac`, `tirman_odul`. Bunlar gerçek oyuncunun ilerlemesi ve kazandığı ödüldür.
- Web oyuncularının telefonundaki kayıt bundan etkilenmez.

**Cloudflare hesabı:** sunucu v0.99.90'dan beri stüdyo hesabında. Kalan iş, eski hesapta çalışan bir kopya kalıp kalmadığına bakmak (Törehan) ve Mustafa'ya yedek erişim vermek (ortak karar).

## Kararlar

**Verildi (Törehan, 24/12/2026)**

| Karar | Sonuç |
|---|---|
| İlk sürümün platformları | Android ve iOS **birlikte**; hesap ve ödemeler en sonda, yayın ondan sonra |
| Hesaplar kimin adına | Funday Morning |
| Google ve Apple girişi | İlk sürümde var |
| Canlı maç | İlk sürümde açık |
| Sezon ve ücretli şerit | İlk sürümde açık, **gerçek parayla** satılır (teyit edildi) |
| Ücretsiz deneme, ilk ay indirimi | Yok |
| Ücretli şeritteki rastgele kutu | Sabit ödül olur (pass kolu uyguluyor) |
| Şubat ve Mart 2027 sezonları | Demirhane (The Forge), Kristal Bahçe (Crystal Garden) |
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

**Bekliyor**

| # | Karar | Öneri |
|---|---|---|
| 1 | Yol A (önce şirket) ya da Yol B (kişisel, sonra aktar) | A; şirket aylarca kurulamayacaksa B |
| 2 | Pass'in fiyatı | Törehan + Mustafa; mağaza payı hesabı [satin-alma.md](satin-alma.md)'de |
| 3 | **Ranked'e altınla giriş** (Törehan, Mustafa ile konuşacak) | Mağaza açısından kalkması; kalırsa ücretli şerit altın vermesin |
| 4 | Android'de Apple girişi | İlk sürümde yok |
| 5 | Kullanım Koşulları metni | ⚠ Apple'ın standart metni ya da hukuki görüşle kendi metnimiz |
| 6 | Gizlilik metninin yeni cümleleri | Törehan'ın onayında: [ana-kol-istekleri.md](ana-kol-istekleri.md) §5 (1–9) ve [reklam metni](gizlilik-reklamli-taslak.md) §7–12 |
| 7 | İlk ülkelerin listesi | Aday sıra [ana-kol-istekleri.md](ana-kol-istekleri.md) §9'da: öneri Türkiye + Yeni Zelanda + Kanada |
