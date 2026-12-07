# Görev 8 · "Nedenini söyle": sönme kartı (YAKLAŞIM, 08/12/2026)

Törehan kararı 08/12: Seçenek A (`docs/sonme-inceleme.md` §4). Yaklaşım Törehan'ın onayıyla (08/12) **v0.99.66'da uygulandı** (aşağıda "Uygulama" bölümü; gerçek uygulamadan görüntüler `docs/sonme-karti/uygulama/`). Taslak görüntüler (`docs/sonme-karti/*.jpg`) yaklaşım dönemindendir.

## Uygulama (v0.99.66)

- **Kart:** `index.html` → `#sonmeKatman` (tanıtım kartının dili, turuncu "SÖNDÜN" rozeti), `css/arayuz.css` "Sönme kartı ve hatırlatma" bloğu, `js/game.js` → `sonmeKartBak` / `sonmeKartKapat`. Ölüm dalında `istatBitir('olum')` ve `deaths++`'tan sonra açılır; bölüm kart kapanınca baştan başlar. Kendiliğinden geçmez; açıldıktan sonraki 0,6 sn dokunuş sayılmaz (düğme soluk), Enter/Boşluk/Esc ve Android geri tuşu hemen kapatır. Odak "Tekrar dene"de; `role="dialog"`, başlık ve metin bağlı. Kart açıkken müzik kısılır, ses ve titreşim yok (sönme sesi ve titreşimi kart açılmadan önce, bugünkü gibi).
- **Kim görür:** Hikâye 1–6, düşüş sönmesi (`why === 'düşüş'`), `save.seen.sonme` yok, 6. bölüm geçilmemiş. Kapışma, Günlük, Haftalık, ikinci yolculuk, deneme modları görmez.
- **Neden:** son 1,5 sn'de boş atış → boş yana; son 3 sn'de en yüksek tutunmanın 3 m'den (60 birim) fazla altındaki halkaya tutunma → aşağıdakine; ikisi varsa sonuncusu; yoksa çok düştün (`skNeden`). Motor olaylarından (`missShot`, `attach`); rastgele sayı ve mekanik değişmez.
- **Tuzak:** kart açılınca `save.seen.bos` yazılır ve sıradaki tanıtımlardan 'bos' çıkarılır: "Bu tarafta hedef yok" kartı hemen ardından açılmaz. (Bugünkü davranış aynı: ilk boş atışta bu tanıtım havada açılır; kart ondan sonra gelir.)
- **Hatırlatma:** aynı bölümde 3. düşüş sönmesinde, kart görülmüşse ve bölüm geçilmemişse, bölüm başlarken üstte asılı etiket (o sönmenin nedeninin mini çizimi + "Havada: halkanın olduğu yana"); oyunu durdurmaz, 3 sn sonra ya da ilk dokunuşta kayarak çıkar. Bölüm başına bir kez (`save.seen.sonmeHatir`).
- **Duvar yazıları:** 2. bölüm 6. düğüm, 3. bölüm 1. düğüm. Paralaks (0,88) ile 2'deki iki yazı ekranda 693 birim aralıklı; dört boyutta da (görünen yükseklik 640–780) yeni yazı üst panelin altına girdiğinde ateşböceği yazısı ekranın altından çıkmış olur, ikisi birlikte tam okunmaz. Düğüm kaydırılmadı.
- **Ölçüm:** `sk_bos`, `sk_asagi`, `sk_genel` (kart, bölüm no), `sk_hatir`, `sk_gecti` (kartı gören bölümü ilk kez geçti; `save.skBolum`). `OLAY_TUR` ve `tools/olcum-rapor.js` "Sönme kartı" bölümü güncellendi; **Worker dağıtımı gerekir** (dağıtılana kadar sunucu bu türleri atlar).

Değişmeyen kurallar:
- Düşüş sınırı 26 m, boş atış kilidi, nişan kuralı aynı kalır.
- Seçenek B rafta.
- Gizlilik sayfasının amaç cümlesi aynı kalır.

