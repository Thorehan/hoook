# Bölümleri hız 2'ye uyarlama (Görev 37, v0.99.109 · Görev 44, v0.99.117)

Yerleşim yeniden tasarlanmadı (11. bölüm hariç, v0.99.117). Hikâye 1–166 hız 2 ile ölçüldü, yalnız yeni kuralla bozulan onarıldı. Onarım `js/uyarlama.js` örtüsünde ve yalnız `?hiz=2` açıkken geçerli (`gen.js` → `uyarla`). Kapalıyken ve yalnız `?kanca=2` ile bölümler bayt bayt aynı. Node'da `UYARLAMA=0` örtüyü kapatır. Test `node tools/uyarlama-test.js`.

## Yıldız süreye bağlı değil
3★ = üç madalya aynı koşuda (bütün ateşböcekleri · atış ≤ `par`, fenere dönmeden · en uzun akış ≥ `flow`), 2★ = en az biri. Uyarlanacak eşik bu yüzden süre değil, atış hakkı ve akış hedefi. `par` rota uzunluğundan gelir, `flow` tarifteki sayıdan.

## Sonuç
- **Bitirme:** 166 bölümün hepsi bitiyor. Temkinli bot 664 koşunun 664'ünü bitirdi.
- **Ateşböceği:** 565'in hepsi bir koşuda alınabiliyor; hiçbiri imkânsız değil. 11'i fiilen kaybolmuştu (hızlı oyuncu üstünden uçuyor ya da kenardaki halka öne geçiyor), yanındaki halkaya taşındı.
- **Eşik:** bedava 3★ yok (temkinli bot hiç almıyor). Kusursuz botun akışı hedefin ortancada 1,92 katı, bugünkü gibi; atışı da aynı (0,66 · 0,67). Yalnız 1 hedef değişti.
- **3★:** Görev 44'ten sonra her bölümde hızlı iki bot 16 koşuda en az bir kez üç madalya alıyor; Görev 44'ün 14 bölümünde en az 6 kez.

| Koşuların yıldızı (3★ / 2★ / 1★ / geçemedi, %) | Bugün | Hız 2, v0.99.109 | Hız 2, onarımla (v0.99.117) |
|---|---|---|---|
| kusursuz | 72,1 / 26,7 / 0 / 1,3 | 63,9 / 36,1 / 0 / 0 | **66,4** / 33,6 / 0 / 0 |
| akis (%5 hata) | 63,0 / 30,7 / 0 / 6,3 | 55,1 / 42,9 / 0 / 2,0 | **57,4** / 40,8 / 0 / 1,8 |
| temkinli (%5 hata) | 0 / 83,1 / 9,2 / 7,8 | 0 / 84,1 / 7,5 / 8,4 | 0 / 84,4 / 7,8 / 7,8 |

166 bölüm × 8 tohum, tek deneme; botlar parlak zinciri görür (aşağıda "Ölçümün iki kusuru"). Hız 2'de 3★ hâlâ bugünkünden seyrek: uzun fırlatma arada kalan ateşböceğini atlatıyor.

Görev 37'nin tablosu (zinciri görmeyen botlarla, `GOR=0`):

| Koşuların yıldızı (3★ / 2★ / 1★ / geçemedi, %) | Bugün | Hız 2, örtüsüz | Hız 2, örtülü |
|---|---|---|---|
| kusursuz | 69,0 / 29,6 / 0 / 1,4 | 57,9 / 41,5 / 0 / 0,6 | **61,3** / 38,1 / 0 / 0,6 |
| akis (%5 hata) | 60,3 / 33,5 / 0 / 6,2 | 49,8 / 47,7 / 0 / 2,4 | **52,3** / 45,3 / 0 / 2,4 |
| temkinli (%5 hata) | 0 / 83,3 / 9,1 / 7,6 | 0 / 83,4 / 8,4 / 8,2 | 0 / 84,3 / 7,5 / 8,2 |

