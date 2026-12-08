# Kapışma harita şeridi (`kapRay`) · su bildirimi ve okunaklılık (yaklaşım + taslak, 08/12/2026)

> **Durum:** yalnız yaklaşım ve taslak. Oyun kodu değişmedi (inceleme v0.99.69–70 üzerinde; şerit kodu iki sürümde aynı). Onay gelirse uygulama ayrı görev.
> **İstek (Törehan 08/12):** "sağdaki oyuncu ile karakteri gösteren haritaya da su bildirisi ekle, su dolmaya başlasın, ayrıca orası daha okunaklı olsun."
> **Taslak:** `docs/harita-seridi/taslak.html` (`?eksen=bugun|a|b&durum=…&w=…&h=…`, `?galeri=1` hepsi yan yana). Görüntüler `docs/harita-seridi/` (§6).

## 0 · Kısaca

- **Önerim: A · sabit eksen** (dip = başlangıç 0 m, tepe = en yüksek nokta + %15; Yarış'ta 0–500 m). Su, şeridin dibinden gerçek yüksekliğiyle dolar; oyuncu ve rakip aynı eksende. "Su dolmaya başlasın" isteğini harfiyen karşılar ve Yarış ile aynı zihinsel model olur. B (kayan pencere) seçenek olarak çizildi.
- **Su yakın (ara ≤ 30 m):** su yüzeyi (şeridin iki yanına taşan dalgalı çizgi) parlar ve dalgası yana kayar; ≤ 10 m'de hızlanır, şeridin kenarı su rengine döner. Büyüme yok, yazı yok.
- **Okunaklılık:** iz 6 → 10 px, kontrast 2,0:1 → ~8,6:1; **sen = turuncu daire 18 px**, **rakip = açık eşkenar dörtgen 15 px** (renk + biçim); üst üste binince rakip izin soluna kayar (eksen bozulmaz); rakip farkı mini sayı (11 px); söndü = gri dörtgen içinde ×; Yarış'ta tepede damalı bitiş + bayrak.
- **Yer:** şerit menü düğmesinin 16 px altından **ekranın ortasına** kadar; alt yarıya (başparmak alanı) girmez. Bugün alt kenardan 96 px'e iniyor (şeridin ~%47'si alt yarıda).
- **Kural, protokol, Worker değişmez.** Çizim `kapRay` içinde; su yüksekliği istemcinin kendi `sim.water`'ından.

## 1 · Bugünkü şeridin dökümü

