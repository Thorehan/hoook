# Sarnıç · Paket 1 Aşama 2 planı (taslak, onay bekliyor)

Fable görevi 06/12/2026. Törehan makara halkasını onayladı; ayar v0.99.47'de (`docs/sarnic-makara.md` §0). Bu belge **yalnız plan**: onay gelmeden bölüm üretilmez, kod yazılmaz.

Sabitler (değişmez): 40 bölüm, **167–206**, yalnız sona eklenir. Tek yeni mekanik makara halkası. "İkinci yolculuk" kalıbı yok. Tek tehlike su, zorluk yok. Tek el, sol yarı sol, sağ yarı sağ. REEL 760 sabit; itiş yalnız ustalıktan.

## 0 · Kısa özet ve karar soruları

| # | Konu | Öneri | Karar |
|---|---|---|---|
| 1 | Bölüm yapısı | 4 bölme × 10 bölüm; 15 imza bölümü elle, 25 tarifli (§1) | |
| 2 | Görünüş | "Yeşil sarnıç": turkuaz su, yosunlu taş kemerler, suyun duvara vuran ışığı (§2, taslak `docs/sarnic/taslak.html`) | |
| 3 | Hikâye | Kuyunun suyu sarnıçtan gelir; sarnıçta ışık tutsak (§3) | |
| 4 | Açılış | **83'ü bitiren Sarnıç'a girebilir** (ikinci yolculukla yan yana iki yol) (§4) | ⚑ Törehan |
| 5 | Ekonomi | Kısa bölümlerle aynı ödeme; bölge sonu ödülü 1 eşya; Market'e 4 Sarnıç eşyası (§5) | |
| 6 | Modlar | Kapışma Yarış ve 30 Saniye, Günlük: yeni günden/haftadan itibaren, makara itişi ile alev itişi toplanmaz (§6) | ⚑ |

## 1 · 40 bölüm (167–206)

### Bölmeler

| Bölme | Bölümler | Ad | Ne öğretir | Su |
|---|---|---|---|---|
| I | 167–176 | Sarnıç Ağzı | Makara: bin, doğru an, erken/geç farkı | 167–170 susuz; 171'den yavaş yükselen |
| II | 177–186 | Taş Kemerler | Makarayı eski halkalarla birleştir (hız, kor, sarkaç, çark) | yükselen |
| III | 187–196 | Su Kanalları | Karar: makara mı halka mı (hız mı ateşböceği mi) | izleyen (Kule gibi, 22 → 18 m) |
| IV | 197–206 | Büyük Havuz | Ustalık ve final | izleyen + art arda makara |

- **Doğru an payı:** 167–169 110 birim (M1 gibi), 170–176 90, 177'den sonra 70 (v0.99.47 değeri). Pay halkanın kendi değeri (`[x, alt, 'makara', üst, pay]`), motor değişmez.
- **Bölüm uzunluğu:** kısa bölümler gibi 50–110 m, temkinli 5–12 sn. Final 206 ~140 m, fenerli.
- **Tek taraf** her bölümde geçemez, **hatasız oyuncu** hiç yanmaz, **spam** temkinliden yavaş, doğru bırakış geç bırakıştan hızlı (her bölümde ölçülür).

### Bölüm tablosu

İ = imza (elle tasarım), T = tarifli (bölme tarifinden, motor ve üretici kurallarıyla; elle göz atılır). Makara: bölümdeki makara sayısı. "Yol" sütunu bölümün sorusu.

