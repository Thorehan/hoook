# Görsel dil Aşama 4 · oyun içi: yaklaşım ve karar noktaları

Görev 21 B · 08/12/2026 · sürüm v0.99.80. **Yalnız belge ve taslak.** Oyun kodu (`js/`, `css/`, `index.html`) değişmedi; oyunun yayındaki görünüşü aynı. Uygulama, karar sorularına yanıt gelince başlar (CLAUDE.md §4).

- Canlı taslak: `docs/gorsel-dil/asama4/pano5.html` (EN `?dil=en`, kısa ekran `?boy=360`). Çıra `js/karakter.js` ile, oyunun `korCiz`'i `tur3/sahne3.js` ile canlı okunuyor. İkonlar `js/ikon.js` E ailesinden. Madalya ikonları ve HUD glifleri taslakta (`pano5.js` → `E5`, `D5`); onaydan sonra `js/ikon.js`'e taşınır.
- Bugünkü durum, gerçek oyundan (v0.99.80, 390×844 TR):
  - `bugun-hud-390.jpg`: 2. bölüm (etiketli rozetler), 34. bölüm, Günlük, Kapışma.
  - `bugun-sonuc-390.jpg`: Hikâye, Günlük, Kapışma; 360×640'ta Hikâye sonucu üstte ve kaydırılmış hâlde.
  - `bugun-kartlar-390.jpg`: tanıtım kartı, duraklatma, duraklatmadaki Ayarlar.
  - Sönme kartı ve asılı etiket v0.99.66–67'deki görüntülerle: `docs/sonme-karti/uygulama/`, `docs/ogretim/uygulama/h-etiket-390.jpg`, `i-etiket-yeni-390.jpg`. Görünüşleri o günden beri yalnız yazı tipiyle değişti.
- Taslaklar (390 px; tam çözünürlük 780×1688):
  - `karar1-sonuc-a-390.jpg`, `karar1-sonuc-b-390.jpg`, `karar1-sonuc-b-gunluk-390.jpg`
  - `karar2-hud-a-390.jpg`, `karar2-hud-b-390.jpg`, `karar2-hud-a-gunluk-390.jpg`
  - `karar3-tanitim-a-390.jpg`, `karar3-tanitim-b-390.jpg`, `karar3-tanitim-c-390.jpg`
  - `duraklat-390.jpg`, `sonme-390.jpg`
  - `en-390.jpg` (İngilizce) ve `kisa-360.jpg` (360×640)
- Denetim (pano, betikle): 390 TR, 390 EN ve 360×640 TR'de 44 px altı düğme yok, çerçeve dışına taşma yok, kesik yazı yok. Ağ isteği yalnız yerel.

## 1 · Kapsam ve kalıcı kurallar

**Kapsam** (plan.md Aşama 4):
- oyun içi üst gösterge (HUD);
- koşu sonu sonuç kartları;
- koşu başı tanıtım kartı ve bölüm içi asılı etiketler;
- duraklatma;
- sönme kartı.

Yanlarında küçük parçalar da var: 1. bölüm el rehberi (`og-*`), bölge ve günün kuralı kâğıdı (`hikayeKart`), oyun içi güç göstergesi (`drawGucHud`).

**Kapışma sonuç kartı Aşama 5'e bırakılır (öneri).** Gerekçeler:
- plan.md'de Kapışma perdesi (VS) ve OYNA → perde geçişi Aşama 5'te. Sonuç kartı aynı akışın parçası: perde, rövanş, "Mod değiştir", arkadaş odası durumları.
- Sonuç kartını perdeden önce değiştirmek, bir maçın içinde iki dil bırakır.
- Kapışma'nın Sıradan modu canlıda herkese açık. Değişikliği tek oturumda, odayla birlikte denemek daha güvenli.
- Kapışma HUD'u (`kapHud`) Hikâye HUD'uyla aynı `.serit` / `#cipler` yapısını kullanıyor. Bu yüzden Aşama 4'ün hap dilini kendiliğinden alır. Sağdaki harita şeridi (`#kapRay`) Aşama 5'e kadar aynı kalır.

