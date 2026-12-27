# Yeni kuralları herkese açma (Görev 93–94, v0.99.193)

Törehan'ın kararı (25/12): çıkış yeni oynanışla olacak: **kanca 2** (`docs/kanca2.md`), **hız 2** (`docs/hiz2.md`), **tırmanma yarışı** (`docs/yaris.md`). Bugün üçü de yalnız `?yaris=2` ile açılıyor. Açma, Törehan'ın telefon denemesinden (`docs/telefon-testi.md` §156) sonra ayrı onayla.

**Kısa sonuç:** sıra belli (Törehan, 25/12): **önce kanca 2 ve hız 2 tek başına**, tırmanma yarışı hazır olunca ayrıca. İlk ikisi hazır; öntanımlı yapan küçük değişiklik yerel `kural-ac` dalında. Açılış için kalanlar: telefon denemesi, Worker dağıtımı, Pazartesi tarihi. Yarışı bekleten: iki Ranked'in yan yana durması (bot Ranked ve altın kararı açık) ve "deneme" yazan yerleşim.

İşaretler: ✅ hazır (dalda) · 🔧 eksik (S: yarım yayın, O: bir yayın, B: birkaç yayın) · ❓ Törehan kararı.

## 1. Oyuncunun kaydı

| Madde | Durum |
|---|---|
| **Kayıt taşınmaz, yer değiştirmez.** Asıl kayıt (`kuyu.v2`) yeni kurallarla sürer. Bölüm numaraları, ateşböceği sayıları ve atış hedefi (par) aynı; yıldız, ateşböceği, madalya, cüzdan, koleksiyon olduğu gibi kalır. | ✅ |
| **Akış hedefi** yalnız 121'de iner (x12 → x11); kazanılmış madalya kalır. | ✅ |
| **`hikayeV` yükselmez** (8 kalır). Kayıt biçimi değişmediği için v0.99.156'daki ön şart (eski biçimli hesap yedeğini geri alma) bu açılışı bağlamaz; o iş yine açık. | ✅ |
| **Hayaletler** konum kaydıdır, yeni kuralla da oynar. Eski hayalet eski hızda koşar, ilk iyi sürede değişir. | ✅ |
| **Denemedeki kayıt (`kuyu.kanca2`)** yalnız deneyen cihazlarda var, gerçek kayda karışmaz. Açılınca asıl kayıt geçerli olur; deneme kaydı yerinde durur, yalnız `?yaris=2` okur. | ✅ |
| **Kalıcı giriş** (`?giris=1`) bugün kanca 2 açıkken kapanıyor. Dalda yalnız `?yaris=2`'de kapanır. | ✅ |
| **Geri dönüş:** herkes için tek satırlık yayın; tek cihazda `?kanca=0` (eski kurallar) ya da `?hiz=0`. Kayıt iki kuralda da aynı olduğu için dönünce bir şey kaybolmaz. | ✅ |

## 2. Hikâye ve öğretim

| Madde | Durum |
|---|---|
| **1–166** hız 2 ile ölçüldü: hepsi bitiyor, hepsinde 3★ alınabiliyor (`docs/uyarlama.md`). Sınıra en yakın iki bölüm 79 ve 121. Onarım örtüsü (`js/uyarlama.js`) hız 2 ile kendiliğinden açılır. | ✅ |
| **Makara ve ikinci yolculuk** bu ölçümün içinde. | ✅ |
| **Sarnıç 167–206** gizli. Kanca 2 ile bitiyor, hız 2 ile 3★ ölçülmedi; ancak Sarnıç açılırsa gerekir. | 🔧 O, çıkışı bağlamaz |
| **Hata yapan oyuncu daha çok yanıyor:** geçme oranı 1–6'da %10 hatalı akışta %100 → %83, 47–76'da %25 hatalı temkinlide %78 → %67. Ortalama ve iyi oyuncuda fark birkaç puan. | Telefonda bakılacak |
| **Nişan metinleri** iki dilde hazır, kuralla birlikte değişir (`js/dil.js` → `K2M`, `H2M`). Hız halkası kartı hız 2'de "Tutun ve bırak: hep yukarı fırlarsın." (v0.99.193). | ✅ |
| **İşaretler:** her yerde (Törehan, 27/12); nişan çizgisi yalnız 1–6 ve derslerde. `?isaret=0` karşılaştırma için kalır. | ✅ v0.99.199 |
| **Eski oyuncuya haber** (karar verildi: tek kart): ilerlemesi olan oyuncuya açılıştan sonraki ilk ana ekranda bir kez "Kanca değişti": üç çizimli satır, "Tamam" ve isteğe bağlı "Dersleri gör". Pencere sırasının başında; günlük giriş ondan sonra gelir. Yeni oyuncu görmez (`save.seen.kural`). Bugün kanca 2 deneme olduğu için hiç çıkmaz (`KuyuGorunum.haber`). | ✅ v0.99.193 |
| **Dersler** (karar verildi: zorunlu değil): yalnız yeni oyuncuda kendiliğinden açılır. Eski oyuncuya (`save.yaris.eski`) ilk yarıştan önce bir kez teklif edilir, atlanabilir; atlarsa Yarışma şeridinde "Dersler n/7" düğmesi kalır. Yarış kapalıyken haber kartından açılan dersler 6 tanedir (yedincisi yarışın kendisi). | ✅ v0.99.193 |

