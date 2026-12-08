# Yukarı fırlatma: inceleme ve deneme (v0.99.72, Görev 15 Aşama 1)

Törehan'ın isteği (08/12): (1) yukarı fırlatmada akış normal tutunmadan fazla artsın, denge korunsun; (2) fırlatılınca "zıplama" hissi; (3) fırlatma gücü biraz artsın.

**Varsayım:** "Yukarı fırlatma" = **TAM bırakış** (ip sonuna sarılıp tam zamanında bırakmak; oyunun öğrettiği ve en sık kullanılan ustalık fırlatması, usta modelde tutunmaların %90'ı). Alevlenme TAM'ın devamı olduğu için onunla birlikte ele alındı. Öteki yollara (hız halkası, çark, makara) aynı his dili uygulandı, güçleri ve akışları ancak aday 2'de (akış) değişir.

**Parametresiz oyun birebir aynı.** Her şey `?firlat=his|1|2` denemesinin arkasında; regresyon taban6 ile karşılaştırıldı (§F).

## 1. Yukarı fırlatma yolları (bugün)

| Yol | Ne zaman | İtiş (birim/sn; MAXV 1150 tavanı) | Akışa etkisi bugün | His bugün (efekt · ses · titreşim · kamera) |
|---|---|---|---|---|
| **TAM bırakış** | ip `MIN_LEN + 70` içinde, en az 80 sarılmışken bırakılır (`TAM_PENCERE`, `TAM_SARIM`) | +200 (`TAM_ITIS`); art arda her 3. TAM'da +150 (`TAM_SERI_ITIS`); ustalık payı | akışlı bırakış (asılı < 0,25 sn, erken değil) sonraki tutunmada +1, TAM'sız akışlı bırakışla aynı; alev puanı +1 | altın kıvılcım + dalga, mini "TAM!" (14 px), iki notalı tını, `TIT.tam`, 0,065 sn donma, "nefes"; kamera yok |
| **Alevlenme** | art arda 2/4/7 TAM (`ALEV_ESIK`), akışlı bırakışta | +150/+250/+350 (`ALEV_ITIS`) TAM'ın üstüne | yok (alev akışla yaşar; akış kopunca söner) | alev renkli kıvılcım, ≥300'de kısa titreşim, hışırtı tonu; tutuşmada halka + "fwoosh" |
| **Hız halkası** | hız halkasından kaymadan bırakış | +650 (`BOOST`), ustalık payı | normal (+1) | mavi kıvılcım, "HIZ!" yazısı, hız izi, `SFX.combo`, titreşim 15 |
| **Yay** | yaya tutununca kendiliğinden | 820 yönlü (`YAY_V`), 1,0 sn süzülme (`YAY_FLOAT`, düşüş 70) | asılı kalma 0: zincir sürer (+1) | "YAY!", sarsıntı 3, titreşim 18, yükselen ton |
| **Çark itişi** | dönen çarktan doğru fazda bırakış | 300 × faz payı (`CARK_ITIS`, > 0,15) | normal (+1) | turkuaz kıvılcım, "ÇARK!", ıslık, titreşim 14 |
| **Makara altın parça** | makarada altın parçada bırakış | 520 × hız oranı (`MAKARA_ITIS`) + yükselişte yerçekimi ×0,75 (`MAKARA_KALDIR`) | normal (+1) | yükselen ıslık, altın kıvılcım, iki dalga, titreşim 16 |
| **Fırlatma yolu** (yol ayrımı, `dalRoute`) | B1 halkasından akışla fırlayıp B2'ye (asılıyken ulaşılmaz) | ayrı itiş yok: TAM/akışlı bırakışın kendisi | normal | ödülü ateşböceği; his TAM'ınki |
| **Kanat bitişi** (güçlendirme) | 3 sn kancasız yükseliş biter | sabit 460 (`GUC_KANAT_V`), bitişte ek yok | kanat açılınca akış en az 1 | kanat çizimi, bitişte `gucBitti` |
| **Akıntı sütunu** | akış ≥ 2 iken sütunda ipsiz | 3200/sn² ivme, en çok 600 (`AKINTI_A`, `AKINTI_V`) | akış ≥ 2 şartı; kopmaz | sütun çizimi |
| **Rüzgâr şeridi** | şeritten yukarı geçiş | itiş yok | +1 (`passGate`) | kıvılcım, `SFX.combo` |
| **Geçit** | geçide tutunup sarılınca | ışınlanma, itiş yok | asılı kalma 0 | geçit efekti |

Ölçüm (§A): bugün TAM bırakışlarının **%53'ü** (alev 2'de %91) hız tavanına (MAXV 1150) takılıyor; TAM'ın ek yüksekliği ortalama yalnız +1,28 m. Yani "itişi artır" tek başına çoğu bırakışta görünmez. Bu yüzden adaylarda güç iki parçalı: itiş çarpanı + TAM sonrası yükselişte yerçekimi payı (`kaldir`, makaranın `MAKARA_KALDIR`'ı gibi; tavanı aşmadan tepeyi yükseltir, yeni ipte ya da düşüş başlayınca biter).