**Kalıcı kurallar (her parçada):**
- Tırmanırken büyük yazı yok: dünyadaki ve HUD'daki mini yazı en çok 14 px. HUD sayıları 15 px'tir ve sürekli görünür, yüzen yazı sayılmaz.
- Bölüm içinde oyunu durduran kart yok. Kart yalnız koşu başında, sönmede (1–6. bölüm, bir kez) ve koşu sonunda açılır.
- Büyüme ve zoom yok; kayma, solma, salınım var.
- 44 px dokunma alanı, güvenli alanlar. Android geri tuşu bugünkü sırayla çalışır (`KuyuGame.geri`): sönme kartı → tanıtım kartı → duraklatmadaki Ayarlar → duraklatma → oyunu duraklat.
- 360×640, 375×667, 390×844, 430×932; TR ve EN.
- Hareket azaltma: kartlar hemen açılır, salınım durur.
- Hiçbir işlev izinsiz kalkmaz. Aşağıdaki işlev tablolarındaki her satır yeni görünüşte de var.

## 2 · Bugünkü durum dökümü

Genel bulgular:
- **Üç ayrı kart dili var.** Krem kâğıt + bant (bölge/günün kuralı), mor "Askıda Menü" çıkartması (sonuç kartı, duraklatma: eğik başlık etiketi, askı kancası) ve Aşama 1 belirteçleri (yazı tipi, ikonlar).
- Duraklatmadaki "Ana menü" düğmesi mavi. Bu renk belirteçlerin dışında.
- **Sonuç kartı 360×640'ta sığmıyor.** Kart 590 px; kaydırmadan "Tekrar / Bölümler" görünmüyor.
- Kartın pass satırında `3/150` yazısı kutusundan taşıyor (denetim: `kesik .ps-cubuk`). Bu sürüm sürüm duran küçük bir hata.
- HUD rozetlerinin ikonları renkli ve kontursuz. Madalya, akış ve kanca ikonları sonuç kartında da aynı küçük çizim; sistem.md §7.2'de iki ayrı anlam istenmişti (HUD'da D çizgisi, kartta E dolu).
- Tanıtım kartındaki INTRO çizimleri (25 tane, 64×64) kontursuz ve yarı saydam, yani ayrı bir dil.

### 2.1 HUD (`index.html` `.serit`; `game.js` → `updateHud`, `kapHud`, `drawGucHud`)

| İşlev | Bugün | Aşama 4'te |
|---|---|---|
| Bölüm adı | `#baslik`, sol üst | aynı yer, 12 px etiket |
| Madalya rozetleri | `#cipler`: ateşböceği n/N, atış "n kaldı" / "kaçtı", akış x/hedef + alev pip'leri | D çizgisi 16 px glif + 15 px sayı (tabular), ince hap; kazanılan rozet kor kenarlı ve E ikonlu |
| Rozet altı etiketleri | 1–3. bölümde ikonların altında (ateşböceği, atış, akış) | kalır (12 px); karar sorusu 7 |
| Bitişli Günlük | `#puan` süre (büyük) + "3 yıldız için n sn" (`hudHedef`); rozetler: tepeye metre, akış | süre, metre ve akış aynı hap satırında; hedef satırı 12 px altta |
| Haftalık / Sonsuz | puan, metre, akış, çarpan; sıradaki hedef | aynı haplar (puan, metre, akış · çarpan) |
| Kapışma | `kapHud`: süre, kalan metre, rakip satırı, sağda `#kapRay` harita şeridi | hap dili kendiliğinden gelir; harita şeridi Aşama 5 |
| Duraklat | `#menuBtn` (sağ üst, kare) | 44 px daire, D duraklat glifi |
| Güç göstergesi | `drawGucHud` (canvas; kanat, fener, kalkan) | dokunulmaz (canvas, oyun dünyası); yalnız kontur rengi `#1a0f2e` |
| Mini yazılar | `floatText(..., 'mini')` ≤ 14 px (AKIŞ x5, TAM!) | dokunulmaz |
| Değişince güncelleme | rozetler yalnız değer değişince yazılır (`lastHud` anahtarı) | aynı; hap genişliği sabit sayılarla (tabular-nums) |