## 3. Günlük ve Haftalık

| Madde | Durum |
|---|---|
| **Kuyular aynı:** tohum ve yerleşim değişmez; hız halkaları en az 200 m arayla kalır, aradakiler sıradan halka olur. | ✅ |
| **Puanlar kıyaslanamaz:** Haftalık'ta kusursuz oyuncu +%24, temkinli −%3; hata yapan daha erken yanar. | bilgi |
| **Hangi günden** (karar verildi: bir Pazartesi; tarih henüz yok): `js/gorunum.js` → `KURAL_GUN`. Tarih yazılınca bütün cihazlar o günün başında (UTC+3) geçer; sürüm birkaç gün önce yayınlanır. Pazartesi olduğu için Günlük'ün de Haftalık'ın da hiçbir tablosu iki kuralla dolmaz. O an açık duran sayfa, yenilenene dek eski kuralla sürer. | ✅ tarih bekliyor |
| **Eski skorlar:** kendi günlerinin ve haftalarının tablosunda kalır. Sunucuda silme ya da göç yok. 15/12 kararı ("sıralama yeni sezonla sıfırlanır") haftanın dönmesiyle kendiliğinden olur. Profil'deki rekorlar eski kuraldan kalır. | ✅ |
| **Ödül ve ekonomi:** günlük kazanç aynı (ortalama 159 → 160 ateşböceği, akışla oynayan 246 → 248). Lig ve yıldız eşikleri kalır. | ✅ |
| **Su:** hatasız bot yine hiç yanmıyor. %10 hatalı akış oyuncusu Sonsuz'da çok daha erken yanıyor (6 koşu: 2:58 → 1:34). | Telefonda bakılacak |

## 4. Kapışma ve Ranked

| Madde | Durum |
|---|---|
| **Sıradan üç mod** (Yarış, 30 Saniye, Sudan Kaç) kalır. Bot dengesi bozulmadı: güçler sırayla kazanıyor, tek yana basan kazanamıyor. 30 Saniye'nin rekoru artık hız halkasından değil fırlatmadan geliyor. | ✅ |
| **Sunucunun hız sınırı:** hız 2'de Yarış'ta 400 koşudan 2'si, Sudan Kaç'ta 4'ü 3000 sınırını geçiyordu (en yüksek 3369; bugünkü kuralla 2004): haksız yenilgi. Sınır v0.99.193'ten beri 5000 (`js/kapisma-ag.js`, tırmanmada zaten öyleydi). **Worker, açılıştan önce dağıtılmalı.** | ✅ kod · dağıtım gerekir |
| **Aynı maçta iki kural:** eski sürümdeki oyuncu yeni sürümdekiyle eşleşirse biri yavaş kalır. `KURAL_GUN` ile herkes aynı gün geçer; güncellememiş cihaz birkaç gün kalabilir. Protokol 3 kalır. | ✅ |
| **Arkadaş odası** üç moduyla kalır. Tırmanma odası çıkıştan sonra (karar verildi). | ✅ |
| **Bot Ranked ve mod çarkı** 15/12 kararıyla kalkar. Kalkınca: Kapışma penceresindeki Ranked kartı, 10 altın girişi, "altının yetmiyor" sayfası, Yarışma şeridi ve Profil rozeti yeni Ranked'e bağlanmalı. Bugün `?yaris=2`'de iki Ranked yan yana duruyor. | 🔧 B |
| **Eski rank puanı** 15/12 kararıyla sıfırlanır; hak edilmiş sezon sonu altını önce verilir. | 🔧 yukarıdakinin içinde |
| **Altın:** bot Ranked kalkınca altının harcanacağı yer kalmaz (Günlük, sezon yolu ve hediyeyle birikiyor). | ❓ açık, konuşuluyor |

