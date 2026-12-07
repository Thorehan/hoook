# Erken bölümlerde sönme incelemesi (Görev 7 A, v0.99.65, 08/12/2026)

Fable'ın Görev 7'si, Törehan onayı 08/12. **Oyun kodu değişmedi; bu yalnız rapor.** Karar Törehan'da.

Kaynaklar:
- Gerçek veri: `node tools/olcum-rapor.js 8` ve D1'den gün gün `SELECT` (30/11–07/12, 96–99 açılış, günde 1–12 oyuncu).
- Bot ölçümü: yeni araç `node tools/acemi-olcum.js` (acemi oyuncu modelleri, tek deneme; oyuna dokunmaz). Komutlar §6'da.

## 0 · Kısa sonuç

1. **Sönme düşüş sınırından** (tutunulan en yüksek yerin 26 m altı). Taş Kuyu'da su yok, başka ölüm yolu yok. Ölümcül an hep aynı: **havadayken yanlış yana basmak.**
   - O yanda hedef yoksa boş atış olur: kanca gidip döner, 0,4 sn kilit gelir, Çıra düşmeye devam eder.
   - O yanda aşağıda kalmış bir halka varsa kanca ona tutunur ve Çıra'yı aşağı çeker.
   - Asılıyken yanlış yana basmak zararsızdır (ip bırakılmaz).
2. **%30'da tek bir yer yok.** Her tutunmada küçük bir sönme olasılığı var; uzun bölümde birikir. Sönmeler başta yığılır (ilk ~%20'de sönen dibe düşer, %0–10 görünür) ve bölüme özgü birkaç sıcak noktada toplanır. %30 bunların ortalaması. Ölçülen yer sönme anındaki yerdir, yani 26 m düşüşten sonrası; asıl ulaşılan yer ~10 puan yukarıda.
3. **Zor bölümler uzun bölümler.**
   - 3, 5, 6, 12 ve 14 numaralılarda 28–31 tutunma var, boy 240–280 m.
   - Kolay görünenler (1, 4, 13) zikzak öğretim bölümleri: 19 tutunma, 130–170 m.
   - Öğret bölümünden uygula/sına bölümüne geçişte uzunluk ~1,6 katına çıkıyor ve aynı yana art arda basılan yerler başlıyor.
4. **Gerçek oranlar bir kişinin dirençli denemeleri.** "3. bölüm %14" aslında 06/12'de muhtemelen tek oyuncunun 10 sönme + 1 geçişi. 5, 6, 12–14 ve 59/60, 112, 132'de de aynı şey var (§5). Yön doğru, ama oran "oyuncuların %86'sı takıldı" demek değil.
5. **Öneri:** önce kurallara dokunmayan, ucuz ve geri alınabilir adım (§4 Seçenek A). Mekanik gevşetme (B) ancak çıkış sonrası verisi aynı şeyi gösterirse.

## 1 · Nerede ve neden sönüyorlar

### Gerçek veri gün gün

| Bölüm | Gün | Sönme | Geçiş | Sönme başına ort. süre | Sönme yeri ort. |
|---|---|---|---|---|---|
| 3 | 30/11 | 2 | 0 | 9 sn | %32 |
| 3 | 06/12 | 10 | 1 | 12 sn | %32 |
| 3 | 07/12 | 0 | 1 | | |
| 5 | 07/12 | 10 | 2 | 16 sn | %30 |
| 6 | 07/12 | 5 | 1 | 17 sn | %34 |
| 12 | 03/12 | 3 | 1 | 13 sn | %42 |
| 13 | 03/12 | 4 | 1 | 12 sn | %26 |
| 14 | 03/12 | 4 | 0 | 11 sn | %24 |

- Sönmeler kümeli: aynı gün art arda.
- 12, 13 ve 14 aynı gün (03/12). Muhtemelen bir oyuncu sırayla ilerliyor ve 14'te bırakıyor; o gün 4 oyuncu vardı.
- Sönme başına süre 11–17 sn. Bölüm sönünce 0,75 sn sonra kart göstermeden baştan başlıyor (`game.js` → `reset`). Yani oyuncu hızlı, art arda deniyor ve her denemede bölümün üçte birine varıyor.

### Mekanizma

