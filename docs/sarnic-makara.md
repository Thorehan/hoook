# Sarnıç · Paket 1 Aşama 1 (ikinci deneme): makara halkası (v0.99.46, ayar v0.99.47)

Fable görevi 06/12/2026. Törehan yüzen halkayı beğenmedi (bkz. `docs/sarnic-yuzen-halka.md`). Onun sözleri: "neden suyun gelmesini bekleyelim? … basılı tutmak anlık olarak hızlı bir şekilde yukarı götürür ve doğru zamanda bırakmak seni hızlandırır".

Bu aşamada yalnız 4 deneme bölümü var. Menüye bağlı değiller, adresle açılırlar:

**https://thorehan.github.io/hoook/?deneme=tasiyici** (belli bir deneme için `&d=2` … `&d=4`)

Yüzen halka denemesi (`?deneme=yuzen`) kodda kalıyor ama paket dışı; sarkıt gibi rafta duruyor. Paket büyüklüğü (40 bölüm, 167–206), Aşama 2 süreci ve sıra değişmedi: bu deneme, sonra Törehan onayı, sonra Aşama 2, sonra Görev 4, sonra Görev 5b.

## 0 · v0.99.47 ayarı (Törehan onayı 06/12: "doğru zamanda bırakmak ödüllendirilsin … doğru zamanda basmak daha zorlaşsın")

Fable kararı: taşıma hızı aynı (640 < REEL 760), pencere daralır, ödül büyür. Aşağıdaki §1–§7 v0.99.46 içindir; değişen sayılar burada.

| | v0.99.46 | v0.99.47 |
|---|---|---|
| Doğru an penceresi `MAKARA_PENCERE` | 120 birim (~0,19 sn) | **70 birim (~0,11 sn)** |
| M1 (öğret) penceresi | 120 | **110 birim (~0,17 sn)**, halkanın kendi payı: `[x, alt, 'makara', üst, 110]` |
| İtiş `MAKARA_ITIS` | 420 | **520** |
| Fırlayışta yerçekimi `MAKARA_KALDIR` | 1 | **0,75** (yalnız doğru bırakıştan sonra, yükseliş sürdükçe; yeni ipte ya da tepe noktasında biter) |
| Doğru bırakışta yükselme | ~17–18 m | **~27,6 m** |
| Doğru bırakışta en yüksek hız | 51–52 m/sn | **56,5 m/sn** (TAM + alev 57; hız tavanı 57,5) |

### Neden itiş tek başına yetmedi