| Ne | Bugün | Kaynak |
|---|---|---|
| Öğe | `<div class="kap-ray" id="kapRay" aria-hidden="true"><i class="kr-sen"></i><i class="kr-rakip"></i></div>`, `pointer-events: none` | `index.html:45`, `css/arayuz.css:1739` |
| Konum | `right: 5px` (sağ güvenli alan **hesaba katılmıyor**), üst = menü düğmesinin altı + 10 px (`kapRayKur`), alt = `96px + safe-area-bottom` | `css/arayuz.css:1739`, `js/game.js:3418-3422` |
| Uzunluk | 360×640: 482 px · 375×667: 509 · 390×844: 686 · 430×932: 774 (üst 62 px, alt 96 px) | ölçüm |
| Başparmak alanı | şeridin **%46–48'i ekranın alt yarısında**; sağ başparmak şeridin altını örter | ölçüm |
| Genişlik ve renk | iz 6 px, `rgba(255,244,220,.22)` + 1,5 px koyu çerçeve. Gerçek oyunda iz rengi (72,76,69), duvar (20,28,27): **kontrast ~2,0:1** (WCAG grafik öğe eşiği 3:1) | `css/arayuz.css:1739`, `bugun-su-uzak-390.jpg` piksel ölçümü |
| Sen | 12 px dolu turuncu daire (`--s-kor`), 2 px koyu kenar, üstte (`z-index: 1`) | `css/arayuz.css:1741-1742` |
| Rakip | 12 px **içi boş** halka, 2,5 px `#dff3f6` + 1 px koyu hale | `css/arayuz.css:1743` |
| Ayrım | renk (turuncu / açık) + doluluk (dolu / boş). Biçim ikisinde de daire; 12 px'te boş halka ile dolu nokta küçük ve sık birbirine karışıyor | |
| Üst üste | ikisi aynı yükseklikte aynı noktaya çizilir, **sen rakibi tamamen örter** (aynı boy). Sudan Kaç ve 30 Saniye'de eşitken ikisi de tam ortada (%50) durur | `js/game.js:3425-3429`; `bugun-ust-uste-390.jpg` |
| Söndü | `opacity: .25`: koyu duvarda neredeyse kaybolur | `css/arayuz.css:1744` |
| Eksen | Yarış: 0–500 m doğrusal (`a.m / bitisM`). Sudan Kaç ve 30 Saniye: **ikinizin ortasına göre kayan pencere** (`gen = max(60, |a−b|·1,5 + 20)`): yalnız "kim önde" söyler, mutlak yükseklik ve ölçek yok | `js/game.js:3424-3426` |
| Ölçü | `a.m` / `b.m` = **ulaşılan en yüksek nokta** (`E.meters` → `topY`), anlık konum değil | `js/engine.js:1096` |
| Etiket, bitiş, su | **yok.** Yarış'ta tepe bitiş ama işareti yok; Sudan Kaç'ta su şeritte hiç yok | |
| Hareket | `transition: bottom .12s linear`; her karede `style.bottom` yazılır (yerleşim hesabı tetikler); hareket azaltmada geçiş kapalı | `css/arayuz.css:1741`, `:1768` |
| Ne zaman | maç başlayınca görünür (`kapBasla` → `kapRayKur`), sonuç kartında ve çıkışta gizlenir | `js/game.js:3213`, `:3102`, `:3485`, `:3548` |
| Suya uzaklık başka yerde | üst satırda "suya N m" çipi (`r-su`; < 4 m'de çerçeve su rengi). Ekran dışındaki rakip için tuvalde kenar oku "+312 m" (`drawRakip`) | `js/game.js:3436-3440`, `:3390-3415` |

**Gözlem (gerçek oyun, `bugun-*.jpg`):** şerit koyu duvarın üstünde ince, soluk bir çizgi; okunan tek şey turuncu nokta. Usta oyuncu 8. saniyede suyun 263 m üstündeyken (`bugun-su-uzak-390.jpg`) şerit bunu hiç söylemiyor; su yalnız çipte "274 m" yazısı. Su 9 m'ye yaklaştığında da (`bugun-su-yakin-390.jpg`) şerit aynı.

## 2 · Yaklaşım (iki seçeneğe ortak)

1. **Şerit küçük bir "kuyu kesiti":** dip başlangıç, tepe yukarısı; su dipten dolar, iki işaret üstünde. Yeni bilgi yazıyla değil, dolan su sütunuyla gelir (CLAUDE.md §3 "tırmanırken büyük yazı yok").
2. **Tek eksen:** su, sen ve rakip aynı metre ekseninde. Sudan Kaç'ta işaretler **anlık yükseklikle** (`startY − y`) çizilir, çünkü su anlık konumu yakar; böylece şeritteki su–sen aralığı üstteki "suya N m" çipiyle aynı sayıdır. Yarış ve 30 Saniye'de bugünkü gibi en yüksek nokta (`m`).
3. **His, yazı değil:** su yakınken yüzey çizgisi parlar ve dalgası yana kayar (salınım/kayma); büyüme ya da yakınlaşma yok. Tek mini sayı rakip farkı (11 px, ≤ 14 px kuralı); B'de ek olarak pencere dışındaki suyun uzaklığı.
4. **Başparmaktan uzak:** şerit ekranın üst yarısında biter. Dokunuş almaz (`pointer-events: none`), sağ güvenli alana göre içeri çekilir.
5. **Bot, canlı ve oda aynı çizim:** yalnız `M.oy.durum()`, `M.rakip.durum()` ve `sim.water` okunur (§7).

## 3 · Su: iki eksen seçeneği

Ölçek sorunu: su bugün 100–300 m geride kalabiliyor (Orta takviminde en büyük ara 105 m, İyi 313 m; canlıda iki güçlü oyuncu 700–1100 m; `docs/su-hizi-inceleme.md` §2). Denemedeki a2 takvimi arayı 64–152 m'ye indiriyor (§8).

### A · Sabit eksen (önerilen)

- **Eksen:** dip = 0 m (başlangıç), tepe = `max(60 m, 1,15 × en yüksek(sen, rakip, su))`. Tepe yalnız büyür (maç boyunca küçülmez), işaretler buna göre yavaşça aşağı kayar. Yarış'ta sabit 0–500 m, tepede bitiş.
- **Su:** dipten gerçek yüksekliğe kadar dolu sütun. Maç başında su 3–10 m aşağıda (eksen altında): dipte 3 px'lik su yine görünür ("su orada"). Su yükseldikçe sütun yukarı kayar.
- **Çizikler:** her 100 m'de küçük bir çizik (arası ≥ 14 px ise).
- Taslak sayılarıyla 390×844'te (iz 354 px): su uzak (tepe 380 m) 1 m ≈ 0,93 px, ara 156 m = 145 px; rakip çok önde (tepe 690 m) 30 m = 15 px; su yakın (tepe 512 m) ara 22 m = 15 px.

| Artı | Eksi |
|---|---|
| "Su dolmaya başlasın": sütun maç boyunca gerçekten dolar, 100–300 m'lik ara da 30–50 px'lik açık bir boşluk olarak okunur | Uzun maçta ölçek sıkışır: canlıda 1100 m'de 360×640'ta 30 m ≈ 6 px; yakınlığı yüzeyin parlaması taşır |
| Yarış (0–500) ile aynı model: dip başlangıç, yukarı ileri | Oyuncu ve rakip uzun maçta üst üste daha sık biner (17 px'ten yakın = ~33 m'ye kadar): yana kayma ile çözülür |
| Kamerayı tekrar etmez; "maçın bütünü" bilgisini verir | Tepe büyüdükçe işaretler hep yavaşça aşağı kayar (az, sürekli) |
| Pencere dışı durumu yok: sayı gerekmez | |

### B · Kayan pencere (oyuncu merkezli)

- **Pencere:** 80 m; sen her zaman dipten %40'ta (altında 32 m, üstünde 48 m). Çizikler her 10 m'de ve pencereyle birlikte kayar.
- **Su:** pencerenin içindeyse (ara ≤ 32 m) dipten yüzeye dolu; dışındaysa dipte 7 px'lik dolu dip + solunda mini sayı **"↓156 m"**.
- **Rakip pencere dışında:** dörtgen uçta durur, sayının önünde yön oku: **"↑+340"**.
- **Yarış:** B'de de 0–500 sabit (bitiş okunur kalsın diye); B yalnız Sudan Kaç (ve isterse 30 Saniye) içindir.

| Artı | Eksi |
|---|---|
| Ölçek hep aynı (390'da 1 m ≈ 4,4 px): yakınlık çok net, su pencereye girince (ara ≤ 32 m) "ekranda" eşiğiyle (≤ 30 m, su hızı incelemesi) örtüşür | Maçın ilk 20–25 sn'sinde (su çoğu zaman 50–300 m geride) şeritte su yalnız bir sayı: **"su dolmaya başlasın" görünmez**, dolma ancak son saniyelerde |
| Üst üste binme seyrek | Rakip de çoğu zaman pencere dışında: şerit iki sayıdan ibaret kalır; tuvaldeki "+312 m" kenar okunu tekrarlar |
| | Sen hep aynı yerde: kendi ilerlemen şeritte görünmez, kamerayı tekrar eder |
| | Yarış'ta başka eksen: iki mod iki farklı şerit |

### Neden A

İstek "su dolmaya başlasın"; bunu yalnız A gösteriyor. B'nin güçlü yanı (yakınlık) A'da yüzeyin parlamasıyla karşılanıyor; A'nın zayıf yanı (uzun maçta sıkışma) bugün yalnız canlıda ve en güçlü oyuncularda görülüyor, a/a2 takvimi seçilirse daha da azalır. Tek eksen modeli (Yarış = Sudan Kaç) öğrenmeyi de kolaylaştırır.

## 4 · Okunaklılık önerileri (A ve B ortak)

| Öğe | Bugün | Öneri | Neden |
|---|---|---|---|
| İz | 6 px, krem %22, kontrast ~2,0:1 | **10 px**, iç `rgba(21,17,42,.74)`, 2 px krem kenar `rgba(255,244,220,.72)` + 1,5 px koyu dış hale; kenar kontrastı ~8,6:1 | duvarda da suda da okunur |
| Yer | sağ 5 px, üst = menü + 10, alt 96 px | sağ `7px + safe-area-inset-right`, üst = menü + 16 px, **alt = ekranın ortası**; boy 252 / 265 / 354 / 398 px (360 / 375 / 390 / 430) | alt yarı başparmak alanı; düğmenin gölgesine değmez |
| Sen | 12 px turuncu dolu daire | **18 px** turuncu daire, 2,5 px koyu kenar, küçük krem parıltı noktası, alt gölge | en önemli işaret en büyük |
| Rakip | 12 px boş halka | **15 px açık eşkenar dörtgen** (`#dff3f6`), 2,5 px koyu kenar | biçim farkı (daire / dörtgen) renk körlüğünde de çalışır; açıklık farkı da var (turuncu ~0,35 / açık ~0,87 bağıl parlaklık) |
| Üst üste | sen rakibi örter | aralık < 17 px ise rakip izin **soluna 15 px kayar** (0,15 sn kayma); yükseklik ekseni bozulmaz | ikisi de her zaman görünür |
| Fark sayısı | yok | rakibin solunda 11 px Figtree 800, koyu dış çizgili: "+15", "−30" (≥ 3 m'de); söndüyse yok | Sudan Kaç çipinde rakibin metresi yok; ≤ 14 px kuralına uyar |
| Söndü | %25 saydam | gri-mor (`#6d6790`) dörtgen, içinde krem ×; söndüğü yükseklikte kalır, su üstünden geçer | silinmez, "nerede söndü" okunur |
| Su | yok | dipten dolu turkuaz sütun (oyundaki su renkleri), yüzey: izin iki yanına taşan 18 px dalgalı açık çizgi | gerçek suyun yüksekliği |
| Su yakın | yok | ara ≤ 30 m: yüzey parlar (0,9 sn gidip gelir) ve dalgası yana kayar; ≤ 10 m: 0,5 sn, iz kenarı su rengine döner; hareket azaltmada sabit parıltı | his; büyüme yok |
| Bitiş (Yarış) | yok | izin tepesinde damalı çizgi + solunda küçük sarı bayrak | hedef okunur |

## 5 · Durumlar

| Durum | A | B |
|---|---|---|
| Maç başı | iki işaret dipte yan yana, dipte ince su | sen %40'ta, su pencerenin içinde (3–10 m aşağıda), yüzey parlıyor (yakın) |
| Su uzak (ara 156 m) | sütun izin ~%46'sı, aralık açık | dipte dolu dip + "↓156 m" |
| Su yakın (ara 22 m) | yüzey sen işaretinin hemen altında, parlıyor | su pencerede, sen'in ~95 px altında, parlıyor |
| Üst üste | rakip sola kaymış | rakip sola kaymış |
| Rakip çok önde (+340) | rakip tepeye yakın, "+340" | rakip tepede durur, "↑+340" |
| Rakip söndü | gri ×, su üstünü geçmiş | gri × sütunun içinde |
| Yarış | 0–500, bitiş bayrağı, "+50" | aynı (B Yarış'ta A gibi) |

**Söndü durumu kısa sürer:** bot maçında ilk sönme maçı bitirir, sonuç kartı açılır ve şerit gizlenir; canlı ve odada karar sunucudan gelene dek (yarım saniye ile birkaç saniye) görünür. Yine de en çok o an "ne oldu" sorusu sorulur; işaret silinmemeli.

## 6 · Görüntüler (`docs/harita-seridi/`)

Ad düzeni `<eksen>-<durum>-<genişlik>.jpg`. Eksen: `bugun` (gerçek oyun), `bugun-taslak` (bugünkü şerit, taslakta gerçek CSS değerleriyle, A/B ile aynı sayılar), `a`, `b`. Durum: `mac-basi`, `su-uzak`, `su-yakin`, `ust-uste`, `rakip-onde`, `sondu`, `yaris`.

| Durum | Bugün (gerçek oyun) | Bugün (taslak) | A | B |
|---|---|---|---|---|
| mac-basi | 360, 375, 390, 430 | 390 | 360, 390 | 360, 390 |
| su-uzak | 360, 390 | 390 | 375, 390, 430 | 375, 390, 430 |
| su-yakin | 390, 430 | 390 | 390, 430 | 390, 430 |
| ust-uste | 375, 390 | 390 | 375, 390 | 375, 390 |
| rakip-onde | 390, 430 | 390 | 360, 390 | 360, 390 |
| sondu | (gerçek oyunda çekilemedi, aşağıda) | 360, 390 | 360, 390, 430 | 360, 390, 430 |
| yaris | — | 390 | 375, 390 | 375, 390 |

Yan yana karşılaştırma (bugün | A | B; her biri tam ekran yarım ölçek + şerit bölgesi 1:1): `karsilastir-<durum>-390.jpg`.

![Su yakın](harita-seridi/karsilastir-su-yakin-390.jpg)

![Su uzak](harita-seridi/karsilastir-su-uzak-390.jpg)

![Üst üste](harita-seridi/karsilastir-ust-uste-390.jpg)

![Rakip söndü](harita-seridi/karsilastir-sondu-390.jpg)

![Yarış](harita-seridi/karsilastir-yaris-390.jpg)

**Nasıl üretildi:**
- **Gerçek oyun (`bugun-*`):** yerel sunucu + headless Chrome, DevTools protokolüyle (Node'un yerleşik WebSocket'i). Adres `?kapisma=su&bot=N&tohum=4096&canli=0`; maç `KuyuDebug.kapFaz('mac')` ile başlatıldı, oyuncunun yerine `kap.mac.oyuncuBot = new KuyuKapisma.Bot(…)` oynadı, `KuyuDebug.kare` ile istenen ana ilerletildi. "Rakip çok önde"de iki tarafa Acemi su takvimi verildi (Usta–Efsane suyu Acemi oyuncuyu ilk saniyelerde yakıyordu). Gerçek koşunun sayıları taslak senaryolarından farklı (ör. su uzak = Usta oyuncu, ara 263 m).
  - Geçici Chrome profili kullanıldı (dil seçimi ve misafir adı oyunun kendi ekranından; profil iş bitince silindi). Ben localStorage'a yazmadım.
  - Üretim sunucularına istek gitmesin diye Chrome'da `*.workers.dev` ve Firebase kimlik alan adları kapatıldı (`--host-resolver-rules`), canlı eşleşme `?canli=0`.
  - **"Söndü" gerçek oyunda çekilemedi:** bot maçında ilk sönme maçı bitirir ve şerit gizlenir; bugünkü görünüş taslakta gerçek CSS değerleriyle (`bugun-taslak-sondu-*`).
  - Port 8769 başka bir oturumun sunucusundaydı; 8783 kullanıldı ve iş bitince kapatıldı.
- **Taslak (`bugun-taslak-*`, `a-*`, `b-*`):** `taslak.html` + headless Chrome `--screenshot`; PNG'ler PIL ile JPG'ye (kalite 85) çevrildi, PNG'ler silindi. Kuyu, HUD ve halkalar basit taklit (ölçüler `css/arayuz.css` HUD kurallarından, kamera `camTarget` gibi oyuncu %58'de, K = genişlik / 360).
- **Denetim:** her durum için şerit bölgesi büyütülüp bakıldı: menü düğmesiyle çakışma yok (arada 13 px); B'de "↓156 m" ile rakip sayısı çakışıyordu, rakip sayısı bir satır yukarı alındı; 360'ta işaretler ve yana kayan rakip duvar + 20 px içinde kalıyor.

## 7 · Uygulama planı (onaydan sonra; yalnız görüntü)

**Dokunulmayan:** `js/kapisma.js` (kural, `suHizi`, `Taraf`), `js/kapisma-ag.js` (protokol), `sunucu/` (Worker). Yeni olay türü, kayıt alanı, dil anahtarı yok (A'da metin yok; B'de yalnız sayı + "m").

| Dosya | Değişiklik |
|---|---|
| `index.html:45` | `#kapRay` içi: `<div class="kr-iz"><b class="kr-su"></b></div><i class="kr-yuz"></i><i class="kr-bitis"></i><i class="kr-rakip"></i><i class="kr-sen"></i><small class="kr-fark"></small>` (B ise `+ <small class="kr-sun">`). `aria-hidden` kalır (bilgi çiplerde). |
| `css/arayuz.css:1739-1744`, `:1768` | Bugünkü 6 kural yerine taslaktaki `.ray2` kuralları (`#oyunEkrani .kap-ray …`): `right: calc(7px + env(safe-area-inset-right, 0px))`, `bottom: 50%`, iz, su sütunu, yüzey + `@keyframes` (yalnız `background-position` ve `filter`), işaretler, `.yan`, `.sondu`, mini sayı, bitiş; `prefers-reduced-motion` bloğuna yüzey animasyonu kapatma. |
| `js/game.js` → `kapRayKur` (`:3418`) | Üst = menü + 16 px; `R.clientHeight`'ı oku, öğe başvurularını ve eksen tepesini `kap.ray = { L, sen, rk, su, yuz, fark, ust: 60, son: {} }` içinde tut; mod sınıfı (`su`, `yaris`, `otuz`) ve `yakin` sınıflarını sıfırla. `firstElementChild` / `lastElementChild` kullanımı kalkar. |
| `js/game.js` → `kapRay(a, b)` (`:3423`) | Yükseklikler: Sudan Kaç'ta anlık (`hA = (sim.startY − sim.p.y)/20`, `hB = (sim.startY − b.y)/20`), diğerlerinde `a.m`, `b.m`. Su: `hS = (sim.startY − sim.water)/20`. Eksen A: Yarış 0–`bitisM`; diğerleri tepe = `max(kap.ray.ust, 60, 1,15·max(hA, hB, hS))`. Konumlar `transform: translateY(px)` ile (bugünkü `bottom: %` her karede yerleşim hesabı yaptırıyor); su sütunu tam boy, `translateY` ile kayar. `|yA − yB| < 17` → `rk.classList.toggle('yan')`. Fark `round(hB − hA)` yalnız değişince yazılır. `ara = (sim.water − sim.p.y)/20` (çipteki sayı): `yakin` ≤ 30, `cok-yakin` ≤ 10. |
| `js/game.js` → `kapHud` (`:3432`) | Değişmez: `kapRay(a, b)` her karede çağrılıyor. İstenirse çipteki `r-su yakin` eşiği (< 4 m) şeritle uyumlu hale getirilir (açık soru). |

**Bot / canlı / oda:** üçü de aynı yoldan geçer. `M.rakip.durum()` bot (`BotKaynagi`) ve ağ (`AgKaynagi`) için aynı alanları verir (`y`, `m`, `sondu`); su her istemcide kendi sim'inden (`sim.water` = `M.oy.s.water`), iki tarafta da yalnız saate bağlı (ortak su), ağdan su gelmez.
- Ağda rakip en az `GECIKME` 0,8 sn geriden çizilir (`js/kapisma-ag.js:30`). Su ise şimdiki saatte. Maç sonunda su 20–40 m/sn ise rakip işareti 16–32 m "suyun altında" görünebilir. Çözüm (yalnız çizim): rakip sönmediyse işareti `max(hB, hS)`'de tut.
- Ağda oyuncu sönünce sim durur (`oySon`), su da donar; 0,8 sn sonra sonuç kartı şeridi gizler (`kapAgSonuc`). Ek iş gerekmez.

**Deneme:** `node tools/kontrol.js`; tarayıcıda `?kapisma=su&bot=1&canli=0`, `?kapisma=yaris&bot=1&canli=0` ve 30 Saniye; 360×640, 375×667, 390×844, 430×932; hareket azaltma açık; çentikli ekranda güvenli alan. Mekanik değişmediği için bot/denge araçları gerekmez.

## 8 · Riskler

| Risk | Etki | Önlem |
|---|---|---|
| A'da uzun maç ölçeği (canlı, 1000+ m) | 30 m birkaç piksele iner | yakınlık yüzey parlamasıyla; gerekirse eksen tepesi yerine "su ile en yüksek arası" pencereye geçiş (açık soru 5) |
| Şerit kısalıyor (alt yarıdan çıkıyor) | 360×640'ta 482 → 252 px; Yarış'ta 1 m ≈ 0,5 px | Yarış'ta yine okunur (bitiş + fark sayısı); onay sorusu |
| Mini sayılar oyun alanına taşar | 360'ta sağ kenardan ~60 px'e kadar (yalnız sayı, dokunuş almaz) | yalnız ≥ 3 m'de, 11 px; halkayı örtmesi kısa süreli |
| Ağ gecikmesi | rakip suyun altında görünebilir | §7'deki sınırlama |
| Sürekli kayan eksen (A) | işaretler hep biraz aşağı kayar | tepe yalnız büyür; `transition` 0,12 sn |
| Performans | her karede birkaç stil yazımı | `transform` + yalnız değişince metin; bugünkünden ucuz (bugün `bottom: %`) |
| Su hızı kararı değişirse (a / a2) | ara küçülür | A ve B ikisi de etkilenmez; A daha da iyi okunur |

## 9 · Açık sorular (Fable / Törehan)

1. **Eksen:** A (önerilen) mı, B mi?
2. **Şerit boyu:** ekranın ortasında bitmesi (başparmak alanına girmemesi) uygun mu, yoksa bugünkü gibi uzun mu kalsın?
3. **Fark sayısı:** her modda mı, yalnız Sudan Kaç'ta mı? (Yarış çipinde rakibin metresi zaten yazıyor.)
4. **Yakınlık eşikleri:** 30 m (parlama) ve 10 m (hızlı + kenar rengi) uygun mu? Eşik geçilince kısa bir ses ya da titreşim eklensin mi (yazı yok)? Çipin "yakın" rengi (< 4 m) de bu eşiklere çekilsin mi?
5. **30 Saniye:** A ekseni mi, bugünkü "ikinizin ortası" penceresi mi? (Su yok; kazanan puan, şerit yalnız yüksekliği gösterir.)
6. **Uzun canlı maçlar:** A'da eksen 1000 m'yi geçerse alt sınırı yukarı çekmek (dip = en düşük ilgi noktası − pay) istenir mi? Bu, "dolma" hissini azaltır.

## 10 · Taslağı açma

Yerel sunucu proje kökünde (`python -m http.server <port>`), sonra:

```
docs/harita-seridi/taslak.html?galeri=1
docs/harita-seridi/taslak.html?eksen=a&durum=su-yakin&w=390&h=844
docs/harita-seridi/taslak.html?eksen=b&durum=su-uzak&w=360&h=640
docs/harita-seridi/taslak.html?eksen=bugun&durum=ust-uste&w=430&h=932
```

Durum sayıları `taslak.html` → `DURUMLAR` (metre; su hızı incelemesindeki Orta takvimine dayanır). Taslak localStorage kullanmaz; ağ isteği yalnız Google Fonts.
