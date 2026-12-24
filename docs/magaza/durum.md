# Mağaza hazırlığı · durum dökümü (24/12/2026, oyun v0.99.169)

> Belgelerin son hâli 07/12'deki v0.99.64'e göreydi. Bu tablo o günden v0.99.169'a kadar neyin eskidiğini ve bugün nerede durduğumuzu gösterir. Sıradaki işler: [cikis-listesi.md](cikis-listesi.md).
> Dış şartların hepsi 24/12/2026'da resmî sayfalardan okundu; bağlantılar ilgili belgede. Sayfalar çoğunlukla özetleyen bir araçla okundu: forma girerken ekrandaki metin esas alınır.

## Belgeler

| Belge | Ne eskimişti | Bugün |
|---|---|---|
| [metinler.md](metinler.md) | Yenilikler metni yoktu, yaş anketi iki satırdı; "Ranked'te gerçek oyuncu" izlenimi veriyordu (Ranked bugün bota karşı) | Yeniden yazıldı; sınırlar `node tools/magaza-metin-say.js` ile sayılıyor |
| [veri-guvenligi.md](veri-guvenligi.md) | Tablo v0.99.142'ye göreydi, koddan denetlenmemişti | Koddan doğrulandı; `privacy.html` ile uymayan yerler §5'te |
| [ekran-goruntuleri.md](ekran-goruntuleri.md) | Eski görünüş, eski Apple boyutları | Yeni görünüşe göre plan; çekim yapılmadı |
| [paket.md](paket.md) | Yazı tipi, pano, rıza, simge ve güvenli alan satırları | Güncel; derlemesiz denetim `node tools/paket-denetle.js` |
| [baglantilar.md](baglantilar.md) | Dosya şablonu yoktu | Şablonlar `sablon/` içinde; yol kararı bekliyor |
| [reklam.md](reklam.md) | Rıza sırası ve test sayısı eski; "Şu an reklam yok" artık uygulanmış | Güncel; 8 çağrı yeri koddan |
| [gizlilik-reklamli-taslak.md](gizlilik-reklamli-taslak.md) | Canlı metin o günden beri üç kez değişti | Başına güncelleme notu; metin çıkışta canlı sayfayla birleştirilir |
| [hesaplar.md](hesaplar.md) | 07/12 tarihli | Değişen şartlar başında |
| [giris-paket.md](giris-paket.md) | yoktu | Yeni: pakette Google ve Apple ile giriş |
| [kapali-deneme-magaza.md](kapali-deneme-magaza.md) | yoktu (`docs/kapali-deneme.md` web grubunu anlatır, Play şartını değil) | Yeni: 12 kişi × 14 gün |
| [cikis-listesi.md](cikis-listesi.md) | yoktu | Yeni: tek sayfalık liste |
| `docs/istisare-9-cikis.md` | "Hesap bağlama yapılacak" diyor; web'de `?giris=1` arkasında hazır | Plan geçmişi olarak kalır; güncel liste cikis-listesi |

## v0.99.64'ten beri mağazayı etkileyen değişiklikler

| Değişiklik | Sürüm | Mağazaya etkisi |
|---|---|---|
| Yazı tipi gömülü | 0.99.73 | Çevrimdışı açılışta yazı bozulmaz; Google Fonts'a istek yok |
| "Şu an reklam yok" penceresi | 0.99.77 | Hazır; "yükleniyor" durumu hâlâ yok |
| Stüdyonun Cloudflare hesabı | 0.99.90 | Sunucu taşındı; hesap taşıma işi yalnız denetim olarak kaldı |
| Tırmanma Ranked, yarış ödülleri, koşu denetimi | 0.99.113–135 | Yalnız deneme anahtarıyla; yayınlanırsa formdaki süreler ve amaçlar değişir |
| Kalıcı giriş (Google) | 0.99.140–156 | `?giris=1` arkasında; pakette ayrıca yerel giriş yazılmalı |
| `hesap-sil.html` | 0.99.142 | Play'in silme bağlantısı hazır |
| Askıda takımı, yeni simge ailesi | 0.99.148–169 | `?takim=1` arkasında; mağaza görselleri buna göre çekilecek |

## Paket açılmadan önce ana kolda gereken

1. **Kritik:** `js/online.js` → `yerelKilit()` paketin adresini (`localhost`) geliştirme bilgisayarı sayıyor. Bu düzelmeden pakette sıralama, ölçüm, oda ve canlı maç çalışmaz.
2. `sunucu/wrangler.toml` → `KOKENLER`: `https://localhost` ve `capacitor://localhost` eklenip Worker dağıtılmalı.
3. Reklam yüklenirken görünür durum ve ikinci dokunuşun kilitlenmesi ([reklam.md](reklam.md) §4).
4. Ayarlar: "Tam ekran" pakette gizlenmeli, "Gizlilik seçenekleri" gerektiğinde görünmeli, "Çevrimiçi verilerimi sil" giriş kapalıyken de açık olmalı.
5. Pakette görünmemesi gereken yazılar: "Mağaza sürümünde" (`index.html:630`), "Deneme sürümünde reklam yok" (`index.html:516`), "Bu tarayıcıda…" (`js/screens.js:3816`), "tarayıcı verisi silinince" (`index.html:431`).
6. **Oyun kaydının yedeği:** kayıt yalnız `localStorage`'da; telefonda yer azalınca silinebilir. Pakette `@capacitor/preferences`'a da yazılmalı ([paket.md](paket.md) §2).
7. Kutunun oranları ve 3 video şartı dokunmadan önce görünür kalmalı; Google rastgele ödülde bunu istiyor ([reklam.md](reklam.md) §5).
