# İlk bölge pilotu: 1–6 (v0.99.92, Fable Görev 26, ilk parça)

Törehan (13/12): "Levellerin bir mantığı yok, bölümler zor değil, daha ileriki bölümlere ulaşma isteği yok." Karar: Taş Kuyu (1–18) pilot olur; zorluk kaynağı yıldız kapısı ve erken su. Bugünkü oyun **değişmedi**; her şey `?pilot=1` arkasında. Bu parça: pilot altyapısı, 1–6, kapı mantığı ve görünümü (geçici sayı), sonuç kartı satırı. 7–17 bugünkü tarifleriyle oynanır; 18 ve Maden kapıyla açılır.

## 1. Açma, kayıt ve ölçüm ayrılığı

- **Açma:** `?pilot=1` (oturum boyunca, sessionStorage `hoook.pilot`), `?pilot=0` kapatır. Üstte "deneme: ilk bölge pilotu" işareti. Node araçlarında `PILOT=1`.
- **Kod:** `js/pilot.js` (tarifler 1–6, kalıplar, kapı, yenilik listesi). `gen.js` → `createKisa(no)` pilot açıksa ve tarif varsa `KuyuPilot.kur(no)`'ya döner; açık değilse ilk satırdan sonra hiçbir şey değişmez. Pilot dolgusu kendi tohumuyla (`5300011 + no × 7907`) üretilir; KISA tarifleri ve gen.js'in rastgele sayı sırası aynı.
- **Kayıt:** pilot ayrı anahtarda (`kuyu.pilot`). Gerçek kayıt (`kuyu.v2`), hayalet (`kuyu.hayalet`) okunmaz, yazılmaz. Pilot kaydı eski kayıt göçlerini atlar (`hikayeV` en güncel).
- **Ekonomi:** pilotta bölüm ödülü, ateşböceği cüzdanı, altın, görev, başarım, pass PP, kraliçe, bölge ödülü yok. Sonuç kartında küçük not: "Pilot: ateşböceği, görev ve pass sayılmaz." Skor tablosuna gönderilmez. Canlı eşleşme pilotta kapalı (`canli.js`); Kapışma bot maçının ödülü yalnız pilot kaydına düşer. Bölge sonu ödülü (katalogdan) pilotta yazılmadı; ekonomi etkisi sıfır.
- **Ölçüm:** gruplu oyuncunun (`kuyu.deneme`) pilot koşuları ayrı kuyruğa (`kuyu.olay.p`) girer ve grubun "p" eki ile gider: `d1` → `d1p` (en çok 8 harf; uzun grupta ilk 7 + p). Grupsuz oyuncu pilotta **hiçbir şey göndermez** (genel ölçüm dahil). Ölçüm izni kapanınca pilot kuyruğu da silinir. Pilot dışında bu kuyruk yalnız ana kuyruk boşken boşaltılır.

## 2. Tasarım kuralları (bu parçada uygulanan)

- Her bölüm tek soru; adı ve ipucu soruyu söyler. Soru anı elle yerleştirildi (kalıp), dolgu ayrı tohumla.
- Öğretim sırası: 1–2 el göstergesi bugünkü gibi; "vay" anı 3'te (hız halkası); TAM 6'da. Bölüm sayısı ve numaraları aynı (18).
- Su: 1–3 yok, 4'ten itibaren yavaş yükselen (36 / 40 / 44 birim/sn). İlk su 4'te; bugünkü "su" tanıtım kartı açılır. Hatasız dikkatli oyuncu hiç sönmüyor (ölçüm §5).
- Her bölümde en az bir madalya soruyu ölçer; yeni madalya türü yok. Ateşböceği "yolda ama seçim ister": ateşböceği halkası yolun üzerinde, öbür yanda da yol sürer.
- Kalıcı kurallar: tek el, nişan kuralı, `CFG.REEL` sabit; diken/taş yok; koşu içinde büyük yazı yok (bugünkü küçük yazılar); akış fazla kolaylaşmadı.
- Not: CLAUDE.md "Taş Kuyu susuz" der; pilotta 4–6 sulu (Törehan 13/12 kararı, yalnız pilot).

## 3. Bölümler 1–6

