# Mağaza ekran görüntüleri listesi (Görev 6a, v0.99.64)

> 01/12'deki taslak görseller `gorseller/` içinde (`telefon-1-baslik` … `telefon-5-giris`, `one-cikan-1024x500`): Kapışma, arkadaş odası, aylık pass ve makaradan önceydiler. Yeni set **İngilizce ve Türkçe** ayrı çekilir (mağaza dil başına görsel kabul eder). Çekim APK aşamasında paketten (gerçek uygulama görünüşü) ya da çıkış sürümünden, test reklamı görünmeden. Sıra mağazadaki sıradır: ilk üç görsel en çok görülenler.

## Boyutlar

| Mağaza | Görsel | Boyut |
|---|---|---|
| Google Play | Telefon ekran görüntüsü | 2–8 adet; 9:16 dikey, kenar 320–3840 px (öneri **1080×1920**) |
| Google Play | Öne çıkan görsel | **1024×500** (var: `gorseller/one-cikan-1024x500.png`, yeni modlarla yenilenebilir) |
| Google Play | Simge | **512×512** (`assets/icons/icon-512.png`) |
| App Store | iPhone 6,9" | **1320×2868** (ya da 1290×2796); en az 1, en çok 10 ⚠ Apple'ın güncel boyut listesine yükleme günü bakılır |
| App Store | iPad | Yalnız iPad desteklenirse (öneri: ilk sürümde yalnız iPhone) |

## Set (8 görsel; her biri EN + TR, üstte kısa başlık)

| # | Ekran | Ne görünür | Başlık EN / TR |
|---|---|---|---|
| 1 | Oyun içi, akış anı | Çıra havada, akış sayacı, ip ve halkalar (Kristal ya da Kule) | Hook, swing, fly! / Kanca at, savrul, uç! |
| 2 | Kapışma canlı maç | İki tırmanıcı aynı kuyuda, üstte rakibin adı ve yüksekliği | Duel real players / Gerçek oyunculara karşı |
| 3 | Kapışma mod seçimi | Sıradan / Ranked, Yarış · 30 Saniye · Sudan Kaç | Three modes, one thumb / Üç mod, tek başparmak |
| 4 | Arkadaş odası | 4 harfli kod ve Davet et düğmesi | Invite a friend with a code / Kodla arkadaşını çağır |
| 5 | Makara bölümü | Makara halkası rayında, altın parça | New: the pulley / Yeni: makara |
| 6 | Aylık pass şeridi | Sezon basamakları, ödüller | A free season every month / Her ay ücretsiz sezon |
| 7 | Market / Koleksiyon | Çıra'nın şapka, atkı, iz seçenekleri | Make Ember yours / Çıra'yı giydir |
| 8 | Hikâye haritası | Bölgeler, madalyalar | 166 levels to the light / Işığa 166 bölüm |

Kurallar: başlıklar görselin üst %20'sinde, Lilita One, kalın çizgili etiket (Askıda Menü dili); gerçek oyun ekranı (mağaza kuralı: yanıltıcı görsel yok); rakip adı uydurma ama gerçek kişi adı değil (ör. "Kestane"); bildirim çubuğu temiz (saat 9:41, tam şarj); test reklamı ya da hata ayıklama yazısı görünmez.

## Ayrıca

- Tanıtım videosu (isteğe bağlı, Play: YouTube bağlantısı; App Store: 15–30 sn önizleme): ilk sürümde yok, sonra.
- Çekim yardımı: 1080×1920 için tarayıcıda 360×640 görünüm ×3 ölçek (Chrome cihaz araç çubuğu) ya da paketten `adb exec-out screencap`.
