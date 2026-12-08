# Kuyu · Geliştirme süreci

Bu belge geliştirme sırasını, kararları ve yapılanları tutar. Claude her turda buradan devam eder.

> **Devir (11/11/2026):** Proje sırayla geliştirilir; şu an kimde olduğu `docs/DURUM.md`'de. Kurallar `CLAUDE.md`, giriş belgesi `docs/DEVIR-MUSTAFA.md`. Güncel kalıcı kararlar `CLAUDE.md` §3'te; aşağıdaki "Kalıcı kararlar"dan bazıları İstişare 2 ile değişti (Sonsuz temposu, el kayması, güçlendirme yok).

## Geliştirme sırası (karar: 2026-11-10, 2026-11-09'daki dörtlü sıranın yerine)
1. **Mekanik oynanış**: kontrol, nişan, fizik, halka türleri, denge.
2. **Oyun içi akış / alış-satış**: kazanma ve harcama döngüsü (ödül puanı, ateşböceği), görevler, ödüller, mağaza mantığı ve fiyatlar.
3. **UI / UX**: ekranlar, menüler, kartlar, erişilebilirlik.
4. **Görsellik**: kozmetik dolap (görünümler), bölgeler, görsel düzenleme, ses ve müzik. Görsel şimdilik öncelik değil.
5. **Online özellikler**
6. **Hikâye**: en son. Karakter kim, neden kaçıyor, ateşböcekleri ne işe yarıyor.

Bir aşamadaki işler bitmeden sonrakine geçilmez; yeni bulunan oynanış sorunları her zaman öne alınır.

## Geri dönüş noktaları
- `geri-donus-v0.17` (2026-11-10): oyun başarılı, halka türleri ve mağaza öncesi. En eski nokta.
- `geri-donus-v0.45` (2026-11-11): hikâye, alevlenme, karar ve zamanlama, fırlatma yolu, nişan kuralı; istişare iyileştirmeleri öncesi.
- `geri-donus-v0.47` (2026-11-12): kor karakter, panel teması, zincir, TAM kova; İstişare 2 (takip eden su vb.) öncesi.
- `geri-donus-v0.51` (2026-11-11): Mustafa'ya devir noktası; güçlendirmeler, su düzeltmesi, dokun ve başla dahil.

İkisi de GitHub'da etiket olarak duruyor; dönmek gerekirse istenen noktadan yeni bir dal açılır (main'e zorla push yok).

## Kalıcı kararlar
- **Mobil oyun, tek elle oynanır.** İmleç yok; başparmak ekranın alt kısmında kalır. Her yeni özellik 375 px telefonda tek el ile denenir.
- **Görsel tasarım şimdilik bu haliyle devam eder.** İleride yapılacak görsel düzenleme bu yapının (renkler, yazı tipleri, ekran düzeni, sahne çizimi) üzerine yapılır; baştan tasarım yok.
- **Uçuş hızı iyi.** Kancanın çekme hızına (`CFG.REEL` 760) ve uçuşa yavaşlatma/hızlandırma eklenmez.
- **Şimdilik zorluk yok.** Diken ve taş çıkıntı yok (`gen.js` içinde `HAZARDS = false`). Tek tehlike alttan yükselen su; oyuncu erken kaybetmemeli.
- **Sonsuz Kuyu temposu değişmez** (2026-11-09): "kimse ölmüyor" bir sorun sayılmaz; oyun akışını ciddi etkileyen tempo/zorluk değişikliklerinde acele edilmez, önce konuşulur.
- **El kayması yalnızca Sonsuz Kuyu'da**, bölümlerde yok. **Kusursuz** madalyasında boş atışlar sayılmaz.
- **Ateşböceği alınamıyor olmamalı.** Ateşböcekleri halkanın içindedir; o halkaya tutunmak ya da içinden geçmek yeter. İstemeyen es geçer.

## Sıradaki iş sırası (2026-11-11)
Kalan işler geliştirme sırasına göre. Bekleyenler senden bir karar ya da telefon denemesi istiyor.
1. [x] Tam zamanında bırakma (v0.37): ip halkaya varmadan hemen önce bırakılırsa ışıltı, tını, "TAM!" ve Sonsuz'da +10 puan.
2. [x] Kendi hayaletinle yarış (v0.38): bölümde en kısa süreli, Sonsuz'da rekor, Günlük'te günün en iyi koşun soluk bir kopya olarak seninle tırmanır; ekran dışındaysa kenarda işaret. Ayarlar → Hayalet.
3. [x] Günlük Kuyu'ya günün kuralı (v0.39): altı kural sırayla döner (Yay, Rüzgâr, Ateşböceği gecesi, Sarkaç, Geçit, Hız). Yalnızca halka türleri değişir; yerler, su ve zorluk aynı. Her kural botla 1500 m'ye çıkılıyor, ortalama oyuncu 1:13–1:22'de yakalanıyor.
4. [x] Ateşböceği ışığı (v0.40): ömür boyu kazanılan ateşböceği (harcamak söndürmez) 10 ışık seviyesine bölünür (25, 60, 120, 200, 320, 480, 700, 1000, 1400, 2000). Menüdeki kuyuda ateşböcekleri çoğalır, sıcak parıltı artar, 3. seviyeden sonra duvar fenerleri yanar. Profil'de "Kuyunun ışığı" çubuğu; seviye atlayınca menüde bildirim.
5. [x] İkinci yolculuk (v0.41): 77. bölümden sonra her bölgeye ilk girişte kendi kartı; Çıra'nın yolu'nda toplanır, bölüm listesinde "· ikinci yolculuk".

6. [x] Hızlanma (v0.42, karar 2026-11-11): akış x5/x10/x15'te alevlenme, alevliyken erken bırakış +150/+250/+350 yukarı itiş; TAM bırakış +200, art arda her 3. TAM'da +150 daha. Kanca uçuşu ve ip sarma hızı aynı. Ortalama/iyi oyuncunun temposu aynı (1:17); akışla oynayan %13 daha yükseğe çıkıyor.

7. [x] Karar ve zamanlama (v0.43): ölçüm `tools/spam.js`. Boş atış akışı bitirir ve kanca dönene kadar yeni atış yok; ip halkadan uzaktayken bırakmak akış sayılmaz; alev akış içindeki TAM'larla dolar. Spam 6 km → ~1–2 km, düşünen oyuncu ve ortalama tempo aynı.
8. [x] Fırlatma yolu (v0.44, bölümler): turuncu oklu halkadan akışla fırlayınca ulaşılan ateşböceği; asılıyken ulaşılmaz. 54/73 üretilen bölümde, motorla doğrulanmış. Hız ödülü işe yaramadı (akış ana yolu zaten hızlı), ödül ateşböceği. Spam yine de %54–65 alıyor, bilerek seçen %78.
9. [x] Nişan kuralı (v0.45): yukarısı şartlı öncelikli, şartlar sağlanmazsa aşağısı. Bekleme (yukarı hedef 0,35 sn içinde menzile girecekse), hattı kesen yukarı halka, değilen halka engel değil. `tools/nisan.js` kurala aykırı aşağı atışı sayar (0).
10. [x] İstişare iyileştirmeleri (v0.46): fırlatma yolu ateşböceği yalnız akışla (spam 29–35 → 22–30/54, bilerek seçen 42/54); çarpana ustalık payı (TAM başına +0,05, en çok x2,00; akış oyuncusu x1,50 → x1,96); Sonsuz Kuyu'ya fırlatma yolu (~her 180 m, motorla denenmiş). Tempo 1:17, günlük kazanç ~100 → ~102.
12. [x] Görsellik ve oynanış (v0.47): kor karakter, panel/popup kor teması, hayalet ve rekor koşullu ve sade, ateşböceği zinciri (Sonsuz), TAM kova (bölümler).
14. [x] Takip eden su (v0.48, İstişare 2 adım 1): su en yüksek tutunma noktasının 15 → 8 m altında bekler, yalnız düşüş yakalatır; ilerlemezsen sürünür; Sonsuz'da el kayması ve kurtarma kancası yok, yanlış taraf ipi bırakır (yeniden yakalanabilir), boş atış kilidi 0,4 sn. Ölçüm `tools/hata.js`.
16. [x] Devam hakkı (v0.49): 5 sn teklif, video yalnız 1., ateşböceği 25/50/100, en çok 3, Günlük'te yok; en yüksek güvenli halkadan diriliş.
17. [x] Güçlendirmeler (v0.50): kalkan (su kapağıyla birleşti), fener, kanat; Sonsuz ve Günlük, ~her 22 halkada bir sırayla. Botlar kanattan sonra yolu yeniden bulur.
18. [x] Dokun ve başla (v0.51): ana menünün ortasına dokununca Sonsuz Kuyu (1. bölüm geçilene dek İlk Halka); Bölümler → Hikâye; Oyna ve Sonsuz kartları kalktı, Hikâye ve Günlük küçük kartlar.
15. [ ] İstişare 2 sırası: görsel akıcılık → 24 uzun bölüm.
13. [ ] Sırada: döner çark ve kor halka (istişare), Dolap'ta yeni türler (başlık, alev rengi), iki para birimi kararı.
11. [ ] Telefonda denenecek ayarlar: akış penceresi, boş atış kilidi, nişan beklemesi. Karar bekleyenler: istişare belgesi.

Bekleyenler: telefon denemesi düzeltmeleri, fiyatların gözden geçirilmesi, ana menü geri bildirimi, bekçinin adı, online için arka uç seçimi, Mustafa'nın parçaları.

## Yapılacaklar listesi (2026-11-10)
Altı başlık, geliştirme sırasıyla aynı. `[~]` üzerinde çalışılıyor, `[?]` senin kararını bekliyor.

