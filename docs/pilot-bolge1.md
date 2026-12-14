# İlk bölge pilotu: Taş Kuyu 1–18 (Fable Görev 26; v0.99.92 1–6, v0.99.94 7–18, v0.99.96 düzeltmeler)

Törehan (13/12): "Levellerin bir mantığı yok, bölümler zor değil, daha ileriki bölümlere ulaşma isteği yok." Karar: Taş Kuyu (1–18) pilot olur; zorluk kaynağı yıldız kapısı ve erken su. Bugünkü oyun **değişmedi**; her şey `?pilot=1` arkasında. İlk parça (v0.99.92): pilot altyapısı, 1–6, kapı mantığı ve görünümü, sonuç kartı satırı. İkinci parça (v0.99.94): 7–18 yeni tarifler, 4–6 su ayarı, kapı ölçümle 34, pilotta Kapışma gizli. Maden (19) kapıyla açılır.

## 1. Açma, kayıt ve ölçüm ayrılığı

- **Açma:** `?pilot=1` (oturum boyunca, sessionStorage `hoook.pilot`), `?pilot=0` kapatır. Üstte "deneme: ilk bölge pilotu" işareti. Node araçlarında `PILOT=1`.
- **Kod:** `js/pilot.js` (tarifler 1–6, kalıplar, kapı, yenilik listesi). `gen.js` → `createKisa(no)` pilot açıksa ve tarif varsa `KuyuPilot.kur(no)`'ya döner; açık değilse ilk satırdan sonra hiçbir şey değişmez. Pilot dolgusu kendi tohumuyla (`5300011 + no × 7907`) üretilir; KISA tarifleri ve gen.js'in rastgele sayı sırası aynı.
- **Kayıt:** pilot ayrı anahtarda (`kuyu.pilot`). Gerçek kayıt (`kuyu.v2`), hayalet (`kuyu.hayalet`) okunmaz, yazılmaz. Pilot kaydı eski kayıt göçlerini atlar (`hikayeV` en güncel).
- **Ekonomi:** pilotta bölüm ödülü, ateşböceği cüzdanı, altın, görev, başarım, pass PP, kraliçe, bölge ödülü yok. Sonuç kartında küçük not: "Pilot: ateşböceği, görev ve pass sayılmaz." Skor tablosuna gönderilmez. Canlı eşleşme pilotta kapalı (`canli.js`); Kapışma bot maçının ödülü yalnız pilot kaydına düşer. Bölge sonu ödülü (katalogdan) pilotta yazılmadı; ekonomi etkisi sıfır.
- **Ölçüm:** gruplu oyuncunun (`kuyu.deneme`) pilot koşuları ayrı kuyruğa (`kuyu.olay.p`) girer ve grubun "p" eki ile gider: `d1` → `d1p` (en çok 8 harf; uzun grupta ilk 7 + p). Grupsuz oyuncu pilotta **hiçbir şey göndermez** (genel ölçüm dahil). Ölçüm izni kapanınca pilot kuyruğu da silinir. Pilot dışında bu kuyruk yalnız ana kuyruk boşken boşaltılır.

## 2. Tasarım kuralları (bu parçada uygulanan)

- Her bölüm tek soru; adı ve ipucu soruyu söyler. Soru anı elle yerleştirildi (kalıp), dolgu ayrı tohumla.
- Öğretim sırası: 1–2 el göstergesi bugünkü gibi; "vay" anı 3'te (hız halkası); TAM 6'da. Bölüm sayısı ve numaraları aynı (18).
- Su: 1–3 yok, 4'ten itibaren yükselen (v0.99.94: 4 → 20, 5 → 55, 6 → 56 birim/sn; v0.99.92'de 36/40/44). İlk su 4'te; bugünkü "su" tanıtım kartı açılır. 4'te su görünür ama neredeyse hiç yakalamaz; fark 5'ten itibaren hissedilir. Hatasız dikkatli oyuncu hiç sönmüyor (ölçüm §5, §8).
- Her bölümde en az bir madalya soruyu ölçer; yeni madalya türü yok. Ateşböceği "yolda ama seçim ister": ateşböceği halkası yolun üzerinde, öbür yanda da yol sürer.
- Kalıcı kurallar: tek el, nişan kuralı, `CFG.REEL` sabit; diken/taş yok; koşu içinde büyük yazı yok (bugünkü küçük yazılar); akış fazla kolaylaşmadı.
- Not: CLAUDE.md "Taş Kuyu susuz" der; pilotta 4–6 sulu (Törehan 13/12 kararı, yalnız pilot).

