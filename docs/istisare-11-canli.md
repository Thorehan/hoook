# İstişare 11 · Görev 5b · Genel canlı eşleşme (yalnız Sıradan)

**Sürüm:** v0.99.61 (07/12/2026), canlı sunucuya bağlandı v0.99.62, **herkese açık v0.99.63**. **Durum:** açık. Törehan iki telefonla denedi, "Denedim, aç" dedi (07/12). Sıradan'da mod seçen herkes kuyruğa girer; 15 sn'de rakip yoksa yapay bot. Ranked değişmedi: bota karşı, yerel cüzdan ve rank. **Kapatma anahtarı:** §12.

## 1 · Kararlar (Törehan, 07/12)

1. **Hesap bağlama mağaza paketiyle gelir.** Google ve Apple ile bağlama mağaza paketiyle gelecek. O zamana kadar:
   - canlı **ranked kapalı**;
   - yalnız canlı **sıradan** açılır;
   - ranked bugünkü gibi bota karşı, yerel cüzdan ve rankla sürer.
2. **Canlı ranked açılınca bot dönemi rankı sıfırlanır, altın kalır.** Cihazdaki altın bir kez sunucuya aktarılır, üst sınırla. Bu görevde uygulanmadı; §9'da yazılı.
3. **Önce gizli yayın.** Canlı eşleşme `?canli=1` ile gizli yayınlanır. Törehan iki telefonla dener; "aç" deyince herkese açılır.

## 2 · Kapsam

**Eşleşme**
- Sıradan'da mod seçilince sunucuda mod başına bir kuyruk vardır.
- Kuyrukta ilk gelen ilk eşleşir; gizli güç yoktur.
- Rakip gerçekse maç, arkadaş odasının çekirdeğiyle oynanır:
  - `sunucu/src/oda-cekirdek.js`, protokol 3;
  - 30 Saniye'de puan kuralı;
  - iki taraf da protokol 3 ise makara;
  - parkur `enY`: iki tarafın en küçüğü;
  - yalnız iki tarafın da öğrendiği halka türleri.
- Kopma, yeniden bağlanma, çıkan yenilir, rövanş yeni parkur: hepsi arkadaş odasıyla aynı.

**Bota düşme**
- ~15 sn içinde gerçek rakip yoksa bugünkü yerel bot maçı oynanır ("yapay" etiketli).
- Sunucuya ulaşılamazsa da bot maçı oynanır.

**Arama ve oyuncu**
- Arama iptal edilebilir. Arama sırasında sayfa kapanırsa oyuncu kuyruktan düşer.
- Misafir (anonim) oynar. Kuyruk ve eşleşme odası kimlik istemez; arkadaş odasına katılma da kimlik istemez.

**Ödüller**
- Altın ve rank yok.
- PP bugünkü Kapışma tablosuyla verilir: galip 12, berabere 8, yenik 6, terk 0. Oda maçı gibi `game.js` → `kapAgSonuc` verir.

**Sunucu denetimi**
- Sunucu yalnız imkânsız sonuçları reddeder (`AG.makul`, arkadaş odasıyla aynı).
- Sunucu cüzdanı, sunucu rankı ve sıkı doğrulama yok.

## 3 · Tasarım: tek kuyruk nesnesi + oda nesnesinde "eşleşme odası"

En sade yol bu ikisini birleştirmek.

**Kuyruk** (`sunucu/src/kuyruk.js`)
- Tek bir Durable Object (`KUYRUK`, ad `genel`). SQLite sınıfıdır, ücretsiz katmanda çalışır.
- WebSocket Hibernation kullanır: arayanlar beklerken nesne bellekten çıkabilir.
- Bekleyenler **depoda değil, soket eklerinde** tutulur: `{ durum, mod, t, ip }`. Nesne uyuyup uyanınca kaybolmazlar ve kuyruk depoya hiç yazmaz.
- Kurallar saf çekirdekte (`sunucu/src/kuyruk-cekirdek.js`): ara denetimi, ilk gelen, mod ayrımı, 60 sn süre, IP sınırı.