- Motorun hız tavanı `CFG.MAXV` 1150 birim/sn (57,5 m/sn) bütün oyuna ortak (Kapışma 30 Saniye hariç: `def.maxV` 2600).
- İtiş 560 olunca çıkış hızı 1181'e varıp tavana takılıyor; yükselme ~21 m'de kalıyor, en yüksek hız 57'ye çıkıyor (TAM + alev ile eşit).
- 26–30 m için ya tavanı aşmak (her şeyi etkiler, TAM + alev'i ezer) ya da yükselişi uzatmak gerekiyordu. İkincisi seçildi: itiş 520 (tavanın altında), doğru bırakıştan sonraki yükselişte yerçekimi %75.
- Sonuç: daha yükseğe fırlar, en yüksek hız TAM + alev'i geçmez. Hız tavanı ve TAM, alev, hız halkası değişmedi.

| İtiş / yerçekimi | Çıkış hızı | Yükselme | En yüksek hız |
|---|---|---|---|
| 420 / 1 (v0.99.46) | 1041 | 17,3 m | 51,4 m/sn |
| 520 / 1 | 1141 | 20,8 m | 56,4 m/sn |
| 560 / 1 | 1181 → tavan | ~21 m | 57,0 m/sn |
| 520 / 0,8 | 1141 | 25,9 m | 56,5 m/sn |
| **520 / 0,75** | **1141** | **27,6 m** | **56,5 m/sn** |
| 560 / 0,75 | 1181 → tavan | 28,0 m | 57,0 m/sn |

### Ortak ustalık tavanı ve 30 Saniye

- Ustalık payı (`USTALIK_MAX` 0,5) değişmedi: doğru bırakış yine bir halka ustalığı sayılır, itişin büyüklüğü paya girmez.
- Normal hız tavanında makara + alev birleşince de 57 m/sn (tavan); TAM + alev'i geçmez.
- **30 Saniye'de (tavan 2600) birleşim TAM + alev'i geçer.** Doğru bırakışta alev itişi de eklenir (taşınırken asılı kalma sayılmadığı için akış sürer):

| 30 Saniye | alev yok | alev 1 | alev 2 | alev 3 |
|---|---|---|---|---|
| makara 420 (v0.99.46) | 51,5 | 59 | 64 | 69 m/sn |
| makara 520 (v0.99.47) | 56,5 | 64 | 69 | **74 m/sn** |

  Bu v0.99.46'da da vardı (69 m/sn), itiş büyüyünce 5 m/sn arttı. Kapışma'da bugün makara yok. Makara 30 Saniye'ye girerse öneri: makara itişi ile alev itişi toplanmasın, büyük olan alınsın (Aşama 2 mod önerisinde).

### Ön işaret (yazı yok)

- Taşınan halka altın parçaya son 110 birimde (~0,17 sn) yaklaşırken ray ısınır: halkayla altın parça arası turuncuya döner, altın şerit kızarır, halkanın çevresinde sönük turuncu hale belirir.
- Altın parçaya girince eskisi gibi tam altın parıltı, "tık" sesi ve titreşim. Bırakınca ıslık, kıvılcım, dalga ve titreşim.
- Görüntüler: `docs/sarnic/ekran/makara-yaklas-{360,375,390,430}.jpg`.

### Ölçüm (`node tools/makara-olcum.js 6`)

| Bölüm | geç | doğru an (v0.99.46 → v0.99.47) | erken | akış %5 | spam | tek taraf |
|---|---|---|---|---|---|---|
| M1 | 4,5 sn | 2,2 → **2,0 sn** | 3,8 sn | 1,7 sn | 1/4, 291 sn | geçemez |
| M2 | 6,5 sn | 4,4 → **5,0 sn** | 5,1 sn | 5,0 sn | 4/4, 124 sn | geçemez |
| M3 | 5,0 sn | 3,1 → **2,5 sn** | 5,8 sn | 2,1 sn | 4/4, 8,0 sn | geçemez |
| M4 | 6,8 sn | 6,0 → **4,3 sn** | 7,5 sn | 3,5 sn | 4/4, 7,9 sn | geçemez |

- Hatasız oyuncu hiç yanmaz, hepsini bitirir. Tek taraf hiçbir bölümü geçmez. Spam hiçbir bölümde doğru anı yakalamaz (0).
- Doğru bırakış her bölümde geç kalandan hızlı. M2'de v0.99.46'dan biraz yavaş: model fırlayışın tepesine yakın hedef seçiyor, yükseliş uzayınca bekleme uzuyor. M2'deki üçüncü makarayı yukarı almak spam'i 124 sn'den 38 sn'ye hızlandırdığı için M2 olduğu gibi kaldı.
- Nişan (`MAKARA=1 node tools/nisan.js`): kurala aykırı 0.

### Doğru anı yakalama oranı (insan zamanlaması modeli)

Oyuncu altın parçayı görür ve ortasına denk bırakmaya çalışır; bırakış anı normal dağılımla sapar. **σ ve kayma varsayımdır, ölçülmüş insan verisi değil.** "Tepki" oyuncusu öngörmez, parlamayı görünce bırakır (0,22 ± 0,05 sn). 400 deneme.

| Profil (σ, kayma) | 120 birim (v0.99.46) | **70 birim (M2–M4)** | **110 birim (M1)** |
|---|---|---|---|
| usta (0,03 sn, 0) | %100 | **%93** | %100 |
| dikkatli (0,06 sn, +0,02 geç) | %81 | **%59** | %77 |
| temkinli (0,08 sn, +0,03 geç) | %67 | **%45** | %63 |
| acemi (0,12 sn, +0,05 geç) | %50 | %32 | %45 |
| tepki (öngörmeyen) | %21 | %1 | %12 |
| spam (ölçüm modeli) | 0 | 0 | 0 |

- Hedef: usta yüksek, temkinli %40–60, spam 0. Üçü de tuttu. M1 öğretici daha bağışlayıcı.
- Pencere artık tepkiyle değil öngörüyle yakalanıyor: ön işaret bunun için.

### Regresyon

Yerçekimi payı yalnız doğru makara bırakışından sonra devrede (`s.makaraKalk`); öbür durumda hesap aynı ifade.
v0.99.45 tabanıyla (`taban2`) karşılaştırma: bot, nisan, oyuncu, spam, hata 6, geri 16, hikaye-olcum, sarkit, zincir, Kısa ve İkinci hikaye-denge, kapisma-olcum 6, ekonomi-olcum ve 7 birim testi: **21 çıktının hepsi bayt bayt aynı.**

## 1 · Kurallar

Makara halkası: `[x, ray dibi y, 'makara', ray tepesi y]` (`js/engine.js` → `makaraAdim`). Duvarda dikey bir demir ray var, tepesinde ahşap kirişe bağlı bir makara, rayda da pirinç bir halka.

### Taşıma

- **Ne zaman başlar:** tutunup ip sarılınca (Çıra halkanın altına varınca) halka hemen kalkar. Bekleme yok, su ile ilgisi yok.
- **Hız:** `MAKARA_A` 5000 birim/sn² ile hızlanır, `MAKARA_V` 640 birim/sn'ye (32 m/sn) çıkar. Hızlanma ~0,13 sn sürer.
- **Taşınma süresi:** denemelerdeki 380–550 birimlik raylarda 0,5–0,9 sn.
- **Rayın tepesi:** `MAKARA_FREN` 6000 ile yumuşakça durur (fren payı ~34 birim). Tutmaya devam eden tepede asılı kalır.
- **Bırakınca:** halka `MAKARA_DON` 260 birim/sn ile rayın dibine döner. Dönerken yeniden tutulabilir, tutulduğu yerden yine taşır.

"Basılı tutmak" = tutunmuş kalmak. Oyunda parmak kalkınca ip zaten bırakılıyor, yani Törehan'ın tarifi bugünkü dokunuşun ta kendisi. Yeni bir kontrol eklenmedi.

### Doğru an

- **Okunuşu:** rayın tepeye yakın kısmında, frenden hemen önce `MAKARA_PENCERE` 120 birimlik (~0,19 sn) **altın bir parça** var. Yazı yok.
  - Halka bu parçaya girince altın parlar, kısa bir "tık" sesi ve hafif titreşim gelir.
  - Burada bırakınca yükselen ıslık, altın kıvılcım, iki dalga ve titreşim.
- **İtiş:** `MAKARA_ITIS` 420, halkanın o anki hızıyla orantılı.
  - Çıra ~1040 birim/sn (52 m/sn) ile fırlar ve ~360 birim (18 m) yükselir.
  - Kıyas: TAM bırakış 960 birim/sn.
- **Erken bırakan:** yalnız taşınır. Taşıma hızıyla (~620 birim/sn) ~130 birim yükselir, itiş yok.
- **Geç kalan:** halka tepede durur, Çıra asılı kalır. 0,55 sn sonra akış kopar; oradan sıradaki halkaya atılır.

### Diğer kurallarla ilişkisi

| Kural | Makara |
|---|---|
| Uçuş ve ip hızı sabit | Değişmedi (`REEL` 760). Taşıma halkanın işi; taşıma hızı (640) REEL'den düşük. Ek hız yalnız doğru bırakıştan gelir. |
| TAM | Çift sayılmaz: taşınırken ip en kısa, TAM şartı sağlanmaz. Makaraya tutunurken (ip sarılırken) yapılan TAM eskisi gibi. |
| Alevlenme | Taşınırken asılı kalma süresi işlemez, bu yüzden makaradan bırakış akış sayılır. Alevliyse alev itişi de eklenir. |
| Halka ustalığı | Doğru anda bırakış halka ustalığı sayılır (`'makara'`), ortak tavan (USTALIK_MAX) aynı. |
| Hız halkası | Hız halkası durur ve **her** bırakışta aynı itişi (650) verir: zamanlama yok, taşıma yok. Makara taşır ve itiş yalnız doğru anda gelir. Hız halkasının bir türü değil. |
| Nişan | Makara sıradan halka gibi hedef olur. Hareket ederken uçan kanca da yakalar (çark ve sarkaç gibi). `MAKARA=1 node tools/nisan.js`: kurala aykırı 0. |
| Fener, ekran dışı | Hareket her karede bütün halkalar için hesaplanır, ekran dışında da doğru yerdedir. Fenere dönünce bırakılan makara kendiliğinden dibe iner. Makara "son güvenli halka" sayılmaz. |
| Rastgele sayı | Yok. `gen.js`'e dokunulmadı. Motor yalnız `makara` halkası varken değişir (§4). |

### Daha önce reddedilen adaylardan farkı (`docs/istisare-7-ilerleme.md` §6)

- **Kova asansörü** (dinlenme anı diye reddedildi): makara dinlendirmez.
  - Tırmanıştan hızlıdır: 32 m/sn taşır. Akışla tırmanış bu denemelerde ~25–28 m/sn, temkinli ~11 m/sn.
  - Kısa sürer: 0,5–0,9 sn.
  - Sonunda bir karar ister: ne zaman bırakılacak.
- **Ray halkası** (yatay gidip gelir, "çark ve sarkaçla aynı iş" diye reddedildi): makara oyuncuyu taşır ve yalnız dikey çalışır. Ödülü tutunma zamanlaması değil, bırakma zamanıdır.
- **Hız zinciri** ("hız halkası ve alevlenme" diye reddedildi): makara itişi biriktirmez. Tek bir taşıma ve tek bir doğru an var.

### Risk ve ödül (her zaman binmek en iyi değil)

- Makara tek bir tutunuştur. Akış madalyası, ateşböceği halkaları ve kor gibi zincirler halka yolunda kalır.
  - M3'te tırmanan akış: ateşböceği %100, Akış %100.
  - M3'te makaraya binen: ateşböceği %0, Akış %0.
- Geç kalan tepede asılı kalır ve akışı kopar.
- M4'te doğru bırakış feneri atlatır (ölçümde her koşuda): hızlıdır ama kontrol noktası yanmaz.

### Spam ve tek taraf

- **Spam:** basıp ~0,15 sn sonra bırakır, makarada hep erken bırakır, taşınmaz ve itiş almaz.
- **Tek taraf:** makara sonrası sıradaki hedef öbür yanda ya da aynı yanda bir tuzak halka var (M2). Ayrıntı §3.

## 2 · Deneme bölümleri (`js/sarnic.js` → `MAKARA`)

| No | Ad | Amaç | Düzen |
|---|---|---|---|
| M1 | Makara | öğret | Başlangıcın üstünde tek makara (400 birim ray). Üstünde, yalnız doğru anda fırlayanın yolunda iki ateşböceği. Duvarda iki kısa yazı. |
| M2 | Hızlı Yol | hız (tepeye süre) | Üç makara, iki yanda sırayla. Doğru anda bırakan aradaki halkayı atlar, sıradaki makaraya havada tutunur. Geç ya da erken bırakan ara halkadan geçer. Aynı yanda birer tuzak halka var. |
| M3 | Makara mı Halka mı | karar | Solda uzun makara (550 birim, en hızlı, ateşböceği yok). Sağda kor ve üç ateşböceği halkasıyla tırmanış (akış). Üst bölüm ortak. |
| M4 | Sarnıç Yolu | birleştir / sına | Başta makara ya da halkalar, ortada fener. Fenerden sonra ikinci makara, rayında iki ateşböceği. Doğru anda bırakan feneri ve kor halkayı atlar (ölçümde hep). Yanda tuzak halka, üstte ateşböceği ve hız halkası. |

- Açılıştan sonra M1 kendiliğinden başlar.
- İlk makara görülünce oyunu durduran "Makara halkası" tanıtım kartı açılır. Her sayfa açılışında bir kez çıkar, kayda yazılmaz.
- Sonuç kartında madalyalar (kayda yazılmaz), süre, "doğru an a/b" (makaraya biniş sayısında kaç doğru bırakış), en yüksek hız ve **Deneme M(n+1)** / Tekrar / Ana menü düğmeleri var.
- Kayıt, ateşböceği, altın, görev, istatistik ve hayalet etkilenmez.
- Denemede "Alevlendin!" ve "Halka ustalığı!" notları da çıkmaz (onlar kayda yazıyordu).

## 3 · Ölçüm (`node tools/makara-olcum.js 6`)

Modeller `hikaye-denge` ile aynı. Makarada üç bırakış tutumu var:

- **geç:** halka durana dek asılı kalır. Bu, temkinli ve yavaş oyuncunun olağan davranışı.
- **pencere:** altın parçada bırakır. Bu, akış oyuncusunun olağanı.
- **erken:** rayın yarısında bırakır.

Yol seçimi için iki tutum daha var: **binen** makarayı, **tırmanan** halkaları seçer.

Süre ortanca. Hız, sonuç kartındaki en yüksek hız (serbest uçuşta).

| Bölüm | hatasız geç | hatasız **pencere** | erken | akış %5 | yavaş %5 | spam | sağ / sol |
|---|---|---|---|---|---|---|---|
| M1 (59 m) | 4,5 sn | **2,2 sn** | 3,8 sn | 1,7 sn | 10,0 sn | 1/4 geçer, 291 sn | geçemez (%0 / %0) |
| M2 (110 m) | 6,5 sn | **4,4 sn** | 5,1 sn | 3,9 sn | 13,4 sn | 4/4, 124 sn | geçemez (%0 / %34) |
| M3 (73 m) | 5,0 sn | **3,1 sn** | 5,8 sn | 2,1 sn | 10,4 sn | 4/4, 8,0 sn | geçemez (%21 / %74) |
| M4 (104 m) | 6,8 sn | **6,0 sn** | 7,5 sn | 3,6 sn | 13,9 sn | 4/4, 7,9 sn | geçemez (%74 / %55) |

### Görevdeki şartlar

- **Hatasız oyuncu** (temkinli %0, üç bırakış tutumuyla da) hiç yanmıyor, dört bölümü de geçiyor.
- **Tek taraf** hiçbir bölümü geçmiyor.
  - İlk taslakta M2'de sol taraf ve M4'te iki taraf geçiyordu.
  - M2'ye aynı yanda tuzak halkalar kondu. M4 yeniden kuruldu: halka yolu makaradan uzakta, fenerden sonra tuzak halka.
- **Spam** dikkatli oyuncudan yavaş.
  - M1 ve M2'de çok yavaş: 291 ve 124 sn, çoğu koşu süre dolunca biter.
  - M3 ve M4'te temkinliden ~1,2×, akıştan 2,2–3,8× yavaş. Bu, Hikâye'deki oranla aynı düzeyde.
  - Makarada spam hep erken bırakır: `doğru an` 0.
- **Doğru anda bırakışın kazandırdığı süre** (hatasız oyuncu, aynı yol):

| Bölüm | geç → pencere | erken → pencere |
|---|---|---|
| M1 | −2,3 sn (%51) | −1,6 sn |
| M2 | −2,1 sn (%32) | −0,7 sn |
| M3 | −1,9 sn (%38) | −2,7 sn |
| M4 | −0,8 sn (%12) | −1,5 sn |

### En hızlı yol mu? (M3 ve M4, aynı oyuncu iki yolda)

| | binen (makara) | tırmanan (halkalar) |
|---|---|---|
| M3 akış | 2,1 sn, ateşböceği %0, Akış %0 | 2,6 sn, ateşböceği %100, Akış %100 |
| M3 temkinli | 3,1 sn | 6,5 sn |
| M4 akış | 3,6 sn | 9,8 sn (1 fener dönüşü: tuzak halka) |
| M4 temkinli | 6,0 sn | 9,6 sn |

### 30 Saniye (hız modu) ve en yüksek hız

- **Taşınma en yüksek hızı büyütmez.** Taşıma hızı (640) REEL'den (760) düşük.
  - Kapışma'nın `maxVy`'si ipteyken de sayıyor, ama ip çekmesi zaten 760 veriyor.
  - Sonuç kartındaki en yüksek hız yalnız serbest uçuşu sayıyor.
  - Bu yüzden Fable'ın önerisi ("taşıma sayılmasın, yalnız itiş") ek kod gerekmeden sağlanıyor.
- **Ölçülen en yüksek hız:**

| Bırakış | Hız |
|---|---|
| Erken | 29–37 m/sn |
| Doğru an | 51–52 m/sn |
| TAM | 48 m/sn |
| TAM + alev (akış oyuncusu) | 57 m/sn |

- Doğru bırakışın hızından taşıma payını düşmedik. TAM bırakışın hızı da ipin 760'ını içeriyor; düşseydik makara, itişi tam sayılmayan tek ustalık olurdu.
- 30 Saniye'ye makara girerse doğru bırakış TAM'dan biraz hızlıdır, alevle birleşince en hızlı anlardan biri olur.
- Kapışma bölümlerine bu aşamada makara konmadı. Hangi modlara gireceği Aşama 2 kararı.

### Nişan

`MAKARA=1 node tools/nisan.js`: işaret, akış ve hava modlarında kurala aykırı 0.

## 4 · Regresyon (önce / sonra birebir)

Motor yaması yalnız `makara` halkası varken devreye girer. Değişiklikten önce (v0.99.45, 280681f) ve sonra şu araçların çıktıları bayt bayt karşılaştırıldı:

- bot, nisan, oyuncu, spam, `hata 6`, `geri 16`, hikaye-olcum
- sarkit-test, zincir-olcum
- `KISA=1` ve `IKINCI=1 hikaye-denge 2 1 83`
- `kapisma-olcum 6`, ekonomi-olcum
- birim testleri: ekonomi, gorev, hayalet, istatistik, online, gecis, oda

Sonuç: hepsi bayt bayt aynı. `kapisma-olcum` önce de sonra da 1 ile çıkıyor ("otuz" dengesi notu; v0.99.45 öncesinden kalan durum), çıktı birebir aynı. `nisan.js`'in olağan çıktısı da aynı (MAKARA modu yalnız ortam değişkeniyle açılır).

## 5 · Görüntüler (`docs/sarnic/ekran/`)

- `makara-binis-{360,375,390,430}.jpg`: M1, makara taşırken; önde altın parça, tepede makara, üstte doğru bırakışın yolundaki ateşböcekleri.
- `makara-pencere-{360,375,390,430}.jpg`: halka altın parçada, altın parlıyor (bırakma anı).
- `makara-karar-{360,375,390,430}.jpg`: M3 başında seçim. Solda makara, sağda halkalar.
- `makara-kart-{360,375,390,430}.jpg`: tanıtım kartı.
- `makara-sonuc-375.jpg`: deneme sonuç kartı (doğru an 1/1, 51 m/sn).

Görünüş geçici: Maden duvarı, sıradan su rengi. Sarnıç görünüşü Aşama 2'de, onaydan sonra.

## 6 · Ek bulgular

1. **İngilizce sözlük v0.99.45'te bozuktu.** `js/dil/en.js`'te yüzen halka kartındaki "can't" kesme işareti dosyayı derlenemez yapmıştı. Canlıda İngilizce metinler yüklenmiyordu.
   - v0.99.46'da düzeltildi.
   - `tools/kontrol.js` artık `js/dil/` sözlüklerinin sözdizimini de denetliyor; önceden yalnız `js/` ve `tools/` köklerine bakıyordu.
2. **Giriş tamponu tarafı:** kilitliyken (boş atış kilidi) basılan dokunuşun tarafı, hedefin Çıra'ya göre yerinden çıkarılıyor (`engine.js` → `press`: `tx < s.p.x`).
   - Sol yarıya basılınca seçilen hedef Çıra'nın biraz sağındaysa (±40 birimlik tepe payı ya da aşağıdaki hedef), kilit bitince kanca sağa atılabiliyor.
   - Tek taraf modelinin ilk taslaklarda geçmesinin bir nedeni buydu.
   - Eskiden beri böyle, bütün modları etkiliyor; dokunulmadı.
   - Düzeltme (tampon dokunulan yarıyı saklasın) davranışı ve ölçüm çıktılarını değiştirir. Karar Fable'ın.
   - **Karar (Fable 06/12):** düzeltildi, v0.99.50 (Hikâye ve Kapışma hemen, Günlük ve Haftalık 07/12'den). M3 yeni kipte yalnız sol ile geçiliyordu; üst kısmı değişti.

## 7 · Fable'a açık sorular

1. **İtiş büyüklüğü:** `MAKARA_ITIS` 420. Doğru bırakış 52 m/sn verir, TAM'dan biraz fazla.
   - Daha büyük olursa 30 Saniye'de makara baskın olur.
   - Daha küçük olursa "doğru an" hissi zayıflar.
   - Uygun mu?
2. **Pencere uzunluğu:** 120 birim, ~0,19 sn. TAM penceresi ~0,09 sn. Telefonda dar gelirse 150'ye çıkarılabilir.
3. **Geç kalan tepede asılı kalıyor** ve 0,55 sn sonra akış kopuyor. Yeterli ceza mı, yoksa halka tepede birkaç saniye sonra kendiliğinden mi bırakmalı (kor gibi)?
4. **M4'te doğru bırakış feneri atlatabiliyor:** hız ve kontrol noktası arasında bir risk. Sarnıç'ta bu bir kural mı olsun, yoksa fener hep makaradan sonra mı?
5. **Ad:** TR "Makara halkası", EN "Pulley ring" (Sarnıç'ın kuyu makarası). Alternatifler "Zincirli kova" ("Chain bucket") ya da "Çıkrık" ("Windlass").
