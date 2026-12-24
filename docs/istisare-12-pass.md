# İstişare 12 · Aylık pass (Görev 4) · yaklaşım belgesi

> Durum: **onaylandı (Törehan 07/12) ve v0.99.60'ta uygulandı** (kod `js/pass.js`, test `tools/pass-test.js`, görüntüler `docs/istisare-12/uygulama/`). Onayda değişenler: ilk 5 basamak ucuz değil (eşit 150 PP); ücretsiz şeridin 30. basamağında ayın rozetinin sade hâli (ayda 7 çizim); ön sezonun 15. basamağında rozet yok; sezon sonu kartında rank kademe adı İngilizce. Aşağısı taslak metnidir.
> Ölçüm: `node tools/pass-olcum.js` (model; v0.99.60'tan beri PP ve ödül tablolarını `js/pass.js`'ten okur). Taslak ekranlar: `docs/istisare-12/pass-taslak.js`, görüntüler `docs/istisare-12/ekran/`.

## 0. Kararlar (bu belgenin dayandığı)

- **Törehan (05/12, 07/12):**
  - **Şerit ve sezon:**
    - Ücretsiz ve ücretli iki şerit, 30 basamak.
    - Sezon takvim ayıdır ve rank sezonuyla aynı gün döner.
    - Pass'siz düzenli oyuncu şeridi ~3 haftada bitirir.
  - **İlerleme:** pass puanı her moddan gelir; en büyük pay görevlerde.
  - **Ücretli şerit:**
    - Ayda 6 yeni görünüm: 1 karakter, 2 takı, 1 profil çerçevesi, 1 rozet, 1 ip ya da alev rengi.
    - Görünümler kodla çizilir, GPT kullanılmaz.
    - Sezon görünümleri Market'te satılmaz.
    - Geç alan, geçmiş ücretli ödülleri de alır.
  - **Altın:** ücretsiz şeritte ~40, ücretli şeritte ~200.
  - **Satın alma gelene dek:**
    - Ücretsiz şerit açık; ücretli şerit görünür ama kilitli ("mağaza sürümünde").
    - Hak videoları ve deneme sınırı aynı kalır (`EKO.passAktif` kapalı).
    - Fiyat yazısı yok.