## 5. Tırmanma yarışı

| Madde | Durum |
|---|---|
| Kuyu, 7 ders, canlı Sıradan, Ranked (puan sunucuda), ödül görünümleri, kayıt ve oynatma denetimi `?yaris=2` ile çalışıyor. | denemede |
| **Yarış şeridi asıl yerleşim olmalı:** "deneme" sözü, iki ayrı şerit, "yakında" yazıları. | 🔧 O |
| **Maç ödülü** (karar verildi: Sıradan 12 / 8 / 6, Ranked 18 / 12 / 9; çıkan 0): yarış deneme olmaktan çıkınca (`kuralDeneme` kapalı, `yaris` açık) ateşböceği gerçek cüzdana yazılır; `?yaris=2` denemesinde yalnız sayaç. Günün 6. maçından sonra yarısı, 11.'den sonra beşte biri. Yarısını kazanan oyuncuya günde: Sıradan 3 maç +28, 5 maç +45, 10 maç +68; Ranked +41, +68, +103 (bugün ortalama gün 160). `YARIS_ODUL=1 node tools/ekonomi-olcum.js`. | ✅ v0.99.193 |
| **Görev ve sezon yolu (PP)** tırmanma maçını saymıyor. | 🔧 S |
| **Açılış eşiği:** 15/12 kararı: dersler → Sıradan → 3 maç sonra Ranked. Kod böyle. Bugünkü bot Ranked ise 36. bölümden sonra açılıyor; o eşik ve ekranlardaki "36. bölümde açılır" yazıları onunla birlikte kalkmalı. | 🔧 S, ilk satırla |
| **Rakip yoksa:** bot gelmez, süre sınırı yok, ısınma sürer (15/12 kararı). Az oyuncuyla çıkışta maç bulunmaması gerçek risk. | bilgi |
| **Ranked'in kimliği:** bugün anonim hesap; cihaz silinirse rank kaybolur. Kalıcı giriş (`?giris=1`) Ranked ile aynı gün açılır (karar verildi). | ✅ karar |
| **Rank kostümleri** Aralık ve Ocak için var. Çıkış ayının kostümü önceden çizilmeli. | 🔧 S, her ay |
| **Oynatma denetimi** yalnız sayıyor. Kural olması ayrı karar (`docs/yaris.md`, Basamak 3). | çıkışı bağlamaz |

## 6. Sunucu

- **Göç gerekmez.** Tırmanma 002–005'i kullanıyor. Dağıtımdan sonra `/oda/saglik`'e bakılır: `tirmanRanked` ve `odul` `true` olmalı.
- **Worker dağıtımı gerekir** (hız sınırı, §4), oyun yayınından **önce**. Yeni Worker eski oyunla da çalışır; sınır yalnız gevşiyor.
- Skor tablosu puanı kuralsız kabul ediyor (üst sınır 5 milyon); yeni puanlar sınırın çok altında.
- **Ölçüm:** tırmanma maçları sayılmıyor, yeni olay türü Worker'a eklenmeli. 🔧 S

## 7. Askıda takımıyla birlikte (`?takim=1`)

İkisi açıkken 375×667'de dolaşıldı: ana ekran, harita, bölüm, sonuç kartı, sıradaki bölüm, Yarışma, Market, Koleksiyon, Profil, yarış ödülleri, tırmanma koşusu ve kartı, 1. ders. Konsol hatası yok, taşan ya da üst üste binen öğe görülmedi. Tek görünür kusur §4'teki iki Ranked. ✅

