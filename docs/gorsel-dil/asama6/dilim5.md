# Aşama 6 · Fener ışığı (C) · Dilim 5: Yarışma (Görev 33, v0.99.104)

Dilim 1–4 kabuğu, pencere içlerini, haritayı ve listeyi, Market ve Koleksiyon'u getirdi; Yarışma (Sıralama) sekmesi yarım boyalı kalmıştı (ahşap kiriş ve eğik krem "Sıralama" tabelası, kalın konturlu Kapışma şeridi, düz renkli lig kartı, kancalara asılı ilk üç, krem şeritler). Bu dilimde sekmenin içi C'ye geçti. Öntanımlı görünüş yine **değişmedi**: hepsi `?cila=1` anahtarının arkasında (`css/cila.css` → "Dilim 5" bölümü, her kural `html.cila` altında). Rank rozeti (`ikon.js` → `rozet`, kodla çizilen kalkan) ve sıralama/lig kuralları aynı; `online.js` ağ davranışı aynı.

Aynı sürümde Fable'ın Dilim 4 açık noktalarına verdiği kararlar da uygulandı (§9).

## 1. Yöntem

- **İlke:** yaklaşım §8 karar 1, "merkez aydınlık, diğer satırlar loş; kendi satırın ışıkta". Işık kaynakları: lig kartı (ligin renginde), ilk üçün birincisi (altın) ve senin satırın (kor). Gerisi koyu mat yüzey, 1 px sıcak çizgi, 2 px taban. Yerleşim, metin, işlev, dokunma alanları aynı.
- **Üst çubuk ve sayfa:** zemin `#0a080e` + üstten hafif sıcak ışık (Dilim 3 listesi kalıbı); ahşap kiriş ve krem tabela yerine koyu şerit (`.sayfa-ust::before`) ve düz başlık (Baloo 700); yenile düğmesi C ikincil.
- **Kapışma şeridi:** koyu kart, solunda kırmızı ışık; VS düz `#c8323f`. Sıradan **yeşil** (`95,211,141` radyal .42, kenar `rgba(120,230,165,.55)`, yazı `#a6f2c6`), Ranked **kırmızı** (`240,72,62` radyal .44, kenar `rgba(255,130,120,.55)`, yazı `#ffaba2`): Dilim 2'nin Kapışma alt sayfasıyla aynı renkler. Arkadaşla (mor) bu şeritte yok, yalnız Kapışma alt sayfasında (Dilim 2). Kilitliyken iki düğme kapalı yüzey. Rank çubuğu ray + kırmızı dolgu; sezon satırı soluk, son günlerde amber.
- **Lig kartı (kademe renkle ayrılır, yüzey koyu kalır):** `--c-lk` (renk üçlüsü), `--c-lk-yazi` (açık ton), `--c-lk-a` (ışık gücü). Kenar 1 px ligin renginde, sol üstten radyal ışık, üst kenarda 1 px ışık çizgisi; kalkan rozet aynı çizim, arkasında ligin renginde 50 px disk.

  | Lig | renk | ad tonu | ışık |
  |---|---|---|---|
  | Bronz | 229,154,92 | `#f4bf91` | .22 |
  | Gümüş | 215,224,227 | `#e8eff2` | .18 |
  | Altın | 255,196,61 | `#ffd780` | .20 |
  | Elmas | 127,220,255 | `#aee9ff` | .20 |
  | Fener | 255,224,102 | `#ffeaa0` | .20 + hafif hâle |
  | Günlük (gün kartı) | 94,200,255 | `#9bdcff` | .22 |
  | lig yok | 173,161,185 | `#d9ccb8` | .14 |

  Lig ilerleme çubuğu ray + lig renginde dolgu; "Lig ödülü" çukur kutu, sayı amber; Günlük yıldızları amber, boşlar soluk.