**Eşleşme odası** (`oda-cekirdek.js` → `kurEslesme`)
- Kuyruk iki arayanı eşleyince mevcut oda nesnesinde (`ODA`, ad `e:<24 onaltılık hane>`) bir eşleşme odası kurar (`POST /kur {eslesme: true}`).
- İki koltuk jetonlarıyla önceden hazırdır.
- Her iki tarafa kendi jetonu gider (`eslesti`). Kuyruk soketi kapanır, istemci odaya bağlanır.

Eşleşme odasının arkadaş odasından farkları:

| | Arkadaş odası | Eşleşme odası |
|---|---|---|
| Başlama | kuran "Başlat" der | iki taraf da bağlanınca kendiliğinden |
| Mod | kuran değiştirir | kuyruktaki mod, değişmez |
| Jetonsuz giriş | misafir koltuğu boşsa | yok (`dolu`) |
| Rakip ayrılınca | misafir çıkarsa oda kalır | öbürüne `ayrildi`, oda kapanır (`rakip-ayrildi`) |
| İlk bağlanma | 10 dk bekleme odası | 15 sn: gelmeyen varsa oda `gelmedi` ile kapanır |
| Sonuçtan sonra | 10 dk | 3 dk (rövanş olmazsa) |
| "Odaya dön" | var | yok |
| D1 | `oda` tablosu (kod) | yazılmaz; ad 96 bit, tahmin edilemez |

Maç, karar, 5 sn kopma kuralı, terk, rövanş, protokol 1–3, `enY` ve makara kuralı ortak koddur; arkadaş odası değişmedi. Bunu birim testi ve `oda-cekirdek-test` denetliyor.

**Neden ayrı bir kuyruk nesnesi:** eşleşme için bütün arayanları tek yerde görmek gerekir. Oda nesnesini kuyruk olarak kullanmak iki ayrı işi tek sınıfa karıştırırdı (bekleme, oda durumu, alarm). Ayrı ama küçük kuyruk sınıfı (~70 satır) maç koduna hiç dokunmuyor.

### Yollar (Worker, `sunucu/src/index.js`)

