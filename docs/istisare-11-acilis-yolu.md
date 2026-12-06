# Açılış yolu · yaklaşım (İstişare 11, 06/12/2026)

Törehan'ın isteği: oyuncu açılış bölümüne varmadan orada ne açılacağını bilsin, yaklaştıkça hissetsin ("o bölüme gelmeden orada ranked açılacağını bilsinler"). Yön (a–f) Fable'ın onayından geçti; bu belge uygulamadan önceki yaklaşımdır. **Onaya kadar kod yok.**

Taslak görüntüler gerçek oyun ekranının üstüne çizildi (`docs/istisare-11/acilis-yolu-taslak.js`, yalnız önizlemede yüklenir, oyuna bağlı değil). Dört boyutta: `docs/istisare-11/ekran/acilis-yolu-{harita,sayfa,sonuc,kilitli-kart,an}-{360,375,390,430}.jpg`. Görüntülerdeki pembe "taslak" damgası çizimin parçası değildir.

## Bugün ne var

- Açılışlar (`screens.js` → `ACILIS`): Market 3, Görevler 5, Günlük ve Haftalık 10 (altın toplama da 10'da), Kutu 12, Ranked 36. Kapışma (sıradan) ve arkadaş odası ilk günden açık.
- Kilitli girişler v0.99.38'den beri gri, soluk, kilit rozetli; dokununca "N. bölümü geçince açılır · K bölüm kaldı" bildirimi. Rozette bölüm numarası yok.
- Açılış anı: Market, Görevler, Günlük/Haftalık, Kutu için ana ekranda tek bildirim ("Yeni açıldı: …") ve ateşböceği sesi. Ranked için "Ranked açıldı" kartı ve 30 altın.
- Haritada kilit perdesi: sıradaki bölümün 12 üstünden yukarısı karanlık (`HR_PERDE`). Bu yüzden 36. halka 24. bölüm geçilince görünür olur. Fable'ın "24'ten önce Ranked tabelası görünmesin" kuralı perdeyle kendiliğinden sağlanıyor, ek kural gerekmiyor.
- **Bulunan hata (v0.99.40'ta düzeltildi):** Kapışma alt sayfasında kilitli Ranked'e dokununca bildirim sayfanın arkasında kalıyordu (bildirim katmanı 40, sayfa 60). Bildirim artık sayfaların üstünde; bir sayfa açıkken ekranın üstünde çıkıyor, dokunulan kartı örtmüyor.

## Yeni mekanik öğreten bölümler haritada bugün nasıl işaretli

Haritada işaretli değiller. Haritadaki işaretler yalnız şunlar:
- güneş: bölge sonu (büyük halka);
- kâğıt: hikâye notu;
- taç: kraliçe ateşböceği.

Öğretme bölümün kendisinde oluyor:
- Bölümün adı mekaniğin adı: Hız Halkası, Kor Halka, Yay, Sarkaç, Döner Çark …
- Bölüm sayfasında ipucu yazısı var.
- Öğretici bölmede duvara yazılmış kısa yazılar var.
- Yeni şey ilk göründüğünde oyunu durduran tanıtım kartı çıkıyor ("Yeni" kartı, `save.seen`).

Öğretici bölmesi olan 21 bölüm var: 1, 4, 7, 10, 13, 16, 19, 20, 22, 25, 28, 31, 37, 41, 45, 49, 50, 53, 54, 55, 69.

**Önerim:** aynı askı dili "ileride yeni bir şey var" için de kullanılabilir.
- Biçim: sıradaki öğretici halkanın yanında küçük, renkli (gri değil) bir askı.
- İçinde yalnız yeni halkanın simgesi ve "Yeni" yazısı olsun. Ad yazılmasın; merak kalsın, adı bölüm sayfası söylesin.
- Sınırlar:
  - yalnız en yakın bir tanesi gösterilir;
  - perdenin altındaysa görünür, değilse görünmez;
  - bölüm geçilince kalkar.
- Sonuç kartındaki tek satır yalnız açılışlara ait kalır: iki satır olmasın.
- Bu ayrı bir onay maddesi; açılış yolu onaylanırsa ikinci adımda yapılabilir.

## a) Haritada asılı kilitli tabela

Görüntü: `acilis-yolu-harita-*.jpg` (33. bölüm geçilmiş, Ranked'e 3 kaldı).

- **Ne:** açılış bölümünün halkasının yanında, duvar çivisinden iple asılı küçük bir tabela.
- **Yer:** halka sağdaysa tabela solda, halka soldaysa sağda.
- **İçerik:** VS rozeti + "Ranked" + kilit + "36. bölüm".
- **Görünüş:** kilitliyken gri ve soluk, kilitli girişlerle aynı dil.
- **Bölüm geçilince:** tabela renklenir (Kapışma kırmızısı) ve bir kez salınır (`askiSavrul`; büyüme yok). Bundan sonra renkli kalır, kilit kalkar.
- **Hangi açılışlar:** her açılışa bir tabela. Market 3, Görevler 5, Günlük/Haftalık 10 ve Kutu 12 kendi simgeleriyle; aynı bölümdeki iki açılış tek tabelada. Perde 12 bölüm önden gittiği için en çok iki üç tabela aynı anda görünür.
- **Eski kayıt:** "hepsi açık" kayıtta ya da Ranked'i önceden açmış kayıtta tabela çizilmez.

## b) Tek "sıradaki açılış" satırı

**Sonuç kartında** (görüntü: `acilis-yolu-sonuc-*.jpg`, 27. bölüm geçildi):
- "Bölüm 28 ›" düğmesinin hemen üstünde tek satır: VS + "Ranked'e 9 bölüm kaldı · 36. bölüm".
- Yalnız Hikâye sonuç kartında. Günlük, Haftalık ve Kapışma sonuçlarında yok.

**Haritada:** üst kirişin hemen altında küçük hap: "Ranked'e 3 bölüm".

**Kurallar:**
- Yalnız en yakın açılış gösterilir:
  - 1–2 arası "Market'e N bölüm kaldı";
  - 3–4 arası Görevler;
  - 5–9 arası Günlük ve Haftalık;
  - 10–11 arası Kutu;
  - 12–35 arası Ranked.
- 36 geçilince satır ve hap kalkar.
- Son 3 bölümde ikisi de sarıya döner. Sarıya döndüğü ilk anda bir kez salınır, sonra durur.
- 430 px'te hap 37. halkanın üstüne biraz biniyor (görüntüde). Uygulamada hap kirişin içine, "Hikâye" tabelası ile yıldız sayacının arasına alınabilir. 360 px'te orada yer dar, o boyutta kirişin altında kalır.

## c) Kilitli girişler

Görüntü: `acilis-yolu-kilitli-kart-*.jpg` (27. bölüm geçilmiş).

**Kapışma alt sayfasındaki kilitli Ranked kartı:**
- Kilit ve "36. bölümde açılır" yazısı.
- Altında ilerleme çubuğu ve "27/36".
- Kart gri kaldığı için çubuk da gri görünüyor.
- İsterseniz çubuk griden muaf tutulup sarı kalabilir. Önerim: sarı kalsın; gri kartta tek renkli öğe gözü oraya çeker.

**Dokununca:** bugünkü bildirim yeterli: "Ranked 36. bölümü geçince açılır · 9 bölüm kaldı". v0.99.40 ile görünür oldu (yukarıdaki hata).

**Ana ekran etiketleri ve alt sekmeler:** kilit rozetine bölüm numarası eklenir (kilit + "3", "10" …). Rozet 22 px'ten 30 px'e genişler, yükseklik aynı.

## d) Açılış bölümünün sayfası

Görüntü: `acilis-yolu-sayfa-*.jpg` (35 geçilmiş, 36 sıradaki).

- Haritada 36'ya dokununca açılan bölüm sayfasında, başlığın altında sarı hap: VS + "Bu bölümü geçince Ranked açılır".
- Sayfa yalnız sıradaki bölüm için açılıyor (sıralı ilerleme), bu yüzden hap yalnız o an görünür.

## e) Açılış anı

Görüntü: `acilis-yolu-an-*.jpg` (tek kare; hareket notlarla).

1. Bölüm sonuç kartı bugünkü gibi; yalnız b)'deki satır bu kez yeşil yanar ve "Ranked açıldı!" der.
2. Ana ekrana dönünce bugünkü "Ranked açıldı" kartı (+30) gelir.
3. "Harika"ya basınca:
   - 30 altın, 5 sikke olarak kartın ortasından altın hapına uçar (0,6 sn, sikke başına kısa nota);
   - hap sayacı 0'dan 30'a sayar.
4. Ardından Kapışma etiketi:
   - gri kilitli değil zaten (sıradan açık); kısa sarı çerçeve yanar (0,8 sn) ve etiket bir kez salınır (`askiSavrul`);
   - iki notalık ses ve kısa titreşim.
5. Haritada 36'nın tabelası, harita bir sonraki açılışta renklenir ve salınır.

Diğer açılışlarda (Market, Görevler, Günlük/Haftalık, Kutu) bugünkü "Yeni açıldı" bildirimi kalır. Gri giriş renklenir, bir kez salınır, ses ve titreşim gelir. Hediye olmadığı için sikke uçuşu yok.

## f) Tırmanırken hiçbir şey

Hepsi yalnız harita, bölüm sayfası, sonuç kartı, Kapışma sayfası ve ana ekranda. Oyun sırasında yazı, simge ya da ses yok.

## Sınırlar

- Mekanik ve üretici değişmez (`gen.js` dokunulmaz).
- Eski kayıtlar ("hepsi açık") hiçbir işaret görmez. Ranked'i önceden açmış kayıt Ranked işaretlerini görmez.
- Büyüme yok, yalnız salınım ve kayma. Dokunma alanları değişmiyor: tabela ve hap dokunulamaz, yalnız bilgi. Kilitli kart zaten 44 px üstünde.
- Yeni metinler `js/dil/en.js`'e de girer:
  - "Ranked'e {n} bölüm kaldı" → "{n} levels to Ranked"
  - "Bu bölümü geçince Ranked açılır" → "Beat this level to unlock Ranked"
  - "{n}. bölümde açılır" → "Unlocks at level {n}"
  - "Ranked açıldı!" → "Ranked unlocked!"
  - Market, Görevler … için aynı kalıp.

## Uygulama (onaydan sonra)

- `screens.js`:
  - harita tabelası (`hrCiz`);
  - harita hapı;
  - bölüm sayfası hapı (`hrAc`);
  - kilitli kart çubuğu (`kapDoldur`);
  - rozet numarası (`kilitleriUygula`);
  - açılış anı (`acilisDuyur` + hediye kartı kapanışı).
- `game.js`: sonuç kartı satırı (`showLevelResult`, yalnız Hikâye).
- `css/arayuz.css`: yeni stiller.
- `en.js`: yeni metinler.
- Ölçüm gerekmez. `kontrol.js` ve birim testleri; dört boyutta ekran görüntüsü.

## Fable'a sorular

1. Sonuç kartı satırı Ranked'ten önceki açılışlarda da (Market 3, Görevler 5 …) çıksın mı? İstek "en yakın açılış" diyor, öyle yaptım. Bu durumda ilk 35 bölümün her sonuç kartında satır olur.
2. Öğretici bölüm işareti (yukarıdaki öneri) bu işe eklensin mi, sonraya mı kalsın?
3. Kilitli Ranked kartındaki çubuk gri mi kalsın, sarı mı?