### 2.2 Sonuç kartları (`game.js` → `showLevelResult`, `showEndlessResult`, `yuzSonuc`, `devamTeklif`)

**Hikâye bölüm sonu** (`showLevelResult`):

| İşlev | Bugün | Aşama 4'te |
|---|---|---|
| Başlık | "Gün ışığı!" + yıldızlar (1–3) + YENİ | Baloo 2 32 (kısa ekranda 24) + E yıldız üçlüsü |
| Bölüm bilgisi | bölüm adı, "ilk kez", "n. deneme" | 12 px üst etiket satırı |
| Ödül satırı | countUp sayaç, REKOR, çarpan açıklaması | tek satır: E ateşböceği + sayı (Baloo 32) + REKOR rozeti; açıklama 12 px (dokununca açılır, karar gerektirmez) |
| Bölge sonu kutusu | bölge bitince | panel satırı, aynı metin |
| Madalyalar | Ateşböceği, Kusursuz, Akış; kazanılan vurgulu, yeni YENİ | E ikon (kazanılan) / D çizgi (kazanılmamış); seçenek A büyük, B sık satır |
| Yıldız ipucu | "3★ için Akış kaldı" | 12 px satır, madalyaların altında |
| İstatistik çipleri | süre (REKOR), hız, TAM, TAM kova | sık satırın altında küçük haplar; kısa ekranda tek satıra sığmazsa ikinci satır yerine kaydırmasız sığan ilk ikisi; karar sorusu yok, uygulamada denetlenir |
| Kazanımlar | `kazanimHtml`: akış açıklaması, altın, kraliçe, ateş, görev, başarım (en çok 2–3) | panel satırı (44 px), en çok 2; fazlası "+n" |
| Pass satırı | `passSatir` (+PP, çubuk) | panel satırı, kor çubuk; taşan `3/150` düzelir |
| Dolap kısa yolu | `dolapKisaYol` (yeni eşya alınabiliyorsa) | panel satırı |
| Açılış satırı | `acilisSatirF` (yeni sistem açıldı) | panel satırı |
| Sıradaki bölüm | `#sonrakiBtn` "Bölüm n ›" | birincil düğme 56 px (g-dugme) |
| Tekrar / Bölümler (Ana menü) | `dur-iki` | iki üçüncül düğme 48 px, panel rengi |
| Odak | sıradaki bölüm düğmesi | aynı |

**Günlük / Haftalık / Meydan / Sarkıt denemesi** (`showEndlessResult`):

| İşlev | Bugün | Aşama 4'te |
|---|---|---|
| Başlık | Tepedesin! / Günün rekoru! / Su yetişti / lig atladı / Kazandın! … | aynı metinler, aynı iskelet |
| Alt satır | mod · tarih · n. deneme · kalan hak | 12 px üst etiket |
| Puan | countUp, REKOR, hesap satırı | ödül satırının yerinde (Baloo 32) |
| İstatistik | süre, metre, akış, hız, tam, zincir, devam | küçük haplar |
| Günün / haftanın yıldızları | 3 yıldız + hedefler + ödül | madalya satırının yerinde E yıldız üçlüsü (altında hedef) |
| Seri ödülü, donma hakkı | satır | panel satırı |
| Rekor satırı | günün en iyisi, seri, kalan hak, yeni kuyu süresi | 12 px satır |
| Skor tablosu | `#skorTablo` (ilk 5 + sen), ağ yoksa not | panel listesi, "sen" kor çerçeveli |
| Kazanımlar, pass, dolap | aynı | aynı satırlar |
| Birincil | "Bir daha dene · n hak" / "Yeni koşu" | birincil düğme |
| İkincil | Hikâye · n. bölüm / Meydan oku / Karşılık ver / Ana menü | üçüncül düğmeler |

**Sarnıç denemesi** (`yuzSonuc`): aynı iskelet; madalyalar ve deneme sayacı aynı satırlarla.