## 3★ onarımı (Görev 44, v0.99.117)
Ölçüt: kusursuz ve akis botu birlikte 16 koşuda en az 3 kez üç madalya alır, temkinli bot hiç almaz. Eksik kalan hep ateşböceği madalyasıydı; atış ve akış her koşuda geliyordu. `par` ve akış hedefi değişmedi.

**Ölçümün iki kusuru.** Hızlı botlar tek ateşböceğini görüp seçiyor, parlak zincirin halkasını görmüyordu. Oyuncu görür. Bot da görünce 51, 82, 153 ve 165 ölçütü kendiliğinden geçti; bugünkü kuralda da 71 ile 135'in sağlam olduğu anlaşıldı. İkincisi 16. bölümdeki kutuydu (aşağıda). İkisi de `def.zincirGor` / `def.kutuBil` ile açılır, `uyarlama-olcum.js`'te varsayılan (`GOR=0` eskisi).

| Bölüm | Neden gelmiyordu | Değişen | 3★ / 16 koşu: bugün → v0.99.109 → v0.99.117 | Taze 48 koşuda, 16'ya oranla |
|---|---|---|---|---|
| 16 Kutu ve Kapak | bot kutuyu çekemiyordu | bölüm aynı, bot öğrendi | 15 → 15 → 15 | – |
| 51 Çark ve Zincir | bot zinciri görmüyordu | yok | 10 → 6 → 6 | – |
| 82 Kalkan ve Kor | bot zinciri görmüyordu | yok | 11 → 8 → 8 | – |
| 153 Rüzgâr ve Kor II | bot zinciri görmüyordu | yok | 5 → 8 → 8 | – |
| 165 Kalkan ve Kor II | bot zinciri görmüyordu | yok | 6 → 10 → 10 | – |
| 59 Kor ve Zincir | kenardaki kraliçe ateşböceğinin üstünden uçuluyor (1/32) | ateşböceği 56,4797 → 56,5018 (bir halka aşağı) | 5 → 0 → 7 | 7,0 |
| 142 Kor ve Zincir II | aynı (5/32) | 56,2058 → 56,2226 (bir halka aşağı) | 8 → 0 → 6 | 8,3 |
| 141 Kristal Çarkı II | ikinci fırlatma yolunun ucu (2/32): yolun fırlatma halkasına hiç uğranmıyor | ucundaki ateşböceği 266,1459 → 56,1458 (aynı yükseklikte ana yol) | 1 → 0 → 7 | 7,7 |
| 162 Fırtınanın Sonu II | iki fırlatma yolunun ucu (10 ve 18/32) ve ikinci zincirin ilk halkası, sondaki tek ateşböceğinin yanında | 56,5072 → 56,5309 · 56,2850 → 103,3021 · zincir 114,1887 → 230,2246 | 5 → 0 → 7 | 6,3 |
| 49 Parlak Zincir | ilk ateşböceği zincirin hemen altında, fırlatma üstünden geçiyor (11/32) | 177,2455 → 99,2633 (bir halka aşağı) | 0 → 2 → 7 | 8,3 |
| 71 Akıntı Zinciri | birinci zincirin orta halkası atlanıyor (18/32) | zincir 227,3995 → 201,4321 (üçlü bir halka aşağıdan başlar) | 6 → 2 → 6 | 6,3 |
| 72 Uzun Akış | **ikisi birden alınamıyor:** iki fırlatma yolunun ucu, iki zincirin ilk halkasıyla aynı yükseklikte karşı yanda; makara da 900 birim yukarı atıp ilk çifti atlatıyor | uçlar 224,4722 → 113,3966 · 192,2042 → 211,2211; zincirler 56,4715 → 198,4164 · 112,2020 → 56,1492 | 0 → 0 → 8 | 6,3 |
| 135 Zincir Yolu II | birinci fırlatma yolunun ucu (4/32) | 198,4509 → 194,4671 (bir halka aşağı) | 13 → 0 → 6 | 5,7 |
| 155 Uzun Akış II | **ikisi birden alınamıyor:** fırlatma yolunun ucu 112,4670 ile zincirin ilk halkası 304,4664 aynı yükseklikte karşı yanda | zincir 304,4664 → 223,4876 (bir halka aşağıdan başlar) | 0 → 1 → 8 | 7,0 |

