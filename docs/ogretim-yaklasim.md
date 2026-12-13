# Görev 9 · Adım adım el ve oyunu durdurmayan tanıtım (YAKLAŞIM, 08/12/2026)

Törehan kararı 08/12. Bu belge Aşama 1'dir: yalnız yaklaşım ve taslak. Oyun kodu, sürüm, mekanik, nişan kuralı, üretici ve rastgele sayı sırası değişmedi. Onaydan sonra Aşama 2'de uygulanır. **Törehan 08/12 onayladı; Aşama 2 v0.99.67'de uygulandı, ayrıntı §5.**

- Taslak görüntüler `docs/ogretim/` altında; dört boyutta (360×640, 375×667, 390×844, 430×932) ve iki İngilizce örnek.
- Taslak betiği `docs/ogretim/taslak.js`. Yerel önizlemede konsoldan yüklenir, canlı oyuncuya görünmez. Kullanım betiğin başında: `OgretimTaslak.el('bas' | 'birak' | 'buraya', 'sol' | 'sag')`, `.kart([...])`, `.etiket('hiz')`.
- Görüntülerin arka planı gerçek oyundur. (a)–(d) 1. bölüm, (e) 7. bölüm başı, (f) Günlük başı, (g) 10. bölüm ortası. Bindirme taslaktır: sağ üstte pembe "TASLAK" etiketi.

| Görüntü | Dosya |
|---|---|
| (a) el: sola bas | `a-sola-bas-{360,375,390,430}.jpg`, `a-sola-bas-en-375.jpg` |
| (b) el: sağa bas | `b-saga-bas-{360,375,390,430}.jpg` |
| (c) yanlış dokunuş: "buraya" | `c-buraya-{360,375,390,430}.jpg` |
| (d) bırak | `d-birak-{360,375,390,430}.jpg` |
| (e) koşu başı kartı, tek öğe | `e-kart-tek-{360,375,390,430}.jpg` |
| (f) koşu başı kartı, iki öğe | `f-kart-iki-{360,375,390,430}.jpg`, `f-kart-iki-en-375.jpg` |
| (g) bölüm içi asılı etiket | `g-etiket-{360,375,390,430}.jpg` |

## 0 · Bugün ne var, kodda ne bulundu

- **1. bölüm ipucu** (`game.js` → `drawTouchHint`): ilk 4 tutunmada iki yarı da soluk boyanır, iki yazı ("Sola dokun", "Sağa dokun") ve alt satır ("Basılı tut: ipe sarıl · Bırak: savrul") aynı anda görünür. Üstüne 1. bölümün üç duvar yazısı (`bolumler.js` KISA no 1) gelir. Hangi an hangi yana basılacağı söylenmez.
- **Kontrolün iki ayrıntısı** öğretimi doğrudan etkiliyor:
  - **Kısa dokunuş boşa gider.** Parmak kalkınca kanca geri döner (`engine.js` → `release`). Bas-çek bir dokunuş, kanca halkaya varmadan bittiyse hiçbir şey yapmaz. Görev 8 ölçümündeki "kısa dokunuş" modeli tam budur.
  - **Halkanın üstüne basmak bazen zaten çalışıyor.** `aimTemel` içinde "hassas dokunuş" var: dokunulan nokta erişilebilir bir halkaya 40 birimden yakınsa o halka alınır, yarı kuralı aranmaz. Yani halkaya tam basan oyuncu çoğu zaman tutunur. Başarısız olduğu yerler üç: menzil dışındaki (daha yukarıdaki) halkaya basmak, halkanın biraz yanına basmak (40 birim ≈ 375 px ekranda 42 px) ve kısa dokunuş. Bu durumlarda yarı kuralı çalışır ve çoğu kez boş atış olur. Kural değişmeyecek; öğretim yalnız yarıyı gösterecek. Halkaya isabetli dokunuş "doğru" sayılır.
- **Tanıtım kartları** (`INTRO`, `maybeIntro` → `openIntro`): öğe ekrana ilk girince `paused = true`. 24 kart var, metinler 2–4 cümle. Hikâye'de sınır yok. Sonsuz modlarda koşu başına bir öğe kartı (`ogeSiniri`).
- **Yeni öğelerin Hikâye'de ilk çıktığı bölüm** (`createKisa` taraması):
  - 1 ff · 7 ahşap · 10 hız · 16 kutu · 20 kor · 22 yay · 25 şerit · 28 sarkaç · 34 makara · 37 geçit · 41 fırlatma · 45 su izliyor · 49 zincir · 50 çark · 53 kalkan · 54 fener · 55 kanat · 69 akıntı.
  - Her bölüm en çok bir yeni öğe getiriyor. İki öğeli koşu başı Hikâye'de pratikte olmaz; Günlük, Haftalık ve Kapışma'da olur.

## 1 · Karar 1: adım adım el (yalnız 1. bölüm, ilk yolculuk)

### Kim görür