| No | Ad | Soru | İpucu (koşu öncesi) | Su | Madalya bağı | Öğrettiği |
|---|---|---|---|---|---|---|
| 1 | İlk Halka | Halka hangi yanda? | Halka hangi yandaysa ekranın o yanına bas. Basılı tut: ipe sarıl. Bırak: savrul. | yok | Kusursuz (boş atış yok), Akış 5 | iki yan, tut/bırak |
| 2 | Uzan | Parlayan halka yanda: uzanır mısın? | Parlayan halkada ateşböceği var. Yol öbür yanda da sürer: ateşböceği için onun yanına bas. | yok | Ateşböceği (3 halka, hepsi yan seçimi ister), Akış 6 | seçim |
| 3 | Mavi Halka | Mavi halkadan uçar mısın? | Mavi oklu halkaya tutun ve bırak: yukarı fırlarsın. Havadaki ateşböcekleri uçarken alınır. | yok | Ateşböceği (serbest ateşböcekleri yalnız hız halkasından fırlayınca), Akış 6 | hız halkası ("vay") |
| 4 | Su Geliyor | Su yükseliyor: beklemeden çıkar mısın? | Su aşağıdan yükseliyor. Asılı bekleme: ipi halkaya varmadan bırak, havadayken sıradakine bas. | 36 | Akış 7 (beklemeden zincir) | havadan tutunma, su |
| 5 | Kısa Yol | Havadan kısa yol mu, uzun ve güvenli yol mu? | Halkalar uzun yoldan da çıkar. Varmadan bırakıp havadan uzaktakine tutunursan iki halka atlarsın: Kusursuz için kısa yol. | 40 | Kusursuz (par 18; kısa yolsuz 19 atış gerekir) | erken bırakıp uzak halka |
| 6 | TAM | TAM bırakmazsan yetişir misin? | İp halkaya varmadan hemen önce bırak: TAM! Seni daha yükseğe iter: yukarıdaki parlayan halkaya yetişirsen iki halka atlarsın. | 44 | Kusursuz (par 18; üç TAM kalıbından en az ikisi), Akış 8; bekçinin notu 1 | TAM itişi |

Uzunluk: pilot bölümleri bugünkülerden kısa (temkinli 10–21 sn, bugün 12–23; par 17–20, bugün 20–32).

### Kalıplar (soru anı, `js/pilot.js` → `KALIP`)

```
hiz (3)            kisa (5)                 tam (6)
   N                  D                        F*   (T'nin 470 üstü; yalnız TAM tepesinden menzilde)
                   F*    C                     M
  ·· serbest       B                         N
   H (mavi)              A                   T  (dik üstte)
  ↑ asılı          ↑ asılı                   ↑ asılı
```
- **hiz:** H dik üstte hafif yanda; iki serbest ateşböceği H'nin 40 ve 80 üstünde: hız halkasından fırlayan alır, yandan geçen almaz.
- **kisa:** A'dan B → C uzun yol; A'dan erken bırakıp havadan F (ateşböceği) ve D: iki halka kısa.
- **tam:** T'de TAM'sız bırakışın tepesi (~190) F'ye yetmez, TAM tepesi (~300) yeter: T → F → sonraki, N ve M atlanır. F yan yoldan da (M'den) alınabilir ama atış kısalmaz; Kusursuz yalnız TAM ile.
- Kalıptaki ateşböceği halkaları dolgunun ateşböceği halkası sayısına eklenir. Bekçinin notu (6) en üstteki ateşböceği halkasında (dolguda, ateşböceği rotasıyla alınır).

### Kroki (bölüm boyu, aşağıdan yukarı)

```
1 İlk Halka   start · 15 dolgu (zikzak) · 1 ateşböceği halkası (11.)                 · çıkış
2 Uzan        start · 16 dolgu · ateşböceği halkası 4., 9., 13. (öbür yanda yol)        · çıkış
3 Mavi Halka  start · 6 dolgu · HIZ · 4 dolgu · HIZ · 3 dolgu · ateşböceği 3.           · çıkış
4 Su Geliyor  start · 5 · 9 · 4 dolgu (aralık kısalıyor) · ateşböceği 3., 15.  su 36   · çıkış
5 Kısa Yol    start · 4 dolgu · KISA · 3 dolgu · KISA · 3 dolgu · ateşböceği 2., 11.  su 40 · çıkış
6 TAM         start · 4 · TAM · 2 · TAM · 2 · TAM · 2 dolgu · ateşböceği 2., 17.  su 44 · çıkış
```

