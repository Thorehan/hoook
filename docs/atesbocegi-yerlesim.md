# Ateşböceği yerleşimi: akış yoluna taşıma (Görev 12, 08/12/2026)

> **v0.99.70'te uygulandı (Aşama 2): Törehan S2'yi seçti.** Uygulama, gerçek kodla ölçüm ve regresyon §9'da. §0–§8 Aşama 1'in ölçüm ve önerisidir (v0.99.69 yerleşimiyle).

Fable'ın Görev 12'si. Törehan'ın kararı (08/12):
- Ateşböcekleri akış yoluna taşınır. İyi oyuncu üç madalyayı **tek koşuda** alabilmeli.
- Özel ateşböcekleri yerinde kalır: zincir, fırlatma yolu (dal) ve kraliçe.
- Ek: "aşırı basitleştirme yok". Üç yıldız biraz emek istemeli. Düşünmeden tırmanan hepsini toplamamalı.

**Oyun kodu değişmedi. Bu belge yalnız ölçüm ve öneridir.** Karar Fable ve Törehan'da.

Araç: `node tools/ff-yol-olcum.js` (yeni). Bölümü gerçek üreticiyle kurar. Yerleşimi betiğin içinde değiştirir. Koşuları gerçek motorla oynatır. Komutlar §7'de.

## 0 · Kısa sonuç

1. **Bugün ateşböceklerinin %42'si akış yolunda.** 1–83'te 199 halka ateşböceği var (fırlatma yolu hariç). Akışla tırmanan oyuncu bunların 84'üne zaten uğruyor. Kalan 115'i sapma istiyor. Bölgeye göre yolda olanlar: Taş %48, Maden %49, Kristal %43, Kule %32.
2. **Sapmanın bedeli küçük, ama sapmayı görmek zor.**
   - Usta sapınca ortalama +0,8 atış ve +0,1 sn harcıyor. Akış kopmuyor.
   - Ama 115 sapmanın 42'sini ileriye bakan usta bile alamıyor. Sebep: alternatif halka yalnız bir önceki ana düğümde asılıyken görünüyor. Akış oyuncusu da ana düğümlerin üçte birini atlıyor.
3. **Bugün de üç madalya tek koşuda çoğunlukla alınabiliyor.** Bölümü bilen usta 83 bölümün 78'inde alıyor (%94). Alamadığı 5 bölüm: 34, 52, 58, 72, 83. Sebepleri atış sınırı, fırlatma yolu, zincir ve kraliçe. Yani asıl sorun "imkânsız" değil. Asıl sorun ateşböceğinin **akan oyuncunun önüne çıkmaması**: nişanla oynayan usta bir koşuda üç madalyayı yalnız %48 alıyor.
4. **Öneri: L2 (S2, "yolda ama seçim ister").**
   - Usta 1–83'te bir koşuda üç madalyayı 81 bölümde alıyor (%98). Alamadığı 2 bölüm (43, 72) özel ateşböceği yüzünden; yerleşimle ilgisi yok.
   - Dikkatli oyuncunun ilk denemede üç madalya oranı %35'ten %53'e çıkıyor.
   - Düşünmeden tırmananınki %17'den %30'a çıkıyor. L1'de (hepsi yolda) bu %41 olurdu.
   - Atış ve akış hedefleri değişmez. Halka yerleri ve sayısı da değişmez. Değişen tek şey ateşböceğinin hangi halkada olduğu.
5. **Daha sıkı istenirse S4 (karma).** S2'ye ek olarak Kristal ve Kule'de bir ateşböceği TAM bırakış ister. Böylece dikkatli oyuncunun oranı bölgeyle iner: Taş %65, Maden %58, Kristal %45, Kule %26. Ama bunun için motora yeni bir kural ve yeni bir görüntü gerekiyor (§4.4).

## 1 · Bugünkü durum

### 1.1 Nasıl ölçüldü

- **Akış yolu:** düşünmeden ama hatasız akışla oynayan oyuncunun tutunduğu halkalar. Bu oyuncu iki işaretten yukarıdakine basar ve ip 60 kala bırakır. Her bölüm 6 farklı bırakışla (ip 40, 50, 55, 60, 70, 80 kala) oynandı. Bir ateşböceği, bu koşuların çoğunda tutunulan ya da içinden geçilen halkadaysa "yolda" sayıldı.
- **Sapma bedeli:** ileriye bakan usta (§3.1) ateşböceğine sapar. Aynı koşu sapmadan da oynanır. Farka bakılır: atış, süre, akış kopması ve en iyi akış.
- Fırlatma yolu (dal) ayrı sayıldı. Akışla alınan, kendi rotası olan özel bir yol.

### 1.2 Bölge özeti (S0, 1–83)

| Bölge | Halka ateşböceği | Yolda | Sapma ister | Sapıp alan usta | Alamayan | Sapınca atış | Sapınca süre |
|---|---|---|---|---|---|---|---|
| Taş (1–18) | 46 | 22 (%48) | 24 | 15 | 9 | +0,9 | +0,2 sn |
| Maden (19–36) | 43 | 21 (%49) | 22 | 13 | 9 | +1,0 | +0,1 sn |
| Kristal (37–60) | 53 | 23 (%43) | 30 | 19 | 11 | +0,9 | +0,1 sn |
| Kule (61–83) | 57 | 18 (%32) | 39 | 26 | 13 | +0,6 | +0,1 sn |
| **Hepsi** | **199** | **84 (%42)** | **115** | **73** | **42** | **+0,8** | **+0,1 sn** |

Sapınca akış hiç kopmadı. Akış madalyası hiçbir bölümde gitmedi. Atış sınırı yalnız bir koşuda aşıldı. En iyi akış ortalama 0,8 arttı, çünkü sapan oyuncu atladığı düğüme de tutunuyor.

Yani **sapmanın bedeli değil, sapmanın görünmemesi** sorun. Rota bilen bot her düğüme tutunur: 26–38 atış (par 28–39). Akış oyuncusu 18–25 atış kullanır. Sapma, "atlanan düğüme nerede tutunacağını bilmek" demek.

### 1.3 Bölüm bölüm (1–83)

Sütunlar:
- **Hedef:** madalya için gereken sayı (`ffT`). Zincir 3 sayılır, tamamlanınca +3 eklenir.
- **Yolda / Sapma:** halka ateşböcekleri. Parantez: (usta sapıp aldı / alamadı).
- **+Atış:** sapıp alınca ortalama fazladan atış.
- **Dal:** fırlatma yolundaki ateşböceği (yerinde kalır).
- **S0 / S2 / S4:** "3M tek koşu · dikkatli · düşünmeden".
  - Önce usta: bölümü bilen usta ya da 4 usta koşusundan biri, üç madalyayı tek koşuda alıyor mu.
  - Sonra dikkatli ve düşünmeden modellerinin 4 denemeden kaçında ilk denemede üç madalya aldığı.
- Bölüm başına 4 deneme gürültülü. Güvenilir olan §3'teki bölge oranları.
- Kraliçe 19, 23, 27, … 83'te (19'dan başlayıp her 4 bölümde bir). Sapma sütununda sayılır.