- **İlk üç:** ip, ray, çivi ve sallanma yok. Koyu kart, madalya renginde üstten ışık (`--c-pm`: altın, gümüş, bronz), madalya diski dolu ve sayısı koyu; 1. kart en ışıklı (`#221a22`, hafif hâle), adı `#ffe2a6`. Sen ilk üçteysen kart kor kenar + altta kor çizgi.
- **Liste:** 4–50 satırları loş (`--c-kart-alt`, 1 px çizgi, 2 px taban), sıra çukur dairede. **Senin satırın** (`li.ben` ve alttaki yapışık `.sr-ben`) ışıkta: kor radyal ışık, sıcak kenar, altta kor çizgi, kor sıra dairesi, "sen" kor etiket; Koleksiyon'daki seçili kartın kalıbı. Listede yerine kayınca eğilme yerine kısa ışık (`cSatirIsik`, yalnız saydamlık). Puanın yoksa satır loş, "Oyna ›" amber. Az oyunculu haftada yapay satırlar kesik çizgili çukur.
- **Durumlar:** "Sıralamaya ulaşılamadı", kapalı, boş ve yükleniyor: ip yerine ince ışık çizgisi, kanca sallanmaz (yüklenirken yavaş nefes, `cNefes`, yalnız saydamlık; hata ve kapalıda loş ve kopuk çizgi); "Yeniden dene" ve "Günlük Kuyu'yu oyna" C ana düğme. "Meydan oku" notu çukur kutu, bant ve eğilme yok.
- **Kurallar:** yeni keyframe `cSatirIsik` (ve Dilim 3'ün `cNefes`'i); `:hover` yalnız `@media (hover: hover)` içinde; hareket azaltmada animasyon ve geçişler kapalı; bulanıklık yalnız ışıkta (koyu bulanık gölge yok); büyüme/zoom yok. Boy veren tek kural başlık (`h2`); büyük yazı boyları `arayuz.css`'ten aynen gelir.
- Yeni Türkçe metin yok (`en.js` değişmedi); yeni dosya yok; yeni ses yok (sessiz kalan an yok: dokunuşların sesi bugünkü gibi).

## 2. Kapsam

`#ekYarisma` içi: üst çubuk, yenile, Kapışma şeridi (Sıradan/Ranked, rank çubuğu, sezon), Haftalık/Günlük sekmeleri (Dilim 1 sekme kalıbı), bilgi satırı, lig/gün kartı, ilk üç, 4–50 listesi, senin satırın (listede ve altta), yapay satırlar, durumlar (hata, kapalı, boş, yükleniyor), not. Dışarıda kalan: HUD, oyun alanı, oyun mantığı, sıralama ve lig kuralları; `engine.js`, `gen.js`, `ekonomi.js`, `online.js`, `sunucu/`; Profil, Ayarlar, pass, Görevler.

## 3. Denetim (anahtar açık)

**Yöntem:** Dilim 4 ile aynı (depoya girmeyen sürücü, başsız Chrome, geçici profil, iş bitince silindi; yerel sunucu, `?olcum_gonder=0&canli=0`; `*.workers.dev`, Firebase, googleapis, gstatic engelli). Sıralama yanıtları gerçek sunucuya gitmeden sahte: istek adresi `http://localhost:8799` (yerel, `yerelKilit` serbest), CDP `Fetch` ile yakalanıp sahneye göre yanıtlanır (dolu, boş, hata, bekleyen). "Ben" bilgisi `kuyu.online.sen` ile. Engellenen tek dış istek virüs koruyucusunun sayfaya eklediği betik.

**Sahneler (13):** Haftalık dolu (Gümüş, ben 87. sırada listenin dışında, "son gönderim"), Haftalık liste kaydırılmış (ben 7., listede ve altta), ilk sırada ben (Altın), Haftalık 140 oyuncu ben dışarıda (Bronz), lig yok (4 oyuncu + 16 yapay, puanın yok), Elmas (ben 2.), Fener (ben 3., Challenger), hata, yükleniyor, kapalı; Günlük dolu (ben 5.), Günlük boş ("İlk sen ol!"), Günlük hata. Rank kademeleri sahnelere dağıtıldı (Bronze, Silver, Gold, Platinum, Diamond, Master, Challenger).