### 1. Mekanik oynanış
**Bitenler:** tek el sol/sağ kontrolü ve nişan yardımı, kurtarma kancası, ateşböceği ve hız halkaları (karar noktaları), akış, hız çarpanı, su ilk halkadan sonra, bölümlerde el kayması yok, Kusursuz'da boş atış sayılmaz.
- [x] Nişan: yandaki halka yukarıdakinin önüne geçmesin (v0.17). Yukarıdaki hedefler dik ve yandakiler (sığ) diye ayrılır; yan = 3 m'den az yükselen ya da 45°'den düz açıdaki hedef. Önce bu taraftaki dik hedef, yoksa yandaki. Havadayken/ip sarılırken yan seçim %4,8 → %1,2 (`node tools/nisan.js`); kalanlar açıkça yukarıdaki yakın halkalar.
- [ ] Telefon denemesi sonuçlarına göre düzeltmeler (`docs/telefon-testi.md`, sende).
- [x] Yeni halka türleri (2026-11-10 sırası; hepsinde ceza yok, kaçıran yalnızca bonusu kaçırır, uçuş hızı değişmez):
  1. [x] **Rüzgâr şeridi** (v0.18): yolun üstünde yatay şerit; akış x2 ve üstündeyken içinden yukarı geçmek akışı +1 yapar ve puan verir, akış yokken söner. Karar noktası olmayan adımlara konur.
  2. [x] **Yay halkası** (v0.19): ip seni normal hızda çeker, halkaya ulaştığın an okun yönüne (sıradaki hedefe) fırlatır; bırakmak gerekmez, akış sürer. Tepede 1 sn süzülürsün (yavaş oyuncu düşmesin diye; süzülme olmadan ortalama oyuncu Sonsuz'da 13 sn'de yakalanıyordu). Asılarak oynayanı akışa sokar; akışla oynayan zaten halkaya varmadan geçer.
  3. [x] **Geçit çifti** (v0.20): mor giriş halkasına tutun, yaklaşınca (4 m) iki düğüm yukarıdaki mor çıkışa taşınır ve orada asılı kalırsın; akış sürer, düşme yok. Giriş ana yolun alternatifidir (seçim). Arada ateşböceği varsa geçit konmaz (atlatmasın). Bölümlerin 27/74'ünde birer çift, Sonsuz'da 1 km'de 4–5. İleride: çıkışa ateşböceği koyup gizli yol yapmak.
  4. [x] **Sarkaç halka** (v0.21): tepedeki pimden zincirle asılı, ±55 birim, 2,6 sn'de bir salınım. Hangi taraftaysa o tarafın işareti onu gösterir; uzaksa beklemek yeter. Tutununca seni de sallar. Ana yoldaki ortadaki halkalardan (x 100–260) 5 adım arayla. Motor hatası düzeltildi: sarkaç kancanın üstüne kayınca kanca içinden geçip ıskalıyordu.
  - Çürük halka zorluk olduğu için ertelendi.
- [x] 4. bölüme üçüncü ateşböceği (v0.29): (60, 600), kapağın üstünde solda küçük bir sapma. Bulmaca odasına konunca oyuncu ateşböceği halkasından kutuyu çekip düğmeyi ıskalıyordu; (80, 340) yalnız sola basarak geçilebilen bir yol açıyordu. Bu yerde ateşböceği rotası 3/3, bütün tarzlar geçer, tek taraf geçemez.
- [x] Kutu sürtünmesi (v0.29): yerdeki kutu buz gibi kayıp düğmeden çıkıyordu (çarpışma sürtünmesi yalnızca yüzeye doğru giderken uygulanıyordu). Artık yerdeki kutunun yatay hızı söner (`CFG.BOX_ZEMIN` 0,85); 4. bölümde denenen 8 zamanlamanın 8'inde kutu düğmede kalır (önce 1'inde). Kahraman fiziği değişmedi.
- [x] Yerel istatistik (v0.28): Ayarlar → Oyun istatistikleri. Bölüm başına deneme, geçiş, ölüm (yüksekliğin yüzde kaçında), atlama, yarıda bırakma, en iyi süre, boş atış, kurtarma; Sonsuz/Günlük koşu metreleri (son 30), en uzun akış; halka kullanımı ve toplam oynama süresi. "Panoya kopyala" ile JSON paylaşılır (telefon denemesinden sonra bana gönder, denge buna göre ayarlanır). Yalnızca cihazda; sıfırlama iki dokunuşla.
- Dokunulmayacak: Sonsuz Kuyu su temposu (karar 2026-11-09).

### 2. Oyun içi akış / alış-satış
- [x] Günlük Kuyu: herkes aynı gün aynı tohumla aynı sonsuz kuyu (online skor tablosunun zemini). v0.15
- [x] Görevler ve başarımlar: günde 3 görev (kolay/orta/zor, ödül puanı), 9 başarım × 3 kademe, Görevler sekmesi. v0.16
Karar (2026-11-10): oyunda güçlendirme yok, **harcamalar yalnızca kozmetik**. Sıra:
1. [x] Ekonomi (v0.22): para birimi ateşböceği (cüzdan). Kazanç: bölümde ilk kez alınan ateşböceği (tekrar oynayarak kasılmaz), Sonsuz/Günlük'te toplanan her ateşböceği, görev (5/10/15), başarım kademesi (10/25/50), günlük giriş. Ölçüm `node tools/ekonomi-olcum.js`: ortalama oyuncu tipik bir günde ~100, videolarla ~145.
2. [x] Günlük giriş (v0.22): 7 günlük takvim 5-5-10-10-15-15-50; gün kaçırınca sıfırlanmaz. "Video izle, ikiye katla" yer tutucusu (3 sn, "deneme" yazılı); gerçek ödüllü reklam Unity'de.
3. [x] Dolap (v0.22): alt menüde (Profil ana menüdeki "Merhaba" düğmesinde). Atkı 7, ip 5, uçuş izi 5 seçenek; 30–300 ateşböceği, hepsi 1280 (tipik oyuncu için 9–13 gün). Satın alınca kuşanılır; önizlemede sallanan kahraman. Atkı oyunda ve menü sahnesinde, ip ve iz oyunda uygulanır.
4. [x] Görev ödüllerinde "▶ ×2" video seçeneği (v0.22).
5. [ ] Fiyat ve kazancı telefon denemesinden sonra gözden geçir.
6. [ ] Daha çok ürün (4. aşama görsellikte: kahraman kostümleri, kanca biçimleri, halka temaları).