- `mode === 'level'`, `levelNo === 1`, 1. bölüm geçilmemiş (`best[1].done` yok) ve `save.seen.el` yok.
- Eski kayıtlar görmez: 1. bölümü geçmiş herkes. 1. bölümün ortasında kalmış kayıtlar görür; zararı yok.
- Deneme modları (`yuzDeneme`, `sarkitDeneme`) görmez.

### Görünüş (taslak a–d)

- **Yalnız basılacak yarı yanar.** Başparmak bölgesi (ekranın alt ~%44'ü) o yarının renginde: sol turkuaz `COL_SOL`, sağ sarı `COL_SAG`. Görünüş soluk dolgu, kesik kenarlı yuvarlak pano.
- **Öteki yarı sönük.** Bütün yükseklikte hafif, başparmak bölgesinde daha koyu karartma.
- **Bağ:** hedef halkanın çevresinde yarının renginde ince bir halka. Halkadan parmağın ucuna kesik, ince bir çizgi iner. "Bu halka → buraya bas" ilişkisi tek bakışta görünür ve halkaya değil alta basmayı söyler.
- **Parmak:** krem, kalın çizgili işaret parmağı, başparmak bölgesinin ortasında.
  - "Bas" adımında aşağı-yukarı kayarak basar; uçta basış izi.
  - "Bırak" adımında yukarı kalkar; üstünde üç kısa çizgi.
  - Büyüme ya da yakınlaşma yok, yalnız kayma.
- **Tek kelime:** parmağın altında krem çip, 14 px Lilita: "Bas, basılı tut" / "Bırak" / "Buraya". Bir an yalnız biri görünür; bugünkü üç satır birlikte görünmez.
- **Duvar yazıları:** rehber açıkken 1. bölümün üç duvar yazısı çizilmez. Rehber bitince ya da sonraki 1. bölüm koşularında çizilir. Yalnız `game.js` çizimi; `gen.js` ve yerleşim aynı.
- **Kaldırılan:** bugünkü `drawTouchHint` kalkar.
- `reduceMotion`: parmak kıpırdamaz; çip ve yarı ışığı yeter.

### Hangi halka, hangi yan

- **Rehberin halkası:** Çıra'nın tutunduğu (ya da az önce bıraktığı) halkanın üstündeki en yakın halkadır, yani bölümün yolundaki sıradaki adım. Yanı, `E.aim(sim, 0.25 | 0.75)` hangisinde o halkayı veriyorsa odur.
- **İki yan da aynı halkayı veriyorsa** (1. bölümün ilk halkası böyle; bkz. a) halkanın Çıra'ya göre durduğu yan gösterilir.
- Hiçbir yan vermiyorsa (bekleme ya da tepe) rehber o an çizilmez.
- **Rehberin dışında ama geçerli bir yukarı halkaya tutunmak yanlış sayılmaz;** rehber yeni yerden sürer.

### Adımlar ve sırası

Her tutunma tek bir döngüdür:
1. **Bas** (a, b): yalnız rehberin yarısı yanar, parmak basar, çip "Bas, basılı tut".
2. Doğru yana basılınca kanca atılır. Parmak basılıyken ip sarılır: yarı yanık kalır, parmak basılı durur, çip aynı.
3. **Bırak** (d): ip halkaya ~0,35 sn kala (ip boyu − `MIN_LEN` ≤ `CFG.REEL` × 0,35 ≈ 266 birim) parmak kalkar, çip "Bırak", bağ çizgisi söner.
   - Oyuncu basılı tutup asılı kalırsa "Bırak" durur (asılıyken tehlike yok).
   - Erken bırakırsa sorun değil: Çıra savrulur, sıradaki adıma geçilir.
4. **Bıraktığı an** sıradaki halkanın "Bas" adımı başlar (havada). Taş Kuyu'da düşüş sınırı 26 m; havada basmaya vakit var.

Faz planı:

| Faz | Tutunma | Görünen |
|---|---|---|
| 1 · tam el | 1–3. doğru tutunma | yarı ışığı + sönük öteki yarı + bağ + parmak + çip |
| 2 · yalnız ışık | 4–5. doğru tutunma | yarı ışığı + bağ; parmak ve çip yok, "Bırak" adımı yalnız kısa bir yukarı ok (Çıra'nın üstünde) |

- **Biter:** 5 doğru tutunma ve son ikisi hatasızsa. Sonra `save.seen.el = true`, rehber bir daha görünmez.
- **Geri dönüş:** Faz 2'de yanlış dokunuş olursa sıradaki tutunma yeniden Faz 1. Sayaç sıfırlanmaz, yalnız "son iki hatasız" şartı yeniden aranır.
- **Tavan:** 10 tutunmada ya da bölüm bitince rehber sessizce biter. Öğretim sonsuza uzamaz. 1. bölüm 15 düğüm.
- **Sönme olursa:** sönme kartı bugünkü gibi. Bölüm baştan başlayınca rehber Faz 1'den, sayaç kaldığı yerden sürer. Sayaç oturumdadır, kayda yazılmaz; sayfa yenilenirse Faz 1'den başlar.

### Yanlış dokunuş (c)

**Tanım** (sonuca göre, rehber açıkken):
- **Boş atış** (`missShot`), ya da
- **Aşağıdaki halkaya tutunma** (Görev 8'in `asagi` ölçütü), ya da
- **Kısa dokunuş:** bastı, kanca tutunmadan parmak kalktı.

Ölçüm için bir de **"halkaya dokunuş"** ayrılır: dokunuş noktası görünür bir halkanın 60 birim içindeyse ve sonuç yukarıdakilerden biriyse. (v0.99.95, Görev 30: dokunmatikte hassas dokunuş kapalı. `og_halka` adı ve hesabı aynı; anlamı artık "halkaya dokunarak seçmeye çalıştı, yan kuralı başka hedef aldı": dokunuş yanlışın nedeni değil, oyuncunun halkaya dokunma alışkanlığının izi. Fare ve kalemde eski anlamı da taşır.)

**Ne olur** (oyun durmaz; kural değişmez):

| Durum | Görünen |
|---|---|
| Boş atış ya da halkaya dokunuş | Dokunulan yerde soluk, kesik bir ×. × izinden doğru yarının başparmak bölgesine kavisli kesik ok. Parmak doğru yarıda sağa sola salınır, çip "Buraya" (~1,2 sn). Sonra "Bas" görünüşüne döner. |
| Kısa dokunuş | Parmak aynı yarıda basılı kalır, basış izinin çevresinde basılı tutma halkası dolar (dolgu; büyüme değil). Çip "Basılı tut". O tutunma bitene kadar böyle. |
| Aynı tutunmada 2. yanlış | Aynısı; ek olarak öteki yarının karartması koyulaşır (0,30 → 0,50). |
| 3. ve sonrası | Ek bir şey yok. Yazı, ceza, durma yok. |

Taş Kuyu'da boş atış ipi bırakmaz (`bosBirak` 19. bölümden itibaren). Asılıyken yanlış dokunuşun bedeli yalnız 0,4 sn kilit.

### 2–3. bölüm: hafif tekrar

- **2. bölüm:** ilk 2 tutunmada Faz 2 görünüşü (yarı ışığı + bağ, parmaksız). Kimler görür: ilk yolculukta 2. bölümü geçmemiş herkes; 1. bölüm rehberini bitirmişse de görür, ucuzdur.
- **2–3. bölüm "buraya" desteği:** aynı tutunmada art arda 2 yanlış dokunuşta, o tutunma için bir kez Faz 1 görünüşü (parmak + "Buraya"). 3. bölüm geçilince bu destek de kapanır.
- **4. bölümden sonra rehber yok.** Sönme kartı ve hatırlatması (1–6) sürer.

### Sönme hatırlatmasıyla 1. bölümdeki kalabalık

- **Rehber açıkken (1. bölüm, `seen.el` yok) sönme hatırlatma etiketi gösterilmez.** Rehber aynı şeyi gösteriyor. O bölümün hatırlatma hakkı (`save.seen.sonmeHatir[1]`) harcanmaz; rehber bittikten sonra 3. sönme olursa bugünkü gibi çıkar.
- **Hatırlatma açıkken rehber zaten yoktur.** Böylece ikisi hiç aynı anda görünmez.
- **Sönme kartı** (koşu bitince, bir kez) değişmez. 1. bölümde rehber Faz 1'e döner.
- **Koşu başı kartı 1. bölümde yok** (aşağıda §2). Ateşböceği halkası etiketi de 1. bölümde yok. Ateşböceği halkasının kartı 2. bölüm başında (2. bölümde 3 ff halkası var).

### Dil

Çipler TR + EN:

| TR | EN |
|---|---|
| Bas, basılı tut | Tap and hold |
| Basılı tut | Hold |
| Bırak | Let go |
| Buraya | Here |

`js/dil/en.js`'e eklenir. EN çipleri 360 px'te sığıyor (a-en, 375 px görüntü). Sağdan sola dil yok.

### Ölçüm önerisi (OLAY_TUR + olcum-rapor birlikte; Worker'ı Fable dağıtır)

Hepsi yalnız sayaç; kişisel veri yok.

| Olay | `bolum` | `sure` | `ilerleme` | Ne zaman |
|---|---|---|---|---|
| `og_basla` | 1 | – | – | rehber ilk kez açıldı (oturumda bir kez) |
| `og_adim` | doğru tutunma no 1–5 | – | – | o adıma ulaşıldı (huni: kim nerede bırakıyor) |
| `og_halka` | tutunma no 1–10 | – | – | halkaya (60 birim) dokundu, sonuç yanlış |
| `og_yanlis` | tutunma no 1–10 | – | – | başka yere dokundu, sonuç boş atış ya da aşağı |
| `og_kisa` | tutunma no 1–10 | – | – | kısa dokunuş (kanca tutunmadan parmak kalktı) |
| `og_bitti` | 1 | rehberde geçen sn | hatasız bitti 1 / tavandan bitti 0 | rehber bitti |
| `og_tekrar` | 2 ya da 3 | – | – | 2–3. bölümde "buraya" desteği göründü |

- **Taşmayı önleme:** `og_halka`, `og_yanlis` ve `og_kisa` her tutunmada en çok 3 kez yazılır.
- **Sunucu:** `OLAY_TUR` regex'ine `|og_(basla|adim|halka|yanlis|kisa|bitti|tekrar)|` eklenir.
- **`tools/olcum-rapor.js` "Öğretim" bölümü:**
  - başlayan, adım hunisi 1–5, bitiren, bitirme oranı;
  - ortalama rehber süresi, hatasız bitiren payı;
  - tutunma no'ya göre halka / yanlış / kısa dokunuş;
  - 2–3'te destek sayısı;
  - 1. bölümün `b_ilk` ve `b_olum` sayılarıyla yan yana.

## 2 · Karar 2: tanıtım kartı koşu başında, bölüm içinde oyun hiç durmaz

### Koşu başı kartı (e, f)

- **Ne zaman:** Koşu başlamadan önce, ilk dokunuştan önce.
  - Hikâye'de Çıra başlangıç çengelinde asılıyken.
  - Günlük ve Haftalık'ta zemindeyken.
  - Kart açıkken oyun ve saat durur (`paused`). Kapanınca koşu bugünkü gibi başlar.
  - Bu bir "oynamadan önce" duraklamasıdır; bölüm içinde kart açılmaz.
- **Görünüş:** bugünkü tanıtım kartının kalıbı (`#yeniKatman`: alt pano, kalın çizgi, Lilita, "YENİ" rozeti), çizim + başlık + **tek cümle**. Düğme **"Başla"** (bugün "Anladım").
- **İki öğe** (f): tek kart, iki satır. Her satırda solda 56 px çizim, sağda başlık + tek cümle; tek "Başla". Rozet "YENİ · 2". Sayfa çevirme yok, tek dokunuş.
- **0,6 sn dokunma koruması** (sönme kartındaki gibi): oyuncu haritadan "Oyna"ya basıp hemen dokunuyor olabilir.
- **Klavye ve geri:** Enter, Boşluk, Esc ve Android geri tuşu "Başla" sayılır.
- **Günün kuralı ve Hikâye etiketi** (`#hikayeKart`): kart açıkken bekler, kart kapanınca bugünkü gibi gösterilir. (f)'de taslakta gizlendi; bugün koşu başında görünüyor.

### Neyin kartı çıkar: önceden taramak

- **Hikâye:** bölüm baştan bütünüyle üretiliyor. `startLevel`'de `sim.rings`, `rects`, `boxes`, `gucler`, `fireflies` ve `akintilar` taranır, görülmemiş öğeler bulunur. Rastgele sayı çekmez.
- **Günlük ve Haftalık:** kuyu `def.extend` ile yukarı doğru üretiliyor; ileride ne olduğu baştan belli değil.
  - Öneri: **gölge üretim.** Aynı tohum ve ayarla ikinci bir `createEndless` / `createHaftalik` kurulur, boş bir sahte sim üzerinde 300 m (6 000 birim) yukarıya kadar `extend` edilir, türler toplanır.
  - Üretecin durumu ve rastgele sayısı her `def`'in kendi kapanışında. Gerçek koşunun sayı sırası değişmez; gölge atılır.
  - Ufkun ötesindeki yeni öğeler kartsız kalır: yalnız etiket alır, kartı sonraki koşuda gelir.
  - Ölçü: 300 m üretmek birkaç ms.
- **Kapışma:** parkur tohumu maçtan önce belli; aynı gölge tarama. Bugünkü maç öncesi makara kartı (`kapMakaraKart`) bu kartın kendisi olur.
  - Botla maçta sayım kart kapanınca başlar (bugünkü gibi).
  - Canlı maçta sayım sunucunun anında başlar; kart sayım başlarken kendiliğinden kapanır (bugünkü gibi). Sayım gecikmez.

### Kaç öğe, hangi sıra

- **Bir kartta en çok 2 satır.**
- **Sıra:**
  1. Kurallar önce, çünkü canı ilgilendirir: su, su izliyor, boş yan ipi bırakır, el yorulur.
  2. Sonra nesneler, koşuda ilk karşılaşılacak olan önce (taramadaki yükseklik sırası).
- **Kalanlar** bu koşuda kartsızdır. Ekrana ilk girince "YENİ" rozetli etiket alır; `seen` yazılmaz, kartı sonraki koşunun başında gelir.
- Bugünkü `OGE_KARTLARI` sınırının amacı (art arda kart yağmuru olmasın) böylece korunur. Hikâye'de bölüm başına zaten en çok bir yeni öğe var. Sonsuz modlarda bugünkü "koşu başına 1 öğe" yerine "koşu başına en çok 2 satır".
- **1. bölümde koşu başı kartı yok** (öğretim tek başına; §1).

### Bölüm içi asılı etiket (g)

- **Ne zaman:** Karta yazılan ya da kartı ertelenen bir öğe, o koşuda ekrana ilk girince (bugünkü `maybeIntro` görünürlük denetimi, `inView`) bir kez.
- **Görünüş:** sönme hatırlatmasının dili.
  - Krem etiket, kalın çizgi, sert gölge; 24 px mini çizim + başlık 14 px Lilita (mini yazı kuralına uygun) + küçük "YENİ" rozeti (yalnız kartı ertelenmiş öğede).
  - Öğenin yanında, dünyaya bağlı: kamera ile kayar. Öğeden etikete ince kesik ip.
  - ±2° salınım, büyüme yok.
- **Yer:**
  - Öğenin ekran ortasına bakan yanında; Çıra'nın ve hedef işaretinin üstüne binmez.
  - Öğe üst panelin altında 110 px'ten yukarıdaysa etiket öğenin altına.
  - Ekran kenarından 6 px içeride kalır.
- **Süre:** 2,5 sn, sonra kayarak çıkar. Oyuncu o öğeye tutunursa hemen çıkar.
- **Aynı anda en çok bir etiket;** ikincisi 0,5 sn arayla sıraya girer.
- **Oyunu durdurmaz;** dokunuş alır (`pointer-events: none`).
- Kart görülmüş öğe için **en çok iki koşu** (kartın koşusu ve sonraki), sonra hiç.

### Olaya bağlı kartlar: yeni yerleri

| Kart | Bugün | Öneri | Neden |
|---|---|---|---|
| `bos` (Bu tarafta hedef yok) | ilk boş atışta, havada durdurur | **Kalkar.** | 1. bölümde rehberin "Buraya"sı, 1–6'da sönme kartının "Boş yana bastın"ı ve bugünkü mini "bu tarafta yok" yazısı aynı şeyi söylüyor. Sönme kartıyla çakışma da biter. |
| `bosBirak` (yeni) | – | **Koşu başı kuralı**, 19. bölüm başı (ilk `def.bosBirak` bölümü) | Bugün bu bilgi `bos` kartının içinde ("Maden'den sonra ip de bırakılır") ve çoğu oyuncu onu 1–6'da görüyor; 19'a gelince unutulmuş olur. Önceden bilinen bir bölüm kuralı. |
| `kurtarma` | menzilde hedef kalmayınca durdurur | **Asılı etiket**, Çıra'nın yanında: "Dokun: kanca uzanır". İlk dokunuşa ya da 3 sn'ye kadar; durmaz. | Anında yapılacak bir şey; durdurmak yerine işaret. Kurtarma işareti (`drawRescueMarker`) zaten çiziliyor. |
| `akis` | ilk akışta durdurur | **Koşu sonu şeridi:** sonuç kartında küçük "Yeni: Akış!" satırı, tek cümle. Koşu içinde bugünkü mini "AKIŞ x2" yazısı ve efekti yeter. | Ödül anı; açıklaması koşu bitince. |
| `su` | `waterStart`'ta (Günlük'te koşu ortası) durdurur | **Koşu başı kuralı** (Günlük ve Haftalık ilk koşu) | Sonsuz modda su baştan bellidir. |
| `bolgeSu` | 45. bölümde koşu başına yakın durdurur | **Koşu başı kuralı** (45. bölüm) | Bölüm kuralı, önceden bilinir. "Yanlış tarafa basarsan ip bırakılır" cümlesi `bosBirak` kartına geçer. |
| `kayma` | sonsuz modda asılı kalınca | **Koşu başı kuralı** (`def.grip` sonluysa) | Bugün hiçbir modda `grip` sonlu değil; kart uyuyor, eşleme hazır kalır. |
| `zincir`, `firlat` | ekrana girince durdurur | **Koşu başı + asılı etiket** | Tarama ile önceden bilinir. |
| güçler (kalkan, fener, kanat) | ekrana girince durdurur | **Koşu başı + asılı etiket** | Tarama ile önceden bilinir. |
| `kor` | ekrana girince ya da ilk tutunmada | **Koşu başı + asılı etiket** | Nesne. |
| `makara` (Kapışma) | maç öncesi kart | **Aynı kart** (tek cümle, "Başla") | Zaten maçtan önce. |
| `yuzen`, `sarkit`, `makara` deneme kartları | deneme modunda ekrana girince | **Koşu başı** (deneme modunun ilk koşusu) | Deneme modu kuralı önceden belli. |

### Kart metinleri: tek cümle (TR + EN)

Başlıklar bugünkü kartlarla ve `en.js` çevirileriyle aynı. Yeni olan yalnız `bosBirak`.

| Anahtar | Yer | TR başlık | TR cümle | EN başlık | EN cümle |
|---|---|---|---|---|---|
| `ff` | koşu başı (2. bölümden) + etiket | Ateşböceği halkası | Tutun ya da içinden geç: ateşböceği senin. | Firefly ring | Grab it or fly through it: the firefly is yours. |
| `ahsap` | koşu başı + etiket | Ahşap | Kanca ahşaba saplanır: panelin olduğu yana bas. | Wood | Your hook sticks in wood: tap the panel's side. |
| `hiz` | koşu başı + etiket | Hız halkası | Tutun, varmadan bırak: yukarı fırlarsın. | Speed ring | Grab it and let go before you arrive to shoot up. |
| `kutu` | koşu başı + etiket | Kutu ve düğme | Kutuyu kendine çek, düğmeye düşür: kapak açılır. | Box and button | Pull the box over and drop it on the button to open the hatch. |
| `kor` | koşu başı + etiket | Kor halka | 1,5 saniye sonra söner: hemen sıradakine atıl. | Cinder ring | It burns out in 1.5 seconds: move on fast. |
| `yay` | koşu başı + etiket | Yay halkası | Tutun: seni okun yönüne fırlatır. | Spring ring | Grab it: it launches you along the arrow. |
| `kapi` | koşu başı + etiket | Rüzgâr şeridi | Akış sürerken içinden geç: akış bir artar. | Wind strip | Pass through while in flow: your flow goes up by one. |
| `sarkac` | koşu başı + etiket | Sarkaç halka | Sallanır: hangi yandaysa o yana bas. | Pendulum ring | It swings: tap whichever side it's on. |
| `makara` | koşu başı + etiket; Kapışma maç öncesi | Makara halkası | Tutun, rayın altın parçasında bırak: fırlarsın. | Pulley ring | Grab it and let go on the gold part of the rail to launch. |
| `gecit` | koşu başı + etiket | Geçit | Mor halkaya tutun: seni yukarıdaki mor çıkışa taşır. | Gate | Grab the purple ring to ride to the purple exit above. |
| `firlat` | koşu başı + etiket | Fırlatma yolu | Turuncu oklu halkadan akışla fırla, ateşböceğine uzan. | Launch path | Launch from the orange arrow ring in flow to reach the firefly. |
| `zincir` | koşu başı + etiket | Ateşböceği zinciri | 1, 2, 3'ü akış kopmadan al: +{n} ateşböceği. | Firefly chain | Grab 1, 2, 3 without breaking your flow: +{n} fireflies. |
| `cark` | koşu başı + etiket | Döner çark | Yükselen halkaya tutun, yükselirken bırak: fırlarsın. | Spinning wheel | Grab the rising ring and let go as it rises to launch. |
| `akinti` | koşu başı + etiket | Akıntı sütunu | Akış sürerken içinden ipsiz geç: süzülerek yükselirsin. | Updraft column | Fly through it in flow without a rope to glide up. |
| `guc_kalkan` | koşu başı + etiket | Kalkan | Bir düşüşünü affeder: son güvenli halkaya sıçrarsın. | Shield | Forgives one fall: you jump back to your last safe ring. |
| `guc_fener` | koşu başı + etiket | Fener | 8 saniye boyunca çevrendeki ateşböcekleri sana gelir. | Lantern | For 8 seconds, nearby fireflies come to you. |
| `guc_kanat` | koşu başı + etiket | Kanat | 3 saniye kendiliğinden yükselirsin, sonra sıradakine bas. | Wings | You rise on your own for 3 seconds, then tap the next ring. |
| `su` | koşu başı kuralı | Su | Su altında bekler: düşersen yakalar. | Water | Water waits below: fall and it catches you. |
| `bolgeSu` | koşu başı kuralı (45) | Su artık seni izliyor | Su en yüksek halkanın altında bekler: düşersen yakalar. | The water is following you now | Water waits below your highest ring: fall and it catches you. |
| `bosBirak` (yeni) | koşu başı kuralı (19) | Boş yan ipi bırakır | Burada boş yana basarsan ip de bırakılır. | Empty side lets go | Here, tapping an empty side drops your rope too. |
| `kayma` | koşu başı kuralı | El yorulur | Asılı kaldıkça yay azalır, bitince elin kayar. | Your grip tires | The arc drains while you hang; then you slip. |
| `akis` | koşu sonu şeridi | Akış! | Varmadan bırak, havada sıradakine tutun: akış uzar. | Flow! | Let go before you arrive and grab the next in the air: flow grows. |
| `kurtarma` | asılı etiket (olay anı) | – | Dokun: kanca uzanır | – | Tap: your hook reaches up |
| `yuzen` | deneme koşu başı | Yüzen halka | Su gelince yüzer ve seni taşır: tepeye varmadan atıl. | Floating ring | It floats up with the water: jump off before the top. |
| `sarkit` | deneme koşu başı | Sarkıt | Titremeye başlayınca o halkadan ayrıl. | Stalactite | When it starts shaking, leave that ring. |
| `bos` | – | (kalkar) | – | – | – |

- Uzun açıklamalar (hız halkasının ustalık çarpanı, fırlatma yolunun "sönük değilken" ayrıntısı, çarkın "acele etmez"i) karttan düşer.
- Bunların yeri: bölümün duvar yazıları (bugün de var, ör. 10. bölüm "Çekilirken bırakırsan daha da hızlanırsın") ve haritadaki bölüm sayfasının ipucu.

### Durumlar

- **İlk görüş:** kart koşu başında; etiket öğe ekrana girince.
- **Tekrar:** kart bir kez (`save.seen[k]`); etiket en çok iki koşu. Kart ertelendiyse "YENİ" rozetli etiket her koşuda, kartı gelene kadar.
- **Eski kayıt:** `seen` bayrakları aynı anahtarlar; görmüş olan görmez. `seen.bos` artık okunmaz. `seen.bosBirak` yok: 19. bölümü daha önce geçmiş kayıtlar (`best[19].done`) bu kartı görmez, öbürleri bir kez görür.
- **Dil:** metinler `T()` / `dl()` ile; EN tablo yukarıda. 360 px'te iki satırlı kart sığıyor (f-360). EN örnek: f-en-375.
- **Ekran boyutları:** kart alt pano; 360×640'ta iki satırlı kartın üstünde oyun görünür kalıyor (f-360).
- **Hata ya da eksik çizim:** ikon yoksa yalnız başlık + cümle; kart yine açılır.
- **Duraklatma ve ana menü:** kart açıkken duraklatma düğmesi kartın arkasında kalır (bugünkü gibi). Ana menüye dönülürse kart kapanır, `seen` açılışta yazılmış olur (bugünkü gibi).

### CLAUDE.md §3 "Tırmanırken büyük yazı yok" (Aşama 2'de)

Önerilen yeni cümle:

> Açıklamalar koşu başında (oyun başlamadan önce, tek cümlelik tanıtım kartında), bölüm içinde öğenin yanındaki 2–3 sn'lik küçük asılı etikette ya da koşu bitince; bölüm içinde oyunu durduran kart yok.

## 3 · Aşama 2'de neye dokunulur, neye dokunulmaz

- **Dokunulur:** yalnız `js/game.js`, `index.html` (kart satırları, etiket kabı, rehber kabı), `css/arayuz.css`, `js/dil/en.js`, `sunucu/src/index.js` (`OLAY_TUR`), `tools/olcum-rapor.js`, `tools/online-test.js`, belgeler.
  - Rehber: başparmak bölgesi ve bağ tuvalde, ekran uzayında (bugünkü `drawTouchHint`'in yerinde). Parmak ve çip DOM'da (CSS kayma animasyonu, `reduceMotion`). Bağ her karede halkanın ekran yerine göre yeniden çizilir.
  - Kartlar: `maybeIntro` bölüm içinde kart açmaz, yalnız etiket ister. Koşu başında `kosuBasiKart()`. `bos` için `wantIntro` çağrısı kalkar. `akis` sonuç kartına geçer.
- **Dokunulmaz:**
  - `engine.js` (mekanik, nişan kuralı, hassas dokunuş);
  - `gen.js` (üretici, rastgele sayı sırası; gölge üretim ayrı bir `def` kurar, gerçeğinkine dokunmaz);
  - `bolumler.js` yerleşimi.
- **Denetim:**
  - `kontrol`, regresyon taban5 ile aynı;
  - yeni birim testi: gölge taramanın gerçek koşunun ilk 300 m'siyle aynı türleri verdiği ve gerçek koşunun rastgele sayı sırasının değişmediği;
  - `online-test` (og_* olayları).

## 4 · Açık sorular (Fable'a)

1. **Hassas dokunuş:** halkaya 40 birimden yakın dokunuş bugün o halkayı alıyor. Rehber bunu "doğru" sayacak; kural aynı kalıyor. Bu yorum doğru mu, yoksa Törehan "halkaya dokunmak sayılmaz" derken bu davranışın kalkmasını mı kastediyor? (Kalkarsa kontrol değişir; bu görevin kapsamı dışında sanıyorum.)
2. **`bos` kartı tamamen kalksın mı?** Öneri evet: rehber, sönme kartı ve mini yazı aynı işi görüyor. `bosBirak` koşu başı kuralı (19. bölüm) yeni görünür bir kart; onay gerekir.
3. **Akış koşu sonu şeridi:** sonuç kartına bir satır ekliyor (görünür arayüz değişikliği). Kabul mü, yoksa akış için yalnız bugünkü mini yazı ve efekt mi kalsın?
4. **Gölge üretim ufku:** 300 m önerdim. Ufkun ötesindeki ilk karşılaşmalar yalnız etiket alıyor. Başka bir ölçü (ör. oyuncunun o moddaki rekoru) istenir mi?
5. **2. bölüm Faz 2 tekrarı** herkese mi (öneri), yoksa yalnız 1. bölüm rehberini tavandan (hatalı) bitirenlere mi?
6. **Kart düğmesi "Başla"** mı, bugünkü "Anladım" mı? Koşu başında "Başla" daha doğru görünüyor.

## 5 · Uygulama (v0.99.67, Aşama 2)

Fable'ın yanıtları (08/12): (1) hassas dokunuş kalır, halkaya isabetli dokunuş doğru sayılır; (2) `bos` kartı kalkar, 19. bölüm başına `bosBirak` kuralı; (3) akış sonuç kartında bir satır, bir kez; (4) gölge ufku 300 m, gerçek koşunun rastgele sayısı testle kanıtlanır; (5) 2. bölüm Faz 2 tekrarı yalnız 1. bölümü yeni rehberle geçen kayıtlara (`save.seen.el`); (6) düğme "Başla". Kısa dokunuş kuralı aynı ("öğret ve ölç"): el "Bas, basılı tut" öğretir, kısa dokunuşta "Basılı tut" hatırlatır, `og_kisa` sayılır.

- **Rehber** (`game.js` → `ogMod`, `ogGuncelle`, `ogCiz`, `ogDom`, `ogTutun`, `ogYanlis`): hedef `aim` sonucundan (iki yarının yukarı hedefi; ateşböceği olmayan önce, yoksa alçaktaki). Adımlar `bas` → `tut` → `birak` (ip `CFG.REEL × 0,35`'ten kısa) ; `buraya` 1,2 sn (boş atış ya da aşağıdakine tutunma), `kisa` (bas-çek). Hedef halka parlar (ışık halkası, iki halka), bölge yarım ekran, bağ kesikli. Parmak, iz ve çip DOM'da (`#ogKat`), `reduceMotion`'da animasyonsuz. Bitiş: 5 doğru ve son ikisi hatasız ya da 10 tutunma (`seen.el` 1 hatasız / 2 tavandan).
- **Koşu başı kartı** (`kosuBasiBak`, `kartAc`): kurallar önce, en çok 2 satır, `#yeniSatirlar`. Hikâye'de `KuyuTanitim.tara(sim)` (salt okunur), Günlük/Haftalık'ta `KuyuTanitim.golge(...)` (ayrı `def`, 300 m). Sonsuz üretici `endlessUretici()` ile kapandı: gölge ve gerçek aynı tohumla ama ayrı rastgele sayı akışıyla kurulur. Kart açıkken bölüm notu (`hikaye`) kuyruğa girer, kart kapanınca gelir (`screens.js` → `hikayeBosalt`). Kapışma'da genel tarama yok; makara deneme kartı (Kapışma makara, `openIntro`) bugünkü gibi kaldı.
- **Asılı etiket** (`etiketKare`, `etiketAc`, `etiketYer`, `drawEtiketIp`): her 6 karede bir bakılır, öğe göstergenin altına (üstten 110 px) girince açılır, 2,5 sn, aralarında 0,5 sn; öğe başına en çok 2 (`save.etiketN`). Kurtarma etiketi bir kez.
- **Ölçüm** `og_basla` (1), `og_adim` (doğru tutunma no 1–5), `og_halka` (yanlış dokunuş halkanın üstündeydi) · `og_yanlis` (başka yerdeydi) · `og_kisa` (tutunma no, tutunma başına türü en çok 3), `og_bitti` (1, süre sn, 1 = hatasız), `og_tekrar` (2 ya da 3). Rapor `tools/olcum-rapor.js` → "Öğretim". **Worker dağıtımı gerekiyor.**
- **Denetim:** `kontrol`, regresyon taban5 ile birebir, `node tools/tanitim-test.js` (10 sonsuz kuyu: gölge taraması gerçek koşuyu değiştirmiyor, türler aynı; Hikâye taraması salt okunur), `online-test` (og_* olayları), tarayıcıda doğru oynayan bot rehberi 5 tutunmada bitirdi.
- **Gerçek uygulama görüntüleri** `docs/ogretim/uygulama/` (360×640, 375×667, 390×844, 430×932):

| Görüntü | Dosya |
|---|---|
| (a) 1. bölüm: sola bas | `a-sola-bas-{360,375,390,430}.jpg`, `a-sola-bas-375-en.jpg` |
| (b) sağa bas | `b-saga-bas-{…}.jpg` |
| (c) yanlış yana: "Buraya" | `c-buraya-{…}.jpg` |
| (d) "Bırak" | `d-birak-{…}.jpg` |
| (e) kısa dokunuş: "Basılı tut" | `e-basili-tut-{…}.jpg` |
| (f) koşu başı kartı, tek öğe (7. bölüm) | `f-kart-tek-{…}.jpg` |
| (g) koşu başı kartı, iki satır (Günlük) | `g-kart-iki-{…}.jpg`, `g-kart-iki-375-en.jpg` |
| (h) asılı etiket (10. bölüm, görülmüş) | `h-etiket-{…}.jpg` |
| (i) asılı etiket "YENİ" (Günlük) | `i-etiket-yeni-{…}.jpg` |

- **CLAUDE.md §3** bu görevde değiştirilmedi (Fable'ın önerdiği cümle Törehan'a iletildi; kural dosyası yalnız Törehan'ın onayıyla değişir).
