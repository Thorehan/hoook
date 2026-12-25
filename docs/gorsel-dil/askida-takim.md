# Askıda takımı (Görev 66, v0.99.148–159, yalnız `?takim=1`)

Törehan 23/12'de vitrindeki B yönünü seçti (`vitrin/pencere-takimi.html`): arayüz oyunun halkası, kancası ve ipiyle kurulur. Kod `js/takim.js`, `css/takim.css`; anahtar `js/gorunum.js`; test `tools/takim-test.js`.

## Parçalar
- **Nesneler:** `--tk-halka` (bakır), `--tk-halka-tam` (altın, "TAM"), `--tk-halka-kul` (sönmüş), `--tk-kanca`, `--tk-ip`. Koşudaki ölçü ve renkler.
- **Halka iki ölçüde:** *asan halka* (`--tk-halka`) koşudaki orandadır ve içine hiçbir şey konmaz. *Geniş halka* (`--tk-genis`, `-tam`, `-kul`) içinde işaret taşır; kenarı incedir. Üç büyük tuşun halkası (`--tk-tus`, `-kul`) da geniştir ama kenarı koşudaki kalınlığa yakındır.
- **Zemin:** Fener'in koyu mat zemini aynı kalır. Ahşap koyu tutulur ve ışığı Fener gibi üstten alır; iki dil böyle yan yana durur.
- **Pencere:** ortada iki halkadan asılı krem başlık levhası, sağ üstte bakır kapatma halkası (54 px), gövde ahşap levha, düğmeler levhanın koyu alt şeridinde.
- **Düğme:** birincil sağda, sığmazsa en altta; ikincil solda. Tehlikeli eylem kızıldır ve birincil olamaz: silmede ve yedek yüklemede birincil "Vazgeç"tir. Kuralı `KuyuTakim.duzen` uygular.
- **Anahtar:** kanca karşı halkaya geçer, ip gerilir, halka altına döner. Ses, müzik ve titreşim kirişten sarkan üç büyük halkadır. Kapalıyken ip kopar, halka düşüp eğilir, kül rengi olur ve simgenin üstü çizilir.
- **Satır:** iki ipe asılı tek levhada, ince ayraçlarla. Halka ve perçin satırlarda yok.
- **Tek kapatma (Fable 24/12):** köşe halkası kapatır. Silme ya da harcama sormayan pencerede ayrıca "Vazgeç", "Sonra" ya da "Kapat" düğmesi olmaz; şeritte tek birincil kalır. Silme, harcama ve maçtan çıkma sorusunda güvenli cevap yazılı düğmedir. Kapatılamayan an (bağlanıyor, "Odadan çıkılsın mı?") halkayı gizler.
- **Kapatma:** halka ve geri tuşu her zaman; karartmaya dokunmak yalnız kaybedecek bir şey yoksa (harcama, silme, yazılmış yedek kodu ve kayıt seçimi dışında).
- **Hareket:** açılışta tek küçük salınım; basınca iner. Az harekette yalnız solma. Yeni ses yok.

## Ortak parçalar (v0.99.155): her iş için tek biçim
Yeni sayfa bunlardan kurulur; yeni biçim eklenmez. Hepsi `css/takim.css`'te.