`kural-ac` ile `takim-ac` aynı dosyanın (`js/gorunum.js`) ayrı yerlerini değiştiriyor ve çakışmadan birleşiyor. İkisi ayrı günlerde açılırsa, bir şikâyetin hangisinden geldiği anlaşılır.

## 8. Yazılar, testler ve araçlar

- **Mağaza metinleri ve ekran görüntüleri** yeni oynanışla yeniden gözden geçirilmeli (nişan işaretleri, Ranked). 🔧 S
- **Gizlilik metni** tırmanma kayıtlarını v0.99.135'ten beri anlatıyor. ✅
- **Ölçüm araçları** (`bot`, `spam`, `oyuncu`, `denge`, `hata`, `ekonomi-olcum`) Node'da eski kuralla koşar; yeni kural için `YARIS=2`. Açılıştan sonra öntanımlı değişmeli, eski taban değerler yeniden yazılmalı. 🔧 S
- **`tools/nisan.js` ve `tools/geri.js`** yalnız eski nişan kuralını denetler; yerlerini `tools/kanca2-test.js` aldı.

**`CLAUDE.md` §3'te eskiyecek maddeler** (Törehan'ın onayıyla değişir, bu görevde dokunulmadı):
1. **Nişan kuralı:** öncelik sırası, 0,35 sn bekleme, aşağıdaki hedef, "kurala aykırı 0". Yerine `docs/kanca2.md`.
2. **Tek elle oynanır:** "sol yarısı sol hedefe": o yanda, yukarıda, kenara en yakın halka.
3. **Karar önemli olmalı:** spam ölçümünün sayıları.
4. **Uçuş ve ip çekme hızı sabit:** ip çekme aynı; fırlatmalar hız tavanını kısa süre aşar.
5. **Halka ustalığı:** hız halkasından bırakış artık ustalık değil, hep aynı atış.
6. **Akış hedefi:** 121'in istisnası; akış eşiklerinde fırlatma.
7. **Günlük ve Haftalık'ın suyu:** ölçüm sayıları.
8. **Kapışma ve Ranked maddeleri:** mod çarkı, bot Ranked, altın girişi.
9. **§4'teki denetim listesi:** `nisan.js`, `geri.js` ve taban değerler.

## 9. Kararlar

**Karar verildi** (Törehan, 25/12):

1. Eski oyuncu: tek haber kartı. Dersler zorunlu değil, ilk tırmanma yarışından önce gelir.
2. Açılış günü bir Pazartesi; tarih henüz yok, `KURAL_GUN` boş.
3. Arkadaş odasına tırmanma: çıkıştan sonra.
4. Kalıcı giriş Ranked ile aynı gün açılır.
5. Sıra: önce kanca 2 ve hız 2 tek başına, yarış hazır olunca ayrıca.
6. Yarış ödülü gerçek cüzdana: Sıradan 12 / 8 / 6, Ranked 18 / 12 / 9 (galip / berabere / yenik).
7. Hedef halka işareti her yerde (27/12); "yalnız ilk 6 bölüm" düştü.

**Açık:**

1. Bot Ranked ve altın ne olacak? Karar verilene dek yarış açılmaz.

## 10. `kural-ac` dalı

Yerel, push edilmedi, main'in ucunda tek commit. v0.99.193'ten beri yalnız öntanımlı değeri değiştirir; geri kalan her şey (haber kartı, dersler, ayrı kayıt, sunucu sınırı) main'de ve bugün etkisiz:

- `js/gorunum.js`: kanca 2 ve hız 2 öntanımlı; `?kanca=0`, `?hiz=0` cihaza yazar ve kalır; `KURAL_GUN` (boş: hemen); `kuralDeneme` yalnız `?yaris=2`'de.
- `tools/` altında yeni öntanımlı değeri bekleyen testler.

`takim-ac` ile çakışmıyor; birleşik hâli denendi.

**Açma sırası:** telefon denemesi → Worker dağıtımı → `KURAL_GUN` tarihi ve sürüm → tam takım ve duman denemesi → yayın.
