# İstişare 8 · Game Design değerlendirmesi (29/11/2026)

> Törehan'ın istişaresi, Claude ile (v0.98 üzerinden). **Törehan bütün sınıflandırmayı onayladı (29/11).** Devir o gün Törehan'a döndü; iş listesi buradan yürür.
> Ana fikir: oyunu büyütmek değil, mevcut oyunu tamamlanmış ve tatmin edici bir ürün yapmak. Sıra: P0 → P1 → P2. Her madde ayrı sürüm; her sürümden sonra telefonda denenir.
> ⚑ işaretli maddelerde (online, ekonomi, oynanış çekirdeği) yön onaylandı; ayrıntı seçimi (birden çok yol varsa) uygulamadan önce Törehan'a sorulur.

## Karar filtresi (bundan sonra her yeni mekanik ve sistem için)

1. Oyundaki hangi problemi çözüyor?
2. Oyuncuya yeni bir deneyim sunuyor mu?
3. Mevcut mekaniklerle etkileşimi var mı?
4. Tekrar oynanabilirliği artırıyor mu?
5. Geliştirme maliyetine değiyor mu?
6. Mevcut dengeyi bozma ihtimali var mı?

Sınıflar: **P0** mutlaka yapılmalı · **P1** yüksek değerli iyileştirme · **P2** opsiyonel · **Red** eklenmemeli. Yalnız içerik eklemek için mekanik geliştirilmez.

## Karar tablosu

| Sınıf | Madde | Neden |
|---|---|---|
| **P0** | 1 · Harita kamerası | Göz yoruyor; her oyuncu her gün görüyor |
| **P0** | 2 · Puan doğrulama, tablo herkese açılmadan önce ⚑ | Rekabetin sürdürülebilirliği |
| **P0** | 3 · Ucuz Android telefonda performans ölçümü | Ölçülmeden yayına çıkılmaz |
| **P1** | 4 · Sistem sadeleştirme (kıvılcım/ateşböceği, yıldız/madalya/ışık yolu) ⚑ | Anlaşılırlık |
| **P1** | 5 · Kademeli açılış | Yeni oyuncu ilk dakikada boğulmasın |
| **P1** | 6 · Bölge sonu anı | İlerleme hissi |
| **P1** | 7 · İkinci yolculuk çeşitliliği ⚑ | "Aynı bölüm, daha zor" hissi |
| **P2** | 8 · Kıl payı anı (yalnız his) | Ucuz akrobat hissi, dengeye dokunmaz |
| **P2** | 9 · Ana ekranda "Bugün" kartı | Günlük iş yorgunluğunu azaltır |
| **P2** | 10 · Az oyunculu lig: geçmiş koşuların hayaletleri ⚑ | Erken dönemde rekabet boş kalmasın |
| **Red** | Akrobat itişi (suya yaklaşınca yükseğe çıkmak) | Hatayı ödüllendirir, Günlük/Haftalık'ta istismar edilir |
| **Red (şimdilik)** | Yeni çekirdek mekanik | 14 öğe var; sorun miktar değil çeşitlilik ve anlaşılırlık. Sonraki kuyu paketinde yeniden bakılır |

## P0 · Mutlaka

### 1 · Harita kamerası ✅ (v0.99, 29/11; telefonda deneme bekliyor)
**Sorun (Törehan'ın gözlemi, 102. bölümden 50 bölüm geriye inerek denendi):** Bölüm sayfasında "Vazgeç"e basınca Çıra sıradaki bölüme 5 kesik atlamayla (~0,14 sn'de bir) geri tırmanıyor, kamera her karede Çıra'ya kilitleniyor (`screens.js` → `hrGeriDon`, `hrTirman`, `hrAtla` `takip: true`). 50 bölüm 0,7 sn'de 5 hamleyle geçiliyor; göz her hamlede yeniden odaklanıyor. Kameranın Çıra'yı sürekli takip etmesine gerek yok.

