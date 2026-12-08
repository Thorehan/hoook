# Görsel dil dökümü (envanter)

Tarih: 08/12/2026. Kapsam: bugünkü kodun görsel dili. Hiçbir şey değiştirilmedi; yalnız okundu ve sayıldı.
Amaç: Törehan'ın "ikonlar emoji gibi, özgün değil; içerik, ikon, düğme, arayüz tutarlı olsun" notuna zemin. Sonraki adım 3 görsel yön varyasyonu.
İşaret: ⚠ = tutarsızlık ya da sorun.

## 0 · Özet

### Sayılar

| Ne | Sayı | Not |
|---|---|---|
| `js/ikon.js` SVG ikon adı | 44 (+ rank rozeti şablonu) | 13 genel, 10 oyun içi, 21 öğretici `og-*`; rank rozeti 7 kademe |
| `ikon.js` dışı SVG tanımı (adet) | 78 | `index.html` 19, `game.js` 41, `screens.js` 18 (arkadas.js 1 ayrıca) |
| Öğretici kart çizimi (INTRO, 64×64) | 25 | `game.js:4113-4162` |
| Gerçek emoji (renkli Unicode resim) | 0 | JS, HTML, CSS içinde yok; yalnız yorumda ★ ☆ ✓ ▶ ⏱ 🔒 geçer (`ikon.js:1`) |
| Yazı simgesi (metin glifi) | 9 çeşit | `›` `‹` `−` `×` `÷` `→` `·` `+` `©` (bkz. §1.4) |
| Ayrı ikon üretim yolu | 6 | ikon.js, satır içi SVG, `game.js` mini `IK`, CSS çizim (`.ikon-ates`, `.kutu-cizim`), canvas (dünya, ürün resmi) |
| Üst üste binen tasarım dili katmanı | 3 | v0.2x taş (`kuyu.css`), v0.75 çizgi film (`--a-*`), v0.82 Askıda Menü (`--s-*`) |
| Tutarsızlık (⚠) | 27 | §5 |

Önemli bulgu: "emoji gibi" izlenimi gerçek emojiden gelmiyor; kodda emoji yok. İzlenim, 24×24 düz dolgulu, kalın koyu konturlu "çıkartma" sembollerden (tik, yıldız, kilit, saat, hediye, dişli, ev, video, oynat) geliyor. Bunlar standart sistem ikonu silütleri; oyuna özgü bir şekil dili yok.

### En görünür 10 sorun

| # | Sorun | Nerede |
|---|---|---|
| 1 | ⚠ Ateşböceği 5 ayrı çizim: ikon.js kanatlı böcek, `.ikon-ates` CSS sarı daire, canvas parlak nokta, zincir altın halka, `og-` ikonları içinde başka | `ikon.js:25`, `ekranlar.css:171-173`, `game.js:1846-1870` |
| 2 | ⚠ Para birimi ateşböceği (üst hap, Market, kutu, ödül; 12+ yer) düz sarı nokta; ikon.js'teki böcek yalnız HUD ve sonuç madalyasında. Marka ikonu iki yüzlü | `index.html:157`, `ekranlar.css:173` |
| 3 | ⚠ Genel ikonlar standart sembol: tik, kilit, saat, ev, dişli, oynat, duraklat, video, hediye, yıldız | `ikon.js:9-22` |
| 4 | ⚠ Aynı ikon farklı anlam: `metre` oku hem yükseklik hem Yarış modu hem Yarışma hem "az kanca" görevi; `kanca` hem Kusursuz hem "rekorun" hem "TAM" görevi | `screens.js:114,599`, `game.js:995,3174` |
| 5 | ⚠ İki ayrı mini ikon takımı: sonuç satırında `game.js` `IK` (12 px, kontursuz, `currentColor`), üstte ikon.js `akis`/`hiz`/`metre` (konturlu, renkli) | `game.js:964-970` / `ikon.js:26-33` |
| 6 | ⚠ Yıldız en az 4 çizimde: ikon.js konturlu, `YILDIZ_YOL` kontursuz, rank `yildizY`, `index.html:205` | `ikon.js:9,100`, `game.js:3676`, `index.html:205` |
| 7 | ⚠ 25 öğretici kart çizimi kontursuz (3 satır hariç), 64×64, ince 2-5 px çizgi, saydam dolgu; ikon.js konturlu 24×24. Aynı oyunda iki ayrı dil | `game.js:4113-4162` |
| 8 | ⚠ Yazı iki katmanda: Baloo 2 + kontur yazı (v0.75) ve Lilita One + gölge (v0.82); ekrana göre karışık | `arayuz.css:255`, `kuyu.css:17` |
| 9 | ⚠ İki kontur rengi: `--a-kontur #1a0f2e`, `--s-cizgi #15112a`; sekme ikonları `#1a0f2e`, ikon.js `#15112a` | `arayuz.css:6,252`, `ikon.js:6` |
| 10 | ⚠ Köşe yarıçapı 25 farklı değer, kenar 11, gölge ofseti 6, yazı boyutu 38; v0.82 katmanı v0.75'i `!important` ile eziyor | §3.3, §4 |

---

## 1 · İkonlar ve kaynakları

### 1.1 `js/ikon.js` SVG ikonları (44 ad)

Ortak kural (`ikon.js:1-2,6`): `viewBox 0 0 24 24`, düz dolgu, kontur `#15112a` (çoğu 2.2-2.4 px). `class="d"` taşıyan parça CSS ile boyanır (`arayuz.css:840`). Üretici `KuyuIkon.svg(ad, cls)` (`ikon.js:81`); HTML'de `data-ik="ad"` (`ikon.js:121`).

