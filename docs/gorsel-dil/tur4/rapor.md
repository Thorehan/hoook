# Görev 19 B · Aşama 3 taslağı: Market ve Koleksiyon

08/12/2026. Yalnız taslak: `js/`, `css/` ve `index.html` değişmedi, git işlemi yapılmadı. Canlı pano `docs/gorsel-dil/tur4/pano4.html`: kaydırma, sekmeler, ürün sayfası, satın alma, kuşanma, video yer tutucusu ve Çıra → Koleksiyon geçişi çalışıyor. Göreli yollarla yazıldı, Pages'te de açılır (`/hoook/docs/gorsel-dil/tur4/pano4.html`, EN için `?dil=en`).

Veriler gerçek: katalog `js/ekonomi.js` (95 eşya), tarih 08/12/2026'ya sabit. Haftanın ürünü **Taç** (Destansı, 650). Günlük vitrin: **Kömür** (indirimli, 280), **Güneş gözlüğü** (90), **Elmas kanca** (260), **Zümrüt atkı** (160). Kutu ve video merdiveni `KUTU` ve `videoAtesDurum` ile hesaplanıyor.

Çizimler de gerçek. Çıra ve takılar `js/karakter.js` (`KuyuKarakter.ciz`) ile çiziliyor; yeni takılar `tur4/takilar4.js`'ten geliyor. Kor ve kanca çizimi `game.js`'ten canlı okunuyor (`tur3/sahne3.js`).

Pano oyunun kaydına dokunmaz. Her telefonun bellekte kendi kaydı var: 1.240 ateşböceği, ışık 10, 14 eşya. Dil `kuyu.dil` anahtarına yazılmaz, sözlük yerine küçük bir taklit kullanılıyor.

## 1 · Bugünkü işlev envanteri (`screens.js`, `ekonomi.js`)

**Market** (`#ekDolap`, `openDolap`, `renderMarket` 1800):
- Üstte bakiye.
- **Haftanın ürünü**: kart, kalan süre (`haftaKalan`), "yeni" rozeti. Efsane yalnız haftanın ürünüyken satılır (`satista`).
- **Günlük vitrin**: 4 ürün (`vitrin(gun)`), kalan süre, başlıkta "yeni" noktası. İndirimli üründe önce "video %50" şeridi, video izlenince "%50 İNDİRİM" (`vitrinVideo`, `fiyatBugun`).
- **Kutu** kartı (`marketEkstra`, `KUTU`):
  - 3 video, her biri ayrı onaylanır;
  - günde 2 kutu, "bugün a/b";
  - "Kutun hazır, aç!";
  - "Yarın yeni kutu";
  - olasılık yazısı;
  - yinelenen eşya ateşböceğine döner;
  - sonuç `kutuGoster` sayfasında.
- **Video ile ateşböceği** merdiveni: +5 +8 +12 +15 +20, toplanan a/60, bitince "Bugünün videoları tamam".
- **Kategori sekmeleri**: yalnız satılık türler (`satilikTurler`, Çerçeve ve Rozet yok), "yeni" noktası (`sekmeYeniMi`). Sıralama: sende olmayan önce, sonra nadirlik, sonra fiyat. Sezon eşyası Market'te yok.
- **Ürün kartı** (`urunKart`):
  - nadirlik rengi ve köşe taşı (1–3, `TAS`);
  - tür ikonu (`TUR_IK`, yalnız önerilenlerde);
  - "yeni" rozeti;
  - durum (`urunDurum`): KUŞANILDI, SENDE, BÖLGE, ETKİNLİK, IŞIK n, lig adı, HAFTANIN ÜRÜNÜ OLUNCA, fiyat (indirimde üstü çizili eski fiyat, bakiye yetmezse `yetmez`).
