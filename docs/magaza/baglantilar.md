# Uygulama bağlantıları (?oda=, ?meydan=) · çözüm yolları (Görev 6a, v0.99.64)

> **Karar (Törehan, 24/12/2026):** yol, hesap yolunu izler: Yol A'da kendi alan adımız (B), Yol B'de kök depo + `hoook://` (A + C). Hesap yolu daha seçilmedi; uygulama yok. Arkadaş odası daveti `https://thorehan.github.io/hoook/?oda=KOD`, meydan okuma `…/hoook/?meydan=…`. Uygulama yüklüyse bu bağlantının tarayıcı yerine oyunu açması isteniyor. Paket tarafı hazır (`js/paket.js` bağlantıyı yakalar, sorguyla oyunu açar); eksik olan, işletim sisteminin bağlantıyı uygulamaya vermesi.

> **24/12/2026:** şablonlar [sablon/](sablon/OKU.md) içinde. Yeni bir gerekçe daha var: AdMob, `app-ads.txt` dosyasını da alanın kökünde arıyor ([reklam.md](reklam.md) §6). Kök depo (A) ya da alan adı (B) olmadan reklam geliri kısıtlı kalır; **D artık önerilmez.**

## Sorun

- **Android App Links** `https://ALAN/.well-known/assetlinks.json` dosyasını, **iOS Universal Links** `https://ALAN/.well-known/apple-app-site-association` dosyasını ister. İkisi de alan adının **kökünde** olmalı; alt yol (`/hoook/.well-known/`) sayılmaz ([Android App Links doğrulama](https://developer.android.com/training/app-links/verify-android-applinks)).
- Oyun `thorehan.github.io/hoook/` altında bir **proje sitesi**. `thorehan.github.io` alanının kökü ayrı bir depoya (`Thorehan/thorehan.github.io`, kullanıcı sitesi) aittir; bu depo bugün yok.
- Dosyalar HTTPS'ten, yönlendirmesiz, JSON olarak sunulmalı. GitHub Pages'te Jekyll nokta ile başlayan klasörleri atlar; kökte `.nojekyll` gerekir ([GitHub blog](https://github.blog/news-insights/the-library/bypassing-jekyll-on-github-pages/)). ⚠ Pages'in `apple-app-site-association` (uzantısız) dosyasını doğru içerik türüyle verdiği doğrulanmadı; iOS 14+ dosyayı Apple'ın CDN'i üzerinden alır ve içerik türüne daha az takılır, yine de denenmeli.
- Android 15+ doğrulamayı aralıklarla yeniler; dosya değişikliğinin yayılması 7 güne kadar sürebilir.
- `assetlinks.json` uygulamanın imza parmak izini (SHA-256) ister: Play App Signing anahtarınınki (Play Console'dan) + yükleme anahtarınınki. Bu APK aşamasında belli olur.

## Yollar

Kur: 1 $ ≈ 51 TL (07/12/2026 civarı; ödeme anında değişir).

### A · Kullanıcı sitesi deposu `Thorehan/thorehan.github.io` (ücretsiz)
Yeni bir depo açılır; içine yalnız `.nojekyll`, `.well-known/assetlinks.json` ve `.well-known/apple-app-site-association` konur. Oyun yine `thorehan.github.io/hoook/`'ta kalır, bağlantılar değişmez.
- ➕ Ücretsiz; bugünkü bütün davet ve meydan okuma bağlantıları (eski paylaşılmışlar dahil) uygulamayı açar; oyun adresi, gizlilik adresi ve Worker kökeni değişmez.
- ➕ Kurulum küçük: bir depo, üç dosya; Claude hazırlar, Törehan GitHub'da depoyu açar.
- ➖ Kök alanın sahibi kişisel GitHub hesabı; o kökte başka bir site yayınlanırsa (`thorehan.github.io/`) aynı depodan yönetilmeli.
- ➖ Alan `github.io` alt alanı: marka adresi değil; GitHub hesabı adı değişirse bütün bağlantılar kırılır.
- ➖ `apple-app-site-association`'ın Pages'ten doğru sunulması denenmeli (yukarıdaki ⚠).

### B · Özel alan adı (ör. `hoook.games`, `playhoook.com`) (yılda ~10–15 $)
Alan alınır, GitHub Pages'e bağlanır (oyun `https://ALAN/`'da), `.well-known` dosyaları kökte.
- ➕ Marka adresi; mağaza sayfası, gizlilik politikası ve paylaşım bağlantısı aynı adreste; GitHub'dan bağımsız (gerekirse başka barındırmaya taşınır).
- ➕ App Links ve Universal Links tam ve temiz.
- ➖ Para: `.com` yılda yaklaşık **10,5 $ (~535 TL)** Cloudflare Registrar'da (maliyetine), Porkbun ~11 $ (~565 TL); `.games` gibi uzantılar daha pahalı (çoğu 20–40 $/yıl, ~1.000–2.000 TL; alırken bakılmalı). Her yıl yenilenir; unutulursa adres başkasına geçebilir. ⚠ Fiyatlar kaynaklara göre değişiyor, 2026 kayıt ücreti artışından önceki rakamlar olabilir; satın alırken canlı fiyat.
- ➖ Adres değişimi: oyun adresi, gizlilik adresi, Worker `KOKENLER`, servis çalışanı ve eski paylaşılmış bağlantılar (eski `thorehan.github.io/hoook/` bağlantıları yalnız tarayıcıda açılır, uygulamayı açmaz). Kayıtlı web oyuncularının yerel kaydı yeni adrese taşınmaz (yedek kodu gerekir).
- ➖ Ücretli: Törehan'ın kararı ve ödemesi (Claude almaz).

### C · Özel şema yedeği (`hoook://?oda=KOD`) (ücretsiz)
Uygulamaya kendi şeması tanımlanır (Android niyet süzgeci, iOS `CFBundleURLTypes`).
- ➕ Ücretsiz, hemen, alan adı gerektirmez; `paket.js` zaten karşılıyor.
- ➖ Paylaşılan bağlantı mesajlaşma uygulamalarında çoğu zaman tıklanabilir görünmez; uygulama yüklü değilse hiçbir şey açılmaz (mağazaya yönlendirmez). Bu yüzden **tek başına yetmez**; ancak A ya da B'nin yanında yedek ya da https sayfasından yönlendirme ("Uygulamada aç" düğmesi) olarak.
- ➖ Başka bir uygulama aynı şemayı alabilir (doğrulama yok).

### D · Hiçbir şey yapmamak (bugünkü durum)
Bağlantı tarayıcıda web oyununu açar; oyuncu odaya web'den girer. Uygulamadaki oyuncu ile web'deki oyuncu aynı odada oynayabilir (sunucu aynı, köken eklenince).
- ➕ İş yok. ➖ Uygulaması olan oyuncu web'e düşer; ilerlemesi ve görünüşü uygulamadaki değil (web kaydı ayrı).

## Öneri

**A + C:** şimdilik ücretsiz kullanıcı sitesi deposu (bağlantılar değişmez), yanında `hoook://` yedeği. Marka adresi istenirse B sonradan eklenebilir; o zaman eski `github.io` bağlantıları da A sayesinde uygulamayı açmaya devam eder. Kesin karar Törehan'da.

## Karar sonrası işler (APK aşaması)

- A: `Thorehan/thorehan.github.io` deposu (Törehan açar), `.nojekyll`, `assetlinks.json` (paket adı `com.fundaymorninggames.hoook` + SHA-256 parmak izleri), `apple-app-site-association` (Apple Team ID + paket kimliği, yollar `/hoook/*`). Android manifest'e `autoVerify` niyet süzgeci (`sablon/niyet-suzgeci.xml`): yalnız `/hoook/`; böylece gizlilik ve silme sayfaları tarayıcıda açılır.
- C: manifest'e `hoook` şeması, iOS `CFBundleURLTypes`.
- Doğrulama: `adb shell pm get-app-links com.fundaymorninggames.hoook`, iOS'ta Notlar'a yapıştırılan bağlantı.