| No | Ad | Hedef | Yolda | Sapma | +Atış | Dal | S0 | S2 | S4 |
|---|---|---|---|---|---|---|---|---|---|
| 1 | İlk Halka | 1 | 1 | 0 | – | – | var · 3/4 · 3/4 | var · 3/4 · 3/4 | var · 3/4 · 3/4 |
| 2 | Bırak ve Savrul | 3 | 1 | 2 (2/0) | +1,5 | – | var · 3/4 · 0/4 | var · 2/4 · 0/4 | var · 2/4 · 0/4 |
| 3 | Kova | 3 | 0 | 3 (2/1) | +3,0 | – | var · 2/4 · 0/4 | var · 4/4 · 2/4 | var · 4/4 · 2/4 |
| 4 | Savrul | 1 | 0 | 1 (0/1) | – | – | var · 2/4 · 2/4 | var · 1/4 · 1/4 | var · 1/4 · 1/4 |
| 5 | Havadan Tutun | 3 | 3 | 0 | – | – | var · 1/4 · 1/4 | var · 2/4 · 1/4 | var · 2/4 · 1/4 |
| 6 | Akış Zinciri | 5 | 4 | 1 (0/1) | – | – | var · 0/4 · 0/4 | var · 2/4 · 2/4 | var · 2/4 · 2/4 |
| 7 | Ahşap ve Taş | 1 | 1 | 0 | – | – | var · 2/4 · 2/4 | var · 4/4 · 4/4 | var · 4/4 · 4/4 |
| 8 | Panelin Karşısı | 3 | 2 | 1 (1/0) | +0,0 | – | var · 1/4 · 0/4 | var · 4/4 · 3/4 | var · 4/4 · 3/4 |
| 9 | Taş Duvar | 3 | 0 | 3 (2/1) | +0,0 | – | var · 2/4 · 1/4 | var · 2/4 · 1/4 | var · 2/4 · 1/4 |
| 10 | Hız Halkası | 2 | 2 | 0 | – | – | var · 3/4 · 3/4 | var · 3/4 · 3/4 | var · 3/4 · 3/4 |
| 11 | Çekilirken Bırak | 3 | 1 | 2 (1/1) | +1,0 | – | var · 3/4 · 1/4 | var · 1/4 · 0/4 | var · 1/4 · 0/4 |
| 12 | Mavi Yol | 3 | 2 | 1 (1/0) | +2,0 | – | var · 0/4 · 0/4 | var · 4/4 · 1/4 | var · 4/4 · 1/4 |
| 13 | TAM | 1 | 0 | 1 (1/0) | +1,0 | – | var · 2/4 · 2/4 | var · 3/4 · 3/4 | var · 3/4 · 3/4 |
| 14 | Uzun Akış | 3 | 1 | 2 (1/1) | +1,0 | – | var · 0/4 · 0/4 | var · 3/4 · 0/4 | var · 3/4 · 0/4 |
| 15 | Hepsi Bir Arada | 3 | 2 | 1 (1/0) | −1,0 | – | var · 1/4 · 0/4 | var · 2/4 · 0/4 | var · 2/4 · 0/4 |
| 16 | Kutu ve Kapak | 1 | 0 | 1 (1/0) | +0,0 | – | var · 2/4 · 1/4 | var · 4/4 · 4/4 | var · 4/4 · 4/4 |
| 17 | Panel ve Hız | 3 | 0 | 3 (2/1) | +0,5 | – | var · 1/4 · 0/4 | var · 1/4 · 0/4 | var · 1/4 · 0/4 |
| 18 | Gün Işığı | 4 | 2 | 2 (0/2) | – | – | var · 0/4 · 0/4 | var · 2/4 · 2/4 | var · 2/4 · 2/4 |
| 19 | Yükselen Su | 2 | 1 | 1 (1/0) | +2,0 | – | var · 3/4 · 3/4 | var · 3/4 · 2/4 | var · 3/4 · 2/4 |
| 20 | Kor Halka | 2 | 0 | 2 (1/1) | +1,0 | – | var · 3/4 · 0/4 | var · 1/4 · 0/4 | var · 1/4 · 0/4 |
| 21 | Sönen Korlar | 3 | 1 | 2 (2/0) | +0,5 | – | var · 2/4 · 0/4 | var · 2/4 · 2/4 | var · 2/4 · 2/4 |
| 22 | Yay | 1 | 0 | 1 (0/1) | – | – | var · 3/4 · 1/4 | var · 1/4 · 2/4 | var · 1/4 · 2/4 |
| 23 | Tepede Süzül | 3 | 1 | 2 (2/0) | +2,0 | – | var · 0/4 · 0/4 | var · 3/4 · 1/4 | var · 3/4 · 1/4 |
| 24 | Yay ve Kor | 3 | 3 | 0 | – | – | var · 0/4 · 0/4 | var · 2/4 · 0/4 | var · 2/4 · 0/4 |
| 25 | Rüzgâr Şeridi | 1 | 1 | 0 | – | – | var · 3/4 · 3/4 | var · 4/4 · 2/4 | var · 4/4 · 2/4 |
| 26 | Rüzgârlı Yol | 3 | 2 | 1 (1/0) | +1,0 | – | var · 2/4 · 0/4 | var · 2/4 · 1/4 | var · 2/4 · 1/4 |
| 27 | Rüzgâr ve Yay | 3 | 1 | 2 (0/2) | – | – | var · 3/4 · 2/4 | var · 1/4 · 1/4 | var · 1/4 · 1/4 |
| 28 | Sarkaç | 1 | 1 | 0 | – | – | var · 3/4 · 3/4 | var · 4/4 · 4/4 | var · 4/4 · 4/4 |
| 29 | Sarkacı Bekle | 3 | 0 | 3 (2/1) | +1,5 | – | var · 1/4 · 0/4 | var · 2/4 · 1/4 | var · 2/4 · 1/4 |
| 30 | Sarkaç ve Kor | 3 | 2 | 1 (0/1) | – | – | var · 1/4 · 1/4 | var · 1/4 · 1/4 | var · 1/4 · 1/4 |
| 31 | Alev | 1 | 0 | 1 (0/1) | – | – | var · 4/4 · 3/4 | var · 4/4 · 3/4 | var · 4/4 · 3/4 |
| 32 | Alevli Rüzgâr | 3 | 3 | 0 | – | – | var · 3/4 · 2/4 | var · 2/4 · 0/4 | var · 2/4 · 0/4 |
| 33 | Alevi Koru | 3 | 2 | 1 (1/0) | −1,0 | – | var · 2/4 · 0/4 | var · 2/4 · 0/4 | var · 2/4 · 0/4 |
| 34 | Makara Rayı | 1 | 0 | 1 (0/1) | – | – | **yok** · 0/4 · 0/4 | var · 4/4 · 4/4 | var · 4/4 · 4/4 |
| 35 | Derin Maden | 3 | 1 | 2 (2/0) | +0,0 | – | var · 0/4 · 0/4 | var · 2/4 · 0/4 | var · 2/4 · 0/4 |
| 36 | Maden Ağzı | 4 | 2 | 2 (1/1) | +2,0 | – | var · 1/4 · 0/4 | var · 2/4 · 0/4 | var · 2/4 · 0/4 |
| 37 | Geçit | 2 | 1 | 1 (1/0) | +1,0 | – | var · 4/4 · 2/4 | var · 4/4 · 3/4 | var · 4/4 · 3/4 |
| 38 | Geçit ve Yay | 3 | 1 | 2 (2/0) | +1,5 | – | var · 1/4 · 1/4 | var · 3/4 · 2/4 | var · 2/4 · 1/4 |
| 39 | Geçit ve Sarkaç | 3 | 0 | 3 (1/2) | +0,0 | – | var · 1/4 · 0/4 | var · 3/4 · 2/4 | var · 0/4 · 1/4 |
| 40 | Mor Kestirme | 3 | 1 | 2 (1/1) | +1,0 | – | var · 0/4 · 0/4 | var · 2/4 · 1/4 | var · 1/4 · 1/4 |
| 41 | Fırlatma Yolu | 1 | 0 | 0 | – | 1 | var · 4/4 · 4/4 | var · 4/4 · 4/4 | var · 4/4 · 4/4 |
| 42 | Erken Bırak | 4 | 2 | 0 | – | 2 | var · 1/4 · 0/4 | var · 2/4 · 0/4 | var · 1/4 · 0/4 |
| 43 | Hızlı Yol | 4 | 0 | 2 (2/0) | +0,0 | 2 | var · 0/4 · 0/4 | **yok** · 2/4 · 1/4 | **yok** · 2/4 · 1/4 |
| 44 | Cesur Yol | 4 | 1 | 1 (1/0) | +0,0 | 2 | var · 1/4 · 1/4 | var · 1/4 · 0/4 | var · 1/4 · 0/4 |
| 45 | Su Seni İzliyor | 1 | 0 | 1 (1/0) | +2,0 | – | var · 3/4 · 3/4 | var · 1/4 · 0/4 | var · 1/4 · 0/4 |
| 46 | İzleyen Su | 3 | 1 | 2 (1/1) | +0,0 | – | var · 1/4 · 0/4 | var · 3/4 · 3/4 | var · 3/4 · 3/4 |
| 47 | İşarete Bak | 3 | 3 | 0 | – | – | var · 2/4 · 2/4 | var · 2/4 · 2/4 | var · 0/4 · 0/4 |
| 48 | Geçit ve Hız | 3 | 2 | 1 (1/0) | +0,0 | – | var · 2/4 · 2/4 | var · 1/4 · 0/4 | var · 1/4 · 0/4 |
| 49 | Parlak Zincir | 7 | 1 | 0 | – | – | var · 1/4 · 0/4 | var · 1/4 · 0/4 | var · 1/4 · 0/4 |
| 50 | Döner Çark | 1 | 1 | 0 | – | – | var · 3/4 · 2/4 | var · 3/4 · 2/4 | var · 3/4 · 2/4 |
| 51 | Çark ve Zincir | 9 | 1 | 2 (1/1) | +4,0 | – | var · 1/4 · 0/4 | var · 1/4 · 0/4 | var · 1/4 · 0/4 |
| 52 | Zincir Yolu | 10 | 0 | 2 (1/1) | +2,0 | 2 | **yok** · 1/4 · 0/4 | var · 1/4 · 0/4 | var · 1/4 · 0/4 |
| 53 | Kalkan | 1 | 1 | 0 | – | – | var · 1/4 · 0/4 | var · 3/4 · 3/4 | var · 3/4 · 3/4 |
| 54 | Fener Küresi | 4 | 2 | 2 (2/0) | −0,5 | – | var · 0/4 · 0/4 | var · 4/4 · 4/4 | var · 4/4 · 4/4 |
| 55 | Kanat | 1 | 1 | 0 | – | – | var · 4/4 · 0/4 | var · 4/4 · 0/4 | var · 4/4 · 0/4 |
| 56 | Küreler | 3 | 1 | 2 (0/2) | – | – | var · 1/4 · 1/4 | var · 2/4 · 1/4 | var · 2/4 · 1/4 |
| 57 | Kristal Yolu | 3 | 1 | 2 (1/1) | +1,0 | – | var · 0/4 · 0/4 | var · 4/4 · 4/4 | var · 1/4 · 1/4 |
| 58 | Kristal Çarkı | 4 | 0 | 2 (1/1) | +2,0 | 2 | **yok** · 1/4 · 0/4 | var · 2/4 · 1/4 | **yok** · 2/4 · 1/4 |
| 59 | Kor ve Zincir | 9 | 2 | 1 (1/0) | +1,0 | – | var · 0/4 · 0/4 | var · 0/4 · 0/4 | var · 0/4 · 0/4 |
| 60 | Kristal Kalbi | 3 | 0 | 2 (1/1) | +2,0 | 1 | var · 1/4 · 0/4 | var · 1/4 · 0/4 | var · 1/4 · 0/4 |
| 61 | Eski Kule | 3 | 1 | 2 (2/0) | −0,5 | – | var · 2/4 · 0/4 | var · 4/4 · 0/4 | var · 4/4 · 0/4 |
| 62 | Dar Merdiven | 3 | 2 | 1 (1/0) | +1,0 | – | var · 1/4 · 0/4 | var · 3/4 · 3/4 | var · 1/4 · 1/4 |
| 63 | Ahşap Sarkaç | 3 | 1 | 2 (2/0) | +0,5 | – | var · 1/4 · 0/4 | var · 2/4 · 2/4 | var · 0/4 · 0/4 |
| 64 | Kule Basamakları | 3 | 1 | 2 (1/1) | +4,0 | – | var · 1/4 · 0/4 | var · 1/4 · 0/4 | var · 1/4 · 0/4 |
| 65 | Yaylar | 2 | 1 | 1 (0/1) | – | – | var · 3/4 · 1/4 | var · 3/4 · 2/4 | var · 3/4 · 2/4 |
| 66 | Yaylar ve Geçit | 3 | 1 | 2 (1/1) | +2,0 | – | var · 0/4 · 0/4 | var · 1/4 · 0/4 | var · 0/4 · 0/4 |
| 67 | Yay ve Çark | 3 | 1 | 2 (2/0) | −0,5 | – | var · 1/4 · 1/4 | var · 1/4 · 0/4 | var · 1/4 · 0/4 |
| 68 | Kule Kestirmesi | 4 | 1 | 1 (1/0) | +2,0 | 2 | var · 1/4 · 0/4 | var · 1/4 · 0/4 | var · 1/4 · 0/4 |
| 69 | Akıntı | 1 | 0 | 1 (1/0) | +2,0 | – | var · 3/4 · 2/4 | var · 3/4 · 2/4 | var · 3/4 · 2/4 |
| 70 | Rüzgâr ve Kor | 9 | 0 | 3 (1/2) | +1,0 | – | var · 2/4 · 1/4 | var · 0/4 · 0/4 | var · 0/4 · 0/4 |
| 71 | Akıntı Zinciri | 8 | 1 | 1 (0/1) | – | – | var · 0/4 · 0/4 | var · 0/4 · 0/4 | var · 0/4 · 0/4 |
| 72 | Uzun Akış | 10 | 0 | 2 (2/0) | −0,5 | 2 | **yok** · 0/4 · 0/4 | **yok** · 0/4 · 0/4 | **yok** · 0/4 · 0/4 |
| 73 | İki Yol | 4 | 1 | 1 (1/0) | +1,0 | 2 | var · 0/4 · 0/4 | var · 2/4 · 1/4 | var · 2/4 · 1/4 |
| 74 | Kısa mı, Uzun mu | 4 | 0 | 2 (0/2) | – | 2 | var · 2/4 · 1/4 | var · 1/4 · 0/4 | var · 1/4 · 0/4 |
| 75 | İki Yol ve Çark | 4 | 1 | 1 (1/0) | −1,0 | 2 | var · 0/4 · 0/4 | var · 1/4 · 0/4 | var · 1/4 · 0/4 |
| 76 | İki Yol ve Akıntı | 4 | 2 | 0 | – | 2 | var · 0/4 · 0/4 | var · 0/4 · 0/4 | var · 0/4 · 0/4 |
| 77 | Fırtına | 3 | 0 | 3 (3/0) | +1,0 | – | var · 0/4 · 0/4 | var · 1/4 · 1/4 | var · 1/4 · 1/4 |
| 78 | Fırtınanın Gözü | 3 | 0 | 3 (2/1) | +1,0 | – | var · 1/4 · 0/4 | var · 3/4 · 3/4 | var · 3/4 · 3/4 |
| 79 | Fırtınanın Sonu | 11 | 2 | 1 (1/0) | +0,0 | 2 | var · 0/4 · 0/4 | var · 0/4 · 0/4 | var · 0/4 · 0/4 |
| 80 | Son Kuyu | 3 | 1 | 2 (1/1) | −1,0 | – | var · 2/4 · 0/4 | var · 1/4 · 1/4 | var · 0/4 · 0/4 |
| 81 | Pencere | 4 | 1 | 1 (0/1) | – | 2 | var · 0/4 · 0/4 | var · 2/4 · 0/4 | var · 2/4 · 0/4 |
| 82 | Kalkan ve Kor | 9 | 0 | 3 (3/0) | +0,3 | – | var · 0/4 · 0/4 | var · 2/4 · 0/4 | var · 0/4 · 0/4 |
| 83 | Fener | 3 | 0 | 2 (0/2) | – | 1 | **yok** · 1/4 · 1/4 | var · 1/4 · 0/4 | var · 0/4 · 0/4 |

