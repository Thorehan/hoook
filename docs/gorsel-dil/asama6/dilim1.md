# Aşama 6 · Fener ışığı (C) · Dilim 1 (Görev 33, v0.99.100)

Törehan 14/12: yön **C · Fener ışığı**, olduğu gibi ("A + C ışığı" önerisi seçilmedi). Askıda Menü'nün ahşap, kâğıt ve ip dili arayüzde yerini C'ye bırakıyor. Sesler: bugünkü sesler kalır, yalnız bugün sesi olmayan anlara C takımından ses eklenir. Titreşim bugünkü tek profil. Pencere: C'nin kendi solma süreleri, sık pencerelerde kısa.

Bu dilimde öntanımlı görünüş **değişmedi**. Yeni görünüş anahtarla açılır; bütün ekranlar bitip Törehan telefonda onaylayınca öntanımlı olur.

## 1. Anahtar

- `?cila=1` açar ve bu cihazda kalır; `?cila=0` kapatır. Saklandığı yer `localStorage` → `hoook.cila` (kayıttan ayrı anahtar).
- **Yedek koduna girmez:** `KUYU1.` yedek kodu yalnız `kuyu.v2` kaydını taşır (`game.js` → `yedekAl`); `hoook.cila` cihaza özgü bir görünüş tercihi olarak kalır. Yedekten dönen kayıt anahtarı değiştirmez.
- `js/gorunum.js` (head içinde, CSS'ten sonra) `<html class="cila">` koyar ve `KuyuGorunum.cila` verir. `?eski=1` açıkken cila açılmaz (eski görünüş karşılaştırma içindir).
- Kurallar `css/cila.css` içinde. Dosya **yalnız anahtar açıkken** yüklenir: `gorunum.js` ayrıştırıcıya `<link>` yazar (arayuz.css'ten sonra gelir, ilk boyamayı bekletir; `?v=` gorunum.js'inkiyle aynı). Servis çalışanı listesinde (internetsiz de açılır). Her kural ayrıca `html.cila` altında; keyframe adları `c…` ön ekli. Anahtar kapalıyken dosya hiç yüklenmez. (İlk denemede dosya `index.html`'de hep yüklüydü: hiçbir kural eşleşmediği hâlde bölüm haritasında 360 genişlikte tek bir pikselde 1/255 fark çıktı; bu yüzden yalnız anahtarla yükleniyor.)
- JS'te anahtara bağlı yalnız üç küçük şey var, hepsi `KuyuGorunum.cila` doğruysa çalışır: bildirimin solarak çıkışı ve sesi (`screens.js` → `toast`), sonuç kartında yanan yıldızların notaları (`game.js` → `cilaYildizSes`, `SFX.cYildiz`), bildirim sesi (`SFX.cBildirim`).

## 2. Bu dilimde boyanan

| Parça | Ne değişti (anahtar açıkken) |
|---|---|
| Belirteçler | Yeni `--c-*` seti (vitrin `.cila-c`'den oyuna taşındı; vitrin kendi dosyasıyla çalışmaya devam eder). `--g-*` yalnız boyanan yüzeylerde C'ye döner; koşu içi HUD da `--g-*` kullandığı için orada eski değerler kalır. |
| Düğme takımı | `button.g-dugme` ve ekran pencerelerindeki ana düğme: kor ışığı (radyal), koyu yazı, 1 px sıcak kenar, 2 px taban, hâle. İkincil: loş zemin, krem yazı. Kapalı: `#17121c` / `#6d6377`. Yükleniyor: ip yerine nefes alan üç nokta (yalnız opacity). Odak: 2 px `#ffbf7a`, 4 px pay. Köşe 16. |
| Pencere kalıbı | Ekran pencereleri (`.katman-ust`: pano ve alt sayfa). Perde ortası açık koni; kart karanlıktan solarak 14 px yükselir (280 ms), kapanış 220 ms (sık pencereler kısa); ip, halka ve eğik krem tabela yerine kartın üst kenarında solarak yanan ince ışık çizgisi ve kartın içinde düz Baloo başlık. Alt sayfa alttan 24 px solarak (420 ms). |
| Bildirim | Loş şerit (`#16111c`), önünde küçük kor; solarak 10 px iner, 220 ms'de solarak çıkar. Kısa, çok kısık iki nota. Yeri ve süresi aynı. |
| Sekme | Market, Koleksiyon, Yarışma ve bölüm filtresi: düz, eğilme yok; seçilene ışık ve alt kenarda kor çizgi (renk tek başına seçimi anlatmaz). |
| Anahtar | Ray loş; açıkken kor ışığı ve hafif parıltı; topuz kayar (280 ms, aşma yok). |
| Ana ekran | Loş haplar, amber üst etiket ("121. BÖLÜM"), madalyonlar ışık zemininde ince kenarlı, pass şeridi, OYNA kor ışığı ve hâle (su günü turkuaz ışık), Kapışma loş ikincil. Sahne (tuval) aynı. |
| Alt sekme çubuğu | Koyu şerit, ince sıcak çizgi; edilgen `#8f839c`, seçili krem; seçilenin üst kenarında parlayan kor çizgi ve aşağı düşen ışık (solarak gelir). |
| Sonuç kartı | Kart solarak yükselir (420 ms), üst kenar ışığı; yıldız yanarken arkasında ışık solar (900 ms, mevcut sıra ve gecikmelerle) ve her yıldıza bir nota; boş yıldız soluk. Madalyalar çukur zeminde, kazanılan sıcak ışıklı; satırlar çukur zemin, öne çıkanlar sıcak kenarlı; rekor rozeti amber çizgi; düğmeler C takımı. Çıra tuvali aynı. |

Değişmeyen: koşu içi HUD, oyun alanı ve koşu içi pencereler (duraklatma, tanıtım, sönme, soru, "Maçtan çık?"), tanıtım/açılış/dil/giriş ekranları, hikâye kâğıdı. Yerleşim, metinler, işlevler, dokunma alanları aynı; yalnız görünüş.

## 3. Anahtar kapalıyken piksel kanıtı

Yöntem (depoya girmeyen sürücü betiği, başsız Chrome, geçici profil, `?olcum_gonder=0&canli=0`, dış istek engelli): eski sürüm v0.99.99 (`git archive 110a172`) ve yeni sürüm iki ayrı yerel sunucudan, **aynı tohum kaydıyla** (121. bölüme gelmiş oyuncu, günlük giriş alınmış), anahtarsız açılır. İki sürüme aynı belirlenimcilik: sabit `Date`, tohumlu `Math.random`; çekimden hemen önce `performance.now` sabitlenir, her `requestAnimationFrame` karesinden önce tohum yenilenir, bütün CSS animasyonları Web Animations API ile aynı ana getirilir (sonlu olanlar bitirilir, sonsuzlar 60. saniyede durdurulur), sürüm etiketi (`Hoook v0.99.99/100`, beklenen tek metin farkı) maskelenir, tuvaller (oyun sahnesi, Çıra; çizim kodu anahtar kapalıyken aynı yolu izler) gizlenir. PNG, kayıpsız.

Sonuç (10 ekran × 2 boy: ana ekran, bildirim, Ayarlar, Yarışma, Market, Koleksiyon, bölüm haritası, ürün sayfası, deneme hakkı penceresi, sonuç kartı; 390×844 ve 360×640, TR). Eski sürüm iki kez çekildi; tarayıcının çizimi aynı sürümde bile arada bir degradelerde 1/255'lik gürültü bırakıyor, bu yüzden her ekranda yeni çekim eski çekimlerin her biriyle karşılaştırıldı:

- **19 / 20 ekranda yeni çekim, eski çekimlerden biriyle bayt bayt aynı (fark 0).** 14'ü iki eski çekimin ikisiyle de aynı; ana ekran 390, Koleksiyon 390, Yarışma 360, sonuç kartı 390 eskinin bir çekimiyle aynı, öbürüyle farkı eski–eski farkının aynısı (en çok 1/255, degrade gürültüsü; sonuç kartında süre rozeti). Market 390'ın bir çekiminde 1/255 gürültü çıktı; yeniden çekimde eskiyle fark 0.
- **Sonuç kartı 360:** fark yalnız koşu süresi rozetinde ("0,6 sn" / "1,0 sn"): süre gerçek zamanla ölçülür, iki eski çekim de kendi arasında aynı yerde farklı.
- Yani anahtar kapalıyken yeni sürüm, eski sürümün kendi tekrarındaki farklar dışında **hiçbir piksel farkı** göstermiyor.
- **EN (390×844, 10 ekran):** 8 ekran fark 0; ürün sayfasında "Where to earn?" satırı "tasks" → "missions" (Görev/Görevler İngilizcede tek terim, anahtardan bağımsız, beklenen); sonuç kartı koşu süresi.
- İlk denemede `css/cila.css` `index.html`'de hep yüklüydü (kuralları eşleşmese de): bölüm haritası 360'ta tek bir pikselde, her çekimde tekrarlanan 1/255 fark çıktı. Dosya artık yalnız anahtar açıkken yükleniyor; yeniden çekimde fark 0.

Çekimler: `scratchpad/g33piksel/eski`, `eski2`, `yeni`, `eski-en`, `yeni-en` (depoya girmez).

## 4. E ikonları koyu zeminde: ince açık dış kenar (öneri)

İkon yeniden çizilmeden, boyanan yüzeylerde `filter: drop-shadow(0 0 .6px rgba(255,236,212,.9))`: koyu konturlu E ikonu koyu zeminde kaybolmasın diye konturun dışına yarım piksellik sıcak bir kenar. Üç seçenek yan yana (ana ekran ve sonuç kartı, 390×844): `scratchpad/g33d1/e-kenar-oneri.jpg` (Haftalık ayı, alt çubukta seçili Oyna üçgeni).

- **Yok:** ikonun koyu konturu `#1a0f2e`, zemin `#1b1522`: kontur zeminle birleşiyor, ikon küçülmüş görünüyor.
- **Yumuşak (öneri, uygulandı):** konturun dışında yarım piksel açık hâle; ikon zeminden ayrılıyor, "ışık" dilinde kalıyor.
- **Sert (dört yönlü 1 px):** daha belirgin ama çıkartma gibi duruyor (Askıda Menü'ye geri götürüyor).

## 5. Denetim

- **Boylar ve diller:** 360×640, 375×667, 390×844, 430×932 × TR ve EN (7 ekran: ana, bildirim, Ayarlar, Yarışma, ürün sayfası, deneme hakkı penceresi, sonuç kartı = 56 çekim), ayrıca büyük yazı (360, 390) ve hareket azaltma (360, 390). Her çekimde denetim betiği: 44 px altı dokunma hedefi **0**, kesik ya da ekran dışına taşan yazı **0**.
- **Kontrast (AA, yeni çiftler):** yazı / kart 14,6–15,3 : 1; soluk / kart 7,3, / çukur 7,8; amber etiket / ana zemin 12,3, / kart 11,0; vurgu yazısı / kor koyu uç 7,3, açık uç 12,1; sekme yazısı 12,1, seçili 12,7; alt çubuk edilgen 5,5, seçili 16,0; bildirim 15,2; ikincil düğme 14,3; rekor rozeti 10,7; madalya etiketi 7,2. Kapalı düğme 3,2 (WCAG muaf, nedeni altta yazar).
- **Hover:** her `:hover` `@media (hover: hover)` içinde; `tools/hover-test.js` artık `css/cila.css`'i de tarıyor (40 satır, 0 hata).
- **Hareket:** yalnız `opacity` ve `transform` (giriş/çıkış, ışık solması); `scale` yok. Hareket azaltmada animasyon ve geçiş yok, son hâl hemen.
- **Testler:** kontrol, online, deneme, ekonomi, gorev, pass, oda-çekirdek, geçiş, pilot, hover, ad-dil, hayalet, yıldız: hepsi geçti. Taban: bot, nisan, spam, oyuncu, oda-test çıktıları değişiklikten öncekiyle bayt bayt aynı. Değişen yalnız kontrol (sürüm etiketi, sayfa bağlantısı 47 → 48: `css/cila.css`) ve hover-test (satır sayısı).
- **Dış istek:** oyun hiçbir dış adrese istek göndermedi. Bilgisayardaki virüs koruma yazılımı her sayfaya kendi betiğini eklemeye çalışıyor (sayfa başına 1 istek); tarayıcıda engellendi.

**Kare süresi (gerçek oyun ekranları, 390×844, 2×; `?cila=0` ve `?cila=1`; CPU 1× / 4× / 6× yavaşlatma; her biri 5 taze sayfa, ortanca; ms):** ana ekran 3 sn bekleme, sonuç kartı (33. bölüm, kartın gelişi ve yıldızlar 2,6 sn), pencere (ürün alt sayfasının açılışı 1,8 sn). Ses kapalı.

| Ekran | Hız | kapalı: ortanca / p95 / >34 ms kare | açık: ortanca / p95 / >34 ms kare |
|---|---|---|---|
| Ana ekran | 1× | 8,3 / 8,4 / 0 | 8,3 / 8,4 / 0 |
| | 4× | 8,4 / 16,7 / 1 | 8,3 / 16,7 / 1 |
| | 6× | 8,4 / 16,8 / 0 | 8,4 / 24,9 / 4 |
| Sonuç kartı | 1× | 8,4 / 16,8 / 1 | 8,4 / 24,9 / 0 |
| | 4× | 8,4 / 33,4 / 7 | 8,4 / 33,3 / 4 |
| | 6× | 16,7 / 50,0 / 15 | 16,7 / 58,3 / 16 |
| Pencere | 1× | 8,4 / 16,8 / 2 | 8,3 / 16,7 / 2 |
| | 4× | 8,4 / 16,8 / 1 | 8,4 / 16,9 / 3 |
| | 6× | 16,6 / 25,1 / 3 | 16,6 / 33,4 / 5 |

1× ve 4×'te fark yok. 6×'te (çok zayıf telefon benzetimi) açıkken p95 bir kare kadar uzun (ana 17 → 25, sonuç 50 → 58, pencere 25 → 33). Tek bir kural sorumlu değil ve fark gürültü sınırında: 6× ana ekranın ikinci ölçümünde anahtar kapalıyken de p95 24,9 çıktı (açık: 24,9; E ikon kenarı ya da OYNA hâlesi kapatılınca da 24,9); sonuç kartında hâle, yıldız ışığı ya da kısa giriş ayrı ayrı denendi, ölçümler aynı aralıkta (50–67). Ölçüm gürültüsü büyük (aynı ayarda tek tek p95 50 ile 150 arası). Telefon testinde takılma görülürse önce yıldız ışığı ve hâle sadeleştirilir.

## 6. Sıradaki dilimler (öneri sırası)

1. **19 pencere katmanı:** ekran pencerelerinin içerikleri (günlük giriş takvimi, Ranked hediyesi, sezon sonu, pass kilidi, kutu, video, deneme hakkı, Kapışma alt sayfası, haftalık rapor, seçim, giriş) ve koşu içi pencereler (duraklatma, tanıtım, sönme, soru, "Maçtan çık?", hikâye kâğıdı). Kabuk bu dilimde hazır; içlerindeki Askıda parçalar (asılı krem etiketler, ipler, yeşil/kırmızı Kapışma kartları) C'ye geçer.
2. **Harita ve bölüm listesi:** ahşap kiriş üst çubuk, bölüm düğümleri, bölge tabelaları, bölüm sayfası.
3. **Market ve Koleksiyon** (Aşama 3 panelleri, raf, ürün kartları, asılı Çıra sahnesi).
4. **Yarışma:** Sıralama, Günlük, Kapışma şeridi ve oda ekranları.
5. **Profil, Ayarlar, pass sayfası** (ahşap üst çubuk ve bölüm etiketleri).
6. **Pilot ve kapalı deneme ekranları** (soru kartı, ilk açılış bildirimi, pilot bölge).

## 7. Anahtar açıkken yarım boyalı görünen ekranlar

Ortak bileşenler (düğme, sekme, anahtar, pencere kabuğu) her yerde yeni; ekranın geri kalanı eski olduğu için şu ekranlar karışık görünüyor (görüntü `scratchpad/g33d1/_yarim.jpg`):

- **Günlük giriş penceresi:** C kabuğun içinde Askıda takvimi (ipli krem etiketler, turuncu "Kutu").
- **Kapışma alt sayfası:** C kabuk, içinde yeşil Sıradan / kırmızı Ranked / mor Arkadaşla asılı kartlar.
- **Ranked hediyesi, sezon sonu, pass kilidi, kutu, video pencereleri:** kabuk C, içerik satırları ve simgeler eski.
- **Ayarlar, Profil, Yarışma (Sıralama), bölüm haritası:** ahşap kiriş üst çubuk, krem tabelalar ve renkli bölüm etiketleri eski; satır kartları, anahtarlar ve sekmeler C. Yarışma'daki "Yeniden dene" düğmesi eski.
- **Market ve Koleksiyon:** Aşama 3 panelleri (koyu, uyumlu) eski; sekmeler ve `g-dugme` düğmeleri C. Göze en az batan ikisi.
- **Sonuç kartının üstündeki hikâye kâğıdı** (yeni bölge notu) eski panel; ayrıca kısa ekranda kartın başlığını örtüyor (bu dilimden önce de böyle, aşağıda açık nokta).
- **Değişmeyenler:** koşu içi HUD, duraklatma (Aşama 4a paneli), tanıtım, sönme, soru kartları, açılış, dil seçimi, giriş ve tanıtım ekranı.

## 8. Açık noktalar

1. **Hikâye kâğıdı sonuç kartını örtüyor (eskiden beri):** yeni bölge notu çıktığında kısa ekranda (360×640, 375×667) kâğıt, sonuç kartının başlığını ve yıldızlarını örtüyor; v0.99.99'da da aynı. Hikâye kâğıdı 19 pencere dilimine girdiğinde yeri ele alınmalı.
2. **EN'de çevrilmemiş iki metin (eskiden beri):** Yarışma'da "Bu haftaki ligin", deneme hakkı penceresinde "1. yenileme:". Sözlüğe eklenmeli (bu dilimin kapsamı dışında bırakıldı).
3. **"Görev tamamlandı":** sözlüğe eklendi ("Mission complete"); oyunda bugün bu metni gösteren bir an yok (vitrindeki görev bildirimi için). Görev bildirimi oyuna gelince kullanılacak.
4. **Ses:** yalnız iki sessiz an sesli oldu (bildirim, sonuç kartında yanan yıldız). Pencere açılış/kapanışı dokunuşun kendi sesiyle geldiği için sessiz an sayılmadı; C'nin "kapat" ve "hata" sesleri eklenmedi.
5. **Anahtar ve yedek:** `hoook.cila` yedek koduna girmez; yeni cihaza yedekle geçen oyuncu anahtarı yeniden açmalı (öntanımlı olunca anlamsızlaşır).
6. **E ikon kenarı** öneri olarak uygulandı (yumuşak); Törehan "sert" ya da "yok" derse tek satır.
