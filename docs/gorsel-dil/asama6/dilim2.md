# Aşama 6 · Fener ışığı (C) · Dilim 2: pencere içleri (Görev 33, v0.99.101)

Dilim 1 (v0.99.100) belirteçleri, düğme takımını ve pencere kabuğunu getirdi; pencerelerin içi Askıda kalmıştı. Bu dilimde 19 pencere katmanının içi, koşu içi pencereler ve hikâye kâğıdı C'ye geçti. Öntanımlı görünüş yine **değişmedi**: hepsi `?cila=1` anahtarının arkasında (`css/cila.css` → "Dilim 2" bölümü, her kural `html.cila` altında). Tek bilinçli istisna, anahtardan bağımsız düzeltilen eski bir yerleşim hatası: hikâye kâğıdının sonuç kartını örtmesi (§3).

## 1. Yöntem

- **İlke:** Askıda parçaları (ip, çengel, delik, eğik krem etiket, salınım) pencerelerin içinden kalkar; yerlerine koyu mat yüzey, 1 px sıcak çizgi (`--c-cizgi`), çukur satırlar (`--c-cukur`), seçilene ve ödüle ışık. Yerleşim, metin, işlev ve dokunma alanları aynı; yalnız görünüş.
- **Renkle ayrılan seçenekler tek renge inmez:** Kapışma'da Sıradan yeşil (`#5fd38d`), Ranked kırmızı (`#f0483e`), Arkadaşla mor (`#9b6bff`) koyu zeminde her biri **kendi renginde** üstten radyal ışık + aynı tonda kenar + açık tonlu başlık (`#a6f2c6`, `#ffaba2`, `#d2bcff`) ve kartın altına kendi renginde hafif ışık. Mod renkleri (`--kp-renk`: Yarış mavi, 30 Saniye sarı, Sudan Kaç yeşil) mod kartının simge karosunda, son oynanan modun kenarında, perdedeki mod hapında ve oda seçiminde kalır; seçili oda modu renk + alt çizgiyle (renk tek başına seçimi anlatmaz).
- **Koşu içi pencereler:** duraklatma, tanıtım, sönme, soru ve "Maçtan çık?" `--g-*` belirteçlerini yalnız kendi içlerinde C'ye çevirir; HUD ve oyun alanı aynı (HUD aynı belirteçleri kullandığı için seçici yalnız pencereleri kapsar). Kart koyu mat, üst kenarında solarak yanan ince ışık çizgisi; yazı büyümedi, yeni hareket yok (yalnız Dilim 1'in `cSolGir` / `cPencereGir`, opacity + transform).
- **Bulanıklık yalnız ışık:** hâle, seçilen günün ve ödülün ışığı, sayaç halkasının parıltısı. Koyu bulanık gölge yok, `backdrop-filter` yok. Büyüme/zoom yok; yeni keyframe yok. Bütün yeni geçiş ve animasyonlar hareket azaltmada kapalı.
- **Sesler:** eklenmedi. Pencere açılış/kapanışı dokunuşun kendi sesiyle geliyor; tamamen sessiz ve gerçekten ses isteyen bir an bulunmadı.
- **E ikon kenarı:** Dilim 1'in yumuşak biçimi; koşu içi pencerelerdeki E ikonlarına da uygulandı.

## 2. Boyanan pencereler (anahtar açıkken)