Not: sapma bedeli eksi olabilir. Sapınca bazen daha iyi bir halkaya varılıyor.

### 1.4 İkinci yolculuk (84–166) kısaca

Ölçüm `IKINCI=1`, 2 deneme. Bölüm sırası ve ateşböceği sayısı ilk yolculukla aynı. Ayna (Taş II, Kristal II) yerleri yansıtır. Karanlık yalnız görüntü.
- **Bugün:** usta üç madalyayı tek koşuda %92 alıyor. Alamadığı 7 bölüm: 47, 52, 68, 72, 74, 76, 79 (ilk yolculuk numarasıyla; oyunda +83). Hepsinde sebep fırlatma yolu, zincir, kraliçe ya da atış sınırı.
- Dikkatli ilk denemede %39 alıyor. Düşünmeden %22 alıyor.
- Kule II en zoru. Dikkatli %22, düşünmeden %4.

## 2 · Üç madalya tek koşuda

### 2.1 Madalya kuralları (`game.js` → `showLevelResult`, ~3784)

| Madalya | Şart | Not |
|---|---|---|
| Ateşböceği | toplanan ≥ `ffT` | `ffT = sim.fireflies.length`. Zincir 3 sayılır; tamamlanınca `ZINCIR_BONUS` 3 eklenir. Fırlatma yolundaki ateşböceği yalnız akıştayken alınır. |
| Kusursuz | atış − boş atış ≤ `par` ve dönüş yok | `par = rota uzunluğu + bölme sayısı`. Rota bilen botun atışının hemen üstü. |
| Akış | en iyi akış ≥ `def.flow` | Hedef = tarif.akis × `AKIS_UZAT` (öğret/final ×1, diğer ×1,2). Asılı kalma payı 0,55 sn. |

