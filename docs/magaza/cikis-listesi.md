# Çıkış listesi

> 24/12/2026. Sıra yukarıdan aşağıya. Kur ~51,45 TL; ödeme günü değişir. Süreler bizim tahminimiz, kaynağı yazılı olanlar hariç. Hesap açma ve ödeme Törehan ile Mustafa'nın ortak kararıdır; Claude hesap açmaz, ödeme yapmaz.

## 1 · Şimdi yapılabilir (hesap ve kurulum gerekmez)

| ☐ | İş | Kim | Ön koşul | Süre | Ücret |
|---|---|---|---|---|---|
| ☐ | Açık kararlar (en altta) | Törehan, Mustafa | — | 1 oturum | — |
| ☐ | Paket engelleri: yükleniyor durumu, ayar satırları, yazılar ([ana-kol-istekleri.md](ana-kol-istekleri.md)); köken ve kayıt kopyası hazır | Claude (ana kol) | — | 1 oturum | — |
| ☐ | Yeni görünüşün herkese açılması | Törehan | Telefon denemesi (`docs/takim-acma.md`) | 25 dk | — |
| ☐ | 18–20 deneyici bulmak | Törehan, Mustafa | Kişisel hesap seçilirse | 1–2 hafta | — |

## 2 · Hesaplar

| ☐ | İş | Kim | Ön koşul | Süre | Ücret |
|---|---|---|---|---|---|
| ☐ | Hesap türü: kişisel ya da kuruluş | Törehan, Mustafa | [hesaplar.md](hesaplar.md) §0 | — | Kuruluş için şirket gideri ayrıca |
| ☐ | Play Console | seçilen kişi | Kimlik, kart, Android telefon | birkaç gün doğrulama | **25 $ (~1.285 TL)**, bir kez |
| ☐ | AdMob | geliri alacak kişi | Hesap türü kararı | 1 gün | — |
| ☐ | Alan adı (isteğe bağlı) | Törehan, Mustafa | Bağlantı kararı | 1 saat | ~10,5 $ (~540 TL) / yıl |
| ☐ | Cloudflare Workers Paid (isteğe bağlı; sunucuda ağır denetim ya da kota gerekirse) | Törehan | — | 10 dk | 5 $ (~257 TL) / ay |
| ☐ | Apple Developer | seçilen kişi | iOS'a sıra gelince | 1 gün–birkaç hafta | **99 $ (~5.095 TL) / yıl** |

## 3 · Paket

| ☐ | İş | Kim | Ön koşul | Süre | Ücret |
|---|---|---|---|---|---|
| ☐ | Android Studio kurulumu | Törehan + Claude | Törehan "kur" der; birkaç GB boş yer | 1–2 saat | — |
| ☐ | Eklentileri son sürüme alma, `node tools/paket-denetle.js` | Claude | Kurulum | kısa | — |
| ☐ | Sunucuyu iki paket adresiyle dağıtma (ayar hazır) | Claude (ana oturum) | Dal ana kola alınınca | kısa | — |
| ☐ | Tarayıcı API anahtarının kısıtına bakma; gerekiyorsa pakete ayrı anahtar | Törehan (Google Cloud) | — | 15 dk | — |
| ☐ | İlk deneme paketi ve telefonda liste ([paket.md](paket.md) §2, §4) | Törehan + Claude | Yukarıdakiler | 1–2 gün | — |
| ☐ | İmza anahtarı; depo dışında iki yerde yedek | Törehan | Play hesabı | 30 dk | — |
| ☐ | Kök depo `Thorehan/thorehan.github.io`: `assetlinks.json`, `app-ads.txt` | Törehan açar, Claude doldurur | İmza parmak izi, AdMob satırı | 1 saat | — |
| ☐ | AdMob uygulama kaydı, rıza mesajı, gerçek reklam kimlikleri | Törehan + Claude | AdMob | 1 saat + doğrulama | — |

## 4 · Mağaza sayfası

| ☐ | İş | Kim | Ön koşul | Süre | Ücret |
|---|---|---|---|---|---|
| ☐ | Görselleri çekme, EN ve TR ([plan](ekran-goruntuleri.md)) | Claude, onay Törehan | Yeni görünüş açık | 1 oturum | — |
| ☐ | Metinleri ve yaş anketini girme ([metinler.md](metinler.md)) | Törehan | Play hesabı | 1 saat | — |
| ☐ | Veri güvenliği formu ([yanıtlar](veri-guvenligi.md)) | Törehan | aynı | 1 saat | — |
| ☐ | Gizlilik sayfasının reklamlı hâlini yayınlama | Claude, onay Törehan | Reklamlı paketten **önce** | kısa | — |

## 5 · Deneme ve çıkış

