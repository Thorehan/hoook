# Hoook

> Eski adı Kuyu (v0.72'ye kadar). Oyunun dünyası hâlâ bir kuyu; mod adları (Günlük Kuyu, Haftalık Kuyu) ve koddaki iç adlar (`window.Kuyu*`, `kuyu.*` kayıt anahtarları, `KUYU1.` yedek kodu) uyumluluk için aynı kaldı.

**Funday Morning Games** · 2D mobil oyun · prototip v0.99.48

Derin bir kuyunun dibindesin. Telefonu tek elle tut: ekranın soluna ya da sağına dokun, kanca o taraftaki hedefe fırlasın; basılı tut, ipe sarıl; bırak, savrul. Halkadan halkaya, ahşaptan ahşaba tırmanıp kuyudan çık.

**Canlı sürüm:** https://thorehan.github.io/hoook/

**Geliştirme sırası ve kararlar:** [docs/gelistirme-sureci.md](docs/gelistirme-sureci.md) (oynanış sorunları → geliştirmeler → online → hikâye)

## Telefona kurulum
- **Android (Chrome):** menü → "Ana ekrana ekle" / "Uygulamayı yükle". **iPhone (Safari):** Paylaş → "Ana Ekrana Ekle".
- Ana ekrandan açılınca tam ekran ve dikey açılır; bir kez açıldıktan sonra **internetsiz** de çalışır (`sw.js`).
- Kurmadan tarayıcıda oynayanlar Ayarlar → **Tam ekran** ile tarayıcı çubuklarını gizleyebilir (Android).
- Simgeler `tools/simge.py` ile çizilir (`assets/icons/`).
- Telefonda denerken: [docs/telefon-testi.md](docs/telefon-testi.md)

## Açılış ve menü
Pofi ile aynı akış:
1. **Açılış:** Funday Morning logosu ve yükleme çubuğu (en az 2,2 sn, yazı tipleri ve logo yüklenene kadar).
2. **Giriş:** Yalnızca ilk açılışta. Oyuncu adı ve "Misafir olarak oyna". Google ve Apple düğmeleri şimdilik "yakında" der. İlerleme bu cihazda saklanır.
3. **Tanıtım:** "Funday Morning sunar", ardından kahraman dipten kanca atıp halkaya çekilir ve gün ışığına fırlar; "Kuyu" yazısı belirir. Dokununca geçilir.
4. **Ana menü (v0.9):** Arka planda kuyunun içinde ipte sallanan kahraman ve ateşböcekleri. Üstte profil (avatar ve ad), toplam ödül puanı ve ateşböceği. Başparmak bölgesinde görev şeridi (v0.24: "Görevler 1/3", ilerleme çubukları, tamamlanmaya en yakın görev ya da "Ödül hazır"; dokununca Görevler), Hikâye kartı (kalınan bölümün adı ve hedefleri) ve Günlük Kuyu kartı (günün en iyisi ve seri). En altta gezinme çubuğu: Ana sayfa, Hikâye, Görevler, Dolap, Ayarlar (Profil: üstteki "Merhaba" düğmesi). Ayarlar: müzik ve ses efektleri (v0.32), büyük yazı (v0.27), oyun istatistikleri (v0.28), titreşim, tam ekran, oyuncu adı, nasıl oynanır, tanıtımı yeniden izle.

5. **Dokun ve başla (v0.64):** Ana menünün ortası tek büyük dokunma alanıdır; dokununca **Hikâye kaldığı yerden** (geçilmemiş ilk bölüm) başlar. Altında bölüm, ad, bölge ve bölgedeki ilerleme ("14. bölüm · Fırlatma Yolu / Kristal Mağara · 1/6") ve hedef noktaları yazar; 48 bölüm bitince Hikâye ekranını açar. Altta Günlük ve Haftalık Kuyu kartları (kural, günün hedefi ve yıldızlar, lig, kalan deneme). (v0.51–v0.63: dokununca Sonsuz Kuyu başlıyordu.) Altta nabız gibi atan "Başlamak için dokun" ve en iyi metre. 1. bölüm geçilene dek dokunuş öğretici **İlk Halka**'yı açar ("İlk Halka · Çıra'nın yolu başlıyor"). Bölümler artık **Hikâye** adıyla alt sekmede ve ana menüdeki küçük kartta; Sonsuz Kuyu kartı kalktı. Sahnedeki Çıra yazının üstünde sallanır.

Oyun ekranının üst şeridinde solda bölüm adı ve altında küçük göstergeler var: ateşböceği noktaları, atış/par (Kusursuz için), akış (x2 ve üstünde parlar). Sonsuz Kuyu'da metre, akış ve hız çarpanı, sağda büyük puan. Oyundaki **duraklat** düğmesi (II) paneli açar: Devam et, Baştan başla (Sonsuz'da Yeni koşu), Bölümü atla, ses ve titreşim, Ana menü. Duraklarken oyun ve su durur, tutunduğun ip bırakılmaz. Telefon arka plana alınınca (bildirim, arama) oyun kendiliğinden durur. Klavyede Esc ya da P duraklatır, Esc/Enter/Boşluk devam ettirir. `?bolum=N` ya da `?mod=sonsuz` bağlantısı açılıştan sonra tanıtımı atlayıp doğrudan oyuna girer.

## Tek el kontrolü
- **Hedefe dokunmak gerekmez, ama taraf seçmek gerekir.** Ekran ikiye bölünür: sol yarıya basınca kanca sol taraftaki hedefe, sağ yarıya basınca sağ taraftakine atılır. Sol/sağ kararı oyuncunundur; hep aynı tarafa basarak geçilemez.
- Nişan yardımı (`engine.aim`) bastığın tarafta, menzilde ve görüşte olan hedefi şu sırayla seçer:
  1. Bu taraftaki **en yakın dik yukarı** hedef (halka, ahşap, kova, kutu). Önce gerçekten o taraftakiler; tam tepedeki hedef (yatayda ±40 birim) iki taraftan da alınır ama ikinci sırada gelir. Böylece iki işaret mümkün olduğunca farklı seçenek gösterir.
  2. Dik hedef yoksa bu taraftaki **yandaki** (sığ) hedef: 3 m'den az yükselen ya da 45°'den düz açıdaki hedef (v0.17). Yandaki yakın halka, aynı taraftaki daha yukarıdaki hedefin önüne geçmez.
  3. Tutunmuyorsan (düşerken, yerdeyken) bu taraftaki en yakın aşağı hedef. Tutunurken aşağıya hiç atılmaz.
  4. **Bu tarafta hedef yoksa:** kanca o yöne boşa gidip döner, tutunduğun ip **bırakılmaz**. Ceza yok; kaybedilen biraz zaman ve bir atış. İşaretlerde o tarafa soluk bir "×" konur.
  5. **İki tarafta da menzilde hedef yoksa** (dipte tıkanma) **kurtarma kancası** en yakın yukarı hedefe uzanır (en çok 1000 birim, çift hızla). Akışı bozar, bir atış sayılır.
- "Yukarı", asılı olduğun noktanın (havadaysan kendi konumunun) en az 30 birim üstü demektir; aynı yükseklikteki yan halka yukarı sayılmaz. Ayarlar `CFG.UP_RISE` (60) ve `CFG.UP_ANGLE` (45). Denetim: `node tools/nisan.js`.
- **Hedef işaretleri:** sol yarının hedefi turkuaz, sağ yarınınki sarı kesikli halka ve okla gösterilir.
- **İlk bölüm ipucu**, **titreşim** ve tablet/fare için hedefe doğrudan dokunma önceki sürümdeki gibi.

## Karar noktaları
Her 2–3 adımda bir ana halkanın karşı tarafında ikinci bir halka durur; ikisi de ileri götürür:
- **Ateşböceği halkası** (sarı parlar): tutunmak ya da içinden geçmek ateşböceğini alır.
- **Hız halkası** (mavi, yukarı oklu): bırakınca 650 birim/sn yukarı itiş verir. Asılıp durduktan sonra bırakınca yaklaşık 32 m/sn (x1,25), çekilirken bırakınca en yüksek hız (57 m/sn, x1,50).
- Üretilen bölümlerde adımların %37'si karar noktası, iki karar arası en fazla 5 adım. El yapımı bölümlerde hız halkası 2. bölümde tanıtılır (ipucu anlatır); 2, 3 ve 4. bölümde birer, 5. bölümde iki tane var. 1. bölüm yalnızca ateşböceğiyle sade kalır, 6. bölümde yer uygun değildi. 5. bölümde hız halkası ile üçüncü ateşböceğine giden yol ayrı: oyuncu hangisini istediğini seçer.

## Tanıtım kartları
Yeni bir şey ilk kez karşına çıktığında oyun kısa süre durur, ekranın altında bir kart açılır (simge, başlık, bir iki cümle, "Anladım"; karta dokunmak da kapatır). Kartlar: ateşböceği halkası, hız halkası, rüzgâr şeridi, yay halkası, geçit, sarkaç halka, ahşap, kutu ve düğme, su yükseliyor, akış, boş atış, kurtarma kancası, el yorulur (Sonsuz Kuyu). Her biri bir kez gösterilir; Ayarlar → "Tanıtım kartlarını yeniden göster" ile sıfırlanır. El yapımı 1–6. bölümler dışında bir koşuda en çok bir yeni öğe kartı çıkar (halka türleri, ahşap, kutu); kalanı sonraki bölümlerde gelir, böylece yeni oyuncu art arda kartlarla kesilmez. Boş atış, kurtarma kancası, su, akış ve el yorulması kartları her zaman çıkar.

## Ateşböceği halkaları
- Ateşböcekleri artık serbest durmuyor; **halkanın içinde**. O halkaya tutunmak ya da içinden geçmek yeter.
- Halkalar **karar noktalarında**: ana yoldaki bir halkanın karşı tarafında, aynı yükseklik civarında. Oradan sıradaki halkaya da ulaşılabilir. İstemeyen ana halkaya gidip es geçer.
- İşaret ateşböceği halkasını gösteriyorsa o yana dokunmak yeter. Gerçek oyuncu gibi oynayan bot ateşböceklerinin 215/221'ini yalnızca işaretlere bakarak topluyor.
- El yapımı bölümlerde 3 (Kutu bölümünde 2), üretilen bölümlerin 73/74'ünde 3, sonsuz kuyuda ara ara.

## Sarkaç halka (v0.21)
Tepedeki pimden zincirle asılı bakır halka; sağa sola sallanır (±55 birim, bir tam salınım 2,6 sn; `CFG.SARKAC_L`, `SARKAC_AMP`, `SARKAC_T`).
- Hangi taraftaysa o tarafın işareti onu gösterir; tam tepedeyken iki taraftan da alınır. Uzak uçtayken menzil dışında kalabilir: biraz bekle.
- Tutununca ip onunla gider, seni de sallar; doğru anda bırakırsan savrulursun.
- Kanca hareketli halkayı daha geniş yakalar (yarıçap +12). Sarkaç uçan kancanın üstüne kayarsa kanca doğrudan tutunur (çizgi testi içeriden başlayanı saymadığı için önce ıskalıyordu).
- Faz halkanın konumundan türetilir: aynı bölüm ve aynı Günlük Kuyu herkes için aynı sallanır.
- Üretici: ana yolda, duvara değmesin diye ortadaki (x 100–260), karar noktası, yay ve geçit olmayan halkalar, en az 5 adım arayla (74 üretilen bölümde 154). El yapımı 1–6. bölümlerde yok.
- Rota botu (`tools/bot.js`) sarkaca o anki yerinden atar ve sarkaçla ilgili adımlarda hedef menzile girene kadar ipi bırakmadan bekler (gerçek oyuncu gibi).