| Parça | Sınıf | Yapı |
|---|---|---|
| Satır | `.tk-satir` (`.tk-obek` içinde) | solda simge ya da halka, `<b>` ad (altında `<small>`), sağda `.tk-dgr` değer, düğme ya da `.tk-ok` |
| Çubuk | `.tk-cubuk > i` | genişliği `style="width:%"`; kanca halkaya gider, %100'de halka altına döner |
| Halka | `.tk-h` + `altin`, `bakir`, `kul`, `bos` | çap `--h` (56, 52, 44); içinde simge ya da tik |
| Rozet | `.tk-rozet`, `.tk-rozet.altin` | kısa sayı ya da durum; `altin` alınacak bir şey var demek |
| Sekme | `.tk-sekmeler > button[aria-selected]` | seçili olan krem levha; 46 px |
| Boş durum | `.tk-bos` | bir cümle; yapılacak bir şey varsa tek düğme |
| Hata | `.tk-hata` | bir cümle ve "Yeniden dene" düğmesi |
| Yükleniyor | `.tk-bos.yukleniyor` + `.tk-bekle` (v0.99.159) | ipte sallanan kanca, 6 saniyede durulur; bir cümle. Sürekli dönen çark yok |
| Çevrimdışı | `.tk-hata.cevrimdisi` (v0.99.159) | "İnternet yok" ve verinin nerede durduğu; bağlantı gelince kendiliğinden yeniden dener |
| Bağlantı koptu | `.tk-hata.kopuk` + `.tk-kopuk` (v0.99.159) | kopmuş ip ve düşmüş kül halka |
| İki satırlı düğme | `.tk-2` (v0.99.159) | solda halka ya da rank rozeti, sağda ad (20 px) ve açıklama; şeritteki düğmenin aynı gövdesi |
| Kart | `.tk-kart` + `asili`, `sec`, `los` (v0.99.162) | ürün, eşya ve video kartı: küçük ahşap levha; `asili` iki kısa ip, `sec` altın kenar, `los` kilitli ya da bitmiş. Resim levhaya oyulmuş durur, kenarı nadirlik renginde kalır. Bulanık gölge ve süzgeç yok (uzun liste) |
| Hap | `.tk-hap` (v0.99.162) | üst şeritte ad, bakiye, sayaç: küçük ahşap levha |
| Kayan sekme | `.m3-cip` (v0.99.162) | `.tk-sekmeler`'in yana kayan eşi; seçili olan krem levha |
| Geri halkası | `.tk-kapat.tk-geri` (v0.99.159) | köşe halkasının soldaki eşi; yalnız pencerenin içinde bir önceki görünüme döner |
| Fiyat ve bakiye | `.tk-para` + `yetmez`; yan yana `.tk-hesap` (v0.99.157) | ateşböceği ve sayı (24 px); `.tk-hesap` içinde üstte küçük adı ("Fiyat", "Bakiyen"), eski fiyat `<s>`; `js/takim.js` → `para()`. Fiyat gereken her yerde bu kullanılır, yenisi yazılmaz |

- **Renk ve gövde değişkenleri:** `--tk-bir`, `--tk-iki`, `--tk-teh` (düğme), `-4` ve `-3` (kalınlık gölgesi), `--tk-basik`, `--tk-ip-kenar` ile `--tk-ip-oru` (dik ip), `--tk-parilti` (ışıklı halka). Renk kodu yeniden yazılmaz.
- **Odak:** pencere açılınca odak içeridedir, arkası `inert` olur, kapanınca odak açan öğeye döner; bunu `js/takim.js` kendisi yapar. Tehlikeli son soruda odak "Vazgeç"tedir.
- **Düğme rolü** görünen yazıdan çıkarılmaz: `ana`, `metin-btn`, `hs-tehlike`; yalnız kapatan düğme `hs-kapat`.

## Simge ve iç boşluk kuralı (Törehan 23/12: "ikonlar halkanın içine sığmıyor gibi")
İşaret, halkanın iç boşluğunun **en çok %60'ı** olur, ortada durur ve kenara değmez. Dokunma alanı en az 44 px. `tools/takim-test.js` css'ten ölçer.

| Yer | Halka | İç boşluk | İşaret | Oran |
|---|---|---|---|---|
| Kapatma ve geri | 54 px geniş | 34,3 px | 20 px | %58 |
| Anahtardaki kanca | 40 px geniş | 25,4 px | 15 px | %59 |
| Dil seçimindeki kor | 42 px geniş | 26,7 px | 15,6 px | %58 |
| Ses, müzik, titreşim | 92 px (düğme 84 px) | 52 px | 31 px | %60 |
| Video sayacı ve onayı | 108 px | 61 / 69 px | 32 / 38 px | %52 / %55 |
| Yenileme noktası | 26 px geniş | 16,5 px | 9,6 px | %58 |
| Ödül halkası | 108 px geniş | 68,7 px | 40 px | %58 |
| Bugünün ödülü | 76 px geniş | 48,3 px | 28 px | %58 |
| Gün halkası | 56 px geniş | 35,6 px | 20 px | %56 |
| Sezon basamağı etiketi | 54 px geniş | 34,3 px | 17 px (sayı) | %50 |