**Yapılacak:**
- **Vazgeç'te hiçbir şey hareket etmez.** Kamera oyuncunun baktığı yerde kalır; Çıra sessizce sıradaki bölümdeki yerine konur (tırmanma animasyonu yok).
- **"Sıradakine dön" düğmesi:** oyuncunun gördüğü alan sıradaki bölümden 8'den fazla bölüm uzaktaysa (aşağıda ya da yukarıda) ekranın altında iple asılı bir düğme belirir; ok Çıra'nın yönünü gösterir. Yaklaşınca kaybolur. ("En üste çık" yerine bu ad: "en üst" kilitli bölüm sınırıyla karışabilir.)
- **Düğmeye basınca tek, kesintisiz kayma:** süre mesafeyle artar, en çok ~0,8 sn; hızlı başlar, yumuşak durur (ease-out). Kesik atlama yok.
- **Sıradaki bölüme atlama (sonuç kartından):** kamera Çıra'ya sert kilitlenmez, yumuşak gecikmeyle yetişir (sönümlü takip). Toplam süre bugünkünden uzun olmaz; yavaşlık hissi vermez.
- Hareket azaltma açıksa kayma anında olur.

**Kabul:** 100. bölümden 50 bölüm aşağı inip bir bölümün sayfasını açıp Vazgeç'e basınca ekran yerinde kalır; "Sıradakine dön" tek kaymayla 1 sn'den kısa sürede sıradaki bölüme götürür; 360×640 ve 430×932'de düğme alt menüye ve halkalara binmez.

### 2 · Puan doğrulama ⚑ (online)
- Skor tablosu herkese açılmadan önce Aşama 2 doğrulaması: koşunun dokunuş günlüğü Worker'da `engine.js` ile yeniden oynatılır, puan sunucuda hesaplanır (plan `docs/online-kurulum.md`, `docs/istisare-6-bolum-hesap.md`).
- **Törehan yapar:** Cloudflare Workers Paid (ayda 5 $) alınır. Hesaplar Törehan'da; `sunucu/` değişiklikleri ve yayına alma Törehan'la birlikte.
- Günlük hız parkuru bunun en kolay ve en adil ilk adayı (sabit tohum, ölçü süre).

### 3 · Performans ölçümü ⏳ (v0.99.2: ölçüm aracı hazır, telefon ölçümü bekliyor)

**Ölçüm aracı (v0.99.2):** adrese `?olcum=1` eklenince (bir kez yeter, açık kalır; `?olcum=0` kapatır) sol üstte şerit: son 2 saniyenin fps'i, en uzun kare, takılma sayısı (50 ms'den uzun kare) ve ekranın adı. Renk: yeşil ≥50 fps, sarı 35–49, kırmızı <35. Şeride dokununca ekran ekran özet (ortalama fps, en kötü %1, takılma) ve cihaz bilgisi panoya kopyalanır. Kapalıyken hiçbir şey çalışmaz (`js/olcum.js`).

**Masaüstü ölçümü (29/11, Claude; karede işlemci süresi, telefon görünümü 375×812, dpr 2):**