**Aynı dil önerisi (öteki yollar):** bütün ustalık fırlatmaları aynı üç vuruşla hissettirilsin: (1) bırakışta çömel-geril + ip şaklaması + halka titremesi, (2) yükselen "vın" + iki vuruşlu titreşim + kısa kamera itmesi, (3) ipsiz tepede kısa süzülme. Yalnız renk ve güç değişir: TAM altın (k 1; seri 1,3), hız halkası mavi (0,8), çark turkuaz (0,8), makara altın (0,8). Denemede bu dört yol bağlı. **Yay** kendi "yay" hissinde kalsın (zamanlama istemez, ustalık değil); yalnız tepe süzülmesi eklenebilir. **Kanat bitişi** ve **akıntı** sürekli hareket, his yok (tepe süzülmesi kanat bitişinde de anlamlı olabilir: açık soru). Fırlatma yolu TAM hissini zaten alır.

## 2. Adaylar (`js/engine.js` → `FIRLAT`)

| | his (C) | güç: TAM itişi | güç: yükselişte yerçekimi | akış | Hikâye akış hedefi |
|---|---|---|---|---|---|
| `?firlat=his` | var | ×1 | ×1 | bugünkü | ×1 |
| `?firlat=1` | var | ×1,15 (200 → 230; seri 150 → 173) | ×0,85 | TAM'dan sonraki akışlı tutunma **+2** (`akisTam` 1) | **×1,3** |
| `?firlat=2` | var | ×1,3 (200 → 260; seri 150 → 195) | ×0,75 | her ustalık fırlatması (TAM, alevli itiş, hız halkası, çark, makara) sonraki akışlı tutunmaya **+1** ek; alevli TAM +3 (`akisUsta` 1) | **×1,7** |

`REEL` 760 ve uçuş hızı aynı; itiş yalnız ustalıkla (TAM) gelir. Ek akış yalnız akışlı bırakışta (asılı < 0,25 sn, erken değil) ve yalnız sonraki tutunmada verilir; yay ek vermez (zamanlama yok). Akış kopunca ek silinir.

## 3. Ölçümler

Araç: `tools/firlat-olcum.js` (yeni; A: TAM bırakışlarının tepesi, B: Hikâye 1–166 modelleri, C: Günlük/Haftalık). `FIRLAT=1|2` ortam değişkeni bütün araçlarda adayı açar (gen.js doğrulama benzetimleri adaysız: bölümler aynı). `AKIS_HEDEF` çarpanı denemek için.

### A. Güç (usta modeli, Hikâye 1–166, 2 deneme; tepe = bırakıştan tepe noktasına, duvarsız)