## 4. Yıldız kapısı

- **Kural:** 18. bölüm (ve onunla Maden) 1–17'den toplam yıldızla açılır; sıralı ilerleme de geçerli (17 geçilmeden 18 açılmaz). Hiçbir model sonsuza dek kilitli kalmaz: eksik yıldız 1–17'de yeniden oynanarak alınır.
- **Görünüm:** haritada 18'in yanında kilit ve "n yıldız daha" etiketi (tek yıldız simgesi, halkaya ve Çıra'ya binmez). Halkaya dokununca bölüm sayfası yerine kapı sayfası: "n yıldız daha", "Bu bölüm 1–17. bölümlerden 34 yıldızla açılır. Şimdi s yıldızın var.", "Yıldızı eksik bölümler:" ve numaralı düğmeler (52 px, yıldızlı; dokununca o bölümün sayfası), Vazgeç. Panel dili `g-kart` / `g-dugme`. Liste görünümünde dokununca kısa bildirim.
- **Sonuç kartı:** "Sıradaki bölümde: (yenilik)" ya da "n bölüm sonra: (yenilik)" küçük satır; kapıya 12 bölümden yakınsa "18. bölüm için n yıldız daha".
- **Sayı (GEÇİCİ):** `KAPI.yildiz = 34` (`PILOT_KAPI` ortam değişkeniyle denenebilir).
- **Gerilim (açık soru):** yıldız kuralı 1 geçiş, 2 en az bir madalya, 3 üç madalya. Akış madalyası alamayan oyuncu bölüm başına en çok 2 yıldız alır: 1–17'de en çok 34. Bugünkü 7–17 ile dikkatli oyuncu ilk geçişte 33 alıyor. "Dikkatli oyuncu ilk geçişten sonra 3–6 eksik" ile "akışsız oyuncu kilitli kalmaz" bugün birlikte sağlanamıyor: 34'te dikkatli 1 eksik ve akışsız oyuncu her bölümü madalyalı geçmek zorunda. Öneri: 7–17 yeniden tasarlanınca (her bölüm tek soru, sorunun madalyası ilk geçişte çoğunlukla kaçar) dikkatli oyuncunun ilk geçişi ~28–30 olsun; kapı = dikkatli ilk geçiş + 4 (≈ 32–34), akışsız tavanın (34) altında ya da eşit.

## 5. Ölçümler (PILOT=1)