Taslak görüntüler `docs/sonme-karti/` altında.
- Taslak betiği `docs/sonme-karti/taslak.js`. Yerel önizlemede konsoldan yüklenir; `SonmeTaslak.kart('bos' | 'asagi' | 'genel', 'en'?)`, `.hatir()`, `.yazi(2 | 3)`.
- Kart, oyunun bugünkü tanıtım kartı kalıbı (`#yeniKatman`) üstüne kurulu: alt pano, kalın çizgi, Lilita One, sert gölge. Görüntülerdeki arka plan 3. bölüm başı.

## 1 · Sönme kartı

### Ne zaman

- Yalnız Hikâye, ilk yolculuğun 1–6. bölümleri (`mode === 'level'`, ikinci yolculuk ve Sarnıç hariç).
- Yalnız **düşüş sönmesi** (`why === 'düşüş'`).
- Oyuncu kartı daha önce görmediyse (`save.seen.sonme`).
- 6. bölüm geçilmediyse.

Sıra:
1. Sönme efekti bugünkü gibi oynar (0,75 sn).
2. Ölçüm bugünkü gibi yazılır (`istatBitir('olum')`).
3. Baştan başlamadan önce kart açılır; oyun sönme anında durur.
4. Kart kapanınca bugünkü `reset()`: bölüm baştan başlar.

Koşu süresi kartla ilgilenmez: sönmüş koşu bitmiştir, yeni koşunun saati kart kapanınca başlar.

### Nedeni ayırt etmek: üç kart, iki çizim + bir genel

Motor zaten iki olay yazıyor; ayrım bunlarla, yeni bir mekanik ya da rastgele sayı olmadan yapılır:
- `missShot`: boş atış. Saati saklanır.
- `attach`: tutunma, yeri ile. Tutunulan yer en yüksek tutunmanın 3 m'den (60 birim) fazla altındaysa "aşağıdaki halka" saati saklanır.

Sönme anında:

| Kart | Koşul | Bot ölçümü (1–6, sönmelerin payı) |
|---|---|---|
| **Boş yana bastın** (`bos`) | son 1,5 sn'de boş atış | %38–81 |
| **Aşağıdakine tutundun** (`asagi`) | son 3 sn'de aşağıdaki halkaya tutunma | %19–83 |
| **Çok düştün** (`genel`) | ikisi de yok (parmak kalktı, geç basıldı) | sarılan modellerde %0, kısa dokunuşta %35–63 |

Hem boş atış hem aşağıdaki halka varsa sonuncusu seçilir.

Ölçüm: `KART=1 node tools/acemi-olcum.js 100 1-6`. "Kısa dokunuş" modeli aşağıdaki halkayı izlemiyor; gerçekte o sönmelerin bir kısmı da `asagi` olur.

**Öneri:** üç kart. İki nedenin çizimi ayrı, genel kart nadir. Kart bir kez çıkar, yani oyuncu üçünden yalnız birini görür: o sönmenin kendi nedenini.

### Görünüm (Askıda Menü)

- Bugünkü tanıtım kartının alt panosu: kalın `#15112a` çizgi, Lilita One başlık, turuncu düğme. Giriş bugünkü kayma (`sayfaGir`); büyüme ya da yakınlaşma yok.
- Rozet "YENİ" yerine turuncu **"SÖNDÜN"** (EN "FADED").
- İkon yerine 12:7 **sahne çizimi**, en çok 280 px; kodla SVG, görsel üretimi gerekmez.
  - Ekranın iki yarısı kesik çizgiyle.
  - Doğru yanın halkasında turkuaz ✓, yanlış yanda sarı ✕. Renkler oyundaki sol/sağ işaret renkleri.
  - Çıra, aşağı ok, altta su.
  - Genel kartta en yüksek halkadan suya "26 m" ölçüsü.
  - Çizim duruk; salınım bile yok (okunması için).
- En çok iki kısa cümle (§5).
- Ekranın ~%45'i (360×640) ile ~%40'ı (430×932) arası. Düğme 52 px yüksek (≥44).

| | 360×640 | 375×667 | 390×844 | 430×932 |
|---|---|---|---|---|
| Boş yana bastın | ![](sonme-karti/bos-360.jpg) | ![](sonme-karti/bos-375.jpg) | ![](sonme-karti/bos-390.jpg) | ![](sonme-karti/bos-430.jpg) |
| Aşağıdakine tutundun | | ![](sonme-karti/asagi-375.jpg) | | ![](sonme-karti/asagi-430.jpg) |
| Çok düştün | ![](sonme-karti/genel-360.jpg) | | ![](sonme-karti/genel-390.jpg) | |
| İngilizce | | | ![](sonme-karti/bos-en-390.jpg) | |

