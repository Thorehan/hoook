# Ekran görüntüleri ve mağaza görselleri · plan

> 24/12/2026. **Henüz çekilmedi.** Yeni görünüş ("Askıda takımı") herkese açılınca çıkış sürümünden çekilir. Bugün aynı görünüş `?takim=1` ile bakılabilir.
> Kaynaklar (24/12/2026): [Play görsel şartları](https://support.google.com/googleplay/android-developer/answer/9866151) · [App Store ekran boyutları](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/)

## 1 · Şartlar ve dosyalar

| Görsel | Şart | Bugün |
|---|---|---|
| Play simgesi | 512×512, 32 bit PNG, en çok 1024 KB | `gorseller/simge-play-512.png`: tam kare, köşeyi Play yuvarlar. Alfa kanalı yok (24 bit); yüklemede istenirse `tools/magaza-simge.py` alfalı yazar ⚑ |
| Play öne çıkan görsel (zorunlu) | 1024×500, JPEG ya da 24 bit PNG, alfasız | `gorseller/one-cikan-1024x500.png`: boyutu uygun, **görünüşü eski**, yeniden çizilecek |
| Play telefon görüntüsü | 2–8 adet, en çok 8 MB, uzun kenar kısanın en çok 2,3 katı | Eski görünüşten 5 taslak; kullanılmaz |
| Play önerilere girme | En az 3 oyun içi görüntü, dikeyde 9:16, en az 1080×1920 | Plan bunu karşılıyor |
| Play tablet | Zorunlu listesinde yok; konursa en az 4 | İlk sürümde yok |
| App Store simgesi | 1024×1024 | `gorseller/simge-appstore-1024.png`, saydamsız. Yeni katmanlı simge biçimi Mac'te bakılır ⚑ |
| App Store iPhone | Orta boy (1179×2556 ya da 1206×2622) + büyük boy (1320×2868, 1290×2796 ya da 1260×2736); boy başına 1–10; alfasız | Yok |
| App Store iPad 13" | 2064×2752 ya da 2048×2732; **uygulama iPad'i destekliyorsa zorunlu** | İlk sürüm yalnız iPhone (karar, 24/12/2026); gerekmez |

- Play için **1080×1920**, App Store için **1320×2868** ve **1206×2622** çekilir. Bir görüntü iki mağazaya yetmez: iPhone oranı (2,17) Play'in 2,3 sınırına sığar ama öneri şartı 9:16'dır.
- Nisan 2027'den sonra iOS 27.1 SDK ile çıkan uygulamada iPhone Duo görüntüsü de istenecek.
- Yazı görselin en çok **%20'si**. "Best", "#1", "Free", "New", "şimdi indir" ve mağaza rozeti yasak ya da sakıncalı; eski plandaki "New: the pulley" başlığı bu yüzden değişti.

## 2 · Sıra ve başlıklar

İlk üçü arama sonucunda görünür ve üçü de oyun içidir. Her görüntü EN ve TR ayrı çekilir.

| # | Ekran | Görünen an | EN | TR |
|---|---|---|---|---|
| 1 | Hikâye koşusu, Kristal | Çıra havada, ip gergin, akış x5 | Hook, swing, fly! | Kancanı at, savrul, uç! |
| 2 | Sıradan maç, Yarış | İki tırmanıcı aynı karede, ikisi de halkaya yakın | Race to the top | Tepeye ilk sen var |
| 3 | Makara bölümü | Altın parçada bırakış, uçuş başlıyor | Ride the pulley | Makaraya bin |
| 4 | Günlük Kuyu koşusu | Su altta, yüksek puan | A new well every day | Her gün yeni bir kuyu |
| 5 | Hikâye haritası | Geçilmiş ve sıradaki bölümler | 166 levels to the light | Işığa 166 bölüm |
| 6 | Arkadaş odası | 4 harfli kod | Invite a friend | Arkadaşını çağır |
| 7 | Sezon şeridi | Alınmış ve sıradaki ödüller | A season every month | Her ay yeni sezon |
| 8 | Koleksiyon | Giydirilmiş Çıra | Make Ember yours | Çıra'yı giydir |

**7. karedeki sezon:** çıkış ayının sezonu çekilir. Şubat 2027 Demirhane (The Forge), Mart 2027 Kristal Bahçe (Crystal Garden). Kare başlığında sezon adı yazmaz, her ay eskimesin. Ücretli şerit görünüyorsa ücretli olduğu okunmalı.

Koşu ekranları 1–4 `?takim=1`den etkilenmez; 5–8 yeni görünüşün açılmasını bekler. Kostüm sonda: sayfa çocuklara yönelik görünmesin ([metinler.md](metinler.md) §6).

## 3 · Çekim kuralları

- Temiz kayıtla, çıkış sürümünde. Hata ayıklama yazısı, "Deneme", "Mağaza sürümünde", test reklamı ve gerçek oyuncu adı görünmez. Rakip adı uydurma: "Kestane" / "Maple".
- Canlı maç ve oda görüntüsünde sıralamaya puan gitmesin: yerelde `?online=yerel`.
- Play: 360×640 görünüm × 3. App Store: 440×956 × 3 ve 402×874 × 3. Güvenli alan boşlukları gerçek cihazdan denetlenir.
- Öne çıkan görsel: ortada Çıra ve ip, üstte Hoook! yazısı; kenarlardan pay bırakılır, metin yok.
- Simge bugünkü çizimden üretildi. **Karar (24/12/2026):** çekimden önce yeni aileye ("C · Kuyudan") uyan bir simge çizilir; taslak tarifleri ve kurallar [ana-kol-istekleri.md](ana-kol-istekleri.md) §8. Değişince yalnız `tools/simge.py` çizimi değişir, ötekiler `python tools/magaza-simge.py` ile yeniden çıkar.
- Tanıtım videosu isteğe bağlı; Play'de bazı oyun vitrinleri video istiyor. İlk sürümde yok.
