# Hoook! tasarım sistemi (taslak 1) · E düzeni + D disiplini

Görev 16 · 08/12/2026. Seçilen yön: E "Çıra sahnede" düzeni, D'nin disipliniyle. Canlı örnekler ve görseller `docs/gorsel-dil/tur3/` (pano: `tur3/pano3.html`). Uygulama sırası `docs/gorsel-dil/plan.md`.
Aşama 1 (temel) v0.99.73'te oyuna geçti, uygulama durumu §12'de. Belirteçler oyunda `--g-` önekiyle (`css/arayuz.css` sonu; panodaki adlar `tur3/pano3.css`, ör. pano `--kor` → oyun `--g-kor`); öbür bölümler Aşama 2–5'te uygulanacak.

## 0 · Bu turda verilen kararlar (gerekçeleri ilgili bölümde)

| Konu | Karar |
|---|---|
| Çıra boyu | **%22**: halka + ip + Çıra bloğu ekran yüksekliğinin %22'si (390×844'te r ≈ 43 px). Aday %28 (r ≈ 55) da panoda. 2. turda bu blok ≈ %40'tı (r 80). §9 |
| Sekme çubuğu | **Hep etiketli** (60 px). Aday "yalnız seçili etiketli" panoda. §6.6 |
| OYNA geçişi | **B · Kamera yukarı kayar**, 0,9 sn. Aday A "Aşağı iniş" panoda. §10 |
| Yazı tipi | **Baloo 2** (başlık, düğme) + **Figtree** (gövde, sayı). Lilita One yalnız logoda kalabilir. §3 |
| İkon | E kuralı (halkaya asılı dolu nesne) her yerde birincil; 24 px'te asma halkası kalkar; D'nin tek ip çizgisi yalnız edilgen sekme ve HUD'da. §7 |

## 1 · Renk belirteçleri

Tek vurgu + nötrler. Vurgu yalnız birincil eylemde (OYNA), ilerlemede (pass çubuğu), seçili sekme işaretinde ve bildirim rozetinde.

| Belirteç | Değer | Kullanım | Kontrast |
|---|---|---|---|
| `--k` | `#0b0714` | kontur, taban gölgesi, vurgu üstündeki yazı | kor üstünde 7,7 : 1 |
| `--panel` | `#241d3a` | panel, para hapı, madalyon, pass şeridi | |
| `--panel2` | `#1a1430` | sekme çubuğu | |
| `--krem` | `#f6eedd` | ana yazı, seçili sekme etiketi | panelde 13,9 : 1 |
| `--soluk` | `#b7afc9` | ikincil yazı, edilgen sekme | panelde 7,6 : 1 |
| `--kor` | `#ff7a2f` | **tek vurgu** | |
| `--kor-bas` | `#e0601a` | vurgunun basılı hâli | yazıyla 5,6 : 1 |
| devre dışı | `#4a4160` zemin, `#a59cbb` yazı | kilitli düğme | 3,6 : 1 (devre dışı öğe, WCAG muaf) |
| ikon kontur | `#1a0f2e` | ikonların içindeki kontur (oyundaki `KONTUR` ile aynı) | |
| ikon dolgu | krem `#f6ead2`, kemik `#cfc3ae` | ikonların nötr dolguları | |

Bilerek bırakılan istisnalar (malzeme rengi, vurgu sayılmaz): ateşböceği (sarı-yeşil `#e8f27c`), altın (`#f2b33d`), Çıra ve takıların kendi renkleri, oyun dünyası. Kontur rengi oyunda iki ayrı değerdi (`#1a0f2e`, `#15112a`; dokum.md sorun 9): ikonlarda `#1a0f2e`, arayüz konturunda `#0b0714` olarak ikiye indirildi.

## 2 · Tipografi ölçeği (4 boy, sabit satır yüksekliği)

| Boy / satır | Yazı tipi | Nerede |
|---|---|---|
| 32 / 36 | Baloo 2 800 | ekran başlığı (bölüm adı) |
| 24 / 28 | Baloo 2 800 | OYNA ve birincil düğmeler, kart başlığı |
| 15 / 20 | Figtree 700 | gövde, para sayıları, pass şeridi |
| 12 / 16 | Figtree 700 | etiket, üst başlık (büyük harf, harf aralığı .12em), rozet |

Kural: bu dört boyun dışında boy yok; kısa ekranda (yükseklik < 700) başlık 24 / 28'e iner (yine ölçek içinde). Sayılarda `font-variant-numeric: tabular-nums`. Oyun içindeki "tırmanırken en çok 14 px mini yazı" kuralı aynen kalır (12 boyu bu sınırın altında).

## 3 · Yazı tipi kararı: Baloo 2 (Lilita One değil)

Panoda aynı metin iki yazı tipiyle yan yana: `tur3/yazi-baloo-lilita.jpg`.

**Bulgu (ölçüldü):** Google Fonts'tan gelen Lilita One'da **Ş, Ğ, İ, ş, ğ yok**. latin-ext alt kümesi yüklendiği hâlde tarayıcı bu harflerde yedek yazı tipine düşüyor. Ölçüm: tuvalde `"Lilita One", monospace` ile `"Lilita One", serif` genişlikleri bu harflerde yedek yazı tipini izliyor, öbür harflerde değişmiyor. Baloo 2'de beş harfin beşi de var. Oyunda `--font-afis: "Lilita One", "Baloo 2"` olduğu için bugün başlıklardaki bu harfler zaten Baloo 2'ye düşüyor: bir sözcükte iki yazı tipi karışıyor ("Kış Işığı", "Günlük Kuyu" gibi başlıklarda). Bu da Baloo 2'ye geçmenin ayrı bir gerekçesi.

Diğer gerekçeler:
- Baloo 2 değişken ağırlıklı (400–800): başlık 800, ikincil başlık 600; tek dosya ailesiyle hiyerarşi kurulur. Lilita One tek ağırlık.
- Baloo 2 daha yuvarlak ve sıcak; çizgi film Çıra'yla ve E'nin dolu ikonlarıyla aynı dil. Lilita One afiş harfi; uzun Türkçe sözcüklerde ("Koleksiyon", "Ateşböceği") sıkışık ve ağır.
- Figtree gövde ve sayı için kalır (zaten oyunda).

**Pakete gömme:** yazı tipleri `fonts/` altına woff2 olarak konur, `@font-face` ile yerelden yüklenir (`font-display: swap`). Latin + latin-ext alt kümeleri yeterli. Uygulama çevrimdışı açılır, Google'a istek gitmez. v0.99.73'te uygulandı: dört woff2 toplam 91.008 bayt (ayrıntı §12).

**Lisanslar** (hepsi SIL Open Font License 1.1; ticari kullanım, gömme ve alt küme serbest; yazı tipi tek başına satılamaz; lisans metni dosyalarla birlikte dağıtılır):
- Baloo 2 · Ek Type · OFL 1.1
- Figtree · Erik Kennedy · OFL 1.1
- Lilita One · Juan Montoreano · OFL 1.1. Yalnız "Hoook!" logosunda kalabilir; logo harflerinde Türkçe harf yok. Daha iyisi logoyu SVG'ye çevirip yazı tipini hiç yüklememek.

Paketle birlikte `fonts/OFL.txt` ve her ailenin telif satırı (`fonts/LISANS.md`) konur; mağaza "açık kaynak lisansları" ekranına da eklenir.

## 4 · Boşluk ızgarası

- 4/8 ızgarası. Kenar boşluğu 16. Bloklar arası 8 / 12 / 16 / 24.
- Dokunma alanı en az 44 × 44, hedef 48; madalyon 56 (kısa ekranda 48), OYNA 64 (kısa ekranda 56), sekme 72–86 × 60.
- Güvenli alanlar: üst `env(safe-area-inset-top)` (panoda 47 / 59 / 24 / 20 px), alt sekme çubuğu `padding-bottom: env(safe-area-inset-bottom)`.
- Panoda bütün boylarda betikle denetlendi (360×640, 375×667, 390×844, 430×932; TR ve EN; %22 ve %28; iki sekme adayı; üç durum). 44 px altı düğme yok, çakışma yok, metin taşması yok.

## 5 · Köşe, kontur, gölge (tek derinlik kuralı)

- **Kontur:** her panelde ve düğmede 2 px `--k`.
- **Gölge:** yalnız katı "taban" gölgesi, aşağı doğru: panel `0 3px 0`, birincil düğme `0 4px 0`. **Bulanık gölge yok**, `backdrop-filter` yok.
- **Işık istisnası (v0.99.100, Görev 33, Fable):** bulanıklık yalnız **ışık** için açıktır: hâle (ana eylemin çevresi), parıltı (seçili sekme, açık anahtar, yanan yıldız), ışık konisi. Işık sıcak ve açıktır (kor ya da krem tonu, saydam); koyu renkli bulanık **düşen gölge yine yok**, `backdrop-filter` yine yok. Ayrıntı §16.
- **Üst ışık:** panelde `inset 0 1px 0 rgba(255,255,255,.10)`, düğmede `inset 0 2px 0 rgba(255,255,255,.35)`. Işık her yerde yukarıdan gelir: sahnedeki ışık konisi, ikonların sol üst parlaması ve iç ışık aynı yönde.
- **Köşe:** panel 16, kart 20, hap ve düğme tam yuvarlak (999), madalyon daire.
- Kutuya hapsetme yok: başlık, Çıra ve sahne çerçevesiz. Panel yalnız dokunulan öğede.

## 6 · Bileşenler

### 6.1 Birincil düğme (4 durum) · `tur3/dugme-durumlar.jpg`
- **Normal:** kor zemin, `--k` yazı (Baloo 2 24), 2 px kontur, `0 4px 0` taban.
- **Basılı:** 3 px aşağı iner, taban 1 px'e iner, zemin `--kor-bas`. Büyüme yok.
- **Devre dışı:** `#4a4160` zemin, soluk yazı, taban kalır; altında nedeni 12 px ("10. bölümü geçince açılır"). Dokununca aynı metin bildirim olarak çıkar.
- **Yükleniyor:** Çıra ipte sallanır (gerçek çizim, r 7) + "Yükleniyor" + altta ince ip çizgisi akar; `aria-busy`. Hareket azaltmada ikisi de durur.
- İkincil düğme: krem zemin, `--k` yazı (tanıtım kartındaki "Tamam"). Üçüncül: yalnız yazı.

### 6.2 Kartlar
- **Panel kartı:** `--panel`, r 16, kontur + taban. Pass şeridi, görev satırı, Market ürünü.
- **Tanıtım kartı (koşu başı):** altta, r 20, solda 56 px ikon kutusu, üstte "YENİ" (12, kor), başlık (24), tek cümle (15, soluk), sağda "Tamam". Oyundaki 0,6 sn dokunma koruması aynen kalır.
- **Sonuç kartı:** aynı panel dili; madalya ikonları E ailesinden. Aşama 4'te çizilir.