| Araç | Sonuç |
|---|---|
| `tools/bot.js` | exit 0; 1–6 rahat 10–13 sn, akış 2–4 sn; bekçinin notları 12/12 ateşböceği rotasıyla |
| `tools/nisan.js` | işaret / akış / hava: kurala aykırı 0, aşağı atış 0, bölüm 6/6 |
| `tools/oyuncu.js` | tek taraf geçen 0/12, öbür modellerde geçemeyen 0 |
| `tools/hata.js 6` | temkinli %0 ve %5 yandı 0/6; %10 1/6; akış %0–20 0/6; spam 2/6 |
| `tools/spam.js` (1–6 × 4) | sıralı 16/24, rastgele 11/24, sıralı uzun 16/24, düşünerek 24/24 |
| `tools/hikaye-denge.js 4 1 6` (KISA) | tüm modeller 1–6 geçer; tek taraf 0; temkinli %5 bitiremediği 0; spam 6/6 |
| `tools/zincir-olcum.js` | değişmedi (1–6'da zincir yok) |
| `tools/pilot-olcum.js 6 1 17` | aşağıda |

İlk geçiş, soru madalyası (6 deneme; `?` sorunun madalyası, `T` 6'da TAM ile varılan halkaların hepsi):

| No | Bağ | acemi | dikkatli | hatasız | yavaş | akış | usta | spam |
|---|---|---|---|---|---|---|---|---|
| 1 | Kusursuz | %100 | %100 | %100 | %100 | %100 | %100 | %67 |
| 2 | Ateşböceği | %0 | %100 | %0 | %0 | %0 | %33 | %67 |
| 3 | Ateşböceği | %17 | %100 | %0 | %0 | %0 | %0 | %0 |
| 4 | Akış | %0 | %0 | %0 | %0 | %100 | %100 | %33 |
| 5 | Kusursuz | %0 | %0 | %0 | %0 | %100 | %100 | %0 |
| 6 | Kusursuz | %0 | %100 | %0 | %0 | %100 | %100 | %0 |

(dikkatli: soruyu cevaplayan model; hatasız ve yavaş: soruyu görmeyen ama hata yapmayan.) 1. bölüm herkese Kusursuz verir (ilk bölüm, öğretim); 2–6'da soruyu cevaplamayan madalyayı kaçırır.

İlk geçiş yıldız toplamı (1–17, en çok 51; 1–6 en çok 18): acemi 31 (1–6: 11), dikkatli 33 (11), hatasız 32 (11), yavaş 32 (11), akış 38 (12), usta 44 (13), spam 29 (10). Kapı 34'e eksik: acemi 3, dikkatli 1, hatasız 2, yavaş 2, akış 0, usta 0, spam 5. Hatasız oyuncunun yandığı bölüm 0, tek taraf geçen 0, hiç geçilemeyen (model × bölüm) 0.

**Su payı:** `SU_KAT` 1,3 / 1,6 / 2,0 ile kimse sönmüyor; 2,5 katta (~75–85 birim/sn) yavaş model 4'te 1/3, 6'da 0/3. Seçilen 36/40/44 rahat; bocalayanı ve spam'i sıkıştırmıyor (açık soru).

**Taban:** parametresiz çıktılar birebir aynı: bot, ekonomi-olcum, geri, hata, hikaye-denge (kısa ve uzun), kapisma, nisan, oda, oyuncu, spam, zincir (kapisma tabanı zaten exit 1: "otuz: tek taraf 1 maç kazandı (Acemi)", değişiklikten önce de).

## 6. 7–18 ölçüm planı (sonraki parça)

1. 7–17'yi aynı kurala yeniden yaz (tek soru, kalıp + ayrı tohumlu dolgu, ad ve ipucu soruyu söyler); sırayla ahşap/taş, panel, çekilirken bırakma, kutu ve kapak, zincirsiz uzun akış; su 48–56.
2. Her bölüm için `pilot-olcum.js`: soruyu cevaplayan model sorunun madalyasını ≥ %80 alsın, cevaplamayan ≤ %20; hatasız hiç sönmesin; tek taraf 0.
3. Kapı: dikkatli ilk geçiş toplamını ~28–30'a çek; kapı = dikkatli + 4, akışsız tavanın altında; acemi en çok 8 eksik; spam kapıyı ilk geçişte geçmesin.
4. 18 (bölge sonu): tek büyük soru (öğrenilenlerin hepsi), su 58; bölge sonu ödülü pilotta yazılmaz, yalnız önerilir.
5. Maden 19 ile kapı arasındaki bağı dene (19'un su 45–66'sı pilotta değişmez).
6. Kapalı deneme grubunda `d1p` ile: bölüm başına geçiş, deneme sayısı, kapıda bırakma, yeniden oynanan bölüm.

## 7. Açık sorular

- Kapı ile yıldız kuralı arasındaki gerilim (§4): kuralı değiştirmeden mi (7–17'yi zorlaştırarak) yoksa akış madalyasını kapıdan ayırarak mı?
- Su 4–6'da rahat; bocalayan ve spam için daha sıkıştırıcı olmalı mı (ör. 4: 40, 6: 52)?
- Spam 1–6'nın hepsini geçiyor (hikaye-denge); 1–6 öğretim olduğu için kabul mü?
- Pilot bölümleri bugünkülerden kısa; 7–17 de kısa mı kalsın?
- Pilotta canlı eşleşme kapalı ve Kapışma bot ödülü yalnız pilot kaydına düşüyor; denemede Kapışma hiç gösterilmesin mi?