| Ekran | Kare başına | Not |
|---|---|---|
| Ana ekran (sahne tuvali) | ort. 1,1–3,3 ms, en kötü 5,8 ms | Her karede ateşböcekleri için 8–38 yeni ışık gradyanı; 9 süren CSS animasyonu, 3'ü `filter` (her karede yeniden boyama) |
| Harita | ort. 0,5 ms | Hafif; ama 1717 DOM düğümü (166 halka, yıldızlar, ip SVG'si) |
| Market | ~0 ms | 14 animasyon, hepsi `transform` (ucuz) |
| Oyun içi (bölüm 40 / 100 / Haftalık) | ort. 1,2–2,2 ms, p95 2,7–5,7 ms | Karede ~5–15 ışık gradyanı, ~50–80 yay, ~45–75 dolgu; tuval 750×1624 |
| Oyun içi sıçramalar | 2–3 kare / 240'ta 25–41 ms | Kaynağı belirsiz: çöp toplama (karede ~3–4,5 KB ayırma) ya da önizleme penceresinin gizli olması. Telefonda doğrulanmalı |

Ucuz Android'in işlemcisi masaüstünden kabaca 5–8 kat yavaş: ortalama kareler bütçede (16,7 ms) kalmalı, ama ana ekran ve oyun içi gradyan yükü ile sıçramalar sınırda olabilir.

**Aday iyileştirmeler (telefon ölçümü kırmızı ya da sarı çıkarsa, sırayla):**
1. Işık hâlelerini önceden çizilmiş tek bir görüntüden basmak (her karede yeni gradyan yerine). Görünüş aynı kalır; ana ekran ve oyun içinde gradyan sayısı ~0'a iner.
2. Ana ekrandaki `filter` animasyonlarını (OYNA ışıması vb.) `opacity` ile yapmak; yeniden boyama kalkar.
3. Haritada yalnız görünen halkaları çizmek (166 halkanın hepsi yerine ekranın çevresindekiler).
4. Oyun içinde parçacık ve yazı nesnelerini yeniden kullanmak (çöp toplama sıçramalarını azaltır).
5. Gerekirse Ayarlar'da "düşük grafik": tuval yoğunluğu 1,5, toz ve yansıma kapalı.

**Kabul:** ucuz bir Android telefonda (2–3 GB bellek) ana ekran, harita, Market ve oyun içinde ortalama ≥50 fps, oyun içinde takılma dakikada 2'den az.
- Ucuz bir Android telefonda (2–3 GB bellek) ölç: ana ekran (sallanan etiketler), harita (yüzlerce halka), Market, oyun içi (efektler, su, ışık).
- Hedef: oyunda 60 fps'e yakın, menülerde takılma yok. Düşükse: ekran dışındaki salınımları durdur, haritada yalnız görünen halkaları çiz, efekt yoğunluğunu cihaza göre düşür (ayarlarda "düşük grafik" gerekirse).
- Sonuç `docs/telefon-testi.md`'ye yazılır.

## P1 · Yüksek değerli

**Törehan'ın kararları (29/11):** P1·4 tek ad **ateşböceği** (kıvılcım adı kalkar) · P1·5 **kademeli açılış** (Market 3., Görevler 5., Günlük ve Haftalık 10., Kutu 12. bölümden sonra; mevcut kayıtlarda hepsi açık) · P1·6 bölge sonu ödülü **bölgeye özel, satılmayan görünüm** (4 bölge × 2 yolculuk = 8 eşya) · P1·7 ikinci yolculuk **bölgeye göre**: Taş II ayna yerleşim, Maden II karanlık, Kristal II ayna + karanlık, Kule II su daha yakın.

### 4 · Sistem sadeleştirme ⚑ (ekonomi) · para adı ✅ (v0.99.3)
- **Kıvılcım ve ateşböceği:** toplanan ateşböceği sonuçta 1:1 kıvılcıma dönüyor; oyuncu iki adı aynı şey sanıyor ya da hiç anlamıyor. İki yol: (a) tek ad (ateşböceği) ve tek ikon, ya da (b) farkı ilk kez görüldüğü anda tek cümleyle anlatmak. **Seçimi uygulamadan önce Törehan'a sor.**
- **Yıldız, madalya ve ışık yolu** üçü de "iyi oynadım mı" sorusuna cevap veriyor. Her birinin tek bir işi olsun: madalya = bölümde ne yaptın, yıldız = bölümün özeti, ışık yolu = uzun vadeli ödül yolu. Çakışan gösterimler ayıklanır. Öneri listesi Törehan'a sunulur, onaydan sonra uygulanır.

### 5 · Kademeli açılış ✅ (v0.99.4)
- Yeni oyuncu ilk dakikada her sistemle birden karşılaşmasın. Öneri: Market 3. bölümden sonra, Görevler 5., Günlük ve Haftalık 10. (ya da Taş Kuyu sonu, 18.), Kutu 12. bölümden sonra açılır; her açılışta kısa bir tanıtım. Kesin eşikler Törehan'a sorulur (Faz 1'de "Günlük ve Haftalık hep açık" kararı vardı; bu onu değiştirir).
- Kayıtlı oyuncularda hepsi açık kalır.