Yıldız: 1★ geçiş, 2★ en az bir madalya, 3★ üçü birden. Madalyalar ayrı koşularda da toplanabilir. Görev "tek koşuda üçü" diyor.

### 2.2 Bugün tek koşuda üçü alınamayan bölümler (S0, ilk yolculuk)

Usta burada iki biçimde sayılır. Biri bölümü bilen usta (rota). Öteki nişanla oynayan 4 usta koşusundan biri. İkisi de alamazsa bölüm listeye girer.

| Bölüm | Neden |
|---|---|
| 34 Makara Rayı | Rota 23 atış, par 20. Nişan ustası ateşböceğine ulaşamıyor (makara bölümü). |
| 52 Zincir Yolu | Rota 41 atış, par 40. Nişan ustası zinciri ya da fırlatma yolunu kaçırıyor. |
| 58 Kristal Çarkı | Fırlatma yolundaki ateşböceği kalıyor. |
| 72 Uzun Akış | Zincir tamamlanmıyor (ve fırlatma yolu). |
| 83 Fener | Rotada kraliçe kalıyor. Nişanla 40–45 atışta halka ateşböceği kaçıyor. |

Beşinin de sebebi yerleşim değil. Atış sınırı ya da özel ateşböceği. Bunlar §6'da Fable'a soru.

## 3 · Yerleşim nasıl üretiliyor

### 3.1 Kod