- **Ürün sayfası** (`urunAc`):
  - canlı önizleme;
  - nadirlik veya "Bölge ödülü";
  - not: karakterde "Aynı boyut ve hız…", etkinlik, ışık, lig, Efsane kuralı, vitrin indirimi;
  - düğme: AL · fiyat, GİY, KUŞANILDI, Satılmaz, "n eksik";
  - "video ile %50" düğmesi;
  - aşağı çekip kapatma (> 90 px), `urunKapat` 220 ms;
  - satın alınca `kutla` (savrulma ve parçacık);
  - açılınca "yeni" rozetleri silinir (`urunGordu`).
- Alt sekmede Market noktası (`marketNoktaYaz`).
- Altta politika notu.

**Koleksiyon** (`#ekKoleksiyon`, `openKol(tur, id)`, `renderKol` 1992):
- Sayaç `sahip / 84`.
- Bütün `TURLER` sekmeleri.
- Izgara: nadirlik sırası; tik, kilit ve etkinlik/sezon etiketi.
- Önizleme tuvali (`kolBaslat`); Çerçeve ve Rozet için profil önizlemesi (`susOnizle`).
- Bilgi (`kolBilgi`): ad, nadirlik veya bölge, tür.
- Tek düğme: KUŞANILDI, GİY, SEZON, BÖLGE, ETKİNLİK, IŞIK n, LİG, MARKET · fiyat.
- Açıklama satırı `kolAcilis`.
- GİY: `kusan`, ses, toast "… kuşanıldı", `kutla`. MARKET · fiyat Market'i açar, ürün sayfasını açar (`kolGiy`).
- Girişler:
  - alt sekme;
  - ana ekranda Çıra'ya dokunma ve Dolap madalyonu (`screens.js` 1035–1036);
  - pass'ten `openKol`.

## 2 · Öneri

### Market: iki aday, öneri **B**

- **A · dikey liste.** Haftanın ürünü büyük kart. Vitrin dört satır (resim, ad, nadirlik, fiyat sağda). Raflar da satır.
  - Artı: okuması kolay, fiyat hep aynı yerde.
  - Eksi: 390'da bir ekranda 4–5 ürün görünüyor, Çıra küçük.
