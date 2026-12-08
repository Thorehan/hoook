# Görev 14 · İçerik takvimi (plan belgesi)

> Durum: **taslak, onay bekliyor.** Bu belge yalnız plandır; koda dokunulmadı. Kod işi §6'da ayrı bir görev olarak yazıldı.
> **08/12 eki: özel günler (Törehan kararları).** Yeni §3 (özel gün takvimi, serbest etkinlik havuzu, etkinlik biçimleri, Türkiye günleri) ve §4.4 (iki çıkış örneği: Şubat, Nisan) eklendi. Dinî günler etkinlik olmaz; ana takvim global; etkinlik birimi 1 hafta. Eski §3–§6 → §4–§7 oldu. Kararlar §7'nin başında.
> **08/12 kararları (Törehan): Türkiye günleri herkese, bayrak evet / Atatürk yok, yalnız Sevgililer Günü, ayda bir serbest hafta, Ekim çözümü.** Ayrıntı: §3.1 (K4, K9), §3.2, §3.4, §3.5, §3.6 ve karar listesi §7.1 (D7–D11). Uygulama işleri §6.1'de; kod yok.
> Kaynak sözler (Törehan): "Bu haftanın ürünleri kaybolmasın; oyun çıkarken içerik hazır olsun; plan önceden yapılsın. Çıkıştan sonra geliştirme aylık; her aylık turda sonraki sezon (ya da 2 sezon) ve haftalık ödüller planlanır."
> Karar: çıkış gününe bağlı, elle yazılmış takvim; ilk 2 sezon (8–9 hafta). Çıkışa kadar bugünkü otomatik dönüş deneme olarak sürer.
> Tarihler Türkiye saatiyle (UTC+3, `js/game.js:567`). Haftanın ilk günü pazartesi.

## 1 · Bugünkü durum

| Konu | Bugün nasıl | Kaynak |
|---|---|---|
| Katalog | 95 kayıt; 58'i Market'te satılır (`satilir`: fiyat > 0, ışık/lig/etkinlik değil). Nadirlik: 1 başlangıç, 46 sıradan, 24 nadir, 15 destansı, 9 efsane | `js/ekonomi.js:19-129`, `:354` |
| Satılan Efsane | **Yalnız 1:** Yıldız kayması (`kr-yildiz`, 1200). Diğer 8 Efsane satılmaz (Anka yavrusu, Buz feneri, Kar tanesi rozeti, Elmas iz, Fener alevi, Köz, Güneş, Samanyolu: etkinlik, lig ya da ışık yolu) | `:29`, `:127` |
| **Haftanın ürünü havuzu** | **6 ürün:** `kr-yildiz` (Efsane 1200), `bas-tac` (Taç 650), `atki-kanat` (Melek kanadı 600), `kr-volkan` (600), `kr-ruh` (Fener ruhu 560), `kr-bocek` (Ateş böceği 520). Kural: satılır + (Efsane ya da Destansı karakter/baş/yüz/şekilli sırt) | `:360-368` |
| Haftalık sıra | Havuz id'ye göre sıralanır, sabit tohumla (`hoook-haftalik-sira`) karıştırılır; `hafta = floor(pazartesi / 7 gün)`, `havuz[hafta mod 6]`. **Döngü 6 hafta**, bitince başa. Sıra: Taç → Melek kanadı → Fener ruhu → Volkan taşı → Yıldız kayması → Ateş böceği (Taç 07/12/2026 haftasında; 04/01/2027 haftası Yıldız kayması) | `:360-368`, kontrol: düğüm betiği |
| Günlük vitrin | Her gün herkese aynı 4 ürün, tarih tohumlu: 1 karakter, 1 takı (baş/yüz/şekilli sırt), 2 ürün daha; Efsane ve haftanın ürünü çıkmaz; dünün ham seçimi bugün çıkmaz; biri video ile %50 | `:350`, `:372-380` |
| Efsane satış kuralı | Efsane yalnız haftanın ürünüyken satılır (`satista`) | `:382`, `satinAl :341` |
| Kutu | Günde 2, 3 video; olasılık sıradan 45, nadir 25, destansı 8, Efsane 2, ateşböceği 20. **Havuz bütün satılır ürünler:** Efsane (Yıldız kayması) kutudan her zaman çıkabilir, haftalık kural kutuyu bağlamaz. Yinelenen: ateşböceğine döner (15/30/60/120) | `:566-567`, `:568`, `:583-600` |
| Etkinlik ürünleri | Bölge sonu ödülleri (8 ürün), lig görünümleri (3), ışık yolu (6), Anka yavrusu, pass görünümleri (7): hepsi **olaya bağlı**, tarihe bağlı değil. Yalnız pass görünümleri aya bağlı (`sezon: '2027-01'`) | `:103-128` |
| Pass sezonları | Takvim ayı, 30 basamak × 150 PP. **Aralık 2026 ön sezon "Kış Işığı"** (15 basamak, yalnız ücretsiz şerit, rozet yok). **Ocak 2027 "Buz Feneri"** (6 görünüm: Kuzey ışığı ip, Kulaklık, Buz çerçeve, Kayak gözlüğü, Kar tanesi rozeti, Buz feneri karakteri; sade rozet ücretsiz 30. basamakta). Başka ay yok | `js/pass.js:19-23`, `:57-61`, `docs/istisare-12-pass.md:3` |
| **Şubat eksik** | `SEZONLAR` yalnız `'2027-01'` içerir; `sezon('2027-02')` → `{ad:'Sezon', gorunum:[]}` (ücretli basamaklar boş görünüm). Eksik çizim: **7** (6 görünüm + sade rozet). Belgede yalnız örnek kalıp var: "Kor Kalp" | `js/pass.js:57-60`, `docs/istisare-12-pass.md:160` |
| Rank sezonu | Takvim ayı, pass ile aynı gün döner; ödül 5–100 altın | `js/rank.js:23-28` |
| Günlük Kuyu kuralı | 6 kural, **gün sırasıyla**, `gün mod 6`: Yay, Rüzgâr, Ateşböceği gecesi, Sarkaç, Geçit, Hız. Art arda aynı kural yok, 6 günde hepsi bir kez. Sarkıt günü sıradan çıkarıldı (yalnız `?kural=sarkit`) | `js/gen.js:526-547` |
| Haftalık Kuyu kuralı | **Kural yok:** haftanın tohumu + sabit su takibi (26 → 18 m); özel halkalar tarih eşiğiyle açılır | `js/gen.js:856-863` |
| Yenilik eşikleri (tarihli) | Kor/çark/akıntı Günlük 24/11, Haftalık 30/11; halka ustalığı 26/11 ve 30/11; zincir 06/12 ve 07/12; makara Günlük 08/12 | `js/game.js:773-783` |
| Günlük/Haftalık hak | Günlük 3 deneme; Haftalık günde 1 ücretsiz (toplam günde 5) | `js/ekonomi.js:446-449` |
| Günlük ödüller | Yıldız ödülü 5/5/10; 500 m bitiş ödülü 25/20/15; seri ödülü 3→20, 7→50, 14→100, 30→200; giriş takvimi 5/5/10/10/15/15/50 | `:493`, `:500`, `:550`, `:11` |
| Haftalık lig | Bronz 500 puan 25, Gümüş 2000 → 50, Altın 6000 → 80, Elmas 20000 → 120, Fener 50000 → 180 ateşböceği; Altın, Elmas, Fener ayrıca birer görünüm açar; hafta yıldızı 10/10/20 | `:283-287`, `:528` |

**Bulgu özeti:**

- Haftanın ürünü **kaybolmaz ama rastgele sıradadır:** 6 ürün, 6 haftada bir tekrar. Elle takvim yok; çıkış haftasına hangi ürünün düşeceği şanstır.
- 04/01/2027 haftası bugünkü sırada zaten Yıldız kayması (Efsane) çıkıyor. Bu tesadüf; çıkış tarihi başka olursa tutmaz.
- **Havuz küçük (6):** 9 hafta için en az 3 yeni ürün gerekir, ve havuza ürün eklemek bugünkü kodda **bütün sırayı yeniden karıştırır** (havuz uzunluğu ve karıştırma değişir): geçmiş ve gelecek haftalar kayar. Bu yüzden takvim açık liste olmalıdır (§5).
- Günlük vitrin de katalogdaki her eklemeyle o günkü seçimini değiştirir (tohum aynı, liste uzundur). Geçmiş günler önemsiz; ama "bugünün vitrini" bir güncellemeyle gün içinde değişebilir.
- Efsane ürün haftanın ürünü olmayınca Market'te satılmaz ama **kutudan çıkar** (kural çelişkisi, bilerek mi, §7 soru 4).
- Ekonomi ölçümü Market alışverişini simüle etmez; yalnız satılır ürünlerin fiyat toplamını (13 630) "Dolap kaç günde biter" için kullanır (`tools/ekonomi-olcum.js:55-56`, `:104`).

## 2 · Takvim tasarımı

### 2.1 Çıkış günü çapası

- Tek sabit: `TAKVIM_HAFTA1 = 'YYYY-MM-DD'` (çıkış haftasının **pazartesisi**). Çıkış günü biline kadar `null`; o zaman bir kez yazılır, bir daha değişmez.
- Hafta numarası: `hafta = (haftaKey − TAKVIM_HAFTA1) / 7 + 1`. 1. haftanın başı pazartesi, çünkü Haftalık Kuyu, lig, vitrin ve "haftanın ürünü" zaten pazartesi sınırlıdır (`game.js:581`, `ekonomi.js:369`).
- Çıkış pazartesi değilse: çıkış günü kısmî 1. hafta sayılır (ürün çıkış günü açılır, pazartesi 2. hafta başlar). **Öneri: çıkışı pazartesiye koymak.** (Soru 1.)
- Takvim yalnız `hafta ≥ 1` için geçerli. `TAKVIM_HAFTA1 = null` ya da `haftaKey < TAKVIM_HAFTA1` iken **bugünkü otomatik dönüş** çalışır (geriye uyum, §5).

