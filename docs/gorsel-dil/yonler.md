# Hoook görsel dil: üç yön (taslak, 08/12/2026)

Durum: **taslak, karar bekliyor.** Oyun koduna (js/, css/, index.html) dokunulmadı. Her şey kodla çizildi (HTML/CSS/SVG); dış görsel ve görsel üretimi yok, dış kaynak yalnız Google Fonts.
Zemin: `dokum.md` (bugünkü dil ve 27 tutarsızlık), `referans.md` (yön başına referanslar), `../istisare-5-ui.md` (Askıda Menü kararları).

## 0 · Dosyalar ve nasıl bakılır

| Dosya | Ne |
|---|---|
| `pano.html` | Tek dosya pano. Üstte yön (A/B/C), ekran ve dil (TR/EN) seçici; "Hepsi" bir yönün beş ekranını yan yana gösterir |
| `a-*.jpg`, `b-*.jpg`, `c-*.jpg` | Her yön × 5 ekran, 390×844: `ana`, `market`, `hud`, `kosu`, `ikon` |
| `a-ana-360.jpg` (+ `b-`, `c-`) | Ana ekran 360×640 (kısa Android) |
| `a-market-390-en.jpg`, `b-ana-390-en.jpg`, `c-hud-390-en.jpg` | İngilizce metinle uzunluk denemesi |

Yerelde: proje klasöründe `python -m http.server 8769`, sonra `http://localhost:8769/docs/gorsel-dil/pano.html`.
Parametreler: `?yon=a|b|c&ekran=ana|market|hud|kosu|ikon|hepsi`, `&cerceve=0` (yalnız ekran), `&w=390&h=844` (ekran ölçüsü), `&dil=en`, `&denetle=1` (44 px altı hedefleri kırmızı, kesik ya da taşan yazıyı sarı işaretler; sonuç sayfanın altında ve başlıkta).
Ekran görüntüsü: `chrome --headless=new --hide-scrollbars --force-device-scale-factor=1 --window-size=390,844 --screenshot=x.png "…/pano.html?yon=a&ekran=ana&cerceve=0&w=390&h=844"`. Not: Windows'ta Chrome'un en küçük pencere genişliği 390'dan büyük çıkabiliyor; `w`/`h` verilmezse sayfa daha geniş dizilir ve görüntünün sağı kesilir.

### Üç yönde ortak tutulanlar (adil karşılaştırma için)