| Pencere | Ne değişti |
|---|---|
| Günlük giriş | İpli, delikli, eğik krem etiketler yerine yedi düz koyu karo (köşe 12). Bugün: sıcak radyal ışık, açık kenar, altında kor ışığıyla "BUGÜN" hapı; yarın kesik çizgili kenar ve loş "YARIN"; alınan günler sönük, köşede kor tikli küçük çukur rozet; 7. gün sıcak ışıkta, "Kutu" amber. Sallanma yok. |
| Kutu | Açılan eşyanın arkasında sıcak ışık, ödül sayısı amber Baloo. |
| Altın / Ranked hediyesi | Büyük sayı amber, arkasında yumuşak ışık (sert gölge yerine); alt satır sekme yazısı tonunda. |
| Sezon sonu | Satırlar çukur, sayılar amber Baloo; mavi "Ön sezon başladı" satırı koyu, soldan serin ışık ve ince mavi kenar; rank bölümü ince sıcak çizgiyle ayrılır. |
| Pass kilidi (sezon kartı) | Görünüm karoları mor yerine çukur, ince kenar; açıklama satırları çukur. |
| Deneme hakkı | Yenileme halkaları yerine küçük çukur noktalar; dolan nokta kor ışık. |
| Video | İp ve kanca kalktı; geri sayım koyu halka, amber sayı, çevresinde kor parıltı. |
| Seçim (ad değiştirme) | Kabuk ve düğmeler Dilim 1'den; içi zaten metin. |
| Kapışma alt sayfası | VS rozeti düz (eğik değil), üç kart yukarıdaki gibi kendi renginde; ip/çengel/delik yok, salınım yok. Rank çubuğu ray + kor dolgu; altın ve sezon satırları soluk, ödül amber. |
| Mod seç | Kartlar loş, simge karosu modun renginde ince kenar ve ışık; "SON" rozeti düz. |
| Altın yetmiyor | Üç yön satırı (Günlük Kuyu mavi, Hikâye kor, Sıradan yeşil) koyu, soldan kendi renginde ışık, kenar ve ok. |
| Oda kur / koda katıl | Krem tabela yerine düz başlık; dört kod kutusu çukur, sıradaki kutu kor alt çizgi ve ışık. |
| Arkadaş odası perdesi | Karanlık koni; tabela koyu mat (üst ışık çizgisi), kod amber; Sen kartı sıcak, arkadaş kartı serin, boş yuva kesik çizgi; mod düğmeleri loş, seçili mod kendi renginde; "Odadan çıkılsın mı?" koyu kart, Çık kor. Yükleniyor ve hata ekranları aynı kalıp. |
| Kapışma perdesi | "Rakip aranıyor" tabelası koyu mat, ip ince ışık çizgisi; Vazgeç loş ikincil. Eşleşme kartları: Sen sıcak, rakip serin, VS koyu daire kırmızı tonda; yapay/arkadaş/oyuncu hapları kendi renginde; mod hapı koyu, başlık mod renginde; görev ve geri sayım tabelaları koyu, sayı amber. |
| Bölüm sayfası | Numara halkası çukur (geçilen amber, sıradaki ışıklı), madalya karoları düz çukur (kazanılan sıcak ışık), ipucu notu çukur, "Tekrar oyna" kor. |
| Duraklatma | Kart koyu mat, üst ışık çizgisi; Devam et kor, Baştan başla / Ana menü loş ikincil (krem yerine); madalya satırı çukur; dişli loş daire (açıkken kor); Ayarlar'da anahtarlar Dilim 1 kalıbında. |
| Tanıtım, sönme | Kart koyu mat, "YENİ" / "SÖNDÜN" etiketi amber, sahne ve ikon karosu çukur, düğme kor. |
| Soru | Seçenekler krem yerine loş ikincil; Atla soluk. |
| "Maçtan çık?" | İki ip ve krem tabela yerine düz başlık, koyu kart; Maça dön kor, Çık loş. |
| Hikâye kâğıdı | Loş şerit (`#16111c`), ince çizgi, amber etiket; ışık ve hareket yok (koşu sırasında da görünür, göz yormasın). Kartın içindeki karşılığı (`.sonuc-kagit`) çukur, sıcak kenarlı. |

## 3. Anahtar kapalıyken piksel kanıtı ve tek istisna