**Devam teklifi** (`devamTeklif`): yalnız Günlük, Haftalık ve Meydan dışındaki Sonsuz koşularda çıkıyor (`devamUygun`). Serbest Sonsuz kalktığı için bugün en çok deneme modlarında görülür. İşlevi dokunulmaz; 4b'de yalnız panel diline geçer.

**Kapışma** (`kapSonuc`, `kapAgSonuc`): Aşama 5 (§1).

### 2.3 Tanıtım kartı ve asılı etiketler (`kosuBasiBak`, `kartAc`, `etiketKare`, `etiketAc`; `screens.js` → `hikaye`)

| İşlev | Bugün | Aşama 4'te |
|---|---|---|
| Ne zaman | yalnız koşu başı, ilk dokunuştan önce; 1. bölümde yok; en çok 2 satır (önce kurallar, sonra nesneler) | aynı (v0.99.67 kuralı) |
| Tek kart | YENİ rozeti, 64 px INTRO çizimi, başlık, tek cümle, "Başla" | seçenek A/B/C (Karar 3) |
| İki satırlı kart | "YENİ · 2", iki satır (ikon + başlık + cümle) | aynı yapı; C'de kural satırı sahneyle |
| Dokunma koruması | 0,6 sn | aynı |
| Kapışma makara kartı | perdenin üstünde (`kap-ust`) | aynı kart |
| Asılı etiket | `#ogEtiket`: nesne dünyaya girince INTRO ikonu + ad + YENİ, 2,5 sn, oyunu durdurmaz, en çok 2 koşu | 12 px mini yazı + E 24 ikon + kor YENİ rozeti; konum ve süre aynı |
| Kurtarma etiketi | "Dokun: kanca uzanır" (ilk kez) | aynı dil |
| 1. bölüm el rehberi | `og-*` (parmak, çip, iz), hareket azaltmada durur | çip panel diline; kontur `#1a0f2e`; akış aynı |
| Bölge ve günün kuralı kâğıdı | `#hikayeKart`: krem kâğıt + bant, üstte | panel kartı + 12 px kor üst etiket (taslak `karar2-hud-a-390.jpg`); karar sorusu 6 |
| Sönme hatırlatması | 3. sönmede küçük sahne (`#skHatir`), 3 sn | sönme kartıyla aynı sahne dili |

### 2.4 Duraklatma (`pauseGame`, `closePause`, `#duraklat`, `#durAyar`)

| İşlev | Bugün | Aşama 4'te |
|---|---|---|
| Ne zaman | `#menuBtn`, Android geri; Kapışma'da yerine "Maçtan çık?" | aynı |
| Başlık + Ayarlar | eğik "Duraklatıldı" çıkartması, sağda dişli | Baloo 24 başlık, sağda 44 px E Ayarlar |
| Bilgi | bölüm · metre · atış · ateşböceği (Günlük: puan, akış) | 12 px satır + madalya durumu sık satırda (karar sorusu 5) |
| Devam et | birincil | birincil (D oyna glifi) |
| Baştan başla / Yeni koşu | krem | ikincil (krem) |
| Ana menü | mavi | üçüncül (panel); mavi kalkar |
| Ayarlar alt görünümü | Müzik, Ses, Titreşim anahtarları + Geri | Aşama 1'in `ayar-satir.g-kart` satırları aynen |
| İp bırakılmaz | `active = null`, devamda aynı yer | aynı |

### 2.5 Sönme kartı (`sonmeKartBak`, `#sonmeKatman`; `docs/sonme-karti.md`)

| İşlev | Bugün | Aşama 4'te |
|---|---|---|
| Ne zaman | 1–6. bölümde ilk düşüş sönmesinde, bir kez | aynı |
| Neden | boş yan / aşağıdaki halka / genel (motor olaylarından) | aynı |
| Görünüş | SÖNDÜN rozeti, SVG sahne, başlık, cümle, "Tekrar dene" | 12 px kor üst etiket, aynı sahne (kontur `#1a0f2e`), Baloo 24 başlık, birincil düğme |
| Koruma, geri tuşu | 0,6 sn; geri kapatır | aynı |
| Müzik | kısılır, ses ve titreşim yok | aynı |

