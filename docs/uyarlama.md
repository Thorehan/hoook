# Bölümleri hız 2'ye uyarlama (Görev 37, v0.99.109)

Yerleşim yeniden tasarlanmadı. Hikâye 1–166 hız 2 ile ölçüldü, yalnız yeni kuralla bozulan onarıldı. Onarım `js/uyarlama.js` örtüsünde ve yalnız `?hiz=2` açıkken geçerli (`gen.js` → `uyarla`). Kapalıyken ve yalnız `?kanca=2` ile bölümler bayt bayt aynı. Node'da `UYARLAMA=0` örtüyü kapatır. Test `node tools/uyarlama-test.js`.

## Yıldız süreye bağlı değil
3★ = üç madalya aynı koşuda (bütün ateşböcekleri · atış ≤ `par`, fenere dönmeden · en uzun akış ≥ `flow`), 2★ = en az biri. Uyarlanacak eşik bu yüzden süre değil, atış hakkı ve akış hedefi. `par` rota uzunluğundan gelir, `flow` tarifteki sayıdan.

## Sonuç
- **Bitirme:** 166 bölümün hepsi bitiyor. Temkinli bot 664 koşunun 664'ünü bitirdi.
- **Ateşböceği:** 565'in hepsi bir koşuda alınabiliyor; hiçbiri imkânsız değil. 11'i fiilen kaybolmuştu (hızlı oyuncu üstünden uçuyor ya da kenardaki halka öne geçiyor), yanındaki halkaya taşındı.
- **Eşik:** bedava 3★ yok (temkinli bot hiç almıyor). Kusursuz botun akışı hedefin ortancada 1,92 katı, bugünkü gibi; atışı da aynı (0,66 · 0,67). Yalnız 1 hedef değişti.
- **Sorunsuz bölüm: 152.** Hızlı iki botun 16 koşuda hiç 3★ alamadığı 14 bölüm aşağıda.

| Koşuların yıldızı (3★ / 2★ / 1★ / geçemedi, %) | Bugün | Hız 2, örtüsüz | Hız 2, örtülü |
|---|---|---|---|
| kusursuz | 69,0 / 29,6 / 0 / 1,4 | 57,9 / 41,5 / 0 / 0,6 | **61,3** / 38,1 / 0 / 0,6 |
| akis (%5 hata) | 60,3 / 33,5 / 0 / 6,2 | 49,8 / 47,7 / 0 / 2,4 | **52,3** / 45,3 / 0 / 2,4 |
| temkinli (%5 hata) | 0 / 83,3 / 9,1 / 7,6 | 0 / 83,4 / 8,4 / 8,2 | 0 / 84,3 / 7,5 / 8,2 |

166 bölüm × 8 tohum, tek deneme. Hız 2'de 3★ hâlâ bugünkünden seyrek: uzun fırlatma arada kalan ateşböceğini atlatıyor.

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

## Hâlâ zor 3★ (14 bölüm)
Hızlı iki bot 16 koşuda alamadı; 155 dışında hepsinde başka bot ya da rastgele arama üç madalyayı aynı koşuda buldu, yani mümkün.
- Bugün de böyle: 49, 71, 72, 135, 155 (155'i bugünkü kuralla arama da bulamıyor).
- Hız 2 ile: 51, 59, 82, 142, 153, 162, 165 (hepsi parlak zincirli; uzun fırlatma zincirin bir halkasını atlatıyor), 141 (fırlatma yolunun ucundaki ateşböceği) ve 16 (aşağıda).

Düzeltmek zinciri ya da fırlatma yolunu taşımak demek: yerleşim işi.

## 16. bölüm (Kutu ve Kapak): bot kusuru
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
- **3★'ı hız 2'de zorlaşan 9 bölüm (karar, Fable 20/12):** parlak zincirli 51, 59, 82, 142, 153, 162, 165 ile 16 ve 141, telefon testinden sonraki yerleşim görevine kaldı.
- **11. bölüm (karar, Fable 20/12):** adı hâlâ "Çekilirken Bırak" ama hız 2'de öğrettiği şey kalmadı. Hız 2 varsayılan olursa üç TAM / akış fırlatmasını öğreten bölüm olarak yeniden yazılacak (bunu anlatan metin şu an yok; 13. bölüm yalnız TAM'ı anlatıyor). O zamana kadar dokunulmaz.
- Temkinli bot 51, 82, 125, 127 ve 134'te yarıdan az 2★ alıyor; bugün de böyle, dokunulmadı.
- Hız 2 değerleri değişirse ölçüm yinelenmeli.

## Yeniden ölçmek
`JSON=ham.json ARA=600 node tools/uyarlama-olcum.js` (~15 dk) · `ONERI=ates OKU=ham.json UYARLAMA=0 node tools/uyarlama-olcum.js` · örtüye yazınca `ONERI=esik TOHUM=24 OKU=ham.json node tools/uyarlama-olcum.js`. Ham veri örtüsüz alınmalı (`UYARLAMA=0`).
