# Görsel dil uygulama planı · E düzeni + D disiplini

Görev 16 · 08/12/2026. Dayanak: `docs/gorsel-dil/sistem.md` (kurallar), `docs/gorsel-dil/tur3/pano3.html` (canlı taslak).
Bu plan taslak; her aşama ayrı görev oturumunda, CLAUDE.md §4 arayüz ilkesiyle (önce yaklaşım, sonra uygulama) yürür.

## Ortak kurallar (her aşamada)

- **Geri dönüş:** aşamaya başlamadan önce `geri-donus-v0.99.NN` etiketi (bugünkü gelenek). Etiketler silinmez.
- **Karşılaştırma parametresi:** `?eski=1` eski görünüşü açar. Uygulama: `js/gorunum.js` içinde `GORUNUM_V3` bayrağı (öntanımlı açık); `?eski=1` bayrağı kapatır, `body` eski sınıfı alır, eski ikon ve CSS yolları çalışır. Bayrak son aşama oturduktan iki sürüm sonra kaldırılır. Aşama bazında ayrıca `?eski=ana`, `?eski=market` gibi tek ekran karşılaştırması.
- **Denetim:** `node tools/kontrol.js`; 360×640, 375×667, 390×844, 430×932'de TR ve EN görüntü; 44 px ve taşma denetimi (pano3'teki betiğin oyun sürümü `tools/arayuz-denetim.js` olarak eklenir); hareket azaltma; Android geri tuşu.
- **Oynanış kodu değişmez:** `engine.js`, `gen.js`, nişan ve denge araçları bu planın dışında. Geçiş yalnız görüntü katmanıdır.
- **Metin:** yeni metin `T('…')` ile, İngilizce sözlüğe de eklenir.

## Aşamalar