| Çekim | Boylar | Sayı | 44 px altı | Kesik/taşan | JS hatası |
|---|---|---|---|---|---|
| TR | 360×640, 375×667, 390×844, 430×932 | 52 | 0 | 0 | 0 |
| EN | aynı dört boy | 52 | 0 | 0 | 0 |
| Büyük yazı TR | 360×640, 390×844 | 26 | 0 | 0 | 0 |
| Büyük yazı EN | 360×640 | 13 | 0 | 0 | 0 |
| Hareket azaltma | 360×640, 390×844 | 26 | 0 | 0 | 0 |

Makine yüklüyken (gruplar paralel) dört çekimde betikler yarıda yüklendi; sürücü bunları sayılmadan yeniden çekti, temiz. Birleşik görüntülerde yükleme ekranı yok (kontrol edildi).

Büyük yazı: yeni kurallar boy vermediği için (başlık dışında) `arayuz.css`'in büyük yazı boyları aynen geçerli. 360×640'ta büyük yazıyla ilk üçün alt yarısı alttaki yapışık "senin satırın"ın arkasında kalır (kaydırınca görünür); anahtar kapalıyken de aynı yerleşim.

## 4. Piksel kanıtı (anahtar kapalı)

**Yöntem** Dilim 1–4 ile aynı: eski sürüm v0.99.103 (`git archive 6eb98e8`, ayrı yerel sunucu) ve yeni sürüm aynı tohum kaydıyla, `?cila=0`; sabit `Date` (14/12/2026 09:00 UTC), tohumlu `Math.random`, çekimde `performance.now` sabit, CSS animasyonları son hâlde, tuvaller gizli, sürüm etiketi maskeli; her sahneden önce `localStorage` temiz; sahte sıralama yanıtları iki sürümde aynı; PNG. Eski ve yeni ikişer kez çekildi.

**Kapsam:** Yarışma'nın 13 sahnesi ve Dilim 4'ün 25 sahnesi (Market, ürün sayfasının yedi durumu, Koleksiyon) × 2 boy (390×844, 360×640) = 76 ekran.