### 3. UI / UX
- [x] **Ana menü düzeni (v0.9):** üst şerit (profil + toplam ödül + ateşböceği), Oyna kartında sıradaki bölümün adı ve hedefleri, başparmak bölgesinde modlar, alt gezinme çubuğu. v0.22'den beri: Ana sayfa / Bölümler / Görevler / Dolap / Ayarlar; Profil ana menüdeki "Merhaba" düğmesinde.
- [ ] Ana menü için senin geri bildirimin (telefonda).
- [x] Oyun içi duraklatma paneli (v0.10): Devam et, Baştan / Yeni koşu, Bölümü atla, ses ve titreşim, Ana menü. Oyun ve su durur, ip bırakılmaz; telefon arka plana alınınca kendiliğinden durur.
- [x] Oyun içi üst şerit (v0.11): solda bölüm adı ve küçük göstergeler (ateşböceği, atış/par, akış; Sonsuz'da metre, akış, hız çarpanı), sağda duraklat. Atla ve Ses duraklatma paneline taşındı. 360 px'te kesilme yok.
- [x] Bölümler ekranı (v0.12): özet ve ilerleme çubuğu, Tümü / Eksik hedefler filtresi, 1–6 Öğrenme ve 10'arlı gruplar (her grupta ilerleme), geçildi/tam işaretleri, Sıradaki etiketi ve otomatik kaydırma. Bölgeler gelince grup adları bölge adları olur.
- [x] Bölüm sonu kartı (v0.13): alt sayfa; sayarak gelen büyük ödül ve hesabı; madalyalar (bu oyunda ilk kez kazanılan "YENİ" etiketiyle zıplar); süre ve hız göstergeleri (rekor etiketli); büyük "Bölüm N ›", Tekrar, Bölümler. Sonsuz Kuyu kartı aynı yapıda.
- [x] Tanıtım kartları (v0.14): ateşböceği halkası, hız halkası, ahşap, kutu, su, akış, boş atış, kurtarma kancası, el yorulması ilk görüldüğünde oyun durur ve kısa kart çıkar; her biri bir kez. Ayarlar → "Tanıtım kartlarını yeniden göster".
- [x] **Denetim 2026-11-10 (v0.23), 360×640 telefon:** bütün sekmelerde yana taşma yok; günlük giriş penceresi sığıyor. Bulunan ve düzeltilenler:
  - Bölüm sonu kartı (madalya + 3–4 kazanım satırı) sahneden uzundu, başlık kesiliyordu ve kaydırılamıyordu. Artık kart sahneden uzunsa üstten başlar ve kaydırılır; 720 pikselden kısa ekranlarda kart sıkı dizilir ve en çok 2 kazanım satırı gösterir (fazlası "ve N tane daha").
  - 7. bölümde yay, sarkaç ve rüzgâr şeridi aynı bölümde ilk kez çıkıyordu: yeni oyuncu art arda 3 tanıtım kartıyla kesiliyordu. Artık el yapımı 1–6. bölümler dışında bir koşuda en çok bir yeni öğe kartı; kalanı sonraki bölümlerde (7, 8, 9. bölümler birer yeni şey öğretir). Acil kartlar (boş atış, kurtarma, su, akış, el yorulması) sınırsız.
  - Servis çalışanı internetsiz açılışta en eski kayıtlı sürümü açıyordu (v0.22'de düzeltildi).
- [x] Erişilebilirlik (v0.27): işaretlerde renk dışında yön oku zaten var (sol ◀, sağ ▶). Ayarlar → "Büyük yazı": menülerdeki 10–13 px'lik yazılar 2–3 px büyür (oyun alanı ve büyük başlıklar değişmez), cihazda saklanır. 360×640'ta yana taşma yok, ana menü tek ekrana sığar.
- [x] Ana menüde görev şeridi (v0.24): Oyna kartının üstünde "Görevler 1/3", üç küçük ilerleme çubuğu ve tamamlanmaya en yakın görev ("10 ateşböceği topla · 6/10"); alınmamış ödül varsa altın renkte "Ödül hazır", hepsi bittiyse yeni görevlere kalan süre. Dokununca Görevler açılır. Menü sahnesindeki kahraman artık logo ile şerit arasındaki boşlukta sallanır.
- [x] Sonuç kartında Dolap kısa yolu (v0.26): bu koşunun kazancıyla ilk kez yetişilen en ucuz ürün için "Dolap'ta yeni · Gök ip alınabilir ›"; yalnızca eşik o koşuda aşıldığında çıkar. Dokununca oyun durur ve Dolap o ürünün önizlemesiyle açılır (satın alma yine "Al" ile).

### 4. Görsellik (şimdilik öncelik değil)
- [x] Dolap görünümleri: atkı, ip, uçuş izi (v0.22); kahraman rengi ve kanca biçimi (v0.31). Kahraman: Turuncu (bedava), Deniz 60, Çimen 60, Lavanta 90, Pembe 90, Gece 120, Altın 150. Kanca: Ok (bedava), Çapa 50, Yıldız 80, Kalp 100 (kalp ve yıldız hep dik çizilir). Bütün dolap 2080 ateşböceği (tipik oyuncu için 2–3 hafta). Halka renkleri oynanışın parçası olduğu için satılmaz.
- [ ] Daha sonra: kahraman kostümleri (şapka, gözlük), bölgeye özel ürünler.
- [x] Bölgeler (v0.30): Taş Kuyu (1–16) → Maden (17–36) → Kristal Mağara (37–56) → Eski Kule (57–76), sonra baştan (20'şer). Sonsuz Kuyu'da her 500 m'de bir; sınır kuyunun içinde görünür. Değişen: duvar dokusu ve rengi, taş çıkıntı rengi, ortam ışığı, arka plan süsleri (madende fener, mağarada duvar dibinde kristal, kulede pencere ve ay ışığı). Halkalar, işaretler ve oyun renkleri her bölgede aynı. Bölümler ekranında grup adları bölge adı; yeni bölgeye ilk girişte oyunu durdurmayan kısa duyuru (Sonsuz'da metresiyle). Oynanış değişmedi.
- [x] Bölgelere özel müzik (v0.32, üretilen); gerçek parçalar müzik kararına bağlı.
- [ ] Görsel düzenleme: bu yapının üzerine; baştan tasarım yok.
- [x] Ortam müziği (v0.32): dosyasız, Web Audio ile üretilir (`js/muzik.js`). Bölgeye göre tema (Taş Kuyu La minör sakin, Maden sıcak ve damlalı, Kristal Mağara yankılı çan, Eski Kule org), menüde daha sakin sürüm; akış sürerken arpej katmanı açılır; duraklatınca ve sonuç kartında kısılır, telefon arka plandayken susar. Ayarlar'da Müzik ve Ses efektleri ayrı; duraklatma panelinde Müzik ve Efekt düğmeleri.
- [~] Gerçek müzik: Mustafa'dan istenecek (karar 2026-11-10). Brif: `docs/muzik-brifi.md`. Gelince `js/muzik.js` → `PARCALAR`'a bölge başına bir dosya yazılır (tas, maden, kristal, kule, menu); o bölgede dosya çalar, üretilen müzik susar.

### 5. Online özellikler
- [?] Arka uç seçimi ve maliyet (Firebase, Supabase vb.).
- [ ] Google / Apple girişi, bulut kayıt (şu an misafir, ilerleme cihazda).
- [ ] Skor tabloları: Sonsuz Kuyu genel ve haftalık, Günlük Kuyu günlük.
- [ ] Hayalet yarışı (online): kendi hayaletin v0.38'de var (`js/hayalet.js`, yer kaydı); arkadaşının ya da rekor sahibinin hayaleti aynı biçimle eklenir.
- [ ] Hile denetimi: sunucu gönderilen koşuyu yeniden oynatıp skoru doğrular.
- [ ] Arkadaş rekorları ve "bu kuyuyu benimle oyna" paylaşım bağlantısı.
- [?] Yayın: Unity'ye taşıma zamanı, mağaza hesabı, yalnızca seçilen ödüllü reklam (Pofi kuralı).

### 6. Oyun hikâyesi (karar 2026-11-10: "Çıra", ayrıntılar `docs/hikaye.md`)
Kullanıcı hikâyeye online'dan önce geçti; online (5) sonra.
- [x] Kahraman: Çıra, köyün fenerinden düşen küçük kor. Su onu söndürebilecek tek şey; ip fenerin fitili; ateşböcekleri saçılan ışığı; kova fener bekçisinin.
- [x] Bölgelerin hikâyedeki yeri: köyün unutulmuş katmanları (taş kuyu, maden, kristal mağara, fener kulesi).
- [x] Sözsüz önsöz (v0.34): tanıtım sahnesinin başında fener → kıvılcım düşer → Çıra dipte uyanır → gün ışığına fırlar.
- [x] Bölge hikâye kartları (v0.34): yeni bölgeye ilk girişte oyunu durdurmayan kart (bölge adı + tek cümle).
- [x] Profil → Çıra'nın yolu (v0.34): açılan bölgelerin hikâyesi, açılmayanlar kilitli.
- [x] Menü metinleri (v0.34): "Çıra'yı fenerine geri götür", "ÇIRA'YI IŞIĞA ÇIKAR".
- [x] Bölge finalleri (v0.36, 16, 36, 56, 76): ilk geçişte sözsüz son sahne (ateşböcekleri yol gösterir, madende fenerler yanar, mağarada kristaller çınlar, kulede fener yeniden yanar).
- [x] Bekçinin notları (v0.35): 12 not (bölge başına 3; 4, 9, 14, 20, 27, 34, 41, 48, 54, 61, 68, 74. bölümler), bölümün en üstteki ateşböceği halkasına asılı. Halkayı alan notu bulur; metin bölüm sonunda kartla gelir, Çıra'nın yolu'nda toplanır. Bot: 12/12 ateşböceği rotasıyla alınıyor.
- [x] Son: 76. bölümde fener yeniden yanar (v0.36); ikinci yolculuk (77+) metinleri (v0.41).
- [?] Bekçinin adı.

## Yapılanlar
- 2026-12-07 · v0.99.60 · Aylık pass: `js/pass.js` (30 × 150 PP, iki şerit, ön sezon Kış Işığı, Ocak Buz Feneri), PP kaynakları, şerit sayfası, Bugün rozeti ve satırı, sonuç kartı satırı, basamak anı, kilitli sezon kartı, rank ile tek sezon sonu kartı; Çerçeve ve Rozet türleri, 7 sezon görünümü; `tools/pass-test.js`; ölçüm olayları `pass_basamak`/`pass_odul`; telefon §82.
- 2026-12-07 · v0.99.61 · Genel canlı eşleşme (Görev 5b, gizli `?canli=1`, yalnız Sıradan): kuyruk Durable Object'i (`sunucu/src/kuyruk.js`, `kuyruk-cekirdek.js`, göç v2), eşleşme odası (`oda-cekirdek.js` → `kurEslesme`), Worker yolları `/eslesme/ws` ve `/eslesme/oda/<ad>/ws`; istemci `js/canli.js` (15 sn sonra yerel bot), `oda.js` → `Baglanti` `sec.yol`; maç kartı/sonuç kartında "oyuncu", "Sıradan", "Yeni rakip"; ölçüm `k_eslesme`/`k_bot`; testler `tools/kuyruk-test.js`, `tools/canli-uctan.js`; belge `docs/istisare-11-canli.md`; telefon §83.
- 2026-12-07 · v0.99.62 · Canlı eşleşme gerçek sunucuda (yine gizli `?canli=1`): Worker dağıtıldı (Fable), `js/canli.js` → `DAGITILDI` true; `canli-uctan canli` hepsi geçti (tek IP'den canlıda üç mod sırayla); `kuyruk-test` uyku denetimleri (49).
- 2026-12-07 · v0.99.64 · Mağaza paketi kurulumsuz hazırlık (Fable Görev 6a): paket adı `com.fundaymorninggames.hoook`; reklam katmanı `js/reklam.js` (taklit web'de aynı, AdMob pakette, test kimlikleri, `tools/reklam-test.js` 53 denetim), rıza iskeleti (UMP, ATT), paket köprüsü `js/paket.js` (paylaşım adresi, geri tuşu, dış bağlantı, paylaşma/pano/titreşim, uygulama bağlantısı, servis çalışanı yok), Capacitor 9 iskeleti ve `android/` (derleme yok), `docs/magaza/` belgeleri (reklam, paket denetimi ve APK listesi, bağlantı yolları, reklamlı gizlilik ve veri güvenliği taslakları, hesap adımları, ekran görüntüleri, metinler).
- 2026-12-08 · v0.99.65 · Ölçüm eksikleri (Fable Görev 7): `yeni`, `b_ilk` (huni), Kapışma maç olayları (`ks`/`kr`/`kc`/`ko` × `basla`/`bitti`/`terk`), `OLAY_TUR` (Worker dağıtımı Fable'da), `olcum-rapor.js` Windows düzeltmesi + huni/Kapışma/pass bölümleri, `online-test` yeni denetimler; sönme incelemesi `docs/sonme-inceleme.md`, `tools/acemi-olcum.js`.
- 2026-12-08 · v0.99.66 · Sönme kartı (Fable Görev 8, Törehan onayı 08/12): Hikâye 1–6 ilk düşüş sönmesinde nedene göre üç kart (boş yana / aşağıdakine / çok düştün), 3. sönmede asılı hatırlatma etiketi, 2. ve 3. bölüme duvar yazısı, `sk_*` ölçüm türleri (Worker dağıtımı Fable'da), "Bu tarafta hedef yok" kartının hemen ardından açılma tuzağı kapandı; mekanik regresyon taban5 ile birebir.
- 2026-12-08 · v0.99.67 · Öğretim (Fable Görev 9 Aşama 2, Törehan onayı 08/12): 1. bölüm adım adım rehber (bölge, bağ, parmak, çipler, Faz 1/2), 2–3. bölüm desteği; tanıtım kartları koşu başında (tek cümle, en çok 2 satır, Günlük/Haftalık 300 m gölge üretim, `js/tanitim.js`), bölüm içinde asılı etiket; `bos` kartı yerine 19. bölüm `bosBirak` kuralı; akış sonuç kartında; `og_*` ölçüm (Worker dağıtımı Fable'da); `tools/tanitim-test.js`; mekanik regresyon taban5 ile birebir.
- 2026-12-08 · v0.99.69 · Sudan Kaç su denemesi (Fable Görev 11b, Törehan: ortak su kalır, yalnız hızlanır): `?su=a`, `?su=a2` yalnız bot maçlarında, oturum boyunca; maçta işaret; deneme maçı ölçüme gitmez; parametresiz aynı (kapisma-olcum ayar satırı dışında aynı). Ölçüm `docs/su-hizi-inceleme.md` §8 (Görev 11 incelemesi §1–7).
- 2026-12-08 · v0.99.68 · "Rakip aranıyor" halatı (Fable Görev 10): sabit CSS ipi + sallanan tuval ipi birleşim yerinde kırılıyordu; halat tek tuvalde tek parça (`askiCiraCiz`), Çıra halatla döner, cihaz piksel oranında; arkadaş odası "Oda kuruluyor…" da; önce/sonra `docs/halat/`.
- 2026-12-07 · v0.99.63 · Canlı eşleşme herkese açık (Törehan "Denedim, aç"): `js/canli.js` → `ACIK` kapatma anahtarı, `?canli=0` tek cihazda kapatır, `?canli=1` kapalıyken açar; sunucu sorununda sessizce bot; Ranked değişmedi. 30 Saniye oda/canlı sonuç kartında puan satırı (`kapAgSonuc`). Gizlilik §4 çevrim içi maç. Telefon §84.
- 2026-12-07 · v0.99.59 · Makara herkese açık: `MAKARA_VARSAYILAN` true (`?makara=0` karşılaştırma); Günlük makara 08/12'den (`MAKARA_GUNLUK`, `tools/makara-gunluk-test.js`); Kapışma havuzu yeniden elendi; `bot.js` makaraya biner; regresyon taban5; telefon §81.
- 2026-12-07 · v0.99.58 · Odada makara protokolü: `ODA_MAKARA` true (Worker p3 dağıtıldı); p3 yalnız `?makara=1` ile; `tools/oda-uctan.js canli` 3/3 ve 3/2 odaları.
- 2026-12-07 · v0.99.57 · Makara Kuyu'da (gizli, `?makara=1`): 34 "Makara Rayı" öğretim, 35/36/38 pekiştirme, 42–83 seyrek, ikinci yolculuk; `gen.js` bölme `makara: n`, yan makara, akıntı çakışma denetimi, güç ±1; Günlük ve Kapışma aralık 10; `gecis.js` `makaraSifirla` (`hikayeV` 7); oda protokol 3 (`ODA_MAKARA` false); Kapışma kartı VS perdesinin üstünde; araçlar `makara-hikaye-denge.js`, `makara-hikaye-test.js`; `docs/makara-hikaye.md`; telefon testi §80.
- 2026-12-07 · v0.99.56 · Odada 30 Saniye puan kuralı açık: `kapisma-ag.js` → `ODA_PUAN` true; `sunucu/src/index.js` `/oda/saglik` → `protokol` + `destek`; `tools/oda-uctan.js canli` (gerçek Worker); telefon testi §79.
- 2026-12-07 · v0.99.55 · 30 Saniye puan kuralı varsayılan (bot maçları; `?otuz=eski`); arkadaş odası protokol 2: `kapisma-ag.js` → `PROTOKOL_DESTEK`, `ISTEMCI_P`, `ODA_PUAN`, `otuzPuan`, `odaKural`, `agKarar(…, kural)`; `oda-cekirdek.js` → koltuk protokolü `K.p`, `M.kural`, `basla.kural`; `arkadas.js`/`game.js` oda kuralını sunucudan alır; testler `oda-test.js`, `oda-cekirdek-test.js`, `oda-uctan.js` (`ODA_P`).
- 2026-12-07 · v0.99.54 · Sarnıç hikâyesi ve eşyaları (bayrak arkasında): `game.js` → `sarnicKisimDuyur`, Sarnıç notları (`notlar.js` 13–15), `FINAL_YENI[206]` + Sarnıç final sahnesi, bölge ödülü `sarnic1`; `ekonomi.js` → `SARNIC_ESYA` (4 eşya + pelerin); `screens.js` bölge ödülü etiketi; 30 Saniye puan kuralı `kapisma.js` → `OTUZ`, `otuzPuan`, `game.js` → `otuzYeni`, `kapKural`, puan çipi ve sonuç kartı; `docs/otuz-puan.md`.
- 2026-12-06 · v0.99.53 · Makara modlarda (bayrak arkasında): `gen.js` → `sonsuzMakara` (rastgele sayı çekmez, yeni halka eklemez), `engine.js` → `def.itisTek` (30 Saniye'de makara ve alev itişi toplanmaz), `kapisma.js` → `MAKARA` + bot makara davranışı, `game.js` → `MAKARA_GUNLUK`, `korAyar` makara, makara tanıtımı modlarda; `tools/makara-mod-olcum.js`; `docs/sarnic-yayin-taslak.md` (hikâye, eşyalar, ölçüm).
- 2026-12-06 · v0.99.52 · Tarifli 25 Sarnıç bölümü: `sarnic.js` → `TARIF` (parça sırası) + `tarifYap` (imza kalıplarıyla kurar; `rngNo` ayrı tohum) + `akz` (akıntı sütunu); `KuyuSarnic.bolum/tarif/tarifNo`; `game.js` → `sarnicDef` `bolum`'dan; `sarnic-denge.js` 40 bölüm; EN adlar ve ipuçları.
- 2026-12-06 · v0.99.51 · İki yol arayüzü (yayında gizli, `?sarnic=1`): Sarnıç ilerlemesi ve etkin yol (`game.js` → `sarnicAcik`, `etkinYol`, `yolSec`, `siradakiOyna`, `sarnicDef` yer tutucu), ana ekran yol çipi ve bir kez açılış kartı, harita sekmeleri ve Sarnıç haritası (`screens.js` → `hrYol`, `hrSekmeler`), yola göre liste, açılış yolunda Sarnıç; CSS `arayuz.css` sonu; EN metinler.
- 2026-12-06 · v0.99.50 · Giriş tamponu basılan tarafı saklar (`aim` → `f`, `press` `opts.f`; Günlük/Haftalık 07/12'den, `def.tamponEski`); Kapışma günlüğüne taraf; M3 üst kısmı; sarnic-denge ve makara-olcum tek tarafı iki kipte denetler.
- 2026-12-06 · v0.99.49 · Sarnıç 15 imza bölümü (`js/sarnic.js` → `IMZA`, `kur`), deneme `?deneme=sarnic&b=…`, denge aracı `tools/sarnic-denge.js` (18 model, tek taraf iki tampon modunda); EN metinler; iki yol arayüzü onaylandı (`docs/sarnic/iki-yol.md` §7).
- 2026-12-06 · v0.99.48 · Sarnıç görünüşü (Aşama 2 adım 1, renk A turkuaz): bölge `sarnic` (duvar, kemer, su ışığı, turkuaz su, müzik, damla sesi), yayında gizli (`SARNIC_YAYIN`), makara denemeleri Sarnıç'ta; iki yol arayüz yaklaşımı `docs/sarnic/iki-yol.md` (onay bekliyor).
- 2026-12-06 · v0.99.47 · Makara ayarı (Törehan onayı, Fable kararı): pencere 70 birim (M1 110), itiş 520, doğru bırakıştan sonra yükselişte yerçekimi %75 (hız tavanı aynı, fırlayış ~27,6 m), ön işaret (ray ısınır), `makara-olcum.js`'e doğru anı yakalama oranı (insan zamanlaması modeli).
- 2026-12-06 · v0.99.46 · Sarnıç Paket 1 Aşama 1 ikinci deneme: yüzen halka beğenilmedi; makara halkası denemesi (`?deneme=tasiyici`, M1–M4, `js/sarnic.js` → `MAKARA`), motor `makaraAdim` (yalnız makara varken), ölçüm aracı `tools/makara-olcum.js`, `MAKARA=1 nisan.js`, belge `docs/sarnic-makara.md`; en.js sözdizimi hatası düzeltildi, kontrol.js `js/dil/`'i de denetliyor.
- 2026-12-06 · v0.99.45 · Sarnıç Paket 1 Aşama 1: yüzen halka denemesi (`?deneme=yuzen`, 4 bölüm, `js/sarnic.js`), ölçüm aracı `tools/yuzen-olcum.js`, `YUZEN=1 nisan.js`; eski çıktılar birebir aynı.
- 2026-12-06 · v0.99.44 · Öğretici bölüm işareti (haritada sıradaki öğretici halkanın yanında sarı "Yeni" kartı, 21 simge); Kapışma'da Hikâye ipucu notu sonuç kartını örtmüyor.
- 2026-12-06 · v0.99.43 · Arkadaş odası canlıda açık (Worker yüklendi); kapatma anahtarı `arkadas.js` → `CANLI`.
- 2026-12-06 · v0.99.42 · Arkadaş odası (Görev 5a): oda kur / koda katıl / davet bağlantısı, bekleme odası, ağ maçı (Durable Object, karar sim zamanına göre), rövanş, kopma ve yeniden bağlanma; yalnız `?online=yerel`, Worker yüklenmeye hazır; uçtan uca ölçüm aracı `tools/oda-uctan.js`.
- 2026-12-06 · v0.99.41 · Açılış yolu (Fable onayı): harita tabelaları ve hapı, bölüm sayfası hapı, sonuç kartı satırı, kilitli Ranked çubuğu, numaralı kilit rozeti, Ranked açılış anı; öğretici işaret taslağı.
- 2026-12-06 · v0.99.40 · Bildirim alt sayfaların üstünde (kilitli Ranked bildirimi görünmüyordu); açılış yolu yaklaşım belgesi ve dört boyutta taslaklar.
- 2026-12-06 · v0.99.39 · Ana ekran üst şeridi kirişin dikey ortasında (Törehan); paralar ad ile ayar arasında ortada.
- 2026-12-06 · v0.99.38 · Açılış kuralı: sıradan Kapışma ilk günden açık, eşik yalnız Ranked'de (36); altın 10'dan, Ranked'den ayrı; kilitli girişler gri ve soluk; yeni oyuncuya maç kartında kontrol ipucu, bot Acemi'den.
- 2026-12-06 · v0.99.37 · Görev 3 arayüzü: rank açık; kademe rozetleri, alt sayfa / şerit / Profil kartı, görev etiketi ve maç içi sayaç, sonuçta rank satırı ve kademe atlama anı, aylık sezon (kural d) ve sezon ödülü kartı; `docs/istisare-11-rank.md`.
- 2026-12-06 · v0.99.36 · Görev 3 mekaniği (gizli, `?rank=1`): `js/rank.js` rank ve gizli güç, `GOREVLER` özel görev havuzu, `tools/rank-olcum.js`; arayüz yaklaşımı `docs/istisare-11-rank.md`.
- 2026-12-05 · v0.99.35 · Kapışma ve altın menüde (İstişare 11 ana ekran §1–§6 + Adım C §3–§11): ana ekran etiketi, alt sayfa, mod seçimi, rakip aranıyor, çark, maç kartı, geri sayım, üst panel, ray, silik siluet, maçtan çık, sonuç ve rövanş; ranked ücret; altın hapı, hediye ve bölüm sonu altın satırı; İngilizce metinler.
- 2026-12-05 · v0.99.34 · Günlük bitiş altını (+2/gün), Hikâye altın olasılığı 0,25; Sudan Kaç su takvimi kademeye göre (`AYAR.su.takvim`).
- 2026-12-05 · v0.99.33 · İstişare 11 Görev 2: altın mekaniği (gizli `?altin=1`), ölçüm aracı `tools/altin-olcum.js`, birim testleri; "parlak zincir" adı. Görev 1 ekleri: Sudan Kaç suyu, öğrenilmiş halka türleri, iki dilimli ranked çarkı; ana ekran girişi ve altın arayüzü yaklaşımı (onay bekliyor).
- 2026-12-05 · v0.99.32 · Haftalık Kuyu hakkı günlük: günde 1 ücretsiz + 4 video (her biri 1 video); eski haftadan kalan hafta sonuna dek devreder; pass denetimi `EKO.passAktif` (kapalı). Ekonomi ölçümü önce/sonra ~145 → ~153.
- 2026-12-05 · v0.99.31 · İstişare 11 Görev 1 Adım B: Kapışma çekirdeği (iki sim, rakip kaynağı, bot kademeleri, Yarış / 30 Saniye / Sudan Kaç), adresle açılır; ölçüm aracı `tools/kapisma-olcum.js`; arayüz yaklaşımı yazıldı (onay bekliyor).
- 2026-12-05 · v0.99.30 · Parlak zincir Günlük (06/12) ve Haftalık (07/12 haftası) için de halkalarda; halkadaki zincir alma yarıçapı 40.
- 2026-12-05 · v0.99.29 · Parlak zincir düzeltmesi: zincir üç ardışık ana halkada, ayna bölümlerinde aynalanıyor; tamamlanamayan zincirli bölüm 16 → 0.
- 2026-12-01 · v0.99.28 · Saran alev: gövdeyi her yandan saran, altı yuvarlak, titreyen üç katmanlı zarf ve kıvılcımlar.
- 2026-12-01 · v0.99.27 · Sarkıt Günlük sırasından çıktı (ileriye karar, deneme modu kalır); alev gövdenin ortasından.
- 2026-12-01 · v0.99.26 · Mağaza hazırlığı: gizlilik politikası, 60 günlük saklama (sunucu), mağaza metinleri, ekran görüntüleri; spam kuralı kapandı; çeviri düzeltmeleri.
- 2026-12-01 · v0.99.25 · Mini yazılar geri (akış x, TAM, zincir, küçük bilgiler; en çok 14 px); büyük yazılar yok.
- 2026-12-01 · v0.99.24 · Büyüyen alev: daha büyük, kademe ve akışla en çok boyuta kadar büyür.
- 2026-12-01 · v0.99.23 · Tırmanırken yazı yok: yüzen yazılar yerine efekt, ses, titreşim; tırmanış ortası kartlar koşu sonuna (`?yazi=1` karşılaştırma).
- 2026-12-01 · v0.99.22 · Sarkıt günü 02/12'den itibaren Günlük Kuyu sırasında; sarkıt tanıtım kartı.
- 2026-12-01 · v0.99.21 · İstişare 10: sarkıt denemesi (`?kural=sarkit`, gerçek Günlük etkilenmez), `tools/sarkit-test.js`.
- 2026-12-01 · v0.99.20 · İstişare 10: bölgeye göre bitiş sesi, haritada altın halka ve bölge feneri, harita tutuşması (dört öneri tamam).
- 2026-12-01 · v0.99.19 · İstişare 10: akış kademeleri (hedefe bağlı, varış anı) ve kraliçe ateşböceği (+5, 34 bölüm); `?i10=0` karşılaştırma anahtarı, geri dönüş `geri-donus-v0.99.18`.
- 2026-12-01 · v0.99.18 · Çok dil A4: bölüm adları, ipuçları, tebeşir yazıları, bölge hikâyeleri, bekçinin notları İngilizce (A1–A4 tamam).
- 2026-11-30 · v0.99.17 · Çok dil A3: oyun içi metinler, görevler, başarımlar, Market eşya adları, günün kuralları İngilizce.
- 2026-11-30 · v0.99.16 · Çok dil A2: menülerin değişken metinleri İngilizce; İstişare 10 taslağı (tekrar hissi, düşen engel).
- 2026-11-30 · v0.99.15 · Ad Hoook!; Market: hafif sallanma, tür ikonları, artan video merdiveni.
- 2026-11-30 · v0.99.14 · Çok dil A1: altyapı, ilk girişte dil seçimi, Ayarlar'da dil, sabit metinler İngilizce.
- 2026-11-30 · v0.99.13 · Kilitli görev süzgeci: yarışma kilitliyken Günlük ve metre görevleri Hikâye görevine döner.
- 2026-11-30 · v0.99.12 · Günlük Kuyu görevi: deneme sayısı yerine bitir / 2 yıldız / 3 yıldız.
- 2026-11-30 · v0.99.11 · Ölçüm açıldı: tablolar ve Worker yayında, Ayarlar'da "Anonim istatistik" anahtarı.
- 2026-11-30 · v0.99.10 · Ölçüm altyapısı (kendi Worker'ımız, /olay, kapalı) ve rapor komutu.
- 2026-11-30 · v0.99.9 · Düşüş sınırı yükselen su olarak çizilir (her bölüm), sönme daha etkili.
- 2026-11-30 · v0.99.8 · Hikâye'de akış kolaylaştı: hedef ortalama %20 düşük, asılı kalma payı 0,55 sn.
- 2026-11-30 · v0.99.7 · İstişare 8 P2: kıl payı anı, Bugün (Görevler etiketi ve sayfası), Haftalık sıralamada geçici yapay rakipler.
- 2026-11-30 · v0.99.6 · İstişare 8 P1·7 ikinci yolculuk bölge kuralları: Taş II ayna, Maden II karanlık, Kristal II ayna + karanlık, Kule II su 1 m daha yakın.
- 2026-11-29 · v0.99.5 · İstişare 8 P1·6 bölge sonu anı: kutlama tabelası, 8 bölgeye özel satılmayan görünüm.
- 2026-11-29 · v0.99.4 · İstişare 8 P1·5 kademeli açılış: Market 3., Görevler 5., Günlük ve Haftalık 10., Kutu 12. bölümden sonra; eski kayıtlarda hepsi açık.
- 2026-11-29 · v0.99.3 · İstişare 8 P1·4: para birimi yeniden tek ad, ateşböceği (kıvılcım kalktı).
- 2026-11-29 · v0.99.2 · İstişare 8 P0·3: `?olcum=1` performans ölçüm göstergesi (fps, en uzun kare, takılma, ekran ekran özet); masaüstü ölçümü ve aday iyileştirmeler istişare belgesinde.
- 2026-11-29 · v0.99.1 · Vazgeç'te Çıra tek atışla sıradaki bölüme döner, kamera takip etmez.
- 2026-11-29 · v0.99 · İstişare 8 P0·1 harita kamerası: vazgeçince hareket yok, "Sıradakine dön" ile tek kesintisiz kayma, atlamalarda sönümlü takip.
- 2026-11-28 · v0.98 · Görsel hata düzeltmesi: Hikâye'de düşüş sınırı görünür oldu. Tutunulan en yüksek yerin 520 birim (~26 m) altına düşmek Çıra'yı söndürüyordu (v0.57 kuralı) ama ekranda çizilmiyordu; oyuncu "su görünmeden yandım" sanıyordu. Artık sınırın altı karanlık, kenarı kesik ince çizgi (Çıra yaklaşınca parlar); sınır ekranın altındayken yaklaştıkça alt kenarda mor uyarı; düşerek sönünce "çok düştün". Su sınırdan yukarıdaysa (izleyen su) çizilmez. Kural ve fizik aynı. Ayrıca v0.97'nin Market "yeni" rozeti oyundaki tanıtım kartının "YENİ" etiketiyle aynı sınıf adını kullanıyordu; ayrıldı (`m-yeni`).
- 2026-11-28 · v0.97 · Muhammed'in son güncellemeleri (devirden önce): videolar tek tek (her video ayrı, bitince "1/3 izlendi" onayı, izlenenler saklanır; kutu ve ad değiştirme); harita sıradakinin 12 bölüm üstüne kadar görünür, "Karanlık" tabelası en üste gelince kirişten iple iner, sınırın 150 px ötesine kaydırılabilir ve bırakınca geri kayar; haritada geçilmiş bölüme dokununca Çıra önce oraya iner (tek atış), sayfa sonra açılır, vazgeçince en çok 5 ara halkadan ~0,7 sn'de geri tırmanır; ana menüde yalnız OYNA parlak, yan etiketler aynı tonda kırık renkler; Market'te nadirlik mini çerçevesi (köşede 1–3 taş) ve yeni ürün rozeti (ürün, bölüm başlığı, kategori sekmesi; ürünü açmak bütün rozetlerini, sekmeye dokunmak sekmenin rozetini siler); harcanan para birimi Kıvılcım (yolda toplanan ateşböceği ayrı; her ateşböceği sonuçta 1 kıvılcıma döner, fiyat ve ödüller aynı, ekonomi ~145/gün).
- 2026-11-27 · v0.96 · İstişare 7 kalan işler (Muhammed, kutu için Törehan onayı): Market'te kutu (3 video, günde 2, olasılıklar görünür; Törehan onayı 27/11) ve günlük girişin 7. günü kutu; video ile +2 ateşböceği (günde 5); ad değiştirme (1 bedava, sonra 2 video ya da 250 ateşböceği); video sayacı yalnız görünürken akar, vazgeç ödülsüz; Günlük Kuyu 28/11'den bitişli (500 m TEPE çizgisi, yıldız süreden 75/35 sn, ödül 25/20/15, puan 10000 − süre × 10; ortalama gün ~145); Haftalık'ta sıradaki hedef (yıldız, rekor, lig) üst panelde ve geçince kutlama; haritada 6 bölüm yukarısı karanlık perde ve kaydırma kısıtı; alt menüde gerçek ikonlar, simetrik dişli; harita levhası büyüdü; Yarışma sekme geçişi bellekten (titreme yok). Telefonda denenecek: `docs/telefon-testi.md` §39.
- 2026-11-27 · v0.95 · İstişare 7 Faz 2 (Muhammed, Törehan onayı): Bölümler uzadı (İstişare 7 Faz 2, Törehan onayı 26/11): kısa bölümler üreticide uzatılır (`gen.js` → `kisaUzat`; tarifler aynı): öğret ×1,2, diğerleri ×1,5; ateşböceği, özel halka sayısı ve akış hedefi birlikte artar (yoğunluk aynı, boş tırmanış yok). Bölge sonları (18, 36, 60, 83 ve ikinci yolculuktaki eşleri) iki parça, arada fener; fırlatma yolu ve akıntı ilk parçada. Öğret bölümünde öğretilen halka en az 3 kez; hız ve geçit öğretiminde bir ateşböceği o halkanın ardında. Ölçüm (temkinli %5, insan): öğret 25–47 sn, normal 45–83 sn, final 74–115 sn; ilk yolculuk ~54 → ~80 dk. Tek taraf 0, temkinli bitiremeyen 0, ekonomi ~149/gün (öncesi ~147). En iyi süreler ve bölüm hayaletleri bir kez silindi (`save.hikayeV` 5); madalyalar ve yıldızlar kaldı. Bot: fenerli finallere izin, başarısızlık nedenini yazar; ikinci yolculuğun 83. bölümünde (166) yay ile akıntı üst üste gelince ateşböceği rotası kopuyordu, finalin ikinci parçasında akıntı ve fırlatma yolu kalktı. Testler: bot (166 kısa bölüm), `KISA=1` / `IKINCI=1` hikaye-olcum ve hikaye-denge, nisan, oyuncu, spam, hata, geri %4,4, ekonomi, denge, gecis-test; uzun bölüm, Günlük ve Haftalık üretici çıktısı birebir aynı.
- 2026-11-26 · v0.94 · İstişare 7 Faz 1 (Muhammed): Sıralı ilerleme ve okunur üst panel (İstişare 7 Faz 1, Muhammed'in kararları 26/11): bölümler kilitli; bir bölüm geçilmeden sonrakine girilmez (haritada kilit rozeti, listede soluk kart, dokununca "Önce N. bölümü geç"; bağlantıyla gelen kilitli bölüm sıradakini açar). "Bölümü atla" kalktı. Sonuç kartındaki "Bölüm N ›" haritayı açar, Çıra bir üst halkaya atlar ve bölüm kendiliğinden başlar (haritaya dokunmak hemen başlatır; animasyon durursa 2,2 sn sonra yine başlar). Oyundaki alt ipucu yazısı kalktı; bölümün ipucu haritadaki bölüm sayfasında, öğret bölümlerinde duvar yazılarında. Üst panel üç madalyanın canlı rozetleri: ateşböceği (toplanan / bölümdeki), kanca (Kusursuz için kalan atış, aşılınca "kaçtı"), akış (şimdiki / hedef); hedefe ulaşan rozet sarı yanar, kaçan söner; ilk 3 bölümde rozetlerin altında adları. Madalya ikonları yeni ve her yerde aynı (üst panel, sonuç kartı, bölüm sayfası). Günlük ve Haftalık'ta puan üstte ortada; metre, akış ve çarpan rozet. Günlük ve Haftalık her zaman açık (karar); "Yolu göster" yardımı yok (karar). Kontrol, birim testleri ve bot çalıştı. Tarayıcıda 375×667: kilitli bölüm isteği sıradakini açtı, haritada ve listede kilit, sonuç kartından geçişte bekleyince ve dokununca bölüm başladı, duraklatmada üç düğme, bölüm sayfasında ipucu, Hikâye ve Günlük üst paneli.
- 2026-11-25 · v0.93 · İstişare 6 A5.3 (Muhammed, Törehan onayı): İkinci yolculuk da kısa bölümler oldu (İstişare 6 A5.3, Törehan onayı 25/11): 84–166, ilk yolculuğun 83 kısa bölümünün ikinci yolculuk hâli (`gen.createKisaIkinci`, kendi tohum alanı). Kurallar uzun ikinci yolculuktaki gibi: duvar yazısı ve kutu yok, öğret bölmesi "sına"ya döner (en az 1 ateşböceği), su baştan ve daha yakından izler (Taş 22, Maden 18, Kristal 16, Kule 15 m), not yok; öğretten dönen bölme zikzak düzen alır (panel öğreten hariç), böylece tek tarafa basan oyuncu geçemez. Hikâye toplam 166 bölüm. Kayıt bir kez taşınır (`js/gecis.js` → `ikinciGecis`, `save.hikayeV` 4): v0.92'nin uzun ikinci yolculuk kayıtları (84–107, `save.uzunIkinci`'de arşiv) aynı kuralla kısa bölümlere geçer (geçildi, madalyasız; ateşböceği tekrar ödenmez). Kâşif 18 / 83 / 166. Önce `geri-donus-v0.92` etiketi. İlk denemede `IKINCI=1 node tools/hikaye-denge.js` tek tarafla 2 bölüm (37 Geçit, 55 Kanat) geçiliyordu; öğretten dönen bölmelere zikzak düzen verilince 0 (7 Ahşap ve Taş panel öğrettiği için hariç). Testler: eski 48 uzun bölüm, 83 kısa bölüm, Sonsuz ve Haftalık üretici çıktısı birebir aynı; bot (166 kısa bölümün hepsi rahat, akış ve ateşböceği rotasıyla), nisan, oyuncu, spam, hata, geri %4,4, `IKINCI=1` hikaye-olcum (modelde 14–30 sn) ve hikaye-denge (tek taraf 0, temkinli %5 bitiremeyen 0), ekonomi ölçümü, birim testleri ve genişletilmiş `tools/gecis-test.js`. Tarayıcıda v0.92 kaydıyla denendi (uzun 84–85 → kısa 84–89).
- 2026-11-25 · v0.92 · İstişare 6 A5.2 (Muhammed, Törehan onayı): Hikâye kısa bölümler oldu (İstişare 6 A5.2, Törehan onayı 25/11): 83 kısa bölüm 1–83 (Taş Kuyu 1–18, Maden 19–36, Kristal Mağara 37–60, Eski Kule 61–83; her biri tek bir şey öğretir ya da sınar, fener yok, düşen bölümün başından başlar), ikinci yolculuğun uzun bölümleri 84–107 (eski 25–48; A5.3'te kısa bölümlere döner). Eski 24 uzun bölüm oyundan kalktı, kayıtları `save.uzunBest`'te arşivde. Kayıt bir kez taşınır (`js/gecis.js`, `save.hikayeV` 3): denemede geçilen kısa bölümün kaydı aynen kalır; uzun bölüm k geçildiyse ondan doğan kısa bölümler "geçildi, madalyasız" (1 yıldız) sayılır; ateşböcekleri tekrar ödenmez (uzun bölümde toplanan oran kadarı ödenmiş sayılır, `odenen`); ikinci yolculuk, hayaletler ve bölüm istatistikleri yeni numaralara geçer. Bölge finalleri 18, 36, 60, 83; bekçinin notları 6, 12, … 83. Kâşif başarımı 18 / 60 / 107 (eskiden 6 / 24 / 48; kazanılmış kademe kalır). Harita, liste, ana ekran ve Profil yeni sırayla. Hikâye ekranındaki deneme grupları kalktı. Önce `geri-donus-v0.91` etiketi. Testler: kontrol, bot (çıkış 0; bekçinin notları 12/12 kısa bölümlerde), nisan, oyuncu, spam, hata, geri (%4,4), KISA=1 hikaye-olcum, denge, birim testleri ve yeni `tools/gecis-test.js`. `ekonomi-olcum.js` artık kısa bölümler 19–60 ile ölçer (`UZUN=1` eski ölçüm): tipik gün ~147 ateşböceği (uzun bölümlerle ~157). Tarayıcıda 7 uzun bölümü geçilmiş kayıtla denendi: 21 kısa bölüm geçildi, sıradaki 22; taşınan bölümde ateşböceği ikinci kez ödenmiyor.
- 2026-11-25 · v0.91 · İstişare 5 Aşama 4 (Muhammed): açılış yükleme çubuğu burgulu ip ve kanca, ilk giriş ekranı kuyu duvarında çiviye asılı pano, tanıtımda asılı "Hoook" tahta tabelası (üç o bakır halka, ipte kor), sonuç kartları (kancadan asılı sayfa, krem tabela başlık, renkli madalyalar; göstergelerin üstünde), hikâye kartı ve bildirim yeni dilde. Dört ekran boyutunda bütün sekme ve sayfa ekranları taşma için tarandı; bölüm kartı noktaları ve ana ekran Günlük etiketi düzeltildi. Yalnız arayüz (CSS ve HTML); kontrol ve birim testleri çalıştı.
- 2026-11-25 · v0.90 · İstişare 5 Aşama 3 kalan + Muhammed'in istekleri, Törehan onaylı (Muhammed): iple inen pano pencereler (günlük giriş baştan, hak, video, duraklatma), sade duraklatma (Devam et, Baştan başla, Ana menü; küçük "Bölümü atla"; ses ve titreşim dişliyle), tam ekran oyun alanı (şerit ve ipucu oyunun içinde, ipucu ilk atışta kaybolur), Görevler, İstatistikler, Ayarlar, Bölüm listesi ve oyun içi kartlar yeni dilde, çizilmiş SVG ikonlar (`js/ikon.js`), harita tek duvar + yukarı doğru renk geçişi + sıradakinin üstünde karanlık. Mekanik: halka ustalığı (`engine.js` → `halkaUstalik`, `ustalikSay`; hız, çark, yay, kor, akıntı; ustalık payına +0,05, ortak tavan 0,50; `def.halkaUstalik === false` olan Günlük/Haftalık tohumlarında sayılmaz) ve menzildeki özel halkada hale (yalnız çizim). Bütün araçlar çalıştı, çıkış 0: bot, nisan, oyuncu (sadeceSag/Sol 0/74), spam, hata, geri (%4,4; v0.89 ile aynı), hikaye-olcum, ekonomi-olcum (~157, v0.89 ile aynı; yeni oyuncu 138→139), denge, birim testleri. 360×640, 375×667, 430×932 tarayıcıda denendi.
- 2026-11-25 · v0.89 · İstişare 5 Aşama 3, ilk kısım (Muhammed): Sıralama sekmesi (Yarışma sekmesi skor tablosu oldu), Profil oyuncu kartı, bütün sayfa ekranlarında simetrik tek renk tuğla duvar ve kiriş başlık. Açılır tablo penceresi (`tabloKatman`) kalktı; "Tam tablo ›" ve ana ekrandaki "Sıralama" sekmeyi açar. Yalnız arayüz; kontrol ve birim testleri çalıştı, 360×640, 375×667, 390×844, 430×932 tarayıcıda denendi (tablo sahte veriyle; önizlemeden sunucuya ulaşılamadığı için hata durumu da görüldü).
- 2026-11-25 · v0.88 · İstişare 6 Yol A5.1 (Muhammed, Törehan'ın kararıyla): Maden, Kristal Mağara ve Eski Kule kısa bölümleri deneme olarak (18 uzun → 65 kısa, tablo `docs/kisa-bolumler-plan.md` §9). Hikâye ekranında bölge bölge dört deneme grubu; bölge finalleri 136, 160, 183. Uzunluk ve akış hedefi `KISA=1 node tools/hikaye-olcum.js` ile ayarlandı. 22 "Yay" zikzak (tek taraf geçiyordu). Bütün testler çalıştı; eski 48 bölüm, Günlük ve Haftalık üretici çıktısı aynı.
- 2026-11-25 · v0.87 · İstişare 6 Yol A4 (Muhammed, Törehan'ın kararıyla): Hikâye haritası, kuyu duvarı (taslak `docs/istisare-6/harita-taslak.html` onaylandıktan sonra). Halkalar, bölge tabelaları, bölüm sayfası, Çıra'nın atlaması; "harita ›" ve "Bölümler" haritaya, "Liste" listeye. Yalnız arayüz; kontrol, birim testleri ve bot çalıştı, 360×640–430×932 tarayıcıda denendi.
- 2026-11-25 · v0.86 · İstişare 6 Yol A3 (Muhammed, Törehan'ın kararıyla): yıldızlar (1★ geçiş, 2★ bir madalya, 3★ üç madalya; ödülsüz). Sonuç kartında, bölüm kartlarında, grup başlıklarında ve özette. Yalnız arayüz; kontrol, birim testleri ve bot çalıştı, 360×640–430×932 tarayıcıda denendi.
- 2026-11-24 · v0.85 · İstişare 6 Yol A2 (Muhammed, Törehan'ın kararıyla): kısa bölümler denemesi, Taş Kuyu 6 uzun → 18 kısa bölüm (Hikâye ekranının başında, ayrı kayıt). Eski bölümler, Günlük ve Haftalık birebir aynı; bot, nişan, tek taraf, spam, hata, geri, ekonomi ve denge testleri çalıştı.
- 2026-11-24 · v0.84 · İstişare 5 Aşama 2 (Muhammed): Market, Koleksiyon ve ürün sayfası Askıda Menü dilinde (kuyu duvarı, kirişe asılı tabela, çiviye asılı eğik çıkartma kartlar, alttan açılan ürün sayfası, aşağı çekerek kapatma, satın alma kutlaması); 360×640 / 375×667 / 390×844 / 430×932 tarandı.
- 2026-11-24 · v0.83 · Hikâye bölümlerinde asılı başlangıç (geçici çengel), sonsuz modlar dipten; ana ekranda OYNA duvar halkasından sarkar, Çıra yukarıda, "Başlamak için dokun" geri geldi.
- 2026-11-24 · v0.82 · İstişare 5 Aşama 1 (Askıda Menü): tasarım dili (düz renk, kalın çizgi, sert gölge, Lilita One), kirişe asılı sallanan etiketlerle ana ekran, yeni alt sekme çubuğu.
- 2026-11-24 · v0.81 · Kamera nefesi: arka plan sabit, yalnız oyun katmanı mini yaklaş-uzaklaş (%1,8, 0,34 sn).
- 2026-11-24 · v0.80 · Platform standartları: dokunma alanları ≥44 px, Android geri tuşu (pencere → oyun duraklat → OYNA → çıkış uyarısı), 360×640 / 375×667 / 390×844 / 430×932 taraması; küçük ekranda Çıra bölüm çipine değmiyor.
- 2026-11-24 · v0.79 · Menülerde yakınlaşma hissi kaldırıldı (büyüyen pencere, kart, başlık, OYNA nabzı, rozet, madalya, basış): solma ve kaymaya döndü.
- 2026-11-24 · v0.78 · Yerel uygulama hissi: tarayıcı izleri kapalı, sabit başlıklar, dokunuş sesi ve titreşimi, ekran geçişleri. Arayüz görseli ekipten gelecek (web/yapay zekâ görünümü geri bildirimi).
- 2026-11-24 · v0.77 · İstişare 4 Aşama 3: Market (haftanın ürünü, günlük vitrin + video %50, kategoriler, ürün kartı), fiyat dengesi (~12 hafta, onaylı), ekonomi testine vitrin/indirim/haftalık kuralları eklendi.
- 2026-11-23 · v0.76 · İstişare 4 Aşama 2: 9 karakter (Nadir/Destansı/Efsane + Etkinlik), Baş/Yüz/Sırt takıları, Renk yuvası, nadirlik; `js/karakter.js` çizimi oyunda ve menülerde; Koleksiyon ekranı. Ekonomi: Dolap 83 gün (Aşama 3'te dengelenecek).
- 2026-11-23 · v0.75 · İstişare 4 Aşama 1: tasarım dili (`css/arayuz.css`), hybrid-casual ana ekran (üst çubuk, yan kartlar, büyük Çıra, bölüm çipi, OYNA), 5 sekmeli alt gezinme, Yarışma ekranı; Market/Koleksiyon şimdilik Dolap'ın iki kipi. Mantık ve kimlikler korundu.
- 2026-11-23 · v0.74 · Skor tablosu ekranı: ana menüden ve sonuç kartından; Günlük ve Haftalık sekmeleri, ilk 50 ve senin yerin (son gönderimin ad ve puanıyla, cihazda saklanır). Yerelde sahte sunucuyla denendi; online-test genişletildi.
- 2026-11-23 · v0.73 · Ad değişti: **Hoook** (Törehan). Sekme başlığı, menü logosu, uygulama adı (manifest), sürüm etiketi, paylaşım metni. Mod adları (Günlük/Haftalık Kuyu) ve iç adlar aynı. Depo `Thorehan/hoook`, adres https://thorehan.github.io/hoook/; eski /kuyu/ adresi yönlendirme deposuyla yeni adrese gider (eski servis çalışanı kendini kaldırır). Kayıtlar korunur (aynı site kökeni).
- 2026-11-23 · v0.72 · Gerçek skor tablosu açıldı: Firebase anonim kimlik (proje hoook-6fed5) + Cloudflare Worker ve D1 (`hoook-skor`). Günlük ve Haftalık Kuyu sonuç kartında gerçek sıra ve ilk 5. Canlıda denendi (giriş, gönderim, sıra, izinli sayfa, sahte belge 401). Puan henüz doğrulanmıyor (Aşama 2).
- 2026-11-23 · Telefon onayı (v0.71): kor, çark, akıntı, bölüm süreleri, su, fener, his efektleri ve kontrol iyi; ince ayar gerekmedi.
- 2026-11-23 · v0.71 · Akıntı sütunu (Aşama C, 3/3): akış sürerken yukarı süzdüren hava sütunu, kestirme. 21. bölüm öğretir, 22–24'te birer; Günlük/Haftalık aynı tarihten. Bot 48/48, nişan kurala aykırı 0; hatasız oyuncu yanmıyor (0/12; önce akıntı yay süzülmesini sıfırlıyordu, düzeltildi), spam geride kalıyor (ortanca 1013 m, eskisi 2002).
- 2026-11-23 · v0.70 · Döner çark (Aşama C, 2/3): üç halkalı dönen çark; yükselen halka taşır, yükselirken bırakınca fırlatır; aynı çarkın diğer halkaları kancayı tutmaz. 16. bölüm öğretir, 18/20/22/24'te birer; Günlük/Haftalık kor ile aynı tarihten. Bot 48/48, nişan kurala aykırı 0, denge modelleri çarklı bölümleri geçiyor.
- 2026-11-23 · v0.69 · Kor halka (Aşama C, 1/3): 1,5 sn sonra söner ve bırakır, 1 sn soğur. 7. bölüm öğretir, Maden/Kristal/Kule'de karışık; Günlük 24/11'den, Haftalık 30/11 haftasından. Bot 48/48, nişan kurala aykırı 0, tek taraf geçemiyor; denge: tepki vermeyen yavaş oyuncu 1,5 sn'de de 2 sn'de de takılıyordu, modele yay tepkisi eklendi (geçiyor). Kor açık Sonsuz'da hatasız oyuncu yanmıyor, sıralı spam 1161 → 886 m.
- 2026-11-23 · v0.68 · İstişare 3 Aşama B (tatmin anları): kovaya varışta gün ışığı ve kovaya akan ateşböcekleri, madalyalar tek tek yanar; fener ışık dalgası; x10/x20/x30 unvanı ve ısınan kenarlar; kor söner (suda buhar), fenerden dönüşte yeniden alevlenir. Fizik ve botlar aynı.
- 2026-11-23 · v0.67 · İstişare 3 Aşama A (his): tutunma parlaması ve esneme, TAM'da kısa donma ve kamera nefesi, uzun akışta ağır çekim, akış melodisi, TAM akoru, kopuş sesi, müzik katmanları, titreşim desenleri, TAM bölgesi çemberi, sonraki halka önizlemesi, alev göstergesi. Fizik ve botlar aynı.
- 2026-11-23 · v0.66 · Haftanın hedefi: Haftalık Kuyu'da haftalık puan hedefi, 1–3 yıldız (+10/+10/+20), kartta, sonuç kartında ve rekor duvarında. Ortalama gün ~157 ateşböceği.
- 2026-11-22 · v0.65 · Denge: ikinci yolculuk ilk yolculuk kadar uzun (öğret bölmesi sına olur), su daha yakın (22/18/16/15 m). Spam için daha sert kilit ve aynı yan denendi, düşünen oyuncuyu bozduğu için geri alındı.
- 2026-11-19 · v0.64 · Hikâye ana oyun; serbest Sonsuz Kuyu kalktı. Günlük (3/gün) ve Haftalık (5/hafta) sınırlı denemeli, video ile artan yenileme (1→5, sonra Hikâye), günün hedefi yıldızları, seri ödülü ve donma, büyüyen lig ödülü ve lig görünümleri, Profil'de rekor duvarı; devam hakkı kalktı.
- 2026-11-19 · v0.63 · Hikâye denge (Aşama 5): boş atış kilidi her bölümde, Maden'den sonra yanlış taraf ipi bırakır, halkalar %40 aynı yanda; spam ortalama oyuncu düzeyine indi, düşünen oyuncu etkilenmedi. Ölçüm aracı `tools/hikaye-denge.js`. 24 bölüm planı tamam.
- 2026-11-19 · v0.62 · Hikâye geçişi (Aşama 4): 24 bölüm + ikinci yolculuk 25–48 asıl Hikâye; eski bölümler kalktı, kayıt bölgeye göre taşındı (save.eskiBest), notlar yeni numaralarda, görev ve başarım eşikleri küçüldü. Geri dönüş etiketi `geri-donus-v0.61`.
- 2026-11-19 · v0.61 · Yeni Hikâye Aşama 3: bölüm 13–24 (Kristal ve Kule), geçit, fırlatma yolu, zincir, güçlendirmeler ve izleyen su bölümlerde; notlar 7–12, Kristal ve Kule finalleri. 24 bölüm deneme olarak tamam.
- 2026-11-19 · v0.60 · Yeni Hikâye Aşama 2: bölüm 4–12 (Taş Kuyu ve Maden), bölme başına yay/sarkaç/rüzgâr, kutu bulmacası (asılıyken alttaki kutu seçilir), bölme suyu (ilk fenerle başlar), notlar 1–6 ve iki final.
- 2026-11-19 · v0.59 · Yeni Hikâye deneme (Aşama 1): bölüm 1–3 tarifli, fener kontrol noktası ve fenerden devam, duvar tebeşir ipuçları, Hikâye ekranında deneme kartları, `?hikaye=N`; eski bölümler değişmedi.
- 2026-11-19 · v0.58 · Giriş tamponu: kilitliyken basılan dokunuş, kilit bitince parmak basılıysa atılır. Hata yapan oyuncu belirgin biçimde daha geç yanıyor; spam neredeyse aynı.
- 2026-11-19 · v0.57 · Geç basma payı (Mustafa'nın "geriye kanca" geri bildirimi): havada tepe noktasının hemen ardında yukarı hedef menzilin 70 birim ötesine kadar alınır; geriye kanca %5,8 → %4,1, boş atış %7,1 → %6,0, akış oyuncusu daha geç yanıyor. Ölçüm aracı `tools/geri.js`.
- 2026-11-18 · v0.56 · Görsel akıcılık (İstişare 2, adım 5): kamera ileri bakışı + kritik sönümlü yay, arka duvar paralaksı (0,88), iki katman toz, kenar gölgesi, kor ışığı, su ikinci dalga + pırıltı + kabarcık + yansıma, perde geçişleri, ekranlar arası yumuşak geçiş. Yalnız çizim.
- 2026-11-11 · v0.55 · Meydan okuma ve online hazırlığı (Mustafa): paylaşılan bağlantıyla aynı kuyuda puan karşılaştırma; skor tablosu istemcisi (kapalı, Supabase biçimi), yerel sahte sunucu ve test; yedek kodu; koleksiyon sayacı ve başarımı; pazar araştırması belgesi.
- 2026-11-11 · v0.54 · Haftalık Kuyu ve lig (Mustafa): haftalık sabit tohum, devam hakkı yok, su erken sıkışır (26 → 18 m, 800 m'de); beş lig kademesi kendi en iyi puanına göre, ödül hafta bitince; ana menüde şerit, `?mod=haftalik`.
- 2026-11-11 · v0.53 · Ekonomi dengesi (Mustafa): ölçüm hata yapan oyuncularla (ortalama gün ~115); Dolap 2080 → 6860 (40 ürün, yeni tür Alev rengi, Hilal ve Elmas kanca); ışık yolu 20 seviye ve 7 ışık ödülü; görev hedefleri ve başarım eşikleri yeni koşu uzunluklarına göre.
- 2026-11-11 · v0.52 · Bölge suyu (Mustafa): Hikâye'de zorluk eğrisi. Maden'den (17) başlayarak su tutunulan en yüksek noktayı izler (26 → 22 → 18 → 15 m) ve yanlış taraf ipi bırakır; Taş Kuyu aynı. Ölçüm aracı `tools/denge.js`. Spam ile geçilen bölüm 74 → 37/76.
- 2026-11-11 · v0.34 · Hikâye: Çıra (önsöz, bölge kartları, Çıra'nın yolu, metinler); oyun ekranı gizliyken döngü çizim yapmaz.
- 2026-11-11 · v0.35 · Bekçinin notları: 12 not, ateşböceği yolunda; Çıra'nın yolu'nda okunur.
- 2026-11-11 · Devir Törehan → Mustafa: `CLAUDE.md`, `docs/DURUM.md`, `docs/DEVIR-MUSTAFA.md`; etiket `geri-donus-v0.51`.
- 2026-11-12 · v0.51 · Dokun ve başla: ana menü sadeleşti, dokununca Sonsuz Kuyu; Bölümler → Hikâye.
- 2026-11-12 · v0.50 · Güçlendirmeler: kalkan, fener, kanat (Sonsuz); köşe göstergesi, tanıtım kartları. Su düzeltmesi: su hızlı tırmanışta 200–300 m geride kalıyordu (düşüş 15 sn); artık uzaklıkla orantılı yetişir, mesafe 30 → 18 m, sarkacın tepesi tutunma sayılmaz, sürünme 7,5 m/sn.
- 2026-11-12 · v0.49 · Devam hakkı: Sonsuz'da yakalanınca 5 sn teklif (video / ateşböceği / geç), artan bedel, en çok 3.
- 2026-11-12 · v0.48 · Takip eden su: Sonsuz'da yanmak yanlış karardan; geri dönüş noktası `geri-donus-v0.47`.
- 2026-11-12 · v0.47 · Görsellik ve oynanış: kor karakter, panel teması, sade hayalet + rekor çizgisi, ateşböceği zinciri, TAM kova.
- 2026-11-11 · v0.46 · İstişare iyileştirmeleri: fırlatma yolu ateşböceği yalnız akışla, çarpana ustalık payı, Sonsuz Kuyu'da fırlatma yolu. Geri dönüş noktası `geri-donus-v0.45`.
- 2026-11-11 · v0.45 · Nişan kuralı: yükselirken aşağıya atılma düzeltildi (bekleme, hattı kesen yukarı halka, değilen halka engel değil); nişan testine kural denetimi.
- 2026-11-11 · v0.44 · Fırlatma yolu: bölümlerde gerçek yol ayrımı (turuncu oklu halka → akışla ulaşılan ateşböceği), üreticide motorla doğrulama, bot denetimi, tanıtım kartı.
- 2026-11-11 · v0.43 · Karar ve zamanlama: boş atış bedeli, akış penceresi, alev TAM ile dolar; `tools/spam.js` ölçümü; rota botunda akış için nişanla yedek ölçüt.
- 2026-11-11 · v0.42 · Alevlenme ve TAM itişi: akış basamaklarında Çıra alevlenir, erken bırakışlar ve TAM bırakışlar yukarı iter; ilk alevlenmede kısa açıklama.
- 2026-11-11 · v0.41 · İkinci yolculuk: 77+ bölge kartları ve Çıra'nın yolu metinleri; bölüm listesinde yolculuk adı.
- 2026-11-11 · v0.40 · Kuyunun ışığı: kazanılan ateşböcekleri menüdeki kuyuyu kalıcı aydınlatır (10 seviye); Profil'de ilerleme.
- 2026-11-11 · v0.39 · Günün kuralı: Günlük Kuyu'da herkes için aynı tek değişiklik; menü kartında ve koşu başında gösterilir.
- 2026-11-11 · v0.38 · Hayalet: en iyi koşunun soluk kopyası (bölüm, Sonsuz, Günlük); yalnızca görüntü, ayrı kayıt (`kuyu.hayalet`, ~60 bayt/sn). Ayarlar'dan kapatılır.
- 2026-11-11 · v0.37 · Tam zamanında bırakma: ip halkaya ~0,09 sn kala bırakılınca ışıltı + "TAM!" (+10 Sonsuz puanı); sonuç kartında sayısı. Fizik ve tempo aynı.
- 2026-11-11 · v0.36 · Bölge finalleri: 16, 36, 56, 76. bölüm sonunda bir kez oynayan sözsüz sahne; menü düğmesi bölüm sonu sırasında sonuç kartını açar (bölüm kaydedilmeden çıkılmaz).
- 2026-11-10 · v0.33 · Müzik brifi (Mustafa için); servis çalışanı müzik dosyalarını da internetsiz saklar.
- 2026-11-10 · v0.32 · Ortam müziği (bölgeye ve akışa göre), Müzik ve Ses efektleri ayrı ayarlar.
- 2026-11-10 · v0.31 · Dolap'a kahraman rengi ve kanca biçimi; beş sekme.
- 2026-11-10 · v0.30 · Bölgeler: Taş Kuyu, Maden, Kristal Mağara, Eski Kule (bölümlerde numaraya, Sonsuz'da yüksekliğe göre).
- 2026-11-10 · v0.29 · 4. bölüme üçüncü ateşböceği; kutu yerde artık kaymıyor (düğmeden çıkıp kapağı kapatıyordu).
- 2026-11-10 · v0.28 · Yerel istatistik sayfası ve panoya kopyalama.
- 2026-11-10 · v0.27 · Büyük yazı ayarı; sonuç kartında Dolap kısa yolu (v0.26).
- 2026-11-10 · v0.25 · Dolap: ilk dokunuş önizleme, satın alma ayrı "Al" düğmesiyle (oyuncu geri bildirimi: dokununca hemen satın alınıyordu).
- 2026-11-10 · v0.24 · Ana menüde görev şeridi.
- 2026-11-10 · v0.23 · UI/UX denetimi (360×640): sonuç kartı kısa ekranda taşmıyor ve kaydırılabiliyor; tanıtım kartı sınırı (koşu başına bir yeni öğe kartı).
- 2026-11-10 · v0.22 · Servis çalışanı düzeltmesi: internetsiz açılışta en eski kayıtlı sürüm açılıyordu ve önbellek her sürümde şişiyordu; artık dosya başına tek (en son) kayıt.
- 2026-11-10 · v0.22 · Ekonomi, günlük giriş, Dolap, video ile ikiye katlama; görev ödülleri ateşböceği. Düzeltme: Sonsuz/Günlük'te toplanan ateşböcekleri sayılmıyordu (görevler dahil).
- 2026-11-10 · v0.21 · Sarkaç halka (yeni halka türlerinin sonuncusu), tanıtım kartı; rota botu sarkaçları canlı konumundan hedefler.
- 2026-11-10 · v0.20 · Geçit çifti: mor giriş → yukarıdaki çıkış, tanıtım kartı, "GEÇİT +N m".
- 2026-11-10 · v0.19 · Yay halkası: ulaşınca okun yönüne fırlatır, tepede süzülme, tanıtım kartı. Botlar fırlatılınca tepede dokunur.
- 2026-11-10 · v0.18 · Rüzgâr şeridi (ilk yeni halka türü), tanıtım kartı, "rüzgâr şeridinden geç" görevi. Geri dönüş noktası: `geri-donus-v0.17`.
- 2026-11-10 · v0.17 · Nişan: yandaki sığ halka yukarıdakinin önüne geçmiyor; `tools/nisan.js` denetimi. Geliştirme sırası altı aşamaya çıktı.
- 2026-11-10 · v0.16 · Görevler ve başarımlar: günlük 3 görev, ödül alma, 9 başarım (Bronz/Gümüş/Altın), alt menüde Görevler sekmesi, sonuç kartında kazanımlar.
- 2026-11-10 · v0.15 · Günlük Kuyu: günün tohumu (İstanbul saati), günün en iyisi, deneme sayısı, seri; ana menü kartı ve profil.
- 2026-11-10 · v0.14 · Tanıtım kartları (9 tür), Ayarlar'dan sıfırlama.
- 2026-11-10 · v0.13 · Bölüm sonu ve Sonsuz Kuyu sonuç kartları yenilendi: büyük ödül, YENİ madalya ve REKOR anları.
- 2026-11-10 · v0.12 · Bölümler ekranı: özet, filtre, gruplar, sıradaki bölüm.
- 2026-11-10 · v0.11 · Oyun içi üst şerit sadeleşti: göstergeler, Atla/Ses panelde.
- 2026-11-09 · v0.10 · Oyun içi duraklatma paneli; arka plana alınınca otomatik duraklatma.
- 2026-11-09 · v0.9 · Yapılacaklar listesi dört başlıkta (oynanış, UI/UX, hikâye, online); yeni ana menü düzeni ve alt gezinme çubuğu.
- 2026-11-09 · v0.8 · Sprint 1: ana ekrana kurulum ve internetsiz açılış, tam ekran düğmesi, simgeler; bölümlerde el kayması yok; Kusursuz'da boş atış sayılmaz; 6. bölüme hız halkası; telefon deneme listesi; `kontrol.js`, `tempo.js`. Su temposu ölçüldü ama değiştirilmedi.
- 2026-11-09 · v0.7.1 · Su ilk halkadan sonra tetiklenir; "su yükseliyor" uyarısı.
- 2026-11-09 · v0.7 · El yapımı bölümlere hız halkası; 2. bölüm ipucu hız halkasını anlatır.
- 2026-11-09 · v0.6 · Katı sol/sağ seçimi, boş atışta ip korunur, karar noktaları, hız halkası, `oyuncu.js` tarzları (sadeceSag/sadeceSol 0/74).
- 2026-11-09 · v0.5 · Ayrıca: tutunurken aşağı çekilme engellendi (iki halka arası döngü), önbellek için `?v=` sürüm etiketi, `tools/oyuncu.js`.
- 2026-11-09 · v0.5 · Nişan yardımı yukarı önceliği, kurtarma kancası, ateşböceği halkaları, hız çarpanı, profil kartı.
- 2026-11-09 · `d1897b3` v0.4 · Hedef işaretleri, ilk bölüm dokunma ipucu, titreşim; engeller kalktı.
- 2026-11-08 · `5a08a7d` Tek el kontrolü (nişan yardımı).
- 2026-11-08 · `8b8c695` v0.3 · Funday Morning açılışı, giriş, tanıtım, ana menü.
- 2026-11-08 · `a04b6c0` v0.2 · Tutunma gücü, akış, sonsuz mod, sınırsız bölümler.