| Aşama | Kapsam | Oturum | Bitti sayılır |
|---|---|---|---|
| **1 · Temel** (v0.99.73'te yapıldı, `sistem.md` §12) | Belirteçler (`css/arayuz.css` başına değişkenler); yazı tipleri yerele (`fonts/`, Baloo 2 + Figtree, OFL), Lilita One kalkar (logo hariç); `js/ikon.js` yeni aile: 12 çekirdek + kilit, video, saat, hediye; 24/32/48 kademeleri ve 24'te sığdırma; ateşböceği ve altın tek ikon; birincil düğme 4 durum, panel kartı, rozet (sayı, nokta, kilit, etiket) | **2–3** | Bütün ekranlarda yeni yazı tipi ve ikonlar; `?eski=1` eskiyi gösterir; ağda Google Fonts isteği yok |
| **2 · Ana ekran + OYNA geçişi** (v0.99.74'te yapıldı, `sistem.md` §13; telefon ölçümü bekliyor, `telefon-testi.md` §93) | Ana ekran E+D (Çıra %22, yan madalyonlar, pass şeridi, hep etiketli sekme çubuğu, sığma kuralı, üç durum); arka planda sıradaki bölümün bulanık sahnesi; OYNA geçişi B (el değiştirme yolu, `gecisBilgi`, `gecisGizle`, perde ve kamera süzülmesi geçişte kapalı); ikinci dokunuşla atlama; hareket azaltmada anlık; ters geçiş; Günlük/Haftalık uyarlaması | **3** + 1 telefon ölçümü | Geçiş 0,9 sn, eski Android'de kare süresi ölçüldü (`?olcum=1`); yavaşsa otomatik atlama çalışıyor |
| **3 · Market ve Koleksiyon** | Ürün kartları panel dilinde; `TUR_IK` rozetleri E 24; Koleksiyon önizlemesinde Çıra r 60–90 ve takıların yeniden çizimi (atkı, kask, silindir, taç, gözlük, bıyık, maske, kayak); kutu ekranı | **2–3** | Koleksiyon önizlemesinde kaba görünen takı yok; Market dört boyda sığıyor |
| **4 · Oyun içi** (v0.99.82–84'te yapıldı, küçük düzeltmeler v0.99.85; `asama4/yaklasim.md`, `sistem.md` §15) | HUD (D çizgisi, 16 px mini glifler), madalya üçlüsü, sonuç kartı, tanıtım kartı ve 25 INTRO çizimi E kuralında, `og-*` öğretici işaretleri, sönme kartı, duraklatma | **3** | Oyun içinde iki ayrı ikon dili kalmadı; tırmanırken büyük yazı yok kuralı korunuyor |
| **5 · Yarışma, Profil, Pass, Kapışma, Harita** (yaklaşım ve taslak: `asama5/yaklasim.md`, `asama5/pano6.html`, Görev 23 B; 7 karar sorusu, karar bekliyor) | Günlük/Haftalık ekranı ve lig; Profil ve rekor duvarı; Pass ekranı; Kapışma perdesi (VS) ve OYNA'dan perdeye geçiş; harita işaretleri `HR_IK`; kalan satır içi SVG'ler `ikon.js`'e | **3–4** | Satır içi SVG ve CSS çizimli ikon kalmadı; rank rozetleri yalnız kontur rengiyle uyumlandı |

**Toplam: 13–16 görev oturumu** + Aşama 2'de bir telefon ölçüm oturumu.

Sıra gerekçesi: Aşama 1 olmadan sonraki ekranlar iki dil arasında kalır. Ana ekran ve geçiş en görünür değişiklik ve Törehan'ın asıl isteği, bu yüzden ikinci sırada. Market ve Koleksiyon kozmetik gelirine bağlı. Oyun içi en riskli (oynanışa yakın), dördüncü.

## Aşama 2 ayrıntısı (OYNA geçişi, teknik)

1. `game.js`: `startLevel(n, o)` → `o.gecis` ise `perde = 0`, kamera `camTarget()`'ten `D` kadar aşağıda başlar ve `gecisKamera(t)` ile kayar; `gecisGizle` açıkken `drawRope` ve `drawHero` çizmez. `gecisBilgi()` → `{ cira: {x, y, r}, cengel: {x, y}, K, ofset }` ekran pikselinde (tuvalin `top` ofseti dahil).
2. `screens.js`: `show()` için `gecis` hâli (ana ekran ve oyun birlikte görünür, alt menü kayarak çekilir); ana ekran tuvali geçişte yalnız Çıra'yı çizer; zaman çizelgesi `sistem.md` §10.1'deki gibi tek işlevde (`kare(p)`), böylece ters geçiş aynı işlevi tersten oynatır.
3. Tanıtım kartı (`kosuBasiBak` → `kartAc`) geçiş bitene kadar bekler; koruma süresi geçişin sonundan sayılır.
4. Ölçüm: geçişin ilk 100 ms'sinde kare süresi > 24 ms ise sona atlanır. Telefon testi listesine (`docs/telefon-testi.md`) "OYNA geçişi akıcı mı, atlanabiliyor mu" maddesi eklenir.
5. Geri dönüş: `?eski=ana` eski ana ekran + eski kesme geçiş.

## Çıra ve takılar

Kodla yapılır, boyanmış görsel gerekmez (`sistem.md` §11). Yeniden çizim Aşama 3'te, ana ekran boyu (r ≈ 43) için bugünkü çizim yeterli. Boy eşikleri: `r < 16` oyun, `16–50` ana ekran, `> 50` önizleme; kontur 4 px'te sınırlanır.

İsteğe bağlı, yalnız öneri: mağaza simgesi + öne çıkan görsel için boyanmış çizim, kaba bedel 150–300 $ (≈ 6.750–13.500 TL; 1 $ ≈ 45 TL varsayımı). Teklif alınmadı, harcama yok.

## Açık sorular (bu turda kararlaştırıldı, gerekçesi sistem.md'de; Törehan değiştirebilir)

1. Çıra boyu %22 mi, %28 mi? Karar %22. Ana ekranda sahne nefes alıyor ve takılar temiz. %28 "biraz küçültme" isteğine daha yakın.
2. Geçişte Çıra'nın küçülmesi (B) "zoom yok" kuralına aykırı sayılır mı? Karar: sayılmaz, çünkü kamera ve arayüz ölçeklenmiyor. Sayılırsa A adayı (kor kıvılcımı) aynı altyapıyla kullanılır.
3. Sekme çubuğu hep etiketli mi? Karar: evet, ikonlar alışılmış simgeler olmadığı için.
4. Dördüncü yan giriş Dolap mı, Ödül mü? Karar: Dolap yan girişte, Ödül pass şeridinde rozetle.
5. Logo Lilita One'da mı kalsın, SVG'ye mi çevrilsin? Öneri: SVG (yazı tipi hiç yüklenmez).