| ☐ | İş | Kim | Ön koşul | Süre | Ücret |
|---|---|---|---|---|---|
| ☐ | İç deneme | Törehan, Mustafa | İmzalı paket | ~1 hafta | — |
| ☐ | Kapalı deneme ([plan](kapali-deneme-magaza.md)) | Törehan | Kişisel hesap | en az **14 gün** ([Google](https://support.google.com/googleplay/android-developer/answer/14151465)) | — |
| ☐ | Üretim başvurusu | Törehan | 12 kişi × 14 gün | genelde ≤ 7 gün (aynı kaynak) | — |
| ☐ | **Tek seferlik sıfırlama** (aşağıda) | Claude, Törehan'ın açık onayıyla | Çıkıştan hemen önce | kısa | — |
| ☐ | Takvim çapası: çıkış haftasının pazartesisi (`TAKVIM_HAFTA1`) | Claude | Tarih belli | kısa | — |
| ☐ | Çıkış, kademeli | Törehan, Mustafa | Hepsi | — | — |

**İlk çıkışın zorunlu gideri: 25 $ (~1.285 TL).** iOS ile 124 $ (~6.380 TL).

## 6 · iOS (Android'i bekletmez)

| ☐ | İş | Kim | Ön koşul |
|---|---|---|---|
| ☐ | Xcode 27+, `npx cap add ios`, izin ve gizlilik dosyaları | Mustafa + Claude | Mac, Apple hesabı |
| ☐ | Google girişi açıksa Apple ile giriş ([giris-paket.md](giris-paket.md)) | Claude | Apple hesabı |
| ☐ | TestFlight, App Store görselleri ve gizlilik etiketi | Mustafa, Törehan | Yukarıdakiler |

## Tek seferlik sıfırlama (şimdi YAPILMAZ)

- Ne için: deneme sırasında biriken sıralama, istatistik ve deneme kayıtları gerçek oyuncunun tablosuna karışmasın.
- **Silmeden önce** veritabanının yedeği alınır, tablo tablo sayı yazılır, Törehan listeyi onaylar. Geri alınamaz.
- Aday tablolar: `skorlar`, `gonderim`, `olay_sayac`, `olay_oyuncu`, `olay_grup`, `golge_sayac`, `tirman_rank`, `tirman_cift`.
- **Dokunulmaz, ayrıca sorulur:** `kayit`, `kayit_yedek`, `hesap_bagli`, `tirman_sayac`, `tirman_odul`. Bunlar gerçek oyuncunun ilerlemesi ve kazandığı ödüldür.
- Web oyuncularının telefonundaki kayıt bundan etkilenmez.

**Cloudflare hesabı:** sunucu v0.99.90'dan beri stüdyo hesabında. Kalan iş, eski hesapta çalışan bir kopya kalıp kalmadığına bakmak (Törehan) ve Mustafa'ya yedek erişim vermek (ortak karar).

## Bekleyen kararlar

| # | Karar | Öneri |
|---|---|---|
| 1 | Hesap türü ve kimin adına | Şirket yoksa kişisel; adres ve yasal adın herkese açık olacağı bilinerek |
| 2 | İlk sürümde Google girişi | Kapalı, ilk güncellemede açık |
| 3 | İlk sürümde canlı maç | Açık: web'de zaten herkeste, sıkışınca bot giriyor |
| 4 | İlk sürümde sezon | Açık, ama "Mağaza sürümünde" yazan kilitli ücretli şerit gizli |
| 5 | Ranked'e altınla giriş | İlk sürümde altınsız; kumar benzetimi sorusunu kapatır |
| 6 | Bağlantı ve `app-ads.txt` yolu | Kök depo (ücretsiz) + `hoook://`; doğrulanmazsa alan adı |
| 7 | Android yedeği | Cihazda denenip gizlilik metnine cümle eklenerek açılsın |
| 8 | Sıralamadaki adı bildirme ve gizleme | İlk sürümden önce küçük bir çözüm |
| 9 | Reklam: içerik tavanı ve kişiselleştirme | PG; ilk sürümde herkese kişiselleştirilmemiş |
| 10 | Rıza mesajının bölgesi | Her yerde |
| 11 | İlk ülkeler | Türkiye ve birkaç ülke; ABD ve Brezilya yaş yasalarına bakıldıktan sonra |
| 12 | Yapay rakipler | Kalsın, "yapay" işareti görünür olsun |
| 13 | Mağaza simgesi yeni aileye uysun mu | Evet, görsel çekiminden önce |
| 14 | iPad | İlk sürüm yalnız iPhone |
| 15 | Alt başlık ve kısa açıklama tonu | "Swing to the Light" / "Işığa Savrul" |
