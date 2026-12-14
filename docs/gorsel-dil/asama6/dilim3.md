# Aşama 6 · Fener ışığı (C) · Dilim 3: harita ve bölüm listesi (Görev 33, v0.99.102)

Dilim 1 (v0.99.100) belirteçleri ve kabuğu, Dilim 2 (v0.99.101) pencere içlerini getirdi; Hikâye haritası ve bölüm listesi Askıda kalmıştı (ahşap kiriş, krem tabela, ip, çivi, salınım). Bu dilimde ikisi de C'ye geçti. Öntanımlı görünüş yine **değişmedi**: hepsi `?cila=1` anahtarının arkasında (`css/cila.css` → "Dilim 3" bölümü, her kural `html.cila` altında). Harita DOM'dur; tuvalde yalnız Çıra ve ipi çizilir (`#hrCira`), ona dokunulmadı. Anahtardan bağımsız iki küçük düzeltme ve bir ton ayarı Fable'ın kararıyla aynı sürüme girdi (§5).

## 1. Yöntem

- **İlke (yaklaşım C §5):** "tabelalar fener; açık bölge yanar, kapalı loş". Askıda parçaları (ahşap kiriş, eğik krem tabela, ip, çivi, salınım) haritadan ve listeden kalkar; yerine koyu mat yüzey, 1 px sıcak çizgi, durum için ışık. Yerleşim, metin, işlev, kaydırma ve dokunma alanları aynı.
- **Durum ışıkla, bölge renkle:** bir bölümün durumu renge değil ışığa ve biçime bağlı, bölge rengi yalnız ayırt etmek için ince vurgu:
  - kilitli: loş çukur halka, numara `#8f839c`, kilit rozeti
  - geçilmiş: 3 px kor halka `#ff9a4d`, numara krem
  - 3★: altın halka `#ffd27a` ve içte sıcak ışık
  - sıradaki: kor dolgu (`--c-vurgu`) + hâle + yavaş nefes alan ışık (`cHaleNefes` 2,8 sn, yalnız `opacity`); haritada tek ışık kaynağı
  - yıldız kapısı (pilot 18): kesik amber kenar, "… yıldız daha" koyu hap
  - yıldızlar: boş `rgba(243,231,211,.1)` + sıcak kontur, dolu `#ffbf5a`
- **Bölge vurgusu** `--hr-v` (`data-bolge`; listede `screens.js` → `groupOf` artık `bolge` döndürür, yalnız öznitelik): Taş `#b9d3cc`, Maden `#ffc58a`, Kristal `#cdb6ff`, Kule `#9cc6ff`, Sarnıç `#7fe6d6`. Haritada tabelanın üst kenarındaki 2 px ışık çizgisi, adı ve tabelanın altındaki hafif ışık; listede bölge başlığı, yanındaki parlayan nokta ve ilerleme çubuğu. Duvarın bölge tonları (`--hr-renk`) korunur, üstüne gece örtüsü (`rgba(9,7,13,.5)`) ve kenar karartması gelir.
- **Kaydırma akıcılığı:** uzun haritada yol (`.hr-ipler`) ve tekrarlanan halkalarda filtre yok (geniş saydam çizgi + ince parlak çizgi); bulanık ışık yalnız tek tük öğede (sıradaki halka, bölge tabelaları, açılış ve öğretici işaretleri). E ikonlarının kenar filtresi kilit ikonlarına uygulanmaz.
- **Hareket:** salınım yok. "Karanlık" tabelası artık 150 px iple inmiyor, 10 px kayarak solar (`--c-e-cikis`, aşma yok); "Sıradakine dön" eğilmeden ve aşmadan kayar; açılış tabelasının "sallanması" yerine tek kısa ışık (`cParla`); bölge feneri yanınca `cTabelaYan`. Hareket azaltmada hepsi kapalı. Yeni ses yok (sessiz bir an yok).

## 2. Kapsam