- Geniş halkanın iç boşluğu çapın %64'ü (yarıçap 11, dış çizgi 4,2); asan halkanınki %41 (9 ve 6,4). Geniş halka bu yüzden koşudaki halkadan ince durur.
- Üç tuşta geniş halka seçildi (Törehan 23/12, son karar; v0.99.149'daki asılı levha seçilmedi). Halka 84'ten 92 px'e çıktı: kenarı 18 px, koşudaki oranla 19 px olurdu; iç boşluk çapın %56'sı. Halka düğmenin dışına taşar, satır yüksekliği değişmez. Levha karşılaştırma için vitrinde: `vitrin/pencere-takimi.html?yon=b&tus=levha`.
- Açık ve kapalı yalnız renkle ayrılmaz: ip, eğim ve çizgi de değişir; anahtarda kanca yer değiştirir.

## Ferahlık (v0.99.194, Görev 96, Törehan: "çok kahverengi, ağır", "çok kalabalık")
- **Ahşap yalnız başlık levhasında ve ana düğmede.** Gövdeler, sayfa levhaları ve ikinci düğmeler koyu mor (`--tk-ahsap`), kenarı tek ince açık çizgi (`--tk-kenar`). Aşağıdaki bölümlerde geçen "ahşap gövde" bu kurala göre okunur.
- **İp yalnız ekranın başlığında.** Kartlar, sıralar, takvim ve düğmeler iple birbirine asılmaz.
- **Halka:** geniş halkanın kenarı tek ince çizgi (`js/takim.js` → `HALKA.genis`), toka yok; iç boşluk oranı aynı.
- Yer, sıra ve davranış aynı.

## Ana ekran, Market ve Koleksiyon (v0.99.162, Dilim 7a)
- **Ana ekran:** Çıra ve kuyu aynı, ortası boş. Bölüm adı iki halkadan asılı krem levhada. Dört kısayol 64 px geniş halka, içinde alt panelin çizgi ailesinden 24 px simge (`js/takim.js` → `YAN`); kilitliyken kül. Sezon şeridi ile OYNA iki iple bağlıdır. Tek birincil OYNA; Kapışma ikincil ahşap, VS krem levhada.
- **Market:** kartlar `.tk-kart`, sıralar iple birbirine asılı. Fiyat `.tk-para` görünüşünde: altın; yetmiyorsa pembe; kilitli ve "sende" küçük soluk yazı. 768 px'ten genişte dört sütun. İndirim krem etiket.
- **Koleksiyon:** sahne aynı. Eşya levhasının köşesinde durum halkası: kuşanılı altın ve tik, kilitli kül ve kilit. Seçili olanın kenarı altın.

## Hikâye haritası ve bölüm listesi (v0.99.163, Dilim 7b)
- **Yol:** geçilen kısım örgülü ip, kalan kısım kül renkli kesik ip. **Bölüm halkası:** geçilen bakır, üç yıldızlı altın, sıradaki dolu turuncu (alt paneldeki Oyna), kilitli kül ve küçük kilit halkası. Yerler `js/screens.js` → `HR`.
- **Bölge:** duvara gerilmiş ip ve ondan asılı ahşap levha; adı bölgenin renginde. Yolculuğun başı krem levha. Küçük tabelalar (Yeni, Ranked, Karanlık) aynı ahşap; "Sıradaki" krem etiket.
- **Üst şerit:** alt panelin eşi, alt kenarında gerili ip.
- **Başarım:** 160'tan fazla halka var; bulanık gölge yalnız sıradakinde, süzgeç ve sürekli hareket yok (`tools/takim-test.js`).
- **Bölüm listesi (`#ekBolumler`):** her bölge bir levha; içinde üçlü kart ızgarası (v0.99.164; tek sütun denendi, uzun geldi): `.bkart`, `.tk-kart`'ın kabı, 36 px numara halkası, yıldız ya da kilit, ad, hedefler. Süzgeç `.tk-sekmeler`, ilerleme `.tk-cubuk`.

## Sonuç kartları, duraklatma ve koşu içi pencereler (v0.99.164, Dilim 8)
- **Sonuç kartı kabı `#kart.sk`:** bütün koşularda aynı kap; `kap-b` yalnız Kapışma'nın eki. Başlık `.sonuc-bas h2` iki ipten asılı levha. Renk sınıfları `d-kazandi` (altın), `d-kayip` (kül); ikisi de yoksa krem. Sınıfı `js/game.js` → `sonucHal` yazar, yalnız görünüştür.
- **Büyüklük sırası:** yıldız 44 px (360 px ekranda 40), ödül ya da puan 32 px, başlık 28 px (kısa ekranda 24). Sayılar kutusuz, ince ayraçlı. Oyulmuş koyu yuva yalnız not, bölge sonu ve skor tablosunda.
- **Düğmeler** kartın altında sabit durur, kart kayarken de basılır.
- **Kartta ne var (v0.99.170, S2 · Ayıkla):** `.s2-h` sıradaki tek hedef (17 px, altında en çok bir küçük satır), `.s2-k` kazancın sayıları (simge + sayı), `.s2-t` tablo satırı, `.ayr-b` "Ayrıntı" düğmesi, `.ayr` içeriği. Yeni bir satır eklemeden önce sor: bir sonraki kararı değiştiriyor mu? Değiştirmiyorsa Ayrıntı'ya gider. Hiçbir ödül yalnız Ayrıntı'da durmaz: sayısı kartta, adı Ayrıntı'da. En dolu kart 360×640'ta kaymadan sığar.
- **Duraklatma (`#duraklat`):** takımın penceresi; tek ana düğme "Devam et". Köşede kapatma halkası yerine ayar halkası var. Ayar görünümü `.tk-tuslar`. Kapanış hareketi başladığı an koşu açılır: ilk dokunuş kaybolmaz.
- **"Yeni", "Söndün", kısa soru:** `.yeni-rozet` ve `.soru-rozet` başlık levhasıdır; Söndün kül. Tek ana düğme.
- **Koşu içi sayaçlar (HUD)** takıma geçmez; yalnız duraklat halkası geçer. Koşarken görünen hiçbir şeye hareket ve parıltı eklenmez.

## Açılış, tanıtım ve oyun dışı sayfalar (v0.99.165, Dilim 9)
- **Koşu içi ip kısadır:** `#oyunEkrani` pencerelerinde levhanın üstünde en çok 50 px, son 24 px'i solar. Sayaçların ve notun üstünden geçmez. Menü pencerelerinde ip yukarıya kadar uzanır.
- **Kayan kart:** düğme şeridinin üstünde solma kenarı; kart sığıyorsa ya da sona gelindiyse görünmez (`tkSolma`, kaydırmaya bağlı; zamanla oynamaz).
- **Açılış (`#ekAcilis`):** ipe dizili altı kül halka, `#yuklemeDolgu` genişledikçe soldan yanar. Kendi hareketi yoktur, süreyi uzatmaz.
- **Tanıtım (`#ekTanitim`):** adın halkaları koşudaki halka; alt yazı iki kısa iple asılı ahşap levha.
- **`privacy.html`, `hesap-sil.html`:** takım dosyasını yüklemez, anahtarsızdır. Aynı renkler sayfanın kendi stilindedir: asılı krem başlık, düz ahşap bölümler, kabartma düğmeler. Süs bundan fazla olmaz; hareket ve dış kaynak yok.

## Kararlar (Fable, 23/12)
- Uzun ayar açıklamaları Dilim 2'de bilgi penceresine taşınır, satırda en çok bir kısa satır kalır. Anonim istatistik metni kısaltılmaz, tek dokunuşla tamamı açılır.
- İki ana düğmeli pencerede ayrı "Vazgeç" yok; köşe halkası, geri tuşu ve Esc kapatır.
- Karartma; harcama, silme, kayıt seçimi ve elle yazılan yedek kodunda kapatmaz, ötekilerde kapatır.

## Dilim 2 (v0.99.151)
- **Bilgi penceresi:** adının yanında küçük "i" olan satırda ada dokununca açıklama açılır, anahtara dokununca ayar değişir. Metin `index.html`'deki açıklamanın kendisidir, kısaltılmaz. Ses, Müzik, Titreşim ve Dil'in açıklaması yok: adı yetiyor.
- **Deneme hakkı:** birincil "Video izle"; video kalmayınca tek düğme "Hikâye'ye devam" birincil olur. Yenilemeler küçük geniş halkalarda birikir.
- **Video:** süren videoda "Vazgeç (ödül yok)" görünür kalır, köşe halkası aynı işi yapar, karartma kapatmaz (yanlış dokunuş ödülü yakmasın). Bitince ve "reklam yok"ta karartma da kapatır.
- **İlk giriş:** dil ve ad aynı askıda; kapatma halkası yok, çünkü bu adım geçilmez. "Misafir olarak oyna" tek birincildir, Google (açıksa) üstünde ikincildir.
- **Kapalı Ses:** ayrı, daha büyük gövdeli hoparlör; üstündeki çizgi inceldi (4 → 3 px), üç tuşta da aynı.
- **Az hareket:** pencereler yalnız solar, ilk giriş hareketsiz açılır, anahtarlar geçişsiz değişir (ekranda bakıldı).

## Dilim 3 (v0.99.152): ödül
- **Ödül halkası:** ödül başlık levhasından kısa bir ipe asılı altın halkada gelir, arkasında durağan fener ışığı. Konfeti, savrulan parça ve büyüme yok. Miktar pencerenin en büyük yazısı (32 px; sezon listesinde 28).
- **Günlük giriş:** günler iki ipe asılı halkalar. Alınan bakır ve tikli, bugün altın ve ışıklı, gelecek kül rengi. "Al" birincil, "Video izle" ikincil.
- **Kutu:** ipte bir kez sallanır, solar; yerine eşya iki ipe asılı levhada ya da ateşböceği halkada belirir. Kapalı kutuda köşe halkası ve geri tuşu önce kutuyu açar, içindeki görülmeden kapanmaz.
- **Altın ve sezon sonu:** hediye halkada; sezonda en iyi kademeden yenisine oyunun kancası gösterir.
- **Karartma ödül penceresini kapatmaz.** Üst şeritteki sikkeden açılan altın bilgisi ödül değildir, orada kapatır. Ödülün ne zaman ve ne kadar verildiği `js/screens.js`'te, değişmedi.
- **Uzun pencere:** giriş ve sezonda içerik kayar, düğme şeridi altta tutunur.
- **Sezon basamağı** etiketi aynı ahşap levha, iki ipten iner.
- Bölüm, yıldız, sandık ve görev ödülünün ayrı penceresi yok: sonuç kartı ve bildirim yazısıyla gelir.
- Stil notu: `:is(::before, ::after)` geçersizdir, tarayıcı kuralın tamamını atar; iki seçici yaz (test yakalar).

## Dilim 4 (v0.99.155): sayfalar
- Sayfa tek ahşap levhadır, iki ipe asılı. Öbekleri tahta ek yeri, satırları ince çizgi ayırır; kutu içinde kutu yok. Sayılar çerçevesiz: sayı büyük ve üstte, adı altında.
- İlerleme ipi: kanca soldan halkaya gider, dolunca halka altına döner (`.cubuk`, `.isik-cubuk`, `.kr-cubuk`, `.ps-bar`). Ucundaki asan halkanın içinde işaret yoktur.
- Ödül halkası `.tk-h`: altın ve ışıklı alınabilir, bakır ve tik alındı, kül (içi açık) kilitli ya da sürüyor, bakır ve boş yapılmadı. İşaret çapın %35,7'si (iç boşluğun %56'sı). Görünümler halkada değil plakada (`.tk-plaka`).
- Sezon şeridi: ortada dikey ip, her basamak bir halka; sol ücretsiz, sağ sezon kartı. Sıradaki basamağın çevresinde ince krem çember.
- Uzun açıklama sayfada durmaz: başlık ⓘ ile düğme olur, bilgi penceresini açar.
- Uzun listede süzgeç (filter) ve sürekli hareket yok.
- İstatistik sıfırlama satır içi "tekrar dokun" yerine son soru penceresini açar; Profil'deki kalem ad penceresini açar.