### 2.2 Çıkıştan önce ne görünür

| Dönem | Haftanın ürünü | Vitrin | Not |
|---|---|---|---|
| Çıkışa kadar (bugün) | Otomatik dönüş (6 hafta döngü) | Otomatik | Deneme; Törehan'ın telefon testi için yeterli |
| Takvim yazıldı, çıkış öncesi | Hâlâ otomatik | Otomatik | Takvim yalnız `haftaKey ≥ HAFTA1` iken devreye girer; önceden yazmak bugünü bozmaz |
| Çıkış haftası (H1) | Takvim H1 | Otomatik | Güçlü ürünle açılır |
| H9 sonrası | Takvimde satır varsa takvim; yoksa otomatik döner | Otomatik | Aylık tur boşluğu doldurur; boşluk "çökme" değil, sessiz geri dönüş |

### 2.3 Sezon: takvim ayı mı, 4 hafta mı

Bugün pass ve rank **takvim ayı** üzerinden çalışır (`pass.js: ay anahtarı`, `rank.js`), sezon geçişi cihaz saatine bağlıdır. Haftalık ürün ve Haftalık Kuyu ise **pazartesi** haftasıdır. İki ızgara örtüşmez: bir hafta iki aya düşebilir (28/12 haftası: 28/12–03/01).

| Seçenek | Artı | Eksi |
|---|---|---|
| **A. Sezon = takvim ayı (öneri)** | Kod aynı kalır (`js/pass.js`, `js/rank.js`); pass ve rank aynı gün döner; "Ocak sezonu" anlaşılır; Şubat için 4 hafta, Mart 5 | Ay 4 ya da 5 pazartesi içerir; hafta ay sınırında bölünür |
| B. Sezon = 4 hafta | Hepsi eşit uzun; takvim temiz | pass/rank/rozet adlandırması (`sezon: '2027-01'`) ve geçiş kodu yeniden yazılır; 13 sezon ≠ 12 ay; mağaza ve etkinlik takvimiyle uyumsuz |

**Öneri A.** Kural: **haftanın ürünü pazartesiye göre, sezon ayın 1'ine göre.** Bir hafta iki aya düşerse ürün haftanın pazartesi ayına ait sayılır ("sezon haftası" = ayın o pazartesisiyle ayı). Böylece "sezon N. hafta" tablosu: ayın pazartesilerini say.

Örnek (H1 = 04/01/2027): Ocak pazartesileri 04, 11, 18, 25 → Ocak = H1–H4. Şubat pazartesileri 01, 08, 15, 22 → Şubat = H5–H8. 01/03/2027 pazartesi → Mart'ın 1. haftası (= H9). 28/12 haftasının ürünü 03/01'e kadar sürer; Ocak pass'i 01/01'de açılır (kabul edilen küçük örtüşme).

### 2.4 Mağaza ve web aynı takvimi görür mü

- **Evet, aynı kaynak:** her ikisi de aynı `js/` dosyalarını çalıştırır (Capacitor paketi web kodunu taşır; `docs/istisare-9-cikis.md` Faz C). Takvim `js/takvim.js` içine yazılır.
- **Fark:** web (GitHub Pages) ~1 dakikada güncellenir; mağaza paketi inceleme ve kullanıcı güncellemesiyle gecikir. Eski sürümdeki kullanıcı **yeni satırları bilmez** → takvim bittiğinde otomatik dönüşe düşer.
- **Önlem:** her sürümde takvim **en az 8 hafta ilerisini** içerir (aylık tur 4 hafta + güvenlik payı); aylık sürüm, takvimin bitmesine ≥ 4 hafta kala mağazaya çıkar. Sunucudan canlı takvim çekmek (Worker `takvim.json`) şimdilik önerilmez: ürün çizimi koda bağlı, yeni ürün zaten yeni sürüm ister (§7 soru 3).

## 3 · Özel günler ve etkinlikler (08/12 eki)

> Kaynak: Törehan'ın 08/12 kararları (Fable aracılığıyla). Bu bölüm planlama içindir; koda dokunulmadı. Takvim özel günleri de barındırır: sıradan haftalık/aylık etkinlikten öte Cadılar Bayramı, yılbaşı gibi günler; bunlar bedava içerik fikridir. Özel günü olmayan haftalarda ayda bir serbest etkinlik haftası vardır (§3.4, karar D10).
> Tarihler 2027 içindir. "Yıla göre değişir" yazanlar her yıl yeniden hesaplanır. Oyunun gün sınırı İstanbul saatidir (`js/game.js:565-567`); özel gün haftası pazartesi 00:00 TR saatiyle başlar, dünyanın her yerinde aynı anda.

### 3.1 Kurallar (karar)

