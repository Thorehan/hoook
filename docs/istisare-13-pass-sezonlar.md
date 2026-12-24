# İstişare 13 · Şubat ve Mart 2027 sezonları · yaklaşım belgesi

> **v0.99.173 (24/12/2026): iki sezon ana dalda.** `ekranlar-*` ve `kosu` görüntüleri bu sürümle yeniden alındı (10. basamak 150 ateşböceği, toplam 960, sezon simgesi).
> Durum: **öneri, uygulanmadı** (24/12/2026, `aylik-pass` dalı, taban v0.99.169). `docs/istisare-12-pass.md`'nin devamı.
> Vitrin: `vitrin/pass-sezonlar.html` (çizimler `vitrin/pass-sezonlar.js`; oyun bu dosyaları yüklemez). Görüntüler `docs/istisare-13/sezonlar/`.

## 0. Özet

- **Şubat önerisi Demirhane, Mart önerisi Kristal Bahçe.** Demirhane'nin altı görünümü ve sade rozeti çizildi, öteki beş tema eskiz (karakter, iki rozet, ip rengi, palet).
- **Ödül tablosu Ocak ile aynı kalsın.** Üç sezon üst üste ücretsiz oyuncuya dolabın %16'sını, iki şeridi alana %35'ini veriyor.
- **Şubat'ta basamak bedeli 150 yerine 140 PP olsun.** Şubat 28 gün; 150'de yeni oyuncu 28. basamakta kalıyor. Bu, tek sayı değil küçük bir kod değişikliği (§3).
- **Çizim yükünün yarısı kalıba bağlanabilir** (§4).

## 1. Temalar

Görünümlerin sırası şeritteki basamak sırasıdır: 1 ip, 6 baş, 12 çerçeve, 18 yüz ya da sırt, 24 rozet, 30 karakter.

### Şubat

| | **Demirhane** (öneri) | Fırtına Nöbeti | Kakao Molası |
|---|---|---|---|
| İngilizce | The Forge | Storm Watch | Cocoa Break |
| Oyunun dünyasından | evet: kancaların ve halkaların dövüldüğü yer | evet: Eski Kule | hayır |
| His | Ocak'ın soğuğundan sonra ocak başı sıcağı | Dışarıda rüzgâr uğulduyor, içerisi güvenli | Kışın son haftaları: battaniye, buhar, yavaş akşam |
| 1 · ip | Kızgın tel / Red-hot wire | Şimşek teli / Lightning wire | Örgü ip / Knitted rope |
| 6 · baş | Kaynak siperi / Welding visor | Yağmur başlığı / Rain hat | Kulaklı bere / Ear-flap hat |
| 12 · çerçeve | Dövme demir / Wrought iron | Gemici düğümü / Sailor's knot | Yün örgü / Wool knit |
| 18 · sırt | Çapraz çekiçler / Crossed hammers | Kapalı şemsiye / Folded umbrella | Battaniye / Blanket |
| 24 · rozet | Örs / Anvil | Şimşek / Lightning | Sıcak fincan / Hot cup |
| 30 · karakter | Pota / Crucible | Bulut / Cloud | Kakao kupası / Cocoa mug |
| Palet | `#ffb036` `#ff7f33` `#d9924b` `#6d6c84` `#2c2a38` | `#ffe06a` `#8d9cc9` `#4a5680` `#d9924b` `#1f2440` | `#f3dcc0` `#6b3a24` `#e2584c` `#d9924b` `#2e1a18` |
| Sade rozet | gri demir altıgen, koyu örs | gri altıgen, koyu şimşek | kahverengi altıgen, koyu fincan |

**Neden Demirhane:** Ocak'ın buz mavisiyle en büyük zıtlık bu; sezonun değiştiği tek bakışta anlaşılır. Kor, bakır ve kara demir zaten Askıda dilinin renkleri. Riski: Çıra da kor renginde olduğu için takılar Çıra'nın üstünde daha az ayrışır; bu yüzden siper ve çekiçler gri demir çizildi.
**Fırtına Nöbeti'nin riski:** şimşek koşuda yanıp sönerse göz yorar; ip yalnız yavaş akmalı.
**Kakao Molası'nın riski:** şirin ama kuyuyla bağı zayıf; Ocak'tan sonra ikinci kış teması olur. Kulaklı bere eldeki bereye yakın.

### Mart

