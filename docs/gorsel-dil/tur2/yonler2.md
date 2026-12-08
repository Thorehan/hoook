# Görsel dil · 2. tur (Görev 13b) · D Sade · E Çıra sahnede · F Kuyunun ağzı

Pano: [pano2.html](pano2.html) (Pages'te `https://thorehan.github.io/hoook/docs/gorsel-dil/tur2/pano2.html`, İngilizce örnek `pano2.html?dil=en`).
Görseller: `d|e|f-ana-390.jpg`, `d|e|f-ana-360.jpg`, `d|e|f-ikon.jpg`, `d|e|f-dugme.jpg`, `d-ana-390-en.jpg`, `e-ana-390-en.jpg`, `karsilastir-ana-390.jpg`.
1. turun A/B/C dosyalarına dokunulmadı. Oyun koduna (js/, css/, index.html) dokunulmadı.

İstenen üç ilke: **sade ve modern · karakter merkezli · masalsı ve atmosferik.** Üç yön bu üç ilkeyi farklı ağırlıklarla taşır: D sadeliği, E karakteri, F atmosferi öne koyar. Üçü de diğer ikisini sıfıra indirmez.

---

## 0 · 1. turdan ne değişti, dört şikâyet nasıl karşılandı

| Şikâyet (1. tur) | 2. turda ne yapıldı |
|---|---|
| **1 · Üçü birbirine benziyordu** (aynı yerleşim, yalnız boya) | Her yönün **iskeleti ayrı**: D solda dev tipografi + sağda kemer pencere + tek satır şerit; E ekranın %40'ı Çıra, yanlarda madalyon girişler, alt pass şeridi; F tam ekran sahne, arayüz neredeyse yok, girişler kayaların içinde, OYNA bir ışık havuzu. Alt sekme çubuğu bile üçünde farklı (D yalnız seçili etiketli ince çizgi, E yükseltilmiş orta halka, F buzlu cam). Karşılaştırma: `karsilastir-ana-390.jpg`. |
| **2 · İkonlar genel, ikon paketi gibiydi** | Dişli, araba, kupa yok. Her ikon kuyu dünyasından bir nesne (kova, askı, makara, ip düğümü, fener, ateşböceği…) ve **her yönün kendi yapım kuralı** var (aşağıda tek cümleyle). 24 px sürümleri ayrı çizildi, gerektiğinde sadeleştirildi. |
| **3 · Ucuz, amatör duruyordu** | Her yön için "ucuz durmasın" listesi uygulandı ve aşağıda işaretlendi: tek ışık yönü, tek vurgu rengi, 3–4 yazı boyu, 4/8 ızgara, tek gölge kuralı, kutuya hapsedilmiş öğe yok. **Gerçek oyun görüntüsü** (oyunun kendi ana sahne tuvalinden yakalandı) ve **gerçek Çıra çizimi** (`js/karakter.js` + `game.js` → `korCiz`, sayfa açılırken canlı okunuyor) kullanıldı; taklit karakter çizilmedi. |
| **4 · Ana ekran yerleşimi kötüydü** | Her yönde ekranda **tek bir odak** var (D: büyük bölüm numarası, E: Çıra, F: ışık). OYNA başparmak bölgesinde, en altta sekme çubuğunun hemen üstünde. Günlük/Haftalık/Görev/Ödül dört ayrı kart yerine D'de tek satır şerit, E'de yan madalyonlar, F'de sahneye gömülü taşlar. 360×640'ta öğeler sıkışmıyor, büyüklükler kısalığa göre ayarlanıyor (d/e/f-ana-360.jpg). |

Hareket: her yönün 3–4 sn açılışı ve OYNA'ya basma tepkisi panoda canlı ("Bütün açılışları yeniden oynat"). Büyüme/yakınlaşma yok; kayma, salınım, belirme var. `prefers-reduced-motion` açıkken açılış ve sürekli hareketler kapanır, son kare doğrudan görünür.

---

## D · Sade

### İskelet

```
┌──────────────────────────────┐
│ ◦ 1240 ates   ◦ 85 altın   ◌ │  ← ince üst satır (para + ayar)
│                              │
│ MADEN · 4. BÖLGE    ╭──────╮ │
│                     │ ░░░░ │ │
│ 34                  │ ░Ç░░ │ │  ← sol: dev numara, başlık, 3 madalya noktası
│ Makara              │ ░│░░ │ │     sağ: kemer pencere = gerçek oyun sahnesi
│ ● ● ○               │ ░░░░ │ │     + iplikte asılı gerçek Çıra
│                     ╰──────╯ │
│ ─────────────────────────────│
│ Günlük · Haftalık · Görev · Ödül │ ← tek satır şerit (4 hücre, ≥44 px)
│ ┌──────────────────────────┐ │
│ │          OYNA            │ │  ← tam genişlik, 64 px
│ └──────────────────────────┘ │
│  ─    ─    ━━OYNA━━   ─   ─  │  ← ince sekme çubuğu, yalnız seçili etiketli
└──────────────────────────────┘
```

### İkon kuralı (tek cümle)
**Her ikon tek kalınlıkta, tek parça bir ipten çizilir ve en az bir ucu kanca kıvrımıyla biter; vurgu olarak en çok bir nokta eklenebilir.**

24 px'te çizgi 3,5 birim (48 px'te 2,75), iç detaylar atılır. Örnekler: OYNA kancadan çıkan üçgen; Market kulpu kanca olan kova; Koleksiyon askı; Yarışma bir kirişten sarkan iki kanca; Ayarlar makara; Görev ip düğümü; Ödül/pass fener.