- Halkaların, duvarların, kovanın yeri, atış hakkı ve ateşböceği sayısı aynı. Fırlatma halkaları yerinde: ateşböceği taşınan yol kestirme olarak durur.
- Taşınan kraliçe (59, 142, 162) yeni halkasında kraliçe kalır (`game.js` → `kraliceKur`, `ffEskiYer`); altın kimliği de eski yerinde.
- Araç: `node tools/uyarlama-onar.js teshis 59` (hangi ateşböceği kaç koşuda alınıyor) · `node tools/uyarlama-onar.js ara 59` (en az taşımayı arar).

### Sınırdaki 11 bölüm (Görev 52, v0.99.129)

Aynı ölçütle bakınca bu bölümlerde 16 koşuda 0–5 kez 3★ geliyordu; imkânsız değil, sınırdaydı. Atış ve akış neredeyse her koşuda tamamdı, eksik kalan hep ateşböceği: hızlı oyuncu tek bir ateşböceğinin ya da zincir halkasının üstünden atlıyordu. Yalnız o taşındı. Hepsi onarıldı.

| Bölüm | Değişen | 3★ / 48 taze koşu, önce → sonra | 16'ya oranla |
|---|---|---|---|
| 36 Maden Ağzı | 122,6530 → 232,6505 (aynı yükseklikte karşı yan) | 8 → 19 | 6,3 |
| 42 Erken Bırak | fırlatma yolunun ucu 143,1599 → 189,1416 | 4 → 20 | 6,7 |
| 44 Cesur Yol | yolun ucu 136,1800 → 56,1795 | 4 → 37 | 12,3 |
| 52 Zincir Yolu | 112,4690 → 207,4855 | 10 → 25 | 8,3 |
| 58 Kristal Çarkı | yolun ucu 304,1255 → 304,1059 | 15 → 27 | 9,0 |
| 79 Fırtınanın Sonu | 154,1480 → 217,1275 · 233,4025 → 146,4197 · zincir 162,1855 → 157,2242 | 7 → 18 | 6,0 |
| 121 Geçit ve Yay | 87,5722 → 223,5548 (Görev 37'deki taşımaya ek) | 2 → 14 | 4,7 |
| 123 Mor Kestirme | 304,3762 → 180,3762 | 12 → 31 | 10,3 |
| 134 Çark ve Zincir | zincir 198,2363 → 168,2721 (üçlü bir halka aşağıdan başlar) | 3 → 16 | 5,3 |
| 140 Kristal Yolu | 304,4115 → 214,3946 | 6 → 20 | 6,7 |
| 144 Eski Kule | 109,2480 → 199,2490 | 3 → 18 | 6,0 |

- Ölçüm: kusursuz ve akis botu 24'er koşu, aramada kullanılmayan tohumlarla. Bitirme 134'te 48 koşudan 46'ya indi, öbürlerinde düşmedi. Temkinli bot hiçbirinde 3★ almıyor. 52, 58 ve 123 taze tohumlarda taşımadan önce de 16'da 3–5'ti; 36 hemen altındaydı (2,7).
- 79 tek taşımayla ölçütün altında kalıyordu (2,3); üç taşıma gerekti.
- 36, 52, 58 ve 123'te daha iyi puanlı ama bir ekrandan uzağa taşıyan yerler elendi: ateşböceği eski yerinden en çok 320 birim yukarı ya da aşağı gider (72 dışında). Zincir halkaları bu sınıra bağlı değil: 79'da 387, 134'te 358 birim.
- Halka yerleri, duvarlar, atış hakkı, akış hedefi ve ateşböceği sayısı aynı.

### Süzülüş kalkınca (Görev 54, v0.99.130)

Düşüş canlı oyununki gibi olunca Görev 44 ve 52'nin 25 bölümü yeniden ölçüldü (kusursuz ve akis botu 24'er koşu, aynı tohumlar). **Hepsi ölçütü geçiyor, onarım gerekmedi.** 48 koşuda 3★, 460 → sınırsız:

16: 45 → 45 · 36: 19 → 20 · 42: 22 → 27 · 44: 33 → 31 · 49: 39 → 38 · 51: 19 → 15 · 52: 19 → 22 · 58: 32 → 32 · 59: 17 → 18 · 71: 22 → 15 · 72: 22 → 21 · 79: 15 → 11 · 82: 24 → 24 · 121: 14 → 8 · 123: 34 → 32 · 134: 17 → 16 · 135: 14 → 13 · 140: 17 → 15 · 141: 21 → 30 · 142: 21 → 28 · 144: 20 → 18 · 153: 22 → 22 · 155: 25 → 18 · 162: 18 → 14 · 165: 21 → 15

- Ölçüt 48'de 9. 121 bu takımda 8'di; 192 koşuda 45 (16'da 3,8), 79 ise 44 (16'da 3,7). İkisi sınıra en yakın bölümler.
- Hızlı botların bitirmesi 25 bölümde toplam 1190'dan 1142'ye indi (1200 koşuda). En çok düşen 155: 48 → 43.
- Temkinli bot hiçbirinde 3★ almıyor.

## 3★ alınamayan dört bölüm: herkes için (Görev 46, v0.99.119)

Törehan 21/12'de onayladı. Bugünkü kuralda (hız 2 kapalı) dört bölümde üç madalya aynı koşuda fiilen gelmiyordu. Ateşböceği ya da parlak zincir halkası başka bir düz halkaya geçti (`bolumler.js` → `ZINCIR_YER`, 141 için `FF_YER` `'dal'` satırı; `gen.js` → `yerUygula`). Halkalar, atış hakkı, akış hedefi ve ateşböceği sayısı aynı; öbür 162 bölüm bayt bayt aynı.

| Bölüm | Taşıma | 32 + 32 koşuda 3★ (kusursuz + akis), önce → sonra | Temkinli |
|---|---|---|---|
| 49 Parlak Zincir | ikinci zincirin orta halkası 271,1065 → 299,714 | 4 → 36 | 0 → 0 |
| 72 Uzun Akış | zincirlerin ilk halkaları 56,4715 → 156,4908 · 112,2020 → 304,2402 | 0 → 36 | 0 → 0 |
| 141 Kristal Çarkı II | fırlatma yolunun ucu 266,1459 → 56,1458 | 1 → 24 | 0 → 0 |
| 155 Uzun Akış II | zincirlerin ilk halkaları 304,4664 → 223,4876 · 56,1910 → 153,2112 | 0 → 44 | 0 → 0 |

- **Hız 2 örtüsü:** 49 yeni tabanla daha iyi (32 koşuda 3★ ortalama 18 → 26), örtüsü aynı kaldı. 72 ve 155'te yeni yerler hız 2'de 3★'ı kapatıyor (0 ve 3 / 32); örtü v0.99.117'deki yerleri korur. 141'in taşıması artık herkes için, örtüden çıktı. Hız 2 yerleşimi yalnız 49'da değişti.
- **Kayıt:** yıldız ve ateşböceği sayıyla saklanır, konumla değil; eski kayıt aynı kalır. Altının kimliği konuma bağlıdır: 141'de eski yerde kalır (`ffEskiYer`), zincir halkaları altın taşımaz.
- Test: `node tools/yer-test.js`. `?ffyer=0` eski yerleri açar.

71 ve 135 bugünkü kuralda sağlam (zinciri gören botla 14 ve 28 / 32); öneri yok.

## 11. bölüm: Üç TAM (Görev 44, v0.99.117)
Hız 2'de hız halkası hep aynı attığı için "Çekilirken Bırak" dersi boşa düşmüştü. Örtü bölümü yeniden yazıyor (`TARIF`): hız halkası yok, on sekizlik uygulama bölmesi zikzak, halka araları 185–215 birim. Atış hakkı (29), akış hedefi (x10), ateşböceği sayısı (3) eskisi gibi, kuyu 6 m daha uzun. Cümleler öğretim yolunun 5. ve 6. dersiyle aynı.