## Dilim 5 (v0.99.157): ürün sayfası ve bölüm sayfası

- `#urunKatman` ve `#hrKatman` alttan gelen sayfa yerine askıdaki pencere. Mantık `js/screens.js`'te; `SAYFA.urun` ve `SAYFA.bolum` yalnız biçimi kurar. Aşağı çekerek kapatma takımda yok (pencere ipte asılı).
- Ürün çizimi pencerenin en büyük parçası: 220 px (kısa ekranda 160), canvas CSS × `ekranOrani()`. Çerçeve ve rozet Koleksiyon'daki çizimiyle gösterilir.
- Durumlar hem halkayla hem yazıyla ayrılır: satılık (halka yok, fiyat ve bakiye) · sende (bakır halka, tik) · kuşanıldı (altın halka, kanca) · kilitli (kül halka, kilit; ışık ödülünde ilerleme ipi). Yapılacak bir şey yoksa sönük düğme değil, tek "Tamam".
- Harcama varken karartma kapatmaz (`data-harca`); öbür durumlarda kapatır. Escape her zaman kapatır.
- Açık pencerenin içeriği değişince (alındı, başka bölüme geçildi) 450 ms dokunuş alınmaz: çift dokunuş aynı yerdeki yeni düğmeye gitmesin.
- Bölüm: geçildi (bakır) · sıradaki (altın) · yıldız kapısı ve kilitli (kül halka). Kilitli bölüm bildirim yerine sayfa açar: neden ve "N. bölüme git". Anahtar kapalıyken bildirim sürer.