**Yöntem** Dilim 1 §3 ile aynı (depoya girmeyen sürücü, başsız Chrome, geçici profil, `?olcum_gonder=0&canli=0&cila=0`, dış istek engelli): eski sürüm v0.99.100 (`git archive 0d49c9f`, ayrı yerel sunucu) ve yeni sürüm aynı tohum kaydıyla açılır; sabit `Date`, tohumlu `Math.random`, çekimde `performance.now` sabit, CSS animasyonları son hâlde, tuvaller gizli, sürüm etiketi maskeli; PNG. Eski sürüm iki kez çekildi.

**Kapsam:** 34 ekran × 2 boy (390×844, 360×640) = 68 çekim: günlük giriş (2. gün, 7. gün), kutu (kapalı, açık), altın (hediye, normal), sezon sonu, pass kilidi, deneme hakkı, video (sayaç, onay), seçim, Kapışma (sayfa, mod seç, altın yetmiyor, Arkadaşla, oda kodu), oda (yükleniyor, hata, bekleme, çıkış sorusu), ürün, bölüm sayfası, duraklatma (+ Ayarlar), tanıtım (tek, iki), sönme, soru, Kapışma perdesi (arama, eşleşme), "Maçtan çık?", sonuç kartı, hikâye kâğıdı + sonuç kartı. Hikâye ve sonuç ayrıca 375×667 ve 430×932.

**Sonuç:**

- **Hikâye kâğıdı dışındaki 66 çekim: fark 0.** 56'sı ilk çekimde eskiyle bayt bayt aynı. Kalanlar eskinin kendi tekrarındaki farklar: kutu 360/390 ve günlük giriş 7. gün 390 (eski–eski de farklı), sönme (en çok 1/255, birkaç piksel, eski–eski de), Kapışma perdesi (gerçek zamanlı arama sayacı "0:87" / "0:92"), sonuç kartı 390 (gerçek zamanlı koşu süresi "0,5 sn" / "0,6 sn" ve yanındaki rozetin kayması; eski–eski de aynı yerde). Duraklatma 360, eşleşme kartı 390 ve seçim 360'ta ilk yeni çekimde 1/255 degrade gürültüsü (ve "x0/13" eğik çizgisinde yazı yumuşatması) çıktı; duraklatma 390'da aynı gürültü eski–eski arasında görüldü. Bu üçü iki kez yeniden çekildi: ikisinde de eskiyle **fark 0**; sonuç 390 yeniden çekimde yalnız süre rozeti. Son kod değişikliğinden (`kagit-ici`) sonra sonuç, duraklatma, Kapışma ve günlük giriş (390, 360) yeniden çekildi: fark 0, yalnız günlük giriş 390'da tek bir pikselde 1/255 (degrade gürültüsü; aynı ekranın 7. gün hâlinde eski–eski arasında da var) ve sonuç 390'da süre rozeti.
- **İstisna, hikâye kâğıdı (bilinçli, anahtardan bağımsız):** ekran = 33. bölüm sonucu, yeni bölge notu (Maden) açıkken. Ölçüm (eski, kapalı): kâğıdın alt kenarı / kartın üst kenarı / başlığın üstü:

| Boy | Eski | Yeni |
|---|---|---|
| 360×640 | 186 / 44 / 74 px: kâğıt başlığı ve yıldızları tamamen örtüyor | kâğıt kapanır, not kartın içinde "YENİ BÖLGE · MADEN" satırı (düğmelerin üstünde, kartın kaydırılan bölümünde, "Market'te yeni" satırının altında) |
| 375×667 | 186 / 44 / 74: aynı | aynı düzeltme |
| 390×844 | 167 / 131 / 163: kâğıt kartın üst 36 px'ini ve başlığın üst 4 px'ini örtüyor | aynı düzeltme; kart 44'ten başlar, satır düğmelerin hemen üstünde (son 4 px'i kaydırmayla) |
| 430×932 | 167 / 219: binmiyor | **değişmez** (fark 0) |