- **B · iki sütunlu ızgara.** Haftanın ürünü yatay kart. Vitrin ve raflar 2 sütun, büyük resimli kartlar. Kutu ve video yan yana iki kart, olasılık yazısı hemen altta.
  - Artı: ürünün kendisi (Çıra'nın üstünde) büyük görünüyor; 4/8 ızgaraya oturuyor; bugünkü Market'in alışkanlığına yakın.
  - Eksi: ad uzunsa iki satıra iniyor (yerini ayırdık).

**Neden B:** satılan şey görünüş; görünüş büyük çizilince satılır. B, ana ekranın "Çıra sahnede" diliyle aynı ailede: her kartta küçük bir asılı Çıra var. A, durum ekranı ve "hepsi" listesi için ileride yine işe yarar.

**Ortak kurallar:**
- Tek vurgu kor rengi: yalnız AL düğmesi ve seçili sekme çizgisi.
- Fiyat hapı: krem zemin = alınabilir; soluk ve kırmızı sayı = yetmez; kilit = satılmaz.
- Bölüm başlıkları 12/16 etiket. Kartlar `g-kart`, kontur ve taban gölgesi Aşama 1 belirteçleriyle.
- Raf sekmeleri kaydırınca üstte yapışık kalır.

### Koleksiyon: iki aday, öneri **A**

- **A · büyük sahne + yatay şerit.**
  - Çıra ana ekrandaki gibi kancada, ipte, ışık konisi altında asılı. Nefes alıyor, sallanıyor, göz bakışı geziyor.
  - Boy: 390×844'te **r 78**, 360×640'ta **r 52**.
  - Altında tek bilgi satırı, tür sekmeleri ve yatay kaydırılan kart şeridi.
- **B · önizleme kartı + 3 sütun ızgara.**
  - Üstte kart içinde Çıra (r 47 / r 36), solda Çıra, sağda ad ve eylem.
  - Altta bütün tür eşyaları ızgarada.

**Neden A:**
- İstek "Çıra büyük, ipte asılı ve canlı; ana ekrandaki Çıra'nın devamı". Bunu yalnız A karşılıyor; B'de Çıra ana ekrandakinden küçük kalıyor.
- Takıların yeniden çizimi ancak r > 50'de görünüyor.
- B'nin artısı bir bakışta daha çok eşya. Ancak tür başına 4–14 eşya var; şerit bunu iki kaydırmada gösteriyor.

### Bilgi satırı (her zaman bir satır)

| Durum | Satır |
|---|---|
| Kuşanılı | "Kuşanınca oyunda da görünür." ya da "Başlangıç görünümü." (tik) |
| Sende | Kuşan düğmesi; satır "Kuşanınca oyunda da görünür." |
| Market'te | "Market'te 650 ateşböceği." + "Bakiyen yetiyor" ya da "n eksik"; düğme **Market'te · 650** (ürün sayfasını açar) |
| Efsane, haftası değil | Kilit + "Efsane: yalnız haftanın ürünü olduğu hafta satılır."; düğme yok; kartta "HAFTASINDA" |
| Işık | "Işık 14. seviyede açılır" + ilerleme çubuğu (2.400 / 5.400) |
| Lig | "Haftalık Kuyu'da Altın ligine ulaşınca açılır." + **Haftalık** bağlantısı |
| Bölge | "Kristal Mağara sonu ödülü olarak açılır · Market'te satılmaz." |
| Sezon / pass | "Ocak 2027 sezonu · sezon kartı, 6. basamak · Market'te satılmaz." + **Sezona git** |
| Etkinlik | "Sezon 1 ödülü olarak açılır · Market'te satılmaz." |

**Kuşan / Çıkar:**
- Bugün "GİY" var, çıkarma yok.
- Öneri: **KUŞAN**, kuşanılıyken **Çıkar** (o türün başlangıç eşyasına döner; başlangıç eşyasında düğme yok).
- Çıkar yeni bir işlev; `kusan(save, VARSAYILAN[tur])` ile yapılır, kayıt biçimi değişmez.

### Nadirlik: renk + biçim + yazı

| Nadirlik | Biçim | Renk |
|---|---|---|
| Başlangıç | boş halka | çizgi |
| Sıradan | daire | #b7afc9 |
| Nadir | eşkenar dörtgen | #4fb3ff |
| Destansı | altıgen | #b07cff |
| Efsane | yıldız | #ffcf3f |
| Bölge ödülü | bayrak | #9fd67a |

- Rozette biçim + BÜYÜK yazı. Resmin arka planında nadirlik tonu var.
- Bugünkü köşe taşlarının (0–3 nokta) yerini biçim alıyor: sayı saymak yerine biçimi tanımak daha hızlı.
- `durumlar.jpg` son paneli protanopi, döteranopi, tritanopi (Machado 2009 matrisleri) ve griyi gösteriyor. Her nadirlik biçimiyle ayrılıyor.
- Tritanopide Nadir ve Destansı renkleri yaklaşıyor; biçim (dörtgen / altıgen) ayırıyor.

### Satın alma onayı

- **Ürün sayfası onayın kendisi.** Karta dokunmak hiçbir şey almaz.
- Sayfada tek kor vurgu AL · 650 ve altında "Bakiyen 1.240 → 590".
- Ayrı "emin misin?" penceresi eklenmedi: üç dokunuş olurdu, bugünkü akış (kart → sayfa → AL) korunuyor.
- **Yetersiz bakiye:**
  - düğme "140 eksik" (devre dışı);
  - altında "Nereden kazanılır?" kutusu;
  - video merdiveni bitmediyse **Video izle, +n** düğmesi (video sonrası sayfa geri açılır).
- **Başarı:**
  - Çıra sayfada savrulur, ateşböceği parçacıkları yükselir;
  - "Alındı ve kuşanıldı" (bugünkü gibi alınca kuşanılır);
  - **Koleksiyon'da gör** ve Tamam.

### Durumlar

Yükleniyor, boş, hata ve başarı durumları `durumlar.jpg`'de.

**Video:**
- yer tutucu "Yükleniyor…", ardından 3-2-1 ve Tamam;
- hata: "Video şu an yok · İnternet bağlantını kontrol et. İzlediklerin kaybolmaz.";
- vazgeçince ödül verilmez.

**Boş durumlar:**
- "Bugünün vitrini sende. Yarın yenisi gelir.";
- Rozet sekmesinde "Henüz rozetin yok. Çerçeve ve rozetler sezon şeridinden gelir.".

**Kutu:**
- başlangıç, 2/3 video, "Kutun hazır, aç!", "Yarın yeni kutu";
- video merdiveninde başlangıç, ortası ve "Bugünün videoları tamam".

**Vitrin kartı:**
- video öncesi ve sonrası indirim;
- yeni, sende, kuşanıldı, ışık kilidi, "HAFTASI GELİNCE".

### Çıra → Koleksiyon geçişi (panoda oynatılır, `gecis-kareler.jpg`)

**Önerim G2 "Makara", 680 ms, ölçek yok:**

| Zaman | Olay |
|---|---|
| 0–42 % | Ana ekran Çıra'sı ipiyle yukarı sarılır (ekran dışına) |
| 0–45 % | Ana ekran arayüzü solar ve kayar: üst satır yukarı, madalyonlar yanlara, OYNA aşağı |
| 42–87 % | Koleksiyon başlığı, bilgi satırı, sekmeler ve şerit 24 px aşağıdan kayarak gelir |
| 45–100 % | Koleksiyon Çıra'sı ipte iner, yaylı duruş ve sönümlü salınımla yerine oturur; seçili sekme çizgisi Koleksiyon'a geçer |

- Dokunulan Çıra kaybolmuyor, "makaraya sarılıp" büyük sahnede yeniden iniyor. Bu, oyundaki ip/kanca diliyle aynı.
- Büyüme ve yakınlaşma kuralını bozmuyor.
- İkinci dokunuş geçişi bitirir. Hareket azaltmada geçiş anlık.
- Geri dönüş (Oyna sekmesi) aynı zaman çizelgesini tersten oynatır.

**Aday G1 "Taşı", 560 ms:** Çıra yerinden kayarak koleksiyondaki yerine gider ve r 43 → 78 büyür. Daha sürekli görünüyor, ama "büyüme animasyonu yok" kuralına **yalnız Çıra için** istisna ister. Bu yüzden önermiyorum.

## 3 · Eski → yeni işlev tablosu (kaybolan yok)

| Bugün | Yeni yer | Not |
|---|---|---|
| `openDolap`, alt sekme Market | aynı | ekran adı ve giriş değişmez |
| `marketNoktaYaz` (sekme noktası) | aynı | alt çubukta nokta, hep etiketli sekme |
| Bakiye (`dolapBakiye`) | üst sağda ateşböceği + altın hapı | ana ekranla aynı bileşen |
| Haftanın ürünü + süre + yeni | B: yatay kart, sol asılı Çıra | Efsane kuralı aynı (`satista`) |
| Günlük vitrin 4 ürün + süre + yeni | 2×2 kart | başlıkta "6sa 12dk sonra yenilenir" |
| İndirim şeridi (video %50 / %50 İNDİRİM) | kart köşesinde şerit | önce video ikonu + %50, sonra "%50 İNDİRİM" + üstü çizili fiyat |
| `urunDurum` etiketleri | fiyat hapı + kilit hapı | "HAFTANIN ÜRÜNÜ OLUNCA" → "HAFTASI GELİNCE" (sığma) |
| `TAS` köşe taşları | nadirlik biçimi | renk körü okunur |
| `TUR_IK` | `ikon.js` E/D 24 (11 tür) | sekmelerde de |
| `yeniRozet`, `urunGordu`, `sekmeYeniMi` | kor nokta + `yeni` etiketi | ürün sayfası açılınca silinir |
| Kutu kartı (3 video, günde 2, hazır, bitti) | kutu kartı, 3 pip | metinler aynı |
| Olasılık yazısı | kart altında kesik çizgili kutu | biçimli nadirlik + yüzde |
| Video ateşböceği merdiveni | kart, basamak hapları | alınan / sıradaki / bitti |
| Kategori sekmeleri (`satilikTurler`) + yeni noktası | yapışık sekme çubuğu | Çerçeve/Rozet ve sezon yine Market'te yok |
| Sıralama (sende olmayan önce, nadirlik, fiyat) | aynı | |
| Politika notu | Market sonunda | aynı metin |
| `urunAc` (önizleme, not, AL/GİY/…) | alttan sayfa | GİY → KUŞAN; "Bakiyen a → b" satırı yeni |
| "n eksik" | aynı + "Nereden kazanılır?" + video düğmesi | yeni yardım |
| Video ile %50 indirim | sayfada ikincil düğme | aynı |
| Sürükleyip kapatma (> 90 px), `urunKapat` 220 ms | aynı | kayarak kapanır |
| `kutla` / `salla` | Çıra savrulur + ateşböceği parçacıkları | büyüme yok |
| `kutuGoster` (kutu sonucu) | **Aşama 3'te yeni dile taşınır** | panoda yalnız toast + ürün sayfası (eksik, §7) |
| Kutu video onayları ("Videolar tamam. Kutun hazır!") | aynı akış | panoda kısaltıldı |
| `openKol(tur, id)` | aynı | pass ve Market'ten çağrılır |
| Sayaç `sahip / 84` | başlık hapı "14 / 84" | |
| `TURLER` sekmeleri | ikonlu yapışık sekmeler | hepsi (11) |
| Izgara tik / kilit / etkinlik | kart köşesi: tik, kilit; altında kısa neden (IŞIK 14, LİG, SEZON, ETKİNLİK, fiyat, HAFTASINDA) | 360×640'ta neden satırı gizli, bilgi satırında var |
| `kolBaslat` önizleme | büyük sahne (A) | ana ekranın asılı Çıra'sı |
| `susOnizle` (Çerçeve, Rozet) | sahnede çerçeve ve rozet | |
| `kolBilgi` düğme etiketleri | Kuşan / Çıkar / Market'te · fiyat; kilitte düğme yok | kilit nedeni satırda (§2) |
| `kolAcilis` açıklaması | bilgi satırı | ışıkta ilerleme çubuğu yeni |
| `kolGiy` → Market | **Market'te · fiyat** | aynı (Market + ürün sayfası) |
| GİY toast + ses + kutla | aynı | |
| Ana ekran Çıra / Dolap madalyonu → Koleksiyon | G2 geçişi | yeni geçiş |
| — | **Çıkar** | yeni |
| — | Lig satırında **Haftalık**, sezonda **Sezona git** | yeni bağlantılar |

## 4 · Takıların yeniden çizimi (`tur4/takilar4.js`)

Çizilenler: atkı, madenci kaskı, silindir şapka, taç, güneş gözlüğü. Önce/sonra r 60 ve r 90'da; küçük boylar r 24 / 43 (`takilar-once-sonra.jpg`).

**Kural:**
- Kontur `r × 0,11`, ama **en çok 4 px**. Bugün r 90'da 9,9 px oluyor, kaba görünmesinin asıl nedeni bu.
- İki ton (gölge tarafı) ve tek parlama (sol üst).
- r > 50'de ince iç çizgi ve doku (örgü, perçin, taş).

**Atkı:** düz bant yerine gövdeye sarılan kıvrımlı bant. Koyu kat, örgü çizgileri, sağda düğüm, iki sarkan uç ve saçak; uçlar salınır.

**Ayrıntı kademesi (`ayrinti(r)`):**
- `r < 16` → 0: oyun içi, **bugünkü çizim aynen**. Oynanış ve performans değişmez.
- `16–50` → 1: ana ekran ve kartlar.
- `> 50` → 2: önizleme.

**`karakter.js`'e taşıma (Aşama 3'te):**
1. `cizgi(c, r)` → `c.lineWidth = Math.min(4, Math.max(1, r * 0.11))` (göz konturu da 3 px'te sınırlanır).
2. `ciz` içinde düz atkı `fillRect` (satır 202) yerine `atki(c, x, y, r, t, renk, kim, ayrinti(r))`; `r < 16`'da eski `fillRect` kalır.
3. `BAS_CIZ.kask / silindir / tac` ve `YUZ_CIZ.gozluk` yerine `takilar4.js`'teki işlevler. İmza farkı: sonda `d = ayrinti(r)` parametresi; `d === 0` ise eski işleve düşer.
4. `GOZ`, `BAS`, `ATKI` tabloları `takilar4.js`'te kopya; taşırken `karakter.js`'tekiler kullanılır, kopya silinir.
5. Deneme: `node tools/kontrol.js`. Oyun içinde (r ≈ 14) görüntü değişmemeli; ana ekran ve Koleksiyon 4 boyda.

**Aşama 3'te yeniden çizilmeyi bekleyenler** (plan böyle diyor, bu taslakta yok): bıyık, maske, kayak gözlüğü, kulaklık, bere, pelerin, kanat.

## 5 · Sığma denetimi

Panodaki "Sığma denetimi" 10 telefon × 8 senaryoda çalışıyor: Market üst, raflar, ürün sayfası; Koleksiyon Karakter, Baş · Taç, Renk · Işık, Rozet (boş); ana ekran. Bakılanlar:
- 44 px altında dokunma alanı;
- yatay taşma;
- kesik yazı;
- kart taşması;
- blok çakışması;
- Çıra ile arayüz çakışması.

**Sonuç: TR 80/80 temiz, EN 80/80 temiz;** JS hatası yok; dış istek yok (yalnız kullanıcının virüs koruması enjeksiyonu).

**Düzeltilenler:**
- 360'ta ana ekran üst satırında ayarlar düğmesi taşıyordu. Ateşböceği hapındaki "+" kalktı, haplar sıkıştı, 360×640'ta profil adı gizleniyor (yalnız avatar).
- Koleksiyon kartında uzun "HAFTASI GELİNCE" yerine "HAFTASINDA".

| Ekran | 390×844 | 360×640 |
|---|---|---|
| Ana ekran Çıra | r 43 | r 33 |
| Koleksiyon A Çıra | **r 78** | **r 52** |
| Koleksiyon B Çıra | r 47 | r 36 |
| Market B kart Çıra (88 px küçük resimde r 25, karta ölçeklenir) | r ≈ 35 | r ≈ 31 |

360×640'ta Koleksiyon A r 52: istenen 60–90 aralığının altında, ama ana ekranın (r 33) 1,6 katı. Şerit ve bilgi satırı başka türlü sığmıyor (§8 soru 4).

**Dil:**
- Yeni Türkçe metinler panoda `pano4.js` → `EN_YENI` sözlüğünde (120 anahtar; 45'i `js/dil/en.js`'te henüz yok).
- Uygulamada `js/dil/en.js`'e eklenecekler bunlar. Panoda EN eksik metin denetimi: **yok**.
- En uzun EN etiketleri ("Item of the week", "In Shop · 650", "You can afford it", "Miner's helmet") sığıyor.

## 6 · Oturum tahmini: **3 görev oturumu** (plan 2–3)

1. **Market:**
   - B düzeni, nadirlik biçimleri (`ikon.js`'e 6 biçim);
   - fiyat ve kilit hapları;
   - ürün sayfası (Bakiyen a → b, yardım kutusu);
   - kutu ve video kartları, `kutuGoster` yeni dile;
   - EN metinleri;
   - 4 boyda deneme.
2. **Koleksiyon:**
   - A düzeni, büyük sahne (ana ekran sahne kodu ortak işleve);
   - bilgi satırı ve bağlantılar, Kuşan/Çıkar;
   - G2 geçişi (`screens.js` `show` geçiş hâli Aşama 2'deki OYNA geçişinin kalıbıyla, hareket azaltma, ters geçiş).
3. **Takılar:**
   - `karakter.js` taşıma (§4) + kalan 7 takının çizimi;
   - Market kart küçük resimlerinin (`resim`) yeni çizimle yenilenmesi;
   - son 4 boy + EN denemesi ve telefon testi maddeleri.

## 7 · Bilinen eksikler

- Kutu sonucu sayfası (`kutuGoster`) panoda çizilmedi: toast + yeni eşyanın ürün sayfası ile gösteriliyor. Uygulamada bugünkü sayfa yeni dile taşınacak.
- Kutunun "Videolar tamam, kutun hazır" ara onayı panoda kısaltıldı; uygulamada bugünkü akış kalır.
- Bıyık, maske, kayak gözlüğü, kulaklık, bere, pelerin ve kanat yeniden çizilmedi (eski çizimle duruyor).
- Alev önizlemesi basitleştirilmiş (oyunun `alevCiz`'i yerine aura).
- Panodaki kayıt bugünkü canlı kayıttan zengin (14 eşya; canlı karşılaştırmada 3). Durumları göstermek için böyle.
- Video yalnız yer tutucu (gerçek reklam yok); "Deneme sürümünde reklam yok" yazar.
- Canlı ana ekran EN'de oyuncu adı "Deneme"yi "Tries" diye çeviriyor (canlı oyunda `T()` adı çeviriyor olabilir; panoda değil). Ayrı bakılmalı.

## 8 · Açık sorular (Törehan için, istişare sohbetinde)

1. **Geçiş:** G2 "Makara" (ölçek yok) mu, G1 "Taşı" (yalnız Çıra için büyüme istisnası) mı? Önerim G2.
2. **Pahalı ürünlerde iki adımlı onay:** örn. ≥ 1.000 ateşböceği Efsane'de AL'a basınca 1 sn "Emin misin? · AL" mı? Önerim hayır: sayfa zaten onay, bakiye sonrası görünüyor.
3. **Market B ve Koleksiyon A** önerisi uygun mu? İkisi de 4/8 ızgarada; aynı kart dili.
4. **360×640'ta Koleksiyon Çıra'sı r 52** (60'ın altında) kabul mü? Daha büyüğü için şerit tek satır kalıp bilgi satırı iki satıra çıkarılabilir.
5. 360×640'ta kart altındaki kilit nedeni ("IŞIK 14", fiyat) gizli; neden seçince bilgi satırında. Kabul mü?
6. **"Yeni" rozeti Koleksiyon'da da** görünsün mü (kutudan ya da sezondan gelen eşya)? Bugün yalnız Market'te; panoda Koleksiyon'da yok.
7. **Çıkar** düğmesi eklensin mi (bugün yok)?

## 9 · Dosyalar

| Dosya | Ne |
|---|---|
| `pano4.html`, `pano4.css`, `pano4.js` | canlı pano (TR, `?dil=en` EN; `?yalniz=market-b-390,kol-a-360,…` tek telefon) |
| `takilar4.js` | yeni takı çizimleri (`window.Takilar4`) |
| `market-a-390.jpg`, `market-b-390.jpg`, `market-a-360.jpg`, `market-b-360.jpg` | üst, kaydırılmış, ürün sayfası |
| `koleksiyon-a-390.jpg`, `koleksiyon-b-390.jpg`, `koleksiyon-a-360.jpg`, `koleksiyon-b-360.jpg` | Karakter, Baş · Taç, Renk · Köz |
| `market-b-390-en.jpg`, `koleksiyon-a-390-en.jpg` | EN örnekleri |
| `durumlar.jpg` | onay, yetersiz, başarı, Efsane; vitrin, kutu, video, boş; Koleksiyon kilitleri; nadirlik ve renk körlüğü |
| `takilar-once-sonra.jpg` | 5 takı önce/sonra |
| `gecis-kareler.jpg` | G2 ve G1 kareleri |
| `karsilastir-market.jpg`, `karsilastir-koleksiyon.jpg` | bugün (v0.99.75) · A · B |
| `karsilastir-aile.jpg` | canlı ana ekran · Market B · Koleksiyon A |
| `karsilastir-dil.jpg` | TR · EN |
