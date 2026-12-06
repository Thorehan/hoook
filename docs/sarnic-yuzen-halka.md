# Sarnıç · Paket 1 Aşama 1: yüzen halka denemesi (v0.99.45)

> **Beğenilmedi (Törehan, 06/12/2026):** "hızlı oyun akışına uymuyor, neden suyun gelmesini bekleyelim?" Yerine yukarı hızlı taşıyan **makara halkası** denendi: `docs/sarnic-makara.md` (v0.99.46, `?deneme=tasiyici`). Yüzen halka kodu ve `?deneme=yuzen` sarkıt gibi rafta duruyor, paket dışı.

Fable görevi 06/12/2026 (Paket 1 "Sarnıç", bölümler 167–206, tek yeni mekanik yüzen halka). Bu aşamada yalnız 4 deneme bölümü var. Menüye bağlı değiller, adresle açılırlar:

**https://thorehan.github.io/hoook/?deneme=yuzen** (belli bir deneme için `&d=2` … `&d=4`)

Törehan telefonda karar verir; beğenilmezse paket durur (sarkıt örneği gibi). Aşama 2'ye (40 bölüm, görünüş, hikâye, ekonomi, açılış) onaydan sonra, önce plan Fable'a gönderilerek geçilir.

## 1 · Kurallar

Yüzen halka `[x, dinlenme y, 'yuzen', tavan y]` (`js/engine.js` → `yuzenAt`, `CFG.YUZEN_PAY` 64).