Kural (`game.js` → `kagitIceri`, sonuç kartı açılırken bir kez): hikâye kâğıdı görünürse ve alt kenarı sonuç kartının üst kenarının altına iniyorsa (kayarak gelme payı düşülerek) kâğıt kapanır, metni v0.99.84'teki ertelenen açıklamalarla aynı yoldan (`sonucKagit`) kartın içine satır olur. Binmiyorsa hiçbir şey değişmez. Kâğıt içeri indiğinde kart `kagit-ici` sınıfını alır (`arayuz.css`): yapışkan düğme şeridi katmanın 12 px alt payını da örter, kaydırılan içerik düğmelerin altından yarım satır görünmez (bu sınıf başka hiçbir ekranda yok). Görüntüler: önce / sonra, dört boy, anahtar kapalı: `scratchpad/g33d2/_hikaye-kagidi-once-sonra.jpg` (tek tek `scratchpad/g33d2/pk/hk/`).

Çekimler: `scratchpad/g33d2/pk/eski`, `eski2`, `yeni`, `yeni-t1`, `yeni-t2` (depoya girmez).

## 4. Anahtar açıkken denetim

- **Boylar ve diller:** 34 ekran × 360×640, 375×667, 390×844, 430×932 × TR ve EN (272 çekim); büyük yazı 360 ve 390 (68), hareket azaltma 360 ve 390 (68). Toplam 408 çekim, her birinde denetim betiği: **44 px altı dokunma hedefi 0, kesik ya da ekran dışına taşan yazı 0, JS hatası 0.**
- İlk turda 360 genişlikteki ilk 3–7 ekran (günlük giriş, kutu, altın, sezon) iki tarayıcı aynı anda çalıştığı için sayfa betikleri yüklenmeden çekildi (yükleme sırası hatası, oyun hatası değil: `KuyuEngine` tanımsız). Sürücü sayfanın yüklenmesini bekleyecek biçimde düzeltildi, bu ekranlar tek tarayıcıyla yeniden çekildi: dördü de 0 / 0 / 0.
- Denetim kuralı bir yerde genişletildi: kaydırılan bir kabın (sonuç katmanı `overflow-y: auto`) içinde ekranın altında kalan yazı kesik sayılmaz (kaydırınca görünür). Hikâye kâğıdı kısa ekranda kartın içine indiğinde satır bu bölgede kalıyor; yapışkan düğmeler katmanın alt payını da örttüğü için altlarından yarım satır görünmüyor (§3).

**Kontrast (AA, yeni çiftler, en kötü nokta: radyal ışığın en yoğun yeri):** Kapışma başlıkları Sıradan 6,5 · Ranked 6,1 · Arkadaşla 6,3; alt yazılar 5,3–6,9; altın yetmiyor ok yazıları 7,2–8,3, alt yazı 6,8 (soluk tonla 4,4 çıktı, sekme yazısı tonuna alındı); VS rozeti 4,9 (20 px kalın); mod renkleri koyu kartta 9,2–13,2; günlük giriş bugün küçük yazı 5,0, sayı 5,6, soluk/çukur 7,8, "BUGÜN" 7,3, "YARIN" 10,4; Sen kartı 6,8, rakip 5,7; perde VS 9,6; oda kodu, sayaç, amber satırlar 11,8; hikâye kâğıdı etiketi 11,5; ikincil düğme 13,3. **En düşük ölçülen (muaf olmayan): 4,85** (VS rozeti). Kapalı düğme 3,25 (WCAG muaf, Dilim 1 ile aynı).

**Dış istek:** oyun hiçbir dış adrese istek göndermedi (sayfa başına 1 istek bilgisayardaki virüs koruma yazılımının eklemeye çalıştığı betik; tarayıcıda engellendi).

## 5. Kare süresi

