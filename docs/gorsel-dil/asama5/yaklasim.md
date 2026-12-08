# Görsel dil Aşama 5 · Yarışma, Profil, Pass, Kapışma, harita: yaklaşım ve karar noktaları

Görev 23 B · 09/12/2026 · sürüm v0.99.85. **Yalnız belge ve taslak.** Oyun kodu (`js/`, `css/`, `index.html`) değişmedi; yayındaki görünüş aynı, sürüm numarası artmadı. Uygulama, karar sorularına (§7, 7 soru) yanıt gelince başlar (CLAUDE.md §4).

- Canlı taslak: `docs/gorsel-dil/asama5/pano6.html`. İngilizce için `?dil=en`, kısa ekran için `?boy=360`, tek telefon için `?tek=k4b-vs` gibi.
  - Çıra `js/karakter.js` ile çizilir. Oyunun `korCiz`'i `tur3/sahne3.js` ile canlı okunur.
  - İkonlar `js/ikon.js`'ten gelir: E, D ve rank rozeti `KuyuIkon.rozet`.
  - Taslak oyuna bağlı değil, kayda dokunmaz, ağdan istek atmaz.
- Bugünkü durum, gerçek oyundan (v0.99.85, 390×844 TR, `?canli=0&olcum_gonder=0`; sunucu kapalı olduğu için Sıralama "ulaşılamadı" durumunda):
  - `bugun-yarisma-profil-390.jpg`: Sıralama (Haftalık, Günlük), Profil (üst, Rekorlar, rekor duvarı).
  - `bugun-bugun-pass-ayar-390.jpg`: Bugün/Görevler, Pass (üst, satırlar), Ayarlar.
  - `bugun-kapisma-1-390.jpg`: Kapışma penceresi, mod seçimi, rakip aranıyor, çark, VS kartı.
  - `bugun-kapisma-2-390.jpg`: maç içi (Yarış, harita şeridi), "Maçtan çık?", Ranked sonuç, Sıradan sonuç (Rövanş).
  - `bugun-harita-390.jpg`: ana ekran, Hikâye haritası, bölüm sayfası.
- Taslaklar (390 px; tam çözünürlük 780×1688):
  - `karar1-yarisma-390.jpg` (A, B)
  - `karar2-profil-390.jpg` (A, B)
  - `karar3-pass-390.jpg` (A, B)
  - `karar4-perde-390.jpg` (A aranıyor, A VS, B aranıyor, B VS)
  - `karar5-gecis-390.jpg` (ortak ilk kare, A 0,4 sn, A 0,9 sn, B 0,4 sn, B 0,9 sn)
  - `karar6-sonuc-390.jpg` (A, B)
  - `karar7-harita-390.jpg` (A, B, bölüm sayfası)
  - `en-390.jpg` (İngilizce) ve `kisa-360.jpg` (360×640): her biri altı önerilen ekran.
- Denetim (pano, betikle; 390 TR, 390 EN, 360×640 TR):
  - 44 px altı düğme yok, çerçeve dışına taşma yok, kesik yazı yok.
  - İki istisna var. Geçişin ara karelerinde (`k5a-2`, `k5b-2`) içerik bilerek ekran dışına kayar. 360'ta Profil B'nin alt kısmı sayfa kaydırmasına düşer.
  - Ağ isteği yalnız yerel.

## 1 · Kapsam ve kalıcı kurallar