| Konu | Kural |
|---|---|
| Suya göre yeri | Yeri yalnız suyun yüksekliğinden hesaplanır: `y = max(tavan, min(dinlenme, su − 64))`. Su altındayken halka taş çıkıntıda durur (sıradan halka gibi tutulur). Su gelince halka suyun 64 birim üstünde yüzer; asılı Çıra suyun ~40 birim üstünde kalır. |
| Hız | Suyla aynı hızda yükselir. Şamandıranın kendi hızı ya da itişi yok. |
| Su durunca | Halka da durur (yeri suya bağlı). |
| Tavan | Tavana varınca durur, su yükselmeye devam eder. Tavanda asılı kalan Çıra'ya su ~0,5 sn sonra yetişir; halka ~0,4 sn sonra batar. Tasarım kuralı: sıradaki halka tavandan en az ~2 sn önce menzile girer (D1'de ilk taslakta 0,8 sn'ydi, düzeltildi). |
| Batık halka | Asılı yeri suya girecek kadar batmışsa (`su < y + 35`) tutulmaz. Nişanda ve uçan kancada yok sayılır, soluk çizilir. |
| Uçuş ve ip hızı | Değişmedi (`REEL` 760). Halkadan ayrılınca ek itiş yok: Çıra yalnız şamandıranın o anki yükselişini taşır. İtiş yine yalnız ustalıktan gelir. |
| Nişan kuralı | Yüzen halka sıradan halka gibi hedef olur; aşağı hedef yok. Asılıyken menzilde hedef yoksa iki yanda ✕ görünür ve beklenir (kurtarma kancası yalnız asılı değilken çalışır). `YUZEN=1 node tools/nisan.js`: kurala aykırı 0. |
| Halka ustalığı | Katkısı yok. Ustalık itişi ödüllendirir; şamandıra itiş vermez, sabır ister. Ödülü yol üstündeki ateşböcekleri ve az atış (Kusursuz). Binmek akışı keser (asılı kalma payı 0,55 sn). |
| Ekran dışı, fener, su altı | Yer saf işlev olduğu için ekran dışında da doğru yerde olur. Fenere dönüşte su `fener + 400`'e iner, halka da kendiliğinden aşağı iner. Su altındaki halka batıktır. |
| Takip eden su | `suTakip`'te binerken yükselmek ilerleme sayılmaz (su halkayı, halka suyu çekmesin). Sarnıç denemelerinde takip eden su yok. |
| Rastgele sayı | Yok. `gen.js`'e dokunulmadı. 166 bölüm, Günlük/Haftalık tohumları ve Kapışma birebir aynı (§4). |
| Su başlangıcı | Yeni alan `def.suBas`: su, başlangıcın bu kadar altından başlar (yalnız tanımlıysa; Hikâye'de eskisi gibi `H + 80`). |
| Su hızı | Denemelerde 60 birim/sn (3 m/sn; Maden 2,25–3,3). İlk taslak 70'ti; yavaş oyuncu D4'te fenerden sonra hep aynı yerde yetişiliyordu. |

## 2 · Deneme bölümleri (`js/sarnic.js`)

| No | Ad | Amaç | Düzen |
|---|---|---|---|
| D1 | Şamandıra | öğret | Başlangıcın üstünde tek yol şamandıra (duvarda başka halka yok). Su ~3 sn'de gelir, ~7 sn taşır; rayda iki ateşböceği. Duvarda 3 kısa yazı. Şamandıra en iyi (tek) yol. |
| D2 | Bekle ya da Tırman | karar | Solda şamandıra (iki ateşböceği; 6 atışla çıkılır → Kusursuz), sağda kor halkalarla tırmanış (9 atış, hızlı, uzun akış). Üst bölüm ortak. |
| D3 | İki Şamandıra | pekiştir | Birincinin tavanına yaklaşınca ikincisine geç; ikinci, su gelince kalkar. Başka yol yok. |
| D4 | Sarnıç Yolu | birleştir / sına | Başta seçim (şamandıra ya da hız + kor), ortada fener, sonra 7 halkalık tırmanış ve ateşböceği halkası. |

Oynanış: açılıştan sonra D1 kendiliğinden başlar. Sonuç kartı: madalyalar (kayda yazılmaz), süre, "şamandırada N sn", **Deneme D(n+1)** / Tekrar / Ana menü. İlk şamandıra görülünce oyunu durduran "Yüzen halka" tanıtım kartı açılır (her sayfa açılışında bir kez, kayda yazılmaz). Denemede "Su" kartı çıkmaz ("asılı bekleme" diyor, burada beklemek doğru). Kayıt, ateşböceği, altın, görev, istatistik ve hayalet etkilenmez.

## 3 · Ölçüm (`node tools/yuzen-olcum.js 6`)

Modeller `hikaye-denge` ile aynı. Ek olarak **binen** (şamandıra bir yanda menzildeyse onu seçer, tavana ~70 birim kalana dek bekler) ve **tırmanan** (başka yol varsa şamandırayı seçmez). Süre ortanca; madalya yüzdesi geçen koşulardan.

| Bölüm | hatasız | temkinli %5 / %20 | akış %5 | yavaş %5 | binen %5 | tırmanan %5 | spam | sağ / sol |
|---|---|---|---|---|---|---|---|---|
| D1 (59 m) | 11 sn, yanma 0 | 11 / 14 sn | 9 sn | 16 sn | 12 sn (binme 5,8 sn) | 11 sn | 29 sn, 9 yanma | geçemez (%0 / %0) |
| D2 (68 m) | 7 sn, 0 | 7 / 9 sn | 3 sn | 16 sn | 13 sn (binme 5,0 sn) | 7 sn | 17 sn, 4 yanma | geçemez (%46 / %10) |
| D3 (63 m) | 15 sn, 0 | 15 / 16 sn | 13 sn | 18 sn | 15 sn (binme 7,5 sn) | 15 sn | 44 sn, 10 yanma | geçemez (%0 / %11) |
| D4 (90 m) | 11 sn, 0 | 11 / 12 sn | 3 sn | 27 sn | 15 sn (binme 5,8 sn) | 11 sn | 7 sn, 1 yanma | geçemez (%43 / %8) |

Görevdeki şartlar:
- Hatasız oyuncu hiç yanmıyor, dört bölümü de geçiyor.
- Tek taraf hiçbir bölümü geçmiyor. İlk taslakta D2 ve D4'te sağ taraf geçiyordu; aynı yanda art arda halkalarla düzeltildi.
- Spam dikkatli oyuncudan yavaş (D1 2,6×, D2 2,4×, D3 2,9×). İstisna D4: spam 7 sn, temkinli 11 sn, akış 3 sn. Bu, Hikâye'deki oran (`hikaye-denge`: spam çoğu bölümde temkinliden hızlı, akıştan ~1,5–2× yavaş) ile aynı düzeyde; D4'ün alt yarısı hız + kor yoluyla hızlı.

Bekleme bir karar mı (D2)?

| Tutum | Süre | Ateşböceği madalyası | Kusursuz | Akış |
|---|---|---|---|---|
| Binen | 13 sn | %83 | %67 | %0 |
| Tırmanan (akışla) | 2–7 sn | %0 | %83 (akışla) | %100 (akışla) |

- Beklemek her zaman kazanmıyor (6 sn daha yavaş, akış yok). Hiç gerekmez de değil: ateşböceği ve az atış yalnız oradan.
- Üç yıldız tek koşuda alınamıyor, iki koşu gerekiyor (bkz. §6, soru 1).
- Bekleme süresi suyun uzaklığına bağlı: şamandıra başlangıca yakın konunca ~3 sn, birkaç halka yukarıda ~7 sn ve sıkıcı. Sarnıç bölümlerinde şamandıra suyun yakın olduğu yere konmalı: başlangıç, bir başka şamandıranın tepesi ya da fenerden hemen sonra.

Nişan: `YUZEN=1 node tools/nisan.js`: işaret / akış / hava, kurala aykırı 0; yan seçim 0 / 0 / 0.

## 4 · Regresyon (önce / sonra birebir)

Motor yaması yalnız `yuzen` halkası ya da `def.suBas` varken devreye girer. Değişiklikten önce ve sonra şu araçların çıktıları bayt bayt karşılaştırıldı:
- bot, nisan, oyuncu, spam, `hata 6`, `geri 16`, hikaye-olcum
- sarkit-test, zincir-olcum
- `KISA=1` ve `IKINCI=1 hikaye-denge 2 1 83`
- `kapisma-olcum 6`, ekonomi-olcum
- birim testleri: ekonomi, gorev, hayalet, istatistik, online, gecis, oda

Sonuç: hepsi aynı. `kapisma-olcum` değişiklikten önce de 1 ile çıkıyordu ("otuz" dengesi notu); bu iş öncesinden kalan bir durum, çıktı birebir aynı.

## 5 · Görüntüler (`docs/sarnic/ekran/`)

- `yuzen-binis-{360,375,390,430}.jpg`: D1, şamandırayla taşınırken
- `yuzen-karar-{360,375,390,430}.jpg`: D2 başında seçim
- `yuzen-kart-{375,390,430}.jpg`: tanıtım kartı
- `yuzen-sonuc-375.jpg`: deneme sonuç kartı

Görünüş geçicidir: Maden duvarı, sıradan su rengi. Sarnıç görünüşü (yeşil-turkuaz su, yosunlu sütunlar) Aşama 2'de, onaydan sonra.

## 6 · Fable'a açık sorular

1. **D2'de üç yıldız iki koşu ister** (ateşböceği + Kusursuz şamandıradan, akış tırmanıştan). Bu "her koşunun bir amacı olsun" için iyi mi, yoksa tek koşuda üç yıldız mümkün olsun mu? Olsun denirse akış hedefi düşürülür ya da şamandıranın üstüne uzun akış zinciri konur.
2. **D3'te bekleme zorunlu** (~5 sn binme, başka yol yok). Pekiştirme için uygun mu, yoksa Sarnıç'ta her şamandıranın yanında bir tırmanış yolu mu olsun?
3. **Halka ustalığı:** öneri katkı yok (şamandıra itiş vermez). Uygun mu?
4. **Su hızı 60** (3 m/sn). Binme daha hızlı his versin diye artırılırsa yavaş oyuncu sıkışıyor. Uygun mu?
5. **Tavan payı:** tavanda durunca ~0,5 sn içinde ayrılmak gerekiyor; bölüm kuralı olarak sıradaki halka ≥2 sn önce menzilde. Yeterli mi, yoksa tavanda şamandıra suyla batana dek "kelepçede" mi kalsın (daha bağışlayıcı)?