| # | Karar |
|---|---|
| K1 | **Dinî günler için etkinlik yok.** Hiçbir dinin bayramı ya da kutsal günü ad, simge ya da tema olarak kullanılmaz. Aralık sonu "yılbaşı / kış" temasında Noel adı ve simgeleri yok |
| K2 | Cadılar Bayramı ve yılbaşı kalır (Törehan'ın örnekleri). Cadılar'da dinî simge yok (§3.2) |
| K3 | **Ana takvim global:** dünyada yaygın, dinî olmayan günler ve mevsimler |
| K4 | **Türkiye ulusal günleri** (23 Nisan, 19 Mayıs, 30 Ağustos, 29 Ekim) ayrı katmandır: **herkese görünür (D7)**, küçük ve saygılı, satış ya da indirim bağlanmaz; süste bayrak olur, Atatürk çizimi olmaz (D8, §3.6) |
| K5 | **Etkinlik birimi 1 hafta** (pazartesi–pazar). Aylık olan yalnız pass sezonu. Özel gün etkinliği, o ayın içinde özel günü kapsayan haftadır |
| K6 | Aynı haftaya iki global özel gün düşerse hafta bölünebilir (§3.5). Türkiye günü haftayı bölmez |
| K7 | Dinî/kültürel kökeni baskın olan gün çıkar, yerine mevsim teması ya da serbest etkinlik konur. **Tartışmalı günlerden yalnız Sevgililer Günü girer (D9);** Ay Yeni Yılı, Nevruz, 8 Mart, 1 Mayıs, Anneler Günü ve Babalar Günü girmez |
| K8 | Hoook kuralları değişmez: tek para ateşböceği, her şey kozmetik, güçlendirme satılmaz, hikâyede ölüm yok, zorluk eklenmez (`CLAUDE.md` §3) |
| K9 | **Sevgililer Günü haftası** etkinlik olur; dinî simge yok, **Aziz Valentin adı ve simgesi yok** (kupa, ok, aziz yok). Tema kuyu/fener/ateşböceği dünyasına uygun: iki fener, eşli ateşböceği, köz kalp (§3.2) |

### 3.2 12 aylık özel gün analizi (çıkış tarihinden bağımsız)

Karar sütunu: **al** · **çıkar → mevsim ya da serbest etkinlik** (08/12 kararlarıyla hepsi kesinleşti; "karar Törehan'da" kalmadı). Tür: **P** pass sezon teması · **E** 1 haftalık etkinlik · **V** yalnız kozmetik/vitrin (1 günlük süs ya da eşya).

| Ay | Gün | Tarih 2027 | Sabit mi | Dinî/kültürel köken | Karar | Hoook teması | Tür |
|---|---|---|---|---|---|---|---|
| Ocak | Yılbaşı | 01/01 (Cuma) | Sabit | Gregoryen takvim başı; laik | **al** | Yıl Feneri: eski yılın son ateşböceği, yeni yılın ilk feneri yanar | P + E (hafta 28/12–03/01 2026–27) |
| Ocak | Kış (mevsim) | Ocak boyu | Sabit | Mevsim | **al** | Buz Feneri (mevcut sezon, `js/pass.js:40`) | P |
| Şubat | Dünya Sulak Alanlar Günü | 02/02 (Salı) | Sabit | BM/Ramsar; laik | **al** | Su Fenerleri: kuyu suyu, yansıyan fener | E |
| Şubat | Ay Yeni Yılı | 06/02 (Cumartesi) | **Yıla göre değişir** (21/01–20/02 arası) | Doğu Asya geleneksel takvim; aile ve atalara saygı, tapınak öğeleri var | **çıkar** (08/12, D9) | Yerine serbest etkinlik haftası ya da mevsim teması; ad ve hayvan burcu yok | — |
| Şubat | Sevgililer Günü | 14/02 (Pazar) | Sabit | Adın kökeni Aziz Valentin (Hristiyan aziz); bugün çoğunlukla ticari/laik | **al** (08/12, D9; tartışmalı günlerden tek giren) | **"İki Fener"** haftası (08–14/02): yan yana iki fener, eşli ateşböceği, köz kalp. **Dinî simge yok; Aziz Valentin adı/simgesi yok.** Şubat pass teması **"Kor Kalp"** (öneri, §7.2 soru 6) | E + P |
| Mart | Dünya Kadınlar Günü | 08/03 (Pazartesi) | Sabit | BM; emek ve hak hareketi, laik ama siyasi çağrışım | **çıkar** (08/12, D9) | Kullanılmaz; o hafta serbest etkinlik olabilir | — |
| Mart | Bahar ekinoksu | 20/03 (Cumartesi) | Yıla göre ±1 gün (19–21/03) | Astronomik | **al** | Gün Eşitliği: gün ve gece eşit, fener yarı yanık | V |
| Mart | Nevruz | 20–21/03 | Yıla göre | Pers/Orta Asya bahar bayramı; Zerdüşt kökenli öğeler var | **çıkar** (08/12, D9; ekinoks adıyla anılır, bayram adı yok) | — | — |
| Mart | Dünya Su Günü | 22/03 (Pazartesi) | Sabit | BM; laik | **al** | Su ve Fener Saati: kuyunun suyu (tek tehlike) dostça görünür | E + P ("Çözülme") |
| Mart | Dünya Saati | 27/03 (Cumartesi) | Yıla göre (Mart'ın son cumartesisi) | WWF kampanyası; laik | **al** (Su Günü haftasına katılır) | Işıkları kıs: Günlük'te "karanlık hissi" | E (aynı hafta) |
| Mart | Paskalya | 28/03 (Pazar) | **Yıla göre değişir** | Hristiyan | **çıkar → bahar** | Bahar teması Mart'ta zaten var (Çözülme); Paskalya adı ve yumurta, tavşan simgesi yok | — |
| Nisan | Şaka Günü | 01/04 (Perşembe) | Sabit | Avrupa halk geleneği; dinî değil | **al** (küçük) | Ters Gün: yalnız kozmetik şaka (ör. baş aşağı çizilmiş fener süsü); oyun mekaniği değişmez | V (1 günlük) |
| Nisan | Dünya Günü | 22/04 (Perşembe) | Sabit | BM; laik | **al** | Yeşeren Kuyu: duvarlardan otlar, kökler | E + P |
| Mayıs | Hıdırellez | 06/05 (Perşembe) | Sabit (Türk/Balkan) | Halk inancı, dinî öğeler | **çıkar → bahar** | Mevsim: Mayıs sezonu bahar ortası | — |
| Mayıs | Emek Günü | 01/05 (Cumartesi) | Sabit | İşçi hareketi; siyasi çağrışım | **çıkar** (08/12, D9) | Kullanılmaz | — |
| Mayıs | Anneler Günü | 09/05 (Pazar; 2. pazar) | **Yıla göre; ülkeye göre farklı** (Mart/Mayıs) | Kültürel; Britanya'da dinî kökeni var, ABD biçimi laik | **çıkar** (08/12, D9; tarih dünyada ortak değil, aile hassasiyeti) | — | — |
| Mayıs | Dünya Arı Günü | 20/05 (Perşembe) | Sabit | BM; laik | **al** | Ateşböceği Sürüsü: ateşböceği mevsimi, ışık böcekleri | E + P |
| Haziran | Yaz gündönümü | 21/06 (Pazartesi) | Yıla göre ±1 gün | Astronomik (mevsim) | **al** | En Uzun Gün: kuyuya en çok ışık girer, karanlık kısalır | E + P |
| Haziran | Dünya Müzik Günü | 21/06 | Sabit | Fransa kökenli, laik | **al** (gündönümü haftasına katılır) | Çıra'nın ipinde ses: müzik zaten oyunda (`js/muzik.js`) | E (aynı hafta) |
| Haziran | Dünya Çevre Günü | 05/06 (Cumartesi) | Sabit | BM | **çıkar** (Dünya Günü tekrar olur) | — | — |
| Haziran | Babalar Günü | 20/06 (Pazar; 3. pazar) | **Yıla göre; ülkeye göre farklı** | Kültürel | **çıkar** (08/12, D9; Anneler ile aynı gerekçe) | — | — |
| Temmuz | Dünya Dostluk Günü | 30/07 (Cuma) | Sabit | BM; laik | **al** | Dostluk Fenerleri: iki fener yan yana, yaz gecesi (Kapışma'ya uyar) | E + P |
| Temmuz | 4 Temmuz | 04/07 | Sabit | ABD ulusal günü | **çıkar** (global değil) | — | — |
| Ağustos | Perseid göktaşı yağmuru | 12–13/08 (Perşembe–Cuma) | Yıla göre ±1 gün | Astronomik | **al** | Yıldız Yağmuru: Çıra yıldız kaymasını izler (katalogda "Yıldız kayması" `kr-yildiz` var, `js/ekonomi.js:29`) | E + P |
| Ağustos | Uluslararası Gençlik Günü | 12/08 | Sabit | BM | **çıkar** (aynı gün Perseid daha güçlü) | — | — |
| Eylül | Dünya Barış Günü | 21/09 (Salı) | Sabit | BM; laik | **al** | Barış: Kapışma modunda iki feneri yan yana "selam" teması | E (3 gün) |
| Eylül | Sonbahar ekinoksu | 23/09 (Perşembe) | Yıla göre ±1 gün | Astronomik | **al** | Eşit Gece: hasat başı, ateşböceği gecesi | E (4 gün) + P ("Denge") |
| Ekim | Cadılar Bayramı | 31/10 (Pazar) | Sabit | Kelt güz geleneği + Hristiyan "Tüm Azizler arifesi"; bugün küresel laik kostüm şenliği | **al** (Törehan'ın örneği) | Kabak Feneri / Gölge Gecesi: kabak fener, maske, gölge. **Dinî simge yok (haç, kilise, aziz); şeytan/cehennem teması yok** | E + P |
| Kasım | Tüm Azizler | 01/11 | Sabit | Hristiyan | **çıkar** | — | — |
| Kasım | Dünya Çocuk Günü | 20/11 (Cumartesi) | Sabit | BM | **çıkar** (oyun çocuk hedefli değil; belirgin tema zor) | — | — |
| Kasım | Şükran Günü | 25/11 (Perşembe; 4. perşembe) | **Yıla göre; yalnız ABD** | Hasat + Hristiyan öğeleri; ABD ulusal | **çıkar → hasat** | Hasat mevsimi: Sis ve Hasat (genel sonbahar) | — |
| Kasım | Sonbahar/hasat (mevsim) | Kasım boyu | Sabit | Mevsim | **al** (serbest etkinlik) | Sis ve Hasat: sisli kuyu, geç ateşböceği | P + S |
| Aralık | Kış gündönümü | 22/12 (Çarşamba; 2026'da 21/12 Pazartesi) | Yıla göre ±1 gün | Astronomik; gündönümü şenlikleri dinî köken taşıyabilir, **yalnız astronomik olay kullanılır, bayram adı yok** | **al** | Uzun Gece: en uzun gece, fener en çok yanar | E + P |
| Aralık | Noel | 25/12 | Sabit | Hristiyan | **çıkar** (K1) | Adı ve simgeleri (ağaç, hediye, kar adam, Noel Baba) yok | — |
| Aralık | Yılbaşı arifesi | 31/12 (Cuma) | Sabit | Laik | **al** (Ocak'taki Yılbaşı haftasıyla aynı etkinlik) | Yıl Feneri | E |

**Ay → tema özeti (12 ay):**

Son sütun: ayda bir **serbest hafta** (D10; havuz §3.3; tarihler 2027 önerisi, aynı fikir art arda gelmez). Kasım'da özel gün yoktur; onun tek etkinliği zaten serbest haftadır, ek hafta yok.

| Ay | Pass sezonu teması (taslak ad) | Özel gün etkinliği (hafta) | Kaynak | Serbest hafta (öneri) |
|---|---|---|---|---|
| Ocak | Buz Feneri (mevcut) | Yıl Feneri (28/12–03/01) | Yılbaşı + kış | 11–17/01 S3 Yay |
| Şubat | **Kor Kalp** (öneri) | Su Fenerleri (01–07/02) + **İki Fener** (08–14/02, Sevgililer) | Sulak Alanlar Günü + Sevgililer Günü | 15–21/02 S1 Ateşböceği Gecesi |
| Mart | Çözülme | Su ve Fener Saati (22–28/03); Gün Eşitliği 1 gün (20/03) | Su Günü + ekinoks | 08–14/03 S6 Hız |
| Nisan | Yeşeren Kuyu | Yeşeren Kuyu (19–25/04); Ters Gün 1 gün (01/04) | Dünya Günü | 05–11/04 S2 Rüzgâr |
| Mayıs | Ateşböceği Sürüsü | Ateşböceği Sürüsü (17–23/05) | Arı Günü | 03–09/05 S4 Sarkaç |
| Haziran | En Uzun Gün | En Uzun Gün (21–27/06) | Gündönümü + Müzik Günü | 07–13/06 S5 Geçit |
| Temmuz | Dostluk Fenerleri | Dostluk Fenerleri (26/07–01/08) | Dostluk Günü | 12–18/07 S3 Yay |
| Ağustos | Yıldız Yağmuru | Yıldız Yağmuru (09–15/08) | Perseid | 02–08/08 S2 Rüzgâr |
| Eylül | Denge ("Eşit Gece") | Barış (20–22/09, 3 gün) + Eşit Gece (23–26/09, 4 gün) | Barış Günü + ekinoks | 06–12/09 S1 Ateşböceği Gecesi |
| Ekim | Kabak Feneri | Gölge Gecesi (25–31/10, tam hafta) + Türkiye katmanı 29/10 (1 gün) | Cadılar Bayramı | 11–17/10 S6 Hız |
| Kasım | Sis ve Hasat | Yok (tek etkinlik serbest) | Mevsim | 15–21/11 S7 Karanlık hafta |
| Aralık | Uzun Gece | Uzun Gece (20–26/12) + Yıl Feneri (27/12–02/01/2028) | Gündönümü + yılbaşı | 06–12/12 S8 Ayna hafta |

S7 ve S8 orta kod işidir (§3.3); yetişmezse yerine S1–S6'dan biri konur. Ay sonu ve ay başı pass geçişinde serbest hafta iki aya yayılmaz (hepsi ay içinde).

**Türkiye günleri sütunu (ayrı katman, her ay):**

| Ay | Türkiye günü | Tarih 2027 | Not |
|---|---|---|---|
| Nisan | 23 Nisan Ulusal Egemenlik ve Çocuk Bayramı | 23/04 (Cuma) | Dünya Günü haftasında (19–25/04) |
| Mayıs | 19 Mayıs Atatürk'ü Anma, Gençlik ve Spor Bayramı | 19/05 (Çarşamba) | Arı Günü haftasında (17–23/05) |
| Ağustos | 30 Ağustos Zafer Bayramı | 30/08 (Pazartesi) | Yıldız Yağmuru'ndan sonraki hafta; çakışma yok |
| Ekim | 29 Ekim Cumhuriyet Bayramı | 29/10 (Cuma) | **Cadılar haftasında** (25–31/10); çözüm kabul edildi: tam hafta Cadılar + 29/10'da 1 günlük Türkiye katmanı (§3.5, D11) |
| Diğer aylar | — | — | Ocak–Mart, Haziran–Temmuz, Eylül, Kasım, Aralık: yok |

Ayrı listede ama **kararın dışında** (Törehan seçmedi, anma/siyasi niteliği güçlü): 18 Mart Çanakkale, 15 Temmuz, 10 Kasım. Bunlar için hiçbir şey yapılmaz; ekleme istenirse Törehan karar verir. Dinî Türkiye bayramları K1 gereği hiç yoktur.

### 3.3 Etkinlik seçimi: önce özel gün, yoksa serbest havuz

Kural: **her ayın sezonu ve etkinliği önce o ayın özel gününden gelir** (§3.2). Belirgin özel gün yoksa (ör. Kasım; Ocak–Nisan başında boş haftalar) **serbest etkinlik havuzundan** biri seçilir. Seçim **deterministik ve takvimde önceden yazılı** (rastgele sayı yok): `js/takvim.js` her hafta için `etkinlik: 'ozel:golge-gecesi'` ya da `'serbest:ruzgar'` yazar; aynı yıl içinde aynı serbest fikir iki kez art arda gelmez.

**Serbest etkinlik havuzu (8 fikir).** Önce mevcut mekaniklerle yapılabilenler (kod işi küçük). Her biri 1 hafta, ana ekranda küçük etiket + haftalık ücretsiz hatıra rozeti (0–1 çizim).

| # | Ad | Ne olur | Mevcut mekanik | Kod işi |
|---|---|---|---|---|
| S1 | Ateşböceği Gecesi haftası | Günlük Kuyu 7 gün "Ateşböceği gecesi" kuralı: karar noktalarında ateşböceği daha sık | Kural `ates` (`js/gen.js:529`) | Küçük: gün kuralı takvim üzerinden sabitlenir |
| S2 | Rüzgâr haftası | 7 gün "Rüzgâr günü": şeritler sık, akışla geç | Kural `ruzgar` (`:528`) | Küçük |
| S3 | Yay haftası | 7 gün "Yay günü": tut, fırla, tepede süzül | Kural `yay` (`:527`) | Küçük |
| S4 | Sarkaç haftası | 7 gün "Sarkaç günü": sallanan halkalar bol | Kural `sarkac` (`:530`) | Küçük |
| S5 | Geçit haftası | 7 gün "Geçit günü": çiftler sık | Kural `gecit` (`:531`) | Küçük |
| S6 | Hız haftası | 7 gün "Hız günü": mavi hız halkaları sık | Kural `hiz` (`:532`) | Küçük |
| S7 | Karanlık hafta | Günlük'te karanlık görüntüsü (yalnız görüntü, mekanik değişmez); fener ışığı daralır | `drawKaranlik` (bugün yalnız Maden II ve Kristal II bölge kuralı: `CLAUDE.md` §3) | Orta: Günlük kuralı olarak yeni; yeni günden itibaren |
| S8 | Ayna hafta | Günlük'te halkalar aynalı yerleşir (rastgele sayı çekmez, sonradan yansıtma) | `AYNA_BOLGE` (bugün yalnız ikinci yolculuk bölgeleri) | Orta: Günlük kuralı olarak yeni; yeni günden itibaren |

Not: Günlük kural bugün **gün mod 6** ile döner (`js/gen.js:544-547`). Serbest etkinlik haftasında takvim bu kuralı o 7 gün için sabitler; art arda aynı kural yok garantisi o hafta bozulur (kabul). Hafta bitince `gün mod 6` kaldığı yerden sürer, geçmiş ve gelecek tohumlar değişmez. Sarkıt günü (beğenilmedi) havuzda yok. Haftalık Kuyu'da kural yok (`js/gen.js:856-863`); etkinlik yalnız Günlük kuralını etkiler, Haftalık'a kural eklemek ayrı bir iştir.

### 3.4 Özel gün olmayan haftalar: (a) her hafta ya da (b) ayda bir

**Karar (Törehan 08/12, D10): (b) ayda bir serbest etkinlik haftası.** Aşağıdaki karşılaştırma gerekçe olarak kalır.

| | (a) Her hafta bir etkinlik | (b) Ayda bir serbest etkinlik haftası |
|---|---|---|
| Etkinlik sayısı / yıl | 52 (≈14 özel gün + ≈38 serbest) | ≈26 (≈14 özel gün + 12 serbest) |
| Çizim / ay (etkinlik katmanı) | Ayda ≈4 etkinlik: 1 özel gün (2–3) + 3 serbest (0–1 her biri) → ≈5–6; pass'in 7 çizimine eklenir (≈12–13/ay, yılda ≈150) | Ayda ≈2 etkinlik: 1 özel gün (2–3) + 1 serbest (0–1) → ≈3–4; pass 7'ye eklenir (≈10–11/ay, yılda ≈125) |
| Kod işi | Aynı takvim motoru (`js/takvim.js` `etkinlik` alanı); serbest etkinlik her hafta sabit kural, ek maliyet ≈0; ama S7–S8 gibi orta işler daha sık gerekir | Aynı motor; serbest etkinlik ayda 1, S1–S6 yetişir (6 fikir = 6 ay) |
| Oyuncu | Her hafta "ne var" merakı; ama etkinlik sıradanlaşır, "özel gün" hissi kaybolur; sürekli bildirim yorgunluğu | Özel gün haftaları belirgin kalır; serbest hafta küçük sürpriz |
| Risk | Hazırlık yükü ve test (her hafta bir sürüm değil ama içerik sıkı) | Düşük |

**Kabul edilen: (b).** Her ay **en az bir etkinlik** şart (özel gün ya da serbest); özel gün etkinliği olan ayda ayrıca bir serbest hafta isteğe bağlı (çizim yoksa maliyet yok). Serbest etkinlik çizimsiz olabilir (mevcut kurallar); özel gün ise tam paket. (a) önerilmez: üretim yükü ~2 katı, özel günlerin değeri düşer.

### 3.5 Hafta çakışması ve bölme

Türkiye günü global haftayı **bölmez** (K6). Üç durum:

| Durum | Çözüm |
|---|---|
| **Global + global, aynı hafta** | Hafta ikiye bölünür: **ilk yarı** pazartesiden iki özel günün ortasına kadar (orta gün dahil), **ikinci yarı** ertesi günden pazara. Eşitlikte kısa yarı ikinci. Örnek: Barış 21/09 (Sal), ekinoks 23/09 (Per), orta 22/09 → **3 + 4**: Barış Pzt–Çar (20–22/09), Eşit Gece Per–Paz (23–26/09) |
| **Global + Türkiye, aynı hafta** | Global etkinlik **bütün hafta** sürer. TR günü **kendi 1 gününde ayrı katman** olarak çalışır (herkese görünür, D7): ana ekran süsü o gün bütün oyuncularda Türkiye süsü olur, global süsün yerini alır; global etkinliğin kuralı, görevi, ödülü o gün de sürer (§3.6) |
| 3 özel gün | Önceliğe göre biri hafta; diğerleri 1 günlük kozmetik. Öncelik: Cadılar > yılbaşı > gündönümü > ekinoks > BM günleri |

**Ekim çakışması (29/10 Cuma Türkiye, 31/10 Pazar Cadılar; hafta 25–31/10). Karar (Törehan 08/12, D11): A kabul edildi;** B ve C değerlendirildi, seçilmedi.

| Seçenek | İçerik | Artı | Eksi |
|---|---|---|---|
| **A (kabul): katman** | Gölge Gecesi 25–31/10 bütün hafta; 29/10'da bütün oyuncularda ana ekran süsü Cumhuriyet süsü olur (yalnız o gün), Gölge Gecesi süsü ertesi gün (30/10) geri gelir | İki gün de tam yer; Cumhuriyet Bayramı gölgede kalmaz, kabak fener ile aynı ekranda karışmaz | Süs iki kez değişir |
| B: böl 4 + 3 | 25–28/10 Gölge Gecesi hazırlığı, 29–31/10 TR günü + Cadılar | Hazırlık haftası | TR günü Cadılar içine gömülür, saygısız görünebilir; Cadılar 3 güne sıkışır |
| C: 29/10 tek başına | 29/10 yalnız TR; Cadılar 30–31/10 (2 gün) | TR günü bütünüyle ayrı | Cadılar çok kısa; hazırlanan eşya yetişmez |

Bölmeler için kısa etkinliğin **en küçük biçimi:**

| Biçim | Süre | İçerik | Çizim |
|---|---|---|---|
| **1 günlük (mini)** | 1 gün | Ana ekran süsü + tek bildirim; isteğe bağlı ücretsiz hatıra rozeti (gün içinde girenlere, ertesi hafta sonuna kadar alınır) | 1 (süs) + 0–1 (rozet) |
| **3 günlük (yarım)** | 3 gün | Süs + Günlük kuralı sabit (gün sayısı kadar) + 1 etkinlik eşyası (örn. 3 Günlük koşu görevi) | 2 |
| **Tam hafta** | 4–7 gün | Süs + Günlük kuralı + etkinlik eşyası (1–2) + isteğe bağlı haftanın ürünü teması | 2–3 |

### 3.6 Etkinliğin oyundaki biçimi ve Türkiye günleri

**Bugünkü `etkinlik` alanı:** katalog kaydındaki serbest metin, "nereden geldiği" anlamına gelir (`js/ekonomi.js:21` yorumu, ör. `etkinlik: 'Sezon 1 ödülü'`, `:30`). Etkisi: (1) `satinAl` bu eşyayı satın aldırmaz (`neden: 'etkinlik'`, `js/ekonomi.js:340`); (2) `satilir` yanlış döner, Market ve kutudan çıkmaz (`:354`, `:564`); (3) arayüzde "ETKİNLİK", "SEZON" ya da "BÖLGE" etiketi ve "… olarak açılır; Market'te satılmaz" notu (`js/screens.js:1472`, `:1572`, `:1732`, `:1744-1746`); (4) metin çeviriye girer (`:161`). **Tarih bilgisi yok:** eşyanın nasıl açıldığı başka alanlarla yapılır (`bolgeOdul`, `sezon`+`pass`+`basamak`, `lig`, `isik`, `js/ekonomi.js:108-128`). Yani etkinlik eşyası bugün **olaya bağlı**; tarih penceresi ("yalnız 17–23 Mayıs'ta alınır") yeni kod gerektirir (yeni alan, örn. `ozelGun: 'golge-2027'` ve kazanım koşulu).

**Biçim seçenekleri (mevcut sistemlerle):**

| # | Biçim | Mevcut mu | Çizim | Kod işi |
|---|---|---|---|---|
| F1 | **Pass sezon teması** | Evet (`SEZONLAR`, `js/pass.js:39-41`) | 7 / ay (ay başı, özel günle paylaşılır) | Yok (veri) |
| F2 | **Günlük özel kuralı** (mevcut 6 kuraldan biri 7 gün sabit) | Kural var, sabitleme yok | 0 | Küçük: takvim üzerinden `gunKurali` geçersiz kılma |
| F3 | **Haftalık Kuyu özel kuralı** | Yok (`js/gen.js:856-863`) | 0 | Büyük; ilk dönemde yok |
| F4 | **Etkinlik eşyası** (ücretsiz, görevle kazanılır) | `etkinlik` alanı var, tarih penceresi yok | 1–2 | Orta: kazanım + pencere |
| F5 | **Haftanın ürünü** (temaya uygun) | Evet (takvim açık liste, §2.1) | 1 (yeni ürün) ya da 0 (katalogdaki ürün) | Yok |
| F6 | **Ana ekran süsü** | **Yok** (bugün kodda mevsim/etkinlik süsü yok) | 1 | Orta: tarih kapılı arka plan katmanı |

**Özel gün başına paket (öneri):**

| Etkinlik | Biçim | Çizim |
|---|---|---|
| Yıl Feneri (yılbaşı) | F1 + F2 (`ates`) + F4 + F6 | 3 |
| Su Fenerleri (02/02) | F2 (`ruzgar`) + F6 | 1 |
| İki Fener (Sevgililer, 08–14/02) | F1 ("Kor Kalp") + F2 (`ates`) + F4 (eşli ateşböceği) + F6 (iki fener süsü) | 2 |
| Su ve Fener Saati (22/03) | F1 + F2 (S7 karanlık, yeni) + F4 + F6 | 3 |
| Gün Eşitliği (20/03, 1 gün) | F6 | 1 |
| Ters Gün (01/04, 1 gün) | F6 | 1 |
| Yeşeren Kuyu (22/04) | F1 + F2 + F4 + F6 | 3 |
| Ateşböceği Sürüsü (20/05) | F1 + F2 (`ates`) + F4 + F5 + F6 | 3 |
| En Uzun Gün (21/06) | F1 + F2 + F4 + F6 | 3 |
| Dostluk Fenerleri (30/07) | F1 + F4 + F6 | 2 |
| Yıldız Yağmuru (12/08) | F1 + F4 + F5 (**Yıldız kayması** `kr-yildiz` haftanın ürünü) + F6 | 2 |
| Barış (3 gün) | F2 + F6 | 1 |
| Eşit Gece (4 gün) | F1 + F2 + F6 | 2 |
| Gölge Gecesi (Cadılar) | F1 + F2 + F4 + F5 + F6 | 3 |
| Uzun Gece (21–22/12) | F1 + F2 + F4 + F6 | 3 |

Not: pass sezon çizimleri (F1) ayrıca ay başı 7 çizim sayılır; tabloda yalnız **etkinlik katmanının** çizimi var. Üretim yükü yılda ≈30 özel gün etkinlik çizimi + 4 Türkiye süsü + 4 hatıra rozeti + 84 pass çizimi. Aralık 2026 gündönümü haftası (21–27/12/2026) bugünkü ön sezon "Kış Işığı" ile örtüşür; ayrı çizim istemez.

**Türkiye günleri: biçim ve görünürlük.**

Biçim (K4): her Türkiye günü **küçük ve saygılı**: (1) **1 günlük ana ekran süsü** (F6) ve (2) **ücretsiz hatıra eşyası** (rozet ya da küçük süs; o gün girenler alır, o haftanın sonuna kadar alınabilir ki "kaybolmasın"). **Satış, indirim, ödül çarpanı, haftanın ürünü bağlanmaz.** Yazı sade ("Cumhuriyet Bayramı kutlu olsun" türü).

**Çizim kuralı (Törehan 08/12, D8): BAYRAK OLSUN, ATATÜRK YOK.** Atatürk portresi, silüeti ya da karikatürü hiçbir süste ve rozette çizilmez. Türk bayrağı çizilebilir; kural (Türk Bayrağı Kanunu ve tüzüğünün oran ve renkleri esas alınır):

| # | Bayrak çizim kuralı |
|---|---|
| B1 | Resmî ölçü ve renklere uygun: kırmızı ve beyaz, kanundaki en/boy oranı, ay ve yıldızın kanundaki konumu |
| B2 | Bozulmadan çizilir: **çizgi film deformasyonu yok** (ezme, uzatma, kalın dış çizgiyle şekil bozma, yüz ya da göz ekleme yok) |
| B3 | Üstüne süs, karakter ya da yazı bindirilmez (Çıra, ateşböceği, konfeti, ışık huzmesi bayrağın önüne girmez) |
| B4 | Yere değmez ve aşağı sarkmaz: direkte ya da askıda, dik ve yukarıda durur |
| B5 | **Uygulamadan önce çizim taslağı Fable'a gelir;** onaysız oyuna girmez |

Bayrak yalnız süste (F6) kullanılır; hatıra rozetleri fener motifli kalır (bayrak rozete girerse B1–B5 aynen geçerli).

| Gün | Süs | Hatıra eşyası (taslak) |
|---|---|---|
| 23 Nisan | Fener balonu süsü + kurallı bayrak | "Çocuk Bayramı" rozeti |
| 19 Mayıs | Gençlik fenerleri süsü + kurallı bayrak | "19 Mayıs" rozeti |
| 30 Ağustos | Sade ışık süsü + kurallı bayrak | "Zafer" rozeti |
| 29 Ekim | Işık süsü + kurallı bayrak | "Cumhuriyet" rozeti |

**Dünyadaki oyuncuya nasıl görünür. Karar (Törehan 08/12, D7): T1, herkese.** Değerlendirilen diğer seçenekler seçilmedi: T2 yalnız Türkçe dili; T3 yalnız Türkiye bölgesi (güvenilmez ölçüt); T4 dil ya da bölge (iki ölçüt, daha çok test).

**Yabancı oyuncu için bağlam cümlesi (öneri).** Süs ve rozet açıklamasında tek kısa cümle çıkar; yalnız olgu, siyasi yorum ve övgü sıfatı yok. Metin `js/dil.js` kuralıyla Türkçe yazılır, İngilizcesi sözlüğe girer. Törehan onayı bekler (§7.2 soru 11).

| Gün | TR | EN |
|---|---|---|
| 23 Nisan | Bugün Türkiye'de Ulusal Egemenlik ve Çocuk Bayramı; 1920'de Türkiye Büyük Millet Meclisi'nin açılışı anılır. | Today Türkiye marks National Sovereignty and Children's Day, recalling the opening of its parliament in 1920. |
| 19 Mayıs | Bugün Türkiye'de Atatürk'ü Anma, Gençlik ve Spor Bayramı. | Today Türkiye marks the Commemoration of Atatürk, Youth and Sports Day. |
| 30 Ağustos | Bugün Türkiye'de Zafer Bayramı; 1922'deki Başkomutanlık Meydan Muharebesi'nin zaferi anılır. | Today Türkiye marks Victory Day, recalling the decisive 1922 victory of the War of Independence. |
| 29 Ekim | Bugün Türkiye Cumhuriyeti'nin kuruluş günü. | Today Türkiye celebrates the founding of its Republic. |

Not: 19 Mayıs cümlesi günün resmî adını olduğu gibi kullanır. "Atatürk yok" kararı (D8) çizim içindir; metinde resmî adı kısaltmak saygısız görünebilir. Fable onaylarsa bu biçim kalır (soru 11).

## 4 · İlk 2 sezonun taslak takvimi

Varsayım: **H1 = 04/01/2027 (pazartesi)**, ilk gerçek pass sezonu Ocak ile hizalı. Çıkış tarihi farklıysa tarihler kayar, **sıra aynı kalır** (tablodaki H numaraları).

### 4.1 Hafta hafta (örnek A: çıkış Ocak)

Kaynak sütunu: **M** = katalogda var; **Y** = yeni çizim gerekir (yedek: tablonun altında).

| Hafta | Tarih | Sezon / tema | Haftanın ürünü | Kaynak | Fiyat | Pass şeridi (ücretli şerit öne çıkanı) | Günlük kural (bugünkü sıraya göre) | Etkinlik |
|---|---|---|---|---|---|---|---|---|
| H1 | 04/01–10/01 | Ocak · Buz Feneri | **Yıldız kayması** (`kr-yildiz`, Efsane) | M | 1200 | Basamak 1 Kuzey ışığı ip | Ateşböceği gecesi, Sarkaç, Geçit, Hız, Yay, Rüzgâr, Ateşböceği gecesi | Çıkış haftası |
| H2 | 11/01–17/01 | Ocak | Taç (`bas-tac`, Destansı) | M | 650 | Basamak 6 Kulaklık | Sarkaç, Geçit, Hız, Yay, Rüzgâr, Ateşböceği gecesi, Sarkaç | Serbest: S3 Yay haftası (kural 7 gün `yay`) |
| H3 | 18/01–24/01 | Ocak | Fener ruhu (`kr-ruh`, Destansı karakter) | M | 560 | Basamak 12 Buz çerçeve | Geçit, Hız, Yay, Rüzgâr, Ateşböceği gecesi, Sarkaç, Geçit | — |
| H4 | 25/01–31/01 | Ocak | Melek kanadı (`atki-kanat`, Destansı sırt) | M | 600 | Basamak 18 Kayak gözlüğü, 24 Kar tanesi rozeti, 30 **Buz feneri (Efsane karakter)** | Hız, Yay, Rüzgâr, Ateşböceği gecesi, Sarkaç, Geçit, Hız | Ay sonu: sezon sonu kartı |
| H5 | 01/02–07/02 | Şubat · "Kor Kalp" (öneri) | **YENİ Efsane** (karakter) | **Y** | ~1200 | Basamak 1 yeni ip/alev (Y) | Yay, Rüzgâr, Ateşböceği gecesi, Sarkaç, Geçit, Hız, Yay | Sezon açılışı + Su Fenerleri (02/02) |
| H6 | 08/02–14/02 | Şubat | Volkan taşı (`kr-volkan`, Destansı karakter) | M | 600 | Basamak 6 yeni baş takısı (Y) | Rüzgâr, Ateşböceği gecesi, Sarkaç, Geçit, Hız, Yay, Rüzgâr | **İki Fener** (Sevgililer Günü haftası, 14/02) |
| H7 | 15/02–21/02 | Şubat | Ateş böceği (`kr-bocek`, Destansı karakter) | M | 520 | Basamak 12 yeni çerçeve (Y) | Ateşböceği gecesi, Sarkaç, Geçit, Hız, Yay, Rüzgâr, Ateşböceği gecesi | Serbest: S1 Ateşböceği Gecesi haftası |
| H8 | 22/02–28/02 | Şubat | **YENİ** Destansı baş ya da yüz takısı | **Y** | ~600 | Basamak 18 yeni yüz/sırt, 24 rozet, 30 yeni karakter (Y) | Sarkaç, Geçit, Hız, Yay, Rüzgâr, Ateşböceği gecesi, Sarkaç | Ay sonu: sezon + rank sonu kartı |
| H9 | 01/03–07/03 | Mart (3. sezon açılışı) | **YENİ Efsane #2** ya da Yıldız kayması'nın geri dönüşü | **Y** (yedek M) | ~1200 | Mart pass'i (Y, kapsam dışı) | Geçit, Hız, Yay, Rüzgâr, Ateşböceği gecesi, Sarkaç, Geçit | 3. sezon açılış |

Günlük kural sütunu **bugünkü `gün mod 6` sırasından** hesaplandı (`node` betiği, gen.js). Sıra otomatik; takvim kuralı değiştirmez. Serbest etkinlik haftasında (H2 Yay, H7 Ateşböceği Gecesi) o hafta kural 7 gün sabitlenir, sütundaki sıra o hafta geçersizdir (§3.3 notu). Efsane haftaları (H1, H5, H9) kuralları bağlamaz.

**Yedek planı (yeni çizim yetişmezse):**

| Boş hafta | Yedek |
|---|---|
| H5 | Volkan taşı (Destansı); Efsane H1'de bir kez görüldü, Şubat'ta Efsane yok |
| H8 | Taç ya da Melek kanadı yeniden |
| H9 | Yıldız kayması yeniden (kaçıranlar için: "geri döndü") |

**Efsane dağılımı:** H1 (mevcut), H5 (yeni), H9 (yeni ya da geri dönüş). Her sezonun ilk haftası en güçlü ürünle açılır; ilk üç haftada bir Efsane, sezon ortasında Destansı. Pass'in Efsane görünümleri (Buz feneri 30. basamak) haftanın ürününe yarışmaz: pass'te satılmaz (`etkinlik`).

### 4.2 Haftalık Kuyu ve Günlük özel günler

- **Haftalık Kuyu:** kural yok (`gen.js:856`). Önerilen yeni alan: takvimde her hafta için isteğe bağlı `haftaKurali` (şimdilik hepsi `null`). Kuralsız haftalar bugünkü gibi kalır. Yeni kural eklenirse tohumlara dokunmadan (eski haftalar aynı kalmalı) tarihten itibaren.
- **Günlük kural:** bugünkü altılı döngü sürer. Sarkıt günü beğenilmediği için eklenmez. İleride takvim "özel gün" listesi (ör. `{tarih, kural}`) taşıyabilir; ilk 2 sezonda yok.
- **Ayın son haftası:** ödül yoğunluğu pass'te (30. basamak); Haftalık lig ödülü değişmez (§1).

### 4.3 Katalogda eksik içerik (çizim gerekir)

| # | Ne | Sezon | Tür | Nadirlik | Not |
|---|---|---|---|---|---|
| 1–7 | **Şubat pass** 6 görünüm + sade rozet: ip/alev, baş, çerçeve, yüz ya da sırt, rozet (süslü), karakter + sade rozet | Şubat | `js/karakter.js` (ip/alev: renk; çerçeve/rozet: arayüz) | 3 destansı, 2 efsane, 1 nadir sade + karakter Efsane | Kalıp: `istisare-12-pass.md:160`; kodla çizilir, GPT yok |
| 8 | **H5 Efsane** (karakter) | Şubat | karakter, `satilir` Efsane | Efsane | Havuza girer; yeni karakter gövde çizimi gerekir |
| 9 | **H8 Destansı takı** (baş ya da yüz) | Şubat | baş/yüz | Destansı | Fiyat 560–650 aralığı |
| 10 | **H9 Efsane #2** (kapsam sınırında) | Mart | karakter ya da şekilli sırt | Efsane | Yoksa yedek |
| 11–17 | Mart pass (7 çizim) | Mart | — | — | "İlk 2 sezon" kapsamı dışı; Şubat'ın aylık turunda hazırlanır |
| — | Havuzda Efsane/Destansı yalnız **6**; 9 hafta için **en az 3** yeni (H5, H8, H9) | — | — | — | Çıkış sonrası aylık tur ≥ 1 yeni haftalık ürün üretmeli (§5) |

Not: yeni Efsane/Destansı ürünler `satilir` ise **kutu havuzuna** da girer (`kutuHavuz`); Efsane kutu oranı %2 olduğundan yeni Efsane kutudan da gelebilir. Kasıtsa kabul, değilse yeni ürüne `kutudan: false` alanı eklenir (§6).

### 4.4 Örnek B ve C: çıkış Şubat, çıkış Nisan

Aynı sıra mantığı (H numaraları), farklı çıkış ayı. Özel günler §3.2'den gelir; serbest haftalar §3.2 ay tablosundaki son sütundandır (ayda bir, D10); Türkiye günleri herkese görünür (D7); "hafta" pazartesi–pazar. Pass sezonu takvim ayıdır (§2.3): hafta, pazartesisinin ayına sayılır. Biçim sütunu (§3.5): **T** tam hafta, **1G** 1 günlük, **S** serbest havuz (§3.3), **K** Türkiye katmanı.

**Örnek B: H1 = 01/02/2027 (Şubat çıkışı).** Sezon 1 = Şubat (H1–H4), sezon 2 = Mart (H5–H9).

| Hafta | Tarih | Pass sezonu | Özel gün / etkinlik | Biçim | Not |
|---|---|---|---|---|---|
| H1 | 01/02–07/02 | Şubat · "Kor Kalp" (öneri) açılış | Dünya Sulak Alanlar Günü (02/02): **Su Fenerleri** | T | Çıkış haftası. 06/02 Ay Yeni Yılı kullanılmaz |
| H2 | 08/02–14/02 | Şubat | Sevgililer Günü (14/02): **İki Fener** | T | Dinî simge yok; iki fener, eşli ateşböceği, köz kalp (K9) |
| H3 | 15/02–21/02 | Şubat | **Serbest: Ateşböceği Gecesi haftası** | S | Günlük kural 7 gün `ates`; 0 çizim |
| H4 | 22/02–28/02 | Şubat | yok | — | Ay sonu: sezon + rank sonu kartı |
| H5 | 01/03–07/03 | Mart · "Çözülme" (taslak) açılış | yok | — | Sezon 2 açılışı, 7 çizim şart (§4.3) |
| H6 | 08/03–14/03 | Mart | 08/03 için tema yok. **Serbest: Hız haftası** | S | 14/03 Pi Günü kullanılmaz |
| H7 | 15/03–21/03 | Mart | Mart ekinoksu (20/03): **Gün Eşitliği** | 1G | Yalnız ana ekran süsü; Nevruz adı kullanılmaz |
| H8 | 22/03–28/03 | Mart | Dünya Su Günü (22/03) + Dünya Saati (27/03): **Su ve Fener Saati** | T | Mart'ın ana etkinliği. 28/03 Paskalya: hiçbir şey |
| H9 | 29/03–04/04 | Mart (Nisan pass'i 01/04'te açılır) | Şaka Günü (01/04): **Ters Gün** | 1G | Kozmetik şaka (§3.2). Sezon 3 açılışı |

**Örnek C: H1 = 05/04/2027 (Nisan çıkışı).** Sezon 1 = Nisan (H1–H4), sezon 2 = Mayıs (H5–H9).

| Hafta | Tarih | Pass sezonu | Özel gün / etkinlik | Biçim | Not |
|---|---|---|---|---|---|
| H1 | 05/04–11/04 | Nisan · "Yeşeren Kuyu" (taslak) açılış | Özel gün yok. **Serbest: Rüzgâr haftası** | S | Çıkış haftası; 0 çizim |
| H2 | 12/04–18/04 | Nisan | yok | — | |
| H3 | 19/04–25/04 | Nisan | Dünya Günü (22/04): **Yeşeren Kuyu** + Türkiye 23/04 (Cuma) | T + K | 23/04: Türkiye katmanı 1 gün, herkese görünür; global hafta bölünmez (§3.5) |
| H4 | 26/04–02/05 | Nisan (Mayıs pass'i 01/05'te açılır) | yok | — | 01/05 (Emek Günü) kullanılmaz |
| H5 | 03/05–09/05 | Mayıs · "Ateşböceği Sürüsü" (taslak) açılış | Özel gün yok. **Serbest: Sarkaç haftası** | S | 09/05 Anneler Günü kullanılmaz |
| H6 | 10/05–16/05 | Mayıs | yok | — | |
| H7 | 17/05–23/05 | Mayıs | Dünya Arı Günü (20/05): **Ateşböceği Sürüsü** + Türkiye 19/05 (Çarşamba) | T + K | 19/05: 1 günlük Türkiye katmanı, herkese görünür |
| H8 | 24/05–30/05 | Mayıs | yok | — | |
| H9 | 31/05–06/06 | Mayıs (Haziran pass'i 01/06'da açılır) | Çevre Günü (05/06) kullanılmaz (Nisan'da Dünya Günü temasıyla tekrar olur) | — | Sezon 3 açılışı Haziran: "En Uzun Gün", etkinlik 21–27/06 (ilk 9 hafta dışı) |

**Pass uyumu (üç örnek):**

| Örnek | İlk sezon | Pass durumu (`js/pass.js:39-45`) | Gereken |
|---|---|---|---|
| A (Ocak) | Ocak "Buz Feneri" | `SEZONLAR['2027-01']` hazır | Şubat 7 çizim (§4.3) |
| B (Şubat) | Şubat "Kor Kalp" | `SEZONLAR` yalnız Ocak; `sezon('2027-02')` boş görünüm verir | Şubat + Mart = 14 çizim; Buz Feneri (6+1 çizim, hazır) çıkıştan önceki aya düşer, kullanılmaz: Aralık 2027'ye ya da "Kış dönüşü"ne saklanır |
| C (Nisan) | Nisan "Yeşeren Kuyu" | `ILK_SEZON = '2027-01'` olduğundan Nisan'dan önceki aylar bugün `SEZONLAR`'a bağlı | Nisan + Mayıs = 14 çizim; `ILK_SEZON` ve ön sezon kuralı çıkış ayına çekilir (kod, §6); Ocak–Mart sezonları hiç oynanmaz, Buz Feneri sonraki kışa kalır |

Not: çıkış Ocak dışındaysa Buz Feneri çıkışta yayında olmaz; çizim kaybolmaz ama ilk sezona girmez (§7 soru 5).

## 5 · Aylık üretim döngüsü (öneri)

| Zaman | Ne yapılır |
|---|---|
| **Sezon başlangıcından 6 hafta önce** | Tema ve ay kararı; 4–5 haftalık ürün listesi (id, ad, nadirlik, fiyat); Efsane haftaları işaretlenir; Fable taslak yazar, Törehan onaylar |
| **5–4 hafta önce** | Çizim: 6 pass görünümü + sade rozet + haftalık yeni ürünler (kodla; `js/karakter.js`) |
| **3 hafta önce** | Takvim satırları `js/takvim.js`'e yazılır; telefonda deneme (`docs/telefon-testi.md`'ye sezon bölümü) |
| **Kilit: sezon başlangıcından 1 hafta önce** | O sezonun takvimi kilitlenir; sürüm mağazaya/Pages'e çıkar. Kilitten sonra yalnız hata düzeltme; ürün değişmez |
| **Sezon boyunca** | Bir sonraki sezonun listesi + sonraki ayın pass'i planlanır (iki sezon ileri bakış); ölçüm: haftalık ürün satın alma oranı (yeni olay türü, §6) |
| **Sezon sonu** | Sezon sonu kartı, rank ödülü; pass ödülleri kaybolmaz (`bekleyen`); takvim "geçmiş" sayılır, dokunulmaz |

**Takvim dosya biçimi (öneri):** tek kaynak `js/takvim.js`, saf veri.

```
HAFTA1: '2027-01-04',
HAFTALAR: [   // dizin 0 = H1; yalnız sona eklenir
  { u: 'kr-yildiz', kural: null, not: 'çıkış' },
  { u: 'bas-tac' }, ...
]
```

Kurallar:

- **Geçmiş hafta asla değişmez.** Liste yalnız sona eklenir (bölüm numaraları kuralıyla aynı: `CLAUDE.md` §3). Bir satır değişirse eski kayıtlardaki "yeni ürün" rozetleri (`gorulenUrun`) ve satın alma izleri bozulur.
- Takvim bitince (hafta > uzunluk) bugünkü otomatik dönüşe düşer; her sürümde ≥ 8 hafta ileride kalınmalı (§2.4).
- Havuza ürün eklemek takvimi etkilemez (takvim açık id listesidir); yalnız "takvim dışı" otomatik dönüşü etkiler.
- Pass sezonu verisi `js/pass.js` → `SEZONLAR`'da kalır ya da takvime taşınır (soru 5).

**Test önerisi (`tools/takvim-test.js`, ileride):**

1. Her satırdaki `u` katalogda var, `satilir`, havuz kuralına uyar (Efsane ya da Destansı büyük).
2. Art arda iki hafta aynı ürün yok; aynı Efsane iki sezonda en çok 1 kez.
3. Her ayın 1. haftası Efsane ya da Destansı karakter; ayda ≥ 1 Efsane (öneri).
4. Geçmiş hafta kilidi: bir "kilit dosyası" (`tools/takvim-kilit.json`, geçmiş haftaların özeti) ile karşılaştırılır; fark varsa test kırılır.
5. Takvim sonrası otomatik dönüş çökmeden çalışır; `HAFTA1 = null` bugünkü `haftalikUrun` çıktısıyla birebir aynı (`tools/ekonomi-test.js:120-136` yeşil kalır).
6. Efsane haftası dışındaki hafta için `satista(Efsane) = false`.

## 6 · Uygulama planı (ayrı, ileride bir görev)

| Dosya | Değişiklik |
|---|---|
| `js/takvim.js` (yeni) | `HAFTA1`, `HAFTALAR`; `urun(haftaKey)` döner (takvim ya da `null`) |
| `js/ekonomi.js` | `haftalikUrun(haftaKey)` önce `takvim.urun`; yoksa bugünkü karıştırma. `vitrin()` aynı çağrıyı kullanır, değişmez. Katalogda yeni ürünler (H5, H8, …) |
| `js/pass.js` | `SEZONLAR['2027-02']` ve sonrası; şubat 7 çizim |
| `js/karakter.js` | Yeni karakter/takı çizimleri |
| `index.html` | `takvim.js` betik etiketi, sürüm etiketleri (`tools/kontrol.js` denetler) |
| `tools/takvim-test.js` (yeni) | §5 testleri |
| `tools/ekonomi-test.js` | Gerekirse takvim senaryosu |
| `README.md`, `docs/DURUM.md`, `docs/gelistirme-sureci.md` | Sürüm notları |

### 6.1 Özel gün için iki ayrı iş (08/12; şimdi uygulama yok)

Her ikisi ayrı görevdir; takvim motorundan (`js/takvim.js`) ve haftanın ürünü işinden bağımsız ilerler. Önce (b) çünkü (a) tarih penceresini kullanır.

**(a) "Ana ekran süsü" katmanı (bugün kodda yok).**

- Kapsam: ana ekranda tarih penceresine bağlı arka plan/süs katmanı (Türkiye günleri, Cadılar, yılbaşı, ekinoks, özel gün haftaları). Pencere dışında hiçbir şey çizilmez; gün sınırı UTC+3 (`js/game.js:565-567`). Dokunma alanı, 360×640–430×932 ekran ve salınım/kayma ilkesi geçerli (büyüme yok; `CLAUDE.md` §4). Süs tıklanmaz, oyun akışını engellemez. Küçük bağlam cümlesi (§3.6) Türkiye günlerinde süsün altında ya da bilgi satırında görünür; metin `js/dil.js` ve `js/dil/en.js` üzerinden.
- Türkiye bayrağı çizimi B1–B5 kuralına bağlıdır; taslak Fable'a gelmeden çizim oyuna girmez.
- Dokunulacak dosyalar: `js/screens.js` (`home()`, satır ~390: katman ekleme), `css/arayuz.css` (süs stili), `js/karakter.js` ya da `js/ikon.js` (süs çizimi), `js/takvim.js` (hangi gün hangi süs: `sus: 'tr-cumhuriyet'` gibi), `js/dil.js` + `js/dil/en.js` (metin), `index.html` (sürüm etiketleri), `tools/kontrol.js` çalıştırılır.

**(b) Katalogda `etkinlik` alanına tarih penceresi.**

- Bugün: `etkinlik` serbest metindir ("nereden geldi" etiketi); eşyayı satın alma, satış ve kutudan çıkmayı engeller ama **tarih bilgisi taşımaz** (§3.6). Eşya olaya bağlıdır (bölge, lig, pass), tarihe değil.
- Kapsam: tarihli etkinlik eşyası için **yeni alan** (örn. `etkinlikPenceresi: { bas: 'YYYY-MM-DD', bit: 'YYYY-MM-DD' }`); `etkinlik` metni olduğu gibi kalır. Kurallar: pencere dışında etiket "Etkinlik bitti" gösterir; **satın alma, Market satışı ve kutu hep engelli kalır** (`satilir` yanlış, `satinAl` `neden: 'etkinlik'`); pencere içinde kazanım koşulu (görev ya da giriş) karşılanırsa eşya alınır; pencere bitince kazanılmış eşya **kaybolmaz**, kazanılmayan hatıra rozeti o haftanın sonuna kadar alınabilir (§3.6). Mevcut etkinlik eşyaları (bölge, pass, lig, ışık) alanı almaz, davranışları değişmez.
- Dokunulacak dosyalar: `js/ekonomi.js` (katalog alanı, `satilir`, `satinAl` ~satır 340-354, kutu havuzu ~564, kazanım işlevi), `js/screens.js` (etiket ve not, satır ~1472, 1572, 1732, 1744-1746), `js/takvim.js` (pencere tarihleri tek kaynak), `js/dil/en.js`, `tools/ekonomi-test.js` (pencere dışı satın alma yok, kutuda çıkmaz, geçmiş kazanım korunur), `tools/kontrol.js`, `README.md`, `docs/DURUM.md`.

**Ekonomi ölçümüne etkisi (`tools/ekonomi-olcum.js`):**

- Ölçüm Market alışverişi modellemez; yalnız fiyat toplamını (`:55-56`) ve "Dolap kaç günde biter" (`:104`) hesaplar. Yeni ürünler bu toplamı artırır: Şubat için ~+3 ürün ≈ +1800–2400 ateşböceği → ortalama oyuncuda (günde ~147) ~13–16 gün daha uzun.
- Kutu ve pass ödülleri değişmez. Yeni ürün kutu havuzuna girerse `KUTU_DONUSUM` yinelenen dönüşümü ölçüme etkir.
- **Haftalık ürün satın alma uygunluğu:** ortalama oyuncu haftada ~1000 ateşböceği kazanır (147 × 7); H1 Efsane 1200 olduğundan **yeni oyuncu çıkış haftasında bunu alamaz** (soru 2).
- Ek ölçüm önerisi: "haftanın ürünü satın alma oranı" olayı (`sunucu/src/index.js` → `OLAY_TUR` ve `tools/olcum-rapor.js` birlikte güncellenir).

**Riskler:**

| Risk | Önlem |
|---|---|
| Havuza ürün eklemek bugünkü sırayı kaydırır | Takvimi açık id listesi yap; otomatik sıra yalnız yedek |
| Takvim biter, eski mağaza sürümü otomatiğe düşer | ≥ 8 hafta ilerisi; mağaza güncellemesi ayrı takvim |
| Geçmiş satırı sessizce değiştirme | Kilit dosyası + test |
| Çıkış tarihi değişir | Tek sabit `HAFTA1`; sıra aynı kalır |
| İki saat dilimi / cihaz saati | Gün sınırı zaten UTC+3 (`game.js:567`); pass'te saat geri alınırsa sezon geri gitmez |
| Yeni Efsane kutudan da çıkar | `kutudan: false` alanı ya da Törehan onayı |
| Yeni ürün çiziminin geç kalması | Yedek ürün (§4.1) |

## 7 · Kararlar ve açık sorular

### 7.1 Karar listesi (kapandı)

| # | Karar | Tarih |
|---|---|---|
| D1 | **Dinî günler:** hiçbir dinin bayramı/kutsal günü ad, simge ya da tema olmaz; Noel yok; yılbaşı/kış teması dinî simgesiz | 08/12 (Törehan) |
| D2 | **Cadılar Bayramı ve yılbaşı kalır;** Paskalya gibi günler kökenle değerlendirilir, baskın dinî olan çıkar → mevsim teması (§3.2). Sevgililer ve Ay Yeni Yılı için son karar D9'da | 08/12 |
| D3 | **Türkiye günleri dahil:** 23 Nisan, 19 Mayıs, 30 Ağustos, 29 Ekim; küçük, saygılı, satış/indirim yok (§3.6) | 08/12 |
| D4 | **Etkinlik süresi:** 1 hafta (pazartesi–pazar); aylık olan yalnız pass sezonu; iki global gün aynı haftada ise bölünür (§3.5) | 08/12 |
| D5 | **Ana takvim global;** Türkiye günü ayrı katman, 29/10 ile Cadılar çakışması katmanla çözülür (§3.5) | 08/12 |
| D6 | Özel gün yoksa serbest etkinlik havuzundan seçilir; seçim takvimde önceden yazılı (§3.3) | 08/12 |
| D7 | **Türkiye günleri herkese görünür (T1).** T2 (yalnız Türkçe dili), T3 (yalnız TR bölgesi), T4 (dil ya da bölge) değerlendirildi, seçilmedi. Yabancı oyuncu için tek kısa bağlam cümlesi, yalnız olgu (§3.6) | 08/12 (Törehan) |
| D8 | **Türkiye günü çizimi: bayrak olsun, Atatürk yok.** Bayrak resmî ölçü ve renkte, bozulmadan, üstüne bir şey bindirilmeden, yere değmeden/sarkmadan; çizgi film deformasyonu yok. Taslak uygulanmadan önce Fable'a gelir (§3.6, B1–B5). Eski "bayrak ve Atatürk varsayılan yok" kalktı | 08/12 (Törehan) |
| D9 | **Tartışmalı günlerden yalnız Sevgililer Günü girer** ("İki Fener" haftası; dinî simge yok, Aziz Valentin adı/simgesi yok). Ay Yeni Yılı, Nevruz, 8 Mart, 1 Mayıs, Anneler Günü, Babalar Günü girmez; yerlerine mevsim teması ya da serbest etkinlik (§3.2) | 08/12 (Törehan) |
| D10 | **Özel gün olmayan haftalar: ayda bir serbest etkinlik haftası** (seçenek b; §3.4) | 08/12 (Törehan) |
| D11 | **Ekim çakışması:** Cadılar (Gölge Gecesi) tam hafta 25–31/10 + 29/10'da 1 günlük Türkiye katmanı (seçenek A; §3.5) | 08/12 (Törehan) |

Uygulama işleri (ana ekran süsü katmanı, `etkinlik` alanına tarih penceresi) karar değil görevdir: §6.1.

### 7.2 Açık sorular (Fable'a)

**08/12'den sonra yeni:**

11. **Bağlam cümleleri onayı:** §3.6'daki dört TR/EN cümle (23 Nisan, 19 Mayıs, 30 Ağustos, 29 Ekim) olduğu gibi mi kullanılsın? 19 Mayıs cümlesi bilerek resmî adı taşımaz.

**Eski sorular (kalan):**

1. **Çıkış tarihi/günü:** pazartesi mi? Değilse kısmî 1. hafta mı (önerilen: çıkışı pazartesiye al)?
2. **H1 Efsane:** Yıldız kayması 1200 ateşböceği; yeni oyuncu çıkış haftasında alamaz (haftalık kazanç ~1000). H1'i Destansı yapıp Efsane'yi H2/H3'e almak mı, yoksa "kaçıran sonra geri döner" kuralı (6 hafta sonra tekrar) yeterli mi? "Kaybolmasın" isteği için iade kuralı yazılsın mı?
3. **Canlı takvim:** takvimi mağaza paketine gömmek (sade, önerilen) mi, yoksa Worker'dan çekmek (güncelleme gecikmesiz, karmaşık) mı?
4. **Efsane kutudan çıksın mı?** Bugün çıkar (`kutuHavuz`); haftalık satış kuralıyla çelişir. Yeni Efsane için de aynı mı?
5. **Pass verisi nerede yaşasın?** `js/pass.js` → `SEZONLAR` mı, `js/takvim.js` içinde aya bağlı mı (tek kaynak)? Güncelleme (§4.4): çıkış Ocak değilse `ILK_SEZON` ve ön sezon kuralı çıkış ayına çekilmeli; Buz Feneri sonraki kışa kalır (Aralık 2027 / Ocak 2028).
6. **Şubat pass teması adı:** Sevgililer Günü girdiği için (D9) kalpsiz "Kor Işık" zorunluluğu kalktı; öneri **"Kor Kalp" geri gelsin**. Gerekçe: (1) kalp motifi artık serbest, ad doğrudan Sevgililer haftasını (İki Fener) taşır; (2) "kor" kuyu/fener/köz dünyasında kalır, klişe pembe kalp çıkmaz: kalp parlayan bir köz olarak çizilir; (3) iki kısa sözcük diğer sezon adlarıyla uyumlu. Kupa, ok, aziz simgesi yok (K9). Onaylı mı? Çizim bütçesi: Şubat 7, Mart 7 çizim + haftalık yeni 3 ürün.
7. **Mart 1 sınırı:** H9 (01/03) Mart sezonuna sayılsın mı (önerilen), yoksa "ilk 2 sezon" H8'de bitsin mi?
8. **Hafta numarası arayüzde görünsün mü** ("Sezon 1 · Hafta 3") ya da yalnız ürün mü?
9. **Efsane sıklığı:** sezonda 1 Efsane haftalık yeterli mi (şu an katalogda yalnız 1 satılır Efsane)?
10. **Çıkışa kadar otomatik dönüş:** Törehan telefon denemesinde Taç haftasındaysa (07/12/2026), çıkıştan önce takvimin Yıldız kayması H1 olarak sahnelenmesi için bir "deneme kaydırma" parametresi (`?hafta=`) istenir mi?