#### Genel (13)

| Ad | Çizim | Ana renk | Kontur px | Kullanım |
|---|---|---|---|---|
| `yildiz` | 5 köşeli yıldız | #ffe066 | 2.4 | `screens.js:1065,1855,1927`; `game.js:1019,3686,3691,3974,3996`; `index.html:218`; `yildizlar()` `ikon.js:86` |
| `tik` | onay (çift çizgi) | #5fd38d | 6 / 3 | `game.js:3455`; `screens.js:706,827,1276,1285,1436,1508,1732,1808`; `index.html:487` |
| `oynat` | üçgen | #fff | 2.4 | `index.html:90` |
| `video` | ekran + üçgen | #5ec8ff | 2.4 / 1.8 | `game.js:3906,3937`; `screens.js:1002,1287,1442,1505,1551,2371`; `index.html:269,464` |
| `saat` | kronometre | #fff4dc | 2.4-2.6 | `screens.js:1541,1547`; 30 Saniye modu `screens.js:600` |
| `kilit` | asma kilit | #ffd23f | 2.4-2.6 | `screens.js:71,163,616,706,798,821,830,867,1732,1849,1949,2255`; `game.js:996`; `index.html:201` |
| `disli` | çark, el yazımı 10 diş | #fff4dc + mor göbek | 2.2 / 2 | `index.html:87`; aynı yol satır içi `index.html:159` |
| `geri` | `<` oku | yok (yalnız çizgi) | 3.2 | `index.html:98` |
| `duraklat` | iki çubuk | #fff | 2.2 | `index.html:33` |
| `ev` | ev | #fff4dc | 2.3 | `index.html:92` |
| `bastan` | yenile oku | yok | 3 | `index.html:91` |
| `atla` | üçgen + çubuk | #fff | 2.2 / 3 | ⚠ hiçbir yerde kullanılmıyor (ölü ikon) |
| `hediye` | hediye kutusu | #ff7a2f + #ffe066 | 2.3 | `screens.js:539,777`; Açılış hedefi `screens.js:114` |

#### Oyun içi (10)

