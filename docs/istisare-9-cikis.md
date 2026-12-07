# İstişare 9 · Çıkış yolu (30/11/2026)

> v0.99.13 üzerinden "neredeyiz, ne kaldı" istişaresi. Törehan'ın kararları aynı gün. Plan sırası aşağıda; her aşama ayrı sürüm.

## Kararlar (Törehan, 30/11)

1. **Çıkış: Play Store ve App Store.** Web kodu bir mağaza paketiyle (Capacitor) Android ve iOS uygulamasına dönüşür; gerçek ödüllü reklam bununla gelir.
2. **Dil: İngilizce + seçilebilir diller.** Oyunun ana dili İngilizce olur, Türkçe kalır, ileride başka diller eklenebilir. **İlk girişte "dilini seç" sorulur;** Ayarlar'dan değiştirilebilir.
3. **Önerilerin hepsi uygulanır:**
   - Telefon oturumu (P0): `docs/telefon-testi.md` §42–49 ve `?olcum=1` performans ölçümü. **Törehan yapar.**
   - Puan doğrulama (P0): Workers Paid (ayda 5 $) alınınca kurulur.
   - Düşünmeden basma kuralı (P1): Taş Kuyu öğretici olduğu için kalır; **Maden'den itibaren** sırayla sol-sağ basmak dikkatli oyuncudan yavaş olmalı (bugün bölümlerin çoğunda daha hızlı; ölçüm aşağıda).
   - Hesap bağlama (P1): Google ve Apple ile giriş (Apple'ın kuralı: başka bir giriş varsa "Sign in with Apple" da olmalı).
   - Sezon şeridi ve yeni içerik: şimdilik yok (ölçüm verisine bağlı).

## Ölçüm: düşünmeden basma (30/11, `KISA=1 node tools/hikaye-denge.js 1 1 83`)

| Bölge | Dikkatli oyuncu | Sırayla sol-sağ | Sıralının daha hızlı olduğu |
|---|---|---|---|
| Taş Kuyu | 26 sn | 18 sn | 18'in 15'i |
| Maden | 28 sn | 28 sn | 18'in 12'si |
| Kristal | 33 sn | 40 sn | 24'ün 14'ü |
| Kule | 37 sn | 54 sn | 23'ün 10'u |

Usta (akışlı) oyuncu her yerde çok daha hızlı (3–9 sn); beceri ödüllendiriliyor. Hedef: Maden'den itibaren sıralı basan, bölümlerin büyük çoğunluğunda dikkatli oyuncudan yavaş olsun; dikkatli ve usta oyuncu etkilenmesin.

## Yol haritası

### Faz A · Claude (şimdi)
1. **Çok dil altyapısı + İngilizce**, dört aşama:
   - ✅ A1 (v0.99.14): altyapı (`js/dil.js`), ilk girişte dil seçimi, Ayarlar'da dil, `index.html`'deki sabit metinler.
   - ✅ A2 (v0.99.16): menülerin değişken metinleri (`screens.js`), bölge, tür, nadirlik ve lig adları.
   - ✅ A3 (v0.99.17): oyun içi (`game.js`: gösterge, yüzen yazılar, tanıtım ve sonuç kartları), görevler ve başarımlar, Market eşyaları, günün kuralları.
   - ✅ A4 (v0.99.18): hikâye ve bölümler (bölüm adları, ipuçları, tebeşir yazıları, bölge hikâyeleri, bekçinin notları).
2. ~~**Düşünmeden basma kuralı** (Maden'den itibaren)~~ **Kapandı (Törehan 01/12):** yeni kural yok. Ölçüm (v0.99.25, `KISA=1 SADE=1 node tools/hikaye-denge.js 1 1 83`): spam Maden'den itibaren dikkatli oyuncuyla aşağı yukarı aynı hızda (ortanca Maden 36/34 sn, Kristal 36/36, Kule 46/39), usta oyuncu her yerde ~4 kat hızlı (8–9 sn). Sert kural yeni oyuncuyu da cezalandırır; çıkıştan sonra gerçek ölçüm verisine göre yeniden bakılır.

### Faz B · Törehan (hesaplar ve deneme)
- Telefon oturumu ve performans ölçümü.
- Cloudflare Workers Paid → Claude puan doğrulamayı kurar.
- **Google Play geliştirici hesabı** (bir kez 25 $), **Apple Developer** (yılda 99 $), **AdMob** hesabı.
- iOS derlemesi için bir **Mac** (Xcode) gerekir: Mustafa'nın Mac'i ya da bulut derleme.

### Faz C · Claude (mağaza paketi)
- ✅ Hazırlık (v0.99.26): gizlilik politikası, mağaza metinleri, veri güvenliği taslağı, ekran görüntüleri (`docs/magaza/`). Geliştirici adı Funday Morning Games, yaş 13+ (Törehan 01/12).
- **En son (Törehan 01/12):** oyun tam hazır denince Android Studio kurulur, Capacitor ile Android projesi ve deneme APK'sı; sonra iOS.
- Gerçek ödüllü reklam (AdMob; şimdiki 5 sn'lik taklit videonun yerine), iOS'ta izleme izni (ATT).
- Hesap bağlama (Google, Apple), gizlilik politikası sayfası, mağaza veri güvenliği formu, yaş derecelendirmesi.
- Mağaza görselleri: ikon, ekran görüntüleri, kısa tanıtım metni (İngilizce ve Türkçe).
- ✅ **Kurulumsuz hazırlık (v0.99.64, Fable Görev 6a, Törehan 07/12):** paket adı kesin `com.fundaymorninggames.hoook`; ilk sürüm "reklamlı sade çıkış" (uygulama + AdMob ödüllü reklam + davet bağlantıları; hesap bağlama, canlı Ranked, sunucuda cüzdan/rank, pass satın alma ilk güncellemede). Reklam katmanı (`js/reklam.js`, test kimlikleri), rıza planı (UMP, ATT, PG içerik tavanı), Capacitor 9 iskeleti ve `android/`, paket içi denetim, bağlantı yolları, reklamlı gizlilik ve veri güvenliği taslakları, hesap adımları: `docs/magaza/`. APK aşamasının listesi `docs/magaza/paket.md` §4.
- **Uygulama bağlantısı (Fable 06/12, İstişare 11 Görev 5a):** arkadaş odası daveti `…/hoook/?oda=KOD` bağlantısıyla gelir; mağaza paketinde bu bağlantının oyunu açması için Android App Links (`assetlinks.json`) ve iOS Universal Links (`apple-app-site-association`) gerekir. Meydan okuma bağlantısı (`?meydan=`) da aynı yoldan açılır.

### Faz D · Kapalı deneme ve çıkış
- Play Store iç deneme ve TestFlight → geri bildirim → çıkış.