| Yer | Türkçe | İngilizce |
|---|---|---|
| Ad | Üç TAM | Three PERFECTs |
| İpucu | İp halkaya varmadan hemen önce bırak: TAM! Üç TAM üst üste seni fırlatır. | Let go just before you reach the ring: PERFECT! Three in a row launch you. |
| Duvar, 1. halka | Varmadan hemen önce bırak: TAM! | Let go just before you arrive: PERFECT! |
| Duvar, 4. halka | Üç TAM üst üste: fırlarsın. | Three PERFECTs in a row: you launch. |
| Duvar, 11. halka | Akışta üç TAM: bir fırlatma daha. | Three PERFECTs in a flow: one more launch. |

Usta bot koşu başına ~3 kez üç TAM, ~4 kez akış fırlatması yaşıyor. Üç ateşböceğinin ikisi yan yoldan ana yola alındı; 3★ 16 koşuda 15 (önceki yerleşimde 9), temkinli bot bitiriyor ama 3★ almıyor. 94 (ikinci yolculuktaki eşi) değişmedi.

## Taşınan ateşböcekleri (11)
Ölçüt: hızlı botlar (kusursuz + akis, 16 koşu) bugünden en az 6 az ve en çok 3 kez alıyor, ya da temkinli bugün aldığını hiç alamıyor. Yeni yer: en yakından başlayarak, aynı ekranda (dikeyde en çok 320 birim), hızlının ≥ 11/16 ve temkinlinin ≥ 6/8 aldığı ilk boş düz halka.

| Bölüm | Eski → yeni | Hızlı, bugün → hız 2 → taşınınca (16) | Temkinli (8) |
|---|---|---|---|
| 20 Kor Halka | 304,2075 → 233,1899 | 16 → 1 → 14 | 7 → 7 → 8 |
| 23 Tepede Süzül | 207,1495 → 297,1505 | 15 → 3 → 12 | 8 → 0 → 8 |
| 46 İzleyen Su | 152,2845 → 242,2855 | 16 → 9 → 13 | 8 → 0 → 8 |
| 92 Taş Duvar II | 56,4211 → 178,4399 | 16 → 2 → 16 | 8 → 8 → 8 |
| 98 Hepsi Bir Arada II | 79,4961 → 164,5150 | 16 → 2 → 15 | 8 → 8 → 8 |
| 101 Gün Işığı II | 196,1700 → 286,1710 | 16 → 7 → 12 | 8 → 0 → 8 |
| 121 Geçit ve Yay II | 212,3377 → 56,3540 | 15 → 1 → 15 | 8 → 8 → 7 |
| 125 Erken Bırak II | 224,2844 → 112,3020 | 16 → 3 → 16 | 7 → 7 → 7 |
| 129 İzleyen Su II | 139,1833 → 56,1843 | 15 → 3 → 15 | 8 → 0 → 8 |
| 159 İki Yol ve Akıntı II | 56,5052 → 128,4880 | 12 → 2 → 15 | 8 → 8 → 8 |
| 163 Son Kuyu II | 215,1661 → 304,1843 | 16 → 3 → 15 | 7 → 8 → 7 |

Ölçüte uyup taşınmayan 5: 59 ve 142 (kraliçe ateşböceği), 49 ve 165 (parlak zincirin halkası), 72 (fırlatma yolunun ucu; 15 → 0).

## Akış hedefi (1)
Kural: kusursuz botun ortancası ve akis botunun en iyi dörtte biri hedefe ulaşmıyorsa yeni hedef ikisinin küçüğü (24 tohum); hiç yükselmez. **121: x12 → x11** (kusursuz %33 → %79, akis %67 → %71). 62'ye bakıldı, yerinde kaldı.

**Ölçüm tuzağı:** ilk ölçümde 18 hedef inecek görünüyordu. Hepsi makaralı bölümdü ve neden oyun değil, makarayı bilmeyen akış botuydu (bilinen kusur, `docs/makara-hikaye.md`). Hızlı botlar artık makarayı doğru anda bırakıyor; makaralı 28 bölüm yeniden ölçüldü.