| Parça | Askıda | C |
|---|---|---|
| Üst çubuk | ahşap kiriş, ipli eğik krem "Hikâye" | koyu şerit, alt kenarda 1 px çizgi, düz başlık (Baloo 700 26 px) |
| Yıldız hapı, Liste | krem hap, eğik krem düğme | çukur hap + amber yıldız; C ikincil düğme |
| Sarnıç yol sekmeleri (`?sarnic=1`) | ipli eğik sekmeler | düz sekme; etkin olana ışık ve alt kenarda kor (Sarnıç'ta turkuaz) çizgi |
| Kuyu duvarı | bölge tonlu tuğla | aynı ton, üstünde gece örtüsü, soluk tuğla izi |
| Bölge sınırı ve tabelası | ahşap kiriş, krem tabela, çivi | ince ışık çizgisi; koyu mat kart, üstte bölgenin renginde ışık çizgisi |
| Bölge bitti, "İkinci yolculuk" | fener ikonu | tabelaya sıcak ışık; büyük tabela amber |
| Yol | krem ip | geçilen kor ışık, sonrası loş noktalı |
| Halkalar | renkli halka | §1'deki durumlar |
| Açılış tabelaları, öğretici, kiriş altı hap | ipli eğik krem kart, sallanma | koyu kart, kilitli loş, açılınca sıcak ışık; Ranked kırmızı, Sarnıç turkuaz kalır |
| Bölüm sayfasındaki açılış hapı | sarı eğik hap | koyu hap, amber yazı |
| "Karanlık", "Sıradakine dön", "Dokun, hemen başla" | iple inen tabela, eğik turuncu düğme | koyu kart, C ana düğme, loş şerit |
| Bölüm listesi | ahşap kiriş, ipli kartlar | koyu sayfa, özet kartı, bölge başlığı kendi renginde, ip ve çivisiz kartlar (sıradaki ışıklı, 3★ sıcak, kilitli loş), C "Git", sade not |

## 3. Denetim (anahtar açık)

**Yöntem:** depoya girmeyen sürücü, başsız Chrome, geçici profil (iş bitince silindi), yerel sunucu, `?olcum_gonder=0&canli=0`, `*.workers.dev`, Firebase, googleapis ve gstatic istekleri engelli (çekimlerde engellenen tek dış istek virüs koruyucusunun sayfaya eklediği betik). Denetim yalnız görünen ve en üstteki öğeleri sayar: 44 px altı dokunma hedefi, kesik ya da taşan yazı, JS hatası.

**Sahneler (18):** ilk bölge (4 geçilmiş, kademeli açılış tabelaları ve "Yeni" işaretleri), orta (44 geçilmiş, Kristal Mağara), ilk yolculuğun sonu (81), ikinci yolculuk başı (85) ve ortası (121), en tepe (166), "Karanlık" tabelası, "Sıradakine dön" (aşağı ve yukarı), "Dokun, hemen başla", pilot (`?pilot=1`, 1–17 geçilmiş) ve yıldız kapısı sayfası, Sarnıç iki yol (`?sarnic=1`), ilk bölgede bölüm sayfası; liste (orta, ilk bölge, "Eksik hedefler", üst, alt).

| Çekim | Boylar | Sayı | 44 px altı | Kesik/taşan | JS hatası |
|---|---|---|---|---|---|
| TR | 360×640, 375×667, 390×844, 430×932 | 72 | 0 | 0 | 0 |
| EN | aynı dört boy | 72 | 0 | 0 | 0 |
| Büyük yazı | 360×640, 390×844 | 36 | 0 | 0 | 0 |
| Hareket azaltma | 360×640, 390×844 | 36 | 0 | 0 | 0 |
| §5: sonuç kartı + hikâye kâğıdı, Kapışma sayfaları (açık ve kapalı) | dört boy | 40 | 0 | 0 | 0 |

Makine çok yüklüyken iki çekimde (EN ilk 360, büyük yazı bölüm sayfası 360) betikler yarıda yüklendi; ikisi tek başına yeniden çekildi, temiz.

Büyük yazı: `cila.css` listedeki yazı boylarını yeniden yazdığı için `ekranlar.css`'teki büyük yazı boyları (`.ozet-satir`, `.not` 16, `.bgrup-ust span` 14, `.bkart b` 17, `.etiket` 12,5 px) `html.cila.buyuk-yazi` altında yeniden verildi.

## 4. Piksel kanıtı (anahtar kapalı)

**Yöntem** Dilim 1 §3 ve Dilim 2 §3 ile aynı: eski sürüm v0.99.101 (`git archive 6fcd532`, ayrı yerel sunucu) ve yeni sürüm aynı tohum kaydıyla, `?cila=0`; sabit `Date`, tohumlu `Math.random`, çekimde `performance.now` sabit, CSS animasyonları son hâlde, tuvaller gizli, sürüm etiketi maskeli; PNG. Eski sürüm en az iki kez çekildi. Makine çok yüklüydü (başka uygulamalar %100 işlemci); yükleme ekranında kalan ya da betiği yarıda yüklenen çekimler sayılmadı, o ekranlar yeniden çekildi (yeni ve eski 3–4 kez).

**Kapsam:** 58 ekran × 2 boy (390×844, 360×640) = 116 çekim: Dilim 1'in 6 ekranı (ana ekran, bildirim, Ayarlar, Yarışma, Market, Koleksiyon), Dilim 2'nin 34 ekranı (ürün sayfası dahil) ve bu dilimin 18 harita/liste sahnesi. Hikâye kâğıdı ve sonuç kartı ayrıca 375×667 ve 430×932.

**Sonuç:**

- **Harita ve liste (36 çekim): fark 0.** Anahtar kapalıyken harita ve liste bayt bayt aynı (liste gruplarına eklenen `data-bolge` özniteliği görünüşü değiştirmez).
- **Dilim 1 ve 2 ekranları: fark 0**, şu üç grup dışında:
  - **Bilinçli istisna 1, hikâye kâğıdı (§5.1):** yalnız 360×640, 375×667, 390×844'te 33. bölüm sonucu yeni bölge notuyla; **430×932'de fark 0**.
  - **Bilinçli istisna 2, Kapışma odağı (§5.2):** Kapışma sayfası, Mod seç, Altın yetmiyor, Arkadaşla (her biri 360 ve 390): yalnız ilk kartın (ilk düğmenin) çevresindeki odak çerçevesi kalktı (fark kutusu tam o kartın çevresi, başka piksel yok). Oda kodu sayfası aynı (fark 0).
  - **Zamana bağlı, eski–eski de farklı:** Kapışma perdesi (arama ve eşleşme), "Maçtan çık?" (gerçek zamanlı eşleşme akışı: arama sayacı, geri sayım, yarış başlamış ya da başlamamış; eski sürümün kendi tekrarları da aynı bölgelerde farklı), kutu 390 (5 piksel, en çok 1/255 degrade gürültüsü), sonuç kartı 375/430 (gerçek zamanlı koşu süresi rozeti; 360/390 yeniden çekimde 0).

Görüntüler: hikâye kâğıdı önce/sonra `_kagit-once-sonra.jpg`, Kapışma odağı `_kapisma-odak-once-sonra.jpg` ve `_kapisma-odak-b.jpg`, harita anahtar kapalı/açık `_harita-once-sonra.jpg` (çalışma klasöründe, depoya girmez).

## 5. Fable'ın üç kararı (anahtardan bağımsız, aynı sürüm)

**5.1 Yeni bölge notu ilk bakışta (game.js → `kagitIceri`, `sonucKagit(L, yer)`).** Dilim 2'de kısa ekranlarda kâğıt sonuç kartının içine satır olarak inmişti ama düğmelerin hemen üstüne, yani kartın en altına; ilk bakışta görünmüyordu. Artık ödül satırının (`.odul-hesap` ya da `.odul-satir`) hemen altına, madalya kutularının üstüne konur (`sonucKagit` ikinci parametre `yer`; yoksa eskisi gibi düğmelerin önü). 430×932'de kâğıt kartın üstünde kalır, değişmez (fark 0). Anahtardan bağımsız (Dilim 2 kâğıt istisnasının parçası). Düğmeler dört boyda ekranda, 44 px altı 0, kesik yazı 0 (anahtar açık ve kapalı). Piksel: yalnız bu ekran, 360/375/390.

**5.2 Kapışma alt sayfasında odak başlıkta (screens.js → `kapGorunum`, arayuz.css sonu).** Sayfa açılınca odak ilk karta (Sıradan) gidiyor, kart seçili gibi çerçeveli görünüyordu. Artık sayfanın başlığına (`h2`, `tabindex="-1"`, `preventScroll`) gider; başlık çerçevesiz (`#kapKatman .kap-gorunum h2[tabindex="-1"]:focus { outline: none; }`), hiçbir kart seçili görünmez. Kapışma, Mod seç, Altın yetmiyor ve Arkadaşla sayfalarında; oda kodu sayfası bugünkü gibi giriş kutusuna odaklanır. Denetim (CDP, anahtar kapalı ve açık): açılınca odak başlıkta, Tab ile ilk gelen sırasıyla Sıradan, Yarış, Günlük Kuyu, Oda kur. `tools/` altındaki testlerin hiçbiri odak ya da `activeElement` kullanmıyor (oda, online, oda-çekirdek testleri 0). Anahtar kapalıyken amber/açık odak çerçevesi çekimlerden kalktı: §4'teki ikinci istisna.

**5.3 Arkadaşla mor ışığı .32 → .24 (css/cila.css, yalnız anahtar açık).** Kapışma kartlarında Arkadaşla'nın üstten radyal ışığı (`rgba(155,107,255,.32)` → `.24`), Sıradan ve Ranked ile denk. Anahtar kapalıyken dosya yüklenmez, piksel kanıtına etkisi yok. Görüntü `_arkadasla-32-24.jpg` (solda v0.99.101, sağda v0.99.102, ikisi `?cila=1`).

## 6. Kontrast (AA)

Yeni renk çiftleri 47; WCAG göreli parlaklık, saydam ışık katmanları zemin rengine karıştırılarak (en açık nokta). **Muaf olmayan en düşük: 5,35:1**, kilitli halka ve kilitli kart numarası `#8f839c` / çukur `#120e17` (kilitli öğe etkin değil, yine de AA). Listede sıradaki kartın numarası ilk denemede amber `#ffbf7a` idi, ışıklı zeminde 4,52:1 kaldığı için açık krem `#ffe2bf`'ye çekildi: 5,88:1. Sonrakiler: sıradaki kartın adı 5,99:1, öğretici "Yeni" 7,20:1, kor üstünde koyu yazı (sıradaki halka, "Sıradaki" etiketi, Git, "Sıradakine dön") en koyu uçta 7,28:1, soluk yazılar koyu kartta 7,29:1. Bölge renkleri koyu kartta 9,97 (Kristal) – 12,06:1 (Sarnıç), listede sayfa zemininde 11,13 – 12,91:1. Muaf: ikonlar ve süsler, kilit rozetinin içi, boş yıldız konturu.

## 7. Kare süresi

Başsız Chrome, 390×844, rAF kare aralığı; her satır 5 taze sayfanın ortancası (med, p95, 34 ms üstü kare sayısı). Sahneler: **açılış** (ana ekrandan haritayı aç, kamera sıradakine kayar, 2,4 sn), **harita kaydırma** (sıradakinden 1,6 sn yukarı ~1430 px, 1,6 sn geri; her karede `scrollTop` değişir), **liste kaydırma** (aynı, bölüm listesi). Makine ölçüm boyunca başka uygulamalarla %100 yüklüydü; mutlak değerler değil anahtar kapalı/açık farkı anlamlı.

| Sahne | CPU | kapalı med / p95 / >34 | açık med / p95 / >34 |
|---|---|---|---|
| açılış | 1× | 8,3 / 8,5 / 1 | 8,3 / 8,6 / 2 |
| açılış | 4× | 8,4 / 41,4 / 9 | 8,4 / 33,4 / 8 |
| açılış | 6× | 8,4 / 58,4 / 15 | 16,8 / 141,7 / 15 |
| açılış 6×, yeniden (3 tur, 3'er sayfa, sırayla açık/kapalı) | 6× | 8,4 / 41,7·33,4·33,3 / 12·8·6 | 8,4 / 41,7·33,5·25,0 / 9·9·5 |
| harita kaydırma | 1× | 8,3 / 8,5 / 0 | 8,3 / 8,4 / 0 |
| harita kaydırma | 4× | 8,4 / 24,9 / 4 | 8,3 / 16,7 / 1 |
| harita kaydırma | 6× | 16,6 / 33,3 / 7 | 8,4 / 25,0 / 4 |
| liste kaydırma | 1× | 8,3 / 8,4 / 0 | 8,3 / 8,4 / 0 |
| liste kaydırma | 4× | 8,3 / 8,4 / 0 | 8,3 / 8,4 / 0 |
| liste kaydırma | 6× | 8,3 / 8,5 / 0 | 8,3 / 8,5 / 2 |

İlk 6× açılış ölçümündeki açık tarafın kötü sonucu (p95 141,7) sayfalardan üçünde tek seferlik yük sıçramasıydı (p95 233/142/258 ama 50/117); açık ve kapalı sırayla üç tur yeniden ölçüldüğünde iki taraf aynı (açık biraz daha iyi). Kaydırmada açık taraf kapalıdan kötü değil: yolda ve tekrarlanan halkalarda filtre olmaması ve bulanık ışığın tek tük öğede kalması bunun için.

## 8. Testler

`node tools/kontrol.js` 0.99.102 tamam (makine yüklüyken 100 sn sınırını aştı, sınırsız çalıştırmada çıkış 0). Birim testleri 0: online, deneme, ekonomi, görev, pass, oda-çekirdek, geçiş, pilot, hover, ad-dil, hayalet, yıldız. `oda-test` tek başına, sırayla: 0. `bot`, `nisan`, `spam`, `oyuncu` (ve `oda-test`) çıktıları v0.99.101 ile bayt bayt aynı (mekanik değişmedi). Yeni Türkçe metin yok (sözlüğe ekleme gerekmedi), yeni dosya yok (sw.js aynı), yeni dış adres yok, yeni ses yok.

## 9. Anahtar açıkken hâlâ yarım boyalı ekranlar ve açık noktalar

- **Anahtar açıkken hâlâ Askıda:** Market, Koleksiyon (dolap), Yarışma sekmesinin içi (lig, sıralama, rekor duvarı), Profil, Görevler, pass şeridinin sayfası, Ayarlar'ın alt sayfaları (Dilim 1'de yalnız anahtarlar). Haritada Çıra ve ipi (tuval) bugünkü renklerde (krem ip `#efe2c4`); C'de zaten sıcak, dokunulmadı.
- **Bölüm sayfası (Dilim 2) ile harita arasında:** bölüm sayfasının açılış hapı bu dilimde C'ye geçti; sayfanın kendisi Dilim 2'den.
- **Açık nokta 1:** sıradaki halkanın nefes alan ışığı (`cHaleNefes`, 2,8 sn, yalnız opaklık) haritadaki tek sürekli hareket. Göz yoruyorsa sabit hâle bırakılabilir (hareket azaltmada zaten sabit).
- **Açık nokta 2:** bölge renkleri yalnız tabela kenarı, adı ve listede başlık/çubukta; duvar tonu Askıda'dan kalan `--hr-renk` üstüne gece örtüsü. Bölgeler telefonda yeterince ayrılmıyorsa örtü .5'ten .4'e indirilebilir.
- **Açık nokta 3:** kare süresi ölçümü masaüstü Chrome'da ve makine çok yüklüyken; ucuz Android'de telefon testi §121'deki kaydırma maddesi asıl ölçüdür.