**Sonuç:**
- **Yarışma 26/26, Market ve Koleksiyon 36/36 ekranda fark 0.** (Üç ekranda iki eski çekim kendi aralarında farklıydı, çekim zamanlaması; bu ekranlarda da yeni çekim eski çekimlerden biriyle birebir aynı.)
- **Ürün sayfası 14/14 ekranda fark yalnız odak çerçevesi** (bilinçli istisna, §9.2): eskiden programla odak verilen düğmenin (AL, KUŞAN, "Video izle …", "Koleksiyon'da gör" ya da Vazgeç) çevresindeki halka artık yok; farklı pikseller yalnız o halkanın şeridinde (390'da 2068–6696 piksel, kutu düğmenin çevresi). Önce/sonra ve fark görüntüsü `_urun-odak-once-sonra.jpg`.

## 5. Kontrast (AA)

`kontrast5.py` (70 çift, yarı saydam katmanlar alttaki zeminle, ışığın en parlak noktasında karıştırılarak; çalışma klasöründe). **Muaf olmayan en düşük 4,85:1:** VS `#fff4e6` / `#c8323f` (20 px kalın, Dilim 2 ile aynı). Diğerleri: Sıradan 5,01, Ranked 5,12, senin satırın metresi 5,47, 1. kartın alt satırı 6,32; lig kartı üst etiketleri `#d9ccb8` ile 6,4 üstü; lig adları 9 üstü. İlk ölçümde 1. kartın altın ışığında soluk alt satır 3,25 ve lig kartı üst etiketleri 3,3–4,8 idi; etiketler `#d9ccb8` (1. kartta `#e9d7bf`) oldu, Altın/Elmas/Fener ışığı .24–.28 → .20, 1. kartın ışığı .30 → .26. Başlangıç işareti (§9): kart üstünde 10,0, kilitli çukurda 10,7, seçili ışıklı kartta 4,78 (ikon, ≥3:1). Muaf: rank rozeti ve kalkan (değişmedi), süs çizgileri.

## 6. Kare süresi

**Yöntem:** `kare5.js` (çalışma klasöründe, Dilim 4'ün `kareM.js` kalıbı), 390×844, rAF kare aralığı; her ölçüm taze sayfa (aynı kayıt, 50 satırlı sahte Haftalık, sen 7.), işlemci yavaşlatması 1×, 4×, 6×; her hücre 5 sayfanın ortancası; ölçüm sırasında makinede başka iş yok. Kaydırmada her karede `#ekYarisma` `scrollTop` rAF ile değişir (1,6 sn aşağı ~1430 px, 1,6 sn yukarı; ekran 120 Hz, 8,3 ms = tam hız).

| Sahne | CPU | kapalı: ortanca / p95 / >34 ms | açık: ortanca / p95 / >34 ms |
|---|---|---|---|
| Yarışma açılışı (tablo gelir, liste çizilir) | 1× | 8,3 / 8,4 / 0 | 8,3 / 8,4 / 1 |
| Yarışma açılışı | 4× | 8,3 / 8,4 / 2 | 8,3 / 8,4 / 2 |
| Yarışma açılışı | 6× | 8,3 / 16,7 / 2 | 8,3 / 8,4 / 2 |
| Liste dikey kaydırma (1430 px, aşağı ve yukarı) | 1× | 8,3 / 8,4 / 0 | 8,3 / 8,4 / 0 |
| Liste dikey kaydırma | 4× | 8,3 / 8,4 / 0 | 8,3 / 8,4 / 0 |
| Liste dikey kaydırma | 6× | 8,3 / 16,6 / 0 | 8,3 / 8,4 / 0 |

Açık ve kapalı aynı sınıfta: kaydırmada iki tarafta da ortanca tam hız, 34 ms üstü kare yok; 6×'te kapalıda birkaç sayfanın p95'i 17 ms (açıkta değil; sınır değerinde, gürültü). Açılışta 34 ms üstü kareler ekranın ilk çizimi (iki tarafta 0–2). Listede filtre yok (yalnız durum ekranının tek kanca simgesinde ışık için `drop-shadow`); ışıklar gradyan ve `box-shadow`; kendi satırının ışığı yalnız saydamlık animasyonu.

## 7. Testler

Hepsi yerel; gerçek sunucuya istek yok.

- `node tools/kontrol.js`: Tamam, sürüm etiketi **0.99.104** (`timeout 100` ile).
- 0 dönenler: online, deneme, ekonomi, gorev, pass, oda-cekirdek, gecis, pilot, hover (52 `:hover` satırı, 0 hata), ad-dil, hayalet, yildiz.
- bot, nisan, spam, oyuncu: çıktılar v0.99.103 ile **bayt bayt aynı**.
- oda-test: tek başına, sırayla: yeni 0 ("Tamam: hata yok", 48/48 maç), eski (v0.99.103) 0; çıktılar aynı.
- Ürün sayfası odağı: CDP ile yedi durum × anahtar kapalı/açık (§9.2).

## 8. Görüntüler

Çalışma klasöründe (depoya girmez), `C:\Users\toreh.DESKTOP-HI2O4OQ\AppData\Local\Temp\claude\s\591499435996\scratchpad\g33d5\`:

- `_tr390x844.jpg`, `_en430x932.jpg`, `_tr360.jpg`, `_en360.jpg`, `_buyuk360.jpg`, `_buyuk390.jpg`, `_az360.jpg`: §3'ün 13 sahnesi, anahtar açık.
- `_yarisma-once-sonra.jpg`: anahtar kapalı ve açık yan yana (390×844).
- `_rank-kapisma.jpg`: yedi rank kademesi (Ranked düğmesindeki rozet) ve lig/gün kartları, Sıradan yeşil ve Ranked kırmızı; anahtar kapalı ve açık.
- `_baslangic-once-sonra.jpg`, `_urun-odak-once-sonra.jpg`: §9.

## 9. Fable kararları (Dilim 4'ün açık noktaları)

1. **Koleksiyon'daki Başlangıç işareti (sol üstteki boş halka) görünür.** Dilim 4'ün rozet kuralı (`.nds` kontur `#09070d`) koyu kartta halkayı siliyordu. Yeni kural yalnız `html.cila` altında: `.nd-baslangic .nds { fill: none; stroke: #cbc1b3 }` (Koleksiyon şeridi, Market kartı, ürün sayfası). Nötr açık gri-krem, hâle yok. Kontrast: kart `#1b1522` üstünde 10,0, kilitli çukur üstünde 10,7, `#15101b` üstünde 10,5, seçili ışıklı kartta 4,78 (hepsi ≥3:1). Görüntü `_baslangic-once-sonra.jpg`. Piksel kanıtına etkisi yok (anahtar kapalıyken `cila.css` yüklenmez; Koleksiyon ekranları fark 0).
2. **Ürün sayfası açılış odağı ürün adında** (Kapışma kararıyla aynı kalıp): `screens.js` → `urunBasOdak()` ürün adına (`#urunAd`, h2) `tabindex="-1"` verir ve odaklar; açılışta ve satın alma başarısında. `arayuz.css` → `#urunKatman #urunAd[tabindex="-1"]:focus { outline: none; }`. Hiçbir düğme seçili görünmez; Vazgeç ve "Koleksiyon'da gör" klavye sırasında yerinde. CDP ile doğrulandı (anahtar kapalı ve açık, yedi durum): açılışta odak `H2#urunAd`, çerçeve yok; Tab ile ilk gelen sayfanın ilk düğmesi (AL / KUŞAN / "Video izle, +5" / "Koleksiyon'da gör" / Vazgeç), ikinci Tab Vazgeç (ya da Tamam). **Anahtardan bağımsız, üçüncü bilinçli istisna** (hikâye notu ve Kapışma odağının yanına; `DURUM.md`'de yazılı). Piksel kanıtı: ürün sayfasının 14 ekranında fark yalnız odak çerçevesi (§4), görüntü `_urun-odak-once-sonra.jpg`.
3. **360'ta "Henüz … yok" notu** (Çerçeve ve Rozet sekmesinde şeridin sonunda yarı dışarıda başlıyor): dokunulmadı, `DURUM.md`'de bilinen durum.
4. **Büyük yazıda iki satıra kırılan "nadirlik · tür"**: olduğu gibi kaldı.
5. **Ürün önizleme tuvali ve kutu penceresi**: dokunulmadı.

## 10. Anahtar açıkken hâlâ yarım boyalı ekranlar ve açık noktalar

- **Hâlâ yarım boyalı (sıradaki dilim):** Profil, Ayarlar içi, pass ve Görevler (Dilim 1'in kabuğu var, içleri bugünkü mor/krem).
- **Rank rozeti** bilerek aynı: kademeler rozetin kendi renkleriyle ve düğmenin yazısıyla ayrılıyor; düğmenin zemini koyu olduğu için Silver ve Platinum rozetleri ufak boyda birbirine yakın görünebilir (telefonda bakılmalı).
- Senin satırın listedeyken ve alttaki yapışık satır aynı anda görünebilir (bugünkü davranış); ikisi de ışıklı.