### Artılar
- En temiz, en "modern uygulama" duran yön; okunurluk en yüksek, Türkçe uzun sözcüklerle en rahat.
- En ucuz ve en düşük riskli uygulama; düşük donanımlı Android'de sorun beklenmez.
- Bölüm numarası ilerleme hissini ana ekrana taşıyor (Hikâye ana oyun olduğu için uygun).

### Eksiler
- "Masalsı ve atmosferik" ilkesini en az karşılayan yön; çocuk/genç kitlede "sıkıcı" okunabilir.
- Çizgi film oyun içiyle arasında ton farkı var (oyun parlak, D kâğıt rengi ve editoryal).
- Çıra küçük, pencerenin içinde; "karakter merkezli" ilkesi zayıf.
- Ayarlar (makara) ikonu setin en zayıfı; 24 px'te daire gibi okunabiliyor.

### Ucuz durmasın listesi
- [x] Tek ışık yönü: gölge yok, düz yüzey; pencere içi oyun görüntüsünün ışığı olduğu gibi.
- [x] Tek vurgu (#d64a12 kor turuncusu) + nötrler (#f3efe7 zemin, #17151b mürekkep, #5e5a63 ikincil).
- [x] Yazı boyu: 128 (numara; kısa ekranda 96) · 26 · 15 · 12; satır yüksekliği sabit.
- [x] 4/8 ızgara (kenar 24, aralıklar 8/16/24).
- [x] Tek derinlik kuralı: derinlik yok, yalnız 1 px çizgiler.
- [x] Kutuya hapsedilmiş öğe yok: şerit hücreleri çizgiyle ayrılır, kart yok.
- [x] Gerçek oyun görüntüsü (kemer pencere) ve gerçek Çıra.

### Uygulama maliyeti
**3–4 görev oturumu:** (1) tasarım belirteçleri + yazı tipleri + ana ekran iskeleti, (2) ikon setinin `js/ikon.js`'e taşınması, (3) diğer ekranlar (Market, Koleksiyon, Yarışma, Profil) aynı dile, (4) 4 ekran boyutunda tarama ve düzeltmeler.

### Risk
- Performans: düşük (statik, tek görüntü, küçük animasyon).
- Okunurluk: düşük risk.
- Oyuna uyum: **orta**: oyunun parlak çizgi filmiyle (İstişare 4 kararı) ve "Askıda Menü" diliyle ton çatışması var.

### Referanslar
- Alto's Odyssey · https://apps.apple.com/app/id1182456409 · boşluk, tek odaklı sade menü, yazıyı sahnenin üstüne bırakma.
- Monument Valley 3 · https://apps.apple.com/us/app/monument-valley-3/id6443563379 · bölüm tipografisi, ekranda tek odak.
- Mini Metro · https://apps.apple.com/app/mini-metro/id837860959 · katı ızgara, tek vurgu rengi, ikon yerine çizgi dili.

---

## E · Çıra sahnede

### İskelet

```
┌──────────────────────────────┐
│ (Ç) Törehan  ◦1240  ◦85   ≡  │  ← üst: profil + paralar
│  ◎Günlük¹        ╱╲     ◎Lig │
│                 ╱  ╲     4.  │
│  ◎Görev        ╱ ÇÇ ╲   ◎Dolap│  ← yanlarda küçük madalyon girişler
│   1/3         ╱ ÇIRA ╲       │
│               ╲ bere  ╱      │  ← ortada ~%40: ışık konisi + büyük Çıra
│                pelerin       │     (nefes, göz kırpma, ip salınımı,
│              ─── sahne ───   │      parmağı izler; dokun → Koleksiyon)
│ ┌[buz]─ Kış Işığı ── 12/30 ─┐│  ← pass şeridi, belirgin
│ ╭────────────────────────────╮│
│ │      OYNA · Bölüm 34       ││  ← 76 px hap düğme
│ ╰────────────────────────────╯│
│  ▭   ▭   (◉ OYNA)   ▭   ▭    │  ← sekme çubuğu, ortası yükseltilmiş halka
└──────────────────────────────┘
```

### İkon kuralı (tek cümle)
**Her ikon bir halkaya asılı, koyu konturlu (#1a0f2e), dolu bir nesnedir; asma halkası ve kısa ip her ikonda aynı yerdedir ve nesne sanki o halkadan sallanıyormuş gibi hafif sağa ağırlık verir.**

Bu, mevcut "Askıda Menü" dilinin (asılı etiketler) ikon düzeyinde devamı. 24 px'te ip kısalır, iç çizgiler atılır, halka kalır.

### Artılar
- "Karakter merkezli" ilkesini en güçlü karşılayan yön; Çıra canlı, dokunulabilir, kozmetik doğrudan ana ekranda görünüyor → Market/Koleksiyon ve pass'e en çok satış baskısı yapan düzen (hybrid-casual mantığı: Stumble Guys, Brawl Stars).
- İstişare 4–5 kararlarıyla (parlak çizgi film, Askıda Menü, kozmetik + sezon şeridi) en uyumlu yön; geçiş en az sarsıntılı.
- Pass şeridi ve takı hep görünür; Kış Işığı / Buz Feneri sezonlarını vitrin gibi taşır.

### Eksiler
- Oyunun mevcut takı çizimleri (`karakter.js`) oyun içi küçük boyut için yapılmış; kahraman boyutunda (r=80) kaba duruyor. Atkı dikdörtgeni özellikle kötüydü, panoda pelerin + bere seçildi. Yayına girmeden önce takıların büyük boyut için yeniden çizilmesi gerekir.
- Ekranda en çok öğe olan yön; 360×640'ta Çıra küçülüyor (r=56), madalyonlar sıkışmaya yakın.
- Para ikonları (ateşböceği sarı-yeşil, altın sarı) malzeme rengi taşıyor; "tek vurgu" kuralının bilerek bırakılmış istisnası.

### Ucuz durmasın listesi
- [x] Tek ışık yönü: yukarıdan gelen spot (koni) ve her öğede aynı yönde alt "taban" gölgesi.
- [x] Tek vurgu (#ff7a2f kor) + nötrler (#120e1f zemin, #241d3a panel, #f6eedd krem, #b7afc9 soluk). İstisna: para ikonlarının malzeme rengi ve karakterin kendi renkleri.
- [x] Yazı boyu: Baloo 2 32 · 20, Figtree 15 · 12; satır yüksekliği sabit.
- [x] 4/8 ızgara.
- [x] Tek derinlik kuralı: bulanık gölge yok, yalnız 0 4 px katı koyu "taban" gölgesi.
- [x] Kutuya hapsedilmiş öğe yok: girişler madalyon, Çıra çerçevesiz sahnede.
- [x] Gerçek oyun görüntüsü (bulanık arka plan) ve gerçek Çıra + gerçek takı çizimleri.

### Uygulama maliyeti
**4–5 görev oturumu:** (1) iskelet + belirteçler + yazı tipleri, (2) büyük Çıra sahnesi (nefes, göz, ip, parmak takibi, dokun → Koleksiyon), (3) ikon setinin taşınması, (4) takıların kahraman boyutunda yeniden çizimi (en az sezonun takıları), (5) diğer ekranlar + 4 boyutta tarama.

### Risk
- Performans: **orta-düşük** (tek tuval, tek karakter; bulanık arka plan bir kez çizilip saklanırsa sorun beklenmez).
- Okunurluk: düşük-orta (koyu zeminde krem yazı iyi; madalyon etiketleri 12 px, sınırda).
- Oyuna uyum: **yüksek** (mevcut dil ve iş modeliyle aynı yönde). Asıl risk takı çizimlerinin büyük boyutta kalitesi.

### Referanslar
- Stumble Guys · https://apps.apple.com/us/app/stumble-guys/id1541153375 · karakter ana ekranın ortasında, dokununca kişiselleştirme.
- Subway Surfers · https://apps.apple.com/us/app/subway-surfers/id512939461 · bekleyen canlı karakter, OYNA altta tek büyük düğme.
- Brawl Stars · https://apps.apple.com/us/app/brawl-stars/id1229016807 · karakter merkezli merkez, yan girişler, pass şeridi her zaman görünür.

---

## F · Kuyunun ağzı

### İskelet

```
┌──────────────────────────────┐
│ ( ◦1240 )( ◦85 )       ( ≡ ) │  ← buzlu cam çipler, küçük yazı
│     ·   ☾      ·    ·        │
│   ╭─────────────────────╮    │  ← gökyüzü: kuyunun ağzı (taş halka),
│  (   ·  yıldız  ·  ay    )   │     ay, yıldızlar, ince sis
│   ╰──────────╥──────────╯    │
│       ░░░░░  ║  ░░░░░        │  ← ışık huzmeleri + toz + ateşböcekleri,
│      ░░░░░░  Ç  ░░░░░░       │     Çıra ağızdan ipiyle aşağı iniyor
│  ▓▓▓ ░ derin kuyu (gerçek    │
│  ▓G▓   oyun görüntüsü) ░ ▓H▓ │  ← kayalara gömülü taş girişler
│  ▓▓▓      ╭─────────╮   ▓▓▓  │     (Günlük, Haftalık, Görev, Ödül)
│  ▓Gö▓    (  OYNA     )  ▓Ö▓  │  ← OYNA = ışık havuzu ("Aşağı in")
│           ╰─────────╯        │
│ [ ▭    ▭    ●    ▭    ▭ ]    │  ← buzlu cam sekme çubuğu
└──────────────────────────────┘
```

Katmanlar (önden arkaya): kaya silüetleri → sis → tuval (huzme, toz, ateşböceği, Çıra) → gökyüzü ağzı → gerçek oyun görüntüsü. Parmakla ve kendiliğinden hafif paralaks.

### İkon kuralı (tek cümle)
**Her ikon aynı alev-damlası siluetidir, nesne bu siluetin içinden oyulmuş (boşluk) olarak okunur; etkin ikon sıcak ışıkla dolar, edilgen ikon soğuk ve sönüktür.**

Bu kuralla ikonlar sekme çubuğunda "yanan/sönük kor" gibi davranır; seçili olan, ışığın kendisidir. 24 px'te oyuk çizgiler kalınlaştırıldı.

### Artılar
- "Masalsı ve atmosferik" ilkesini tek başına karşılayan yön; ilk açılışta en güçlü duygu, mağaza görsellerinde en ayırt edici görünüm.
- Arayüz en az yer kaplıyor; dünya ana ekranın kendisi. OYNA'nın "aşağı in" olması oyunun öyküsüyle örtüşüyor (Çıra kuyuya iner).
- İkon kuralı çok sahiplenilebilir (Hoook'a özgü), başka oyunda karşılaşılmaz.

### Eksiler
- Kuyunun ağzı (taş halka + gökyüzü) bazı bakışlarda "lomboz / uçan daire" gibi okunabiliyor; boyanmış bir arka planla çözülür, kodla sınırlı.
- Küçük, ince yazı + koyu, hareketli zemin: okunurluk en zayıf yön; uzun Türkçe etiketlerde cam çipler genişliyor.
- Kozmetik ve pass en az görünür; satış tarafı zayıf (Çıra küçük ve uzakta).
- Alev-damlası ikonlar birbirine benzer siluet taşıdığı için yalnız iç oyukla ayrışıyor; 24 px'te ayırt etme diğer yönlerden zor.

### Ucuz durmasın listesi
- [x] Tek ışık yönü: yukarıdan, kuyunun ağzından (huzmeler, kayaların üst kenar ışığı, ışık havuzu hep aynı kaynaktan).
- [x] Tek vurgu (#ffc46b ışık) + nötrler (#e9eef6 metin, #9fb0c8 soluk, soğuk laciverler).
- [x] Yazı boyu: Fraunces 28 · Figtree 17 · 13 · 11; satır yüksekliği sabit.
- [x] 4/8 ızgara.
- [x] Tek derinlik kuralı: derinlik yalnız katmanlarla (sis + bulanıklık + paralaks); arayüzde gölge yok, cam (rgba(12,18,32,.46) + 14 px bulanıklık).
- [x] Kutuya hapsedilmiş öğe yok: girişler kayaların içinde, OYNA bir ışık havuzu.
- [x] Gerçek oyun görüntüsü (kuyunun derini) ve gerçek Çıra.
- [ ] İstisna: `backdrop-filter` (cam) eski Android'de yok ya da yavaş; aşağıdaki hafif sürüm notuna bakın.

### Eski Android için hafif sürüm (öneri)
- `backdrop-filter` desteklenmiyorsa ya da cihaz zayıfsa cam yerine düz yarı saydam renk (rgba(12,18,32,.78)).
- Parçacıklar (toz + ateşböceği) ~40 → 10–15; huzmeler her karede değil, bir kez çizilip saklanır.
- CSS `filter: blur()` kullanılmaz; sis önceden çizilmiş bir görüntü olur.
- Arka plan (ağız + kayalar + sis) tek statik görüntüye önceden işlenir; yalnız Çıra ve birkaç ateşböceği canlı.
- Paralaks kapanır (yalnız yavaş kendiliğinden kayma kalabilir).
- Seçim: ilk açılışta birkaç saniyelik kare süresi ölçümü (`js/olcum.js` benzeri) ve Ayarlar'da "Hafif görünüm" anahtarı.

### Uygulama maliyeti
**6–7 görev oturumu + telefonda performans ölçümü:** (1) katmanlı sahne + belirteçler, (2) ışık/toz/ateşböceği tuvali + Çıra'nın inişi, (3) cam arayüz + sekme çubuğu, (4) ikon setinin maske tekniğiyle taşınması, (5) hafif sürüm + otomatik seçim, (6) diğer ekranlar aynı dile, (7) düşük donanımlı Android'de ölçüm ve düzeltmeler.

### Risk
- Performans: **yüksek** (bulanıklık, cam, parçacıklar, paralaks; oyunun kendisi de tuvalde çalışıyor, menüden oyuna geçişte bellek).
- Okunurluk: **orta-yüksek** (ince yazı, hareketli koyu zemin).
- Oyuna uyum: orta (öykü ve "aşağı in" çok uyumlu; ama oyunun parlak çizgi film stiliyle ton farkı var, Market/Koleksiyon ekranlarında cam dili yorabilir).

### Referanslar
- Sky: Children of the Light · https://apps.apple.com/app/sky/id1462117269 · ışık hem rehber hem arayüz, çok ince UI.
- GRIS · https://apps.apple.com/us/app/gris/id1445379072 · katmanlı atmosfer, neredeyse arayüzsüz sahne.
- Alto's Odyssey: The Lost City (Remastered) · https://apps.apple.com/app/id1538650027 · paralaks katmanlar, gökyüzü geçişleri, sahne üstünde ince yazı.

---

## Ortak notlar

### Yazı tipleri (taslakta Google Fonts'tan; hepsi SIL Open Font License 1.1)
| Yazı tipi | Nerede | Lisans |
|---|---|---|
| Bricolage Grotesque | D başlık ve numara | OFL 1.1 |
| Baloo 2 | E başlık ve düğme | OFL 1.1 |
| Fraunces | F başlık (italik) | OFL 1.1 |
| Figtree | Üç yönde gövde yazısı | OFL 1.1 |

Uygulamada yazı tipleri depoya konup yerelden yüklenmeli (Capacitor paketi çevrimdışı çalışmalı; Google'a istek gitmemeli). OFL ticari kullanıma ve gömmeye izin verir, lisans metni yazı tipiyle birlikte konur. Türkçe karakterler (ğ, ş, ı, İ) dördünde de var; panoda denendi.

### Boyanmış görsel önerisi (yalnız öneri; hiçbir şey alınmadı, üretilmedi)
Kodla çizim E ve F'de sınırına geldi. Seçilen yön E ya da F olursa şunlar boyanmış görselle belirgin biçimde iyileşir:
- **E:** Çıra'nın kahraman boyutunda (≈ 512 px) temel pozu + sezonun 6–8 takısı ayrı katman, sahne zemini. Serbest çizerle yaklaşık **200–450 $ (≈ 9.000–20.000 TL)**.
- **F:** kuyunun ağzı + kayalar + derinlik için 3–4 katmanlı arka plan (paralaks katmanlı teslim). Yaklaşık **250–600 $ (≈ 11.000–27.000 TL)**.
- Kur varsayımı: 1 $ ≈ 45 TL; fiyatlar serbest çalışan piyasası için kaba aralık, teklif alınmadan kesin değil. Proje kuralı gereği Törehan'ın onayı olmadan hiçbir harcama yapılmaz.

### Yöntem (nasıl üretildi)
- Görüntüler, geçici profilli görünmez Chrome ile alındı; `*.workers.dev`, Firebase ve Google kimlik alan adları tarayıcıda engellendi, adres `?olcum_gonder=0&canli=0` ile açıldı. Kalıcı tarayıcı profili kullanılmadı.
- Yerel sunucu 8785 portundaydı, iş bitince kapatıldı.
- Oyun görüntüsü (`img/oyun-ana-sahne.jpg`) oyunun kendi ana sahne tuvalinden yakalandı. Çıra `js/karakter.js` ile çiziliyor; `korCiz` her açılışta `js/game.js` içinden canlı okunuyor (okunamazsa sayfa içindeki kopyaya düşer; panonun altında hangisinin kullanıldığı yazar).
- Görseller JPG, kalite 85, DPR 2 (karşılaştırma DPR 1). Klasör toplamı ≈ 1,4 MB.
- Dokunma alanları ve taşmalar bir betikle tarandı: üç yönde de tıklanabilir her öğe ≥44 px, metin taşması yok.

---

## Öneri

**Karışım: iskelet E, disiplin D, an F.** Tek yön seçilecekse **E**.

Gerekçe:
1. Ana ekranın işi oyuncuyu OYNA'ya ve kozmetik/pass'e götürmek. Bunu en iyi E yapıyor; karakter merkezli istek doğrudan karşılanıyor ve İstişare 4–5 kararlarıyla (çizgi film, Askıda Menü, sezon şeridi) aynı yönde.
2. E'nin zayıf yanı "kalabalık ve ucuz" durma riski. Buna **D'nin disiplini** uygulanmalı: D'nin yazı ölçeği (3–4 boy), 4/8 ızgarası, tek satır görev şeridi (E'deki dört madalyon yerine D'nin ince şeridi denenebilir) ve D'nin yalnız seçili etiketli sekme çubuğu.
3. **F'nin atmosferi** ana ekranda sürekli değil, **anlarda** kullanılmalı: OYNA'ya basınca ışık huzmesi ve Çıra'nın kuyuya inişi (menü → oyun geçişi), sezon açılışı, bölge geçişi. Böylece masalsı his gelir, performans ve okunurluk riski ana ekrana taşınmaz.
4. İkon kuralı olarak **E'nin "halkaya asılı dolu nesne" kuralı** (oyun içiyle ve Askıda Menü'yle uyumlu, 24 px'te en sağlam). D'nin ip-kanca kuralı ikinci aday; daha modern ama oyunun parlaklığına daha uzak.

Tahmini maliyet: E (4–5 oturum) + F geçiş anı (1–2 oturum) ≈ **5–7 görev oturumu**; boyanmış takı/sahne alınırsa takı oturumu kısalır.

---

## Açık sorular (Törehan'a; burada karara bağlandı, gerekçesiyle)

1. **E'de yan madalyonlar mı, D'nin tek satır şeridi mi?** Panoda madalyon. Karar: önce madalyonla başla (Çıra sahnesiyle bütün), 360×640'ta sıkışırsa şeride geç.
2. **Çıra'ya dokununca Koleksiyon mu, Market mi?** Görev tanımına uyularak Koleksiyon; Market'e alt sekmeden gidiliyor.
3. **Takılar büyük boyut için yeniden çizilsin mi (kod mu, boyanmış mı)?** E seçilirse kaçınılmaz; önce kodla bir sezonun takıları denenir, yetmezse boyanmış öneri devreye girer.
4. **F'nin "aşağı in" geçişi oyunun kendi açılışıyla nasıl birleşir?** Bu turda yalnız ana ekrandaki basma tepkisi yapıldı; oyuna gerçek geçiş ayrı bir görevde.
5. **Yazı tipi:** E'de Baloo 2, Askıda Menü'deki Lilita One'ın yerini alsın mı? Taslakta Baloo 2 seçildi (Türkçe karakterleri ve ağırlık seçenekleri daha geniş); Lilita One'la yan yana karşılaştırma yapılmadı.

## Bilinen eksikler

- Yalnız ana ekran, 12 ikon ve birincil düğme yapıldı; Market, Koleksiyon, Yarışma, Profil, Ayarlar, sonuç kartları bu turda yok.
- Oyunun takı çizimleri kahraman boyutunda kaba (E'nin en büyük açığı); panoda en iyi duran ikili (bere + pelerin) seçildi.
- E ve F ikonları 24 px'te D'ye göre zayıf; D'nin Ayarlar (makara) ikonu setin en zayıf ikonu.
- Kontrast, düz zeminlerde yeterli; F'nin hareketli/geçişli zemininde ve E'nin bulanık zemininde ölçülmedi.
- Performans gerçek telefonda ölçülmedi (özellikle F); masaüstü Chrome'da akıcı.
- Yazı tipleri taslakta Google'dan yükleniyor; uygulamada yerele alınmalı.
- Referanslar mağaza sayfası araması ile doğrulandı, görüntüleri tek tek incelenmedi; gameuidatabase.com otomatik erişimi engellediği için oradan bağlantı verilemedi (aramada da sayfaları çıkmadı).
- F'deki kuyunun ağzı bazı bakışlarda "lomboz / uçan daire" gibi okunabiliyor; kodla tam çözülemedi.
- Android geri tuşu, yükleniyor/boş/hata durumları yalnız düğme düzeyinde gösterildi (4 durum), ekran düzeyinde gösterilmedi.
