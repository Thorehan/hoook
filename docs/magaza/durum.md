# Mağaza hazırlığı · durum dökümü (24/12/2026, oyun v0.99.169)

> Belgelerin son hâli 07/12'deki v0.99.64'e göreydi. Bu tablo o günden v0.99.169'a kadar neyin eskidiğini ve bugün nerede durduğumuzu gösterir. Sıradaki işler: [cikis-listesi.md](cikis-listesi.md). **Çerçeve kararı (24/12/2026):** Android ve iOS birlikte çıkar; hesap ve ödemeler en sonda.
> Dış şartların hepsi 24/12/2026'da resmî sayfalardan okundu; bağlantılar ilgili belgede. Sayfalar çoğunlukla özetleyen bir araçla okundu: forma girerken ekrandaki metin esas alınır.

## Belgeler

| Belge | Ne eskimişti | Bugün |
|---|---|---|
| [metinler.md](metinler.md) | Yenilikler metni yoktu, yaş anketi iki satırdı; "Ranked'te gerçek oyuncu" izlenimi veriyordu (Ranked bugün bota karşı) | Yeniden yazıldı; sınırlar `node tools/magaza-metin-say.js` ile sayılıyor |
| [veri-guvenligi.md](veri-guvenligi.md) | Tablo v0.99.142'ye göreydi, koddan denetlenmemişti | Koddan doğrulandı; `privacy.html` ile uymayan yerler §5'te |
| [ekran-goruntuleri.md](ekran-goruntuleri.md) | Eski görünüş, eski Apple boyutları | Yeni görünüşe göre plan; çekim yapılmadı |
| [paket.md](paket.md) | Yazı tipi, pano, rıza, simge ve güvenli alan satırları | Güncel; derlemesiz denetim `node tools/paket-denetle.js` |
| [baglantilar.md](baglantilar.md) | Dosya şablonu yoktu | Şablonlar `sablon/` içinde; yol, hesap yolunu izleyecek |
| [reklam.md](reklam.md) | Rıza sırası ve test sayısı eski; "Şu an reklam yok" artık uygulanmış | Güncel; 8 çağrı yeri koddan. Reklam herkese kişiselleştirilmemiş, rıza her yerde (karar ve kod 24/12) |
| [gizlilik-reklamli-taslak.md](gizlilik-reklamli-taslak.md) | Canlı metin o günden beri üç kez değişti | Başına güncelleme notu; metin çıkışta canlı sayfayla birleştirilir |
| [hesaplar.md](hesaplar.md) | 07/12 tarihli | Yeniden yazıldı: önce şirket ile kişisel başlayıp aktarma karşılaştırması |
| [giris-paket.md](giris-paket.md) | yoktu | Kod yazıldı (v0.99.189), kapalı; konsol adımları ve cihaz listesi |
| [satin-alma.md](satin-alma.md) | yoktu | Yeni: aylık pass'in mağaza, sözleşme, vergi ve form adımları |
| [kapali-deneme-magaza.md](kapali-deneme-magaza.md) | yoktu (`docs/kapali-deneme.md` web grubunu anlatır, Play şartını değil) | Yeni: 12 kişi × 14 gün |
| [cikis-listesi.md](cikis-listesi.md) | yoktu | Dört başlıkta güncel liste (25/12/2026) |
| `docs/istisare-9-cikis.md` | "Hesap bağlama yapılacak" diyor; web'de `?giris=1` arkasında hazır | Plan geçmişi olarak kalır; güncel liste cikis-listesi |

## v0.99.64'ten beri mağazayı etkileyen değişiklikler

| Değişiklik | Sürüm | Mağazaya etkisi |
|---|---|---|
| Yazı tipi gömülü | 0.99.73 | Çevrimdışı açılışta yazı bozulmaz; Google Fonts'a istek yok |
| "Şu an reklam yok" penceresi | 0.99.77 | Hazır; "yükleniyor" durumu hâlâ yok |
| Stüdyonun Cloudflare hesabı | 0.99.90 | Sunucu taşındı; hesap taşıma işi yalnız denetim olarak kaldı |
| Tırmanma Ranked, yarış ödülleri, koşu denetimi | 0.99.113–135 | Yalnız deneme anahtarıyla; yayınlanırsa formdaki süreler ve amaçlar değişir |
| Kalıcı giriş (Google) | 0.99.140–156 | `?giris=1` arkasında; ilk sürümde açık olacak, pakette ayrıca yerel giriş yazılmalı |
| `hesap-sil.html` | 0.99.142 | Play'in silme bağlantısı hazır |
| Askıda takımı, yeni simge ailesi | 0.99.148–169 | `?takim=1` arkasında; mağaza görselleri buna göre çekilecek |

## Paket açılmadan önce ana kolda gereken

1. ✅ (bu dalda) Paketin kökeni `hoook.localhost`; `js/online.js` onu tanır ([paket.md](paket.md) §5).
2. ☐ **Worker dağıtılmalı:** yeni `KOKENLER` `sunucu/wrangler.toml`'da hazır. Dağıtılmadan pakette sıralama, ölçüm, oda ve canlı maç çalışmaz.
3. Reklam yüklenirken görünür durum: `js/reklam.js` tarafı hazır, ekran tarafı [ana-kol-istekleri.md](ana-kol-istekleri.md) §1.
4. Ayarlar: "Tam ekran" gizlenmeli, "Gizlilik seçenekleri" ve "Çevrimiçi verilerimi sil" görünmeli ([ana-kol-istekleri.md](ana-kol-istekleri.md) §2).
5. Pakette görünmemesi gereken yazılar ([ana-kol-istekleri.md](ana-kol-istekleri.md) §3).
6. ✅ (bu dalda) Kaydın ikinci kopyası `@capacitor/preferences`'ta ([paket.md](paket.md) §6).
7. Adı bildirme ve gizleme, "yapay" işaretinin eksikleri, mağaza simgesi ([ana-kol-istekleri.md](ana-kol-istekleri.md) §6–8).
8. Kutunun oranları ve 3 video şartı dokunmadan önce görünür kalmalı; Google rastgele ödülde bunu istiyor ([reklam.md](reklam.md) §5).