- **Oyun çizimi aynı:** kuyu, halkalar, ateşböceği ışıkları, su ve Çıra (turuncu kor, tek büyük göz, camgöbeği atkı) üç yönde de aynı basit SVG; ürün resimleri de (oyunda canvas ile çizilir). Değişen yalnız arayüz katmanı.
- **Aynı içerik:** ana ekranda OYNA + Günlük, Görevler, Haftalık, Ödül; para (ateşböceği 1.240, altın 35); 5 sekmeli alt çubuk, OYNA ortada; Market'te haftanın ürünü (Buz Feneri, Efsane), 3 günlük vitrin ürünü (biri "Sahipsin"), kutu kartı (3 video, günde 2, olasılıklar).
- **İkon listesi aynı (30 ad), çizimler ayrı:** oyna, market, koleksiyon, yarışma, profil, ayarlar, ateşböceği, altın, kutu, video, kilit, tamam, kapat, geri, saat, madalya, kanca, fener, ip, su, hediye, ses açık, ses kapalı, paylaş, bilgi, akış, yükseklik, günlük, haftalık, görev (+ HUD için duraklat). Her yön kendi kuralıyla ayrı çizdi.
- **Bir anlam, bir ikon** (dökümdeki #18-22'nin çözümü): yükseklik yalnız `yükseklik`; Yarışma sekmesi `yarışma` (bayrak), Haftalık kendi ikonu; Kusursuz madalyası `kanca`; "Tekrar" düğmesi `geri` ikonunu kullanmaz (yalnız yazı).
- **Ateşböceği tek çizim** (döküm #1, #2, #5): her yönde para hapı, fiyat düğmesi, HUD, madalya ve ödülde aynı ikon; 22-46 px arası aynı çizim.
- **Hareket:** büyüme ve yakınlaşma yok. Salınım, kayma, aşağı inme ve titreme var. `prefers-reduced-motion` açıksa hepsi durur.
- **Durum yalnız renkle verilmez:** nadirlik, madalya, kapalı düğme ve "Sahipsin" her yönde şekil, desen ya da ikonla da ayrılır (§4).

---

## 1 · Yön A · Askıda Menü olgun

**His:** Kuyunun ağzına çakılmış ahşap kirişten iplerle sarkan çıkartma etiketler; her şey asılı, hafifçe sallanıyor. Bugünkü dilin aynısı, ama tek kontur, tek gölge, tek köşe ölçeği ve tek ikon ailesiyle toparlanmış hali.

**Şekil dili:** düz renk çıkartma; 3 px koyu kontur + 4 px aşağı kaymış sert gölge (bulanık gölge yok). Üç köşe ölçüsü: 6 px (çip, rozet), 12 px (düğme, kart), 20 px (büyük etiket, pano). ≤32 px öğelerde (HUD çipi, rozet) 2 px kontur + 2 px gölge. Etiket üstünde çivi deliği; askı türleri: tek ip (etiket), iki ip (pano, kart), zincir (bağlı alt etiket), çengel (vitrin ürünü çamaşır ipinde). OYNA alt kenarı bombeli büyük etiket.

**Palet**

| Rol | Hex | Not |
|---|---|---|
| Kontur, gölge, koyu yazı (tek) | `#15112a` | bugünkü `#1a0f2e` kalkar |
| Gece panel / ikincil panel | `#1c1838` / `#2a2350` | |
| Krem tabela, not, açık kart | `#fff4dc` | |
| İp | `#efe2c4` | |
| Kor: birincil eylem (OYNA, Devam, Başla) | `#ff7a2f` (koyu `#e0521b`) | |
| Ateşböceği sarısı: kazanılan, madalya | `#ffe066` | tek sarı; altın `#f5a524`/`#ffd24a` yalnız sikkede |
| Yeşil: satın al, onay | `#5fd38d` | |
| Mavi: video, Günlük, bilgi | `#5ec8ff` | |
| Mor: Haftalık, destansı | `#9b6bff` | |
| Pembe: bildirim sayacı, "YENİ" | `#ff6fa8` | |
| Soluk metin | `#b9b2dc` | |
| Ahşap kiriş | `#94653a` → `#74492a` | |
| Nadirlik | sıradan `#8ee59f`, nadir `#5ec8ff`, destansı `#b48cff`, efsane `#ffe066` | |

**Kontrast (WCAG):** koyu yazı / krem 16,8 · beyaz / gece 17,0 · soluk / gece 8,5 · koyu / yeşil fiyat 9,8 · koyu / sarı 14,1 · sarı bağlantı / gece 13,0 · ikincil `#6d6790` / krem 4,8. **Sorunlu:** beyaz / kor konturSUZ 2,6 ve beyaz / mavi 1,9. Kural: renkli zemin üstünde beyaz yazı yalnız ≥17 px Lilita ve 1,5-2,5 px koyu yazı konturuyla (yazı ↔ kontur 18,3); küçük yazı renkli zeminde hep koyu. `#e0521b` küçük yazı / krem 3,6 (tanıtım kartında "Yeni halka"): uygulamada `#c2410c`'a koyulaştırılmalı.

**Yazı:** başlık, düğme, sayı **Lilita One**; metin **Figtree 800**. İkisi de Google Fonts'ta latin-ext içeriyor; panoda ç ğ ı İ ö ş ü sorunsuz (bkz. görüntüler). Baloo 2 + kontur yazı katmanı (döküm #8, #27) kalkar.

**İkon ailesi kuralı:** 24 ızgara · dış kontur 2 birim `#15112a` · düz dolgu (degrade yok) · çizgi öğeleri "çift çizgi" (koyu 2 + renk 2,2 + koyu 2) · köşe 1,4-2 birim · 1,5 px sert gölge (CSS) · renk yalnız A paletinden. **Metafor:** ip, halka, kanca, kuyu: oyna = ip kuyruklu ok ucu, ayarlar = ipli makara dişlisi, yarışma = kuyu ağzında bayrak, koleksiyon = askıda atkı, saat = mum saati, paylaş = iple bağlı üç halka, bilgi = asılı etiket, haftalık = yedi düğümlü ip, kilit = demir gövde (sarı emoji kilidi değil), hediye = iple bağlı kese.

**Hareket dili:** etiketler ipinde ±1,8° salınır (3-4 s, her biri farklı fazda); dokununca savrulur (±7° → 0, 0,6 s); basınca gölge kapanıp 4 px iner; ekran açılışında etiketler yukarıdan iple iner (translateY); yükleniyor = ip ucunda sallanan kanca; tanıtım kartı iki uzun iple yukarıdan iner.

**Oyun çizimiyle uyum: yüksek.** Oyundaki Çıra ve halkalar da kalın koyu kontur + düz renk; arayüz aynı aileden. Tek fark kontur tonu (`karakter.js` `#1a0f2e`): uygulamada `#15112a`'ya çekilirse tam tek kontur olur.

**Artı:** onaylı yönün (İstişare 5) devamı, oyuncu alışkanlığı bozulmaz; en ucuz; 27 tutarsızlığın çoğu yalnız ölçü ve ikon birleştirmesiyle kapanır; düz renk, telefonda en hafif; kontur sayesinde oyun sahnesinin üstünde her zaman okunur.
**Eksi:** en az "yeni" görünen yön; düz çıkartma dili hybrid-casual vitrinlerde (B gibi) daha "ucuz" algılanabilir; salınan çok etiket ana ekranı kalabalık gösterebilir (ana ekranda 6 askı sınır).

---

## 2 · Yön B · Oyuncak / çıkartma 2,5D

**His:** Masaya dizilmiş plastik oyuncak parçaları: tombul, parlak, dokununca "tık" diye çöken düğmeler. Gece kuyusu mor bir oyuncak sahnesine dönüşüyor; vitrin, kürsü ve ışın ile mağaza "hediye paketi" gibi.

**Şekil dili:** kalın yuvarlak biçimler (kapsül, yuvarlak köşeli kare, kubbe, kürsü); 2,5 px lacivert kontur; her yüzey üstten alta degrade + üst beyaz parlama + alt iç gölge + **renkli taban** (4,5 px aynı rengin koyusu + 2,5 px konturlu alt kenar). Basınca taban çöker (5 px iner). Köşe: 18-28 px, düğmeler tam kapsül. Kısayollar yan raylarda 64 px yuvarlak oyuncak düğme; alt çubuk kenardan ayrık, yüzen tepsi; OYNA tepside 76 px kubbe. Ödül anları güneş ışını (dönen konik degrade) + kürsü.

**Palet** (her renk üç ton: parlak üst / gövde / taban)

| Rol | Hex | Not |
|---|---|---|
| Kontur ve koyu yazı | `#1f1446` | |
| Sahne zemini (mor) | `#5d52f2` → `#3428ad` → `#1b1563` | noktalı desen |
| Turuncu: birincil eylem | `#ffc56b` / `#ff8f24` / taban `#c4520a` | |
| Yeşil: satın al | `#b4f9c0` / `#46d673` / `#178a3f` | |
| Mavi: video, Günlük | `#b2ebff` / `#45bdff` / `#176fc0` | |
| Mor panel: vitrin, Haftalık | `#d2b6ff` / `#9566ff` / `#4c2aa8` | |
| Sarı: ateşböceği, madalya kubbesi | `#fff6b8` / `#ffd84a` / `#c99400` | |
| Altın sikke | `#ffe9a0` / `#ffbf3a` / `#b86a0c` | sarıdan turuncuya kayar, ateşböceğinden ayrı |
| Pembe: "YENİ", kapat, bildirim | `#ffc2d8` / `#ff6fa0` / `#c42f66` | |
| Krem panel | `#fffdf6` → `#f0dcb6` / taban `#c8ab7c` | |
| İkincil yazı (krem üstü) | `#5b4c86`, `#7a6aa8` | |
| Nadirlik | `#7fe39a`, `#5cc6ff`, `#b98cff`, `#ffd04a` | |

**Kontrast:** lacivert / krem 15,9 · beyaz / mor zemin 10,2 · soluk `#c9c3ff` / mor 6,2 · lacivert / yeşil 8,9 · ikincil `#5b4c86` / krem 7,0 · `#7a6aa8` / krem 4,5 (sınırda; yalnız ≥12 px) · beyaz / turuncu konturSUZ 2,3 → beyaz yazı hep 2 px lacivert konturla (16,8) · kapalı düğme yazısı 3,1 (kapalı öğe WCAG dışı, ama kilit ikonu da var).

**Yazı:** başlık, düğme **Fredoka 700**; metin **Nunito 800**. İkisi de latin-ext; panoda Türkçe harfler doğru.

**İkon ailesi kuralı:** 48 ızgara · kontur 3 birim `#1f1446` · her parça degrade dolgu + 3 birim aşağı koyu taban (2,5D) + beyaz üst parlama elipsi · köşe en az 3 birim (sivri uç yok; yıldız uçları bile yuvarlak) · ince parça yok, çubuklar parlak "tüp". **Metafor:** oyuncak kuyu seti: ayarlar = oyuncak dişli, video = antenli oyuncak televizyon, kutu = kubbe kapaklı sandık, haftalık = lig kalkanı, kilit = mor gövdeli oyuncak kilit, tamam/kapat/bilgi = yuvarlak oyuncak düğme, saat = mum saati.

**Hareket dili:** basınca taban çöker (5 px), bırakınca yerine oturur; tanıtım ve sonuç kartı alttan kayarak gelir, hafif yaylanır (yalnız translateY); ışın yavaş döner; oyun içi etiket ±4° sallanır; yükleniyor = dönen halka; para kazanımında sayaç sayarak artar. Ölçek animasyonu yok.

**Oyun çizimiyle uyum: orta-yüksek.** Çıra ve halkalar düz çizgi film; B'nin arayüzü daha hacimli ve parlak. Oyun alanında arayüz azaldığı (HUD mini) için çatışma küçük; ama ana ekranda oyuncak düğmeler sahneden "öne fırlar". Köprü: Çıra'da zaten olan küçük beyaz parlama, halkalara da eklenebilir.

**Artı:** hybrid-casual mağaza vitrinine en yakın, "satılabilir" görünüm (Brawl Stars, Royal Match ailesi); dokunma geri bildirimi en güçlü (çöken taban); büyük yuvarlak hedefler tek elle rahat; ödül ve sonuç anları en coşkulu.
**Eksi:** türün en kalabalık görünümü; "Hoook'a özgü" olmaktan çok "türün iyi bir örneği" (referans.md'deki şablon riski); kuyu, ip, gece teması ikonlarda var ama ekranlarda zayıf (mor sahne kuyu karanlığını bastırıyor); degrade, iç gölge ve çok katmanlı gölge daha çok CSS ve daha çok boyama maliyeti; yazı tipi değişimi (Lilita → Fredoka) bütün ekranlara dokunur.

---

## 3 · Yön C · El çizimi kuyu ve fener, malzeme dokulu

**His:** Gece, taş bir kuyunun içindesin; yukarıda kuyu ağzından ay ve yıldızlar, ortada çıkrıktan sarkan pirinç bir fener. Her şey ahşap, ip, kâğıt ve pirinçten; ekranda tek sıcak ışık var, o da oynamaya çağırıyor.

**Şekil dili:** malzeme yüzeyleri: kâğıt (not, etiket, sonuç sayfası, defter), ahşap (tabela, kiriş, alt çubuk, raf), pirinç (madalya jetonu, ayarlar, OYNA madalyonu), taş (duvar, kayrak HUD), kumaş (Ödül). Kontur elle çizilmiş gibi titrek (SVG `feTurbulence` + `feDisplacementMap`; yazı titremez, yalnız yüzey). Köşeler düzensiz (her köşe farklı yarıçap). Gölge 4 px sert mürekkep gölgesi. Çiviler, sicimler, bant, mühür ve damga ("Sahipsin") gerçek nesne gibi. Kompozisyon: kuyu ağzı + çıkrık (ana ekran), ahşap raf ve iple bağlı fiyat etiketleri (Market), çiviyle tutturulmuş kâğıt (sonuç), defter sayfası (tanıtım), ip cetvel (yükseklik).

**Palet**

| Rol | Hex | Not |
|---|---|---|
| Mürekkep: kontur, koyu yazı | `#1b130d` | |
| Gece taş zemin | `#10181d`, taş `#243238`-`#2b3a40` | soğuk |
| Gök (kuyu ağzı) | `#21395a` → `#0d1a2a` | soğuk |
| Kâğıt | `#efe3c8` (gölge `#dcc9a0`) | lif dokusu |
| Ahşap | `#9c6b3e` → `#7b4f2c` (koyu `#5e3a1f`) | damar dokusu |
| Pirinç | `#fbe2a0` / `#d9a441` / `#9c6a1e` | |
| Fener ışığı: tek sıcak vurgu, birincil düğme | `#ffe7a6` → `#ffc45e` → `#f29b3a` | yalnız ışık kaynağında |
| Ateşböceği | `#e8f27c` | oyundaki dünya rengiyle aynı |
| Yosun: onay | `#6fa35a` / `#7fb069` | |
| Pas: kapat, damga, uyarı | `#b5452f` | |
| Sis: soğuk ikincil yazı | `#a9bfca` | |
| Nadirlik (mühür) | yosun `#6fa35a`, nadir `#4f8fb8`, destansı `#8a63b8`, efsane `#d9a441` | |

**Kontrast:** mürekkep / kâğıt 14,4 · mürekkep / fener düğmesi 11,6 · kâğıt / kayrak 10,1 · sis / gece taş 9,4 · kahve ikincil `#6b5640` / kâğıt 5,4 · pas damga / kâğıt 4,3 · kâğıt / koyu ahşap 5,5. **Sorunlu:** kâğıt / açık ahşap 3,6 ve sekme yazısı `#dcc9a0` / ahşap 3,6, seçili sekme `#ffcf6b` / ahşap 4,0: ahşap koyulaştırılmalı (`#6e4525` civarı) ya da yazıya koyu gölge (panoda var) kalmalı; kapalı düğme 3,0.

**Yazı:** başlık, düğme, sayı **Caveat Brush**; metin **Patrick Hand** (≥15 px; ince olduğu için 14 px altı kullanılmaz). İkisi de latin-ext; panoda İ, ğ, ş, ı doğru çıktı. Patrick Hand'in rakamları el yazısı: HUD'da 14 px'te okunur ama sayı hizası oynak.

**İkon ailesi kuralı:** 32 ızgara · mürekkep çizgi 2 birim `#1b130d`, yuvarlak uç · bütün ikona elle titreme filtresi · boya "kayık basılır" (dolgu çizgiden 1 birim sağ-alta kayık, matbaa kayması gibi) · gölge tarama çizgisiyle (1 birim, %75) · dolgu malzeme renginde (taş, ahşap, kâğıt, pirinç); **sıcak renk yalnız ışık kaynağında** (fener, ateşböceği, alev, oyna). **Metafor:** gerçek nesne: ayarlar = pirinç makara (dişli değil), video = film şeridi, saat = kum saati, haftalık = taşa çizilmiş yedi çentik, günlük = çivili takvim yaprağı ve güneş, kutu = iple bağlı sandık, hediye = kumaş kese, görev = rulo kâğıt.

**Hareket dili:** fener alevi titrer (opaklık + 1 px kayma, adım adım); fener ışığı "nefes alır" (opaklık); tabelalar ve fiyat etiketleri ±1,4° salınır (4 s, yavaş); kâğıt kartlar yukarıdan kayıp çiviye oturur; yükleniyor = titreyen alev; basınca 3 px iner, düğmenin ışığı kısılır.

**Oyun çizimiyle uyum: düşük-orta.** Fikir (soğuk gece + fener ve ateşböceği ışığı) oyunun dünyasıyla en uyumlu yön; ama oyun canvas'ı parlak düz çizgi film. Arayüz elle çizilmiş, dokulu ve titrek olunca oyun alanı ile menü iki ayrı oyun gibi durabilir (HUD ve sonuç ekranında belirgin). Tam uyum için canvas'ta da kontur titremesi ve doku gerekir: büyük iş ve performans riski.

**Artı:** en özgün ve en "Hoook'a ait" yön; emoji ya da şablon izlenimi hiç yok; tek sıcak odak (fener = OYNA) ana ekranın hiyerarşisini kendiliğinden kuruyor; malzeme metaforları (raf, etiket, mühür, defter) Market ve Hikâye için çok zengin; hikâye ("Çıra") tonuyla örtüşüyor.
**Eksi:** en pahalı; SVG filtreleri (titreme, doku) düşük uçlu Android'de yavaş olabilir (ölçülmedi; uygulamada dokular bir kez üretilip önbelleğe alınmalı); el yazısı fontlar küçük boyutta ve İngilizce dışındaki dillerde zayıf; hybrid-casual "parlak vitrin" beklentisinden uzak, mağaza dönüşümü için kanıtlanmamış; oyun çizimiyle stil çatışması.

---

## 4 · Erişilebilirlik notları (üç yön)

**Dokunma alanı ≥44 px:** panoda `&denetle=1` ile 15 ekran (390×844), 3 ana ekran (360×640) ve İngilizce 15 ekran tarandı: 44 px altı hedef yok (ilk taramada A ana ekrandaki ayar düğmesi 34 px'e sıkışıyordu; üst şeritte ad kaldırılıp yalnız avatar bırakılarak düzeltildi). Küçük görünen öğeler (para hapındaki "+", HUD madalya çipleri) ya kendi başına dokunulmaz ya da 44 px'lik ebeveyn düğmenin içinde. **Salınan öğeler:** panoda düğmenin kendisi dönüyor; uygulamada dokunma kutusu sabit kalmalı, yalnız iç görsel sallanmalı (öğe hareket etse de hedef kaçmasın, referans.md ders 5).

**Güvenli alan:** 390×844'te üst 47 px (durum çubuğu), alt 34 px (ev çizgisi) benzetildi; 360×640'ta 24/12 px. Dokunulur hiçbir öğe bu alanlara girmiyor; alt çubuk yüksekliği güvenli alan kadar uzuyor (B'de tepsi güvenli alanın üstünde yüzüyor). Uygulamada `env(safe-area-inset-*)`.

**TR/EN metin uzunluğu:** `?dil=en` ile denendi (sözlük panoda; gerçek çeviri `js/dil/en.js`'ten gelir). Taşma ve kesik yazı yok. Gözlemler: "Koleksiyon"/"Collection" 12,5 px'te 78 px sekmeye sığıyor (C'de 15 px el yazısıyla da); "Yarışma"/"Compete", "Haftanın ürünü"/"Item of the week" şerit ve kurdelelere sığıyor; "Video izle 1/3"/"Watch video 1/3" sığıyor; B'de yan raydaki "League: Copper" iki satıra iniyor (ray hizası bozuluyor: alt yazı tek satırda kısaltılmalı, ör. "Copper League" yerine yalnız lig rozeti); "06:12 sonra yenilenir"/"Refresh in 06:12" sığıyor. Kural: yazı sığmazsa küçülmez; en çok 2 satıra iner ya da kısaltılır.

**Kontrast:** her yönün tablosu yukarıda. Ortak kural: renkli zeminde küçük yazı hep koyu; beyaz yazı yalnız büyük başlıkta ve koyu yazı konturuyla. Düzeltilecekler: A `#e0521b` küçük yazı, B `#7a6aa8` (sınırda), C açık ahşap üstündeki kâğıt rengi yazı.

**Renk körlüğü (yalnız renk ile ayrım yok):**

| Durum | A | B | C |
|---|---|---|---|
| Nadirlik | 1-4 eşkenar dörtgen pip + ad; resim zemininde desen (düz / nokta / çizgi / yıldız) | 1-4 boncuk + ad; pencere deseni (düz / nokta / çizgi / ışın) | mühür şekli (daire / kare / altıgen / yıldız) + ad |
| Madalya kazanıldı / kaçtı | sarı etiket + tik rozeti / kesik kenar, gri ikon, ilerleme sayısı | altın kubbe + tik / kesik kenarlı gri kubbe + sayı | dolu pirinç jeton + tik / yalnız kesik çizgi daire + sayı |
| Kapalı düğme | çapraz çizgili zemin + kilit ikonu | gri + kilit | taralı kâğıt + kilit |
| Sahip olunan ürün | "Sahipsin" + tik, kapalı düğme | "Sahipsin" + tik | "Sahipsin" damgası |
| HUD hedef tamam | sarı çip + tik ikonu | yeşil hap + tik | tik ikonu |

**Hareket azaltma:** panoda `prefers-reduced-motion` bütün animasyonları durduruyor; uygulamada salınım, titreme ve ışın dönüşü bu ayara bağlanmalı.

---

## 5 · Dökümdeki 27 tutarsızlık nasıl kapanır

| Döküm | Çözüm (üç yönde ortak kural; A'da panoda gösterildi) |
|---|---|
| #1-4 emoji gibi ikonlar, emoji paleti, metin glifleri | Oyuna özgü metaforla yeni aile (30 ikon); renkler yönün paletinden; `›` `‹` `×` yerine çizili `geri` ve `kapat`; "emoji ve yazı glifiyle ikon yok" kuralı yazılı kural olur |
| #5-17 aynı kavram farklı çizim | Her kavrama tek çizim: ateşböceği, madalya (yıldız yerine), bayrak (kupa yerine), ayarlar, oyna, akış, yükseklik, fener, kutu, altın. Kar tanesi, taç, hız panoda çizilmedi (§7) |
| #18-22 aynı ikon farklı anlam | Anlam başına ikon: yükseklik ≠ Yarışma ≠ Haftalık; kanca yalnız Kusursuz; kilit yalnız kilitli; tik yalnız "tamam/kazanıldı" |
| #23 iki kontur rengi | A: `#15112a` tek; B: `#1f1446` tek; C: `#1b130d` tek |
| #24-25 kontur kalınlığı ve dolgu türü | Arayüz 3 px (mini 2 px), ikon 2 birim/24 (A), 3/48 (B), 2/32 (C); dolgu türü yön başına tek (A düz, B degrade + taban, C kayık boya) |
| #26 görünüm farkı | Yön başına tek bakış: A ön görünüm, B hafif 2,5D, C ön görünüm + tarama |
| #27 iki yazı katmanı | Yön başına tek başlık + tek metin fontu; kontur yazı tek yöntem (text-shadow kontur) |
| (§3.3) 25 köşe, 11 kenar, 6 gölge değeri | A: köşe 6/12/20, kenar 3 (mini 2), gölge 4 (mini 2) |

---

## 6 · Uygulama maliyeti (kabaca)

Bugünkü kapsam (döküm): `js/ikon.js` 44 ikon + 21 `og-*` + rank rozeti; ikon.js dışı 78 satır içi SVG (`index.html` 19, `game.js` 41, `screens.js` 18, `arkadas.js` 1); 25 tanıtım kartı çizimi; `css/arayuz.css` 2333 satır (3 katman), `css/kuyu.css`, `css/ekranlar.css`. Tekilleştirilince tahminen ~70 ikon + 25 kart çizimi.

| | A | B | C |
|---|---|---|---|
| Dosyalar | `js/ikon.js` (yeniden), satır içi SVG'ler ikon.js'e taşınır (`index.html`, `screens.js`, `game.js` `IK`, `KAZ_IK`, `TUR_IK`, `HR_IK`), `css/arayuz.css` token katmanı + v0.75 katmanı temizliği, `kuyu.css` artıkları | A'dakiler + bütün düğme/kart CSS'i yeniden (degrade, taban, parlama), `index.html` font bağlantısı (Fredoka, Nunito), sonuç ve Market düzeni (kürsü, ışın) | A'dakiler + doku üretimi (bir kez canvas/SVG ile üretip önbellek), bütün yüzeyler ::before katmanına, font değişimi, ana ekran düzeni (kuyu ağzı, çıkrık, fener), Market rafı; tutarlılık için canvas'ta (`game.js`, `karakter.js`) kontur ve doku |
| İkon işi | ~70 ikon (bir kısmı bugünkülerden uyarlanır) + 25 kart | ~70 ikon sıfırdan + 25 kart | ~70 ikon sıfırdan + 25 kart + öğretici sahneler |
| Risk | düşük | orta (boyama maliyeti, yazı tipi değişimi her ekrana dokunur) | yüksek (filtre performansı, el yazısı okunurluğu, oyunla stil çatışması) |
| Yaklaşık iş | 3-4 görev oturumu (ikon ailesi; CSS token birleştirme; ekran ekran geçiş; tarama) | 5-6 oturum | 7-9 oturum + telefonda performans ölçümü |

---

## 7 · Öneri

**A'yı temel al, B ve C'den birer şey ödünç al.**

1. **Temel A:** İstişare 5'te onaylanan dilin devamı; oyun çizimiyle en uyumlu; 27 tutarsızlığın hepsi ölçü, renk ve ikon birleştirmesiyle kapanıyor; maliyet ve risk en düşük; çıkış (Faz A-D) takvimini en az etkiler.
2. **C'den "tek sıcak odak":** ana ekranda OYNA etrafında sıcak fener ışığı (yumuşak hale, nefes alan opaklık) ve geri kalanın soğuk kalması. Dokusuz, filtresiz bir ışık katmanı; A'nın düz çıkartma diliyle çatışmaz ve ana ekran hiyerarşisini güçlendirir. İkon metaforlarından da C'nin bazıları A'ya alınabilir (kum saati, film şeridi daha tanınır olabilir: telefonda denenmeli).
3. **B'den "çöken taban":** birincil düğmelerde (OYNA, Devam, Satın al) gölge yerine düğmenin kendi renginin koyusu olan 4-5 px taban; basınca çöker. Dokunma hissini güçlendirir, düz dilde kalır (degrade ve parlama almadan).

B tek başına seçilirse vitrin gücü kazanılır ama "oyuna özgü" hedefi zayıflar; C tek başına seçilirse en özgün sonuç çıkar ama oyun çiziminin de el çizimine geçmesi gerekir: çıkış öncesi için ağır.

## 8 · Açık sorular (Törehan)

1. Yön: A (öneri: A + C ışığı + B tabanı), B ya da C?
2. Ayarlar ikonu: oyuna özgü makara (A, C) mı, herkesin tanıdığı dişli (B) mi? Tanınırlık ile özgünlük arasında seçim.
3. Haftalık metaforu: yedi düğümlü ip (A), lig kalkanı (B), taşa yedi çentik (C)?
4. Kanca ikonu: panoda tek kanca (J biçimi) çizildi; ilk denemede iki uçlu kanca çapa gibi okunuyordu. Oyundaki kanca çizimiyle eşleşsin mi?
5. Ana ekran üst şeridinde ad gösterilsin mi? 390 px'te avatar + ad + iki para + ayarlar sığmıyor; panoda A yalnız avatar gösteriyor (ad Profil sekmesinde).
6. Yazı tipi: Lilita One + Figtree kalıyor mu (A), yoksa B/C'nin fontlarına geçiş düşünülüyor mu? Uygulamada fontlar çevrimdışı için pakete gömülmeli (dökümde ilk açılış yedeği sorunu).
7. Tek kontur rengi oyun çizimine de uygulansın mı (`karakter.js` `#1a0f2e` → `#15112a`)?
8. "Tekrar" düğmesine ikon gerekli mi (ör. ipi geri saran makara), yoksa yalnız yazı yeterli mi?

## 9 · Bilinen eksikler (taslağın sınırları)

- Oyun sahnesi ve ürün resimleri üç yönde ortak, basit SVG; gerçek canvas çizimi değil. C'nin oyun alanıyla çatışması bu yüzden panoda olduğundan az görünüyor olabilir.
- Çizilmeyenler: 21 öğretici bölüm ikonu (`og-*`), 25 tanıtım kartı çizimi (yalnız "Kor halka" örneği), rank rozetleri, kar tanesi (Pass), taç, hız; Koleksiyon, Yarışma, Profil, Harita, Pass, Kapışma ekranları; boş, hata ve yükleniyor ekranları (yalnız düğme durumları var).
- Market 390×844 için tasarlandı; 360×640'ta kutu kartı alt çubuğun altına iner (gerçek Market kaydırılır). Ana ekran üç yönde 360×640'ta sığıyor.
- C'nin SVG filtreleri ve B'nin çok katmanlı gölgeleri telefonda ölçülmedi.
- Kontrast düz renkler üzerinden hesaplandı; degrade ve doku üstündeki en kötü nokta ayrıca ölçülmeli.
- İngilizce metinler yalnız uzunluk denemesi; çeviri kalitesi değerlendirilmedi.
- Salınan öğelerde panoda dokunma kutusu da dönüyor (uygulamada sabit kutu, dönen iç görsel).
- Fontlar Google Fonts'tan geliyor; çevrimdışı açılışta panoda da yedek fonta düşer.
