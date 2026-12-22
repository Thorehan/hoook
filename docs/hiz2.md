# Hız 2 denemesi (Görev 36, v0.99.108)

Törehan'ın 15/12 kararı: ustalık az ödülleniyordu. Önemli olan hız kazanmak ve kombolamak; ustalık hız tavanını kısa süre aşar, ödül anında yukarı fırlatmadır. Yalnız gizli denemede; kapalıyken oyun bugünkü gibi.

## Açma, kapama, kayıt
- `?hiz=2` açar (bu cihazda kalır, `localStorage hoook.hiz`) ve Kanca 2'yi de açar; `?hiz=0` ya da `?kanca=0` kapatır. Node'da `HIZ=2`.
- `?h2=ad:deger,ad:deger` (Node'da `H2=…`) değerleri dener, sekme boyunca kalır. Bilinmeyen ad ve bozuk sayı yok sayılır.
- Kayıt ve çevrimiçi kilidi Kanca 2'nin: `kuyu.kanca2`, sunucuya hiçbir şey gitmez. Etiket "deneme: hız 2".
- Üretici hız 2'yi hiç kullanmaz: bölüm ve Sonsuz yerleşimi Kanca 2 ile aynı.

## Kurallar (`js/engine.js` → `h2…`)
1. **Tavan:** `MAXV` (1150) normal tavan. Akış, seri ve hız halkası ödülü aşımı açar: yalnız yukarı hız 0,8 sn boyunca 1150 × 1,25'e çıkabilir, sonra tavan 0,3 sn'de yumuşakça iner. Yatay ve aşağı hız aynı.
2. **Akış:** akışlı her tutunuşta küçük, basamaklı itiş (basamak başına 15, en çok 90). Akış 3'ün katına varınca (3, 6, 9 …) o halkadan akışla bırakırken fırlatma (+350); bu akışta en az 3 TAM yapılmış olmalı (art arda olması gerekmez). Boşa atış ve düşüş akışı bugünkü gibi bitirir.
3. **Üç TAM:** art arda 3. TAM bırakışta +500. TAM olmayan bırakış (yeni basışla olan da) ve boşa atış seriyi sıfırlar; üçüncüden sonra baştan başlar. Yay kendiliğinden bırakır, seriye dokunmaz. Ekranda Çıra'nın yanında üç küçük nokta, alttan dolar.
4. **Son an kurtarışı:** tepe noktasından 240 birim (12 m) düştükten sonra, ya da suya veya düşüş sınırına 120 birim kalmışken (en az 60 birim düşüşle) tutunmak. Verilen hız en çok `√(2·g·kayıp)`: yalnız kaybedilen yüksekliği geri verir, aşım açmaz, akış itişiyle toplanmaz. Aynı düşüşte boşa atış yapan ve yardım kancasıyla (kurtarma kancası) tutunan almaz.
5. **Atlama kombosu yok.**
6. **Hız halkası:** bırakınca dikey hız en az 1300 yukarı; açı, bekleme ve el kayması fark etmez, yatay hızın yarısı kalır. Boşa atış ateşlemez. Bölümlerdeki yerleri aynı; Sonsuz kuyularda iki hız halkası arası en az 200 m, yakındaki sıradan halka olur.
7. **Yukarı zıplatma:** TAM itişi 200 → 260. Fırlatmalı bırakışta (akış eşiği, üç TAM) dikey hız itişten önce en az 600 yukarı sayılır; ip savurduysa bile ödül yukarı atar. Düz TAM'da bu garanti yok (`tabanTam` 0). `UP_RISE` bir nişan eşiğidir, zıplatmaz; ona dokunulmadı.

**Bölüm sonu:** ödül Çıra'yı kova hizasından yukarı taşımaz (`h2Kova`); önceki fırlatmadan taşınan aşım hızı da kovaya yaklaşırken bugünkü tavana iner. Sınır yokken ekranda denerken 100., 120. ve 131. bölümlerin sonunda Çıra kuyunun üstünden çıkıp karelerin ~%20'sinde ekran dışında kalıyordu.

**Kamera:** Çıra ekranın üst %28'ine girince kamera hızla yetişir (`kameraIlerlet`); bugünkü yumuşak takip bu hızda ~260 birim geride kalıyordu. Yakınlaşma ve sarsıntı yok.

Ayrıca: uzun kurtarma ipinde (520 birimden uzak halka) oyuncu tutunduğu an "düşüş"ten yanıyordu; hız 2'de sınır halkadan değil bulunduğu yerden sayılır. Bugünkü motorda bu hata duruyor (açık iş).

| Ad (`?h2=`) | Sabit | Değer | | Ad | Sabit | Değer |
|---|---|---|---|---|---|---|
| `asim` | `H2_ASIM` | 1,25 | | `tam` | `H2_TAM` | 260 |
| `sure` / `inis` | `H2_ASIM_SN` / `_IN` | 0,8 / 0,3 sn | | `taban` / `tabanTam` | `H2_TABAN` / `_TAM` | 600 / 0 |
| `akis` / `akisTop` | `H2_AKIS` / `_TOP` | 15 / 90 | | `seri` | `H2_SERI` | 500 |
| `akisN` / `akisTam` | `H2_AKIS_N` / `_TAM` | 3 / 3 | | `dusus` / `su` / `az` | `H2_SON_DUSUS` / `_SU` / `_AZ` | 240 / 120 / 60 |
| `akisFirlat` | `H2_AKIS_FIRLAT` | 350 | | `pay` | `H2_SON_PAY` | 1 |
| `akisYer` | `H2_AKIS_YER` | 1 (bırakınca) | | `hizV` / `hizYan` / `hizAra` | `H2_HIZ_V` / `_YAN` / `_ARA` | 1300 / 0,5 / 4000 |

**Geri bildirim** (`game.js` → `h2His`, `drawH2Seri`): kısa hız izi, akış ve kurtarışta tek ince halka ve bugünkü itiş sesi; üçlü TAM ve hız halkası bugünkü sesleriyle. Yeni ses, sarsıntı, yakınlaşma ve büyüyen yazı yok (TAM'daki kamera nefesi hız 2'de kapalı).

## Ölçüm (`node tools/hiz2-olcum.js`; kapalı = Kanca 2, süzülüş 460; aynı tohumlar. v0.99.130'dan beri süzülüş yok, bu tablo o düzende yinelenmedi)
Fırlatma yüksekliği (`YUKSEKLIK=1`): 260 birim alttan tutun, ip 60'a inince bırak, halkanın üstüne çıkılan yer.

| Bırakış | Tepedeki halka: bugün → hız 2 | Yandaki halka |
|---|---|---|
| TAM olmayan | 3,5 → 3,5 m | 1,6 → 1,6 m |
| TAM | 11,9 → 13,8 m | 14,7 → 15,0 m |
| TAM, alev 3 | 18,3 → 18,3 m | 15,9 → 16,0 m |
| Üst üste 3. TAM | 16,8 → **30,0 m** | 15,3 → **29,5 m** |
| Akış eşiği + TAM | 16,8 → **30,0 m** | 15,3 → **29,5 m** |
| Hız halkası, TAM anında | 18,3 → 24,1 m | 16,5 → 23,6 m |
| Hız halkası, 1 sn asılıp | 5,6 → **25,7 m** | 5,4 → **25,8 m** |

**Hikâye 1–166** (düşünenler 166 bölüm × 1 tohum; sırayla basan 83 bölüm × 2; rastgele basan 83 bölüm × 8). Oran: iki durumda da biten aynı koşularda süre.

| Bot | Geçti: kapalı → hız 2 | Süre | Ortanca oran |
|---|---|---|---|
| kusursuz | %92,8 → %99,4 | 7,5 → 6,3 sn | **0,84** |
| akis (%5 hatalı, hızlı) | %99,4 → %99,4 | 8,3 → 6,9 sn | **0,84** |
| temkinli (%5 hatalı) | %100 → %100 | 32,4 → 32,4 sn | 1,00 |
| rastgele | %73,6 → %74,7 | 56,0 → 48,6 sn | 0,94 |
| sirali | %36,1 → %33,7 | 14,1 → 12,3 sn | 1,06 |

16. bölümü kusursuz ve akis kapalıyken de bitiremiyor, temkinli ikisinde de bitiriyor: 1–166'nın hepsini düşünen bir bot bitiriyor.

**Sonsuz** (düşünenler 40 tohum, 120 sn; düşünmeyenler 200 tohum, yakalanana dek; ± standart hata):

| Bot | Kapalı | Hız 2 | Fark |
|---|---|---|---|
| kusursuz | 4876 ± 18 m | 6063 ± 33 m | **+%24** |
| akis | 4157 ± 121 m | 5098 ± 183 m | +%23 (ölüm 3 → 5) |
| temkinli | 1449 ± 8 m | 1412 ± 21 m | −%3 |
| rastgele | 526 ± 29 m | 481 ± 23 m | −%9 |
| sirali | 1620 ± 80 m | 1597 ± 90 m | −%1 |
| uzun (hep uzun basan) | 864 ± 44 m | 780 ± 39 m | −%10 |

**Fırlatma güvenliği:** düşünen botlarda fırlatmadan sonraki 1 sn içinde ölüm 0; fırlatmadan sonra boşa atış en çok %0,6.

**Değerler neden böyle:**
- `akisTam` 3: 2 iken rastgele basan bot Hikâye'de %73,6 → %78,2 geçiyor ve ortancada %12 kısalıyordu (664 koşu). Kurtarış ve hız halkası kapatılınca da sürdü; kaynağı akış fırlatmasıydı. 3'te fark +1,1 puan, kusursuz bot neredeyse aynı.
- `tabanTam` 0: düz TAM'da da taban varken sırayla basan Sonsuz'da +%15 gidiyordu; yalnız fırlatmalarda −%1. Bedeli: kusursuz +%30 yerine +%24.
- `akisYer` 1: fırlatma tutunma anında verilince ip oyuncuyu aşağı savuruyordu (akis botu Sonsuz'da 11/40 öldü).
- `tam` 260: 320 ölçülebilir bir şey katmadı.

## Açık işler
- Telefonda denenmedi (`docs/telefon-testi.md` §125).
- Rastgele basan, geçtiği bölümlerde hâlâ ~%6 daha hızlı (geçme oranı artmıyor).
- Akış itişi (basamak başına 15) yalnız 760'tan hızlı gelirken hissedilir; yavaş gelende ip zaten 760 ile çekiyor.
- Bugünkü motorda 520 birimden uzak halkaya atılan kurtarma kancası tutunduğu an "düşüş"ten yakıyor; yalnız hız 2'de düzeltildi. **Karar (Fable, 20/12):** herkeste şimdi düzeltilmeyecek; Kanca 2 / hız 2 varsayılan olurken eski yolla birlikte ele alınır.
- Ateşböcekleri ve akış hedefleri v0.99.109'da ölçülüp onarıldı (`docs/uyarlama.md`). Parlak zincirler, fırlatma yollarının ucu ve 11. bölüm v0.99.117'de onarıldı (aynı belge, "3★ onarımı").
- Akış fırlatması pratikte x6'da başlıyor (`akisTam` 3). **Karar:** kalır; telefonda "geç geliyor" denirse yeniden açılır.