| | bugün | aday 1 | aday 2 |
|---|---|---|---|
| TAM bırakış sayısı | 23 515 | 24 807 | 21 814 |
| yukarı hız ort | 601 | 619 | 666 |
| tepe ort / ortanca | 10,05 / 13,06 m | **11,72 / 15,17 m (+%17)** | **13,62 / 17,87 m (+%36)** |
| tepeye süre (havada kalma) | 0,400 sn | 0,465 sn (+0,065) | 0,537 sn (+0,137) |
| TAM payı (TAM'sız bırakışa göre) | +1,28 m / +0,031 sn | +3,12 m / +0,102 sn | +4,88 m / +0,169 sn |
| hız tavanına takılan | %53 | %53 | %54 |
| tepeden menzile giren yukarı halka ort | 0,78 | 0,81 | 0,84 |
| TAM'la yeni halka menzile giren bırakış | %3 | %12 | %14 |

### Nişan, geri, spam, tek taraf, bölüm, zincir

| | bugün (taban6) | aday 1 | aday 2 |
|---|---|---|---|
| `nisan.js` kurala aykırı | 0 | 0 | 0 |
| `nisan.js` hava: yan seçim / aşağı atış | %4,1 / 2 | %4,5 / 4 | %5,4 / 3 |
| `geri.js 16` geriye kanca (artmamalı) | %4,4 (1042 atış) | **%4,7** (1222) | %4,2 (1393) |
| `oyuncu.js` tek taraf | 0/74 · 0/74 | 0/74 · 0/74 | 0/74 · 0/74 |
| `spam.js` Hikâye sıralı geçti | 39/76 | 44/76 | 41/76 |
| `spam.js` Sonsuz sıralı ort | 1161 m | **1971 m** | 1361 m |
| `spam.js` düşünerek | 76/76, 16 013 m | 76/76, 16 073 m | 76/76, 16 041 m |
| `hata.js` akış %5 yandı | 3/6 | 1/6 | 3/6 |
| `kisa-denge` (1–83) spam geçen bölüm | 75 | 77 | 75 |
| `kisa-denge` akış %5 geçti | 165/166 | 162/166 (16, 34, 52) | 164/166 (16) |
| `kisa-denge` temkinli %5 bitiremeyen | 0 | 0 | 0 |
| `ikinci-denge` (84–166) spam geçen bölüm | 72 | 73 | 75 |
| `ikinci-denge` akış %5 geçti · tek taraf geçen | 158/166 · 0 | 162/166 · 0 | 165/166 · 0 |
| `denge.js` (Sonsuz) akış %5 / %10 yandı | 2/6 · 5/6 | 2/6 · 5/6 | 0/6 · 3/6 |
| `sarkit-test` hatasız dikkatli yanmıyor | evet | evet | evet |
| `zincir-olcum.js` hiçbir modelin tamamlayamadığı | 0 | 0 | 0 |
| zincir: akış erken / akış / akış geç / temkinli | %37/%43/%48/%17 | %38/%46/%47/%17 | %37/%49/%43/%17 |
| `ff-yol-olcum.js 4` (1–83) usta tek koşuda 3 madalya | %99 (yalnız 72) | %96 (58, 72, 79) | %98 (52, 72) |
| `IKINCI=1 ff-yol-olcum.js 2` (84–166) | %92 (7 bölüm) | %93 (6) | %93 (6) |
| ff-yol dikkatli / düşünmeden 3M (1–83) | %53 / %30 | %52 / %30 | %52 / %28 |

`kisa-denge` akış %5 modelinin 16. bölümde (Kutu ve Kapak) kalması: model kutuyu bir kez çeker; kutu düğmeye düşmezse yeniden denemez ve kapalı kapağın altında sonsuza dek sekerek 300 sn'yi doldurur. Bugün de kutu şans eseri düğmeye düşüyor (iz: kutu ilk 9 sn'de 5 kez yer değiştiriyor). Fizik farkı küçük bir kaymayla kutuyu 327'ye düşürüyor. İnsan kutuyu yeniden çeker; model eksikliği, oyun hatası değil (ama bilinen etki: TAM'la kapak altında daha sert sekme).

### B. Akış (Hikâye 1–166, 2 deneme, modeller `tools/firlat-olcum.js`)