### Kapatma

- "Tekrar dene" düğmesi, karta ya da karartmaya dokunmak, Android geri tuşu, klavyede Enter / Boşluk / Esc. Hepsi aynı: kart kapanır, bölüm baştan başlar.
- **Dokunma koruması 0,6 sn.** Kart açıldıktan sonra 0,6 sn boyunca dokunuş sayılmaz. Oyuncu sönerken art arda basıyordur; koruma olmazsa kart görünür görünmez kapanır ve okunmaz. Düğme de bu sürede soluk.
- **Kendiliğinden geçmez (öneri).**
  - Kart bir kez çıkıyor, okunmazsa amacı kalmaz.
  - Taş Kuyu'da beklemek bedava: su yok, süre işlemiyor.
  - Kendiliğinden geçen kart tam da hızlı ve sabırsız oyuncuda (sorunu yaşayanda) okunmadan gider.
  - Kapatmak tek dokunuş.

## 2 · Üçüncü sönmede ikinci hatırlatma

| | Artı | Eksi |
|---|---|---|
| Yok | sade; bilgi bir kez verildi | kartı okumadan geçen oyuncu bir daha görmez |
| Oyunu durduran ikinci kart | kesin okunur | dırdır; iki kart arası kısa; "bir kez" sözü bozulur |
| **Durdurmayan asılı etiket** (öneri) | akışı kesmez; Askıda Menü dili; 3 sn | küçük, bazen görülmez |

![](sonme-karti/hatirlatma-375.jpg)

**Öneri: durdurmayan asılı etiket.**
- Çizimin küçüğü + tek satır ("Havada: halkanın olduğu yana", 14 px).
- Bölüm baştan başlarken, Çıra asılıyken üstte iki ipte asılı. Hafif salınım, büyüme yok.
- 3 sn sonra ya da ilk dokunuşta kayarak çıkar.
- Tırmanırken çıkmadığı için "tırmanırken büyük yazı yok" kuralına uyar.
- Koşul: sönme kartı görülmüş olmalı. Aynı bölümde üst üste 3. düşüş sönmesinde, o bölüm geçilmemişse. 1–6'nın her bölümünde en çok bir kez.
- Çizim, o sönmenin nedenine göre (boş / aşağı / genel).

## 3 · Duvar yazıları

Yazılar halkaya bağlı metin (`bolumler.js` → `KISA[i].bolmeler[0].yazilar`). Üretici onları bölüm kurulduktan sonra yerleştirir (`gen.js` 1219–1231: düğümle sıradaki arası, hedefin karşı yanı); **rastgele sayı çekmez**. Eklemek halkaları, süreleri, hayaletleri değiştirmez; mekanik regresyon birebir kalmalı.

| Bölüm | Yer | Metin | Neden orada |
|---|---|---|---|
| 2 | 6. düğüm (~%22) | **"Bırakınca hemen sıradakinin yanına bas."** | 2'de ilk "aynı taraf" 5. ve 7. halkalarda. Ateşböceği yazısı (1. düğüm, ~%5) ile aynı ekrana düşmesin diye 6. Görüntüde 4. düğüm denendi: iki yazı aynı ekranda. |
| 3 | 1. düğüm (~%5) | **"Çok düşersen su yetişir."** | Sönmelerin ilk yığılması %0–10'da. Su (düşüş sınırı) ilk tutunmadan sonra çizilir; yazı ondan hemen sonra görünür. Kova yazısı tepede, çakışmaz. |

![](sonme-karti/yazi2-375.jpg) ![](sonme-karti/yazi3-375.jpg)

(Görüntülerde 2. bölüm yazısı 4. düğümde, ateşböceği yazısıyla aynı ekranda; öneri 6. düğüm.)

**4. bölümle tekrar.** 4. bölüm şunları öğretiyor:
- "İpi halkaya varmadan bırak: yukarı fırlarsın."
- "Havadayken sıradakine bas: akış!"

