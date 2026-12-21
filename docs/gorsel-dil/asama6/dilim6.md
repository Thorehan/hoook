# Aşama 6 · Fener ışığı (C) · Dilim 6: Profil, Ayarlar, sezon şeridi, Bugün/Görevler (Görev 47, v0.99.121)

Dilim 1–5 kabuğu, pencereleri, haritayı, Market, Koleksiyon ve Yarışma'yı getirdi; Profil, Ayarlar, sezon şeridi (pass) ve Bugün/Görevler yarım boyalıydı (ahşap kiriş, krem tabela, ipli pano, eğik düz renkli çıkartmalar). Bu dilimde içleri C'ye geçti. Öntanımlı görünüş **değişmedi**: hepsi `?cila=1` arkasında (`css/cila.css` → "Dilim 6", her kural `html.cila` altında). Metin, yerleşim, işlev, dokunma alanı aynı; yeni metin, yeni dosya, yeni ses yok.

## 1. Yöntem

- **Her ekranda tek ışık kaynağı.** Profil: Çıra'nın panosu. Bugün/Görevler: alınacak ödül. Şerit: alınacak basamak. Ayarlar sakin, ışık yalnız açık anahtarda. Gerisi koyu mat yüzey, 1 px sıcak çizgi, 2 px taban.
- **Profil:** ip ve kiriş yok; üç sayı kartı loş, kendi tonunda (bölüm mavi, ateşböceği amber, madalya yeşil). Lig rozeti Dilim 5'in lig renklerinde. Kapışma özeti Yarışma'daki kırmızı ışıkla. Rekor duvarında her gün bir fener: yıldız arttıkça ışık artar (0 yıldız mavimsi, oynanmamış çukur), sayı ve yıldız yazar; bugün turuncu çerçevede. Hikâye sayfalarının solunda bölgenin rengi. Çıra önizlemesinin zemini yalnız anahtar açıkken koyu (`screens.js` → `prBaslat`).
- **Ayarlar:** kart içinde kart kalktı: grup başlığı düz amber yazı, satırlar kart. İkincil düğmeler loş, ad kutusu çukur, devre dışı düğme kapalı yüzey.
- **Bugün/Görevler:** gidilecek satır sıcak kenarlı, biten çukur ve yeşil tikli, kilitli kapalı yüzey (gri filtre yok). Görev: bekleyen loş, **tamam ışıkta**, alınmış çukur. "Al" C ana düğme, video düğmesi ikincil ve mavi kenarlı. Başarımlarda kademe rengi rozette, kenarda ve çubukta; ayrıca nokta sayısıyla.
- **Sezon şeridi:** başlık serin mavi (sezonun rengi), ücretsiz sütun sıcak, ücretli sütun mor. Geçilen basamak dolu, sıradaki hâleli; alınacak kart ışıkta ve "AL" etiketli, alınan çukur ve tikli, gelecek loş (yalnız ikon söner, yazı okunur kalır).
- **Oyun istatistikleri** (Ayarlar'dan açılır) ve **basamak anı kartı** (ana ekranda üstten gelen kart): aynı dil. Kart ipsiz; salınım yerine belirir ve 14 px kayar.
- Kurallar: `:hover` yalnız `@media (hover: hover)` içinde; hareket azaltmada geçiş ve basış kayması yok; büyüme/zoom yok; bulanıklık yalnız ışıkta; listelerde filtre yok.

## 2. Kapsam dışı

HUD, oyun mantığı, ekonomi, pass kuralları, `sunucu/`. `?yaris=2` ödül sayfası (`.yo-*`) kendi denemesinde. Açılış, dil seçimi, giriş, tanıtım ve pilot bildirimleri Dilim 7.

## 3. Denetim (anahtar açık)

Başsız Chrome, geçici profil, yerel sunucu, `?online=yerel&olcum_gonder=0&canli=0`, dış adresler engelli; saat 21/12/2026 ve (Ocak şeridi için) 12/01/2027.

**15 sahne:** Profil boş, dolu, defterler açık; Ayarlar, Ayarlar açık (nasıl oynanır, devre dışı düğme); istatistik; Bugün boş, ödül hazır, hepsi alındı, kilitli satırlar; şerit başta, ortada, tamam, Ocak (30 basamak, iki sütun); basamak anı.

| Çekim | Boylar | 44 px altı | Kesik/taşan | JS hatası |
|---|---|---|---|---|
| TR | 360×640, 390×844, 412×915, yatay 844×390 | 0 | 0 | 0 |
| EN | 360×640, 412×915 | 0 | 0 | 0 |
| Büyük yazı TR / EN | 360×640, 390×844 / 360×640 | 0 | 0 | 0 |
| Hareket azaltma | 390×844 | 0 | 0 | 0 |

Kilitli satırlar sahnede sınıf verilerek gösterildi (gerçek kilitte Bugün ekranı açılmaz). Odak halkası: dört ekranda Tab ile gelen bütün öğelerde görünür.

## 4. Piksel kanıtı (anahtar kapalı)

Eski v0.99.120 (`git archive`) ile yeni, `?cila=0`, sabit saat ve tohum, animasyonlar ve tuvaller kapalı: 15 sahne × 2 boy = **30/30 ekranda fark 0**. Üç ekran ilk çekimde farklıydı; ikinci çekimde birebir aynı çıktı (çekim zamanlaması). Kodda anahtardan bağımsız değişiklik yok: `cila.css` yalnız anahtar açıkken yüklenir, `screens.js`'teki tek satır `CILA` koşullu. Bilinçli istisna sayısı üçte kaldı.

## 5. Kontrast (AA)

Ekrandan ölçüldü: her yazının arkasındaki gerçek pikseller (yazı gizlenerek) ve yazının rengi; en kötü %3'lük dilim. Bütün sahne ve boylarda **4,5 altı yazı yok**. İlk ölçümde şerit çubuğunun yazısı 4,18 idi, dolgu koyulaştırıldı. "AL" etiketinin alt kenarı sonraki kartın arkasında kalıyordu, öne alındı.

## 6. Kare süresi

390×844, 2 sn boyunca aşağı ve yukarı kaydırma, ortanca / p95 (ms), 34 ms üstü kare. Tek ölçüm.

| Ekran | CPU | kapalı | açık |
|---|---|---|---|
| Profil | 1× / 6× | 8,3 / 8,6 / 0 · 8,4 / 16,9 / 2 | 8,3 / 8,4 / 0 · 8,3 / 8,4 / 0 |
| Ayarlar | 1× / 6× | 8,3 / 8,5 / 0 · 8,3 / 8,5 / 0 | 8,3 / 8,4 / 0 · 8,3 / 8,5 / 0 |
| Görevler | 1× / 6× | 8,3 / 8,5 / 0 · 8,3 / 16,6 / 0 | 8,3 / 8,4 / 0 · 8,3 / 8,4 / 1 |
| Şerit | 1× / 6× | 8,3 / 8,5 / 0 · 8,4 / 16,7 / 0 | 8,3 / 8,4 / 0 · 8,3 / 8,4 / 0 |

## 7. Testler

34 betik çıkış 0 (harita, hover ve bütün birim testleri dahil); nisan, oyuncu, spam, bot ve oda-test çıktıları v0.99.120 ile bayt bayt aynı. `kontrol.js` tamam.

Duman denemesi (gerçek Chrome, konsol 0 hata, dış istek yok): **kapalı geçti** (açılış, harita, bölüm 13 başlat–bitir–sıradaki, Yarışma, Market, Koleksiyon, Profil), **açık geçti** (aynıları + Bugün, sezon şeridi, Ayarlar, istatistik).

## 8. Görüntüler

Çalışma klasöründe (depoya girmez), `g47d6\`: `_tr390.jpg`, `_en412.jpg`, `_buyuk360.jpg` (15 sahne), `_yatay844.jpg`, `_once-sonra.jpg` (kapalı ve açık), `cik\pass-an-tr-390.png` (basamak anı).

## 9. Açık noktalar

- **Kapalı görünüşte eski kusur (dokunulmadı):** Bugün'de günlük giriş alındıktan sonra tik dairesi elips gibi esniyor. Açık hâlde düzeltildi; kapalı hâl v0.99.124'te düzeltildi (dördüncü bilinçli istisna).
- Telefonda denenmedi (parlaklık ve rekor duvarındaki 1–2 yıldız farkı telefonda bakılmalı).