| | **Kristal Bahçe** (öneri) | Uçurtma Rüzgârı | Çözülme |
|---|---|---|---|
| İngilizce | Crystal Garden | Kite Wind | The Thaw |
| Oyunun dünyasından | evet: Kristal Mağara | kısmen: kuyunun ağzı | evet: Sarnıç |
| His | Mağaraya bahar geliyor, taşın içinden filiz çıkıyor | Kuyunun ağzı açık, ip bu kez uçurtmanın | Buz fenerinin buzu eriyor, her yer damla sesi |
| 1 · ip | Sarmaşık / Ivy | Uçurtma ipi / Kite string | Damlayan ip / Dripping rope |
| 6 · baş | Çiçek tacı / Flower crown | Pervaneli şapka / Propeller cap | Yağmur şapkası / Rain cap |
| 12 · çerçeve | Kristal dal / Crystal branch | Kurdele / Ribbon | Bakır oluk / Copper gutter |
| 18 · yüz ya da sırt | Yaprak monokl / Leaf monocle | Uçurtma kuyruğu / Kite tail | Dalgıç gözlüğü / Diving goggles |
| 24 · rozet | Kristal çiçek / Crystal flower | Rüzgâr gülü / Pinwheel | Damla / Drop |
| 30 · karakter | Kristal tomurcuk / Crystal bud | Uçurtma / Kite | Su damlası / Droplet |
| Palet | `#b99bff` `#e6d8ff` `#5fbf7a` `#ffb648` `#2c1f4a` | `#ff6f5c` `#ffd05a` `#4fb8a8` `#5cc8ff` `#23304a` | `#6fd3d0` `#a8f2ee` `#2f8f96` `#d9924b` `#123038` |
| Sade rozet | soluk mor altıgen, koyu çiçek | mavi gri altıgen, koyu rüzgâr gülü | soluk turkuaz altıgen, koyu damla |

**Neden Kristal Bahçe:** mavi, turuncu, mor-yeşil sırası üç ayı birbirinden ayırır. Riski: dolapta kristal ip, kristal kanat ve monokl zaten var; ayıran şey yeşil filiz olmalı.
**Uçurtma Rüzgârı** en renkli ve en neşeli seçenek, ama gökyüzü kuyunun karanlığına en uzak olanı.
**Çözülme'nin riskleri:** oyunda tek tehlike su, damla karakteri karışık mesaj verebilir. Rengi Ocak'a yakın. Sarnıç bölgesi şu an gizli, hisse bağlanan cümle bölge açılırsa anlam kazanır.

## 2. Demirhane çizimleri

| Görünüm | Çizim | Oyunda taşınacağı yer |
|---|---|---|
| Pota | Ağzı erimiş maden dolu döküm kabı; bakır kulak halkaları, ocaktan kızarmış alt, bir damla, iki küçük kıvılcım | `js/karakter.js` → `GOVDE` |
| Kaynak siperi | Alna kaldırılmış demir siper, bakır menteşe, camda ocak ışığı | `BAS_YENI` (`ekle({ bas })` ile de girer) |
| Çapraz çekiçler | Arkada iki çekiç, birinin yüzü kor; önde bakır tokalı kayış | `ekle({ sirt })` |
| Dövme demir | Demir kenar, içte ince kor çizgi, üstte iki askı halkası, altta üç kor damlası | `CERCEVE` |
| Örs, sade örs | Ocak rozetinin kalıbı: altıgen, amblem, süslüde kurdele | `ROZET` |
| Kızgın tel | Dört kor rengi ip boyunca ağır akar; yanıp sönmez | `js/game.js` → ip boyası |

- Ölçüler Ocak'la aynı: gövde yarıçapı cinsinden çizim, 0,11 kontur, ışık sol üstten, tek parlama.
- Koşu boyunda (11 px) Pota, siper ve çekiçler okunuyor. Kancayla ipin kalınlığı değişmedi (2 px).
- Rozet ve çerçeve C · Kuyudan simgelerinin krem, bakır ve kor renklerini kullanıyor. Profil satırı ve şerit örneğinde yan yana bakıldı.
- 20 px rozette örs hâlâ seçiliyor, üstündeki kıvılcım seçilmiyor; bu boyda bilgi taşımadığı için bırakıldı.

## 3. Ödüller ve ekonomi

`node tools/pass-olcum.js` ile ölçüldü. Model oyuncular beklenen değerle sayılır; gerçek oyuncu verisi değildir.

**Şerit ne zaman biter** (basamağa varılan gün; parantez içi sezon sonundaki basamak):

| Oyuncu | Ocak, 31 gün, 150 PP | Şubat, 28 gün, 150 PP | **Şubat, 140 PP** | Şubat, 130 PP |
|---|---|---|---|---|
| Yeni | 30. gün | bitmez (28) | **28. gün** | 26. gün |
| Ortalama | 20. gün | 20. gün | **18. gün** | 17. gün |
| Avcı | 15. gün | 15. gün | **14. gün** | 12. gün |
| Hikâyeyi bitirmiş | 25. gün | 25. gün | **23. gün** | 22. gün |
| Seyrek (haftada 4 gün) | 31. gün | bitmez (25) | bitmez (27) | bitmez (29) |
| Kısa oturum | bitmez (26) | bitmez (23) | bitmez (25) | bitmez (27) |