## 3. Bölümler 1–6

| No | Ad | Soru | İpucu (koşu öncesi) | Su | Madalya bağı | Öğrettiği |
|---|---|---|---|---|---|---|
| 1 | İlk Halka | Halka hangi yanda? | Halka hangi yandaysa ekranın o yanına bas. Basılı tut: ipe sarıl. Bırak: savrul. | yok | Kusursuz (boş atış yok), Akış 5 | iki yan, tut/bırak |
| 2 | Uzan | Parlayan halka yanda: uzanır mısın? | Parlayan halkada ateşböceği var. Yol öbür yanda da sürer: ateşböceği için onun yanına bas. | yok | Ateşböceği (3 halka, hepsi yan seçimi ister), Akış 6 | seçim |
| 3 | Mavi Halka | Mavi halkadan uçar mısın? | Mavi oklu halkaya tutun ve bırak: yukarı fırlarsın. Havadaki ateşböcekleri uçarken alınır. | yok | Ateşböceği (serbest ateşböcekleri yalnız hız halkasından fırlayınca), Akış 6 | hız halkası ("vay") |
| 4 | Su Geliyor | Su yükseliyor: beklemeden çıkar mısın? | Su aşağıdan yükseliyor. Asılı bekleme: ipi halkaya varmadan bırak, havadayken sıradakine bas. | 20 | Akış 7 (beklemeden zincir) | havadan tutunma, su |
| 5 | Kısa Yol | Havadan kısa yol mu, uzun ve güvenli yol mu? | Halkalar uzun yoldan da çıkar. Varmadan bırakıp havadan uzaktakine tutunursan iki halka atlarsın: Kusursuz için kısa yol. | 55 | Kusursuz (par 18; kısa yolsuz 19 atış gerekir) | erken bırakıp uzak halka |
| 6 | TAM | TAM bırakmazsan yetişir misin? | İp halkaya varmadan hemen önce bırak: TAM! Seni daha yükseğe iter: yukarıdaki parlayan halkaya yetişirsen iki halka atlarsın. | 44 | Kusursuz (par 18; üç TAM kalıbından en az ikisi), Akış 8; bekçinin notu 1 | TAM itişi |