`engine.js` → adım sonu: tutunulan en yüksek yerin `def.dusus` = 520 birim (26 m) altı sönmedir. Taş Kuyu'da (1–18) su yok, kurtarma kancası açık, boş atış kilidi 0,4 sn, yanlış taraf ipi bırakmaz (`bosBirak` bölge ≥1'de).

Serbest düşüşte 26 m yaklaşık 0,83 sn. Asılıyken parmağı kaldırıp bekleyen oyuncu bile aşağı yukarı 0,8 sn içinde basarsa kurtulur. Asılıyken yanlış yana basmak zararsız: kanca boşa gider, ip kalır. Asılı beklemek de zararsız: bu bölgede su yok.

Tehlike havadayken başlıyor. Acemi modeli adım adım izlendi (`IZ=<tohum> node tools/acemi-olcum.js`; 3. bölüm, "sarıl-bırak" modeli; "sınıra" sütunu, sönmeye kalan düşüş):

```
havada  sınıra 391  düşüş hızı 615  bas sağ → BOŞ           → 0,42 sn sonra söndü
havada  sınıra 465  düşüş hızı 405  bas sol → aşağıdaki halka (273 aşağı)
havada  sınıra  86  düşüş hızı 486  bas sağ → aşağıdaki halka (72 aşağı) → söndü
```

Sönmelerin iki kaynağı:

1. **Havada boş atış.** Basılan yanda hedef yok. Kanca gidip dönene ve 0,4 sn kilit bitene kadar yeni atış yok. Bu sürede Çıra zaten düşerken 300–450 birim daha düşer. Sınırın 400 birimden azı kaldıysa sönme kesin.
2. **Havada aşağıdaki halkaya tutunmak.** Düşerken bir yanda yalnız aşağıda kalan halka var. Nişan kuralı tutunmuyorken aşağıyı da seçer (bu taraf yukarı → yan → aşağı). Kanca o halkaya tutunur ve Çıra geri iner. Sınır yaklaşır, sonraki küçük hata söndürür.

Model sönmelerinin nedeni (`NEDEN=1`, son 1,5 sn içinde boş atış varsa "boş"):

| Bölüm | sarıl-bırak: boş atış | geç dokunuş | savrul+zikzak: boş atış | geç dokunuş |
|---|---|---|---|---|
| 1 | %69 | %31 | %50 | %50 |
| 3 | %63 | %37 | %50 | %50 |
| 5 | %71 | %29 | %33 | %67 |
| 13 | %52 | %48 | %53 | %48 |