Bugün: akış = akışlı tutunma sayısı (TAM'ın ayrıca payı yok). TAM yalnız alev puanı ve itiş verir. Hikâye Akış madalyası `maxCombo ≥ def.flow` (`AKIS_UZAT` öğret/final ×1, öteki ×1,2).

Ek akış verilince madalya ucuzlar; spam da TAM yapar (kancalarının %11'i). Hedef çarpanı aday başına, **spam bugünden fazla Akış madalyası almasın ve akış modelleri bugünden az almasın** diye en küçük değer seçildi:

| Akış madalyası | usta | dikkatli | düşünmeden | ortalama | spam |
|---|---|---|---|---|---|
| bugün | %83 | %82 | %85 | %0 | %8 |
| aday 1, hedef ×1 | %83 | %86 | %86 | %0 | %13 |
| aday 1, **×1,3** | %83 | %86 | %86 | %0 | **%6** |
| aday 1, ×1,5 | %83 | %84 | %84 | %0 | %2 |
| aday 2, hedef ×1 | %84 | %84 | %86 | %0 | %16 |
| aday 2, **×1,7** | %84 | %83 | %86 | %0 | **%3** |
| aday 2, ×2 | %84 | %82 | %85 | %0 | %2 |

| (seçilen çarpanla) | usta | dikkatli | düşünmeden | ortalama | spam |
|---|---|---|---|---|---|
| geçme bugün / 1 / 2 | %83 / %83 / %84 | %83 / %86 / %84 | %86 / %86 / %86 | %86 / %86 / %86 | %33 / %36 / %36 |
| süre ortanca bugün / 1 / 2 | 6,5 / 6,4 / 6,3 sn | 7,2 / 7,2 / 7,2 | 7,1 / 7,0 / 6,8 | 32,6 / 32,6 / 32,6 | 12,9 / 13,5 / 12,1 |
| atış ≤ par bugün / 1 / 2 | %83 / %83 / %83 | %80 / %82 / %80 | %81 / %81 / %81 | %50 / %50 / %50 | %2 / %2 / %2 |
| en iyi akış / hedef | 6,11 / 9,18 / 9,65 | 2,02 / 2,26 / 2,73 | 1,95 / 2,53 / 2,88 | 0,16 / 0,13 / 0,11 | 0,53 / 0,49 / 0,39 |
| TAM / kanca | %90 | %46 | %69 | %1 | %11 |
| fırlatma ek akışı / koşu (1 / 2) | 72 / 130 | 11 / 31 | 17 / 38 | 0,2 / 0,3 | 3,4 / 4,0 |

Bölgelere göre Akış madalyası (usta, I Taş … II Kule) her iki adayda bugünkünden düşük değil; dikkatli ve düşünmeden çoğu bölgede +2…+11 puan, aday 2'de dikkatli II Kristal %79 → %73 ve II Kule %67 → %65 (TAM'sız akış zorlaştı).

Akışa bağlı başka şeyler:
- **Görev ve başarım** (`gorevler.js`: "Bir koşuda x{n} akış" 6/10/16, "Akış ustası" 10/30/80): denemede görevlere giden akış hedef çarpanına bölünür (`game.js` → `firlatAkisGorev`), şişmez.
- **Kapışma özel görevi** (`kapisma.js` x{n} akış eşikleri): deneme maçında akış aynı çarpanla küçülür (iki taraf aynı kural).
- **Akış rozeti, kademeler (I10), unvan, x10 kutlamaları** yalnız görüntü; ek akış "AKIŞ x7 (+2)" mini yazısıyla (14 px) ve altın dalga + tını ile hissettirilir. Kutlama eşik geçişi ek akışla atlanmaz (`cOnce`).
- **Günlük/Haftalık puanı** (`COMBO_PTS` 3 × min(akış, 12)): denemede değişmez (deneme yalnız Hikâye ve bot maçı). Yayında olsaydı (C).

### C. Günlük ve Haftalık (yayın riski ölçümü; denemede bu modlar bugünkü gibi)

Günlük 10 gün × 3 (500 m bitiş), Haftalık 4 hafta × 3 (200 sn); puan ortanca · en iyi akış ortanca:

| | bugün | aday 1 | aday 2 |
|---|---|---|---|
| usta Günlük | 4402 · x42 · 11,4 sn | 4476 · x65 · 11,2 sn | 4536 · x107 · 11,1 sn |
| dikkatli Günlük | 4420 · x45 · 12,6 sn | 4432 · x57 · 12,3 sn | 4418 · x95 · 12,5 sn |
| ortalama Günlük | 1245 · x2 · 48,0 sn | 1240 · x3 | 1262 · x3 |
| spam Günlük | 2404 · x8 · bitiş 19/30 | **2582** · x10 · 23/30 | **2662** · x12 · 25/30 |
| usta Haftalık | 80 204 · x268 | 80 896 · x343 | 81 924 · x697 |
| dikkatli Haftalık | 69 588 · x172 | 71 028 · x225 | 72 730 · x386 |
| ortalama Haftalık | 5468 | 5539 | 5480 |
| spam Haftalık | 5834 | 5204 | 3958 |

Günlük'te spam +%7 / +%11 ve daha sık bitiriyor (güçlü TAM'ın spam'e de yaraması); yayında Günlük'e alınacaksa ayrıca bakılmalı.

### Kapışma (bot; `tools/kapisma-olcum.js`, iki taraf aynı aday)

`tools/kapisma-olcum.js 6` (6 maç / eşleşme). Eşit bot süresi ortalaması (sn) ve öne çıkan satırlar:

| | bugün | aday 1 | aday 2 |
|---|---|---|---|
| Yarış: Acemi / Orta / İyi / Usta / Efsane | 38,3 / 34,9 / 14,3 / 11,7 / 11,2 | 38,0 / 34,9 / 14,3 / 11,8 / 11,2 | 38,5 / 34,9 / 14,1 / 11,5 / 11,3 |
| Sudan Kaç: Acemi / Orta / İyi / Usta / Efsane | 39,6 / 33,8 / 42,9 / 42,4 / 42,7 | 39,7 / 33,8 / 42,1 / 42,9 / 43,8 | 39,7 / 33,8 / 45,4 / 43,6 / 44,0 |
| 30 Saniye en yüksek hız: İyi / Usta / Efsane | 2335 / 2752 / 2925 | 2424 / 2610 / 2672 | 2364 / 2578 / 3302 |
| Yarış: spam / tek taraf | İyi'ye 1-5; tek taraf 0-6 | İyi'ye 0-6; tek taraf 0-6 | İyi'ye 0-6; tek taraf 0-6 |
| Sudan Kaç: spam / tek taraf | İyi'ye 0-6; tek taraf 0-6 | 0-6 (spam 403 → 630 m); 0-6 | 0-6 (511 m); 0-6 |
| **30 Saniye tek taraf** Acemi'ye / Orta'ya | **0-6 / 0-6** | **1-5 / 1-5** | **2-4 / 1-5** |

Maç süreleri değişmiyor (Yarış ±0,3 sn; Sudan Kaç ±3 sn). **Bulgu:** 30 Saniye'de tek tarafa basan oyuncu bugün hiç kazanamazken adaylarda Acemi ve Orta bota 1–2 maç alıyor (puan = en yüksek hız ÷ 20 + yükseklik ÷ 3; tek taraf hep ipi sonuna sarıp bırakır, yani TAM yapar: yüksekliği 90 → 188 / 143 m). Sudan Kaç'ta spam daha yükseğe çıkıyor ama yine kaybediyor. Yayında Kapışma'ya alınırsa güç yalnız akışlı TAM'a verilmeli (§7).

### Ekonomi

`tools/ekonomi-olcum.js`: tipik gün ortalama oyuncu ~159 / ~158 / ~159 ateşböceği (akışla ~246 / ~249 / ~250). Değişmiyor.

## 4. His (C) · `game.js`, yalnız `?firlat=…` denemesinde (`FH()`)

Yazı yok; anlar efekt, ses ve titreşimle. Yalnız mini yazı: ek akış "(+2)" (en çok 14 px, `floatText(..., 'mini')`).

| Öğe | Ne yapar | Hareket azaltmada |
|---|---|---|
| **Çömel-geril (squash-stretch)** | bırakışta 0,06 sn dikine basılır, sonra dikine uzar (%26 × güç), yaylanarak oturur (`firlatOlcek`); yalnız gövde | kapalı |
| **İp şaklaması** | bırakılan ip 0,18 sn sönen bir dalga çizer (`firlatIpDalga`) | açık (çizim) |
| **Halka titremesi** | ayrılınan halkada 0,3 sn sönen titreşen halka (renk yola göre) | titreme yok, ışık var |
| **Hız çizgileri** | Çıra'nın arkasında altın (hız halkasında mavi) hız izi 0,5 sn (`hizIz`, `hizIzRenk`) | kapalı |
| **Kamera itmesi** | kamera bir an yukarı öne bakar (22 px × güç, yaylı söner; `kamItis`); yakınlaşma yok | kapalı |
| **Yükselen "vın"** | WebAudio: 196 → 784 Hz sinüs + 392 → 1568 Hz üçgen (güçle yükselir); TAM'da eski itiş hışırtısının yerine | açık |
| **Titreşim** | "çömel-fırla" iki vuruş [6, 20, 22] ms; art arda 3. TAM [8, 22, 30]; TAM'ın eski titreşiminin yerine | kapalı |
| **Ayak altı kıvılcım** | ayaktan aşağı saçılan 6 kıvılcım (itiş) | açık |
| **Tepe süzülmesi** | ipsiz tepe noktasında: gövde hafifçe yayılır (0,35 sn), 5 yavaş süzülen kıvılcım, ince tını (1568 Hz), ince dalga. Yalnız görüntü, fizik aynı. Yeni ipe tutunulursa çıkmaz | yayılma ve kıvılcım kapalı, tını + dalga açık |
| **Ek akış** | ek akışlı tutunmada altın dalga + ek tını + mini "(+n)" | açık |

Bağlı yollar: TAM (k 1; seri 1,3), hız halkası (0,8, mavi), çark (0,8, turkuaz), makara altın parça (0,8). Aynı bırakışta ikisi olursa güçlüsü kalır. Hareket azaltma: yalnız `prefers-reduced-motion` (oyunda ayrı ayar yok).

Görüntüler `docs/firlatma/` (başsız Chrome, 1. bölüm, TAM bırakış anında oyun durdurulup kare kare): `once-yakin.jpg` (bugün), `his-yakin.jpg` (`?firlat=his`, aynı an), `aday2-yakin.jpg` (`?firlat=2`); `once-serit.jpg` / `aday2-serit.jpg` (TAM sonrası art arda kareler).

## 5. Deneme (D)

- `?firlat=his|1|2` oturum boyunca kalır (`sessionStorage` `hoook.firlat`, `?su=` gibi); `?firlat=0` kapatır.
- Yalnız **Hikâye** ve **bot maçları** (Kapışma Sıradan ve Ranked bot; `KAP.Mac` → `firlat`, iki taraf aynı aday: adil). Canlı, oda, Günlük, Haftalık bugünkü gibi.
- İşaret: Hikâye üst panelinde ve Kapışma başlığında küçük "deneme: fırlatma 1" (İngilizce "test: launch 1").
- Ölçüme gitmez: Hikâye `istatistik`/`olay` (bölüm bitişi, ilk geçiş, sk_gecti), Kapışma ölçümü atlanır.
- Akış hedefi denemede çarpılır (bölüm başında `def.flow`); sonuç kartı ve üst panel yeni hedefi gösterir.
- Deterministik: motor yalnız `s.firlat` varsa farklı çalışır; `gen.js` rastgele sayı sırası ve doğrulama benzetimleri aynı (adaysız); canlı protokol değişmedi.

## 6. Yayın riskleri (E; yalnız not, yapılmadı)

1. **Günlük ve Haftalık** yeni günden/haftadan itibaren (`HALKA_GUNLUK` gibi bir tarih anahtarı); eski günlerin tohumu ve puanı aynı kalmalı. Eski hayaletler (`hayalet.js`) bugünkü fizikle kaydedildi: yeni fizikte yeniden oynatılırsa sapar; hayaletler kayıtlı konumdan oynatılıyorsa sorun yok, girdi tekrarıysa eski gün kuralı gerekir. Eski skorlar yeni fizikle karşılaştırılamaz (Günlük spam +%7–11).
2. **Kapışma:** 30 Saniye'de tek taraf oyuncu adaylarda bota maç alıyor (§3 Kapışma); güç Kapışma'ya ancak akışlı TAM şartıyla. **Canlı:** iki istemci aynı fiziği kullanmalı: protokol sürümü kapısı (Worker protokol 3) ya da eşleşmede sürüm eşitliği; oda ve canlıda karışık sürüm olmamalı. Bot maçı süreleri ve rank kademeleri yeniden ölçülmeli.
3. **Hikâye:** par ve akış hedefleri `AKIS_UZAT` × aday çarpanıyla yeniden hesaplanır; alınmış Akış madalyaları kalır (geri alınmaz). Par atış sayısı değişmez (ölçümde atış ≤ par aynı).
4. **Bot modelleri** (`kapisma.js` `BOT`, `tools/*`): TAM oranları ve süreler yeni fizikle yeniden ayarlanmalı; 16. bölüm "Kutu ve Kapak" için `hikaye-denge` akış modeli kutuyu yeniden çekmeli.
5. **Öğretim metinleri:** 13. "TAM" bölümü ve akış tanıtımı ("akışla tırmanınca sayı artar") yeni kuralı anlatmalı (TAM'dan sonra +2); İngilizce sözlük.
6. **Görev ve başarım eşikleri** (`gorevler.js` akış 6/10/16, 10/30/80; Kapışma akış eşikleri): aday 2'de akış sayıları 2–2,5 kat (Günlük usta x42 → x107); eşikler ya ölçeklenmeli ya görev akışı çarpana bölünmeli (denemede bölünüyor).
7. **Ateşböceği yerleşimi** (`FF_YER`, v0.99.70) bugünkü yaylara göre: aday 1'de 58 ve 79, aday 2'de 52'de usta tek koşuda ateşböceğini kaçırıyor (fırlatma yolu ve halka ateşböcekleri üstünden uçuyor).

## 7. Öneri

1. **His (C) her durumda kalsın** (`?firlat=his`): fizik, akış, ölçüm değişmeden "zıplama"yı verir. Telefonda onaylanırsa yayına parametresiz alınabilir (yalnız görüntü/ses/titreşim; regresyon etkilenmez).
2. **Güç + akış için aday 2 öne çıkıyor** ölçümde: tepe +%36 (gözle görülür "fırlatma"), geri %4,2 (artmıyor), spam Akış madalyası %8 → %3, Sonsuz sıralı spam +%17 (aday 1'de +%70), ff-yol usta %98. Bedeli: akış sayıları büyüyor (Günlük usta x42 → x107) ve hedef ×1,7 TAM'sız akışı zorlaştırıyor (dikkatli II Kule %67 → %65).
3. **İki adayın ortak eksiği:** güç her TAM'a veriliyor; tek tarafa basan ve spam yapan oyuncu da ipi sonuna sarıp TAM yapıyor (spam kancalarının %11'i, tek taraf hep). 30 Saniye'de tek taraf bota maç alıyor, Sonsuz/Günlük'te spam biraz yükseliyor. Aşama 2'de güç (`guc`, `kaldir`) yalnız **akışlı TAM**'a (asılı < 0,25 sn, ek akışın şartı) verilip yeniden ölçülmeli; his ve akış bundan etkilenmez.
4. **Aday 1** Törehan'ın "biraz" isteğine daha yakın (tepe +%17, akış hedefi ×1,3, akış sayıları ılımlı), ama `geri.js` %4,4 → %4,7 (kural: artmamalı) ve Sonsuz sıralı spam 1161 → 1971 m: yayına alınacaksa bu iki ölçü düzeltilmeli (ör. `kaldir` yalnız akışlı bırakışta).
5. Telefonda §91 sırası: 0 → his → 1 → 2. Karar his / güç / akış ayrı ayrı verilebilir; karışık seçim (ör. aday 2 gücü + aday 1 akışı) bir sonraki aşamada ölçülerek kurulur.

## 8. Açık sorular ve bilinen eksikler

- Hangi güç: 1 mi 2 mi, yoksa ikisinin arası? Akış: "TAM'dan sonra +2" (1) mi "her ustalık fırlatması +1" (2) mi?
- Yay ve kanat bitişi aynı his diline girsin mi (tepe süzülmesi)?
- Denemede alınan madalyalar ve ilerleme normal kaydedilir (yalnız ölçüm gitmez); güçlü adayla alınan Kusursuz/Akış madalyası kalır.
- Ranked bot maçında da deneme açık (iki taraf aynı kural, `?su=` gibi); rank puanı normal işler.
- Çömel-geril yalnız gövdede; göz ve yüz ölçeklenmez (çizim katmanı ayrı).
- Tepe süzülmesi yalnız ipsiz tepede; hemen yeni ipe tutunulursa çıkmaz (bilerek).
- Bölüm sayfası (harita) akış hedefini çarpansız gösterir; oyunda ve sonuç kartında çarpanlı.
- Modeller TAM oranını abartabilir (usta %90); gerçek oyuncu verisi yok. `kisa-denge` akış modeli 16. bölümde kutuyu yeniden çekmiyor (§3).
- Başsız Chrome'da ilk açılışta dil ekranı bazen geçilmedi; görüntüler ikinci açılıştan.