- **Fable'ın teknik kararları:**
  - Puanda günlük tavan yok, ama her kaynakta puan azalır.
  - Aynı bölümü tekrar oynamak puan vermez.
  - Kapışma'da galibiyet yenilgiden çok puan verir; maçtan çıkan 0 alır.
  - Satın alma, geri yükleme ve abonelik metinleri bu görevde yok (Faz C).
  - Aralık "ön sezon"dur; ilk gerçek sezon Ocak.
  - Sezon geçişi cihaz saatiyle olur (5b'de sunucu).

## a) Pass puanı (PP) tablosu ve ölçüm

| Kaynak | PP | Azalma ve kural |
|---|---|---|
| Günlük görev | kolay **30**, orta **40**, zor **50** | Her görev günde bir kez (en çok 120/gün). Görev ödülü ateşböceği aynı kalır. |
| Hikâye: yeni bölüm | **6** | Yalnız ilk geçiş sayılır. |
| Hikâye: yeni madalya | **3** | Ateşböceği, akış ve kusursuz madalyaları ilk kazanılışta sayılır. Tekrar oynamak yalnız yeni madalya getirirse puan verir. |
| Günlük Kuyu: koşu | 1. koşu **10**, 2. koşu **5**, 3. ve sonrakiler **2** | Video denemeleri de 3. koşu gibi sayılır. |
| Günlük Kuyu: bitiş ve yıldız | 500 m bitiş **12**; yıldız başına **4** | Ikisi de günde bir kez. |
| Haftalık Kuyu | Günün ilk koşusu **10**, sonrakiler **2**; hafta yıldızı **8** | Hafta yıldızı haftada en çok 3. |
| Kapışma (sıradan, ranked, oda) | Galibiyet **12**, berabere **8**, yenilgi **6**, çıkan **0** | Günün 1–5. maçı tam puan, 6–10. maçı yarım, sonrakiler beşte bir. |
| **Basamak bedeli** | **150 PP**, 30 basamak = 4500 PP | Bütün basamaklar eşit (aşağıdaki seçeneğe bakın). |

Ölçüm `node tools/pass-olcum.js` ile yapıldı; model oyuncu her oyun günü belli bir etkinlik yapar ve sezon 31 gün sürer.

- Hikâye hızı `ekonomi-olcum` botlarının 10 dakikadaki hızının yarısı alındı (insan menüde ve kartlarda vakit harcar).
- Rastgelelik yok; aynı girdi aynı sonucu verir.

| Model oyuncu | Bir oyun gününde | Günde PP | 30. basamak | Puan kaynağı |
|---|---|---|---|---|
| **Ortalama** (40. bölümde) | 6 yeni bölüm, 2,5 görev, 3 Günlük, 1 Haftalık, 3 Kapışma | ~215 | **20. gün** | görev %44 · Hikâye %21 · Günlük %16 · Kapışma %13 · Haftalık %6 |
| Yeni (sıfırdan, ilk ay) | 5 bölüm, 2 görev (5. bölümde açılır), 2 Günlük (10. bölümde açılır), 1 Kapışma | ~153 | 30. gün | görev %46 · Hikâye %30 · Günlük %15 |
| Avcı (100. bölümde, çok oynar) | 10 bölüm, 3 görev, 5 Günlük, 3 Haftalık, 10 Kapışma | ~285 | 15. gün | görev %42 · Kapışma %24 · Günlük %15 · Hikâye %12 |
| Hikâye'yi bitirmiş (ortalama etkinlik) | 0 yeni bölüm, madalya, 2,5 görev, 3 Günlük, 4 Kapışma | ~183 | 25. gün | görev %52 · Günlük %20 · Kapışma %20 |
| Seyrek (ortalama, haftada 4 gün) | Ortalama oyuncuyla aynı | ~237 | 31. gün | (ortalama gibi) |
| Kısa oturum (yalnız görev + 1 Günlük) | 2,5 görev, 1 Günlük | ~128 | ay sonunda 26. basamak | görev %74 |

- **Hedefler tutuyor:**
  - Ortalama oyuncu 30. basamağa 20. günde varıyor (hedef ~21).
  - Görevler her profilde en büyük pay (%40–74).
  - Hikâye'yi bitirmiş oyuncu da bitirebiliyor (25. gün).
- **Basamak bedeli:**

  | Basamak bedeli | Ortalama | Yeni | Avcı | Hikâye'yi bitirmiş |
  |---|---|---|---|---|
  | 130 PP | 17. gün | 26. gün | 12. gün | 22. gün |
  | **150 PP (öneri)** | **20. gün** | **30. gün** | **15. gün** | **25. gün** |
  | 170 PP | 22. gün | bitiremez | 17. gün | 28. gün |
- **Açık nokta: yeni oyuncu sınırda (30. gün).** Seçenek: ilk 5 basamak 100 PP olsun. İlk ödüller ilk günlerde gelir, yeni oyuncu yaklaşık 2 gün kazanır, ortalama oyuncu yaklaşık 1 gün. Öneri: eşit basamak; ilk ay verisine bakılıp karar verilsin.
- **Kasma:**
  - Günlük tavan yok.
  - Hikâye tekrarı, Günlük'ün 3. koşusundan sonraki denemeler ve günün 10. Kapışma maçından sonrası çok az puan verir.
  - Avcı oyuncunun 15 günü bu azalmayla ölçüldü.
  - Pass sahibinin sınırsız denemesi açılınca Günlük ve Haftalık koşuları 3. koşu puanında kalır, şerit birkaç gün hızlanır (Törehan'ın "tek günde ulaşsın, sorun değil" kararına uyar).

## b) 30 basamaklı ödül tablosu ve ekonomiye etkisi

İki şerit; her basamakta bir ücretsiz ve bir ücretli ödül. Ücretli şeritte 6 görünüm basamak 1, 6, 12, 18, 24 ve 30'da. 1. basamak satın alanın hemen bir görünüm görmesi için, 30. basamak sezonun büyük ödülü (karakter).

| Basamak | Ücretsiz | Ücretli (kilitli) | | Basamak | Ücretsiz | Ücretli (kilitli) |
|---|---|---|---|---|---|---|
| 1 | 15 ateşböceği | **Kuzey ışığı** (ip) | | 16 | 30 ateşböceği | 70 ateşböceği |
| 2 | 15 ateşböceği | 15 altın | | 17 | 35 ateşböceği | 15 altın |
| 3 | 20 ateşböceği | 60 ateşböceği | | 18 | 35 ateşböceği | **Kayak gözlüğü** (yüz takısı) |
| 4 | 20 ateşböceği | 15 altın | | 19 | 35 ateşböceği | 80 ateşböceği |
| 5 | 5 altın | 60 ateşböceği | | 20 | 5 altın | 25 altın |
| 6 | 20 ateşböceği | **Kulaklık** (baş takısı) | | 21 | 40 ateşböceği | 80 ateşböceği |
| 7 | 25 ateşböceği | 15 altın | | 22 | 40 ateşböceği | 15 altın |
| 8 | 25 ateşböceği | 60 ateşböceği | | 23 | 40 ateşböceği | 80 ateşböceği |
| 9 | 25 ateşböceği | 15 altın | | 24 | Kutu | **Kar tanesi** (rozet) |
| 10 | 5 altın | 150 ateşböceği (24/12: kutunun yerine) | | 25 | 10 altın | 15 altın |
| 11 | 30 ateşböceği | 70 ateşböceği | | 26 | 40 ateşböceği | 90 ateşböceği |
| 12 | Kutu | **Buz çerçeve** (profil çerçevesi) | | 27 | 45 ateşböceği | 25 altın |
| 13 | 30 ateşböceği | 15 altın | | 28 | 45 ateşböceği | 90 ateşböceği |
| 14 | 30 ateşböceği | 70 ateşböceği | | 29 | 50 ateşböceği | 15 altın |
| 15 | 5 altın | 15 altın | | 30 | 10 altın | **Buz feneri** (karakter) |

**Toplamlar:**

| Şerit | Ateşböceği | Altın | Kutu | Görünüm |
|---|---|---|---|---|
| Ücretsiz | 690 | **40** | 2 | 0 |
| Ücretli | 960 | **200** | 0 | 6 |

**Ekonomiye etkisi** (ortalama oyuncu ayı bitirir; günlük pay = toplam ÷ 30; taban5 ölçümü ~152 ateşböceği/gün, altın ölçümü ~8,9 altın/gün):

| | Bugün | + ücretsiz şerit | + iki şerit |
|---|---|---|---|
| Ateşböceği/gün | ~152 | ~175 (+%15) | ~207 (+%36) |
| Altın/gün | ~8,9 | ~10,2 | ~16,9 |
| Dolap (satılık hepsi, başarımlar düşülür) | ~85 gün | ~74 gün | ~62 gün |

- **Ateşböceği:**
  - Ücretsiz şeridin etkisi bir "seri ödülü" büyüklüğünde (+%15). Dolap 85 günden 74 güne iner; bu, İstişare 4'ün ~12 haftalık Market hedefinin içinde kalır.
  - Ücretli şeritte ateşböceği daha çok. Ama Market'te satılmayan 6 görünüm asıl değer; ateşböceği dolgu.
- **Altın:**
  - Ücretsiz 40 altın ranked girişinin (10) dört katı; ücretsiz oyuncu ayda 4 ek ranked maçı demek.
  - Ücretli 200 altın günde ~0,7 ek ranked girişi.
  - Altın tavanı (günde 10) pass ödülüne sayılmaz; rank sezon ödülü gibi tavan dışı (`altinVer`).
- **Işık yolu:**
  - Ömür boyu kazanılan ateşböceğine bağlı olduğu için pass ateşböceği onu da hızlandırır: ortalama oyuncuda 20. seviye ~93 günden ~80 güne iner.
  - Öneri: kalsın, ayrı bir sayaç kurmayalım. Işık yolu "ne kadar oynadın"ı ölçer, pass da oynamaktan gelir.
- **Çakışmalar (kaldırma yok, öneri):**
  - **Günlük giriş takvimi (7 gün, 7. gün kutu) aynı kalır.** Pass'te de 2 kutu var. Kutunun günde 2 sınırı (video ile) pass kutusunu saymaz, pass kutusu video istemez.
  - **Görevler:** görev ödülü (5/10/15 ateşböceği) aynı kalır, üstüne PP eklenir. "Görevci" başarımı aynı.
  - **Rank sezon ödülü ve pass sezon sonu aynı gün.** Öneri: iki ayrı kart değil, tek "ay bitti" kartı (aşağıda (d) sezon sonu).
  - **Haftalık lig ödülü:** etkilenmez.
- **Aralık ön sezonu:**
  - Ay ortasında başladığı için 15 basamak (aynı 150 PP).
  - Ödülleri ücretsiz şeridin ilk 15 basamağı: 255 ateşböceği, 15 altın, 1 kutu.
  - Ortalama oyuncu ~10 günde bitirir.
  - Ücretli şerit görünür, her basamağında "Ocak'ta" yazar.
  - Ayrı bir görünüm önermiyorum: Ocak'ın 6 görünümü ilk sezonun ağırlığını taşısın.
- **30'dan sonra:** PP birikmeye devam eder ama ödül yok. Öneri: şimdilik böyle, veriye göre "fazla basamak" (her 300 PP'de küçük ateşböceği) eklenir.
- **Satın alınca:**
  - Geçilmiş basamakların ücretli ödülleri hemen verilir.
  - `EKO.passAktif` açılır: hak videoları kalkar, deneme sınırsız olur.
  - Bu görevde yok, Faz C.

## c) 6 görünümün önizlemesi (Ocak 2027 sezonu "Buz Feneri")

Kodla çizildi (`docs/istisare-12/pass-taslak.js` → `tuval()`); `js/karakter.js` ile aynı dil: kalın kontur, tek büyük göz, düz renk ve parlama.

![6 görünüm üst](istisare-12/ekran/onizle-430.jpg) ![6 görünüm alt](istisare-12/ekran/onizle-alt-360.jpg)

| Basamak | Görünüm | Tür | Not |
|---|---|---|---|
| 1 | **Kuzey ışığı** | İp | Yeşil, turkuaz, mor ve pembe ip boyunca akar (gökkuşağı ipinin akan sürümü). |
| 6 | **Kulaklık** | Baş takısı | Mavi kemer, tüylü beyaz kulaklar; bütün karakterlere oturur (`BAS` yüksekliği). |
| 12 | **Buz çerçeve** | Profil çerçevesi (**yeni tür**) | Yuvarlak köşeli buz çerçeve, altında sarkıtlar, üst köşelerde kar taneleri. Ana ekrandaki profil düğmesinde, Profil'de ve Kapışma VS kartında görünür. |
| 18 | **Kayak gözlüğü** | Yüz takısı | Turuncudan mora geçen cam; göz camın arkasında okunur. |
| 24 | **Kar tanesi** | Rozet (**yeni tür**) | Altın altıgen, mavi kurdele. Adın yanında (Profil, VS kartı, ileride sıralama satırı); bir tane kuşanılır. Her sezonun rozeti farklı ve kalıcı; "Ocak 2027" yazar. |
| 30 | **Buz feneri** | Karakter | Buzdan fener gövde, içinde mavi alev, altında sarkıtlar. Fizik ve boyut aynı, yalnız görünüş. |

- **Yeni türler:**
  - `TURLER`'e `cerceve` ve `rozet` eklenir. Koleksiyon'da iki yeni sekme açılır; varsayılan "Yok".
  - Rozet ve çerçeve oyunun içinde çizilmez; yalnız arayüzde görünür.
  - Kapışma'da rakibin çerçevesi ve rozeti görünsün mü? Bot döneminde yalnız oyuncununki görünür; canlı eşleşmede sunucu alanı gerekir (5b).
- **Sonraki aylar için kalıp (her ay 6):** tema, ay, karakter, iki takı (baş, yüz ya da sırt), çerçeve, rozet ve ip ya da alev. Şubat örneği: "Kor Kalp" (Sevgililer Günü değil, kor ve sıcaklık teması).

## d) Arayüz yaklaşımı

İlke: ana ekrana **yeni bir öğe eklemiyoruz**. Pass, günün işlerini toplayan "Bugün" kartına ve sayfasına giriyor. Görevler en büyük puan kaynağı, ikisi zaten aynı yerde.

**Görüntüler** (`docs/istisare-12/ekran/`, ad-boyut.jpg):

| Ekran | Dört boyutta (360, 375, 390, 430) | Yalnız bazı boyutlarda |
|---|---|---|
| Ana ekran | `ana` | |
| Basamak anı | `an` | |
| Şerit (üst) | `serit` | |
| Kilitli sezon kartı | `kilit` | |
| Sezon sonu | `son` | |
| Bugün satırı | | `bugun` (360, 430) |
| Şerit (12. basamak) | | `serit12` (360, 430) |
| Önizleme | | `onizle` (360, 430) |
| Ön sezon | | `onsezon` (375, 430) |

1. **Giriş (ana ekran):**
   - "Bugün" kartının köşesinde küçük bir basamak rozeti var: sayı ve çevresinde ilerleme yayı. Kart aynı kalır.
   - Ödül hazırsa rozet sarıya döner ve hafifçe salınır. Kırmızı nokta yerine bu kullanılır; kartta tek uyarı olur.
   - Alternatifler: (B) üst çubukta para hapının yanında rozet (dar; 360'ta sığmıyor); (C) Yarışma sekmesinde (pass Hikâye'den de puan aldığı için yanlış yer).

   ![ana 360](istisare-12/ekran/ana-360.jpg)

2. **Bugün sayfası:**
   - En üstte mavi "Sezon · Buz Feneri" satırı: basamak, PP, hazır ödül sayısı ve kalan gün.
   - Dokununca şerit sayfası açılır. Görevler aynı sayfada aşağıda.

   ![bugün 360](istisare-12/ekran/bugun-360.jpg)

3. **Şerit sayfası ("Sezon"):**
   - **Başlık kartı:**
     - Sezon adı, ay, kalan gün ve basamak halkası.
     - PP çubuğu ("96 / 150 PP").
     - Puanın nereden geldiğini gösteren küçük hap satırı (Görev 30–50, Yeni bölüm 6, …). "Nasıl ilerlerim" sorusu ayrı bir sayfa istemesin diye.
   - **Şerit düzeni:**
     - Dikey ip üstünde düğümler (Askıda Menü dili).
     - Solda ücretsiz, sağda ücretli etiket. Sütun başlıkları yapışkan: "Ücretsiz" / kilit + "Sezon kartı".
   - **Etiket durumları:**
     - alındı: soluk, yeşil tik
     - **alınabilir:** sarı, salınır, altında "AL"; dokununca alınır, ödül uçarak paraya gider
     - gelecek: yarı saydam
     - ücretli: mor, sağ üstte kilit
   - Sayfa açılınca o anki basamak ekranın ortasına kayar.
   - Etiketler 56 px yüksek, dokunma alanı ≥44 px; 360'ta başlık kartı ve 3,5 basamak görünür.

   ![şerit 360](istisare-12/ekran/serit-360.jpg) ![şerit 12](istisare-12/ekran/serit12-430.jpg)

4. **Kilitli ücretli şerit:**
   - Ücretli etikete ya da "Sezon kartı" başlığına dokununca alttan bir kart açılır.
   - İçerik:
     - Bu sezonun 6 görünümü, 200 altın ve 960 ateşböceği.
     - "Alınca geçtiğin basamakların ödülleri de verilir."
     - "Deneme sınırı ve hak videosu yok."
     - "Sezon görünümleri Market'te satılmaz."
   - Düğme "Mağaza sürümünde" (pasif). **Fiyat yok.**
   - Görünümün kendisine dokununca Koleksiyon'daki önizleme açılır: kilitli ama denenebilir; ileride "giy ve bak".

   ![kilit 360](istisare-12/ekran/kilit-360.jpg)

5. **Basamak açılma anı:**
   - **Koşu sırasında yazı yok** (v0.99.23 kuralı).
   - **Sonuç kartında:**
     - Küçük bir satır ekleriz: kar tanesi, "+14 PP", çubuk dolar, basamak sayısı.
     - Çubuk dolup basamak geçilirse satır sarıya döner ve kısa bir ses çalar. Sonuç kartının başka bir öğesi değişmez.
   - **Ana ekranda:**
     - Kart kapanıp ana ekrana dönülünce üstten asılı bir "8. basamak!" etiketi salınarak iner: ödül adı ve "Al" düğmesi.
     - 4 saniye sonra kendiliğinden yukarı çekilir; ödül şeritte bekler.
     - Büyüme ya da yakınlaşma yok, yalnız salınım ve kayma.
   - **Birkaç basamak birden geçildiyse** tek etiket çıkar: "3 basamak · 3 ödül hazır".

   ![an 360](istisare-12/ekran/an-360.jpg)

6. **Sezon sonu (ay değişince ilk açılış):**
   - Tek kart: sezon rozeti, "Buz Feneri sezonu bitti" ve kaçıncı basamağa çıkıldığı.
   - **Alınmamış ödüller kaybolmaz,** "çantana kondu" diye verilir.
   - Rank sezon ödülü aynı kartta bir satır olur (iki ayrı kart değil).
   - Son satırda yeni sezon; düğme "Şubat sezonuna bak".
   - Ücretsiz oyuncunun kilitli ücretli ödülleri sezonla gider. Kartta bunu yazmıyoruz (kayıp hissi yerine yeni sezon).

   ![son 360](istisare-12/ekran/son-360.jpg)

7. **Aralık ön sezonu:** başlıkta "Aralık ön sezonu · 4/15", 15 basamak; ücretli sütunun her satırında "Ocak'ta".

   ![ön sezon 375](istisare-12/ekran/onsezon-375.jpg)

8. **Boş, yükleniyor, hata:**
   - Pass yerel kayıtta tutulur, sunucu beklemez. Yükleniyor ekranı yok; sayfa hemen açılır.
   - **Boş:** sezon başında (0 PP) çubuk boş, ilk etiket "gelecek". Başlık kartının hap satırı ilk görevi gösterir ("Bugün bir görev yap: +30 PP").
   - **Saat:**
     - Cihaz saati geri alınırsa sezon geri gitmez; kayıtta görülen en büyük ay tutulur.
     - Ay ileri alınırsa sezon geçer; bu bot döneminde kabul edilebilir, 5b'de sunucu saati.
   - **Kademeli açılış:**
     - Pass yeni oyuncuda 5. bölümde görevlerle birlikte açılır (`ACILIS`'te görevler satırı).
     - Ondan önce kazanılan PP kaybolmaz, birikir.
     - Bugün kartının rozeti görevler açılınca görünür.

## e) Kayıt ve uygulama taslağı (onaydan sonra)

- **Kayıt (`save.pass`):**
  ```js
  {
    ay: '2027-01',   // rank.ayAnahtar ile aynı
    pp: 0,
    alinan: { u: [], p: [] },
    bugun: { gun, gunlukKosu, haftalikKosu, kapisma },  // azalma sayaçları
    ozet: [],        // geçmiş sezonlar: ay, basamak
    aktif: false,    // satın alma, Faz C
    bitis: null
  }
  ```
- **Modül `js/pass.js`:**
  - Ödül tablosu, PP kuralları ve sezon geçişi.
  - `pass.olay(tur, veri)`: oyun sonuç kartlarından ve görev tamamlanınca çağrılır.
  - Test `tools/pass-test.js`: azalma, ay geçişi, saat geri alma, geç alınca geçmiş ücretli ödüller, sezon sonunda alınmamış ödüllerin verilmesi.
- **Görünümler:**
  - Her görünüm `KATALOG`'a `sezon: '2027-01'` ve `etkinlik: 'Ocak 2027 sezonu'` ile eklenir; `satilir()` sezonluları dışarıda bırakır.
  - Çizim kodu `js/karakter.js`'e (karakter, baş, yüz), `game.js`'e (ip) ve arayüze (çerçeve, rozet) taşınır.
- **Diğer:**
  - Yeni metinler `js/dil/en.js`'e de eklenir.
  - Ölçüm olayları: `pass_basamak`, `pass_odul` (`sunucu/src/index.js` → `OLAY_TUR`, `tools/olcum-rapor.js`).
  - Ekonomi testine şerit toplamları eklenir; `ekonomi-olcum.js` "ücretsiz şeritle" satırını da yazar.

## f) Törehan'a sorular (Fable üzerinden)

1. **Puan tablosu ve 150 PP basamak bedeli tamam mı?** Ortalama oyuncu 20. günde bitiriyor, yeni oyuncu ay sonunda.
2. **İlk 5 basamak ucuz olsun mu?** Yeni oyuncu 30 günden ~28 güne iner.
3. **Ödül tablosu:**
   - Ücretsiz şeritte görünüm yok (yalnız ateşböceği, altın, kutu); ücretli şeritte 6 görünüm 1, 6, 12, 18, 24, 30'da. Uygun mu?
   - Ücretsiz şeride de küçük bir görünüm (ör. bir uçuş izi) koyalım mı?
4. **Giriş:** Bugün kartının köşesindeki rozet (önerim) mi, yoksa üst çubuk mu?
5. **Ocak teması:**
   - "Buz Feneri" ve 6 görünüm (Kuzey ışığı ipi, Kulaklık, Buz çerçeve, Kayak gözlüğü, Kar tanesi rozeti, Buz feneri) beğenildi mi?
   - Aralık ön sezonu yalnız ücretsiz şeritle mi olsun?