## Hâlâ zor 3★ (14 bölüm; Görev 37'deki durum, v0.99.117'de onarıldı)
Hızlı iki bot 16 koşuda alamadı; 155 dışında hepsinde başka bot ya da rastgele arama üç madalyayı aynı koşuda buldu, yani mümkün.
- Bugün de böyle: 49, 71, 72, 135, 155 (155'i bugünkü kuralla arama da bulamıyor).
- Hız 2 ile: 51, 59, 82, 142, 153, 162, 165 (hepsi parlak zincirli; uzun fırlatma zincirin bir halkasını atlatıyor), 141 (fırlatma yolunun ucundaki ateşböceği) ve 16 (aşağıda).

Düzeltmek zinciri ya da fırlatma yolunu taşımak demekti; Görev 44'te yapıldı (yukarıda "3★ onarımı").

## 16. bölüm (Kutu ve Kapak): bot kusuru
**v0.99.117:** bota asılıyken kutuyu çekmek öğretildi; iki hızlı bot da her koşuda bitiriyor, 16 koşuda 15 kez 3★ alıyor. Bölüm aynı. Eski durum:

Kapak, oyuncu ikinci halkada asılıyken yana basıp raftaki kutuyu çekince açılıyor. Hızlı botlar ip sarılırken bırakıyor, hiç asılı kalmıyor; kutuya bakmayı yalnız asılıyken denedikleri için kapalı kapağın altında aynı halkaya tutunup bırakıyorlar. Temkinli bot asılı kaldığı için kutuyu ilk denemede çekiyor ve her koşuda bitiriyor. Bugünkü kuralda hızlı bot arada bir kutuya şans eseri takılıyordu. Bölüm sağlam. Aşağıdaki kutuyu çekme istisnasını kullanan tek bölüm bu.

## Öğretim ve metinler
Öğretilen her hareket (panel, hız halkası, kutu, kor, yay, rüzgâr, sarkaç, makara, geçit, zincir, çark, akıntı) hız 2'de yapılabiliyor; 1–6'daki ateşböceklerinin hepsi alınıyor. **5. bölüm** sağlam: metni kenar kuralını anlatıyor, üç ateşböceği de alınıyor (kusursuz 6/8 koşuda 3★).

10 ve 11. bölümün üç metni yanlıştı: hız 2'de hız halkası ne zaman bırakılırsa bırakılsın aynı atıyor. `js/dil.js` → `H2M`, yalnız `?hiz=2`, TR ve EN:

| Eski | Yeni |
|---|---|
| Mavi oklu halkaya tutun ve bırak: yukarı fırlarsın. Çekilirken bırakırsan daha da hızlanırsın. | Mavi oklu halkaya tutun ve bırak: hep aynı güçle yukarı fırlarsın. |
| Çekilirken bırakırsan daha da hızlanırsın. | Ne zaman bırakırsan bırak, hep yukarı atar. |
| İp seni çekerken bırak: hız halkasından daha da hızlı fırlarsın. | Hız halkası seni hep yukarı atar. Havadayken sıradakine bas. |

## Açık işler
- 94 (11'in ikinci yolculuktaki eşi) hız 2'de hâlâ "Çekilirken Bırak" adını ve hız halkalarını taşıyor.
- Hepsi botla ölçüldü; telefonda denenmedi (`docs/telefon-testi.md` §131).
- Temkinli bot 51, 82, 125, 127 ve 134'te yarıdan az 2★ alıyor; bugün de böyle, dokunulmadı.
- Hız 2 değerleri değişirse ölçüm yinelenmeli.

## Yeniden ölçmek
`JSON=ham.json ARA=600 node tools/uyarlama-olcum.js` (~15 dk) · `ONERI=ates OKU=ham.json UYARLAMA=0 node tools/uyarlama-olcum.js` · örtüye yazınca `ONERI=esik TOHUM=24 OKU=ham.json node tools/uyarlama-olcum.js`. Ham veri örtüsüz alınmalı (`UYARLAMA=0`).