Gerçek oyun ekranları, 390×844, 2×; `?cila=0` ve `?cila=1`; CPU 1× / 4× / 6× yavaşlatma; her biri **5 taze sayfa, ortanca**; ms; ses kapalı. Menü: Kapışma alt sayfasının açılışı (1,8 sn), deneme hakkı penceresi (1,8 sn), harita → bölüm sayfası (2,6 sn). **Koşu sırasında:** 33. bölüm koşarken ölçüm (pencere yok, 2,4 sn), duraklatmanın açılışı (1,8 sn), soru kartı (oyun alanı arkada akmaya devam eder, 2,4 sn), tanıtım kartı (1,8 sn).

| Ekran | Hız | kapalı: ortanca / p95 / >34 ms kare | açık: ortanca / p95 / >34 ms kare |
|---|---|---|---|
| Kapışma sayfası | 1× | 8,3 / 8,5 / 0 | 8,3 / 8,5 / 0 |
| | 4× | 8,3 / 16,7 / 2 · ikinci ölçüm 8,6 / 24,9 / 2 | 16,7 / 66,7 / 14 · ikinci ölçüm 8,6 / 24,9 / 4 |
| | 6× | 16,7 / 116,7 / 16 · ikinci 16,5 / 25,1 / 5 | 25,0 / 83,3 / 14 · ikinci 8,3 / 16,7 / 2 |
| Deneme hakkı | 1× | 8,4 / 16,9 / 0 | 8,4 / 16,8 / 1 |
| | 4× | 16,6 / 33,5 / 5 | 8,5 / 33,3 / 4 |
| | 6× | 16,7 / 58,3 / 10 | 16,5 / 41,6 / 7 |
| Bölüm sayfası | 1× | 8,3 / 8,5 / 1 | 8,3 / 8,4 / 1 |
| | 4× | 8,4 / 33,3 / 8 | 8,4 / 33,4 / 8 |
| | 6× | 8,4 / 41,7 / 8 | 16,6 / 91,7 / 15 |
| Koşu (pencere yok) | 1× | 8,3 / 8,4 / 0 | 8,3 / 8,4 / 0 |
| | 4× | 8,4 / 33,4 / 7 | 8,4 / 25,1 / 3 |
| | 6× | 16,6 / 66,6 / 18 | 16,7 / 75,0 / 19 |
| Koşu → duraklatma | 1× | 8,3 / 8,4 / 0 | 8,3 / 8,4 / 0 |
| | 4× | 8,3 / 8,5 / 1 | 8,3 / 8,8 / 3 |
| | 6× | 8,3 / 8,5 / 1 | 8,3 / 8,6 / 1 |
| Koşu + soru kartı | 1× | 8,3 / 16,7 / 0 | 8,3 / 8,5 / 0 |
| | 4× | 8,4 / 41,7 / 11 | 8,4 / 25,1 / 5 |
| | 6× | 8,5 / 33,3 / 6 | 8,5 / 41,7 / 11 |
| Koşu → tanıtım | 1× | 8,3 / 8,5 / 0 | 8,3 / 8,5 / 0 |
| | 4× | 8,3 / 8,6 / 1 | 8,3 / 8,7 / 1 |
| | 6× | 8,4 / 16,9 / 4 | 8,4 / 25,0 / 4 |