| No | Ad (taslak) | Tür | İ/T | Makara | Eşlik eden | Yol / soru |
|---|---|---|---|---|---|---|
| 167 | Makara | öğret | İ | 1 | — | Bin, taşın, altın parçada bırak (M1). Ateşböceği yalnız doğru bırakışın yolunda |
| 168 | Erken mi Geç mi | öğret | İ | 1 | — | Uzun ray. Erken bırakan alt halkaya, doğru bırakan üst halkaya |
| 169 | İki Makara | uygula | İ | 2 | — | Doğru bırakış ikinci makaraya havada taşır |
| 170 | Dönen Halka | uygula | T | 2 | — | Bırakılan halka dibe döner; geri dönüp yeniden binmek |
| 171 | İlk Su | uygula | T | 2 | halka | Su yükselir; tepede kalan akışı kaybeder ama yanmaz |
| 172 | Kısa Ray | uygula | T | 3 | halka | Kısa raylar, çabuk karar |
| 173 | Makara Merdiveni | pekiştir | İ | 4 | — | Art arda dört makara, akış x6 hedefi (M2'nin büyüğü) |
| 174 | Yan Yol | uygula | T | 2 | ateşböceği halkaları | Makara hızlı, yan yol ateşböcekli |
| 175 | Sığ Kemer | uygula | T | 3 | halka | Rayın tepesi kemerin altında: doğru bırakış kemerden geçirir |
| 176 | Sarnıç Ağzı | sına | İ | 3 | halka | Bölme sonu; Kusursuz yalnız doğru anlarla |
| 177 | Hızlı Makara | birleştir | İ | 2 | hız halkası | Makaradan hız halkasına: iki itiş art arda (tavan 57,5 m/sn) |
| 178 | Kor ve Makara | birleştir | T | 2 | kor | Kor sönmeden makaraya geç |
| 179 | Taş Kemerler | uygula | T | 3 | hız, kor | |
| 180 | Sarkaçtan Raya | birleştir | İ | 2 | sarkaç | Sarkacın ucundan makaraya |
| 181 | Kemer Altı | uygula | T | 3 | sarkaç | |
| 182 | Çark ve Makara | birleştir | T | 2 | çark | Çark itişi ile makara itişi ayrı anlarda |
| 183 | Kemer Yolu | uygula | T | 3 | çark, hız | |
| 184 | Yay ve Ray | birleştir | T | 2 | yay | |
| 185 | Dar Geçit | uygula | T | 3 | geçit | |
| 186 | Taş Kemerler Sonu | sına | İ | 4 | hepsi | Bölme sonu |
| 187 | İki Yol | karar | İ | 2 | ateşböceği halkaları | Makara mı halka mı (M3): makara hızlı, halkalar ateşböcekli |
| 188 | Kanal | uygula | T | 3 | halka | İzleyen su başlar |
| 189 | Akıntı ve Makara | birleştir | T | 2 | akıntı | Akıntıdan makaraya, akış sürer |
| 190 | Kanal Ağzı | karar | İ | 3 | kor | Kor yolu kısa ama riskli, makara yolu güvenli |
| 191 | Su Kapağı | uygula | T | 3 | halka | |
| 192 | Dönen Kanal | uygula | T | 3 | çark | |
| 193 | Tuzak Halka | uygula | T | 2 | yanlış yanda tuzak | Tek taraf kesilir |
| 194 | Kanal Yolu | uygula | T | 3 | hız, kor | |
| 195 | Taşkın | uygula | T | 3 | izleyen su yakın | |
| 196 | Su Kanalları Sonu | sına | İ | 4 | hepsi | Bölme sonu |
| 197 | Büyük Havuz | uygula | İ | 3 | halka | Havuzun ortasında uzun raylar |
| 198 | Havuz Kenarı | uygula | T | 3 | sarkaç | |
| 199 | Yosun | uygula | T | 3 | kor | |
| 200 | Altın Zincir | sına | İ | 4 | altın zincir | 200. bölüm: zincir madalyası makaralarla |
| 201 | Derin Su | uygula | T | 4 | çark | |
| 202 | Kemer Kulesi | uygula | T | 4 | hız, yay | |
| 203 | Uzun Ray | uygula | T | 3 | akıntı | |
| 204 | Son Kanal | uygula | T | 4 | hepsi | |
| 205 | Sarnıç Kapağı | sına | İ | 4 | hepsi | Fenerli, iki bölme |
| 206 | Sarnıç | final | İ | 5 | hepsi | Fenerli final, ~140 m; final sahnesi |

İmza bölümleri (15): 167, 168, 169, 173, 176, 177, 180, 186, 187, 190, 196, 197, 200, 205, 206.

### Tarifli bölümler nasıl üretilir

- Kısa bölüm tarifleri (`bolumler.js` → `KISA`) gibi: `{ no, ad, bolge: 4, akis, su/takip, bolmeler: [{ tur, n, dy, makara: k, ... }] }`.
- Üretici makarayı **ayrı bir rastgele sayı akışıyla** yerleştirir (no'dan tohum). Eski bölümlerin ve Günlük'ün rastgele sayı sırası değişmez.
- Yerleşim kuralları (deneme bölümlerinden öğrenilenler):
  - Doğru bırakış ~27 m fırlatır; sıradaki hedef geç kalan için ray tepesinden menzilde, doğru bırakan için daha yukarıda.
  - Makaranın yanında aynı yanda tuzak halka ya da öbür yanda tek hedef (tek taraf kesilsin).
  - Ray en az 380 birim (taşınma ≥0,5 sn), en çok 600.
  - Fener makaradan sonra (M4'te doğru bırakış feneri atlatıyordu; Sarnıç kuralı: fener makara rayının üstünde değil).
- Her tarif bölümü bot ölçümünden geçer: `tools/sarnic-denge.js` (yeni; `makara-olcum.js`'in 40 bölümlük hâli). Geçmeyen tarif elle düzeltilir.

## 2 · Görünüş

**Yaklaşım:** "Yeşil sarnıç". Köyün altındaki eski taş su deposu: kemerli tavan, yosunlu sütunlar, yeşil-turkuaz su. Kuyu 1'in dört bölgesinden ayrı ama aynı çizgi film dili (kalın çizgi, sert gölge, sıcak ışık).

| Öğe | Öneri |
|---|---|
| Duvar | Koyu deniz yeşili taş (`#10201f`), kenar `#3f6b66`, yosun benekleri |
| Arka plan | Ritimli taş kemerler (her ~400 birimde bir kemer silueti), sütunlar |
| Su | Turkuaz (`#2fb3a6` ailesi), yüzeyde ışık şeritleri; Kuyu 1'in suyundan daha berrak |
| Duvardaki ışık | Suyun yansıttığı dalgalı ışık lekeleri (yavaş salınım, büyüme yok) |
| Makara | Demir ray + pirinç halka + ahşap kiriş (v0.99.46 çizimi), sarnıçta paslı yeşil demir |
| Fener | Kuyu 1'deki fener, kemer altında |
| Bölge ışığı (`isik`) | `120,220,200` (serin), Çıra'nın turuncusu üstünde net görünür |

- Taslak: `docs/sarnic/taslak.html` (iki renk seçeneği yan yana), görüntüler `docs/sarnic/ekran/taslak-{a,b}-375.jpg`.
- **A · Turkuaz** (öneri): açık turkuaz su, yeşil taş. Çıra ve altın şerit en net bunda.
- **B · Gece yeşili**: daha koyu, yosun ağırlıklı. Daha gizemli ama altın şerit ile ateşböcekleri daha az ayrışıyor.
- Görsel üretim (GPT) gerekirse kemer silueti ve harita kapağı için; harcama önceden söylenir. Rozetler ve oyun içi çizim kodla.

## 3 · Hikâye çerçevesi

**Öncül:** Fener yandı (83), ateşböcekleri eve döndü (166). Ama bekçinin kovası bir gece **boş** döner: kuyunun suyu köyün altındaki eski sarnıçtan gelir ve sarnıçta bir şey ışığı tutmaktadır. Çıra, bekçinin eski su makaralarıyla sarnıca iner.

- Makaranın hikâyedeki karşılığı: **bekçinin eski su makaraları**. Bir zamanlar kovaları sarnıçtan yukarı çekerlerdi; şimdi Çıra'yı taşırlar.
- Sözsüz başlar, kısa kartlarla sürer (metin kuralları aynı: kartta en çok iki cümle, ölüm yok).

| An | Metin (taslak) |
|---|---|
| Sarnıç kartı (167'ye ilk giriş) | Kuyunun suyu eski sarnıçtan gelir. Bekçinin makaraları hâlâ dönüyor. |
| Bölme kartları | I: — (kart yok, makara kartı yeter) · II: "Kemerlerin altında eski kovalar asılı." · III: "Kanallar suyu kuyuya taşır." · IV: "Havuzun dibinde bir ışık var." |
| Final başlığı (206) | Sarnıç berraklaştı |
| Final metni | Havuzdaki ışık Çıra'nınmış. Kova bu gece dolu döndü. |
| Bekçinin notları | 3 not (174, 189, 202), ateşböceği yolunun tepesinde, `notlar.js` biçiminde |

- Final sahnesi (~7 sn, sözsüz, dokununca geçer): havuzun dibindeki ışık yükselir, ateşböceklerine dönüşür, kanallardan kuyuya akar; yukarıda kova dolu çıkar.
- "Çıra'nın yolu" sayfasına Sarnıç bölümü eklenir.

## 4 · Açılış ve kuyu geçişi ⚑

**Soru:** 83'ü bitiren oyuncu (ikinci yolculuğa başlamadan) Sarnıç'a girebilir mi?

| Seçenek | Ne olur | Artı | Eksi |
|---|---|---|---|
| **A · 83'ten sonra iki yol** (öneri) | 83 geçilince hem 84 (ikinci yolculuk) hem 167 (Sarnıç) açılır. Her yol kendi içinde sıralı | Yeni içerik çabuk görünür; ikinci yolculuk zorunlu tekrar olmaz | Sıralı ilerleme kuralı genişler (Törehan kararı, v0.94); harita iki yol çizmeli |
| B · Yalnız 166'dan sonra | Sıra bozulmaz | Kural aynı, kod az | Sarnıç'ı görmek için 83 tekrar bölüm gerekir; çoğu oyuncu görmez |
| C · 83'ten sonra, ama 167–176'yı geçince ikinci yolculuk da sürer | A ile aynı, ek duyuru | — | A'dan farkı yok denecek kadar az |

- **A'nın kuralı:** `acikMi(n)`: n ≥ 167 ise `best[83].done` ve (n = 167 ya da `best[n-1].done`). 84–166 bugünkü gibi.
- **Harita:** kuyu kuyu sayfalanır (İstişare 7 D'de öngörülen). Üstte iki sekme gibi asılı etiket: "Kuyu" ve "Sarnıç". Sarnıç etiketi 83'ten önce gri, kilitli, "83. bölümden sonra".
- **Eski kayıtlar:** 83'ü geçmiş herkes Sarnıç'ı açık görür, bir kez duyuru kartı. Kayıt taşıma gerekmez (numaralar yeni).
- **Dokun ve başla (Hikâye):** sıradaki bölüm = iki yoldan en son oynanan yolun sıradakisi; ilk kez 83 geçilince Sarnıç önerilir (kartta iki düğme yok, haritada iki etiket).
- **Geçiş sahnesi** (167'ye ilk giriş, ~5 sn, sözsüz): kova boş çıkar → Çıra kovanın ipinden aşağı bakar → sarnıcın kemerli karanlığı → ilk makara.
- **Kademeli açılış (`ACILIS`):** Sarnıç'a yeni bir sistem girmez; `ozElemanlar()` değişmez.

## 5 · Ekonomi

- **Bölüm ödemesi:** kısa bölümlerle aynı. Ateşböceği bölümdeki sayısı kadar, yalnız ilk kez (`odenen`). Bölüm başına 1–3 ateşböceği.
  - 40 bölüm, ~80 ateşböceği halkası ve madalyalarla; `ekonomi-olcum.js`'in ortalama oyuncusunun günü (~145–147) Sarnıç'ta da aynı düzeyde kalmalı (ölçülür).
- **Bölge sonu ödülü:** 206 ilk kez geçilince 1 eşya (`KATALOG` → `bolgeOdul: 'sarnic1'`), ör. "Makara kolye" ya da "Yosun atkı". Kuyu 1'deki 8 bölge ödülüyle aynı biçim.
- **Market:** 4 Sarnıç eşyası (1 yaygın, 2 nadir, 1 destansı; sezon şeridine 1 tanesi). Rastgele kutu kuralları aynı.
- **Aylık pass:** ücretli şeride Sarnıç temalı 1 süs (Pass işi ayrıyken).
- Satın alınan güçlendirme yok; makara yolda bulunur.

## 6 · Modlara giriş ⚑

Kural (v0.70'den beri yeni mekanikler için): önce Hikâye'de öğretilir, sonra yarışma modlarına **yeni günden/haftadan itibaren** girer; eski tohumlar ve çıktılar aynı kalır; yeni mekanik eski rastgele sayıları çekmez.

| Mod | Öneri | Nasıl |
|---|---|---|
| **Kapışma · Yarış** | Evet | `kapisma.js` → `OGRENME.makara = 176` (I. bölme bitince). Ağ maçında açık türler bugünkü gibi `enY`'den (`game.js` → `KAP.acikTurler(AGK.enY)`). Not: §4 A seçilirse "en yüksek bölüm" 167+ olan ama 84–166'yı oynamamış oyuncu da olur; `OGRENME`'deki eski eşikler (≤69) etkilenmez |
| **Kapışma · 30 Saniye** | Evet, **makara itişi ile alev itişi toplanmaz** (büyük olan) | 30 Saniye'nin hız tavanı 2600: bugün makara + alev 3 = 74 m/sn (TAM + alev ~57'yi ezer). Toplanmazsa makara + alev ≈ 57–64 m/sn |
| Kapışma · Su | Hayır (şimdilik) | Su modunun sorusu "suyla yarış"; makara bunu kısaltır, ölçmeden açmayalım |
| **Günlük** | Evet, yeni günden | `game.js` → `HALKA_GUNLUK` gibi tarih kapısı; Günlük'ün yaklaşık her 10 halkasından biri makara (ray boşluk varsa) |
| Haftalık | Sonra | Önce Günlük ölçülür |

- **Üreticide yerleşim:** `createEndless` bugünkü halka listesinden, rastgele sayı çekmeden (konuma bağlı karma ile) uygun bir halkayı makaraya çevirir: üstünde ≥380 birim boş dik alan olan, yanı uygun halka. Yeni halka eklemez, eski tohumların yerleşimi aynı kalır, yalnız tarih kapısından sonra.
- **Kapışma havuzu** (`HAVUZ`) makara açıkken yeniden üretilir (`HAVUZ=1 node tools/kapisma-olcum.js`); eski havuz makarasız maçlar için kalır.
- **Ölçüm:** `kapisma-olcum.js` önce/sonra (bot kazanma dağılımı, 30 Saniye en yüksek hız dağılımı), `hata.js 6` (hatasız Günlük'te yanmaz), `nisan.js` (kurala aykırı 0).
- Ranked çarkı: makara yalnız yukarıdaki iki modda, çark ağırlıkları değişmez.
- **Uygulandı (v0.99.53, bayrak arkasında):** yerleşim `gen.js` → `sonsuzMakara` (konum karması yerine 10 düğümde bir deneme, ray 360–520). Ölçülen sıklık 500 m'de ~1,3 (≈ 38 düğümde bir), "her 10 halkada bir"in altında; yeni halka eklenmediği için. Kapışma havuzu yeniden üretilmedi (aynı tohumlar makaralı da dengeli). Sonuçlar `docs/sarnic-yayin-taslak.md` §3.

## 7 · Üretim sırası (onaydan sonra)

| Adım | İş | Sürüm |
|---|---|---|
| 1 | Görünüş (bölge 4 "sarnic": duvar, kemer, su, ışık) ✅ v0.99.48. İki yol arayüzü (harita sekmeleri, yol çipi, açılış kuralı) onaydan sonra: yaklaşım `docs/sarnic/iki-yol.md` | v0.99.48 |
| 2 | 15 imza bölümü + `tools/sarnic-denge.js` ✅ v0.99.49 (uzunluk 174–446 m, temkinli 13–44 sn: §1'deki 50–110 m yerine Kuyu kısa bölümleri gibi) | v0.99.49 |
| 3 | 25 tarifli bölüm ✅ v0.99.52: `gen.js` yerine `sarnic.js` → `TARIF` + `tarifYap` (imza kalıpları, ayrı tohum), 167–315 m, temkinli 17–33 sn | v0.99.52 |
| 4 | Hikâye ✅ v0.99.54 (Törehan onayı 07/12): açılış ve bölme kartları, 3 not (174, 189, 202), 206 final sahnesi; İngilizce | v0.99.54 |
| 5 | Ekonomi ✅ v0.99.54: Sarnıç pelerini (206) + 4 Market eşyası, `SARNIC_ESYA` bayrağı; Dolap 84 → 91 gün | v0.99.54 |
| 6 | Modlar ✅ v0.99.53, bayrak arkasında: Kapışma Yarış/30 Saniye (176), Günlük (07/12); ölçüm `docs/sarnic-yayin-taslak.md` §3 | v0.99.53 |

Her adımda: `kontrol.js`, regresyon (166 bölüm, Günlük/Haftalık, Kapışma birebir aynı), telefon testi maddesi. Görev 4 ve Görev 5b sırası Fable'da.

## 8 · Açık sorular

**Fable yanıtları (06/12):** 1 A (83'ü bitiren girer, iki yol yan yana), 2 A turkuaz (duvar bir ton aydınlık, su ışığı canlı), 3 makara Yarış, 30 Saniye ve Günlük'e girer (30 Saniye'de makara ve alev itişi toplanmaz, büyüğü alınır; Sudan Kaç ve Haftalık'a girmez; Kapışma'da öğrenilmiş halkalar kesişimi), 4 evet, 5 adsız.


1. §4: 83'ten sonra iki yol mu (A), 166'dan sonra mı (B)?
2. §2: A (turkuaz) mı, B (gece yeşili) mi?
3. §6: 30 Saniye'de makara + alev toplanmasın mı, yoksa 30 Saniye'ye makara hiç girmesin mi?
4. 200. bölüm "altın zincir" bölümü olsun mu (zincir madalyası makaralarla)?
5. Hikâye: bekçinin adı hâlâ yok; Sarnıç notlarında da adsız mı kalsın?