## 3 · sistem.md ile nasıl çizilir

- **Kart:**
  - `g-kart`: `--g-panel`, 2 px `--g-k` kontur, `0 3px 0` taban, üst ışık.
  - Sonuç, tanıtım ve sönme kartında köşe 20.
  - Askı kancası, eğik çıkartma başlığı ve krem kâğıt bandı kalkar ("Askıda Menü" izi). Askı dili yalnız Çıra'nın halkasında kalır.
- **Düğme:**
  - `g-dugme` birincil (kor, 56 px, Baloo 24);
  - ikincil krem (48 px);
  - üçüncül panel (48 px).
  - Basınca 3 px iner; büyüme yok.
- **Yazı:**
  - başlık Baloo 2 32/36 (yükseklik < 700'de 24/28);
  - kart başlığı ve düğme 24/28;
  - gövde Figtree 15/20;
  - etiket 12/16, büyük harf, .12em;
  - sayılar `tabular-nums`.
- **İkon:**
  - HUD'da D çizgisi (16 px, tek kalınlık, `currentColor`, soluk);
  - kartta E dolu (`KuyuIkon.e(ad, 24/32/48)`).
  - Kazanılan madalya E, kazanılmamış madalya D (soluk). Böylece "çizgi boşta, dolu etkin" kuralı (sistem.md §7.1) oyun içine de geçer.
  - Yeni E ikonları: `kanca` (Kusursuz), `akis` (iki halka), `yildiz`, `hiz` ve 24 INTRO nesnesi.
  - Yeni D glifleri: `kanca`, `akis`, `sure`, `metre`, `duraklat`, `bastan`, `geri`.
  - Ateşböceği E ve D ailede zaten var.
- **Renk:** tek vurgu kor. Kazanılan madalya, birincil düğme, YENİ rozeti ve pass çubuğu kor. Ateşböceği sarı-yeşili ve yıldız sarısı malzeme rengi olarak kalır.
- **Çıra:** kartta `KuyuKarakter.ciz` r 22 (ayrıntı kademesi 1: kuşanılan takılar görünür). Oyun içi r 11 değişmez.

## 4 · Kararlar (seçenekler, taslaklar, öneri)

### Karar 1 · Sonuç kartının yerleşimi

İki seçenekte ortak olanlar:
- "Bölüm n ›" birincil düğme; Tekrar ve Bölümler üçüncül.
- Tek ödül satırı; kazanım en çok 2 satır; pass şeridi.
- Akış ayrı satır değil: madalyanın içinde "x4/6".
- Kart alttan açılır, sahne arkada karartılır.

- **A · Madalyalar büyük** (`karar1-sonuc-a-390.jpg`). Üç madalya E 48 ile kartın kahramanı. Çıra kartta yok (dünyada).
  - Kart 528 px (390), 526 px (360×640, kaydırmasız sığıyor).
  - Artı: bölümün üç hedefi ilk bakışta okunur.
  - Eksi: kart uzun; Çıra'nın kuşandığı görünüş bu anda görünmez.
- **B · Çıra kartta** (`karar1-sonuc-b-390.jpg`). Çıra kartın halkasında asılı (r 22, kuşandığı takılarla), başlığın solunda. Madalyalar sık satırda (E 28 + değer; ad, ekran okuyucuda).
  - Kart 464 px (390), 462 px (360×640).
  - Günlük uyarlaması `karar1-sonuc-b-gunluk-390.jpg`: madalyaların yerinde yıldız üçlüsü, skor tablosu.
  - Artı: ana ekran ve Koleksiyon'la aynı "Çıra sahnede" dili; kozmetiğin oyundaki karşılığı; kart kısa, oyun arkada görünür.
  - Eksi: madalya adları sık satırda yazmıyor. Yalnız ikon + değer var; adlar 1–3. bölümde HUD'da öğretiliyor.

**Öneri: B.** Sonuç ekranı en sık görülen ekran. Çıra'yı orada göstermek kozmetik satışını destekliyor; daha kısa kart 360×640'ta kaydırmayı da kaldırıyor (bugün 590 px). Madalyanın adı uzun basınca ya da yeni kazanılınca (YENİ rozeti) 12 px yazıyla çıkabilir; bunu uygulamada sınarım.

### Karar 2 · HUD yoğunluğu

- **A · Tek satır** (`karar2-hud-a-390.jpg`, Günlük `karar2-hud-a-gunluk-390.jpg`). Bölüm adı (12) altında üç hap: ateşböceği, atış, akış (x2/6 + 6 pip). Sağda 44 px duraklat.
  - 360 px'te sığıyor (`kisa-360.jpg`).
  - Artı: üç madalya üç hap, sonuç kartıyla birebir. Göz tek yere bakar; oyun alanı boş kalır.
  - Eksi: akış hapı en geniş hap; 360'ta pause'a kadar dolu.
- **B · Akış ayrı** (`karar2-hud-b-390.jpg`). Üstte iki hap. Akış sol kenarda dikey şerit (12 × 180 px, 6 dilim, üstte x2); Kapışma'daki sağ harita şeridinin aynası.
  - Artı: akış canlı bir ölçü gibi okunur, dolup boşalması görünür.
  - Eksi: sol kenar başparmak bölgesi ve sol kanca alanı. Şerit dünyanın üstünde ikinci bir öğe olur. Kapışma'da iki kenar dolar.

**Öneri: A.** "Tırmanırken ekran sade" ilkesine uyuyor, başparmağın altında öğe yok, sonuç kartıyla aynı üçlü.

### Karar 3 · Tanıtım kartı

Animasyon üç seçenekte de yok: kartın kendisi zaten oyunu durduruyor, hareketi asılı etiket ve dünya gösteriyor. Koruma süresi aynı.

- **A · Mekaniğin küçük sahnesi** (`karar3-tanitim-a-390.jpg`). Sönme kartının dili: halka, Çıra, yol, tik/çarpı.
  - Artı: ne yapılacağını gösterir.
  - Eksi: 24 sahne çizimi gerekir; kart 336 px.
- **B · İkon + cümle** (`karar3-tanitim-b-390.jpg`). E 48 nesne ikonu (dünyadaki nesneyle aynı silüet) + başlık + tek cümle; bugünkü düzen.
  - Artı: kısa kart (200 px), asılı etiketle aynı ikon.
  - Eksi: soyut kurallar ("su izliyor", "boş yan ipi bırakır") ikonla zor anlatılır.
- **C · Karma** (`karar3-tanitim-c-390.jpg`). Nesneler B gibi. Dört kural kartı (su, su izliyor, boş yan, el yorulur) ayrıca küçük sahne alır.

**Öneri: C.** Nesneyi oyuncu zaten dünyada görüyor; ikonu yeter. Kuralı ise ancak bir sahne anlatıyor (sönme kartında işe yaradı). Çizim yükü 24 + 4.

## 5 · HUD'un kare süresine etkisi (ölçüm planı)

HUD canvas'ta değil, DOM'da (`.serit`, `#cipler`). Rozetler yalnız değer değişince yeniden yazılıyor (`lastHud` anahtarı); her karede DOM yazımı yok. Canvas'ta yalnız güç göstergesi (`drawGucHud`) ve mini yazılar var; Aşama 4 onlara dokunmuyor. Taslak (pano) oyun döngüsü çalıştırmadığı için orada ölçülemez.

Aşama 4a'da ölçüm:
1. Aynı Android telefonda `?olcum=1` (js/olcum.js). Önce `geri-donus` etiketindeki sürüm, sonra 4a.
2. 34. bölüm ve Günlük, her biri 60 sn. Özet (ortalama fps, en kötü %1, takılma sayısı) şeritten kopyalanır.
3. Ölçüt: en kötü %1 kare süresi 1 ms'den fazla kötüleşmemeli, takılma artmamalı.
4. Önlemler:
   - hap genişliği sabit sayılarla (`tabular-nums`, en az genişlik); değer değişince yeniden yerleşim olmasın;
   - `.serit`'e `contain: layout paint`;
   - bulanık gölge ve `backdrop-filter` yok (yalnız yarı saydam düz zemin).
5. Masaüstünde başsız Chrome'la ek karşılaştırma yalnız gerileme sezgisi için. Asıl ölçüt telefon.

## 6 · Uygulama planı

Başlamadan önce `geri-donus-v0.99.80` etiketi. Her ara sürümün kendi commit'i ve kendi telefon testi maddesi var.

| Sürüm | Kapsam | Denetim |
|---|---|---|
| **v0.99.81 · 4a** | HUD haplar + D glifleri (`js/ikon.js` → `D`: kanca, akis, sure, metre, duraklat, bastan, geri); duraklatma (mavi düğme kalkar, madalya sık satırı); asılı etiket ve kurtarma etiketi; bölge/günün kuralı kâğıdı (karar 6'ya göre); `og-*` çip ve kontur | kontrol, dört boy TR+EN, 44 px; oyun içi Çıra piksel karşılaştırması (değişmemeli); `?olcum=1` telefon ölçümü (§5) |
| **v0.99.82 · 4b** | Sonuç kartları: Hikâye, Günlük, Haftalık, Meydan, Sarkıt denemesi, Sarnıç denemesi; madalya ve yıldız E ikonları (`kanca`, `akis`, `yildiz`); pass satırı taşması düzelir | ekonomi-test, gorev-test, istatistik-test (ödül ve sayaçlar değişmemeli); 360×640'ta kaydırmasız sığma |
| **v0.99.83 · 4c** | Tanıtım kartı (karar 3) + INTRO ikonlarının E çizimi (asılı etiketle ortak); sönme kartı ve hatırlatma | ad-dil-test; 25 kartın her biri dört boyda görüntü; koruma süresi |

INTRO çizimleri tek oturuma sığmazsa 4c ikiye bölünür (4c: kart + ilk 12, 4d: kalanlar). Toplam 3–4 ara sürüm.

**Karşılaştırma:**
- `?eski=1` bütün eski görünüşü açar (Aşama 1–3'teki gibi).
- Yeni tek alan parametresi `?eski=oyun` yalnız oyun içini (HUD, kartlar, duraklatma) eski gösterir; `?eski=ana`, `?eski=market` gibi.
- Kapışma kartı Aşama 5'e kadar her iki durumda da eski kalır.

**Oyun koduna sınır:** `engine.js`, `gen.js`, `ekonomi.js` değişmez. `game.js`'te yalnız kartların HTML'i ve sınıflar değişir; olay sırası, ödül hesabı, ölçüm olayları (ör. `sk_*`, `sk_hatir`) ve odak aynı kalır.

## 7 · Karar soruları (Törehan'a)

1. **Sonuç kartı:** A (madalyalar büyük, Çıra kartta yok) mı, B (Çıra kartın halkasında, madalyalar sık satırda) mı? Öneri **B**.
2. **HUD:** A (madalya rozetleri ve akış tek satırda) mı, B (akış sol kenarda dikey şerit) mı? Öneri **A**.
3. **Tanıtım kartı:** A (her kartta küçük sahne), B (ikon + cümle) ya da C (nesneler ikonla, dört kural sahneyle)? Öneri **C**.
4. **Kapışma sonuç kartı** Aşama 5'e, perdeyle birlikte kalsın mı? Öneri **evet**.
5. **Duraklatmada** madalya durumu yazı yerine sık madalya satırıyla gösterilsin mi? Öneri **evet**.
6. **Bölge ve günün kuralı kâğıdı** (bugün krem kâğıt + bant) panel kartına geçsin mi, kâğıt Hikâye'nin imzası olarak kalsın mı? Öneri **panel**: oyun içinde tek kart dili kalır.
7. **1–3. bölümde** HUD rozetlerinin altındaki adlar (ateşböceği, atış, akış) kalsın mı? Öneri **kalsın**, 12 px.