## Dilim 6 (v0.99.159): yarışma, kapışma, oda, sonuç

- **Mantık yerinde:** eşleşme, oda iletileri, zamanlayıcılar, altın ve rank `game.js`, `arkadas.js`, `canli.js`'te. Takım yalnız çizilmiş öğeleri dizer. `arkadas.js` perdeyi her yazışta `sayfa('oda', …)` çağırır. Maç öncesi perde ve sonuç kartı yalnız css'tir (`.kap-perde`, `#kart.kap-b`).
- **Yarışma:** tek levhada Kapışma, lig (Günlük'te bugünkü en iyi ve üç yıldız), sıralama ve açıklama. İlk üç kirişten sarkan halkada, birinci altın. Uzun ad alt satıra iner, kesilmez. Kendi satırın listede krem levha, altta tutunan düğmede turuncu.
- **Kapışma:** Sıradan birincil. Kilitli Ranked kül halkada kilit ve ilerleme ipi gösterir. Görünüm değişince 350 ms ikinci dokunuş alınmaz.
- **Oda:** kod koyu yuvada (dokununca kopyalanır), iki oyuncu tek levhada ince ayraçla, modlar sekme. Misafirde modlar kapalıdır ve neden yazılır. Son dakikada sayaç büyür ve turuncu olur.
- **Maç öncesi:** iki oyuncu iki ahşap levhada, aralarında halka; mod krem levhada; sayım altın halkada. Koşunun üstünü kapattığı için zemini opaktır.
- **Sonuç:** kazanma altın başlık, altın halka ve ışık; kaybetme kül rengi; berabere ve bekleme krem. Sonuç yalnız renkle değil başlıkla da söylenir. Altın ve rank değişimi 28 px; başka hiçbir sayı bu boyda değil. Rank rozeti kodla çizilmiş hâliyle.
- **Dar ekran:** 640 px boyda uzun Ranked kartı kayar, düğmeler altta tutunur.

## Alt panel ve bildirim (v0.99.159, Törehan 24/12: "oyuna uygun durmuyor")

- **Alt panel (`#altMenu`, v0.99.161, Törehan 24/12: "3 · Halkalar, Oyna büyük"):** gerili ipe asılı beş ayrı halka, altlarında yazı yok. Halka 48 px, Oyna 58 px; simge iç boşluğun %56'sı, tek kalınlıkta çizgi (`js/takim.js` → `ALT`: çanta, tişört, oynat, kupa, kişi). Seçili sekme altın halka ve ışık. Oyna ana ekranda yalnız altın halka (orada büyük OYNA var), öteki sayfalarda dolu turuncu (`#altMenu.ana`). Ad `aria-label`'de. Rozet ve kilit halkanın köşesinde. Panelin boyu (63 px) ve dokunma alanı (sütunun tamamı) eskisi gibi. Ses: halka; bulunduğun sekmede sessiz. Öteki örnekler "seçilmedi": `vitrin/alt-panel.html`.
- **Bildirim (`#bildirim`):** yukarıdan iki iple inen ahşap levha; solda halkada çan. Ana ekran, Market ve Koleksiyon'da cüzdanın, takım sayfalarında başlık levhasının altında; pencere açıkken en üstte. Başlığın altından asılı belirir, üstünden kaymaz (v0.99.160). `pointer-events: none`: altındaki düğmeye dokunulabilir. Sıra ve süre `js/sira.js`'te, aynı.

## Ses ve dokunuş (v0.99.160, Törehan 24/12: C takımı, "Karışık")

Kod `js/takim-his.js`, stil `css/takim.css` sonundaki v0.99.160 bölümü, test `node tools/takim-his-test.js`. Tahta `vitrin/his.html` durur; A ve B "seçilmedi". Koşu içi sesler ve anahtarsız oyun değişmedi.

**Rol → ses.** Rol yazıdan değil sınıftan okunur; ilk uyan kazanır, `data-rol="…"` hepsinin önüne geçer.

| Rol | Nereden | Ses |
|---|---|---|
| anahtar | `.anahtar`, `role="switch"` | aç: kanca halkaya geçer (metal); kapa: tok |
| kilitli | `disabled`, `aria-disabled`, `.kilitli` | kısa, boğuk iki tık |
| tehlikeli | `tk-tehlike`, `hs-tehlike`, `hs-sil`, `#istatSifirla` | tek boğuk vuruş, çınlama yok |
| sekme | `.tk-sekmeler`, `role="tab"` | hafif tahta |
| tik | seçenek (dil, `role="radio"`) | küçük tık |
| halka | alt panel, `.tk-kapat`, `.ps-geri`, `.tk-yenile`, `.pr-duzenle` | metal halka |
| birincil | `tk-birincil`, `ana` | dolgun tahta ve gerilen ip |
| levha | öbür bütün düğmeler | kısa tahta |
| sonuc | Al, Kuşan, Çıkar | basışta ses yok; satın alma ya da kuşanma sesi sonuçla gelir |

Pencere açılınca ip ve tahta, kapanınca çekilme sesi. Düzey bugünkü `dokun` / `dokunAna` ölçüsündedir. Oyunun tek ses kabı kullanılır; kap askıdayken basılırsa yalnız son dokunuş çalar (yarım saniyeden eskiyse o da çalmaz).

**Efektler.** `EFEKT` listesinden adı silinen efekt kapanır, sesi kalır.

| Ad | Ne olur | Süre |
|---|---|---|
| `inis` | pencere ipten iner, bir kez sallanır; kapanınca çekilir | 560 / 220 ms |
| `otur` | bırakılan düğme yerine oturur | kısa |
| `isik` | halka ve açılan anahtar bir kez parlar; bakiye yetmiyorsa fiyat satırı | 260–300 ms |
| `olmaz` | kilitli düğme sağa sola gider | 260 ms |
| `ucus` | ateşböcekleri ödülden sayaca, satın almada bakiyeden ürüne uçar | en çok ~0,7 sn |
| `nabiz` | alınan ya da kuşanılan ürünün çevresi aydınlanır | tek sefer |
| `sekme` | seçilen sekmenin halkası ışır (ikinci tur) | 280 ms |
| `kor` | dolan çubuğun ucu yanar (ikinci tur) | 300 ms |
| `tik` | alınan görevin tiki çizilir (ikinci tur) | 220 ms |

Az harekette uçuş, iniş, yaylanma ve sallanma yok; yerine tek solma. Uçuş yalnız gösterimdir: ödül kayda önce yazılır, uçuş nasıl biterse bitsin sayaç kayıttaki bakiyeyi okur. Uçuş sürerken `js/sira.js` yeni pencere ve bildirim açmaz.

## Yeni pencere giydirmek
`js/takim.js` → `PEN` listesine kimliği ve kapatma yolunu ekle; `pencereAc` her açılışta `KuyuTakim.donat` çağırır. `esc: true`, pencerenin kendi Esc'i yoksa; `kur`, her açılışta içeriği hazırlayan işlev. Düğme sınıfları: `ana` birincil, `metin-btn` vazgeç, `hs-tehlike` tehlikeli.

## Önerilen sıra (Törehan'ın Dilim 1 tepkisine göre)
2. Onay, bilgi ve video pencereleri; ilk giriş (dil, ad). **Yapıldı (v0.99.151).**
3. Ödül: günlük giriş, kutu, altın, sezon sonu, Ranked açıldı. **Yapıldı (v0.99.152).**
4. Profil, İstatistikler, Görevler ve pass sayfaları. **Yapıldı (v0.99.155).**
5. Market ve Koleksiyon'un ürün sayfası, bölüm sayfası. **Yapıldı (v0.99.157).**
6. Yarışma, Kapışma, arkadaş odası ve maç sonucu. **Yapıldı (v0.99.159).**
7. Ses ve dokunuş (Görev 69). **Yapıldı (v0.99.160).**
8. Ana ekran, Market, Koleksiyon, harita, sonuç kartları, duraklatma, açılış ve tanıtım. **Yapıldı (v0.99.162–165).** Açma kararı `docs/takim-acma.md`.