2'nin yeni yazısı onun öncülü: bıraktıktan sonra beklememek ve doğru yanı seçmek. Ne zaman bırakılacağını (fırlama) ve akışı yine 4 öğretir. Cümleler aynı değil; aynı fikri hazırlar.

1. bölümdeki "Bırak: savrulursun. Sonra sıradakine bas." ile de uyumlu: 2 bunu "hemen" ve "yanına" ile sıkılaştırıyor.

## 4 · "çok düştün" mini yazısı

Bugün Taş Kuyu'da çıkmıyor: sınır su olarak çizildiği için sönme "suya" sayılıyor (`game.js` → `suya`).

**Öneri: geri getirilmesin.**
- Kart nedeni bir kez ve çizimle söylüyor. 3. sönmedeki etiket hatırlatıyor.
- Her sönmede çıkan yazı aynı bilgiyi tekrarlar ve sönme efektinin üstüne biner.
- "Çok düştün" bilgisi zaten genel kartın başlığı.

## 5 · Metinler (TR + EN)

Hikâye dili: ölüm yok, "söndün"; kısa cümle.

| Anahtar | Türkçe | English |
|---|---|---|
| rozet | SÖNDÜN | FADED |
| düğme | Tekrar dene | Try again |
| bos başlık | Boş yana bastın | Empty side |
| bos metin | Havadayken halkanın olduğu yana bas. Boş yana basınca kanca döner, düşersin. | In the air, tap the side with a ring. Tap an empty side and the hook comes back, so you fall. |
| asagi başlık | Aşağıdakine tutundun | Grabbed a lower ring |
| asagi metin | Havadayken yukarıdaki halkanın yanına bas. Aşağıdaki halka seni suya çeker. | In the air, tap the side of the ring above. A lower ring pulls you down to the water. |
| genel başlık | Çok düştün | Fell too far |
| genel metin | Su, tutunduğun en yüksek yerin altında bekler. Bırakınca hemen sıradakine bas. | Water waits below your highest grab. After you let go, tap the next ring right away. |
| hatırlatma | Havada: halkanın olduğu yana | In the air: tap the ring's side |
| 2. bölüm yazısı | Bırakınca hemen sıradakinin yanına bas. | After you let go, tap the next ring's side. |
| 3. bölüm yazısı | Çok düşersen su yetişir. | Fall too far and the water catches you. |

Yeni metinler `T()`/`dl()` ile; İngilizce sözlüğe (`js/dil/en.js`) birlikte girer.

## 6 · Eski kayıtlar

- 6. bölümü geçmiş kayıt (`save.best[6].done`): kart ve hatırlatma hiç çıkmaz.
- 1–6 arasında kalmış eski oyuncu: bir sonraki düşüş sönmesinde kartı bir kez görür. Yeni oyuncuyla aynı.
- İşaret `save.seen.sonme`: tanıtım kartlarının bugünkü `seen` nesnesi. Kayıt sürümü değişmez; yedek kodu taşır.
- Hatırlatma işareti bölüm başına `save.seen.sonmeHatir` (ör. `{3: 1}`).

## 7 · Ölçüm