**Kapsam** (plan.md Aşama 5 ve Görev 23 brief'i):

1. Yarışma sekmesi: Günlük, Haftalık, lig, sıralama, haklar, Kapışma girişi.
2. Profil: rekor duvarı, istatistik, ayarlar, ad, dil.
3. Pass: iki şerit, ödül alma.
4. Kapışma akışı:
   - mod seçimi ve çark;
   - rakip aranıyor;
   - VS;
   - oyun içi rakip göstergeleri ve çıkış panosu;
   - sonuç kartı ve rank.
5. Hikâye haritası ve bölüm sayfası (harita işaretleri `HR_IK` dahil).
6. Kapışma'daki sağ harita şeridi (`#kapRay`): yalnız gerekiyorsa. v0.99.71 okunaklılık kararı korunur.
7. OYNA → VS geçişi. Karar "kamera yukarı kayar" ailesinden; VS paneli OYNA'nın sağında kalır.
8. Kalan pencereler: Bugün/Görevler, günlük giriş, Ayarlar, İstatistik, video, altın, seçim kartları; hata, boş ve yükleniyor durumları.
9. Kalan satır içi SVG ve CSS çizimli ikonların `js/ikon.js`'e taşınması (plan.md "bitti sayılır" ölçütü).

**Kapsam dışı (bu aşamada yok):**
- Türkiye bayrağı ve etkinlik süsleri.
- Para gerektiren hiçbir şey.
- Pass düğme metinleri. "Sezon kartı", "Ocak'ta", "AL", "Mağaza sürümünde", "Tamam", "Al", "Ödülü al", "Kapat" aynen kalır; satın alma yok kararı duruyor, APK aşamasına park edildi.

**Kalıcı kurallar (her parçada):**
- 44 px dokunma alanı, güvenli alanlar (`env(safe-area-inset-*)`).
- Android geri tuşu bugünkü sırayla çalışır (§2.11). Yeni katman eklenmez; var olan katmanların görünüşü değişir.
- Dört boy (360×640, 375×667, 390×844, 430×932), TR + EN. Kesik yazı yok (`ucnokta` denetimi), taşma yok.
- Hareket azaltmada geçişler anlık; salınım yok.
- Büyüme ve zoom yok; kayma, solma, salınım var.
- Dokunmatikte hover yok (`hover-test`): hover stilleri yalnız `@media (hover: hover)` altında.
- Rank rozetleri kodla çizilmeye devam eder (`KuyuIkon.rozet`). Yalnız kontur rengi `--g-ik-kontur` ile uyumlanır, şekil ve renkler aynı kalır.

**Canlı Kapışma ve sunucu sınırı (değişmez):**
- Worker protokol 3, `sunucu/` ve `js/arkadas.js`'in mesaj mantığı değişmez. Aşama 5 yalnız görünüştür.
- Protokolden gelen ve görünüşü değişecek parçalar yalnız görüntülenir: eşleşme/basla, rakip konumu `k`, `sonuc`, kopuk/geri, rövanş/odaya/ayrıldı, oda durumu.
- Yerel kalanlar: çark, yapay rakip, rank, altın, görev, sezon.
- Mantığın okuduğu kimlikler korunur: `agRovans`, `yenidenBtn`, `kapOdayaBtn`, `menuDonBtn`, `.ag-*`. Uygulama sırasında bunlardan birinin değişmesi gerekirse iş durur ve Fable'a yazılır.
- Bu belgedeki hiçbir öneri protokole dokunmuyor.

## 2 · Bugünkü durum dökümü (işlevler)

Her tabloda "Aşama 5'te" sütunu işlevin ne olacağını söyler. **Hiçbir işlev kalkmıyor.** Yalnız yeri ya da görünüşü değişiyor.

### 2.1 Yarışma sekmesi (`#ekYarisma`; `screens.js` → `tablo*`, `sr*`, `kapSerit`)

Bugün sekmenin adı alt çubukta "Yarışma", sayfanın başlığı "Sıralama" (asılı tabela). Günlük ve Haftalık'a giriş bu sayfada değil, ana ekrandaki yan madalyonlarda (`#yanGunluk`, `#yanHaftalik`).

| İşlev | Bugün | Aşama 5'te |
|---|---|---|
| Kapışma girişi | Kırmızı şerit `#kapSerit`: Sıradan → `kapAc('mod')`, Ranked → `kapRanked`; altta rank çubuğu `#kapSeritAlt` | Karar 1: A'da panel kartı, VS rozeti + iki düğme; B'de üçlü mod kartlarının üçüncüsü |
| Haftalık / Günlük seçimi | İki eğik sekme `#tabloHaftalik`, `#tabloGunluk` | Segment denetimi (krem seçili, 44 px); aynı işlev |
| Lig kartı (Haftalık) | Mor kart: kalkan SVG, lig adı, çubuk, lig ödülü, "pazartesi" | Panel kartı, E `haftalik` 48 ya da rozet; satır içi kalkan SVG `ikon.js`'e |
| Günün kartı (Günlük) | Mavi kart: takvim SVG, en iyi, yıldızlar, kural, "Deneme k/t" | Panel kartı; yıldızlar E/D `yildiz`; hak sayısı hap |
| Podyum (ilk 3) | Asılı podyum (`KANCA_SVG`) | Kendi kararım: liste satırı + 1–3 madalya rozeti (altın, gümüş, bronz daire); askı kalkar |
| Sıralama listesi | `#tabloListe`: sıra, ad, sen, yapay, metre, puan | `.sat` satırları 48 px; "sen" ve "yapay" çipleri kalır |
| Kendi satırın | `#srBen`, listenin altında yapışık | Aynı: alt çubuğun üstünde yapışık, kor kontur |
| Yapay rakipler | `yapayRakip`: Haftalık'ta 20'ye tamamlar, "yapay" işaretli | Aynı kural, yalnız çip görünüşü |
| Yenile | `#tabloYenile`, satır içi SVG | 44 px yuvarlak düğme, D `bastan` |
| Durumlar | Yükleniyor, boş, kapalı, hata ("Yeniden dene") | §3'teki ortak durum kalıbı |
| Bilgi notu | `#tabloBilgi`, krem kâğıt + bant | Panel kartı içinde 15 px gövde, bant kalkar |
| Hak bitti | `#hakKatman`: video ile +1, Hikâye'ye devam | Panel kartı; işlev ve video kuralları aynı (§2.7) |
| Kademeli açılış | ACILIS: yarışma 10. bölümde; Ranked 36. bölümde | Aynı. Kilitli kart kilit rozetiyle görünür |

### 2.2 Kapışma penceresi (`#kapKatman`; `game.js` → `kapAc`, `kapSec`, `kapMod`, `kapArk`, `kapKod`, `kapEksikG`)

| İşlev | Bugün | Aşama 5'te |
|---|---|---|
| Tür seçimi | Asılı yeşil Sıradan, kırmızı Ranked (rozet + ilerleme + 10 altın), mor Arkadaşla (sunucu hazırsa) | Alttan açılan panel; üç satır kartı E ikonla (Sıradan `oyna`, Ranked rozet, Arkadaşla yeni E `arkadas`); renk yalnız ince sol şeritte |
| Sezon ve altın bilgisi | Pencerenin altında üç satır | Tek etiket satırı + altın hapı |
| Mod seçimi | Asılı üç kart: Yarış, 30 Saniye, Sudan Kaç; "‹ Geri" | Üç satır kartı, E 32 ikon, D `geri` 44 px düğme |
| Oda kur / koda katıl | `kapArk`, `kapKod` (dört kutu) | Panel; dört kutu 48 px; işlev aynı |
| Altın yetmiyor | `kapEksikG`, üç yön | Panel kartı; üç düğme birincil/ikincil/üçüncül |

### 2.3 Profil (`#ekProfil`; `screens.js` → `profilCiz`)

| İşlev | Bugün | Aşama 5'te |
|---|---|---|
| Işık seviyesi | Sağ üst hap "Işık 10/20" | Aynı hap |
| Çıra | İki ipli pano, canvas Çıra | Karar 2 |
| Avatar, çerçeve, ad, hesap | Turuncu avatar, ad, "Misafir · ilerleme bu cihazda" | Kimlik kartı (karar 2) |
| Ad değiştirme | Kalem → Ayarlar'daki ad formu | Aynı; 44 px yuvarlak düğme (D `ayarlar` ya da kalem) |
| Lig ve seri rozetleri | Gri haplar | Hap; rank rozeti eklenir (bugün aşağıdaki Kapışma kartında) |
| Üçlü sayılar | Mavi, sarı, yeşil renkli kutular | Üç `.sayi` kutusu, tek panel rengi, Baloo 24 sayı |
| Kuyunun ışığı | Kart, sarı çubuk, uzun açıklama | Panel kartı, kor çubuk, açıklama tek satır + "?" ile tam metin |
| Kapışma kartı (rank) | Kırmızı kart | Panel kartı, rozet 44, çubuk; kırmızı yalnız VS rozetinde |
| Rekorlar | Turuncu büyük hız kartı + dört kutu | `.sayi` ızgarası; en yüksek hız en üstte, aynı veriler |
| Günlük Kuyu istatistiği | Dört kutu | Aynı veri, `.sayi` ızgarası |
| Rekor duvarı | 28 hücre + son 8 hafta + açıklama kâğıdı | 7×4 hücre, yıldız sayısı renk tonuyla (0 boş, 1–2 mor, 3 kor), bugün kor halkalı; son 8 hafta altta; kâğıt yerine panel |
| Çıra'nın yolu, Eski rekorlar | `details` açılır kartları | Aynı açılır kartlar, panel dili, D ok |

### 2.4 Pass (`#ekPass`; `screens.js` → `passCiz`, `passAl`, `passKilitAc`)

| İşlev | Bugün | Aşama 5'te |
|---|---|---|
| Geri | `passGeri` → Bugün | Başlıkta 44 px D `geri` |
| Sezon başlığı | Yay halkası SVG, `KAR_SVG`, ad, kalan gün | E `pass` 48 + ad + kalan gün etiketi |
| PP çubuğu | Sarı çubuk, sayı | Kor çubuk, "33 / 150 PP · 3. basamak" |
| PP kaynakları | Liste | Haplar (Görev +30, Yeni bölüm +6 …), aynı değerler |
| İki sütun | "Ücretsiz" / "Sezon kartı · Ocak'ta" | Karar 3; metinler aynen |
| 30 basamak | `.ps-satir`: sol ücretsiz ödül, ortada no, sağda kilitli ücretli | Karar 3 |
| Al / alındı / çoklu al | Kor "AL" etiketi, alındı soluk, toast | Aynı durumlar; "AL" metni aynen |
| Kilitli kart | `passKilitAc`: "Mağaza sürümünde" (pasif) + "Tamam" | Panel kartı; metinler ve pasif düğme aynen |
| Diğer pass yüzeyleri | Ana ekran pass şeridi, `passAn` etiketi, Bugün sezon satırı, sezon sonu kartı | Ana ekran Aşama 2'de yapıldı, dokunulmaz; Bugün satırı ve sezon sonu kartı panel diline geçer |

### 2.5 Bugün / Görevler ve günlük giriş (`#ekGorevler`, `#girisKatman`)

| İşlev | Bugün | Aşama 5'te |
|---|---|---|
| Bugün listesi | `bugunListe`: giriş satırı, sezon satırı, 3 görev (Al / video), başarımlar (`ROZET` SVG) | Market'teki sayfa iskeleti; görev satırları `.sat`, ilerleme çubuğu kor; başarım rozetleri E (kendi kararım) |
| Günlük giriş | 7 günlük takvim, 7. gün CSS çizimli kutu, eğik etiketler; "Al +N", "Kutuyu aç", "Video izle", "Sonra" | Panel kartı; 7 gün ızgarası, 7. gün E `hediye` 48; eğiklik kalkar; düğme metinleri aynen |

### 2.6 Ayarlar ve İstatistik (`#ekAyarlar`, `#ekIstat`)

Ayarlar zaten `.ayar-satir.g-kart` ile yeni dilde (Aşama 1).

| İşlev | Bugün | Aşama 5'te |
|---|---|---|
| Ses ve titreşim; Oyun (Dil, Büyük yazı, Hayalet, Tam ekran) | Yeni dil | Yalnız sayfa başlığı Market iskeletine; dil seçimi aynı |
| Oyuncu: ad formu, hak/bedel → `#secimKatman`, Hesap, Anonim istatistik, Yedek | Yeni dil | `#secimKatman` panel kartına |
| Diğer: İstatistikler, tanıtım, gizlilik | Yeni dil; `›` metin oku | `›` yerine D ok (kendi kararım) |
| İstatistik sayfası | Eski kartlar | `.sayi` ızgarası, aynı veriler |

### 2.7 Video, altın, seçim kartları, durumlar

| İşlev | Bugün | Aşama 5'te |
|---|---|---|
| Video kartı `#videoKatman` | e3 / g-dugme (yeni); `videoYok` hatası | Dokunulmaz; yalnız `.video-kanca` CSS çizimi kalkar |
| Altın kartı `#altinKatman` ("Ranked açıldı" vb.) | Asılı kart | Panel kartı, E `altin` 48 |
| Hak bitti `#hakKatman` | Asılı pano, `.hak-video i` CSS çizimi | Panel kartı, E `video` |
| Sezon sonu `#sezonKatman` | Asılı kart | Panel kartı, rozet 48 |
| Hata/boş/yükleniyor | Her ekranda ayrı (kanca çizimi + cümle + kor düğme) | §3 ortak kalıp |
| Toast'lar | Koyu hap | Aynı; kontur `--g-k` |
| Arkadaş odası durumları (`arkadas.js`: "İnternet yok", "Bağlantı koptu" …) | Metin + düğme | Ortak durum kalıbı; metinler ve sıra aynı |

### 2.8 Kapışma akışı (`game.js` → `startKapisma`, `kapPerde`, `kapHud`, `kapCik`, `kapSonuc`, `kapAgSonuc`)

Faz sırası: hazir → ara → cark (yalnız Ranked) → kart → sayim → mac. Perde sınıfı `kap-perde faz-<faz>`.

| Faz / parça | Bugün | Aşama 5'te |
|---|---|---|
| ara | Canvas Çıra ipte, krem tabela "Rakip aranıyor", sayaç, Vazgeç; yapay rakip yedeği `botBul`; canlı Sıradan ARA_MS 15 sn | Karar 4 |
| cark | Canvas 240 px çark, 2/3 dilim; Gold ve üstünde 3 | Çark aynı canvas; yalnız dilim konturu `#1a0f2e`, etiket Baloo; "Çark dönüyor" tabelası panel hapına |
| kart (VS) | Turuncu "Sen" kartı ve mor rakip kartı (96 canvas), rozet, VS dairesi, mod kuralı (yeşil), görev etiketi, pot "10+10 → 17" | Karar 4 |
| sayim | 3 · 2 · 1 | Aynı; Baloo 40, gölge yok |
| Perde kalkışı | translateY(-100%) 0,3 sn | Aynı (kayma) |
| Maç HUD'u `kapHud` | `#puan`, rozetler, `hudHedef` rakip satırı, `kg-mini` görev, bağlantı ikonları | Aşama 4'ün hap dili zaten geçti; bağlantı ikonu `AG_KOPUK_IK` ve süre `SURE_IK` `ikon.js`'e |
| Rakip gölgesi | `drawRakip`, canvas, kenar oku ±m | Dokunulmaz (oyun içi çizim; kare süresi) |
| Sağ harita şeridi `#kapRay` | Su, sen (turuncu daire), rakip (45° kare), bitiş bayrağı, fark | Kendi kararım: yalnız belirteçler (kontur `#1a0f2e`, bayrak SVG `ikon.js`'e); boy, yer, sadelik v0.99.71'deki gibi |
| Maçtan çık | "Maçtan çık?" pano, "Maça dön" / "Çık" | Panel kartı; metinler aynı |
| Sonuç (yapay rakip) `kapSonuc` | Kazandın/Kaybettin/Berabere, iki satır, altın, `kapRankHtml` (rozet, çubuk, ±puan, görev, sezon notu, atlama anı, Gold'da çark 3 kartı), pass satırı; Ranked "Yeni maç"/"Ana menü", Sıradan "Rövanş"/"Mod değiştir"/"Ana menü" | Karar 6; düğme takımı ve metinler aynen |
| Sonuç (oda/canlı) `kapAgSonuc` | Bekliyor durumu, rövanş akışı `agRovans`, "Odaya dön"/"Yeni rakip" | Aynı iskelet; kimlikler korunur |
| Rank atlama anı | Rozet ve çubukla gösterilen an | Aynı an; hareket yalnız kayma ve solma (büyüme yok) |

### 2.9 OYNA → VS geçişi

Bugünkü akış:
1. VS paneline (`#kapismaBtn.e-vs`, OYNA'nın sağında) dokunulur.
2. Pencere alttan açılır (`kapAc`), tür ve mod seçilir.
3. `kapBasla` → `startKapisma` çalışır. Perde (`ortuGir`) kesme + 0,25 sn solma ile gelir.

Aşama 2'nin OYNA geçişi B Hikâye'de çalışıyor (`oynaGecis` → `G.gecisIste({D:0.32})`, `gecisKur`, `gecisBilgi`, `gecisCiz`/`gecisCira`, 900/700 ms, kalkan `#eKalkan`, `gecisAtla`). sistem.md §10.4 "Çıra perdenin VS kartındaki yerine kayar" diyor. Karar 5 bunu Kapışma'ya taşır.

### 2.10 Hikâye haritası ve bölüm sayfası (`#ekHarita`, `#hrKatman`, `#ekBolumler`; `screens.js` → `hrCiz`)

| İşlev | Bugün | Aşama 5'te |
|---|---|---|
| Üst | Kiriş + "Hikâye" tabelası + `#hrToplam` + Liste | Market iskeleti: Baloo başlık, yıldız hapı, "Liste" hapı |
| Sarnıç yol sekmeleri | Sekmeler (Sarnıç açıksa) | Segment denetimi |
| Bölge tabelaları | Kirişe asılı tabela + fener | Karar 7 |
| Halkalar | gecildi / siradaki / bekliyor / kilitli / final / ikinci / tam3; `yildizHtml` satır içi SVG | 52 px halka, kontur `#1a0f2e`; yıldızlar E/D `yildiz`; kilit E `kilit` |
| İp ve Çıra | SVG ip, canvas Çıra sıradaki halkada | Aynı |
| Atla / ileri | `hrAtla`, `ileri` otomatik başlatma, `#hrDon` | Aynı; `#hrDon` 44 px D `geri` |
| Karanlık perde | Üstte 12 bölüm karanlık + `#hrUstTabela` | Aynı; tabela panel hapına |
| İşaretler `HR_IK` | fener, tac, tacDolu, gunes, kagit (satır içi SVG) | `ikon.js` E ailesine; yeni E ikonları `fener`, `tac` (dolu/boş), `gunes`, `kagit` (bugün yoklar) |
| Bölüm sayfası `#hrKatman` | Numara, ad, yıldız, 3 eğik madalya, bilgi/ipucu, kraliçe, OYNA / Tekrar oyna, Vazgeç, aşağı kaydırınca kapanır | Kendi kararım: alttan panel (taslak `karar7-harita-390.jpg`, 3. kare); madalyalar Aşama 4'ün D/E ikonlarıyla düz üçlü; işlevler aynı |
| Liste ekranı `#ekBolumler` | Bölge başlıkları + satırlar | Sayfa iskeleti, `.sat` satırları |

### 2.11 Android geri sırası (`screens.js` → `geriIsle`; değişmez)

Geri tuşu sırayla şu katmanları kapatır:
1. geçiş
2. video
3. kutu
4. seçim
5. ürün
6. `hrKatman`
7. hak
8. altın
9. sezon
10. `passKatman`
11. `ekPass` → Bugün
12. arkadaş
13. `kapKatman` görünümleri
14. `girisKatman`
15. `G.geri()`

Hiçbiri açık değilse ana ekrana döner; ana ekranda çift geri çıkış yapar.

Maç içinde menü düğmesi `kapCikAc`'ı açar; perdede geri `kapVazgec` olur. Aşama 5 bu sıraya katman eklemez, çıkarmaz.

### 2.12 Satır içi SVG ve CSS çizimli ikonlar (taşınacaklar)

Sayım (`<svg` geçişi): `index.html` 23, `screens.js` 21, `game.js` 42, `arkadas.js` 1. Bir kısmı yalnız eski görünüşte (`?eski=1`) kullanılıyor.

- **screens.js:**
  - `SU_IK`, `KUYU_IK`, `DEGIS_IK`, `KAR_SVG`, `KANCA_SVG`, `HR_IK`, `ROZET`, `YD`;
  - lig ve takvim SVG'leri (sr kartı), pass yay halkası, sr-rozet.
- **game.js:**
  - `KAR_IK`, HUD mini ikonları (`IK`, s1081–1086), `.kp-ok`, `AG_KOPUK_IK`, `SURE_IK`;
  - `.kr-cark`, `yildizHtml`.
- **arkadas.js:** `TAC`.
- **index.html:** yenile, geri, sekmelerdeki eski çizimler (s51, 168–214, 265, 333, 525–528, 572).
- **CSS çizimleri:** `.kutu-cizim`, `.video-kanca`, `.hak-video i`, `.sr-madalya`, `.kr-sen` / `.kr-rakip`, ipler.
- **Metin simgeleri:** `›`, "‹ Geri", ×.

Kural: yeni görünüşte hepsi `KuyuIkon.e` / `{tur:'d'}` üzerinden gelir. Eski görünüş kodu eski yolda kalır, temizlik sürümünde silinir (§6).

## 3 · sistem.md ile nasıl çizilir

- **Sayfa iskeleti (kendi kararım; Market ve Koleksiyon'daki gibi):**
  - solda Baloo 32/36 başlık, sağda haplar ve 44 px yuvarlak düğmeler;
  - altında panel kartları; bölüm etiketleri 12 px büyük harf, .12em, soluk; sağda açıklama;
  - kiriş, asılı tabela, eğik sekme, krem kâğıt ve bant sayfalardan kalkar.
  - Askı dili yalnız Çıra'nın halkasında ve Hikâye haritasının dünyasında kalır (karar 7).
- **Kart:** `g-kart` (`--g-panel`, 2 px `--g-k`, `0 3px 0` taban, üst ışık), köşe 20; satır `.sat` 48 px, köşe 14.
- **Düğme:** `g-dugme` birincil kor 56, ikincil krem 48, üçüncül panel 48; segment 44.
- **Renk:**
  - tek vurgu kor (seçili, al, sıradaki, kendi satırın);
  - kırmızı `#e0403a` yalnız VS rozetinde;
  - madalya altın/gümüş/bronz yalnız 1–3. sıradaki daire;
  - Sıradan yeşili ve Arkadaşla moru yalnız ince şerit ya da ikon zemini;
  - yıldız sarısı ve ateşböceği sarı-yeşili malzeme rengi olarak kalır.
- **İkon:** boşta D çizgisi, etkin E dolu (sistem.md §7.1). Sayfa başı 48, satır 24/32. Rank rozeti `KuyuIkon.rozet`; uyum için yalnız kontur.
  - Bugün `ikon.js`'te olmayan, Aşama 5'te çizilecek E ikonları: `arkadas`, `fener`, `tac`, `gunes`, `kagit`, başarım rozetleri; D'de `ok` (`›` yerine) ve `bayrak` (`#kapRay` bitişi).
- **Çıra:**
  - Profil kimlik kartında r 20 (avatar);
  - perdede r 34 (ayrıntı kademesi 1);
  - sonuç kartında r 22 (Aşama 4 ile aynı);
  - haritada bugünkü r.
- **Rakip:** yapay rakipte bugünkü gibi hayalet damla. Taslakta rakip mor atkılı Çıra; bu yalnız yer tutucu. Canlı rakibin görünümü bugün protokolde neyse o; protokole alan eklenmez.
- **Durumlar (ortak kalıp, kendi kararım):**
  - küçük Çıra (r 18) ya da E 48 ikon + tek cümle + tek birincil düğme;
  - yükleniyor: üç satır iskelet (yanıp sönme yok, solma 1,2 sn);
  - hata: "Yeniden dene";
  - boş: işlem önerisi ("İlk koşunu yap");
  - kapalı: açılacağı bölüm.
- **Hareket:**
  - pencereler alttan kayar (0,24 sn);
  - sayfa geçişi solma;
  - perde yukarı kalkar.
  - Hareket azaltmada hepsi anlık.

## 4 · Kararlar (seçenekler, taslaklar, öneri)

### Karar 1 · Yarışma sekmesinin yapısı (`karar1-yarisma-390.jpg`)

- **A · Sıralama sayfası yeni dilde.**
  - Bugünkü sıra korunur: Kapışma kartı, Haftalık/Günlük segmenti, lig ya da günün kartı, sıralama, kendi satırın.
  - Günlük ve Haftalık'a giriş yine ana ekranın yan madalyonlarında.
- **B · Yarışma merkezi.**
  - Üstte üç küçük mod kartı: Günlük (yıldız, hak, kalan süre), Haftalık (lige kalan puan, hak), Kapışma (rank, Ranked bedeli).
  - Altta segmentli sıralama.
  - Kartlara dokunmak o modu başlatır: Günlük/Haftalık bugünkü hak kurallarıyla, Kapışma bugünkü pencereyle.
  - Ana ekran madalyonları da kalır; giriş eklenir, kalkmaz.
  - Sayfa başlığı sekmeyle aynı ad olur: "Yarışma".

**Öneri: B.**
- Sekmenin adı ile içeriği örtüşür.
- Üç yarışma biçimi tek bakışta görünür; hak ve süre bugün yalnız ana ekranda küçük yazıyla görünüyor.
- Hiçbir işlev kalkmaz.

Risk ve önlem:
- 360×640'ta sıralamaya 2 satır kalıyor. Liste kayar, kendi satırın yapışık kalır.

### Karar 2 · Profil başı (`karar2-profil-390.jpg`)

- **A · Çıra sahnede.**
  - 250 px sahne, Çıra r 46 halkasında.
  - Altında ad, durum, rozet hapları ve ayar düğmesi.
  - Koleksiyon'daki büyük gösterimin kardeşi.
- **B · Kimlik kartı.**
  - 64 px avatar (Çıra r 20), ad, durum, rozetler tek kartta.
  - Altta üç sayı, Kuyunun ışığı, rekor duvarı.

**Öneri: B.** Gerekçeler:
- Çıra'nın büyük hâli zaten Koleksiyon'da ve ana ekranda.
- Profil'in işi sayılar ve rekor duvarı; B'de duvar ilk ekranda görünüyor, A'da kaydırmak gerekiyor.

### Karar 3 · Pass düzeni (`karar3-pass-390.jpg`)

- **A · Üç sütun (bugünkü düzen).** Solda ücretsiz ödül, ortada ipe dizili basamak halkası, sağda kilitli sezon kartı ödülü. "AL" kor etiket.
- **B · Basamak başına tek kart.** Solda halka, sağda tek kart: ücretsiz ödül + kilitli küçük sezon kartı kutusu.

**Öneri: A.** Gerekçeler:
- "İki şerit" kararı (aylık pass, 05/12) görsel olarak iki sütunla anlatılıyor.
- Sezon kartı açıldığında (APK aşaması) B yeniden düzenlenmek zorunda kalır.
- A'da yalnız görünüş değişir; düğme metinleri ve kilit kartı aynen kalır.

### Karar 4 · Kapışma perdesi: aranıyor ve VS (`karar4-perde-390.jpg`)

- **A · Panel kartları.**
  - Koyu perde üstünde kartlar.
  - Aranıyor: ortada kart (halkada Çıra, sayaç, Vazgeç).
  - VS: iki oyuncu kartı + VS dairesi + mod kartı + pot satırı + 3·2·1.
  - Bugünkü düzenin yeni dildeki karşılığı.
- **B · Kuyu sahnesi.**
  - Perde kuyunun kendisi.
  - Aranıyor: Çıra sol halkada; sağ halka boş, ipi kesik çizgi, "?" hapı.
  - Rakip bulununca sağ halkaya iner; ortada VS. Altta mod kartı ve pot satırı.
  - Çark (Ranked) aynı sahnenin önünde döner.

**Öneri: B.** Gerekçeler:
- "Aynı kuyuda, aynı anda tırmanırsınız" fikrini çizimle anlatıyor.
- Karar 5'teki geçişe süreklilik veriyor: Çıra ana ekrandaki halkasından perdedeki halkasına kayar.
- Rakip yerinin boş durması "aranıyor"u yazıdan önce söylüyor.

Maliyet:
- İki Çıra canvas'ı + boş ip; bugünkü perdede de canvas Çıra var.
- Ölçüm §5'te.

### Karar 5 · OYNA → VS geçişi (`karar5-gecis-390.jpg`)

Ortak kural:
- Pencerede mod seçilince pencere aşağı kayar.
- Ardından 0,9 sn'lik geçiş, sonunda "Rakip aranıyor" sahnesi.
- İkinci dokunuş atlar; hareket azaltmada anlık.
- Eski Android'de yavaşsa Aşama 2'deki otomatik atlama çalışır.

- **A · Çıra kendi halkasıyla kayar.**
  - Ana ekranın arayüzü aşağı kayıp solar; Çıra halkasıyla birlikte sol halkaya süzülür.
  - Kamera yukarı kayar; sağda boş halka belirir.
  - Aşama 2'nin el değiştirme yolu (`gecisBilgi`, `gecisCira`) ve sistem.md §10.4.
- **B · Ekran yukarı.** Ana ekranın tamamı yukarı kayar, perde sahnesi alttan gelir (iki sahne üst üste).

**Öneri: A.** Gerekçeler:
- Hikâye'deki OYNA geçişiyle aynı aile; oyuncu iki ayrı hareket öğrenmez.
- Çıra ekranda kesintisiz kalır, göz onu izler.
- Aşama 2'nin kodunu yeniden kullanır (yeni canvas yolu yok).

B daha ucuz ama ekranın tamamı kayarken Çıra iki kez görünüyor (taslağın 4. karesi).

### Karar 6 · Kapışma sonuç kartı (`karar6-sonuc-390.jpg`)

- **A · Aşama 4 iskeleti.**
  - Hikâye sonuç kartının aynısı: Çıra kartın halkasında, başlık.
  - İki oyuncu satırı (kazanan kor kontur), rank satırı, altın satırı, PP satırı.
  - Düğmeler bugünkü sırayla.
- **B · İki Çıra karşılıklı.** VS düzeninin devamı: iki Çıra, ortada sonuç, altında aynı satırlar.

**Öneri: A.** Gerekçeler:
- Bütün sonuç kartları aynı iskelette olur.
- B 360×640'a sığıyor ama kart ekranın tepesine dayanıyor; arkadaki sahne görünmüyor (taslakta denendi).
- B'de "Kaybettin" iki ad arasında sıkışıyor (EN'de "You lost" daha da dar).

### Karar 7 · Hikâye haritası bölge tabelaları (`karar7-harita-390.jpg`)

- **A · Kiriş ve asılı tabela kalır (dünya).** Kiriş ve iki ip aynı; tabela panel diline geçer (kontur, Baloo, 12 px etiket).
- **B · Panel hapı.** Kiriş kalkar; bölge adı ekran boyu bir hapta.

**Öneri: A.** Gerekçeler:
- Harita bir sayfa değil, kuyunun kendisi. Askı orada dünyanın parçası, sayfa süsü değil.
- Aşama 4'teki kural ("askı yalnız Çıra'nın halkasında") haritada dünya nesnelerini de kapsayacak biçimde yorumlanır.

Sayfa öğeleri (başlık, Liste, toplam yıldız, bölüm sayfası) yine panel dilinde.

## 4b · Kendi kararlarım (soru sormadan uygulanır)

1. Bütün sayfalarda Market/Koleksiyon iskeleti (§3); kiriş, asılı tabela, eğik sekme, krem kâğıt ve bant kalkar.
2. Sıralamada podyum yerine liste: ilk 3 satırda altın/gümüş/bronz numara dairesi.
3. Eğik sekmeler yerine segment denetimi (Yarışma, Sarnıç yol sekmeleri).
4. Günlük giriş, hak bitti, altın, sezon sonu, maçtan çık, altın yetmiyor: panel kartı; metinler ve düğme sırası aynı.
5. Kapışma penceresi (tür ve mod seçimi): asılı renkli kartlar yerine satır kartları, renk ince şeritte.
6. Bölüm sayfası alttan panel; madalyalar düz üçlü (Aşama 4 ikonları).
7. Bütün satır içi SVG ve CSS çizimleri `ikon.js`'e (§2.12); `›` ve "‹ Geri" D ok.
8. `#kapRay` yalnız belirteç (kontur ve bayrak ikonu); v0.99.71 düzeni ve sadeliği aynı.
9. Rank rozeti: yalnız kontur rengi.
10. Çark canvas'ı aynı; dilim konturu ve yazı tipi uyumlanır.
11. Ortak durum kalıbı (yükleniyor, boş, hata, kapalı).
12. Profil'de renkli sayı kutuları (mavi, sarı, yeşil) tek panel rengine; vurgu yalnız sayıda.
13. Yapay rakip görünüşü (hayalet damla) ve "yapay" çipi aynen.
14. `?eski=` kapsamı ve temizlik sürümü (§6).

## 5 · Ölçüm (kare süresi ve akıcılık)

- **Perde (karar 4 B):**
  - iki canvas Çıra + bir boş ip, yalnız perdede (maç başlamadan);
  - perde kalkınca canvas'lar durur (`requestAnimationFrame` kaydı silinir).
- **Geçiş (karar 5 A):**
  - Aşama 2'nin yolu; aynı ölçüt: 0,9 sn boyunca en kötü %1 kare süresi, `?olcum=1`.
  - Önce `geri-donus` etiketindeki sürüm, sonra yeni sürüm; aynı telefon.
- **Maç içi:** değişen yalnız DOM haplar ve `#kapRay` belirteçleri. Ölçüt: Yarış modunda 60 sn, kare süresi medyanı ve en kötü %1 eskiyle aynı (±0,05 ms gürültü).
- **Harita:** halka sayısı aynı, yalnız SVG yerine `ikon.js` çıktısı. Kaydırmada takılma ölçümü (Liste ↔ harita, 70 bölüm).

## 6 · Uygulama planı (en çok 5 ara sürüm)

Her ara sürümden önce `geri-donus-v0.99.<n>` etiketi atılır. Her birinin kendi commit'i ve telefon testi maddesi var.

| Sürüm | Kapsam | Denetim |
|---|---|---|
| **5a** | Sayfa iskeleti (ortak sınıflar) + Yarışma (karar 1) + ortak durum kalıbı; `#tabloYenile`, lig/takvim SVG'leri `ikon.js`'e | ekran denetimi dört boy TR+EN; hover-test; online-test (sıralama istemcisi değişmemeli); Haftalık yapay rakip sayısı aynı |
| **5b** | Profil (karar 2) + İstatistik + Bugün/Görevler + günlük giriş + başarım rozetleri | gorev-test, istatistik-test, ad-dil-test; rekor duvarı sayıları eskiyle aynı |
| **5c** | Pass (karar 3) + kilit kartı + sezon sonu kartı + hak/altın/seçim kartları | pass-test, ekonomi-test; düğme metinleri değişmedi (betikle karşılaştırma) |
| **5d** | Kapışma: pencere, perde (karar 4), çark, VS, geçiş (karar 5), maçtan çık, sonuç (karar 6), `#kapRay` belirteçleri | online-test; yapay rakiple üç mod × Sıradan/Ranked; canlı Sıradan yerelde iki sekmeyle (üretim sunucusu yok); `?olcum=1` geçiş ölçümü |
| **5e** | Harita (karar 7) + bölüm sayfası + Liste + `HR_IK`, `yildizHtml`, `TAC` ve kalan satır içi SVG'ler | `grep -c '<svg'` yeni yolda 0 (eski yol hariç); Sarnıç yolu; Android geri sırası betiği |

5d en büyük parça. Tek oturuma sığmazsa iki sürüme bölünür (5d perde + geçiş, 5e sonuç + harita); harita o zaman 5e'nin ikinci yarısına kayar. Toplam yine 5.

**Karşılaştırma anahtarları:**
- `?eski=1` bütün eski görünüşü açar.
- Yeni tek alan anahtarları: `?eski=yarisma`, `?eski=profil`, `?eski=pass`, `?eski=kapisma`, `?eski=harita`.
- `js/gorunum.js` → `KuyuGorunum` aynı kalıpla genişler (`eski`, `afis`, `oyunEski` yanına).

**Oyun koduna sınır:**
- `engine.js`, `gen.js`, `ekonomi.js`, `sunucu/` değişmez.
- `arkadas.js`'te yalnız görünüş (sınıf, ikon) değişir.
- `game.js`'te yalnız kartların ve perdenin HTML'i, sınıfları ve perde canvas çizimi değişir.
- Olay sırası, ödül hesabı, ölçüm olayları, odak ve mantığın okuduğu kimlikler aynı kalır.

**Eski görünüşün kaldırılması (öneri):**
- Ne zaman: Aşama 5'in son ara sürümü yayımlanıp telefon testi geçtikten **iki sürüm sonra**, tek bir "temizlik" sürümü (plan.md ortak kuralı: "Bayrak son aşama oturduktan iki sürüm sonra kaldırılır").
- O sürümde kalkanlar:
  - `?eski` anahtarları ve `KuyuGorunum.eski` dalları;
  - `css/arayuz.css` ve `css/kuyu.css`'teki yalnız eski görünüşe ait Askıda Menü stilleri;
  - satır içi SVG'lerin eski kopyaları;
  - Lilita One'ın logo dışı kullanımı.
- Geri dönüş etiketleri silinmez; temizlik sürümünden önce `geri-donus` etiketi atılır.
- Temizlik yalnız silme yapar, görünüş değişmez. Denetim: dört boyda önce/sonra piksel karşılaştırması.

## 7 · Karar soruları (Törehan'a)

1. **Yarışma sekmesi:** A (bugünkü Sıralama sayfası yeni dilde) mı, B (üstte Günlük, Haftalık, Kapışma mod kartları; altta sıralama; başlık "Yarışma") mı? Öneri **B**.
2. **Profil başı:** A (Çıra büyük sahnede) mı, B (kimlik kartı + sayılar; rekor duvarı ilk ekranda) mı? Öneri **B**.
3. **Pass:** A (üç sütun: ücretsiz, halka, sezon kartı) mı, B (basamak başına tek kart) mı? Öneri **A**.
4. **Kapışma perdesi:** A (koyu perde üstünde panel kartları) mı, B (kuyu sahnesi: iki halka, rakip yeri boş bekler, bulununca iner) mı? Öneri **B**.
5. **OYNA → VS geçişi:** A (Çıra halkasıyla perdedeki yerine kayar, Aşama 2 ailesi) mı, B (ekranın tamamı yukarı, perde alttan) mı? Öneri **A**.
6. **Kapışma sonuç kartı:** A (Aşama 4 sonuç kartı iskeleti) mı, B (iki Çıra karşılıklı) mı? Öneri **A**.
7. **Hikâye haritası bölge tabelaları:** A (kiriş ve asılı tabela dünyanın parçası olarak kalır, panel diline geçer) mı, B (ekran boyu panel hapı) mı? Öneri **A**.

Geri kalan her şey §4b'deki "kendi kararım" listesiyle uygulanır.