### 6.3 Rozet
- **Sayı:** kor daire, en az 20 px, `--k` yazı 12/16, 2 px kontur; madalyonun sağ üstünde.
- **Nokta:** 12 px kor daire (sayısız bildirim, ör. Market'te bugünün vitrini görülmedi).
- **Kilit:** krem hap, içinde küçük kilit + açılacağı bölüm numarası; madalyonun sağ altında. Kilitli girişin ikonu gri ve %45 saydam, etiketi soluk.
- **Etiket rozeti:** "Ödül hazır" gibi kısa metin; şeridin sağ üst köşesine taşar.

### 6.4 Şerit (pass)
Panel kartı, yükseklik 56 (kısa ekranda 48). Solda fener ikonu (40), ortada ad + ilerleme (15) ve 8 px çubuk, sağda sıradaki ödül (gerçek karakter çizimi, 40). Pass yoksa şerit kalkar, boşluk sahneye verilir.

### 6.5 Madalyon (yan giriş)
56 px daire panel + altında 12 px etiket. Ana ekranda dört tane: solda Günlük ve Görev, sağda Haftalık ve Dolap. Ödül pass şeridinde (rozetle) durur.

### 6.6 Sekme çubuğu (öneri: hep etiketli)
Beş sekme: Market · Koleksiyon · Oyna · Yarışma · Profil. Yükseklik 60 + alt güvenli alan. Edilgen sekme: D çizgi ikonu (soluk) + etiket (12, soluk). Seçili sekme: E dolu ikon + etiket (krem) + üstte 4 px kor çizgi. Gerekçe: ikonlarımız alışılmış simgeler değil (araba, kupa, dişli yerine kova, askı, kanca, damla); etiketsiz ilk bakışta tanınmaz. Yalnız seçili etiketli aday daha sade ama yeni oyuncu için sınama yükü getirir. 360 px'te İngilizce "Collection" dahil sığıyor (denetlendi).

### 6.7 Üst satır
Solda para hapları (ateşböceği, altın; 44 px yükseklik, ikon 24 + sayı 15), sağda Ayarlar (44 px daire). Profil üst satırda değil, sekmede.

## 7 · İkon sistemi

### 7.1 Kural
**Birincil (E):** her ikon bir halkaya asılı, koyu konturlu (`#1a0f2e`), dolu bir nesnedir. Işık sol üstten (tek parlama), gölge yok. Metaforlar kuyu dünyasından: kor üçgen (Oyna), kova (Market), halkaya atılmış atkı (Koleksiyon), tek halkadan iki kanca (Yarışma), Çıra (Profil), makara (Ayarlar), ateşböceği, kare delikli sikke (Altın), güneş (Günlük), hilal (Haftalık), düğümlü ip (Görev), fener (Ödül/Pass).

**Boy kademeleri** (`tur3/ikon-24-32-48.jpg`):
- **48:** tam: asma halkası, kısa ip, iç ayrıntı, parlama. Kontur 2,5 birim.
- **32:** halka küçülür (yarıçap 4,2, kontur 3), iç ayrıntı ve parlama kalır. Kontur 2,9.
- **24 · sadeleşmiş kural:** **asma halkası ve asma ipi kalkar**; nesne kutuyu doldurur (sınır kutusuna göre ortalanır, 2,6 birim kontur payı); iç ayrıntı ve parlama yok; kontur 3,6 birime kalınlaşır (≈ 2 px). Halka nesnenin parçasıysa kalır ve kalınlaşır (Koleksiyon askısı, Yarışma, Görev). Ayırt edici renk ayrıntısı korunur (Koleksiyon'daki kor şeritler). Gerekirse 24'e özel yol çizilir (Görev, Koleksiyon, Ödül/Pass bu turda yeniden çizildi).

**İkincil (D çizgisi):** tek kalınlıkta ip çizgisi, dolgu yok, en çok bir nokta. Yalnız **edilgen sekme** ve **HUD gibi ince, sürekli görünen yerlerde**. Seçilince aynı nesne E'nin dolu hâline geçer (sekme çubuğunda görülür). Böylece iki kural çatışmaz: çizgi "boşta", dolu "etkin" demektir.

Renk: ikon kendi malzeme rengini taşır (kor, krem, kemik, altın); vurgu rengi ikonlarda yalnız Oyna'da ve Profil'de (Çıra'nın kendi rengi).

### 7.2 Oyundaki bütün ikonlar için plan (döküm: `dokum.md`)

| Grup | Bugün | Ne olacak | Aşama |
|---|---|---|---|
| 12 çekirdek (bu tur) | sekme ve ana ekran satır içi SVG'leri, `disli`, `ev`, `oynat` | `ikon3.js` ailesi `js/ikon.js`'e taşınır; 24/32/48 kademeleri | 1 |
| Para: ateşböceği | 5 ayrı çizim (CSS sarı daire, ikon.js böcek, canvas nokta …) | tek ikon (E ateşböceği); arayüzün her yerinde aynı; canvas'taki dünya ateşböceği oyunun parçası olarak kalır | 1 |
| Para: altın | `sikke` + satır içi kopya | E altın (kare delikli sikke), tek kaynak | 1 |
| Genel 13 (`yildiz`, `tik`, `video`, `saat`, `kilit`, `geri`, `duraklat`, `bastan`, `hediye`, `atla` …) | çıkartma dili, standart simgeler | E kuralıyla yeniden: kilit (asma kilit halkaya asılı), video (fener ekranı), saat (kum saati ipte), hediye (sandık), geri/duraklat D çizgisi (HUD). `atla` ölü ikon, silinir | 1 (kilit, video, saat, hediye), 4 (duraklat, geri, baştan) |
| Oyun içi 10 (`atesbocegi`, `kanca`, `akis`, `metre`, `hiz`, `su`, `nisan`, `alev`, `yeni`, `sikke`) | HUD rozetlerinde konturlu renkli | HUD'da D çizgisi (ince, sürekli görünür); sonuç kartında ve madalyada E dolu. Aynı ikonun iki anlamı ayrılır (`metre`, `kanca`; dokum.md sorun 4) | 4 |
| Madalya üçlüsü | `atesbocegi`, `kanca`, `akis` | E: ateşböceği, kanca, iki halka; kazanılmamış = D çizgisi (soluk) | 4 |
| Öğretici işaretleri `og-*` (21) | halka + çizgi, ayrı dil | halka dili zaten E'ye yakın; kontur `#1a0f2e`'ye, kalınlık 24 kuralına uydurulur | 4 |
| Tanıtım kartı çizimleri INTRO (25, 64×64) | kontursuz, saydam dolgulu (ayrı dil) | E kuralıyla yeniden: 48'lik nesne + halka; kart ikonu ile `og-*` ve dünya nesnesi aynı silüet | 4 |
| HUD mini glifleri `IK` (12 px) | kontursuz `currentColor` | D çizgisi, 16 px (12 px okunmuyor) | 4 |
| Market tür rozetleri `TUR_IK` (9) | kontursuz düz dolgu | E 24 kuralı | 3 |
| Harita işaretleri `HR_IK` (5) | ayrı çizim | E 32 | 5 |
| Rank rozetleri (7 kademe) | kodla, kalkan | dokunulmaz (karar: rank rozetleri kodla kalır); yalnız kontur rengi `#1a0f2e` | 5 |
| Diğer satır içi (ses, wifi, kalem, kar tanesi, taç …) | tek tek | D çizgisi (ince yerler) ya da E 24; tek dosyada (`ikon.js`), satır içi SVG kalmaz | 5 |

Hedef: bütün ikonlar `js/ikon.js`'te, tek üretici (`KuyuIkon.svg(ad, boy, { tur })`), satır içi SVG ve CSS çizimli ikon kalmaz.

## 8 · Hareket dili

- **Yok:** arayüzde büyüme ve yakınlaşma (zoom), kamera yakınlaşması, sıçrayarak büyüyen düğme.
- **Var:** kayma (translate), solma (opacity), salınım (ip, sarkaç), basınca 3 px iniş, dünyada ışık.
- **Süreler:** dokunuş tepkisi 120 ms; bildirim ve kart 200–260 ms; ekran geçişi 240 ms; OYNA geçişi 900 ms. Eğriler: çıkış `cubic-bezier(.2,.8,.2,1)`, giriş-çıkış kübik; yerçekimi gereken yerde ivmeli (A adayındaki düşüş).
- **Çıra'nın beklemesi:** nefes (±1,4 px, 1,9 rad/sn), göz kırpma (3,4 sn'de 130 ms), ipte salınım (±2°), göz parmağı izler. Dokununca sönümlü sallanma + Koleksiyon.
- **Hareket azaltma** (`prefers-reduced-motion` ya da oyun ayarı): bekleme hareketleri durur, OYNA geçişi anlık, yükleniyor animasyonu durur, kartlar hemen açılır.
- **Ölçek istisnası:** yalnız Çıra'nın kendisi, OYNA geçişinde (B), ana ekran boyundan oyun boyuna yol boyunca iner. Kamera ve arayüz hiçbir zaman ölçeklenmez. Bu istisna kabul görmezse A adayı kullanılır: orada boy farkı kor kıvılcımında saklanır, ölçekleme görünmez (§10).

## 9 · Ana ekran düzeni

```
┌──────────────────────────────┐
│ (ates 1 240)(altın 35)   (◎) │  üst satır, 44
│       MADEN · BÖLÜM 34       │  12, soluk
│         Makara Rayı          │  32
│           ● ● ○              │  madalya (kısa ekranda yok)
│  ◎Günlük     ┃     Haftalık◎ │  madalyon 56 + etiket 12
│              ◯               │  çengel (oyundaki başlangıç çengeli gibi)
│  ◎Görev     (Ç)       Dolap◎ │  Çıra bloğu = ekranın %22'si
│                              │
│ ▭ Kış Işığı ─────── 12/30 ⌂ │  pass şeridi 56
│ (           OYNA           ) │  64, tek vurgu
│ Market Kol. ▶Oyna Yarış. Prof│  sekme çubuğu 60, hep etiketli
└──────────────────────────────┘
```

- **Arka plan:** sıradaki bölümün gerçek başlangıç sahnesi, bulanık (4 px) ve hafif karartılmış; üstte okunurluk için koyu geçiş. Işık konisi yukarıdan Çıra'ya düşer. Ana ekranın zemini kuyunun dibidir (B geçişinin başlangıcı).
- **Çıra:** gerçek çizim (`karakter.js`), bere + pelerin örnekte. Bu boyda (r ≈ 43) takılar temiz okunuyor; 2. turdaki kaba görünüm r 80'deydi.
- **Sığma kuralı (yükseklik < 700, ör. 360×640):** başlık tek satır 24, madalya noktaları gizli; madalyon 48; pass şeridi 48; OYNA 56; Çıra bloğu oranını korur ama sahne alanını aşamaz (r alt sınırı 24). Yan girişler sahne alanına iki sıra hâlinde sığar; sığmazsa önce etiketler kalkmaz, Çıra küçülür.
- **Durumlar** (`tur3/karsilastir-durumlar.jpg`): yeni oyuncu (kademeli açılış: Market 3., Görevler 5., Günlük/Haftalık ve Yarışma 10.; kilitli giriş gizlenmez, gri + kilit + bölüm numarası; dokununca "N. bölümü geçince açılır"), bildirim rozetli (Günlük 1, Görev 2, Haftalık nokta, Market nokta, pass "Ödül hazır"), pass yokken (şerit kalkar).

## 10 · OYNA geçişi

### 10.1 Adaylar (canlı: `tur3/pano3.html#gecis`; kareler: `tur3/gecis-a-kareler.jpg`, `tur3/gecis-b-kareler.jpg`)

**B · Kamera yukarı kayar (öneri).** Ana ekranın zemini kuyunun dibidir. OYNA'da:
| Zaman | Ne olur |
|---|---|
| 0–280 ms | üst satır yukarı kayar, başlık söner, yan girişler yanlara kayar |
| 0–820 ms | kamera yukarı kayar: zemin ve üstündeki pass, OYNA, sekme çubuğu aşağı iner (260–520 ms'de söner) |
| 60–800 ms | Çıra kendi ipinde kalır; ipin ucu ana ekranın çengelinden bölümün ilk çengeline geçer; boyu yol boyunca oyun boyuna iner (r 43 → 12) |
| 100–800 ms | bulanık arka plan netleşir, karartma kalkar: ana ekranın arkası oyunun kendisi olur |
| 620–900 ms | HUD yukarıdan 24 px kayarak gelir |

**A · Aşağı iniş.** Ana ekran kuyunun yukarısında. OYNA'da Çıra kısa bir hazırlıktan sonra halkayı bırakır, kor kıvılcımına dönüşür, F'deki ışık huzmesi içinde düşer (kamera 110 px iner), ilk çengelde ip uzanır ve Çıra yeniden yanar (oyundaki fener dönüşündeki parıltı). Boy farkı kıvılcımda saklanır.

**Neden B:** Törehan'ın istediği "Çıra oynanış bölgesine anime edilsin" B'de baştan sona görünür; A'da Çıra yarım saniye kıvılcım olur. B'de bütün sahne gerçek: ana ekranın arkası zaten sıradaki bölüm, yalnız kamera kayar. B uygulaması daha ucuz (üretilmiş kuyu kesiti gerekmez). A'nın tek üstünlüğü ölçekleme göstermemesi. Törehan Çıra'nın küçülmesini "zoom" sayarsa A kullanılır; ikisi aynı zaman çizelgesi altyapısını paylaşır.

### 10.2 Kurallar
- **Süre** 900 ms. **İkinci dokunuş** geçişi bitirir. **Hareket azaltmada** anlık.
- Kesme ve karartma yok. Bugünkü koşu başı perdesi (`game.js` → `perde`) ve kameranın 60 birim süzülmesi geçişle gelinen koşuda kapanır; geçiş zaten aynı işi yapar.
- Geçiş bitince oyun Çıra asılıyken ilk dokunuşu bekler (bugünkü gibi).
- **Tanıtım kartı** varsa (`kosuBasiBak`) geçiş bitince alttan kayarak gelir; 0,6 sn dokunma koruması geçişin sonundan sayılır. Kart Çıra'nın başlangıç yerini örtüyor (bugün de öyle); kart kapanınca Çıra görünür.

### 10.3 Ters geçiş (koşu bitince ana ekrana dönüş)
Önerilen: sonuç kartında "Ana ekran"a basınca kart aşağı kayar, ardından B ters oynar (700 ms): kamera aşağı kayar, zemin ve arayüz aşağıdan yükselir, Çıra son tutunduğu yerden sahne çengeline ipiyle çekilir ve boyu ana ekran boyuna döner. Panoda "Ana ekrana dön" düğmesi bu ters hareketi gösterir. Çıra bölümün yukarısında bittiyse kamera bütün yolu kaymaz: ekranın üstünden ip iner, Çıra'yı alır (kesme yok, 700 ms sınırı korunur).

### 10.4 Diğer modlar
- **Günlük ve Haftalık (zeminden başlar):** B en doğal hâli: ana ekranın zemini kuyunun dibi, sonsuz mod da dipten başlıyor. Çıra'nın ipi çözülür, Çıra zemine iner (ölçek B'deki gibi), kamera oyunun dip görüşüne kayar; su dipte görünür. Günlük'ün "günün kuralı" kartı geçiş bitince gelir.
- **Kapışma:** maç öncesi perde (VS, eşleşme) zaten var. OYNA'dan Kapışma'ya geçişte Çıra perdenin VS kartındaki yerine kayar (r küçülür, kesme yok); maç başlarken perde yukarı kayar (bugünkü gibi) ve iki Çıra başlangıç yerlerinde görünür. Ranked ücreti ve sayım değişmez.
- **Harita → sonraki bölüm (`ileri`):** dokunulmaz; o akışta Çıra zaten haritada atlıyor.

### 10.5 Teknik yol
Bugün ana ekran DOM (`#ekAna`) + Çıra'nın çizildiği ayrı tuval (`#anaSahne`, `screens.js` → `drawScene`); oyun ayrı tuval (`#oyun`, `game.js`). İki yol:

1. **Tek tuval:** ana ekran sahnesini (Çıra dahil) oyun tuvalinde çizmek. Geçiş en pürüzsüz, ama ana ekran oyun döngüsüne bağlanır; `screens.js` ile `game.js` arasındaki iş bölümü değişir; büyük iş, geri dönüşü zor.
2. **El değiştirme (öneri):** OYNA'da bölüm önce kurulur (`startLevel(n, { gecis: true })`), oyun tuvali ana ekranın **arkasında** görünür olur; ana ekran sahnesi bu sırada yalnız Çıra'yı çizer (saydam zemin). Oyun bir `gecisBilgi()` verir: Çıra'nın ve ilk çengelin ekran yeri, `K` ölçeği. Geçiş boyunca oyun kendi Çıra'sını ve ipini çizmez (`gecisGizle`), kamera `cam = camTarget() + D(t)` ile kayar. Bitince ana ekran tuvali gizlenir, oyun Çıra'yı çizer; aynı kare, aynı yer, aynı görünüş (`karakter.js` ortak). `show()` bu sürede iki ekranı birlikte açık tutan bir `gecis` hâli kazanır.

**Bulanıklık:** CSS `filter: blur()` canlı animasyonu eski Android'de pahalı. Ana ekranda bölüm sahnesi bir kez, dörtte bir çözünürlükte ayrı tuvale çizilir ve büyütülerek gösterilir (ucuz bulanıklık). Geçişte keskin kare bunun üstünde saydamlıkla açılır (panodaki yöntem).
**Arayüz:** yalnız `transform` ve `opacity` (birleştirici katmanda, yeniden yerleşim yok).

**Riskler ve önlemler:**
- Eski telefonda kare düşmesi: geçiş boyunca iki tuval çizilir (oyun + Çıra). Önlem: ana ekran tuvali yalnız Çıra'yı küçük bir dikdörtgende çizer. İlk 100 ms'de kare süresi 24 ms'yi aşarsa geçiş sonuna atlanır (`js/olcum.js` ölçüsü).
- Ekran oranı: oyun tuvali uzun ekranda 2,3 oranında kalıp ortalanıyor (`layout`). Geçişte koordinatlar tuvalin `top` ofsetiyle çevrilmeli.
- Kayıt ve tohum: geçiş yalnız görüntü; `startLevel` sırası ve rastgele sayılar değişmez. Hak harcanan modlarda (Günlük/Haftalık) hak geçiş başında düşer (bugün `reset` içinde); geçiş yarıda atlansa da aynı.
- Android geri tuşu geçiş sırasında: geçişi bitirir, sonra oyunun bugünkü geri davranışı.

## 11 · Çıra ve takıların yeniden çizilmesi

Kodla (`js/karakter.js`), boyanmış görsel gerekmeden:
- **Ana ekran boyu (r ≈ 43):** bugünkü çizim yeterli (panoda görülüyor). Kontur `r * 0,11` bu boyda 4,7 px; 4 px'te sınırlanmalı.
- **Koleksiyon önizlemesi (r 60–90):** düz dikdörtgen atkı yeniden çizilmeli: kıvrımlı, uçları sarkan, iki ton. Kask ışığı, silindir, taç ve kayak gözlüğünde ikinci ton ve tek parlama eklenmeli. Gözlük, bıyık, maske bu boyda kaba: kenar yumuşatma ve ince iç çizgi gerekir.
- **Tek kaynak:** ana ekran, Koleksiyon, Market ürün resmi ve oyun aynı `ciz` işlevini kullanır; boya göre ayrıntı düzeyi (`r < 16`: oyun; `16–50`: ana ekran; `> 50`: önizleme) işlevin içinde seçilir.
- Boyanmış görsel bu aşamada önerilmiyor. İleride yalnız mağaza görselleri (simge + öne çıkan görsel) için istenirse kaba bedel 150–300 $ (≈ 6.750–13.500 TL, 1 $ ≈ 45 TL varsayımıyla). Teklif alınmadı, harcama yok.

## 12 · Uygulama durumu · Aşama 1 (v0.99.73, Görev 17, 08/12/2026)

**Yazı tipleri yerelde.** Kaynak yalnız `fonts.googleapis.com` CSS'i ve `fonts.gstatic.com` dosyaları; latin + latin-ext alt kümeleri, Google'ın `unicode-range` değerleriyle. Google değişken dosya veriyor (400–800 tek dosya).

| Dosya | Bayt |
|---|---|
| `fonts/baloo2-latin.woff2` | 33.188 |
| `fonts/baloo2-latin-ext.woff2` | 27.384 |
| `fonts/figtree-latin.woff2` | 20.156 |
| `fonts/figtree-latin-ext.woff2` | 10.280 |
| **Toplam** | **91.008** |

`fonts/OFL.txt`: Baloo 2 ve Figtree telif satırları + OFL 1.1 metni (github.com/google/fonts deposundan). Lilita One pakette yok.

**Türkçe harf kanıtı** (`asama1/yazi-tipi-kaniti.jpg`): tuvalde her harf `"Aile", monospace` ve `"Aile", serif` ile ölçüldü; iki genişlik eşitse glif ailenin dosyasından gelir. Baloo 2 800, Figtree 700 ve "Hoook Afis" için Ş ş Ğ ğ İ ı Ö ö Ü ü Ç ç on ikisi de dosyada; `document.fonts.check` üçünde de true. Lilita One'da Ş ş Ğ ğ İ yok (yedeğe düşüyor). Alt kümelerde olmayan tek arayüz işareti `→` (U+2192): tek kullanıldığı yer (Kapışma pot satırı) SVG oka çevrildi.

**Düzen sıçraması önlemi:** `index.html`'de dört woff2 için `<link rel="preload" as="font" crossorigin>`; açılış perdesi (`screens.js`) `document.fonts.load` ile Baloo 2, Hoook Afis ve Figtree'yi Türkçe örnek metinle bekler, yani ilk metin yazı tipi gelmeden çizilmez. `font-display: swap` yalnız yedek güvencesi. `size-adjust`/`ascent-override` seçilmedi: cihazdaki yedek yazı tipine göre değişir, perde zaten metni bekliyor. Ölçüm: yeni sürümde ağda yalnız yerel adres (Google Fonts isteği 0); eski sürüm fonts.googleapis.com + fonts.gstatic.com'a gidiyordu.

**"Hoook Afis" takma adı:** aynı Baloo 2 dosyaları tek `font-weight: 800` ile tanımlı; değişken yazı tipi istenen ağırlıktan bağımsız 800 çizer. Böylece eski `font: 400 … var(--font-afis)` kuralları (≈100) dokunmadan Baloo 2 800 olur. `--font-afis: "Hoook Afis", "Baloo 2", system-ui, sans-serif`. Tuval yazıları `KuyuGorunum.afis(px)` / `game.js` → `afisYazi(px)`.

**Logo:** "Hoook!" harfleri Lilita One glif yollarından SVG (`index.html` → `h1.tb-tabela svg.tb-harf`); kontur 3 px ölçeklenmeyen, gölge `drop-shadow(0 5px 0)`. Görünüş öncekiyle aynı, yazı tipi yüklenmez.

**Belirteçler:** §1–§5 değerleri `css/arayuz.css` sonunda `:root` içinde `--g-…` (renk, 4 yazı boyu, boşluk `--g-b1..b6`, `--g-dokun` 44, köşe, kontur, gölge, süre). Eski `--s-cizgi` ve `--a-kontur` `--g-k`'ya bağlandı; ekran düzenleri değişmedi.

**İkon ailesi** (`js/ikon.js` → `KuyuIkon.e(ad, boy)`; `asama1/ikon-ailesi-14-48.jpg`): oyna, market, koleksiyon, yarisma, profil, ayarlar, ates, altin, gunluk, haftalik, gorev, pass, kilit, video, saat, hediye. 48'lik ızgara; kademe boya göre (≤28 → 24, <40 → 32, üstü 48); 24'te sığdırılmış viewBox (`VB24`, başsız Chrome'da getBBox ile ölçüldü). Eski adlar `ESLE` ile eşlenir: atesbocegi→ates, sikke→altin, kilit, video, saat, hediye, disli→ayarlar. Ateşböceği: beş ayrı çizim yerine tek ikon (CSS `.ikon-ates` noktası `--ik-ates` veri adresiyle aynı SVG'yi gösterir). `index.html`'deki satır içi ikonlar `data-ike` ile değişir (Ayarlar, Günlük, Görevler, Haftalık, üç altın). Rank rozetleri değişmedi.

**Bileşenler:** `.g-dugme` (normal, basılı: 3 px aşağı + koyu kor, kapalı, yükleniyor: akan ip çizgisi), `.g-kart`, `.g-rozet-sayi/-nokta/-kilit/-etiket`. Kullanıldığı yerler: Altın kartı "Tamam", sezon sonu "Al", kilitli sezon kartı düğmesi, Ayarlar satırları (`g-kart`), bildirim rozetleri (`.nokta-say`).

**Karşılaştırma:** `?eski=1` eski yazı tipini (Lilita One, Google'dan) ve eski ikonları açar, oturum boyunca kalır (`sessionStorage` `hoook.eski`); `?eski=0` kapatır.

**Taşma taraması:** 360/375/390/430 TR + 390 EN, on bir ekran (`asama1/once-sonra-*.jpg`, özet `ozet-yan-yana.jpg`). Yeni kırpılma, taşma ya da satır kırılması yok. Tek fark 390 EN Market'te salınan kartın fiyat etiketi (ölçümde 2 satır, görüntüde sorun yok). Önceden var olanlar: Ayarlar anahtarları 58×34 (dokunma alanı `::after` ile büyütülmüş), Profil'de uzun ad kısaltılıyor.

**Kalan eski ikon ve işaretler (değişeceği aşama):**
- Sekme çubuğu satır içi SVG'leri → Aşama 2.
- `TUR_IK` Market rozetleri → Aşama 3.
- `yildiz`, `tik`, `oynat`, `geri`, `duraklat`, `ev`, `bastan`; oyun içi `metre`, `hiz`, `akis`, `kanca`, `su`, `nisan`, `alev`, `yeni`; `og-*`; 25 INTRO çizimi; `game.js` mini glifleri → Aşama 4.
- `HR_IK` harita işaretleri ve kalan satır içi SVG'ler (yenile, Kapışma) → Aşama 5.
- Metin işaretleri: `›` (Tam tablo ›, harita ›, Oyna ›, Kapışma yön okları), `‹ Geri` → D çizgisi ok ikonu, Aşama 4–5. `× − ÷ · ©` tipografi olarak kalır (Baloo 2 ve Figtree'de var). Emoji yok.

## 13 · Uygulama durumu · Aşama 2 (v0.99.74, Görev 18, 08/12/2026)

**Ana ekran E + D** (`screens.js` → `eDuzenKur`, CSS `arayuz.css` "v0.99.74" bölümü). Bugünkü düğmeler kimlikleri ve olaylarıyla yeni yerlerine taşındı; `?eski=ana` (ya da `?eski=1`) taşımayı yapmaz, eski Askıda Menü olduğu gibi kalır.

| Giriş | Eski yer | Yeni yer |
|---|---|---|
| OYNA (`dokunBtn`) | ortada askıdaki büyük tabela + altında bölüm etiketi | altta geniş kor düğme (64 px; kısa ekranda 56) |
| Bölüm bilgisi ve harita (`.a-bolum`, `oynaHedef`) | OYNA'nın altındaki krem etiket | üstte başlık: "71. BÖLÜM", bölüm adı (Baloo 2 32), "bölge · n/m · hedef noktaları · harita ›"; dokununca harita |
| Sarnıç yol çipi (`yolDegis`) | bölüm etiketinin yanında ikinci askı | başlığın içinde (aynı `.a-bolum`) |
| Günlük (`yanGunluk`) | sol üst askılı kart | sol madalyon üstte (yıldızlar, hak, "bugün n/10" altın) |
| Bugün / Görevler (`anaGorevBtn`) | sol ikinci askılı kart, köşede pass basamak rozeti | sol madalyon altta; görev ödülü noktası köşede (pass rozeti şeride geçti) |
| Haftalık (`yanHaftalik`) | sağ üst askılı kart | sağ madalyon üstte |
| Dolap (yeni, `eDolap`) | yoktu (Koleksiyon sekmesi) | sağ madalyon altta → Koleksiyon |
| Çıra (`eCira`) | duvar halkasında küçük, dokunulmaz | sahnenin ortasında %22, dokununca Koleksiyon |
| Kapışma (`kapismaBtn`, rozet, rank kalkanı, "Yeni: Kapışma!") | sağ ikinci askılı kart | OYNA'nın sağında 64 px VS paneli; balon ve rozet üstünde |
| Pass / Ödül | Bugün kartının köşesindeki basamak rozeti | OYNA'nın üstünde Kış Işığı şeridi (`ePass`): basamak/toplam, çubuk, "Ödül hazır"; kilitliyken açılış bölümü yazar |
| Profil, ateşböceği +, altın, Ayarlar | üst ahşap şerit | aynı yer (şeffaf üst satır) |
| Sekme çubuğu | 5 sekme, ortada yükseltilmiş OYNA | 60 px, 5 eşit sekme, hep etiketli; edilgen D çizgi, seçili E dolu + kor çizgi; nokta ve kilit köşede |
| "Yeni: …" balonları, bildirim noktaları, kademeli kilitler | kart köşeleri | madalyon/panel köşeleri; `ozElemanlar` listesine `ePass` eklendi (`gorev` ile 5. bölümde açılır; kilit yazısı "Sezon") |
| İlk girişteki ad ve dil seçimi | ana ekrandan önce | değişmedi |

**Kapışma'nın yeri.** OYNA'nın sağında, aynı sırada 64 px panel. Gerekçe: Kapışma bir oynama yolu; OYNA'nın yanında tek bakışta "oyna ya da kapış" seçimi olur. Yan madalyonlar simetrik günlük işler olarak kalır (sol Günlük · Bugün, sağ Haftalık · Dolap); Dolap kararı korunur; OYNA tek kor vurgu kalır (VS koyu panel, kırmızı çıkartma). Görüntü `asama2/ana-390x844.jpg`.

**Arka plan.** `game.js` → `onizleme(n, w, h, 0.25, D)` sıradaki bölümün geçişin ilk karesindeki görüntüsünü (duvar, bölge süsleri, halkalar, ateşböcekleri, hedef, su; Çıra ve ip yok) 1/4 çözünürlükte bir kez çizer, oyunun durumunu geri koyar; `eArkaCiz` 1/8'e indirip `#anaArka`'ya büyütür (doğal bulanıklık), üstte karartma ve alt degrade. Bölüm ya da ekran boyu değişince yeniden.

**Geçiş B** (§10'daki zaman çizelgesi): giriş 900 ms, dönüş 700 ms; `tau` 0 → 900. Ana ekran öğeleri: üst satır −96 px, başlık −24 px, yanlar ±120 px (0–280 ms), şerit + OYNA + sekme çubuğu kamerayla aşağı ve 260–520 ms'de söner, arka plan 100–800 ms'de söner. Kamera `cam = camRef + D · (1 − e(tau / 820))`, D = 0,32 ekran (Hikâye); Günlük ve Haftalık'ta D = 0 (zemin), Çıra zemine iner, ipi söner. Çıra ve ip yalnız ana ekran tuvalinde çizilir (oyun `gecis` boyunca kendininkini çizmez, motor adım atmaz). Uzun ekranda (oran > 2,3) oyun tuvalinin üst ofseti `gecisBilgi().ofset` ile hesaba katılır.

**Atlama ve ölçüm.** İkinci dokunuş, tuş ve Android geri tuşu sona atlar. İlk kare ısınma sayılır (oyun tuvalinin ilk çizimi); sonra ilk 100 ms'de iki kare 24 ms'yi ya da bir kare 50 ms'yi geçerse sona atlanır. Plan "bir kare > 24 ms" diyordu; başsız Chrome'da 1× hızda bile her ilk girişte tek bir 25–33 ms kare görüldü, bu kuralla geçiş hiç oynamazdı. Ana ekran katmanları baştan ayrı katmanda (`will-change`), geçişte düzen okunmaz. `?gecis_olc=1` yavaş karede atlamaz (ölçüm için).

**Kare süresi ölçümü** (başsız Chrome, 390×844, DPR 2, yazılımla çizim; `?gecis_olc=1` ile atlamasız; rAF aralığı, ms; başsız Chrome 120 Hz zamanlayıcıyla çalıştığı için 1×'te ortalama ~9 ms):

| Durum | Giriş: kare · ort · p95 · en uzun | Dönüş: kare · ort · p95 · en uzun | Atlamalı (normal) |
|---|---|---|---|
| Hikâye, CPU 1× | 104 · 8,9 · 8,5 · 33 | 73 · 10,0 · 16,8 · 33 | oynar (102 kare, en uzun 42) |
| Günlük, CPU 1× | 105 · 8,8 · 8,5 · 33 | 76 · 9,6 · 16,7 · 33 | oynar (94 kare; kimi koşuda atlar) |
| Hikâye, CPU 4× | 52 · 21,9 · 33 · 208 (ısınma karesi) | 41 · 20,2 · 58 · 92 | girişte atlar (~0,3 sn), dönüş oynar |
| Günlük, CPU 4× | 52 · 27,8 · 42 · 500 (ısınma) | 50 · 15,7 · 33 · 67 | girişte atlar, dönüş oynar |
| Hikâye, CPU 6× | 41 · 36,0 · 117 · 542 | 32 · 29,0 · 58 · 192 | ikisi de atlar |
| Günlük, CPU 6× | 31 · 46,1 · 83 · 450 | 33 · 27,9 · 75 · 192 | ikisi de atlar |

İlk ölçümde 1×'te bile her ilk girişte 33–50 ms'lik birkaç kare vardı ve geçiş atlanıyordu; ana ekran katmanlarını baştan ayırmak (`will-change`), ilk kareyi ısınma saymak ve geçişte düzen okumamak (tuval ölçüsü bir kez, `offsetParent` yerine `hidden`) bunu giderdi. 4× ve 6× yavaşlatmada atlama kuralı beklendiği gibi çalışıyor: geçiş kesilip bölüm başlıyor. Gerçek telefonda ölçüm `telefon-testi.md` §93.

**Geçiş olmayan yollar (eski kesme):** Kapışma (VS → pencere → maç perdesi), haritadan bölüm, sonuç kartında Tekrar ve sonraki bölüm, açık pencereden (hak videosu) başlayan koşu, Hikâye sonuç kartındaki "Bölümler". Hareket azaltmada hiç geçiş yok.

**Bilinen eksikler:** Kapışma'ya OYNA'dan perdeye geçiş Aşama 5'te. (v0.99.75'te giderildi: pass şeridinde sıradaki ödülün çizimi; "Yeni" balonları hiçbir yazı, sayı ya da çubuğu örtmüyor, bkz. §13.1.)

**Görüntüler** (`asama2/`, gerçek uygulamadan, başsız Chrome): `ana-<boy>.jpg` ve `-en` (360×640, 375×667, 390×844, 430×932), `durum-*.jpg` (yeni oyuncu kilitleri TR ve 360 EN, sezon arası, ödül hazır, uzun ad 360/390, çevrimdışı, Sarnıç iki yol ve Sarnıç yolu, uzun ekran 390×1000), `gecis-hikaye-giris.jpg` ve `gecis-hikaye-donus.jpg` (kare kare), `gecis-gunluk-giris.jpg`, `gecis-uzun-ekran-390x1000.jpg`, `kapisma-akis.jpg` (pencere → maç → sonuç → ana ekran, eski kesme), `bolum1-el-rehberi.jpg`, `once-sonra.jpg` (v0.99.73 ve v0.99.74, 360/390/430), `eski-ana-karsilastirma.jpg` (`?eski=ana`).

**Capacitor paketi (`www/`):** bu sürümde yeniden üretilmedi (git dışı). Üretmek için `npm run paket` (`tools/paket-hazirla.js`), Android'e aktarmak için `npm run paket:android`.

### 13.1 · Görev 19 A düzeltmeleri (v0.99.75)

**"Yeni" balonları.** Kural: hiçbir "Yeni" balonu ya da rozet etiketi başka bir öğenin yazısını, sayısını ya da çubuğunu örtmez. "Yeni: Kapışma!" VS panelinin üstünde, sağa hizalı; balon görünürken OYNA sırasına 30 px (kısa ekranda 28) üst boşluk verilir, balon bu boşlukta durur (`screens.js` → `kapYeniYer`, sınıf `.e-alt.kap-yeni-var`; VS'ye dokunulup balon kalkınca boşluk da kalkar). Sarnıç yol çipindeki "Yeni" çipin sağında, dikey ortada. "Ödül hazır" şeridin üst kenarının üstünde (alt kenarı şeride 2 px biner), ödül çiziminin hizasında. Ölçüm: her balonun `getBoundingClientRect`'i ana ekrandaki ve sekme çubuğundaki bütün metin düğümlerinin (Range) kutularıyla, pass çubuğu, ödül çizimi ve kilit rozetleriyle karşılaştırıldı; dört boy × TR/EN, Sarnıç ve ödül hazır durumlarında kesişme 0 (v0.99.74'te Kapışma balonu × pass çubuğu, ölçüm aracı bunu buluyor).

**Sıradaki ödül çizimi** (`screens.js` → `passSiradaki`, `passOdulCiz`): kaynak `KuyuPass.durum().adimlar` (`G.passDurum`). Seçim: ödül hazırsa alınmamış ilk basamağın ödülü; değilse bir sonraki basamağın; pass kilitliyse 1. basamağınki (soluk); şerit tamamsa tik. Bir basamakta birden çok ödül varsa görünüm (eşya) önce; pass alınmışsa ücretli şeridin ödülü de adaydır (ön sezonda ücretli şerit yok). Çizim: eşya → pass ve Market ekranındaki gerçek çizim (`resim(it)`, `karakter.js`); içeriği yazılmamış görünüm → "?"; ateşböceği, altın, kutu → E ikonu (32) + sayı rozeti. Son basamakta altın halka, hazırda kor halka ve salınım (hareket azaltmada durur). 40 px (kısa ekranda 34), şeridin içinde: dokunma alanı şeridin kendisi (tam genişlik × 56/48 px), davranış aynı. Şeridin `aria-label`'ına "sıradaki ödül: …" eklenir.

## 14 · Uygulama durumu · Aşama 3 (Görev 20, 08/12/2026)

Kaynak: 4. tur taslağı (`tur4/rapor.md`, `tur4/pano4.*`), Fable onayı: Market B + Koleksiyon A, geçiş G2 "Makara".

### 14.1 · Market B (v0.99.77)

- **Yapı.** `screens.js` → `m3Kur` açılışta `#ekDolap`'ı kurar (`askida` sınıfı kalkar, `e3` gelir; `#dolapBaslik`, `#dolapBakiye` kimlikleri kalır), `m3Render` her `renderMarket` çağrısında içeriği yazar. Ekonomi çağrıları (`G.*`) aynı; yalnız görünüş ve yazı. `?eski=1` (`KuyuGorunum.eski`) eski Market'i açar; bu sınıflar hiç eklenmez.
- **Nadirlik** renk + biçim + yazı: Sıradan daire, Nadir eşkenar dörtgen, Destansı altıgen, Efsane yıldız, bölge ödülü bayrak, başlangıç küçük daire (`ND_YOL`, `.nd-*`). Renk körlüğünde biçim yeter; yazı her zaman büyük harf (`yerKod` ile Türkçe İ).
- **Durum hapı** (`durum3`): fiyat; yetmezse soluk (`.fy.yetmez`); KUŞANILDI, SENDE, IŞIK n, lig adı, SEZON, ETKİNLİK, BÖLGE, HAFTASI GELİNCE (Efsane haftası değilken; eski "HAFTANIN ÜRÜNÜ OLUNCA" sığmıyordu). İndirimde eski fiyat üstü çizili.
- **Ürün sayfası** (`urunAc3`): nadirlik · tür satırı sola hizalı; düğme "AL · fiyat" (`tx('AL · {f}')`; eski "AL" anahtarı pass'te "CLAIM" olduğu için ayrı anahtar), altında "Bakiyen a → b" (ekran okuyucuya tam cümle). Yetmezse "n eksik" + "Nereden kazanılır?" kutusu + "Video izle, +n" (alınca sayfa kapanır, ödül sonrası aynı ürünle yeniden açılır). Sende olanda KUŞAN. Satın alınca sayfa kapanmaz: başarı durumu ("Alındı ve kuşanıldı", tik, "Koleksiyon'da gör", Tamam), ateşböceği parçacıkları (`bocekUcur`). İki adımlı onay yok; `#urunAl` 700 ms içinde ikinci dokunuşu yok sayar.
- **Kutu sonucu ve video pencereleri:** `#kutuKatman.e3`, `#videoKatman.e3` panel (ipler ve tabela kalktı; giriş kayarak, salınım yok), kutu açılınca kutu çizimi kaybolur, çıkan eşya 104 px küçük resim + nadirlik rozeti + KUŞAN. Reklam gelmezse (`yuklenemedi`) aynı pencerede "Video şu an yok" + "Şu an reklam yok. Biraz sonra yine dene." + Tamam; ödül yok, hak harcanmaz.
- **Hareket:** büyüme ve yakınlaşma yok. Kartlara dokununca salla (`kutla`), haftanın ürünündeki Çıra sallanır (RAF yalnız Market açıkken). Hareket azaltmada geçiş ve parçacık yok.
- **Ölçüler:** kart, çip ve düğmeler ≥44 px; 360×640, 375×667, 390×844, 430×932 TR ve EN'de taşma, kesik yazı ve küçük dokunma alanı denetimi temiz (başsız Chrome, `getBoundingClientRect`).

### 14.2 · Koleksiyon A ve G2 "Makara" geçişi (v0.99.78)

- **Yapı.** `screens.js` → `k3Kur` açılışta `#ekKoleksiyon`'u kurar (`askida` kalkar, `e3` gelir; `#kolSay`, `#kolSekmeler`, `#kolIzgara` kimlikleri kalır), `renderKol` yeni görünüşte `k3Render`'a gider, `kolBaslat` → `k3Baslat` (tuval yalnız Koleksiyon açıkken ya da geçişte çizilir). `openKol(tur, id)` aynı (pass, Market başarı durumu, ana ekran). `?eski=1` eski Koleksiyon.
- **Sahne:** bütün ekranın arkasında tek tuval: ışık konisi, ateşböcekleri, sıcak parıltı, kanca + halka + ip + Çıra. Çıra boyu `r = max(28, min(78, sahne × 0,27, genişlik × 0,2))`: 390×844'te 78, 430×932'de 78, 375×667'de ~63, 360×640'ta ~56. Seçilen eşya `G.gorunumIle` ile Çıra'nın üstünde; Uçuş izi sekmesinde salınım 0,42 rad ve son ~1 sn'nin izi (açıdan hesaplanır), Alev sekmesinde alev, Çerçeve/Rozet sekmesinde `susOnizle` (saydam zemin). Dokununca savrulma (`k3Itki`), göz parmağı izler. Hareket azaltmada salınım ve iz yok.
- **Bilgi satırı** (`k3Bilgi`): nadirlik rozeti · tür, ad, tek eylem: Kuşan (birincil), Çıkar (ikincil; başlangıç görünümüne döner, başlangıç görünümünde yok), "Market'te · fiyat" (ikincil; satıştaysa). Altında her zaman açıklama kutusu: Işık (seviye + ilerleme çubuğu + "a / b ateşböceği toplandı"), lig (+ Haftalık bağlantısı), sezon (+ Sezona git), bölge/etkinlik, Efsane haftası dışında (düğme yok), satılık ("Bakiyen yetiyor", "n eksik", "Bugün vitrinde, video ile %50"), sende ("Başlangıç görünümü.", karakterde "Aynı boyut ve hız, yalnız görünüş.", çerçeve/rozette "Profilinde ve Kapışma kartında görünür.", diğerlerinde "Kuşanınca oyunda da görünür.").
- **Şerit kartı** 88×112 (kısa ekranda 100): nadirlik biçimi sol üstte, tik (kuşanılı) ya da kilit sağ üstte, küçük resim, ad (2 satır), sende değilse kısa neden (fiyat, HAFTASINDA, IŞIK n, LİG, SEZON, ETKİNLİK, BÖLGE; 700 px altı yükseklikte gizli, neden bilgi satırında). Seçili kart kor halkalı.
- **"Yeni" rozeti:** sahip olunan ama Koleksiyon'da henüz seçilmemiş eşya kartın üst ortasında kor nokta, türünün çipinde de nokta. Kayıt `save.kolGor` (görülen kimlikler); alan yoksa o anki sahip listesiyle başlar (eski oyuncuda nokta yağmuru olmaz). Seçince, Kuşan'da ya da `openKol(tur, id)` ile açılınca görülmüş sayılır. Ekonomi kayıtları değişmez.
- **G2 "Makara" geçişi** (`kolGecis`, 680 ms): giden ekranın Çıra'sı ipiyle yukarı çekilir (0–0,42, kübik giriş), giden bloklar kayar ve söner (üst −12 px, başlık −16, sol −48, sağ +48, alt +40), 0,45'te ekran değişir (sekme kayması yok), gelen Çıra yukarıdan iner (0,45–1; gidişte sönümlü yay ve salınım, dönüşte kübik çıkış), gelen bloklar 24 px aşağıdan gelir. Ana ekran → Koleksiyon: Çıra ya da Dolap madalyonu; dönüş: Koleksiyon'dayken alttaki Oyna. Ölçeklenme yok. Geçiş sürerken ilk dokunuş geçişi bitirir (yutulur). Açık pencere, OYNA geçişi ya da hareket azaltmada anlık açılır.

### 14.3 · Takılar ve küçük resimler (v0.99.79)

- **Yer:** `js/karakter.js`. `kalinlik(r)` = `min(4, max(1, r × 0,11))` (bütün kontur, gövdeler dahil; göz konturu en çok 3 px), `ayrinti(r)`: r < 16 → 0, 16–50 → 1, > 50 → 2. `ciz()` d = 0'da eski yolu aynen izler (oyun içi CFG.R 11, Kapışma koşusu). `KK.kur({ eski: true })` (`?eski=1`, `game.js`) ayrıntıyı 0'a, konturu sınırsıza çeker.
- **Kural:** kontur `KONTUR` en çok 4 px; iki ton: yolun içine kırpılmış `rgba(26,15,46,.30)` gölge (sağ alt); tek parlama sol üstte (`rgba(255,255,255,.4–.6)`); d = 2'de ince iç çizgi ve doku (örgü, saçak, perçin, tüy, dikiş), gözde küçük parıltı.
- **Takılar:** atkı (`atki`), Baş (`BAS_YENI`: bere, kask, silindir, kulaklık, taç), Yüz (`YUZ_YENI`: gözlük, bıyık, monokl, maske, kayak), Sırt (`sirtYeni`: pelerin, kanat). Yerleşim tabloları (`GOZ`, `BAS`, `ATKI`) aynı; yeni takı eklenirken önce eski (d = 0) işlevi, sonra yeni işlev yazılır.
- **Küçük resimler** (`screens.js` → `resimYeni`, 76 × 76, 2×; `?eski=1` eskisi): ip: halkadan inen örgülü ip (kontur 10 / renk 6,4, gölge çizgisi, bükülme çizgileri, tek parlama), ucunda küçük kanca; kanca: 8 yöne kaydırılmış koyu kopya kontur olur, sağ alt yarı gölge tonu, sol üstte parlama şeridi, kısa keten ip; uçuş izi: incelen, kuyruğa doğru solan iz (gökkuşağı ve kuzey ışığında renk geçişi), ucunda oyun içi boyda Çıra; renk: Çıra + rengin boya damlası (iki ton `renk2`, kontur, parlama). Karakter, Baş, Yüz, Sırt küçük resimleri r 19–21 ile `ciz()`'den (d = 1).

### 14.4 · Görev 21 A düzeltmeleri (v0.99.80)

- **Koleksiyon sahnesi, kısa ekran:** `k3Olcu` r'yi ayrıca `(sahne yüksekliği − 30) / 3,48` ile sınırlar. Böylece en uzun başlığın tepesi (Çıra merkezinin ~2r üstü: silindir, bere ponponu) ile halkanın altı arasında en az ~16 px ip kalır. 360×640'ta r ~51 (önce ~56), 375×667'de ~58 (önce ~63), 390×844 ve 430×932'de 78 (aynı).
- **Market ürün sayfası önizlemesi:** `urunOnizle3` Koleksiyon sahnesinin ortak çizimini (`asiliCira`: ışık parıltısı, iz, alev, ip, kanca, halka, Çıra) kullanır. Boy panelden: `r = min((h − 43) / 3,3, genişlik × 0,2)`; 150 px panelde r ~32, 180 px panelde ~42. Hafif salınım (uçuş izinde geniş salınım ve iz), büyüme yok, hareket azaltmada durur. `?eski=1` eski `onizlemeCiz`.
- Görüntü: `asama3/g21-ip-onizleme-4boy.jpg` (360 TR, 375 EN, 390 TR, 430 EN; silindir, bere, ürün sayfası). Ölçülen r: Koleksiyon 51 / 58 / 78 / 78, ürün önizlemesi 32 / 32 / 42 / 42.

## 15 · Uygulama durumu · Aşama 4 (Görev 22, 08/12/2026)

Yaklaşım ve kararlar `asama4/yaklasim.md` (Törehan 08/12: sonuç kartı B, HUD A, tanıtım C, Kapışma sonucu Aşama 5, duraklatmada sık madalya satırı, bölge kâğıdı panele, 1–3. bölümde rozet adları kalır). Geri dönüş `geri-donus-v0.99.81`. Karşılaştırma `?eski=oyun` (yalnız oyun içi) ya da `?eski=1`: `js/gorunum.js` → `oyunEski`; yeni görünüş `html.oyun4` altında.

### 15.1 · HUD ve duraklatma (v0.99.82)

- **HUD:** bölüm adı 12 px etiket (kutusuz, koyu gölgeli). Rozetler ince hap: 32 px, `rgba(26,20,48,.86)` zemin, 2 px `--g-k` kontur, üst ışık; bulanık gölge ve `backdrop-filter` yok. İkon D çizgisi 16 px (soluk); kazanılan madalya kor çerçeve + E dolu ikon 20 px (`game.js` → `hudIk`). Sayı Figtree 800 15/20 tabular. Akış sürerken çerçeve yarı kor, glif kor. Kaçan Kusursuz soluk (.55). 1–3. bölümde rozet adı 12 px.
- **Günlük, Haftalık, Kapışma:** puan ya da süre ortada üstte hap (Figtree 800 22/26 tabular); rozetler hapın altına iner (`.serit:has(> #puan:not([hidden]))`). Taslaktaki "süre rozet satırında" yerine bu yol seçildi: Haftalık'ta puan + üç rozet 360 px'e tek satırda sığmıyor; iki modda aynı düzen kalsın.
- **Duraklat düğmesi:** 44 px daire, D duraklat glifi.
- **Duraklatma:** panel kartı (r 20, ip ve eğik tabela yok; açılırken 18 px kayarak solar, büyüme yok; hareket azaltmada anlık). Başlık Baloo 2 24. Bilgi satırı 12 px (Hikâye'de bölüm · metre; Günlük/Haftalık'ta bugünkü satır). Hikâye'de sık madalya satırı (`madalyaSik`: ikon + değer, ad ekran okuyucuda; kazanılan kor çerçeveli, kaçan soluk). Devam et birincil (kor, 56), Baştan başla ikincil (krem, 48), Ana menü üçüncül (panel, 48; mavi kalktı). Dişli 44 px daire, açıkken kor. Ayarlar alt görünümü aynı işlevle, satırlar panel diline.
- **İkonlar (`js/ikon.js`):** E `kanca`, `akis`, `yildiz`; D `kanca`, `akis`, `metre`, `hiz`, `sure`, `su`, `alev`, `duraklat`, `bastan`, `ev`, `geri`, `yildiz`. D çizgisi 18 px ve altında 4,6 birim (~1,5 px). Oyun ekranındaki `data-ik` düğmeleri D çizgisiyle (`dataIk`).
- **Dokunulmayan:** canvas'taki güç göstergesi (`drawGucHud`) ve mini yazılar; Kapışma'nın "Maçtan çık?" panosu ve sonuç kartı (Aşama 5).
- **Hikâye kâğıdı:** duraklatma açıkken "Yeni bölge" / "Günün kuralı" kâğıdı gizlenir (360×640'ta kartın başlığını örtüyordu); v0.99.84'te kâğıt panele taşındı, kural kaldı (panel kâğıt da üstte, kısa ekranda başlığı örter; §15.3).
- **Ayarlar anahtarları:** görünür boyut 58×34 aynı; görünmez `::before` ile dokunma alanı 66×48.
- **Kare süresi (yerel, başsız Chrome 390×844; 600 kare `KuyuDebug.kare` ortalaması ve rozet satırını 1000 kez yeniden yazıp yerleşim; ms):**

| Ölçüm | v0.99.81 | v0.99.82 |
|---|---|---|
| 34. bölüm kare (3 ölçüm) | 0,569 · 0,540 · 0,404 | 0,572 · 0,535 · 0,420 |
| 34. bölüm HUD yazımı | 1,77 · 1,84 · 1,19 | 2,09 · 1,47 · 1,32 |
| Günlük kare (2 ölçüm) | 0,324 · 0,378 | 0,336 · 0,383 |
| Günlük HUD yazımı | 0,84 · 1,20 | 0,87 · 1,29 |

Fark gürültü içinde. HUD yalnız değer değişince yazılır (`lastHud`), yani karede değil olayda. Telefonda ölçüm telefon testi §101'de.

Gerçek oyun görüntüleri: [360×640 TR](asama4/uygulama-82-360x640_tr.jpg), [430×932 EN](asama4/uygulama-82-430x932_en.jpg) (2. bölüm, 34. bölüm akış, duraklatma, Günlük, Haftalık, Kapışma).

### 15.2 · Sonuç kartları (v0.99.83, karar 1 B)

- **Kapsam:** Hikâye (`showLevelResult`), Günlük / Haftalık / Meydan / Sarkıt denemesi (`showEndlessResult`), Sarnıç denemesi (`yuzSonuc`); devam teklifi yalnız panel rengine. Kapışma sonuç kartı (`kap-sonuc`) Aşama 5'te: yeni kurallar yalnız `#kart.o4s` sınıfında, Kapışma kartı bu sınıfı almaz.
- **Kart:** panel kartı (r 20, 2 px kontur, taban gölge), alttan kayarak açılır; ip, kanca ve krem tabela kalktı. Arkada sahne `rgba(11,7,20,.5)` ile kararır, bulanıklık yok.
- **Çıra:** kartın sol üstünde, kartın kenarındaki halkada asılı (`sonucCira` + `sonucCiraBasla`: 72×92 canvas, `KuyuKarakter.ciz` r 22, kuşanılan görünüş). Yavaş salınır; hareket azaltmada durur; kart kapanınca ya da değişince döngü biter.
- **Üst:** 12 px büyük harf üst satır (bölüm, mod, tarih, deneme), başlık Baloo 2 32/36 (yükseklik < 700'de 24/28) ve E yıldızlar (kazanılmamış D, `yildizO4`).
- **Ödül / puan:** E ateşböceği 32 + Baloo 32 sayı (sayarak gelir) + REKOR kor hap. Hesap satırı 12 px; v0.99.84'ten beri en çok iki satır, üç noktayla kesilmez (v0.99.83'te tek satır + dokununca açılırdı, kesik yazı kuralına aykırıydı).
- **Madalyalar:** sık satır (`madalyaSonuc` → `madalyaSik(L, true)`): kazanılan E 28 + kor çerçeve, kazanılmamış D 24 soluk; ad ekran okuyucuda. İlk kez kazanılan madalyada YENİ kor rozeti; fenere dönüldüyse "n kez fenere döndün" 12 px. Madalya sesleri aynı.
- **Satırlar:** bölge sonu, kazanımlar (en çok 2, fazlası "+n"), seri ödülü, pass, Market kısa yolu, açılış yolu, skor tablosu aynı panel satırı (44 px, `rgba(11,7,20,.35)`, 2 px kontur). Kor çerçeve yalnız öne çıkanlarda (bölge sonu, açılış, seri, "sen" satırı).
- **Pass satırı:** çubuk 8 px kor; basamak yazısı (3/150) çubuğun dışında, taşma yok. Kimlikler (`psDolu`, `psYazi`, `psNo`) aynı, `passOynat` değişmedi.
- **Düğmeler:** birincil kor 56 (kısa ekranda 52), iki üçüncül panel 48; `.sonuc-dugmeler` kartın altına yapışık (`position: sticky`). Kart ekrandan uzunsa içerik düğmelerin arkasından kayar, düğmeler hep görünür.
- **Ölçü (kart yüksekliği, px; düğmelerin alt kenarı / ekran):**

| Boy | Hikâye | Günlük | Haftalık | Uzun kart (4 ek satır) |
|---|---|---|---|---|
| 360×640 TR (v0.99.82) | 596, düğme 649/640 (kesik) | 578, 631/640 (kaydırma) | 549 | 798, 851/640 |
| 360×640 TR (v0.99.83) | 528, 612/640 | 528, 612/640 | 528 | 686, kayar, düğme 614/640 |
| 360×640 EN | 528 | 556 | 556 | 686, düğme 614/640 |
| 375×667 TR / EN | 528 / 528 | 528 / 540 | 528 / 556 | 686, düğme 641/667 |
| 390×844 TR / EN | 558 / 558 | 542 / 578 | 542 / 594 | 724, kaydırmasız |
| 430×932 TR / EN | 558 / 558 | 526 / 578 | 542 / 594 | 724, kaydırmasız |

- **Kare süresi:** sonuç kartı koşu bittikten sonra açılır; koşu sırasındaki kareye etkisi yok. Kart açıkken yalnız 72×92 Çıra canvas'ı çizilir (ana ekrandaki askı Çıra'sı gibi).

Gerçek oyun görüntüleri: [360×640 TR](asama4/uygulama-83-360x640_tr.jpg), [430×932 EN](asama4/uygulama-83-430x932_en.jpg) (Hikâye ilk geçiş, bölge sonu, tekrar, Günlük, Haftalık, Sarnıç denemesi).

### 15.3 · Tanıtım, sönme, asılı etiketler, bölge kâğıdı (v0.99.84, karar 3 C ve 6)

- **Tanıtım kartı (koşu başı, `kartAc`):** panel kartı alttan (r 20, en çok 400 px; arkada `rgba(11,7,20,.5)`, bulanıklık yok); eğik rozet yerine 12 px kor üst etiket (YENİ, iki öğede YENİ · 2); başlık Baloo 2 24, cümle 15/20 soluk; "Başla" kor 56 birincil (kısa ekranda 52). Nesne: 64 px karo içinde INTRO çizimi + başlık + cümle (karar 3 C). Dört kural (su, su izliyor, boş yan, el yorulur) kartın üstünde 240×124 sahne alır (`SK_SAHNE.kural`: sönme kartının halka / Çıra / su parçalarıyla, kontur `#1a0f2e`); tek kurallı kartta ikon karosu gizlenir, iki satırlı kartta kural satırı ikonunu korur. Ne zaman çıktığı, en çok iki satır, 0,6 sn koruma, Kapışma makara kartı aynı.
- **Sönme kartı (`sonmeKartBak`):** aynı panel kartı; SÖNDÜN 12 px kor üst etiket, sahne aynı (kontur `#1a0f2e`), Baloo 24 başlık, "Tekrar dene" birincil. Koruma, geri tuşu, müzik kısma aynı.
- **Asılı etiket, kurtarma etiketi, sönme hatırlatması, 1. bölüm çipi:** koyu hap (`rgba` panel, 2 px `#1a0f2e` kontur), 12 px Figtree 800, ikon 24 px daire içinde, kor YENİ rozeti; ip krem 2 px. Konum, süre (2,5 sn / 3 sn), en çok 2 koşu kuralı aynı. Oyunu durdurmaz.
- **Bölge ve günün kuralı kâğıdı (karar 6):** panel kartı (r 20, 2 px kontur), başlık 12 px kor büyük harf, metin krem 14/19; bant ve krem kâğıt kalktı, yeri (`top: 84px`) ve süresi aynı. Duraklatma açıkken gizlenme kuralı kaldı: panel kâğıt da üstte durur ve 360×640'ta duraklatma kartının başlığını örter.
- **Sonuç kartı açılırken bekleyen açıklamalar** (bölge, Alevlendin, Halka ustalığı …, `kartErtele`): yeni görünüşte üstte ayrı kâğıt olarak açılmaz; kartın içinde düğmelerin üstünde panel satırı olur (`sonucKagit`: 12 px kor başlık + 13 px metin, `role=status`). Eski görünüşte (`?eski=oyun`) eski yol aynı.
- **Sonuç kartı açıkken HUD:** bölüm adı, rozetler, "3 yıldız için …", "Sıradaki: …" ve puan hapı gizlenir (`visibility: hidden`; hepsi kartta var), duraklat düğmesi kalır. 360×640'ta Çıra'nın halkası ve ipi artık üst satırlara binmez.
- **Üç nokta yok:** ödül / puan hesap satırı en çok iki satır (`text-wrap: balance`), `sonucHesapBagla` kalktı. Ekran denetimine `ucnokta` kuralı eklendi: hesaplanmış `text-overflow: ellipsis` ile taşan ya da kendi metni "…" / "..." ile biten her görünür öğe işaretlenir. Sonuç: 4 boy × TR + EN, 8 koşu × 13 denetlenen görüntü (104), 0 bulgu.
- **Test kancaları (yalnız `KuyuDebug`, kayda yazmaz):** `tanit([..])`, `sonmeGoster(neden, hatir)`, `etiket(ad, yeni)`, `ertele(baslik, metin)`.
- **Dokunulmayan:** INTRO çizimleri yeniden çizilmedi (karo içinde aynı çizim); güç göstergesi (`drawGucHud`) canvas çizgileri yarı saydam renkli, koyu kontur yok, değişmedi; mini yazılar; Kapışma harita şeridi ve sonuç kartı (Aşama 5).

- **Ölçü (v0.99.84, sonuç kartı yüksekliği px; düğmelerin alt kenarı / ekran; HUD "3 yıldız için" satırı her boyda gizli):**

| Boy | Hikâye | Günlük | Haftalık | Uzun kart (2 açıklama + Halka ustalığı satırı) |
|---|---|---|---|---|
| 360×640 TR / EN | 442 / 442 | 544 / 556 | 528 / 556 | 662 / 680, kayar, düğme 614/640 |
| 375×667 TR / EN | 442 / 442 | 528 / 540 | 528 / 556 | 662 / 662, kayar, düğme 641/667 |
| 390×844 TR / EN | 470 / 470 | 542 / 578 | 542 / 594 | 694 / 694, kaydırmasız |
| 430×932 TR / EN | 470 / 470 | 526 / 578 | 542 / 594 | 676 / 694, kaydırmasız |

Ekran denetimi (küçük dokunma alanı, kesik yazı, taşma, üç nokta): 8 koşu × 13 denetlenen görüntü (104), 0 bulgu. Karşılaştırma `?eski=oyun` 360×640 TR: eski bulgular aynı (`kesik .ps-cubuk`, 40 px düğmeler, Hikâye kartı düğmesi 649/640).
- **Kare süresi:** tanıtım ve sönme kartı koşu başlamadan ya da koşu dururken, sonuç kartı koşu bittikten sonra açılır; koşu karesine etkileri yok. Asılı etiket ve bölge kâğıdı DOM öğesi, yalnız açılırken yazılır; canvas çizimi (`drawGucHud`, mini yazılar) değişmedi. Koşu karesi v0.99.82 ölçümüyle aynı yol (§15.1).

### 15.4 · Aşama 4 işlev denetimi (`asama4/yaklasim.md` §2, v0.99.82–84)

**HUD (§2.1)**

| İşlev | Durum | Nasıl |
|---|---|---|
| Bölüm adı | korundu | `#baslik` aynı yer, 12 px etiket (v0.99.82) |
| Madalya rozetleri | korundu | `#cipler` aynı içerik (ateşböceği n/N, atış kaldı/kaçtı, akış + alev pip'leri); D 16 glif + 15 px tabular, kazanılan kor + E (`hudIk`) |
| Rozet altı etiketleri | korundu | 1–3. bölümde 12 px ad |
| Bitişli Günlük | korundu | `#puan` süre hapı + `hudHedef` 12 px; metre, akış rozetleri |
| Haftalık / Sonsuz | korundu | puan hapı, metre, akış · çarpan, sıradaki hedef |
| Kapışma | korundu | `kapHud` aynı, hap dili; `#kapRay` harita şeridi değişmedi (Aşama 5) |
| Duraklat | korundu | `#menuBtn` 44 px daire, D glif; sonuç kartı açıkken de görünür |
| Güç göstergesi | korundu | `drawGucHud` süre ve sıra aynı; v0.99.85'te hap dilinde ve rozetlerin altında (§15.5) |
| Mini yazılar | korundu, dokunulmadı | `floatText(..., 'mini')` ≤ 14 px |
| Değişince güncelleme | korundu | `lastHud` anahtarı aynı; tabular sayılar |

**Hikâye bölüm sonu (§2.2, `showLevelResult`)**

| İşlev | Durum | Nasıl |
|---|---|---|
| Başlık + yıldız + YENİ | korundu | Baloo 32 (kısa 24) + `yildizO4` E/D yıldız |
| Bölüm bilgisi | korundu | 12 px üst satır (ad, ilk kez, n. deneme) |
| Ödül satırı | korundu | countUp, REKOR hapı; hesap 12 px en çok 2 satır (v0.99.84; dokununca açılma kalktı, metin tam görünür) |
| Bölge sonu kutusu | korundu | panel satırı, kor çerçeve, aynı metin |
| Madalyalar | korundu | `madalyaSonuc` sık satır, E 28 / D 24, YENİ rozeti, fener sayısı, sesler aynı |
| Yıldız ipucu | korundu | 12 px satır |
| İstatistik çipleri | korundu | süre (REKOR), hız, TAM, TAM kova küçük haplar |
| Kazanımlar | korundu | panel satırı, en çok 2 + "+n" (`kazanimHtml`) |
| Pass satırı | korundu | `passSatir`, `psDolu`/`psYazi`/`psNo` aynı, `passOynat` aynı; 3/150 taşması giderildi |
| Dolap kısa yolu | korundu | `dolapKisaYol` panel satırı |
| Açılış satırı | korundu | `acilisSatirF` panel satırı |
| Sıradaki bölüm | korundu | `#sonrakiBtn` birincil 56 |
| Tekrar / Bölümler | korundu | `dur-iki` iki üçüncül 48 |
| Odak | korundu | sıradaki bölüm düğmesi |

**Günlük / Haftalık / Meydan / Sarkıt (§2.2, `showEndlessResult`)**

| İşlev | Durum | Nasıl |
|---|---|---|
| Başlık | korundu | aynı metinler |
| Alt satır | korundu | 12 px üst satır (mod · tarih · deneme · kalan hak) |
| Puan | korundu | Baloo 32, countUp, REKOR; hesap en çok 2 satır |
| İstatistik | korundu | haplar (süre, metre, akış, hız, tam, zincir, devam) |
| Günün / haftanın yıldızları | korundu | E/D yıldız üçlüsü + hedef satırı + ödül |
| Seri ödülü, donma hakkı | korundu | panel satırı |
| Rekor satırı | korundu | 12 px (en iyi, seri, kalan hak, yeni kuyu süresi) |
| Skor tablosu | korundu | `#skorTablo` panel listesi, "sen" kor; ağ yoksa not |
| Kazanımlar, pass, dolap | korundu | aynı satırlar |
| Birincil | korundu | "Bir daha dene · n hak" / "Yeni koşu" / "Hakları yenile" |
| İkincil | korundu | Hikâye · n. bölüm / Meydan oku / Karşılık ver / Ana menü |

**Sarnıç denemesi, devam teklifi, Kapışma (§2.2)**

| İşlev | Durum | Nasıl |
|---|---|---|
| Sarnıç denemesi (`yuzSonuc`) | korundu | aynı iskelet, madalyalar ve deneme sayacı |
| Devam teklifi (`devamTeklif`) | korundu | işlev aynı, yalnız panel rengi |
| Kapışma sonucu (`kapSonuc`, `kapAgSonuc`) | dokunulmadı | Aşama 5; `o4s` sınıfını almaz |

**Tanıtım ve etiketler (§2.3)**

| İşlev | Durum | Nasıl |
|---|---|---|
| Ne zaman | korundu | `kosuBasiBak` aynı (koşu başı, 1. bölümde yok, en çok 2) |
| Tek kart | korundu | karar 3 C: nesne ikon + cümle, kural sahneyle (v0.99.84) |
| İki satırlı kart | korundu | YENİ · 2, iki satır |
| Dokunma koruması | korundu | 0,6 sn |
| Kapışma makara kartı | korundu | `kap-ust` aynı kart |
| Asılı etiket | korundu | `#ogEtiket` koyu hap, 12 px, kor YENİ; konum, 2,5 sn, en çok 2 koşu aynı |
| Kurtarma etiketi | korundu | aynı dil |
| 1. bölüm el rehberi | korundu | `og-cip` hap, `og-iz` kontur `#1a0f2e`; akış ve hareket azaltma aynı |
| Bölge / günün kuralı kâğıdı | korundu | `#hikayeKart` panel kartı + 12 px kor başlık; sonuç kartı açılırken kartın içinde |
| Sönme hatırlatması | korundu | `#skHatir` koyu hap, aynı sahne, 3 sn |

**Duraklatma (§2.4)**

| İşlev | Durum | Nasıl |
|---|---|---|
| Ne zaman | korundu | `#menuBtn`, Android geri; Kapışma "Maçtan çık?" aynı |
| Başlık + Ayarlar | korundu | Baloo 24, 44 px dişli |
| Bilgi | korundu | 12 px satır + sık madalya satırı |
| Devam et | korundu | birincil kor 56 |
| Baştan başla / Yeni koşu | korundu | ikincil krem 48 |
| Ana menü | korundu | üçüncül panel 48 (mavi kalktı) |
| Ayarlar alt görünümü | korundu | Müzik, Ses, Titreşim, Geri; dokunma alanı 66×48 |
| İp bırakılmaz | korundu | `pauseGame`/`closePause` mantığına dokunulmadı |

**Sönme kartı (§2.5)**

| İşlev | Durum | Nasıl |
|---|---|---|
| Ne zaman | korundu | 1–6. bölüm, ilk düşüş, bir kez |
| Neden | korundu | boş yan / aşağıdaki halka / genel |
| Görünüş | korundu | 12 px kor SÖNDÜN, aynı sahne, Baloo 24, birincil |
| Koruma, geri tuşu | korundu | 0,6 sn, geri kapatır |
| Müzik | korundu | kısılır, ses ve titreşim yok |

Gerçek oyun görüntüleri: [360×640 TR](asama4/uygulama-84-360x640_tr.jpg), [375×667 EN](asama4/uygulama-84-375x667_en.jpg), [390×844 TR](asama4/uygulama-84-390x844_tr.jpg), [430×932 EN](asama4/uygulama-84-430x932_en.jpg) (bölge kâğıdı, tanıtım: nesne, kural + nesne, el yorulur, boş yan; sönme; asılı etiket ve hatırlatma; 1. bölüm rehberi; açıklama satırlı Hikâye sonucu, Günlük, Haftalık, Hikâye).

### 15.5 · Küçük düzeltmeler (v0.99.85, Görev 23 A)

- **Sonuç kartında Çıra:** canvas 72×106 (önce 72×92), `margin: -53px 0 -13px` (kısa ekranda alt -19); halka 7 px yukarı, Çıra 7 px aşağı, kartın yerleşim payı aynı. Halka ile alev ucu arasında ~25 px ip görünür.
- **Oyun nesnesi ikonları (`js/ikon.js` → `n_*`, 25 ikon):** INTRO'daki bütün nesneler E dilinde: koyu kontur `#1a0f2e`, düz dolgu, 48'de parlama ve ayrıntı. Halka biçimli nesneler (ateşböceği, hız, yay, kor, sarkaç, geçit, zincir, fırlatma, yüzen, çark) halkanın kendisi, ötekiler (ahşap, kutu, su, kalkan, fener, kanat) halkaya asılı. Çıra küçük kor top + göz. 24 kademesi için `VB24` sınır kutusu tarayıcıda ölçüldü. Kullanım `game.js` → `introIk(k, boy)`: tanıtım kartı 52, iki satırlı kart 44, asılı etiket 24, Akış kazanımı 22; `?eski=oyun` eski INTRO çizimi. Asılı etiketteki ikon kutusu kalktı (ikonun kendi konturu var).
- **Güç göstergesi (`gucHudO4`):** rozet satırının (Günlük'te "3 yıldız için" satırının) 24 px altında, solda 12 px pay; 32 px koyu daire (`rgba(26,20,48,.86)`), 2 px `#0b0714` kontur, soluk iz üstünde güç renginde kalan süre yayı (yuvarlak uç), aynı `gucSimge`. Konum güç ilk görününce bir kez ölçülür, güç bitince sıfırlanır. Süre, sıra ve mantık aynı.
- **Kare süresi (390×844, 34. bölüm, üç güç açık, 600 kare ortalaması; ilk ısınma koşusu hariç 8 ölçüm, ms):** v0.99.84 ortanca 0,49 (0,42–0,55), v0.99.85 ortanca 0,48 (0,40–0,80, bir aykırı). Güçsüz kare her iki sürümde 0,35–0,62. Fark gürültü içinde.

## 16 · Fener ışığı (C) · Aşama 6 (Görev 33, 14/12/2026; v0.99.137'den beri herkeste)

> **v0.99.137 (Görev 61, Törehan 23/12):** Fener ışığı öntanımlı görünüş. Bu dosyada "yalnız `?cila=1`" yazan kurallar artık herkes için geçerli; `?cila=0` ile açılan bir önceki görünüşte geçerli değil. Yeni arayüz işi Fener'de yapılır.

Törehan 14/12: yön **C · Fener ışığı** (vitrin `vitrin/asama6.html`, Görev 32). Askıda Menü'nün ahşap/kâğıt/ip dili arayüzde yerini C'ye bırakır; ekran ekran, dilim dilim. Bütün ekranlar bitti, Törehan 23/12'de herkese açtı.

- **Anahtar (v0.99.137):** anahtarsız açılış Fener'dir. `?cila=0` bir önceki görünüşü açar ve cihazda kalır (`localStorage` `hoook.cila` = `0`; kayıt `kuyu.v2`'den ayrı, yedek kodu `KUYU1.` bunu taşımaz), `?cila=1` Fener'e döner. v0.99.137'den önce `?cila=0` iz bırakmazdı; o cihazlar da Fener görür. `js/gorunum.js` → `<html class="cila">`, `KuyuGorunum.cila`. `?eski=1` ile birlikte açılmaz.
- **Dosya:** `css/cila.css`, `?cila=0`'da yüklenmez (`gorunum.js` ayrıştırıcıya yazar, arayuz.css'ten sonra). Alınamazsa `cila` sınıfı kalkar ve oyun o açılışta bir önceki görünüşle çalışır. Her kural `html.cila` altında; keyframe adları `c…` ön ekli. Anahtar kapalıyken dosya hiç yüklenmez (piksel kanıtı `asama6/dilim1.md` §3).
- **Belirteçler:** yeni `--c-*` (zemin `#09070d`, yazı `#f3e7d3`, soluk `#ada1b9`, amber etiket `#ffbf7a`, kart `#1b1522 → #15101b`, çukur `#120e17`, ray `#241c2c`, ince sıcak çizgi `rgba(255,214,170,.14)` 1 px, vurgu ışığı `#ffc480 → #ff8f43 → #ff7a2f`, vurgu yazısı `#1c0d06`, taban `#8c3a12`, ikincil `#251d30 → #1d1726`, kapalı `#17121c`/`#6d6377`, odak `#ffbf7a`). `--g-*` yalnız boyanan yüzeylerde C'ye döner (ana ekran, sekme çubuğu, ekran pencereleri, bildirim, sonuç kartı, `g-dugme`); koşu içi HUD `--g-*` değerlerini korur.
- **Derinlik:** kontur 1 px sıcak ince çizgi; taban 2 px (`0 2px 0`); üst ışık `inset 0 1px 0`. Köşe: düğme 16, kart 20, küçük 12.
- **Hareket:** dokunuş 140 ms, kısa 280, giriş 420, çıkış 220 (sık pencereler kısa; `pencereKapat` 230 ms), uzun ışık solması 1200. Eğriler çıkış `(.25,.7,.3,1)`, giriş `(.45,0,.7,.4)`, sakin `(.4,0,.2,1)`. Yalnız `opacity` ve `transform`; yakınlaşma, büyüme ve aşma yok. Hareket azaltmada hepsi kapalı.
- **Ses:** bugünkü sesler aynı; yalnız bugün sessiz anlara C takımından: bildirim (880 + 1320 Hz, çok kısık), sonuç kartında yanan her yıldız (1047 / 1319 / 1568 Hz). Titreşim bugünkü tek profil. Ses efektleri kapalıysa çalmaz.
- **E ikonları koyu zeminde:** ince açık dış kenar `drop-shadow(0 0 .6px rgba(255,236,212,.9))` (ikon yeniden çizilmez); boyanan yüzeylerde. Öneri ve görüntü `asama6/dilim1.md` §4.
- **Dilim 1 (v0.99.100):** belirteçler, düğme takımı (ana · ikincil · kapalı · yükleniyor · odak), pencere kalıbı (`.katman-ust` pano ve alt sayfa: perde, kart, üst ışık çizgisi, düz başlık), bildirim, sekme, anahtar, ana ekran, alt sekme çubuğu, sonuç kartı. Sıradaki dilimler ve yarım boyalı ekranlar `asama6/dilim1.md` §6–7.
- **Dilim 2 (v0.99.101):** pencere içleri. Askıda parçaları (ip, çengel, delik, eğik krem etiket, salınım) pencerelerin içinden kalkar; yerine koyu mat yüzey, 1 px sıcak çizgi, seçilene ve ödüle ışık. Renkle ayrılan seçenekler (Kapışma'da Sıradan yeşil `#5fd38d`, Ranked kırmızı `#f0483e`, Arkadaşla mor `#9b6bff`; mod renkleri `--kp-renk`) koyu zeminde **kendi renginde** radyal ışık + kenar + açık tonlu başlık olarak kalır, tek renge inmez. Koşu içi pencerelerde (duraklatma, tanıtım, sönme, soru, "Maçtan çık?") `--g-*` C'ye döner; HUD aynı. Ayrıntı `asama6/dilim2.md`.
- **Dilim 3 (v0.99.102):** harita ve bölüm listesi. Tabelalar fener: koyu mat kart, üst kenarda bölgenin renginde 2 px ışık çizgisi; bölge bitince fener yanar (sıcak ışık). Bölge vurgusu `--hr-v` (`data-bolge`): Taş `#b9d3cc`, Maden `#ffc58a`, Kristal `#cdb6ff`, Kule `#9cc6ff`, Sarnıç `#7fe6d6`; renk yalnız bölgeyi ayırır, durum ışıkla okunur: kilitli loş çukur (numara `#8f839c`), geçilmiş kor halka `#ff9a4d`, 3★ altın `#ffd27a`, sıradaki kor dolgu + hâle (tek ışık kaynağı), yıldız kapısı kesik amber kenar. Uzun haritada yolda ve tekrarlanan öğelerde filtre yok; bulanık ışık tek tük öğede. Ayrıntı `asama6/dilim3.md`.
- **Dilim 4 (v0.99.103):** Market ve Koleksiyon. İki ekranda `--g-*` C'ye döner. Nadirlik renkle ayrılır ama yüzey koyu kalır: resmin çevresinde kendi renginde 1 px kenar ve üstten ışık (`--c-nd`: Nadir `79,179,255`, Destansı `176,124,255`, Efsane `255,207,63` + hafif hâle, bölge `159,214,122`; Sıradan ve başlangıç nötr), rozet yazısı açık tonu (`--c-nd-yazi`: `#93d1ff`, `#cfb4ff`, `#ffd980`, `#bfe6a4`, `#c3bad3`); biçim (daire, eşkenar dörtgen, altıgen, yıldız, bayrak) ve yazı aynı. Durum ışıkla ve biçimle: fiyat çukur hap, yetmez/satılmaz loş, SENDE kesik çizgili soluk, KUŞANILDI amber ışıklı; Koleksiyon'da seçili kart ışık kaynağı + altta kor çizgi, kuşanılı amber tik ve kenar, kilitli loş çukur (kilitli Efsane'de de hâle yok). Haftanın ürünü Market'in tek büyük ışık kaynağı. Uzun ızgarada filtre yok; bulanık ışık yalnız seçili, haftanın ürünü, Efsane kenarı ve çiplerde. Ayrıntı `asama6/dilim4.md`.
- **Dilim 5 (v0.99.104):** Yarışma. Yaklaşım §8 karar 1: merkez aydınlık, diğer satırlar loş, kendi satırın ışıkta. Kademeler renkle ayrılır, yüzey koyu kalır: lig kartının kenarı ve sol üst ışığı ligin renginde (`--c-lk`: Bronz `229,154,92`, Gümüş `215,224,227`, Altın `255,196,61`, Elmas `127,220,255`, Fener `255,224,102` + hafif hâle; Günlük `94,200,255`), ad açık tonu; kalkan rozet aynı, arkasında ligin renginde disk; ilk üçte madalya diski altın/gümüş/bronz (`--c-pm`), 1. tek ışık kaynağı. Senin satırın Koleksiyon'daki seçili kartın kalıbında (kor ışık, sıcak kenar, altta kor çizgi, kor sıra dairesi). Kapışma şeridinde Sıradan yeşil ve Ranked kırmızı Dilim 2 tonlarında; rank rozeti çizimi (`ikon.js` → `rozet`) aynı. Durumlarda ip yerine ince ışık çizgisi, kanca sallanmaz. Ayrıntı `asama6/dilim5.md`.

## Basılı görünüş ve yön (v0.99.131, Görev 56)

**Basılı görünüş (herkes için).** Yeni bir düğmenin basılı hâli css'te `:active` ile değil **`.bas`** sınıfıyla yazılır. Sınıfı `js/screens.js` dokunuş anında koyar; parmak kalkınca, dokunuş iptal olunca, 10 px kayınca (farede düğmeden çıkınca), sayfa ya da uygulama arka plana geçince kaldırır. `:active` yazılırsa kısa dokunuşta düğme ikinci kez yanar; `tools/basili-test.js` bunu yakalar. Görünüşler değişmedi, yalnız zamanlama.

**Yön (yalnız `?cila=1`).** Oyna'nın alt sayfaları: Hikâye (haritası ve listesi), Bugün (ve Sezon), Ayarlar (ve İstatistikler).

- Başlığın solunda 44 px geri oku (`.ps-geri`), başlık okun 10 px sağında ve aynı çizgide. Ok ve telefonun geri tuşu bir üst sayfaya döner (İstatistikler → Ayarlar, Liste → harita, Sezon → Bugün, öbürleri → ana ekran).
- Alt sayfada Oyna sekmesi seçili kalır.
- İçeri girerken sağdan, dönerken soldan kayar (sekmelerle aynı; v0.99.202'den beri 160 ms, `--c-t-gecis`: sayfa, pencere ve kartların tek süresi). Hareket azaltmada kayma yok. Koşudan gelen geçişler değişmedi.
- Yeni alt sayfa eklenirse `screens.js` → `UST` listesine yazılır.

## Yazı düzeni (v0.99.132, Görev 57, yalnız `?cila=1`)

| px / satır | Kullanım |
|---|---|
| 32 / 36 | Bölüm adı (ana ekran), büyük ödül ve hız sayısı |
| 28 / 32 | Sayfa başlığı, OYNA |
| 24 / 28 | Pencere başlığı, öne çıkan ad ve sayı; kısa ekranda (yükseklik ≤ 700) sayfa başlığı |
| 20 / 24 | **Bölüm başlığı 1** (sayfanın bölümleri, krem), pencere düğmesi, kart sayısı |
| 17 / 22 | **Bölüm başlığı 2** (kartın kendi başlığı, amber), satır adı, ikincil düğme |
| 15 / 20 | Açıklama paragrafı, küçük düğme |
| 13 / 18 | Kısa açıklama, not |
| 12 / 16 | Etiket, birim, ara bilgi; daha küçüğü yok |

- **Sayfa başlığı:** ortası üstten 32 px (güvenli alandan sonra), solu 16 px, geri oku varsa 70 px. Şerit 64 px. Sekme değişince başlık yerinden oynamaz.
- 28 ve 32 px'te harf aralığı −0,012em; öbürlerinde 0. Yazı tipleri aynı (Baloo 2, Figtree).
- **Büyük yazı** ayarı aynı merdivende bir iki basamak yukarı çıkar (12 → 15, 13 → 15 ya da 17, 15 → 17).
- **Dışarıda:** koşu içi, koşu içi pencereler, sonuç kartı (Görev 59) ve bekleme odasının geri sayım rakamı.
- Yeni yazı `css/cila.css`'te bu basamaklardan birini kullanır; `tools/yazi-test.js` denetler.

## Dokunma sesi, ışık ve pencere (v0.99.133, Görev 58)

- **Dokunma sesi ve titreşimi (herkes için):** kayan bir listedeki kart, satır ve küçük düğmede parmak yerinde kalkınca; ana düğmelerde (`.ana`, `.g-dugme`, OYNA), sekmelerde ve kaymayan yerlerde hemen. Farede hep hemen.
- **Işık (yalnız `?cila=1`):** ışık konisi `cKoni` ile çizilir, aşağı doğru söner; altı ve yanları çizgiyle bitmez. Işık bir tuvalin kenarında kesilmez, tuval gerekirse kutusundan taşar.
- **Koleksiyon geçişi (v0.99.136'ten beri herkeste):** makara yalnız Çıra'ya ya da Dolap'a basınca; sekmeden dönüş öbür sekmeler gibi kısa. Geçiş sürerken gelen dokunuş yutulmaz, dokunulan düğme çalışır.
- **Pencere (v0.99.136'ten beri herkeste):** açılırken kapatılan ya da kapanırken açılan pencere bulunduğu görünürlük ve yerden sürer. `?cila=1`: `pencereSur`, `--p0`, `--p1`; yeni pencere hareketi bu iki değerle başlar. Bugünkü görünüş: `pencereSurEski`, o anki yerden stil dosyasındaki hareketin bittiği yere kodla; olağan açılış ve kapanış stil dosyasında kalır, sonsuz salınım kesilmez. Hareket azaltmada ikisi de hareketsiz.
- **Yüksek karşıtlık (yalnız `?cila=1`):** `prefers-contrast: more` iken `--c-kk` .45 olur ve kenar çizgilerinin saydamlığına eklenir. Yeni kenar rengi `rgba(…, calc(.14 + var(--c-kk)))` kalıbıyla yazılır.

## Oyun sonu kartları ve giriş (v0.99.194, Görev 96, iki görünüşte de)

- **Kural:** kartta üç şey: sonuç (başlık, yıldız ya da iki satırlık tablo, puan), kazanç (`.s2-k`, tek satır), tek ana düğme. Gerisi "Ayrıntı"da ve kapalı başlar. Dizilişi `js/sonuc.js` kurar; `game.js` yalnız veri verir. Aşağıdaki "Sonuç kartı B" ve "Kapışma kartları" bölümlerinin görünüşü sürer, sırası buradaki gibidir.
- **Ayrıntı'da:** puan hesabı, süre, hız, TAM ve akış sayıları, en iyiler, deneme hakkı, yeni kuyunun süresi, görev ve başarım adları, Market kısayolu, "kaç bölüm kaldı", Kapışma'nın kuralı, sezon notu ve sezon çubuğu. Düğmedeki sayı içeride bekleyen görev ve başarımdır.
- **Satırlar:** her bilgi kendi satırında (`.s2-not`); noktalarla uzayan paragraf yok. Gruplar arası 14 px, kısa ekranda 11 px. Panel ışığı yalnız sonuçta.
- **Bildirim:** kart açıkken yukarıda çıkar, ana düğmeyi örtmez.
- **Giriş:** yükleme altı kor; dil satırları kor ve ok; ad kartında tek ana düğme; Günlük giriş Askıda'da bugünün ödülü büyük ve günler daire; Fener'de eski kutulu düzen (v0.99.196, Törehan).
- **Denetim:** `tools/binme-test.js` (iki görünüş, dört boy; 390×664 ve 375×553 iPhone Safari'nin çubukları açıkken kalan yer).

## Sonuç kartı B (v0.99.136, Görev 59, yalnız `?cila=1`)

- **Kapsam:** `sonucSinif()` kullanan kartlar `sk` sınıfını alır: bölüm sonucu, Günlük, Haftalık, Meydan okuma, denemeler (Sarkıt, Sarnıç, makara, yüzen halka) ve pilot. Kapışma, tırmanma yarışı ve öğretim kartları v0.99.139'de aynı kalıba geçti (aşağıda). Kullanmayan yalnız "devam" teklifi (`devam-kart`). Hikâye'de ayrı bir başarısız kartı yok.
- **Panel (`sonucPanel`):** solda yıldızlar, sağda puan ve ödül, tek ışıklı zemin. Yıldızsız kartta yalnız puan, pilotta yalnız yıldız.
- **Izgara (`sonucIzgara`):** madalyalar ve sayılar tek ızgarada; 2 ya da 4 sayı ikişer dizilir.
- **Başlık yanı (`sonucSoz`):** "ilk kez geçildi", "3. deneme"; EN "first clear", "2nd journey · try 12". Tek satır; 26 harften uzun etiket `uzun` sınıfıyla küçük boyda, sığmazsa başlığın üstünde.
- **Ödül etiketleri:** ateşböceği, altın, başarım ve PP etiket olarak; "cüzdana eklendi" sözü bu kartta yok (Törehan'ın seçimi).
- **Yazı:** yalnız merdiven boyları; büyüme hareketi yok. Denetim `tools/sonuc-karti-test.js`.

## Kapışma kartları ve kalan yerler (v0.99.139, Görev 63)

- **Kart kalıbı:** sınıf `sk kap-b d-kazandi | d-kayip | d-berabere | d-bekle`. Tek yerden kurulur: `game.js` → `kapSinif`, `kapBas`, `kapBekleBas`, `kapDugmeler`, `kapGoster`. Yeni bir Kapışma kartı bu işlevleri kullanır; `?cila=0`'da eski HTML'i verirler.
- **Sonuç ilk bakışta:** kazanınca panel sıcak ışıklı ve Çıra parlak; kaybedince ışık sönük, Çıra kısık; berabere sakin; beklerken kanca sallanır. Renk tek başına anlam taşımaz, başlık her zaman yazar.
- **Tablo:** sen ve rakip tek panelde alt alta; kazanan satır ışıklı.
- **Sönme hatırlatması (`.sk-hatir`):** koşu içinde tek satır, 13 px, ince kenarlı koyu hap. İp, eğim, salınım yok; yalnız solarak girer ve çıkar.
- **Ürün önizleme zemini:** `#0a080e` (`#ekKoleksiyon` ile aynı); biri değişirse öbürü de değişir (`urunOnizle3`).
- **Kapalı deneme notu:** açıkken `html.dn-var` ve `--dn-boy`; ekranlar notun altından başlar. "Tamam"a basınca ekran eski yerine döner.
- **Yedek penceresi (`#yedekKatman`):** üç hâl: kopyala (yalnız panoya yazılamazsa açılır), yapıştır, onay. Kod onaydan önce yalnız denetlenir, kayda yazılmaz. Hata kutunun altında yazar. `prompt`, `confirm`, `alert` yeni kodda kullanılmaz (paketlenmiş uygulama).
- **Denetim:** `tools/kapisma-karti-test.js`.

## Başarım ve görev satırı (v0.99.197, Görev 97, iki görünüşte de)
- **Satır (`.bs`, `screens.js` → `bsSatir`):** solda 50 px simge ve kademe noktaları, ortada ad (17), tek açıklama (13), 10 px çubuk ve "120 / 200", sağda sıradaki ödül, "Al" ya da tik. Satırlar ayrı kart: ara 10, iç boşluk 12.
- **Kademe rengi** simgenin çerçevesinde ve zemininde: kademesiz, Bronz, Gümüş, Altın (`.t0`–`.t3`). Sıra: kazanılmaya en yakın önce, tamamlananlar sonda.
## Oyun sonu kartı (v0.99.197, Görev 97 eki A)
- Yıldızlar ortada 52 px (kısa ekranda 44), altında tek başına puan. **Sonuç sayısı** basamağı: 40 px, kısa ekranda 36; yazı ölçeğine tek ek, yalnız bu puanda kullanılır.
- Kazancın altında **tek** durum satırı: bölge bitti ya da seri ödülü → tepeye kalan yol → tablodaki yerin → sıradaki hedef. Ötekiler Ayrıntı'nın başında (`js/sonuc.js`).
- Madalya simgesi 30 px ve hep renkli; alınana yeşil tik.
## Dolgulu simgeler (v0.99.197, Görev 97 eki B, yalnız Fener)
- Günlük, Haftalık, Bugün, Dolap ve alt sekme: sıcak sarı, turuncu, koyu mor (`ikon.js` → `renkli`, `DG`). Seçili olmayan sekme hafif soluk, seçili tam renk. `?dolgu=0` çizgi hâli.

## Binme ve okunaklılık (v0.99.196, Görev 96 Ek B, iki görünüşte de)
- **Eşikler:** gövde karşıtlığı 4,5, büyük başlık ve kilitli yer 3; yazı en az 12 px (koşu içi 11); dokunma alanı 44 px. Metin kesilmez; tek istisna ana ekrandaki ad.
- **Bildirim:** pencere, Hikâye kartı ya da koşu başı kartı açıkken bekler. Koşuda okunmadan kesilen duyuru menüye dönünce gelir (`js/sira.js` → `cek`, `duyuru`).
- **Koşu içi yazılar:** aynı anda doğanlar alt alta dizilir, üst panelin altında kalır (`game.js` → `yaziYer`). Yalnız çizim yeri; kural ve puan aynı.
- **Denetim:** `tools/binme-test.js` (ölçümler `tools/binme-ekran.js`).

## Ana ekran (v0.99.195, Görev 96 eki, iki görünüşte de)
Yer, sıra ve davranış aynı. Fener'de para, sekme, kısayol, sezon ve Ayarlar simgeleri "Kuyudan" ailesinden (`js/ikon.js` → `FEN`, `FAD`); sekmenin edilgen hâli ince çizgi, seçili hâli dolu (`IK.sekme`). `?cila=0` ve koşu içi sayaçlar eski çizimde kalır.
- **Üst satır:** sayı kırpılmaz. "+" hep görünür (v0.99.196, Törehan). 9999 üstü bakiye kısa yazılır (`KuyuDil.kisa`: 12,3B). Sığmazsa ad 13 px olur (`.dar1`), sonra kısalır; 390 px'te 8, 360 px'te 6 harf hep sığar. 40 px'i kalmazsa gizlenir (`.dar2`, `screens.js` → `ustSigdir`).
- **Kısayollar:** iki sütunda aynı satır aynı hizada (`.e-mdl` en az yüksekliği). Duvar fenerleri ve ateşböcekleri yazıların arkasına düşmez (`eFenerYer`, `eSonuk`).
- **Bildirim:** ana ekranda üst satırın altında, 700 px ve üstünde bölüm başlığının da altında; OYNA'yı örtmez.
- **Kilitli sezon şeridi:** kilit çipi şeridin içinde, ödülün solunda.