140 PP yeni oyuncuyu son gün yetiştirir; bir gün kaçıran yine yetişmez. 130 bunu rahatlatır ama avcı şeridi 12 günde bitirir. Seyrek oyuncu hiçbirinde yetişmiyor. Mart 31 gün olduğu için 150'de kalır.

**Ödül miktarı** (tablo aynı kalırsa):

| | Ücretsiz | Ücretli (ek) |
|---|---|---|
| Sezonda | 690 ateşböceği, 40 altın, 2 kutu | 810 ateşböceği, 200 altın, 1 kutu |
| Günde, 31 günlük ay | 22,3 ateşböceği, 1,3 altın | 26,1 ateşböceği, 6,5 altın |
| Günde, 28 günlük ay | 24,6 ateşböceği, 1,4 altın | 28,9 ateşböceği, 7,1 altın |
| Ocak + Şubat + Mart | 2070 ateşböceği (dolabın %16'sı), 120 altın | iki şerit birlikte 4500 (%35), 720 altın |

Dolabın tamamı 12.780 ateşböceği (başarımlar düşülünce). Dolabı bitirme süresi bugün ~85 gün, ücretsiz şeritle ~74, iki şeritle ~64. Yüzdeler şeridi her ay bitiren oyuncu içindir ve kutudan çıkanları saymaz.

**Öneri: tablo aynı kalsın.** Şubat'ın günlük artışı küçük (2 ile 3 ateşböceği). Miktar aydan aya değişirse oyuncu iki sezonu karşılaştırır ve az olan ceza gibi durur. Asıl yük birikme: her ay şeridi bitiren pass sahibi Mart sonunda dolabı erken bitirir. Çözüm ödülü kısmak değil, Market'e yeni eşya eklemek; Mart'tan önce bakılmalı.

**140 PP için gereken değişiklik:** bugün tek `BEDEL` var; `js/pass.js` → `basamak` ve `durum`, `js/game.js` → `passOran` ve `passIcYazi` (386–387) onu kullanıyor. `SEZONLAR['2027-02'].bedel` alanı eklenip dördü de sezona baksın, testi `tools/pass-test.js`'e yazılsın. Sezon kapanırken eski ayın bedeli kullanılmalı.

## 4. İçerik yükü

**Bir sezonda ne var:** 7 çizim (6 görünüm + sade rozet), 7 katalog satırı, 1 sezon kaydı, 8 İngilizce ad (sezon + 7 görünüm). Ayrıca rank sezonunun kendi pelerini gerekiyor: `js/odul.js` listesi 2027-01'de bitiyor, Şubat ve Mart için boş.

**Süre:** Demirhane'nin çizim kodu ~95 satır. Claude çizince bir sezonun çizimi, vitrini ve testi bir oturumluk iştir, saatler sürmez. Ayın gerçek süresini belirleyen şey Törehan'ın tema seçimi, telefonda bakışı ve düzeltme turlarıdır. Elle çizen biri için saat verecek ölçüm yok.

**Neyin kalıbı olur:**

| Parça | Her ay | Kalıp |
|---|---|---|
| İp | yalnız 4 renk | `kuzey` özel durumu renk tablosuna çevrilirse kod yazılmaz |
| Rozet ve sade rozet | yalnız amblem + 5 renk | vitrindeki `rozetKalip` hazır; altı temanın on iki rozeti bununla çizildi |
| Çerçeve | köşe ve alt süs yeni | kenar, kontur ve oran ortak |
| Baş, yüz ya da sırt | yeni çizim | kalıp yok; emek burada |
| Karakter | yeni gövde | göz, atkı, takı yerleri ortak |

Yedi çizimden üçü (ip, iki rozet) renk ve amblem seçmeye iner, çerçeve yarı yarıya kısalır. Emek üç özgün parçada kalır: karakter ve iki takı.

**Sürdürme önerisi:**
1. Üç ay önden tema seçilir, bir ay önden çizim biter. Geciken ay "Şubat sezonu" adıyla ve görünümsüz açılır (pass yaması 1); ücretli şerit satılırken bu olamaz.
2. Renkler dönüşümlü gider: soğuk, sıcak, bitki, parlak. Ardışık iki ay aynı renk ailesinden olmaz.
3. Karakter ve takılar palet değişimiyle yeniden satılmaz. Ücretli şeridin değeri bunlar; oyuncu boyanmış eşyayı fark eder.
4. Eski sezon görünümü geri gelecekse bir yıl sonra ve bunun baştan söylenmesiyle. Hiç dönmeyecek denirse söz bağlar; bugün oyunda ikisi de yazmıyor.

## 5. Törehan'ın kararı gerekenler

| # | Karar | Seçenekler | Öneri |
|---|---|---|---|
| 1 | Şubat teması | Demirhane · Fırtına Nöbeti · Kakao Molası | Demirhane: Ocak'a en zıt, çizimi hazır |
| 2 | Mart teması | Kristal Bahçe · Uçurtma Rüzgârı · Çözülme | Kristal Bahçe: üç ayın rengi ayrışır |
| 3 | Şubat basamak bedeli | 150 · 140 · 130 PP | 140: yeni oyuncu son gün yetişir, ortalama 2 gün erken bitirir |
| 4 | Ödül tablosu | aynı · Şubat'ta kıs · her ay ayrı | aynı |
| 5 | Eski sezon görünümleri | hiç dönmez · bir yıl sonra dönebilir · Market'e düşer | bir yıl sonra dönebilir; satın alma metninden önce karar verilmeli |

## 6. Doğrulanmayanlar

- Görünümler gerçek oyunun içinde denenmedi. Vitrin gerçek `js/karakter.js`, `js/ikon.js` ve `css/takim.css`'i kullanıyor; koşu karesi, Çıra'nın gövdesi (`korCiz` kopyası), profil satırı ve şerit örnek olarak kuruldu.
- Gerçek telefonda bakılmadı; masaüstünde 1240 ve 375 px genişlikte bakıldı.
- Eskiz temalarda baş, yüz, sırt ve çerçeve yalnız ad; çizilmedi.
- İngilizce adlar ana dili İngilizce birine okutulmadı.

## Karar ve uygulama (24/12/2026)

Törehan Şubat için **Demirhane**'yi seçti; basamak 140 PP, ödül tablosu Ocak ile aynı. Uygulandı (dal `aylik-pass`, sürüm artmadı). Mart için **Kristal Bahçe** seçildi (aşağıda). Ücretli şeritte rastgele kutu kalktı.

- Çizimler `js/karakter.js` içinde tek blokta; katalog `js/ekonomi.js`; sezon `js/pass.js` → `SEZONLAR['2027-02']`.
- Bedel artık sezona ait (`bedel`), yazılmazsa 150. 10. basamağın ödülü bütün aylarda `KUTU_YERINE` satırından değişir (bugün 150 ateşböceği).
- Vitrindeki çizimden fark: çerçevenin orta damlası kısaldı (profil resminde altı kesiliyordu); Pota'nın kabarcığı ve kıvılcımları büyüyüp küçülmüyor.
- Görüntüler `docs/istisare-13/demirhane/`. Test: `node tools/pass-test.js` (9b).

### Mart 2027: Kristal Bahçe

Basamak 150 PP (31 gün), ödül tablosu Ocak ile aynı. Sezon `js/pass.js` → `SEZONLAR['2027-03']`, çizimler `js/karakter.js` içinde ayrı blok.

| Basamak | Görünüm | Ne var | Dolaptaki benzerinden farkı |
|---|---|---|---|
| 1 | Sarmaşık (ip) | zeytin yeşili sap, iki yanda yaprak | Kristal ip mor ve düz, Zümrüt ip düz |
| 6 | Çiçek tacı (baş) | sarmaşık bant, üç kristal çiçek | — |
| 12 | Kristal dal (çerçeve) | yeşil dal, köşelerde kristal ve çiçek | — |
| 18 | Yaprak monokl (yüz) | yaprak biçimli yeşil cam, kıvrık sap | Monokl yuvarlak, altın, zincirli |
| 24 | Kristal çiçek (rozet) | yeşil altıgen, mor çiçek; sade hâli ücretsiz 30. basamakta | — |
| 30 | Kristal tomurcuk (karakter) | yeşil çanakta kesme taş, tepede filiz | Kristal kanat yalnız sırtta ve mor |

- Sarmaşık kıpırdamaz: yapraklar halkaya göre sabit durur, ip kısalınca kaymaz, uçtakiler kaybolur.
- Sezon ipleri artık `karakter.js` → `IP` listesinde. Yeni ip eklemek için `game.js` ve `screens.js`'e dokunmak gerekmez.
- Yan yana karşılaştırma: `vitrin/pass-sezonlar.html` → Kristal Bahçe; görüntüler `docs/istisare-13/kristal-bahce/`.
