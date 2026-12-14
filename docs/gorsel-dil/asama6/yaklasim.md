# Aşama 6 · Arayüz cilası: üç yön, tek vitrin (Görev 32, v0.99.99)

Amaç: arayüzü "düzgün ve tutarlı"dan "cilalı"ya taşımak. Yerleşim ve bilgi düzeni (E ana ekranı, alt sekme, Aşama 3–5 ekranları) aynı kalır; değişen yalnız yüzeyin dili ve dokunuşun hissi: derinlik ve malzeme, hareket, tek kalıptan pencere ve bildirim, ses ve titreşim.

Bu sürümde yalnız vitrin var. Oyunun görünüşü değişmedi: `index.html` ve oyunun js dosyaları yalnız sürüm etiketiyle değişti; vitrin oyundan yalnız okur (metinler `js/dil/en.js`, simgeler `js/ikon.js`, Çıra `js/karakter.js` ve `js/game.js` içindeki `korCiz`).

- **Vitrin:** `vitrin/asama6.html` (yayında https://thorehan.github.io/hoook/vitrin/asama6.html). Üstte A / B / C; seçim adreste kalır (`?yon=a|b|c`). Ayrıca `?dil=tr|en`, `?yazi=buyuk`, `?hareket=az`, `?ses=0`; ölçüm ve kare dizisi için `?yavas=8` bütün süreleri uzatır.
- **Katman:** `vitrin/cila.css`. Bugünkü `--g-*` belirteçlerinin (`css/arayuz.css`) üstüne kurulur. Her yönün kendi değişken seti var (`.cila-a`, `.cila-b`, `.cila-c`); bileşenler (`.c6-*`) yalnız `--c-*` okur. Seçilen yön oyuna geçerken kök öğeye tek sınıf eklenir, bileşenler oyunun düğme ve pencerelerinin yerine sırayla geçer (§7).
- **Sayfa düzeni:** `vitrin/asama6.css` (yalnız vitrinin üst çubuğu ve bölümleri), `vitrin/asama6.js` (parçalar, ses, sıra).
- Vitrin servis çalışanı listesinde değil (oyunun açılışını yavaşlatmasın); `tools/kontrol.js` vitrin klasörüne bakmıyor, değişmedi.

## 1. Ortak iskelet (üç yönde aynı)

Beş parça, gerçek verilerle:

1. **Düğme takımı:** ana, ikincil, yıkıcı, simge düğme, sekme, anahtar. Durumlar: normal, basılı, devre dışı (altında nedeni: "10. bölümü geçince açılır"), yükleniyor, odak.
2. **Sonuç kartı:** 33. Alevi Koru (Maden; par 35, Akış hedefi x13, 3 ateşböceği). Üç durum: 2★ yeni (önceki 1★; ödül 196, REKOR, "3★: üç madalyayı aynı koşuda al"), 2★ en iyi 3★ ("en iyi: 3★", ipucu yok, rekor yok), 3★ rekor (ödül 360). Ödüller oyunun formülüyle: (100 + 25 × ateşböceği + 50 Kusursuz + 50 Akış) × çarpan. v0.99.97 kuralı: kart bu koşunun yıldızını gösterir; v0.99.98: "en iyi: n★" yalnız bu koşu en iyiden düşükse. Yıldızlar tek tek oturur, ödül sayarak artar, rekor rozeti en sonda gelir.
3. **Pencere kalıbı:** tek iskelet: simge, (üst etiket), başlık, (metin, ek satır), bir ana düğme, bir ikincil, kapat. Üç örnek: satın alma onayı (Madenci kaskı, Nadir · Baş, bakiye 1240 → 1020, "AL · 220", "Vazgeç"; onaylayınca yükleniyor → kapanır → "Madenci kaskı alındı ve kuşanıldı"), ödül (Kış Işığı, "12. basamak!", "Ücretsiz: Kutu hazır" → "Al" → "+45 ateşböceği cüzdana eklendi"), hata ("İnternet yok", "Bağlantını denetle.", "Tekrar dene" / "Bota karşı oyna"; yeniden denemede yükleniyor, başarısızsa kısa "hayır" hareketi). Perde koyulaşır; perdeye dokunmak, Esc ya da kapat kapatır; odak pencerede döner, kapanınca açan düğmeye geri gider.
4. **Bildirim kalıbı:** başarı, görev tamamlandı, uyarı. Sıraya girer, aynı anda tek bildirim (bekleyen sayısı "+2"), kendiliğinden çekilir (2,6 sn, kalan süre çubuğu), basılı tutunca durur; yukarı ya da yana kaydırınca kapanır, kısa kaydırmada yerine yaylanır.
5. **Ana ekran:** üst satır (ateşböceği 1240, altın 35, ayarlar), "34. BÖLÜM / Makara Rayı" ve madalya noktaları, ipte Çıra, OYNA + VS Kapışma, alt sekme çubuğu (Market noktalı rozet, Yarışma "2" rozetli; seçili sekme E simgesine döner).

Ortak kurallar:

- **Boylar:** 360×640, 375×667, 390×844, 430×932; güvenli alan (`env(safe-area-inset-*)`) üst çubukta, pencere katmanında ve bildirimde.
- **Dil:** TR + EN (üstte TR/EN). Metinler oyunun sözlüğünden (`en.js`); sözlükte olmayan beş metin vitrinin küçük sözlüğünde (§10).
- **Büyük yazı:** `html.buyuk-yazi` (oyundaki ayarla aynı sınıf): gövde 17/22, etiket 14/18, küçük 15/19; alt sekme yazısı 13 px (370 px altı genişlikte 12), beş sütunda "Koleksiyon" sığsın diye. Büyük yazıda da 360 ve 390'da (TR + EN) kesik yazı 0.
- **Dokunma alanı:** en az 44 px (düğmeler 48 + kalın kenar; sekme ve anahtar 44/56). Denetim betiği her boyda 0 küçük alan buldu.
- **Kesik yazı yok:** denetim betiği her boyda ve iki dilde taşma ve kesik yazı aradı; 360 genişlikte "Bölüm 34" düğmesi dar ızgarada kesiliyordu, ızgara düğmesinin iç payı ve yazısı küçüldü; EN "All three in a row" → "All three". Son durum 0.
- **Büyüyerek gelme yok:** hiçbir geliş hareketinde scale yok (dosyada tek `scale` basılı düğmenin yüzünde). Pencere ve bildirim kayarak ve solarak gelir.
- **Hareket:** yalnız `transform` ve `opacity` (geçişlerde başka özellik yok; denetlendi). Çıra'nın ipte salınımı da artık CSS `rotate` (bileştiricide); tuvalde yalnız alev ve göz kırpma çizilir, saniyede ~12 kare.
- **Hareket azaltma:** `prefers-reduced-motion` ya da vitrindeki "Hareket azalt": hiçbir canlandırma ve geçiş yok, ama son hâl okunur (pencere ve bildirim görünür, yıldızlar dolu, ödül son sayısında, rekor görünür; Çıra durur).
- **Hover:** her `:hover` tek satırlık `@media (hover: hover) { … }` içinde (`tools/hover-test.js` biçimi).
- **Koşu içi öğeler:** HUD, nişan çizgisi, halka işaretleri bu çalışmanın dışında; dokunulmadı.
- **Simgeler:** KuyuIkon dili (E: asılı dolu nesne, D: çizgi). Vitrine özgü üç simge aynı kuralla çizildi: D kapat (X), D ses açık/kapalı, E "kopmuş ip" (bağlantı yok). Emoji yok.
- **Ücret:** sıfır. Yazı tipleri oyunun kendi Baloo 2 ve Figtree dosyaları; görsel, ses paketi, yapay zekâ görseli yok; dışarıdan indirme yok. Sesler oyunun yolu ile (osilatör + üstel sönüm) çalışma anında üretilir.

## 2. Basınca küçülme (.96) neden yalnız B'de

Kural "büyüyerek ya da yakınlaşarak gelen öğe yok". Basılı düğmenin küçülmesi bir geliş hareketi değil, parmağa verilen cevap: öğe yerinde durur, yalnız basılıyken %4 ezilir, bırakınca geri döner. B'nin malzemesi yumuşak plastik; ezilme o malzemenin dili (kalın kenara oturma + hafif sıkışma). A'da kâğıt çıkartma ezilmez, yalnız kalın kenarına oturur (scale 1). C'de yüzey cam ve ışık; basınca ışık söner, boyut değişmez (scale 1). Seçim B olursa bu tek istisna `--c-bas-olcek` belirteciyle kapatılabilir (0,96 → 1).

## 3. Yön A · Askıda Menü, gelişmiş

Bugünkü Askıda Menü'nün (İstişare 5, Aşama 1–5) gerçek malzemeye kavuşmuş hâli. Kuyu dünyasına en yakın, oyunun kanca ve ip çekirdeğiyle aynı dili konuşan yön.

- **Belirteçler:** zemin #130d1b (koyu kuyu), kart kâğıdı #f6eedd → #ebdfc5, kart yazısı #1d1428, soluk #554766; ahşap #8c5731 / #7f4d28 / #5d3519 (damar ve budak degradeyle); ip #dcc89b; vurgu --g-kor #ff7a2f, kalın kenar #b44c17; yıkıcı #e0403a koyu yazıyla; odak #ffd36a. Kontur 2,5 px #1a0f2e (sistem.md'deki 2 px kuralının kalın kâğıt sürümü). Köşe 14 / 10 / 8.
- **Malzeme:** kâğıt kalınlığı (sert alt gölge iki katman: kâğıt kenarı + kontur), kıvrık köşe (`.c6-kose`), kâğıt lifi (çok hafif çizgi degradesi), ahşap kiriş ve raf (damar, budak, ek yeri), burgulu ip ve halka. Bulanık gölge yok.
- **Düğme:** çıkartma; 6 px kalın alt kenar; basınca yüz kenarına oturur (translateY 5 px), küçülmez. Yükleniyor: ipte kayan üç nokta.
- **Kart:** kâğıt, iki ipten kirişe asılı; sonuç kartı kirişten iner.
- **Pencere:** sabit kirişten iki iple sarkar; geliş: yukarıdan iner, ip gerilir, küçük salınım (rotate ≤ 0,9°), 900 ms; çıkış: yukarı çekilir 260 ms.
- **Bildirim:** kâğıt etiket, delik halkası ve kısa iplerle üstten sarkar; sallanarak gelir (620 ms), yukarı çekilir.
- **Yıldız:** çıkartma; her biri biraz eğik (−6°, 3°, −2°) yapışır. Rekor: eğik kırmızı çıkartma.
- **Alt sekme:** ahşap raf; seçili sekme kâğıt etiket.
- **Hareket eğrileri:** çıkış cubic-bezier(.2,.8,.2,1), giriş (.55,0,.8,.3), yay (.3,1.3,.55,1) küçük aşma; süreler dokun 90 / kısa 200 / giriş 620 / çıkış 260 / uzun 900 ms.
- **Ses (ahşap ve kâğıt):** düğme tok ahşap vuruşu (330 Hz üçgen + kâğıt hışırtısı), onay iki notalı ksilofon (392 → 523), ödül dört notalı ksilofon arpeji, yıldız 1–3 yükselen ksilofon (659 / 784 / 988, oyunun madalya notalarına yakın), bildirim kâğıt hışırtısı + tek nota, hata iki inen tok nota, kapanış kısa hışırtı. Titreşim: düğme 10, onay [12,40,12], ödül [15,50,15,50,30], yıldız 12/12/16, bildirim 8, hata [30,60,30].

## 4. Yön B · Oyuncak

Hybrid-casual dolgunluğu, ama Hoook'un turuncu / lacivertinden türetilmiş; düz degrade şeker değil, kalın kenarlı plastik.

- **Belirteçler:** zemin #100e33, sahne #221e6b → #0f0d30; kart plastik #3f3bb0 → #322e93 → #2b2882, kart yazısı #fff6e6, soluk #d4cff5; vurgu turuncu #ffa859 → #ff7a2f → #f2621b, kenar #b1420c; ikincil krem #fff8ea → #fbe8c2; yıkıcı #ff7468 → #de3329; odak #ffe066. Köşe tam yuvarlak düğme, kart 24.
- **Malzeme:** üstte ışık şeridi (yarı saydam beyaz, iç), kalın koyu alt kenar, canlı doygun renk. Bulanık gölge yok; parlaklık iç şeritle.
- **Düğme:** dolgun hap; basınca kenara oturur ve %4 ezilir (§2). Yükleniyor: zıplayan üç top.
- **Pencere:** alttan yay gibi gelir (aşar, geri oturur, 560 ms), simge sallanır; çıkış aşağı 240 ms.
- **Bildirim:** kapsül, yukarıdan zıplayarak; simge sallanır.
- **Ödül:** ateşböcekleri madalyalardan dönerek sayaca uçar (translate + rotate), her varışta sayaç küçük zıplar. Yıldız dönerek düşer ve zıplar.
- **Alt sekme:** plastik çubuk; seçilen sekmenin simgesi zıplar.
- **Hareket eğrileri:** yay (.34,1.7,.5,1) belirgin aşma; dokun 110 / kısa 220 / giriş 560 / çıkış 240 / uzun 1000 ms.
- **Ses (oyuncak):** düğme yukarı kayan "pop" (520 → 900 Hz), onay iki yükselen kayma, ödül sikke çınlaması (kare + sinüs, beş nota), yıldız 1–3 yükselen zıplak notalar (523 / 659 / 784, oktav kayması), bildirim yukarı kayma, hata aşağı kayan vızıltı, kapanış aşağı kayma. Titreşim daha belirgin: düğme 14, onay [15,30,25], ödül [20,40,20,40,20,40,40], yıldız 16/20/28, bildirim [10,30,10], hata [40,40,40].

## 5. Yön C · Fener ışığı

Karanlık kuyu ve Çıra'nın ışığı. En sakin, en özgün yön; önemli olan aydınlanır, gerisi loş kalır.

- **Belirteçler:** zemin #09070d, sahne üstten sıcak hâleli; kart mat #1b1522 → #15101b, kart yazısı #f3e7d3, soluk #ada1b9; ince çizgi rgba(255,214,170,.14) 1 px; vurgu kehribar ışık (radyal #ffc480 → #ff8f43 → #ff7a2f) ve dış hâle; ikincil koyu mat; yıkıcı koyu zemin üstüne #ff9f8f yazı (kırmızı ışık değil, kırmızı yazı); odak #ffbf7a. Yazı ağırlığı 700 (koyuda 800 fazla parlıyor).
- **Malzeme:** mat yüzey, kenarlarda sıcak ışık hâlesi, üst kenarda ince ışık çizgisi. Ana düğme ve seçili öğe ışık kaynağıdır; ikinciller loş.
- **Kural farkı:** sistem.md "bulanık gölge yok" der. C'nin hâlesi bulanık bir ışıktır (box-shadow / radyal degrade). C seçilirse bu kural yalnız ışık için açılır: hâle yalnız ana düğmede, seçili sekmede, ödül simgesinde ve yıldızda; gölge olarak (koyu, aşağı) bulanıklık yine yok.
- **Düğme:** basınca ışık söner (hâlenin opaklığı düşer), boyut değişmez, 2 px oturur. Yükleniyor: nefes alan üç ışık.
- **Pencere:** solarak ve 14 px kayarak gelir (420 ms), perde ortada aydınlık, kenarda koyu (spot ışığı); simgenin arkasında hâle uzun solmayla (1200 ms) yanar. Çıkış 320 ms.
- **Bildirim:** loş şerit, simgenin arkasında küçük ışık; solarak ve kayarak.
- **Yıldız:** yerinde yanar (opaklık + 5 px), arkasında ışık hâlesi yükselir ve biraz söner; parıltı tozu (birkaç nokta yükselip söner). Rekor: ince kehribar çerçeve.
- **Ana ekran:** Çıra'nın üstünde ışık konisi; alt sekmede seçili sekmeyi aydınlatan ışık kayar.
- **Hareket eğrileri:** aşma yok; çıkış (.25,.7,.3,1), giriş (.45,0,.7,.4); dokun 140 / kısa 280 / giriş 420 / çıkış 320 / uzun 1200 ms. Çıra'nın salınımı daha ağır.
- **Ses (fener):** yumuşak atak, cam tınısı, uzun kuyruk, düşük seviye: düğme kısa cam tıkı (1320 Hz), onay iki notalı çan (523 + 784), ödül dört notalı çan arpeji, yıldız 1–3 yüksek çanlar (1047 / 1319 / 1568), bildirim tek çan, hata alçak iki sinüs, kapanış inen yumuşak ton. Titreşim en hafif: düğme 5, onay 10, ödül [8,60,8,60,12], yıldız 8/8/10, bildirim 6, hata [20,80,20].

## 6. Ses ve titreşim (üç yönde ortak kurallar)

- Sekiz eşleme: düğme, onay, ödül, yıldız 1, yıldız 2, yıldız 3, bildirim, hata (+ kapanış). Hepsi oyunun `tone()` yolu: osilatör + kazanç, üstel sönüm 0,0001'e; A'ya ek olarak süzülmüş kısa gürültü (kâğıt / ahşap). Dosya yok, indirme yok.
- Vitrinin ses düğmesi kapalıysa hiçbir ses yok, AudioContext hiç açılmaz. Başlangıç değeri oyunun kaydındaki ses ayarı (`kuyu.v2` → `mute`, yalnız okunur).
- Titreşim oyunun kuralıyla: kayıttaki titreşim ayarı açıksa ve sayfa kullanıcı dokunuşu almışsa (`navigator.userActivation`). Vitrindeki "Titreşim" anahtarı vitrinde açar/kapatır, oyunun kaydına yazmaz.

## 7. Yayma maliyeti (seçilen yön oyuna geçerken)

Oyunda 15 ekran (`ek*`), 19 pencere/katman (`*Katman`, `kapPerde`, `odaPerde` …), tek bildirim işlevi (`screens.js` → `toast`, 48 çağrı yeri; çağrılar değişmez, yalnız işlev kalıba geçer). Ortak bileşen 10: düğme ailesi (`g-dugme` ve türevleri), sekme, anahtar, kart, pencere iskeleti, bildirim, sonuç kartı, üst satır hapı, alt sekme çubuğu, rozet.

| | A Askıda gelişmiş | B Oyuncak | C Fener ışığı |
|---|---|---|---|
| Belirteç | `--g-*` renkleri aynı kalır, malzeme eklenir | yüzey renkleri lacivert plastiğe döner | yüzeyler koyu mata döner, ışık belirteçleri eklenir |
| Ekran (15) | yüzey değişmez, düğme/kart malzemesi gelir | her ekranın zemini ve kartları yeniden boyanır | her ekranda "neyi aydınlatıyoruz" kararı |
| Pencere (19) | iskelete geçer (kiriş + ip) | iskelete geçer | iskelete geçer |
| Görsel risk | düşük (bugünkü dilin devamı) | orta (renk ağırlığı değişir; E simgeleri lacivertte test edilmeli) | orta-yüksek (koyu yüzeyde E simgeleri ve harita okunurluğu, sistem.md kural değişikliği) |
| Tahmini sürüm | 4 (1: belirteç + düğme/sekme/anahtar · 2: pencere iskeleti, 19 katman · 3: bildirim + sonuç kartı · 4: ana ekran, alt sekme, kalan ekranlar) | 5 (A'nın 4'ü + ekran zeminleri ve kart renkleri için 1) | 6 (A'nın 4'ü + ışık kararları ve koyu yüzey için 2) |

Her sürümde `?eski=` anahtarıyla eski görünüşe karşılaştırma (Aşama 3–5'teki gibi) önerilir.

## 8. Aşama 5'in yedi açık kararı, seçilen yönle

Bu görevde uygulanmadı. Her kararın önerilen seçeneği (Aşama 5 yaklaşımı) seçilen yöne şöyle oturur:

| Karar | A | B | C |
|---|---|---|---|
| 1 Yarışma (B merkez) | merkez kart kirişe asılı kâğıt; sıralama satırları ip boyunca etiketler | merkez kart plastik pano, ödül kupası zıplar | merkez aydınlık, diğer satırlar loş; kendi satırın ışıkta |
| 2 Profil (B kimlik kartı) | kimlik kartı kâğıt, köşesi kıvrık, rozetler çıkartma | plastik kart, rozetler dolgun düğmeler | koyu kart, rozetler kazanıldıkça yanar |
| 3 Pass (A üç sütun) | sütunlar ahşap raf, basamaklar asılı etiket | sütunlar plastik ray, alınan basamak zıplar | sütunlar loş; alınabilir basamak ışıklı, alınan sönük kalır |
| 4 Kapışma perdesi (B kuyu sahnesi) | perde kirişten iner, iki etiket iple | perde alttan zıplayarak | kuyu sahnesi karanlık, iki oyuncu ışıkta |
| 5 VS geçişi (A Çıra kayar) | Çıra ipte kayarak geçer, VS etiketi sallanır | Çıra yay gibi kayar, VS çıkartması döner | Çıra'nın ışığı perdeyi aydınlatarak geçer |
| 6 Kapışma sonuç kartı (A Aşama 4 iskeleti) | bu vitrindeki sonuç kartının iki kişilik hâli | aynı, plastik | aynı, kazananın tarafı aydınlık |
| 7 Harita tabelaları (A kiriş + asılı tabela) | doğrudan bu dil (kiriş, ip, kâğıt tabela) | tabelalar plastik levha | tabelalar fener; açık bölge yanar, kapalı loş |

A'da yedi kararın hepsi zaten kiriş / ip / kâğıt dilinde tasarlanmıştı; ek iş yok. B ve C'de her biri bir yüzey çevirisi ister.

## 9. Ölçümler

### 9.1 Kare süresi

Yerel sunucu, başsız Chrome (geçici profil), 390×844, CDP `Emulation.setCPUThrottlingRate` 1×, 4×, 6×; `requestAnimationFrame` aralıkları. Ekran 120 Hz (kare 8,3 ms). Beş sahne: boş (sayfa başı), sonuç kartı (3★ sırası, 3,6 sn), pencere (ödül aç → Al → kapat), bildirim (gir → bekle → çekil), ana ekran (sekme değiştir).

Tek geçiş (aynı sayfada beş sahne art arda), hücre: p95 kare süresi ms / 34 ms'den uzun kare sayısı:

| Yön | Hız | boş | sonuç | pencere | bildirim | ana ekran |
|---|---|---|---|---|---|---|
| A | 1× | 8.5 / 0 | 8.5 / 1 | 8.5 / 1 | 8.5 / 0 | 8.4 / 0 |
| A | 4× | 8.5 / 0 | 16.7 / 1 | 16.7 / 2 | 16.7 / 3 | 16.8 / 0 |
| A | 6× | 33.4 / 6 | 33.3 / 7 | 16.8 / 4 | 41.6 / 15 | 33.2 / 5 |
| B | 1× | 8.5 / 0 | 8.5 / 0 | 8.5 / 0 | 8.5 / 1 | 8.5 / 0 |
| B | 4× | 33.3 / 5 | 50.1 / 26 | 24.9 / 3 | 8.6 / 0 | 8.4 / 0 |
| B | 6× | 8.4 / 0 | 41.7 / 20 | 33.3 / 9 | 25.0 / 1 | 33.4 / 7 |
| C | 1× | 8.5 / 0 | 8.5 / 2 | 8.5 / 1 | 8.5 / 1 | 8.5 / 0 |
| C | 4× | 8.4 / 0 | 108.4 / 30 | 41.6 / 16 | 16.6 / 4 | 49.9 / 11 |
| C | 6× | 16.6 / 0 | 58.2 / 26 | 33.3 / 7 | 25.0 / 1 | 33.3 / 4 |

Tekrar (her ölçüm temiz sayfa, üç tekrarın ortancası), hücre: p95 ms / 34 ms'den uzun kare:

| Sahne | Hız | A | B | C |
|---|---|---|---|---|
| sonuç | 4× | 16.7 / 1 | 16.7 / 3 | 16.7 / 2 |
| sonuç | 6× | 25.0 / 5 | 25.0 / 7 | 25.1 / 6 |
| pencere | 4× | 16.6 / 3 | 16.6 / 1 | 8.5 / 2 |
| pencere | 6× | 16.7 / 1 | 16.7 / 2 | 16.6 / 2 |

Okuma: 1×'te bütün yön ve sahnelerde p95 8,5 ms (120 Hz'in tam karesi). 4×'te temiz sayfada sonuç ve pencere p95 ≤ 16,7 ms (60 kare/sn sınırı); 6×'te sonuç kartı 25 ms (~40 kare/sn), pencere 16,7 ms. Tek geçişte (aynı sayfada art arda, önceki sahnelerin artığıyla) dağılım çok daha geniş ve yönler arasında tutarsız (ör. C sonuç 4×'te 108 ms, 6×'te 58 ms): yönden çok ölçüm gürültüsü. Yönler arasında temiz ölçümde anlamlı fark yok; en ağır an üç yönde de sonuç kartının ilk karesi (kartın yeniden kurulması) ve B'nin uçan ateşböcekleri.

Not: başsız Chrome'da GPU yazılımla taklit edilir (SwiftShader); bileştirici ve tarama da ana makinenin yavaşlatılmış işlemcisinde çalışır. Bu yüzden 4× ve 6× sayıları gerçek telefondan kötümserdir; yönler arası karşılaştırma için anlamlıdır. Ölçüm sırasında bulunan ve düzeltilen iki şey: (1) Çıra tuvali her karede `clientWidth` okuyup zorunlu yerleşim yaptırıyordu (boyut artık ResizeObserver'dan; 6×'te tuval işi 481 → 134 ms / 4 sn); (2) Çıra'nın salınımı tuvalden CSS `rotate`'e taşındı, tuval saniyede ~12 kare.

### 9.2 Kontrast (WCAG 2.x)

Degradelerde iki uç da ölçüldü, en kötüsü yazıldı. Yazı 4,5:1, büyük yazı ve düğme yazısı (≥ 18,66 px kalın) 3:1, odak halkası 3:1.

| Yön | Çift | Oran | Eşik | |
|---|---|---|---|---|
| A | Kart yazısı / kâğıt (#1d1428 / #f6eedd → #ebdfc5) | 13.44:1 | 4.5:1 | geçer |
| A | Kart soluk / kâğıt (#554766 / #f6eedd → #ebdfc5) | 6.41:1 | 4.5:1 | geçer |
| A | Sayfa yazısı / zemin (#f6eedd / #130d1b → #1d1528) | 15.29:1 | 4.5:1 | geçer |
| A | Soluk / zemin (#b7afc9 / #130d1b → #1d1528) | 8.39:1 | 4.5:1 | geçer |
| A | Ana düğme (#0b0714 / #ff7a2f) | 7.66:1 | 3:1 | geçer |
| A | İkincil düğme (#0b0714 / #f6eedd) | 17.25:1 | 3:1 | geçer |
| A | Yıkıcı düğme (#0b0714 / #e0403a) | 4.71:1 | 3:1 | geçer |
| A | Devre dışı düğme (#6d6477 / #d3cabb) | 3.46:1 | 3:1 | geçer |
| A | Odak halkası / zemin (#ffd36a / #130d1b) | 13.42:1 | 3:1 | geçer |
| A | Sekme yazısı / ahşap (#f6eedd / #8c5731 → #7f4d28 → #5d3519) | 5.16:1 | 4.5:1 | geçer |
| A | Alt sekme (seçili değil) / ahşap (#f3e3c4 / #7f4d28 → #5d3519) | 5.54:1 | 4.5:1 | geçer |
| B | Kart yazısı / plastik (#fff6e6 / #3f3bb0 → #322e93 → #2b2882) | 7.95:1 | 4.5:1 | geçer |
| B | Kart soluk / plastik (#d4cff5 / #3f3bb0 → #2b2882) | 5.70:1 | 4.5:1 | geçer |
| B | Sayfa yazısı / zemin (#fff6e6 / #221e6b → #100e33) | 13.35:1 | 4.5:1 | geçer |
| B | Soluk / zemin (#cfcaf2 / #221e6b → #100e33) | 9.13:1 | 4.5:1 | geçer |
| B | Ana düğme (#0b0714 / #ffa859 → #ff7a2f → #f2621b) | 6.20:1 | 3:1 | geçer |
| B | İkincil düğme (#0b0714 / #fff8ea → #fbe8c2) | 16.52:1 | 3:1 | geçer |
| B | Yıkıcı düğme (#0b0714 / #ff7468 → #f0483e → #de3329) | 4.37:1 | 3:1 | geçer |
| B | Devre dışı düğme (#b7b2dd / #5b5690) | 3.28:1 | 3:1 | geçer |
| B | Odak halkası / zemin (#ffe066 / #221e6b) | 10.99:1 | 3:1 | geçer |
| B | Alt sekme (seçili değil) / plastik (#e6e2ff / #2b2882 → #201d6a) | 9.65:1 | 4.5:1 | geçer |
| C | Kart yazısı / mat (#f3e7d3 / #1b1522 → #15101b) | 14.60:1 | 4.5:1 | geçer |
| C | Kart soluk / mat (#ada1b9 / #1b1522 → #15101b) | 7.29:1 | 4.5:1 | geçer |
| C | Sayfa yazısı / zemin (#f3e7d3 / #110d17 → #09070d) | 15.71:1 | 4.5:1 | geçer |
| C | Soluk / zemin (#a99db5 / #110d17 → #09070d) | 7.48:1 | 4.5:1 | geçer |
| C | Ana düğme (#1c0d06 / #ffc480 → #ff8f43 → #ff7a2f) | 7.28:1 | 3:1 | geçer |
| C | İkincil düğme (#f3e7d3 / #251d30 → #1d1726) | 13.25:1 | 3:1 | geçer |
| C | Yıkıcı düğme (#ff9f8f / #2a1a22 → #21141b) | 8.36:1 | 3:1 | geçer |
| C | Devre dışı düğme (#6d6377 / #17121c) | 3.25:1 | 3:1 | geçer |
| C | Odak halkası / zemin (#ffbf7a / #09070d) | 12.39:1 | 3:1 | geçer |
| C | Bölüm etiketi (amber) (#ffbf7a / #110d17 → #09070d) | 11.87:1 | 4.5:1 | geçer |
| C | Alt sekme (seçili değil) / koyu (#8f839c / #0e0b12) | 5.48:1 | 4.5:1 | geçer |
| C | Sönük madalya yazısı (alınmamış) (#ada1b9 / #120e17) | 7.79:1 | 4.5:1 | geçer |

33 çiftin hepsi geçiyor (devre dışı düğmeler WCAG'de muaf, yine de 3:1 üstünde).

Ölçüm sırasında düzeltilen iki şey: A ahşabın açık ucu #9c653a → #8c5731 (sekme yazısı 4,20 → 5,16), C'de alınmamış madalyanın yazısı artık sönükleşmiyor, yalnız simgesi (3,62 → 7,79).

### 9.3 Denetim

Her yön × dört boy × TR (ve 360, 390'da EN): 44 px altı dokunma alanı 0, yatay taşma 0, kesik yazı 0. Dış istek: oyun ve vitrin hiçbir dış adrese istek atmadı. Bu makinedeki virüs koruması (Kaspersky) sayfaya kendi betiğini ekliyor (`gc.kis.v2.scr.kaspersky-labs.com`); bu istekler engellendi ve sayıldı; vitrinin kendi isteği değil.

İşlev denetimi (üç yönde aynı sonuç): bildirim uzun kaydırmada kapanıyor, kısa kaydırmada yerine dönüyor, kendiliğinden çekiliyor; "üçü art arda"da aynı anda tek bildirim (+2 bekliyor), sıra bitince 0. Pencere açılınca odak içeride, Tab ile dışarı çıkmıyor, Esc kapatıyor ve odak açan düğmeye dönüyor. Hareket azaltmada pencere ve bildirim hemen görünür (opaklık 1), sonuç kartı son hâlinde (3 yıldız dolu, 360, REKOR); çalışan tek canlandırma bildirimin hareketsiz süre sayacı.

## 10. Metinler

Sözlükte (`js/dil/en.js`) olmayan ve vitrinin küçük sözlüğünde duran: "Görev tamamlandı" → "Mission complete", yön adları ve vitrinin kendi açıklamaları. Oyuna geçerken "Görev tamamlandı" `en.js`'e eklenmeli. Gözlem: `en.js`'te "Görev" → "Task", "Görevler" → "Missions"; tek terime inmeli (öneri "Mission").

## 11. Öneri

**A (Askıda Menü, gelişmiş).** Gerekçe:

1. Hoook'un çekirdeği kanca ve ip; A'nın malzemesi (kiriş, ip, asılı etiket, sallanma) oynanışın kendisinden geliyor. B'nin plastiği her hybrid-casual oyunda var; C'nin ışığı güzel ama kuyunun içinden çok, kuyu temalı herhangi bir oyundan gelebilir.
2. İstişare 5'ten beri seçili dil; E simgeleri (asılı dolu nesneler), Aşama 3–5 ekranları ve Aşama 5'in yedi kararının hepsi bu dilde tasarlandı. Yayma en ucuzu (4 sürüm), risk en düşüğü.
3. Kontrast en yükseği (kâğıt üstünde yazı 13,4:1).
4. Kare süresinde üç yön denk (§9.1); seçimi performans değil dil belirlemeli.

C'nin iki fikri A'ya taşınabilir: (a) ödül anında simgenin arkasında kısa sıcak ışık, (b) hareket azaltmada ve sakin ekranlarda C'nin solma eğrisi. Bu, A'yı bozmadan "kuyu karanlık, Çıra ışık" duygusunu sonuç ve ödül anına getirir.

A'nın zayıf yanı: pencerenin sallanarak inişi 900 ms; sık açılan onay pencerelerinde uzun gelebilir. Öneri: ödül ve bölge sonu gibi seyrek anlarda 900 ms, onay ve hata pencerelerinde aynı iniş 520 ms (aşma küçük).

## 12. Törehan'a sorulacak kararlar

1. **Yön:** A / B / C / A + C'nin ödül ışığı (öneri: A + C ışığı).
2. **A'nın pencere inişi:** her pencerede 900 ms salınım / seyrek anlarda 900, onay ve hatada 520 ms (öneri) / her yerde 520 ms.
3. **Sesler:** seçilen yönün yeni ses takımı / oyunun bugünkü sesleri kalsın, yalnız eksikler (bildirim, hata, kapanış) eklensin.
4. **Titreşim:** seçilen yönün profili / bugünkü tek titreşim.
5. **(B seçilirse)** basınca %4 ezilme kalsın mı?
6. **(C seçilirse)** sistem.md'deki "bulanık gölge yok" kuralı ışık hâlesi için açılsın mı?

## 13. Açık noktalar

- Kare süreleri başsız Chrome'da ölçüldü; gerçek telefonda (orta sınıf Android) aynı sahneler için Törehan'ın telefon testi (§118) gözle doğrulama.
- Bildirimin kaydırarak kapanması CDP fare sürüklemesiyle (pointer olayları) denendi; gerçek parmakla telefon testinde bakılmalı.
- iOS Safari'de `navigator.vibrate` yok; titreşim yalnız Android'de.
- C'nin koyu yüzeyinde E simgelerinin koyu konturu (#1a0f2e) zeminle birleşiyor; C seçilirse simgelere ince açık kenar gerekebilir.
- `en.js`: "Görev tamamlandı" eksik, "Task" / "Missions" ikiliği (§10).
- Vitrin bölümleri `content-visibility: auto` ile ekran dışındayken çizilmiyor (sonsuz yükleniyor noktaları her karede hesaplanmasın); kaydırma çubuğu ilk geçişte biraz zıplayabilir. Oyuna geçerken gerekmez.
- Sonuç kartında ödül sayarken kart her tekrarda yeniden kuruluyor; en ağır kare bu (tekrar düğmesi). Oyunda kart zaten her bölüm sonunda bir kez kurulur.