- **1×'te fark yok** (bütün ekranlarda ortanca 8,3–8,4, açık ve kapalı aynı). Duraklatma ve tanıtım koşuyu durdurduğu için 4× ve 6×'te de açılışları akıcı (p95 8,5–25).
- **4× ve 6×'te ölçüm gürültüsü büyük:** aynı ayarda tek tek p95 değerleri 9 ile 333 ms arasında (parantezli değerler ölçüm dosyasında). Yönü tutarlı bir fark yok: Kapışma 4× ilk ölçümde açıkken p95 67 çıktı; aynı ölçüm yeniden yapıldığında açık ve kapalı ikisi de 24,9; 6×'te ikinci ölçümde açık (16,7) kapalıdan (25,1) iyi. Kapışma kartlarındaki renkli ışık (gölge) ya da radyal zemin ayrı ayrı kapatılınca 4× p95 17,0 / 16,8, 6× 16,8 / 16,6: aynı aralık, tek bir kural sorumlu değil. Koşu ve soru kartında 4×'te açık daha iyi, 6×'te kapalı daha iyi çıktı; bölüm sayfasında 6× açık p95 92 (kapalı 42), aynı ayarın kapalı tek tek değerleri 33–250.
- **Koşu sırasında** (HUD ve oyun alanı aynı, değişen yalnız pencere): duraklatma ve tanıtım açılışında fark yok; soru kartı arkada oyun akarken 1× ve 4×'te açık hâli kapalıdan kötü değil.
- Telefon testinde (özellikle zayıf telefonda Kapışma sayfası ve bölüm sayfası) takılma görülürse önce Kapışma kartlarının renkli alt ışığı ve bölüm sayfasındaki yıldız parıltısı sadeleştirilir.

Ölçüm dosyaları: `scratchpad/g33d2/kare.txt`, `kare-kap.txt` (depoya girmez).

## 6. Anahtar açıkken hâlâ yarım boyalı görünen ekranlar

- **Bölüm haritası (arkada), Hikâye üst çubuğu, bölge tabelaları:** ahşap kiriş, krem tabelalar (sıradaki dilim). Bölüm sayfası C, arkasındaki harita eski.
- **Market ve Koleksiyon:** Aşama 3 panelleri (koyu, uyumlu); ürün alt sayfası Dilim 1 kabuğuyla.
- **Yarışma (Sıralama, Günlük, Kapışma şeridi), Profil, Ayarlar, pass sayfası:** üst çubuk ve bölüm etiketleri eski; satır kartları ve anahtarlar C. Pass kilidi penceresi C, arkasındaki pass sayfası eski.
- **Kapışma alt sayfasının arkası** (ana ekran) Dilim 1'den C; Kapışma maçının HUD'ı ve oyun alanı kapsam dışı (aynı).
- **Açılış, dil seçimi, giriş/tanıtım ekranı, pilot ve kapalı deneme bildirimi:** eski.
- Koşu içi göstergeler (HUD) ve oyun alanı bilinçli olarak aynı.

## 7. Açık noktalar

1. **Hikâye kâğıdı kısa ekranda kartın kaydırılan bölümünde:** 360×640 ve 375×667'de not satırı yapışkan düğmelerin üstünde ama ilk bakışta görünen alanın altında kalıyor (kaydırınca görünür; o boylarda PP ve "Market'te yeni" satırları da öyle). Örtme sorunu bitti; notun ilk bakışta görünmesi istenirse satır kartın üst bölümüne alınabilir (yerleşim kararı).
2. **Kapışma kartlarında odak çerçevesi:** sayfa açılınca odak ilk karta (Sıradan) gider ve klavye/erişilebilirlik için amber odak çerçevesi görünür; dokunmatikte görünmez. Masaüstü tarayıcıda Sıradan seçili gibi durabilir.
3. **Arkadaşla kartı mor zemini:** üç renk koyu zeminde ayrışıyor (görüntü `scratchpad/g33d2/_kapisma-uc-renk.jpg`); mor ışık yatay kartta soldan geldiği için diğer ikisinden biraz daha geniş görünüyor. Telefonda göze batarsa yoğunluk .32 → .24.
4. **Bilinen tutarsızlık (karar: olduğu gibi kalır):** v0.99.98'den önce 3★ alınmış zincirli bölümlerde madalya satırı "Ateşböceği 1/7" gösterebilir (oyun geniş kitleye açılmadı, kayıt tutulmuyor).
5. **EN:** "Bu haftaki ligin" → "This week's league", "{n}. yenileme:" → "Refill {n}:" (`screens.js` → `openHak` artık `tx` ile). Bu dilimde başka yeni Türkçe metin yok.
6. **Ses:** C'nin kapat ve hata sesleri eklenmedi (karar); yeni ses yok.