### 6 · Bölge sonu anı ✅ (v0.99.5)

Eşyalar (çizimi hazır türlerle; Taş I başlık → pelerin, Maden I fener başlığı → gövde rengi, Maden II kanca → ip): Taş Kuyu: Yosun pelerin / Gece taşı uçuş izi · Maden: Maden feneri gövde rengi / Kömür ip · Kristal Mağara: Kristal kanat / Kristal ip · Eski Kule: Kule bayrağı pelerin / Yıldız alevi.

- Bir bölge (Taş Kuyu, Maden, Kristal, Kule) bitince büyük bir an: kutlama (ateşböcekleri, fener yanar), bölgenin özeti (yıldızlar), tek bir anlamlı ödül (bölgeye özel kozmetik ya da bekçinin notu). Ödül türü Törehan'a sorulur ⚑ (ekonomi, hikâye).

### 7 · İkinci yolculuk çeşitliliği ⚑ (oynanış) ✅ (v0.99.6)

Uygulanan: Taş II (84–101) ayna yerleşim; Maden II (102–119) karanlık; Kristal II (120–143) ayna + karanlık; Kule II (144–166) su 1 m daha yakın (2 m denendi: temkinli %5 oyuncu bir bölümü bitiremedi, %20 hata yapan oyuncu çok zorlandı). Bot 83/83, tek taraf 0, temkinli %5'in bitiremediği 0, nişanda kurala aykırı 0.

- Bugün 84–166, 1–83'ün otomatik zor hâli; "aynı bölüm, daha zor" hissi veriyor.
- Yeni mekanik eklemeden bölgeye özel kurallar: ayna görünüm (sol ve sağ yer değiştirir), karanlık (yalnız Çıra'nın ışığı), farklı su davranışı, özel halkaların farklı karışımı. Her bölgeye bir kural.
- Bot ve denge araçlarının hepsi geçmeli (`CLAUDE.md` §4). Kurallar uygulanmadan önce Törehan'a sunulur.

## P2 · Opsiyonel

### 8 · Kıl payı anı (akrobat hissi, yalnız his) ✅ (v0.99.7)
- Çıra suya ya da düşüş sınırına çok yaklaşıp kurtulduğunda: kısa ağır çekim, Çıra'nın havada takla atması, "Kıl payı!" yazısı, titreşim.
- **Fizik, hız, puan ve ödül değişmez** (istismar edilecek bir şey yok). Hareket azaltmada yalnız yazı.

### 9 · "Bugün" kartı ✅ (v0.99.7; Törehan: Görevler etiketi "Bugün" oldu)
- Ana ekranda tek kart: günlük giriş, Günlük Kuyu, görevler, vitrin, kutu; yapılanlar işaretli. Günlük işler tek bakışta görülür, ekranlar arasında dolaşılmaz.

### 10 · Az oyunculu lig ⚑ (online) ✅ (v0.99.7; Törehan 30/11: "anlık olarak geçici sahte rakip olabilir" → Haftalık sıralamada gerçek oyuncu 20'den azsa "yapay" işaretli geçici rakipler)
- Gerçek oyuncu azken ligler boş kalmasın: aynı ligdeki geçmiş gerçek koşuların hayaletleri (sahte rakip değil, gerçek kayıtlar) küçük gruplar halinde. Kural Törehan'la belirlenir.

## Red

- **Akrobat itişi:** suya yaklaşınca sonraki bırakışta yükseğe çıkmak. Filtre: problem çözmüyor (suya yaklaşmak hata demek), TAM ve alevlenmeyle aynı işi yapan dördüncü itiş, suyu olmayan bölgelerde hiç tetiklenmez, dengeyi bozar (Günlük/Haftalık'ta bilerek suya yaklaşıp itiş toplanır; "yanmak yanlış karardan gelir" kuralıyla çelişir). His tarafı P2 · 8 olarak yapılır.
- **Yeni çekirdek mekanik (şimdilik):** 14 öğe yeterli; sonraki kuyu paketinde filtreyle yeniden değerlendirilir.
