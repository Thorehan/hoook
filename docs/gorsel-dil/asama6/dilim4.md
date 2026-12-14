# Aşama 6 · Fener ışığı (C) · Dilim 4: Market ve Koleksiyon (Görev 33, v0.99.103)

Dilim 1 (v0.99.100) belirteçleri ve kabuğu (ürün sayfasının kabuğu dahil), Dilim 2 (v0.99.101) pencere içlerini, Dilim 3 (v0.99.102) haritayı ve bölüm listesini getirdi; Market ve Koleksiyon yarım boyalı kalmıştı (kartlar Dilim 1'in koyu mat kartı, ama mor ekran zemini, mor ve mavi resim kutuları, 2 px koyu kontur, krem fiyat hapları, mor tür çipleri). Bu dilimde ikisi ve ürün sayfasının içi C'ye geçti. Öntanımlı görünüş yine **değişmedi**: hepsi `?cila=1` anahtarının arkasında (`css/cila.css` → "Dilim 4" bölümü, her kural `html.cila` altında). JS değişmedi; küçük resimler (`img`), haftanın ürünündeki Çıra, Koleksiyon sahnesi ve ürün önizlemesi (tuvaller) aynı.

## 1. Yöntem

- **İlke:** yaklaşım C §5, "önemli olan aydınlanır, gerisi loş kalır". Market'te ışık kaynağı haftanın ürünü; Koleksiyon'da seçili kart (ve tuvaldeki Çıra'nın ışık konisi). Gerisi koyu mat yüzey, 1 px sıcak çizgi, 2 px taban. Yerleşim, metin, işlev, kaydırma ve dokunma alanları aynı.
- **Belirteçler:** iki ekranda (`#ekDolap.e3`, `#ekKoleksiyon.e3`) `--g-*` C'ye döner (Dilim 1'in boyanan yüzeyler kalıbı): panel `#1b1522`, panel2 `#120e17`, krem `#f3e7d3`, soluk `#ada1b9`, kontur `#09070d`, taban `0 2px 0`, başlık ve düğme yazısı 700. Ekran zemini `#0a080e`, üstten çok hafif sıcak ışık.
- **Nadirlik renkle ayrılır, yüzey koyu kalır** (`--c-nd` renk üçlüsü, `--c-nd-yazi` açık ton, `--c-nd-a` ışık gücü; `.n-*` ve `.nd-*` sınıflarına bağlı):
  - resim kutusu (`.m3-res`): kendi renginde 1 px kenar (.42) ve üstten radyal ışık, altında `#15101b`;
  - rozet (`.nd`): biçim aynı renkte (daire, eşkenar dörtgen, altıgen, yıldız, bayrak; kontur `#09070d`), yazı açık tonu; resmin üstündeki hap koyu (`rgba(9,7,13,.84)`), kenarı nadirlik renginde;
  - Sıradan ve başlangıç nötr (ışık yok, kenar sıcak çizgi); **Efsane** tek hâleli nadirlik (`0 0 14px -5px` altın ışık);
  - renkler: Nadir `79,179,255` / yazı `#93d1ff`, Destansı `176,124,255` / `#cfb4ff`, Efsane `255,207,63` / `#ffd980`, bölge ödülü `159,214,122` / `#bfe6a4`, Sıradan `#c3bad3`.
- **Durum ışıkla ve biçimle** (renk tek başına durum anlatmaz):
  - fiyat hapı: çukur zemin, krem sayı, ince sıcak çizgi (vurgu değil; tek vurgu ürün sayfasındaki AL); yetmez ve satılmaz (`.fy.kilit`: ETKİNLİK, HAFTASI GELİNCE, IŞIK n, lig, SEZON, BÖLGE) loş `#8f839c`;
  - SENDE: zeminsiz, kesik çizgili soluk; KUŞANILDI (tik ikonlu, `:has(svg)`): amber yazı `#ffd59c`, sıcak kenar, içte hafif ışık;
  - kilitli ürün kartı: loş çukur, ad `#8f839c`, resim kenarı sönük, hâle yok (kilitli Efsane de loş);
  - Koleksiyon şeridi: seçili kart ışık kaynağı (üstten sıcak ışık, parlak kenar, dış hâle, altta 2 px kor çizgi); kuşanılı: amber tik dairesi ve açık resim kenarı; kilitli: loş çukur, ad `#8f839c`; seçili + kilitli: kenar ve kor çizgi seçili, zemin loş.
- **Diğer parçalar:** bölüm başlıkları (`.m3-bas h3`) amber etiket; haftanın ürünü kartı sol üstten sıcak ışık, üst kenarda ince ışık çizgisi, hafif dış hâle; "Yeni" noktası ve indirim şeridi kor ışık; kutu çubuğu dolunca kor, video merdiveninde izlenen sönük amber, sıradaki kor; bugünlük biten kart loş çukur; olasılık ve boş vitrin kutusu çukur, kesik ince çizgi; raf/tür çipleri Dilim 1 sekme kalıbı (edilgen çukur + `#d9ccb8`, seçili ışıklı + altta kor çizgi); yapışkan çip çubuğunun arkası sayfa zemini; üst haplar loş.
- **Ürün sayfası içi:** önizleme tuvalinin kenarı ince çizgi (tuval aynı); "Nereden kazanılır?" kutusu çukur; `#urunVideo` ("Video izle, %50 indirim") yazısı krem (arayuz.css'te krem düğme için koyu yazıydı, koyu ikincil düğmede okunmazdı); kapalı AL ("n eksik", KUŞANILDI, Satılmaz) yazısı `#8f839c` (bilgi taşıdığı için kapalı yazıdan bir ton açık).
- **Kaydırma akıcılığı:** ızgara ve şeritte filtre yok (E ikonlarına Dilim 1'in kenar filtresi bu iki ekranda uygulanmaz); bulanık ışık yalnız tek tük öğede (haftanın ürünü, seçili kart, seçili çip, Efsane kenarı, "Yeni" noktaları).
- **Hareket:** yeni keyframe ve geçiş yok; basışta 2 px oturma (Dilim 1). Hareket azaltmada çip ve kart basışında kayma da yok. Yeni ses yok (sessiz bir an yok: dokunuş, satın alma ve kuşanma seslidir).
- **Büyük yazı:** iki ekranda bugün büyük yazı kuralı yoktu (küçük etiketler 12 px kalıyordu). Anahtar açıkken `html.cila.buyuk-yazi` altında: etiketler (bölüm başlığı sağı, tür, süre, olasılık, not, video kartı alt yazısı, bakiye, yardım, Koleksiyon açıklama alt satırı) 14/18, ürün adı 16/21, Koleksiyon açıklaması 15/19, şerit kartı adı 13/16. Yukarıdaki kurallar yalnız ağırlık ve renk verir, boy vermez (Dilim 3'teki ezme hatası olmasın).

## 2. Kapsam

| Parça | Önce (anahtar açık, v0.99.102) | C |
|---|---|---|
| Ekran zemini | mor radyal `#1d1535 → #100b1d` | `#0a080e`, üstten hafif sıcak ışık |
| Başlık, haplar | Baloo 800, panel hap 2 px kontur | 700; loş hap, 1 px sıcak çizgi |
| Haftanın ürünü | koyu kart | ışık kaynağı: sıcak ışık, üst ışık çizgisi, amber etiket |
| Resim kutusu | mor/mavi degrade, 2 px koyu kontur | koyu, nadirlik renginde 1 px kenar + üstten ışık; Efsane hâle |
| Nadirlik rozeti | krem yazı, koyu hap 2 px kontur | yazı nadirlik açık tonu, hap kenarı nadirlik renginde |
| Fiyat hapı | krem hap, koyu yazı | çukur hap, krem sayı; yetmez/satılmaz loş; SENDE kesik çizgi; KUŞANILDI amber |
| Bölüm başlıkları | krem etiket | amber etiket |
| Kutu/video kartları, merdiven | krem/kor pipler | çubuk kor, izlenen sönük amber, sıradaki kor; biten kart loş |
| Olasılık, boş vitrin | mor yarı saydam, 1,5 px kesik | çukur, 1 px kesik sıcak çizgi |
| Raf ve tür çipleri | mor panel, seçili `#352b55` | çukur; seçili ışıklı + altta kor çizgi |
| Ürün sayfası içi | Dilim 1 kabuğu, iç mor/krem | önizleme çizgisi, yardım çukur, video düğmesi yazısı okunur |
| Koleksiyon açıklama kutusu | mor, 1,5 px kontur | koyu, 1 px çizgi; sende ise sıcak kenar; ilerleme çubuğu kor; bağlantı amber |
| Koleksiyon şerit kartı | mor panel, seçili 3 px kor halka | koyu mat; seçili ışık kaynağı + kor çizgi; kuşanılı amber tik; kilitli loş |

## 3. Denetim (anahtar açık)

**Yöntem:** Dilim 3 ile aynı: depoya girmeyen sürücü, başsız Chrome, geçici profil (iş bitince silindi), yerel sunucu, `?olcum_gonder=0&canli=0`, `*.workers.dev`, Firebase, googleapis ve gstatic istekleri engelli (engellenen tek dış istek virüs koruyucusunun sayfaya eklediği betik). Denetim yalnız görünen ve en üstteki öğeleri sayar: 44 px altı dokunma hedefi, kesik ya da taşan yazı (satır kırpmalı öğelerde dikey kesik de), JS hatası. Kendiliğinden yatay kayan şeritlerde (raf çipleri, Koleksiyon şeridi) ekran dışında kalan öğeler taşma sayılmaz.

**Sahneler (25):** Market üst (haftanın ürünü), günlük vitrin, Video ile (kutu, ateşböceği merdiveni, olasılıklar), raflar (Karakter, Kanca 90 ateşböceğiyle, Uçuş izi), Market altı (kilitli Efsane'ler, SENDE, KUŞANILDI, not), boş cüzdan (20); ürün sayfası: AL, "n eksik" + "Nereden kazanılır?", Kuşan, KUŞANILDI, "Video izle, %50 indirim", "Alındı ve kuşanıldı" + "Koleksiyon'da gör", Satılmaz (Efsane); Koleksiyon: karakter (kuşanılı seçili), kilitli Destansı (Market'te · fiyat), Efsane (sezon), sende (Kuşan), kanca, uçuş izi ışık seviyesiyle (ilerleme çubuğu), "Yeni" noktalı iz, çerçeve ve rozet (boş şerit notu), lig ödülü (Haftalık bağlantısı).

| Çekim | Boylar | Sayı | 44 px altı | Kesik/taşan | JS hatası |
|---|---|---|---|---|---|
| TR | 360×640, 375×667, 390×844, 430×932 | 100 | 0 | 0 | 0 |
| EN | aynı dört boy | 100 | 0 | 0 | 0 |
| Büyük yazı TR | 360×640, 390×844 | 50 | 0 | 0 | 0 |
| Büyük yazı EN | 360×640 | 25 | 0 | 0 | 0 |
| Hareket azaltma | 360×640, 390×844 | 50 | 0 | 0 | 0 |

Makine çok yüklüyken (dört grup paralel) yedi çekimde betikler yarıda yüklendi ya da önceki tarayıcı profili kilitliydi; bunlar sayılmadı, tek başına yeniden çekildi, temiz. Birleşik görüntülerde yükleme ekranı yok (kontrol edildi).

Büyük yazı: iki ekranda bugün büyük yazı kuralı yok. Anahtar açıkken küçük etiketler büyür (§1); yeni kurallar boy vermediği için `arayuz.css`'in ortak büyük yazı boyları da ezilmez.

## 4. Piksel kanıtı (anahtar kapalı)

**Yöntem** Dilim 1–3 ile aynı: eski sürüm v0.99.102 (`git archive 429260d`, ayrı yerel sunucu) ve yeni sürüm aynı tohum kaydıyla, `?cila=0`; sabit `Date`, tohumlu `Math.random`, çekimde `performance.now` sabit, CSS animasyonları son hâlde, tuvaller gizli, sürüm etiketi maskeli; her sahneden önce `localStorage` temiz; PNG. Eski ve yeni ikişer kez çekildi. Yeni sürümün ilk geçişinde bir çekim (Market üst, 390) yükleme sayfasında kaldı; sayılmadı, ikinci geçişte temiz.

**Kapsam:** §3'ün 25 sahnesi × 2 boy (390×844, 360×640) = 50 ekran (Market, ürün sayfasının yedi durumu, Koleksiyon'un on sahnesi).

**Sonuç: 50/50 ekranda fark 0** (eski–eski de 0). Anahtar kapalıyken `css/cila.css` hiç yüklenmez ve JS değişmedi; Dilim 1–3 ekranları bu sürümde etkilenmez (değişen tek şey `cila.css` ile sürüm dizgileri).

## 5. Kontrast (AA)

`kontrast4.py` (54 çift, yarı saydam katmanlar alttaki zeminle karıştırılarak; çalışma klasöründe). **Muaf olmayan en düşük 5,17:1:** `#8f839c` kapalı zemin `#17121c` üstünde (yetmeyen fiyat, satılmaz hapı, kapalı AL yazısı "n eksik"). Diğerleri: kilitli ürün/kart adı 5,35; haftanın ürünü süresi 5,29; Koleksiyon seçili kart adı 6,96; SENDE ve tür soluk 7,29; KUŞANILDI 9,34; nadirlik yazıları 9,59 (Sıradan) – 13,8 (Efsane); seçili çip 12,7; fiyat sayısı 15,6. Muaf: küçük resimler ve tuvaller (değişmedi) ile yalnız süs olan çizgiler (resim kenarı, kart çizgisi).

## 6. Kare süresi

**Yöntem:** `kareM.js` (çalışma klasöründe), 390×844, rAF kare aralığı; her ölçüm taze sayfa (aynı kayıt), işlemci yavaşlatması 1×, 4×, 6×; her hücre 5 sayfanın ortancası. Kaydırmada her karede `scrollTop`/`scrollLeft` rAF ile değişir (1,6 sn ileri, 1,6 sn geri; ölçüm makinesinin ekranı 120 Hz, 8,3 ms = tam hız).

| Sahne | CPU | kapalı: ortanca / p95 / >34 ms | açık: ortanca / p95 / >34 ms |
|---|---|---|---|
| Market açılışı | 1× | 8,3 / 8,4 / 1 | 8,3 / 8,4 / 2 |
| Market açılışı | 4× | 8,3 / 8,4 / 1 | 8,3 / 8,4 / 1 |
| Market açılışı | 6× | 8,3 / 16,7 / 1 | 8,3 / 16,7 / 3 |
| Market dikey kaydırma (1430 px, aşağı ve yukarı) | 1× | 8,3 / 8,4 / 0 | 8,3 / 8,4 / 0 |
| Market dikey kaydırma (1430 px, aşağı ve yukarı) | 4× | 8,3 / 8,4 / 0 | 8,3 / 8,4 / 0 |
| Market dikey kaydırma (1430 px, aşağı ve yukarı) | 6× | 8,3 / 8,4 / 0 | 8,3 / 8,4 / 0 |
| Koleksiyon açılışı (sahne tuvali) | 1× | 8,3 / 8,4 / 1 | 8,3 / 8,4 / 1 |
| Koleksiyon açılışı (sahne tuvali) | 4× | 8,3 / 8,4 / 1 | 8,3 / 8,4 / 2 |
| Koleksiyon açılışı (sahne tuvali) | 6× | 8,3 / 16,7 / 2 | 8,3 / 16,7 / 4 |
| Koleksiyon şeridi yatay kaydırma (955 px) | 1× | 8,3 / 8,4 / 0 | 8,3 / 8,4 / 0 |
| Koleksiyon şeridi yatay kaydırma (955 px) | 4× | 8,3 / 8,4 / 0 | 8,3 / 8,4 / 0 |
| Koleksiyon şeridi yatay kaydırma (955 px) | 6× | 8,3 / 8,4 / 0 | 8,3 / 8,4 / 0 |

Açık ve kapalı aynı sınıfta: kaydırmada iki tarafta da ortanca ve p95 tam hız (6×'te tek tük 17 ms sayfa, iki tarafta da); açılışta 6×'te p95 iki tarafta 16,7. Açılışta 34 ms üstü kareler ekranın ilk çizimi (kapalı 1–2, açık 1–4; 6×'te açıkken 2 kare fazla, ilk çizimde, ~250 karenin 3–4'ü). Uzun ızgarada filtre olmadığı için kaydırma maliyeti değişmedi.

## 7. Testler

Hepsi yerel; gerçek sunucuya istek yok.

- `node tools/kontrol.js`: Tamam, sürüm etiketi **0.99.103** (`timeout 100` ile).
- 0 dönenler: online, deneme, ekonomi, gorev, pass, oda-cekirdek, gecis, pilot, hover, ad-dil, hayalet, yildiz.
- bot, nisan, spam, oyuncu: çıktılar v0.99.102 ile **bayt bayt aynı**.
- oda-test: tek başına, sırayla: yeni 0 ("Tamam: hata yok", 48/48 maç), eski (v0.99.102) 0; çıktılar aynı.

## 8. Görüntüler

Çalışma klasöründe (depoya girmez), `C:\Users\toreh.DESKTOP-HI2O4OQ\AppData\Local\Temp\claude\s\591499435996\scratchpad\g33d4\`:

- `_tr390x844.jpg`, `_en430x932.jpg`, `_tr360.jpg`, `_buyuk360.jpg`, `_buyuk-en360.jpg`, `_az360.jpg`: §3'ün 25 sahnesi, anahtar açık.
- `_market-once-sonra.jpg`, `_koleksiyon-once-sonra.jpg`: anahtar kapalı ve açık yan yana (390×844).
- `_nadirlik.jpg`: nadirlik renkleri, Market ve Koleksiyon kartları, anahtar kapalı ve açık.

## 9. Anahtar açıkken hâlâ yarım boyalı ekranlar ve açık noktalar

- **Hâlâ yarım boyalı (sıradaki dilim):** Yarışma, Profil, Ayarlar içi, pass ve Görevler (Dilim 1'in kabuğu var, içleri bugünkü mor/krem).
- **Bilerek dokunulmayanlar:** ürün önizleme tuvali (`#urunOnizleme`, ışık konisi kendi çizimi; yalnız çevresine ince çizgi) ve kutu penceresi (Dilim 2) aynı; Koleksiyon sahnesi ve küçük resimler aynı.
- **Önceden var olan:** Çerçeve ve Rozet sekmesinde boş şerit notu ("Henüz … yok") kayan şeridin sonunda, 360'ta yarısı ekran dışında başlar (şerit kaydırılınca okunur; anahtar kapalıyken de aynı).
- **Odak çerçevesi:** ürün sayfası ilk açıldığında "Vazgeç" ya da "Koleksiyon'da gör" çevresinde Dilim 1'in odak çerçevesi görünür (programla odak verilen düğme; dokunmatikte `:focus-visible` çoğu zaman tetiklenmez). Telefon testinde bakılmalı.
- **Büyük yazıda** Koleksiyon'da uzun adlı kilitli eşyada nadirlik ve tür iki satıra kırılabilir (kesik değil).
- Yeni Türkçe metin yok (`en.js` değişmedi); yeni dosya yok; yeni ses yok.