| Ad | Çizim | Kullanım |
|---|---|---|
| `atesbocegi` | kanatlı böcek, kuyruğu sarı yanar (`ikon.js:25-28`) | HUD `game.js:1040`; sonuç madalyası `game.js:3668`; Açılış hedefi `screens.js:114` |
| `kanca` | halka + kanca (gri-beyaz #e4e9ec, kalın 5.4 kontur) | Kusursuz `game.js:1041,3668`; "rekorun" `game.js:995`; görev `tam` `game.js:3174`; rank kartı `game.js:3612` |
| `akis` | iki halka + hız çizgileri | `game.js:1021,1031,1042,3668,3174` |
| `metre` | yukarı ok (yeşil #7fe58e) | `game.js:1020,1030,3174,3424,3444`; `screens.js:114,599` |
| `hiz` | çift yukarı şerit (mavi #5ec8ff) | `game.js:1032,3432,3435` |
| `yeni` | dört köşeli kıvılcım + nokta | `screens.js:184,1481,1543,1548` |
| `sikke` | altın para | `game.js:3151,3191,3499-3501,3740,3741`; `screens.js:204,464,492,524,538,581,616,620,776`; `index.html:158,563` |
| `su` | aşağı ok + dalga (#5fc3c9) | `game.js:3441`; `screens.js:601` |
| `nisan` | hedef tahtası | `game.js:3174` (görev `bossuz`) |
| `alev` | alev (#ff7a2f) | `game.js:3442` (rakip yanıyor); `og-alev` aynı çizim |

#### Öğretici bölüm işaretleri `og-*` (21)

`screens.js:172-173` (`OGR`: bölüm no → ikon), çizim `screens.js:184`. Halkalar `hlk()` (4.8 koyu + 2.4 renk çift çizgi, `ikon.js:45`), çizgiler `cz()` (`ikon.js:46`).

| Bölüm | İkon | Bölüm | İkon | Bölüm | İkon |
|---|---|---|---|---|---|
| 1 | `og-halka` | 22 | `og-yay` | 49 | `og-zincir` |
| 4 | `og-savrul` | 25 | `og-ruzgar` | 50 | `og-cark` |
| 7 | `og-panel` | 28 | `og-sarkac` | 53 | `og-kalkan` |
| 10 | `og-hiz` | 31 | `og-alev` | 54 | `og-fener` |
| 13 | `og-tam` | 37 | `og-gecit` | 55 | `og-kanat` |
| 16 | `og-kutu` | 41 | `og-firlat` | 69 | `og-akinti` |
| 19 | `og-su` | 45 | `og-izleyen` | | |
| 20 | `og-kor` | | | | |

Açılış rozeti: `ACL_IK = { market: atesbocegi, gorev: tik, yarisma: metre, kutu: hediye }` (`screens.js:114`).

#### Rank rozeti (`KuyuIkon.rozet`, `ikon.js:84-120`)

| k | Kademe | Renk a / b | Amblem |
|---|---|---|---|
| 0 | Bronze | #c8743a / #efa772 | 1 şerit |
| 1 | Silver | #9fb3c8 / #e2ebf4 | 2 şerit |
| 2 | Gold | #f2b928 / #ffe58a | 3 şerit |
| 3 | Platinum | #35c2b3 / #a8f2e8 | beyaz yıldız |
| 4 | Diamond | #4c86ff / #b3d0ff | mücevher |
| 5 | Master | #9558ee / #d6bcff | defne + mücevher |
| 6 | Challenger | #e0473c / #ffb3a8 | altın yıldız + taç |

Şekil: asılı köşeli kalkan, `viewBox 0 -5 32 41`, kontur 2.4, 2.2 birim kaymış koyu gölge. Boyut `.rk-rozet` 32×41, `.mini` 18×23, `.buyuk` 92×118 (`arayuz.css:1773-1775`). Kullanım `game.js:3609,3622,3641`.

### 1.2 Satır içi SVG'ler (ikon.js dışında)

#### Alt sekme çubuğu (5 sekme, `index.html:431-435`)

24×24, kontur `#1a0f2e` 2 px (ikon.js: `#15112a`, 2.2-2.4 px). Boyut 28×28, OYNA 32×32 (`arayuz.css:101,106`; v0.82 ezmesi 26 px `arayuz.css:342`).

| Sekme | Çizim | Renkler |
|---|---|---|
| Market | tezgah + tente | #ff7a2f, #fff4dc, #ff6fa8 |
| Koleksiyon | pelerin/tişört silüti + yıldız | #5ec8ff, #ffe066 |
| OYNA | oynat üçgeni | #fff (kutu turuncu) |
| Yarışma | kupa + kaide | #ffd23f, #a2693a |
| Profil | omuzlu kişi + yüz | #5fd38d, #fff4dc |

⚠ OYNA sekmesi üçgeni (`index.html:433`) ikon.js `oynat` ile (`ikon.js:11`) aynı kavram, ayrı yol, farklı kontur.

#### Ana ekran

| Yer | Ne | file:line |
|---|---|---|
| Üst hap, ateşböceği | CSS `.ikon-ates` daire | `index.html:157` |
| Üst hap, altın | ikon.js `sikke` kopyası, satır içi | `index.html:158` |
| Ayarlar | `disli` yolunun kopyası | `index.html:159` |
| Günlük etiketi | takvim + tik (#1a93b8) | `index.html:164` |
| Haftalık etiketi | kupa #ffd23f; ⚠ Yarışma sekmesi kupasından ayrı çizim | `index.html:165` |
| Görevler, Sıralama etiketleri | satır içi | `index.html:164-165` |

#### Diğer satır içi SVG'ler

| Yer | Ne | file:line |
|---|---|---|
| Öğretici el (adım adım) | krem parmak, kalın kontur | `index.html:39` |
| Sıralama yenile | döngü oku, kontur 3 | `index.html:178` |
| Harita "yukarı" | `^` oku, kontur 3.4 | `index.html:199` |
| Bölüm sayacı yıldızı | kontursuz tek yol | `index.html:205` |
| Pass geri | `<` oku, kontur 3.4 | `index.html:254` |
| Profil ad düzenle | kalem, #ffe066, kontur 2.2 | `index.html:323` |
| Ses aç/kapa | hoparlör, `currentColor`, 20×20 | `game.js:374-375` |
| HUD / sonuç mini glifleri `IK` (tam, atis, akis, hiz, metre) | 12×12, `currentColor`, çizgi 1.6-1.7, kontursuz | `game.js:964-970` |
| Kazanım ikonları (görev, başarım) | 16×16, `currentColor` | `game.js:3732-3733` |
| Süre ikonu | 12×12 saat | `game.js:3704` |
| Ağ koptu | wifi, 16×16 | `game.js:3527` |
| Kar tanesi (Pass) | iki kopya | `game.js:324`, `screens.js:756` |
| Pass yayı | halka ilerleme | `screens.js:759` |
| Rank atlama çarkı | 64×64 | `game.js:3658` |
| Devam sayacı | daire sayaç | `game.js:3905` |
| Taç (arkadaş odası) | 20×20 | `arkadas.js:148` |
| Su, Kuyu, Değiş ikonları | 24×24 konturlu | `screens.js:109-111` |
| Lig rozeti, gün takvimi | kalkan ve takvim (CSS ile boyanır) | `screens.js:1055,1063` |
| Profil rozeti | `currentColor` | `screens.js:1270` |
| Market tür rozetleri `TUR_IK` | karakter, gövde, baş, yüz, atkı, kanca, ip, iz, alev: kontursuz düz dolgu | `screens.js:1484-1495` |
| Harita işaretleri `HR_IK` | fener, taç, dolu taç, güneş, kâğıt | `screens.js:1880-1887` |
| Harita ip / atış çizgisi | `hr-ipler`, `hr-atis` | `screens.js:1942,1966` |
| Sıralama kancası | 40×64, kontur 9 | `screens.js:1022` |

### 1.3 Öğretici kart çizimleri (INTRO, `game.js:4113-4162`)

25 kart, her biri `viewBox 0 0 64 64`, başlık `t`, metin `m`. Çizgi 2-5 px. `#15112a` kontur yalnız 3 satırda (`game.js:4156,4160` dahil). ⚠ Geri kalanı kontursuz, saydam dolgulu (`opacity .15-.18`), kesikli çizgili: ikon.js'ten ayrı bir stil.

| Anahtar | Başlık | Satır | | Anahtar | Başlık | Satır |
|---|---|---|---|---|---|---|
| `ff` | Ateşböceği halkası | 4113 | | `zincir` | Ateşböceği zinciri | 4133 |
| `hiz` | Hız halkası | 4115 | | `firlat` | Fırlatma yolu | 4135 |
| `ahsap` | Ahşap | 4117 | | `sarkac` | Sarkaç halka | 4137 |
| `kutu` | Kutu ve düğme | 4119 | | `gecit` | Geçit | 4139 |
| `su` | Su | 4121 | | `yay` | Yay halkası | 4141 |
| `bolgeSu` | Su artık seni izliyor | 4123 | | `kapi` | Rüzgâr şeridi | 4143 |
| `akis` | Akış! (içinde `<text>`) | 4125 | | `bosBirak` | Boş yan ipi bırakır | 4145 |
| `guc_kalkan` | Kalkan | 4127 | | `kurtarma` | Kurtarma kancası | 4147 |
| `guc_fener` | Fener | 4129 | | `akinti` | Akıntı sütunu | 4149 |
| `guc_kanat` | Kanat | 4131 | | `cark` | Döner çark | 4151 |
| | | | | `kor` | Kor halka | 4153 |
| | | | | `sarkit` | Sarkıt | 4155 |
| | | | | `yuzen` | Yüzen halka | 4157 |
| | | | | `makara` | Makara halkası | 4159 |
| | | | | `kayma` | El yorulur | 4161 |

⚠ Aynı nesne üç yerde ayrı çizilir: kart (INTRO), öğretici bölüm ikonu (`og-*`) ve oyun içi canvas. Örnek Fener: `game.js:4129` / `ikon.js:76` / canvas. Kalkan, Kanat, Kutu, Su, Kor, Yay, Rüzgâr, Sarkaç, Geçit, Zincir, Çark, Akıntı için de böyle. Öğretici bölüm sahneleri ayrıca 240×140 çizimler (`game.js:4516`).

### 1.4 Yazı simgeleri (metin glifi) ve emoji

Gerçek emoji yok. Denetim: U+2190-27BF, U+2B00-2BFF, U+1F000+ aralıkları; `js/`, `index.html`, `css/`, `sw.js`.

| Glif | Ne | file:line |
|---|---|---|
| `›` | "git" oku | `arayuz.css:1078` (`.ay-git::after`), `screens.js:710,799,919,1090`, `index.html:550-552,584`, `game.js:3761,3850,3884,4080` |
| `‹` | "‹ Geri" metin düğmesi | `index.html:527,536,544` |
| `×` | çarpan | `game.js:3834,4030,4031`; `index.html:410` |
| `−` | eksi altın, puan formülü | `game.js:3501,3607,4030` |
| `÷` | 30 Saniye kural metni | `game.js:3030` |
| `→` | "{a} + {a} → Kazanan" | `game.js:3151`, `dil/en.js:1297` |
| `·` | ayraç, hemen her yerde | tüm metinler |
| `+` | para ekle kutusu, ödüller | `index.html:157`, `arayuz.css:54` |
| `©` | imza | `index.html:148` |

⚠ `›` `‹` fontun glifine bağlı (Lilita One / Figtree); ikon.js `geri` (çizili `<`) ile aynı iş iki yoldan yapılıyor.

Yorumlarda ★ ☆ ✓ ▶ ⏱ 🔒 (`ikon.js:1`, `game.js:3670,3682`, `screens.js:1804`): v0.90'da SVG ile değiştirilmiş; kodda yalnız yorum olarak kaldı.

### 1.5 HUD ve madalyalar

| Öğe | Yer | İkon | Biçim |
|---|---|---|---|
| Üst panel rozeti `.rozet` | `game.js:985-988`; CSS `arayuz.css:1294-1306` | ikon.js: `atesbocegi`, `kanca`, `akis`, `metre`, `hiz`, `su`, `alev` | 22×22 ikon, `b` Lilita One 16 px, kutu `rgba(21,17,42,.66)`, kenar 2 px, köşe 13 px |
| Hedefe ulaşan | `.rozet.tam` | sarı (#ffe066) dolu kutu, koyu yazı | |
| Kaçtı | `.rozet.kacti` | opaklık .5 | |
| Alev göstergesi | `game.js:974-982` | 5×5 nokta | |
| Üç madalya (sonuç) | `game.js:3668` (`ff`, `perfect`, `flow`) | `atesbocegi`, `kanca`, `akis` | CSS `kuyu.css:90-95`, `arayuz.css:989-991`; ikon 26 px, kapalı hâl opaklık .35 |
| Sonuç istatistik satırı | `game.js:3844-3881,4034-4039` | ⚠ `game.js` mini `IK` | `currentColor`, 12×12 |
| Kazanımlar | `game.js:3738-3745` | `.ikon-ates`, `sikke`, `KAZ_IK` | |
| Sonuç yıldızları | `game.js:3676-3680` | ⚠ `YILDIZ_YOL` kontursuz | |
| Kapışma görev ikonu | `game.js:3174` | `akis`, `kanca`, `nisan`, `metre` | |

Oyun dünyası (canvas, `game.js`): kahraman (`karakter.js`, `kahramanCiz`, kontur `#1a0f2e`), halkalar, ateşböceği (parlak nokta), ip, su. Palet `COL` `game.js:11-16`.

### 1.6 Para birimleri

| Birim | Gösterim | Yer |
|---|---|---|
| Ateşböceği (arayüz) | CSS `.ikon-ates`: radyal daire (#fbffd8, #e8f27c), 14-54 px | `ekranlar.css:171-173`; `index.html:157,261`; `screens.js` 12+ yer |
| Ateşböceği (HUD) | ikon.js `atesbocegi` kanatlı böcek | `game.js:1040,3668` |
| Ateşböceği (dünya) | canvas nokta `#fbffd8` r 2.6 + 16 px degrade | `game.js:1846-1857` |
| Altın | ikon.js `sikke` (#e8961c, #ffd24a) | `index.html:158,563` |
| Pass puanı | metin + kar tanesi | `game.js:324`, `screens.js:756` |

### 1.7 Ekran bazında ikon özeti

| Ekran | İkonlar (kaynak) |
|---|---|
| Ana ekran üst | `.ikon-ates` CSS, `sikke` satır içi, dişli satır içi, avatar canvas |
| Ana ekran yan etiketler | satır içi: takvim, kupa, görev, sıralama; `nokta-say` sayaç |
| Alt sekme | 5 satır içi SVG |
| Market (`ekDolap`) | `.ikon-ates`, `TUR_IK`, `yeni`, `kilit`, `video`, `saat`; kutu `.kutu-cizim` (CSS) |
| Koleksiyon | `kilit` (`kilit-ik`), `tik`, `.etk` yazı rozeti, canvas ürün resmi |
| Günlük giriş / kutu | `.ikon-ates`, `hediye`, `tik` damga, `.kutu-cizim` (`arayuz.css:1345-1350`) |
| Pass | kar tanesi, `.ikon-ates`, `tik`, `kilit`, `hediye` |
| Yarışma / Sıralama | kupa, `yildiz`, lig kalkanı `screens.js:1055`, takvim `1063`, `.ikon-ates` |
| Kapışma | `sikke`, `su`, `alev`, `saat`, `metre`, `kanca`, `nisan`, `akis`, "VS" yazı rozeti, `›` |
| Kapışma sonucu | rank rozeti, `sikke`, `kanca` |
| Harita (Hikâye) | `HR_IK`, `og-*`, `kilit`, `tik`, `yildiz`, `yeni`, `hediye` |
| Duraklat paneli | `duraklat`, `disli`, `oynat`, `bastan`, `ev`, `geri`, hoparlör |
| Ayarlar | `›` (CSS), anahtar düğmeleri |
| Profil | rozet `screens.js:1270`, kalem `index.html:323` |
| Öğretici (oyun içi) | INTRO kartları, `og-*`, adım adım el, asılı etiket |

---

## 2 · Düğme ve kart tipleri

Kaynak: `css/arayuz.css` (2333 satır; v0.75 katmanı 1-245, v0.82 Askıda Menü 248+), `css/kuyu.css` (230), `css/ekranlar.css` (601).

### 2.1 Düğmeler

| Tip | Sınıf | Biçim | Köşe | Kenar | Gölge | Durumlar |
|---|---|---|---|---|---|---|
| Taban (eski) | `button` (`kuyu.css:52-60`) | koyu taş, min 44 px | 10 px | 1 px #3f4d49 | yok | hover açık taş |
| Birincil | `button.ana` (`arayuz.css:32-36`; `kuyu.css:61`) | v0.75 turuncu degrade; v0.82 düz #ff7a2f (`arayuz.css:494`) | 16 px | 3 px koyu, `!important` | `0 4px 0` + iç parlak | hover açık turuncu; `:active` 3-4 px iner; `:disabled` gri (3 ayrı tanım, §5) |
| Dev OYNA | `.oyna-dugme` (`arayuz.css:87-91`; v0.82 `:320`) | turuncu, Lilita One 46 px, alt kenar bombeli | `24 24 50 50 / 24 24 34 34` | 3 px | `0 5px 0` | `:active` 4 px iner; "nefes" animasyonu (parlaklık) |
| Büyük birincil | `button.ana.buyuk.genis` (`kuyu.css:136`; `arayuz.css:882`) | `.pano` içinde min 56 px, 22 px yazı | 16 px | 3 px | `0 4px 0` | küçük ekranda 50 px, 20 px |
| Pano düğmesi | `.pano-dugme`, `.krem`, `.mavi` (`arayuz.css:886-891`) | gece, krem, mavi | 15 px | 3 px | `0 4px 0` | hover açılır, active iner |
| Kart içi düğme | `#oyunEkrani .katman:not(.pano) > .kart button` (`arayuz.css:985`) | gece #1c1838 | 14 px | 3 px | `0 3px 0` | active iner |
| Metin düğmesi | `.metin-btn` (`arayuz.css:240,892`; `ekranlar.css:321`) | çerçevesiz, #b9b2dc, 14-15 px, min 36-44 px | yok | 0 | yok | hover beyaz |
| Para hapı | `.para-hap` (`arayuz.css:51-54`) | koyu #15112a, ikon + sayı + yeşil `+` | 20 px | 3 px | `0 3px 0` | active 3 px iner |
| Ayarlar | `.cark-btn` (`arayuz.css:55`; `:238` 44 px) | gece2, 42-44 px kare | 14 px | 3 px | `0 3px 0` | iner |
| Ad hapı | `button.selam` | gece2, avatar + ad | 20 px | 3 px | `0 3px 0` | iner |
| Yan etiket | `.yan-kart` + `.k-cam/.k-mor/.k-yesil/.k-ates` (`arayuz.css:61-72`; v0.82 `:302`) | 82 px, düz renk (v0.82), iple asılı, çivi `::before` | 15-16 px | 3 px | `0 4px 0` | active 4 px iner; hover parlaklık |
| Alt sekme | `.alt-menu button`, `.am-ik` (`arayuz.css:96-110`; `:325-345`) | 48×42 kutu; seçili: -5 px yükselir, -4° döner, renklenir | 14 px (OYNA 22 px, 64×64) | 3 px | `0 3px 0`, seçili `0 4px 0` | `aria-current` |
| Sekme (Koleksiyon/Market) | `.askida .kol-sekmeler button` (`arayuz.css:435-438`) | gece2; seçili turuncu, -3° | 13 px | 3 px | `0 3px 0` | seçili: yukarı + dönüş |
| Anahtar | `.anahtar`, `.askida .anahtar` (`arayuz.css:244,906`; `kuyu.css:140-142`) | 58×34 | | | | `aria-checked` |
| Video | `#urunVideo` (`arayuz.css:518`) | mavi #5ec8ff | | 3 px | `0 4px 0` | iner |

Basılı durum ortak kuralı: `translateY(3-4px)` + gölge 0-1 px. Yükleniyor: düğmede yok; yalnız Kapışma perdesi ve `.sr-durum` (sallanan kanca, `arayuz.css:674`).

⚠ Düğme ailesi "3 px kontur + sert gölge" ama köşe 13/14/15/16 px, gölge 3/4/5 px karışık.

### 2.2 Kartlar ve paneller

| Tip | Sınıf | Zemin | Köşe | Kenar | Gölge | Süs |
|---|---|---|---|---|---|---|
| Sonuç kartı (eski) | `.kart` (`kuyu.css:80`) | #16201f | 16 px | 1 px #33413d | `0 24px 60px` bulanık | yok |
| Pano / sonuç kartı (yeni) | `.pano > .kart` (`arayuz.css:872-874`) | gece | | 3 px | | iki halat |
| Alt sayfa | `.alt-sayfa .urun-kart` (`arayuz.css:505-520`) | #3a2d86→#241a5c | `24 24 0 0` | 3 px (alt yok) | `0 6px 0` | halat + kanca |
| Ürün kartı | `.m-urun` (`arayuz.css:174`; v0.82 `:441`) | nadirlik degradesi | 16 px | 3 px | `0 4px 0` | çivi, ±1.5-2.5° eğik, şerit rozet |
| Koleksiyon kartı | `.kol-kart` (`arayuz.css:147`; `:441`) | nadirlik | 14-16 px | 2.5-3 px | `0 3-4px 0` | tik, kilit, etiket |
| Haftalık ürün | `.m-haftalik` (`arayuz.css:467`) | nadirlik rengi | 18 px | 3 px | `0 5px 0` | |
| Not | `.askida .not` (`arayuz.css:429-431`) | #fff4dc | 12 px | 3 px | `0 3px 0` | bant `::before` |
| Krem tabela | `.hr-tabela` (`:555`), `.kp-tabela` (`:1702`), `#ekAna .bolum-hap` (`:328`) | #fff4dc | 12-16 px | 3 px | `0 3-5px 0` | iki halat |
| Kapışma modu | `.kap-sec`, `.kap-mod-kart` (`arayuz.css:1652,1664`) | renk | | 3 px | | çivi |
| Sıralama kartı | `.sr-kart` (`arayuz.css:650`) | lig rengi | 18 px | 3 px | | rozet, 12 px çubuk |
| HUD çip / rozet | `.cip`, `.rozet` (`arayuz.css:964,1294`) | yarı saydam koyu | 13 px | 2 px | yok | |
| Kazanım satırı | `.kazanimlar li` (`arayuz.css:1258`) | gece | | 2.5 px | `0 2px 0` | |
| Madalya | `.madalya` (`arayuz.css:989-990`) | gece | 14 px | 2.5 px | `0 3px 0` (kazanılmış) | |
| Sayaç noktası | `.nokta-say` (`arayuz.css:70`; v0.82 `:322`) | #ff3b4e → #ff6fa8 | 10 px | 2 → 3 px | yok | titreme |

Zeminler: sayfa ekranı mor radyal (`arayuz.css:39`); ana ekranda ahşap kiriş (`arayuz.css:259`); sayfalarda tuğla duvar (`arayuz.css:386`); oyun içi kuyu `#0d1416` (`kuyu.css:5`).

---

## 3 · Renk, yazı, ölçü

### 3.1 Yazı

Yükleme: Google Fonts (`index.html:16-18`): Baloo 2 (600, 800), Figtree (400, 600, 800), Lilita One. ⚠ Çevrimdışı ilk açılışta yedek: Trebuchet MS / Segoe UI / sistem.

| Değişken | Aile | Tanım | Kullanım |
|---|---|---|---|
| `--font-oyun` | Baloo 2 | `kuyu.css:17` | v0.75 başlıkları (`-webkit-text-stroke` kontur), `.para-hap b`, eski `.kart h2`, sonuç sayısı; 50 kullanım |
| `--font-afis` | Lilita One | `arayuz.css:255` | v0.82 başlıkları, OYNA, alt sekme, `.rozet b`, `.sr-kart b`; 30 kullanım |
| `--font-metin` | Figtree | `kuyu.css:18` | gövde ve küçük yazı; 23 kullanım |

Boyutlar (CSS, sık olan): 12 px (43), 13 (42), 14 (41), 15 (24), 11 (20), 16 (19), 22 (14), 17 (13), 18 (12), 19 (11), 20 (8), 24 (7), 26 (7). Toplam 38 farklı değer: 7.5 px'ten 92 px'e. Gövde 15 px (`kuyu.css:30`). OYNA 46/40/34 px, sayfa başlığı 30 px, sonuç sayısı 46 px.

⚠ Kontur yazı iki yoldan: Baloo + `-webkit-text-stroke` (v0.75), Lilita + alt `text-shadow` (v0.82). v0.82 katmanı konturu 16 yerde `-webkit-text-stroke: 0` ile kapatıyor.

### 3.2 Renkler

| Değişken | Değer | Yer |
|---|---|---|
| `--a-kontur` | #1a0f2e | `arayuz.css:6` |
| `--a-ates` / `2` / `-acik` | #ff7a2f / #e2531a / #ffa24f | |
| `--a-sari` / `2` | #ffd23f / #e0a800 | |
| `--a-cam` / `2` / `-acik` | #35d0e8 / #1a93b8 / #7ae6f5 | |
| `--a-mor` / `2` / `-acik` | #9b5cff / #6a32d6 / #c19bff | |
| `--a-yesil` / `2` / `-acik` | #4fd16a / #2a9a43 / #7fe58e | |
| `--a-panel` / `2`, `--a-cubuk` | #34297a / #1c1645, #4b3f8c | |
| `--a-zemin1` / `2` | #2a1f5c / #141033 | |
| `--a-soluk` | #c8bfff | |
| `--s-cizgi` | #15112a | `arayuz.css:252` |
| `--s-gece` / `2` | #1c1838 / #2a2350 | |
| `--s-krem`, `--s-ip` | #fff4dc, #efe2c4 | |
| `--s-kor` / `2` | #ff7a2f / #e0521b | |
| `--s-bocek` | #ffe066 | |
| `--s-mavi`, `--s-mor`, `--s-yesil`, `--s-pembe` | #5ec8ff, #9b6bff, #5fd38d, #ff6fa8 | |
| `--s-soluk` | #b9b2dc | |
| `--s-kap` / `2` (Kapışma) | #f0483e / #c42f27 | `arayuz.css:1597` |
| `--s-altin` / `2` | #ffd24a / #e8961c | `arayuz.css:1597` |
| `--s-su` / `2` | #2fb3a6 / #1d7f78 | `arayuz.css:2080` |
| `--marka-bg` | #0f1016 | `ekranlar.css:3` |
| `kuyu.css` | `--kuyu #0d1416`, `--tas #26312f`, `--tas-acik #384541`, `--kenar #3f4d49`, `--ahsap #a2693a`, `--bakir #d08a45`, `--gok #bfe6ee`, `--atesbocegi #e8f27c`, `--kahraman #f26a3a`, `--yazi #e7eee9`, `--soluk #92a49f` | `kuyu.css:4-16` |

Nadirlik (`arayuz.css:129-132`): sıra #8ee59f→#3fae58, nadir #8cc9ff→#2f7fe0, destansı #d3a6ff→#8a3fe6, efsane #ffe08a→#f09a1a. Lig (`arayuz.css:652`): #e59a5c, #d7e0e3, #ffc43d, #7fdcff, #ffe066. Rank: §1.1. Dünya paleti `COL`: `game.js:11-16`.
Sabit kodlanmış renk: CSS'te 291 farklı hex; en sık #ffe066 (19), #2c3936 (18), #ffd36a (16), #cfc8b4 (10), #6d6790 (9).

Benzer ama ayrı renkler (⚠): ateş #ff7a2f (aynı), sarı #ffd23f / #ffe066 / #ffd24a (üç sarı), mor #9b5cff / #9b6bff, yeşil #4fd16a / #5fd38d, camgöbeği #35d0e8 / #5ec8ff.

### 3.3 Ölçü dili (CSS sayımı)

| Özellik | Değerler (sık olandan) |
|---|---|
| Kenar kalınlığı | 3 px (148), 2 (55), 2.5 (33), 1 (33), 4 (5), 3.5 (4), 1.5 (4) ...: 11 değer |
| Köşe yarıçapı | 14 px (52), 12 (47), 16 (35), 999 (19), 13 (16), 18 (15), 10 (14), 20 (12), 6, 8, 7, 3, 2, 22, 9, 4 ...: 25 değer |
| Sert gölge ofseti | 4 px (70), 3 (51), 2 (18), 5 (14), 6 (6), 1 (2) |
| Kontur yazı | 0 (16), 1.2 px (3), 1 px (2), .6, .8, 1.4, 1.5, 3 px |
| SVG kontur | ikon.js 1.1-5.4 (ana 2.2-2.4); sekmeler 2; `IK` mini 1.5-1.7; INTRO 2-5 (kontursuz) |
| Çıkartma kutusu | yan etiket 82 px, sekme 48×42, OYNA 64×64, dişli 42×42 |

---

## 4 · Tasarım dili katmanları

| Katman | Sürüm | Özellik | Dosya |
|---|---|---|---|
| A. Taş kuyu | ilk | koyu taş, 1 px kenar, bulanık gölge | `kuyu.css` |
| B. Parlak çizgi film | v0.75 | degrade düğme, 3 px kontur, Baloo 2 kontur yazı, mor zemin | `arayuz.css:1-245` |
| C. Askıda Menü | v0.82 | düz renk, sert gölge, Lilita One, iple asılı etiket, krem tabela | `arayuz.css:248+` |
| D. Sonradan eklenenler | v0.94-v0.99 | Kapışma, rank, Pass, Sarnıç, makara | `arayuz.css:1597+` |

⚠ C, B'yi `!important` ve daha özel seçicilerle eziyor. Her ekran hâlâ B ve A'dan kalıntı taşıyabilir (ör. `kuyu.css` `.kart`, `button`).

---

## 5 · Tutarsızlıklar (⚠)

### 5.1 Emoji ve emoji gibi görünenler

| # | Tutarsızlık | file:line |
|---|---|---|
| 1 | ⚠ Genel ikonlar (tik, kilit, saat, ev, dişli, oynat, duraklat, video, hediye, yıldız) standart emoji/sistem silütünde; kontur + düz dolgu "çıkartma emoji" izlenimi veriyor | `ikon.js:9-22` |
| 2 | ⚠ `hediye`, `saat`, `kilit`, `video`, `ev` renkleri emoji paletine yakın (sarı kilit, mavi video, turuncu hediye); oyunun renk rolüne bağlı değil | `ikon.js:12-15,19-22` |
| 3 | ⚠ `›` `‹` `×` `−` `÷` `→` metin glifleri font ve platforma göre değişir | §1.4 |
| 4 | ⚠ Yorumda ★ ✓ ▶ ⏱ 🔒 duruyor; emoji yasağı yazılı kural değil | `ikon.js:1` |

### 5.2 Aynı kavram, farklı çizim

| # | Kavram | Çizimler | file:line |
|---|---|---|---|
| 5 | Ateşböceği | ikon.js böcek, `.ikon-ates` daire, canvas nokta, zincir altın halka | `ikon.js:25`; `ekranlar.css:171-173`; `game.js:1846,1859` |
| 6 | Yıldız | ikon.js konturlu, `YILDIZ_YOL` kontursuz, rank `yildizY` (iç yarıçap .45), `index.html:205`, `sr-yildiz` | `ikon.js:9,100`; `game.js:3676`; `index.html:205`; `screens.js:1065` |
| 7 | Kupa | sekmedeki kupa ≠ Haftalık etiketindeki kupa | `index.html:165,434` |
| 8 | Dişli | ikon.js `disli` + `index.html:159` kopyası | `ikon.js:16` |
| 9 | Oynat üçgeni | `oynat` ≠ OYNA sekmesi ≠ `atla` | `ikon.js:11,19`; `index.html:433` |
| 10 | Akış | HUD `akis` (iki halka) ≠ `IK.akis` (dalga) ≠ INTRO `akis` (dalga + yazı) | `ikon.js:27`; `game.js:967,4125` |
| 11 | Hız | `hiz` ≠ `IK.hiz` ≠ `og-hiz` ≠ INTRO `hiz` | `ikon.js:31`; `game.js:968,4115` |
| 12 | Yükseklik | `metre` ≠ `IK.metre` ≠ `og-su` oku | `ikon.js:30`; `game.js:969` |
| 13 | Fener | `og-fener` ≠ INTRO `guc_fener` ≠ `HR_IK.fener` ≠ canvas | `ikon.js:76`; `game.js:4129`; `screens.js:1881` |
| 14 | Taç | `HR_IK.tac` ≠ `arkadas.js` TAC ≠ rank TAC | `screens.js:1883`; `arkadas.js:148`; `ikon.js:107` |
| 15 | Kutu | CSS `.kutu-cizim` ≠ `hediye` ≠ `og-kutu` ≠ INTRO `kutu` | `arayuz.css:1345`; `ikon.js:22,64`; `game.js:4119` |
| 16 | Altın | `sikke` + `index.html:158,563` satır içi kopyalar | `ikon.js:36` |
| 17 | Kar tanesi | iki kopya | `game.js:324`, `screens.js:756` |

### 5.3 Aynı ikon, farklı anlam

| # | İkon | Anlamlar | file:line |
|---|---|---|---|
| 18 | `metre` | yükseklik, Yarış modu, Yarışma kısayolu, "az kanca" görevi | `game.js:1030,3174`; `screens.js:114,599` |
| 19 | `kanca` | Kusursuz madalya, "rekorun" hedefi, "TAM" görevi, rank ödülü | `game.js:995,1041,3174,3612` |
| 20 | `tik` | görev tamam, alındı, seçili ürün, günlük damga | `screens.js:706,827,1276,1285,1436,1732` |
| 21 | `kilit` | kilitli ürün, kilitli lig, kilitli bölüm, Açılış sayısı | `screens.js:71,798,1732`; `game.js:996` |
| 22 | `hiz` | çarpan ve hız | `game.js:1032,3432` |

### 5.4 Stil farkları

| # | Fark | file:line |
|---|---|---|
| 23 | Kontur rengi iki: #1a0f2e ve #15112a | `arayuz.css:6,252` |
| 24 | Kontur kalınlığı: ikon.js 2.2-2.4, sekme 2, `IK` mini kontursuz 1.6-1.7, INTRO kontursuz 2-5 | `ikon.js`; `index.html:431-435`; `game.js:964,4113` |
| 25 | Dolgu türü: ikon.js dolu + kontur; `TUR_IK` kontursuz düz; `IK` ve `KAZ_IK` yalnız çizgi (`currentColor`) | `screens.js:1484`; `game.js:964,3732` |
| 26 | Görünüm: çoğu ikon düz ön görünüm; rank kalkanı gölgeli; `og-kutu` -14° eğik kapak | `ikon.js:61-64,114` |
| 27 | Yazı: Baloo (kontur) ve Lilita (gölge) karışık; ana ekranda Lilita, sonuç sayısında Baloo | `arayuz.css:30,255` |

### 5.5 Diğer gözlemler

- Ürün resimleri (Market, Koleksiyon) canvas ile `kahramanCiz`, `kancaCiz` çağrısıyla üretilir (`screens.js:1702-1712`); UI ikonlarıyla aynı kontur sistemi yok.
- ikon.js renkleri çoğunlukla sabit; yalnız `.d` sınıflı parça CSS ile değişir (`arayuz.css:840`).
- `.ikon-ates` boyutları 14, 15, 16, 18, 20, 22, 26, 32, 54 px (`arayuz.css`, `ekranlar.css`).
- `button.ana:disabled` üç ayrı tanım: gri filtre (`arayuz.css:36`), #6d6790 (`:498`, `:885`), Kapışma ezmesi (`:1988`).
- Ölü ikon: `atla` (`ikon.js:21`).
- İyi yan: ikonların hepsi `aria-hidden`, anlam metinle taşınıyor.