| Yer | Ne yapar |
|---|---|
| `gen.js` → `ffAlternative` (145–162) | Ateşböceği halkasının yeri. Ana halkanın asılma noktasına göre aynası (`mx = 2·from.x − t.x`), y ±25. Olmazsa ana.x ±90/120. **`r` parametresi kullanılmıyor, rastgele sayı çekmez.** |
| `gen.js` → `alternatifKoy` (1037–1050) | Her bölmede `B.ff` kadar ateşböceği alternatifi koyar (`ffRings`). Aynı yol hız halkası için de kullanılır. |
| `gen.js` → `ffArdina` (1054–1065) | Hız halkası ya da geçit öğretiminden 2–3 düğüm sonra bir ateşböceği. |
| `gen.js` → `ffRoute` (1239) | Bot rotası: `altAt[k]` ateşböceği halkasıysa ana adımın yerine o. |
| `gen.js` → `createKisa` / `aynala` / `createKisaIkinci` (945–1002) | Kısa bölüm ve ikinci yolculuk. Ayna sonradan yansıtır, rastgele sayı çekmez. |
| `game.js` → `kraliceKur` (170–178) | 19, 23, 27, … bölümlerde kraliçe. Önce fırlatma yolu ateşböceği. Yoksa duvara en yakın ateşböceği halkası. Notun halkası hariç. **`levelDef` içinde, üreticiden sonra çalışır.** |
| `notlar.js` → `halka` (41) | Not, en üstteki dal olmayan ateşböceği halkasına iliştirilir. Ateşböceği taşınınca not da taşınır. |
| `bolumler.js` → `KISA` (386'dan) | Tarifler: bölme başına `ff`, `dal`, `zincir`. |
| `screens.js` → `goalsOf` (1799) | Harita yalnız halka ateşböceklerini sayar (`r[2] === 'ff'`). |

`ffRings` daha sonra kalabalık denetimine, serbest yerleşime ve zincir halkasına giriyor. Bu yüzden ateşböceğini üreticinin ortasında başka halkaya koymak sonraki yerleri değiştirebilir. **Güvenli yol, üretici bitince yapılan bir son işlem:** halkalar aynı kalır, yalnız `'ff'` işareti bir halkadan ötekine geçer.

### 3.2 Günlük ve Haftalık

- `gen.js` 762–772: Sonsuz kuyuda alternatif `r() < 0.6` ile, ateşböceği `isFF = r() < ffP` ile seçilir. **Rastgele sayı çeker.**
- Orada ateşböceği madalyası yok. Ateşböceği puan ve ateşböceği (para) getirir. Sapma bir puan kararı.
- Kapışma'da ateşböceği yok.
- **Öneri: Günlük ve Haftalık'a dokunmamak.** Sorun Hikâye'nin madalyasıyla ilgili. Dokunulursa eski günler değişir.

## 4 · Öneri

### 4.1 Denenen yerleşimler

Hepsinde halka yerleri, halka sayısı, ateşböceği sayısı, atış sınırı (par) ve akış hedefi **aynı**. Fırlatma yolu, zincir ve kraliçe yerinde. Dönüşüm rastgele sayı çekmez.

| Ad | Kural |
|---|---|
| **S0** bugün | Karar noktasında ana halkanın alternatifi. |
| **S1 = L1** hepsi yolda | Akış yolunda (6 bırakışın ≥%80'inde tutunulan) düz halka. Yükseklikçe eski yere en yakın olanı. Akışla tırmanan herkes geçer. |
| **S2 = L2** yolda ama seçim ister | Akış yolunda bir çatal. Akış oyuncusu iki halkayı birlikte görüyor (≥%70). Ateşböceği aşağıdakinde: yukarıdakinden en çok 80 birim aşağıda, düz halka, düşünmeden basan oraya ≤%35 tutunuyor. Her yer motorla dört bırakışla (ip 45, 55, 65, 75 kala) denenir: ateşböceğini gören oraya basarsa geçer, akış kopmaz, par aşılmaz. Uygun çatal yoksa S1 gibi yolda. |
| **S3** zamanlama | S1 halkası, ama ateşböceği yalnız o halkadan TAM bırakışla alınır. |
| **S4** karma | S2. Kristal ve Kule'de taşınan ateşböceklerinden biri ayrıca TAM ister. Uzun ip (≥150) veren ve 4 bırakışta da geçen halka seçilir. Yoksa bölüm S2 kalır. |

S2'de 186 ateşböceğinin 42'si çatala (%23), 144'ü yola kondu. İkinci yolculukta 187'nin 40'ı çatala.

S3 ve S4'teki "TAM ister" motorda yok. Betik taklit etti: TAM bırakış o halkadan olunca ateşböceği sayılır.

### 4.2 Modeller

Aynı nişan oyuncusu (`tools/hikaye-denge.js`, `tools/ekonomi-olcum.js`). Rota bilmez, iki işarete bakar. "İlk deneme": tek koşu, sönünce biter.

| Model | Davranış |
|---|---|
| usta-rota | Bölümü bilir. Ateşböceği rotası + fırlatma yolu, her düğüme akışla (`tools/bot.js` gibi). |
| usta | Nişanla, hatasız. İp ~60 kala bırakır, az dağınık. Gördüğü ateşböceğini, fırlatma yolunu, zinciri seçer. Ateşböceğine götüren önceki iki halkayı da bilir (ileriye bakar). |
| dikkatli | Usta gibi, ama %5 hata (yanlış yan ya da geç kalma). Bırakışı daha dağınık. Yaklaşma halkasını bilmez. |
| düşünmeden | Dikkatli gibi tırmanır, ama ateşböceğine bakmaz. İki işaretten yukarıdakine basar. |
| ortalama | Asılarak (temkinli), %10 hata, gördüğü ateşböceğini seçer. Akış almaz. |
| spam, sağ, sol | `tools/hikaye-denge.js` gibi. |

Bırakış dağılımı (σ) makara ölçümündeki modellerden alındı. Bunlar varsayım (§6).

### 4.3 Önce / sonra (ilk yolculuk 1–83, 4 deneme)

**Üç madalya tek koşuda (ilk deneme):**

| Model | S0 bugün | S1 (L1) | S2 (L2) | S4 | S3 |
|---|---|---|---|---|---|
| usta: en iyisi (rota ya da 4 koşudan biri) | %94 (5 bölüm yok) | %96 (43, 44, 72) | **%98 (43, 72)** | %96 (43, 58, 72) | %87 (11 bölüm yok) |
| usta-rota | %89 | %86 | %87 | %80 | – |
| usta (koşu başına) | %48 | %68 | %63 | %60 | %41 |
| dikkatli | %35 | %56 | **%53** | %47 | %15 |
| düşünmeden | %17 | %41 | **%30** | %27 | %11 |
| ortalama | %0 | %0 | %0 | %0 | %0 |
| spam, sağ, sol | %0 | %0 | %0 | %0 | %0 |

**Yalnız ateşböceği madalyası:**

| Model | S0 | S1 | S2 | S4 | S3 |
|---|---|---|---|---|---|
| dikkatli | %36 | %57 | %54 | %48 | %15 |
| düşünmeden | %18 | %42 | %31 | %27 | %11 |
| ortalama | %46 | %58 | %55 | %48 | %2 |
| spam | %17 | %22 | %23 | %23 | %2 |
| sağ, sol | %0 | %0 | %0 | %0 | %0 |

Kusursuz, Akış ve geçme oranı dört yerleşimde de aynı (dikkatli ~%83, %81, %83). Yerleşim yalnız ateşböceği madalyasını değiştiriyor.

**Dikkatli, bölgeye göre (3M ilk deneme):**

| Bölge | S0 | S1 | S2 | S4 |
|---|---|---|---|---|
| Taş | %39 | %63 | %65 | %65 |
| Maden | %47 | %65 | %58 | %58 |
| Kristal | %35 | %59 | %56 | %45 |
| Kule | %23 | %39 | %36 | %26 |

**Düşünmeden, bölgeye göre (3M ilk deneme):**

| Bölge | S0 | S1 | S2 | S4 |
|---|---|---|---|---|
| Taş | %22 | %54 | %42 | %42 |
| Maden | %25 | %50 | %32 | %32 |
| Kristal | %18 | %39 | %33 | %26 |
| Kule | %7 | %26 | %16 | %11 |

**Spam ateşböceği madalyası, bölgeye göre:** S0 Taş %25, Maden %19, Kristal %17, Kule %11. S2'de Taş %47, Maden %28, Kristal %19, Kule %7. Taş'ta artış var (§5.7).

### 4.4 İkinci yolculuk (84–166, 2 deneme)

| Model | S0 | S2 | S4 |
|---|---|---|---|
| usta en iyisi | %92 (7 yok) | %92 (7 yok) | %92 (7 yok) |
| usta-rota | %87 | %84 | %80 |
| dikkatli | %39 | %53 | %47 |
| düşünmeden | %22 | %32 | %30 |
| ortalama (FF) | %50 | %54 | %46 |
| spam (FF) | %7 | %12 | %11 |

S2'de ustanın alamadığı 7 bölüm: 52, 68, 72, 74, 76, 79, 81 (+83). Hepsinde fırlatma yolu, zincir ya da atış sınırı. Yalnız 76'da nişan ustası bir koşuda halka ateşböceğini de kaçırdı (2 koşudan 1).

Dikkatli bölgeye göre (S2): Taş II %67, Maden II %61, Kristal II %52, Kule II %37. S4'te Kristal II %44, Kule II %24.

### 4.5 Değerlendirme

**L1 (S1, hepsi yolda) fazla kolay.** Düşünmeden tırmanan, üç madalyayı ilk denemede %41 alıyor (bugün %17). Taş'ta %54. Ateşböceği "akışın yan ürünü" oluyor. Törehan'ın "aşırı basitleştirme yok" ekine uymuyor.

**L2 (S2, seçim) önerilen.**
- (a) Usta 81/83 bölümde tek koşuda üçünü alıyor. Kalan 2 bölüm (43 kraliçe ve fırlatma yolu, 72 zincir) yerleşimle değil özel ateşböcekleriyle ilgili.
- (b) Dikkatli %53. Düşünmeden %30, yani L1'in %41'inden belirgin düşük. Ateşböceğine bakmak hâlâ fark yaratıyor: dikkatli ile düşünmeden arası 23 puan (bugün 18).
- Spam ve tek taraf üç madalyayı hiç almıyor. Ortalama oyuncu akış almadığı için üçünü almıyor.
- Bölge düşüşü var ama Taş ile Kristal arası küçük (%65 → %56).

**S4 bölge bandına daha iyi uyuyor.** Önerdiğim hedef bant (dikkatli, ilk deneme 3M): Taş %60–70, Maden %50–60, Kristal %40–50, Kule %25–35. S4 dört bölgede de bandın içinde (65/58/45/26). S2'de Kristal ve Kule bandın biraz üstünde (56/36).
- S4'ün bedeli: motorda "yalnız TAM ile alınır" kuralı yok. Yeni kural, yeni çizim (oyuncu bunu görmeli) ve tanıtım gerekir. Bu, "yalnız yer değişir" görevinin dışında.
- S4 usta-rota oranını %80'e indiriyor. 58'de usta da alamıyor.
- **Önerim: önce S2. S4'ü ikinci adım olarak Fable'a soru bırakıyorum (§6).**

**S3 (her ateşböceği TAM) reddedilmeli.** Usta 11 bölümde üçünü alamıyor (%87). (a) şartı bozuluyor. Ortalama oyuncunun ateşböceği madalyası %2'ye düşüyor.

### 4.6 Görseller

`docs/atesbocegi-yerlesim/` altında. Her biri üç panel: S0, S1 ve üçüncü yerleşim.

| Dosya | Bölüm | Paneller |
|---|---|---|
| [b2.svg](atesbocegi-yerlesim/b2.svg) | 2 Bırak ve Savrul | S0 · S1 · S2 |
| [b8.svg](atesbocegi-yerlesim/b8.svg) | 8 Panelin Karşısı | S0 · S1 · S2 |
| [b23.svg](atesbocegi-yerlesim/b23.svg) | 23 Tepede Süzül (kraliçe) | S0 · S1 · S2 |
| [b45.svg](atesbocegi-yerlesim/b45.svg) | 45 Su Seni İzliyor | S0 · S1 · S4 |
| [b66.svg](atesbocegi-yerlesim/b66.svg) | 66 Yaylar ve Geçit | S0 · S1 · S4 |

Renkler:
- Sarı halka: ateşböceği. Mor: kraliçe. Turuncu: fırlatma yolu ateşböceği.
- Sarı halka, camgöbeği çerçeve: TAM ister (S4).
- Sarı noktalı çizgi: ateşböceğinin eski yerinden yeni yerine.
- Gri kesikli çizgi: bölüm rotası. Pembe çizgi: nişan ustasının bir koşusu.
- Kahverengi: ahşap panel. Gri: taş panel. Sarı daire: çıkış.

Yeniden çizmek için: `CIZ=2,8,23 SEV=S0,S1,S2 node tools/ff-yol-olcum.js 0` ve `CIZ=45,66 CIZ_SEV=S4 SEV=S0,S1,S4 node tools/ff-yol-olcum.js 0`.

### 4.7 Uygulama önerisi (Aşama 2 için)

- **Sabit tablo.** Bölüm → ateşböceği halkaları. Araç `TABLO=1` ile JSON üretir. Oyunda üretici bittikten sonra yalnız Hikâye'de uygulanır (`createKisa`, `createKisaIkinci`). Rastgele sayı çekmez.
- Neden tablo, kural değil: S2 her yeri motorla dener. Harita ve bölge ekranları birçok bölüm için `levelDef` çağırıyor. Oyun içinde simülasyon yavaş olur.
- İkinci yolculuk: tablo ayna öncesi yerlerle tutulur. Ayna sonra yansıtır.
- **Kraliçe sırası:** `kraliceKur` bugün üreticiden sonra, ateşböceği halkaları arasından seçiyor. Son işlem kraliçeden önce olursa kraliçe başka halkaya geçebilir. Kraliçe eski ateşböceği kümesinden seçilmeli. Ya da son işlem kraliçeden sonra, kraliçe halkasına dokunmadan yapılmalı.
- `ffRoute` yeni halkalara göre yeniden kurulmalı. `tools/bot.js` notun halkasını `ffRoute`'ta arıyor. Not da en üst ateşböceği halkasına taşınacağı için rota ile tutarlı kalmalı.
- Sonra şu araçlar çalıştırılmalı: `node tools/bot.js` (ateşböceği rotası), `node tools/zincir-olcum.js`, `node tools/hikaye-denge.js`, `node tools/ekonomi-olcum.js`, `node tools/nisan.js`.

## 5 · Etkiler ve riskler

1. **Kayıt ve `gecis.js`:** `best[n].ff` bir sayı. Ateşböceği sayısı değişmez (ilk yolculuk 228 halka ateşböceği, 29'u fırlatma yolunda, 18 zincir; hedef toplamı 282; ikinci yolculuk 283). Taşıma gerekmez. Alınmış madalyalar kalır. `odenen` yüzünden yeniden ödeme olmaz.
2. **Hayalet:** yalnız konum saklıyor. Halka yerleri değişmediği için eski hayaletler geçerli. Ama eski hayalet ateşböceğinin eski yerinden geçer. Bu yalnız görüntü.
3. **Ekonomi:** Hikâye yeni ateşböceği başına 1 ateşböceği (para) öder, bir kez. Toplam aynı. Daha erken toplanır. Pass'te yeni madalya 3 PP, yeni bölüm 6 PP. Ateşböceği madalyası daha erken gelir, PP biraz öne kayar. Toplam aynı. `ekonomi-olcum.js` ile günlük ortalama ölçülmeli (beklenen artış küçük).
4. **Altın ateşböceği:** kimliği konum (`ekonomi.js` → `altinId`, `x:y`). Yayın günü bölümlerdeki altın kimlikleri değişir. O gün alınmış altın bir kez daha alınabilir. Küçük, tek seferlik.
5. **Zorluk eğrisi:** geçme oranı değişmiyor (ateşböceği ölüm getirmiyor). Yalnız 3★ oranı artıyor. Bölge düşüşü S2'de korunuyor, S4'te daha belirgin.
6. **Bölüm numaraları ve halka düzeni:** değişmez. Yalnız `'ff'` işareti yer değiştiriyor.
7. **Spam Taş'ta:** S2'de spam'in ateşböceği madalyası Taş'ta %25'ten %47'ye çıkıyor. Taş bölümlerinin çoğunda 1–3 ateşböceği var ve bunlar artık yolda. Spam akış ve kusursuz almadığı için üç madalyayı yine hiç almıyor (%0). Ama 2★ Taş'ta spam'e daha kolay geliyor.
8. **Öğretim metinleri:**
   - 2. bölüm, 1. düğüm: "Parlayan halkada ateşböceği var. İçinden geç ya da tutun." Geçerli kalır.
   - 5. bölüm: "Ateşböceği uzaksa fırla, havadan tutun." Ateşböceği yola gelince "uzak" olmayabilir. Gözden geçirilmeli.
   - 8. bölüm: "Ateşböceği halkaları bazen panelin karşısında." Konuma bağlı. Yeni yerde doğru mu bakılmalı. b8.svg'de S2'de ateşböcekleri yolda ve çatalda; panelin karşısında olmayabilir.
   - 1. bölüm rehberi (`game.js` → `ogHedef`, ~4347): bir yanda ateşböceği varsa ateşböceği **olmayan** halkayı gösteriyor. Taşımadan sonra denetlenmeli.
   - İlk karşılaşma tanıtım kartında ("ateşböceği") görünme yüksekliği değişir. Yalnız zamanlama.
   - Sönme kartı ateşböceği yerine bağlı değil. Etkilenmez.
9. **Harita sayısı:** `goalsOf` halka ateşböceklerini sayıyor. S2 halka tabanlı, sayı aynı. S4 TAM kuralı halkada kalırsa sayı yine aynı. Serbest (halkasız) ateşböceği önerilmedi, haritayı bozardı.
10. **Günlük ve Haftalık:** dokunulmadı. Eski günler aynı.

## 6 · Fable için açık sorular

1. **S2 mi, S4 mü?** S2 yalnız yer değiştirir. S4 bölge bandına daha iyi uyar ama motora "yalnız TAM ile alınır" kuralı, görüntü ve tanıtım ister.
2. **Hedef bant uygun mu?** Dikkatli, ilk deneme üç madalya: Taş %60–70, Maden %50–60, Kristal %40–50, Kule %25–35. Düşünmeden S2'de %30. Bu "biraz emek" için yeterli mi?
3. **Kraliçe** sapma halkasında kalsın mı? 17 kraliçeli bölüm var (19, 23, … 83). Kraliçe 5'inde yolda, 4'ünde fırlatma yolunda, 8'inde sapma istiyor. Bu 8'in 4'ünü (27, 31, 39, 71) usta nişanla alamıyor. Görev "yerinde kalsın" diyor; S2'de kraliçe yerinde bırakıldı.
4. **Usta bile alamayan bölümler:** 43, 72 (S2) ve 52, 58, 83 (bugün). İkinci yolculukta 52, 68, 72, 74, 76, 79, 81. Sebep zincir, fırlatma yolu, kraliçe ya da par. Bunlar bu görevin dışında mı? Yoksa ayrı bir iş mi (ör. 52'de par +1)?
5. **Spam Taş'ta ateşböceği madalyası %47 alıyor (S2).** Kabul mü? Yoksa Taş'ta çatal oranı artırılsın mı? (Taş'ta tek ateşböcekli öğretim bölümleri çok; çatal az.)
6. **5. ve 8. bölüm metinleri** değişsin mi, yoksa yerleşim bu iki bölümde metne uysun mu?
7. **Tablo mu, kural mı?** Önerim sabit tablo (hızlı, rastgele sayı yok, gözle denetlenir). Ama 167'den sonraki yeni bölümlerde de tablo üretmek gerekecek.
8. **Model varsayımları:** bırakış dağılımı ve hata oranları makara ölçümünden. Gerçek oyuncuda dikkatli/düşünmeden ayrımı bu kadar net olmayabilir. Yayın sonrası `olcum-rapor` ile 3★ oranına bakılmalı mı?

## 7 · Komutlar ve süre

| Komut | Ne yapar | Süre |
|---|---|---|
| `node tools/ff-yol-olcum.js` | 1–83, 4 deneme, beş yerleşim | ~7 dk |
| `SEV=S0,S1,S2,S4 node tools/ff-yol-olcum.js 4` | §4.3 tabloları | ~5,5 dk |
| `IKINCI=1 SEV=S0,S2,S4 node tools/ff-yol-olcum.js 2` | ikinci yolculuk (§4.4) | ~4 dk |
| `AYRINTI=1 node tools/ff-yol-olcum.js 0` | her ateşböceği: yolda mı, sapma bedeli (§1) | ~2 dk |
| `CIZ=… node tools/ff-yol-olcum.js 0` | SVG çizimi (§4.6); yerleşimler yine 83 bölüm için kurulur | birkaç dk |
| `TABLO=1 node tools/ff-yol-olcum.js 0` | S1–S4 yerleşim tablosu (JSON) | birkaç dk |

Tek çekirdek. Süreler başka bir Node ölçümü aynı anda çalışırken alındı.

## 8 · Sınırlar

- Sonuçlar bot modelleri. Gerçek oyuncu ölçümü değil.
- Bölüm başına 4 deneme (ikinci yolculukta 2). Bölüm bölüm sayılar gürültülü. Bölge ve toplam oranlar daha güvenilir.
- usta-rota bölümü bilen bir bot. Gerçek usta bölümü bir iki denemede öğrenir; ölçüm "ilk deneme" diyor.
- S2'de çatal yalnız ateşböceklerinin ~%23'ünde bulundu. Kalanı yolda. Daha çok çatal istenirse halka yerine dokunmak gerekir (bu görevde yasak).
- TAM kuralı motorda yok. Betik taklit etti.

## 9 · Uygulama (v0.99.70)

Törehan S2'yi seçti (08/12). S1 ve S4 yok, motora yeni kural yok.

### 9.1 Ne değişti

| Yer | Değişiklik |
|---|---|
| `js/bolumler.js` → `FF_YER` | Sabit tablo. Bölüm → `[eski x, eski y, yeni x, yeni y]`. 145 bölüm, 290 taşıma (ilk yolculuk 74 bölüm / 154, ikinci 71 / 136). 21 bölümde taşıma yok. `FF_YER_ACIK`: `?ffyer=0` (Node `FFYER=0`) eski yerleşim. |
| `js/gen.js` → `ffYerUygula` | `createKisa` ve `createKisaIkinci` sonunda (ikincide aynadan sonra) çalışır. Önce bütün eski yerlerden `'ff'` kalkar, sonra yeni yerlere konur. Rastgele sayı çekmez. Tablodaki bir yer tutmazsa bölüm olduğu gibi kalır (ör. `?makara=0` ile makaralı bölümler). |
| `js/gen.js` → `ffRoute` | Bot rotası: yerinde kalan ateşböceğinin adımı kalır. Yeni halka rotada değilse yükseklikçe en yakın ana adımın yerine konur. |
| `js/game.js` → `kraliceKur` | Kraliçe eski ateşböceği halkalarından seçilir (`def.ffIlk`; notun halkası da eski yerleşimden). 34 kraliçe bölümünün hepsinde kraliçe eskisiyle aynı yerde. Not halkası ile kraliçe hiçbir bölümde çakışmıyor. |
| `js/game.js` → `altinKimlik` | Altın kimliği taşınan ateşböceğinde eski yer (`def.ffEskiYer`). Ucuz yol seçildi: kayıt değişmez, eşleme bölüm tanımında. |
| `js/game.js` → `ogHedef` | 1. bölüm rehberi iki yanda iki halka görünce ateşböceği olanı gösterir (önce olmayanı gösteriyordu). |
| `js/bolumler.js` metinler | 2., 5. ve 8. bölüm (§9.4). İngilizcesi `js/dil/en.js`'te. |

Tablo yeniden üretmek için: `TABLO=1 SEV=S0,S2 FFYER=0 node tools/ff-yol-olcum.js 0` (ikinci yolculuk `IKINCI=1` ile). 43 için elle düzeltme var (§9.3).

**Taşıma boyu.** 290 taşımanın 58'i aynı yükseklikte (karşı halkaya), 157'si en çok 200 birim, 229'u en çok 600 birim. 40 taşıma 1000 birimden uzun, 12'si 2000'den. En uzunu 7095 birim (ikinci yolculuk 36). Uzun taşımada ateşböceği bölümün başka bir kesimine geçiyor. Bölümdeki ateşböceği sayısı aynı ama dağılımı değişebilir (§9.6).

### 9.2 Altın kimliği

- Önce: kimlik ateşböceğinin yeri (`x:y`). Yer değişince yayın günü aynı altın yeni yerde yeniden çıkabilirdi.
- Şimdi: taşınan ateşböceğinin kimliği eski yeri. Hangi ateşböceğinin altın taşıdığı yayından önceki gibi. O gün alınmış altın yeniden çıkmaz.
- Kayıt ve `ekonomi.js` değişmedi. Günlük'te eşleme yok, aynı.

### 9.3 Ölçüm: önce / sonra (gerçek oyun kodu)

"Önce" v0.99.69 (Aşama 1'in S0'ı, `FFYER=0`). "Sonra" oyunun kendi üreticisi (`SEV=S0 node tools/ff-yol-olcum.js 4`). Sonra sütunu Aşama 1'in S2 ölçümünü birebir tutuyor (43 düzeltmesi dışında).

**İlk yolculuk 1–83, 4 deneme, ilk denemede üç madalya:**

| Model | Önce | Sonra |
|---|---|---|
| Usta, en iyisi (rota ya da 4 koşudan biri) | %94 (5 bölüm yok: 34, 52, 58, 72, 83) | **%99 (yalnız 72 yok)** |
| Usta-rota (bot) | %89 | %87 |
| Usta (koşu başına) | %48 | %64 |
| Dikkatli | %35 | **%53** |
| Düşünmeden | %17 | **%30** |
| Ortalama, spam, sağ, sol | %0 | %0 |

| Bölge (dikkatli / düşünmeden) | Önce | Sonra |
|---|---|---|
| Taş | %39 / %22 | %65 / %42 |
| Maden | %47 / %25 | %58 / %32 |
| Kristal | %35 / %18 | %55 / %32 |
| Kule | %23 / %7 | %36 / %16 |

| Yalnız ateşböceği madalyası | Önce | Sonra |
|---|---|---|
| Ortalama | %46 | %55 |
| Spam (Taş / Maden / Kristal / Kule) | %17 (25/19/17/11) | %23 (47/28/19/7) |

Kusursuz, Akış ve geçme oranı aynı (dikkatli %84/%81/%84 → %83/%81/%83).

**İkinci yolculuk 84–166, 2 deneme:**

| Model | Önce | Sonra |
|---|---|---|
| Usta, en iyisi | %92 (7 yok) | %92 (7 yok) |
| Usta (koşu başına) | %64 | %72 |
| Dikkatli | %39 | %53 |
| Düşünmeden | %22 | %32 |
| Ortalama (FF) | %50 | %54 |
| Spam (FF) | %7 | %12 |

**43 düzeltmesi.** Tablo 43'te ilk ateşböceğini fırlatma halkasından hemen önceki halkaya (192, 4371) koyuyordu. O halkaya tutunan usta fırlatma yoluna kötü giriyor, kraliçeyi (fırlatma yolunda) kaçırıyordu: 12 koşuda üç madalya 8'den 2'ye düştü. Bu ateşböceği yerinde bırakıldı. Sonra 12 koşuda 8, dikkatli 4/12. İkinci taşıma (106, 2357 → 219, 1467) kaldı.

### 9.4 Metinler

| Bölüm | Önce | Sonra | Neden |
|---|---|---|---|
| 2 | 1. düğüm "Parlayan halkada ateşböceği var. İçinden geç ya da tutun.", 6. düğüm "Bırakınca hemen sıradakinin yanına bas." | İki yazı yer değiştirdi: 1. düğümde sönme yazısı, 6. düğümde ateşböceği yazısı | İlk ateşböceği artık 6. düğümün halkasında. Ateşböceği yazısı onun yanına düşer. Aralık aynı (5 düğüm), iki yazı yine aynı ekrana düşmez. Sönme yazısı ilk "aynı taraf"tan (5. ve 7. halka) önce kalır. |
| 5 | "Ateşböceği uzaksa fırla, havadan tutun." (yazı ve ipucu) | "Havadayken ateşböceği hangi yandaysa o yana bas." | Ateşböceği artık uzakta değil, akış yolunda; biri çatalda. EN: "In the air, tap the side the firefly is on." |
| 8 | "Ateşböceği halkaları bazen panelin karşısında." (yazı ve ipucu) | "Ateşböceği halkaları bazen panelin yanında." | Üç ateşböceği de panel düğümünün hemen önündeki ya da ardındaki yol halkasında. EN: "Firefly rings are sometimes right beside the panel." |

Bölüm adı "Panelin Karşısı" değişmedi (§9.6).

### 9.5 Ustanın bile tek koşuda üç madalya alamadığı bölümler

İlk yolculuk (4 deneme):

| Bölüm | Durum | Neden | Öneri |
|---|---|---|---|
| 34 Makara Rayı | Çözüldü | Önce: ateşböceği sapma istiyordu, rota 23 atış / par 20. Şimdi yolda. | – |
| 52 Zincir Yolu | Çözüldü | Önce: rota 41 / par 40. Şimdi nişan ustası bir koşuda alıyor. | – |
| 58 Kristal Çarkı | Çözüldü | Önce: fırlatma yolu ateşböceği kaçıyordu. | – |
| 83 Fener | Çözüldü | Önce: halka ateşböcekleri kaçıyordu (sapma). | – |
| 43 Hızlı Yol | Çözüldü (elle) | Yerleşim kaynaklı (§9.3). | – |
| 72 Uzun Akış | Kaldı, yerleşimden değil | 12 koşunun hiçbiri, rota botu da iki zinciri birden tamamlamıyor (önce de). `tools/zincir-olcum.js`'te yalnız "akış geç" modeli tamamlıyor (1,5/2); erken, orta ve temkinli 0/2. İki zincirin ilk halkası fırlatma yolunun B2'siyle aynı yükseklikte (4715/4722, 2020/2042); muhtemel neden bu. | Zinciri B2'nin birkaç düğüm üstünden başlat ya da fırlatma yolu olmayan bölmeye al; `zincir-olcum` ile denetle. |

İkinci yolculuk (2 deneme; önce de aynı 6'sı alınamıyordu, 47 çözüldü, 81 yeni ama gürültü):

| Bölüm (oyunda +83) | Neden | Öneri |
|---|---|---|
| 52 Zincir Yolu | Rota 41 atış / par 40; nişanla zincir ya da fırlatma yolu kaçıyor | Par'ı ikinci yolculukta fırlatma yolu için +1 düşün |
| 68 Kule Kestirmesi | Fırlatma yolu ateşböceği (rota da alamıyor) | Kule II'de (su 1 m yakın) fırlatma yolunu `bot.js` dal denemesiyle ikinci yolculuk için de denetle |
| 72 Uzun Akış | Zincir (ilk yolculukla aynı) | 72 ile birlikte |
| 74 Kısa mı, Uzun mu | Fırlatma yolu ateşböceği | 68 ile birlikte |
| 76 İki Yol ve Akıntı | Rota 42 / par 41; nişanla bir koşu sönüyor, öbürü fırlatma yolunu kaçırıyor | Par +1 ya da akıntı ile fırlatma yolunu ayır |
| 79 Fırtınanın Sonu | Zincir ya da fırlatma yolu | 72 ile birlikte |
| 81 Pencere | 2 denemede biri fırlatma yolunu, biri halkayı kaçırıyor. 12 denemede usta 6/12 (önce 4/12): yerleşim kötüleştirmedi | – |

### 9.6 Açık kalanlar

1. **Uzun taşımalar.** 40 taşıma 1000 birimden uzun (§9.1). Ateşböceği bölümün başka kesimine geçiyor; bazı bölümlerde ilk kesim ateşböceksiz kalabilir. Ölçüm kötü bir etki göstermiyor, ama telefonda görülmeli (§89). İstenirse tabloyu "eski yerin ±600 birimi içinde" sınırıyla yeniden üretmek bir komut.
2. **8. bölümün adı** "Panelin Karşısı". Yazı artık "panelin yanında" diyor. Ad değişsin mi?
3. **72 zinciri** ve ikinci yolculukta fırlatma yolu ateşböcekleri (§9.5): yerleşimden değil, ayrı iş.
4. **Usta-rota botu** 42, 43 ve 81'de bir ateşböceğini kaçırıyor (43'te kraliçe). Ölçüm aracının rotası (`dalliRota`) yeni `ffRoute` ile tam uyuşmuyor; oyunu etkilemez, `tools/bot.js` geçiyor.

### 9.7 Görseller (gerçek üretici)

Sol panel önce (v0.99.69), sağ panel sonra (oyunun `gen.createKisa` çıktısı, kraliçe oyundaki gibi). Renkler §4.6'daki gibi. Sarı noktalı çizgi ateşböceğinin eski yerinden yeni yerine. Pembe çizgi nişan ustasının bir koşusu.

- [sonra-b2.svg](atesbocegi-yerlesim/sonra-b2.svg) · 2 Bırak ve Savrul
- [sonra-b8.svg](atesbocegi-yerlesim/sonra-b8.svg) · 8 Panelin Karşısı
- [sonra-b23.svg](atesbocegi-yerlesim/sonra-b23.svg) · 23 Tepede Süzül (kraliçe yerinde)
- [sonra-b45.svg](atesbocegi-yerlesim/sonra-b45.svg) · 45 Su Seni İzliyor
- [sonra-b66.svg](atesbocegi-yerlesim/sonra-b66.svg) · 66 Yaylar ve Geçit

Yeniden çizmek için: `CIZ=2,8,23,45,66 CIZ_SONRA=1 SEV=S0 node tools/ff-yol-olcum.js 0`. Aşama 1'in `b*.svg` çizimleri (S0/S1/S2/S4 karşılaştırması) olduğu gibi duruyor.

### 9.8 Regresyon

`regres.sh` + ek araçlar (denge, makara-gunluk-test, makara-hikaye-test, oda-cekirdek-test, kontrol). Üç koşu dosya dosya karşılaştırıldı: taban5 (v0.99.59), v0.99.70 (`regres70`) ve aynı kod `FFYER=0` ile (eski yerleşim). 26 dosyanın 23'ü taban5 ile birebir.

| Dosya | Fark | Neden | Beklenen mi |
|---|---|---|---|
| `ekonomi.txt` | Ortalama oyuncu günde ~152 → ~159 ateşböceği (yeni ~139 → ~143, avcı ~168 → ~170, akışla ~233 → ~246). 19–60 bölümlerinde toplanan ateşböceği 49 → 71 (ortalama). Dolap 85 → 81 gün. | Ateşböcekleri yolda: aynı koşuda daha çok toplanıyor. Toplam ateşböceği aynı (`odenen` yeniden ödemez); yalnız daha erken geliyor. | Evet. `FFYER=0` koşusu taban5 ile birebir. |
| `kapisma.txt` | Su ayar satırında `deneme` alanı | v0.99.69 Sudan Kaç su denemesi (`?su=a`, `?su=a2`) | Evet, bu sürümden önce. `FFYER=0` ile de aynı fark. |
| `kontrol.txt` | Sayfa bağlantısı 36 → 41, sürüm 0.99.58 → 0.99.70 | Ara sürümlerin yeni belgeleri, sürüm etiketi | Evet |

Birebir aynı kalanlar: bot (çıkış 0; 12/12 not ateşböceği rotasıyla), nisan (kurala aykırı 0), oyuncu (tek taraf geçemiyor), spam, hata, geri, hikaye-olcum, sarkit, zincir (hiçbir modelin tamamlayamadığı 0), kisa-denge, ikinci-denge, denge, makara testleri, birim testleri (ekonomi, görev, hayalet, istatistik, online, geçiş, oda, oda çekirdek). Günlük, Haftalık, Kapışma ve Sarnıç çıktıları değişmedi.

Not: hikaye-denge, hikaye-olcum ve zincir-olcum ateşböceği madalyasını ölçmüyor (geçiş, süre, zincir). Bu yüzden değişmediler. Ateşböceği madalyası `tools/ff-yol-olcum.js` ile ölçüldü (§9.3).

Yeni taban: `taban6` (regres70'in kopyası).