v0.99.94: 4'ün aralıkları 160–185 birime kısaldı (bocalayanın düşüşü az), su 20. 1, 2, 3, 5, 6 geometri olarak v0.99.92 ile birebir aynı (yalnız su değişti).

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
4 Su Geliyor  start · 5 · 9 · 4 dolgu (aralık kısalıyor) · ateşböceği 3., 15.  su 20   · çıkış
5 Kısa Yol    start · 4 dolgu · KISA · 3 dolgu · KISA · 3 dolgu · ateşböceği 2., 11.  su 55 · çıkış
6 TAM         start · 4 · TAM · 2 · TAM · 2 · TAM · 2 dolgu · ateşböceği 2., 17.  su 56 · çıkış
```

## 4. Yıldız kapısı

- **Kural:** 18. bölüm (ve onunla Maden) 1–17'den toplam yıldızla açılır; sıralı ilerleme de geçerli (17 geçilmeden 18 açılmaz). Hiçbir model sonsuza dek kilitli kalmaz: eksik yıldız 1–17'de yeniden oynanarak alınır.
- **Görünüm:** haritada 18'in yanında kilit ve "n yıldız daha" etiketi (tek yıldız simgesi, halkaya ve Çıra'ya binmez). Halkaya dokununca bölüm sayfası yerine kapı sayfası: "n yıldız daha", "Bu bölüm 1–17. bölümlerden 34 yıldızla açılır. Şimdi s yıldızın var.", "Yıldızı eksik bölümler:" ve numaralı düğmeler (52 px, yıldızlı; dokununca o bölümün sayfası), Vazgeç. Panel dili `g-kart` / `g-dugme`. Liste görünümünde dokununca kısa bildirim.
- **Sonuç kartı:** "Sıradaki bölümde: (yenilik)" ya da "n bölüm sonra: (yenilik)" küçük satır; kapıya 12 bölümden yakınsa "18. bölüm için n yıldız daha".
- **Sayı (v0.99.94, ölçümle; Öneri A):** `KAPI.yildiz = 34` (`PILOT_KAPI` ortam değişkeniyle denenebilir). Akış madalyası gerekmez: akışsız tavan 17 × 2 = 34, kapı bunun üstüne çıkmaz. Dikkatli oyuncu ilk geçişte 31 alıyor (3 eksik); eksikler 5, 10 ve 14'ün kısa yol sorusu (Kusursuz): 2–3 bölümü kısa yolla yeniden oynayınca kapı açılır. Acemi, hatasız, yavaş 6 eksik (sınır 8), bocalayan 8, spam 7: spam ilk geçişte kapıyı açamaz. Akış ve usta modelleri ilk geçişte açar (36, 39).
- **Yıldız tek koşuda (v0.99.97, Görev 31):** kapı 34 kalır. 34 = akışsız tavan (17 × 2★): hiç 3★ istemez; 1★ → 2★ için tek madalya yeter, bu yeni kuralla da aynı. Ölçüm `PILOT=1 node tools/yildiz-olcum.js 4 1 18` (4 tohum): ilk geçiş 1–17 dikkatli 31 (3 eksik; 1★ olanlar 5, 10, 14, kısa yolla tek Kusursuz 2★ yapar: 3 tekrar), acemi 27–28 (6–7 eksik), spam 26–28 (5 tekrardan sonra da 29–32, açamaz), bocalayan 23–29, akış 35–36, usta 37–41. Tek koşuda üç madalya 1–18'in hepsinde mümkün (`--uc`; 3, 6, 12, 16 yalnız aramayla bulundu: usta modeli tek koşuda üçünü birden almıyor).

## 5. Ölçümler 1–6 (PILOT=1, v0.99.92)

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

## 6. Bölümler 7–18 (v0.99.94; su ve aralıklar v0.99.96)

Kural: her bölüm ya bir yeni şey (7 ahşap, 16 kutu ve kapak) ya da bilinen iki şeyin birleşimi; art arda iki yeni şey yok. 18 sınav: yeni şey yok, öğrenilenlerin hepsi. Uzunluk 7–17: 14–21 sn (temkinli %5 ortancası, 10–21 bandında); 18: 23 sn.

| No | Ad | Soru | Su | Madalya bağı | Yapı (aşağıdan yukarı) |
|---|---|---|---|---|---|
| 7 | Ahşap | Halka yoksa: ahşap hangi yanda? | 30 | Ateşböceği (2 halka), Akış 7 | 3 zikzak · 13 dolgu, panel %40 · yazı 2 |
| 8 | Ahşap ve Su | Su gelirken panelde beklemeden çıkar mısın? | 45 | Akış 8 | 17 dolgu, panel %35 |
| 9 | Mavi ve Ahşap | Mavi halkadan fırlayınca ahşaba tutunur musun? | 45 | Ateşböceği (hız + panellerin arasında 1 halka), Akış 8 | 4 · HIZ · 4 · HIZ · 4 (panelli) |
| 10 | Kısa Yol ve Su | Su yükselirken kısa yolu bulur musun? | 50 | Kusursuz (par −2), Akış 8 | 4 · KISA · 3 · KISA · 4 |
| 11 | TAM ve Ahşap | Panelden sonra TAM bırakabilir misin? | 45 | Kusursuz (par −3), Akış 8 | 3 · TAM · 3 · TAM · 3 (panelli) |
| 12 | Mavi Kısa Yol | Mavi halkadan sonra kısa yolu seçer misin? | 45 | Kusursuz (par −2), Akış 9; bekçinin notu 2 | 1 · HIZ · 2 · KISA · 2 · HIZ · 1 · KISA · 2 (aralık 160–185) |
| 13 | Uzun Akış | Su yükselirken akışı kesmeden çıkar mısın? | 45 (başlangıç payı 450) | Akış 10 | 19 zikzak |
| 14 | Kısa Yol ve Ahşap | Ahşaptan sonra havadan kısa yolu bulur musun? | 50 | Kusursuz (par −3), Akış 9 | 3 · KISA · 3 · KISA · 3 (panelli) |
| 15 | Mavi ve TAM | Mavi halka mı, TAM mı: ikisini de kullanır mısın? | 45 | Ateşböceği (hız + TAM halkaları), Akış 10 | 3 · HIZ · 2 · TAM · 2 · HIZ · 2 · TAM · 2 |
| 16 | Kutu ve Kapak | Kapak kapalı: kutuyu çekip açar mısın? | 30 (başlangıç payı 500) | Ateşböceği (2 halka), Akış 7 | KUTU · 12 zikzak · yazı 2 |
| 17 | Kutu ve Su | Su gelirken kutuyu çabuk çeker misin? | 45 (başlangıç payı 450) | Akış 8 | KUTU · 15 dolgu, panel %30 (aralık 155–180) |
| 18 | Gün Işığı | Taş Kuyu'da öğrendiklerinin hepsi: gün ışığına çıkar mısın? | 55 (başlangıç payı 80) | Kusursuz (par −3), Akış 10; bekçinin notu 3 | 3 · HIZ · 2 · KISA · 2 · TAM · 2 · KISA · 2 (panelli) |

Bölge sonu ödülü pilotta yalnız gösterilir (yazılmaz).

### Yeni kalıplar ve kurallar (`js/pilot.js`)
- **Ahşap panel:** dolguda yakın duvarda panel olasılığı (`panel`), aynı duvara art arda yok. Panel 10 × 60 (gen.js'te 110): nişan panelin menzildeki en üst noktasını seçer; uzun panelde kanca yukarı saplanıp düğüm atlanıyor (Kusursuz bedava) ya da fırlayıştan sonra alt uca tutunup yol kopuyordu.
- **kutu:** gen.js ölçüleri (raf, kutu, düğme, kapak). Halkaya çık, sağa bas: kanca kutuyu çeker, kutu düğmeye düşer, kapak açılır. Kutu dipte zaman aldığı için su başlangıçta daha aşağıda (`suBas`). Uzun yazı kapağın üstüne binmez (kapağın altına iner).
- **TAM koruması (7–18):** TAM kalıbından sonraki ilk düğüm, yolu TAM ateşböceğinin 70 birim yakınından geçiyorsa ayna yana alınır (15 ve 18'de TAM'sız oyuncu ateşböceğini yoldan alıyordu). 1–6'da uygulanmaz (v0.99.92 ile aynı).
- **Pilotta Kapışma yok:** ana ekranda Kapışma kısayolu (OYNA VS) ve Kapışma şeridi gizli, rank profili okunmaz (`screens.js` → `pilotMu`). Deneme yalnız Hikâye 1–18'i ölçer.

## 7. Ölçümler 1–18 (PILOT=1, v0.99.94)

| Araç | Sonuç |
|---|---|
| `tools/bot.js` | exit 0; 7–18 rahat 9–16 sn, akış 3–7 sn; bekçinin notları 12/12 |
| `tools/nisan.js` | kurala aykırı 0 (işaret, akış, hava); bölüm 18/18 üçünde de (v0.99.96; v0.99.94'te akış 16/18 ve 86 aşağı atış, hepsi kutudan: 16'da 48, 17'de 38; şimdi akış aşağı atış 0) |
| `tools/oyuncu.js` | tek taraf geçen 0/36; öbür modellerde geçemeyen 0 (v0.99.96; v0.99.94'te 2: akış tarzı 16 ve 17'de kutuyu çekmiyordu) |
| `tools/hata.js 15` (4–18) | temkinli %0 ve %5 yandı 0/15, %10 1/15; akış %0–5 0/15, %10 1/15, %20 2/15; spam 5/15 (v0.99.96) |
| `tools/spam.js` (1–18 × 4) | sıralı 40/72, rastgele 33/72, sıralı uzun 36/72, düşünerek 72/72 |
| `tools/hikaye-denge.js 4 1 18` (KISA) | tek taraf 0; temkinli %5 bitiremediği 0; spam 18/18 geçer (ilk denemede değil, bkz. §8) |
| `tools/zincir-olcum.js` | değişmedi (pilotta zincir yok) |
| `tools/pilot-test.js` | hata yok (1–18) |

Soru madalyası, ilk geçiş (`pilot-olcum.js 6 1 17` ve `6 18 18`; cevaplayan model: ateşböceği ve TAM sorusunda dikkatli, kısa yol ve akış sorusunda akış):

| No | Bağ | acemi | dikkatli | hatasız | yavaş | akış | bocalayan | spam |
|---|---|---|---|---|---|---|---|---|
| 7 | Ateşböceği | %0 | %100 | %0 | %0 | %33 | %17 | %67 |
| 8 | Akış | %0 | %0 | %0 | %0 | %100 | %0 | %0 |
| 9 | Ateşböceği | %0 | %100 | %0 | %0 | %0 | %0 | %33 |
| 10 | Kusursuz | %0 | %0 | %0 | %0 | %100 | %0 | %0 |
| 11 | Kusursuz | %0 | %100 | %0 | %0 | %100 | %0 | %0 |
| 12 | Kusursuz | %0 | %100 | %0 | %0 | %100 | %17 | %0 |
| 13 | Akış | %0 | %0 | %0 | %0 | %83 | %0 | %0 |
| 14 | Kusursuz | %0 | %0 | %0 | %0 | %100 | %0 | %0 |
| 15 | Ateşböceği | %0 | %100 | %0 | %0 | %0 | %0 | %0 |
| 16 | Ateşböceği | %17 | %83 | %0 | %0 | %17 | %0 | %0 |
| 17 | Akış | %0 | %0 | %0 | %0 | %100 | %0 | %0 |
| 18 | Kusursuz | %0 | %100 | %0 | %0 | %100 | %0 | %0 |

(spam 3 deneme.) 7'de spam %67: spam rastgele iki yana bastığı için ateşböceği halkasını da alıyor; geçişi düşük.

İlk geçiş yıldız toplamı (1–17, en çok 51): acemi 28, dikkatli 31, hatasız 28, yavaş 28, akış 36, usta 39, bocalayan 26, spam 27. Kapı 34'e eksik: acemi 6, dikkatli 3, hatasız 6, yavaş 6, akış 0, usta 0, bocalayan 8, spam 7. Hatasız oyuncunun yandığı bölüm 0, tek taraf geçen 0, hiç geçilemeyen (model × bölüm) 0.

## 8. Su ayarı: eşik, pay, bocalayan (v0.99.94, v0.99.96)

**Bocalayan modeli** (`tools/pilot-olcum.js`, `bocala`): temkinli oyuncu gibi asılı kalıp yukarıdaki yana basar, ama
- asılıyken basışların %30'unda önce bırakır ve 0,1–0,4 sn geç basar (havada geç kalır, bazen düşer);
- tutunduktan sonra halkaların %45'inde 0,3–1,5 sn, %15'inde 2–3,5 sn duraksar;
- %12 yanlış yana basar (hata).
Soruyu bilmez. Susuz taban: aynı model su kapalıyken (`water = 0`) kalma oranı; su payı = sudan gelen ek kalış.

**Eşik:** yavaş-ama-doğru modelin (her halkada 1,35 sn bekleyen, hatasız) 12 tohumda ilk denemede %10 ve üstü kaldığı en düşük su hızı (5'er artırarak). **Pay** = (eşik − seçilen) / eşik. `node tools/pilot-olcum.js --su 4 18 48` (v0.99.96: 48 tohum; ilk deneme kalış %, kalanın ikinci denemede geçtiği %). Hızlı ayar: `SUMOD=bocalayan` yalnız bocalayanı ölçer; `SU=13:40` ve `TOHUM=13:2` o bölümün suyunu ya da dolgu tohumunu dener (yalnız ölçüm).

| No | Su | Eşik | Pay | Bocalayan susuz | Bocalayan 1. deneme → 2. | Spam 1. → 2. | Dikkatli / yavaş 1. |
|---|---|---|---|---|---|---|---|
| 4 | 20 | 70 | %71 | %25 | %27 → %77 | %42 → %70 | %0 / %0 |
| 5 | 55 | 75 | %27 | %23 | %38 → %67 | %23 → %82 | %0 / %0 |
| 6 | 56 | 85 | %34 | %27 | %40 → %58 | %69 → %61 | %0 / %0 |
| 7 | 30 | 80 | %63 | %10 | %10 → %100 | %25 → %75 | %0 / %0 |
| 8 | 45 | 75 | %40 | %21 | %27 → %69 | %38 → %67 | %0 / %0 |
| 9 | 45 | 80 | %44 | %13 | %21 → %80 | %23 → %73 | %0 / %0 |
| 10 | 50 | 70 | %29 | %25 | %38 → %67 | %52 → %52 | %0 / %0 |
| 11 | 45 | 85 | %47 | %25 | %35 → %47 | %38 → %67 | %0 / %0 |
| 12 | 45 | 75 | %40 | %38 | %40 → %58 | %71 → %32 | %6 / %0 |
| 13 | 45 (payı 450) | 80 | %44 | %29 | %33 → %56 | %25 → %75 | %0 / %0 |
| 14 | 50 | 75 | %33 | %31 | %35 → %65 | %40 → %79 | %0 / %0 |
| 15 | 45 | 85 | %47 | %40 | %40 → %53 | %75 → %25 | %4 / %0 |
| 16 | 30 (payı 500) | 70 | %57 | %27 | %29 → %93 | %35 → %53 | %0 / %0 |
| 17 | 45 (payı 450) | 70 | %36 | %33 | %35 → %71 | %50 → %58 | %0 / %0 |
| 18 | 55 (payı 80) | 75 | %27 | %35 | %40 → %42 | %50 → %63 | %0 / %0 |

**v0.99.96 (Fable):** 13 yumuşadı (bocalayan %50 → %33; sınır %45): su hızı aynı (45, Akış madalyası değişmedi), başlangıç payı 450. Bölgede hiçbir bölüm 6'dan (%40) ve 18'den (%40) sert değil: 11 su 50 → 45, 12 su 50 → 45 ve aralık 160–185, 15 su 55 → 45, 17 aralık 155–180; 18'in suyu daha erken başlıyor (başlangıç payı 80) ve 6 ile birlikte en sert. 12 ve 15'te kalışın çoğu düşüşten (susuz taban %38 / %40; dolgu tohumu değiştirmek %42–52 verdi): hız + kısa yol / TAM kalıbı bocalayana sert; bu ikisi 6 ile eşit tutuldu. Spam 4–6 değişmedi. Payı %20'nin altına düşen bölüm yok (en düşük %27: 5 ve 18). Soru madalyası oranları, yıldız toplamları ve kapı eksikleri v0.99.94 ile aynı (§7, §4). 4'te su görünür (başlangıçta 178 birim altta; ekranda Çıra'nın 243–296 birim altı görünür) ama neredeyse hiç yakalamaz. Sabit hızlı su modele göre uçurum gibi davranır; bocalayanın kalışının çoğu düşüşten (susuz taban).

## 8b. Kısa yol dili (v0.99.96)

5, 10, 12 ve 14'te kısa yol aynı kalıp (`kisa`) ve aynı işaretle görünür: A'da asılıyken uzun yolun sıradaki halkası (B) sarı işaretli, duvar yanında soluk ✕ (o yanda hedef yok), kısa yol halkası F A'nın dik üstünde **parlayan halka** (ateşböceği halkası), menzil dışında; havadan bırakınca menzile girer. Görüntüler: `soru-5/10/12/14-390x844.jpg` (depo dışında). Tutarsızlık metindeydi: 5 "uzaktakine" diyordu, 10/12/14 "uzaktaki parlayan halkaya"; 14 kaç halka atlandığını söylemiyordu. Şimdi dördü aynı cümleyi kullanır: "Kısa yol: varmadan bırak, havadan uzaktaki parlayan halkaya tutun. İki halka atlarsın." (EN: "Shortcut: let go before you arrive and grab the far glowing ring in the air. You skip two rings."). İşaret değişmedi. Madalya oranları kapalı deneme verisini (`d1p`) bekler.

## 9. Açık sorular

- Kısa yol madalyası (5, 10, 14): oranlar kapalı deneme (`d1p`) verisini bekliyor.
- 12 ve 15 6 ile eşit sertlikte (%40) ve kalışın çoğu düşüşten; daha yumuşak isteniyorsa kalıp aralıkları (hız + kısa yol / TAM) küçültülmeli, bu soru anını da değiştirir.
- 8, 13, 17 Akış bağlı; akışsız oyuncu bu üçünde 2 yıldızı başka madalyayla alıyor. Akış madalyası kapı için gerekmez.