(200 deneme; modeller §2'de.) "Geç dokunuş" sönmelerinin çoğunda da bir önceki hamle aşağıdaki halkaya tutunmaktı (iz). Saf "parmak kalktı, hiç basmadı" sönmesi az. Ortanca: sönme, son bırakıştan 0,1–0,2 sn sonra.

### "%30" nedir

Tek bir yer değil. Model sönmelerinin yeri (`HIST=1`, 200 deneme, sönme sayısı; %0–10, %10–20 … %90–100):

```
  3 sarıl-bırak     60   7  11   4   5  20   1  23   5   0
  3 öğrenen sarıl   57   3  10   1   6  12   1  13   9   0
  5 sarıl-bırak     26  19  15  21  25   9   3  17   8   0
 14 sarıl-bırak     64  25  12  11  11   3   5  12  15   0
```

- **Erken yığılma (%0–10).** Bölümün ilk ~%20'sinde sönen, dibe kadar düşmüş görünür: 26 m düşüş 3. bölümde boyun ~%10'u. Gerçekte 1. bölümün 4 sönmesi %5'te; bu kalıp.
- **Bölüme özgü birkaç sıcak nokta.** 3'te %50–60 ve %70–80, 12'de %20–30 ve %60–90. Bunlar aynı yana art arda basılan ya da basamağı uzun yerler.
- Gerçek ortalama (%26–42) bu dağılımın ortalaması. Tek bir halka değil; tutunma başına küçük risk uzun bölümde birikiyor. 3. bölümün ~31 tutunmasında tutunma başına ~%5 risk tek denemede ~%20 geçme verir.
- Ölçülen yer sönme anındaki yer (`game.js` → `istatBitir`: Çıra'nın o anki yüksekliği). Oyuncu en yüksek noktadan 26 m düşmüş olur; asıl ulaşılan yer ~10 puan yukarıda.

**Kurtulma şansı.** Asılıyken: tam. Havada, sınıra ≥450 birim varken doğru yana basarsa: neredeyse tam. Havada yanlış yana basınca (boş atış): sınıra 450 birimden az kaldıysa yok.

### Bölüm uzunluğu ve diziliş

`DIZILIS=1 node tools/acemi-olcum.js 0 1-14`; "aynı taraf" Çıra'ya göre bir önceki halkayla aynı yana basılan yer:

| Bölüm | Tür | Tutunma | Boy | Aynı taraf | Gerçek geçme |
|---|---|---|---|---|---|
| 1 | öğret, zikzak | 19 | 132 m | 1 | %56 (9) |
| 2 | uygula | 28 | 214 m | 7 | %67 (6) |
| 3 | sına | 31 | 258 m | 5 | %14 (14) |
| 4 | öğret, zikzak | 19 | 172 m | 2 | %60 (5) |
| 5 | uygula | 28 | 239 m | 9 | %23 (13) |
| 6 | sına | 31 | 278 m | 7 | %17 (6) |
| 12 | sına | 31 | 279 m | 11 | %29 (7) |
| 13 | öğret, zikzak | 19 | 163 m | 2 | %33 (6) |
| 14 | uygula | 28 | 248 m | 4 | %0 (5) |

- En güçlü ayrım **uzunluk**. Öğretim bölümleri 19 tutunma; uygula/sına 28–31 tutunma, ~1,6 kat.
- Aynı yana art arda basma 1 ve 4'te neredeyse yok, ötekilerde 4–11 kez. Zikzakta "sıra hep değişir" alışkanlığı her zaman doğru; ötekilerde bu alışkanlık havada boş atışa götürür.
- Basamak yüksekliği (ort. dy 138 → 166–180) daha küçük etken: hepsi menzilde (≤300).

## 2 · Bot modelleri gerçek veriyi veriyor mu

Eski modeller (`tools/hikaye-denge.js`) acemiyi göstermiyor. "temkinli %20" bütün erken bölümleri tek denemede %100 geçiyor: hatası asılıyken yanlış taraf (zararsız) ya da havada 0,9 sn bekleme. Ayrıca her basıştan önce ipi bırakıp hemen yeniden basıyor; parmağın kalkıp düşüldüğü an hiç yok.

`tools/acemi-olcum.js` dokunuşu oyundaki gibi kuruyor: parmak iner (bas), bir süre kalır, kalkar (ip bırakılır). Sonraki dokunuşa kadar Çıra serbest. Modeller:

| Model | Davranış |
|---|---|
| savrul | Çekilirken rastgele bir yerde bırakır (öğretilen hareket). Sonraki dokunuş 0,15–0,45 sn sonra. %10 yanlış taraf |
| savrul+zikzak | savrul; ayrıca hedef bir öncekiyle aynı yandaysa %50 öbür yana basar ("sıra hep değişir" alışkanlığı) |
| savrul geç | savrul, tepki 0,3–0,7 sn, %15 ihtimalle havada 0,4–0,9 sn daha bakar |
| sarıl-bırak | Halkaya kadar sarılır, 0,2–0,8 sn asılı kalır, parmağı kaldırır (durgunken düşer), 0,15–0,45 sn sonra basar. %10 yanlış taraf |
| kısa dokunuş | Basılı tutmaz: 0,08–0,22 sn dokunur. %10 yanlış taraf |
| öğrenen sarıl | sarıl-bırak; yanlış taraf ilk dokunuşlarda %24, ~15 dokunuşta %6'ya iner; tepki başta 1,5 kat |

Tek deneme geçme oranı (200 deneme; gerçek veri deneme başına, parantezde deneme sayısı):

| Bölüm | Gerçek | savrul | savrul+zikzak | savrul geç | sarıl-bırak | kısa dokunuş | öğrenen sarıl |
|---|---|---|---|---|---|---|---|
| 1 | %56 (9) | %95 | %82 | %50 | %68 | %90 | %75 |
| 2 | %67 (6) | %90 | %81 | %30 | %61 | %90 | %74 |
| 3 | %14 (14) | %91 | %75 | %27 | %31 | %84 | %41 |
| 4 | %60 (5) | %91 | %72 | %22 | %28 | %86 | %38 |
| 5 | %23 (13) | %87 | %62 | %28 | %28 | %85 | %39 |
| 6 | %17 (6) | %87 | %70 | %26 | %19 | %79 | %21 |
| 12 | %29 (7) | %91 | %74 | %15 | %34 | %86 | %58 |
| 13 | %33 (6) | %94 | %80 | %29 | %45 | %88 | %66 |
| 14 | %0 (5) | %92 | %82 | %27 | %18 | %89 | %33 |

**Gerçeğe en yakın: "sarıl-bırak" ve "öğrenen sarıl".**
- Halkaya sarılıp asılı kalıyor, parmağı kaldırıyor, sonra sıradakine basıyor. Arada yanlış yana basıyor.
- 3, 5, 6, 12 ve 14'te gerçek oranlarla aynı bölgede: %14–29'a karşı %18–41.
- 1. bölümde gerçek %56; model %68–75.
- Öğrenen model gerçekteki 1. bölüm sönmelerinin yerini de veriyor: çoğu %0–10'da, gerçek %5.

"savrul" (öğretilen doğru hareket) %87–95 geçiyor. Yani bölümler, öğrettiği hareketi yapan acemiye zor değil. Zor olan, hareketi henüz kavramamış oyuncu: sarılıp asılı kalan ve havada iki yana deneyen.

**Modellerin eksik bıraktığı insan davranışları:**
1. **Bölümden bölüme öğrenme ve seçilim.**
   - 4. bölüm gerçekte %60, modelde %28–38.
   - 4'e yalnız 3'ü geçmiş (ve orada ~10 kez sönmüş) oyuncu gelir; zikzak öğretim bölümü de kısa.
   - Modelin hata oranı bölüm başında sıfırlanıyor.
2. **Aynı kişinin tekrarı.** Gerçek "deneme başına" oranı, bir oyuncunun aynı gün kaç denemede geçtiğidir (§1 tablo). Model ise birbirinden bağımsız oyunculardır.
3. **İlk dokunuşta kararsızlık.** Bölüm başında asılıyken beklemek bu bölgede zararsız; modellerde yok, sonuca etkisi de yok.
4. **Ekranı okumak.** Düşüş sınırı yükselen su olarak çiziliyor (v0.99.9). Bunu gören oyuncu belki daha erken basar; modelde görme yok.

## 3 · Öğretim sırası

| Bölüm | Ne öğretiyor / sınıyor | Duvar yazıları |
|---|---|---|
| 1 İlk Halka (öğret, zikzak) | yan seçme, basılı tut, bırak | "Halka hangi yandaysa ekranın o yanına bas." · "Basılı tut: ipe sarılırsın." · "Bırak: savrulursun. Sonra sıradakine bas." |
| 2 Bırak ve Savrul (uygula) | adı bırakıp savrulmak; yazısı ateşböceği | "Parlayan halkada ateşböceği var. İçinden geç ya da tutun." |
| 3 Kova (sına) | 1–2'nin hepsi, şimdiye dek en uzun bölüm | yalnız kova: "En üstteki kovaya tutun: gün ışığı!" |
| 4 Savrul (öğret, zikzak) | ipi halkaya varmadan bırakmak, havadan tutunmak | "İpi halkaya varmadan bırak: yukarı fırlarsın." · "Havadayken sıradakine bas: akış!" · "Asılı kalmadan zincirle: x2, x3…" |
| 5 Havadan Tutun (uygula) | 4'ün uygulaması | ateşböceği yazısı |
| 6 Akış Zinciri (sına) | 4–5'in hepsi | yok |

Bulgular:
- **3'ü kolaylaştıran hareket 4'te öğretiliyor.** "savrul" modeli (çekilirken bırak, havada sıradakine bas) 3'ü %91 geçiyor. Bu hareketin asıl öğretimi ("İpi halkaya varmadan bırak", "Havadayken sıradakine bas") 4. bölümde. 1'de tek satır var: "Bırak: savrulursun. Sonra sıradakine bas."
- **2, 3'e hazırlamıyor.** Adı "Bırak ve Savrul", ama tek yazısı ateşböceği üstüne. İlk kez aynı yana art arda basılan yerler 2'de çıkıyor (7 kez). Uzunluk 1'in 1,5 katı, 3 ise 2 katı.
- **1–18'de hiç anlatılmayan üç kural** (sönmenin kendisi):
  1. Düşüş sınırı: tutunduğun en yüksek yerin 26 m altı. Yükselen su olarak çiziliyor, ama "Su artık seni izliyor" yazısı ilk kez 45. bölümde (Kristal). Taş Kuyu'da oyuncu suyun neden geldiğini okumuyor.
  2. Havada yanlış yana basmak: kanca boşa gider ve kısa süre atış yok.
  3. Düşerken basılan yanda yalnız aşağıda halka varsa kanca ona tutunur ve aşağı çeker.
- **Sönmede geri bildirim yok.** Bölümde sönünce 0,75 sn sonra kart göstermeden baştan başlıyor. "çok düştün" mini yazısı yalnız su çizilmediğinde çıkıyor; Taş Kuyu'da sınır su olarak çizildiği için çıkmıyor. Oyuncu neden söndüğünü öğrenmiyor; 10 kez aynı yerde sönüp bırakmak bu.

Tanıtım ve duvar yazıları 3. bölümdeki hata için yetmiyor: yazılar "nasıl ilerlenir"i anlatıyor, "neden sönülür"ü anlatmıyor.

## 4 · Seçenekler

Bot ölçümü: `tools/acemi-olcum.js`; seçenek yalnız araçta denendi, oyun değişmedi. 100 deneme, tek deneme geçme. Her hücre önce bugün, sonra seçenek:

| Bölüm | sarıl-bırak | öğrenen sarıl | savrul+zikzak | spam | sağ / sol |
|---|---|---|---|---|---|
| | **düşüş sınırı 26 → 40 m** (`DUSUS=800`) | | | | |
| 1 | %76 → %95 | %76 → %97 | %80 → %94 | %70 → %82 | %0 |
| 3 | %26 → %52 | %43 → %73 | %74 → %88 | %42 → %48 | %0 |
| 5 | %26 → %54 | %43 → %71 | %69 → %91 | %66 → %84 | %0 |
| 6 | %13 → %28 | %21 → %39 | %74 → %88 | %41 → %56 | %0 |
| 12 | %37 → %69 | %56 → %81 | %79 → %93 | %55 → %64 | %0 |
| 14 | %19 → %52 | %28 → %65 | %73 → %93 | %56 → %65 | %0 |
| | **havada boş atış yok** (`HAVADA=1`: havada boş yana basınca kanca öbür yandaki hedefe gider) | | | | |
| 3 | %26 → %61 | %43 → %67 | %74 → %86 | %42 → **%96** | %0 |
| 5 | %26 → %77 | %43 → %79 | %69 → %79 | %66 → **%93** | %0 |
| 6 | %13 → %41 | %21 → %37 | %74 → %82 | %41 → **%98** | %0 |
| | **boş atış kilidi 0,4 → 0,15 sn** (`BOSKILIT=0.15`) | | | | |
| 1 | %76 → %81 | %76 → %84 | %80 → %86 | %70 → **%98** | %0 |
| 3 | %26 → %36 | %43 → %50 | %74 → %80 | %42 → **%92** | %0 |
| 4 | %26 → %30 | %38 → %47 | %66 → %77 | %40 → **%92** | %0 |

"Havada boş atış yok" ve "kısa kilit" spam'ı %90'ın üstüne çıkarıyor. Acemiye katkıları da küçük ya da düşüş sınırından az. **İkisi de elendi:** "Karar önemli olmalı" kuralını bozuyorlar.

### Seçenek A · Sönmede bir kez "neden söndün" (önerilen ilk adım)

Kural değişmez; oyuncuya sönmenin nedeni bir kez söylenir.
- **1. Sönme kartı.** 1–6 numaralı bölümlerde ilk düşüş sönmesinde, baştan başlamadan önce küçük, oyunu durduran tek kart. Tırmanırken değil, sönmeden sonra; "tırmanırken büyük yazı yok" kuralına uyar. Metin önerisi:
  - "Su, tutunduğun en yüksek yerin altında bekler."
  - "Havadayken halkanın olduğu yana bas; boş yana basarsan kanca döner."
  - Bir kez görünür (`save` işareti). İsteğe bağlı: 3. sönmede bir kez daha, kısa.
- **2. Duvar yazısı.**
  - 2. bölümün yazısına "Bırak: savrul" hareketi eklenir; bugün bu 4'te öğretiliyor. Örnek: 2'nin 1. halkasına "Halkaya varmadan bırak, havada sıradakine bas."
  - 3'e "Su seni izler: çok düşme." gibi tek satır.
  - Yazılar halkaya bağlı metin; üretici rastgele sayı çekmez. Uygulamada `gen.js` sırası denetlenmeli.
- **Neyi bozabilir:**
  - Tek taraf, spam, usta süreleri, madalyalar, kayıtlar ve hayaletler, bölüm numaraları: hiçbirine dokunmaz (mekanik aynı, regresyon birebir kalmalı).
  - Görünür arayüz değişikliği: Fable onayı gerekir.
  - Yeni metinler İngilizce sözlüğe de girer.
  - Etkisi botla ölçülemez; ancak oyuncu verisiyle ölçülür (3 ve 5'te deneme başına geçme, `b_ilk` hunisi).
- **Bedel:** küçük; geri alınması kolay.

### Seçenek B · Erken bölümlerde düşüş sınırını gevşetmek

Örnek: 1–6'da 26 m yerine 40 m (`def.dusus` 520 → 800). Ya da 1–12 boyunca 40'tan 26'ya kademeli.
- **Ölçülen etki:** acemi modellerinde 3 ve 5'in tek deneme geçmesi ~2 katına çıkar (sarıl-bırak %26 → %52–54, öğrenen %43 → %71–73).
- **Neyi bozabilir:**
  - Spam biraz kolaylaşır (3: %42 → %48, 5: %66 → %84). Uygulanırsa `node tools/spam.js` ve `hikaye-denge` spam sütunu yeniden bakılmalı.
  - Tek taraf bugünkü gibi geçemez (%0).
  - Usta süreleri ve madalya süreleri: değişmez; usta düşmez.
  - Kayıtlar ve hayaletler: değişmez. Hayalet kazanılmış koşudur ve sınıra hiç değmemiştir; 40 m ile de aynı oynar.
  - Bölüm numaraları: değişmez. Rastgele sayı sırası: değişmez (yalnız bir tanım değeri).
  - Değişen: `denge`, `bot`, `hikaye-denge` çıktıları o bölümlerde değişir, yeni taban gerekir.
  - Yükselen su 14 m daha aşağıda çizilir; baskı azalır. Bölgeler arası kural farkı oyuncuya anlatılmalı mı? (Taş Kuyu 40, sonrası 26.)
  - Mekanik değişiklik: Törehan kararı ve tam regresyon.

### Seçenek C · Sönünce yakın yerden devam (uzun erken bölümlere orta fener)

Bugün kısa bölümlerde fener yalnız bölge finallerinde var (`gen.js` → `fenerli = !!tarif.final`). Final bölümleri iki parçadan kurulur, arada fener. 3, 5, 6 ve 12'yi aynı biçimde iki parçaya bölmek oyuncunun kaybını yarıya indirir.
- **Neyi bozabilir:**
  - **Bölümlerin dizilişi değişir.** İki parça başka biçimde üretilir; bugünkü halkalar yerinde kalmaz. O bölümlerin rekorları, madalya süreleri ve hayaletleri artık başka bölüme ait olur.
  - Fener yerini rastgele sayı çekmeden koymak gerekir ki başka bölümler kaymasın.
  - Spam'ın sönme bedeli düşer.
  - Ölçüm değişir: fenerden dönüş `b_olum` sayılmaz.
  - "Kısa bölüm: düşen baştan başlar" (v0.85) ve "Devam hakkı kalktı" (v0.64) kararlarına ters düşer.
- **Önerilmez.**

### Seçenek D · Dizilişi yumuşatmak (uzunluk ya da zikzak)

Erken uygula/sına bölümlerini kısaltmak (28–31 → ~22 tutunma) ya da daha çok zikzak.
- **Ölçülen gerekçe:** bölümler arasındaki asıl fark uzunluk (§1).
- **Neyi bozabilir:** C'deki gibi diziliş, rekorlar, madalya süreleri, hayaletler değişir; kısa tarifler (`bolumler.js` → `KISA`) yeniden ölçülür (`denge`, `zincir-olcum`, `ekonomi-olcum` bölüm 19–60 ile).
- **Önerilmez.** Çıkıştan önce en pahalı ve en az geri alınabilir yol.

### Öneri

1. **Şimdi: A.** Kural değişmez, ucuz, geri alınabilir. Görünür değişiklik olduğu için önce Fable onayı.
2. **Çıkıştan 1–2 hafta sonra veriye bak:** 3 ve 5'te oyuncu başına deneme, `yeni` → `b_ilk` 1/3/5/10 hunisi.
   - Hâlâ 3. bölümde yarıdan fazlası takılıyorsa **B**, yalnız Taş Kuyu'nun ilk 6 bölümünde.
   - B gelirse önce spam ölçümü.
3. **C ve D şimdilik önerilmez.** Diziliş ve kayıt kırar, eski kararlara ters düşer.


## 5 · 59/60, 112 ve 132: gerçek zorluk mu, tek oyuncu mu

Hepsinde tek oturum, muhtemelen tek kişi:

| Bölüm | Gün | Kayıt |
|---|---|---|
| 59 | 06/12 | 4 sönme + 1 geçiş |
| 60 | 06/12 | 4 sönme + 1 geçiş |
| 112 | 30/11 | 6 sönme + 1 bırakma + 1 geçiş |
| 132 | 01/12 | 6 sönme + 1 geçiş |

- 112 ve 132 ölçümün ilk iki gününde oynanmış: o günlerde 5–7 oyuncu vardı. İkinci yolculuğa o kadar erken ancak eski kayıtlı ortaklar ya da test varmış olabilir (06–07/12'de 1–170 arasında tek tek geçişler de görülüyor).
- **Gerçek zorluk yönüyle.** Bölgenin kendi kurallarıyla zor bölümler; acemiye uygun değiller.
  - 59 ve 60 Kristal'de, 60 bölge finali.
  - 112 ve 132 ikinci yolculukta; ayna ve karanlık kuralları.
  - Bot ölçümü (tek deneme): "savrul" %72–83. "temkinli %20" 59'da %50, 60'ta %23, 112'de %45, 132'de %63. "sarıl-bırak" %0–4.
  - 5–8 denemede bir geçiş, işini bilen bir oyuncu için beklenen düzey.
- **Ama oran sayılmaz.** Her biri tek kişinin bir oturumu; "%13 geçme" bir oyuncunun 8. denemede geçmesi demek. Bu bölümler için karar verdirecek veri yok. Yeni `b_ilk` hunisi ve çıkış sonrası oyuncu sayısıyla yeniden bakılmalı.

## 6 · Yeniden üretmek

```
node tools/acemi-olcum.js 200 1-14,59,60,112,132    # tek deneme geçme · sönme · sönme yeri ortanca
HIST=1 NEDEN=1 node tools/acemi-olcum.js 200 3,5     # sönme yeri dağılımı ve nedeni
DIZILIS=1 node tools/acemi-olcum.js 0 1-14            # halka dizilişi (aynı taraf, dy, dx)
IZ=<tohum> node tools/acemi-olcum.js 4 3              # tek denemenin adım adım izi
SPAM=1 DUSUS=800 node tools/acemi-olcum.js 100 1-6    # seçenek denemesi (DUSUS, BOSKILIT, HAVADA), spam ve tek taraf
MODEL='[{"ad":"x","tutus":"saril","yanlis":0.1,"tepki":[0.15,0.45]}]' node tools/acemi-olcum.js 100 3
```

- Seçenek anahtarları yalnız araçtaki bölüm tanımını değiştirir; oyun aynı.
- Rastgele sayılar sabit tohumlu; aynı komut aynı sonucu verir.
- Gerçek veri: `node tools/olcum-rapor.js 8`. Gün gün: `sunucu/` içinde `wrangler d1 execute hoook-skor --remote --command "SELECT gun, tur, bolum, sayi, sure, ilerleme FROM olay_sayac WHERE bolum IN (3,5) ORDER BY bolum, gun"`.