| Yol | Ne yapar |
|---|---|
| `GET /eslesme/ws` (WebSocket) | kuyruk nesnesi |
| `GET /eslesme/oda/<24 hane>/ws` (WebSocket) | eşleşme odası |
| `GET /oda/saglik` | ayrıca `eslesme: true/false` döner (Worker'da `KUYRUK` bağı var mı) |

Köken denetimi arkadaş odasıyla aynıdır (`KOKENLER`).

### Protokol

**İstemci → kuyruk:**
- `ara {p, mod}`
- `iptal`
- `ping`

**Kuyruk → istemci:**

| İleti | Anlamı |
|---|---|
| `sira {mod}` | kuyruğa girdin |
| `eslesti {oda, token, koltuk, mod}` | ilk gelen "kuran" koltuğunda |
| `iptal` | kuyruktan çıktın |
| `hata {kod}` | `gecersiz`, `surum`, `cok` (IP sınırı), `sure` (60 sn) ya da `sunucu` (oda kurulamadı) |

**Eşleşme odası:** arkadaş odası protokolü aynıdır (`merhaba` jetonla). Ek hata kodları:
- `gelmedi`: rakip 15 sn'de bağlanmadı;
- `rakip-ayrildi`.

**Yarış koşulu:** istemci 15. saniyede `iptal` gönderir. Kuyruk o ana dek eşleştirmişse `eslesti` aynı soketten önce gelir ve istemci eşleşmeyi alır. Oda kurulurken gelen `iptal` yok sayılır. Bunu birim testi denetliyor.

## 4 · İstemci (`js/canli.js`, `window.KuyuCanli`)

**Ne zaman açık:** v0.99.63'ten beri herkeste (`js/canli.js` → `ACIK` true), online bağlantı varsa (`KuyuOda.hazir()`). `?canli=0` o cihazda kapatır; o zaman arama bugünkü 1,5–3 sn'lik bot aramasıdır. (v0.99.61–62'de yalnız `?canli=1` ile açıktı.)

**Akış**
1. Kapışma'nın "Rakip aranıyor" perdesi (`game.js` → `kapPerde('ara')`) Sıradan'da `KuyuCanli.ara(mod)` çağırır. Ranked ve arkadaş odası buraya hiç gelmez.
2. **Eşleşince:** odaya `js/oda.js` → `Baglanti` ile bağlanılır. `sec.yol` yeni seçenektir: kod sorulmaz ve sayfa yenilenince dönmek için kaydedilmez. Oda `basla` deyince maç `startKapisma(mod, …, {ag: {…, canli: true}})` ile başlar; bu, arkadaş odasının ağ modunun aynısıdır.
3. **15 sn'de rakip yoksa**, sunucuya ulaşılamazsa, oda kurulamazsa ya da rakip odaya gelmezse (17 sn): perde bugünkü gibi "Rakip bulundu · Acemi · yapay" der ve bot maçı başlar.
4. **Vazgeç ya da maç dışına çıkış:** `kapTemizle` aramayı iptal eder. Odaya bağlanılıyorsa odadan `ayril` gönderilir; rakip bota düşer.
5. **Sonuç kartı:**
   - "Rövanş" iki taraflıdır (aynı mod, yeni parkur).
   - "Yeni rakip" aynı modda yeniden arar.
   - "Ana menü" odadan çıkar; rakibe "{ad} ayrıldı" gider ve Rövanş gizlenir.
   - Ana menüye başka yoldan dönülürse de oda bırakılır (`goHome` → `KuyuCanli.birak`).

### Görünür değişiklikler

Yaklaşım notu 07/12'de Fable'a gönderildi, Törehan onayladı. v0.99.61–62'de yalnız `?canli=1` ile, v0.99.63'ten beri herkeste görünür.
- **Maç kartında gerçek rakip:**
  - kendi karakteri (silik siluet değil);
  - adı;
  - yeşil "oyuncu" çipi (arkadaş mor, bot sarı);
  - kuşandığı çerçeve ve rozet. Kimlikleri zaten gönderilen görünüm alanında gelir.
- **Maç içinde:** "Rakip: {ad} · oyuncu".
- **Sonuç kartı:**
  - alt başlık "Sıradan";
  - "Odaya dön" yerine "Yeni rakip";
  - rakip çıkınca "{ad} ayrıldı".
- **Değişmeyenler:** arama sayacı (zaten vardı) ve bota düşme ekranı.
- **Yeni metinler:** oyuncu, Yeni rakip, {ad} ayrıldı. İngilizce sözlükte de var: player, New rival, {ad} left.

### Ekran görüntüleri (`docs/istisare-11-canli/`)

Yerel sunucuyla çekildi; rakip Node'da oyunun kendi koduyla oynayan bot.

| Boyut | Görüntüler |
|---|---|
| 360 | `360-mac-karti-oyuncu`, `360-mac-ici`, `360-sonuc-rakip-ayrildi`, `360-sonuc-otuz-puan` (v0.99.63: 30 Saniye satırında puan) |
| 375 | `375-arama`, `375-mac-karti-oyuncu`, `375-sonuc-rovans-istiyor`, `375-yeni-rakip-bota-dustu` ("Yeni rakip" → 15 sn → yapay bot maçı) |
| 390 | `390-arama`, `390-sonuc-rakip-ayrildi` |
| 430 | `430-mac-karti-oyuncu`, `430-bota-dustu-yapay`, `430-sonuc-otuz-puan` (v0.99.63, bayraksız adresle) |

Not: tarayıcı paneli gizliyken sayfanın kendi maçı ilerlemedi. Bazı sonuç kartlarında bu yüzden "Bağlantı koptu" yazıyor; bu kopma kuralının doğru işlediğini de gösteriyor. Gerçek oyun telefonda denenecek (§7).

## 5 · Hata durumları

| Durum | Ne olur |
|---|---|
| Sunucuya ulaşılamıyor (internet yok, Worker kapalı, eski Worker) | Kuyruk soketi kapanır → hemen yerel bot maçı ("Rakip bulundu · yapay"). |
| 15 sn'de rakip yok | `iptal` → `iptal` yanıtı ya da 2 sn → bot maçı. |
| Oda kurulamadı (oda nesnesi hata verdi) | İki tarafa `hata sunucu` → ikisi de bot maçı. |
| Eşleşti ama rakip odaya gelmedi | Oda 15 sn'de `gelmedi` ile kapanır (istemcide ayrıca 17 sn sınırı) → bot maçı. |
| Oda kurulurken taraflardan biri gitti | Kalan kuyruğa geri döner; kurulan boş oda 15 sn'de kendiliğinden kapanır. |
| Arama sırasında sayfa kapandı | Soket kapanır, kuyruktan düşer (bir sonraki aramaya verilmez). |
| Asılı kalmış arama (60 sn) | Bir sonraki aramada `hata sure` ile kapatılır. |
| Aynı IP'den 4'ten çok arama | `hata cok` → bot maçı. Aynı evdeki iki telefon sığar. |
| Eski sürüm (bilinmeyen protokol) | `hata surum` → bot maçı. |
| Maçta kısa kopma | Bağlantı yeniden kurulur, maç sürer (arkadaş odasıyla aynı). |
| Maçta 5 sn'den uzun kopma | Rakip kopmayla kazanır. |
| Maçtan çıkma | Çıkan yenilir (terk); PP 0. |
| Sonuçta rakip "Ana menü" ya da 30 sn dönmedi | "{ad} ayrıldı", Rövanş gizli, "Yeni rakip" ve "Ana menü" kalır. |
| Rövanş isteği 15 sn yanıtsız | İstek düşer (arkadaş odasıyla aynı). |

## 6 · Maliyet ve ücretsiz katman sınırı (ön hesap; Cloudflare panelinden ölçülecek)

### Ücretsiz katman

| Kaynak | Günlük sınır | Not |
|---|---|---|
| Worker isteği | 100.000 | skor ve ölçümle ortak |
| Durable Object isteği | 100.000 | WebSocket'ten gelen iletiler 20'si 1 istek sayılır |
| DO süresi | 13.000 GB-sn | nesne 128 MB = 0,125 GB; yalnız nesne bellekteyken sayılır (Hibernation'da uyurken sayılmaz) |
| SQLite yazımı | 100.000 satır | |

### Maç başına

| Kalem | İstek | Süre |
|---|---|---|
| **Kuyruk** | 2 WebSocket açılışı + `ara` / `iptal` iletileri ≈ **2,2 istek** | Her olayda kısa uyanış: arama başına birkaç saniye, depo yazımı yok |
| **Eşleşme odası** | `/kur` 1 + 2 WebSocket + konum akışı (iki taraf 2 Hz + 2 sn'de bir nabız ≈ 5 ileti/sn; 60 sn'lik maçta ~300 ileti = 15 istek) + denetim iletileri ≈ **~20 istek** | Maç sürerken saniyede bir saat çalıştığı için nesne uyumaz: ~(maç + 5 sn + ~10 sn boşta) × 0,125 ≈ 60 sn'lik maçta **~9,5 GB-sn**; sonra alarmla uyur |
| **Depo yazımı** | ~10 satır (yalnız durum değişince) | |

Toplam: maç başına ~25 istek, ~9,5 GB-sn (Yarış ve Sudan Kaç daha uzun: ~15 GB-sn'ye dek).

### İlk sınır: süre

- **İstek sınırı:** 100.000 / 25 ≈ 4.000 maç/gün.
- **Süre sınırı:** 13.000 / 9,5 ≈ 1.350 maç/gün. Süre daha önce dolar.
- **Kuyruk süresi:** az oyuncuda önemsiz (boş kuyruk uyur, aşağıda). Gün boyu sürekli arama gelirse nesne hiç uyumaz: en kötü 86.400 sn × 0,125 = **10.800 GB-sn/gün**. Bu, ücretsiz sürenin %83'üdür.
- **Gerçekçi kapasite:** yoğun saatlerde kuyruk günün ~%30'unda uyanıksa (~3.200 GB-sn), maçlara ~9.800 GB-sn kalır, yani **~1.000 maç/gün**.

### Boş kuyruk uyur (süre harcamaz)

Kuyruk nesnesi yalnız bir olay gelince uyanır: bağlantı, `ara`, `iptal`, soket kapanması. Olayı işler ve bitirir. Arada kendini uyanık tutacak hiçbir şey yapmaz:
- zamanlayıcı yok (`setTimeout`, `setInterval`);
- alarm yok (`setAlarm`), depoya okuma/yazma yok (`storage`);
- soketler Hibernation API'siyle alınır (`ctx.acceptWebSocket`, `ws.accept` değil). Bu yüzden açık soket nesneyi bellekte tutmaz;
- istemci kuyruğa ping atmaz; 60 sn süre dolumu ve IP sınırı bir sonraki `ara` geldiğinde denetlenir, saatle değil.

Bu yüzden:
- **Kuyruk boşken** (son soket iptal, eşleşme, sayfa kapanması ya da hatayla kapandıktan sonra) nesne işi biter bitmez uyur ve hiç süre yazılmaz.
- **Biri beklerken** de olay yoksa uyuyabilir (Cloudflare boştaki nesneyi ~10 sn içinde bellekten çıkarır). Bekleyen bilgisi soket ekinde durduğu için uyanınca kaybolmaz.
- Yukarıdaki "en kötü 10.800 GB-sn/gün" yalnız gün boyu saniyede birkaç arama gelirse olur; bir üst sınırdır.

Test: `tools/kuyruk-test.js` → "uyku" denetimleri (6 tane).
- Kaynakta zamanlayıcı, alarm, depo, `ws.accept`, `waitUntil` yok.
- Sahte `ctx`, depo ya da bilinmeyen bir özelliğe dokunulursa kaydeder; `setTimeout` ve `setInterval` gözlenir.
- Arama, iptal, eşleşme, sayfa kapanması ve sürüm hatasından sonra açık soket 0, kurulan zamanlayıcı 0, dokunulan depo/alarm/ctx özelliği 0.

### Sonuç

- **Deneme dönemi** (Törehan'ın iki telefonu, birkaç oyuncu): ücretsiz katman fazlasıyla yeter.
- **Herkese açılınca:** günde ~1.000 canlı maçı ya da sürekli dolu kuyruğu aşacak kullanımda Workers Paid gerekir (5 $/ay: 1 milyon istek ve 400.000 GB-sn dahil). Puan doğrulama (İstişare 8 P0·2) için zaten planlıydı.
- **Sınır aşılırsa:** Cloudflare o gün yeni istekleri reddeder. İstemci sunucuya ulaşamaz ve bot maçına düşer; oyuncu oyunsuz kalmaz. Aynı Worker'daki skor tablosu ve arkadaş odası da o gün etkilenir.

## 7 · Ölçüm

İki yeni olay var; ikisi de `sunucu/src/index.js` → `OLAY_TUR` ve `tools/olcum-rapor.js` içinde birlikte. Rapor mod başına gerçek rakip, ortalama bekleme ve bota düşen sayısını yazar.

| Olay | Ne zaman | `bolum` | `sure` |
|---|---|---|---|
| `k_eslesme` | gerçek rakip bulundu (maçın ilk turu) | mod no (0 Yarış, 1 30 Saniye, 2 Sudan Kaç) | bekleme sn |
| `k_bot` | 15 sn'de ya da sunucu hatasıyla bota düştü | mod no | bekleme sn |

Eski Worker bilinmeyen olay türlerini sessizce atlar; dağıtımdan önce gönderilen olaylar kaybolur ama hata çıkmaz.

v0.99.65 (Görev 7): her Kapışma maçı için `kc_basla` / `kc_bitti` / `kc_terk` (canlı), `ko_*` (arkadaş odası), `ks_*` / `kr_*` (Sıradan / Ranked bot); `bolum` mod no, `sure` maç sn, `ilerleme` 1 = oyuncu kazandı; `terk` oyuncunun kendisi çıktı. Ayrıntı `docs/online-kurulum.md` → Olay türleri.

## 8 · Testler

**`node tools/kuyruk-test.js`:** 49 denetim.
- kuyruk çekirdeği;
- sahte soketlerle kuyruk nesnesi: sıra, ilk gelen kuran, mod ayrımı, iptal, kapanan sayfa, sürüm, ranked kuyruğu yok, IP sınırı, 60 sn, oda kurulamadı, kurulurken iptal;
- uyku: boş kuyruk zamanlayıcı, alarm ve depo kullanmaz, son soketten sonra açık bir şey kalmaz (§6 "Boş kuyruk uyur");
- eşleşme odası: jetonsuz giriş yok, kendiliğinden başlama, en küçük `enY`, kural ve makara, mod değişmez, maçta ayrılma, 15 sn `gelmedi`, 3 dk, rövanş, "odaya" yok, sonuçta 30 sn kopma, arkadaş odası değişmedi.

**`node tools/canli-uctan.js`:** yerel uçtan uca, gerçek zamanlı.
- Kurulum: iki istemci oyunun kendi `js/canli.js` + `js/oda.js` + `kapisma.js` ağ moduyla, botlarla oynar. Sunucu `tools/sahte-sunucu.js`: gerçek Worker, kuyruk ve oda nesnesi kodu.
- Üç mod aynı anda eşleşir; kazanan ve neden, aynı botların ağsız maçıyla aynıdır.
- 30 Saniye'de iki taraflı rövanş yeni parkurda.
- Yarış sonrası "Ana menü" → rakibe "ayrıldı".
- Sudan Kaç'ta maçta kopan → öbürü 5,1 sn sonra kopmayla kazanır.
- Tek arayan 15,0 sn'de bota düşer; sayfası kapanan arayan eşleşmez.
- İptal eden eşleşmez.
- Eşleşip odaya gelmeyen → 15,8 sn'de bot.

07/12 çıktısı: hepsi geçti.

**`node tools/canli-uctan.js canli`:** aynı denetimler gerçek Worker'a karşı. Dağıtımdan sonra çalıştırılır; `/oda/saglik` içinde `eslesme: true` arar.
- Canlıda bütün istemciler bu bilgisayarın tek IP'sinden gelir. Kuyruk aynı IP'den en çok 4 aramaya izin verir. Bu yüzden canlıda üç mod sırayla denenir; yerelde sahte sunucu her istemciye ayrı IP verdiği için aynı anda denenir.
- İlk koşuda üç mod aynı anda denendi. Yarış eşleşti; 30 Saniye ve Sudan Kaç eşleşmedi. Sayıma göre sebep test düzeniydi, sunucu hatası değildi: Ayla'nın 3 araması ile Yarış'ın kurulmakta olan eşleşmesi aynı IP'den 4 ediyordu.
- 07/12 çıktısı (v0.99.62, Worker b5e8c7cf), hepsi geçti:
  - Üç modda eşleşme 2,0 sn.
  - Sonuçlar ağsız maçla aynı: Yarış kuran/tepe, 30 Saniye kuran/puan ve rövanş turu, Sudan Kaç'ta kopma 5,2 sn.
  - "Ayrıldı" iletisi geliyor.
  - Bota düşme 15,1 sn, gelmeyen rakip 16,4 sn, iptal eden eşleşmiyor.

**Değişmeyen testler:** `oda-test`, `oda-cekirdek-test`, `online-test` ve regresyon (taban5 ile birebir; v0.99.63'te de). Regresyon araçları Node'da ve canlı yolu çağırmaz.

**Tarayıcı:** `?online=yerel&canli=1`, rakip Node'da (`require('./tools/canli-uctan.js').rakip('http://localhost:8767', 'otuz')`):
- eşleşme, maç kartı, maç, sonuç, rövanş;
- rakibin ayrılması;
- "Yeni rakip" → 15 sn → bot maçı.

v0.99.61–62'de bayraksız açılışta `KuyuCanli.acik()` false idi. v0.99.63'ten beri bayraksız true, `?canli=0` ile false.

## 9 · Worker dağıtım notu (Fable)

1. **Dağıt:** `cd sunucu && npx wrangler@4 deploy`.
   - `wrangler.toml`'a yeni Durable Object bağı `KUYRUK` (sınıf `Kuyruk`) ve göç etiketi `v2` (`new_sqlite_classes = ["Kuyruk"]`) eklendi; ilk dağıtımda göç kendiliğinden uygulanır.
   - D1'de komut gerekmez: eşleşme D1'e yazmaz; olay türleri yalnız Worker kodunda.
   - Yeni gizli değer ya da hesap gerekmez.
2. **Denetle:** `/oda/saglik` → `"eslesme": true` (protokol 3 aynı).
3. **"Dağıtıldı" de.** İstemcide `js/canli.js` → `DAGITILDI = true` küçük bir sürümle yayınlanır; sonra `node tools/canli-uctan.js canli` çalıştırılır ve sonuçlar raporlanır.
4. **Geri alma:** Worker'ın önceki sürümüne dönmek (`wrangler rollback`) arkadaş odasını etkilemez; istemci kuyruk soketi açılamayınca bota düşer.

## 10 · Canlı ranked için kalan işler

1. **Hesap bağlama** (Google + Apple, mağaza paketi). Ranked kimliksiz açılmaz: kuyruk ve sonuç `uid` ile bağlanmalı.
2. **Kimlikli kuyruk:**
   - `ara` iletisinde Firebase belgesi kuyruk nesnesinde doğrulanır (`belgeDogrula` ayrı modüle taşınır);
   - aynı `uid` iki arama yapamaz;
   - IP sınırı yerine hesap başına sınır.
3. **Sunucu rankı ve cüzdanı** (D1):
   - `rank (uid, sezon, puan, mac…)` ve `cuzdan (uid, altin)` tabloları;
   - giriş altını eşleşmede sunucuda kesilir; kazanan payı ve berabere iadesi sonuçla sunucuda yazılır;
   - özel görev ve rank puanı (`js/rank.js` kuralları) sunucuda hesaplanır.
4. **Karar (2), geçiş:**
   - Canlı ranked açıldığı gün bot dönemi rankı sıfırlanır: herkes Bronz başlangıcından ve yeni sezondan başlar. Kayıtta "deneme sezonu" ayrı tutulur ve geçmiş olarak gösterilebilir.
   - **Altın kalır:** hesap bağlanınca cihazdaki `save.altin` bakiyesi **bir kez** sunucuya aktarılır. Kayıtta `altinAktarildi` olur; sunucuda `uid` başına tek aktarım.
   - Aktarım üst sınırla yapılır. Sınır Törehan'ın kararı; öneri bot döneminde gerçekçi kazanılabilecek üst değer, ör. 30 günlük tavan toplamı. Üstü aktarılmaz.
   - Aktarımdan sonra cihaz cüzdanı yalnız sunucudan okunur.
5. **Çark sunucuda:** ranked modu sunucunun tohumundan seçilir (bugünkü `KAP.cark(tohum)` aynı kalır); iki tarafa aynı çark.
6. **Eşleşme bandı:** rank puanına göre genişleyen pencere (önce ±1 kademe, 10 sn sonra ±2). 15 sn'de rakip yoksa ranked'te bot mu, bekleme mi: karar gerek. Öneri: bot "yapay" etiketli, rank kazancı yarım.
7. **Sıkı doğrulama** (İstişare 8 P0·2): dokunuş günlüğü + `engine.js` ile yeniden oynatma. Workers Paid ister. Ranked ödül dağıttığı için açılıştan önce şart.
8. **Maliyet:** Workers Paid (5 $/ay); §6 hesabı ranked ile ~2 katına çıkar (iki kuyruk akışı + D1 yazımları).

## 11 · Telefon denemesi

`docs/telefon-testi.md` §83: iki telefon, `?canli=1` (v0.99.62). Törehan 07/12'de denedi ve onayladı ("Denedim, aç"). Herkese açık sürüm için kısa kontrol §84.

## 12 · Kapatma anahtarı ve hata durumunda davranış (v0.99.63)

**Herkeste kapatmak (acil):** `js/canli.js` içinde tek satır:

```js
  var ACIK = true;   // false yapıp yayınla → canlı eşleşme herkeste kapanır
```

- `false` yapılıp sürüm yayınlanınca Sıradan bugünkü yerel bot maçına döner (1,5–3 sn arama).
- Worker'a ve oda koduna dokunulmaz; arkadaş odası etkilenmez (onun anahtarı `js/arkadas.js` → `CANLI`).
- Kapalıyken `?canli=1` o cihazda yine açar (deneme için).

**Tek cihazda kapatmak / karşılaştırmak:** `?canli=0`.

**Sunucu sorunu (oyuncu hata görmez):** her durumda perde "Rakip bulundu · yapay" der ve bot maçı başlar.
- Kuyruğa ulaşılamıyor (ağ yok, Worker hata veriyor, ücretsiz katman sınırı aşıldı ve istek reddediliyor): soket kapanır, hemen bot.
- Kuyruk ya da oda kurulamıyor (`hata`): hemen bot.
- Bağlantı askıda kalıyor: 15 sn + 2 sn'de bot.
- Eşleşip odaya bağlanılamıyor: 17 sn'de bot.
- Maç sırasında bağlantı giderse arkadaş odasındaki kural geçerlidir: 5 sn içinde dönmezse kopma.
- `canli-uctan` bunları deniyor: bota düşme, gelmeyen rakip, iptal. Ölçümde `k_bot` sayısı bu durumları gösterir.