## Geçit çifti (v0.20)
Mor giriş halkasında dönen girdap, yukarıdaki mor çıkış halkasında dışa yayılan halka; aralarında soluk noktalı çizgi çıkışı gösterir.
- Girişe kanca at: ip seni her zamanki hızla çeker. **4 m'ye yaklaşınca** (`CFG.GECIT_LEN` 80) çıkış halkasına taşınırsın ve orada **asılı kalırsın**. Düşme yok, akış sürer. Akışla erken basan oyuncu da girer.
- Giriş, ana yoldaki bir düğümün alternatifidir; çıkış iki düğüm yukarıdaki düğümün alternatifi (en az 250 birim yukarıda). Girmek kestirmedir, girmemek de olur.
- Üretici: giriş ve çıkış düğümünde başka alternatif yoksa ve aradaki düğümün ateşböceği alternatifi yoksa (geçit ateşböceğini atlatmasın). Bölüm başına bir çift (74 üretilen bölümün 27'sinde), Sonsuz'da 1 km'de 4–5 çift. Rastgele sayı kullanmaz. El yapımı 1–6. bölümlerde yok.
- Botlarla: bütün tarzlar 74/74, tek taraf 0/74; botlar geçitli bölümlerin yaklaşık yarısında girer (seçim). Su temposu: ortalama oyuncu 1 dk 14 sn (öncesi 1 dk 18 sn, tohumlar arası fark içinde), aynı yükseklik.

## Yay halkası (v0.19)
Yeşil halka; çevresinde sıkışmış yay ve fırlatacağı yönü gösteren ok.
- Kancayı at: ip seni her zamanki hızla çeker (çekme hızı değişmez). **Halkaya ulaştığın an** seni okun yönüne 820 birim/sn ile fırlatır; ip kendiliğinden bırakılır, bırakmak gerekmez.
- Asılı kalma süresi sıfır sayılır: akış zinciri sürer. Havadayken sıradakine dokun.
- **Tepede 1 sn süzülürsün** (en çok 70 birim/sn alçalarak): yavaş oyuncunun dokunacak zamanı olsun, düşüp suya yakalanmasın. Süzülme kanca atınca biter.
- Ok sıradaki hedefe bakar (dikeyden en çok 40°). Üretici ana yoldaki halkalardan karar noktası olmayanları en az 4 adım arayla yay yapar; rastgele sayı kullanmaz. El yapımı 1–6. bölümlerde yay yok.
- Ayarlar: `CFG.YAY_V`, `CFG.YAY_FLOAT`, `CFG.YAY_FALL`; üreticide `YAY_GAP`.
- Botlarla: asılarak oynayan her yayda fırlayıp akışa girer (en uzun akış x4,2 → x5,4, rüzgâr şeridi 67 → 105/164). Akışla oynayan halkaya varmadan sıradakine geçtiği için yay neredeyse hiç tetiklenmez. Fırlatma hızı serbest uçuş sayıldığı için asılarak oynayanın hız çarpanı da yükselir (ort. x1,22 → x1,34), hız halkası gibi.

## Rüzgâr şeridi (v0.18)
Yolun üstünde, bir halkadan sıradakine giden hatta duran yatay şerit (112 birim genişlik). Tutunulmaz, kancayı durdurmaz.
- **Akış x2 ve üstündeyken** şeridi aşağıdan yukarı geçersen akış +1 olur ve havada kalma süresi tazelenir; Sonsuz Kuyu'da akış puanı gelir. Şerit o anda altın renginde yanar.
- Akış yokken şerit soluk ve kesiklidir, geçmek bir şey vermez. Ceza yok.
- Üretici şeridi yalnızca karar noktası olmayan adımlara koyar (yol tek), en az bir adım arayla; rastgele sayı kullanmaz, mevcut bölümler ve Günlük Kuyu tohumları değişmez. El yapımı 1–6. bölümlerde şerit yok.
- Botlarla (74 üretilen bölümde 164 şerit): akışla oynayan %79'unu, asılarak oynayan ~%40'ını, tek tarafa basan hiçbirini almaz.

## Kuyunun ışığı (v0.40)
Ömür boyu kazanılan ateşböceği (`cuzdan.kazanilan`; harcamak söndürmez) 10 ışık seviyesine bölünür: 25, 60, 120, 200, 320, 480, 700, 1000, 1400, 2000. Ana menüdeki kuyuda ateşböceği sayısı (8 + 3 × seviye) ve sıcak parıltı artar, 3. seviyeden sonra duvar fenerleri birer birer yanar. Seviye atlanınca menüde kısa bir bildirim çıkar; Profil'de ilerleme çubuğu. Tanıtım sahnesi değişmez.

## Hayalet (v0.38)
En iyi koşunun soluk bir kopyası seninle aynı zamanlamayla tırmanır: bölümde en kısa süreli geçişin, Sonsuz Kuyu'da rekor koşun, Günlük Kuyu'da günün en iyisi. Sonsuz her koşuda farklı olduğundan orada bir yükseklik yarışıdır. Hayalet ekranın dışındaysa üst ya da alt kenarda küçük bir işaret görünür. Yalnızca görüntüdür; nişan, puan ve fizik etkilenmez. Ayarlar → Hayalet ile kapatılır.

Kayıt `js/hayalet.js`: kahramanın yeri sim zamanına göre saniyede 15 kez alınır, farklarla yazılır (~60 bayt/sn) ve ana kayıttan ayrı `kuyu.hayalet` anahtarında durur. Test: `node tools/hayalet-test.js`.

## Hikâye: 24 uzun bölüm + ikinci yolculuk (v0.59–v0.62)
**v0.62'den beri asıl Hikâye:** 24 uzun ve öğretici bölüm (Taş Kuyu 1–6, Maden 7–12, Kristal Mağara 13–18, Eski Kule 19–24) ve ikinci yolculuk 25–48 (plan: `docs/hikaye-bolumleri-plan.md`). Eski el yapımı (1–6) ve sınırsız üretilen bölümler oyundan kalktı (kodları `levels.js` ve `gen.createLevel`, botlar için duruyor). `?bolum=N` ya da `?hikaye=N` (1–48) doğrudan açar.
- **Kayıt taşıma (v0.62, `game.js` → `hikayeGecisi`, bir kez):** Eski bölüm kayıtları `save.eskiBest`'e arşivlenir. Geçilen eski bölümler bölgeye göre oranla yeni bölümlere çevrilir (Taş 1–16 → 1–6, Maden 17–36 → 7–12, Kristal 37–56 → 13–18, Kule 57–76 → 19–24, 77–156 → 25–48; ör. 20 bölümün 10'u geçildiyse bölgenin ilk 3 bölümü). Çevrilen bölümler geçildi sayılır, madalyalar yeniden kazanılır. Deneme kayıtları (`save.yeniHikaye`) madalyalarıyla korunur. Toplam ödül puanı `odulEk`'e taşınır; notlar, finaller, cüzdan, Dolap ve başarım kademeleri aynen kalır. Bölüm hayaletleri yeni numaralara geçer (eskiler silinir).
- **İkinci yolculuk (25–48):** Aynı tarif; duvar yazısı ve kutu yok; öğret bölmesi "sına"ya döner (zikzaksız, birer ateşböceği; v0.65, bölümler ilk yolculuk kadar uzun); su baştan ve daha yakından izler (v0.65: Taş 22, Maden 18, Kristal 16, Kule 15 m); halkalar biraz seyrek; yerleşim kendi tohumundan. Ölçüm (`hikaye-denge.js`): temkinli %5 Taş/Maden 36–47 sn (v0.64'te 28–42), %20 hatalı ara sıra fenere döner.
- **Spam (v0.65 notu):** Kısa basıp bırakan spam, hareketi akış oyuncusuna benzediği için yavaş-temkinli modelden bazen hızlı, düşünen akış oyuncusundan 2–3 kat yavaş. Daha sert önlem (boş atış kilidi 0,6 sn, %55 aynı yan) denendi: spam değişmedi, temkinli oyuncu 67 → 118 sn ve 5 fener dönüşüne çıktı; geri alındı. Bölgeye ilk girişte ikinci yolculuk kartı.
- **Hikâye ekranı:** 8 grup (dört bölge, sonra ikinci yolculukta dört bölge), 48 kart; özet, "Eksik hedefler" filtresi, sıradaki bölüm.
- **Denge (v0.63, Aşama 5):** Boş atışa (yanlış taraf) her bölümde 0,4 sn kilit (giriş tamponu düşünen oyuncuyu korur); Maden'den sonra ve ikinci yolculukta yanlış taraf ipi bırakır (v0.52'de onaylanan kural; Taş Kuyu öğretici, ip kalır). Maden'den sonra halkalar ara sıra (%40) öncekiyle aynı yanda: sırayla sol-sağ basan spam yanlış yana basar. Ölçüm `node tools/hikaye-denge.js` (48 bölüm): hatasız ve %5 hatalı oyuncu hepsini geçer (Taş ~40 sn, Kule ~65 sn), %20 hatalı bölüm başına 0–3 fener dönüşüyle, yavaş oyuncu Kule'yi ~150 sn'de; tek taraf hiçbirini geçmez; spam Maden'den sonra ortalama oyuncu düzeyinde ya da yavaş, düşünen akış oyuncusundan 2–10 kat yavaş (Taş Kuyu ve ikinci yolculuğun ilk bölümlerinde ortalamadan biraz hızlı).
- **Görev ve başarım eşikleri (v0.62):** "bölüm geç" 2/4/7 → 1/2/3, "Kusursuz geç" 1/2/4 → 1/1/2; Kâşif 10/30/100 → 6/24/48, Kusursuz 5/20/60 → 3/12/30. Kazanılmış kademe geri alınmaz.
- **Tarif:** `js/bolumler.js`. Taş Kuyu: 1 İlk Halka, 2 Savrul, 3 Ahşap ve Taş, 4 Hız Halkası, 5 Akış, 6 Kutu ve Kapak. Maden: 7 Yükselen Su, 8 Yay, 9 Rüzgâr, 10 Sarkaç, 11 Alev, 12 Maden Ağzı. Her bölüm üç bölme: öğret, uygula, sına; her bölüm yeni mekaniğini öğret bölmesinde tek başına gösterir. Üretici `gen.js` → `createBolum` (bölme başına yay, sarkaç, rüzgâr şeridi, hız, ateşböceği sayısı; 6. bölümde kutu-düğme-kapak).
- **Kristal ve Kule (v0.61):** 13 Geçit, 14 Fırlatma Yolu, 15 Su Seni İzliyor, 16 Zincir, 17 Güçlendirmeler, 18 Kristal Kalbi; 19 Dar Merdiven, 20 Yaylar ve Geçitler, 21 Uzun Akış, 22 İki Yol, 23 Fırtına, 24 Fener (hikâyenin sonu). Dört bölme (Fırtına üç, fener az). Üretici bölme başına geçit, fırlatma yolu (Sonsuz'daki gibi `dalMini` ile doğrulanır), parlak ateşböceği zinciri ve güçlendirme (kalkan, fener, kanat; kanadın üstündeki 9 halkada başka öğe yok) koyar. 15'ten sonra su izler (Kristal 22 m, Kule 18 m, Fırtına 15 m) ve yanlış taraf ipi bırakır.
- **Su (Maden):** Zamanla yükselir, bölümden bölüme hızlanır (45 → 66 birim/sn). 8–12'de öğret bölmesi susuzdur; su ilk fener yanınca son fenerin altından başlar (`def.suFener`). Su yakalarsa son fenerden dönülür.
- **Notlar ve finaller:** Bekçinin 12 notu bölüm 2, 4, 6, …, 24'te (tarifte `not`); finaller her bölgenin son bölümünde (6, 12, 18, 24). Önceden bulunan not ve görülen final yeniden çıkmaz.
- **Kutu (v0.60):** Asılıyken alttaki kutu da nişanla seçilir (kutu çekmek oyuncuyu indirmez); kutu bulmacası tek elle çözülür. Eski 4. bölüm de bundan yararlanır.
- **Fener:** Bölmeler arasında fener asılı bir halka var. Tutununca yanar (tını, ışık, "fener yandı"). Taş Kuyu'da su yok; tutunduğun en yüksek yerin 26 m altına düşmek ölümdür (`def.dusus`). Ölünce ekran kararır ve son yanan fenerden devam edilir ("fenerden devam"); fener yoksa bölüm baştan başlar.
- **Duvar ipuçları:** Bekçinin tebeşiri, arka duvar katmanında (paralaks); oyunu durdurmaz.
- **Madalyalar:** Ateşböceği (4–6), Kusursuz (fenere dönmeden ve par atışla), Akış (x8 / x10 / x10).
- Ölçüm: `node tools/hikaye-olcum.js` (hata yapan oyuncu modeli Taş Kuyu 37–45 sn, Maden 46–56 sn; her halkada 1,35 sn bekleyen yavaş model Maden'i 79–95 sn'de bitiriyor, fenere dönmeden). Kristal ve Kule: model 54–74 sn, yavaş model 105–138 sn; %10 hatada ara sıra bir fenere dönüş. `bot.js` 24 bölümü rahat, akış ve ateşböceği rotasıyla geçiyor (fırlatma yolu ve zincir ateşböcekleri akış ister, asılarak alınmaz).

## Görsel akıcılık (v0.56, İstişare 2)
Yalnız çizim; fizik, nişan ve botlar etkilenmez. Hareket azaltma açıksa ileri bakış, paralaks, toz ve su süsleri kapanır.
- **Kamera:** Hıza göre ileri bakar (hızla yükselirken ekranın üstü daha çok görünür, en çok ekranın %16'sı). Kritik sönümlü yayla izler; ani duruş ve sarsıntı olmaz. Koşu başında aşağıdan hafifçe süzülerek yerine oturur (`game.js` → `kameraIlerlet`).
- **Derinlik:** Arka duvar (tuğla ve bölge dekoru) halkalardan %12 yavaş kayar (`PARALAKS` 0,88); bölge dokusu paralaks uzayında sabittir. İki katman toz zerresi var: uzakta yavaş, önde hızlı (bölgenin ışık renginde). Kuyunun iki kenarı gölgede (`drawKenarGolge`).
- **Işık:** Çıra duvara titreyen sıcak bir ışık saçar; alevlenince büyür (`drawKorIsigi`).
- **Su:** Arkada koyu ikinci bir dalga, yüzeyde pırıltılar, içinde yükselen kabarcıklar. Çıra suya yaklaşınca yüzeye sıcak yansıması düşer.
- **Geçişler:** Koşu başında, kalkan ve devam hakkında kısa kararma ve açılma (perde). Bölümde ölünce ekran kararır, sonra yeniden açılır. Menü ekranları arasında yumuşak geçiş var (CSS `ekranGir`).

## Güçlendirmeler (v0.50, İstişare 2)
Sonsuz ve Günlük Kuyu'da (Günlük'te herkes için aynı yerde); yolun üstünde, bir halkadan sıradakine giden kanca hattında süzülen küreler (~her 22 halkada bir, sırayla kalkan → fener → kanat; 2 km'de ~9 tane). Az ve öngörülebilir; tanıtım kartı ilk alışta çıkar.
- **Kalkan** (mavi): bir sonraki düşüşü affeder. Suya değince en yüksek güvenli halkaya sıçrarsın (devam hakkı gibi, ama ücretsiz ve kendiliğinden). Bir tane taşınır. İstişaredeki "su kapağı" ayrı bir güç olmadı, kalkanla birleşti (ikisi de aynı hatayı affediyordu).
- **Fener** (sarı): 8 sn boyunca 150 birim içindeki ateşböceklerini çeker. Zincir ve fırlatma yolu ateşböcekleri hariç: onlar beceri ister.
- **Kanat** (beyaz): 3 sn kancasız, sabit hızla yukarı süzülürsün; kuyunun ortasına doğru kayarsın, sonunda yukarı hızla serbest kalırsın. Uçarken dokunuşlar yok sayılır.
- Etkin güçler oyun alanının sol üst köşesinde simge ve kalan süre halkasıyla görünür. Çıra'nın çevresinde kalkan baloncuğu ya da fener parıltısı olur.
- Fırlatma yolu güçlendirmenin yanına, kanadın üstündeki 9 halkaya konmaz (kanat yolu atlatırdı); 1500 m'de fırlatma yolu ~18 → ~14.
- Uçuş ve çekme hızı değişmez; kanat ayrı bir itiştir. Kod: `engine.js` → `gucAl`, `kalkanKullan`; `gen.js` → `sonsuzGuc`; `game.js` → `drawGucler`, `drawGucEtki`, `drawGucHud`.

## Yarışma modları: Günlük ve Haftalık Kuyu (v0.64)
Serbest Sonsuz Kuyu kalktı (eski bağlantılar Günlük Kuyu'ya gider; eski rekor Profil'de durur). Ana oyun Hikâye; yarışma Günlük ve Haftalık Kuyu'da, her deneme bir anlam taşısın diye sınırlı:
- **Deneme hakkı:** Günlük günde 3; Haftalık v0.99.32'den beri günde 1 ücretsiz + 4 video (her biri 1 video; eskiden haftada 5) (`ekonomi.js` → `HAK`, `YENILEME`). Her koşu bir hak harcar; "Bir daha dene" ve "Baştan başla" dahil. Meydan okuma bağlantısı hak harcamaz.
- **Hak yenileme (video):** Hak bitince pencere açılır. Video izleyerek +1 deneme: 1. yenileme 1 video, 2. yenileme 2 video, … 5. yenileme 5 video (`hakVideo`). 5 yenilemeden sonra o gün/hafta başka reklam ve deneme yok; pencere oyuncuyu Hikâye'de sıradaki bölüme yönlendirir. Video yalnız oyuncu seçerse oynar.
- **Günün hedefi:** (28/11'den beri bitişli, v0.96 maddesine bak) Eski günlerde her gün bir hedef metre (600–1000, tarihten). 1 yıldız hedef, 2 yıldız 1,5 kat, 3 yıldız 2 kat; her yıldız günde bir kez +5 / +5 / +10 ateşböceği (`gunHedef`, `gunYildizKaydet`). Kartta ve sonuç kartında yıldızlar.
- **Altın ayarı ve kademeli su (v0.99.34, Fable 05/12):** Günlük Kuyu'yu 500 m bitirene günde bir kez +2 altın (tavana dahil, `ALTIN.gunlukBitis`); Hikâye olasılığı 0,35 → 0,25. Ölçüm (önce 3 Günlük, sonra 10 dk Hikâye): ortalama oyuncu günde ~8,9 (Günlük ~7,5; yalnız Hikâye oynayan ~2,9); ranked'te yarı yarıya kazanan günde ~6 maç. Sudan Kaç su takvimi maçın kademesine göre (`AYAR.su.takvim`, bot döneminde bot kademesi; canlıda iki oyuncunun gizli güç ortalaması): eşit güçte maç Acemi ~39, Orta ~36, İyi ~43, Usta ~41, Efsane ~42 sn.
- **Altın (v0.99.33, İstişare 11 Görev 2, Törehan 05/12; arayüz onayına dek gizli, `?altin=1`):** ikinci para (İngilizce coin), ateşböceğinden ayrı; şimdilik yalnız ranked Kapışma girişinde harcanır. Bazı ateşböcekleri altın taşır; hangisi olduğu üreticinin rastgele sayısına dokunmayan ayrı bir özetle (kaynak, gün, ateşböceğinin yeri) belirlenir, bütün ölçümler aynı kaldı. Ana kaynak Günlük Kuyu (her ateşböceği altın taşır); Hikâye'de sıradaki bölümde olasılık 0,35, geçilmiş bölümde uzaklıkla azalır, 30 bölüm geride sıfır. Haftalık, Kapışma, zincir ve kraliçe ateşböceği taşımaz. Günde en çok 10 (tavan); aynı gün aynı yerde alınan altın bir daha çıkmaz. Ödeme ateşböceği kuralıyla (bölüm geçilince, Günlük koşusu bitince). Ranked: giriş 10 (iki taraf, pot 20), kazanan 17, 3 silinir; ranked ilk açılınca bir kez 30 hediye (`ekonomi.js` → `ALTIN`, `altin*`). Ölçüm `node tools/altin-olcum.js`: ortalama oyuncu günde ~8 (Hikâye ~4, Günlük ~4; yalnız Günlük oynayan ~6), çok geride oynayan 0, kasma 0; ranked'te yarı yarıya kazanan günde ~6 maç. "Altın zincir" görünen her yerde "parlak zincir" (EN shining chain) oldu; iç adlar aynı.
- **Sarnıç görünüşü (v0.99.48, Fable onayı 06/12, renk A turkuaz):** beşinci bölge `sarnic` (`game.js` → `BOLGELER[4]`, `SARNIC`): turkuaz-yeşil duvar, yosun ve benek, iki yana sırayla kemer siluetleri, duvarda sallanan su ışığı lekeleri, damla; bölümlerde su turkuaz (açık dalga çizgisi), karartma %60, bitişte damla sesi, müzik teması `sarnic` (74 bpm). Sarnıç Hikâye'de görünmez (`SARNIC_YAYIN` false): bölge listesi, harita ve döngülü bölge sırası (Günlük/Haftalık/Kapışma `% KUYU1_BOLGE`) ilk dört bölgede kalır. Makara deneme bölümleri (`?deneme=tasiyici`) Sarnıç görünüşünde. Hikâye metinleri taslak (Fable onayından önce yayında görünmez).
- **Makara ayarı (v0.99.47, Törehan onayı 06/12, Fable kararı):** doğru an penceresi 120 → 70 birim (~0,11 sn; M1 öğretici halkanın kendi payıyla 110: `[x, alt, 'makara', üst, pay]`), itiş 420 → 520, doğru bırakıştan sonra yükseliş sürdükçe yerçekimi %75 (`MAKARA_KALDIR`, `s.makaraKalk`): fırlayış ~18 m'den ~27,6 m'ye, en yüksek hız 56,5 m/sn (hız tavanı `MAXV` aynı, TAM + alev 57'yi geçmez). Taşıma hızı aynı (640). Ön işaret: halka altın parçaya son 110 birimde yaklaşırken ray ısınır (turuncu iz, kızaran şerit, sönük hale), yazı yok. `tools/makara-olcum.js` doğru anı yakalama oranını insan zamanlaması modeliyle ölçer (usta %93, temkinli %45, spam 0). Ayrıntı `docs/sarnic-makara.md` §0.
- **Makara halkası denemesi (v0.99.46, Sarnıç Paket 1 Aşama 1 ikinci deneme, Fable görevi 06/12):** yüzen halka beğenilmedi (Törehan 06/12: "neden suyun gelmesini bekleyelim?"). `?deneme=tasiyici` adresi 4 deneme bölümü açar (`js/sarnic.js` → `MAKARA`, M1–M4; menüye bağlı değil, kayıt/ödül/görev etkilenmez). Makara `[x, ray dibi y, 'makara', ray tepesi y]`: tutunup ip sarılınca halka rayında hızla yukarı taşır (640 birim/sn, REEL'den düşük), tepede frenler; rayın tepeye yakın altın parçasında (120 birim, ~0,19 sn) bırakan itiş alır (420, ~52 m/sn), erken bırakan yalnız taşınır, geç kalan tepede asılı kalır (akış kopar); bırakılan halka dibe döner. Taşınırken asılı kalma sayılmaz; doğru bırakış halka ustalığı. Ölçüm `node tools/makara-olcum.js`, nişan `MAKARA=1 node tools/nisan.js`; kurallar ve ölçümler `docs/sarnic-makara.md`; Törehan onayı bekliyor. Ayrıca `js/dil/en.js`'teki v0.99.45 sözdizimi hatası (kesme işareti) düzeltildi, `tools/kontrol.js` artık `js/dil/`'i de denetliyor.
- **Yüzen halka denemesi (v0.99.45, beğenilmedi 06/12; kod rafta, Sarnıç Paket 1 Aşama 1, Fable görevi 06/12):** `?deneme=yuzen` adresi 4 deneme bölümü açar (`js/sarnic.js`, D1–D4; menüye bağlı değil, kayıt/ödül/görev etkilenmez). Yüzen halka `[x, dinlenme y, 'yuzen', tavan y]`: su altındayken taş çıkıntıda durur, su gelince suyun 64 birim üstünde suyla aynı hızda yükselir, tavanda durur; batık halka tutulmaz; yeri yalnız suyun yüksekliğinden (rastgele sayı yok). Uçuş/ip hızı aynı, ek itiş yok, halka ustalığı katkısı yok. `def.suBas` su başlangıcı. Ölçüm `node tools/yuzen-olcum.js`, nişan `YUZEN=1 node tools/nisan.js`. Kurallar ve ölçümler `docs/sarnic-yuzen-halka.md`; Törehan onayı bekliyor.
- **Öğretici bölüm işareti (v0.99.44, İstişare 11, Törehan 06/12):** haritada sıradaki öğretici bölümün halkasının yanında küçük asılı sarı kart (bölümün öğrettiği yeni şeyin simgesi + "Yeni", ad yok); yalnız en yakın bir tanesi, bölüm geçilince kalkar, perdenin altında kalır, dokunulmaz, sonuç kartında satır yok; aynı halkada açılış tabelası varsa öbür yana geçer (10. bölüm); "hepsi açık" eski kayıt da geçmediği öğretici bölümü görür. 21 öğretici bölüm (1, 4, 7, 10, 13, 16, 19, 20, 22, 25, 28, 31, 37, 41, 45, 49, 50, 53, 54, 55, 69), 21 simge `ikon.js` → `og-*`. Kod `screens.js` → `OGR`, `ogrIsaret`; belge `docs/istisare-11-acilis-yolu.md`.
- **Kapışma'da Hikâye ipucu notu yok (v0.99.44):** "Alevlendin!" ve "Halka ustalığı!" notları Kapışma'da (bot, arkadaş, ranked) sıraya girmez, sonradan Hikâye'de çıkar; maç başlarken ve bekleme odası açılırken önceden açık kalan Hikâye kartı kapanır.
- **Arkadaş odası (v0.99.42, İstişare 11 Görev 5a, Törehan 06/12; v0.99.43'ten beri canlıda, Worker 06/12'de yüklendi; kapatmak için `arkadas.js` → `CANLI = false`):** Kapışma sayfasında "Arkadaşla": oda kur (mod seçilir) ya da 4 harfli koda / `?oda=` bağlantısına katıl. Ücretsiz, rank ve altın yok. Bekleme odasında iki kart, kuran modu değiştirir ve başlatır; oda yalnız beklerken 10 dk açık. Maçta iki tarafın kendi deterministik sim'i, sunucu (Cloudflare Durable Object, `sunucu/src/oda.js` + `oda-cekirdek.js`) sim zamanına göre karar verir, konumu yarım saniyede bir öbürüne iletir; rakip ağa uyan gecikmeyle (0,8–3 sn) çizilir. Kopma 5 sn, rövanş iki taraflı (15 sn), sayfa yenilenince aynı koltuğa dönülür. İstemci `js/oda.js`, `js/arkadas.js`, ortak kurallar `js/kapisma-ag.js`. Ölçüm `node tools/oda-uctan.js`, `node tools/oda-test.js`; belge `docs/istisare-11-arkadas-odasi.md`.
- **Kapışma ekleri (v0.99.33, Törehan 05/12):** Sudan Kaç suyu daha yakın ve hızlı başlar (`AYAR.su` 100 / 130 birim/sn / her 10 sn iki kat; Orta ~20 sn, Efsane ~47 sn, 8. saniyede su Orta'nın ~55 m altında, önce ~100 m). Parkurda yalnız Hikâye'de öğrenilmiş halka türleri: hız 10, kor 20, yay 22, rüzgâr kapısı 25, sarkaç 28, geçit 37, fırlatma yolu 41, çark 50, akıntı 69 (`kapisma.js` → `OGRENME`, `gen` `ayar.kapali`; rastgele sayı aynı). Ranked çarkı Gold kademesine dek iki dilim (Yarış, Sudan Kaç); `&cark=3` üç dilim.
- **Haftalık Kuyu hakkı günlük (v0.99.32, Törehan 05/12):** günde 1 ücretsiz deneme; sonrakiler her biri 1 video, günde en çok 5 deneme (1 + 4). Gün Günlük Kuyu ile aynı anda döner, kullanılmayan hak birikmez; haftalık sıralama ve lig aynen (haftanın en iyi koşusu). Eski kuraldan (haftada 5) bu hafta kalan denemeler hafta sonuna dek ücretsiz deneme olarak durur (`haklar.haftalikDevir`). Aylık pass için tek denetim `EKO.passAktif(save)`: pass varken sınır ve hak videosu yok (pass gelene kadar hep kapalı). Ekonomi ölçümü (ortalama oyuncu, tipik gün): önce ~145, yalnız ücretsiz denemelerle ~153 (haftada 5 → 7 koşu), bütün videolarla ~203 (haftada 35 koşu); ödüller değişmedi.
- **Kapışma çekirdeği (v0.99.31, İstişare 11 Görev 1, Törehan 05/12):** 1v1 saf paralel maç, şimdilik bota karşı, menüde yok: `?kapisma=yaris|otuz|su|cark&bot=0–4`. İki oyuncu aynı tohumla ayrı sim'de tırmanır, rakip yalnız konum akışından silik çizilir (`js/kapisma.js`: `Mac`, `Taraf`, `Bot`, `BotKaynagi`, `cark`, `HAVUZ`). Yarış 500 m (düşüşte 1 sn sonra son halkaya dönüş), 30 Saniye (en yüksek yukarı anlık hız, hız tavanı `def.maxV` 2600), Sudan Kaç (iki tarafa aynı, her 8 sn'de iki kat hızlanan su). Parkur `gen.createEndless(..., { kapisma: true })`: ateşböceği, zincir, güç yok; rastgele sayı aynı, eski tohumlar birebir aynı. Ölçüm `node tools/kapisma-olcum.js`. Ayrıntı ve tablo `docs/istisare-11-online.md`; arayüz yaklaşımı `docs/istisare-11-arayuz.md` (onay bekliyor).
- **Günlük ve Haftalık'ta da zincir halkalarda (v0.99.30, Törehan 05/12):** Ölçüm: sonsuz kuyuda eski zincir (kanca hattının ortası) oyuncu modellerinde yalnız %1–2 tamamlanıyordu. Artık zincir ana yolun üç ardışık düz halkasının içinde (özel halka ve ateşböceği, hız, fırlatma, geçit çatalının 140 birim yakını seçilmez); Günlük Kuyu'da 06/12/2026'dan, Haftalık Kuyu'da 07/12 haftasından itibaren (`game.js` → `ZINCIR_GUNLUK`, `ZINCIR_HAFTALIK`, `korAyar` → `zincirHalka`; meydan okuma açıldığı günün kuralıyla). Bugünkü ve bu haftaki kuyular aynı. Halkadaki zincir ateşböceği tutununca ya da 40 birim yakından geçince alınır (`CFG.ZINCIR_HALKA_R`; Hikâye'de de, akışla tamamlanma %31–47 → %42–53). Sonsuz ölçüm: akışla tamamlanma %2 → %8–17; bir zincirdeki ateşböceklerinin yarısı kadarı alınıyor (oyuncu bazen ana yol yerine üstteki başka halkaya atılıyor). Rastgele sayı aynı.
- **Parlak zincir düzeltmesi (v0.99.29, Törehan 05/12: "sıralı ateşböceği dizilimleri aşırı zor toplanıyor ya da toplanamıyor"):** Ölçüm (`node tools/zincir-olcum.js`): zincirli 18 bölümün 16'sında hiçbir oyuncu modeli zinciri tamamlayamıyordu; zincir ateşböcekleri madalya sayısında olduğu için bu bölümlerde Ateşböceği madalyası (3 yıldız) imkânsızdı. İki neden: (1) zincir, akıştaki oyuncunun geçmediği düz kanca hattının ortasındaydı; (2) ayna yerleşimli ikinci yolculuk bölümlerinde zincir ateşböcekleri hiç aynalanmıyordu, yolun dışında kalıyordu. Düzeltme: Hikâye'de zincir artık ana yolun **üç ardışık düz halkasının üstünde** (yay, sarkaç, kor, çark, fener ve yan yol çatalı bitişiği seçilmez); ilk halkaya tutunmak zinciri başlatır, sonraki ikisine akış kopmadan tutunmak tamamlar; halkaya tutununca ya da yakınından geçince alınır. `aynala` artık zinciri de aynalar. Sonuç: tamamlanamayan bölüm 16 → 0; akışla oynayan modeller zincirlerin %31–47'sini tamamlıyor (önce ~%0). Günlük ve Haftalık Kuyu'nun zinciri değişmedi. Rastgele sayı ve diğer yerleşim aynı.
- **Saran alev (v0.99.28, Törehan 01/12: "yanma çok png gözüküyor, etrafı saran bir alev olmalı, alt kısım dümdüz olmasın"):** Oyunda alev artık Çıra'yı her yandan saran bir zarf (`game.js` → `alevZarf`, `alevKatman`): aşağıda gövdeyi yuvarlak saran yumuşak bir kenar, yukarı doğru dillere ayrılır; dillerin sayısı, boyu ve yeri sürekli dalgalanır, uçlar hafifçe sallanır. Üç katman (dış taban renk, orta ara renk, iç sarı-beyaz çekirdek); kademe ve akışla büyür. Alevliyken gövdeden yukarı kıvılcım ve kor taneleri saçılır. Dolap önizlemeleri eski çizimle kalır.
- **Sarkıt sıradan çıktı, alev ortada (v0.99.27, Törehan 01/12):** "Sarkıt çok beğenilmedi, kullanışlı değil; ileriye karar olarak kalsın": Günlük Kuyu kural sırası yine altılı (sarkıt günü 02/12 hiç gelmeden geri alındı, hiçbir gün değişmedi). Sarkıt kodu, tanıtım kartı ve `?kural=sarkit` deneme modu duruyor. Alevlenme: alev dilleri artık Çıra'nın başının üstünden değil gövdesinin ortasından (biraz altından) çıkar, gövdenin iki yanını sarıp yukarı uzanır; parlak çekirdek dili de ortadan. Dolap önizlemeleri aynı.
- **Mağaza hazırlığı (v0.99.26, İstişare 9 Faz C):** Gizlilik politikası sayfası `privacy.html` (İngilizce + Türkçe; https://thorehan.github.io/hoook/privacy.html), Ayarlar → Diğer → "Gizlilik politikası". Sunucuda saklama süresi: 60 günden eski günlük anonim kimlikler, sıralama satırları ve hız sınırı kayıtları günde bir kez silinir (`sunucu/src/index.js` → `temizle`; Worker 01/12'de yüklendi, sürüm 928679f6). Servis çalışanı artık yalnız oyunun kendi sayfasını `index.html` sayar (gizlilik sayfası açılınca internetsiz açılış bozulmasın; önbellek `hoook-code-v2`). Mağaza metinleri, içerik derecelendirmesi ve veri güvenliği formu taslağı `docs/magaza/metinler.md`; telefon ekran görüntüleri (1080×1920) ve öne çıkan görsel taslağı (1024×500) `docs/magaza/gorseller/`. Çeviri düzeltmeleri: ana ekrandaki bölge adı ve "harita ›" (CSS yazısı artık dile göre), Market'te "%50" İngilizcede "50%".
- **Mini yazılar geri (v0.99.25, Törehan 01/12):** "Yazısız çok boş": büyük yazılar (ALEV!, HIZ!, ZİNCİR!, KIL PAYI!, KRALİÇE!, rekor, unvan, madalya…) yok kalır; sayı ve küçük bilgi gösteren mini yazılar en çok 14 px boyutla geri geldi: AKIŞ x5, TAM!/TAM x3!, RÜZGÂR · AKIŞ x, GEÇİT +n m, zincir 1/3, +25, +ustalık, erken!, bu tarafta yok, akış bitti (neden), el kaydı!, kor söndü, fener yandı, fenerden devam, hayaletini geçtin, su yükseliyor (`floatText(..., 'mini')`). Efektler aynen sürüyor.
- **Büyüyen alev (v0.99.24, Törehan 01/12):** Oyunda Çıra'nın alevi daha büyük ve dolgun (hale ~%40, alev dilleri daha uzun ve geniş). Tutuşunca 0'dan büyüyerek gelir, her kademede (2, 4, 7 TAM) bir basamak büyür; alevliyken akış sürdükçe 12 tutunuşta bir basamak daha büyür, en çok 4. basamak (`ALEV_MAX`); büyüdükçe içte sarı-beyaz bir çekirdek dili belirir. Alev sönünce küçülerek kaybolur. Dolap'taki alev önizlemeleri aynı.
- **Tırmanırken yazı yok, his var (v0.99.23, Törehan 01/12):** "Yazı mı okunsun oyun mu oynansın": oyun sırasında yüzen yazılar (TAM!, AKIŞ x5, ALEV!, Isındın!, AKIŞ MADALYASI!, ZİNCİR!, HIZ!, YAY!, KIL PAYI!, SARKIT!, KRALİÇE!, "bu tarafta yok", "akış bitti", "+25" …) kalktı; her an kendi efektiyle: TAM'da altın halka dalgası, akışta tutunulan halkada renkli dalga, alevlenmede alev halkası Çıra'ya oturur ve kıvılcım + "fwoosh" (tutuşma), akış hedefinde madalya simgesi akış rozetine uçar, zincir ve kraliçede ateşböcekleri/taç ateşböceği rozetine uçar, hız halkasında hız çizgileri, yay/geçit/rüzgâr/güçte kendi renginde dalga, kıl payında kısa ağır çekim ve beyaz parıltı, akış kopunca rozet sönüp sarsılır, boş atışta gri toz, rekor ve hafta hedefinde konfeti, akor ve puan satırı zıplar. Tırmanış ortasında açıklama kartı yok: "Alevlendin!", "Halka ustalığı!" ve Günlük'te "Yeni bölge" kartı koşu bitince (sonuç ya da sönme) açılır. Kalan yazılar: koşu başı kartları, oyunu durduran tanıtım kartları, sonuç kartları, "Tepedesin!", duvar tebeşirleri. Karşılaştırma için adrese `?yazi=1` eklenince eski yazılar geri gelir (`game.js` → `YAZI`, `dalga`, `ucur`, `kartErtele`). Oynanış değişmedi.
- **Sarkıt günü Günlük Kuyu'da (v0.99.22, Törehan 01/12):** 02/12/2026'dan itibaren Günlük Kuyu'nun kural sırası yedi kural (sarkıt dahil); ilk gün sarkıt, ardından eski sıranın o gün gelecek kuralından devam (art arda aynı kural gelmez, önceki günler aynı; `gen.js` → `SARKIT_GUN`). Haftalık Kuyu'da sarkıt yok. Sarkıt ilk kez görülünce oyunu durduran tanıtım kartı (diğer mekanikler gibi). `?kural=sarkit` deneme modu da kalır.
- **Sarkıt denemesi (v0.99.21, İstişare 10, Törehan 01/12):** Günlük Kuyu için "Sarkıt günü" kuralı, şimdilik yalnız deneme modunda: adrese `?kural=sarkit` eklenince Günlük Kuyu düğmesi bir deneme koşusu açar (gerçek Günlük, deneme hakkı, sıralama, ödül, görev ve ölçüm etkilenmez; sonuç kartında çarpma ve kıl payı sayısı). İlk ~10 düğümden sonra her 6 düz ana halkadan birinin 130 birim üstünde taş sarkıt var; 4 sn'lik sabit ritimle düşer: 2 sn bekler, 1 sn titrer (halkada turuncu uyarı halkası ve "!", toz, tık sesi), düşer, yeniden oluşur. Yalnız o halkaya asılıysan ipi koparır ve akışı bitirir ("SARKIT!"); yanmak yok, tehlike yine su. Düşmeden son 0,3 sn içinde ayrılmak "KIL PAYI!" ve halka ustalığıdır. Rastgele sayı çekmez (faz düğüm sırasından), kuyu aynı kalır (`engine.js` → `sarkitDurum`, `CFG.SARKIT_*`; `gen.js` → `KURAL_SARKIT`, gün sırasında yok). Ölçüm `node tools/sarkit-test.js`: hatasız dikkatli oyuncu yanmaz, sarkıtı hiç görmeyen ama yeniden basan oyuncu koşu başına ~5 çarpmayla da yanmaz. Onaylanırsa bir tarihten itibaren gün sırasına girer (geçmiş günler değişmez).
- **İstişare 10 · iz, bitiş sesi, harita tutuşması (v0.99.20, Törehan 01/12):** Bölüm bitince ortak arpejin üstüne bölgeye göre ses ve bölge renginde küçük ışık: Taş Kuyu kova gıcırtısı ve damla, Maden vagon zili, Kristal yankılı çınlama, Kule çan (sentez, dosya yok; `game.js` → `bitisSesi`). Haritada üç yıldızlı bölümün halkası altın (`.tam3`); bölge (ilk ya da ikinci yolculuk) bitince tabelasında fener yanar (`.yandi`). Bir bölge ilk kez bitince haritaya dönüşte halkaları alttan üste sırayla parlar ve tabela tutuşur (bir kez, `save.hrTutus`; güncellemeden önce bitmiş bölgeler sessizce görülmüş sayılır; hareket azaltmada yalnız fener). Hepsi `?i10=0` ile kapanır. Böylece İstişare 10'un dört önerisi tamam; sarkıt Günlük Kuyu denemesi sırada.
- **İstişare 10 · akış kademeleri ve kraliçe ateşböceği (v0.99.19, Törehan 01/12):** Tekrar hissine karşı, oynanışı değiştirmeyen iki yenilik. **Akış kademeleri:** Hikâye'de ekran kenarının ısınması bölümün akış hedefine bağlı (hedefin yarısı, hedef, 1,5 katı; Günlük ve Haftalık'ta x10/20/30 aynı); hedefe varınca "AKIŞ MADALYASI!" (daha önce alındıysa "AKIŞ HEDEFİ!") yazısı, akış rozeti salınıp parlar, üç nota; kademeyle Çıra'nın izi kalınlaşır. **Kraliçe ateşböceği:** 19. bölümden itibaren her 4 bölümde bir (ikinci yolculukta 102, 106, …; toplam 34 bölüm) bölümdeki ateşböceği halkalarından biri kraliçe olur (önce fırlatma yolununki, yoksa duvara en yakını; bekçinin notunun halkası seçilmez; rastgele sayı yok). Büyük, beyaz-mor haleli, çevresinde üç kıvılcım; alınınca ışık halkası, arpej, "KRALİÇE! +5". Bölüm geçilince bölüm başına bir kez +5 ateşböceği (`EKO.KRALICE_ATES`, kayıtta `best[n].kralice`; toplam en çok 170). Ateşböceği madalyası için normal ateşböceği gibi sayılır. Haritada taç (alınınca dolu mor), bölüm sayfasında satır. **Karşılaştırma testi:** adrese `?i10=0` eklenince İstişare 10 yenilikleri kapanır; geri dönüş etiketi `geri-donus-v0.99.18`.
- **Çok dil A4 (v0.99.18, İstişare 9):** Hikâye ve bölümler İngilizce: 83 bölümün adı, ipucu ve duvardaki tebeşir yazıları (`bolumler.js`, yüklenirken çevrilir; ikinci yolculuk aynı metinleri kullanır), ikinci yolculuk ön yazıları (`gen.js`), bölge hikâyeleri ve bölge sonu kartları (`game.js` → `BOLGELER`), 12 bekçi notu (`notlar.js`), son kalan menü düğmeleri. Yalnız metin değişir: yerleşim, rastgele sayılar ve kayıt aynı. Böylece Faz A1–A4 tamam: oyunun bütün yazıları İngilizce ya da Türkçe. Yeni metin eklenirken Türkçe yazılır ve `js/dil/en.js`'ye de eklenir.
- **Çok dil A3 (v0.99.17, İstişare 9):** Oyun içi metinler İngilizce: gösterge rozetleri ve sıradaki hedef, yüzen yazılar (TAM, AKIŞ, ZİNCİR, KIL PAYI…), tanıtım kartları, bölüm ve Günlük/Haftalık/meydan okuma sonuç kartları, duraklatma, paylaşım metni; görevler ve başarımlar (`gorevler.js`), Market'in 72 eşya adı ve "nereden açılır" yazıları (`ekonomi.js`, yüklenirken çevrilir), günün kuralları ve sonsuz kuyu yazıları (`gen.js`). Çeviri yalnız metne dokunur: rastgele sayı, tohum ve kayıt aynı (Node testleri Türkçe kaynakla çalışır). İngilizcede ondalık nokta (`0.0 s`), Türkçede virgül. Ana karakterin İngilizce adı **Ember**. Henüz Türkçe: bölüm adları, ipuçları, tebeşir yazıları, hikâye ve bekçinin notları (A4).
- **Çok dil A2 (v0.99.16, İstişare 9):** Menülerin kodla yazılan metinleri İngilizce: ana ekran (OYNA altı, Bugün listesi, yarışma kartları), deneme hakkı penceresi, sıralama durumları, Profil (ışık, seri, notlar), Görevler (giriş satırı, ödül yazıları), günlük giriş takvimi, Market (etiketler, kutu kartı ve olasılıklar, eşya notları, bildirimler), Koleksiyon, harita ve bölüm sayfası, ad değiştirme, istatistik, yedek kodu, tam ekran. Sayı ya da ad içeren metinler `tx('{n}. bölüm', { n })` şablonuyla; süreler (`6 gün 5 sa` → `6d 5h`) `zm()` ile; tarih biçimi dile göre (`yerKod()`). Bölge, tür, nadirlik ve lig adları sözlükte. Türkçe aynen kalır. Henüz Türkçe olanlar: görev ve başarım metinleri, Market eşya adları, Günlük kuralları (A3), bölüm adları ve hikâye (A4).
- **Ad "Hoook!" ve Market (v0.99.15, Törehan 30/11):** Oyunun adı **Hoook!** (üç o ve ünlem): sekme başlığı, uygulama adı, tanıtım tabelası, paylaşım metni (depo ve adres /hoook/ aynı). Market'te asılı ürünler çivisinde çok hafif sallanır (±0,8°, 4–5 sn), basınca biraz daha savrulur; hareket azaltmada durur. Önerilenlerde (günlük vitrin, haftanın ürünü) nadirlik etiketinin başında tür ikonu (karakter, renk, baş, yüz, sırt, kanca, ip, iz, alev); kategorilerde yok. Video ile ateşböceği artan merdiven: +5, +8, +12, +15, +20 (günde en çok 60; eskisi 5 × 2 = 10); kartta beş basamak, toplanan ve sıradaki ödül; son basamaktan sonra video açılmaz. Beş videoyu izleyen oyuncu için Market ~13 haftadan ~9,5 haftaya iner.
- **Çok dil A1 (v0.99.14, İstişare 9, Törehan 30/11):** Oyun İngilizce + seçilebilir diller (şimdilik English, Türkçe). İlk girişte açılıştan sonra "Choose your language · Dilini seç" ekranı (tarayıcı diline göre öneri seçili); Ayarlar → Oyun → Dil ile değiştirilir (değişince sayfa yeniden yüklenir). Altyapı `js/dil.js`: kaynak dil Türkçe, sözlükler `js/dil/<kod>.js` (`Türkçe → çeviri`); sayfadaki metin düğümleri ve aria-label/title/placeholder/alt, sözlükte birebir karşılığı varsa kendiliğinden çevrilir (kodla sonradan yazılanlar dahil); sayı ya da ad içeren metinler `KuyuDil.T('{n}. bölüm', { n })` ile. `data-dil-yok` olan alan çevrilmez. A1'de sayfadaki ~190 sabit metin İngilizce; kodla yazılan menü, oyun içi, görev, Market ve hikâye metinleri A2–A4'te.
- **Kilitli görev süzgeci (v0.99.13):** Kademeli açılışta Günlük ve Haftalık Kuyu henüz kilitliyken (yeni oyuncu, 10. bölümden önce) onlara bağlı günlük görevler ("Günlük Kuyu'yu bitir", "Tek koşuda N m tırman") aynı zorlukta Hikâye'de yapılabilen bir görevle değişir; açık oyuncularda görevler aynı (`gorevler.js` → `kilit`, `yarismaSuzgec`).
- **Günlük Kuyu görevi (v0.99.12, Törehan 30/11):** Görev artık deneme sayısı istemiyor ("Günlük Kuyu'da 3 deneme yap" kalktı); tek koşuluk hedef: kolay "Günlük Kuyu'yu bitir", orta "Günlük Kuyu'da 2 yıldız al", zor "3 yıldız al". İlerleme günün en iyi koşusuyla ölçülür, tek denemede tamamlanabilir.
- **Ölçüm açıldı (v0.99.11, 30/11):** Sunucuda tablolar kuruldu ve Worker yayınlandı; `AYAR.olcum` açık. Ayarlar → Oyuncu'da "Anonim istatistik" anahtarı (varsayılan açık; kapatınca hiçbir şey gönderilmez, biriken sayaçlar silinir). İstatistikler sayfasındaki yazı "ayrıntılar cihazında kalır; yalnız anonim toplamlar gönderilir" oldu.
- **Ölçüm altyapısı (v0.99.10, İstişare 7/8 P1, kapalı):** Bölüm bölüm deneme, geçme, sönme, bırakma (süre ve ölümde bölümün neresi), Günlük ve Haftalık koşular, açılış; cihazda sayaç olarak toplanıp en çok 20 sn'de bir kendi Worker'ımıza (`POST /olay`) gider. Kişisel veri, çerez, üçüncü taraf yok; sunucu yalnız toplamları ve günlük etkin oyuncu için (gün, anonim kimlik) tutar. Sunucuda tablo kurulup `AYAR.olcum` açılana kadar hiçbir şey gönderilmez (`docs/online-kurulum.md` → Ölçüm). Rapor `node tools/olcum-rapor.js`.
- **Yükselen su ve güçlü sönme (v0.99.9, Törehan 30/11):** Hikâye'de düşüş sınırı (tutunulan en yüksek yerin 520 birim altı) artık her bölümde, Taş Kuyu dahil, yükselen su olarak çizilir; Çıra yükseldikçe su yumuşakça yükselir (kural aynı, su yalnız görsel; gerçek su sınırdan yukarıdaysa o çizilir). Ekranın altındayken alt kenarda mavi parıltı. Suya ya da sınıra düşünce sönme daha etkili: büyük sıçrama ve yükselen buhar, yüzeyde yayılan halka, kısa ekran parlaması, derin "tıss" sesi, güçlü titreşim (hareket azaltmada halka ve parlama yok). v0.98'deki mor-karanlık sınır ve "çok düştün" yazısı kalktı.
- **Akış kolaylaştı (v0.99.8, Törehan 30/11: "3 yıldızda akışta geri kalıyorum, ama aşırı kolaylaştırma olmayacak"):** Yalnız Hikâye. (1) Akış hedefi bölüm uzarken aynı oranda büyümez: öğret ve final ×1, diğerleri ×1,2 (v0.95'te ×1,2 / ×1,1 / ×1,5 idi); ortalama hedef 13,8 → 11,0 (ör. 6. bölüm x14 → x11, 70. bölüm x18 → x14). (2) Halkada asılı kalma payı 0,45 → 0,55 sn (`def.comboHang`; biraz geç bırakan oyuncunun zinciri hemen kopmaz). Günlük ve Haftalık puanlaması aynı. Kazanılmış madalyalar kalır.
- **İstişare 8 P2 (v0.99.7):** **Kıl payı anı:** Çıra suya ya da düşüş sınırına ~2 m'den fazla yaklaşıp sonra tutunursa "KIL PAYI!", kısa ağır çekim, havada takla ve titreşim (en çok 3 sn'de bir); yalnız his, fizik, puan ve ödül aynı; hareket azaltmada yalnız yazı. **Bugün:** ana ekrandaki Görevler etiketi "Bugün 2/5" oldu; sayfanın üstünde günün işleri (günlük giriş, Günlük Kuyu, görevler, vitrin, kutu) yapılanlar işaretli ve oraya götüren düğmeyle; kademeli açılışta kilitli olanlar sayılmaz. **Yapay rakipler (Törehan 30/11):** Haftalık sıralamada gerçek oyuncu 20'den azsa liste geçici yapay rakiplerle 20'ye tamamlanır; satırlar soluk ve "yapay" işaretli, üstte "N oyuncu (+M yapay)", haftaya göre herkes aynısını görür; lig, ödül ve sunucuya etkisi yok; 20 gerçek oyuncu olunca kendiliğinden kalkar (`screens.js` → `yapayRakip`).
- **İkinci yolculuğun bölge kuralları (v0.99.6, İstişare 8 P1·7, Törehan 29/11):** "Aynı bölüm, daha zor" hissini kırmak için her bölgeye bir kural: **Taş II (84–101) ayna yerleşim** (bölüm yansıtılır, halkalar sol-sağ yer değiştirir; kontrol aynı), **Maden II (102–119) karanlık** (yalnız Çıra'nın ışığı; kanca menzilindeki halkalar soluk parıltıyla, hedef işaretleri ve ateşböcekleri karanlığın üstünde; su ve gösterge hep görünür; yalnız görüntü), **Kristal II (120–143) ayna + karanlık**, **Kule II (144–166) su 1 m daha yakın**. Ayna kurulan bölümün sonradan yansıtılması (`gen.js` → `aynala`; rastgele sayı çekilmez, ilk yolculuk, Günlük ve Haftalık aynı); sarkaç ve çarkın fazı ve dönüş yönü de yansır (`engine.js`, `def.ayna`). Aynalanan bölümlerin hayaletleri bir kez silindi (`save.hikayeV` 6), madalya, yıldız ve en iyi süreler kaldı. Bölüm sayfasındaki ipucu kuralı söyler.
- **Bölge sonu anı (v0.99.5, İstişare 8 P1·6, Törehan 29/11):** Bir bölgenin son bölümü ilk kez geçilince sonuç kartında kirişten asılı tabela: "Maden · ikinci yolculuk tamam!", bölüm sayısı ve bölgenin yıldızları, ödül şeridi; kısa dört notalı fanfar ve titreşim. Ödül bölgeye özel, satılmayan, kutudan çıkmayan bir görünüm: Taş Kuyu Yosun pelerin / Gece taşı uçuş izi, Maden Maden feneri gövde rengi / Kömür ip, Kristal Mağara Kristal kanat / Kristal ip, Eski Kule Kule bayrağı pelerin / Yıldız alevi (ilk / ikinci yolculuk). Daha önce geçilmiş bölge sonlarının ödülü açılışta sessizce verilir. Koleksiyon'da "BÖLGE" etiketiyle (`ekonomi.js` → `bolgeOdul`).
- **Kademeli açılış (v0.99.4, İstişare 8 P1·5, Törehan 29/11):** Yeni oyuncu sistemlerle sırayla tanışır: Market 3., Görevler 5., Günlük ve Haftalık Kuyu (ana ekran etiketleri, Sıralama, Yarışma sekmesi) 10., Kutu 12. bölüm geçilince açılır. Kilitli giriş soluk ve köşesinde kilit; dokununca "Market 3. bölümü geçince açılır · 2 bölüm kaldı" yazar, hiçbir şey açılmaz. Açıldığı an ana ekranda bir kez "Yeni açıldı: …" duyurulur. İlerlemesi ya da bakiyesi olan eski kayıtlarda hepsi açık (`save.kademe` = `hepsi` / `yeni`, duyurulanlar `save.kademeGor`; `screens.js` → `ACILIS`). Günlük girişin 7. gün kutusu kilitten etkilenmez.
- **Para birimi yeniden ateşböceği (v0.99.3, İstişare 8 P1·4, Törehan 29/11):** v0.97'deki "kıvılcım" adı kalktı; yolda toplanan da harcanan da ateşböceği (tek ad, tek ikon). Sonuç kartında "Ateşböceği · cüzdana eklendi". Kayıt, fiyat ve ödüller değişmedi (`save.cuzdan.ates`).
- **Performans ölçüm göstergesi (v0.99.2, İstişare 8 P0·3):** Adrese `?olcum=1` eklenince (açık kalır; `?olcum=0` kapatır) sol üstte şerit: son 2 saniyenin fps'i, en uzun kare, takılma (50 ms üstü kare) ve ekranın adı; dokununca ekran ekran özet ve cihaz bilgisi panoya kopyalanır (`js/olcum.js`). Kapalıyken çalışmaz. Masaüstü ölçümü ve aday iyileştirmeler `docs/istisare-8-game-design.md` §3.
- **Harita kamerası (v0.99, İstişare 8 P0·1, Törehan 29/11):** Haritada geçilmiş bir bölümün sayfasından vazgeçince kamera yerinde durur; Çıra kendiliğinden en son ulaşılan (sıradaki) bölüme döner: kancasını yukarı atar ve tek atışta ekrandan çıkar, kamera onu takip etmez (v0.99.1, Törehan 29/11) (v0.97'deki 5 atlamalı geri tırmanış ve kameranın Çıra'ya sert kilitlenmesi göz yoruyordu). Sıradaki halka ekranın dışındayken alt menünün üstünde "Sıradakine dön" çıkar (ok sıradakinin yönünü gösterir); basınca Çıra sıradakine konur ve kamera tek, kesintisiz kayar: hızlı başlar, yumuşak durur, süre mesafeyle artar (1 bölüm ~0,34 sn, 50 bölüm ~0,8 sn). Atlamalarda kamera Çıra'yı sönümlü gecikmeyle izler, sonunda kısa bir kaymayla oturur; sıradaki bölüme geçişte tek kayma. Ekrana dokunmak süren kaymayı durdurur. Sıradaki halkaya dokununca da Çıra oraya atlar. Hareket azaltmada kayma anında.
- **Düşüş sınırı görünür (v0.98):** Görsel hata düzeltmesi: Hikâye'de düşüş sınırı görünür oldu. Tutunulan en yüksek yerin 520 birim (~26 m) altına düşmek Çıra'yı söndürüyordu (v0.57 kuralı) ama ekranda çizilmiyordu; oyuncu "su görünmeden yandım" sanıyordu. Artık sınırın altı karanlık, kenarı kesik ince çizgi (Çıra yaklaşınca parlar); sınır ekranın altındayken yaklaştıkça alt kenarda mor uyarı; düşerek sönünce "çok düştün". Su sınırdan yukarıdaysa (izleyen su) çizilmez. Kural ve fizik aynı. Ayrıca v0.97'nin Market "yeni" rozeti oyundaki tanıtım kartının "YENİ" etiketiyle aynı sınıf adını kullanıyordu; ayrıldı (`m-yeni`). Telefonda denenecek: `docs/telefon-testi.md` §41.
- **Kıvılcım, tek tek video, harita ve Market (v0.97):** Muhammed'in son güncellemeleri (devirden önce): videolar tek tek (her video ayrı, bitince "1/3 izlendi" onayı, izlenenler saklanır; kutu ve ad değiştirme); harita sıradakinin 12 bölüm üstüne kadar görünür, "Karanlık" tabelası en üste gelince kirişten iple iner, sınırın 150 px ötesine kaydırılabilir ve bırakınca geri kayar; haritada geçilmiş bölüme dokununca Çıra önce oraya iner (tek atış), sayfa sonra açılır, vazgeçince en çok 5 ara halkadan ~0,7 sn'de geri tırmanır; ana menüde yalnız OYNA parlak, yan etiketler aynı tonda kırık renkler; Market'te nadirlik mini çerçevesi (köşede 1–3 taş) ve yeni ürün rozeti (ürün, bölüm başlığı, kategori sekmesi; ürünü açmak bütün rozetlerini, sekmeye dokunmak sekmenin rozetini siler); harcanan para birimi Kıvılcım (yolda toplanan ateşböceği ayrı; her ateşböceği sonuçta 1 kıvılcıma döner, fiyat ve ödüller aynı, ekonomi ~145/gün). Telefonda denenecek: `docs/telefon-testi.md` §40.
- **Kutu, video, ad hakkı, bitişli Günlük (v0.96):** İstişare 7'nin kalan işleri (Muhammed, kutu için Törehan onayı 27/11).
  - **Kutu (Market ve günlük girişin 7. günü):** art arda 3 video ile açılır, günde 2 kutu. Olasılıklar kartın altında yazar: Sıradan %45, Nadir %25, Destansı %8, Efsane %2, ateşböceği %20 (20–60). Yinelenen eşya ateşböceğine döner (15/30/60/120); ışık, lig ve etkinlik eşyası çıkmaz (`ekonomi.js` → `KUTU`, `kutuAc`). Açılış: kutu sallanır, kapak savrulur, içinden çıkan yükselir (büyüme yok). Günlük girişin 7. günü kutudur; ateşböceği de çıkabilir.
  - **Video ile ateşböceği (Market):** video başı +2, günde 5 (bir bölümün kazancından az; `VIDEO_ATES`).
  - **Ad değiştirme:** 1 bedava hak; sonra 2 video ya da 250 ateşböceği (video öne çıkar; `ISIM`).
  - **Video sayacı:** 5 sn, yalnız sayfa görünürken akar (uygulamadan çıkıp girmek videoyu atlatmaz); Vazgeç ve Android geri tuşu ödül vermez.
  - **Bitişli Günlük (28/11'den):** kuyunun 500. metresinde "TEPE" çizgisi; amaç tepeye en kısa sürede çıkmak. 1 yıldız bitirmek, 2 yıldız 75 sn, 3 yıldız 35 sn; ödül +25 / +20 / +15 (koşu ~1 dk sürdüğü için büyüdü; ortalama gün ~145, öncesi ~149). Puan 10000 − süre × 10; bitiremeyen metresi kadar (bitiren hep önde). Üst panelde süre, tepeye kalan metre ve sıradaki yıldızın süresi; sıralamada süre yazar (`ekonomi.js` → `GUN_BITIS`, `engine.js` → `def.bitisM`). Eski günler eski ölçüyle kalır.
  - **Haftalık hedef sırası:** sonu yok; rozetlerin altında sıradaki hedef (haftanın yıldızları, rekorun, sonraki lig) ve geçince kutlama yazısı. Hedefler puanla olduğundan (metre değil) kuyuya çizgi olarak değil üst panele yazılır.
  - **Harita:** sıradaki bölümün 6 bölüm üstünden yukarısı karanlık perde ("Bölüm geçtikçe açılır"); oraya kaydırılamaz, perde bölüm geçtikçe yukarı kayar.
  - **Arayüz:** alt menüde gerçek ikonlar (dükkân, tişört, oynat, kupa, kişi), simetrik ayar dişlisi; OYNA altındaki harita levhası büyüdü, bölge adı taşmaz. Yarışma'da Haftalık ↔ Günlük geçişi bellekteki tabloyu hemen çizer (kendi satırın sıfırlanıp yeniden kurulmaz).
- **Daha uzun bölümler (v0.95):** Bölümler uzadı (İstişare 7 Faz 2, Törehan onayı 26/11): kısa bölümler üreticide uzatılır (`gen.js` → `kisaUzat`; tarifler aynı): öğret ×1,2, diğerleri ×1,5; ateşböceği, özel halka sayısı ve akış hedefi birlikte artar (yoğunluk aynı, boş tırmanış yok). Bölge sonları (18, 36, 60, 83 ve ikinci yolculuktaki eşleri) iki parça, arada fener; fırlatma yolu ve akıntı ilk parçada. Öğret bölümünde öğretilen halka en az 3 kez; hız ve geçit öğretiminde bir ateşböceği o halkanın ardında. Ölçüm (temkinli %5, insan): öğret 25–47 sn, normal 45–83 sn, final 74–115 sn; ilk yolculuk ~54 → ~80 dk. Tek taraf 0, temkinli bitiremeyen 0, ekonomi ~149/gün (öncesi ~147). En iyi süreler ve bölüm hayaletleri bir kez silindi (`save.hikayeV` 5); madalyalar ve yıldızlar kaldı.
- **Sıralı ilerleme, yeni üst panel (v0.94):** Sıralı ilerleme ve okunur üst panel (İstişare 7 Faz 1, Muhammed'in kararları 26/11): bölümler kilitli; bir bölüm geçilmeden sonrakine girilmez (haritada kilit rozeti, listede soluk kart, dokununca "Önce N. bölümü geç"; bağlantıyla gelen kilitli bölüm sıradakini açar). "Bölümü atla" kalktı. Sonuç kartındaki "Bölüm N ›" haritayı açar, Çıra bir üst halkaya atlar ve bölüm kendiliğinden başlar (haritaya dokunmak hemen başlatır; animasyon durursa 2,2 sn sonra yine başlar). Oyundaki alt ipucu yazısı kalktı; bölümün ipucu haritadaki bölüm sayfasında, öğret bölümlerinde duvar yazılarında. Üst panel üç madalyanın canlı rozetleri: ateşböceği (toplanan / bölümdeki), kanca (Kusursuz için kalan atış, aşılınca "kaçtı"), akış (şimdiki / hedef); hedefe ulaşan rozet sarı yanar, kaçan söner; ilk 3 bölümde rozetlerin altında adları. Madalya ikonları yeni ve her yerde aynı (üst panel, sonuç kartı, bölüm sayfası). Günlük ve Haftalık'ta puan üstte ortada; metre, akış ve çarpan rozet. Günlük ve Haftalık her zaman açık (karar); "Yolu göster" yardımı yok (karar).
- **İkinci yolculuk kısa bölümler (v0.93):** İkinci yolculuk da kısa bölümler oldu (İstişare 6 A5.3, Törehan onayı 25/11): 84–166, ilk yolculuğun 83 kısa bölümünün ikinci yolculuk hâli (`gen.createKisaIkinci`, kendi tohum alanı). Kurallar uzun ikinci yolculuktaki gibi: duvar yazısı ve kutu yok, öğret bölmesi "sına"ya döner (en az 1 ateşböceği), su baştan ve daha yakından izler (Taş 22, Maden 18, Kristal 16, Kule 15 m), not yok; öğretten dönen bölme zikzak düzen alır (panel öğreten hariç), böylece tek tarafa basan oyuncu geçemez. Hikâye toplam 166 bölüm. Kayıt bir kez taşınır (`js/gecis.js` → `ikinciGecis`, `save.hikayeV` 4): v0.92'nin uzun ikinci yolculuk kayıtları (84–107, `save.uzunIkinci`'de arşiv) aynı kuralla kısa bölümlere geçer (geçildi, madalyasız; ateşböceği tekrar ödenmez). Kâşif 18 / 83 / 166.
- **Kısa bölümler asıl Hikâye (v0.92):** Hikâye kısa bölümler oldu (İstişare 6 A5.2, Törehan onayı 25/11): 83 kısa bölüm 1–83 (Taş Kuyu 1–18, Maden 19–36, Kristal Mağara 37–60, Eski Kule 61–83; her biri tek bir şey öğretir ya da sınar, fener yok, düşen bölümün başından başlar), ikinci yolculuğun uzun bölümleri 84–107 (eski 25–48; A5.3'te kısa bölümlere döner). Eski 24 uzun bölüm oyundan kalktı, kayıtları `save.uzunBest`'te arşivde. Kayıt bir kez taşınır (`js/gecis.js`, `save.hikayeV` 3): denemede geçilen kısa bölümün kaydı aynen kalır; uzun bölüm k geçildiyse ondan doğan kısa bölümler "geçildi, madalyasız" (1 yıldız) sayılır; ateşböcekleri tekrar ödenmez (uzun bölümde toplanan oran kadarı ödenmiş sayılır, `odenen`); ikinci yolculuk, hayaletler ve bölüm istatistikleri yeni numaralara geçer. Bölge finalleri 18, 36, 60, 83; bekçinin notları 6, 12, … 83. Kâşif başarımı 18 / 60 / 107 (eskiden 6 / 24 / 48; kazanılmış kademe kalır). Harita, liste, ana ekran ve Profil yeni sırayla. Hikâye ekranındaki deneme grupları kalktı.
- **Açılış, giriş, tanıtım ve sonuç kartları (v0.91, İstişare 5 Aşama 4):** Açılışta Funday logosu kalır, yükleme çubuğu burgulu ip, ucunda kanca. İlk girişteki ad ekranı kuyu duvarında, iki çiviye asılı pano (krem tabela, krem ad kutusu, kor "Misafir olarak oyna", Google ve Apple krem düğmeler; ikisi hâlâ "yakında"). Tanıtımda "Hoook" iki iple ekranın tepesinden inen, hafifçe sallanan tahta tabela; üç "o" kuyunun bakır halkaları, sonuncusunda ipte küçük kor; alt yazı ve "Başlamak için dokun" çıkartma dilinde. Sonuç kartları (bölüm, Günlük, Haftalık, devam teklifi) kancadan asılı sayfa: krem tabela başlık, renkli madalya çıkartmaları (ateşböceği sarı, Kusursuz mavi, Akış kor), büyük sarı ödül sayısı; kartlar oyun içi göstergelerin üstünde. Hikâye kartı bantlı krem not (oyunda göstergelerin altında), kısa bildirim koyu çıkartma. Bütün ekranlar 360×640, 375×667, 390×844, 430×932'de tarandı (bölüm kartlarındaki nokta sırası artık kırılıyor, ana ekrandaki Günlük etiketi sığıyor).
- **Pencereler, tam ekran oyun ve halka ustalığı (v0.90, İstişare 5 Aşama 3 kalan + Muhammed'in istekleri, Törehan onayı 25/11):** Günlük giriş, Denemeler bitti, Ödüllü video ve duraklatma yukarıdan iki iple inen pano oldu (hafifçe sallanır, kapanınca yukarı çekilir); günlük giriş baştan çizildi: 7 gün ipe asılı etiketler, bugünkü sarı ve sallanır, alınanlarda yeşil damga, 7. gün hediye. Duraklatma sadeleşti: üç ana düğme (Devam et, Baştan başla, Ana menü), altında küçük "Bölümü atla"; müzik, efekt ve titreşim köşedeki dişliyle açılan Ayarlar panosunda (oyundan çıkmadan). Oyun alanı tam ekran: üstteki şerit ve alttaki yazı kalktı; bölüm adı, göstergeler ve duraklat düğmesi oyunun içinde saydam çıkartmalar, ipucu altta küçük saydam balon (ilk atışta kaybolur, dokunuşu engellemez). Görevler, İstatistikler, Ayarlar (gruplar: Ses ve titreşim, Oyun, Oyuncu, Nasıl oynanır, Diğer), Bölüm listesi ve oyun içi kartlar (sonuç, tanıtım) Askıda Menü dilinde. Yazı simgeleri (★ ☆ ✓ ▶ ⏱ 🔒) yerine elle çizilmiş SVG ikonlar (`js/ikon.js`). Hikâye haritası tek duvar: bölge dokuları kalktı, simetrik tuğla deseni sürer, rengi yukarı doğru yavaşça değişir; sıradaki bölümün üstü giderek kararır, yukarıdaki bölümler zor seçilir. **Halka ustalığı:** özel halkayı işine yarayacak biçimde kullanmak (hız halkasından bırakış, çark itişi, yay, kordan akışla ayrılma, akıntıda süzülme) TAM bırakış gibi ustalık payına +0,05 katar (ortak tavan +0,50); menzile giren özel halkanın çevresinde kendi renginde bir hale nefes alır; ilk seferde kısa açıklama. Fizik, nişan ve hızlar aynı. Günlük Kuyu'da 26/11, Haftalık'ta 30/11 haftasından itibaren sayılır (oynanmış puanlar aynı ölçüyle kalır).
- **Sıralama, Profil ve simetrik duvar (v0.89, İstişare 5 Aşama 3):** Yarışma sekmesi skor tablosu oldu ("Sıralama"; Günlük ve Haftalık Kuyu ana ekranda kaldı, sekmedeki kartları ve açılır tablo penceresi kalktı). Haftalık | Günlük seçimi; Haftalık'ta lig tabelası (ligin, sonraki lige kalan puan, pazartesi gelen lig ödülü), Günlük'te bugünkü en iyin, yıldızların ve kalan deneme. İlk üç oyuncu tahta rayına iple asılı sallanan etiketler (altın, gümüş, bronz), 4–50 halka numaralı şeritler; senin satırın altta hep görünür, dokununca listede yerine kayar, puanın yoksa koşuyu başlatır. Durumlar: yükleniyor (ipte sallanan kanca), boş ("İlk sen ol!" + Oyna), hata (kopmuş ip + Yeniden dene), kapalı. Ana ekrandaki "Sıralama" etiketi ve sonuç kartındaki "Tam tablo ›" bu sekmeyi açar. Profil oyuncu kartı oldu: iki iple asılı kimlik panosu (kuşandığın görünüşle canlı Çıra, ad, kalemle ad değiştirme, lig ve seri rozeti), üç büyük çıkartma sayı, kuyunun ışığı, rekorlar, rekor duvarı; "Çıra'nın yolu" (bekçinin notları sayısıyla) ve eski Sonsuz Kuyu rekorları açılır kapanır kartta. Bütün sayfa ekranlarında (Market, Koleksiyon, Sıralama, Profil, Görevler, İstatistikler, Ayarlar, Hikâye listesi) aynı kuyu duvarı: tek renk, aynı boy tuğlalar, ekranın ortasına hizalı ayna simetrik desen; başlık kirişe asılı tabela. Hikâye haritası ve ana ekran sahnesi değişmedi.
- **Kısa bölümler, bütün bölgeler (v0.88, İstişare 6 Yol A5.1, deneme):** Taş Kuyu denemesinin (v0.85) yanına Maden, Kristal Mağara ve Eski Kule: 18 uzun bölüm → 65 kısa bölüm (kısa numara 19–83, oyunda 119–183, kayıt `save.kisaBest`). Hikâye ekranında bölge bölge dört deneme grubu ("Yeni Maden · deneme" …); asıl Hikâye, harita ve ilerleme değişmez. Her bölüm bugünkü bir bölmeden (`js/bolumler.js` → `KISA`, `kaynak`), fener yok. Su: yeni şey öğreten bölüm susuz, diğerleri ilk tutunuşta uzun bölümün hızıyla yükselir (19 "Yükselen Su" yavaş suyla öğretir); Kristal 45–60 ve Kule izleyen su (22 / 18 m, Fırtına 15 m). Her bölümde en az bir ateşböceği; bölge toplamları %10 içinde. Kor, çark ve akıntı öğret → pekiştir → birleştir → sürpriz sırasıyla yayılır (51 ve 56 birer çark, 71 bir akıntı fazla). Notlar eski uzun bölümün son kısa bölümünde, bölge finalleri 36, 60 ve 83. Tablo `docs/kisa-bolumler-plan.md` §9.
- **Hikâye haritası (v0.87, İstişare 6 Yol A4):** Ayrı ekran (`#ekHarita`): kuyu duvarı aşağıdan yukarı kayar, 1. bölüm dipte, açılınca sıradaki halkaya gelir. Bölgeler doku ve renkle ayrılır (Taş Kuyu taş, Maden ahşap kiriş ve kor damar, Kristal Mağara kristal, Eski Kule tuğla ve gün ışığı; ikinci yolculuk 25–48 aynı bölgelerin gece hâli, "İkinci yolculuk" tabelasıyla). Her bölgenin dibinde kirişe asılı tabela (ad, numaralar, yıldız toplamı). Halkalar bölümler: geçilmiş kor turuncusu ve 0–3★, sıradaki sarı ve parlıyor, bekleyen soluk taş; bölge sonları büyük ve güneşli, not bölümlerinde kâğıt işareti. Kilit yok. Halkaya dokununca alttan bölüm sayfası (ad, yıldızlar, madalyalar, en iyi süre, ipucu, OYNA); boşluk, Vazgeç, aşağı çekme ve Android geri kapatır. Çıra seçili karakter ve takılarla halkanın altında iple asılı; bölüm geçildikten sonra harita açılınca ip atıp bir üst halkaya atlar ve savrulur (`save.haritaSon`, yalnız görünüş; hareket azaltılınca doğrudan belirir). Ana ekrandaki "harita ›" çipi ve sonuç kartındaki "Bölümler" haritayı açar (kısa deneme bölümlerinden listeye döner); üstteki "Liste" bugünkü bölüm listesini açar. Taslak `docs/istisare-6/harita-taslak.html`.
- **Yıldızlar (v0.86, İstişare 6 Yol A3):** Hikâye bölümlerinde (48 uzun ve 18 kısa) 0–3★: 1★ geçiş, 2★ en az bir madalya, 3★ üç madalya (Ateşböceği, Kusursuz, Akış). Kayıttaki en iyi madalyalardan hesaplanır (`game.js` → `yildiz`); madalyalar farklı koşularda kazanılabilir, yıldız düşmez, yeni kayıt alanı ve taşıma yok. Yıldızın ödülü yok, ekonomi aynı. Sonuç kartında "Gün ışığı!" başlığının yanında; madalyalarla birlikte sırayla yanar (salınım), yeni yıldız gelince "YENİ", altında bir sonraki yıldız için ipucu ("3★ için Akış kaldı"). Bölüm kartlarında ✓/★ yerine üç küçük yıldız, grup başlıklarında ve özette toplam (ör. 7/18★). Günlük ve Haftalık'ta yok.
- **Kısa bölümler denemesi (v0.85, İstişare 6 Yol A2):** Hikâye ekranının başında "Yeni Taş Kuyu · deneme": Taş Kuyu'nun 6 uzun bölümü 18 kısa bölüme bölündü (`js/bolumler.js` → `KISA`, `gen.createKisa`). Her kısa bölüm bugünkü bir bölmeden doğar ve tek bir şey öğretir ya da sınar (öğret → pekiştir → birleştir); fener yok, düşen bölümün başından başlar; her bölümde en az bir ateşböceği (toplam 31, eski 29). Notlar 6, 12 ve 18'de, Taş Kuyu finali 18'de. Oyunda 101–118 numarasıyla, ayrı kayıtta (`save.kisaBest`); bugünkü 48 bölüm, sıradaki bölüm, ödül toplamları, Günlük ve Haftalık değişmez (üretici çıktısı birebir aynı). Süre modelde öğret 12–16 sn, diğerleri 16–21 sn (insan için ~20–40 sn). Kurallar `docs/kisa-bolumler-plan.md`.
- **Askıda Menü: Market ve Koleksiyon (v0.84, İstişare 5 Aşama 2):** Zemin koyu taş kuyu duvarı (yalnız CSS); başlık bütün üstü kaplayan tahta kiriş, sayfa adı kirişe iki iple asılı krem tabela, bakiye ve koleksiyon sayacı kirişte. Market: haftanın ürünü iki iple asılı, yavaşça sallanan tabela; vitrin ve ızgara kartları çiviye asılı, delikli, hafif eğik çıkartmalar (nadirliğe göre düz renk, gradyan yok); düz fiyat etiketleri; bilgi yazısı bantlı not kâğıdında. Koleksiyon: önizleme duvara asılı pano, ad ve GİY alttaki şeritte (ad karakterin üstüne binmiyor); ızgara 3 sütun. Kategori düğmeleri çıkartma, seçili olan kalkar ve eğilir. Ürün penceresi alttan açılan, kancadan asılı sayfa (arka bulanıklığı yok): Vazgeç, boşluğa dokunma, Android geri ve aşağı çekme (90 px) ile kapanır. Basınca gölge kapanır ve kart 4 px iner; dokununca savrulur; satın alma ve giymede kart savrulur, ateşböceği parçacıkları yükselir. Hareket azaltma açıksa hepsi durur. Fiyat, ürün ve kurallar aynı.
- **Asılı başlangıç ve dokun-başla (v0.83, Törehan 24/11):** Hikâye bölümleri kuyunun ortasından bir kesit: Çıra başlangıcın 50 birim üstündeki geçici bir çengelde asılı başlar; başka bir yere tutununca çengel düşüp kaybolur (ilk atıştan sonra bölüm eskisiyle aynı; üretici rastgele sayı çekmez, tohumlar aynı). Sonsuz modlar (Günlük, Haftalık) eskisi gibi dipten, zeminden başlar: su hep dipten yükselir; böylece iki mod ilk bakışta ayrılır. Ana ekran: Çıra kirişin altında, yan etiketlerin arasında asılı; OYNA kirişten değil kuyunun ortasındaki bir duvar halkasından sarkar (başparmağa yakın), altında bölüm çipi ve "Başlamak için dokun". Düğme olmayan her yere dokunmak OYNA ile aynıdır (kiriş ve üst şerit hariç).
- **Askıda Menü (v0.82, İstişare 5 Aşama 1):** Ana ekranın tepesinde tahta kiriş; profil, ateşböceği ve ayar kirişin üstünde. Kirişe ip ve çengelle asılı çıkartma etiketler: solda Günlük (altına zincirli Görevler), ortada uzun ipte büyük OYNA (içinde bölüm no ve adı; altına zincirli krem bölüm çipi: bölge, ilerleme, hedefler, harita), sağda Haftalık (altına zincirli Sıralama; sunucu kapalıyken ipiyle birlikte gizli). Etiketler ipinde yavaşça sallanır, basınca sert gölge kapanıp iner ve ipinde savrulur; sekmeye dönünce iple yukarıdan iner (hareket azaltma açıksa hepsi durur). Çıra etiketlerle alt çubuk arasında sallanır. Tasarım dili: düz renk, 3 px koyu çizgi, bulanık değil kaymış sert gölge, başlık ve düğmelerde Lilita One. Alt sekme çubuğu kaldı: koyu zemin, her sekme bir çıkartma; seçili sekme kalkar, eğilir ve kendi rengini alır (Market pembe, Koleksiyon mavi, OYNA kor, Yarışma sarı, Profil yeşil). Diğer ekranlar sonraki aşamalarda bu dile geçecek (`docs/istisare-5-ui.md`).
- **Platform standartları (v0.80):** Bütün dokunma alanları en az 44 px (iOS 44 pt / Android 48 dp ilkesine yakın; ayar anahtarlarında görünüş aynı, görünmez dokunma payı genişledi). Android geri tuşu ve geri hareketi: açık pencere kapanır → oyunda duraklatılır (duraklatmada oyuna döner; sonuç kartında ana menüye) → diğer ekranlardan OYNA'ya dönülür → OYNA'da "Çıkmak için tekrar geri", 2 sn içinde ikinci geri çıkar. 360×640, 375×667, 390×844 ve 430×932'de bütün ana ekranlar tarandı (taşma, kesik yazı, çakışma yok); küçük ekranda Çıra'nın bölüm çipine değmesi düzeltildi.
- **Yerel uygulama hissi (v0.78):** Arayüz UI görseli gelene kadar görselden bağımsız düzeltmeler (Törehan 24/11: "web uygulaması gibi" geri bildirimi). Metin seçme, uzun basma menüsü, resim sürükleme, iki parmakla ve çift dokunuşla yakınlaştırma kapalı (yazı alanları hariç; büyük yazı ayarı erişilebilirlik için duruyor). Sayfalarda başlık ve bakiye üstte sabit, içerik altında kayar; kaydırma çubuğu görünmez. Her düğmeye basınca kısa ses ve hafif titreşim (OYNA, Al, GİY, yan kartlarda daha dolgun; efekt sesi ve titreşim ayarlarına uyar). Ekran geçişleri: alt sekmeler arasında yöne göre kayma, diğer ekranlar hafif yukarı kayarak belirir (hareket azaltma açıksa yok). v0.79: yakınlaşma (büyüme) hissi kaldırıldı (Törehan 24/11): pencereler, giriş kartı, tanıtım başlığı ve logo büyümeden solarak ve kayarak gelir; OYNA nabzı büyüme yerine ışıma, rozetler yanıp söner, madalyalar yukarı sekerek yanar, basınca kartlar küçülmez aşağı iner.
- **Market (v0.77, İstişare 4 Aşama 3):** Üç bölüm: **haftanın ürünü** (Efsane ürünler ve Destansı karakter/takılar sabit karışık sırayla, pazartesi döner; Efsane ürünler yalnız haftanın ürünü oldukları hafta satılır), **günlük vitrin** (herkes için aynı 4 ürün: bir karakter, bir takı, iki ürün daha; dünün ürünleri ve haftanın ürünü tekrar etmez; biri video izlenirse o gün %50 indirimli, video yalnız oyuncu seçerse) ve **kategoriler** (9 yuva, nadirliğe ve fiyata göre). Ürüne dokununca ürün kartı: büyük önizleme (kendi karakterin ve takılarınla), nadirlik, açıklama, Al ya da Giy. Market sekmesinde günün vitrini görülmediyse rozet. Fiyat dengesi: Nadir karakter 240–280, Destansı 520–600, Efsane 1200; takılar 70–650. Ortalama oyuncu bütün Market'i ~12 haftada bitirir (Törehan 24/11: katalog büyüdü, ~12 hafta kalsın). Rastgele kutu yok; güçlendirme satılmaz.
- **Karakterler, takılar ve Koleksiyon (v0.76, İstişare 4 Aşama 2):** 9 karakter, hepsi aynı boyut ve fizik, yalnız görünüş; tek büyük göz hepsinde ortak. Başlangıç: Çıra · Nadir: Kibrit, Mum, Kömür · Destansı: Ateş böceği, Fener ruhu, Volkan taşı · Efsane: Yıldız kayması · Etkinlik: Anka yavrusu (Sezon 1 ödülü, Market'te satılmaz). Yuvalar: Karakter, Renk (eski gövde renkleri; her karaktere uygulanan boya, "Özgün" her karakterin kendi rengi), Baş (bere, madenci kaskı, silindir, taç), Yüz (güneş gözlüğü, bıyık, monokl, kahraman maskesi), Sırt (atkılar + pelerin ve kanat), Kanca, İp, Uçuş izi, Alev. Her eşyanın nadirliği var (Sıradan · Nadir · Destansı · Efsane; verilmediyse fiyattan, ışık seviyesinden ya da ligden). Çizim `js/karakter.js` (katmanlar: arka, gövde, üst); oyunda, ana ekran sahnesinde, Market'te ve Koleksiyon'da aynı. Koleksiyon ekranı: büyük önizleme (halkada sallanan kahraman), nadirlik renkli ızgara, kilitliler gri; sende olanı GİY, olmayanın nasıl açıldığı (Market fiyatı, ışık seviyesi, lig, etkinlik). Eski kayıtlar korunur: sahip olunanlar ve kuşanılanlar aynı, yeni yuvaların varsayılanı (Çıra, takı yok) kendiliğinden gelir.
- **Arayüz, Aşama 1 (v0.75, İstişare 4):** Yeni tasarım dili `css/arayuz.css` (parlak çizgi film: kalın kontur, bombeli düğmeler, doygun renkler, mor sayfa zemini). Ana ekran hybrid-casual: üstte profil, ateşböceği (+ Market'i açar) ve ayar çarkı; solda Günlük ve Haftalık, sağda Görevler ve Sıralama yan kartları (deneme hakkı ve hazır ödül için kırmızı rozet); ortada sahnede büyük Çıra; altta bölüm çipi (dokununca Hikâye haritası) ve dev OYNA. Alt gezinme 5 sekme: Market · Koleksiyon · OYNA (ortada, yükseltilmiş) · Yarışma · Profil. Market ve Koleksiyon şimdilik Dolap'ı iki kipte açar (sende olmayanlar / sende olanlar). Yeni Yarışma ekranı: Günlük ve Haftalık kartları, skor tablosu. Ayarlar üst çarktan, Görevler yan karttan, Hikâye bölüm çipinden.
- **Skor tablosu ekranı (v0.74):** Ana menüde "Skor tablosu ›" (yalnız sunucu açıkken) ve Günlük/Haftalık sonuç kartında "Tam tablo ›". Haftalık ve Günlük sekmeleri; ilk 50 oyuncu (sıra, ad, metre, puan; ilk üç renkli), oyuncu sayısı ve bitişe kalan süre. Senin satırın vurgulu; 50'nin dışındaysan altta ayrıca. Sunucu listede kimlik döndürmediği için senin satırın son gönderimindeki ad ve puanla bulunur (güncel sıra); son gönderim cihazda saklanır (`kuyu.online.sen`, en son 6 tahta). Boş, yükleniyor ve bağlantı yok durumları; Yenile. Sunucu değişmedi.
- **Akıntı sütunu (v0.71, İstişare 3 Aşama C, 3. mekanik):** Kuyuda yukarı esen mavi bir hava sütunu (80 birim geniş, ~20 m uzun). Yalnız akış sürerken (x2 ve üstü) çalışır: ipsiz ve kancasız içinden geçen Çıra yerçekimini yenip en çok 600 birim/sn ile yükselir, yana hızı söner ve ortaya çekilir; içindeyken havada kalma süresi saymaz (akış kopmaz). Kanca atınca ya da akış yokken etkisi yok, sütun sönük. Kestirmedir: atılmadan iki halka geçilebilir (21. bölümde sütunu kullanan oyuncu ~35 m süzülür, 4 atış az). Hikâye'de 21. bölümün ilk bölmesi öğretir (duvar yazıları, tanıtım kartı); 22, 23, 24'te birer (ikinci yolculukta da). Üretici sütunu bir halkanın 60 birim altından iki düğüm yukarısına koyar, çarklardan uzak. Günlük/Haftalık'ta kor ve çark ile aynı tarihlerden, her 13 düğümde en çok bir. Yay fırlatmasının tepe süzülmesi akıntıda da korunur.
- **Döner çark (v0.70, İstişare 3 Aşama C, 2. mekanik):** Ana yoldaki bir halka, yerinde yavaşça dönen üç halkalı bir çarka döner (yarıçap 50 birim, bir tur 4,5 sn; yönü çarkın yerinden). Yükselen halkaya tutunursan seni yukarı taşır; halka yükselirken bırakırsan çark seni fırlatır (en çok +300 itiş, halkanın yükselme payıyla orantılı; yükselen halka turkuaz parlar). Asılı olduğun çarkın diğer halkalarına kanca takılmaz, nişan onları saymaz. Hikâye'de 16. bölümün ikinci bölmesi öğretir (üç çark, duvar yazıları, tanıtım kartı); 18, 20, 22, 24'te birer tane (ikinci yolculukta da). Üretici çarkı, sıradaki halkaya çarkın tepesinden ulaşılan, çevresi boş bir ana yol halkasına koyar. Günlük/Haftalık'ta kor halka ile aynı tarihlerden (24/11 ve 30/11 haftası), her 11 ana halkada en çok bir.
- **Kor halka (v0.69, İstişare 3 Aşama C, 1. mekanik):** Kızıl, titreyen halka. Tutunabilirsin ama 1,5 sn sonra söner ve ipi bırakır; çevresindeki yay kalan süreyi gösterir (sona doğru kızarır ve yanıp söner). Sönen halka 1 sn kül rengidir: kanca tutmaz, nişan onu saymaz; sonra yeniden kızarır. Hikâye'de 7. bölümün ikinci bölmesi öğretir (duvar yazıları ve tanıtım kartı), sonra 8–12, 18, 19, 21, 23, 24'te karışık çıkar (ikinci yolculukta da). Üretici kor halkayı ana yolda, sonrası sarkaç ya da yay olmayan halkaya koyar; art arda koymaz. Günlük Kuyu'da 24/11/2026'dan, Haftalık'ta 30/11/2026 haftasından itibaren çıkar (her 7 ana halkada bir); eski günlerin ve haftaların kuyuları aynı kalır (kor halka rastgele sayı çekmez). Test: `node tools/korla.js <araç>` kor açık Sonsuz testleri; `hikaye-denge.js` "yavaş" modeli yayı görüp sönmeden 0,45 sn önce davranır.
- **Tatmin anları (v0.68, İstişare 3 Aşama B):** Yalnız görüntü ve ses. Kovaya varışta gün ışığı patlaması; toplanan ateşböcekleri (en az 3 ışık) Çıra'dan kovaya akar, her biri bir nota çalar; sonuç kartında kazanılan madalyalar tek tek yanar ve birer nota çalar. Fener yanınca ışık halkası fenerden dışa genişler ve iki duvar boyunca yukarı-aşağı akar, üç notalı tını. Akış x10/x20/x30'da kısa unvan (Isındın! / Yanıyorsun! / KOR!), ekran kenarları ısınır (akış sürdükçe kalır), Çıra'nın ışığı büyür. Düşüşte kor yumuşakça söner (suda buhar, daha yumuşak ses ve sarsıntı); fenerden dönüşte kor kıvılcımdan yeniden büyür.
- **His (v0.67, İstişare 3 Aşama A):** Kontrol ve fizik aynı; yalnız görüntü, ses ve titreşim. Tutununca halka parlar ve titrer, Çıra ipe doğru esneyip yaylanır. TAM'da kısa donma (65–85 ms, motor aynı sabit adımlarla ilerler; yalnız gerçek zaman bekler), kameranın hafif nefesi (v0.81: duvar ve arka plan sabit, yalnız oyun katmanı Çıra'nın çevresinde %1,8 yaklaşıp hafifçe geri açılarak yerine oturur; 0,34 sn), parlak akor ve çift tık titreşim. Akış x10/x20/x30'da kısa ağır çekim (0,6 sn, en yavaş 0,6 kat; hareket azaltma açıksa yok). Akışta her tutunma pentatonik dizide bir nota yükselir; akış kopunca aşağı kayan ses; müzik akış uzadıkça katman ekler (x6'da vuruşlu zemin, x11'de çan). Titreşim desenleri: tutunma kısa tık, kutu biraz uzun, TAM çift tık, alev basamağa göre uzun, suya düşüş dalgalı, düşüş tek uzun. Görsel ipuçları: ip kısalırken halkaya doğru daralan altın çember, TAM penceresinde halka parlar; asılıyken gidilecek yukarı hedeften sonraki halka kesik çizgiyle soluk görünür; akış çipinde bir sonraki alev basamağına kalan TAM noktaları.
- **Haftanın hedefi (v0.66):** Haftalık Kuyu'da her hafta bir hedef puan (1200–2000, haftanın tarihinden). 1 yıldız hedef, 2 yıldız 1,5 kat, 3 yıldız 2 kat; her yıldız haftada bir kez +10 / +10 / +20 ateşböceği (`haftaHedef`, `haftaYildizKaydet`). Haftalık kartında ve sonuç kartında yıldızlar; rekor duvarındaki hafta satırında da.
- **Seri ödülü:** Art arda günlerde Günlük Kuyu: 3. günde 20, 7. günde 50, 14. günde 100, 30. günde 200 ateşböceği. Bir günlük donma hakkı: bir gün kaçırılınca seri sürer (başta 1, her 7 günde yeniden dolar).
- **Lig:** Ödüller büyüdü (Bronz 25, Gümüş 50, Altın 80, Elmas 120, Fener 180; hafta bitince). Altın, Elmas ve Fener ligine ulaşınca birer satılmayan görünüm açılır (Altın lig atkısı, Elmas iz, Fener alevi).
- **Rekor duvarı (Profil):** Son 28 günün Günlük Kuyu yıldızları (takvim) ve son 8 haftanın ligi ile en iyi puanı (`save.gecmis`).
- **Devam hakkı kalktı:** Yarışmada herkes eşit.
- Ekonomi (`node tools/ekonomi-olcum.js`, yarışma koşusu en çok 200 sn sayılır): ortalama oyuncu günde ~157 ateşböceği (v0.63: ~120; haftanın hedefi günde ~6 ekler).

## Devam hakkı (v0.49, İstişare 2; v0.64'te kalktı)
Yalnız Sonsuz Kuyu'da (Günlük Kuyu'da yok, herkes için eşit). Su yakalayınca ortada 5 saniyelik bir teklif çıkar: geri sayım halkası, **▶ Video izle** (yalnız ilk devamda, oyuncu seçerse), **ateşböceği ile devam** ve **Geç**. Bir koşuda en çok 3 devam; bedel 25 → 50 → 100 ateşböceği (`ekonomi.js` → `DEVAM_BEDEL`, `devamOde`). Bakiye yetmezse düğmede kaç eksik olduğu yazar. Süre dolarsa ya da menü düğmesine basılırsa "Geç" sayılır, koşu kaydedilir. Devam edince Çıra en yüksek güvenli halkaya (yay ve geçit değil) asılı döner, su güvenli mesafeye çekilir, akış sıfırlanır (`engine.js` → `dirilt`). Sonuç kartında devam sayısı görünür. Web sürümünde video 3 sn'lik yer tutucu; Unity'de ödüllü reklam bağlanacak.

## Bölge suyu: Hikâye'de zorluk eğrisi (v0.52; v0.62'de yerini 24 bölümün su kuralları aldı)
Ölçüm (`node tools/denge.js`): v0.51'de her bölüm, dört dokunuştan birinde hata yapan oyuncuyla bile ilk denemede geçiliyordu ve sıralı sol-sağ basan 74/76 bölümü geçiyordu. Bölümlerde zorluk eğrisi yoktu.

Artık Hikâye, Sonsuz Kuyu'nun kurallarını bölge bölge öğretir (`js/gen.js` → `bolumSuyu`):

| Bölge | Bölümler | Kural | %10 hata yapan oyuncu ilk denemede |
|---|---|---|---|
| Taş Kuyu | 1–16 | Eskisi gibi: bağışlayıcı, yanlış taraf ipi bırakmaz | %100 |
| Maden | 17–36 | Su 26 m altında izler, yanlış taraf ipi bırakır | %93–100 |
| Kristal Mağara | 37–56 | 22 m | %88–92 |
| Eski Kule | 57–76 | 18 m | %73–80 |
| İkinci yolculuk | 77+ | 15 m, sonra dört bölgede bir 1 m (en az 12 m) | – |

- Yanmak yine zamandan değil yanlış karardan gelir: su yalnız düşüşü yakalar, asılı bekleyene sürünmez.
- Hatasız oynayan her bölümü geçer (bot 74/74); sıralı sol-sağ spam 74 → 37/76; tek tarafa basan 0/74.
- Halkaların yeri ve rastgele sayı sırası aynı: eski kayıtlar, par ve akış hedefleri geçerli. 17+ bölümlerdeki zamanlı "yükselen su" kalktı (yerine izleyen su).
- 17. bölümde bir kez "Su artık seni izliyor" kartı çıkar.

## Takip eden su (v0.48, İstişare 2)
Sonsuz Kuyu'da yanmak zamandan değil yanlış karardan gelir. Su artık zamanla yükselmez:
- Tutunduğun en yüksek noktanın **30 m** altında bekler; tırmandıkça bu mesafe 1500 m'de **18 m**'ye daralır (`suTakip` → `bas`, `son`, `daralma`). Yalnız düşersen yakalar.
- Tutunma noktası halkanın asılma yeridir (sarkacın tepesi sayılmaz). Su hedefine uzaklığıyla orantılı hızla yetişir; hızlı tırmanışta geride kalmaz (v0.50 düzeltmesi: önceden 200–300 m geride kalıyor, düşüş 15 sn sürüyordu).
- **4 sn** (1500 m'de 2 sn) yükselmezsen (asılı bekleme ya da bir yerde dönüp durma) su sürünür (7,5 m/sn; asılı bekleyen ~7 sn'de yakalanır); ekranda "su yükseliyor" çıkar.
- El kayması yok (asılı kalınca ani düşüş olmaz); kurtarma kancası yok (düşüş gerçek).
- Asılıyken yanlış tarafa (× gösteren yana) basmak ipi bırakır; bırakılan halka hemen yeniden yakalanabilir. Boş atıştan sonra kanca 0,4 sn kilitli (sürekli yanlış basan düşüşleri biriktirir).
- Su ekranın altındaysa alt kenarda yakınlığa göre güçlenen mavi parıltı görünür.
- Bölümlerde su eskisi gibi (zamanla yükselir), kurtarma kancası ve boş atışta ip kalır (öğretici).

Ölçüm (`node tools/hata.js`, 6 dk, v0.50): hatasız temkinli ve akış oyuncusu hiç yanmaz (temkinli ~4,8 km, akış ~15 km); %5 hata çoğunlukla affedilir (2/6 ve 3/6 yanar); %10 hata ~2 dk'da, %20 hata ~45 sn'de yakar. Sıralı sol-sağ spam ~1 dk'da ~1,4 km'de yanar (önce 6 dk'da 7,5 km), rastgele basan ~30 sn'de; düşünen 10 dk'da ~16 km. Günlük kazanç aynı (~96). Eski `tools/tempo.js` zamanlı su içindir.

## Görsellik ve yeni oynanış (v0.47)
- **Çıra artık bir kor:** içi parlak, kenarı isli kabuk; ışıyan çatlaklar, nabız gibi atan sıcak noktalar, tepede titreyen alev ucu, çevresinde hale ve ara ara yükselen kıvılcımlar. Dolap'taki gövde rengi korun tonunu verir. Oyun, menü, Dolap ve bölge finalleri aynı çizimi kullanır (`game.js` → `korCiz`).
- **Paneller ve açılır pencereler:** hepsi aynı aileden; koyu taş zemin, üst kenarda ince kor çizgisi, sıcak iç parıltı, yumuşak giriş, arkası bulanık. Ana düğmeler kor gradyanlı ve basılınca çöker. Hareket azaltma açıksa animasyon yok.
- **Hayalet ve rekor (dikkat dağıtmasın):** hayalet koşunun ilk 3 saniyesinde görünüp söner; sonra yalnızca sana dikeyde yakınken soluk belirir; ekran kenarı işareti kalktı. Bölümde geçince bir kez "hayaletini geçtin". Sonsuz/Günlük'te rekor yüksekliğine 25 m kala ince kesikli bir rekor çizgisi belirir; geçince bir kez "YENİ REKOR!". Ayarlar → Hayalet ve rekor ile kapanır.
- **Ateşböceği zinciri (Sonsuz/Günlük):** ~her 150 m'de art arda üç adımın kanca hattında sıralı, numaralı üç altın ateşböceği. Tek tek alınanlar sayılmaz (herkes ip sarılırken geçer); üçü akış kopmadan alınırsa "ZİNCİR!" ve +3 ateşböceği. Ölçüm: akış oyuncusu 6 koşuda 7, ortalama 3, spam 1 zincir; günlük kazanç değişmedi (~102).
- **TAM kova (bölümler):** kovaya akış sürerken ve son bırakış TAM iken tutunmak "TAM KOVA!" ve ödüle +50. Ölçüm (40 bölüm): akış oyuncusu 26, spam 7, ortalama 0.

## Nişan kuralı (v0.45)
Temel kural: **yukarısı belirli şartlarda önceliklidir; şartlar sağlanmazsa aşağıdaki seçilir.** Kademeler: bu taraftaki dik yukarı hedef → yandaki sığ hedef (v0.17) → aşağıdaki. Bütün yeni mekanikler bu kurala uymalı; `tools/nisan.js` her değişiklikten sonra "kurala aykırı aşağı atış" sayar (0 olmalı).

v0.42'deki itişler ve v0.44'teki fırlatma yolu uçuşları uzattı; havadayken basınca yukarı hedef menzilin hemen ötesinde kaldığında nişan aşağıdaki halkayı seçiyordu (havada basan oyuncuda atışların %14–20'si aşağı, 60 bölümün 10'u kalıyordu). Şartlar:
- **Bekleme:** yükselirken bu taraftaki yukarı hedef, bekleme süresinde (`BEKLE_SN` 0,35 sn; ya da tepe noktasında) varılacak yerden menzile girecekse kanca bekler ve girince ona atılır; işaret o hedefi soluk gösterir. Girmeyecekse ya da düşmeye başlarsan aşağıdakine atılır. Yan halka geçerli seçim olduğundan onun yerine beklenmez.
- **Hattı kesen halka:** yukarıdaki hedefin hattını başka bir halka/ahşap kesiyorsa ve o da bu tarafta dik yukarıdaysa o alınır.
- **Değdiğin halka engel değil:** Çıra'nın içinden geçtiği halka kancayı ve nişanı engellemez.

Sonuç: havada basan oyuncuda aşağı atış %0,4–0,6, bölümler 60/60; nişan testinde kurala aykırı 0, bütün tarzlarda 80/80. Ortalama tempo aynı (1:17). Spam de aşağıya atılmadığı için Sonsuz'da ~1,1'den ~2,2 km'ye çıktı (düşünen 16 km).

**Geç basma payı (v0.57, "geriye kanca" geri bildirimi):** İpi bırakıp havadayken tepe noktasını geçince yukarıdaki halka menzilden (300) birkaç birim taşıyordu ve kanca az önce bırakılan halkaya ya da altına (geriye) gidiyordu. Artık havada, bırakılan halkanın hâlâ üstündeyken ve düşüş henüz hızlanmamışken (`GEC_VY` 450 birim/sn, tepe noktasının ~0,3 sn ardı) bastığın taraftaki dik yukarı hedef menzilin `GEC_EK` (70) kadar ötesindeyse kanca ona uzanır (`engine.js` → `gecHedef`). Daha derine düştüysen eski davranış: yakındaki halka kurtarır (uzun ipin sarkacı suya indirmesin). Kanca hızı ve ip çekme hızı aynı.

**Giriş tamponu (v0.58):** Yanlış tarafa basınca kanca kilitlenir (boş kanca dönene kadar, Sonsuz'da ayrıca 0,4 sn). Önceden bu sürede basılan dokunuş yutuluyordu. Artık tarafı saklanır; kilit bitince parmak hâlâ basılıysa kanca o yana atılır (yukarı hedef birazdan menzile girecekse nişan beklemesi uygulanır). Parmak kalktıysa tampon silinir: hızlı tıklayan spam kazanmaz (`engine.js` → `tamponAt`, `kilitli`). Ölçüm (`hata.js`, 24 koşu): %5 hata yapan temkinli oyuncu 17/24 → 11/24 koşuda yanar, akış oyuncusu 17/24 → 10/24; %10 hatada yanma 2:20 → 3:07 ve 1:23 → 1:45. Sıralı spam 1,0 → 1,4 km (yine 1 dk içinde yanar), uzun basan spam aynı. Ortalama gün ~114 → ~125 ateşböceği.
Ölçüm `node tools/geri.js` (insan gibi bırakıştan 0,05–0,75 sn sonra basan oyuncu, 16 koşu): geriye kanca %5,8 → %4,1, boş atış %7,1 → %6,0. `hata.js` 24 koşu: akış oyuncusu %5 hatada 2:02 → 3:11, %10 hatada 1:06 → 1:23; temkinli aynı. Nişan kurala aykırı 0, tek taraf 0/74.

## Fırlatma yolu (v0.44)
**v0.46:** ateşböceği yalnız akışla alınır (zincir x2+ ya da pencere içinde erken bırakıp havadayken); akış yokken halka sönük görünür. Sonsuz Kuyu'da da var: her ~10 düğümde bir denenir, çevredeki halkalarla küçük bir motor sahnesinde doğrulanır (`gen.js` → `dalMini`); 8 tohumda 2 km'de ~11 ayrım. `tools/bot.js` Sonsuz'da 1500 m'ye kadar her ayrımı iki yönden denetler.

Üretilen bölümlerin çoğunda (8+, 73'ün 54'ü) gerçek bir yol ayrımı: karar noktasında ana halkanın karşı tarafında **turuncu oklu halka**. Ondan sonraki halka (bir **ateşböceği** halkası) asılıyken menzil dışında; ancak ip halkaya varmak üzereyken bırakıp fırlayınca uçarken menzile girer. Karar: güvenli ana yol mu, zamanlama isteyen ve ateşböceği veren yol mu. Akışı olmayan turuncu halkadan ana yola döner, sıkışmaz.

Üretici (`gen.js` → `dalBul`, `dalDogrula`) adayları motorla gerçek bölümde dener: asılıyken menzil dışı, akış penceresinde bırakınca ulaşılır; geçemeyen aday konmaz. Rastgele sayı kullanmaz, en son eklenir: mevcut halkalar değişmez. Yay ya da sarkaçtan sonra (oyuncu havada gelir), ana ve ateşböceği yollarının hatlarına 40 birimden yakın ve sarkaçlara 150 birimden yakın yerlere konmaz. Bekçinin notları bu ateşböceğine asılmaz. `tools/bot.js` her ayrımı iki yönden denetler (54/54).

Ölçüm: hız ödülü işe yaramadı (akışla ana yol zaten daha hızlı), ödül ateşböceği. Bilerek seçen akış oyuncusu 54 ayrımın 42'sinde ateşböceğini alıyor, sol-sağ spam 29–35'inde (spam ipi hep erken bırakıp fırladığı için bazen denk geliyor). Sonsuz Kuyu'da ayrım henüz yok.

## Karar ve zamanlama (v0.43)
Ölçüm (`node tools/spam.js`): v0.42'de hiç düşünmeden sırayla sol-sağ basmak bölümlerin 74/76'sını geçiyor, Sonsuz'da ~6 km çıkıyor, dokunuşların %98'i alevliydi. Üç neden: yanlış tarafa basmak bedavaydı, iki seçenek çoğu yerde eşitti, akış sabit bir ritimle kendiliğinden oluşuyordu. Düzeltmeler:
- **Boş atışın bedeli:** yanlış tarafa basmak akışı bitirir (alev söner) ve kanca geri dönene kadar (~0,2 sn) yeni atış yapılamaz. İp yine bırakılmaz.
- **Akış zamanlama ister:** ip halkaya 130 birimden (`AKIS_PENCERE`) uzaktayken bırakmak akış sayılmaz ("erken!"). Halkaya varmak üzereyken ya da vardıktan hemen sonra bırakmak sayılır.
- **Alev TAM ile dolar:** akış sayısı değil, akış içindeki TAM bırakışlar alevi yakar.

Sonuç: insan benzeri (ritmi oynayan) spam Sonsuz'da 1,1–7,8 km'den 1,0–2,4 km'ye, en iyi akış x121–943'ten x13–26'ya, alevli dokunuş ~%97'den %6–36'ya indi. Düşünerek oynayan aynı (16 km, 76/76 bölüm); ortalama ve iyi oyuncunun temposu aynı (1:17); her bölümde akış madalyası nişanla alınabiliyor. Seçeneklerin gerçekten farklı olması (yol ayrımları) sıradaki iş.

## Alevlenme ve TAM itişi (v0.42)
Bas-bırak'tan daha etkili hızlanma, ustalıkla gelir. Akış sürerken yapılan **TAM** bırakışlar alev sayacını doldurur: 2 TAM'da Çıra **alevlenir**, 4'te alev büyür, 7'de tam alev olur (v0.43; v0.42'de akış x5/x10/x15 idi). Alevliyken akış bırakışı ek yukarı itiş verir: +150 / +250 / +350 birim/sn (`ALEV_ESIK`, `ALEV_ITIS`). Akış bozulunca alev söner, sayaç sıfırlanır. **TAM** bırakış da +200 iter; art arda her 3. TAM'da +150 daha (`TAM_ITIS`, `TAM_SERI_ITIS`). Asılı kalıp bırakan itiş almaz. Kanca uçuşu ve ip sarma hızı (REEL 760) aynı kalır; hız halkası gibi yalnızca bırakış anında itiş.

Ölçüm (`tools/tempo.js`, `tools/oyuncu.js`): ortalama ve iyi oyuncunun yakalanma süresi aynı (1:17); akışla oynayan bot Sonsuz'da %13 daha yükseğe çıkıyor; bütün bölümler geçiliyor, tek tarafla geçiş yok.

## Tam zamanında bırakma (v0.37)
İp halkaya varmadan hemen önce (son ~0,09 sn, `TAM_PENCERE` 70 birim) bırakılırsa altın bir ışıltı, iki notalı tını ve "TAM!" yazısı gelir; Sonsuz Kuyu'da +10 puan (`TAM_PTS`). Bölüm ödülü değişmez, fizik aynıdır: yalnızca akışı öğreten bir geri bildirim. O tutunuşta ip en az 80 birim sarılmış olmalı (`TAM_SARIM`), yoksa yakın halkada kendiliğinden olurdu. Sonuç kartında kaç kez yapıldığı görünür.

## Hız ve ödül
- **En yüksek hız:** Raunt boyunca ipte değilken, yukarı ya da yana giderken ulaşılan en yüksek hız (m/sn). Kancanın çekme hızı ve düşüş sayılmaz. Bekleyerek oynayan yaklaşık 5–6 m/sn, ipi erken bırakıp zincirleyen 40–57 m/sn.
- **Çarpan** (v0.46): hız payı (10 m/sn'den sonra başlar, 57,5 m/sn'de en yüksek: x1,00 – x1,50, 0,05 adımlarla) + ustalık payı (her TAM bırakış +0,05, en çok +0,50). En çok x2,00; sonuç kartında döküm görünür.
- **Bölüm ödülü** = (100 + 25 × ateşböceği + 50 Kusursuz + 50 Akış) × hız çarpanı.
- **Bölüm sonu kartı** ekranın altından açılır: ödül sayarak gelir ve hesabı yazılır, üç madalya (bu oyunda ilk kez kazanılan "YENİ" etiketiyle), süre ve en yüksek hız (kırılan rekorlar "REKOR" etiketiyle), büyük "Bölüm N ›" düğmesi, Tekrar ve Bölümler. Sonsuz Kuyu sonucu da aynı yapıda.
- **Sonsuz Kuyu puanı** = (metre + akış bonusu + ateşböcekleri) × hız çarpanı.

## Hikâye: Çıra (v0.34)
Köyün fenerinden düşen küçük bir kor olan **Çıra**, kuyunun dibinden fenerine dönmeye çalışır. Su onu söndürebilecek tek şeydir; kancalı ip fenerin fitili, ateşböcekleri düşerken saçılan ışığıdır. Bütün metinler ve kurallar `docs/hikaye.md` içinde.
- **Sözsüz önsöz:** tanıtım sahnesinin başında kuyunun ağzında fener yanar, bir kıvılcım kopup kuyuya düşer, dipte Çıra gözünü açar; ardından kancayı atıp gün ışığına fırlar. Ayarlar → "Tanıtımı yeniden izle" ile tekrar izlenir.
- **Bölge kartları:** yeni bir bölgeye ilk girişte ekranın üstünde, oyunu durdurmayan kısa kart (bölge adı + bir cümle); dokununca ya da 5 sn sonra kapanır.
- **Çıra'nın yolu (Profil):** açılan bölgelerin hikâye sayfaları; açılmayanlar "N. bölümde açılır" diye kilitli. Taş Kuyu baştan açıktır.
- Bekçinin notları (v0.35, `js/notlar.js`): 12 kısa not, bölge başına 3. Her biri belli bir bölümün en üstteki ateşböceği halkasına asılı ("gizli yol" = ateşböceği yolu); halkayı alan notu bulur. Not hemen kaydedilir, metni bölüm sonunda (ya da su yetişirse yeniden başlarken) kartla gösterilir. Profil → Çıra'nın yolu'nda bulunanlar okunur, bulunmayanlar bölüm numarasıyla görünür. Motor ve bölüm düzeni değişmez; `tools/bot.js` her notun ateşböceği rotasıyla alındığını denetler.
- Bölge finalleri (v0.36): 16, 36, 56, 76. bölüm ilk kez geçilince sonuç kartından önce kısa, sözsüz bir sahne (ateşböcekleri yol gösterir, madende fenerler yanar, kristaller çınlar, kulede fener yeniden yanar). Dokununca geçer; bir kez oynar, metni Çıra'nın yolu'nda kalır. Kod: `game.js` → `drawFinal`.
- İkinci yolculuk (v0.41): 77. bölümden sonra her bölgeye ilk girişte kendi kartı (fener yandı, Çıra dağınık ateşböceklerini toplamaya geri iner); metinler Çıra'nın yolu'nda, bölüm listesinde "· ikinci yolculuk".
- Sonra: bekçinin adı.

## Müzik ve ses (v0.32)
- **Ortam müziği** dosyasız, Web Audio ile çalınırken üretilir (`js/muzik.js`). Katmanlar: yumuşak ses halısı (akor), alçak zemin notası, akış sürerken (x2 ve üstü) giderek açılan arpej, bölgeye özel renk.

| Sahne | Tema |
|---|---|
| Menüler | sakin, 60 vuruş, arpej yok |
| Taş Kuyu | La minör, yumuşak üçgen dalga |
| Maden | Re dorian, sıcak tını, ara ara su damlası |
| Kristal Mağara | Mi lidya, yankılı çan |
| Eski Kule | Do minör, org gibi |

- Duraklatınca ve sonuç kartında müzik kısılır; telefon arka plana alınınca ses bağlamı uyur (pil). Notalar ~100 ms aralıkla biraz ileriye planlanır, oyun karesi takılsa da ritim kaymaz.
- **Ayarlar:** Müzik ve Ses efektleri ayrı anahtarlar; duraklatma panelinde "Müzik" ve "Efekt" düğmeleri. Efektler kapalıyken müzik çalabilir.
- **Gerçek müzik gelince:** `js/muzik.js` içindeki `PARCALAR`'a sahne başına bir dosya yazılır (ör. `maden: 'assets/muzik/maden.mp3'`); o sahnede dosya döngüyle çalar, üretilen müzik susar. Dosya yoksa ya da yüklenemezse üretilen müzik çalar.

## Bölgeler (v0.30)
Yalnızca görünüm değişir; oynanış, halkalar, işaretler ve oyun renkleri her bölgede aynıdır (okunabilirlik).

| Bölge | Bölümler | Sonsuz Kuyu | Görünüm |
|---|---|---|---|
| Taş Kuyu | 1–6, 25–30 | 0–500 m, 2000–2500 m, … | yosunlu yeşil-gri taş |
| Maden | 7–12, 31–36 | 500–1000 m, … | sıcak kahverengi taş, altın damar benekleri, zincirle asılı fenerler |
| Kristal Mağara | 13–18, 37–42 | 1000–1500 m, … | mor-mavi taş, duvar diplerinde parlayan kristaller |
| Eski Kule | 19–24, 43–48 | 1500–2000 m, … | açık gri taş, kemerli pencereler ve ay ışığı |

- Bölümlerde bölge tariften gelir (`def.bolge`; v0.62 öncesi `bolgeBolum`), Sonsuz ve Günlük Kuyu'da kuyunun yüksekliğinden (`SONSUZ_BOLGE_M` 500): sınır kuyunun içinde görünür, ekran birden değişmez.
- Duvar dokusu her bölge için ayrı karo olarak bir kez çizilir; süsler arka planda, soluk ve duvara yakın (halkaya ya da ahşaba benzemesin diye).
- Yeni bölgeye ilk girişte oyunu durdurmayan kısa duyuru ("Yeni bölge: Maden", Sonsuz'da "· 504 m"); Sonsuz'da bölge adı kahramanın üstünde de yazar (en yüksek noktaya göre, sınırda inip çıkınca tekrar etmez).
- Bölümler ekranında 10'arlı grupların adı bölge adıdır.

## Oyun istatistikleri (v0.28)
Ayarlar → **Oyun istatistikleri**. Denge kararları için yerel kayıt; hiçbir yere gönderilmez. Mantık `js/istatistik.js`, testi `node tools/istatistik-test.js`.
- Her koşu tek bir sonla kaydedilir: geçiş, ölüm, atlama (Bölümü atla), yarıda bırakma (ana menü, baştan başla, başka bölüm; 1 sn'den kısa denemeler sayılmaz) ya da Sonsuz/Günlük koşusu.
- Bölüm başına: deneme, geçiş, ölüm ve ölümün bölüm yüksekliğinin yüzde kaçında olduğu (son 10), atlama, yarıda bırakma, en iyi süre, boş atış, kurtarma kancası.
- Sonsuz ve Günlük Kuyu: koşu sayısı, süre, son 30 koşunun metresi (ortanca ve en iyi), en uzun akış.
- Ortak: halka kullanımı (hız, rüzgâr şeridi, yay, geçit, sarkaç), boş atış, kurtarma, el kayması, atış, toplam oynama süresi.
- Sayfa: genel sayılar, en çok zorlanılan 8 bölüm (ölüm + 2×atlama + yarıda bırakma), koşu özetleri, halka kullanımı. **Panoya kopyala** özeti JSON olarak kopyalar (pano izni yoksa metni seçili bir kutuda gösterir). **Sıfırla** iki dokunuşla.

## Ekonomi dengesi (v0.53)
Ölçüm `node tools/ekonomi-olcum.js` artık **hata yapan** oyuncularla yapılır (yeni %20, ortalama %10 hata; ateşböceği avcısı; akışla oynayan). Eski ölçüm hatasız ve yavaş bir botla Sonsuz Kuyu'yu saatte 121 ateşböceği sayıyordu; gerçekte koşular 1–3 dakikada biter ve kazanç bunun iki katıdır.

| Oyuncu | Sonsuz (saatte) | Bölüm (saatte) | Tipik gün | Dolap biter | Işık 20 |
|---|---|---|---|---|---|
| Yeni | 217 | 178 | ~112 | 55 gün | 125 gün |
| Ortalama | 243 | 172 | ~115 | 53 gün | 122 gün |
| Ateşböceği avcısı | 359 | 274 | ~151 | 41 gün | 93 gün |
| Akışla oynayan | 1040 | 383 | ~283 | 22 gün | 50 gün |

Bulunan sorunlar ve yapılanlar:
- **Dolap 2 haftada bitiyordu** (2080 ateşböceği; akışla oynayan için 5 gün), sonra ateşböceğinin harcanacak yeri kalmıyordu. Dolap 23 → 40 satılık ürüne, 2080 → 6860 ateşböceğine çıktı; üst kademe ürünler 400–700. Ortalama oyuncu için ~8 hafta.
- **Yeni tür: Alev rengi.** Akışta alevlenince Çıra'nın alevi: Kor (bedava), Mavi 200, Yeşil 280, Mor 360, Ak 600. İz, kıvılcım ve "ALEV!" yazısı da aynı renge döner.
- **Yeni ürünler:** Kahraman Nar 220, Buz 300, Gölge 450, Ay ışığı 700; Kanca Hilal 160, Elmas 260; Atkı Kar 130, Zümrüt 160; İp Gümüş 130, Mor 160, Gökkuşağı 400; Uçuş izi Ateş 120, Buz 150.
- **Işık yolu:** "Kuyunun ışığı" 10 → 20 seviye (2000 → 14000 kazanılan ateşböceği). Yedi seviye satın alınamayan bir görünüm açar: Işık 3 Kıvılcım izi, 6 Fener atkı, 9 Fitil ip, 11 Altın alev, 14 Köz kahraman, 17 Samanyolu izi, 20 Güneş kahraman. Harcamak ışığı düşürmez; menü sahnesi ilk 10 seviyeyle aydınlanır.
- **Görev hedefleri eskimişti** (v0.48 öncesi kısa koşulara göreydi; "tek koşuda 550 m" zor görevdi ama yeni oyuncu bile ilk koşuda geçiyordu). Yeni hedefler: ateşböceği 8/20/40, hız halkası 5/15/30, metre 400/1000/2000. Kolay tek koşuda, orta 2–3 koşuda, zor 4–6 koşuda biter.
- **Başarım eşikleri:** Ateşböceği avcısı 50/500/2500, Rüzgâr 25/200/1000, Akış ustası x10/x30/x80, Derin kuyu 500/2000/5000 m. Kazanılmış kademe geri alınmaz.
- Değişmeyenler (kalıcı karar): tek para birimi, devam hakkı 25/50/100, güçlendirme satılmaz, video yalnız oyuncu seçerse.

## Ekonomi, günlük giriş ve Dolap (v0.22)
Oyunda güçlendirme yok; harcamalar yalnızca kozmetik. Para birimi **ateşböceği**; ana menünün üstündeki ateşböceği sayısı harcanabilir bakiyedir. Mantık `js/ekonomi.js`, testi `node tools/ekonomi-test.js`, kazanç ölçümü `node tools/ekonomi-olcum.js`.

| Kaynak | Miktar |
|---|---|
| Bölüm | bölümde **ilk kez** alınan her ateşböceği (aynı bölümü tekrar oynayarak kasılmaz) |
| Sonsuz ve Günlük Kuyu | koşuda toplanan her ateşböceği |
| Görev | kolay 5, orta 10, zor 15 (▶ video ile ikiye katlanır) |
| Başarım | her kademe: bronz 10, gümüş 25, altın 50 |
| Günlük giriş | 7 günlük takvim 5, 5, 10, 10, 15, 15, 50 (▶ video ile ikiye katlanır) |

- Eski kayıtlarda başlangıç bakiyesi, bölümlerde daha önce toplanan ateşböcekleridir. v0.22'den önce görevlerden gelen ödül puanları toplam ödülde kalır.
- **Günlük giriş:** Ana menüye günün ilk gelişinde takvim açılır; "Sonra" denirse Görevler sekmesinin üstünden açılır. Gün kaçırınca sıfırlanmaz, kaldığın günden devam eder; 7. günden sonra başa döner. Gün sınırı Günlük Kuyu ile aynı (Türkiye saati).
- **Video ile ikiye katla:** Yalnızca oyuncu seçerse (Pofi kuralı). Web sürümünde reklam yok: 3 saniyelik, "deneme sürümünde reklam yok" yazan bir bekleme ekranı çıkar. Unity'de gerçek ödüllü reklam buraya bağlanır.
- **Dolap kısa yolu** (v0.26): bir koşunun kazancıyla Dolap'taki bir ürüne ilk kez yetişince sonuç kartında "Dolap'ta yeni · X alınabilir ›" çıkar (yalnız o koşuda eşik aşıldıysa); dokununca Dolap o ürünün önizlemesiyle açılır.
- **Dolap** (alt menü): üstte bakiye ve kuşanılan görünümle sallanan kahraman; Atkı / İp / Uçuş izi sekmeleri. Sahip olmadığın ürüne dokunmak **önizlemedir** (v0.25): kahraman o renge bürünür, ürün "Önizleme" diye işaretlenir ve önizlemenin altında "Al · fiyat" ile "Vazgeç" çubuğu açılır. Satın alma yalnızca "Al" ile olur (alınca kuşanılır); bakiye yetmezse düğmede kaç eksik olduğu yazar. Sahip olduğun ürüne dokunmak doğrudan kuşanır.
  - Kahraman (v0.31): Turuncu (bedava), Deniz 60, Çimen 60, Lavanta 90, Pembe 90, Gece 120, Altın 150. Oyunda, menü sahnesinde ve önizlemede.
  - Kanca (v0.31): Ok (bedava), Çapa 50, Yıldız 80, Kalp 100. Kanca uçarken görünür; kalp ve yıldız hep dik çizilir.
  - Atkı: Turkuaz (bedava), Kiraz 40, Mor 40, Altın 70, Gece 70, Pembe 100, Gökkuşağı 300 (renk döner).
  - İp: Keten (bedava), Gök 30, Zümrüt 50, Altın 60, Ateş 90.
  - Uçuş izi: Atkı rengi (bedava), Kar 40, Mor 60, Altın 80, Gökkuşağı 250. Akış sürerken iz yine sarı yanar (oyun geri bildirimi).
- Kazanç ölçümü (tipik gün: 10 dk bölüm + 10 dk Sonsuz + 3 görev + giriş): ortalama oyuncu ~100 ateşböceği (videolarla ~145), ateşböceği avcısı ~150 (~195). En ucuz ürün ilk gün, orta ürünler birer günde, gökkuşağı 2–3 günde; bütün dolap (2080, v0.31) 2–3 haftada. Eski kayıtlara yeni türlerin bedava varsayılanları kendiliğinden eklenir.

## Görevler ve başarımlar (v0.16)
Alt menüdeki **Görevler** sekmesinde iki bölüm var. Mantık `js/gorevler.js` içinde, testi `node tools/gorev-test.js`.

**Bugünün görevleri:** Her gün 3 görev gelir: kolay, orta ve zor, üçü de farklı türden. Görevler o gün herkes için aynıdır ve Türkiye saatiyle gece yarısı yenilenir. Ödüller 5, 10 ve 15 ateşböceğidir (v0.22'den önce 50/100/150 ödül puanıydı). Tamamlanan görevde "Al" ve "▶ ×2" (video) düğmeleri çıkar. Alınmamış ödül varsa alt menüdeki Görevler simgesinde turuncu nokta yanar.

Görev türleri ve kolay / orta / zor hedefleri:

| Tür | Kolay / Orta / Zor | Sayım |
|---|---|---|
| Ateşböceği topla | 5 / 10 / 18 | gün boyu toplam |
| Hız halkasından geç | 2 / 5 / 9 | gün boyu toplam |
| Bir koşuda xN akış | 6 / 10 / 16 | tek koşu |
| Bölüm geç | 2 / 4 / 7 | gün boyu toplam |
| Kusursuz bölüm | 1 / 2 / 4 | gün boyu toplam |
| Tek koşuda N m (Sonsuz ya da Günlük) | 150 / 300 / 550 | tek koşu |
| Günlük Kuyu denemesi | 1 / 2 / 3 | gün boyu toplam |
| Bir koşuda N m/sn hız | 25 / 40 / 52 | tek koşu |
| Rüzgâr şeridinden geç | 2 / 5 / 9 | gün boyu toplam |

Hedefler botların ölçtüğü oynanışa göre seçildi. Ortalama oyuncu Sonsuz Kuyu'da yaklaşık 450 m çıkıyor. Bir hız halkası yaklaşık 33 m/sn veriyor, x1,50 çarpanda hız yaklaşık 57 m/sn.

**Koşu:** Geçilen bir bölüm ya da biten bir Sonsuz veya Günlük Kuyu koşusu. Bölümde ölüp yeniden başlamak koşu sayılmaz.

**Başarımlar:** Kalıcıdır. 9 başarımın her birinde Bronz, Gümüş ve Altın kademesi var:

| Başarım | Ölçü | Bronz / Gümüş / Altın |
|---|---|---|
| Ateşböceği avcısı | toplam ateşböceği | 25 / 100 / 400 |
| Rüzgâr | toplam hız halkası | 10 / 50 / 200 |
| Akış ustası | bir koşuda en uzun akış | x10 / x20 / x40 |
| Işık hızı | en yüksek hız | 30 / 45 / 55 m/sn |
| Kâşif | geçilen bölüm | 10 / 30 / 100 |
| Kusursuz | Kusursuz geçilen bölüm | 5 / 20 / 60 |
| Derin kuyu | bir koşuda en yüksek metre | 300 / 1000 / 3000 |
| Sadık | en uzun Günlük Kuyu serisi | 3 / 7 / 30 gün |
| Görevci | tamamlanan görev | 5 / 25 / 100 |

Önceki ilerleme de sayılır: bölüm ateşböcekleri, Sonsuz rekoru, en yüksek hız ve seri kayıttan okunur. Yeni kazanılan görev ve başarımlar bölüm sonu ile Sonsuz/Günlük sonuç kartında gösterilir (en çok 3 satır, fazlası için "ve N tane daha").

## Profil kartı
Ana menüde "Merhaba, {ad}" düğmesi açar: en yüksek hız; en yüksek ve geçilen bölüm, ateşböceği, Kusursuz/Akış sayısı, toplam ve en iyi bölüm ödülü; Sonsuz Kuyu rekor puanı, en yüksek metre, kat (3 m = 1 kat) ve en uzun akış.

## Zorluk
Şimdilik zorluk yok: diken ve taş çıkıntı kaldırıldı (`js/gen.js` içinde `HAZARDS = false`, el yapımı bölümlerde de yok). Tek tehlike alttan yükselen su, o da yavaş başlar; amaç oyuncunun erken kaybetmemesi.

## Oynanış
- **Bas ve tut:** Kanca parmağının yönüne fırlar. Halka ya da ahşaba saplanırsa seni oraya çeker. Kutu gibi hafif şeyleri sana çeker. Taş kancayı tutmaz.
- **Bırak:** İpten kopar, o anki hızınla savrulursun. İp tam sarılmadan bırakmak seni halkanın ötesine fırlatır.
- **Tutunma gücü:** Asılı kalmak bedava değil. İpin ucunda asılıyken oyuncunun çevresindeki yay azalır; bitince el kayar.
- **El kayması yalnızca Sonsuz Kuyu'da.** Bölümlerde asılı kalınabilir (akış yine bozulur).
- **Akış:** İp tam sarılmadan bırakıp havadayken sıradaki noktaya tutunursan akış sayacı artar. 0,45 sn'den uzun asılı kalmak, yere basmak ya da 1,1 sn tutunmadan havada kalmak akışı bitirir.
- **Tehlike:** Bazı bölümlerde ve sonsuz modda su aşağıdan yükselir.

## Modlar
### Bölümler (Hikâye)
- v0.62'den beri 24 uzun, öğretici bölüm ve ikinci yolculuk (25–48); ayrıntı yukarıda "Hikâye: 24 uzun bölüm + ikinci yolculuk". (Eski düzen: 6 el yapımı bölüm ve sınırsız üretilen bölümler; v0.61'e kadar.)
- **Bütün bölümler açık.** Hikâye ekranında üstte özet ve ilerleme çubuğu, "Tümü / Eksik hedefler" filtresi var. Bölümler bölge bölge 6'lı gruplar hâlinde; her grubun ilerleme çubuğu var. Geçilen bölümde onay, tüm hedefleri tamamlanmışta yıldız görünür. Geçilmemiş ilk bölüm "Sıradaki" etiketiyle işaretlenir ve ekran açılınca oraya kaydırılır. İstediğin bölüme dokun ya da numarasını yaz. Oyun sırasında **Atla** düğmesi sınırsız ve ücretsizdir.
- Doğrudan bağlantı: adresin sonuna `?bolum=25` ekle (1–48).
- Her bölümde üç hedef:
  - **Ateşböceği:** hepsini topla (4–9). Fırlatma yolu ve zincir ateşböcekleri akış ister.
  - **Kusursuz:** fenere dönmeden ve en fazla `par` atışla bitir. Hedef olmayan tarafa basılan boş atışlar sayılmaz; kurtarma kancası sayılır.
  - **Akış:** bölümde en az `flow` uzunluğunda bir akış zinciri kur.

### Sonsuz Kuyu
- Bölüm yok; kuyu tırmandıkça yukarı doğru üretilir. Su durmadan yükselir ve tırmandıkça hızlanır.
- **Puan** = tırmanılan metre + akış bonusu + ateşböcekleri (25'er).
- Akışlı her tutunma `min(akış, 12) × 3` puan verir. Asılıp bekleyerek de çıkılabilir, ama su bir noktadan sonra bekleyen oyuncuyu yakalar. Az tutunup zincir kuran oyuncu hem daha uzun yaşar hem çok daha fazla puan toplar.
- Doğrudan bağlantı: `?mod=sonsuz`

### Haftalık Kuyu ve lig (v0.54)
Rekabet modu. Pazartesiden pazara (İstanbul saati) herkes **aynı kuyuyu** oynar; ana menüdeki mor şeritten ya da `?mod=haftalik` bağlantısıyla açılır.
- **Kurallar:** Sonsuz Kuyu'nun yolu ve kuralları; farkları: tohum sabit, **devam hakkı yok** (herkes eşit) ve su daha erken sıkışır (26 m'den başlar, 800 m'de 18 m; Sonsuz'da 30 → 18 m, 1500 m'de). Koşular kısa ve yoğun: %10 hata yapan ~1:20, akışla %5 hata ~2:40 (`node tools/denge.js 10 haftalik`).
- **Neden 18 m'nin altına inmedi:** 16 m ve altında hatasız oynayan bot da yanıyordu (10 tohumda 1–3). Yanmak karardan değil şanstan gelirdi; kural gereği vazgeçildi.
- **Lig:** Haftanın en iyi puanı ligi belirler: Bronz 500, Gümüş 2000, Altın 6000, Elmas 20000, Fener 50000. Sahte rakip yok; lig kendi puanına göredir. Online skor tablosu gelince aynı puan gönderilir.
- **Ödül:** Hafta bitince, bir sonraki açılışta ödenir: 15 / 30 / 50 / 80 / 120 ateşböceği (geri dönme nedeni). Mantık `js/ekonomi.js` → `LIG`, `haftalikKaydet`, `haftalikKapat`.
- Sonuç kartı: haftanın en iyisi, lig, bir üst lige kalan puan, yeni kuyuya kalan süre. Kendi hayaletin haftalık kuyuda da seninle tırmanır.

### Meydan okuma, skor tablosu ve yedek (v0.55)
- **Meydan oku:** Sonsuz ve Haftalık Kuyu sonuç kartındaki düğme, koşunun kuyusunu (tohum) ve puanını bir bağlantıya yazar ve telefonun paylaşım menüsünü açar (yoksa panoya kopyalar). Bağlantıyı açan **aynı kuyuyu** oynar; devam hakkı yoktur, sonuç iki puanı karşılaştırır ("Kazandın!", "Karşılık ver"). Arka uç gerekmez; puan beyana dayanır. Rekorlara yazılmaz.
- **Skor tablosu:** Haftalık ve Günlük Kuyu için istemci hazır ama **kapalı** (`js/online.js` → `AYAR` boş). Hesap açılıp iki değer yazılınca sonuç kartında "N. sıradasın" ve ilk 5 görünür. Kurulum ve sınırlar: [docs/online-kurulum.md](docs/online-kurulum.md). Hesapsız deneme: `node tools/sahte-sunucu.js 8767 --dolu` ve `?online=yerel`. Test: `node tools/online-test.js`.
- **Yedek kodu:** Ayarlar → "Yedek kodu al" ilerlemeyi tek bir metne çevirip panoya kopyalar; "Yedekten yükle" başka cihazda ya da tarayıcı verisi silinince geri getirir. Bulut kayıt değildir.
- **Koleksiyon:** Dolap başlığında "Koleksiyon 7/47" sayacı ve Koleksiyoncu başarımı (3 / 12 / 30 görünüm).
- Pazar araştırması ve rakip kıyası: [docs/pazar-arastirmasi.md](docs/pazar-arastirmasi.md).

### Günlük Kuyu (v0.15)
**Günün kuralı (v0.39):** her gün herkes için aynı tek değişiklik; altı kural gün sırasıyla döner, art arda iki gün aynı gelmez: Yay günü (yay halkaları bol), Rüzgâr günü (şeritler daha sık), Ateşböceği gecesi (karar noktalarında ateşböceği daha sık), Sarkaç günü (sarkaçlar bol), Geçit günü (geçit çiftleri sık), Hız günü (hız halkaları sık). Kural yalnızca halkaların türünü değiştirir: üretici aynı rastgele sayıları aynı sırayla çeker, yerler, su ve zorluk aynı kalır (`gen.js` → `KURALLAR`, `gunKurali`). Menüdeki Günlük kartında ve koşu başında kısa bir kartla gösterilir. `tools/bot.js` her kuralı 4 tohumla dener; tempo: `KURAL=sarkac node tools/tempo.js`.

- Sonsuz Kuyu'nun kuralları, ama tohum günün tarihinden üretilir: o gün herkes **aynı kuyuyu** oynar. Gün sınırı herkes için İstanbul saati (UTC+3); yeni kuyu Türkiye'de gece yarısı gelir.
- Deneme sınırsız; günün en iyi puanı, en yüksek metresi ve deneme sayısı saklanır. Sonuç kartında yeni kuyuya kalan süre yazar.
- **Seri:** art arda her gün en az bir deneme yaparsan seri büyür; bir gün kaçarsa 1'den başlar. En uzun seri de saklanır.
- Ana menüde Günlük Kuyu kartı, Profil'de Günlük Kuyu bölümü (bugünün en iyisi, seri, en uzun seri, bugünkü deneme).
- Online skor tablosunun zemini: aynı tohum, aynı kuyu. Doğrudan bağlantı: `?mod=gunluk`

## Denge değerleri
Hepsi `js/engine.js` başındaki `CFG` içinde, sonsuz modun suyu `js/gen.js` içinde `waterSpeed`.

| Değer | Şu an | Ne yapar |
|---|---|---|
| `GRIP` | 2,2 sn (bölüm 1–2: 3,0; üretilen bölümler: 1,8; sonsuz: 1,4) | Asılı kalınabilecek süre |
| `EARLY` | 0,25 sn | Bundan kısa asılıp bırakmak akışı sürdürür |
| `COMBO_HANG` | 0,45 sn | Bundan uzun asılı kalmak akışı bitirir |
| `COMBO_AIR` | 1,1 sn | Havada bundan uzun tutunmadan kalmak akışı bitirir |
| `COMBO_PTS` × `COMBO_CAP` | 3 × 12 | Akış bonusu (tutunma başına en çok 36) |
| Sonsuz su hızı | 38 + metre × 0,3, en çok 300 birim/sn (`gen.js` → `ENDLESS_WATER`) | Değiştirilmiyor (karar 2026-11-09). `node tools/tempo.js` üç sanal oyuncunun ne zaman yakalandığını ölçer: şu an tepki süresi olan ortalama ve iyi oyuncu yaklaşık 1 dk 20 sn, akışla oynayan 20 dk+ |
| `WATER_GRACE` | 1 sn | Su ilk halkaya tutununca tetiklenir, bu kadar sonra yükselmeye başlar; oyuncu başlamadan beklerken su gelmez |
| Bölüm suyu | 5. bölüm 80; üretilen her 3. bölümde 45 + n × 0,5, en çok 90 | |

Bot ölçümü (8 tohum, sonsuz mod, engel yok): iki tarz da 1500 m test sınırına ulaşıyor. Asılıp bekleyen bot yaklaşık 3.000 puan, akışla çıkan bot 7.000–7.400 puan topluyor.

## Yerelde çalıştırma
```bash
python -m http.server 8766
```
Sonra `http://localhost:8766` adresini aç.

## Doğrulama botu
```bash
node tools/bot.js
```
Bot oyunun kendi fizik motoruyla oynar:
- El yapımı 6 bölümü iki tarzda oynar: "rahat" (her noktada asılır) ve "akış" (ip tam sarılmadan sıradakine atılır). Hepsini geçmeli, ateşböceklerini toplamalı ve madalya hedeflerine ulaşmalı.
- Üretilen 7–80. bölümleri oynar. Rahat koşu hepsini geçmek zorunda.
- Sonsuz modu 8 farklı tohumla iki tarzda oynar ve metre/puanı yazar.

`node tools/bot.js 3 --trace` tek bölümü ayrıntılı gösterir, `node tools/bot.js --gen 200` üretilen bölümleri 200'e kadar dener.

Tek el (gerçek oyuncu) denetimi:
```bash
node tools/oyuncu.js
```
Bot rota bilmez; yalnızca ekrandaki sol ve sağ işarete bakar. Sonuçlar (6 el yapımı + 74 üretilen bölüm):

| Tarz | Ne yapar | Sonuç |
|---|---|---|
| `isaret` | daha yukarıdaki işarete dokunur | 80/80 geçer, ateşböceği 123/221, ort. hız x1,21 |
| `ates` | ateşböceği halkası gösteren işareti seçer | 80/80 geçer, ateşböceği 214/221 (el yapımlarda hepsi) |
| `hiz` | hız halkası gösteren işareti seçer | 80/80 geçer, ort. hız x1,27 |
| `akis` | ipi erken bırakıp zincirler | 80/80 geçer, hız x1,50 |
| `sadeceSag` / `sadeceSol` | hep aynı yarıya basar | **0/74 geçer** (sol/sağ kararı gerçekten gerekli) |

`tools/bot.js` ayrıca her bölümde ateşböceği rotasını (`ffRoute`) oynar ve bütün ateşböceklerinin alınabildiğini doğrular.

## Proje yapısı
| Dosya | İçerik |
|---|---|
| `index.html` | Sayfa: oyun, açılış, giriş, tanıtım, ana menü, bölümler, ayarlar |
| `css/kuyu.css` | Oyun ekranının görünümü |
| `css/ekranlar.css` | Açılış, giriş, tanıtım ve menü görünümü |
| `js/engine.js` | Kanca fiziği, tutunma gücü, akış ve puan (tarayıcı + Node) |
| `js/levels.js` | El yapımı 6 bölüm |
| `js/gen.js` | Bölüm 7+ ve sonsuz kuyu üretici |
| `js/gorevler.js` | Günlük görevler ve başarımlar (tarayıcı + Node) |
| `js/ekonomi.js` | Cüzdan, günlük giriş, Dolap kataloğu (tarayıcı + Node) |
| `js/istatistik.js` | Yerel oyun istatistiği (tarayıcı + Node) |
| `js/hayalet.js` | Hayalet: koşu kaydı, kodlama, ara değer, saklama (tarayıcı + Node) |
| `js/notlar.js` | Bekçinin notları: 12 metin, hangi bölümde, hangi halkada |
| `js/muzik.js` | Üretilen ortam müziği (bölge ve akışa göre) |
| `js/game.js` | Oyun ekranı: çizim, ses, girdi, kayıt |
| `js/screens.js` | Açılış, giriş, tanıtım, ana menü, bölümler, ayarlar ve arka plan sahnesi |
| `assets/funday-morning-logo.webp` | Şirket logosu (Pofi ile aynı) |
| `tools/bot.js` | Doğrulama botu (koordinatla oynar) |
| `tools/oyuncu.js` | Gerçek oyuncu gibi tek elle oynayan bot (yalnızca işaretlere bakar) |
| `docs/gelistirme-sureci.md` | Geliştirme sırası, kalıcı kararlar, yapılanlar |
| `docs/telefon-testi.md` | Telefonda 10 dakikalık deneme listesi |
| `docs/muzik-brifi.md` | Mustafa için müzik brifi (parçalar, tempo, ton, teslim) |
| `docs/hikaye.md` | Hikâye: Çıra (öncül, karakterler, bölge metinleri, anlatım, metin kuralları) |
| `sw.js`, `manifest.webmanifest` | Ana ekrana kurulum ve internetsiz açılış |
| `tools/kontrol.js` | Duman testi: sözdizimi, sayfa bağlantıları, servis çalışanı listesi, sürüm etiketi |
| `tools/tempo.js` | Sonsuz Kuyu su temposu ölçümü |
| `tools/gorev-test.js` | Görev ve başarım mantığı testi |
| `tools/ekonomi-test.js` | Cüzdan, günlük giriş ve Dolap testi |
| `tools/istatistik-test.js` | Yerel istatistik testi |
| `tools/ekonomi-olcum.js` | Sanal oyuncuların ateşböceği kazancı (fiyatlar buna göre) |
| `tools/nisan.js` | Nişan denetimi: işaret yandaki sığ hedefi mi gösteriyor |
| `tools/simge.py` | Uygulama simgelerini çizer |

Düz JavaScript, derleme adımı yok. Her yayında `index.html` içindeki `?v=` sürüm etiketini artırın ve `node tools/kontrol.js` çalıştırın; yeni bir js/css dosyası eklenirse `sw.js` listesine de yazılmalı; yoksa telefonlar eski CSS/JS'i önbellekten kullanabilir. Kayıt tarayıcıda `kuyu.v2` anahtarıyla tutulur. Servis çalışanı her kod dosyasının önbellekte tek kaydını tutar (?v= atılır, hep en son alınan); internetsiz açılış en son sürümü açar.