Önerilen yeni toplam sayaçlar (`OLAY_TUR` + `olcum-rapor.js` birlikte; Worker dağıtımı Fable'da):

| Olay | Ne zaman | `bolum` |
|---|---|---|
| `sk_bos` · `sk_asagi` · `sk_genel` | sönme kartı gösterildi (neden) | bölüm no |
| `sk_hatir` | 3. sönme hatırlatması gösterildi | bölüm no |
| `sk_gecti` | kartın gösterildiği bölüm bu cihazda sonradan ilk kez geçildi | bölüm no |

Hepsi gün × tür × bölüm toplamı; kişisel veri yok, bugünkü "anonim istatistik" tanımına uyar.

**Etkiyi okumak** (rapora "Sönme kartı" bölümü):
1. **Kart sonrası geçme:** `sk_gecti / (sk_bos + sk_asagi + sk_genel)`, bölüm bölüm. Kartı gören oyuncuların o bölümü geçme payı. Karşılaştırma yok ama en doğrudan sayı.
2. **Huni, önce/sonra:**
   - `yeni → b_ilk 3` ve `b_ilk 3 → b_ilk 6` oranları.
   - Kart yayınından önceki ve sonraki 14 gün.
   - Deneme başına geçme (3 ve 5): `b_gecis / (b_gecis + b_olum)`.
3. **Neden dağılımı:** `sk_bos` / `sk_asagi` / `sk_genel` payı, botla (§1) karşılaştırılır. Gerçek oyuncular hangi hatayı yapıyor: çizim ve yazı ona göre ayarlanır.

Uyarı: bugün günde 1–12 oyuncu var. Önce/sonra karşılaştırması mağaza çıkışından sonraki sayılarla anlamlı olur; o zamana kadar 1. madde daha güvenilir.

## 8 · Neye dokunmaz

- **Mekanik:** motor, nişan, düşüş sınırı, kilit aynı. Regresyon taban5 ile birebir kalmalı; duvar yazıları rastgele sayı çekmez.
- **Hayalet, rekor, madalya:** kart koşu bittikten sonra ve yeni koşu başlamadan açılır; süreler ve dokunuş günlükleri etkilenmez.
- **Modlar:** kart ve hatırlatma yalnız Hikâye 1–6. Günlük, Haftalık, Kapışma (bot, canlı, oda), ikinci yolculuk ve Sarnıç'ta yok.
- **Tanıtım kartları:** bugünkü "Bu tarafta hedef yok" kartı (ilk boş atışta, koşu ortasında) aynı kalır. Sönme kartı onun havadaki karşılığı.
  - Dikkat: tanıtım kuyruğu (`introWant`) `reset`'te temizlenmiyor.
  - Öldüren boş atış oyuncunun ilk boş atışıysa ve "Bu tarafta hedef yok" kartı henüz açılmadıysa, sönme kartından hemen sonra yeni koşunun 0,6. saniyesinde o da açılır: art arda iki kart.
  - Uygulamada sönme kartı açılınca `bos` kuyruktan çıkarılır ve `seen.bos` işaretlenir (bilgi zaten verildi).
- **Kademeli açılış, ekonomi, pass:** etkilenmez.

## 9 · Uygulama özeti (onaydan sonra)

- `game.js`:
  - `handleEvents`: `missShot` ve aşağı `attach` saatleri.
  - Sönme dalında (`istatBitir('olum')` sonrası) kart koşulu.
  - `sonmeKart(neden)`: aç ve kapat; kapanınca `reset`.
  - Hatırlatma etiketi.
  - Ölçüm `sk_*`.
- `index.html`: kart için `#yeniKatman` kalıbı yeniden kullanılır (sınıf `sonme`), sahne kabı.
- `css/arayuz.css`: sahne, rozet rengi, asılı etiket.
- `bolumler.js`: 2 ve 3'e birer yazı.
- `js/dil/en.js`: metinler.
- `sunucu/src/index.js` → `OLAY_TUR`, `tools/olcum-rapor.js`.
- Testler:
  - `kontrol`, tam mekanik regresyon (taban5 birebir), `online-test`.
  - Tarayıcıda 1–6'da üç nedenle kart.
  - 6'yı geçmiş kayıtla kartın çıkmaması.
  - Kapışma ve Günlük'te çıkmaması.
  - Dört boyut, geri tuşu.

## 10 · Açık sorular (Törehan)

1. **Üç kart mı, tek genel kart mı?** Öneri üç (ayrım bot ölçümünde güvenilir); tek kart daha sade ama "neden"i söylemez.
2. **Rozet "SÖNDÜN" ve düğme "Tekrar dene"** uygun mu? (Alternatif: rozetsiz, düğme "Anladım".)
3. **Hatırlatma:** durdurmayan asılı etiket, bölüm başına en çok bir kez (öneri) mi; hiç olmasın mı?
4. **Kendiliğinden geçme yok, 0,6 sn dokunma koruması** (öneri) uygun mu?
5. **2. bölüm yazısı 6. düğümde** (öneri; ateşböceği yazısıyla aynı ekrana düşmesin) mi, 4. düğümde mi?
6. **Ölçüm `sk_*` türleri** eklensin mi? (Dağıtım Fable'da.)
