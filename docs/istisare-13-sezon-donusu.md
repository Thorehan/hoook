# İstişare 13 · Sezon dönüşü denetimi (1 Ocak 2027)

> 24/12/2026, dal `aylik-pass`, taban v0.99.169. Test `node tools/pass-test.js`; ekran denemesi gerçek oyunda, sahte saatle (31/12 23:58 → 00:01 ve 1 Şubat).

**Sonuç: Aralık → Ocak dönüşü çalışıyor, ödül kaybı ya da çift ödeme yok. 1 Ocak'ı durduran kusur bulunmadı.** Aşağıdaki kusurların en acili rank'in geri dönmesi (K1); Şubat yazıları (K2) 1 Şubat'a dek alınmalı.

## Doğrulananlar

| Konu | Sonuç | Nasıl |
|---|---|---|
| Türkiye'de ay sınırı | Pass, bot rankı ve gün aynı saniyede döner | test (oyunun kendi işlevleri) |
| PP ve basamak | Sıfırlanır; gece yarısını aşan koşunun PP'si yeni aya yazılır | test |
| Alınmamış ödüller | Kaybolmaz: sezon kartında yazar, kart kapanınca verilir. Kart açıkken oyun kapanırsa bekler | test (her basamak × üç alınma durumu) + ekran |
| Tek kart (pass + rank) | 500 → 705 ateşböceği, 40 → 105 altın (15 pass + 50 rank), 1 kutu; ikisi de bir kez | ekran, `istisare-13/sezon-donusu/ocak-kart-tr.jpg` |
| Kazanılan ve kuşanılan görünümler | Aynı kalır | test |
| Saat bir ay geri | Pass geri gitmez | test |
| Çevrimdışı açılış | Pass ağ kullanmaz; ağ kapalıyken geçiş tamam | ekran (dış ağ kapalı) |
| İki cihaz | Kayıt bütün olarak seçilir, birleştirilmez: çift ödül yok. Aynı kayıttan Ocak'a geçen iki cihazın imzası aynı, soru çıkmaz | test (`hesap.js` imzası) + kod |
| Ocak içeriği | 6 görünüm + sade rozet: katalog, basamak, çizim ve İngilizcesi tam | test |
| Ölçüm | Sunucu `pass_basamak` ve `pass_odul`u tanır; gün anahtarı ayları ayırır | test + kod |

## Kusurlar

> v0.99.171: K1, K2, K3, K4 ve K7 düzeltildi. Açık: K5, K6, K8, K9.

| No | Ağırlık | Kusur | Yer |
|---|---|---|---|
| K1 | **Yüksek etki, seyrek** | Rank sezonu geri de döner (`r.ay !== ay`). 1 Ocak'tan sonra batıya uçan ya da saati geri giden oyuncunun kademesi önce Aralık'a dönerken, sonra Ocak'a dönerken yeniden düşer; saatle oynayan aynı sezon altınını tekrar alabilir | `js/rank.js` → `duzelt` |
| K2 | **Orta, 1 Şubat'ta herkes görür** | İçeriği yazılmamış ay: "Sezon sezonu başladı" / "Season season has started"; kilit kartında "0 görünüm" | ad: `js/pass.js` (**yama 1**); 0 görünüm: `screens.js` → `passKilitAc` |
| K3 | Orta, kendi yaptığıyla | Saatini aylarca ileri alıp düzelten oyuncunun pass'i o aya dek ileride kilitli kalır | `js/pass.js` (**yama 2**) |
| K4 | Orta, yurt dışı | Ay yerel saatle, gün ve canlı Ranked Türkiye saatiyle döner. New York'ta 31/12 16:00–24:00 arası gün Ocak, pass Aralık | `game.js` → `passAy`, `rankKayit`, iki `kalanGun` |
| K5 | Düşük | Şerit gece yarısı açık kalırsa "AL" durur, dokununca ödül verilmez, uyarı yeni aya göre yazar. Ödül kaybolmaz | `screens.js` → `passIc` tıklaması |
| K6 | Düşük | Telefon ana ekranda uyuyup ertesi ay açılırsa kart, ana ekrana yeniden gelinceye dek çıkmaz (günlük giriş de öyle) | `screens.js` / `game.js` görünürlük olayı |
| K7 | Düşük, Ocak → Şubat | İki kutu birden verilirse yalnız ilki gösterilir; ikincinin eşyası sessizce dolaba girer | `screens.js` → `passOdulGoster` |
| K8 | Düşük | Sezon sonunda verilen ödüller ölçülmüyor; rapor ayları ayırmadan toplar | `game.js` → `passSonAl`, `tools/olcum-rapor.js` |
| K9 | Düşük, deneme | `?ay=` canlıda da çalışır ve kaydı kalıcı değiştirir. `?ay=2027-01` ile denenmiş telefonda 1 Ocak'ta pass'in Aralık kartı çıkmaz | `game.js` → `PASS_AY` |

## Ana kola istekler

1. **K1** `js/rank.js`: `else if (r.ay !== ay) sezonGec(r, ay)` → `else if (ay > r.ay) sezonGec(r, ay)`. **1 Ocak'tan önce.** Sunucu bu yolu kullanmıyor (`duzelt(r)` aysız).
2. **K2** `passKilitAc`: `gor.length === 0` ise görünüm sayısı yerine "Görünümler yakında" (EN "Looks coming soon").
3. **K4** `passAy` → `todayKey().slice(0, 7)`; `rankKayit` aynı anahtar; `kalanGun`'e Türkiye tarihi. K1'den sonra alınmalı.
4. **K5, K6** Sayfa açılınca ve öne gelince ay ya da gün değişmişse: şeritteyse `renderPass()`, ana ekrandaysa `home()`.
5. **K7** Kutuları sırayla göster (`SIRA.pencere` her kutu için).
6. **K8** `passSonAl` içinde alınan her ödül için olay; Worker dağıtımı istemesin diye `pass_odul`, bölüm = 100 + basamak.
7. **K9** `?ay=` varken `persist()` pass'i yazmasın ya da anahtar yalnız localhost'ta çalışsın.
8. Şerit başlığındaki kar tanesi (`KAR_SVG`) her ay kar kalır; sezonun simgesi olmalı.
9. Yarış sezon kostümü (`js/odul.js` → `SEZONLAR`, `?yaris=2`) Ocak'ta bitiyor; Şubat için ayrı çizim gerekir.
